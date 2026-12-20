// HomelessWilliams — Future Addition & Remodel Layout Advisor
// Tailored strictly to the user's real lot constraints:
//   - Existing footprint: 42.5' x 34' (x: 0..42.5, y: 0..34)
//   - NO West (left) or East (right) lot-line expansion past x = 0..42.5
//   - Allowed zones: Rear / Backyard (North, y < 0), Garage Conversion (x: 30..42.5),
//     and Front Entryway infill pocket (South, x: 15..30, y: 26.5..32.5, behind Garage front line)
// Goal: Add +1 Bedroom, +1 Bathroom (3 Bed / 2 Bath), redo the Kitchen, and optional Entryway!

import { createOriginalHousePlan } from './house-data.js';
import { applyAutoFillToRoom } from './autofill.js';

export const ADDITION_PROPOSALS = [
  {
    id: 'rear_primary_foyer',
    title: 'Rear Primary Suite + Front Entryway + Island Kitchen',
    badge: 'Best Overall',
    direction: 'front_back',
    keepsGarage: true,
    kitchenStyle: 'island',
    addedSqFt: 414,
    costTier: '$$',
    plumbingScore: 'Excellent — New Bath shares wet wall with existing Bath',
    summary:
      'Extends North into the backyard for a private 14\'×13\' Primary Suite, Walk-in Closet, and En-Suite Bath, AND fills in the recessed front pocket alongside the garage for a real Entry Foyer + Coat Closet. Remodels the Kitchen into a 12.5\'×12.5\' Island Kitchen.',
    pros: [
      'Adds a true front Entry Foyer & Coat Closet without passing the garage front line',
      'Keeps your full 1-car garage untouched',
      'Back-to-back bathrooms keep plumbing costs low',
    ],
    build: buildRearPrimaryWithFoyer,
  },
  {
    id: 'rear_primary_island',
    title: 'Rear Primary Suite + Chef’s Island Kitchen',
    badge: 'Backyard Only',
    direction: 'north',
    keepsGarage: true,
    kitchenStyle: 'island',
    addedSqFt: 332,
    costTier: '$$',
    plumbingScore: 'Excellent — New Bath shares wet wall with existing Bath',
    summary:
      'Focused North backyard addition (14\'×13\' Primary Bedroom, Walk-in Closet, and En-Suite Bath) paired with an expanded 12.5\'×12.5\' Island Kitchen flush with the garage wall. Keeps the entire front facade & garage untouched.',
    pros: [
      'Simplest roofline — rear-only addition with zero front-yard work',
      'Keeps your full 1-car garage completely intact',
      'True 3 Bed / 2 Bath with separated backyard Primary Suite',
    ],
    build: buildRearPrimaryIsland,
  },
  {
    id: 'garage_suite_foyer',
    title: 'Garage Primary Suite + Front Entryway + Open Kitchen',
    badge: 'Most Budget-Friendly',
    direction: 'garage',
    keepsGarage: false,
    kitchenStyle: 'island',
    addedSqFt: 351,
    costTier: '$',
    plumbingScore: 'Excellent — New Bath backs directly onto Kitchen plumbing',
    summary:
      'Converts the existing 12.5\'×21.5\' Garage into a split Primary Bedroom, En-Suite Bath, and Walk-in Closet, and adds a welcoming Front Entry Foyer + Coat Closet in the pocket between Bedroom 2 and the new Primary Suite for a unified front facade.',
    pros: [
      'Lowest cost — main suite stays inside existing garage foundation & roof',
      'Front Entry Foyer eliminates walking straight into the Living Room',
      'True split-bedroom layout with sunny front picture window',
    ],
    build: buildGarageSuiteWithFoyer,
  },
  {
    id: 'grand_rear_greatroom',
    title: 'Grand Rear Kitchen Expansion + Split Primary Wing',
    badge: 'Max Resale Value',
    direction: 'north',
    keepsGarage: true,
    kitchenStyle: 'island',
    addedSqFt: 486,
    costTier: '$$$',
    plumbingScore: 'Very Good — Wet walls align cleanly across rear addition',
    summary:
      'Full-width North backyard expansion: turns Kitchen + Dining into a showpiece 21\'×18\' Great Kitchen & Dining room with an oversized island and 6\' patio slider, plus a quiet NW Primary Bedroom, Bath, and Walk-in Closet.',
    pros: [
      'Dramatic open-concept Chef’s Kitchen & Dining overlooking the backyard',
      'Clean rectangular rear footprint flush with existing side boundaries',
      'Keeps the full 1-car garage intact (~1,361 sf living space)',
    ],
    build: buildGrandRearGreatRoom,
  },
  {
    id: 'garage_suite_grand_kitchen',
    title: 'Garage Primary Suite + Grand Rear Kitchen + Entryway',
    badge: 'Ultimate Entertainer',
    direction: 'garage',
    keepsGarage: false,
    kitchenStyle: 'island',
    addedSqFt: 518,
    costTier: '$$$',
    plumbingScore: 'Excellent — Kitchen & new Primary Bath share central plumbing zone',
    summary:
      'Combines a split Garage Primary Suite with a 5.5\' North rear Kitchen/Dining expansion AND a recessed Front Entry Foyer — giving you a huge open-concept entertaining Great Room, massive island kitchen, and private primary wing.',
    pros: [
      'Huge 21\'×18\' open Chef’s Kitchen & Dining room with backyard slider',
      'Dedicated Front Entry Foyer + Coat Closet keeps Living Room clutter-free',
      'Split Primary Suite completely separated from Bedrooms 1 & 2',
    ],
    build: buildGarageSuiteGrandKitchen,
  },
];

