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

  const root = document.createElement('div');
  root.className = 'fs3d-root';
  root.innerHTML = `
    <div class="fs3d-viewport"></div>

    <header class="fs3d-top">
      <button type="button" class="fs3d-back-btn" id="fs3d-exit">← ${ctx.isPlaytest ? 'Studio' : 'Lobby'}</button>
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
  renderer.shadowMap.enabled = !isPortrait();
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  viewport.appendChild(renderer.domElement);

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    applyResponsiveFov(camera, baseFov, minAspect);
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  let countdownTimer = null;
  const bannerEl = root.querySelector('#fs3d-banner');
  let bannerTimer = null;

  function showBanner(text, isBad = false) {
    bannerEl.textContent = text;
    bannerEl.className = `fs3d-banner is-show${isBad ? ' is-bad' : ''}`;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => bannerEl.classList.remove('is-show'), 750);
  }

  function setHud(score, statVal, timeLeftSec) {
    root.querySelector('#fs3d-score').textContent = score.toLocaleString();
    root.querySelector('#fs3d-stat').textContent = statVal;
    root.querySelector('#fs3d-time').textContent = `${Math.max(0, Math.ceil(timeLeftSec))}s`;
    root.querySelector('#fs3d-progress-fill').style.width = `${Math.max(0, Math.min(100, (timeLeftSec / duration) * 100))}%`;
  }

  function complete(score, summaryText) {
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
    // No instruction screen: a quick 3-2-1 countdown, then straight into play.
    onStart(cb) {
      const cd = root.querySelector('#fs3d-countdown');
      let n = 3;
      const step = () => {
        if (!root.isConnected) return;
        if (n > 0) {
          cd.innerHTML = `<span>${n}</span>`;
          if (ctx.playTone) ctx.playTone(523, 0.09, 'sine', 0.09);
          n--;
          countdownTimer = setTimeout(step, 650);
          return;
        }
        cd.hidden = true;
        root.querySelector('#fs3d-controls').hidden = false;
        root.querySelector('#fs3d-progress').hidden = false;
        if (ctx.playTone) ctx.playTone(880, 0.16, 'triangle', 0.1);
        cb();
      };
      countdownTimer = setTimeout(step, 250);
    }
  };
}
