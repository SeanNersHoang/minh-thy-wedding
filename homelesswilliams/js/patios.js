// HomelessWilliams — back patio ideas
// Each idea lays out a patio (or deck) right behind the house — or behind the new addition — and
// uses the rest of the backyard around the shed and the trees that are already there.
// Plan coordinates in feet: smaller y = further back. The back fence is at PROPERTY_LINES.back.

import { BACKYARD, PROPERTY_LINES } from './site.js';

export const PATIO_IDEAS = [
  {
    id: 'covered',
    title: 'Covered outdoor living room',
    blurb: 'A 20′ × 12′ roof on posts over a sectional and an outdoor fireplace, plus open-air dining and a BBQ.',
    tags: ['Year-round', 'Fireplace', 'BBQ'],
  },
  {
    id: 'deck_kitchen',
    title: 'Deck + outdoor kitchen & bar',
    blurb: 'A full-width cedar deck with a BBQ island, a bar with stools and a pergola over a table for 8.',
    tags: ['Entertaining', 'Bar', 'Pergola'],
  },
  {
    id: 'firepit',
    title: 'Fire-pit lounge under string lights',
    blurb: 'A flagstone terrace by the house, a gravel path out to a round fire-pit circle with Adirondack chairs.',
    tags: ['Evenings', 'Fire pit', 'Lights'],
  },
  {
    id: 'spa',
    title: 'Pergola lounge + hot-tub retreat',
    blurb: 'A shaded pergola lounge, sun loungers, and a hot tub on its own deck behind privacy screens.',
    tags: ['Relax', 'Hot tub', 'Private'],
  },
  {
    id: 'garden',
    title: 'Kitchen garden + dining terrace',
    blurb: 'Dining under an umbrella, raised vegetable beds, fruit trees and a bench, with a path to the shed.',
    tags: ['Grow food', 'Low cost', 'Shade'],
  },
  {
    id: 'family',
    title: 'Family play yard',
    blurb: 'A paver patio with dining and a grill, and a soft lawn with a swing set and trampoline the kids can see from inside.',
    tags: ['Kids', 'Lawn', 'Grill'],
  },
];

const FENCE_GAP = 1; // keep things a foot off the fences
const YARD_BACK = PROPERTY_LINES.back + FENCE_GAP;

let seq = 0;
const nid = (p) => {
  seq += 1;
  return `${p}_${Date.now().toString(36)}_${seq}`;
};

// The back edge of the house (incl. any addition) at column x, or null outside the house.
function backEdgeAt(plan, x) {
  let b = null;
  for (const r of plan.rooms) {
    if (r.type === 'patio') continue;
    if (x >= r.x && x < r.x + r.w) b = b === null ? r.y : Math.min(b, r.y);
  }
  return b;
}

function overlapsShed(r) {
  const s = BACKYARD.shed;
  return r.x < s.x + s.w + 0.5 && r.x + r.w > s.x - 0.5 && r.y < s.y + s.h + 0.5 && r.y + r.h > s.y - 0.5;
}

function insideYard(r) {
  return r.y >= YARD_BACK - 0.01 && r.x >= PROPERTY_LINES.west + FENCE_GAP - 0.01 && r.x + r.w <= PROPERTY_LINES.east - FENCE_GAP + 0.01;
}

function fits(r) {
  return insideYard(r) && !overlapsShed(r);
}

class Layout {
  constructor(plan) {
    this.plan = plan;
    this.rooms = [];
    this.items = [];
    this.notes = [];
    this.skipped = [];
  }