// -----------------------------------------------------------------------------
// Shared Helper: Add Front Entry Foyer + Coat Closet in the recessed front pocket
// Fills x: 15..30, y: 26.5..32.0 (stays 2' behind the Garage front at y=34.0!)
// -----------------------------------------------------------------------------
function attachFrontEntryFoyer(plan) {
  // Remove old front entry door & living south wall (becomes open archway into foyer!)
  plan.doors = plan.doors.filter((d) => d.id !== 'd_entry');
  plan.windows = plan.windows.filter((w) => w.id !== 'win_liv_s');
  plan.walls = plan.walls.filter((w) => w.id !== 'w_liv_south');

  // Add Entry Foyer (x: 15..24.5, y: 26.5..32.0) + Coat Closet (x: 24.5..30.0, y: 26.5..32.0)
  // Wait: put Coat Closet on right (x: 24.5..30, y: 28.5..32.0) or left so Living Room still gets front light!
  // Best architectural flow:
  //   - Coat / Shoe Closet tucked on the right against Garage wall (x: 25.5..30.0, y: 26.5..32.0, 4.5' x 5.5')
  //   - Bright Entry Foyer on left/center (x: 15.0..25.5, y: 26.5..32.0, 10.5' x 5.5') with front door + sidelight window!
  plan.rooms.push(
    { id: 'r_foyer', name: 'Entry Foyer', type: 'hallway', x: 15.0, y: 26.5, w: 10.5, h: 5.5, floor: 'tile_warm', isNew: true },
    { id: 'r_coat_clo', name: 'Coat Closet', type: 'closet', x: 25.5, y: 26.5, w: 4.5, h: 5.5, floor: 'hardwood', isNew: true }
  );

  // Update the 2' entry step wall (x=15, y=26.5..28.5) and extend West wall of foyer down to y=32.0
  plan.walls = plan.walls.filter((w) => w.id !== 'w_entry_step');
  plan.walls.push(
    { id: 'w_foyer_west_int', x1: 15.0, y1: 26.5, x2: 15.0, y2: 28.5, kind: 'interior', isNew: false },
    { id: 'w_foyer_west_ext', x1: 15.0, y1: 28.5, x2: 15.0, y2: 32.0, kind: 'exterior', isNew: true },
    { id: 'w_foyer_south', x1: 15.0, y1: 32.0, x2: 30.0, y2: 32.0, kind: 'exterior', isNew: true },
    // Short stub separating Coat Closet from Living Room & Foyer
    { id: 'w_coat_north', x1: 25.5, y1: 26.5, x2: 30.0, y2: 26.5, kind: 'interior', isNew: true },
    { id: 'w_coat_west', x1: 25.5, y1: 26.5, x2: 25.5, y2: 32.0, kind: 'interior', isNew: true }
  );

  plan.doors.push(
    { id: 'd_foyer_entry', wallId: 'w_foyer_south', offset: 3.5, width: 3.0, type: 'entry', swing: -1, hinge: -1 },
    { id: 'd_coat_clo', wallId: 'w_coat_west', offset: 2.75, width: 3.0, type: 'closet', swing: -1, hinge: -1 }
  );
  plan.windows.push(
    { id: 'win_foyer_s', wallId: 'w_foyer_south', offset: 8.0, width: 3.5, type: 'standard' }
  );

  // Add a welcoming bench/console & plant in the foyer + shelf in coat closet
  plan.furniture.push(
    { id: 'ff_foyer_pl', catalogId: 'plant', x: 24.1, y: 30.6, rot: 0 },
    { id: 'ff_coat_sh', catalogId: 'wardrobe', x: 28.8, y: 29.2, rot: 90 }
  );
}

