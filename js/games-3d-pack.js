/**
 * ============================================================================
 * MINH & THY — 4 MOBILE-FIRST 3D THREE.JS WEDDING MINI-GAMES
 * ============================================================================
 * Exposes window.Wedding3DGames:
 *   1. runImmigration3D(stage, ctx)  — SGN Immigration Stamp Rush 3D (Swipe + Tap)
 *   2. runCrossStreet3D(stage, ctx)  — Cross the Vietnam Street 3D (Tap + Swipe)
 *   3. runSnacks3D(stage, ctx)       — Catch Thy's Snacks 3D (Thumb Slider + Drag)
 *   4. runRhythm3D(stage, ctx)       — 3D Dance-Floor Rhythm Highway (Big Thumb Pads)
 *
 * Mobile-first design:
 *   - Uses flex-filling WebGL canvases inside a zero-scroll 100dvh mobile frame.
 *   - Dynamically computes horizontal FOV so portrait phone screens NEVER crop
 *     left/right lanes, passports, stamps, or falling snacks.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

// ----------------------------------------------------------------------------
// SHARED MOBILE-FIRST 3D UTILITIES
// ----------------------------------------------------------------------------
function isNarrowScreen() {
  return window.innerWidth <= 720;
}

/**
 * Ensures a desired horizontal half-width is visible even on narrow portrait phones
 * by automatically widening vertical FOV when aspect < 1.15.
 */
function applyResponsiveFov(camera, baseFov, minAspect = 1.25) {
  const aspect = Math.max(0.45, camera.aspect);
  if (aspect < minAspect) {
    const baseRad = THREE.MathUtils.degToRad(baseFov);
    const neededTanH = Math.tan(baseRad / 2) * minAspect;
    const newFovRad = 2 * Math.atan(neededTanH / aspect);
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(newFovRad), baseFov, 86);
  } else {
    camera.fov = baseFov;
  }
  camera.updateProjectionMatrix();
}

function createViewportRenderer(wrapEl, bgHex, fogDensity = 0, baseFov = 54, minAspect = 1.25) {
  document.body.classList.add('is-playing-3d');

  function measure() {
    const w = Math.max(260, Math.floor(wrapEl.clientWidth || window.innerWidth - 24));
    let h = Math.floor(wrapEl.clientHeight);
    if (!h || h < 180) {
      h = isNarrowScreen()
        ? Math.max(250, Math.min(430, Math.floor(window.innerHeight * 0.52)))
        : Math.max(360, Math.min(460, Math.round(w * 0.72)));
    }
    return { w, h };
  }

  const { w: initW, h: initH } = measure();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);
  if (fogDensity > 0) {
    scene.fog = new THREE.FogExp2(bgHex, fogDensity);
  }

  const camera = new THREE.PerspectiveCamera(baseFov, initW / initH, 0.1, 180);
  applyResponsiveFov(camera, baseFov, minAspect);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initW, initH, false);
  renderer.shadowMap.enabled = !isNarrowScreen(); // keep 60fps buttery smooth on older phones
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.className = 'game-canvas game-canvas--3d';
  wrapEl.appendChild(renderer.domElement);

  const syncSize = () => {
    const { w, h } = measure();
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    applyResponsiveFov(camera, baseFov, minAspect);
    renderer.setSize(w, h, false);
  };

  window.addEventListener('resize', syncSize);
  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(syncSize);
    ro.observe(wrapEl);
  }
  // Measure again on next frame once flex layout settles
  requestAnimationFrame(syncSize);

  function dispose() {
    document.body.classList.remove('is-playing-3d');
    window.removeEventListener('resize', syncSize);
    if (ro) ro.disconnect();
    try {
      renderer.dispose();
      renderer.forceContextLoss();
    } catch (_) {
      // ignore
    }
  }

  return { scene, camera, renderer, dispose, syncSize };
}

function makeLabelSprite(text, bgColor = 'rgba(10,61,31,0.92)', textColor = '#fcf8f5', scaleX = 1.75) {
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
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleX, scaleX * 0.25, 1);
  return sprite;
}

function createParticlePool(scene) {
  const items = [];
  const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  function burst(pos, colorHex, count = 12) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      scene.add(m);
      items.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 7,
        vy: 2.2 + Math.random() * 5,
        vz: (Math.random() - 0.5) * 7,
        life: 0.52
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
      p.vy -= 14 * dt;
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / 0.52));
      if (p.life <= 0) {
        scene.remove(p.mesh);
        items.splice(i, 1);
      }
    }
  }

  return { burst, update };
}

