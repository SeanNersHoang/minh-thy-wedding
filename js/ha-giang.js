/**
 * Minh & Thy — Hà Giang sunset ride.
 * Not a game: a short film you just watch. Minh and Thy ride a motorbike along
 * the Mã Pì Lèng pass above the Nho Quế river, climb the hairpin bends of the
 * Thẩm Mã slope, pass a Hmong village with buckwheat flowers and stop at a
 * lookout to watch the sun go down. The camera directs itself.
 *
 * Debug / tests: ?still=1 stops the clock; window.__ride.seek(seconds) renders one frame.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { makeChibi } from './engine-3d.js?v=24';
import { createFilmAudio } from './ha-giang-audio.js?v=1';

const $ = (sel) => document.querySelector(sel);
const params = new URLSearchParams(window.location.search);
const STILL = params.get('still') === '1';
// ?sound=0 keeps the film silent (the side-by-side preview page uses it)
const SOUND = !STILL && params.get('sound') !== '0';
// Optional rendering upgrades, switched on with ?fx=light,glow,mist,smooth,grain,dusk (or ?fx=all)
// All upgrades are on by default; ?fx=none gives the plain look, or list the ones you want
const FX = new Set((params.get('fx') || 'all').split(',').map((v) => v.trim()).filter(Boolean));
if (FX.has('all')) ['light', 'glow', 'mist', 'smooth', 'grain', 'dusk'].forEach((f) => FX.add(f));

// Valley mist: fog that also thickens with depth below the ridges, so the canyon fills with haze
if (FX.has('mist')) {
  THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth;\n varying float vFogHeight;\n#endif';
  THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z;\n vFogHeight = ( inverse( viewMatrix ) * mvPosition ).y;\n#endif';
  THREE.ShaderChunk.fog_pars_fragment = THREE.ShaderChunk.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth;\n varying float vFogHeight;');
  THREE.ShaderChunk.fog_fragment = [
    '#ifdef USE_FOG',
    ' #ifdef FOG_EXP2',
    '  float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',
    ' #else',
    '  float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );',
    ' #endif',
    ' float mist = exp( - max( vFogHeight - 2.0, 0.0 ) / 18.0 ) * 0.45 * ( 1.0 - exp( - vFogDepth / 90.0 ) );',
    ' vec3 mistColor = mix( fogColor, vec3( 1.0, 0.88, 0.8 ), 0.4 );',
    ' gl_FragColor.rgb = mix( gl_FragColor.rgb, mistColor, mist * ( 1.0 - fogFactor ) );',
    ' gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
    '#endif'
  ].join('\n');
}

// ------------------------------------------------------------------ language
const LANG = (() => {
  try {
    const q = params.get('lang');
    if (q === 'vi' || q === 'en') return q;
    return localStorage.getItem('minhThyLang') === 'vi' ? 'vi' : 'en';
  } catch (_) {
    return 'en';
  }
})();
const tr = (en, vi) => (LANG === 'vi' ? vi : en);
document.documentElement.lang = LANG;

// ------------------------------------------------------------------ helpers
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(i, j) {
  let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, z) {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const fx = x - i;
  const fz = z - j;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j);
  const b = hash2(i + 1, j);
  const c = hash2(i, j + 1);
  const d = hash2(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z) {
  let s = 0;
  let amp = 1;
  let f = 1;
  let n = 0;
  for (let o = 0; o < 4; o++) {
    s += amp * vnoise(x * f + o * 17.3, z * f - o * 9.1);
    n += amp;
    amp *= 0.5;
    f *= 2.03;
  }
  return s / n;
}
const col = (hex) => new THREE.Color(hex);

// ------------------------------------------------------------------ world layout
// The Nho Quế river winds north–south through a deep canyon. The road runs along the
// east wall (the sun sets in the west, across the canyon).
const riverX = (z) => 35 * Math.sin(z / 95) + 18 * Math.sin(z / 41 + 1.3);
const riverSlope = (z) => (35 / 95) * Math.cos(z / 95) + (18 / 41) * Math.cos(z / 41 + 1.3);
function riverDist(x, z) {
  const s = riverSlope(z);
  return Math.abs(x - riverX(z)) / Math.sqrt(1 + s * s);
}

// Road control points
const ctrl = [];
// A — Mã Pì Lèng: hugging the canyon wall
for (let z = 490; z >= 70; z -= 30) ctrl.push([riverX(z) + 52 + 9 * Math.sin(z / 33), z]);
// B — Thẩm Mã: five legs joined by hairpins, climbing east up the slope
const SW_TOP = 36;
const SW_BOT = -14;
const x0 = riverX(SW_TOP) + 54;
const LEG_GAP = 21;
const HP_R = 7.5;
const legStarts = [];
const LEGS = 5; // odd, so the last leg heads north toward the village
for (let i = 0; i < LEGS; i++) {
  const dir = i % 2 === 0 ? -1 : 1; // -1: heading north (−z)
  const xs = x0 + i * LEG_GAP;
  const zs = dir < 0 ? SW_TOP : SW_BOT;
  const ze = dir < 0 ? SW_BOT : SW_TOP;
  legStarts.push([xs, zs]);
  for (let k = 0; k <= 3; k++) ctrl.push([xs + (6 * k) / 3, lerp(zs, ze, k / 3)]);
  if (i < LEGS - 1) {
    const cx = xs + 6 + HP_R;
    for (let k = 1; k < 6; k++) {
      const th = Math.PI - (k / 6) * Math.PI;
      ctrl.push([cx + HP_R * Math.cos(th), ze + dir * HP_R * Math.sin(th) * 1.15]);
    }
  }
}
const xTop = x0 + (LEGS - 1) * LEG_GAP + 6;
// C — the plateau: a Hmong village, then west to a lookout over the canyon
const VILLAGE = [xTop + 10, -112];
[
  [xTop + 4, -45],
  [xTop + 12, -85],
  [xTop + 10, -115],
  [xTop + 2, -142],
  [xTop - 10, -160],
  [xTop - 24, -170],
  [xTop - 40, -175],
  [xTop - 52, -177]
].forEach((p) => ctrl.push(p));
const LOOKOUT = [xTop - 52, -177];

const curve = new THREE.CatmullRomCurve3(
  ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z)),
  false,
  'centripetal'
);
const ROAD_LEN = curve.getLength();
const NS = Math.round(ROAD_LEN); // ~1 m spacing
const pts = curve.getSpacedPoints(NS);
const N = pts.length;
const DS = ROAD_LEN / NS;
const rx = new Float32Array(N);
const rz = new Float32Array(N);
pts.forEach((p, i) => {
  rx[i] = p.x;
  rz[i] = p.z;
});
// Forward (horizontal) and right vectors at each sample
const fx = new Float32Array(N);
const fz = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const a = Math.max(0, i - 1);
  const b = Math.min(N - 1, i + 1);
  const dx = rx[b] - rx[a];
  const dz = rz[b] - rz[a];
  const l = Math.hypot(dx, dz) || 1;
  fx[i] = dx / l;
  fz[i] = dz / l;
}
const nearestSample = (x, z) => {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < N; i++) {
    const d = (rx[i] - x) ** 2 + (rz[i] - z) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
};
const S_B = nearestSample(legStarts[0][0], legStarts[0][1]);
const S_C = nearestSample(xTop, SW_BOT);
const S_VILLAGE = nearestSample(VILLAGE[0], VILLAGE[1]);

// Spatial grid of road samples (every 2 m) for distance queries
const CELL = 10;
const roadGrid = new Map();
for (let i = 0; i < N; i += 2) {
  const key = `${Math.floor(rx[i] / CELL)},${Math.floor(rz[i] / CELL)}`;
  if (!roadGrid.has(key)) roadGrid.set(key, []);
  roadGrid.get(key).push(i);
}
let ry = null; // road heights, filled in below
function roadQuery(x, z, radius) {
  const cx = Math.floor(x / CELL);
  const cz = Math.floor(z / CELL);
  const rc = Math.ceil(radius / CELL);
  let dmin = Infinity;
  let wsum = 0;
  let hsum = 0;
  for (let a = -rc; a <= rc; a++) {
    for (let b = -rc; b <= rc; b++) {
      const list = roadGrid.get(`${cx + a},${cz + b}`);
      if (!list) continue;
      for (const i of list) {
        const d = Math.hypot(rx[i] - x, rz[i] - z);
        if (d < dmin) dmin = d;
        if (ry && d < radius) {
          const w = 1 / (d * d * d * d + 0.5);
          wsum += w;
          hsum += w * ry[i];
        }
      }
    }
  }
  return { d: dmin, h: wsum > 0 ? hsum / wsum : 0 };
}

// Karst peaks (the haystack-shaped limestone mountains of Hà Giang)
const peaks = [];
{
  const r = rng(20261225);
  let tries = 0;
  while (peaks.length < 150 && tries < 6000) {
    tries++;
    const x = -350 + r() * 700;
    const z = -530 + r() * 1060;
    const R = 22 + r() * 30;
    const west = x < riverX(z);
    if (!west && r() < 0.35) continue;
    const dR = riverDist(x, z);
    if (dR < R * 0.75 + 14) continue;
    if (roadQuery(x, z, 80).d < R + 16) continue;
    // keep the view west from the lookout open
    if (Math.hypot(x - (LOOKOUT[0] - 70), z - LOOKOUT[1]) < 55) continue;
    const far = smooth(120, 300, dR);
    const H = (16 + r() * 30 + far * (20 + r() * 40)) * (R / 34);
    const a = r() * Math.PI;
    const e = 0.75 + r() * 0.5;
    peaks.push({ x, z, R, H, ca: Math.cos(a), sa: Math.sin(a), e });
  }
}
function peaksAt(x, z) {
  let h = 0;
  for (const p of peaks) {
    const dx = x - p.x;
    const dz = z - p.z;
    if (Math.abs(dx) > p.R * 1.4 || Math.abs(dz) > p.R * 1.4) continue;
    const u = (dx * p.ca + dz * p.sa) / (p.R * p.e);
    const v = (-dx * p.sa + dz * p.ca) / (p.R / p.e);
    const r2 = u * u + v * v;
    if (r2 >= 1) continue;
    h += p.H * Math.pow(1 - Math.pow(r2, 1.2), 1.3) * (0.92 + 0.16 * vnoise(x / 9, z / 9));
  }
  return h;
}

function canyon(d) {
  if (d < 7) return -3;
  return -3 + 60 * (1 - Math.exp(-(d - 7) / 30)) + 0.08 * Math.max(0, d - 80);
}
// The plateau east of the canyon (where the hairpins climb to the village and the lookout)
function plateau(x, z, dR) {
  if (x < riverX(z)) return 0;
  return 46 * smooth(55, 125, dR) * smooth(95, 30, z);
}
const TERRACE = 2.4;
function terraceMask(x, z, dR) {
  return smooth(0.5, 0.6, fbm(x / 85 + 7, z / 85 - 3)) * smooth(30, 50, dR) * (1 - smooth(170, 230, dR));
}
// Natural ground (before the road is cut in)
function natural(x, z, out) {
  const dR = riverDist(x, z);
  let h = canyon(dR) + plateau(x, z, dR);
  const wild = smooth(10, 45, dR);
  h += (fbm(x / 70, z / 70) - 0.5) * 26 * wild;
  h += (fbm(x / 150 + 11, z / 150 - 4) - 0.5) * 50 * smooth(90, 260, dR);
  h += (vnoise(x / 14, z / 14) - 0.5) * 3.5 * wild;
  const pk = peaksAt(x, z);
  let tm = terraceMask(x, z, dR) * (1 - smooth(0, 5, pk));
  if (tm > 0.001) {
    const q = h / TERRACE;
    const fl = Math.floor(q);
    const ht = (fl + smooth(0.7, 1, q - fl)) * TERRACE;
    h += (ht - h) * tm;
  }
  if (out) {
    out.dR = dR;
    out.pk = pk;
    out.tm = tm;
  }
  return h + pk;
}

// Road heights: follow the ground, smoothed, with a gentle maximum grade
ry = new Float32Array(N);
{
  const raw = new Float32Array(N);
  for (let i = 0; i < N; i++) raw[i] = natural(rx[i], rz[i]);
  let a = raw;
  for (let pass = 0; pass < 3; pass++) {
    const b = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      let n = 0;
      for (let k = -22; k <= 22; k++) {
        const j = Math.min(N - 1, Math.max(0, i + k));
        s += a[j];
        n++;
      }
      b[i] = s / n;
    }
    a = b;
  }
  const G = 0.14 * DS;
  for (let i = 1; i < N; i++) a[i] = Math.min(a[i - 1] + G, Math.max(a[i - 1] - G, a[i]));
  for (let i = N - 2; i >= 0; i--) a[i] = Math.min(a[i + 1] + G, Math.max(a[i + 1] - G, a[i]));
  ry.set(a);
}
// Which side of the road drops away (+1 = right, −1 = left)
const valleySide = new Int8Array(N);
const dropDepth = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const rxv = -fz[i];
  const rzv = fx[i];
  const hr = natural(rx[i] + rxv * 9, rz[i] + rzv * 9);
  const hl = natural(rx[i] - rxv * 9, rz[i] - rzv * 9);
  valleySide[i] = hr < hl ? 1 : -1;
  dropDepth[i] = ry[i] - Math.min(hr, hl);
}

// ------------------------------------------------------------------ renderer & scene
const viewport = $('#viewport');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
const MOBILE = Math.min(window.innerWidth, window.innerHeight) < 700;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.6 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.32;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const FOG = 0xefb08c;
scene.fog = new THREE.FogExp2(FOG, 0.0013);
scene.background = col(FOG);
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.3, 4200);

// The sun sits low in the west-north-west, just above the far ridges
const SUN_DIR = new THREE.Vector3(-0.86, 0.13, -0.4).normalize();
const hemi = new THREE.HemisphereLight(0xffd2b0, 0x5a6680, 1.5);
scene.add(hemi);
const fill = new THREE.AmbientLight(0x8a6f9a, 0.35);
scene.add(fill);
const sunLight = new THREE.DirectionalLight(0xffb878, 2.6);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sunLight.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 420 });
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.04;
scene.add(sunLight);
scene.add(sunLight.target);

// ---------------------------------------------------------------- sky, sun, clouds
function softTexture(stops, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, color]) => grd.addColorStop(o, color));
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// The sun as it is right now (with ?fx=dusk it sinks during the film)
const sunNow = SUN_DIR.clone();
const SKY_A = { top: col(0x2e3466), upper: col(0x8a5f93), mid: col(0xe58a86), low: col(0xffb877) };
const SKY_B = { top: col(0x1e2350), upper: col(0x6e4a88), mid: col(0xda7080), low: col(0xffa060) };
const skyNow = { top: new THREE.Color(), upper: new THREE.Color(), mid: new THREE.Color(), low: new THREE.Color() };
const skyGeo = new THREE.SphereGeometry(3000, 48, 24);
skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
const skyDirs = [];
{
  const v = new THREE.Vector3();
  for (let i = 0; i < skyGeo.attributes.position.count; i++) skyDirs.push(v.fromBufferAttribute(skyGeo.attributes.position, i).clone().normalize());
}
function paintSky(k) {
  Object.keys(skyNow).forEach((key) => skyNow[key].copy(SKY_A[key]).lerp(SKY_B[key], k));
  const { top, upper, mid, low } = skyNow;
  const glow = col(0xffe0a3);
  const fogC = scene.fog.color;
  const tmp = new THREE.Color();
  const ca = skyGeo.attributes.color;
  skyDirs.forEach((v, i) => {
    const y = v.y;
    if (y > 0.35) tmp.copy(upper).lerp(top, Math.min(1, (y - 0.35) / 0.5));
    else if (y > 0.12) tmp.copy(mid).lerp(upper, (y - 0.12) / 0.23);
    else if (y > -0.02) tmp.copy(low).lerp(mid, Math.max(0, (y + 0.02) / 0.14));
    else tmp.copy(low).lerp(fogC, Math.min(1, -y * 6));
    const sunAmt = Math.max(0, v.dot(sunNow));
    tmp.lerp(glow, Math.pow(sunAmt, 6) * 0.85);
    tmp.lerp(col(0xffa070), Math.pow(sunAmt, 2) * (0.18 + 0.12 * k) * (1 - Math.min(1, Math.abs(y) * 3)));
    ca.setXYZ(i, tmp.r, tmp.g, tmp.b);
  });
  ca.needsUpdate = true;
}
paintSky(0);
{
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
  scene.userData.sky = sky;
}
// Stars come out over the end card (with ?fx=dusk)
const stars = (() => {
  const r = rng(5);
  const p = [];
  for (let k = 0; k < 700; k++) {
    const a = r() * Math.PI * 2;
    const y = 0.12 + Math.pow(r(), 0.7) * 0.88;
    const rr = Math.sqrt(1 - y * y);
    p.push(Math.cos(a) * rr * 2800, y * 2800, Math.sin(a) * rr * 2800);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6e8, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return m;
})();
const windowMats = [];
const sunGroup = new THREE.Group();
scene.add(sunGroup);
{
  const glowTex = softTexture([
    [0, 'rgba(255,246,214,1)'],
    [0.08, 'rgba(255,236,180,0.95)'],
    [0.2, 'rgba(255,190,120,0.45)'],
    [0.5, 'rgba(255,140,100,0.12)'],
    [1, 'rgba(255,120,90,0)']
  ]);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, fog: false, depthWrite: false, transparent: true }));
  glow.scale.set(900, 900, 1);
  sunGroup.add(glow);
  const coreTex = softTexture([
    [0, 'rgba(255,252,235,1)'],
    [0.6, 'rgba(255,240,200,1)'],
    [0.75, 'rgba(255,220,160,0.6)'],
    [1, 'rgba(255,200,140,0)']
  ]);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: coreTex, fog: false, depthWrite: false, transparent: true }));
  core.scale.set(120, 120, 1);
  sunGroup.add(core);
}
const cloudTex = softTexture([
  [0, 'rgba(255,255,255,0.95)'],
  [0.45, 'rgba(255,255,255,0.55)'],
  [1, 'rgba(255,255,255,0)']
]);
const clouds = [];
{
  const r = rng(7);
  for (let i = 0; i < 16; i++) {
    const az = Math.atan2(SUN_DIR.z, SUN_DIR.x) + (r() - 0.5) * 2.6;
    const el = 0.05 + r() * 0.2;
    const dist = 2300 + r() * 400;
    const nearSun = 1 - Math.min(1, Math.abs(az - Math.atan2(SUN_DIR.z, SUN_DIR.x)) / 1.3);
    const tint = col(0xd58aa0).lerp(col(0xffc58a), nearSun * 0.8 + r() * 0.2);
    const m = new THREE.SpriteMaterial({ map: cloudTex, color: tint, fog: false, depthWrite: false, transparent: true, opacity: 0.55 + r() * 0.3 });
    const s = new THREE.Sprite(m);
    s.position.set(Math.cos(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.sin(az) * Math.cos(el) * dist);
    s.scale.set(380 + r() * 420, 40 + r() * 50, 1);
    s.userData.base = s.position.clone();
    s.userData.speed = 2 + r() * 3;
    clouds.push(s);
    sunGroup.add(s);
  }
}

// Glow: bloom on the sun, headlights and lit windows, a softer filmic colour curve and a lens flare
let composer = null;
let bloomPass = null;
if (FX.has('glow')) {
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { Lensflare, LensflareElement }] = await Promise.all([
    import('three/addons/postprocessing/EffectComposer.js'),
    import('three/addons/postprocessing/RenderPass.js'),
    import('three/addons/postprocessing/UnrealBloomPass.js'),
    import('three/addons/postprocessing/OutputPass.js'),
    import('three/addons/objects/Lensflare.js')
  ]);
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2), 0.42, 0.5, 0.86);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  const ring = (inner) =>
    softTexture(
      inner
        ? [[0, 'rgba(255,240,210,0.9)'], [0.3, 'rgba(255,200,150,0.35)'], [1, 'rgba(255,160,120,0)']]
        : [[0, 'rgba(255,220,180,0)'], [0.75, 'rgba(255,200,160,0.18)'], [0.85, 'rgba(255,190,150,0.32)'], [1, 'rgba(255,180,140,0)']],
      128
    );
  const flareLight = new THREE.PointLight(0xffffff, 0, 1);
  flareLight.position.copy(SUN_DIR).multiplyScalar(2500);
  flareLight.userData.isFlare = true;
  const lf = new Lensflare();
  lf.addElement(new LensflareElement(ring(true), 300, 0, new THREE.Color(0xffd9a8)));
  lf.addElement(new LensflareElement(ring(false), 46, 0.5, new THREE.Color(0x8a5a44)));
  lf.addElement(new LensflareElement(ring(true), 22, 0.7, new THREE.Color(0x7a4a3a)));
  lf.addElement(new LensflareElement(ring(false), 70, 0.95, new THREE.Color(0x5a4a78)));
  flareLight.add(lf);
  sunGroup.add(flareLight);
}
function render() {
  if (composer) composer.render();
  else renderer.render(scene, camera);
}

// Distant ridges in layers, bluer and lighter with distance (aerial perspective)
const ridges = new THREE.Group();
scene.add(ridges);
[
  [1150, 0x7d5f86, 190, 1],
  [1500, 0x9c7593, 230, 2],
  [1900, 0xc28d98, 260, 3]
].forEach(([radius, hex, amp, seed]) => {
  const r = rng(seed * 101);
  const bumps = [];
  for (let i = 0; i < 70; i++) bumps.push({ a: r() * Math.PI * 2, w: 0.025 + r() * 0.06, h: (0.35 + r() * 0.65) * amp });
  const SEG = 720;
  const posArr = [];
  const colArr = [];
  const idx = [];
  const c = col(hex);
  const cTop = c.clone().lerp(col(0xffc59a), 0.12);
  const cLow = c.clone().lerp(col(FOG), 0.55);
  for (let i = 0; i <= SEG; i++) {
    const a = (i / SEG) * Math.PI * 2;
    let h = 25 + 18 * Math.sin(a * 7 + seed);
    for (const b of bumps) {
      let da = Math.abs(a - b.a);
      da = Math.min(da, Math.PI * 2 - da);
      if (da < b.w) h = Math.max(h, b.h * Math.pow(1 - (da / b.w) ** 2, 1.2));
    }
    const x = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    posArr.push(x, -80, z, x, h, z);
    colArr.push(cLow.r, cLow.g, cLow.b, cTop.r, cTop.g, cTop.b);
    if (i < SEG) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
  m.renderOrder = -5;
  m.frustumCulled = false;
  ridges.add(m);
});

// ---------------------------------------------------------------- terrain
const TX0 = -380;
const TX1 = 380;
const TZ0 = -560;
const TZ1 = 560;
const STEP = 3;
const NX = Math.round((TX1 - TX0) / STEP) + 1;
const NZ = Math.round((TZ1 - TZ0) / STEP) + 1;
const heights = new Float32Array(NX * NZ);
const aux = { tm: new Float32Array(NX * NZ), pk: new Float32Array(NX * NZ), dR: new Float32Array(NX * NZ), dRoad: new Float32Array(NX * NZ) };
const W0 = 4.4;
const W1 = 26;
{
  const o = {};
  for (let j = 0; j < NZ; j++) {
    const z = TZ0 + j * STEP;
    for (let i = 0; i < NX; i++) {
      const x = TX0 + i * STEP;
      let h = natural(x, z, o);
      const q = roadQuery(x, z, W1);
      if (q.d < W1) {
        const infl = 1 - smooth(W0, W1, q.d);
        h += (q.h - 0.14 - h) * infl;
      }
      const k = j * NX + i;
      heights[k] = h;
      aux.tm[k] = o.tm;
      aux.pk[k] = o.pk;
      aux.dR[k] = o.dR;
      aux.dRoad[k] = q.d;
    }
  }
}
function heightAt(x, z) {
  const gx = Math.min(NX - 1.001, Math.max(0, (x - TX0) / STEP));
  const gz = Math.min(NZ - 1.001, Math.max(0, (z - TZ0) / STEP));
  const i = Math.floor(gx);
  const j = Math.floor(gz);
  const u = gx - i;
  const v = gz - j;
  const a = heights[j * NX + i];
  const b = heights[j * NX + i + 1];
  const c = heights[(j + 1) * NX + i];
  const d = heights[(j + 1) * NX + i + 1];
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
// Buckwheat (pink flowers) around the village and in patches on the plateau
function buckwheat(x, z, dR, slope) {
  const field = smooth(95, 35, Math.hypot(x - VILLAGE[0], z - VILLAGE[1]));
  const patches = smooth(0.64, 0.7, fbm(x / 38 + 21, z / 38 - 5)) * smooth(70, 110, dR) * smooth(140, 60, Math.hypot(x - VILLAGE[0], z - VILLAGE[1]));
  return Math.max(field * smooth(0.4, 0.62, fbm(x / 22 - 3, z / 22 + 8) + 0.2), patches) * (1 - smooth(0.55, 0.9, slope));
}
// Baked light: the low sun is blocked by ridges and karst peaks, so whole slopes fall into
// soft blue-violet shadow; nooks and valley floors get ambient occlusion
const SUN_FLAT = Math.hypot(SUN_DIR.x, SUN_DIR.z);
const SUN_TAN = SUN_DIR.y / SUN_FLAT;
function sunVisibility(x, z, y0) {
  let vis = 1;
  let t = 2;
  const hx = SUN_DIR.x / SUN_FLAT;
  const hz = SUN_DIR.z / SUN_FLAT;
  while (t < 750) {
    const px = x + hx * t;
    const pz = z + hz * t;
    if (px < TX0 || px > TX1 || pz < TZ0 || pz > TZ1) break;
    const clear = y0 + SUN_TAN * t - heightAt(px, pz);
    vis = Math.min(vis, clear / (t * 0.045));
    if (vis <= 0) return 0;
    t += 1.5 + t * 0.035;
  }
  return Math.max(0, Math.min(1, vis));
}
function ambientOcclusion(x, z, h) {
  let occ = 0;
  for (let d = 0; d < 8; d++) {
    const a = (d * Math.PI) / 4 + 0.3;
    const cx = Math.cos(a);
    const cz = Math.sin(a);
    let m = 0;
    for (const r of [4, 10, 22, 45]) m = Math.max(m, (heightAt(x + cx * r, z + cz * r) - h) / r);
    occ += m / Math.sqrt(1 + m * m);
  }
  return occ / 8;
}
function shadeLight(c, x, z, h) {
  const vis = sunVisibility(x, z, h + 0.4);
  const ao = 1 - 0.42 * ambientOcclusion(x, z, h);
  c.r *= lerp(0.62, 1, vis) * ao;
  c.g *= lerp(0.64, 1, vis) * ao;
  c.b *= lerp(0.86, 1, vis) * ao;
  return c;
}
function bakeTerrainLight(colors) {
  const c = new THREE.Color();
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      c.setRGB(colors[k * 3], colors[k * 3 + 1], colors[k * 3 + 2]);
      shadeLight(c, TX0 + i * STEP, TZ0 + j * STEP, heights[k]);
      colors[k * 3] = c.r;
      colors[k * 3 + 1] = c.g;
      colors[k * 3 + 2] = c.b;
    }
  }
}
const terrain = (() => {
  const pos = new Float32Array(NX * NZ * 3);
  const colors = new Float32Array(NX * NZ * 3);
  const c = new THREE.Color();
  const grassA = col(0x5f9a3f);
  const grassB = col(0x95b852);
  const highG = col(0x4f8045);
  const rockA = col(0xaaa498);
  const rockB = col(0x857f75);
  const scrub = col(0x5a8540);
  const terrGold = col(0xd2ae4a);
  const terrGreen = col(0x9cb44a);
  const pinkA = col(0xe7a2c8);
  const pinkB = col(0xd681b6);
  const sand = col(0x8e7b5f);
  const dirt = col(0x8d6c4b);
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      const x = TX0 + i * STEP;
      const z = TZ0 + j * STEP;
      const h = heights[k];
      pos[k * 3] = x;
      pos[k * 3 + 1] = h;
      pos[k * 3 + 2] = z;
      const hx = heights[j * NX + Math.min(NX - 1, i + 1)] - heights[j * NX + Math.max(0, i - 1)];
      const hz = heights[Math.min(NZ - 1, j + 1) * NX + i] - heights[Math.max(0, j - 1) * NX + i];
      const slope = Math.hypot(hx, hz) / (2 * STEP);
      const n1 = vnoise(x / 23, z / 23);
      const n2 = vnoise(x / 7 + 40, z / 7);
      c.copy(grassA).lerp(grassB, n1);
      c.lerp(highG, smooth(110, 190, h) * 0.6);
      const tm = aux.tm[k];
      if (tm > 0.25 && slope < 1.1 && aux.dRoad[k] > 22) {
        const q = h / TERRACE;
        const lip = q - Math.floor(q) > 0.82 ? 0.78 : 1;
        const t = c.clone();
        t.copy(terrGreen).lerp(terrGold, smooth(0.35, 0.7, vnoise(x / 40 - 9, z / 40 + 2)));
        t.multiplyScalar(lip);
        c.lerp(t, smooth(0.25, 0.6, tm));
      }
      const bw = buckwheat(x, z, aux.dR[k], slope);
      if (bw > 0.05) c.lerp(c.clone().copy(pinkA).lerp(pinkB, n2), bw);
      // grassy road cuts; bare rock only on the karst and natural cliffs
      const rocky = smooth(0.85, 1.5, slope) * (aux.pk[k] > 3 ? 1 : smooth(10, 24, aux.dRoad[k]));
      if (rocky > 0) {
        const r = rockA.clone().lerp(rockB, n2);
        r.lerp(scrub, smooth(0.5, 0.75, vnoise(x / 11 - 5, z / 11 + 3)) * 0.75);
        c.lerp(r, rocky);
      }
      if (aux.dR[k] < 11) c.lerp(sand, smooth(11, 8, aux.dR[k]));
      if (aux.dRoad[k] < 4.4) c.lerp(dirt, smooth(4.4, 3.2, aux.dRoad[k]) * 0.8);
      colors[k * 3] = c.r;
      colors[k * 3 + 1] = c.g;
      colors[k * 3 + 2] = c.b;
    }
  }
  if (FX.has('light')) bakeTerrainLight(colors);
  const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6);
  let p = 0;
  for (let j = 0; j < NZ - 1; j++) {
    for (let i = 0; i < NX - 1; i++) {
      const a = j * NX + i;
      const b = a + 1;
      const cc = a + NX;
      const d = cc + 1;
      idx[p++] = a;
      idx[p++] = cc;
      idx[p++] = b;
      idx[p++] = b;
      idx[p++] = cc;
      idx[p++] = d;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: !FX.has('smooth') }));
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
})();

// ---------------------------------------------------------------- river
{
  const posArr = [];
  const idx = [];
  const half = 10.5;
  let k = 0;
  for (let z = TZ0; z <= TZ1; z += 4) {
    const x = riverX(z);
    const s = riverSlope(z);
    const l = Math.sqrt(1 + s * s);
    const nx = 1 / l;
    const nz = -s / l;
    posArr.push(x - nx * half, -1.1, z - nz * half, x + nx * half, -1.1, z + nz * half);
    if (z > TZ0) idx.push(k - 2, k, k - 1, k - 1, k, k + 1);
    k += 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const water = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: 0x2b9c88, roughness: 0.12, metalness: 0.2, emissive: 0x0d4a40, emissiveIntensity: 0.55 })
  );
  scene.add(water);
}

// ---------------------------------------------------------------- road
const roadY = (i) => ry[Math.min(N - 1, Math.max(0, i))];
{
  const posArr = [];
  const colArr = [];
  const idx = [];
  const lanes = [-2.75, -2.15, 2.15, 2.75];
  const dirtC = col(0x7d6247);
  const asphalt = col(0x4b4744);
  const asphalt2 = col(0x57524d);
  let lit0 = new THREE.Color(1, 1, 1);
  for (let i = 0; i < N; i++) {
    const rxv = -fz[i];
    const rzv = fx[i];
    const lit = FX.has('light') && i % 2 === 0 ? shadeLight(new THREE.Color(1, 1, 1), rx[i], rz[i], ry[i]) : lit0;
    lit0 = lit;
    lanes.forEach((o, li) => {
      const edge = li === 0 || li === 3;
      posArr.push(rx[i] + rxv * o, ry[i] + (edge ? 0.02 : 0.06), rz[i] + rzv * o);
      const cc = edge ? dirtC : vnoise(i / 9, li) > 0.5 ? asphalt : asphalt2;
      colArr.push(cc.r * lit.r, cc.g * lit.g, cc.b * lit.b);
    });
    if (i > 0) {
      const b = (i - 1) * 4;
      const a = i * 4;
      for (let q = 0; q < 3; q++) idx.push(b + q, b + q + 1, a + q, a + q, b + q + 1, a + q + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const road = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }));
  road.receiveShadow = true;
  scene.add(road);

  // Dashed centre line
  const dp = [];
  const di = [];
  let n = 0;
  for (let i = 0; i < N - 3; i++) {
    if (Math.floor((i * DS) / 3) % 3 !== 0) continue;
    const j = i + 2;
    [i, j].forEach((s) => {
      const rxv = -fz[s];
      const rzv = fx[s];
      dp.push(rx[s] - rxv * 0.07, ry[s] + 0.075, rz[s] - rzv * 0.07, rx[s] + rxv * 0.07, ry[s] + 0.075, rz[s] + rzv * 0.07);
    });
    di.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
    n += 4;
    i += 2;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  dg.setIndex(di);
  dg.computeVertexNormals();
  scene.add(new THREE.Mesh(dg, new THREE.MeshStandardMaterial({ color: 0xe9e3d3, roughness: 0.7, side: THREE.DoubleSide })));
}

// Low stone parapet on the canyon side of the pass; white-and-red posts elsewhere
{
  const wallIdx = [];
  const postIdx = [];
  for (let i = 4; i < N - 4; i += 2) {
    if (dropDepth[i] < 3.5) continue;
    if (i < S_B) wallIdx.push(i);
    else if (i % 6 === 0) postIdx.push(i);
  }
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();
  const wall = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.62, 2.2), new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.95, flatShading: true }), wallIdx.length);
  const wcol = new THREE.Color();
  wallIdx.forEach((i, n) => {
    const side = valleySide[i];
    const rxv = -fz[i] * side;
    const rzv = fx[i] * side;
    p.set(rx[i] + rxv * 2.95, ry[i] + 0.28, rz[i] + rzv * 2.95);
    e.set(0, Math.atan2(fx[i], fz[i]), 0);
    q.setFromEuler(e);
    sc.set(1, 0.85 + vnoise(i / 3, 1) * 0.3, 1);
    wall.setMatrixAt(n, m4.compose(p, q, sc));
    wall.setColorAt(n, wcol.setHSL(0.09, 0.06, 0.5 + vnoise(i / 2, 4) * 0.16));
  });
  wall.castShadow = true;
  wall.receiveShadow = true;
  scene.add(wall);
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.8, 0.16), new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.6 }), postIdx.length);
  const cap = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.2, 0.17), new THREE.MeshStandardMaterial({ color: 0xc8352b, roughness: 0.5 }), postIdx.length);
  sc.set(1, 1, 1);
  postIdx.forEach((i, n) => {
    const side = valleySide[i];
    p.set(rx[i] - fz[i] * side * 3.0, ry[i] + 0.4, rz[i] + fx[i] * side * 3.0);
    e.set(0, Math.atan2(fx[i], fz[i]), 0);
    q.setFromEuler(e);
    post.setMatrixAt(n, m4.compose(p, q, sc));
    p.y += 0.4;
    cap.setMatrixAt(n, m4.compose(p, q, sc));
  });
  post.castShadow = true;
  scene.add(post, cap);
}

// ---------------------------------------------------------------- trees, flowers
function slopeAt(x, z) {
  return Math.hypot(heightAt(x + 1.5, z) - heightAt(x - 1.5, z), heightAt(x, z + 1.5) - heightAt(x, z - 1.5)) / 3;
}
{
  const r = rng(99);
  const pineGeo = new THREE.ConeGeometry(1, 1, 7);
  pineGeo.translate(0, 0.5, 0);
  const leafGeo = new THREE.IcosahedronGeometry(1, 0);
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.18, 1, 5);
  trunkGeo.translate(0, 0.5, 0);
  const MAXT = MOBILE ? 1800 : 3000;
  const pines = new THREE.InstancedMesh(pineGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), MAXT);
  const leafy = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), MAXT + 700);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x5e4330, roughness: 0.9 }), MAXT * 2);
  let np = 0;
  let nl = 0;
  let nt = 0;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const c = new THREE.Color();
  let tries = 0;
  while ((np < MAXT || nl < MAXT) && tries < 60000 && np + nl < MAXT * 1.4) {
    tries++;
    const x = TX0 + 10 + r() * (TX1 - TX0 - 20);
    const z = TZ0 + 10 + r() * (TZ1 - TZ0 - 20);
    const dR = riverDist(x, z);
    if (dR < 13) continue;
    const forest = fbm(x / 60 + 3, z / 60 - 8);
    const sl = slopeAt(x, z);
    const onKarst = peaksAt(x, z) > 4;
    let keep = onKarst ? 0.35 : smooth(0.42, 0.62, forest);
    if (sl > 1.6) keep *= 0.3;
    if (terraceMask(x, z, dR) > 0.25 && !onKarst) keep *= 0.08;
    if (buckwheat(x, z, dR, sl) > 0.2) keep *= 0.05;
    const dRoad = roadQuery(x, z, 26).d;
    if (dRoad < 6.5) continue;
    if (r() > keep) continue;
    if (Math.hypot(x - VILLAGE[0], z - VILLAGE[1]) < 30) continue;
    if (Math.hypot(x - LOOKOUT[0], z - LOOKOUT[1]) < 34) continue;
    const y = heightAt(x, z) - 0.2;
    q.identity();
    const pine = r() < (onKarst ? 0.35 : 0.55);
    if (pine && np < MAXT) {
      const h = 4 + r() * 6;
      p.set(x, y + h * 0.18, z);
      s.set(h * 0.24, h, h * 0.24);
      pines.setMatrixAt(np, m4.compose(p, q, s));
      pines.setColorAt(np, c.setHSL(0.33 + r() * 0.06, 0.38, 0.2 + r() * 0.08));
      if (FX.has('light')) pines.setColorAt(np, shadeLight(c, x, z, y + 3));
      np++;
      p.set(x, y, z);
      s.set(1, h * 0.25, 1);
      trunks.setMatrixAt(nt++, m4.compose(p, q, s));
    } else if (nl < MAXT) {
      const h = onKarst ? 1.2 + r() * 1.6 : 2 + r() * 2.6;
      p.set(x, y + h * (onKarst ? 0.55 : 1.15), z);
      s.set(h * (0.9 + r() * 0.4), h * 0.8, h * (0.9 + r() * 0.4));
      leafy.setMatrixAt(nl, m4.compose(p, q, s));
      leafy.setColorAt(nl, c.setHSL(0.22 + r() * 0.1, 0.42, 0.26 + r() * 0.1));
      if (FX.has('light')) leafy.setColorAt(nl, shadeLight(c, x, z, y + 2));
      nl++;
      if (!onKarst) {
        p.set(x, y, z);
        s.set(1.2, h * 0.75, 1.2);
        trunks.setMatrixAt(nt++, m4.compose(p, q, s));
      }
    }
  }
  // Shrubs and small trees scattered along the roadside (they also break up the cut slopes)
  for (let i = 0; i < N && nl < leafy.instanceMatrix.count; i += 3) {
    if (r() > 0.55) continue;
    const side = r() < 0.5 ? -1 : 1;
    const off = 6.5 + r() * 16;
    const x = rx[i] - fz[i] * side * off;
    const z = rz[i] + fx[i] * side * off;
    if (roadQuery(x, z, 8).d < 6.2) continue;
    if (Math.hypot(x - LOOKOUT[0], z - LOOKOUT[1]) < 34 || Math.hypot(x - VILLAGE[0], z - VILLAGE[1]) < 40) continue;
    if (buckwheat(x, z, riverDist(x, z), slopeAt(x, z)) > 0.15) continue;
    const y = heightAt(x, z) - 0.2;
    q.identity();
    const big = r() < 0.3;
    const h = big ? 2.2 + r() * 2 : 0.9 + r() * 1.1;
    p.set(x, y + h * (big ? 1.15 : 0.45), z);
    s.set(h * (0.9 + r() * 0.5), h * 0.75, h * (0.9 + r() * 0.5));
    leafy.setMatrixAt(nl, m4.compose(p, q, s));
    leafy.setColorAt(nl, c.setHSL(0.2 + r() * 0.12, 0.45, 0.28 + r() * 0.12));
    if (FX.has('light')) leafy.setColorAt(nl, shadeLight(c, x, z, y + 1));
    nl++;
    if (big && nt < trunks.instanceMatrix.count) {
      p.set(x, y, z);
      s.set(1.2, h * 0.75, 1.2);
      trunks.setMatrixAt(nt++, m4.compose(p, q, s));
    }
  }
  pines.count = np;
  leafy.count = nl;
  trunks.count = nt;
  [pines, leafy, trunks].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  });

  // Buckwheat flower clumps close to the road on the plateau (for the low camera shots)
  const MAXF = MOBILE ? 9000 : 16000;
  const flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true }), MAXF);
  let nf = 0;
  tries = 0;
  while (nf < MAXF && tries < 90000) {
    tries++;
    const i = S_C - 20 + Math.floor(r() * (N - S_C));
    if (i < 0 || i >= N) continue;
    const side = r() < 0.5 ? -1 : 1;
    const off = 3.3 + Math.pow(r(), 2.2) * 30;
    const along = (r() - 0.5) * 2;
    const x = rx[i] - fz[i] * side * off + fx[i] * along;
    const z = rz[i] + fx[i] * side * off + fz[i] * along;
    const dR = riverDist(x, z);
    const bw = buckwheat(x, z, dR, slopeAt(x, z));
    if (r() > bw * 1.2) continue;
    if (roadQuery(x, z, 6).d < 3.2) continue;
    const sz = 0.8 + r() * 0.8;
    p.set(x, heightAt(x, z) + 0.22 + r() * 0.3, z);
    q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0));
    s.set(sz, sz * 0.7, sz);
    flowers.setMatrixAt(nf, m4.compose(p, q, s));
    flowers.setColorAt(nf, r() < 0.22 ? c.set(0xfff2f8) : c.setHSL(0.9 + r() * 0.04, 0.75, 0.62 + r() * 0.14));
    nf++;
  }
  flowers.count = nf;
  flowers.receiveShadow = true;
  scene.add(flowers);
}

// ---------------------------------------------------------------- Hmong village
const smokeSources = [];
function makeHouse(r) {
  const g = new THREE.Group();
  const W = 6.5 + r() * 2;
  const D = 4.4 + r() * 1;
  const H = 2.6;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(W, H + 3, D), new THREE.MeshStandardMaterial({ color: 0xb88a5c, roughness: 0.95 }));
  wall.position.y = (H + 3) / 2 - 3;
  g.add(wall);
  // Dark yin–yang tile roof (a gable prism)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-D / 2 - 0.6, 0);
  roofShape.lineTo(D / 2 + 0.6, 0);
  roofShape.lineTo(0, 1.9);
  roofShape.lineTo(-D / 2 - 0.6, 0);
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: W + 0.9, bevelEnabled: false });
  roofGeo.translate(0, 0, -(W + 0.9) / 2);
  const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x55504e, roughness: 0.8, flatShading: true }));
  roof.rotation.y = Math.PI / 2;
  roof.position.y = H - 0.05;
  g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.1), new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.9 }));
  door.position.set(0, 0.9, D / 2 + 0.02);
  g.add(door);
  // Warm glow from a small window (people cooking dinner)
  const winM = new THREE.MeshStandardMaterial({ color: 0xffcf7a, emissive: 0xffa040, emissiveIntensity: 1.2 });
  windowMats.push(winM);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.1), winM);
  win.position.set(W * 0.28, 1.5, D / 2 + 0.02);
  g.add(win);
  // Corn hung up to dry under the eaves
  const cornM = new THREE.MeshStandardMaterial({ color: 0xf0b92e, roughness: 0.6 });
  for (let c = 0; c < 6; c++) {
    const x = -W * 0.42 + (c / 5) * W * 0.5;
    for (let k = 0; k < 3; k++) {
      const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.2, 3, 6), cornM);
      cob.position.set(x + (k - 1) * 0.08, H - 0.45 - k * 0.12, D / 2 + 0.35);
      cob.rotation.z = (k - 1) * 0.3;
      g.add(cob);
    }
  }
  g.userData.size = [W, D];
  return g;
}
{
  const r = rng(314);
  const homes = [
    [-16, 8],
    [-26, -14],
    [18, 10],
    [28, -16],
    [-14, -36],
    [22, 34],
    [-30, 30],
    [38, 6],
    [10, -42]
  ];
  const vi = S_VILLAGE;
  homes.forEach(([side, along], n) => {
    const i = Math.min(N - 1, Math.max(0, vi + along));
    const x = rx[i] - fz[i] * side;
    const z = rz[i] + fx[i] * side;
    if (roadQuery(x, z, 12).d < 8) return;
    const h = makeHouse(r);
    const [W, D] = h.userData.size;
    const yaw = Math.atan2(fx[i], fz[i]) + (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (r() - 0.5) * 0.4;
    let y = Infinity;
    for (const [a, b] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2], [0, 0]]) {
      const cx = x + Math.cos(yaw) * a + Math.sin(yaw) * b;
      const cz = z - Math.sin(yaw) * a + Math.cos(yaw) * b;
      y = Math.min(y, heightAt(cx, cz));
    }
    h.position.set(x, y, z);
    h.rotation.y = yaw;
    h.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    scene.add(h);
    if (n % 3 === 0) smokeSources.push(new THREE.Vector3(x, y + 4.6, z));
    // Dry-stone wall around the yard (the Hmong build these on the rocky plateau)
    {
      const wallM = new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.95, flatShading: true });
      const yardW = W + 7;
      const yardD = D + 7;
      const segs = [];
      for (let a = -yardW / 2; a < yardW / 2; a += 1.4) segs.push([a + 0.7, -yardD / 2, 0]);
      for (let b2 = -yardD / 2; b2 < yardD / 2; b2 += 1.4) {
        segs.push([-yardW / 2, b2 + 0.7, Math.PI / 2]);
        segs.push([yardW / 2, b2 + 0.7, Math.PI / 2]);
      }
      segs.forEach(([a, b2, rot], si) => {
        if (si % 7 === 3) return; // gaps, a gate
        const wx = x + Math.cos(yaw) * a + Math.sin(yaw) * b2;
        const wz = z - Math.sin(yaw) * a + Math.cos(yaw) * b2;
        if (roadQuery(wx, wz, 8).d < 4.5) return;
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.7 + r() * 0.2, 0.45), wallM);
        w.position.set(wx, heightAt(wx, wz) + 0.3, wz);
        w.rotation.y = yaw + rot;
        w.castShadow = true;
        w.receiveShadow = true;
        scene.add(w);
      });
    }
    // Peach trees in bloom by the houses
    for (let t = 0; t < 2; t++) {
      const tx = x + (r() - 0.5) * 16;
      const tz = z + (r() - 0.5) * 16;
      if (roadQuery(tx, tz, 8).d < 5) continue;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.8, 6), new THREE.MeshStandardMaterial({ color: 0x5a3c2a }));
      trunk.position.y = 0.9;
      tree.add(trunk);
      const bloom = new THREE.MeshStandardMaterial({ color: 0xf6a8c4, roughness: 0.8, flatShading: true });
      [[0, 2.3, 0, 1.1], [0.7, 2.0, 0.3, 0.75], [-0.6, 2.1, -0.2, 0.8]].forEach(([bx, by, bz, br]) => {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(br, 0), bloom);
        b.position.set(bx, by, bz);
        tree.add(b);
      });
      tree.position.set(tx, heightAt(tx, tz) - 0.1, tz);
      tree.traverse((o) => {
        if (o.isMesh) o.castShadow = true;
      });
      scene.add(tree);
    }
  });
  // Two water buffalo grazing by the fields
  [[14, -20], [-19, 22]].forEach(([side, along]) => {
    const i = vi + along;
    const x = rx[i] - fz[i] * side;
    const z = rz[i] + fx[i] * side;
    const b = new THREE.Group();
    const hide = new THREE.MeshStandardMaterial({ color: 0x3f3a37, roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.1, 4, 8), hide);
    body.rotation.z = Math.PI / 2;
    body.position.y = 1.05;
    b.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.55), hide);
    head.position.set(1.05, 0.65, 0);
    head.rotation.z = -0.5;
    b.add(head);
    const hornM = new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: 0.6 });
    [-1, 1].forEach((s) => {
      const horn = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 10, Math.PI * 0.9), hornM);
      horn.position.set(1.05, 0.95, s * 0.22);
      horn.rotation.set(Math.PI / 2, 0, s > 0 ? 0.2 : Math.PI - 0.2);
      b.add(horn);
      [-0.55, 0.55].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.8, 6), hide);
        leg.position.set(lx, 0.4, s * 0.28);
        b.add(leg);
      });
    });
    b.position.set(x, heightAt(x, z), z);
    b.rotation.y = r() * Math.PI * 2;
    b.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    scene.add(b);
  });
}

// ---------------------------------------------------------------- Vietnam flag (texture shared with the bike flag)
const flagTex = (() => {
  const c = document.createElement('canvas');
  c.width = 300;
  c.height = 200;
  const g = c.getContext('2d');
  g.fillStyle = '#da251d';
  g.fillRect(0, 0, 300, 200);
  g.fillStyle = '#ffde00';
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 === 0 ? 62 : 24;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    g.lineTo(150 + r * Math.cos(a), 100 + r * Math.sin(a));
  }
  g.closePath();
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const flags = [];
function makeFlag(w, h) {
  const geo = new THREE.PlaneGeometry(w, h, 14, 6);
  geo.translate(w / 2, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.7 }));
  m.userData.base = Float32Array.from(geo.attributes.position.array);
  m.userData.w = w;
  flags.push(m);
  return m;
}
function waveFlags(t) {
  flags.forEach((m) => {
    const pa = m.geometry.attributes.position;
    const b = m.userData.base;
    const w = m.userData.w;
    for (let i = 0; i < pa.count; i++) {
      const x = b[i * 3];
      const k = x / w;
      pa.array[i * 3 + 2] = Math.sin(x * 3.2 / w * 3 - t * 7) * 0.12 * w * k;
      pa.array[i * 3 + 1] = b[i * 3 + 1] - k * k * 0.06 * w;
    }
    pa.needsUpdate = true;
    m.geometry.computeVertexNormals();
  });
}

// Lookout at the end of the road, with a flag on a pole
const END_I = N - 4;
{
  const i = END_I;
  const side = -valleySide[i];
  const x = rx[i] + fx[i] * 8 - fz[i] * 4.2;
  const z = rz[i] + fz[i] * 8 + fx[i] * 4.2;
  const y = heightAt(x, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 8, 8), new THREE.MeshStandardMaterial({ color: 0xd9d6cf, metalness: 0.4, roughness: 0.4 }));
  pole.position.set(x, y + 4, z);
  pole.castShadow = true;
  scene.add(pole);
  const flag = makeFlag(2.6, 1.75);
  flag.position.set(x, y + 7.05, z);
  flag.rotation.y = Math.atan2(-SUN_DIR.x, -SUN_DIR.z) + Math.PI / 2;
  scene.add(flag);
  // a little stone platform
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x8f897f, roughness: 0.95, flatShading: true }));
  plat.position.set(x, y + 0.1, z);
  scene.add(plat);
  void side;
}

// ---------------------------------------------------------------- mist, smoke, birds
const mistTex = softTexture([
  [0, 'rgba(255,255,255,0.85)'],
  [0.5, 'rgba(255,255,255,0.35)'],
  [1, 'rgba(255,255,255,0)']
]);
const mists = [];
{
  const r = rng(55);
  for (let k = 0; k < 26; k++) {
    const z = TZ0 + 60 + r() * (TZ1 - TZ0 - 120);
    const x = riverX(z) + (r() - 0.5) * 50;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, color: 0xffd6bf, transparent: true, opacity: 0.32 + r() * 0.2, depthWrite: false }));
    m.position.set(x, 10 + r() * 16, z);
    m.scale.set(110 + r() * 90, 22 + r() * 14, 1);
    m.userData.drift = (r() - 0.5) * 2;
    mists.push(m);
    scene.add(m);
  }
  // haze between far karst peaks
  for (let k = 0; k < 18; k++) {
    const p = peaks[Math.floor(r() * peaks.length)];
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, color: 0xffcbb0, transparent: true, opacity: 0.28, depthWrite: false }));
    m.position.set(p.x + p.R, natural(p.x + p.R * 1.3, p.z) + 6, p.z);
    m.scale.set(140, 26, 1);
    m.userData.drift = (r() - 0.5) * 1.5;
    mists.push(m);
    scene.add(m);
  }
}
const smokeTex = softTexture([
  [0, 'rgba(235,228,224,0.7)'],
  [1, 'rgba(235,228,224,0)']
]);
const smoke = [];
smokeSources.forEach((src, si) => {
  for (let k = 0; k < 7; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.5 }));
    s.userData = { src, phase: k / 7 + si * 0.13 };
    smoke.push(s);
    scene.add(s);
  }
});
const birds = [];
{
  const mat = new THREE.MeshBasicMaterial({ color: 0x2b2230, side: THREE.DoubleSide });
  for (let k = 0; k < 7; k++) {
    const b = new THREE.Group();
    [-1, 1].forEach((s) => {
      const wing = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0.15), new THREE.Vector3(0, 0, -0.15), new THREE.Vector3(s * 0.9, 0, -0.05)]), mat);
      wing.userData.s = s;
      b.add(wing);
    });
    b.userData = { r: 14 + k * 3.5, sp: 0.18 + (k % 3) * 0.05, ph: k * 0.9, h: 18 + (k % 4) * 3 };
    birds.push(b);
    scene.add(b);
  }
}

// ---------------------------------------------------------------- motorbike + riders
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x4a2f1f, side: THREE.BackSide });
function addOutlines(root) {
  const list = [];
  root.traverse((o) => {
    if (o.isMesh && !o.userData.noOutline && o.material && !o.material.transparent && !o.material.isMeshBasicMaterial) list.push(o);
  });
  list.forEach((o) => {
    const geo = o.geometry;
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const r = geo.boundingSphere.radius;
    if (r < 0.05 || geo.type === 'PlaneGeometry' || geo.type === 'CircleGeometry') return;
    const hull = new THREE.Mesh(geo, OUTLINE);
    hull.scale.setScalar(1 + Math.min(0.14, 0.03 / Math.max(r, 0.05)));
    hull.userData.noOutline = true;
    o.add(hull);
  });
}
function limb(a, b, r0, r1, mat) {
  const d = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 10), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
// Sit a chibi down: swap the standing legs for bent ones
function seatChibi(ch, legSpread) {
  let legMat = null;
  let shoeMat = null;
  const arms = new Set(ch.userData.arms);
  [...ch.children].forEach((o) => {
    if (!o.isMesh || arms.has(o) || o.position.y > 0.36) return;
    if (o.geometry.type === 'SphereGeometry') shoeMat = o.material;
    else legMat = o.material;
    ch.remove(o);
  });
  const hipY = 0.52;
  [-1, 1].forEach((s) => {
    const hip = new THREE.Vector3(s * 0.1, hipY, 0.02);
    const knee = new THREE.Vector3(s * legSpread, hipY + 0.04, 0.36);
    const ankle = new THREE.Vector3(s * (legSpread - 0.02), 0.14, 0.42);
    ch.add(limb(hip, knee, 0.105, 0.095, legMat));
    ch.add(limb(knee, ankle, 0.09, 0.08, legMat));
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), shoeMat);
    shoe.scale.set(1, 0.6, 1.5);
    shoe.position.set(ankle.x, 0.08, ankle.z + 0.07);
    ch.add(shoe);
  });
}
const bike = new THREE.Group();
const bikeBody = new THREE.Group(); // leans into corners
bike.add(bikeBody);
scene.add(bike);
const wheels = [];
let minhChibi;
let thyChibi;
{
  const M = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55 }, extra));
  const red = M(0xb3271f, { roughness: 0.3, metalness: 0.2 });
  const black = M(0x1d1b1a, { roughness: 0.7 });
  const chrome = M(0xd9dcdf, { metalness: 0.85, roughness: 0.22 });
  const dark = M(0x34312f, { roughness: 0.6, metalness: 0.3 });
  const add = (geo, mat, x, y, z, rx0 = 0, ry0 = 0, rz0 = 0, parent = bikeBody) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx0, ry0, rz0);
    parent.add(m);
    return m;
  };
  [0.74, -0.72].forEach((z) => {
    const w = new THREE.Group();
    w.position.set(0, 0.34, z);
    add(new THREE.TorusGeometry(0.265, 0.085, 10, 22), M(0x191919, { roughness: 0.9 }), 0, 0, 0, 0, Math.PI / 2, 0, w);
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), M(0x8d9096, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, 0, 0, Math.PI / 2, w);
    for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(0.05, 0.38, 0.025), dark, 0, 0, 0, (k * Math.PI) / 4, 0, 0, w);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), chrome, 0, 0, 0, 0, 0, Math.PI / 2, w);
    bikeBody.add(w);
    wheels.push(w);
  });
  // forks & front end
  [-0.11, 0.11].forEach((x) => bikeBody.add(limb(new THREE.Vector3(x, 0.34, 0.74), new THREE.Vector3(x, 1.0, 0.5), 0.035, 0.035, chrome)));
  add(new THREE.BoxGeometry(0.16, 0.05, 0.5), red, 0, 0.68, 0.74, -0.1);
  add(new THREE.CylinderGeometry(0.12, 0.1, 0.12, 14), black, 0, 0.95, 0.62, Math.PI / 2);
  add(new THREE.CircleGeometry(0.1, 16), M(0xfff6d8, { emissive: 0xffe3a0, emissiveIntensity: 1.6 }), 0, 0.95, 0.685);
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 8), chrome, 0, 1.06, 0.47, 0, 0, Math.PI / 2);
  [-1, 1].forEach((s) => {
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.13, 8), black, s * 0.36, 1.06, 0.47, 0, 0, Math.PI / 2);
    bikeBody.add(limb(new THREE.Vector3(s * 0.25, 1.06, 0.47), new THREE.Vector3(s * 0.33, 1.3, 0.44), 0.012, 0.012, chrome));
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), black, s * 0.34, 1.33, 0.44, Math.PI / 2);
  });
  // tank, seat, side covers, engine, exhaust
  const tank = add(new THREE.SphereGeometry(0.25, 18, 12), red, 0, 0.84, 0.26);
  tank.scale.set(0.95, 0.62, 1.3);
  add(new THREE.BoxGeometry(0.32, 0.1, 0.92), black, 0, 0.8, -0.34);
  add(new THREE.BoxGeometry(0.28, 0.22, 0.36), red, 0, 0.65, -0.28);
  add(new THREE.BoxGeometry(0.26, 0.3, 0.42), dark, 0, 0.45, 0.1);
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 10), dark, 0, 0.62, 0.22, 0.5);
  add(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 10), chrome, 0.17, 0.38, -0.36, Math.PI / 2 - 0.1);
  add(new THREE.BoxGeometry(0.18, 0.04, 0.55), red, 0, 0.74, -0.8, 0.12);
  add(new THREE.BoxGeometry(0.12, 0.06, 0.04), M(0xff3b2e, { emissive: 0xff2010, emissiveIntensity: 1.4 }), 0, 0.82, -1.08);
  // rack with the strapped-on backpack (the classic Hà Giang loop look)
  add(new THREE.BoxGeometry(0.32, 0.03, 0.4), black, 0, 0.88, -0.98);
  const pack = add(new THREE.BoxGeometry(0.4, 0.32, 0.34), M(0xd9822b, { roughness: 0.8 }), 0, 1.06, -1.02);
  pack.rotation.x = 0.05;
  [-0.08, 0.08].forEach((z) => add(new THREE.BoxGeometry(0.42, 0.34, 0.03), black, 0, 1.06, -1.02 + z));
  // pegs
  [-1, 1].forEach((s) => {
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), black, s * 0.2, 0.36, 0.0, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), black, s * 0.2, 0.42, -0.5, 0, 0, Math.PI / 2);
  });
  // little flag on a stick behind the backpack
  bikeBody.add(limb(new THREE.Vector3(-0.15, 0.9, -1.16), new THREE.Vector3(-0.15, 1.75, -1.2), 0.012, 0.012, chrome));
  const bf = makeFlag(0.42, 0.28);
  bf.position.set(-0.15, 1.6, -1.2);
  bf.rotation.y = Math.PI / 2;
  bikeBody.add(bf);

  const K = 0.66;
  // Thy rides (she's the one who knows how); Minh holds on behind her
  thyChibi = makeChibi({ who: 'thy' });
  seatChibi(thyChibi, 0.3);
  thyChibi.scale.setScalar(K * 0.97);
  thyChibi.position.set(0, 0.84 - 0.52 * K * 0.97, -0.02);
  bikeBody.add(thyChibi);
  minhChibi = makeChibi({ who: 'minh' });
  seatChibi(minhChibi, 0.27);
  minhChibi.scale.setScalar(K);
  minhChibi.position.set(0.05, 0.9 - 0.52 * K, -0.6);
  bikeBody.add(minhChibi);
  [minhChibi, thyChibi].forEach((ch) => addOutlines(ch));
  bike.traverse((o) => {
    if (o.isMesh && o.material !== OUTLINE) {
      o.castShadow = true;
    }
  });
}
// Arm poses
const POSE = {
  driver: [[-1.15, -0.05], [-1.15, 0.05]],
  passenger: [[-1.3, 0.22], [-1.3, -0.22]]
};
const armState = { point: 0, cheer: 0, wave: 0 };
function poseArms(dt) {
  // Thy drives: hands on the bars, waves at the end
  thyChibi.userData.arms.forEach((a, k) => {
    const [x, z] = POSE.driver[k];
    const wave = k === 0 ? armState.wave : 0;
    a.rotation.x = lerp(x, -0.3, wave);
    a.rotation.z = lerp(z, -2.5 + Math.sin(state.t * 9) * 0.25, wave);
  });
  // Minh holds on behind her; points at the view now and then; cheers at the end
  minhChibi.userData.arms.forEach((a, k) => {
    const [x, z] = POSE.passenger[k];
    const s = a.userData.side;
    const pointing = k === state.pointArm ? armState.point : 0;
    let rx0 = lerp(x, -0.55, pointing);
    let rz0 = lerp(z, s * 1.35, pointing);
    rx0 = lerp(rx0, -0.15, armState.cheer);
    rz0 = lerp(rz0, s * (2.55 + Math.sin(state.t * 6 + k) * 0.15), armState.cheer);
    a.rotation.x = rx0;
    a.rotation.z = rz0;
  });
  void dt;
}

// ---------------------------------------------------------------- motion along the road
const vmax = 9.2;
const speed = new Float32Array(N);
const curv = new Float32Array(N);
{
  const ang = new Float32Array(N);
  for (let i = 0; i < N; i++) ang[i] = Math.atan2(fx[i], fz[i]);
  for (let i = 1; i < N - 1; i++) {
    let d = ang[i + 1] - ang[i - 1];
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    curv[i] = d / (2 * DS);
  }
  const sm = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let s = 0;
    let n = 0;
    for (let k = -4; k <= 4; k++) {
      const j = Math.min(N - 1, Math.max(0, i + k));
      s += curv[j];
      n++;
    }
    sm[i] = s / n;
  }
  curv.set(sm);
  for (let i = 0; i < N; i++) speed[i] = Math.min(vmax, Math.sqrt(2.5 / Math.max(1e-4, Math.abs(curv[i]))));
  speed[0] = 7;
  // stop at the lookout
  for (let i = END_I; i < N; i++) speed[i] = 0;
  const DEC = 1.4;
  const ACC = 1.0;
  for (let i = N - 2; i >= 0; i--) speed[i] = Math.min(speed[i], Math.sqrt(speed[i + 1] ** 2 + 2 * DEC * DS));
  for (let i = 1; i < N; i++) speed[i] = Math.min(speed[i], Math.sqrt(speed[i - 1] ** 2 + 2 * ACC * DS));
}
const START_I = 24;
const times = new Float32Array(N);
for (let i = START_I + 1; i <= END_I; i++) {
  const v = Math.max(0.6, (speed[i] + speed[i - 1]) / 2);
  times[i] = times[i - 1] + DS / v;
}
const RIDE_T = times[END_I];
function sAtTime(t) {
  if (t >= RIDE_T) return END_I;
  let lo = START_I;
  let hi = END_I;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= t) lo = mid;
    else hi = mid;
  }
  const f = (t - times[lo]) / Math.max(1e-6, times[hi] - times[lo]);
  return lo + Math.min(1, Math.max(0, f));
}
const timeAtS = (i) => times[Math.max(START_I, Math.min(END_I, Math.round(i)))];
function roadPoint(s, out = new THREE.Vector3()) {
  const i = Math.max(0, Math.min(N - 2, Math.floor(s)));
  const f = Math.max(0, Math.min(1, s - i));
  return out.set(lerp(rx[i], rx[i + 1], f), lerp(ry[i], ry[i + 1], f), lerp(rz[i], rz[i + 1], f));
}

// ---------------------------------------------------------------- the camera director
const T_B = timeAtS(S_B);
const T_C = timeAtS(S_C);
// Long, unhurried shots (about 15–20 s each) with slow moves inside them
const A1 = 12 + (T_B - 12) * 0.36;
const A2 = 12 + (T_B - 12) * 0.68;
// As end credits (?thanks=1) the opening aerial is cut short so the ride gets going sooner
const OPEN_SHOT_END = params.get('thanks') === '1' ? 6.5 : 12;
const SHOTS = [
  { t: 0, type: 'aerialOpen' },
  { t: OPEN_SHOT_END, type: 'chase' },
  { t: A1, type: 'front' },
  { t: A2, type: 'droneValley' },
  { t: T_B + 2, type: 'crane' },
  { t: lerp(T_B, T_C, 0.37), type: 'chase' },
  { t: lerp(T_B, T_C, 0.69), type: 'droneHigh' },
  { t: T_C + 1, type: 'flowers' },
  { t: RIDE_T - 9, type: 'chaseLow' },
  { t: RIDE_T - 1.5, type: 'finale' }
];
const midOf = (k) => (SHOTS[k].t + (SHOTS[k + 1] ? SHOTS[k + 1].t : SHOTS[k].t + 10)) / 2;
// Keep the finale in view: the sunset is to the west of the lookout
const switchCenter = new THREE.Vector3(x0 + 2 * LEG_GAP + 8, 0, (SW_TOP + SW_BOT) / 2);
switchCenter.y = heightAt(switchCenter.x, switchCenter.z);

// ---------------------------------------------------------------- everyday Vietnamese life along the road
const life = { wavers: [], walkers: [], locals: [], goats: [], goatAt: null };
let sfx = null; // the soundtrack (js/ha-giang-audio.js), made once the film is built
let lastYay = -99;
const strawMat = new THREE.MeshStandardMaterial({ color: 0xead6a0, roughness: 0.75 });
const hillSide = (i) => -valleySide[Math.max(0, Math.min(N - 1, i))];
const sAt = (t) => Math.floor(sAtTime(t));
function beside(i, side, off) {
  i = Math.max(0, Math.min(N - 1, i));
  return new THREE.Vector3(rx[i] - fz[i] * side * off, 0, rz[i] + fx[i] * side * off);
}
function finish(obj, outline = true) {
  if (outline) addOutlines(obj);
  obj.traverse((o) => {
    if (o.isMesh && o.material !== OUTLINE) o.castShadow = true;
  });
  scene.add(obj);
  return obj;
}
function nonLa(ch) {
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.42, 22), strawMat);
  hat.position.y = 1.86;
  ch.add(hat);
  return hat;
}
function addBasket(ch, load) {
  const wick = new THREE.MeshStandardMaterial({ color: 0xa57b45, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.17, 0.58, 12), wick);
  b.position.set(0, 0.98, -0.38);
  b.rotation.x = 0.12;
  ch.add(b);
  const band = new THREE.MeshStandardMaterial({ color: 0x6e5030 });
  [0.82, 1.02, 1.2].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2 + (y - 0.82) * 0.2, 0.016, 4, 16), band);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, y, -0.38 - (y - 0.98) * 0.12);
    ch.add(ring);
  });
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 0), new THREE.MeshStandardMaterial({ color: load === 'corn' ? 0xf2c43a : 0x5aa040, flatShading: true }));
  top.position.set(0, 1.3, -0.42);
  top.scale.y = 0.6;
  ch.add(top);
}
const SKIRT = [0xd2304a, 0xf2c230, 0x3a9a5a, 0xe05a9a];
function hmong(opts = {}) {
  const ch = makeChibi({ who: 'guest', dress: true, top: opts.top || 0x26305e, longHair: true, hair: 0x1d1512 });
  SKIRT.forEach((c, k) => {
    const y = 0.3 + k * 0.09;
    const rr = 0.36 - ((y - 0.245) / 0.55) * 0.16 + 0.012;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(rr - 0.012, rr, 0.06, 18, 1, true), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide }));
    band.position.y = y;
    band.userData.noOutline = true;
    ch.add(band);
  });
  // bright head wrap
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.45, 0.22, 18), new THREE.MeshStandardMaterial({ color: opts.wrap || 0xe0407a, roughness: 0.8 }));
  wrap.position.y = 1.66;
  ch.add(wrap);
  if (opts.basket) addBasket(ch, opts.load);
  return ch;
}
function kid(seed) {
  const r = rng(seed);
  const girl = r() < 0.5;
  const ch = girl ? hmong({ top: [0x2a2f5a, 0xc8304a][Math.floor(r() * 2)], wrap: 0xf06a9a }) : makeChibi({ who: 'guest', top: [0xd83a3a, 0x2f6fd0, 0xf2a83a][Math.floor(r() * 3)], bottom: 0x2b2b38 });
  ch.scale.setScalar(0.48 + r() * 0.1);
  return ch;
}
function waver(ch, x, z, faceTo, arm = 0) {
  ch.position.set(x, heightAt(x, z), z);
  ch.rotation.y = Math.atan2(faceTo.x - x, faceTo.z - z);
  life.wavers.push({ ch, arm, amt: 0, phase: Math.random() * 6 });
  return finish(ch);
}
// Kids by the road who wave as Minh & Thy go by
{
  const i = sAt(lerp(12, A1, 0.55)) + 12;
  const side = hillSide(i);
  for (let k = 0; k < 3; k++) {
    const p = beside(i + k * 1.6, side, 3.6 + (k % 2) * 0.8);
    waver(kid(11 + k), p.x, p.z, new THREE.Vector3(rx[i], 0, rz[i]), k % 2);
  }
  const iv = sAt(T_C + 1) + 48;
  const sv = valleySide[iv];
  for (let k = 0; k < 3; k++) {
    const p = beside(iv + k * 1.8, sv, 3.7 + (k % 2) * 0.7);
    waver(kid(31 + k), p.x, p.z, new THREE.Vector3(rx[iv], 0, rz[iv]), (k + 1) % 2);
  }
  // a Hmong mother with her basket waves too
  const pm = beside(iv + 6, sv, 5.2);
  waver(hmong({ basket: true, load: 'greens' }), pm.x, pm.z, new THREE.Vector3(rx[iv], 0, rz[iv]), 1);
}
// A woman walking home along the road with a basket of corn
{
  const ch = hmong({ basket: true, load: 'corn', top: 0x2b3560, wrap: 0xd8344a });
  ch.scale.setScalar(0.62);
  life.walkers.push({ ch, s0: sAt(14) + 34, v: 0.9 });
  finish(ch);
}
// Villagers around the Hmong houses
{
  const r = rng(808);
  for (let k = 0; k < 6; k++) {
    const i = S_VILLAGE + Math.floor((r() - 0.5) * 70);
    const side = r() < 0.5 ? -1 : 1;
    const p = beside(i, side, 8 + r() * 14);
    if (roadQuery(p.x, p.z, 8).d < 5) continue;
    const ch = k % 3 === 0 ? makeChibi({ who: 'guest', top: 0x2b2b38, bottom: 0x2b2b38 }) : hmong({ basket: k % 2 === 0, load: 'greens', wrap: [0xe0407a, 0xd8344a, 0xf06a9a][k % 3] });
    if (k % 3 === 0) nonLa(ch);
    ch.scale.setScalar(0.62);
    ch.position.set(p.x, heightAt(p.x, p.z), p.z);
    ch.rotation.y = r() * Math.PI * 2;
    finish(ch);
  }
}

// Roadside tea stall: blue tarp, red and blue plastic stools, a thermos of green tea
{
  const i = sAt(A1 + 7);
  const side = hillSide(i);
  const c = beside(i, side, 6.4);
  const g = new THREE.Group();
  const yaw = Math.atan2(fx[i], fz[i]);
  const wood = new THREE.MeshStandardMaterial({ color: 0x9a7b4a, roughness: 0.9 });
  [[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3]].forEach(([a, b], k) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, k < 2 ? 2.6 : 2.2, 6), wood);
    pole.position.set(a, (k < 2 ? 2.6 : 2.2) / 2 - 0.3, b);
    g.add(pole);
  });
  const tarp = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.2, 6, 4), new THREE.MeshStandardMaterial({ color: 0x2f6fd0, roughness: 0.6, side: THREE.DoubleSide }));
  tarp.rotation.x = -Math.PI / 2 + 0.14;
  tarp.position.y = 2.1;
  const tp = tarp.geometry.attributes.position;
  for (let v = 0; v < tp.count; v++) tp.setZ(v, -0.12 * Math.sin((tp.getX(v) / 3.8 + 0.5) * Math.PI));
  tarp.geometry.computeVertexNormals();
  g.add(tarp);
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.6), wood);
  table.position.set(0, 0.42, 0);
  g.add(table);
  [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]].forEach(([a, b]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.05), wood);
    leg.position.set(a, 0.2, b);
    g.add(leg);
  });
  const stoolPos = [[-1.0, 0.6, 0xd8282a], [1.0, 0.55, 0x2a6fd8], [0.2, -0.75, 0xd8282a], [-0.7, -0.8, 0x2a6fd8], [1.3, -0.6, 0xd8282a]];
  stoolPos.forEach(([a, b, colr]) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.3, 12), new THREE.MeshStandardMaterial({ color: colr, roughness: 0.4 }));
    st.position.set(a, 0.15, b);
    g.add(st);
  });
  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 10), new THREE.MeshStandardMaterial({ color: 0xc23a2a, roughness: 0.4 }));
  thermos.position.set(0.3, 0.61, 0.05);
  g.add(thermos);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.3 }));
  pot.position.set(-0.15, 0.53, 0);
  g.add(pot);
  [-0.35, -0.05, 0.15].forEach((a) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.06, 8), pot.material);
    cup.position.set(a, 0.48, 0.18);
    g.add(cup);
  });
  // two locals sitting on the little stools, one in a nón lá
  [[-1.0, 0.6, true], [1.0, 0.55, false]].forEach(([a, b, hat]) => {
    const ch = hat ? makeChibi({ who: 'guest', top: 0x4a5a3a, bottom: 0x2b2b38 }) : hmong({ wrap: 0xd8344a });
    seatChibi(ch, 0.24);
    if (hat) nonLa(ch);
    ch.scale.setScalar(0.6);
    ch.position.set(a, 0.3 - 0.52 * 0.6 + 0.02, b);
    ch.rotation.y = Math.atan2(-a, -b);
    addOutlines(ch);
    g.add(ch);
  });
  let y = Infinity;
  for (const [a, b] of [[-1.8, -1.5], [1.8, -1.5], [-1.8, 1.5], [1.8, 1.5], [0, 0]]) {
    y = Math.min(y, heightAt(c.x + Math.cos(yaw) * a + Math.sin(yaw) * b, c.z - Math.sin(yaw) * a + Math.cos(yaw) * b));
  }
  g.position.set(c.x, y + 0.05, c.z);
  g.rotation.y = yaw;
  finish(g, false);
  // a cub parked beside it
  const parked = makeCub(0x2c6fb0, 'none', false);
  const pc = beside(i + 4, side, 3.9);
  parked.position.set(pc.x, heightAt(pc.x, pc.z), pc.z);
  parked.rotation.y = yaw + 0.5;
  scene.add(parked);
}

// A little Honda Cub, the motorbike of Vietnam, with a rider in a nón lá and their load
function makeCub(colorHex, cargo, rider = true) {
  const g = new THREE.Group();
  const M = (cc, e = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: cc, roughness: 0.5 }, e));
  const paint = M(colorHex, { roughness: 0.35, metalness: 0.15 });
  const black = M(0x1d1b1a, { roughness: 0.7 });
  const add = (geo, mat, x, y, z, rx0 = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.x = rx0;
    g.add(m);
    return m;
  };
  const wheelsL = [];
  [0.62, -0.6].forEach((z) => {
    const w = new THREE.Group();
    w.position.set(0, 0.29, z);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.065, 8, 18), M(0x191919, { roughness: 0.9 }));
    tire.rotation.y = Math.PI / 2;
    w.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), M(0x9a9da2, { metalness: 0.6 }));
    hub.rotation.z = Math.PI / 2;
    w.add(hub);
    g.add(w);
    wheelsL.push(w);
  });
  add(new THREE.BoxGeometry(0.34, 0.62, 0.16), paint, 0, 0.66, 0.42, -0.25);
  add(new THREE.BoxGeometry(0.3, 0.07, 0.5), black, 0, 0.36, 0.08);
  add(new THREE.BoxGeometry(0.34, 0.32, 0.72), paint, 0, 0.6, -0.36);
  add(new THREE.BoxGeometry(0.3, 0.08, 0.6), black, 0, 0.8, -0.3);
  add(new THREE.BoxGeometry(0.62, 0.05, 0.05), M(0xd9dcdf, { metalness: 0.8, roughness: 0.25 }), 0, 1.03, 0.45);
  add(new THREE.BoxGeometry(0.2, 0.16, 0.12), paint, 0, 1.0, 0.5);
  add(new THREE.CircleGeometry(0.06, 12), M(0xfff6d8, { emissive: 0xffe3a0, emissiveIntensity: 1.5 }), 0, 1.0, 0.565);
  add(new THREE.BoxGeometry(0.34, 0.03, 0.42), black, 0, 0.86, -0.78);
  if (cargo === 'sacks') {
    [[0, 1.0, -0.8], [0, 1.24, -0.82], [0, 1.47, -0.8]].forEach(([x, y, z], k) => add(new THREE.BoxGeometry(0.56 - k * 0.04, 0.23, 0.44), M(0xdccfa5, { roughness: 0.9 }), x, y, z));
  } else if (cargo === 'greens' || cargo === 'corn') {
    add(new THREE.CylinderGeometry(0.3, 0.22, 0.4, 12), M(0xa57b45, { roughness: 0.9 }), 0, 1.07, -0.8);
    const heap = add(new THREE.IcosahedronGeometry(0.3, 0), M(cargo === 'corn' ? 0xf2c43a : 0x5aa040, { flatShading: true }), 0, 1.3, -0.8);
    heap.scale.y = 0.55;
  } else if (cargo === 'pig') {
    add(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 10, 1, true), M(0xb38a52, { side: THREE.DoubleSide, wireframe: true }), 0, 1.15, -0.8).rotation.z = Math.PI / 2;
    add(new THREE.CapsuleGeometry(0.18, 0.35, 4, 8), M(0xf0b9a8), 0, 1.13, -0.8).rotation.z = Math.PI / 2;
  }
  if (rider) {
    const r = makeChibi({ who: 'guest', top: [0x5a7fa8, 0x7a4a6a, 0x3d6b4a][Math.floor(Math.random() * 3)], bottom: 0x2b2b38 });
    seatChibi(r, 0.26);
    nonLa(r);
    r.scale.setScalar(0.62);
    r.position.set(0, 0.84 - 0.52 * 0.62, -0.14);
    r.userData.arms.forEach((a) => {
      a.rotation.x = -1.15;
      a.rotation.z = a.userData.side * 0.08;
    });
    g.add(r);
    addOutlines(r);
  }
  g.userData.wheels = wheelsL;
  g.traverse((o) => {
    if (o.isMesh && o.material !== OUTLINE) o.castShadow = true;
  });
  return g;
}
// Locals riding the other way; each one passes Minh & Thy during a shot
[
  [lerp(12, A1, 0.62), 0xc8302a, 'sacks'],
  [lerp(A1, A2, 0.5), 0x2c6fb0, 'greens'],
  [lerp(A2, T_B + 2, 0.45), 0x3a8a5a, 'pig'],
  [lerp(SHOTS[5].t, SHOTS[6].t, 0.5), 0xe8e4da, 'corn'],
  [lerp(SHOTS[7].t, SHOTS[8].t, 0.55), 0xc8302a, 'greens']
].forEach(([tMeet, colr, cargo]) => {
  const b = makeCub(colr, cargo);
  b.visible = false;
  scene.add(b);
  life.locals.push({ b, tMeet, sMeet: sAtTime(tMeet), v: 7.5 });
});

// A small herd of goats on the slope above the road
{
  const i = sAt(lerp(A2, T_B, 0.45));
  const side = hillSide(i);
  const r = rng(77);
  life.goatAt = beside(i, side, 12);
  life.goatAt.y = heightAt(life.goatAt.x, life.goatAt.z);
  for (let k = 0; k < 7; k++) {
    const p = beside(i + Math.floor((r() - 0.5) * 30), side, 7 + r() * 10);
    const g = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: r() < 0.5 ? 0xf1ede4 : r() < 0.5 ? 0x3a302a : 0x8a5a3a, roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.42, 4, 8), coat);
    body.rotation.z = Math.PI / 2;
    body.position.y = 0.55;
    g.add(body);
    const head = new THREE.Group();
    head.position.set(0.42, 0.68, 0);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.16), coat);
    skull.position.x = 0.1;
    head.add(skull);
    [-1, 1].forEach((sd) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.18, 5), new THREE.MeshStandardMaterial({ color: 0xcfc3a8 }));
      horn.position.set(0.0, 0.14, sd * 0.05);
      horn.rotation.z = 0.5;
      head.add(horn);
    });
    g.add(head);
    [[-0.22, -0.1], [-0.22, 0.1], [0.22, -0.1], [0.22, 0.1]].forEach(([a, b]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.4, 5), coat);
      leg.position.set(a, 0.2, b);
      g.add(leg);
    });
    g.position.set(p.x, heightAt(p.x, p.z), p.z);
    g.rotation.y = r() * Math.PI * 2;
    life.goats.push({ head, ph: r() * 6 });
    finish(g, false);
  }
}

// White-and-red kilometre stones (cột cây số) on the way to Đồng Văn
{
  let km = 18;
  for (let i = 60; i < END_I - 40; i += 150) {
    const side = hillSide(i);
    const p = beside(i, side, 3.35);
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 192;
    const g2 = c.getContext('2d');
    g2.fillStyle = '#f4f1ea';
    g2.fillRect(0, 0, 128, 192);
    g2.fillStyle = '#c8302a';
    g2.fillRect(0, 0, 128, 70);
    g2.fillStyle = '#fff';
    g2.font = 'bold 30px sans-serif';
    g2.textAlign = 'center';
    g2.fillText('QL4C', 64, 48);
    g2.fillStyle = '#1f2a44';
    g2.font = 'bold 24px sans-serif';
    g2.fillText('Đồng Văn', 64, 112);
    g2.font = 'bold 34px sans-serif';
    g2.fillText(`${km}`, 64, 156);
    g2.font = 'bold 18px sans-serif';
    g2.fillText('km', 64, 180);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
    const plain = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.7 });
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.66, 0.2), [plain, plain, plain, plain, face, face]);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.2, 14, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xc8302a, roughness: 0.6 }));
    top.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    top.position.y = 0.33;
    const g = new THREE.Group();
    stone.position.y = 0;
    g.add(stone, top);
    g.position.set(p.x, heightAt(p.x, p.z) + 0.3, p.z);
    g.rotation.y = Math.atan2(fx[i], fz[i]);
    finish(g, false);
    km = Math.max(1, km - 2);
  }
}

// Concrete power poles with sagging wires on the plateau
{
  const poleM = new THREE.MeshStandardMaterial({ color: 0xb8b2a8, roughness: 0.85 });
  const wireM = new THREE.LineBasicMaterial({ color: 0x2a2228 });
  let prev = null;
  for (let i = S_C - 30; i < END_I - 30; i += 36) {
    const side = hillSide(i);
    const p = beside(i, side, 5.6);
    const y = heightAt(p.x, p.z);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 7.5, 0.22), poleM);
    pole.position.set(p.x, y + 3.6, p.z);
    pole.castShadow = true;
    scene.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), poleM);
    arm.position.set(p.x, y + 7.0, p.z);
    arm.rotation.y = Math.atan2(fx[i], fz[i]) + Math.PI / 2;
    scene.add(arm);
    const tips = [-0.6, 0.6].map((o) => new THREE.Vector3(p.x + Math.cos(arm.rotation.y) * o, y + 7.05, p.z - Math.sin(arm.rotation.y) * o));
    if (prev) {
      tips.forEach((tp, k) => {
        const a = prev[k];
        const pts2 = [];
        for (let q = 0; q <= 12; q++) {
          const f = q / 12;
          pts2.push(new THREE.Vector3().lerpVectors(a, tp, f).add(new THREE.Vector3(0, -1.1 * Math.sin(f * Math.PI), 0)));
        }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2), wireM));
      });
    }
    prev = tips;
  }
}

// Banana trees and bamboo around the village
{
  const r = rng(4242);
  const leafM = new THREE.MeshStandardMaterial({ color: 0x6aa83a, roughness: 0.7, side: THREE.DoubleSide, flatShading: true });
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x7f8a4a, roughness: 0.8 });
  const bambooM = new THREE.MeshStandardMaterial({ color: 0x8fb04a, roughness: 0.6 });
  let placed = 0;
  for (let k = 0; k < 160 && placed < 26; k++) {
    const a = r() * Math.PI * 2;
    const d = 12 + r() * 50;
    const x = VILLAGE[0] + Math.cos(a) * d;
    const z = VILLAGE[1] + Math.sin(a) * d;
    if (roadQuery(x, z, 10).d < 6.5) continue;
    if (slopeAt(x, z) > 0.7) continue;
    const g = new THREE.Group();
    if (placed % 2 === 0) {
      const h = 2.4 + r() * 1.2;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, h, 7), trunkM);
      trunk.position.y = h / 2;
      g.add(trunk);
      for (let l = 0; l < 6; l++) {
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.8), leafM);
        leaf.geometry.translate(0, 0.9, 0);
        leaf.position.y = h;
        leaf.rotation.set(0.9 + r() * 0.4, (l / 6) * Math.PI * 2, 0, 'YXZ');
        g.add(leaf);
      }
    } else {
      for (let c = 0; c < 9; c++) {
        const h = 5 + r() * 4;
        const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, h, 5), bambooM);
        cane.geometry.translate(0, h / 2, 0);
        cane.position.set((r() - 0.5) * 1.2, 0, (r() - 0.5) * 1.2);
        cane.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3);
        g.add(cane);
        const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), new THREE.MeshStandardMaterial({ color: 0x7aa840, flatShading: true }));
        tuft.position.set(cane.position.x, h - 0.6, cane.position.z);
        tuft.scale.set(1, 1.6, 1);
        g.add(tuft);
      }
    }
    g.position.set(x, heightAt(x, z) - 0.1, z);
    g.rotation.y = r() * 6;
    finish(g, false);
    placed++;
  }
}

// A flag tower on a far karst peak, like the one at Lũng Cú
{
  const sunAz = Math.atan2(SUN_DIR.z, SUN_DIR.x);
  let best = null;
  let bestScore = -Infinity;
  for (const p of peaks) {
    const dx = p.x - LOOKOUT[0];
    const dz = p.z - LOOKOUT[1];
    const dist = Math.hypot(dx, dz);
    if (dist < 140 || dist > 420) continue;
    let da = Math.abs(Math.atan2(dz, dx) - sunAz);
    da = Math.min(da, Math.PI * 2 - da);
    if (da < 0.12 || da > 0.5) continue;
    const score = p.H - da * 40;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  if (best) {
    const y = natural(best.x, best.z);
    const stoneM = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.8, flatShading: true });
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 12, 6), stoneM);
    tower.position.set(best.x, y + 4, best.z);
    scene.add(tower);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.8, 6), stoneM);
    deck.position.set(best.x, y + 10.4, best.z);
    scene.add(deck);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 14, 8), new THREE.MeshStandardMaterial({ color: 0xe0ddd6, metalness: 0.4 }));
    pole.position.set(best.x, y + 17.5, best.z);
    scene.add(pole);
    const big = makeFlag(9, 6);
    big.position.set(best.x, y + 21.5, best.z);
    big.rotation.y = Math.atan2(-SUN_DIR.x, -SUN_DIR.z) + Math.PI / 2;
    scene.add(big);
  }
}

function updateLife(t, dt) {
  life.wavers.forEach((w) => {
    const d = w.ch.position.distanceTo(B);
    const was = w.amt;
    w.amt = lerp(w.amt, d < 32 ? 1 : 0, Math.min(1, dt * 4 + (dt === 0 ? 1 : 0)));
    if (was < 0.5 && w.amt >= 0.5 && dt > 0 && sfx && t - lastYay > 4) {
      lastYay = t;
      sfx.kidsWave();
    }
    const arms = w.ch.userData.arms;
    arms.forEach((a, k) => {
      const s = a.userData.side;
      const on = k === w.arm ? w.amt : 0;
      a.rotation.z = lerp(a.userData.rest, s * (2.5 + Math.sin(t * 9 + w.phase) * 0.35), on);
      a.rotation.x = lerp(0, -0.2, on);
    });
    if (w.amt > 0.05) w.ch.rotation.y = lerp(w.ch.rotation.y, Math.atan2(B.x - w.ch.position.x, B.z - w.ch.position.z), 0.05);
  });
  life.walkers.forEach((w) => {
    const s = Math.min(END_I - 2, w.s0 + w.v * t);
    const i = Math.floor(s);
    const side = hillSide(i);
    const p = beside(i, side, 3.15);
    w.ch.position.set(p.x, heightAt(p.x, p.z) + Math.abs(Math.sin(t * 5.5)) * 0.03, p.z);
    w.ch.rotation.y = Math.atan2(fx[i], fz[i]);
  });
  life.locals.forEach((l) => {
    const dtm = t - l.tMeet;
    if (Math.abs(dtm) > 22 || t > RIDE_T) {
      l.b.visible = false;
      return;
    }
    const s = Math.max(1, Math.min(N - 2, l.sMeet - l.v * dtm));
    const i = Math.floor(s);
    const p = roadPoint(s, tmpV2);
    const rxv = -fz[i];
    const rzv = fx[i];
    l.b.visible = true;
    l.b.position.set(p.x - rxv * 0.95, p.y + 0.06, p.z - rzv * 0.95);
    l.b.rotation.set(0, Math.atan2(fx[i], fz[i]) + Math.PI, 0);
    l.b.userData.wheels.forEach((w) => (w.rotation.x += (l.v * dt) / 0.3));
  });
  life.goats.forEach((g) => {
    g.head.rotation.z = -0.5 + Math.sin(t * 0.8 + g.ph) * 0.4;
  });
}

const state = { t: 0, playing: !STILL, shot: -1, ended: false, pointArm: 1, shotStart: 0, shotAnchor: null, tall: false };
const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3(), tPos: new THREE.Vector3(), tLook: new THREE.Vector3() };
const B = new THREE.Vector3();
const F = new THREE.Vector3();
const R = new THREE.Vector3();
const V = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const SUN_H = new THREE.Vector3(SUN_DIR.x, 0, SUN_DIR.z).normalize();
const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();

function shotTarget(shot, t, u, sIdx) {
  const P = cam.tPos;
  const L = cam.tLook;
  const tall = state.tall; // phone held upright: frame for a tall screen
  switch (shot.type) {
    case 'aerialOpen': {
      // Start looking out over the canyon toward the setting sun, then slowly find the riders
      const k = smooth(0.3, 0.95, u);
      P.copy(B).addScaledVector(V, 40 - 14 * u).addScaledVector(F, -36 + 10 * u).addScaledVector(UP, 28 - 11 * u);
      tmpV.copy(B).addScaledVector(SUN_H, 400).addScaledVector(UP, 30);
      L.copy(tmpV).lerp(tmpV2.copy(B).addScaledVector(UP, 1).addScaledVector(F, tall ? 3 : 8), k);
      break;
    }
    case 'chase': {
      // Behind them, swinging slowly out to the canyon side to show the drop and the peaks
      const a = lerp(-0.15, 0.75, smooth(0, 1, u));
      const back = tall ? 8.5 : 7;
      P.copy(B).addScaledVector(F, -Math.cos(a) * back).addScaledVector(V, Math.sin(a) * back).addScaledVector(UP, tall ? 3.1 : 2.4);
      L.copy(B).addScaledVector(F, tall ? 4 : 8).addScaledVector(UP, 1.1).addScaledVector(V, tall ? 0 : 1.5 * Math.sin(a));
      break;
    }
    case 'chaseLow':
      P.copy(B).addScaledVector(F, tall ? -5.5 : -4.4).addScaledVector(UP, tall ? 1.7 : 1.3).addScaledVector(V, tall ? 0 : -0.7);
      L.copy(B).addScaledVector(F, tall ? 9 : 12).addScaledVector(UP, 1.3);
      break;
    case 'front': {
      // Ahead of them, looking back at their faces, slowly drifting further away
      const d = lerp(6, 10, u) + (tall ? 2 : 0);
      roadPoint(sIdx + d, P).addScaledVector(UP, lerp(1.6, 2.3, u) + (tall ? 0.4 : 0));
      P.addScaledVector(V, 0.5);
      L.copy(B).addScaledVector(UP, 1.05);
      break;
    }
    case 'droneValley':
      // Out over the canyon: the riders on the cliff road, the jade river far below
      P.copy(B).addScaledVector(V, tall ? 12 : 16).addScaledVector(F, (tall ? 34 : 40) - 14 * u).addScaledVector(UP, 11 + 4 * u);
      L.copy(B).addScaledVector(UP, -3).addScaledVector(V, tall ? 5 : 12).addScaledVector(F, -30);
      break;
    case 'crane':
      // High above the hairpins, drifting down as they climb
      P.copy(switchCenter).add(tmpV.set(-78 + 10 * u, 62 - 14 * u, 40 - 40 * u));
      if (tall) P.add(tmpV.set(-20, 12, 0));
      L.copy(B).lerp(switchCenter, tall ? 0.2 : 0.35).addScaledVector(UP, 2);
      break;
    case 'droneHigh':
      // Up high beside them, looking ahead over the plateau to the peaks
      // fixed to the canyon side and behind, so the hairpins don't swing the camera around
      P.copy(B).add(tmpV.set(-20 + 6 * u, 16 - 4 * u, 20 - 8 * u));
      roadPoint(Math.min(END_I, sIdx + (tall ? 26 : 34)), L).addScaledVector(UP, tall ? 5 : 7);
      L.lerp(tmpV.copy(B).addScaledVector(UP, 1), tall ? 0.65 : 0.6);
      break;
    case 'flowers': {
      if (!state.shotAnchor) {
        // A camera in the buckwheat by the roadside, a little way ahead
        const si = Math.min(END_I - 5, Math.floor(sIdx) + 60);
        const side = -valleySide[si];
        const a = roadPoint(si);
        a.x += -fz[si] * side * 4.8;
        a.z += fx[si] * side * 4.8;
        a.y = heightAt(a.x, a.z) + 1.5;
        state.shotAnchor = a;
      }
      P.copy(state.shotAnchor);
      P.y += u * 1.5;
      L.copy(B).addScaledVector(UP, 0.9);
      break;
    }
    case 'finale': {
      // Beside them as they watch the sun go down, then a slow crane up
      const sunH = SUN_H;
      const k = smooth(0, 1, u);
      const side = tmpV.set(-sunH.z, 0, sunH.x);
      const tl = tall ? 1 : 0;
      P.copy(B).addScaledVector(sunH, -2.8 - 3 * k - tl * 2.5).addScaledVector(side, 4.2 + 2.6 * k + tl * 2).addScaledVector(UP, 1.4 + 2 * k + tl * 0.6);
      L.copy(B).addScaledVector(sunH, (1.8 + 3 * k) * (tl ? 0.9 : 1)).addScaledVector(side, tl ? -0.6 : 0.3).addScaledVector(UP, 1.45 + 0.7 * k);
      break;
    }
    default:
      break;
  }
}
const SHOT_LEN = (i) => (i + 1 < SHOTS.length ? SHOTS[i + 1].t - SHOTS[i].t : 22);
function clampCamera(P, look) {
  const g = heightAt(P.x, P.z);
  if (P.y < g + 1.0) P.y = g + 1.0;
  // keep the riders in sight: lift the camera if a hill is in the way
  for (let pass = 0; pass < 6; pass++) {
    let blocked = false;
    for (let k = 1; k < 10; k++) {
      tmpV.copy(P).lerp(look, k / 10);
      if (heightAt(tmpV.x, tmpV.z) > tmpV.y - 0.6) {
        blocked = true;
        break;
      }
    }
    if (!blocked) break;
    P.y += 4;
  }
}

// ---------------------------------------------------------------- UI hooks
const ui = {
  fade: $('#fade'),
  title: $('#title-card'),
  end: $('#end-card'),
  pause: $('#btn-pause')
};
// (as end credits, ?thanks=1, ha-giang.html's inline script has already put the thank-you lines here)
if (params.get('thanks') !== '1') $('#title-sub').textContent = tr('A sunset ride with Minh & Thy', 'Minh & Thy rong ruổi lúc hoàng hôn');
$('#end-sub').textContent = tr('Hà Giang · a sunset ride', 'Hà Giang · chuyến đi lúc hoàng hôn');
$('#btn-replay').textContent = tr('Watch again', 'Xem lại');
$('#btn-back').textContent = tr('Back to Arcade', 'Về trang trò chơi');
$('#back-link').textContent = tr('← Arcade', '← Trò chơi');

// Thank-you mode (?thanks=1): the reception game's end credits. It opens with a thank-you
// card, has a small Skip button in the bottom-right corner, and when it's skipped or over it
// hands back to the game (when shown inside it) or to ?return= (a page on this site).
const THANKS = params.get('thanks') === '1';
const EMBEDDED = window.parent !== window;
const RETURN_TO = (() => {
  const r = params.get('return') || '';
  return /^[\w-]+\.html(\?[\w\-=&%.]*)?(#[\w-]*)?$/.test(r) ? r : '';
})();
let filmDone = false;
function finishFilm() {
  if (EMBEDDED) {
    if (filmDone) return;
    filmDone = true;
    if (sfx) sfx.pause();
    window.parent.postMessage({ type: 'hg-done' }, window.location.origin);
  } else if (RETURN_TO) {
    if (sfx) sfx.pause();
    window.location.href = RETURN_TO;
  } else if (!state.ended) {
    // nowhere to go back to: jump to the end card
    state.ended = true;
    setPlaying(false);
    ui.end.hidden = false;
    requestAnimationFrame(() => ui.end.classList.add('show'));
  }
}
if (THANKS) {
  // the thank-you title text is filled in (and shown) by the inline script in ha-giang.html,
  // so guests see it straight away while the scene is still being built
  $('#back-link').hidden = true;
  const skip = $('#btn-skip');
  skip.hidden = false;
  skip.textContent = tr('Skip ⏭', 'Bỏ qua ⏭');
  skip.setAttribute('aria-label', tr('Skip the film', 'Bỏ qua phim'));
  skip.addEventListener('click', finishFilm);
  const back = $('#btn-back');
  back.textContent = tr('Continue →', 'Tiếp tục →');
  back.removeAttribute('href');
  back.setAttribute('role', 'button');
  back.style.cursor = 'pointer';
  back.hidden = !EMBEDDED && !RETURN_TO;
  back.addEventListener('click', (e) => {
    e.preventDefault();
    finishFilm();
  });
}
// Dusk: the sun sinks from about 7.5° to 3° over the film; light reddens, windows glow, stars appear
const DUSK = {
  az: Math.atan2(SUN_DIR.z, SUN_DIR.x),
  sun0: new THREE.Color(0xffb878),
  sun1: new THREE.Color(0xff8a50),
  hemi0: new THREE.Color(0xffd2b0),
  hemi1: new THREE.Color(0xf0b4b8),
  fog0: new THREE.Color(FOG),
  fog1: new THREE.Color(0xe49e8c)
};
let lastDuskK = -1;
function updateDusk(t) {
  const k = smooth(0, RIDE_T + 12, t);
  const el = lerp(Math.asin(SUN_DIR.y), 0.05, k);
  sunNow.set(Math.cos(DUSK.az) * Math.cos(el), Math.sin(el), Math.sin(DUSK.az) * Math.cos(el));
  sunLight.intensity = lerp(2.6, 1.85, k);
  sunLight.color.copy(DUSK.sun0).lerp(DUSK.sun1, k);
  hemi.intensity = lerp(1.5, 1.2, k);
  hemi.color.copy(DUSK.hemi0).lerp(DUSK.hemi1, k);
  scene.fog.color.copy(DUSK.fog0).lerp(DUSK.fog1, k);
  renderer.toneMappingExposure = lerp(1.32, 1.28, k);
  windowMats.forEach((m) => (m.emissiveIntensity = lerp(1.2, 3, k)));
  const so = smooth(RIDE_T + 3, RIDE_T + 16, t);
  stars.visible = so > 0.01;
  stars.material.opacity = so * 0.9;
  if (Math.abs(k - lastDuskK) > 0.002) {
    lastDuskK = k;
    paintSky(k);
  }
}

// ---------------------------------------------------------------- frame update

function update(dt, snap = false) {
  const t = state.t;
  const sIdx = sAtTime(t);
  const i = Math.floor(sIdx);
  roadPoint(sIdx, B);
  // ride on the right-hand side of the road
  const fxi = lerp(fx[i], fx[Math.min(N - 1, i + 1)], sIdx - i);
  const fzi = lerp(fz[i], fz[Math.min(N - 1, i + 1)], sIdx - i);
  F.set(fxi, 0, fzi).normalize();
  R.set(-F.z, 0, F.x);
  V.copy(R).multiplyScalar(valleySide[i]);
  B.addScaledVector(R, 0.95);
  B.y = Math.max(B.y + 0.06, heightAt(B.x, B.z));
  bike.position.copy(B);
  const ahead = roadPoint(Math.min(N - 1, sIdx + 1.5), new THREE.Vector3());
  const behind = roadPoint(Math.max(0, sIdx - 1.5), new THREE.Vector3());
  const pitch = Math.atan2(ahead.y - behind.y, 3);
  const v = t >= RIDE_T ? 0 : lerp(speed[i], speed[Math.min(N - 1, i + 1)], sIdx - i);
  const lean = Math.max(-0.42, Math.min(0.42, -Math.atan((v * v * curv[i]) / 9.8)));
  bike.rotation.set(0, 0, 0);
  bike.rotation.order = 'YXZ';
  bike.rotation.y = Math.atan2(F.x, F.z);
  bike.rotation.x = -pitch;
  bikeBody.rotation.z = snap ? lean : lerp(bikeBody.rotation.z, lean, 1 - Math.exp(-dt * 4));
  wheels.forEach((w) => (w.rotation.x += (v * dt) / 0.35));

  // Thy points at the view during some shots, cheers at the end
  const shot = SHOTS.reduce((acc, s, k) => (t >= s.t ? k : acc), 0);
  const st = SHOTS[shot].type;
  const point = (st === 'droneValley' || st === 'chase' || st === 'flowers') && Math.sin(t * 0.45) > 0.35 ? 1 : 0;
  state.pointArm = V.dot(tmpV.set(-F.z, 0, F.x).multiplyScalar(-1)) > 0 ? 1 : 0;
  const k = snap ? 1 : 1 - Math.exp(-dt * 3);
  const sinceStop = t - RIDE_T;
  armState.point = lerp(armState.point, point && sinceStop < 0 ? 1 : 0, k);
  armState.cheer = lerp(armState.cheer, sinceStop > 2.5 ? 1 : 0, k);
  armState.wave = lerp(armState.wave, sinceStop > 5 && sinceStop < 11 ? 1 : 0, k);
  poseArms(dt);

  // camera
  if (shot !== state.shot) {
    state.shot = shot;
    state.shotAnchor = null;
    snap = true;
  }
  const u = Math.min(1, (t - SHOTS[shot].t) / Math.max(0.1, shot === SHOTS.length - 1 ? 20 : SHOT_LEN(shot)));
  shotTarget(SHOTS[shot], t, u, sIdx);
  clampCamera(cam.tPos, tmpV2.copy(B).addScaledVector(UP, 1.2));
  if (snap) {
    cam.pos.copy(cam.tPos);
    cam.look.copy(cam.tLook);
  } else {
    const kp = 1 - Math.exp(-dt * 5);
    cam.pos.lerp(cam.tPos, kp);
    cam.look.lerp(cam.tLook, 1 - Math.exp(-dt * 7));
  }
  camera.position.copy(cam.pos);
  camera.lookAt(cam.look);

  // dip to dusk between shots
  let fade = 0;
  for (let k2 = 1; k2 < SHOTS.length; k2++) fade = Math.max(fade, 1 - Math.abs(t - SHOTS[k2].t) / 0.85);
  fade = Math.max(fade, 1 - t / (THANKS ? 0.8 : 2.5)); // end credits: a quick fade in from dark
  ui.fade.style.opacity = Math.max(0, Math.min(1, fade)).toFixed(3);
  // end credits: the thank-you title is already up while the film loads (ha-giang.html), so it stays until 5 s in
  ui.title.classList.toggle('show', THANKS ? t < 5 : t > 2 && t < 9.5);
  if (THANKS && state.ended) $('#btn-skip').hidden = true;
  if (sinceStop > 13 && !state.ended) {
    state.ended = true;
    ui.end.hidden = false;
    requestAnimationFrame(() => ui.end.classList.add('show'));
  }

  // world life
  sunGroup.position.copy(camera.position);
  if (FX.has('dusk')) updateDusk(t);
  sunGroup.children[0].position.copy(sunNow).multiplyScalar(2600);
  sunGroup.children[1].position.copy(sunNow).multiplyScalar(2590);
  sunGroup.children.forEach((c) => c.userData.isFlare && c.position.copy(sunNow).multiplyScalar(2500));
  clouds.forEach((c) => {
    c.position.copy(c.userData.base);
    c.position.x += Math.sin(t * 0.01 * c.userData.speed) * 40;
  });
  ridges.position.set(camera.position.x, 0, camera.position.z);
  scene.userData.sky.position.copy(camera.position);
  sunLight.position.copy(B).addScaledVector(sunNow, 300);
  sunLight.target.position.copy(B);
  mists.forEach((m, n) => {
    m.position.z += m.userData.drift * dt * 0.6;
    m.material.opacity = 0.3 + 0.08 * Math.sin(t * 0.2 + n);
  });
  smoke.forEach((s) => {
    const ph = (t * 0.09 + s.userData.phase) % 1;
    s.position.copy(s.userData.src);
    s.position.y += ph * 9;
    s.position.x += ph * ph * 4;
    s.scale.setScalar(1.2 + ph * 5);
    s.material.opacity = 0.42 * (1 - ph) * smooth(0, 0.1, ph);
  });
  const birdCenter = tmpV.copy(B).addScaledVector(V, 38).addScaledVector(F, 30);
  birds.forEach((b) => {
    const d = b.userData;
    const a = t * d.sp + d.ph;
    b.position.set(birdCenter.x + Math.cos(a) * d.r, birdCenter.y + d.h + Math.sin(a * 2) * 1.5, birdCenter.z + Math.sin(a) * d.r);
    b.rotation.y = -a;
    const flap = Math.sin(t * 7 + d.ph * 3) * 0.5;
    b.children.forEach((w) => (w.rotation.z = w.userData.s * flap));
  });
  waveFlags(t);
  updateLife(t, dt);
  if (sfx && dt > 0) {
    sfx.update(t, {
      camDist: camera.position.distanceTo(B),
      speed: v,
      nearGoats: !!life.goatAt && t < RIDE_T && B.distanceTo(life.goatAt) < 45
    });
  }
}

// ---------------------------------------------------------------- loop & controls
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  state.tall = camera.aspect < 0.9;
  // portrait phones: widen the view so the scenery still fits
  const hfov = 68;
  const vfov = (2 * Math.atan(Math.tan((hfov * Math.PI) / 360) / camera.aspect) * 180) / Math.PI;
  camera.fov = Math.max(42, Math.min(80, camera.aspect >= 1.35 ? 46 : vfov));
  camera.updateProjectionMatrix();
  if (composer) {
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
  }
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.playing) state.t += dt;
  update(state.playing ? dt : 0);
  render();
  if (!STILL) requestAnimationFrame(frame);
}
function setPlaying(p) {
  state.playing = p;
  if (sfx) p ? sfx.resume() : sfx.pause();
  ui.pause.textContent = p ? '❚❚' : '▶';
  ui.pause.setAttribute('aria-label', p ? tr('Pause', 'Tạm dừng') : tr('Play', 'Phát'));
}
ui.pause.addEventListener('click', () => setPlaying(!state.playing));
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    setPlaying(!state.playing);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPlaying(false);
});
$('#btn-replay').addEventListener('click', () => {
  state.t = 0;
  state.shot = -1;
  state.ended = false;
  armState.cheer = armState.wave = armState.point = 0;
  ui.end.classList.remove('show');
  ui.end.hidden = true;
  setPlaying(true);
});
// Let the controls fade away while watching
let idle = null;
function wake() {
  document.body.classList.remove('idle');
  clearTimeout(idle);
  idle = setTimeout(() => document.body.classList.add('idle'), 2800);
}
['mousemove', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
wake();

if (FX.has('grain')) {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  const img = g.createImageData(160, 160);
  for (let k = 0; k < img.data.length; k += 4) {
    const v = Math.random() * 255;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = v;
    img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const grain = document.createElement('div');
  grain.className = 'grain';
  grain.style.backgroundImage = `url(${c.toDataURL()})`;
  document.body.appendChild(grain);
}
$('#loading').remove();

// ---------------------------------------------------------------- sound
// Browsers only allow sound after a tap, so unless the page may already play
// sound, the film waits on a small start screen: play with sound or without.
const soundBtn = $('#btn-mute');
function showSoundState() {
  const on = !!sfx && sfx.started && !sfx.muted;
  soundBtn.textContent = on ? '🔊' : '🔇';
  soundBtn.setAttribute('aria-label', on ? tr('Sound off', 'Tắt tiếng') : tr('Sound on', 'Bật tiếng'));
}
if (SOUND) {
  try {
    sfx = createFilmAudio({ rideT: RIDE_T, locals: life.locals.map((l) => l.tMeet) });
  } catch (e) {
    sfx = null;
  }
}
if (!sfx) {
  soundBtn.hidden = true;
} else {
  soundBtn.hidden = false;
  showSoundState();
  soundBtn.addEventListener('click', () => {
    if (!sfx.started) {
      sfx.start();
      sfx.setMuted(false);
    } else sfx.setMuted(!sfx.muted);
    showSoundState();
  });
  const startUI = $('#start');
  $('#btn-play-sound').textContent = tr('▶ Play with sound', '▶ Xem có tiếng');
  $('#btn-play-quiet').textContent = tr('Watch without sound', 'Xem không tiếng');
  const go = (withSound) => {
    if (withSound) sfx.start();
    showSoundState();
    startUI.classList.add('gone');
    setTimeout(() => startUI.remove(), 600);
    setPlaying(true);
  };
  let chosen = false;
  const go2 = go;
  const choose = (withSound) => {
    if (chosen) return;
    chosen = true;
    go2(withSound);
  };
  $('#btn-play-sound').onclick = () => choose(true);
  $('#btn-play-quiet').onclick = () => choose(false);
  if (sfx.ctx.state === 'running') {
    // already allowed (e.g. opened from the reception game): just play
    chosen = true;
    startUI.remove();
    sfx.start();
    showSoundState();
  } else {
    startUI.hidden = false;
    setPlaying(false);
    // some browsers allow sound without a tap: then skip the start screen
    sfx.ctx.resume().then(() => {
      if (!chosen && sfx.ctx.state === 'running') choose(true);
    }, () => {});
  }
}
window.__ride = {
  duration: RIDE_T,
  shots: SHOTS.map((s) => ({ t: +s.t.toFixed(2), type: s.type })),
  // when each sound cue happens along the ride (for testing the soundtrack offline)
  soundCues() {
    const p = new THREE.Vector3();
    const first = (target, r) => {
      for (let t = 0; t < RIDE_T; t += 0.25) if (roadPoint(sAtTime(t), p).distanceTo(target) < r) return +t.toFixed(2);
      return null;
    };
    return {
      locals: life.locals.map((l) => +l.tMeet.toFixed(2)),
      goats: life.goatAt ? first(life.goatAt, 45) : null,
      kids: life.wavers.map((w) => first(w.ch.position, 32)).filter((t) => t != null).sort((a, b) => a - b)
    };
  },
  probe(nx, ny) {
    const rc = new THREE.Raycaster();
    rc.setFromCamera(new THREE.Vector2(nx, ny), camera);
    const hit = rc.intersectObjects(scene.children, true)[0];
    if (!hit) return null;
    const { x, z } = hit.point;
    const o = {};
    natural(x, z, o);
    const gi = Math.round((x - TX0) / STEP);
    const gj = Math.round((z - TZ0) / STEP);
    const k = gj * NX + gi;
    return { obj: hit.object.type + ':' + (hit.object.geometry && hit.object.geometry.type), p: hit.point.toArray().map((v) => +v.toFixed(1)), dRoad: +aux.dRoad[k].toFixed(1), tm: +aux.tm[k].toFixed(2), pk: +aux.pk[k].toFixed(1), dR: +aux.dR[k].toFixed(1), n: hit.face && hit.face.normal.toArray().map((v) => +v.toFixed(2)) };
  },
  seek(t) {
    state.t = t;
    state.shot = -1;
    update(0.016, true);
    render();
    return { t, s: sAtTime(t), cam: camera.position.toArray().map((v) => +v.toFixed(1)), bike: B.toArray().map((v) => +v.toFixed(1)), shot: SHOTS[state.shot].type };
  }
};
if (STILL) {
  update(0.016, true);
  render();
} else {
  requestAnimationFrame((n) => {
    last = n;
    frame(n);
  });
}