// -----------------------------------------------------------------------------
// Proposal 2 (Base): Rear Primary Suite + Chef's Island Kitchen (North Addition)
// -----------------------------------------------------------------------------
function buildRearPrimaryIsland() {
  const plan = createOriginalHousePlan();
  plan.meta = {
    name: 'Rear Primary Suite + Island Kitchen',
    description: '+332 sf North backyard addition (3 Bed / 2 Bath) + remodeled open Island Kitchen.',
    proposalId: 'rear_primary_island',
  };

  plan.rooms = plan.rooms.filter((r) => r.id !== 'r_clo_ul' && r.id !== 'r_kitchen' && r.id !== 'r_dining');
  plan.rooms.push(
    { id: 'r_hall_new', name: 'Suite Hall', type: 'hallway', x: 10.5, y: 2.5, w: 3.5, h: 6.0, floor: 'hardwood', isNew: true },
    { id: 'r_prim_bed', name: 'Primary Bedroom', type: 'primary_bedroom', x: 0, y: -10.5, w: 14.0, h: 13.0, floor: 'hardwood', isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 14.0, y: -10.5, w: 7.5, h: 5.0, floor: 'carpet', isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 14.0, y: -5.5, w: 7.5, h: 8.0, floor: 'tile', isNew: true },
    { id: 'r_dining', name: 'Dining Area', type: 'dining', x: 21.5, y: 2.5, w: 8.5, h: 10.0, floor: 'hardwood', isNew: false },
    { id: 'r_kitchen_new', name: 'Remodeled Kitchen', type: 'kitchen', x: 30.0, y: 0.0, w: 12.5, h: 12.5, floor: 'tile_warm', isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_east', 'w_gar_step', 'w_bath_south'].includes(w.id)
  );
  plan.walls.push(
    { id: 'w_north_bed1', x1: 0, y1: 2.5, x2: 10.5, y2: 2.5, kind: 'interior', isNew: false },
    { id: 'w_north_bath', x1: 14.0, y1: 2.5, x2: 21.5, y2: 2.5, kind: 'interior', isNew: false },
    { id: 'w_north_din', x1: 21.5, y1: 2.5, x2: 30.0, y2: 2.5, kind: 'exterior', isNew: false },
    { id: 'w_bath_south_new', x1: 14.0, y1: 8.5, x2: 21.5, y2: 8.5, kind: 'interior', isNew: false },

    // New North Primary Suite perimeter walls
    { id: 'w_add_west', x1: 0, y1: -10.5, x2: 0, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_add_north', x1: 0, y1: -10.5, x2: 21.5, y2: -10.5, kind: 'exterior', isNew: true },
    { id: 'w_add_east', x1: 21.5, y1: -10.5, x2: 21.5, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_add_suite_div', x1: 14.0, y1: -10.5, x2: 14.0, y2: 2.5, kind: 'interior', isNew: true },
    { id: 'w_add_wic_div', x1: 14.0, y1: -5.5, x2: 21.5, y2: -5.5, kind: 'interior', isNew: true },
    { id: 'w_add_entry_wall', x1: 10.5, y1: 2.5, x2: 14.0, y2: 2.5, kind: 'interior', isNew: true },

    // Expanded Remodeled Kitchen walls (2.5' wider east to align flush with garage!)
    { id: 'w_kit_north_ext', x1: 40.0, y1: 0, x2: 42.5, y2: 0, kind: 'exterior', isNew: true },
    { id: 'w_kit_east_new', x1: 42.5, y1: 0, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'interior', isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_bath_new', wallId: 'w_bath_south_new', offset: 3.7, width: 2.5, type: 'interior', swing: -1, hinge: -1 },
    { id: 'd_prim_entry', wallId: 'w_add_entry_wall', offset: 1.75, width: 2.8, type: 'interior', swing: -1, hinge: -1 },
    { id: 'd_prim_bath', wallId: 'w_add_suite_div', offset: 9.0, width: 2.6, type: 'interior', swing: 1, hinge: -1 },
    { id: 'd_prim_wic', wallId: 'w_add_suite_div', offset: 2.6, width: 2.6, type: 'closet', swing: 1, hinge: -1 },
    { id: 'd_patio_slider', wallId: 'w_north_din', offset: 4.5, width: 6.0, type: 'sliding', swing: 1, hinge: -1 }
  );

  plan.windows.push(
    { id: 'win_prim_n', wallId: 'w_add_north', offset: 7.0, width: 6.0, type: 'wide' },
    { id: 'win_prim_w', wallId: 'w_add_west', offset: 6.5, width: 4.0, type: 'standard' },
    { id: 'win_pbath_e', wallId: 'w_add_east', offset: 9.0, width: 2.5, type: 'small' },
    { id: 'win_kit_e_new', wallId: 'w_kit_east_new', offset: 6.0, width: 4.0, type: 'standard' }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30 && f.y <= 12.5));
  applyAutoFillToRoom(plan, 'r_prim_bed', 1);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0);

  plan.furniture.push(
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.2, y: 1.3, rot: 0 },
    { id: 'fk_c1', catalogId: 'counter', x: 32.2, y: 1.3, rot: 0 },
    { id: 'fk_c2', catalogId: 'counter', x: 40.1, y: 1.3, rot: 0 },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, y: 4.8, rot: 90 },
    { id: 'fk_c3', catalogId: 'counter_short', x: 41.2, y: 7.6, rot: 90 },
    { id: 'fk_fr', catalogId: 'fridge', x: 41.0, y: 10.4, rot: 90 },
    { id: 'fk_isl', catalogId: 'island', x: 35.5, y: 6.6, rot: 0 },
    { id: 'fk_pan', catalogId: 'pantry', x: 37.5, y: 11.3, rot: 180 }
  );

  return plan;
}

