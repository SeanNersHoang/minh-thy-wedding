// HomelessWilliams — San Mateo R1-C Zoning Rules & Bay Area (Peninsula) Real-Life Cost Engine
// Property: 3726 Martin Dr, San Mateo, CA 94403
// Lot: 5,000 sq ft (50' wide x 100' deep)
// Coordinate System (feet):
//   X (side-to-side along Martin Dr): Lot spans -3.75 .. 46.25 (50.0')
//     Buildable interior width (respecting 5' side setbacks vs neighbors 3730 & 3722): 0.0 .. 42.5 (42.5')
//   Z (back-to-front, North=Backyard, South=Martin Dr): Lot spans -51.0 (back fence) .. 49.0 (front sidewalk) (100.0')
//     Front setback line (aligned with garage front, 15' from sidewalk): z <= 34.0
//     Rear setback line (1st floor, 15' from back fence): z >= -36.0
//     Rear setback line (2nd floor, 25' from back fence per SMMC 27.18): z >= -26.0

export const LOT = {
  address: '3726 Martin Dr, San Mateo, CA 94403',
  zoning: 'R1-C (Single-Family Residential)',
  lotSqFt: 5000,
  minX: -3.75,
  maxX: 46.25, // 50' wide
  minZ: -51.0, // Back fence (Casanova Dr neighbors behind)
  maxZ: 49.0,  // Front sidewalk (Martin Dr)

  // Enforceable build envelope (respecting side neighbors 3730 & 3722 + front/rear setbacks)
  buildMinX: 0.0,
  buildMaxX: 42.5,
  buildMaxZFront: 34.0,  // 15' front setback (matches existing garage front)
  buildMinZRear1F: -36.0, // 15' rear setback (single story)
  buildMinZRear2F: -26.0, // 25' rear setback (second story)

  // San Mateo R1-C FAR & coverage caps
  maxFAR: 0.50,
  maxGrossSqFt: 2500, // 0.50 * 5,000 (San Mateo counts attached garage in gross FAR!)
  maxLotCoveragePct: 50,
  sfddr2ndFloorThreshold: 200, // >200 sf 2nd floor triggers San Mateo SFDDR Design Review
};

// Bay Area / San Mateo 2026 realistic construction rates (USD)
export const BAY_AREA_RATES = {
  dryAddition1F: 450,      // $/sf — bedroom, living, dining, hallway, office, closet
  wetBath1F: 620,          // $/sf — new bathroom (min $30k for plumbing/waterproofing)
  wetBathMin: 30000,
  kitchenNew: 680,         // $/sf — new/expanded kitchen (cabinets, stone, appliances rough-in)
  kitchenRemodel: 460,     // $/sf — remodeling existing kitchen footprint
  laundry1F: 520,          // $/sf
  dryAddition2F: 580,      // $/sf — second story structural + framing + stairs
  wetBath2F: 740,          // $/sf — second story bathroom
  garageConversion: 280,   // $/sf — converting existing garage footprint into living
  garageNew: 260,          // $/sf — building garage from scratch (empty lot)
  patioDeck: 75,           // $/sf — cedar deck / paver patio
  wallExteriorPerFt: 380,  // $/lf — standalone drawn exterior wall
  wallInteriorPerFt: 185,  // $/lf — standalone drawn interior partition wall
  exteriorRepaintHouse: 18500, // whole-house stucco/siding upgrade
  roofShingleReplace: 24000,
  roofMetalUpgrade: 36000,
  floorRefreshPerSf: 18,
  paintInteriorPerSf: 6,
  softCostRate: 0.16,      // 16% San Mateo permits, architecture, structural, Title 24
  sfddrDesignReviewFee: 14000, // San Mateo Single-Family Dwelling Design Review + drawings
  demoBasePerRoom: 3200,
};

export function formatMoney(amount) {
  const n = Math.round(amount || 0);
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US')}`;
}

export function formatMoneyShort(amount) {
  const n = Math.round(amount || 0);
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 1000) return `$${Math.round(n / 1000)}k`;
  return `$${n}`;
}

