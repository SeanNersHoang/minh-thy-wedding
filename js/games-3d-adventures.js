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
  makeStringLights
} from './engine-3d.js?v=3';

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
    subtitle: 'Tap flower buds in Thy’s raised cedar beds to bloom sunflowers & tomatoes—and TAP sneaky 3D squirrels fast before they dig up the garden!',
    legendHtml: `
      <div><strong>🌱 TAP BUD</strong>Bloom Flowers<br />&amp; Veggies (+90)</div>
      <div><strong>🐿️ SHOO!</strong>Tap Squirrels<br />Fast! (+100)</div>
      <div><strong>🌵 AVOID</strong>Don’t Tap<br />Weeds (-60)</div>
    `,
    startBtnLabel: 'Defend the Garden →',
    statEmoji: '🌻',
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

  // 3x3 Raised Cedar Garden Beds!
  const beds = [];
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0xb07040, roughness: 0.7 });
  const cedarRimMat = new THREE.MeshStandardMaterial({ color: 0xc98a52, roughness: 0.65 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 1 });
  const hitTargets = [];

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const x = (c - 1) * 2.45;
      const z = (r - 1) * 2.45;
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.56, 1.9), cedarMat);
      frame.position.y = 0.28;
      frame.userData.bedIndex = idx;
      g.add(frame);
      hitTargets.push(frame);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 2.0), cedarRimMat);
      rim.position.y = 0.58;
      rim.userData.bedIndex = idx;
      g.add(rim);
      hitTargets.push(rim);

      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 1.68), soilMat);
      soil.position.y = 0.6;
      soil.userData.bedIndex = idx;
      g.add(soil);
      hitTargets.push(soil);
      shadowize(g);

      scene.add(g);
      beds.push({ group: g, x, z, state: 'empty', actor: null, timer: 0 });
    }
  }

  function makeBudMesh() {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.75, 8), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
    stem.position.y = 0.9;
    g.add(stem);
    const bud = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4 })
    );
    bud.position.y = 1.38;
    g.add(bud);
    return g;
  }

  function makeWeedMesh() {
    const g = new THREE.Group();
    const sp = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.46),
      new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x3b0764, emissiveIntensity: 0.35 })
    );
    sp.position.y = 1.0;
    g.add(sp);
    const lbl = makeLabelSprite('WEED ❌', 'rgba(126,34,206,0.94)', '#fff', 1.35);
    lbl.position.y = 1.75;
    g.add(lbl);
    return g;
  }

  function makeSquirrelMesh() {
    // Adorable mischievous 3D Backyard Squirrel with big upright fluffy tail!
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0x9a5b2c, roughness: 0.75 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6c8a2, roughness: 0.8 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), furMat);
    body.scale.set(0.95, 1.15, 1.1);
    body.position.set(0, 0.9, 0.05);
    g.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bellyMat);
    belly.position.set(0, 0.88, 0.28);
    g.add(belly);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), furMat);
    head.position.set(0, 1.34, 0.2);
    g.add(head);

    [-0.14, 0.14].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), furMat);
      ear.position.set(ex, 1.58, 0.16);
      g.add(ear);
    });

    // Big signature curved fluffy squirrel tail!
    const tail1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), furMat);
    tail1.scale.set(0.75, 1.25, 0.85);
    tail1.position.set(0, 1.18, -0.38);
    tail1.rotation.x = 0.35;
    g.add(tail1);

    const tail2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), furMat);
    tail2.scale.set(0.75, 1.3, 0.9);
    tail2.position.set(0, 1.58, -0.45);
    tail2.rotation.x = -0.25;
    g.add(tail2);

    const lbl = makeLabelSprite('🐿️ SHOO! +100', 'rgba(180,83,9,0.96)', '#fff8e2', 1.65);
    lbl.position.y = 2.2;
    g.add(lbl);
    return g;
  }

  function makeBloomedPlant() {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.0, 8), new THREE.MeshStandardMaterial({ color: 0x15803d }));
    stem.position.y = 1.0;
    g.add(stem);
    const roll = Math.random();
    if (roll < 0.35) {
      // Backyard cherry tomato plant!
      [[-0.24, 1.38, 0.1], [0.22, 1.5, -0.05], [0, 1.25, 0.22]].forEach(([x, y, z]) => {
        const tom = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 }));
        tom.position.set(x, y, z);
        g.add(tom);
      });
    } else {
      const isPink = roll < 0.65;
      const petalCol = isPink ? 0xf472b6 : 0xfacc15;
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), new THREE.MeshStandardMaterial({ color: isPink ? 0xfde047 : 0x5c3614 }));
      center.position.y = 1.58;
      g.add(center);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshStandardMaterial({ color: petalCol }));
        p.scale.set(1.4, 0.45, 0.8);
        p.position.set(Math.cos(a) * 0.4, 1.58, Math.sin(a) * 0.4);
        p.rotation.y = -a;
        g.add(p);
      }
    }
    return g;
  }

  const particles = createParticlePool(scene);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let phase = 'ready';
  let score = 0;
  let blooms = 0;
  let squirrelsShooed = 0;
  let spawnAcc = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function clearBed(b) {
    if (b.actor) {
      b.group.remove(b.actor);
      b.actor = null;
    }
    b.state = 'empty';
    b.timer = 0;
  }

  function tapBed(idx) {
    if (phase !== 'playing') return;
    const b = beds[idx];
    if (!b || b.state === 'empty' || b.state === 'bloomed') return;

    if (b.state === 'bud') {
      clearBed(b);
      b.actor = makeBloomedPlant();
      b.group.add(b.actor);
      b.state = 'bloomed';
      b.timer = 0.85;
      blooms++;
      score += 90;
      shell.showBanner('BLOOMED! +90 🌻');
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(b.x, 1.5, b.z), 0xfacc15, 14);
    } else if (b.state === 'squirrel') {
      clearBed(b);
      squirrelsShooed++;
      score += 100;
      shell.showBanner('SHOOED SQUIRREL! +100 🐿️');
      ctx.sfx.perfect();
      particles.burst(new THREE.Vector3(b.x, 1.5, b.z), 0xd4a373, 18);
    } else if (b.state === 'weed') {
      clearBed(b);
      score = Math.max(0, score - 60);
      shell.showBanner('PRICKLY WEED! -60', true);
      ctx.sfx.wrong();
      particles.burst(new THREE.Vector3(b.x, 1.3, b.z), 0x9333ea, 14);
    }
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const allTargets = [...hitTargets];
    beds.forEach((b, idx) => {
      if (b.actor) {
        b.actor.traverse((ch) => {
          if (ch.isMesh) { ch.userData.bedIndex = idx; allTargets.push(ch); }
        });
      }
    });
    const hits = raycaster.intersectObjects(allTargets, false);
    if (hits.length > 0 && hits[0].object.userData.bedIndex !== undefined) {
      tapBed(hits[0].object.userData.bedIndex);
    }
  });

  const onKey = (e) => {
    if (phase !== 'playing') return;
    const num = Number(e.key);
    if (num >= 1 && num <= 9) tapBed(num - 1);
  };
  window.addEventListener('keydown', onKey);

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('BLOOM BUDS · SHOO SQUIRRELS!');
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
      if (spawnAcc >= 0.56) {
        spawnAcc = 0;
        const empties = beds.filter((b) => b.state === 'empty');
        if (empties.length > 0) {
          const pick = empties[Math.floor(Math.random() * empties.length)];
          const r = Math.random();
          if (r < 0.45) {
            pick.state = 'bud';
            pick.timer = 2.2;
            pick.actor = makeBudMesh();
          } else if (r < 0.80) {
            pick.state = 'squirrel';
            pick.timer = 1.95; // If not shooed before timer expires, squirrel digs up bed!
            pick.actor = makeSquirrelMesh();
          } else {
            pick.state = 'weed';
            pick.timer = 1.7;
            pick.actor = makeWeedMesh();
          }
          shadowize(pick.actor, true, false);
          pick.group.add(pick.actor);
        }
      }

      beds.forEach((b) => {
        if (b.state !== 'empty') {
          b.timer -= dt;
          if (b.actor) {
            if (b.state === 'squirrel') {
              // Cheeky digging wiggle!
              b.actor.position.y = Math.abs(Math.sin(t * 14 + b.x)) * 0.14;
              b.actor.rotation.y = Math.sin(t * 10 + b.z) * 0.35;
            } else {
              b.actor.rotation.y += dt * 1.8;
            }
          }
          if (b.timer <= 0) {
            if (b.state === 'squirrel') {
              // Squirrel got away with digging up Thy's garden!
              score = Math.max(0, score - 50);
              shell.showBanner('SQUIRREL DUG UP A BED! -50 🐿️', true);
              ctx.sfx.hit();
              particles.burst(new THREE.Vector3(b.x, 0.9, b.z), 0x5c3c24, 14);
            }
            clearBed(b);
          }
        }
      });

      shell.setHud(score, `${blooms}🌻 ${squirrelsShooed}🐿️`, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(
          score,
          `Backyard hero! You bloomed ${blooms} plants and shooed away ${squirrelsShooed} mischievous squirrels!`
        );
      }
    }

    // Closer framing on tall phone screens so the beds fill the view
    const portrait = camera.aspect < 1;
    camera.position.y += ((portrait ? 8.6 : 7.4) - camera.position.y) * 0.2;
    camera.position.z += ((portrait ? 8.4 : 9.4) - camera.position.z) * 0.2;
    CAM_LOOK.z += ((portrait ? -0.4 : -1.4) - CAM_LOOK.z) * 0.2;
    camera.position.x = Math.sin(t * 0.45) * 0.45;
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

window.Wedding3DGames = Object.assign(window.Wedding3DGames || {}, {
  runWoodChop3D,
  runWoodBox3D: runWoodChop3D,
  runGardenBloom3D
});
