// HomelessWilliams — Real 3726 Martin Dr Lot, Backyard & 5 Neighbor Houses
// Traced directly from the 23 Google Maps satellite, 3D oblique & Street View photos
// in reference-photos/ (5m & 10m scale bars).
// Coordinates in feet: X = West-East (house 0..42.5), Z = North-South (back fence -51 .. sidewalk +49).

export const PROPERTY_LINES = { west: -3.75, east: 46.25, back: -51.0, front: 49.0 };

// Side Neighbors (3730 Martin Dr on SE/West, 3722 Martin Dr on NW/East)
// Multi-block footprints with hipped/gabled roofs, porches, windows, driveways, and brick-edged lawns.
export const NEIGHBORS = [
  {
    id: 'west',
    label: '3730 MARTIN DR · NO BUILDING',
    x: -50.5, y: -30.5, w: 44.5, h: 64,
    wall: '#DCC9A8', trim: '#F4F0E8', roof: '#4C5259',
    wallH: 9.5,
    blocks: [
      { x: -50.5, y: 4, w: 44.5, h: 29.5, roof: 'hip', roofH: 6.5 },
      { x: -47, y: -30.5, w: 37, h: 35, roof: 'gable', roofH: 6.0 },
    ],
    porch: { x: -30, y: 33.5, w: 14, h: 4.5 },
    door: { x: -22, side: 'front' },
    windows: [-44, -36, -14],
    driveway: { x: -50, y: 33.5, w: 15, h: 16.0 },
    lawn: { x: -33, y: 33.5, w: 26, h: 16.0, brickEdging: true },
  },
  {
    id: 'east',
    label: '3722 MARTIN DR · NO BUILDING',
    x: 48.5, y: -15, w: 44.5, h: 51,
    wall: '#E6DDCB', trim: '#FFFFFF', roof: '#555C64',
    wallH: 10.0,
    blocks: [
      { x: 48.5, y: -5, w: 44.5, h: 41, roof: 'hip', roofH: 7.0 },
      { x: 75, y: -15, w: 18, h: 10.5, roof: 'hip', roofH: 4.5 },
    ],
    porch: { x: 50, y: 36, w: 8.5, h: 6.0 },
    door: { x: 54, side: 'front' },
    windows: [63, 72, 84],
    driveway: { x: 93.5, y: 36, w: 12, h: 13.5 },
    lawn: { x: 59, y: 36, w: 34, h: 13.5 },
  },
];

// Three Back Neighbors on Casanova Dr (facing -Z / North)
export const BACK_NEIGHBORS = [
  {
    id: 'back_left',
    label: '3729 CASANOVA · 1-STORY',
    streetSide: 'north',
    x: -52, y: -138, w: 46, h: 42,
    wall: '#BFC3C4', trim: '#F4F4F2', roof: '#5F666D',
    wallH: 9.5,
    blocks: [
      { x: -52, y: -138, w: 46, h: 36, roof: 'hip', roofH: 6.0 },
      { x: -42, y: -102, w: 20, h: 6, roof: 'hip', roofH: 3.0 },
    ],
    windows: [-46, -36, -20, -12],
  },
  {
    id: 'back_center',
    label: '3725 CASANOVA · 2-STORY',
    streetSide: 'north',
    x: 0, y: -137, w: 45, h: 54,
    wall: '#93AA8C', trim: '#F7F5EF', roof: '#7B4B3B',
    wallH: 18.0,
    blocks: [
      { x: 0, y: -131, w: 32, h: 48, roof: 'hip', roofH: 7.0 },
      { x: 32, y: -137, w: 13, h: 27, roof: 'hip', roofH: 4.0, wallH: 10.0, roofColor: '#5C636B' },
    ],
    deck: { x: 32.5, y: -103, w: 11, h: 17 },
    windows: [5, 13, 21, 28],
  },
  {
    id: 'back_right',
    label: '3721 CASANOVA · 2-STORY',
    streetSide: 'north',
    x: 51, y: -135, w: 43, h: 50,
    wall: '#E4D08A', trim: '#FFFFFF', roof: '#6B7178',
    wallH: 18.0,
    blocks: [
      { x: 51, y: -124, w: 32, h: 39, roof: 'hip', roofH: 7.0 },
      { x: 77, y: -135, w: 17, h: 26, roof: 'hip', roofH: 4.0, wallH: 10.0 },
    ],
    windows: [56, 64, 72],
  },
];

export const STREET = {
  sidewalkY1: 49.0,
  sidewalkY2: 54.5,
  roadY1: 55.0,
  roadY2: 85.0,
  label: 'MARTIN DR · PUBLIC STREET',
};

