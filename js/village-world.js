/**
 * Little Lotus Village — the island: terrain, water, buildings and every model
 * (trees, rocks, crops, decor, bugs, tools). Pure building code, no game rules.
 */
import { THREE, toonify } from './engine-3d.js?v=28';
import { CROPS, BUGS } from './village-data.js?v=2';

// ---------------------------------------------------------------- materials
let _grad = null;
function grad() {
  if (_grad) return _grad;
  const d = new Uint8Array([170, 170, 170, 255, 220, 220, 220, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter;
  _grad.needsUpdate = true;
  return _grad;
}
const _mats = new Map();
export function M(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!opts.unique && _mats.has(key)) return _mats.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad(), ...opts.mat });
  if (opts.emissive) {
    m.emissive = new THREE.Color(opts.emissive);
    m.emissiveIntensity = opts.ei || 1;
  }
  m.userData.cozy = true;
  if (!opts.unique) _mats.set(key, m);
  return m;
}
export function glowMat(color, intensity = 1.6) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false });
  m.userData.cozy = true;
  return m;
}

function mesh(geo, mat, x = 0, y = 0, z = 0, cast = true) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = cast;
  o.receiveShadow = true;
  return o;
}
const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'number' ? M(c) : c, x, y, z);
const cyl = (rt, rb, h, c, x, y, z, seg = 12) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'number' ? M(c) : c, x, y, z);
const sph = (r, c, x, y, z, ws = 12, hs = 9) => mesh(new THREE.SphereGeometry(r, ws, hs), typeof c === 'number' ? M(c) : c, x, y, z);
const cone = (r, h, c, x, y, z, seg = 12) => mesh(new THREE.ConeGeometry(r, h, seg), typeof c === 'number' ? M(c) : c, x, y, z);

// A triangular prism roof spanning w (x) by d (z), apex height h
function roof(w, d, h, color, overhang = 0.35) {
  const W = w / 2 + overhang;
  const shape = new THREE.Shape();
  shape.moveTo(-W, 0);
  shape.lineTo(W, 0);
  shape.lineTo(0, h);
  shape.lineTo(-W, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d + overhang * 2, bevelEnabled: false });
  geo.translate(0, 0, -(d + overhang * 2) / 2);
  return mesh(geo, M(color));
}

// ---------------------------------------------------------------- seeded random
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

// ---------------------------------------------------------------- layout
export const WL = -0.3; // water level
export const ISLAND = { cx: 0, cz: 4 };
export const HOME = { x: -14, back: -25, door: { x: -14, z: -19 } };
/** Inside size of the house for an upgrade level (it grows toward the garden). */
export function houseDims(level) {
  const l = Math.max(0, Math.min(5, level));
  return { w: [8, 10, 10, 12, 12, 14][l], d: [6, 6, 7, 7, 8, 9][l] };
}
export function houseRect(level) {
  const { w, d } = houseDims(level);
  return { x0: HOME.x - w / 2, x1: HOME.x + w / 2, z0: HOME.back, z1: HOME.back + d, w, d };
}
export function inHouse(x, z, level, pad = 0) {
  const r = houseRect(level);
  return x > r.x0 + pad && x < r.x1 - pad && z > r.z0 + pad && z < r.z1 - pad;
}
export const FARM = { x0: -23, z0: -9, w: 14, baseRows: 8 };
export const SHOP = { x: 12, z: -11, door: { x: 12, z: -7.9 } };
export const CAFE = { x: 23, z: -11, door: { x: 23, z: -8.3 } };
export const BOARD = { x: 17.5, z: -3.6 };
export const BIN = { x: -5.4, z: -13.2 };
export const BENCH = { x: -23, z: -13.4 };
export const MAILBOX = { x: -11.2, z: -13.0 };
export const PLAZA = { x: 17.5, z: 2.5 };
export const LOTS = [
  { x: 2, z: -24 },
  { x: 15, z: -25 },
  { x: 29, z: -22 },
  { x: 36, z: -6 },
  { x: 37, z: 9 },
  { x: 6, z: 12 },
  { x: -2, z: 26 },
  { x: 18, z: 36 }
];
export const POND = { x: 24, z: 20, r: 6.2 };
const RIVER = [
  [-37, -80],
  [-35, -40],
  [-39, -12],
  [-34, 14],
  [-31, 40],
  [-28, 80]
];
export const BRIDGES = [];
export const DOCK = { x: 10, z0: 52, z1: 70, w: 2.4 };

function riverXAt(z) {
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [x0, z0] = RIVER[i];
    const [x1, z1] = RIVER[i + 1];
    if (z >= z0 && z <= z1) return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0);
  }
  return RIVER[0][0];
}
[-20, 24].forEach((z) => BRIDGES.push({ x: riverXAt(z), z, w: 2.6, l: 8.5 }));

