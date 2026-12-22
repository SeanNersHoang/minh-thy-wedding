/**
 * Minh & Thy — Our Story.
 * A real-time 3D film in the Storybook (Animal Crossing-like) style, paced like a wedding
 * love-story reel: quick 3–4 s beats, typewriter cards, map hops, a few real photos, and a
 * narrator (the browser's voice, English) with English + Vietnamese subtitles.
 *
 * ?captions=off hides the subtitles. ?lang=vi swaps the subtitle order.
 * ?thanks=1 = the reception game's thank-you film (see finishFilm).
 * Debug / tests: ?still=1 stops the clock; window.__story.seek(seconds) renders one frame.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { installPostFX, toonify } from './engine-3d.js?v=33';
import { CHAPTERS } from './our-story-chapters.js?v=14';
import { SCRIPT, forVoice } from './our-story-script.js?v=1';

const $ = (sel) => document.querySelector(sel);
const params = new URLSearchParams(window.location.search);
const STILL = params.get('still') === '1';
const SUBS = params.get('captions') !== 'off';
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

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ------------------------------------------------------------------ renderer & scene
const viewport = $('#viewport');
const MOBILE = Math.min(window.innerWidth, window.innerHeight) < 700;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.6 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping; // storybook colours, like the Storybook games
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf4e6cc, 60, 220);
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.3, 3000);
const hemi = new THREE.HemisphereLight(0xfff6e0, 0x8a9a6a, 1.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 1.5);
sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 140 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const SUN_DIR = new THREE.Vector3(-0.55, 0.62, 0.55).normalize();

// ------------------------------------------------------------------ moods: bright storybook skies
const MOODS = {
  morning: { top: 0x7cc2ec, mid: 0xbfe3f3, low: 0xfbeed2, fog: 0xf6ecd8, sunI: 1.5, hemiI: 1.6, cloud: 0xfffaf0, night: 0 },
  day: { top: 0x5ab4ea, mid: 0xa6dcf4, low: 0xf2f6dc, fog: 0xeaf4ec, sunI: 1.55, hemiI: 1.65, cloud: 0xffffff, night: 0 },
  golden: { top: 0x6aa6dc, mid: 0xf4cfa0, low: 0xffe2b0, fog: 0xf8e2c0, sunI: 1.45, hemiI: 1.55, cloud: 0xfff2e0, night: 0 },
  autumn: { top: 0x78b4e0, mid: 0xf6d6a8, low: 0xffebc4, fog: 0xf8e6c8, sunI: 1.45, hemiI: 1.55, cloud: 0xfff6ea, night: 0 },
  sunset: { top: 0x6a6ab4, mid: 0xf2a6a0, low: 0xffcf96, fog: 0xf6c8a8, sunI: 1.3, hemiI: 1.45, cloud: 0xffe0d4, night: 0.1 },
  winter: { top: 0x8ccaf0, mid: 0xd6ecf6, low: 0xf6f3ee, fog: 0xeef4f6, sunI: 1.5, hemiI: 1.7, cloud: 0xffffff, night: 0 },
  night: { top: 0x141a4a, mid: 0x2c3470, low: 0x55488a, fog: 0x2a2c5c, sunI: 0.5, hemiI: 0.85, cloud: 0x4a4f86, night: 1 }
};
const skyGeo = new THREE.SphereGeometry(1600, 40, 20);
skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
const skyDirs = [];
{
  const v = new THREE.Vector3();
  for (let i = 0; i < skyGeo.attributes.position.count; i++) skyDirs.push(v.fromBufferAttribute(skyGeo.attributes.position, i).clone().normalize());
}
const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
sky.frustumCulled = false;
sky.renderOrder = -10;
sky.userData.cozyDone = true;
scene.add(sky);
const stars = (() => {
  const p = [];
  for (let k = 0; k < 900; k++) {
    const a = Math.random() * Math.PI * 2;
    const y = 0.05 + Math.pow(Math.random(), 0.7) * 0.95;
    const r = Math.sqrt(1 - y * y);
    p.push(Math.cos(a) * r * 1500, y * 1500, Math.sin(a) * r * 1500);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6e8, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  m.frustumCulled = false;
  scene.add(m);
  return m;
})();
// Cream storybook clouds below everything
const cloudMat = new THREE.MeshToonMaterial({ color: 0xffffff });
let moodKey = '';
function setMood(name) {
  if (name === moodKey) return;
  moodKey = name;
  const m = MOODS[name] || MOODS.day;
  const top = new THREE.Color(m.top);
  const mid = new THREE.Color(m.mid);
  const low = new THREE.Color(m.low);
  const fog = new THREE.Color(m.fog);
  const ca = skyGeo.attributes.color;
  const tmp = new THREE.Color();
  skyDirs.forEach((v, i) => {
    const y = v.y;
    if (y > 0.3) tmp.copy(mid).lerp(top, Math.min(1, (y - 0.3) / 0.55));
    else if (y > 0.02) tmp.copy(low).lerp(mid, (y - 0.02) / 0.28);
    else tmp.copy(low).lerp(fog, Math.min(1, -y * 4));
    ca.setXYZ(i, tmp.r, tmp.g, tmp.b);
  });
  ca.needsUpdate = true;
  scene.fog.color.copy(fog);
  sun.intensity = m.sunI;
  hemi.intensity = m.hemiI;
  cloudMat.color.set(m.cloud);
  stars.material.opacity = m.night * 0.95;
}

// ------------------------------------------------------------------ islands
const islands = {};
const SPACING = 70;
CHAPTERS.forEach((ch, i) => {
  const g = new THREE.Group();
  g.position.set(i * SPACING, Math.sin(i * 0.55) * 5, Math.sin(i * 0.8) * 34);
  scene.add(g);
  const api = ch.build(g, { lang: LANG }) || {};
  toonify(g);
  g.visible = false;
  islands[ch.key] = { ch, g, api, update: api.update || (() => {}), center: g.position.clone() };
});
{
  const geo = new THREE.SphereGeometry(1, 12, 9);
  const count = MOBILE ? 500 : 900;
  const clouds = new THREE.InstancedMesh(geo, cloudMat, count);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const span = (CHAPTERS.length - 1) * SPACING;
  for (let n = 0; n < count; n++) {
    const x = -700 + Math.random() * (span + 800);
    const z = (Math.random() - 0.5) * 220;
    p.set(x, -22 - Math.random() * 6, z);
    const r = 5 + Math.random() * 9;
    s.set(r * 1.4, r * 0.55, r);
    clouds.setMatrixAt(n, m4.compose(p, q, s));
  }
  scene.add(clouds);
}

// ------------------------------------------------------------------ the storybook map
const MAP = { lon0: 70, lon1: 310, lat0: -6, lat1: 62, W: 64 };
MAP.H = (MAP.W * (MAP.lat1 - MAP.lat0)) / (MAP.lon1 - MAP.lon0);
const mapGroup = new THREE.Group();
mapGroup.position.set(-520, 0, 0);
mapGroup.visible = false;
scene.add(mapGroup);
function mapXZ(lon, lat) {
  if (lon < 0) lon += 360;
  return new THREE.Vector3(((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * MAP.W - MAP.W / 2, 0, -(((lat - MAP.lat0) / (MAP.lat1 - MAP.lat0)) * MAP.H - MAP.H / 2));
}
const PLACES = {
  hanoi: { ll: [105.8, 21.0], name: 'Hà Nội' },
  saigon: { ll: [106.7, 10.8], name: 'Sài Gòn' },
  hagiang: { ll: [105.0, 22.8], name: 'Hà Giang' },
  texas: { ll: [-97.7, 30.3], name: 'Texas' },
  penn: { ll: [-77.9, 40.8], name: 'Pennsylvania' },
  seattle: { ll: [-122.3, 47.6], name: 'Seattle' },
  bay: { ll: [-122.0, 37.4], name: 'Bay Area' },
  dc: { ll: [-77.0, 38.9], name: 'Washington, D.C.' },
  nc: { ll: [-82.5, 35.6], name: 'Blue Ridge, NC' }
};
const LAND = [
  // rough, friendly continent shapes (lon, lat)
  [[-168, 66], [-160, 70], [-140, 70], [-125, 72], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-82, 29], [-90, 30], [-97, 27], [-97, 21], [-92, 18], [-88, 21], [-86, 16], [-83, 10], [-79, 9], [-80, 7], [-85, 12], [-92, 15], [-105, 20], [-112, 30], [-117, 32], [-122, 37], [-124, 42], [-124, 48], [-130, 54], [-140, 60], [-152, 58], [-165, 54], [-160, 60]],
  [[-55, 60], [-43, 60], [-20, 70], [-20, 80], [-40, 83], [-65, 80], [-60, 70]],
  [[-80, 8], [-72, 12], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -27], [-58, -38], [-65, -42], [-68, -55], [-75, -50], [-73, -35], [-71, -18], [-80, -5]],
  [[40, 42], [44, 12], [52, 15], [58, 20], [60, 25], [67, 25], [72, 20], [77, 8], [80, 15], [87, 22], [92, 22], [94, 16], [98, 16], [98, 8], [101, 3], [104, 1], [103, 10], [106, 9], [109, 12], [108, 16], [106, 20], [108, 21], [112, 22], [117, 24], [121, 30], [122, 37], [119, 40], [122, 40], [126, 38], [129, 35], [129, 42], [135, 43], [141, 48], [141, 53], [137, 55], [142, 60], [155, 59], [163, 62], [170, 66], [180, 68], [180, 72], [140, 73], [110, 77], [80, 73], [60, 70], [60, 55], [50, 45]],
  [[130, 31], [132, 34], [136, 35], [140, 36], [141, 40], [142, 43], [145, 44], [141, 45], [140, 41], [138, 37], [133, 35], [130, 33]],
  [[109, 1], [111, -3], [116, -4], [119, 1], [117, 7], [113, 3]],
  [[95, 5], [98, 4], [106, -6], [104, -5], [100, 0]],
  [[120, 18], [122, 18], [124, 12], [126, 7], [122, 7], [121, 12]],
  [[131, -1], [141, -3], [150, -10], [141, -9], [134, -4]],
  [[120, 22], [121.8, 25], [121, 25.2], [120.1, 23.4]],
  [[108.6, 18.2], [110.9, 19.6], [110.2, 20.1], [108.7, 19.3]]
];
{
  const W = 2048;
  const H = Math.round((W * MAP.H) / MAP.W);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#a9dcef';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,0.55)';
  x.lineWidth = 3;
  for (let k = 0; k < 90; k++) {
    const wx = Math.random() * W;
    const wy = Math.random() * H;
    x.beginPath();
    x.arc(wx, wy, 9, Math.PI * 1.1, Math.PI * 1.9);
    x.arc(wx + 18, wy, 9, Math.PI * 1.1, Math.PI * 1.9);
    x.stroke();
  }
  const px = (lon, lat) => {
    const v = mapXZ(lon, lat);
    return [((v.x + MAP.W / 2) / MAP.W) * W, ((v.z + MAP.H / 2) / MAP.H) * H];
  };
  LAND.forEach((poly) => {
    x.beginPath();
    poly.forEach(([lon, lat], i) => {
      const [qx, qy] = px(lon, lat);
      if (i === 0) x.moveTo(qx, qy);
      else x.lineTo(qx, qy);
    });
    x.closePath();
    x.lineJoin = 'round';
    x.fillStyle = '#bfe08c';
    x.strokeStyle = '#7fae5a';
    x.lineWidth = 10;
    x.stroke();
    x.fill();
  });
  x.setLineDash([6, 14]);
  x.strokeStyle = 'rgba(70,110,140,0.25)';
  x.lineWidth = 2;
  for (let lat = 0; lat <= 60; lat += 20) {
    const [, y] = px(100, lat);
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(W, y);
    x.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(MAP.W, MAP.H), new THREE.MeshToonMaterial({ map: tex }));
  sheet.rotation.x = -Math.PI / 2;
  sheet.receiveShadow = true;
  sheet.userData.cozyDone = true;
  mapGroup.add(sheet);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(MAP.W + 1.6, 0.8, MAP.H + 1.6), new THREE.MeshToonMaterial({ color: 0xb07a4a }));
  frame.position.y = -0.42;
  frame.userData.cozyDone = true;
  mapGroup.add(frame);
}
function label(text) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const x = c.getContext('2d');
  x.font = '600 54px Georgia, serif';
  const w = Math.min(500, x.measureText(text).width + 50);
  x.fillStyle = 'rgba(255,250,240,0.95)';
  x.strokeStyle = '#7a4a2a';
  x.lineWidth = 5;
  x.beginPath();
  if (x.roundRect) x.roundRect(256 - w / 2, 22, w, 84, 40);
  else x.rect(256 - w / 2, 22, w, 84);
  x.fill();
  x.stroke();
  x.fillStyle = '#4a2f1f';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.scale.set(6, 1.5, 1);
  s.renderOrder = 5;
  return s;
}
Object.values(PLACES).forEach((p) => {
  const v = mapXZ(p.ll[0], p.ll[1]);
  const pin = new THREE.Group();
  pin.position.copy(v);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0x8a5a3a }));
  stick.position.y = 0.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe8453a }));
  head.position.y = 1.25;
  pin.add(stick, head);
  const lab = label(p.name);
  lab.position.set(0, 2.5, 0);
  lab.visible = false;
  pin.add(lab);
  mapGroup.add(pin);
  p.label = lab;
  p.pos = v;
});
function makePlane() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.0, 4, 10), white);
  body.rotation.z = Math.PI / 2;
  g.add(body);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 1.8), white));
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.45, 0.06), new THREE.MeshStandardMaterial({ color: 0xe8453a }));
  tail.position.set(-0.55, 0.25, 0);
  g.add(tail);
  return g;
}
const routes = [0, 1].map(() => {
  const dots = [];
  const dotM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let k = 0; k < 40; k++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), dotM);
    d.visible = false;
    d.userData.cozyDone = true;
    mapGroup.add(d);
    dots.push(d);
  }
  const plane = makePlane();
  plane.visible = false;
  mapGroup.add(plane);
  return { dots, plane, a: null, b: null };
});
toonify(mapGroup);
const arcPoint = (a, b, u, out = new THREE.Vector3()) => out.lerpVectors(a, b, u).setY(1.4 + Math.sin(u * Math.PI) * (2 + a.distanceTo(b) * 0.12));
function setRoutes(list) {
  Object.values(PLACES).forEach((p) => (p.label.visible = false));
  routes.forEach((r, k) => {
    const pair = list && list[k];
    r.a = pair ? PLACES[pair[0]] : null;
    r.b = pair ? PLACES[pair[1]] : null;
    r.dots.forEach((d) => (d.visible = false));
    r.plane.visible = !!pair;
    if (pair) {
      r.a.label.visible = true;
      r.b.label.visible = true;
    }
  });
}
const tmpA = new THREE.Vector3();
function updateRoutes(u) {
  routes.forEach((r) => {
    if (!r.a) return;
    const k = smooth(0.08, 0.85, u);
    r.dots.forEach((d, i) => {
      const f = (i + 0.5) / r.dots.length;
      d.visible = f <= k;
      if (d.visible) arcPoint(r.a.pos, r.b.pos, f, d.position);
    });
    arcPoint(r.a.pos, r.b.pos, k, r.plane.position);
    arcPoint(r.a.pos, r.b.pos, Math.min(1, k + 0.02), tmpA).add(mapGroup.position);
    r.plane.lookAt(tmpA);
    r.plane.rotateY(-Math.PI / 2);
    r.plane.position.y += 0.1;
  });
}

// ------------------------------------------------------------------ the timeline (beats)
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const beats = SCRIPT.map((b) => {
  const est = b.k === 'card' ? Math.max(2.4, b.say.en.length * 0.06 + 1.4) : Math.max(2.9, words(b.say.en) * 0.36 + 1.0);
  return Object.assign({ dur: est }, b);
});
const T0 = 1.2;
const sched = [];
function rebuild(from, startT) {
  sched[from] = startT;
  for (let j = from + 1; j < beats.length; j++) sched[j] = sched[j - 1] + beats[j - 1].dur;
}
rebuild(0, T0);
const islandBeats = {};
beats.forEach((b, i) => {
  if (b.k !== 'scene') return;
  (islandBeats[b.isl] = islandBeats[b.isl] || []).push(i);
});
const cuesFor = (key) => {
  const list = islandBeats[key] || [];
  const s0 = sched[list[0]];
  return list.map((i) => sched[i] - s0);
};

// ------------------------------------------------------------------ voice
const voice = { on: false, speaking: false, v: null };
const hasSpeech = 'speechSynthesis' in window;
function pickVoice() {
  if (!hasSpeech) return null;
  const all = speechSynthesis.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
  const prefer = [/natural/i, /neural/i, /premium/i, /enhanced/i, /siri/i, /samantha/i, /google us english/i, /aria/i, /jenny/i, /ava/i, /allison/i, /zira/i];
  for (const re of prefer) {
    const v = all.find((x) => re.test(x.name) && /en-us/i.test(x.lang)) || all.find((x) => re.test(x.name));
    if (v) return v;
  }
  return all.find((x) => /en-us/i.test(x.lang)) || all[0] || null;
}
if (hasSpeech) {
  voice.v = pickVoice();
  speechSynthesis.onvoiceschanged = () => (voice.v = pickVoice());
}
function say(text) {
  if (!voice.on || !hasSpeech) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(forVoice(text));
  if (voice.v) u.voice = voice.v;
  u.lang = voice.v ? voice.v.lang : 'en-US';
  u.rate = 1.0;
  u.pitch = 1.05;
  voice.speaking = true;
  u.onend = u.onerror = () => (voice.speaking = false);
  speechSynthesis.speak(u);
}

// ------------------------------------------------------------------ UI
const ui = {
  subs: $('#subs'),
  subEn: $('#sub-en'),
  subVi: $('#sub-vi'),
  card: $('#card'),
  cardText: $('#card-text'),
  cardVi: $('#card-vi'),
  photo: $('#photo'),
  photoImg: $('#photo img'),
  photoCap: $('#photo-cap'),
  leak: $('#leak'),
  fade: $('#fade'),
  end: $('#end-card'),
  pause: $('#btn-pause'),
  start: $('#start')
};
$('#end-sub').textContent = '25.12.2026 · GEM Center, Sài Gòn';
$('#end-line').textContent = tr('One thing at a time, together.', 'Từng chút một, cùng nhau.');
$('#btn-replay').textContent = tr('Watch again', 'Xem lại');
$('#btn-back').textContent = tr('Back to Arcade', 'Về trang trò chơi');
$('#back-link').textContent = tr('← Arcade', '← Trò chơi');
$('#btn-sound').textContent = tr('▶ Play with sound', '▶ Xem có tiếng');
$('#btn-mute').textContent = tr('Watch without sound', 'Xem không tiếng');
$('#start-sub').textContent = tr('Our story, so far', 'Chuyện của chúng mình');
if (!hasSpeech) $('#btn-sound').hidden = true;

// Thank-you mode (?thanks=1): the reception game's end credits. It opens with a thank-you
// line, has a small Skip button, and when it's skipped or over it hands back to the game
// (when shown inside it) or to ?return= (a page on this site).
const THANKS = params.get('thanks') === '1';
const EMBEDDED = window.parent !== window;
const RETURN_TO = (() => {
  const r = params.get('return') || '';
  return /^[\w-]+\.html(\?[\w\-=&%.]*)?(#[\w-]*)?$/.test(r) ? r : '';
})();
let filmDone = false;
function showEnd() {
  state.ended = true;
  ui.subs.classList.remove('show');
  showPhoto(null);
  if (THANKS) $('#btn-skip').hidden = true;
  ui.end.hidden = false;
  requestAnimationFrame(() => ui.end.classList.add('show'));
}
function finishFilm() {
  if (filmDone) return;
  if (hasSpeech) speechSynthesis.cancel();
  if (EMBEDDED) {
    filmDone = true;
    window.parent.postMessage({ type: 'hg-done' }, window.location.origin);
  } else if (RETURN_TO) {
    filmDone = true;
    window.location.href = RETURN_TO;
  } else if (!state.ended) {
    // nowhere to go back to: jump to the end card
    setPlaying(false);
    ui.start.classList.add('gone');
    ui.card.classList.remove('show');
    showEnd();
  }
}
if (THANKS) {
  $('#back-link').style.visibility = 'hidden'; // keeps the pause button on the right
  ui.start.classList.add('thanks');
  $('#start-title').textContent = tr('Thank you for playing!', 'Cảm ơn bạn đã chơi!');
  $('#start-sub').textContent = tr('Please enjoy our story, so far', 'Mời bạn xem chuyện của chúng mình');
  const skip = $('#btn-skip');
  skip.hidden = false;
  skip.textContent = tr('Skip ⏭', 'Bỏ qua ⏭');
  skip.setAttribute('aria-label', tr('Skip the film', 'Bỏ qua phim'));
  skip.addEventListener('click', finishFilm);
  const back = $('#btn-back');
  back.textContent = tr('Continue →', 'Tiếp tục →');
  back.removeAttribute('href');
  back.setAttribute('role', 'button');
  back.hidden = !EMBEDDED && !RETURN_TO;
  back.addEventListener('click', finishFilm);
}
function leak() {
  ui.leak.classList.remove('go');
  void ui.leak.offsetWidth;
  ui.leak.classList.add('go');
}
let photoShown = null;
function showPhoto(p) {
  if (!p) {
    ui.photo.classList.remove('show');
    photoShown = null;
    return;
  }
  if (photoShown === p.src) return;
  photoShown = p.src;
  ui.photo.classList.remove('show');
  ui.photoImg.src = p.src;
  ui.photoCap.textContent = LANG === 'vi' ? p.cap.vi : p.cap.en;
  ui.photo.style.setProperty('--tilt', `${(Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 4)}deg`);
  setTimeout(() => ui.photo.classList.add('show'), 350);
}
// warm the photo cache so they pop in instantly
SCRIPT.forEach((b) => {
  if (b.photo) new Image().src = b.photo.src;
});

// ------------------------------------------------------------------ camera per beat
const state = { t: 0, playing: false, started: STILL, beat: -1, ended: false };
const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
const fromPos = new THREE.Vector3();
const fromLook = new THREE.Vector3();
let glide = 0; // seconds left gliding from the previous shot on the same island
const GLIDE = 0.9;
function shotPose(b, u, outPos, outLook) {
  const tall = camera.aspect < 0.9;
  if (b.k === 'map') {
    const pts = [];
    b.routes.forEach(([a, c]) => pts.push(PLACES[a].pos, PLACES[c].pos));
    const ctr = new THREE.Vector3();
    pts.forEach((p) => ctr.add(p));
    ctr.multiplyScalar(1 / pts.length);
    let span = 0;
    pts.forEach((p) => (span = Math.max(span, p.distanceTo(ctr))));
    // phones: closer and more from above, framing the route rather than the whole map
    const d = Math.max(9, span * (tall ? 0.95 : 1.55) + 4);
    outLook.copy(ctr).add(mapGroup.position);
    outPos.copy(outLook).add(new THREE.Vector3(Math.sin(u * 0.3) * 2, d * (tall ? 1.15 : 0.95), d * (tall ? 0.28 : 0.6) * (1 - u * 0.08)));
    return;
  }
  const isl = islands[b.isl];
  const shots = isl.ch.shots || {};
  let s = shots[b.shot] || shots.wide || { az: 0.3, dist: 15, h: 5.6, look: [0, 1, 0] };
  if (b.shot === 'rise') s = Object.assign({}, shots.wide, { rise: 8 });
  let lookLocal = new THREE.Vector3().fromArray(s.look || [0, 1, 0]);
  if (s.follow && isl.api.focus && isl.api.focus[s.follow]) lookLocal = isl.api.focus[s.follow]();
  const close = s.dist < 9;
  const az = s.az + (s.follow ? 0 : 0.16 * (u - 0.5));
  const dist = s.dist * (1 - 0.07 * u) * (tall ? (close ? 1.45 : 1.2) : 1);
  const h = s.h * (tall ? 1.35 : 1) + (s.rise || 0) * smooth(0, 1, u);
  outLook.copy(lookLocal).add(isl.center);
  if (s.rise) outLook.y += s.rise * 0.6 * smooth(0, 1, u);
  outPos.set(outLook.x + Math.sin(az) * dist, isl.center.y + lookLocal.y + h - (s.look ? s.look[1] : 1), outLook.z + Math.cos(az) * dist);
}

function startBeat(i) {
  const prev = beats[state.beat];
  state.beat = i;
  const b = beats[i];
  Object.values(islands).forEach((isl) => (isl.g.visible = b.k === 'scene' && isl.ch.key === b.isl));
  mapGroup.visible = b.k === 'map';
  if (b.k === 'scene') setMood(islands[b.isl].ch.mood);
  else if (b.k === 'map') setMood('day');
  // no haze over the map: it is seen from further away than the islands
  scene.fog.near = b.k === 'map' ? 400 : 60;
  scene.fog.far = b.k === 'map' ? 1200 : 220;
  if (b.k === 'map') setRoutes(b.routes);
  // same island: glide to the new angle; anything else: a cut, with a warm light leak
  if (prev && prev.k === 'scene' && b.k === 'scene' && prev.isl === b.isl) {
    fromPos.copy(camPos);
    fromLook.copy(camLook);
    glide = GLIDE;
  } else {
    glide = 0;
    if (prev && b.k !== 'card' && prev.k !== 'card') leak();
  }
  ui.card.classList.toggle('show', b.k === 'card');
  if (b.k === 'card') {
    ui.cardText.textContent = '';
    ui.cardVi.textContent = LANG === 'en' ? b.say.vi : b.say.en;
  }
  if (SUBS && b.k !== 'card') {
    ui.subEn.textContent = LANG === 'vi' ? b.say.vi : b.say.en;
    ui.subVi.textContent = LANG === 'vi' ? b.say.en : b.say.vi;
    ui.subs.classList.add('show');
  } else ui.subs.classList.remove('show');
  showPhoto(b.photo || null);
  say(b.say.en);
}

function update(dt) {
  const t = state.t;
  // move on when the beat's time is up and the narrator has finished the line
  if (state.beat < 0) {
    if (t >= sched[0]) startBeat(0);
  } else {
    const i = state.beat;
    const b = beats[i];
    const bt = t - sched[i];
    const done = bt >= b.dur && (!voice.on || !voice.speaking || bt > b.dur + 4);
    if (done && i < beats.length - 1) {
      rebuild(i + 1, t);
      startBeat(i + 1);
    }
  }
  const i = Math.max(0, state.beat);
  const b = beats[i];
  const u = Math.min(1, Math.max(0, (t - sched[i]) / b.dur));
  if (b.k !== 'card' && state.beat >= 0) {
    shotPose(b, u, camPos, camLook);
    if (glide > 0) {
      glide = Math.max(0, glide - dt);
      const k = ease(1 - glide / GLIDE);
      camPos.lerpVectors(fromPos, camPos, k);
      camLook.lerpVectors(fromLook, camLook, k);
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }
  if (b.k === 'map') {
    updateRoutes(u);
    // keep the place labels readable however far out the map shot is
    Object.values(PLACES).forEach((p) => {
      if (!p.label.visible) return;
      const d = camera.position.distanceTo(tmpA.copy(p.pos).add(mapGroup.position));
      const k = Math.max(1, d * 0.075);
      p.label.scale.set(4 * k, 1 * k, 1);
      p.label.position.y = 1.6 + k * 0.7;
    });
  }
  if (b.k === 'card') {
    const full = LANG === 'vi' ? b.say.vi : b.say.en;
    ui.cardText.textContent = full.slice(0, Math.floor(smooth(0.05, 0.7, u) * full.length + 0.001));
  }
  if (b.k === 'scene') {
    const isl = islands[b.isl];
    const first = islandBeats[b.isl][0];
    isl.update(t - sched[first], dt, cuesFor(b.isl), t);
    sun.position.copy(isl.center).addScaledVector(SUN_DIR, 60);
    sun.target.position.copy(isl.center);
  } else if (b.k === 'map') {
    sun.position.copy(mapGroup.position).addScaledVector(SUN_DIR, 60);
    sun.target.position.copy(mapGroup.position);
  }
  sky.position.copy(camera.position);
  stars.position.copy(camera.position);
  const endAt = sched[beats.length - 1] + beats[beats.length - 1].dur + 1.5;
  if (t > endAt && !state.ended) {
    showEnd();
  }
  ui.fade.style.opacity = Math.max(0, 1 - t / 1.2).toFixed(3);
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  const hfov = 64;
  const vfov = (2 * Math.atan(Math.tan((hfov * Math.PI) / 360) / camera.aspect) * 180) / Math.PI;
  camera.fov = Math.max(38, Math.min(76, camera.aspect >= 1.35 ? 42 : vfov));
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
installPostFX(scene, renderer, document.body);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.playing) state.t += dt;
  update(state.playing ? dt : 0);
  renderer.render(scene, camera);
  if (!STILL) requestAnimationFrame(frame);
}
function setPlaying(p) {
  state.playing = p;
  ui.pause.textContent = p ? '❚❚' : '▶';
  ui.pause.setAttribute('aria-label', p ? tr('Pause', 'Tạm dừng') : tr('Play', 'Phát'));
  if (hasSpeech && voice.on) {
    if (p) speechSynthesis.resume();
    else speechSynthesis.pause();
  }
}
function begin(withSound) {
  voice.on = withSound && hasSpeech;
  if (voice.on) {
    // unlock speech on phones: speak something silent inside the tap
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  }
  ui.start.classList.add('gone');
  state.started = true;
  setPlaying(true);
}
$('#btn-sound').addEventListener('click', () => begin(true));
$('#btn-mute').addEventListener('click', () => begin(false));
ui.pause.addEventListener('click', () => setPlaying(!state.playing));
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && state.started) {
    e.preventDefault();
    setPlaying(!state.playing);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.started) setPlaying(false);
});
$('#btn-replay').addEventListener('click', () => {
  if (hasSpeech) speechSynthesis.cancel();
  state.t = 0;
  state.beat = -1;
  state.ended = false;
  if (THANKS) $('#btn-skip').hidden = false;
  rebuild(0, T0);
  ui.end.classList.remove('show');
  ui.end.hidden = true;
  setPlaying(true);
});
let idle = null;
function wake() {
  document.body.classList.remove('idle');
  clearTimeout(idle);
  idle = setTimeout(() => document.body.classList.add('idle'), 2800);
}
['mousemove', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
wake();

$('#loading').remove();
window.__story = {
  get duration() {
    return sched[beats.length - 1] + beats[beats.length - 1].dur;
  },
  beats: () => beats.map((b, i) => ({ i, k: b.k, isl: b.isl, shot: b.shot, start: +sched[i].toFixed(1), dur: +b.dur.toFixed(1), en: b.say.en })),
  seek(t) {
    rebuild(0, T0);
    let i = 0;
    while (i < beats.length - 1 && sched[i + 1] <= t) i++;
    state.beat = i > 0 ? i - 1 : -1;
    startBeat(i);
    glide = 0;
    state.t = t;
    for (let k = 0; k < 8; k++) update(0.05);
    renderer.render(scene, camera);
    return { t, beat: i };
  }
};
if (STILL) {
  ui.start.classList.add('gone');
  update(0.016);
  renderer.render(scene, camera);
} else {
  requestAnimationFrame((n) => {
    last = n;
    frame(n);
  });
}