export const BACK_STREET = {
  sidewalkY1: -158,
  sidewalkY2: -153,
  roadY1: -188,
  roadY2: -158,
  label: 'CASANOVA DR',
};

export const OUR_FRONT = {
  driveway: { x: 29.5, y: 34.0, w: 16.0, h: 15.0 },
  walkway: { x: 15.4, y: 26.5, w: 4.2, h: 22.5 },
};

// Real renovated backyard at 3726 Martin Dr (updated from your 5 recent backyard renovation photos!)
export const BACKYARD = {
  // Renovated light blue-gray board-and-batten shed with white-trimmed window & black barn sconce
  shed: { x: 30, y: -46, w: 10, h: 10, label: 'SHED', renovated: true },
  // Clean light concrete patio behind the house + curved brick-edged patio apron under the pergola
  concrete: { x: 0, y: -18, w: 45.5, h: 18 },
  brickApron: { cx: 31.0, cz: -17.5, r: 7.4 },
  // Warm cedar pergola with curved braces, string lights, cedar dining table & bench
  pergola: { x: 24.5, y: -16.5, w: 13.0, h: 11.5 },
  // Warm decomposed-granite center yard
  dgYard: { x: 3.4, y: -42.5, w: 25.6, h: 24.0 },
  // Dark red-brown mulch planting beds along West (new cedar fence) & Back fence
  mulchWest: { x: -3.6, y: -49.5, w: 3.8, h: 31.0 },
  mulchBack: { x: -3.6, y: -50.8, w: 33.4, h: 5.2 },
  // White marble pebble path with square terracotta stepping pavers along West & Back edges
  paverPathWest: { x: 0.4, y: -45.2, w: 2.8, h: 26.8 },
  paverPathBack: { x: 0.4, y: -45.6, w: 29.2, h: 2.8 },
  // Row of 5 cedar raised planter boxes along the East (3722) lattice fence
  eastPlanters: { x: 43.2, zStart: -14.5, count: 5, boxW: 2.4, boxL: 4.1, gap: 0.25 },
  // Two redwood-stained raised garden beds sitting inside the West white-rock paver path (with A-frame trellis!)
  westBeds: [
    { x: 3.8, y: -23.8, w: 6.8, h: 4.0, trellis: false },
    { x: 3.8, y: -29.8, w: 6.8, h: 4.0, trellis: true },
  ],
  trees: [
    { x: 43.8, y: -6, r: 3.4, kind: 'palm', h: 23 },
    { x: 6.5, y: -47.2, r: 3.6, kind: 'tree', h: 12.5 },
    { x: 19.5, y: -49.2, r: 4.2, kind: 'tree', h: 14.5 },
  ],
};

// Over-the-fence neighbor yard structures & trees visible from our backyard (photos 11, 12, 15, 17, 20)
export const NEIGHBOR_YARD = {
  structures: [
    { x: -48, y: -49, w: 16, h: 14, kind: 'pergola' },     // 3730's dark slatted pergola
    { x: -9.5, y: -49, w: 5, h: 12, kind: 'greenhouse' },  // 3730's glass greenhouse next to west fence
    { x: 49, y: -49, w: 14, h: 11, kind: 'shed' },         // 3722's backyard shed next to east fence
  ],
  trees: [
    { x: 55, y: -58, r: 5.0, kind: 'maple', h: 14 },       // Iconic purple Japanese maple behind NE corner
    { x: 26, y: -59, r: 5.8, kind: 'tree', h: 18 },
    { x: 8, y: -68, r: 4.2, kind: 'tree', h: 12 },
    { x: -30, y: -73, r: 6.0, kind: 'tree', h: 18 },
    { x: -14, y: -60, r: 5.0, kind: 'tree', h: 15 },
    { x: 60, y: -20, r: 4.0, kind: 'palm', h: 22 },        // Tall palm in 3722's yard
    { x: 66, y: -30, r: 5.0, kind: 'tree', h: 15 },
  ],
};

export const SIDE_FENCES = [
  { x: PROPERTY_LINES.west, y1: PROPERTY_LINES.back, y2: 28.5 },
  { x: PROPERTY_LINES.east, y1: PROPERTY_LINES.back, y2: PROPERTY_LINES.front - 0.5 },
];
export const REAR_FENCE = { y: PROPERTY_LINES.back, x1: -53, x2: 97 };
export const OTHER_FENCES = [
  { x: -53, y1: PROPERTY_LINES.back, y2: 20 },
  { x: 97, y1: PROPERTY_LINES.back, y2: 20 },
];