// ============================================================================
// 3D GAME 1: SGN IMMIGRATION STAMP RUSH 3D (Swipe Left/Right OR Tap Buttons!)
// ============================================================================
function runImmigration3D(stage, ctx) {
  const DURATION = 25;

  const PASSPORTS = [
    { valid: true, name: 'TAI (MATCHMAKER)', country: 'USA · VIP E-VISA', expiry: 'EXP: DEC 2028', purpose: 'Introduced Minh & Thy!', avatar: '🕶️' },
    { valid: true, name: 'MICHAEL (DANCE CREW)', country: 'USA · E-VISA OK', expiry: 'EXP: MAR 2028', purpose: 'Steal Jam at Castor Hall', avatar: '🕺🏻' },
    { valid: false, name: '3 CATS IN AO DAI', country: 'CATLANDIA', expiry: 'EXP: MEOW 2099', purpose: 'Definitely Human', avatar: '🐱', reason: 'Not human!' },
    { valid: true, name: 'ROSETTA (SF CREW)', country: 'USA · E-VISA OK', expiry: 'EXP: JUN 2027', purpose: 'San Francisco Bestie', avatar: '👩🏻' },
    { valid: false, name: 'SNACK BANDIT', country: 'USA · NO VISA', expiry: 'EXP: 2018 (EXPIRED)', purpose: "Steal Thy's Gummy Bears", avatar: '🦝', reason: 'Expired + Snack Thief!' },
    { valid: true, name: 'KHOI (SAXOPHONE)', country: 'VIETNAM · CITIZEN', expiry: 'EXP: JAN 2030', purpose: 'Live Sax Set at GEM', avatar: '🎷' },
    { valid: false, name: 'KEO LAC DEALER', country: 'CRUNCHY LAND', expiry: 'EXP: DEC 2026', purpose: 'Smuggle 50kg Keo Lac', avatar: '🥜', reason: 'Keo Lac Contraband!' },
    { valid: true, name: 'TAHOE SKI BUDDY', country: 'USA · E-VISA OK', expiry: 'EXP: NOV 2027', purpose: '1-Month Tahoe Reunion', avatar: '⛷️' },
    { valid: false, name: 'WRONG GROOM', country: 'UNKNOWN', expiry: 'EXP: 2015 (EXPIRED)', purpose: 'Drawn in Crayon', avatar: '🖍️', reason: 'Expired Crayon Visa!' },
    { valid: true, name: 'SEATTLE FLIGHT VIP', country: 'USA · E-VISA OK', expiry: 'EXP: AUG 2028', purpose: 'Minh & Thy Christmas!', avatar: '✈️' },
    { valid: false, name: 'TRAFFIC CONE', country: 'DISTRICT 1', expiry: 'EXP: NEVER', purpose: 'Block Grab Scooters', avatar: '🚧', reason: 'That is a traffic cone!' },
    { valid: true, name: 'UNCLE TUAN', country: 'USA · E-VISA OK', expiry: 'EXP: SEP 2027', purpose: 'GEM Center Floor 5 VIP', avatar: '👨🏻' }
  ];

  stage.innerHTML = `
    <div class="game3d-frame">
      <div class="mini-hud">
        <span>🛂 SGN Desk</span>
        <span>🔥 <strong id="im-streak">0x</strong></span>
        <span>★ <strong id="im-score">0</strong></span>
        <span>⏱ <strong id="im-time">${DURATION}s</strong></span>
      </div>
      <p class="mini-instruction">Swipe passport <strong>← REJECT</strong> / <strong>APPROVE →</strong> or tap below!</p>
      <div class="canvas-wrap canvas-wrap--3d" id="im-3d-wrap">
        <div class="hud-callout-overlay" id="im-callout"></div>
      </div>
      <div class="lane-controls">
        <button type="button" class="lane-btn lane-btn--reject" id="im-reject">❌ REJECT</button>
        <button type="button" class="lane-btn lane-btn--approve" id="im-approve">✅ APPROVE</button>
      </div>
    </div>
  `;

  const wrap = stage.querySelector('#im-3d-wrap');
  const scoreEl = stage.querySelector('#im-score');
  const streakEl = stage.querySelector('#im-streak');
  const timeEl = stage.querySelector('#im-time');
  const calloutEl = stage.querySelector('#im-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0x1b3326, 0, 50, 1.32);
  camera.position.set(0, 4.9, 3.85);
  camera.lookAt(0, 0.25, -0.1);

  scene.add(new THREE.HemisphereLight(0xfff3dc, 0x183022, 1.05));
  const deskLamp = new THREE.DirectionalLight(0xffe7ba, 1.45);
  deskLamp.position.set(2.5, 6, 3);
  scene.add(deskLamp);

  // Wooden SGN immigration counter
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.72 })
  );
  desk.position.set(0, -0.25, 0);
  scene.add(desk);

  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.04, 3.8),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.85 })
  );
  mat.position.set(0, 0.02, 0.15);
  scene.add(mat);

  // Overhead airport sign plaque
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 88;
  const sg = signCanvas.getContext('2d');
  sg.fillStyle = '#0a3d1f';
  sg.fillRect(0, 0, 512, 88);
  sg.strokeStyle = '#e0b354';
  sg.lineWidth = 6;
  sg.strokeRect(4, 4, 504, 80);
  sg.fillStyle = '#fcf8f5';
  sg.font = 'bold 28px Georgia, serif';
  sg.textAlign = 'center';
  sg.textBaseline = 'middle';
  sg.fillText('✈ TAN SON NHAT (SGN) IMMIGRATION', 256, 44);
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.82, 0.14),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signCanvas) })
  );
  signMesh.position.set(0, 1.85, -2.15);
  scene.add(signMesh);

  // Chunky 3D wooden stamps positioned neatly inside mobile view
  function makeStamp(colorHex, xPos) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.22, 0.6),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4 })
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
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
    );
    knob.position.y = 0.8;
    g.add(knob);
    g.position.set(xPos, 0.04, 1.4);
    g.userData.homeX = xPos;
    scene.add(g);
    return g;
  }

  const redStamp = makeStamp(0xc53030, -2.05);
  const greenStamp = makeStamp(0x18794e, 2.05);

  // 3D Passport Booklet with high-contrast large mobile-readable CanvasTexture
  const passCanvas = document.createElement('canvas');
  passCanvas.width = 512;
  passCanvas.height = 384;
  const passTex = new THREE.CanvasTexture(passCanvas);
  const passportGroup = new THREE.Group();
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.12, 2.88),
    new THREE.MeshStandardMaterial({ color: 0x1a365d, roughness: 0.6 })
  );
  cover.position.y = 0.06;
  passportGroup.add(cover);

  const pageMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.7, 2.74),
    new THREE.MeshBasicMaterial({ map: passTex })
  );
  pageMesh.rotation.x = -Math.PI / 2;
  pageMesh.position.y = 0.13;
  passportGroup.add(pageMesh);
  scene.add(passportGroup);

  const particles = createParticlePool(scene);

  function drawPassport(p, stampOverlay = '') {
    const g = passCanvas.getContext('2d');
    g.fillStyle = '#fdf8ef';
    g.fillRect(0, 0, 512, 384);

    g.fillStyle = p.valid ? '#0a3d1f' : '#2c3e50';
    g.fillRect(0, 0, 512, 62);
    g.fillStyle = '#f5d27a';
    g.font = 'bold 26px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('VIETNAM E-VISA · ENTRY PASS', 256, 40);

    g.fillStyle = '#ede4d4';
    g.fillRect(20, 82, 126, 152);
    g.strokeStyle = '#0a3d1f';
    g.lineWidth = 3;
    g.strokeRect(20, 82, 126, 152);
    g.font = '76px serif';
    g.textAlign = 'center';
    g.fillText(p.avatar, 83, 180);

    g.textAlign = 'left';
    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('PASSENGER', 166, 104);
    g.fillStyle = '#0a3d1f';
    g.font = 'bold 30px sans-serif';
    g.fillText(p.name, 166, 138);

    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('VISA / EXPIRY', 166, 174);
    g.fillStyle = p.valid ? '#0f6a3b' : '#b91c1c';
    g.font = 'bold 25px sans-serif';
    g.fillText(p.country, 166, 206);
    g.fillText(p.expiry, 166, 236);

    g.fillStyle = 'rgba(10, 61, 31, 0.09)';
    g.fillRect(20, 256, 472, 106);
    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('PURPOSE OF VISIT', 36, 286);
    g.fillStyle = '#0a3d1f';
    g.font = 'bold 29px sans-serif';
    g.fillText(p.purpose, 36, 330);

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
  let score = 0;
  let streak = 0;
  let processed = 0;
  let correctCount = 0;
  let running = true;
  let animState = 'in';
  let animTimer = 0;
  let activeStamp = null;
  let outDir = 1;
  let toastTimer = null;
  const startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function showToast(text, good = true) {
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout-overlay is-visible ${good ? 'is-good' : 'is-bad'}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => calloutEl.classList.remove('is-visible'), 750);
  }

  function loadNextCard() {
    cardIdx++;
    if (cardIdx >= deck.length) {
      deck = [...PASSPORTS].sort(() => Math.random() - 0.5);
      cardIdx = 0;
    }
    currentCard = deck[cardIdx];
    drawPassport(currentCard, '');
    passportGroup.position.set(-5.4, 0.04, 0.05);
    passportGroup.rotation.y = 0.08;
    animState = 'in';
    animTimer = 0;
  }

  drawPassport(currentCard, '');
  passportGroup.position.set(-5.0, 0.04, 0.05);

  function decide(approve) {
    if (!running || (animState !== 'idle' && animState !== 'in')) return;
    passportGroup.position.set(0, 0.04, 0.05);
    passportGroup.rotation.y = 0;

    const isRight = approve === currentCard.valid;
    processed++;
    drawPassport(currentCard, approve ? 'APPROVED' : 'REJECTED');
    activeStamp = approve ? greenStamp : redStamp;
    outDir = approve ? 1 : -1;
    animState = 'stamping';
    animTimer = 0;

    if (isRight) {
      correctCount++;
      streak++;
      const mult = streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;
      const earned = Math.round(90 * mult);
      score += earned;
      showToast(
        currentCard.valid ? `APPROVED! +${earned}` : `CAUGHT! ${currentCard.reason} +${earned}`,
        true
      );
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(0, 0.6, 0.05), 0x4ade80, 12);
    } else {
      streak = 0;
      score = Math.max(0, score - 40);
      showToast(
        currentCard.valid ? 'Real guest! (-40)' : `Fake! ${currentCard.reason} (-40)`,
        false
      );
      ctx.sfx.wrong();
      particles.burst(new THREE.Vector3(0, 0.6, 0.05), 0xe05252, 12);
    }

    scoreEl.textContent = score;
    streakEl.textContent = `${streak}x`;
  }

  stage.querySelector('#im-approve').addEventListener('pointerdown', (e) => { e.preventDefault(); decide(true); });
  stage.querySelector('#im-reject').addEventListener('pointerdown', (e) => { e.preventDefault(); decide(false); });

  // Tinder-style swipe directly on the 3D passport!
  let swipeX = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { swipeX = e.clientX; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) >= 34) decide(dx > 0);
  });

  const onKey = (e) => {
    if (e.repeat) return;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); decide(true); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); decide(false); }
  };
  window.addEventListener('keydown', onKey);

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const elapsed = (now - startTime) / 1000;
    const left = Math.max(0, DURATION - elapsed);
    timeEl.textContent = `${Math.ceil(left)}s`;

    if (animState === 'in') {
      passportGroup.position.x += (0 - passportGroup.position.x) * Math.min(1, dt * 16);
      passportGroup.rotation.y *= 0.84;
      if (Math.abs(passportGroup.position.x) < 0.05) {
        passportGroup.position.x = 0;
        animState = 'idle';
      }
    } else if (animState === 'stamping' && activeStamp) {
      animTimer += dt;
      if (animTimer < 0.13) {
        const p = animTimer / 0.13;
        activeStamp.position.x = THREE.MathUtils.lerp(activeStamp.userData.homeX, 0.35, p);
        activeStamp.position.y = 0.04 + Math.sin(p * Math.PI) * 1.05;
        activeStamp.position.z = THREE.MathUtils.lerp(1.4, 0.05, p);
      } else if (animTimer < 0.25) {
        const p = (animTimer - 0.13) / 0.12;
        activeStamp.position.x = THREE.MathUtils.lerp(0.35, activeStamp.userData.homeX, p);
        activeStamp.position.y = 0.04 + Math.sin(p * Math.PI) * 0.65;
        activeStamp.position.z = THREE.MathUtils.lerp(0.05, 1.4, p);
      } else {
        activeStamp.position.set(activeStamp.userData.homeX, 0.04, 1.4);
        animState = 'out';
      }
    } else if (animState === 'out') {
      passportGroup.position.x += outDir * 24 * dt;
      if (Math.abs(passportGroup.position.x) > 5.5) {
        loadNextCard();
      }
    }

    particles.update(dt);
    renderer.render(scene, camera);

    if (left <= 0) {
      running = false;
      ctx.finishRound(score, `SGN Desk cleared! ${correctCount}/${processed} passports stamped correctly!`);
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  ctx.registerCleanup(() => {
    running = false;
    clearTimeout(toastTimer);
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    dispose();
  });
}

