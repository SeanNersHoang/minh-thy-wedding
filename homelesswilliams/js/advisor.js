// HomelessWilliams — Future Addition & Remodel Layout Advisor
// Tailored specifically to the user's existing 42.5' x 34' house (2 Bed / 1 Bath / Kitchen / Garage)
// Goal: Add +1 Bedroom, +1 Bathroom (3 Bed / 2 Bath), and redo the Kitchen!

import { createOriginalHousePlan } from './house-data.js';
import { applyAutoFillToRoom } from './autofill.js';

export const ADDITION_PROPOSALS = [
  {
    id: 'rear_primary_island',
    title: 'Rear Primary Suite + Chef’s Island Kitchen',
    badge: 'Best Overall',
    direction: 'north',
    keepsGarage: true,
    kitchenStyle: 'island',
    addedSqFt: 332,
    costTier: '$$',
    plumbingScore: 'Excellent — New Bath shares wet wall with existing Bath',
    summary:
      'Extends North into the backyard for a private 14\'×13\' Primary Suite, Walk-in Closet, and En-Suite Bath tucked directly behind the existing bathroom plumbing. Opens and expands the Kitchen with a central island and backyard patio slider.',
    pros: [
      'Keeps your full 1-car garage completely untouched',
      'Back-to-back bathrooms cut plumbing relocation costs dramatically',
      'Creates a true 3 Bed / 2 Bath with separated Primary Suite',
    ],
    build: buildRearPrimaryIsland,
  },
  {
    id: 'west_wing_peninsula',
    title: 'West Wing Primary Suite + Peninsula Kitchen',
    badge: 'Preserves Backyard',
    direction: 'west',
    keepsGarage: true,
    kitchenStyle: 'peninsula',
    addedSqFt: 356,
    costTier: '$$',
    plumbingScore: 'Good — Straight run from Bath 1 along North wall',
    summary:
      'Adds a bright West wing (14\'×24\') featuring a generous Primary Bedroom with 3-sided natural light, a dual-vanity Primary Bath, and a Walk-in Closet. Remodels the Kitchen into a wide U-shaped layout with breakfast peninsula.',
    pros: [
      'Keeps 100% of your backyard and garage intact',
      'Clean private bedroom wing on the West side',
      'Expanded kitchen with generous prep counters & pantry',
    ],
    build: buildWestWingPeninsula,
  },
  {
    id: 'garage_conversion_greatroom',
    title: 'Garage Primary Suite + Open Great Room Kitchen',
    badge: 'Most Budget-Friendly',
    direction: 'garage',
    keepsGarage: false,
    kitchenStyle: 'island',
    addedSqFt: 269,
    costTier: '$',
    plumbingScore: 'Excellent — New Bath backs directly onto Kitchen plumbing',
    summary:
      'Converts the existing 12.5\'×21.5\' Garage into a split Primary Bedroom, En-Suite Bath, and Walk-in Closet with zero new foundation or roof framing! Rebuilds the Kitchen & Dining into an airy open-concept Great Room with a large island.',
    pros: [
      'Lowest construction cost — stays inside existing foundation & roof',
      'True split-bedroom floor plan for maximum privacy',
      'Replaces garage door with a sunny front picture window',
    ],
    build: buildGarageConversion,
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
      'Pushes the entire rear elevation North: transforms Kitchen + Dining into a showpiece 21\'×15\' Great Kitchen flush with the garage wall, and adds a quiet NW Primary Bedroom + En-Suite Bath overlooking the yard.',
    pros: [
      'Dramatic open-concept Chef’s Kitchen & Dining for entertaining',
      'Clean rectangular rear roofline flush with existing garage east wall',
      'Highest appraisal & resale upside (~1,361 sq ft living area)',
    ],
    build: buildGrandRearGreatRoom,
  },
];

