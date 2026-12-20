// HomelessWilliams — "Plan my addition" engine
// Turns a simple request ("4 bed / 2.5 bath + laundry") into a buildable layout.
//
// Lot rules (see house-data.js for the coordinate system; North / smaller y = BACK of the house):
//   - Additions may only extend to the BACK (into the backyard, y < house back wall).
//   - Nothing may extend past the side lot lines (x < 0 or x > 42.5) or toward the street (front).
//   - The backyard build depth is limited (DEFAULT_MAX_DEPTH, adjustable in the planner).

import { ORIGINAL_FOOTPRINT, createOriginalHousePlan } from './house-data.js';
import { applyAutoFillToRoom } from './autofill.js';

export const HOUSE_BACK_Y = 2.5; // main back wall (Bedroom 1 / Bath / Dining)
export const LOT_MIN_X = 0;
export const LOT_MAX_X = 42.5;
export const DEFAULT_MAX_DEPTH = 20;
export const CURRENT_BEDS = 2;
export const CURRENT_BATHS = 1;

export const DEFAULT_PLANNER_OPTIONS = {
  beds: CURRENT_BEDS, // target totals
  baths: CURRENT_BATHS,
  laundry: 'none', // 'none' | 'addition' | 'garage' | 'closet'
  office: false,
  maxDepth: DEFAULT_MAX_DEPTH,
};

const STEP = 0.5;

// -----------------------------------------------------------------------------
// Geometry helpers
// -----------------------------------------------------------------------------
function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function backyardZoneRects(maxDepth = DEFAULT_MAX_DEPTH) {
  const top = HOUSE_BACK_Y - maxDepth;
  return [
    { x: 0, y: top, w: 30, h: HOUSE_BACK_Y - top },
    { x: 30, y: top, w: 10, h: 0 - top },
    { x: 40, y: top, w: 2.5, h: 12.5 - top },
  ];
}

function inRect(x, y, r) {
  return x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
}

export function isInsideHouse(x, y) {
  return pointInPoly(x, y, ORIGINAL_FOOTPRINT);
}

// A room is allowed if every part of it is inside the existing house or the backyard build zone.
export function isRoomAllowed(room, maxDepth = DEFAULT_MAX_DEPTH) {
  const zone = backyardZoneRects(maxDepth);
  const inset = 0.05;
  const xs = [];
  const ys = [];
  for (let x = room.x + inset; x < room.x + room.w; x += 0.5) xs.push(x);
  xs.push(room.x + room.w - inset);
  for (let y = room.y + inset; y < room.y + room.h; y += 0.5) ys.push(y);
  ys.push(room.y + room.h - inset);
  for (const x of xs) {
    for (const y of ys) {
      if (isInsideHouse(x, y)) continue;
      if (zone.some((z) => x >= z.x - 0.01 && x <= z.x + z.w + 0.01 && y >= z.y - 0.01 && y <= z.y + z.h + 0.01)) continue;
      return false;
    }
  }
  return true;
}

// Explain *why* a room position is not allowed, in plain words.
export function whyNotAllowed(room, maxDepth = DEFAULT_MAX_DEPTH) {
  if (room.x < LOT_MIN_X - 0.01 || room.x + room.w > LOT_MAX_X + 0.01) {
    return 'Additions can’t go past the sides of the house. Build into the backyard (top of the plan) instead.';
  }
  if (room.y + room.h > HOUSE_BACK_Y && !isRoomAllowed({ ...room, y: room.y, h: Math.min(room.h, HOUSE_BACK_Y - room.y) }, maxDepth)) {
    return 'That spot is too far back. Your backyard limit is ' + maxDepth + '\u2032 behind the house.';
  }
  if (room.y < HOUSE_BACK_Y - maxDepth - 0.01) {
    return 'That spot is more than ' + maxDepth + '\u2032 behind the house, past your backyard limit.';
  }
  return 'Additions can only extend to the back of the house (the green backyard area at the top).';
}

// -----------------------------------------------------------------------------
// Wall builder: classifies every 0.5' segment of the new rooms' edges.
// -----------------------------------------------------------------------------
function buildOwner(newRects) {
  return (x, y) => {
    for (const r of newRects) if (inRect(x, y, r)) return r.id;
    if (isInsideHouse(x, y)) return 'house';
    return null;
  };
}

