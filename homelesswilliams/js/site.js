// HomelessWilliams — the lot's surroundings (approximate, for context only)
// Plan coordinates in feet: x = East, y = South (front / street), house spans x 0..42.5, y 0..34.
// Neighbor houses sit on both sides and the public street runs along the front, which is why
// the only direction this house can grow is back, into its own backyard.

export const PROPERTY_LINES = { west: -5, east: 47.5 };

export const NEIGHBORS = [
  { id: 'west', label: 'NEIGHBOR (WEST)', x: -37, y: 1, w: 26, h: 31, wall: '#E9E1D3', roof: '#8C6B5A' },
  { id: 'east', label: 'NEIGHBOR (EAST)', x: 54, y: 3, w: 27, h: 30, wall: '#DCE3E6', roof: '#5F6E7A' },
];

export const STREET = {
  sidewalkY1: 53.5,
  sidewalkY2: 58,
  roadY1: 58.5,
  roadY2: 84,
  label: 'PUBLIC STREET',
};

// Fences along the side property lines, from the backyard to the front of the house
export const SIDE_FENCES = [
  { x: PROPERTY_LINES.west, y1: -24, y2: 30 },
  { x: PROPERTY_LINES.east, y1: -24, y2: 30 },
];