// Validate whether a room rectangle fits inside the San Mateo build envelope
export function validateRoomBounds(rect, floor = 1, type = 'bedroom') {
  const { x, z, w, h } = rect;
  const x2 = x + w;
  const z2 = z + h;

  // Patios & decks can go closer to rear fence (4' setback), still inside side property lines
  if (type === 'patio') {
    if (x < LOT.minX + 1.5) return { ok: false, reason: 'Blocked: 3730 Martin Dr neighbor property line' };
    if (x2 > LOT.maxX - 1.5) return { ok: false, reason: 'Blocked: 3722 Martin Dr neighbor property line' };
    if (z < LOT.minZ + 4) return { ok: false, reason: 'Blocked: Back fence (4\' patio setback)' };
    if (z2 > LOT.maxZ - 5) return { ok: false, reason: 'Blocked: Front sidewalk / street boundary' };
    return { ok: true, reason: '' };
  }

  if (x < LOT.buildMinX - 0.01) {
    return { ok: false, reason: 'Blocked: Left side setback (5\' from 3730 Martin Dr)' };
  }
  if (x2 > LOT.buildMaxX + 0.01) {
    return { ok: false, reason: 'Blocked: Right side setback (5\' from 3722 Martin Dr)' };
  }
  if (z2 > LOT.buildMaxZFront + 0.01) {
    return { ok: false, reason: 'Blocked: San Mateo 15\' front yard setback' };
  }
  const minRearZ = floor >= 2 ? LOT.buildMinZRear2F : LOT.buildMinZRear1F;
  if (z < minRearZ - 0.01) {
    return {
      ok: false,
      reason:
        floor >= 2
          ? 'Blocked: San Mateo 25\' rear setback for 2nd story'
          : 'Blocked: San Mateo 15\' rear setback from Casanova Dr fence',
    };
  }
  return { ok: true, reason: '' };
}

// Compute union area of rectangles on a floor via sweep-line so overlapping rooms never double-count
function computeUnionArea(rects) {
  if (rects.length === 0) return 0;
  const xs = Array.from(new Set(rects.flatMap((r) => [r.x, r.x + r.w]))).sort((a, b) => a - b);
  let area = 0;
  for (let i = 0; i < xs.length - 1; i += 1) {
    const x0 = xs[i];
    const x1 = xs[i + 1];
    const dx = x1 - x0;
    if (dx <= 1e-6) continue;
    const intervals = [];
    for (const r of rects) {
      if (r.x <= x0 + 1e-6 && r.x + r.w >= x1 - 1e-6) {
        intervals.push([r.z, r.z + r.h]);
      }
    }
    if (intervals.length === 0) continue;
    intervals.sort((a, b) => a[0] - b[0]);
    let curStart = intervals[0][0];
    let curEnd = intervals[0][1];
    for (let j = 1; j < intervals.length; j += 1) {
      if (intervals[j][0] <= curEnd) {
        curEnd = Math.max(curEnd, intervals[j][1]);
      } else {
        area += dx * (curEnd - curStart);
        curStart = intervals[j][0];
        curEnd = intervals[j][1];
      }
    }
    area += dx * (curEnd - curStart);
  }
  return area;
}

