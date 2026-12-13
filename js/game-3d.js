/**
 * Minh & Thy — Saigon Sunset 3D: Race to GEM Center!
 * Built with Three.js (WebGL) — 60fps desktop & mobile touch/swipe 3D runner.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { installGameStyle, isCozy, makeChibi } from './engine-3d.js?v=12';

const $ = (sel) => document.querySelector(sel);

// ----------------------------------------------------------------------------
// CONSTANTS & GAME STATE
// ----------------------------------------------------------------------------
const LANES = [-2.7, 0, 2.7];
const ROUND_DURATION = 20; // seconds to GEM Center finish arch
const BASE_SPEED = 24;
const MAX_SPEED = 38;

const state = {
  phase: 'ready', // 'ready' | 'playing' | 'finished'
  lane: 1,
  scooterX: 0,
  scooterY: 0,
  velY: 0,
  isJumping: false,
  elapsed: 0,
  speed: BASE_SPEED,
  score: 0,
  rings: 0,
  bobas: 0,
  bumps: 0,
  combo: 1,
  streak: 0,
  shakeTime: 0,
  invulnTime: 0,
  spawnTimer: 0,
  archSpawned: false,
  finishArch: null
};

// ----------------------------------------------------------------------------
// SYNTH SOUND EFFECTS (Web Audio API)
// ----------------------------------------------------------------------------
let audioCtx = null;
function initAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function tone(freq, dur = 0.12, type = 'triangle', vol = 0.12, delay = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g);
  g.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

const sfx = {
  lane() { tone(360, 0.06, 'sine', 0.08); },
  jump() {
    tone(280, 0.09, 'triangle', 0.1, 0);
    tone(520, 0.12, 'triangle', 0.09, 0.04);
  },
  ring() {
    tone(784, 0.1, 'triangle', 0.13, 0);
    tone(1046, 0.16, 'triangle', 0.13, 0.06);
  },
  boba() {
    tone(587, 0.09, 'sine', 0.11, 0);
    tone(740, 0.11, 'sine', 0.1, 0.05);
  },
  bump() {
    tone(130, 0.2, 'sawtooth', 0.11, 0);
    tone(95, 0.24, 'square', 0.09, 0.07);
  },
  finish() {
    tone(523, 0.12, 'triangle', 0.14, 0);
    tone(659, 0.12, 'triangle', 0.14, 0.09);
    tone(784, 0.14, 'triangle', 0.14, 0.18);
    tone(1046, 0.34, 'triangle', 0.16, 0.27);
  }
};

// ----------------------------------------------------------------------------
// SCENE, CAMERA & RENDERER SETUP
// ----------------------------------------------------------------------------
const container = $('#viewport');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2b57c);
scene.fog = new THREE.FogExp2(0xf2b57c, 0.0115);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 260);
camera.position.set(0, 4.4, 7.6);
camera.lookAt(0, 1.5, -14);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);
installGameStyle(scene, renderer, container);

// Warm golden-hour lighting
const hemiLight = new THREE.HemisphereLight(0xffe9c7, 0x1b4d32, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffd28e, 1.65);
sunLight.position.set(16, 26, -34);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 110;
sunLight.shadow.camera.left = -22;
sunLight.shadow.camera.right = 22;
sunLight.shadow.camera.top = 22;
sunLight.shadow.camera.bottom = -22;
scene.add(sunLight);

// ----------------------------------------------------------------------------
// PROCEDURAL SAIGON SUNSET SKY & DISTANT SKYLINE
// ----------------------------------------------------------------------------
function buildSkyAndSkyline() {
  // Gradient sky dome
  const skyGeo = new THREE.SphereGeometry(195, 24, 16);
  const pos = skyGeo.attributes.position;
  const colors = [];
  const cTop = new THREE.Color(0x183446);
  const cMid = new THREE.Color(0xd96b6b);
  const cLow = new THREE.Color(0xf7c580);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 195;
    if (y > 0.22) {
      tmp.copy(cMid).lerp(cTop, Math.min(1, (y - 0.22) / 0.55));
    } else {
      tmp.copy(cLow).lerp(cMid, Math.max(0, y / 0.22));
    }
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Glowing golden sunset disk
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(18, 36),
    new THREE.MeshBasicMaterial({ color: 0xffe9a6, fog: false })
  );
  sunDisc.position.set(0, 22, -165);
  scene.add(sunDisc);

  // Stylized Saigon skyline silhouettes (Bitexco-style tower + Landmark 81 spire!)
  const skylineGroup = new THREE.Group();
  const bldgMat = new THREE.MeshStandardMaterial({
    color: 0x263f3d,
    roughness: 0.9,
    emissive: 0x162421,
    emissiveIntensity: 0.4
  });

  const buildings = [
    [-55, 24, 10, 10],
    [-40, 32, 9, 9],
    [-25, 22, 8, 8],
    [-14, 38, 7, 7], // Bitexco-inspired tower
    [18, 28, 9, 9],
    [32, 54, 8, 8],  // Landmark 81-inspired spire
    [48, 26, 10, 10],
    [64, 20, 9, 9]
  ];
  buildings.forEach(([x, h, w, d]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bldgMat);
    m.position.set(x, h / 2 - 2, -145);
    skylineGroup.add(m);
  });

  // Helipad disk on Bitexco silhouette
  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 0.8, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0b354, emissive: 0x7c5c19 })
  );
  helipad.position.set(-10.5, 27, -145);
  skylineGroup.add(helipad);

  // Spire tip on Landmark 81
  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14, 6), bldgMat);
  spire.position.set(32, 59, -145);
  skylineGroup.add(spire);

  scene.add(skylineGroup);
}
buildSkyAndSkyline();

// ----------------------------------------------------------------------------
// ROAD, CURBS, SCROLLING DASHES, PALM TREES & FESTIVE LANTERNS
// ----------------------------------------------------------------------------
const roadGroup = new THREE.Group();
scene.add(roadGroup);

// Wide warm ground plane
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(300, 300),
  new THREE.MeshStandardMaterial({ color: 0x2a5738, roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.05, -70);
ground.receiveShadow = true;
roadGroup.add(ground);

// Asphalt boulevard
const roadWidth = 9.4;
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(roadWidth, 240),
  new THREE.MeshStandardMaterial({ color: 0x2d3432, roughness: 0.85 })
);
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0, -90);
road.receiveShadow = true;
roadGroup.add(road);

// Forest-green & cream curbs
const curbMat = new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.7 });
[-roadWidth / 2 - 0.5, roadWidth / 2 + 0.5].forEach((x) => {
  const curb = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.28, 240), curbMat);
  curb.position.set(x, 0.14, -90);
  curb.receiveShadow = true;
  roadGroup.add(curb);
});

// Scrolling lane dashes
const dashes = [];
const dashGeo = new THREE.PlaneGeometry(0.16, 2.2);
const dashMat = new THREE.MeshBasicMaterial({ color: 0xfcf8f5 });
for (let z = 12; z > -160; z -= 6.5) {
  [-1.35, 1.35].forEach((x) => {
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.02, z);
    roadGroup.add(dash);
    dashes.push(dash);
  });
}

// Scrolling roadside Saigon props (palm trees + glowing lanterns)
const roadsideProps = [];
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e4f37, roughness: 0.9 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x1a6b3c, roughness: 0.75 });
const poleMat = new THREE.MeshStandardMaterial({ color: 0x0a3d1f, metalness: 0.3, roughness: 0.5 });
const lanternRedMat = new THREE.MeshStandardMaterial({
  color: 0xe64a3b,
  emissive: 0xc92a1e,
  emissiveIntensity: 0.85
});
const lanternGoldMat = new THREE.MeshStandardMaterial({
  color: 0xf4c762,
  emissive: 0xd99b26,
  emissiveIntensity: 0.85
});

function createPalmTree() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 4.4, 7), trunkMat);
  trunk.position.y = 2.2;
  trunk.castShadow = true;
  g.add(trunk);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.3, 4), leafMat);
    frond.position.set(Math.cos(angle) * 0.85, 4.4, Math.sin(angle) * 0.85);
    frond.rotation.z = -Math.cos(angle) * 1.1;
    frond.rotation.x = Math.sin(angle) * 1.1;
    g.add(frond);
  }
  return g;
}

function createLanternPost(sideSign, isGold) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6), poleMat);
  pole.position.y = 2.1;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), poleMat);
  arm.position.set(-sideSign * 0.5, 4.05, 0);
  g.add(arm);

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 10, 8),
    isGold ? lanternGoldMat : lanternRedMat
  );
  lantern.scale.set(0.85, 1.15, 0.85);
  lantern.position.set(-sideSign * 0.95, 3.62, 0);
  g.add(lantern);
  return g;
}

for (let z = 10; z > -165; z -= 14) {
  [-1, 1].forEach((side, idx) => {
    const palm = createPalmTree();
    palm.position.set(side * 7.6, 0, z - (idx * 3));
    scene.add(palm);
    roadsideProps.push(palm);

    const post = createLanternPost(side, Math.abs(z) % 28 === 0);
    post.position.set(side * 5.4, 0, z - 6);
    scene.add(post);
    roadsideProps.push(post);
  });
}

// ----------------------------------------------------------------------------
// 3D HERO SCOOTER: MINH & THY ON A WEDDING VESPA!
// ----------------------------------------------------------------------------
const scooter = new THREE.Group();
scene.add(scooter);

const vespaGreen = new THREE.MeshStandardMaterial({ color: 0x168049, roughness: 0.3, metalness: 0.25 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe6e8e6, metalness: 0.8, roughness: 0.2 });
const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.9 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.7 });
const suitMat = new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.65 });
const dressMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.55 });
const hairMat = new THREE.MeshStandardMaterial({ color: 0x1f1916, roughness: 0.85 });

// Wheels
const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14);
wheelGeo.rotateZ(Math.PI / 2);
const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
frontWheel.position.set(0, 0.36, -0.78);
frontWheel.castShadow = true;
scooter.add(frontWheel);

const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
rearWheel.position.set(0, 0.36, 0.78);
rearWheel.castShadow = true;
scooter.add(rearWheel);

// Scooter chassis & front leg shield
const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.55, 1.7), vespaGreen);
bodyMesh.position.set(0, 0.66, 0.1);
bodyMesh.castShadow = true;
scooter.add(bodyMesh);

const shield = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.95, 0.22), vespaGreen);
shield.position.set(0, 0.95, -0.68);
shield.rotation.x = 0.22;
shield.castShadow = true;
scooter.add(shield);

// Warm headlight
const headlight = new THREE.Mesh(
  new THREE.SphereGeometry(0.16, 12, 10),
  new THREE.MeshStandardMaterial({ color: 0xfff8d6, emissive: 0xffe49e, emissiveIntensity: 1.4 })
);
headlight.position.set(0, 1.32, -0.78);
scooter.add(headlight);

// Handlebars
const bars = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.96, 8), chromeMat);
bars.rotation.z = Math.PI / 2;
bars.position.set(0, 1.42, -0.58);
scooter.add(bars);

// Seat
const seat = new THREE.Mesh(
  new THREE.BoxGeometry(0.62, 0.18, 1.1),
  new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 })
);
seat.position.set(0, 1.0, 0.24);
scooter.add(seat);

// Groom (Minh) driving in front
const minhTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.66, 10), suitMat);
minhTorso.position.set(0, 1.36, -0.05);
minhTorso.castShadow = true;
scooter.add(minhTorso);

const minhHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), skinMat);
minhHead.position.set(0, 1.85, -0.08);
scooter.add(minhHead);

const minhHelmet = new THREE.Mesh(
  new THREE.SphereGeometry(0.23, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
  new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.35 })
);
minhHelmet.position.set(0, 1.87, -0.08);
scooter.add(minhHelmet);

// Bride (Thy) riding behind with fluttering bridal veil!
const thyTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.64, 10), dressMat);
thyTorso.position.set(0, 1.38, 0.45);
thyTorso.castShadow = true;
scooter.add(thyTorso);

const thyHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
thyHead.position.set(0, 1.85, 0.44);
scooter.add(thyHead);

const thyHair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
thyHair.position.set(0, 1.87, 0.46);
scooter.add(thyHair);

// Animated bridal veil ribbon trailing behind
const veil = new THREE.Mesh(
  new THREE.PlaneGeometry(0.42, 0.95, 4, 6),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide
  })
);
veil.position.set(0, 1.82, 0.96);
veil.rotation.x = Math.PI * 0.42;
scooter.add(veil);

// Storybook style: chibi Minh drives, chibi Thy rides behind and looks back at you
if (isCozy()) {
  [minhTorso, minhHead, minhHelmet, thyTorso, thyHead, thyHair].forEach((m) => scooter.remove(m));
  const chibiMinh = makeChibi({ who: 'minh' });
  chibiMinh.rotation.y = Math.PI - 0.5; // glancing back over his shoulder
  chibiMinh.scale.setScalar(0.8);
  chibiMinh.position.set(0.2, 0.72, -0.1);
  scooter.add(chibiMinh);
  const chibiThy = makeChibi({ who: 'thy' });
  chibiThy.rotation.y = 0.55; // turned toward you, waving
  chibiThy.scale.setScalar(0.78);
  chibiThy.position.set(-0.22, 0.68, 0.48);
  scooter.add(chibiThy);
  veil.visible = false;
}

// ----------------------------------------------------------------------------
// 3D COLLECTIBLES, OBSTACLES, GEM CENTER ARCH & PARTICLES
// ----------------------------------------------------------------------------
const activeObjects = [];
const particles = [];

const goldMat = new THREE.MeshStandardMaterial({
  color: 0xf4c44e,
  metalness: 0.85,
  roughness: 0.18,
  emissive: 0x5c3d08,
  emissiveIntensity: 0.25
});
const diamondMat = new THREE.MeshStandardMaterial({
  color: 0xe6f8ff,
  emissive: 0x8ad8ff,
  emissiveIntensity: 0.6,
  roughness: 0.1
});
const coneOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf25c19, roughness: 0.6 });
const carColors = [0xffffff, 0x2d9c64, 0xd84c4c, 0x3b6ea5];

function makeRingMesh() {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.1, 10, 22), goldMat);
  g.add(band);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), diamondMat);
  gem.position.y = 0.52;
  g.add(gem);
  g.position.y = 1.1;
  return g;
}

function makeBobaMesh() {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.65, 12),
    new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.4 })
  );
  cup.position.y = 0.35;
  g.add(cup);
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xfcf8f5, transparent: true, opacity: 0.85 })
  );
  lid.position.y = 0.66;
  g.add(lid);
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.45, 6),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f })
  );
  straw.position.set(0.04, 0.88, 0);
  straw.rotation.z = -0.18;
  g.add(straw);
  g.position.y = 0.6;
  return g;
}

function makeConeMesh() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.9), coneOrangeMat);
  base.position.y = 0.06;
  g.add(base);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 10), coneOrangeMat);
  cone.position.y = 0.54;
  cone.castShadow = true;
  g.add(cone);
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 0.2, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  stripe.position.y = 0.58;
  g.add(stripe);
  return g;
}

function makeCarMesh() {
  const g = new THREE.Group();
  const col = carColors[Math.floor(Math.random() * carColors.length)];
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.72, 3.1),
    new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.2 })
  );
  body.position.y = 0.58;
  body.castShadow = true;
  g.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.58, 1.65),
    new THREE.MeshStandardMaterial({ color: 0x203239, roughness: 0.2 })
  );
  cabin.position.set(0, 1.18, 0.1);
  cabin.castShadow = true;
  g.add(cabin);

  // Red taillights facing the player
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
  [-0.58, 0.58].forEach((x) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), tailMat);
    tl.position.set(x, 0.66, 1.56);
    g.add(tl);
  });
  return g;
}

function makeGemFinishArch() {
  const g = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.4 });
  [-5.2, 5.2].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 7.2, 0.95), pillarMat);
    pillar.position.set(x, 3.6, 0);
    g.add(pillar);
  });

  // Banner beam
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 1.85, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.5 })
  );
  beam.position.set(0, 6.4, 0);
  g.add(beam);

  // Canvas texture reading "GEM CENTER · MINH & THY"
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const cx = c.getContext('2d');
  cx.fillStyle = '#0a3d1f';
  cx.fillRect(0, 0, 512, 96);
  cx.strokeStyle = '#e0b354';
  cx.lineWidth = 6;
  cx.strokeRect(6, 6, 500, 84);
  cx.fillStyle = '#fcf8f5';
  cx.font = 'bold 34px Georgia, serif';
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  cx.fillText('★ GEM CENTER · MINH & THY ★', 256, 48);

  const tex = new THREE.CanvasTexture(c);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(10.8, 1.65),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  sign.position.set(0, 6.4, 0.42);
  g.add(sign);

  // Checkered finish strip on road
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 1.3),
    new THREE.MeshBasicMaterial({ color: 0xe0b354 })
  );
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(0, 0.03, 0);
  g.add(strip);

  return g;
}

function spawnParticles(pos, colorHex, count = 14) {
  const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos);
    scene.add(m);
    particles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 9,
      vy: 3 + Math.random() * 6,
      vz: (Math.random() - 0.5) * 9,
      life: 0.65
    });
  }
}

function spawnWave() {
  const laneOrder = [0, 1, 2].sort(() => Math.random() - 0.5);
  const z = -112;

  // Spawn 1 obstacle (cone or car) and 1 collectible (ring or boba) in another lane
  const obsLane = laneOrder[0];
  const isCar = Math.random() < 0.48;
  const obsMesh = isCar ? makeCarMesh() : makeConeMesh();
  obsMesh.position.set(LANES[obsLane], 0, z);
  scene.add(obsMesh);
  activeObjects.push({
    type: isCar ? 'car' : 'cone',
    lane: obsLane,
    mesh: obsMesh,
    jumpable: !isCar,
    halfZ: isCar ? 1.85 : 0.75,
    hit: false
  });

  // Always leave at least 1 clear lane, place collectible in laneOrder[1]
  const colLane = laneOrder[1];
  const isRing = Math.random() < 0.52;
  const colMesh = isRing ? makeRingMesh() : makeBobaMesh();
  colMesh.position.x = LANES[colLane];
  colMesh.position.z = z - (Math.random() * 4);
  scene.add(colMesh);
  activeObjects.push({
    type: isRing ? 'ring' : 'boba',
    lane: colLane,
    mesh: colMesh,
    halfZ: 1.0,
    hit: false
  });
}

// ----------------------------------------------------------------------------
// UI HELPERS & CONTROLS
// ----------------------------------------------------------------------------
let toastTimer = null;
function showBanner(text) {
  const el = $('#float-banner');
  el.textContent = text;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 750);
}

function updateHud() {
  $('#hud-score').textContent = state.score.toLocaleString();
  $('#hud-rings').textContent = state.rings;
  $('#hud-combo').textContent = `${state.combo}x`;
  $('#hud-time').textContent = `${Math.max(0, Math.ceil(ROUND_DURATION - state.elapsed))}s`;
  $('#route-fill').style.width = `${Math.min(100, (state.elapsed / ROUND_DURATION) * 100)}%`;
}

function moveLane(dir) {
  if (state.phase !== 'playing') return;
  const next = Math.max(0, Math.min(2, state.lane + dir));
  if (next !== state.lane) {
    state.lane = next;
    sfx.lane();
  }
}

function triggerJump() {
  if (state.phase !== 'playing' || state.isJumping) return;
  state.isJumping = true;
  state.velY = 11.4;
  sfx.jump();
}

function clearDynamicObjects() {
  activeObjects.forEach((o) => scene.remove(o.mesh));
  activeObjects.length = 0;
  particles.forEach((p) => scene.remove(p.mesh));
  particles.length = 0;
  if (state.finishArch) {
    scene.remove(state.finishArch);
    state.finishArch = null;
  }
}

function startGame() {
  initAudio();
  clearDynamicObjects();
  Object.assign(state, {
    phase: 'playing',
    lane: 1,
    scooterX: 0,
    scooterY: 0,
    velY: 0,
    isJumping: false,
    elapsed: 0,
    speed: BASE_SPEED,
    score: 0,
    rings: 0,
    bobas: 0,
    bumps: 0,
    combo: 1,
    streak: 0,
    shakeTime: 0,
    invulnTime: 0,
    spawnTimer: 0.3,
    archSpawned: false
  });
  scooter.position.set(0, 0, 0);
  scooter.rotation.set(0, 0, 0);

  $('#overlay-end').hidden = true;
  $('#touch-controls').hidden = false;
  $('#route-bar').hidden = false;
  updateHud();
  showBanner('GO TO GEM CENTER!');
}

async function endGame() {
  state.phase = 'finished';
  sfx.finish();
  spawnParticles(new THREE.Vector3(scooter.position.x, 2.2, 0), 0xf4c44e, 34);

  const bestKey = 'minhThy3DBestScore';
  const prevBest = Number(localStorage.getItem(bestKey) || 0);
  const best = Math.max(prevBest, state.score);
  localStorage.setItem(bestKey, String(best));

  $('#touch-controls').hidden = true;
  $('#end-score').textContent = `${state.score.toLocaleString()} pts`;
  $('#end-stats').innerHTML = `
    <span>💍 ${state.rings} Rings</span>
    <span>🧋 ${state.bobas} Boba</span>
    <span>🚧 ${state.bumps} Bumps</span>
  `;
  $('#end-best').textContent = best.toLocaleString();
  $('#overlay-end').hidden = false;

  // Post to shared Firebase / local high-score board
  if (window.LiveSync) {
    const playerName = localStorage.getItem('minhThyPlayerName') || 'Saigon Racer';
    try {
      const top = await window.LiveSync.submitHighScore('saigon_3d', playerName, state.score);
      const lbEl = $('#end-leaderboard');
      if (lbEl) {
        lbEl.innerHTML = top
          .slice(0, 5)
          .map((row) => `<li><strong>${row.name}</strong> — ${(row.score || 0).toLocaleString()} pts</li>`)
          .join('');
      }
    } catch (_) {
      // ignore
    }
  }
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (state.phase !== 'playing') return;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    e.preventDefault();
    moveLane(-1);
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    e.preventDefault();
    moveLane(1);
  } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.code === 'Space') {
    e.preventDefault();
    triggerJump();
  }
});

// On-screen button controls
$('#btn-left').addEventListener('pointerdown', (e) => { e.preventDefault(); moveLane(-1); });
$('#btn-right').addEventListener('pointerdown', (e) => { e.preventDefault(); moveLane(1); });
$('#btn-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); triggerJump(); });

// Swipe gestures on the 3D viewport
let touchStart = null;
container.addEventListener('pointerdown', (e) => {
  touchStart = { x: e.clientX, y: e.clientY };
});
container.addEventListener('pointerup', (e) => {
  if (!touchStart || state.phase !== 'playing') return;
  const dx = e.clientX - touchStart.x;
  const dy = e.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
  if (Math.abs(dy) > Math.abs(dx) && dy < -26) {
    triggerJump();
  } else if (Math.abs(dx) >= Math.abs(dy)) {
    moveLane(dx < 0 ? -1 : 1);
  }
});

// No instruction screen: a quick 3-2-1 countdown, then straight into the race.
let countdownTimer = null;
function countdownThenStart() {
  clearTimeout(countdownTimer);
  $('#overlay-end').hidden = true;
  const cd = $('#countdown');
  cd.hidden = false;
  let n = 3;
  const step = () => {
    if (n > 0) {
      cd.innerHTML = `<span>${n}</span>`;
      n--;
      countdownTimer = setTimeout(step, 650);
      return;
    }
    cd.hidden = true;
    startGame();
  };
  countdownTimer = setTimeout(step, 250);
}

// Browsers only allow sound after a tap/key press
window.addEventListener('pointerdown', initAudio, { once: true });
window.addEventListener('keydown', initAudio, { once: true });

$('#btn-replay').addEventListener('click', countdownThenStart);
countdownThenStart();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ----------------------------------------------------------------------------
// MAIN 60FPS ANIMATION LOOP
// ----------------------------------------------------------------------------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const timeNow = clock.elapsedTime;

  // Idle / live visual motion
  const worldSpeed = state.phase === 'playing' ? state.speed : 11;

  // Scroll lane dashes & roadside palms/lanterns
  dashes.forEach((d) => {
    d.position.z += worldSpeed * dt;
    if (d.position.z > 14) d.position.z -= 175.5;
  });

  roadsideProps.forEach((p) => {
    p.position.z += worldSpeed * dt;
    if (p.position.z > 16) p.position.z -= 182;
  });

  // Spin wheels & flutter Thy's bridal veil
  frontWheel.rotation.x -= worldSpeed * dt * 0.45;
  rearWheel.rotation.x -= worldSpeed * dt * 0.45;
  veil.rotation.x = Math.PI * 0.4 + Math.sin(timeNow * 14) * 0.14;
  veil.rotation.z = Math.cos(timeNow * 10) * 0.1;

  if (state.phase === 'playing') {
    state.elapsed += dt;
    state.speed = BASE_SPEED + (MAX_SPEED - BASE_SPEED) * Math.min(1, state.elapsed / ROUND_DURATION);

    // Distance points
    state.score += Math.round(dt * 12);

    // Smooth lane movement + motorcycle banking tilt
    const targetX = LANES[state.lane];
    const diffX = targetX - state.scooterX;
    state.scooterX += diffX * Math.min(1, dt * 13);
    scooter.position.x = state.scooterX;
    scooter.rotation.z = THREE.MathUtils.clamp(-diffX * 0.18, -0.32, 0.32);

    // Jump physics
    if (state.isJumping) {
      state.scooterY += state.velY * dt;
      state.velY -= 31 * dt;
      if (state.scooterY <= 0) {
        state.scooterY = 0;
        state.velY = 0;
        state.isJumping = false;
      }
      scooter.position.y = state.scooterY;
      scooter.rotation.x = THREE.MathUtils.clamp(state.velY * 0.025, -0.2, 0.25);
    } else {
      scooter.position.y = Math.sin(timeNow * 18) * 0.03;
      scooter.rotation.x *= 0.85;
    }

    // Invulnerability blink after bump
    if (state.invulnTime > 0) {
      state.invulnTime -= dt;
      scooter.visible = Math.floor(state.invulnTime * 18) % 2 === 0;
    } else {
      scooter.visible = true;
    }

    // Spawn obstacles & collectibles until 2.8s before finish
    if (state.elapsed < ROUND_DURATION - 2.8) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnWave();
        state.spawnTimer = Math.max(0.58, 1.08 - state.elapsed * 0.015);
      }
    } else if (!state.archSpawned) {
      state.archSpawned = true;
      state.finishArch = makeGemFinishArch();
      state.finishArch.position.set(0, 0, -96);
      scene.add(state.finishArch);
      showBanner('GEM CENTER AHEAD!');
    }

    // Advance finish arch
    if (state.finishArch) {
      state.finishArch.position.z += state.speed * dt;
    }

    // Advance objects & check collisions
    for (let i = activeObjects.length - 1; i >= 0; i--) {
      const obj = activeObjects[i];
      obj.mesh.position.z += state.speed * dt;

      if (obj.type === 'ring' || obj.type === 'boba') {
        obj.mesh.rotation.y += dt * 3.2;
      }

      const zClose = Math.abs(obj.mesh.position.z - scooter.position.z) < obj.halfZ + 0.7;
      const xClose = Math.abs(obj.mesh.position.x - scooter.position.x) < 1.05;

      if (!obj.hit && zClose && xClose) {
        if (obj.type === 'ring' || obj.type === 'boba') {
          obj.hit = true;
          scene.remove(obj.mesh);
          state.streak++;
          state.combo = state.streak >= 6 ? 3 : state.streak >= 3 ? 2 : 1;
          const base = obj.type === 'ring' ? 100 : 50;
          const earned = base * state.combo;
          state.score += earned;
          if (obj.type === 'ring') {
            state.rings++;
            sfx.ring();
            spawnParticles(obj.mesh.position, 0xf4c44e, 16);
            showBanner(`+${earned} RING!${state.combo > 1 ? ` (${state.combo}x)` : ''}`);
          } else {
            state.bobas++;
            sfx.boba();
            spawnParticles(obj.mesh.position, 0x52b788, 12);
            showBanner(`+${earned} BOBA!`);
          }
        } else {
          // Obstacle collision (cone can be jumped over if scooterY > 0.85)
          const jumpedOver = obj.jumpable && state.scooterY > 0.85;
          if (!jumpedOver && state.invulnTime <= 0) {
            obj.hit = true;
            state.bumps++;
            state.streak = 0;
            state.combo = 1;
            state.score = Math.max(0, state.score - 80);
            state.shakeTime = 0.35;
            state.invulnTime = 1.1;
            sfx.bump();
            spawnParticles(scooter.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xe05252, 16);
            showBanner('WATCH OUT! -80');
          }
        }
      }

      if (obj.mesh.position.z > 14 || obj.hit && (obj.type === 'ring' || obj.type === 'boba')) {
        scene.remove(obj.mesh);
        activeObjects.splice(i, 1);
      }
    }

    updateHud();

    if (state.elapsed >= ROUND_DURATION) {
      scooter.visible = true;
      endGame();
    }
  } else {
    // Gentle showcase camera sway on Start / Finish screen
    scooter.position.x = Math.sin(timeNow * 0.9) * 1.1;
    scooter.rotation.z = -Math.cos(timeNow * 0.9) * 0.1;
    scooter.position.y = Math.sin(timeNow * 8) * 0.03;
  }

  // Update 3D burst particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.vy -= 18 * dt;
    p.mesh.rotation.x += dt * 6;
    p.mesh.rotation.y += dt * 5;
    p.mesh.scale.setScalar(Math.max(0.01, p.life / 0.65));
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }

  // Dynamic chase camera + subtle bump shake
  const camTargetX = scooter.position.x * 0.45;
  camera.position.x += (camTargetX - camera.position.x) * Math.min(1, dt * 6);
  camera.position.y = 4.35 + scooter.position.y * 0.25;
  if (state.shakeTime > 0) {
    state.shakeTime -= dt;
    camera.position.x += (Math.random() - 0.5) * 0.35;
    camera.position.y += (Math.random() - 0.5) * 0.25;
  }
  camera.lookAt(scooter.position.x * 0.25, 1.65, -14);

  renderer.render(scene, camera);
}

animate();
