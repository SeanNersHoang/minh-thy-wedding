/**
 * Little Lotus Village (Làng Sen Nhỏ) — game data: items, crops, fish, bugs,
 * recipes, decor, villagers and their lines (English + Vietnamese).
 */

export const SEASONS = [
  { id: 'spring', en: 'Spring', vi: 'Xuân', emoji: '🌸' },
  { id: 'summer', en: 'Summer', vi: 'Hạ', emoji: '☀️' },
  { id: 'fall', en: 'Fall', vi: 'Thu', emoji: '🍁' },
  { id: 'winter', en: 'Winter', vi: 'Đông', emoji: '❄️' }
];
export const DAYS_PER_SEASON = 14;

// ---------------------------------------------------------------- crops
// kind: leafy | root | bush (fruit on a bush) | stalk (corn) | melon (big fruit on the ground)
export const CROPS = {
  bokchoy: { seasons: ['spring'], days: 3, kind: 'leafy', leaf: 0x7fc65a, fruit: 0xe9f5d8, seed: 20, sell: 42, en: 'Bok Choy', vi: 'Cải Thìa', emoji: '🥬' },
  carrot: { seasons: ['spring', 'fall'], days: 4, kind: 'root', leaf: 0x5fae4a, fruit: 0xf08a2c, seed: 25, sell: 55, en: 'Carrot', vi: 'Cà Rốt', emoji: '🥕' },
  strawberry: { seasons: ['spring'], days: 6, regrow: 3, kind: 'bush', leaf: 0x4f9e45, fruit: 0xe23b4a, seed: 70, sell: 38, en: 'Strawberry', vi: 'Dâu Tây', emoji: '🍓' },
  tomato: { seasons: ['summer'], days: 5, regrow: 3, kind: 'bush', leaf: 0x3f8f3c, fruit: 0xe5432f, seed: 40, sell: 34, en: 'Tomato', vi: 'Cà Chua', emoji: '🍅' },
  corn: { seasons: ['summer', 'fall'], days: 7, regrow: 4, kind: 'stalk', leaf: 0x6fb04a, fruit: 0xf5d04a, seed: 60, sell: 48, en: 'Corn', vi: 'Bắp', emoji: '🌽' },
  watermelon: { seasons: ['summer'], days: 9, kind: 'melon', leaf: 0x4f9a3f, fruit: 0x3f8f3c, seed: 80, sell: 230, en: 'Watermelon', vi: 'Dưa Hấu', emoji: '🍉' },
  pumpkin: { seasons: ['fall'], days: 8, kind: 'melon', leaf: 0x5a8f3a, fruit: 0xf0902a, seed: 90, sell: 270, en: 'Pumpkin', vi: 'Bí Đỏ', emoji: '🎃' },
  sweetpotato: { seasons: ['fall'], days: 4, kind: 'root', leaf: 0x6b9e3e, fruit: 0xb4566e, seed: 30, sell: 72, en: 'Sweet Potato', vi: 'Khoai Lang', emoji: '🍠' },
  chili: { seasons: ['summer', 'fall'], days: 5, regrow: 2, kind: 'bush', leaf: 0x3d8a38, fruit: 0xd8281f, seed: 40, sell: 26, en: 'Chili', vi: 'Ớt', emoji: '🌶️' },
  cabbage: { seasons: ['winter'], days: 5, kind: 'leafy', leaf: 0x9fd08a, fruit: 0xdff0c8, seed: 35, sell: 92, en: 'Winter Cabbage', vi: 'Bắp Cải', emoji: '🥬' },
  garlic: { seasons: ['winter', 'spring'], days: 4, kind: 'root', leaf: 0x8ac46a, fruit: 0xf4efe2, seed: 25, sell: 62, en: 'Garlic', vi: 'Tỏi', emoji: '🧄' }
};

// ---------------------------------------------------------------- fish
// where: pond | river | sea; time: day | night | any; w = how common
export const FISH = {
  carp: { where: ['pond', 'river'], time: 'any', w: 10, sell: 40, en: 'Carp', vi: 'Cá Chép', emoji: '🐟' },
  goldfish: { where: ['pond'], time: 'day', w: 4, sell: 120, en: 'Goldfish', vi: 'Cá Vàng', emoji: '🐠' },
  koi: { where: ['pond'], time: 'any', w: 1, sell: 900, en: 'Lotus Koi', vi: 'Cá Koi Sen', emoji: '🎏' },
  catfish: { where: ['pond', 'river'], time: 'night', w: 5, sell: 160, en: 'Catfish', vi: 'Cá Trê', emoji: '🐟' },
  tilapia: { where: ['river'], time: 'any', w: 9, sell: 55, en: 'Tilapia', vi: 'Cá Rô Phi', emoji: '🐟' },
  snakehead: { where: ['river'], time: 'day', w: 4, sell: 180, seasons: ['summer', 'fall'], en: 'Snakehead', vi: 'Cá Lóc', emoji: '🐟' },
  eel: { where: ['river'], time: 'night', w: 3, sell: 260, en: 'Eel', vi: 'Lươn', emoji: '🐍' },
  shrimp: { where: ['river', 'pond'], time: 'any', w: 5, sell: 70, en: 'River Shrimp', vi: 'Tôm Sông', emoji: '🦐' },
  anchovy: { where: ['sea'], time: 'any', w: 10, sell: 35, en: 'Anchovy', vi: 'Cá Cơm', emoji: '🐟' },
  mackerel: { where: ['sea'], time: 'day', w: 7, sell: 90, en: 'Mackerel', vi: 'Cá Thu', emoji: '🐟' },
  squid: { where: ['sea'], time: 'night', w: 5, sell: 150, en: 'Squid', vi: 'Mực', emoji: '🦑' },
  crab: { where: ['sea'], time: 'any', w: 5, sell: 110, en: 'Crab', vi: 'Cua', emoji: '🦀' },
  puffer: { where: ['sea'], time: 'day', w: 2, sell: 300, seasons: ['summer'], en: 'Pufferfish', vi: 'Cá Nóc', emoji: '🐡' },
  tuna: { where: ['sea'], time: 'any', w: 1, sell: 1200, en: 'Bluefin Tuna', vi: 'Cá Ngừ', emoji: '🐟' },
  octopus: { where: ['sea'], time: 'night', w: 2, sell: 420, seasons: ['fall', 'winter'], en: 'Octopus', vi: 'Bạch Tuộc', emoji: '🐙' }
};