// -----------------------------------------------------------------------------
// Proposal 1: Rear Primary Suite + Front Entryway Foyer + Island Kitchen
// -----------------------------------------------------------------------------
function buildRearPrimaryWithFoyer() {
  const plan = buildRearPrimaryIsland();
  plan.meta = {
    name: 'Rear Primary Suite + Entry Foyer + Kitchen',
    description: '+414 sf Rear Primary Suite + Front Entry Foyer & Coat Closet + Island Kitchen.',
    proposalId: 'rear_primary_foyer',
  };
  attachFrontEntryFoyer(plan);
  return plan;
}

// -----------------------------------------------------------------------------
// Proposal 3: Garage Primary Suite + Front Entryway + Open Kitchen
// -----------------------------------------------------------------------------
function buildGarageSuiteWithFoyer() {
  const plan = createOriginalHousePlan();
  plan.meta = {
    name: 'Garage Primary Suite + Front Entry + Kitchen',
    description: 'Budget-smart 3 Bed / 2 Bath using Garage footprint + Front Entry Foyer + Island Kitchen.',
    proposalId: 'garage_suite_foyer',
  };

  plan.rooms = plan.rooms.filter((r) => r.id !== 'r_garage' && r.id !== 'r_kitchen');
  plan.rooms.push(
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 30.0, y: 12.5, w: 7.5, h: 8.0, floor: 'tile', isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 37.5, y: 12.5, w: 5.0, h: 8.0, floor: 'carpet', isNew: true },
    { id: 'r_prim_bed', name: 'Primary Bedroom', type: 'primary_bedroom', x: 30.0, y: 20.5, w: 12.5, h: 13.5, floor: 'hardwood', isNew: true },
    { id: 'r_kitchen_new', name: 'Remodeled Kitchen', type: 'kitchen', x: 30.0, y: 0.0, w: 12.5, h: 12.5, floor: 'tile_warm', isNew: true }
  );

  plan.walls = plan.walls.filter((w) => !['w_kit_east', 'w_gar_step'].includes(w.id));
  plan.walls.push(
    { id: 'w_gc_bed_n', x1: 30.0, y1: 20.5, x2: 42.5, y2: 20.5, kind: 'interior', isNew: true },
    { id: 'w_gc_bath_e', x1: 37.5, y1: 12.5, x2: 37.5, y2: 20.5, kind: 'interior', isNew: true },
    { id: 'w_kit_north_ext', x1: 40.0, y1: 0, x2: 42.5, y2: 0, kind: 'exterior', isNew: true },
    { id: 'w_kit_east_new', x1: 42.5, y1: 0, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'interior', isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter(
    (d) => wallIds.has(d.wallId) && !['d_gar_main', 'd_gar_side', 'd_gar_kit'].includes(d.id)
  );
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_gc_entry', wallId: 'w_gar_west_int', offset: 11.2, width: 2.8, type: 'interior', swing: 1, hinge: -1 },
    { id: 'd_gc_bath', wallId: 'w_gc_bed_n', offset: 3.6, width: 2.6, type: 'interior', swing: -1, hinge: -1 },
    { id: 'd_gc_wic', wallId: 'w_gc_bed_n', offset: 10.0, width: 2.6, type: 'closet', swing: -1, hinge: -1 }
  );
  plan.windows.push(
    { id: 'win_gc_front', wallId: 'w_gar_south', offset: 6.25, width: 6.0, type: 'wide' },
    { id: 'win_gc_east', wallId: 'w_gar_east', offset: 15.0, width: 4.5, type: 'standard' },
    { id: 'win_gc_bath', wallId: 'w_gar_east', offset: 4.0, width: 2.5, type: 'small' },
    { id: 'win_kit_e_new', wallId: 'w_kit_east_new', offset: 6.0, width: 4.0, type: 'standard' }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30));
  applyAutoFillToRoom(plan, 'r_prim_bed', 2);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0);

  plan.furniture.push(
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.2, y: 1.3, rot: 0 },
    { id: 'fk_c1', catalogId: 'counter', x: 32.2, y: 1.3, rot: 0 },
    { id: 'fk_c2', catalogId: 'counter', x: 40.1, y: 1.3, rot: 0 },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, y: 4.8, rot: 90 },
    { id: 'fk_c3', catalogId: 'counter_short', x: 41.2, y: 7.6, rot: 90 },
    { id: 'fk_fr', catalogId: 'fridge', x: 41.0, y: 10.5, rot: 90 },
    { id: 'fk_isl', catalogId: 'island', x: 35.0, y: 6.8, rot: 0 },
    { id: 'fk_pan', catalogId: 'pantry', x: 34.0, y: 11.3, rot: 180 }
  );

  // Add Front Entry Foyer + Coat Closet in recessed front pocket
  attachFrontEntryFoyer(plan);
  return plan;
}

