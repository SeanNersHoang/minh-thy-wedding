/**
 * ============================================================================
 * MINH & THY — 4 FULL-BLEED 3D THREE.JS WEDDING MINI-GAMES (v4)
 * ============================================================================
 * Built with the EXACT same full-screen edge-to-edge 100vw × 100dvh architecture,
 * sunset sky domes, Saigon skyline, frosted Start overlays, and floating glass
 * mobile touch controls as Saigon Sunset 3D Scooter (game-3d.html)!
 *
 * Exposes window.Wedding3DGames:
 *   1. runImmigration3D(stage, ctx) — Sunlit SGN Terminal Desk 3D
 *   2. runCrossStreet3D(stage, ctx) — Golden-Hour District 1 Boulevard 3D
 *   3. runSnacks3D(stage, ctx)      — Saigon Sunset Rooftop Café 3D (Gummy Bears vs Kẹo Lạc!)
 *   4. runRhythm3D(stage, ctx)      — GEM Center Castor Hall Grand Stage 3D
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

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

    <div class="fs3d-overlay" id="fs3d-start-overlay">
      <div class="fs3d-overlay-card">
        <span class="eyebrow-badge">${badge}</span>
        <h2>${title}</h2>
        <p>${subtitle}</p>
        <div class="fs3d-legend">${legendHtml}</div>
        <div class="stage-actions" style="margin-top:0;">
          <button type="button" class="btn btn-primary btn-lg" id="fs3d-start-btn">${startBtnLabel}</button>
        </div>
      </div>
    </div>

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
    onStart(cb) {
      root.querySelector('#fs3d-start-btn').addEventListener('click', () => {
        root.querySelector('#fs3d-start-overlay').hidden = true;
        root.querySelector('#fs3d-controls').hidden = false;
        root.querySelector('#fs3d-progress').hidden = false;
        cb();
      });
    }
  };
}

// ============================================================================
// 1. SGN IMMIGRATION STAMP RUSH 3D (Sunlit Terminal + Sunset Runway Airplane!)
// ============================================================================
function runImmigration3D(stage, ctx) {
  const DURATION = ctx.duration || 25;
  const L = pickLang(ctx, {
    en: {
      title: 'SGN Immigration<br />Stamp Rush 3D',
      subtitle: 'Guests are landing in Saigon! Inspect each 3D passport—approve valid wedding guests and reject expired or ridiculous fakes!',
      legend: `
      <div><strong>← / SWIPE</strong>Reject Fake<br />&amp; Expired</div>
      <div><strong>→ / SWIPE</strong>Approve<br />VIP Guests</div>
      <div><strong>🔥 STREAK</strong>Up to 2x<br />Speed Bonus</div>
    `,
      start: 'Open SGN Desk →',
      reject: '❌ REJECT',
      approve: '✅ APPROVE',
      approved: (n) => `APPROVED! +${n}`,
      caught: (n) => `CAUGHT! +${n}`,
      realGuest: 'REAL GUEST! -40',
      wrongFake: (reason) => `${reason.toUpperCase()} -40`,
      open: 'DESK OPEN! STAMP FAST!',
      summary: (c, p) => `SGN Desk cleared! ${c}/${p} passports stamped right!`
    },
    vi: {
      title: 'Đóng Dấu Nhập Cảnh<br />Sân Bay SGN 3D',
      subtitle: 'Khách cưới đang hạ cánh xuống Sài Gòn! Kiểm tra từng hộ chiếu — duyệt khách mời hợp lệ, từ chối hộ chiếu hết hạn hoặc giả mạo!',
      legend: `
      <div><strong>← / VUỐT</strong>Từ chối<br />giả &amp; hết hạn</div>
      <div><strong>→ / VUỐT</strong>Duyệt<br />khách mời</div>
      <div><strong>🔥 CHUỖI</strong>Tối đa x2<br />điểm thưởng</div>
    `,
      start: 'Mở quầy SGN →',
      reject: '❌ TỪ CHỐI',
      approve: '✅ DUYỆT',
      approved: (n) => `DUYỆT! +${n}`,
      caught: (n) => `BẮT ĐƯỢC! +${n}`,
      realGuest: 'KHÁCH THẬT ĐÓ! -40',
      wrongFake: () => 'HỘ CHIẾU GIẢ! -40',
      open: 'MỞ QUẦY! ĐÓNG DẤU NHANH!',
      summary: (c, p) => `Xong quầy SGN! Đóng dấu đúng ${c}/${p} hộ chiếu!`
    }
  });

  const PASSPORTS = [
    { valid: true, name: 'TAI (MATCHMAKER)', country: 'USA · VIP E-VISA', expiry: 'EXP: DEC 2028', purpose: 'Introduced Minh & Thy!', avatar: '🕶️' },
    { valid: true, name: 'MICHAEL (DANCE)', country: 'USA · E-VISA OK', expiry: 'EXP: MAR 2028', purpose: 'Steal Jam at Castor Hall', avatar: '🕺🏻' },
    { valid: false, name: '3 CATS IN AO DAI', country: 'CATLANDIA', expiry: 'EXP: MEOW 2099', purpose: 'Definitely Human', avatar: '🐱', reason: 'Not human!' },
    { valid: true, name: 'ROSETTA (SF CREW)', country: 'USA · E-VISA OK', expiry: 'EXP: JUN 2027', purpose: 'San Francisco Bestie', avatar: '👩🏻' },
    { valid: false, name: 'SNACK BANDIT', country: 'USA · NO VISA', expiry: 'EXP: 2018 (EXPIRED)', purpose: "Steal Thy's Gummy Bears", avatar: '🦝', reason: 'Expired + Snack Thief!' },
    { valid: true, name: 'KHOI (SAXOPHONE)', country: 'VIETNAM · CITIZEN', expiry: 'EXP: JAN 2030', purpose: 'Live Sax Set at GEM', avatar: '🎷' },
    { valid: false, name: 'OREO SMUGGLER', country: 'CRUNCHY LAND', expiry: 'EXP: DEC 2026', purpose: 'Smuggle 50 Boxes Oreos', avatar: '🍪', reason: 'Oreo Contraband!' },
    { valid: true, name: 'TAHOE SKI BUDDY', country: 'USA · E-VISA OK', expiry: 'EXP: NOV 2027', purpose: '1-Month Tahoe Reunion', avatar: '⛷️' },
    { valid: false, name: 'WRONG GROOM', country: 'UNKNOWN', expiry: 'EXP: 2015 (EXPIRED)', purpose: 'Drawn in Crayon', avatar: '🖍️', reason: 'Crayon Visa!' },
    { valid: true, name: 'SEATTLE VIP', country: 'USA · E-VISA OK', expiry: 'EXP: AUG 2028', purpose: 'Minh & Thy Christmas!', avatar: '✈️' },
    { valid: false, name: 'TRAFFIC CONE', country: 'DISTRICT 1', expiry: 'EXP: NEVER', purpose: 'Block Grab Scooters', avatar: '🚧', reason: 'Traffic Cone!' },
    { valid: true, name: 'UNCLE TUAN', country: 'USA · E-VISA OK', expiry: 'EXP: SEP 2027', purpose: 'GEM Center Floor 5 VIP', avatar: '👨🏻' }
  ];

  const shell = createFullScreen3D(stage, ctx, {
    badge: 'Tan Son Nhat Airport (SGN)',
    title: L.title,
    subtitle: L.subtitle,
    legendHtml: L.legend,
    startBtnLabel: L.start,
    statEmoji: '🔥',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--reject" id="im-reject">${L.reject}</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--approve" id="im-approve">${L.approve}</button>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.008,
    baseFov: 50,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 4.4, 4.5);
  camera.lookAt(0, 0.55, -0.8);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x1d402c, 1.05));
  const sun = new THREE.DirectionalLight(0xffd28e, 1.5);
  sun.position.set(6, 12, 5);
  scene.add(sun);

  addSunsetSkyAndSkyline(scene, -95);

  // Gliding 3D Sunset Airplane outside the terminal window!
  const plane = new THREE.Group();
  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.28, 3.6, 10),
    new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.35 })
  );
  fuselage.rotation.z = Math.PI / 2;
  plane.add(fuselage);
  const wings = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.08, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xe0b354 })
  );
  plane.add(wings);
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.9, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f })
  );
  tail.position.set(-1.5, 0.45, 0);
  plane.add(tail);
  plane.position.set(-28, 8.5, -36);
  scene.add(plane);

  // Airport terminal pillars framing sunset view
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x153d27, roughness: 0.6 });
  [-4.4, 4.4].forEach((x) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9, 0.7), pillarMat);
    p.position.set(x, 3.5, -4.5);
    scene.add(p);
  });

  // Overhead SGN Sign (sized cleanly so full text fits on phone!)
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 84;
  const sg = signCanvas.getContext('2d');
  sg.fillStyle = '#0a3d1f';
  sg.fillRect(0, 0, 512, 84);
  sg.strokeStyle = '#e0b354';
  sg.lineWidth = 6;
  sg.strokeRect(5, 5, 502, 74);
  sg.fillStyle = '#fcf8f5';
  sg.font = 'bold 26px Georgia, serif';
  sg.textAlign = 'center';
  sg.textBaseline = 'middle';
  sg.fillText('✈ SGN IMMIGRATION · SAIGON', 256, 42);
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.72, 0.16),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signCanvas) })
  );
  signMesh.position.set(0, 2.55, -2.9);
  scene.add(signMesh);

  // Mahogany Customs Counter + Emerald Leather Mat
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.6, 6.5),
    new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.65 })
  );
  desk.position.set(0, -0.3, 0.2);
  scene.add(desk);

  const leatherMat = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.04, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.8 })
  );
  leatherMat.position.set(0, 0.02, 0.25);
  scene.add(leatherMat);

  // 3D Wooden Stamps
  function makeStamp(colorHex, xPos) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.22, 0.6),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
    );
    base.position.y = 0.11;
    g.add(base);
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.19, 0.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.6 })
    );
    neck.position.y = 0.45;
    g.add(neck);
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3 })
    );
    knob.position.y = 0.8;
    g.add(knob);
    g.position.set(xPos, 0.04, 1.5);
    g.userData.homeX = xPos;
    scene.add(g);
    return g;
  }
  const redStamp = makeStamp(0xc53030, -1.9);
  const greenStamp = makeStamp(0x18794e, 1.9);

  // 3D Passport Booklet
  const passCanvas = document.createElement('canvas');
  passCanvas.width = 512;
  passCanvas.height = 384;
  const passTex = new THREE.CanvasTexture(passCanvas);
  const passportGroup = new THREE.Group();
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 0.13, 2.82),
    new THREE.MeshStandardMaterial({ color: 0x1a365d, roughness: 0.5 })
  );
  cover.position.y = 0.065;
  passportGroup.add(cover);
  const pageMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.68),
    new THREE.MeshBasicMaterial({ map: passTex })
  );
  pageMesh.rotation.x = -Math.PI / 2;
  pageMesh.position.y = 0.135;
  passportGroup.add(pageMesh);
  passportGroup.position.set(0, 0.04, 0.1);
  scene.add(passportGroup);

  const particles = createParticlePool(scene);

  function drawPassport(p, stampOverlay = '') {
    const g = passCanvas.getContext('2d');
    g.fillStyle = '#fdf8ef';
    g.fillRect(0, 0, 512, 384);
    g.fillStyle = p.valid ? '#0a3d1f' : '#2c3e50';
    g.fillRect(0, 0, 512, 60);
    g.fillStyle = '#f5d27a';
    g.font = 'bold 26px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('VIETNAM E-VISA · ENTRY PASS', 256, 39);

    g.fillStyle = '#ede4d4';
    g.fillRect(20, 80, 124, 150);
    g.strokeStyle = '#0a3d1f';
    g.lineWidth = 3;
    g.strokeRect(20, 80, 124, 150);
    g.font = '74px serif';
    g.textAlign = 'center';
    g.fillText(p.avatar, 82, 178);

    g.textAlign = 'left';
    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('PASSENGER', 164, 102);
    g.fillStyle = '#0a3d1f';
    g.font = 'bold 30px sans-serif';
    g.fillText(p.name, 164, 136);

    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('VISA / EXPIRY', 164, 172);
    g.fillStyle = p.valid ? '#0f6a3b' : '#b91c1c';
    g.font = 'bold 25px sans-serif';
    g.fillText(p.country, 164, 204);
    g.fillText(p.expiry, 164, 234);

    g.fillStyle = 'rgba(10, 61, 31, 0.09)';
    g.fillRect(20, 254, 472, 108);
    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('PURPOSE OF VISIT', 36, 284);
    g.fillStyle = '#0a3d1f';
    g.font = 'bold 29px sans-serif';
    g.fillText(p.purpose, 36, 328);

    if (stampOverlay) {
      g.save();
      g.translate(310, 198);
      g.rotate(-0.2);
      g.strokeStyle = stampOverlay === 'APPROVED' ? '#15803d' : '#dc2626';
      g.lineWidth = 9;
      g.strokeRect(-130, -44, 260, 88);
      g.fillStyle = stampOverlay === 'APPROVED' ? 'rgba(21,128,61,0.16)' : 'rgba(220,38,38,0.16)';
      g.fillRect(-130, -44, 260, 88);
      g.fillStyle = stampOverlay === 'APPROVED' ? '#15803d' : '#dc2626';
      g.font = 'bold 40px sans-serif';
      g.textAlign = 'center';
      g.fillText(stampOverlay, 0, 15);
      g.restore();
    }
    passTex.needsUpdate = true;
  }

  let deck = [...PASSPORTS].sort(() => Math.random() - 0.5);
  let cardIdx = 0;
  let currentCard = deck[0];
  let phase = 'ready';
  let score = 0;
  let streak = 0;
  let processed = 0;
  let correctCount = 0;
  let animState = 'idle';
  let animTimer = 0;
  let activeStamp = null;
  let outDir = 1;
  let dragTilt = 0;
  let shake = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  drawPassport(currentCard, '');

  function loadNextCard() {
    cardIdx++;
    if (cardIdx >= deck.length) {
      deck = [...PASSPORTS].sort(() => Math.random() - 0.5);
      cardIdx = 0;
    }
    currentCard = deck[cardIdx];
    drawPassport(currentCard, '');
    passportGroup.position.set(-5.6, 0.04, 0.1);
    passportGroup.rotation.set(0, 0.1, 0);
    animState = 'in';
  }

  function decide(approve) {
    if (phase !== 'playing' || (animState !== 'idle' && animState !== 'in')) return;
    passportGroup.position.set(0, 0.04, 0.1);
    passportGroup.rotation.set(0, 0, 0);
    dragTilt = 0;

    const isRight = approve === currentCard.valid;
    processed++;
    drawPassport(currentCard, approve ? 'APPROVED' : 'REJECTED');
    activeStamp = approve ? greenStamp : redStamp;
    outDir = approve ? 1 : -1;
    animState = 'stamping';
    animTimer = 0;
    shake = 0.16;

    if (isRight) {
      correctCount++;
      streak++;
      const mult = streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;
      const earned = Math.round(90 * mult);
      score += earned;
      shell.showBanner(currentCard.valid ? L.approved(earned) : L.caught(earned), false);
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(0, 0.6, 0.1), 0xf5d27a, 16);
    } else {
      streak = 0;
      score = Math.max(0, score - 40);
      shell.showBanner(currentCard.valid ? L.realGuest : L.wrongFake(currentCard.reason), true);
      ctx.sfx.wrong();
      particles.burst(new THREE.Vector3(0, 0.6, 0.1), 0xe05252, 14);
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner(L.open);
  });

  root.querySelector('#im-approve').addEventListener('pointerdown', (e) => { e.preventDefault(); decide(true); });
  root.querySelector('#im-reject').addEventListener('pointerdown', (e) => { e.preventDefault(); decide(false); });

  let swipeStartX = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { if (phase === 'playing') swipeStartX = e.clientX; });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (swipeStartX !== null && animState === 'idle') {
      dragTilt = THREE.MathUtils.clamp((e.clientX - swipeStartX) / 140, -1, 1);
    }
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (swipeStartX === null) return;
    const dx = e.clientX - swipeStartX;
    swipeStartX = null;
    dragTilt = 0;
    if (Math.abs(dx) >= 34) decide(dx > 0);
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); decide(true); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); decide(false); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Sunset airplane glides across the sky behind the terminal
    plane.position.x += dt * 4.5;
    plane.position.y = 8.5 + Math.sin(t * 1.4) * 0.4;
    if (plane.position.x > 34) plane.position.x = -34;

    if (phase === 'playing') {
      const elapsed = (performance.now() - startTime) / 1000;
      const left = Math.max(0, DURATION - elapsed);
      shell.setHud(score, `${streak}x`, left);

      if (animState === 'in') {
        passportGroup.position.x += (0 - passportGroup.position.x) * Math.min(1, dt * 16);
        passportGroup.rotation.y *= 0.85;
        if (Math.abs(passportGroup.position.x) < 0.05) {
          passportGroup.position.x = 0;
          animState = 'idle';
        }
      } else if (animState === 'idle') {
        passportGroup.position.x += (dragTilt * 1.1 - passportGroup.position.x) * Math.min(1, dt * 16);
        passportGroup.rotation.y = -dragTilt * 0.16;
      } else if (animState === 'stamping' && activeStamp) {
        animTimer += dt;
        if (animTimer < 0.13) {
          const p = animTimer / 0.13;
          activeStamp.position.x = THREE.MathUtils.lerp(activeStamp.userData.homeX, 0.35, p);
          activeStamp.position.y = 0.04 + Math.sin(p * Math.PI) * 1.1;
          activeStamp.position.z = THREE.MathUtils.lerp(1.5, 0.1, p);
        } else if (animTimer < 0.25) {
          const p = (animTimer - 0.13) / 0.12;
          activeStamp.position.x = THREE.MathUtils.lerp(0.35, activeStamp.userData.homeX, p);
          activeStamp.position.y = 0.04 + Math.sin(p * Math.PI) * 0.65;
          activeStamp.position.z = THREE.MathUtils.lerp(0.1, 1.5, p);
        } else {
          activeStamp.position.set(activeStamp.userData.homeX, 0.04, 1.5);
          animState = 'out';
        }
      } else if (animState === 'out') {
        passportGroup.position.x += outDir * 24 * dt;
        if (Math.abs(passportGroup.position.x) > 5.8) loadNextCard();
      }

      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, L.summary(correctCount, processed));
      }
    } else {
      passportGroup.rotation.y = Math.sin(t * 1.2) * 0.08;
    }

    if (shake > 0) {
      shake -= dt;
      camera.position.x = (Math.random() - 0.5) * 0.18;
    } else {
      camera.position.x = Math.sin(t * 0.6) * 0.12;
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

// ============================================================================
// 2. CROSS THE VIETNAM STREET 3D (Golden-Hour Sunset Boulevard + Skyline!)
// ============================================================================
function runCrossStreet3D(stage, ctx) {
  const DURATION = ctx.duration || 25;
  const L = pickLang(ctx, {
    en: {
      title: 'Cross the Vietnam<br />Street 3D',
      subtitle: 'Golden hour in District 1! Walk steadily across waves of 3D motorbikes & Grab taxis, grab iced coffee, and reach GEM Center!',
      legend: `
      <div><strong>TAP / ↑</strong>Hop Forward<br />One Lane</div>
      <div><strong>← / →</strong>Sidestep<br />Traffic</div>
      <div><strong>☕ &amp; ★</strong>+60 Coffee<br />+200 Crossing</div>
    `,
      start: 'Cross District 1 →',
      hop: 'HOP ↑',
      go: 'CROSS TO GEM CENTER!',
      beep: 'BEEP BEEP! -50',
      summary: (n) => `Saigon traffic pro! You crossed the boulevard ${n} time${n === 1 ? '' : 's'}!`
    },
    vi: {
      title: 'Băng Qua Đường<br />Sài Gòn 3D',
      subtitle: 'Hoàng hôn ở Quận 1! Bước đều qua dòng xe máy và taxi Grab, nhặt ly cà phê sữa đá và đến GEM Center!',
      legend: `
      <div><strong>CHẠM / ↑</strong>Tiến lên<br />một làn</div>
      <div><strong>← / →</strong>Né<br />xe cộ</div>
      <div><strong>☕ &amp; ★</strong>+60 cà phê<br />+200 qua đường</div>
    `,
      start: 'Băng qua Quận 1 →',
      hop: 'TIẾN ↑',
      go: 'ĐẾN GEM CENTER NÀO!',
      beep: 'BÍP BÍP! -50',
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
      <button type="button" class="fs3d-ctrl" id="cs-left">←</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="cs-up">${L.hop}</button>
      <button type="button" class="fs3d-ctrl" id="cs-right">→</button>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.009,
    baseFov: 56,
    minAspect: 1.12
  });

  const { scene, camera, renderer, root } = shell;
  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x1b4d32, 1.0));
  const sun = new THREE.DirectionalLight(0xffd28e, 1.55);
  sun.position.set(14, 24, -20);
  scene.add(sun);

  addSunsetSkyAndSkyline(scene, -110);

  const ROW_SIZE = 2.2;
  const ROAD_ROWS = [1, 2, 3, 5, 6, 7];

  // Wide green ground beneath everything
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x265436, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.32, -40);
  scene.add(ground);

  const lanternRed = new THREE.MeshStandardMaterial({ color: 0xe64a3b, emissive: 0xc92a1e, emissiveIntensity: 0.85 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e4f37, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1a6b3c, roughness: 0.75 });

  for (let r = -1; r <= 10; r++) {
    const z = -r * ROW_SIZE;
    const isRoad = ROAD_ROWS.includes(r);
    const isFinish = r >= 8;
    const col = isFinish ? 0x9b1c1c : isRoad ? 0x2d3432 : 0x1f5c3a;

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.3, ROW_SIZE - 0.05),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    strip.position.set(0, -0.15, z);
    scene.add(strip);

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
      [-6.5, 6.5].forEach((px) => {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 3.0, 7), trunkMat);
        trunk.position.set(px, 1.5, z);
        scene.add(trunk);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const f = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.8, 4), leafMat);
          f.position.set(px + Math.cos(a) * 0.7, 3.1, z + Math.sin(a) * 0.7);
          f.rotation.z = -Math.cos(a) * 1.1;
          f.rotation.x = Math.sin(a) * 1.1;
          scene.add(f);
        }
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), lanternRed);
        lantern.position.set(px * 0.78, 2.5, z);
        scene.add(lantern);
      });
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

  // Wedding Guest Character
  const guest = new THREE.Group();
  const gBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.9, 0.58),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.55 })
  );
  gBody.position.y = 0.48;
  guest.add(gBody);
  const gTie = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.36, 0.62),
    new THREE.MeshStandardMaterial({ color: 0xe0b354 })
  );
  gTie.position.y = 0.62;
  guest.add(gTie);
  const gHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.6 })
  );
  gHead.position.y = 1.22;
  guest.add(gHead);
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
    return g;
  }

  ROAD_ROWS.forEach((row, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    const speed = 3.8 + (idx % 3) * 1.15;
    const isCarLane = row === 2 || row === 6;
    const count = isCarLane ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const m = makeVehicle(isCarLane, dir);
      const x = -13 + (i * 26) / count + Math.random() * 2.5;
      m.position.set(x, 0, -row * ROW_SIZE);
      scene.add(m);
      vehicles.push({ mesh: m, row, dir, speed, halfW: isCarLane ? 1.25 : 0.72 });
    }
  });

  // Bonus 3D Iced Coffees
  const coffees = [];
  function spawnCoffees() {
    coffees.forEach((c) => scene.remove(c.mesh));
    coffees.length = 0;
    [2, 5, 7].forEach((r) => {
      const g = new THREE.Group();
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.2, 0.64, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4a373, emissive: 0x5c360d, emissiveIntensity: 0.35 })
      );
      cup.position.y = 0.5;
      g.add(cup);
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 6), new THREE.MeshBasicMaterial({ color: 0x0a3d1f }));
      straw.position.y = 0.92;
      g.add(straw);
      const col = Math.floor(Math.random() * 5) - 2;
      g.position.set(col * 1.8, 0, -r * ROW_SIZE);
      scene.add(g);
      coffees.push({ mesh: g, row: r, x: col * 1.8, taken: false });
    });
  }
  spawnCoffees();

  const particles = createParticlePool(scene);

  let phase = 'ready';
  let row = 0;
  let col = 0;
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
    if (phase !== 'playing') return;
    const nextRow = Math.max(0, Math.min(8, row + dRow));
    const nextCol = Math.max(-2, Math.min(2, col + dCol));
    if (nextRow === row && nextCol === col) return;
    row = nextRow;
    col = nextCol;
    hopT = 1;
    ctx.sfx.tap();

    if (row > maxRowThisPass) {
      maxRowThisPass = row;
      score += 35;
    }

    if (row >= 8) {
      crossings++;
      score += 200;
      shell.showBanner('GEM CENTER! +200 ★', false);
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(col * 1.8, 1.1, -row * ROW_SIZE), 0xf5d27a, 24);
      row = 0;
      maxRowThisPass = 0;
      spawnCoffees();
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner(L.go);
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
    vehicles.forEach((v) => {
      v.mesh.position.x += v.dir * v.speed * dt;
      if (v.mesh.position.x > 16) v.mesh.position.x = -16;
      if (v.mesh.position.x < -16) v.mesh.position.x = 16;

      if (phase === 'playing' && invuln <= 0 && v.row === row && Math.abs(v.mesh.position.x - guest.position.x) < v.halfW + 0.36) {
        invuln = 1.0;
        shake = 0.3;
        row = Math.max(0, row - 1);
        score = Math.max(0, score - 50);
        shell.showBanner(L.beep, true);
        ctx.sfx.hit();
        particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xe05252, 14);
      }
    });

    coffees.forEach((c) => {
      if (c.taken) return;
      c.mesh.rotation.y += dt * 2.8;
      if (phase === 'playing' && c.row === row && Math.abs(c.x - guest.position.x) < 0.9) {
        c.taken = true;
        scene.remove(c.mesh);
        score += 60;
        shell.showBanner('CÀ PHÊ SỮA ĐÁ! +60', false);
        ctx.sfx.pickup();
        particles.burst(c.mesh.position, 0xf5d27a, 14);
      }
    });

    guest.position.x += (col * 1.8 - guest.position.x) * Math.min(1, dt * 18);
    guest.position.z += (-row * ROW_SIZE - guest.position.z) * Math.min(1, dt * 18);
    if (hopT > 0) {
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

// ============================================================================
// 3. CATCH THY'S SNACKS 3D (Saigon Sunset Rooftop Café Terrace!)
// ============================================================================
function runSnacks3D(stage, ctx) {
  const DURATION = ctx.duration || 25;
  const L = pickLang(ctx, {
    en: {
      title: "Catch Thy's<br />Snacks 3D",
      subtitle: 'Slide your woven basket to catch Thy’s favorites—Gummy Bears, Boba & Mochi—and DODGE crunchy sweet things like Oreos, Cookies & Waffle Cones!',
      legend: `
      <div><strong>🐻 +100</strong>Gummy Bears<br />Thy’s #1!</div>
      <div><strong>🧋 +70</strong>Boba Tea &amp;<br />Soft Mochi</div>
      <div><strong>❌ -90</strong>Dodge Oreos<br />&amp; Cookies!</div>
    `,
      start: 'Start Catching →',
      slide: '◀ SLIDE BASKET ▶',
      go: 'CATCH GUMMY BEARS!',
      gummy: 'GUMMY BEAR! +100',
      yum: (n) => `YUM! +${n}`,
      oreo: 'NOOO OREO! -90 ❌',
      waffle: 'CRUNCHY WAFFLE! -70 ❌',
      cookie: 'CRUNCHY COOKIE! -70 ❌',
      summary: (g, b) => `Thy approves! You caught ${g} gummy bears (with only ${b} crunchy-sweet slip-ups)!`
    },
    vi: {
      title: 'Hứng Đồ Ăn Vặt<br />Của Thy 3D',
      subtitle: 'Trượt giỏ để hứng món Thy thích — kẹo dẻo gấu, trà sữa và mochi — và NÉ đồ ngọt giòn như Oreo, bánh quy và ốc quế!',
      legend: `
      <div><strong>🐻 +100</strong>Kẹo dẻo gấu<br />món số 1 của Thy!</div>
      <div><strong>🧋 +70</strong>Trà sữa &amp;<br />mochi mềm</div>
      <div><strong>❌ -90</strong>Né Oreo<br />&amp; bánh quy!</div>
    `,
      start: 'Bắt đầu hứng →',
      slide: '◀ TRƯỢT GIỎ ▶',
      go: 'HỨNG KẸO DẺO NÀO!',
      gummy: 'KẸO DẺO GẤU! +100',
      yum: (n) => `NGON! +${n}`,
      oreo: 'ÔI KHÔNG, OREO! -90 ❌',
      waffle: 'ỐC QUẾ GIÒN! -70 ❌',
      cookie: 'BÁNH QUY GIÒN! -70 ❌',
      summary: (g, b) => `Thy duyệt! Bạn hứng được ${g} kẹo dẻo gấu (chỉ lỡ tay ${b} lần với đồ ngọt giòn)!`
    }
  });

  const shell = createFullScreen3D(stage, ctx, {
    badge: 'Saigon Rooftop Café',
    title: L.title,
    subtitle: L.subtitle,
    legendHtml: L.legend,
    startBtnLabel: L.start,
    statEmoji: '🐻',
    duration: DURATION,
    controlsHtml: `
      <div class="fs3d-slider-track" id="sn3-slider" aria-label="Slide to move basket">
        <div class="fs3d-slider-knob" id="sn3-knob">${L.slide}</div>
      </div>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.0085,
    baseFov: 52,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 3.8, 10.2);
  camera.lookAt(0, 3.0, 0);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x204d34, 1.05));
  const sun = new THREE.DirectionalLight(0xffd494, 1.5);
  sun.position.set(8, 14, 10);
  scene.add(sun);

  addSunsetSkyAndSkyline(scene, -110);

  // Rooftop Wooden Terrace Counter + Pergola + Warm Fairy Lights!
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.55, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.65 })
  );
  counter.position.set(0, -0.28, 0);
  scene.add(counter);

  const pergolaMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1a, roughness: 0.8 });
  [-5.2, 5.2].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 9, 0.32), pergolaMat);
    post.position.set(x, 4.2, -1.2);
    scene.add(post);
  });
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.32, 0.32), pergolaMat);
  topBeam.position.set(0, 8.6, -1.2);
  scene.add(topBeam);

  // Glowing golden rooftop string lights!
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0b3 });
  for (let i = -4; i <= 4; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bulbMat);
    bulb.position.set(i * 1.15, 8.15 + Math.abs(i) * 0.08, -1.1);
    scene.add(bulb);
  }

  // Potted plants on terrace edges (nod to Thy's gardening!)
  [-4.4, 4.4].forEach((x) => {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.28, 0.6, 10),
      new THREE.MeshStandardMaterial({ color: 0xb85d38, roughness: 0.75 })
    );
    pot.position.set(x, 0.3, -0.8);
    scene.add(pot);
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.55),
      new THREE.MeshStandardMaterial({ color: 0x1e7d47, roughness: 0.7 })
    );
    bush.position.set(x, 0.9, -0.8);
    scene.add(bush);
  });

  // 3D Woven Emerald & Gold Basket
  const basket = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 0.76, 0.65, 18),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.5 })
  );
  bowl.position.y = 0.35;
  basket.add(bowl);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.0, 0.09, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.7, roughness: 0.2 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.68;
  basket.add(rim);
  scene.add(basket);

  // High-DPI Retina 512x128 snack badge so every item is crystal-clear on phones!
  function makeSnackBadge(text, isBad) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = isBad ? '#dc2626' : '#0f7640';
    g.beginPath();
    g.roundRect(10, 14, 492, 100, 50);
    g.fill();
    g.strokeStyle = isBad ? '#fef08a' : '#ffffff';
    g.lineWidth = 8;
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = 'bold 42px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 256, 66);

    const tex = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sprite.scale.set(2.35, 0.59, 1);
    return sprite;
  }

  function addRingHalo(group, isBad) {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.08, 10, 26),
      new THREE.MeshBasicMaterial({ color: isBad ? 0xef4444 : 0x22c55e })
    );
    halo.position.set(0, 0.15, -0.25);
    group.add(halo);
    if (isBad) {
      // Bold diagonal red slash across halo for instant visual "NO!"
      const slash = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.12, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      slash.rotation.z = Math.PI / 4;
      slash.position.set(0, 0.15, -0.22);
      group.add(slash);
    }
  }

  function makeGummyBear() {
    const g = new THREE.Group();
    addRingHalo(g, false);
    const cols = [0xff2e63, 0xff9f1c, 0x06d6a0, 0xa855f7, 0x00bbf9];
    const col = cols[Math.floor(Math.random() * cols.length)];
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.28,
      roughness: 0.15,
      transparent: true,
      opacity: 0.95
    });
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), mat);
    torso.scale.set(0.95, 1.15, 0.85);
    torso.position.y = -0.05;
    g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), mat);
    head.position.y = 0.56;
    g.add(head);
    [-0.24, 0.24].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat);
      ear.position.set(ex, 0.84, 0);
      g.add(ear);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat);
      paw.position.set(ex * 1.45, 0.05, 0.22);
      g.add(paw);
    });
    const lbl = makeSnackBadge('🐻 GUMMY +100', false);
    lbl.position.y = 1.45;
    g.add(lbl);
    return g;
  }

  function makeBoba() {
    const g = new THREE.Group();
    addRingHalo(g, false);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.3, 0.92, 14),
      new THREE.MeshStandardMaterial({ color: 0xf3d5b5, roughness: 0.25 })
    );
    cup.position.y = 0.05;
    g.add(cup);
    // Visible dark tapioca pearls at the bottom of the cup!
    const pearlMat = new THREE.MeshBasicMaterial({ color: 0x1c1917 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), pearlMat);
      p.position.set(Math.cos(a) * 0.24, -0.26, Math.sin(a) * 0.24);
      g.add(p);
    }
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    lid.position.y = 0.5;
    g.add(lid);
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.65, 8),
      new THREE.MeshStandardMaterial({ color: 0x0a3d1f })
    );
    straw.position.set(0.06, 0.82, 0);
    straw.rotation.z = -0.15;
    g.add(straw);
    const lbl = makeSnackBadge('🧋 BOBA +70', false);
    lbl.position.y = 1.45;
    g.add(lbl);
    return g;
  }

  function makeMochi() {
    const g = new THREE.Group();
    addRingHalo(g, false);
    const m1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0x9d174d, emissiveIntensity: 0.14, roughness: 0.55 })
    );
    m1.scale.set(1.18, 0.72, 1.18);
    m1.position.y = -0.08;
    g.add(m1);
    const m2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.55 })
    );
    m2.scale.set(1.15, 0.72, 1.15);
    m2.position.y = 0.4;
    g.add(m2);
    const lbl = makeSnackBadge('🍡 MOCHI +60', false);
    lbl.position.y = 1.3;
    g.add(lbl);
    return g;
  }

  function makeOreo() {
    // Iconic 3D dark-chocolate / bright white creme / dark-chocolate Oreo sandwich cookie!
    const g = new THREE.Group();
    addRingHalo(g, true);
    const waferMat = new THREE.MeshStandardMaterial({ color: 0x1c1411, roughness: 0.75 });
    const cremeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.18, roughness: 0.4 });
    const groupOreo = new THREE.Group();
    const topWafer = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.14, 18), waferMat);
    topWafer.position.y = 0.14;
    groupOreo.add(topWafer);
    const creme = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 18), cremeMat);
    groupOreo.add(creme);
    const botWafer = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.14, 18), waferMat);
    botWafer.position.y = -0.14;
    groupOreo.add(botWafer);
    // Tilt cleanly toward camera so the black-white-black Oreo layers pop!
    groupOreo.rotation.set(0.72, 0, 0.25);
    groupOreo.position.y = 0.15;
    g.add(groupOreo);

    const lbl = makeSnackBadge('❌ OREO', true);
    lbl.position.y = 1.35;
    g.add(lbl);
    return g;
  }

  function makeWaffleCone() {
    const g = new THREE.Group();
    addRingHalo(g, true);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 1.15, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9943b, roughness: 0.78 })
    );
    cone.rotation.x = Math.PI;
    cone.rotation.z = 0.18;
    cone.position.y = 0.12;
    g.add(cone);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.06, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x9c5e1a })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0.1, 0.68, 0);
    g.add(rim);
    const lbl = makeSnackBadge('❌ WAFFLE', true);
    lbl.position.y = 1.35;
    g.add(lbl);
    return g;
  }

  function makeCrunchyCookie() {
    const g = new THREE.Group();
    addRingHalo(g, true);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xc27832, roughness: 0.8 })
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 0.15;
    g.add(disc);
    const chipMat = new THREE.MeshStandardMaterial({ color: 0x261206 });
    [[-0.22, 0.32], [0.22, 0.28], [0, -0.05], [-0.18, 0.02], [0.24, 0.04], [0, 0.42]].forEach(([x, y]) => {
      const chip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), chipMat);
      chip.position.set(x, y, 0.12);
      g.add(chip);
    });
    const lbl = makeSnackBadge('❌ COOKIE', true);
    lbl.position.y = 1.35;
    g.add(lbl);
    return g;
  }

  const particles = createParticlePool(scene);
  const falling = [];
  const BOUND_X = 3.2;

  const sliderTrack = root.querySelector('#sn3-slider');
  const sliderKnob = root.querySelector('#sn3-knob');

  let phase = 'ready';
  let basketX = 0;
  let targetX = 0;
  let basketPop = 0;
  let score = 0;
  let gummies = 0;
  let badHits = 0;
  let shake = 0;
  let spawnAcc = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;
  const keys = { left: false, right: false };

  function setFromEl(el, clientX) {
    const rect = el.getBoundingClientRect();
    const pct = THREE.MathUtils.clamp((clientX - rect.left) / rect.width, 0, 1);
    targetX = (pct * 2 - 1) * BOUND_X;
    sliderKnob.style.left = `${pct * 100}%`;
  }

  [renderer.domElement, sliderTrack].forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      if (phase !== 'playing') return;
      if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (_) {} }
      setFromEl(el, e.clientX);
    });
    el.addEventListener('pointermove', (e) => {
      if (phase !== 'playing') return;
      if (e.buttons > 0 || e.pointerType === 'mouse') setFromEl(el, e.clientX);
    });
  });

  const onKD = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
  };
  const onKU = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
  };
  window.addEventListener('keydown', onKD);
  window.addEventListener('keyup', onKU);

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner(L.go);
  });

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (phase === 'playing') {
      const elapsed = (performance.now() - startTime) / 1000;
      const left = Math.max(0, DURATION - elapsed);
      shell.setHud(score, gummies, left);

      if (keys.left) {
        targetX = Math.max(-BOUND_X, targetX - 6.8 * dt);
        sliderKnob.style.left = `${((targetX / BOUND_X) * 0.5 + 0.5) * 100}%`;
      }
      if (keys.right) {
        targetX = Math.min(BOUND_X, targetX + 6.8 * dt);
        sliderKnob.style.left = `${((targetX / BOUND_X) * 0.5 + 0.5) * 100}%`;
      }

      const dx = targetX - basketX;
      basketX += dx * Math.min(1, dt * 18);
      basket.position.x = basketX;
      basket.rotation.z = THREE.MathUtils.clamp(-dx * 0.14, -0.25, 0.25);

      if (basketPop > 0) {
        basketPop = Math.max(0, basketPop - dt * 6);
        basket.scale.setScalar(1 + Math.sin(basketPop * Math.PI) * 0.16);
      } else {
        basket.scale.setScalar(1);
      }

      spawnAcc += dt;
      if (spawnAcc >= 0.72) {
        spawnAcc = 0;
        const roll = Math.random();
        let item;
        if (roll < 0.34) item = { kind: 'gummy', bad: false, pts: 100, mesh: makeGummyBear() };
        else if (roll < 0.50) item = { kind: 'boba', bad: false, pts: 70, mesh: makeBoba() };
        else if (roll < 0.64) item = { kind: 'mochi', bad: false, pts: 60, mesh: makeMochi() };
        else if (roll < 0.78) item = { kind: 'oreo', bad: true, pts: -90, mesh: makeOreo() };
        else if (roll < 0.90) item = { kind: 'cookie', bad: true, pts: -70, mesh: makeCrunchyCookie() };
        else item = { kind: 'waffle', bad: true, pts: -70, mesh: makeWaffleCone() };

        item.mesh.position.set((Math.random() * 2 - 1) * (BOUND_X - 0.35), 8.2, 0);
        item.vy = 2.35 + Math.random() * 1.05 + elapsed * 0.04;
        scene.add(item.mesh);
        falling.push(item);
      }

      for (let i = falling.length - 1; i >= 0; i--) {
        const it = falling[i];
        it.mesh.position.y -= it.vy * dt;
        // Gently wobble toward camera (instead of full spin) so snacks stay front-facing & ultra-recognizable!
        it.mesh.rotation.y = Math.sin(t * 2.5 + i) * 0.28;

        const caught =
          it.mesh.position.y <= 1.1 &&
          it.mesh.position.y >= 0.1 &&
          Math.abs(it.mesh.position.x - basketX) <= 1.22;

        if (caught) {
          scene.remove(it.mesh);
          falling.splice(i, 1);
          score = Math.max(0, score + it.pts);
          basketPop = 1;

          if (!it.bad) {
            if (it.kind === 'gummy') {
              gummies++;
              shell.showBanner(L.gummy, false);
            } else {
              shell.showBanner(L.yum(it.pts), false);
            }
            ctx.sfx.pickup();
            particles.burst(new THREE.Vector3(basketX, 0.9, 0), 0xff9f1c, 15);
          } else {
            badHits++;
            shake = 0.3;
            shell.showBanner(
              it.kind === 'oreo' ? L.oreo : it.kind === 'waffle' ? L.waffle : L.cookie,
              true
            );
            ctx.sfx.hit();
            particles.burst(new THREE.Vector3(basketX, 0.9, 0), 0xdc2626, 16);
          }
          continue;
        }
        if (it.mesh.position.y < -1.2) {
          scene.remove(it.mesh);
          falling.splice(i, 1);
        }
      }

      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, L.summary(gummies, badHits));
      }
    } else {
      basket.position.x = Math.sin(t * 1.1) * 1.8;
      basket.rotation.z = -Math.cos(t * 1.1) * 0.1;
    }

    if (shake > 0) {
      shake -= dt;
      camera.position.x = (Math.random() - 0.5) * 0.35;
    } else {
      camera.position.x = basket.position.x * 0.14;
    }
    camera.lookAt(0, 3.0, 0);

    particles.update(dt);
    renderer.render(scene, camera);
  }
  animate();

  ctx.registerCleanup(() => {
    alive = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKD);
    window.removeEventListener('keyup', onKU);
    shell.dispose();
  });
}

// ============================================================================
// 4. 3D DANCE-FLOOR RHYTHM HIGHWAY (GEM Center Castor Hall Grand Stage 3D!)
// ============================================================================
function runRhythm3D(stage, ctx) {
  const DURATION = ctx.duration || 25;
  const L = pickLang(ctx, {
    en: {
      title: '3D Dance-Floor<br />Rhythm Finale',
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
      title: 'Sàn Nhảy 3D<br />Theo Nhịp',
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
      <button type="button" class="fs3d-ctrl fs3d-ctrl--cyan" data-lane="0">${L.lanes[0]}</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" data-lane="1">${L.lanes[1]}</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--pink" data-lane="2">${L.lanes[2]}</button>
    `,
    bgHex: 0x071a12,
    fogDensity: 0.02,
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
  const cTop = new THREE.Color(0x040d18);
  const cLow = new THREE.Color(0x0f472a);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = Math.max(0, pos.getY(i) / 160);
    tmp.copy(cLow).lerp(cTop, Math.min(1, y * 1.4));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));

  scene.add(new THREE.HemisphereLight(0xfff3cf, 0x05180d, 0.95));
  const stageLight = new THREE.PointLight(0xf5d27a, 3.6, 55);
  stageLight.position.set(0, 7.5, -8);
  scene.add(stageLight);

  // Glossy dark emerald dance runway
  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 0.2, 40),
    new THREE.MeshStandardMaterial({ color: 0x0c2c1b, metalness: 0.45, roughness: 0.25 })
  );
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
  scene.add(archRing);

  // Scrolling golden dancefloor bars + pulsing side equalizer towers
  const eqTowers = [];
  for (let z = -2; z >= -28; z -= 4.2) {
    [-4.3, 4.3].forEach((x) => {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 3.8, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x165e37, emissive: 0x0f4d2b, emissiveIntensity: 0.8 })
      );
      p.position.set(x, 1.9, z);
      scene.add(p);
      eqTowers.push(p);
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
      shell.showBanner(isPerfect ? `${L.perfect} +${pts}${mult > 1 ? ` (${mult}x)` : ''}` : `${L.great} +${pts}`, false);
      if (isPerfect) ctx.sfx.perfect();
      else ctx.sfx.good();
      particles.burst(new THREE.Vector3(LANE_X[lane], 0.5, HIT_Z), laneColors[lane], isPerfect ? 18 : 10);
    } else {
      combo = 0;
      shell.showBanner(L.miss, true);
      ctx.sfx.tap();
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    beatCount = -1;
    shell.showBanner(L.open);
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
      p.material.emissive.setHex(combo >= 5 ? (i % 2 === 0 ? 0xe0b354 : 0x22c55e) : 0x125a34);
    });

    hitRings.forEach((r, idx) => {
      if (padPulse[idx] > 0) {
        padPulse[idx] = Math.max(0, padPulse[idx] - dt * 6);
        r.scale.setScalar(1 + padPulse[idx] * 0.38);
      } else {
        r.scale.setScalar(1);
      }
    });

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
  runImmigration3D,
  runCrossStreet3D,
  runSnacks3D,
  runRhythm3D
});