// ---------------------------------------------------------------- bugs
// fly: flutter | hover | hop; near: water | flowers | any
export const BUGS = {
  butterfly: { seasons: ['spring', 'summer'], time: 'day', fly: 'flutter', near: 'any', w: 10, color: 0xf6d34a, wing: 0xf6d34a, sell: 60, en: 'Yellow Butterfly', vi: 'Bướm Vàng', emoji: '🦋' },
  bluemorpho: { seasons: ['summer'], time: 'day', fly: 'flutter', near: 'any', w: 2, color: 0x2a7de1, wing: 0x3a9cf5, sell: 420, en: 'Blue Morpho', vi: 'Bướm Xanh', emoji: '🦋' },
  bee: { seasons: ['spring', 'summer'], time: 'day', fly: 'hover', near: 'flowers', w: 6, color: 0xf2c230, wing: 0xffffff, sell: 90, en: 'Honeybee', vi: 'Ong Mật', emoji: '🐝' },
  ladybug: { seasons: ['spring', 'fall'], time: 'day', fly: 'hover', near: 'flowers', w: 6, color: 0xd8312a, wing: 0xd8312a, sell: 80, en: 'Ladybug', vi: 'Bọ Rùa', emoji: '🐞' },
  dragonfly: { seasons: ['summer', 'fall'], time: 'day', fly: 'hover', near: 'water', w: 8, color: 0x2f9fd0, wing: 0xdff4ff, sell: 110, en: 'Dragonfly', vi: 'Chuồn Chuồn', emoji: '🪰' },
  firefly: { seasons: ['summer'], time: 'night', fly: 'hover', near: 'water', w: 10, color: 0xfff27a, wing: 0xfff9c8, glow: true, sell: 140, en: 'Firefly', vi: 'Đom Đóm', emoji: '✨' },
  cricket: { seasons: ['fall'], time: 'any', fly: 'hop', near: 'any', w: 9, color: 0x6a5a2a, wing: 0x6a5a2a, sell: 70, en: 'Cricket', vi: 'Dế', emoji: '🦗' },
  grasshopper: { seasons: ['summer'], time: 'day', fly: 'hop', near: 'any', w: 7, color: 0x6fbf3a, wing: 0x6fbf3a, sell: 75, en: 'Grasshopper', vi: 'Châu Chấu', emoji: '🦗' },
  moth: { seasons: ['spring', 'summer', 'fall', 'winter'], time: 'night', fly: 'flutter', near: 'any', w: 6, color: 0xcbb89a, wing: 0xe6dcc6, sell: 55, en: 'Moth', vi: 'Bướm Đêm', emoji: '🦋' },
  snowbeetle: { seasons: ['winter'], time: 'day', fly: 'hop', near: 'any', w: 6, color: 0x7b8fa8, wing: 0x7b8fa8, sell: 160, en: 'Snow Beetle', vi: 'Bọ Tuyết', emoji: '🪲' },
  stagbeetle: { seasons: ['summer'], time: 'night', fly: 'hop', near: 'any', w: 2, color: 0x3a2a1a, wing: 0x3a2a1a, sell: 650, en: 'Stag Beetle', vi: 'Kẹp Kìm', emoji: '🪲' }
};

// ---------------------------------------------------------------- other items
export const ITEMS = {
  wood: { cat: 'material', sell: 4, en: 'Wood', vi: 'Gỗ', emoji: '🪵' },
  stone: { cat: 'material', sell: 4, en: 'Stone', vi: 'Đá', emoji: '🪨' },
  copper: { cat: 'material', sell: 30, en: 'Copper Ore', vi: 'Quặng Đồng', emoji: '🟠' },
  amethyst: { cat: 'material', sell: 250, en: 'Amethyst', vi: 'Thạch Anh Tím', emoji: '💎' },
  clay: { cat: 'material', sell: 10, en: 'Clay', vi: 'Đất Sét', emoji: '🟤' },
  orange: { cat: 'food', sell: 60, energy: 15, en: 'Orange', vi: 'Cam', emoji: '🍊' },
  mango: { cat: 'food', sell: 75, energy: 18, en: 'Mango', vi: 'Xoài', emoji: '🥭' },
  shell: { cat: 'forage', sell: 25, en: 'Seashell', vi: 'Vỏ Sò', emoji: '🐚' },
  coral: { cat: 'forage', sell: 160, en: 'Coral', vi: 'San Hô', emoji: '🪸' },
  starfish: { cat: 'forage', sell: 80, en: 'Starfish', vi: 'Sao Biển', emoji: '⭐' },
  daisy: { cat: 'forage', sell: 30, seasons: ['spring', 'summer'], en: 'Wild Daisy', vi: 'Cúc Dại', emoji: '🌼' },
  lotus: { cat: 'forage', sell: 120, seasons: ['summer'], en: 'Lotus Flower', vi: 'Hoa Sen', emoji: '🪷' },
  apricot: { cat: 'forage', sell: 90, seasons: ['spring'], en: 'Apricot Blossom', vi: 'Hoa Mai', emoji: '🌼' },
  mushroom: { cat: 'forage', sell: 65, seasons: ['fall', 'spring'], en: 'Wild Mushroom', vi: 'Nấm Rừng', emoji: '🍄' },
  chestnut: { cat: 'forage', sell: 45, seasons: ['fall'], en: 'Chestnut', vi: 'Hạt Dẻ', emoji: '🌰' },
  berries: { cat: 'forage', sell: 30, energy: 8, seasons: ['summer'], en: 'Wild Berries', vi: 'Quả Mọng', emoji: '🫐' },
  holly: { cat: 'forage', sell: 70, seasons: ['winter'], en: 'Holly', vi: 'Cây Nhựa Ruồi', emoji: '🌿' },
  pinecone: { cat: 'forage', sell: 40, seasons: ['winter', 'fall'], en: 'Pinecone', vi: 'Quả Thông', emoji: '🌲' },
  bottle: { cat: 'special', sell: 0, en: 'Message in a Bottle', vi: 'Thư Trong Chai', emoji: '🍾' },
  pho: { cat: 'food', sell: 40, energy: 70, price: 120, en: 'Phở', vi: 'Phở', emoji: '🍜' },
  banhmi: { cat: 'food', sell: 20, energy: 40, price: 60, en: 'Bánh Mì', vi: 'Bánh Mì', emoji: '🥖' },
  coffee: { cat: 'food', sell: 15, energy: 25, price: 40, speed: true, en: 'Iced Milk Coffee', vi: 'Cà Phê Sữa Đá', emoji: '🧋' },
  mooncake: { cat: 'food', sell: 80, energy: 30, en: 'Mooncake', vi: 'Bánh Trung Thu', emoji: '🥮' },
  che: { cat: 'food', sell: 30, energy: 30, price: 70, en: 'Sweet Bean Chè', vi: 'Chè Đậu', emoji: '🍧' },
  luxi: { cat: 'special', sell: 0, en: 'Red Envelope', vi: 'Lì Xì', emoji: '🧧' }
};