function distSeg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  const x = ax + dx * t - px;
  const z = az + dz * t - pz;
  return Math.sqrt(x * x + z * z);
}
function distPoly(px, pz, pts) {
  let d = 1e9;
  for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, distSeg(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
  return d;
}
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function islandR(x, z) {
  const a = Math.atan2(z - ISLAND.cz, x - ISLAND.cx);
  return 58 + 3.5 * Math.sin(3 * a + 0.4) + 2.5 * Math.cos(5 * a + 1) + 1.5 * Math.sin(9 * a);
}
export function islandD(x, z) {
  return Math.hypot(x - ISLAND.cx, z - ISLAND.cz) / islandR(x, z);
}
function pondD(x, z) {
  const a = Math.atan2(z - POND.z, x - POND.x);
  return Math.hypot(x - POND.x, z - POND.z) / (POND.r + 0.7 * Math.sin(3 * a) + 0.4 * Math.cos(5 * a));
}

export function rawHeight(x, z) {
  const d = islandD(x, z);
  let h = 0.05 - 2.6 * smooth(0.93, 1.12, d) + 0.04 * Math.sin(x * 0.7) * Math.cos(z * 0.6);
  if (d > 0.86) h -= 0.25 * smooth(0.86, 0.93, d);
  const dr = distPoly(x, z, RIVER);
  if (dr < 3.4) h = Math.min(h, 0.05 - 1.4 * smooth(3.3, 1.3, dr));
  const dp = pondD(x, z);
  if (dp < 1.05) h = Math.min(h, 0.05 - 1.3 * smooth(1.02, 0.7, dp));
  return h;
}

export function onBridge(x, z) {
  for (const b of BRIDGES) if (Math.abs(x - b.x) < b.l / 2 && Math.abs(z - b.z) < b.w / 2) return b;
  if (Math.abs(x - DOCK.x) < DOCK.w / 2 && z > DOCK.z0 - 2 && z < DOCK.z1) return DOCK;
  return null;
}

export function heightAt(x, z) {
  const b = onBridge(x, z);
  if (b === DOCK) return 0.25;
  if (b) {
    const t = Math.abs(x - b.x) / (b.l / 2);
    return 0.12 + 0.35 * (1 - t * t);
  }
  return rawHeight(x, z);
}

export function waterType(x, z) {
  if (onBridge(x, z)) return null;
  if (rawHeight(x, z) > WL - 0.05) return null;
  if (pondD(x, z) < 1.1) return 'pond';
  if (distPoly(x, z, RIVER) < 3.6 && islandD(x, z) < 1.0) return 'river';
  return 'sea';
}

export function walkable(x, z) {
  if (onBridge(x, z)) return true;
  return rawHeight(x, z) > WL + 0.12;
}

// Dirt paths between the places people walk
export const PATHS = [
  [[HOME.x, -15], [HOME.x, -11], [-4, -11], [6, -6], [14, 2], [17.5, 6], [16, 18], [12, 30], [10, 46], [10, 53]],
  [[17.5, 6], [24, 11], [26, 12.5]],
  [[-4, -11], [-8, -20], [-25, -20], [BRIDGES[0].x + 5, -20]],
  [[BRIDGES[0].x - 5, -20], [-48, -16], [-48, 4]],
  [[6, -6], [6, -18], [2, -30]],
  [[17.5, 6], [6, 9], [-2, 21], [-10, 22], [BRIDGES[1].x + 5, 24]]
];
export function pathD(x, z) {
  let d = 1e9;
  for (const p of PATHS) d = Math.min(d, distPoly(x, z, p));
  return d;
}

export function farmRows(level) {
  return FARM.baseRows + level * 2;
}
export function inFarm(x, z, level) {
  return x >= FARM.x0 && x < FARM.x0 + FARM.w && z >= FARM.z0 && z < FARM.z0 + farmRows(level);
}

// ---------------------------------------------------------------- terrain
export const GRASS = {
  spring: [0x8fd06a, 0x7cc25c, 0xa6db7a],
  summer: [0x6fbf55, 0x5eae48, 0x84cc62],
  fall: [0xc6b85a, 0xd09a4a, 0xb7a84f],
  winter: [0xf2f6f8, 0xe4ecf2, 0xfbfdff]
};

export function buildTerrain(scene) {
  const SIZE = 150;
  const SEG = 190;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, rawHeight(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();

  // The ground colours live in a painted texture (smooth path and beach edges).
  const N = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const cx = canvas.getContext('2d');
  const img = cx.createImageData(N, N);
  const noiseA = new Float32Array(N * N);
  const pathW = new Float32Array(N * N);
  const sandW = new Float32Array(N * N);
  const farmW = new Float32Array(N * N);
  const depth = new Float32Array(N * N);
  // path distance on a coarse grid, then sampled (much faster than per pixel)
  const G = 256;
  const pd = new Float32Array(G * G);
  for (let j = 0; j < G; j++)
    for (let i = 0; i < G; i++) {
      const x = -SIZE / 2 + ((i + 0.5) / G) * SIZE;
      const z = -SIZE / 2 + ((j + 0.5) / G) * SIZE;
      pd[j * G + i] = pathD(x, z);
    }
  const pdAt = (fx, fz) => {
    const gx = Math.max(0, Math.min(G - 1.001, fx * G - 0.5));
    const gz = Math.max(0, Math.min(G - 1.001, fz * G - 0.5));
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    const tx = gx - i;
    const tz = gz - j;
    const a = pd[j * G + i] * (1 - tx) + pd[j * G + i + 1] * tx;
    const b = pd[(j + 1) * G + i] * (1 - tx) + pd[(j + 1) * G + i + 1] * tx;
    return a * (1 - tz) + b * tz;
  };
  for (let py = 0; py < N; py++)
    for (let px = 0; px < N; px++) {
      const k = py * N + px;
      const fx = (px + 0.5) / N;
      const fz = (py + 0.5) / N;
      const x = -SIZE / 2 + fx * SIZE;
      const z = -SIZE / 2 + fz * SIZE;
      const n = (Math.sin(x * 0.37 + z * 0.21) + Math.sin(x * 0.13 - z * 0.29) + Math.sin(x * 1.1 + z * 0.9) * 0.4 + Math.sin(x * 2.3 - z * 1.7) * 0.15) / 2.4;
      noiseA[k] = n;
      const h = rawHeight(x, z);
      const d = islandD(x, z);
      depth[k] = h;
      let sw = smooth(0.845, 0.875, d + n * 0.01);
      if (h < 0.0) sw = Math.max(sw, smooth(0.0, -0.12, h));
      sandW[k] = sw;
      pathW[k] = 1 - smooth(0.8, 1.15, pdAt(fx, fz) + n * 0.18);
      const inF = x > FARM.x0 - 0.8 && x < FARM.x0 + FARM.w + 0.8 && z > FARM.z0 - 0.8 && z < FARM.z0 + 18.8;
      farmW[k] = inF ? 1 : 0;
    }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshToonMaterial({ map: tex, gradientMap: grad() });
  mat.userData.cozy = true;
  const ground = new THREE.Mesh(geo, mat);
  ground.receiveShadow = true;
  ground.userData.noOutline = true;
  scene.add(ground);

  const tmp = new THREE.Color();
  const c2 = new THREE.Color();
  const setSeason = (season) => {
    const g = GRASS[season];
    const path = new THREE.Color(season === 'winter' ? 0xd9d2c6 : 0xd8b98a);
    const sand = new THREE.Color(season === 'winter' ? 0xe9e6dc : 0xf1dfa8);
    const under = new THREE.Color(0x5fb0b0);
    const farm = new THREE.Color(season === 'winter' ? 0xe0e2de : 0x9fb860);
    const g0 = new THREE.Color(g[0]);
    const g1 = new THREE.Color(g[1]);
    const g2 = new THREE.Color(g[2]);
    const data = img.data;
    const rgb = {};
    for (let k = 0; k < N * N; k++) {
      const n = noiseA[k];
      tmp.copy(g0).lerp(n > 0 ? g2 : g1, Math.min(1, Math.abs(n) * 1.1));
      if (farmW[k]) tmp.lerp(farm, 0.55);
      if (pathW[k] > 0) tmp.lerp(c2.copy(path).offsetHSL(0, 0, n * 0.03), pathW[k]);
      if (sandW[k] > 0) tmp.lerp(c2.copy(sand).offsetHSL(0, 0, n * 0.02), sandW[k]);
      const h = depth[k];
      if (h < WL + 0.05) tmp.lerp(under, Math.min(1, (WL + 0.05 - h) * 1.6));
      tmp.getRGB(rgb, THREE.SRGBColorSpace);
      data[k * 4] = rgb.r * 255;
      data[k * 4 + 1] = rgb.g * 255;
      data[k * 4 + 2] = rgb.b * 255;
      data[k * 4 + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    tex.needsUpdate = true;
  };

  // Water: one big sheet, gently shimmering
  const wgeo = new THREE.PlaneGeometry(400, 400, 1, 1);
  wgeo.rotateX(-Math.PI / 2);
  const wmat = new THREE.MeshToonMaterial({ color: 0x5ec4d6, gradientMap: grad(), transparent: true, opacity: 0.82 });
  wmat.userData.cozy = true;
  const water = new THREE.Mesh(wgeo, wmat);
  water.position.y = WL;
  water.receiveShadow = true;
  water.userData.noOutline = true;
  scene.add(water);

  // Foam ring along the island shore
  const foamPts = [];
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 90) {
    // find the shore distance along this angle
    let lo = 40;
    let hi = 75;
    for (let it = 0; it < 18; it++) {
      const mid = (lo + hi) / 2;
      const x = ISLAND.cx + Math.cos(a) * mid;
      const z = ISLAND.cz + Math.sin(a) * mid;
      if (rawHeight(x, z) > WL) lo = mid;
      else hi = mid;
    }
    foamPts.push(new THREE.Vector3(ISLAND.cx + Math.cos(a) * lo, WL + 0.03, ISLAND.cz + Math.sin(a) * lo));
  }
  const foamCurve = new THREE.CatmullRomCurve3(foamPts, true);
  const foam = new THREE.Mesh(new THREE.TubeGeometry(foamCurve, 360, 0.16, 4, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
  foam.scale.y = 0.2;
  foam.position.y = WL * 0.8;
  foam.userData.noOutline = true;
  foam.material.userData.cozy = true;
  scene.add(foam);

  // Grass tufts and wildflowers (instanced, no outlines)
  const r = rng(77);
  const tuftGeo = new THREE.ConeGeometry(0.07, 0.32, 4);
  tuftGeo.translate(0, 0.16, 0);
  const tuftMat = M(0x5ea94a, { unique: true });
  const TUFTS = 2600;
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, TUFTS);
  const flowerGeo = new THREE.SphereGeometry(0.09, 6, 4);
  flowerGeo.translate(0, 0.26, 0);
  const flowerMat = M(0xffffff, { unique: true });
  const FLOWERS = 700;
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, FLOWERS);
  const dummy = new THREE.Object3D();
  const okGrass = (x, z) => rawHeight(x, z) > 0 && islandD(x, z) < 0.84 && pathD(x, z) > 1.4 && !nearBuilding(x, z, 1.2) && !(x > FARM.x0 - 1 && x < FARM.x0 + FARM.w + 1 && z > FARM.z0 - 1 && z < FARM.z0 + 19);
  let n = 0;
  let guard = 0;
  while (n < TUFTS && guard++ < 40000) {
    const x = (r() - 0.5) * 120;
    const z = (r() - 0.5) * 120 + 4;
    if (!okGrass(x, z)) continue;
    // clumps of 3
    for (let k = 0; k < 3 && n < TUFTS; k++) {
      const px = x + (r() - 0.5) * 0.4;
      const pz = z + (r() - 0.5) * 0.4;
      dummy.position.set(px, rawHeight(px, pz) - 0.02, pz);
      dummy.rotation.set((r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4);
      dummy.scale.setScalar(0.7 + r() * 0.7);
      dummy.updateMatrix();
      tufts.setMatrixAt(n++, dummy.matrix);
    }
  }
  tufts.count = n;
  const flowerCols = [0xfff4f0, 0xffd34a, 0xf58fb0, 0xb894f0, 0xff8a5c];
  n = 0;
  guard = 0;
  while (n < FLOWERS && guard++ < 30000) {
    const x = (r() - 0.5) * 120;
    const z = (r() - 0.5) * 120 + 4;
    if (!okGrass(x, z)) continue;
    dummy.position.set(x, rawHeight(x, z) - 0.02, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.8 + r() * 0.5);
    dummy.updateMatrix();
    flowers.setMatrixAt(n, dummy.matrix);
    flowers.setColorAt(n, new THREE.Color(flowerCols[n % flowerCols.length]));
    n++;
  }
  flowers.count = n;
  scene.add(tufts, flowers);

  const setGrassSeason = (season) => {
    tuftMat.color.set({ spring: 0x6cbf4e, summer: 0x4f9e3c, fall: 0xb59a40, winter: 0xdde6ea }[season]);
    flowers.visible = season === 'spring' || season === 'summer';
  };

  return {
    ground,
    water,
    setSeason(s) {
      setSeason(s);
      setGrassSeason(s);
    },
    update(t) {
      wmat.opacity = 0.8 + Math.sin(t * 0.8) * 0.03;
      foam.material.opacity = 0.55 + Math.sin(t * 1.6) * 0.2;
    }
  };
}

// Footprints kept clear of grass/trees
const BUILDINGS = [];
export function nearBuilding(x, z, pad = 0) {
  for (const b of BUILDINGS) if (Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(z - b.z) < b.d / 2 + pad) return b;
  return null;
}
[
  { x: HOME.x, z: HOME.back + 5, w: 16, d: 11 },
  { x: BIN.x, z: BIN.z, w: 1.6, d: 1.2 },
  { x: BENCH.x, z: BENCH.z, w: 2, d: 1.2 }
].forEach((b) => BUILDINGS.push(b));

// ---------------------------------------------------------------- buildings
function windowPane(w, h, x, y, z, rotY = 0) {
  const g = new THREE.Group();
  const frame = box(w + 0.14, h + 0.14, 0.08, 0xf7efe0, 0, 0, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), M(0x8fc7d8, { unique: true }));
  glass.userData.window = true;
  const bar = box(0.05, h, 0.12, 0xf7efe0, 0, 0, 0.01);
  g.add(frame, glass, bar);
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  return g;
}

// Floor texture (planks or tiles), redrawn when the floor style changes
const _floorCanvas = document.createElement('canvas');
_floorCanvas.width = _floorCanvas.height = 256;
export const floorTex = new THREE.CanvasTexture(_floorCanvas);
floorTex.colorSpace = THREE.SRGBColorSpace;
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
const hex = (c) => '#' + c.toString(16).padStart(6, '0');
export function paintFloor(style) {
  const g = _floorCanvas.getContext('2d');
  if (style.kind === 'checker') {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = hex((i + j) % 2 ? style.b : style.a);
        g.fillRect(i * 64, j * 64, 64, 64);
      }
    g.strokeStyle = 'rgba(0,0,0,0.12)';
    g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(i * 64, 0);
      g.lineTo(i * 64, 256);
      g.moveTo(0, i * 64);
      g.lineTo(256, i * 64);
      g.stroke();
    }
  } else {
    for (let j = 0; j < 8; j++) {
      g.fillStyle = hex(j % 2 ? style.b : style.a);
      g.fillRect(0, j * 32, 256, 32);
      g.fillStyle = 'rgba(0,0,0,0.14)';
      g.fillRect(0, j * 32, 256, 2);
      const off = (j * 97) % 256;
      g.fillRect(off, j * 32, 2, 32);
      g.fillRect((off + 128) % 256, j * 32, 2, 32);
    }
  }
  floorTex.needsUpdate = true;
}
// Shared, recolourable house materials
export const houseMats = {
  wallpaper: M(0xf6ecd6, { unique: true }),
  outside: M(0xf4e6c8, { unique: true }),
  roof: M(0xc95b45, { unique: true })
};

/**
 * The player's house: a real walk-in shell (floor, four walls with a doorway, roof).
 * level 0..5 makes it bigger. The roof and the front wall are in userData.fadeGroups so the
 * game can lift them away while you're inside.
 */
export function makeHome(level = 0) {
  const { w, d } = houseDims(level);
  const g = new THREE.Group();
  const H = 2.6;
  const T = 0.16;
  const DW = 1.7;
  const fade = [];
  const roofG = new THREE.Group();
  const frontG = new THREE.Group();
  // foundation + floor
  const base = box(w + T * 2 + 0.3, 0.12, d + T * 2 + 0.3, 0xb9a58a, 0, 0.03, 0);
  base.userData.noOutline = true;
  g.add(base);
  const floorMat = new THREE.MeshToonMaterial({ map: floorTex, gradientMap: grad() });
  floorMat.userData.cozy = true;
  floorTex.repeat.set(w / 2, d / 2);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), floorMat);
  floor.position.y = 0.1;
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  g.add(floor);
  // a wall = painted outside + wallpaper inside
  const fadeOut = () => {
    const m = houseMats.outside.clone();
    m.userData.cozy = true;
    return m;
  };
  const wall = (len, x, z, along, parent, outSign, h = H, y = 0.12 + h / 2, mats = null) => {
    const outside = new THREE.Mesh(along ? new THREE.BoxGeometry(len, h, T) : new THREE.BoxGeometry(T, h, len), mats ? mats.out : houseMats.outside);
    outside.position.set(x, y, z);
    outside.castShadow = outside.receiveShadow = true;
    parent.add(outside);
    const inner = new THREE.Mesh(along ? new THREE.BoxGeometry(len - 0.02, h - 0.02, 0.03) : new THREE.BoxGeometry(0.03, h - 0.02, len - 0.02), mats ? mats.inn : houseMats.wallpaper);
    inner.position.set(x - (along ? 0 : outSign * (T / 2 + 0.016)), y, z - (along ? outSign * (T / 2 + 0.016) : 0));
    inner.receiveShadow = true;
    inner.userData.noOutline = true;
    parent.add(inner);
    // skirting board inside
    const skirt = new THREE.Mesh(along ? new THREE.BoxGeometry(len - 0.04, 0.14, 0.05) : new THREE.BoxGeometry(0.05, 0.14, len - 0.04), M(0xe8dcc4));
    skirt.position.set(inner.position.x - (along ? 0 : outSign * 0.03), 0.19, inner.position.z - (along ? outSign * 0.03 : 0));
    skirt.userData.noOutline = true;
    parent.add(skirt);
    return outside;
  };
  wall(w + T * 2, 0, -d / 2 - T / 2, true, g, -1);
  wall(d, -w / 2 - T / 2, 0, false, g, -1);
  wall(d, w / 2 + T / 2, 0, false, g, 1);
  // front wall with a doorway (fades when you're inside)
  const fOut = fadeOut();
  const fIn = houseMats.wallpaper.clone();
  fIn.userData.cozy = true;
  const fm = { out: fOut, inn: fIn };
  const seg = (w + T * 2 - DW) / 2;
  wall(seg, -(DW / 2 + seg / 2), d / 2 + T / 2, true, frontG, 1, H, undefined, fm);
  wall(seg, DW / 2 + seg / 2, d / 2 + T / 2, true, frontG, 1, H, undefined, fm);
  wall(DW, 0, d / 2 + T / 2, true, frontG, 1, H - 2.1, 0.12 + 2.1 + (H - 2.1) / 2, fm);
  fade.push(fOut, fIn);
  // door frame and an open door
  const frameM = M(0x8a5a3a, { unique: true });
  fade.push(frameM);
  [-1, 1].forEach((sd) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, T + 0.06), frameM);
    post.position.set(sd * (DW / 2), 0.12 + 1.05, d / 2 + T / 2);
    frontG.add(post);
  });
  // windows: on the side walls, back wall and front wall
  const glassBoth = (len, x, z, along, parent, mats) => {
    const wd = 0.9;
    const frame = new THREE.Mesh(along ? new THREE.BoxGeometry(wd + 0.14, 0.94, T + 0.05) : new THREE.BoxGeometry(T + 0.05, 0.94, wd + 0.14), mats ? mats.frame : M(0xf7efe0));
    frame.position.set(x, 1.45, z);
    parent.add(frame);
    const glass = new THREE.Mesh(along ? new THREE.BoxGeometry(wd, 0.8, T + 0.08) : new THREE.BoxGeometry(T + 0.08, 0.8, wd), mats ? mats.glass : M(0x8fc7d8, { unique: true }));
    glass.position.set(x, 1.45, z);
    glass.userData.window = true;
    parent.add(glass);
  };
  for (let x = -w / 2 + 1.6; x <= w / 2 - 1.5; x += 3.2) glassBoth(0, x, -d / 2 - T / 2, true, g);
  [-1, 1].forEach((sd) => glassBoth(0, sd * (w / 2 + T / 2), 0, false, g));
  const fwFrame = M(0xf7efe0, { unique: true });
  const fwGlass = M(0x8fc7d8, { unique: true });
  fade.push(fwFrame, fwGlass);
  [-1, 1].forEach((sd) => glassBoth(0, sd * (DW / 2 + seg / 2), d / 2 + T / 2, true, frontG, { frame: fwFrame, glass: fwGlass }));
  // roof (fades when you're inside)
  const rm = houseMats.roof.clone();
  rm.userData.cozy = true;
  fade.push(rm);
  const rf = roof(w + T * 2, d + T * 2, 1.6 + w * 0.08, 0, 0.45);
  rf.material = rm;
  rf.position.y = 0.12 + H;
  roofG.add(rf);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 0.5), rm);
  ch.position.set(w / 4, 0.12 + H + 1.0, -d / 5);
  roofG.add(ch);
  // ceiling beam (hidden with the roof)
  // flower boxes and a porch light by the door (outside, stay visible)
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M(0xfff2c0, { unique: true }));
  lamp.position.set(DW / 2 + 0.35, 2.15, d / 2 + T + 0.1);
  lamp.userData.lamp = true;
  g.add(lamp);
  const mat = box(1.3, 0.03, 0.7, 0xc96a4a, 0, 0.05, d / 2 + T + 0.45);
  mat.userData.noOutline = true;
  g.add(mat);
  if (level >= 2) {
    [-1, 1].forEach((sd) => {
      const x = sd * (DW / 2 + seg / 2);
      g.add(box(1.0, 0.2, 0.28, 0x8a5a3a, x, 0.95, d / 2 + T + 0.12));
      for (let k = -1; k <= 1; k++) g.add(sph(0.11, [0xf58fb0, 0xffd34a, 0xff8a5c][k + 1], x + k * 0.3, 1.12, d / 2 + T + 0.14, 8, 6));
    });
  }
  g.add(roofG, frontG);
  toonify(g);
  // outlines on fading parts must hide with them
  [roofG, frontG].forEach((pg) => pg.traverse((o) => o.isMesh && (o.userData.fades = true)));
  g.userData = { fade, roofG, frontG, w, d, H, T, DW };
  return g;
}