  // Patio that hugs the back of the house from x0 to x1 and ends in one straight edge `depth` feet
  // behind the deepest point of the house in that span.
  terrace(x0, x1, depth, floor, name) {
    const cols = [];
    for (let x = x0; x < x1 - 1e-6; x += 0.5) cols.push([x, backEdgeAt(this.plan, x + 0.25)]);
    const edges = cols.map((c) => c[1]).filter((b) => b !== null);
    if (!edges.length) return null;
    const deepest = Math.min(...edges);
    let yBack = Math.max(YARD_BACK, deepest - depth);
    // stay clear of the shed
    const s = BACKYARD.shed;
    if (x1 > s.x - 0.5 && x0 < s.x + s.w + 0.5) yBack = Math.max(yBack, s.y + s.h + 1);
    const segs = [];
    for (const [x, b] of cols) {
      if (b === null || b <= yBack + 0.01) continue;
      const last = segs[segs.length - 1];
      if (last && Math.abs(last.b - b) < 1e-6 && Math.abs(last.x1 - x) < 1e-6) last.x1 = x + 0.5;
      else segs.push({ x0: x, x1: x + 0.5, b });
    }
    if (!segs.length) return null;
    // the widest piece carries the name; small side pieces are just "Patio"
    let biggest = segs[0];
    for (const g of segs) if ((g.x1 - g.x0) * (g.b - yBack) > (biggest.x1 - biggest.x0) * (biggest.b - yBack)) biggest = g;
    let area = 0;
    for (const g of segs) {
      const room = { id: nid('r_pat'), name: g === biggest ? name : 'Patio', type: 'patio', x: g.x0, y: yBack, w: g.x1 - g.x0, h: g.b - yBack, floor, isNew: true };
      this.rooms.push(room);
      area += room.w * room.h;
    }
    return { yBack, deepest, area, x0, x1 };
  }

  // A free-standing pad out in the yard (fire circle, spa deck, play lawn, path...)
  pad(x, y, w, h, floor, name, label = name) {
    const r = { id: nid('r_pat'), name, type: 'patio', x, y, w, h, floor, isNew: true };
    if (!fits(r)) {
      this.skipped.push(label);
      return null;
    }
    this.rooms.push(r);
    return r;
  }

  item(catalogId, x, y, rot = 0) {
    this.items.push({ id: nid('f_pat'), catalogId, x, y, rot });
  }

  apply() {
    this.plan.rooms.push(...this.rooms);
    // overhead covers first so they draw underneath the furniture in 2D
    const over = this.items.filter((f) => ['patio_cover', 'pergola', 'pergola_small', 'umbrella'].includes(f.catalogId));
    const rest = this.items.filter((f) => !over.includes(f));
    this.plan.furniture.push(...over, ...rest);
  }
}

