/**
 * ============================================================================
 * MINH & THY — 4 CUSTOM 3D THREE.JS WEDDING MINI-GAMES
 * ============================================================================
 * Exposes window.Wedding3DGames:
 *   1. runImmigration3D(stage, ctx)  — SGN Immigration Stamp Rush 3D
 *   2. runCrossStreet3D(stage, ctx)  — Cross the Vietnam Street 3D
 *   3. runSnacks3D(stage, ctx)       — Catch Thy's Snacks 3D (Gummy Bears vs Kẹo Lạc!)
 *   4. runRhythm3D(stage, ctx)       — 3D Dance-Floor Rhythm Highway
 *
 * Each game mounts its own clean WebGLRenderer, supports mobile touch/swipe +
 * desktop keyboard, plays Web Audio synth SFX, and disposes its WebGL context
 * cleanly on exit so phones never hit Safari/Chrome WebGL context limits.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

// ----------------------------------------------------------------------------
// SHARED 3D UTILITIES (Renderer Factory, Sprite Labels, Particles)
// ----------------------------------------------------------------------------
function createViewportRenderer(wrapEl, bgHex, fogDensity = 0) {
  const width = Math.max(300, wrapEl.clientWidth || 560);
  const height = Math.max(340, Math.min(460, Math.round(width * 0.78)));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);
  if (fogDensity > 0) {
    scene.fog = new THREE.FogExp2(bgHex, fogDensity);
  }

  const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 180);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.className = 'game-canvas game-canvas--3d';
  wrapEl.appendChild(renderer.domElement);

  const onResize = () => {
    const nw = Math.max(300, wrapEl.clientWidth || 560);
    const nh = Math.max(340, Math.min(460, Math.round(nw * 0.78)));
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  };
  window.addEventListener('resize', onResize);

  function dispose() {
    window.removeEventListener('resize', onResize);
    try {
      renderer.dispose();
      renderer.forceContextLoss();
    } catch (_) {
      // ignore
    }
  }

  return { scene, camera, renderer, width, height, dispose };
}

function makeLabelSprite(text, bgColor = 'rgba(10,61,31,0.9)', textColor = '#fcf8f5') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = bgColor;
  g.beginPath();
  g.roundRect(6, 8, 244, 48, 24);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.65)';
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
  sprite.scale.set(1.85, 0.46, 1);
  return sprite;
}

function createParticlePool(scene) {
  const items = [];
  const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  function burst(pos, colorHex, count = 14) {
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
      p.vy -= 14 * dt;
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

// ============================================================================
// 3D GAME 1: SGN IMMIGRATION STAMP RUSH 3D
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
    <div class="mini-hud">
      <span>🛂 SGN Immigration 3D</span>
      <span>Streak: <strong id="im-streak">0x</strong></span>
      <span>Score: <strong id="im-score">0</strong></span>
      <span>Time: <strong id="im-time">${DURATION}s</strong></span>
    </div>
    <p class="mini-instruction">Inspect each 3D passport on your SGN desk! Stamp <strong>APPROVE ✅</strong> (→) for valid wedding guests or <strong>REJECT ❌</strong> (←) for expired/silly fakes!</p>
    <div class="canvas-wrap canvas-wrap--3d" id="im-3d-wrap"></div>
    <p class="rhythm-callout" id="im-callout"></p>
    <div class="lane-controls">
      <button type="button" class="lane-btn lane-btn--reject" id="im-reject">❌ REJECT (←)</button>
      <button type="button" class="lane-btn lane-btn--approve" id="im-approve">✅ APPROVE (→)</button>
    </div>
  `;

  const wrap = stage.querySelector('#im-3d-wrap');
  const scoreEl = stage.querySelector('#im-score');
  const streakEl = stage.querySelector('#im-streak');
  const timeEl = stage.querySelector('#im-time');
  const calloutEl = stage.querySelector('#im-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0x1b3326);
  camera.position.set(0, 4.3, 4.35);
  camera.lookAt(0, 0.3, -0.3);

  scene.add(new THREE.HemisphereLight(0xfff3dc, 0x183022, 1.0));
  const deskLamp = new THREE.DirectionalLight(0xffe7ba, 1.5);
  deskLamp.position.set(2.5, 6, 3);
  deskLamp.castShadow = true;
  scene.add(deskLamp);

  // Wooden SGN immigration counter
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.5, 7),
    new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.72 })
  );
  desk.position.set(0, -0.25, 0);
  desk.receiveShadow = true;
  scene.add(desk);

  // Desk mat (emerald green leather)
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.04, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.85 })
  );
  mat.position.set(0, 0.02, 0.15);
  mat.receiveShadow = true;
  scene.add(mat);

  // Overhead airport sign plaque
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 96;
  const sg = signCanvas.getContext('2d');
  sg.fillStyle = '#0a3d1f';
  sg.fillRect(0, 0, 512, 96);
  sg.strokeStyle = '#e0b354';
  sg.lineWidth = 6;
  sg.strokeRect(4, 4, 504, 88);
  sg.fillStyle = '#fcf8f5';
  sg.font = 'bold 30px Georgia, serif';
  sg.textAlign = 'center';
  sg.textBaseline = 'middle';
  sg.fillText('✈ TAN SON NHAT (SGN) IMMIGRATION', 256, 48);
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.9, 0.14),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signCanvas) })
  );
  signMesh.position.set(0, 2.25, -2.5);
  scene.add(signMesh);

  // Build 3D physical wooden stamps (Red Reject on left, Green Approve on right)
  function makeStamp(colorHex, xPos) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.22, 0.65),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4 })
    );
    base.position.y = 0.11;
    base.castShadow = true;
    g.add(base);
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.55, 10),
      new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.6 })
    );
    neck.position.y = 0.48;
    g.add(neck);
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
    );
    knob.position.y = 0.85;
    g.add(knob);
    g.position.set(xPos, 0.04, 0.8);
    g.userData.homeX = xPos;
    scene.add(g);
    return g;
  }

  const redStamp = makeStamp(0xc53030, -2.9);
  const greenStamp = makeStamp(0x18794e, 2.9);

  // 3D Passport Booklet with dynamic CanvasTexture
  const passCanvas = document.createElement('canvas');
  passCanvas.width = 512;
  passCanvas.height = 384;
  const passTex = new THREE.CanvasTexture(passCanvas);
  const passportGroup = new THREE.Group();
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 0.12, 2.65),
    new THREE.MeshStandardMaterial({ color: 0x1a365d, roughness: 0.6 })
  );
  cover.position.y = 0.06;
  cover.castShadow = true;
  passportGroup.add(cover);

  const pageMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.5),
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

    // Header band
    g.fillStyle = p.valid ? '#0a3d1f' : '#2c3e50';
    g.fillRect(0, 0, 512, 62);
    g.fillStyle = '#f5d27a';
    g.font = 'bold 26px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('VIETNAM E-VISA · ENTRY PASS', 256, 40);

    // Portrait frame
    g.fillStyle = '#ede4d4';
    g.fillRect(24, 86, 128, 152);
    g.strokeStyle = '#0a3d1f';
    g.lineWidth = 3;
    g.strokeRect(24, 86, 128, 152);
    g.font = '76px serif';
    g.textAlign = 'center';
    g.fillText(p.avatar, 88, 184);

    // Text fields (large & readable on mobile)
    g.textAlign = 'left';
    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('PASSENGER', 174, 108);
    g.fillStyle = '#0a3d1f';
    g.font = 'bold 28px sans-serif';
    g.fillText(p.name, 174, 140);

    g.fillStyle = '#5c7366';
    g.font = 'bold 16px sans-serif';
    g.fillText('VISA / STATUS', 174, 178);
    g.fillStyle = p.valid ? '#0f6a3b' : '#b91c1c';
    g.font = 'bold 24px sans-serif';
    g.fillText(p.country, 174, 208);
    g.fillText(p.expiry, 174, 238);

    // Purpose box
    g.fillStyle = 'rgba(10, 61, 31, 0.08)';
    g.fillRect(24, 260, 464, 96);
    g.fillStyle = '#5c7366';
    g.font = 'bold 15px sans-serif';
    g.fillText('PURPOSE OF VISIT TO SAIGON', 40, 288);
    g.fillStyle = '#0a3d1f';
    g.font = 'bold 26px sans-serif';
    g.fillText(p.purpose, 40, 328);

    if (stampOverlay) {
      g.save();
      g.translate(320, 200);
      g.rotate(-0.22);
      g.strokeStyle = stampOverlay === 'APPROVED' ? '#15803d' : '#dc2626';
      g.lineWidth = 8;
      g.strokeRect(-125, -42, 250, 84);
      g.fillStyle = stampOverlay === 'APPROVED' ? 'rgba(21,128,61,0.14)' : 'rgba(220,38,38,0.14)';
      g.fillRect(-125, -42, 250, 84);
      g.fillStyle = stampOverlay === 'APPROVED' ? '#15803d' : '#dc2626';
      g.font = 'bold 38px sans-serif';
      g.textAlign = 'center';
      g.fillText(stampOverlay, 0, 14);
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
  let animState = 'in'; // 'in' | 'idle' | 'stamping' | 'out'
  let animTimer = 0;
  let activeStamp = null;
  let outDir = 1;
  let startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function loadNextCard() {
    cardIdx++;
    if (cardIdx >= deck.length) {
      deck = [...PASSPORTS].sort(() => Math.random() - 0.5);
      cardIdx = 0;
    }
    currentCard = deck[cardIdx];
    drawPassport(currentCard, '');
    passportGroup.position.set(-5.8, 0.04, 0.15);
    passportGroup.rotation.y = 0.08;
    animState = 'in';
    animTimer = 0;
  }

  drawPassport(currentCard, '');
  passportGroup.position.set(-5.2, 0.04, 0.15);

  function decide(approve) {
    if (!running || (animState !== 'idle' && animState !== 'in')) return;
    passportGroup.position.set(0, 0.04, 0.15);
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
      calloutEl.textContent = currentCard.valid
        ? `WELCOME TO SAIGON! +${earned}`
        : `CAUGHT! ${currentCard.reason} +${earned}`;
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(0, 0.6, 0.15), 0x4ade80, 14);
    } else {
      streak = 0;
      score = Math.max(0, score - 40);
      calloutEl.textContent = currentCard.valid
        ? 'Oops! That was a real wedding guest! (-40)'
        : `Oops! ${currentCard.reason} (-40)`;
      ctx.sfx.wrong();
      particles.burst(new THREE.Vector3(0, 0.6, 0.15), 0xe05252, 12);
    }

    scoreEl.textContent = score;
    streakEl.textContent = `${streak}x`;
  }

  stage.querySelector('#im-approve').addEventListener('pointerdown', (e) => { e.preventDefault(); decide(true); });
  stage.querySelector('#im-reject').addEventListener('pointerdown', (e) => { e.preventDefault(); decide(false); });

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
      passportGroup.position.x += (0 - passportGroup.position.x) * Math.min(1, dt * 15);
      passportGroup.rotation.y *= 0.85;
      if (Math.abs(passportGroup.position.x) < 0.05) {
        passportGroup.position.x = 0;
        animState = 'idle';
      }
    } else if (animState === 'stamping' && activeStamp) {
      animTimer += dt;
      // Stamp arcs cleanly onto center of passport and pops back
      if (animTimer < 0.14) {
        const p = animTimer / 0.14;
        activeStamp.position.x = THREE.MathUtils.lerp(activeStamp.userData.homeX, 0.4, p);
        activeStamp.position.y = 0.04 + Math.sin(p * Math.PI) * 1.1;
        activeStamp.position.z = THREE.MathUtils.lerp(0.8, 0.15, p);
      } else if (animTimer < 0.28) {
        const p = (animTimer - 0.14) / 0.14;
        activeStamp.position.x = THREE.MathUtils.lerp(0.4, activeStamp.userData.homeX, p);
        activeStamp.position.y = 0.04 + Math.sin(p * Math.PI) * 0.7;
        activeStamp.position.z = THREE.MathUtils.lerp(0.15, 0.8, p);
      } else {
        activeStamp.position.set(activeStamp.userData.homeX, 0.04, 0.8);
        animState = 'out';
      }
    } else if (animState === 'out') {
      passportGroup.position.x += outDir * 22 * dt;
      if (Math.abs(passportGroup.position.x) > 5.8) {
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
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    dispose();
  });
}

// ============================================================================
// 3D GAME 2: CROSS THE VIETNAM STREET 3D (Isometric District 1 Crossy-Road!)
// ============================================================================
function runCrossStreet3D(stage, ctx) {
  const DURATION = 25;

  stage.innerHTML = `
    <div class="mini-hud">
      <span>🛵 Cross Saigon 3D</span>
      <span>Crossings: <strong id="cs-cross">0</strong></span>
      <span>Score: <strong id="cs-score">0</strong></span>
      <span>Time: <strong id="cs-time">${DURATION}s</strong></span>
    </div>
    <p class="mini-instruction">Hop across busy District 1 traffic to reach the red carpet! Tap <strong>HOP ↑</strong> (or tap the street / Arrow keys) and collect ☕!</p>
    <div class="canvas-wrap canvas-wrap--3d" id="cs-3d-wrap"></div>
    <p class="rhythm-callout" id="cs-callout"></p>
    <div class="rhythm-pads">
      <button type="button" class="rhythm-pad" id="cs-left">← LEFT</button>
      <button type="button" class="rhythm-pad rhythm-pad--gold" id="cs-up">HOP FORWARD ↑</button>
      <button type="button" class="rhythm-pad" id="cs-right">RIGHT →</button>
    </div>
  `;

  const wrap = stage.querySelector('#cs-3d-wrap');
  const scoreEl = stage.querySelector('#cs-score');
  const crossEl = stage.querySelector('#cs-cross');
  const timeEl = stage.querySelector('#cs-time');
  const calloutEl = stage.querySelector('#cs-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0xf3d4a5, 0.015);

  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x204d34, 0.95));
  const sun = new THREE.DirectionalLight(0xffd996, 1.45);
  sun.position.set(12, 20, 10);
  sun.castShadow = true;
  scene.add(sun);

  const ROW_SIZE = 2.0;
  // Row blueprint: 0=start sidewalk, 1-3=road, 4=median, 5-7=road, 8=GEM red carpet finish
  const ROAD_ROWS = [1, 2, 3, 5, 6, 7];

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  function buildStreetRows() {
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
      strip.receiveShadow = true;
      worldGroup.add(strip);

      if (isRoad) {
        // Dashed Saigon street lines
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
        // Cute palm pots along median
        [-7, 7].forEach((px) => {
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

    // GEM Center red carpet gold stanchions at Row 8
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.7, roughness: 0.25 });
    [-4.5, 4.5].forEach((x) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 10), goldMat);
      post.position.set(x, 1.1, -8 * ROW_SIZE);
      worldGroup.add(post);
    });
    const finishSprite = makeLabelSprite('★ GEM CENTER ★', 'rgba(10,61,31,0.95)', '#f5d27a');
    finishSprite.position.set(0, 2.6, -8 * ROW_SIZE);
    finishSprite.scale.set(3.2, 0.75, 1);
    worldGroup.add(finishSprite);
  }
  buildStreetRows();

  // Cute 3D Wedding Guest Avatar
  const guest = new THREE.Group();
  const gBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.85, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.6 })
  );
  gBody.position.y = 0.45;
  gBody.castShadow = true;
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
  gHead.castShadow = true;
  guest.add(gHead);
  scene.add(guest);

  // Build 3D Vehicles (Saigon Motorbikes & Taxis)
  const vehicles = [];
  function makeVehicle(isCar, dir) {
    const g = new THREE.Group();
    if (isCar) {
      const col = Math.random() < 0.5 ? 0x16a34a : 0xffffff; // Xanh SM / Vinasun vibe!
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.72, 1.25),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
      );
      body.position.y = 0.48;
      body.castShadow = true;
      g.add(body);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.5, 1.05),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      top.position.y = 1.02;
      g.add(top);
    } else {
      // Saigon Motorbike + Rider in helmet!
      const bikeCol = [0x168049, 0xdc2626, 0x2563eb, 0xeab308][Math.floor(Math.random() * 4)];
      const bike = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.48, 0.52),
        new THREE.MeshStandardMaterial({ color: bikeCol, roughness: 0.4 })
      );
      bike.position.y = 0.36;
      bike.castShadow = true;
      g.add(bike);
      const rider = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: 0x168049 })
      );
      rider.position.y = 0.85;
      g.add(rider);
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xfcf8f5 })
      );
      helm.position.y = 1.28;
      g.add(helm);
    }
    if (dir < 0) g.rotation.y = Math.PI;
    return g;
  }

  ROAD_ROWS.forEach((row, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    const speed = 3.6 + (idx % 3) * 1.15;
    const isCarLane = row === 2 || row === 6;
    const count = isCarLane ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const m = makeVehicle(isCarLane, dir);
      const x = -11 + (i * 22) / count + Math.random() * 2.5;
      m.position.set(x, 0, -row * ROW_SIZE);
      scene.add(m);
      vehicles.push({ mesh: m, row, dir, speed, halfW: isCarLane ? 1.25 : 0.72 });
    }
  });

  // Bonus 3D Iced Coffees on the street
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
      cup.position.set(col * 1.8, 0.45, -row * ROW_SIZE);
      scene.add(cup);
      coffees.push({ mesh: cup, row, x: col * 1.8, taken: false });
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
  let running = true;
  const startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function stepMove(dRow, dCol) {
    if (!running) return;
    const nextRow = Math.max(0, Math.min(8, row + dRow));
    const nextCol = Math.max(-3, Math.min(3, col + dCol));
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
      calloutEl.textContent = 'CROSSED TO GEM CENTER! +200 ★';
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(col * 1.8, 1, -row * ROW_SIZE), 0xf5d27a, 24);
      // Reset for another crossing!
      row = 0;
      maxRowThisPass = 0;
      spawnCoffees();
    }
  }

  stage.querySelector('#cs-up').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(1, 0); });
  stage.querySelector('#cs-left').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, -1); });
  stage.querySelector('#cs-right').addEventListener('pointerdown', (e) => { e.preventDefault(); stepMove(0, 1); });

  // Tap/swipe directly on 3D canvas too!
  let swipeStart = null;
  renderer.domElement.addEventListener('pointerdown', (e) => {
    swipeStart = { x: e.clientX, y: e.clientY };
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!swipeStart) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) {
      stepMove(0, dx > 0 ? 1 : -1);
    } else {
      stepMove(1, 0);
    }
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

    // Smooth guest hop position
    const targetX = col * 1.8;
    const targetZ = -row * ROW_SIZE;
    guest.position.x += (targetX - guest.position.x) * Math.min(1, dt * 18);
    guest.position.z += (targetZ - guest.position.z) * Math.min(1, dt * 18);
    if (hopT > 0) {
      hopT = Math.max(0, hopT - dt * 6);
      guest.position.y = Math.sin(hopT * Math.PI) * 0.75;
    } else {
      guest.position.y = 0;
    }

    if (invuln > 0) {
      invuln -= dt;
      guest.visible = Math.floor(invuln * 16) % 2 === 0;
    } else {
      guest.visible = true;
    }

    // Move vehicles & check collision
    vehicles.forEach((v) => {
      v.mesh.position.x += v.dir * v.speed * dt;
      if (v.mesh.position.x > 13) v.mesh.position.x = -13;
      if (v.mesh.position.x < -13) v.mesh.position.x = 13;

      if (invuln <= 0 && v.row === row && Math.abs(v.mesh.position.x - guest.position.x) < v.halfW + 0.36) {
        invuln = 1.0;
        row = Math.max(0, row - 1);
        score = Math.max(0, score - 50);
        scoreEl.textContent = score;
        calloutEl.textContent = 'BEEP BEEP! Watch the motorbike! (-50)';
        ctx.sfx.hit();
        particles.burst(guest.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xe05252, 12);
      }
    });

    // Check coffee pickups
    coffees.forEach((c) => {
      if (c.taken) return;
      c.mesh.rotation.y += dt * 2.5;
      if (c.row === row && Math.abs(c.x - guest.position.x) < 0.85) {
        c.taken = true;
        scene.remove(c.mesh);
        score += 60;
        scoreEl.textContent = score;
        calloutEl.textContent = 'CÀ PHÊ SỮA ĐÁ! +60 ☕';
        ctx.sfx.pickup();
        particles.burst(c.mesh.position, 0xf5d27a, 12);
      }
    });

    // Isometric chase camera
    camera.position.set(guest.position.x * 0.35 + 4.5, 9.2, guest.position.z + 7.2);
    camera.lookAt(guest.position.x * 0.25, 0.4, guest.position.z - 2.6);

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
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    dispose();
  });
}

// ============================================================================
// 3D GAME 3: CATCH THY'S SNACKS 3D (Gummy Bears YES · Kẹo Lạc & Crunchy Sweets NO!)
// ============================================================================
function runSnacks3D(stage, ctx) {
  const DURATION = 25;

  stage.innerHTML = `
    <div class="mini-hud">
      <span>🐻 Catch Thy's Snacks 3D</span>
      <span>Gummies: <strong id="sn3-gummies">0</strong></span>
      <span>Score: <strong id="sn3-score">0</strong></span>
      <span>Time: <strong id="sn3-time">${DURATION}s</strong></span>
    </div>
    <p class="mini-instruction">Slide to catch <strong>Gummy Bears, Boba &amp; Mochi</strong> — DODGE crunchy sweet things like <strong>Kẹo Lạc &amp; Crunchy Cookies ❌</strong>!</p>
    <div class="canvas-wrap canvas-wrap--3d" id="sn3-3d-wrap"></div>
    <p class="rhythm-callout" id="sn3-callout"></p>
  `;

  const wrap = stage.querySelector('#sn3-3d-wrap');
  const scoreEl = stage.querySelector('#sn3-score');
  const gummyEl = stage.querySelector('#sn3-gummies');
  const timeEl = stage.querySelector('#sn3-time');
  const calloutEl = stage.querySelector('#sn3-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0xf7e7d3);
  camera.position.set(0, 3.6, 8.8);
  camera.lookAt(0, 2.4, 0);

  scene.add(new THREE.HemisphereLight(0xfffaf0, 0x456b50, 1.05));
  const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.35);
  keyLight.position.set(4, 10, 6);
  keyLight.castShadow = true;
  scene.add(keyLight);

  // Cozy 3D Café Counter & Backdrop Wall
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.5, 3.5),
    new THREE.MeshStandardMaterial({ color: 0x8d5b36, roughness: 0.7 })
  );
  counter.position.set(0, -0.25, 0);
  counter.receiveShadow = true;
  scene.add(counter);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.MeshStandardMaterial({ color: 0x164a2b, roughness: 0.9 })
  );
  wall.position.set(0, 4.5, -2.5);
  scene.add(wall);

  // 3D Woven Snack Basket (controlled by player)
  const basket = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.72, 0.62, 16),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.55 })
  );
  bowl.position.y = 0.34;
  bowl.castShadow = true;
  basket.add(bowl);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.08, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.65, roughness: 0.25 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.64;
  basket.add(rim);
  scene.add(basket);

  // 3D Snack Mesh Factories
  function makeGummyBear() {
    const g = new THREE.Group();
    const gummyColors = [0xff4d6d, 0xff9f1c, 0x2ec4b6, 0x9b5de5, 0x4cc9f0];
    const col = gummyColors[Math.floor(Math.random() * gummyColors.length)];
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.2,
      metalness: 0.05,
      transparent: true,
      opacity: 0.9
    });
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
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mat);
      paw.position.set(ex * 1.4, 0.1, 0.16);
      g.add(paw);
    });
    const lbl = makeLabelSprite('GUMMY BEAR +100', 'rgba(15,106,59,0.92)', '#fff8e2');
    lbl.position.y = 1.05;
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
    const lbl = makeLabelSprite('BOBA +70', 'rgba(15,106,59,0.92)', '#fff8e2');
    lbl.position.y = 0.95;
    g.add(lbl);
    return g;
  }

  function makeMochi() {
    const g = new THREE.Group();
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xf9c6d4, roughness: 0.65 })
    );
    m.scale.set(1.15, 0.72, 1.15);
    g.add(m);
    const lbl = makeLabelSprite('SOFT MOCHI +60', 'rgba(15,106,59,0.92)', '#fff8e2');
    lbl.position.y = 0.85;
    g.add(lbl);
    return g;
  }

  function makeKeoLac() {
    // Crunchy Vietnamese Peanut Brittle — Thy's nemesis!
    const g = new THREE.Group();
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.28, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xd4943a, roughness: 0.45 })
    );
    g.add(bar);
    const nutMat = new THREE.MeshStandardMaterial({ color: 0xf2d7a7, roughness: 0.7 });
    [[-0.25, 0.14, 0.08], [0, 0.15, -0.06], [0.24, 0.14, 0.06], [-0.1, 0.14, 0.14]].forEach(([x, y, z]) => {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), nutMat);
      nut.scale.set(1.3, 0.8, 0.9);
      nut.position.set(x, y, z);
      g.add(nut);
    });
    const lbl = makeLabelSprite('KẸO LẠC ❌', 'rgba(185,28,28,0.95)', '#ffffff');
    lbl.position.y = 0.75;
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
    [[-0.14, 0.12], [0.16, 0.08], [0, -0.14], [-0.12, -0.1]].forEach(([x, y]) => {
      const chip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), chipMat);
      chip.position.set(x, y, 0.07);
      g.add(chip);
    });
    const lbl = makeLabelSprite('CRUNCHY COOKIE ❌', 'rgba(185,28,28,0.95)', '#ffffff');
    lbl.position.y = 0.82;
    g.add(lbl);
    return g;
  }

  const particles = createParticlePool(scene);
  const falling = [];
  const BOUND_X = 3.8;

  let basketX = 0;
  let targetX = 0;
  let score = 0;
  let gummies = 0;
  let badHits = 0;
  let shake = 0;
  let spawnAcc = 0;
  let running = true;
  const keys = { left: false, right: false };
  const startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function setPointerX(clientX) {
    const rect = renderer.domElement.getBoundingClientRect();
    const norm = ((clientX - rect.left) / rect.width) * 2 - 1;
    targetX = THREE.MathUtils.clamp(norm * (BOUND_X + 0.4), -BOUND_X, BOUND_X);
  }

  renderer.domElement.addEventListener('pointermove', (e) => setPointerX(e.clientX));
  renderer.domElement.addEventListener('pointerdown', (e) => setPointerX(e.clientX));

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

    if (keys.left) targetX = Math.max(-BOUND_X, targetX - 6.8 * dt);
    if (keys.right) targetX = Math.min(BOUND_X, targetX + 6.8 * dt);

    const dx = targetX - basketX;
    basketX += dx * Math.min(1, dt * 16);
    basket.position.x = basketX;
    basket.rotation.z = THREE.MathUtils.clamp(-dx * 0.14, -0.25, 0.25);

    spawnAcc += dt;
    if (spawnAcc >= 0.56) {
      spawnAcc = 0;
      const roll = Math.random();
      let item;
      if (roll < 0.34) {
        item = { kind: 'gummy', bad: false, pts: 100, mesh: makeGummyBear() };
      } else if (roll < 0.50) {
        item = { kind: 'boba', bad: false, pts: 70, mesh: makeBoba() };
      } else if (roll < 0.64) {
        item = { kind: 'mochi', bad: false, pts: 60, mesh: makeMochi() };
      } else if (roll < 0.84) {
        item = { kind: 'keolac', bad: true, pts: -90, mesh: makeKeoLac() };
      } else {
        item = { kind: 'cookie', bad: true, pts: -70, mesh: makeCrunchyCookie() };
      }
      item.mesh.position.set((Math.random() * 2 - 1) * BOUND_X, 7.6, 0);
      item.vy = 2.9 + Math.random() * 1.5 + elapsed * 0.06;
      scene.add(item.mesh);
      falling.push(item);
    }

    for (let i = falling.length - 1; i >= 0; i--) {
      const it = falling[i];
      it.mesh.position.y -= it.vy * dt;
      it.mesh.rotation.y += dt * 1.8;

      const caught =
        it.mesh.position.y <= 1.05 &&
        it.mesh.position.y >= 0.15 &&
        Math.abs(it.mesh.position.x - basketX) <= 1.15;

      if (caught) {
        scene.remove(it.mesh);
        falling.splice(i, 1);
        score = Math.max(0, score + it.pts);
        scoreEl.textContent = score;

        if (!it.bad) {
          if (it.kind === 'gummy') {
            gummies++;
            gummyEl.textContent = gummies;
            calloutEl.textContent = 'YUM! GUMMY BEAR! +100 🐻';
          } else {
            calloutEl.textContent = `DELICIOUS! +${it.pts}`;
          }
          ctx.sfx.pickup();
          particles.burst(new THREE.Vector3(basketX, 0.9, 0), 0xff9f1c, 14);
        } else {
          badHits++;
          shake = 0.28;
          calloutEl.textContent =
            it.kind === 'keolac'
              ? 'NOOO! THY HATES KẸO LẠC! (-90) ❌'
              : 'NO CRUNCHY SWEETS! (-70) ❌';
          ctx.sfx.hit();
          particles.burst(new THREE.Vector3(basketX, 0.9, 0), 0xdc2626, 16);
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
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKD);
    window.removeEventListener('keyup', onKU);
    dispose();
  });
}

// ============================================================================
// 3D GAME 4: 3D DANCE-FLOOR RHYTHM HIGHWAY (Guitar-Hero / Beat-Runway 3D!)
// ============================================================================
function runRhythm3D(stage, ctx) {
  const DURATION = 25;
  const LANE_X = [-1.85, 0, 1.85];
  const HIT_Z = 2.6;
  const SPAWN_Z = -26;
  const NOTE_SPEED = 14.5;

  stage.innerHTML = `
    <div class="mini-hud">
      <span>🎵 3D Dance-Floor Rhythm</span>
      <span>Combo: <strong id="rh-combo">0x</strong></span>
      <span>Score: <strong id="rh-score">0</strong></span>
      <span>Time: <strong id="rh-time">${DURATION}s</strong></span>
    </div>
    <p class="mini-instruction">Tap the glowing lane pad (or press <strong>A / S / D</strong> or <strong>← / ↓ / →</strong>) right as each 3D beat cube enters the ring!</p>
    <div class="canvas-wrap canvas-wrap--3d" id="rh-3d-wrap"></div>
    <p class="rhythm-callout" id="rh-callout"></p>
    <div class="rhythm-pads">
      <button type="button" class="rhythm-pad rhythm-pad--cyan" data-lane="0">STEP<br /><small>A / ←</small></button>
      <button type="button" class="rhythm-pad rhythm-pad--gold" data-lane="1">SPIN<br /><small>S / ↓</small></button>
      <button type="button" class="rhythm-pad rhythm-pad--pink" data-lane="2">GROOVE<br /><small>D / →</small></button>
    </div>
  `;

  const wrap = stage.querySelector('#rh-3d-wrap');
  const scoreEl = stage.querySelector('#rh-score');
  const comboEl = stage.querySelector('#rh-combo');
  const timeEl = stage.querySelector('#rh-time');
  const calloutEl = stage.querySelector('#rh-callout');

  const { scene, camera, renderer, dispose } = createViewportRenderer(wrap, 0x071a11, 0.028);
  camera.position.set(0, 4.4, 7.2);
  camera.lookAt(0, 0.4, -7.5);

  scene.add(new THREE.HemisphereLight(0xd9f99d, 0x05180d, 0.8));
  const stageLight = new THREE.PointLight(0xf5d27a, 3.2, 40);
  stageLight.position.set(0, 6, -4);
  scene.add(stageLight);

  // Glossy dark emerald dance runway
  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.2, 34),
    new THREE.MeshStandardMaterial({ color: 0x0c2c1b, metalness: 0.4, roughness: 0.3 })
  );
  runway.position.set(0, -0.1, -11);
  scene.add(runway);

  // Glowing neon rails & lane dividers
  const railMat = new THREE.MeshBasicMaterial({ color: 0xe0b354 });
  [-3.2, 3.2].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 34), railMat);
    rail.position.set(x, 0.08, -11);
    scene.add(rail);
  });

  [-0.92, 0.92].forEach((x) => {
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, 34),
      new THREE.MeshBasicMaterial({ color: 0x2a6f4b })
    );
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.02, -11);
    scene.add(line);
  });

  // Pulsing disco pillars flanking the runway
  const pillars = [];
  for (let z = -2; z >= -24; z -= 4.5) {
    [-4.3, 4.3].forEach((x) => {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 4.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x165e37, emissive: 0x0f4d2b, emissiveIntensity: 0.7 })
      );
      p.position.set(x, 2.2, z);
      scene.add(p);
      pillars.push(p);
    });
  }

  // Hit target rings at HIT_Z
  const laneColors = [0x38bdf8, 0xf5c84c, 0xf472b6];
  const hitRings = LANE_X.map((x, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.09, 10, 24),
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

  // Upbeat pentatonic synth melody on each spawned beat
  const MELODY = [261.6, 329.6, 392.0, 440.0, 523.2, 440.0, 392.0, 329.6];
  const BEAT_PATTERN = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 0, 2];

  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let hits = 0;
  let beatCount = -1;
  let running = true;
  const BEAT_MS = 430; // snappy ~139 BPM dance-floor groove
  const startTime = performance.now();
  let lastFrame = startTime;
  let rafId = 0;

  function spawnBeat(idx) {
    const lane = BEAT_PATTERN[idx % BEAT_PATTERN.length];
    const geo = new THREE.OctahedronGeometry(0.48, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: laneColors[lane],
      emissive: laneColors[lane],
      emissiveIntensity: 0.55,
      metalness: 0.3,
      roughness: 0.2
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(LANE_X[lane], 0.45, SPAWN_Z);
    scene.add(mesh);
    notes.push({ lane, mesh, hit: false, missed: false });

    // Light musical groove pulse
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

    if (best && bestDist <= 2.35) {
      best.hit = true;
      scene.remove(best.mesh);
      combo++;
      hits++;
      maxCombo = Math.max(maxCombo, combo);
      const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
      const isPerfect = bestDist <= 1.05;
      const pts = Math.round((isPerfect ? 60 : 35) * mult);
      score += pts;
      calloutEl.textContent = isPerfect
        ? `PERFECT! +${pts}${mult > 1 ? ` (${mult}x FEVER!)` : ''}`
        : `GREAT! +${pts}`;
      if (isPerfect) ctx.sfx.perfect();
      else ctx.sfx.good();
      particles.burst(new THREE.Vector3(LANE_X[lane], 0.5, HIT_Z), laneColors[lane], isPerfect ? 18 : 10);
    } else {
      combo = 0;
      calloutEl.textContent = 'Early/Miss — feel the beat!';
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

  // Also allow tapping directly on the 3D runway lanes!
  renderer.domElement.addEventListener('pointerdown', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / rect.width;
    const lane = rel < 0.33 ? 0 : rel < 0.67 ? 1 : 2;
    triggerLane(lane);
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

    // Spawn beats until 2s before end
    if (elapsed < DURATION - 2.0) {
      const idx = Math.floor((now - startTime) / BEAT_MS);
      if (idx > beatCount) {
        beatCount = idx;
        spawnBeat(idx);
      }
    }

    // Pulse disco pillars & hit rings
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

    // Advance notes down the 3D runway
    for (let i = notes.length - 1; i >= 0; i--) {
      const n = notes[i];
      if (n.hit) {
        notes.splice(i, 1);
        continue;
      }
      n.mesh.position.z += NOTE_SPEED * dt;
      n.mesh.rotation.y += dt * 3.5;
      n.mesh.rotation.x += dt * 2.0;

      if (!n.missed && n.mesh.position.z > HIT_Z + 2.4) {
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