export function makeShop() {
  const g = new THREE.Group();
  g.add(box(6.6, 0.3, 5.4, 0xb9a58a, 0, 0.15, 0));
  g.add(box(6.2, 2.8, 5, 0xf2d6a0, 0, 1.7, 0));
  const rf = roof(6.2, 5, 1.6, 0x3f7f6a);
  rf.position.y = 3.1;
  g.add(rf);
  // striped awning
  for (let i = 0; i < 8; i++) {
    const s = box(0.78, 0.08, 1.3, i % 2 ? 0xf7efe0 : 0xe2543f, -2.73 + i * 0.78, 2.6, 3.0);
    s.rotation.x = 0.35;
    g.add(s);
  }
  g.add(box(1.3, 2.0, 0.12, 0x6a4a2a, 0, 1.3, 2.52));
  g.add(windowPane(1.4, 0.9, -2.0, 1.7, 2.53));
  g.add(windowPane(1.4, 0.9, 2.0, 1.7, 2.53));
  // produce crates out front
  [[-2.2, 0xe5432f], [2.2, 0xf08a2c]].forEach(([x, c]) => {
    g.add(box(1.0, 0.5, 0.6, 0xa8784a, x, 0.4, 3.0));
    for (let k = 0; k < 4; k++) g.add(sph(0.14, c, x - 0.3 + k * 0.2, 0.72, 3.0 + (k % 2) * 0.1, 8, 6));
  });
  // sign
  const sign = box(2.4, 0.6, 0.12, 0xf7efe0, 0, 3.6, 2.4);
  g.add(sign);
  g.add(sph(0.2, 0x7fc65a, -0.7, 3.6, 2.5, 10, 8));
  g.add(sph(0.2, 0xe5432f, 0, 3.6, 2.5, 10, 8));
  g.add(sph(0.2, 0xf2c94a, 0.7, 3.6, 2.5, 10, 8));
  toonify(g);
  return g;
}

