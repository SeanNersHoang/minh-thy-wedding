/**
 * Little Lotus Village (Làng Sen Nhỏ) — an endless cozy life game.
 * A homey island life with no NPCs: grow a garden, furnish and grow your house
 * (walk straight in, the roof lifts away), fish, catch bugs, forage, chop and mine. Saves to localStorage; plays forever.
 *
 * Files: village.html, css/village.css, js/village.js (game), js/village-world.js
 * (island + models), js/village-data.js (items, furniture, text), js/village-audio.js.
 */
import { THREE, installPostFX, makeChibi, toonify } from './engine-3d.js?v=30';
import * as D from './village-data.js?v=2';
import * as W from './village-world.js?v=2';
import { makeAudio } from './village-audio.js?v=1';

const SAVE_KEY = 'littleLotusVillage_v2';
const qs = new URLSearchParams(location.search);
const DEBUG = qs.has('debug');
const SEC_PER_MIN = qs.has('fast') ? 0.05 : 0.45; // real seconds per game minute (~9 min days)
const MOBILE = matchMedia('(hover: none) and (pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;

let lang = qs.get('lang') || localStorage.getItem('minhThyLang') || 'en';
if (lang !== 'vi') lang = 'en';
const tr = (o) => (o ? o[lang] || o.en : '');
const T = (k) => tr(D.UI[k]);
const info = (id) => D.itemInfo(id);
const nm = (id) => tr(info(id));
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const rand = Math.random;
const pick = (a) => a[Math.floor(rand() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

const audio = makeAudio();

// ---------------------------------------------------------------- state
let S = null;
function newState(who) {
  const r = W.houseRect(0);
  const cx = W.HOME.x;
  return {
    v: 1,
    who,
    day: 1,
    season: 0,
    year: 1,
    time: 360,
    coins: 500,
    energy: 100,
    inv: { bokchoy_seed: 12, carrot_seed: 4 },
    tiles: {},
    trees: {},
    rocks: {},
    forage: [],
    // a few starter pieces of furniture inside the house
    decor: [
      { id: 'bed', x: r.x0 + 1.5, z: r.z0 + 1.5, r: 0 },
      { id: 'floorlamp', x: r.x0 + 0.5, z: r.z0 + 0.5, r: 0 },
      { id: 'rug', x: cx + 0.5, z: r.z0 + 3.5, r: 0 },
      { id: 'table', x: cx + 2.5, z: r.z0 + 2.5, r: 0 },
      { id: 'chair', x: cx + 2.5, z: r.z0 + 1.5, r: 0 },
      { id: 'plant', x: r.x1 - 0.5, z: r.z0 + 0.5, r: 0 }
    ],
    home: { wall: 'cream', floor: 'oak', roof: 'red', outside: 'cream' },
    journal: { fish: {}, bug: {}, crop: {}, forage: {} },
    up: { house: 0, farm: 0, can: 0, axe: 0, pick: 0, rod: 0 },
    weather: 'sun',
    tomorrow: 'sun',
    letters: [],
    intro: false,
    sel: null,
    speedUntil: 0,
    earned: 0,
    seed: Math.floor(rand() * 1e9)
  };
}
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(S));
  } catch (_) {}
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (s && s.v === 1 && s.home) return s;
  } catch (_) {}
  return null;
}
const season = () => D.SEASONS[S.season].id;
const maxEnergy = () => 100 + S.up.house * 20;
const isNight = () => S.time >= 1170 || S.time < 375;
const festivalToday = () => D.FESTIVALS.find((f) => f.season === S.season && f.day === S.day);

function addItem(id, n = 1, quiet = false) {
  S.inv[id] = (S.inv[id] || 0) + n;
  const i = info(id);
  if (i.cat === 'fish') S.journal.fish[id] = (S.journal.fish[id] || 0) + n;
  if (i.cat === 'bug') S.journal.bug[id] = (S.journal.bug[id] || 0) + n;
  if (i.cat === 'forage') S.journal.forage[id] = (S.journal.forage[id] || 0) + n;
  if (!quiet) {
    toast(`${i.emoji} ${nm(id)}${n > 1 ? ' ×' + n : ''}`);
    popEmoji(i.emoji);
  }
  refreshHotbar();
}
function takeItem(id, n = 1) {
  if ((S.inv[id] || 0) < n) return false;
  S.inv[id] -= n;
  if (S.inv[id] <= 0) {
    delete S.inv[id];
    if (S.sel === id) S.sel = null;
  }
  refreshHotbar();
  return true;
}
const has = (id, n = 1) => (S.inv[id] || 0) >= n;
function useEnergy(n) {
  if (S.energy < n) {
    toast('😮‍💨 ' + T('tired'));
    audio.play('error');
    return false;
  }
  S.energy = Math.max(0, S.energy - n);
  return true;
}

// ---------------------------------------------------------------- DOM
const $ = (s) => document.querySelector(s);
const root = $('#vg-root');
const viewport = $('#vg-viewport');

// ---------------------------------------------------------------- renderer / scene
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3f0);
scene.fog = new THREE.Fog(0xbfe3f0, 80, 200);
const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 400);

const hemi = new THREE.HemisphereLight(0xfff6e0, 0x8a9a6a, 1.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 1.3);
sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
const SH = 20;
Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 120 });
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const playerLight = new THREE.PointLight(0xffd9a0, 0, 9, 1.6);
scene.add(playerLight);

installPostFX(scene, renderer, root);

function resize() {
  const w = viewport.clientWidth || innerWidth;
  const h = viewport.clientHeight || innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 50 : 38;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------- world
const terrain = W.buildTerrain(scene);
const obstacles = { circles: [], boxes: [] };

let homeMesh = null;
let houseFade = 1;
const houseLight = new THREE.PointLight(0xffd9a0, 0, 14, 1.4);
scene.add(houseLight);
function buildHome() {
  if (homeMesh) scene.remove(homeMesh);
  applyHomeStyle();
  homeMesh = W.makeHome(S.up.house);
  const r = W.houseRect(S.up.house);
  homeMesh.position.set(W.HOME.x, 0, r.z0 + r.d / 2);
  scene.add(homeMesh);
  // walls you can't walk through, with a gap for the doorway
  const { T, DW } = homeMesh.userData;
  const segW = (r.w + T * 2 - DW) / 2;
  obstacles.walls = [
    { x: W.HOME.x, z: r.z0 - T / 2, hw: r.w / 2 + T, hd: T / 2 },
    { x: r.x0 - T / 2, z: r.z0 + r.d / 2, hw: T / 2, hd: r.d / 2 + T },
    { x: r.x1 + T / 2, z: r.z0 + r.d / 2, hw: T / 2, hd: r.d / 2 + T },
    { x: W.HOME.x - DW / 2 - segW / 2, z: r.z1 + T / 2, hw: segW / 2, hd: T / 2 },
    { x: W.HOME.x + DW / 2 + segW / 2, z: r.z1 + T / 2, hw: segW / 2, hd: T / 2 }
  ];
  W.HOME.door.z = r.z1 + 0.9;
  houseLight.position.set(W.HOME.x, 2.3, r.z0 + r.d / 2);
  houseLight.distance = Math.max(r.w, r.d) * 1.3;
  houseFade = 1;
  collectWindows();
  setLampsDirty();
}
function applyHomeStyle() {
  const st = D.HOME_STYLE;
  const find = (k) => st[k].find((x) => x.id === S.home[k]) || st[k][0];
  W.houseMats.wallpaper.color.set(find('wall').color);
  W.houseMats.outside.color.set(find('outside').color);
  W.houseMats.outside.emissive.set(find('outside').color).multiplyScalar(0.22);
  W.houseMats.roof.color.set(find('roof').color);
  W.paintFloor(find('floor'));
}
const inside = () => W.inHouse(player.pos.x, player.pos.y, S.up.house);
const groundY = (x, z) => (S && W.inHouse(x, z, S.up.house) ? 0.12 : W.heightAt(x, z));
// The roof and the front wall lift away while you're indoors (or tucked behind the house)
function updateHouseFade(dt) {
  if (!homeMesh) return;
  const r = W.houseRect(S.up.house);
  const px = player.pos.x;
  const pz = player.pos.y;
  const behind = px > r.x0 - 1 && px < r.x1 + 1 && pz < r.z0 + 0.5 && pz > r.z0 - 4;
  const want = inside() || behind ? 0 : 1;
  if (Math.abs(houseFade - want) < 0.001) return;
  houseFade = want > houseFade ? Math.min(1, houseFade + dt * 4) : Math.max(0, houseFade - dt * 4);
  homeMesh.userData.fade.forEach((m) => {
    m.transparent = houseFade < 1;
    m.opacity = houseFade;
    m.depthWrite = houseFade > 0.9;
  });
  [homeMesh.userData.roofG, homeMesh.userData.frontG].forEach((g) => {
    g.visible = houseFade > 0.02;
    g.traverse((o) => o.userData.cozyOutline && (o.visible = houseFade > 0.95));
  });
}

const bin = W.makeBin();
bin.position.set(W.BIN.x, 0, W.BIN.z);
const bench = W.makeWorkbench();
bench.position.set(W.BENCH.x, 0, W.BENCH.z);
const mailbox = W.makeMailbox();
mailbox.position.set(W.MAILBOX.x, 0, W.MAILBOX.z);
scene.add(bin, bench, mailbox);
W.BRIDGES.forEach((b) => scene.add(W.makeBridge(b)));
scene.add(W.makeDock());
obstacles.boxes.push({ x: W.BIN.x, z: W.BIN.z, hw: 0.7, hd: 0.5 }, { x: W.BENCH.x, z: W.BENCH.z, hw: 0.95, hd: 0.5 });
obstacles.circles.push({ x: W.MAILBOX.x, z: W.MAILBOX.z, r: 0.35 });

// Bridge rails keep you on the bridge
W.BRIDGES.forEach((b) => {
  obstacles.boxes.push({ x: b.x, z: b.z - b.w / 2 - 0.05, hw: b.l / 2 - 0.6, hd: 0.12 }, { x: b.x, z: b.z + b.w / 2 + 0.05, hw: b.l / 2 - 0.6, hd: 0.12 });
});

// Street lamps along the paths
const lampBulbs = [];
const windowMats = [];
function collectWindows() {
  windowMats.length = 0;
  scene.traverse((o) => {
    if (o.userData.window) windowMats.push(o.material);
  });
}
(function placeLamps() {
  const spots = [];
  W.PATHS.forEach((p) => {
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i];
      const [bx, bz] = p[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      for (let d = 4; d < len; d += 11) {
        const t = d / len;
        const nx = -(bz - az) / len;
        const nz = (bx - ax) / len;
        const x = ax + (bx - ax) * t + nx * 1.7;
        const z = az + (bz - az) * t + nz * 1.7;
        if (!W.walkable(x, z) || W.nearBuilding(x, z, 0.8) || W.inFarm(x, z, 5) || W.onBridge(x, z)) continue;
        if (spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 6)) continue;
        spots.push([x, z]);
      }
    }
  });
  spots.forEach(([x, z]) => {
    const l = W.makeStreetLamp();
    l.position.set(x, W.heightAt(x, z), z);
    scene.add(l);
    l.traverse((o) => o.userData.lamp && lampBulbs.push(o.material));
    obstacles.circles.push({ x, z, r: 0.25 });
  });
})();

// Trees (fixed layout from a seed; their state lives in S.trees)
const TREES = [];
(function layoutTrees() {
  const r = W.rng(2024);
  const ok = (x, z, gap) =>
    W.rawHeight(x, z) > 0.0 &&
    W.islandD(x, z) < 0.93 &&
    W.pathD(x, z) > 2.2 &&
    !W.nearBuilding(x, z, 2.6) &&
    !(x > W.FARM.x0 - 2.5 && x < W.FARM.x0 + W.FARM.w + 2.5 && z > W.FARM.z0 - 7 && z < W.FARM.z0 + 21) &&
    Math.hypot(x - W.POND.x, z - W.POND.z) > W.POND.r + 2.5 &&
    !W.waterType(x + 2, z) && !W.waterType(x - 2, z) && !W.waterType(x, z + 2) && !W.waterType(x, z - 2) &&
    !TREES.some((t) => Math.hypot(t.x - x, t.z - z) < gap);
  [
    [-27, -13, 'orange'],
    [-5.5, -15, 'orange'],
    [7, 3, 'mango'],
    [28, 0, 'mango'],
    [-27, 3, 'orange']
  ].forEach(([x, z, f]) => TREES.push({ x, z, kind: 'fruit', fruit: f }));
  let guard = 0;
  while (TREES.length < 150 && guard++ < 20000) {
    const x = (r() - 0.5) * 118;
    const z = (r() - 0.5) * 118 + 4;
    const d = W.islandD(x, z);
    const forest = z < -27 || x < -44;
    const beach = d > 0.8;
    if (!forest && !beach && r() > 0.22) continue;
    if (!ok(x, z, forest ? 3.2 : 5)) continue;
    let kind = 'round';
    if (beach) kind = 'palm';
    else if (forest) kind = r() < 0.55 ? 'pine' : 'round';
    else kind = r() < 0.3 ? 'cherry' : 'round';
    TREES.push({ x, z, kind });
  }
})();
const treeMeshes = TREES.map((t, i) => {
  const m = W.makeTree(t.kind, i * 13 + 5, t.fruit);
  m.position.set(t.x, W.heightAt(t.x, t.z) - 0.02, t.z);
  m.rotation.y = (i * 1.7) % 6.28;
  scene.add(m);
  return m;
});

// Leaves between the camera and the player fade out so you can always see yourself
const fadeables = [];
function addFadeable(x, z, leaves, r, reach) {
  const parts = leaves.map((l) => {
    l.material.transparent = true;
    return { m: l.material, o: l.children.find((c) => c.userData.cozyOutline) };
  });
  fadeables.push({ x, z, r, reach, parts, f: 1 });
}
TREES.forEach((t, i) => addFadeable(t.x, t.z, treeMeshes[i].userData.leaves, 1.3, t.kind === 'pine' ? 4.2 : 3.6));

