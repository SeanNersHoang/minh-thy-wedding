/**
 * MINH & THY — ROMANCE FULL-BLEED 3D GAME
 *   runValentineSort3D   — 💐🍫 Flowers for Thy, Chocolate for Minh 3D
 */
import {
  THREE,
  addGradientSky,
  addSaigonSkyline,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D
} from './engine-3d.js?v=2';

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

window.Wedding3DGames = Object.assign(window.Wedding3DGames || {}, {
  runValentineSort3D
});
