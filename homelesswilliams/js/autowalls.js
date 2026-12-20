// HomelessWilliams — Rooms drive walls (build-mode style)
//
// New rooms get their walls automatically, and those walls follow the room when it is moved,
// resized or deleted. Walls are rebuilt from the rooms every time a room changes:
//   - "auto" walls: built along the edges of new rooms wherever no hand-placed / existing wall
//     already stands. Exterior where one side is outdoors, interior between two rooms.
//   - existing outside walls of the house turn into interior walls where a new room now sits
//     behind them (and back into outside walls if that room goes away).
// Doors and windows are kept by their position; ones on a moved room's edge move with it.

import { ORIGINAL_FOOTPRINT } from './house-data.js';

const STEP = 0.5;
const EPS = 1e-6;

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function isAxisAligned(w) {
  return Math.abs(w.x1 - w.x2) < EPS || Math.abs(w.y1 - w.y2) < EPS;
}

function wallLen(w) {
  return Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
}

function pointOnWall(w, offset) {
  const len = wallLen(w) || 1;
  const t = offset / len;
  return { x: w.x1 + (w.x2 - w.x1) * t, y: w.y1 + (w.y2 - w.y1) * t };
}

// Returns which room owns a point: the smallest room containing it, 'house' for an
// un-roomed spot inside the original house, or 'out' for outdoors. Patios count as outdoors.
function makeOwner(plan) {
  const rooms = plan.rooms.filter((r) => r.type !== 'patio');
  return (x, y) => {
    let best = null;
    for (const r of rooms) {
      if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) {
        if (!best || r.w * r.h < best.w * best.h) best = r;
      }
    }
    if (best) return best;
    if (pointInPoly(x, y, ORIGINAL_FOOTPRINT)) return 'house';
    return 'out';
  };
}

function onRectEdge(px, py, r, tol = 0.3) {
  const inX = px >= r.x - tol && px <= r.x + r.w + tol;
  const inY = py >= r.y - tol && py <= r.y + r.h + tol;
  if (inY && (Math.abs(px - r.x) <= tol || Math.abs(px - (r.x + r.w)) <= tol)) return true;
  if (inX && (Math.abs(py - r.y) <= tol || Math.abs(py - (r.y + r.h)) <= tol)) return true;
  return false;
}

// Map a point on the old rectangle's outline onto the new rectangle's outline.
function carryPoint(px, py, from, to) {
  const tol = 0.3;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  if (Math.abs(px - from.x) <= tol) return { x: to.x, y: clamp(py - from.y + to.y, to.y + 1.5, to.y + to.h - 1.5) };
  if (Math.abs(px - (from.x + from.w)) <= tol) return { x: to.x + to.w, y: clamp(py - from.y + to.y, to.y + 1.5, to.y + to.h - 1.5) };
  if (Math.abs(py - from.y) <= tol) return { x: clamp(px - from.x + to.x, to.x + 1.5, to.x + to.w - 1.5), y: to.y };
  return { x: clamp(px - from.x + to.x, to.x + 1.5, to.x + to.w - 1.5), y: to.y + to.h };
}

function findWallAt(walls, px, py) {
  let best = null;
  for (const w of walls) {
    if (!isAxisAligned(w)) continue;
    const vertical = Math.abs(w.x1 - w.x2) < EPS;
    const d = vertical ? Math.abs(w.x1 - px) : Math.abs(w.y1 - py);
    if (d > 0.3) continue;
    const lo = vertical ? Math.min(w.y1, w.y2) : Math.min(w.x1, w.x2);
    const hi = vertical ? Math.max(w.y1, w.y2) : Math.max(w.x1, w.x2);
    const along = vertical ? py : px;
    if (along < lo - 0.05 || along > hi + 0.05) continue;
    if (!best || d < best.d) best = { w, d, offset: vertical ? Math.abs(py - w.y1) : Math.abs(px - w.x1), len: hi - lo };
  }
  return best;
}

/**
 * Rebuild automatic walls from the rooms.
 * @param {object} plan  mutated in place
 * @param {object} [opts]
 * @param {Array<{from:{x,y,w,h}, to:{x,y,w,h}|null}>} [opts.moves] rooms that just moved / resized / were deleted
 */
