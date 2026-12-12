/**
 * MINH & THY — 5 ROMANCE, INSIDE-JOKE & TRADITION FULL-BLEED 3D GAMES
 *   6. runHouseReno3D       — 🎨 3D Fixer-Upper Paint Rush
 *   7. runValentineSort3D   — 💐🍫 Flowers for Thy, Chocolate for Minh 3D
 *   8. runToadPond3D        — 🐸 "Thơ Con Cóc" 3D Toad Pond Hop
 *   9. runSnowballDance3D   — 💃 3D Snowball Dance Floor
 *  10. runMamQuaStack3D     — 🎁 3D Mâm Quả Tower Stacker
 */
import {
  THREE,
  addGradientSky,
  addSaigonSkyline,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D
} from './engine-3d.js';

// ============================================================================
// 6. 3D FIXER-UPPER PAINT RUSH (2–3 Month DIY Old House Renovation!)
// ============================================================================
export function runHouseReno3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · DIY Old House Reno',
    title: 'Fixer-Upper<br />Paint Rush 3D',
    subtitle: 'Minh & Thy spent months repainting & rewiring their little old house! Tap gray wall patches to paint them fresh & tap sparking outlets to fix them!',
    legendHtml: `
      <div><strong>🎨 TAP WALL</strong>Roll Fresh<br />Paint (+85)</div>
      <div><strong>⚡ TAP SPARK</strong>Fix DIY<br />Outlet (+110)</div>
      <div><strong>🏡 HOME</strong>Make Every<br />Wall Shine!</div>
    `,
    startBtnLabel: 'Grab Paint Roller →',
    statEmoji: '🎨',
    duration: DURATION,
    controlsHtml: `
      <span class="fs3d-pill" style="pointer-events:none;">👆 Tap peeling wall patches &amp; sparking outlets directly in 3D!</span>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.008,
    baseFov: 54,
    minAspect: 1.08
  });

  const { scene, camera, renderer } = shell;
  camera.position.set(0, 3.3, 8.2);
  camera.lookAt(0, 2.3, 0);

  scene.add(new THREE.HemisphereLight(0xfff4df, 0x453526, 1.15));
  const sun = new THREE.DirectionalLight(0xffdfb0, 1.4);
  sun.position.set(6, 10, 8);
  scene.add(sun);

  addGradientSky(scene, 0x1e3a5f, 0xd9736a, 0xf7c580, 0xffe9a6, [0, 18, -110]);

  // Cutaway 3D Room (Hardwood Floor, Back Wall, Side Walls, Paint Can, Ladder)
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.4, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.7 })
  );
  floor.position.set(0, -0.2, 0);
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.85 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 5.4, 0.3), wallMat);
  backWall.position.set(0, 2.7, -2.2);
  scene.add(backWall);

  // Cute paint bucket & wooden ladder props
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.4, 0.72, 14),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, metalness: 0.25, roughness: 0.4 })
  );
  bucket.position.set(-3.2, 0.36, 0.6);
  scene.add(bucket);
  const paintTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.05, 14),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 })
  );
  paintTop.position.set(-3.2, 0.73, 0.6);
  scene.add(paintTop);

  const ladderMat = new THREE.MeshStandardMaterial({ color: 0xb87a46 });
  [3.0, 3.7].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.6, 0.12), ladderMat);
    rail.position.set(x, 1.75, -1.3);
    rail.rotation.x = -0.22;
    scene.add(rail);
  });

  // 8 Wall Repair Slots across the 3D back wall
  const SLOTS = [
    [-3.0, 3.8], [-1.0, 3.8], [1.0, 3.8], [3.0, 3.8],
    [-3.0, 1.6], [-1.0, 1.6], [1.0, 1.6], [3.0, 1.6]
  ];
  const slots = SLOTS.map(([x, y], idx) => ({ idx, x, y, mesh: null, kind: null, timer: 0 }));

  const particles = createParticlePool(scene);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let phase = 'ready';
  let score = 0;
  let fixedCount = 0;
  let spawnAcc = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function clearSlot(s) {
    if (s.mesh) { scene.remove(s.mesh); s.mesh = null; }
    s.kind = null;
    s.timer = 0;
  }

  function spawnInSlot(s) {
    const isSpark = Math.random() < 0.35;
    s.kind = isSpark ? 'spark' : 'paint';
    s.timer = isSpark ? 2.1 : 2.6;
    const g = new THREE.Group();
    if (isSpark) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 1.0, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xeab308, emissiveIntensity: 0.55 })
      );
      box.userData.slotIdx = s.idx;
      g.add(box);
      const lbl = makeLabelSprite('⚡ FIX +110', 'rgba(180,83,9,0.95)', '#fff', 1.45);
      lbl.position.set(0, 0.78, 0.15);
      g.add(lbl);
    } else {
      const patch = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.15, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.95 })
      );
      patch.userData.slotIdx = s.idx;
      g.add(patch);
      const lbl = makeLabelSprite('🎨 PAINT +85', 'rgba(10,61,31,0.94)', '#f5d27a', 1.5);
      lbl.position.set(0, 0.8, 0.15);
      g.add(lbl);
    }
    g.position.set(s.x, s.y, -2.0);
    scene.add(g);
    s.mesh = g;
  }

  function fixSlot(idx) {
    if (phase !== 'playing') return;
    const s = slots[idx];
    if (!s || !s.kind) return;
    const isSpark = s.kind === 'spark';
    const pts = isSpark ? 110 : 85;
    score += pts;
    fixedCount++;
    shell.showBanner(isSpark ? 'OUTLET FIXED! +110 ⚡' : 'FRESH PAINT! +85 🎨');
    ctx.sfx.correct();
    particles.burst(new THREE.Vector3(s.x, s.y, -1.7), isSpark ? 0xfacc15 : 0x4ade80, 16);
    clearSlot(s);
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const meshes = [];
    slots.forEach((s) => {
      if (s.mesh) s.mesh.traverse((ch) => { if (ch.isMesh) { ch.userData.slotIdx = s.idx; meshes.push(ch); } });
    });
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length > 0 && hits[0].object.userData.slotIdx !== undefined) {
      fixSlot(hits[0].object.userData.slotIdx);
    }
  });

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('RENOVATE THE HOUSE!');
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
      if (spawnAcc >= 0.62) {
        spawnAcc = 0;
        const empties = slots.filter((s) => !s.kind);
        if (empties.length > 0) spawnInSlot(empties[Math.floor(Math.random() * empties.length)]);
      }
      slots.forEach((s) => {
        if (s.kind) {
          s.timer -= dt;
          if (s.mesh && s.kind === 'spark') s.mesh.rotation.z = Math.sin(t * 24) * 0.08;
          if (s.timer <= 0) clearSlot(s);
        }
      });
      shell.setHud(score, fixedCount, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `House renovated! You fixed & painted ${fixedCount} spots with your own hands!`);
      }
    }

    camera.position.x = Math.sin(t * 0.5) * 0.3;
    camera.lookAt(0, 2.3, -1.6);
    particles.update(dt);
    renderer.render(scene, camera);
  }
  animate();

  ctx.registerCleanup(() => {
    alive = false;
    cancelAnimationFrame(rafId);
    shell.dispose();
  });
}

// ============================================================================
// 7. FLOWERS FOR THY, CHOCOLATE FOR MINH 3D (Feb 14 Valentine's Sorter!)
// ============================================================================
export function runValentineSort3D(stage, ctx) {
  const DURATION = 25;

  const GIFTS = [
    { owner: 'thy', label: 'RED ROSES 💐', color: 0xe11d48, shape: 'rose' },
    { owner: 'minh', label: 'CHOCOLATE BOX 🍫', color: 0x5c3317, shape: 'choco' },
    { owner: 'thy', label: 'GUMMY BEARS 🐻', color: 0xff9f1c, shape: 'gummy' },
    { owner: 'minh', label: 'WOOD MALLET 🔨', color: 0xb87a46, shape: 'mallet' },
    { owner: 'thy', label: 'SUNFLOWER POT 🌻', color: 0xfacc15, shape: 'flower' },
    { owner: 'minh', label: 'DARK TRUFFLES 🍫', color: 0x3b1e0a, shape: 'choco' }
  ];

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Feb 14 Valentine’s Tradition',
    title: 'Flowers for Thy,<br />Chocolate for Minh',
    subtitle: 'Every Feb 14, Thy keeps the flowers (and gummy bears!) while Minh happily eats all the chocolate! Swipe or tap LEFT for Thy, RIGHT for Minh!',
    legendHtml: `
      <div><strong>← FOR THY</strong>Flowers, Pots<br />&amp; Gummy Bears</div>
      <div><strong>FOR MINH →</strong>Chocolate &amp;<br />Wood Tools</div>
      <div><strong>🔥 STREAK</strong>Speed Bonus<br />Up to 2x!</div>
    `,
    startBtnLabel: 'Sort Valentine Gifts →',
    statEmoji: '🔥',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--pink" id="vs-thy" style="max-width:190px;">💐 ← FOR THY</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="vs-minh" style="max-width:190px;">FOR MINH → 🍫</button>
    `,
    bgHex: 0x3d1c2e,
    fogDensity: 0.01,
    baseFov: 52,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 4.4, 6.4);
  camera.lookAt(0, 0.8, -1.0);

  scene.add(new THREE.HemisphereLight(0xffe6eb, 0x2b1420, 1.1));
  const candle = new THREE.PointLight(0xffd28e, 3.2, 30);
  candle.position.set(0, 4.5, 2.5);
  scene.add(candle);

  addGradientSky(scene, 0x1f1135, 0x8f2d56, 0xf2b57c, 0xffe9a6, [0, 16, -120]);

  // Candlelit Romantic Table
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.5, 7),
    new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.65 })
  );
  table.position.y = -0.25;
  scene.add(table);

  // Left & Right Destination Signs
  const thyTag = makeLabelSprite('💐 THY (LEFT)', 'rgba(190,24,93,0.94)', '#fff', 2.0);
  thyTag.position.set(-2.6, 2.1, -1.2);
  scene.add(thyTag);
  const minhTag = makeLabelSprite('MINH (RIGHT) 🍫', 'rgba(10,61,31,0.94)', '#f5d27a', 2.1);
  minhTag.position.set(2.6, 2.1, -1.2);
  scene.add(minhTag);

  function buildGiftMesh(tpl) {
    const g = new THREE.Group();
    if (tpl.shape === 'choco') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.2), new THREE.MeshStandardMaterial({ color: tpl.color, roughness: 0.4 }));
      box.position.y = 0.26;
      g.add(box);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.48, 0.22), new THREE.MeshStandardMaterial({ color: 0xe0b354 }));
      ribbon.position.y = 0.26;
      g.add(ribbon);
    } else if (tpl.shape === 'rose' || tpl.shape === 'flower') {
      const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.25, 10), new THREE.MeshStandardMaterial({ color: 0xfcf8f5 }));
      wrap.rotation.x = Math.PI;
      wrap.position.y = 0.65;
      g.add(wrap);
      [[-0.22, 1.32, 0.1], [0.22, 1.32, 0.1], [0, 1.4, -0.15]].forEach(([x, y, z]) => {
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: tpl.color }));
        bloom.position.set(x, y, z);
        g.add(bloom);
      });
    } else if (tpl.shape === 'mallet') {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.3, 8), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
      handle.position.y = 0.65;
      g.add(handle);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.45), new THREE.MeshStandardMaterial({ color: 0x7c4d2b }));
      head.position.y = 1.25;
      g.add(head);
    } else {
      const bear = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), new THREE.MeshStandardMaterial({ color: tpl.color, roughness: 0.2 }));
      bear.position.y = 0.6;
      g.add(bear);
      const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshStandardMaterial({ color: tpl.color, roughness: 0.2 }));
      bHead.position.y = 1.18;
      g.add(bHead);
    }
    const lbl = makeLabelSprite(tpl.label, 'rgba(10,61,31,0.92)', '#fff8e2', 2.1);
    lbl.position.y = 2.05;
    g.add(lbl);
    return g;
  }

  const particles = createParticlePool(scene);
  let currentTpl = GIFTS[0];
  let currentMesh = null;
  let flyVelX = 0;
  let phase = 'ready';
  let score = 0;
  let streak = 0;
  let sorted = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function spawnGift() {
    if (currentMesh) scene.remove(currentMesh);
    currentTpl = GIFTS[Math.floor(Math.random() * GIFTS.length)];
    currentMesh = buildGiftMesh(currentTpl);
    currentMesh.position.set(0, 0.05, -2.5);
    scene.add(currentMesh);
    flyVelX = 0;
  }
  spawnGift();

  function choose(side) {
    if (phase !== 'playing' || !currentMesh || flyVelX !== 0) return;
    const correct = side === currentTpl.owner;
    flyVelX = side === 'thy' ? -18 : 18;

    if (correct) {
      sorted++;
      streak++;
      const mult = streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;
      const pts = Math.round(80 * mult);
      score += pts;
      shell.showBanner(`${side === 'thy' ? 'FOR THY!' : 'FOR MINH!'} +${pts}`);
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(side === 'thy' ? -1.5 : 1.5, 1.1, 0), 0xf5d27a, 14);
    } else {
      streak = 0;
      score = Math.max(0, score - 40);
      shell.showBanner(currentTpl.owner === 'thy' ? 'THAT’S FOR THY! -40' : 'MINH EATS THE CHOCO! -40', true);
      ctx.sfx.wrong();
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('SORT FAST!');
  });

  root.querySelector('#vs-thy').addEventListener('pointerdown', (e) => { e.preventDefault(); choose('thy'); });
  root.querySelector('#vs-minh').addEventListener('pointerdown', (e) => { e.preventDefault(); choose('minh'); });

  let swipeX = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { if (phase === 'playing') swipeX = e.clientX; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) >= 30) choose(dx < 0 ? 'thy' : 'minh');
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') choose('thy');
    if (e.key === 'ArrowRight' || e.key === 'd') choose('minh');
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());

    if (currentMesh) {
      currentMesh.rotation.y += dt * 1.4;
      if (flyVelX !== 0) {
        currentMesh.position.x += flyVelX * dt;
        currentMesh.position.y += dt * 3.5;
        if (Math.abs(currentMesh.position.x) > 5.5) spawnGift();
      } else {
        currentMesh.position.z += (0.2 - currentMesh.position.z) * Math.min(1, dt * 14);
      }
    }

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, `${streak}x`, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `Happy Valentine’s! You sorted ${sorted} gifts between Thy & Minh!`);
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
// 8. "THƠ CON CÓC" 3D TOAD POND HOP (Minh's Clumsy Love Poems!)
// ============================================================================
export function runToadPond3D(stage, ctx) {
  const DURATION = 25;
  const LANES = [-2.2, 0, 2.2];

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Thơ "Con Cóc" Love Poems',
    title: 'Thơ Con Cóc 3D<br />Toad Pond Hop',
    subtitle: 'Leap from lotus lily pad to lily pad as a tuxedo frog! Catch Minh’s floating handwritten love letters before sinking pads splash!',
    legendHtml: `
      <div><strong>← / →</strong>Hop Left<br />or Right</div>
      <div><strong>HOP ↑</strong>Leap Ahead<br />(+30 pts)</div>
      <div><strong>💌 +95</strong>Catch Love<br />Letters!</div>
    `,
    startBtnLabel: 'Leap Into Pond →',
    statEmoji: '💌',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl" id="tp-left">←</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="tp-up">HOP ↑</button>
      <button type="button" class="fs3d-ctrl" id="tp-right">→</button>
    `,
    bgHex: 0x0b2c26,
    fogDensity: 0.015,
    baseFov: 56,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  scene.add(new THREE.HemisphereLight(0xcffafe, 0x062119, 1.05));
  const moonLight = new THREE.DirectionalLight(0xfff1c9, 1.4);
  moonLight.position.set(10, 20, -15);
  scene.add(moonLight);

  addGradientSky(scene, 0x071426, 0x0f3b36, 0x1d5b4c, 0xfff3c4, [0, 24, -135]);

  // Moonlit shimmering pond surface
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 240),
    new THREE.MeshStandardMaterial({ color: 0x0d4a44, roughness: 0.2, metalness: 0.35 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.05, -80);
  scene.add(water);

  // Cute 3D Frog wearing a tiny golden bow tie!
  const frog = new THREE.Group();
  const frogMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
  const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), frogMat);
  fBody.scale.set(1.15, 0.78, 1.15);
  fBody.position.y = 0.42;
  frog.add(fBody);
  [-0.25, 0.25].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    eye.position.set(ex, 0.85, -0.25);
    frog.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
    pupil.position.set(ex, 0.88, -0.37);
    frog.add(pupil);
  });
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.12), new THREE.MeshStandardMaterial({ color: 0xe0b354 }));
  bow.position.set(0, 0.45, -0.58);
  frog.add(bow);
  scene.add(frog);

  // Rows of lily pads & glowing love-letter envelopes
  const padMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
  const envMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, emissive: 0xf5c84c, emissiveIntensity: 0.35 });
  const padRows = [];
  const ROW_STEP = 3.0;

  function createRow(rowNum) {
    const z = -rowNum * ROW_STEP;
    const safeLanes = rowNum === 0 ? [0, 1, 2] : [0, 1, 2].filter(() => Math.random() < 0.72);
    if (safeLanes.length === 0) safeLanes.push(Math.floor(Math.random() * 3));
    const letterLane = rowNum > 0 && Math.random() < 0.75 ? safeLanes[Math.floor(Math.random() * safeLanes.length)] : -1;

    const group = new THREE.Group();
    const letterObj = { mesh: null, lane: letterLane, taken: false };

    safeLanes.forEach((li) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 16), padMat);
      pad.position.set(LANES[li], 0.04, z);
      group.add(pad);
      if (li === letterLane) {
        const env = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.56, 0.12), envMat);
        env.position.set(LANES[li], 0.95, z);
        group.add(env);
        letterObj.mesh = env;
      }
    });
    scene.add(group);
    padRows.push({ rowNum, z, safeLanes, group, letter: letterObj });
  }

  for (let r = 0; r < 16; r++) createRow(r);

  const particles = createParticlePool(scene);

  let phase = 'ready';
  let curRow = 0;
  let lane = 1;
  let hopT = 0;
  let score = 0;
  let letters = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function hop(dRow, dLane) {
    if (phase !== 'playing') return;
    const nextRow = curRow + dRow;
    const nextLane = Math.max(0, Math.min(2, lane + dLane));
    curRow = nextRow;
    lane = nextLane;
    hopT = 1;

    // Ensure future rows exist
    while (padRows[padRows.length - 1].rowNum < curRow + 14) {
      createRow(padRows[padRows.length - 1].rowNum + 1);
    }

    const rowData = padRows.find((r) => r.rowNum === curRow);
    if (rowData && rowData.safeLanes.includes(lane)) {
      if (dRow > 0) score += 30;
      ctx.sfx.tap();
      if (rowData.letter.mesh && !rowData.letter.taken && rowData.letter.lane === lane) {
        rowData.letter.taken = true;
        rowData.group.remove(rowData.letter.mesh);
        letters++;
        score += 95;
        shell.showBanner('THƠ CON CÓC! +95 💌');
        ctx.sfx.correct();
        particles.burst(new THREE.Vector3(LANES[lane], 0.9, rowData.z), 0xf5d27a, 14);
      }
    } else if (rowData) {
      // Splashed — auto-hop onto nearest lily pad on that row with small penalty!
      lane = rowData.safeLanes[0];
      score = Math.max(0, score - 35);
      shell.showBanner('SPLASH! -35', true);
      ctx.sfx.hit();
      particles.burst(new THREE.Vector3(LANES[nextLane], 0.2, rowData.z), 0x38bdf8, 12);
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('CATCH LOVE LETTERS!');
  });

  root.querySelector('#tp-left').addEventListener('pointerdown', (e) => { e.preventDefault(); hop(1, -1); });
  root.querySelector('#tp-up').addEventListener('pointerdown', (e) => { e.preventDefault(); hop(1, 0); });
  root.querySelector('#tp-right').addEventListener('pointerdown', (e) => { e.preventDefault(); hop(1, 1); });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') hop(1, -1);
    else if (e.key === 'ArrowRight' || e.key === 'd') hop(1, 1);
    else if (e.key === 'ArrowUp' || e.key === 'w' || e.code === 'Space') { e.preventDefault(); hop(1, 0); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());

    const targetZ = -curRow * ROW_STEP;
    frog.position.x += (LANES[lane] - frog.position.x) * Math.min(1, dt * 16);
    frog.position.z += (targetZ - frog.position.z) * Math.min(1, dt * 16);
    if (hopT > 0) {
      hopT = Math.max(0, hopT - dt * 5.5);
      frog.position.y = Math.sin(hopT * Math.PI) * 1.1;
    } else frog.position.y = 0;

    padRows.forEach((r) => {
      if (r.letter.mesh && !r.letter.taken) r.letter.mesh.rotation.y += dt * 2.5;
    });

    camera.position.set(frog.position.x * 0.3, 6.2, frog.position.z + 7.2);
    camera.lookAt(frog.position.x * 0.2, 0.5, frog.position.z - 5.5);

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, letters, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `Poetic leap! You collected ${letters} of Minh’s handwritten love letters!`);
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
// 9. 3D SNOWBALL DANCE FLOOR (Castor Hall Ballroom Chain Tag!)
// ============================================================================
export function runSnowballDance3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · GEM Center Castor Hall',
    title: 'Snowball Dance<br />Floor 3D',
    subtitle: 'Just like tonight’s 9 PM Snowball Dance! Drag Minh & Thy across the 3D ballroom to invite waiting guests into your growing dance chain!',
    legendHtml: `
      <div><strong>👆 DRAG</strong>Steer Around<br />Ballroom</div>
      <div><strong>💃 +90</strong>Tag Guests to<br />Grow Chain</div>
      <div><strong>🥂 AVOID</strong>Round Banquet<br />Tables (-40)</div>
    `,
    startBtnLabel: 'Start Snowball Dance →',
    statEmoji: '💃',
    duration: DURATION,
    controlsHtml: `
      <span class="fs3d-pill" style="pointer-events:none;">👆 Drag anywhere on the dance floor (or Arrow keys) to invite guests!</span>
    `,
    bgHex: 0x092418,
    fogDensity: 0.01,
    baseFov: 52,
    minAspect: 1.05
  });

  const { scene, camera, renderer } = shell;
  camera.position.set(0, 12.5, 9.5);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xfff4d6, 0x0a3d1f, 1.1));
  const disco = new THREE.PointLight(0xf5d27a, 3.5, 40);
  disco.position.set(0, 9, 0);
  scene.add(disco);

  // Glossy Emerald & Gold Ballroom Dance Floor (12x12)
  const ARENA = 5.4;
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(ARENA * 2 + 1.2, 0.3, ARENA * 2 + 1.2),
    new THREE.MeshStandardMaterial({ color: 0x103b25, roughness: 0.25, metalness: 0.35 })
  );
  floor.position.y = -0.15;
  scene.add(floor);

  const border = new THREE.Mesh(
    new THREE.TorusGeometry(ARENA + 0.5, 0.14, 8, 4),
    new THREE.MeshBasicMaterial({ color: 0xe0b354 })
  );
  border.rotation.x = Math.PI / 2;
  border.rotation.z = Math.PI / 4;
  border.position.y = 0.05;
  scene.add(border);

  // 4 Round Banquet Tables to weave around
  const tables = [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1]];
  tables.forEach(([tx, tz]) => {
    const tbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.6 })
    );
    tbl.position.set(tx, 0.42, tz);
    scene.add(tbl);
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe0b354 }));
    center.position.set(tx, 0.95, tz);
    scene.add(center);
  });

  function makeDancerMesh(bodyHex, isLead = false) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.32, 0.82, 10),
      new THREE.MeshStandardMaterial({ color: bodyHex, emissive: isLead ? 0x453515 : 0x000000, emissiveIntensity: 0.25 })
    );
    b.position.y = 0.44;
    g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4c7a1 }));
    h.position.y = 1.05;
    g.add(h);
    return g;
  }

  const couple = makeDancerMesh(0xfcf8f5, true);
  scene.add(couple);

  // Target waiting guest with glowing golden halo
  const targetGuest = makeDancerMesh(0xe0b354, true);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.08;
  targetGuest.add(halo);
  scene.add(targetGuest);

  const followers = [];
  const trail = [];
  const particles = createParticlePool(scene);

  function placeTargetGuest() {
    for (let tries = 0; tries < 20; tries++) {
      const x = (Math.random() * 2 - 1) * (ARENA - 0.8);
      const z = (Math.random() * 2 - 1) * (ARENA - 0.8);
      const nearTable = tables.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 1.85);
      if (!nearTable && Math.hypot(x - couple.position.x, z - couple.position.z) > 2.2) {
        targetGuest.position.set(x, 0, z);
        return;
      }
    }
    targetGuest.position.set(0, 0, -2.5);
  }
  placeTargetGuest();

  let phase = 'ready';
  let steerX = 0;
  let steerZ = 0;
  let dirX = 0;
  let dirZ = -1;
  let score = 0;
  let guestsTagged = 0;
  let bumpCool = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;
  const keys = {};

  function steerFromPointer(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
    steerX = nx * ARENA;
    steerZ = ny * ARENA;
  }

  let dragging = false;
  renderer.domElement.addEventListener('pointerdown', (e) => { if (phase === 'playing') { dragging = true; steerFromPointer(e.clientX, e.clientY); } });
  renderer.domElement.addEventListener('pointermove', (e) => { if (dragging && phase === 'playing') steerFromPointer(e.clientX, e.clientY); });
  window.addEventListener('pointerup', () => { dragging = false; });

  const onKD = (e) => { keys[e.key] = true; };
  const onKU = (e) => { keys[e.key] = false; };
  window.addEventListener('keydown', onKD);
  window.addEventListener('keyup', onKU);

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('SNOWBALL! TAG GUESTS!');
  });

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    halo.scale.setScalar(1 + Math.sin(t * 7) * 0.14);

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      const speed = 5.4;

      if (keys.ArrowLeft || keys.a) { dirX = -1; dirZ = 0; dragging = false; }
      else if (keys.ArrowRight || keys.d) { dirX = 1; dirZ = 0; dragging = false; }
      else if (keys.ArrowUp || keys.w) { dirX = 0; dirZ = -1; dragging = false; }
      else if (keys.ArrowDown || keys.s) { dirX = 0; dirZ = 1; dragging = false; }
      else if (dragging) {
        const dx = steerX - couple.position.x;
        const dz = steerZ - couple.position.z;
        const len = Math.hypot(dx, dz);
        if (len > 0.25) { dirX = dx / len; dirZ = dz / len; }
      }

      couple.position.x = THREE.MathUtils.clamp(couple.position.x + dirX * speed * dt, -ARENA + 0.4, ARENA - 0.4);
      couple.position.z = THREE.MathUtils.clamp(couple.position.z + dirZ * speed * dt, -ARENA + 0.4, ARENA - 0.4);
      couple.position.y = Math.abs(Math.sin(t * 12)) * 0.14;

      trail.unshift({ x: couple.position.x, z: couple.position.z });
      if (trail.length > 260) trail.pop();

      followers.forEach((f, idx) => {
        const sample = trail[Math.min(trail.length - 1, (idx + 1) * 11)];
        if (sample) {
          f.position.x = sample.x;
          f.position.z = sample.z;
          f.position.y = Math.abs(Math.sin(t * 12 + idx)) * 0.14;
        }
      });

      // Tag target guest!
      if (Math.hypot(couple.position.x - targetGuest.position.x, couple.position.z - targetGuest.position.z) < 1.05) {
        guestsTagged++;
        score += 90;
        const fColors = [0x38bdf8, 0xf472b6, 0xfacc15, 0x4ade80, 0xc084fc];
        const f = makeDancerMesh(fColors[guestsTagged % fColors.length], false);
        f.position.copy(couple.position);
        scene.add(f);
        followers.push(f);
        shell.showBanner(`SNOWBALL! ${guestsTagged} DANCING! +90`);
        ctx.sfx.correct();
        particles.burst(targetGuest.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xf5d27a, 14);
        placeTargetGuest();
      }

      // Check banquet table bump
      if (bumpCool > 0) bumpCool -= dt;
      else {
        const hitTbl = tables.find(([tx, tz]) => Math.hypot(couple.position.x - tx, couple.position.z - tz) < 1.25);
        if (hitTbl) {
          bumpCool = 0.85;
          score = Math.max(0, score - 40);
          dirX = -dirX;
          dirZ = -dirZ;
          shell.showBanner('BUMPED TABLE! -40', true);
          ctx.sfx.hit();
        }
      }

      shell.setHud(score, guestsTagged, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `Packed dance floor! You pulled ${guestsTagged} guests into the Snowball Dance!`);
      }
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
// 10. 3D MÂM QUẢ TOWER STACKER (Morning Lễ Xin Dâu Tradition!)
// ============================================================================
export function runMamQuaStack3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Lễ Xin Dâu Tradition',
    title: 'Mâm Quả 3D<br />Tower Stacker',
    subtitle: 'Stack Minh’s lacquered red & gold Vietnamese wedding gift trays (mâm quả) sky-high! Tap DROP right as each sliding tray lines up!',
    legendHtml: `
      <div><strong>TAP / SPACE</strong>Drop Swinging<br />Mâm Quả Tray</div>
      <div><strong>✨ +110</strong>Perfect Center<br />Gold Alignment</div>
      <div><strong>🎁 STACK</strong>Overhangs Trim<br />— Stay Sharp!</div>
    `,
    startBtnLabel: 'Start Stacking →',
    statEmoji: '🎁',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="mq-drop" style="max-width:260px;">🎁 DROP TRAY! (TAP)</button>
    `,
    bgHex: 0xf2b57c,
    fogDensity: 0.008,
    baseFov: 50,
    minAspect: 1.06
  });

  const { scene, camera, renderer, root } = shell;
  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x3d1914, 1.1));
  const sun = new THREE.DirectionalLight(0xffd494, 1.5);
  sun.position.set(10, 18, 10);
  scene.add(sun);

  addGradientSky(scene, 0x183446, 0xd96b6b, 0xf7c580, 0xffe9a6, [0, 22, -130]);
  addSaigonSkyline(scene, -110);

  // Courtyard Pedestal
  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.8, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.55 })
  );
  pedestal.position.y = -0.4;
  scene.add(pedestal);

  const trayMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.2 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.75, roughness: 0.22 });

  const TRAY_H = 0.52;
  const stacked = [];
  const particles = createParticlePool(scene);

  let phase = 'ready';
  let topW = 2.8;
  let topX = 0;
  let stackHeight = 0;
  let score = 0;
  let activeTray = null;
  let moveSpeed = 3.2;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function makeTrayMesh(w) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, TRAY_H, 2.4), trayMat);
    g.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.1, 2.44), goldTrimMat);
    g.add(band);
    return g;
  }

  function spawnNextTray() {
    activeTray = makeTrayMesh(topW);
    activeTray.position.set(-3.4, stackHeight * TRAY_H + TRAY_H / 2, 0);
    scene.add(activeTray);
  }

  function dropTray() {
    if (phase !== 'playing' || !activeTray) return;
    const dx = activeTray.position.x - topX;
    const absDx = Math.abs(dx);

    if (absDx >= topW * 0.92) {
      // Missed completely — bounce tray off and reset to fresh width with small penalty
      scene.remove(activeTray);
      score = Math.max(0, score - 40);
      shell.showBanner('DROPPED TRAY! -40', true);
      ctx.sfx.wrong();
      spawnNextTray();
      return;
    }

    let nextW = topW;
    let nextX = topX;
    let perfect = false;

    if (absDx <= 0.18) {
      perfect = true;
      nextX = topX;
      score += 110;
      shell.showBanner('PERFECT STACK! +110 ✨');
      ctx.sfx.perfect();
    } else {
      nextW = Math.max(0.75, topW - absDx * 0.75);
      nextX = topX + dx * 0.5;
      score += 65;
      shell.showBanner('STACKED! +65 🎁');
      ctx.sfx.good();
    }

    scene.remove(activeTray);
    const placed = makeTrayMesh(nextW);
    placed.position.set(nextX, stackHeight * TRAY_H + TRAY_H / 2, 0);
    scene.add(placed);
    stacked.push(placed);
    particles.burst(placed.position, perfect ? 0xf5d27a : 0xef4444, perfect ? 18 : 10);

    topW = nextW;
    topX = nextX;
    stackHeight++;
    moveSpeed = Math.min(6.4, 3.2 + stackHeight * 0.18);
    spawnNextTray();
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    spawnNextTray();
    shell.showBanner('DROP AT CENTER!');
  });

  root.querySelector('#mq-drop').addEventListener('pointerdown', (e) => { e.preventDefault(); dropTray(); });
  renderer.domElement.addEventListener('pointerdown', (e) => { if (phase === 'playing') { e.preventDefault(); dropTray(); } });
  const onKey = (e) => { if (phase === 'playing' && !e.repeat && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); dropTray(); } };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (activeTray && phase === 'playing') {
      activeTray.position.x = Math.sin(t * moveSpeed) * 3.1;
    }

    const camY = 3.2 + stackHeight * TRAY_H;
    camera.position.x = 3.6;
    camera.position.y += (camY - camera.position.y) * Math.min(1, dt * 6);
    camera.position.z = 7.6;
    camera.lookAt(0, stackHeight * TRAY_H * 0.85, 0);

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, `${stackHeight} high`, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `Grand procession! You stacked ${stackHeight} Mâm Quả gift trays!`);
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
  runHouseReno3D,
  runValentineSort3D,
  runToadPond3D,
  runSnowballDance3D,
  runMamQuaStack3D
});
