// HomelessWilliams — Smart Room-Type Furniture Auto-Fill Engine
// Inspects room dimensions, room type, and bordering doors to place non-overlapping,
// nicely oriented furniture. Calling autoFillRoom repeatedly cycles layout variants.

import { FURNITURE_BY_ID } from './catalog.js';

let idSeq = 1;
function makeId(prefix = 'fa') {
  idSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${idSeq}`;
}

function getFootprint(catalogId, rot) {
  const item = FURNITURE_BY_ID[catalogId];
  if (!item) return { w: 2, d: 2 };
  const r = ((rot % 360) + 360) % 360;
  if (r === 90 || r === 270) return { w: item.d, d: item.w };
  return { w: item.w, d: item.d };
}

function rectsOverlap(a, b, pad = 0.25) {
  return (
    a.x - a.w / 2 + pad < b.x + b.w / 2 &&
    a.x + a.w / 2 - pad > b.x - b.w / 2 &&
    a.y - a.d / 2 + pad < b.y + b.d / 2 &&
    a.y + a.d / 2 - pad > b.y - b.d / 2
  );
}

// Find door clearance zones inside/adjacent to a room so furniture never blocks doors
function getDoorZonesForRoom(room, plan) {
  const zones = [];
  const wallMap = new Map(plan.walls.map((w) => [w.id, w]));
  for (const door of plan.doors) {
    const wall = wallMap.get(door.wallId);
    if (!wall) continue;
    const dx = wall.x2 - wall.x1;
    const dy = wall.y2 - wall.y1;
    const len = Math.hypot(dx, dy);
    if (len < 0.1) continue;
    const t = Math.max(0, Math.min(1, door.offset / len));
    const cx = wall.x1 + dx * t;
    const cy = wall.y1 + dy * t;
    // Check if door center is within 1.5 ft of room boundary
    if (
      cx >= room.x - 1.5 &&
      cx <= room.x + room.w + 1.5 &&
      cy >= room.y - 1.5 &&
      cy <= room.y + room.h + 1.5
    ) {
      const clearance = door.type === 'garage' ? 3.0 : 2.8;
      zones.push({
        x: cx,
        y: cy,
        w: Math.max(door.width, clearance),
        d: Math.max(door.width, clearance),
      });
    }
  }
  return zones;
}

// Determine which of the 4 walls (north, south, west, east) has fewest doors
function pickBestHeadWall(room, doorZones, variant = 0) {
  const sides = ['west', 'north', 'east', 'south'];
  const scores = sides.map((side, idx) => {
    let penalty = 0;
    for (const dz of doorZones) {
      if (side === 'north' && Math.abs(dz.y - room.y) < 2.2) penalty += 10;
      if (side === 'south' && Math.abs(dz.y - (room.y + room.h)) < 2.2) penalty += 10;
      if (side === 'west' && Math.abs(dz.x - room.x) < 2.2) penalty += 10;
      if (side === 'east' && Math.abs(dz.x - (room.x + room.w)) < 2.2) penalty += 10;
    }
    // Slight preference for longer dimension perpendicular to head wall
    if ((side === 'west' || side === 'east') && room.w < 9.5) penalty += 4;
    if ((side === 'north' || side === 'south') && room.h < 9.5) penalty += 4;
    return { side, penalty, order: (idx + variant) % 4 };
  });
  scores.sort((a, b) => a.penalty - b.penalty || a.order - b.order);
  return scores[0].side;
}

export function autoFillRoom(room, plan, variant = 0) {
  const doorZones = getDoorZonesForRoom(room, plan);
  const placed = [];
  const margin = 0.35;

  const tryPlace = (catalogId, x, y, rot = 0, options = {}) => {
    const spec = FURNITURE_BY_ID[catalogId];
    if (!spec) return false;
    const fp = getFootprint(catalogId, rot);
    const minX = room.x + fp.w / 2 + margin;
    const maxX = room.x + room.w - fp.w / 2 - margin;
    const minY = room.y + fp.d / 2 + margin;
    const maxY = room.y + room.h - fp.d / 2 - margin;
    if (minX > maxX + 0.1 || minY > maxY + 0.1) return false;

    const cx = Math.max(minX, Math.min(maxX, x));
    const cy = Math.max(minY, Math.min(maxY, y));
    const box = { x: cx, y: cy, w: fp.w, d: fp.d };

    const isRug = spec.shape === 'rug';
    if (!isRug && !options.ignoreDoors) {
      for (const dz of doorZones) {
        if (rectsOverlap(box, dz, 0.3)) return false;
      }
    }
    if (!isRug) {
      for (const p of placed) {
        const pSpec = FURNITURE_BY_ID[p.catalogId];
        if (pSpec && pSpec.shape === 'rug') continue;
        const pFp = getFootprint(p.catalogId, p.rot);
        if (rectsOverlap(box, { x: p.x, y: p.y, w: pFp.w, d: pFp.d }, 0.15)) {
          return false;
        }
      }
    }
    placed.push({
      id: makeId('f'),
      catalogId,
      x: Math.round(cx * 4) / 4,
      y: Math.round(cy * 4) / 4,
      rot: ((rot % 360) + 360) % 360,
    });
    return true;
  };

  const cx = room.x + room.w / 2;
  const cy = room.y + room.h / 2;
  const bestWall = pickBestHeadWall(room, doorZones, variant);

  switch (room.type) {
    case 'primary_bedroom':
    case 'bedroom': {
      const isPrimary = room.type === 'primary_bedroom' || (room.w >= 12.5 && room.h >= 12);
      const bedId = isPrimary ? 'bed_king' : room.w >= 9.5 && room.h >= 9.5 ? 'bed_queen' : 'bed_twin';
      const bed = FURNITURE_BY_ID[bedId];

      // Put area rug first (rendered underneath)
      if (room.w >= 9 && room.h >= 9) {
        tryPlace('rug_bedroom', cx, cy, room.w > room.h ? 0 : 90, { ignoreDoors: true });
      }

      if (bestWall === 'west') {
        const bx = room.x + bed.d / 2 + 0.4;
        tryPlace(bedId, bx, cy, 270);
        tryPlace('nightstand', room.x + 1.1, cy - bed.w / 2 - 1.1, 270);
        tryPlace('nightstand', room.x + 1.1, cy + bed.w / 2 + 1.1, 270);
        tryPlace('dresser', room.x + room.w - 1.2, cy, 90);
        tryPlace('armchair', room.x + room.w - 2.0, room.y + 2.0, 45);
        tryPlace('plant', room.x + room.w - 1.3, room.y + room.h - 1.3, 0);
      } else if (bestWall === 'east') {
        const bx = room.x + room.w - bed.d / 2 - 0.4;
        tryPlace(bedId, bx, cy, 90);
        tryPlace('nightstand', room.x + room.w - 1.1, cy - bed.w / 2 - 1.1, 90);
        tryPlace('nightstand', room.x + room.w - 1.1, cy + bed.w / 2 + 1.1, 90);
        tryPlace('dresser', room.x + 1.2, cy, 270);
        tryPlace('plant', room.x + 1.3, room.y + 1.3, 0);
      } else if (bestWall === 'north') {
        const by = room.y + bed.d / 2 + 0.4;
        tryPlace(bedId, cx, by, 0);
        tryPlace('nightstand', cx - bed.w / 2 - 1.1, room.y + 1.1, 0);
        tryPlace('nightstand', cx + bed.w / 2 + 1.1, room.y + 1.1, 0);
        tryPlace('dresser', cx, room.y + room.h - 1.2, 180);
        tryPlace('armchair', room.x + 2.0, room.y + room.h - 2.0, 45);
        tryPlace('plant', room.x + room.w - 1.3, room.y + room.h - 1.3, 0);
      } else {
        const by = room.y + room.h - bed.d / 2 - 0.4;
        tryPlace(bedId, cx, by, 180);
        tryPlace('nightstand', cx - bed.w / 2 - 1.1, room.y + room.h - 1.1, 180);
        tryPlace('nightstand', cx + bed.w / 2 + 1.1, room.y + room.h - 1.1, 180);
        tryPlace('dresser', cx, room.y + 1.2, 0);
        tryPlace('plant', room.x + 1.3, room.y + 1.3, 0);
      }
      break;
    }

    case 'bathroom': {
      const useShower = variant % 2 === 1 && room.w >= 7 && room.h >= 6.5;
      const doubleVanity = room.w >= 8.5 || room.h >= 8.5;
      if (useShower) {
        tryPlace('shower', room.x + 2.1, room.y + 2.1, 0) ||
          tryPlace('shower', room.x + room.w - 2.1, room.y + 2.1, 0);
      } else {
        tryPlace('bathtub', room.x + 2.9, room.y + 1.65, 0) ||
          tryPlace('bathtub', room.x + 1.65, room.y + 2.9, 90);
      }
      tryPlace('toilet', room.x + room.w - 1.2, room.y + 1.6, 0) ||
        tryPlace('toilet', room.x + room.w - 1.6, room.y + room.h - 1.4, 270);
      if (doubleVanity) {
        tryPlace('vanity_double', room.x + room.w / 2, room.y + room.h - 1.25, 180) ||
          tryPlace('vanity_single', room.x + 1.9, room.y + room.h - 1.25, 180);
      } else {
        tryPlace('vanity_single', room.x + 1.9, room.y + room.h - 1.25, 180) ||
          tryPlace('vanity_single', room.x + room.w - 1.9, room.y + room.h - 1.25, 180);
      }
      tryPlace('plant', room.x + room.w - 1.1, room.y + room.h - 1.1, 0);
      break;
    }

    case 'half_bath': {
      // Powder room: toilet + small vanity, no tub/shower
      tryPlace('toilet', room.x + room.w - 1.2, room.y + 1.6, 0) ||
        tryPlace('toilet', room.x + 1.2, room.y + 1.6, 0);
      tryPlace('vanity_single', room.x + 1.9, room.y + 1.25, 0) ||
        tryPlace('vanity_single', room.x + 1.9, room.y + room.h - 1.25, 180);
      break;
    }

    case 'kitchen': {
      // North counter run: counter + sink + counter
      tryPlace('kitchen_sink', cx, room.y + 1.4, 0);
      tryPlace('counter_short', room.x + 1.65, room.y + 1.4, 0);
      tryPlace('counter_short', room.x + room.w - 1.65, room.y + 1.4, 0);

      // East wall run: stove + counter + fridge
      tryPlace('stove', room.x + room.w - 1.45, room.y + 4.4, 90);
      tryPlace('counter_short', room.x + room.w - 1.4, room.y + 7.2, 90);
      tryPlace('fridge', room.x + room.w - 1.65, room.y + 10.2, 90) ||
        tryPlace('fridge', room.x + 1.75, room.y + 4.4, 270);

      // Add a center island when kitchen is spacious enough (>= 11.5' wide and >= 11' deep)
      if (room.w >= 11.5 && room.h >= 11) {
        tryPlace('island', cx - 0.6, cy + 1.0, variant % 2 === 0 ? 0 : 90);
      }
      // Optional pantry along west wall if wide enough
      if (room.w >= 13) {
        tryPlace('pantry', room.x + 1.4, room.y + 5.5, 270);
      }
      break;
    }

    case 'living': {
      tryPlace('rug_living', cx, cy, 0, { ignoreDoors: true });
      const useSectional = room.w >= 13 && room.h >= 12 && variant % 2 === 1;
      if (useSectional) {
        tryPlace('sectional', cx - 1.0, cy - 1.8, 0);
      } else {
        tryPlace('sofa_3', cx, room.y + 2.6, 0);
        tryPlace('armchair', room.x + 2.2, cy + 0.5, 270);
      }
      tryPlace('coffee_table', cx, cy + 0.2, 0);
      tryPlace('tv_console', room.x + room.w - 1.2, cy, 270) ||
        tryPlace('tv_console', cx, room.y + room.h - 1.2, 180);
      tryPlace('floor_lamp', room.x + 1.3, room.y + 1.5, 0);
      tryPlace('plant', room.x + room.w - 1.3, room.y + room.h - 1.3, 0);
      break;
    }

    case 'dining': {
      if (room.w >= 8 && room.h >= 8) {
        const useRound = variant % 2 === 1 || room.w < 9;
        tryPlace(useRound ? 'dining_round' : 'dining_6', cx, cy, room.h > room.w ? 90 : 0);
      } else {
        tryPlace('dining_round', cx, cy, 0);
      }
      tryPlace('plant', room.x + 1.2, room.y + 1.2, 0);
      break;
    }

    case 'office': {
      tryPlace('rug_bedroom', cx, cy, 0, { ignoreDoors: true });
      tryPlace('desk_set', cx, room.y + 2.2, 0);
      tryPlace('bookshelf', room.x + room.w - 1.0, cy, 270);
      tryPlace('armchair', room.x + 2.0, room.y + room.h - 2.0, 45);
      tryPlace('plant', room.x + room.w - 1.3, room.y + room.h - 1.3, 0);
      break;
    }

    case 'laundry': {
      tryPlace('washer_dryer', cx, room.y + 1.55, 0);
      tryPlace('counter_short', cx, room.y + room.h - 1.4, 180);
      break;
    }

    case 'closet': {
      if (room.w >= room.h) {
        tryPlace('wardrobe', cx, room.y + 1.15, 0);
      } else {
        tryPlace('wardrobe', room.x + 1.15, cy, 90);
      }
      break;
    }

    case 'garage': {
      tryPlace('car', cx, room.y + room.h - 8.8, 0, { ignoreDoors: true });
      tryPlace('workbench', cx, room.y + 1.6, 0);
      break;
    }

    case 'patio': {
      tryPlace('patio_set', cx, cy, 0);
      tryPlace('plant', room.x + 1.4, room.y + 1.4, 0);
      tryPlace('plant', room.x + room.w - 1.4, room.y + 1.4, 0);
      break;
    }

    default: {
      tryPlace('plant', room.x + 1.3, room.y + 1.3, 0);
      break;
    }
  }

  return placed;
}

// Replace furniture inside a specific room with fresh auto-filled items
export function applyAutoFillToRoom(plan, roomId, variant = 0) {
  const room = plan.rooms.find((r) => r.id === roomId);
  if (!room) return 0;

  // Remove existing furniture centered inside this room
  plan.furniture = plan.furniture.filter((f) => {
    return !(
      f.x >= room.x &&
      f.x <= room.x + room.w &&
      f.y >= room.y &&
      f.y <= room.y + room.h
    );
  });

  const added = autoFillRoom(room, plan, variant);
  plan.furniture.push(...added);
  return added.length;
}

export function applyAutoFillWholeHouse(plan, variant = 0) {
  let total = 0;
  for (const room of plan.rooms) {
    if (room.type === 'hallway') continue;
    total += applyAutoFillToRoom(plan, room.id, variant);
  }
  return total;
}