// ============================================================================
// 3D GAME 2: CROSS THE VIETNAM STREET 3D (Tap to Hop + Swipe Sideways!)
// ============================================================================
function runCrossStreet3D(stage, ctx) {
  const DURATION = 25;

  stage.innerHTML = `
    <div class="game3d-frame">
      <div class="mini-hud">
        <span>🛵 Cross Saigon</span>
        <span>🏁 <strong id="cs-cross">0</strong></span>
        <span>★ <strong id="cs-score">0</strong></span>
        <span>⏱ <strong id="cs-time">${DURATION}s</strong></span>
      </div>
      <p class="mini-instruction">Tap street or <strong>HOP ↑</strong> to cross motorbikes — swipe/tap ← → to sidestep!</p>
      <div class="canvas-wrap canvas-wrap--3d" id="cs-3d-wrap">
        <div class="hud-callout-overlay" id="cs-callout"></div>
      </div>
      <div class="rhythm-pads">
        <button type="button" class="rhythm-pad" id="cs-left">← LEFT</button>
        <button type="button" class="rhythm-pad rhythm-pad--gold" id="cs-up">HOP ↑</button>
        <button type="button" class="rhythm-pad" id="cs-right">RIGHT →</button>
      </div>
    </div>
  `;

  const wrap = stage.querySelector('#cs-3d-wrap');
  const scoreEl = stage.querySelector('#cs-score');
  const crossEl = stage.querySelector('#cs-cross');
  const timeEl = stage.querySelector('#cs-time');
  const calloutEl = stage.querySelector('#cs-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0xf3d4a5, 0.014, 54, 1.25);

  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x204d34, 1.0));
  const sun = new THREE.DirectionalLight(0xffd996, 1.4);
  sun.position.set(12, 20, 10);
  scene.add(sun);

  const ROW_SIZE = 2.0;
  const ROAD_ROWS = [1, 2, 3, 5, 6, 7];

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  for (let r = -1; r <= 10; r++) {
    const z = -r * ROW_SIZE;
    const isRoad = ROAD_ROWS.includes(r);
    const isFinish = r >= 8;
    const isMedian = r === 4 || r <= 0;
    const col = isFinish ? 0x9b1c1c : isRoad ? 0x323937 : 0x2c6e49;

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.3, ROW_SIZE - 0.04),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    strip.position.set(0, -0.15, z);
    worldGroup.add(strip);

    if (isRoad) {
      for (let x = -10; x <= 10; x += 2.6) {
        const dash = new THREE.Mesh(
          new THREE.PlaneGeometry(1.1, 0.12),
          new THREE.MeshBasicMaterial({ color: 0xfcf8f5 })
        );
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.02, z + ROW_SIZE / 2);
        worldGroup.add(dash);
      }
    }

    if (isMedian && r === 4) {
      [-6.5, 6.5].forEach((px) => {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.18, 1.8, 6),
          new THREE.MeshStandardMaterial({ color: 0x6e4f37 })
        );
        trunk.position.set(px, 0.9, z);
        worldGroup.add(trunk);
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.75),
          new THREE.MeshStandardMaterial({ color: 0x1e7d47 })
        );
        crown.position.set(px, 1.9, z);
        worldGroup.add(crown);
      });
    }
  }

  const finishSprite = makeLabelSprite('★ GEM CENTER ★', 'rgba(10,61,31,0.95)', '#f5d27a', 3.0);
  finishSprite.position.set(0, 2.2, -8 * ROW_SIZE);
  worldGroup.add(finishSprite);

  // Cute 3D Wedding Guest Avatar
  const guest = new THREE.Group();
  const gBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.85, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.6 })
  );
  gBody.position.y = 0.45;
  guest.add(gBody);
  const gTie = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.32, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xe0b354 })
  );
  gTie.position.y = 0.58;
  guest.add(gTie);
  const gHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.65 })
  );
  gHead.position.y = 1.15;
  guest.add(gHead);
  scene.add(guest);

  const vehicles = [];
  function makeVehicle(isCar, dir) {
    const g = new THREE.Group();
    if (isCar) {
      const col = Math.random() < 0.5 ? 0x16a34a : 0xffffff;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.7, 1.2),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
      );
      body.position.y = 0.46;
      g.add(body);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.48, 1.0),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      top.position.y = 0.98;
      g.add(top);
    } else {
      const bikeCol = [0x168049, 0xdc2626, 0x2563eb, 0xeab308][Math.floor(Math.random() * 4)];
      const bike = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.46, 0.5),
        new THREE.MeshStandardMaterial({ color: bikeCol, roughness: 0.4 })
      );
      bike.position.y = 0.34;
      g.add(bike);
      const rider = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: 0x168049 })
      );
      rider.position.y = 0.82;
      g.add(rider);
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xfcf8f5 })
      );
      helm.position.y = 1.24;
      g.add(helm);
    }
    if (dir < 0) g.rotation.y = Math.PI;
    return g;
  }

  ROAD_ROWS.forEach((row, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    const speed = 3.4 + (idx % 3) * 1.05;
    const isCarLane = row === 2 || row === 6;
    const count = isCarLane ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const m = makeVehicle(isCarLane, dir);
      const x = -11 + (i * 22) / count + Math.random() * 2.4;
      m.position.set(x, 0, -row * ROW_SIZE);
      scene.add(m);
      vehicles.push({ mesh: m, row, dir, speed, halfW: isCarLane ? 1.2 : 0.7 });
    }
  });

  const coffees = [];
  function spawnCoffees() {
    coffees.forEach((c) => scene.remove(c.mesh));
    coffees.length = 0;
    [2, 5, 7].forEach((row) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.58, 10),
        new THREE.MeshStandardMaterial({ color: 0xd4a373, emissive: 0x4a2c0c, emissiveIntensity: 0.3 })
      );
      const col = Math.floor(Math.random() * 5) - 2;
      cup.position.set(col * 1.7, 0.45, -row * ROW_SIZE);
      scene.add(cup);
      coffees.push({ mesh: cup, row, x: col * 1.7, taken: false });
    });
  }
  spawnCoffees();

  const particles = createParticlePool(scene);

  let row = 0;
  let col = 0;
  let maxRowThisPass = 0;
  let score = 0;
  let crossings = 0;
  let hopT = 0;
  let invuln = 0;
  let toastTimer = null;
  let running = true;
  const startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function showToast(text, good = true) {
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout-overlay is-visible ${good ? 'is-good' : 'is-bad'}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => calloutEl.classList.remove('is-visible'), 750);
  }

  function stepMove(dRow, dCol) {
    if (!running) return;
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
      scoreEl.textContent = score;
    }

    if (row >= 8) {
      crossings++;
      score += 200;
      crossEl.textContent = crossings;
      scoreEl.textContent = score;
      showToast('GEM CENTER! +200 ★', true);
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(col * 1.7, 1, -row * ROW_SIZE), 0xf5d27a, 20);
      row = 0;
      maxRowThisPass = 0;
      spawnCoffees();
    }
  }

  stage.querySelector('#cs-up').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(1, 0); });
  stage.querySelector('#cs-left').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, -1); });
  stage.querySelector('#cs-right').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, 1); });

  let swipeStart = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { swipeStart = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!swipeStart) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) stepMove(0, dx > 0 ? 1 : -1);
    else stepMove(1, 0);
  });

  const onKey = (e) => {
    if (e.repeat) return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.code === 'Space') { e.preventDefault(); stepMove(1, 0); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); stepMove(0, -1); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); stepMove(0, 1); }
  };
  window.addEventListener('keydown', onKey);

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const elapsed = (now - startTime) / 1000;
    const left = Math.max(0, DURATION - elapsed);
    timeEl.textContent = `${Math.ceil(left)}s`;

    const targetX = col * 1.7;
    const targetZ = -row * ROW_SIZE;
    guest.position.x += (targetX - guest.position.x) * Math.min(1, dt * 18);
    guest.position.z += (targetZ - guest.position.z) * Math.min(1, dt * 18);
    if (hopT > 0) {
      hopT = Math.max(0, hopT - dt * 6);
      guest.position.y = Math.sin(hopT * Math.PI) * 0.72;
    } else {
      guest.position.y = 0;
    }

    if (invuln > 0) {
      invuln -= dt;
      guest.visible = Math.floor(invuln * 16) % 2 === 0;
    } else {
      guest.visible = true;
    }

    vehicles.forEach((v) => {
      v.mesh.position.x += v.dir * v.speed * dt;
      if (v.mesh.position.x > 13) v.mesh.position.x = -13;
      if (v.mesh.position.x < -13) v.mesh.position.x = 13;

      if (invuln <= 0 && v.row === row && Math.abs(v.mesh.position.x - guest.position.x) < v.halfW + 0.35) {
        invuln = 1.0;
        row = Math.max(0, row - 1);
        score = Math.max(0, score - 50);
        scoreEl.textContent = score;
        showToast('BEEP BEEP! (-50)', false);
        ctx.sfx.hit();
        particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xe05252, 10);
      }
    });

    coffees.forEach((c) => {
      if (c.taken) return;
      c.mesh.rotation.y += dt * 2.5;
      if (c.row === row && Math.abs(c.x - guest.position.x) < 0.85) {
        c.taken = true;
        scene.remove(c.mesh);
        score += 60;
        scoreEl.textContent = score;
        showToast('CÀ PHÊ SỮA ĐÁ +60 ☕', true);
        ctx.sfx.pickup();
        particles.burst(c.mesh.position, 0xf5d27a, 10);
      }
    });

    // Centered high-angle camera on phones so oncoming traffic on BOTH sides is clearly visible
    const sideOffset = isNarrowScreen() ? 0.9 : 3.2;
    camera.position.set(guest.position.x * 0.3 + sideOffset, 9.8, guest.position.z + 7.2);
    camera.lookAt(guest.position.x * 0.25, 0.3, guest.position.z - 2.6);

    particles.update(dt);
    renderer.render(scene, camera);

    if (left <= 0) {
      running = false;
      ctx.finishRound(score, `Saigon traffic pro! You crossed the boulevard ${crossings} time${crossings === 1 ? '' : 's'}!`);
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  ctx.registerCleanup(() => {
    running = false;
    clearTimeout(toastTimer);
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    dispose();
  });
}

