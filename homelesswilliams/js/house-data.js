// HomelessWilliams — Exact Recreation of the Existing Main Floor Blueprint
// All coordinates are in FEET. Origin (0,0) = North-West corner aligned with Kitchen top wall.
// Main house West wall: x=0, y=2.5..28.5 (26')
// Main house North wall: y=2.5, x=0..30 (30'), step North 2.5' at x=30, Kitchen North y=0, x=30..40 (10')
// Kitchen East wall: x=40, y=0..12.5 (12.5'), step East 2.5' at y=12.5 to x=42.5
// Garage East wall: x=42.5, y=12.5..34.0 (21.5')
// Garage South wall: y=34.0, x=30..42.5 (12.5')
// Garage West wall: x=30, y=26.5..34.0 (7.5' exterior) + y=12.5..26.5 (14' shared with Living)
// Living/Entry South wall: y=26.5, x=15..30 (15'), step South 2' at x=15 to y=28.5
// Bedroom 2 South wall: y=28.5, x=0..15 (15')

export const ORIGINAL_FOOTPRINT = [
  [0, 2.5],
  [30, 2.5],
  [30, 0],
  [40, 0],
  [40, 12.5],
  [42.5, 12.5],
  [42.5, 34.0],
  [30, 34.0],
  [30, 26.5],
  [15, 26.5],
  [15, 28.5],
  [0, 28.5],
];

export const ORIGINAL_DIMENSION_CALLOUTS = [
  { x1: 0, y1: 2.5, x2: 0, y2: 28.5, label: "26'", side: 'left' },
  { x1: 0, y1: 2.5, x2: 30, y2: 2.5, label: "30'", side: 'top' },
  { x1: 30, y1: 0, x2: 30, y2: 2.5, label: "2.5'", side: 'left' },
  { x1: 30, y1: 0, x2: 40, y2: 0, label: "10'", side: 'top' },
  { x1: 40, y1: 0, x2: 40, y2: 12.5, label: "12.5'", side: 'right' },
  { x1: 40, y1: 12.5, x2: 42.5, y2: 12.5, label: "2.5'", side: 'top' },
  { x1: 42.5, y1: 12.5, x2: 42.5, y2: 34.0, label: "21.5'", side: 'right' },
  { x1: 30, y1: 34.0, x2: 42.5, y2: 34.0, label: "12.5'", side: 'bottom' },
  { x1: 30, y1: 26.5, x2: 30, y2: 34.0, label: "7.5'", side: 'left' },
  { x1: 30, y1: 12.5, x2: 30, y2: 26.5, label: "14'", side: 'right' },
  { x1: 15, y1: 26.5, x2: 30, y2: 26.5, label: "15'", side: 'bottom' },
  { x1: 15, y1: 26.5, x2: 15, y2: 28.5, label: "2'", side: 'right' },
  { x1: 0, y1: 28.5, x2: 15, y2: 28.5, label: "15'", side: 'bottom' },
];

