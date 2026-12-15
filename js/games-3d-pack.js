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
import { makePerson, makePalm, makeLantern, makeStringLights, makeFluffyTree, shadowize, installGameStyle, installPostFX, installShellFx, makeDizzyStars } from './engine-3d.js?v=18';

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

  function burst(pos, colorHex, count = 14) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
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

  const root = document.createElement('div');
  root.className = 'fs3d-root';
  root.innerHTML = `
    <div class="fs3d-viewport"></div>

    <header class="fs3d-top">
      <button type="button" class="fs3d-back-btn" id="fs3d-exit">← ${ctx.isPlaytest ? 'Studio' : ctx.lang === 'vi' ? 'Thoát' : 'Exit'}</button>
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
        <span class="eyebrow-badge">Round Complete!</span>
        <h2 id="fs3d-end-title">Great Run!</h2>
        <div class="inter-points" id="fs3d-end-score" style="margin:4px 0 8px;">0 pts</div>
        <p id="fs3d-end-summary"></p>
        <div class="stage-actions" style="margin-top:0;">
          <button type="button" class="btn btn-primary" id="fs3d-replay-btn">Play Again</button>
          <button type="button" class="btn btn-outline" id="fs3d-next-btn">Next 3D Game →</button>
        </div>
      </div>
    </div>
  `;

  stage.innerHTML = '';
  stage.appendChild(root);

  const viewport = root.querySelector('.fs3d-viewport');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);
  if (fogDensity > 0) scene.fog = new THREE.FogExp2(bgHex, fogDensity);

  const camera = new THREE.PerspectiveCamera(baseFov, window.innerWidth / window.innerHeight, 0.1, 240);
  applyResponsiveFov(camera, baseFov, minAspect);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  viewport.appendChild(renderer.domElement);
  installGameStyle(scene, renderer, root);
  installPostFX(scene, renderer, root);

  const onResize = () => {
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

  function setHud(score, statVal, timeLeftSec) {
    root.querySelector('#fs3d-score').textContent = score.toLocaleString();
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
      root.querySelector('#fs3d-end-score').textContent = `${score.toLocaleString()} pts`;
      root.querySelector('#fs3d-end-summary').textContent = summaryText;
      root.querySelector('#fs3d-end-overlay').hidden = false;
    } else {
      dispose();
      ctx.finishRound(score, summaryText);
    }
  }

  root.querySelector('#fs3d-exit').addEventListener('click', () => {
    if (ctx.onExit) ctx.onExit();
  });
  root.querySelector('#fs3d-replay-btn').addEventListener('click', () => {
    if (ctx.onReplay) ctx.onReplay();
  });
  root.querySelector('#fs3d-next-btn').addEventListener('click', () => {
    if (ctx.onNextGame) ctx.onNextGame();
  });

  function dispose() {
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
    // No start screen or countdown: straight into play once the scene is up.
    onStart(cb) {
      root.querySelector('#fs3d-countdown').hidden = true;
      countdownTimer = setTimeout(() => {
        if (!root.isConnected) return;
        root.querySelector('#fs3d-controls').hidden = false;
        root.querySelector('#fs3d-progress').hidden = false;
        fx.sound.go();
        cb();
      }, 350);
    }
  };
}

// ============================================================================
// 2. RUSH HOUR CROSSING (Golden-Hour Sunset Boulevard + Skyline!)
// ============================================================================
// ---------------------------------------------------------------------------
// Rush Hour Crossing backdrop: the rest of District 1 around the boulevard.
// Static decor is batched into one mesh per colour (few draw calls on phones).
// Nothing here touches the gameplay lanes (the walk is |x| < 4, traffic |x| < 16).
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
    build(scene) {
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
        scene.add(mesh);
      });
    }
  };
}