function mergeRuns(segs) {
  // segs: { orient: 'h'|'v', c: fixed coord, s, e, kind }
  const groups = new Map();
  for (const sg of segs) {
    const key = `${sg.orient}:${sg.c}:${sg.kind}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(sg);
  }
  const runs = [];
  for (const list of groups.values()) {
    list.sort((a, b) => a.s - b.s);
    let cur = null;
    for (const sg of list) {
      if (cur && Math.abs(cur.e - sg.s) < 1e-6) {
        cur.e = sg.e;
      } else {
        if (cur) runs.push(cur);
        cur = { ...sg };
      }
    }
    if (cur) runs.push(cur);
  }
  return runs;
}

function newWallsForRects(newRects, owner) {
  const seen = new Set();
  const segs = [];
  const addEdge = (orient, c, a, b) => {
    for (let s = a; s < b - 1e-6; s += STEP) {
      const e = Math.min(b, s + STEP);
      const key = `${orient}:${c}:${s}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const m = (s + e) / 2;
      const o1 = orient === 'h' ? owner(m, c - 0.2) : owner(c - 0.2, m);
      const o2 = orient === 'h' ? owner(m, c + 0.2) : owner(c + 0.2, m);
      if (o1 === o2) continue;
      if (o1 === 'house' || o2 === 'house') continue; // existing house wall already there
      segs.push({ orient, c, s, e, kind: o1 == null || o2 == null ? 'exterior' : 'interior' });
    }
  };
  for (const r of newRects) {
    addEdge('h', r.y, r.x, r.x + r.w);
    addEdge('h', r.y + r.h, r.x, r.x + r.w);
    addEdge('v', r.x, r.y, r.y + r.h);
    addEdge('v', r.x + r.w, r.y, r.y + r.h);
  }
  return mergeRuns(segs).map((run, i) => ({
    id: `w_add_${i + 1}`,
    x1: run.orient === 'h' ? run.s : run.c,
    y1: run.orient === 'h' ? run.c : run.s,
    x2: run.orient === 'h' ? run.e : run.c,
    y2: run.orient === 'h' ? run.c : run.e,
    kind: run.kind,
    isNew: true,
  }));
}

// Existing exterior walls that now face a new room become interior walls.
// Doors / windows are moved onto the right piece; windows that now face inside are removed,
// and exterior doors that now open into the addition become interior doors.
function convertCoveredHouseWalls(plan, owner) {
  const newWalls = [];
  for (const w of plan.walls) {
    if (w.kind !== 'exterior') {
      newWalls.push(w);
      continue;
    }
    const len = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
    const ux = (w.x2 - w.x1) / len;
    const uy = (w.y2 - w.y1) / len;
    const pieces = [];
    for (let t = 0; t < len - 1e-6; t += STEP) {
      const te = Math.min(len, t + STEP);
      const m = (t + te) / 2;
      const mx = w.x1 + ux * m;
      const my = w.y1 + uy * m;
      // normal
      const o1 = owner(mx - uy * 0.2, my + ux * 0.2);
      const o2 = owner(mx + uy * 0.2, my - ux * 0.2);
      const covered = (o1 && o1 !== 'house') || (o2 && o2 !== 'house');
      const kind = covered ? 'interior' : 'exterior';
      const last = pieces[pieces.length - 1];
      if (last && last.kind === kind) last.t1 = te;
      else pieces.push({ t0: t, t1: te, kind });
    }
    if (pieces.length === 1 && pieces[0].kind === 'exterior') {
      newWalls.push(w);
      continue;
    }
    const made = pieces.map((p, i) => ({
      id: pieces.length === 1 ? w.id : `${w.id}__${i}`,
      x1: w.x1 + ux * p.t0,
      y1: w.y1 + uy * p.t0,
      x2: w.x1 + ux * p.t1,
      y2: w.y1 + uy * p.t1,
      kind: p.kind,
      isNew: w.isNew,
      t0: p.t0,
      t1: p.t1,
    }));
    const remap = (item) => {
      if (item.wallId !== w.id) return item;
      const piece = made.find((p) => item.offset >= p.t0 - 1e-6 && item.offset <= p.t1 + 1e-6);
      if (!piece) return null;
      return { ...item, wallId: piece.id, offset: item.offset - piece.t0, _kind: piece.kind };
    };
    plan.doors = plan.doors.map(remap).filter(Boolean).map((d) => {
      if (d._kind === 'interior' && d.type === 'entry') d.type = 'interior';
      delete d._kind;
      return d;
    });
    plan.windows = plan.windows
      .map(remap)
      .filter((win) => win && win._kind !== 'interior')
      .map((win) => {
        delete win._kind;
        return win;
      });
    for (const p of made) {
      delete p.t0;
      delete p.t1;
      newWalls.push(p);
    }
  }
  plan.walls = newWalls;
}

