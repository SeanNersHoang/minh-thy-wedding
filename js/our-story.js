/**
 * Minh & Thy — Our Story.
 * A watch-only film in the style of the Hà Giang ride: their life together told as
 * small floating-island dioramas above a sea of clouds. The camera drifts slowly
 * around each island, then glides through the clouds to the next one. No cuts.
 *
 * ?captions=off hides the small chapter lines; ?lang=vi for Vietnamese.
 * Debug / tests: ?still=1 stops the clock; window.__story.seek(seconds) renders one frame.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { installPostFX } from './engine-3d.js?v=13';
import { CHAPTERS } from './our-story-chapters.js?v=1';

const $ = (sel) => document.querySelector(sel);
const params = new URLSearchParams(window.location.search);
const STILL = params.get('still') === '1';
const CAPTIONS = params.get('captions') !== 'off';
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

const lerp = (a, b, t) => a + (b - a) * t;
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf4d9bd, 70, 260);
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.3, 3000);

const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8aa0, 1.2);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 140 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const SUN_DIR = new THREE.Vector3(-0.55, 0.62, 0.55).normalize();

// ------------------------------------------------------------------ moods (sky & light per chapter)
const MOODS = {
  morning: { top: 0x7fb0dc, mid: 0xbfdcf0, low: 0xfbe6cc, fog: 0xf3e3cf, sun: 0xfff0d8, sunI: 2.5, hemiI: 1.25, cloud: 0xffffff, night: 0 },
  day: { top: 0x5f9fd8, mid: 0xa8d0ee, low: 0xeaf1f4, fog: 0xe4eef2, sun: 0xfff6e6, sunI: 2.7, hemiI: 1.3, cloud: 0xffffff, night: 0 },
  golden: { top: 0x5f7fbf, mid: 0xf0be92, low: 0xffd9a0, fog: 0xf6d2aa, sun: 0xffd29a, sunI: 2.6, hemiI: 1.2, cloud: 0xfff0e0, night: 0 },
  autumn: { top: 0x6d93c6, mid: 0xf3cb98, low: 0xffe6bc, fog: 0xf5dcb8, sun: 0xffd9a6, sunI: 2.6, hemiI: 1.25, cloud: 0xfff4e6, night: 0 },
  sunset: { top: 0x3a3f7a, mid: 0xe58a86, low: 0xffb877, fog: 0xefb08c, sun: 0xffb070, sunI: 2.3, hemiI: 1.1, cloud: 0xffd8c8, night: 0.1 },
  winter: { top: 0x86aad6, mid: 0xd2e2f2, low: 0xf4efea, fog: 0xe8eef4, sun: 0xffffff, sunI: 2.6, hemiI: 1.35, cloud: 0xffffff, night: 0 },
  night: { top: 0x070b26, mid: 0x18204e, low: 0x3a3068, fog: 0x1c1d44, sun: 0x9fb0ff, sunI: 0.45, hemiI: 0.6, cloud: 0x3a3f6e, night: 1 }
};

// ------------------------------------------------------------------ sky dome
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
scene.add(sky);
const moodNow = {
  top: new THREE.Color(),
  mid: new THREE.Color(),
  low: new THREE.Color(),
  fog: new THREE.Color(),
  sun: new THREE.Color(),
  cloud: new THREE.Color(),
  sunI: 1,
  hemiI: 1,
  night: 0
};
function blendMood(a, b, k) {
  ['top', 'mid', 'low', 'fog', 'sun', 'cloud'].forEach((key) => moodNow[key].set(a[key]).lerp(new THREE.Color(b[key]), k));
  moodNow.sunI = lerp(a.sunI, b.sunI, k);
  moodNow.hemiI = lerp(a.hemiI, b.hemiI, k);
  moodNow.night = lerp(a.night, b.night, k);
}
let lastSkyKey = '';
function paintSky() {
  const key = moodNow.top.getHexString() + moodNow.mid.getHexString() + moodNow.low.getHexString();
  if (key === lastSkyKey) return;
  lastSkyKey = key;
  const ca = skyGeo.attributes.color;
  const tmp = new THREE.Color();
  skyDirs.forEach((v, i) => {
    const y = v.y;
    if (y > 0.3) tmp.copy(moodNow.mid).lerp(moodNow.top, Math.min(1, (y - 0.3) / 0.55));
    else if (y > 0.02) tmp.copy(moodNow.low).lerp(moodNow.mid, (y - 0.02) / 0.28);
    else tmp.copy(moodNow.low).lerp(moodNow.fog, Math.min(1, -y * 4));
    ca.setXYZ(i, tmp.r, tmp.g, tmp.b);
  });
  ca.needsUpdate = true;
}
// stars for the night chapters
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
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6e8, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  m.frustumCulled = false;
  scene.add(m);
  return m;
})();

// ------------------------------------------------------------------ islands along the journey
const islands = [];
const SPACING = 70;
CHAPTERS.forEach((ch, i) => {
  const g = new THREE.Group();
  g.position.set(i * SPACING, Math.sin(i * 0.55) * 5, Math.sin(i * 0.8) * 34);
  scene.add(g);
  const api = ch.build(g, { lang: LANG }) || {};
  islands.push({ ch, g, update: api.update || (() => {}), center: g.position.clone() });
});

// Puffy low-poly cloud sea below and around the islands
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 1, flatShading: true });
{
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const count = MOBILE ? 700 : 1200;
  const clouds = new THREE.InstancedMesh(geo, cloudMat, count);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  let n = 0;
  const span = (CHAPTERS.length - 1) * SPACING;
  while (n < count) {
    // banks of cloud below, a few drifting puffs at island height between them
    // a soft sea of cloud well below the islands, and a few distant puffs off to the sides
    const below = Math.random() < 0.9;
    const x = -80 + Math.random() * (span + 160);
    const side = Math.random() < 0.5 ? -1 : 1;
    const z = Math.sin((x / SPACING) * 0.8) * 34 + (below ? (Math.random() - 0.5) * 170 : side * (45 + Math.random() * 40));
    const y = below ? -22 - Math.random() * 6 : -8 + Math.random() * 10;
    const r = below ? 5 + Math.random() * 9 : 3 + Math.random() * 4;
    p.set(x, y, z);
    q.setFromEuler(new THREE.Euler(Math.random(), Math.random() * 6, Math.random()));
    s.set(r * (1.2 + Math.random() * 0.6), r * (0.55 + Math.random() * 0.25), r);
    clouds.setMatrixAt(n++, m4.compose(p, q, s));
  }
  clouds.receiveShadow = false;
  scene.add(clouds);
}

// ------------------------------------------------------------------ timeline
const INTRO = 6;
const FLIGHT = 4.5;
const timeline = [];
{
  let t = INTRO;
  CHAPTERS.forEach((ch, i) => {
    const stay = ch.stay || 13;
    timeline.push({ i, start: t, end: t + stay });
    t += stay + (i < CHAPTERS.length - 1 ? FLIGHT : 0);
  });
}
const FILM_T = timeline[timeline.length - 1].end;

function viewPose(i, u, out = { pos: new THREE.Vector3(), look: new THREE.Vector3() }) {
  const isl = islands[i];
  const v = Object.assign({ az: 0.35, sweep: 0.55, dist: 15, height: 5.6, lookY: 1.0, push: 0.12 }, isl.ch.view || {});
  const tall = camera.aspect < 0.9;
  const az = v.az + v.sweep * (u - 0.5);
  // phones held upright: a little further back and looking down more, so the island fills the tall frame
  const d = v.dist * (1 - v.push * u) * (tall ? 1.12 : 1);
  const h = v.height * (tall ? 1.75 : 1) + (v.rise || 0) * u;
  out.pos.set(isl.center.x + Math.sin(az) * d, isl.center.y + h, isl.center.z + Math.cos(az) * d);
  out.look.set(isl.center.x + (v.lookX || 0), isl.center.y + v.lookY, isl.center.z + (v.lookZ || 0));
  return out;
}
const poseA = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
const poseB = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
const bez = new THREE.CubicBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());
function cameraAt(t) {
  // intro: high above the clouds, gliding down to the first island
  if (t < INTRO) {
    viewPose(0, 0, poseB);
    const k = ease(Math.min(1, t / INTRO));
    poseA.pos.copy(poseB.pos).add(new THREE.Vector3(-60, 34, 50));
    poseA.look.copy(poseB.look).add(new THREE.Vector3(10, 18, 0));
    camera.position.lerpVectors(poseA.pos, poseB.pos, k);
    camera.lookAt(new THREE.Vector3().lerpVectors(poseA.look, poseB.look, k));
    return { a: 0, b: 0, k: 0 };
  }
  for (let n = 0; n < timeline.length; n++) {
    const s = timeline[n];
    if (t <= s.end || n === timeline.length - 1) {
      if (t >= s.start || n === 0) {
        const u = Math.min(1, Math.max(0, (t - s.start) / (s.end - s.start)));
        viewPose(n, u, poseA);
        if (n === timeline.length - 1 && t > s.end) {
          // finale: rise slowly above the last island, into the stars
          const k = smooth(0, 14, t - s.end);
          poseA.pos.y += k * 10;
          poseA.look.y += k * 7;
        }
        camera.position.copy(poseA.pos);
        camera.lookAt(poseA.look);
        return { a: n, b: n, k: 0 };
      }
      // flying from the previous island to this one
      const prev = timeline[n - 1];
      const k = (t - prev.end) / (s.start - prev.end);
      const e = ease(k);
      viewPose(n - 1, 1, poseA);
      viewPose(n, 0, poseB);
      const lift = 9 + poseA.pos.distanceTo(poseB.pos) * 0.08;
      bez.v0.copy(poseA.pos);
      bez.v1.copy(poseA.pos).lerp(poseB.pos, 0.3).add(new THREE.Vector3(0, lift, 0));
      bez.v2.copy(poseA.pos).lerp(poseB.pos, 0.7).add(new THREE.Vector3(0, lift, 0));
      bez.v3.copy(poseB.pos);
      camera.position.copy(bez.getPoint(e));
      camera.lookAt(new THREE.Vector3().lerpVectors(poseA.look, poseB.look, smooth(0.1, 0.9, k)));
      return { a: n - 1, b: n, k: e };
    }
  }
  return { a: 0, b: 0, k: 0 };
}

// ------------------------------------------------------------------ UI
const ui = { fade: $('#fade'), title: $('#title-card'), cap: $('#caption'), capName: $('#cap-name'), capSub: $('#cap-sub'), end: $('#end-card'), pause: $('#btn-pause') };
$('#title-sub').textContent = tr('Our story, so far', 'Chuyện của chúng mình');
$('#end-sub').textContent = tr('25.12.2026 · GEM Center, Sài Gòn', '25.12.2026 · GEM Center, Sài Gòn');
$('#end-line').textContent = tr('One thing at a time, together.', 'Từng chút một, cùng nhau.');
$('#btn-replay').textContent = tr('Watch again', 'Xem lại');
$('#btn-back').textContent = tr('Back to Arcade', 'Về trang trò chơi');
$('#back-link').textContent = tr('← Arcade', '← Trò chơi');
let capShown = -1;
function updateCaption(t) {
  if (!CAPTIONS) return;
  let show = -1;
  timeline.forEach((s) => {
    if (t >= s.start + 0.4 && t < s.start + 5.4) show = s.i;
  });
  if (show !== capShown) {
    capShown = show;
    if (show >= 0) {
      const ch = CHAPTERS[show];
      ui.capName.textContent = LANG === 'vi' ? ch.title.vi : ch.title.en;
      ui.capSub.textContent = LANG === 'vi' ? ch.sub.vi : ch.sub.en;
      ui.cap.classList.add('show');
    } else ui.cap.classList.remove('show');
  }
}

// ------------------------------------------------------------------ frame
const state = { t: 0, playing: !STILL, ended: false };
const tmpV = new THREE.Vector3();
function update(dt) {
  const t = state.t;
  const at = cameraAt(t);
  // sky & light follow the journey
  const ma = MOODS[CHAPTERS[at.a].mood] || MOODS.day;
  const mb = MOODS[CHAPTERS[at.b].mood] || MOODS.day;
  blendMood(ma, mb, at.k);
  paintSky();
  scene.fog.color.copy(moodNow.fog);
  sun.color.copy(moodNow.sun);
  sun.intensity = moodNow.sunI;
  hemi.intensity = moodNow.hemiI;
  hemi.color.copy(moodNow.mid).lerp(new THREE.Color(0xffffff), 0.6);
  cloudMat.color.copy(moodNow.cloud);
  cloudMat.emissive.copy(moodNow.cloud);
  cloudMat.emissiveIntensity = 0.35 * (1 - moodNow.night * 0.7);
  stars.material.opacity = moodNow.night * 0.95;
  renderer.toneMappingExposure = lerp(1.15, 1.35, moodNow.night);
  sky.position.copy(camera.position);
  stars.position.copy(camera.position);
  // light & shadows centred on the island in view
  const focus = islands[at.k < 0.5 ? at.a : at.b].center;
  sun.position.copy(focus).addScaledVector(SUN_DIR, 60);
  sun.target.position.copy(focus);
  // only islands near the camera are drawn and animated
  islands.forEach((isl, i) => {
    const near = Math.abs(i - (at.a + at.k)) <= 1.2;
    isl.g.visible = near;
    if (near) {
      const s = timeline[i];
      isl.update(t - s.start, dt, t);
    }
  });
  // fades only at the very start and end
  ui.fade.style.opacity = Math.max(0, 1 - t / 2.2).toFixed(3);
  ui.title.classList.toggle('show', t > 1.6 && t < INTRO + 2.5);
  updateCaption(t);
  if (t > FILM_T + 6 && !state.ended) {
    state.ended = true;
    ui.cap.classList.remove('show');
    ui.end.hidden = false;
    requestAnimationFrame(() => ui.end.classList.add('show'));
  }
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  const hfov = 62;
  const vfov = (2 * Math.atan(Math.tan((hfov * Math.PI) / 360) / camera.aspect) * 180) / Math.PI;
  camera.fov = Math.max(38, Math.min(78, camera.aspect >= 1.35 ? 42 : vfov));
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
  state.ended = false;
  capShown = -1;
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
  duration: FILM_T,
  chapters: timeline.map((s) => ({ key: CHAPTERS[s.i].key, start: +s.start.toFixed(1), end: +s.end.toFixed(1) })),
  seek(t) {
    state.t = t;
    // let the chapter animations settle to that moment
    for (let k = 0; k < 8; k++) update(0.05);
    renderer.render(scene, camera);
    return { t };
  }
};
void tmpV;
if (STILL) {
  update(0.016);
  renderer.render(scene, camera);
} else {
  requestAnimationFrame((n) => {
    last = n;
    frame(n);
  });
}
