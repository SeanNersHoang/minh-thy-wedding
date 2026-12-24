// HomelessWilliams — 3726 Martin Dr Presets (Original House, Empty Lot, San Mateo ~2,000 sf Max-Outs & Remodels)
// Coordinate convention (feet): X = East-West (0..42.5 buildable), Z = North-South (-51 back fence .. +49 front sidewalk)

import { applyAutoFillToRoom } from './autofill.js';

export const PRESET_LIST = [
  {
    id: 'original',
    title: '3726 Martin Dr (Current)',
    badge: 'Start Here',
    tags: ['classics'],
    desc: 'Your exact existing 2 Bed / 1 Bath house (875 sf + 269 sf garage) in repainted Dove Gray with navy entry.',
    build: createOriginalHouse,
  },
  {
    id: 'empty_lot',
    title: 'Empty Lot (Build from Scratch)',
    badge: 'Sandbox',
    tags: ['classics'],
    desc: 'Cleared 50\' × 100\' parcel at 3726 Martin Dr surrounded by all 5 real neighbors.',
    build: createEmptyLot,
  },
  {
    id: 'east_primary_center_kitchen',
    title: 'Right-Side Primary + Center Kitchen',
    badge: 'Right Wing',
    tags: ['east_beds', 'moved_kitchen', 'backyard'],
    desc: '3 Bed / 2 Bath · ~1,535 sf · Private East Primary Suite behind garage, relocated Center-Heart Island Kitchen & BBQ/Spa Yard.',
    build: createEastPrimaryCenterKitchen,
  },
  {
    id: 'courtyard_east_primary_pool',
    title: 'U-Shape Courtyard + Pool & East Wing',
    badge: 'Courtyard Pool',
    tags: ['east_beds', 'moved_kitchen', 'backyard'],
    desc: '3 Bed / 2 Bath · ~1,510 sf · West-Rear Chef\'s Kitchen, Right-Side 2-Bed Wing, Central Courtyard Deck & Plunge Pool.',
    build: createCourtyardEastWingPool,
  },
  {
    id: 'front_kitchen_panoramic_studio',
    title: 'Front Kitchen + Backyard Studio & Zen',
    badge: 'Moved Kitchen',
    tags: ['east_beds', 'moved_kitchen', 'backyard'],
    desc: '3 Bed / 2 Bath · ~1,475 sf · Kitchen moved to Front, Panoramic Rear Great Room, East Primary Suite & Detached 120sf Office Studio.',
    build: createFrontKitchenZenStudio,
  },
  {
    id: 'east_inlaw_multigen',
    title: 'Right-Side In-Law Suite + Edible Garden',
    badge: '4B/3BA Multi-Gen',
    tags: ['east_beds', 'moved_kitchen', 'backyard'],
    desc: '4 Bed / 3 Bath · ~1,655 sf · Private East In-Law Suite w/ patio, Center-North Kitchen, West Primary & Pergola Edible Garden.',
    build: createEastInlawMultiGen,
  },
  {
    id: 'modern_rustic_tiny',
    title: 'Modern Rustic Tiny House',
    badge: 'Sims Short',
    tags: ['classics'],
    desc: '1 Bed Studio · 314 sf · Stepped tan metal gables, rustic cedar accent wall, tall 3-panel glass & cedar deck.',
    build: createModernRusticTinyHouse,
  },
  {
    id: 'max_2000_1story',
    title: 'Max-Out ~2,000 sf Single Story',
    badge: 'No 2F SFDDR',
    tags: ['classics', 'backyard'],
    desc: '4 Bed / 3 Bath · 2,010 sf living (FAR 0.46 / 0.50) + Front Foyer + Island Kitchen + 27\' backyard left.',
    build: createMax2000SingleStory,
  },
  {
    id: 'two_story_2000',
    title: '2-Story Dream (1,879 sf)',
    badge: '2 Stories',
    tags: ['classics'],
    desc: '5 Bed / 3 Bath · 1,879 sf living (FAR 0.43 / 0.50) · Adds 2nd-story Primary Wing & keeps huge backyard.',
    build: createTwoStoryDream,
  },
  {
    id: 'rear_primary_foyer',
    title: 'Rear Primary + Entry Foyer',
    badge: 'Balanced',
    tags: ['classics'],
    desc: '3 Bed / 2 Bath · ~1,268 sf living + Entry Foyer & Island Kitchen (keeps Garage).',
    build: createRearPrimaryFoyer,
  },
  {
    id: 'garage_conversion',
    title: 'Garage Suite + Open Kitchen',
    badge: 'Lowest Cost',
    tags: ['east_beds', 'classics'],
    desc: '3 Bed / 2 Bath · ~1,258 sf living inside existing garage footprint + Front Entry Foyer.',
    build: createGarageSuiteBudget,
  },
  {
    id: 'san_mateo_compact_3b2ba',
    title: 'Compact 3B/2BA (49 E 38th Style)',
    badge: '94403 Idea',
    tags: ['classics'],
    desc: '3 Bed / 2 Bath · 1,144 sf living · Back-to-back Primary Bath & compact rear suite keeping 38\'+ backyard.',
    build: createCompactSanMateo3B2BA,
  },
  {
    id: 'san_mateo_family_sunroom',
    title: 'Family + Sun Room & Primary',
    badge: '94403 Idea',
    tags: ['classics', 'backyard'],
    desc: '3 Bed / 2 Bath · 1,576 sf living · Rear Primary Suite + Family/Dining + glass Sun Room & side Patio.',
    build: createFamilySunroomPlan,
  },
  {
    id: 'san_mateo_del_rosa',
    title: 'Del Rosa Open Kitchen + Family',
    badge: '94403 Idea',
    tags: ['classics', 'backyard'],
    desc: '3 Bed / 2 Bath · 1,566 sf living · Flowing East Kitchen + Rear Family Room, West Primary Suite & WIC.',
    build: createDelRosaGreatRoom,
  },
];

export function clonePlan(plan) {
  return JSON.parse(JSON.stringify(plan));
}

// Helper: ensure perimeter walls exist around a rectangular room without duplicating existing walls
export function addPerimeterWallsForRoom(plan, room, isNew = true, skipEdges = []) {
  const fl = room.floorLevel || 1;
  const x1 = room.x;
  const z1 = room.z;
  const x2 = room.x + room.w;
  const z2 = room.z + room.h;
  const edges = [
    { key: 'n', x1, z1, x2, z2: z1 },
    { key: 'e', x1: x2, z1, x2, z2 },
    { key: 's', x1, z1: z2, x2, z2 },
    { key: 'w', x1, z1, x2: x1, z2 },
  ];
  const created = [];
  for (const e of edges) {
    if (skipEdges.includes(e.key)) continue;
    const exists = plan.walls.some((w) => {
      if ((w.floorLevel || 1) !== fl) return false;
      const same =
        (Math.hypot(w.x1 - e.x1, w.z1 - e.z1) < 0.35 && Math.hypot(w.x2 - e.x2, w.z2 - e.z2) < 0.35) ||
        (Math.hypot(w.x1 - e.x2, w.z1 - e.z2) < 0.35 && Math.hypot(w.x2 - e.x1, w.z2 - e.z1) < 0.35);
      return same;
    });
    if (!exists) {
      const wObj = {
        id: `w_${room.id}_${e.key}`,
        x1: e.x1,
        z1: e.z1,
        x2: e.x2,
        z2: e.z2,
        kind: 'exterior',
        floorLevel: fl,
        isNew,
      };
      plan.walls.push(wObj);
      created.push(wObj);
    }
  }
  return created;
}

// -----------------------------------------------------------------------------
// 1. Empty Lot (Scenario 1: Rebuild 3726 Martin Dr from nothing!)
// -----------------------------------------------------------------------------
export function createEmptyLot() {
  return {
    meta: {
      name: 'Empty Lot — 3726 Martin Dr',
      presetId: 'empty_lot',
      mode: 'empty_lot',
    },
    style: {
      exterior: 'dove_gray_orig',
      exteriorChanged: false,
      roofStyle: 'hip',
      roofMaterial: 'shingle_light',
      roofPitch: 0.32,
      roofChanged: false,
    },
    rooms: [],
    walls: [],
    doors: [],
    windows: [],
    furniture: [],
    exterior: [],
  };
}