function buildDistrict1Backdrop(scene, ROW_SIZE) {
  const B = makeBatcher();
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const FACADES = [0xf4d27a, 0xf2b8a2, 0xbfe0cf, 0xa9cbe6, 0xf7efe1, 0xe8a87c, 0xd9c2e9, 0xf6e3a1];
  const SIGNS = [0xd62f2f, 0x1f7a4a, 0x2563eb, 0xf59e0b, 0xdb2777, 0x0f766e];
  const WIN = 0x2b3a45;
  const GLOW = 0xffc979;
  const ROAD_END = -10.5 * ROW_SIZE; // far edge of the red carpet

  // Shophouse (nhà ống): tall, narrow, colourful, balconies, a shop sign and awning.
  // `face` is the direction its front looks: +x, -x or +z.
  function shophouse(x, z, w, h, face) {
    const col = pick(FACADES);
    const floors = Math.max(2, Math.round(h / 3));
    const fh = h / floors;
    const alongX = face === 'z';
    const W = alongX ? w : 3.2;
    const D = alongX ? 3.2 : w;
    B.box(W, h, D, x, h / 2 - 0.3, z, col);
    // front offset and lateral axis
    const fx = face === '+x' ? 1.62 : face === '-x' ? -1.62 : 0;
    const fz = face === 'z' ? 1.62 : 0;
    const lat = (v) => (alongX ? [x + v, z + fz] : [x + fx, z + v]);
    const sideW = alongX ? W : D;
    // shop sign + striped awning on the ground floor
    const [sx, sz] = lat(0);
    const sign = pick(SIGNS);
    B.box(alongX ? sideW * 0.9 : 0.12, 0.7, alongX ? 0.12 : sideW * 0.9, sx, 2.9, sz, sign, { emissive: sign, ei: 0.25 });
    B.box(alongX ? sideW * 0.95 : 0.9, 0.08, alongX ? 0.9 : sideW * 0.95, sx + (alongX ? 0 : fx * 0.3), 2.3, sz + (alongX ? 0.3 : 0), pick([0xe11d48, 0x16a34a, 0x2563eb, 0xf59e0b]), { rz: alongX ? 0 : -Math.sign(fx) * 0.25, rx: alongX ? 0.25 : 0 });
    // shop opening (dark) with a warm light inside
    B.box(alongX ? sideW * 0.7 : 0.05, 1.9, alongX ? 0.05 : sideW * 0.7, sx, 0.65, sz, 0x3b2f2a, { emissive: GLOW, ei: 0.35 });
    // upper floors: windows (some lit), a balcony with a plant and an AC unit
    for (let f = 1; f < floors; f++) {
      const y = f * fh + fh * 0.45;
      const lit = rnd() < 0.35;
      [-0.25, 0.25].forEach((v) => {
        const [wx, wz] = lat(v * sideW);
        B.box(alongX ? sideW * 0.32 : 0.05, fh * 0.48, alongX ? 0.05 : sideW * 0.32, wx, y, wz, lit ? 0x8a6a3a : WIN, lit ? { emissive: GLOW, ei: 0.6 } : undefined);
      });
      const [bx, bz] = lat(0);
      B.box(alongX ? sideW * 0.92 : 0.5, 0.1, alongX ? 0.5 : sideW * 0.92, bx + fx * 0.15, f * fh - 0.25, bz + fz * 0.15, 0xf7f1e6);
      B.box(alongX ? sideW * 0.92 : 0.04, 0.4, alongX ? 0.04 : sideW * 0.92, bx + fx * 0.3, f * fh - 0.02, bz + fz * 0.3, 0x3f3f46);
      if (rnd() < 0.7) {
        const [px, pz] = lat((rnd() - 0.5) * sideW * 0.6);
        B.ball(0.28, px + fx * 0.22, f * fh + 0.05, pz + fz * 0.22, pick([0x2f7a43, 0x3f8f4f, 0x4c9a2a]));
      }
      if (rnd() < 0.5) {
        const [ax, az] = lat(sideW * 0.38 * (rnd() < 0.5 ? -1 : 1));
        B.box(0.55, 0.38, 0.4, ax + fx * 0.08, y + fh * 0.3, az + fz * 0.08, 0xe5e7eb);
      }
    }
    // roof parapet + a water tank
    B.box(W + 0.1, 0.3, D + 0.1, x, h - 0.15, z, 0xf7f1e6);
    if (rnd() < 0.6) B.cyl(0.35, 0.35, 0.8, 10, x + (rnd() - 0.5), h + 0.4, z + (rnd() - 0.5), 0x9ca3af);
  }

  // City ground: warm concrete instead of a park
  B.box(260, 0.2, 200, 0, -0.42, -60, 0x9b8d78);

  // Plaza in front of the arch, then a cross street
  B.box(36, 0.3, 3, 0, -0.15, ROAD_END - 1.5, 0xe9dcc6);
  B.box(120, 0.3, 4.4, 0, -0.16, ROAD_END - 5.2, 0x3a4140);
  for (let x = -40; x <= 40; x += 3) B.box(1.3, 0.02, 0.14, x, 0.0, ROAD_END - 5.2, 0xfcf8f5);
  const BLVD0 = ROAD_END - 7.4;

  // The boulevard carries on toward the sunset (Nguyễn Huệ-style): road, sidewalks,
  // a tree line and street lamps, shophouses on both sides.
  B.box(10, 0.3, 90, 0, -0.16, BLVD0 - 45, 0x3a4140);
  for (let z = BLVD0 - 2; z > BLVD0 - 90; z -= 4) B.box(0.14, 0.02, 1.6, 0, 0.0, z, 0xfcf8f5);
  [-1, 1].forEach((s) => {
    B.box(3.2, 0.32, 90, s * 6.6, -0.12, BLVD0 - 45, 0xcfae8c);
    for (let z = BLVD0 - 3; z > BLVD0 - 88; z -= 7) {
      // shade trees
      B.cyl(0.14, 0.2, 2.4, 7, s * 6.2, 1.0, z, 0x6b4f35);
      B.ball(1.25, s * 6.2, 2.9, z, pick([0x2f6f3e, 0x357a45, 0x2a6438]), { sy: 0.85 });
      B.ball(0.8, s * 6.2 + 0.5, 3.3, z - 0.4, 0x3b8a4c);
      // lamp posts with warm globes
      B.cyl(0.05, 0.06, 3.4, 6, s * 5.2, 1.5, z - 3.5, 0x2f3542);
      B.ball(0.2, s * 5.2, 3.25, z - 3.5, 0xfff1c9, { emissive: 0xffd27a, ei: 1.2 });
    }
    // shophouses lining the boulevard
    let z = BLVD0 - 1.5;
    while (z > BLVD0 - 88) {
      const w = 2.6 + rnd() * 1.6;
      // GEM Center takes the first block on the right
      if (!(s > 0 && z > BLVD0 - 17)) shophouse(s * 9.8, z - w / 2, w - 0.15, 6 + rnd() * 8, s > 0 ? '-x' : '+x');
      z -= w;
    }
  });

  // GEM Center: a cream and glass building on the right corner, floor 5 lit for the party
  {
    const gx = 17;
    const gz = BLVD0 - 9;
    B.box(14, 13, 16, gx, 6.2, gz, 0xf3e7d3);
    for (let f = 0; f < 5; f++) {
      const y = 1.7 + f * 2.4;
      const lit = f === 4;
      B.box(0.1, 1.5, 14, gx - 7.02, y, gz, lit ? 0xc99a4a : 0x35505c, { emissive: lit ? 0xffcf7a : 0x1b2c33, ei: lit ? 1.1 : 0.3 });
      B.box(12, 1.5, 0.1, gx, y, gz + 8.02, lit ? 0xc99a4a : 0x35505c, { emissive: lit ? 0xffcf7a : 0x1b2c33, ei: lit ? 1.1 : 0.3 });
      B.box(0.25, 0.25, 16.2, gx - 7.1, y + 1.05, gz, 0xe0b354);
      B.box(14.2, 0.25, 0.25, gx, y + 1.05, gz + 8.1, 0xe0b354);
    }
    B.box(14.6, 0.6, 16.6, gx, 12.9, gz, 0xe0b354);
    // entrance canopy and columns facing the plaza
    B.box(7, 0.3, 2.4, gx - 3, 3.2, gz + 9, 0xe0b354);
    [-6, -3, 0].forEach((dx) => B.cyl(0.14, 0.14, 3.2, 8, gx + dx, 1.6, gz + 10, 0xfcf8f5));
  }

  // Notre-Dame Cathedral (red brick, twin spires) on the left corner
  {
    const cx = -17;
    const cz = BLVD0 - 12;
    const BRICK = 0xb5523b;
    B.box(9, 8, 14, cx, 3.8, cz, BRICK);
    B.box(9.4, 0.4, 14.4, cx, 7.9, cz, 0x8c3b2a);
    B.cone(6.6, 3.4, 4, cx, 9.7, cz, 0x6b3a2e, { ry: Math.PI / 4, sx: 0.7, sz: 1.45 });
    [-2.8, 2.8].forEach((dx) => {
      B.box(2.6, 13, 2.6, cx + dx, 6.3, cz + 6.2, BRICK);
      B.box(1.2, 1.8, 0.1, cx + dx, 10.2, cz + 7.52, 0x3a2620);
      B.cone(1.6, 5, 4, cx + dx, 15.3, cz + 6.2, 0x55636b, { ry: Math.PI / 4 });
      B.box(0.08, 1.1, 0.08, cx + dx, 18.3, cz + 6.2, 0x2f3542);
      B.box(0.6, 0.08, 0.08, cx + dx, 18.4, cz + 6.2, 0x2f3542);
    });
    B.box(2.2, 3.2, 0.1, cx, 1.6, cz + 7.05, 0x3a2620);
    B.cyl(1, 1, 0.08, 20, cx, 6.2, cz + 7.08, 0xf4e5c2, { rx: Math.PI / 2, emissive: 0xffd27a, ei: 0.4 });
  }

  // Shophouses facing the crossing from beyond both ends of the road
  [-1, 1].forEach((s) => {
    let z = 4;
    while (z > ROAD_END - 3) {
      const w = 2.6 + rnd() * 1.4;
      shophouse(s * 20.5, z - w / 2, w - 0.15, 5 + rnd() * 7, s > 0 ? '-x' : '+x');
      z -= w;
    }
  });

  // Taller blocks behind, so the gap to the skyline is city, not fields
  for (let i = 0; i < 46; i++) {
    const x = (rnd() - 0.5) * 150;
    const z = BLVD0 - 30 - rnd() * 60;
    if (Math.abs(x) < 14) continue;
    const h = 10 + rnd() * 22;
    const w = 5 + rnd() * 6;
    B.box(w, h, w, x, h / 2 - 0.3, z, pick([0xd8cfc0, 0xc8d3d6, 0xe6d6bd, 0xb9c7c2]));
    for (let y = 2.5; y < h - 1; y += 3) {
      if (rnd() < 0.55) B.box(w * 0.86, 0.9, 0.05, x, y, z + w / 2 + 0.03, rnd() < 0.3 ? 0x8a6a3a : 0x4a5d68, rnd() < 0.3 ? { emissive: GLOW, ei: 0.5 } : undefined);
    }
  }

  // Street life on the near curb and the median (well clear of the walking lane)
  function parkedBike(x, z, rot) {
    const c = pick([0xdc2626, 0x2563eb, 0x111827, 0xe5e7eb, 0x16a34a]);
    B.box(1.25, 0.42, 0.4, x, 0.4, z, c, { ry: rot });
    B.box(0.55, 0.12, 0.34, x - Math.cos(rot) * 0.1, 0.68, z + Math.sin(rot) * 0.1, 0x1f2937, { ry: rot });
    [-0.5, 0.5].forEach((d) => B.cyl(0.2, 0.2, 0.1, 10, x + Math.cos(rot) * d, 0.2, z - Math.sin(rot) * d, 0x111827, { rx: Math.PI / 2, ry: rot }));
  }
  [0, 4, -1, 9].forEach((r) => {
    const z = -r * ROW_SIZE;
    [-1, 1].forEach((s) => {
      for (let k = 0; k < 4; k++) if (rnd() < 0.8) parkedBike(s * (11.5 + k * 0.9), z + (rnd() - 0.5) * 0.4, Math.PI / 2 + (rnd() - 0.5) * 0.3);
    });
  });
  // bánh mì cart on the start curb, plastic stools + a low table at the median
  {
    const x = -9.2;
    B.box(1.6, 0.9, 0.8, x, 0.75, 0.2, 0xf3f4f6);
    B.box(1.5, 0.6, 0.7, x, 1.5, 0.2, 0xd7f2ff, { emissive: 0xfff1c9, ei: 0.3 });
    B.box(1.9, 0.12, 1.1, x, 2.0, 0.2, 0xd62f2f);
    [-0.6, 0.6].forEach((d) => B.cyl(0.22, 0.22, 0.1, 12, x + d, 0.22, 0.62, 0x111827, { rx: Math.PI / 2 }));
    for (let i = 0; i < 3; i++) B.box(0.5, 0.1, 0.16, x - 0.4 + i * 0.4, 1.32, 0.2, 0xd9a35b, { rz: 0.1 });
  }
  [[9.6, -4 * ROW_SIZE], [-10.4, -4 * ROW_SIZE], [10.5, 0]].forEach(([x, z]) => {
    B.box(0.8, 0.06, 0.8, x, 0.42, z, 0x2563eb);
    B.cyl(0.04, 0.04, 0.4, 6, x, 0.2, z, 0x2563eb);
    [[0.7, 0], [-0.7, 0], [0, 0.7]].forEach(([dx, dz]) => B.cyl(0.2, 0.17, 0.3, 10, x + dx, 0.15, z + dz, pick([0xdc2626, 0x2563eb])));
    B.cyl(0.07, 0.06, 0.14, 8, x + 0.15, 0.52, z, 0x7a4a2a);
    B.cyl(0.07, 0.06, 0.14, 8, x - 0.2, 0.52, z + 0.1, 0xd6a26a);
  });
  // A coffee umbrella over the median table on the right
  B.cyl(0.04, 0.04, 2.2, 6, 9.6, 1.1, -4 * ROW_SIZE, 0x6b7280);
  B.cone(1.5, 0.6, 8, 9.6, 2.3, -4 * ROW_SIZE, 0xf59e0b);

  // Saigon power poles with bundles of sagging wires along both ends
  [-1, 1].forEach((s) => {
    const px = s * 17.2;
    const poles = [3, -5 * ROW_SIZE, ROAD_END];
    poles.forEach((z) => {
      B.cyl(0.11, 0.14, 7, 7, px, 3.2, z, 0x8b8579);
      B.box(1.4, 0.1, 0.1, px, 6.2, z, 0x6b6459);
      B.box(0.35, 0.5, 0.35, px + 0.25 * s, 5.4, z, 0x4b5563);
    });
    for (let i = 0; i < poles.length - 1; i++) {
      const z0 = poles[i];
      const z1 = poles[i + 1];
      for (let wi = 0; wi < 4; wi++) {
        const off = (wi - 1.5) * 0.25;
        const n = 10;
        for (let j = 0; j < n; j++) {
          const t0 = j / n;
          const t1 = (j + 1) / n;
          const y0 = 6.1 - Math.sin(t0 * Math.PI) * (0.6 + wi * 0.15);
          const y1 = 6.1 - Math.sin(t1 * Math.PI) * (0.6 + wi * 0.15);
          const za = z0 + (z1 - z0) * t0;
          const zb = z0 + (z1 - z0) * t1;
          const len = Math.hypot(zb - za, y1 - y0);
          B.box(0.035, 0.035, len, px + off, (y0 + y1) / 2, (za + zb) / 2, 0x1f2937, { rx: Math.atan2(y1 - y0, za - zb) });
        }
      }
    }
  });

  // A Christmas tree on the plaza (the wedding is on Dec 25)
  {
    const x = -9.6;
    const z = ROAD_END - 1.6;
    B.cyl(0.2, 0.25, 0.8, 8, x, 0.4, z, 0x6b4f35);
    [[1.9, 2.0, 1.6], [1.5, 1.8, 2.7], [1.05, 1.6, 3.7], [0.6, 1.3, 4.6]].forEach(([r, h, y]) => B.cone(r, h, 10, x, y, z, 0x1f6b3a));
    B.ball(0.25, x, 5.4, z, 0xffd54a, { emissive: 0xffc107, ei: 1.4 });
    for (let i = 0; i < 26; i++) {
      const t = i / 26;
      const y = 1.2 + t * 3.6;
      const r = 1.8 * (1 - t) + 0.25;
      const a = i * 2.4;
      const c = [0xff4d4d, 0xffd54a, 0x4da3ff, 0xfff1c9][i % 4];
      B.ball(0.09, x + Math.cos(a) * r, y, z + Math.sin(a) * r, c, { emissive: c, ei: 1.2 });
    }
    // presents under it
    [[0.9, 0xd62f2f], [-0.8, 0x2563eb], [0.2, 0xe0b354]].forEach(([dx, c]) => B.box(0.5, 0.42, 0.5, x + dx, 0.21, z + 1.2, c));
  }

  B.build(scene);

  // Locals: a bánh mì seller and customers, a couple at the coffee table, walkers
  const people = [];
  const addPerson = (x, z, ry, opts, hat) => {
    const p = makePerson(opts);
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    p.scale.setScalar(0.95);
    if (hat) {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.28, 14), new THREE.MeshStandardMaterial({ color: 0xe9d8a6, roughness: 0.8 }));
      h.position.y = 1.78;
      p.add(h);
    }
    scene.add(p);
    people.push({ p, ph: rnd() * 6, base: ry });
    return p;
  };
  addPerson(-9.2, -0.55, 0, { top: 0xfcf8f5, bottom: 0x1f2937, dress: false }, true);
  addPerson(-8.0, 1.2, Math.PI * 0.85, { top: 0x2563eb, bottom: 0x111827 });
  addPerson(-10.6, 1.3, Math.PI * 1.15, { top: 0xdb2777, bottom: 0x1f2937, dress: true, longHair: true });
  addPerson(10.3, -4 * ROW_SIZE + 0.75, Math.PI, { top: 0x16a34a, bottom: 0x1f2937 });
  addPerson(8.9, -4 * ROW_SIZE, Math.PI / 2, { top: 0xf59e0b, bottom: 0x374151, dress: true, longHair: true });
  addPerson(-12.5, -9 * ROW_SIZE, 0.3, { top: 0x0a3d1f, bottom: 0x1f2937, accent: 0xe0b354 });
  addPerson(-11.6, -9 * ROW_SIZE + 0.3, -0.3, { top: 0xe0b354, bottom: 0xfcf8f5, dress: true, longHair: true });

  // Background traffic on the cross street and the boulevard (never near the player)
  const movers = [];
  const bikeMats = [0xdc2626, 0x2563eb, 0xeab308, 0x16a34a, 0xe5e7eb].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }));
  const riderMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
  const helmMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff5c2 });
  function bikeMesh(k) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.45), bikeMats[k % bikeMats.length]);
    b.position.y = 0.35;
    g.add(b);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8), riderMat);
    r.position.y = 0.82;
    g.add(r);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), helmMat);
    h.position.y = 1.24;
    g.add(h);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), lampMat);
    l.position.set(0.62, 0.52, 0);
    g.add(l);
    scene.add(g);
    return g;
  }
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? 1 : -1;
    const m = bikeMesh(i);
    m.position.set(-40 + rnd() * 80, 0, ROAD_END - 5.2 + dir * 0.9);
    m.rotation.y = dir > 0 ? 0 : Math.PI;
    movers.push({ m, axis: 'x', dir, speed: 4 + rnd() * 3, min: -45, max: 45 });
  }
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? 1 : -1;
    const m = bikeMesh(i + 2);
    m.position.set(dir * 2.2, 0, BLVD0 - 5 - rnd() * 80);
    m.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    movers.push({ m, axis: 'z', dir: dir > 0 ? -1 : 1, speed: 4 + rnd() * 3, min: BLVD0 - 88, max: BLVD0 - 2 });
  }

  let t = 0;
  return {
    update(dt) {
      t += dt;
      movers.forEach((v) => {
        const p = v.m.position;
        p[v.axis] += v.dir * v.speed * dt;
        if (p[v.axis] > v.max) p[v.axis] = v.min;
        if (p[v.axis] < v.min) p[v.axis] = v.max;
      });
      people.forEach((o) => {
        o.p.position.y = Math.max(0, Math.sin(t * 2 + o.ph) * 0.03);
        o.p.rotation.y = o.base + Math.sin(t * 0.7 + o.ph) * 0.25;
      });
    }
  };
}