function updateFades(dt) {
  const px = player.pos.x;
  const pz = player.pos.y;
  for (const f of fadeables) {
    const dz = f.z - pz;
    const dx = Math.abs(f.x - px);
    if (dx > 9 || dz < -3 || dz > 9) {
      if (f.f === 1) continue;
    }
    const hide = dz > -0.6 && dz < f.reach && dx < f.r + 0.3 + Math.max(0, dz) * 0.1;
    const want = hide ? 0.25 : 1;
    if (Math.abs(f.f - want) < 0.01) continue;
    f.f = want > f.f ? Math.min(want, f.f + dt * 3) : Math.max(want, f.f - dt * 3);
    f.parts.forEach((p) => {
      p.m.opacity = f.f;
      p.m.depthWrite = f.f > 0.95;
      if (p.o) p.o.visible = f.f > 0.95;
    });
  }
}

// Rocks (quarry across the west bridge + a few in the forest)
const ROCKS = [];
(function layoutRocks() {
  const r = W.rng(99);
  let guard = 0;
  while (ROCKS.length < 26 && guard++ < 8000) {
    const quarry = ROCKS.length < 18;
    const x = quarry ? -44 - r() * 13 : (r() - 0.5) * 70;
    const z = quarry ? -26 + r() * 40 : -30 - r() * 18;
    if (!W.walkable(x, z) || W.rawHeight(x, z) < 0 || W.pathD(x, z) < 1.8 || W.islandD(x, z) > 0.9) continue;
    if (ROCKS.some((k) => Math.hypot(k.x - x, k.z - z) < 2.6) || TREES.some((t) => Math.hypot(t.x - x, t.z - z) < 2.4)) continue;
    ROCKS.push({ x, z });
  }
})();
const rockMeshes = [];
function rockOre(i) {
  const st = S.rocks[i];
  return st && st.ore !== undefined ? st.ore : null;
}
function buildRock(i) {
  if (rockMeshes[i]) scene.remove(rockMeshes[i]);
  const k = ROCKS[i];
  const m = W.makeRock(i * 7 + 3, rockOre(i));
  m.position.set(k.x, W.heightAt(k.x, k.z) - 0.05, k.z);
  scene.add(m);
  rockMeshes[i] = m;
  m.visible = !(S.rocks[i] && S.rocks[i].gone > 0);
}

// Clouds and stars
const clouds = [];
for (let i = 0; i < 9; i++) {
  const c = W.makeCloud();
  c.position.set((rand() - 0.5) * 200, 30 + rand() * 12, (rand() - 0.5) * 160 - 30);
  c.scale.setScalar(1 + rand());
  scene.add(c);
  clouds.push(c);
}
const stars = (() => {
  const n = 500;
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const e = 0.15 + rand() * 1.2;
    p[i * 3] = Math.cos(a) * Math.cos(e) * 180;
    p[i * 3 + 1] = Math.sin(e) * 180;
    p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 180;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const pts = new THREE.Points(g, m);
  scene.add(pts);
  return pts;
})();

// ---------------------------------------------------------------- particles
const particles = (() => {
  const N = 400;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const im = new THREE.InstancedMesh(geo, mat, N);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled = false;
  im.userData.noOutline = true;
  const list = [];
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) im.setColorAt(i, col.set(0xffffff));
  scene.add(im);
  return {
    burst(x, y, z, color, n = 8, { speed = 2.5, up = 3, size = 0.09, life = 0.8, grav = 9 } = {}) {
      for (let i = 0; i < n; i++) {
        if (list.length >= N) list.shift();
        const a = rand() * Math.PI * 2;
        const s = speed * (0.4 + rand() * 0.8);
        list.push({ x, y, z, vx: Math.cos(a) * s, vy: up * (0.5 + rand()), vz: Math.sin(a) * s, life, max: life, size: size * (0.7 + rand() * 0.6), color: Array.isArray(color) ? pick(color) : color, grav });
      }
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        p.vy -= p.grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
      for (let i = 0; i < N; i++) {
        const p = list[i];
        if (p) {
          dummy.position.set(p.x, p.y, p.z);
          dummy.scale.setScalar(p.size * Math.min(1, (p.life / p.max) * 2));
          dummy.rotation.set(p.life * 5, p.life * 3, 0);
          im.setColorAt(i, col.set(p.color));
        } else dummy.scale.setScalar(0);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      }
      im.count = Math.max(1, list.length);
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  };
})();

// Weather particles (rain / snow / petals) around the camera
const weatherFx = (() => {
  const N = 900;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rand() - 0.5) * 50;
    pos[i * 3 + 1] = rand() * 22;
    pos[i * 3 + 2] = (rand() - 0.5) * 50;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const dc = dot.getContext('2d');
  const grd = dc.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.6, 'rgba(255,255,255,0.9)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  dc.fillStyle = grd;
  dc.fillRect(0, 0, 32, 32);
  const m = new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.8, depthWrite: false, map: new THREE.CanvasTexture(dot) });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  scene.add(pts);
  let mode = null;
  return {
    set(newMode) {
      mode = newMode;
      pts.visible = !!mode;
      if (mode === 'rain') Object.assign(m, { size: 0.07, opacity: 0.55 }), m.color.set(0xcfe4ff);
      if (mode === 'snow') Object.assign(m, { size: 0.16, opacity: 0.95 }), m.color.set(0xffffff);
      if (mode === 'petals') Object.assign(m, { size: 0.13, opacity: 0.9 }), m.color.set(0xf7b8cc);
      if (mode === 'leaves') Object.assign(m, { size: 0.14, opacity: 0.9 }), m.color.set(0xe0862c);
      if (mode === 'fireflies') Object.assign(m, { size: 0.12, opacity: 0.9 }), m.color.set(0xfff27a);
    },
    update(dt, cx, cz, t) {
      if (!mode) return;
      const fall = { rain: 22, snow: 2.2, petals: 1.2, leaves: 1.5, fireflies: 0 }[mode];
      const count = { rain: N, snow: 700, petals: 120, leaves: 120, fireflies: 90 }[mode];
      g.setDrawRange(0, count);
      for (let i = 0; i < count; i++) {
        let y = pos[i * 3 + 1] - fall * dt;
        if (mode === 'fireflies') y = 0.6 + Math.sin(t * 0.8 + i) * 0.5 + (i % 5) * 0.2;
        else if (y < 0) y += 22;
        pos[i * 3 + 1] = y;
        if (mode !== 'rain') pos[i * 3] += Math.sin(t + i) * dt * 0.6;
      }
      if (mode === 'fireflies') m.opacity = 0.5 + Math.sin(t * 3) * 0.3;
      pts.position.set(cx, 0, cz);
      g.attributes.position.needsUpdate = true;
    }
  };
})();

// Fireworks
const fireworks = [];
function launchFirework() {
  const x = W.HOME.x + 14 + (rand() - 0.5) * 30;
  const z = 40 + rand() * 20;
  const y = 18 + rand() * 8;
  const c = pick([0xff5a5a, 0xffd34a, 0x5ac0f0, 0xb894f0, 0x7aef8a, 0xffffff]);
  fireworks.push({ x, z, y: 2, ty: y, c });
}
function updateFireworks(dt) {
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i];
    f.y += dt * 22;
    particles.burst(f.x, f.y, f.z, 0xfff0c0, 1, { speed: 0.2, up: -1, size: 0.15, life: 0.4, grav: 0 });
    if (f.y >= f.ty) {
      particles.burst(f.x, f.y, f.z, [f.c, 0xffffff], 60, { speed: 9, up: 6, size: 0.35, life: 1.6, grav: 3 });
      audio.play('firework');
      fireworks.splice(i, 1);
    }
  }
}

// ---------------------------------------------------------------- emoji sprites
const spriteCache = new Map();
function emojiSprite(e, size = 0.7) {
  if (!spriteCache.has(e)) {
    const s = W.makeEmojiSprite(e, 1);
    spriteCache.set(e, s.material);
  }
  const s = new THREE.Sprite(spriteCache.get(e).clone());
  s.scale.setScalar(size);
  return s;
}
const floaters = [];
function floatEmoji(e, x, y, z, { size = 0.7, rise = 1.2, life = 1.2 } = {}) {
  const s = emojiSprite(e, size);
  s.position.set(x, y, z);
  scene.add(s);
  floaters.push({ s, life, max: life, rise });
}
function popEmoji(e) {
  floatEmoji(e, player.pos.x, player.y + 2.4, player.pos.z, { size: 0.75 });
}
function updateFloaters(dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.life -= dt;
    f.s.position.y += f.rise * dt;
    f.s.material.opacity = Math.min(1, (f.life / f.max) * 2.5);
    if (f.life <= 0) {
      scene.remove(f.s);
      f.s.material.dispose();
      floaters.splice(i, 1);
    }
  }
}

// ---------------------------------------------------------------- characters
function makeCharacter(opts) {
  const c = makeChibi(opts);
  c.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return c;
}

const player = {
  mesh: null,
  pos: new THREE.Vector2(W.HOME.door.x, W.HOME.door.z + 1),
  y: 0,
  dir: new THREE.Vector2(0, 1),
  vel: 0,
  anim: null,
  tool: null,
  toolKind: null,
  walkT: 0,
  fishing: null
};

function setTool(kind) {
  const arm = player.mesh.userData.arms[0];
  if (player.tool) {
    player.tool.parent.remove(player.tool);
    player.tool = null;
  }
  player.toolKind = kind;
  if (!kind) return;
  const t = W.makeTool(kind);
  t.position.set(0, -0.33, 0.04);
  t.rotation.x = kind === 'can' || kind === 'rod' ? 0 : -1.25;
  if (kind === 'rod') t.rotation.x = -1.9;
  if (kind === 'net') t.rotation.x = -1.4;
  arm.add(t);
  player.tool = t;
}

// ---------------------------------------------------------------- farm tiles
const tileViews = new Map(); // key -> { tile, crop, stage, dead }
const tkey = (i, j) => i + ',' + j;
function tileCenter(i, j) {
  return { x: W.FARM.x0 + i + 0.5, z: W.FARM.z0 + j + 0.5 };
}
function tileAt(x, z) {
  if (!W.inFarm(x, z, S.up.farm)) return null;
  const i = Math.floor(x - W.FARM.x0);
  const j = Math.floor(z - W.FARM.z0);
  return { i, j, key: tkey(i, j) };
}
function cropStage(t) {
  if (!t.c) return -1;
  const c = D.CROPS[t.c];
  const r = t.a / c.days;
  if (r >= 1) return 3;
  if (r <= 0) return 0;
  return r < 0.5 ? 1 : 2;
}
function refreshTile(key) {
  const t = S.tiles[key];
  let v = tileViews.get(key);
  const [i, j] = key.split(',').map(Number);
  const c = tileCenter(i, j);
  if (!t) {
    if (v) {
      scene.remove(v.tile);
      if (v.crop) scene.remove(v.crop);
      tileViews.delete(key);
    }
    return;
  }
  if (!v) {
    v = { tile: W.makeTile(), crop: null, stage: -2, dead: false, cid: null };
    v.tile.position.set(c.x, W.heightAt(c.x, c.z) + 0.02, c.z);
    scene.add(v.tile);
    tileViews.set(key, v);
  }
  v.tile.material.color.set(t.w ? 0x6a4430 : season() === 'winter' ? 0xa88a74 : 0x9a6a44);
  const st = cropStage(t);
  if (st !== v.stage || !!t.dead !== v.dead || t.c !== v.cid) {
    if (v.crop) scene.remove(v.crop);
    v.crop = null;
    if (t.c) {
      v.crop = W.makeCrop(t.c, st, t.dead);
      v.crop.position.set(c.x, v.tile.position.y + 0.04, c.z);
      v.crop.rotation.y = (i * 7 + j * 3) % 6;
      scene.add(v.crop);
    }
    v.stage = st;
    v.dead = !!t.dead;
    v.cid = t.c;
  }
}
function refreshAllTiles() {
  [...tileViews.keys()].forEach((k) => S.tiles[k] || refreshTile(k));
  Object.keys(S.tiles).forEach(refreshTile);
}

// farm border fence (grows with the farm)
let farmFence = null;
function buildFarmFence() {
  if (farmFence) scene.remove(farmFence);
  farmFence = new THREE.Group();
  const rows = W.farmRows(S.up.farm);
  const x0 = W.FARM.x0 - 0.5;
  const x1 = W.FARM.x0 + W.FARM.w + 0.5;
  const z0 = W.FARM.z0 - 0.5;
  const z1 = W.FARM.z0 + rows + 0.5;
  const post = (x, z) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.14), W.M(0xd8c8a8));
    p.position.set(x, 0.35, z);
    p.castShadow = true;
    farmFence.add(p);
  };
  const rail = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.07), W.M(0xd8c8a8));
    r.position.set((ax + bx) / 2, 0.5, (az + bz) / 2);
    r.rotation.y = -Math.atan2(bz - az, bx - ax);
    farmFence.add(r);
  };
  for (let x = x0; x <= x1 + 0.01; x += 2) {
    post(x, z1);
  }
  for (let z = z0; z <= z1 + 0.01; z += 2) {
    post(x0, z);
    post(x1, z);
  }
  rail(x0, z0, x0, z1);
  rail(x1, z0, x1, z1);
  // south side with a gap in the middle for the gate
  const mid = (x0 + x1) / 2;
  rail(x0, z1, mid - 1, z1);
  rail(mid + 1, z1, x1, z1);
  toonify(farmFence);
  scene.add(farmFence);
  obstacles.fence = [
    { x: x0, z: (z0 + z1) / 2, hw: 0.1, hd: (z1 - z0) / 2 - 1.2 },
    { x: x1, z: (z0 + z1) / 2, hw: 0.1, hd: (z1 - z0) / 2 - 1.2 },
    { x: (x0 + mid - 1) / 2, z: z1, hw: (mid - 1 - x0) / 2, hd: 0.1 },
    { x: (mid + 1 + x1) / 2, z: z1, hw: (x1 - mid - 1) / 2, hd: 0.1 }
  ];
}

// ---------------------------------------------------------------- decor
const decorViews = [];
function addDecorView(d) {
  const m = W.makeDecor(d.id);
  m.position.set(d.x, groundY(d.x, d.z), d.z);
  m.rotation.y = d.r || 0;
  scene.add(m);
  decorViews.push({ d, m });
  m.traverse((o) => o.userData.lamp && lampBulbs.push(o.material));
}
function rebuildDecor() {
  decorViews.forEach((v) => scene.remove(v.m));
  decorViews.length = 0;
  S.decor.forEach(addDecorView);
}
function rating() {
  let r = 0;
  S.decor.forEach((d) => (r += (D.DECOR[d.id] || {}).pts || 0));
  r += S.up.house * 5 + S.up.farm * 2;
  Object.entries(S.home).forEach(([k, v]) => v !== D.HOME_STYLE[k][0].id && (r += 2));
  return r;
}

