/**
 * MINH & THY — HOBBY FULL-BLEED 3D GAMES
 *   runWoodChop3D      — 🪓 Timber! (Minh's wood chopper in Tahoe)
 *   runWoodChop3DV2    — 🪓 Timber! v2 (test): fell a tree, run to the next
 *   runGardenBloom3D   — 🌻 Thy's Garden Defense (garden vs. squirrels)
 */
import {
  THREE,
  addMountainRange,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D,
  applySunsetLook,
  shadowize,
  makePine,
  makeFluffyTree,
  makeStringLights,
  isCozy,
  makeChibi,
  makeDizzyStars,
  makeGestureHint,
  HINT_STEP_MS,
  makeSquirrel
} from './engine-3d.js?v=35';



// Claw scratches on a log: three slanted glowing streaks on the side facing the
// camera, faded out by fadeMarks() each frame.
const _markGeo = new THREE.BoxGeometry(0.06, 0.62, 0.02);
const _markDark = new THREE.Color(0x3a0a08);
function addMarks(seg, r, list) {
  const tilt = (Math.random() < 0.5 ? -1 : 1) * 0.5;
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(
      _markGeo,
      new THREE.MeshBasicMaterial({ color: 0xff3a1a, transparent: true, opacity: 0.95, depthWrite: false })
    );
    m.userData.cozyDone = true;
    m.position.set(-0.2 + i * 0.2, 0, r * 0.98 + 0.03);
    m.rotation.z = tilt;
    seg.add(m);
    list.push({ m, seg, t: 0 });
  }
}
function fadeMarks(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const k = list[i];
    k.t += dt;
    k.m.material.opacity = Math.max(0, 0.95 - k.t * 1.3);
    k.m.material.color.lerp(_markDark, Math.min(1, dt * 3));
    if (k.t > 0.75) {
      k.seg.remove(k.m);
      k.m.material.dispose();
      if (k.seg.userData && k.seg.userData.tempSlash && k.seg.children.length === 0 && k.seg.parent) {
        k.seg.parent.remove(k.seg);
      }
      list.splice(i, 1);
    }
  }
}

