/**
 * MINH & THY — MINH'S GAMING CORNER (3D MINECRAFT & WORLD OF WARCRAFT)
 *   1. runMinecraftMine3D — ⛏️ Mine the Wedding Diamond 3D (Voxel Ore Wall + Diamond Pickaxe)
 *   2. runWowRaid3D       — ⚔️ Azeroth Wedding Raid Boss 3D (Dodge the Fire + Epic Crits!)
 */
import {
  THREE,
  addGradientSky,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D
} from './engine-3d.js';

// Crisp 16x16 nearest-neighbor voxel pixel texture generator (authentic Minecraft look!)
function makeVoxelTexture(baseHex, speckHex, isTnt = false) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const g = c.getContext('2d');
  g.fillStyle = baseHex;
  g.fillRect(0, 0, 16, 16);

  if (isTnt) {
    g.fillStyle = '#dc2626';
    g.fillRect(0, 0, 16, 16);
    g.fillStyle = '#fcf8f5';
    g.fillRect(0, 5, 16, 6);
    g.fillStyle = '#111827';
    // Pixelated T-N-T stripes
    g.fillRect(2, 6, 3, 1); g.fillRect(3, 6, 1, 4);
    g.fillRect(6, 6, 1, 4); g.fillRect(7, 7, 1, 1); g.fillRect(8, 8, 1, 1); g.fillRect(9, 6, 1, 4);
    g.fillRect(11, 6, 3, 1); g.fillRect(12, 6, 1, 4);
  } else {
    // Subtle stone noise
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if ((x * 13 + y * 7) % 5 === 0) {
          g.fillStyle = 'rgba(0,0,0,0.14)';
          g.fillRect(x, y, 1, 1);
        } else if ((x * 5 + y * 11) % 7 === 0) {
          g.fillStyle = 'rgba(255,255,255,0.09)';
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    if (speckHex) {
      g.fillStyle = speckHex;
      [[3, 3, 2, 2], [10, 4, 3, 2], [5, 10, 3, 2], [11, 11, 2, 2], [8, 7, 2, 2]].forEach(([x, y, w, h]) => {
        g.fillRect(x, y, w, h);
      });
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  return tex;
}

// ============================================================================
// 1. MINECRAFT 3D: MINE THE WEDDING DIAMOND!
// ============================================================================
export function runMinecraftMine3D(stage, ctx) {
  const DURATION = 25;

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Minh’s Minecraft Cave',
    title: 'Mine the Wedding<br />Diamond 3D',
    subtitle: 'Swing Minh’s 3D Diamond Pickaxe to mine glowing Diamonds, Emeralds & Gold from the voxel wall—DON’T tap TNT blocks!',
    legendHtml: `
      <div><strong>💎 +120</strong>Diamond &amp;<br />Emerald Ore</div>
      <div><strong>🟡 +80</strong>Gold Ore &amp;<br />Stone (+20)</div>
      <div><strong>🧨 -90</strong>DON’T Tap<br />TNT Blocks!</div>
    `,
    startBtnLabel: 'Equip Diamond Pickaxe →',
    statEmoji: '💎',
    duration: DURATION,
    controlsHtml: `
      <span class="fs3d-pill" style="pointer-events:none;">⛏️ Tap glowing 3D ore blocks to mine — watch out for red TNT!</span>
    `,
    bgHex: 0x1a1c24,
    fogDensity: 0.02,
    baseFov: 52,
    minAspect: 1.05
  });

  const { scene, camera, renderer } = shell;
  camera.position.set(0, 0.3, 7.6);
  camera.lookAt(0, 0.2, 0);

  scene.add(new THREE.HemisphereLight(0xd8e2ff, 0x261d17, 0.9));
  const torchL = new THREE.PointLight(0xffa94d, 4.0, 22);
  torchL.position.set(-4.2, 2.2, 2.2);
  scene.add(torchL);
  const torchR = new THREE.PointLight(0xffa94d, 4.0, 22);
  torchR.position.set(4.2, 2.2, 2.2);
  scene.add(torchR);

  // Voxel Cave Framing Floor & Flickering 3D Minecraft Torches
  const caveFloor = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.6, 8),
    new THREE.MeshStandardMaterial({ map: makeVoxelTexture('#4b5563', null), roughness: 0.95 })
  );
  caveFloor.position.set(0, -3.1, 0);
  scene.add(caveFloor);

  const torchStickMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b });
  const torchFlameMat = new THREE.MeshBasicMaterial({ color: 0xffc145 });
  const flames = [];
  [-3.8, 3.8].forEach((tx) => {
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22), torchStickMat);
    stick.position.set(tx, 1.3, 0.5);
    stick.rotation.z = tx < 0 ? -0.25 : 0.25;
    scene.add(stick);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), torchFlameMat);
    fl.position.set(tx + (tx < 0 ? 0.14 : -0.14), 1.9, 0.5);
    scene.add(fl);
    flames.push(fl);
  });

  // First-person 3D Diamond Pickaxe held in bottom-right corner!
  const pickaxe = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.14), new THREE.MeshStandardMaterial({ color: 0x8a542d }));
  handle.position.y = 0.7;
  pickaxe.add(handle);
  const diaMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4, roughness: 0.2 });
  const headBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.18), diaMat);
  headBar.position.set(0, 1.45, 0);
  pickaxe.add(headBar);
  [-0.56, 0.56].forEach((x) => {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.18), diaMat);
    tip.position.set(x, 1.32, 0);
    pickaxe.add(tip);
  });
  pickaxe.position.set(1.85, -1.85, 4.4);
  pickaxe.rotation.set(-0.3, -0.45, 0.35);
  scene.add(pickaxe);

  // Voxel Ore Materials
  const MATS = {
    diamond: new THREE.MeshStandardMaterial({ map: makeVoxelTexture('#525866', '#38bdf8'), emissive: 0x0ea5e9, emissiveIntensity: 0.22 }),
    emerald: new THREE.MeshStandardMaterial({ map: makeVoxelTexture('#525866', '#22c55e'), emissive: 0x16a34a, emissiveIntensity: 0.22 }),
    gold: new THREE.MeshStandardMaterial({ map: makeVoxelTexture('#525866', '#facc15'), emissive: 0xca8a04, emissiveIntensity: 0.18 }),
    stone: new THREE.MeshStandardMaterial({ map: makeVoxelTexture('#64748b', '#94a3b8'), roughness: 0.95 }),
    tnt: new THREE.MeshStandardMaterial({ map: makeVoxelTexture('#dc2626', null, true), emissive: 0x7f1d1d, emissiveIntensity: 0.25 })
  };

  // 3x3 3D Voxel Ore Grid
  const blockGeo = new THREE.BoxGeometry(1.48, 1.48, 1.48);
  const slots = [];
  const particles = createParticlePool(scene);

  function rollBlockType() {
    const r = Math.random();
    if (r < 0.24) return { type: 'diamond', pts: 120, col: 0x38bdf8, tag: '💎 +120' };
    if (r < 0.42) return { type: 'emerald', pts: 100, col: 0x22c55e, tag: '🟢 +100' };
    if (r < 0.60) return { type: 'gold', pts: 80, col: 0xfacc15, tag: '🟡 +80' };
    if (r < 0.78) return { type: 'stone', pts: 20, col: 0x94a3b8, tag: '' };
    return { type: 'tnt', pts: -90, col: 0xef4444, tag: 'TNT ❌' };
  }

  function populateSlot(slot) {
    if (slot.group) scene.remove(slot.group);
    const spec = rollBlockType();
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(blockGeo, MATS[spec.type]);
    mesh.userData.slotIdx = slot.idx;
    g.add(mesh);

    if (spec.type === 'tnt') {
      const lbl = makeLabelSprite('🧨 TNT ❌', 'rgba(185,28,28,0.95)', '#fff', 1.25);
      lbl.position.set(0, 0, 0.9);
      g.add(lbl);
    }
    g.position.set(slot.x, slot.y, 0);
    g.scale.setScalar(0.15);
    scene.add(g);
    slot.group = g;
    slot.mesh = mesh;
    slot.spec = spec;
    slot.age = 0;
    slot.life = spec.type === 'tnt' ? 2.1 : 3.4;
  }

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const slot = { idx, x: (c - 1) * 1.72, y: (1 - r) * 1.72 + 0.25, group: null, mesh: null, spec: null, age: 0, life: 3 };
      slots.push(slot);
      populateSlot(slot);
    }
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let phase = 'ready';
  let score = 0;
  let diamonds = 0;
  let swingT = 0;
  let shake = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function mineSlot(idx) {
    if (phase !== 'playing') return;
    const slot = slots[idx];
    if (!slot || !slot.spec) return;
    swingT = 1;

    const s = slot.spec;
    score = Math.max(0, score + s.pts);

    if (s.type === 'tnt') {
      shake = 0.42;
      shell.showBanner('BOOM! TNT EXPLODED! -90 🧨', true);
      ctx.sfx.hit();
      particles.burst(new THREE.Vector3(slot.x, slot.y, 0.8), 0xef4444, 24);
    } else if (s.type === 'diamond') {
      diamonds++;
      shell.showBanner('WEDDING DIAMOND! +120 💎');
      ctx.sfx.perfect();
      particles.burst(new THREE.Vector3(slot.x, slot.y, 0.8), 0x38bdf8, 18);
    } else if (s.type === 'emerald' || s.type === 'gold') {
      shell.showBanner(s.type === 'emerald' ? 'EMERALD! +100 🟢' : 'GOLD ORE! +80 🟡');
      ctx.sfx.correct();
      particles.burst(new THREE.Vector3(slot.x, slot.y, 0.8), s.col, 14);
    } else {
      ctx.sfx.tap();
      particles.burst(new THREE.Vector3(slot.x, slot.y, 0.8), 0x94a3b8, 8);
    }

    populateSlot(slot);
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing') return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(slots.map((s) => s.mesh).filter(Boolean), false);
    if (hits.length > 0 && hits[0].object.userData.slotIdx !== undefined) {
      mineSlot(hits[0].object.userData.slotIdx);
    }
  });

  const onKey = (e) => {
    if (phase !== 'playing') return;
    const n = Number(e.key);
    if (n >= 1 && n <= 9) mineSlot(n - 1);
  };
  window.addEventListener('keydown', onKey);

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('MINE DIAMONDS · AVOID TNT!');
  });

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Flickering cave torches
    torchL.intensity = 3.6 + Math.sin(t * 14) * 0.5;
    torchR.intensity = 3.6 + Math.cos(t * 13) * 0.5;
    flames.forEach((f, i) => f.scale.setScalar(0.9 + Math.sin(t * 18 + i) * 0.15));

    // Pickaxe swing animation
    if (swingT > 0) {
      swingT = Math.max(0, swingT - dt * 8);
      pickaxe.rotation.x = -0.3 - Math.sin(swingT * Math.PI) * 1.1;
      pickaxe.rotation.z = 0.35 + Math.sin(swingT * Math.PI) * 0.45;
    } else {
      pickaxe.rotation.x = -0.3 + Math.sin(t * 3) * 0.05;
      pickaxe.rotation.z = 0.35;
    }

    slots.forEach((s) => {
      if (s.group) {
        s.age += dt;
        const sc = Math.min(1, s.group.scale.x + dt * 7);
        s.group.scale.setScalar(sc);
        if (s.spec.type === 'tnt') {
          s.group.scale.setScalar(sc * (1 + Math.sin(t * 16) * 0.05));
        }
        if (phase === 'playing' && s.age >= s.life) {
          populateSlot(s);
        }
      }
    });

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, diamonds, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(score, `Master miner! You mined ${diamonds} gleaming Wedding Diamonds for Thy!`);
      }
    }

    if (shake > 0) {
      shake -= dt;
      camera.position.x = (Math.random() - 0.5) * 0.4;
      camera.position.y = 0.3 + (Math.random() - 0.5) * 0.3;
    } else {
      camera.position.x = 0;
      camera.position.y = 0.3;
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
// 2. WORLD OF WARCRAFT 3D: RAID BOSS ARENA (Don't Stand in the Fire!)
// ============================================================================
export function runWowRaid3D(stage, ctx) {
  const DURATION = 28;
  const LANES = [-2.7, 0, 2.7];

  const shell = createFullScreen3D(stage, ctx, {
    badge: '3D WebGL · Azeroth Wedding Raid',
    title: 'WoW 3D Raid:<br />Dodge the Fire!',
    subtitle: 'Minh’s 3D Paladin faces Lord Kẹo Lạc! Move out of glowing RED AoE fire circles (“DON’T STAND IN THE FIRE!”) & cast STRIKE / EPIC CRIT to drop purple loot!',
    legendHtml: `
      <div><strong>← / →</strong>Dodge Red<br />Fire AoE!</div>
      <div><strong>⚔️ STRIKE</strong>Cast Bolt at<br />Boss (+35)</div>
      <div><strong>✨ CRIT!</strong>Gold Proc =<br />+150 Epic Loot</div>
    `,
    startBtnLabel: 'Pull Raid Boss →',
    statEmoji: '⚔️',
    duration: DURATION,
    controlsHtml: `
      <button type="button" class="fs3d-ctrl" id="wow-left">←</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="wow-strike">⚔️ STRIKE</button>
      <button type="button" class="fs3d-ctrl" id="wow-right">→</button>
    `,
    bgHex: 0x26141f,
    fogDensity: 0.014,
    baseFov: 56,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  camera.position.set(0, 5.2, 8.6);
  camera.lookAt(0, 1.8, -5.5);

  scene.add(new THREE.HemisphereLight(0xffdfb0, 0x3b1219, 0.95));
  const bossGlow = new THREE.PointLight(0xff6b35, 4.0, 36);
  bossGlow.position.set(0, 4.5, -5.5);
  scene.add(bossGlow);

  addGradientSky(scene, 0x12091c, 0x6b1d35, 0xe87a3d, 0xffd275, [0, 22, -135]);

  // Circular Azeroth Stone Raid Arena Platform + Glowing Rune Pillars
  const arena = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.8, 0.7, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b3d4a, roughness: 0.8 })
  );
  arena.position.set(0, -0.35, -1.5);
  scene.add(arena);

  const ringBorder = new THREE.Mesh(
    new THREE.TorusGeometry(7.0, 0.14, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0xe0b354 })
  );
  ringBorder.rotation.x = Math.PI / 2;
  ringBorder.position.set(0, 0.04, -1.5);
  scene.add(ringBorder);

  [-6.2, 6.2].forEach((px) => {
    [-6.5, -1.5].forEach((pz) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.5, 0.9), new THREE.MeshStandardMaterial({ color: 0x2a2c38 }));
      pil.position.set(px, 3.2, pz);
      scene.add(pil);
      const brazier = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff8c38 }));
      brazier.position.set(px, 6.7, pz);
      scene.add(brazier);
    });
  });

  // Epic 3D Raid Boss ("Lord Kẹo Lạc, The Crunchy Dragon!")
  const boss = new THREE.Group();
  const bossBody = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.75),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, emissiveIntensity: 0.45, roughness: 0.4 })
  );
  bossBody.position.y = 2.6;
  boss.add(bossBody);

  // Glowing Demon Horns & Crown
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xe0b354, metalness: 0.75, roughness: 0.2 });
  [-1.2, 1.2].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.6, 8), hornMat);
    horn.position.set(hx, 4.1, 0.2);
    horn.rotation.z = hx < 0 ? 0.55 : -0.55;
    boss.add(horn);
  });
  [-0.55, 0.55].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    eye.position.set(ex, 2.9, 1.45);
    boss.add(eye);
  });
  const bossTag = makeLabelSprite('🐉 LORD KẸO LẠC (BOSS)', 'rgba(127,29,29,0.94)', '#fde047', 2.6);
  bossTag.position.set(0, 5.2, 0);
  boss.add(bossTag);
  boss.position.set(0, 0, -5.8);
  scene.add(boss);

  // Minh's 3D Paladin Hero (Golden Pauldrons + Glowing Emerald/Gold Greatsword!)
  const hero = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x0a3d1f, metalness: 0.45, roughness: 0.35 });
  const hBody = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.95, 10), armorMat);
  hBody.position.y = 0.65;
  hero.add(hBody);
  // Iconic oversized WoW Golden Pauldrons!
  [-0.45, 0.45].forEach((px) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), hornMat);
    pauldron.position.set(px, 1.05, 0);
    hero.add(pauldron);
  });
  const hHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4c7a1 }));
  hHead.position.y = 1.38;
  hero.add(hHead);
  const sword = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.35, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.7 })
  );
  sword.position.set(0.55, 1.15, -0.35);
  sword.rotation.x = -0.35;
  hero.add(sword);
  hero.position.set(0, 0, 2.3);
  scene.add(hero);

  // 3 Lane AoE Fire Telegraph Zones
  const fireZones = LANES.map((x) => {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.18, 0.08, 20),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0 })
    );
    ring.position.set(x, 0.06, 2.3);
    scene.add(ring);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 2.6, 10),
      new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0 })
    );
    flame.position.set(x, 1.3, 2.3);
    scene.add(flame);

    return { x, ring, flame, state: 'idle', timer: 0 };
  });

  const projectiles = [];
  const particles = createParticlePool(scene);
  const strikeBtn = root.querySelector('#wow-strike');

  let phase = 'ready';
  let lane = 1;
  let heroX = 0;
  let score = 0;
  let hitsLanded = 0;
  let critReady = false;
  let critTimer = 3.2;
  let fireAcc = 1.1;
  let invuln = 0;
  let shake = 0;
  let bossRecoil = 0;
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function move(dir) {
    if (phase !== 'playing') return;
    const n = Math.max(0, Math.min(2, lane + dir));
    if (n !== lane) {
      lane = n;
      ctx.sfx.tap();
    }
  }

  function castStrike() {
    if (phase !== 'playing') return;
    const isCrit = critReady;
    const bolt = new THREE.Mesh(
      new THREE.SphereGeometry(isCrit ? 0.42 : 0.24, 10, 8),
      new THREE.MeshBasicMaterial({ color: isCrit ? 0xc084fc : 0xf5d27a })
    );
    bolt.position.set(heroX, 1.2, 1.6);
    scene.add(bolt);
    projectiles.push({ mesh: bolt, isCrit });

    if (isCrit) {
      critReady = false;
      critTimer = 3.5 + Math.random() * 1.8;
      strikeBtn.textContent = '⚔️ STRIKE';
      strikeBtn.classList.remove('fs3d-ctrl--pink');
      strikeBtn.classList.add('fs3d-ctrl--gold');
      ctx.sfx.perfect();
    } else {
      ctx.sfx.pickup();
    }
  }

  shell.onStart(() => {
    phase = 'playing';
    startTime = performance.now();
    shell.showBanner('DON’T STAND IN THE FIRE!');
  });

  root.querySelector('#wow-left').addEventListener('pointerdown', (e) => { e.preventDefault(); move(-1); });
  root.querySelector('#wow-right').addEventListener('pointerdown', (e) => { e.preventDefault(); move(1); });
  strikeBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); castStrike(); });

  let swipeX = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { if (phase === 'playing') swipeX = e.clientX; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (swipeX === null || phase !== 'playing') return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) >= 26) move(dx > 0 ? 1 : -1);
    else castStrike();
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') move(-1);
    else if (e.key === 'ArrowRight' || e.key === 'd') move(1);
    else if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); castStrike(); }
  };
  window.addEventListener('keydown', onKey);

  const clock = new THREE.Clock();
  function animate() {
    if (!alive) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    boss.position.y = Math.sin(t * 2.4) * 0.25;
    bossBody.rotation.y += dt * 0.7;
    if (bossRecoil > 0) {
      bossRecoil = Math.max(0, bossRecoil - dt * 5);
      boss.scale.setScalar(1 + bossRecoil * 0.14);
    } else boss.scale.setScalar(1);

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);

      heroX += (LANES[lane] - heroX) * Math.min(1, dt * 15);
      hero.position.x = heroX;

      if (invuln > 0) { invuln -= dt; hero.visible = Math.floor(invuln * 18) % 2 === 0; }
      else hero.visible = true;

      // Epic Crit Proc timer!
      if (!critReady) {
        critTimer -= dt;
        if (critTimer <= 0) {
          critReady = true;
          strikeBtn.textContent = '✨ EPIC CRIT!';
          strikeBtn.classList.remove('fs3d-ctrl--gold');
          strikeBtn.classList.add('fs3d-ctrl--pink');
          shell.showBanner('EPIC CRIT PROC READY! ✨');
        }
      }

      // Boss casts AoE Fire in 1–2 lanes (always leaves at least 1 safe lane!)
      fireAcc -= dt;
      if (fireAcc <= 0) {
        fireAcc = 1.65;
        const shuffled = [0, 1, 2].sort(() => Math.random() - 0.5);
        const count = Math.random() < 0.55 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const z = fireZones[shuffled[k]];
          if (z.state === 'idle') {
            z.state = 'warn';
            z.timer = 1.05;
          }
        }
      }

      fireZones.forEach((z, idx) => {
        if (z.state === 'warn') {
          z.timer -= dt;
          z.ring.material.opacity = 0.45 + Math.sin(t * 24) * 0.25;
          z.flame.material.opacity = 0;
          if (z.timer <= 0) {
            z.state = 'erupt';
            z.timer = 0.55;
            particles.burst(new THREE.Vector3(z.x, 0.8, 2.3), 0xff6b1a, 10);
          }
        } else if (z.state === 'erupt') {
          z.timer -= dt;
          z.ring.material.opacity = 0.85;
          z.flame.material.opacity = 0.88;
          z.flame.rotation.y += dt * 12;
          if (idx === lane && invuln <= 0) {
            invuln = 1.0;
            shake = 0.34;
            score = Math.max(0, score - 60);
            shell.showBanner('DON’T STAND IN THE FIRE! -60 🔥', true);
            ctx.sfx.hit();
          }
          if (z.timer <= 0) {
            z.state = 'idle';
            z.ring.material.opacity = 0;
            z.flame.material.opacity = 0;
          }
        }
      });

      // Advance spell projectiles into the Raid Boss
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.mesh.position.z -= 26 * dt;
        p.mesh.position.y += 2.2 * dt;
        if (p.mesh.position.z <= -4.8) {
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
          hitsLanded++;
          bossRecoil = 1;
          const pts = p.isCrit ? 150 : 35;
          score += pts;
          particles.burst(new THREE.Vector3(0, 2.6, -4.6), p.isCrit ? 0xc084fc : 0xf5d27a, p.isCrit ? 22 : 8);
          if (p.isCrit) {
            shell.showBanner('EPIC PURPLE CRIT! +150 ✨');
            ctx.sfx.correct();
          }
        }
      }

      shell.setHud(score, `${hitsLanded} hits`, left);
      if (left <= 0) {
        phase = 'finished';
        hero.visible = true;
        shell.complete(score, `Raid cleared! ${hitsLanded} boss strikes landed — Epic Loot secured!`);
      }
    }

    if (shake > 0) {
      shake -= dt;
      camera.position.x = (Math.random() - 0.5) * 0.34;
    } else {
      camera.position.x = hero.position.x * 0.2;
    }
    camera.lookAt(0, 1.8, -5.5);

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
  runMinecraftMine3D,
  runWowRaid3D
});
