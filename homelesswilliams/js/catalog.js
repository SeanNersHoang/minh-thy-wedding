// HomelessWilliams — Sims 4-Inspired Build/Buy Catalog (Rooms, Swatches, Roofs, Openings, Interior & Exterior)

export const ROOM_TYPES = {
  bedroom: {
    id: 'bedroom',
    label: 'Bedroom',
    floor: 'hardwood_oak',
    wallPaint: 'ivory',
    defaultW: 12,
    defaultH: 11,
    rateLabel: '$450/sf',
    countsAsBed: true,
    countsAsBath: false,
    color: '#D8CFC2',
  },
  primary_bedroom: {
    id: 'primary_bedroom',
    label: 'Primary Bed',
    floor: 'hardwood_oak',
    wallPaint: 'ivory',
    defaultW: 14,
    defaultH: 13,
    rateLabel: '$450/sf',
    countsAsBed: true,
    countsAsBath: false,
    color: '#CFC4B4',
  },
  bathroom: {
    id: 'bathroom',
    label: 'Bathroom',
    floor: 'tile_bath',
    wallPaint: 'tile_subway',
    defaultW: 8,
    defaultH: 7,
    rateLabel: '$620/sf',
    countsAsBed: false,
    countsAsBath: true,
    color: '#C7DFE6',
  },
  kitchen: {
    id: 'kitchen',
    label: 'Kitchen',
    floor: 'tile_stone',
    wallPaint: 'crisp_white',
    defaultW: 12,
    defaultH: 12,
    rateLabel: '$680/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#EBD9C3',
  },
  living: {
    id: 'living',
    label: 'Living Room',
    floor: 'hardwood_oak',
    wallPaint: 'ivory',
    defaultW: 15,
    defaultH: 14,
    rateLabel: '$450/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#E3DACD',
  },
  dining: {
    id: 'dining',
    label: 'Dining Area',
    floor: 'hardwood_oak',
    wallPaint: 'ivory',
    defaultW: 10,
    defaultH: 10,
    rateLabel: '$450/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#E6DEC8',
  },
  hallway: {
    id: 'hallway',
    label: 'Foyer / Hall',
    floor: 'hardwood_oak',
    wallPaint: 'crisp_white',
    defaultW: 10,
    defaultH: 6,
    rateLabel: '$450/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#DDD7CE',
  },
  closet: {
    id: 'closet',
    label: 'Walk-In Closet',
    floor: 'carpet_warm',
    wallPaint: 'crisp_white',
    defaultW: 7,
    defaultH: 5,
    rateLabel: '$450/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#D6D1C9',
  },
  office: {
    id: 'office',
    label: 'Home Office',
    floor: 'hardwood_light',
    wallPaint: 'sage_soft',
    defaultW: 10,
    defaultH: 10,
    rateLabel: '$450/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#CBDAD0',
  },
  laundry: {
    id: 'laundry',
    label: 'Laundry',
    floor: 'tile_bath',
    wallPaint: 'crisp_white',
    defaultW: 7,
    defaultH: 6,
    rateLabel: '$520/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#D2DFE3',
  },
  garage: {
    id: 'garage',
    label: 'Garage',
    floor: 'concrete',
    wallPaint: 'crisp_white',
    defaultW: 12.5,
    defaultH: 21.5,
    rateLabel: '$260/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#E9DF9F',
  },
  patio: {
    id: 'patio',
    label: 'Patio / Deck',
    floor: 'deck_cedar',
    wallPaint: 'crisp_white',
    defaultW: 14,
    defaultH: 10,
    rateLabel: '$75/sf',
    countsAsBed: false,
    countsAsBath: false,
    color: '#CFA77E',
  },
};