export function rebuildAutoWalls(plan, opts = {}) {
  const moves = opts.moves || [];
  const owner = makeOwner(plan);
  const isNewOwner = (o) => o && typeof o === 'object' && o.isNew;

  // 1. Put split pieces of house walls back together, so the split can be redone fresh.
  const groups = new Map();
  const keep = [];
  for (const w of plan.walls) {
    if (w.auto) continue;
    if (!w.baseKind) w.baseKind = w.kind;
    if (w.baseKind !== 'exterior' || !isAxisAligned(w)) {
      keep.push(w);
      continue;
    }
    const src = w.srcId || w.id;
    if (!groups.has(src)) groups.set(src, []);
    groups.get(src).push(w);
  }

  // Remember where every door / window is, by position, before walls change.
  const wallById = new Map(plan.walls.map((w) => [w.id, w]));
  const remember = (item) => {
    const w = wallById.get(item.wallId);
    if (!w) return null;
    let p = pointOnWall(w, item.offset);
    let moved = false;
    for (const m of moves) {
      if (onRectEdge(p.x, p.y, m.from)) {
        if (!m.to) return { item, p: null };
        p = carryPoint(p.x, p.y, m.from, m.to);
        moved = true;
        break;
      }
    }
    return { item, p, moved };
  };
  const doorSpots = plan.doors.map(remember).filter(Boolean);
  const winSpots = plan.windows.map(remember).filter(Boolean);

  const rebuilt = [...keep];
  for (const [src, pieces] of groups) {
    // Rebuild the original wall from its pieces (pieces are collinear and contiguous)
    const first = pieces[0];
    const vertical = Math.abs(first.x1 - first.x2) < EPS;
    const dirSign = vertical ? Math.sign(first.y2 - first.y1) || 1 : Math.sign(first.x2 - first.x1) || 1;
    const coords = pieces.flatMap((p) => (vertical ? [p.y1, p.y2] : [p.x1, p.x2]));
    const lo = Math.min(...coords);
    const hi = Math.max(...coords);
    const a = dirSign > 0 ? lo : hi;
    const b = dirSign > 0 ? hi : lo;
    const whole = {
      ...first,
      id: src,
      x1: vertical ? first.x1 : a,
      x2: vertical ? first.x1 : b,
      y1: vertical ? a : first.y1,
      y2: vertical ? b : first.y1,
    };
    delete whole.srcId;

    // 2. Re-split by what is on each side now
    const len = wallLen(whole);
    const ux = (whole.x2 - whole.x1) / len;
    const uy = (whole.y2 - whole.y1) / len;
    const runs = [];
    for (let t = 0; t < len - EPS; t += STEP) {
      const te = Math.min(len, t + STEP);
      const m = (t + te) / 2;
      const mx = whole.x1 + ux * m;
      const my = whole.y1 + uy * m;
      const o1 = owner(mx - uy * 0.2, my + ux * 0.2);
      const o2 = owner(mx + uy * 0.2, my - ux * 0.2);
      let kind = whole.baseKind;
      if (isNewOwner(o1) || isNewOwner(o2)) kind = o1 === 'out' || o2 === 'out' ? 'exterior' : 'interior';
      const last = runs[runs.length - 1];
      if (last && last.kind === kind) last.t1 = te;
      else runs.push({ t0: t, t1: te, kind });
    }
    if (runs.length === 1) {
      rebuilt.push({ ...whole, kind: runs[0].kind });
      continue;
    }
    runs.forEach((r, i) => {
      rebuilt.push({
        ...whole,
        id: `${src}__${i}`,
        srcId: src,
        x1: whole.x1 + ux * r.t0,
        y1: whole.y1 + uy * r.t0,
        x2: whole.x1 + ux * r.t1,
        y2: whole.y1 + uy * r.t1,
        kind: r.kind,
      });
    });
  }

  // 3. Auto walls along the edges of new rooms, where nothing stands yet
  const segs = [];
  const seen = new Set();
  const covered = (orient, c, s, e) =>
    rebuilt.some((w) => {
      if (!isAxisAligned(w)) return false;
      const v = Math.abs(w.x1 - w.x2) < EPS;
      if (orient === 'v' && (!v || Math.abs(w.x1 - c) > 0.3)) return false;
      if (orient === 'h' && (v || Math.abs(w.y1 - c) > 0.3)) return false;
      const wlo = v ? Math.min(w.y1, w.y2) : Math.min(w.x1, w.x2);
      const whi = v ? Math.max(w.y1, w.y2) : Math.max(w.x1, w.x2);
      return wlo <= s + 0.05 && whi >= e - 0.05;
    });
  // Walls the user knocked out between new rooms stay out (open plan)
  const removed = Array.isArray(plan.removedWalls) ? plan.removedWalls : [];
  const removedHere = (orient, c, s, e) =>
    removed.some((w) => {
      const v = Math.abs(w.x1 - w.x2) < EPS;
      if (orient === 'v' && (!v || Math.abs(w.x1 - c) > 0.3)) return false;
      if (orient === 'h' && (v || Math.abs(w.y1 - c) > 0.3)) return false;
      const wlo = v ? Math.min(w.y1, w.y2) : Math.min(w.x1, w.x2);
      const whi = v ? Math.max(w.y1, w.y2) : Math.max(w.x1, w.x2);
      return wlo <= s + 0.05 && whi >= e - 0.05;
    });
  for (const r of plan.rooms) {
    if (!r.isNew || r.type === 'patio') continue;
    const edges = [
      ['h', r.y, r.x, r.x + r.w],
      ['h', r.y + r.h, r.x, r.x + r.w],
      ['v', r.x, r.y, r.y + r.h],
      ['v', r.x + r.w, r.y, r.y + r.h],
    ];
    for (const [orient, c, a, b] of edges) {
      for (let s = a; s < b - EPS; s += STEP) {
        const e = Math.min(b, s + STEP);
        const key = `${orient}:${c.toFixed(3)}:${s.toFixed(3)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const m = (s + e) / 2;
        const o1 = orient === 'h' ? owner(m, c - 0.2) : owner(c - 0.2, m);
        const o2 = orient === 'h' ? owner(m, c + 0.2) : owner(c + 0.2, m);
        if (o1 === o2) continue;
        if (!isNewOwner(o1) && !isNewOwner(o2)) continue;
        if (covered(orient, c, s, e)) continue;
        if (removedHere(orient, c, s, e)) continue;
        segs.push({ orient, c, s, e, kind: o1 === 'out' || o2 === 'out' ? 'exterior' : 'interior' });
      }
    }
  }
  // merge runs
  const byLine = new Map();
  for (const sg of segs) {
    const k = `${sg.orient}:${sg.c}:${sg.kind}`;
    if (!byLine.has(k)) byLine.set(k, []);
    byLine.get(k).push(sg);
  }
  let n = 0;
  for (const list of byLine.values()) {
    list.sort((p, q) => p.s - q.s);
    let cur = null;
    const flush = () => {
      if (!cur) return;
      n += 1;
      rebuilt.push({
        id: `w_auto_${n}`,
        x1: cur.orient === 'h' ? cur.s : cur.c,
        y1: cur.orient === 'h' ? cur.c : cur.s,
        x2: cur.orient === 'h' ? cur.e : cur.c,
        y2: cur.orient === 'h' ? cur.c : cur.e,
        kind: cur.kind,
        isNew: true,
        auto: true,
      });
    };
    for (const sg of list) {
      if (cur && Math.abs(cur.e - sg.s) < EPS) cur.e = sg.e;
      else {
        flush();
        cur = { ...sg };
      }
    }
    flush();
  }
  plan.walls = rebuilt;

  // 4. Re-attach doors and windows to whatever wall now stands at their spot
  const keptIds = new Set(keep.map((w) => w.id));
  const reattach = (spots, isWindow) =>
    spots
      .map(({ item, p, moved }) => {
        if (!p) return null;
        if (!moved && keptIds.has(item.wallId)) return item; // wall untouched
        const hit = findWallAt(plan.walls, p.x, p.y);
        if (!hit) return null;
        if (isWindow && hit.w.kind === 'interior' && wallById.get(item.wallId)?.kind !== 'interior') return null;
        const half = item.width / 2 + 0.15;
        if (hit.len < item.width + 0.3) return null;
        const offset = Math.max(half, Math.min(hit.len - half, hit.offset));
        const out = { ...item, wallId: hit.w.id, offset };
        if (!isWindow && out.type === 'entry' && hit.w.kind === 'interior') out.type = 'interior';
        return out;
      })
      .filter(Boolean);
  plan.doors = reattach(doorSpots, false);
  plan.windows = reattach(winSpots, true);
  return plan;
}

// Where a wall stands at a point (exported for planners / tools)
export function wallAtPoint(plan, px, py) {
  return findWallAt(plan.walls, px, py);
}