export function makeCafe() {
  const g = new THREE.Group();
  g.add(box(5.8, 0.3, 4.8, 0xb9a58a, 0, 0.15, 0));
  g.add(box(5.4, 2.6, 4.4, 0xf7c9a8, 0, 1.6, 0));
  const rf = roof(5.4, 4.4, 1.5, 0x8a5a3a);
  rf.position.y = 2.9;
  g.add(rf);
  g.add(box(1.1, 1.9, 0.12, 0x3f6f5a, 0, 1.25, 2.22));
  g.add(windowPane(1.2, 0.8, -1.7, 1.6, 2.23));
  g.add(windowPane(1.2, 0.8, 1.7, 1.6, 2.23));
  // outdoor tables with plastic stools (a Vietnamese café)
  [-1.7, 1.7].forEach((x) => {
    g.add(cyl(0.45, 0.45, 0.06, 0xf7efe0, x, 0.7, 3.6));
    g.add(cyl(0.06, 0.06, 0.65, 0x6a6a6a, x, 0.36, 3.6));
    [-0.6, 0.6].forEach((dx) => {
      g.add(cyl(0.2, 0.17, 0.4, dx < 0 ? 0xe2543f : 0x3a7ae0, x + dx, 0.2, 3.6, 8));
    });
    g.add(cyl(0.07, 0.06, 0.12, 0x6a4a2a, x, 0.79, 3.6, 8));
  });
  // big cup sign
  g.add(cyl(0.35, 0.28, 0.5, 0xf7efe0, 0, 3.9, 2.0));
  g.add(cyl(0.3, 0.3, 0.05, 0x6a4a2a, 0, 4.15, 2.0));
  toonify(g);
  return g;
}

export function makeVillagerHome(seed) {
  const r = rng(seed * 31 + 7);
  const walls = [0xf4e6c8, 0xd8e8f0, 0xf2d0d8, 0xe0f0d0, 0xf6e0b0, 0xe8dcf4][Math.floor(r() * 6)];
  const roofC = [0x5a8fb0, 0xc95b45, 0x7a9a4a, 0x9a6ab0, 0xd88a3a, 0x4a7a7a][Math.floor(r() * 6)];
  const g = new THREE.Group();
  const w = 3.8 + r() * 0.8;
  const d = 3.4;
  g.add(box(w + 0.3, 0.25, d + 0.3, 0xb9a58a, 0, 0.12, 0));
  g.add(box(w, 2.1, d, walls, 0, 1.25, 0));
  const rf = roof(w, d, 1.4, roofC);
  rf.position.y = 2.3;
  g.add(rf);
  g.add(box(0.85, 1.5, 0.1, 0x8a5a3a, 0, 1.0, d / 2 + 0.02));
  g.add(windowPane(0.7, 0.6, w / 2 - 0.8, 1.45, d / 2 + 0.03));
  // a little garden fence
  for (let i = -2; i <= 2; i++) if (i !== 0) g.add(box(0.12, 0.6, 0.12, 0xf7efe0, i * 0.9, 0.3, d / 2 + 1.5));
  g.add(box(3.8, 0.08, 0.08, 0xf7efe0, -0.0, 0.45, d / 2 + 1.5));
  toonify(g);
  return g;
}

export function makeEmptyLot() {
  const g = new THREE.Group();
  g.add(cyl(0.06, 0.06, 1.2, 0x8a5a3a, 0, 0.6, 1.5));
  const s = box(1.1, 0.7, 0.08, 0xf7efe0, 0, 1.25, 1.5);
  g.add(s);
  g.add(cone(0.3, 0.4, 0xc95b45, 0, 1.3, 1.56, 3));
  // pegs and string marking the plot
  [[-2, -1.6], [2, -1.6], [2, 1.0], [-2, 1.0]].forEach(([x, z]) => g.add(cyl(0.04, 0.04, 0.5, 0xc9a06a, x, 0.25, z)));
  toonify(g);
  return g;
}

export function makeBoard() {
  const g = new THREE.Group();
  [-0.9, 0.9].forEach((x) => g.add(cyl(0.08, 0.08, 2.0, 0x8a5a3a, x, 1.0, 0)));
  g.add(box(2.1, 1.2, 0.12, 0xa8784a, 0, 1.4, 0));
  [[-0.5, 1.6, 0xf7efe0], [0.3, 1.5, 0xfff2b0], [0.6, 1.2, 0xf7d0d8], [-0.3, 1.15, 0xd8ecf7]].forEach(([x, y, c]) => g.add(box(0.45, 0.4, 0.03, c, x, y, 0.07)));
  const rf = roof(2.2, 0.5, 0.4, 0x8a5a3a, 0.15);
  rf.position.y = 2.0;
  g.add(rf);
  toonify(g);
  return g;
}

export function makeBin() {
  const g = new THREE.Group();
  g.add(box(1.3, 0.8, 0.9, 0xa8784a, 0, 0.4, 0));
  const lid = box(1.4, 0.12, 1.0, 0x8a5a3a, 0, 0.86, 0);
  lid.rotation.x = -0.15;
  g.add(lid);
  g.add(box(0.5, 0.3, 0.05, 0xf7efe0, 0, 0.45, 0.46));
  toonify(g);
  return g;
}

export function makeWorkbench() {
  const g = new THREE.Group();
  g.add(box(1.8, 0.14, 0.9, 0xa8784a, 0, 0.9, 0));
  [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]].forEach(([x, z]) => g.add(box(0.12, 0.85, 0.12, 0x8a5a3a, x, 0.42, z)));
  g.add(box(0.6, 0.1, 0.2, 0x6a6a6a, -0.3, 1.02, 0.1));
  g.add(cyl(0.05, 0.05, 0.4, 0x8a5a3a, 0.4, 1.02, 0.1).rotateZ(Math.PI / 2));
  g.add(box(0.15, 0.15, 0.3, 0x6a6a6a, 0.62, 1.02, 0.1));
  toonify(g);
  return g;
}

export function makeMailbox() {
  const g = new THREE.Group();
  g.add(cyl(0.06, 0.06, 1.0, 0x8a5a3a, 0, 0.5, 0));
  g.add(box(0.5, 0.4, 0.7, 0x3a7ae0, 0, 1.15, 0));
  g.add(cyl(0.25, 0.25, 0.7, 0x3a7ae0, 0, 1.35, 0, 12).rotateX(Math.PI / 2));
  const flag = box(0.05, 0.3, 0.15, 0xe2543f, 0.28, 1.4, -0.15);
  flag.name = 'flag';
  g.add(flag);
  toonify(g);
  return g;
}

export function makeBridge(b) {
  const g = new THREE.Group();
  const n = 13;
  for (let i = 0; i < n; i++) {
    const x = -b.l / 2 + (i + 0.5) * (b.l / n);
    const t = Math.abs(x) / (b.l / 2);
    const y = 0.12 + 0.35 * (1 - t * t);
    const plank = box(b.l / n - 0.05, 0.14, b.w, 0xb07a4a, x, y - 0.07, 0);
    g.add(plank);
    if (i % 3 === 0) [-1, 1].forEach((s) => g.add(box(0.1, 0.7, 0.1, 0x8a5a3a, x, y + 0.3, s * (b.w / 2 - 0.05))));
  }
  [-1, 1].forEach((s) => {
    const rail = box(b.l, 0.08, 0.08, 0x8a5a3a, 0, 0.75, s * (b.w / 2 - 0.05));
    g.add(rail);
  });
  g.position.set(b.x, 0, b.z);
  toonify(g);
  return g;
}

export function makeDock() {
  const g = new THREE.Group();
  const len = DOCK.z1 - DOCK.z0;
  for (let i = 0; i < len / 0.5; i++) g.add(box(DOCK.w, 0.12, 0.45, i % 2 ? 0xb07a4a : 0xa8704a, 0, 0.2, DOCK.z0 + i * 0.5));
  for (let z = DOCK.z0 + 1; z < DOCK.z1; z += 3) [-1, 1].forEach((s) => g.add(cyl(0.12, 0.12, 2.2, 0x8a5a3a, s * (DOCK.w / 2), -0.6, z)));
  g.position.x = DOCK.x;
  toonify(g);
  return g;
}

export function makeStreetLamp() {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.1, 2.4, 0x3a3a3a, 0, 1.2, 0));
  g.add(box(0.4, 0.06, 0.4, 0x3a3a3a, 0, 2.45, 0));
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.3), M(0xfff2c0, { unique: true }));
  bulb.position.y = 2.25;
  bulb.userData.lamp = true;
  g.add(bulb);
  const cap = cyl(0.04, 0.24, 0.16, 0x6a5a4a, 0, 2.56, 0, 8);
  g.add(cap);
  toonify(g);
  return g;
}

export function makePlazaTree() {
  // a big banyan-like shade tree with hanging lanterns
  const g = new THREE.Group();
  g.add(cyl(0.6, 0.9, 3.4, 0x7a5a3a, 0, 1.7, 0));
  const leaves = [];
  [[0, 4.4, 0, 2.6], [1.8, 4.0, 0.6, 1.8], [-1.8, 4.1, -0.3, 1.9], [0.4, 5.4, -0.6, 1.8], [-0.6, 4.0, 1.6, 1.6]].forEach(([x, y, z, r]) => {
    const l = sph(r, M(0x5a9e48, { unique: true }), x, y, z, 14, 10);
    l.userData.leaf = true;
    leaves.push(l);
    g.add(l);
  });
  const lanterns = [];
  [[2.2, 2.9, 1.2], [-2.2, 3.0, 0.8], [0.6, 2.8, 2.4], [-1.0, 2.9, -2.0], [1.8, 3.0, -1.6]].forEach(([x, y, z], i) => {
    g.add(cyl(0.01, 0.01, 0.8, 0x3a3a3a, x, y + 0.6, z, 4));
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), M([0xe2543f, 0xf2c94a, 0xe2543f, 0xf28a3a, 0xe2543f][i], { unique: true }));
    l.scale.y = 1.25;
    l.position.set(x, y, z);
    l.userData.lantern = true;
    lanterns.push(l);
    g.add(l);
  });
  // round bench around the trunk
  g.add(cyl(1.5, 1.5, 0.12, 0xb07a4a, 0, 0.55, 0, 20));
  g.add(cyl(1.3, 1.3, 0.5, 0x8a5a3a, 0, 0.27, 0, 20));
  toonify(g);
  g.userData.leaves = leaves;
  g.userData.lanterns = lanterns;
  return g;
}