// Exterior Siding & Stucco Swatches (directly paintable on 3D house!)
export const EXTERIOR_SWATCHES = [
  { id: 'dove_gray_orig', label: '3726 Dove Gray', base: '#AEB8BF', accent: '#98A3AB', pattern: 'stucco', trim: '#F7F8F9', cost: 0 },
  { id: 'terracotta_orig', label: 'Classic Terracotta', base: '#B84739', accent: '#9A382C', pattern: 'stucco', trim: '#2E6B6B', cost: 18500 },
  { id: 'modern_white', label: 'Modern White', base: '#F2F0EB', accent: '#E2DFD7', pattern: 'stucco', trim: '#2B3238', cost: 18500 },
  { id: 'rustic_cedar', label: 'Rustic Cedar', base: '#9B7554', accent: '#7D5B3E', pattern: 'clapboard', trim: '#4A3829', cost: 24000 },
  { id: 'weathered_wood', label: 'Weathered Gray', base: '#8B8378', accent: '#716A60', pattern: 'clapboard', trim: '#EFECE6', cost: 24000 },
  { id: 'sage_board', label: 'Sage Craftsman', base: '#7B907D', accent: '#627564', pattern: 'vertical', trim: '#F4F1EA', cost: 21000 },
  { id: 'warm_sand', label: 'Warm Sand', base: '#D4BEA0', accent: '#BFA788', pattern: 'stucco', trim: '#534538', cost: 18500 },
  { id: 'slate_blue', label: 'Coastal Slate', base: '#5E7485', accent: '#4A5E6E', pattern: 'clapboard', trim: '#F4F3EF', cost: 22000 },
  { id: 'charcoal_mod', label: 'Charcoal Modern', base: '#3B4248', accent: '#2C3238', pattern: 'vertical', trim: '#C69567', cost: 23000 },
];
export const EXTERIOR_SWATCH_BY_ID = Object.fromEntries(EXTERIOR_SWATCHES.map((s) => [s.id, s]));

// Roof Materials (directly paintable on 3D roofs!)
export const ROOF_MATERIALS = [
  { id: 'shingle_light', label: '3726 Light Gray', base: '#B5B2AA', accent: '#9B978E', pattern: 'shingle', cost: 0 },
  { id: 'shingle_charcoal', label: 'Charcoal Shingle', base: '#42474D', accent: '#2E3338', pattern: 'shingle', cost: 24000 },
  { id: 'metal_tan', label: 'Standing-Seam Tan', base: '#C7B89E', accent: '#A8977D', pattern: 'seam', cost: 36000 },
  { id: 'metal_black', label: 'Matte Black Metal', base: '#343A40', accent: '#22262A', pattern: 'seam', cost: 36000 },
  { id: 'tile_terra', label: 'Spanish Tile', base: '#B46445', accent: '#8E4930', pattern: 'shingle', cost: 34000 },
];
export const ROOF_MAT_BY_ID = Object.fromEntries(ROOF_MATERIALS.map((r) => [r.id, r]));

export const ROOF_STYLES = [
  { id: 'hip', label: 'Hip Roof' },
  { id: 'gable', label: 'Gable Roof' },
  { id: 'shed', label: 'Modern Shed' },
  { id: 'flat', label: 'Flat Parapet' },
];

// Interior Wall Paint Swatches
export const INTERIOR_PAINTS = [
  { id: 'ivory', label: 'Warm Ivory', color: '#F5F1E8' },
  { id: 'crisp_white', label: 'Crisp White', color: '#FAF9F6' },
  { id: 'sage_soft', label: 'Soft Sage', color: '#DCE5DC' },
  { id: 'slate_mist', label: 'Slate Mist', color: '#DDE5EC' },
  { id: 'warm_sand', label: 'Warm Clay', color: '#ECE0D1' },
  { id: 'terracotta_accent', label: 'Terracotta', color: '#D7A394' },
  { id: 'tile_subway', label: 'Subway Tile', color: '#EEF2F3' },
  { id: 'charcoal_accent', label: 'Moody Slate', color: '#4E5861' },
];
export const INTERIOR_PAINT_BY_ID = Object.fromEntries(INTERIOR_PAINTS.map((p) => [p.id, p]));