// ---------------------------------------------------------------- decor
// Placed outdoors on the 1x1 grid. pts = how much it lifts the village rating.
export const DECOR = {
  fence: { pts: 1, en: 'Wood Fence', vi: 'Hàng Rào Gỗ', emoji: '🪵', recipe: { wood: 2 } },
  path: { pts: 1, en: 'Stone Path', vi: 'Lối Đá', emoji: '🔲', recipe: { stone: 2 }, flat: true },
  sprinkler: { pts: 1, en: 'Sprinkler', vi: 'Vòi Tưới', emoji: '⛲', recipe: { stone: 4, copper: 2 }, farm: true },
  lamp: { pts: 3, en: 'Garden Lamp', vi: 'Đèn Vườn', emoji: '🏮', recipe: { wood: 3, copper: 1 } },
  bench: { pts: 3, en: 'Wooden Bench', vi: 'Ghế Gỗ', emoji: '🪑', recipe: { wood: 8 } },
  planter: { pts: 2, en: 'Flower Planter', vi: 'Chậu Hoa', emoji: '🌷', recipe: { clay: 3, daisy: 1 } },
  birdhouse: { pts: 2, en: 'Birdhouse', vi: 'Nhà Chim', emoji: '🐦', recipe: { wood: 5 } },
  scarecrow: { pts: 2, en: 'Scarecrow', vi: 'Bù Nhìn', emoji: '🎎', recipe: { wood: 4, corn: 1 } },
  redlantern: { pts: 4, price: 320, en: 'Red Silk Lantern', vi: 'Đèn Lồng Đỏ', emoji: '🏮' },
  parasol: { pts: 4, price: 480, en: 'Beach Parasol', vi: 'Dù Biển', emoji: '⛱️' },
  mailbox: { pts: 2, price: 380, en: 'Cute Mailbox', vi: 'Hộp Thư Xinh', emoji: '📮' },
  windchime: { pts: 3, price: 350, en: 'Wind Chime', vi: 'Chuông Gió', emoji: '🎐' },
  bonsai: { pts: 6, price: 900, en: 'Bonsai Pine', vi: 'Cây Bonsai', emoji: '🪴' },
  picnic: { pts: 6, price: 850, en: 'Picnic Set', vi: 'Bộ Dã Ngoại', emoji: '🧺' },
  hammock: { pts: 8, price: 1200, en: 'Hammock', vi: 'Võng', emoji: '🏝️' },
  swing: { pts: 10, price: 1600, en: 'Tree Swing', vi: 'Xích Đu', emoji: '🎠' },
  telescope: { pts: 10, price: 2400, en: 'Telescope', vi: 'Kính Thiên Văn', emoji: '🔭' },
  fountain: { pts: 18, price: 3200, en: 'Stone Fountain', vi: 'Đài Phun Nước', emoji: '⛲' },
  gazebo: { pts: 25, price: 6000, en: 'Garden Gazebo', vi: 'Chòi Vườn', emoji: '🛖' },
  koistatue: { pts: 14, price: 2800, en: 'Koi Statue', vi: 'Tượng Cá Chép', emoji: '🎏' },
  snowman: { pts: 5, en: 'Snowman', vi: 'Người Tuyết', emoji: '⛄', recipe: { stone: 2, wood: 1 }, seasons: ['winter'] }
};
// Furniture for inside the house (indoor: true). req = cozy score needed before it shows up in the catalog.
Object.assign(DECOR, {
  bed: { pts: 4, price: 600, indoor: true, req: 0, size: 0.6, en: 'Cozy Bed', vi: 'Giường Êm', emoji: '🛏️' },
  rug: { pts: 2, price: 250, indoor: true, req: 0, flat: true, en: 'Round Rug', vi: 'Thảm Tròn', emoji: '🟠' },
  table: { pts: 2, price: 300, indoor: true, req: 0, en: 'Little Table', vi: 'Bàn Nhỏ', emoji: '🪵' },
  chair: { pts: 1, price: 180, indoor: true, req: 0, en: 'Wooden Chair', vi: 'Ghế Gỗ', emoji: '🪑' },
  floorlamp: { pts: 2, price: 260, indoor: true, req: 0, en: 'Floor Lamp', vi: 'Đèn Cây', emoji: '💡' },
  plant: { pts: 2, price: 220, indoor: true, req: 0, en: 'Potted Monstera', vi: 'Chậu Trầu Bà', emoji: '🪴' },
  bookshelf: { pts: 4, price: 700, indoor: true, req: 8, size: 0.5, en: 'Bookshelf', vi: 'Kệ Sách', emoji: '📚' },
  sofa: { pts: 5, price: 1100, indoor: true, req: 10, size: 0.6, en: 'Comfy Sofa', vi: 'Ghế Sofa', emoji: '🛋️' },
  kitchen: { pts: 6, price: 1500, indoor: true, req: 12, size: 0.55, en: 'Kitchen Counter', vi: 'Bếp Nấu', emoji: '🍳' },
  fridge: { pts: 4, price: 1200, indoor: true, req: 14, size: 0.5, en: 'Retro Fridge', vi: 'Tủ Lạnh', emoji: '🧊' },
  wardrobe: { pts: 4, price: 950, indoor: true, req: 16, size: 0.55, en: 'Wardrobe', vi: 'Tủ Quần Áo', emoji: '🚪' },
  desk: { pts: 4, price: 800, indoor: true, req: 18, en: 'Writing Desk', vi: 'Bàn Làm Việc', emoji: '🖋️' },
  armchair: { pts: 4, price: 850, indoor: true, req: 20, en: 'Armchair', vi: 'Ghế Bành', emoji: '💺' },
  tv: { pts: 5, price: 1400, indoor: true, req: 25, en: 'Little TV', vi: 'Ti Vi Nhỏ', emoji: '📺' },
  record: { pts: 6, price: 1800, indoor: true, req: 30, en: 'Record Player', vi: 'Máy Hát Đĩa', emoji: '🎶' },
  aquarium: { pts: 10, price: 3500, indoor: true, req: 40, en: 'Aquarium', vi: 'Bể Cá', emoji: '🐠' },
  piano: { pts: 14, price: 6000, indoor: true, req: 55, size: 0.6, en: 'Upright Piano', vi: 'Đàn Piano', emoji: '🎹' },
  fireplace: { pts: 16, price: 8000, indoor: true, req: 70, size: 0.6, en: 'Fireplace', vi: 'Lò Sưởi', emoji: '🔥' }
});
// Wallpaper, floors and roof paint for the house
export const HOME_STYLE = {
  wall: [
    { id: 'cream', color: 0xf6ecd6, price: 0, en: 'Cream', vi: 'Kem' },
    { id: 'mint', color: 0xd6efe0, price: 400, en: 'Mint', vi: 'Xanh Bạc Hà' },
    { id: 'peach', color: 0xf8d8c4, price: 400, en: 'Peach', vi: 'Đào' },
    { id: 'sky', color: 0xd4e6f4, price: 400, en: 'Sky Blue', vi: 'Xanh Trời' },
    { id: 'lilac', color: 0xe4d8f0, price: 600, en: 'Lilac', vi: 'Tím Nhạt' },
    { id: 'butter', color: 0xfbefb0, price: 600, en: 'Butter', vi: 'Vàng Bơ' },
    { id: 'sage', color: 0xc8d8b8, price: 800, en: 'Sage', vi: 'Xanh Xám' }
  ],
  floor: [
    { id: 'oak', a: 0xc9a06a, b: 0xb88c58, kind: 'planks', price: 0, en: 'Oak Planks', vi: 'Sàn Gỗ Sồi' },
    { id: 'walnut', a: 0x8a5a3a, b: 0x7a4a2e, kind: 'planks', price: 600, en: 'Walnut Planks', vi: 'Sàn Gỗ Óc Chó' },
    { id: 'tiles', a: 0xf2ece0, b: 0xc8b8a0, kind: 'checker', price: 700, en: 'Cream Tiles', vi: 'Gạch Kem' },
    { id: 'terracotta', a: 0xd8845a, b: 0xc4704a, kind: 'checker', price: 800, en: 'Terracotta', vi: 'Gạch Nung' },
    { id: 'tatami', a: 0xd8d098, b: 0xc4bc84, kind: 'planks', price: 900, en: 'Woven Mat', vi: 'Chiếu Cói' },
    { id: 'mosaic', a: 0x6ab0c8, b: 0xf2ece0, kind: 'checker', price: 1200, en: 'Blue Mosaic', vi: 'Gạch Bông Xanh' }
  ],
  roof: [
    { id: 'red', color: 0xc95b45, price: 0, en: 'Brick Red', vi: 'Đỏ Gạch' },
    { id: 'blue', color: 0x4f7fa8, price: 900, en: 'Ocean Blue', vi: 'Xanh Biển' },
    { id: 'green', color: 0x5a8a4a, price: 900, en: 'Moss Green', vi: 'Xanh Rêu' },
    { id: 'plum', color: 0x8a4a6a, price: 1200, en: 'Plum', vi: 'Mận Chín' },
    { id: 'gold', color: 0xd89a3a, price: 1500, en: 'Honey', vi: 'Mật Ong' }
  ],
  outside: [
    { id: 'cream', color: 0xf4e6c8, price: 0, en: 'Cream', vi: 'Kem' },
    { id: 'white', color: 0xfaf6ee, price: 700, en: 'White', vi: 'Trắng' },
    { id: 'pink', color: 0xf4d0d0, price: 700, en: 'Rose', vi: 'Hồng' },
    { id: 'yellow', color: 0xf6e0a0, price: 700, en: 'Sunny', vi: 'Vàng Nắng' },
    { id: 'blue', color: 0xcfe0ee, price: 700, en: 'Powder Blue', vi: 'Xanh Phấn' }
  ]
};
export const SHOP_DECOR = ['redlantern', 'parasol', 'mailbox', 'windchime', 'bonsai', 'picnic', 'hammock', 'swing', 'telescope', 'fountain', 'gazebo', 'koistatue'];