const BUILDERS = {
  covered(L) {
    const t = L.terrace(1, 41.5, 14, 'pavers', 'Covered Patio');
    if (!t) return null;
    const y0 = t.yBack;
    const yHouse = t.deepest;
    L.item('patio_cover', 12, yHouse - 6.5, 180);
    L.item('outdoor_fireplace', 12, y0 + 1.6, 0);
    L.item('outdoor_sectional', 12, yHouse - 4.4, 180);
    L.item('coffee_table', 12, y0 + 5.6, 0);
    L.item('umbrella', 29, y0 + 6.5, 0);
    L.item('outdoor_dining', 29, y0 + 6.5, 0);
    L.item('grill_island', 37, y0 + 1.8, 0);
    L.item('plant', 2.2, y0 + 1.2, 0);
    L.item('plant', 22.5, y0 + 1.2, 0);
    L.notes.push('The covered half works in the rain and the summer sun. The dining table and BBQ sit in the open next to it.');
    return t;
  },

  deck_kitchen(L) {
    const t = L.terrace(0.5, 42, 12, 'deck', 'Cedar Deck');
    if (!t) return null;
    const y0 = t.yBack;
    L.pad(19, y0 - 3, 6, 3, 'deck', 'Steps');
    L.item('grill_island', 6.5, y0 + 1.7, 0);
    L.item('bar_counter', 15.5, y0 + 2, 0);
    L.item('pergola', 32, y0 + 6.5, 0);
    L.item('outdoor_dining', 32, y0 + 6.5, 0);
    L.item('outdoor_sofa', 8, t.deepest - 2.4, 180);
    L.item('plant', 25.5, y0 + 1.2, 0);
    L.item('plant', 41, y0 + 1.2, 0);
    const yard = y0 - 3;
    if (yard - 9 > YARD_BACK) {
      L.item('fruit_tree', 4.5, yard - 9, 0);
      L.item('fruit_tree', 25, yard - 9, 0);
    }
    L.notes.push('The deck runs the full width of the house with steps down to the yard. Cook at the BBQ island, serve at the bar, eat under the pergola.');
    return t;
  },

  firepit(L) {
    const t = L.terrace(4, 39, 8, 'flagstone', 'Flagstone Terrace');
    if (!t) return null;
    const y0 = t.yBack;
    L.item('bistro_set', 9, y0 + 4, 0);
    L.item('bistro_set', 32, y0 + 4, 0);
    L.item('plant', 5, y0 + 1, 0);
    L.item('plant', 38, y0 + 1, 0);
    // fire circle out in the yard, joined by a gravel path
    const size = 16;
    const cx = 14;
    const gap = 4;
    let cyTop = y0 - gap; // near edge of the circle pad
    let circle = null;
    if (cyTop - size >= YARD_BACK) {
      L.pad(cx - 1.5, cyTop, 3, gap, 'gravel', 'Path', 'gravel path');
      circle = L.pad(cx - size / 2, cyTop - size, size, size, 'pavers', 'Fire-Pit Circle', 'fire-pit circle');
    } else if (y0 - 12 >= YARD_BACK) {
      circle = L.pad(cx - 6, YARD_BACK, 12, Math.min(12, y0 - 1 - YARD_BACK), 'pavers', 'Fire-Pit Circle', 'fire-pit circle');
    }
    if (circle) {
      const ccx = circle.x + circle.w / 2;
      const ccy = circle.y + circle.h / 2;
      const r = Math.min(circle.w, circle.h) / 2 - 2.2;
      L.item('fire_pit', ccx, ccy, 0);
      L.item('adirondack', ccx, ccy - r, 0);
      L.item('adirondack', ccx, ccy + r, 180);
      L.item('adirondack', ccx - r, ccy, 270);
      L.item('adirondack', ccx + r, ccy, 90);
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.item('light_post', circle.x + (dx < 0 ? 0.6 : circle.w - 0.6), circle.y + (dy < 0 ? 0.6 : circle.h - 0.6), 0);
      // path on to the shed
      const s = BACKYARD.shed;
      const py = s.y + s.h / 2 - 1.5;
      if (py >= circle.y && py + 3 <= circle.y + circle.h) L.pad(circle.x + circle.w, py, s.x - (circle.x + circle.w), 3, 'gravel', 'Path to Shed', 'path to the shed');
    }
    L.notes.push('String-light posts frame the fire circle. The gravel path keeps your shoes dry from the house to the fire and on to the shed.');
    return t;
  },

  spa(L) {
    const t = L.terrace(1, 41.5, 12, 'pavers', 'Lounge Patio');
    if (!t) return null;
    const y0 = t.yBack;
    L.item('pergola', 9, y0 + 6.5, 0);
    L.item('outdoor_sectional', 9, y0 + 6.5, 180);
    L.item('lounger', 28, y0 + 4, 180);
    L.item('lounger', 32, y0 + 4, 180);
    L.item('umbrella', 30, y0 + 3.5, 0);
    L.item('plant', 37.5, y0 + 1.2, 0);
    // hot tub on its own deck in the back corner, screened from the neighbors
    const deckW = 13;
    const deckH = 12;
    const dy = Math.max(YARD_BACK, Math.min(y0 - 6 - deckH, BACKYARD.shed.y - 1));
    const deck = L.pad(0, dy, deckW, Math.min(deckH, y0 - 2 - dy), 'deck', 'Spa Deck', 'hot-tub deck');
    if (deck && deck.h >= 9) {
      L.item('hot_tub', deck.x + 6, deck.y + deck.h / 2, 0);
      L.item('privacy_screen', deck.x + 0.8, deck.y + deck.h / 2, 90);
      L.item('privacy_screen', deck.x + 5.5, deck.y + 0.6, 0);
      L.item('light_post', deck.x + deck.w - 0.8, deck.y + 0.8, 0);
      L.item('plant', deck.x + deck.w - 1.2, deck.y + deck.h - 1.2, 0);
          }
    L.notes.push('The hot tub sits on its own deck in the back corner with privacy screens toward the neighbors. Loungers get the afternoon sun.');
    return t;
  },

  garden(L) {
    const t = L.terrace(6, 36, 10, 'flagstone', 'Dining Terrace');
    if (!t) return null;
    const y0 = t.yBack;
    L.item('umbrella', 21, y0 + 5, 0);
    L.item('outdoor_dining', 21, y0 + 5, 0);
    L.item('plant', 7.2, y0 + 1.2, 0);
    L.item('plant', 34.8, y0 + 1.2, 0);
    // raised beds in two rows with a path between them, fruit trees beside
    let row = y0 - 4;
    let beds = 0;
    for (let i = 0; i < 2 && row - 3 >= YARD_BACK; i += 1) {
      L.item('raised_bed', 7, row - 1.5, 0);
      L.item('raised_bed', 17, row - 1.5, 0);
      beds += 2;
      row -= 6;
    }
    if (beds) L.item('garden_bench', 12, y0 - 2, 180);
    for (const [fx, dy] of [[26, 6], [26, 13]]) if (y0 - dy - 2.5 >= YARD_BACK) L.item('fruit_tree', fx, y0 - dy, 0);
    const s = BACKYARD.shed;
    const pathTop = s.y + s.h + 0.6;
    if (y0 - pathTop > 1) L.pad(33.5, pathTop, 3, y0 - pathTop, 'gravel', 'Path to Shed', 'path to the shed');
    if (!beds) L.skipped.push('raised beds');
    L.notes.push(`${beds} raised vegetable beds and fruit trees fill the sunny middle of the yard. A gravel path runs straight to the shed.`);
    return t;
  },

  family(L) {
    const t = L.terrace(4, 39, 12, 'pavers', 'Family Patio');
    if (!t) return null;
    const y0 = t.yBack;
    L.item('outdoor_dining', 14, y0 + 6, 0);
    L.item('grill_island', 31, y0 + 1.8, 0);
    L.item('outdoor_sofa', 30, t.deepest - 2.4, 180);
    L.item('plant', 5, y0 + 1, 0);
    // a soft lawn for play, in view of the house
    const lawnTop = y0 - 1;
    const lawnH = Math.min(22, lawnTop - YARD_BACK);
    if (lawnH >= 9) {
      const lawn = L.pad(1, lawnTop - lawnH, 27, lawnH, 'turf', 'Play Lawn', 'play lawn');
      if (lawn) {
        L.item('play_set', lawn.x + 7.5, lawn.y + 4.5, 0);
        if (lawn.h >= 18) L.item('trampoline', lawn.x + 20.5, lawn.y + 6, 0);
        else L.skipped.push('trampoline');
      }
    }
    L.notes.push('Parents at the table can see the whole play lawn. Soft turf goes under the swing set and trampoline.');
    return t;
  },
};