// Floor Material Swatches
export const FLOOR_MATERIALS = {
  hardwood_oak: { id: 'hardwood_oak', label: 'Warm Oak', base: '#C7A173', accent: '#B08859', pattern: 'plank' },
  hardwood_light: { id: 'hardwood_light', label: 'Scandi Birch', base: '#DEC8A6', accent: '#C8B08C', pattern: 'plank' },
  hardwood_walnut: { id: 'hardwood_walnut', label: 'Rich Walnut', base: '#8A6443', accent: '#714E32', pattern: 'plank' },
  tile_stone: { id: 'tile_stone', label: 'Warm Stone', base: '#E6DDD0', accent: '#CEC1AE', pattern: 'tile' },
  tile_slate: { id: 'tile_slate', label: 'Dark Granite Tile', base: '#485056', accent: '#626B72', pattern: 'tile' },
  tile_bath: { id: 'tile_bath', label: 'Spa Ceramic', base: '#D8D7D2', accent: '#C4C2BC', pattern: 'tile' },
  carpet_warm: { id: 'carpet_warm', label: 'Plush Carpet', base: '#DCD6CD', accent: '#CEC6BB', pattern: 'carpet' },
  deck_cedar: { id: 'deck_cedar', label: 'Cedar Deck', base: '#B98759', accent: '#996C42', pattern: 'deck' },
  concrete: { id: 'concrete', label: 'Concrete Slab', base: '#C4C6C3', accent: '#AEB1AD', pattern: 'concrete' },
};

// Doors (real Bay Area installed cost)
export const DOOR_TYPES = {
  interior: { id: 'interior', label: 'Interior Door', width: 2.8, height: 7.0, style: 'swing', color: '#946B43', cost: 1100 },
  entry: { id: 'entry', label: 'Front Entry', width: 3.2, height: 7.2, style: 'swing', color: '#153C56', cost: 4200 },
  double: { id: 'double', label: 'French Doors', width: 5.5, height: 7.2, style: 'double', color: '#705136', cost: 5800 },
  sliding: { id: 'sliding', label: 'Glass Slider', width: 6.5, height: 7.2, style: 'sliding', color: '#3E4952', cost: 7500 },
  closet: { id: 'closet', label: 'Closet Door', width: 3.5, height: 7.0, style: 'bifold', color: '#D4CBBF', cost: 950 },
  garage: { id: 'garage', label: 'Garage Door', width: 10.0, height: 7.2, style: 'garage', color: '#F0EEE9', cost: 4800 },
};

// Windows (includes the YouTube Short's 3-panel tall modern glass window!)
export const WINDOW_TYPES = {
  standard: { id: 'standard', label: 'Standard', width: 3.6, sill: 2.7, height: 4.1, panels: 2, cost: 1850 },
  tall_triple: { id: 'tall_triple', label: 'Tall 3-Panel', width: 6.0, sill: 1.0, height: 6.2, panels: 3, cost: 4400 },
  wide: { id: 'wide', label: 'Picture Window', width: 6.0, sill: 2.4, height: 4.4, panels: 2, cost: 3600 },
  small: { id: 'small', label: 'Bath / Kitchen', width: 2.6, sill: 4.0, height: 2.8, panels: 1, cost: 1450 },
  clerestory: { id: 'clerestory', label: 'Privacy High', width: 5.0, sill: 5.4, height: 2.0, panels: 2, cost: 2400 },
};

export const FURNITURE_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'bathroom', label: 'Bath' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'living', label: 'Living' },
  { id: 'dining', label: 'Dining' },
  { id: 'office', label: 'Office & Utility' },
];