// ---------------------------------------------------------------- forage
const forageViews = [];
function rebuildForage() {
  forageViews.forEach((v) => scene.remove(v.m));
  forageViews.length = 0;
  S.forage.forEach((f) => {
    const m = W.makeForage(f.id);
    m.position.set(f.x, W.heightAt(f.x, f.z) + (f.id === 'lotus' ? 0 : 0.0), f.z);
    if (f.id === 'lotus') m.position.y = W.WL + 0.02;
    m.rotation.y = rand() * 6;
    scene.add(m);
    forageViews.push({ f, m });
  });
}
function spawnForage() {
  const s = season();
  const out = [];
  const tries = (n, area, ids) => {
    let g = 0;
    let made = 0;
    while (made < n && g++ < 400) {
      const p = area();
      if (!p) continue;
      const [x, z] = p;
      if (!W.walkable(x, z) && ids[0] !== 'lotus') continue;
      if (W.nearBuilding(x, z, 1) || W.inFarm(x, z, S.up.farm) || TREES.some((t) => Math.hypot(t.x - x, t.z - z) < 1.2)) continue;
      out.push({ id: pick(ids), x, z });
      made++;
    }
  };
  // beach
  const beach = () => {
    const a = rand() * Math.PI * 2;
    const d = 0.87 + rand() * 0.07;
    const x = W.ISLAND.cx + Math.cos(a) * 58 * d;
    const z = W.ISLAND.cz + Math.sin(a) * 58 * d;
    return W.islandD(x, z) > 0.86 && W.rawHeight(x, z) > W.WL + 0.15 ? [x, z] : null;
  };
  tries(7, beach, ['shell', 'shell', 'shell', 'starfish', 'coral']);
  if (rand() < 0.35) tries(1, beach, ['bottle']);
  // forest floor
  const forest = () => [(rand() - 0.5) * 100, -28 - rand() * 22];
  const forestIds = { spring: ['mushroom', 'daisy'], summer: ['berries', 'berries', 'mushroom'], fall: ['mushroom', 'chestnut', 'pinecone'], winter: ['holly', 'pinecone'] }[s];
  tries(7, forest, forestIds);
  // meadows
  const meadow = () => [(rand() - 0.5) * 90, (rand() - 0.5) * 60];
  const meadowIds = { spring: ['daisy', 'apricot', 'daisy'], summer: ['daisy', 'berries'], fall: ['chestnut', 'mushroom'], winter: ['holly'] }[s];
  tries(6, meadow, meadowIds);
  // lotus on the pond in summer
  if (s === 'summer') {
    for (let k = 0; k < 3; k++) {
      const a = rand() * Math.PI * 2;
      out.push({ id: 'lotus', x: W.POND.x + Math.cos(a) * (W.POND.r - 1.2), z: W.POND.z + Math.sin(a) * (W.POND.r - 1.2) });
    }
  }
  S.forage = out;
}

// ---------------------------------------------------------------- bugs
const bugs = [];
function bugCandidates() {
  const s = season();
  const night = isNight();
  return Object.entries(D.BUGS).filter(([, b]) => b.seasons.includes(s) && (b.time === 'any' || (b.time === 'night') === night));
}
const WATER_SPOTS = [];
for (let a = 0; a < Math.PI * 2; a += 0.5) WATER_SPOTS.push([W.POND.x + Math.cos(a) * (W.POND.r + 1.2), W.POND.z + Math.sin(a) * (W.POND.r + 1.2)]);
for (let z = -50; z < 40; z += 6) {
  const x = -34;
  for (let dx = -8; dx <= 8; dx += 1) {
    if (W.walkable(x + dx, z) && (W.waterType(x + dx + 1.2, z) || W.waterType(x + dx - 1.2, z))) {
      WATER_SPOTS.push([x + dx, z]);
      break;
    }
  }
}
function spawnBug() {
  const list = bugCandidates();
  if (!list.length) return;
  let tot = 0;
  list.forEach(([, b]) => (tot += b.w));
  let r = rand() * tot;
  let id = list[0][0];
  for (const [k, b] of list) {
    r -= b.w;
    if (r <= 0) {
      id = k;
      break;
    }
  }
  const b = D.BUGS[id];
  let x;
  let z;
  if (b.near === 'water') {
    const near = WATER_SPOTS.filter(([wx, wz]) => Math.hypot(wx - player.pos.x, wz - player.pos.y) < 30);
    if (!near.length) return;
    [x, z] = pick(near);
  } else {
    const a = rand() * Math.PI * 2;
    const d = 8 + rand() * 14;
    x = player.pos.x + Math.cos(a) * d;
    z = player.pos.y + Math.sin(a) * d;
  }
  if (!W.walkable(x, z)) return;
  const m = W.makeBug(id);
  scene.add(m);
  bugs.push({ id, m, x, z, y: b.fly === 'hop' ? 0.05 : 0.8 + rand() * 0.6, hx: x, hz: z, t: rand() * 10, tx: x, tz: z, flee: 0, hop: 0, vy: 0 });
}
function removeBug(b) {
  scene.remove(b.m);
  bugs.splice(bugs.indexOf(b), 1);
}
let bugTimer = 0;
function updateBugs(dt) {
  bugTimer -= dt;
  const target = S.weather === 'rain' ? 2 : season() === 'winter' ? 3 : isNight() ? 6 : 9;
  if (bugTimer <= 0) {
    bugTimer = 1.5;
    if (bugs.length < target) spawnBug();
    // remove bugs far away or out of their time
    bugs.slice().forEach((b) => {
      const bd = D.BUGS[b.id];
      const wrongTime = bd.time !== 'any' && (bd.time === 'night') !== isNight();
      if (Math.hypot(b.x - player.pos.x, b.z - player.pos.y) > 40 || (wrongTime && rand() < 0.3)) removeBug(b);
    });
  }
  const pspeed = player.vel;
  bugs.slice().forEach((b) => {
    const bd = D.BUGS[b.id];
    b.t += dt;
    const pd = Math.hypot(b.x - player.pos.x, b.z - player.pos.y);
    if (!b.flee && pd < 3.4 && pspeed > 5.2) b.flee = 1;
    if (b.flee) {
      const dx = b.x - player.pos.x;
      const dz = b.z - player.pos.y;
      const d = Math.hypot(dx, dz) || 1;
      b.x += (dx / d) * 7 * dt;
      b.z += (dz / d) * 7 * dt;
      b.y += 3 * dt;
      b.flee += dt;
      if (b.flee > 2.5) removeBug(b);
    } else if (bd.fly === 'hop') {
      b.hop -= dt;
      if (b.hop <= 0 && b.y <= 0.06) {
        b.hop = 1 + rand() * 2;
        b.vy = 3;
        const a = rand() * Math.PI * 2;
        b.tx = b.x + Math.cos(a) * 1.2;
        b.tz = b.z + Math.sin(a) * 1.2;
        if (Math.hypot(b.tx - b.hx, b.tz - b.hz) > 4) {
          b.tx = b.hx;
          b.tz = b.hz;
        }
      }
      if (b.y > 0.05 || b.vy > 0) {
        b.vy -= 12 * dt;
        b.y = Math.max(0.05, b.y + b.vy * dt);
        b.x += (b.tx - b.x) * dt * 2;
        b.z += (b.tz - b.z) * dt * 2;
      }
    } else {
      if (Math.hypot(b.tx - b.x, b.tz - b.z) < 0.2 || rand() < dt * 0.3) {
        b.tx = b.hx + (rand() - 0.5) * 6;
        b.tz = b.hz + (rand() - 0.5) * 6;
      }
      const sp = bd.fly === 'flutter' ? 1.1 : 2.2;
      const dx = b.tx - b.x;
      const dz = b.tz - b.z;
      const d = Math.hypot(dx, dz) || 1;
      b.x += (dx / d) * sp * dt;
      b.z += (dz / d) * sp * dt;
      b.y = 0.9 + Math.sin(b.t * (bd.fly === 'flutter' ? 3 : 1.5)) * 0.35 + (bd.fly === 'flutter' ? Math.sin(b.t * 9) * 0.05 : 0);
      b.m.rotation.y = Math.atan2(dx, dz);
    }
    b.m.position.set(b.x, W.heightAt(b.x, b.z) + b.y, b.z);
    b.m.userData.wings.forEach((w) => (w.rotation.z = w.userData.side * Math.sin(b.t * (bd.fly === 'flutter' ? 16 : 40)) * 0.9));
  });
}

// ---------------------------------------------------------------- input
const keys = new Set();
const joy = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };
let actionQueued = false;
addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  audio.unlock();
  const k = e.key.toLowerCase();
  if (panelOpen()) {
    if (k === 'escape') closePanel();
    else if ((k === ' ' || k === 'e' || k === 'enter') && dialog.open) {
      e.preventDefault();
      dialogAdvance();
    }
    return;
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (k === ' ' || k === 'e' || k === 'enter') actionQueued = true;
  if (k === 'b' || k === 'i' || k === 'tab') {
    e.preventDefault();
    openBag();
  }
  if (k === 'j') openJournal();
  if (k === 'q') cycleSel(-1);
  if (k === 'r') cycleSel(1);
  if (/^[0-9]$/.test(k)) selectHotbar(Number(k));
  if (k === '-' || k === '_') zoom = clamp(zoom + 1.5, 9, 24);
  if (k === '=' || k === '+') zoom = clamp(zoom - 1.5, 9, 24);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

const joyEl = $('#vg-joy');
const joyKnob = $('#vg-joy-knob');
viewport.addEventListener('touchstart', (e) => {
  audio.unlock();
  if (panelOpen()) return;
  for (const t of e.changedTouches) {
    if (!joy.active && t.clientX < innerWidth * 0.6) {
      joy.active = true;
      joy.id = t.identifier;
      joy.ox = t.clientX;
      joy.oy = t.clientY;
      joy.x = joy.y = 0;
      joyEl.style.left = t.clientX + 'px';
      joyEl.style.top = t.clientY + 'px';
      joyEl.classList.add('on');
    }
  }
  if (e.touches.length === 2) pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
}, { passive: true });
let pinch = 0;
viewport.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2 && pinch) {
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    zoom = clamp(zoom * (pinch / d), 9, 24);
    pinch = d;
    joy.active = false;
    joyEl.classList.remove('on');
    return;
  }
  for (const t of e.changedTouches) {
    if (t.identifier === joy.id && joy.active) {
      let dx = t.clientX - joy.ox;
      let dy = t.clientY - joy.oy;
      const d = Math.hypot(dx, dy);
      const R = 55;
      if (d > R) {
        dx *= R / d;
        dy *= R / d;
      }
      joy.x = dx / R;
      joy.y = dy / R;
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  }
}, { passive: true });
const endTouch = (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === joy.id) {
      joy.active = false;
      joy.x = joy.y = 0;
      joyKnob.style.transform = '';
      joyEl.classList.remove('on');
    }
  }
  if (e.touches.length < 2) pinch = 0;
};
viewport.addEventListener('touchend', endTouch);
viewport.addEventListener('touchcancel', endTouch);
viewport.addEventListener('wheel', (e) => {
  zoom = clamp(zoom + Math.sign(e.deltaY) * 1.2, 9, 24);
  e.preventDefault();
}, { passive: false });
viewport.addEventListener('mousedown', () => audio.unlock());

$('#vg-action').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  actionQueued = true;
});