// ---------------------------------------------------------------- nature
// kind: round | pine | cherry | palm | fruit (fruit: 'orange' | 'mango')
export function makeTree(kind, seed = 1, fruit) {
  const r = rng(seed);
  const g = new THREE.Group();
  const s = 0.85 + r() * 0.4;
  const trunkC = kind === 'cherry' ? 0x6a4a3a : 0x7a5a3a;
  const leaves = [];
  const fruitMeshes = [];
  if (kind === 'pine') {
    g.add(cyl(0.18, 0.28, 1.2, trunkC, 0, 0.6, 0, 8));
    for (let i = 0; i < 3; i++) {
      const c = cone(1.5 - i * 0.35, 1.5, M(0x2f7a4a, { unique: true }), 0, 1.4 + i * 0.85, 0, 9);
      c.userData.leaf = 'pine';
      leaves.push(c);
      g.add(c);
    }
  } else if (kind === 'palm') {
    for (let i = 0; i < 6; i++) {
      const seg = cyl(0.16, 0.19, 0.62, 0x9a7a4a, Math.sin(i * 0.25) * 0.3, 0.31 + i * 0.6, 0, 8);
      seg.rotation.z = -0.08;
      g.add(seg);
    }
    const frondMat = M(0x4f9e3f, { unique: true });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.3;
      const piv = new THREE.Group();
      piv.position.set(0.45, 3.65, 0);
      piv.rotation.y = a;
      for (let k = 0; k < 3; k++) {
        const f = sph(0.32 - k * 0.06, frondMat, 0, -k * 0.22 - k * k * 0.06, 0.45 + k * 0.5, 8, 6);
        f.scale.set(1.25, 0.22, 1.5);
        f.rotation.x = 0.25 + k * 0.25;
        f.userData.leaf = 'palm';
        leaves.push(f);
        piv.add(f);
      }
      g.add(piv);
    }
    g.add(sph(0.16, 0x6a4a2a, 0.45, 3.4, 0.15, 8, 6));
    g.add(sph(0.16, 0x6a4a2a, 0.6, 3.35, -0.15, 8, 6));
  } else {
    g.add(cyl(0.2, 0.3, 1.6, trunkC, 0, 0.8, 0, 8));
    const blobs = [[0, 2.3, 0, 1.15], [0.6, 2.0, 0.3, 0.75], [-0.6, 2.1, -0.2, 0.8], [0.1, 2.9, -0.1, 0.8]];
    blobs.forEach(([x, y, z, rr]) => {
      const l = sph(rr, M(kind === 'cherry' ? 0xf6b8c8 : 0x4f9e3f, { unique: true }), x, y, z, 12, 9);
      l.userData.leaf = kind;
      leaves.push(l);
      g.add(l);
    });
    if (kind === 'fruit') {
      const fc = fruit === 'mango' ? 0xf2b13a : 0xf08a2c;
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7 + 0.3;
        const fm = sph(0.15, fc, Math.cos(a) * 1.0, 1.9 + (i % 2) * 0.5, Math.sin(a) * 0.9 + 0.3, 8, 6);
        if (fruit === 'mango') fm.scale.set(0.8, 1.2, 0.8);
        fruitMeshes.push(fm);
        g.add(fm);
      }
    }
  }
  const stump = cyl(0.3, 0.36, 0.35, 0x8a6a4a, 0, 0.17, 0, 10);
  stump.visible = false;
  g.add(stump);
  const ring = cyl(0.22, 0.22, 0.02, 0xd8b88a, 0, 0.355, 0, 10);
  ring.visible = false;
  g.add(ring);
  g.scale.setScalar(kind === 'palm' ? 1 : s);
  toonify(g);
  g.userData = { kind, leaves, fruit: fruitMeshes, stump, ring };
  return g;
}

const LEAF = {
  round: { spring: 0x7cc25c, summer: 0x4f9e3f, fall: 0xe0762c, winter: 0xeef3f6 },
  fruit: { spring: 0x6fb850, summer: 0x4a9a3c, fall: 0x8aa040, winter: 0xe4ece8 },
  cherry: { spring: 0xf6b8c8, summer: 0x5aa548, fall: 0xd8503a, winter: 0xeef3f6 },
  pine: { spring: 0x2f7a4a, summer: 0x2a7044, fall: 0x2f6a44, winter: 0x3f7a5a },
  palm: { spring: 0x4f9e3f, summer: 0x4a9a3a, fall: 0x6a9a3a, winter: 0x5a9a4a }
};
export function setTreeSeason(tree, season, idx = 0) {
  const k = tree.userData.kind;
  let c = LEAF[k][season];
  if (k === 'round' && season === 'fall') c = [0xe0762c, 0xd8503a, 0xf2b13a][idx % 3];
  tree.userData.leaves.forEach((l, i) => {
    l.material.color.set(c);
    if (k === 'pine' && season === 'winter' && i === 2) l.material.color.set(0xf2f6f8);
  });
}

export function makeRock(seed, ore) {
  const r = rng(seed);
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), M(0x9a9a96));
  base.scale.set(1 + r() * 0.3, 0.7 + r() * 0.2, 1 + r() * 0.3);
  base.position.y = 0.35;
  base.rotation.y = r() * 3;
  base.castShadow = base.receiveShadow = true;
  g.add(base);
  const top = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 0), M(0xb0aea8));
  top.position.set(0.25, 0.75, -0.1);
  top.castShadow = true;
  g.add(top);
  if (ore) {
    const oc = ore === 'amethyst' ? 0xb26ae0 : ore === 'clay' ? 0xa86a4a : 0xe08a3a;
    for (let i = 0; i < 4; i++) {
      const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), ore === 'amethyst' ? M(oc, { emissive: 0x6a2aa0, ei: 0.6 }) : M(oc));
      const a = i * 1.6;
      o.position.set(Math.cos(a) * 0.6, 0.3 + (i % 2) * 0.3, Math.sin(a) * 0.55);
      g.add(o);
    }
  }
  toonify(g);
  return g;
}

export function makeForage(id) {
  const g = new THREE.Group();
  const add = (o) => g.add(o);
  switch (id) {
    case 'shell':
      add(cone(0.18, 0.12, 0xf7d8c8, 0, 0.06, 0, 8));
      g.children[0].rotation.x = Math.PI / 2;
      break;
    case 'coral':
      [0, 1, 2].forEach((i) => add(cyl(0.04, 0.06, 0.4, 0xf26a6a, (i - 1) * 0.1, 0.2, 0, 6)));
      break;
    case 'starfish':
      for (let i = 0; i < 5; i++) {
        const arm = cone(0.07, 0.3, 0xf2a03a, Math.cos((i / 5) * Math.PI * 2) * 0.12, 0.04, Math.sin((i / 5) * Math.PI * 2) * 0.12, 5);
        arm.rotation.z = Math.PI / 2;
        arm.rotation.y = -(i / 5) * Math.PI * 2;
        add(arm);
      }
      break;
    case 'bottle':
      add(cyl(0.1, 0.1, 0.36, M(0x8fd0b8, { mat: { transparent: true, opacity: 0.85 } }), 0, 0.1, 0, 10));
      g.children[0].rotation.z = Math.PI / 2;
      add(box(0.18, 0.12, 0.1, 0xf7efe0, 0, 0.1, 0));
      break;
    case 'mushroom':
      add(cyl(0.05, 0.06, 0.2, 0xf7efe0, 0, 0.1, 0, 8));
      add(sph(0.15, 0xd8503a, 0, 0.22, 0, 10, 6));
      g.children[1].scale.y = 0.6;
      break;
    case 'chestnut':
    case 'pinecone':
      add(sph(0.13, id === 'chestnut' ? 0x7a4a2a : 0x8a6a3a, 0, 0.12, 0, 8, 6));
      g.children[0].scale.y = id === 'pinecone' ? 1.5 : 1;
      break;
    case 'berries':
      add(sph(0.22, 0x3f8f3c, 0, 0.2, 0, 8, 6));
      for (let i = 0; i < 5; i++) add(sph(0.06, 0x4a4ad8, Math.cos(i) * 0.18, 0.28 + (i % 2) * 0.08, Math.sin(i) * 0.18, 6, 4));
      break;
    case 'holly':
      add(sph(0.2, 0x2a6a3a, 0, 0.18, 0, 8, 6));
      [0, 1, 2].forEach((i) => add(sph(0.05, 0xd8281f, (i - 1) * 0.08, 0.36, 0.1, 6, 4)));
      break;
    case 'lotus':
      for (let i = 0; i < 6; i++) {
        const p = sph(0.12, 0xf6a8c0, Math.cos(i) * 0.1, 0.12, Math.sin(i) * 0.1, 8, 6);
        p.scale.set(0.6, 1.2, 0.6);
        add(p);
      }
      add(cyl(0.3, 0.3, 0.02, 0x4f9e3f, 0, 0.0, 0, 12));
      break;
    default: {
      // flowers: daisy / apricot blossom
      const c = id === 'apricot' ? 0xf6d34a : 0xffffff;
      add(cyl(0.02, 0.02, 0.3, 0x4f9e3f, 0, 0.15, 0, 5));
      for (let i = 0; i < 5; i++) add(sph(0.06, c, Math.cos((i / 5) * 6.28) * 0.08, 0.32, Math.sin((i / 5) * 6.28) * 0.08, 6, 4));
      add(sph(0.05, 0xf2a03a, 0, 0.33, 0, 6, 4));
    }
  }
  g.scale.setScalar(1.4);
  toonify(g);
  return g;
}