export const FURNITURE_CATALOG = [
  // Bedroom
  { id: 'bed_king', name: 'King Bed', category: 'bedroom', w: 6.4, d: 6.8, h: 3.3, color: '#6E8A7C', accent: '#F5F2EB', shape: 'bed', cost: 2400 },
  { id: 'bed_queen', name: 'Queen Bed', category: 'bedroom', w: 5.0, d: 6.7, h: 3.1, color: '#7A90A4', accent: '#F5F2EB', shape: 'bed', cost: 1800 },
  { id: 'bed_twin', name: 'Twin Bed', category: 'bedroom', w: 3.3, d: 6.3, h: 2.9, color: '#C68860', accent: '#F5F2EB', shape: 'bed', cost: 1100 },
  { id: 'nightstand', name: 'Nightstand', category: 'bedroom', w: 1.8, d: 1.6, h: 2.0, color: '#9C734B', accent: '#E8D8B8', shape: 'nightstand', cost: 380 },
  { id: 'dresser', name: 'Wood Dresser', category: 'bedroom', w: 4.5, d: 1.8, h: 2.8, color: '#9C734B', accent: '#C8A57A', shape: 'dresser', cost: 1150 },
  { id: 'wardrobe', name: 'Closet System', category: 'bedroom', w: 3.6, d: 1.6, h: 6.4, color: '#B5946D', accent: '#EFECE6', shape: 'wardrobe', cost: 1400 },
  { id: 'rug_bedroom', name: 'Woven Rug', category: 'bedroom', w: 7.0, d: 5.0, h: 0.06, color: '#D7CBB8', accent: '#B8A890', shape: 'rug', cost: 550 },

  // Bathroom (warm slatted-oak floating vanity + white sink top + matte-black hardware!)
  { id: 'vanity_single', name: 'Vanity Sink', category: 'bathroom', w: 2.6, d: 1.8, h: 2.8, color: '#F7F8F9', accent: '#BC8F66', shape: 'vanity', cost: 1650 },
  { id: 'vanity_double', name: 'Double Vanity', category: 'bathroom', w: 5.2, d: 1.8, h: 2.8, color: '#F7F8F9', accent: '#BC8F66', shape: 'vanity_double', cost: 3200 },
  { id: 'toilet', name: 'Toilet', category: 'bathroom', w: 1.6, d: 2.4, h: 2.5, color: '#F7F8F9', accent: '#D8DFE3', shape: 'toilet', cost: 650 },
  { id: 'bathtub', name: 'Soaking Tub', category: 'bathroom', w: 5.0, d: 2.6, h: 2.0, color: '#F5F8FA', accent: '#B8D4E0', shape: 'bathtub', cost: 2200 },
  { id: 'shower', name: 'Glass Shower', category: 'bathroom', w: 3.6, d: 3.6, h: 6.8, color: '#E2EFF4', accent: '#9FC5D4', shape: 'shower', cost: 3800 },

  // Kitchen (blue-gray cabinetry + dark granite counters matching 3726 Martin Dr!)
  { id: 'counter', name: 'Counter Run', category: 'kitchen', w: 4.0, d: 2.1, h: 3.0, color: '#262E30', accent: '#78868D', shape: 'counter', cost: 2400 },
  { id: 'counter_short', name: 'Short Counter', category: 'kitchen', w: 2.5, d: 2.1, h: 3.0, color: '#262E30', accent: '#78868D', shape: 'counter', cost: 1600 },
  { id: 'kitchen_sink', name: 'Farmhouse Sink', category: 'kitchen', w: 3.5, d: 2.1, h: 3.0, color: '#262E30', accent: '#78868D', shape: 'kitchen_sink', cost: 2900 },
  { id: 'stove', name: 'Pro Range', category: 'kitchen', w: 2.8, d: 2.2, h: 3.1, color: '#C2C8CC', accent: '#23282C', shape: 'stove', cost: 3400 },
  { id: 'fridge', name: 'French Fridge', category: 'kitchen', w: 3.0, d: 2.6, h: 5.9, color: '#BCC3C8', accent: '#838C94', shape: 'fridge', cost: 3100 },
  { id: 'island', name: 'Kitchen Island', category: 'kitchen', w: 6.4, d: 3.2, h: 3.0, color: '#F5F3EE', accent: '#3F5D52', shape: 'island', cost: 4800 },
  { id: 'pantry', name: 'Tall Pantry', category: 'kitchen', w: 2.4, d: 2.0, h: 6.6, color: '#78868D', accent: '#C8B07A', shape: 'wardrobe', cost: 2200 },

  // Living
  { id: 'sofa_3', name: '3-Seat Sofa', category: 'living', w: 7.2, d: 3.2, h: 2.8, color: '#5E7C73', accent: '#83A097', shape: 'sofa', cost: 2400 },
  { id: 'sectional', name: 'L-Sectional', category: 'living', w: 8.4, d: 6.0, h: 2.8, color: '#6E7F8D', accent: '#93A3B0', shape: 'sectional', cost: 3800 },
  { id: 'armchair', name: 'Accent Chair', category: 'living', w: 2.8, d: 2.8, h: 2.8, color: '#C87D55', accent: '#DE9B76', shape: 'chair', cost: 850 },
  { id: 'coffee_table', name: 'Coffee Table', category: 'living', w: 4.0, d: 2.2, h: 1.4, color: '#9E744C', accent: '#B88F65', shape: 'table', cost: 650 },
  { id: 'tv_console', name: 'TV & Media Unit', category: 'living', w: 5.5, d: 1.6, h: 3.8, color: '#6D5239', accent: '#1F2429', shape: 'tv_console', cost: 1950 },
  { id: 'bookshelf', name: 'Bookshelf', category: 'living', w: 3.2, d: 1.2, h: 6.0, color: '#8C6540', accent: '#D8C7AE', shape: 'bookshelf', cost: 720 },
  { id: 'plant', name: 'Fiddle Leaf Fig', category: 'living', w: 1.6, d: 1.6, h: 4.2, color: '#4B8253', accent: '#C67A52', shape: 'plant', cost: 180 },
  { id: 'floor_lamp', name: 'Arc Floor Lamp', category: 'living', w: 1.4, d: 1.4, h: 5.4, color: '#F0DFB5', accent: '#4C4740', shape: 'lamp', cost: 260 },
  { id: 'rug_living', name: 'Living Area Rug', category: 'living', w: 8.5, d: 6.0, h: 0.06, color: '#DFD6C7', accent: '#B9AC98', shape: 'rug', cost: 780 },

  // Dining
  { id: 'dining_6', name: 'Dining Set (6)', category: 'dining', w: 6.0, d: 4.6, h: 2.6, color: '#A3764B', accent: '#DDD3C5', shape: 'dining_rect', cost: 2100 },
  { id: 'dining_round', name: 'Round Dining (4)', category: 'dining', w: 4.8, d: 4.8, h: 2.6, color: '#A3764B', accent: '#DDD3C5', shape: 'dining_round', cost: 1550 },

  // Office & Utility
  { id: 'desk_set', name: 'Desk & Chair', category: 'office', w: 4.8, d: 3.2, h: 2.7, color: '#8F6B48', accent: '#3B4854', shape: 'desk', cost: 1250 },
  { id: 'washer_dryer', name: 'Washer & Dryer', category: 'office', w: 4.8, d: 2.4, h: 3.3, color: '#EFF2F4', accent: '#7D8B94', shape: 'laundry', cost: 2400 },
  { id: 'stairs', name: 'Wood Staircase', category: 'office', w: 3.5, d: 9.5, h: 8.5, color: '#A57B50', accent: '#5A4430', shape: 'stairs', cost: 9500 },
  { id: 'car', name: 'Parked SUV', category: 'office', w: 6.4, d: 14.8, h: 4.8, color: '#4C7394', accent: '#2A3844', shape: 'car', cost: 0 },
  { id: 'workbench', name: 'Workbench', category: 'office', w: 5.5, d: 2.2, h: 3.0, color: '#8E6743', accent: '#525B63', shape: 'table', cost: 680 },
];

