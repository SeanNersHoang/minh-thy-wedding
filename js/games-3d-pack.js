/**
 * ============================================================================
 * MINH & THY — 2 FULL-BLEED 3D THREE.JS WEDDING MINI-GAMES (v6)
 * ============================================================================
 * Built with the EXACT same full-screen edge-to-edge 100vw × 100dvh architecture,
 * sunset sky domes, Saigon skyline, frosted Start overlays, and floating glass
 * mobile touch controls as Saigon Sunset 3D Scooter (game-3d.html)!
 *
 * Exposes window.Wedding3DGames:
 *   runCrossStreet3D(stage, ctx) — Golden-Hour District 1 Boulevard 3D
 *   runRhythm3D(stage, ctx)      — GEM Center Castor Hall Grand Stage 3D
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { makePerson, makePalm, makeLantern, makeStringLights, makeFluffyTree, makeSquirrel, shadowize, installGameStyle, installPostFX, installShellFx, makeDizzyStars, COUNTDOWN_FROM, COUNTDOWN_STEP_MS } from './engine-3d.js?v=35';

// Pick the English or Vietnamese text set for the current player (ctx.lang).
function pickLang(ctx, sets) {
  return (ctx && ctx.lang === 'vi' && sets.vi) || sets.en;
}

function isPortrait() {
  return window.innerHeight > window.innerWidth;
}

function applyResponsiveFov(camera, baseFov, minAspect = 1.15) {
  const aspect = Math.max(0.42, camera.aspect);
  if (aspect < minAspect) {
    const baseRad = THREE.MathUtils.degToRad(baseFov);
    const neededTanH = Math.tan(baseRad / 2) * minAspect;
    const newFovRad = 2 * Math.atan(neededTanH / aspect);
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(newFovRad), baseFov, 82);
  } else {
    camera.fov = baseFov;
  }
  camera.updateProjectionMatrix();
}

/**
 * Shared Saigon Golden-Hour Sky Dome + Glowing Sun + Bitexco/Landmark 81 Skyline
 */
function addSunsetSkyAndSkyline(scene, skylineZ = -120) {
  const skyGeo = new THREE.SphereGeometry(180, 24, 16);
  const pos = skyGeo.attributes.position;
  const colors = [];
  const cTop = new THREE.Color(0x183446);
  const cMid = new THREE.Color(0xd96b6b);
  const cLow = new THREE.Color(0xf7c580);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 180;
    if (y > 0.22) tmp.copy(cMid).lerp(cTop, Math.min(1, (y - 0.22) / 0.55));
    else tmp.copy(cLow).lerp(cMid, Math.max(0, y / 0.22));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));

  const sun = new THREE.Mesh(
    new THREE.CircleGeometry(15, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe9a6, fog: false })
  );
  sun.position.set(0, 20, skylineZ - 18);
  scene.add(sun);

  const bldgMat = new THREE.MeshStandardMaterial({
    color: 0x263f3d,
    roughness: 0.9,
    emissive: 0x162421,
    emissiveIntensity: 0.4
  });

  const buildings = [
    [-46, 20, 9, 9],
    [-33, 28, 8, 8],
    [-19, 19, 8, 8],
    [-10, 34, 6.5, 6.5], // Bitexco-inspired
    [14, 24, 8, 8],
    [27, 46, 7.5, 7.5],  // Landmark 81-inspired
    [42, 22, 9, 9]
  ];
  buildings.forEach(([x, h, w, d]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bldgMat);
    m.position.set(x, h / 2 - 3, skylineZ);
    scene.add(m);
  });

  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.8, 0.7, 14),
    new THREE.MeshStandardMaterial({ color: 0xe0b354, emissive: 0x7c5c19 })
  );
  helipad.position.set(-7, 23, skylineZ);
  scene.add(helipad);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.0, 12, 6), bldgMat);
  spire.position.set(27, 50, skylineZ);
  scene.add(spire);
}

function makeLabelSprite(text, bgColor = 'rgba(10,61,31,0.92)', textColor = '#fcf8f5', scaleX = 1.65) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = bgColor;
  g.beginPath();
  g.roundRect(6, 8, 244, 48, 24);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.72)';
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = textColor;
  g.font = 'bold 24px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(scaleX, scaleX * 0.25, 1);
  return sprite;
}

function createParticlePool(scene) {
  const items = [];
  const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const matCache = new Map();

  function burst(pos, colorHex, count = 14) {
    let mat = matCache.get(colorHex);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color: colorHex });
      matCache.set(colorHex, mat);
    }
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      scene.add(m);
      items.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 8,
        vy: 2.5 + Math.random() * 5.5,
        vz: (Math.random() - 0.5) * 8,
        life: 0.55
      });
    }
  }

  function update(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const p = items[i];
      p.life -= dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 16 * dt;
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / 0.55));
      if (p.life <= 0) {
        scene.remove(p.mesh);
        items.splice(i, 1);
      }
    }
  }

  return { burst, update };
}

/**
 * Mounts a full-bleed 100vw × 100dvh 3D WebGL arena (matching game-3d.html!)
 */
