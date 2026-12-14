/**
 * MINH & THY — HOBBY FULL-BLEED 3D GAMES
 *   runWoodChop3D      — 🪓 Minh's 3D Wood Chopper (Timberman in Tahoe!)
 *   runGardenBloom3D   — 🌻 Thy's 3D Backyard Garden vs. Squirrels!
 */
import {
  THREE,
  addMountainRange,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D,
  applySunsetLook,
  shadowize,
  makePine,
  makeFluffyTree,
  makeStringLights,
  isCozy,
  makeChibi
} from './engine-3d.js?v=13';

// ============================================================================
// 4. MINH'S 3D WOOD CHOPPER (Timberman-Style 3D Lumberjack in Tahoe Sunset!)
// ============================================================================
export function runWoodChop3D(stage, ctx) {
  const DURATION = ctx.duration || 15;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Minh’s Woodworking & Tahoe',
    title: "Minh's 3D<br />Wood Chopper",
    subtitle: 'Chop the towering pine trunk for Minh’s next woodworking project! Tap LEFT or RIGHT to swing your 3D axe—stay on the opposite side of overhanging branches!',
    legendHtml: `
      <div><strong>🪓 LEFT / RIGHT</strong>Chop Fast &amp;<br />Send Logs Flying</div>
      <div><strong>🌲 DODGE</strong>Watch Out for<br />Low Branches!</div>
      <div><strong>🔥 COMBO</strong>Fast Streak =<br />Up to 3x Pts!</div>
    `,
    startBtnLabel: 'Grab the Axe →',
    statEmoji: '🪵',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wc-left" style="max-width:190px;">🪓 CHOP LEFT</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wc-right" style="max-width:190px;">CHOP RIGHT 🪓</button>
    `,
    bgHex: 0xf0be86,
    fogDensity: 0.01,
    baseFov: 54,
    minAspect: 1.06
  });

  const { scene, camera, renderer, root } = shell;
  // Tahoe forest clearing at golden hour: haze fades the pines into the sunset.
  const CAM_LOOK = new THREE.Vector3(0, 3.1, 0);
  camera.position.set(0, 3.2, 10.2);
  camera.lookAt(CAM_LOOK);

  applySunsetLook(scene, renderer, { fogDensity: 0.02, sunPos: [-9, 16, 14], shadowExtent: 9, skySunPos: [-18, 14, -150] });
  addMountainRange(scene, -120, 0x5b6f73, true);

  // Grass with a worn dirt patch around the chopping stump
  const clearing = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x4d8a4a, roughness: 0.95 })
  );
  clearing.rotation.x = -Math.PI / 2;
  clearing.receiveShadow = true;
  scene.add(clearing);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), new THREE.MeshStandardMaterial({ color: 0x9a7552, roughness: 1 }));
  dirt.rotation.x = -Math.PI / 2;
  dirt.position.y = 0.01;
  dirt.receiveShadow = true;
  scene.add(dirt);
  // Scattered wood chips
  const chipMat = new THREE.MeshStandardMaterial({ color: 0xe3b882, roughness: 0.8 });
  for (let i = 0; i < 26; i++) {
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.09), chipMat);
    const a = Math.random() * Math.PI * 2;
    const r = 1.1 + Math.random() * 1.9;
    chip.position.set(Math.cos(a) * r, 0.03, Math.sin(a) * r);
    chip.rotation.y = Math.random() * Math.PI;
    scene.add(chip);
  }
  // Split-log pile beside the clearing
  const logMat = new THREE.MeshStandardMaterial({ color: 0x7a4f2c, roughness: 0.85 });
  const logEndMat = new THREE.MeshStandardMaterial({ color: 0xe3b882, roughness: 0.7 });
  [[0, 0.22], [0.5, 0.22], [1.0, 0.22], [0.25, 0.62], [0.75, 0.62], [0.5, 1.0]].forEach(([dx, y]) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 10), [logMat, logEndMat, logEndMat]);
    log.rotation.x = Math.PI / 2;
    log.position.set(3.6 + dx, y, -1.4);
    scene.add(log);
  });

  // A whole forest of layered pines receding into the haze
  const pineColors = [0x1f5a35, 0x24633b, 0x1b4f30, 0x2b6b40];
  for (let i = 0; i < 70; i++) {
    const x = (Math.random() - 0.5) * 70;
    const z = -6 - Math.random() * 60;
    if (Math.abs(x) < 4.5 && z > -14) continue;
    const pine = makePine(3.5 + Math.random() * 4.5, pineColors[i % pineColors.length]);
    pine.position.set(x, 0, z);
    scene.add(pine);
  }
  [[-7.5, -3.5, 6], [7.8, -3, 6.5], [-10, -6, 7.5], [10.5, -6.5, 8]].forEach(([x, z, h]) => {
    const pine = makePine(h, 0x1f5a35);
    pine.position.set(x, 0, z);
    scene.add(pine);
  });

  // Base Stump
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.88 });
  const innerWoodMat = new THREE.MeshStandardMaterial({ color: 0xe3b882, roughness: 0.7 });
  const barkMatAlt = new THREE.MeshStandardMaterial({ color: 0x7a4c2b, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2b7a45, roughness: 0.8, flatShading: true });
  const leafMatDark = new THREE.MeshStandardMaterial({ color: 0x1f5a35, roughness: 0.85, flatShading: true });

  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.6, 12), barkMat);
  stump.position.y = 0.3;
  scene.add(stump);

  // Minh 3D Lumberjack Avatar with swinging 3D Axe!
  const lumber = new THREE.Group();
  const lBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.95, 10),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 }) // Flannel shirt!
  );
  lBody.position.y = 0.72;
  lumber.add(lBody);
  const lHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4c7a1 })
  );
  lHead.position.y = 1.45;
  lumber.add(lHead);
  const lBeanie = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f })
  );
  lBeanie.position.y = 1.49;
  lumber.add(lBeanie);

  const axePivot = new THREE.Group();
  axePivot.position.set(0.32, 0.95, 0.15);
  const axeHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8),
    new THREE.MeshStandardMaterial({ color: 0xd4a373 })
  );
  axeHandle.position.y = 0.45;
  axePivot.add(axeHandle);
  const axeBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.28, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
  );
  axeBlade.position.set(0.18, 0.92, 0);
  axePivot.add(axeBlade);
  lumber.add(axePivot);

  if (isCozy()) {
    // Storybook Minh holds the axe instead of the simple lumberjack figure
    [lBody, lHead, lBeanie].forEach((m) => lumber.remove(m));
    const chibiMinh = makeChibi({ who: 'minh' });
    chibiMinh.scale.setScalar(0.92);
    chibiMinh.rotation.y = 0.5;
    lumber.add(chibiMinh);
    axePivot.position.set(0.3, 0.72, 0.15);
  }
  lumber.position.set(-1.95, 0, 0.25);
  lumber.scale.set(1.45, 1.45, 1.45);
  scene.add(lumber);
  shadowize(scene);
  clearing.castShadow = false;
  dirt.castShadow = false;

  // Towering 3D Tree Trunk made of stacked segments with Left / Right / None branches
  const SEG_H = 1.05;
  const VISIBLE_SEGS = 9;
  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  const segments = [];
  const flyingLogs = [];
  const shadowizeLater = [];
  const particles = createParticlePool(scene);

  function makeSegmentMesh(branchSide, isAlt) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.85, SEG_H - 0.03, 12),
      [isAlt ? barkMat : barkMatAlt, innerWoodMat, innerWoodMat]
    );
    g.add(cyl);
    shadowizeLater.push(g);

    if (branchSide !== 0) {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.9, 8), barkMat);
      limb.rotation.z = Math.PI / 2;
      limb.position.set(branchSide * 1.45, 0.05, 0);
      g.add(limb);

      // Pine bough: little layered cones along the limb
      [[1.35, 0.55, 0.62, leafMatDark], [1.95, 0.5, 0.56, leafMat], [2.45, 0.38, 0.48, leafMat]].forEach(([dx, r, h, mat]) => {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
        tuft.position.set(branchSide * dx, 0.32, 0);
        g.add(tuft);
        const tuft2 = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.8, 7), mat);
        tuft2.position.set(branchSide * dx, 0.62, 0);
        g.add(tuft2);
      });
    }
    return g;
  }

  let segCounter = 0;
  function pickNextBranch(prevSide) {
    // Never put opposite branches back-to-back without a clear gap -> always 100% fair!
    if (prevSide !== 0) return Math.random() < 0.35 ? prevSide : 0;
    const r = Math.random();
    return r < 0.38 ? -1 : r < 0.76 ? 1 : 0;
  }

  function pushSegment(forcedSide) {
    const prev = segments.length > 0 ? segments[segments.length - 1].branch : 0;
    const branch = forcedSide !== undefined ? forcedSide : pickNextBranch(prev);
    const mesh = makeSegmentMesh(branch, segCounter % 2 === 0);
    segCounter++;
    const idx = segments.length;
    mesh.position.y = 0.6 + idx * SEG_H + SEG_H / 2;
    shadowize(mesh, true, true);
    treeGroup.add(mesh);
    segments.push({ branch, mesh });
  }

  // Start with 2 safe branch-free base logs so player starts cleanly
  pushSegment(0);
  pushSegment(0);
  while (segments.length < VISIBLE_SEGS) pushSegment();

  let phase = 'ready';
  let side = -1; // -1 = left, 1 = right
  let swingAnim = 0;
  let stunTimer = 0;
  let shake = 0;
  let score = 0;
  let chops = 0;
  let combo = 0;
  let treeDropOffset = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function chop(chosenSide) {
    if (phase !== 'playing' || stunTimer > 0) return;

    side = chosenSide;
    lumber.position.x = side * 1.95;
    lumber.scale.x = side === -1 ? 1.45 : -1.45;
    swingAnim = 1;

    // Check if current bottom segment has a branch right over the player!
    if (segments[0].branch === side) {
      triggerBonk();
      return;
    }

    // Launch cut bottom segment flying to the opposite side!
    const cut = segments.shift();
    treeGroup.remove(cut.mesh);
    cut.mesh.position.y = 0.6 + SEG_H / 2;
    scene.add(cut.mesh);
    flyingLogs.push({
      mesh: cut.mesh,
      vx: -side * (11 + Math.random() * 4),
      vy: 4.5 + Math.random() * 2,
      vr: -side * 9,
      life: 0.7
    });

    // Shift remaining tree down smoothly & spawn new top segment
    treeDropOffset = SEG_H;
    pushSegment();

    // Check if the NEW bottom segment dropped a branch onto our head!
    if (segments[0].branch === side) {
      triggerBonk();
      return;
    }

    chops++;
    combo++;
    const mult = combo >= 16 ? 3 : combo >= 8 ? 2 : 1;
    const pts = 25 * mult;
    score += pts;

    particles.burst(new THREE.Vector3(side * 0.75, 1.1, 0.3), mult >= 2 ? 0xf5d27a : 0xe3b882, mult >= 2 ? 12 : 7);
    if (combo > 0 && combo % 8 === 0) {
      shell.showBanner(`LUMBERJACK ${mult}x FEVER! 🔥`);
      ctx.sfx.correct();
    } else {
      ctx.sfx.tap();
    }
  }

  function triggerBonk() {
    combo = 0;
    stunTimer = 0.48;
    shake = 0.32;
    score = Math.max(0, score - 50);
    shell.showBanner('BRANCH BONK! -50 🌲', true);
    ctx.sfx.hit();
    particles.burst(new THREE.Vector3(side * 1.8, 1.7, 0.2), 0x1a6b3c, 14);
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('CHOP FAST · DODGE BRANCHES!');
  });

  root.querySelector('#wc-left').addEventListener('pointerdown', (e) => { e.preventDefault(); chop(-1); });
  root.querySelector('#wc-right').addEventListener('pointerdown', (e) => { e.preventDefault(); chop(1); });

  // Also allow tapping left/right half of the 3D screen directly!
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    chop(e.clientX < window.innerWidth / 2 ? -1 : 1);
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); chop(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); chop(1); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Smoothly settle stacked tree segments
    treeDropOffset *= Math.pow(0.001, dt);
    segments.forEach((seg, idx) => {
      seg.mesh.position.y = 0.6 + idx * SEG_H + SEG_H / 2 + treeDropOffset;
    });

    // Axe chop swing animation
    if (swingAnim > 0) {
      swingAnim = Math.max(0, swingAnim - dt * 8.5);
      axePivot.rotation.z = -Math.sin(swingAnim * Math.PI) * 1.45;
    } else {
      axePivot.rotation.z = Math.sin(t * 3) * 0.08;
    }

    if (stunTimer > 0) {
      stunTimer = Math.max(0, stunTimer - dt);
      lumber.visible = Math.floor(stunTimer * 22) % 2 === 0;
    } else {
      lumber.visible = true;
    }

    // Update flying chopped log slices
    for (let i = flyingLogs.length - 1; i >= 0; i--) {
      const fl = flyingLogs[i];
      fl.life -= dt;
      fl.mesh.position.x += fl.vx * dt;
      fl.mesh.position.y += fl.vy * dt;
      fl.vy -= 22 * dt;
      fl.mesh.rotation.z += fl.vr * dt;
      if (fl.life <= 0) {
        scene.remove(fl.mesh);
        flyingLogs.splice(i, 1);
      }
    }

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, `${chops} logs`, left);
      if (left <= 0) {
        phase = 'finished';
        lumber.visible = true;
        shell.complete(score, `Lumberjack legend! You chopped ${chops} pine logs for Minh’s workshop!`);
      }
    }

    if (shake > 0) {
      shake -= dt;
      camera.position.x = (Math.random() - 0.5) * 0.34;
    } else {
      camera.position.x = Math.sin(t * 0.5) * 0.2;
    }
    camera.lookAt(CAM_LOOK);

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
// 5. THY'S 3D BACKYARD GARDEN VS. SQUIRRELS (Raised Beds + Sneaky Squirrels!)
// ============================================================================
export function runGardenBloom3D(stage, ctx) {
  const DURATION = ctx.duration || 20;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Thy’s Backyard Garden',
    title: "Thy's Backyard<br />Garden vs. Squirrels",
    subtitle: 'Thy’s seedlings grow into sunflowers, tomatoes, carrots & lettuce—tap sneaky squirrels before they dig up the garden!',
    legendHtml: `
      <div><strong>🌱 GROW</strong>Ripe plants<br />harvest (+100)</div>
      <div><strong>🐿️ SHOO!</strong>Tap squirrels<br />(+25)</div>
      <div><strong>🕳️ DUG UP</strong>Lost plant<br />(-50)</div>
    `,
    startBtnLabel: 'Defend the Garden →',
    statEmoji: '🧺',
    duration: DURATION,
    controlsHtml: '',
    bgHex: 0xf2be85,
    fogDensity: 0.0085,
    baseFov: 52,
    minAspect: 1.05
  });

  const { scene, camera, renderer } = shell;
  // Thy's backyard at golden hour: picket fence, fluffy trees, string lights.
  const CAM_LOOK = new THREE.Vector3(0, 0.2, -1.4);
  camera.position.set(0, 7.4, 9.4);
  camera.lookAt(CAM_LOOK);

  applySunsetLook(scene, renderer, { fogDensity: 0.016, sunPos: [-8, 16, 12], shadowExtent: 11, skySunPos: [8, 16, -150] });

  // Soft green lawn with a lighter mown stripe pattern
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({ color: 0x4e8f4b, roughness: 0.95 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.02;
  lawn.receiveShadow = true;
  scene.add(lawn);
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x5a9c55, roughness: 0.95 });
  for (let x = -7; x <= 7; x += 2.8) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 14), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(x, -0.01, 0.5);
    stripe.receiveShadow = true;
    scene.add(stripe);
  }

  // White picket fence around the back and sides
  const picketMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.6 });
  const backZ = -5.8;
  for (let x = -7.6; x <= 7.6; x += 0.42) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.3, 0.07), picketMat);
    picket.position.set(x, 0.65, backZ);
    scene.add(picket);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 4), picketMat);
    tip.rotation.y = Math.PI / 4;
    tip.position.set(x, 1.41, backZ);
    scene.add(tip);
  }
  [0.4, 1.0].forEach((y) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.1, 0.05), picketMat);
    rail.position.set(0, y, backZ - 0.06);
    scene.add(rail);
  });
  [-7.8, 7.8].forEach((fx) => {
    for (let z = backZ; z <= 5; z += 0.42) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.3, 0.26), picketMat);
      picket.position.set(fx, 0.65, z);
      scene.add(picket);
    }
  });

  // Minh & Thy's cream house with a forest-green roof, further back
  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(7, 3.4, 4), new THREE.MeshStandardMaterial({ color: 0xfcf3e6, roughness: 0.8 }));
  houseBody.position.set(-4.5, 1.7, -16);
  scene.add(houseBody);
  const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.7 }));
  houseRoof.rotation.y = Math.PI / 4;
  houseRoof.position.set(-4.5, 4.5, -16);
  scene.add(houseRoof);
  const windowMat = new THREE.MeshStandardMaterial({ color: 0xffd88a, emissive: 0xffb84d, emissiveIntensity: 0.8 });
  [-6, -3].forEach((x) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), windowMat);
    w.position.set(x, 2.0, -13.98);
    scene.add(w);
  });

  // Fluffy trees peeking over the fence
  [[-6.2, -8, 1.5, 0x2f7a43], [4.5, -9.5, 1.8, 0x3a8a4c], [8.5, -7, 1.3, 0x2b6e3e], [-11, -9, 1.6, 0x34804a], [12, -10, 1.5, 0x2f7a43], [1.5, -14, 2.0, 0x2b6e3e]].forEach(([x, z, sz, col]) => {
    const tree = makeFluffyTree(sz, col);
    tree.position.set(x, 0, z);
    scene.add(tree);
  });

  // String lights along the back fence posts
  [-7.6, 0, 7.6].forEach((x) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c3c24 }));
    pole.position.set(x, 1.7, backZ + 0.2);
    scene.add(pole);
  });
  scene.add(makeStringLights([-7.6, 3.3, backZ + 0.2], [0, 3.3, backZ + 0.2], 14, 0.55));
  scene.add(makeStringLights([0, 3.3, backZ + 0.2], [7.6, 3.3, backZ + 0.2], 14, 0.55));

  // 3x3 raised cedar beds, each with a growing plant
  const beds = [];
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0xb07040, roughness: 0.7 });
  const cedarRimMat = new THREE.MeshStandardMaterial({ color: 0xc98a52, roughness: 0.65 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 1 });
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0f, roughness: 1 });

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = (c - 1) * 2.45;
      const z = (r - 1) * 2.45;
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.56, 1.9), cedarMat);
      frame.position.y = 0.28;
      g.add(frame);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 2.0), cedarRimMat);
      rim.position.y = 0.58;
      g.add(rim);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 1.68), soilMat);
      soil.position.y = 0.6;
      g.add(soil);
      // Dug-up hole (shown after a squirrel wrecks the plant)
      const hole = new THREE.Group();
      const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.05, 14), holeMat);
      pit.position.y = 0.67;
      hole.add(pit);
      for (let i = 0; i < 6; i++) {
        const clump = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), soilMat);
        const a = (i / 6) * Math.PI * 2;
        clump.position.set(Math.cos(a) * 0.55, 0.72, Math.sin(a) * 0.55);
        hole.add(clump);
      }
      hole.visible = false;
      g.add(hole);
      shadowize(g);
      scene.add(g);
      beds.push({ group: g, x, z, plant: null, hole, emptyTimer: 0, targetedBy: null });
    }
  }

  // ---------------------------------------------------------------- plants
  const PLANT_TYPES = [
    { kind: 'sunflower', label: '🌻', pts: 100 },
    { kind: 'tomato', label: '🍅', pts: 100 },
    { kind: 'carrot', label: '🥕', pts: 100 },
    { kind: 'pinkflower', label: '🌸', pts: 100 },
    { kind: 'lettuce', label: '🥬', pts: 100 }
  ];
  const leafGreen = new THREE.MeshStandardMaterial({ color: 0x3f9a46, roughness: 0.7, flatShading: true });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x2c7a37, roughness: 0.75, flatShading: true });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.7 });

  function leafPair(y, size) {
    const g = new THREE.Group();
    [-1, 1].forEach((s) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16 * size, 8, 6), leafGreen);
      leaf.scale.set(1.6, 0.35, 0.8);
      leaf.position.set(s * 0.2 * size, y, 0);
      leaf.rotation.z = s * 0.4;
      g.add(leaf);
    });
    return g;
  }

  // Each plant: `body` grows from seedling to full size; `crop` (flower/fruit) appears near the end.
  function buildPlant(type) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    const crop = new THREE.Group();
    root.add(body);
    root.add(crop);
    if (type.kind === 'sunflower' || type.kind === 'pinkflower') {
      const tall = type.kind === 'sunflower' ? 1.25 : 0.9;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, tall, 8), stemMat);
      stem.position.y = tall / 2;
      body.add(stem);
      body.add(leafPair(tall * 0.35, 1.3));
      body.add(leafPair(tall * 0.65, 1.0));
      const headY = tall + 0.05;
      const center = new THREE.Mesh(
        new THREE.CylinderGeometry(type.kind === 'sunflower' ? 0.2 : 0.1, type.kind === 'sunflower' ? 0.2 : 0.1, 0.08, 16),
        new THREE.MeshStandardMaterial({ color: type.kind === 'sunflower' ? 0x5c3614 : 0xfde047 })
      );
      center.rotation.x = Math.PI / 2 - 0.5;
      center.position.y = headY;
      crop.add(center);
      const petalMat = new THREE.MeshStandardMaterial({ color: type.kind === 'sunflower' ? 0xfacc15 : 0xf472b6, roughness: 0.6 });
      const petals = type.kind === 'sunflower' ? 12 : 7;
      const pr = type.kind === 'sunflower' ? 0.34 : 0.22;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(type.kind === 'sunflower' ? 0.12 : 0.11, 8, 6), petalMat);
        p.scale.set(1.5, 0.6, 0.35);
        const local = new THREE.Vector3(Math.cos(a) * pr, Math.sin(a) * pr, 0);
        local.applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.5);
        p.position.set(local.x, headY + local.y, local.z + 0.02);
        p.rotation.z = a;
        p.rotation.x = -0.5;
        crop.add(p);
      }
    } else if (type.kind === 'tomato') {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6), new THREE.MeshStandardMaterial({ color: 0xc8a06a }));
      stake.position.set(0.15, 0.65, -0.1);
      body.add(stake);
      [[0, 0.45, 0, 0.32], [-0.18, 0.75, 0.05, 0.26], [0.16, 0.9, -0.04, 0.24], [0, 1.05, 0.02, 0.2]].forEach(([x, y, z, r]) => {
        const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), leafDark);
        bush.position.set(x, y, z);
        body.add(bush);
      });
      const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
      [[-0.26, 0.6, 0.2], [0.24, 0.78, 0.18], [0.02, 0.95, 0.24], [-0.12, 0.42, 0.26]].forEach(([x, y, z]) => {
        const t = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), tomatoMat);
        t.position.set(x, y, z);
        crop.add(t);
      });
    } else if (type.kind === 'carrot') {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.75, 5), leafGreen);
        frond.position.set(Math.cos(a) * 0.08, 0.42, Math.sin(a) * 0.08);
        frond.rotation.z = -Math.cos(a) * 0.45;
        frond.rotation.x = Math.sin(a) * 0.45;
        body.add(frond);
      }
      const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 10), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }));
      carrot.rotation.x = Math.PI;
      carrot.position.y = 0.12;
      crop.add(carrot);
    } else {
      // Lettuce: layered leafy head
      [[0, 0.22, 0.34], [0, 0.32, 0.27], [0, 0.42, 0.2]].forEach(([x, y, r], i) => {
        const head = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), i === 0 ? leafDark : leafGreen);
        head.scale.y = 0.7;
        head.position.set(x, y, 0);
        body.add(head);
      });
      const shine = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.6 }));
      shine.position.y = 0.52;
      crop.add(shine);
    }
    shadowize(root, true, false);
    root.position.y = 0.66;
    return { root, body, crop };
  }

  function plantSeedling(b, headStart = 0) {
    const type = PLANT_TYPES[Math.floor(Math.random() * PLANT_TYPES.length)];
    const p = buildPlant(type);
    b.group.add(p.root);
    b.plant = {
      type,
      ...p,
      growth: headStart,
      growTime: 8 + Math.random() * 3,
      ripeTimer: 0,
      digProgress: 0
    };
    b.hole.visible = false;
    applyGrowth(b.plant);
  }

  function applyGrowth(pl) {
    const g = Math.min(1, pl.growth);
    const bodyScale = 0.22 + 0.78 * Math.min(1, g / 0.85);
    pl.body.scale.setScalar(bodyScale);
    const cropT = THREE.MathUtils.clamp((g - 0.7) / 0.3, 0, 1);
    pl.crop.visible = cropT > 0;
    pl.crop.scale.setScalar(Math.max(0.01, cropT) * bodyScale);
  }

  // Small, quiet "+100" text that floats up a little and fades (no label pill)
  const popups = [];
  function popup(text, pos, color = '#fff8e2') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const g2 = c.getContext('2d');
    g2.font = 'bold 54px Georgia, serif';
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    g2.lineWidth = 8;
    g2.strokeStyle = 'rgba(10, 40, 20, 0.55)';
    g2.strokeText(text, 128, 50);
    g2.fillStyle = color;
    g2.fillText(text, 128, 50);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sprite.scale.set(1.15, 0.43, 1);
    sprite.position.copy(pos);
    scene.add(sprite);
    popups.push({ sprite, life: 1 });
  }

  // Gentle bump on the score in the top bar instead of loud effects in the scene
  const scoreEl = shell.root.querySelector('#fs3d-score');
  function bumpScore(bad = false) {
    if (!scoreEl) return;
    scoreEl.classList.remove('is-bump', 'is-drop');
    void scoreEl.offsetWidth; // restart the animation
    scoreEl.classList.add(bad ? 'is-drop' : 'is-bump');
  }

  // ------------------------------------------------------------- squirrels
  function makeSquirrelMesh() {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0x9a5b2c, roughness: 0.75 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6c8a2, roughness: 0.8 });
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
    [-0.08, 0.08].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 6), furMat);
      ear.position.set(ex, 0.83, 0.26);
      g.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), eyeMat);
      eye.position.set(ex, 0.66, 0.49);
      g.add(eye);
    });
    const tail1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), furMat);
    tail1.scale.set(0.7, 1.3, 0.8);
    tail1.position.set(0, 0.62, -0.38);
    tail1.rotation.x = 0.4;
    g.add(tail1);
    const tail2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), furMat);
    tail2.scale.set(0.7, 1.2, 0.85);
    tail2.position.set(0, 0.98, -0.3);
    tail2.rotation.x = -0.35;
    g.add(tail2);
    shadowize(g, true, false);
    // Big invisible hit area so squirrels are easy to tap on a phone
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.5;
    g.add(hit);
    g.scale.setScalar(1.25);
    return { group: g, hit };
  }

  const squirrels = [];
  function addArmor(group) {
    // Shiny helmet with a red plume, a breastplate and a little round shield.
    // It takes 3 taps: the shield flies off, then the armour, then the squirrel runs.
    const steel = new THREE.MeshStandardMaterial({ color: 0xd9e1ea, metalness: 0.35, roughness: 0.3, emissive: 0x2a3440, emissiveIntensity: 0.4 });
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), steel);
    helmet.position.set(0, 0.66, 0.3);
    group.add(helmet);
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    plume.position.set(0, 0.95, 0.27);
    group.add(plume);
    const plate = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), steel);
    plate.scale.set(0.95, 0.85, 1.3);
    plate.position.set(0, 0.38, 0);
    group.add(plate);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.6, roughness: 0.3 }));
    shield.rotation.z = Math.PI / 2;
    shield.position.set(0.32, 0.42, 0.1);
    group.add(shield);
    // a boss and a rim so the shield reads clearly
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), steel);
    boss.position.set(0, 0.03, 0);
    shield.add(boss);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 6, 20), new THREE.MeshStandardMaterial({ color: 0xb8862b, metalness: 0.6, roughness: 0.35 }));
    rim.rotation.x = Math.PI / 2;
    shield.add(rim);
    shadowize(group, true, false);
    return { shield: [shield], armor: [helmet, plume, plate] };
  }

  // Pieces of armour that get knocked off fly away, bounce and shrink away
  const debris = [];
  function knockOff(pieces, from) {
    pieces.forEach((m) => {
      if (!m.parent) return;
      scene.attach(m); // keep where it is in the world
      const out = m.position.clone().sub(from).setY(0);
      if (out.lengthSq() < 0.001) out.set(Math.random() - 0.5, 0, Math.random() - 0.5);
      out.normalize().multiplyScalar(2.2 + Math.random() * 1.6);
      debris.push({
        m,
        vel: new THREE.Vector3(out.x, 4.2 + Math.random() * 1.8, out.z),
        spin: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 14),
        life: 1.6,
        bounced: false,
        base: m.scale.clone()
      });
    });
  }
  function updateDebris(dt) {
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.life -= dt;
      d.vel.y -= 13 * dt;
      d.m.position.addScaledVector(d.vel, dt);
      d.m.rotation.x += d.spin.x * dt;
      d.m.rotation.y += d.spin.y * dt;
      d.m.rotation.z += d.spin.z * dt;
      if (d.m.position.y < 0.08 && d.vel.y < 0) {
        d.m.position.y = 0.08;
        d.vel.multiplyScalar(d.bounced ? 0.2 : 0.45);
        d.vel.y = d.bounced ? 0 : -d.vel.y * 0.8;
        d.spin.multiplyScalar(0.5);
        d.bounced = true;
      }
      if (d.life < 0.5) d.m.scale.copy(d.base).multiplyScalar(Math.max(0.001, d.life / 0.5));
      if (d.life <= 0) {
        scene.remove(d.m);
        debris.splice(i, 1);
      }
    }
  }

  function spawnSquirrel(forcedBed = null, armored = false) {
    let bed = forcedBed;
    if (!bed) {
      // Squirrels go for plants that are still growing (not about to be harvested)
      let candidates = beds.filter((b) => b.plant && !b.targetedBy && b.plant.growth < 0.7);
      if (!candidates.length) candidates = beds.filter((b) => b.plant && !b.targetedBy);
      if (!candidates.length) return;
      bed = candidates[Math.floor(Math.random() * candidates.length)];
    }
    if (bed.targetedBy && bed.targetedBy !== null) {
      // A normal squirrel already there runs off when the armored one shows up
      const prev = bed.targetedBy;
      prev.state = 'fleeing';
      prev.fleeDir.copy(prev.group.position).setY(0).normalize();
    }
    const { group, hit } = makeSquirrelMesh();
    const gear = armored ? addArmor(group) : null;
    const fromSide = Math.random();
    const start =
      fromSide < 0.35
        ? new THREE.Vector3(-8.6, 0, bed.z + (Math.random() - 0.5) * 3)
        : fromSide < 0.7
        ? new THREE.Vector3(8.6, 0, bed.z + (Math.random() - 0.5) * 3)
        : new THREE.Vector3(bed.x + (Math.random() - 0.5) * 4, 0, -6.6);
    if (armored) start.multiplyScalar(0.85);
    group.position.copy(start);
    scene.add(group);
    const sq = { group, hit, bed, armored, gear, hp: armored ? 3 : 1, stun: 0, squash: 0, knock: null, state: 'running', dig: 0, fleeDir: new THREE.Vector3(), hopT: Math.random() * 6 };
    hit.userData.squirrel = sq;
    bed.targetedBy = sq;
    squirrels.push(sq);
    ctx.sfx.tap();
  }

  function removeSquirrel(sq) {
    scene.remove(sq.group);
    const i = squirrels.indexOf(sq);
    if (i >= 0) squirrels.splice(i, 1);
  }

  function shoo(sq) {
    if (phase !== 'playing' || sq.state === 'fleeing') return;
    if (sq.armored && sq.hp > 1) {
      // CLANG! First tap knocks the shield off, the second the helmet and breastplate
      sq.hp--;
      const at = sq.group.position.clone().add(new THREE.Vector3(0, 0.7, 0));
      knockOff(sq.hp === 2 ? sq.gear.shield : sq.gear.armor, sq.group.position);
      particles.burst(at, 0xf8fafc, 7);
      particles.burst(at, 0xfacc15, 4);
      popup(sq.hp === 2 ? 'CLANG!' : 'CLANK!', sq.group.position.clone().add(new THREE.Vector3(0, 1.7, 0)), '#e2e8f0');
      sq.clang = 0.3; // wobble
      sq.squash = 0.22; // squash and pop back
      sq.stun = 0.55; // dazed for a moment: stops running / digging
      // knocked back a little, away from the bed
      const back = sq.group.position.clone().sub(new THREE.Vector3(sq.bed.x, 0, sq.bed.z)).setY(0);
      if (back.lengthSq() < 0.01) back.set(Math.random() - 0.5, 0, 1);
      sq.knock = back.normalize().multiplyScalar(2.6);
      score += 10;
      bumpScore();
      ctx.sfx.hit();
      return;
    }
    if (sq.bed.targetedBy === sq) sq.bed.targetedBy = null;
    if (sq.bed.plant) sq.bed.plant.digProgress = 0;
    sq.state = 'fleeing';
    const away = sq.group.position.clone().setY(0);
    if (away.lengthSq() < 0.01) away.set(1, 0, 0);
    sq.fleeDir.copy(away.normalize());
    shooed++;
    if (sq.armored) beaten++;
    const pts = sq.armored ? 40 : 25;
    score += pts;
    popup(`+${pts}`, sq.group.position.clone().add(new THREE.Vector3(0, 1.6, 0)));
    particles.burst(sq.group.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xd4a373, 5);
    bumpScore();
    ctx.sfx.perfect();
  }

  // ---------------------------------------------------------------- input
  const particles = createParticlePool(scene);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let phase = 'ready';
  let score = 0;
  let harvested = 0;
  let shooed = 0;
  let lost = 0;
  let beaten = 0; // armoured squirrels chased off
  let playTime = 0;
  let wrecked = 0; // beds the armoured squirrels destroyed
  let squirrelAcc = 0;
  let siege = false;
  const siegeQueue = [];
  const SIEGE_AT = 8; // seconds left when the armored squirrels invade
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const targets = squirrels.filter((s) => s.state !== 'fleeing').map((s) => s.hit);
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length) shoo(hits[0].object.userData.squirrel);
  });

  const onKey = (e) => {
    if (phase !== 'playing') return;
    const num = Number(e.key);
    if (num >= 1 && num <= 9) {
      const sq = squirrels.find((s) => s.bed === beds[num - 1] && s.state !== 'fleeing');
      if (sq) shoo(sq);
    }
  };
  window.addEventListener('keydown', onKey);

  // Every bed starts with a seedling at a slightly different stage
  beds.forEach((b, i) => plantSeedling(b, 0.12 + ((i * 37) % 9) / 9 * 0.45));

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    playTime = 0;
    squirrelAcc = 0;
    shell.showBanner('PROTECT THE GARDEN! 🐿️');
  });

  const clock = new THREE.Clock();
  const tmpV = new THREE.Vector3();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (phase === 'playing') {
      // game time follows the animation, so squirrels and the clock stay in step on slow phones
      playTime += dt;
      const elapsed = playTime;
      const left = Math.max(0, DURATION - elapsed);

      // The ending: armored squirrels invade; each one takes 3 taps
      if (!siege && left <= SIEGE_AT) {
        siege = true;
        shell.showBanner('🛡️ ARMORED SQUIRRELS — TAP 3×! 🛡️', true);
        ctx.sfx.wrong();
        const order = beds.slice().sort(() => Math.random() - 0.5);
        order.forEach((b, i) => siegeQueue.push({ bed: b, at: elapsed + 0.3 + i * 0.42 }));
      }
      while (siegeQueue.length && siegeQueue[0].at <= elapsed) {
        const job = siegeQueue.shift();
        spawnSquirrel(job.bed, true);
      }

      // Plants grow; ripe plants harvest themselves and a new seedling goes in
      beds.forEach((b) => {
        if (siege) return; // nothing grows during the invasion
        if (b.plant) {
          const pl = b.plant;
          const beingDug = b.targetedBy && b.targetedBy.state === 'digging';
          if (!beingDug && pl.growth < 1) pl.growth += dt / pl.growTime;
          applyGrowth(pl);
          pl.root.rotation.z = Math.sin(t * 2 + b.x) * 0.04;
          if (pl.growth >= 1) {
            pl.ripeTimer += dt;
            pl.root.scale.setScalar(1 + Math.sin(pl.ripeTimer * 7) * 0.04);
            if (pl.ripeTimer > 0.45) {
              harvested++;
              score += pl.type.pts;
              popup(`+${pl.type.pts}`, new THREE.Vector3(b.x, 1.9, b.z));
              particles.burst(new THREE.Vector3(b.x, 1.3, b.z), 0xfde68a, 5);
              bumpScore();
              ctx.sfx.correct();
              b.group.remove(pl.root);
              b.plant = null;
              if (b.targetedBy) {
                b.targetedBy.state = 'fleeing';
                b.targetedBy.fleeDir.copy(b.targetedBy.group.position).setY(0).normalize();
                b.targetedBy = null;
              }
              plantSeedling(b, 0);
            }
          }
        } else if (b.emptyTimer > 0) {
          b.emptyTimer -= dt;
          if (b.emptyTimer <= 0) plantSeedling(b, 0);
        }
      });

      // More squirrels as time goes on
      // Slow start (one squirrel every ~3s), building to about one a second
      const interval = THREE.MathUtils.lerp(3.0, 1.0, Math.min(1, elapsed / DURATION));
      squirrelAcc += dt;
      const active = squirrels.filter((s) => s.state !== 'fleeing').length;
      if (!siege && squirrelAcc >= interval && active < 4 && left > 1.2) {
        squirrelAcc = 0;
        spawnSquirrel();
      }

      shell.setHud(score, `${harvested}`, left);
      if (left <= 0) {
        phase = 'finished';
        const endTitle = shell.root.querySelector('#fs3d-end-title');
        const saved = wrecked <= 3;
        if (endTitle) endTitle.textContent = saved ? 'Garden Saved! 🌱' : 'The Squirrels Win! 🐿️';
        shell.complete(
          score,
          saved
            ? `You fought off the armored squirrels! 🛡️ ${beaten} knocked out of their armor, ${harvested} plant${harvested === 1 ? "" : "s"} harvested.`
            : `The armored squirrels wrecked ${wrecked} beds! 🐿️🛡️ You knocked ${beaten} out of their armor and harvested ${harvested} plant${harvested === 1 ? "" : "s"}.`
        );
      }
    }

    // Squirrel behaviour: run to a bed, dig, or flee
    for (let i = squirrels.length - 1; i >= 0; i--) {
      const sq = squirrels[i];
      const g = sq.group;
      sq.hopT += dt * 14;
      if (sq.clang > 0) {
        sq.clang -= dt;
        g.rotation.z = Math.sin(sq.clang * 60) * 0.25;
      } else {
        g.rotation.z = 0;
      }
      // squash on impact, then spring back
      if (sq.squash > 0) {
        sq.squash -= dt;
        const k = Math.max(0, sq.squash / 0.22);
        g.scale.set(1.25 * (1 + 0.22 * k), 1.25 * (1 - 0.3 * k), 1.25 * (1 + 0.22 * k));
      } else if (g.scale.y !== 1.25) {
        g.scale.setScalar(1.25);
      }
      if (sq.knock) {
        g.position.addScaledVector(sq.knock, dt);
        sq.knock.multiplyScalar(Math.max(0, 1 - dt * 7));
        if (sq.knock.lengthSq() < 0.01) sq.knock = null;
      }
      if (sq.stun > 0 && sq.state !== 'fleeing') {
        // dazed: little hops in place, no running or digging
        sq.stun -= dt;
        const nearBed = Math.max(Math.abs(g.position.x - sq.bed.x), Math.abs(g.position.z - sq.bed.z)) < 1.1;
        g.position.y = (nearBed ? 0.62 : 0) + Math.abs(Math.sin(sq.stun * 18)) * 0.18;
        if (sq.state === 'digging') sq.state = 'running'; // has to come back to the bed
        continue;
      }
      if (sq.state === 'running') {
        tmpV.set(sq.bed.x, 0, sq.bed.z).sub(g.position).setY(0);
        const dist = tmpV.length();
        const speed = sq.armored ? 4.2 : 3.0;
        if (dist < 0.55) {
          sq.state = 'digging';
        } else {
          tmpV.normalize();
          g.position.addScaledVector(tmpV, Math.min(dist, speed * dt));
          g.rotation.y = Math.atan2(tmpV.x, tmpV.z);
        }
        // Hop over the bed frame as it arrives
        const nearBed = Math.max(Math.abs(g.position.x - sq.bed.x), Math.abs(g.position.z - sq.bed.z)) < 1.1;
        g.position.y = (nearBed ? 0.62 : 0) + Math.abs(Math.sin(sq.hopT)) * 0.25;
      } else if (sq.state === 'digging') {
        g.position.y = 0.62 + Math.abs(Math.sin(t * 22)) * 0.08;
        g.rotation.y += Math.sin(t * 16) * 0.05;
        if (Math.random() < 0.3) particles.burst(new THREE.Vector3(sq.bed.x, 0.8, sq.bed.z), 0x5c3c24, 2);
        sq.dig += dt;
        if (sq.bed.plant) sq.bed.plant.root.rotation.x = Math.sin(t * 30) * 0.15;
        if (sq.armored && sq.dig >= 2.4) {
          // Wrecks the bed and stays to celebrate
          const b = sq.bed;
          wrecked++;
          score = Math.max(0, score - 50);
          bumpScore(true);
          if (b.plant) {
            b.group.remove(b.plant.root);
            b.plant = null;
          }
          b.hole.visible = true;
          b.emptyTimer = 0;
          particles.burst(new THREE.Vector3(b.x, 0.9, b.z), 0x5c3c24, 8);
          ctx.sfx.hit();
          sq.state = 'victory';
        } else if (!sq.armored && sq.dig >= 1.7) {
          // The squirrel wrecked this bed
          const b = sq.bed;
          if (b.plant) {
            b.group.remove(b.plant.root);
            b.plant = null;
          }
          b.hole.visible = true;
          b.emptyTimer = 1.6;
          b.targetedBy = null;
          lost++;
          score = Math.max(0, score - 50);
          popup('−50', new THREE.Vector3(b.x, 1.7, b.z), '#fca5a5');
          bumpScore(true);
          ctx.sfx.hit();
          sq.state = 'fleeing';
          sq.fleeDir.copy(g.position).setY(0).normalize();
        }
      } else if (sq.state === 'victory') {
        // Little victory hops on top of the wrecked bed
        g.position.y = 0.62 + Math.abs(Math.sin(sq.hopT * 0.7)) * 0.45;
        g.rotation.y += dt * 3;
      } else {
        g.position.addScaledVector(sq.fleeDir, 9 * dt);
        g.rotation.y = Math.atan2(sq.fleeDir.x, sq.fleeDir.z);
        g.position.y = Math.abs(Math.sin(sq.hopT * 1.4)) * 0.4;
        if (Math.abs(g.position.x) > 11 || Math.abs(g.position.z) > 10) removeSquirrel(sq);
      }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life -= dt * 1.25;
      p.sprite.position.y += dt * 0.6;
      p.sprite.material.opacity = Math.max(0, Math.min(1, p.life * 2));
      if (p.life <= 0) {
        scene.remove(p.sprite);
        popups.splice(i, 1);
      }
    }

    // Closer framing on tall phone screens so the beds fill the view
    const portrait = camera.aspect < 1;
    camera.position.y += ((portrait ? 8.6 : 7.4) - camera.position.y) * 0.2;
    camera.position.z += ((portrait ? 8.4 : 9.4) - camera.position.z) * 0.2;
    CAM_LOOK.z += ((portrait ? -0.4 : -1.4) - CAM_LOOK.z) * 0.2;
    camera.position.x = Math.sin(t * 0.45) * 0.45;
    camera.lookAt(CAM_LOOK);

    updateDebris(dt);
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
  runWoodChop3D,
  runWoodBox3D: runWoodChop3D,
  runGardenBloom3D
});