// ---------------------------------------------------------------- crops
export function makeCrop(id, stage, withered) {
  const c = CROPS[id];
  const g = new THREE.Group();
  const leaf = withered ? 0x8a7a4a : c.leaf;
  if (stage === 0) {
    [-1, 1].forEach((s) => {
      const l = sph(0.08, leaf, s * 0.07, 0.1, 0, 8, 6);
      l.scale.set(1, 0.4, 0.6);
      g.add(l);
    });
    toonify(g);
    return g;
  }
  const k = stage / 3; // 0.33 / 0.66 / 1
  if (c.kind === 'leafy') {
    const n = 4 + stage * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const l = sph(0.16 * (0.6 + k), leaf, Math.cos(a) * 0.1 * k, 0.12 + 0.1 * k, Math.sin(a) * 0.1 * k, 8, 6);
      l.scale.set(0.6, 1.3, 0.35);
      l.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5);
      g.add(l);
    }
    if (stage === 3) g.add(sph(0.16, c.fruit, 0, 0.22, 0, 10, 8));
  } else if (c.kind === 'root') {
    for (let i = 0; i < 3 + stage; i++) {
      const a = (i / (3 + stage)) * Math.PI * 2;
      const l = cone(0.05, 0.3 + 0.25 * k, leaf, Math.cos(a) * 0.05, 0.18 + 0.12 * k, Math.sin(a) * 0.05, 5);
      l.rotation.set(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4);
      g.add(l);
    }
    if (stage === 3) {
      const r = sph(0.15, c.fruit, 0, 0.05, 0, 10, 8);
      r.scale.y = 0.7;
      g.add(r);
    }
  } else if (c.kind === 'bush') {
    g.add(cyl(0.03, 0.04, 0.4 * k + 0.1, leaf, 0, 0.2 * k, 0, 5));
    for (let i = 0; i < 3 + stage; i++) {
      const a = i * 2.1;
      g.add(sph(0.17 * (0.5 + k * 0.6), leaf, Math.cos(a) * 0.15 * k, 0.2 + 0.3 * k + (i % 2) * 0.1, Math.sin(a) * 0.15 * k, 8, 6));
    }
    if (stage === 3) {
      for (let i = 0; i < 5; i++) {
        const a = i * 1.3 + 0.4;
        const f = sph(id === 'chili' ? 0.05 : 0.09, c.fruit, Math.cos(a) * 0.24, 0.32 + (i % 3) * 0.14, Math.sin(a) * 0.24, 8, 6);
        if (id === 'chili') f.scale.set(1, 2.2, 1);
        g.add(f);
      }
    }
  } else if (c.kind === 'stalk') {
    const h = 0.4 + 1.2 * k;
    g.add(cyl(0.04, 0.06, h, leaf, 0, h / 2, 0, 6));
    for (let i = 0; i < stage * 2; i++) {
      const l = box(0.05, 0.02, 0.5, leaf, 0, 0.3 + i * 0.2, 0);
      l.rotation.set(0.5, i * 2.2, 0);
      g.add(l);
    }
    if (stage === 3) {
      [-1, 1].forEach((s) => {
        const cob = cyl(0.06, 0.05, 0.28, c.fruit, s * 0.1, h * 0.6, 0, 8);
        cob.rotation.z = s * 0.4;
        g.add(cob);
      });
      g.add(cone(0.1, 0.25, 0xd8b84a, 0, h + 0.1, 0, 6));
    }
  } else if (c.kind === 'melon') {
    for (let i = 0; i < 2 + stage; i++) {
      const a = i * 2.3;
      const l = sph(0.15 + 0.06 * k, leaf, Math.cos(a) * 0.25 * k, 0.1, Math.sin(a) * 0.25 * k, 8, 6);
      l.scale.y = 0.4;
      g.add(l);
    }
    if (stage >= 2) {
      const s2 = stage === 3 ? 0.32 : 0.14;
      const m = sph(s2, stage === 3 ? c.fruit : 0x7ab84a, 0.05, s2 * 0.85, 0.05, 14, 10);
      if (id === 'pumpkin') m.scale.y = 0.75;
      else m.scale.set(1, 0.85, 1.25);
      g.add(m);
      if (id === 'watermelon' && stage === 3) {
        // dark stripes
        for (let i = 0; i < 4; i++) {
          const st = new THREE.Mesh(new THREE.TorusGeometry(s2 * 1.0, 0.02, 4, 16, Math.PI), M(0x2a6a2a));
          st.position.set(0.05, s2 * 0.85, 0.05);
          st.rotation.set(0, (i / 4) * Math.PI, 0);
          st.scale.set(1, 0.85, 1.25);
          g.add(st);
        }
      }
    }
  }
  toonify(g);
  return g;
}

// A tilled tile (wet = darker)
const _tileGeo = new THREE.BoxGeometry(0.94, 0.08, 0.94);
export function makeTile() {
  const m = new THREE.Mesh(_tileGeo, M(0x9a6a44, { unique: true }));
  m.receiveShadow = true;
  m.userData.noOutline = true;
  return m;
}