function createFullScreen3D(stage, ctx, opts) {
  const {
    badge,
    title,
    subtitle,
    legendHtml,
    startBtnLabel,
    statEmoji,
    duration,
    controlsHtml,
    bgHex,
    fogDensity = 0,
    baseFov = 58,
    minAspect = 1.15
  } = opts;

  document.body.classList.add('is-playing-3d');

  const vi = ctx.lang === 'vi';
  const root = document.createElement('div');
  root.className = 'fs3d-root';
  root.innerHTML = `
    <div class="fs3d-viewport"></div>

    <header class="fs3d-top">
      <button type="button" class="fs3d-back-btn" id="fs3d-exit">← ${ctx.isPlaytest ? (vi ? 'Thử game' : 'Studio') : vi ? 'Thoát' : 'Exit'}</button>
      <div class="fs3d-stats">
        <span class="fs3d-pill">${statEmoji} <strong id="fs3d-stat">0</strong></span>
        <span class="fs3d-pill fs3d-pill--gold">★ <strong id="fs3d-score">0</strong></span>
        <span class="fs3d-pill">⏱ <strong id="fs3d-time">${duration}s</strong></span>
      </div>
    </header>

    <div class="fs3d-progress-wrap" id="fs3d-progress" hidden>
      <div class="fs3d-progress-fill" id="fs3d-progress-fill"></div>
    </div>

    <div class="fs3d-banner" id="fs3d-banner"></div>

    <div class="fs3d-controls" id="fs3d-controls" hidden>
      ${controlsHtml}
    </div>

    <div class="fs3d-countdown" id="fs3d-countdown" aria-live="polite"></div>

    <div class="fs3d-overlay" id="fs3d-end-overlay" hidden>
      <div class="fs3d-overlay-card">
        <span class="eyebrow-badge">${vi ? 'Xong vòng!' : 'Round Complete!'}</span>
        <h2 id="fs3d-end-title">${vi ? 'Chơi hay lắm!' : 'Great Run!'}</h2>
        <div class="inter-points" id="fs3d-end-score" style="margin:4px 0 8px;">0 ${vi ? 'điểm' : 'pts'}</div>
        <p id="fs3d-end-summary"></p>
        <div class="stage-actions" style="margin-top:0;">
          <button type="button" class="btn btn-primary" id="fs3d-replay-btn">${vi ? 'Chơi lại' : 'Play Again'}</button>
          <button type="button" class="btn btn-outline" id="fs3d-next-btn">${vi ? 'Trò tiếp theo →' : 'Next 3D Game →'}</button>
        </div>
      </div>
    </div>
  `;

  stage.innerHTML = '';
  stage.appendChild(root);

  root.querySelector('#fs3d-exit').addEventListener('click', () => {
    if (ctx.onExit) ctx.onExit();
  });
  root.querySelector('#fs3d-replay-btn').addEventListener('click', () => {
    if (ctx.onReplay) ctx.onReplay();
  });
  root.querySelector('#fs3d-next-btn').addEventListener('click', () => {
    if (ctx.onNextGame) ctx.onNextGame();
  });

  const viewport = root.querySelector('.fs3d-viewport');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);
  if (fogDensity > 0) scene.fog = new THREE.FogExp2(bgHex, fogDensity);

  const camera = new THREE.PerspectiveCamera(baseFov, window.innerWidth / window.innerHeight, 0.1, 240);
  applyResponsiveFov(camera, baseFov, minAspect);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    document.body.classList.remove('is-playing-3d');
    root.remove();
    throw err;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  viewport.appendChild(renderer.domElement);
  installGameStyle(scene, renderer, root);
  installPostFX(scene, renderer, root);

  let disposed = false;
  const safeBaseRender = renderer.render.bind(renderer);
  renderer.render = (s, c) => {
    if (disposed) return;
    safeBaseRender(s, c);
  };

  const onResize = () => {
    if (disposed) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    applyResponsiveFov(camera, baseFov, minAspect);
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  let countdownTimer = null;
  let bannerTimer = null;
  const fx = installShellFx(root, ctx);

  // No pop-up text in the games any more (show, don't tell); kept as a no-op.
  function showBanner() {}

  const numLocale = ctx.lang === 'vi' ? 'vi-VN' : 'en-US';
  function setHud(score, statVal, timeLeftSec) {
    if (ctx.onScore) ctx.onScore(score); // the show keeps the score so far, in case the guest leaves
    root.querySelector('#fs3d-score').textContent = score.toLocaleString(numLocale);
    root.querySelector('#fs3d-stat').textContent = statVal;
    root.querySelector('#fs3d-time').textContent = `${Math.max(0, Math.ceil(timeLeftSec))}s`;
    root.querySelector('#fs3d-progress-fill').style.width = `${Math.max(0, Math.min(100, (timeLeftSec / duration) * 100))}%`;
  }

  function complete(score, summaryText, win = true) {
    fx.sound.finish(win);
    fx.dispose(); // stop background sounds
    root.querySelector('#fs3d-controls').hidden = true;
    root.querySelector('#fs3d-progress').hidden = true;

    if (ctx.isPlaytest) {
      root.querySelector('#fs3d-end-score').textContent = `${score.toLocaleString(numLocale)} ${vi ? 'điểm' : 'pts'}`;
      root.querySelector('#fs3d-end-summary').textContent = summaryText;
      root.querySelector('#fs3d-end-overlay').hidden = false;
    } else {
      dispose();
      ctx.finishRound(score, summaryText);
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimeout(countdownTimer);
    document.body.classList.remove('is-playing-3d');
    clearTimeout(bannerTimer);
    fx.dispose();
    window.removeEventListener('resize', onResize);
    try {
      renderer.dispose();
      renderer.forceContextLoss();
    } catch (_) {}
    root.remove();
  }

  return {
    root,
    viewport,
    scene,
    camera,
    renderer,
    showBanner,
    setHud,
    complete,
    dispose,
    fx,
    // No start screen: a quick 3-2-1 over the scene (owner's ask), then play.
    // opts.stepMs: a slower count (the crossing game shows a gesture hint on each number);
    // opts.onCount(n): called with 3, 2, 1 and then 0 at "go".
    onStart(cb, opts = {}) {
      const cd = root.querySelector('#fs3d-countdown');
      const stepMs = opts.stepMs || COUNTDOWN_STEP_MS;
      let n = COUNTDOWN_FROM;
      const tick = () => {
        if (!root.isConnected) return;
        if (n > 0) {
          cd.hidden = false;
          cd.innerHTML = `<span>${n}</span>`;
          fx.sound.count();
          if (opts.onCount) opts.onCount(n);
          n--;
          countdownTimer = setTimeout(tick, stepMs);
          return;
        }
        if (opts.onCount) opts.onCount(0);
        cd.innerHTML = '';
        cd.hidden = true;
        root.querySelector('#fs3d-controls').hidden = false;
        root.querySelector('#fs3d-progress').hidden = false;
        fx.sound.go();
        cb();
      };
      countdownTimer = setTimeout(tick, 350);
    }
  };
}

// ============================================================================
// 2. RUSH HOUR CROSSING (Golden-Hour Sunset Boulevard + Skyline!)
// ============================================================================
// ---------------------------------------------------------------------------
// Batches static boxes/cylinders/cones/spheres into one mesh per colour.
// ---------------------------------------------------------------------------
function makeBatcher() {
  const groups = new Map();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const add = (geo, x, y, z, color, o = {}) => {
    e.set(o.rx || 0, o.ry || 0, o.rz || 0);
    q.setFromEuler(e);
    m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m4);
    const key = `${color}|${o.emissive || 0}|${o.ei || 0}`;
    if (!groups.has(key)) groups.set(key, { color, emissive: o.emissive || 0, ei: o.ei || 0, parts: [] });
    groups.get(key).parts.push(g);
    geo.dispose();
  };
  return {
    box: (w, h, d, x, y, z, color, o) => add(new THREE.BoxGeometry(w, h, d), x, y, z, color, o),
    cyl: (rt, rb, h, seg, x, y, z, color, o) => add(new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z, color, o),
    cone: (r, h, seg, x, y, z, color, o) => add(new THREE.ConeGeometry(r, h, seg), x, y, z, color, o),
    ball: (r, x, y, z, color, o) => add(new THREE.SphereGeometry(r, 10, 8), x, y, z, color, o),
    build(scene, opts = {}) {
      groups.forEach((gr) => {
        let n = 0;
        gr.parts.forEach((p) => (n += p.attributes.position.count));
        const pos = new Float32Array(n * 3);
        const nor = new Float32Array(n * 3);
        let k = 0;
        gr.parts.forEach((p) => {
          pos.set(p.attributes.position.array, k * 3);
          nor.set(p.attributes.normal.array, k * 3);
          k += p.attributes.position.count;
          p.dispose();
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        geo.computeBoundingSphere();
        const mat = new THREE.MeshStandardMaterial({ color: gr.color, roughness: 0.85, emissive: gr.emissive, emissiveIntensity: gr.ei });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.receiveShadow = true;
        mesh.castShadow = !!opts.cast;
        scene.add(mesh);
      });
    }
  };
}

// ---------------------------------------------------------------------------
// Rush Hour Crossing setting: a street between old Saigon apartment blocks
// (chung cư cũ): weathered concrete, balconies with laundry, AC units, metal
// awnings, plants, wires everywhere, motorbikes parked along the walls, and
// Minh & Thy dancing by the flower gate at the far side. Static decor is batched
// into one mesh per colour (few draw calls on phones). Nothing here sits in the
// walking lane (|x| < 4.5) or in a traffic lane.
// ---------------------------------------------------------------------------
const ALLEY = { WALL_X: 12.6, DEPTH: 7, FLOOR_H: 3, GROUND_H: 3.3 };

function buildAlleyBackdrop(scene, ROW_SIZE, ROAD_ROWS) {
  const B = makeBatcher();
  let seed = 23;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const { WALL_X, DEPTH, FLOOR_H, GROUND_H } = ALLEY;
  const FAR_Z = -8 * ROW_SIZE - ROW_SIZE / 2 - 0.05;
  const NEAR_Z = 15;
  const CONCRETE = [0xcdc4b3, 0xc4bba9, 0xd6cebe, 0xbab1a0, 0xd1cbbd];
  const RAILS = [0xf1efe9, 0x7fb3c8, 0x5f9f95, 0x9cc7a4, 0x4b6e8a, 0xa45b3a, 0xe8e2d3];
  const TARPS = [0x6c9bc2, 0x7fb6b0, 0x5d8f6a, 0xe9e6dc, 0x8fb8d8, 0x4f7f9f, 0xb0c4b1];
  const CLOTHES = [0xd23c4b, 0xf2f2ee, 0x2f5fa8, 0xf2b8c6, 0x2a2a2a, 0x8fc1e3, 0xf0c24b, 0x6a4c93, 0x3f8f6b, 0xe46f3c];
  const SIGNS = [0xc8302a, 0x2f6fb0, 0xe0b354, 0x2e7d5b, 0xd96b8a];
  const roadBands = ROAD_ROWS.map((r) => [-r * ROW_SIZE - ROW_SIZE / 2, -r * ROW_SIZE + ROW_SIZE / 2]);
  const onRoad = (z0, z1) => roadBands.some(([a, b]) => z1 > a - 0.2 && z0 < b + 0.2);

  // A facade along one side. axis 'z': the wall runs along z at x = plane, facing
  // `out` (+1/-1 in x). axis 'x': runs along x at z = plane, facing +z.
  function facade(axis, plane, out, from, to, floors, opts = {}) {
    const P = (u, v, n, su, sv, sn, color, o) => {
      if (axis === 'z') B.box(sn, sv, su, plane + out * n, v, u, color, o);
      else B.box(su, sv, sn, u, v, plane + out * n, color, o);
    };
    const height = GROUND_H + floors * FLOOR_H;
    const len = to - from;
    const mid = (from + to) / 2;
    // the building mass (upper floors everywhere; the ground floor except tunnels)
    P(mid, GROUND_H + (floors * FLOOR_H) / 2, -DEPTH / 2, len, floors * FLOOR_H, DEPTH, 0xc9c0ae);
    P(mid, height + 0.25, -DEPTH / 2, len + 0.2, 0.5, DEPTH + 0.2, 0xb8af9d);
    const unit = 3.3;
    const n = Math.floor(len / unit);
    const u0 = from + (len - n * unit) / 2;
    for (let i = 0; i < n; i++) {
      const u = u0 + i * unit + unit / 2;
      const a = u - unit / 2;
      const b = u + unit / 2;
      const tunnel = opts.tunnels && onRoad(Math.min(a, b), Math.max(a, b));
      // ground floor: a shop front, or an open passage where a lane runs through
      if (tunnel) {
        P(u, GROUND_H - 0.1, -DEPTH / 2, unit, 0.2, DEPTH, 0x2b2a28); // passage ceiling
        P(u, GROUND_H / 2, -DEPTH + 0.1, unit, GROUND_H, 0.2, 0x1d1c1a); // dark back
      } else {
        P(u, GROUND_H / 2, -DEPTH / 2 - 0.3, unit, GROUND_H, DEPTH - 0.6, pick(CONCRETE));
        if (!opts.skip || !opts.skip(u)) {
          const shut = rnd() < 0.3;
          P(u, 1.25, 0.02, unit * 0.8, 2.4, 0.06, shut ? 0x9aa0a3 : 0x3b322c, shut ? undefined : { emissive: 0xffc27a, ei: 0.35 });
          if (shut) for (let y = 0.3; y < 2.4; y += 0.22) P(u, y, 0.07, unit * 0.8, 0.03, 0.02, 0x7d8286);
          // awning (tilted tarp or corrugated sheet) + a sign board
          P(u, GROUND_H - 0.35, 0.75, unit * 0.98, 0.06, 1.6, pick(TARPS), { [axis === 'z' ? 'rz' : 'rx']: (axis === 'z' ? -out : 1) * 0.28 });
          if (rnd() < 0.6) {
            const c = pick(SIGNS);
            P(u + (rnd() - 0.5), GROUND_H + 0.25, 0.1, unit * 0.55, 0.5, 0.08, c, { emissive: c, ei: 0.2 });
          }
        }
      }
      // pillars between units
      P(a, height / 2, 0.05, 0.3, height, 0.3, 0xbdb4a2);
      for (let f = 0; f < floors; f++) {
        const y0 = GROUND_H + f * FLOOR_H;
        // back wall panel, door/window (some lit)
        P(u, y0 + FLOOR_H / 2, -0.05, unit - 0.3, FLOOR_H - 0.1, 0.1, pick(CONCRETE));
        const lit = rnd() < 0.25;
        P(u - 0.5, y0 + 1.2, 0.02, 1.0, 1.9, 0.05, lit ? 0x8a6a3a : 0x34393b, lit ? { emissive: 0xffc27a, ei: 0.55 } : undefined);
        P(u + 0.8, y0 + 1.5, 0.02, 0.9, 1.0, 0.05, 0x3f4a4e);
        // water stains below the slab
        if (rnd() < 0.5) P(u + (rnd() - 0.5) * 2.4, y0 - 0.5, 0.11, 0.12 + rnd() * 0.25, 0.9 + rnd() * 0.6, 0.02, 0x8e8576);
        // balcony slab + railing
        P(u, y0 + 0.08, 0.5, unit - 0.15, 0.16, 1.0, 0xbfb6a4);
        const rail = pick(RAILS);
        P(u, y0 + 0.62, 0.98, unit - 0.2, 0.06, 0.06, rail);
        P(u, y0 + 0.2, 0.98, unit - 0.2, 0.05, 0.05, rail);
        for (let k = -6; k <= 6; k++) P(u + k * 0.24, y0 + 0.42, 0.98, 0.04, 0.44, 0.04, rail);
        // some balconies are fully caged, some have a corrugated roof
        if (rnd() < 0.25) for (let k = -6; k <= 6; k += 2) P(u + k * 0.24, y0 + 1.7, 0.98, 0.04, 2.1, 0.04, rail);
        if (rnd() < 0.35) P(u, y0 + FLOOR_H - 0.25, 0.75, unit - 0.1, 0.05, 1.3, pick(TARPS), { [axis === 'z' ? 'rz' : 'rx']: (axis === 'z' ? -out : 1) * 0.2 });
        // AC unit on the wall, sometimes two
        if (rnd() < 0.75) P(u + 1.05, y0 + 2.2, 0.25, 0.75, 0.5, 0.35, 0xe9eae5);
        if (rnd() < 0.25) P(u - 1.15, y0 + 2.35, 0.25, 0.7, 0.45, 0.32, 0xdcdcd5);
        // laundry hanging from a rod under the ceiling
        if (rnd() < 0.6) {
          P(u, y0 + 2.05, 0.75, unit - 0.6, 0.03, 0.03, 0x6b6b6b);
          const k = 2 + Math.floor(rnd() * 4);
          for (let j = 0; j < k; j++) {
            const lw = 0.3 + rnd() * 0.35;
            const lh = 0.45 + rnd() * 0.5;
            P(u - unit / 2 + 0.5 + j * ((unit - 1) / k) + lw / 2, y0 + 2.05 - lh / 2, 0.75, lw, lh, 0.03, pick(CLOTHES));
          }
        }
        // pot plants on the railing, some with pink bougainvillea spilling over
        if (rnd() < 0.55) {
          const pu = u + (rnd() - 0.5) * 2.2;
          P(pu, y0 + 0.75, 1.1, 0.3, 0.25, 0.3, 0x9a5b3b);
          if (axis === 'z') B.ball(0.32, plane + out * 1.1, y0 + 1.05, pu, pick([0x3f7f44, 0x4c8f3f, 0x2f6b3a]));
          else B.ball(0.32, pu, y0 + 1.05, plane + out * 1.1, pick([0x3f7f44, 0x4c8f3f, 0x2f6b3a]));
          if (rnd() < 0.4) {
            for (let q = 0; q < 4; q++) {
              const yy = y0 + 0.9 - q * 0.3;
              const uu = pu + (rnd() - 0.5) * 0.5;
              if (axis === 'z') B.ball(0.2, plane + out * 1.15, yy, uu, pick([0xe0559a, 0xf06ba8, 0xd94487]));
              else B.ball(0.2, uu, yy, plane + out * 1.15, pick([0xe0559a, 0xf06ba8, 0xd94487]));
            }
          }
        }
      }
      // drain pipe
      if (rnd() < 0.4) P(b - 0.3, height / 2, 0.25, 0.1, height, 0.1, 0x8a8f8c);
    }
    // rooftop clutter: water tanks, antennas, a tree in a tub
    for (let i = 0; i < n; i++) {
      const u = u0 + i * unit + unit / 2;
      const n2 = -DEPTH / 2 + (rnd() - 0.5) * 3;
      const [x, z] = axis === 'z' ? [plane + out * n2, u] : [u, plane + out * n2];
      if (rnd() < 0.5) B.cyl(0.45, 0.45, 1.1, 12, x, height + 1.05, z, 0xd4d8db, { rz: Math.PI / 2 });
      if (rnd() < 0.3) B.cyl(0.03, 0.03, 3, 5, x + 0.8, height + 2, z, 0x555b5e);
      if (rnd() < 0.25) {
        B.cyl(0.12, 0.16, 1.4, 6, x, height + 1.2, z, 0x6b4f35);
        B.ball(0.9, x, height + 2.3, z, 0x3f7f44);
      }
    }
  }

  // Both side blocks, with passages where the lanes run through them, and the far block
  [-1, 1].forEach((s) => facade('z', s * WALL_X, -s, FAR_Z - DEPTH, NEAR_Z, 5, { tunnels: true }));
  facade('x', FAR_Z, 1, -WALL_X - DEPTH, WALL_X + DEPTH, 6, { skip: (u) => Math.abs(u) < 3 });
  // The tunnel floors continue the lanes into the dark
  roadBands.forEach(([a, b]) => [-1, 1].forEach((s) => B.box(DEPTH + 1, 0.3, b - a, s * (WALL_X + DEPTH / 2), -0.15, (a + b) / 2, 0x4a4e4f)));

  // Paving behind the start curb, up to the camera
  B.box(WALL_X * 2, 0.3, NEAR_Z - ROW_SIZE * 1.5, 0, -0.15, (NEAR_Z + ROW_SIZE * 1.5) / 2, 0xb9b1a2);

  // The finish (owner, Dec 21: the old gate "looks like a wall"): GEM Center's doors stand
  // open with warm light inside, a red carpet runs out to a freestanding flower arch at
  // the front of the far curb, and the guest walks through the arch onto the carpet
  // (the 囍 banner and lanterns are added in runCrossStreet3D).
  {
    const ARCH_Z = -8 * ROW_SIZE + ROW_SIZE / 2 - 0.25;
    const FL = [0xf6c1cf, 0xffffff, 0xe0559a, 0xf9d7e0, 0xffe08a];
    // red carpet from the door out through the arch, with gold edges
    const cz = (FAR_Z + ARCH_Z + 0.6) / 2;
    const cl = ARCH_Z + 0.6 - FAR_Z;
    B.box(2.6, 0.03, cl, 0, 0.02, cz, 0xb3262d);
    [-1.33, 1.33].forEach((x) => B.box(0.07, 0.035, cl, x, 0.025, cz, 0xe0b354));
    // the doorway: a dark wood frame, warm light inside, two red lacquer doors swung open
    B.box(3.6, 0.3, 0.3, 0, 3.05, FAR_Z + 0.1, 0x5a3a22);
    [-1.7, 1.7].forEach((x) => B.box(0.22, 3.0, 0.3, x, 1.5, FAR_Z + 0.1, 0x5a3a22));
    B.box(3.2, 2.9, 0.04, 0, 1.45, FAR_Z - 0.6, 0xffe2a8, { emissive: 0xffd08a, ei: 1.1 });
    [-1, 1].forEach((sd) => B.box(0.06, 2.9, 0.75, sd * 1.6, 1.45, FAR_Z - 0.22, 0xffe9c2, { emissive: 0xffd08a, ei: 0.6 }));
    B.box(3.2, 0.04, 0.75, 0, 0.01, FAR_Z - 0.22, 0xf3d9a4, { emissive: 0xffd08a, ei: 0.6 });
    [-1, 1].forEach((sd) => {
      // swung open past square, out toward the street
      const w = 1.55;
      const hx = sd * 1.58;
      const dx = sd * -Math.cos(1.9);
      const dz = Math.sin(1.9);
      const ry = Math.atan2(-dz, dx);
      const cx = hx + dx * w / 2;
      const zz = FAR_Z + 0.25 + dz * w / 2;
      B.box(w, 2.8, 0.09, cx, 1.42, zz, 0xa3242a, { ry });
      B.box(w * 0.7, 0.08, 0.1, cx, 2.2, zz, 0xe0b354, { ry });
      B.box(w * 0.7, 0.08, 0.1, cx, 0.7, zz, 0xe0b354, { ry });
      B.ball(0.12, cx, 1.42, zz, 0xffd56b, { ry }); // a round gold door knocker
    });
    // potted kumquat trees either side of the door
    [-2.5, 2.5].forEach((x) => {
      B.cyl(0.38, 0.3, 0.55, 12, x, 0.28, FAR_Z + 0.6, 0x8a2a24);
      B.ball(0.62, x, 1.2, FAR_Z + 0.6, 0x356f3a);
      for (let i = 0; i < 9; i++) B.ball(0.08, x + (rnd() - 0.5) * 0.9, 0.9 + rnd() * 0.75, FAR_Z + 0.6 + 0.35 + rnd() * 0.25, 0xf59e0b);
    });
    // the flower arch: two leafy columns and a round top covered in flowers
    const AX = 2.55;
    const TOP = 3.3;
    [-AX, AX].forEach((x) => {
      B.box(0.22, TOP, 0.22, x, TOP / 2, ARCH_Z, 0xf7f1e6);
      B.box(0.6, 0.18, 0.6, x, 0.09, ARCH_Z, 0xd9cdb8);
      for (let y = 0.35; y < TOP; y += 0.3) {
        B.ball(0.26, x + (rnd() - 0.5) * 0.12, y, ARCH_Z + (rnd() - 0.5) * 0.12, 0x5e9a52);
        B.ball(0.17, x + (rnd() - 0.5) * 0.3, y + 0.1, ARCH_Z + 0.2, pick(FL));
        B.ball(0.15, x + (rnd() - 0.5) * 0.3, y, ARCH_Z - 0.2, pick(FL));
      }
    });
    for (let i = 0; i <= 22; i++) {
      const a = Math.PI * (i / 22);
      const x = Math.cos(a) * AX;
      const y = TOP + Math.sin(a) * 1.05;
      B.ball(0.3, x, y, ARCH_Z, 0x5e9a52);
      B.ball(0.21, x + (rnd() - 0.5) * 0.2, y + (rnd() - 0.2) * 0.2, ARCH_Z + 0.22, pick(FL));
      if (i % 2 === 0) B.ball(0.17, x, y + 0.12, ARCH_Z - 0.2, pick(FL));
    }
    // flower stands at the arch's feet
    [-AX - 0.75, AX + 0.75].forEach((x) => {
      B.cyl(0.07, 0.12, 1.0, 8, x, 0.5, ARCH_Z, 0xe0b354);
      for (let i = 0; i < 7; i++) B.ball(0.18, x + (rnd() - 0.5) * 0.45, 1.1 + rnd() * 0.35, ARCH_Z + (rnd() - 0.5) * 0.4, pick(FL));
    });
  }

  // Motorbikes parked along the walls and the middle strip (never in a lane)
  function parked(x, z, rot) {
    const c = pick([0xc8302a, 0x2f6fb0, 0x1f2937, 0xe5e7eb, 0x9ca3af, 0x0f766e, 0xd6b25a]);
    const cs = Math.cos(rot);
    const sn = Math.sin(rot);
    B.box(1.15, 0.36, 0.34, x, 0.45, z, c, { ry: rot });
    B.box(0.12, 0.55, 0.36, x + cs * 0.45, 0.68, z - sn * 0.45, c, { ry: rot });
    B.box(0.55, 0.1, 0.32, x - cs * 0.15, 0.7, z + sn * 0.15, 0x1f2937, { ry: rot });
    [-0.48, 0.48].forEach((d) => B.cyl(0.24, 0.24, 0.1, 10, x + cs * d, 0.24, z - sn * d, 0x15171a, { rx: Math.PI / 2, ry: rot }));
    if (rnd() < 0.35) B.box(0.4, 0.04, 0.4, x - cs * 0.1, 0.92, z + sn * 0.1, pick(CLOTHES), { ry: rot }); // a cover or a helmet
  }
  const sideRows = [-1, 0, 4, 8, -2];
  sideRows.forEach((r) => {
    const z = -r * ROW_SIZE;
    [-1, 1].forEach((s) => {
      for (let x = r === 8 ? 8.2 : 6.2; x < WALL_X - 0.7; x += 0.75) if (rnd() < 0.8) parked(s * x, z + (rnd() - 0.5) * 0.5, Math.PI / 2 + (rnd() - 0.5) * 0.35);
    });
  });

  // Street stalls: a Saigon coffee umbrella with plastic stools, a clothes rack, a cart
  function stools(x, z) {
    B.box(0.75, 0.06, 0.75, x, 0.42, z, 0x2f6fb0);
    B.cyl(0.04, 0.04, 0.4, 6, x, 0.2, z, 0x2f6fb0);
    [[0.65, 0], [-0.65, 0], [0, 0.6]].forEach(([dx, dz]) => B.cyl(0.19, 0.16, 0.3, 10, x + dx, 0.15, z + dz, pick([0xc8302a, 0x2f6fb0, 0xd6b25a])));
    B.cyl(0.06, 0.05, 0.13, 8, x + 0.15, 0.52, z, 0x7a4a2a);
  }
  stools(-8.6, -0.2);
  B.cyl(0.04, 0.04, 2.4, 6, -8.6, 1.2, -0.2, 0x6b7280);
  B.cone(1.3, 0.5, 12, -8.6, 2.45, -0.2, 0xe56b3c);
  B.cyl(1.3, 1.3, 0.1, 12, -8.6, 2.15, -0.2, 0xf4ead2);
  stools(5.6, -4 * ROW_SIZE);
  B.cyl(0.04, 0.04, 2.4, 6, 5.6, 1.2, -4 * ROW_SIZE, 0x6b7280);
  B.cone(1.45, 0.55, 12, 5.6, 2.45, -4 * ROW_SIZE, 0xc8302a);
  {
    // clothes rack at the far curb
    const x = 6.2;
    const z = -8 * ROW_SIZE;
    [-0.9, 0.9].forEach((d) => B.box(0.05, 1.8, 0.05, x + d, 0.9, z, 0x9ca3af));
    B.box(1.9, 0.05, 0.05, x, 1.8, z, 0x9ca3af);
    for (let i = 0; i < 6; i++) B.box(0.26, 0.9, 0.04, x - 0.75 + i * 0.3, 1.3, z, pick(CLOTHES));
  }
  {
    // a bánh mì cart on the near curb
    const x = 5.4;
    B.box(1.5, 0.85, 0.75, x, 0.75, 0.3, 0xf1efe9);
    B.box(1.4, 0.6, 0.66, x, 1.48, 0.3, 0xd7f2ff, { emissive: 0xfff1c9, ei: 0.3 });
    B.box(1.8, 0.1, 1.0, x, 1.95, 0.3, 0xc8302a);
    [-0.55, 0.55].forEach((d) => B.cyl(0.2, 0.2, 0.08, 12, x + d, 0.2, 0.7, 0x15171a, { rx: Math.PI / 2 }));
  }
  // potted trees and plants along the curbs
  [[-4.9, -4 * ROW_SIZE], [4.9, -8 * ROW_SIZE + 0.4], [-9.6, -8 * ROW_SIZE + 0.4]].forEach(([x, z]) => {
    B.cyl(0.35, 0.28, 0.5, 10, x, 0.25, z, 0x8a5a3c);
    B.cyl(0.07, 0.09, 1.4, 6, x, 1.1, z, 0x6b4f35);
    B.ball(0.75, x, 2.0, z, 0x3f7f44);
    B.ball(0.5, x + 0.35, 2.3, z + 0.2, 0x4c8f3f);
  });

  // Overhead: bundles of sagging wires, a laundry line and string lights across the street
  function sag(x0, x1, y, z, dip, color, thick) {
    const n = 14;
    for (let j = 0; j < n; j++) {
      const t0 = j / n;
      const t1 = (j + 1) / n;
      const y0 = y - Math.sin(t0 * Math.PI) * dip;
      const y1 = y - Math.sin(t1 * Math.PI) * dip;
      const xa = x0 + (x1 - x0) * t0;
      const xb = x0 + (x1 - x0) * t1;
      const len = Math.hypot(xb - xa, y1 - y0);
      B.box(len, thick, thick, (xa + xb) / 2, (y0 + y1) / 2, z, color, { rz: Math.atan2(y1 - y0, xb - xa) });
    }
    return (t) => [x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * dip];
  }
  [-3.5, -9, -13.5, -17].forEach((z, i) => {
    for (let w = 0; w < 4; w++) sag(-WALL_X, WALL_X, 11 + i * 0.8 + w * 0.2, z + w * 0.15, 1.2 + w * 0.3, 0x1f2326, 0.04);
  });
  for (let w = 0; w < 5; w++) sag(-WALL_X + 0.6, WALL_X - 0.6, 13.5 - w * 0.15, 6 - w * 0.2, 1.8 + w * 0.25, 0x1f2326, 0.035);
  [[-2.2, 9.6], [-11, 10.2]].forEach(([z, y]) => {
    const at = sag(-WALL_X, WALL_X, y, z, 1.0, 0x2b2b2b, 0.03);
    for (let i = 1; i < 18; i++) {
      const [x, yy] = at(i / 18);
      B.ball(0.12, x, yy - 0.12, z, 0xfff1c9, { emissive: 0xffd27a, ei: 1.4 });
    }
  });
  {
    const at = sag(-WALL_X, -5.2, 9.4, -6.6, 0.5, 0x555555, 0.025);
    for (let i = 1; i < 8; i++) {
      const [x, y] = at(i / 8);
      B.box(0.45, 0.6, 0.03, x, y - 0.32, -6.6, pick(CLOTHES));
    }
  }

  // Daytime sky with pale towers behind the far block
  {
    const skyGeo = new THREE.SphereGeometry(180, 24, 16);
    const pos = skyGeo.attributes.position;
    const colors = [];
    const top = new THREE.Color(0x8fb4cc);
    const mid = new THREE.Color(0xdfe6e6);
    const low = new THREE.Color(0xf2e6d0);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 180;
      if (y > 0.15) c.copy(mid).lerp(top, Math.min(1, (y - 0.15) / 0.6));
      else c.copy(low).lerp(mid, Math.max(0, y / 0.15));
      colors.push(c.r, c.g, c.b);
    }
    skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
    for (let i = 0; i < 16; i++) {
      const x = (rnd() - 0.5) * 90;
      const h = 22 + rnd() * 30;
      const w = 6 + rnd() * 7;
      B.box(w, h, w, x, h / 2, -55 - rnd() * 35, pick([0xd5dbdc, 0xc9d1d3, 0xe1e2dc]));
    }
  }

  B.build(scene);

  // A few neighbours
  const locals = [];
  const local = (x, z, ry, opts, hat) => {
    const p = makePerson(opts);
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    if (hat) {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.28, 14), new THREE.MeshStandardMaterial({ color: 0xe9d8a6, roughness: 0.8 }));
      h.position.y = 1.78;
      p.add(h);
    }
    scene.add(p);
    locals.push({ p, ph: rnd() * 6, base: ry });
  };
  local(5.4, -0.5, 0, { top: 0xf1efe9, bottom: 0x2b2f36 }, true);
  local(-7.8, 0.6, -Math.PI / 2, { top: 0x2f6fb0, bottom: 0x2b2f36 });
  local(6.4, -4 * ROW_SIZE + 0.6, Math.PI, { top: 0xd96b8a, bottom: 0x2b2f36, dress: true, longHair: true });
  local(7.4, -8 * ROW_SIZE + 0.5, Math.PI, { top: 0x5f9f95, bottom: 0x2b2f36 });

  let t = 0;
  return {
    update(dt) {
      t += dt;
      locals.forEach((o) => (o.p.rotation.y = o.base + Math.sin(t * 0.6 + o.ph) * 0.25));
    }
  };
}

