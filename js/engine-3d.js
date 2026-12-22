/**
 * Shared Full-Bleed 3D Engine & Art Helpers (Sunset Scooter Style)
 * Imported by js/games-3d-adventures.js and js/games-3d-romance.js
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

export { THREE };

export function isPortrait() {
  return window.innerHeight > window.innerWidth;
}

export function applyResponsiveFov(camera, baseFov, minAspect = 1.12) {
  const aspect = Math.max(0.42, camera.aspect);
  if (aspect < minAspect) {
    const baseRad = THREE.MathUtils.degToRad(baseFov);
    const neededTanH = Math.tan(baseRad / 2) * minAspect;
    const newFovRad = 2 * Math.atan(neededTanH / aspect);
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(newFovRad), baseFov, 84);
  } else {
    camera.fov = baseFov;
  }
  camera.updateProjectionMatrix();
}

export function addGradientSky(scene, topHex, midHex, lowHex, sunHex = 0xffe9a6, sunPos = [0, 22, -135]) {
  const skyGeo = new THREE.SphereGeometry(185, 24, 16);
  const pos = skyGeo.attributes.position;
  const colors = [];
  const cTop = new THREE.Color(topHex);
  const cMid = new THREE.Color(midHex);
  const cLow = new THREE.Color(lowHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 185;
    if (y > 0.22) tmp.copy(cMid).lerp(cTop, Math.min(1, (y - 0.22) / 0.55));
    else tmp.copy(cLow).lerp(cMid, Math.max(0, y / 0.22));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));

  if (sunHex !== null && sunPos) {
    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(14, 32),
      new THREE.MeshBasicMaterial({ color: sunHex, fog: false })
    );
    sun.position.set(sunPos[0], sunPos[1], sunPos[2]);
    scene.add(sun);
  }
}

export function addSaigonSkyline(scene, skylineZ = -115) {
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
    [-10, 34, 6.5, 6.5],
    [14, 24, 8, 8],
    [27, 46, 7.5, 7.5],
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

export function addMountainRange(scene, z = -110, rockHex = 0x455a64, snowCap = true) {
  const rockMat = new THREE.MeshStandardMaterial({ color: rockHex, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.55 });
  const peaks = [
    [-56, 28, 22],
    [-32, 38, 24],
    [-8, 30, 20],
    [16, 44, 26],
    [42, 34, 24],
    [64, 26, 20]
  ];
  peaks.forEach(([x, h, r]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), rockMat);
    m.position.set(x, h / 2 - 4, z);
    scene.add(m);
    if (snowCap) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.38, h * 0.36, 6), snowMat);
      cap.position.set(x, h - h * 0.18 - 3.9, z);
      scene.add(cap);
    }
  });
}

export function makeLabelSprite(text, bgColor = 'rgba(10,61,31,0.92)', textColor = '#fcf8f5', scaleX = 1.65) {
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
  g.font = 'bold 23px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(scaleX, scaleX * 0.25, 1);
  return sprite;
}

export function createParticlePool(scene) {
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

// 3-2-1 before every game: one number per step (also used by games-3d-pack.js's shell)
export const COUNTDOWN_FROM = 3;
export const COUNTDOWN_STEP_MS = 750;
// Games that teach their moves during the 3-2-1 (one gesture hint per number) count slower.
export const HINT_STEP_MS = 1150;

// Wordless gesture hints shown during the 3-2-1 (owner: show, don't tell): a finger taps
// or swipes, and the half of the screen it acts on can light up. kinds: 'tap-left',
// 'tap-right', 'swipe-left', 'swipe-right'; opts.tint = { left, right } CSS colours.
// Styles: .g-hint in css/game.css.
export function makeGestureHint(root) {
  const el = document.createElement('div');
  el.className = 'g-hint';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="g-hint-half g-hint-half--l"></div><div class="g-hint-half g-hint-half--r"></div>' +
    '<div class="g-hint-trail"></div><div class="g-hint-ripple"></div><div class="g-hint-ripple g-hint-ripple--2"></div>' +
    '<div class="g-hint-finger">👆</div>';
  root.appendChild(el);
  const [halfL, halfR] = el.querySelectorAll('.g-hint-half');
  return {
    show(kind, opts = {}) {
      el.className = 'g-hint';
      void el.offsetWidth; // restart the animations
      el.className = `g-hint is-${kind}`;
      const tint = opts.tint || {};
      halfL.style.background = tint.left || '';
      halfR.style.background = tint.right || '';
    },
    remove() {
      el.remove();
    }
  };
}

export function createFullScreen3D(stage, ctx, opts) {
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
    minAspect = 1.12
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
  renderer.shadowMap.enabled = !isPortrait();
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
    // opts.stepMs: a slower count for games that show a gesture hint on each number;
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

// ----------------------------------------------------------------------------
// SOUND KIT: every game sound is synthesised here with Web Audio (tones plus
// filtered noise), so nothing has to be downloaded and nothing has words.
// ----------------------------------------------------------------------------
let _audio = null;
let _master = null;
let _noiseBuf = null;
function audio() {
  if (!_audio) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    _audio = new C();
    _master = _audio.createGain();
    _master.gain.value = 0.9;
    _master.connect(_audio.destination);
    const len = _audio.sampleRate * 2;
    _noiseBuf = _audio.createBuffer(1, len, _audio.sampleRate);
    const d = _noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  if (_audio.state === 'suspended') _audio.resume().catch(() => {});
  return _audio;
}

function soundAllowed(ctx) {
  if (ctx && typeof ctx.isSoundEnabled === 'function') return !!ctx.isSoundEnabled();
  try {
    return localStorage.getItem('minhThyGameSound') !== 'off';
  } catch (_) {
    return true;
  }
}

function makeSoundKit(checkEnabled = () => soundAllowed()) {
  // a tone with an attack/decay envelope and an optional pitch slide
  function tone(freq, dur = 0.12, type = 'sine', vol = 0.1, delay = 0, slideTo = null) {
    if (!checkEnabled()) return;
    const a = audio();
    if (!a) return;
    const t = a.currentTime + delay;
    const o = a.createOscillator();
    const g = a.createGain();
    g.gain.value = 0; // silent until the envelope starts (no click)
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(_master);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  // a burst of filtered noise (whooshes, thunks, crashes, scratches)
  function noise(dur = 0.2, vol = 0.1, delay = 0, { type = 'bandpass', freq = 1000, freqTo = null, q = 1 } = {}) {
    if (!checkEnabled()) return;
    const a = audio();
    if (!a) return;
    const t = a.currentTime + delay;
    const src = a.createBufferSource();
    src.buffer = _noiseBuf;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (freqTo) f.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t + dur);
    f.Q.value = q;
    const g = a.createGain();
    g.gain.value = 0; // silent until the envelope starts (no click)
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(_master);
    src.start(t, Math.random());
    src.stop(t + dur + 0.03);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);

  const kit = {
    wake() {
      if (checkEnabled()) audio();
    },
    // ---- general ----
    // 3-2-1 countdown beep (go() is the higher "start" note after it)
    count() {
      tone(523, 0.12, 'triangle', 0.08);
    },
    go() {
      tone(660, 0.1, 'triangle', 0.08);
      tone(990, 0.16, 'triangle', 0.08, 0.07);
    },
    finish(win = true) {
      const notes = win ? [523, 659, 784, 1047] : [392, 349, 311, 262];
      notes.forEach((n, i) => tone(n, i === 3 ? 0.5 : 0.16, 'triangle', 0.11, i * 0.12));
      if (win) noise(0.6, 0.04, 0.36, { type: 'highpass', freq: 5000 });
    },
    pop() {
      tone(420, 0.07, 'sine', 0.16, 0, 900);
    },
    sparkle(big = false) {
      tone(1320, 0.1, 'triangle', 0.06);
      tone(1760, 0.14, 'triangle', 0.05, 0.05);
      if (big) tone(2350, 0.2, 'triangle', 0.045, 0.1);
    },
    chime(level = 1) {
      for (let i = 0; i < 3; i++) tone(523 * Math.pow(1.26, i + level - 1), 0.16, 'triangle', 0.1, i * 0.07);
    },
    whoosh(len = 0.28) {
      noise(len, 0.5, 0, { freq: 400, freqTo: 2400, q: 1.4 });
    },
    swish() {
      noise(0.16, 0.4, 0, { freq: 2400, freqTo: 900, q: 1.2 });
    },
    step() {
      noise(0.05, 0.25, 0, { type: 'lowpass', freq: 900 });
      tone(rnd(160, 200), 0.05, 'sine', 0.06);
    },
    boing() {
      tone(180, 0.22, 'sine', 0.09, 0, 520);
    },
    thud() {
      tone(70, 0.3, 'sine', 0.24, 0, 45);
      noise(0.12, 0.15, 0, { type: 'lowpass', freq: 300 });
    },
    land() {
      tone(110, 0.12, 'sine', 0.1, 0, 70);
      noise(0.08, 0.15, 0, { type: 'lowpass', freq: 600 });
    },
    bonk() {
      tone(240, 0.08, 'square', 0.06, 0, 160);
      tone(110, 0.28, 'sine', 0.2, 0.02, 70);
    },
    ting() {
      tone(1568, 0.3, 'sine', 0.07);
      tone(2093, 0.34, 'sine', 0.045, 0.02);
      tone(3136, 0.2, 'sine', 0.02, 0.02);
    },
    clang() {
      // bright metal: inharmonic partials
      [523, 1187, 1873, 2711].forEach((f, i) => tone(f * rnd(0.97, 1.03), 0.35 - i * 0.05, 'sine', 0.045 - i * 0.008));
      noise(0.05, 0.03, 0, { type: 'highpass', freq: 3000 });
    },
    clatter() {
      for (let i = 0; i < 4; i++) {
        tone(rnd(900, 1800), 0.08, 'square', 0.012, i * rnd(0.05, 0.09));
        noise(0.04, 0.05, i * 0.07, { type: 'highpass', freq: 2500 });
      }
    },
    crunch() {
      noise(0.22, 0.45, 0, { type: 'lowpass', freq: 1400, freqTo: 300 });
      for (let i = 0; i < 3; i++) noise(0.04, 0.25, rnd(0, 0.15), { freq: rnd(1500, 3000), q: 3 });
    },
    crash() {
      // wood splintering
      noise(0.5, 0.4, 0, { type: 'lowpass', freq: 2200, freqTo: 250 });
      for (let i = 0; i < 6; i++) noise(0.05, 0.25, rnd(0, 0.35), { freq: rnd(1200, 3500), q: 4 });
      tone(80, 0.4, 'sine', 0.2, 0, 50);
    },
    boom() {
      noise(0.5, 0.2, 0, { type: 'lowpass', freq: 900, freqTo: 80 });
      tone(90, 0.45, 'sine', 0.25, 0, 35);
    },
    explosion() {
      noise(1.4, 0.32, 0, { type: 'lowpass', freq: 2600, freqTo: 60 });
      tone(70, 1.0, 'sine', 0.3, 0, 28);
      for (let i = 0; i < 8; i++) noise(0.08, 0.06, rnd(0.1, 0.9), { freq: rnd(600, 2400), q: 2 });
    },
    drum() {
      for (let i = 0; i < 6; i++) {
        tone(i % 2 ? 95 : 72, 0.22, 'sine', 0.22, i * 0.17, 50);
        noise(0.06, 0.05, i * 0.17, { type: 'lowpass', freq: 400 });
      }
    },
    cheer() {
      // a little crowd: a swell of noise plus happy whistles
      noise(1.0, 0.25, 0, { freq: 1300, q: 0.6 });
      for (let i = 0; i < 6; i++) tone(rnd(900, 1500), 0.16, 'sine', 0.04, rnd(0, 0.6), rnd(1600, 2200));
    },
    clap() {
      for (let i = 0; i < 3; i++) noise(0.05, 0.3, i * 0.012, { freq: 1600, q: 0.9 });
    },
    giggle() {
      // a manic "hee-hee-hee-hee-HAH!": fast, high and climbing
      for (let i = 0; i < 7; i++) {
        const f = 520 + i * 35 + (i % 2) * 40;
        tone(f, 0.07, 'triangle', 0.05, i * 0.09, f * 1.15);
        tone(f * 2, 0.07, 'sine', 0.02, i * 0.09, f * 2.2);
        noise(0.05, 0.04, i * 0.09, { freq: 2400, q: 2 });
      }
      tone(760, 0.22, 'triangle', 0.06, 0.66, 980);
      noise(0.18, 0.05, 0.66, { freq: 2000, q: 1.5 });
    },
    cackle() {
      // a cartoon villain's "mwa-ha-ha-ha!": a low "mwa", then laughs that climb and fall
      tone(150, 0.28, 'sawtooth', 0.05, 0, 190);
      noise(0.28, 0.05, 0, { freq: 700, q: 2 });
      [0, 1, 2, 3, 4].forEach((i) => {
        const f = 230 + (i < 3 ? i * 14 : (5 - i) * 10);
        tone(f, 0.12, 'sawtooth', 0.06, 0.36 + i * 0.17, f * 0.85);
        tone(f * 2.02, 0.12, 'square', 0.018, 0.36 + i * 0.17, f * 1.7);
        noise(0.08, 0.06, 0.36 + i * 0.17, { freq: 1200, q: 1.5 });
      });
    },
    honk() {
      tone(415, 0.26, 'square', 0.045);
      tone(330, 0.26, 'square', 0.045);
    },
    beep() {
      // a scooter's tinny horn
      tone(880, 0.09, 'square', 0.06);
      tone(880, 0.09, 'square', 0.06, 0.13);
    },
    screech() {
      tone(1800, 0.35, 'sawtooth', 0.04, 0, 1100);
      noise(0.35, 0.3, 0, { freq: 2500, q: 6 });
    },
    zoom() {
      // a motorbike buzzing past
      tone(rnd(130, 170), 0.5, 'sawtooth', 0.05, 0, rnd(80, 100));
      noise(0.4, 0.15, 0, { freq: 700, freqTo: 350, q: 1 });
    },
    poof() {
      noise(0.3, 0.4, 0, { freq: 800, freqTo: 200, q: 0.8 });
    },
    miss() {
      tone(150, 0.16, 'sine', 0.14, 0, 110);
    },
    // ---- Timber! ----
    chop() {
      tone(rnd(150, 180), 0.12, 'sine', 0.2, 0, 90);
      noise(0.09, 0.3, 0, { freq: rnd(900, 1300), q: 1.6 });
    },
    rustle() {
      for (let i = 0; i < 3; i++) noise(0.12, 0.12, i * 0.05, { type: 'highpass', freq: 2200 });
    },
    // forest critters (Timber!)
    tweet() {
      // a startled little bird: quick rising chirps
      for (let i = 0; i < 3; i++) tone(rnd(2700, 3300), 0.06, 'sine', 0.06, i * 0.075, rnd(3900, 4500));
    },
    flap() {
      for (let i = 0; i < 6; i++) noise(0.05, 0.1, i * 0.055, { freq: 700, q: 1.1 });
    },
    slice() {
      // a sharp "shing"
      noise(0.14, 0.3, 0, { type: 'highpass', freq: 3000, freqTo: 7000 });
      tone(2300, 0.22, 'triangle', 0.05, 0, 3600);
    },
    plop() {
      // cartoon meat landing on the ground
      tone(rnd(220, 280), 0.13, 'sine', 0.17, 0, rnd(110, 140));
      noise(0.06, 0.12, 0, { type: 'lowpass', freq: 600 });
    },
    // ---- garden ----
    squeak() {
      tone(rnd(1300, 1700), 0.12, 'sine', 0.1, 0, rnd(2200, 2600));
      tone(rnd(1600, 2000), 0.1, 'sine', 0.09, 0.1, rnd(2400, 2900));
    },
    chitter() {
      for (let i = 0; i < 4; i++) tone(rnd(1800, 2600), 0.04, 'square', 0.07, i * 0.05);
    },
    scratch() {
      noise(0.08, 0.22, 0, { freq: rnd(1800, 2600), q: 2 });
    },
    harvest() {
      tone(520, 0.08, 'sine', 0.14, 0, 1040);
      tone(1046, 0.16, 'triangle', 0.06, 0.06);
      tone(1318, 0.2, 'triangle', 0.05, 0.12);
    },
    // ---- His & Hers ----
    heart() {
      tone(660, 0.1, 'triangle', 0.09);
      tone(880, 0.12, 'triangle', 0.08, 0.06);
      tone(1320, 0.18, 'sine', 0.05, 0.12);
    },
    oops() {
      tone(300, 0.2, 'triangle', 0.08, 0, 180);
      tone(220, 0.25, 'triangle', 0.07, 0.14, 150);
    },
    // ---- dance ----
    kick() {
      tone(130, 0.16, 'sine', 0.22, 0, 45);
    },
    hat() {
      noise(0.04, 0.14, 0, { type: 'highpass', freq: 7000 });
    },
    // looping background sounds
    loop(name, vol = 1) {
      if (!checkEnabled()) return { level() {}, stop() {} };
      const a = audio();
      if (!a) return { level() {}, stop() {} };
      const out = a.createGain();
      out.gain.value = 0;
      out.connect(_master);
      const nodes = [];
      const timers = [];
      const noiseLoop = (type, freq, q, level) => {
        const src = a.createBufferSource();
        src.buffer = _noiseBuf;
        src.loop = true;
        const f = a.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = a.createGain();
        g.gain.value = level;
        src.connect(f);
        f.connect(g);
        g.connect(out);
        src.start();
        nodes.push(src);
        return { f, g };
      };
      if (name === 'waves') {
        // the bay at Crissy Field: slow swelling surf, the odd gull
        const w = noiseLoop('lowpass', 600, 0.5, 0.25);
        const lfo = a.createOscillator();
        const lg = a.createGain();
        lfo.frequency.value = 0.12;
        lg.gain.value = 0.22;
        lfo.connect(lg);
        lg.connect(w.g.gain);
        lfo.start();
        nodes.push(lfo);
        timers.push(setInterval(() => {
          if (Math.random() < 0.5) {
            tone(rnd(1200, 1500), 0.25, 'sine', 0.025 * vol, 0, rnd(800, 950));
            tone(rnd(1200, 1500), 0.3, 'sine', 0.02 * vol, 0.3, rnd(800, 950));
          }
        }, 3200));
      } else if (name === 'traffic') {
        // Saigon street: a hum of engines and the odd horn
        noiseLoop('lowpass', 220, 0.7, 0.35);
        noiseLoop('bandpass', 900, 0.8, 0.06);
        timers.push(setInterval(() => {
          if (Math.random() < 0.55) (Math.random() < 0.5 ? kit.beep : kit.zoom)();
        }, 1500));
      } else if (name === 'engine') {
        // the squirrel tank: deep rumble
        const r = noiseLoop('lowpass', 140, 1.2, 0.6);
        const o = a.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = 48;
        const og = a.createGain();
        og.gain.value = 0.05;
        const of = a.createBiquadFilter();
        of.type = 'lowpass';
        of.frequency.value = 220;
        o.connect(of);
        of.connect(og);
        og.connect(out);
        o.start();
        nodes.push(o);
        void r;
      } else if (name === 'birds') {
        // a quiet forest: wind in the pines and birdsong
        noiseLoop('bandpass', 500, 0.4, 0.08);
        timers.push(setInterval(() => {
          if (Math.random() < 0.7) {
            const base = rnd(2200, 3400);
            const n = 2 + Math.floor(Math.random() * 3);
            for (let i = 0; i < n; i++) tone(base * rnd(0.9, 1.1), 0.07, 'sine', 0.025 * vol, i * 0.09, base * 1.3);
          }
        }, 1800));
      } else if (name === 'crowd') {
        // a room full of guests chatting
        noiseLoop('bandpass', 700, 0.6, 0.18);
        noiseLoop('bandpass', 1500, 0.8, 0.06);
      } else if (name === 'yard') {
        // a calm backyard: a breeze and a few birds
        noiseLoop('bandpass', 420, 0.4, 0.06);
        timers.push(setInterval(() => {
          if (Math.random() < 0.5) tone(rnd(2600, 3300), 0.08, 'sine', 0.02 * vol, 0, rnd(3400, 3900));
        }, 2300));
      }
      out.gain.setTargetAtTime(0.5 * vol, a.currentTime, 0.4);
      return {
        level(v) {
          out.gain.setTargetAtTime(0.5 * v, a.currentTime, 0.3);
        },
        stop() {
          timers.forEach(clearInterval);
          try {
            out.gain.setTargetAtTime(0, a.currentTime, 0.15);
            setTimeout(() => {
              nodes.forEach((n) => {
                try {
                  n.stop();
                } catch (_) {}
              });
              out.disconnect();
            }, 600);
          } catch (_) {}
        }
      };
    }
  };
  return kit;
}


// ----------------------------------------------------------------------------
// Feedback without words (the owner wants no pop-up text: it isn't kid- or
// language-friendly). Sounds, a screen flash / tint / shake, and an emoji icon
// that sits next to the score.
// ----------------------------------------------------------------------------
export function installShellFx(root, ctx) {
  const viewport = root.querySelector('.fs3d-viewport');
  const stats = root.querySelector('.fs3d-stats');
  const icon = document.createElement('span');
  icon.className = 'fs3d-icon';
  icon.hidden = true;
  if (stats) stats.insertBefore(icon, stats.children[1] || null);
  const flashEl = document.createElement('div');
  flashEl.className = 'fs3d-flash';
  root.appendChild(flashEl);
  const tintEl = document.createElement('div');
  tintEl.className = 'fs3d-tint';
  root.appendChild(tintEl);
  let iconTimer = null;
  let shakeTimer = null;

  const sound = makeSoundKit(() => soundAllowed(ctx));
  const loops = [];
  // Unlock AudioContext immediately while inside the Start/Continue user gesture (iOS Safari)
  sound.wake();
  // tapping anywhere wakes the audio up (phones need a gesture)
  root.addEventListener('pointerdown', () => sound.wake(), { passive: true });

  return {
    sound,
    // a looping background sound ('waves' | 'traffic' | 'engine' | 'birds' | 'crowd'); returns { stop, level }
    loop(name, vol = 1) {
      const h = sound.loop(name, vol);
      if (h) loops.push(h);
      return h;
    },
    // a persistent emoji beside the score (null hides it); level grows it
    setIcon(emoji, level = 1) {
      clearTimeout(iconTimer);
      if (!emoji) {
        icon.hidden = true;
        return;
      }
      if (icon.textContent !== emoji || icon.hidden) {
        icon.classList.remove('is-pop');
        void icon.offsetWidth;
        icon.classList.add('is-pop');
      }
      icon.textContent = emoji;
      icon.style.setProperty('--lvl', String(level));
      icon.hidden = false;
    },
    // pop an emoji beside the score for a moment
    pulseIcon(emoji, ms = 1500) {
      this.setIcon(emoji, 1.4);
      iconTimer = setTimeout(() => (icon.hidden = true), ms);
    },
    flash(color = 'rgba(255,255,255,0.55)', ms = 260) {
      flashEl.style.transition = 'none';
      flashEl.style.background = color;
      flashEl.style.opacity = '1';
      void flashEl.offsetWidth;
      flashEl.style.transition = `opacity ${ms}ms ease-out`;
      flashEl.style.opacity = '0';
    },
    tint(color = null) {
      tintEl.style.background = color || 'transparent';
      tintEl.style.opacity = color ? '1' : '0';
    },
    shake(ms = 320) {
      if (!viewport) return;
      clearTimeout(shakeTimer);
      viewport.classList.remove('is-shake');
      void viewport.offsetWidth;
      viewport.classList.add('is-shake');
      shakeTimer = setTimeout(() => viewport.classList.remove('is-shake'), ms);
    },
    dispose() {
      clearTimeout(iconTimer);
      clearTimeout(shakeTimer);
      loops.splice(0).forEach((h) => h.stop());
    }
  };
}

// Little gold stars that circle a character's head after a bump.
export function makeDizzyStars(radius = 0.38) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffd84a });
  for (let i = 0; i < 3; i++) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat);
    const a = (i / 3) * Math.PI * 2;
    star.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    g.add(star);
  }
  g.visible = false;
  return g;
}


// ============================================================================
// SAIGON SUNSET LOOK (matches Saigon Sunset Scooter): warm haze that melts into
// the sky, golden key light with soft shadows, and reusable scenery props.
// ============================================================================
export const SUNSET = { top: 0x183446, mid: 0xd96b6b, low: 0xf7c580, fog: 0xf2b57c, sun: 0xffe9a6 };

export function applySunsetLook(scene, renderer, opts = {}) {
  const { fogDensity = 0.012, sunPos = [16, 26, -34], shadowExtent = 16, sky = true, skySunPos = [0, 20, -150] } = opts;
  scene.background = new THREE.Color(SUNSET.fog);
  scene.fog = new THREE.FogExp2(SUNSET.fog, fogDensity);
  if (!isPortrait()) renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const hemi = new THREE.HemisphereLight(0xffe9c7, 0x1b4d32, 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd28e, 1.65);
  sun.position.set(sunPos[0], sunPos[1], sunPos[2]);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -shadowExtent,
    right: shadowExtent,
    top: shadowExtent,
    bottom: -shadowExtent,
    near: 1,
    far: 140
  });
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  if (sky) addGradientSky(scene, SUNSET.top, SUNSET.mid, SUNSET.low, SUNSET.sun, skySunPos);
  return { hemi, sun };
}

export function shadowize(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast && !o.userData.noCastShadow;
      o.receiveShadow = receive && !o.userData.noReceiveShadow;
    }
  });
  return obj;
}

const _std = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, extra));

// Layered low-poly pine (three stacked cones)
export function makePine(height = 4, color = 0x1f5a35) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * height / 4, 0.18 * height / 4, height * 0.3, 6), _std(0x5c3c24));
  trunk.position.y = height * 0.15;
  g.add(trunk);
  const leaf = _std(color, { roughness: 0.85, flatShading: true });
  [
    [0.42, 0.42, 0.34],
    [0.34, 0.36, 0.56],
    [0.24, 0.3, 0.76]
  ].forEach(([r, h, y]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(height * r, height * h, 7), leaf);
    cone.position.y = height * y;
    g.add(cone);
  });
  return g;
}

// Round fluffy broadleaf tree (cluster of spheres)
// The garden game's squirrel (Thy's Garden Defense), shared so other games can reuse the
// exact same critter (Swing Into It's backyard party guests). Faces +z, about 1.2 tall.
// coat: { fur, belly } colours (default the garden game's red-brown squirrel)
export function makeSquirrel(coat = {}) {
  const g = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: coat.fur ?? 0x9a5b2c, roughness: 0.75 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: coat.belly ?? 0xe6c8a2, roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), furMat);
  body.scale.set(0.9, 1.0, 1.25);
  body.position.set(0, 0.36, 0);
  g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), bellyMat);
  belly.position.set(0, 0.32, 0.2);
  g.add(belly);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), furMat);
  head.position.set(0, 0.62, 0.3);
  g.add(head);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const eyes = [];
  [-0.08, 0.08].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 6), furMat);
    ear.position.set(ex, 0.83, 0.26);
    g.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), eyeMat);
    eye.position.set(ex, 0.66, 0.49);
    g.add(eye);
    eyes.push(eye);
  });
  const tail = new THREE.Group(); // pivot at the base so the tail can wag
  tail.position.set(0, 0.45, -0.3);
  g.add(tail);
  const tail1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), furMat);
  tail1.scale.set(0.7, 1.3, 0.8);
  tail1.position.set(0, 0.17, -0.08);
  tail1.rotation.x = 0.4;
  tail.add(tail1);
  const tail2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), furMat);
  tail2.scale.set(0.7, 1.2, 0.85);
  tail2.position.set(0, 0.53, 0);
  tail2.rotation.x = -0.35;
  tail.add(tail2);
  g.userData.head = head;
  g.userData.tail = tail;
  g.userData.fur = furMat;
  g.userData.eyes = eyes;
  shadowize(g, true, false);
  return g;
}

export function makeFluffyTree(size = 1.6, color = 0x2f7a43) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * size, 0.24 * size, 1.8 * size, 7), _std(0x6b4a30));
  trunk.position.y = 0.9 * size;
  g.add(trunk);
  const leaf = _std(color, { roughness: 0.9, flatShading: true });
  [
    [0, 2.25, 0, 1.0],
    [-0.6, 1.95, 0.2, 0.72],
    [0.62, 2.0, -0.1, 0.75],
    [0.1, 2.75, -0.15, 0.68]
  ].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r * size, 1), leaf);
    s.position.set(x * size, y * size, z * size);
    g.add(s);
  });
  return g;
}

// Saigon palm (like the scooter boulevard)
export function makePalm(height = 4.2) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, height, 7), _std(0x7a5a3c));
  trunk.position.y = height / 2;
  trunk.rotation.z = 0.06;
  g.add(trunk);
  const frondMat = _std(0x2e6b3a, { roughness: 0.75, flatShading: true, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.2, 4), frondMat);
    f.scale.set(1, 1, 0.35);
    f.position.set(Math.cos(a) * 0.85, height + 0.05, Math.sin(a) * 0.85);
    f.rotation.z = -Math.cos(a) * 1.25;
    f.rotation.x = Math.sin(a) * 1.25;
    g.add(f);
  }
  return g;
}

// Red Tết-style lantern
export function makeLantern(radius = 0.3) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    _std(0xe64a3b, { emissive: 0xc92a1e, emissiveIntensity: 0.9 })
  );
  body.scale.y = 1.15;
  g.add(body);
  const capMat = _std(0xe0b354, { metalness: 0.4, roughness: 0.4 });
  [-1, 1].forEach((s) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, radius * 0.18, 10), capMat);
    cap.position.y = s * radius * 1.12;
    g.add(cap);
  });
  return g;
}

// Warm string of bulbs that sags between two points
export function makeStringLights(a, b, count = 14, sag = 0.6, color = 0xffd88a) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(
      new THREE.Vector3(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag,
        a[2] + (b[2] - a[2]) * t
      )
    );
  }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x2b2118 })));
  const bulbMat = new THREE.MeshBasicMaterial({ color });
  const bulbGeo = new THREE.SphereGeometry(0.075, 8, 6);
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag - 0.09,
      a[2] + (b[2] - a[2]) * t
    );
    g.add(bulb);
  }
  return g;
}

// Simple, friendly low-poly person (~1.75 tall). Faces +Z.
export function makePerson(opts = {}) {
  if (isCozy()) return makeChibi(opts);
  const {
    skin = 0xf1c6a0,
    hair = 0x1c1410,
    top = 0x0a3d1f,
    bottom = 0x22303a,
    dress = false,
    longHair = false,
    accent = null
  } = opts;
  const g = new THREE.Group();
  const skinMat = _std(skin, { roughness: 0.6 });
  const topMat = _std(top, { roughness: 0.7 });
  const bottomMat = _std(bottom, { roughness: 0.75 });
  const hairMat = _std(hair, { roughness: 0.55 });

  if (dress) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 0.95, 14), topMat);
    skirt.position.y = 0.5;
    g.add(skirt);
  } else {
    [-0.11, 0.11].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.8, 8), bottomMat);
      leg.position.set(x, 0.4, 0);
      g.add(leg);
    });
  }
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.62, 12), topMat);
  torso.position.y = dress ? 1.2 : 1.12;
  g.add(torso);
  if (accent !== null) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.02), _std(accent));
    tie.position.set(0, torso.position.y + 0.04, 0.21);
    g.add(tie);
  }
  const arms = [];
  [-1, 1].forEach((s) => {
    // Arms hang from a shoulder pivot so they can be raised in celebration
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.25, torso.position.y + 0.26, 0);
    pivot.rotation.z = s * 0.18;
    pivot.userData.side = s;
    pivot.userData.rest = s * 0.18;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.6, 8), dress ? skinMat : topMat);
    arm.position.set(0, -0.28, 0);
    pivot.add(arm);
    g.add(pivot);
    arms.push(pivot);
  });
  g.userData.arms = arms;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 8), skinMat);
  neck.position.y = torso.position.y + 0.36;
  g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), skinMat);
  head.position.y = torso.position.y + 0.56;
  g.add(head);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1c1410 });
  [-0.07, 0.07].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), eyeMat);
    eye.position.set(x, head.position.y + 0.02, 0.185);
    g.add(eye);
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x9a3b3b }));
  smile.rotation.z = Math.PI;
  smile.position.set(0, head.position.y - 0.06, 0.19);
  g.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x9a3b3b }));
  frown.position.set(0, head.position.y - 0.1, 0.19);
  frown.visible = false;
  g.add(frown);
  g.userData.happyFace = [smile];
  g.userData.sadFace = [frown];
  g.userData.headY = head.position.y;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.215, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  cap.position.y = head.position.y + 0.01;
  cap.rotation.x = -0.25;
  g.add(cap);
  if (longHair) {
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.55, 12, 1, true, Math.PI * 0.5, Math.PI), hairMat);
    back.position.set(0, head.position.y - 0.2, -0.04);
    g.add(back);
  }
  return g;
}

// ============================================================================
// COZY STORYBOOK STYLE (alternative look, from Minh & Thy's illustration):
// flat cel shading, soft brown outlines, blue sky with cream clouds, paper
// grain, and chibi Minh & Thy. This is the only look the games use.
// ============================================================================
export function getGameStyle() {
  // One look for every game now (owner's pick): Storybook. The old Saigon Sunset
  // look was removed; ?style= is ignored.
  return 'cozy';
}

export function isCozy() {
  return getGameStyle() === 'cozy';
}

export const COZY = {
  skyTop: 0x5fa8d3,
  skyLow: 0xcfe7ee,
  fog: 0xd6e8e4,
  outline: 0x5a3b26,
  skin: 0xf6c596,
  cheek: 0xf2a293,
  nose: 0xe2543f,
  eye: 0x3b2618,
  cloud: 0xf6e7b4
};

let _toonGradient = null;
function toonGradient() {
  if (_toonGradient) return _toonGradient;
  const data = new Uint8Array([178, 178, 178, 255, 224, 224, 224, 255, 255, 255, 255, 255]);
  _toonGradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  _toonGradient.minFilter = THREE.NearestFilter;
  _toonGradient.magFilter = THREE.NearestFilter;
  _toonGradient.needsUpdate = true;
  return _toonGradient;
}

// Soft storybook grade: lift dark tones, keep colors warm and a little muted
function cozyColor(c) {
  const hsl = {};
  c.getHSL(hsl);
  const l = 0.16 + hsl.l * 0.8;
  const s = Math.min(1, hsl.s * 0.85 + 0.05);
  return new THREE.Color().setHSL(hsl.h, s, l);
}

const _toonCache = new WeakMap();
function toToon(mat) {
  if (!mat || mat.userData.cozy) return mat;
  if (_toonCache.has(mat)) return _toonCache.get(mat);
  let out = mat;
  if (mat.isMeshStandardMaterial || mat.isMeshPhongMaterial || mat.isMeshLambertMaterial) {
    out = new THREE.MeshToonMaterial({
      color: cozyColor(mat.color),
      gradientMap: toonGradient(),
      emissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0),
      emissiveIntensity: mat.emissiveIntensity !== undefined ? mat.emissiveIntensity * 0.8 : 1,
      map: mat.map || null,
      transparent: mat.transparent,
      opacity: mat.opacity,
      side: mat.side,
      vertexColors: mat.vertexColors
    });
    out.userData.cozy = true;
  }
  _toonCache.set(mat, out);
  return out;
}

const _outlineMat = new THREE.MeshBasicMaterial({ color: COZY.outline, side: THREE.BackSide });
_outlineMat.userData.cozy = true;
_outlineMat.userData.shared = true;

function addOutline(mesh) {
  const geo = mesh.geometry;
  if (!geo) return;
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  const r = geo.boundingSphere ? geo.boundingSphere.radius : 0;
  // Skip huge things (ground, sky, skyline) and specks
  if (r < 0.06 || r > 7) return;
  if (geo.type === 'PlaneGeometry' || geo.type === 'CircleGeometry') return;
  const hull = new THREE.Mesh(geo, _outlineMat);
  hull.userData.cozyOutline = true;
  hull.raycast = () => {};
  const t = 1 + Math.min(0.14, 0.035 / Math.max(r, 0.05));
  hull.scale.setScalar(t);
  hull.castShadow = false;
  hull.receiveShadow = false;
  mesh.add(hull);
}

function makeCloud(scale = 1) {
  const g = new THREE.Group();
  // Flat cream puffs with a slightly darker underside, like the illustration
  const mat = new THREE.MeshBasicMaterial({ color: COZY.cloud, fog: false });
  const under = new THREE.MeshBasicMaterial({ color: 0xe8cf8e, fog: false });
  mat.userData.cozy = true;
  under.userData.cozy = true;
  [[0, 0, 0, 1], [-1.2, -0.25, 0, 0.75], [1.25, -0.2, 0, 0.8], [0.5, 0.45, 0, 0.7], [-0.55, 0.35, 0, 0.6]].forEach(([x, y, z, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat);
    puff.position.set(x, y, z);
    puff.scale.z = 0.5;
    puff.userData.cozyDone = true;
    g.add(puff);
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 0.4), under);
  base.position.set(0, -0.55, 0.05);
  base.userData.cozyDone = true;
  g.add(base);
  g.scale.setScalar(scale);
  g.userData.cozyDone = true;
  return g;
}

// opts (scene.userData.cozySky): { top, low, clouds } to paint another time of day
function addCozySky(scene, opts = {}) {
  const skyGeo = new THREE.SphereGeometry(190, 24, 16);
  const pos = skyGeo.attributes.position;
  const colors = [];
  const top = new THREE.Color(opts.top ?? COZY.skyTop);
  const low = new THREE.Color(opts.low ?? COZY.skyLow);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = Math.max(0, pos.getY(i) / 190);
    tmp.copy(low).lerp(top, Math.min(1, Math.pow(y * 1.6, 0.8)));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
  sky.material.userData.cozy = true;
  sky.userData.cozyDone = true;
  scene.add(sky);
  if (opts.clouds === false) return;
  [[-60, 46, -150, 9], [40, 56, -160, 11], [95, 36, -140, 7], [-120, 40, -120, 8], [10, 70, -170, 8]].forEach(([x, y, z, s]) => {
    const c = makeCloud(s);
    c.position.set(x, y, z);
    scene.add(c);
  });
}

function addPaperGrain(root) {
  if (!root || root.querySelector('.cozy-grain')) return;
  const grain = document.createElement('div');
  grain.className = 'cozy-grain';
  grain.setAttribute('aria-hidden', 'true');
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.24 0 0 0 0 0.12 0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>";
  Object.assign(grain.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '1',
    backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`,
    mixBlendMode: 'multiply',
    opacity: '0.5',
    boxShadow: 'inset 0 0 120px rgba(120, 80, 30, 0.25)'
  });
  // a soft warm vignette, like the edge of a printed page
  const vignette = document.createElement('div');
  vignette.className = 'cozy-grain';
  vignette.setAttribute('aria-hidden', 'true');
  Object.assign(vignette.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '1',
    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(70,42,20,0.22) 100%)'
  });
  const host = root.querySelector('.fs3d-viewport') || root;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.appendChild(grain);
  host.appendChild(vignette);
}

// Convert everything in the scene (and anything spawned later) to the cozy look.
function cozifyScene(scene, state) {
  if (!state.skyDone) {
    state.skyDone = true;
    // Hide the sunset sky dome and sun disc
    scene.children.forEach((o) => {
      if (o.isMesh && o.material && o.material.side === THREE.BackSide && o.geometry && o.geometry.type === 'SphereGeometry') o.visible = false;
      if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.material && o.material.isMeshBasicMaterial && o.position.z < -100) o.visible = false;
    });
    addCozySky(scene, scene.userData.cozySky);
    scene.background = new THREE.Color(scene.userData.cozyFog || COZY.fog);
    if (scene.fog) {
      scene.fog.color = new THREE.Color(scene.userData.cozyFog || COZY.fog);
      // keep most of the depth haze: far things soften into the pale storybook sky
      if (scene.fog.density !== undefined) scene.fog.density *= 0.85;
    }
    // a scene with its own time of day (scene.userData.keepLights) keeps its lights
    if (!scene.userData.keepLights) scene.traverse((o) => {
      if (o.isHemisphereLight) {
        o.color.set(0xfff6e0);
        o.groundColor.set(0x8a9a6a);
        o.intensity = Math.max(o.intensity, 1.6);
      } else if (o.isDirectionalLight) {
        o.color.set(0xfff1d6);
        o.intensity = Math.max(o.intensity, 1.2);
      }
    });
  }
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.cozyDone || o.userData.cozyOutline) return;
    o.userData.cozyDone = true;
    if (Array.isArray(o.material)) o.material = o.material.map(toToon);
    else o.material = toToon(o.material);
    // Far-away skyline & mountains: soft pastel blocks, like a painted backdrop
    if (o.parent === scene && o.position.z < -90 && !Array.isArray(o.material) && o.material.isMeshToonMaterial) {
      const pastels = [0xb8d0d8, 0xcdbfdc, 0xead6b0, 0xbcd5b6, 0xd8c3b4];
      o.material = o.material.clone();
      o.material.color.set(pastels[(state.pastel = (state.pastel || 0) + 1) % pastels.length]);
      o.material.emissive.set(0x000000);
    }
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m && m.isMeshToonMaterial && !m.transparent && o.visible && !o.isInstancedMesh) addOutline(o);
  });
}

/**
 * Call once after creating a scene + renderer. In cozy mode it restyles the
 * scene on every frame (cheap: only new objects are converted).
 */