// ---------------------------------------------------------------- decor
export function makeDecor(id) {
  const g = new THREE.Group();
  const glows = [];
  const lampBulb = (y, color = 0xfff0b8) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), M(color, { unique: true }));
    b.position.y = y;
    b.userData.lamp = true;
    glows.push(b);
    return b;
  };
  switch (id) {
    case 'fence':
      [-0.4, 0.4].forEach((x) => g.add(box(0.12, 0.8, 0.12, 0xf7efe0, x, 0.4, 0)));
      g.add(box(1.0, 0.08, 0.06, 0xf7efe0, 0, 0.55, 0));
      g.add(box(1.0, 0.08, 0.06, 0xf7efe0, 0, 0.3, 0));
      break;
    case 'path': {
      const p = box(0.92, 0.06, 0.92, 0xc8c2b8, 0, 0.03, 0);
      p.userData.noOutline = true;
      g.add(p);
      break;
    }
    case 'sprinkler':
      g.add(cyl(0.12, 0.15, 0.3, 0x9a9a9a, 0, 0.15, 0, 8));
      g.add(cyl(0.05, 0.05, 0.2, 0xb87333, 0, 0.38, 0, 6));
      g.add(box(0.4, 0.04, 0.06, 0xb87333, 0, 0.48, 0));
      break;
    case 'lamp':
      g.add(cyl(0.05, 0.07, 1.2, 0x3a3a3a, 0, 0.6, 0, 8));
      g.add(lampBulb(1.3));
      g.add(cone(0.22, 0.18, 0x3a3a3a, 0, 1.5, 0, 6));
      break;
    case 'redlantern':
      g.add(cyl(0.04, 0.05, 1.6, 0x6a4a2a, 0, 0.8, 0, 6));
      g.add(box(0.5, 0.04, 0.04, 0x6a4a2a, 0.2, 1.58, 0));
      {
        const b = lampBulb(1.2, 0xf04a3a);
        b.scale.set(1.3, 1.5, 1.3);
        b.position.x = 0.4;
        g.add(b);
        g.add(cyl(0.12, 0.12, 0.06, 0xf2c94a, 0.4, 1.48, 0, 8));
        g.add(cyl(0.12, 0.12, 0.06, 0xf2c94a, 0.4, 0.93, 0, 8));
      }
      break;
    case 'bench':
      g.add(box(1.4, 0.08, 0.5, 0xb07a4a, 0, 0.45, 0));
      g.add(box(1.4, 0.4, 0.08, 0xb07a4a, 0, 0.75, -0.22));
      [-0.6, 0.6].forEach((x) => g.add(box(0.08, 0.45, 0.45, 0x3a3a3a, x, 0.22, 0)));
      break;
    case 'planter':
      g.add(box(0.9, 0.4, 0.5, 0xc96a4a, 0, 0.2, 0));
      for (let i = 0; i < 4; i++) g.add(sph(0.13, [0xf58fb0, 0xffd34a, 0xb894f0, 0xff8a5c][i], -0.3 + i * 0.2, 0.5, (i % 2) * 0.1 - 0.05, 8, 6));
      break;
    case 'birdhouse':
      g.add(cyl(0.05, 0.05, 1.4, 0x8a5a3a, 0, 0.7, 0, 6));
      g.add(box(0.4, 0.4, 0.4, 0xf2c94a, 0, 1.5, 0));
      g.add(cyl(0.07, 0.07, 0.05, 0x3a2a1a, 0, 1.52, 0.2, 10).rotateX(Math.PI / 2));
      {
        const rf = roof(0.4, 0.45, 0.3, 0xc95b45, 0.08);
        rf.position.y = 1.7;
        g.add(rf);
      }
      break;
    case 'scarecrow':
      g.add(cyl(0.05, 0.05, 1.6, 0x8a5a3a, 0, 0.8, 0, 6));
      g.add(box(1.2, 0.06, 0.06, 0x8a5a3a, 0, 1.2, 0));
      g.add(box(0.5, 0.6, 0.25, 0x6a9ad8, 0, 1.1, 0));
      g.add(sph(0.24, 0xf2dca0, 0, 1.65, 0, 10, 8));
      g.add(cone(0.4, 0.3, 0xd8b84a, 0, 1.9, 0, 12));
      break;
    case 'parasol':
      g.add(cyl(0.04, 0.04, 2.0, 0xf7efe0, 0, 1.0, 0, 6));
      for (let i = 0; i < 8; i++) {
        const c = cone(1.2, 0.5, i % 2 ? 0xf7efe0 : 0x3aa0d8, 0, 2.05, 0, 8);
        c.geometry = new THREE.ConeGeometry(1.2, 0.5, 8, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4);
        g.add(c);
      }
      g.add(box(0.7, 0.06, 1.4, 0xf2c94a, 0.8, 0.05, 0.2));
      break;
    case 'mailbox':
      return makeMailbox();
    case 'windchime':
      g.add(cyl(0.04, 0.04, 1.8, 0x6a4a2a, 0, 0.9, 0, 6));
      g.add(box(0.5, 0.04, 0.04, 0x6a4a2a, 0.22, 1.78, 0));
      g.add(sph(0.14, M(0x8fd0e8, { mat: { transparent: true, opacity: 0.85 } }), 0.42, 1.6, 0, 10, 6));
      for (let i = 0; i < 4; i++) g.add(cyl(0.015, 0.015, 0.3 + i * 0.05, 0xd8d8d8, 0.36 + i * 0.04, 1.35, 0, 4));
      break;
    case 'bonsai':
      g.add(box(0.7, 0.25, 0.5, 0x3a5a7a, 0, 0.12, 0));
      g.add(cyl(0.06, 0.1, 0.5, 0x6a4a2a, 0, 0.5, 0, 6));
      g.add(sph(0.3, 0x2f7a4a, 0.15, 0.82, 0, 8, 6));
      g.add(sph(0.22, 0x2f7a4a, -0.2, 0.7, 0.05, 8, 6));
      break;
    case 'picnic':
      g.add(box(1.6, 0.03, 1.6, 0xe25a5a, 0, 0.02, 0));
      g.add(box(0.5, 0.3, 0.35, 0xc9a06a, 0.3, 0.17, -0.2));
      g.add(sph(0.12, 0xe5432f, -0.3, 0.1, 0.3, 8, 6));
      g.add(cyl(0.12, 0.12, 0.2, 0xf7efe0, -0.4, 0.1, -0.3, 8));
      break;
    case 'hammock':
      [-1.2, 1.2].forEach((x) => g.add(cyl(0.08, 0.1, 1.6, 0x8a5a3a, x, 0.8, 0, 8)));
      {
        const h = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.2, 12, 1, true, Math.PI * 0.5, Math.PI), M(0xf2a03a, { mat: { side: THREE.DoubleSide } }));
        h.rotation.z = Math.PI / 2;
        h.position.y = 1.0;
        g.add(h);
      }
      break;
    case 'swing':
      [-0.9, 0.9].forEach((x) => g.add(cyl(0.07, 0.09, 2.4, 0x8a5a3a, x, 1.2, 0, 8)));
      g.add(cyl(0.07, 0.07, 1.9, 0x8a5a3a, 0, 2.4, 0, 8).rotateZ(Math.PI / 2));
      [-0.35, 0.35].forEach((x) => g.add(cyl(0.015, 0.015, 1.7, 0xd8c8a8, x, 1.55, 0, 4)));
      g.add(box(0.85, 0.08, 0.35, 0xc95b45, 0, 0.7, 0));
      break;
    case 'telescope':
      [0, 2.1, 4.2].forEach((a) => {
        const l = cyl(0.03, 0.03, 1.1, 0x6a4a2a, Math.cos(a) * 0.25, 0.5, Math.sin(a) * 0.25, 5);
        l.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
        g.add(l);
      });
      {
        const t = cyl(0.1, 0.14, 1.0, 0xb87333, 0, 1.15, 0, 10);
        t.rotation.x = -0.7;
        g.add(t);
      }
      break;
    case 'fountain':
      g.add(cyl(1.2, 1.3, 0.4, 0xc8c2b8, 0, 0.2, 0, 18));
      g.add(cyl(1.0, 1.0, 0.05, M(0x6ec8e0, { emissive: 0x2a6a8a, ei: 0.3 }), 0, 0.38, 0, 18));
      g.add(cyl(0.15, 0.2, 1.0, 0xc8c2b8, 0, 0.8, 0, 10));
      g.add(cyl(0.5, 0.3, 0.15, 0xc8c2b8, 0, 1.3, 0, 14));
      g.add(sph(0.18, M(0x8fd8ef, { emissive: 0x4a9ac0, ei: 0.5 }), 0, 1.5, 0, 10, 8));
      break;
    case 'gazebo':
      g.add(cyl(1.7, 1.7, 0.2, 0xd8c8a8, 0, 0.1, 0, 8));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        g.add(cyl(0.07, 0.07, 2.2, 0xf7efe0, Math.cos(a) * 1.4, 1.2, Math.sin(a) * 1.4, 6));
      }
      g.add(cone(2.0, 1.1, 0x5a8fb0, 0, 2.85, 0, 6));
      g.add(lampBulb(2.0));
      break;
    case 'koistatue':
      g.add(cyl(0.5, 0.6, 0.5, 0xc8c2b8, 0, 0.25, 0, 10));
      {
        const body = sph(0.35, 0xf26a3a, 0, 1.0, 0, 12, 10);
        body.scale.set(0.6, 1.4, 0.6);
        body.rotation.z = 0.4;
        g.add(body);
        const tail = cone(0.3, 0.4, 0xf7efe0, -0.15, 1.55, 0, 6);
        tail.rotation.z = 0.4 + Math.PI;
        g.add(tail);
      }
      break;
    case 'snowman':
      g.add(sph(0.45, 0xffffff, 0, 0.42, 0, 12, 10));
      g.add(sph(0.32, 0xffffff, 0, 1.05, 0, 12, 10));
      g.add(sph(0.22, 0xffffff, 0, 1.5, 0, 12, 10));
      g.add(cone(0.05, 0.25, 0xf08a2c, 0, 1.5, 0.3, 6).rotateX(Math.PI / 2));
      g.add(cyl(0.2, 0.2, 0.25, 0x2a2a2a, 0, 1.75, 0, 10));
      break;
    // ---------- furniture (faces +z)
    case 'bed':
      g.add(box(1.0, 0.3, 1.9, 0x9a6a44, 0, 0.25, -0.45));
      g.add(box(0.94, 0.16, 1.8, 0xfaf6ee, 0, 0.46, -0.45));
      g.add(box(0.96, 0.08, 1.2, 0x7fb0d8, 0, 0.56, -0.15));
      g.add(box(0.7, 0.14, 0.35, 0xffffff, 0, 0.6, -1.15));
      g.add(box(1.0, 0.8, 0.12, 0x9a6a44, 0, 0.5, -1.4));
      break;
    case 'rug': {
      const r = cyl(0.95, 0.95, 0.02, 0xe08a5a, 0, 0.13, 0, 24);
      r.userData.noOutline = true;
      g.add(r);
      const r2 = cyl(0.65, 0.65, 0.025, 0xf6d8a0, 0, 0.135, 0, 24);
      r2.userData.noOutline = true;
      g.add(r2);
      break;
    }
    case 'table':
      g.add(cyl(0.5, 0.5, 0.06, 0xc9a06a, 0, 0.72, 0, 16));
      g.add(cyl(0.06, 0.08, 0.6, 0x8a5a3a, 0, 0.4, 0, 8));
      g.add(cyl(0.28, 0.3, 0.05, 0x8a5a3a, 0, 0.12, 0, 12));
      g.add(cyl(0.08, 0.06, 0.16, 0xf7efe0, 0.15, 0.83, 0.1, 8));
      g.add(sph(0.09, 0xf58fb0, 0.15, 0.95, 0.1, 8, 6));
      break;
    case 'chair':
      g.add(box(0.5, 0.06, 0.5, 0xc9a06a, 0, 0.48, 0));
      [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => g.add(box(0.06, 0.46, 0.06, 0x8a5a3a, x, 0.24, z)));
      g.add(box(0.5, 0.5, 0.06, 0xc9a06a, 0, 0.76, -0.22));
      break;
    case 'floorlamp':
      g.add(cyl(0.2, 0.22, 0.05, 0x5a4a3a, 0, 0.13, 0, 12));
      g.add(cyl(0.025, 0.025, 1.4, 0x5a4a3a, 0, 0.8, 0, 6));
      g.add(cyl(0.18, 0.28, 0.32, M(0xfff0c8, { unique: true }), 0, 1.55, 0, 14));
      g.add(lampBulb(1.45));
      break;
    case 'plant':
      g.add(cyl(0.2, 0.15, 0.35, 0xe8dcc4, 0, 0.27, 0, 12));
      for (let i = 0; i < 6; i++) {
        const l = sph(0.2, 0x3f8f4a, Math.cos(i) * 0.18, 0.6 + (i % 3) * 0.16, Math.sin(i) * 0.18, 8, 6);
        l.scale.set(1, 0.3, 1.4);
        l.rotation.y = i;
        g.add(l);
      }
      break;
    case 'bookshelf':
      g.add(box(1.2, 1.8, 0.4, 0x9a6a44, 0, 1.0, -0.25));
      for (let r = 0; r < 4; r++) {
        g.add(box(1.1, 0.04, 0.36, 0x7a4a2e, 0, 0.3 + r * 0.42, -0.22));
        for (let k = 0; k < 7; k++) {
          const b = box(0.1, 0.28 + ((k * 7 + r) % 3) * 0.04, 0.26, [0xc95b45, 0x4f7fa8, 0xf2c94a, 0x5a8a4a, 0xe8dcc4][(k + r) % 5], -0.42 + k * 0.14, 0.47 + r * 0.42, -0.2);
          b.userData.noOutline = true;
          g.add(b);
        }
      }
      break;
    case 'sofa':
      g.add(box(1.8, 0.4, 0.8, 0x6a9ac8, 0, 0.32, 0));
      g.add(box(1.8, 0.55, 0.22, 0x6a9ac8, 0, 0.7, -0.32));
      [-1, 1].forEach((sd) => g.add(box(0.22, 0.6, 0.8, 0x5a8ab8, sd * 0.92, 0.42, 0)));
      [-0.42, 0.42].forEach((x) => g.add(box(0.8, 0.14, 0.62, 0x7fb0d8, x, 0.58, 0.06)));
      g.add(box(0.36, 0.3, 0.1, 0xf2c94a, -0.6, 0.78, -0.18));
      break;
    case 'kitchen':
      g.add(box(1.8, 0.9, 0.65, 0xf2ece0, 0, 0.55, -0.15));
      g.add(box(1.86, 0.06, 0.7, 0x8a6a4a, 0, 1.02, -0.15));
      [-0.5, 0.5].forEach((x) => g.add(cyl(0.16, 0.16, 0.03, 0x3a3a3a, x - 0.2, 1.06, -0.15, 12)));
      g.add(cyl(0.14, 0.12, 0.14, 0xc95b45, 0.3, 1.13, -0.15, 12));
      g.add(box(0.5, 0.03, 0.4, 0xbfd8e0, 0.55, 1.05, -0.15));
      for (let i = 0; i < 3; i++) g.add(box(0.5, 0.7, 0.02, 0xe8dcc4, -0.6 + i * 0.6, 0.5, 0.18));
      break;
    case 'fridge':
      g.add(box(0.8, 1.7, 0.7, 0x9ad0c0, 0, 0.95, -0.1));
      g.add(box(0.05, 0.4, 0.06, 0xe8e8e8, 0.3, 1.3, 0.27));
      g.add(box(0.05, 0.3, 0.06, 0xe8e8e8, 0.3, 0.6, 0.27));
      g.add(box(0.78, 0.02, 0.02, 0x7ab0a0, 0, 1.05, 0.26));
      break;
    case 'wardrobe':
      g.add(box(1.2, 1.9, 0.6, 0xb88c58, 0, 1.05, -0.15));
      g.add(box(0.02, 1.7, 0.02, 0x7a4a2e, 0, 1.05, 0.16));
      [-0.08, 0.08].forEach((x) => g.add(sph(0.04, 0xf2c94a, x, 1.1, 0.17, 6, 4)));
      break;
    case 'desk':
      g.add(box(1.3, 0.06, 0.6, 0xc9a06a, 0, 0.76, -0.1));
      [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.15], [0.6, 0.15]].forEach(([x, z]) => g.add(box(0.06, 0.72, 0.06, 0x8a5a3a, x, 0.4, z)));
      g.add(box(0.4, 0.04, 0.3, 0xfaf6ee, -0.2, 0.81, -0.05));
      g.add(cyl(0.12, 0.14, 0.03, 0x3a5a7a, 0.4, 0.8, -0.2, 10));
      g.add(cyl(0.02, 0.02, 0.35, 0x3a5a7a, 0.4, 0.98, -0.2, 5));
      g.add(cone(0.12, 0.15, 0xf2c94a, 0.4, 1.18, -0.15, 10));
      break;
    case 'armchair':
      g.add(box(0.9, 0.38, 0.8, 0xd88a6a, 0, 0.3, 0));
      g.add(box(0.9, 0.6, 0.2, 0xd88a6a, 0, 0.7, -0.32));
      [-1, 1].forEach((sd) => g.add(box(0.18, 0.55, 0.8, 0xc87a5a, sd * 0.45, 0.42, 0)));
      g.add(box(0.6, 0.12, 0.55, 0xf2c0a0, 0, 0.55, 0.06));
      break;
    case 'tv':
      g.add(box(1.1, 0.5, 0.45, 0x9a6a44, 0, 0.35, -0.1));
      g.add(box(0.8, 0.55, 0.12, 0x3a3a3a, 0, 0.9, -0.15));
      {
        const sc = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.02), M(0x6ab0e0, { unique: true }));
        sc.position.set(0, 0.9, -0.08);
        sc.userData.lamp = true;
        glows.push(sc);
        g.add(sc);
      }
      break;
    case 'record':
      g.add(box(0.8, 0.6, 0.5, 0x9a6a44, 0, 0.4, 0));
      g.add(box(0.6, 0.06, 0.45, 0x5a4a3a, 0, 0.73, 0));
      g.add(cyl(0.18, 0.18, 0.02, 0x1a1a1a, -0.05, 0.77, 0, 16));
      g.add(cyl(0.05, 0.05, 0.022, 0xe2543f, -0.05, 0.78, 0, 10));
      {
        const horn = cone(0.2, 0.4, 0xf2c94a, 0.2, 1.0, -0.1, 12);
        horn.rotation.z = 0.8;
        g.add(horn);
      }
      break;
    case 'aquarium':
      g.add(box(1.3, 0.6, 0.55, 0x5a4a3a, 0, 0.42, -0.1));
      {
        const tank = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.5), M(0x7ac8e0, { mat: { transparent: true, opacity: 0.55 } }));
        tank.position.set(0, 1.08, -0.1);
        tank.userData.noOutline = true;
        g.add(tank);
        [[0xf28a3a, -0.3], [0xf2c94a, 0.1], [0xe2543f, 0.35]].forEach(([c, x], i) => {
          const f = sph(0.07, c, x, 0.95 + i * 0.12, -0.1, 8, 6);
          f.scale.set(1.6, 1, 0.6);
          f.userData.fish = i;
          g.add(f);
        });
        g.add(box(1.16, 0.08, 0.46, 0xe8d8b0, 0, 0.77, -0.1));
      }
      break;
    case 'piano':
      g.add(box(1.5, 1.3, 0.55, 0x3a2a2a, 0, 0.75, -0.2));
      g.add(box(1.4, 0.06, 0.3, 0xfaf6ee, 0, 0.82, 0.18));
      for (let k = 0; k < 9; k++) g.add(box(0.05, 0.04, 0.16, 0x1a1a1a, -0.6 + k * 0.15, 0.86, 0.12));
      g.add(box(1.0, 0.06, 0.45, 0x3a2a2a, 0, 0.45, 0.5));
      break;
    case 'fireplace':
      g.add(box(1.6, 1.3, 0.5, 0xc87a5a, 0, 0.75, -0.25));
      g.add(box(1.8, 0.1, 0.62, 0xf2ece0, 0, 1.43, -0.22));
      g.add(box(0.9, 0.7, 0.1, 0x2a1a1a, 0, 0.55, 0.0));
      {
        const fire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 8), glowMat(0xff8a2a, 2.2));
        fire.position.set(0, 0.42, 0.04);
        fire.userData.flame = true;
        glows.push(fire);
        g.add(fire);
      }
      g.add(box(0.5, 0.25, 0.04, 0xf2c94a, 0, 1.7, -0.4));
      break;
    default:
      g.add(box(0.6, 0.6, 0.6, 0xf2c94a, 0, 0.3, 0));
  }
  toonify(g);
  g.userData.glows = glows;
  return g;
}