// Compute full San Mateo R1-C Zoning & FAR Metrics
export function computeZoningStats(plan, ROOM_TYPES) {
  let beds = 0;
  let baths = 0;
  const f1Enclosed = [];
  const f1Living = [];
  const f2Living = [];
  const garageRects = [];
  const patioRects = [];
  const newRooms = [];

  for (const r of plan.rooms) {
    const spec = ROOM_TYPES[r.type] || ROOM_TYPES.living;
    const fl = r.floorLevel || 1;
    if (spec.countsAsBed) beds += 1;
    if (spec.countsAsBath) baths += 1;
    if (r.isNew) newRooms.push(r);

    if (r.type === 'patio') {
      patioRects.push(r);
    } else if (r.type === 'garage') {
      garageRects.push(r);
      if (fl === 1) f1Enclosed.push(r);
    } else {
      if (fl === 1) {
        f1Living.push(r);
        f1Enclosed.push(r);
      } else {
        f2Living.push(r);
      }
    }
  }

  const living1F = Math.round(computeUnionArea(f1Living));
  const living2F = Math.round(computeUnionArea(f2Living));
  const livingSqFt = living1F + living2F;
  const garageSqFt = Math.round(computeUnionArea(garageRects));
  const patioSqFt = Math.round(computeUnionArea(patioRects));
  const footprint1F = Math.round(computeUnionArea(f1Enclosed));
  // San Mateo counts attached garage + 1F + 2F in Gross Floor Area for FAR
  const grossSqFt = footprint1F + living2F;
  const far = grossSqFt / LOT.lotSqFt;
  const coveragePct = (footprint1F / LOT.lotSqFt) * 100;
  const remainingFarSqFt = Math.max(0, LOT.maxGrossSqFt - grossSqFt);
  const exceedsFar = grossSqFt > LOT.maxGrossSqFt;
  const exceedsCoverage = coveragePct > LOT.maxLotCoveragePct;
  const triggersSFDDR = living2F > LOT.sfddr2ndFloorThreshold;

  // Check if any room violates setbacks
  const violations = [];
  if (exceedsFar) {
    violations.push(`Exceeds San Mateo 0.50 FAR cap (${grossSqFt.toLocaleString()} / 2,500 sf gross)`);
  }
  if (exceedsCoverage) {
    violations.push(`Exceeds 50% ground lot coverage (${coveragePct.toFixed(1)}%)`);
  }
  for (const r of plan.rooms) {
    const check = validateRoomBounds(r, r.floorLevel || 1, r.type);
    if (!check.ok) {
      violations.push(`${r.name}: ${check.reason}`);
    }
  }

  return {
    beds,
    baths,
    living1F,
    living2F,
    livingSqFt,
    garageSqFt,
    patioSqFt,
    footprint1F,
    grossSqFt,
    far,
    coveragePct,
    remainingFarSqFt,
    exceedsFar,
    exceedsCoverage,
    triggersSFDDR,
    violations,
    compliant: violations.length === 0,
  };
}

// Compute live marginal construction cost for a single room (for live drag tooltip!)
export function estimateSingleRoomCost(room, isEmptyLotMode = false) {
  const area = Math.max(0, room.w * room.h);
  const fl = room.floorLevel || 1;
  if (!room.isNew && !isEmptyLotMode) return 0;

  if (room.type === 'patio') return Math.round(area * BAY_AREA_RATES.patioDeck);
  if (room.type === 'garage') return Math.round(area * BAY_AREA_RATES.garageNew);
  if (room.isGarageConversion) return Math.round(area * BAY_AREA_RATES.garageConversion);

  if (fl >= 2) {
    if (room.type === 'bathroom') return Math.max(38000, Math.round(area * BAY_AREA_RATES.wetBath2F));
    return Math.round(area * BAY_AREA_RATES.dryAddition2F);
  }

  if (room.type === 'bathroom') {
    return Math.max(BAY_AREA_RATES.wetBathMin, Math.round(area * BAY_AREA_RATES.wetBath1F));
  }
  if (room.type === 'kitchen') {
    return Math.round(area * (room.isRemodel ? BAY_AREA_RATES.kitchenRemodel : BAY_AREA_RATES.kitchenNew));
  }
  if (room.type === 'laundry') {
    return Math.round(area * BAY_AREA_RATES.laundry1F);
  }
  return Math.round(area * BAY_AREA_RATES.dryAddition1F);
}