export function installGameStyle(scene, renderer, root) {
  if (!isCozy()) return;
  document.body.classList.add('style-cozy');
  renderer.toneMapping = THREE.NoToneMapping;
  addPaperGrain(root);
  const state = {};
  scene.userData._cozify = () => cozifyScene(scene, state);
  const render = renderer.render.bind(renderer);
  renderer.render = (s, c) => {
    if (s === scene) cozifyScene(scene, state);
    render(s, c);
  };
}

/**
 * Give any group the Storybook (Animal Crossing-like) finish: soft toon shading and
 * brown outlines, without touching the scene's sky or lights. Meshes that already have
 * an outline (e.g. chibis with their own hulls) are left alone.
 */
export function toonify(root) {
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.cozyDone || o.userData.cozyOutline || o.userData.noOutline) return;
    o.userData.cozyDone = true;
    if (o.children.some((c) => c.userData.noOutline || c.userData.cozyOutline)) return;
    if (Array.isArray(o.material)) o.material = o.material.map(toToon);
    else o.material = toToon(o.material);
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m && m.isMeshToonMaterial && !m.transparent) addOutline(o);
  });
}

// ---------------------------------------------------------------- post effects
// The rendering upgrades from the Hà Giang film, for every mini-game in both looks:
// a soft glow on bright things (sun, lanterns, sparkles), contact shading where things
// meet the ground (computers only), sharper shadows, and a vignette + film grain in the
// Sunset look. Needs the "three/addons/" import map on the page; without it (or with
// ?fx=none) the games simply render as before.
function addFilmLook(root) {
  const host = (root && root.querySelector('.fs3d-viewport')) || root;
  if (!host || host.querySelector('.fx-film')) return;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const vignette = document.createElement('div');
  vignette.className = 'fx-film';
  vignette.setAttribute('aria-hidden', 'true');
  Object.assign(vignette.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '1',
    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(30,12,28,0.38) 100%)'
  });
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  for (let k = 0; k < img.data.length; k += 4) {
    const v = Math.random() * 255;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = v;
    img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const grain = document.createElement('div');
  grain.className = 'fx-film';
  grain.setAttribute('aria-hidden', 'true');
  Object.assign(grain.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '1',
    opacity: '0.06',
    mixBlendMode: 'overlay',
    backgroundImage: `url(${c.toDataURL()})`
  });
  host.appendChild(vignette);
  host.appendChild(grain);
  let tick = 0;
  const jitter = setInterval(() => {
    if (!grain.isConnected) return clearInterval(jitter);
    tick++;
    grain.style.backgroundPosition = `${(tick * 37) % 128}px ${(tick * 61) % 128}px`;
  }, 90);
}