function runCrossStreet3D(stage, ctx) {
  const DURATION = ctx.duration || 20;
  const L = pickLang(ctx, {
    en: {
      title: 'Rush Hour<br />Crossing',
      subtitle: 'Golden hour in District 1! Walk steadily across waves of motorbikes & Grab taxis and reach GEM Center. Traffic builds as rush hour kicks in!',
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
      summary: (n) => `Saigon traffic pro! You crossed the boulevard ${n} time${n === 1 ? '' : 's'}!`
    },
    vi: {
      title: 'Qua Đường<br />Giờ Cao Điểm',
      subtitle: 'Hoàng hôn ở Quận 1! Bước đều qua dòng xe máy và taxi Grab để đến GEM Center. Xe càng lúc càng đông khi vào giờ cao điểm!',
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
      summary: (n) => `Cao thủ qua đường Sài Gòn! Bạn đã băng qua ${n} lần!`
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
      <button type="button" class="fs3d-ctrl" id="cs-left" aria-label="Left" style="font-size:26px;">⬅️</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="cs-up" aria-label="${L.hop}" style="font-size:26px;">⬆️</button>
      <button type="button" class="fs3d-ctrl" id="cs-right" aria-label="Right" style="font-size:26px;">➡️</button>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.016,
    baseFov: 56,
    minAspect: 1.12
  });

  const { scene, camera, renderer, root } = shell;
  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x1b4d32, 0.95));
  const sun = new THREE.DirectionalLight(0xffd28e, 1.6);
  sun.position.set(-10, 22, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
  scene.add(sun);
  scene.add(sun.target);

  addSunsetSkyAndSkyline(scene, -110);

  const ROW_SIZE = 2.2;
  const ROAD_ROWS = [1, 2, 3, 5, 6, 7];

  // The rest of District 1: shophouses, GEM Center, the cathedral, street life
  const district = buildDistrict1Backdrop(scene, ROW_SIZE);


  for (let r = -1; r <= 10; r++) {
    const z = -r * ROW_SIZE;
    const isRoad = ROAD_ROWS.includes(r);
    const isFinish = r >= 8;
    // Asphalt lanes, warm Saigon sidewalk tiles between them, red carpet at GEM Center
    const col = isFinish ? 0xa3242a : isRoad ? 0x3a4140 : 0xcfae8c;

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.3, ROW_SIZE - 0.05),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    strip.position.set(0, -0.15, z);
    strip.receiveShadow = true;
    scene.add(strip);
    if (!isRoad && !isFinish) {
      // Sidewalk tile seams
      for (let x = -15; x <= 15; x += 1.1) {
        const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.03, ROW_SIZE - 0.1), new THREE.MeshBasicMaterial({ color: 0xb8936f }));
        seam.rotation.x = -Math.PI / 2;
        seam.position.set(x, 0.005, z);
        scene.add(seam);
      }
    }
    // Palms & red lanterns lining both sides of the boulevard (like the scooter ride)
    if (r === 0 || r === 4 || r === 9) {
      [-7.6, 7.6].forEach((px) => {
        const palm = makePalm(3.8);
        palm.position.set(px, 0, z);
        shadowize(palm, true, false);
        scene.add(palm);
        const lantern = makeLantern(0.28);
        lantern.position.set(px * 0.84, 2.7, z);
        scene.add(lantern);
      });
    }

    if (isRoad) {
      for (let x = -14; x <= 14; x += 3.0) {
        const dash = new THREE.Mesh(
          new THREE.PlaneGeometry(1.3, 0.14),
          new THREE.MeshBasicMaterial({ color: 0xfcf8f5 })
        );
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.02, z + ROW_SIZE / 2);
        scene.add(dash);
      }
    }

    if (r === 4) {
      scene.add(makeStringLights([-7.4, 3.6, z], [7.4, 3.6, z], 18, 0.6));
    }
  }

  // Grand 3D GEM Center Red Carpet Arch at Row 8!
  const archZ = -8 * ROW_SIZE;
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.4 });
  [-5.2, 5.2].forEach((x) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.5, 0.8), pillarMat);
    p.position.set(x, 2.75, archZ);
    scene.add(p);
  });
  const archSignCanvas = document.createElement('canvas');
  archSignCanvas.width = 512;
  archSignCanvas.height = 88;
  const ag = archSignCanvas.getContext('2d');
  ag.fillStyle = '#0a3d1f';
  ag.fillRect(0, 0, 512, 88);
  ag.strokeStyle = '#e0b354';
  ag.lineWidth = 6;
  ag.strokeRect(5, 5, 502, 78);
  ag.fillStyle = '#fcf8f5';
  ag.font = 'bold 34px Georgia, serif';
  ag.textAlign = 'center';
  ag.textBaseline = 'middle';
  ag.fillText('★ GEM CENTER · FLOOR 5 ★', 256, 44);
  const archBeam = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 1.4, 0.7),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(archSignCanvas) })
  );
  archBeam.position.set(0, 5.1, archZ);
  scene.add(archBeam);

  // Wedding guest in a forest-green suit
  const guest = makePerson({ who: 'minh', top: 0x0a3d1f, bottom: 0x0a2a16, accent: 0xe0b354 });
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
  guest.rotation.y = Math.PI; // walk away from the camera, toward GEM Center
  guest.scale.setScalar(1.05);
  shadowize(guest, true, false);
  scene.add(guest);

  // 3D Vehicles with glowing headlights
  const vehicles = [];
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfff5c2 });
  function makeVehicle(isCar, dir) {
    const g = new THREE.Group();
    if (isCar) {
      const col = Math.random() < 0.5 ? 0x16a34a : 0xffffff;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.75, 1.28),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: 0.2 })
      );
      body.position.y = 0.48;
      g.add(body);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.52, 1.05), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      top.position.y = 1.04;
      g.add(top);
      [-0.4, 0.4].forEach((z) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.24), headLightMat);
        hl.position.set(1.22, 0.52, z);
        g.add(hl);
      });
    } else {
      const bikeCol = [0x168049, 0xdc2626, 0x2563eb, 0xeab308][Math.floor(Math.random() * 4)];
      const bike = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.5, 0.52),
        new THREE.MeshStandardMaterial({ color: bikeCol, roughness: 0.35 })
      );
      bike.position.y = 0.36;
      g.add(bike);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), headLightMat);
      hl.position.set(0.68, 0.56, 0);
      g.add(hl);
      const rider = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.23, 0.58, 8),
        new THREE.MeshStandardMaterial({ color: 0x168049 })
      );
      rider.position.y = 0.86;
      g.add(rider);
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfcf8f5 }));
      helm.position.y = 1.3;
      g.add(helm);
    }
    if (dir < 0) g.rotation.y = Math.PI;
    shadowize(g, true, false);
    return g;
  }

  // Progressive difficulty: every lane starts calm and slow; as time passes (and with
  // each crossing) traffic speeds up and extra bikes/cars join from off-screen.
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
  let shownBusier = false;
  let shownPeak = false;
  function updateTraffic() {
    vehicles.forEach((v) => {
      if (v.on) return;
      const want = v.base + Math.floor(difficulty * (v.max - v.base) + 0.15);
      if (v.rank >= want) return;
      // enter from the edge the lane flows from, only when there is a gap there
      const entry = v.dir > 0 ? -16 : 16;
      const gap = v.halfW * 2 + 2.2;
      const clear = vehicles.every((o) => !o.on || o.row !== v.row || Math.abs(o.mesh.position.x - entry) > gap);
      if (!clear) return;
      v.on = true;
      v.mesh.visible = true;
      v.mesh.position.x = entry;
    });
  }


  const particles = createParticlePool(scene);

  let phase = 'ready';
  let row = 0;
  let col = 0;
  let celebrateT = 0; // jumping for joy at GEM Center before walking back
  let zoomAcc = 0;
  let knockT = 0; // spinning after a bump, before reappearing at the curb
  let dizzyT = 0;
  let maxRowThisPass = 0;
  let score = 0;
  let crossings = 0;
  let hopT = 0;
  let invuln = 0;
  let shake = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function stepMove(dRow, dCol) {
    if (phase !== 'playing' || celebrateT > 0 || knockT > 0) return;
    const nextRow = Math.max(0, Math.min(8, row + dRow));
    const nextCol = Math.max(-2, Math.min(2, col + dCol));
    if (nextRow === row && nextCol === col) return;
    row = nextRow;
    col = nextCol;
    hopT = 1;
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
      const at = new THREE.Vector3(col * 1.8, 2.2, -row * ROW_SIZE - 0.6);
      [0xf5d27a, 0xf472b6, 0x38bdf8, 0x4ade80, 0xffffff].forEach((c) => particles.burst(at, c, 12));
      celebrateT = 0.75;
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.fx.loop('traffic', 1);
  });

  root.querySelector('#cs-up').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(1, 0); });
  root.querySelector('#cs-left').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, -1); });
  root.querySelector('#cs-right').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, 1); });

  let swipeStart = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { if (phase === 'playing') swipeStart = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!swipeStart || phase !== 'playing') return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) stepMove(0, dx > 0 ? 1 : -1);
    else stepMove(1, 0);
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.code === 'Space') { e.preventDefault(); stepMove(1, 0); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); stepMove(0, -1); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); stepMove(0, 1); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());

    // Traffic always flows even behind Start Card!
    if (phase === 'playing') {
      const t = Math.min(1, (performance.now() - startTime) / 1000 / DURATION);
      difficulty = Math.min(1, t * 0.8 + crossings * 0.15);
      // traffic getting busier: a few horns and the traffic lights change
      if (!shownBusier && difficulty >= 0.4) {
        shownBusier = true;
        shell.fx.sound.honk();
        setTimeout(() => shell.fx.sound.honk(), 260);
      }
      if (!shownPeak && difficulty >= 0.8) {
        shownPeak = true;
        [0, 220, 480, 700].forEach((ms) => setTimeout(() => shell.fx.sound.honk(), ms));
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
      if (v.mesh.position.x > 16) v.mesh.position.x = -16;
      if (v.mesh.position.x < -16) v.mesh.position.x = 16;

      if (phase === 'playing' && invuln <= 0 && knockT <= 0 && celebrateT <= 0 && v.row === row && Math.abs(v.mesh.position.x - guest.position.x) < v.halfW + 0.36) {
        // Hit by any vehicle: honk, a puff of smoke and a spin, then back at the
        // starting curb, dazed. Rows already walked this pass don't score again.
        shake = 0.3;
        knockT = 0.5;
        shell.fx.sound.screech();
        shell.fx.sound.honk();
        setTimeout(() => shell.fx.sound.poof(), 150);
        particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xd6d3d1, 16);
        particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0x9ca3af, 10);
      }
    });


    if (knockT > 0) {
      knockT -= dt;
      guest.rotation.y += dt * 26;
      if (knockT <= 0) {
        particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xd6d3d1, 10);
        row = 0;
        col = 0;
        hopT = 0;
        guest.position.set(0, 0, 0);
        guest.rotation.y = Math.PI; // face GEM Center again
        invuln = 1.0;
        dizzyT = 1.1;
      }
    }
    if (celebrateT > 0) {
      celebrateT -= dt;
      guest.position.y = Math.abs(Math.sin(celebrateT * 12)) * 0.9;
      guest.rotation.y = Math.sin(celebrateT * 20) * 0.4;
      if (celebrateT <= 0) {
        row = 0;
        maxRowThisPass = 0;
        guest.rotation.y = Math.PI; // face GEM Center again
      }
    }
    dizzyStars.visible = dizzyT > 0;
    if (dizzyT > 0) {
      dizzyT -= dt;
      dizzyStars.position.set(guest.position.x, 2.45, guest.position.z);
      dizzyStars.rotation.y += dt * 7;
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
      }
    }

    const camX = guest.position.x * 0.35 + (isPortrait() ? 0.6 : 2.6);
    camera.position.x += (camX - camera.position.x) * Math.min(1, dt * 6);
    camera.position.y = 7.4;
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
  const DURATION = ctx.duration || 20;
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
      summary: (h, m) => `Dance-floor star! ${h} beats hit with a ${m}x max combo!`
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
      summary: (h, m) => `Ngôi sao sàn nhảy! Trúng ${h} nhịp, combo cao nhất x${m}!`
    }
  });
  const LANE_X = [-1.75, 0, 1.75];
  const HIT_Z = 2.0;
  const SPAWN_Z = -30;
  const NOTE_SPEED = 14.5;

  const shell = createFullScreen3D(stage, ctx, {
    badge: 'Castor Hall Dance Floor',
    title: L.title,
    subtitle: L.subtitle,
    legendHtml: L.legend,
    startBtnLabel: L.start,
    statEmoji: '🔥',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--cyan" data-lane="0" aria-label="${L.lanes[0]}" style="font-size:24px;">⭐</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" data-lane="1" aria-label="${L.lanes[1]}" style="font-size:24px;">⭐</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--pink" data-lane="2" aria-label="${L.lanes[2]}" style="font-size:24px;">⭐</button>
    `,
    bgHex: 0x24122a,
    fogDensity: 0.03,
    baseFov: 56,
    minAspect: 1.12
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 4.7, 7.8);
  camera.lookAt(0, 0.6, -9.0);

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
      if (['classic', 'ballroom', 'garden', 'swing'].includes(v)) return v;
    } catch (_) {}
    return 'ballroom'; // owner's pick
  })();
  buildDanceSetting(scene, DV);

  scene.add(new THREE.HemisphereLight(0xffe2c4, 0x1a0c1c, 1.05));
  const warmFill = new THREE.PointLight(0xffb86b, 5, 30, 1.4);
  warmFill.position.set(0, 4.5, 2.5);
  scene.add(warmFill);
  const stageLight = new THREE.PointLight(0xf5d27a, 3.6, 55);
  stageLight.position.set(0, 7.5, -8);
  scene.add(stageLight);

  // Glossy dark emerald dance runway
  const runway = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.2, 40), runwayMaterial(DV));
  runway.position.set(0, -0.1, -13);
  scene.add(runway);

  // Golden side rails & glowing lane dividers
  const railMat = new THREE.MeshBasicMaterial({ color: 0xe0b354 });
  [-3.0, 3.0].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 40), railMat);
    rail.position.set(x, 0.08, -13);
    scene.add(rail);
  });
  [-0.88, 0.88].forEach((x) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 40), new THREE.MeshBasicMaterial({ color: 0x2e7d54 }));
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
  for (let z = -2; z >= -28; z -= 4.2) {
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
  for (let z = -1.5, i = 0; z >= -26; z -= 2.2, i++) {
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
  for (let z = -4; z >= -26; z -= 7) {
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
    scene.add(cone);
    return cone;
  });

  // Glowing hit rings at HIT_Z
  const laneColors = [0x38bdf8, 0xf5c84c, 0xf472b6];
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
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
  function popStar(lane) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), starMat);
    m.position.set(LANE_X[lane], 0.7, HIT_Z);
    scene.add(m);
    starPops.push({ m, life: 0.6 });
  }

  const MELODY = [261.6, 329.6, 392.0, 440.0, 523.2, 440.0, 392.0, 329.6];
  const BEAT_PATTERN = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 0, 2];
  const BEAT_MS = 450;

  let phase = 'ready';
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let hits = 0;
  let beatCount = -1;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function spawnBeat(idx) {
    const lane = BEAT_PATTERN[idx % BEAT_PATTERN.length];
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.48, 0),
      new THREE.MeshStandardMaterial({
        color: laneColors[lane],
        emissive: laneColors[lane],
        emissiveIntensity: 0.65,
        metalness: 0.3,
        roughness: 0.15
      })
    );
    mesh.position.set(LANE_X[lane], 0.48, SPAWN_Z);
    scene.add(mesh);
    notes.push({ lane, mesh, hit: false, missed: false });

    if (ctx.playTone) {
      ctx.playTone(MELODY[idx % MELODY.length] * 0.5, 0.09, 'triangle', 0.075, 0);
    }
    // a swing drum groove under the melody: kick on the beat, hi-hat and claps between
    shell.fx.sound.kick();
    setTimeout(() => shell.fx.sound.hat(), BEAT_MS / 2);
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

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rel = e.clientX / window.innerWidth;
    triggerLane(rel < 0.33 ? 0 : rel < 0.67 ? 1 : 2);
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
    crowd.forEach((c) => {
      c.mesh.position.y = Math.abs(Math.sin(t * 6.98 + c.phase)) * 0.12 * groove;
      c.mesh.rotation.z = Math.sin(t * 3.49 + c.phase) * 0.06 * groove;
    });

    // on a streak the rings glow brighter and sit a little bigger
    const hot = Math.min(1, combo / 10);
    hitRings.forEach((r, idx) => {
      const base = 1 + hot * 0.12;
      if (padPulse[idx] > 0) {
        padPulse[idx] = Math.max(0, padPulse[idx] - dt * 6);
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

      if (elapsed < DURATION - 2.0) {
        const idx = Math.floor((now - startTime) / BEAT_MS);
        if (idx > beatCount) {
          beatCount = idx;
          spawnBeat(idx);
        }
      }

      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        if (n.hit) {
          notes.splice(i, 1);
          continue;
        }
        n.mesh.position.z += NOTE_SPEED * dt;
        n.mesh.rotation.y += dt * 3.8;
        n.mesh.rotation.x += dt * 2.2;

        if (!n.missed && n.mesh.position.z > HIT_Z + 2.6) {
          n.missed = true;
          combo = 0;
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
