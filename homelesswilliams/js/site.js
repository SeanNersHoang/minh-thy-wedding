// HomelessWilliams — the lot and its surroundings, traced from the satellite, 3D and Street View
// photos in /reference-photos (top-down close-up, 5 m scale bar ≈ 16.4 ft).
// Plan coordinates in feet: x = East, y = South (front / street), house spans x 0..42.5, y 0..34.
// Measurements are read off the photos, so treat them as ±2 ft.
// Neighbor houses sit close on both sides and the public street runs along the front, which is why
// the only direction this house can grow is back, into its own backyard.

// The lot is about 50 ft wide and 100 ft deep: fences on both sides, the sidewalk in front.
export const PROPERTY_LINES = { west: -3, east: 47, back: -50, front: 50 };

// Each neighbor: an overall footprint (x, y, w, h) plus the roof blocks it is built from.
//   roof 'hip'  — hipped roof, ridge along the longer side
//   roof 'gable'— gable roof with the ridge running front-to-back (gable end faces the back yard)
export const NEIGHBORS = [
  {
    // West neighbor: long single-story stucco house, hipped front block with a rear gable wing,
    // covered patio behind it, driveway on its far (west) side, lawn with brick edging out front.
    id: 'west',
    label: 'NEIGHBOR (WEST)',
    x: -50.5, y: -30.5, w: 44.5, h: 64,
    wall: '#DCC9A8', trim: '#F4F0E8', roof: '#4C5259',
    wallH: 9.5,
    blocks: [
      { x: -50.5, y: 4, w: 44.5, h: 29.5, roof: 'hip', roofH: 6.5 },
      { x: -47, y: -30.5, w: 37, h: 35, roof: 'gable', roofH: 6 },
    ],
    porch: { x: -30, y: 33.5, w: 14, h: 4.5 },
    door: { x: -22, side: 'front' },
    windows: [-44, -36, -14],
    driveway: { x: -50, y: 33.5, w: 15, h: 16.5 },
    lawn: { x: -33, y: 33.5, w: 26, h: 16.5 },
  },
  {
    // East neighbor (across our driveway): wide hipped house with lighter siding,
    // an entry stoop at the corner nearest us and a rear wing on its far side.
    id: 'east',
    label: 'NEIGHBOR (EAST)',
    x: 48.5, y: -15, w: 44.5, h: 51,
    wall: '#E6DDCB', trim: '#FFFFFF', roof: '#555C64',
    wallH: 10,
    blocks: [
      { x: 48.5, y: -5, w: 44.5, h: 41, roof: 'hip', roofH: 7 },
      { x: 75, y: -15, w: 18, h: 10.5, roof: 'hip', roofH: 4.5 },
    ],
    porch: { x: 50, y: 36, w: 8.5, h: 6 },
    door: { x: 54, side: 'front' },
    windows: [63, 72, 84],
    driveway: { x: 93.5, y: 36, w: 12, h: 14 },
    lawn: { x: 59, y: 36, w: 34, h: 14 },
  },
];

export const STREET = {
  sidewalkY1: 50,
  sidewalkY2: 55.5,
  roadY1: 56,
  roadY2: 87,
  label: 'PUBLIC STREET',
};

// Our own front: driveway to the garage and the walk to the entry door.
export const OUR_FRONT = {
  driveway: { x: 29.5, y: 34, w: 16, h: 16 },
  walkway: { x: 15.4, y: 26.5, w: 4.2, h: 23.5 },
};

// Fences: both side lines run the length of the backyard; the west one stops at the front corner
// of the house (side gate), the east one runs along the driveway to the sidewalk. Rear fence across the back.
export const SIDE_FENCES = [
  { x: PROPERTY_LINES.west, y1: PROPERTY_LINES.back, y2: 28.5 },
  { x: PROPERTY_LINES.east, y1: PROPERTY_LINES.back, y2: PROPERTY_LINES.front - 0.5 },
];
export const REAR_FENCE = { y: PROPERTY_LINES.back, x1: PROPERTY_LINES.west, x2: PROPERTY_LINES.east };