// ---------------------------------------------------------------- targeting
let currentTarget = null;
function front(dist = 1.0) {
  return { x: player.pos.x + player.dir.x * dist, z: player.pos.y + player.dir.y * dist };
}
function inFront(x, z, range, minDot = 0.15) {
  const dx = x - player.pos.x;
  const dz = z - player.pos.y;
  const d = Math.hypot(dx, dz);
  if (d > range) return false;
  if (d < 0.9) return true;
  return (dx * player.dir.x + dz * player.dir.y) / d > minDot;
}
function nearestBy(list, getXZ, range, minDot) {
  let best = null;
  let bd = 1e9;
  list.forEach((o) => {
    const [x, z] = getXZ(o);
    if (!inFront(x, z, range, minDot)) return;
    const d = Math.hypot(x - player.pos.x, z - player.pos.y);
    if (d < bd) {
      bd = d;
      best = o;
    }
  });
  return best;
}
function decorAt(x, z, r = 0.6, flat = null) {
  return S.decor.find((d) => Math.abs(d.x - x) < r && Math.abs(d.z - z) < r && (flat === null || !!(D.DECOR[d.id] || {}).flat === flat));
}
function placeSpot() {
  const f = front(1.3);
  return { x: Math.floor(f.x) + 0.5, z: Math.floor(f.z) + 0.5 };
}
function canPlace(id, x, z) {
  const dd = D.DECOR[id];
  const inH = W.inHouse(x, z, S.up.house);
  if (inH !== inside()) return false; // no placing through a wall
  if (inH) {
    if (dd.farm) return false;
    const r = W.houseRect(S.up.house);
    if (Math.abs(x - W.HOME.x) < 1.2 && z > r.z1 - 1.2) return false; // keep the doorway clear
  } else {
    if (!W.walkable(x, z) || W.onBridge(x, z)) return false;
    if (W.inFarm(x, z, S.up.farm)) {
      if (!dd.farm && !dd.flat) return false;
      const t = tileAt(x, z);
      if (t && S.tiles[t.key]) return false;
    } else if (dd.farm) return false;
    if (W.inHouse(x, z, S.up.house, -1.2)) return false;
  }
  // rugs and paths can go under furniture, and furniture on top of them
  if (decorAt(x, z, 0.9, !!dd.flat)) return false;
  if (!dd.flat && blockedAt(x, z, 0.4, true)) return false;
  if (Math.hypot(x - player.pos.x, z - player.pos.y) < 0.6 && !dd.flat) return false;
  return true;
}
function findTarget() {
  if (player.fishing) return { act: player.fishing.state === 'bite' ? 'reel' : 'fish' };
  // your bed
  const beds = S.decor.filter((d) => d.id === 'bed');
  const bed = nearestBy(beds, (d) => [d.x - Math.sin(d.r || 0) * 0.45, d.z - Math.cos(d.r || 0) * 0.45], 1.9, 0.1);
  if (bed && !(S.sel && D.DECOR[S.sel])) return { act: 'sleep', bed };
  // places
  const places = [
    { act: 'sell', x: W.BIN.x, z: W.BIN.z + 0.4, r: 1.6 },
    { act: 'craft', x: W.BENCH.x, z: W.BENCH.z + 0.4, r: 1.7 },
    { act: 'mail', x: W.MAILBOX.x, z: W.MAILBOX.z, r: 1.4 }
  ];
  const pl = places.find((q) => Math.hypot(q.x - player.pos.x, q.z - player.pos.y) < q.r);
  if (pl) return { act: pl.act };
  // bugs
  const b = nearestBy(bugs.filter((x) => !x.flee), (x) => [x.x, x.z], 2.4, 0.2);
  if (b) return { act: 'net', bug: b };
  // forage
  const fo = nearestBy(forageViews, (v) => [v.f.x, v.f.z], 1.6, -0.2);
  if (fo) return { act: 'pick', forage: fo };
  // placing decor
  const sel = S.sel;
  if (sel && D.DECOR[sel] && has(sel)) {
    const ps = placeSpot();
    if (canPlace(sel, ps.x, ps.z)) return { act: 'place', spot: ps, id: sel };
  }
  // farm tiles
  const f = front(0.95);
  const tl = tileAt(f.x, f.z);
  if (tl && !decorAt(tileCenter(tl.i, tl.j).x, tileCenter(tl.i, tl.j).z, 0.4)) {
    const t = S.tiles[tl.key];
    if (!t) return { act: 'till', tile: tl };
    if (t.dead) return { act: 'clear', tile: tl };
    if (t.c && cropStage(t) === 3) return { act: 'harvest', tile: tl };
    if (!t.c) {
      const seed = seedToPlant();
      if (seed) return { act: 'plant', tile: tl, seed };
    }
    if (!t.w) return { act: 'water', tile: tl };
  }
  // trees
  const tr0 = nearestBy(
    TREES.map((t, i) => ({ t, i })).filter(({ i }) => !treeState(i).stump),
    ({ t }) => [t.x, t.z],
    1.9,
    0.35
  );
  if (tr0) {
    const st = treeState(tr0.i);
    if (tr0.t.kind === 'fruit') return st.fruit > 0 ? { act: 'shake', tree: tr0.i } : null;
    return { act: 'chop', tree: tr0.i };
  }
  // rocks
  const rk = nearestBy(
    ROCKS.map((r, i) => ({ r, i })).filter(({ i }) => !(S.rocks[i] && S.rocks[i].gone > 0)),
    ({ r }) => [r.x, r.z],
    2.0,
    0.35
  );
  if (rk) return { act: 'mine', rock: rk.i };
  // decor to pick back up
  const fd = front(1.0);
  const cx0 = Math.floor(fd.x) + 0.5;
  const cz0 = Math.floor(fd.z) + 0.5;
  const dc = decorAt(cx0, cz0, 0.6, false) || decorAt(fd.x, fd.z, 0.7, false) || decorAt(cx0, cz0, 0.6, true);
  if (dc) return { act: 'remove', decor: dc };
  // water
  for (let d = 1.2; d <= 3.2; d += 0.5) {
    const q = front(d);
    const wt = W.waterType(q.x, q.z);
    if (wt) return { act: 'fish', water: wt, x: q.x, z: q.z };
  }
  return null;
}
function treeState(i) {
  if (!S.trees[i]) S.trees[i] = { stump: 0, fruit: TREES[i].kind === 'fruit' ? 3 : 0, hp: 0 };
  return S.trees[i];
}
function seedToPlant() {
  const s = season();
  if (S.sel && S.sel.endsWith('_seed') && has(S.sel)) return S.sel;
  if (S.sel && S.sel !== 'hands') return null;
  return Object.keys(S.inv).find((k) => k.endsWith('_seed') && D.CROPS[k.slice(0, -5)].seasons.includes(s)) || null;
}

// ---------------------------------------------------------------- actions
function startAnim(kind, dur, onHit, hitAt = 0.55) {
  player.anim = { kind, t: 0, dur, onHit, hitAt, hit: false };
}
function doAction() {
  if (player.anim) return;
  const tg = findTarget();
  if (!tg) return;
  const a = tg.act;
  if (a === 'reel' || (a === 'fish' && player.fishing)) return reel();
  if (a === 'sleep') return askSleep();
  if (a === 'sell') return openSell();
  if (a === 'craft') return openCraft();
  if (a === 'mail') return openMail();
  if (a === 'net') {
    setTool('net');
    audio.play('swish');
    return startAnim('net', 0.45, () => {
      const b = tg.bug;
      if (bugs.includes(b) && !b.flee && Math.hypot(b.x - player.pos.x, b.z - player.pos.y) < 2.8 && rand() < 0.92) {
        removeBug(b);
        audio.play('catch');
        addItem(b.id);
        particles.burst(b.x, player.y + 1, b.z, 0xffffff, 8, { size: 0.06 });
      } else {
        if (bugs.includes(b)) b.flee = 1;
        audio.play('miss');
        toast('💨 ' + T('bugFled'));
      }
    }, 0.4);
  }
  if (a === 'pick') {
    return startAnim('pick', 0.35, () => {
      const v = tg.forage;
      if (!forageViews.includes(v)) return;
      scene.remove(v.m);
      forageViews.splice(forageViews.indexOf(v), 1);
      S.forage.splice(S.forage.indexOf(v.f), 1);
      audio.play('pick');
      if (v.f.id === 'bottle') return readBottle();
      addItem(v.f.id);
    });
  }
  if (a === 'place') {
    const { spot, id } = tg;
    if (!takeItem(id)) return;
    const d = { id, x: spot.x, z: spot.z, r: Math.round(Math.atan2(player.dir.x, player.dir.y) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI };
    S.decor.push(d);
    addDecorView(d);
    audio.play('thud');
    particles.burst(spot.x, 0.2, spot.z, 0xd8c8a8, 10);
    if (!has(id)) S.sel = null;
    refreshHotbar();
    return;
  }
  if (a === 'remove') {
    const d = tg.decor;
    S.decor.splice(S.decor.indexOf(d), 1);
    const v = decorViews.find((x) => x.d === d);
    if (v) {
      scene.remove(v.m);
      decorViews.splice(decorViews.indexOf(v), 1);
    }
    addItem(d.id, 1);
    audio.play('pick');
    return;
  }
  if (a === 'till') {
    if (!useEnergy(2)) return;
    setTool('hoe');
    return startAnim('swing', 0.5, () => {
      S.tiles[tg.tile.key] = { w: S.weather !== 'sun', c: null, a: 0 };
      refreshTile(tg.tile.key);
      const c = tileCenter(tg.tile.i, tg.tile.j);
      particles.burst(c.x, 0.15, c.z, [0x8a5a3a, 0x6a4430], 10, { speed: 1.6 });
      audio.play('dig');
    });
  }
  if (a === 'plant') {
    if (!takeItem(tg.seed)) return;
    const t = S.tiles[tg.tile.key];
    t.c = tg.seed.slice(0, -5);
    t.a = 0;
    t.dead = false;
    refreshTile(tg.tile.key);
    audio.play('plant');
    const c = tileCenter(tg.tile.i, tg.tile.j);
    particles.burst(c.x, 0.2, c.z, 0x7fc65a, 5, { speed: 0.8, up: 2 });
    return startAnim('pick', 0.3);
  }
  if (a === 'water') {
    if (!useEnergy(1)) return;
    setTool('can');
    return startAnim('water', 0.7, () => {
      audio.play('water');
      const keysToWater = [tg.tile];
      const lvl = S.up.can;
      if (lvl > 0) {
        // upgraded cans water a line (2, 3) or a 3x3 square
        const dx = Math.round(player.dir.x);
        const dz = Math.round(player.dir.y);
        const extra = lvl >= 3 ? [] : Array.from({ length: lvl }, (_, k) => [tg.tile.i + dx * (k + 1), tg.tile.j + dz * (k + 1)]);
        if (lvl >= 3) for (let a1 = -1; a1 <= 1; a1++) for (let b1 = -1; b1 <= 1; b1++) extra.push([tg.tile.i + a1 + dx, tg.tile.j + b1 + dz]);
        extra.forEach(([i, j]) => keysToWater.push({ i, j, key: tkey(i, j) }));
      }
      keysToWater.forEach((k) => {
        const t = S.tiles[k.key];
        if (!t) return;
        t.w = true;
        refreshTile(k.key);
        const c = tileCenter(k.i, k.j);
        particles.burst(c.x, 0.5, c.z, [0x7ac8f0, 0xbfe8ff], 6, { speed: 0.8, up: 1.2, size: 0.07 });
      });
    }, 0.45);
  }
  if (a === 'harvest') {
    return startAnim('pick', 0.35, () => {
      const t = S.tiles[tg.tile.key];
      const c = D.CROPS[t.c];
      const n = c.kind === 'bush' || c.kind === 'stalk' ? 1 + (rand() < 0.35 ? 1 : 0) : 1;
      addItem(t.c, n);
      S.journal.crop[t.c] = (S.journal.crop[t.c] || 0) + n;
      if (c.regrow) t.a = c.days - c.regrow;
      else {
        t.c = null;
        t.a = 0;
      }
      refreshTile(tg.tile.key);
      audio.play('pick');
      const cc = tileCenter(tg.tile.i, tg.tile.j);
      particles.burst(cc.x, 0.4, cc.z, c.fruit, 8, { speed: 1.2 });
    });
  }
  if (a === 'clear') {
    return startAnim('pick', 0.3, () => {
      const t = S.tiles[tg.tile.key];
      t.c = null;
      t.dead = false;
      refreshTile(tg.tile.key);
      audio.play('rustle');
    });
  }
  if (a === 'chop') {
    if (!useEnergy(3)) return;
    setTool('axe');
    return startAnim('swing', 0.5, () => {
      const st = treeState(tg.tree);
      const m = treeMeshes[tg.tree];
      st.hp = (st.hp || 0) + 1;
      audio.play('chop');
      shakeTree(tg.tree, 0.25);
      const t = TREES[tg.tree];
      particles.burst(t.x, 0.9, t.z, [0xc9a06a, 0x8a6a4a], 8, { speed: 2 });
      const need = [5, 4, 3, 2][S.up.axe];
      if (st.hp >= need) {
        st.hp = 0;
        st.stump = 4;
        m.userData.leaves.forEach((l) => (l.visible = false));
        m.children.forEach((c) => c !== m.userData.stump && c !== m.userData.ring && (c.visible = false));
        m.userData.stump.visible = true;
        m.userData.ring.visible = true;
        audio.play('thud');
        particles.burst(t.x, 2, t.z, LEAF_COL(), 24, { speed: 3, up: 3, size: 0.14, life: 1.2, grav: 4 });
        addItem('wood', 3 + Math.floor(rand() * 3));
        if (rand() < 0.1) addItem(t.kind === 'pine' ? 'pinecone' : 'chestnut');
        rebuildObstacles();
      }
    });
  }
  if (a === 'shake') {
    return startAnim('shake', 0.6, () => {
      const st = treeState(tg.tree);
      const t = TREES[tg.tree];
      shakeTree(tg.tree, 0.6);
      audio.play('rustle');
      addItem(t.fruit, st.fruit);
      st.fruit = 0;
      treeMeshes[tg.tree].userData.fruit.forEach((f) => (f.visible = false));
    }, 0.3);
  }
  if (a === 'mine') {
    if (!useEnergy(3)) return;
    setTool('pick');
    return startAnim('swing', 0.5, () => {
      if (!S.rocks[tg.rock]) S.rocks[tg.rock] = { gone: 0, hp: 0 };
      const st = S.rocks[tg.rock];
      st.hp = (st.hp || 0) + 1;
      const k = ROCKS[tg.rock];
      audio.play('mine');
      particles.burst(k.x, 0.7, k.z, [0x9a9a96, 0xc8c2b8], 8, { speed: 2 });
      rockMeshes[tg.rock].position.x = k.x + 0.08;
      setTimeout(() => (rockMeshes[tg.rock].position.x = k.x), 80);
      const need = [4, 3, 2, 1][S.up.pick];
      if (st.hp >= need) {
        st.hp = 0;
        st.gone = 2 + Math.floor(rand() * 2);
        rockMeshes[tg.rock].visible = false;
        addItem('stone', 2 + Math.floor(rand() * 3));
        if (st.ore) addItem(st.ore, st.ore === 'amethyst' ? 1 : 1 + Math.floor(rand() * 2));
        if (!st.ore && rand() < 0.12) addItem('copper');
        audio.play('thud');
        rebuildObstacles();
      }
    });
  }
  if (a === 'fish') {
    if (!useEnergy(2)) return;
    return castLine(tg);
  }
}
const LEAF_COL = () => ({ spring: [0x7cc25c, 0xf6b8c8], summer: [0x4f9e3f, 0x6fb850], fall: [0xe0762c, 0xd8503a, 0xf2b13a], winter: [0xffffff, 0xe4ece8] })[season()];
const treeShakes = [];
function shakeTree(i, amt) {
  treeShakes.push({ i, t: 0, amt });
}

// ---------------------------------------------------------------- fishing
let bobber = null;
let line = null;
function castLine(tg) {
  setTool('rod');
  audio.play('cast');
  startAnim('cast', 0.5, () => {
    if (!bobber) {
      bobber = new THREE.Group();
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), W.M(0xe2543f));
      const bot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), W.M(0xffffff));
      bobber.add(top, bot);
      line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffffff }));
      line.frustumCulled = false;
    }
    bobber.position.set(tg.x, W.WL + 0.02, tg.z);
    scene.add(bobber, line);
    audio.play('splash');
    particles.burst(tg.x, W.WL + 0.1, tg.z, 0xffffff, 8, { speed: 1, up: 2, size: 0.06 });
    player.fishing = { state: 'wait', t: 0, biteAt: 2 + rand() * 5, water: tg.water, x: tg.x, z: tg.z };
  }, 0.6);
}
function endFishing() {
  player.fishing = null;
  if (bobber) scene.remove(bobber, line);
  setTool(null);
}
function rollFish(water) {
  const s = season();
  const night = isNight();
  const list = Object.entries(D.FISH).filter(([, f]) => f.where.includes(water) && (f.time === 'any' || (f.time === 'night') === night) && (!f.seasons || f.seasons.includes(s)));
  let tot = 0;
  list.forEach(([, f]) => (tot += f.w * (f.w <= 2 ? 1 + S.up.rod * 0.4 : 1)));
  let r = rand() * tot;
  for (const [id, f] of list) {
    r -= f.w * (f.w <= 2 ? 1 + S.up.rod * 0.4 : 1);
    if (r <= 0) return id;
  }
  return list[0][0];
}
function reel() {
  const f = player.fishing;
  if (!f) return;
  if (f.state === 'bite') {
    const id = rollFish(f.water);
    audio.play('catch');
    particles.burst(f.x, W.WL + 0.2, f.z, 0xffffff, 14, { speed: 1.5, up: 3 });
    endFishing();
    startAnim('cheer', 0.8);
    addItem(id);
  } else {
    audio.play('close');
    endFishing();
  }
}
function updateFishing(dt) {
  const f = player.fishing;
  if (!f) return;
  f.t += dt;
  const tip = player.tool && player.tool.userData.tip;
  if (tip && line) {
    const a = new THREE.Vector3();
    tip.getWorldPosition(a);
    line.geometry.setFromPoints([a, bobber.position]);
  }
  if (f.state === 'wait') {
    bobber.position.y = W.WL + 0.02 + Math.sin(f.t * 3) * 0.02;
    if (f.t > f.biteAt - 1.0 && f.t < f.biteAt && Math.sin(f.t * 20) > 0.9) bobber.position.y -= 0.04; // nibbles
    if (f.t >= f.biteAt) {
      f.state = 'bite';
      f.t = 0;
      audio.play('bite');
      floatEmoji('❗', player.pos.x, player.y + 2.4, player.pos.z, { size: 0.8, rise: 0.3, life: 0.8 });
      particles.burst(f.x, W.WL + 0.1, f.z, 0xffffff, 10, { speed: 1.2, up: 2.5, size: 0.07 });
    }
  } else if (f.state === 'bite') {
    bobber.position.y = W.WL - 0.12;
    const win = 0.85 + S.up.rod * 0.25;
    if (f.t > win) {
      audio.play('miss');
      toast('🐟 ' + T('gotAway'));
      endFishing();
    }
  }
}