// ----------------------------------------------------------------------------
// The axe swing (both Timber! versions). A real chop in four beats:
//   wind-up  — the axe goes back over Minh's shoulder, he leans back and crouches
//   strike   — it whips down and across into the trunk, accelerating, his body
//              twisting into it, with a white swoosh arc behind the blade
//   impact   — `onImpact` fires (the trunk shudders, chips fly), the axe bites
//   recoil   — it bounces off the wood and settles with a little wobble
// Tapping fast skips most of the wind-up so the axe never lags behind the taps.
// ----------------------------------------------------------------------------
function makeAxeSwing(lumber, axePivot, body) {
  const UP = 1.0; // wind-up angle (axe back over the shoulder)
  const HIT = -1.7; // strike angle (blade into the trunk)
  const W = 0.07;
  const S = 0.055;
  const R = 0.26;
  let t = -1;
  let from = 0;
  let wind = W;
  let impacted = true;
  let onImpact = null;
  let idleT = 0;
  const bodyBase = body ? { ry: body.rotation.y, y: body.position.y, s: body.scale.x } : null;

  // swoosh trail: a fading arc swept by the blade
  const trail = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 1.12, 24, 1, -0.2, UP - HIT + 0.2),
    new THREE.MeshBasicMaterial({ color: 0xfffbea, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  trail.rotation.z = Math.PI / 2 + HIT;
  trail.position.copy(axePivot.position);
  trail.position.z += 0.05;
  trail.renderOrder = 5;
  lumber.add(trail);

  const easeOut = (x) => 1 - (1 - x) * (1 - x);
  const easeIn = (x) => x * x * x;

  return {
    start(cb) {
      onImpact = cb || null;
      from = axePivot.rotation.z;
      // mid-swing re-tap: only a short wind-up from wherever the axe is
      wind = t >= 0 && t < W + S + R ? 0.025 : W;
      t = 0;
      impacted = false;
    },
    get busy() {
      return t >= 0;
    },
    update(dt, clockT) {
      let ang;
      let lean = 0;
      let crouch = 0;
      let twist = 0;
      if (t < 0) {
        idleT += dt;
        ang = Math.sin(clockT * 3) * 0.08;
        trail.material.opacity = Math.max(0, trail.material.opacity - dt * 8);
      } else {
        t += dt;
        if (t < wind) {
          const k = easeOut(t / wind);
          ang = from + (UP - from) * k;
          lean = 0.1 * k;
          crouch = 0.05 * k;
          twist = -0.25 * k;
        } else if (t < wind + S) {
          const k = easeIn((t - wind) / S);
          ang = UP + (HIT - UP) * k;
          lean = 0.1 - 0.28 * k;
          crouch = 0.05 - 0.07 * k;
          twist = -0.25 + 0.6 * k;
          trail.material.opacity = 0.7 * Math.min(1, k * 2);
        } else {
          if (!impacted) {
            impacted = true;
            if (onImpact) onImpact();
          }
          const r = t - wind - S;
          // bounce off the wood, then settle back to the ready pose
          const settle = Math.min(1, r / R);
          ang = HIT + (0 - HIT) * easeOut(settle) + Math.sin(r * 34) * Math.exp(-r * 16) * 0.22;
          lean = -0.18 * (1 - settle);
          crouch = -0.02 * (1 - settle);
          twist = 0.35 * (1 - settle);
          trail.material.opacity = Math.max(0, 0.7 - r * 7);
          if (r >= R) t = -1;
        }
      }
      axePivot.rotation.z = ang;
      if (body) {
        body.rotation.z = -lean + (body.userData.twitch || 0);
        body.rotation.y = bodyBase.ry + twist;
        body.position.y = bodyBase.y - crouch * 0.6 + (body.userData.lift || 0);
        const bs = (body.userData.baseScale || bodyBase.s) * (body.userData.pop || 1) * (1 + (body.userData.breath || 0));
        body.scale.set(bs * (1 + crouch * 0.6), bs * (1 - crouch), bs * (1 + crouch * 0.6));
      }
    }
  };
}

// ----------------------------------------------------------------------------
// Minh's mood in Timber!: he starts with a small smile and gets happier the
// more he chops (small smile → smile → grin → huge grin with sparkles), and at
// TRANSFORM_AT logs he transforms. Four looks to choose from (?tf=):
//   golden  — Super Lumberjack: spiky glowing gold hair, golden aura, gold axe
//   bunyan  — Paul Bunyan: grows bigger, red flannel, beard, toque, giant axe, Babe the blue ox
//   forest  — Forest Guardian: antlers of branches with leaves, green aura, orbiting leaves, crystal axe
//   groom   — Groom Mode: tuxedo, bow tie, rose, golden axe with a ribbon, floating hearts
// and the evil ones (owner: "something more evil"), each with an evil face
// (angry brows, glowing eye slits, a fanged grin) and a cackle:
//   demon    — Demon Lumberjack: horns, tail, reddish skin, black shirt, fire aura, embers, black axe with a red-hot edge
//   darklord — Dark Lord of the Woods: hooded purple-black cloak, ghostly skin, green eyes, purple aura and wisps, a reaper blade
//   chainsaw — Chainsaw Maniac: wild hair, red goggles, red flannel, a rattling chainsaw instead of the axe, exhaust smoke
//   vampire  — Count Minh: pale skin, widow's peak, cape (black outside, red inside) with a tall collar, red eyes, bats circling
// and the manic ones (owner: "manic is the right word"): still Minh, just way too happy
//   frenzy   — wide eyes with pinprick pupils, raised brows, ear-to-ear grin, hair standing up, sweat, ghost axes
//   spiral   — spinning spiral eyes, tongue out, a whirlwind of sawdust and chips, ghost axes
//   unhinged — one huge eye and one squint, crooked brows, the grin, twitching, sweat
//   berserk  — glowing white eyes, angry brows, red flush, steam from his ears and head, twitching, a hot aura
// ----------------------------------------------------------------------------
const TRANSFORM_AT = 30;
const TF_KINDS = ['frenzy', 'spiral', 'unhinged', 'berserk', 'demon', 'darklord', 'chainsaw', 'vampire', 'golden', 'bunyan', 'forest', 'groom'];
const EVIL_KINDS = ['demon', 'darklord', 'chainsaw', 'vampire'];
const MANIC_KINDS = ['frenzy', 'spiral', 'unhinged', 'berserk'];

function makeGlowTexture(kind) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const g = c.getContext('2d');
  if (kind === 'flame') {
    const grd = g.createRadialGradient(32, 92, 4, 32, 80, 60);
    grd.addColorStop(0, 'rgba(255,255,255,0.95)');
    grd.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(32, 2);
    g.bezierCurveTo(58, 50, 62, 96, 32, 126);
    g.bezierCurveTo(2, 96, 6, 50, 32, 2);
    g.fill();
  } else {
    const grd = g.createRadialGradient(32, 64, 2, 32, 64, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 32, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeMinhMood(chibi, axe, opts = {}) {
  const headY = chibi.userData.headY || 1.3;
  const [mouth, teeth] = chibi.userData.happyFace || [];
  const frown = (chibi.userData.sadFace || [])[0];
  const mouthBase = mouth ? mouth.position.clone() : null;
  // a small closed smile for the early, quiet levels
  const small = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 14, Math.PI), new THREE.MeshBasicMaterial({ color: 0x3b2618 }));
  small.userData.cozyDone = true;
  small.rotation.z = Math.PI;
  small.position.set(0, headY - 0.1, 0.397);
  chibi.add(small);
  // sparkles that pop around his head when he's really happy
  const sparkTex = makeGlowTexture('dot');
  const sparks = [];
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xfff2a8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.scale.setScalar(0.18);
    chibi.add(sp);
    sparks.push({ sp, t: Math.random() * 2, a: (i / 5) * Math.PI * 2 });
  }

  let level = -99;
  let ouch = 0;
  let kind = null;
  let tfT = -1;
  const extras = []; // per-frame animators added by the transformation
  const api = { transformed: false, axeLocked: false };
  // once he's transformed nothing stops him: branches break on him instead of bonking
  Object.defineProperty(api, 'unstoppable', { get: () => api.transformed });

  // nonchalant to start with: flat "-_-" eyes and a flat mouth
  const flat = [];
  const happyEyeArcs = [];
  chibi.traverse((m) => {
    if (m.isMesh && m.geometry && m.geometry.type === 'TorusGeometry' && Math.abs(m.position.y - (headY + 0.02)) < 0.015) happyEyeArcs.push(m);
  });
  [[-0.15, headY + 0.02, 0.08], [0.15, headY + 0.02, 0.08], [0, headY - 0.11, 0.075]].forEach(([x, y, w]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.016, 0.01), new THREE.MeshBasicMaterial({ color: 0x3b2618 }));
    m.userData.cozyDone = true;
    m.position.set(x, y, 0.395);
    m.visible = false;
    chibi.add(m);
    flat.push(m);
  });
  function face(l) {
    if (!mouth || evil) return;
    const bored = l < 0;
    flat.forEach((m) => (m.visible = bored));
    happyEyeArcs.forEach((m) => (m.visible = !bored));
    if (bored) {
      mouth.visible = teeth.visible = small.visible = false;
      return;
    }
    small.visible = l <= 1;
    small.scale.set(l === 0 ? 0.7 : 1.15, l === 0 ? 0.7 : 1.15, 1);
    mouth.visible = l >= 2;
    teeth.visible = l >= 3;
    const s = l === 2 ? 0.7 : l === 3 ? 1 : 1.22;
    mouth.scale.set(s, s, 1);
    teeth.scale.set(s, 1, 1);
    mouth.position.y = mouthBase.y - (s - 1) * 0.03;
  }

  api.setChops = (n) => {
    // with the Berserk ramp: nonchalant 0–5, slight smile 6–10, smile 11–15, open smile 16–20, big grin 21+
    const l = RAMP ? (n < 6 ? -1 : n < 11 ? 0 : n < 16 ? 1 : n < 21 ? 2 : 3) : n < 6 ? 0 : n < 14 ? 1 : n < 22 ? 2 : n < TRANSFORM_AT ? 3 : 4;
    if (l !== level) {
      level = l;
      if (!ouch) face(l);
    }
    if (RAMP) {
      let st = 0;
      RAMP_AT.forEach((at, i) => {
        if (n >= at) st = i + 1;
      });
      for (let s2 = stage + 1; s2 <= st; s2++) setStage(s2);
      return;
    }
    if (n >= TRANSFORM_AT && !api.transformed) api.transform(opts.kind || 'berserk');
  };
  api.ouch = () => {
    if (evil) return;
    ouch = 0.7;
    if (mouth) {
      mouth.visible = teeth.visible = small.visible = false;
      if (frown) frown.visible = true;
    }
  };

  // ---- Berserk, in phases (owner: "the transformation seems a bit sudden") ----
  // Instead of snapping into Berserk at 30 logs, it creeps up on him:
  //   1 · 24 logs "a twitch"       a first wisp of steam from his ears, a hint of red, the odd twitch
  //   2 · 26 logs "losing it"      the grin turns manic, brows start to slant, hair starts to stand up
  //   3 · 28 logs "about to blow"  eyes snap open and glow, brows fully angry, the aura flickers, the axe heats up
  //   4 · 30 logs  BERSERK         a 0.8 s charge-up (hair shoots up, aura swells, shaking) then the flash
  //   5 · 40 logs "overdrive"      a taller red aura, steam jets, white-hot axe, embers
  const RAMP = (opts.kind || 'berserk') === 'berserk';
  // twitch, losing it, about to blow, BERSERK, overdrive, possessed, DEMON (wings + claws), inferno
  const RAMP_AT = [26, 28, 30, 32, 42, 48, 54, 62];
  let stage = 0;
  let charge = -1;
  const K = { flush: 0, steam: 0, top: 0, brows: 0, eyes: 0, spikes: 0, aura: 0, heat: 0, twitch: 0, ember: 0, horns: 0, demon: 0, wings: 0, hover: 0, fire: 0 };
  const T = Object.assign({}, K);
  let rig = null;
  function buildRig() {
    const markD = (m) => {
      m.userData.cozyDone = true;
      return m;
    };
    const fade = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0 });
    const r = { happyEyes: [], glow: [], brows: [], flush: [], spikes: [], steam: [], aura: [], embers: [] };
    chibi.traverse((m) => {
      if (m.isMesh && m.geometry && m.geometry.type === 'TorusGeometry' && Math.abs(m.position.y - (headY + 0.02)) < 0.015) r.happyEyes.push(m);
    });
    [-1, 1].forEach((sd) => {
      const e = chibi.add(markD(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), fade(0xfffbe8)))) && chibi.children[chibi.children.length - 1];
      e.scale.set(1.3, 0.5, 0.3);
      e.position.set(sd * 0.15, headY + 0.03, 0.394);
      e.rotation.z = sd * 0.35;
      const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xfff1b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      g.scale.setScalar(0.3);
      g.position.set(sd * 0.15, headY + 0.03, 0.43);
      chibi.add(g);
      r.glow.push(e, g);
      const b = markD(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x1a0f0c })));
      b.visible = false;
      b.userData.sd = sd;
      chibi.add(b);
      r.brows.push(b);
      const f = markD(new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), fade(0xff3b2a)));
      f.position.set(sd * 0.22, headY - 0.06, 0.37);
      f.rotation.y = sd * 0.45;
      chibi.add(f);
      r.flush.push(f);
    });
    // the manic grin (shown from phase 2)
    const grin = new THREE.Group();
    const gm = markD(new THREE.Mesh(new THREE.CircleGeometry(0.14, 28, Math.PI * 1.02, Math.PI * 0.96), new THREE.MeshBasicMaterial({ color: 0x3a0d0b })));
    gm.position.set(0, headY - 0.075, 0.402);
    gm.scale.set(1.25, 0.95, 1);
    const top = markD(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff })));
    top.position.set(0, headY - 0.095, 0.406);
    const bot = markD(new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff })));
    bot.position.set(0, headY - 0.19, 0.404);
    grin.add(gm, top, bot);
    for (let i = -4; i <= 4; i++) {
      const gap = markD(new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.04), new THREE.MeshBasicMaterial({ color: 0xcfc6be })));
      gap.position.set(i * 0.033, headY - 0.095, 0.407);
      grin.add(gap);
    }
    grin.visible = false;
    chibi.add(grin);
    r.grin = grin;
    // hair standing on end, one spike after another
    const hm = hairMeshes()[0];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
      const n = new THREE.Vector3(Math.cos(a) * (0.5 + Math.random() * 0.4), 0.5 + Math.random() * 0.5, Math.sin(a) * 0.7 - 0.25).normalize();
      const pivot = new THREE.Group();
      pivot.position.set(0, headY, 0).addScaledVector(n, 0.4);
      pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.055 + Math.random() * 0.03, 0.26 + Math.random() * 0.22, 5), hm ? hm.material : std(0x1c1512));
      c.position.y = 0.1;
      pivot.add(c);
      pivot.scale.setScalar(0.001);
      chibi.add(pivot);
      r.spikes.push({ pivot, at: i / 16 });
    }
    // steam: ears and the top of his head
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      chibi.add(sp);
      r.steam.push({ sp, t: i / 12, sd: i % 3 === 0 ? 0 : i % 3 === 1 ? -1 : 1 });
    }
    // the hot aura
    const flame = makeGlowTexture('flame');
    for (let i = 0; i < 7; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flame, color: 0xff7a3a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      const a = (i / 7) * Math.PI * 2;
      sp.position.set(Math.cos(a) * 0.32, 1.1, Math.sin(a) * 0.32 - 0.1);
      sp.renderOrder = -1;
      chibi.add(sp);
      r.aura.push({ sp, ph: Math.random() * 6 });
    }
    // embers (overdrive)
    for (let i = 0; i < 9; i++) {
      const m = markD(new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0 })));
      chibi.add(m);
      r.embers.push({ m, a: (i / 9) * Math.PI * 2, y: Math.random() });
    }
    // ---- demon parts (phases 6–8), hidden until then ----
    const hornMat = std(0x3a0d10, 0x6a0a0a, 0.5);
    r.horns = [];
    [-1, 1].forEach((sd) => {
      const g = new THREE.Group();
      g.position.set(sd * 0.25, headY + 0.36, 0.06);
      g.rotation.z = -sd * 0.45;
      const base = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 10), hornMat);
      base.position.y = 0.2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 10), hornMat);
      tip.position.set(sd * 0.12, 0.47, 0);
      tip.rotation.z = -sd * 0.7;
      g.add(base, tip);
      g.scale.setScalar(0.001);
      chibi.add(g);
      r.horns.push(g);
    });
    const tail = new THREE.Group();
    const tailSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.55, 6), hornMat);
    tailSeg.position.y = 0.27;
    const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), std(0x8e0f16, 0x5a0008, 0.4));
    tailTip.position.y = 0.6;
    tail.add(tailSeg, tailTip);
    tail.position.set(0, 0.55, -0.22);
    tail.rotation.x = -1.0;
    tail.scale.setScalar(0.001);
    chibi.add(tail);
    r.tail = tail;
    // bat wings: a membrane with finger bones, opening out from his back
    const ws = new THREE.Shape();
    ws.moveTo(0, 0);
    ws.lineTo(0.22, 0.32);
    ws.lineTo(0.52, 0.5);
    ws.lineTo(0.88, 0.48);
    ws.lineTo(0.78, 0.3);
    ws.lineTo(0.7, 0.32);
    ws.lineTo(0.6, 0.12);
    ws.lineTo(0.5, 0.15);
    ws.lineTo(0.4, -0.02);
    ws.lineTo(0.28, 0.02);
    ws.lineTo(0.16, -0.12);
    ws.lineTo(0, 0);
    const wingGeo = new THREE.ShapeGeometry(ws);
    const membrane = std(0x4a0c14, 0x2a0006, 0.4);
    membrane.side = THREE.DoubleSide;
    r.wings = [];
    [-1, 1].forEach((sd) => {
      const pivot = new THREE.Group();
      pivot.position.set(sd * 0.1, 1.02, -0.2);
      const w = new THREE.Mesh(wingGeo, membrane);
      w.scale.set(sd * 1.9, 1.9, 1);
      pivot.add(w);
      [[0.22, 0.32], [0.52, 0.5], [0.88, 0.48]].forEach(([x, y]) => {
        const len = Math.hypot(x, y) * 1.9;
        const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, len, 5), hornMat);
        bone.position.set((sd * x * 1.9) / 2, (y * 1.9) / 2, 0.005);
        bone.rotation.z = -Math.atan2(sd * x, y);
        pivot.add(bone);
      });
      pivot.scale.setScalar(0.001);
      chibi.add(pivot);
      r.wings.push({ pivot, sd });
    });
    // claws, swapped in for the axe at phase 7
    const claw = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), std(0x7a141c, 0x3a0006, 0.3));
    palm.position.y = 0.62;
    claw.add(palm);
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.42, 6), std(0x15090a, 0x3a0006, 0.3));
      c.position.set(-0.075 + i * 0.05, 0.86, (i % 2) * 0.02);
      c.rotation.z = -0.25 + i * 0.05;
      claw.add(c);
    }
    claw.visible = false;
    axe.pivot.add(claw);
    r.claw = claw;
    // flames licking around his feet (inferno)
    r.fire = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flame, color: 0xff5a1a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      const a = (i / 6) * Math.PI * 2;
      sp.position.set(Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3);
      chibi.add(sp);
      r.fire.push({ sp, ph: Math.random() * 6 });
    }
    // materials that turn demonic (cloned so other Minhs are untouched)
    r.skin = [];
    r.shirt = [];
    chibi.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.color) return;
      const hex = o.material.color.getHex();
      if (hex === 0xf6c596 || hex === 0xf7f6f2) {
        o.material = o.material.clone();
        (hex === 0xf6c596 ? r.skin : r.shirt).push({ m: o.material, from: new THREE.Color(hex) });
      }
    });
    return r;
  }
  const PHASES = [
    { flush: 0, steam: 0, top: 0, brows: 0, eyes: 0, spikes: 0, aura: 0, heat: 0, twitch: 0, ember: 0 },
    { flush: 0.15, steam: 0.3, top: 0, brows: 0, eyes: 0, spikes: 0, aura: 0, heat: 0, twitch: 0.35, ember: 0 },
    { flush: 0.3, steam: 0.55, top: 0, brows: 0.5, eyes: 0, spikes: 0.3, aura: 0, heat: 0.15, twitch: 0.6, ember: 0 },
    { flush: 0.45, steam: 0.8, top: 0.3, brows: 1, eyes: 0.55, spikes: 0.65, aura: 0.3, heat: 0.45, twitch: 0.85, ember: 0 },
    { flush: 0.55, steam: 1, top: 1, brows: 1, eyes: 1, spikes: 1, aura: 1, heat: 0.75, twitch: 1, ember: 0 },
    { flush: 0.62, steam: 1.35, top: 1.4, brows: 1, eyes: 1.2, spikes: 1.15, aura: 1.5, heat: 1, twitch: 1.2, ember: 1 },
    // 6 · possessed: horns push through his hair, his skin and shirt darken to red, his eyes turn red, a tail
    { flush: 0.4, steam: 1.1, top: 1.2, brows: 1, eyes: 1.2, spikes: 1.15, aura: 1.6, heat: 1, twitch: 1, ember: 1.2, horns: 1, demon: 0.6, wings: 0, hover: 0, fire: 0 },
    // 7 · DEMON: bat wings burst open, he throws the axe away and rips into the wood with his claws
    { flush: 0.2, steam: 0.8, top: 0.8, brows: 1, eyes: 1.3, spikes: 1.2, aura: 1.8, heat: 1, twitch: 0.7, ember: 1.5, horns: 1.15, demon: 1, wings: 1, hover: 0, fire: 0 },
    // 8 · inferno: he hovers off the ground on beating wings, flames lick around his feet
    { flush: 0.2, steam: 0.8, top: 0.8, brows: 1, eyes: 1.4, spikes: 1.25, aura: 2.1, heat: 1, twitch: 0.5, ember: 2, horns: 1.25, demon: 1, wings: 1.15, hover: 1, fire: 1 }
  ];
  // ---- more animation: transition "cutscenes", arms, claws, breathing ----
  // Each big phase change plays a short animation instead of things just
  // fading in: Berserk (arms flex up, head back), possessed (clutches his head,
  // shakes, horns burst out), DEMON (crouches, wings burst open with a big flap,
  // arms spread in a roar, claws shoot out of his hands), inferno (crouch, big
  // wing downbeat, lifts off with a ring of fire). In demon form he slashes with
  // alternating arms and breathes heavily; a dark pulse ring marks each change.
  const arms = chibi.userData.arms || [];
  const armT = arms.map((a) => ({ z: a.userData.rest, x: 0 }));
  let anim = null; // { s, t, dur }
  let slashI = 0;
  const slashes = arms.map(() => -1);
  const armClaws = [];
  const pulses = [];
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const bump = (x, a, b) => (x < a || x > b ? 0 : Math.sin(((x - a) / (b - a)) * Math.PI));
  function pulse(color, size) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.userData.cozyDone = true;
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.04;
    chibi.add(m);
    pulses.push({ m, t: 0, size });
  }
  function growArmClaws() {
    arms.forEach((a) => {
      const g = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.26, 6), std(0x15090a, 0x3a0006, 0.3));
        c.rotation.x = Math.PI; // pointing down, out of the hand
        c.position.set(-0.04 + i * 0.04, -0.45, 0.04);
        g.add(c);
      }
      g.scale.setScalar(0.001);
      a.add(g);
      armClaws.push(g);
    });
  }
  function startAnim(s) {
    const dur = { 4: 0.8, 6: 1.1, 7: 1.3, 8: 1.0 }[s];
    if (!dur) return;
    anim = { s, t: 0, dur };
    if (s === 6) pulse(0xb3001e, 3);
    if (s === 7) {
      pulse(0x9e0016, 4);
      growArmClaws();
    }
    if (s === 8) pulse(0xff6a1a, 5);
  }
  api.onChop = () => {
    if (!api.claws || !arms.length) return;
    // slash with alternating arms
    slashes[slashI % arms.length] = 0;
    slashI++;
  };
  function animateBody(dt, t) {
    // default arm pose
    arms.forEach((a, i) => {
      armT[i].z = a.userData.rest;
      armT[i].x = 0;
    });
    let roar = 0;
    let crouch = 0;
    if (anim) {
      anim.t += dt;
      const k = anim.t / anim.dur;
      const s = anim.s;
      if (s === 4) {
        // flexing: arms up, fists clenched, head thrown back
        const up = bump(k, 0, 1.05);
        arms.forEach((a, i) => {
          armT[i].z = a.userData.side * (0.25 + up * 2.3);
          armT[i].x = -up * 0.3;
        });
        roar = up * 0.25;
      } else if (s === 6) {
        // clutches his head and shakes; the horns burst out at 45%
        const clutch = bump(k, 0, 1.1);
        arms.forEach((a, i) => {
          armT[i].z = a.userData.side * (0.25 + clutch * 2.5);
          armT[i].x = -clutch * 0.9;
        });
        chibi.userData.twitch = (chibi.userData.twitch || 0) + Math.sin(t * 80) * 0.08 * clutch;
        const pop = k > 0.45 ? 1 + Math.sin(Math.min(1, (k - 0.45) / 0.3) * Math.PI) * 0.6 : 0.001;
        rig.horns.forEach((h) => h.scale.setScalar(Math.max(0.001, pop * Math.max(0.3, K.horns))));
      } else if (s === 7) {
        // crouch … then the wings burst open, arms spread wide, a roar
        crouch = bump(k, 0, 0.45) * 0.22;
        const burst = k > 0.35 ? ease((k - 0.35) / 0.25) : 0;
        const over = k > 0.35 ? 1 + Math.sin(Math.min(1, (k - 0.35) / 0.4) * Math.PI) * 0.4 : 0.001;
        rig.wings.forEach((w) => {
          w.pivot.scale.setScalar(Math.max(0.001, burst * over));
          w.pivot.rotation.y = w.sd * (0.2 + burst * 0.9 - bump(k, 0.6, 0.85) * 0.8); // one huge flap
        });
        const spread = bump(k, 0.35, 1.05);
        arms.forEach((a, i) => {
          armT[i].z = a.userData.side * (0.25 + spread * 1.5);
          armT[i].x = -spread * 0.2;
        });
        roar = spread * 0.3;
        armClaws.forEach((c) => c.scale.setScalar(Math.max(0.001, ease((k - 0.55) / 0.2) * (1 + bump(k, 0.55, 0.8) * 0.4))));
      } else if (s === 8) {
        // crouch, one giant wing downbeat, lift off, arms up in triumph
        crouch = bump(k, 0, 0.35) * 0.25;
        rig.wings.forEach((w) => (w.pivot.rotation.y = w.sd * (1.2 - bump(k, 0.25, 0.6) * 1.4)));
        const up = bump(k, 0.4, 1.1);
        arms.forEach((a, i) => {
          armT[i].z = a.userData.side * (0.25 + up * 2.6);
        });
        roar = up * 0.2;
      }
      if (anim.t >= anim.dur) anim = null;
    }
    // claw slashes: the arm whips up and rakes down across the trunk
    slashes.forEach((st, i) => {
      if (st < 0) return;
      slashes[i] = st + dt;
      const k = slashes[i] / 0.22;
      const a = arms[i];
      const up = k < 0.35 ? ease(k / 0.35) : 1 - ease((k - 0.35) / 0.65);
      armT[i].z = a.userData.side * (0.25 + up * 2.4);
      armT[i].x = -up * 0.6 - (k > 0.35 ? (1 - up) * 0.5 : 0);
      if (k >= 1) slashes[i] = -1;
    });
    // ease the arms toward their pose
    const kk = Math.min(1, dt * 18);
    arms.forEach((a, i) => {
      a.rotation.z += (armT[i].z - a.rotation.z) * kk;
      a.rotation.x += (armT[i].x - a.rotation.x) * kk;
    });
    // heavy breathing in demon form; head thrown back when roaring; crouching
    const demonish = Math.min(1, K.demon);
    chibi.userData.breath = Math.sin(t * 3.2) * 0.025 * demonish;
    chibi.rotation.x = -roar;
    chibi.userData.lift = (chibi.userData.lift || 0) - crouch;
    // expanding pulse rings
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += dt;
      const k = p.t / 0.8;
      p.m.scale.setScalar(0.3 + k * p.size);
      p.m.material.opacity = 0.8 * (1 - k);
      if (k >= 1) {
        chibi.remove(p.m);
        pulses.splice(i, 1);
      }
    }
  }
  function setStage(s) {
    if (s <= stage) return;
    stage = s;
    Object.assign(T, PHASES[s]);
    if (s >= 2) {
      evil = true; // the happy mouth stays hidden from now on
      if (mouth) mouth.visible = teeth.visible = false;
      small.visible = false;
      rig.grin.visible = true;
      rig.brows.forEach((b) => (b.visible = true));
    }
    if (s >= 3) api.axeLocked = true;
    if (s === 4) {
      // the charge-up: everything rushes in over 0.8 s, then the flash
      charge = 0;
      api.transformed = true;
      api.manic = true;
      api.kind = kind = 'berserk';
    }
    if (s === 7) {
      // he tosses the axe away (it spins off into the forest) and uses his claws
      api.claws = true;
      const world = chibi.parent && chibi.parent.parent;
      if (world) {
        const thrown = new THREE.Group();
        [axe.handle, axe.blade].forEach((src) => thrown.add(src.clone()));
        axe.pivot.updateMatrixWorld(true);
        axe.pivot.matrixWorld.decompose(thrown.position, thrown.quaternion, thrown.scale);
        world.add(thrown);
        let life = 0;
        const v = new THREE.Vector3(-2.5, 7, -3);
        extras.push((dt2) => {
          if (!thrown.parent) return;
          life += dt2;
          v.y -= 18 * dt2;
          thrown.position.addScaledVector(v, dt2);
          thrown.rotation.z += dt2 * 14;
          if (life > 1.6) world.remove(thrown);
        });
      }
      axe.handle.visible = false;
      axe.blade.visible = false;
      rig.claw.visible = false; // the claws come out of his own hands (see growArmClaws)
      // the swoosh turns into three red claw marks
      const lumberG = chibi.parent;
      if (lumberG) {
        lumberG.children.forEach((c) => {
          if (c.isMesh && c.geometry && c.geometry.type === 'RingGeometry') {
            c.material.color.setHex(0xff2a2a);
            [-0.12, 0.12].forEach((dz) => {
              const m = c.clone();
              m.material = c.material;
              m.scale.setScalar(1 + dz);
              lumberG.add(m);
            });
          }
        });
      }
    }
    startAnim(s);
    if (opts.onStage) opts.onStage(s);
  }
  function updateRig(dt, t) {
    const k = Math.min(1, dt * 3);
    let surge = 0;
    if (charge >= 0) {
      charge += dt;
      surge = Math.min(1, charge / 0.8);
      if (charge >= 0.8) {
        charge = -1;
        if (opts.onTransform) opts.onTransform('berserk');
      }
    }
    Object.keys(K).forEach((key) => (K[key] += (T[key] - K[key]) * (charge >= 0 ? Math.min(1, dt * 1.6) : k)));
    rig.flush.forEach((f) => (f.material.opacity = K.flush));
    rig.glow.forEach((g, i) => {
      g.material.opacity = Math.min(1, K.eyes) * (i % 2 ? 0.95 : 1) * (stage === 3 ? 0.75 + Math.sin(t * 20) * 0.25 : 1);
    });
    if (K.eyes > 0.15) rig.happyEyes.forEach((m) => (m.visible = false));
    rig.brows.forEach((b) => {
      const sd = b.userData.sd;
      b.position.set(sd * 0.14, headY + 0.13 - K.brows * 0.02, 0.386);
      b.rotation.z = sd * 0.5 * K.brows;
    });
    rig.spikes.forEach((s) => {
      // each spike pops up when the "hair level" passes it, with a little overshoot
      const x = Math.max(0, Math.min(1.2, (K.spikes - s.at * 0.85) * 3.2));
      const v = x <= 0 ? 0.001 : x < 1 ? x + Math.sin(x * Math.PI) * 0.25 : 1 + (x - 1) * 0.5;
      s.pivot.scale.set(v, v * (1 + surge * 0.3 * Math.sin(t * 40)), v);
    });
    rig.steam.forEach((p) => {
      const amt = p.sd === 0 ? K.top : K.steam;
      p.t += dt * (1.1 + amt * 0.6);
      const kk = p.t % 1;
      const x0 = p.sd * 0.44;
      const y0 = p.sd === 0 ? headY + 0.5 : headY;
      p.sp.position.set(x0 + p.sd * kk * 0.35, y0 + kk * 0.6 * (0.7 + amt * 0.4), 0);
      p.sp.scale.setScalar((0.14 + kk * 0.4) * (0.6 + amt * 0.5));
      p.sp.material.opacity = Math.sin(kk * Math.PI) * Math.min(0.9, amt * 0.8);
    });
    rig.aura.forEach((a) => {
      const h = 2.3 * (0.6 + K.aura * 0.4) + surge * 0.6;
      const fl = 1 + Math.sin(t * 9 + a.ph) * 0.12;
      a.sp.scale.set(0.9 * (2 - fl), h * fl, 1);
      a.sp.position.y = h * 0.48;
      // phase 3 flickers on and off, like it can't hold it in
      const flicker = stage === 3 ? (Math.sin(t * 13 + a.ph) > 0.2 ? 1 : 0.15) : 1;
      a.sp.material.opacity = Math.min(0.6, K.aura * 0.45) * flicker * (0.85 + Math.sin(t * 13 + a.ph) * 0.15);
      a.sp.material.color.setHex(stage >= 5 ? 0xff4422 : 0xff7a3a);
      if (K.demon > 0.01) a.sp.material.color.lerp(new THREE.Color(0x9e0016), Math.min(1, K.demon));
    });
    if (K.horns > 0.01 || K.demon > 0.01 || K.wings > 0.01) {
      // horns and tail grow, skin and shirt redden, eyes turn red
      rig.horns.forEach((h) => h.scale.setScalar(Math.max(0.001, K.horns)));
      rig.tail.scale.setScalar(Math.max(0.001, K.horns));
      rig.tail.rotation.z = Math.sin(t * 3) * 0.4;
      rig.skin.forEach((o) => o.m.color.copy(o.from).lerp(new THREE.Color(0xc4473a), K.demon * 0.8));
      rig.shirt.forEach((o) => o.m.color.copy(o.from).lerp(new THREE.Color(0x2a1216), K.demon));
      rig.glow.forEach((g) => g.material.color.lerp(new THREE.Color(0xff2a1a), Math.min(1, K.demon) * 0.2));
      // wings open out, then beat (faster when hovering)
      rig.wings.forEach((w) => {
        w.pivot.scale.setScalar(Math.max(0.001, K.wings));
        const beat = Math.sin(t * (5 + K.hover * 5)) * (0.25 + K.hover * 0.2);
        w.pivot.rotation.y = w.sd * (0.55 + beat);
        w.pivot.rotation.z = w.sd * 0.15;
      });
      chibi.userData.lift = K.hover * (0.45 + Math.sin(t * (5 + K.hover * 5)) * 0.08);
      rig.fire.forEach((f) => {
        const fl = 1 + Math.sin(t * 11 + f.ph) * 0.2;
        f.sp.scale.set(0.5 * (2 - fl), 0.9 * fl, 1);
        f.sp.position.y = 0.3 - chibi.userData.lift * 0.6;
        f.sp.material.opacity = K.fire * 0.6;
      });
    }
    rig.embers.forEach((e, i) => {
      const a = e.a + t * 2.4;
      e.y = (e.y + dt * 0.5) % 1;
      e.m.position.set(Math.cos(a) * 0.6, 0.3 + e.y * 1.8, Math.sin(a) * 0.6);
      e.m.material.opacity = K.ember * Math.sin(e.y * Math.PI);
    });
    // the axe heats up: dull red → orange → white-hot
    const bm = axe.blade.material;
    if (stage >= 3 && bm && bm.emissive) {
      const c = new THREE.Color(0xff2a10).lerp(new THREE.Color(0xffe6b0), Math.max(0, K.heat - 0.5) * 2);
      bm.emissive.copy(c);
      bm.emissiveIntensity = K.heat * 1.8 * (0.9 + Math.sin(t * 7) * 0.1);
    }
    // twitches come more and more often; during the charge-up he shakes
    if (K.twitch > 0.02 || surge > 0) {
      twitchT -= dt;
      if (twitchT < -0.12) twitchT = (2.6 - K.twitch * 1.8) * (0.5 + Math.random());
      const amp = 0.09 * Math.min(1.2, K.twitch);
      chibi.userData.twitch = (twitchT < 0 ? Math.sin(t * 90) * amp : 0) + (charge >= 0 ? Math.sin(t * 70) * 0.06 * surge : 0);
    }
    animateBody(dt, t);
  }

  // ---- the transformations -------------------------------------------------
  const add = (mesh, parent = chibi) => {
    parent.add(mesh);
    return mesh;
  };
  const std = (c, e, ei) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: e || 0, emissiveIntensity: ei || 0 });
  const hairMeshes = () => {
    const out = [];
    chibi.traverse((o) => {
      if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x1c1512) out.push(o);
    });
    return out;
  };
  const topMeshes = () => {
    const out = [];
    chibi.traverse((o) => {
      if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xf7f6f2) out.push(o);
    });
    return out;
  };
  function aura(color, count, h) {
    const tex = makeGlowTexture('flame');
    const list = [];
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
      const a = (i / count) * Math.PI * 2;
      sp.position.set(Math.cos(a) * 0.32, h * 0.5, Math.sin(a) * 0.32 - 0.1);
      sp.scale.set(0.9, h, 1);
      sp.renderOrder = -1;
      chibi.add(sp);
      list.push({ sp, a, ph: Math.random() * 6 });
    }
    extras.push((dt, t) =>
      list.forEach((f) => {
        const k = 1 + Math.sin(t * 9 + f.ph) * 0.12;
        f.sp.scale.set(0.9 * (2 - k), h * k, 1);
        f.sp.material.opacity = 0.42 + Math.sin(t * 13 + f.ph) * 0.12;
      })
    );
  }
  function orbiters(make, n, r, y, speed) {
    const items = [];
    for (let i = 0; i < n; i++) {
      const m = make(i);
      chibi.add(m);
      items.push({ m, a: (i / n) * Math.PI * 2, y: y + (i % 3) * 0.35 });
    }
    extras.push((dt, t) =>
      items.forEach((o, i) => {
        const a = o.a + t * speed;
        o.m.position.set(Math.cos(a) * r, o.y + Math.sin(t * 2 + i) * 0.12, Math.sin(a) * r);
        o.m.rotation.set(t * 2 + i, t * 3, 0);
      })
    );
  }

  // the evil face: hide the happy eyes and mouth, add angry brows, glowing eye
  // slits and a wide grin with zigzag teeth and two fangs
  let evil = false;
  function evilFace(eyeColor, crazy) {
    evil = true;
    chibi.traverse((o) => {
      if (o.isMesh && o.geometry && o.geometry.type === 'TorusGeometry' && Math.abs(o.position.y - (headY + 0.02)) < 0.015) o.visible = false;
    });
    if (mouth) mouth.visible = teeth.visible = false;
    small.visible = false;
    const flat = (c) => {
      const m = new THREE.MeshBasicMaterial({ color: c });
      return m;
    };
    const mark = (m) => {
      m.userData.cozyDone = true;
      return m;
    };
    [-1, 1].forEach((sd) => {
      const brow = add(mark(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.032, 0.02), flat(0x1a0f0c))));
      brow.position.set(sd * 0.14, headY + 0.11, 0.388);
      brow.rotation.z = sd * 0.5;
      const eye = add(mark(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), flat(eyeColor))));
      const big = crazy && sd > 0 ? 1.5 : 1;
      eye.scale.set(1.25 * big, 0.45 * big, 0.3);
      eye.position.set(sd * 0.15, headY + 0.025, 0.392);
      eye.rotation.z = sd * 0.35;
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: eyeColor, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.scale.setScalar(0.26);
      glow.position.set(sd * 0.15, headY + 0.025, 0.42);
      chibi.add(glow);
    });
    const grin = add(mark(new THREE.Mesh(new THREE.CircleGeometry(0.115, 24, Math.PI * 1.08, Math.PI * 0.84), flat(0x2a0a0a))));
    grin.position.set(0, headY - 0.085, 0.4);
    grin.scale.set(1.15, 0.8, 1);
    for (let i = 0; i < 7; i++) {
      const tooth = add(mark(new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.034, 4), flat(0xfffbf0))));
      tooth.rotation.z = Math.PI;
      tooth.position.set(-0.09 + i * 0.03, headY - 0.1, 0.407);
    }
    [-1, 1].forEach((sd) => {
      const fang = add(mark(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 5), flat(0xffffff))));
      fang.rotation.z = Math.PI;
      fang.position.set(sd * 0.06, headY - 0.115, 0.409);
    });
  }
  function skinTint(c) {
    chibi.traverse((o) => {
      if (o.isMesh && o.material && o.material.emissive && o.material.color && o.material.color.getHex() === 0xf6c596) {
        o.material = o.material.clone();
        o.material.color.setHex(c);
        o.material.emissive = new THREE.Color(c).multiplyScalar(0.3);
      }
    });
  }

  // ---- manic helpers (owner: "manic is the right word") ---------------------
  let manic = false;
  let twitchy = false;
  let twitchT = 0;
  const markD = (m) => {
    m.userData.cozyDone = true;
    return m;
  };
  const flatM = (c, extra) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, extra || {}));
  const spiralTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#fffdf6';
    g.beginPath();
    g.arc(64, 64, 62, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#1a120e';
    g.lineWidth = 9;
    g.beginPath();
    for (let a = 0; a < Math.PI * 7; a += 0.05) {
      const r = 3 + a * 2.6;
      const x = 64 + Math.cos(a) * r;
      const y = 64 + Math.sin(a) * r;
      if (a === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  function manicFace(o) {
    manic = true;
    // hide the happy closed eyes and the normal mouth
    chibi.traverse((m) => {
      if (m.isMesh && m.geometry && m.geometry.type === 'TorusGeometry' && Math.abs(m.position.y - (headY + 0.02)) < 0.015) m.visible = false;
    });
    if (mouth) mouth.visible = teeth.visible = false;
    small.visible = false;
    evil = true; // keeps face() from putting the happy mouth back
    [-1, 1].forEach((sd) => {
      const ex = sd * 0.15;
      const ey = headY + 0.03;
      if (o.eyes === 'spiral') {
        const e = add(markD(new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), flatM(0xffffff, { map: spiralTex }))));
        e.position.set(ex, ey, 0.392);
        e.rotation.y = sd * 0.35;
        extras.push((dt) => (e.rotation.z -= dt * 9 * sd));
      } else if (o.eyes === 'glow') {
        const e = add(markD(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), flatM(0xfffbe8))));
        e.scale.set(1.3, 0.5, 0.3);
        e.position.set(ex, ey, 0.394);
        e.rotation.z = sd * 0.35;
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xfff1b0, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
        glow.scale.setScalar(0.3);
        glow.position.set(ex, ey, 0.43);
        chibi.add(glow);
      } else {
        // wide-open eyes with tiny pinprick pupils; 'uneven' = one huge, one squinting
        const big = o.eyes === 'uneven' ? (sd > 0 ? 1.45 : 0.75) : 1;
        const white = add(markD(new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), flatM(0xffffff))));
        white.scale.set(big, big * (o.eyes === 'uneven' && sd < 0 ? 0.55 : 1), 0.35);
        white.position.set(ex, ey + (big > 1 ? 0.02 : 0), 0.385);
        const pupil = add(markD(new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), flatM(0x120b08))));
        pupil.position.set(ex + sd * 0.008, ey + (big > 1 ? 0.02 : 0), 0.418);
        pupil.scale.setScalar(big > 1 ? 0.8 : 1);
        extras.push((dt, t) => {
          // the pupils jitter around
          pupil.position.x = ex + sd * 0.008 + Math.sin(t * 37 + sd) * 0.006;
          pupil.position.y = ey + (big > 1 ? 0.02 : 0) + Math.cos(t * 29) * 0.005;
        });
      }
      // eyebrows
      const brow = add(markD(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.02), flatM(0x1a0f0c))));
      if (o.brows === 'down') {
        brow.position.set(sd * 0.14, headY + 0.11, 0.388);
        brow.rotation.z = sd * 0.5;
      } else if (o.brows === 'uneven') {
        brow.position.set(sd * 0.15, headY + (sd > 0 ? 0.2 : 0.1), 0.38);
        brow.rotation.z = sd > 0 ? -0.25 : 0.35;
      } else {
        brow.position.set(sd * 0.15, headY + 0.17, 0.382);
        brow.rotation.z = -sd * 0.2;
      }
    });
    // an ear-to-ear grin with two rows of teeth
    const grin = add(markD(new THREE.Mesh(new THREE.CircleGeometry(0.14, 28, Math.PI * 1.02, Math.PI * 0.96), flatM(0x3a0d0b))));
    grin.position.set(0, headY - 0.075, 0.402);
    grin.scale.set(1.25, 0.95, 1);
    const top = add(markD(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.04), flatM(0xffffff))));
    top.position.set(0, headY - 0.095, 0.406);
    const bottom = add(markD(new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.03), flatM(0xffffff))));
    bottom.position.set(0, headY - 0.19, 0.404);
    for (let i = -4; i <= 4; i++) {
      const gap = add(markD(new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.04), flatM(0xcfc6be))));
      gap.position.set(i * 0.033, headY - 0.095, 0.407);
    }
    if (o.tongue) {
      const tongue = add(markD(new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), flatM(0xe05a6a))));
      tongue.scale.set(1, 1.3, 1);
      tongue.position.set(0.05, headY - 0.2, 0.41);
    }
    if (o.flush) {
      [-1, 1].forEach((sd) => {
        const f = add(markD(new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), flatM(0xff3b2a, { transparent: true, opacity: 0.55 }))));
        f.position.set(sd * 0.22, headY - 0.06, 0.37);
        f.rotation.y = sd * 0.45;
      });
    }
  }
  // hair standing straight up in every direction
  function frazzle(color, smoking) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
      const n = new THREE.Vector3(Math.cos(a) * (0.5 + Math.random() * 0.4), 0.5 + Math.random() * 0.5, Math.sin(a) * 0.7 - 0.25).normalize();
      const hm = hairMeshes()[0];
      const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.055 + Math.random() * 0.03, 0.22 + Math.random() * 0.22, 5), hm ? hm.material : std(color)));
      c.position.set(0, headY, 0).addScaledVector(n, 0.46);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      c.rotateZ((Math.random() - 0.5) * 0.5);
    }
    if (smoking) steam(true);
  }
  // sweat drops flying off his head
  function sweat() {
    const drops = [];
    for (let i = 0; i < 6; i++) {
      const d = add(markD(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), flatM(0x8fd3ff))));
      d.scale.set(0.8, 1.3, 0.8);
      drops.push({ d, t: Math.random(), sd: i % 2 ? 1 : -1 });
    }
    extras.push((dt) =>
      drops.forEach((p) => {
        p.t += dt * 1.6;
        const k = p.t % 1;
        p.d.position.set(p.sd * (0.3 + k * 0.35), headY + 0.25 + Math.sin(k * Math.PI) * 0.25 - k * 0.3, 0.1);
        p.d.visible = k < 0.85;
      })
    );
  }
  // steam whistling out of his ears and head
  function steam(top) {
    const puffs = [];
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      chibi.add(sp);
      puffs.push({ sp, t: i / 8, sd: i % 3 === 0 ? 0 : i % 3 === 1 ? -1 : 1 });
    }
    extras.push((dt) =>
      puffs.forEach((p) => {
        p.t += dt * 1.3;
        const k = p.t % 1;
        const x0 = p.sd * 0.44;
        const y0 = p.sd === 0 ? headY + 0.5 : headY;
        p.sp.position.set(x0 + p.sd * k * 0.35, y0 + k * 0.6, 0);
        p.sp.scale.setScalar(0.18 + k * 0.4);
        p.sp.material.opacity = Math.sin(k * Math.PI) * 0.8;
      })
    );
  }
  // ghost copies of the axe trail behind it, like it's moving too fast to see
  function afterimages() {
    const pivot = axe.pivot;
    const hist = [];
    const ghosts = [];
    [0.35, 0.18].forEach((op, i) => {
      const gp = new THREE.Group();
      gp.position.copy(pivot.position);
      [axe.handle, axe.blade].forEach((src) => {
        const m = new THREE.Mesh(src.geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, depthWrite: false }));
        m.position.copy(src.position);
        m.userData.cozyDone = true;
        gp.add(m);
      });
      pivot.parent.add(gp);
      ghosts.push({ gp, lag: (i + 1) * 2 });
    });
    extras.push(() => {
      hist.unshift(pivot.rotation.z);
      if (hist.length > 8) hist.pop();
      ghosts.forEach((g) => (g.gp.rotation.z = hist[Math.min(g.lag, hist.length - 1)]));
    });
  }

  const LOOKS = {
    frenzy() {
      manicFace({ eyes: 'wide', brows: 'high' });
      frazzle(0x1c1512);
      sweat();
      afterimages();
    },
    spiral() {
      manicFace({ eyes: 'spiral', brows: 'high', tongue: true });
      frazzle(0x1c1512);
      afterimages();
      // a whirlwind of sawdust and wood chips around him
      orbiters((i) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.05), std(i % 3 ? 0xe3b882 : 0xc89560));
        return m;
      }, 16, 0.62, 0.15, 5.5);
    },
    unhinged() {
      manicFace({ eyes: 'uneven', brows: 'uneven' });
      frazzle(0x1c1512);
      sweat();
      twitchy = true;
    },
    berserk() {
      manicFace({ eyes: 'glow', brows: 'down', flush: true });
      frazzle(0x1c1512, true);
      steam();
      twitchy = true;
      aura(0xff5a3a, 6, 2.3);
    },
    demon() {
      evilFace(0xff2a1a);
      skinTint(0xe9897a);
      topMeshes().forEach((m) => (m.material = std(0x1d1517)));
      // curved horns
      [-1, 1].forEach((s) => {
        const horn = add(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.5, 10), std(0x8e1616, 0x6a0a0a, 0.5)));
        horn.position.set(s * 0.3, headY + 0.5, 0.05);
        horn.rotation.z = -s * 0.5;
        const tip = add(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 10), std(0x2a0d0e)));
        tip.position.set(s * 0.5, headY + 0.78, 0.05);
        tip.rotation.z = -s * 1.05;
      });
      // a pointy tail
      const tail = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.5, 6), std(0x2a1214)));
      tail.position.set(-0.05, 0.5, -0.3);
      tail.rotation.x = -0.9;
      const tip = add(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), std(0xb3121a)));
      tip.position.set(-0.05, 0.68, -0.5);
      tip.rotation.x = -0.9;
      aura(0xff3b1a, 9, 2.8);
      orbiters(() => {
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), new THREE.MeshBasicMaterial({ color: 0xff6a1a }));
        m.userData.cozyDone = true;
        return m;
      }, 9, 0.55, 0.2, 2.2);
      axe.blade.material = std(0x1a1112, 0xff1f0f, 1.4);
      axe.handle.material = std(0x2a1214);
    },
    darklord() {
      evilFace(0x6dff5a);
      skinTint(0xb9c2b0);
      // a long hooded cloak
      const cloth = std(0x24152e);
      cloth.side = THREE.DoubleSide;
      const robe = add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.5, 1.05, 16, 1, true), cloth));
      robe.position.set(0, 0.55, 0);
      const hood = add(new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 12, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.62), cloth));
      hood.position.set(0, headY + 0.02, -0.02);
      const rim = add(new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 6, 20, Math.PI * 1.2), std(0x6b2fa0, 0x3c0f6b, 0.6)));
      rim.position.set(0, headY + 0.02, 0.2);
      rim.rotation.z = -Math.PI * 0.1;
      aura(0x9b4dff, 8, 2.9);
      orbiters(() => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xb98cff, transparent: true, opacity: 0.85 }));
        m.userData.cozyDone = true;
        return m;
      }, 6, 0.7, 0.5, 1.2);
      // the axe becomes a curved, glowing reaper blade
      axe.blade.material = std(0x2a1d3a, 0xa45bff, 1.3);
      axe.blade.scale.set(1.9, 0.75, 1);
      axe.blade.position.x = 0.38;
      axe.blade.rotation.z = -0.35;
      axe.handle.material = std(0x1a1320);
      axe.pivot.scale.set(1, 1.3, 1);
    },
    chainsaw() {
      evilFace(0xff2a1a, true);
      // wild, messy hair spikes and red goggles pushed up on his forehead
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        const n = new THREE.Vector3(Math.cos(a) * 0.7, 0.55 + Math.random() * 0.35, Math.sin(a) * 0.7 - 0.2).normalize();
        const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3 + Math.random() * 0.2, 6), std(0x1c1512)));
        c.position.set(0, headY, 0).addScaledVector(n, 0.47);
        c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      }
      const strap = add(new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.03, 6, 24), std(0x1f1f1f)));
      strap.rotation.x = Math.PI / 2 - 0.35;
      strap.position.set(0, headY + 0.2, 0);
      [-1, 1].forEach((s) => {
        const lens = add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 14), std(0xc81e1e, 0xff2020, 0.6)));
        lens.rotation.x = Math.PI / 2 - 0.35;
        lens.position.set(s * 0.12, headY + 0.27, 0.36);
      });
      topMeshes().forEach((m) => (m.material = std(0x8f1f1a)));
      [0.68, 0.8, 0.92].forEach((y) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.212, 0.212, 0.03, 14), std(0x1c1512))).position.set(0, y, 0));
      // the axe is swapped for a roaring chainsaw
      axe.blade.visible = false;
      axe.handle.visible = false;
      const saw = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.2), std(0xf07a12));
      body.position.y = 0.3;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.04), std(0xb8c0c6, 0, 0));
      bar.position.y = 0.9;
      saw.add(body, bar);
      for (let i = 0; i < 12; i++) {
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.05), std(0x2a2a2a));
        tooth.position.set(i % 2 ? 0.05 : -0.05, 0.48 + i * 0.075, 0);
        saw.add(tooth);
      }
      const grip = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12, Math.PI), std(0x2a2a2a));
      grip.position.set(0, 0.42, 0);
      saw.add(grip);
      axe.pivot.add(saw);
      extras.push((dt, t) => {
        saw.position.x = Math.sin(t * 70) * 0.008; // the engine rattles
      });
      orbiters(() => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8a8580, transparent: true, opacity: 0.55 }));
        m.userData.cozyDone = true;
        return m;
      }, 5, 0.5, 0.9, 1.0);
    },
    vampire() {
      evilFace(0xff1f3a);
      skinTint(0xe9e3ef);
      // slicked hair with a widow's peak
      hairMeshes().forEach((m) => (m.material = std(0x0d0b10, 0x1a1030, 0.3)));
      const peak = add(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), std(0x0d0b10)));
      peak.rotation.z = Math.PI;
      peak.position.set(0, headY + 0.28, 0.33);
      peak.rotation.x = -0.4;
      topMeshes().forEach((m) => (m.material = std(0x16131a)));
      // a cape, black outside and red inside, with a tall collar
      const outer = std(0x0f0c12);
      outer.side = THREE.FrontSide;
      const inner = std(0x9e1022);
      inner.side = THREE.BackSide;
      [outer, inner].forEach((mm) => {
        const cape = add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.55, 1.05, 18, 1, true, Math.PI * 0.62, Math.PI * 1.76), mm));
        cape.position.set(0, 0.6, 0);
      });
      [outer, inner].forEach((mm) => {
        const collar = add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.22, 0.38, 16, 1, true, Math.PI * 0.62, Math.PI * 1.76), mm));
        collar.position.set(0, 1.18, -0.02);
      });
      aura(0xc21b5a, 7, 2.6);
      // bats circling him
      const batShape = new THREE.Shape();
      batShape.moveTo(0, 0.02);
      batShape.lineTo(0.05, 0.05);
      batShape.lineTo(0.09, 0.02);
      batShape.lineTo(0.14, 0.06);
      batShape.lineTo(0.12, -0.02);
      batShape.lineTo(0.06, -0.01);
      batShape.lineTo(0, -0.05);
      batShape.lineTo(-0.06, -0.01);
      batShape.lineTo(-0.12, -0.02);
      batShape.lineTo(-0.14, 0.06);
      batShape.lineTo(-0.09, 0.02);
      batShape.lineTo(-0.05, 0.05);
      batShape.lineTo(0, 0.02);
      const bg = new THREE.ShapeGeometry(batShape);
      orbiters(() => {
        const m = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0x15111a, side: THREE.DoubleSide }));
        m.scale.setScalar(2.2);
        m.userData.cozyDone = true;
        return m;
      }, 6, 0.95, 1.0, 2.4);
      axe.blade.material = std(0x1a1418, 0xd0102a, 1.0);
      axe.handle.material = std(0x15111a);
    },
    golden() {
      hairMeshes().forEach((m) => {
        m.material = std(0xffd54a, 0xffb300, 0.9);
      });
      for (let i = 0; i < 9; i++) {
        // spikes standing up off the crown
        const a = (i / 9) * Math.PI * 2;
        const el = i % 2 ? 0.55 : 0.85;
        const n = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el) * 0.9 - 0.15).normalize();
        const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.55, 7), std(0xffd54a, 0xffb300, 0.9)));
        c.position.set(0, headY, 0).addScaledVector(n, 0.62);
        c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      }
      aura(0xffc83d, 8, 2.6);
      orbiters(() => {
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }));
        m.userData.cozyDone = true;
        return m;
      }, 6, 0.6, 0.3, 2.6);
      axe.blade.material = std(0xffe27a, 0xffb300, 1.6);
      axe.handle.material = std(0xd9a441, 0x6b4a10, 0.4);
    },
    bunyan() {
      chibi.userData.baseScale = chibi.scale.x * 1.32;
      topMeshes().forEach((m) => (m.material = std(0xb3261e)));
      // buffalo-check bands
      [0.68, 0.8, 0.92].forEach((y) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.212, 0.212, 0.035, 14), std(0x231a18))).position.set(0, y, 0));
      // a big bushy beard around the grin, and sideburns
      [[0, -0.3, 0.3, 0.2], [-0.17, -0.24, 0.27, 0.15], [0.17, -0.24, 0.27, 0.15], [-0.08, -0.36, 0.26, 0.15], [0.08, -0.36, 0.26, 0.15], [-0.3, -0.1, 0.22, 0.12], [0.3, -0.1, 0.22, 0.12]].forEach(([x, y, z, r]) =>
        add(new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), std(0x4a2c1a))).position.set(x, headY + y, z)
      );
      // red toque with a white pom-pom
      const hat = add(new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), std(0xc0392b)));
      hat.position.set(0, headY + 0.08, -0.02);
      const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 8, 22), std(0xf3efe6)));
      band.rotation.x = Math.PI / 2;
      band.position.set(0, headY + 0.22, -0.02);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), std(0xf3efe6))).position.set(0, headY + 0.52, -0.02);
      // a giant double-bit axe
      axe.pivot.scale.setScalar(1.45);
      axe.blade.material = std(0xd6dde3, 0, 0);
      const bit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.1), axe.blade.material);
      bit.position.set(-0.18, 0.92, 0);
      axe.pivot.add(bit);
      // Babe the blue ox wanders in behind him
      if (opts.oxParent) {
        const ox = new THREE.Group();
        const blue = std(0x5b8fd6);
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 0.75), blue);
        body.position.y = 0.95;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.55), blue);
        head.position.set(0.95, 1.15, 0);
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.42), std(0xf0c7b8));
        snout.position.set(1.28, 1.05, 0);
        ox.add(body, head, snout);
        [-1, 1].forEach((s) => {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 6), std(0xf3efe6));
          horn.position.set(0.95, 1.45, s * 0.3);
          horn.rotation.x = s * -0.7;
          ox.add(horn);
          [-0.5, 0.5].forEach((dx) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.2), blue);
            leg.position.set(dx, 0.3, s * 0.25);
            ox.add(leg);
          });
        });
        ox.position.copy(opts.oxAt || new THREE.Vector3(-3.4, 0, -2.2));
        ox.rotation.y = 0.35;
        opts.oxParent.add(ox);
        api.ox = ox;
        extras.push((dt, t) => (ox.position.y = Math.abs(Math.sin(t * 2.2)) * 0.06));
      }
    },
    forest() {
      topMeshes().forEach((m) => (m.material = std(0x4f7f3a)));
      // antlers made of branches, with leaves at the tips
      const bark = std(0x6b4a2c);
      [-1, 1].forEach((s) => {
        const main = add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.6, 6), bark));
        main.position.set(s * 0.26, headY + 0.5, -0.02);
        main.rotation.z = -s * 0.5;
        [[0.18, 0.25, 0.9], [0.32, 0.48, 0.2], [0.3, 0.3, -0.5]].forEach(([dx, dy, rz], j) => {
          const twig = add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.32, 5), bark));
          twig.position.set(s * (0.26 + dx), headY + 0.5 + dy, -0.02);
          twig.rotation.z = -s * rz;
          const leaf = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), std(j % 2 ? 0x7fbf4a : 0x4c9a3a, 0x2e7d32, 0.5)));
          leaf.position.set(s * (0.26 + dx * 1.5), headY + 0.62 + dy, -0.02);
        });
      });
      // a mossy cape
      const cape = add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.7, 14, 1, true, Math.PI * 0.55, Math.PI * 0.9), std(0x3f6b34)));
      cape.material.side = THREE.DoubleSide;
      cape.position.set(0, 0.72, -0.02);
      aura(0x7cff8a, 6, 2.1);
      orbiters((i) => new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), std(i % 2 ? 0x9bd45a : 0xe0a03a, 0x2e7d32, 0.3)), 8, 0.75, 0.5, 1.8);
      axe.blade.material = std(0x7dffc4, 0x1de9b6, 1.3);
    },
    groom() {
      topMeshes().forEach((m) => (m.material = std(0x1f2328)));
      const shirt = add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.02), std(0xfbf8f1)));
      shirt.position.set(0, 0.84, 0.2);
      [-1, 1].forEach((s) => {
        const bow = add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 8), std(0x111111)));
        bow.rotation.z = s * Math.PI / 2;
        bow.position.set(-s * 0.045, 1.0, 0.215);
      });
      add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), std(0xd6304a))).position.set(0.12, 0.95, 0.2);
      add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.035, 0), std(0x3f8f4f))).position.set(0.16, 0.91, 0.2);
      hairMeshes().forEach((m) => (m.material = std(0x2a1d16, 0x000000, 0)));
      axe.blade.material = std(0xffe27a, 0xffb300, 1.0);
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 12), std(0xf2a7c3));
      ribbon.position.set(0, 0.62, 0.06);
      axe.pivot.add(ribbon);
      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, -0.06);
      heartShape.bezierCurveTo(-0.12, 0.03, -0.06, 0.12, 0, 0.05);
      heartShape.bezierCurveTo(0.06, 0.12, 0.12, 0.03, 0, -0.06);
      const hg = new THREE.ShapeGeometry(heartShape);
      orbiters((i) => {
        const m = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff6b8b : 0xffb3c7, side: THREE.DoubleSide }));
        m.scale.setScalar(2.6);
        m.userData.cozyDone = true;
        return m;
      }, 7, 0.62, 0.6, 1.4);
      aura(0xffd1dc, 5, 2.0);
    }
  };

  api.transform = (k) => {
    if (api.transformed) return;
    if (RAMP && (!k || k === 'berserk')) {
      for (let s2 = stage + 1; s2 <= 4; s2++) setStage(s2);
      return;
    }
    api.transformed = true;
    api.axeLocked = true;
    kind = TF_KINDS.includes(k) ? k : 'berserk';
    api.evil = EVIL_KINDS.includes(kind);
    api.manic = MANIC_KINDS.includes(kind);
    api.kind = kind;
    LOOKS[kind]();
    tfT = 0;
    face(4);
    if (opts.onTransform) opts.onTransform(kind);
  };

  api.update = (dt, t) => {
    if (ouch > 0) {
      ouch -= dt;
      if (ouch <= 0) {
        if (frown) frown.visible = false;
        face(Math.max(0, level));
      }
    }
    // really happy: sparkles pop around his head and he bounces a little
    const happy = level >= 3 && stage < 2;
    sparks.forEach((s, i) => {
      s.t += dt;
      const k = (s.t % 1.6) / 1.6;
      s.sp.material.opacity = happy ? Math.sin(k * Math.PI) * 0.9 : 0;
      const a = s.a + Math.floor(s.t / 1.6) * 1.7;
      s.sp.position.set(Math.cos(a) * 0.55, headY + 0.25 + Math.sin(a) * 0.35, 0.15);
      s.sp.scale.setScalar(0.12 + Math.sin(k * Math.PI) * 0.12);
    });
    if (tfT >= 0) {
      // pop in: a quick overshoot when he transforms
      tfT += dt;
      const k = Math.min(1, tfT / 0.5);
      const pop = 1 + Math.sin(k * Math.PI) * 0.25;
      chibi.userData.pop = pop;
    }
    extras.forEach((f) => f(dt, t));
    if (rig) updateRig(dt, t);
    if (twitchy) {
      // every so often his head jerks
      twitchT -= dt;
      if (twitchT < -0.12) twitchT = 0.4 + Math.random() * 1.1;
      chibi.userData.twitch = twitchT < 0 ? Math.sin(t * 90) * 0.09 : 0;
    }
  };
  if (RAMP) rig = buildRig();
  api.setChops(0);
  return api;
}