// ---------------------------------------------------------------- tools
export function makeTool(kind) {
  const g = new THREE.Group();
  const handle = (len) => {
    const h = cyl(0.03, 0.035, len, 0x8a5a3a, 0, -len / 2, 0, 6);
    return h;
  };
  if (kind === 'axe') {
    g.add(handle(0.7));
    g.add(box(0.06, 0.2, 0.26, 0xb8c0c8, 0, -0.62, 0.12));
  } else if (kind === 'pick') {
    g.add(handle(0.7));
    const h = box(0.06, 0.06, 0.6, 0x9aa0a8, 0, -0.65, 0);
    g.add(h);
  } else if (kind === 'hoe') {
    g.add(handle(0.8));
    g.add(box(0.06, 0.06, 0.28, 0x9aa0a8, 0, -0.78, 0.12));
  } else if (kind === 'can') {
    g.add(cyl(0.12, 0.14, 0.24, 0x5aa0d8, 0, -0.2, 0.08, 10));
    const sp = cyl(0.02, 0.03, 0.3, 0x5aa0d8, 0, -0.18, 0.28, 6);
    sp.rotation.x = 1.0;
    g.add(sp);
  } else if (kind === 'rod') {
    const r = cyl(0.015, 0.025, 1.8, 0x6a4a2a, 0, -0.9, 0, 5);
    g.add(r);
    g.userData.tip = new THREE.Object3D();
    g.userData.tip.position.set(0, -1.8, 0);
    g.add(g.userData.tip);
  } else if (kind === 'net') {
    g.add(handle(1.0));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 4, 14), M(0xd8d8d8));
    ring.position.set(0, -1.15, 0);
    g.add(ring);
    const bag = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 10, 1, true), M(0xf7efe0, { mat: { transparent: true, opacity: 0.7, side: THREE.DoubleSide } }));
    bag.position.set(0, -1.15, 0.12);
    bag.rotation.x = -Math.PI / 2;
    g.add(bag);
  }
  toonify(g);
  return g;
}

// ---------------------------------------------------------------- bugs
export function makeBug(id) {
  const b = BUGS[id];
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 3, 6), b.glow ? glowMat(b.color, 2.2) : M(b.color));
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const wings = [];
  if (b.fly !== 'hop') {
    const ws = b.fly === 'flutter' ? 0.16 : 0.1;
    [-1, 1].forEach((s) => {
      const w = new THREE.Mesh(new THREE.CircleGeometry(ws, 8), M(b.wing, { mat: { side: THREE.DoubleSide, transparent: b.fly !== 'flutter', opacity: 0.75 } }));
      w.geometry.translate(s * ws, 0, 0);
      w.rotation.x = -Math.PI / 2;
      const p = new THREE.Group();
      p.add(w);
      p.userData.side = s;
      g.add(p);
      wings.push(p);
    });
  } else {
    [-1, 1].forEach((s) => {
      const leg = box(0.015, 0.015, 0.16, b.color, s * 0.05, -0.03, -0.03);
      leg.rotation.x = 0.5;
      g.add(leg);
    });
  }
  if (b.glow) {
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: 0.35, depthWrite: false }));
    g.add(halo);
  }
  g.userData.wings = wings;
  g.scale.setScalar(id === 'stagbeetle' ? 1.8 : 1.4);
  return g;
}

// ---------------------------------------------------------------- particles / fx helpers
export function makeEmojiSprite(emoji, size = 0.7) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const ctx = c.getContext('2d');
  ctx.font = '72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 48, 54);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.setScalar(size);
  return s;
}

export function makeCloud() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, fog: false });
  mat.userData.cozy = true;
  [[0, 0, 0, 3], [-3, -0.6, 0, 2.2], [3.2, -0.5, 0.4, 2.4], [1, 1.4, 0, 2]].forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat);
    p.position.set(x, y, z);
    p.scale.y = 0.6;
    g.add(p);
  });
  g.userData.mat = mat;
  return g;
}
