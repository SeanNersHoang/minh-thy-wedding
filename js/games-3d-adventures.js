/**
 * MINH & THY — 5 ADVENTURE & HOBBY FULL-BLEED 3D GAMES
 *   1. runTahoeSki3D      — ⛷️ Lake Tahoe 3D Downhill Ski Slalom
 *   2. runCloudHopper3D   — ✈️ Seattle ↔ Bay Area 3D Cloud Hopper
 *   3. runMountainHike3D  — ⛰️ 3D Mountain Summit Backpacker
 *   4. runWoodBox3D       — 🪵 3D Reclaimed-Wood Box Builder (5-Year Box!)
 *   5. runGardenBloom3D   — 🌻 Thy's 3D Rooftop Garden Bloom
 */
import {
  THREE,
  addGradientSky,
  addSaigonSkyline,
  addMountainRange,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D
} from './engine-3d.js';

// ============================================================================
// 1. LAKE TAHOE 3D DOWNHILL SKI SLALOM
// ============================================================================
export function runTahoeSki3D(stage, ctx) {
  const DURATION = 28;
  const LANES = [-2.6, 0, 2.6];

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · 1-Month Lake Tahoe Trip',
    title: 'Lake Tahoe 3D<br />Ski Slalom',
    subtitle: 'Carve down a golden-hour Sierra Nevada run! Weave through golden slalom flags, jump snow bumps, grab hot cocoa & dodge pine trees!',
    legendHtml: `
      <div><strong>← / →</strong>Carve Lanes<br />(or Swipe)</div>
      <div><strong>JUMP ↑</strong>Leap Snow<br />Bumps!</div>
      <div><strong>🚩 &amp; ☕</strong>+90 Gate<br />+70 Cocoa</div>
    `,
    startBtnLabel: 'Hit the Slopes →',
    statEmoji: '🚩',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl" id="sk-left">←</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="sk-jump">JUMP ↑</button>
      <button type="button" class="fs3d-ctrl" id="sk-right">→</button>
    `,
    bgHex: 0xd9e8f5,
    fogDensity: 0.01,
    baseFov: 60,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 4.4, 7.6);
  camera.lookAt(0, 1.4, -14);

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3b6e8c, 1.05));
  const sun = new THREE.DirectionalLight(0xffdfb0, 1.55);
  sun.position.set(16, 26, -30);
  scene.add(sun);

  addGradientSky(scene, 0x1d4e78, 0xe89c8a, 0xf9dcb3, 0xfff0be, [0, 24, -150]);
  addMountainRange(scene, -118, 0x456073, true);

  // Sparkling snowy ski run + Lake Tahoe blue glimpse on horizon
  const snowGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.72 })
  );
  snowGround.rotation.x = -Math.PI / 2;
  snowGround.position.set(0, 0, -90);
  scene.add(snowGround);

  // Groomed ski piste center track
  const piste = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 220),
    new THREE.MeshStandardMaterial({ color: 0xe3eff8, roughness: 0.65 })
  );
  piste.rotation.x = -Math.PI / 2;
  piste.position.set(0, 0.02, -90);
  scene.add(piste);

  // Side pine forest & ski fence posts scrolling past
  const sideProps = [];
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x144d2e, roughness: 0.85 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24 });

  function makePine() {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.4, 6), trunkMat);
    tr.position.y = 0.7;
    g.add(tr);
    [1.6, 2.7, 3.6].forEach((y, i) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(1.25 - i * 0.28, 1.7, 7), pineMat);
      c.position.y = y;
      g.add(c);
    });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 7), snowCapMat);
    tip.position.y = 4.2;
    g.add(tip);
    return g;
  }

  for (let z = 10; z > -165; z -= 12) {
    [-1, 1].forEach((s) => {
      const p = makePine();
      p.position.set(s * (6.6 + Math.random() * 2.4), 0, z);
      scene.add(p);
      sideProps.push(p);
    });
  }

  // Stylized 3D Skier (Minh & Thy Tahoe Jacket + Twin Skis + Scarf!)
  const skier = new THREE.Group();
  const skiMat = new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.5, roughness: 0.3 });
  [-0.26, 0.26].forEach((x) => {
    const ski = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 1.9), skiMat);
    ski.position.set(x, 0.05, 0);
    skier.add(ski);
  });
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.8, 10),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.5 })
  );
  torso.position.y = 0.78;
  skier.add(torso);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4c7a1 })
  );
  head.position.y = 1.4;
  skier.add(head);
  const beanie = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0xdc2626 })
  );
  beanie.position.y = 1.44;
  skier.add(beanie);
  const scarf = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.9),
    new THREE.MeshBasicMaterial({ color: 0xf5d27a, side: THREE.DoubleSide })
  );
  scarf.position.set(0.1, 1.15, 0.55);
  scarf.rotation.x = Math.PI * 0.44;
  skier.add(scarf);
  scene.add(skier);

  const particles = createParticlePool(scene);
  const items = [];

  function spawnWave() {
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    const z = -112;

    // Obstacle: Pine tree (dodge) or snow bump (jumpable!)
    const obsLane = order[0];
    const isBump = Math.random() < 0.45;
    let obsMesh;
    if (isBump) {
      obsMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.05, 0.55, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4e6f5, roughness: 0.5 })
      );
      obsMesh.scale.set(1.2, 0.7, 0.9);
      obsMesh.position.set(LANES[obsLane], 0.22, z);
    } else {
      obsMesh = makePine();
      obsMesh.scale.setScalar(0.75);
      obsMesh.position.set(LANES[obsLane], 0, z);
    }
    scene.add(obsMesh);
    items.push({ type: isBump ? 'bump' : 'tree', jumpable: isBump, mesh: obsMesh, halfZ: 0.85, hit: false });

    // Collectible: Gold Slalom Gate (+90) or Hot Cocoa (+70)
    const colLane = order[1];
    const isGate = Math.random() < 0.6;
    const colMesh = new THREE.Group();
    if (isGate) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), new THREE.MeshBasicMaterial({ color: 0xe0b354 }));
      pole.position.y = 1.1;
      colMesh.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.08), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
      flag.position.set(0.42, 1.85, 0);
      colMesh.add(flag);
    } else {
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.24, 0.65, 12),
        new THREE.MeshStandardMaterial({ color: 0x7c3f1d, emissive: 0x3b1c0a, emissiveIntensity: 0.3 })
      );
      mug.position.y = 0.85;
      colMesh.add(mug);
      const foam = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), snowCapMat);
      foam.scale.set(1, 0.45, 1);
      foam.position.y = 1.18;
      colMesh.add(foam);
    }
    colMesh.position.set(LANES[colLane], 0, z - 2);
    scene.add(colMesh);
    items.push({ type: isGate ? 'gate' : 'cocoa', mesh: colMesh, halfZ: 1.0, hit: false });
  }

  let phase = 'ready';
  let lane = 1;
  let skierX = 0;
  let skierY = 0;
  let velY = 0;
  let jumping = false;
  let score = 0;
  let gates = 0;
  let invuln = 0;
  let shake = 0;
  let spawnTimer = 0.3;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function moveLane(dir) {
    if (phase !== 'playing') return;
    const n = Math.max(0, Math.min(2, lane + dir));
    if (n !== lane) {
      lane = n;
      ctx.sfx.tap();
      particles.burst(new THREE.Vector3(skierX, 0.15, 0.5), 0xffffff, 6);
    }
  }

  function jump() {
    if (phase !== 'playing' || jumping) return;
    jumping = true;
    velY = 11.2;
    ctx.sfx.pickup();
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('CARVE TAHOE!');
  });

  root.querySelector('#sk-left').addEventListener('pointerdown', (e) => { e.preventDefault(); moveLane(-1); });
  root.querySelector('#sk-right').addEventListener('pointerdown', (e) => { e.preventDefault(); moveLane(1); });
  root.querySelector('#sk-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); });

  let touchStart = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { touchStart = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!touchStart || phase !== 'playing') return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dy) > Math.abs(dx) && dy < -26) jump();
    else if (Math.abs(dx) > 22) moveLane(dx < 0 ? -1 : 1);
  });

  const onKey = (e) => {
    if (phase !== 'playing') return;
    if (e.key === 'ArrowLeft' || e.key === 'a') moveLane(-1);
    else if (e.key === 'ArrowRight' || e.key === 'd') moveLane(1);
    else if (e.key === 'ArrowUp' || e.key === 'w' || e.code === 'Space') { e.preventDefault(); jump(); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    const speed = phase === 'playing' ? 25 + Math.min(12, ((performance.now() - startTime) / 1000) * 0.45) : 12;

    sideProps.forEach((p) => {
      p.position.z += speed * dt;
      if (p.position.z > 16) p.position.z -= 178;
    });
    scarf.rotation.z = Math.sin(t * 14) * 0.22;

    if (phase === 'playing') {
      const elapsed = (performance.now() - startTime) / 1000;
      const left = Math.max(0, DURATION - elapsed);
      score += Math.round(dt * 12);

      const diffX = LANES[lane] - skierX;
      skierX += diffX * Math.min(1, dt * 13);
      skier.position.x = skierX;
      skier.rotation.z = THREE.MathUtils.clamp(-diffX * 0.2, -0.35, 0.35);

      if (jumping) {
        skierY += velY * dt;
        velY -= 30 * dt;
        if (skierY <= 0) { skierY = 0; velY = 0; jumping = false; }
        skier.position.y = skierY;
      }

      if (invuln > 0) {
        invuln -= dt;
        skier.visible = Math.floor(invuln * 16) % 2 === 0;
      } else skier.visible = true;

      spawnTimer -= dt;
      if (spawnTimer <= 0 && left > 1.5) {
        spawnWave();
        spawnTimer = Math.max(0.54, 0.96 - elapsed * 0.012);
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const o = items[i];
        o.mesh.position.z += speed * dt;
        if (o.type === 'cocoa') o.mesh.rotation.y += dt * 3;

        if (!o.hit && Math.abs(o.mesh.position.z) < o.halfZ + 0.65 && Math.abs(o.mesh.position.x - skierX) < 1.05) {
          if (o.type === 'gate' || o.type === 'cocoa') {
            o.hit = true;
            scene.remove(o.mesh);
            const pts = o.type === 'gate' ? 90 : 70;
            score += pts;
            if (o.type === 'gate') gates++;
            shell.showBanner(o.type === 'gate' ? `SLALOM GATE! +${pts}` : `HOT COCOA! +${pts}`);
            ctx.sfx.correct();
            particles.burst(o.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xf5d27a, 14);
          } else {
            const cleared = o.jumpable && skierY > 0.75;
            if (!cleared && invuln <= 0) {
              o.hit = true;
              invuln = 1.0;
              shake = 0.3;
              score = Math.max(0, score - 75);
              shell.showBanner('WIPEOUT! -75', true);
              ctx.sfx.hit();
              particles.burst(skier.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffffff, 18);
            }
          }
        }
        if (o.mesh.position.z > 14 || (o.hit && (o.type === 'gate' || o.type === 'cocoa'))) {
          scene.remove(o.mesh);
          items.splice(i, 1);
        }
      }

      shell.setHud(score, gates, left);
      if (left <= 0) {
        phase = 'finished';
        skier.visible = true;
        shell.complete(score, `Tahoe Legend! You carved ${gates} slalom gates down the slope!`);
      }
    } else {
      skier.position.x = Math.sin(t) * 1.4;
      skier.rotation.z = -Math.cos(t) * 0.14;
    }

    camera.position.x += (skier.position.x * 0.42 - camera.position.x) * Math.min(1, dt * 6);
    if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - 0.5) * 0.32; }
    camera.lookAt(skier.position.x * 0.25, 1.5, -14);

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
// 2. SEATTLE ↔ BAY AREA 3D CLOUD HOPPER (Long-Distance Flights!)
// ============================================================================
export function runCloudHopper3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Seattle ↔ Bay Area',
    title: 'Long-Distance 3D<br />Cloud Hopper',
    subtitle: '1.5 years of 2-hour flights between Seattle & Sunnyvale! Hold/tap FLY UP to steer Minh’s plane through golden heart rings & dodge storm clouds!',
    legendHtml: `
      <div><strong>HOLD / TAP</strong>Climb Higher<br />(or SPACE)</div>
      <div><strong>💛 +100</strong>Fly Through<br />Heart Rings</div>
      <div><strong>⛈️ -60</strong>Dodge Seattle<br />Rain Clouds</div>
    `,
    startBtnLabel: 'Take Off →',
    statEmoji: '💛',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="fl-up" style="max-width:260px;">✈ HOLD TO FLY UP ↑</button>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.008,
    baseFov: 56,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 3.2, 11.5);
  camera.lookAt(2.2, 3.2, 0);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x2d4a62, 1.05));
  const sun = new THREE.DirectionalLight(0xffd28e, 1.5);
  sun.position.set(10, 16, 12);
  scene.add(sun);

  addGradientSky(scene, 0x1a365d, 0xd96b6b, 0xf7c580, 0xffe9a6, [22, 18, -110]);

  // Iconic West Coast silhouettes scrolling slowly below (Space Needle & Golden Gate!)
  const landmarkGroup = new THREE.Group();
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.6 });
  [-12, 12].forEach((x) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9, 0.9), bridgeMat);
    tower.position.set(x, -2.5, -18);
    landmarkGroup.add(tower);
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.6, 1.2), bridgeMat);
  deck.position.set(0, -4.5, -18);
  landmarkGroup.add(deck);
  scene.add(landmarkGroup);

  // Cute 3D Emerald & Cream Wedding Biplane
  const plane = new THREE.Group();
  const fuse = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.22, 2.2, 10),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.35 })
  );
  fuse.rotation.z = Math.PI / 2;
  plane.add(fuse);
  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.1, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.4 })
  );
  plane.add(wing);
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.65, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xe0b354 })
  );
  tail.position.set(-0.95, 0.35, 0);
  plane.add(tail);
  const prop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.12), new THREE.MeshBasicMaterial({ color: 0xf5d27a }));
  prop.position.set(1.15, 0, 0);
  plane.add(prop);
  plane.position.set(-2.2, 3.6, 0);
  scene.add(plane);

  const particles = createParticlePool(scene);
  const rings = [];
  const clouds = [];

  function spawnSkyWave() {
    const x = 14;
    const ringY = 1.4 + Math.random() * 4.4;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.14, 10, 22),
      new THREE.MeshStandardMaterial({ color: 0xf5c84c, emissive: 0x8a5f10, emissiveIntensity: 0.45, metalness: 0.7 })
    );
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, ringY, 0);
    scene.add(ring);
    rings.push({ mesh: ring, hit: false });

    // Storm cloud at a different altitude
    const cloudY = ringY > 3.6 ? 1.2 + Math.random() * 1.4 : 4.6 + Math.random() * 1.6;
    const cloud = new THREE.Group();
    const cMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    [[-0.55, 0], [0, 0.28], [0.55, 0]].forEach(([cx, cy]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), cMat);
      puff.position.set(cx, cy, 0);
      cloud.add(puff);
    });
    cloud.position.set(x + 3.2, cloudY, 0);
    scene.add(cloud);
    clouds.push({ mesh: cloud, hit: false });
  }

  let phase = 'ready';
  let holding = false;
  let planeY = 3.6;
  let velY = 0;
  let score = 0;
  let ringsHit = 0;
  let spawnAcc = 0;
  let invuln = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('SEATTLE → BAY AREA!');
  });

  const upBtn = root.querySelector('#fl-up');
  const setHold = (v) => { holding = v; if (v && phase === 'playing') ctx.sfx.tap(); };
  [upBtn, renderer.domElement].forEach((el) => {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); setHold(true); });
    el.addEventListener('pointerup', () => setHold(false));
    el.addEventListener('pointercancel', () => setHold(false));
  });
  const onKD = (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); setHold(true); } };
  const onKU = (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') setHold(false); };
  window.addEventListener('keydown', onKD);
  window.addEventListener('keyup', onKU);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    prop.rotation.x += dt * 32;
    landmarkGroup.position.x -= dt * 1.4;
    if (landmarkGroup.position.x < -30) landmarkGroup.position.x = 30;

    if (phase === 'playing') {
      const elapsed = (performance.now() - startTime) / 1000;
      const left = Math.max(0, DURATION - elapsed);
      score += Math.round(dt * 10);

      velY += (holding ? 18.5 : -13.5) * dt;
      velY = THREE.MathUtils.clamp(velY, -7.2, 7.2);
      planeY = THREE.MathUtils.clamp(planeY + velY * dt, 0.5, 6.8);
      plane.position.y = planeY;
      plane.rotation.z = THREE.MathUtils.clamp(velY * 0.06, -0.35, 0.35);

      if (invuln > 0) {
        invuln -= dt;
        plane.visible = Math.floor(invuln * 16) % 2 === 0;
      } else plane.visible = true;

      spawnAcc += dt;
      if (spawnAcc >= 1.15 && left > 1.5) {
        spawnAcc = 0;
        spawnSkyWave();
      }

      const speedX = 9.2;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.mesh.position.x -= speedX * dt;
        r.mesh.rotation.x += dt * 2;
        if (!r.hit && Math.abs(r.mesh.position.x - plane.position.x) < 1.1 && Math.abs(r.mesh.position.y - planeY) < 1.05) {
          r.hit = true;
          scene.remove(r.mesh);
          ringsHit++;
          score += 100;
          shell.showBanner('LOVE RING! +100 💛');
          ctx.sfx.correct();
          particles.burst(plane.position, 0xf5d27a, 16);
        }
        if (r.mesh.position.x < -14 || r.hit) {
          scene.remove(r.mesh);
          rings.splice(i, 1);
        }
      }

      for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i];
        c.mesh.position.x -= speedX * dt;
        if (!c.hit && invuln <= 0 && Math.abs(c.mesh.position.x - plane.position.x) < 1.2 && Math.abs(c.mesh.position.y - planeY) < 0.95) {
          c.hit = true;
          invuln = 1.0;
          score = Math.max(0, score - 60);
          shell.showBanner('SEATTLE RAIN! -60', true);
          ctx.sfx.hit();
          particles.burst(plane.position, 0x94a3b8, 14);
        }
        if (c.mesh.position.x < -14) {
          scene.remove(c.mesh);
          clouds.splice(i, 1);
        }
      }

      shell.setHud(score, ringsHit, left);
      if (left <= 0) {
        phase = 'finished';
        plane.visible = true;
        shell.complete(score, `Safe landing! You flew through ${ringsHit} golden rings between Seattle & SF!`);
      }
    } else {
      plane.position.y = 3.6 + Math.sin(t * 2.2) * 0.5;
    }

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
// 3. 3D MOUNTAIN SUMMIT BACKPACKER (Backpacking, Hiking & Running!)
// ============================================================================
export function runMountainHike3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Backpacking & Hiking',
    title: 'Mountain Summit<br />Backpacker 3D',
    subtitle: 'Race up the sunset mountain trail! Alternate LEFT & RIGHT steps to sprint uphill, and tap JUMP to hop over fallen trail logs!',
    legendHtml: `
      <div><strong>LEFT / RIGHT</strong>Alternate Fast<br />to Climb!</div>
      <div><strong>JUMP ↑</strong>Leap Fallen<br />Logs!</div>
      <div><strong>⛰️ SUMMIT</strong>Beat Gravity<br />for Max Pts</div>
    `,
    startBtnLabel: 'Start Hiking →',
    statEmoji: '⛰️',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl" id="hk-left">LEFT 🥾</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="hk-jump">JUMP ↑</button>
      <button type="button" class="fs3d-ctrl" id="hk-right">🥾 RIGHT</button>
    `,
    bgHex: 0xf0be86,
    fogDensity: 0.011,
    baseFov: 58,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 4.0, 7.2);
  camera.lookAt(0, 1.8, -14);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x264d36, 1.05));
  const sun = new THREE.DirectionalLight(0xffd28e, 1.5);
  sun.position.set(14, 24, -20);
  scene.add(sun);

  addGradientSky(scene, 0x1e405c, 0xd9736a, 0xf7c989, 0xffe9a6, [0, 22, -135]);
  addMountainRange(scene, -110, 0x3b5249, true);

  // Forest hillside & dirt trail
  const hill = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 220),
    new THREE.MeshStandardMaterial({ color: 0x2d5e3c, roughness: 0.92 })
  );
  hill.rotation.x = -Math.PI / 2;
  hill.position.set(0, 0, -90);
  scene.add(hill);

  const trail = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 220),
    new THREE.MeshStandardMaterial({ color: 0x9b7653, roughness: 0.9 })
  );
  trail.rotation.x = -Math.PI / 2;
  trail.position.set(0, 0.02, -90);
  scene.add(trail);

  // Roadside trees & wildflowers scrolling past
  const props = [];
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x175232 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24 });
  for (let z = 10; z > -150; z -= 10) {
    [-1, 1].forEach((s) => {
      const g = new THREE.Group();
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.6, 6), trunkMat);
      tr.position.y = 0.8;
      g.add(tr);
      const c = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.2, 7), pineMat);
      c.position.y = 2.6;
      g.add(c);
      g.position.set(s * (4.4 + Math.random() * 2.5), 0, z);
      scene.add(g);
      props.push(g);
    });
  }

  // Cute 3D Backpacker Avatar (with chunky outdoor backpack!)
  const hiker = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.85, 10), new THREE.MeshStandardMaterial({ color: 0x0a3d1f }));
  body.position.y = 0.72;
  hiker.add(body);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.34), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
  pack.position.set(0, 0.82, 0.34);
  hiker.add(pack);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf4c7a1 }));
  head.position.y = 1.38;
  hiker.add(head);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0xc29b61 }));
  hat.position.y = 1.56;
  hiker.add(hat);
  scene.add(hiker);

  const particles = createParticlePool(scene);
  const logs = [];
  const logMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });

  function spawnLog() {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 4.6, 10), logMat);
    m.rotation.z = Math.PI / 2;
    m.position.set(0, 0.36, -90);
    scene.add(m);
    logs.push({ mesh: m, hit: false, cleared: false });
  }

  let phase = 'ready';
  let lastFoot = '';
  let climbSpeed = 6;
  let distance = 0;
  let hikerY = 0;
  let velY = 0;
  let jumping = false;
  let score = 0;
  let spawnAcc = 0;
  let invuln = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function stepFoot(foot) {
    if (phase !== 'playing') return;
    if (foot !== lastFoot) {
      lastFoot = foot;
      climbSpeed = Math.min(34, climbSpeed + 3.6);
      score += 18;
      ctx.sfx.tap();
      particles.burst(new THREE.Vector3(foot === 'L' ? -0.3 : 0.3, 0.1, 0.2), 0xd4a373, 4);
    }
  }

  function jump() {
    if (phase !== 'playing' || jumping) return;
    jumping = true;
    velY = 11.4;
    ctx.sfx.pickup();
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('ALTERNATE LEFT / RIGHT!');
  });

  root.querySelector('#hk-left').addEventListener('pointerdown', (e) => { e.preventDefault(); stepFoot('L'); });
  root.querySelector('#hk-right').addEventListener('pointerdown', (e) => { e.preventDefault(); stepFoot('R'); });
  root.querySelector('#hk-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') stepFoot('L');
    else if (e.key === 'ArrowRight' || e.key === 'd') stepFoot('R');
    else if (e.key === 'ArrowUp' || e.key === 'w' || e.code === 'Space') { e.preventDefault(); jump(); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    const worldSpd = phase === 'playing' ? climbSpeed : 8;

    props.forEach((p) => {
      p.position.z += worldSpd * dt;
      if (p.position.z > 14) p.position.z -= 160;
    });

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      climbSpeed = Math.max(6, climbSpeed - dt * 5.2);
      distance += climbSpeed * dt * 0.6;

      if (jumping) {
        hikerY += velY * dt;
        velY -= 29 * dt;
        if (hikerY <= 0) { hikerY = 0; velY = 0; jumping = false; }
        hiker.position.y = hikerY;
      } else {
        hiker.position.y = Math.abs(Math.sin(t * climbSpeed * 0.65)) * 0.16;
      }
      hiker.rotation.z = Math.sin(t * climbSpeed * 0.65) * 0.08;

      if (invuln > 0) { invuln -= dt; hiker.visible = Math.floor(invuln * 16) % 2 === 0; }
      else hiker.visible = true;

      spawnAcc += dt * (climbSpeed / 18);
      if (spawnAcc >= 2.2 && left > 2) {
        spawnAcc = 0;
        spawnLog();
      }

      for (let i = logs.length - 1; i >= 0; i--) {
        const l = logs[i];
        l.mesh.position.z += climbSpeed * dt;
        if (!l.hit && Math.abs(l.mesh.position.z) < 0.72) {
          if (hikerY > 0.7) {
            if (!l.cleared) {
              l.cleared = true;
              score += 75;
              shell.showBanner('CLEAN LEAP! +75');
              ctx.sfx.correct();
              particles.burst(new THREE.Vector3(0, 0.8, 0), 0xf5d27a, 12);
            }
          } else if (invuln <= 0) {
            l.hit = true;
            invuln = 0.9;
            climbSpeed = 6;
            score = Math.max(0, score - 50);
            shell.showBanner('TRIPPED ON LOG! -50', true);
            ctx.sfx.hit();
          }
        }
        if (l.mesh.position.z > 12) {
          scene.remove(l.mesh);
          logs.splice(i, 1);
        }
      }

      shell.setHud(score, `${Math.round(distance)}m`, left);
      if (left <= 0) {
        phase = 'finished';
        hiker.visible = true;
        shell.complete(score, `Summit reached! You hiked ${Math.round(distance)}m up the mountain!`);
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

// ============================================================================
// 4. 3D RECLAIMED-WOOD BOX BUILDER (Minh's Woodworking + 5-Year Ritual!)
// ============================================================================
export function runWoodBox3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Minh’s Woodworking Workshop',
    title: '5-Year Wood Box<br />Builder 3D',
    subtitle: 'Craft Minh’s reclaimed-wood anniversary box from your renovated house! Tap CRAFT right when the golden saw guide enters the green zone!',
    legendHtml: `
      <div><strong>🔨 TAP</strong>Snap Wood<br />in Green Zone</div>
      <div><strong>✨ +120</strong>Perfect Joint<br />Sawdust Burst</div>
      <div><strong>💌 5 YEARS</strong>Seal Letters<br />Inside!</div>
    `,
    startBtnLabel: 'Start Crafting →',
    statEmoji: '🪵',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wb-hit" style="max-width:260px;">🔨 SNAP JOINT! (SPACE)</button>
    `,
    bgHex: 0x3b2618,
    fogDensity: 0.012,
    baseFov: 50,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 4.4, 6.2);
  camera.lookAt(0, 1.0, 0);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x3d2312, 1.1));
  const lamp = new THREE.DirectionalLight(0xffd28e, 1.65);
  lamp.position.set(5, 10, 6);
  scene.add(lamp);

  addGradientSky(scene, 0x261a12, 0x6b3e24, 0xd6965c, 0xffe4a1, [12, 14, -95]);

  // Sunlit Timber Workbench
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.6, 5.5),
    new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.7 })
  );
  bench.position.set(0, -0.3, 0);
  scene.add(bench);

  // 3D Timing Rail hovering in front of the box!
  const railBar = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.22, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x2b1d14 })
  );
  railBar.position.set(0, 0.25, 2.2);
  scene.add(railBar);

  const sweetSpot = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.28, 0.28),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  sweetSpot.position.set(0, 0.26, 2.2);
  scene.add(sweetSpot);

  const cursor = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0xf5c84c, emissive: 0xc89b3c, emissiveIntensity: 0.7 })
  );
  cursor.position.set(-2.4, 0.52, 2.2);
  scene.add(cursor);

  // 8 Reclaimed-Wood Box Parts that assemble step-by-step!
  const boxGroup = new THREE.Group();
  scene.add(boxGroup);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb87a46, roughness: 0.58 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.75, roughness: 0.2 });
  const letterMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, emissive: 0x453515, emissiveIntensity: 0.2 });

  const partSpecs = [
    { name: 'Base Board', geo: [2.6, 0.16, 1.8], pos: [0, 0.08, 0], mat: woodMat },
    { name: 'Back Wall', geo: [2.6, 1.1, 0.16], pos: [0, 0.65, -0.82], mat: woodMat },
    { name: 'Left Wall', geo: [0.16, 1.1, 1.64], pos: [-1.22, 0.65, 0], mat: woodMat },
    { name: 'Right Wall', geo: [0.16, 1.1, 1.64], pos: [1.22, 0.65, 0], mat: woodMat },
    { name: 'Front Wall', geo: [2.6, 1.1, 0.16], pos: [0, 0.65, 0.82], mat: woodMat },
    { name: 'Minh’s Letter 💌', geo: [1.5, 0.08, 1.0], pos: [-0.15, 0.28, 0], mat: letterMat },
    { name: 'Thy’s Letter 💌', geo: [1.5, 0.08, 1.0], pos: [0.15, 0.38, 0.05], mat: letterMat },
    { name: '5-Year Lid & Clasp', geo: [2.72, 0.18, 1.92], pos: [0, 1.28, 0], mat: trimMat }
  ];

  const builtParts = [];
  const particles = createParticlePool(scene);

  let phase = 'ready';
  let stepIdx = 0;
  let boxesBuilt = 0;
  let score = 0;
  let cursorSpeed = 2.6;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function clearBox() {
    builtParts.forEach((m) => boxGroup.remove(m));
    builtParts.length = 0;
    stepIdx = 0;
  }

  function strike() {
    if (phase !== 'playing') return;
    const dist = Math.abs(cursor.position.x);
    if (dist <= 0.72) {
      const perfect = dist <= 0.32;
      const pts = perfect ? 120 : 70;
      score += pts;
      const spec = partSpecs[stepIdx];
      const m = new THREE.Mesh(new THREE.BoxGeometry(...spec.geo), spec.mat);
      m.position.set(...spec.pos);
      boxGroup.add(m);
      builtParts.push(m);
      stepIdx++;

      particles.burst(new THREE.Vector3(0, 1.0, 0), perfect ? 0xf5d27a : 0xd4a373, perfect ? 20 : 12);
      if (perfect) ctx.sfx.perfect();
      else ctx.sfx.good();

      if (stepIdx >= partSpecs.length) {
        boxesBuilt++;
        score += 180;
        shell.showBanner('5-YEAR BOX SEALED! +180 💌');
        ctx.sfx.correct();
        cursorSpeed = Math.min(4.6, cursorSpeed + 0.45);
        setTimeout(() => { if (phase === 'playing') clearBox(); }, 450);
      } else {
        shell.showBanner(`${perfect ? 'PERFECT' : 'CLEAN'} ${spec.name.toUpperCase()}! +${pts}`);
      }
    } else {
      score = Math.max(0, score - 30);
      shell.showBanner('MISSED JOINT! -30', true);
      ctx.sfx.wrong();
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('SNAP INSIDE GREEN!');
  });

  root.querySelector('#wb-hit').addEventListener('pointerdown', (e) => { e.preventDefault(); strike(); });
  renderer.domElement.addEventListener('pointerdown', (e) => { if (phase === 'playing') { e.preventDefault(); strike(); } });
  const onKey = (e) => { if (phase === 'playing' && !e.repeat && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); strike(); } };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    cursor.position.x = Math.sin(t * cursorSpeed) * 2.45;
    cursor.rotation.y += dt * 4;
    boxGroup.rotation.y = Math.sin(t * 0.7) * 0.25;

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, `${boxesBuilt} box`, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `Master woodworker! You sealed ${boxesBuilt} five-year anniversary box${boxesBuilt === 1 ? '' : 'es'}!`);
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

// ============================================================================
// 5. THY'S 3D ROOFTOP GARDEN BLOOM (Tap Sprouts to Bloom · Avoid Weeds!)
// ============================================================================
export function runGardenBloom3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Thy’s Saigon Garden',
    title: "Thy's Rooftop<br />Garden Bloom 3D",
    subtitle: 'Tap green flower buds in the 3D terracotta pots to bloom sunflowers & lotuses—DON’T tap prickly purple weeds!',
    legendHtml: `
      <div><strong>🌱 TAP POT</strong>Bloom Giant<br />Flowers (+90)</div>
      <div><strong>🌻 LOTUS</strong>Build Bloom<br />Streaks!</div>
      <div><strong>🌵 AVOID</strong>Prickly Weeds<br />(-60 pts)</div>
    `,
    startBtnLabel: 'Start Gardening →',
    statEmoji: '🌻',
    duration: DURATION,
    controlsHtml: `
      <span class="fs3d-pill" style="pointer-events:none;">👆 Tap flower sprouts directly in the 3D garden pots!</span>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.008,
    baseFov: 52,
    minAspect: 1.05
  });

  const { scene, camera, renderer } = shell;
  camera.position.set(0, 7.6, 7.8);
  camera.lookAt(0, 0.3, 0);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x1f5c3a, 1.1));
  const sun = new THREE.DirectionalLight(0xffd28e, 1.5);
  sun.position.set(8, 16, 8);
  scene.add(sun);

  addGradientSky(scene, 0x183446, 0xd96b6b, 0xf7c580, 0xffe9a6, [0, 22, -125]);
  addSaigonSkyline(scene, -108);

  // Wooden Rooftop Terrace Floor
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.5, 10),
    new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.78 })
  );
  deck.position.y = -0.25;
  scene.add(deck);

  // 3x3 Grid of 3D Terracotta Pots
  const pots = [];
  const potMat = new THREE.MeshStandardMaterial({ color: 0xc25934, roughness: 0.72 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.95 });
  const hitTargets = [];

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const x = (c - 1) * 2.4;
      const z = (r - 1) * 2.4;
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.62, 0.85, 14), potMat);
      pot.position.y = 0.42;
      pot.userData.potIndex = idx;
      g.add(pot);
      hitTargets.push(pot);

      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.1, 14), soilMat);
      soil.position.y = 0.84;
      soil.userData.potIndex = idx;
      g.add(soil);
      hitTargets.push(soil);

      scene.add(g);
      pots.push({ group: g, x, z, state: 'empty', plant: null, timer: 0 });
    }
  }

  function makeSproutMesh(isWeed) {
    const g = new THREE.Group();
    if (isWeed) {
      const sp = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.5),
        new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x3b0764, emissiveIntensity: 0.35 })
      );
      sp.position.y = 1.25;
      g.add(sp);
      const lbl = makeLabelSprite('WEED ❌', 'rgba(126,34,206,0.94)', '#fff', 1.35);
      lbl.position.y = 2.0;
      g.add(lbl);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.8, 8), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
      stem.position.y = 1.15;
      g.add(stem);
      const bud = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4 })
      );
      bud.position.y = 1.65;
      g.add(bud);
    }
    return g;
  }

  function makeBloomedFlower() {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x15803d }));
    stem.position.y = 1.25;
    g.add(stem);
    const isLotus = Math.random() < 0.45;
    const petalCol = isLotus ? 0xf472b6 : 0xfacc15;
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: isLotus ? 0xfde047 : 0x5c3614 }));
    center.position.y = 1.85;
    g.add(center);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ color: petalCol }));
      p.scale.set(1.4, 0.45, 0.8);
      p.position.set(Math.cos(a) * 0.42, 1.85, Math.sin(a) * 0.42);
      p.rotation.y = -a;
      g.add(p);
    }
    return g;
  }

  const particles = createParticlePool(scene);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let phase = 'ready';
  let score = 0;
  let blooms = 0;
  let spawnAcc = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function clearPot(p) {
    if (p.plant) {
      p.group.remove(p.plant);
      p.plant = null;
    }
    p.state = 'empty';
    p.timer = 0;
  }

  function tapPot(idx) {
    if (phase !== 'playing') return;
    const p = pots[idx];
    if (!p || p.state === 'empty' || p.state === 'bloomed') return;

    if (p.state === 'bud') {
      clearPot(p);
      p.plant = makeBloomedFlower();
      p.group.add(p.plant);
      p.state = 'bloomed';
      p.timer = 0.75;
      blooms++;
      score += 90;
      shell.showBanner('BLOOMED! +90 🌻');
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(p.x, 1.8, p.z), 0xfacc15, 16);
    } else if (p.state === 'weed') {
      clearPot(p);
      score = Math.max(0, score - 60);
      shell.showBanner('OUCH! PRICKLY WEED! -60', true);
      ctx.sfx.wrong();
      particles.burst(new THREE.Vector3(p.x, 1.4, p.z), 0x9333ea, 14);
    }
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    // Check pots + plants cleanly
    const allTargets = [...hitTargets];
    pots.forEach((p, idx) => {
      if (p.plant) {
        p.plant.traverse((ch) => {
          if (ch.isMesh) { ch.userData.potIndex = idx; allTargets.push(ch); }
        });
      }
    });
    const hits = raycaster.intersectObjects(allTargets, false);
    if (hits.length > 0 && hits[0].object.userData.potIndex !== undefined) {
      tapPot(hits[0].object.userData.potIndex);
    }
  });

  const onKey = (e) => {
    if (phase !== 'playing') return;
    const num = Number(e.key);
    if (num >= 1 && num <= 9) tapPot(num - 1);
  };
  window.addEventListener('keydown', onKey);

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('BLOOM THE BUDS!');
  });

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      spawnAcc += dt;
      if (spawnAcc >= 0.58) {
        spawnAcc = 0;
        const empties = pots.filter((p) => p.state === 'empty');
        if (empties.length > 0) {
          const pick = empties[Math.floor(Math.random() * empties.length)];
          const isWeed = Math.random() < 0.28;
          pick.state = isWeed ? 'weed' : 'bud';
          pick.timer = isWeed ? 1.65 : 2.15;
          pick.plant = makeSproutMesh(isWeed);
          pick.group.add(pick.plant);
        }
      }

      pots.forEach((p) => {
        if (p.state !== 'empty') {
          p.timer -= dt;
          if (p.plant) p.plant.rotation.y += dt * 1.8;
          if (p.timer <= 0) clearPot(p);
        }
      });

      shell.setHud(score, blooms, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `Green thumb! You bloomed ${blooms} radiant flowers in Thy’s garden!`);
      }
    }

    camera.position.x = Math.sin(t * 0.45) * 0.4;
    camera.lookAt(0, 0.4, 0);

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
  runTahoeSki3D,
  runCloudHopper3D,
  runMountainHike3D,
  runWoodBox3D,
  runGardenBloom3D
});
