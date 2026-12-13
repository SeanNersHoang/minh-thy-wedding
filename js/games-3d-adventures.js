/**
 * MINH & THY — HOBBY FULL-BLEED 3D GAMES
 *   runWoodChop3D      — 🪓 Minh's 3D Wood Chopper (Timberman in Tahoe!)
 *   runGardenBloom3D   — 🌻 Thy's 3D Backyard Garden vs. Squirrels!
 */
import {
  THREE,
  addGradientSky,
  addSaigonSkyline,
  addMountainRange,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D
} from './engine-3d.js?v=2';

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
  camera.position.set(0, 4.1, 8.6);
  camera.lookAt(0, 3.0, 0);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x1e4d2e, 1.1));
  const sun = new THREE.DirectionalLight(0xffd494, 1.55);
  sun.position.set(12, 22, 10);
  scene.add(sun);

  addGradientSky(scene, 0x1d4e78, 0xd9736a, 0xf7c989, 0xffe9a6, [0, 24, -140]);
  addMountainRange(scene, -112, 0x3b5249, true);

  // Forest clearing ground + background pines
  const clearing = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    new THREE.MeshStandardMaterial({ color: 0x265938, roughness: 0.92 })
  );
  clearing.rotation.x = -Math.PI / 2;
  scene.add(clearing);

  const bgPineMat = new THREE.MeshStandardMaterial({ color: 0x14472a, roughness: 0.85 });
  const bgTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24 });
  [[-6.8, -6], [-4.8, -11], [5.0, -10], [7.0, -5], [-8.5, -14], [8.5, -13]].forEach(([px, pz]) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 6), bgTrunkMat);
    tr.position.set(px, 0.9, pz);
    scene.add(tr);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.8, 7), bgPineMat);
    crown.position.set(px, 3.2, pz);
    scene.add(crown);
  });

  // Base Stump
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 });
  const innerWoodMat = new THREE.MeshStandardMaterial({ color: 0xe3b882, roughness: 0.7 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1a6b3c, roughness: 0.75 });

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
  scene.add(lumber);

  // Towering 3D Tree Trunk made of stacked segments with Left / Right / None branches
  const SEG_H = 1.05;
  const VISIBLE_SEGS = 9;
  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  const segments = [];
  const flyingLogs = [];
  const particles = createParticlePool(scene);

  function makeSegmentMesh(branchSide, isAlt) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.85, SEG_H - 0.03, 12),
      [isAlt ? barkMat : new THREE.MeshStandardMaterial({ color: 0x5c371e, roughness: 0.9 }), innerWoodMat, innerWoodMat]
    );
    g.add(cyl);

    if (branchSide !== 0) {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.9, 8), barkMat);
      limb.rotation.z = Math.PI / 2;
      limb.position.set(branchSide * 1.45, 0.05, 0);
      g.add(limb);

      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68), leafMat);
      foliage.scale.set(1.4, 0.72, 0.9);
      foliage.position.set(branchSide * 2.05, 0.22, 0);
      g.add(foliage);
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
    lumber.scale.x = side === -1 ? 1 : -1;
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
    camera.lookAt(0, 3.0, 0);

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
    controlsHtml: `
      <span class="fs3d-pill" style="pointer-events:none;">👆 Tap buds to bloom &amp; tap sneaky 🐿️ squirrels to shoo them!</span>
    `,
    bgHex: 0xf2be85,
    fogDensity: 0.0085,
    baseFov: 52,
    minAspect: 1.05
  });

  const { scene, camera, renderer } = shell;
  camera.position.set(0, 7.8, 8.2);
  camera.lookAt(0, 0.4, -0.3);

  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x1f5c3a, 1.1));
  const sun = new THREE.DirectionalLight(0xffd494, 1.5);
  sun.position.set(8, 16, 10);
  scene.add(sun);

  addGradientSky(scene, 0x1d4e78, 0xd9736a, 0xf7c989, 0xffe9a6, [0, 22, -135]);

  // Lush Backyard Lawn
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({ color: 0x2f7040, roughness: 0.92 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.02;
  scene.add(lawn);

  // Cozy Wooden Backyard Privacy Fence around back & sides
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.82 });
  const backFence = new THREE.Mesh(new THREE.BoxGeometry(16, 2.6, 0.25), fenceMat);
  backFence.position.set(0, 1.3, -5.6);
  scene.add(backFence);
  [-7.8, 7.8].forEach((fx) => {
    const sideFence = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 14), fenceMat);
    sideFence.position.set(fx, 1.3, 1.2);
    scene.add(sideFence);
  });

  // Cute glimpse of Minh & Thy's newly renovated cream & forest-green house behind the fence!
  const houseBody = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 4.4, 5),
    new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.8 })
  );
  houseBody.position.set(0, 2.2, -10.5);
  scene.add(houseBody);
  const houseRoof = new THREE.Mesh(
    new THREE.ConeGeometry(6.6, 2.8, 4),
    new THREE.MeshStandardMaterial({ color: 0x0a3d1f, roughness: 0.7 })
  );
  houseRoof.rotation.y = Math.PI / 4;
  houseRoof.position.set(0, 5.7, -10.5);
  scene.add(houseRoof);

  // Backyard Trees peeking over the fence
  const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x1a6b3c, roughness: 0.75 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24 });
  [[-6.2, -7.2], [6.4, -7.4], [-9.2, -3.5], [9.2, -3.5]].forEach(([tx, tz]) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 3.0, 6), trunkMat);
    tr.position.set(tx, 1.5, tz);
    scene.add(tr);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7), treeLeafMat);
    crown.position.set(tx, 3.8, tz);
    scene.add(crown);
  });

  // 3x3 Raised Cedar Garden Beds!
  const beds = [];
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0x8a542d, roughness: 0.75 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.95 });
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

      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.1, 1.68), soilMat);
      soil.position.y = 0.54;
      soil.userData.bedIndex = idx;
      g.add(soil);
      hitTargets.push(soil);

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

    camera.position.x = Math.sin(t * 0.45) * 0.45;
    camera.lookAt(0, 0.4, -0.3);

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