// Endless goals sold at the shop. cost(level) grows every time.
export const UPGRADES = {
  house: { max: 5, en: 'Expand House', vi: 'Nâng Cấp Nhà', emoji: '🏡', cost: (l) => ({ coins: [3000, 9000, 22000, 50000, 110000][l], wood: [40, 80, 150, 250, 400][l], stone: [0, 40, 100, 200, 350][l] }) },
  farm: { max: 5, en: 'Bigger Farm', vi: 'Mở Rộng Ruộng', emoji: '🌾', cost: (l) => ({ coins: [1500, 4000, 9000, 18000, 36000][l], wood: [10, 20, 40, 60, 90][l] }) },
  can: { max: 3, en: 'Watering Can', vi: 'Bình Tưới', emoji: '🚿', cost: (l) => ({ coins: [1200, 5000, 15000][l], copper: [5, 15, 30][l] }) },
  axe: { max: 3, en: 'Sharper Axe', vi: 'Rìu Bén Hơn', emoji: '🪓', cost: (l) => ({ coins: [900, 4000, 12000][l], copper: [5, 12, 25][l] }) },
  pick: { max: 3, en: 'Stronger Pickaxe', vi: 'Cuốc Chim Mạnh Hơn', emoji: '⛏️', cost: (l) => ({ coins: [900, 4000, 12000][l], copper: [5, 12, 25][l] }) },
  rod: { max: 3, en: 'Better Rod', vi: 'Cần Câu Xịn', emoji: '🎣', cost: (l) => ({ coins: [800, 3500, 10000][l], wood: [10, 20, 30][l] }) }
};