// ============================================================================
// 4. TIMBER! — MINH'S WOOD CHOPPER (Timberman-Style 3D Lumberjack in Tahoe Sunset!)
// ============================================================================
export function runWoodChop3D(stage, ctx) {
  const DURATION = ctx.duration || 15;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Minh’s Woodworking & Tahoe',
    title: 'Timber!',
    subtitle: 'Chop the towering pine trunk for Minh’s next woodworking project! Tap LEFT or RIGHT to swing your 3D axe—stay on the opposite side of overhanging branches!',
    legendHtml: `
      <div><strong>🪓 LEFT / RIGHT</strong>Chop Fast &amp;<br />Send Logs Flying</div>
      <div><strong>🌲 DODGE</strong>Watch Out for<br />Low Branches!</div>
      <div><strong>🔥 COMBO</strong>Fast Streak =<br />Up to 3x Pts!</div>
    `,
    startBtnLabel: 'Grab the Axe →',
    statEmoji: '🪵',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wc-left" aria-label="${ctx.lang === 'vi' ? 'Chặt trái' : 'Chop left'}" style="max-width:190px;font-size:28px;">⬅️ 🪓</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wc-right" aria-label="${ctx.lang === 'vi' ? 'Chặt phải' : 'Chop right'}" style="max-width:190px;font-size:28px;">🪓 ➡️</button>
    `,
    bgHex: 0xf0be86,
    fogDensity: 0.01,
    baseFov: 54,
    minAspect: 1.06
  });

  const { scene, camera, renderer, root } = shell;
  // Tahoe forest clearing at golden hour: haze fades the pines into the sunset.
  const CAM_LOOK = new THREE.Vector3(0, 3.1, 0);
  camera.position.set(0, 3.2, 10.2);
  camera.lookAt(CAM_LOOK);

  applySunsetLook(scene, renderer, { fogDensity: 0.02, sunPos: [-9, 16, 14], shadowExtent: 9, skySunPos: [-18, 14, -150] });
  addMountainRange(scene, -120, 0x5b6f73, true);

  // Grass with a worn dirt patch around the chopping stump
  const clearing = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x4d8a4a, roughness: 0.95 })
  );
  clearing.rotation.x = -Math.PI / 2;
  clearing.receiveShadow = true;
  scene.add(clearing);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), new THREE.MeshStandardMaterial({ color: 0x9a7552, roughness: 1 }));
  dirt.rotation.x = -Math.PI / 2;
  dirt.position.y = 0.01;
  dirt.receiveShadow = true;
  scene.add(dirt);
  // Scattered wood chips
  const chipMat = new THREE.MeshStandardMaterial({ color: 0xe3b882, roughness: 0.8 });
  for (let i = 0; i < 26; i++) {
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.09), chipMat);
    const a = Math.random() * Math.PI * 2;
    const r = 1.1 + Math.random() * 1.9;
    chip.position.set(Math.cos(a) * r, 0.03, Math.sin(a) * r);
    chip.rotation.y = Math.random() * Math.PI;
    scene.add(chip);
  }
  // Split-log pile beside the clearing
  const logMat = new THREE.MeshStandardMaterial({ color: 0x7a4f2c, roughness: 0.85 });
  const logEndMat = new THREE.MeshStandardMaterial({ color: 0xe3b882, roughness: 0.7 });
  [[0, 0.22], [0.5, 0.22], [1.0, 0.22], [0.25, 0.62], [0.75, 0.62], [0.5, 1.0]].forEach(([dx, y]) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 10), [logMat, logEndMat, logEndMat]);
    log.rotation.x = Math.PI / 2;
    log.position.set(3.6 + dx, y, -1.4);
    scene.add(log);
  });

  // A whole forest of layered pines receding into the haze
  const pineColors = [0x1f5a35, 0x24633b, 0x1b4f30, 0x2b6b40];
  for (let i = 0; i < 70; i++) {
    const x = (Math.random() - 0.5) * 70;
    const z = -6 - Math.random() * 60;
    if (Math.abs(x) < 4.5 && z > -14) continue;
    const pine = makePine(3.5 + Math.random() * 4.5, pineColors[i % pineColors.length]);
    pine.position.set(x, 0, z);
    scene.add(pine);
  }
  [[-7.5, -3.5, 6], [7.8, -3, 6.5], [-10, -6, 7.5], [10.5, -6.5, 8]].forEach(([x, z, h]) => {
    const pine = makePine(h, 0x1f5a35);
    pine.position.set(x, 0, z);
    scene.add(pine);
  });

  // Base Stump
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.88 });
  const innerWoodMat = new THREE.MeshStandardMaterial({ color: 0xe3b882, roughness: 0.7 });
  const barkMatAlt = new THREE.MeshStandardMaterial({ color: 0x7a4c2b, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2b7a45, roughness: 0.8, flatShading: true });
  const leafMatDark = new THREE.MeshStandardMaterial({ color: 0x1f5a35, roughness: 0.85, flatShading: true });

  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.6, 12), barkMat);
  stump.position.y = 0.3;
  scene.add(stump);

  // Minh 3D Lumberjack Avatar with swinging 3D Axe!
  const lumber = new THREE.Group();
  const lBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.95, 10),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 }) // Flannel shirt!
  );
  lBody.position.y = 0.72;
  lumber.add(lBody);
  const lHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4c7a1 })
  );
  lHead.position.y = 1.45;
  lumber.add(lHead);
  const lBeanie = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f })
  );
  lBeanie.position.y = 1.49;
  lumber.add(lBeanie);

  const axePivot = new THREE.Group();
  axePivot.position.set(0.32, 0.95, 0.15);
  const axeHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8),
    new THREE.MeshStandardMaterial({ color: 0xd4a373 })
  );
  axeHandle.position.y = 0.45;
  axePivot.add(axeHandle);
  const axeBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.28, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
  );
  axeBlade.position.set(0.18, 0.92, 0);
  axePivot.add(axeBlade);
  lumber.add(axePivot);

  let minhBody = lBody;
  if (isCozy()) {
    // Storybook Minh holds the axe instead of the simple lumberjack figure
    [lBody, lHead, lBeanie].forEach((m) => lumber.remove(m));
    const chibiMinh = makeChibi({ who: 'minh' });
    minhBody = chibiMinh;
    chibiMinh.scale.setScalar(0.92);
    chibiMinh.rotation.y = 0.5;
    lumber.add(chibiMinh);
    axePivot.position.set(0.3, 0.72, 0.15);
  }
  lumber.position.set(-1.95, 0, 0.25);
  lumber.scale.set(1.45, 1.45, 1.45);
  scene.add(lumber);
  const swing = makeAxeSwing(lumber, axePivot, minhBody);
  let trunkJolt = 0;
  const TF = new URLSearchParams(window.location.search).get('tf') || 'berserk';
  const mood = makeMinhMood(minhBody, { blade: axeBlade, handle: axeHandle, pivot: axePivot }, {
    kind: TF,
    oxParent: scene,
    oxAt: new THREE.Vector3(-4.6, 0, -2.6),
    onTransform: () => celebrateTransform(lumber.position),
    onStage: (st) => rageStage(st)
  });
  // sounds and jolts as Berserk creeps up (see makeMinhMood)
  function rageStage(st) {
    if (st === 1) shell.fx.sound.ting();
    if (st === 2) shell.fx.sound.drum();
    if (st === 3) {
      shell.fx.sound.drum();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.drum(); }, 180); // a heartbeat
      shake = Math.max(shake, 0.15);
    }
    if (st === 4) {
      shell.fx.sound.whoosh(0.8);
      [0, 250, 450, 600, 700].forEach((ms) => setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.drum(); }, ms));
    }
    if (st === 5) {
      shell.fx.sound.boom();
      shell.fx.flash('rgba(255,90,30,0.45)', 300);
      shell.fx.tint('rgba(255,60,0,0.18)');
      shake = 0.4;
    }
    if (st === 6) {
      // possessed: a deep rumble, the light turns red
      shell.fx.sound.drum();
      shell.fx.sound.boom();
      shell.fx.tint('rgba(150,0,10,0.2)');
      shake = 0.3;
    }
    if (st === 7) {
      // DEMON: wings burst open with a crack of thunder and a villain's laugh
      shell.fx.flash('rgba(160,0,20,0.6)', 500);
      shell.fx.sound.explosion();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cackle(); }, 300);
      shell.fx.tint('rgba(110,0,20,0.26)');
      shake = 0.7;
    }
    if (st === 8) {
      // inferno: he lifts off the ground in a burst of fire
      shell.fx.flash('rgba(255,120,20,0.55)', 400);
      shell.fx.sound.boom();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cackle(); }, 250);
      shell.fx.tint('rgba(120,10,0,0.32)');
      shake = 0.6;
    }
  }
  // spinning stars over Minh's head after a branch bonk
  const dizzy = makeDizzyStars(0.45);
  scene.add(dizzy);
  let dizzyT = 0;
  shadowize(scene);
  clearing.castShadow = false;
  dirt.castShadow = false;

  // Towering 3D Tree Trunk made of stacked segments with Left / Right / None branches
  const SEG_H = 1.05;
  const VISIBLE_SEGS = 9;
  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  const segments = [];
  const flyingLogs = [];
  const shadowizeLater = [];
  const particles = createParticlePool(scene);

  function makeSegmentMesh(branchSide, isAlt) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.85, SEG_H - 0.03, 12),
      [isAlt ? barkMat : barkMatAlt, innerWoodMat, innerWoodMat]
    );
    g.add(cyl);
    shadowizeLater.push(g);

    const nBefore = g.children.length;
    if (branchSide !== 0) {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.9, 8), barkMat);
      limb.rotation.z = Math.PI / 2;
      limb.position.set(branchSide * 1.45, 0.05, 0);
      g.add(limb);

      // Pine bough: little layered cones along the limb
      [[1.35, 0.55, 0.62, leafMatDark], [1.95, 0.5, 0.56, leafMat], [2.45, 0.38, 0.48, leafMat]].forEach(([dx, r, h, mat]) => {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
        tuft.position.set(branchSide * dx, 0.32, 0);
        g.add(tuft);
        const tuft2 = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.8, 7), mat);
        tuft2.position.set(branchSide * dx, 0.62, 0);
        g.add(tuft2);
      });
    }
    g.children.slice(nBefore).forEach((c) => (c.userData.branchPart = true));
    return g;
  }

  let segCounter = 0;
  function pickNextBranch(prevSide) {
    // Never put opposite branches back-to-back without a clear gap -> always 100% fair!
    if (prevSide !== 0) return Math.random() < 0.35 ? prevSide : 0;
    const r = Math.random();
    return r < 0.38 ? -1 : r < 0.76 ? 1 : 0;
  }

  function pushSegment(forcedSide) {
    const prev = segments.length > 0 ? segments[segments.length - 1].branch : 0;
    const branch = forcedSide !== undefined ? forcedSide : pickNextBranch(prev);
    const mesh = makeSegmentMesh(branch, segCounter % 2 === 0);
    segCounter++;
    const idx = segments.length;
    mesh.position.y = 0.6 + idx * SEG_H + SEG_H / 2;
    shadowize(mesh, true, true);
    treeGroup.add(mesh);
    segments.push({ branch, mesh });
  }

  // Start with 2 safe branch-free base logs so player starts cleanly
  pushSegment(0);
  pushSegment(0);
  while (segments.length < VISIBLE_SEGS) pushSegment();

  let phase = 'ready';
  let side = -1; // -1 = left, 1 = right
  let stunTimer = 0;
  let shake = 0;
  let score = 0;
  let chops = 0;
  let combo = 0;
  let treeDropOffset = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function chop(chosenSide) {
    if (phase !== 'playing' || stunTimer > 0) return;

    side = chosenSide;
    lumber.position.x = side * 1.95;
    lumber.scale.x = side === -1 ? 1.45 : -1.45;
    swing.start(() => {
      trunkJolt = 1;
      shake = Math.max(shake, 0.06);
    });

    // Check if current bottom segment has a branch right over the player!
    if (segments[0].branch === side) {
      if (!mood.unstoppable) {
        triggerBonk();
        return;
      }
      smashBranch(segments[0], 0);
    }

    // Launch cut bottom segment flying to the opposite side!
    const cut = segments.shift();
    treeGroup.remove(cut.mesh);
    cut.mesh.position.y = 0.6 + SEG_H / 2;
    scene.add(cut.mesh);
    flyingLogs.push({
      mesh: cut.mesh,
      vx: -side * (11 + Math.random() * 4),
      vy: 4.5 + Math.random() * 2,
      vr: -side * 9,
      life: 0.7
    });

    // Shift remaining tree down smoothly & spawn new top segment
    treeDropOffset = SEG_H;
    pushSegment();

    // Check if the NEW bottom segment dropped a branch onto our head!
    if (segments[0].branch === side) {
      if (!mood.unstoppable) {
        triggerBonk();
        return;
      }
      smashBranch(segments[0], 0);
    }

    chops++;
    combo++;
    mood.setChops(chops);
    const mult = combo >= 16 ? 3 : combo >= 8 ? 2 : 1;
    const pts = 25 * mult;
    score += pts;

    particles.burst(new THREE.Vector3(side * 0.75, 1.1, 0.3), mult >= 2 ? 0xf5d27a : 0xe3b882, mult >= 2 ? 12 : 7);
    if (mult >= 2) {
      // on fire: sparks fly off the glowing axe
      particles.burst(new THREE.Vector3(side * 0.95, 1.5, 0.35), 0xff8a1c, mult >= 3 ? 12 : 6);
    }
    setAxeGlow(mult);
    if (mood.claws) {
      // claws rip into the wood instead, leaving glowing scratch marks
      shell.fx.sound.swish();
      shell.fx.sound.crunch();
      mood.onChop();
      clawMarks();
    } else {
      shell.fx.sound.chop();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.whoosh(0.22); }, 40);
    }
    if (combo > 0 && combo % 8 === 0) {
      shell.fx.sound.chime(mult);
      shell.fx.setIcon('🔥', mult);
    }
  }

  // the axe glows hotter on a streak (2x orange, 3x bright)
  function setAxeGlow(mult) {
    const m = axeBlade.material;
    if (!m || !m.emissive || mood.axeLocked) return;
    m.emissive.setHex(mult >= 2 ? 0xff7a1a : 0x000000);
    m.emissiveIntensity = mult >= 3 ? 1.6 : mult >= 2 ? 0.8 : 0;
  }

  // the transformation moment: a flash of light, a burst, a shake and a fanfare
  function celebrateTransform(at) {
    if (mood.manic) {
      // manic: a bright flash, a jolt, a burst of chips, and a giggle that won't stop
      shell.fx.flash('rgba(255,255,255,0.8)', 380);
      shake = 0.45;
      shell.fx.sound.chime(3);
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.giggle(); }, 150);
      [0xe3b882, 0xffffff, 0xf5d27a].forEach((c) => particles.burst(new THREE.Vector3(at.x, 1.6, at.z + 0.3), c, 18));
      if (mood.kind === 'unhinged') {
        // a red pulse at the edge of the screen, like a racing heartbeat
        let on = false;
        const id = setInterval(() => {
          if (!alive) return clearInterval(id);
          on = !on;
          shell.fx.tint(on ? 'rgba(200,0,0,0.14)' : null);
        }, 420);
      }
      if (mood.kind === 'berserk') shell.fx.tint('rgba(255,80,0,0.12)');
      return;
    }
    if (mood.evil) {
      // evil: a dark red flash, thunder, a cackle, and the whole forest goes gloomy
      shell.fx.flash('rgba(120,0,10,0.7)', 700);
      shell.fx.tint('rgba(50,0,25,0.2)');
      shake = 0.7;
      shell.fx.sound.boom();
      shell.fx.sound.drum();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cackle(); }, 250);
      [0x2a0a12, 0xff2a1a, 0x7a1fa2].forEach((c) => particles.burst(new THREE.Vector3(at.x, 1.4, at.z + 0.3), c, 18));
      scene.traverse((o) => {
        if (o.isHemisphereLight) {
          o.intensity *= 0.62;
          o.color.lerp(new THREE.Color(0xb07aa0), 0.5);
        } else if (o.isDirectionalLight) {
          o.intensity *= 0.6;
          o.color.lerp(new THREE.Color(0xff6a5a), 0.45);
        }
      });
      if (scene.fog) scene.fog.color.lerp(new THREE.Color(0x5a3a52), 0.45);
      if (scene.background && scene.background.isColor) scene.background.lerp(new THREE.Color(0x5a3a52), 0.45);
      if (new URLSearchParams(window.location.search).get('tf') === 'chainsaw') shell.fx.loop('engine', 0.35);
      return;
    }
    shell.fx.flash('rgba(255,244,200,0.85)', 520);
    shake = 0.5;
    shell.fx.sound.chime(3);
    setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cheer(); }, 120);
    [0xffd54a, 0xffffff, 0xff9f43].forEach((c) => particles.burst(new THREE.Vector3(at.x, 1.6, at.z + 0.3), c, 16));
  }

  const marks = [];
  // demon claws leave three glowing scratches on the trunk that fade away
  function clawMarks() {
    const seg = segments[0];
    if (!seg) return;
    addMarks(seg.mesh, 0.85, marks);
  }

  // Berserk: a branch that reaches him just snaps off and flies away
  function smashBranch(seg, treeX) {
    seg.branch = 0;
    const parts = seg.mesh.children.filter((c) => c.userData.branchPart);
    parts.forEach((part, i) => {
      scene.attach(part);
      flyingLogs.push({ mesh: part, vx: side * (5 + Math.random() * 5), vy: 5 + Math.random() * 3, vr: side * (8 + Math.random() * 6), life: 1.0 });
    });
    const at = new THREE.Vector3(treeX + side * 1.6, 1.7, 0.3);
    particles.burst(at, 0x2b7a45, 14);
    particles.burst(at, 0xe3b882, 10);
    shell.fx.sound.crash();
    shell.fx.sound.rustle();
    shake = Math.max(shake, 0.18);
    score += 25;
  }

  function triggerBonk() {
    mood.ouch();
    combo = 0;
    stunTimer = 0.48;
    shake = 0.32;
    dizzyT = 1.0;
    score = Math.max(0, score - 50);
    setAxeGlow(1);
    shell.fx.setIcon(null);
    shell.fx.sound.bonk();
    shell.fx.sound.rustle();
    particles.burst(new THREE.Vector3(side * 1.8, 1.7, 0.2), 0x1a6b3c, 14);
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.fx.loop('birds', 0.9);
  });

  root.querySelector('#wc-left').addEventListener('pointerdown', (e) => { e.preventDefault(); chop(-1); });
  root.querySelector('#wc-right').addEventListener('pointerdown', (e) => { e.preventDefault(); chop(1); });

  // Also allow tapping left/right half of the 3D screen directly!
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    chop(e.clientX < window.innerWidth / 2 ? -1 : 1);
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); chop(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); chop(1); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Smoothly settle stacked tree segments
    treeDropOffset *= Math.pow(0.001, dt);
    segments.forEach((seg, idx) => {
      seg.mesh.position.y = 0.6 + idx * SEG_H + SEG_H / 2 + treeDropOffset;
    });

    // Axe chop swing animation
    swing.update(dt, t);
    mood.update(dt, t);
    fadeMarks(marks, dt);
    // the trunk shudders where the axe bit
    if (trunkJolt > 0) {
      trunkJolt = Math.max(0, trunkJolt - dt * 6);
      treeGroup.position.x = Math.sin(trunkJolt * 40) * 0.07 * trunkJolt * -side;
    } else treeGroup.position.x = 0;

    if (stunTimer > 0) {
      stunTimer = Math.max(0, stunTimer - dt);
      // a dazed wobble instead of blinking
      lumber.rotation.z = Math.sin(stunTimer * 40) * 0.12;
    } else {
      lumber.rotation.z = 0;
    }
    dizzy.visible = dizzyT > 0;
    if (dizzyT > 0) {
      dizzyT -= dt;
      dizzy.position.set(lumber.position.x, 3.35, lumber.position.z);
      dizzy.rotation.y += dt * 7;
    }

    // Update flying chopped log slices
    for (let i = flyingLogs.length - 1; i >= 0; i--) {
      const fl = flyingLogs[i];
      fl.life -= dt;
      fl.mesh.position.x += fl.vx * dt;
      fl.mesh.position.y += fl.vy * dt;
      fl.vy -= 22 * dt;
      fl.mesh.rotation.z += fl.vr * dt;
      if (fl.life <= 0) {
        scene.remove(fl.mesh);
        flyingLogs.splice(i, 1);
      }
    }

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, `${chops}`, left);
      if (left <= 0) {
        phase = 'finished';
        lumber.visible = true;
        shell.complete(score, `Lumberjack legend! You chopped ${chops} pine logs for Minh’s workshop!`);
      }
    }

    if (shake > 0) {
      shake -= dt;
      camera.position.x = (Math.random() - 0.5) * 0.34;
    } else {
      camera.position.x = Math.sin(t * 0.5) * 0.2;
    }
    camera.lookAt(CAM_LOOK);

    particles.update(dt);
    renderer.render(scene, camera);
  }
  animate();

  if (new URLSearchParams(window.location.search).get('debug') === '1') {
    window.__timber1 = { mood: (n) => mood.setChops(n), transform: (k) => mood.transform(k) };
  }

  ctx.registerCleanup(() => {
    alive = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    shell.dispose();
  });
}

// ============================================================================
// 4b. TIMBER! v2 (test) — fell a tree, run to the next one. Every tree is a
// different species, taller, with more branches (and knots that take two
// chops later on), so it gets harder as you go.
// ============================================================================
// ----------------------------------------------------------------------------
// Timber! forest critters: little birds and squirrels that sit on the trees.
// They hop off when Minh's chopping gets close, except in demon form, when
// they're too slow and he slices them into cartoon meat (drumsticks and hams).
// ----------------------------------------------------------------------------
const BIRD_COLORS = [
  [0x3f7fd0, 0xf08a3c, 0x2d5f9e], // bluebird
  [0x8a5a3a, 0xd9482f, 0x6b4229], // robin
  [0xe8c43a, 0xf6e7a8, 0x9a7a1e], // finch
  [0x6b6f78, 0xf2f0ea, 0x4a4d55] // chickadee-ish
];
function critterMat(c) {
  return new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
}
function makeForestBird() {
  const P = BIRD_COLORS[Math.floor(Math.random() * BIRD_COLORS.length)];
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), critterMat(P[0]));
  torso.scale.set(0.9, 0.85, 1.15);
  torso.position.y = 0.15;
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), critterMat(P[1]));
  breast.position.set(0, 0.12, 0.07);
  body.add(torso, breast);
  const head = new THREE.Group();
  head.position.set(0, 0.29, 0.06);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), critterMat(P[0])));
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  [-1, 1].forEach((sd) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    eye.position.set(sd * 0.055, 0.02, 0.075);
    head.add(eye);
  });
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), critterMat(0xf2b33d));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.01, 0.12);
  head.add(beak);
  body.add(head);
  const wings = [-1, 1].map((sd) => {
    const pivot = new THREE.Group();
    pivot.position.set(sd * 0.12, 0.2, -0.01);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), critterMat(P[2]));
    w.scale.set(0.25, 0.6, 1.1);
    w.position.set(sd * 0.01, -0.04, -0.02);
    pivot.add(w);
    pivot.userData.sd = sd;
    body.add(pivot);
    return pivot;
  });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.17), critterMat(P[2]));
  tail.position.set(0, 0.15, -0.19);
  tail.rotation.x = -0.5;
  body.add(tail);
  [-1, 1].forEach((sd) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.07, 5), critterMat(0x8a6a3a));
    leg.position.set(sd * 0.04, 0.03, 0.02);
    body.add(leg);
  });
  g.scale.setScalar(1.75);
  shadowize(g, true, false);
  return { group: g, body, head, wings, tail, colors: P };
}
function makeTreeSquirrel() {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const fur = critterMat(0x9a5b2c);
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), fur);
  torso.scale.set(0.9, 1.0, 1.25);
  torso.position.set(0, 0.36, 0);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), critterMat(0xe6c8a2));
  belly.position.set(0, 0.32, 0.2);
  body.add(torso, belly);
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.3);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), fur));
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  [-0.08, 0.08].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 6), fur);
    ear.position.set(ex, 0.21, -0.04);
    head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), eyeMat);
    eye.position.set(ex, 0.04, 0.19);
    head.add(eye);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), critterMat(0x3a2418));
  nose.position.set(0, -0.02, 0.21);
  head.add(nose);
  body.add(head);
  const tail = new THREE.Group();
  tail.position.set(0, 0.45, -0.3);
  const t1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), fur);
  t1.scale.set(0.7, 1.3, 0.8);
  t1.position.set(0, 0.17, -0.08);
  t1.rotation.x = 0.4;
  const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), fur);
  t2.scale.set(0.7, 1.2, 0.85);
  t2.position.set(0, 0.53, 0);
  t2.rotation.x = -0.35;
  tail.add(t1, t2);
  body.add(tail);
  g.scale.setScalar(0.72);
  shadowize(g, true, false);
  return { group: g, body, head, tail };
}
// a roast drumstick (from a bird)
function makeDrumstick() {
  const g = new THREE.Group();
  const meat = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), critterMat(0xb8652a));
  meat.scale.set(1.35, 1, 1);
  meat.position.x = -0.08;
  const shine = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), critterMat(0xe29a5c));
  shine.scale.set(1.6, 0.6, 0.5);
  shine.position.set(-0.12, 0.09, 0.11);
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.28, 8), critterMat(0xf6efe0));
  bone.rotation.z = Math.PI / 2;
  bone.position.x = 0.22;
  g.add(meat, shine, bone);
  [-1, 1].forEach((sd) => {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), critterMat(0xf6efe0));
    knob.position.set(0.37, sd * 0.04, 0);
    g.add(knob);
  });
  shadowize(g, true, false);
  return g;
}
// a big cartoon ham on the bone (from a squirrel)
function makeHam() {
  const g = new THREE.Group();
  const meat = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), critterMat(0xc45a2c));
  meat.scale.set(1.25, 1, 1);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 20), critterMat(0xf3c3a0));
  stripe.rotation.y = Math.PI / 2;
  stripe.scale.set(1, 1, 1);
  stripe.position.x = 0.14;
  const shine = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), critterMat(0xe8935a));
  shine.scale.set(1.8, 0.6, 0.5);
  shine.position.set(-0.06, 0.16, 0.16);
  g.add(meat, stripe, shine);
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8), critterMat(0xf6efe0));
  bone.rotation.z = Math.PI / 2;
  g.add(bone);
  [-1, 1].forEach((end) =>
    [-1, 1].forEach((sd) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), critterMat(0xf6efe0));
      knob.position.set(end * 0.5, sd * 0.045, 0);
      g.add(knob);
    })
  );
  shadowize(g, true, false);
  return g;
}

export function runWoodChop3DV2(stage, ctx) {
  const DURATION = ctx.duration || 30;
  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Minh’s Woodworking',
    title: 'Timber!',
    subtitle: 'Fell each tree, then run to the next one. Every tree is bigger and trickier.',
    legendHtml: '',
    startBtnLabel: 'Grab the Axe →',
    statEmoji: '🌲',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wc-left" aria-label="${ctx.lang === 'vi' ? 'Chặt trái' : 'Chop left'}" style="max-width:190px;font-size:28px;">⬅️ 🪓</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wc-right" aria-label="${ctx.lang === 'vi' ? 'Chặt phải' : 'Chop right'}" style="max-width:190px;font-size:28px;">🪓 ➡️</button>
    `,
    bgHex: 0xf0be86,
    fogDensity: 0.01,
    baseFov: 54,
    minAspect: 1.06
  });
  const { scene, camera, renderer, root } = shell;
  const GAP = 8.5; // distance from one tree to the next along the trail
  const SEG_H = 1.05;
  const BASE_Y = 0.6;
  camera.position.set(0, 3.2, 10.2);
  const camLook = new THREE.Vector3(0, 3.1, 0);

  const { sun } = applySunsetLook(scene, renderer, { fogDensity: 0.02, sunPos: [-9, 16, 14], shadowExtent: 9, skySunPos: [-18, 14, -150] });
  scene.add(sun.target);
  // far mountains drift with the camera (parallax)
  const n0 = scene.children.length;
  addMountainRange(scene, -120, 0x5b6f73, true);
  const far = new THREE.Group();
  scene.children.slice(n0).forEach((o) => far.add(o));
  scene.add(far);

  // Ground, the trail in front of the trees, and a forest behind
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 240), new THREE.MeshStandardMaterial({ color: 0x4d8a4a, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.x = 200;
  ground.receiveShadow = true;
  scene.add(ground);
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(700, 2.2), new THREE.MeshStandardMaterial({ color: 0xa98763, roughness: 1 }));
  trail.rotation.x = -Math.PI / 2;
  trail.position.set(200, 0.008, 1.5);
  trail.receiveShadow = true;
  scene.add(trail);
  const pineColors = [0x1f5a35, 0x24633b, 0x1b4f30, 0x2b6b40];
  for (let i = 0; i < 170; i++) {
    const x = -30 + Math.random() * 330;
    const z = -7 - Math.random() * 55;
    const pine = makePine(3.5 + Math.random() * 5, pineColors[i % pineColors.length]);
    pine.position.set(x, 0, z);
    scene.add(pine);
  }
  // little things along the trail: rocks, ferns, mushrooms
  for (let i = 0; i < 90; i++) {
    const x = -10 + Math.random() * 320;
    const z = Math.random() < 0.5 ? 3.2 + Math.random() * 2.5 : -2.5 - Math.random() * 3;
    const kind = Math.random();
    let m;
    if (kind < 0.4) m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + Math.random() * 0.35), new THREE.MeshStandardMaterial({ color: 0x8d8a83, roughness: 0.9 }));
    else if (kind < 0.8) m = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x3f8f4f, roughness: 0.9 }));
    else {
      m = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.22, 6), new THREE.MeshStandardMaterial({ color: 0xf5efe0 }));
      stem.position.y = 0.11;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd6453a }));
      cap.position.y = 0.2;
      m.add(stem, cap);
    }
    m.position.set(x, 0.1, z);
    scene.add(m);
  }
  shadowize(scene);
  ground.castShadow = false;
  trail.castShadow = false;

  // Minh with his axe
  const lumber = new THREE.Group();
  const axePivot = new THREE.Group();
  const axeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
  axeHandle.position.y = 0.45;
  axePivot.add(axeHandle);
  const axeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.1), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 }));
  axeBlade.position.set(0.18, 0.92, 0);
  axePivot.add(axeBlade);
  axePivot.position.set(0.3, 0.72, 0.15);
  lumber.add(axePivot);
  const chibiMinh = makeChibi({ who: 'minh' });
  chibiMinh.scale.setScalar(0.92);
  chibiMinh.rotation.y = 0.5;
  lumber.add(chibiMinh);
  lumber.scale.setScalar(1.45);
  shadowize(lumber);
  scene.add(lumber);
  const swing = makeAxeSwing(lumber, axePivot, chibiMinh);
  let jolt = 0;
  const TF = new URLSearchParams(window.location.search).get('tf') || 'berserk';
  const mood = makeMinhMood(chibiMinh, { blade: axeBlade, handle: axeHandle, pivot: axePivot }, {
    kind: TF,
    oxParent: scene,
    oxAt: new THREE.Vector3(-3.4, 0, -2.6),
    onTransform: () => celebrateTransform(lumber.position),
    onStage: (st) => rageStage(st)
  });
  // sounds and jolts as Berserk creeps up (see makeMinhMood)
  function rageStage(st) {
    if (st === 1) shell.fx.sound.ting();
    if (st === 2) shell.fx.sound.drum();
    if (st === 3) {
      shell.fx.sound.drum();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.drum(); }, 180); // a heartbeat
      shake = Math.max(shake, 0.15);
    }
    if (st === 4) {
      shell.fx.sound.whoosh(0.8);
      [0, 250, 450, 600, 700].forEach((ms) => setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.drum(); }, ms));
    }
    if (st === 5) {
      shell.fx.sound.boom();
      shell.fx.flash('rgba(255,90,30,0.45)', 300);
      shell.fx.tint('rgba(255,60,0,0.18)');
      shake = 0.4;
    }
    if (st === 6) {
      // possessed: a deep rumble, the light turns red
      shell.fx.sound.drum();
      shell.fx.sound.boom();
      shell.fx.tint('rgba(150,0,10,0.2)');
      shake = 0.3;
    }
    if (st === 7) {
      // DEMON: wings burst open with a crack of thunder and a villain's laugh
      shell.fx.flash('rgba(160,0,20,0.6)', 500);
      shell.fx.sound.explosion();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cackle(); }, 300);
      shell.fx.tint('rgba(110,0,20,0.26)');
      shake = 0.7;
    }
    if (st === 8) {
      // inferno: he lifts off the ground in a burst of fire
      shell.fx.flash('rgba(255,120,20,0.55)', 400);
      shell.fx.sound.boom();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cackle(); }, 250);
      shell.fx.tint('rgba(120,10,0,0.32)');
      shake = 0.6;
    }
  }
  const dizzy = makeDizzyStars(0.45);
  scene.add(dizzy);
  let dizzyT = 0;
  const particles = createParticlePool(scene);

  // --- the trees -----------------------------------------------------------
  const KINDS = [
    { segs: 6, r: 0.55, bark: 0xeee8dc, barkAlt: 0xdcd5c6, marks: true, leaf: 0xb7d15c, leafDark: 0x93b24b, crown: 'round', limb: 'leafy' }, // birch
    { segs: 8, r: 0.72, bark: 0x8a5a34, barkAlt: 0x7a4c2b, leaf: 0x2b7a45, leafDark: 0x1f5a35, crown: 'cone', limb: 'bough' }, // pine
    { segs: 9, r: 0.88, bark: 0x6e5138, barkAlt: 0x5f4530, leaf: 0x4f8f3a, leafDark: 0x3d7530, crown: 'round', limb: 'leafy' }, // oak
    { segs: 10, r: 0.84, bark: 0x7b5a44, barkAlt: 0x6a4c39, leaf: 0xe36a2c, leafDark: 0xc9452a, crown: 'round', limb: 'leafy' }, // maple in autumn
    { segs: 12, r: 1.02, bark: 0xa14b2e, barkAlt: 0x8c3f27, leaf: 0x2f6b3a, leafDark: 0x245a30, crown: 'cone', limb: 'bough' }, // redwood
    { segs: 14, r: 1.18, bark: 0xb05a34, barkAlt: 0x9a4c2c, leaf: 0x356f3c, leafDark: 0x2a5c33, crown: 'cone', limb: 'bough' } // giant sequoia
  ];
  const kindOf = (i) => (i < KINDS.length ? KINDS[i] : KINDS[KINDS.length - 2 + (i % 2)]);
  const segsOf = (i) => kindOf(i).segs + Math.max(0, i - KINDS.length + 1) * 2;
  const offOf = (T) => T.k.r + 1.15; // where Minh stands from the trunk centre
  const mats = new Map();
  const mat = (c, extra) => {
    const key = c + (extra ? JSON.stringify(extra) : '');
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, extra || {})));
    return mats.get(key);
  };
  const innerWood = mat(0xe3b882);
  const knotMat = mat(0x4a2f1c);

  function makeSegment(T, branch, knot, n) {
    const k = T.k;
    const r = k.r * (1 - n * 0.012);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r, SEG_H - 0.03, 14), [mat(n % 2 ? k.bark : k.barkAlt), innerWood, innerWood]));
    if (k.marks) {
      for (let j = 0; j < 3; j++) {
        const a = -0.9 + j * 0.9 + (Math.random() - 0.5) * 0.4;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.22 + Math.random() * 0.2, 0.05, 0.04), mat(0x2b2723));
        m.position.set(Math.sin(a) * r, (Math.random() - 0.5) * 0.6, Math.cos(a) * r);
        m.rotation.y = a;
        g.add(m);
      }
    }
    if (knot) {
      // a gnarly knot: a dark burl bulging out of the front; takes two chops
      const burl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.42, 10, 8), mat(0x5a3a22));
      burl.scale.set(1, 0.8, 0.45);
      burl.position.set(0, 0, r * 0.92);
      g.add(burl);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.17, 8, 6), knotMat);
      eye.scale.set(1, 0.8, 0.5);
      eye.position.set(0, 0, r * 1.1);
      g.add(eye);
      g.userData.burl = burl;
    }
    const nBefore = g.children.length;
    if (branch !== 0) {
      const len = 2.0;
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, len, 8), mat(k.bark === 0xeee8dc ? 0x6b5a4a : k.bark));
      limb.rotation.z = Math.PI / 2;
      limb.position.set(branch * (r + len / 2 - 0.15), 0.05, 0);
      g.add(limb);
      if (k.limb === 'bough') {
        [[0.6, 0.55, 0.62, k.leafDark], [1.15, 0.5, 0.56, k.leaf], [1.65, 0.38, 0.48, k.leaf]].forEach(([dx, rr, h, c]) => {
          const t1 = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 7), mat(c, { flatShading: true }));
          t1.position.set(branch * (r + dx), 0.32, 0);
          const t2 = new THREE.Mesh(new THREE.ConeGeometry(rr * 0.72, h * 0.8, 7), mat(c, { flatShading: true }));
          t2.position.set(branch * (r + dx), 0.62, 0);
          g.add(t1, t2);
        });
      } else {
        [[0.9, 0.45, k.leafDark], [1.45, 0.55, k.leaf], [1.9, 0.4, k.leaf]].forEach(([dx, rr, c]) => {
          const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 0), mat(c, { flatShading: true }));
          b.position.set(branch * (r + dx), 0.35, (Math.random() - 0.5) * 0.3);
          g.add(b);
        });
      }
    }
    g.children.slice(nBefore).forEach((c) => (c.userData.branchPart = true));
    shadowize(g, true, true);
    return g;
  }

  function makeCrown(T) {
    const k = T.k;
    const g = new THREE.Group();
    if (k.crown === 'cone') {
      [[2.6, 2.6, 1.0], [2.1, 2.3, 2.6], [1.5, 2.0, 4.0], [0.9, 1.6, 5.2]].forEach(([rr, h, y], j) => {
        const c = new THREE.Mesh(new THREE.ConeGeometry(rr * k.r, h * (0.8 + k.r * 0.3), 9), mat(j % 2 ? k.leaf : k.leafDark, { flatShading: true }));
        c.position.y = y * (0.8 + k.r * 0.3);
        g.add(c);
      });
    } else {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(k.r * 0.6, k.r * 0.9, 1.4, 10), mat(k.bark));
      trunk.position.y = 0.7;
      g.add(trunk);
      [[0, 2.4, 0, 1.9], [-1.4, 1.9, 0.2, 1.3], [1.4, 2.0, -0.1, 1.35], [0.4, 3.4, 0, 1.3], [-0.6, 2.9, 0.6, 1.0]].forEach(([x, y, z, rr], j) => {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rr * (0.75 + k.r * 0.35), 1), mat(j % 2 ? k.leaf : k.leafDark, { flatShading: true }));
        b.position.set(x * k.r * 1.1, y, z);
        g.add(b);
      });
    }
    shadowize(g, true, true);
    return g;
  }

  // ---- forest critters on the trees (birds on branches, squirrels on limbs and trunks) ----
  // They sit and fidget; when the chopping reaches them (their log is 1 above the
  // cut) they jump away. In demon form (claws) they freeze in fear instead and his
  // next slash turns them into cartoon meat.
  const critters = [];
  const meats = [];
  function addCritter(T, entry, kind, where) {
    const r = entry.r;
    const b = entry.branch;
    const c = { kind, T, entry, state: 'idle', t: Math.random() * 6, delay: 0, vel: new THREE.Vector3(), seed: Math.random() * 10 };
    if (kind === 'bird') {
      const B = makeForestBird();
      Object.assign(c, B);
      if (where === 'leaves') {
        const dx = T.k.limb === 'bough' ? 1.15 : 1.45;
        B.group.position.set(b * (r + dx), T.k.limb === 'bough' ? 0.9 : 0.86, 0.05);
      } else {
        B.group.position.set(b * (r + 0.55), 0.17, 0.02);
      }
      B.group.rotation.y = b * 0.55;
    } else {
      const S = makeTreeSquirrel();
      Object.assign(c, S);
      if (where === 'limb') {
        // sitting up on the branch, between the trunk and the leaves
        S.group.position.set(b * (r + 0.5), 0.13, 0.02);
        S.group.rotation.y = b * 0.5;
      } else {
        // head-down on the front of the trunk, tail up, like squirrels do
        const sd = Math.random() < 0.5 ? -1 : 1;
        const a = sd * (0.25 + Math.random() * 0.25);
        S.group.position.set(Math.sin(a) * (r + 0.02), 0.05, Math.cos(a) * (r + 0.02));
        S.group.rotation.set(Math.PI / 2, 0, 0);
        S.group.rotation.order = 'YXZ';
        S.group.rotation.y = a;
        c.clinging = true;
      }
    }
    c.base = { pos: c.group.position.clone(), rot: c.group.rotation.clone() };
    entry.mesh.add(c.group);
    entry.critter = c;
    critters.push(c);
    return c;
  }
  function populate(T) {
    // only higher logs, so they're up in the tree when Minh arrives
    let n = 0;
    T.segs.forEach((entry, s) => {
      if (s < 3 || n >= 3) return;
      if (entry.branch !== 0 && Math.random() < 0.32) {
        if (Math.random() < 0.62) addCritter(T, entry, 'bird', Math.random() < 0.7 ? 'leaves' : 'limb');
        else addCritter(T, entry, 'squirrel', 'limb');
        n++;
      } else if (entry.branch === 0 && entry.hp === 1 && Math.random() < 0.13) {
        addCritter(T, entry, 'squirrel', 'trunk');
        n++;
      }
    });
  }
  // keep a critter where it is in the world, off the log it was sitting on
  function unhook(c) {
    if (c.group.parent !== scene) scene.attach(c.group);
    if (c.entry) c.entry.critter = null;
  }
  function startle(T) {
    T.segs.forEach((entry, idx) => {
      const c = entry.critter;
      if (!c || idx > 1 || c.state !== 'idle') return;
      if (mood.claws) {
        // too scared to move: he's too fast for them now
        c.state = 'scared';
        c.t = 0;
        if (c.kind === 'bird') shell.fx.sound.tweet();
        else shell.fx.sound.squeak();
        return;
      }
      c.state = 'startled';
      c.t = 0;
      c.delay = 0.05 + Math.random() * 0.18;
    });
  }
  function flee(c) {
    unhook(c);
    c.state = 'flee';
    c.t = 0;
    const w = new THREE.Vector3();
    c.group.getWorldPosition(w);
    const out = Math.sign(w.x - c.T.x) || (Math.random() < 0.5 ? -1 : 1);
    if (c.kind === 'bird') {
      c.vel.set(out * (2.2 + Math.random()), 2.5, -1.2 - Math.random());
      c.group.rotation.set(0, Math.atan2(c.vel.x, c.vel.z), 0);
      shell.fx.sound.tweet();
      shell.fx.sound.flap();
    } else {
      c.vel.set(out * (2.4 + Math.random() * 1.2), 4.5 + Math.random(), 0.6);
      c.group.rotation.set(0, out * Math.PI / 2, 0);
      shell.fx.sound.squeak();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.chitter(); }, 120);
    }
  }
  function sliceCritter(c) {
    unhook(c);
    c.state = 'gone';
    const at = new THREE.Vector3();
    c.group.getWorldPosition(at);
    at.y += 0.25;
    scene.remove(c.group);
    // three claw slashes right through it, a poof, feathers or fur ... and meat
    const slash = new THREE.Group();
    slash.userData.tempSlash = true;
    slash.position.copy(at).setZ(at.z + 0.2);
    scene.add(slash);
    addMarks(slash, 0.2, marks);
    particles.burst(at, 0xffffff, 16);
    if (c.kind === 'bird') {
      particles.burst(at, c.colors[0], 12);
      particles.burst(at, c.colors[1], 8);
    } else {
      particles.burst(at, 0x9a5b2c, 14);
      particles.burst(at, 0xe6c8a2, 6);
    }
    shell.fx.sound.slice();
    shell.fx.sound.poof();
    const pieces = c.kind === 'bird' ? [makeDrumstick(), makeDrumstick()] : [makeHam()];
    pieces.forEach((m, j) => {
      m.position.copy(at);
      scene.add(m);
      const away = -side;
      meats.push({
        m,
        vel: new THREE.Vector3(away * (1.0 + Math.random() * 1.4) + (j ? 0.9 : 0) * away, 4.2 + Math.random() * 1.2, 2.5 + Math.random() * 0.8),
        spin: new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 14),
        t: 0,
        rest: false,
        plopped: false,
        lift: c.kind === 'bird' ? 0.15 : 0.27
      });
    });
    score += 50;
    shell.fx.pulseIcon('🍖');
    shake = Math.max(shake, 0.12);
  }
  // in demon form, a slash rips through anything sitting on the next two logs
  function slashCritters(T) {
    if (!mood.claws) return;
    T.segs.slice(0, 2).forEach((entry) => {
      if (entry.critter && (entry.critter.state === 'idle' || entry.critter.state === 'scared')) sliceCritter(entry.critter);
    });
  }
  function updateCritters(dt, t) {
    for (let i = critters.length - 1; i >= 0; i--) {
      const c = critters[i];
      c.t += dt;
      const g = c.group;
      if (c.state === 'gone') {
        critters.splice(i, 1);
        continue;
      }
      if (c.state === 'idle' || c.state === 'startled' || c.state === 'scared') {
        const tt = t + c.seed;
        if (c.kind === 'bird') {
          // looks around, pecks now and then, little hops, tail bobs
          c.head.rotation.y = Math.sin(tt * 1.3) * 0.6 + (Math.sin(tt * 0.37) > 0.6 ? 0.5 : 0);
          c.head.rotation.x = Math.max(0, Math.sin(tt * 2.1) - 0.8) * 3;
          c.tail.rotation.x = -0.5 + Math.sin(tt * 6) * 0.08;
          const hop = Math.max(0, Math.sin(tt * 2.6) - 0.9) * 2.2;
          c.body.position.y = hop * 0.25;
          c.wings.forEach((w) => (w.rotation.z = w.userData.sd * (hop * 1.5)));
        } else {
          // tail flicks and head turns
          c.tail.rotation.x = Math.sin(tt * 4) * 0.18 + (Math.sin(tt * 0.9) > 0.7 ? Math.sin(tt * 22) * 0.2 : 0);
          c.head.rotation.y = Math.sin(tt * 1.1) * 0.5;
          c.head.rotation.x = Math.sin(tt * 1.7) * 0.1;
        }
        if (c.state === 'startled') {
          // a startled jump in place first
          g.position.y = c.base.pos.y + Math.sin(Math.min(1, c.t / c.delay) * Math.PI) * 0.12;
          if (c.kind === 'bird') c.wings.forEach((w) => (w.rotation.z = w.userData.sd * 1.2));
          if (c.t >= c.delay) flee(c);
        } else if (c.state === 'scared') {
          // frozen in fear, trembling
          g.position.x = c.base.pos.x + Math.sin(t * 95) * 0.025;
          c.body.scale.set(1.08, 1.12, 1.08);
          if (c.kind === 'bird') c.wings.forEach((w) => (w.rotation.z = w.userData.sd * (0.5 + Math.sin(t * 70) * 0.2)));
          else c.tail.rotation.x = 0.4 + Math.sin(t * 80) * 0.1;
        }
        continue;
      }
      if (c.state === 'flee') {
        if (c.kind === 'bird') {
          // flaps hard, climbs away over the forest
          c.vel.y += dt * 2.5;
          c.vel.x *= 1 + dt * 0.6;
          g.position.addScaledVector(c.vel, dt);
          c.body.rotation.x = -0.35;
          c.wings.forEach((w) => (w.rotation.z = w.userData.sd * (0.3 + Math.sin(c.t * 42) * 1.1)));
          c.head.rotation.set(0, 0, 0);
          if (c.t > 2.2) {
            scene.remove(g);
            critters.splice(i, 1);
          }
        } else {
          // a leap off the tree, a bouncy landing, then it scampers into the forest
          if (!c.landed) {
            c.vel.y -= 18 * dt;
            g.position.addScaledVector(c.vel, dt);
            c.body.rotation.x = -0.4;
            if (g.position.y <= 0) {
              g.position.y = 0;
              c.landed = true;
              c.t = 0;
              shell.fx.sound.land();
            }
          } else {
            const squash = Math.max(0, 1 - c.t * 5);
            c.body.scale.set(1 + squash * 0.3, 1 - squash * 0.35, 1 + squash * 0.3);
            c.body.rotation.x = 0;
            if (c.t > 0.18) {
              const dir = Math.sign(c.vel.x) || 1;
              g.rotation.y = dir > 0 ? 2.4 : -2.4; // turns and runs back into the trees
              g.position.x += dir * dt * 2.5;
              g.position.z -= dt * 5;
              c.body.position.y = Math.abs(Math.sin(c.t * 22)) * 0.25;
            }
            if (c.t > 2.2) {
              scene.remove(g);
              critters.splice(i, 1);
            }
          }
        }
      }
    }
    // cartoon meat: flies, bounces, lies there steaming, then shrinks away
    for (let i = meats.length - 1; i >= 0; i--) {
      const M = meats[i];
      M.t += dt;
      if (!M.rest) {
        M.vel.y -= 18 * dt;
        M.m.position.addScaledVector(M.vel, dt);
        M.m.rotation.x += M.spin.x * dt;
        M.m.rotation.y += M.spin.y * dt;
        M.m.rotation.z += M.spin.z * dt;
        if (M.m.position.y <= M.lift) {
          M.m.position.y = M.lift;
          if (!M.plopped) {
            M.plopped = true;
            shell.fx.sound.plop();
          }
          if (M.vel.y < -2.5) {
            M.vel.y *= -0.38;
            M.vel.x *= 0.5;
            M.vel.z *= 0.5;
            M.spin.multiplyScalar(0.4);
            M.squash = 1;
          } else {
            M.rest = true;
            M.restT = M.t;
          }
        }
      } else {
        // settle flat on its side
        M.m.rotation.x += (0 - M.m.rotation.x) * Math.min(1, dt * 8);
        M.m.rotation.z += (0 - M.m.rotation.z) * Math.min(1, dt * 8);
      }
      M.squash = Math.max(0, (M.squash || 0) - dt * 5);
      let s = 1 + Math.sin(M.squash * Math.PI) * 0.25;
      const age = M.t - (M.restT || 99);
      if (age > 3.2) s *= Math.max(0, 1 - (age - 3.2) / 0.4);
      M.m.scale.set(s, 2 - s, s);
      if (age > 3.2 && Math.random() < dt * 6) particles.burst(M.m.position.clone().setY(M.lift + 0.3), 0xffffff, 2);
      if (age > 3.6) {
        scene.remove(M.m);
        meats.splice(i, 1);
      }
    }
  }

  const trees = [];
  function buildTree(i) {
    const k = kindOf(i);
    const T = { i, k, x: i * GAP, group: new THREE.Group(), segs: [], drop: 0, crown: null, fall: null };
    T.group.position.x = T.x;
    scene.add(T.group);
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(k.r * 1.12, k.r * 1.32, BASE_Y, 14), [mat(k.bark), innerWood, innerWood]);
    stump.position.y = BASE_Y / 2;
    shadowize(stump, true, true);
    T.group.add(stump);
    const dirt = new THREE.Mesh(new THREE.CircleGeometry(k.r + 2.4, 28), mat(0x9a7552, { roughness: 1 }));
    dirt.rotation.x = -Math.PI / 2;
    dirt.position.y = 0.012;
    dirt.receiveShadow = true;
    T.group.add(dirt);
    // harder as you go: more branches, branches repeating on one side, knots
    const L = i;
    const pBranch = Math.min(0.8, 0.32 + 0.08 * L);
    const pRepeat = Math.min(0.6, 0.25 + 0.06 * L);
    const pKnot = L < 2 ? 0 : Math.min(0.32, 0.1 + 0.05 * (L - 2));
    const n = segsOf(i);
    let prev = 0;
    for (let s = 0; s < n; s++) {
      let b = 0;
      if (s >= 2) {
        // never opposite branches back to back (always fair)
        if (prev !== 0) b = Math.random() < pRepeat ? prev : 0;
        else b = Math.random() < pBranch ? (Math.random() < 0.5 ? -1 : 1) : 0;
      }
      // the very first tree always has a branch on the right at log 2: the countdown's
      // last hint points at it (it glows red, so you chop from the left)
      if (i === 0 && s === 2) b = 1;
      if (i === 0 && s === 3 && b === -1) b = 0;
      const knot = s >= 1 && Math.random() < pKnot;
      const mesh = makeSegment(T, b, knot, s);
      T.group.add(mesh);
      T.segs.push({ branch: b, hp: knot ? 2 : 1, mesh, r: k.r * (1 - s * 0.012) });
      prev = b;
    }
    T.crown = makeCrown(T);
    T.group.add(T.crown);
    layoutTree(T);
    trees[i] = T;
    populate(T);
    return T;
  }
  function layoutTree(T) {
    T.segs.forEach((s, idx) => (s.mesh.position.y = BASE_Y + idx * SEG_H + SEG_H / 2 + T.drop));
    if (!T.fall) T.crown.position.y = BASE_Y + T.segs.length * SEG_H + T.drop;
  }
  buildTree(0);
  buildTree(1);
  buildTree(2);

  let cur = 0; // index of the tree being chopped
  let phase = 'ready';
  let side = -1;
  let stunTimer = 0;
  let shake = 0;
  let score = 0;
  let chops = 0;
  let felled = 0;
  let combo = 0;
  let run = null; // { from, to, t, dur }
  let startTime = 0;
  let rafId = 0;
  let alive = true;
  let camX = 0;
  const flying = [];

  function placeLumber() {
    const T = trees[cur];
    lumber.position.set(T.x + side * offOf(T), 0, 0.25);
    lumber.scale.x = side === -1 ? 1.45 : -1.45;
  }
  placeLumber();

  function setAxeGlow(mult) {
    const m = axeBlade.material;
    if (mood.axeLocked) return;
    m.emissive.setHex(mult >= 2 ? 0xff7a1a : 0x000000);
    m.emissiveIntensity = mult >= 3 ? 1.6 : mult >= 2 ? 0.8 : 0;
  }

  function chop(chosen) {
    if (phase !== 'playing' || stunTimer > 0 || run) return;
    const T = trees[cur];
    if (!T || T.fall) return;
    side = chosen;
    placeLumber();
    swing.start(() => {
      jolt = 1;
      shake = Math.max(shake, 0.06);
    });
    slashCritters(T);
    const seg = T.segs[0];
    if (seg.branch === side) {
      if (!mood.unstoppable) return bonk(T);
      smashBranch(T, seg);
    }
    if (seg.hp > 1) {
      // first chop into a knot: a dull thunk, chips, the burl cracks
      seg.hp--;
      shell.fx.sound.thud();
      particles.burst(new THREE.Vector3(T.x + side * 0.6, 1.1, 0.6), 0x6b4a2c, 8);
      if (seg.mesh.userData.burl) seg.mesh.userData.burl.scale.multiplyScalar(0.7);
      return;
    }
    if (seg.critter) flee(seg.critter); // never carried off on a flying log
    T.segs.shift();
    T.group.remove(seg.mesh);
    seg.mesh.position.set(T.x, BASE_Y + SEG_H / 2, 0);
    scene.add(seg.mesh);
    flying.push({ mesh: seg.mesh, vx: -side * (10 + Math.random() * 4), vy: 4.5 + Math.random() * 2, vr: -side * 9, life: 0.8 });
    T.drop = SEG_H;
    chops++;
    combo++;
    mood.setChops(chops);
    const mult = combo >= 16 ? 3 : combo >= 8 ? 2 : 1;
    score += 25 * mult;
    particles.burst(new THREE.Vector3(T.x + side * 0.75, 1.1, 0.3), mult >= 2 ? 0xf5d27a : 0xe3b882, mult >= 2 ? 12 : 7);
    if (mult >= 2) particles.burst(new THREE.Vector3(T.x + side * 0.95, 1.5, 0.35), 0xff8a1c, mult >= 3 ? 12 : 6);
    setAxeGlow(mult);
    if (mood.claws) {
      // claws rip into the wood instead, leaving glowing scratch marks
      shell.fx.sound.swish();
      shell.fx.sound.crunch();
      mood.onChop();
      clawMarks();
    } else {
      shell.fx.sound.chop();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.whoosh(0.22); }, 40);
    }
    if (combo % 8 === 0) {
      shell.fx.sound.chime(mult);
      shell.fx.setIcon('🔥', mult);
    }
    if (T.segs.length === 0) return fell(T);
    startle(T);
    if (T.segs[0].branch === side) {
      if (mood.unstoppable) smashBranch(T, T.segs[0]);
      else bonk(T);
    }
  }

  const marks = [];
  // demon claws leave three glowing scratches on the trunk that fade away
  function clawMarks() {
    const T = trees[cur];
    if (!T || !T.segs[0]) return;
    addMarks(T.segs[0].mesh, T.k.r, marks);
  }

  // Berserk: a branch that reaches him just snaps off and flies away
  function smashBranch(T, seg) {
    seg.branch = 0;
    const parts = seg.mesh.children.filter((c) => c.userData.branchPart);
    parts.forEach((part) => {
      scene.attach(part);
      flying.push({ mesh: part, vx: side * (5 + Math.random() * 5), vy: 5 + Math.random() * 3, vr: side * (8 + Math.random() * 6), life: 1.0 });
    });
    const at = new THREE.Vector3(T.x + side * (T.k.r + 1.2), 1.7, 0.3);
    particles.burst(at, T.k.leafDark, 14);
    particles.burst(at, 0xe3b882, 10);
    shell.fx.sound.crash();
    shell.fx.sound.rustle();
    shake = Math.max(shake, 0.18);
    score += 25;
  }

  // the transformation moment: a flash of light, a burst, a shake and a fanfare
  function celebrateTransform(at) {
    if (mood.manic) {
      // manic: a bright flash, a jolt, a burst of chips, and a giggle that won't stop
      shell.fx.flash('rgba(255,255,255,0.8)', 380);
      shake = 0.45;
      shell.fx.sound.chime(3);
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.giggle(); }, 150);
      [0xe3b882, 0xffffff, 0xf5d27a].forEach((c) => particles.burst(new THREE.Vector3(at.x, 1.6, at.z + 0.3), c, 18));
      if (mood.kind === 'unhinged') {
        // a red pulse at the edge of the screen, like a racing heartbeat
        let on = false;
        const id = setInterval(() => {
          if (!alive) return clearInterval(id);
          on = !on;
          shell.fx.tint(on ? 'rgba(200,0,0,0.14)' : null);
        }, 420);
      }
      if (mood.kind === 'berserk') shell.fx.tint('rgba(255,80,0,0.12)');
      return;
    }
    if (mood.evil) {
      // evil: a dark red flash, thunder, a cackle, and the whole forest goes gloomy
      shell.fx.flash('rgba(120,0,10,0.7)', 700);
      shell.fx.tint('rgba(50,0,25,0.2)');
      shake = 0.7;
      shell.fx.sound.boom();
      shell.fx.sound.drum();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cackle(); }, 250);
      [0x2a0a12, 0xff2a1a, 0x7a1fa2].forEach((c) => particles.burst(new THREE.Vector3(at.x, 1.4, at.z + 0.3), c, 18));
      scene.traverse((o) => {
        if (o.isHemisphereLight) {
          o.intensity *= 0.62;
          o.color.lerp(new THREE.Color(0xb07aa0), 0.5);
        } else if (o.isDirectionalLight) {
          o.intensity *= 0.6;
          o.color.lerp(new THREE.Color(0xff6a5a), 0.45);
        }
      });
      if (scene.fog) scene.fog.color.lerp(new THREE.Color(0x5a3a52), 0.45);
      if (scene.background && scene.background.isColor) scene.background.lerp(new THREE.Color(0x5a3a52), 0.45);
      if (new URLSearchParams(window.location.search).get('tf') === 'chainsaw') shell.fx.loop('engine', 0.35);
      return;
    }
    shell.fx.flash('rgba(255,244,200,0.85)', 520);
    shake = 0.5;
    shell.fx.sound.chime(3);
    setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cheer(); }, 120);
    [0xffd54a, 0xffffff, 0xff9f43].forEach((c) => particles.burst(new THREE.Vector3(at.x, 1.6, at.z + 0.3), c, 16));
  }

  function bonk(T) {
    mood.ouch();
    combo = 0;
    stunTimer = 0.48;
    shake = 0.32;
    dizzyT = 1.0;
    score = Math.max(0, score - 50);
    setAxeGlow(1);
    shell.fx.setIcon(null);
    shell.fx.sound.bonk();
    shell.fx.sound.rustle();
    particles.burst(new THREE.Vector3(T.x + side * 1.8, 1.7, 0.2), T.k.leafDark, 14);
  }

  // Timber! The crown topples back into the forest, then Minh runs on
  function fell(T) {
    felled++;
    score += 100 * (T.i + 1);
    T.fall = { t: 0, v: 0, a: 0, landed: false };
    shell.fx.sound.whoosh(0.5);
    shell.fx.pulseIcon('🌲');
    if (!trees[T.i + 3]) buildTree(T.i + 3);
    // no waiting around: Minh sets off while the crown is still coming down
    setTimeout(() => {
      if (alive && phase === 'playing' && !run) startRun();
    }, 320);
  }

  function startRun() {
    const next = trees[cur + 1];
    const from = lumber.position.x;
    side = -1;
    const to = next.x - offOf(next);
    run = { from, to, t: 0, dur: Math.max(0.55, (to - from) / 10.5), steps: 0 };
    lumber.scale.x = 1.45;
  }

  // ---- Gesture hints during the 3-2-1 (owner: "just do it for His & Hers. Timber as well") ----
  // 3 = tap the left half: Minh swings from the left; 2 = tap the right half: he hops over
  // and swings from the right; 1 = the low branch on the right glows red → tap the left
  // half: he hops back to the safe side. Demo swings only (no logs are cut).
  const hint = makeGestureHint(root);
  const warnGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeGlowTexture('dot'), color: 0xff2a1a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })
  );
  warnGlow.userData.cozyDone = true;
  warnGlow.scale.set(4.2, 2.4, 1);
  let warnOn = false;
  function demoSwing(s) {
    side = s;
    placeLumber();
    swing.start(() => {
      jolt = 0.6;
      shell.fx.sound.chop();
    });
  }
  function showHint(n) {
    const T = trees[cur];
    if (n === 3) {
      hint.show('tap-left', { tint: { left: 'rgba(255,255,255,0.16)' } });
      setTimeout(() => alive && demoSwing(-1), 420);
    } else if (n === 2) {
      hint.show('tap-right', { tint: { right: 'rgba(255,255,255,0.16)' } });
      setTimeout(() => alive && demoSwing(1), 420);
    } else if (n === 1) {
      hint.show('tap-left', { tint: { right: 'rgba(239,68,68,0.16)', left: 'rgba(255,255,255,0.16)' } });
      const seg = T && T.segs.find((e) => e.branch !== 0);
      if (seg) {
        warnGlow.position.set(seg.branch * (seg.r + 1.1), 0.25, 0.4);
        seg.mesh.add(warnGlow);
        warnOn = true;
      }
      setTimeout(() => alive && demoSwing(-1), 420);
    } else {
      hint.remove();
      warnOn = false;
      if (warnGlow.parent) warnGlow.parent.remove(warnGlow);
    }
  }

  shell.onStart(
    () => {
      phase = 'playing';
      startTime = performance.now();
      shell.fx.loop('birds', 0.9);
    },
    { stepMs: HINT_STEP_MS, onCount: showHint }
  );
  root.querySelector('#wc-left').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    chop(-1);
  });
  root.querySelector('#wc-right').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    chop(1);
  });
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    chop(e.clientX < window.innerWidth / 2 ? -1 : 1);
  });
  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      chop(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      chop(1);
    }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (warnOn) warnGlow.material.opacity = 0.8 + Math.sin(t * 14) * 0.2;
    trees.forEach((T) => {
      if (!T) return;
      T.drop *= Math.pow(0.001, dt);
      layoutTree(T);
      if (T.fall && !T.fall.landed) {
        // the crown tips over backwards, faster and faster, and crashes down
        const f = T.fall;
        f.t += dt;
        f.v += dt * (5 + f.a * 12);
        f.a = Math.min(Math.PI / 2 - 0.08, f.a + f.v * dt);
        T.crown.rotation.x = -f.a;
        T.crown.position.y = BASE_Y + Math.max(0, 0.3 - f.a * 0.2);
        if (f.a >= Math.PI / 2 - 0.08) {
          f.landed = true;
          shake = 0.4;
          if (phase === 'playing') {
            shell.fx.sound.crash();
            shell.fx.sound.thud();
          }
          for (let j = 0; j < 4; j++) particles.burst(new THREE.Vector3(T.x + (Math.random() - 0.5) * 2, 0.4, -2 - j * 1.4), j % 2 ? T.k.leaf : 0xc9b08a, 12);
        }
      }
    });

    if (run) {
      run.t += dt;
      const k = Math.min(1, run.t / run.dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      lumber.position.x = run.from + (run.to - run.from) * e;
      lumber.position.z = 0.25 + Math.sin(k * Math.PI) * 1.3; // swing out onto the trail around the stump
      lumber.position.y = Math.abs(Math.sin(run.t * 16)) * 0.18;
      lumber.rotation.z = -0.12;
      const steps = Math.floor(run.t * 8);
      if (steps > run.steps) {
        run.steps = steps;
        if (phase === 'playing') shell.fx.sound.step();
      }
      if (k >= 1) {
        run = null;
        cur++;
        lumber.position.y = 0;
        lumber.rotation.z = 0;
        side = -1;
        placeLumber();
      }
    }

    swing.update(dt, t);
    mood.update(dt, t);
    updateCritters(dt, t);
    fadeMarks(marks, dt);
    // Babe the ox (Paul Bunyan) trots along behind Minh
    if (mood.ox) {
      mood.ox.position.x += (lumber.position.x - 3.2 - mood.ox.position.x) * Math.min(1, dt * 2.5);
    }
    const TT = trees[cur];
    if (jolt > 0 && TT && !TT.fall) {
      jolt = Math.max(0, jolt - dt * 6);
      TT.segs.forEach((sg) => (sg.mesh.position.x = Math.sin(jolt * 40) * 0.07 * jolt * -side));
    }
    if (stunTimer > 0) {
      stunTimer = Math.max(0, stunTimer - dt);
      lumber.rotation.z = Math.sin(stunTimer * 40) * 0.12;
    } else if (!run) lumber.rotation.z = 0;
    dizzy.visible = dizzyT > 0;
    if (dizzyT > 0) {
      dizzyT -= dt;
      dizzy.position.set(lumber.position.x, 3.35, lumber.position.z);
      dizzy.rotation.y += dt * 7;
    }

    for (let i = flying.length - 1; i >= 0; i--) {
      const fl = flying[i];
      fl.life -= dt;
      fl.mesh.position.x += fl.vx * dt;
      fl.mesh.position.y += fl.vy * dt;
      fl.vy -= 22 * dt;
      fl.mesh.rotation.z += fl.vr * dt;
      if (fl.life <= 0) {
        scene.remove(fl.mesh);
        flying.splice(i, 1);
      }
    }

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, `${felled}`, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(
          score,
          ctx.lang === 'vi'
            ? `Timber! Bạn đã đốn ${felled} cây (${chops} khúc gỗ) cho xưởng mộc của Minh!`
            : `Timber! You felled ${felled} tree${felled === 1 ? '' : 's'} (${chops} log${chops === 1 ? '' : 's'}) for Minh’s workshop!`
        );
        if (!ctx.isPlaytest) return;
      }
    }

    // the camera follows Minh down the trail
    const targetX = run ? lumber.position.x + 1.9 : trees[cur].x;
    camX += (targetX - camX) * Math.min(1, dt * (run ? 6 : 3));
    const sway = Math.sin(t * 0.5) * 0.2;
    camera.position.x = camX + sway + (shake > 0 ? (Math.random() - 0.5) * 0.34 : 0);
    if (shake > 0) shake -= dt;
    camLook.set(camX, 3.1, 0);
    camera.lookAt(camLook);
    far.position.x = camX * 0.9;
    sun.position.set(camX - 9, 16, 14);
    sun.target.position.set(camX, 0, 0);

    particles.update(dt);
    renderer.render(scene, camera);
  }
  animate();

  if (new URLSearchParams(window.location.search).get('debug') === '1') {
    window.__timber2 = {
      state: () => ({ cur, felled, chops, score, running: !!run, segs: trees[cur] ? trees[cur].segs.map((s) => s.branch + (s.hp > 1 ? 'k' : '')) : [] }),
      mood: (n) => mood.setChops(n),
      transform: (k) => mood.transform(k),
      // put a critter on the current tree's log idx (for tests)
      critter: (kind, idx, where) => {
        const T = trees[cur];
        const e = T.segs[idx];
        if (!e || e.critter) return false;
        addCritter(T, e, kind, where || (kind === 'bird' ? 'leaves' : e.branch ? 'limb' : 'trunk'));
        return true;
      },
      critters: () => critters.map((c) => c.kind + ':' + c.state),
      // chop the right way automatically (for tests)
      auto: () => {
        const T = trees[cur];
        if (!T || run || T.fall || stunTimer > 0) return;
        const nextB = T.segs[1] ? T.segs[1].branch : 0;
        const b0 = T.segs[0].branch;
        let s = side;
        if (b0 === s || nextB === s) s = -s;
        if (b0 === s || (T.segs[0].hp === 1 && nextB === s)) s = -s;
        chop(s);
      }
    };
  }

  ctx.registerCleanup(() => {
    alive = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    shell.dispose();
  });
}