// ---------------------------------------------------------------- collisions
function rebuildObstacles() {
  obstacles.circles2 = [];
  TREES.forEach((t, i) => {
    const st = S.trees[i];
    obstacles.circles2.push({ x: t.x, z: t.z, r: st && st.stump ? 0.35 : 0.5 });
  });
  ROCKS.forEach((k, i) => {
    if (!(S.rocks[i] && S.rocks[i].gone > 0)) obstacles.circles2.push({ x: k.x, z: k.z, r: 0.85 });
  });
  S.decor.forEach((d) => {
    const dd = D.DECOR[d.id];
    if (dd.flat || d.id === 'picnic') return;
    const big = { fountain: 1.3, gazebo: 1.6, hammock: 1.2, swing: 1.0, parasol: 0.4 }[d.id];
    obstacles.circles2.push({ x: d.x, z: d.z, r: big || 0.42 });
  });
}
function blockedAt(x, z, r = 0.35, ignoreDecor = false) {
  const all = obstacles.circles.concat(obstacles.circles2 || []);
  for (const c of all) {
    if (ignoreDecor && S.decor.some((d) => d.x === c.x && d.z === c.z)) continue;
    if (Math.hypot(c.x - x, c.z - z) < c.r + r) return true;
  }
  const boxes = obstacles.boxes.concat(obstacles.walls || [], obstacles.fence || []);
  for (const b of boxes) if (Math.abs(x - b.x) < b.hw + r && Math.abs(z - b.z) < b.hd + r) return true;
  return false;
}
function pushOut(p, r = 0.35) {
  const all = obstacles.circles.concat(obstacles.circles2 || []);
  for (const c of all) {
    const dx = p.x - c.x;
    const dz = p.y - c.z;
    const d = Math.hypot(dx, dz);
    const m = c.r + r;
    if (d < m && d > 1e-4) {
      p.x = c.x + (dx / d) * m;
      p.y = c.z + (dz / d) * m;
    }
  }
  const boxes = obstacles.boxes.concat(obstacles.walls || [], obstacles.fence || []);
  for (const b of boxes) {
    const ox = b.hw + r - Math.abs(p.x - b.x);
    const oz = b.hd + r - Math.abs(p.y - b.z);
    if (ox > 0 && oz > 0) {
      if (ox < oz) p.x += Math.sign(p.x - b.x || 1) * ox;
      else p.y += Math.sign(p.y - b.z || 1) * oz;
    }
  }
}

// ---------------------------------------------------------------- player update
let zoom = MOBILE ? 15 : 14;
function updatePlayer(dt) {
  let mx = 0;
  let mz = 0;
  if (!panelOpen()) {
    if (keys.has('w') || keys.has('arrowup')) mz -= 1;
    if (keys.has('s') || keys.has('arrowdown')) mz += 1;
    if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
    if (keys.has('d') || keys.has('arrowright')) mx += 1;
    if (joy.active) {
      mx += joy.x;
      mz += joy.y;
    }
  }
  let mag = Math.hypot(mx, mz);
  const running = keys.has('shift') || (joy.active && mag > 0.85);
  if (mag > 1) {
    mx /= mag;
    mz /= mag;
    mag = 1;
  }
  const busy = player.anim && player.anim.kind !== 'cheer';
  let speed = 0;
  if (mag > 0.1 && !busy) {
    if (player.fishing) endFishing();
    const boost = S.speedUntil > S.time ? 1.2 : 1;
    speed = (running ? 7.2 : joy.active ? 2.2 + mag * 2.6 : 4.4) * boost;
    player.dir.set(mx, mz).normalize();
    const step = speed * dt;
    const nx = player.pos.x + player.dir.x * step;
    const nz = player.pos.y + player.dir.y * step;
    // slide along walls/water one axis at a time
    if (W.walkable(nx, player.pos.y)) player.pos.x = nx;
    if (W.walkable(player.pos.x, nz)) player.pos.y = nz;
    pushOut(player.pos);
    if (!W.walkable(player.pos.x, player.pos.y)) player.pos.set(player.pos.x - player.dir.x * step, player.pos.y - player.dir.y * step);
  }
  player.vel = lerp(player.vel, speed, Math.min(1, dt * 10));
  const m = player.mesh;
  player.y = groundY(player.pos.x, player.pos.y);
  const moving = speed > 0.1;
  player.walkT += dt * (moving ? speed * 2.3 : 2);
  m.position.set(player.pos.x, player.y + (moving ? Math.abs(Math.sin(player.walkT)) * 0.08 : 0), player.pos.y);
  const want = Math.atan2(player.dir.x, player.dir.y);
  let dr = want - m.rotation.y;
  dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  m.rotation.y += dr * Math.min(1, dt * 14);
  const arms = m.userData.arms;
  const [R, L] = arms; // arms[0] is the chibi's right hand
  m.rotation.x = 0;
  m.scale.set(1, 1, 1);
  if (player.anim) {
    const a = player.anim;
    a.t += dt;
    const k = a.t / a.dur;
    if (!a.hit && k >= a.hitAt) {
      a.hit = true;
      if (a.onHit) a.onHit();
    }
    if (a.kind === 'swing') {
      const wind = k < 0.45 ? k / 0.45 : 1;
      const strike = k < 0.45 ? 0 : clamp((k - 0.45) / 0.15, 0, 1);
      R.rotation.x = lerp(lerp(0, -3.0, wind), -0.7, strike * strike);
      L.rotation.x = R.rotation.x * 0.6;
      m.rotation.x = lerp(-0.08 * wind, 0.15, strike);
    } else if (a.kind === 'water') {
      R.rotation.x = -1.1;
      if (player.tool) player.tool.rotation.z = k > 0.3 ? -0.9 * Math.sin(Math.min(1, (k - 0.3) / 0.3) * Math.PI / 2) : 0;
    } else if (a.kind === 'net') {
      R.rotation.x = -1.4;
      R.rotation.z = lerp(-1.2, 1.0, k);
    } else if (a.kind === 'pick') {
      const s = Math.sin(k * Math.PI);
      m.scale.y = 1 - s * 0.12;
      R.rotation.x = L.rotation.x = -s * 1.3;
    } else if (a.kind === 'shake') {
      R.rotation.x = L.rotation.x = -2.4 + Math.sin(k * 30) * 0.2;
      m.position.x += Math.sin(k * 40) * 0.03;
    } else if (a.kind === 'cast') {
      R.rotation.x = k < 0.5 ? lerp(0, -2.8, k * 2) : lerp(-2.8, -1.2, (k - 0.5) * 2);
    } else if (a.kind === 'cheer') {
      R.rotation.x = L.rotation.x = -2.8;
      R.rotation.z = -0.4;
      L.rotation.z = 0.4;
      m.position.y += Math.abs(Math.sin(k * Math.PI * 2)) * 0.3;
    } else if (a.kind === 'eat') {
      R.rotation.x = -2.2 + Math.sin(k * 20) * 0.2;
    }
    if (a.t >= a.dur) {
      player.anim = null;
      R.rotation.z = R.userData.rest;
      L.rotation.z = L.userData.rest;
      if (!player.fishing && ['swing', 'water', 'net'].includes(a.kind)) setTimeout(() => !player.anim && !player.fishing && setTool(null), 250);
    }
  } else if (player.fishing) {
    R.rotation.x = -1.2;
    L.rotation.x = -0.4;
  } else {
    R.rotation.x = moving ? Math.sin(player.walkT) * 0.7 : Math.sin(player.walkT * 0.5) * 0.04;
    L.rotation.x = moving ? -Math.sin(player.walkT) * 0.7 : -Math.sin(player.walkT * 0.5) * 0.04;
  }
}

// ---------------------------------------------------------------- camera & lighting
const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
let camInit = false;
let inBlend = 0;
function updateCamera(dt) {
  const portrait = camera.aspect < 0.8;
  inBlend += ((inside() ? 1 : 0) - inBlend) * Math.min(1, dt * 3);
  const d = zoom * (portrait ? 1.25 : 1) * (1 - 0.2 * inBlend);
  const el = 0.95 + 0.18 * inBlend;
  const target = new THREE.Vector3(player.pos.x, player.y + 0.8, player.pos.y + (portrait ? 0.6 : 0));
  const want = new THREE.Vector3(target.x, target.y + Math.sin(el) * d, target.z + Math.cos(el) * d);
  if (!camInit) {
    camPos.copy(want);
    camLook.copy(target);
    camInit = true;
  }
  camPos.lerp(want, Math.min(1, dt * 5));
  camLook.lerp(target, Math.min(1, dt * 6));
  camera.position.copy(camPos);
  camera.lookAt(camLook);
}

const KEYS = [
  // minute, sky, sunI, hemiI, sunColor, hemiSky
  [300, 0x2a3358, 0.15, 0.45, 0x9ab0e0, 0x8090c0],
  [360, 0xf2b7a0, 0.55, 0.85, 0xffb27a, 0xffd8c0],
  [450, 0xbfe3f0, 1.3, 1.35, 0xfff1d6, 0xfff6e0],
  [1000, 0xbfe3f0, 1.3, 1.35, 0xfff1d6, 0xfff6e0],
  [1090, 0xf6c28a, 1.05, 1.15, 0xffb060, 0xffe0b0],
  [1150, 0xe48a7a, 0.6, 0.85, 0xff8a5a, 0xe0a0b0],
  [1230, 0x3a3f70, 0.25, 0.55, 0x9ab0e0, 0x8090c0],
  [1320, 0x1e2648, 0.18, 0.45, 0x9ab0e0, 0x7080b0],
  [1560, 0x1e2648, 0.18, 0.45, 0x9ab0e0, 0x7080b0]
];
const _c1 = new THREE.Color();
const _c2 = new THREE.Color();
function sampleKey(t) {
  if (t < KEYS[0][0]) t = KEYS[0][0];
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const k = (t - a[0]) / (b[0] - a[0]);
      return {
        sky: _c1.set(a[1]).lerp(_c2.set(b[1]), k).getHex(),
        sunI: lerp(a[2], b[2], k),
        hemiI: lerp(a[3], b[3], k),
        sunC: _c1.set(a[4]).lerp(_c2.set(b[4]), k).getHex(),
        hemiC: _c1.set(a[5]).lerp(_c2.set(b[5]), k).getHex()
      };
    }
  }
  const l = KEYS[KEYS.length - 1];
  return { sky: l[1], sunI: l[2], hemiI: l[3], sunC: l[4], hemiC: l[5] };
}
let lightsOn = null;
function updateLighting() {
  const k = sampleKey(S.time);
  const rain = S.weather === 'rain' || S.weather === 'snow';
  const sky = new THREE.Color(k.sky);
  if (rain) sky.lerp(new THREE.Color(S.weather === 'snow' ? 0xc8d0d8 : 0x8a98a8), 0.55);
  scene.background.copy(sky);
  scene.fog.color.copy(sky);
  sun.intensity = k.sunI * (rain ? 0.45 : 1);
  sun.color.set(k.sunC);
  hemi.intensity = k.hemiI * (rain ? 0.85 : 1);
  hemi.color.set(k.hemiC);
  // sun travels east -> west over the day
  const dayK = clamp((S.time - 360) / (1200 - 360), 0, 1);
  const ang = lerp(-1.1, 1.1, dayK);
  const night = isNight();
  const px = player.pos.x;
  const pz = player.pos.y;
  sun.position.set(px + Math.sin(ang) * 30, night ? 40 : 22 + Math.cos(ang) * 22, pz + 18);
  sun.target.position.set(px, 0, pz);
  stars.material.opacity = clamp((S.time - 1150) / 90, 0, 1) * (rain ? 0.2 : 0.9) + (S.time < 380 ? 0.6 : 0);
  clouds.forEach((c) => c.userData.mat.color.set(rain ? 0x9aa4b0 : night ? 0x4a5070 : 0xffffff));
  playerLight.intensity = night && !inside() ? 1.6 : 0;
  houseLight.intensity = inside() ? (night ? 2.6 : 1.4) : night ? 1.2 : 0;
  playerLight.position.set(px, player.y + 2.2, pz + 0.5);
  const on = S.time >= 1110 || S.time < 400;
  if (on !== lightsOn) {
    lightsOn = on;
    lampBulbs.forEach((m) => {
      m.emissive = m.emissive || new THREE.Color();
      m.emissive.set(on ? m.color.getHex() : 0x000000);
      m.emissiveIntensity = on ? 1.6 : 0;
    });
    windowMats.forEach((m) => {
      m.color.set(on ? 0xffd88a : 0x8fc7d8);
      m.emissive.set(on ? 0xffb050 : 0x000000);
      m.emissiveIntensity = on ? 1.2 : 0;
    });
  }
}
function setLampsDirty() {
  lightsOn = null;
}