// Lay a patio idea into the plan. Returns { title, notes, sqft, yardLeft } or null if nothing fits.
export function addPatioIdea(plan, id) {
  const idea = PATIO_IDEAS.find((p) => p.id === id);
  const build = BUILDERS[id];
  if (!idea || !build) return null;
  const L = new Layout(plan);
  const t = build(L);
  if (!t) return null;
  L.apply();
  const sqft = Math.round(L.rooms.reduce((s, r) => s + r.w * r.h, 0));
  const backMost = Math.min(...L.rooms.map((r) => r.y));
  const yardLeft = Math.max(0, Math.round(backMost - PROPERTY_LINES.back));
  const notes = [`${idea.title}: ${sqft} sq ft of patio and paths, about ${yardLeft}′ of yard left before the back fence.`, ...L.notes];
  const hasAddition = plan.rooms.some((r) => r.isNew && r.type !== 'patio' && r.y < 2.5);
  if (L.skipped.length) {
    notes.push(
      hasAddition
        ? `Not enough room behind this addition for the ${L.skipped.join(', ')}. A smaller addition frees up yard.`
        : `Left out the ${L.skipped.join(', ')}: it doesn’t fit between the patio, the shed and the back fence.`
    );
  }
  return { title: idea.title, notes, sqft, yardLeft };
}