// ---------------------------------------------------------------- villagers
// All original characters. look -> makeChibi guest options.
export const VILLAGERS = {
  batu: {
    name: 'Bà Tư', role: { en: 'Shopkeeper', vi: 'Chủ tiệm tạp hóa' }, starter: true,
    look: { dress: true, outfit: 'aodai', top: 0x8a3a5a, bottom: 0xf2e8d8, hair: 0x9a9a9a, hairStyle: 'bun', glasses: true },
    loves: ['lotus', 'apricot', 'mooncake', 'koi'], likes: ['bokchoy', 'cabbage', 'che', 'orange', 'daisy'], hates: ['stone'],
    lines: {
      en: ['Business is slow, dear, but the tea is hot.', 'When I was young this whole island was one big lotus field.', 'Try selling crops in season, the city buyers pay more!', 'You remind me of my grandchild. Always busy!', 'Hmph, the wind smells like rain.'],
      vi: ['Buôn bán chậm, cháu à, nhưng trà thì vẫn nóng.', 'Hồi bà còn trẻ, cả hòn đảo này là một cánh đồng sen.', 'Trồng rau đúng mùa mà bán, khách trên phố trả cao lắm!', 'Cháu làm bà nhớ đứa cháu nội. Lúc nào cũng bận rộn!', 'Hừm, gió có mùi mưa rồi.']
    }
  },
  chuba: {
    name: 'Chú Ba', role: { en: 'Fisherman', vi: 'Ngư dân' }, starter: true,
    look: { outfit: 'shirt', top: 0x3a6f9a, bottom: 0x4a4038, hair: 0x2a1d15, hairStyle: 'crop' },
    loves: ['tuna', 'octopus', 'coffee', 'pho'], likes: ['anchovy', 'mackerel', 'squid', 'banhmi', 'chili'], hates: ['daisy'],
    lines: {
      en: ['Patience, kid. The fish come when you stop wanting them.', 'Night time, the squid come up to the dock. Bring a lantern.', 'They say a lotus koi lives in the pond. I\'ve seen it once.', 'Nothing beats a cà phê sữa đá at sunrise.', 'The sea was rough last night. Good shells on the beach today, I bet.'],
      vi: ['Kiên nhẫn đi nhóc. Cá đến khi mình thôi mong nó.', 'Ban đêm mực nổi lên gần bến. Nhớ mang đèn.', 'Người ta đồn có con cá koi sen trong ao. Chú thấy một lần rồi.', 'Không gì bằng ly cà phê sữa đá lúc bình minh.', 'Đêm qua biển động. Chắc hôm nay bãi biển nhiều vỏ sò lắm.']
    }
  },
  linh: {
    name: 'Linh', role: { en: 'Painter', vi: 'Họa sĩ' }, starter: true,
    look: { dress: true, outfit: 'dress', top: 0xe39a6a, hair: 0x4a3020, hairStyle: 'bob', accent: 0x3a7a8a },
    loves: ['bluemorpho', 'amethyst', 'coral', 'lotus'], likes: ['strawberry', 'butterfly', 'shell', 'che', 'apricot'], hates: ['garlic', 'eel'],
    lines: {
      en: ['The light at 5 pm here is pure gold. I could paint it forever.', 'Have you seen a blue butterfly? I need that exact colour.', 'I\'m painting every house in the village. Yours is next!', 'Fall is my favourite. Everything turns into warm paint.', 'Sometimes I just sit by the pond and forget to paint.'],
      vi: ['Ánh nắng 5 giờ chiều ở đây vàng như mật. Mình vẽ hoài không chán.', 'Bạn có thấy con bướm xanh nào không? Mình cần đúng màu đó.', 'Mình đang vẽ từng ngôi nhà trong làng. Tới nhà bạn đó!', 'Mình thích mùa thu nhất. Mọi thứ thành màu sơn ấm áp.', 'Có hôm mình ngồi bên ao rồi quên luôn việc vẽ.']
    }
  },
  bao: {
    name: 'Bảo', role: { en: 'Bug Kid', vi: 'Cậu bé mê côn trùng' }, starter: true,
    look: { outfit: 'shirt', top: 0xf2c94a, bottom: 0x3a6f4a, hair: 0x1f1a17, hairStyle: 'short' },
    loves: ['stagbeetle', 'firefly', 'watermelon', 'mango'], likes: ['cricket', 'ladybug', 'grasshopper', 'orange', 'berries'], hates: ['cabbage', 'bokchoy'],
    lines: {
      en: ['Did you know crickets hear with their knees?!', 'Stag beetles only come out at night in summer. They\'re SO cool.', 'If you walk too fast the bugs run away. Sneak!', 'Mom says I can\'t keep the dragonflies in my room anymore.', 'I\'m gonna be a scientist. Or a fisherman. Or both!'],
      vi: ['Bạn biết không, dế nghe bằng đầu gối đó!', 'Kẹp kìm chỉ ra ban đêm vào mùa hè thôi. Ngầu cực!', 'Đi nhanh quá là bọ bay mất. Phải rón rén!', 'Mẹ nói không được nuôi chuồn chuồn trong phòng nữa.', 'Lớn lên em làm nhà khoa học. Hoặc ngư dân. Hoặc cả hai!']
    }
  },
  mai: {
    name: 'Cô Mai', role: { en: 'Café Owner', vi: 'Chủ quán cà phê' }, starter: true,
    look: { dress: true, outfit: 'dress', top: 0x6a9a5a, hair: 0x2a1c16, hairStyle: 'ponytail', accent: 0xf2e8d8 },
    loves: ['strawberry', 'pumpkin', 'mooncake', 'goldfish'], likes: ['corn', 'sweetpotato', 'tomato', 'orange', 'carrot'], hates: ['catfish'],
    lines: {
      en: ['Phở\'s on the stove from 7. Come hungry!', 'Your vegetables make my bánh mì taste better, you know.', 'I\'m trying a pumpkin chè this fall. Bring me the big ones!', 'Rainy days are the busiest. Everyone wants soup.', 'Sit, sit. You work too hard.'],
      vi: ['Phở có từ 7 giờ sáng. Nhớ đến lúc đói nha!', 'Rau của con làm bánh mì của cô ngon hơn đó.', 'Mùa thu này cô thử nấu chè bí đỏ. Mang trái to cho cô nha!', 'Ngày mưa là đông khách nhất. Ai cũng muốn ăn nước lèo.', 'Ngồi đi, ngồi đi. Con làm việc nhiều quá.']
    }
  },
  ongnam: {
    name: 'Ông Năm', role: { en: 'Old Gardener', vi: 'Ông làm vườn' }, unlock: 12,
    look: { outfit: 'suspenders', top: 0xe8e0c8, bottom: 0x5a4a3a, hair: 0xdedede, hairStyle: 'crop', glasses: true, accent: 0x6a4a2a },
    loves: ['bonsai', 'garlic', 'pinecone', 'amethyst'], likes: ['carrot', 'cabbage', 'mushroom', 'chestnut', 'holly'], hates: ['squid'],
    lines: {
      en: ['A farm is a letter you write to next season.', 'Water in the morning. The plants drink before the sun does.', 'I moved here because I heard the soil sings. It does.', 'Mushrooms like the shade under the big trees after rain.', 'Slow down, child. Tomatoes don\'t grow faster when you stare.'],
      vi: ['Một mảnh vườn là lá thư mình gửi cho mùa sau.', 'Tưới buổi sáng. Cây uống nước trước khi mặt trời uống.', 'Ông dọn về đây vì nghe nói đất ở đây biết hát. Đúng thật.', 'Nấm thích bóng râm dưới mấy cây to sau cơn mưa.', 'Thong thả thôi con. Cà chua không lớn nhanh hơn khi mình nhìn nó đâu.']
    }
  },
  vy: {
    name: 'Vy', role: { en: 'Musician', vi: 'Nhạc sĩ' }, unlock: 30,
    look: { dress: true, outfit: 'gown', top: 0x5a4a8a, hair: 0x6b4423, hairStyle: 'long', accent: 0xf2c94a },
    loves: ['windchime', 'koi', 'firefly', 'che'], likes: ['shell', 'starfish', 'moth', 'strawberry', 'coffee'], hates: ['stone', 'wood'],
    lines: {
      en: ['Listen. The waves here are in 3/4 time.', 'I\'m writing a song about this village. It needs a bridge... and a chorus.', 'Fireflies are just tiny stage lights.', 'The rain on the café roof is the best drummer I know.', 'I left the city for the quiet. Now I can hear everything.'],
      vi: ['Nghe nè. Sóng biển ở đây đánh nhịp ba.', 'Mình đang viết một bài hát về ngôi làng. Còn thiếu đoạn điệp khúc.', 'Đom đóm là mấy cây đèn sân khấu tí hon.', 'Mưa trên mái quán cà phê là tay trống hay nhất mình biết.', 'Mình bỏ phố về đây tìm yên tĩnh. Giờ mình nghe được mọi thứ.']
    }
  },
  khoa: {
    name: 'Khoa', role: { en: 'Carpenter', vi: 'Thợ mộc' }, unlock: 60,
    look: { outfit: 'shirt', top: 0xa0522d, bottom: 0x3a3a44, hair: 0x3b2a20, hairStyle: 'quiff' },
    loves: ['gazebo', 'copper', 'pho', 'watermelon'], likes: ['wood', 'stone', 'corn', 'banhmi', 'mackerel'], hates: ['moth'],
    lines: {
      en: ['Good wood has a smell. Like a promise.', 'Measure twice, cut once. Then have lunch.', 'I could build you a gazebo. If you find me the copper.', 'This village is growing. I love the sound of hammers.', 'Every bench I build, someone sits on and tells a story.'],
      vi: ['Gỗ tốt có mùi riêng. Như một lời hứa.', 'Đo hai lần, cắt một lần. Rồi đi ăn trưa.', 'Anh làm cho em cái chòi vườn được. Nếu em tìm đủ đồng.', 'Làng mình đang lớn dần. Anh thích nghe tiếng búa.', 'Mỗi cái ghế anh đóng, lại có người ngồi lên kể chuyện.']
    }
  }
};