// Materials marked FX_DISPLAY finish their colour exactly as on screen (filmic curve, sRGB, then
// fog) even when drawn into the effects buffer, so the effects only add glow and contact shading
// and never shift the colours.
let fxChunksPatched = false;
function patchDisplayChunks() {
  if (fxChunksPatched) return;
  fxChunksPatched = true;
  const C = THREE.ShaderChunk;
  C.colorspace_pars_fragment += `
#ifdef FX_DISPLAY_ACES
vec3 fxAces( vec3 color ) {
  const mat3 ACESInputMat = mat3( vec3( 0.59719, 0.07600, 0.02840 ), vec3( 0.35458, 0.90834, 0.13383 ), vec3( 0.04823, 0.01566, 0.83777 ) );
  const mat3 ACESOutputMat = mat3( vec3( 1.60475, -0.10208, -0.00327 ), vec3( -0.53108, 1.10813, -0.07276 ), vec3( -0.07367, -0.00605, 1.07602 ) );
  color *= FX_EXPOSURE / 0.6;
  color = ACESInputMat * color;
  vec3 a = color * ( color + 0.0245786 ) - 0.000090537;
  vec3 b = color * ( 0.983729 * color + 0.4329510 ) + 0.238081;
  color = ACESOutputMat * ( a / b );
  return clamp( color, 0.0, 1.0 );
}
#endif
`;
  C.tonemapping_fragment = `
#if defined( TONE_MAPPING )
  gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#elif defined( FX_DISPLAY_ACES )
  gl_FragColor.rgb = fxAces( gl_FragColor.rgb );
#endif
`;
  C.colorspace_fragment = `
#ifdef FX_DISPLAY
  gl_FragColor = sRGBTransferOETF( gl_FragColor );
#else
  gl_FragColor = linearToOutputTexel( gl_FragColor );
#endif
`;
}

