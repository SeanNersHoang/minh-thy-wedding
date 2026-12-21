// HomelessWilliams — the lot and its surroundings, traced from the satellite, 3D and Street View
// photos in /reference-photos (top-down close-up, 5 m scale bar ≈ 16.4 ft).
// Plan coordinates in feet: x = East, y = South (front / street), house spans x 0..42.5, y 0..34.
// Measurements are read off the photos, so treat them as ±2 ft.
// Neighbor houses sit close on both sides and the public street runs along the front, which is why
// the only direction this house can grow is back, into its own backyard.

// The lot is about 50 ft wide and 100 ft deep: fences on both sides, the sidewalk in front.
export const PROPERTY_LINES = { west: -3, east: 47, back: -53, front: 50 };

// Each neighbor: an overall footprint (x, y, w, h) plus the roof blocks it is built from.
//   roof 'hip'  — hipped roof, ridge along the longer side
//   roof 'gable'— gable roof with the ridge running front-to-back (gable end faces the back yard)
export const NEIGHBORS = [
  {
    // West neighbor: long single-story stucco house, hipped front block with a rear gable wing,
    // covered patio behind it, driveway on its far (west) side, lawn with brick edging out front.
    id: 'west',
    label: 'NEIGHBOR (SE SIDE)',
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
    label: 'NEIGHBOR (NW SIDE)',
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

// The three houses behind the back fence face the next street over (their fronts face -y).
// Traced from the top-down and 3D photos of the block (10 m scale bar).
export const BACK_NEIGHBORS = [
  {
    // 1-story gray house, behind the SE-side neighbor and the west end of our fence
    id: 'back_left',
    label: 'BACK NEIGHBOR · 1-STORY',
    streetSide: 'north',
    x: -52, y: -140, w: 46, h: 42,
    wall: '#BFC3C4', trim: '#F4F4F2', roof: '#5F666D',
    wallH: 9.5,
    blocks: [
      { x: -52, y: -140, w: 46, h: 36, roof: 'hip', roofH: 6 },
      { x: -42, y: -104, w: 20, h: 6, roof: 'hip', roofH: 3 },
    ],
    windows: [-46, -36, -20, -12],
  },
  {
    // 2-story green house with a brown roof, directly behind our backyard
    id: 'back_center',
    label: 'BACK NEIGHBOR · 2-STORY',
    streetSide: 'north',
    x: 0, y: -139, w: 45, h: 54,
    wall: '#93AA8C', trim: '#F7F5EF', roof: '#7B4B3B',
    wallH: 18,
    blocks: [
      { x: 0, y: -133, w: 32, h: 48, roof: 'hip', roofH: 7 },
      { x: 32, y: -139, w: 13, h: 27, roof: 'hip', roofH: 4, wallH: 10, roofColor: '#5C636B' },
    ],
    deck: { x: 32.5, y: -105, w: 11, h: 17 },
    windows: [5, 13, 21, 28],
  },
  {
    // 2-story yellow house, behind the NW-side neighbor
    id: 'back_right',
    label: 'BACK NEIGHBOR · 2-STORY',
    streetSide: 'north',
    x: 51, y: -137, w: 43, h: 50,
    wall: '#E4D08A', trim: '#FFFFFF', roof: '#6B7178',
    wallH: 18,
    blocks: [
      { x: 51, y: -126, w: 32, h: 39, roof: 'hip', roofH: 7 },
      { x: 77, y: -137, w: 17, h: 26, roof: 'hip', roofH: 4, wallH: 10 },
    ],
    windows: [56, 64, 72],
  },
];

// The next street over, in front of the back neighbors
export const BACK_STREET = { sidewalkY1: -160, sidewalkY2: -155, roadY1: -191, roadY2: -160 };

// Things in our own backyard today (from the backyard close-ups). The small plastic shed is gone;
// only the bigger shed at the back stays.
export const BACKYARD = {
  shed: { x: 30, y: -46, w: 10, h: 10, label: 'Shed (stays)' },
  // existing concrete pad right behind the house, and the dirt garden beyond it
  concrete: { x: 0, y: -20, w: 40, h: 20 },
  dirt: { x: 1, y: -41, w: 28, h: 21 },
  trees: [
    { x: 43.8, y: -6, r: 3.2, kind: 'palm', h: 22 },
    { x: 6, y: -47.5, r: 3.6, kind: 'tree', h: 12 },
    { x: 19, y: -51.5, r: 4.5, kind: 'tree', h: 15 },
  ],
  // low shrubs along the SE-side fence
  hedge: { x: -2.6, y: -44, w: 2.4, h: 22 },
};

// Structures and trees in the neighbors' yards that you can see over the fence
export const NEIGHBOR_YARD = {
  structures: [
    { x: -48, y: -50, w: 16, h: 14, kind: 'pergola' }, // SE-side neighbor's pergola
    { x: -9.5, y: -50, w: 5, h: 12, kind: 'greenhouse' },
    { x: 49, y: -50, w: 14, h: 11, kind: 'shed' }, // NW-side neighbor's back structure
  ],
  trees: [
    { x: 55, y: -60, r: 5, kind: 'maple', h: 14 },
    { x: 26, y: -60, r: 6, kind: 'tree', h: 18 },
    { x: 8, y: -70, r: 4, kind: 'tree', h: 12 },
    { x: -30, y: -75, r: 6, kind: 'tree', h: 18 },
    { x: -14, y: -62, r: 5, kind: 'tree', h: 15 },
    { x: 60, y: -20, r: 4, kind: 'palm', h: 22 },
    { x: 66, y: -30, r: 5, kind: 'tree', h: 15 },
  ],
};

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
export const REAR_FENCE = { y: PROPERTY_LINES.back, x1: -53, x2: 97 };
// The side neighbors' own side fences, back to the shared rear line
export const OTHER_FENCES = [
  { x: -53, y1: PROPERTY_LINES.back, y2: 20 },
  { x: 97, y1: PROPERTY_LINES.back, y2: 20 },
];

// True if a rectangle overlaps something that has to stay (the shed)
export function hitsBackyardObstacle(r) {
  const s = BACKYARD.shed;
  return r.x < s.x + s.w && r.x + r.w > s.x && r.y < s.y + s.h && r.y + r.h > s.y;
}