// -----------------------------------------------------------------------------
// Proposal 1: Rear Primary Suite + Chef's Island Kitchen (North Addition)
// -----------------------------------------------------------------------------
function buildRearPrimaryIsland() {
  const plan = createOriginalHousePlan();
  plan.meta = {
    name: 'Idea A: Rear Primary Suite + Island Kitchen',
    description: '+332 sq ft North addition (3 Bed / 2 Bath) + remodeled open Island Kitchen.',
    proposalId: 'rear_primary_island',
  };

  // Replace upper-left closet into hallway connector to the new North primary suite!
  plan.rooms = plan.rooms.filter((r) => r.id !== 'r_clo_ul' && r.id !== 'r_kitchen' && r.id !== 'r_dining');
  plan.rooms.push(
    { id: 'r_hall_new', name: 'Suite Hall', type: 'hallway', x: 10.5, y: 2.5, w: 3.5, h: 6.0, floor: 'hardwood', isNew: true },
    { id: 'r_prim_bed', name: 'Primary Bedroom', type: 'primary_bedroom', x: 0, y: -10.5, w: 14.0, h: 13.0, floor: 'hardwood', isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 14.0, y: -10.5, w: 7.5, h: 5.0, floor: 'carpet', isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 14.0, y: -5.5, w: 7.5, h: 8.0, floor: 'tile', isNew: true },
    // Remodeled expanded Kitchen + Dining (pushing kitchen flush to x=42.5 & opening to dining)
    { id: 'r_dining', name: 'Dining Area', type: 'dining', x: 21.5, y: 2.5, w: 8.5, h: 10.0, floor: 'hardwood', isNew: false },
    { id: 'r_kitchen_new', name: 'Remodeled Kitchen', type: 'kitchen', x: 30.0, y: 0.0, w: 12.5, h: 12.5, floor: 'tile_warm', isNew: true }
  );

  // Update walls: remove old kitchen east/step walls and open hallway north wall
  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_east', 'w_gar_step', 'w_bath_south'].includes(w.id)
  );
  plan.walls.push(
    // Remaining original north wall segments (bed1-to-primary divider, bath divider, dining exterior)
    { id: 'w_north_bed1', x1: 0, y1: 2.5, x2: 10.5, y2: 2.5, kind: 'interior', isNew: false },
    { id: 'w_north_bath', x1: 14.0, y1: 2.5, x2: 21.5, y2: 2.5, kind: 'interior', isNew: false },
    { id: 'w_north_din', x1: 21.5, y1: 2.5, x2: 30.0, y2: 2.5, kind: 'exterior', isNew: false },
    // Shortened bath south wall (open to suite hall on left)
    { id: 'w_bath_south_new', x1: 14.0, y1: 8.5, x2: 21.5, y2: 8.5, kind: 'interior', isNew: false },

    // New North Primary Suite perimeter walls
    { id: 'w_add_west', x1: 0, y1: -10.5, x2: 0, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_add_north', x1: 0, y1: -10.5, x2: 21.5, y2: -10.5, kind: 'exterior', isNew: true },
    { id: 'w_add_east', x1: 21.5, y1: -10.5, x2: 21.5, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_add_suite_div', x1: 14.0, y1: -10.5, x2: 14.0, y2: 2.5, kind: 'interior', isNew: true },
    { id: 'w_add_wic_div', x1: 14.0, y1: -5.5, x2: 21.5, y2: -5.5, kind: 'interior', isNew: true },
    { id: 'w_add_entry_wall', x1: 10.5, y1: 2.5, x2: 14.0, y2: 2.5, kind: 'interior', isNew: true },

    // Expanded Remodeled Kitchen walls (2.5' wider east to align with garage!)
    { id: 'w_kit_north_ext', x1: 40.0, y1: 0, x2: 42.5, y2: 0, kind: 'exterior', isNew: true },
    { id: 'w_kit_east_new', x1: 42.5, y1: 0, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'interior', isNew: true }
  );

  // Clean up doors/windows attached to removed walls and add new ones
  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_bath_new', wallId: 'w_bath_south_new', offset: 3.7, width: 2.5, type: 'interior', swing: -1 },
    { id: 'd_prim_entry', wallId: 'w_add_entry_wall', offset: 1.75, width: 2.8, type: 'interior', swing: -1 },
    { id: 'd_prim_bath', wallId: 'w_add_suite_div', offset: 9.0, width: 2.6, type: 'interior', swing: 1 },
    { id: 'd_prim_wic', wallId: 'w_add_suite_div', offset: 2.6, width: 2.6, type: 'closet', swing: 1 },
    { id: 'd_patio_slider', wallId: 'w_north_din', offset: 4.5, width: 6.0, type: 'sliding', swing: 1 }
  );

  plan.windows.push(
    { id: 'win_prim_n', wallId: 'w_add_north', offset: 7.0, width: 6.0, type: 'wide' },
    { id: 'win_prim_w', wallId: 'w_add_west', offset: 6.5, width: 4.0, type: 'standard' },
    { id: 'win_pbath_e', wallId: 'w_add_east', offset: 9.0, width: 2.5, type: 'small' },
    { id: 'win_kit_e_new', wallId: 'w_kit_east_new', offset: 6.0, width: 4.0, type: 'standard' }
  );

  // Remove old kitchen furniture & furnish new spaces cleanly
  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30 && f.y <= 12.5));
  applyAutoFillToRoom(plan, 'r_prim_bed', 1);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0);

  // Custom curated Remodeled Chef's Island Kitchen furniture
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
// Proposal 2: West Wing Primary Suite + Peninsula Kitchen (West Side Addition)
// -----------------------------------------------------------------------------
function buildWestWingPeninsula() {
  const plan = createOriginalHousePlan();
  plan.meta = {
    name: 'Idea B: West Wing Suite + Peninsula Kitchen',
    description: '+356 sq ft West wing addition (3 Bed / 2 Bath) + remodeled Peninsula Kitchen.',
    proposalId: 'west_wing_peninsula',
  };

  // Convert middle closets into hallway passage to new West Primary Suite!
  plan.rooms = plan.rooms.filter((r) => !['r_clo_ml', 'r_clo_mr', 'r_kitchen'].includes(r.id));
  plan.rooms.push(
    { id: 'r_west_hall', name: 'West Passage', type: 'hallway', x: 0, y: 13.5, w: 10.5, h: 3.5, floor: 'hardwood', isNew: true },
    { id: 'r_prim_bed', name: 'Primary Bedroom', type: 'primary_bedroom', x: -14.0, y: 14.0, w: 14.0, h: 14.5, floor: 'hardwood', isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: -14.0, y: 2.5, w: 8.5, h: 11.5, floor: 'tile', isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: -5.5, y: 2.5, w: 5.5, h: 11.5, floor: 'carpet', isNew: true },
    { id: 'r_kitchen_new', name: 'Remodeled Kitchen', type: 'kitchen', x: 30.0, y: 0.0, w: 12.5, h: 12.5, floor: 'tile_warm', isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_west', 'w_clom_mid', 'w_clom_east', 'w_kit_east', 'w_gar_step'].includes(w.id)
  );
  plan.walls.push(
    // Original west wall becomes interior divider with hallway opening
    { id: 'w_west_top', x1: 0, y1: 2.5, x2: 0, y2: 14.0, kind: 'interior', isNew: false },
    { id: 'w_west_bot', x1: 0, y1: 17.0, x2: 0, y2: 28.5, kind: 'interior', isNew: false },

    // West wing exterior walls
    { id: 'w_ww_north', x1: -14.0, y1: 2.5, x2: 0, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_ww_west', x1: -14.0, y1: 2.5, x2: -14.0, y2: 28.5, kind: 'exterior', isNew: true },
    { id: 'w_ww_south', x1: -14.0, y1: 28.5, x2: 0, y2: 28.5, kind: 'exterior', isNew: true },

    // West wing interior dividers
    { id: 'w_ww_bed_north', x1: -14.0, y1: 14.0, x2: 0, y2: 14.0, kind: 'interior', isNew: true },
    { id: 'w_ww_bath_east', x1: -5.5, y1: 2.5, x2: -5.5, y2: 14.0, kind: 'interior', isNew: true },

    // Expanded Kitchen East wall flush with garage
    { id: 'w_kit_north_ext', x1: 40.0, y1: 0, x2: 42.5, y2: 0, kind: 'exterior', isNew: true },
    { id: 'w_kit_east_new', x1: 42.5, y1: 0, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'interior', isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_ww_bath', wallId: 'w_ww_bed_north', offset: 4.5, width: 2.6, type: 'interior', swing: -1 },
    { id: 'd_ww_wic', wallId: 'w_ww_bed_north', offset: 11.2, width: 2.6, type: 'closet', swing: -1 }
  );
  plan.windows.push(
    { id: 'win_ww_w1', wallId: 'w_ww_west', offset: 19.0, width: 5.5, type: 'wide' },
    { id: 'win_ww_s1', wallId: 'w_ww_south', offset: 7.0, width: 4.5, type: 'standard' },
    { id: 'win_ww_n1', wallId: 'w_ww_north', offset: 4.2, width: 3.0, type: 'small' },
    { id: 'win_kit_e_new', wallId: 'w_kit_east_new', offset: 6.0, width: 4.0, type: 'standard' }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30 && f.y <= 12.5));
  applyAutoFillToRoom(plan, 'r_prim_bed', 0);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0);

  // U-shaped + Peninsula Kitchen remodel
  plan.furniture.push(
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.2, y: 1.3, rot: 0 },
    { id: 'fk_c1', catalogId: 'counter', x: 32.2, y: 1.3, rot: 0 },
    { id: 'fk_c2', catalogId: 'counter', x: 40.1, y: 1.3, rot: 0 },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, y: 4.6, rot: 90 },
    { id: 'fk_c3', catalogId: 'counter', x: 41.2, y: 8.2, rot: 90 },
    { id: 'fk_fr', catalogId: 'fridge', x: 38.8, y: 11.0, rot: 180 },
    { id: 'fk_pen', catalogId: 'island', x: 33.0, y: 7.6, rot: 0 },
    { id: 'fk_pan', catalogId: 'pantry', x: 35.6, y: 11.3, rot: 180 }
  );

  return plan;
}