// ---------------------------------------------------------------- seasons & days
function applySeason() {
  const s = season();
  terrain.setSeason(s);
  treeMeshes.forEach((m, i) => W.setTreeSeason(m, s, i));
  Object.keys(S.tiles).forEach(refreshTile);
  applyWeather();
  applyFestival();
}
function applyWeather() {
  const s = season();
  if (S.weather === 'rain') weatherFx.set('rain');
  else if (S.weather === 'snow') weatherFx.set('snow');
  else if (s === 'spring') weatherFx.set('petals');
  else if (s === 'fall') weatherFx.set('leaves');
  else if (s === 'summer' && isNight()) weatherFx.set('fireflies');
  else weatherFx.set(null);
}
function applyFestival() {
  const f = festivalToday();
  setLampsDirty();
}
function updateTreeVisuals() {
  TREES.forEach((t, i) => {
    const st = treeState(i);
    const m = treeMeshes[i];
    const stump = !!st.stump;
    m.children.forEach((c) => (c.visible = c === m.userData.stump || c === m.userData.ring ? stump : !stump));
    m.userData.leaves.forEach((l) => (l.visible = !stump));
    if (t.kind === 'fruit') m.userData.fruit.forEach((f, k) => (f.visible = !stump && k < st.fruit + 1 && st.fruit > 0));
  });
}

function rollWeather() {
  const s = season();
  const r = rand();
  if (s === 'winter') return r < 0.3 ? 'snow' : 'sun';
  if (s === 'summer') return r < 0.18 ? 'rain' : 'sun';
  return r < 0.26 ? 'rain' : 'sun';
}

function newDay(passedOut = false) {
  const prevSeason = S.season;
  S.day++;
  if (S.day > D.DAYS_PER_SEASON) {
    S.day = 1;
    S.season = (S.season + 1) % 4;
    if (S.season === 0) S.year++;
  }
  S.weather = S.tomorrow;
  if (S.season !== prevSeason && S.weather === 'snow' && S.season !== 3) S.weather = 'rain';
  if (S.season === 3 && S.weather === 'rain') S.weather = 'snow';
  if (festivalToday()) S.weather = 'sun';
  S.tomorrow = rollWeather();
  S.time = 360;
  S.energy = passedOut ? Math.round(maxEnergy() * 0.6) : maxEnergy();
  const s = season();
  // crops grow if they were watered
  Object.entries(S.tiles).forEach(([k, t]) => {
    if (t.c && !t.dead) {
      if (t.w) t.a = Math.min(D.CROPS[t.c].days, t.a + 1);
      if (!D.CROPS[t.c].seasons.includes(s)) t.dead = true;
    }
    t.w = false;
  });
  // sprinklers water the 8 tiles around them
  S.decor.filter((d) => d.id === 'sprinkler').forEach((d) => {
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const tl = tileAt(d.x + a, d.z + b);
        if (tl && S.tiles[tl.key]) S.tiles[tl.key].w = true;
      }
  });
  if (S.weather !== 'sun') Object.values(S.tiles).forEach((t) => (t.w = true));
  // trees, fruit, rocks
  TREES.forEach((t, i) => {
    const st = treeState(i);
    if (st.stump > 0) {
      st.stump--;
      if (st.stump === 0) st.hp = 0;
    }
    if (t.kind === 'fruit' && st.fruit < 3 && S.day % 2 === 0) st.fruit++;
  });
  ROCKS.forEach((k, i) => {
    const st = S.rocks[i] || (S.rocks[i] = { gone: 0, hp: 0 });
    if (st.gone > 0) {
      st.gone--;
      if (st.gone === 0) {
        const r = rand();
        st.ore = r < 0.06 ? 'amethyst' : r < 0.3 ? 'copper' : r < 0.42 ? 'clay' : null;
        buildRock(i);
      }
    }
    st.hp = 0;
  });
  spawnForage();
  // festival gifts arrive in the mailbox
  const fest = festivalToday();
  if (fest) {
    const gift = { tet: ['luxi', 1], midautumn: ['mooncake', 2], winterlights: ['che', 2], fireworks: ['coffee', 2] }[fest.id];
    S.letters.push({ from: 'festival', text: { en: `${fest.emoji} ${fest.en}! A little parcel was left on your doorstep.`, vi: `${fest.emoji} ${fest.vi}! Có một gói quà nhỏ để trước cửa nhà bạn.` }, item: gift[0], n: gift[1] });
  }
  // cozy milestones send a surprise piece of furniture
  const cz = rating();
  S.cozyGifts = S.cozyGifts || 0;
  const step = [10, 25, 45, 70, 100, 140, 190, 250];
  if (S.cozyGifts < step.length && cz >= step[S.cozyGifts]) {
    const gift = pick(Object.entries(D.DECOR).filter(([, d]) => d.indoor && d.req <= cz).map(([id]) => id));
    S.letters.push({ from: 'festival', text: { en: `★ ${cz}! Your home is getting so cozy. Here's a little something for it.`, vi: `★ ${cz}! Nhà bạn ngày càng ấm cúng. Tặng bạn một món nhỏ.` }, item: gift, n: 1 });
    S.cozyGifts++;
  }
  applySeason();
  rebuildForage();
  refreshAllTiles();
  updateTreeVisuals();
  rebuildObstacles();
  wakeUp();
  player.dir.set(0, 1);
  endFishing();
  save();
  refreshHUD();
}
function wakeUp() {
  const bed = S.decor.find((d) => d.id === 'bed');
  const r = W.houseRect(S.up.house);
  if (bed) {
    const a = (bed.r || 0) + Math.PI / 2;
    player.pos.set(bed.x + Math.sin(a) * 0.9, bed.z - 0.3 + Math.cos(a) * 0.9);
    if (!W.inHouse(player.pos.x, player.pos.y, S.up.house, 0.3)) player.pos.set(W.HOME.x, r.z1 - 1.2);
  } else player.pos.set(W.HOME.x, r.z1 - 1.2);
  pushOut(player.pos);
  player.dir.set(0, 1);
}

// ---------------------------------------------------------------- UI: HUD
const hud = {
  date: $('#vg-date'),
  time: $('#vg-time'),
  coins: $('#vg-coins'),
  energy: $('#vg-energy-fill'),
  energyWrap: $('#vg-energy'),
  action: $('#vg-action'),
  actionEmoji: $('#vg-action-emoji'),
  actionLabel: $('#vg-action-label'),
  hotbar: $('#vg-hotbar'),
  toasts: $('#vg-toasts'),
  mailDot: $('#vg-mail-dot')
};
function clockStr(t) {
  let h = Math.floor(t / 60) % 24;
  const m = Math.floor(t % 60 / 10) * 10;
  if (lang === 'vi') return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const ap = h < 12 ? 'AM' : 'PM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}
const WEATHER_EMOJI = { sun: '☀️', rain: '🌧️', snow: '🌨️' };
function refreshHUD() {
  const se = D.SEASONS[S.season];
  hud.date.textContent = `${se.emoji} ${tr(se)} ${S.day} · ${T('year')} ${S.year}`;
  hud.time.textContent = `${S.time < 420 && S.time >= 360 ? '🌅' : isNight() ? '🌙' : WEATHER_EMOJI[S.weather]} ${clockStr(S.time)}`;
  hud.coins.textContent = '🪙 ' + fmt(S.coins);
  hud.energy.style.width = (S.energy / maxEnergy()) * 100 + '%';
  hud.energy.classList.toggle('low', S.energy < maxEnergy() * 0.25);
  hud.mailDot.hidden = !S.letters.length;
  mailbox.getObjectByName('flag').rotation.z = S.letters.length ? 0 : -Math.PI / 2;
}
function toast(text) {
  const el = document.createElement('div');
  el.className = 'vg-toast';
  el.textContent = text;
  hud.toasts.appendChild(el);
  while (hud.toasts.children.length > 4) hud.toasts.firstChild.remove();
  setTimeout(() => el.classList.add('out'), 2200);
  setTimeout(() => el.remove(), 2700);
}
let lastAct = '';
function refreshActionButton() {
  const tg = currentTarget;
  const key = tg ? tg.act + (tg.who ? tg.who.id : '') + (tg.seed || '') + (tg.id || '') : '';
  if (key === lastAct) return;
  lastAct = key;
  if (!tg) {
    hud.action.classList.add('idle');
    hud.actionEmoji.textContent = '✋';
    hud.actionLabel.textContent = '';
    return;
  }
  hud.action.classList.remove('idle');
  const a = D.ACT[tg.act] || D.ACT.pick;
  let label = tr(a);
  let emoji = a.emoji;
  if (tg.act === 'plant') emoji = info(tg.seed.slice(0, -5)).emoji;
  if (tg.act === 'place') emoji = info(tg.id).emoji;
  if (tg.act === 'pick') emoji = info(tg.forage.f.id).emoji;
  hud.actionEmoji.textContent = emoji;
  hud.actionLabel.textContent = label;
}

// hotbar: hands + seeds + placeables + food
function hotbarItems() {
  const s = season();
  const ids = Object.keys(S.inv).filter((id) => {
    const c = info(id).cat;
    return c === 'seed' || c === 'decor' || c === 'food';
  });
  ids.sort((a, b) => {
    const order = { seed: 0, decor: 1, food: 2 };
    const ia = info(a);
    const ib = info(b);
    if (ia.cat !== ib.cat) return order[ia.cat] - order[ib.cat];
    if (ia.cat === 'seed') return (ib.seasons.includes(s) ? 1 : 0) - (ia.seasons.includes(s) ? 1 : 0);
    return 0;
  });
  return ['hands', ...ids];
}
function refreshHotbar() {
  if (!S) return;
  const items = hotbarItems();
  hud.hotbar.innerHTML = '';
  items.forEach((id, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vg-slot' + ((S.sel || 'hands') === id ? ' sel' : '');
    const i = id === 'hands' ? { emoji: '✋', en: T('hand'), vi: T('hand') } : info(id);
    b.innerHTML = `<span class="e">${i.emoji}</span>${id === 'hands' ? '' : `<span class="n">${S.inv[id]}</span>`}${n < 10 ? `<span class="k">${n}</span>` : ''}`;
    if (i.cat === 'seed') b.innerHTML += `<span class="s">${info(i.crop).emoji}</span>`;
    b.title = id === 'hands' ? T('hand') : nm(id);
    b.setAttribute('aria-label', b.title);
    if (i.cat === 'seed' && !i.seasons.includes(season())) b.classList.add('off');
    b.addEventListener('click', () => {
      audio.unlock();
      if (i.cat === 'food' && S.sel === id) return eat(id);
      S.sel = id === 'hands' ? null : id;
      refreshHotbar();
      lastAct = '';
      audio.play('open');
    });
    hud.hotbar.appendChild(b);
  });
}
function selectHotbar(n) {
  const items = hotbarItems();
  const id = items[n];
  if (!id) return;
  const i = info(id);
  if (i.cat === 'food' && S.sel === id) return eat(id);
  S.sel = id === 'hands' ? null : id;
  refreshHotbar();
  lastAct = '';
}
function cycleSel(d) {
  const items = hotbarItems();
  const idx = items.indexOf(S.sel || 'hands');
  selectHotbar((idx + d + items.length) % items.length);
}
function eat(id) {
  const i = info(id);
  if (!i.energy || !takeItem(id)) return;
  S.energy = Math.min(maxEnergy(), S.energy + i.energy);
  if (i.speed) S.speedUntil = S.time + 180;
  audio.play('eat');
  startAnim('eat', 0.6);
  popEmoji(i.emoji);
  toast(`${i.emoji} +${i.energy} ⚡`);
  refreshHUD();
}

// ---------------------------------------------------------------- UI: panels and dialog
const panel = $('#vg-panel');
const panelTitle = $('#vg-panel-title');
const panelTabs = $('#vg-panel-tabs');
const panelBody = $('#vg-panel-body');
const dlg = $('#vg-dialog');
const dialog = { open: false };
const panelOpen = () => !panel.hidden || dialog.open || !$('#vg-sleep').hidden || !$('#vg-start').hidden;
$('#vg-panel-close').addEventListener('click', () => closePanel());
panel.addEventListener('click', (e) => {
  if (e.target === panel) closePanel();
});
function closePanel() {
  if (dialog.open) return dialogClose();
  if (!panel.hidden) audio.play('close');
  panel.hidden = true;
  lastAct = '';
}
function openPanel(title, tabs, render, startTab = 0) {
  audio.play('open');
  panel.hidden = false;
  panelTitle.textContent = title;
  panelTabs.innerHTML = '';
  let cur = startTab;
  const draw = () => {
    panelTabs.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === cur));
    panelBody.innerHTML = '';
    render(tabs.length ? tabs[cur].id : null, panelBody, draw);
  };
  tabs.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t.label;
    b.addEventListener('click', () => {
      cur = i;
      audio.play('open');
      draw();
    });
    panelTabs.appendChild(b);
  });
  panelTabs.hidden = !tabs.length;
  draw();
}
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function costHTML(cost) {
  return Object.entries(cost)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => {
      if (k === 'coins') return `<span class="${S.coins >= v ? '' : 'short'}">🪙 ${fmt(v)}</span>`;
      return `<span class="${has(k, v) ? '' : 'short'}">${info(k).emoji} ${v}</span>`;
    })
    .join(' ');
}
function canPay(cost) {
  return Object.entries(cost).every(([k, v]) => (k === 'coins' ? S.coins >= v : has(k, v)));
}
function pay(cost) {
  Object.entries(cost).forEach(([k, v]) => {
    if (k === 'coins') S.coins -= v;
    else if (v > 0) takeItem(k, v);
  });
  refreshHUD();
}
function row(body, { emoji, title, sub, right, btn, onClick, disabled, btn2, onClick2, disabled2 }) {
  const r = el('div', 'vg-row');
  r.innerHTML = `<span class="vg-row-e">${emoji}</span><span class="vg-row-t"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="vg-row-r">${right || ''}</span>`;
  const btns = el('span', 'vg-row-btns');
  [[btn, onClick, disabled], [btn2, onClick2, disabled2]].forEach(([label, fn, dis]) => {
    if (!label) return;
    const b = el('button', 'vg-btn', label);
    b.type = 'button';
    b.disabled = !!dis;
    b.addEventListener('click', fn);
    btns.appendChild(b);
  });
  if (btns.children.length) r.appendChild(btns);
  body.appendChild(r);
  return r;
}