// Partner lines (the other half of the couple lives with you)
export const PARTNER_LINES = {
  en: ['Good morning, sleepyhead. I made coffee.', 'The strawberries are looking so cute today!', 'Let\'s watch the sunset on the beach later?', 'I put a flower on your pillow. Don\'t squish it.', 'You\'re covered in dirt. I love it.', 'Want to go fishing together tonight?', 'Every day here feels like our honeymoon.', 'I talked to the ducks again. They agree with me.'],
  vi: ['Chào buổi sáng, đồ ngủ nướng. Em pha cà phê rồi nè.', 'Hôm nay mấy cây dâu dễ thương ghê!', 'Lát mình ra biển ngắm hoàng hôn nha?', 'Em để một bông hoa trên gối. Đừng đè lên nha.', 'Người lấm lem đất hết rồi. Mà thương ghê.', 'Tối nay đi câu cá chung không?', 'Ngày nào ở đây cũng như tuần trăng mật.', 'Em lại nói chuyện với mấy con vịt. Tụi nó đồng ý với em.']
};

export const SEASON_LINES = {
  spring: { en: ['Smell that? Apricot blossoms. Spring is here!', 'Everything is so green, I want to plant everything.'], vi: ['Ngửi thấy không? Hoa mai đó. Xuân về rồi!', 'Mọi thứ xanh mướt, muốn trồng hết luôn.'] },
  summer: { en: ['Hot hot hot! Stay in the shade.', 'The lotus in the pond are blooming. So pretty.'], vi: ['Nóng quá trời! Đứng trong bóng mát đi.', 'Sen trong ao nở rồi. Đẹp ghê.'] },
  fall: { en: ['The leaves are turning. My favourite time.', 'Mid-Autumn is coming. I can already taste the mooncakes.'], vi: ['Lá đang đổi màu. Thời gian mình thích nhất.', 'Sắp Trung Thu rồi. Nghĩ tới bánh trung thu là thèm.'] },
  winter: { en: ['Brr! Hold a warm cup and come in.', 'Snow on the rooftops makes the village look like a postcard.'], vi: ['Lạnh quá! Cầm ly gì nóng rồi vô đây.', 'Tuyết trên mái nhà làm làng mình như tấm bưu thiếp.'] }
};
export const RAIN_LINES = { en: ['Rain again! At least you don\'t have to water.', 'I love the sound of rain on the leaves.'], vi: ['Lại mưa! Ít ra hôm nay khỏi tưới cây.', 'Mình thích tiếng mưa rơi trên lá.'] };