// -----------------------------------------------------------------------------
// Proposal 3: Garage Primary Suite Conversion + Open Great Room Kitchen
// -----------------------------------------------------------------------------
function buildGarageConversion() {
  const plan = createOriginalHousePlan();
  plan.meta = {
    name: 'Idea C: Garage Primary Suite + Open Kitchen',
    description: 'Budget-smart 3 Bed / 2 Bath inside existing footprint! Garage becomes Primary Suite + remodeled Kitchen.',
    proposalId: 'garage_conversion_greatroom',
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
    // Align kitchen east wall flush with former garage east wall
    { id: 'w_kit_north_ext', x1: 40.0, y1: 0, x2: 42.5, y2: 0, kind: 'exterior', isNew: true },
    { id: 'w_kit_east_new', x1: 42.5, y1: 0, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'interior', isNew: true }
  );

  // Remove old garage vehicle door, side door, and kitchen-garage door
  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter(
    (d) => wallIds.has(d.wallId) && !['d_gar_main', 'd_gar_side', 'd_gar_kit'].includes(d.id)
  );
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_gc_entry', wallId: 'w_gar_west_int', offset: 11.2, width: 2.8, type: 'interior', swing: 1 },
    { id: 'd_gc_bath', wallId: 'w_gc_bed_n', offset: 3.6, width: 2.6, type: 'interior', swing: -1 },
    { id: 'd_gc_wic', wallId: 'w_gc_bed_n', offset: 10.0, width: 2.6, type: 'closet', swing: -1 }
  );
  plan.windows.push(
    { id: 'win_gc_front', wallId: 'w_gar_south', offset: 6.25, width: 6.0, type: 'wide' },
    { id: 'win_gc_east', wallId: 'w_gar_east', offset: 15.0, width: 4.5, type: 'standard' },
    { id: 'win_gc_bath', wallId: 'w_gar_east', offset: 4.0, width: 2.5, type: 'small' },
    { id: 'win_kit_e_new', wallId: 'w_kit_east_new', offset: 6.0, width: 4.0, type: 'standard' }
  );

  // Clear old garage & kitchen furniture, then furnish newly created spaces
  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30));
  applyAutoFillToRoom(plan, 'r_prim_bed', 2);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0);

  // Open-concept remodeled kitchen with island + pantry wall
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

  return plan;
}