// Find a wall run on the given line that contains point (px, py); returns { wall, offset }.
function findWallAt(plan, px, py, kind) {
  for (const w of plan.walls) {
    if (kind && w.kind !== kind) continue;
    const vertical = Math.abs(w.x1 - w.x2) < 1e-6;
    if (vertical) {
      if (Math.abs(w.x1 - px) > 1e-3) continue;
      const lo = Math.min(w.y1, w.y2);
      const hi = Math.max(w.y1, w.y2);
      if (py < lo - 1e-6 || py > hi + 1e-6) continue;
      return { wall: w, offset: Math.abs(py - w.y1), len: hi - lo };
    }
    if (Math.abs(w.y1 - py) > 1e-3) continue;
    const lo = Math.min(w.x1, w.x2);
    const hi = Math.max(w.x1, w.x2);
    if (px < lo - 1e-6 || px > hi + 1e-6) continue;
    return { wall: w, offset: Math.abs(px - w.x1), len: hi - lo };
  }
  return null;
}

let seq = 0;
function addDoorAt(plan, px, py, type, width, kind) {
  const hit = findWallAt(plan, px, py, kind);
  if (!hit) return null;
  const half = width / 2 + 0.25;
  const offset = Math.max(half, Math.min(hit.len - half, hit.offset));
  seq += 1;
  const door = { id: `d_add_${seq}`, wallId: hit.wall.id, offset, width, type, swing: 1 };
  plan.doors.push(door);
  return door;
}

function addWindowAt(plan, px, py, type, width) {
  const hit = findWallAt(plan, px, py, 'exterior');
  if (!hit) return null;
  const half = width / 2 + 0.4;
  if (hit.len < width + 0.8) return null;
  const offset = Math.max(half, Math.min(hit.len - half, hit.offset));
  seq += 1;
  const win = { id: `win_add_${seq}`, wallId: hit.wall.id, offset, width, type };
  plan.windows.push(win);
  return win;
}

// -----------------------------------------------------------------------------
// Layout generator
// -----------------------------------------------------------------------------
// The addition is a hallway straight back from the existing hall (through the small hall
// closet), with new rooms on both sides of it:
//   West side (x 0..10.5)  — lines up with Bedroom 1
//   East side (x 14..23.5) — lines up with the existing Bathroom (shared plumbing), and stops
//                            short of the Dining room's back door so it still opens to the yard.
const HALL = { x: 10.5, w: 3.5 };
const COLS = {
  W: { x: 0, w: 10.5 },
  E: { x: 14, w: 9.5 },
};
const DEPTHS = {
  bedroom: { W: 11.5, E: 12.5 },
  bathroom: { W: 6, E: 6 },
  half_bath: { W: 5, E: 5 },
  laundry: { W: 6, E: 6 },
  office: { W: 10, E: 10.5 },
};