// Itemized Bay Area Construction & Decor Cost Ledger
export function estimateProjectCost(plan, catalog) {
  const { DOOR_TYPES, WINDOW_TYPES, FURNITURE_BY_ID, EXTERIOR_BY_ID } = catalog;
  const isEmptyLot = plan.meta?.mode === 'empty_lot';

  let additionsHard = 0;
  let kitchenBathHard = 0;
  let secondStoryHard = 0;
  let deckAndWallsHard = 0;
  let openingsHard = 0;
  let exteriorFinishHard = 0;
  let interiorDecorCost = 0;
  let exteriorDecorCost = 0;

  // 1. Rooms (additions, remodels, conversions, decks)
  let has2ndFloor = false;
  let secondFloorSqFt = 0;
  for (const r of plan.rooms) {
    const fl = r.floorLevel || 1;
    const area = Math.max(0, r.w * r.h);
    if (fl >= 2) {
      has2ndFloor = true;
      secondFloorSqFt += area;
    }

    const shouldCharge = isEmptyLot || r.isNew || r.isRemodel;
    if (shouldCharge) {
      const cost = estimateSingleRoomCost(r, isEmptyLot);
      if (r.type === 'patio') {
        deckAndWallsHard += cost;
      } else if (fl >= 2) {
        secondStoryHard += cost;
      } else if (r.type === 'kitchen' || r.type === 'bathroom') {
        kitchenBathHard += cost;
      } else {
        additionsHard += cost;
      }
    } else {
      // Check if user repainted or re-floored an existing room
      if (r.floorChanged) interiorDecorCost += Math.round(area * BAY_AREA_RATES.floorRefreshPerSf);
      if (r.wallPainted) interiorDecorCost += Math.round(area * BAY_AREA_RATES.paintInteriorPerSf);
    }
  }

  // 2. Standalone extra custom walls drawn by the user
  for (const w of plan.walls) {
    if (w.isNew && w.standalone) {
      const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
      deckAndWallsHard += Math.round(
        len * (w.kind === 'exterior' ? BAY_AREA_RATES.wallExteriorPerFt : BAY_AREA_RATES.wallInteriorPerFt)
      );
    }
  }

  // 3. New Doors & Windows
  for (const d of plan.doors) {
    if (isEmptyLot || d.isNew) {
      openingsHard += DOOR_TYPES[d.type]?.cost || 1200;
    }
  }
  for (const win of plan.windows) {
    if (isEmptyLot || win.isNew) {
      openingsHard += WINDOW_TYPES[win.type]?.cost || 1850;
    }
  }

  // 4. Exterior Siding / Roof Upgrades (only when enclosed rooms exist!)
  const hasEnclosedRooms = plan.rooms.some((r) => r.type !== 'patio');
  if (hasEnclosedRooms && plan.style?.exteriorChanged) {
    exteriorFinishHard += BAY_AREA_RATES.exteriorRepaintHouse;
  }
  if (hasEnclosedRooms && plan.style?.roofChanged) {
    const isMetal = plan.style?.roofMaterial === 'metal_tan' || plan.style?.roofMaterial === 'metal_black';
    exteriorFinishHard += isMetal ? BAY_AREA_RATES.roofMetalUpgrade : BAY_AREA_RATES.roofShingleReplace;
  }

  // 5. Interior Furniture & Exterior Landscaping
  for (const f of plan.furniture) {
    if (isEmptyLot || f.isNew) {
      const spec = FURNITURE_BY_ID[f.catalogId];
      if (spec) interiorDecorCost += spec.cost || 800;
    }
  }
  for (const ex of plan.exterior || []) {
    if (ex.isNew) {
      const spec = EXTERIOR_BY_ID[ex.catalogId];
      if (spec) exteriorDecorCost += spec.cost || 600;
    }
  }

  const hardConstruction =
    additionsHard + kitchenBathHard + secondStoryHard + deckAndWallsHard + openingsHard + exteriorFinishHard;
  const softCosts =
    hardConstruction > 0
      ? Math.round(hardConstruction * BAY_AREA_RATES.softCostRate) +
        (has2ndFloor && secondFloorSqFt > LOT.sfddr2ndFloorThreshold ? BAY_AREA_RATES.sfddrDesignReviewFee : 0)
      : 0;
  const decorTotal = interiorDecorCost + exteriorDecorCost;
  const grandTotal = hardConstruction + softCosts + decorTotal;

  return {
    additionsHard,
    kitchenBathHard,
    secondStoryHard,
    deckAndWallsHard,
    openingsHard,
    exteriorFinishHard,
    hardConstruction,
    softCosts,
    interiorDecorCost,
    exteriorDecorCost,
    decorTotal,
    grandTotal,
  };
}