function openBag() {
  openPanel('🎒 ' + T('bag'), [], (_, body) => {
    const ids = Object.keys(S.inv).sort((a, b) => info(a).cat.localeCompare(info(b).cat));
    if (!ids.length) body.appendChild(el('p', 'vg-empty', T('empty')));
    const grid = el('div', 'vg-grid');
    ids.forEach((id) => {
      const i = info(id);
      const b = el('button', 'vg-cell' + (S.sel === id ? ' sel' : ''), `<span class="e">${i.emoji}</span><span class="n">${S.inv[id]}</span><span class="l">${nm(id)}</span>`);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (i.energy) {
          eat(id);
          openBag();
          return;
        }
        if (i.cat === 'seed' || i.cat === 'decor') {
          S.sel = id;
          refreshHotbar();
          closePanel();
        }
      });
      grid.appendChild(b);
    });
    body.appendChild(grid);
    body.appendChild(el('p', 'vg-hint', T('controls')));
  });
}

const STYLE_KEYS = [['wall', 'wallpaper', '🖼️'], ['floor', 'flooring', '🟫'], ['roof', 'roofPaint', '🏠'], ['outside', 'wallPaint', '🎨']];
function styleOwned(k, o) {
  return !o.price || (S.owned && S.owned[k + ':' + o.id]);
}
function swatch(o) {
  const hex = (c) => '#' + c.toString(16).padStart(6, '0');
  if (o.color != null) return `<span class="vg-swatch" style="background:${hex(o.color)}"></span>`;
  return `<span class="vg-swatch" style="background:repeating-linear-gradient(90deg,${hex(o.a)} 0 6px,${hex(o.b)} 6px 12px)"></span>`;
}
function openCatalog(startTab) {
  const cz = rating();
  openPanel('🛒 ' + T('catalog'), [
    { id: 'seeds', label: '🌱 ' + T('seeds') },
    { id: 'furn', label: '🛋️ ' + T('furniture') },
    { id: 'garden', label: '🌸 ' + T('gardenTab') },
    { id: 'home', label: '🏡 ' + T('homeTab') },
    { id: 'food', label: '🍜 ' + T('food') },
    { id: 'up', label: '⬆️ ' + T('upgrades') }
  ], (tab, body, redraw) => {
    if (tab === 'seeds') {
      const s = season();
      Object.entries(D.CROPS)
        .filter(([, c]) => c.seasons.includes(s))
        .forEach(([id, c]) => {
          const sid = id + '_seed';
          row(body, {
            emoji: c.emoji,
            title: nm(sid),
            sub: `${c.days} ${lang === 'vi' ? 'ngày' : 'days'}${c.regrow ? ` · ♻️ ${c.regrow}` : ''} · ${D.SEASONS.filter((x) => c.seasons.includes(x.id)).map((x) => x.emoji).join('')}`,
            right: `🪙 ${c.seed}`,
            btn: '×1',
            disabled: S.coins < c.seed,
            onClick: () => buy(sid, c.seed, 1, redraw),
            btn2: '×5',
            disabled2: S.coins < c.seed * 5,
            onClick2: () => buy(sid, c.seed, 5, redraw)
          });
        });
      row(body, { emoji: info('clay').emoji, title: nm('clay'), right: '🪙 30', btn: '×1', disabled: S.coins < 30, onClick: () => buy('clay', 30, 1, redraw) });
    } else if (tab === 'furn' || tab === 'garden') {
      body.appendChild(el('div', 'vg-sub', `★ ${T('cozy')}: ${cz}`));
      const list = tab === 'furn' ? Object.entries(D.DECOR).filter(([, d]) => d.indoor).sort((a, b) => a[1].req - b[1].req || a[1].price - b[1].price) : D.SHOP_DECOR.map((id) => [id, D.DECOR[id]]);
      list.forEach(([id, d]) => {
        const locked = (d.req || 0) > cz;
        const own = (S.inv[id] || 0) + S.decor.filter((x) => x.id === id).length;
        row(body, {
          emoji: locked ? '🔒' : d.emoji,
          title: tr(d),
          sub: locked ? `${T('unlockAt')} ★ ${d.req}` : `+${d.pts} ★${own ? ` · ×${own}` : ''}`,
          right: `🪙 ${fmt(d.price)}`,
          btn: T('buy'),
          disabled: locked || S.coins < d.price,
          onClick: () => buy(id, d.price, 1, redraw)
        });
      });
      body.appendChild(el('p', 'vg-hint', tab === 'furn' ? (lang === 'vi' ? 'Chọn đồ trên thanh đồ rồi đặt trong nhà.' : 'Pick it in your hotbar and place it inside your house.') : (lang === 'vi' ? 'Chọn đồ trên thanh đồ rồi đặt ngoài vườn.' : 'Pick it in your hotbar and place it in your garden.')));
    } else if (tab === 'home') {
      STYLE_KEYS.forEach(([k, label, e]) => {
        body.appendChild(el('div', 'vg-sub', `${e} ${T(label)}`));
        D.HOME_STYLE[k].forEach((o) => {
          const using = S.home[k] === o.id;
          const owned = styleOwned(k, o);
          row(body, {
            emoji: swatch(o),
            title: tr(o),
            right: using ? T('using') : owned ? '' : `🪙 ${fmt(o.price)}`,
            btn: using ? null : owned ? T('use') : T('buy'),
            disabled: !owned && S.coins < o.price,
            onClick: () => {
              if (!owned) {
                if (S.coins < o.price) return;
                S.coins -= o.price;
                S.owned = S.owned || {};
                S.owned[k + ':' + o.id] = true;
                audio.play('coin');
              } else audio.play('open');
              S.home[k] = o.id;
              buildHome();
              rebuildObstacles();
              refreshHUD();
              save();
              redraw();
            }
          });
        });
      });
    } else if (tab === 'food') {
      ['pho', 'banhmi', 'coffee', 'che'].forEach((id) => {
        const i = info(id);
        row(body, { emoji: i.emoji, title: nm(id), sub: `+${i.energy} ⚡${i.speed ? (lang === 'vi' ? ' · đi nhanh hơn' : ' · walk faster') : ''}`, right: `🪙 ${i.price}`, btn: T('buy'), disabled: S.coins < i.price, onClick: () => buy(id, i.price, 1, redraw) });
      });
      body.appendChild(el('p', 'vg-hint', lang === 'vi' ? 'Bấm vào món ăn trên thanh đồ hai lần để ăn.' : 'Tap food twice in your hotbar to eat it.'));
    } else {
      Object.entries(D.UPGRADES).forEach(([id, u]) => {
        const lvl = S.up[id];
        if (lvl >= u.max) return row(body, { emoji: u.emoji, title: tr(u), sub: `${T('level')} ${lvl}`, right: T('maxed') });
        const cost = u.cost(lvl);
        row(body, {
          emoji: u.emoji,
          title: tr(u),
          sub: `${T('level')} ${lvl} → ${lvl + 1}`,
          right: costHTML(cost),
          btn: T('buy'),
          disabled: !canPay(cost),
          onClick: () => {
            if (!canPay(cost)) return;
            pay(cost);
            S.up[id]++;
            audio.play('catch');
            if (id === 'house') {
              const wasIn = inside();
              buildHome();
              rebuildObstacles();
              if (wasIn) pushOut(player.pos);
              S.energy = maxEnergy();
            }
            if (id === 'farm') buildFarmFence();
            toast(`${u.emoji} ${tr(u)} → ${T('level')} ${S.up[id]}`);
            save();
            redraw();
          }
        });
      });
    }
  }, startTab);
}
function buy(id, price, n, redraw) {
  if (S.coins < price * n) {
    audio.play('error');
    return toast(T('noMoney'));
  }
  S.coins -= price * n;
  addItem(id, n, true);
  audio.play('coin');
  refreshHUD();
  redraw();
}
function renderSell(body, redraw) {
  const ids = Object.keys(S.inv).filter((id) => info(id).sell > 0 && info(id).cat !== 'seed');
  if (!ids.length) body.appendChild(el('p', 'vg-empty', T('empty')));
  ids.forEach((id) => {
    const i = info(id);
    row(body, {
      emoji: i.emoji,
      title: nm(id),
      sub: '×' + S.inv[id],
      right: `🪙 ${i.sell}`,
      btn: T('sellAll') + ' 1',
      onClick: () => sellItem(id, 1, redraw),
      btn2: S.inv[id] > 1 ? `${T('sellAll')} ×${S.inv[id]}` : null,
      onClick2: () => sellItem(id, S.inv[id], redraw)
    });
  });
}
function sellItem(id, n, redraw) {
  if (!takeItem(id, n)) return;
  const v = info(id).sell * n;
  S.coins += v;
  S.earned += v;
  audio.play('coin');
  refreshHUD();
  redraw();
}
function openSell() {
  openPanel('📦 ' + T('sell'), [], (_, body, redraw) => renderSell(body, redraw));
}
function openCraft() {
  openPanel('🔨 ' + T('craft'), [], (_, body, redraw) => {
    Object.entries(D.DECOR)
      .filter(([, d]) => d.recipe && (!d.seasons || d.seasons.includes(season())))
      .forEach(([id, d]) => {
        row(body, {
          emoji: d.emoji,
          title: tr(d),
          sub: id === 'sprinkler' ? (lang === 'vi' ? 'Tự tưới 8 ô xung quanh mỗi sáng' : 'Waters the 8 tiles around it every morning') : `+${d.pts} ★`,
          right: costHTML(d.recipe),
          btn: T('make'),
          disabled: !canPay(d.recipe),
          onClick: () => {
            if (!canPay(d.recipe)) return;
            pay(d.recipe);
            addItem(id, 1, true);
            audio.play('thud');
            toast(`${d.emoji} ${tr(d)}`);
            redraw();
          }
        });
      });
  });
}
function openJournal() {
  const rt = rating();
  openPanel('📖 ' + T('journal'), [
    { id: 'fish', label: '🐟 ' + T('fish') },
    { id: 'bug', label: '🦋 ' + T('bugs') },
    { id: 'crop', label: '🥕 ' + T('crops') },
    { id: 'forage', label: '🐚 ' + T('forage') },
    { id: 'home', label: '🏡 ' + T('homeTab') }
  ], (tab, body) => {
    if (tab === 'home') {
      body.appendChild(el('div', 'vg-sub', `★ ${T('cozy')}: ${rt}`));
      const next = Object.values(D.DECOR).filter((d) => d.indoor && d.req > rt).sort((a, b) => a.req - b.req)[0];
      if (next) body.appendChild(el('p', 'vg-hint', `${T('unlockAt')} ★ ${next.req}: ${next.emoji} ${tr(next)}`));
      const placed = S.decor.filter((d) => D.DECOR[d.id] && D.DECOR[d.id].indoor).length;
      row(body, { emoji: '🏠', title: tr(D.UPGRADES.house), sub: `${T('level')} ${S.up.house} / ${D.UPGRADES.house.max}`, right: `🛋️ ${placed}` });
      row(body, { emoji: '🌾', title: tr(D.UPGRADES.farm), sub: `${T('level')} ${S.up.farm} / ${D.UPGRADES.farm.max}`, right: `🌸 ${S.decor.length - placed}` });
      const fest = festivalToday();
      if (fest) body.appendChild(el('div', 'vg-sub', `${fest.emoji} ${T('festivalToday')} ${tr(fest)}`));
      const up = D.FESTIVALS.map((f) => ({ ...f, d: (f.season - S.season + 4) % 4 * D.DAYS_PER_SEASON + f.day - S.day })).filter((f) => f.d > 0).sort((a, b) => a.d - b.d)[0];
      if (up) body.appendChild(el('p', 'vg-hint', `${up.emoji} ${tr(up)}: ${tr(D.SEASONS[up.season])} ${up.day} (${up.d} ${lang === 'vi' ? 'ngày nữa' : 'days'})`));
      body.appendChild(el('p', 'vg-hint', `${lang === 'vi' ? 'Ngày mai' : 'Tomorrow'}: ${WEATHER_EMOJI[S.tomorrow]}`));
      return;
    }
    const src = tab === 'fish' ? D.FISH : tab === 'bug' ? D.BUGS : tab === 'crop' ? D.CROPS : Object.fromEntries(Object.entries(D.ITEMS).filter(([, i]) => i.cat === 'forage'));
    const got = S.journal[tab];
    const all = Object.keys(src);
    body.appendChild(el('div', 'vg-sub', `${all.filter((k) => got[k]).length} / ${all.length}`));
    const grid = el('div', 'vg-grid');
    all.forEach((id) => {
      const i = src[id];
      const seen = !!got[id];
      let hint = '';
      if (tab === 'fish') hint = `${i.where.map((w) => ({ pond: '🪷', river: '🏞️', sea: '🌊' })[w]).join('')} ${i.time === 'night' ? '🌙' : i.time === 'day' ? '☀️' : ''}`;
      if (tab === 'bug') hint = `${i.seasons.map((s) => D.SEASONS.find((x) => x.id === s).emoji).join('')} ${i.time === 'night' ? '🌙' : i.time === 'day' ? '☀️' : ''}`;
      grid.appendChild(el('div', 'vg-cell' + (seen ? '' : ' unseen'), `<span class="e">${seen ? i.emoji : '❔'}</span><span class="l">${seen ? tr(i) : '???'}</span><span class="h">${hint}</span>${seen ? `<span class="n">${got[id]}</span>` : ''}`));
    });
    body.appendChild(grid);
  });
}
function openSettings() {
  openPanel('⚙️', [], (_, body, redraw) => {
    row(body, { emoji: '🌐', title: T('language'), btn: lang === 'en' ? 'Tiếng Việt' : 'English', onClick: () => setLang(lang === 'en' ? 'vi' : 'en', redraw) });
    row(body, { emoji: audio.enabled ? '🔊' : '🔇', title: T('sound'), btn: audio.enabled ? 'ON' : 'OFF', onClick: () => {
      audio.setEnabled(!audio.enabled);
      localStorage.setItem('llvSound', audio.enabled ? '1' : '0');
      redraw();
    } });
    row(body, { emoji: '💾', title: T('saved'), sub: `${tr(D.SEASONS[S.season])} ${S.day}, ${T('year')} ${S.year}`, btn: '💾', onClick: () => {
      save();
      toast('💾 ' + T('saved'));
    } });
    row(body, { emoji: '🌱', title: T('reset'), btn: T('reset'), onClick: () => {
      if (confirm(T('resetConfirm'))) {
        localStorage.removeItem(SAVE_KEY);
        location.reload();
      }
    } });
    body.appendChild(el('p', 'vg-hint', T('controls')));
  });
}
function setLang(l, redraw) {
  lang = l;
  localStorage.setItem('minhThyLang', l);
  document.documentElement.lang = l;
  applyStaticText();
  refreshHUD();
  refreshHotbar();
  lastAct = '';
  if (redraw) redraw();
}
function openMail() {
  if (!S.letters.length) return toast('📭');
  const l = S.letters.shift();
  audio.play('open');
  showDialog(l.from === 'festival' ? '🎁' : '📬', [tr(l.text)], [], () => {
    if (l.item) addItem(l.item, l.n || 1);
    refreshHUD();
  });
}
function readBottle() {
  const r = rand();
  const lines = [
    { en: 'A message in a bottle! It reads: "Plant in spring, rest in winter, and always share your harvest."', vi: 'Thư trong chai! Trong đó viết: "Xuân thì gieo, đông thì nghỉ, và luôn chia sẻ mùa màng."' },
    { en: 'A message in a bottle! There\'s a crumpled recipe for a wooden bench inside, and a few coins.', vi: 'Thư trong chai! Bên trong có công thức làm ghế gỗ nhàu nát, và vài đồng xu.' },
    { en: 'A message in a bottle! "To whoever finds this: the koi in the pond likes early mornings."', vi: 'Thư trong chai! "Gửi người nhặt được: con cá koi trong ao thích sáng sớm."' }
  ];
  showDialog('🍾', [tr(pick(lines))], [], () => {
    if (r < 0.5) {
      S.coins += 300;
      toast('🪙 +300');
      audio.play('coin');
    } else addItem(pick(['copper', 'amethyst', 'coral', 'mooncake']));
    refreshHUD();
  });
}