function describeCount(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

export function normalizeOptions(opts = {}) {
  const o = { ...DEFAULT_PLANNER_OPTIONS, ...opts };
  o.beds = Math.max(CURRENT_BEDS, Math.min(6, Math.round(o.beds)));
  o.baths = Math.max(CURRENT_BATHS, Math.min(4, Math.round(o.baths * 2) / 2));
  o.maxDepth = Math.max(8, Math.min(40, Math.round(Number(o.maxDepth) || DEFAULT_MAX_DEPTH)));
  if (!['none', 'addition', 'garage', 'closet'].includes(o.laundry)) o.laundry = 'none';
  o.office = Boolean(o.office);
  return o;
}

export function generateAddition(rawOpts) {
  const opts = normalizeOptions(rawOpts);
  const plan = createOriginalHousePlan();
  const notes = [];
  const addBeds = opts.beds - CURRENT_BEDS;
  const addBaths = opts.baths - CURRENT_BATHS;
  const fullBaths = Math.floor(addBaths);
  const halfBath = addBaths - fullBaths >= 0.5;

  // Rooms to build in the addition (wet rooms first so they sit next to the existing bathroom)
  const wanted = [];
  for (let i = 0; i < fullBaths; i++) wanted.push('bathroom');
  if (halfBath) wanted.push('half_bath');
  let laundry = opts.laundry;
  const hasOtherRooms = addBeds > 0 || fullBaths > 0 || halfBath || opts.office;
  if (laundry === 'closet' && hasOtherRooms) {
    laundry = 'garage';
    notes.push('The small hall closet becomes the hallway into your addition, so the washer & dryer went in the garage instead.');
  }
  if (laundry === 'addition') wanted.push('laundry');
  if (opts.office) wanted.push('office');
  for (let i = 0; i < addBeds; i++) wanted.push('bedroom');

  // Try every west/east split and keep the shallowest one (wet rooms prefer the east side,
  // right behind the existing bathroom, and big leftover gaps are penalised).
  const isWet = (t) => t === 'bathroom' || t === 'half_bath' || t === 'laundry';
  let best = null;
  const n = wanted.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    const cols = { W: [], E: [] };
    wanted.forEach((t, i) => cols[mask & (1 << i) ? 'E' : 'W'].push(t));
    const dW = cols.W.reduce((s, t) => s + DEPTHS[t].W, 0);
    const dE = cols.E.reduce((s, t) => s + DEPTHS[t].E, 0);
    const Dm = Math.max(dW, dE);
    const gapArea = (cols.W.length ? (Dm - dW) * COLS.W.w : 0) + (cols.E.length ? (Dm - dE) * COLS.E.w : 0);
    const wetWest = cols.W.filter(isWet).length;
    const score = Dm * 100 + gapArea + wetWest * 5;
    if (!best || score < best.score) best = { score, cols, dW, dE };
  }
  const stacks = { W: [], E: [] };
  const depth = { W: best ? best.dW : 0, E: best ? best.dE : 0 };
  if (best) {
    for (const col of ['W', 'E']) {
      // wet rooms closest to the house (shorter plumbing runs), bedrooms further back
      const order = [...best.cols[col]].sort((a, b) => Number(isWet(b)) - Number(isWet(a)));
      for (const type of order) stacks[col].push({ type, depth: DEPTHS[type][col] });
    }
  }
  const D = Math.max(depth.W, depth.E);

  let bedNo = CURRENT_BEDS;
  let bathNo = CURRENT_BATHS;
  const names = {
    bedroom: () => `Bedroom ${++bedNo}`,
    bathroom: () => `Bathroom ${++bathNo}`,
    half_bath: () => 'Half Bath',
    laundry: () => 'Laundry Room',
    office: () => 'Home Office',
    closet: () => 'Storage Closet',
  };
  const floors = { bedroom: 'hardwood', bathroom: 'tile', half_bath: 'tile', laundry: 'tile', office: 'hardwood', closet: 'carpet' };

  const newRooms = [];
  if (D > 0) {
    for (const col of ['W', 'E']) {
      const list = stacks[col];
      if (!list.length) continue;
      const gap = D - depth[col];
      if (gap >= 5) list.push({ type: 'closet', depth: gap });
      else if (gap > 0) {
        // stretch the biggest dry room (bedroom / office) rather than a bathroom
        const target = [...list].reverse().find((it) => it.type === 'bedroom' || it.type === 'office') || list[list.length - 1];
        target.depth += gap;
      }
      let y = HOUSE_BACK_Y;
      list.forEach((item, i) => {
        y -= item.depth;
        newRooms.push({
          id: `r_add_${col}${i + 1}`,
          name: names[item.type](),
          type: item.type,
          x: COLS[col].x,
          y,
          w: COLS[col].w,
          h: item.depth,
          floor: floors[item.type],
          isNew: true,
          _col: col,
        });
      });
    }
    // order rooms by name for nicer numbering (west/east stacking can interleave)
    const hall = { id: 'r_add_hall', name: 'New Hallway', type: 'hallway', x: HALL.x, y: HOUSE_BACK_Y - D, w: HALL.w, h: D, floor: 'hardwood', isNew: true };

    // The small hall closet becomes the link between the old hallway and the new one
    const closet = plan.rooms.find((r) => r.id === 'r_clo_ul');
    if (closet) {
      closet.name = 'Hall';
      closet.type = 'hallway';
      closet.floor = 'hardwood';
      closet.isNew = true;
    }
    plan.doors = plan.doors.filter((d) => d.id !== 'd_clo_ul');
    plan.doors.push({ id: 'd_hall_link', wallId: 'w_bath_south', offset: 1.75, width: 2.75, type: 'interior', swing: 1 });

    const allNew = [...newRooms, hall];
    const owner = buildOwner(allNew);
    convertCoveredHouseWalls(plan, owner);
    plan.walls.push(...newWallsForRects(allNew, owner));
    plan.rooms.push(hall, ...newRooms);

    // Door from the old hall closet (now a hall) into the new hallway
    addDoorAt(plan, HALL.x + HALL.w / 2, HOUSE_BACK_Y, 'interior', 3.0, 'interior');
    // Back door at the end of the new hallway so the backyard stays reachable
    addDoorAt(plan, HALL.x + HALL.w / 2, HOUSE_BACK_Y - D, 'entry', 3.0, 'exterior');

    // A door from the hallway into every new room, plus windows on outside walls
    for (const r of newRooms) {
      const lineX = r._col === 'W' ? HALL.x : HALL.x + HALL.w;
      const doorY = r.y + r.h - Math.min(2.2, r.h / 2);
      const dType = r.type === 'closet' ? 'closet' : 'interior';
      const dWidth = r.type === 'closet' ? 3.0 : r.type === 'half_bath' || r.type === 'bathroom' ? 2.5 : 2.75;
      addDoorAt(plan, lineX, doorY, dType, dWidth, 'interior');

      const sideX = r._col === 'W' ? COLS.W.x : COLS.E.x + COLS.E.w;
      const cy = r.y + r.h / 2;
      if (r.type === 'bedroom' || r.type === 'office') {
        addWindowAt(plan, sideX, cy, 'standard', 3.5);
        if (Math.abs(r.y - (HOUSE_BACK_Y - D)) < 1e-6) addWindowAt(plan, r.x + r.w / 2, r.y, 'standard', 3.5);
      } else if (r.type === 'bathroom' || r.type === 'half_bath') {
        addWindowAt(plan, sideX, cy, 'small', 2.5);
      }
    }
    for (const r of newRooms) delete r._col;
  }

  // Laundry outside the addition
  if (laundry === 'garage') {
    plan.furniture = plan.furniture.filter((f) => f.id !== 'f_gar_wb');
    plan.furniture.push({ id: 'f_gar_wd', catalogId: 'washer_dryer', x: 38.6, y: 13.85, rot: 0 });
    notes.push('Washer & dryer go along the back wall of the garage, next to the kitchen door. The car still fits.');
  } else if (laundry === 'closet') {
    const closet = plan.rooms.find((r) => r.id === 'r_clo_ul');
    if (closet) {
      closet.name = 'Laundry Closet';
      closet.type = 'laundry';
      closet.floor = 'tile';
      closet.isNew = true;
    }
    plan.furniture.push({ id: 'f_clo_wd', catalogId: 'washer_dryer', x: 12.25, y: 5.4, rot: 90 });
    notes.push('The small closet off the hallway becomes a laundry closet (side-by-side washer & dryer behind bifold doors).');
  }

  for (const r of newRooms) applyAutoFillToRoom(plan, r.id, 0);

  const addedSqFt = Math.round(newRooms.reduce((s, r) => s + r.w * r.h, 0) + (D > 0 ? HALL.w * D : 0));
  const width = D > 0 ? Math.max(...[...newRooms.map((r) => r.x + r.w), HALL.x + HALL.w]) - Math.min(...[...newRooms.map((r) => r.x), HALL.x]) : 0;
  const fits = D <= opts.maxDepth + 1e-6;

  const parts = [];
  if (addBeds) parts.push(describeCount(addBeds, 'bedroom', 'bedrooms'));
  if (fullBaths) parts.push(describeCount(fullBaths, 'full bath', 'full baths'));
  if (halfBath) parts.push('a half bath');
  if (laundry === 'addition') parts.push('a laundry room');
  if (opts.office) parts.push('a home office');

  const bathLabel = Number.isInteger(opts.baths) ? `${opts.baths}` : opts.baths.toFixed(1);
  plan.meta = {
    name: D > 0 ? `${opts.beds} Bed / ${bathLabel} Bath Backyard Addition` : laundry !== 'none' ? 'Original House + Laundry' : 'Original House (Current)',
    description: D > 0 ? `Adds ${parts.join(', ')} behind the house (+${addedSqFt} sf).` : 'No addition.',
    proposalId: D > 0 || laundry !== 'none' ? 'planner' : 'original',
    planner: opts,
  };

  return {
    plan,
    report: {
      depth: D,
      width,
      addedSqFt,
      fits,
      maxDepth: opts.maxDepth,
      roomsAdded: newRooms.map((r) => ({ name: r.name, w: r.w, h: r.h })),
      notes,
      summary: parts,
    },
  };
}
