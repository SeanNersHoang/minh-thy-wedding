/**
 * MINH & THY — ROMANCE FULL-BLEED 3D GAME
 *   runValentineSort3D   — 💐🍫 Flowers for Thy, Chocolate for Minh 3D
 */
import {
  THREE,
  addSaigonSkyline,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D,
  applySunsetLook,
  shadowize,
  makePalm,
  makeLantern,
  makeStringLights,
  makePerson
} from './engine-3d.js?v=8';

// ============================================================================
// 7. FLOWERS FOR THY, CHOCOLATE FOR MINH 3D (Feb 14 Valentine's Sorter!)
// ============================================================================
export function runValentineSort3D(stage, ctx) {
  const DURATION = ctx.duration || 15;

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
  // Rooftop dinner at sunset above District 1: Thy on the left, Minh on the right.
  const CAM_LOOK = new THREE.Vector3(0, 1.35, -3.2);
  camera.position.set(0, 3.5, 8.8);
  camera.lookAt(CAM_LOOK);

  applySunsetLook(scene, renderer, { fogDensity: 0.011, sunPos: [10, 18, -24], shadowExtent: 10, skySunPos: [0, 16, -150] });
  addSaigonSkyline(scene, -118);

  // Warm terracotta rooftop floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 15), new THREE.MeshStandardMaterial({ color: 0xb8673f, roughness: 0.85 }));
  floor.position.set(0, -0.15, -0.5);
  floor.receiveShadow = true;
  scene.add(floor);
  // Tile grout lines
  const groutMat = new THREE.MeshBasicMaterial({ color: 0x9a5233 });
  for (let x = -8; x <= 8; x += 1.6) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 15), groutMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.005, -0.5);
    scene.add(line);
  }
  for (let z = -7.5; z <= 6.5; z += 1.6) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.04), groutMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.005, z);
    scene.add(line);
  }

  // Cream rooftop railing with the city beyond
  const railMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.5 });
  const railZ = -7.6;
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(18, 0.12, 0.12), railMat);
  topRail.position.set(0, 1.05, railZ);
  scene.add(topRail);
  for (let x = -8.8; x <= 8.8; x += 0.55) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), railMat);
    post.position.set(x, 0.52, railZ);
    scene.add(post);
  }

  // Potted palms & lanterns at the corners
  const potMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.7 });
  [[-6.4, -5.6], [6.4, -5.6], [-7.2, 0.6], [7.2, 0.6]].forEach(([x, z], i) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.8, 12), potMat);
    pot.position.set(x, 0.4, z);
    scene.add(pot);
    const palm = makePalm(i < 2 ? 3.6 : 3.0);
    palm.position.set(x, 0.75, z);
    scene.add(palm);
  });

  // String lights criss-crossing overhead + hanging lanterns
  scene.add(makeStringLights([-7.5, 4.3, railZ + 0.3], [7.5, 4.3, railZ + 0.3], 22, 0.7));
  scene.add(makeStringLights([-7.5, 4.3, railZ + 0.3], [7.5, 4.6, 2.5], 20, 0.9));
  scene.add(makeStringLights([7.5, 4.3, railZ + 0.3], [-7.5, 4.6, 2.5], 20, 0.9));
  [[-3.6, 3.35, -4.2], [3.6, 3.35, -4.2], [0, 3.1, -1.6]].forEach(([x, y, z]) => {
    const l = makeLantern(0.26);
    l.position.set(x, y, z);
    scene.add(l);
  });
  const warmGlow = new THREE.PointLight(0xffc36b, 6, 14, 1.6);
  warmGlow.position.set(0, 3.2, 0.5);
  scene.add(warmGlow);

  // Dinner table with white cloth, candles and a little vase
  const table = new THREE.Group();
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.62, 2.0), new THREE.MeshStandardMaterial({ color: 0xfdf6ee, roughness: 0.9 }));
  cloth.position.y = 0.78;
  table.add(cloth);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.64, 0.5), new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.8 }));
  runner.position.y = 0.79;
  table.add(runner);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  [-1.9, 1.9].forEach((x) => {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 10), new THREE.MeshStandardMaterial({ color: 0xfff7e0 }));
    candle.position.set(x, 1.3, -0.35);
    table.add(candle);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), flameMat);
    flame.position.set(x, 1.58, -0.35);
    table.add(flame);
  });
  table.position.set(0, 0, 2.7);
  scene.add(table);

  // Thy (left) and Minh (right) waiting for their gifts
  const thy = makePerson({ who: 'thy', top: 0xd6336c, dress: true, longHair: true, skin: 0xf3cba8 });
  thy.position.set(-2.35, 0, 0.9);
  thy.rotation.y = 0.35;
  thy.scale.setScalar(1.25);
  scene.add(thy);
  const minh = makePerson({ who: 'minh', top: 0x0a3d1f, bottom: 0x0a2a16, accent: 0xe0b354, skin: 0xe9bd94 });
  minh.position.set(2.35, 0, 0.9);
  minh.rotation.y = -0.35;
  minh.scale.setScalar(1.25);
  scene.add(minh);
  const people = { thy, minh };
  const bounce = { thy: 0, minh: 0 };
  const shakeHead = { thy: 0, minh: 0 };

  // Name tags with direction arrows
  const thyTag = makeLabelSprite('← THY 💐', 'rgba(190,24,93,0.94)', '#fff', 1.8);
  thyTag.position.set(-2.35, 2.9, 0.9);
  scene.add(thyTag);
  const minhTag = makeLabelSprite('MINH 🍫 →', 'rgba(10,61,31,0.94)', '#f5d27a', 1.8);
  minhTag.position.set(2.35, 2.9, 0.9);
  scene.add(minhTag);
  if (thy.userData.chibi) {
    // Storybook chibis are shorter: make them bigger and bring them beside the table
    [thy, minh].forEach((p, i) => {
      p.scale.setScalar(1.6);
      p.position.set(i === 0 ? -2.45 : 2.45, 0, 1.3);
    });
    table.scale.y = 0.62; // a lower table so the chibis show
    thyTag.position.set(-2.45, 3.35, 1.5);
    minhTag.position.set(2.45, 3.35, 1.5);
  }

  shadowize(scene);
  floor.castShadow = false;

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
    const lbl = makeLabelSprite(tpl.label, 'rgba(10,61,31,0.92)', '#fff8e2', 1.7);
    lbl.position.y = 1.85;
    g.add(lbl);
    return g;
  }

  const particles = createParticlePool(scene);
  let currentTpl = GIFTS[0];
  let currentMesh = null;
  let flyVelX = 0;
  let flyT = 0;
  let flySide = 'thy';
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
    currentMesh.position.set(0, table.scale.y < 1 ? 0.7 : 1.1, 2.4);
    currentMesh.scale.setScalar(0.01);
    shadowize(currentMesh, true, false);
    scene.add(currentMesh);
    flyVelX = 0;
    flyT = 0;
  }
  spawnGift();

  function choose(side) {
    if (phase !== 'playing' || !currentMesh || flyVelX !== 0) return;
    const correct = side === currentTpl.owner;
    flyVelX = side === 'thy' ? -1 : 1;
    flySide = side;
    flyT = 0;
    if (correct) bounce[side] = 1;
    else shakeHead[side] = 1;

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
        // Arc the gift into the chosen person's arms
        flyT = Math.min(1, flyT + dt * 3.6);
        const target = people[flySide].position;
        currentMesh.position.x = THREE.MathUtils.lerp(0, target.x, flyT);
        currentMesh.position.z = THREE.MathUtils.lerp(2.4, target.z + 0.4, flyT);
        currentMesh.position.y = 1.1 + Math.sin(flyT * Math.PI) * 1.4 + flyT * 0.4;
        currentMesh.scale.setScalar(1 - flyT * 0.55);
        if (flyT >= 1) spawnGift();
      } else {
        const s = currentMesh.scale.x + (1 - currentMesh.scale.x) * Math.min(1, dt * 12);
        currentMesh.scale.setScalar(s);
        currentMesh.position.y = (table.scale.y < 1 ? 0.7 : 1.1) + Math.sin(clock.elapsedTime * 3) * 0.05;
      }
    }

    // Happy hop when they get the right gift, head-shake when they don't
    ['thy', 'minh'].forEach((who) => {
      const p = people[who];
      if (bounce[who] > 0) {
        bounce[who] = Math.max(0, bounce[who] - dt * 3.2);
        p.position.y = Math.sin(bounce[who] * Math.PI) * 0.45;
      } else {
        p.position.y = 0;
      }
      if (shakeHead[who] > 0) {
        shakeHead[who] = Math.max(0, shakeHead[who] - dt * 2.5);
        p.rotation.y = (who === 'thy' ? 0.35 : -0.35) + Math.sin(shakeHead[who] * 28) * 0.35 * shakeHead[who];
      }
    });
    camera.position.x = Math.sin(clock.elapsedTime * 0.4) * 0.25;
    camera.lookAt(CAM_LOOK);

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

window.Wedding3DGames = Object.assign(window.Wedding3DGames || {}, {
  runValentineSort3D
});
