/**
 * The chapters of "Our Story" — each one a small floating-island diorama.
 * Every chapter: { key, mood, stay, title, sub, view, build(group) -> { update(localT, dt) } }.
 * localT is seconds since the camera arrived (negative while it is still flying in).
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { makeChibi } from './engine-3d.js?v=17';

// ------------------------------------------------------------------ small kit
const M = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, flatShading: true }, extra));
const glowM = (color, k = 1.6) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.5 });
function put(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 12) => new THREE.CylinderGeometry(rt, rb, h, s);
const sph = (r, w = 12, h = 10) => new THREE.SphereGeometry(r, w, h);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const hash = (x, y, z) => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

// Floating island: grass top, a band of earth and a rocky underside
function island(g, r = 9.5, grass = 0x86b85c, opts = {}) {
  put(g, cyl(r, r * 0.98, 0.7, 40), M(grass), 0, -0.35, 0);
  put(g, cyl(r * 0.98, r * 0.9, 1.5, 40), M(opts.dirt || 0x8a6a4a), 0, -1.45, 0);
  const geo = new THREE.ConeGeometry(r * 0.9, r * 1.25, 14, 5).toNonIndexed();
  geo.rotateX(Math.PI);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const k = hash(Math.round(x * 10), Math.round(y * 10), Math.round(z * 10));
    p.setXYZ(i, x * (0.88 + k * 0.24), y, z * (0.88 + k * 0.24));
  }
  geo.computeVertexNormals();
  put(g, geo, M(opts.rock || 0x8d8076), 0, -2.2 - r * 0.62, 0);
  // a few little rocks hanging below
  for (let k = 0; k < 4; k++) {
    const a = k * 1.7 + 0.4;
    put(g, new THREE.DodecahedronGeometry(0.6 + (k % 2) * 0.4, 0), M(opts.rock || 0x8d8076), Math.cos(a) * r * 0.9, -4 - k * 0.7, Math.sin(a) * r * 0.9);
  }
}
function patch(g, x, z, r, color, y = 0.01) {
  const m = put(g, new THREE.CircleGeometry(r, 28), M(color, { flatShading: false }), x, y, z, -Math.PI / 2);
  m.castShadow = false;
  return m;
}
function water(g, x, z, r, color = 0x4fa3c7) {
  return patch(g, x, z, r, color, 0.02);
}
function tree(g, x, z, kind = 'round', s = 1) {
  const t = new THREE.Group();
  t.position.set(x, 0, z);
  t.scale.setScalar(s);
  g.add(t);
  const trunk = M(0x6b4a30);
  if (kind === 'pine' || kind === 'snowpine') {
    put(t, cyl(0.12, 0.16, 0.8, 6), trunk, 0, 0.4, 0);
    [[1.0, 1.2, 1.1], [0.8, 1.0, 1.75], [0.55, 0.8, 2.3]].forEach(([r, h, y]) => {
      put(t, new THREE.ConeGeometry(r, h, 8), M(0x2f6b40), 0, y, 0);
      if (kind === 'snowpine') put(t, new THREE.ConeGeometry(r * 0.55, h * 0.4, 8), M(0xf4f7fa), 0, y + h * 0.32, 0);
    });
  } else if (kind === 'palm') {
    for (let k = 0; k < 5; k++) put(t, cyl(0.09, 0.11, 0.55, 6), M(0x8a6a48), Math.sin(k * 0.25) * 0.25, 0.3 + k * 0.5, 0, 0, 0, -k * 0.06);
    for (let k = 0; k < 6; k++) {
      const leaf = put(t, box(0.25, 0.04, 1.3), M(0x4d9a3c), 0.3, 2.65, 0);
      leaf.geometry.translate(0, 0, 0.6);
      leaf.rotation.set(0.55, (k / 6) * Math.PI * 2, 0, 'YXZ');
    }
  } else if (kind === 'willow') {
    put(t, cyl(0.12, 0.18, 1.4, 6), trunk, 0, 0.7, 0);
    put(t, new THREE.ConeGeometry(1.1, 1.9, 9), M(0x8fbf5a), 0, 1.6, 0);
    put(t, sph(0.8, 8, 6), M(0x8fbf5a), 0, 2.3, 0);
  } else {
    put(t, cyl(0.12, 0.18, 1.2, 6), trunk, 0, 0.6, 0);
    const c = { round: 0x5f9e45, autumn: 0xe08a32, red: 0xc94a2a, pink: 0xf3a6c0, yellow: 0xe8b93a }[kind] || 0x5f9e45;
    put(t, new THREE.IcosahedronGeometry(0.95, 0), M(c), 0, 1.75, 0);
    put(t, new THREE.IcosahedronGeometry(0.6, 0), M(c), 0.45, 1.5, 0.25);
  }
  return t;
}
function house(g, x, z, w, h, d, wall = 0xf0e2c8, roof = 0xb5523b, ry = 0) {
  const hg = new THREE.Group();
  hg.position.set(x, 0, z);
  hg.rotation.y = ry;
  g.add(hg);
  put(hg, box(w, h, d), M(wall), 0, h / 2, 0);
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2 - 0.25, 0);
  shape.lineTo(d / 2 + 0.25, 0);
  shape.lineTo(0, h * 0.55);
  shape.lineTo(-d / 2 - 0.25, 0);
  const rg = new THREE.ExtrudeGeometry(shape, { depth: w + 0.4, bevelEnabled: false });
  rg.translate(0, 0, -(w + 0.4) / 2);
  put(hg, rg, M(roof), 0, h, 0, 0, Math.PI / 2, 0);
  put(hg, box(0.5, 0.8, 0.05), M(0x5a3a26), 0, 0.4, d / 2 + 0.01);
  [-w * 0.28, w * 0.28].forEach((wx) => put(hg, box(0.45, 0.4, 0.05), glowM(0xffd88a, 0.5), wx, h * 0.58, d / 2 + 0.01));
  return hg;
}

// --- people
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
function seat(ch, spread = 0.24) {
  let legMat = null;
  let shoeMat = null;
  const arms = new Set(ch.userData.arms);
  [...ch.children].forEach((o) => {
    if (!o.isMesh || arms.has(o) || o.position.y > 0.36) return;
    if (o.geometry.type === 'SphereGeometry') shoeMat = o.material;
    else legMat = o.material;
    ch.remove(o);
  });
  // guests in dresses have no legs to copy: use skin and dark shoes
  legMat = legMat || M(0xf1c8a4, { flatShading: false });
  shoeMat = shoeMat || M(0x2a2a2a, { flatShading: false });
  [-1, 1].forEach((s) => {
    const hip = new THREE.Vector3(s * 0.1, 0.52, 0.02);
    const knee = new THREE.Vector3(s * spread, 0.56, 0.36);
    const ankle = new THREE.Vector3(s * (spread - 0.02), 0.14, 0.42);
    ch.add(limb(hip, knee, 0.105, 0.095, legMat));
    ch.add(limb(knee, ankle, 0.09, 0.08, legMat));
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), shoeMat);
    shoe.scale.set(1, 0.6, 1.5);
    shoe.position.set(ankle.x, 0.08, ankle.z + 0.07);
    ch.add(shoe);
  });
  ch.userData.seated = true;
}
const S = 0.62; // grown-up scale on the islands
let guestN = 0;
const GUEST_TOPS = [0x3d6b9a, 0xc8553d, 0x6a8a3a, 0x8a4a8a, 0xd8a23a, 0x3a8a8a, 0x9a3a4a, 0x4a4a7a];
function person(g, who, x, z, faceY = 0, opts = {}) {
  let o = { who };
  if (who === 'guest') {
    const k = guestN++;
    o = Object.assign({ who: 'guest', top: GUEST_TOPS[k % GUEST_TOPS.length], dress: k % 2 === 1, longHair: k % 2 === 1 }, opts);
  }
  const ch = makeChibi(o);
  if (opts.seated) seat(ch);
  if (opts.recolor) recolor(ch, opts.recolor);
  ch.scale.setScalar(opts.scale || S);
  ch.position.set(x, opts.y || 0, z);
  ch.rotation.y = faceY;
  ch.userData.baseY = opts.y || 0;
  (opts.extras || []).forEach((fn) => fn(ch));
  addOutlines(ch);
  ch.traverse((m) => {
    if (m.isMesh && m.material !== OUTLINE) m.castShadow = true;
  });
  g.add(ch);
  return ch;
}
function recolor(ch, map) {
  ch.traverse((m) => {
    if (!m.isMesh || !m.material || !m.material.color) return;
    const hex = m.material.color.getHex();
    if (map[hex] !== undefined) {
      m.material = m.material.clone();
      m.material.color.setHex(map[hex]);
    }
  });
}
const face = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function arm(ch, k, rx, out) {
  const a = ch.userData.arms[k];
  a.rotation.x = rx;
  a.rotation.z = a.userData.side * out;
}
function rest(ch) {
  ch.userData.arms.forEach((a) => {
    a.rotation.x = 0;
    a.rotation.z = a.userData.rest;
  });
}
function wave(ch, k, t) {
  rest(ch);
  arm(ch, k, -0.2, 2.5 + Math.sin(t * 9) * 0.35);
}
function cheer(ch, t, ph = 0) {
  arm(ch, 0, -0.15, 2.6 + Math.sin(t * 7 + ph) * 0.2);
  arm(ch, 1, -0.15, 2.6 + Math.sin(t * 7 + ph + 1) * 0.2);
  ch.position.y = ch.userData.baseY + Math.abs(Math.sin(t * 5 + ph)) * 0.18;
}
function clap(ch, t, ph = 0) {
  const c = Math.abs(Math.sin(t * 9 + ph));
  arm(ch, 0, -1.25, -0.05 + c * 0.3);
  arm(ch, 1, -1.25, -0.05 + c * 0.3);
}
function walk(ch, t) {
  const s = Math.sin(t * 9);
  arm(ch, 0, s * 0.6, 0.2);
  arm(ch, 1, -s * 0.6, 0.2);
  ch.position.y = ch.userData.baseY + Math.abs(Math.sin(t * 9)) * 0.06;
}
function bob(ch, t, ph = 0, a = 0.03) {
  ch.position.y = ch.userData.baseY + Math.abs(Math.sin(t * 2 + ph)) * a;
}
// accessories (in chibi units, before scaling)
const hatOn = (color) => (ch) => {
  const h = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.55, 12), M(color, { flatShading: false }));
  h.position.set(0.05, 1.95, 0);
  h.rotation.z = -0.15;
  ch.add(h);
};
const maskOn = (ch) => {
  const m = new THREE.Mesh(box(0.36, 0.17, 0.07), M(0xeef4f8));
  m.position.set(0, 1.16, 0.4);
  ch.add(m);
};
const gradCap = (ch) => {
  const c = new THREE.Group();
  c.position.set(0, 1.68, 0);
  c.add(new THREE.Mesh(cyl(0.3, 0.32, 0.16, 12), M(0x1c1c22)));
  const board = new THREE.Mesh(box(0.72, 0.05, 0.72), M(0x1c1c22));
  board.position.y = 0.1;
  board.rotation.y = Math.PI / 4;
  c.add(board);
  const tassel = new THREE.Mesh(box(0.04, 0.25, 0.04), M(0xe8b93a));
  tassel.position.set(0.3, -0.02, 0.1);
  c.add(tassel);
  ch.add(c);
  ch.userData.cap = c;
};
const umbrella = (color) => (ch) => {
  const u = new THREE.Group();
  u.position.set(0.25, 1.4, 0.15);
  u.add(new THREE.Mesh(cyl(0.025, 0.025, 1.3, 6), M(0x333333)));
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.4, 10), M(color));
  c.position.y = 0.75;
  u.add(c);
  ch.add(u);
};
const bib = (ch) => {
  const b = new THREE.Mesh(box(0.3, 0.22, 0.04), M(0xffffff));
  b.position.set(0, 0.85, 0.33);
  ch.add(b);
};

// --- little effects
function heartTexture(color = '#f0507a') {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = color;
  x.beginPath();
  x.moveTo(32, 56);
  x.bezierCurveTo(4, 36, 4, 12, 20, 10);
  x.bezierCurveTo(28, 9, 32, 16, 32, 20);
  x.bezierCurveTo(32, 16, 36, 9, 44, 10);
  x.bezierCurveTo(60, 12, 60, 36, 32, 56);
  x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const HEART_TEX = heartTexture();
function hearts(g, x, y, z, n = 6, spread = 1.2) {
  const list = [];
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: HEART_TEX, transparent: true, depthWrite: false }));
    s.userData = { ph: k / n, dx: (Math.random() - 0.5) * spread, dz: (Math.random() - 0.5) * spread };
    g.add(s);
    list.push(s);
  }
  return (t, on = 1) => {
    list.forEach((s) => {
      const p = (t * 0.35 + s.userData.ph) % 1;
      s.position.set(x + s.userData.dx + Math.sin(p * 9 + s.userData.ph * 6) * 0.15, y + p * 2.2, z + s.userData.dz);
      const sc = 0.35 * on * (0.6 + p * 0.5);
      s.scale.set(sc, sc, 1);
      s.material.opacity = on * Math.min(1, (1 - p) * 2.5) * Math.min(1, p * 6);
    });
  };
}
function softTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const SOFT = softTex();
function puffs(g, x, y, z, color = 0xffffff, n = 6, rise = 1.6, size = 0.5) {
  const list = [];
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color, transparent: true, depthWrite: false }));
    s.userData.ph = k / n;
    g.add(s);
    list.push(s);
  }
  return (t) =>
    list.forEach((s) => {
      const p = (t * 0.4 + s.userData.ph) % 1;
      s.position.set(x + Math.sin(p * 6 + s.userData.ph * 9) * 0.15, y + p * rise, z);
      const sc = size * (0.5 + p);
      s.scale.set(sc, sc, 1);
      s.material.opacity = 0.7 * (1 - p);
    });
}
// Fireworks: bursts of glowing points that fall and fade
function fireworks(g, spots, colors) {
  const N = 70;
  const items = spots.map((spot, k) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const mat = new THREE.PointsMaterial({ color: colors[k % colors.length], size: 0.32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    g.add(pts);
    const dirs = [];
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      dirs.push(new THREE.Vector3(Math.cos(a) * r, u, Math.sin(a) * r).multiplyScalar(2.2 + Math.random() * 0.6));
    }
    return { pts, dirs, spot, ph: k * 0.45 };
  });
  return (t) =>
    items.forEach((f) => {
      const T = 1.9;
      const tau = (((t + f.ph) % T) + T) % T;
      const pa = f.pts.geometry.attributes.position;
      f.dirs.forEach((d, i) => {
        pa.setXYZ(i, f.spot.x + d.x * tau, f.spot.y + d.y * tau - 1.2 * tau * tau, f.spot.z + d.z * tau);
      });
      pa.needsUpdate = true;
      f.pts.material.opacity = Math.max(0, 1 - tau / T) * 1.2;
    });
}
function stringLights(g, a, b, n = 10, sag = 0.5, color = 0xffd88a) {
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const f = k / 16;
    pts.push(new THREE.Vector3().lerpVectors(a, b, f).add(new THREE.Vector3(0, -sag * Math.sin(f * Math.PI), 0)));
  }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3a2a20 })));
  const bulbM = glowM(color, 2.2);
  for (let k = 1; k < n; k++) {
    const f = k / n;
    const p = new THREE.Vector3().lerpVectors(a, b, f).add(new THREE.Vector3(0, -sag * Math.sin(f * Math.PI) - 0.08, 0));
    const bulb = new THREE.Mesh(sph(0.07, 6, 5), bulbM);
    bulb.position.copy(p);
    g.add(bulb);
  }
}
function pole(g, x, z, h = 3, color = 0x6b4a30) {
  put(g, cyl(0.06, 0.08, h, 6), M(color), x, h / 2, z);
  return new THREE.Vector3(x, h, z);
}
function table(g, x, z, w = 1.6, d = 0.9, cloth = 0xf6efe2) {
  put(g, box(w, 0.06, d), M(cloth), x, 0.62, z);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(g, box(0.06, 0.6, 0.06), M(0x6b4a30), x + a * (w / 2 - 0.1), 0.3, z + b * (d / 2 - 0.1)));
}
function chair(g, x, z, ry = 0) {
  const c = new THREE.Group();
  c.position.set(x, 0, z);
  c.rotation.y = ry;
  g.add(c);
  put(c, box(0.4, 0.05, 0.4), M(0x8a5a36), 0, 0.33, 0);
  put(c, box(0.4, 0.45, 0.05), M(0x8a5a36), 0, 0.55, -0.18);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(c, box(0.04, 0.33, 0.04), M(0x6b4a30), a * 0.17, 0.16, b * 0.17));
}
// the little red motorbike from the Hà Giang film, simplified
function motorbike(g) {
  const b = new THREE.Group();
  g.add(b);
  const red = M(0xb3271f, { flatShading: false, roughness: 0.35 });
  const dark = M(0x222222);
  [0.42, -0.42].forEach((z) => {
    const w = put(b, new THREE.TorusGeometry(0.17, 0.05, 8, 16), dark, 0, 0.2, z, 0, Math.PI / 2, 0);
    w.userData.wheel = true;
  });
  put(b, box(0.18, 0.18, 0.7), red, 0, 0.45, 0);
  put(b, box(0.2, 0.06, 0.55), dark, 0, 0.56, -0.12);
  put(b, cyl(0.015, 0.015, 0.44, 6), M(0xcccccc), 0, 0.66, 0.32, 0, 0, Math.PI / 2);
  put(b, new THREE.CircleGeometry(0.06, 10), glowM(0xfff2c8, 2), 0, 0.55, 0.42);
  put(b, box(0.24, 0.2, 0.2), M(0xd9822b), 0, 0.66, -0.42);
  return b;
}

// ------------------------------------------------------------------ the chapters
export const CHAPTERS = [
  // 1 ---------------------------------------------------------------------------
  {
    key: 'vietnam',
    shots: { wide: { az: 0.15, dist: 15, h: 5.6, look: [0, 1, 0] }, hanoi: { az: 0.5, dist: 7.5, h: 2.8, look: [-2.8, 1.1, 0.2] }, saigon: { az: -0.35, dist: 7.5, h: 2.6, look: [4.2, 1.2, 0.4] } },
    mood: 'morning',
    title: { en: 'Hà Nội 1996 · Sài Gòn 1997', vi: 'Hà Nội 1996 · Sài Gòn 1997' },
    sub: { en: 'Minh is born in Hà Nội, Thy in Sài Gòn', vi: 'Minh sinh ra ở Hà Nội, Thy ở Sài Gòn' },
    view: { az: 0.15, sweep: 0.5 },
    build(g) {
      island(g, 9.5, 0x8cc063);
      // Hà Nội: Hoàn Kiếm lake, Turtle Tower, the red Thê Húc bridge, willows
      water(g, -3.6, -0.6, 3.4);
      const isle = new THREE.Group();
      isle.position.set(-3.2, 0, -1.4);
      g.add(isle);
      patch(isle, 0, 0, 0.7, 0x7bb35a, 0.04);
      put(isle, box(0.7, 0.55, 0.7), M(0xe9dcc0), 0, 0.3, 0);
      put(isle, box(0.55, 0.45, 0.55), M(0xe9dcc0), 0, 0.78, 0);
      put(isle, box(0.38, 0.35, 0.38), M(0xe9dcc0), 0, 1.15, 0);
      put(isle, new THREE.ConeGeometry(0.36, 0.3, 4), M(0x6a6a6a), 0, 1.47, 0, 0, Math.PI / 4, 0);
      const bridge = put(g, new THREE.TorusGeometry(1.4, 0.09, 6, 18, Math.PI), M(0xc8302a), -5.1, 0, 1.4, 0, 0.9, 0);
      void bridge;
      for (let k = 0; k <= 8; k++) {
        const a = (k / 8) * Math.PI;
        put(g, box(0.5, 0.05, 0.22), M(0xc8302a), -5.1 + Math.cos(a) * 1.4 * Math.cos(0.9), Math.sin(a) * 1.4, 1.4 - Math.cos(a) * 1.4 * Math.sin(0.9), 0, 0.9, 0);
      }
      tree(g, -6.8, -2.6, 'willow', 0.9);
      tree(g, -0.6, -3.6, 'willow', 0.8);
      tree(g, -6.4, 3.2, 'round', 0.8);
      // little Minh flying a kite by the lake
      const minh = person(g, 'minh', -1.6, 1.0, 0.6, { scale: 0.4 });
      const kite = put(g, new THREE.OctahedronGeometry(0.45, 0), M(0xe8b93a), -0.4, 4.2, -1.2);
      kite.scale.set(1, 1.3, 0.15);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x5a4a3a }));
      g.add(line);
      // Sài Gòn: Bến Thành market and its clock tower, palms, scooters
      const ben = new THREE.Group();
      ben.position.set(4.2, 0, -1.6);
      g.add(ben);
      put(ben, box(4.2, 1.1, 2.2), M(0xf2d27a), 0, 0.55, 0);
      put(ben, box(1.1, 2.6, 1.1), M(0xf2d27a), 0, 1.3, 0.6);
      put(ben, new THREE.ConeGeometry(0.85, 0.6, 4), M(0xb5523b), 0, 2.9, 0.6, 0, Math.PI / 4, 0);
      put(ben, new THREE.CircleGeometry(0.32, 20), M(0xffffff), 0, 2.1, 1.16);
      put(ben, box(0.04, 0.22, 0.02), M(0x222222), 0, 2.15, 1.18);
      put(ben, box(4.4, 0.15, 2.4), M(0xb5523b), 0, 1.15, 0);
      [[6.6, 1.2], [2.0, 2.6], [7.0, -2.6], [1.6, -3.2]].forEach(([x, z]) => tree(g, x, z, 'palm', 0.9));
      const thy = person(g, 'thy', 4.4, 2.2, -0.3, { scale: 0.38 });
      // a tiny scooter going round the market
      const scoot = motorbike(g);
      scoot.scale.setScalar(0.9);
      return {
        update(t) {
          const kp = new THREE.Vector3(-0.4 + Math.sin(t * 0.7) * 0.6, 4.2 + Math.sin(t * 1.3) * 0.3, -1.2 + Math.cos(t * 0.5) * 0.4);
          kite.position.copy(kp);
          kite.rotation.z = Math.sin(t * 1.7) * 0.3;
          const hand = new THREE.Vector3(-1.6 + 0.2, 0.75, 1.0 + 0.1);
          line.geometry.setFromPoints([hand, kp]);
          arm(minh, 0, -0.4, 2.2);
          bob(minh, t, 0, 0.05);
          wave(thy, 1, t);
          bob(thy, t, 1, 0.08);
          const a = t * 0.5;
          scoot.position.set(4.2 + Math.cos(a) * 3.1, 0, -1.2 + Math.sin(a) * 2.2);
          scoot.rotation.y = -a;
        }
      };
    }
  },
  // 2 ---------------------------------------------------------------------------
  {
    key: 'college',
    shots: { wide: { az: -0.1, dist: 15, h: 5.6, look: [0, 1.4, 0] }, texas: { az: 0.35, dist: 8, h: 3, look: [-3.8, 1.8, 0.6] }, penn: { az: -0.35, dist: 8, h: 3, look: [3.9, 1.4, 0.4] } },
    mood: 'day',
    title: { en: 'Texas · Pennsylvania', vi: 'Texas · Pennsylvania' },
    sub: { en: 'Off to America for college', vi: 'Sang Mỹ du học' },
    view: { az: -0.1 },
    build(g) {
      island(g, 9.5, 0x9cc46a);
      // Texas: a tall campus tower, dry ground and cactus
      patch(g, -4, 0, 4.6, 0xd8c08a);
      const tw = new THREE.Group();
      tw.position.set(-4.4, 0, -2);
      g.add(tw);
      put(tw, box(2.6, 1.2, 1.6), M(0xe9d9b6), 0, 0.6, 0);
      put(tw, box(1.1, 4.4, 1.1), M(0xe9d9b6), 0, 2.2, 0);
      put(tw, box(1.25, 0.6, 1.25), M(0xd9822b), 0, 4.6, 0);
      put(tw, sph(0.4, 10, 8), M(0xd9822b), 0, 5.05, 0);
      [[-6.6, 1.5], [-2.2, 2.2], [-7.0, -3.0]].forEach(([x, z]) => {
        const c = new THREE.Group();
        c.position.set(x, 0, z);
        g.add(c);
        put(c, cyl(0.22, 0.25, 1.4, 8), M(0x5f9a4a), 0, 0.7, 0);
        put(c, cyl(0.14, 0.14, 0.6, 8), M(0x5f9a4a), 0.3, 0.9, 0, 0, 0, -0.9);
        put(c, cyl(0.14, 0.14, 0.5, 8), M(0x5f9a4a), 0.47, 1.2, 0);
      });
      // Pennsylvania: red brick hall with white columns, autumn trees
      const hall = new THREE.Group();
      hall.position.set(4.4, 0, -2.2);
      g.add(hall);
      put(hall, box(4, 1.9, 1.8), M(0xa9493a), 0, 0.95, 0);
      put(hall, box(1.8, 0.25, 0.9), M(0xf3efe6), 0, 2.0, 1.1);
      for (let k = 0; k < 4; k++) put(hall, cyl(0.1, 0.1, 1.8, 8), M(0xf3efe6), -0.75 + k * 0.5, 0.9, 1.35);
      put(hall, cyl(0.5, 0.55, 0.6, 8), M(0xf3efe6), 0, 2.2, 0);
      put(hall, sph(0.5, 10, 8), M(0x6d8a6a), 0, 2.55, 0);
      [[7.0, 1.4, 'autumn'], [2.0, 2.8, 'red'], [7.3, -1.8, 'yellow'], [2.2, -4.2, 'autumn']].forEach(([x, z, k]) => tree(g, x, z, k, 0.9));
      const minh = person(g, 'minh', -3.4, 2.4, 0.2, { extras: [gradCap] });
      const thy = person(g, 'thy', 3.6, 2.4, -0.2, { extras: [gradCap] });
      return {
        update(t) {
          // caps up in the air every few seconds
          [minh, thy].forEach((p, k) => {
            const ph = (t + k * 0.15) % 4;
            const cap = p.userData.cap;
            if (ph < 1.2) {
              const u = ph / 1.2;
              cap.position.y = 1.68 + Math.sin(u * Math.PI) * 2.6;
              cap.rotation.y = u * 8;
              cheer(p, t, k);
            } else {
              cap.position.y = 1.68;
              rest(p);
              p.position.y = p.userData.baseY;
            }
          });
        }
      };
    }
  },
  // 3 ---------------------------------------------------------------------------
  {
    key: 'cities',
    shots: { wide: { az: 0.35, dist: 15, h: 5.6, look: [0, 1.4, 0] }, sf: { az: 0.45, dist: 8.5, h: 3, look: [-3.6, 1.4, 0.6] }, sea: { az: -0.3, dist: 8.5, h: 3.2, look: [4.0, 2.0, 0.4] } },
    mood: 'day',
    title: { en: 'San Francisco · Seattle', vi: 'San Francisco · Seattle' },
    sub: { en: 'First jobs, two cities apart', vi: 'Đi làm, mỗi người một thành phố' },
    build(g) {
      island(g, 9.5, 0x8ab866);
      // Bay Area: a bit of the Golden Gate over the water
      water(g, -4.2, -1, 4.4, 0x4a96c2);
      const gg = M(0xc8432a, { flatShading: false });
      [-6.4, -2.0].forEach((x) => {
        put(g, box(0.25, 3.6, 0.25), gg, x, 1.8, -1.35);
        put(g, box(0.25, 3.6, 0.25), gg, x, 1.8, -0.65);
        put(g, box(0.25, 0.2, 0.9), gg, x, 3.3, -1);
      });
      put(g, box(6.6, 0.15, 0.85), gg, -4.2, 0.9, -1);
      [-1.35, -0.65].forEach((z) => {
        const cable = [];
        for (let k = 0; k <= 20; k++) {
          const x = -6.4 + (k / 20) * 4.4;
          cable.push(new THREE.Vector3(x, 1.2 + 2.1 * Math.pow((x + 4.2) / 2.2, 2), z));
        }
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cable), new THREE.LineBasicMaterial({ color: 0xc8432a })));
      });
      tree(g, -7.4, 2.4, 'round', 0.9);
      const minh = person(g, 'minh', -3.4, 2.6, 0.3);
      // Seattle: the Space Needle, evergreens, a rain cloud
      const sn = new THREE.Group();
      sn.position.set(4.4, 0, -2.2);
      g.add(sn);
      put(sn, cyl(0.12, 0.35, 4.2, 6), M(0xe9e4da), 0, 2.1, 0);
      put(sn, cyl(1.0, 0.6, 0.35, 16), M(0xe9e4da), 0, 4.3, 0);
      put(sn, cyl(0.8, 1.0, 0.2, 16), M(0xd9822b), 0, 4.55, 0);
      put(sn, cyl(0.03, 0.03, 0.9, 6), M(0xcccccc), 0, 5.1, 0);
      [[7.2, 0.8], [2.4, -4.4], [7.4, -3.0], [6.2, 3.4], [2.0, 3.6]].forEach(([x, z]) => tree(g, x, z, 'pine', 0.9));
      const cloud = new THREE.Group();
      cloud.position.set(4.2, 4.2, 1.8);
      g.add(cloud);
      [[0, 0, 0, 0.8], [0.7, -0.1, 0.1, 0.6], [-0.7, -0.1, 0, 0.6]].forEach(([x, y, z, r]) => put(cloud, new THREE.IcosahedronGeometry(r, 0), M(0x9aa4b0), x, y, z));
      const drops = [];
      for (let k = 0; k < 24; k++) {
        const d = new THREE.Mesh(box(0.03, 0.25, 0.03), new THREE.MeshBasicMaterial({ color: 0x8fb8e0 }));
        d.userData = { x: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 1, ph: Math.random() };
        g.add(d);
        drops.push(d);
      }
      const thy = person(g, 'thy', 4.0, 2.2, -0.3, { extras: [umbrella(0x2f6fb0)] });
      return {
        update(t) {
          wave(minh, 0, t);
          bob(minh, t);
          drops.forEach((d) => {
            const p = (t * 1.4 + d.userData.ph) % 1;
            d.position.set(4.2 + d.userData.x, 3.8 - p * 3.6, 1.8 + d.userData.z);
          });
          arm(thy, 1, -0.9, 0.4);
          bob(thy, t, 1);
        }
      };
    }
  },
  // 4 ---------------------------------------------------------------------------
  {
    key: 'tai',
    shots: { wide: { az: 0.25, dist: 13, h: 5, look: [0, 1, 0] }, close: { az: 0.1, dist: 6.2, h: 2.2, look: [0, 0.9, 0.8] } },
    mood: 'golden',
    title: { en: 'A mutual friend', vi: 'Một người bạn chung' },
    sub: { en: 'Tài introduces them — just a polite hello', vi: 'Anh Tài giới thiệu — chỉ một lời chào' },
    view: { az: 0.25, dist: 13, height: 5 },
    build(g) {
      island(g, 9, 0x8cc063);
      // a backyard get-together: string lights, a grill, a table
      const p1 = pole(g, -5, -3.5, 3.2);
      const p2 = pole(g, 5, -3.5, 3.2);
      const p3 = pole(g, 5, 3.5, 3.2);
      stringLights(g, p1, p2, 12, 0.5);
      stringLights(g, p2, p3, 9, 0.4);
      table(g, -3.2, -2, 2, 1);
      put(g, cyl(0.45, 0.4, 0.5, 12), M(0x2a2a2a), 3.6, 0.85, -2.2);
      put(g, cyl(0.04, 0.04, 0.6, 6), M(0x2a2a2a), 3.6, 0.3, -2.2);
      const smoke = puffs(g, 3.6, 1.2, -2.2, 0xdddddd, 5, 1.4, 0.4);
      [[-6.5, 2], [6.4, -1], [-1, -6]].forEach(([x, z]) => tree(g, x, z, 'round', 0.9));
      [[-3.8, -3.1], [-2.6, -3.1]].forEach(([x, z]) => person(g, 'guest', x, z, 0, {}));
      const tai = person(g, 'guest', 0, 0.2, 0, { top: 0xe07a2a, bottom: 0x3a3a44, dress: false, longHair: false });
      const minh = person(g, 'minh', -1.1, 1.0, 0.9);
      const thy = person(g, 'thy', 1.1, 1.0, -0.9);
      const M0 = minh.position.clone();
      const T0 = thy.position.clone();
      return {
        update(t, dt, cues) {
          smoke(t);
          const tt = Math.max(0, t);
          const c1 = cues ? cues[1] : 1.4;
          const c2 = cues ? cues[2] : 5.2;
          // Tài: "Minh, this is Thy!"
          if (tt < 5) {
            arm(tai, 0, -0.6, 1.0 + Math.max(0, Math.sin(tt * 2.4)) * 0.6);
            arm(tai, 1, -0.6, 1.0 + Math.max(0, -Math.sin(tt * 2.4)) * 0.6);
          } else rest(tai);
          bob(tai, tt, 0, 0.04);
          // a small wave hello
          if (tt > c1 && tt < c2) {
            wave(minh, 0, tt);
            wave(thy, 1, tt);
          } else {
            rest(minh);
            rest(thy);
          }
          // ...and they each go their own way
          const k = smooth(c2 + 0.2, c2 + 4.6, tt);
          minh.position.set(lerp(M0.x, -6.4, k), 0, lerp(M0.z, 3.2, k));
          thy.position.set(lerp(T0.x, 6.2, k), 0, lerp(T0.z, 3.4, k));
          if (tt > c2 && tt < c2 + 4.7) {
            minh.rotation.y = face(M0, new THREE.Vector3(-6.4, 0, 3.2));
            thy.rotation.y = face(T0, new THREE.Vector3(6.2, 0, 3.4));
            walk(minh, tt);
            walk(thy, tt + 0.3);
          } else if (tt >= c2 + 4.7) {
            minh.rotation.y = lerp(minh.rotation.y, 0.6, Math.min(1, dt * 3));
            thy.rotation.y = lerp(thy.rotation.y, -0.6, Math.min(1, dt * 3));
            minh.position.y = thy.position.y = 0;
            rest(minh);
            rest(thy);
          } else {
            minh.rotation.y = 0.9;
            thy.rotation.y = -0.9;
          }
        }
      };
    }
  },
  // 5 ---------------------------------------------------------------------------
  {
    key: 'dc',
    shots: { wide: { az: 0.55, dist: 16, h: 5.6, look: [0, 1.2, 0] }, dinner: { az: 0.9, dist: 6, h: 2.4, look: [-4.2, 0.8, 1.2] }, audience: { az: 3.0, dist: 6.5, h: 2.6, look: [3.0, 0.8, 3.4] }, stage: { az: 0.6, dist: 7, h: 2.4, look: [3.5, 1.0, 0.4] } },
    mood: 'autumn',
    stay: 15,
    title: { en: 'Washington, D.C. · Thanksgiving', vi: 'Washington, D.C. · Lễ Tạ ơn' },
    sub: { en: 'Half a year later, they meet again. Thy watches Minh dance.', vi: 'Nửa năm sau, tình cờ gặp lại. Thy đi xem Minh nhảy.' },
    view: { az: 0.55, sweep: 0.6, dist: 16 },
    build(g) {
      island(g, 10, 0xa8b860);
      // the Capitol and the Washington Monument
      const cap = new THREE.Group();
      cap.position.set(-4.6, 0, -4.2);
      g.add(cap);
      put(cap, box(4.2, 1.2, 1.6), M(0xf1ede4), 0, 0.6, 0);
      put(cap, cyl(0.9, 1.0, 0.8, 16), M(0xf1ede4), 0, 1.6, 0);
      put(cap, new THREE.SphereGeometry(0.95, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xf1ede4), 0, 2.0, 0);
      put(cap, cyl(0.12, 0.15, 0.5, 8), M(0xf1ede4), 0, 3.1, 0);
      put(g, cyl(0.25, 0.42, 6.5, 4), M(0xf1ede4), 5.6, 3.25, -4.6, 0, Math.PI / 4, 0);
      put(g, new THREE.ConeGeometry(0.3, 0.6, 4), M(0xf1ede4), 5.6, 6.8, -4.6, 0, Math.PI / 4, 0);
      [[-8, 0, 'autumn'], [-7.6, 3.6, 'red'], [8, 0.6, 'yellow'], [7.4, 3.8, 'autumn'], [0.6, -6.4, 'red']].forEach(([x, z, k]) => tree(g, x, z, k, 0.9));
      // falling leaves
      const leaves = [];
      const leafCols = [0xe08a32, 0xc94a2a, 0xe8b93a];
      for (let k = 0; k < 18; k++) {
        const l = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), new THREE.MeshStandardMaterial({ color: leafCols[k % 3], side: THREE.DoubleSide }));
        l.userData = { x: (Math.random() - 0.5) * 16, z: (Math.random() - 0.5) * 10, ph: Math.random() };
        g.add(l);
        leaves.push(l);
      }
      // dinner for two, left; the dance stage with lights, right
      table(g, -4.2, 1.2, 1.3, 0.9);
      put(g, cyl(0.04, 0.05, 0.25, 6), M(0xf6efe2), -4.2, 0.77, 1.2);
      put(g, sph(0.05, 6, 5), glowM(0xffb84a, 3), -4.2, 0.93, 1.2);
      [[-4.6, 1.15], [-3.8, 1.25]].forEach(([x, z]) => put(g, cyl(0.18, 0.18, 0.02, 12), M(0xffffff), x, 0.66, z));
      chair(g, -4.2, 0.4, 0);
      chair(g, -4.2, 2.0, Math.PI);
      put(g, box(5, 0.35, 3.2), M(0x8a5a36), 3.6, 0.17, 0.4);
      const spotM = new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending });
      [2.2, 5.0].forEach((x) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4.5, 16, 1, true), spotM);
        cone.position.set(x, 2.6, 0.4);
        g.add(cone);
      });
      const minh = person(g, 'minh', 3.0, 0.4, 0, { y: 0.35 });
      const partner = person(g, 'guest', 4.0, 0.4, 0, { y: 0.35, top: 0xc8302a, dress: true, longHair: true });
      // the audience, Thy right in front
      const aud = [];
      [[1.4, 3.6, 'thy'], [2.6, 3.8, 'guest'], [3.8, 3.8, 'guest'], [5.0, 3.6, 'guest']].forEach(([x, z, who]) => {
        chair(g, x, z, Math.PI);
        aud.push(person(g, who, x, z - 0.05, Math.PI, { seated: true, y: 0.02 }));
      });
      // a little ticket in Thy's hand
      const ticket = put(aud[0], box(0.35, 0.02, 0.2), M(0xe8b93a), 0.42, 0.95, 0.38);
      void ticket;
      return {
        update(t) {
          leaves.forEach((l) => {
            const p = (t * 0.12 + l.userData.ph) % 1;
            l.position.set(l.userData.x + Math.sin(p * 12) * 0.4, 5 - p * 5, l.userData.z);
            l.rotation.set(p * 9, p * 7, 0);
          });
          // Lindy hop: a swing-out around a shared centre
          const c = new THREE.Vector3(3.5, 0.35, 0.4);
          const a = t * 2.1 + Math.sin(t * 4.2) * 0.6;
          const r = 0.55 + 0.25 * Math.sin(t * 4.2);
          minh.position.set(c.x + Math.cos(a) * r, c.y + Math.abs(Math.sin(t * 8.4)) * 0.06, c.z + Math.sin(a) * r);
          partner.position.set(c.x - Math.cos(a) * r, c.y + Math.abs(Math.sin(t * 8.4 + 1)) * 0.06, c.z - Math.sin(a) * r);
          minh.rotation.y = face(minh.position, partner.position);
          partner.rotation.y = face(partner.position, minh.position);
          arm(minh, 0, -1.2, 0.1);
          arm(partner, 1, -1.2, 0.1);
          arm(minh, 1, -0.2, 1.4 + Math.sin(t * 8) * 0.3);
          arm(partner, 0, -0.2, 1.4 + Math.sin(t * 8 + 1) * 0.3);
          aud.forEach((p, k) => clap(p, t, k));
          aud[0].position.y = 0.02 + Math.abs(Math.sin(t * 4)) * 0.05;
        }
      };
    }
  },
  // 6 ---------------------------------------------------------------------------
  {
    key: 'distance',
    shots: { wide: { az: 0, dist: 17, h: 7, look: [0, 1.6, 0] }, plane: { az: 0.3, dist: 9, h: 4, look: [0, 3.6, 0.6] } },
    mood: 'day',
    title: { en: 'Seattle ⇄ Sunnyvale', vi: 'Seattle ⇄ Sunnyvale' },
    sub: { en: 'Long distance through COVID, two hours by plane', vi: 'Yêu xa mùa COVID, cách nhau 2 giờ bay' },
    view: { az: 0.0, dist: 17, height: 7 },
    build(g) {
      island(g, 10, 0x8ab866);
      // Seattle side (left): pines, rain; Sunnyvale side (right): palms, sunshine
      patch(g, -5, 0, 4.2, 0x6f9e5a);
      patch(g, 5, 0, 4.2, 0xb8c878);
      [[-7.6, -2], [-7.4, 2.4], [-3, -3.8]].forEach(([x, z]) => tree(g, x, z, 'pine', 0.85));
      [[7.6, -2], [7.4, 2.4], [3.2, -3.8]].forEach(([x, z]) => tree(g, x, z, 'palm', 0.85));
      house(g, -5.4, -1.6, 2.2, 1.4, 1.8, 0xdfe6ea, 0x4a5a6a);
      house(g, 5.4, -1.6, 2.2, 1.4, 1.8, 0xf3e2c0, 0xb5523b);
      // working from home, in masks
      const desks = [];
      [[-4.6, 1.4], [4.6, 1.4]].forEach(([x, z]) => {
        put(g, box(1.1, 0.05, 0.6), M(0xc9a27a), x, 0.62, z);
        put(g, box(0.05, 0.6, 0.5), M(0x8a6a48), x - 0.5, 0.3, z);
        put(g, box(0.05, 0.6, 0.5), M(0x8a6a48), x + 0.5, 0.3, z);
        put(g, box(0.5, 0.32, 0.03), glowM(0x9ad0ff, 0.8), x, 0.85, z - 0.18, -0.2, 0, 0);
        chair(g, x, z + 0.7, Math.PI);
        desks.push(new THREE.Vector3(x, 0, z));
      });
      const thy = person(g, 'thy', -4.6, 2.05, Math.PI, { seated: true, extras: [maskOn] });
      const minh = person(g, 'minh', 4.6, 2.05, Math.PI, { seated: true, extras: [maskOn] });
      const sunDisc = put(g, sph(0.6, 12, 10), glowM(0xffd05a, 1.4), 6.2, 4.6, -1);
      void sunDisc;
      const rainC = new THREE.Group();
      rainC.position.set(-6, 4.2, -0.6);
      g.add(rainC);
      [[0, 0, 0.7], [0.6, -0.1, 0.5], [-0.6, -0.1, 0.5]].forEach(([x, y, r]) => put(rainC, new THREE.IcosahedronGeometry(r, 0), M(0x9aa4b0), x, y, 0));
      // the plane that goes back and forth, and a dotted path
      const plane = new THREE.Group();
      g.add(plane);
      put(plane, new THREE.CapsuleGeometry(0.18, 0.9, 4, 8), M(0xffffff, { flatShading: false }), 0, 0, 0, 0, 0, Math.PI / 2);
      put(plane, box(0.2, 0.04, 1.4), M(0xdfe6ea), 0, 0, 0);
      put(plane, box(0.06, 0.35, 0.2), M(0x2f6fb0), -0.5, 0.2, 0);
      const arc = (u) => new THREE.Vector3(lerp(-4.5, 4.5, u), 2.6 + Math.sin(u * Math.PI) * 3.4, 0.6);
      for (let k = 1; k < 20; k++) put(g, sph(0.05, 6, 5), M(0xffffff), arc(k / 20).x, arc(k / 20).y, arc(k / 20).z);
      const heartL = hearts(g, -4.6, 1.6, 1.6, 4, 0.6);
      const heartR = hearts(g, 4.6, 1.6, 1.6, 4, 0.6);
      return {
        update(t) {
          const T = 4.5;
          const p = (((t % (2 * T)) + 2 * T) % (2 * T)) / T; // 0..2
          const u = p < 1 ? p : 2 - p;
          const e = u * u * (3 - 2 * u);
          plane.position.copy(arc(e));
          const ahead = arc(Math.min(1, e + 0.02 * (p < 1 ? 1 : -1)));
          plane.lookAt(ahead);
          plane.rotateY(-Math.PI / 2);
          // a little burst of hearts when it lands
          heartL(t, p > 1.85 || p < 0.1 ? 1 : 0);
          heartR(t, p > 0.85 && p < 1.1 ? 1 : 0);
          arm(thy, 0, -1.2, 0.05 + Math.abs(Math.sin(t * 6)) * 0.1);
          arm(thy, 1, -1.2, 0.05 + Math.abs(Math.sin(t * 6 + 1)) * 0.1);
          arm(minh, 0, -1.2, 0.05 + Math.abs(Math.sin(t * 6 + 2)) * 0.1);
          arm(minh, 1, -1.2, 0.05 + Math.abs(Math.sin(t * 6 + 3)) * 0.1);
          rainC.position.x = -6 + Math.sin(t * 0.4) * 0.6;
        }
      };
    }
  },
  // 7 ---------------------------------------------------------------------------
  {
    key: 'nye',
    shots: { wide: { az: 0.05, dist: 14, h: 4.6, look: [0, 2.2, 0] }, close: { az: 0.3, dist: 6.5, h: 2.2, look: [0, 1.3, 1.2] }, heart: { az: 0, dist: 7.5, h: 3, look: [0, 2.8, 1.2] } },
    mood: 'night',
    stay: 15,
    title: { en: 'New Year’s Eve · Seattle', vi: 'Đêm giao thừa · Seattle' },
    sub: { en: 'Minh realises Thy is the piece that completes him', vi: 'Minh nhận ra Thy là mảnh ghép vừa vặn của đời mình' },
    view: { az: 0.05, sweep: 0.45, dist: 14, height: 4.6, lookY: 2.2, rise: 1.2 },
    build(g) {
      island(g, 9, 0x5f8a5a);
      const sn = new THREE.Group();
      sn.position.set(0, 0, -5.2);
      g.add(sn);
      put(sn, cyl(0.15, 0.45, 5.6, 6), M(0xe9e4da), 0, 2.8, 0);
      put(sn, cyl(1.3, 0.8, 0.45, 18), M(0xe9e4da), 0, 5.8, 0);
      put(sn, cyl(1.05, 1.3, 0.22, 18), glowM(0xffc06a, 1.6), 0, 6.1, 0);
      put(sn, cyl(0.04, 0.04, 1.2, 6), glowM(0xff6a6a, 2), 0, 6.8, 0);
      [[-6.4, -2.4], [6.4, -2.4], [-7.4, 1.6], [7.2, 2.0]].forEach(([x, z]) => tree(g, x, z, 'pine', 0.9));
      // friends in party hats
      const hats = [0xf0507a, 0x3ab0e0, 0xf2c43a, 0x7ad06a, 0xb07ae0];
      const friends = [];
      [[-3.2, -0.6], [-2.2, -1.8], [2.2, -1.8], [3.2, -0.6], [0, -2.4]].forEach(([x, z], k) => {
        friends.push(person(g, 'guest', x, z, face(new THREE.Vector3(x, 0, z), new THREE.Vector3(0, 0, 0.8)), { extras: [hatOn(hats[k])] }));
      });
      const minh = person(g, 'minh', -0.6, 1.2, Math.PI / 2, { extras: [hatOn(0xe8b93a)] });
      const thy = person(g, 'thy', 0.6, 1.2, -Math.PI / 2, { extras: [hatOn(0xf0507a)] });
      // two halves of a heart that find each other
      const half = (dir) => {
        const sh = new THREE.Shape();
        sh.moveTo(0, -0.9);
        sh.bezierCurveTo(-0.5 * dir, -0.45, -1.0 * dir, 0, -0.9 * dir, 0.45);
        sh.bezierCurveTo(-0.85 * dir, 0.9, -0.25 * dir, 1.05, 0, 0.6);
        sh.lineTo(0, -0.9);
        const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
        geo.translate(0, 0, -0.1);
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf0507a, emissive: 0xf0507a, emissiveIntensity: 0.4, roughness: 0.4 }));
        g.add(m);
        return m;
      };
      const hl = half(1);
      const hr = half(-1);
      const fw = fireworks(g, [new THREE.Vector3(-4, 9, -4), new THREE.Vector3(3.5, 10, -5), new THREE.Vector3(0, 11.5, -7), new THREE.Vector3(5.5, 8.5, -2)], [0xffd05a, 0xf0507a, 0x7ad0ff, 0xb0ff8a]);
      const hh = hearts(g, 0, 3.4, 1.2, 6, 1.4);
      return {
        update(t, dt, cues) {
          fw(t);
          const j = cues ? cues[2] + 0.3 : 3.5;
          const k = smooth(j, j + 2.2, t);
          const y = 3.6 + Math.sin(t * 1.5) * 0.08;
          hl.position.set(lerp(-1.6, 0, k), y, 1.2);
          hr.position.set(lerp(1.6, 0, k), y, 1.2);
          hl.rotation.y = hr.rotation.y = Math.sin(t * 0.6) * 0.3 * (1 - k);
          const glow = 0.4 + smooth(j + 1.9, j + 2.6, t) * 1.8;
          hl.material.emissiveIntensity = hr.material.emissiveIntensity = glow;
          hh(t, smooth(j + 2.2, j + 3.2, t));
          friends.forEach((f, n) => (t > j + 2.2 ? cheer(f, t, n) : bob(f, t, n)));
          if (t > j + 2.2) {
            arm(minh, 1, -0.8, 1.3);
            arm(thy, 0, -0.8, 1.3);
          } else {
            rest(minh);
            rest(thy);
          }
        }
      };
    }
  },
  // 8 ---------------------------------------------------------------------------
  {
    key: 'adventures',
    shots: { wide: { az: 0.2, dist: 17, h: 6.6, look: [0, 1.2, 0] }, ski: { az: 0.6, dist: 10, h: 4.5, look: [-4.4, 2.6, -3.0] }, tent: { az: -0.6, dist: 8, h: 3, look: [6, 1.2, 0] }, table: { az: 0.2, dist: 6.5, h: 2.6, look: [-1.6, 0.8, 3.6] } },
    mood: 'winter',
    stay: 14,
    title: { en: 'Tahoe · Yosemite', vi: 'Tahoe · Yosemite' },
    sub: { en: 'Skiing, backpacking — and lots of board games', vi: 'Trượt tuyết, leo núi — và rất nhiều board game' },
    view: { az: 0.2, sweep: 0.65, dist: 17, height: 6.6 },
    build(g) {
      island(g, 10, 0xe8eef2, { dirt: 0x9a8a7a });
      // a snowy mountain with a ski run
      const mtn = new THREE.Group();
      mtn.position.set(-4.4, 0, -3.4);
      g.add(mtn);
      put(mtn, new THREE.ConeGeometry(3.6, 5.6, 9), M(0xf4f7fa), 0, 2.8, 0);
      put(mtn, new THREE.ConeGeometry(1.4, 2.0, 9), M(0xffffff), 0, 4.8, 0);
      [[-2.2, 0.4], [1.8, 1.8], [-1.4, 2.6]].forEach(([x, z]) => tree(mtn, x, z, 'snowpine', 0.7));
      // Lake Tahoe and snowy pines
      water(g, 1.8, -3.8, 2.6, 0x3a8ac0);
      [[4.8, -5.4], [-0.6, -6.6], [-8.2, 1.0], [8.2, -1.2]].forEach(([x, z]) => tree(g, x, z, 'snowpine', 0.9));
      const skiers = [person(g, 'thy', 0, 0, 0), person(g, 'minh', 0, 0, 0)];
      skiers.forEach((p) => {
        [-0.12, 0.12].forEach((x) => put(p, box(0.08, 0.04, 1.1), M(0xd9322a), x, 0.04, 0.1));
      });
      // Yosemite: granite dome, a tent and a campfire
      const dome = put(g, new THREE.SphereGeometry(2.2, 14, 10, 0, Math.PI, 0, Math.PI / 2), M(0xb9b2a6), 6.2, 0, -3.6, 0, -0.4, 0);
      void dome;
      const tentShape = new THREE.Shape();
      tentShape.moveTo(-0.8, 0);
      tentShape.lineTo(0.8, 0);
      tentShape.lineTo(0, 1.1);
      tentShape.lineTo(-0.8, 0);
      const tg = new THREE.ExtrudeGeometry(tentShape, { depth: 1.5, bevelEnabled: false });
      tg.translate(0, 0, -0.75);
      put(g, tg, M(0xe07a2a), 5.4, 0, 0.2, 0, 0.5, 0);
      put(g, cyl(0.4, 0.45, 0.12, 8), M(0x6a6a6a), 6.6, 0.06, 2.4);
      const fire = put(g, new THREE.ConeGeometry(0.28, 0.6, 7), glowM(0xff8a2a, 2.4), 6.6, 0.4, 2.4);
      // board games with friends
      table(g, -1.6, 3.4, 1.8, 1.2, 0xc9a27a);
      put(g, box(0.9, 0.04, 0.7), M(0x3a8a5a), -1.6, 0.67, 3.4);
      const pieces = [0xd9322a, 0x2f6fb0, 0xe8b93a, 0xffffff].map((c, k) => put(g, new THREE.ConeGeometry(0.06, 0.18, 8), M(c), -1.9 + k * 0.2, 0.78, 3.3 + (k % 2) * 0.2));
      void pieces;
      const dice = put(g, box(0.14, 0.14, 0.14), M(0xffffff), -1.3, 0.76, 3.6);
      const players = [[-2.9, 3.4, Math.PI / 2], [-0.3, 3.4, -Math.PI / 2], [-1.6, 4.5, Math.PI]].map(([x, z, r]) => {
        chair(g, x, z, r);
        return person(g, 'guest', x, z, r, { seated: true, y: 0.02 });
      });
      return {
        update(t) {
          // ski down the run in a loop
          skiers.forEach((p, k) => {
            const u = (t * 0.13 + k * 0.45) % 1;
            const a = -0.6 + u * 3.6;
            const rr = 0.6 + u * 3.2;
            p.position.set(-4.4 + Math.cos(a) * rr, 4.8 - u * 4.8 + 0.1, -3.4 + Math.sin(a) * rr + 0.4);
            p.rotation.y = -a;
            arm(p, 0, -0.5, 0.6);
            arm(p, 1, -0.5, 0.6);
            p.visible = u < 0.96;
          });
          fire.scale.set(1, 0.85 + Math.sin(t * 13) * 0.15, 1);
          const roll = t % 3;
          dice.position.y = 0.76 + (roll < 0.6 ? Math.sin((roll / 0.6) * Math.PI) * 0.4 : 0);
          dice.rotation.set(roll * 9, roll * 7, 0);
          players.forEach((p, k) => (roll < 0.8 && k === 0 ? cheer(p, t, k) : clap(p, t * 0.3, k)));
          players.forEach((p) => (p.position.y = 0.02));
        }
      };
    }
  },
  // 9 ---------------------------------------------------------------------------
  {
    key: 'marathon',
    shots: { wide: { az: 0.35, dist: 15, h: 5.2, look: [0, 1.4, 0] }, close: { az: 0.5, dist: 7, h: 2.8, look: [1, 1.8, 0.2] } },
    mood: 'morning',
    title: { en: 'The marathon', vi: 'Marathon' },
    sub: { en: 'Thy runs the half, Minh the full', vi: 'Thy chạy bán marathon, Minh chạy full' },
    view: { az: 0.35, dist: 15, height: 5.2, lookY: 1.4 },
    build(g) {
      island(g, 9.5, 0x8ab866);
      water(g, 0, 0, 6.2, 0x4a96c2);
      const gg = M(0xc8432a, { flatShading: false });
      put(g, box(16, 0.25, 1.6), gg, 0, 1.3, 0.2);
      [-3.4, 3.4].forEach((x) => {
        put(g, box(0.3, 4.8, 0.3), gg, x, 2.4, -0.55);
        put(g, box(0.3, 4.8, 0.3), gg, x, 2.4, 0.95);
        put(g, box(0.3, 0.25, 1.8), gg, x, 4.4, 0.2);
      });
      [-0.55, 0.95].forEach((z) => {
        const pts = [];
        for (let k = 0; k <= 30; k++) {
          const x = -7.5 + (k / 30) * 15;
          const ax = Math.abs(x);
          const y = ax < 3.4 ? 1.5 + Math.pow(ax / 3.4, 2) * 3 : 4.5 - ((ax - 3.4) / 4.1) * 3.1;
          pts.push(new THREE.Vector3(x, y, z));
        }
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xc8432a })));
      });
      // the finish arch with balloons
      const arch = new THREE.Group();
      arch.position.set(6.6, 1.4, 0.2);
      g.add(arch);
      put(arch, box(0.2, 2, 0.2), M(0x2f6fb0), 0, 1, -0.85);
      put(arch, box(0.2, 2, 0.2), M(0x2f6fb0), 0, 1, 1.05);
      put(arch, box(0.25, 0.4, 2.1), M(0x2f6fb0), 0, 2, 0.1);
      [0xf0507a, 0xe8b93a, 0x3ab0e0].forEach((c, k) => put(arch, sph(0.22, 10, 8), M(c, { flatShading: false }), 0, 2.4 + (k % 2) * 0.2, -0.7 + k * 0.7));
      // cheering spectators on the shore
      const fans = [[7.8, 3.0], [6.6, 3.6], [7.4, -2.8]].map(([x, z]) => person(g, 'guest', x, z, -2.4));
      const runners = [person(g, 'thy', 0, 0, Math.PI / 2, { extras: [bib] }), person(g, 'minh', 0, 0, Math.PI / 2, { extras: [bib] })];
      for (let k = 0; k < 3; k++) runners.push(person(g, 'guest', 0, 0, Math.PI / 2, { extras: [bib] }));
      [[-7, 2.4], [-7.6, -2.2]].forEach(([x, z]) => tree(g, x, z, 'round', 0.9));
      return {
        update(t) {
          runners.forEach((p, k) => {
            const u = (t * (0.075 + k * 0.004) + k * 0.21) % 1;
            p.position.set(-7.4 + u * 14.6, 1.43 + Math.abs(Math.sin(t * 11 + k)) * 0.1, k % 2 ? 0.55 : -0.15);
            const s = Math.sin(t * 11 + k);
            arm(p, 0, s * 0.9, 0.25);
            arm(p, 1, -s * 0.9, 0.25);
            p.userData.baseY = 1.43;
          });
          fans.forEach((f, k) => cheer(f, t, k));
        }
      };
    }
  },
  // 10 --------------------------------------------------------------------------
  {
    key: 'swing',
    shots: { wide: { az: 0.2, dist: 13, h: 5.2, look: [0, 1, 0] }, close: { az: 0.4, dist: 5.5, h: 2.0, look: [0, 1.0, 0] } },
    mood: 'sunset',
    stay: 14,
    title: { en: 'Swing dancing', vi: 'Nhảy swing' },
    sub: { en: 'Minh taught Thy to dance — Wednesday Night Hop became home', vi: 'Minh dạy Thy nhảy — Wednesday Night Hop trở thành ngôi nhà chung' },
    view: { az: 0.2, sweep: 0.7, dist: 13, height: 5.2 },
    build(g) {
      island(g, 9, 0x8cae5a);
      put(g, cyl(5.2, 5.2, 0.2, 32), M(0xb98a5a, { flatShading: false }), 0, 0.1, 0);
      const posts = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        posts.push(pole(g, Math.cos(a) * 5.6, Math.sin(a) * 5.6, 3.2));
      }
      posts.forEach((p, k) => stringLights(g, p, posts[(k + 1) % 6], 8, 0.4));
      posts.forEach((p, k) => (k % 2 === 0 ? stringLights(g, p, new THREE.Vector3(0, 3.6, 0), 7, 0.3, 0xfff1c8) : null));
      // the band: sax and bass on a little stage
      put(g, box(2.6, 0.3, 1.4), M(0x7a4a2a), 0, 0.15, -6.6);
      const sax = person(g, 'guest', -0.6, -6.6, 0, { y: 0.3 });
      const saxHorn = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12, Math.PI * 1.2), M(0xe0b354, { flatShading: false, metalness: 0.6, roughness: 0.3 }));
      saxHorn.position.set(0, 0.85, 0.35);
      saxHorn.rotation.z = Math.PI / 2;
      sax.add(saxHorn);
      const bass = person(g, 'guest', 0.7, -6.6, 0, { y: 0.3 });
      put(bass, box(0.45, 1.3, 0.2), M(0x8a4a2a), 0.35, 0.8, 0.35, 0, 0, -0.2);
      // the jam circle, clapping
      const circle = [];
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2 + 0.3;
        if (Math.abs(Math.sin(a) - 0.95) < 0.12 && Math.cos(a) > -0.2 && Math.cos(a) < 0.5) continue;
        const p = new THREE.Vector3(Math.cos(a) * 3.2, 0.2, Math.sin(a) * 3.2);
        circle.push(person(g, 'guest', p.x, p.z, face(p, new THREE.Vector3()), { y: 0.2 }));
      }
      const minh = person(g, 'minh', 0, 0, 0, { y: 0.2 });
      const thy = person(g, 'thy', 0, 0, 0, { y: 0.2 });
      return {
        update(t) {
          const a = t * 2.2 + Math.sin(t * 4.4) * 0.7;
          const r = 0.5 + 0.3 * Math.sin(t * 4.4);
          minh.position.set(Math.cos(a) * r, 0.2 + Math.abs(Math.sin(t * 8.8)) * 0.07, Math.sin(a) * r);
          thy.position.set(-Math.cos(a) * r, 0.2 + Math.abs(Math.sin(t * 8.8 + 1)) * 0.07, -Math.sin(a) * r);
          minh.rotation.y = face(minh.position, thy.position);
          thy.rotation.y = face(thy.position, minh.position) + Math.sin(t * 4.4) * 0.6;
          arm(minh, 0, -1.2, 0.1);
          arm(thy, 1, -1.2, 0.1);
          arm(minh, 1, -0.2, 1.3 + Math.sin(t * 8.8) * 0.3);
          arm(thy, 0, -0.2, 1.6 + Math.sin(t * 8.8 + 1) * 0.4);
          circle.forEach((p, k) => {
            clap(p, t, k);
            p.position.y = 0.2 + Math.abs(Math.sin(t * 4.4 + k)) * 0.06;
          });
          arm(sax, 0, -1.1, -0.1);
          arm(sax, 1, -1.1, -0.1);
          sax.rotation.x = Math.sin(t * 2.2) * 0.08;
          arm(bass, 1, -0.9, 0.3 + Math.abs(Math.sin(t * 8.8)) * 0.2);
        }
      };
    }
  },
  // 11 --------------------------------------------------------------------------
  {
    key: 'home',
    shots: { wide: { az: 0.15, dist: 14.5, h: 5.6, look: [0, 1, 0] }, kitchen: { az: 0.3, dist: 7, h: 2.8, look: [-3.4, 0.9, -0.8] }, bench: { az: -0.4, dist: 6, h: 2.4, look: [3.5, 1.0, -2.6] }, plants: { az: 0.4, dist: 6.5, h: 2.8, look: [3.6, 0.6, 2.0] } },
    mood: 'golden',
    title: { en: 'Home & friends', vi: 'Nhà & bạn bè' },
    sub: { en: 'Dinners with friends, woodworking, and a lot of plants', vi: 'Nấu ăn đãi bạn bè, đóng đồ gỗ, và thật nhiều cây' },
    view: { az: 0.15, sweep: 0.6, dist: 14.5 },
    build(g) {
      island(g, 9.5, 0x8cc063);
      // kitchen: counter and stove, Thy cooking
      put(g, box(3, 0.9, 0.9), M(0xf0e2c8), -4.4, 0.45, -3.6);
      put(g, box(3.1, 0.06, 1), M(0x6a6a6a), -4.4, 0.93, -3.6);
      const pan = put(g, cyl(0.3, 0.26, 0.1, 14), M(0x2a2a2a), -4.8, 1.02, -3.4);
      const steam = puffs(g, -4.8, 1.2, -3.4, 0xffffff, 6, 1.5, 0.45);
      const thy = person(g, 'thy', -4.8, -2.6, Math.PI);
      // dinner table with friends
      table(g, -2.6, 1.0, 2.4, 1.1);
      [[-3.3, 1.0], [-2.6, 1.0], [-1.9, 1.0]].forEach(([x, z]) => put(g, cyl(0.2, 0.2, 0.03, 12), M(0xffffff), x, 0.67, z));
      put(g, sph(0.2, 10, 8), M(0xd98a3a), -2.6, 0.78, 1.0);
      const diners = [[-3.6, 0.2, 0], [-1.6, 0.2, 0], [-3.6, 1.8, Math.PI], [-1.6, 1.8, Math.PI]].map(([x, z, r]) => {
        chair(g, x, z, r);
        return person(g, 'guest', x, z + (r ? 0.05 : -0.05), r, { seated: true, y: 0.02 });
      });
      // Minh's woodworking bench
      put(g, box(2.2, 0.08, 0.9), M(0xc9a27a), 3.6, 0.8, -3.0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(g, box(0.1, 0.8, 0.1), M(0x8a6a48), 3.6 + a * 0.95, 0.4, -3.0 + b * 0.35));
      put(g, box(1.6, 0.08, 0.3), M(0xe2c08a), 3.6, 0.88, -3.0);
      const saw = put(g, box(0.5, 0.14, 0.02), M(0xc0c6cc, { metalness: 0.5 }), 3.4, 1.0, -2.8);
      const minh = person(g, 'minh', 3.4, -2.1, Math.PI);
      // Thy's garden: a lot of plants
      const greens = [0x4f9a3c, 0x6ab04a, 0x3f8a5a, 0x8ac05a];
      for (let k = 0; k < 14; k++) {
        const x = 1.6 + (k % 5) * 1.05;
        const z = 1.2 + Math.floor(k / 5) * 1.2;
        put(g, cyl(0.24, 0.18, 0.35, 10), M([0xc0704a, 0xd9a07a, 0xe8e2d6][k % 3]), x, 0.18, z);
        put(g, new THREE.IcosahedronGeometry(0.3 + (k % 3) * 0.08, 0), M(greens[k % 4]), x, 0.55 + (k % 3) * 0.08, z);
        if (k % 4 === 0) put(g, sph(0.07, 6, 5), M(0xf0507a), x + 0.1, 0.8, z + 0.1);
      }
      tree(g, 7.6, -1, 'round', 0.9);
      tree(g, -7.6, -0.6, 'round', 0.8);
      return {
        update(t) {
          steam(t);
          pan.rotation.z = Math.sin(t * 5) * 0.08;
          arm(thy, 0, -1.3, 0.2 + Math.sin(t * 5) * 0.15);
          arm(thy, 1, -0.3, 0.3);
          diners.forEach((d, k) => {
            if ((t + k * 1.3) % 5 < 1.2) arm(d, 0, -0.3, 2.2 + Math.sin(t * 6) * 0.2);
            else rest(d);
            d.position.y = 0.02;
          });
          const s = Math.sin(t * 6);
          saw.position.x = 3.4 + s * 0.2;
          arm(minh, 0, -1.25 + s * 0.15, 0.1);
          arm(minh, 1, -1.0, -0.1);
        }
      };
    }
  },
  // 12 --------------------------------------------------------------------------
  {
    key: 'proposal',
    shots: { wide: { az: 0.3, dist: 11, h: 3.8, look: [1.6, 1, 1] }, tree: { az: 0.0, dist: 8, h: 3.2, look: [-1.2, 1.6, -3.4] }, kneel: { az: 0.6, dist: 5, h: 1.8, look: [2.5, 0.9, 1.0] } },
    mood: 'autumn',
    stay: 15,
    title: { en: 'Blue Ridge Mountains · Fall 2025', vi: 'Dãy Blue Ridge · Mùa thu 2025' },
    sub: { en: 'The leaves were still green. He asked anyway.', vi: 'Lá vẫn còn xanh. Và anh đã cầu hôn.' },
    view: { az: 0.3, sweep: 0.5, dist: 11, height: 3.8, lookY: 1.0, lookX: 1.6, lookZ: 1.0, push: 0.18 },
    build(g) {
      island(g, 9.5, 0x7fa85a);
      // rolling blue-green ridges behind
      [[-4, -5.6, 3.2, 0x5f8a6a], [2, -6.4, 4, 0x6a8fa0], [6.4, -4.8, 2.6, 0x5f8a6a]].forEach(([x, z, r, c]) => put(g, new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(c), x, 0, z));
      // the winding road and the car at the overlook
      const road = [];
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        road.push(new THREE.Vector3(-8 + u * 13, 0.03, 3.6 - Math.sin(u * Math.PI * 2) * 1.6 - u * 4));
      }
      road.forEach((p, k) => {
        if (k === 0) return;
        const a = road[k - 1];
        const d = new THREE.Vector3().subVectors(p, a);
        put(g, box(1.2, 0.03, d.length() + 0.05), M(0x55504b), (a.x + p.x) / 2, 0.03, (a.z + p.z) / 2, 0, Math.atan2(d.x, d.z), 0);
      });
      const car = new THREE.Group();
      car.position.set(4.6, 0, -0.6);
      car.rotation.y = 0.9;
      g.add(car);
      put(car, box(0.9, 0.45, 1.8), M(0x3a6aa8, { flatShading: false, roughness: 0.4 }), 0, 0.4, 0);
      put(car, box(0.8, 0.4, 0.9), M(0x9ad0ff, { roughness: 0.2 }), 0, 0.8, -0.1);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(car, cyl(0.18, 0.18, 0.12, 10), M(0x222222), a * 0.45, 0.18, b * 0.6, 0, 0, Math.PI / 2));
      // all green... except one tree just starting to turn
      [[-7, -1.6], [-6, 2.6], [-3.6, -3], [7.4, 1.8], [-5.4, 5.2], [7.6, -2]].forEach(([x, z]) => tree(g, x, z, 'round', 0.9));
      tree(g, -1.2, -3.4, 'autumn', 1.0);
      // the overlook railing
      for (let k = 0; k < 6; k++) put(g, box(0.08, 0.6, 0.08), M(0x6b4a30), 0.6 + k * 0.8, 0.3, 2.6);
      put(g, box(4.2, 0.06, 0.06), M(0x6b4a30), 2.6, 0.58, 2.6);
      const thy = person(g, 'thy', 2.0, 0.8, 0.9);
      const minh = person(g, 'minh', 3.0, 1.1, -1.9);
      const ring = new THREE.Group();
      ring.position.set(0.25, 0.85, 0.45);
      minh.add(ring);
      ring.add(new THREE.Mesh(box(0.22, 0.16, 0.22), M(0x8a2a3a)));
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 14), M(0xe8c35a, { metalness: 0.8, roughness: 0.2, flatShading: false }));
      band.position.y = 0.12;
      ring.add(band);
      const sparkle = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), glowM(0xffffff, 3));
      sparkle.position.y = 0.2;
      ring.add(sparkle);
      const hh = hearts(g, 2.5, 2.0, 1.0, 7, 1.4);
      return {
        update(t, dt, cues) {
          const ck = cues ? cues[2] : 2.5;
          const cy = cues ? cues[3] : 6.5;
          const kneel = smooth(ck, ck + 0.8, t);
          minh.position.y = -0.22 * kneel;
          minh.rotation.x = 0.12 * kneel;
          ring.visible = t > ck + 0.4;
          ring.scale.setScalar(smooth(ck + 0.4, ck + 1, t));
          sparkle.rotation.y = t * 4;
          sparkle.scale.setScalar(1 + Math.abs(Math.sin(t * 6)) * 0.8);
          if (t > ck + 0.4) arm(minh, 0, -1.3, 0.1);
          else rest(minh);
          // Thy: hands to her face... then yes!
          if (t > ck + 1.2 && t < cy) {
            arm(thy, 0, -2.4, 0.5);
            arm(thy, 1, -2.4, 0.5);
            thy.position.y = 0;
          } else if (t >= cy) {
            cheer(thy, t);
          } else rest(thy);
          hh(t, smooth(cy, cy + 1, t));
        }
      };
    }
  },
  // 13 --------------------------------------------------------------------------
  {
    key: 'hagiang',
    shots: { wide: { az: 0.1, dist: 17, h: 7, look: [0, 1.6, 0] }, bike: { follow: 'bike', az: 0.9, dist: 4.5, h: 1.8 } },
    mood: 'sunset',
    title: { en: 'Hà Giang', vi: 'Hà Giang' },
    sub: { en: 'A trip they loved', vi: 'Chuyến đi hai bạn yêu nhất' },
    view: { az: 0.1, sweep: 0.7, dist: 17, height: 7 },
    build(g) {
      island(g, 10, 0x8ab060);
      // karst peaks and terraces
      [[-4.6, -4, 2.1, 6.4], [-1, -5.8, 1.7, 5.2], [3.4, -4.8, 2.4, 7.2], [6.6, -1.2, 1.6, 4.4], [-6.8, 0.6, 1.5, 4.2]].forEach(([x, z, r, h]) => {
        put(g, new THREE.ConeGeometry(r, h, 8), M(0x7f8a6a), x, h / 2, z);
        put(g, new THREE.IcosahedronGeometry(r * 0.45, 0), M(0x5f8a4a), x + 0.2, h * 0.55, z + r * 0.4);
      });
      for (let k = 0; k < 5; k++) put(g, cyl(3.4 - k * 0.5, 3.6 - k * 0.5, 0.18, 24, 1), M(k % 2 ? 0xd2ae4a : 0x9cb44a), 2.2, 0.09 + k * 0.18, 3.2);
      // pink buckwheat
      for (let k = 0; k < 40; k++) put(g, sph(0.12, 5, 4), M(0xe7a2c8), -5 + Math.random() * 3, 0.1, 2 + Math.random() * 4);
      // the road around the island and the motorbike
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2;
        put(g, box(1.1, 0.03, 1.15), M(0x55504b), Math.cos(a) * 8.2, 0.03, Math.sin(a) * 8.2, 0, -a, 0);
      }
      const bike = motorbike(g);
      const thy = person(bike, 'thy', 0, 0.06, 0, { seated: true, scale: 0.5, y: 0.3 });
      const minh = person(bike, 'minh', 0.03, -0.3, 0, { seated: true, scale: 0.5, y: 0.34 });
      arm(thy, 0, -1.15, -0.05);
      arm(thy, 1, -1.15, 0.05);
      const flag = put(bike, new THREE.PlaneGeometry(0.3, 0.2), M(0xda251d, { side: THREE.DoubleSide }), -0.12, 1.1, -0.52, 0, Math.PI / 2, 0);
      put(bike, cyl(0.01, 0.01, 0.6, 4), M(0xcccccc), -0.12, 0.85, -0.5);
      return {
        focus: { bike: () => bike.position.clone().add(new THREE.Vector3(0, 0.8, 0)) },
        update(t) {
          const a = t * 0.28;
          bike.position.set(Math.cos(a) * 8.2, 0.04, Math.sin(a) * 8.2);
          bike.rotation.y = -a;
          bike.rotation.z = 0.08;
          bike.children.forEach((c) => c.userData.wheel && (c.rotation.x += 0.2));
          flag.rotation.y = Math.PI / 2 + Math.sin(t * 9) * 0.25;
          if (Math.sin(t * 0.5) > 0.4) arm(minh, 0, -0.4, 1.4);
          else {
            arm(minh, 0, -1.3, 0.2);
            arm(minh, 1, -1.3, 0.2);
          }
        }
      };
    }
  },
  // 14 --------------------------------------------------------------------------
  {
    key: 'house',
    shots: { wide: { az: 0.3, dist: 13.5, h: 5, look: [0, 1.2, 0] }, paint: { az: 0.1, dist: 6.5, h: 2.4, look: [-1.4, 1.2, -0.8] }, laptop: { az: 0.7, dist: 5, h: 2.0, look: [-4.6, 0.9, 1.8] } },
    mood: 'day',
    stay: 14,
    title: { en: 'A little old house', vi: 'Một ngôi nhà nhỏ, cũ' },
    sub: { en: 'Fixed up with their own hands, one video at a time', vi: 'Tự tay sửa sang, học từng video một' },
    view: { az: 0.3, sweep: 0.55, dist: 13.5, height: 5 },
    build(g) {
      island(g, 9, 0x8cc063);
      // the house: grey and tired, getting a fresh coat of paint
      const hg = new THREE.Group();
      hg.position.set(-0.6, 0, -2.6);
      g.add(hg);
      put(hg, box(5, 2.6, 3), M(0xa7a39a), 0, 1.3, 0);
      const paint = put(hg, box(5.02, 2.6, 3.02), M(0xf3e7cf), 0, 1.3, 0);
      paint.scale.y = 0.01;
      const shape = new THREE.Shape();
      shape.moveTo(-1.8, 0);
      shape.lineTo(1.8, 0);
      shape.lineTo(0, 1.5);
      shape.lineTo(-1.8, 0);
      const rg = new THREE.ExtrudeGeometry(shape, { depth: 5.4, bevelEnabled: false });
      rg.translate(0, 0, -2.7);
      put(hg, rg, M(0x5a6a7a), 0, 2.6, 0, 0, Math.PI / 2, 0);
      put(hg, box(0.8, 1.4, 0.05), M(0x7a4a2a), 0.8, 0.7, 1.52);
      [-1.4, 2.0].forEach((x) => put(hg, box(0.8, 0.7, 0.05), glowM(0xbfe0ff, 0.3), x, 1.6, 1.52));
      // ladder, planks, toolbox, paint cans
      put(g, box(0.08, 3, 0.08), M(0xc9a27a), 2.2, 1.4, -0.9, 0.25, 0, 0);
      put(g, box(0.08, 3, 0.08), M(0xc9a27a), 2.8, 1.4, -0.9, 0.25, 0, 0);
      for (let k = 0; k < 6; k++) put(g, box(0.6, 0.05, 0.06), M(0xc9a27a), 2.5, 0.3 + k * 0.48, -0.86 + k * 0.12);
      [0, 1, 2].forEach((k) => put(g, box(2.4, 0.08, 0.25), M(0xd9b07a), 4.4, 0.05 + k * 0.09, 1.4 + k * 0.05, 0, 0.3, 0));
      put(g, box(0.6, 0.3, 0.3), M(0xc8302a), 3.6, 0.15, 2.6);
      [[-3.4, 0.4], [-3.0, 0.7]].forEach(([x, z]) => put(g, cyl(0.16, 0.16, 0.3, 10), M(0xe8e2d6), x, 0.15, z));
      // a laptop on a sawhorse with a how-to video playing
      put(g, box(1.2, 0.08, 0.35), M(0xc9a27a), -4.6, 0.7, 1.8);
      put(g, box(0.08, 0.7, 0.5), M(0x8a6a48), -5.1, 0.35, 1.8, 0, 0, 0.2);
      put(g, box(0.08, 0.7, 0.5), M(0x8a6a48), -4.1, 0.35, 1.8, 0, 0, -0.2);
      put(g, box(0.6, 0.03, 0.4), M(0x3a3a3a), -4.6, 0.76, 1.8);
      put(g, box(0.6, 0.38, 0.03), M(0x3a3a3a), -4.6, 0.95, 1.6, -0.2, 0, 0);
      put(g, box(0.5, 0.3, 0.01), glowM(0xe8333a, 0.9), -4.6, 0.95, 1.62, -0.2, 0, 0);
      const tri = new THREE.Shape();
      tri.moveTo(-0.06, -0.07);
      tri.lineTo(0.08, 0);
      tri.lineTo(-0.06, 0.07);
      put(g, new THREE.ShapeGeometry(tri), new THREE.MeshBasicMaterial({ color: 0xffffff }), -4.6, 0.95, 1.635, -0.2, 0, 0);
      const thy = person(g, 'thy', -1.6, -0.6, Math.PI);
      const roller = new THREE.Group();
      roller.position.set(0.25, 1.0, 0.35);
      thy.add(roller);
      roller.add(new THREE.Mesh(cyl(0.02, 0.02, 1.4, 5), M(0x6b4a30)));
      const rl = new THREE.Mesh(cyl(0.1, 0.1, 0.5, 10), M(0xf3e7cf));
      rl.position.y = 0.75;
      rl.rotation.z = Math.PI / 2;
      roller.add(rl);
      const minh = person(g, 'minh', 2.5, -0.5, Math.PI, { y: 1.5 });
      const hammer = new THREE.Group();
      hammer.position.set(-0.3, 0.6, 0.3);
      minh.userData.arms[0].add(hammer);
      hammer.add(new THREE.Mesh(box(0.05, 0.4, 0.05), M(0x8a5a36)));
      const head = new THREE.Mesh(box(0.22, 0.08, 0.08), M(0x555a60));
      head.position.y = -0.2;
      hammer.add(head);
      [[-6.6, -1], [6.6, -3]].forEach(([x, z]) => tree(g, x, z, 'round', 0.9));
      const hh = hearts(g, -0.6, 3.6, -1, 5, 1.6);
      return {
        update(t, dt, cues) {
          const k = smooth(0, cues ? cues[cues.length - 1] + 2 : 12, t);
          paint.scale.y = Math.max(0.01, k);
          paint.position.y = 1.3 * k;
          roller.position.y = 1.0 + Math.sin(t * 3) * 0.35;
          arm(thy, 0, -2.2 + Math.sin(t * 3) * 0.3, 0.2);
          arm(thy, 1, -2.2 + Math.sin(t * 3) * 0.3, 0.2);
          minh.position.y = 1.5;
          arm(minh, 0, -1.6 - Math.abs(Math.sin(t * 6)) * 0.9, 0.1);
          hh(t, smooth(cues ? cues[cues.length - 1] : 11, (cues ? cues[cues.length - 1] : 11) + 1.5, t));
        }
      };
    }
  },
  // 15 --------------------------------------------------------------------------
  {
    key: 'wedding',
    shots: { wide: { az: 0.05, dist: 13, h: 4.6, look: [0, 1.6, 0] }, close: { az: 0.1, dist: 5.5, h: 1.8, look: [0, 1.0, 0.3] } },
    mood: 'night',
    stay: 18,
    title: { en: 'Sài Gòn · Christmas 2026', vi: 'Sài Gòn · Giáng sinh 2026' },
    sub: { en: 'And now, a family', vi: 'Và giờ đây, một gia đình' },
    view: { az: 0.05, sweep: 0.45, dist: 13, height: 4.6, lookY: 1.6, push: 0.22 },
    build(g) {
      island(g, 9.5, 0x6f9a5a);
      // GEM Center, lit up for the night
      const gem = new THREE.Group();
      gem.position.set(0, 0, -5.4);
      g.add(gem);
      put(gem, box(7, 3.6, 2.4), M(0x2a2f3a), 0, 1.8, 0);
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 9; c++) put(gem, box(0.55, 0.45, 0.05), glowM(0xffd48a, 0.8 + ((r * 9 + c) % 3) * 0.3), -3 + c * 0.75, 0.5 + r * 0.85, 1.22);
      put(gem, box(7.3, 0.25, 2.6), M(0xe0b354, { metalness: 0.4 }), 0, 3.7, 0);
      // a Christmas tree with a star
      const xt = new THREE.Group();
      xt.position.set(-5.2, 0, -1.4);
      g.add(xt);
      [[1.4, 1.6, 0.9], [1.1, 1.4, 1.8], [0.75, 1.1, 2.6]].forEach(([r, h, y]) => put(xt, new THREE.ConeGeometry(r, h, 10), M(0x2f6b40), 0, y, 0));
      const orn = [0xf0507a, 0xffd05a, 0x7ad0ff];
      for (let k = 0; k < 16; k++) {
        const y = 0.6 + (k / 16) * 2.4;
        const r = 1.35 - (k / 16) * 0.9;
        const a = k * 2.4;
        put(xt, sph(0.09, 6, 5), glowM(orn[k % 3], 1.8), Math.cos(a) * r, y, Math.sin(a) * r);
      }
      const star = put(xt, new THREE.OctahedronGeometry(0.28, 0), glowM(0xffe08a, 3), 0, 3.4, 0);
      // fairy lights
      const p1 = pole(g, -6, 2.6, 3);
      const p2 = pole(g, 6, 2.6, 3);
      stringLights(g, p1, new THREE.Vector3(0, 3.6, -3.6), 14, 0.4);
      stringLights(g, p2, new THREE.Vector3(0, 3.6, -3.6), 14, 0.4);
      stringLights(g, p1, p2, 16, 0.6, 0xfff1c8);
      // the wooden box they will seal tonight, on a small table
      table(g, 0, -1.4, 1.0, 0.7, 0xf6efe2);
      put(g, box(0.5, 0.3, 0.35), M(0xb07a4a, { flatShading: false }), 0, 0.82, -1.4);
      put(g, box(0.52, 0.05, 0.37), M(0x8a5a36, { flatShading: false }), 0, 1.0, -1.4);
      // the bride and groom
      const thy = person(g, 'thy', 0.55, 0.2, -0.25, { recolor: { 0x2b2522: 0xfbf8f2 } });
      const veil = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
      veil.position.set(0, 1.1, -0.18);
      thy.add(veil);
      const minh = person(g, 'minh', -0.55, 0.2, 0.25, { recolor: { 0xf7f6f2: 0x1f2a44 } });
      const guests = [];
      [[-2.4, -0.6], [-3.0, 0.8], [-3.6, 2.2], [-4.2, 3.6], [2.4, -0.6], [3.0, 0.8], [3.6, 2.2], [4.2, 3.6]].forEach(([x, z]) => {
        // lined up along the aisle on both sides
        guests.push(person(g, 'guest', x, z, face(new THREE.Vector3(x, 0, z), new THREE.Vector3(0, 0, 0.4))));
      });
      const fw = fireworks(g, [new THREE.Vector3(-4, 10, -6), new THREE.Vector3(4, 11, -7), new THREE.Vector3(0, 12.5, -8)], [0xffd05a, 0xf0507a, 0xfff1c8]);
      const hh = hearts(g, 0, 2.0, 0.4, 8, 1.6);
      return {
        update(t, dt, cues) {
          fw(t);
          star.rotation.y = t * 1.2;
          star.scale.setScalar(1 + Math.sin(t * 3) * 0.1);
          guests.forEach((p, k) => (t > 1.5 ? cheer(p, t, k) : bob(p, t, k)));
          // hand in hand
          arm(minh, 1, -0.4, -0.2);
          arm(thy, 0, -0.4, -0.2);
          if (t > (cues && cues[1] !== undefined ? cues[1] : 6)) {
            arm(minh, 0, -0.2, 2.4 + Math.sin(t * 6) * 0.2);
            arm(thy, 1, -0.2, 2.4 + Math.sin(t * 6 + 1) * 0.2);
          } else {
            rest(minh);
            rest(thy);
            arm(minh, 1, -0.4, -0.2);
            arm(thy, 0, -0.4, -0.2);
          }
          hh(t, smooth(1, 2, t));
        }
      };
    }
  }
];