// Exterior Landscaping, Yard & Outdoor Decor (inspired by Bay Area outdoor living & Sims 4!)
export const EXTERIOR_CATALOG = [
  { id: 'outdoor_kitchen', name: 'Outdoor BBQ Kitchen', w: 8.0, d: 3.0, h: 3.6, color: '#8F8B83', accent: '#282E33', shape: 'outdoor_kitchen', cost: 9500 },
  { id: 'plunge_pool', name: 'Plunge Pool', w: 14.0, d: 8.0, h: 0.45, color: '#45B6CC', accent: '#E4DDD0', shape: 'plunge_pool', cost: 38000 },
  { id: 'hot_tub', name: 'Cedar Hot Tub Spa', w: 7.0, d: 7.0, h: 3.0, color: '#47B8CC', accent: '#9B6A3F', shape: 'hot_tub', cost: 12500 },
  { id: 'garden_studio', name: 'Backyard Office (120sf)', w: 12.0, d: 10.0, h: 8.8, color: '#B48252', accent: '#363E45', shape: 'garden_studio', cost: 42000 },
  { id: 'water_fountain', name: 'Zen Water Pond', w: 8.0, d: 5.0, h: 1.6, color: '#56A9B8', accent: '#686D70', shape: 'water_fountain', cost: 4800 },
  { id: 'dining_umbrella', name: 'Patio Dining + Umbrella', w: 7.0, d: 6.0, h: 8.2, color: '#F2ECE1', accent: '#9B6F46', shape: 'dining_umbrella', cost: 1850 },
  { id: 'lounge_chairs', name: 'Twin Sun Loungers', w: 6.5, d: 6.0, h: 2.0, color: '#EFE9DD', accent: '#9C724A', shape: 'lounge_chairs', cost: 1400 },
  { id: 'lawn_pad', name: 'Lush Lawn Zone', w: 12.0, d: 10.0, h: 0.12, color: '#5F9648', accent: '#4C7C38', shape: 'lawn_pad', cost: 1600 },
  { id: 'picnic_table', name: 'Picnic Table', w: 6.0, d: 4.6, h: 2.5, color: '#838C5C', accent: '#6B7447', shape: 'picnic', cost: 850 },
  { id: 'patio_lounge', name: 'Patio Lounge', w: 7.0, d: 5.5, h: 2.5, color: '#7D8B77', accent: '#EFE8DB', shape: 'patio_lounge', cost: 2400 },
  { id: 'pergola', name: 'Cedar Pergola', w: 12.0, d: 10.0, h: 8.5, color: '#8D5E38', accent: '#6E4728', shape: 'pergola', cost: 8500 },
  { id: 'firepit', name: 'Stone Fire Pit', w: 4.0, d: 4.0, h: 1.5, color: '#888A87', accent: '#E87431', shape: 'firepit', cost: 2800 },
  { id: 'cypress_hedge', name: 'Privacy Cypress', w: 2.6, d: 2.6, h: 11.5, color: '#3E6B42', accent: '#2C4F30', shape: 'cypress', cost: 650 },
  { id: 'shrub_cluster', name: 'Garden Shrubs', w: 3.2, d: 2.6, h: 2.4, color: '#5D8F4B', accent: '#B85F78', shape: 'shrub', cost: 340 },
  { id: 'planter_box', name: 'Raised Planter', w: 5.0, d: 2.2, h: 1.9, color: '#9D6C43', accent: '#598A4D', shape: 'planter', cost: 620 },
  { id: 'potted_fern', name: 'Potted Fern', w: 1.6, d: 1.6, h: 2.8, color: '#4F8B4E', accent: '#ECE9E2', shape: 'plant', cost: 160 },
  { id: 'maple_tree', name: 'Japanese Maple', w: 5.5, d: 5.5, h: 10.5, color: '#9E4037', accent: '#6B4E38', shape: 'tree', cost: 1450 },
  { id: 'palm_tree', name: 'San Mateo Palm', w: 5.0, d: 5.0, h: 14.5, color: '#527E46', accent: '#7D6753', shape: 'palm', cost: 1800 },
  { id: 'citrus_tree', name: 'Lemon Tree', w: 4.5, d: 4.5, h: 8.5, color: '#548C45', accent: '#F2CA46', shape: 'tree', cost: 950 },
  { id: 'paver_pad', name: 'Stone Pavers', w: 8.0, d: 8.0, h: 0.12, color: '#CFCBC2', accent: '#B5B0A5', shape: 'paver', cost: 1900 },
  { id: 'shed', name: 'Backyard Shed', w: 8.0, d: 6.0, h: 7.5, color: '#CFC9BE', accent: '#636B72', shape: 'shed', cost: 5200 },
  { id: 'string_lights', name: 'Patio Lamp Post', w: 1.2, d: 1.2, h: 7.5, color: '#2F363D', accent: '#FFE49E', shape: 'lamp', cost: 480 },
];

export const FURNITURE_BY_ID = Object.fromEntries(FURNITURE_CATALOG.map((item) => [item.id, item]));
export const EXTERIOR_BY_ID = Object.fromEntries(EXTERIOR_CATALOG.map((item) => [item.id, item]));