// Saigon traffic for the lanes: motorbikes (helmets or nón lá, passengers, cargo)
// and, in the busy lanes, xe ba gác cargo tricycles piled with goods.
const _vehMats = new Map();
function vmat(c) {
  if (!_vehMats.has(c)) _vehMats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
  return _vehMats.get(c);
}
// Mâm quả: the red lacquered wedding gift tray that guests carry in the
// procession ("bê mâm quả"). Built around its own origin at the bottom of the
// tray, facing +Z like the chibis. Styles (preview with ?tray=):
//   trau  – (default, owner's pick) see below
//   dome  – tall domed lacquer lid with gold rim, bands, studs and knob
//   silk  – the domed tray under a draped red silk cloth with gold trim + tassel
//   trau  – open tray of trầu cau: a tower of areca nuts ringed by betel leaves
//   box   – octagonal two-tier lacquer box (tráp) with gold edges
function makeMamQua(style = 'dome') {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0xb3121c, roughness: 0.28, metalness: 0.05 });
  const deep = new THREE.MeshStandardMaterial({ color: 0x7f0d14, roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a93a, roughness: 0.32, metalness: 0.55 });
  const add = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const hoop = (r, tube, y, mat = gold) => { const t = add(new THREE.TorusGeometry(r, tube, 8, 36), mat, 0, y, 0); t.rotation.x = Math.PI / 2; return t; };

  // everything added after the tray itself is its load (or its lid), which spills
  // out when the guest drops it (userData.spill)
  const markSpill = (from) => { g.children.slice(from).forEach((c) => { c.userData.spill = true; }); return g; };
  if (style === 'box') {
    // octagonal tráp: base box, a stepped lid in two tiers, gold edges
    const oct = (r, h, y, mat) => { const m = add(new THREE.CylinderGeometry(r, r, h, 8), mat, 0, y, 0); m.rotation.y = Math.PI / 8; return m; };
    oct(0.36, 0.06, 0.03, deep);
    oct(0.46, 0.3, 0.21, red);
    oct(0.475, 0.035, 0.07, gold);
    oct(0.475, 0.035, 0.36, gold);
    const boxLid = g.children.length;
    oct(0.42, 0.18, 0.47, red);
    oct(0.435, 0.03, 0.56, gold);
    oct(0.3, 0.16, 0.65, red);
    oct(0.315, 0.03, 0.73, gold);
    // gold medallions on the side panels
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const m = add(new THREE.CircleGeometry(0.075, 16), gold, Math.sin(a) * 0.428, 0.215, Math.cos(a) * 0.428);
      m.rotation.y = a;
    }
    add(new THREE.SphereGeometry(0.08, 12, 10), gold, 0, 0.82, 0);
    add(new THREE.ConeGeometry(0.035, 0.1, 10), gold, 0, 0.92, 0);
    // medallions were added after the lid: keep them on the box
    const keep = g.children.filter((c) => c.geometry && c.geometry.type === 'CircleGeometry');
    markSpill(boxLid);
    keep.forEach((c) => { c.userData.spill = false; });
    return g;
  }

  // round lacquer tray on a foot ring (dome, silk, trau)
  add(new THREE.CylinderGeometry(0.3, 0.34, 0.06, 24), deep, 0, 0.03, 0);
  add(new THREE.CylinderGeometry(0.5, 0.44, 0.1, 28), red, 0, 0.11, 0);
  hoop(0.5, 0.026, 0.16);
  const load = g.children.length;

  if (style === 'trau') {
    // betel leaves fanned around the tray, tips out and curling up
    const leafGeo = new THREE.SphereGeometry(0.15, 12, 8);
    const leafMats = [0x2f7a2a, 0x3d8f33, 0x276b24].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.y = 0.17;
      pivot.rotation.y = a;
      g.add(pivot);
      const leaf = add(leafGeo, leafMats[i % 3], 0, 0.03, 0.3, pivot);
      leaf.scale.set(0.62, 0.12, 1.15);
      leaf.rotation.x = -0.35;
    }
    // a tower of areca nuts (cau) stacked in rings
    const nutGeo = new THREE.SphereGeometry(0.062, 10, 8);
    const nutMats = [0x7fae2e, 0x9cbc34, 0xc9b23a].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }));
    const rings = [[0.27, 13], [0.22, 11], [0.17, 9], [0.12, 7], [0.075, 5], [0.03, 3]];
    rings.forEach(([r, n], k) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k * 0.4;
        const nut = add(nutGeo, nutMats[(i + k) % 3], Math.cos(a) * r, 0.24 + k * 0.105, Math.sin(a) * r);
        nut.scale.set(1, 1.3, 1);
      }
    });
    add(nutGeo, nutMats[0], 0, 0.24 + rings.length * 0.105, 0).scale.set(1, 1.3, 1);
    // red ribbon around the bottom of the tower
    hoop(0.3, 0.02, 0.25, new THREE.MeshStandardMaterial({ color: 0xd61f2a, roughness: 0.4 }));
    return markSpill(load);
  }

  // lid: a drum band, then a tall dome
  add(new THREE.CylinderGeometry(0.43, 0.43, 0.14, 28), red, 0, 0.23, 0);
  hoop(0.432, 0.02, 0.23);
  const dome = add(new THREE.SphereGeometry(0.43, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 0.3, 0);
  dome.scale.y = 1.15;

  if (style === 'silk') {
    // red silk cloth draped over the lid: a lathe from the peak down past the
    // tray edge, with a wavy hem where the cloth folds
    const silk = new THREE.MeshStandardMaterial({ color: 0xd8202c, roughness: 0.45, metalness: 0.08 });
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16; // 0 = peak, 1 = hem
      const ang = t * Math.PI / 2;
      const r = Math.sin(ang) * 0.47 + (t > 0.85 ? (t - 0.85) * 0.5 : 0);
      const y = 0.3 + Math.cos(ang) * 0.53 - (t > 0.85 ? (t - 0.85) * 1.3 : 0);
      pts.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    pts.reverse(); // hem first, so the faces (and the outline) point outward
    const geo = new THREE.LatheGeometry(pts, 48);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
      const a = Math.atan2(z, x);
      const low = Math.max(0, (0.55 - y) / 0.35); // folds grow toward the hem
      const k = 1 + Math.sin(a * 9) * 0.06 * low;
      pos.setXYZ(i, x * k, y - Math.max(0, Math.sin(a * 9)) * 0.04 * low, z * k);
    }
    geo.computeVertexNormals();
    add(geo, silk, 0, 0, 0);
    // gold trim near the hem and a gold tassel on top
    const trim = hoop(0.5, 0.018, 0.13);
    trim.scale.set(1.02, 1.02, 1);
    hoop(0.36, 0.014, 0.62);
    add(new THREE.SphereGeometry(0.06, 12, 10), gold, 0, 0.86, 0);
    add(new THREE.ConeGeometry(0.05, 0.12, 10), gold, 0, 0.94, 0);
    return markSpill(load);
  }

  // dome: gold ring with little gold studs, gold knob on top
  hoop(0.33, 0.018, 0.6);
  const stud = new THREE.SphereGeometry(0.035, 8, 6);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    add(stud, gold, Math.cos(a) * 0.405, 0.42, Math.sin(a) * 0.405);
  }
  add(new THREE.CylinderGeometry(0.06, 0.09, 0.06, 12), gold, 0, 0.8, 0);
  add(new THREE.SphereGeometry(0.075, 12, 10), gold, 0, 0.87, 0);
  add(new THREE.ConeGeometry(0.035, 0.1, 10), gold, 0, 0.97, 0);
  return markSpill(load);
}

// Dropping the mâm quả: the tray flies out of the guest's hands and lands upside
// down with a clatter, and everything on it (or its lid) scatters, bounces and
// rolls across the road and stays there until clear() is called. `push` is the hitting vehicle's
// direction along x. Returns update(dt, sound), false once cleared away.
function dropMamQua(scene, tray, push) {
  tray.updateWorldMatrix(true, true);
  const centre = new THREE.Vector3();
  tray.getWorldPosition(centre);
  const parts = [];
  const pieces = [];
  tray.traverse((o) => { if (o.isMesh && !o.userData.cozyOutline && (o.userData.spill || (o.parent && o.parent.userData.spill))) pieces.push(o); });
  const r = () => Math.random();
  pieces.forEach((m) => {
    scene.attach(m);
    const out = m.position.clone().sub(centre).setY(0);
    if (out.lengthSq() < 1e-4) out.set(r() - 0.5, 0, r() - 0.5);
    out.normalize();
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    const leafy = m.scale.y < 0.3; // betel leaves flutter down
    const sp = 1.4 + r() * 2.4;
    parts.push({
      m, leafy,
      ring: m.geometry.type === 'TorusGeometry', // ribbons and gold hoops fall flat
      rad: Math.max(0.02, m.geometry.boundingSphere.radius * Math.min(m.scale.x, m.scale.y, m.scale.z) * 1.05),
      v: new THREE.Vector3(out.x * sp + push * (1.5 + r() * 2.5), 2.2 + r() * 2.8, out.z * sp + (r() - 0.6) * 1.2),
      w: new THREE.Vector3((r() - 0.5) * 14, (r() - 0.5) * 10, (r() - 0.5) * 14),
      rest: false
    });
  });
  // the tray itself: flips over in the air and lands face down
  scene.attach(tray);
  const body = {
    m: tray,
    v: new THREE.Vector3(push * 2.6, 4.2, -0.6),
    spin: push * -4.4,
    landed: false,
    wob: 0
  };
  let t = 0;
  let clattered = false;
  function update(dt, sound) {
    t += dt;
    parts.forEach((p) => {
      if (!p.rest) {
        const g = p.leafy ? 6 : 14;
        p.v.y -= g * dt;
        if (p.leafy) p.v.multiplyScalar(1 - dt * 1.8);
        p.m.position.addScaledVector(p.v, dt);
        p.m.rotation.x += p.w.x * dt;
        p.m.rotation.y += p.w.y * dt;
        p.m.rotation.z += p.w.z * dt;
        const floor = p.leafy ? 0.02 : p.ring ? 0.05 : p.rad;
        if (p.m.position.y <= floor) {
          p.m.position.y = floor;
          if (p.leafy || Math.abs(p.v.y) < 1.2) {
            p.rest = true;
            p.v.y = 0;
            if (p.leafy) { p.m.rotation.x = (r() - 0.5) * 0.3; p.m.rotation.z = (r() - 0.5) * 0.3; }
            if (p.ring) { p.m.rotation.set(Math.PI / 2, 0, 0); p.m.position.y = 0.02; p.v.set(0, 0, 0); }
          } else {
            p.v.y = -p.v.y * 0.42;
            p.v.x *= 0.7;
            p.v.z *= 0.7;
            if (sound && !p.leafy && r() < 0.25) sound.plop();
          }
        }
      } else if (!p.leafy && !p.ring) {
        // nuts roll on a little
        p.m.position.x += p.v.x * dt;
        p.m.position.z += p.v.z * dt;
        p.m.rotation.z -= (p.v.x / p.rad) * dt;
        p.m.rotation.x += (p.v.z / p.rad) * dt;
        p.v.multiplyScalar(1 - Math.min(1, dt * 2.6));
      }
    });
    const b = body;
    if (!b.landed) {
      b.v.y -= 14 * dt;
      b.m.position.addScaledVector(b.v, dt);
      b.m.rotation.z += b.spin * dt;
      if (b.m.position.y <= 0.18 && b.v.y < 0) {
        b.landed = true;
        b.m.position.y = 0.18;
        b.m.rotation.set(Math.PI, b.m.rotation.y, 0); // face down
        b.wob = 0.35;
        if (sound && !clattered) { clattered = true; sound.clatter(); }
      }
    } else {
      // rattle on the road like a dropped plate, then lie still
      b.wob *= 1 - Math.min(1, dt * 3.2);
      b.v.x *= 1 - Math.min(1, dt * 4.5);
      b.m.rotation.z = Math.sin(t * 38) * b.wob;
      b.m.position.x += b.v.x * 0.15 * dt;
    }
    // the mess stays on the road; it only shrinks away once clear() is called
    if (clearAt !== null) {
      const fade = Math.max(0.001, 1 - (t - clearAt) / 0.4);
      parts.forEach((p) => { p.m.scale.multiplyScalar(fade / (p.f || 1)); p.f = fade; });
      b.m.scale.setScalar(1.05 * fade);
      if (fade <= 0.001) {
        parts.forEach((p) => scene.remove(p.m));
        scene.remove(b.m);
        return false;
      }
    }
    return true;
  };
  let clearAt = null;
  update.clear = () => { if (clearAt === null) clearAt = t; };
  return update;
}

function makeAlleyVehicle(isCar, dir) {
  const g = new THREE.Group();
  const R = Math.random;
  const pickC = (a) => a[Math.floor(R() * a.length)];
  const add = (geo, c, x, y, z, rot) => {
    const m = new THREE.Mesh(geo, vmat(c));
    m.position.set(x, y, z);
    if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    g.add(m);
    return m;
  };
  const wheel = (x) => add(new THREE.CylinderGeometry(0.27, 0.27, 0.12, 14), 0x15171a, x, 0.27, 0, [Math.PI / 2, 0, 0]);
  const rider = (x, top, hat) => {
    add(new THREE.BoxGeometry(0.34, 0.5, 0.36), 0x2b2f36, x + 0.08, 0.82, 0); // legs / lap
    add(new THREE.CylinderGeometry(0.17, 0.2, 0.55, 8), top, x - 0.02, 1.15, 0);
    add(new THREE.SphereGeometry(0.15, 10, 8), 0xf1c6a0, x, 1.55, 0);
    if (hat) add(new THREE.ConeGeometry(0.36, 0.22, 14), 0xe9d8a6, x, 1.7, 0);
    else add(new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), pickC([0xc8302a, 0x2f6fb0, 0xf1efe9, 0xe0b354, 0x2e7d5b, 0x1f2937]), x, 1.58, 0);
  };
  const bodyC = pickC([0xc8302a, 0x2f6fb0, 0x1f2937, 0xe5e7eb, 0x0f766e, 0xd6b25a, 0x9ca3af]);
  const shirt = () => pickC([0x2f6fb0, 0xf1efe9, 0xd96b8a, 0x5f9f95, 0xe0b354, 0x6a4c93, 0x2b2f36, 0xc8302a]);
  if (isCar) {
    // xe ba gác: motorbike front + a flat bed on two wheels, loaded with goods
    wheel(0.95);
    add(new THREE.BoxGeometry(0.75, 0.35, 0.34), bodyC, 0.75, 0.5, 0);
    add(new THREE.BoxGeometry(0.12, 0.55, 0.36), bodyC, 1.08, 0.72, 0);
    rider(0.55, shirt(), R() < 0.5);
    add(new THREE.BoxGeometry(1.5, 0.12, 1.15), 0x6b4f35, -0.55, 0.55, 0);
    [-0.5, 0.5].forEach((z) => add(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 12), 0x15171a, -0.55, 0.25, z, [Math.PI / 2, 0, 0]));
    const load = R();
    if (load < 0.33) {
      for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.45, 0.32, 0.45), 0xf4f4f0, -0.9 + (i % 3) * 0.48, 0.78 + Math.floor(i / 3) * 0.34, (i % 2) * 0.25 - 0.12);
    } else if (load < 0.66) {
      for (let i = 0; i < 6; i++) {
        add(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 8), 0x9a5b3b, -1.05 + (i % 3) * 0.48, 0.77, (Math.floor(i / 3) - 0.5) * 0.5);
        add(new THREE.SphereGeometry(0.28, 8, 6), pickC([0xe0559a, 0xf0c24b, 0x3f7f44, 0xf6c1cf]), -1.05 + (i % 3) * 0.48, 1.08, (Math.floor(i / 3) - 0.5) * 0.5);
      }
    } else {
      add(new THREE.BoxGeometry(1.35, 0.7, 1.0), 0x5d8f6a, -0.55, 0.96, 0);
      add(new THREE.BoxGeometry(1.0, 0.35, 0.8), 0xd6b25a, -0.55, 1.48, 0);
    }
    add(new THREE.SphereGeometry(0.1, 8, 6), 0xfff5c2, 1.16, 0.95, 0).material = new THREE.MeshBasicMaterial({ color: 0xfff5c2 });
  } else {
    // a scooter / Honda Cub
    wheel(0.5);
    wheel(-0.5);
    add(new THREE.BoxGeometry(1.0, 0.3, 0.32), bodyC, 0, 0.48, 0);
    add(new THREE.BoxGeometry(0.12, 0.62, 0.38), bodyC, 0.5, 0.72, 0);
    add(new THREE.BoxGeometry(0.06, 0.06, 0.62), 0x3a3f44, 0.48, 1.06, 0);
    add(new THREE.BoxGeometry(0.62, 0.1, 0.3), 0x1f2937, -0.15, 0.68, 0);
    add(new THREE.SphereGeometry(0.09, 8, 6), 0xfff5c2, 0.58, 0.98, 0).material = new THREE.MeshBasicMaterial({ color: 0xfff5c2 });
    rider(-0.08, shirt(), R() < 0.3);
    const extra = R();
    if (extra < 0.35) rider(-0.48, shirt(), R() < 0.3); // a passenger
    else if (extra < 0.6) add(new THREE.BoxGeometry(0.5, 0.45, 0.5), pickC([0xe0b354, 0xc8302a, 0x2e7d5b, 0xf4f4f0]), -0.6, 0.98, 0); // a delivery box
    else if (extra < 0.75) {
      add(new THREE.CylinderGeometry(0.3, 0.2, 0.3, 10), 0x9a5b3b, -0.62, 0.82, 0); // a basket of flowers
      add(new THREE.SphereGeometry(0.32, 8, 6), pickC([0xe0559a, 0xf0c24b, 0xf6c1cf]), -0.62, 1.08, 0);
    }
  }
  if (dir < 0) g.rotation.y = Math.PI;
  shadowize(g, true, false);
  return g;
}