export function createOriginalHousePlan() {
  const rooms = [
    { id: 'r_bed1', name: 'Bedroom 1', type: 'bedroom', x: 0, y: 2.5, w: 10.5, h: 11.5, floor: 'hardwood', isNew: false },
    { id: 'r_clo_ul', name: 'Closet', type: 'closet', x: 10.5, y: 2.5, w: 3.5, h: 6.0, floor: 'carpet', isNew: false },
    { id: 'r_bath1', name: 'Bathroom', type: 'bathroom', x: 14.0, y: 2.5, w: 7.5, h: 6.0, floor: 'tile', isNew: false },
    { id: 'r_clo_ml', name: 'Closet', type: 'closet', x: 0, y: 14.0, w: 5.25, h: 3.0, floor: 'carpet', isNew: false },
    { id: 'r_clo_mr', name: 'Closet', type: 'closet', x: 5.25, y: 14.0, w: 5.25, h: 3.0, floor: 'carpet', isNew: false },
    { id: 'r_bed2', name: 'Bedroom 2', type: 'bedroom', x: 0, y: 17.0, w: 15.0, h: 11.5, floor: 'hardwood', isNew: false },
    { id: 'r_hall1', name: 'Hallway', type: 'hallway', x: 10.5, y: 8.5, w: 4.5, h: 8.5, floor: 'hardwood', isNew: false },
    { id: 'r_hall2', name: 'Gallery', type: 'hallway', x: 15.0, y: 8.5, w: 6.5, h: 4.0, floor: 'hardwood', isNew: false },
    { id: 'r_dining', name: 'Dining Area', type: 'dining', x: 21.5, y: 2.5, w: 8.5, h: 10.0, floor: 'hardwood', isNew: false },
    { id: 'r_kitchen', name: 'Kitchen', type: 'kitchen', x: 30.0, y: 0.0, w: 10.0, h: 12.5, floor: 'tile_warm', isNew: false },
    { id: 'r_living', name: 'Living Room', type: 'living', x: 15.0, y: 12.5, w: 15.0, h: 14.0, floor: 'hardwood', isNew: false },
    { id: 'r_garage', name: 'Garage', type: 'garage', x: 30.0, y: 12.5, w: 12.5, h: 21.5, floor: 'concrete', isNew: false },
  ];

  const walls = [
    // Outer perimeter
    { id: 'w_west', x1: 0, y1: 2.5, x2: 0, y2: 28.5, kind: 'exterior', isNew: false },
    { id: 'w_north_main', x1: 0, y1: 2.5, x2: 30, y2: 2.5, kind: 'exterior', isNew: false },
    { id: 'w_kit_step', x1: 30, y1: 2.5, x2: 30, y2: 0, kind: 'exterior', isNew: false },
    { id: 'w_kit_north', x1: 30, y1: 0, x2: 40, y2: 0, kind: 'exterior', isNew: false },
    { id: 'w_kit_east', x1: 40, y1: 0, x2: 40, y2: 12.5, kind: 'exterior', isNew: false },
    { id: 'w_gar_step', x1: 40, y1: 12.5, x2: 42.5, y2: 12.5, kind: 'exterior', isNew: false },
    { id: 'w_gar_east', x1: 42.5, y1: 12.5, x2: 42.5, y2: 34.0, kind: 'exterior', isNew: false },
    { id: 'w_gar_south', x1: 30, y1: 34.0, x2: 42.5, y2: 34.0, kind: 'exterior', isNew: false },
    { id: 'w_gar_west_ext', x1: 30, y1: 26.5, x2: 30, y2: 34.0, kind: 'exterior', isNew: false },
    { id: 'w_liv_south', x1: 15, y1: 26.5, x2: 30, y2: 26.5, kind: 'exterior', isNew: false },
    { id: 'w_entry_step', x1: 15, y1: 26.5, x2: 15, y2: 28.5, kind: 'exterior', isNew: false },
    { id: 'w_bed2_south', x1: 0, y1: 28.5, x2: 15, y2: 28.5, kind: 'exterior', isNew: false },

    // Shared garage / house walls
    { id: 'w_gar_north', x1: 30, y1: 12.5, x2: 40, y2: 12.5, kind: 'exterior', isNew: false },
    { id: 'w_gar_west_int', x1: 30, y1: 12.5, x2: 30, y2: 26.5, kind: 'exterior', isNew: false },

    // Interior partitions
    { id: 'w_bed1_east', x1: 10.5, y1: 2.5, x2: 10.5, y2: 14.0, kind: 'interior', isNew: false },
    { id: 'w_clo_ul_east', x1: 14.0, y1: 2.5, x2: 14.0, y2: 8.5, kind: 'interior', isNew: false },
    { id: 'w_bath_east', x1: 21.5, y1: 2.5, x2: 21.5, y2: 8.5, kind: 'interior', isNew: false },
    { id: 'w_bath_south', x1: 10.5, y1: 8.5, x2: 21.5, y2: 8.5, kind: 'interior', isNew: false },

    // Middle closet block
    { id: 'w_clom_north', x1: 0, y1: 14.0, x2: 10.5, y2: 14.0, kind: 'interior', isNew: false },
    { id: 'w_clom_south', x1: 0, y1: 17.0, x2: 15.0, y2: 17.0, kind: 'interior', isNew: false },
    { id: 'w_clom_mid', x1: 5.25, y1: 14.0, x2: 5.25, y2: 17.0, kind: 'interior', isNew: false },
    { id: 'w_clom_east', x1: 10.5, y1: 14.0, x2: 10.5, y2: 17.0, kind: 'interior', isNew: false },

    // Bedroom 2 east wall
    { id: 'w_bed2_east', x1: 15.0, y1: 17.0, x2: 15.0, y2: 26.5, kind: 'interior', isNew: false },
  ];

  // Doors (offset = distance from (x1,y1) to center of opening along wall)
  const doors = [
    { id: 'd_entry', wallId: 'w_liv_south', offset: 2.6, width: 3.0, type: 'entry', swing: -1 },
    { id: 'd_back_dining', wallId: 'w_north_main', offset: 25.5, width: 3.0, type: 'entry', swing: 1 },
    { id: 'd_gar_kit', wallId: 'w_gar_north', offset: 2.8, width: 2.8, type: 'interior', swing: 1 },
    { id: 'd_gar_side', wallId: 'w_gar_east', offset: 3.5, width: 2.8, type: 'entry', swing: -1 },
    { id: 'd_gar_main', wallId: 'w_gar_south', offset: 6.25, width: 10.0, type: 'garage', swing: 1 },
    { id: 'd_bed1', wallId: 'w_bed1_east', offset: 9.8, width: 2.6, type: 'interior', swing: -1 },
    { id: 'd_bed2', wallId: 'w_clom_south', offset: 12.8, width: 2.6, type: 'interior', swing: 1 },
    { id: 'd_bath', wallId: 'w_bath_south', offset: 7.2, width: 2.5, type: 'interior', swing: -1 },
    { id: 'd_clo_ul', wallId: 'w_bath_south', offset: 1.75, width: 2.2, type: 'closet', swing: 1 },
    { id: 'd_clo_ml', wallId: 'w_clom_north', offset: 2.6, width: 3.2, type: 'closet', swing: -1 },
    { id: 'd_clo_mr', wallId: 'w_clom_south', offset: 7.9, width: 3.2, type: 'closet', swing: 1 },
  ];

  const windows = [
    { id: 'win_bed1_w', wallId: 'w_west', offset: 5.5, width: 4.0, type: 'standard' },
    { id: 'win_bed1_n', wallId: 'w_north_main', offset: 5.2, width: 3.5, type: 'standard' },
    { id: 'win_bath_n', wallId: 'w_north_main', offset: 17.8, width: 2.5, type: 'small' },
    { id: 'win_bed2_w', wallId: 'w_west', offset: 20.5, width: 4.0, type: 'standard' },
    { id: 'win_bed2_s', wallId: 'w_bed2_south', offset: 7.5, width: 4.5, type: 'standard' },
    { id: 'win_liv_s', wallId: 'w_liv_south', offset: 10.2, width: 6.0, type: 'wide' },
    { id: 'win_kit_n', wallId: 'w_kit_north', offset: 5.0, width: 4.0, type: 'small' },
    { id: 'win_kit_e', wallId: 'w_kit_east', offset: 6.0, width: 3.5, type: 'small' },
  ];

  // Tasteful starter furniture representing the current lived-in house
  const furniture = [
    // Bedroom 1 (headboard against West wall = rot 270)
    { id: 'f_b1_bed', catalogId: 'bed_queen', x: 3.6, y: 7.5, rot: 270 },
    { id: 'f_b1_ns', catalogId: 'nightstand', x: 1.0, y: 4.0, rot: 270 },
    { id: 'f_b1_dr', catalogId: 'dresser', x: 9.4, y: 6.2, rot: 90 },

    // Bedroom 2 (headboard against West wall = rot 270)
    { id: 'f_b2_bed', catalogId: 'bed_queen', x: 3.6, y: 22.8, rot: 270 },
    { id: 'f_b2_ns1', catalogId: 'nightstand', x: 1.0, y: 19.3, rot: 270 },
    { id: 'f_b2_ns2', catalogId: 'nightstand', x: 1.0, y: 26.3, rot: 270 },
    { id: 'f_b2_dr', catalogId: 'dresser', x: 11.2, y: 27.4, rot: 180 },

    // Bathroom
    { id: 'f_ba_tub', catalogId: 'bathtub', x: 16.7, y: 3.9, rot: 0 },
    { id: 'f_ba_toi', catalogId: 'toilet', x: 20.3, y: 3.9, rot: 0 },
    { id: 'f_ba_van', catalogId: 'vanity_single', x: 15.6, y: 7.4, rot: 180 },

    // Dining Area
    { id: 'f_din_tbl', catalogId: 'dining_6', x: 25.5, y: 8.2, rot: 90 },

    // Kitchen (existing 10x12.5 L-shape)
    { id: 'f_kit_sink', catalogId: 'kitchen_sink', x: 35.0, y: 1.2, rot: 0 },
    { id: 'f_kit_c1', catalogId: 'counter_short', x: 31.6, y: 1.2, rot: 0 },
    { id: 'f_kit_c2', catalogId: 'counter_short', x: 38.4, y: 1.2, rot: 0 },
    { id: 'f_kit_st', catalogId: 'stove', x: 38.8, y: 5.0, rot: 90 },
    { id: 'f_kit_c3', catalogId: 'counter_short', x: 38.8, y: 7.8, rot: 90 },
    { id: 'f_kit_fr', catalogId: 'fridge', x: 38.5, y: 10.6, rot: 90 },

    // Living Room
    { id: 'f_liv_rug', catalogId: 'rug_living', x: 22.5, y: 19.5, rot: 0 },
    { id: 'f_liv_sofa', catalogId: 'sofa_3', x: 22.5, y: 15.4, rot: 0 },
    { id: 'f_liv_ct', catalogId: 'coffee_table', x: 22.5, y: 19.0, rot: 0 },
    { id: 'f_liv_tv', catalogId: 'tv_console', x: 28.9, y: 19.5, rot: 270 },
    { id: 'f_liv_ch', catalogId: 'armchair', x: 17.5, y: 19.5, rot: 270 },
    { id: 'f_liv_pl', catalogId: 'plant', x: 28.6, y: 25.0, rot: 0 },

    // Garage
    { id: 'f_gar_car', catalogId: 'car', x: 36.2, y: 24.8, rot: 0 },
    { id: 'f_gar_wb', catalogId: 'workbench', x: 37.0, y: 13.8, rot: 0 },
  ];

  return {
    meta: {
      name: 'Original House (Current)',
      description: 'Exact 42.5\' × 34\' main floor layout — 2 Bed, 1 Bath, Kitchen, Living/Dining & 1-Car Garage.',
      proposalId: 'original',
    },
    rooms,
    walls,
    doors,
    windows,
    furniture,
  };
}

export function clonePlan(plan) {
  return JSON.parse(JSON.stringify(plan));
}