// Festivals (season index, day)
export const FESTIVALS = [
  { season: 0, day: 1, id: 'tet', en: 'Tết · Lunar New Year', vi: 'Tết Nguyên Đán', emoji: '🧧' },
  { season: 1, day: 10, id: 'fireworks', en: 'Summer Fireworks by the Sea', vi: 'Pháo Hoa Mùa Hạ', emoji: '🎆' },
  { season: 2, day: 8, id: 'midautumn', en: 'Mid-Autumn Lantern Festival', vi: 'Tết Trung Thu', emoji: '🏮' },
  { season: 3, day: 12, id: 'winterlights', en: 'Winter Lights', vi: 'Đêm Hội Ánh Sáng', emoji: '🎄' }
];

// UI strings
export const UI = {
  title: { en: 'Little Lotus Village', vi: 'Làng Sen Nhỏ' },
  tagline: { en: 'A cozy little home and garden that never ends.', vi: 'Một căn nhà nhỏ ấm cúng và khu vườn không bao giờ kết thúc.' },
  playAs: { en: 'Who are you?', vi: 'Bạn là ai?' },
  continue: { en: 'Continue', vi: 'Chơi tiếp' },
  newGame: { en: 'New life', vi: 'Bắt đầu mới' },
  day: { en: 'Day', vi: 'Ngày' },
  year: { en: 'Year', vi: 'Năm' },
  bag: { en: 'Bag', vi: 'Túi đồ' },
  journal: { en: 'Journal', vi: 'Sổ tay' },
  shop: { en: 'General Store', vi: 'Tiệm Tạp Hóa' },
  cafe: { en: "Mai's Café", vi: 'Quán Cô Mai' },
  craft: { en: 'Workbench', vi: 'Bàn Thợ' },
  sell: { en: 'Shipping Box', vi: 'Thùng Bán Hàng' },
  board: { en: 'Village Board', vi: 'Bảng Tin Làng' },
  buy: { en: 'Buy', vi: 'Mua' },
  sellTab: { en: 'Sell', vi: 'Bán' },
  upgrades: { en: 'Upgrades', vi: 'Nâng cấp' },
  closed: { en: 'Closed. Open 8:00 to 20:00.', vi: 'Đóng cửa. Mở từ 8:00 đến 20:00.' },
  cafeClosed: { en: 'Closed. Open 7:00 to 22:00.', vi: 'Đóng cửa. Mở từ 7:00 đến 22:00.' },
  sleep: { en: 'Go to sleep?', vi: 'Đi ngủ nhé?' },
  sleepYes: { en: 'Sleep', vi: 'Ngủ' },
  notYet: { en: 'Not yet', vi: 'Chưa' },
  tired: { en: 'Too tired… eat something or sleep.', vi: 'Mệt quá… ăn gì đó hoặc đi ngủ.' },
  noMoney: { en: 'Not enough coins.', vi: 'Không đủ tiền.' },
  need: { en: 'Need', vi: 'Cần' },
  make: { en: 'Make', vi: 'Làm' },
  eat: { en: 'Eat', vi: 'Ăn' },
  place: { en: 'Place', vi: 'Đặt' },
  sellAll: { en: 'Sell', vi: 'Bán' },
  empty: { en: 'Nothing here yet.', vi: 'Chưa có gì.' },
  chat: { en: 'Chat', vi: 'Trò chuyện' },
  gift: { en: 'Give a gift', vi: 'Tặng quà' },
  deliver: { en: 'Deliver', vi: 'Giao đồ' },
  bye: { en: 'Bye!', vi: 'Tạm biệt!' },
  close: { en: 'Close', vi: 'Đóng' },
  pickGift: { en: 'Pick a gift', vi: 'Chọn quà' },
  wants: { en: 'Could you bring me', vi: 'Bạn mang giúp mình' },
  reward: { en: 'Reward', vi: 'Thưởng' },
  noRequests: { en: 'No requests today. Everyone is happy!', vi: 'Hôm nay không ai nhờ gì. Mọi người đều vui!' },
  fish: { en: 'Fish', vi: 'Cá' },
  bugs: { en: 'Bugs', vi: 'Côn trùng' },
  crops: { en: 'Crops', vi: 'Nông sản' },
  forage: { en: 'Finds', vi: 'Đồ nhặt' },
  friends: { en: 'Friends', vi: 'Bạn bè' },
  rating: { en: 'Village rating', vi: 'Điểm làng' },
  moveIn: { en: 'moved into the village!', vi: 'đã dọn về làng!' },
  nextResident: { en: 'Next neighbour moves in at', vi: 'Hàng xóm mới dọn về khi đạt' },
  passOut: { en: 'You fell asleep outside… someone carried you home.', vi: 'Bạn ngủ quên ngoài trời… có người đã đưa bạn về nhà.' },
  letter: { en: 'A letter from', vi: 'Thư của' },
  saved: { en: 'Saved', vi: 'Đã lưu' },
  sound: { en: 'Sound', vi: 'Âm thanh' },
  language: { en: 'Language', vi: 'Ngôn ngữ' },
  resetConfirm: { en: 'Start a brand new life? Your village will be erased.', vi: 'Bắt đầu lại từ đầu? Ngôi làng hiện tại sẽ bị xóa.' },
  reset: { en: 'Start over', vi: 'Chơi lại từ đầu' },
  level: { en: 'Level', vi: 'Cấp' },
  maxed: { en: 'Maxed!', vi: 'Tối đa!' },
  wateredAll: { en: 'The rain watered your crops.', vi: 'Mưa đã tưới cây giúp bạn.' },
  festivalToday: { en: 'Today:', vi: 'Hôm nay:' },
  catchIt: { en: 'Bite!', vi: 'Cắn câu!' },
  gotAway: { en: 'It got away…', vi: 'Sổng mất rồi…' },
  bugFled: { en: 'It flew away… sneak up slower!', vi: 'Bay mất rồi… rón rén hơn nhé!' },
  welcome1: { en: 'This little cottage and its garden are all yours. Walk right in through the door any time.', vi: 'Căn nhà nhỏ và khu vườn này là của bạn. Cứ đi thẳng qua cửa mà vào nhà nhé.' },
  welcome2: { en: 'There are seeds in your bag. Walk up to the soil and press the action button to dig, plant and water. Sell your harvest in the shipping box.', vi: 'Trong túi có sẵn hạt giống. Đi tới chỗ đất rồi bấm nút hành động để xới, gieo và tưới. Bỏ nông sản vào thùng bán hàng để bán.' },
  welcome3: { en: 'Open the catalog 🛒 any time for furniture, wallpaper and seeds. Sleep in your bed to start a new day.', vi: 'Mở danh mục 🛒 bất cứ lúc nào để mua nội thất, giấy dán tường và hạt giống. Lên giường ngủ để sang ngày mới.' },
  controls: { en: 'Move: WASD / arrows / joystick · Action: Space or E · Run: Shift · Bag: B · Journal: J', vi: 'Di chuyển: WASD / mũi tên / cần điều khiển · Hành động: Space hoặc E · Chạy: Shift · Túi: B · Sổ tay: J' },
  hand: { en: 'Hands', vi: 'Tay không' },
  catalog: { en: 'Catalog', vi: 'Danh Mục' },
  seeds: { en: 'Seeds', vi: 'Hạt giống' },
  furniture: { en: 'Furniture', vi: 'Nội thất' },
  gardenTab: { en: 'Garden', vi: 'Sân vườn' },
  homeTab: { en: 'Home', vi: 'Nhà' },
  food: { en: 'Pantry', vi: 'Đồ ăn' },
  cozy: { en: 'Cozy score', vi: 'Điểm ấm cúng' },
  unlockAt: { en: 'Unlocks at', vi: 'Mở khi đạt' },
  wallpaper: { en: 'Wallpaper', vi: 'Giấy dán tường' },
  flooring: { en: 'Flooring', vi: 'Sàn nhà' },
  roofPaint: { en: 'Roof', vi: 'Mái nhà' },
  wallPaint: { en: 'Outside walls', vi: 'Tường ngoài' },
  using: { en: 'Using', vi: 'Đang dùng' },
  use: { en: 'Use', vi: 'Dùng' },
  welcomeTitle: { en: 'Welcome home', vi: 'Chào mừng về nhà' }
};