// -----------------------------------------------------------------------------
// Proposal 4: Grand Rear Kitchen Expansion + Split Primary Wing (North Only)
// -----------------------------------------------------------------------------
function buildGrandRearGreatRoom() {
  const plan = createOriginalHousePlan();
  plan.meta = {
    name: 'Grand Rear Kitchen + Split Primary Suite',
    description: '+486 sf full North expansion — showpiece 21\'×18\' Great Kitchen/Dining + Primary Suite.',
    proposalId: 'grand_rear_greatroom',
  };

  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_dining', 'r_kitchen'].includes(r.id));
  plan.rooms.push(
    { id: 'r_hall_new', name: 'Suite Hall', type: 'hallway', x: 10.5, y: 2.5, w: 3.5, h: 6.0, floor: 'hardwood', isNew: true },
    { id: 'r_prim_bed', name: 'Primary Bedroom', type: 'primary_bedroom', x: 0, y: -9.5, w: 13.5, h: 12.0, floor: 'hardwood', isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 13.5, y: -9.5, w: 8.0, h: 7.5, floor: 'tile', isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 13.5, y: -2.0, w: 8.0, h: 4.5, floor: 'carpet', isNew: true },
    { id: 'r_dining_new', name: 'Expanded Dining', type: 'dining', x: 21.5, y: -5.5, w: 9.0, h: 18.0, floor: 'hardwood', isNew: true },
    { id: 'r_kitchen_new', name: 'Grand Chef’s Kitchen', type: 'kitchen', x: 30.5, y: -5.5, w: 12.0, h: 18.0, floor: 'tile_warm', isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_east', 'w_gar_step', 'w_bath_south'].includes(w.id)
  );
  plan.walls.push(
    { id: 'w_north_bed1', x1: 0, y1: 2.5, x2: 10.5, y2: 2.5, kind: 'interior', isNew: false },
    { id: 'w_north_bath', x1: 14.0, y1: 2.5, x2: 21.5, y2: 2.5, kind: 'interior', isNew: false },
    { id: 'w_bath_south_new', x1: 14.0, y1: 8.5, x2: 21.5, y2: 8.5, kind: 'interior', isNew: false },
    { id: 'w_suite_entry', x1: 10.5, y1: 2.5, x2: 14.0, y2: 2.5, kind: 'interior', isNew: true },

    { id: 'w_gr_west', x1: 0, y1: -9.5, x2: 0, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_north1', x1: 0, y1: -9.5, x2: 21.5, y2: -9.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_step', x1: 21.5, y1: -9.5, x2: 21.5, y2: -5.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_div_e', x1: 21.5, y1: -5.5, x2: 21.5, y2: 2.5, kind: 'interior', isNew: true },
    { id: 'w_gr_prim_div', x1: 13.5, y1: -9.5, x2: 13.5, y2: 2.5, kind: 'interior', isNew: true },
    { id: 'w_gr_wic_div', x1: 13.5, y1: -2.0, x2: 21.5, y2: -2.0, kind: 'interior', isNew: true },

    { id: 'w_gr_north2', x1: 21.5, y1: -5.5, x2: 42.5, y2: -5.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_east', x1: 42.5, y1: -5.5, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'interior', isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_bath_new', wallId: 'w_bath_south_new', offset: 3.7, width: 2.5, type: 'interior', swing: -1, hinge: -1 },
    { id: 'd_prim_entry', wallId: 'w_suite_entry', offset: 1.75, width: 2.8, type: 'interior', swing: -1, hinge: -1 },
    { id: 'd_prim_bath', wallId: 'w_gr_prim_div', offset: 4.5, width: 2.6, type: 'interior', swing: 1, hinge: -1 },
    { id: 'd_prim_wic', wallId: 'w_gr_prim_div', offset: 9.5, width: 2.6, type: 'closet', swing: 1, hinge: -1 },
    { id: 'd_patio_big', wallId: 'w_gr_north2', offset: 5.0, width: 6.0, type: 'sliding', swing: 1, hinge: -1 }
  );
  plan.windows.push(
    { id: 'win_gr_p1', wallId: 'w_gr_north1', offset: 6.8, width: 5.5, type: 'wide' },
    { id: 'win_gr_p2', wallId: 'w_gr_west', offset: 6.0, width: 4.0, type: 'standard' },
    { id: 'win_gr_ba', wallId: 'w_gr_north1', offset: 17.5, width: 2.5, type: 'small' },
    { id: 'win_gr_kit_n', wallId: 'w_gr_north2', offset: 15.5, width: 5.5, type: 'wide' },
    { id: 'win_gr_kit_e', wallId: 'w_gr_east', offset: 8.5, width: 4.5, type: 'standard' }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 21.5 && f.y <= 12.5));
  applyAutoFillToRoom(plan, 'r_prim_bed', 1);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0);

  plan.furniture.push(
    { id: 'fd_big', catalogId: 'dining_6', x: 26.0, y: 2.5, rot: 90 },
    { id: 'fd_pl', catalogId: 'plant', x: 23.0, y: -3.5, rot: 0 },
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.5, y: -4.2, rot: 0 },
    { id: 'fk_c1', catalogId: 'counter', x: 32.5, y: -4.2, rot: 0 },
    { id: 'fk_c2', catalogId: 'counter', x: 40.3, y: -4.2, rot: 0 },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, y: 1.0, rot: 90 },
    { id: 'fk_c3', catalogId: 'counter', x: 41.2, y: 4.6, rot: 90 },
    { id: 'fk_fr', catalogId: 'fridge', x: 41.0, y: 8.6, rot: 90 },
    { id: 'fk_isl', catalogId: 'island', x: 35.5, y: 3.0, rot: 90 },
    { id: 'fk_pan', catalogId: 'pantry', x: 37.5, y: 11.3, rot: 180 }
  );

  return plan;
}