// dialog box with typewriter text
let dlgLines = [];
let dlgDone = null;
let dlgTyping = null;
let dlgPitch = 1;
function showDialog(name, lines, options = [], done = null, pitch = 1) {
  dialog.open = true;
  dlg.hidden = false;
  $('#vg-dialog-name').textContent = name;
  dlgLines = lines.slice();
  dlgDone = done;
  dlgPitch = pitch;
  dialog.options = options;
  nextLine();
}
function nextLine() {
  const text = dlgLines.shift();
  const out = $('#vg-dialog-text');
  const opts = $('#vg-dialog-opts');
  opts.innerHTML = '';
  out.textContent = '';
  let i = 0;
  clearInterval(dlgTyping);
  dlgTyping = setInterval(() => {
    i++;
    out.textContent = text.slice(0, i);
    if (i % 3 === 0 && /\w/.test(text[i] || '')) audio.play('blip', dlgPitch);
    if (i >= text.length) {
      clearInterval(dlgTyping);
      dlgTyping = null;
      showOpts();
    }
  }, 22);
  out.dataset.full = text;
}
function showOpts() {
  const opts = $('#vg-dialog-opts');
  opts.innerHTML = '';
  $('#vg-dialog-more').hidden = !dlgLines.length && dialog.options.length > 0;
  if (dlgLines.length) return;
  dialog.options.forEach((o) => {
    const b = el('button', 'vg-btn', o.label);
    b.type = 'button';
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      o.fn();
    });
    opts.appendChild(b);
  });
}
function dialogAdvance() {
  const out = $('#vg-dialog-text');
  if (dlgTyping) {
    clearInterval(dlgTyping);
    dlgTyping = null;
    out.textContent = out.dataset.full;
    showOpts();
    return;
  }
  if (dlgLines.length) return nextLine();
  if (!dialog.options.length) dialogClose();
}
function dialogClose() {
  dialog.open = false;
  dlg.hidden = true;
  clearInterval(dlgTyping);
  const d = dlgDone;
  dlgDone = null;
  lastAct = '';
  if (d) d();
}
dlg.addEventListener('click', () => dialogAdvance());
function sayOne(text) {
  showDialog('💭', [text]);
}

// ---------------------------------------------------------------- sleep
function askSleep() {
  const fest = festivalToday();
  showDialog('🛏️', [T('sleep') + (fest && S.time < 1200 ? `\n${fest.emoji} ${tr(fest)}` : '')], [
    { label: '🌙 ' + T('sleepYes'), fn: () => {
      dialogClose();
      sleep(false);
    } },
    { label: T('notYet'), fn: () => dialogClose() }
  ]);
}
let sleeping = false;
function sleep(passedOut) {
  if (sleeping) return;
  sleeping = true;
  audio.play('sleep');
  const ov = $('#vg-sleep');
  ov.hidden = false;
  ov.classList.remove('show');
  void ov.offsetWidth;
  ov.classList.add('show');
  const earnedToday = S.earned;
  setTimeout(() => {
    newDay(passedOut);
    const se = D.SEASONS[S.season];
    const fest = festivalToday();
    const letters = S.letters.length;
    $('#vg-sleep-text').innerHTML = `<div class="big">${se.emoji} ${tr(se)} ${S.day}</div><div>${T('year')} ${S.year} · ${WEATHER_EMOJI[S.weather]}</div>${fest ? `<div class="fest">${fest.emoji} ${T('festivalToday')} ${tr(fest)}</div>` : ''}${S.weather !== 'sun' ? `<div>💧 ${T('wateredAll')}</div>` : ''}${letters ? `<div>📬 ×${letters}</div>` : ''}${passedOut ? `<div>${T('passOut')}</div>` : ''}${earnedToday ? `<div>🪙 ${fmt(earnedToday)}</div>` : ''}`;
    S.earned = 0;
    audio.play('morning');
  }, 900);
  setTimeout(() => {
    ov.classList.remove('show');
    setTimeout(() => {
      ov.hidden = true;
      $('#vg-sleep-text').innerHTML = '';
      sleeping = false;
    }, 700);
  }, 3600);
}

// ---------------------------------------------------------------- static text / start screen
function applyStaticText() {
  document.title = `${T('title')} · Minh & Thy`;
  document.querySelectorAll('[data-t]').forEach((n) => (n.textContent = T(n.dataset.t)));
  $('#vg-continue').hidden = !load();
}
function start(state) {
  S = state;
  scene.fog.near = 38;
  scene.fog.far = 90;
  $('#vg-start').hidden = true;
  $('#vg-hud').hidden = false;
  player.mesh = makeCharacter({ who: S.who });
  scene.add(player.mesh);
  buildHome();
  buildFarmFence();
  ROCKS.forEach((_, i) => buildRock(i));
  rebuildDecor();
  if (!S.forage.length) spawnForage();
  rebuildForage();
  applySeason();
  refreshAllTiles();
  updateTreeVisuals();
  rebuildObstacles();
  wakeUp();
  refreshHUD();
  refreshHotbar();
  if (!S.intro) {
    S.intro = true;
    setTimeout(() => {
      showDialog('🏡 ' + T('welcomeTitle'), [T('welcome1'), T('welcome2'), T('welcome3')], [], () => save());
    }, 600);
  }
  save();
}
$('#vg-continue').addEventListener('click', () => {
  audio.unlock();
  start(load());
});
document.querySelectorAll('[data-who]').forEach((b) =>
  b.addEventListener('click', () => {
    audio.unlock();
    if (load() && !confirm(T('resetConfirm'))) return;
    start(newState(b.dataset.who));
  })
);
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
$('#vg-btn-bag').addEventListener('click', () => openBag());
$('#vg-btn-catalog').addEventListener('click', () => openCatalog());
$('#vg-btn-journal').addEventListener('click', () => openJournal());
$('#vg-btn-settings').addEventListener('click', () => openSettings());
addEventListener('pagehide', () => S && save());
document.addEventListener('visibilitychange', () => document.hidden && S && save());
if (localStorage.getItem('llvSound') === '0') audio.setEnabled(false);
applyStaticText();
document.documentElement.lang = lang;

// ---------------------------------------------------------------- main loop
const clock = new THREE.Clock();
let elapsed = 0;
let hudTimer = 0;
let targetTimer = 0;
let lastHour = -1;
let fireworkTimer = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta());
  elapsed += dt;
  if (!S) {
    // idle fly-over behind the start screen
    const a = elapsed * 0.05;
    camera.position.set(Math.cos(a) * 40, 26, Math.sin(a) * 40 + 4);
    camera.lookAt(0, 0, 4);
    renderer.render(scene, camera);
    return;
  }
  update(dt);
  renderer.render(scene, camera);
}
function update(dt) {
  const paused = panelOpen() || sleeping;
  if (!paused) {
    const before = S.time;
    S.time += dt / SEC_PER_MIN;
    if (Math.floor(S.time / 60) !== lastHour) {
      lastHour = Math.floor(S.time / 60);
      if (lastHour % 3 === 0) save();
      applyWeather();
    }
    if (before < 1170 && S.time >= 1170) applyWeather();
    if (S.time >= 1560) sleep(true);
  }
  if (actionQueued) {
    actionQueued = false;
    if (!panelOpen()) doAction();
  }
  if (!paused || dialog.open) updatePlayer(paused ? 0 : dt);
  updateFishing(paused ? 0 : dt);
  updateHouseFade(dt);
  updateBugs(paused ? 0 : dt);
  updateFades(dt);
  // tree shake animation
  for (let i = treeShakes.length - 1; i >= 0; i--) {
    const s = treeShakes[i];
    s.t += dt;
    const m = treeMeshes[s.i];
    m.rotation.z = Math.sin(s.t * 40) * 0.04 * s.amt * (1 - s.t / 0.5);
    if (s.t > 0.5) {
      m.rotation.z = 0;
      treeShakes.splice(i, 1);
    }
  }
  // festival fireworks
  const fest = festivalToday();
  if (fest && (fest.id === 'fireworks' || fest.id === 'tet') && S.time > 1200 && S.time < 1400 && !paused) {
    fireworkTimer -= dt;
    if (fireworkTimer <= 0) {
      fireworkTimer = 0.5 + rand() * 1.2;
      launchFirework();
    }
  }
  updateFireworks(dt);
  particles.update(dt);
  updateFloaters(dt);
  terrain.update(elapsed);
  clouds.forEach((c, i) => {
    c.position.x += dt * (0.6 + (i % 3) * 0.2);
    if (c.position.x > 120) c.position.x = -120;
  });
  weatherFx.update(dt, camera.position.x, camera.position.z - 8, elapsed);
  updateLighting();
  updateCamera(dt);
  targetTimer -= dt;
  if (targetTimer <= 0) {
    targetTimer = 0.12;
    currentTarget = panelOpen() ? null : findTarget();
    refreshActionButton();
    updateGhost();
  }
  hudTimer -= dt;
  if (hudTimer <= 0) {
    hudTimer = 0.5;
    refreshHUD();
  }
  const shoreD = Math.abs(W.islandD(player.pos.x, player.pos.y) - 0.95);
  audio.ambient(dt, { night: isNight(), rain: S.weather === 'rain', snow: S.weather === 'snow', season: S.season, shore: clamp(1 - shoreD * 6, 0, 1) });
}

// placement ghost: shows where decor would go
const ghost = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.04, 0.96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }));
ghost.userData.noOutline = true;
scene.add(ghost);
// tile cursor: shows the farm tile you'll work on
const cursor = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 4, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false }));
cursor.rotation.x = -Math.PI / 2;
cursor.rotation.z = Math.PI / 4;
cursor.userData.noOutline = true;
scene.add(cursor);
function updateGhost() {
  const tg = currentTarget;
  ghost.visible = !!(tg && tg.act === 'place');
  if (ghost.visible) ghost.position.set(tg.spot.x, groundY(tg.spot.x, tg.spot.z) + 0.05, tg.spot.z);
  cursor.visible = !!(tg && tg.tile);
  if (cursor.visible) {
    const c = tileCenter(tg.tile.i, tg.tile.j);
    cursor.position.set(c.x, W.heightAt(c.x, c.z) + 0.1, c.z);
    cursor.scale.setScalar(1.35);
  }
}

frame();

// ---------------------------------------------------------------- debug hooks
window.__village = {
  state: () => S,
  setTime: (m) => (S.time = m),
  nextDay: () => newDay(),
  give: (id, n = 1) => addItem(id, n),
  coins: (n) => {
    S.coins += n;
    refreshHUD();
  },
  tp: (x, z) => player.pos.set(x, z),
  pos: () => [player.pos.x, player.pos.y],
  inside: () => inside(),
  catalog: (tab) => openCatalog(tab),
  fade: () => houseFade,
  face: (x, z) => player.dir.set(x, z).normalize(),
  act: () => doAction(),
  target: () => findTarget(),
  season: (s) => {
    S.season = s;
    applySeason();
  },
  weather: (w) => {
    S.weather = w;
    applyWeather();
  },
  day: (d) => {
    S.day = d;
    applyFestival();
  },
  start: (who = 'thy') => start(newState(who)),
  zoom: (z) => (zoom = z),
  bugs: () => bugs.map((b) => b.id),
  W,
  tick: (sec) => {
    for (let t = 0; t < sec; t += 0.05) update(0.05);
  },
  info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, progs: renderer.info.programs.length }),
  debug: DEBUG
};