// Action labels shown on the action button / prompt
export const ACT = {
  talk: { en: 'Talk', vi: 'Nói chuyện', emoji: '💬' },
  till: { en: 'Dig', vi: 'Xới đất', emoji: '⛏️' },
  plant: { en: 'Plant', vi: 'Gieo hạt', emoji: '🌱' },
  water: { en: 'Water', vi: 'Tưới', emoji: '💧' },
  harvest: { en: 'Harvest', vi: 'Thu hoạch', emoji: '🧺' },
  clear: { en: 'Clear', vi: 'Dọn', emoji: '🧹' },
  chop: { en: 'Chop', vi: 'Chặt', emoji: '🪓' },
  shake: { en: 'Shake', vi: 'Rung cây', emoji: '🌳' },
  mine: { en: 'Mine', vi: 'Đập đá', emoji: '⛏️' },
  fish: { en: 'Fish', vi: 'Câu cá', emoji: '🎣' },
  reel: { en: 'Reel in!', vi: 'Kéo!', emoji: '❗' },
  net: { en: 'Catch', vi: 'Bắt', emoji: '🥅' },
  pick: { en: 'Pick up', vi: 'Nhặt', emoji: '✋' },
  place: { en: 'Place', vi: 'Đặt', emoji: '📦' },
  remove: { en: 'Pick up', vi: 'Cất đi', emoji: '📦' },
  enter: { en: 'Enter', vi: 'Vào', emoji: '🚪' },
  sleep: { en: 'Sleep', vi: 'Ngủ', emoji: '🛏️' },
  shop: { en: 'Shop', vi: 'Mua sắm', emoji: '🛒' },
  cafe: { en: 'Café', vi: 'Quán', emoji: '☕' },
  craft: { en: 'Craft', vi: 'Chế tạo', emoji: '🔨' },
  sell: { en: 'Ship', vi: 'Bán', emoji: '📦' },
  board: { en: 'Read', vi: 'Xem', emoji: '📋' },
  mail: { en: 'Mail', vi: 'Thư', emoji: '📬' },
  sit: { en: 'Sit', vi: 'Ngồi', emoji: '🪑' }
};

/** Look up any item (crop, fish, bug, decor or other) by id. */
export function itemInfo(id) {
  if (CROPS[id]) return { ...CROPS[id], cat: 'crop' };
  if (id.endsWith('_seed') && CROPS[id.slice(0, -5)]) {
    const c = CROPS[id.slice(0, -5)];
    return { cat: 'seed', crop: id.slice(0, -5), sell: Math.floor(c.seed / 2), price: c.seed, en: c.en + ' Seeds', vi: 'Hạt ' + c.vi, emoji: '🌱', seasons: c.seasons };
  }
  if (FISH[id]) return { ...FISH[id], cat: 'fish' };
  if (BUGS[id]) return { ...BUGS[id], cat: 'bug' };
  if (DECOR[id]) return { ...DECOR[id], cat: 'decor', sell: Math.floor((DECOR[id].price || 60) / 4) };
  if (ITEMS[id]) return ITEMS[id];
  return { cat: 'misc', sell: 0, en: id, vi: id, emoji: '❔' };
}