// -----------------------------------------------------------------------------
// Proposal 5: Garage Primary Suite + Grand Rear Kitchen + Front Entry Foyer
// -----------------------------------------------------------------------------
function buildGarageSuiteGrandKitchen() {
  const plan = buildGarageSuiteWithFoyer();
  plan.meta = {
    name: 'Garage Primary + Grand Rear Kitchen + Foyer',
    description: '+518 sf combo — Split Garage Primary Suite, 21\'×18\' Rear Chef’s Kitchen/Dining & Front Foyer.',
    proposalId: 'garage_suite_grand_kitchen',
  };

  // Expand Dining + Kitchen 5.5' North into the backyard!
  plan.rooms = plan.rooms.filter((r) => !['r_dining', 'r_kitchen_new'].includes(r.id));
  plan.rooms.push(
    { id: 'r_dining_new', name: 'Expanded Dining', type: 'dining', x: 21.5, y: -5.5, w: 9.0, h: 18.0, floor: 'hardwood', isNew: true },
    { id: 'r_kitchen_new', name: 'Grand Chef’s Kitchen', type: 'kitchen', x: 30.5, y: -5.5, w: 12.0, h: 18.0, floor: 'tile_warm', isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_north_ext', 'w_kit_east_new'].includes(w.id)
  );
  plan.walls.push(
    { id: 'w_north_left', x1: 0, y1: 2.5, x2: 21.5, y2: 2.5, kind: 'exterior', isNew: false },
    { id: 'w_gk_west', x1: 21.5, y1: -5.5, x2: 21.5, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_gk_north', x1: 21.5, y1: -5.5, x2: 42.5, y2: -5.5, kind: 'exterior', isNew: true },
    { id: 'w_gk_east', x1: 42.5, y1: -5.5, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_gk_slider', wallId: 'w_gk_north', offset: 5.0, width: 6.0, type: 'sliding', swing: 1, hinge: -1 }
  );
  plan.windows.push(
    { id: 'win_bed1_n_k', wallId: 'w_north_left', offset: 5.2, width: 3.5, type: 'standard' },
    { id: 'win_bath_n_k', wallId: 'w_north_left', offset: 17.8, width: 2.5, type: 'small' },
    { id: 'win_gk_n', wallId: 'w_gk_north', offset: 15.5, width: 5.5, type: 'wide' },
    { id: 'win_gk_e', wallId: 'w_gk_east', offset: 8.5, width: 4.5, type: 'standard' }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 21.5 && f.y <= 12.5));
  plan.furniture.push(
    { id: 'fd_big', catalogId: 'dining_6', x: 26.0, y: 2.5, rot: 90 },
    { id: 'fd_pl', catalogId: 'plant', x: 23.0, y: -3.5, rot: 0 },
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.5, y: -4.2, rot: 0 },
    { id: 'fk_c1', catalogId: 'counter', x: 32.5, y: -4.2, rot: 0 },
    { id: 'fk_c2', catalogId: 'counter', x: 40.3, y: -4.2, rot: 0 },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, y: 1.0, rot: 90 },
    { id: 'fk_c3', catalogId: 'counter', x: 41.2, y: 4.6, rot: 90 },
    { id: 'fk_fr', catalogId: 'fridge', x: 41.0, y: 8.6, rot: 90 },
    { id: 'fk_isl', catalogId: 'island', x: 35.5, y: 3.0, rot: 90 },
    { id: 'fk_pan', catalogId: 'pantry', x: 34.0, y: 11.3, rot: 180 }
  );

  return plan;
}