// ============================================================================
// 3D GAME 3: CATCH THY'S SNACKS 3D (Dedicated Thumb Slider Bar Below Canvas!)
// ============================================================================
function runSnacks3D(stage, ctx) {
  const DURATION = 25;

  stage.innerHTML = `
    <div class="game3d-frame">
      <div class="mini-hud">
        <span>🐻 Thy's Snacks</span>
        <span>🐻 <strong id="sn3-gummies">0</strong></span>
        <span>★ <strong id="sn3-score">0</strong></span>
        <span>⏱ <strong id="sn3-time">${DURATION}s</strong></span>
      </div>
      <p class="mini-instruction">Catch <strong>Gummy Bears &amp; Boba</strong> — DODGE <strong>Kẹo Lạc &amp; Crunchy Cookies ❌</strong>!</p>
      <div class="canvas-wrap canvas-wrap--3d" id="sn3-3d-wrap">
        <div class="hud-callout-overlay" id="sn3-callout"></div>
      </div>
      <div class="thumb-slider-track" id="sn3-slider" aria-label="Slide thumb to move snack basket">
        <div class="thumb-slider-knob" id="sn3-knob">◀ SLIDE BASKET ▶</div>
      </div>
    </div>
  `;

  const wrap = stage.querySelector('#sn3-3d-wrap');
  const sliderTrack = stage.querySelector('#sn3-slider');
  const sliderKnob = stage.querySelector('#sn3-knob');
  const scoreEl = stage.querySelector('#sn3-score');
  const gummyEl = stage.querySelector('#sn3-gummies');
  const timeEl = stage.querySelector('#sn3-time');
  const calloutEl = stage.querySelector('#sn3-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0xf7e7d3, 0, 52, 1.28);
  camera.position.set(0, 3.6, 9.6);
  camera.lookAt(0, 2.7, 0);

  scene.add(new THREE.HemisphereLight(0xfffaf0, 0x456b50, 1.08));
  const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.3);
  keyLight.position.set(4, 10, 6);
  scene.add(keyLight);

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.5, 3.5),
    new THREE.MeshStandardMaterial({ color: 0x8d5b36, roughness: 0.7 })
  );
  counter.position.set(0, -0.25, 0);
  scene.add(counter);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 14),
    new THREE.MeshStandardMaterial({ color: 0x164a2b, roughness: 0.9 })
  );
  wall.position.set(0, 4.8, -2.5);
  scene.add(wall);

  // 3D Woven Snack Basket
  const basket = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.96, 0.74, 0.62, 16),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.55 })
  );
  bowl.position.y = 0.34;
  basket.add(bowl);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.08, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.65, roughness: 0.25 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.64;
  basket.add(rim);
  scene.add(basket);

  const lblScale = isNarrowScreen() ? 1.55 : 1.75;

  function makeGummyBear() {
    const g = new THREE.Group();
    const gummyColors = [0xff4d6d, 0xff9f1c, 0x2ec4b6, 0x9b5de5, 0x4cc9f0];
    const col = gummyColors[Math.floor(Math.random() * gummyColors.length)];
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.2, transparent: true, opacity: 0.92 });
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat);
    torso.scale.set(0.95, 1.15, 0.85);
    g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat);
    head.position.y = 0.44;
    g.add(head);
    [-0.17, 0.17].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat);
      ear.position.set(ex, 0.64, 0);
      g.add(ear);
    });
    const lbl = makeLabelSprite('GUMMY +100', 'rgba(15,106,59,0.94)', '#fff8e2', lblScale);
    lbl.position.y = 1.02;
    g.add(lbl);
    return g;
  }

  function makeBoba() {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.2, 0.64, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9a773, roughness: 0.35 })
    );
    g.add(cup);
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.45, 6),
      new THREE.MeshStandardMaterial({ color: 0x0a3d1f })
    );
    straw.position.y = 0.48;
    g.add(straw);
    const lbl = makeLabelSprite('BOBA +70', 'rgba(15,106,59,0.94)', '#fff8e2', lblScale);
    lbl.position.y = 0.94;
    g.add(lbl);
    return g;
  }

  function makeMochi() {
    const g = new THREE.Group();
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xf9c6d4, roughness: 0.65 })
    );
    m.scale.set(1.15, 0.72, 1.15);
    g.add(m);
    const lbl = makeLabelSprite('MOCHI +60', 'rgba(15,106,59,0.94)', '#fff8e2', lblScale);
    lbl.position.y = 0.82;
    g.add(lbl);
    return g;
  }

  function makeKeoLac() {
    const g = new THREE.Group();
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.28, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xd4943a, roughness: 0.45 })
    );
    g.add(bar);
    const nutMat = new THREE.MeshStandardMaterial({ color: 0xf2d7a7, roughness: 0.7 });
    [[-0.24, 0.14, 0.08], [0, 0.15, -0.06], [0.24, 0.14, 0.06]].forEach(([x, y, z]) => {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), nutMat);
      nut.position.set(x, y, z);
      g.add(nut);
    });
    const lbl = makeLabelSprite('KẸO LẠC ❌', 'rgba(185,28,28,0.95)', '#ffffff', lblScale);
    lbl.position.y = 0.74;
    g.add(lbl);
    return g;
  }

  function makeCrunchyCookie() {
    const g = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0xb97a3d, roughness: 0.85 })
    );
    disc.rotation.x = Math.PI / 2;
    g.add(disc);
    const chipMat = new THREE.MeshStandardMaterial({ color: 0x3b2314 });
    [[-0.14, 0.12], [0.16, 0.08], [0, -0.14]].forEach(([x, y]) => {
      const chip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), chipMat);
      chip.position.set(x, y, 0.07);
      g.add(chip);
    });
    const lbl = makeLabelSprite('COOKIE ❌', 'rgba(185,28,28,0.95)', '#ffffff', lblScale);
    lbl.position.y = 0.8;
    g.add(lbl);
    return g;
  }

  const particles = createParticlePool(scene);
  const falling = [];
  const BOUND_X = 3.2; // Always fits cleanly inside portrait phone screens!

  let basketX = 0;
  let targetX = 0;
  let score = 0;
  let gummies = 0;
  let badHits = 0;
  let shake = 0;
  let spawnAcc = 0;
  let toastTimer = null;
  let running = true;
  const keys = { left: false, right: false };
  const startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function showToast(text, good = true) {
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout-overlay is-visible ${good ? 'is-good' : 'is-bad'}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => calloutEl.classList.remove('is-visible'), 750);
  }

  function setFromElementX(el, clientX) {
    const rect = el.getBoundingClientRect();
    const pct = THREE.MathUtils.clamp((clientX - rect.left) / rect.width, 0, 1);
    targetX = (pct * 2 - 1) * BOUND_X;
    sliderKnob.style.left = `${pct * 100}%`;
  }

  // Both direct canvas touch AND dedicated bottom thumb slider bar work smoothly!
  [renderer.domElement, sliderTrack].forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      setFromElementX(el, e.clientX);
    });
    el.addEventListener('pointermove', (e) => {
      if (e.buttons > 0 || e.pointerType === 'mouse') setFromElementX(el, e.clientX);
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

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const elapsed = (now - startTime) / 1000;
    const left = Math.max(0, DURATION - elapsed);
    timeEl.textContent = `${Math.ceil(left)}s`;

    if (keys.left) {
      targetX = Math.max(-BOUND_X, targetX - 6.5 * dt);
      sliderKnob.style.left = `${((targetX / BOUND_X) * 0.5 + 0.5) * 100}%`;
    }
    if (keys.right) {
      targetX = Math.min(BOUND_X, targetX + 6.5 * dt);
      sliderKnob.style.left = `${((targetX / BOUND_X) * 0.5 + 0.5) * 100}%`;
    }

    const dx = targetX - basketX;
    basketX += dx * Math.min(1, dt * 18);
    basket.position.x = basketX;
    basket.rotation.z = THREE.MathUtils.clamp(-dx * 0.14, -0.24, 0.24);

    spawnAcc += dt;
    if (spawnAcc >= 0.58) {
      spawnAcc = 0;
      const roll = Math.random();
      let item;
      if (roll < 0.34) item = { kind: 'gummy', bad: false, pts: 100, mesh: makeGummyBear() };
      else if (roll < 0.50) item = { kind: 'boba', bad: false, pts: 70, mesh: makeBoba() };
      else if (roll < 0.64) item = { kind: 'mochi', bad: false, pts: 60, mesh: makeMochi() };
      else if (roll < 0.84) item = { kind: 'keolac', bad: true, pts: -90, mesh: makeKeoLac() };
      else item = { kind: 'cookie', bad: true, pts: -70, mesh: makeCrunchyCookie() };

      item.mesh.position.set((Math.random() * 2 - 1) * BOUND_X, 7.6, 0);
      item.vy = 2.8 + Math.random() * 1.4 + elapsed * 0.05;
      scene.add(item.mesh);
      falling.push(item);
    }

    for (let i = falling.length - 1; i >= 0; i--) {
      const it = falling[i];
      it.mesh.position.y -= it.vy * dt;
      it.mesh.rotation.y += dt * 1.8;

      const caught =
        it.mesh.position.y <= 1.08 &&
        it.mesh.position.y >= 0.12 &&
        Math.abs(it.mesh.position.x - basketX) <= 1.18;

      if (caught) {
        scene.remove(it.mesh);
        falling.splice(i, 1);
        score = Math.max(0, score + it.pts);
        scoreEl.textContent = score;

        if (!it.bad) {
          if (it.kind === 'gummy') {
            gummies++;
            gummyEl.textContent = gummies;
            showToast('GUMMY BEAR! +100 🐻', true);
          } else {
            showToast(`YUM! +${it.pts}`, true);
          }
          ctx.sfx.pickup();
          particles.burst(new THREE.Vector3(basketX, 0.9, 0), 0xff9f1c, 12);
        } else {
          badHits++;
          shake = 0.28;
          showToast(it.kind === 'keolac' ? 'EWW KẸO LẠC! (-90) ❌' : 'NO CRUNCHY SWEETS! (-70) ❌', false);
          ctx.sfx.hit();
          particles.burst(new THREE.Vector3(basketX, 0.9, 0), 0xdc2626, 14);
        }
        continue;
      }

      if (it.mesh.position.y < -1.0) {
        scene.remove(it.mesh);
        falling.splice(i, 1);
      }
    }

    if (shake > 0) {
      shake -= dt;
      camera.position.x = (Math.random() - 0.5) * 0.35;
    } else {
      camera.position.x = 0;
    }

    particles.update(dt);
    renderer.render(scene, camera);

    if (left <= 0) {
      running = false;
      ctx.finishRound(
        score,
        `Thy approves! You caught ${gummies} gummy bears (and only ${badHits} crunchy-sweet slip-ups)!`
      );
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  ctx.registerCleanup(() => {
    running = false;
    clearTimeout(toastTimer);
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKD);
    window.removeEventListener('keyup', onKU);
    dispose();
  });
}

// ============================================================================
// 3D GAME 4: 3D DANCE-FLOOR RHYTHM HIGHWAY (Portrait-Fitted + Huge Thumb Pads!)
// ============================================================================
function runRhythm3D(stage, ctx) {
  const DURATION = 25;
  const LANE_X = [-1.75, 0, 1.75];
  const HIT_Z = 2.2;
  const SPAWN_Z = -26;
  const NOTE_SPEED = 14.0;

  stage.innerHTML = `
    <div class="game3d-frame">
      <div class="mini-hud">
        <span>🎵 3D Rhythm</span>
        <span>🔥 <strong id="rh-combo">0x</strong></span>
        <span>★ <strong id="rh-score">0</strong></span>
        <span>⏱ <strong id="rh-time">${DURATION}s</strong></span>
      </div>
      <p class="mini-instruction">Tap <strong>STEP / SPIN / GROOVE</strong> right when each glowing diamond hits its ring!</p>
      <div class="canvas-wrap canvas-wrap--3d" id="rh-3d-wrap">
        <div class="hud-callout-overlay" id="rh-callout"></div>
      </div>
      <div class="rhythm-pads">
        <button type="button" class="rhythm-pad rhythm-pad--cyan" data-lane="0">STEP</button>
        <button type="button" class="rhythm-pad rhythm-pad--gold" data-lane="1">SPIN</button>
        <button type="button" class="rhythm-pad rhythm-pad--pink" data-lane="2">GROOVE</button>
      </div>
    </div>
  `;

  const wrap = stage.querySelector('#rh-3d-wrap');
  const scoreEl = stage.querySelector('#rh-score');
  const comboEl = stage.querySelector('#rh-combo');
  const timeEl = stage.querySelector('#rh-time');
  const calloutEl = stage.querySelector('#rh-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0x071a11, 0.026, 56, 1.32);
  camera.position.set(0, 4.6, 7.6);
  camera.lookAt(0, 0.35, -7.0);

  scene.add(new THREE.HemisphereLight(0xd9f99d, 0x05180d, 0.85));
  const stageLight = new THREE.PointLight(0xf5d27a, 3.2, 40);
  stageLight.position.set(0, 6, -4);
  scene.add(stageLight);

  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.2, 34),
    new THREE.MeshStandardMaterial({ color: 0x0c2c1b, metalness: 0.4, roughness: 0.3 })
  );
  runway.position.set(0, -0.1, -11);
  scene.add(runway);

  const railMat = new THREE.MeshBasicMaterial({ color: 0xe0b354 });
  [-2.9, 2.9].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 34), railMat);
    rail.position.set(x, 0.08, -11);
    scene.add(rail);
  });

  [-0.88, 0.88].forEach((x) => {
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, 34),
      new THREE.MeshBasicMaterial({ color: 0x2a6f4b })
    );
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.02, -11);
    scene.add(line);
  });

  const pillars = [];
  for (let z = -2; z >= -24; z -= 4.5) {
    [-3.9, 3.9].forEach((x) => {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 4.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x165e37, emissive: 0x0f4d2b, emissiveIntensity: 0.7 })
      );
      p.position.set(x, 2.2, z);
      scene.add(p);
      pillars.push(p);
    });
  }

  const laneColors = [0x38bdf8, 0xf5c84c, 0xf472b6];
  const hitRings = LANE_X.map((x, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.09, 10, 24),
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

  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let hits = 0;
  let beatCount = -1;
  let toastTimer = null;
  let running = true;
  const BEAT_MS = 450;
  const startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function showToast(text, good = true) {
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout-overlay is-visible ${good ? 'is-good' : 'is-bad'}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => calloutEl.classList.remove('is-visible'), 600);
  }

  function spawnBeat(idx) {
    const lane = BEAT_PATTERN[idx % BEAT_PATTERN.length];
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      new THREE.MeshStandardMaterial({
        color: laneColors[lane],
        emissive: laneColors[lane],
        emissiveIntensity: 0.55,
        metalness: 0.3,
        roughness: 0.2
      })
    );
    mesh.position.set(LANE_X[lane], 0.45, SPAWN_Z);
    scene.add(mesh);
    notes.push({ lane, mesh, hit: false, missed: false });

    if (ctx.playTone) {
      ctx.playTone(MELODY[idx % MELODY.length] * 0.5, 0.09, 'triangle', 0.07, 0);
    }
  }

  function triggerLane(lane) {
    if (!running) return;
    padPulse[lane] = 1;
    const padBtn = stage.querySelector(`.rhythm-pad[data-lane="${lane}"]`);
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

    if (best && bestDist <= 2.55) {
      best.hit = true;
      scene.remove(best.mesh);
      combo++;
      hits++;
      maxCombo = Math.max(maxCombo, combo);
      const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
      const isPerfect = bestDist <= 1.15;
      const pts = Math.round((isPerfect ? 60 : 35) * mult);
      score += pts;
      showToast(isPerfect ? `PERFECT! +${pts}${mult > 1 ? ` (${mult}x)` : ''}` : `GREAT! +${pts}`, true);
      if (isPerfect) ctx.sfx.perfect();
      else ctx.sfx.good();
      particles.burst(new THREE.Vector3(LANE_X[lane], 0.5, HIT_Z), laneColors[lane], isPerfect ? 16 : 9);
    } else {
      combo = 0;
      showToast('MISS — FEEL THE BEAT!', false);
      ctx.sfx.tap();
    }

    scoreEl.textContent = score;
    comboEl.textContent = `${combo}x`;
  }

  stage.querySelectorAll('.rhythm-pad').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      triggerLane(Number(btn.dataset.lane));
    });
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / rect.width;
    triggerLane(rel < 0.33 ? 0 : rel < 0.67 ? 1 : 2);
  });

  const onKey = (e) => {
    if (e.repeat) return;
    const map = { a: 0, A: 0, ArrowLeft: 0, s: 1, S: 1, ArrowDown: 1, d: 2, D: 2, ArrowRight: 2 };
    if (map[e.key] !== undefined) {
      e.preventDefault();
      triggerLane(map[e.key]);
    }
  };
  window.addEventListener('keydown', onKey);

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const elapsed = (now - startTime) / 1000;
    const left = Math.max(0, DURATION - elapsed);
    timeEl.textContent = `${Math.ceil(left)}s`;

    if (elapsed < DURATION - 2.0) {
      const idx = Math.floor((now - startTime) / BEAT_MS);
      if (idx > beatCount) {
        beatCount = idx;
        spawnBeat(idx);
      }
    }

    const beatPulse = 0.5 + 0.5 * Math.sin((now / BEAT_MS) * Math.PI * 2);
    stageLight.intensity = combo >= 5 ? 3.5 + beatPulse * 2.2 : 2.2 + beatPulse * 1.1;
    pillars.forEach((p, i) => {
      p.scale.y = 0.85 + beatPulse * 0.25;
      p.material.emissive.setHex(combo >= 5 ? (i % 2 === 0 ? 0xc89b3c : 0x22c55e) : 0x0f4d2b);
    });
    hitRings.forEach((r, idx) => {
      if (padPulse[idx] > 0) {
        padPulse[idx] = Math.max(0, padPulse[idx] - dt * 6);
        r.scale.setScalar(1 + padPulse[idx] * 0.35);
      } else {
        r.scale.setScalar(1);
      }
    });

    for (let i = notes.length - 1; i >= 0; i--) {
      const n = notes[i];
      if (n.hit) {
        notes.splice(i, 1);
        continue;
      }
      n.mesh.position.z += NOTE_SPEED * dt;
      n.mesh.rotation.y += dt * 3.5;
      n.mesh.rotation.x += dt * 2.0;

      if (!n.missed && n.mesh.position.z > HIT_Z + 2.5) {
        n.missed = true;
        combo = 0;
        comboEl.textContent = '0x';
      }
      if (n.mesh.position.z > 8) {
        scene.remove(n.mesh);
        notes.splice(i, 1);
      }
    }

    particles.update(dt);
    renderer.render(scene, camera);

    if (left <= 0) {
      running = false;
      ctx.finishRound(score, `Dance-floor star! ${hits} beats hit with a ${maxCombo}x max combo!`);
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  ctx.registerCleanup(() => {
    running = false;
    clearTimeout(toastTimer);
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    dispose();
  });
}

window.Wedding3DGames = {
  runImmigration3D,
  runCrossStreet3D,
  runSnacks3D,
  runRhythm3D
};