export function installPostFX(scene, renderer, root) {
  let fxq = '';
  try {
    fxq = new URLSearchParams(window.location.search).get('fx') || '';
  } catch (_) {}
  if (fxq === 'none') return;
  const skip = new Set(fxq.split(','));
  const cozy = isCozy();
  const mobile = Math.min(window.innerWidth, window.innerHeight) < 700;
  if (!cozy) addFilmLook(root);

  // Sharper, softer-edged shadows (lights added later are picked up too)
  const upgradeShadows = () => {
    scene.traverse((o) => {
      if (!o.isDirectionalLight || !o.castShadow || o.userData.fxShadow) return;
      o.userData.fxShadow = true;
      const size = mobile ? 1024 : 2048;
      if (o.shadow.mapSize.x < size) {
        o.shadow.mapSize.set(size, size);
        if (o.shadow.map) {
          o.shadow.map.dispose();
          o.shadow.map = null;
        }
      }
      o.shadow.radius = Math.max(o.shadow.radius, 2.5);
    });
  };

  const base = renderer.render.bind(renderer);
  let mods = null;
  let composer = null;
  let renderPass = null;
  let aoPass = null;
  let inside = false;
  let disposed = false;
  let frames = 0;
  const build = (camera) => {
    const { EffectComposer, RenderPass, UnrealBloomPass, ShaderPass, CopyShader, GTAOPass } = mods;
    patchDisplayChunks();
    const size = renderer.getSize(new THREE.Vector2());
    // Smooth edges: the effects pipeline draws into its own buffer, which skips the
    // canvas antialiasing, so give that buffer 4x multisampling (WebGL2: every current phone).
    const pr = renderer.getPixelRatio();
    const msaa = renderer.capabilities.isWebGL2 ? 4 : 0;
    const rt = new THREE.WebGLRenderTarget(Math.max(1, size.x * pr), Math.max(1, size.y * pr), { type: THREE.HalfFloatType, samples: msaa });
    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(size.x, size.y);
    renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    // Contact shading: computers always; phones only where a game asks (scene.userData.mobileAO),
    // with fewer samples to stay smooth.
    if ((!mobile || scene.userData.mobileAO) && GTAOPass && !skip.has('noao')) {
      aoPass = new GTAOPass(scene, camera, size.x, size.y);
      aoPass.blendIntensity = cozy ? 0.72 : 0.75;
      aoPass.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1, scale: 1, samples: mobile ? 8 : 16 });
      // The shading pass draws the scene as solid surfaces, so see-through pictures
      // (emoji sprites, labels, sparkles, glow cards) would shade a dark box around
      // themselves. Hide them while it measures depth; they were already drawn.
      const aoRender = aoPass.render.bind(aoPass);
      const seeThrough = (o) => {
        if (o.isSprite || o.isPoints) return true;
        if (!o.isMesh || !o.material) return false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        return mats.every((m) => m.transparent && (m.depthWrite === false || m.opacity < 0.95 || !!m.map || !!m.alphaMap));
      };
      aoPass.render = (...args) => {
        const hidden = [];
        scene.traverseVisible((o) => {
          if (seeThrough(o)) hidden.push(o);
        });
        hidden.forEach((o) => (o.visible = false));
        try {
          aoRender(...args);
        } finally {
          hidden.forEach((o) => (o.visible = true));
        }
      };
      composer.addPass(aoPass);
    }
    const div = mobile ? 3 : 2;
    if (!skip.has('nobloom')) composer.addPass(new UnrealBloomPass(new THREE.Vector2(size.x / div, size.y / div), cozy ? 0.24 : 0.32, 0.5, cozy ? 0.95 : 0.93));
    composer.addPass(new ShaderPass(CopyShader)); // colours are already final
  };
  renderer.render = (s, c) => {
    if (disposed) return;
    if (s !== scene || inside) return base(s, c);
    if (frames++ % 60 === 0) upgradeShadows();
    if (!mods) return base(s, c);
    if (!composer) build(c);
    const size = renderer.getSize(new THREE.Vector2());
    if (size.x !== composer._fxW || size.y !== composer._fxH) {
      composer._fxW = size.x;
      composer._fxH = size.y;
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(size.x, size.y);
    }
    renderPass.camera = c;
    if (aoPass) aoPass.camera = c;
    // Toonify any newly spawned meshes BEFORE tagging FX_DISPLAY (avoids 1-frame dark flash)
    if (scene.userData._cozify) scene.userData._cozify();
    // every material finishes its colour like on screen (see patchDisplayChunks)
    const aces = renderer.toneMapping === THREE.ACESFilmicToneMapping;
    const expo = renderer.toneMappingExposure.toFixed(3);
    scene.traverse((o) => {
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      mats.forEach((m) => {
        if (m.userData.fxDisplay === expo) return;
        m.userData.fxDisplay = expo;
        m.defines = Object.assign({}, m.defines, { FX_DISPLAY: '' });
        if (aces && m.toneMapped !== false) Object.assign(m.defines, { FX_DISPLAY_ACES: '', FX_EXPOSURE: expo });
        m.needsUpdate = true;
      });
    });
    // background and fog colours are used as-is on screen; match that
    const swaps = [];
    [scene.background && scene.background.isColor ? scene.background : null, scene.fog ? scene.fog.color : null].forEach((cl) => {
      if (!cl) return;
      swaps.push([cl, cl.clone()]);
      cl.convertLinearToSRGB();
    });
    inside = true;
    try {
      composer.render();
    } finally {
      inside = false;
      swaps.forEach(([cl, orig]) => cl.copy(orig));
    }
  };
  const dispose = renderer.dispose.bind(renderer);
  renderer.dispose = () => {
    if (disposed) return;
    disposed = true;
    if (composer) {
      (composer.passes || []).forEach((p) => {
        try {
          if (p && p.dispose) p.dispose();
        } catch (_) {}
      });
      composer.dispose();
      composer = null;
    }
    dispose();
  };
  if (!skip.has('nocomp')) Promise.all([
    import('three/addons/postprocessing/EffectComposer.js'),
    import('three/addons/postprocessing/RenderPass.js'),
    import('three/addons/postprocessing/UnrealBloomPass.js'),
    import('three/addons/postprocessing/ShaderPass.js'),
    import('three/addons/shaders/CopyShader.js'),
    import('three/addons/postprocessing/GTAOPass.js').catch(() => ({}))
  ])
    .then(([a, b, c, d, e, f]) => {
      mods = { ...a, ...b, ...c, ...d, ...e, ...f };
    })
    .catch(() => {});
}