// -----------------------------------------------------------------------------
// Proposal 4: Grand Rear Kitchen Expansion + Split Primary Wing
// -----------------------------------------------------------------------------
function buildGrandRearGreatRoom() {
  const plan = createOriginalHousePlan();
  plan.meta = {
    name: 'Idea D: Grand Rear Kitchen + Split Primary Suite',
    description: '+486 sq ft full North expansion — showpiece 21\'×15\' Great Kitchen/Dining + Primary Suite.',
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

    // North Primary Wing exterior
    { id: 'w_gr_west', x1: 0, y1: -9.5, x2: 0, y2: 2.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_north1', x1: 0, y1: -9.5, x2: 21.5, y2: -9.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_step', x1: 21.5, y1: -9.5, x2: 21.5, y2: -5.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_div_e', x1: 21.5, y1: -5.5, x2: 21.5, y2: 2.5, kind: 'interior', isNew: true },
    { id: 'w_gr_prim_div', x1: 13.5, y1: -9.5, x2: 13.5, y2: 2.5, kind: 'interior', isNew: true },
    { id: 'w_gr_wic_div', x1: 13.5, y1: -2.0, x2: 21.5, y2: -2.0, kind: 'interior', isNew: true },

    // Grand Rear Kitchen + Dining exterior
    { id: 'w_gr_north2', x1: 21.5, y1: -5.5, x2: 42.5, y2: -5.5, kind: 'exterior', isNew: true },
    { id: 'w_gr_east', x1: 42.5, y1: -5.5, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'interior', isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_bath_new', wallId: 'w_bath_south_new', offset: 3.7, width: 2.5, type: 'interior', swing: -1 },
    { id: 'd_prim_entry', wallId: 'w_suite_entry', offset: 1.75, width: 2.8, type: 'interior', swing: -1 },
    { id: 'd_prim_bath', wallId: 'w_gr_prim_div', offset: 4.5, width: 2.6, type: 'interior', swing: 1 },
    { id: 'd_prim_wic', wallId: 'w_gr_prim_div', offset: 9.5, width: 2.6, type: 'closet', swing: 1 },
    { id: 'd_patio_big', wallId: 'w_gr_north2', offset: 5.0, width: 6.0, type: 'sliding', swing: 1 }
  );
  plan.windows.push(
    { id: 'win_gr_p1', wallId: 'w_gr_north1', offset: 6.8, width: 5.5, type: 'wide' },
    { id: 'win_gr_p2', wallId: 'w_gr_west', offset: 6.0, width: 4.0, type: 'standard' },
    { id: 'win_gr_ba', wallId: 'w_gr_north1', offset: 17.5, width: 2.5, type: 'small' },
    { id: 'win_gr_kit_n', wallId: 'w_gr_north2', offset: 15.5, width: 5.5, type: 'wide' },
    { id: 'win_gr_kit_e', wallId: 'w_gr_east', offset: 8.5, width: 4.5, type: 'standard' }
  );

  // Clear old dining/kitchen furniture and furnish grand rear spaces
  plan.furniture = plan.furniture.filter((f) => !(f.x >= 21.5 && f.y <= 12.5));
  applyAutoFillToRoom(plan, 'r_prim_bed', 1);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0);

  plan.furniture.push(
    // Dining table centered in expanded dining
    { id: 'fd_big', catalogId: 'dining_6', x: 26.0, y: 2.5, rot: 90 },
    { id: 'fd_pl', catalogId: 'plant', x: 23.0, y: -3.5, rot: 0 },
    // Grand Chef's Kitchen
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

// Score & rank proposals based on user preferences + optionally attach a bonus patio/office/laundry!
export function getRankedProposals(prefs) {
  const { keepGarage = 'yes', direction = 'any', bonus = 'none' } = prefs || {};
  return ADDITION_PROPOSALS.map((p) => {
    let score = 50;
    if (keepGarage === 'yes' && p.keepsGarage) score += 30;
    if (keepGarage === 'convert' && !p.keepsGarage) score += 35;
    if (keepGarage === 'yes' && !p.keepsGarage) score -= 25;
    if (direction !== 'any' && p.direction === direction) score += 25;
    return { ...p, matchScore: score, bonus };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

export function buildProposalWithBonus(proposalId, bonus = 'none') {
  const found = ADDITION_PROPOSALS.find((p) => p.id === proposalId);
  if (!found) return createOriginalHousePlan();
  const plan = found.build();

  if (bonus === 'patio') {
    const patioX = proposalId === 'west_wing_peninsula' ? 18.0 : 21.5;
    const patioW = 14.0;
    const yTop = proposalId === 'grand_rear_greatroom' ? -15.5 : -7.5;
    const actualH = 10.0;
    const room = {
      id: 'r_bonus_patio',
      name: 'Backyard Deck',
      type: 'patio',
      x: patioX,
      y: yTop,
      w: patioW,
      h: actualH,
      floor: 'deck',
      isNew: true,
    };
    // Avoid overlapping new primary bath on north additions
    if (proposalId === 'rear_primary_island') {
      room.x = 21.5;
      room.y = -7.5;
      room.w = 8.5;
      room.h = 10.0;
    } else if (proposalId === 'garage_conversion_greatroom') {
      room.x = 18.0;
      room.y = -7.5;
      room.w = 12.0;
      room.h = 10.0;
    }
    plan.rooms.push(room);
    applyAutoFillToRoom(plan, room.id, 0);
  } else if (bonus === 'laundry') {
    // Tuck a neat laundry room right behind the kitchen/garage east side or north edge
    const room = {
      id: 'r_bonus_laundry',
      name: 'Laundry Room',
      type: 'laundry',
      x: 42.5,
      y: 0.0,
      w: 7.5,
      h: 7.0,
      floor: 'tile',
      isNew: true,
    };
    plan.rooms.push(room);
    plan.walls.push(
      { id: 'w_bl_n', x1: 42.5, y1: 0, x2: 50.0, y2: 0, kind: 'exterior', isNew: true },
      { id: 'w_bl_e', x1: 50.0, y1: 0, x2: 50.0, y2: 7.0, kind: 'exterior', isNew: true },
      { id: 'w_bl_s', x1: 42.5, y1: 7.0, x2: 50.0, y2: 7.0, kind: 'exterior', isNew: true }
    );
    const eastWall = plan.walls.find((w) => w.x1 === 42.5 && w.x2 === 42.5 && w.y1 <= 0 && w.y2 >= 7);
    if (eastWall) {
      plan.doors.push({
        id: 'd_bl_in',
        wallId: eastWall.id,
        offset: Math.max(2, 3.5 - eastWall.y1),
        width: 2.6,
        type: 'interior',
        swing: 1,
      });
    }
    applyAutoFillToRoom(plan, room.id, 0);
  } else if (bonus === 'office') {
    // Add a bright 10x10 home office extension on the front-left or east side
    const room = {
      id: 'r_bonus_office',
      name: 'Home Office',
      type: 'office',
      x: 42.5,
      y: 0.0,
      w: 10.0,
      h: 12.5,
      floor: 'hardwood',
      isNew: true,
    };
    plan.rooms.push(room);
    plan.walls.push(
      { id: 'w_bo_n', x1: 42.5, y1: 0, x2: 52.5, y2: 0, kind: 'exterior', isNew: true },
      { id: 'w_bo_e', x1: 52.5, y1: 0, x2: 52.5, y2: 12.5, kind: 'exterior', isNew: true },
      { id: 'w_bo_s', x1: 42.5, y1: 12.5, x2: 52.5, y2: 12.5, kind: 'exterior', isNew: true }
    );
    plan.windows.push(
      { id: 'win_bo_e', wallId: 'w_bo_e', offset: 6.25, width: 4.5, type: 'standard' },
      { id: 'win_bo_n', wallId: 'w_bo_n', offset: 5.0, width: 4.0, type: 'standard' }
    );
    const eastWall = plan.walls.find((w) => w.x1 === 42.5 && w.x2 === 42.5 && w.y1 <= 0 && w.y2 >= 12);
    if (eastWall) {
      plan.doors.push({
        id: 'd_bo_in',
        wallId: eastWall.id,
        offset: Math.max(2, 6.0 - eastWall.y1),
        width: 2.8,
        type: 'interior',
        swing: 1,
      });
    }
    applyAutoFillToRoom(plan, room.id, 0);
  }

  return plan;
}
