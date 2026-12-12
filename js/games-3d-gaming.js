/**
 * MINH & THY — MINH'S GAMING CORNER (3D WORLD OF WARCRAFT)
 *   runWowRaid3D — ⚔️ Classic WoW 3D: Elwynn Forest Boar Grind!
 *   Super simple, bright sunlit Elwynn Forest low-poly aesthetic matching Lake Tahoe & Sunset Scooter.
 */
import {
  THREE,
  addGradientSky,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D
} from './engine-3d.js';

// ============================================================================
// WORLD OF WARCRAFT 3D: ELWYNN FOREST BOAR GRIND!
// ============================================================================
export function runWowRaid3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Classic WoW · Elwynn Forest',
    title: 'WoW 3D:<br />Elwynn Boar Grind!',
    subtitle: 'Just like Classic WoW: grind cute 3D Elwynn Forest boars to level up Minh’s Paladin! Tap any boar—or mash SLASH—to trigger golden “DING! LEVEL UP!” beams!',
    legendHtml: `
      <div><strong>🐗 TAP BOAR</strong>Or Mash SLASH<br />(+60 XP!)</div>
      <div><strong>🌟 GOLD BOAR</strong>Rare Spawn =<br />+150 XP!</div>
      <div><strong>✨ DING!</strong>Every 3 Boars<br />= Level Up!</div>
    `,
    startBtnLabel: 'Enter Elwynn Forest →',
    statEmoji: 'Lv.',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wow-slash" style="max-width:260px;">⚔️ SLASH BOAR! (TAP)</button>
    `,
    bgHex: 0xcbe3c6,
    fogDensity: 0.0085,
    baseFov: 52,
    minAspect: 1.05
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 5.4, 9.2);
  camera.lookAt(0, 1.4, -4.0);

  // Warm Sunlit Elwynn Afternoon Lighting
  scene.add(new THREE.HemisphereLight(0xfff6dc, 0x265934, 1.15));
  const sunLight = new THREE.DirectionalLight(0xffe0a3, 1.65);
  sunLight.position.set(16, 26, 12);
  scene.add(sunLight);

  addGradientSky(scene, 0x2563a6, 0x8ec5d6, 0xf9dfb2, 0xfff2be, [0, 26, -145]);

  // Lush Sunlit Elwynn Forest Meadow
  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x3b8244, roughness: 0.9 })
  );
  meadow.rotation.x = -Math.PI / 2;
  scene.add(meadow);

  // Winding Golden Cobblestone Road to Stormwind
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 110),
    new THREE.MeshStandardMaterial({ color: 0xc9b18a, roughness: 0.92 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, -42);
  scene.add(road);

  // Distant Stylized Stormwind Castle Silhouette (Ivory Stone Towers + Royal Blue Spires!)
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xebe4d5, roughness: 0.8 });
  const spireMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c44e, metalness: 0.7, roughness: 0.22 });

  const castle = new THREE.Group();
  castle.position.set(0, 0, -68);
  // Central Gate Wall
  const gateWall = new THREE.Mesh(new THREE.BoxGeometry(20, 9, 4), stoneMat);
  gateWall.position.y = 4.5;
  castle.add(gateWall);
  const archHole = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 4.2, 12),
    new THREE.MeshBasicMaterial({ color: 0x1f2937 })
  );
  archHole.rotation.x = Math.PI / 2;
  archHole.position.set(0, 2.6, 0);
  castle.add(archHole);

  [[-11, 16, 2.6], [11, 16, 2.6], [-5.5, 21, 2.2], [5.5, 21, 2.2], [0, 26, 3.0]].forEach(([tx, th, tr]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr * 1.08, th, 10), stoneMat);
    tower.position.set(tx, th / 2, -2);
    castle.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(tr * 1.25, th * 0.36, 10), spireMat);
    roof.position.set(tx, th + th * 0.18, -2);
    castle.add(roof);
  });
  scene.add(castle);

  // Lush Low-Poly Elwynn Oak Trees & Wildflowers framing the clearing
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });
  const oakLight = new THREE.MeshStandardMaterial({ color: 0x2d7d3e, roughness: 0.8 });
  const oakDark = new THREE.MeshStandardMaterial({ color: 0x1f5c2e, roughness: 0.8 });

  function makeOakTree(scale = 1) {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 2.6, 7), trunkMat);
    tr.position.y = 1.3;
    g.add(tr);
    [[0, 3.4, 0, 1.5], [-0.85, 2.9, 0.35, 1.05], [0.85, 3.0, -0.25, 1.1]].forEach(([x, y, z, r], i) => {
      const f = new THREE.Mesh(new THREE.DodecahedronGeometry(r), i === 0 ? oakLight : oakDark);
      f.position.set(x, y, z);
      g.add(f);
    });
    g.scale.setScalar(scale);
    return g;
  }

  [
    [-8.5, -3, 1.1], [8.5, -3, 1.05],
    [-10.5, -13, 1.25], [10.5, -12, 1.2],
    [-7.5, -24, 1.1], [7.8, -25, 1.15],
    [-13.5, -34, 1.3], [13.5, -34, 1.3]
  ].forEach(([tx, tz, sc]) => {
    const tree = makeOakTree(sc);
    tree.position.set(tx, 0, tz);
    scene.add(tree);
  });

  // Scatter cheerful golden & pink Elwynn meadow flowers
  const flowerCols = [0xfacc15, 0xf472b6, 0xfcf8f5];
  for (let i = 0; i < 24; i++) {
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 6, 6),
      new THREE.MeshBasicMaterial({ color: flowerCols[i % 3] })
    );
    const side = i % 2 === 0 ? -1 : 1;
    fl.position.set(side * (2.6 + Math.random() * 8), 0.14, 2 - Math.random() * 24);
    scene.add(fl);
  }

  // Minh's 3D Stormwind Paladin Hero (Cobalt & Gold Armor + Glowing Golden Greatsword!)
  const hero = new THREE.Group();
  const armorBlue = new THREE.MeshStandardMaterial({ color: 0x1e40af, metalness: 0.45, roughness: 0.32 });
  const hTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.0, 10), armorBlue);
  hTorso.position.y = 0.72;
  hero.add(hTorso);
  // Iconic Golden WoW Pauldrons
  [-0.46, 0.46].forEach((px) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), goldMat);
    p.position.set(px, 1.12, 0);
    hero.add(p);
  });
  const cape = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, side: THREE.DoubleSide })
  );
  cape.position.set(0, 0.72, 0.38);
  cape.rotation.x = 0.2;
  hero.add(cape);
  const hHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf4c7a1 }));
  hHead.position.y = 1.46;
  hero.add(hHead);
  const helm = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    goldMat
  );
  helm.position.y = 1.5;
  hero.add(helm);

  // Swinging Greatsword Pivot
  const swordPivot = new THREE.Group();
  swordPivot.position.set(0.55, 1.0, -0.15);
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.12), goldMat);
  hilt.position.y = 0.25;
  swordPivot.add(hilt);
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 1.65, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfff4c2, emissive: 0xf5c84c, emissiveIntensity: 0.6, metalness: 0.6 })
  );
  blade.position.y = 1.1;
  swordPivot.add(blade);
  hero.add(swordPivot);

  hero.position.set(0, 0, 2.6);
  scene.add(hero);

  // Iconic WoW Golden "DING! LEVEL UP!" Pillar of Light around Minh!
  const dingBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.35, 11, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  dingBeam.position.set(0, 5.5, 2.6);
  scene.add(dingBeam);

  // Stylized 3D Elwynn Forest Boar Factory!
  const boarHide = new THREE.MeshStandardMaterial({ color: 0x7a4829, roughness: 0.8 });
  const boarGold = new THREE.MeshStandardMaterial({ color: 0xf4c44e, emissive: 0x8a5f10, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.25 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xd99b82, roughness: 0.7 });
  const tuskMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.3 });

  let boarIdCounter = 0;
  function makeBoarMesh(isRare) {
    const id = ++boarIdCounter;
    const g = new THREE.Group();
    const mat = isRare ? boarGold : boarHide;

    // Chunky low-poly boar body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), mat);
    body.scale.set(0.92, 0.85, 1.28);
    body.position.y = 0.66;
    g.add(body);

    // Cute Snout + Curved Ivory Tusks!
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.36, 10), snoutMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.6, 0.82);
    g.add(snout);

    [-0.18, 0.18].forEach((tx) => {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), tuskMat);
      tusk.position.set(tx, 0.64, 0.86);
      tusk.rotation.z = tx < 0 ? 0.45 : -0.45;
      tusk.rotation.x = 0.35;
      g.add(tusk);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), mat);
      ear.position.set(tx * 1.4, 1.12, 0.42);
      g.add(ear);
    });

    // 4 Stubby Trotting Legs
    [[-0.32, 0.36], [0.32, 0.36], [-0.32, -0.36], [0.32, -0.36]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.42, 6), mat);
      leg.position.set(lx, 0.21, lz);
      g.add(leg);
    });

    const lbl = makeLabelSprite(
      isRare ? '★ RARE BOAR +150' : 'Lv.1 BOAR',
      isRare ? 'rgba(180,83,9,0.94)' : 'rgba(127,29,29,0.88)',
      isRare ? '#fef08a' : '#fcf8f5',
      1.55
    );
    lbl.position.y = 1.55;
    g.add(lbl);

    g.traverse((ch) => {
      if (ch.isMesh) ch.userData.boarId = id;
    });
    return { id, group: g, isRare };
  }

  const boars = [];
  const particles = createParticlePool(scene);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function spawnBoar() {
    if (boars.length >= 6) return;
    const isRare = Math.random() < 0.22;
    const { id, group } = makeBoarMesh(isRare);
    const fromLeft = Math.random() < 0.5;
    const z = -1.2 - Math.random() * 6.4;
    const startX = fromLeft ? -6.5 : 6.5;
    group.position.set(startX, 0, z);
    group.rotation.y = fromLeft ? Math.PI / 2 : -Math.PI / 2;
    scene.add(group);

    boars.push({
      id,
      group,
      isRare,
      dir: fromLeft ? 1 : -1,
      speed: (isRare ? 3.5 : 2.1) + Math.random() * 1.1,
      bobPhase: Math.random() * Math.PI * 2
    });
  }

  // Pre-populate 3 boars so the sunny forest looks alive right behind the Start overlay!
  for (let i = 0; i < 3; i++) {
    spawnBoar();
    if (boars[i]) boars[i].group.position.x = (i - 1) * 2.5;
  }

  let phase = 'ready';
  let score = 0;
  let boarsSlain = 0;
  let level = 1;
  let slashAnim = 0;
  let dingAnim = 0;
  let spawnAcc = 0;
  let heroTargetX = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function slayBoar(boarIndex) {
    if (phase !== 'playing' || boarIndex < 0 || boarIndex >= boars.length) return;
    const b = boars[boarIndex];
    const pos = b.group.position.clone();
    scene.remove(b.group);
    boars.splice(boarIndex, 1);

    // Minh dashes slightly toward boar's X and slashes!
    heroTargetX = THREE.MathUtils.clamp(pos.x * 0.6, -2.8, 2.8);
    slashAnim = 1;

    boarsSlain++;
    const pts = b.isRare ? 150 : 60;
    score += pts;

    particles.burst(pos.clone().add(new THREE.Vector3(0, 0.7, 0)), b.isRare ? 0xfacc15 : 0xc084fc, b.isRare ? 22 : 14);

    // Classic WoW "DING! LEVEL UP!" every 3 boars!
    const nextLevel = 1 + Math.floor(boarsSlain / 3) * 5;
    if (nextLevel > level) {
      level = Math.min(60, nextLevel);
      dingAnim = 1;
      score += 80;
      shell.showBanner(`DING! LEVEL ${level}! ✨ +80`);
      ctx.sfx.correct();
      particles.burst(hero.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xffe066, 24);
    } else if (b.isRare) {
      shell.showBanner('RARE GOLDEN BOAR! +150 XP');
      ctx.sfx.perfect();
    } else {
      shell.showBanner(`BOAR SLAIN! +${pts} XP`);
      ctx.sfx.pickup();
    }

    // Spawn a fresh boar immediately so action never stalls
    spawnBoar();
  }

  function slashNearestBoar() {
    if (phase !== 'playing') return;
    if (boars.length === 0) {
      spawnBoar();
      return;
    }
    let bestIdx = 0;
    let bestDist = Infinity;
    boars.forEach((b, idx) => {
      const d = Math.hypot(b.group.position.x - hero.position.x, b.group.position.z - hero.position.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    slayBoar(bestIdx);
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('GRIND BOARS TO LEVEL 60!');
  });

  root.querySelector('#wow-slash').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    slashNearestBoar();
  });

  // Tap directly on any 3D boar (or tap meadow to auto-slash nearest boar!)
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const meshes = [];
    boars.forEach((b) => b.group.traverse((ch) => { if (ch.isMesh) meshes.push(ch); }));
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length > 0 && hits[0].object.userData.boarId !== undefined) {
      const idx = boars.findIndex((b) => b.id === hits[0].object.userData.boarId);
      if (idx >= 0) {
        slayBoar(idx);
        return;
      }
    }
    slashNearestBoar();
  });

  const onKey = (e) => {
    if (phase === 'playing' && !e.repeat && (e.code === 'Space' || e.key === 'Enter')) {
      e.preventDefault();
      slashNearestBoar();
    }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Boars trot merrily across Elwynn Forest
    for (let i = boars.length - 1; i >= 0; i--) {
      const b = boars[i];
      b.group.position.x += b.dir * b.speed * dt;
      b.group.position.y = Math.abs(Math.sin(t * 10 + b.bobPhase)) * 0.14;
      if (Math.abs(b.group.position.x) > 7.8) {
        b.dir *= -1;
        b.group.rotation.y = b.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
    }

    // Hero dash + sword slash + DING beam animation
    hero.position.x += (heroTargetX - hero.position.x) * Math.min(1, dt * 12);
    dingBeam.position.x = hero.position.x;

    if (slashAnim > 0) {
      slashAnim = Math.max(0, slashAnim - dt * 7);
      swordPivot.rotation.x = -Math.sin(slashAnim * Math.PI) * 1.6;
      swordPivot.rotation.z = Math.sin(slashAnim * Math.PI) * 0.7;
    } else {
      swordPivot.rotation.x = Math.sin(t * 2.5) * 0.08;
      swordPivot.rotation.z = 0;
    }

    if (dingAnim > 0) {
      dingAnim = Math.max(0, dingAnim - dt * 1.6);
      dingBeam.material.opacity = dingAnim * 0.55;
      dingBeam.rotation.y += dt * 4;
    } else {
      dingBeam.material.opacity = 0;
    }

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      spawnAcc += dt;
      if (spawnAcc >= 0.72) {
        spawnAcc = 0;
        spawnBoar();
      }
      shell.setHud(score, level, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `DING! Level ${level} achieved! You ground ${boarsSlain} Elwynn Forest boars!`);
      }
    }

    camera.position.x = Math.sin(t * 0.4) * 0.45 + hero.position.x * 0.22;
    camera.lookAt(hero.position.x * 0.2, 1.4, -4.0);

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
  runWowRaid3D
});
