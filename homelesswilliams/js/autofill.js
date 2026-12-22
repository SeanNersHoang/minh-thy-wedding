// HomelessWilliams — Smart Floor-Aware Room Furniture Auto-Fill Engine
// Respects room dimensions, room type, floor level (1F / 2F), and doorway clearances.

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
    a.z - a.d / 2 + pad < b.z + b.d / 2 &&
    a.z + a.d / 2 - pad > b.z - b.d / 2
  );
}

function getDoorZonesForRoom(room, plan) {
  const zones = [];
  const fl = room.floorLevel || 1;
  const wallMap = new Map(plan.walls.map((w) => [w.id, w]));
  for (const door of plan.doors) {
    const wall = wallMap.get(door.wallId);
    if (!wall || (wall.floorLevel || 1) !== fl) continue;
    const dx = wall.x2 - wall.x1;
    const dz = wall.z2 - wall.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) continue;
    const t = Math.max(0, Math.min(1, door.offset / len));
    const cx = wall.x1 + dx * t;
    const cz = wall.z1 + dz * t;
    if (
      cx >= room.x - 1.5 &&
      cx <= room.x + room.w + 1.5 &&
      cz >= room.z - 1.5 &&
      cz <= room.z + room.h + 1.5
    ) {
      const clearance = door.type === 'garage' ? 3.0 : 2.8;
      zones.push({
        x: cx,
        z: cz,
        w: Math.max(door.width, clearance),
        d: Math.max(door.width, clearance),
      });
    }
  }
  return zones;
}

function pickBestHeadWall(room, doorZones, variant = 0) {
  const sides = ['west', 'north', 'east', 'south'];
  const scores = sides.map((side, idx) => {
    let penalty = 0;
    for (const dz of doorZones) {
      if (side === 'north' && Math.abs(dz.z - room.z) < 2.2) penalty += 10;
      if (side === 'south' && Math.abs(dz.z - (room.z + room.h)) < 2.2) penalty += 10;
      if (side === 'west' && Math.abs(dz.x - room.x) < 2.2) penalty += 10;
      if (side === 'east' && Math.abs(dz.x - (room.x + room.w)) < 2.2) penalty += 10;
    }
    if ((side === 'west' || side === 'east') && room.w < 9.5) penalty += 4;
    if ((side === 'north' || side === 'south') && room.h < 9.5) penalty += 4;
    return { side, penalty, order: (idx + variant) % 4 };
  });
  scores.sort((a, b) => a.penalty - b.penalty || a.order - b.order);
  return scores[0].side;
}