// -----------------------------------------------------------------------------
// 2. Exact Current House at 3726 Martin Dr, San Mateo, CA (Starting Point)
// -----------------------------------------------------------------------------
export function createOriginalHouse() {
  const rooms = [
    { id: 'r_bed1', name: 'Bedroom 1', type: 'bedroom', x: 0, z: 2.5, w: 10.5, h: 11.5, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: false },
    { id: 'r_clo_ul', name: 'Closet', type: 'closet', x: 10.5, z: 2.5, w: 3.5, h: 6.0, floor: 'hardwood_walnut', wallPaint: 'crisp_white', floorLevel: 1, isNew: false },
    { id: 'r_bath1', name: 'Bathroom', type: 'bathroom', x: 14.0, z: 2.5, w: 7.5, h: 6.0, floor: 'tile_bath', wallPaint: 'sage_soft', floorLevel: 1, isNew: false },
    { id: 'r_clo_ml', name: 'Closet', type: 'closet', x: 0, z: 14.0, w: 5.25, h: 3.0, floor: 'hardwood_walnut', wallPaint: 'crisp_white', floorLevel: 1, isNew: false },
    { id: 'r_clo_mr', name: 'Closet', type: 'closet', x: 5.25, z: 14.0, w: 5.25, h: 3.0, floor: 'hardwood_walnut', wallPaint: 'crisp_white', floorLevel: 1, isNew: false },
    { id: 'r_bed2', name: 'Bedroom 2', type: 'bedroom', x: 0, z: 17.0, w: 15.0, h: 11.5, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: false },
    { id: 'r_hall1', name: 'Hallway', type: 'hallway', x: 10.5, z: 8.5, w: 4.5, h: 8.5, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: false },
    { id: 'r_hall2', name: 'Gallery', type: 'hallway', x: 15.0, z: 8.5, w: 6.5, h: 4.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: false },
    { id: 'r_dining', name: 'Dining Area', type: 'dining', x: 21.5, z: 2.5, w: 8.5, h: 10.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: false },
    { id: 'r_kitchen', name: 'Kitchen', type: 'kitchen', x: 30.0, z: 0.0, w: 10.0, h: 12.5, floor: 'tile_slate', wallPaint: 'crisp_white', floorLevel: 1, isNew: false },
    { id: 'r_living', name: 'Living Room', type: 'living', x: 15.0, z: 12.5, w: 15.0, h: 14.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: false },
    { id: 'r_garage', name: 'Garage', type: 'garage', x: 30.0, z: 12.5, w: 12.5, h: 21.5, floor: 'concrete', wallPaint: 'crisp_white', floorLevel: 1, isNew: false },
  ];

  const walls = [
    // Outer perimeter
    { id: 'w_west', x1: 0, z1: 2.5, x2: 0, z2: 28.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_north_main', x1: 0, z1: 2.5, x2: 30, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_kit_step', x1: 30, z1: 2.5, x2: 30, z2: 0, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_kit_north', x1: 30, z1: 0, x2: 40, z2: 0, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_kit_east', x1: 40, z1: 0, x2: 40, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_gar_step', x1: 40, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_gar_east', x1: 42.5, z1: 12.5, x2: 42.5, z2: 34.0, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_gar_south', x1: 30, z1: 34.0, x2: 42.5, z2: 34.0, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_gar_west_ext', x1: 30, z1: 26.5, x2: 30, z2: 34.0, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_liv_south', x1: 15, z1: 26.5, x2: 30, z2: 26.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_entry_step', x1: 15, z1: 26.5, x2: 15, z2: 28.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_bed2_south', x1: 0, z1: 28.5, x2: 15, z2: 28.5, kind: 'exterior', floorLevel: 1, isNew: false },

    // Shared house-garage walls
    { id: 'w_gar_north', x1: 30, z1: 12.5, x2: 40, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_gar_west_int', x1: 30, z1: 12.5, x2: 30, z2: 26.5, kind: 'interior', floorLevel: 1, isNew: false },

    // Interior partitions
    { id: 'w_bed1_east', x1: 10.5, z1: 2.5, x2: 10.5, z2: 14.0, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_clo_ul_east', x1: 14.0, z1: 2.5, x2: 14.0, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_bath_east', x1: 21.5, z1: 2.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_bath_south', x1: 10.5, z1: 8.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_clom_north', x1: 0, z1: 14.0, x2: 10.5, z2: 14.0, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_clom_south', x1: 0, z1: 17.0, x2: 15.0, z2: 17.0, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_clom_mid', x1: 5.25, z1: 14.0, x2: 5.25, z2: 17.0, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_clom_east', x1: 10.5, z1: 14.0, x2: 10.5, z2: 17.0, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_bed2_east', x1: 15.0, z1: 12.5, x2: 15.0, z2: 26.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_liv_north_hall', x1: 15.0, z1: 12.5, x2: 21.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: false },
  ];

  const doors = [
    { id: 'd_entry', wallId: 'w_liv_south', offset: 2.6, width: 3.2, type: 'entry', swing: -1, hinge: -1, isNew: false },
    { id: 'd_back_dining', wallId: 'w_north_main', offset: 25.5, width: 5.5, type: 'double', swing: 1, hinge: -1, isNew: false },
    { id: 'd_gar_kit', wallId: 'w_gar_north', offset: 2.8, width: 2.8, type: 'interior', swing: 1, hinge: -1, isNew: false },
    { id: 'd_gar_side', wallId: 'w_gar_east', offset: 3.5, width: 2.8, type: 'entry', swing: -1, hinge: -1, isNew: false },
    { id: 'd_gar_main', wallId: 'w_gar_south', offset: 6.25, width: 10.0, type: 'garage', swing: 1, hinge: -1, isNew: false },
    { id: 'd_bed1', wallId: 'w_bed1_east', offset: 9.8, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: false },
    { id: 'd_bed2', wallId: 'w_clom_south', offset: 12.8, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: false },
    { id: 'd_bath', wallId: 'w_bath_south', offset: 7.2, width: 2.5, type: 'interior', swing: -1, hinge: -1, isNew: false },
    { id: 'd_clo_ul', wallId: 'w_bath_south', offset: 1.75, width: 2.2, type: 'closet', swing: 1, hinge: -1, isNew: false },
    { id: 'd_clo_ml', wallId: 'w_clom_north', offset: 2.6, width: 3.2, type: 'closet', swing: -1, hinge: -1, isNew: false },
    { id: 'd_clo_mr', wallId: 'w_clom_south', offset: 7.9, width: 3.2, type: 'closet', swing: 1, hinge: -1, isNew: false },
  ];

  const windows = [
    { id: 'win_bed1_w', wallId: 'w_west', offset: 5.5, width: 3.8, type: 'standard', isNew: false },
    { id: 'win_bed1_n', wallId: 'w_north_main', offset: 5.2, width: 3.6, type: 'standard', isNew: false },
    { id: 'win_bath_n', wallId: 'w_north_main', offset: 20.1, width: 2.4, type: 'small', isNew: false },
    { id: 'win_bed2_w', wallId: 'w_west', offset: 20.5, width: 3.8, type: 'standard', isNew: false },
    { id: 'win_bed2_s', wallId: 'w_bed2_south', offset: 7.5, width: 4.5, type: 'standard', isNew: false },
    { id: 'win_liv_s', wallId: 'w_liv_south', offset: 10.0, width: 7.8, type: 'tall_triple', isNew: false },
    { id: 'win_kit_n', wallId: 'w_kit_north', offset: 5.0, width: 4.5, type: 'standard', isNew: false },
  ];

  const furniture = [
    { id: 'f_b1_bed', catalogId: 'bed_queen', x: 3.6, z: 7.5, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_b1_ns', catalogId: 'nightstand', x: 1.0, z: 4.0, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_b1_dr', catalogId: 'dresser', x: 9.4, z: 6.2, rot: 90, floorLevel: 1, isNew: false },
    { id: 'f_b2_bed', catalogId: 'bed_queen', x: 3.6, z: 22.8, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_b2_ns1', catalogId: 'nightstand', x: 1.0, z: 19.3, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_b2_ns2', catalogId: 'nightstand', x: 1.0, z: 26.3, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_b2_dr', catalogId: 'dresser', x: 11.2, z: 27.4, rot: 180, floorLevel: 1, isNew: false },
    // Real remodeled spa bathroom (alcove tub N-S along west wall, floating oak vanity center-north, toilet under east-north window!)
    { id: 'f_ba_tub', catalogId: 'bathtub', x: 15.4, z: 5.5, rot: 90, floorLevel: 1, isNew: false },
    { id: 'f_ba_van', catalogId: 'vanity_single', x: 18.0, z: 3.5, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_ba_toi', catalogId: 'toilet', x: 20.4, z: 3.8, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_din_tbl', catalogId: 'dining_6', x: 25.5, z: 8.2, rot: 90, floorLevel: 1, isNew: false },
    // Real U-shape 3726 Martin Dr kitchen (sink under north window, peninsula jutting toward dining,
    // stainless gas range + French-door fridge + tall slim pantry along east wall!)
    { id: 'f_kit_sink', catalogId: 'kitchen_sink', x: 34.8, z: 1.2, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_kit_c1', catalogId: 'counter_short', x: 31.5, z: 1.2, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_kit_c2', catalogId: 'counter_short', x: 38.2, z: 1.2, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_kit_pen_w', catalogId: 'counter_short', x: 31.1, z: 3.8, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_kit_pen', catalogId: 'counter', x: 32.8, z: 6.2, rot: 180, floorLevel: 1, isNew: false },
    { id: 'f_kit_st', catalogId: 'stove', x: 38.8, z: 4.5, rot: 90, floorLevel: 1, isNew: false },
    { id: 'f_kit_c3', catalogId: 'counter_short', x: 38.8, z: 6.7, rot: 90, floorLevel: 1, isNew: false },
    { id: 'f_kit_fr', catalogId: 'fridge', x: 38.5, z: 8.8, rot: 90, floorLevel: 1, isNew: false },
    { id: 'f_kit_pan', catalogId: 'pantry', x: 38.8, z: 11.2, rot: 90, floorLevel: 1, isNew: false },
    { id: 'f_liv_rug', catalogId: 'rug_living', x: 22.5, z: 19.5, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_liv_sofa', catalogId: 'sofa_3', x: 22.5, z: 15.4, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_liv_ct', catalogId: 'coffee_table', x: 22.5, z: 19.0, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_liv_tv', catalogId: 'tv_console', x: 28.9, z: 19.5, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_liv_ch', catalogId: 'armchair', x: 17.5, z: 19.5, rot: 270, floorLevel: 1, isNew: false },
    { id: 'f_liv_pl', catalogId: 'plant', x: 28.6, z: 25.0, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_gar_car', catalogId: 'car', x: 36.2, z: 24.8, rot: 0, floorLevel: 1, isNew: false },
    { id: 'f_gar_wb', catalogId: 'workbench', x: 37.0, z: 13.8, rot: 0, floorLevel: 1, isNew: false },
  ];

  // Existing real front shrubs (backyard shed, palm, trees & west hedge are permanent site features!)
  const exterior = [
    { id: 'ex_front_shrub1', catalogId: 'shrub_cluster', x: 4.5, z: 31.2, rot: 0, isNew: false },
    { id: 'ex_front_shrub2', catalogId: 'shrub_cluster', x: 10.5, z: 31.2, rot: 180, isNew: false },
  ];

  return {
    meta: {
      name: '3726 Martin Dr (Current)',
      presetId: 'original',
      mode: 'remodel',
    },
    style: {
      exterior: 'dove_gray_orig',
      exteriorChanged: false,
      roofStyle: 'hip',
      roofMaterial: 'shingle_light',
      roofPitch: 0.30,
      roofChanged: false,
    },
    rooms,
    walls,
    doors,
    windows,
    furniture,
    exterior,
  };
}

// -----------------------------------------------------------------------------
// 8. Compact 3B/2BA (Inspired by 49 E 38th Ave & 3612 Santiago St, San Mateo)
//    Minimal rear Primary Suite + back-to-back Primary Bath behind existing bath!
//    Keeps existing Garage, Living/Dining/Kitchen footprint & ~38'+ of backyard.
// -----------------------------------------------------------------------------
export function createCompactSanMateo3B2BA() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Compact 3B/2BA (49 E 38th Style)',
    presetId: 'san_mateo_compact_3b2ba',
    mode: 'remodel',
  };

  plan.rooms = plan.rooms.filter((r) => r.id !== 'r_clo_ul');
  plan.rooms.push(
    { id: 'r_hall_c3', name: 'Suite Hall', type: 'hallway', x: 10.5, z: 2.5, w: 3.5, h: 6.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_prim_bed', name: 'Primary Suite', type: 'primary_bedroom', x: 0.0, z: -10.0, w: 14.0, h: 12.5, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 14.0, z: -5.5, w: 7.5, h: 8.0, floor: 'tile_bath', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 14.0, z: -10.0, w: 7.5, h: 4.5, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls = plan.walls.filter((w) => !['w_north_main', 'w_bath_south'].includes(w.id));
  plan.walls.push(
    { id: 'w_north_bed1', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_north_bath', x1: 14.0, z1: 2.5, x2: 21.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_north_din', x1: 21.5, z1: 2.5, x2: 30.0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_bath_south_c3', x1: 14.0, z1: 8.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_c3_west', x1: 0, z1: -10.0, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_c3_north', x1: 0, z1: -10.0, x2: 21.5, z2: -10.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_c3_east', x1: 21.5, z1: -10.0, x2: 21.5, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_c3_div', x1: 14.0, z1: -10.0, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_c3_wic', x1: 14.0, z1: -5.5, x2: 21.5, z2: -5.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_c3_entry', x1: 10.5, z1: 2.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_c3_bath1', wallId: 'w_bath_south_c3', offset: 3.7, width: 2.5, type: 'interior', swing: -1, hinge: -1, isNew: false },
    { id: 'd_c3_din', wallId: 'w_north_din', offset: 4.2, width: 5.5, type: 'double', swing: 1, hinge: -1, isNew: false },
    { id: 'd_c3_prim', wallId: 'w_c3_entry', offset: 1.75, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_c3_pb', wallId: 'w_c3_div', offset: 8.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_c3_wic', wallId: 'w_c3_div', offset: 2.2, width: 2.6, type: 'closet', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_c3_n', wallId: 'w_c3_north', offset: 7.0, width: 5.5, type: 'wide', isNew: true },
    { id: 'win_c3_w', wallId: 'w_c3_west', offset: 6.2, width: 3.8, type: 'standard', isNew: true },
    { id: 'win_c3_pb', wallId: 'w_c3_east', offset: 8.5, width: 2.4, type: 'small', isNew: true }
  );

  applyAutoFillToRoom(plan, 'r_prim_bed', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0, true);
  return plan;
}

// -----------------------------------------------------------------------------
// 9. Family + Sun Room & Rear Primary Suite (Exact San Mateo 94403 Floor Plan!)
//    West wing: Bed 2 -> Bed 1 -> Primary Bedroom -> Primary Bath + Walk-in Closet
//    Center wing: Living -> Hall Bath -> Family/Dining -> Glass Sun Room
//    East wing: Existing Garage -> Existing Kitchen -> Covered Rear Side Patio
// -----------------------------------------------------------------------------
export function createFamilySunroomPlan() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Family + Sun Room & Primary (3B/2BA)',
    presetId: 'san_mateo_family_sunroom',
    mode: 'remodel',
  };

  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_dining'].includes(r.id));
  plan.rooms.push(
    { id: 'r_hall_sr', name: 'Rear Hall', type: 'hallway', x: 10.5, z: 2.5, w: 3.5, h: 6.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    // West Rear Primary Suite + Bath + WIC at far back-left
    { id: 'r_prim_bed', name: 'Primary Suite', type: 'primary_bedroom', x: 0.0, z: -9.5, w: 14.0, h: 12.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 0.0, z: -19.0, w: 9.0, h: 9.5, floor: 'tile_bath', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 9.0, z: -19.0, w: 5.0, h: 9.5, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // Center Family / Dining + Bright Glass Sun Room
    { id: 'r_family_din', name: 'Family / Dining', type: 'dining', x: 14.0, z: -11.5, w: 16.0, h: 14.0, floor: 'hardwood_walnut', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_sunroom', name: 'Sun Room', type: 'living', x: 14.0, z: -22.5, w: 16.0, h: 11.0, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // Side Patio behind Kitchen alongside Family + Sun Room
    { id: 'r_side_patio', name: 'Covered Patio', type: 'patio', x: 30.0, z: -22.5, w: 12.5, h: 22.5, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  // Open Dining/Living into the new Family/Dining room
  plan.rooms.push(
    { id: 'r_din_link', name: 'Gallery', type: 'hallway', x: 21.5, z: 2.5, w: 8.5, h: 10.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: false }
  );

  plan.walls = plan.walls.filter((w) => !['w_north_main', 'w_bath_south'].includes(w.id));
  plan.walls.push(
    { id: 'w_north_bed1', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_north_bath', x1: 14.0, z1: 2.5, x2: 21.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_bath_south_sr', x1: 14.0, z1: 8.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    // Exterior envelope of rear addition
    { id: 'w_sr_west', x1: 0, z1: -19.0, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_sr_pb_n', x1: 0, z1: -19.0, x2: 14.0, z2: -19.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_sr_sun_w', x1: 14.0, z1: -22.5, x2: 14.0, z2: -19.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_sr_sun_n', x1: 14.0, z1: -22.5, x2: 30.0, z2: -22.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_sr_east', x1: 30.0, z1: -22.5, x2: 30.0, z2: 0.0, kind: 'exterior', floorLevel: 1, isNew: true },
    // Interior dividers
    { id: 'w_sr_spine', x1: 14.0, z1: -19.0, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_sr_prim_n', x1: 0, z1: -9.5, x2: 14.0, z2: -9.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_sr_wic_w', x1: 9.0, z1: -19.0, x2: 9.0, z2: -9.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_sr_sun_s', x1: 14.0, z1: -11.5, x2: 30.0, z2: -11.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_sr_p_entry', x1: 10.5, z1: 2.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_sr_bath1', wallId: 'w_bath_south_sr', offset: 3.7, width: 2.5, type: 'interior', swing: -1, hinge: -1, isNew: false },
    { id: 'd_sr_prim', wallId: 'w_sr_p_entry', offset: 1.75, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_sr_pb', wallId: 'w_sr_prim_n', offset: 6.2, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_sr_wic', wallId: 'w_sr_prim_n', offset: 11.5, width: 2.6, type: 'closet', swing: -1, hinge: -1, isNew: true },
    { id: 'd_sr_sun_in', wallId: 'w_sr_sun_s', offset: 8.0, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true },
    { id: 'd_sr_patio', wallId: 'w_sr_east', offset: 15.0, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_sr_sun_n', wallId: 'w_sr_sun_n', offset: 8.0, width: 9.0, type: 'tall_triple', isNew: true },
    { id: 'win_sr_sun_e', wallId: 'w_sr_east', offset: 5.5, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_sr_prim_w', wallId: 'w_sr_west', offset: 15.0, width: 4.5, type: 'standard', isNew: true },
    { id: 'win_sr_pb_n', wallId: 'w_sr_pb_n', offset: 4.5, width: 3.0, type: 'small', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => f.id !== 'f_din_tbl');
  applyAutoFillToRoom(plan, 'r_prim_bed', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0, true);
  plan.furniture.push(
    { id: 'fsr_din', catalogId: 'dining_6', x: 22.0, z: -4.5, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fsr_rug', catalogId: 'rug_living', x: 22.0, z: -17.0, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fsr_sofa', catalogId: 'sofa_3', x: 22.0, z: -19.8, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fsr_ct', catalogId: 'coffee_table', x: 22.0, z: -16.2, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fsr_pl', catalogId: 'plant', x: 15.6, z: -21.0, rot: 0, floorLevel: 1, isNew: true }
  );
  plan.exterior.push(
    { id: 'ex_sr_picnic', catalogId: 'picnic_table', x: 36.2, z: -12.0, rot: 90, isNew: true }
  );
  return plan;
}

// -----------------------------------------------------------------------------
// 10. Del Rosa Open Kitchen + Family Room (Inspired by 313 Del Rosa Way, San Mateo)
//     East wing: Garage -> Open Remodeled Kitchen -> Rear Family Room -> Cedar Deck
//     West wing: Bed 2 -> Bed 1 -> Rear Primary Suite + Primary Bath + WIC
// -----------------------------------------------------------------------------
export function createDelRosaGreatRoom() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Del Rosa Open Kitchen + Family (3B/2BA)',
    presetId: 'san_mateo_del_rosa',
    mode: 'remodel',
  };

  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_kitchen'].includes(r.id));
  plan.rooms.push(
    { id: 'r_hall_dr', name: 'Suite Hall', type: 'hallway', x: 10.5, z: 2.5, w: 3.5, h: 6.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    // West Primary Suite + Back-Left Bath & WIC
    { id: 'r_prim_bed', name: 'Primary Suite', type: 'primary_bedroom', x: 0.0, z: -10.5, w: 14.0, h: 13.0, floor: 'hardwood_walnut', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 0.0, z: -19.0, w: 6.0, h: 8.5, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 6.0, z: -19.0, w: 8.0, h: 8.5, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    // Center Rear Flex / Home Office behind Bath 1
    { id: 'r_flex_dr', name: 'Home Office', type: 'office', x: 14.0, z: -8.5, w: 13.5, h: 11.0, floor: 'hardwood_walnut', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    // East Open Kitchen + Flowing Rear Family Room!
    { id: 'r_kitchen_dr', name: 'Open Kitchen', type: 'kitchen', x: 30.0, z: 0.0, w: 12.5, h: 12.5, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true, isRemodel: true },
    { id: 'r_family_dr', name: 'Family Room', type: 'living', x: 27.5, z: -14.0, w: 15.0, h: 14.0, floor: 'hardwood_walnut', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_deck_dr', name: 'Back Deck', type: 'patio', x: 14.0, z: -22.5, w: 28.5, h: 8.5, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls = plan.walls.filter((w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_east', 'w_gar_step', 'w_bath_south'].includes(w.id));
  plan.walls.push(
    { id: 'w_north_bed1', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_north_bath', x1: 14.0, z1: 2.5, x2: 21.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_bath_south_dr', x1: 14.0, z1: 8.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    // Rear exterior envelope
    { id: 'w_dr_west', x1: 0, z1: -19.0, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_dr_pb_n', x1: 0, z1: -19.0, x2: 14.0, z2: -19.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_dr_pb_e', x1: 14.0, z1: -19.0, x2: 14.0, z2: -8.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_dr_flex_n', x1: 14.0, z1: -8.5, x2: 27.5, z2: -8.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_dr_fam_w', x1: 27.5, z1: -14.0, x2: 27.5, z2: -8.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_dr_fam_n', x1: 27.5, z1: -14.0, x2: 42.5, z2: -14.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_dr_east', x1: 42.5, z1: -14.0, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_gar_north_dr', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    // Interior partitions
    { id: 'w_dr_spine', x1: 14.0, z1: -8.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_dr_prim_n', x1: 0, z1: -10.5, x2: 14.0, z2: -10.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_dr_wic_e', x1: 6.0, z1: -19.0, x2: 6.0, z2: -10.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_dr_flex_e', x1: 27.5, z1: -8.5, x2: 27.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_dr_p_entry', x1: 10.5, z1: 2.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_dr_bath1', wallId: 'w_bath_south_dr', offset: 3.7, width: 2.5, type: 'interior', swing: -1, hinge: -1, isNew: false },
    { id: 'd_dr_prim', wallId: 'w_dr_p_entry', offset: 1.75, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_dr_wic', wallId: 'w_dr_prim_n', offset: 3.0, width: 2.6, type: 'closet', swing: -1, hinge: -1, isNew: true },
    { id: 'd_dr_pb', wallId: 'w_dr_prim_n', offset: 10.0, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_dr_flex', wallId: 'w_dr_flex_e', offset: 7.5, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_dr_deck', wallId: 'w_dr_fam_n', offset: 7.5, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_dr_prim_w', wallId: 'w_dr_west', offset: 14.5, width: 4.5, type: 'standard', isNew: true },
    { id: 'win_dr_pb_n', wallId: 'w_dr_pb_n', offset: 10.0, width: 2.6, type: 'small', isNew: true },
    { id: 'win_dr_flex_n', wallId: 'w_dr_flex_n', offset: 6.8, width: 4.5, type: 'standard', isNew: true },
    { id: 'win_dr_fam_e', wallId: 'w_dr_east', offset: 7.0, width: 5.5, type: 'wide', isNew: true },
    { id: 'win_dr_kit_e', wallId: 'w_dr_east', offset: 20.0, width: 4.0, type: 'standard', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30 && f.z <= 12.5));
  applyAutoFillToRoom(plan, 'r_prim_bed', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0, true);
  applyAutoFillToRoom(plan, 'r_flex_dr', 0, true);

  plan.furniture.push(
    // Remodeled open kitchen on East wall flowing into Rear Family Room
    { id: 'fdr_sink', catalogId: 'kitchen_sink', x: 41.2, z: 5.5, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fdr_c1', catalogId: 'counter', x: 41.2, z: 1.5, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fdr_st', catalogId: 'stove', x: 35.5, z: 11.2, rot: 180, floorLevel: 1, isNew: true },
    { id: 'fdr_fr', catalogId: 'fridge', x: 41.0, z: 9.8, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fdr_isl', catalogId: 'island', x: 34.5, z: 4.8, rot: 90, floorLevel: 1, isNew: true },
    // Rear Family Room
    { id: 'fdr_rug', catalogId: 'rug_living', x: 35.0, z: -6.8, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fdr_sofa', catalogId: 'sofa_3', x: 35.0, z: -3.5, rot: 180, floorLevel: 1, isNew: true },
    { id: 'fdr_ct', catalogId: 'coffee_table', x: 35.0, z: -7.2, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fdr_tv', catalogId: 'tv_console', x: 29.0, z: -7.0, rot: 90, floorLevel: 1, isNew: true }
  );
  plan.exterior.push(
    { id: 'ex_dr_picnic', catalogId: 'picnic_table', x: 28.0, z: -18.5, rot: 0, isNew: true }
  );
  return plan;
}

// Helper: attach Front Entry Foyer + Coat Closet in recessed pocket (x: 15..30, z: 26.5..32.0)
function attachFrontEntryFoyer(plan) {
  plan.doors = plan.doors.filter((d) => d.id !== 'd_entry');
  plan.windows = plan.windows.filter((w) => w.id !== 'win_liv_s');
  plan.walls = plan.walls.filter((w) => w.id !== 'w_liv_south' && w.id !== 'w_entry_step');

  plan.rooms.push(
    { id: 'r_foyer', name: 'Entry Foyer', type: 'hallway', x: 15.0, z: 26.5, w: 10.5, h: 5.5, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_coat_clo', name: 'Coat Closet', type: 'closet', x: 25.5, z: 26.5, w: 4.5, h: 5.5, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls.push(
    { id: 'w_foyer_west_int', x1: 15.0, z1: 26.5, x2: 15.0, z2: 28.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_foyer_west_ext', x1: 15.0, z1: 28.5, x2: 15.0, z2: 32.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_foyer_south', x1: 15.0, z1: 32.0, x2: 30.0, z2: 32.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_coat_north', x1: 25.5, z1: 26.5, x2: 30.0, z2: 26.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_coat_west', x1: 25.5, z1: 26.5, x2: 25.5, z2: 32.0, kind: 'interior', floorLevel: 1, isNew: true }
  );

  plan.doors.push(
    { id: 'd_foyer_entry', wallId: 'w_foyer_south', offset: 3.5, width: 3.2, type: 'entry', swing: -1, hinge: -1, isNew: true },
    { id: 'd_coat_clo', wallId: 'w_coat_west', offset: 2.75, width: 3.0, type: 'closet', swing: -1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_foyer_s', wallId: 'w_foyer_south', offset: 8.0, width: 3.6, type: 'standard', isNew: true }
  );
  plan.furniture.push(
    { id: 'ff_foyer_pl', catalogId: 'plant', x: 24.1, z: 30.6, rot: 0, floorLevel: 1, isNew: true },
    { id: 'ff_coat_sh', catalogId: 'wardrobe', x: 28.8, z: 29.2, rot: 90, floorLevel: 1, isNew: true }
  );
}

// -----------------------------------------------------------------------------
// 3. Max-Out ~2,000 sf Single Story (4 Bed / 3 Bath · San Mateo R1-C Compliant!)
//    1F Living = ~2,004 sf + 269 sf Garage = 2,273 sf Gross (FAR 0.455 / 0.50)
//    Backyard remaining: 27' (well beyond San Mateo's 15' rear setback!)
//    Avoids 2nd-story SFDDR Design Review!
// -----------------------------------------------------------------------------
export function createMax2000SingleStory() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Max-Out ~2,000 sf Single Story (4B/3BA)',
    presetId: 'max_2000_1story',
    mode: 'remodel',
  };
  plan.style = {
    exterior: 'modern_white',
    exteriorChanged: true,
    roofStyle: 'hip',
    roofMaterial: 'shingle_charcoal',
    roofPitch: 0.28,
    roofChanged: true,
  };

  attachFrontEntryFoyer(plan);

  // Align existing Bath 1 flush with Rear Hall at x = 15.0 (no floor overlap!)
  const origBath = plan.rooms.find((r) => r.id === 'r_bath1');
  if (origBath) {
    origBath.x = 15.0;
    origBath.w = 6.5;
  }

  // Replace old upper-left closet, dining & kitchen to connect smoothly into the deep North wing (z: -24..12.5)
  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_dining', 'r_kitchen'].includes(r.id));
  plan.rooms.push(
    // Rear spine hallway connecting existing Bed1/Bath1 to new rear rooms
    { id: 'r_hall_rear', name: 'Rear Hall', type: 'hallway', x: 10.5, z: -10.5, w: 4.5, h: 19.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // New Bed 3 (NW rear) + En-Suite / Shared Bath 2 + Laundry
    { id: 'r_bed3', name: 'Bedroom 3', type: 'bedroom', x: 0.0, z: -10.5, w: 10.5, h: 13.0, floor: 'hardwood_oak', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_bath2', name: 'Bath 2', type: 'bathroom', x: 15.0, z: -5.5, w: 6.5, h: 8.0, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    { id: 'r_laundry', name: 'Laundry', type: 'laundry', x: 15.0, z: -10.5, w: 6.5, h: 5.0, floor: 'tile_bath', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // New Primary Suite across the far rear (z: -24.0..-10.5, 13.5' deep!)
    { id: 'r_prim_bed', name: 'Primary Suite', type: 'primary_bedroom', x: 0.0, z: -24.0, w: 15.0, h: 13.5, floor: 'hardwood_oak', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 15.0, z: -24.0, w: 6.5, h: 5.5, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 15.0, z: -18.5, w: 6.5, h: 8.0, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    // Grand Open Chef's Kitchen + Great Dining Room (x: 21.5..42.5, z: -20.5..12.5 -> 2,010 sf living total!)
    { id: 'r_dining_big', name: 'Great Dining', type: 'dining', x: 21.5, z: -20.5, w: 9.0, h: 33.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_kitchen_big', name: 'Chef’s Kitchen', type: 'kitchen', x: 30.5, z: -20.5, w: 12.0, h: 33.0, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true, isRemodel: true },
    // Cedar Backyard Deck right off the Great Kitchen & Primary Suite (20.5' green yard still left behind deck!)
    { id: 'r_deck_rear', name: 'Cedar Deck', type: 'patio', x: 21.5, z: -30.5, w: 21.0, h: 10.0, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  // Clean old rear walls and build crisp perimeter + interior walls for the 2,010 sf layout
  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_east', 'w_gar_step', 'w_bath_south', 'w_clo_ul_east'].includes(w.id)
  );
  plan.walls.push(
    { id: 'w_north_bed1', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_north_bath1', x1: 15.0, z1: 2.5, x2: 21.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_bath1_south_n', x1: 15.0, z1: 8.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_bath1_w_n', x1: 15.0, z1: 2.5, x2: 15.0, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: true },

    // Rear Addition Exterior Envelope
    { id: 'w_mx_west', x1: 0, z1: -24.0, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mx_north_prim', x1: 0, z1: -24.0, x2: 21.5, z2: -24.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mx_step_e', x1: 21.5, z1: -24.0, x2: 21.5, z2: -20.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mx_north_kit', x1: 21.5, z1: -20.5, x2: 42.5, z2: -20.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mx_east_kit', x1: 42.5, z1: -20.5, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },

    // Interior Partitions for Rear Wing
    { id: 'w_mx_prim_s', x1: 0, z1: -10.5, x2: 21.5, z2: -10.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mx_prim_div', x1: 15.0, z1: -24.0, x2: 15.0, z2: -10.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mx_wic_div', x1: 15.0, z1: -18.5, x2: 21.5, z2: -18.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mx_bed3_e', x1: 10.5, z1: -10.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mx_bath2_w', x1: 15.0, z1: -10.5, x2: 15.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mx_bath2_n', x1: 15.0, z1: -5.5, x2: 21.5, z2: -5.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mx_wing_e', x1: 21.5, z1: -20.5, x2: 21.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_b1_new', wallId: 'w_bath1_south_n', offset: 3.2, width: 2.5, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_b3_in', wallId: 'w_mx_bed3_e', offset: 8.5, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_b2_in', wallId: 'w_mx_bath2_w', offset: 9.0, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_la_in', wallId: 'w_mx_bath2_w', offset: 2.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_pr_in', wallId: 'w_mx_prim_s', offset: 12.75, width: 3.0, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_pb_in', wallId: 'w_mx_prim_div', offset: 9.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_pw_in', wallId: 'w_mx_prim_div', offset: 2.8, width: 2.6, type: 'closet', swing: 1, hinge: -1, isNew: true },
    { id: 'd_deck_slide', wallId: 'w_mx_north_kit', offset: 5.5, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true },
    { id: 'd_prim_deck', wallId: 'w_mx_north_prim', offset: 11.2, width: 5.5, type: 'double', swing: 1, hinge: -1, isNew: true }
  );

  plan.windows.push(
    { id: 'win_mx_p1', wallId: 'w_mx_north_prim', offset: 4.5, width: 5.0, type: 'tall_triple', isNew: true },
    { id: 'win_mx_p2', wallId: 'w_mx_west', offset: 6.5, width: 4.5, type: 'clerestory', isNew: true },
    { id: 'win_mx_b3', wallId: 'w_mx_west', offset: 19.5, width: 3.8, type: 'standard', isNew: true },
    { id: 'win_mx_kit_n', wallId: 'w_mx_north_kit', offset: 15.5, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_mx_kit_e', wallId: 'w_mx_east_kit', offset: 14.0, width: 4.5, type: 'clerestory', isNew: true }
  );

  // Furnish new rear wing + grand kitchen
  plan.furniture = plan.furniture.filter((f) => !(f.x >= 21.5 && f.z <= 12.5));
  applyAutoFillToRoom(plan, 'r_bed3', 0, true);
  applyAutoFillToRoom(plan, 'r_bath2', 1, true);
  applyAutoFillToRoom(plan, 'r_laundry', 0, true);
  applyAutoFillToRoom(plan, 'r_prim_bed', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0, true);

  plan.furniture.push(
    { id: 'fd_big', catalogId: 'dining_6', x: 26.0, z: -6.0, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fd_pl', catalogId: 'plant', x: 23.0, z: -18.5, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.5, z: -19.1, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_c1', catalogId: 'counter', x: 32.5, z: -19.1, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_c2', catalogId: 'counter', x: 40.3, z: -19.1, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, z: -13.0, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_c3', catalogId: 'counter', x: 41.2, z: -9.0, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_fr', catalogId: 'fridge', x: 41.0, z: -4.5, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_isl', catalogId: 'island', x: 35.5, z: -11.0, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_pan', catalogId: 'pantry', x: 37.5, z: 11.3, rot: 180, floorLevel: 1, isNew: true }
  );

  // Exterior yard upgrades (privacy cypress screen along back fence for 2-story rear neighbors!)
  plan.exterior = [
    { id: 'ex_front_shrub1', catalogId: 'shrub_cluster', x: 4.5, z: 31.2, rot: 0, isNew: false },
    { id: 'ex_front_shrub2', catalogId: 'shrub_cluster', x: 10.5, z: 31.2, rot: 180, isNew: false },
    { id: 'ex_picnic', catalogId: 'picnic_table', x: 31.0, z: -25.5, rot: 0, isNew: true },
    { id: 'ex_fern1', catalogId: 'potted_fern', x: 23.0, z: -29.0, rot: 0, isNew: true },
    { id: 'ex_fern2', catalogId: 'potted_fern', x: 41.0, z: -29.0, rot: 0, isNew: true },
    { id: 'ex_firepit', catalogId: 'firepit', x: 11.0, z: -38.5, rot: 0, isNew: true },
    { id: 'ex_cyp1', catalogId: 'cypress_hedge', x: 4.0, z: -48.5, rot: 0, isNew: true },
    { id: 'ex_cyp2', catalogId: 'cypress_hedge', x: 12.0, z: -48.5, rot: 0, isNew: true },
    { id: 'ex_cyp3', catalogId: 'cypress_hedge', x: 20.0, z: -48.5, rot: 0, isNew: true },
    { id: 'ex_cyp4', catalogId: 'cypress_hedge', x: 28.0, z: -48.5, rot: 0, isNew: true },
    { id: 'ex_cyp5', catalogId: 'cypress_hedge', x: 36.0, z: -48.5, rot: 0, isNew: true },
    { id: 'ex_maple', catalogId: 'maple_tree', x: 38.0, z: -38.0, rot: 0, isNew: true },
  ];

  return plan;
}


// -----------------------------------------------------------------------------
// 4. 2-Story Dream (~2,050 sf Living · Keeps Huge Backyard!)
// -----------------------------------------------------------------------------
export function createTwoStoryDream() {
  const plan = createRearPrimaryFoyer();
  plan.meta = {
    name: '2-Story Dream Remodel (1,879 sf)',
    presetId: 'two_story_2000',
    mode: 'remodel',
  };
  plan.style = {
    exterior: 'sage_board',
    exteriorChanged: true,
    roofStyle: 'gable',
    roofMaterial: 'metal_tan',
    roofPitch: 0.34,
    roofChanged: true,
  };

  // Add Staircase in Dining/Hall + 780 sf 2nd Story within 25' rear setback (z: -10.5..12.5)
  plan.furniture.push({ id: 'f_stairs', catalogId: 'stairs', x: 23.2, z: 7.5, rot: 0, floorLevel: 1, isNew: true });

  const f2Rooms = [
    { id: 'r2_prim', name: '2F Primary Suite', type: 'primary_bedroom', x: 0.0, z: -10.5, w: 15.0, h: 14.0, floor: 'hardwood_light', wallPaint: 'ivory', floorLevel: 2, isNew: true },
    { id: 'r2_pbath', name: '2F Primary Bath', type: 'bathroom', x: 15.0, z: -10.5, w: 8.5, h: 8.5, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 2, isNew: true },
    { id: 'r2_wic', name: '2F Walk-In', type: 'closet', x: 15.0, z: -2.0, w: 8.5, h: 5.5, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 2, isNew: true },
    { id: 'r2_bed4', name: '2F Bedroom 4', type: 'bedroom', x: 0.0, z: 3.5, w: 12.5, h: 12.0, floor: 'hardwood_light', wallPaint: 'ivory', floorLevel: 2, isNew: true },
    { id: 'r2_loft', name: '2F Study Loft', type: 'office', x: 12.5, z: 3.5, w: 11.0, h: 12.0, floor: 'hardwood_light', wallPaint: 'sage_soft', floorLevel: 2, isNew: true },
  ];
  for (const r of f2Rooms) {
    plan.rooms.push(r);
  }

  // 2nd floor walls
  plan.walls.push(
    { id: 'w2_w', x1: 0, z1: -10.5, x2: 0, z2: 15.5, kind: 'exterior', floorLevel: 2, isNew: true },
    { id: 'w2_n', x1: 0, z1: -10.5, x2: 23.5, z2: -10.5, kind: 'exterior', floorLevel: 2, isNew: true },
    { id: 'w2_e', x1: 23.5, z1: -10.5, x2: 23.5, z2: 15.5, kind: 'exterior', floorLevel: 2, isNew: true },
    { id: 'w2_s', x1: 0, z1: 15.5, x2: 23.5, z2: 15.5, kind: 'exterior', floorLevel: 2, isNew: true },
    { id: 'w2_mid_h', x1: 0, z1: 3.5, x2: 23.5, z2: 3.5, kind: 'interior', floorLevel: 2, isNew: true },
    { id: 'w2_p_div', x1: 15.0, z1: -10.5, x2: 15.0, z2: 3.5, kind: 'interior', floorLevel: 2, isNew: true },
    { id: 'w2_wic_h', x1: 15.0, z1: -2.0, x2: 23.5, z2: -2.0, kind: 'interior', floorLevel: 2, isNew: true },
    { id: 'w2_b4_e', x1: 12.5, z1: 3.5, x2: 12.5, z2: 15.5, kind: 'interior', floorLevel: 2, isNew: true }
  );

  plan.doors.push(
    { id: 'd2_p', wallId: 'w2_mid_h', offset: 13.5, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd2_pb', wallId: 'w2_p_div', offset: 4.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd2_b4', wallId: 'w2_b4_e', offset: 4.0, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win2_n', wallId: 'w2_n', offset: 7.5, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win2_s1', wallId: 'w2_s', offset: 6.0, width: 4.0, type: 'standard', isNew: true },
    { id: 'win2_s2', wallId: 'w2_s', offset: 18.0, width: 4.5, type: 'wide', isNew: true }
  );

  applyAutoFillToRoom(plan, 'r2_prim', 1, true);
  applyAutoFillToRoom(plan, 'r2_pbath', 1, true);
  applyAutoFillToRoom(plan, 'r2_bed4', 0, true);
  applyAutoFillToRoom(plan, 'r2_loft', 0, true);
  return plan;
}


// -----------------------------------------------------------------------------
// 5. Rear Primary Suite + Entry Foyer + Island Kitchen (3 Bed / 2 Bath)
// -----------------------------------------------------------------------------
export function createRearPrimaryFoyer() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Rear Primary + Entry Foyer (3B/2BA)',
    presetId: 'rear_primary_foyer',
    mode: 'remodel',
  };
  plan.style = {
    exterior: 'rustic_cedar',
    exteriorChanged: true,
    roofStyle: 'gable',
    roofMaterial: 'metal_tan',
    roofPitch: 0.34,
    roofChanged: true,
  };

  attachFrontEntryFoyer(plan);

  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_kitchen', 'r_dining'].includes(r.id));
  plan.rooms.push(
    { id: 'r_hall_new', name: 'Suite Hall', type: 'hallway', x: 10.5, z: 2.5, w: 3.5, h: 6.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_prim_bed', name: 'Primary Bedroom', type: 'primary_bedroom', x: 0, z: -10.5, w: 14.0, h: 13.0, floor: 'hardwood_oak', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 14.0, z: -10.5, w: 7.5, h: 5.0, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 14.0, z: -5.5, w: 7.5, h: 8.0, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    { id: 'r_dining', name: 'Dining Area', type: 'dining', x: 21.5, z: 2.5, w: 8.5, h: 10.0, floor: 'hardwood_oak', wallPaint: 'ivory', floorLevel: 1, isNew: false },
    { id: 'r_kitchen_new', name: 'Chef’s Kitchen', type: 'kitchen', x: 30.0, z: 0.0, w: 12.5, h: 12.5, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true, isRemodel: true },
    { id: 'r_deck_back', name: 'Back Deck', type: 'patio', x: 21.5, z: -8.5, w: 18.0, h: 8.5, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_east', 'w_gar_step', 'w_bath_south'].includes(w.id)
  );
  plan.walls.push(
    { id: 'w_north_bed1', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_north_bath', x1: 14.0, z1: 2.5, x2: 21.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_north_din', x1: 21.5, z1: 2.5, x2: 30.0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: false },
    { id: 'w_bath_south_new', x1: 14.0, z1: 8.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_add_west', x1: 0, z1: -10.5, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_add_north', x1: 0, z1: -10.5, x2: 21.5, z2: -10.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_add_east', x1: 21.5, z1: -10.5, x2: 21.5, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_add_suite_div', x1: 14.0, z1: -10.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_add_wic_div', x1: 14.0, z1: -5.5, x2: 21.5, z2: -5.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_add_entry_wall', x1: 10.5, z1: 2.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_kit_north_ext', x1: 40.0, z1: 0, x2: 42.5, z2: 0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_kit_east_new', x1: 42.5, z1: 0, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_bath_new', wallId: 'w_bath_south_new', offset: 3.7, width: 2.5, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_prim_entry', wallId: 'w_add_entry_wall', offset: 1.75, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_prim_bath', wallId: 'w_add_suite_div', offset: 9.0, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_prim_wic', wallId: 'w_add_suite_div', offset: 2.6, width: 2.6, type: 'closet', swing: 1, hinge: -1, isNew: true },
    { id: 'd_patio_slider', wallId: 'w_north_din', offset: 4.5, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_prim_n', wallId: 'w_add_north', offset: 7.0, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_prim_w', wallId: 'w_add_west', offset: 6.5, width: 4.0, type: 'standard', isNew: true },
    { id: 'win_pbath_e', wallId: 'w_add_east', offset: 9.0, width: 2.6, type: 'small', isNew: true },
    { id: 'win_kit_e_new', wallId: 'w_kit_east_new', offset: 6.0, width: 4.0, type: 'standard', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30 && f.z <= 12.5));
  applyAutoFillToRoom(plan, 'r_prim_bed', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0, true);

  plan.furniture.push(
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.2, z: 1.3, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_c1', catalogId: 'counter', x: 32.2, z: 1.3, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_c2', catalogId: 'counter', x: 40.1, z: 1.3, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, z: 4.8, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_c3', catalogId: 'counter_short', x: 41.2, z: 7.6, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_fr', catalogId: 'fridge', x: 41.0, z: 10.4, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_isl', catalogId: 'island', x: 35.5, z: 6.6, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_pan', catalogId: 'pantry', x: 37.5, z: 11.3, rot: 180, floorLevel: 1, isNew: true }
  );

  plan.exterior.push(
    { id: 'ex_picnic_b', catalogId: 'picnic_table', x: 30.0, z: -4.2, rot: 0, isNew: true },
    { id: 'ex_fern_b1', catalogId: 'potted_fern', x: 23.0, z: -7.0, rot: 0, isNew: true }
  );

  return plan;
}


// -----------------------------------------------------------------------------
// 6. Garage Primary Suite + Front Entry Foyer + Open Kitchen (Lowest Cost!)
// -----------------------------------------------------------------------------
export function createGarageSuiteBudget() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Garage Primary + Entry Foyer (3B/2BA)',
    presetId: 'garage_conversion',
    mode: 'remodel',
  };

  attachFrontEntryFoyer(plan);

  plan.rooms = plan.rooms.filter((r) => r.id !== 'r_garage' && r.id !== 'r_kitchen');
  plan.rooms.push(
    { id: 'r_prim_bath', name: 'Primary Bath', type: 'bathroom', x: 30.0, z: 12.5, w: 7.5, h: 8.0, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true, isGarageConversion: true },
    { id: 'r_prim_wic', name: 'Walk-In Closet', type: 'closet', x: 37.5, z: 12.5, w: 5.0, h: 8.0, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true, isGarageConversion: true },
    { id: 'r_prim_bed', name: 'Primary Bedroom', type: 'primary_bedroom', x: 30.0, z: 20.5, w: 12.5, h: 13.5, floor: 'hardwood_oak', wallPaint: 'ivory', floorLevel: 1, isNew: true, isGarageConversion: true },
    { id: 'r_kitchen_new', name: 'Remodeled Kitchen', type: 'kitchen', x: 30.0, z: 0.0, w: 12.5, h: 12.5, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true, isRemodel: true }
  );

  plan.walls = plan.walls.filter((w) => !['w_kit_east', 'w_gar_step'].includes(w.id));
  plan.walls.push(
    { id: 'w_gc_bed_n', x1: 30.0, z1: 20.5, x2: 42.5, z2: 20.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_gc_bath_e', x1: 37.5, z1: 12.5, x2: 37.5, z2: 20.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_kit_north_ext', x1: 40.0, z1: 0, x2: 42.5, z2: 0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_kit_east_new', x1: 42.5, z1: 0, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_gar_north_ext', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter(
    (d) => wallIds.has(d.wallId) && !['d_gar_main', 'd_gar_side', 'd_gar_kit'].includes(d.id)
  );
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_gc_entry', wallId: 'w_gar_west_int', offset: 11.2, width: 2.8, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_gc_bath', wallId: 'w_gc_bed_n', offset: 3.6, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_gc_wic', wallId: 'w_gc_bed_n', offset: 10.0, width: 2.6, type: 'closet', swing: -1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_gc_front', wallId: 'w_gar_south', offset: 6.25, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_gc_east', wallId: 'w_gar_east', offset: 15.0, width: 4.5, type: 'standard', isNew: true },
    { id: 'win_gc_bath', wallId: 'w_gar_east', offset: 4.0, width: 2.6, type: 'small', isNew: true },
    { id: 'win_kit_e_new', wallId: 'w_kit_east_new', offset: 6.0, width: 4.0, type: 'standard', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 30));
  applyAutoFillToRoom(plan, 'r_prim_bed', 2, true);
  applyAutoFillToRoom(plan, 'r_prim_bath', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_wic', 0, true);

  plan.furniture.push(
    { id: 'fk_sink', catalogId: 'kitchen_sink', x: 36.2, z: 1.3, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_c1', catalogId: 'counter', x: 32.2, z: 1.3, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_c2', catalogId: 'counter', x: 40.1, z: 1.3, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_st', catalogId: 'stove', x: 41.2, z: 4.8, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_c3', catalogId: 'counter_short', x: 41.2, z: 7.6, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_fr', catalogId: 'fridge', x: 41.0, z: 10.5, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fk_isl', catalogId: 'island', x: 35.0, z: 6.8, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fk_pan', catalogId: 'pantry', x: 34.0, z: 11.3, rot: 180, floorLevel: 1, isNew: true }
  );

  return plan;
}

// -----------------------------------------------------------------------------
// 7. Modern Rustic Tiny House (YouTube Short 5CuGsmRqr-c Replica!)
//    Stepped L-shape twin gables, Standing-Seam Tan metal roof, Weathered Gray
//    siding + Rustic Cedar accent wall, Tall 3-Panel glass, Cedar Deck & Picnic Table.
// -----------------------------------------------------------------------------
export function createModernRusticTinyHouse() {
  const rooms = [
    { id: 'r_th_main', name: 'Living & Kitchen', type: 'living', x: 12.0, z: -2.0, w: 18.0, h: 12.0, floor: 'hardwood_light', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_th_bed', name: 'Cozy Bedroom', type: 'bedroom', x: 7.0, z: 8.0, w: 11.0, h: 10.0, floor: 'hardwood_light', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_th_deck', name: 'Cedar Deck', type: 'patio', x: 18.0, z: 10.0, w: 12.0, h: 8.0, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
  ];

  const walls = [
    // Main wing perimeter
    { id: 'w_th_m_n', x1: 12.0, z1: -2.0, x2: 30.0, z2: -2.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_th_m_e', x1: 30.0, z1: -2.0, x2: 30.0, z2: 10.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_th_m_s', x1: 18.0, z1: 10.0, x2: 30.0, z2: 10.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_th_m_w', x1: 12.0, z1: -2.0, x2: 12.0, z2: 8.0, kind: 'exterior', floorLevel: 1, isNew: true },
    // Stepped front bedroom wing perimeter (Rustic Cedar accent on front facade!)
    { id: 'w_th_b_n', x1: 7.0, z1: 8.0, x2: 12.0, z2: 8.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_th_b_w', x1: 7.0, z1: 8.0, x2: 7.0, z2: 18.0, kind: 'exterior', floorLevel: 1, isNew: true, extSwatch: 'rustic_cedar' },
    { id: 'w_th_b_s', x1: 7.0, z1: 18.0, x2: 18.0, z2: 18.0, kind: 'exterior', floorLevel: 1, isNew: true, extSwatch: 'rustic_cedar' },
    { id: 'w_th_b_e', x1: 18.0, z1: 10.0, x2: 18.0, z2: 18.0, kind: 'exterior', floorLevel: 1, isNew: true },
    // Interior partition between living studio & bedroom
    { id: 'w_th_int', x1: 12.0, z1: 8.0, x2: 18.0, z2: 8.0, kind: 'interior', floorLevel: 1, isNew: true },
  ];

  const doors = [
    { id: 'd_th_porch', wallId: 'w_th_b_e', offset: 4.0, width: 5.0, type: 'double', swing: 1, hinge: -1, isNew: true },
    { id: 'd_th_int', wallId: 'w_th_int', offset: 3.0, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
  ];

  const windows = [
    { id: 'win_th_main_s', wallId: 'w_th_m_s', offset: 6.0, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_th_bed_s', wallId: 'w_th_b_s', offset: 5.5, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_th_main_n', wallId: 'w_th_m_n', offset: 9.0, width: 6.0, type: 'wide', isNew: true },
    { id: 'win_th_main_e', wallId: 'w_th_m_e', offset: 6.0, width: 3.6, type: 'standard', isNew: true },
  ];

  const furniture = [
    // Bedroom
    { id: 'f_th_bed', catalogId: 'bed_queen', x: 11.2, z: 13.0, rot: 270, floorLevel: 1, isNew: true },
    { id: 'f_th_ns', catalogId: 'nightstand', x: 8.4, z: 9.6, rot: 270, floorLevel: 1, isNew: true },
    { id: 'f_th_rug1', catalogId: 'rug_bedroom', x: 12.2, z: 13.0, rot: 0, floorLevel: 1, isNew: true },
    // Open Living + Compact Kitchenette
    { id: 'f_th_sofa', catalogId: 'sofa_3', x: 23.8, z: 6.2, rot: 180, floorLevel: 1, isNew: true },
    { id: 'f_th_ct', catalogId: 'coffee_table', x: 23.8, z: 3.0, rot: 0, floorLevel: 1, isNew: true },
    { id: 'f_th_rug2', catalogId: 'rug_living', x: 23.8, z: 4.5, rot: 0, floorLevel: 1, isNew: true },
    { id: 'f_th_sink', catalogId: 'kitchen_sink', x: 15.8, z: -0.7, rot: 0, floorLevel: 1, isNew: true },
    { id: 'f_th_stove', catalogId: 'stove', x: 19.2, z: -0.7, rot: 0, floorLevel: 1, isNew: true },
    { id: 'f_th_fridge', catalogId: 'fridge', x: 13.6, z: 2.2, rot: 270, floorLevel: 1, isNew: true },
    { id: 'f_th_din', catalogId: 'dining_round', x: 26.8, z: 1.4, rot: 0, floorLevel: 1, isNew: true },
    { id: 'f_th_pl', catalogId: 'plant', x: 28.6, z: 8.6, rot: 0, floorLevel: 1, isNew: true },
  ];

  const exterior = [
    { id: 'ex_th_picnic', catalogId: 'picnic_table', x: 24.0, z: 14.2, rot: 0, isNew: true },
    { id: 'ex_th_fern1', catalogId: 'potted_fern', x: 19.5, z: 17.0, rot: 0, isNew: true },
    { id: 'ex_th_fern2', catalogId: 'potted_fern', x: 28.5, z: 17.0, rot: 0, isNew: true },
    { id: 'ex_th_shrub1', catalogId: 'shrub_cluster', x: 9.2, z: 19.8, rot: 0, isNew: true },
    { id: 'ex_th_shrub2', catalogId: 'shrub_cluster', x: 15.8, z: 19.8, rot: 180, isNew: true },
    { id: 'ex_th_shrub3', catalogId: 'shrub_cluster', x: 5.2, z: 13.5, rot: 90, isNew: true },
    { id: 'ex_th_planter', catalogId: 'planter_box', x: 31.8, z: 4.0, rot: 90, isNew: true },
    { id: 'ex_th_fire', catalogId: 'firepit', x: 18.0, z: -12.5, rot: 0, isNew: true },
  ];

  return {
    meta: {
      name: 'Modern Rustic Tiny House',
      presetId: 'modern_rustic_tiny',
      mode: 'empty_lot',
    },
    style: {
      exterior: 'weathered_wood',
      exteriorChanged: true,
      roofStyle: 'gable',
      roofMaterial: 'metal_tan',
      roofPitch: 0.34,
      roofChanged: true,
    },
    rooms,
    walls,
    doors,
    windows,
    furniture,
    exterior,
  };
}

// -----------------------------------------------------------------------------
// 11. Right-Side Primary Suite + Relocated Center-Heart Kitchen + BBQ/Spa Yard
//     - Bedrooms SPLIT: Kids/guests on West, private Primary Suite on RIGHT (East)!
//     - Primary Bath sits in the old East kitchen plumbing footprint (huge savings!)
//     - Kitchen MOVED out of the corner into a bright 18'x15.5' Center-Rear Heart!
//     - Full Entertainer's Backyard: Outdoor BBQ Kitchen, Firepit Lounge & Hot Tub Spa!
// -----------------------------------------------------------------------------
export function createEastPrimaryCenterKitchen() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Right-Side Primary + Center Kitchen (3B/2BA)',
    presetId: 'east_primary_center_kitchen',
    mode: 'remodel',
    backyardStyle: 'entertainer_bbq',
  };
  plan.style = {
    exterior: 'modern_white',
    exteriorChanged: true,
    roofStyle: 'hip',
    roofMaterial: 'shingle_charcoal',
    roofPitch: 0.28,
    roofChanged: true,
  };

  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_bath1', 'r_hall1', 'r_hall2', 'r_dining', 'r_kitchen'].includes(r.id));
  plan.rooms.push(
    // West Hall + Relocated West Bath + Mudroom/Laundry
    { id: 'r_hall_ep', name: 'West Hall', type: 'hallway', x: 10.5, z: 2.5, w: 4.5, h: 14.5, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_bath1_w', name: 'West Hall Bath', type: 'bathroom', x: 0.0, z: -5.5, w: 10.5, h: 8.0, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    { id: 'r_laundry_w', name: 'Laundry / Pantry', type: 'laundry', x: 0.0, z: -13.0, w: 10.5, h: 7.5, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // Center Open Spine: Dining + Relocated Center-Heart Showpiece Kitchen!
    { id: 'r_dining_ep', name: 'Central Dining', type: 'dining', x: 15.0, z: 2.5, w: 13.5, h: 10.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_kitchen_center', name: 'Center Chef’s Kitchen', type: 'kitchen', x: 10.5, z: -13.0, w: 18.0, h: 15.5, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // EAST (RIGHT-SIDE!) Private Primary Suite Wing behind Garage!
    { id: 'r_east_vest', name: 'Suite Vestibule', type: 'hallway', x: 28.5, z: 2.5, w: 6.0, h: 3.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_prim_wic_e', name: 'Primary Walk-In', type: 'closet', x: 28.5, z: 5.5, w: 6.0, h: 7.0, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_prim_bath_e', name: 'East Primary Bath', type: 'bathroom', x: 34.5, z: 2.5, w: 8.0, h: 10.0, floor: 'tile_bath', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    { id: 'r_prim_bed_e', name: 'East Primary Suite', type: 'primary_bedroom', x: 28.5, z: -13.0, w: 14.0, h: 15.5, floor: 'hardwood_oak', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    // Wide Rear Entertainer Cedar Deck spanning Center Kitchen & East Primary Suite!
    { id: 'r_deck_ep', name: 'BBQ & Dining Deck', type: 'patio', x: 10.5, z: -22.5, w: 32.0, h: 9.5, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_east', 'w_gar_step', 'w_clo_ul_east', 'w_bath_east', 'w_bath_south', 'w_liv_north_hall'].includes(w.id)
  );
  plan.walls.push(
    { id: 'w_ep_bed1_n', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_ep_west', x1: 0, z1: -13.0, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_ep_north', x1: 0, z1: -13.0, x2: 42.5, z2: -13.0, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_ep_east', x1: 42.5, z1: -13.0, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_ep_gar_ext', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    // West Bath + Laundry partitions
    { id: 'w_ep_bath_n', x1: 0, z1: -5.5, x2: 10.5, z2: -5.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_ep_w_spine', x1: 10.5, z1: -13.0, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    // East Primary Suite partitions
    { id: 'w_ep_e_spine', x1: 28.5, z1: -13.0, x2: 28.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_ep_e_bed_s', x1: 28.5, z1: 2.5, x2: 42.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_ep_e_pb_w', x1: 34.5, z1: 2.5, x2: 34.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_ep_e_wic_n', x1: 28.5, z1: 5.5, x2: 34.5, z2: 5.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_ep_e_wic_s', x1: 28.5, z1: 12.5, x2: 30.0, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_ep_bath_w', wallId: 'w_ep_w_spine', offset: 11.5, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_ep_laun_w', wallId: 'w_ep_w_spine', offset: 3.8, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_ep_suite_in', wallId: 'w_ep_e_spine', offset: 17.0, width: 2.8, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_ep_prim_bed', wallId: 'w_ep_e_bed_s', offset: 3.0, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_ep_prim_bath', wallId: 'w_ep_e_pb_w', offset: 1.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_ep_prim_wic', wallId: 'w_ep_e_wic_n', offset: 3.0, width: 2.6, type: 'closet', swing: 1, hinge: -1, isNew: true },
    { id: 'd_ep_kit_slide', wallId: 'w_ep_north', offset: 19.5, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true },
    { id: 'd_ep_prim_fr', wallId: 'w_ep_north', offset: 35.5, width: 5.5, type: 'double', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_ep_kit_n', wallId: 'w_ep_north', offset: 13.0, width: 4.5, type: 'wide', isNew: true },
    { id: 'win_ep_laun_n', wallId: 'w_ep_north', offset: 5.2, width: 3.6, type: 'standard', isNew: true },
    { id: 'win_ep_bath_w', wallId: 'w_ep_west', offset: 11.5, width: 2.4, type: 'small', isNew: true },
    { id: 'win_ep_prim_e', wallId: 'w_ep_east', offset: 7.5, width: 5.0, type: 'tall_triple', isNew: true },
    { id: 'win_ep_pb_e', wallId: 'w_ep_east', offset: 20.0, width: 2.6, type: 'small', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.z < 12.5 && f.x >= 10.5));
  applyAutoFillToRoom(plan, 'r_bath1_w', 1, true);
  applyAutoFillToRoom(plan, 'r_laundry_w', 0, true);
  applyAutoFillToRoom(plan, 'r_prim_bed_e', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_bath_e', 1, true);

  plan.furniture.push(
    { id: 'fep_wic_sh', catalogId: 'wardrobe', x: 31.5, z: 11.2, rot: 180, floorLevel: 1, isNew: true },
    // Central Dining + Center-Heart Showpiece Kitchen with big island facing backyard!
    { id: 'fep_din', catalogId: 'dining_6', x: 21.5, z: 7.5, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fep_sink', catalogId: 'kitchen_sink', x: 14.5, z: -11.6, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fep_c1', catalogId: 'counter', x: 11.9, z: -8.5, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fep_st', catalogId: 'stove', x: 11.9, z: -4.5, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fep_fr', catalogId: 'fridge', x: 12.1, z: -0.6, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fep_pan', catalogId: 'pantry', x: 27.1, z: -2.0, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fep_c2', catalogId: 'counter', x: 27.1, z: -6.2, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fep_isl', catalogId: 'island', x: 19.8, z: -5.2, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fep_pl', catalogId: 'plant', x: 27.0, z: -11.4, rot: 0, floorLevel: 1, isNew: true }
  );

  // Full Entertainer's Backyard: Outdoor BBQ Kitchen, Umbrella Dining, Firepit Lounge & Private Cedar Hot Tub!
  plan.exterior = [
    { id: 'ex_front_shrub1', catalogId: 'shrub_cluster', x: 4.5, z: 31.2, rot: 0, isNew: false },
    { id: 'ex_front_shrub2', catalogId: 'shrub_cluster', x: 10.5, z: 31.2, rot: 180, isNew: false },
    { id: 'ex_ep_bbq', catalogId: 'outdoor_kitchen', x: 15.5, z: -19.8, rot: 0, isNew: true },
    { id: 'ex_ep_din', catalogId: 'dining_umbrella', x: 26.5, z: -17.8, rot: 0, isNew: true },
    { id: 'ex_ep_spa', catalogId: 'hot_tub', x: 35.5, z: -31.0, rot: 0, isNew: true },
    { id: 'ex_ep_fp', catalogId: 'firepit', x: 10.5, z: -34.5, rot: 0, isNew: true },
    { id: 'ex_ep_lng', catalogId: 'patio_lounge', x: 10.5, z: -40.0, rot: 0, isNew: true },
    { id: 'ex_ep_maple', catalogId: 'maple_tree', x: 4.5, z: -44.5, rot: 0, isNew: true },
    { id: 'ex_ep_citrus', catalogId: 'citrus_tree', x: 39.0, z: -43.0, rot: 0, isNew: true },
    { id: 'ex_ep_cyp1', catalogId: 'cypress_hedge', x: 14.0, z: -48.2, rot: 0, isNew: true },
    { id: 'ex_ep_cyp2', catalogId: 'cypress_hedge', x: 21.0, z: -48.2, rot: 0, isNew: true },
    { id: 'ex_ep_cyp3', catalogId: 'cypress_hedge', x: 28.0, z: -48.2, rot: 0, isNew: true },
    { id: 'ex_ep_cyp4', catalogId: 'cypress_hedge', x: 35.0, z: -48.2, rot: 0, isNew: true },
    { id: 'ex_ep_fern1', catalogId: 'potted_fern', x: 39.8, z: -20.8, rot: 0, isNew: true },
    { id: 'ex_ep_lamp', catalogId: 'string_lights', x: 18.0, z: -33.0, rot: 0, isNew: true },
  ];

  return plan;
}

// -----------------------------------------------------------------------------
// 12. U-Shape Courtyard Oasis — Relocated West Kitchen + Right-Side 2-Bed Wing + Plunge Pool!
//     - Kitchen MOVED to WEST-REAR (15'x18' Culinary Wing opening sideways into Courtyard!)
//     - Bedrooms on RIGHT (East): East Shared Bath, Right-Side Bed 2, Primary Bath & Rear-Right Primary Suite!
//     - Central open-air Courtyard Cedar Deck framed on 3 sides + Resort Plunge Pool & Loungers!
// -----------------------------------------------------------------------------
export function createCourtyardEastWingPool() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'U-Shape Courtyard + Pool & East Wing (3B/2BA)',
    presetId: 'courtyard_east_primary_pool',
    mode: 'remodel',
    backyardStyle: 'pool_resort',
  };
  plan.style = {
    exterior: 'warm_sand',
    exteriorChanged: true,
    roofStyle: 'shed',
    roofMaterial: 'metal_black',
    roofPitch: 0.24,
    roofChanged: true,
  };

  plan.rooms = plan.rooms.filter((r) => !['r_bed1', 'r_clo_ul', 'r_bath1', 'r_hall1', 'r_hall2', 'r_dining', 'r_kitchen'].includes(r.id));
  plan.rooms.push(
    { id: 'r_hall_cy', name: 'Bed 3 Hall', type: 'hallway', x: 10.5, z: 14.0, w: 4.5, h: 3.0, floor: 'hardwood_light', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // WEST WING: Open Dining + Relocated West-Rear Chef's Kitchen opening into Central Courtyard!
    { id: 'r_din_w', name: 'Courtyard Dining', type: 'dining', x: 0.0, z: 2.5, w: 15.0, h: 11.5, floor: 'hardwood_light', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_kit_w', name: 'West Chef’s Kitchen', type: 'kitchen', x: 0.0, z: -15.5, w: 15.0, h: 18.0, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // CENTER LINK: Sunlit Glass Gallery looking straight out onto the Central Courtyard & Plunge Pool!
    { id: 'r_gallery_cy', name: 'Glass Gallery', type: 'hallway', x: 15.0, z: 2.5, w: 13.5, h: 10.0, floor: 'hardwood_light', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // RIGHT-SIDE (EAST) 2-BEDROOM + 2-BATH WING!
    { id: 'r_east_corr', name: 'Courtyard Hall', type: 'hallway', x: 28.5, z: -10.5, w: 3.5, h: 23.0, floor: 'hardwood_light', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_bath_e1', name: 'East Hall Bath', type: 'bathroom', x: 32.0, z: 6.0, w: 10.5, h: 6.5, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    { id: 'r_bed_e2', name: 'East Bedroom 2', type: 'bedroom', x: 32.0, z: -4.5, w: 10.5, h: 10.5, floor: 'hardwood_light', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_prim_bath_cy', name: 'East Primary Bath', type: 'bathroom', x: 32.0, z: -10.5, w: 10.5, h: 6.0, floor: 'tile_bath', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    { id: 'r_prim_bed_cy', name: 'East Primary Suite', type: 'primary_bedroom', x: 28.5, z: -23.5, w: 14.0, h: 13.0, floor: 'hardwood_light', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    // CENTRAL U-SHAPE COURTYARD CEDAR DECK!
    { id: 'r_courtyard_deck', name: 'Central Courtyard', type: 'patio', x: 15.0, z: -15.5, w: 13.5, h: 18.0, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_east', 'w_gar_step', 'w_bed1_east', 'w_clo_ul_east', 'w_bath_east', 'w_bath_south', 'w_liv_north_hall'].includes(w.id)
  );
  plan.walls.push(
    // West Culinary Wing Exterior
    { id: 'w_cy_west', x1: 0, z1: -15.5, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_cy_kw_n', x1: 0, z1: -15.5, x2: 15.0, z2: -15.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_cy_kw_e', x1: 15.0, z1: -15.5, x2: 15.0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    // Central Gallery Glass Wall facing Courtyard
    { id: 'w_cy_gal_n', x1: 15.0, z1: 2.5, x2: 28.5, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    // East Right-Side Bedroom Wing Exterior
    { id: 'w_cy_e_court', x1: 28.5, z1: -23.5, x2: 28.5, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_cy_e_north', x1: 28.5, z1: -23.5, x2: 42.5, z2: -23.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_cy_east', x1: 42.5, z1: -23.5, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_cy_gar_ext', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    // East Wing Interior Partitions
    { id: 'w_cy_corr_e', x1: 32.0, z1: -10.5, x2: 32.0, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_cy_b1_n', x1: 32.0, z1: 6.0, x2: 42.5, z2: 6.0, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_cy_bed2_n', x1: 32.0, z1: -4.5, x2: 42.5, z2: -4.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_cy_prim_s', x1: 28.5, z1: -10.5, x2: 42.5, z2: -10.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_cy_gal_sl', wallId: 'w_cy_gal_n', offset: 6.75, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true },
    { id: 'd_cy_kw_sl', wallId: 'w_cy_kw_e', offset: 9.0, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true },
    { id: 'd_cy_bath1', wallId: 'w_cy_corr_e', offset: 19.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_cy_bed2', wallId: 'w_cy_corr_e', offset: 12.0, width: 2.8, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_cy_prim_in', wallId: 'w_cy_prim_s', offset: 1.8, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_cy_pbath', wallId: 'w_cy_prim_s', offset: 8.0, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_cy_prim_pool', wallId: 'w_cy_e_north', offset: 7.0, width: 5.5, type: 'double', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_cy_kw_n', wallId: 'w_cy_kw_n', offset: 7.5, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_cy_kw_w', wallId: 'w_cy_west', offset: 9.0, width: 4.5, type: 'wide', isNew: true },
    { id: 'win_cy_corr', wallId: 'w_cy_e_court', offset: 17.5, width: 6.0, type: 'tall_triple', isNew: true },
    { id: 'win_cy_prim_w', wallId: 'w_cy_e_court', offset: 6.5, width: 5.0, type: 'tall_triple', isNew: true },
    { id: 'win_cy_bed2_e', wallId: 'w_cy_east', offset: 24.5, width: 3.8, type: 'standard', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.z < 12.5));
  applyAutoFillToRoom(plan, 'r_bath_e1', 1, true);
  applyAutoFillToRoom(plan, 'r_bed_e2', 0, true);
  applyAutoFillToRoom(plan, 'r_prim_bath_cy', 1, true);
  applyAutoFillToRoom(plan, 'r_prim_bed_cy', 1, true);

  plan.furniture.push(
    // West-Rear Relocated Chef's Kitchen + Dining!
    { id: 'fcy_din', catalogId: 'dining_6', x: 7.5, z: 8.2, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fcy_sink', catalogId: 'kitchen_sink', x: 1.4, z: -8.5, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fcy_c1', catalogId: 'counter', x: 1.4, z: -12.5, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fcy_st', catalogId: 'stove', x: 1.4, z: -4.2, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fcy_fr', catalogId: 'fridge', x: 1.6, z: -0.2, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fcy_pan', catalogId: 'pantry', x: 12.8, z: -14.1, rot: 0, floorLevel: 1, isNew: true },
    { id: 'fcy_isl', catalogId: 'island', x: 8.2, z: -6.5, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fcy_gal_ch', catalogId: 'armchair', x: 21.5, z: 8.0, rot: 180, floorLevel: 1, isNew: true },
    { id: 'fcy_gal_pl', catalogId: 'plant', x: 26.5, z: 4.0, rot: 0, floorLevel: 1, isNew: true }
  );

  // Resort Pool & Central Courtyard Backyard!
  plan.exterior = [
    { id: 'ex_front_shrub1', catalogId: 'shrub_cluster', x: 4.5, z: 31.2, rot: 0, isNew: false },
    { id: 'ex_front_shrub2', catalogId: 'shrub_cluster', x: 10.5, z: 31.2, rot: 180, isNew: false },
    { id: 'ex_cy_lounge', catalogId: 'patio_lounge', x: 21.8, z: -6.5, rot: 180, isNew: true },
    { id: 'ex_cy_fp', catalogId: 'firepit', x: 21.8, z: -12.2, rot: 0, isNew: true },
    { id: 'ex_cy_bbq', catalogId: 'outdoor_kitchen', x: 7.5, z: -19.0, rot: 0, isNew: true },
    { id: 'ex_cy_pool', catalogId: 'plunge_pool', x: 17.5, z: -34.5, rot: 0, isNew: true },
    { id: 'ex_cy_sun', catalogId: 'lounge_chairs', x: 32.5, z: -34.5, rot: 270, isNew: true },
    { id: 'ex_cy_palm', catalogId: 'palm_tree', x: 4.5, z: -38.5, rot: 0, isNew: true },
    { id: 'ex_cy_cyp1', catalogId: 'cypress_hedge', x: 11.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_cy_cyp2', catalogId: 'cypress_hedge', x: 19.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_cy_cyp3', catalogId: 'cypress_hedge', x: 27.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_cy_cyp4', catalogId: 'cypress_hedge', x: 35.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_cy_fern1', catalogId: 'potted_fern', x: 16.5, z: 0.8, rot: 0, isNew: true },
    { id: 'ex_cy_fern2', catalogId: 'potted_fern', x: 27.0, z: 0.8, rot: 0, isNew: true },
  ];

  return plan;
}

// -----------------------------------------------------------------------------
// 13. Front-Center Kitchen + Panoramic Rear Great Room + East Primary + Detached Studio & Zen Garden!
//     - Kitchen MOVED to FRONT-CENTER (15'x14' Chef's Kitchen overlooking front porch!)
//     - 18'x27' Open Panoramic Rear Great Room with wall of glass to the Zen Garden!
//     - Right-Side (East) Primary Suite + Primary Bath behind Garage!
//     - Detached 120sf Backyard Office Studio (like 3612 Santiago & 3944 Regan!) + Zen Water Pond!
// -----------------------------------------------------------------------------
export function createFrontKitchenZenStudio() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Front Kitchen + Backyard Studio & Zen (3B/2BA)',
    presetId: 'front_kitchen_panoramic_studio',
    mode: 'remodel',
    backyardStyle: 'zen_studio',
  };
  plan.style = {
    exterior: 'charcoal_mod',
    exteriorChanged: true,
    roofStyle: 'shed',
    roofMaterial: 'metal_black',
    roofPitch: 0.22,
    roofChanged: true,
  };

  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_bath1', 'r_hall1', 'r_hall2', 'r_dining', 'r_kitchen', 'r_living'].includes(r.id));
  plan.rooms.push(
    { id: 'r_foyer_fk', name: 'Entry Foyer', type: 'hallway', x: 15.0, z: 26.5, w: 7.5, h: 5.0, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // RELOCATED FRONT-CENTER CHEF'S KITCHEN!
    { id: 'r_kit_front', name: 'Front Chef’s Kitchen', type: 'kitchen', x: 15.0, z: 12.5, w: 15.0, h: 14.0, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // West Hall + Relocated West Bath
    { id: 'r_hall_fk', name: 'West Hall', type: 'hallway', x: 10.5, z: 2.5, w: 4.5, h: 14.5, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_bath_fk_w', name: 'West Bath', type: 'bathroom', x: 0.0, z: -5.5, w: 10.5, h: 8.0, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    // Panoramic Open Dining + Rear Living Great Room facing Zen Garden!
    { id: 'r_din_fk', name: 'Open Dining', type: 'dining', x: 15.0, z: 2.5, w: 13.5, h: 10.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_great_fk', name: 'Panoramic Great Room', type: 'living', x: 10.5, z: -12.5, w: 18.0, h: 15.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // RIGHT-SIDE (EAST) Private Primary Suite Wing behind Garage!
    { id: 'r_fk_vest', name: 'Suite Hall', type: 'hallway', x: 28.5, z: 2.5, w: 6.0, h: 3.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_fk_wic', name: 'Primary Walk-In', type: 'closet', x: 28.5, z: 5.5, w: 6.0, h: 7.0, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_fk_pbath', name: 'East Primary Bath', type: 'bathroom', x: 34.5, z: 2.5, w: 8.0, h: 10.0, floor: 'tile_bath', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    { id: 'r_fk_pbed', name: 'East Primary Suite', type: 'primary_bedroom', x: 28.5, z: -12.5, w: 14.0, h: 15.0, floor: 'hardwood_oak', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    // Zen Viewing Cedar Deck!
    { id: 'r_deck_zen', name: 'Zen Viewing Deck', type: 'patio', x: 10.5, z: -21.0, w: 32.0, h: 8.5, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_east', 'w_gar_step', 'w_clo_ul_east', 'w_bath_east', 'w_bath_south', 'w_liv_north_hall', 'w_liv_south', 'w_entry_step'].includes(w.id)
  );
  plan.walls.push(
    // Front Foyer + Front Kitchen Exterior
    { id: 'w_fk_foy_w_int', x1: 15.0, z1: 26.5, x2: 15.0, z2: 28.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_fk_foy_w', x1: 15.0, z1: 28.5, x2: 15.0, z2: 31.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_foy_s', x1: 15.0, z1: 31.5, x2: 22.5, z2: 31.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_foy_e', x1: 22.5, z1: 26.5, x2: 22.5, z2: 31.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_kit_s', x1: 22.5, z1: 26.5, x2: 30.0, z2: 26.5, kind: 'exterior', floorLevel: 1, isNew: true },
    // Rear Exterior Envelope
    { id: 'w_fk_bed1_n', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_fk_bath_w', x1: 0, z1: -5.5, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_bath_n', x1: 0, z1: -5.5, x2: 10.5, z2: -5.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_gr_w', x1: 10.5, z1: -12.5, x2: 10.5, z2: -5.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_north', x1: 10.5, z1: -12.5, x2: 42.5, z2: -12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_east', x1: 42.5, z1: -12.5, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_fk_gar_ext', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    // Interior Partitions
    { id: 'w_fk_bath_e', x1: 10.5, z1: -5.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_fk_e_spine', x1: 28.5, z1: -12.5, x2: 28.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_fk_e_bed_s', x1: 28.5, z1: 2.5, x2: 42.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_fk_e_pb_w', x1: 34.5, z1: 2.5, x2: 34.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_fk_e_wic_n', x1: 28.5, z1: 5.5, x2: 34.5, z2: 5.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_fk_e_wic_s', x1: 28.5, z1: 12.5, x2: 30.0, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_fk_entry', wallId: 'w_fk_foy_s', offset: 3.75, width: 3.2, type: 'entry', swing: -1, hinge: -1, isNew: true },
    { id: 'd_fk_bath_w', wallId: 'w_fk_bath_e', offset: 4.5, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_fk_suite', wallId: 'w_fk_e_spine', offset: 16.5, width: 2.8, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_fk_pbed', wallId: 'w_fk_e_bed_s', offset: 3.0, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_fk_pbath', wallId: 'w_fk_e_pb_w', offset: 1.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_fk_wic', wallId: 'w_fk_e_wic_n', offset: 3.0, width: 2.6, type: 'closet', swing: 1, hinge: -1, isNew: true },
    { id: 'd_fk_gr_sl', wallId: 'w_fk_north', offset: 9.0, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true },
    { id: 'd_fk_prim_fr', wallId: 'w_fk_north', offset: 25.0, width: 5.5, type: 'double', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_fk_kit_s', wallId: 'w_fk_kit_s', offset: 3.75, width: 4.5, type: 'wide', isNew: true },
    { id: 'win_fk_gr_w', wallId: 'w_fk_gr_w', offset: 3.5, width: 4.5, type: 'tall_triple', isNew: true },
    { id: 'win_fk_gr_n', wallId: 'w_fk_north', offset: 16.5, width: 5.5, type: 'tall_triple', isNew: true },
    { id: 'win_fk_prim_e', wallId: 'w_fk_east', offset: 7.5, width: 5.0, type: 'tall_triple', isNew: true },
    { id: 'win_fk_bath_w', wallId: 'w_fk_bath_w', offset: 4.0, width: 2.4, type: 'small', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 10.5 && f.z < 26.5) || f.id === 'f_gar_car' || f.id === 'f_gar_wb');
  applyAutoFillToRoom(plan, 'r_bath_fk_w', 1, true);
  applyAutoFillToRoom(plan, 'r_fk_pbed', 1, true);
  applyAutoFillToRoom(plan, 'r_fk_pbath', 1, true);

  plan.furniture.push(
    { id: 'ffk_wic_sh', catalogId: 'wardrobe', x: 31.5, z: 11.2, rot: 180, floorLevel: 1, isNew: true },
    // Front-Center Relocated Kitchen!
    { id: 'ffk_sink', catalogId: 'kitchen_sink', x: 26.2, z: 25.2, rot: 180, floorLevel: 1, isNew: true },
    { id: 'ffk_c1', catalogId: 'counter', x: 28.6, z: 22.0, rot: 90, floorLevel: 1, isNew: true },
    { id: 'ffk_st', catalogId: 'stove', x: 28.6, z: 18.0, rot: 90, floorLevel: 1, isNew: true },
    { id: 'ffk_fr', catalogId: 'fridge', x: 28.4, z: 14.2, rot: 90, floorLevel: 1, isNew: true },
    { id: 'ffk_isl', catalogId: 'island', x: 21.8, z: 18.5, rot: 90, floorLevel: 1, isNew: true },
    // Open Dining + Panoramic Rear Great Room!
    { id: 'ffk_din', catalogId: 'dining_6', x: 21.8, z: 7.5, rot: 0, floorLevel: 1, isNew: true },
    { id: 'ffk_rug', catalogId: 'rug_living', x: 19.5, z: -5.2, rot: 0, floorLevel: 1, isNew: true },
    { id: 'ffk_sec', catalogId: 'sectional', x: 19.5, z: -3.2, rot: 180, floorLevel: 1, isNew: true },
    { id: 'ffk_ct', catalogId: 'coffee_table', x: 19.5, z: -7.8, rot: 0, floorLevel: 1, isNew: true },
    { id: 'ffk_tv', catalogId: 'tv_console', x: 27.2, z: -6.2, rot: 90, floorLevel: 1, isNew: true },
    { id: 'ffk_pl', catalogId: 'plant', x: 12.2, z: -10.8, rot: 0, floorLevel: 1, isNew: true }
  );

  // Detached 120sf Backyard Office Studio + Zen Reflecting Pond + Firepit Garden!
  plan.exterior = [
    { id: 'ex_front_shrub1', catalogId: 'shrub_cluster', x: 4.5, z: 31.2, rot: 0, isNew: false },
    { id: 'ex_front_shrub2', catalogId: 'shrub_cluster', x: 10.5, z: 31.2, rot: 180, isNew: false },
    { id: 'ex_zen_studio', catalogId: 'garden_studio', x: 7.5, z: -41.0, rot: 0, isNew: true },
    { id: 'ex_zen_pond', catalogId: 'water_fountain', x: 21.5, z: -32.0, rot: 0, isNew: true },
    { id: 'ex_zen_din', catalogId: 'dining_umbrella', x: 19.5, z: -16.8, rot: 0, isNew: true },
    { id: 'ex_zen_lng', catalogId: 'patio_lounge', x: 34.5, z: -16.8, rot: 180, isNew: true },
    { id: 'ex_zen_fp', catalogId: 'firepit', x: 34.0, z: -34.0, rot: 0, isNew: true },
    { id: 'ex_zen_m1', catalogId: 'maple_tree', x: 16.5, z: -43.5, rot: 0, isNew: true },
    { id: 'ex_zen_m2', catalogId: 'maple_tree', x: 39.0, z: -42.0, rot: 0, isNew: true },
    { id: 'ex_zen_cyp1', catalogId: 'cypress_hedge', x: 24.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_zen_cyp2', catalogId: 'cypress_hedge', x: 30.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_zen_lamp1', catalogId: 'string_lights', x: 14.2, z: -34.5, rot: 0, isNew: true },
    { id: 'ex_zen_fern', catalogId: 'potted_fern', x: 13.0, z: -19.5, rot: 0, isNew: true },
  ];

  return plan;
}

// -----------------------------------------------------------------------------
// 14. Right-Side Private In-Law Suite + Center-North Kitchen + West Primary (4 Bed / 3 Bath!)
//     - Bedrooms on BOTH Left & Right sides! Dedicated East In-Law / Multi-Gen Suite behind Garage!
//     - Kitchen MOVED to Center-North overlooking a Pergola BBQ Terrace & Edible Kitchen Garden!
// -----------------------------------------------------------------------------
export function createEastInlawMultiGen() {
  const plan = createOriginalHouse();
  plan.meta = {
    name: 'Right-Side In-Law Suite + Edible Garden (4B/3BA)',
    presetId: 'east_inlaw_multigen',
    mode: 'remodel',
    backyardStyle: 'edible_garden',
  };
  plan.style = {
    exterior: 'sage_board',
    exteriorChanged: true,
    roofStyle: 'gable',
    roofMaterial: 'shingle_charcoal',
    roofPitch: 0.30,
    roofChanged: true,
  };

  const origBath = plan.rooms.find((r) => r.id === 'r_bath1');
  if (origBath) {
    origBath.x = 15.0;
    origBath.w = 6.5;
  }

  plan.rooms = plan.rooms.filter((r) => !['r_clo_ul', 'r_hall1', 'r_dining', 'r_kitchen'].includes(r.id));
  plan.rooms.push(
    { id: 'r_hall_mg', name: 'West Hall', type: 'hallway', x: 10.5, z: 2.5, w: 4.5, h: 14.5, floor: 'hardwood_oak', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    // West Rear Primary Suite + Bath + WIC
    { id: 'r_mg_prim_w', name: 'West Primary Suite', type: 'primary_bedroom', x: 0.0, z: -10.5, w: 14.0, h: 13.0, floor: 'hardwood_oak', wallPaint: 'ivory', floorLevel: 1, isNew: true },
    { id: 'r_mg_pbath_w', name: 'West Primary Bath', type: 'bathroom', x: 0.0, z: -18.5, w: 8.5, h: 8.0, floor: 'tile_bath', wallPaint: 'tile_subway', floorLevel: 1, isNew: true },
    { id: 'r_mg_wic_w', name: 'West Walk-In', type: 'closet', x: 8.5, z: -18.5, w: 5.5, h: 8.0, floor: 'carpet_warm', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // Center Hub: Dining + Relocated Center-North Chef's Kitchen!
    { id: 'r_mg_din', name: 'Dining Area', type: 'dining', x: 21.5, z: 2.5, w: 8.0, h: 10.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: false },
    { id: 'r_mg_kit', name: 'Center-North Kitchen', type: 'kitchen', x: 14.0, z: -14.5, w: 15.5, h: 17.0, floor: 'tile_stone', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    // RIGHT-SIDE (EAST) Private In-Law / Multi-Gen Suite behind Garage!
    { id: 'r_inlaw_foyer', name: 'In-Law Entry & Closet', type: 'hallway', x: 29.5, z: 2.5, w: 5.5, h: 10.0, floor: 'hardwood_oak', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_inlaw_bath', name: 'East In-Law Bath', type: 'bathroom', x: 35.0, z: 2.5, w: 7.5, h: 10.0, floor: 'tile_bath', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    { id: 'r_inlaw_bed', name: 'East In-Law Suite', type: 'bedroom', x: 29.5, z: -14.5, w: 13.0, h: 17.0, floor: 'hardwood_oak', wallPaint: 'sage_soft', floorLevel: 1, isNew: true },
    // Dual Backyard Patios: Central Pergola Dining Terrace + Private East In-Law Deck!
    { id: 'r_mg_patio_c', name: 'Pergola BBQ Patio', type: 'patio', x: 14.0, z: -24.5, w: 15.5, h: 10.0, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true },
    { id: 'r_mg_patio_e', name: 'In-Law Private Deck', type: 'patio', x: 30.5, z: -22.5, w: 12.0, h: 8.0, floor: 'deck_cedar', wallPaint: 'crisp_white', floorLevel: 1, isNew: true }
  );

  plan.walls = plan.walls.filter(
    (w) => !['w_north_main', 'w_kit_step', 'w_kit_north', 'w_kit_east', 'w_gar_step', 'w_clo_ul_east', 'w_bath_south'].includes(w.id)
  );
  plan.walls.push(
    { id: 'w_mg_bed1_n', x1: 0, z1: 2.5, x2: 10.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_mg_bath1_w', x1: 15.0, z1: 2.5, x2: 15.0, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mg_bath1_n', x1: 15.0, z1: 2.5, x2: 21.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: false },
    { id: 'w_mg_bath1_s', x1: 15.0, z1: 8.5, x2: 21.5, z2: 8.5, kind: 'interior', floorLevel: 1, isNew: false },
    // Rear Exterior Envelope
    { id: 'w_mg_west', x1: 0, z1: -18.5, x2: 0, z2: 2.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mg_w_north', x1: 0, z1: -18.5, x2: 14.0, z2: -18.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mg_w_step', x1: 14.0, z1: -18.5, x2: 14.0, z2: -14.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mg_north', x1: 14.0, z1: -14.5, x2: 42.5, z2: -14.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mg_east', x1: 42.5, z1: -14.5, x2: 42.5, z2: 12.5, kind: 'exterior', floorLevel: 1, isNew: true },
    { id: 'w_mg_gar_ext', x1: 40.0, z1: 12.5, x2: 42.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    // Interior Partitions
    { id: 'w_mg_w_spine', x1: 14.0, z1: -14.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mg_pw_n', x1: 0, z1: -10.5, x2: 14.0, z2: -10.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mg_wic_w', x1: 8.5, z1: -18.5, x2: 8.5, z2: -10.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mg_pw_entry', x1: 10.5, z1: 2.5, x2: 14.0, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mg_e_spine', x1: 29.5, z1: -14.5, x2: 29.5, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mg_inlaw_s', x1: 29.5, z1: 2.5, x2: 42.5, z2: 2.5, kind: 'interior', floorLevel: 1, isNew: true },
    { id: 'w_mg_ibath_w', x1: 35.0, z1: 2.5, x2: 35.0, z2: 12.5, kind: 'interior', floorLevel: 1, isNew: true }
  );

  const wallIds = new Set(plan.walls.map((w) => w.id));
  plan.doors = plan.doors.filter((d) => wallIds.has(d.wallId));
  plan.windows = plan.windows.filter((w) => wallIds.has(w.wallId));

  plan.doors.push(
    { id: 'd_mg_b1', wallId: 'w_mg_bath1_s', offset: 3.2, width: 2.5, type: 'interior', swing: -1, hinge: -1, isNew: false },
    { id: 'd_mg_pw', wallId: 'w_mg_pw_entry', offset: 1.75, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_mg_pbw', wallId: 'w_mg_pw_n', offset: 5.5, width: 2.6, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_mg_wicw', wallId: 'w_mg_pw_n', offset: 11.2, width: 2.6, type: 'closet', swing: -1, hinge: -1, isNew: true },
    { id: 'd_mg_inlaw_in', wallId: 'w_mg_e_spine', offset: 21.5, width: 2.8, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_mg_inlaw_bed', wallId: 'w_mg_inlaw_s', offset: 2.8, width: 2.8, type: 'interior', swing: -1, hinge: -1, isNew: true },
    { id: 'd_mg_ibath', wallId: 'w_mg_ibath_w', offset: 4.5, width: 2.6, type: 'interior', swing: 1, hinge: -1, isNew: true },
    { id: 'd_mg_kit_sl', wallId: 'w_mg_north', offset: 7.8, width: 6.5, type: 'sliding', swing: 1, hinge: -1, isNew: true },
    { id: 'd_mg_inlaw_fr', wallId: 'w_mg_north', offset: 22.0, width: 5.5, type: 'double', swing: 1, hinge: -1, isNew: true }
  );
  plan.windows.push(
    { id: 'win_mg_pw_w', wallId: 'w_mg_west', offset: 14.5, width: 4.5, type: 'standard', isNew: true },
    { id: 'win_mg_pbw_n', wallId: 'w_mg_w_north', offset: 4.2, width: 2.6, type: 'small', isNew: true },
    { id: 'win_mg_inlaw_e', wallId: 'w_mg_east', offset: 8.5, width: 4.5, type: 'tall_triple', isNew: true },
    { id: 'win_mg_ibath_e', wallId: 'w_mg_east', offset: 21.5, width: 2.6, type: 'small', isNew: true }
  );

  plan.furniture = plan.furniture.filter((f) => !(f.x >= 29.5 && f.z <= 12.5));
  applyAutoFillToRoom(plan, 'r_mg_prim_w', 1, true);
  applyAutoFillToRoom(plan, 'r_mg_pbath_w', 1, true);
  applyAutoFillToRoom(plan, 'r_mg_wic_w', 0, true);
  applyAutoFillToRoom(plan, 'r_inlaw_bath', 1, true);
  applyAutoFillToRoom(plan, 'r_inlaw_bed', 1, true);

  plan.furniture.push(
    // Relocated Center-North Chef's Kitchen!
    { id: 'fmg_sink', catalogId: 'kitchen_sink', x: 15.4, z: -8.0, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fmg_c1', catalogId: 'counter', x: 15.4, z: -12.0, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fmg_st', catalogId: 'stove', x: 15.4, z: -3.8, rot: 270, floorLevel: 1, isNew: true },
    { id: 'fmg_fr', catalogId: 'fridge', x: 28.0, z: -3.2, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fmg_pan', catalogId: 'pantry', x: 28.1, z: -7.5, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fmg_isl', catalogId: 'island', x: 22.0, z: -6.5, rot: 90, floorLevel: 1, isNew: true },
    { id: 'fmg_inlaw_cl', catalogId: 'wardrobe', x: 31.4, z: 11.2, rot: 180, floorLevel: 1, isNew: true }
  );

  // Edible Garden + Central Pergola BBQ Courtyard + Private East In-Law Terrace!
  plan.exterior = [
    { id: 'ex_front_shrub1', catalogId: 'shrub_cluster', x: 4.5, z: 31.2, rot: 0, isNew: false },
    { id: 'ex_front_shrub2', catalogId: 'shrub_cluster', x: 10.5, z: 31.2, rot: 180, isNew: false },
    { id: 'ex_mg_perg', catalogId: 'pergola', x: 21.8, z: -19.5, rot: 0, isNew: true },
    { id: 'ex_mg_din', catalogId: 'picnic_table', x: 21.8, z: -19.5, rot: 0, isNew: true },
    { id: 'ex_mg_bbq', catalogId: 'outdoor_kitchen', x: 21.8, z: -26.5, rot: 0, isNew: true },
    { id: 'ex_mg_inlaw_lng', catalogId: 'patio_lounge', x: 36.5, z: -18.5, rot: 180, isNew: true },
    { id: 'ex_mg_pl1', catalogId: 'planter_box', x: 6.5, z: -26.5, rot: 0, isNew: true },
    { id: 'ex_mg_pl2', catalogId: 'planter_box', x: 6.5, z: -32.0, rot: 0, isNew: true },
    { id: 'ex_mg_pl3', catalogId: 'planter_box', x: 6.5, z: -37.5, rot: 0, isNew: true },
    { id: 'ex_mg_cit1', catalogId: 'citrus_tree', x: 3.5, z: -43.5, rot: 0, isNew: true },
    { id: 'ex_mg_cit2', catalogId: 'citrus_tree', x: 39.5, z: -31.0, rot: 0, isNew: true },
    { id: 'ex_mg_fp', catalogId: 'firepit', x: 26.5, z: -36.5, rot: 0, isNew: true },
    { id: 'ex_mg_shed', catalogId: 'shed', x: 35.5, z: -42.5, rot: 0, isNew: true },
    { id: 'ex_mg_cyp1', catalogId: 'cypress_hedge', x: 13.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_mg_cyp2', catalogId: 'cypress_hedge', x: 20.0, z: -47.5, rot: 0, isNew: true },
    { id: 'ex_mg_cyp3', catalogId: 'cypress_hedge', x: 27.0, z: -47.5, rot: 0, isNew: true },
  ];

  return plan;
}