// ---------------------------------------------------------------- chibis
function toonMat(color) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() });
  m.userData.cozy = true;
  return m;
}

function arc(radius, tube, color, arcAngle = Math.PI) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 6, 14, arcAngle), new THREE.MeshBasicMaterial({ color }));
  m.userData.cozyDone = true;
  return m;
}

/**
 * Chibi in the style of Minh & Thy's illustration (~1.75 tall, faces +Z).
 * who: 'minh' | 'thy' | 'guest'
 */
export function makeChibi(opts = {}) {
  const who = opts.who || 'guest';
  const isThy = who === 'thy';
  const isMinh = who === 'minh';
  const dress = isThy ? true : who === 'guest' ? !!opts.dress : false;
  const top = isMinh ? 0xf7f6f2 : isThy ? 0x2b2522 : opts.top || 0x0a3d1f; // Minh: white polo
  const bottom = isMinh ? 0x3d3f45 : opts.bottom || 0x3a3a44; // Minh: dark gray trousers
  const guestHair = [0x2a1d15, 0x4a3020, 0x1f1a17, 0x6b4423, 0x3b2a20][Math.floor(((opts.top || 0) % 97) / 20) % 5];
  const hairColor = isMinh ? 0x1c1512 : isThy ? 0x2a1c16 : opts.hair || guestHair;
  const longHair = isThy || (!isMinh && !!opts.longHair);
  const skin = opts.skin && who === 'guest' ? opts.skin : COZY.skin;
  // Guest variety: hairStyle long|bob|bun|ponytail|short|crop|quiff,
  // outfit dress|gown|aodai (women) / shirt|suit|suspenders (men)
  const guest = who === 'guest';
  const hairStyle = guest && opts.hairStyle ? opts.hairStyle : longHair ? 'long' : 'short';
  const outfit = guest && opts.outfit ? opts.outfit : dress ? 'dress' : 'shirt';
  const isAoDai = dress && outfit === 'aodai';
  const accentM = toonMat(opts.accent || 0x7f1d1d);

  const g = new THREE.Group();
  // Faces in the illustration are evenly lit: a soft glow keeps the shadow side light
  const skinM = toonMat(skin);
  skinM.emissive = new THREE.Color(skin).multiplyScalar(0.38);
  const topM = toonMat(top);
  if (isMinh) topM.emissive = new THREE.Color(0x4a4a48); // keeps the white polo reading white in warm light
  const bottomM = toonMat(bottom);
  const hairM = toonMat(hairColor);
  const shoeM = toonMat(isThy ? 0xf6f1e6 : 0x2a2420);

  // Shoes & legs
  [-1, 1].forEach((sd) => {
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), shoeM);
    shoe.scale.set(1, 0.6, 1.45);
    shoe.position.set(sd * (dress ? 0.13 : 0.115), 0.05, 0.04);
    g.add(shoe);
    if (dress && isThy) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.2, 10), skinM);
      leg.position.set(sd * 0.13, 0.18, 0);
      g.add(leg);
    } else if (isAoDai) {
      // áo dài: wide silk trousers under the long tunic
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.5, 12), bottomM);
      leg.position.set(sd * 0.1, 0.3, 0);
      g.add(leg);
    } else if (!dress) {
      // Trouser legs run all the way up into the hips and sit close together,
      // so the trousers read as one piece (not shorts over pants)
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.56, 12), bottomM);
      leg.position.set(sd * 0.1, 0.33, 0);
      g.add(leg);
    }
  });

  let torsoY;
  if (dress) {
    if (isAoDai) {
      // long front and back panels split at the sides, plus a little mandarin collar
      [1, -1].forEach((sz) => {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.66, 0.03), topM);
        flap.position.set(0, 0.5, sz * 0.15);
        flap.rotation.x = sz * 0.1;
        g.add(flap);
      });
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.07, 12), topM);
      collar.position.y = 1.11;
      g.add(collar);
    } else {
      const gown = outfit === 'gown';
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, gown ? 0.44 : 0.36, gown ? 0.8 : 0.55, 16), topM);
      skirt.position.y = gown ? 0.4 : 0.52;
      g.add(skirt);
    }
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.32, 14), topM);
    bodice.position.y = 0.94;
    g.add(bodice);
    torsoY = 0.94;
  } else {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 14), toonMat(0x2a2420));
    belt.position.y = 0.6;
    g.add(belt);
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.4, 14), topM);
    shirt.position.y = 0.82;
    g.add(shirt);
    if (isMinh) {
      [-1, 1].forEach((s) => {
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.09), topM);
        collar.position.set(s * 0.07, 1.02, 0.13);
        collar.rotation.z = s * 0.35;
        g.add(collar);
      });
      // Polo placket with two little buttons
      [0.97, 0.91].forEach((y) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), toonMat(0xc9c6bd));
        btn.position.set(0, y, 0.195);
        g.add(btn);
      });
    }
    if (outfit === 'suit') {
      // jacket (the shirt colour) open over a white shirt and a tie
      const front = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.02), toonMat(0xfbf8f1));
      front.position.set(0, 0.84, 0.198);
      g.add(front);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.02), accentM);
      tie.position.set(0, 0.84, 0.212);
      g.add(tie);
    } else if (outfit === 'suspenders') {
      [-1, 1].forEach((sx) => {
        [1, -1].forEach((sz) => {
          const strap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.4, 0.02), accentM);
          strap.position.set(sx * 0.09, 0.82, sz * 0.2);
          g.add(strap);
        });
        const bow = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.08, 8), accentM);
        bow.rotation.z = sx * Math.PI / 2;
        bow.position.set(-sx * 0.04, 1.0, 0.2);
        g.add(bow);
      });
    }
    torsoY = 0.82;
  }

  // Arms with round hands, on shoulder pivots so they can be raised
  const arms = [];
  [-1, 1].forEach((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.21, torsoY + 0.12, 0);
    pivot.rotation.z = s * 0.25;
    pivot.userData.side = s;
    pivot.userData.rest = s * 0.25;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.32, 10), isThy ? skinM : topM);
    sleeve.position.set(0, -0.15, 0);
    pivot.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skinM);
    hand.position.set(0, -0.33, 0.02);
    pivot.add(hand);
    g.add(pivot);
    arms.push(pivot);
  });
  g.userData.arms = arms;

  // Big round head
  const headY = 1.3;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), skinM);
  head.position.y = headY;
  head.scale.set(1, 0.95, 0.95);
  g.add(head);

  // Face: closed happy eyes, red nose, rosy cheeks, smile
  [-0.15, 0.15].forEach((x) => {
    const eye = arc(0.055, 0.014, COZY.eye);
    eye.position.set(x, headY + 0.02, 0.39);
    g.add(eye);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), new THREE.MeshBasicMaterial({ color: COZY.cheek, transparent: true, opacity: 0.85 }));
    cheek.userData.cozyDone = true;
    cheek.position.set(x * 1.45, headY - 0.1, 0.37);
    cheek.rotation.y = x > 0 ? 0.45 : -0.45;
    g.add(cheek);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: COZY.nose }));
  nose.userData.cozyDone = true;
  nose.position.set(0, headY - 0.05, 0.41);
  g.add(nose);
  if (isMinh || isThy) {
    // Big open smile like in their photo: a half-moon mouth with a row of teeth
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7a2c25 }));
    mouth.userData.cozyDone = true;
    mouth.position.set(0, headY - 0.1, 0.4);
    mouth.rotation.x = -0.18;
    g.add(mouth);
    const teeth = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    teeth.userData.cozyDone = true;
    teeth.position.set(0, headY - 0.112, 0.403);
    teeth.rotation.x = -0.18;
    g.add(teeth);
    g.userData.happyFace = [mouth, teeth];
  } else {
    const smile = arc(0.06, 0.012, COZY.eye);
    smile.rotation.z = Math.PI;
    smile.position.set(0, headY - 0.14, 0.385);
    g.add(smile);
    g.userData.happyFace = [smile];
  }
  // Sad face (hidden until needed): a little frown
  const frown = arc(0.06, 0.013, COZY.eye);
  frown.position.set(0, headY - 0.17, 0.39);
  frown.visible = false;
  g.add(frown);
  g.userData.sadFace = [frown];
  g.userData.headY = headY;

  // Hair: ONE continuous surface around the head (no gaps between pieces).
  // `hairline(s)` gives how far down the hair reaches at each angle around the
  // head (s = 0 is the middle of the face). Past the equator the surface
  // drops straight down, which makes long hair.
  const PI = Math.PI;
  const R = 0.43;
  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const longStyle = hairStyle === 'long' || hairStyle === 'bob';
  const sweepDir = isMinh ? -1 : opts.sweep || 1; // which side the fringe falls lower on
  function hairline(sAng) {
    const a = Math.abs(sAng);
    if (hairStyle === 'bob') {
      // chin-length bob with straight bangs
      const length = PI / 2 + 0.6;
      const forehead = 0.33 * PI;
      return forehead + (length - forehead) * smooth(0.3 * PI, 0.48 * PI, a);
    }
    if (hairStyle === 'bun' || hairStyle === 'ponytail') {
      // hair pulled back off the face
      const front = 0.24 * PI;
      const sides = 0.5 * PI;
      const nape = PI / 2 + 0.06;
      return front + (sides - front) * smooth(0.3 * PI, 0.5 * PI, a) + (nape - sides) * smooth(0.6 * PI, 0.85 * PI, a);
    }
    if (longStyle) {
      // Soft middle part, hair falls down both sides framing the face
      const partOffset = 0.05 * PI;
      const fromPart = Math.abs(sAng - partOffset);
      const forehead = 0.21 * PI + 0.27 * PI * smooth(0, 0.42 * PI, fromPart);
      const length = PI / 2 + 2.05; // well past the shoulders
      return forehead + (length - forehead) * smooth(0.36 * PI, 0.5 * PI, a);
    }
    // Short hair with a fringe sweeping diagonally across the forehead
    const across = Math.max(-1, Math.min(1, sAng / (0.42 * PI)));
    if (hairStyle === 'crop' || hairStyle === 'quiff') {
      const fr = (hairStyle === 'crop' ? 0.3 : 0.26) * PI;
      return fr + (0.52 * PI - fr) * smooth(0.4 * PI, 0.52 * PI, a) + (PI / 2 + 0.12 - 0.52 * PI) * smooth(0.6 * PI, 0.85 * PI, a);
    }
    const fringe = 0.35 * PI + 0.11 * PI * ((sweepDir * across + 1) / 2) ** 1.2 + 0.01 * PI * Math.sin(across * 9);
    const sides = 0.56 * PI; // covers the tops of the ears
    const nape = PI / 2 + 0.22;
    const sideBlend = smooth(0.4 * PI, 0.52 * PI, a);
    const backBlend = smooth(0.6 * PI, 0.85 * PI, a);
    return fringe + (sides - fringe) * sideBlend + (nape - sides) * backBlend;
  }
  function hairPoint(phi, t, out) {
    // A bit of extra volume on top, especially for short hair
    const top = longStyle ? 0.02 : hairStyle === 'crop' || hairStyle === 'bun' || hairStyle === 'ponytail' ? 0.03 : 0.075;
    const vol = (theta) => 0.018 + top * Math.max(0, Math.cos(theta)) ** 1.5;
    if (t <= PI / 2) {
      let r = R + vol(t);
      // quiff: a swept-up wave of hair at the front
      if (hairStyle === 'quiff') r += 0.11 * Math.max(0, Math.sin(phi)) ** 6 * Math.max(0, Math.sin(2 * t)) ** 1.5;
      out.set(-r * Math.cos(phi) * Math.sin(t), r * Math.cos(t), r * Math.sin(phi) * Math.sin(t));
    } else {
      const d = (t - PI / 2) * R;
      const r = R + vol(PI / 2) + 0.05 * d; // slight flare toward the ends
      out.set(-r * Math.cos(phi), -d, r * Math.sin(phi));
    }
    return out;
  }
  const COLS = 72;
  const ROWS = 30;
  const positions = [];
  const indices = [];
  const v = new THREE.Vector3();
  for (let i = 0; i <= COLS; i++) {
    const phi = (i / COLS) * PI * 2;
    let sAng = phi - PI / 2;
    if (sAng > PI) sAng -= PI * 2;
    const T = hairline(sAng);
    for (let j = 0; j <= ROWS; j++) {
      hairPoint(phi, (T * j) / ROWS, v);
      positions.push(v.x, v.y, v.z);
    }
  }
  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const a = i * (ROWS + 1) + j;
      const b = (i + 1) * (ROWS + 1) + j;
      indices.push(a, a + 1, b, b, a + 1, b + 1); // outward-facing
    }
  }
  const hairGeo = new THREE.BufferGeometry();
  hairGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  hairGeo.setIndex(indices);
  hairGeo.computeVertexNormals();
  hairM.side = THREE.DoubleSide; // the inside of long hair shows next to the face
  const hairMesh = new THREE.Mesh(hairGeo, hairM);
  hairMesh.position.set(0, headY, 0);
  hairMesh.scale.set(1, 0.95, 0.95);
  g.add(hairMesh);
  if (hairStyle === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), hairM);
    bun.position.set(0, headY + 0.3, -0.27);
    g.add(bun);
  } else if (hairStyle === 'ponytail') {
    const tie = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), accentM);
    tie.position.set(0, headY + 0.12, -0.44);
    g.add(tie);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.42, 6, 10), hairM);
    tail.position.set(0, headY - 0.12, -0.6);
    tail.rotation.x = 0.5;
    g.add(tail);
  }
  if (guest && opts.flower) {
    // a flower tucked behind the ear
    const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 0), toonMat(opts.flower));
    fl.position.set(0.36, headY + 0.12, 0.12);
    g.add(fl);
  }

  if (!longStyle) {
    // Ears peeking out under the hair
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skinM);
      ear.scale.set(0.55, 1, 0.8);
      ear.position.set(side * 0.43, headY - 0.1, 0.02);
      g.add(ear);
    });
  }

  // Round glasses (off by default: Minh doesn't wear them in the photo)
  if (opts.glasses) {
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x1a1512 });
    [-0.15, 0.15].forEach((x) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 22), frameMat);
      ring.userData.cozyDone = true;
      ring.position.set(x, headY + 0.02, 0.405);
      g.add(ring);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), frameMat);
    bridge.userData.cozyDone = true;
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, headY + 0.04, 0.42);
    g.add(bridge);
  }
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.noReceiveShadow = true;
      o.castShadow = true;
      o.receiveShadow = false;
    }
  });
  g.userData.chibi = who;
  return g;
}