export function autoFillRoom(room, plan, variant = 0, markNew = true) {
  const doorZones = getDoorZonesForRoom(room, plan);
  const placed = [];
  const margin = 0.35;
  const fl = room.floorLevel || 1;

  const tryPlace = (catalogId, x, z, rot = 0, options = {}) => {
    const spec = FURNITURE_BY_ID[catalogId];
    if (!spec) return false;
    const fp = getFootprint(catalogId, rot);
    const minX = room.x + fp.w / 2 + margin;
    const maxX = room.x + room.w - fp.w / 2 - margin;
    const minZ = room.z + fp.d / 2 + margin;
    const maxZ = room.z + room.h - fp.d / 2 - margin;
    if (minX > maxX + 0.1 || minZ > maxZ + 0.1) return false;

    const cx = Math.max(minX, Math.min(maxX, x));
    const cz = Math.max(minZ, Math.min(maxZ, z));
    const box = { x: cx, z: cz, w: fp.w, d: fp.d };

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
        if (rectsOverlap(box, { x: p.x, z: p.z, w: pFp.w, d: pFp.d }, 0.15)) {
          return false;
        }
      }
    }
    placed.push({
      id: makeId('f'),
      catalogId,
      x: Math.round(cx * 4) / 4,
      z: Math.round(cz * 4) / 4,
      rot: ((rot % 360) + 360) % 360,
      floorLevel: fl,
      isNew: markNew,
    });
    return true;
  };

  const cx = room.x + room.w / 2;
  const cz = room.z + room.h / 2;
  const bestWall = pickBestHeadWall(room, doorZones, variant);

  switch (room.type) {
    case 'primary_bedroom':
    case 'bedroom': {
      const isPrimary = room.type === 'primary_bedroom' || (room.w >= 12.5 && room.h >= 12);
      const bedId = isPrimary ? 'bed_king' : room.w >= 9.5 && room.h >= 9.5 ? 'bed_queen' : 'bed_twin';
      const bed = FURNITURE_BY_ID[bedId];

      if (room.w >= 9 && room.h >= 9) {
        tryPlace('rug_bedroom', cx, cz, room.w > room.h ? 0 : 90, { ignoreDoors: true });
      }

      if (bestWall === 'west') {
        tryPlace(bedId, room.x + bed.d / 2 + 0.4, cz, 270);
        tryPlace('nightstand', room.x + 1.1, cz - bed.w / 2 - 1.1, 270);
        tryPlace('nightstand', room.x + 1.1, cz + bed.w / 2 + 1.1, 270);
        tryPlace('dresser', room.x + room.w - 1.2, cz, 90);
        tryPlace('armchair', room.x + room.w - 2.0, room.z + 2.0, 45);
        tryPlace('plant', room.x + room.w - 1.3, room.z + room.h - 1.3, 0);
      } else if (bestWall === 'east') {
        tryPlace(bedId, room.x + room.w - bed.d / 2 - 0.4, cz, 90);
        tryPlace('nightstand', room.x + room.w - 1.1, cz - bed.w / 2 - 1.1, 90);
        tryPlace('nightstand', room.x + room.w - 1.1, cz + bed.w / 2 + 1.1, 90);
        tryPlace('dresser', room.x + 1.2, cz, 270);
        tryPlace('plant', room.x + 1.3, room.z + 1.3, 0);
      } else if (bestWall === 'north') {
        tryPlace(bedId, cx, room.z + bed.d / 2 + 0.4, 0);
        tryPlace('nightstand', cx - bed.w / 2 - 1.1, room.z + 1.1, 0);
        tryPlace('nightstand', cx + bed.w / 2 + 1.1, room.z + 1.1, 0);
        tryPlace('dresser', cx, room.z + room.h - 1.2, 180);
        tryPlace('armchair', room.x + 2.0, room.z + room.h - 2.0, 225);
        tryPlace('plant', room.x + room.w - 1.3, room.z + room.h - 1.3, 0);
      } else {
        tryPlace(bedId, cx, room.z + room.h - bed.d / 2 - 0.4, 180);
        tryPlace('nightstand', cx - bed.w / 2 - 1.1, room.z + room.h - 1.1, 180);
        tryPlace('nightstand', cx + bed.w / 2 + 1.1, room.z + room.h - 1.1, 180);
        tryPlace('dresser', cx, room.z + 1.2, 0);
        tryPlace('plant', room.x + 1.3, room.z + 1.3, 0);
      }
      break;
    }

    case 'bathroom': {
      const useShower = variant % 2 === 1 && room.w >= 7 && room.h >= 6.5;
      const doubleVanity = room.w >= 8.5 || room.h >= 8.5;
      if (useShower) {
        tryPlace('shower', room.x + 2.1, room.z + 2.1, 0) ||
          tryPlace('shower', room.x + room.w - 2.1, room.z + 2.1, 0);
      } else {
        tryPlace('bathtub', room.x + 2.9, room.z + 1.65, 0) ||
          tryPlace('bathtub', room.x + 1.65, room.z + 2.9, 270);
      }
      tryPlace('toilet', room.x + room.w - 1.2, room.z + 1.6, 0) ||
        tryPlace('toilet', room.x + room.w - 1.6, room.z + room.h - 1.4, 90);
      if (doubleVanity) {
        tryPlace('vanity_double', cx, room.z + room.h - 1.25, 180) ||
          tryPlace('vanity_single', room.x + 1.9, room.z + room.h - 1.25, 180);
      } else {
        tryPlace('vanity_single', room.x + 1.9, room.z + room.h - 1.25, 180) ||
          tryPlace('vanity_single', room.x + room.w - 1.9, room.z + room.h - 1.25, 180);
      }
      tryPlace('plant', room.x + room.w - 1.1, room.z + room.h - 1.1, 0);
      break;
    }

    case 'kitchen': {
      tryPlace('kitchen_sink', cx, room.z + 1.4, 0);
      tryPlace('counter_short', room.x + 1.65, room.z + 1.4, 0);
      tryPlace('counter_short', room.x + room.w - 1.65, room.z + 1.4, 0);
      tryPlace('stove', room.x + room.w - 1.45, room.z + 4.4, 90);
      tryPlace('counter_short', room.x + room.w - 1.4, room.z + 7.2, 90);
      tryPlace('fridge', room.x + room.w - 1.65, room.z + 10.2, 90) ||
        tryPlace('fridge', room.x + 1.75, room.z + 4.4, 270);
      if (room.w >= 11.5 && room.h >= 11) {
        tryPlace('island', cx - 0.5, cz + 0.8, variant % 2 === 0 ? 0 : 90);
      }
      if (room.w >= 13) {
        tryPlace('pantry', room.x + 1.4, room.z + 5.5, 270);
      }
      break;
    }

    case 'living': {
      tryPlace('rug_living', cx, cz, 0, { ignoreDoors: true });
      const useSectional = room.w >= 13 && room.h >= 12 && variant % 2 === 1;
      if (useSectional) {
        tryPlace('sectional', cx - 0.8, cz - 1.6, 0);
      } else {
        tryPlace('sofa_3', cx, room.z + 2.6, 0);
        tryPlace('armchair', room.x + 2.2, cz + 0.5, 270);
      }
      tryPlace('coffee_table', cx, cz + 0.2, 0);
      tryPlace('tv_console', room.x + room.w - 1.2, cz, 270) ||
        tryPlace('tv_console', cx, room.z + room.h - 1.2, 180);
      tryPlace('floor_lamp', room.x + 1.3, room.z + 1.5, 0);
      tryPlace('plant', room.x + room.w - 1.3, room.z + room.h - 1.3, 0);
      break;
    }

    case 'dining': {
      const useRound = variant % 2 === 1 || room.w < 9;
      tryPlace(useRound ? 'dining_round' : 'dining_6', cx, cz, room.h > room.w ? 90 : 0);
      tryPlace('plant', room.x + 1.2, room.z + 1.2, 0);
      break;
    }

    case 'office': {
      tryPlace('rug_bedroom', cx, cz, 0, { ignoreDoors: true });
      tryPlace('desk_set', cx, room.z + 2.2, 0);
      tryPlace('bookshelf', room.x + room.w - 1.0, cz, 90);
      tryPlace('armchair', room.x + 2.0, room.z + room.h - 2.0, 225);
      tryPlace('plant', room.x + room.w - 1.3, room.z + room.h - 1.3, 0);
      break;
    }

    case 'laundry': {
      tryPlace('washer_dryer', cx, room.z + 1.55, 0);
      tryPlace('counter_short', cx, room.z + room.h - 1.4, 180);
      break;
    }

    case 'closet': {
      if (room.w >= room.h) {
        tryPlace('wardrobe', cx, room.z + 1.15, 0);
      } else {
        tryPlace('wardrobe', room.x + 1.15, cz, 270);
      }
      break;
    }

    case 'garage': {
      tryPlace('car', cx, room.z + room.h - 8.8, 0, { ignoreDoors: true });
      tryPlace('workbench', cx, room.z + 1.6, 0);
      break;
    }

    case 'patio': {
      tryPlace('plant', room.x + 1.4, room.z + 1.4, 0);
      tryPlace('plant', room.x + room.w - 1.4, room.z + 1.4, 0);
      break;
    }

    default: {
      tryPlace('plant', room.x + 1.3, room.z + 1.3, 0);
      break;
    }
  }

  return placed;
}

export function applyAutoFillToRoom(plan, roomId, variant = 0, markNew = true) {
  const room = plan.rooms.find((r) => r.id === roomId);
  if (!room) return 0;
  const fl = room.floorLevel || 1;

  plan.furniture = plan.furniture.filter((f) => {
    if ((f.floorLevel || 1) !== fl) return true;
    return !(
      f.x >= room.x &&
      f.x <= room.x + room.w &&
      f.z >= room.z &&
      f.z <= room.z + room.h
    );
  });

  const added = autoFillRoom(room, plan, variant, markNew);
  plan.furniture.push(...added);
  return added.length;
}

export function applyAutoFillWholeHouse(plan, variant = 0, markNew = true) {
  let total = 0;
  for (const room of plan.rooms) {
    if (room.type === 'hallway' || room.type === 'patio') continue;
    total += applyAutoFillToRoom(plan, room.id, variant, markNew);
  }
  return total;
}