// ============================================================================
// 5. THY'S GARDEN DEFENSE — BACKYARD GARDEN VS. SQUIRRELS (Raised Beds + Sneaky Squirrels!)
// ============================================================================
export function runGardenBloom3D(stage, ctx) {
  const DURATION = ctx.duration || 45; // longer round so the pressure can build

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Thy’s Backyard Garden',
    title: "Thy's Garden<br />Defense",
    subtitle: 'Thy’s seedlings grow into sunflowers, tomatoes, carrots & lettuce—tap sneaky squirrels before they dig up the garden!',
    legendHtml: `
      <div><strong>🌱 PICK</strong>Tap ripe plants<br />(+100)</div>
      <div><strong>🐿️ SHOO!</strong>Tap squirrels<br />(+60)</div>
      <div><strong>🕳️ DUG UP</strong>Lost plant<br />(-50)</div>
    `,
    startBtnLabel: 'Defend the Garden →',
    statEmoji: '🧺',
    duration: DURATION,
    controlsHtml: '',
    bgHex: 0xf2be85,
    fogDensity: 0.0085,
    baseFov: 52,
    minAspect: 1.05
  });

  const { scene, camera, renderer } = shell;
  // Thy's backyard at golden hour: picket fence, fluffy trees, string lights.
  const CAM_LOOK = new THREE.Vector3(0, 0.2, -1.4);
  const _tmpV = new THREE.Vector3();
  camera.position.set(0, 7.4, 9.4);
  camera.lookAt(CAM_LOOK);

  applySunsetLook(scene, renderer, { fogDensity: 0.016, sunPos: [-8, 16, 12], shadowExtent: 11, skySunPos: [8, 16, -150] });

  // Soft green lawn with a lighter mown stripe pattern
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({ color: 0x4e8f4b, roughness: 0.95 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.02;
  lawn.receiveShadow = true;
  scene.add(lawn);
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x5a9c55, roughness: 0.95 });
  for (let x = -7; x <= 7; x += 2.8) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 14), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(x, -0.01, 0.5);
    stripe.receiveShadow = true;
    scene.add(stripe);
  }

  // White picket fence around the back and sides
  const picketMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.6 });
  const backZ = -5.8;
  const backPickets = []; // the tank smashes through these at the end
  for (let x = -7.6; x <= 7.6; x += 0.42) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.3, 0.07), picketMat);
    picket.position.set(x, 0.65, backZ);
    scene.add(picket);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 4), picketMat);
    tip.rotation.y = Math.PI / 4;
    tip.position.set(x, 1.41, backZ);
    scene.add(tip);
    backPickets.push({ x, parts: [picket, tip] });
  }
  // the rails are split into short sections so a gap can be smashed out
  const railBits = [];
  [0.4, 1.0].forEach((y) => {
    for (let x = -7.2; x <= 7.21; x += 1.2) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 0.05), picketMat);
      rail.position.set(x, y, backZ - 0.06);
      scene.add(rail);
      railBits.push({ x, parts: [rail] });
    }
  });
  [-7.8, 7.8].forEach((fx) => {
    for (let z = backZ; z <= 5; z += 0.42) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.3, 0.26), picketMat);
      picket.position.set(fx, 0.65, z);
      scene.add(picket);
    }
  });

  // Minh & Thy's cream house with a forest-green roof, further back
  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(7, 3.4, 4), new THREE.MeshStandardMaterial({ color: 0xfcf3e6, roughness: 0.8 }));
  houseBody.position.set(-4.5, 1.7, -16);
  scene.add(houseBody);
  const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.7 }));
  houseRoof.rotation.y = Math.PI / 4;
  houseRoof.position.set(-4.5, 4.5, -16);
  scene.add(houseRoof);
  const windowMat = new THREE.MeshStandardMaterial({ color: 0xffd88a, emissive: 0xffb84d, emissiveIntensity: 0.8 });
  [-6, -3].forEach((x) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), windowMat);
    w.position.set(x, 2.0, -13.98);
    scene.add(w);
  });

  // Fluffy trees peeking over the fence
  [[-6.2, -8, 1.5, 0x2f7a43], [4.5, -9.5, 1.8, 0x3a8a4c], [8.5, -7, 1.3, 0x2b6e3e], [-11, -9, 1.6, 0x34804a], [12, -10, 1.5, 0x2f7a43], [1.5, -14, 2.0, 0x2b6e3e]].forEach(([x, z, sz, col]) => {
    const tree = makeFluffyTree(sz, col);
    tree.position.set(x, 0, z);
    scene.add(tree);
  });

  // String lights along the back fence posts
  [-7.6, 0, 7.6].forEach((x) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c3c24 }));
    pole.position.set(x, 1.7, backZ + 0.2);
    scene.add(pole);
  });
  scene.add(makeStringLights([-7.6, 3.3, backZ + 0.2], [0, 3.3, backZ + 0.2], 14, 0.55));
  scene.add(makeStringLights([0, 3.3, backZ + 0.2], [7.6, 3.3, backZ + 0.2], 14, 0.55));

  // 3x3 raised cedar beds, each with a growing plant
  const beds = [];
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0xb07040, roughness: 0.7 });
  const cedarRimMat = new THREE.MeshStandardMaterial({ color: 0xc98a52, roughness: 0.65 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 1 });
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0f, roughness: 1 });

  // Phones held upright get a taller layout: columns closer, rows further apart,
  // so the garden fills the tall screen instead of a thin strip at the top.
  const TALL = window.innerHeight > window.innerWidth * 1.15;
  const GAP_X = TALL ? 2.15 : 2.45;
  const GAP_Z = TALL ? 3.45 : 2.45;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = (c - 1) * GAP_X;
      const z = (r - 1) * GAP_Z + (TALL ? 0.35 : 0);
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.56, 1.9), cedarMat);
      frame.position.y = 0.28;
      g.add(frame);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 2.0), cedarRimMat);
      rim.position.y = 0.58;
      g.add(rim);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 1.68), soilMat);
      soil.position.y = 0.6;
      g.add(soil);
      // Dug-up hole (shown after a squirrel wrecks the plant)
      const hole = new THREE.Group();
      const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.05, 14), holeMat);
      pit.position.y = 0.67;
      hole.add(pit);
      for (let i = 0; i < 6; i++) {
        const clump = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), soilMat);
        const a = (i / 6) * Math.PI * 2;
        clump.position.set(Math.cos(a) * 0.55, 0.72, Math.sin(a) * 0.55);
        hole.add(clump);
      }
      hole.visible = false;
      g.add(hole);
      shadowize(g);
      scene.add(g);
      beds.push({ group: g, x, z, plant: null, hole, emptyTimer: 0, targetedBy: null });
    }
  }

  // ---------------------------------------------------------------- plants
  const PLANT_TYPES = [
    { kind: 'sunflower', label: '🌻', pts: 100 },
    { kind: 'tomato', label: '🍅', pts: 100 },
    { kind: 'carrot', label: '🥕', pts: 100 },
    { kind: 'pinkflower', label: '🌸', pts: 100 },
    { kind: 'lettuce', label: '🥬', pts: 100 }
  ];
  const leafGreen = new THREE.MeshStandardMaterial({ color: 0x3f9a46, roughness: 0.7, flatShading: true });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x2c7a37, roughness: 0.75, flatShading: true });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x7cc94e, roughness: 0.7, flatShading: true });
  const leafHeart = new THREE.MeshStandardMaterial({ color: 0xb4e35c, roughness: 0.65, flatShading: true });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.7 });
  const bladeGeo = new THREE.SphereGeometry(1, 10, 8);

  // ---- easing helpers for natural, staggered growth ----
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const span = (g, a, b) => clamp01((g - a) / (b - a));
  const smooth = (t) => t * t * (3 - 2 * t);
  const popIn = (t) => (t <= 0 ? 0 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2); // ease-out with a little overshoot

  // A leaf blade on a hinge: `pivot` turns it around the stem (azimuth), `hinge`
  // leans it from upright (0) outwards; the blade's base sits on the hinge.
  function blade(len, wid, mat, thick = 0.035) {
    const pivot = new THREE.Group();
    const hinge = new THREE.Group();
    pivot.add(hinge);
    const m = new THREE.Mesh(bladeGeo, mat);
    m.scale.set(wid, len / 2, thick);
    m.position.y = len / 2;
    m.rotation.x = 0.12; // slight cup
    hinge.add(m);
    return { pivot, hinge };
  }

  // Seedling leaves every plant starts with (they fade as the real leaves take over)
  function addCotyledons(group, keep = 0.4) {
    const leaves = [0, Math.PI].map((az) => {
      const b = blade(0.15, 0.085, leafLight, 0.03);
      b.pivot.rotation.y = az;
      b.pivot.position.y = 0.02;
      group.add(b.pivot);
      return b;
    });
    return (g) => {
      const s = popIn(span(g, 0, 0.12)) * (1 - (1 - keep) * span(g, 0.35, 0.65));
      leaves.forEach((b) => {
        b.pivot.scale.setScalar(Math.max(0.001, s));
        b.hinge.rotation.x = 0.3 + 0.9 * smooth(span(g, 0, 0.14));
      });
    };
  }

  // Each plant returns `update(g)` (g = 0 seed … 1 ripe). Parts grow in order: sprout,
  // stem lengthening, leaves unfurling at their nodes, bud, then the flower/fruit.
  function buildPlant(type) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    const crop = new THREE.Group();
    root.add(body);
    root.add(crop);
    const steps = [];

    if (type.kind === 'sunflower' || type.kind === 'pinkflower') {
      const sun = type.kind === 'sunflower';
      const tall = sun ? 1.3 : 0.85;
      steps.push(addCotyledons(body, 0));
      const stemGeo = new THREE.CylinderGeometry(sun ? 0.045 : 0.032, sun ? 0.065 : 0.045, tall, 8);
      stemGeo.translate(0, tall / 2, 0);
      const stem = new THREE.Mesh(stemGeo, stemMat);
      body.add(stem);
      const nodes = sun
        ? [[0.22, 0, 0.5], [0.22, Math.PI, 0.5], [0.48, Math.PI / 2, 0.44], [0.48, -Math.PI / 2, 0.44], [0.72, 0.6, 0.36]]
        : [[0.3, 0.4, 0.34], [0.3, Math.PI + 0.4, 0.34], [0.58, Math.PI / 2 + 0.4, 0.27]];
      const leaves = nodes.map(([f, az, len]) => {
        const b = blade(len, len * 0.42, leafGreen);
        b.pivot.rotation.y = az;
        body.add(b.pivot);
        return { b, f };
      });
      // flower head: faces the sky as a bud, turns to the camera as it opens
      const head = new THREE.Group();
      crop.add(head);
      const coreR = sun ? 0.19 : 0.085;
      const calyx = new THREE.Mesh(bladeGeo, stemMat);
      calyx.scale.set(coreR * 0.95, coreR * 0.95, coreR * 1.1);
      calyx.position.z = -coreR * 0.45;
      head.add(calyx);
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(coreR, coreR, 0.06, 18),
        new THREE.MeshStandardMaterial({ color: sun ? 0x5c3614 : 0xfde047, roughness: 0.8 })
      );
      disc.rotation.x = Math.PI / 2;
      disc.position.z = 0.025;
      head.add(disc);
      const petalMat = new THREE.MeshStandardMaterial({ color: sun ? 0xfacc15 : 0xf472b6, roughness: 0.6 });
      const nP = sun ? 14 : 8;
      const pLen = sun ? 0.34 : 0.2;
      const pWid = sun ? 0.085 : 0.085;
      const petals = [];
      for (let i = 0; i < nP; i++) {
        const pivot = new THREE.Group();
        pivot.rotation.z = (i / nP) * Math.PI * 2;
        const hinge = new THREE.Group();
        hinge.position.x = coreR * 0.75;
        pivot.add(hinge);
        const m = new THREE.Mesh(bladeGeo, petalMat);
        m.scale.set(pLen / 2, pWid, 0.03);
        m.position.x = pLen / 2;
        hinge.add(m);
        head.add(pivot);
        petals.push(hinge);
      }
      steps.push((g) => {
        const h = 0.05 + 0.95 * smooth(span(g, 0.06, 0.72));
        stem.scale.set(0.55 + 0.45 * h, h, 0.55 + 0.45 * h);
        const tipY = tall * h;
        leaves.forEach(({ b, f }) => {
          const t = span(h, f + 0.04, f + 0.3);
          b.pivot.position.y = f * tall * h;
          b.pivot.scale.setScalar(Math.max(0.001, popIn(t)));
          b.hinge.rotation.x = 0.15 + 0.95 * smooth(t);
        });
        const bud = span(g, 0.42, 0.7);
        const open = smooth(span(g, 0.74, 0.97));
        head.visible = bud > 0;
        head.position.y = tipY;
        head.scale.setScalar(Math.max(0.001, 0.35 + 0.65 * popIn(bud)));
        head.rotation.x = -Math.PI / 2 + (Math.PI / 2 - 0.45) * open; // sky → camera
        disc.scale.setScalar(0.35 + 0.65 * open);
        petals.forEach((hg) => {
          hg.rotation.y = -1.5 * (1 - open); // folded into a bud → flat
          hg.scale.setScalar(0.45 + 0.55 * open);
        });
      });
    } else if (type.kind === 'tomato') {
      const tall = 1.15;
      steps.push(addCotyledons(body, 0));
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 6), new THREE.MeshStandardMaterial({ color: 0xc8a06a }));
      stake.position.set(0.16, 0.6, -0.12);
      body.add(stake);
      const vineGeo = new THREE.CylinderGeometry(0.035, 0.055, tall, 7);
      vineGeo.translate(0, tall / 2, 0);
      const vine = new THREE.Mesh(vineGeo, stemMat);
      body.add(vine);
      const nodes = [[0.2, 0.3], [0.38, 2.4], [0.56, 4.3], [0.74, 1.2], [0.9, 3.3]];
      const leaves = nodes.map(([f, az], i) => {
        const b = blade(0.34 - i * 0.03, 0.14, leafDark);
        b.pivot.rotation.y = az;
        body.add(b.pivot);
        const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 - i * 0.012, 0), leafGreen);
        body.add(tuft);
        return { b, f, tuft, az };
      });
      const tomMat = new THREE.MeshStandardMaterial({ color: 0x7cc142, roughness: 0.35 });
      const green = new THREE.Color(0x7cc142);
      const red = new THREE.Color(0xdc2626);
      const fruit = [[0.34, -0.2, 0.2], [0.52, 0.22, 0.18], [0.7, -0.14, 0.22], [0.84, 0.12, 0.2]].map(([f, x, z]) => {
        const t = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), tomMat);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.05, 5), stemMat);
        cap.position.y = 0.1;
        cap.rotation.x = Math.PI;
        t.add(cap);
        crop.add(t);
        return { t, f, x, z };
      });
      steps.push((g) => {
        const h = 0.05 + 0.95 * smooth(span(g, 0.06, 0.7));
        vine.scale.set(0.6 + 0.4 * h, h, 0.6 + 0.4 * h);
        stake.visible = g > 0.12;
        leaves.forEach(({ b, f, tuft, az }) => {
          const t = span(h, f + 0.02, f + 0.25);
          const y = f * tall * h;
          b.pivot.position.y = y;
          b.pivot.scale.setScalar(Math.max(0.001, popIn(t)));
          b.hinge.rotation.x = 0.2 + 0.9 * smooth(t);
          tuft.position.set(Math.sin(az) * 0.06, y + 0.04, Math.cos(az) * 0.06);
          tuft.scale.setScalar(Math.max(0.001, popIn(span(t, 0.3, 1))));
        });
        const ft = span(g, 0.6, 0.86);
        fruit.forEach(({ t, f, x, z }, i) => {
          const s = popIn(span(ft, i * 0.12, 0.6 + i * 0.12));
          t.visible = s > 0;
          t.scale.setScalar(Math.max(0.001, s));
          t.position.set(x, f * tall * h - 0.06, z);
        });
        const ripeK = smooth(span(g, 0.8, 1));
        tomMat.color.copy(green).lerp(red, ripeK); // ripen green → red (update live material in cozy mode too)
        fruit.forEach(({ t }) => {
          if (t.material && t.material !== tomMat && t.material.color) t.material.color.copy(green).lerp(red, ripeK);
        });
      });
    } else if (type.kind === 'carrot') {
      const fronds = [];
      for (let i = 0; i < 7; i++) {
        const b = blade(0.5 + (i % 3) * 0.08, 0.05, i % 2 ? leafGreen : leafLight, 0.03);
        b.pivot.rotation.y = (i / 7) * Math.PI * 2;
        b.pivot.position.y = 0.04;
        body.add(b.pivot);
        // feathery leaflets along each frond
        for (let k = 0; k < 3; k++) {
          const lf = new THREE.Mesh(bladeGeo, leafGreen);
          lf.scale.set(0.07, 0.04, 0.02);
          lf.position.set(k % 2 ? 0.05 : -0.05, 0.2 + k * 0.12, 0);
          b.hinge.add(lf);
        }
        fronds.push(b);
      }
      const shoulder = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }));
      shoulder.rotation.x = Math.PI;
      crop.add(shoulder);
      steps.push((g) => {
        fronds.forEach((b, i) => {
          const t = span(g, 0.02 + i * 0.06, 0.4 + i * 0.06);
          b.pivot.scale.set(Math.max(0.001, popIn(t)), Math.max(0.001, smooth(t)), Math.max(0.001, popIn(t)));
          b.hinge.rotation.x = 0.1 + (0.35 + (i % 3) * 0.12) * smooth(t);
        });
        // the orange top swells and peeks out of the soil when it's ready
        const c = smooth(span(g, 0.55, 1));
        shoulder.visible = c > 0;
        shoulder.scale.set(0.35 + 0.65 * c, 1, 0.35 + 0.65 * c);
        shoulder.position.y = -0.24 + 0.08 * c;
      });
    } else {
      // Lettuce: an open rosette — dark outer leaves spread out first, then lighter
      // leaves, then a pale cupped heart in the middle.
      const rings = [
        { n: 7, len: 0.42, wid: 0.21, lean: 1.2, mat: leafGreen, a: 0.0, b: 0.45 },
        { n: 6, len: 0.34, wid: 0.19, lean: 0.75, mat: leafLight, a: 0.28, b: 0.72 },
        { n: 4, len: 0.25, wid: 0.17, lean: 0.28, mat: leafHeart, a: 0.55, b: 0.95 }
      ];
      const leaves = [];
      rings.forEach((r, ri) => {
        for (let i = 0; i < r.n; i++) {
          const b = blade(r.len, r.wid, r.mat, 0.05);
          b.pivot.rotation.y = (i / r.n) * Math.PI * 2 + ri * 0.4;
          b.pivot.position.y = 0.02 + ri * 0.03;
          (ri === 2 ? crop : body).add(b.pivot);
          leaves.push({ b, r, i });
        }
      });
      steps.push((g) => {
        leaves.forEach(({ b, r, i }) => {
          const t = span(g, r.a + (i / r.n) * 0.08, r.b);
          b.pivot.scale.setScalar(Math.max(0.001, popIn(t)));
          b.hinge.rotation.x = 0.1 + (r.lean - 0.1) * smooth(t); // unfurls outwards
        });
      });
    }
    shadowize(root, true, false);
    root.position.y = 0.66;
    return { root, body, crop, update: (g) => steps.forEach((f) => f(g)) };
  }

  function plantSeedling(b, headStart = 0) {
    const type = PLANT_TYPES[Math.floor(Math.random() * PLANT_TYPES.length)];
    const p = buildPlant(type);
    if (TALL) {
      // a little bigger on phones so they're easy to see
      p.body.scale.setScalar(1.2);
      p.crop.scale.setScalar(1.2);
    }
    b.group.add(p.root);
    b.plant = {
      type,
      ...p,
      growth: headStart,
      growTime: 8 + Math.random() * 3,
      ripeTimer: 0,
      digProgress: 0
    };
    b.hole.visible = false;
    applyGrowth(b.plant);
  }

  function applyGrowth(pl) {
    pl.update(Math.min(1, pl.growth));
  }

  // Gentle bump on the score in the top bar instead of loud effects in the scene
  const scoreEl = shell.root.querySelector('#fs3d-score');
  function bumpScore(bad = false) {
    if (!scoreEl) return;
    scoreEl.classList.remove('is-bump', 'is-drop');
    void scoreEl.offsetWidth; // restart the animation
    scoreEl.classList.add(bad ? 'is-drop' : 'is-bump');
  }

  // ------------------------------------------------------------- squirrels
  function makeSquirrelMesh() {
    const g = makeSquirrel(); // shared with Swing Into It's backyard party (engine-3d.js)
    // Big invisible hit area so squirrels are easy to tap on a phone
    const hit = new THREE.Mesh(new THREE.SphereGeometry(TALL ? 1.1 : 0.85, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.5;
    g.add(hit);
    g.scale.setScalar(1.25);
    return { group: g, hit };
  }

  const squirrels = [];
  function addArmor(group) {
    // Shiny helmet with a red plume, a breastplate and a little round shield.
    // It takes 3 taps: the shield flies off, then the armour, then the squirrel runs.
    const steel = new THREE.MeshStandardMaterial({ color: 0xd9e1ea, metalness: 0.35, roughness: 0.3, emissive: 0x2a3440, emissiveIntensity: 0.4 });
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), steel);
    helmet.position.set(0, 0.66, 0.3);
    group.add(helmet);
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    plume.position.set(0, 0.95, 0.27);
    group.add(plume);
    const plate = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), steel);
    plate.scale.set(0.95, 0.85, 1.3);
    plate.position.set(0, 0.38, 0);
    group.add(plate);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.6, roughness: 0.3 }));
    shield.rotation.z = Math.PI / 2;
    shield.position.set(0.32, 0.42, 0.1);
    group.add(shield);
    // a boss and a rim so the shield reads clearly
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), steel);
    boss.position.set(0, 0.03, 0);
    shield.add(boss);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 6, 20), new THREE.MeshStandardMaterial({ color: 0xb8862b, metalness: 0.6, roughness: 0.35 }));
    rim.rotation.x = Math.PI / 2;
    shield.add(rim);
    shadowize(group, true, false);
    return { shield: [shield], armor: [helmet, plume, plate] };
  }

  // Pieces of armour that get knocked off fly away, bounce and shrink away
  const debris = [];
  function knockOff(pieces, from) {
    pieces.forEach((m) => {
      if (!m.parent) return;
      scene.attach(m); // keep where it is in the world
      const out = m.position.clone().sub(from).setY(0);
      if (out.lengthSq() < 0.001) out.set(Math.random() - 0.5, 0, Math.random() - 0.5);
      out.normalize().multiplyScalar(2.2 + Math.random() * 1.6);
      debris.push({
        m,
        vel: new THREE.Vector3(out.x, 4.2 + Math.random() * 1.8, out.z),
        spin: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 14),
        life: 1.6,
        bounced: false,
        base: m.scale.clone()
      });
    });
  }
  function updateDebris(dt) {
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.life -= dt;
      d.vel.y -= 13 * dt;
      d.m.position.addScaledVector(d.vel, dt);
      d.m.rotation.x += d.spin.x * dt;
      d.m.rotation.y += d.spin.y * dt;
      d.m.rotation.z += d.spin.z * dt;
      if (d.m.position.y < 0.08 && d.vel.y < 0) {
        d.m.position.y = 0.08;
        d.vel.multiplyScalar(d.bounced ? 0.2 : 0.45);
        d.vel.y = d.bounced ? 0 : -d.vel.y * 0.8;
        d.spin.multiplyScalar(0.5);
        d.bounced = true;
      }
      if (d.life < 0.5) d.m.scale.copy(d.base).multiplyScalar(Math.max(0.001, d.life / 0.5));
      if (d.life <= 0) {
        scene.remove(d.m);
        debris.splice(i, 1);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // THE SQUIRREL TANK (the ending): it rolls in from behind the house, smashes
  // through the back fence and flattens the middle beds. It takes TANK_HP taps
  // to destroy: it dents, loses parts, smokes and burns as it takes damage,
  // then blows up and the squirrels run away.
  // ---------------------------------------------------------------------------
  const TANK_AT = Math.max(DURATION * 0.72, DURATION - 11); // seconds into the round (scales cleanly for ?fast=1)
  const TANK_HP = 40; // was 100, then 50: in 100 simulated playtests only experts beat it at 50
  function makeTank() {
    const g = new THREE.Group();
    const olive = new THREE.MeshStandardMaterial({ color: 0x6b7a3a, roughness: 0.7, flatShading: true });
    const oliveDark = new THREE.MeshStandardMaterial({ color: 0x4d5a28, roughness: 0.75, flatShading: true });
    const tread = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.9 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xc9a04a, metalness: 0.5, roughness: 0.4 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.75, 3.0), olive);
    hull.position.y = 0.75;
    g.add(hull);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.5, 0.6), oliveDark);
    nose.position.set(0, 0.62, 1.6);
    nose.rotation.x = 0.5;
    g.add(nose);
    const wheels = [];
    [-1, 1].forEach((sx) => {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 3.4), tread);
      track.position.set(sx * 1.3, 0.38, 0);
      g.add(track);
      for (let k = 0; k < 5; k++) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.6, 12), oliveDark);
        w.rotation.z = Math.PI / 2;
        w.position.set(sx * 1.3, 0.36, -1.3 + k * 0.65);
        g.add(w);
        wheels.push(w);
      }
    });
    // turret, barrel and a squirrel commander poking out of the hatch
    const turret = new THREE.Group();
    turret.position.set(0, 1.12, -0.2);
    g.add(turret);
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.55, 16), olive);
    dome.position.y = 0.28;
    turret.add(dome);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.9, 10), oliveDark);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.32, 1.35);
    turret.add(barrel);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 10), oliveDark);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.32, 2.3);
    turret.add(muzzle);
    const commander = makeSquirrelMesh().group;
    commander.scale.setScalar(1.0);
    commander.position.set(0, 0.45, -0.25);
    turret.add(commander);
    commander.traverse((o) => (o.userData.noScorch = true));
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), oliveDark);
    helmet.position.set(0, 1.05, -0.1);
    commander.add(helmet);
    // a big acorn emblem on each side
    const emblems = [];
    [-1, 1].forEach((sx) => {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: 0x9a5b2a }));
      nut.scale.set(0.35, 1, 0.85);
      nut.position.set(sx * 1.16, 0.75, 0.1);
      g.add(nut);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), brass);
      cap.scale.set(0.4, 0.6, 1);
      cap.position.set(sx * 1.17, 0.9, 0.1);
      g.add(cap);
      emblems.push(nut, cap);
    });
    // a health bar floating over the tank (no words: green → yellow → red)
    const bar = new THREE.Group();
    const barBg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.28), new THREE.MeshBasicMaterial({ color: 0x1f1f1f, transparent: true, opacity: 0.75, depthTest: false }));
    // (transparent too, so it draws after the background and on top of it)
    const barFillMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, depthTest: false, transparent: true, opacity: 1 });
    const barFillGeo = new THREE.PlaneGeometry(2.28, 0.18);
    barFillGeo.translate(1.14, 0, 0); // grows from the left edge
    const barFill = new THREE.Mesh(barFillGeo, barFillMat);
    barFill.position.set(-1.14, 0, 0.01);
    barBg.renderOrder = 10;
    barFill.renderOrder = 11;
    bar.add(barBg, barFill);
    bar.position.set(0, 3.1, 0);
    g.add(bar);
    bar.traverse((o) => (o.userData.noScorch = true));
    // invisible tap target
    const hit = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 3.6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 1.0;
    g.add(hit);
    shadowize(g, true, false);
    return { g, turret, barrel, wheels, hit, mats: [olive, oliveDark], emblems, commander, bar, barFill };
  }
  let tank = null;
  function updateTank(dt, t) {
    if (!tank) return;
    const T = tank;
    const g = T.g;
    // path: from behind the house, swing into the middle and roll down the garden
    let target;
    if (T.dead) target = null;
    else if (T.leg === 0) target = T.p1;
    else if (T.leg === 1) target = T.p2;
    else target = null;
    // health bar faces the camera and shows what's left
    const frac = Math.max(0, T.hp / TANK_HP);
    T.bar.visible = !T.dead;
    T.bar.quaternion.copy(g.quaternion).invert().multiply(camera.quaternion);
    T.barFill.scale.x = Math.max(0.001, frac);
    T.barFill.material.color.setHex(frac > 0.6 ? 0x4ade80 : frac > 0.3 ? 0xfacc15 : 0xef4444);
    // the more damage, the more it smokes (and burns near the end)
    const dmg = 1 - frac;
    T.smoke -= dt;
    if (dmg > 0.25 && T.smoke <= 0) {
      T.smoke = T.dead ? 0.12 : 0.45 - dmg * 0.3;
      const at = new THREE.Vector3(0.5 * (Math.random() - 0.5), 1.4, -1.2).applyMatrix4(g.matrixWorld);
      particles.burst(at, dmg > 0.7 || T.dead ? 0x3f3f46 : 0x9ca3af, T.dead ? 5 : 3);
      if (dmg > 0.75 || T.dead) particles.burst(at, 0xff7a1a, T.dead ? 4 : 2);
    }
    if (target) {
      _tmpV.copy(target).sub(g.position).setY(0);
      const dist = _tmpV.length();
      const spd = T.leg === 0 ? 5.2 : 2.5;
      if (dist < 0.2) T.leg++;
      else {
        _tmpV.normalize();
        g.position.addScaledVector(_tmpV, Math.min(dist, spd * dt));
        const yaw = Math.atan2(_tmpV.x, _tmpV.z);
        g.rotation.y += (yaw - g.rotation.y) * Math.min(1, dt * 4);
        T.wheels.forEach((w) => (w.rotation.x += spd * dt * 3));
      }
    }
    if (T.dead) return;
    // engine rumble and a little bounce
    g.position.y = Math.abs(Math.sin(t * 18)) * 0.04;
    if (T.engine) T.engine.level(target ? 1 : 0.35);
    // turret scans side to side; every so often it fires a puff of confetti-acorns
    T.turret.rotation.y = Math.sin(t * 1.3) * 0.45;
    if (dmg > 0.75) T.commander.rotation.y += dt * 9; // the commander panics
    T.fire -= dt;
    if (T.fire <= 0) {
      T.fire = 1.4;
      const tip = new THREE.Vector3(0, 0.32, 2.4).applyMatrix4(T.turret.matrixWorld);
      particles.burst(tip, 0xd6d3d1, 8);
      particles.burst(tip, 0x9a5b2a, 5);
      shell.fx.sound.boom();
      T.barrel.position.z = 1.05; // recoil
    }
    T.barrel.position.z += (1.35 - T.barrel.position.z) * Math.min(1, dt * 6);
    // smash the fence where the tank goes through it
    const front = g.position.z + 1.8;
    if (T.dead) return;
    if (!T.smashed && front >= backZ - 0.2) {
      T.smashed = true;
      const from = new THREE.Vector3(g.position.x, 0.6, backZ - 1.2);
      const hitParts = [];
      backPickets.concat(railBits).forEach((p) => {
        if (Math.abs(p.x - g.position.x) < 1.9) hitParts.push(...p.parts);
      });
      knockOff(hitParts, from);
      particles.burst(new THREE.Vector3(g.position.x, 0.8, backZ), 0xfcf8f5, 14);
      particles.burst(new THREE.Vector3(g.position.x, 0.5, backZ), 0x8b6a3e, 12);
      shell.fx.sound.crash();
      shell.fx.shake(450);
    }
    // flatten every bed it rolls over
    beds.forEach((b) => {
      if (b.flattened) return;
      if (Math.abs(b.x - g.position.x) < 1.5 && Math.abs(b.z - (g.position.z + 0.6)) < 0.9) {
        b.flattened = true;
        if (b.plant) {
          b.group.remove(b.plant.root);
          b.plant = null;
          wrecked++;
        }
        b.hole.visible = true;
        b.emptyTimer = 999;
        b.group.scale.y = 0.35;
        particles.burst(new THREE.Vector3(b.x, 0.6, b.z), 0x8b6a3e, 14);
        shell.fx.sound.crunch();
        shell.fx.sound.thud();
        shell.fx.shake(300);
        if (b.targetedBy && b.targetedBy.state !== 'victory') {
          b.targetedBy.state = 'fleeing';
          b.targetedBy.fleeDir.set(b.x < g.position.x ? -1 : 1, 0, 0.2).normalize();
        }
      }
    });
    if (T.ping > 0) {
      T.ping -= dt;
      g.rotation.z = Math.sin(T.ping * 50) * 0.03;
    } else g.rotation.z = 0;
  }
  function spawnTank() {
    const parts = makeTank();
    tank = Object.assign(parts, {
      leg: 0,
      p1: new THREE.Vector3(0, 0, -11),
      p2: new THREE.Vector3(0, 0, (TALL ? GAP_Z : 2.45) + 1.4),
      rumble: 0,
      fire: 2.2,
      smashed: false,
      ping: 0,
      hp: TANK_HP,
      dead: false,
      smoke: 0
    });
    tank.g.position.set(2.6, 0, -24);
    tank.g.rotation.y = -0.3;
    scene.add(tank.g);
    shell.fx.sound.drum();
    tank.engine = shell.fx.loop('engine', 1);
  }
  // every tap dents the tank; at 75/50/25% bits fly off; at 0 it blows up
  function pingTank(point) {
    if (!tank || tank.dead) return;
    tank.ping = 0.25;
    tank.hp--;
    particles.burst(point, 0xfff3c4, 5);
    shell.fx.sound.clang();
    const frac = tank.hp / TANK_HP;
    // the paint scorches darker as it's damaged
    scorchTank((1 - frac) * 0.7);
    // a chunk flies off at 3/4, 1/2 and 1/4 health: emblems first, then the barrel bends, then wheels
    const q3 = Math.round(TANK_HP * 0.75), q2 = Math.round(TANK_HP * 0.5), q1 = Math.round(TANK_HP * 0.25);
    if (tank.hp === q3 || tank.hp === q2 || tank.hp === q1) {
      const g = tank.g;
      if (tank.hp === q3) knockOff(tank.emblems.splice(0, 2), g.position);
      if (tank.hp === q2) {
        knockOff(tank.emblems.splice(0), g.position);
        tank.barrel.rotation.z = 0.35; // bent barrel
      }
      if (tank.hp === q1) knockOff(tank.wheels.splice(0, 3), g.position);
      particles.burst(point, 0xff9f43, 12);
      shell.fx.sound.boom();
      shell.fx.sound.clatter();
      shell.fx.shake(220);
    }
    if (tank.hp <= 0) blowUpTank();
  }
  function blowUpTank() {
    const T = tank;
    T.dead = true;
    const g = T.g;
    const c = g.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    [0xff7a1a, 0xffd54a, 0x3f3f46, 0x9ca3af, 0x8b6a3e].forEach((col) => particles.burst(c, col, 16));
    shell.fx.flash('rgba(255, 210, 140, 0.7)', 500);
    shell.fx.shake(650);
    shell.fx.sound.explosion();
    if (T.engine) {
      T.engine.stop();
      T.engine = null;
    }
    setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.cheer(); }, 600);
    // the turret (with the commander) pops off and the hull is left a burnt wreck
    knockOff([T.turret], g.position.clone().add(new THREE.Vector3(0.3, 0, -0.5)));
    scorchTank(0.9);
    shell.fx.tint(null); // the sky clears
    // the tank is gone, but the squirrel army keeps coming (owner, Dec 22)
    tankBeaten = true;
    score += 500;
    bumpScore();
  }
  let tankBeaten = false;
  const SCORCH = new THREE.Color(0x26261f);
  function scorchTank(k) {
    const seen = new Set();
    tank.g.traverse((o) => {
      if (!o.isMesh || o.userData.noScorch || o === tank.hit || o.userData.cozyOutline) return;
      const m = o.material;
      if (!m || !m.color || seen.has(m)) return;
      seen.add(m);
      if (!m.userData.baseColor) m.userData.baseColor = m.color.clone();
      m.color.copy(m.userData.baseColor).lerp(SCORCH, k);
    });
  }

  // Squirrels come from far back in the yard (by the house), scurry up to the
  // back fence, leap over it, land with a little squash, then run for a bed.
  const FENCE_TOP = 1.45;
  const FENCE_Z = -5.8;
  let cheerers = 0;
  function spawnCheerer() {
    if (cheerers >= 10) return;
    cheerers++;
    const { group, hit } = makeSquirrelMesh();
    if (Math.random() < 0.6) addArmor(group);
    const x = THREE.MathUtils.clamp((Math.random() - 0.5) * (TALL ? 8 : 13), -6.8, 6.8);
    group.position.set(x + (Math.random() - 0.5) * 2, 0, (TALL ? -15 : -17) - Math.random() * 3);
    scene.add(group);
    squirrels.push({ group, hit, bed: null, armored: true, gear: null, hp: 99, stun: 0, squash: 0, knock: null, state: 'approach', jumpX: x, cheer: true, leapT: 0, drop: 0, dig: 0, fleeDir: new THREE.Vector3(), hopT: Math.random() * 6 });
  }
  function spawnSquirrel(forcedBed = null, armored = false) {
    let bed = forcedBed;
    if (!bed) {
      // Squirrels go for plants that are still growing (not about to be harvested)
      let candidates = beds.filter((b) => b.plant && !b.targetedBy && b.plant.growth < 0.7);
      if (!candidates.length) candidates = beds.filter((b) => b.plant && !b.targetedBy);
      if (!candidates.length) return false;
      bed = candidates[Math.floor(Math.random() * candidates.length)];
    }
    const { group, hit } = makeSquirrelMesh();
    const gear = armored ? addArmor(group) : null;
    const lane = THREE.MathUtils.clamp(bed.x * (TALL ? 1.1 : 1.6) + (Math.random() - 0.5) * 2.2, TALL ? -4.2 : -6.8, TALL ? 4.2 : 6.8);
    const start = new THREE.Vector3(lane + (Math.random() - 0.5) * 3, 0, (TALL ? -15 : -17) - Math.random() * 3);
    group.position.copy(start);
    scene.add(group);
    const state = 'approach';
    const jumpX = lane;
    const sq = { group, hit, bed, armored, gear, hp: armored ? 3 : 1, stun: 0, squash: 0, knock: null, state, jumpX, leapT: 0, drop: 0, dig: 0, fleeDir: new THREE.Vector3(), hopT: Math.random() * 6 };
    hit.userData.squirrel = sq;
    bed.targetedBy = sq;
    squirrels.push(sq);
    return true;
  }

  function removeSquirrel(sq) {
    scene.remove(sq.group);
    const i = squirrels.indexOf(sq);
    if (i >= 0) squirrels.splice(i, 1);
  }

  function shoo(sq) {
    if (phase !== 'playing' || sq.state === 'fleeing' || sq.state === 'victory') return;
    if (sq.armored && sq.hp > 1) {
      // CLANG! First tap knocks the shield off, the second the helmet and breastplate
      sq.hp--;
      const at = sq.group.position.clone().add(new THREE.Vector3(0, 0.7, 0));
      knockOff(sq.hp === 2 ? sq.gear.shield : sq.gear.armor, sq.group.position);
      particles.burst(at, 0xf8fafc, 7);
      particles.burst(at, 0xfacc15, 4);
      sq.clang = 0.3; // wobble
      sq.squash = 0.22; // squash and pop back
      sq.stun = 0.55; // dazed for a moment: stops running / digging
      // knocked back a little, away from the bed
      const back = sq.group.position.clone().sub(new THREE.Vector3(sq.bed.x, 0, sq.bed.z)).setY(0);
      if (back.lengthSq() < 0.01) back.set(Math.random() - 0.5, 0, 1);
      sq.knock = back.normalize().multiplyScalar(2.6);
      score += 20;
      bumpScore();
      shell.fx.sound.clang();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.clatter(); }, 120);
      return;
    }
    if (sq.bed.targetedBy === sq) sq.bed.targetedBy = null;
    if (sq.bed.plant) {
      sq.bed.plant.digProgress = 0;
      sq.bed.plant.root.rotation.x = 0;
    }
    sq.state = 'fleeing';
    const away = sq.group.position.clone().setY(0);
    if (away.lengthSq() < 0.01) away.set(1, 0, 0);
    sq.fleeDir.copy(away.normalize());
    shooed++;
    if (sq.armored) beaten++;
    const pts = sq.armored ? 90 : 60; // was 40 / 25: shooing matters more now (Dec 21)
    score += pts;
    particles.burst(sq.group.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xd4a373, 5);
    bumpScore();
    shell.fx.sound.squeak();
    shell.fx.sound.pop();
  }

  // A soft gold glow behind a ripe plant (one per bed, made on first use)
  let haloTex = null;
  function ripeHalo(b) {
    if (b.halo) return b.halo;
    if (!haloTex) {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g2 = c.getContext('2d');
      const grad = g2.createRadialGradient(64, 64, 4, 64, 64, 62);
      grad.addColorStop(0, 'rgba(255,240,170,1)');
      grad.addColorStop(0.35, 'rgba(255,214,90,0.7)');
      grad.addColorStop(1, 'rgba(255,200,60,0)');
      g2.fillStyle = grad;
      g2.fillRect(0, 0, 128, 128);
      haloTex = new THREE.CanvasTexture(c);
    }
    // drawn without a depth test so the round glow isn't sliced off by the planter's
    // walls and soil (owner, Dec 21: "the glow looks like it's cut off")
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    halo.raycast = () => {}; // decorative glow must never swallow taps aimed at beds behind it
    halo.renderOrder = 2;
    halo.position.set(0, 0.9, 0);
    halo.visible = false;
    b.group.add(halo);
    b.halo = halo;
    return halo;
  }
  function hideHalo(b) {
    if (b.halo) b.halo.visible = false;
  }

  // Tap a ripe plant to pick it: points, a gold burst, and a fresh seedling goes in.
  function pickPlant(b) {
    const pl = b.plant;
    if (!pl || pl.growth < 1) return false;
    harvested++;
    score += pl.type.pts;
    hideHalo(b);
    particles.burst(new THREE.Vector3(b.x, 1.3, b.z), 0xfde68a, 10);
    bumpScore();
    shell.fx.sound.harvest();
    b.group.remove(pl.root);
    b.plant = null;
    if (b.targetedBy) {
      b.targetedBy.state = 'fleeing';
      const away = b.targetedBy.group.position.clone().setY(0);
      if (away.lengthSq() < 0.01) away.set(1, 0, 0);
      b.targetedBy.fleeDir.copy(away.normalize());
      b.targetedBy = null;
    }
    plantSeedling(b, 0);
    return true;
  }

  // ---------------------------------------------------------------- input
  const particles = createParticlePool(scene);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let phase = 'ready';
  let score = 0;
  let harvested = 0;
  let shooed = 0;
  let lost = 0;
  let beaten = 0; // armoured squirrels chased off
  let playTime = 0;
  let wrecked = 0; // beds the armoured squirrels destroyed
  let squirrelAcc = 0;
  let siege = false; // the army phase (normal squirrels stop coming)
  let armorAnnounced = false;
  let armyAnnounced = false;
  let hordeAnnounced = false;
  let armorAcc = 0;
  let scratchAcc = 0;
  let armyDust = 0;
  let cheerAcc = 0;
  // The waves are paced as a share of the round, so a longer round keeps the same
  // story (tuned at 36 s: scout at 13 s, army at 24 s): at 45 s that's the scout at
  // ~16 s, the army at 30 s and the tank (TANK_AT, 11 s left) at 34 s, right at the end.
  const ARMOR_FROM = DURATION * (13 / 36); // first armored scout (s into the round)
  const ARMY_FROM = DURATION * (24 / 36); // the army starts pouring in
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const targets = squirrels.filter((s) => s.state !== 'fleeing' && s.state !== 'victory' && !s.cheer).map((s) => s.hit);
    const sqHit = raycaster.intersectObjects(targets, false)[0] || null;
    const tankHit = tank && !tank.dead ? raycaster.intersectObject(tank.hit, false)[0] || null : null;
    if (tankHit && (!sqHit || tankHit.distance <= sqHit.distance)) {
      pingTank(tankHit.point);
      return;
    }
    if (sqHit) {
      shoo(sqHit.object.userData.squirrel);
      return;
    }
    // Missed the squirrel itself? A tap on the bed it's raiding counts too.
    const bedHit = raycaster.intersectObjects(beds.map((b) => b.group), true)[0];
    if (bedHit) {
      const bed = beds.find((b) => {
        let o = bedHit.object;
        while (o && o !== b.group) o = o.parent;
        return !!o;
      });
      const sq = bed && squirrels.find((q) => q.bed === bed && q.state !== 'fleeing' && q.state !== 'victory' && q.group.position.distanceTo(bed.group.position) < 2.2);
      if (sq) shoo(sq);
      else if (bed) pickPlant(bed);
    }
  });

  const onKey = (e) => {
    if (phase !== 'playing') return;
    const num = Number(e.key);
    if (num >= 1 && num <= 9) {
      const sq = squirrels.find((s) => s.bed === beds[num - 1] && s.state !== 'fleeing' && s.state !== 'gather');
      if (sq) shoo(sq);
      else pickPlant(beds[num - 1]);
    }
  };
  window.addEventListener('keydown', onKey);

  // Every bed starts with a seedling at a slightly different stage
  beds.forEach((b, i) => plantSeedling(b, 0.12 + ((i * 37) % 9) / 9 * 0.45));
  // Test hook (?debug=1): show one plant kind at 9 growth stages, frozen
  try {
    if (new URLSearchParams(window.location.search).get('debug') === '1') {
      window.__garden = {
        hitTank(n = 1) {
          for (let i = 0; i < n; i++) if (tank) pingTank(tank.g.position.clone().add(new THREE.Vector3(0, 1.2, 1)));
          return tank ? tank.hp : null;
        },
        show(kind, stages) {
          beds.forEach((b, i) => {
            if (b.plant) b.group.remove(b.plant.root);
            const type = PLANT_TYPES.find((p) => p.kind === kind);
            const p = buildPlant(type);
            b.group.add(p.root);
            b.plant = { type, ...p, growth: stages[i], growTime: 1e9, ripeTimer: 0, digProgress: 0 };
            applyGrowth(b.plant);
          });
        }
      };
    }
  } catch (_) {}

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    playTime = 0;
    shell.fx.loop('yard', 1);
    squirrelAcc = 0;
  });

  const clock = new THREE.Clock();
  const tmpV = new THREE.Vector3();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (phase === 'playing') {
      // game time follows the animation, so squirrels and the clock stay in step on slow phones
      playTime += dt;
      const elapsed = playTime;
      const left = Math.max(0, DURATION - elapsed);

      // The ending: armored squirrels invade; each one takes 3 taps
      // Difficulty ramps over the whole round: plain squirrels first, then the
      // first armored scout, then armored ones more and more often until the
      // garden is overrun at the end.
      const prog = elapsed / DURATION;
      if (!armorAnnounced && elapsed >= ARMOR_FROM) {
        armorAnnounced = true;
        // the first armored one: heavy landing, shield glint, a shield icon by the score
        if (spawnSquirrel(null, true)) squirrels[squirrels.length - 1].scout = true;
        armorAcc = 0;
      }
      if (!armyAnnounced && elapsed >= ARMY_FROM) {
        armyAnnounced = true;
        siege = true;
        // the army: war drums, a dust cloud rising behind the house, the sky turns orange
        shell.fx.sound.drum();
        shell.fx.tint('rgba(255, 120, 40, 0.24)');
        armyDust = 1.6;
      }
      if (!hordeAnnounced && left <= 5) {
        hordeAnnounced = true;
        shell.fx.sound.drum();
      }
      if (!tank && elapsed >= TANK_AT) spawnTank();
      if (armyDust > 0) {
        armyDust -= dt;
        if (Math.random() < 0.5) {
          particles.burst(new THREE.Vector3((Math.random() - 0.5) * 14, 1 + Math.random() * 2.5, -17 - Math.random() * 3), 0xd8b98a, 4);
        }
      }
      // the squirrels cheering on the fence
      if (cheerers > 0) {
        cheerAcc += dt;
        if (cheerAcc > 0.9) {
          cheerAcc = 0;
          shell.fx.sound.chitter();
          setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.chitter(); }, 200);
        }
      }
      if (armorAnnounced && left > 0.8) {
        // every ~4 s at first, down to several a second at the very end
        const k = THREE.MathUtils.clamp((elapsed - ARMOR_FROM) / Math.max(0.5, DURATION - ARMOR_FROM - 1), 0, 1);
        const armorInterval = THREE.MathUtils.lerp(4.2, 0.35, Math.pow(k, 1.3));
        armorAcc += dt;
        if (armorAcc >= armorInterval) {
          armorAcc = 0;
          const ok = spawnSquirrel(null, true);
          if (k > 0.6) {
            // the horde: two at a time, and once every bed is taken, more pile up
            // on the fence cheering — you can't stop them all
            if (!spawnSquirrel(null, true) || !ok) spawnCheerer();
          }
        }
      }
      // Plants grow; ripe plants wait for a tap (pickPlant), then a new seedling goes in
      beds.forEach((b) => {
        if (!b.plant || b.plant.growth < 1) hideHalo(b); // dug up, squashed or picked
        if (b.plant) {
          const pl = b.plant;
          const beingDug = b.targetedBy && b.targetedBy.state === 'digging';
          if (!beingDug && pl.growth < 1) pl.growth += dt / pl.growTime;
          applyGrowth(pl);
          pl.root.rotation.z = Math.sin(t * 2 + b.x) * 0.04;
          // A ripe plant that a squirrel is coming for waits (trembling) instead of
          // harvesting itself out from under it: shoo the squirrel, then it's picked.
          const threatened = b.targetedBy && b.targetedBy.state !== 'fleeing' && b.targetedBy.state !== 'victory';
          if (pl.growth >= 1 && threatened) {
            pl.ripeTimer = 0;
            pl.shake = (pl.shake || 0) + dt;
            pl.root.scale.setScalar(1 + Math.sin(pl.shake * 7) * 0.04);
            pl.root.rotation.z = Math.sin(pl.shake * 26) * 0.09;
          } else if (pl.growth >= 1) {
            // Ripe: it waits for a tap (owner, Dec 21: guests pick the plants themselves, so
            // tapping matters). It bobs and sparkles gold so it's clear it's ready.
            pl.ripeTimer += dt;
            pl.root.scale.setScalar(1.06 + Math.sin(pl.ripeTimer * 7) * 0.06);
            // owner, Dec 21: ripe plants glow and sparkle — a warm halo that pulses behind
            // the plant plus frequent gold sparkles
            const halo = ripeHalo(b);
            halo.visible = true;
            const pulse = 0.5 + 0.5 * Math.sin(pl.ripeTimer * 5);
            halo.material.opacity = 0.28 + pulse * 0.3;
            halo.scale.setScalar((TALL ? 2.3 : 2.0) * (0.92 + pulse * 0.14));
            pl.sparkleT = (pl.sparkleT || 0) - dt;
            if (pl.sparkleT <= 0) {
              pl.sparkleT = 0.3;
              particles.burst(new THREE.Vector3(b.x + (Math.random() - 0.5) * 0.8, 1.0 + Math.random() * 0.8, b.z + (Math.random() - 0.5) * 0.6), Math.random() < 0.5 ? 0xffe066 : 0xfff6c8, 4);
            }
          }
        } else if (b.emptyTimer > 0) {
          b.emptyTimer -= dt;
          if (b.emptyTimer <= 0) plantSeedling(b, 0);
        }
      });

      // More squirrels as time goes on
      // Slow start (one squirrel every ~3s), building to about one a second
      const interval = THREE.MathUtils.lerp(3.0, 1.2, Math.min(1, elapsed / ARMY_FROM));
      squirrelAcc += dt;
      const active = squirrels.filter((s) => s.state !== 'fleeing').length;
      if (!siege && squirrelAcc >= interval && active < 4 && left > 1.2) {
        squirrelAcc = 0;
        spawnSquirrel();
      }

      shell.setHud(score, `${harvested}`, left);
      if (left <= 0) {
        phase = 'finished';
        const endTitle = shell.root.querySelector('#fs3d-end-title');
        if (endTitle) {
          endTitle.textContent = ctx.lang === 'vi'
            ? (tankBeaten ? 'Cứu được vườn rồi! 🌱' : 'Lũ sóc thắng rồi! 🐿️')
            : (tankBeaten ? 'Garden Saved! 🌱' : 'The Squirrels Win! 🐿️');
        }
        shell.complete(
          score,
          ctx.lang === 'vi'
            ? `${tankBeaten ? 'Bạn đã phá tan xe tăng sóc! 💥🌱' : 'Lũ sóc mang cả xe tăng tới! 🐿️💥'} Bạn đánh bật giáp ${beaten} con sóc và thu hoạch ${harvested} cây.`
            : tankBeaten
            ? `You blew up the squirrel tank! 💥🌱 You knocked ${beaten} squirrel${beaten === 1 ? '' : 's'} out of their armor and harvested ${harvested} plant${harvested === 1 ? '' : 's'}.`
            : `They brought a tank! 🐿️💥 You knocked ${beaten} squirrel${beaten === 1 ? '' : 's'} out of their armor and harvested ${harvested} plant${harvested === 1 ? '' : 's'}.`,
          tankBeaten
        );
        if (!ctx.isPlaytest) return;
      }
    }

    if (phase === 'playing') updateTank(dt, t);

    // Squirrel behaviour: run to a bed, dig, or flee
    for (let i = squirrels.length - 1; phase === 'playing' && i >= 0; i--) {
      const sq = squirrels[i];
      const g = sq.group;
      sq.hopT += dt * 14;
      if (sq.glint > 0 && sq.gear && sq.gear.shield[0] && sq.gear.shield[0].material.emissive) {
        sq.glint = Math.max(0, sq.glint - dt);
        const m = sq.gear.shield[0].material;
        m.emissive.setHex(0xffffff);
        m.emissiveIntensity = Math.sin((sq.glint / 0.7) * Math.PI) * 1.6;
      }
      if (sq.clang > 0) {
        sq.clang -= dt;
        g.rotation.z = Math.sin(sq.clang * 60) * 0.25;
      } else {
        g.rotation.z = 0;
      }
      // squash on impact, then spring back
      if (sq.squash > 0) {
        sq.squash -= dt;
        const k = Math.max(0, sq.squash / 0.22);
        g.scale.set(1.25 * (1 + 0.22 * k), 1.25 * (1 - 0.3 * k), 1.25 * (1 + 0.22 * k));
      } else if (g.scale.y !== 1.25) {
        g.scale.setScalar(1.25);
      }
      if (sq.knock) {
        g.position.addScaledVector(sq.knock, dt);
        if (sq.leapFrom) sq.leapFrom.addScaledVector(sq.knock, dt);
        sq.knock.multiplyScalar(Math.max(0, 1 - dt * 7));
        if (sq.knock.lengthSq() < 0.01) sq.knock = null;
      }
      if (sq.stun > 0 && sq.state !== 'fleeing') {
        // dazed: little hops in place, no running or digging
        sq.stun -= dt;
        const nearBed = Math.max(Math.abs(g.position.x - sq.bed.x), Math.abs(g.position.z - sq.bed.z)) < 1.1;
        g.position.y = (nearBed ? 0.62 : 0) + Math.abs(Math.sin(sq.stun * 18)) * 0.18;
        if (sq.state === 'digging') sq.state = 'running'; // has to come back to the bed
        continue;
      }
      if (sq.state === 'approach') {
        // scurry up to the fence
        tmpV.set(sq.jumpX, 0, FENCE_Z - 0.7).sub(g.position).setY(0);
        const dist = tmpV.length();
        const spd = (sq.armored ? 3.8 : 5.2) * (1 + 0.35 * Math.min(1, playTime / DURATION));
        if (dist < 0.15 && sq.cheer) {
          sq.state = 'cheer';
        } else if (dist < 0.15) {
          sq.state = 'leap';
          sq.leapT = 0;
          sq.leapFrom = g.position.clone();
          if (Math.random() < 0.6) shell.fx.sound.boing();
        } else {
          tmpV.normalize();
          g.position.addScaledVector(tmpV, Math.min(dist, spd * dt));
          g.rotation.y = Math.atan2(tmpV.x, tmpV.z);
          g.position.y = Math.abs(Math.sin(sq.hopT)) * 0.22;
        }
        continue;
      }
      if (sq.state === 'cheer') {
        // up on the fence, bouncing and celebrating
        g.position.z += (FENCE_Z - g.position.z) * Math.min(1, dt * 8);
        g.position.y = FENCE_TOP + Math.abs(Math.sin(sq.hopT * 0.9)) * 0.35;
        g.rotation.y = Math.sin(t * 5 + g.position.x) * 0.6;
        continue;
      }
      if (sq.state === 'leap') {
        // a big arcing jump over the pickets, tucking forward at the top
        const LEAP = sq.armored ? 0.7 : 0.55;
        sq.leapT += dt / LEAP;
        const u = Math.min(1, sq.leapT);
        g.position.x = sq.leapFrom.x;
        g.position.z = sq.leapFrom.z + u * 2.0;
        g.position.y = Math.sin(u * Math.PI) * (FENCE_TOP + (sq.armored ? 0.55 : 0.9));
        g.rotation.x = Math.sin(u * Math.PI) * 0.6 - 0.15 * u;
        g.rotation.y = 0;
        if (u >= 1) {
          g.rotation.x = 0;
          g.position.y = 0;
          sq.squash = 0.22; // land with a squash
          particles.burst(g.position.clone().add(new THREE.Vector3(0, 0.15, 0)), 0x8b6a3e, sq.armored ? (sq.scout ? 14 : 6) : 3);
          if (sq.armored && (sq.scout || Math.random() < 0.25)) shell.fx.sound.thud();
          else if (Math.random() < 0.5) shell.fx.sound.land();
          if (sq.scout) {
            shell.fx.sound.ting();
            shell.fx.pulseIcon('🛡️', 1800);
            sq.glint = 0.7;
            shell.fx.shake(260);
          }
          sq.state = 'running';
        }
        continue;
      }
      if (sq.state === 'running') {
        tmpV.set(sq.bed.x, 0, sq.bed.z).sub(g.position).setY(0);
        const dist = tmpV.length();
        const speed = (sq.armored ? 4.0 : 3.0) * (1 + 0.3 * Math.min(1, playTime / DURATION));
        if (dist < 0.55) {
          sq.state = 'digging';
        } else {
          tmpV.normalize();
          g.position.addScaledVector(tmpV, Math.min(dist, speed * dt));
          g.rotation.y = Math.atan2(tmpV.x, tmpV.z);
        }
        // Hop over the bed frame as it arrives
        const nearBed = Math.max(Math.abs(g.position.x - sq.bed.x), Math.abs(g.position.z - sq.bed.z)) < 1.1;
        g.position.y = (nearBed ? 0.62 : 0) + Math.abs(Math.sin(sq.hopT)) * 0.25 + sq.drop;
        sq.drop = Math.max(0, sq.drop - dt * 7); // landing after the jump off the fence
      } else if (sq.state === 'digging') {
        g.position.y = 0.62 + Math.abs(Math.sin(t * 22)) * 0.08;
        g.rotation.y += Math.sin(t * 16) * 0.05;
        if (Math.random() < 0.3) particles.burst(new THREE.Vector3(sq.bed.x, 0.8, sq.bed.z), 0x5c3c24, 2);
        scratchAcc += dt;
        if (scratchAcc > 0.18) {
          scratchAcc = 0;
          shell.fx.sound.scratch();
        }
        sq.dig += dt;
        if (sq.bed.plant) sq.bed.plant.root.rotation.x = Math.sin(t * 30) * 0.15;
        if (sq.armored && sq.dig >= THREE.MathUtils.lerp(2.6, 1.6, Math.min(1, playTime / DURATION))) {
          // Wrecks the bed and stays to celebrate
          const b = sq.bed;
          wrecked++;
          score = Math.max(0, score - 50);
          bumpScore(true);
          if (b.plant) {
            b.group.remove(b.plant.root);
            b.plant = null;
          }
          b.hole.visible = true;
          b.emptyTimer = 0;
          particles.burst(new THREE.Vector3(b.x, 0.9, b.z), 0x5c3c24, 8);
          shell.fx.sound.crunch();
          sq.state = 'victory';
        } else if (!sq.armored && sq.dig >= 1.7) {
          // The squirrel wrecked this bed
          const b = sq.bed;
          if (b.plant) {
            b.group.remove(b.plant.root);
            b.plant = null;
          }
          b.hole.visible = true;
          b.emptyTimer = 1.6;
          b.targetedBy = null;
          lost++;
          score = Math.max(0, score - 50);
          bumpScore(true);
          shell.fx.sound.crunch();
          sq.state = 'fleeing';
          const away = g.position.clone().setY(0);
          if (away.lengthSq() < 0.01) away.set(1, 0, 0);
          sq.fleeDir.copy(away.normalize());
        }
      } else if (sq.state === 'victory') {
        // Little victory hops on top of the wrecked bed
        g.position.y = 0.62 + Math.abs(Math.sin(sq.hopT * 0.7)) * 0.45;
        g.rotation.y += dt * 3;
      } else {
        g.position.addScaledVector(sq.fleeDir, 9 * dt);
        g.rotation.x = 0;
        g.rotation.y = Math.atan2(sq.fleeDir.x, sq.fleeDir.z);
        g.position.y = Math.abs(Math.sin(sq.hopT * 1.4)) * 0.4;
        if (Math.abs(g.position.x) > 12 || g.position.z > 10 || g.position.z < -22) removeSquirrel(sq);
      }
    }

    // Closer framing on tall phone screens so the beds fill the view
    const portrait = camera.aspect < 1;
    camera.position.y += ((portrait ? 12.2 : 7.4) - camera.position.y) * 0.2;
    camera.position.z += ((portrait ? 8.6 : 9.4) - camera.position.z) * 0.2;
    CAM_LOOK.z += ((portrait ? -1.25 : -1.4) - CAM_LOOK.z) * 0.2;
    camera.position.x = Math.sin(t * 0.45) * (portrait ? 0.15 : 0.45);
    camera.lookAt(CAM_LOOK);
    if (portrait) {
      // zoom so the three columns of beds just fill the screen's width
      const nearRow = _tmpV.set(0, 0.6, GAP_Z + 1.35);
      const d = camera.position.distanceTo(nearRow);
      const halfW = GAP_X + 1.0 + 0.3;
      const fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(halfW / d / camera.aspect)), 30, 82);
      if (Math.abs(camera.fov - fov) > 0.05) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }

    updateDebris(dt);
    particles.update(dt);
    renderer.render(scene, camera);
  }
  animate();

  ctx.registerCleanup(() => {
    alive = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    shell.dispose();
  });
}

window.Wedding3DGames = Object.assign(window.Wedding3DGames || {}, {
  runWoodChop3D,
  runWoodChop3DV2,
  runWoodBox3D: runWoodChop3D,
  runGardenBloom3D
});