// Saigon street haze: exhaust puffs from every passing bike and slow banks of
// smog drifting along the street. Soft see-through sprites (the contact-shading
// pass skips them), so they never darken anything.
function runCrossStreet3D(stage, ctx) {
  const DURATION = ctx.duration || 30;
  const L = pickLang(ctx, {
    en: {
      title: 'Rush Hour<br />Crossing',
      subtitle: 'Rush hour between old Saigon apartment blocks! Walk steadily across waves of motorbikes and cargo tricycles to reach GEM Center. Traffic builds as rush hour kicks in!',
      legend: `
      <div><strong>TAP / ↑</strong>Hop Forward<br />One Lane</div>
      <div><strong>← / →</strong>Sidestep<br />Traffic</div>
      <div><strong>🚦</strong>Traffic gets<br />busier &amp; faster</div>
    `,
      start: 'Cross District 1 →',
      hop: 'HOP ↑',
      go: 'CROSS TO GEM CENTER!',
      beep: 'BEEP BEEP! Back to the start 🔙',
      busier: 'Rush hour is building! 🛵',
      peak: 'Peak rush hour! 🚦',
      summary: (n) => (n ? `Saigon traffic pro! You crossed the boulevard ${n} time${n === 1 ? '' : 's'}!` : 'The traffic won this time! No crossings yet.')
    },
    vi: {
      title: 'Qua Đường<br />Giờ Cao Điểm',
      subtitle: 'Giờ cao điểm giữa những chung cư cũ Sài Gòn! Bước đều qua dòng xe máy và xe ba gác để đến GEM Center. Xe càng lúc càng đông khi vào giờ cao điểm!',
      legend: `
      <div><strong>CHẠM / ↑</strong>Tiến lên<br />một làn</div>
      <div><strong>← / →</strong>Né<br />xe cộ</div>
      <div><strong>🚦</strong>Xe càng lúc<br />càng đông &amp; nhanh</div>
    `,
      start: 'Băng qua Quận 1 →',
      hop: 'TIẾN ↑',
      go: 'ĐẾN GEM CENTER NÀO!',
      beep: 'BÍP BÍP! Quay lại vạch xuất phát 🔙',
      busier: 'Xe bắt đầu đông rồi! 🛵',
      peak: 'Cao điểm rồi! 🚦',
      summary: (n) => (n ? `Cao thủ qua đường Sài Gòn! Bạn đã băng qua ${n} lần!` : 'Lần này xe cộ thắng rồi! Bạn chưa băng qua được lần nào.')
    }
  });

  const shell = createFullScreen3D(stage, ctx, {
    badge: 'District 1 · Saigon',
    title: L.title,
    subtitle: L.subtitle,
    legendHtml: L.legend,
    startBtnLabel: L.start,
    statEmoji: '🏁',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl" id="cs-left" aria-label="${ctx.lang === 'vi' ? 'Sang trái' : 'Left'}" style="font-size:26px;">⬅️</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="cs-up" aria-label="${L.hop}" style="font-size:26px;">⬆️</button>
      <button type="button" class="fs3d-ctrl" id="cs-right" aria-label="${ctx.lang === 'vi' ? 'Sang phải' : 'Right'}" style="font-size:26px;">➡️</button>
    `,
    bgHex: 0xe9e4da,
    fogDensity: 0.0165, // light haze: ~0.014 after the storybook pass (was 0.032)
    baseFov: 56,
    minAspect: 1.12
  });

  const { scene, camera, renderer, root } = shell;
  scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x6b6156, 1.05));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.35);
  sun.position.set(-10, 22, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
  scene.add(sun);
  scene.add(sun.target);


  const ROW_SIZE = 2.2;
  const ROAD_ROWS = [1, 2, 3, 5, 6, 7];

  // Old Saigon apartment blocks on three sides, wires, parked bikes, the flower gate
  const district = buildAlleyBackdrop(scene, ROW_SIZE, ROAD_ROWS);

  // The finish: a red 囍 banner and two lanterns hang in the flower arch.
  const ARCH_Z = -8 * ROW_SIZE + ROW_SIZE / 2 - 0.25;
  {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#b3141e';
    g.beginPath();
    g.moveTo(128, 6); g.lineTo(250, 128); g.lineTo(128, 250); g.lineTo(6, 128); g.closePath();
    g.fill();
    g.strokeStyle = '#f2c55c';
    g.lineWidth = 8;
    g.stroke();
    g.fillStyle = '#f7cf61';
    g.font = 'bold 150px "Noto Sans CJK SC", "PingFang SC", "Hiragino Sans", "Microsoft YaHei", "WenQuanYi Zen Hei", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('囍', 128, 138);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
    banner.position.set(0, 3.75, ARCH_Z + 0.05);
    scene.add(banner);
  }
  const lanterns = [-1.55, 1.55].map((x) => {
    const L = new THREE.Group();
    const red = new THREE.MeshStandardMaterial({ color: 0xd0202a, emissive: 0xc0262d, emissiveIntensity: 0.45, roughness: 0.5 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe0b354, roughness: 0.4, metalness: 0.3 });
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 4), gold);
    cord.position.y = -0.25;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), red);
    body.scale.y = 0.82;
    body.position.y = -0.78;
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), gold);
    capT.position.y = -0.5;
    const capB = capT.clone();
    capB.position.y = -1.06;
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 8), red);
    tassel.rotation.x = Math.PI;
    tassel.position.y = -1.27;
    L.add(cord, body, capT, capB, tassel);
    L.position.set(x, 4.15, ARCH_Z);
    scene.add(L);
    return L;
  });


  // The street: worn asphalt lanes and concrete curbs (the far curb is GEM Center's)
  for (let r = -1; r <= 8; r++) {
    const z = -r * ROW_SIZE;
    const isRoad = ROAD_ROWS.includes(r);
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(ALLEY.WALL_X * 2, 0.3, ROW_SIZE - 0.04),
      new THREE.MeshStandardMaterial({ color: isRoad ? 0x5b5f60 : 0xbfb6a6, roughness: 0.9 })
    );
    strip.position.set(0, -0.15, z);
    strip.receiveShadow = true;
    scene.add(strip);
    if (isRoad) {
      for (let x = -11; x <= 11; x += 2.6) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.1), new THREE.MeshBasicMaterial({ color: 0xcfc9bb }));
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.02, z + ROW_SIZE / 2);
        scene.add(dash);
      }
    } else {
      for (let x = -12; x <= 12; x += 1.2) {
        const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.03, ROW_SIZE - 0.1), new THREE.MeshBasicMaterial({ color: 0xa39a8a }));
        seam.rotation.x = -Math.PI / 2;
        seam.position.set(x, 0.005, z);
        scene.add(seam);
      }
    }
  }

  // Wedding guest in a forest-green suit
  const guest = makePerson({ who: 'guest', outfit: 'suit', hairStyle: 'short', top: 0x0a3d1f, bottom: 0x0a2a16, accent: 0xe0b354 });
  const dizzyStars = makeDizzyStars(0.4);
  scene.add(dizzyStars);
  // Traffic lights along the left kerb: green → yellow → red as rush hour builds
  const lampOn = [0x22c55e, 0xfacc15, 0xef4444];
  const lampMats = lampOn.map((c) => new THREE.MeshStandardMaterial({ color: 0x3a3a3a, emissive: c, emissiveIntensity: 0.05, roughness: 0.4 }));
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2f3542, roughness: 0.6 });
  [0, 4, 8].forEach((r) => {
    const tl = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 8), poleMat);
    pole.position.y = 1.3;
    tl.add(pole);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.34), poleMat);
    box.position.y = 2.9;
    tl.add(box);
    [2, 1, 0].forEach((li, k) => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), lampMats[li]);
      lamp.position.set(0, 3.25 - k * 0.34, 0.18);
      tl.add(lamp);
    });
    tl.position.set(-4.7, 0, -r * ROW_SIZE + 0.6);
    scene.add(tl);
  });
  function setTrafficLight(level, now) {
    lampMats.forEach((m, i) => {
      m.color.setHex(i === level ? lampOn[i] : 0x3a3a3a);
      // the red light blinks at peak rush hour
      const blink = level === 2 && i === 2 ? (Math.floor(now / 280) % 2 ? 1 : 0.35) : 1;
      m.emissiveIntensity = i === level ? 1.4 * blink : 0.05;
    });
  }
  setTrafficLight(0, 0);
  // The guest carries a mâm quả of trầu cau in front with both hands ("bê mâm quả"),
  // held at chest height by its back edge so the areca tower shows above their head.
  const TRAY_STYLE = new URLSearchParams(window.location.search).get('tray') || 'trau';
  let tray = null;
  function holdTray() {
    tray = makeMamQua(TRAY_STYLE);
    tray.position.set(0, 0.92, 0.8);
    shadowize(tray, true, false);
    guest.add(tray);
    (guest.userData.arms || []).forEach((arm) => {
      arm.rotation.x = -1.42;
      arm.rotation.z = arm.userData.side * 0.1;
    });
  }
  holdTray();
  const spills = []; // dropped trays tumbling or lying on the road
  const MAX_SPILLS = 6;
  guest.rotation.y = Math.PI; // walk away from the camera, toward GEM Center
  guest.scale.setScalar(1.05);
  shadowize(guest, true, false);
  scene.add(guest);

  // Saigon traffic: motorbikes, and xe ba gác in the busy lanes (makeAlleyVehicle)
  const vehicles = [];
  const LANE_END = ALLEY.WALL_X + 5.5; // vehicles come and go through the passages
  const makeVehicle = makeAlleyVehicle;

  // Progressive difficulty: every lane starts calm and slow; as the guest gets further
  // (furthest row this pass + each crossing) traffic speeds up and extra bikes/cars join
  // from off-screen. Not tied to the clock: getting hit never makes it harder
  // (owner: "even when I die, the game got harder … it should remain the same").
  ROAD_ROWS.forEach((row, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    const speed = 3.8 + (idx % 3) * 1.15;
    const isCarLane = row === 2 || row === 6;
    const base = isCarLane ? 1 : 2;
    const max = isCarLane ? 3 : 5;
    for (let i = 0; i < max; i++) {
      const m = makeVehicle(isCarLane, dir);
      const on = i < base;
      const x = on ? -13 + (i * 26) / base + Math.random() * 2.5 : 30;
      m.position.set(x, 0, -row * ROW_SIZE);
      m.visible = on;
      scene.add(m);
      vehicles.push({ mesh: m, row, dir, speed, halfW: isCarLane ? 1.25 : 0.72, on, rank: i, base, max });
    }
  });
  let difficulty = 0; // 0 = calm start, 1 = peak rush hour
  const DIFF_PER_CROSSING = 0.3; // peak rush hour after ~3⅓ crossings
  let shownBusier = false;
  let shownPeak = false;
  function updateTraffic() {
    vehicles.forEach((v) => {
      if (v.on) return;
      const want = v.base + Math.floor(difficulty * (v.max - v.base) + 0.15);
      if (v.rank >= want) return;
      // enter from the edge the lane flows from, only when there is a gap there (wrap-aware)
      const entry = v.dir > 0 ? -LANE_END : LANE_END;
      const gap = v.halfW * 2 + 2.2;
      const span = LANE_END * 2;
      const clear = vehicles.every((o) => {
        if (!o.on || o.row !== v.row) return true;
        const d = Math.abs(o.mesh.position.x - entry);
        return Math.min(d, span - d) > gap;
      });
      if (!clear) return;
      v.on = true;
      v.mesh.visible = true;
      v.mesh.position.x = entry;
    });
  }


  const particles = createParticlePool(scene);
  scene.userData.mobileAO = true; // contact shading on phones too (owner: "we're missing some rendering stuff … shadow?")
  let grainSoft = false;
  scene.userData.cozyFog = 0xe9e4da; // a light warm haze instead of the usual storybook mint

  let phase = 'ready';
  let row = 0;
  let col = 0;
  const CELEBRATE_SEC = 0.75; // jumping for joy on the carpet, then back to the curb
  let celebrateT = 0;
  let zoomAcc = 0;
  let knockT = 0; // spinning after a bump, before reappearing at the curb
  let dizzyT = 0;
  let maxRowThisPass = 0;
  let score = 0;
  let crossings = 0;
  let hopT = 0;
  let stepCd = 0;
  let invuln = 0;
  let shake = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function stepMove(dRow, dCol) {
    // dazed after a hit: no moving until the stars stop (playtests, Dec 21: mashing forward
    // scored as well as careful play, because a hit cost almost no time)
    if (phase !== 'playing' || celebrateT > 0 || knockT > 0 || dizzyT > 0) return;
    if (dRow > 0 && stepCd > 0) return; // prevents same-frame multi-input tunneling over a traffic lane
    const nextRow = Math.max(0, Math.min(8, row + dRow));
    const nextCol = Math.max(-2, Math.min(2, col + dCol));
    if (nextRow === row && nextCol === col) return;
    row = nextRow;
    col = nextCol;
    hopT = 1;
    if (dRow > 0) stepCd = 0.075;
    shell.fx.sound.step();

    if (row > maxRowThisPass) {
      maxRowThisPass = row;
      score += 35;
    }

    if (row >= 8) {
      // made it: confetti over GEM Center, a happy jump, then back to the curb
      crossings++;
      score += 200;
      shell.fx.sound.cheer();
      shell.fx.sound.chime(2);
      shell.fx.sound.pop();
      // confetti pops from the top of the flower arch
      [-2.55, 0, 2.55].forEach((x) => {
        const at = new THREE.Vector3(x, x === 0 ? 4.4 : 3.5, ARCH_Z);
        [0xf5d27a, 0xf472b6, 0xef4444, 0x4ade80, 0xffffff].forEach((c) => particles.burst(at, c, 8));
      });
      celebrateT = CELEBRATE_SEC;
    }
  }

  // ---- Gesture hints during the 3-2-1 (owner picked mock A) ----
  // 3 = swipe up to hop forward (owner: "more intuitive than clicking"; a tap still works too),
  // 2 = swipe left, 1 = swipe right. Wordless: a finger shows the
  // move on screen and a dotted ring on the street shows where the guest would go.
  const hint = document.createElement('div');
  hint.className = 'cs-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = '<div class="cs-hint-trail"></div><div class="cs-hint-finger">👆</div>';
  root.appendChild(hint);
  root.classList.add('has-cs-hint'); // lifts the 3-2-1 so the ring on the street shows
  const ringTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(255,244,214,0.95)';
    g.fillStyle = 'rgba(255,244,214,0.18)';
    g.lineWidth = 9;
    g.setLineDash([16, 12]);
    g.beginPath();
    g.arc(64, 64, 52, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    return new THREE.CanvasTexture(c);
  })();
  const hintRing = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false })
  );
  hintRing.userData.cozyDone = true;
  hintRing.rotation.x = -Math.PI / 2;
  hintRing.visible = false;
  scene.add(hintRing);
  // (the 'forward' ring sits a bit further than one row so it shows above the guest's tray)
  const HINT_SPOT = { 3: [0, -ROW_SIZE * 2.1], 2: [-1.8, 0], 1: [1.8, 0] };
  function showHint(n) {
    hint.className = 'cs-hint' + (n === 3 ? ' is-up' : n === 2 ? ' is-left' : n === 1 ? ' is-right' : '');
    const spot = HINT_SPOT[n];
    hintRing.visible = !!spot;
    if (spot) hintRing.position.set(spot[0], 0.04, spot[1]);
    if (!n) {
      root.classList.remove('has-cs-hint');
      hint.remove();
      scene.remove(hintRing);
      ringTex.dispose();
    }
  }

  shell.onStart(
    () => {
      phase = 'playing';
      startTime = performance.now();
      shell.fx.loop('traffic', 1);
    },
    { stepMs: 1150, onCount: showHint }
  );

  root.querySelector('#cs-up').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(1, 0); });
  root.querySelector('#cs-left').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, -1); });
  root.querySelector('#cs-right').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, 1); });

  let swipeStart = null;
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing' || swipeStart) return;
    swipeStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { renderer.domElement.setPointerCapture(e.pointerId); } catch (_) {}
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!swipeStart || e.pointerId !== swipeStart.id) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (phase !== 'playing') return;
    if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) stepMove(0, dx > 0 ? 1 : -1);
    else if (dy > 26 && dy > Math.abs(dx)) return; // swipe down should not hop forward into traffic
    else stepMove(1, 0);
  });
  renderer.domElement.addEventListener('pointercancel', (e) => {
    if (swipeStart && e.pointerId === swipeStart.id) swipeStart = null;
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.code === 'Space') { e.preventDefault(); stepMove(1, 0); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); stepMove(0, -1); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); stepMove(0, 1); }
  };
  window.addEventListener('keydown', onKey);

  function hitBy(dir) {
    // Hit by any vehicle: honk, a puff of smoke and a spin, then back to the nearest
    // safe area (curb or middle island), dazed. Rows already walked this pass don't score again.
    shake = 0.3;
    knockT = 0.5;
    // the mâm quả flies out of their hands and everything spills on the road
    if (tray) {
      spills.push(dropMamQua(scene, tray, dir));
      // the mess stays on the road for the round; only past MAX_SPILLS does the
      // oldest one shrink away, so phones don't slow down
      const lying = spills.filter((sp) => !sp.clearing);
      if (lying.length > MAX_SPILLS) { lying[0].clearing = true; lying[0].clear(); }
      tray = null;
      (guest.userData.arms || []).forEach((arm) => {
        arm.rotation.x = -2.6; // hands up in shock
        arm.rotation.z = arm.userData.side * 0.7;
      });
    }
    shell.fx.sound.screech();
    shell.fx.sound.honk();
    setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.poof(); }, 150);
    particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xd6d3d1, 16);
    particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0x9ca3af, 10);
  }
  if (new URLSearchParams(window.location.search).get('debug') === '1') {
    window.__cross = {
      hit: (dir = 1) => { if (knockT <= 0) hitBy(dir); },
      arrive: (c = 0) => { row = 7; col = c; stepMove(1, 0); },
      state: () => ({ difficulty, crossings, maxRowThisPass, visible: guest.visible, invuln, knockT, row, x: guest.position.x, y: guest.position.y, z: guest.position.z, spills: spills.length })
    };
  }

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());

    // Traffic always flows even behind Start Card!
    if (phase === 'playing') {
      // progress only goes up: crossings plus the furthest row reached this pass
      // (a hit sends the guest back but keeps maxRowThisPass), so dying keeps it as is
      const progress = crossings + (celebrateT > 0 ? 0 : maxRowThisPass / 8); // no double count while celebrating
      difficulty = Math.min(1, progress * DIFF_PER_CROSSING);
      // traffic getting busier: a few horns and the traffic lights change
      if (!shownBusier && difficulty >= 0.4) {
        shownBusier = true;
        shell.fx.sound.honk();
        setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.honk(); }, 260);
      }
      if (!shownPeak && difficulty >= 0.8) {
        shownPeak = true;
        [0, 220, 480, 700].forEach((ms) => setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.honk(); }, ms));
      }
      setTrafficLight(difficulty < 0.4 ? 0 : difficulty < 0.8 ? 1 : 2, performance.now());
    }
    updateTraffic();
    const pace = 0.62 + 0.88 * difficulty; // 0.62x at the start → 1.5x at peak
    zoomAcc -= dt;
    vehicles.forEach((v) => {
      if (!v.on) return;
      const before = v.mesh.position.x - guest.position.x;
      v.mesh.position.x += v.dir * v.speed * pace * dt;
      const after = v.mesh.position.x - guest.position.x;
      if (phase === 'playing' && zoomAcc <= 0 && Math.sign(before) !== Math.sign(after) && Math.abs(v.row - row) <= 1) {
        zoomAcc = 0.35;
        shell.fx.sound.zoom();
      }
      if (v.mesh.position.x > LANE_END) v.mesh.position.x = -LANE_END;
      if (v.mesh.position.x < -LANE_END) v.mesh.position.x = LANE_END;

      if (phase === 'playing' && invuln <= 0 && knockT <= 0 && celebrateT <= 0 && v.row === row && Math.abs(v.mesh.position.x - guest.position.x) < v.halfW + 0.36) {
        hitBy(v.dir);
      }
    });


    if (knockT > 0) {
      knockT -= dt;
      guest.rotation.y += dt * 26;
      if (knockT <= 0) {
        particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xd6d3d1, 10);
        // back to the nearest safe area behind them (owner, Dec 21): hit in the first three
        // lanes → the starting curb; in the far three lanes → the middle island (row 4)
        row = row > 4 ? 4 : 0;
        hopT = 0;
        guest.position.set(col * 1.8, 0, -row * ROW_SIZE);
        guest.rotation.y = Math.PI; // face GEM Center again
        invuln = 1.0;
        holdTray(); // a fresh tray at the curb
        dizzyT = 1.3;
      }
    }
    if (stepCd > 0) stepCd = Math.max(0, stepCd - dt);
    if (celebrateT > 0) {
      celebrateT -= dt;
      guest.position.y = Math.abs(Math.sin(celebrateT * 12)) * 0.9;
      guest.rotation.y = Math.sin(celebrateT * 20) * 0.4; // turns to cheer at the camera
      if (celebrateT <= 0) {
        row = 0;
        maxRowThisPass = 0;
        hopT = 0;
        guest.position.set(col * 1.8, 0, 0);
        guest.rotation.y = Math.PI; // face GEM Center again
      }
    }
    lanterns.forEach((L, i) => { L.rotation.z = Math.sin(performance.now() / 700 + i * 1.7) * 0.06; });
    dizzyStars.visible = dizzyT > 0;
    if (dizzyT > 0) {
      dizzyT -= dt;
      dizzyStars.position.set(guest.position.x, 2.45, guest.position.z);
      dizzyStars.rotation.y += dt * 7;
    }
    if (hintRing.visible) {
      const k = 1 + Math.sin(performance.now() / 160) * 0.08;
      hintRing.scale.set(k, k, k);
    }
    guest.position.x += (col * 1.8 - guest.position.x) * Math.min(1, dt * 18);
    guest.position.z += (-row * ROW_SIZE - guest.position.z) * Math.min(1, dt * 18);
    if (celebrateT > 0) {
      // (the jump above sets y)
    } else if (hopT > 0) {
      hopT = Math.max(0, hopT - dt * 6);
      guest.position.y = Math.sin(hopT * Math.PI) * 0.8;
    } else {
      guest.position.y = 0;
    }
    // the tray tips a little with each hop and settles again
    if (tray) tray.rotation.x = -Math.sin(hopT * Math.PI) * 0.12;
    for (let i = spills.length - 1; i >= 0; i--) {
      if (!spills[i](dt, shell.fx.sound)) spills.splice(i, 1);
    }

    if (invuln > 0) {
      invuln -= dt;
      guest.visible = Math.floor(invuln * 16) % 2 === 0;
    } else {
      guest.visible = true;
    }

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, crossings, left);
      if (left <= 0) {
        phase = 'finished';
        guest.visible = true;
        dizzyStars.visible = false;
        shell.complete(score, L.summary(crossings));
        return;
      }
    }

    const camX = guest.position.x * 0.35 + (isPortrait() ? 0.4 : 1.2);
    camera.position.x += (camX - camera.position.x) * Math.min(1, dt * 6);
    camera.position.y = 7.8;
    camera.position.z += (guest.position.z + 7.6 - camera.position.z) * Math.min(1, dt * 6);
    if (shake > 0) {
      shake -= dt;
      camera.position.x += (Math.random() - 0.5) * 0.3;
    }
    camera.lookAt(guest.position.x * 0.25, 0.8, guest.position.z - 4.5);
    // Keep the sun's shadow box centred on the guest as they walk up the street
    sun.position.set(guest.position.x - 10, 22, guest.position.z + 12);
    sun.target.position.set(guest.position.x, 0, guest.position.z - 3);

    district.update(dt);
    if (!grainSoft) {
      // softer paper grain in this game (the haze plus full grain looked speckly on phones)
      const g = root.querySelector('.cozy-grain');
      if (g) {
        g.style.opacity = '0.18';
        grainSoft = true;
      }
    }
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

// ---------------------------------------------------------------------------
// Swing Into It settings: classic (night sky), ballroom, garden party, swing club.
// Every setting has a floor under the guests (the cozy look swaps the night sky
// for a pale one, which used to leave everyone floating).
// ---------------------------------------------------------------------------
function canvasTexture(size, draw, rx, ry) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function plankTexture(base, alt, rx, ry) {
  return canvasTexture(128, (g, n) => {
    const w = n / 8;
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? base : alt;
      g.fillRect(i * w, 0, w, n);
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.fillRect(i * w, 0, 1.5, n);
      g.fillRect(i * w, ((i * 37) % 8) * (n / 8), w, 1.5); // staggered plank ends
    }
  }, rx, ry);
}

function runwayMaterial(variant) {
  if (variant === 'backyard') {
    return new THREE.MeshStandardMaterial({ map: plankTexture('#e3c49a', '#d6b385', 4, 10), roughness: 0.7 });
  }
  if (variant === 'swing') {
    const checks = canvasTexture(64, (g, n) => {
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
        g.fillStyle = (x + y) % 2 ? '#151515' : '#f4efe4';
        g.fillRect((x * n) / 2, (y * n) / 2, n / 2, n / 2);
      }
    }, 3, 20);
    checks.magFilter = THREE.NearestFilter;
    return [0, 1, 2, 3, 4, 5].map((i) =>
      i === 2 ? new THREE.MeshStandardMaterial({ map: checks, roughness: 0.3 }) : new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.4 })
    );
  }
  if (variant === 'garden') {
    return new THREE.MeshStandardMaterial({ map: plankTexture('#d8b585', '#cfa974', 4, 10), roughness: 0.75 });
  }
  return new THREE.MeshStandardMaterial({ color: 0x14301f, metalness: 0.5, roughness: 0.22 });
}

// Swing Into It's backyard party at dusk (owner, Dec 21: "a party in my backyard", then
// "add more objects and render shadow so it looks like a proper backyard … set this
// during dusk"). Modelled on Minh's yard (the HomelessWilliams app): lawn, patio, raised
// beds, wooden fences, a shed, a palm, hedges. Static parts are batched one mesh per
// colour; the fire pit, lanterns and bulbs animate in update(t).
function buildBackyardParty(scene) {
  const B = makeBatcher();
  const group = new THREE.Group();
  scene.add(group);
  let seed = 7171;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const flat = (w, d, x, z, color, y = -0.012) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  // ground: lawn, a concrete patio under the dance floor, the dirt garden at the back left
  flat(90, 110, 0, -14, 0x7aa860, -0.03);
  flat(14, 16, 0, 0, 0xd4cdc0, -0.02);
  flat(9, 13, -8.4, -22, 0x8a6a4a);
  // stepping stones across the lawn to the shed and the fire pit
  [[6.4, -10], [7.2, -12], [7.6, -14.5], [8.4, -20], [8.8, -22.5], [9, -25]].forEach(([x, z]) => B.cyl(0.42, 0.42, 0.05, 10, x, 0.0, z, 0xbdb6a8));

  // raised beds with veggies (tomato cages, lettuce, a sunflower row)
  [[-10, -18], [-7, -18], [-10, -24], [-7, -24]].forEach(([x, z], i) => {
    B.box(2.3, 0.45, 1.4, x, 0.22, z, 0xa8744a);
    B.box(2.1, 0.06, 1.2, x, 0.44, z, 0x5c4330);
    for (let k = 0; k < 3; k++) {
      const px = x - 0.65 + k * 0.65;
      if (i % 2 === 0) {
        B.ball(0.3, px, 0.7, z, 0x4f9d4a);
        B.ball(0.07, px + 0.15, 0.78, z + 0.2, 0xe2483c);
        B.ball(0.07, px - 0.12, 0.62, z + 0.22, 0xe2483c);
        B.cyl(0.2, 0.14, 0.8, 6, px, 0.85, z, 0x9ca3af);
      } else {
        B.ball(0.26, px, 0.58, z, pick([0x8fce6a, 0x6fb35a]), { sy: 0.6 });
      }
    }
  });
  for (let x = -11.5; x <= -5.5; x += 1.0) {
    B.cyl(0.03, 0.03, 2.2, 5, x, 1.1, -27.5, 0x4d7c3a);
    B.cyl(0.26, 0.26, 0.06, 12, x, 2.22, -27.4, 0xf4c430, { rx: 1.2 });
    B.ball(0.13, x, 2.24, -27.33, 0x6b3e1f, { sz: 0.5 });
  }
  // garden bits: a gnome, a wheelbarrow, a watering can, a birdbath
  B.cone(0.14, 0.42, 8, -5.6, 0.62, -20.6, 0xd9363e);
  B.cyl(0.13, 0.17, 0.34, 8, -5.6, 0.2, -20.6, 0x2f6fb0);
  B.ball(0.11, -5.6, 0.42, -20.5, 0xf6c596);
  B.cone(0.12, 0.2, 8, -5.6, 0.3, -20.45, 0xf2f2ee);
  B.box(1.0, 0.35, 0.7, -5.4, 0.55, -26, 0x3f7f6a, { rz: 0.1 });
  B.cyl(0.18, 0.18, 0.08, 10, -4.9, 0.18, -26, 0x1f2937, { rz: Math.PI / 2 });
  B.box(1.2, 0.05, 0.05, -6.0, 0.45, -25.75, 0x6b4a2f, { rz: 0.25 });
  B.box(1.2, 0.05, 0.05, -6.0, 0.45, -26.25, 0x6b4a2f, { rz: 0.25 });
  B.cyl(0.14, 0.16, 0.3, 10, -8.6, 0.15, -20.8, 0x6aa3c8);
  B.cyl(0.03, 0.03, 0.4, 5, -8.4, 0.28, -20.8, 0x6aa3c8, { rz: -0.9 });
  B.cyl(0.12, 0.18, 0.9, 10, 10.6, 0.45, -12.5, 0xcfc6b6);
  B.cyl(0.55, 0.3, 0.16, 14, 10.6, 0.95, -12.5, 0xcfc6b6);
  B.cyl(0.46, 0.46, 0.02, 14, 10.6, 1.03, -12.5, 0x7fb7d4);

  // wooden fences: back and both sides, boards with a top rail, flowers along their feet
  const fence = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const n = Math.round(len / 0.5);
    const ang = Math.atan2(z2 - z1, x2 - x1);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      B.box(0.46, 2.0, 0.08, x1 + (x2 - x1) * t, 1.0, z1 + (z2 - z1) * t, i % 2 ? 0xb98b5e : 0xa77a4f, { ry: -ang });
    }
    B.box(len, 0.12, 0.14, (x1 + x2) / 2, 2.0, (z1 + z2) / 2, 0x8c6340, { ry: -ang });
    B.box(len, 0.1, 0.1, (x1 + x2) / 2, 0.5, (z1 + z2) / 2, 0x8c6340, { ry: -ang });
  };
  fence(-13, -34, 13, -34);
  fence(-13, -34, -13, 8);
  fence(13, -34, 13, 8);
  for (let z = -8; z >= -33; z -= 0.9) {
    if (z > -16 && z < -10) continue; // the bench sits here
    B.ball(0.32, 12.4, 0.28, z, 0x4f8f46);
    if (rnd() < 0.7) B.ball(0.1, 12.2, 0.55, z + (rnd() - 0.5) * 0.4, pick([0xf472b6, 0xfde047, 0xffffff, 0xa78bfa, 0xfb923c]));
  }
  // party bunting along both side fences
  const flags = [0xf472b6, 0xfacc15, 0x38bdf8, 0xf87171, 0xa78bfa, 0x34d399];
  [-12.85, 12.85].forEach((x) => {
    for (let z = 6, i = 0; z > -33; z -= 0.75, i++) B.cone(0.2, 0.42, 3, x, 1.75, z, flags[i % flags.length], { rx: Math.PI, sx: 0.25 });
  });
  // neighbours' houses peeking over the fences, with warm windows
  [[-9, -44, 7], [6, -46, 8], [21, -30, 7], [-21, -22, 7]].forEach(([x, z, r]) => {
    B.cone(r, 3.2, 4, x, 4.0, z, 0x4b4f58, { ry: Math.PI / 4 });
    B.box(r * 1.3, 2.8, r * 1.3, x, 1.4, z, 0xd9ccb6);
    const fx = x > 12 ? x - r * 0.66 : x < -12 ? x + r * 0.66 : x;
    const fz = Math.abs(x) > 12 ? z : z + r * 0.66;
    [-1.5, 1.5].forEach((d) => B.box(Math.abs(x) > 12 ? 0.05 : 1.0, 0.8, Math.abs(x) > 12 ? 1.0 : 0.05, Math.abs(x) > 12 ? fx : fx + d, 2.1, Math.abs(x) > 12 ? fz + d : fz, 0xffd58a, { emissive: 0xffb54d, ei: 1 }));
  });

  // the shed in the back corner, light on inside
  B.box(4.2, 2.6, 3.6, 9, 1.3, -28, 0xa9bfd0);
  B.box(1.2, 1.9, 0.08, 8.4, 0.95, -26.18, 0xf4f0e8);
  B.box(0.9, 0.7, 0.06, 10, 1.6, -26.17, 0xffd58a, { emissive: 0xffb54d, ei: 1 });
  B.cone(3.3, 1.3, 4, 9, 3.25, -28, 0x4c5259, { ry: Math.PI / 4, sz: 0.85 });

  // hedge along the left fence, two big trees at the back, the palm by the house
  for (let z = -32; z <= -10; z += 1.6) B.ball(0.95, -12.2, 0.8, z, 0x3d7d42, { sx: 0.8 });
  const fairy = [];
  [[-6, -37, 2.6], [3, -39, 3.1]].forEach(([x, z, sz]) => {
    const t = makeFluffyTree(sz, 0x3f8a4b);
    t.position.set(x, 0, z);
    group.add(t);
    for (let i = 0; i < 26; i++) fairy.push([x + (rnd() - 0.5) * sz * 2.2, sz * 1.6 + rnd() * sz * 1.4, z + sz * 0.6 + rnd() * 0.6]);
  });
  const palm = makePalm(6.5);
  palm.position.set(11, 0, -3);
  group.add(palm);

  // patio set by the palm: round table, umbrella, chairs
  B.cyl(0.75, 0.75, 0.06, 18, 8.6, 0.95, -6.5, 0xf4f0e8);
  B.cyl(0.05, 0.05, 0.95, 6, 8.6, 0.48, -6.5, 0x374151);
  B.cyl(0.05, 0.05, 2.6, 6, 8.6, 1.3, -6.5, 0x374151);
  B.cone(1.7, 0.6, 8, 8.6, 2.6, -6.5, 0xd9363e);
  B.cone(1.72, 0.58, 8, 8.6, 2.59, -6.5, 0xf4f0e8, { ry: Math.PI / 8 });
  [[7.5, -6.5], [9.7, -6.5], [8.6, -5.4], [8.6, -7.6]].forEach(([x, z]) => {
    B.box(0.55, 0.06, 0.55, x, 0.5, z, 0x2f6fb0);
    B.box(0.55, 0.55, 0.06, x + (x - 8.6) * 0.5, 0.78, z + (z + 6.5) * 0.5, 0x2f6fb0, { ry: Math.atan2(x - 8.6, z + 6.5) });
    [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([dx, dz]) => B.box(0.04, 0.5, 0.04, x + dx, 0.25, z + dz, 0x1e3a8a));
  });
  B.cyl(0.05, 0.05, 0.22, 8, 8.4, 1.09, -6.3, 0xfb923c);
  B.cyl(0.05, 0.05, 0.22, 8, 8.9, 1.09, -6.7, 0xf472b6);

  // the grill by the snack table, coals glowing
  B.ball(0.5, -8.2, 1.05, -12, 0x1f2937, { sy: 0.7 });
  B.cyl(0.47, 0.47, 0.05, 14, -8.2, 1.1, -12, 0xff7a2f, { emissive: 0xff5a1f, ei: 1.2 });
  [[-0.3, -0.25], [0.3, -0.25], [0, 0.35]].forEach(([dx, dz]) => B.cyl(0.03, 0.03, 0.8, 5, -8.2 + dx, 0.4, -12 + dz, 0x111827));
  B.box(0.5, 0.04, 0.2, -8.2, 1.14, -11.85, 0x9ca3af);
  // picnic blanket with a basket
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) B.box(0.55, 0.02, 0.55, -9.3 + i * 0.55, 0.01, -2.4 + k * 0.55, (i + k) % 2 ? 0xf4f0e8 : 0xd9363e);
  B.box(0.6, 0.38, 0.42, -8.6, 0.2, -1.7, 0xb07a3e);
  B.box(0.05, 0.3, 0.42, -8.6, 0.5, -1.7, 0x8a5a2b, { rz: 0 });
  // gift table
  B.box(2.0, 0.85, 1.0, -9.5, 0.42, -8.4, 0xf4f0e8);
  [[-0.6, 0x60a5fa, 0.45], [0, 0xf472b6, 0.6], [0.55, 0xfacc15, 0.4]].forEach(([dx, c, h]) => {
    B.box(0.45, h, 0.45, -9.5 + dx, 0.85 + h / 2, -8.4, c);
    B.box(0.47, 0.06, 0.08, -9.5 + dx, 0.85 + h, -8.4, 0xffffff);
  });
  // snack table with a cake and drinks, a cooler, the speakers
  B.box(3.2, 0.9, 1.3, -9.5, 0.45, -5, 0xfdf6ee);
  B.cyl(0.4, 0.4, 0.35, 16, -10.2, 1.08, -5, 0xfbcfe8);
  B.cyl(0.28, 0.28, 0.25, 16, -10.2, 1.38, -5, 0xfdf6ee);
  [0.2, 0.55, 0.9, 1.25].forEach((dx, i) => B.cyl(0.09, 0.08, 0.3, 10, -9.5 + dx, 1.05, -4.85, [0xfb923c, 0xf472b6, 0x60a5fa, 0xfacc15][i]));
  B.box(1.0, 0.7, 0.7, 9.2, 0.35, -9.6, 0x2563eb);
  B.box(1.04, 0.14, 0.74, 9.2, 0.75, -9.6, 0xf4f0e8);
  [-8.6, 8.6].forEach((x) => {
    B.box(1.2, 2.2, 1.0, x, 1.1, -30, 0x1f2937);
    [0.6, 1.5].forEach((y) => B.cyl(0.34, 0.34, 0.06, 18, x, y, -29.48, 0x4b5563, { rx: Math.PI / 2 }));
  });
  // a wooden bench by the right fence
  B.box(2.4, 0.08, 0.6, 11.9, 0.55, -13, 0x8c6340, { ry: Math.PI / 2 });
  B.box(2.4, 0.5, 0.08, 12.25, 0.85, -13, 0x8c6340, { ry: Math.PI / 2 });
  [-1, 1].forEach((d) => B.box(0.5, 0.55, 0.08, 11.9, 0.27, -13 + d * 1.0, 0x6b4a2f, { ry: Math.PI / 2 }));

  // fire pit with two Adirondack chairs
  const FP = [8.2, -17.5];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    B.box(0.42, 0.34, 0.3, FP[0] + Math.cos(a) * 0.8, 0.17, FP[1] + Math.sin(a) * 0.8, i % 2 ? 0x8b8f96 : 0x9fa3a9, { ry: -a });
  }
  B.cyl(0.62, 0.62, 0.05, 14, FP[0], 0.1, FP[1], 0x3b2a22);
  [0, 1.1, 2.2].forEach((a) => B.cyl(0.08, 0.08, 0.9, 6, FP[0], 0.2, FP[1], 0x6b4423, { rz: Math.PI / 2, ry: a }));
  [[FP[0] - 1.7, FP[1] + 0.6, 1.9], [FP[0] + 0.2, FP[1] + 1.8, 3.0]].forEach(([x, z, ry]) => {
    B.box(0.75, 0.08, 0.7, x, 0.42, z, 0xe8dcc6, { ry, rx: -0.1 });
    B.box(0.75, 0.85, 0.08, x - Math.sin(ry) * 0.38, 0.8, z - Math.cos(ry) * 0.38, 0xe8dcc6, { ry, rx: 0.25 });
    [-1, 1].forEach((sd) => B.box(0.08, 0.06, 0.8, x + Math.cos(ry) * sd * 0.42, 0.62, z - Math.sin(ry) * sd * 0.42, 0xe8dcc6, { ry }));
  });

  // string lights zig-zagging between posts over the dance floor
  for (let z = 4; z >= -28; z -= 8) [-7.2, 7.2].forEach((x) => B.cyl(0.08, 0.1, 5.2, 8, x, 2.6, z, 0x6b4a2f));
  for (let z = 4; z > -28; z -= 8) {
    group.add(makeStringLights([-7.2, 5.1, z], [7.2, 5.1, z - 8], 18, 0.8));
    group.add(makeStringLights([7.2, 5.1, z], [-7.2, 5.1, z - 8], 18, 0.8));
  }
  // balloons tied along the back fence
  const balloonCols = [0xf472b6, 0xfacc15, 0x38bdf8, 0xf87171, 0xa78bfa, 0xfdf6ee];
  for (let x = -11, i = 0; x <= 11; x += 2.75, i++) {
    for (let k = 0; k < 3; k++) {
      const bx = x + (k - 1) * 0.35;
      B.ball(0.32, bx, 2.9 + (k % 2) * 0.35, -33.7, balloonCols[(i * 3 + k) % balloonCols.length], { sy: 1.18 });
      B.cyl(0.008, 0.008, 0.9, 3, (bx + x) / 2, 2.3, -33.7, 0xffffff);
    }
  }
  B.build(group, { cast: true });

  // glowing things (not batched so they can flicker): fairy lights in the trees,
  // paper lanterns on the light lines, the fire and its light
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
  const fairyGeo = new THREE.SphereGeometry(0.07, 6, 5);
  fairy.forEach(([x, y, z]) => {
    const b = new THREE.Mesh(fairyGeo, glowMat);
    b.position.set(x, y, z);
    group.add(b);
  });
  const lanterns = [];
  [[-7.2, -4], [7.2, -12], [-7.2, -20], [7.2, 4], [7.2, -28], [-7.2, -28]].forEach(([x, z], i) => {
    const L = makeLantern(0.28);
    L.position.set(x * 0.55, 4.25, z - 4);
    L.children[0].material = new THREE.MeshStandardMaterial({ color: [0xe64a3b, 0xf59e0b, 0xf472b6][i % 3], emissive: [0xc92a1e, 0xd97706, 0xdb2777][i % 3], emissiveIntensity: 0.9 });
    group.add(L);
    lanterns.push(L);
  });
  const flames = [];
  [[0, 0.75, 0xffb43c], [0.15, 0.55, 0xff7a1f], [-0.17, 0.5, 0xff8a2a], [0.02, 0.4, 0xffe08a]].forEach(([dx, h, c], i) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.22 - i * 0.03, h, 8), new THREE.MeshBasicMaterial({ color: c }));
    f.position.set(FP[0] + dx, 0.25 + h / 2, FP[1] + (i % 2 ? 0.1 : -0.08));
    f.userData.h = h;
    f.userData.noOutline = true;
    group.add(f);
    flames.push(f);
  });
  const fireLight = new THREE.PointLight(0xff8a3c, 6, 9, 1.6);
  fireLight.position.set(FP[0], 1.3, FP[1]);
  group.add(fireLight);
  // a moon and a few early stars
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false }));
  moon.position.set(-34, 66, -150);
  scene.add(moon);
  const starPos = [];
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const el = 0.45 + rnd() * 0.5;
    starPos.push(Math.cos(a) * Math.cos(el) * 180, Math.sin(el) * 180, -Math.abs(Math.sin(a)) * Math.cos(el) * 180);
  }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3)), new THREE.PointsMaterial({ color: 0xfff6e0, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  scene.add(stars);

  shadowize(palm, true, true);
  group.children.forEach((c) => { if (c.isGroup && c !== palm && c.children.some((m) => m.isMesh && !m.material.isMeshBasicMaterial)) shadowize(c, true, true); });
  return {
    update(t) {
      flames.forEach((f, i) => {
        const k = 0.8 + 0.25 * Math.sin(t * (9 + i * 2.3) + i) + 0.1 * Math.sin(t * 23 + i * 3);
        f.scale.set(1, k, 1);
        f.position.y = 0.25 + (f.userData.h * k) / 2;
      });
      fireLight.intensity = 5.2 + Math.sin(t * 11) * 0.9 + Math.sin(t * 27) * 0.5;
      lanterns.forEach((L, i) => { L.rotation.z = Math.sin(t * 1.3 + i * 1.7) * 0.08; });
      glowMat.color.setHSL(0.11, 1, 0.78 + Math.sin(t * 2.2) * 0.06);
    }
  };
}

// Squirrel party guests (owner, Dec 21: "less squirrels. But have them wear clothes. Have
// many types so they're varied. They get happier and dance more the better we do"). Built
// on the garden game's squirrel (`makeSquirrel`) in a mix of coats, each in a different
// outfit, with little arms (`arms`) and a face that goes flat → smile → big open grin with
// happy ^ ^ eyes (`setMood`).
const SQUIRREL_COATS = [
  { w: 0.38, fur: 0x9a5b2c, belly: 0xe6c8a2 }, // red-brown (the garden game's)
  { w: 0.3, fur: 0x8e9196, belly: 0xf1efe8 }, // eastern gray
  { w: 0.17, fur: 0x2e2a28, belly: 0x5a504a }, // black
  { w: 0.15, fur: 0xc4762f, belly: 0xf3d6ad } // ginger fox squirrel
];
const SQUIRREL_OUTFITS = ['suit', 'dress', 'hawaiian', 'overalls', 'aodai', 'hoodie', 'tutu', 'sweater', 'tee', 'sailor', 'stripes', 'tux'];
function makePartySquirrel(rnd, index = 0) {
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  let r = rnd();
  const coat = SQUIRREL_COATS.find((c) => (r -= c.w) < 0) || SQUIRREL_COATS[0];
  const sq = makeSquirrel(coat);
  const M = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra || {}));
  const add = (geo, mat, x, y, z, parent = sq) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  // a top that wraps the body (the open bottom hides under the body)
  const shell = (color, len = 0.78) => {
    const m = add(new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * len), M(color), 0, 0.37, 0);
    m.scale.set(0.97, 1.06, 1.37);
    return m;
  };
  const front = (geo, color, y, z = 0.405, rx = -0.25) => {
    const m = add(geo, M(color), 0, y, z);
    m.rotation.x = rx;
    return m;
  };
  const ring = (r0, color, y, tube = 0.03) => {
    const m = add(new THREE.TorusGeometry(r0, tube, 6, 18), M(color), 0, y, 0.02);
    m.rotation.x = Math.PI / 2;
    m.scale.set(1, 1.3, 1);
    return m;
  };
  const skirt = (color, rTop, rBot, h, y) => {
    const m = add(new THREE.CylinderGeometry(rTop, rBot, h, 18, 1, true), M(color, { side: THREE.DoubleSide }), 0, y, 0);
    m.scale.set(1, 1, 1.25);
    return m;
  };
  const bowTie = (color, y = 0.53, z = 0.36) => {
    const g = new THREE.Group();
    g.position.set(0, y, z);
    const mat = M(color);
    [-0.055, 0.055].forEach((x) => {
      const w = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 4), mat);
      w.position.x = x;
      w.rotation.z = (x < 0 ? -1 : 1) * Math.PI / 2;
      g.add(w);
    });
    sq.add(g);
  };
  const bright = [0xf472b6, 0xfacc15, 0x38bdf8, 0xa78bfa, 0xf87171, 0x34d399, 0xfb923c, 0x60a5fa];
  const outfit = SQUIRREL_OUTFITS[index % SQUIRREL_OUTFITS.length];
  let head = pick(['party', 'party', 'beanie', 'cap', 'crown', 'bow', 'none']);
  let sleeve = null;
  if (outfit === 'suit' || outfit === 'tux') {
    const c = outfit === 'tux' ? 0x1c1c24 : pick([0x1e3a5f, 0x3f3f46, 0x7c5c3c, 0x14532d]);
    shell(c);
    front(new THREE.BoxGeometry(0.16, 0.2, 0.02), 0xfdfcf8, 0.46, 0.395);
    if (outfit === 'tux') bowTie(0x111111, 0.55, 0.4);
    else front(new THREE.BoxGeometry(0.045, 0.2, 0.02), pick([0x7f1d1d, 0xbe185d, 0xe0b354]), 0.44, 0.41);
    sleeve = c;
    head = outfit === 'tux' ? 'tophat' : 'fedora';
  } else if (outfit === 'dress') {
    const c = pick([0xf9a8d4, 0xfde68a, 0xa7f3d0, 0xc4b5fd, 0xfca5a5]);
    shell(c, 0.6);
    skirt(c, 0.28, 0.36, 0.3, 0.16);
    ring(0.27, 0xffffff, 0.33, 0.02);
    head = 'bow';
  } else if (outfit === 'hawaiian') {
    const c = pick([0x0e7490, 0xf97316, 0x2563eb, 0xdb2777]);
    shell(c);
    for (let i = 0; i < 14; i++) {
      const a = rnd() * Math.PI * 2;
      const el = 0.1 + rnd() * 1.0;
      add(new THREE.SphereGeometry(0.035, 6, 5), M(pick([0xfef08a, 0xffffff, 0xfda4af])), Math.cos(a) * Math.sin(el) * 0.3, 0.37 + Math.cos(el) * 0.31, Math.sin(a) * Math.sin(el) * 0.4);
    }
    head = pick(['shades', 'straw']);
  } else if (outfit === 'overalls') {
    shell(pick([0xfde68a, 0xfecaca, 0xffffff]));
    const denim = 0x3b5b92;
    skirt(denim, 0.3, 0.33, 0.24, 0.14);
    front(new THREE.BoxGeometry(0.22, 0.2, 0.03), denim, 0.38, 0.4, -0.1);
    [-0.08, 0.08].forEach((x) => {
      const s = add(new THREE.BoxGeometry(0.035, 0.3, 0.02), M(denim), x, 0.52, 0.3);
      s.rotation.x = 0.7;
    });
    head = 'cap';
  } else if (outfit === 'aodai') {
    const c = pick([0xdc2626, 0xfacc15, 0x2563eb, 0xf9a8d4, 0xfcf3e6]);
    shell(c, 0.9);
    const p1 = add(new THREE.BoxGeometry(0.24, 0.34, 0.02), M(c), 0, 0.18, 0.42);
    p1.rotation.x = 0.15;
    const p2 = add(new THREE.BoxGeometry(0.24, 0.34, 0.02), M(c), 0, 0.18, -0.42);
    p2.rotation.x = -0.15;
    ring(0.13, 0xe0b354, 0.53, 0.02);
    head = 'khan';
  } else if (outfit === 'hoodie') {
    const c = pick([0x6b7280, 0x16a34a, 0x7c3aed, 0xea580c]);
    shell(c);
    const hood = add(new THREE.TorusGeometry(0.17, 0.06, 8, 16, Math.PI), M(c), 0, 0.64, 0.18);
    hood.rotation.set(0.2, 0, Math.PI * 0.0);
    hood.rotation.x = -0.6;
    front(new THREE.BoxGeometry(0.2, 0.09, 0.03), c, 0.3, 0.395, -0.05);
    sleeve = c;
    head = 'none';
  } else if (outfit === 'tutu') {
    shell(0xf9a8d4, 0.65);
    const tutu = add(new THREE.CylinderGeometry(0.5, 0.52, 0.07, 22), M(0xfbcfe8), 0, 0.2, 0);
    tutu.scale.set(1, 1, 1.15);
    head = 'tiara';
  } else if (outfit === 'sweater') {
    const c = pick([0xb91c1c, 0x15803d, 0x92400e, 0x1d4ed8]);
    shell(c);
    ring(0.24, 0xfdf6ee, 0.25, 0.025);
    const sc = pick([0xfacc15, 0xf472b6, 0x38bdf8]);
    const scarf = add(new THREE.TorusGeometry(0.17, 0.055, 8, 18), M(sc), 0, 0.51, 0.25);
    scarf.rotation.x = Math.PI / 2 - 0.25;
    const tail = add(new THREE.BoxGeometry(0.08, 0.22, 0.04), M(sc), 0.1, 0.4, 0.41);
    tail.rotation.set(-0.2, 0, 0.15);
    sleeve = c;
    head = 'beanie';
  } else if (outfit === 'tee') {
    const c = pick(bright);
    shell(c);
    const badge = front(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 14), pick([0xffffff, 0x111827, 0xfacc15]), 0.43, 0.395, Math.PI / 2 - 0.25);
    badge.scale.set(1, 1, 1);
    sleeve = c;
  } else if (outfit === 'sailor') {
    shell(0xf8fafc);
    const col = add(new THREE.BoxGeometry(0.34, 0.03, 0.22), M(0x1e3a8a), 0, 0.6, 0.05);
    col.rotation.x = -0.35;
    bowTie(0xdc2626, 0.5, 0.39);
    head = 'sailorcap';
  } else if (outfit === 'stripes') {
    const c = pick(bright);
    shell(0xfdf6ee);
    [0.24, 0.36, 0.48].forEach((y, i) => ring(0.28 - i * 0.03, c, y, 0.035));
  }
  // headwear
  const hatMat = M(pick(bright), { roughness: 0.5 });
  if (head === 'party') {
    const hat = add(new THREE.ConeGeometry(0.13, 0.34, 12), hatMat, 0.02, 0.98, 0.28);
    hat.rotation.z = -0.15;
    add(new THREE.SphereGeometry(0.05, 8, 6), M(0xfdf6ee), -0.005, 1.15, 0.28);
  } else if (head === 'beanie') {
    add(new THREE.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hatMat, 0, 0.72, 0.3);
    add(new THREE.SphereGeometry(0.05, 8, 6), M(0xfdf6ee), 0, 0.92, 0.3);
  } else if (head === 'cap' || head === 'sailorcap') {
    add(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), head === 'sailorcap' ? M(0xffffff) : hatMat, 0, 0.76, 0.3);
    if (head === 'cap') add(new THREE.BoxGeometry(0.2, 0.02, 0.14), hatMat, 0, 0.77, 0.47);
  } else if (head === 'crown') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      add(new THREE.SphereGeometry(0.04, 6, 5), M(pick([0xf472b6, 0xffffff, 0xfde047, 0xa78bfa])), Math.cos(a) * 0.15, 0.8, 0.3 + Math.sin(a) * 0.15);
    }
  } else if (head === 'bow') {
    const bm = M(pick([0xdc2626, 0xf472b6, 0xfacc15, 0x38bdf8]));
    [-0.06, 0.06].forEach((x) => {
      const w = add(new THREE.ConeGeometry(0.05, 0.11, 4), bm, 0.09 + x, 0.83, 0.33);
      w.rotation.z = (x < 0 ? -1 : 1) * Math.PI / 2;
    });
  } else if (head === 'tophat' || head === 'fedora') {
    const c = head === 'tophat' ? 0x111111 : pick([0x7c5c3c, 0x3f3f46, 0xd6c7a1]);
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), M(c), 0, 0.8, 0.3);
    add(new THREE.CylinderGeometry(0.11, 0.12, head === 'tophat' ? 0.24 : 0.12, 14), M(c), 0, head === 'tophat' ? 0.92 : 0.86, 0.3);
    add(new THREE.CylinderGeometry(0.122, 0.122, 0.03, 14), M(head === 'tophat' ? 0xb91c1c : 0x111111), 0, 0.84, 0.3);
  } else if (head === 'straw') {
    add(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16), M(0xe8c872), 0, 0.8, 0.3);
    add(new THREE.CylinderGeometry(0.11, 0.12, 0.1, 14), M(0xe8c872), 0, 0.85, 0.3);
  } else if (head === 'tiara') {
    add(new THREE.TorusGeometry(0.1, 0.015, 6, 14, Math.PI), M(0xfde68a, { emissive: 0xb08a2a, emissiveIntensity: 0.4 }), 0, 0.78, 0.36);
  } else if (head === 'khan') {
    const k = add(new THREE.TorusGeometry(0.15, 0.05, 8, 18), M(0xe0b354), 0, 0.78, 0.3);
    k.rotation.x = Math.PI / 2;
  }
  if (head === 'shades' || (head !== 'tiara' && rnd() < 0.15)) {
    add(new THREE.BoxGeometry(0.26, 0.06, 0.03), M(0x111827, { roughness: 0.2 }), 0, 0.67, 0.5);
  }
  // little arms on shoulder pivots, so they can wave and dance
  const armMat = M(sleeve || coat.fur);
  const pawMat = M(coat.fur);
  const arms = [-1, 1].map((sd) => {
    const pivot = new THREE.Group();
    pivot.position.set(sd * 0.2, 0.5, 0.24);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.12, 4, 8), armMat);
    arm.position.y = -0.09;
    pivot.add(arm);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), pawMat);
    paw.position.y = -0.18;
    pivot.add(paw);
    pivot.userData.side = sd;
    sq.add(pivot);
    return pivot;
  });
  // face: flat mouth → smile → open grin, and happy ^ ^ eyes when it's going great
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x2a1a14 });
  const flatMouth = add(new THREE.BoxGeometry(0.07, 0.014, 0.01), mouthMat, 0, 0.58, 0.505);
  const smile = add(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), mouthMat, 0, 0.6, 0.5);
  smile.rotation.z = Math.PI;
  const grin = add(new THREE.SphereGeometry(0.06, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0x5b1a1a), 0, 0.585, 0.475);
  grin.scale.set(1, 0.9, 0.6);
  grin.rotation.x = -0.35;
  const happyEyes = [-0.08, 0.08].map((ex) => {
    const e = add(new THREE.TorusGeometry(0.028, 0.01, 6, 10, Math.PI), mouthMat, ex, 0.65, 0.49);
    return e;
  });
  [flatMouth, smile, grin, ...happyEyes].forEach((m) => { m.userData.cozyDone = true; m.userData.noOutline = true; });
  let level = -1;
  sq.userData.arms = arms;
  sq.userData.setMood = (lv) => {
    if (lv === level) return;
    level = lv;
    flatMouth.visible = lv === 0;
    smile.visible = lv === 1;
    grin.visible = lv === 2;
    happyEyes.forEach((e) => { e.visible = lv === 2; });
    (sq.userData.eyes || []).forEach((e) => { e.visible = lv !== 2; });
  };
  sq.userData.setMood(0);
  shadowize(sq, true, false);
  return sq;
}

function buildDanceSetting(scene, variant) {
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  const floorAt = (mat, w = 90, d = 110) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    f.rotation.x = -Math.PI / 2;
    f.position.set(0, -0.02, -14);
    f.receiveShadow = true;
    scene.add(f);
    return f;
  };
  // An indoor room: floor, side walls, back wall and ceiling (hides any sky)
  const room = ({ floor, wall, ceiling, width = 30, back = -37, height = 11 }) => {
    floorAt(floor, width, 60);
    const wallGeo = new THREE.BoxGeometry(0.4, height, 60);
    add(wallGeo, wall, -width / 2, height / 2, -14);
    add(wallGeo, wall, width / 2, height / 2, -14);
    add(new THREE.BoxGeometry(width, height, 0.4), wall, 0, height / 2, back);
    add(new THREE.BoxGeometry(width, 0.4, 60), ceiling, 0, height, -14);
  };

  if (variant === 'classic') {
    floorAt(new THREE.MeshStandardMaterial({ map: plankTexture('#6b4428', '#5e3b22', 14, 18), roughness: 0.45 }));
    return;
  }

  if (variant === 'ballroom') {
    // GEM Center-style ballroom: parquet, cream walls, gold pilasters, tall windows,
    // crystal chandeliers and a flower wall behind a little stage.
    const W = 30;
    room({
      floor: new THREE.MeshStandardMaterial({ map: plankTexture('#b98552', '#a8743f', 10, 20), roughness: 0.4 }),
      wall: new THREE.MeshStandardMaterial({ color: 0xf2e4cc, roughness: 0.85 }),
      ceiling: new THREE.MeshStandardMaterial({ color: 0xf7eedc, roughness: 0.9 }),
      width: W
    });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.5, roughness: 0.35, emissive: 0x6a4a12, emissiveIntensity: 0.3 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x23365e, emissive: 0x1b2a52, emissiveIntensity: 0.6, roughness: 0.2 });
    for (let z = 2; z >= -34; z -= 6) {
      [-1, 1].forEach((s) => {
        add(new THREE.BoxGeometry(0.5, 11, 0.5), gold, s * (W / 2 - 0.3), 5.5, z);
        const win = add(new THREE.BoxGeometry(0.12, 5.2, 2.6), glass, s * (W / 2 - 0.25), 4.2, z - 3);
        const top = add(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 16, 1, false, 0, Math.PI), glass, s * (W / 2 - 0.25), 6.8, z - 3);
        top.rotation.set(0, 0, Math.PI / 2);
        top.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
        win.userData.noCastShadow = true;
      });
    }
    // crystal chandeliers
    const crystal = new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xffd98a, emissiveIntensity: 0.9, roughness: 0.1 });
    [-5, -13, -21].forEach((z) => {
      const ring = add(new THREE.TorusGeometry(1.1, 0.07, 8, 24), gold, 0, 7.6, z);
      ring.rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6), gold, 0, 9.4, z);
      add(new THREE.SphereGeometry(0.32, 12, 10), crystal, 0, 7.3, z);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        add(new THREE.OctahedronGeometry(0.11, 0), crystal, Math.cos(a) * 1.1, 7.32, z + Math.sin(a) * 1.1);
      }
    });
    // stage + flower wall
    add(new THREE.BoxGeometry(12, 0.8, 4), new THREE.MeshStandardMaterial({ color: 0xf7f0e2, roughness: 0.7 }), 0, 0.4, -34.5);
    const blooms = [0xf9a8d4, 0xfdf2f8, 0xf472b6, 0xffe4e6, 0xfbcfe8];
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 14; x++) {
        add(new THREE.IcosahedronGeometry(0.42, 0), new THREE.MeshStandardMaterial({ color: blooms[(x * 3 + y * 7) % blooms.length], roughness: 0.8 }), -6.5 + x + (y % 2) * 0.5, 1.4 + y * 0.82, -36.4);
      }
    }
    return;
  }

  if (variant === 'garden') {
    // Garden party at dusk: a lawn, fairy-lit trees, hedges and a flower pergola
    floorAt(new THREE.MeshStandardMaterial({ color: 0x6fae50, roughness: 0.95 }), 160, 160);
    const hedge = new THREE.MeshStandardMaterial({ color: 0x2f7a43, roughness: 0.9, flatShading: true });
    for (let z = 3; z >= -30; z -= 7) {
      [-1, 1].forEach((s) => {
        const t = makeFluffyTree(1.9, z % 2 ? 0x2f7a43 : 0x3b8a4a);
        t.position.set(s * 12, 0, z);
        scene.add(t);
        const h = add(new THREE.IcosahedronGeometry(1, 1), hedge, s * 9.4, 0.5, z - 3.5);
        h.scale.set(1.6, 0.8, 1.2);
      });
      scene.add(makeStringLights([-12, 5.2, z], [-3.6, 5.6, z - 3.5], 10, 0.6));
      scene.add(makeStringLights([12, 5.2, z], [3.6, 5.6, z - 3.5], 10, 0.6));
    }
    // a ring of trees on the far edge so the lawn doesn't end in nothing
    for (let i = 0; i < 16; i++) {
      const t = makeFluffyTree(2.6 + (i % 3) * 0.4, i % 2 ? 0x2c6e3e : 0x3a7f47);
      t.position.set(-42 + i * 5.6, 0, -46 - (i % 3) * 3);
      scene.add(t);
    }
    // white pergola with flowers at the end of the floor
    const white = new THREE.MeshStandardMaterial({ color: 0xfbf7ef, roughness: 0.7 });
    [-3.6, 3.6].forEach((x) => [-28.4, -30].forEach((z) => add(new THREE.BoxGeometry(0.35, 4.6, 0.35), white, x, 2.3, z)));
    [-28.4, -30].forEach((z) => add(new THREE.BoxGeometry(8.4, 0.3, 0.3), white, 0, 4.7, z));
    for (let x = -3.6; x <= 3.61; x += 0.9) add(new THREE.BoxGeometry(0.18, 0.18, 2.4), white, x, 4.95, -29.2);
    const blooms = [0xf9a8d4, 0xffffff, 0xf472b6, 0xfde68a];
    for (let i = 0; i < 26; i++) {
      const x = -3.8 + (i % 13) * 0.63;
      const y = 4.75 + ((i * 7) % 3) * 0.18;
      add(new THREE.IcosahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: blooms[i % blooms.length], roughness: 0.8 }), x, y, i < 13 ? -28.3 : -30.1);
    }
    [-3.6, 3.6].forEach((x) => {
      for (let y = 0.6; y < 4.6; y += 0.7) add(new THREE.IcosahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({ color: blooms[Math.floor(y * 3) % blooms.length] }), x + 0.15, y, -28.2);
    });
    return;
  }

  // Swing club: 1940s dance hall with red velvet curtains, a checkerboard floor,
  // globe pendant lights and a big band on an art-deco bandstand.
  const W = 28;
  room({
    floor: new THREE.MeshStandardMaterial({ map: plankTexture('#5a3520', '#4e2d1a', 10, 20), roughness: 0.4 }),
    wall: new THREE.MeshStandardMaterial({ color: 0x7a1822, roughness: 0.9 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0x2a1418, roughness: 0.9 }),
    width: W,
    back: -40
  });
  const velvet = new THREE.MeshStandardMaterial({ color: 0x9b1c2a, roughness: 0.85 });
  for (let z = 4; z >= -38; z -= 1.1) {
    [-1, 1].forEach((s) => add(new THREE.CylinderGeometry(0.36, 0.36, 11, 8, 1, false, 0, Math.PI), velvet, s * (W / 2 - 0.3), 5.5, z).rotation.y = s > 0 ? Math.PI : 0);
  }
  const cream = new THREE.MeshStandardMaterial({ color: 0xf3e3c3, roughness: 0.6 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.5, roughness: 0.35, emissive: 0x6a4a12, emissiveIntensity: 0.35 });
  const bulb = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffd36b, emissiveIntensity: 1.2 });
  // bandstand with an art-deco shell of nested arches
  add(new THREE.BoxGeometry(16, 1.2, 7), new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.5 }), 0, 0.6, -35.5);
  [[8.2, cream], [7.0, gold], [5.8, cream], [4.6, gold]].forEach(([r, mat], i) => {
    const arc = add(new THREE.TorusGeometry(r, 0.42, 10, 40, Math.PI), mat, 0, 1.2, -38.6 + i * 0.25);
    arc.scale.y = 1.05;
  });
  add(new THREE.CircleGeometry(4.2, 32, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x24131c, roughness: 0.9 }), 0, 1.2, -37.9);
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI;
    add(new THREE.SphereGeometry(0.16, 8, 6), bulb, Math.cos(a) * 8.75, 1.2 + Math.sin(a) * 8.75 * 1.05, -38.4);
  }
  // the band: bass, sax, trumpet, drums
  const brass = new THREE.MeshStandardMaterial({ color: 0xe8b84a, metalness: 0.6, roughness: 0.3 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a24, roughness: 0.6 });
  [-4.5, -1.5, 1.5, 4.5].forEach((x, i) => {
    const p = makePerson({ top: [0xfcf3e6, 0x1c1c24, 0xfcf3e6, 0x1c1c24][i], bottom: 0x1c1c24, skin: [0xf1c6a0, 0xc99470, 0xe0b08a, 0xf1c6a0][i] });
    p.position.set(x, 1.2, -35.8);
    p.scale.setScalar(1.3);
    scene.add(p);
    if (i === 0) {
      add(new THREE.SphereGeometry(0.55, 12, 10), wood, x + 0.7, 2.2, -35.4).scale.set(0.8, 1.35, 0.4);
      add(new THREE.BoxGeometry(0.08, 2.2, 0.08), wood, x + 0.7, 3.6, -35.4);
    } else if (i === 1) {
      const sax = add(new THREE.CylinderGeometry(0.07, 0.17, 1.1, 10), brass, x + 0.35, 2.5, -35.2);
      sax.rotation.z = 0.35;
      add(new THREE.CylinderGeometry(0.2, 0.12, 0.2, 10), brass, x + 0.55, 1.95, -35.1);
    } else if (i === 2) {
      const tr = add(new THREE.CylinderGeometry(0.05, 0.16, 0.85, 10), brass, x + 0.1, 3.05, -35.0);
      tr.rotation.x = Math.PI / 2 - 0.3;
    } else {
      add(new THREE.CylinderGeometry(0.5, 0.5, 0.55, 16), cream, x, 1.75, -35.0).rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 14), cream, x - 0.75, 2.2, -35.3);
      add(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 14), brass, x + 0.8, 2.8, -35.3);
    }
  });
  // globe pendant lights
  [-6, -14, -22, -30].forEach((z) => [-3.5, 3.5].forEach((x) => {
    add(new THREE.CylinderGeometry(0.02, 0.02, 3.4, 5), gold, x, 9.3, z);
    add(new THREE.SphereGeometry(0.45, 14, 12), bulb, x, 7.4, z);
  }));
}


// ============================================================================
// 4. SWING INTO IT — DANCE-FLOOR RHYTHM (GEM Center Castor Hall Grand Stage 3D!)
// ============================================================================
function runRhythm3D(stage, ctx) {
  const DURATION = ctx.duration || 30;
  const L = pickLang(ctx, {
    en: {
      title: 'Swing<br />Into It',
      subtitle: 'Step onto Minh & Thy’s wedding dance floor! Hit each glowing 3D beat diamond right inside the ring to build 3x Fever Mode!',
      legend: `
      <div><strong>STEP</strong>Left Lane<br />(A / ←)</div>
      <div><strong>SPIN</strong>Center Lane<br />(S / ↓)</div>
      <div><strong>GROOVE</strong>Right Lane<br />(D / →)</div>
    `,
      start: 'Hit the Floor →',
      lanes: ['STEP', 'SPIN', 'GROOVE'],
      perfect: 'PERFECT!',
      great: 'GREAT!',
      miss: 'FEEL THE BEAT!',
      open: 'DANCE FLOOR OPEN!',
      summary: (h, m) => (h ? `Dance-floor star! ${h} beats hit with a ${m}x max combo!` : 'The beat got away this time! No beats hit.')
    },
    vi: {
      title: 'Nhảy Swing<br />Thôi!',
      subtitle: 'Bước lên sàn nhảy đám cưới Minh & Thy! Chạm từng viên kim cương ngay trong vòng sáng để bật chế độ Fever x3!',
      legend: `
      <div><strong>BƯỚC</strong>Làn trái<br />(A / ←)</div>
      <div><strong>XOAY</strong>Làn giữa<br />(S / ↓)</div>
      <div><strong>LẮC</strong>Làn phải<br />(D / →)</div>
    `,
      start: 'Ra sàn nhảy →',
      lanes: ['BƯỚC', 'XOAY', 'LẮC'],
      perfect: 'HOÀN HẢO!',
      great: 'TUYỆT!',
      miss: 'BẮT NHỊP NÀO!',
      open: 'SÀN NHẢY ĐÃ MỞ!',
      summary: (h, m) => (h ? `Ngôi sao sàn nhảy! Trúng ${h} nhịp, combo cao nhất x${m}!` : 'Lần này nhịp nhạc chạy mất rồi! Chưa trúng nhịp nào.')
    }
  });
  const LANE_X = [-1.75, 0, 1.75];
  const HIT_Z = 2.0;
  const SPAWN_Z = -30;
  const BEAT_MS = 450;
  const TRAVEL_SEC = (5 * BEAT_MS) / 1000; // exact 5-beat travel so diamonds cross HIT_Z dead-on the drum beat
  const NOTE_SPEED = (HIT_Z - SPAWN_Z) / TRAVEL_SEC;

  const shell = createFullScreen3D(stage, ctx, {
    badge: 'Backyard Party',
    title: L.title,
    subtitle: L.subtitle,
    legendHtml: L.legend,
    startBtnLabel: L.start,
    statEmoji: '🔥',
    duration: DURATION,
    // No bottom buttons (owner: "remove the buttons for the music tap game"): tap the
    // left / middle / right third of the screen for that ring; keyboard A S D or arrows.
    controlsHtml: '',
    bgHex: 0x24122a,
    fogDensity: 0.03,
    baseFov: 56,
    minAspect: 1.12
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 5.1, 8.6);
  camera.lookAt(0, 0.5, -8.5);

  // Starry ballroom gradient sky dome
  const skyGeo = new THREE.SphereGeometry(160, 24, 16);
  const pos = skyGeo.attributes.position;
  const colors = [];
  const cTop = new THREE.Color(0x0b1026);
  const cLow = new THREE.Color(0x4a1d3c);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = Math.max(0, pos.getY(i) / 160);
    tmp.copy(cLow).lerp(cTop, Math.min(1, y * 1.4));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));

  // Setting: ballroom by default (owner's pick); ?dance=classic | garden | swing to compare
  const DV = (() => {
    try {
      const v = new URLSearchParams(window.location.search).get('dance');
      if (['classic', 'ballroom', 'garden', 'swing', 'backyard'].includes(v)) return v;
    } catch (_) {}
    return 'backyard'; // owner, Dec 21: a party in our backyard (was 'ballroom')
  })();
  const BACKYARD = DV === 'backyard';
  let party = null;
  if (BACKYARD) {
    // dusk (owner, Dec 21): violet sky fading to a peach horizon, a low warm sun from the
    // side casting long shadows, the string lights, lanterns and fire pit glowing
    scene.userData.cozySky = { top: 0x2c2f66, low: 0xf0a07a, clouds: false };
    scene.userData.cozyFog = 0xc49590;
    scene.userData.keepLights = true;
    party = buildBackyardParty(scene);
    if (scene.fog) scene.fog.density = 0.017;
    renderer.shadowMap.enabled = true; // phones too: the owner wants real shadows here
  } else buildDanceSetting(scene, DV);

  scene.add(BACKYARD ? new THREE.HemisphereLight(0xb4a8dc, 0x4a3530, 1.05) : new THREE.HemisphereLight(0xffe2c4, 0x1a0c1c, 1.05));
  if (BACKYARD) {
    const sun = new THREE.DirectionalLight(0xffa36b, 1.55);
    sun.position.set(-26, 11, -30);
    sun.target.position.set(0, 0, -10);
    sun.castShadow = true;
    const big = !isPortrait();
    sun.shadow.mapSize.set(big ? 2048 : 1024, big ? 2048 : 1024);
    Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target);
  }
  const warmFill = new THREE.PointLight(0xffb86b, BACKYARD ? 7 : 5, 30, 1.4);
  warmFill.position.set(0, 4.5, 2.5);
  scene.add(warmFill);
  const stageLight = new THREE.PointLight(0xf5d27a, 3.6, 55);
  stageLight.position.set(0, 7.5, -8);
  scene.add(stageLight);

  // Glossy dark emerald dance runway
  const runway = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.2, 40), runwayMaterial(DV));
  runway.position.set(0, -0.1, -13);
  runway.receiveShadow = BACKYARD;
  scene.add(runway);

  // Golden side rails & glowing lane dividers
  const railMat = new THREE.MeshBasicMaterial({ color: BACKYARD ? 0x8b5e34 : 0xe0b354 });
  [-3.0, 3.0].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 40), railMat);
    rail.position.set(x, 0.08, -13);
    scene.add(rail);
  });
  [-0.88, 0.88].forEach((x) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 40), new THREE.MeshBasicMaterial({ color: BACKYARD ? 0xa0703f : 0x2e7d54 }));
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.02, -13);
    scene.add(line);
  });

  // Grand glowing Ballroom Arch at far end of runway
  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.22, 12, 36, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf5d27a, emissive: 0xc89b3c, emissiveIntensity: 0.65 })
  );
  archRing.position.set(0, 0, -29);
  if (DV === 'classic' || DV === 'ballroom') scene.add(archRing); // garden: flower pergola; swing: bandstand

  // Scrolling golden dancefloor bars + pulsing side equalizer towers
  const eqTowers = [];
  for (let z = -2; z >= (BACKYARD ? 0 : -28); z -= 4.2) {
    [-4.3, 4.3].forEach((x) => {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 2.2, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x5c4416, emissive: 0x8a6420, emissiveIntensity: 0.9 })
      );
      p.position.set(Math.sign(x) * 3.4, 1.1, z);
      scene.add(p);
      eqTowers.push(p);
    });
  }

  // Reception guests dancing along both sides of the floor: a random mix of men and
  // women (front and back rows), each with their own outfit, colours and hair.
  let seed = 20261225;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const dressColors = [0x0a3d1f, 0x7f1d1d, 0x1e3a5f, 0xbe185d, 0x3f2a56, 0xe0b354, 0xf9a8d4, 0x0e7490, 0xfcf3e6, 0xc2410c];
  const aoDaiColors = [0xdc2626, 0xf9a8d4, 0x2563eb, 0xfacc15, 0x0e7490, 0xfcf3e6, 0x7c3aed];
  const suitColors = [0x1c1c24, 0x1e3a5f, 0x3f3f46, 0x14532d, 0x7c5c3c, 0xe7e0d2];
  const shirtColors = [0xfcf8f5, 0xdbeafe, 0xfde68a, 0xfecaca, 0xd1fae5, 0x7f1d1d];
  const hairColors = [0x1f1a17, 0x2a1d15, 0x3b2a20, 0x4a3020, 0x6b4423, 0x111111];
  const skins = [0xf6d2b0, 0xf1c6a0, 0xe0b08a, 0xc99470, 0xa8754f];
  const ties = [0x7f1d1d, 0xbe185d, 0xe0b354, 0x1e3a5f, 0x14532d];
  const crowd = [];
  if (BACKYARD) {
    // a dozen squirrel guests along both sides of the floor, each in a different outfit
    // (owner, Dec 21: "less squirrels. But have them wear clothes")
    const spots = [[-1, -1.2], [1, -2.6], [-1, -5.6], [1, -7.4], [-1, -10.4], [1, -12.2], [-1, -15.4], [1, -17.4], [-1, -20.6], [1, -22.6], [-1, -25.8], [1, -27.4]];
    spots.forEach(([side, z], i) => {
      const sq = makePartySquirrel(rnd, i);
      sq.position.set(side * (4.35 + rnd() * 0.5), 0, z);
      sq.rotation.y = side < 0 ? 0.75 : -0.75; // facing the dance floor and the camera
      sq.scale.setScalar(1.85 + rnd() * 0.2);
      scene.add(sq);
      crowd.push({ mesh: sq, phase: rnd() * Math.PI * 2, tail: sq.userData.tail, squirrel: true, baseRy: sq.rotation.y, spinAt: i % 4 });
    });
  }
  for (let z = -1.5, i = 0; !BACKYARD && z >= -26; z -= 2.2, i++) {
    [-1, 1].forEach((side, j) => {
      const woman = rnd() < 0.5;
      const outfit = woman ? pick(['dress', 'dress', 'gown', 'aodai', 'aodai']) : pick(['shirt', 'suit', 'suit', 'suspenders']);
      const top = outfit === 'aodai' ? pick(aoDaiColors) : woman ? pick(dressColors) : outfit === 'suit' ? pick(suitColors) : pick(shirtColors);
      const hairStyle = woman ? pick(['long', 'long', 'bob', 'bun', 'ponytail']) : pick(['short', 'short', 'crop', 'quiff']);
      const person = makePerson({
        top,
        bottom: outfit === 'aodai' ? pick([0xfbf8f1, 0xfbf8f1, 0x1c1c24]) : pick([0x1c1c24, 0x2f3542, 0x3d3f45, 0x5b4636]),
        dress: woman,
        longHair: woman && hairStyle !== 'bun' && hairStyle !== 'ponytail',
        outfit,
        hairStyle,
        hair: pick(hairColors),
        skin: pick(skins),
        accent: pick(ties),
        sweep: rnd() < 0.5 ? -1 : 1,
        glasses: rnd() < 0.18,
        flower: woman && rnd() < 0.3 ? pick([0xf9a8d4, 0xfde68a, 0xffffff, 0xf87171]) : null
      });
      const back = rnd() < 0.5;
      person.position.set(side * (4.9 + (back ? 0.9 : 0) + rnd() * 0.25), 0, z + j * 0.6 + (rnd() - 0.5) * 0.5);
      person.rotation.y = (side < 0 ? 0.9 : -0.9) + (rnd() - 0.5) * 0.4;
      person.scale.setScalar(1.3 + rnd() * 0.12);
      scene.add(person);
      crowd.push({ mesh: person, phase: rnd() * Math.PI * 2 });
    });
  }

  // Round banquet tables with white cloths and candles further out
  const clothMat = new THREE.MeshStandardMaterial({ color: 0xfdf6ee, roughness: 0.9 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  for (let z = -4; !BACKYARD && z >= -26; z -= 7) {
    [-9.2, 9.2].forEach((x) => {
      const table = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 1.0, 20), clothMat);
      table.position.set(x, 0.5, z);
      scene.add(table);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), flameMat);
      flame.position.set(x, 1.15, z);
      scene.add(flame);
      if (DV === 'swing') {
        // supper-club table lamp with a red shade
        const shade = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.34, 0.32, 14, 1, true),
          new THREE.MeshStandardMaterial({ color: 0xc0262d, emissive: 0x7a1016, emissiveIntensity: 0.7, side: THREE.DoubleSide })
        );
        shade.position.set(x, 1.45, z);
        scene.add(shade);
      }
    });
  }

  // String lights & lanterns over the dance floor
  if (DV === 'classic' || DV === 'garden') {
    for (let z = -3; z >= -27; z -= 6) {
      scene.add(makeStringLights([-7, 5.6, z], [7, 5.6, z], 20, 0.9));
    }
    [[-2.6, 4.4, -6], [2.6, 4.4, -12], [-2.6, 4.4, -18], [2.6, 4.4, -24]].forEach(([x, y, z]) => {
      const l = makeLantern(0.3);
      l.position.set(x, y, z);
      scene.add(l);
    });
  }

  // Sweeping translucent ballroom spotlights
  const spotMat = new THREE.MeshBasicMaterial({ color: 0xf5d27a, transparent: true, opacity: 0.1, side: THREE.DoubleSide });
  const spots = [-3.2, 3.2].map((x) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 14, 14, 1, true), spotMat);
    cone.position.set(x, 6.5, -24);
    if (!BACKYARD) scene.add(cone);
    return cone;
  });

  // Glowing hit rings at HIT_Z + subtle vertical lane flash beams & floor strips
  // so phone players immediately see which lane registered even when their thumb covers the ring.
  const laneColors = [0x38bdf8, 0xf5c84c, 0xf472b6];
  const laneBeamTex = (() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const g2 = c.getContext('2d');
    const vg = g2.createLinearGradient(0, 256, 0, 0);
    vg.addColorStop(0, 'rgba(255,255,255,0.95)');
    vg.addColorStop(0.28, 'rgba(255,255,255,0.55)');
    vg.addColorStop(0.7, 'rgba(255,255,255,0.14)');
    vg.addColorStop(1, 'rgba(255,255,255,0)');
    g2.fillStyle = vg;
    g2.fillRect(0, 0, 64, 256);
    // soften left/right edges so the beam feels like a soft glow column
    g2.globalCompositeOperation = 'destination-in';
    const hg = g2.createLinearGradient(0, 0, 64, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.2, 'rgba(255,255,255,1)');
    hg.addColorStop(0.8, 'rgba(255,255,255,1)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    g2.fillStyle = hg;
    g2.fillRect(0, 0, 64, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const laneBeams = LANE_X.map((x, idx) => {
    const beamMat = new THREE.MeshBasicMaterial({
      map: laneBeamTex,
      color: laneColors[idx],
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 5.4), beamMat);
    beam.position.set(x, 2.72, HIT_Z);
    beam.userData.cozyDone = true;
    beam.visible = false;
    scene.add(beam);

    const stripMat = new THREE.MeshBasicMaterial({
      map: laneBeamTex,
      color: laneColors[idx],
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 22), stripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.032, HIT_Z - 10.5);
    strip.userData.cozyDone = true;
    strip.visible = false;
    scene.add(strip);
    return { beam, beamMat, strip, stripMat };
  });
  const hitRings = LANE_X.map((x, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.6, 0.1, 10, 26),
      new THREE.MeshBasicMaterial({ color: laneColors[idx] })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.06, HIT_Z);
    scene.add(ring);
    return ring;
  });

  const particles = createParticlePool(scene);
  const notes = [];
  const padPulse = [0, 0, 0];
  // misses: the ring goes grey and wobbles; perfects: a star pops up
  const WHITE = new THREE.Color(0xffffff);
  const ringMiss = [0, 0, 0];
  const missGrey = new THREE.Color(0x8d8d8d);
  const ringBase = laneColors.map((c) => new THREE.Color(c));
  function missRing(lane) {
    ringMiss[lane] = 0.4;
  }
  const starPops = [];
  const starGeo = new THREE.OctahedronGeometry(0.22, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
  function popStar(lane) {
    const m = new THREE.Mesh(starGeo, starMat);
    m.position.set(LANE_X[lane], 0.7, HIT_Z);
    scene.add(m);
    starPops.push({ m, life: 0.6 });
  }

  const MELODY = [261.6, 329.6, 392.0, 440.0, 523.2, 440.0, 392.0, 329.6];
  const BEAT_PATTERN = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 0, 2];

  let phase = 'ready';
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let hits = 0;
  // the squirrels' mood follows how well you play (owner: "they get happier and dance
  // more the better we do"): accuracy (recent hits vs misses) plus the combo
  let acc = 0.45;
  let vibe = 0.3;
  let droop = 0;
  let forceVibe = null;
  if (new URLSearchParams(window.location.search).get('debug') === '1') {
    window.__swing = { vibe: (v) => { forceVibe = v; }, state: () => ({ vibe, acc, combo }) };
  }
  const feel = (v) => {
    acc = acc * 0.8 + v * 0.2;
    if (v === 0) droop = 0.5;
  };
  let beatCount = -1;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  const noteGeo = new THREE.OctahedronGeometry(0.48, 0);
  const noteMats = laneColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.65,
        metalness: 0.3,
        roughness: 0.15
      })
  );
  function spawnNote(lane, spawnAt) {
    const mesh = new THREE.Mesh(noteGeo, noteMats[lane]);
    mesh.position.set(LANE_X[lane], 0.48, SPAWN_Z);
    scene.add(mesh);
    notes.push({ lane, mesh, spawnAt, hit: false, missed: false });
  }

  // The music stays the same on every beat (same tempo, melody and groove); only how many
  // notes there are to tap changes (owner, Dec 21: "send them less notes and more notes by
  // the end"). Through the round: every other beat → every beat → plus a few off-beats.
  function spawnBeat(idx, k) {
    const lane = BEAT_PATTERN[idx % BEAT_PATTERN.length];
    const beatAt = startTime + idx * BEAT_MS;
    const ifAlive = (fn) => () => { if (alive && phase === 'playing') fn(); };
    // Charted like a rhythm game (owner, Dec 21: keep the off-beat notes and the chords,
    // but not "too many things going all the time"): 8-beat phrases that build through the
    // round, each ending on a rest beat so there's room to breathe. n = a note, c = a
    // two-ring chord, o = a note plus an off-beat note half a beat later, . = rest.
    const phrase = Math.floor(idx / 8);
    const chart = k < 0.25 ? 'n.n.n.n.' : k < 0.5 ? 'nnn.nnn.' : k < 0.8 || phrase % 2 === 1 ? 'cnnonnn.' : 'cnonnco.';
    const step = chart[idx % 8];
    if (step !== '.') spawnNote(lane, beatAt);
    if (step === 'c') spawnNote((lane + 1 + (phrase % 2)) % 3, beatAt);
    if (step === 'o') setTimeout(ifAlive(() => spawnNote((lane + 2) % 3, beatAt + BEAT_MS / 2)), BEAT_MS / 2);

    if (ctx.playTone) {
      ctx.playTone(MELODY[idx % MELODY.length] * 0.5, 0.09, 'triangle', 0.075, 0);
    }
    // a swing drum groove under the melody: kick on the beat, hi-hat and claps between
    shell.fx.sound.kick();
    setTimeout(ifAlive(() => shell.fx.sound.hat()), BEAT_MS / 2);
    if (idx % 2 === 1) shell.fx.sound.clap();
  }

  function triggerLane(lane) {
    if (phase !== 'playing') return;
    padPulse[lane] = 1;
    const padBtn = root.querySelector(`.fs3d-ctrl[data-lane="${lane}"]`);
    if (padBtn) {
      padBtn.classList.add('is-hit');
      setTimeout(() => padBtn.classList.remove('is-hit'), 90);
    }

    let best = null;
    let bestDist = Infinity;
    for (const n of notes) {
      if (n.lane === lane && !n.hit && !n.missed) {
        const d = Math.abs(n.mesh.position.z - HIT_Z);
        if (d < bestDist) {
          bestDist = d;
          best = n;
        }
      }
    }

    if (best && bestDist <= 2.65) {
      best.hit = true;
      scene.remove(best.mesh);
      combo++;
      hits++;
      maxCombo = Math.max(maxCombo, combo);
      const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
      const isPerfect = bestDist <= 1.2;
      feel(isPerfect ? 1 : 0.75);
      const pts = Math.round((isPerfect ? 60 : 35) * mult);
      score += pts;
      const at = new THREE.Vector3(LANE_X[lane], 0.5, HIT_Z);
      if (combo === 10 || combo === 20 || combo === 30) shell.fx.sound.cheer();
      if (isPerfect) {
        // perfect: a big gold sparkle and a little star popping up
        ctx.sfx.perfect();
        shell.fx.sound.sparkle(true);
        particles.burst(at, 0xffd54a, 22);
        particles.burst(at, laneColors[lane], 10);
        popStar(lane);
      } else {
        // good: a smaller white sparkle
        ctx.sfx.good();
        particles.burst(at, 0xffffff, 10);
      }
    } else {
      combo = 0;
      feel(0);
      missRing(lane);
      shell.fx.sound.miss();
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    beatCount = -1;
    shell.fx.loop('crowd', 0.8);
  });

  root.querySelectorAll('.fs3d-ctrl[data-lane]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      triggerLane(Number(btn.dataset.lane));
    });
  });

  const _proj = new THREE.Vector3();
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    let bestLane = 1;
    let bestDx = Infinity;
    for (let i = 0; i < LANE_X.length; i++) {
      _proj.set(LANE_X[i], 0.06, HIT_Z).project(camera);
      const sx = ((_proj.x + 1) * 0.5) * rect.width;
      const dx = Math.abs(clickX - sx);
      if (dx < bestDx) {
        bestDx = dx;
        bestLane = i;
      }
    }
    triggerLane(bestLane);
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    const map = { a: 0, A: 0, ArrowLeft: 0, s: 1, S: 1, ArrowDown: 1, d: 2, D: 2, ArrowRight: 2 };
    if (map[e.key] !== undefined) {
      e.preventDefault();
      triggerLane(map[e.key]);
    }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    const now = performance.now();

    // Sweeping ballroom spotlights & pulsing equalizer towers
    spots[0].rotation.z = Math.sin(t * 1.1) * 0.45;
    spots[1].rotation.z = -Math.sin(t * 1.1 + 1.2) * 0.45;

    const beatPulse = 0.5 + 0.5 * Math.sin((now / BEAT_MS) * Math.PI * 2);
    stageLight.intensity = combo >= 5 ? 3.8 + beatPulse * 2.5 : 2.6 + beatPulse * 1.1;
    eqTowers.forEach((p, i) => {
      const wave = 0.5 + 0.5 * Math.sin(t * 7 + i * 0.6);
      p.scale.y = 0.65 + wave * 0.55;
      p.material.emissive.setHex(combo >= 5 ? (i % 2 === 0 ? 0xf5c84c : 0xf472b6) : 0x8a6420);
    });
    // Guests bob and sway to the beat (more when your combo is hot)
    const groove = combo >= 5 ? 1.6 : 1;
    if (BACKYARD) {
      const target = forceVibe != null ? forceVibe : phase === 'playing' ? Math.min(1, 0.1 + 0.6 * acc + 0.3 * Math.min(1, combo / 12)) : 0.3;
      vibe += (target - vibe) * Math.min(1, dt * 1.6);
      droop = Math.max(0, droop - dt);
      if (party) party.update(t);
    }
    const beatPos = now / BEAT_MS; // beats since page load; the groove follows the music
    crowd.forEach((c) => {
      if (c.squirrel) {
        // calm sway when it's going badly, hops and arm pumps when it's good, and at the
        // top big jumps with both arms up and a spin now and then
        const m = vibe;
        const sq = c.mesh;
        sq.userData.setMood(m > 0.72 ? 2 : m > 0.4 ? 1 : 0);
        const b = beatPos + c.phase * 0.08;
        const hop = Math.abs(Math.sin(b * Math.PI));
        sq.position.y = hop * (0.03 + 0.42 * m * m) * (1 - droop);
        sq.rotation.z = Math.sin(b * Math.PI * 0.5) * (0.05 + 0.12 * m);
        sq.rotation.x = droop * 0.35;
        let ry = c.baseRy + Math.sin(b * 0.5 + c.phase) * (0.1 + 0.2 * m);
        if (m > 0.8) {
          // every 8 beats, each on its own beat, a full spin
          const k = (b + c.spinAt * 2) % 8;
          if (k < 1) ry += k * Math.PI * 2;
        }
        sq.rotation.y = ry;
        sq.scale.y = sq.scale.x * (1 - hop * 0.06 * m);
        if (c.tail) c.tail.rotation.z = Math.sin(b * Math.PI + c.phase) * (0.12 + 0.4 * m);
        (sq.userData.arms || []).forEach((arm, i) => {
          const sd = arm.userData.side;
          if (m > 0.72) {
            // both arms up, waving
            arm.rotation.x = -0.4;
            arm.rotation.z = sd * (2.5 + Math.sin(b * Math.PI + i) * 0.35);
          } else if (m > 0.4) {
            // pumping one arm at a time on the beat
            const up = (Math.floor(b) + i) % 2 === 0 ? hop : 0;
            arm.rotation.x = -0.3 - up * 1.6;
            arm.rotation.z = sd * (0.3 + up * 0.5);
          } else {
            arm.rotation.x = 0.15 + Math.sin(b * Math.PI * 0.5 + i) * 0.1;
            arm.rotation.z = sd * 0.18;
          }
        });
        return;
      }
      c.mesh.position.y = Math.abs(Math.sin(t * 6.98 + c.phase)) * 0.12 * groove;
      c.mesh.rotation.z = Math.sin(t * 3.49 + c.phase) * 0.06 * groove;
    });

    // on a streak the rings glow brighter and sit a little bigger; tap flash lights up the lane column
    const hot = Math.min(1, combo / 10);
    hitRings.forEach((r, idx) => {
      const base = 1 + hot * 0.12;
      if (padPulse[idx] > 0) {
        padPulse[idx] = Math.max(0, padPulse[idx] - dt * 5.2);
        r.scale.setScalar(base + padPulse[idx] * 0.38);
      } else {
        r.scale.setScalar(base);
      }
      r.material.color.copy(ringBase[idx]).lerp(WHITE, hot * 0.35);
      if (ringMiss[idx] > 0) {
        ringMiss[idx] = Math.max(0, ringMiss[idx] - dt);
        r.material.color.lerp(missGrey, Math.min(1, ringMiss[idx] / 0.2));
        r.position.x = LANE_X[idx] + Math.sin(ringMiss[idx] * 60) * 0.1 * (ringMiss[idx] / 0.4);
      } else {
        r.position.x = LANE_X[idx];
      }
      const lb = laneBeams[idx];
      const p = padPulse[idx];
      const showBeam = p > 0.01;
      lb.beam.visible = showBeam;
      lb.strip.visible = showBeam;
      if (showBeam) {
        const missTint = ringMiss[idx] > 0.25;
        lb.beamMat.color.copy(missTint ? missGrey : ringBase[idx]);
        lb.stripMat.color.copy(missTint ? missGrey : ringBase[idx]);
        lb.beamMat.opacity = p * (missTint ? 0.24 : 0.46);
        lb.stripMat.opacity = p * (missTint ? 0.16 : 0.32);
      }
    });
    for (let i = starPops.length - 1; i >= 0; i--) {
      const sp = starPops[i];
      sp.life -= dt;
      sp.m.position.y += dt * 2.6;
      sp.m.rotation.y += dt * 9;
      sp.m.scale.setScalar(Math.max(0.01, 0.6 + sp.life));
      if (sp.life <= 0) {
        scene.remove(sp.m);
        starPops.splice(i, 1);
      }
    }

    if (phase === 'playing') {
      const elapsed = (now - startTime) / 1000;
      const left = Math.max(0, DURATION - elapsed);
      shell.setHud(score, `${combo}x`, left);

      if (elapsed < DURATION - TRAVEL_SEC) {
        const idx = Math.floor((now - startTime) / BEAT_MS);
        if (idx > beatCount) {
          beatCount = idx;
          spawnBeat(idx, elapsed / DURATION);
        }
      }

      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        if (n.hit) {
          notes.splice(i, 1);
          continue;
        }
        // Derive Z directly from beat-grid time so dropped frames never drift off the music beat
        n.mesh.position.z = SPAWN_Z + ((now - n.spawnAt) / 1000) * NOTE_SPEED;
        n.mesh.rotation.y += dt * 3.8;
        n.mesh.rotation.x += dt * 2.2;

        if (!n.missed && n.mesh.position.z > HIT_Z + 2.6) {
          n.missed = true;
          combo = 0;
          feel(0);
          missRing(n.lane);
        }
        if (n.mesh.position.z > 9) {
          scene.remove(n.mesh);
          notes.splice(i, 1);
        }
      }

      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, L.summary(hits, maxCombo));
        return;
      }
    }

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
  runCrossStreet3D,
  runRhythm3D
});