// Score & rank proposals strictly for allowed expansion zones (Back / Garage / Front Entry)
export function getRankedProposals(prefs) {
  const { keepGarage = 'yes', direction = 'any', bonus = 'none' } = prefs || {};
  return ADDITION_PROPOSALS.map((p) => {
    let score = 50;
    if (keepGarage === 'yes' && p.keepsGarage) score += 30;
    if (keepGarage === 'convert' && !p.keepsGarage) score += 35;
    if (keepGarage === 'yes' && !p.keepsGarage) score -= 25;
    if (direction !== 'any' && p.direction === direction) score += 25;
    if (direction === 'front_back' && (p.id === 'rear_primary_foyer' || p.id === 'garage_suite_foyer' || p.id === 'garage_suite_grand_kitchen')) {
      score += 18;
    }
    return { ...p, matchScore: score, bonus };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

export function buildProposalWithBonus(proposalId, bonus = 'none') {
  const found = ADDITION_PROPOSALS.find((p) => p.id === proposalId);
  if (!found) return createOriginalHousePlan();
  const plan = found.build();

  // Optional Front Entry Foyer if the chosen proposal didn't already include one
  if (bonus === 'foyer' && !plan.rooms.some((r) => r.id === 'r_foyer')) {
    attachFrontEntryFoyer(plan);
  } else if (bonus === 'patio') {
    const isGrand = proposalId === 'grand_rear_greatroom' || proposalId === 'garage_suite_grand_kitchen';
    const room = {
      id: 'r_bonus_patio',
      name: 'Backyard Deck',
      type: 'patio',
      x: isGrand ? 21.5 : 21.5,
      y: isGrand ? -15.5 : -7.5,
      w: isGrand ? 16.0 : 8.5,
      h: 10.0,
      floor: 'deck',
      isNew: true,
    };
    plan.rooms.push(room);
    applyAutoFillToRoom(plan, room.id, 0);
  } else if (bonus === 'laundry') {
    // Tuck a neat Laundry / Mudroom strictly in the rear backyard behind the Kitchen (never East/West!)
    const isGrand = proposalId === 'grand_rear_greatroom' || proposalId === 'garage_suite_grand_kitchen';
    const ly = isGrand ? -12.5 : -7.0;
    const room = {
      id: 'r_bonus_laundry',
      name: 'Laundry / Mudroom',
      type: 'laundry',
      x: 32.5,
      y: ly,
      w: 10.0,
      h: 7.0,
      floor: 'tile',
      isNew: true,
    };
    plan.rooms.push(room);
    plan.walls.push(
      { id: 'w_bl_n', x1: 32.5, y1: ly, x2: 42.5, y2: ly, kind: 'exterior', isNew: true },
      { id: 'w_bl_w', x1: 32.5, y1: ly, x2: 32.5, y2: ly + 7.0, kind: 'exterior', isNew: true },
      { id: 'w_bl_e', x1: 42.5, y1: ly, x2: 42.5, y2: ly + 7.0, kind: 'exterior', isNew: true }
    );
    const northWall = plan.walls.find(
      (w) => Math.abs(w.y1 - (ly + 7.0)) < 0.1 && Math.abs(w.y2 - (ly + 7.0)) < 0.1 && w.x1 <= 35 && w.x2 >= 39
    );
    if (northWall) {
      plan.doors.push({
        id: 'd_bl_in',
        wallId: northWall.id,
        offset: Math.max(2, 36.5 - northWall.x1),
        width: 2.6,
        type: 'interior',
        swing: -1,
        hinge: -1,
      });
    }
    applyAutoFillToRoom(plan, room.id, 0);
  }

  return plan;
}
