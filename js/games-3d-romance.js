/**
 * MINH & THY — ROMANCE FULL-BLEED 3D GAME
 *   runValentineSort3D   — 💐🍫 His & Hers (flowers for Thy, chocolate for Minh)
 */
import {
  THREE,
  makeLabelSprite,
  createParticlePool,
  createFullScreen3D,
  applySunsetLook,
  shadowize,
  makeLantern,
  makeStringLights,
  makePerson,
  makeGestureHint,
  HINT_STEP_MS
} from './engine-3d.js?v=35';

// ----------------------------------------------------------------------------
// San Francisco backdrop: grassy headland, the bay, the Golden Gate Bridge,
// Marin hills, a little fog and a few sailboats.
// ----------------------------------------------------------------------------
const GG_ORANGE = 0xc4422f;

function makeCypress(height = 3, lean = 1) {
  const g = new THREE.Group();
  const bark = new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.9 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x2c5a3c, roughness: 0.9, flatShading: true });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, height * 0.62, 6), bark);
  trunk.position.set(lean * 0.12, height * 0.31, 0);
  trunk.rotation.z = -lean * 0.12;
  g.add(trunk);
  // flat, wind-swept layers of foliage, all pushed to one side
  [
    [0.25, 0.62, 0.95, 0.32],
    [0.45, 0.78, 0.8, 0.28],
    [0.15, 0.9, 0.62, 0.26],
    [0.55, 0.55, 0.55, 0.22]
  ].forEach(([dx, y, r, sy]) => {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(height * r * 0.5, 1), leaf);
    blob.scale.set(1.25, sy * 2.2, 0.9);
    blob.position.set(lean * dx * height * 0.45, height * y, 0);
    g.add(blob);
  });
  return g;
}

function makeSailboat(scale = 1) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.8), new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.6 }));
  hull.position.y = 0.2;
  g.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 5), new THREE.MeshStandardMaterial({ color: 0x8a7a6a }));
  mast.position.set(0.1, 1.6, 0);
  g.add(mast);
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.0, 0);
  shape.lineTo(0, 2.3);
  shape.closePath();
  const sail = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshStandardMaterial({ color: 0xfff6e6, roughness: 0.7, side: THREE.DoubleSide, emissive: 0x3a2a1a, emissiveIntensity: 0.25 })
  );
  sail.position.set(0.15, 0.45, 0);
  g.add(sail);
  g.scale.setScalar(scale);
  return g;
}

// Backdrop: Crissy Field picnic by default (owner's pick); the other designs stay
// reachable with ?gg=classic|postcard|fog for comparison.
function ggVariant() {
  try {
    const v = new URLSearchParams(window.location.search).get('gg');
    if (['classic', 'postcard', 'fog', 'picnic'].includes(v)) return v;
  } catch (_) {}
  return 'picnic'; // owner's pick
}

// The bridge itself, built around its own centre: roadway along x, water at y = 0.
function makeGoldenGateBridge() {
  const DECK_Y = 4;
  const TOWER_X = 30;
  const TOWER_TOP = 24;
  const ANCHOR_X = 62;
  const HALF_W = 1.7;
  const orange = new THREE.MeshStandardMaterial({ color: GG_ORANGE, roughness: 0.55, emissive: 0x4a140c, emissiveIntensity: 0.35 });
  const darkOrange = new THREE.MeshStandardMaterial({ color: 0x8f2c22, roughness: 0.6, emissive: 0x2a0b06, emissiveIntensity: 0.3 });
  const concrete = new THREE.MeshStandardMaterial({ color: 0xc9bca8, roughness: 0.85 });
  const bridge = new THREE.Group();

  const deck = new THREE.Mesh(new THREE.BoxGeometry(200, 0.45, HALF_W * 2 + 0.6), orange);
  deck.position.set(0, DECK_Y, 0);
  bridge.add(deck);
  const truss = new THREE.Mesh(new THREE.BoxGeometry(200, 1.0, HALF_W * 2), darkOrange);
  truss.position.set(0, DECK_Y - 0.72, 0);
  bridge.add(truss);

  [-TOWER_X, TOWER_X].forEach((tx) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, HALF_W * 2 + 3), concrete);
    pier.position.set(tx, 0.9, 0);
    bridge.add(pier);
    [-HALF_W, HALF_W].forEach((dz) => {
      [
        [2, 10, 1.7],
        [10, 17, 1.45],
        [17, TOWER_TOP, 1.2]
      ].forEach(([y0, y1, w]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(w, y1 - y0, w * 0.9), orange);
        leg.position.set(tx, (y0 + y1) / 2, dz);
        bridge.add(leg);
      });
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 0.8), orange);
      cap.position.set(tx, TOWER_TOP + 0.35, dz);
      bridge.add(cap);
    });
    [DECK_Y - 1.6, 11.5, 16.5, 21, TOWER_TOP - 0.3].forEach((y, i) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(1.1, i === 0 ? 1.1 : 0.85, HALF_W * 2), orange);
      strut.position.set(tx, y, 0);
      bridge.add(strut);
    });
  });

  const cableY = (x) => {
    const ax = Math.abs(x);
    if (ax <= TOWER_X) return DECK_Y + 0.7 + (TOWER_TOP - DECK_Y - 0.7) * (ax / TOWER_X) ** 2;
    const u = (ANCHOR_X - ax) / (ANCHOR_X - TOWER_X);
    return DECK_Y + 0.4 + (TOWER_TOP - DECK_Y - 0.4) * u ** 1.35;
  };
  [-HALF_W, HALF_W].forEach((dz) => {
    const pts = [];
    for (let x = -ANCHOR_X; x <= ANCHOR_X + 0.01; x += 1) pts.push(new THREE.Vector3(x, cableY(x) + 0.15, dz));
    bridge.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.24, 6, false), orange));
  });

  const hangers = [];
  for (let x = -ANCHOR_X + 1.5; x < ANCHOR_X - 1; x += 1.5) {
    if (Math.abs(Math.abs(x) - TOWER_X) < 0.9) continue;
    const top = cableY(x);
    if (top - DECK_Y < 0.6) continue;
    hangers.push([x, top]);
  }
  const hangerMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 4), new THREE.MeshStandardMaterial({ color: GG_ORANGE, roughness: 0.5 }), hangers.length * 2);
  const m4 = new THREE.Matrix4();
  let k = 0;
  hangers.forEach(([x, top]) => {
    const len = top - (DECK_Y + 0.2);
    [-HALF_W, HALF_W].forEach((dz) => {
      m4.makeScale(1, len, 1);
      m4.setPosition(x, DECK_Y + 0.2 + len / 2, dz);
      hangerMesh.setMatrixAt(k++, m4);
    });
  });
  bridge.add(hangerMesh);

  [-ANCHOR_X, ANCHOR_X].forEach((x) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, HALF_W * 2 + 2), concrete);
    block.position.set(x, DECK_Y + 0.2, 0);
    bridge.add(block);
  });
  bridge.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
  return bridge;
}

// A small, friendly San Francisco skyline (Transamerica Pyramid, Coit Tower, towers)
function addSFSkyline(scene, cx, cz, groundY, scale = 1) {
  const g = new THREE.Group();
  const pale = new THREE.MeshStandardMaterial({ color: 0xe9e2d4, roughness: 0.8 });
  const sand = new THREE.MeshStandardMaterial({ color: 0xd9c9ad, roughness: 0.8 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x9fb4c2, roughness: 0.6 });
  const hill = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0x8c9a5c, roughness: 0.95, flatShading: true }));
  hill.scale.set(34, 7, 14);
  hill.position.set(0, -1, 0);
  g.add(hill);
  [
    [-16, 9, 4, pale], [-11, 14, 4.5, sand], [-6, 11, 4, blue], [-1, 18, 5, pale],
    [9, 12, 4.5, sand], [13, 16, 4, blue], [18, 10, 4, pale], [-20, 7, 4, sand]
  ].forEach(([x, h, w, mat]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
    b.position.set(x, h / 2 + 2, (x * 7) % 5);
    g.add(b);
  });
  const pyramid = new THREE.Mesh(new THREE.ConeGeometry(2.6, 26, 4), pale);
  pyramid.position.set(4, 15, 1);
  pyramid.rotation.y = Math.PI / 4;
  g.add(pyramid);
  const coit = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 7, 10), pale);
  coit.position.set(-26, 6.5, 2);
  g.add(coit);
  const coitHill = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0x7c8a4a, roughness: 0.95, flatShading: true }));
  coitHill.scale.set(8, 4, 6);
  coitHill.position.set(-26, 1, 2);
  g.add(coitHill);
  g.scale.setScalar(scale);
  g.position.set(cx, groundY, cz);
  scene.add(g);
}

function addGoldenGate(scene, variant = 'classic') {
  const V = {
    classic: { waterY: -6, pos: [0, -70], rotY: 0, scale: 1 },
    postcard: { waterY: -7, pos: [8, -84], rotY: 0.62, scale: 1.05 },
    fog: { waterY: -10, pos: [0, -78], rotY: 0.12, scale: 1.05 },
    picnic: { waterY: -1.3, pos: [-6, -62], rotY: 0.42, scale: 0.92 }
  }[variant];
  const WATER_Y = V.waterY;

  // The bay
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(700, 420),
    variant === 'classic'
      ? new THREE.MeshStandardMaterial({ color: 0x3d6f86, roughness: 0.3, metalness: 0.1 })
      : new THREE.MeshStandardMaterial({ color: 0x3f93bd, roughness: 0.35, metalness: 0.05, fog: false })
  );
  // keep the bay a clear blue in the cozy look too (its toon swap would let fog grey it)
  if (variant !== 'classic') water.material.userData.cozy = true;
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, WATER_Y, -150);
  water.receiveShadow = true;
  scene.add(water);
  if (variant === 'classic') {
    const glint = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 150),
      new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0.35, depthWrite: false })
    );
    glint.rotation.x = -Math.PI / 2;
    glint.position.set(0, WATER_Y + 0.05, -105);
    scene.add(glint);
  }

  const grass = new THREE.MeshStandardMaterial({ color: 0x7c8a4a, roughness: 0.95, flatShading: true });
  const dryGrass = new THREE.MeshStandardMaterial({ color: 0xb49a5c, roughness: 0.95, flatShading: true });
  const blob = (mat, sx, sy, sz, x, y, z) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), mat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };

  if (variant === 'picnic') {
    // Crissy Field: the lawn runs down to a strip of sand and the water's edge
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xe8d3a6, roughness: 0.95 });
    const sand = new THREE.Mesh(new THREE.BoxGeometry(200, 0.4, 9), sandMat);
    sand.position.set(0, -0.55, -12);
    sand.rotation.x = -0.1;
    scene.add(sand);
    // a little driftwood and dune grass
    blob(dryGrass, 1.6, 0.5, 0.9, -9, -0.2, -9.2);
    blob(dryGrass, 1.2, 0.45, 0.8, 11, -0.2, -9.4);
  } else {
    blob(grass, 42, 9, 16, 0, -9.6 + (WATER_Y + 6) * 0.5, -10);
    blob(dryGrass, 16, 7, 10, -26, -6.5 + (WATER_Y + 6) * 0.5, -20);
    for (let i = 0; i < 6; i++) {
      const t = makeCypress(2.6 + (i % 3) * 0.5, i % 2 ? 1 : -1);
      t.position.set([-17, -12, -30, 13, 19, 27][i], [-1.6, -2.6, -1.2, -1.9, -3.0, -3.4][i], [-13, -16, -19, -14, -17, -12][i]);
      scene.add(t);
    }
  }

  // Hills behind
  const hills = variant === 'picnic'
    ? [
        [-90, -120, 40, 26, grass],
        [-40, -128, 36, 20, dryGrass],
        [30, -132, 40, 16, grass],
        [90, -118, 36, 22, dryGrass],
        [-70, -78, 20, 12, grass]
      ]
    : [
        [-110, -128, 34, 17, dryGrass],
        [-62, -122, 30, 21, grass],
        [-20, -140, 38, 14, dryGrass],
        [26, -136, 34, 18, grass],
        [70, -124, 30, 22, dryGrass],
        [118, -130, 36, 16, grass],
        [-72, -78, 16, 9, grass],
        [74, -76, 18, 10, dryGrass]
      ];
  hills.forEach(([x, z, r, h, mat]) => blob(mat, r, h, r * 0.55, x, WATER_Y - 2, z));

  // The bridge
  const bridge = makeGoldenGateBridge();
  bridge.scale.setScalar(V.scale);
  bridge.rotation.y = V.rotY;
  bridge.position.set(V.pos[0], WATER_Y, V.pos[1]);
  scene.add(bridge);

  if (variant === 'postcard') addSFSkyline(scene, 78, -150, WATER_Y, 1.1);

  if (variant === 'fog') {
    // Above the fog: a soft sea of cloud with only the tower tops, cables and hilltops poking out
    const fogMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xdfe6ee, emissiveIntensity: 0.55 });
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let z = -16; z > -175; z -= 9) {
      for (let x = -130; x <= 130; x += 13) {
        const r = 7 + rnd() * 6;
        const h = 3.6 + rnd() * 3.2; // round, puffy billows
        const near = z > -40 ? -3.2 : 0; // a little lower near the terrace
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), fogMat);
        m.scale.set(r, h, r * 0.75);
        m.position.set(x + (rnd() - 0.5) * 8, WATER_Y + 8.4 + near + rnd() * 2.4, z + (rnd() - 0.5) * 6);
        scene.add(m);
      }
    }
  } else {
    // Karl the fog: soft banks over the Marin hills
    const fogMat = new THREE.MeshStandardMaterial({ color: 0xfff1e4, roughness: 1, transparent: true, opacity: 0.72, depthWrite: false, emissive: 0x8a6a5a, emissiveIntensity: 0.35 });
    [
      [-88, -112, 22, 4.5],
      [-60, -104, 16, 3.2],
      [92, -110, 24, 5],
      [48, -116, 18, 3.6]
    ].forEach(([x, z, r, h]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), fogMat);
      puff.scale.set(r, h, r * 0.4);
      puff.position.set(x, WATER_Y + h * 0.5, z);
      scene.add(puff);
    });
    const boats = variant === 'picnic'
      ? [[-14, -24, 0.8, 0.2], [12, -32, 0.7, Math.PI - 0.3], [30, -48, 0.9, 0.1]]
      : [[-22, -42, 1.0, 0.2], [17, -50, 0.85, Math.PI - 0.3], [42, -95, 1.1, 0.1]];
    boats.forEach(([x, z, sc, ry]) => {
      const b = makeSailboat(sc);
      b.position.set(x, WATER_Y, z);
      b.rotation.y = ry;
      scene.add(b);
    });
  }
}

// ============================================================================
// 7. HIS & HERS — FLOWERS FOR THY, CHOCOLATE FOR MINH (Feb 14 Valentine's Sorter!)
// ============================================================================
export function runValentineSort3D(stage, ctx) {
  const DURATION = ctx.duration || 30;

  // Every gift is a clear 3D object (no text needed):
  // Thy loves flowers, gardening, gummy bears & matcha; Minh loves bread, cookies,
  // chocolate & woodworking.
  const GIFTS = [
    { owner: 'thy', shape: 'roses' },
    { owner: 'thy', shape: 'sunflower' },
    { owner: 'thy', shape: 'gummy' },
    { owner: 'thy', shape: 'matcha' },
    { owner: 'thy', shape: 'wateringCan' },
    { owner: 'minh', shape: 'bread' },
    { owner: 'minh', shape: 'truffles' },
    { owner: 'minh', shape: 'cookies' },
    { owner: 'minh', shape: 'hammer' },
    { owner: 'minh', shape: 'saw' }
  ];

  const shell = createFullScreen3D(stage, ctx, {
    badge: 'San Francisco · Feb 14 Valentine’s Tradition',
    title: 'His &amp; Hers',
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
      <button type="button" class="fs3d-ctrl fs3d-ctrl--pink" id="vs-thy" aria-label="${ctx.lang === 'vi' ? 'Tặng Thy' : 'Give to Thy'}" style="max-width:190px;font-size:26px;font-weight:700;">⬅️ Thy</button>
      <button type="button" class="fs3d-ctrl fs3d-ctrl--gold" id="vs-minh" aria-label="${ctx.lang === 'vi' ? 'Tặng Minh' : 'Give to Minh'}" style="max-width:190px;font-size:26px;font-weight:700;">Minh ➡️</button>
    `,
    bgHex: 0x3d1c2e,
    fogDensity: 0.01,
    baseFov: 52,
    minAspect: 1.08
  });

  const { scene, camera, renderer, root } = shell;
  // Sunset dinner on an overlook terrace facing the Golden Gate Bridge:
  // Thy on the left, Minh on the right.
  const CAM_LOOK = new THREE.Vector3(0, 1.35, -3.2);
  const portraitView = window.innerWidth / window.innerHeight < 0.75;
  camera.position.set(0, portraitView ? 3.8 : 3.5, portraitView ? 9.8 : 8.8);
  camera.lookAt(CAM_LOOK);

  const GG = ggVariant();
  applySunsetLook(scene, renderer, { fogDensity: GG === 'classic' ? 0.0062 : 0.0048, sunPos: [10, 18, -24], shadowExtent: 10, skySunPos: [0, 16, -150] });
  addGoldenGate(scene, GG);
  // classic: terracotta tiles; postcard/fog: pale stone so the orange bridge pops; picnic: a lawn
  const TERRACE = {
    classic: { floor: 0xb8673f, grout: 0x9a5233 },
    postcard: { floor: 0xdcd2c2, grout: 0xc2b5a1 },
    fog: { floor: 0xdcd2c2, grout: 0xc2b5a1 },
    picnic: { floor: 0x86b35e, grout: null }
  }[GG];

  // Warm terracotta rooftop floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(GG === 'picnic' ? 60 : 18, 0.3, 15), new THREE.MeshStandardMaterial({ color: TERRACE.floor, roughness: 0.9 }));
  floor.position.set(0, -0.15, -0.5);
  floor.receiveShadow = true;
  scene.add(floor);
  // Tile grout lines
  const groutMat = new THREE.MeshBasicMaterial({ color: TERRACE.grout || 0 });
  for (let x = -8; x <= 8 && TERRACE.grout; x += 1.6) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 15), groutMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.005, -0.5);
    scene.add(line);
  }
  for (let z = -7.5; z <= 6.5 && TERRACE.grout; z += 1.6) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.04), groutMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.005, z);
    scene.add(line);
  }

  // Cream terrace railing with the bay beyond
  const railMat = new THREE.MeshStandardMaterial({ color: 0xfcf8f5, roughness: 0.5 });
  const railZ = -7.6;
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(18, 0.12, 0.12), railMat);
  topRail.position.set(0, 1.05, railZ);
  if (GG !== 'picnic') scene.add(topRail);
  for (let x = -8.8; x <= 8.8 && GG !== 'picnic'; x += 0.55) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), railMat);
    post.position.set(x, 0.52, railZ);
    scene.add(post);
  }

  // Potted windswept cypress trees at the corners (like the Presidio's)
  const potMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.7 });
  [[-7.9, -6.6], [7.9, -6.6], [-7.2, 0.6], [7.2, 0.6]].forEach(([x, z], i) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.8, 12), potMat);
    pot.position.set(x, 0.4, z);
    if (GG !== 'picnic') scene.add(pot);
    // small and leaning outward so they frame the bridge without covering it
    const tree = makeCypress(i < 2 ? 2.5 : 2.6, x < 0 ? -1 : 1);
    tree.position.set(x, GG === 'picnic' ? 0 : 0.75, z);
    scene.add(tree);
  });

  // String lights criss-crossing overhead + hanging lanterns
  // classic: criss-crossing overhead; postcard/fog: only along the sides so nothing
  // crosses the view of the bridge; picnic: none
  if (GG === 'classic') {
    scene.add(makeStringLights([-7.5, 4.3, railZ + 0.3], [7.5, 4.3, railZ + 0.3], 22, 0.7));
    scene.add(makeStringLights([-7.5, 4.3, railZ + 0.3], [7.5, 4.6, 2.5], 20, 0.9));
    scene.add(makeStringLights([7.5, 4.3, railZ + 0.3], [-7.5, 4.6, 2.5], 20, 0.9));
  } else if (GG !== 'picnic') {
    scene.add(makeStringLights([-7.6, 4.4, railZ + 0.3], [-7.6, 4.4, 4.5], 18, 0.8));
    scene.add(makeStringLights([7.6, 4.4, railZ + 0.3], [7.6, 4.4, 4.5], 18, 0.8));
  }
  const lanternSpots = {
    classic: [[-3.6, 3.35, -4.2], [3.6, 3.35, -4.2], [0, 3.1, -1.6]],
    postcard: [[-7.6, 3.4, -3], [7.6, 3.4, -3], [-7.6, 3.4, 1.5], [7.6, 3.4, 1.5]],
    fog: [[-7.6, 3.4, -3], [7.6, 3.4, -3], [-7.6, 3.4, 1.5], [7.6, 3.4, 1.5]],
    picnic: []
  }[GG];
  lanternSpots.forEach(([x, y, z]) => {
    const l = makeLantern(0.26);
    l.position.set(x, y, z);
    scene.add(l);
  });
  const warmGlow = new THREE.PointLight(0xffc36b, 6, 14, 1.6);
  warmGlow.position.set(0, 3.2, 0.5);
  scene.add(warmGlow);

  // Dinner table with white cloth, candles and a little vase
  const table = new THREE.Group();
  let clothMat = new THREE.MeshStandardMaterial({ color: 0xfdf6ee, roughness: 0.9 });
  if (GG === 'picnic') {
    // red-and-white gingham picnic cloth
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g2 = c.getContext('2d');
    g2.fillStyle = '#fdf6ee';
    g2.fillRect(0, 0, 64, 64);
    g2.fillStyle = 'rgba(214,48,64,0.55)';
    for (let k = 0; k < 64; k += 16) {
      g2.fillRect(k, 0, 8, 64);
      g2.fillRect(0, k, 64, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 3);
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    clothMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  }
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.62, 2.0), clothMat);
  cloth.position.y = 0.78;
  table.add(cloth);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.64, 0.5), new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.8 }));
  runner.position.y = 0.79;
  if (GG !== 'picnic') table.add(runner);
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

  if (thy.userData.chibi) {
    // Storybook chibis are shorter: make them bigger and bring them beside the table
    const chibiX = portraitView ? 2.15 : 2.45;
    [thy, minh].forEach((p, i) => {
      p.scale.setScalar(1.6);
      p.position.set(i === 0 ? -chibiX : chibiX, 0, 1.3);
    });
    table.scale.y = 0.62; // a lower table so the chibis show
  }

  // Option A — Miniature hobby/favorite props on the left (Thy) and right (Minh)
  // corners of the picnic table so guests can tell who likes what at a glance.
  // Placed in world space at tableTopY so table.scale.y doesn't squash them.
  const M = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55 }, extra));
  const tableTopY = 1.09 * table.scale.y;
  const tableProps = new THREE.Group();
  const addProp = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  };

  // --- Left corner (Thy): terracotta sunflower pot, teal watering can, gummy-bear bowl ---
  {
    const pot = new THREE.Group();
    const terra = M(0xc85a2b, { roughness: 0.72 });
    addProp(pot, new THREE.CylinderGeometry(0.17, 0.125, 0.24, 14), terra, 0, 0.12, 0);
    addProp(pot, new THREE.CylinderGeometry(0.19, 0.18, 0.055, 14), terra, 0, 0.23, 0);
    addProp(pot, new THREE.CylinderGeometry(0.15, 0.15, 0.025, 12), M(0x4b301d, { roughness: 0.95 }), 0, 0.245, 0);
    const green = M(0x2f8a3c, { roughness: 0.65 });
    addProp(pot, new THREE.CylinderGeometry(0.022, 0.026, 0.36, 8), green, 0, 0.42, 0);
    addProp(pot, new THREE.SphereGeometry(0.075, 8, 6), green, 0.085, 0.37, 0.02, 0, 0, -0.55).scale.set(1.5, 0.42, 0.85);
    addProp(pot, new THREE.SphereGeometry(0.07, 8, 6), green, -0.08, 0.41, 0.02, 0, 0, 0.55).scale.set(1.4, 0.42, 0.85);
    const head = new THREE.Group();
    head.position.set(0, 0.62, 0.02);
    head.rotation.x = 0.22;
    addProp(head, new THREE.CylinderGeometry(0.105, 0.105, 0.045, 14), M(0x5c3614, { roughness: 0.85 }), 0, 0, 0, Math.PI / 2);
    const petalMat = M(0xfacc15, { roughness: 0.5 });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      addProp(head, new THREE.SphereGeometry(0.052, 8, 6), petalMat, Math.cos(a) * 0.15, Math.sin(a) * 0.15, -0.01, 0, 0, a).scale.set(1.55, 0.6, 0.35);
    }
    pot.add(head);
    pot.position.set(-2.22, tableTopY, 2.94);
    tableProps.add(pot);

    const can = new THREE.Group();
    const teal = M(0x14989c, { roughness: 0.42 });
    addProp(can, new THREE.CylinderGeometry(0.145, 0.155, 0.26, 14), teal, 0, 0.13, 0);
    addProp(can, new THREE.CylinderGeometry(0.155, 0.15, 0.03, 14), M(0x0f767a, { roughness: 0.42 }), 0, 0.26, 0);
    addProp(can, new THREE.CylinderGeometry(0.022, 0.036, 0.3, 8), teal, -0.21, 0.2, 0, 0, 0, 0.88);
    addProp(can, new THREE.CylinderGeometry(0.052, 0.024, 0.06, 10), M(0x22b8ba, { roughness: 0.38 }), -0.34, 0.3, 0, 0, 0, 0.88);
    addProp(can, new THREE.TorusGeometry(0.105, 0.022, 8, 14, Math.PI * 1.1), teal, 0.13, 0.16, 0, 0, 0, -Math.PI / 2);
    addProp(can, new THREE.TorusGeometry(0.095, 0.02, 8, 14, Math.PI), teal, -0.01, 0.25, 0, 0, 0, 0.1);
    can.position.set(-1.46, tableTopY, 2.76);
    can.rotation.y = 0.28;
    tableProps.add(can);

    const bowl = new THREE.Group();
    const glass = M(0xf8fafc, { transparent: true, opacity: 0.72, roughness: 0.15 });
    addProp(bowl, new THREE.CylinderGeometry(0.22, 0.14, 0.15, 16), glass, 0, 0.075, 0);
    addProp(bowl, new THREE.TorusGeometry(0.215, 0.018, 8, 18), M(0xe2e8f0, { roughness: 0.2 }), 0, 0.15, 0, Math.PI / 2);
    const gummyColors = [0xf43f5e, 0xfacc15, 0x22c55e, 0xf97316, 0xec4899];
    [
      [-0.08, 0.14, 0.04, 0.2],
      [0.08, 0.15, 0.03, -0.25],
      [0, 0.17, -0.04, 0.1],
      [-0.02, 0.13, 0.09, -0.15],
      [0.09, 0.13, -0.06, 0.3]
    ].forEach(([gx, gy, gz, rz], idx) => {
      const gm = M(gummyColors[idx], { roughness: 0.25 });
      const bear = new THREE.Group();
      addProp(bear, new THREE.SphereGeometry(0.048, 8, 6), gm, 0, 0, 0).scale.set(0.95, 1.15, 0.7);
      addProp(bear, new THREE.SphereGeometry(0.038, 8, 6), gm, 0, 0.06, 0);
      addProp(bear, new THREE.SphereGeometry(0.015, 6, 5), gm, -0.028, 0.092, 0);
      addProp(bear, new THREE.SphereGeometry(0.015, 6, 5), gm, 0.028, 0.092, 0);
      bear.position.set(gx, gy, gz);
      bear.rotation.z = rz;
      bowl.add(bear);
    });
    bowl.position.set(-1.82, tableTopY, 3.24);
    tableProps.add(bowl);
  }

  // --- Right corner (Minh): mini carpenter toolbox w/ hammer & saw, bread loaf, chocolate bar ---
  {
    const box = new THREE.Group();
    const boxRed = M(0xc43c2c, { roughness: 0.62 });
    const boxWood = M(0xd4a373, { roughness: 0.68 });
    const steel = M(0x9ca3af, { metalness: 0.55, roughness: 0.3 });
    // base tray & walls
    addProp(box, new THREE.BoxGeometry(0.56, 0.2, 0.32), boxRed, 0, 0.1, 0);
    // raised end gables + wooden handle bar
    addProp(box, new THREE.BoxGeometry(0.04, 0.24, 0.28), boxRed, -0.26, 0.24, 0);
    addProp(box, new THREE.BoxGeometry(0.04, 0.24, 0.28), boxRed, 0.26, 0.24, 0);
    addProp(box, new THREE.CylinderGeometry(0.026, 0.026, 0.58, 10), boxWood, 0, 0.34, 0, 0, 0, Math.PI / 2);
    // mini hammer peeking out on the left side
    const miniHammer = new THREE.Group();
    addProp(miniHammer, new THREE.CylinderGeometry(0.02, 0.024, 0.34, 8), boxWood, 0, 0.17, 0);
    addProp(miniHammer, new THREE.BoxGeometry(0.18, 0.07, 0.065), steel, 0.02, 0.33, 0);
    miniHammer.position.set(-0.12, 0.14, -0.03);
    miniHammer.rotation.z = 0.28;
    box.add(miniHammer);
    // mini hand saw peeking out on the right side
    const miniSaw = new THREE.Group();
    addProp(miniSaw, new THREE.BoxGeometry(0.28, 0.11, 0.015), M(0xcbd5e1, { metalness: 0.5, roughness: 0.3 }), -0.05, 0.16, 0, 0, 0, -0.2);
    addProp(miniSaw, new THREE.BoxGeometry(0.12, 0.15, 0.04), M(0xb45309, { roughness: 0.6 }), 0.12, 0.12, 0, 0, 0, -0.15);
    miniSaw.position.set(0.06, 0.13, 0.03);
    miniSaw.rotation.z = -0.35;
    box.add(miniSaw);
    box.position.set(1.52, tableTopY, 2.74);
    box.rotation.y = -0.32;
    tableProps.add(box);

    // crusty artisan bread loaf
    const loaf = new THREE.Group();
    const crust = M(0xc97b32, { roughness: 0.52 });
    const scoreMat = M(0xf6dfb0, { roughness: 0.85 });
    addProp(loaf, new THREE.SphereGeometry(0.22, 16, 12), crust, 0, 0.13, 0).scale.set(1.42, 0.68, 0.84);
    [-0.12, 0, 0.12].forEach((sx) => {
      addProp(loaf, new THREE.BoxGeometry(0.032, 0.025, 0.19), scoreMat, sx, 0.265, 0, 0, 0.35, 0);
    });
    loaf.position.set(2.18, tableTopY, 3.04);
    loaf.rotation.y = -0.45;
    tableProps.add(loaf);

    // chocolate bar with 3x2 raised squares + red band
    const choc = new THREE.Group();
    const darkChoc = M(0x5b2e12, { roughness: 0.38 });
    const hiChoc = M(0x733c19, { roughness: 0.32 });
    addProp(choc, new THREE.BoxGeometry(0.38, 0.045, 0.22), darkChoc, 0, 0.024, 0);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        addProp(choc, new THREE.BoxGeometry(0.095, 0.025, 0.08), hiChoc, -0.11 + c * 0.11, 0.052, -0.05 + r * 0.1);
      }
    }
    addProp(choc, new THREE.BoxGeometry(0.11, 0.056, 0.232), M(0xc81e3a, { roughness: 0.5 }), -0.12, 0.03, 0);
    choc.position.set(1.7, tableTopY, 3.28);
    choc.rotation.y = 0.26;
    tableProps.add(choc);
  }

  scene.add(tableProps);

  shadowize(scene);
  floor.castShadow = false;

  function buildGiftMesh(tpl) {
    const g = new THREE.Group();
    const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      g.add(m);
      return m;
    };
    switch (tpl.shape) {
      case 'roses': {
        // Bouquet: paper cone, green leaves, five red roses, pink ribbon
        add(new THREE.ConeGeometry(0.5, 1.1, 12, 1, true), M(0xfdf2f8, { side: THREE.DoubleSide }), 0, 0.6, 0, Math.PI);
        add(new THREE.TorusGeometry(0.2, 0.06, 8, 16), M(0xec4899), 0, 0.45, 0, Math.PI / 2);
        [[-0.3, 1.2, 0.05], [0.3, 1.2, 0.05], [0, 1.3, -0.15]].forEach(([x, y, z]) =>
          add(new THREE.SphereGeometry(0.17, 8, 6), M(0x2f8a3c), x, y, z).scale.set(1, 0.5, 1.4)
        );
        [[0, 1.42, 0.08], [-0.24, 1.34, -0.05], [0.24, 1.34, -0.05], [-0.12, 1.3, 0.25], [0.14, 1.3, 0.24]].forEach(([x, y, z]) => {
          add(new THREE.SphereGeometry(0.16, 12, 10), M(0xdc2626), x, y, z);
          add(new THREE.TorusGeometry(0.1, 0.035, 6, 14), M(0xb91c1c), x, y + 0.1, z, Math.PI / 2);
        });
        break;
      }
      case 'sunflower': {
        add(new THREE.CylinderGeometry(0.34, 0.26, 0.45, 14), M(0xc2410c), 0, 0.22);
        add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 14), M(0x4a2f1c), 0, 0.45);
        add(new THREE.CylinderGeometry(0.035, 0.04, 0.9, 8), M(0x2f8a3c), 0, 0.9);
        add(new THREE.SphereGeometry(0.16, 8, 6), M(0x2f8a3c), 0.17, 0.8, 0, 0, 0, -0.5).scale.set(1.6, 0.4, 0.9);
        add(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18), M(0x5c3614), 0, 1.45, 0.02, Math.PI / 2 - 0.25);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          add(new THREE.SphereGeometry(0.11, 8, 6), M(0xfacc15), Math.cos(a) * 0.3, 1.45 + Math.sin(a) * 0.29, 0.05, 0, 0, a).scale.set(1.6, 0.6, 0.35);
        }
        break;
      }
      case 'gummy': {
        // A chunky, glossy gummy bear: thick and rounded, embossed (no painted face)
        const colors = [0x8fd14f, 0xfacc15, 0xf97316, 0xdc2626, 0xf472b6];
        const col = colors[Math.floor(Math.random() * colors.length)];
        const jelly = M(col, { roughness: 0.12, transparent: true, opacity: 0.86, emissive: col, emissiveIntensity: 0.18 });
        const blob = (r, x, y, z, sx = 1, sy = 1, sz = 0.62) => add(new THREE.SphereGeometry(r, 16, 12), jelly, x, y, z).scale.set(sx, sy, sz);
        blob(0.36, 0, 0.55, 0, 1.0, 1.12); // body
        blob(0.2, 0, 0.5, 0.12, 1.1, 1.0, 0.7); // belly
        blob(0.31, 0, 1.08, 0, 1.12, 0.95); // head
        blob(0.13, 0, 1.0, 0.17, 1.2, 0.85, 0.8); // snout
        [-1, 1].forEach((sd) => {
          blob(0.12, sd * 0.25, 1.3, 0, 1, 1, 0.7); // ears
          blob(0.13, sd * 0.28, 0.72, 0.12, 1.0, 1.25, 0.75); // arms hugging the tummy
          blob(0.16, sd * 0.2, 0.22, 0.1, 1.0, 1.1, 0.8); // feet
        });
        break;
      }
      case 'matcha': {
        // Iced matcha latte: clear cup, milk at the bottom, green matcha on top, ice and a straw
        add(new THREE.CylinderGeometry(0.36, 0.28, 1.05, 20), M(0xffffff, { transparent: true, opacity: 0.3, roughness: 0.08 }), 0, 0.53);
        add(new THREE.CylinderGeometry(0.33, 0.27, 0.45, 20), M(0xf8f4ea), 0, 0.26);
        add(new THREE.CylinderGeometry(0.34, 0.33, 0.12, 20), M(0xb5d98a), 0, 0.53);
        add(new THREE.CylinderGeometry(0.345, 0.335, 0.38, 20), M(0x6aa84f), 0, 0.78);
        [[-0.12, 0.98, 0.05, 0.3], [0.13, 0.96, -0.06, 0.8], [0.02, 1.0, 0.14, 1.2]].forEach(([x, y, z, r]) =>
          add(new THREE.BoxGeometry(0.15, 0.15, 0.15), M(0xe0f2fe, { transparent: true, opacity: 0.75, roughness: 0.05 }), x, y, z, r, r, 0)
        );
        add(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 10), M(0x2f8a3c), 0.1, 1.15, 0, 0, 0, -0.18);
        break;
      }
      case 'wateringCan': {
        const tin = M(0x14b8a6, { metalness: 0.2 });
        add(new THREE.CylinderGeometry(0.38, 0.38, 0.7, 18), tin, 0, 0.45);
        add(new THREE.CylinderGeometry(0.05, 0.07, 0.85, 8), tin, 0.55, 0.65, 0, 0, 0, -0.9);
        add(new THREE.CylinderGeometry(0.1, 0.05, 0.12, 10), tin, 0.88, 0.92, 0, 0, 0, -0.9);
        add(new THREE.TorusGeometry(0.26, 0.05, 8, 18, Math.PI), tin, -0.05, 0.85, 0, 0, 0, 0.2);
        add(new THREE.SphereGeometry(0.06, 6, 6), M(0x60a5fa), 1.0, 0.86, 0);
        add(new THREE.SphereGeometry(0.05, 6, 6), M(0x60a5fa), 1.08, 0.72, 0.05);
        break;
      }
      case 'bread': {
        // Japanese milk bread (shokupan): glossy domed top, soft cream crumb at the cut end,
        // with a slice lying on the board
        const crust = M(0xc56a24, { roughness: 0.32, emissive: 0x5a2a08, emissiveIntensity: 0.25 });
        const side = M(0xd48c42, { roughness: 0.6 });
        const crumb = M(0xfbecb8, { roughness: 0.95, emissive: 0xfbecb8, emissiveIntensity: 0.15 });
        add(new THREE.BoxGeometry(1.6, 0.08, 1.15), M(0xc89a62), 0, 0.04, 0); // board
        const loaf = new THREE.Group();
        const part = (geo, mat, x, y, z) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          loaf.add(m);
          return m;
        };
        part(new THREE.BoxGeometry(0.8, 0.5, 1.0), side, 0, 0.25, 0); // loaf body
        // Three puffy domes along the top; the front one is cut in half at the cut end
        const dome = (phiStart, phiLen) => new THREE.SphereGeometry(0.4, 24, 14, phiStart, phiLen, 0, Math.PI / 2);
        part(dome(0, Math.PI * 2), crust, 0, 0.5, -0.28).scale.set(1, 0.75, 0.62);
        part(dome(0, Math.PI * 2), crust, 0, 0.5, 0.1).scale.set(1, 0.8, 0.62);
        part(dome(Math.PI, Math.PI), crust, 0, 0.5, 0.5).scale.set(1, 0.8, 0.62);
        // Soft cream crumb on the cut end
        part(new THREE.BoxGeometry(0.72, 0.44, 0.02), crumb, 0, 0.27, 0.5);
        part(new THREE.CircleGeometry(0.38, 24, 0, Math.PI), crumb, 0, 0.49, 0.512).scale.set(1, 0.8, 1);
        loaf.position.set(-0.2, 0.08, -0.1);
        loaf.rotation.y = 0.5;
        g.add(loaf);
        // A slice lying in front, tipped up a little so the crumb shows
        const sliceShape = (w, h, k) => {
          const sh = new THREE.Shape();
          sh.moveTo(-w, 0);
          sh.lineTo(w, 0);
          sh.lineTo(w, h);
          sh.absellipse(0, h, w, w * k, 0, Math.PI, false);
          sh.lineTo(-w, 0);
          return sh;
        };
        const slice = new THREE.Group();
        const sc = new THREE.Mesh(new THREE.ExtrudeGeometry(sliceShape(0.3, 0.32, 0.75), { depth: 0.07, bevelEnabled: false }), side);
        const sf = new THREE.Mesh(new THREE.ExtrudeGeometry(sliceShape(0.26, 0.3, 0.72), { depth: 0.01, bevelEnabled: false }), crumb);
        sf.position.set(0, 0.03, 0.07);
        slice.add(sc, sf);
        slice.position.set(0.42, 0.13, 0.42);
        slice.rotation.set(-1.15, 0, -0.35);
        g.add(slice);
        break;
      }
      case 'truffles': {
        // A chocolate bar (owner, Dec 21: the old open box of truffles didn't read as
        // chocolate): upright, a grid of squares with a bite out of the top corner, the
        // bottom still in its red wrapper with a gold foil edge peeking out.
        const choc = M(0x5b2e12, { roughness: 0.35 });
        const chocHi = M(0x6f3a18, { roughness: 0.3 });
        const bar = new THREE.Group();
        bar.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.1), choc));
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 3; c++) {
            if (r === 3 && c === 2) continue; // the bite
            const sq = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.27, 0.06), chocHi);
            sq.position.set(-0.29 + c * 0.29, 0.47 - r * 0.31 + 0.0, 0.07);
            bar.add(sq);
          }
        }
        // crumbs where the bite was taken out of the top corner
        [[0.3, 0.6], [0.42, 0.5], [0.22, 0.66]].forEach(([x, y]) => {
          const crumb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), choc);
          crumb.position.set(x, y, 0.04);
          bar.add(crumb);
        });
        // wrapper over the bottom half, gold foil just above it
        const foil = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 0.13), M(0xe8b923, { metalness: 0.7, roughness: 0.25 }));
        foil.position.set(0, -0.05, 0);
        bar.add(foil);
        const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.62, 0.15), M(0xc81e3a, { roughness: 0.5 }));
        wrap.position.set(0, -0.38, 0);
        bar.add(wrap);
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.14, 0.16), M(0xf5d27a, { metalness: 0.4, roughness: 0.35 }));
        band.position.set(0, -0.38, 0);
        bar.add(band);
        const heart = new THREE.Shape();
        heart.moveTo(0, -0.06);
        heart.bezierCurveTo(-0.13, 0.03, -0.07, 0.13, 0, 0.06);
        heart.bezierCurveTo(0.07, 0.13, 0.13, 0.03, 0, -0.06);
        const hm = new THREE.Mesh(new THREE.ShapeGeometry(heart), M(0xc81e3a));
        hm.position.set(0, -0.38, 0.081);
        bar.add(hm);
        bar.position.set(0, 0.8, 0);
        bar.rotation.set(-0.12, 0, 0.12);
        g.add(bar);
        break;
      }
      case 'cookies': {
        // A little stack of chocolate chip cookies, one leaning up so the chips show
        const dough = M(0xd9a05b, { roughness: 0.8 });
        const chip = M(0x3b1e0a, { roughness: 0.5 });
        const cookie = (x, y, z, rx, rz) => {
          const c = new THREE.Group();
          c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 22), dough));
          [[0.18, 0.1], [-0.15, 0.2], [0.05, -0.2], [-0.22, -0.12], [0.26, -0.16], [0, 0.02], [-0.05, 0.3]].forEach(([cx, cz]) => {
            const ch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), chip);
            ch.position.set(cx, 0.05, cz);
            c.add(ch);
          });
          c.position.set(x, y, z);
          c.rotation.set(rx, 0, rz);
          g.add(c);
        };
        cookie(0, 0.06, 0, 0, 0);
        cookie(0.03, 0.17, 0.02, 0, 0.05);
        cookie(-0.02, 0.28, -0.01, 0, -0.04);
        cookie(0.05, 0.75, 0.15, 1.15, 0.1); // standing cookie facing you
        break;
      }
      case 'hammer': {
        // A claw hammer (owner, Dec 21: the old one didn't look like a hammer): tilted so
        // the outline reads, wooden handle with a red rubber grip, steel head with a round
        // striking face on one side and a curved split claw on the other.
        const h = new THREE.Group();
        const steel = M(0x8a9099, { metalness: 0.75, roughness: 0.28 });
        h.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 1.0, 12), M(0xd4a373, { roughness: 0.6 })));
        h.children[0].position.y = 0.35;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.6, 14), M(0xdc2626, { roughness: 0.7 }));
        grip.position.y = -0.38;
        h.add(grip);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8), M(0x1f2937, { roughness: 0.6 }));
        cap.position.y = -0.68;
        cap.scale.set(1, 0.5, 1);
        h.add(cap);
        // head: a block over the top of the handle
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.2), steel);
        head.position.set(0.05, 0.92, 0);
        h.add(head);
        // striking side: neck + round face
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 14), steel);
        neck.rotation.z = Math.PI / 2;
        neck.position.set(-0.25, 0.92, 0);
        h.add(neck);
        const face = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 18), M(0xb6bcc4, { metalness: 0.8, roughness: 0.2 }));
        face.rotation.z = Math.PI / 2;
        face.position.set(-0.4, 0.92, 0);
        h.add(face);
        // claw: two prongs that curve down and back from the far side of the head
        [-0.06, 0.06].forEach((z) => {
          for (let i = 0; i < 6; i++) {
            const a = (i / 5) * 1.25; // radians along the curve
            const seg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.09), steel);
            seg.position.set(0.28 + Math.sin(a) * 0.4, 0.92 - (1 - Math.cos(a)) * 0.4, z);
            seg.rotation.z = -a;
            seg.scale.setScalar(1 - i * 0.08);
            h.add(seg);
          }
        });
        h.scale.setScalar(1.2);
        h.position.set(0, 0.85, 0);
        h.rotation.set(0, -0.5, -0.3);
        g.add(h);
        break;
      }
      case 'saw': {
        // Hand saw: steel blade with teeth and a wooden handle
        const steel = M(0xcbd5e1, { metalness: 0.6, roughness: 0.3 });
        add(new THREE.BoxGeometry(1.25, 0.42, 0.03), steel, 0.15, 0.95, 0, 0, 0, -0.12);
        for (let i = 0; i < 11; i++) {
          add(new THREE.ConeGeometry(0.05, 0.1, 4), steel, -0.4 + i * 0.12, 0.72 - i * 0.012 * 1.2, 0, Math.PI, 0, -0.12);
        }
        add(new THREE.BoxGeometry(0.4, 0.5, 0.12), M(0xb45309), -0.6, 1.0);
        add(new THREE.TorusGeometry(0.1, 0.04, 6, 12), M(0x7c2d12), -0.6, 1.0, 0.04);
        break;
      }
    }
    return g;
  }

  const particles = createParticlePool(scene);
  let currentTpl = GIFTS[0];
  let currentMesh = null;
  let flyVelX = 0;
  let flyT = 0;
  let flySide = 'thy';
  let pendingReaction = null;
  let phase = 'ready';
  let score = 0;
  let streak = 0;
  let sorted = 0;
  let wrongCd = 0; // brief stumble after a wrong sort (stops blind L/R mashing)
  let startTime = 0;
  let rafId = 0;
  let alive = true;

  function disposeTree(obj) {
    if (!obj) return;
    obj.traverse((o) => {
      if (o.userData && o.userData.cozyOutline) return;
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => { if (m && m.dispose && !(m.userData && m.userData.shared)) m.dispose(); });
      }
    });
  }

  function spawnGift() {
    if (currentMesh) {
      scene.remove(currentMesh);
      disposeTree(currentMesh);
    }
    let next;
    do {
      next = GIFTS[Math.floor(Math.random() * GIFTS.length)];
    } while (next === currentTpl && GIFTS.length > 1);
    currentTpl = next;
    currentMesh = buildGiftMesh(currentTpl);
    currentMesh.position.set(0, table.scale.y < 1 ? 0.7 : 1.1, 2.4);
    currentMesh.scale.setScalar(0.01);
    shadowize(currentMesh, true, false);
    scene.add(currentMesh);
    flyVelX = 0;
    flyT = 0;
  }
  spawnGift();
  // Test hook (?debug=1): show one gift on the table, e.g. window.__hishers.show('hammer')
  if (new URLSearchParams(window.location.search).get('debug') === '1') {
    window.__hishers = {
      show(shape) {
        const tpl = GIFTS.find((x) => x.shape === shape);
        if (!tpl) return false;
        if (currentMesh) scene.remove(currentMesh);
        currentTpl = tpl;
        currentMesh = buildGiftMesh(tpl);
        currentMesh.position.set(0, table.scale.y < 1 ? 0.7 : 1.1, 2.4);
        shadowize(currentMesh, true, false);
        scene.add(currentMesh);
        flyVelX = 0;
        flyT = 0;
        return true;
      }
    };
  }

  // ------------------------------------------------------------ reactions
  // Happy: jump with both arms up, a little sway and floating hearts.
  // Sad: droop, frown, shake head, with a small rain cloud overhead.
  const reactState = {
    thy: { type: null, t: 0, baseScale: people.thy.scale.x, baseRotY: people.thy.rotation.y, baseY: people.thy.position.y },
    minh: { type: null, t: 0, baseScale: people.minh.scale.x, baseRotY: people.minh.rotation.y, baseY: people.minh.position.y }
  };
  const floaters = [];

  const emojiTexCache = new Map();
  function emojiSprite(char, size) {
    let tex = emojiTexCache.get(char);
    if (!tex) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g2 = c.getContext('2d');
      g2.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      g2.textAlign = 'center';
      g2.textBaseline = 'middle';
      g2.fillText(char, 64, 70);
      tex = new THREE.CanvasTexture(c);
      emojiTexCache.set(char, tex);
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(size, size, 1);
    return sp;
  }

  function headTop(p) {
    return p.position.y + ((p.userData.headY || 1.6) + 0.5) * p.scale.y;
  }

  function setFace(p, sad) {
    (p.userData.happyFace || []).forEach((m) => (m.visible = !sad));
    (p.userData.sadFace || []).forEach((m) => (m.visible = sad));
  }

  function resetPose(p, st) {
    p.position.y = st.baseY;
    p.rotation.set(0, st.baseRotY, 0);
    p.scale.setScalar(st.baseScale);
    (p.userData.arms || []).forEach((a) => (a.rotation.z = a.userData.rest));
  }

  function react(who, type) {
    const p = people[who];
    const st = reactState[who];
    resetPose(p, st);
    st.type = type;
    st.t = 0;
    setFace(p, type === 'sad');
    if (type === 'happy') {
      for (let i = 0; i < 4; i++) {
        const h = emojiSprite(['💖', '💕', '💗', '❤️'][i], 0.42);
        h.position.set(p.position.x + (i - 1.5) * 0.28, headTop(p) - 0.2, p.position.z + 0.3);
        scene.add(h);
        floaters.push({ sprite: h, life: 1.2 + i * 0.12, vx: (i - 1.5) * 0.25, vy: 1.4 + Math.random() * 0.5, kind: 'heart' });
      }
    } else {
      const cloud = emojiSprite('🌧️', 1.05);
      cloud.position.set(p.position.x, headTop(p) + 0.15, p.position.z + 0.3);
      scene.add(cloud);
      floaters.push({ sprite: cloud, life: 1.3, vx: 0, vy: 0, kind: 'cloud', owner: p });
    }
  }

  function animateReactions(dt) {
    ['thy', 'minh'].forEach((who) => {
      const p = people[who];
      const st = reactState[who];
      const arms = p.userData.arms || [];
      if (!st.type) return;
      st.t += dt;
      if (st.type === 'happy') {
        const k = Math.min(1, st.t / 0.9);
        p.position.y = st.baseY + Math.sin(Math.min(1, st.t / 0.55) * Math.PI) * 0.55;
        // Stay facing forward; just a little happy side-to-side sway
        p.rotation.y = st.baseRotY;
        p.rotation.z = Math.sin(st.t * 14) * 0.1 * Math.sin(k * Math.PI);
        const up = Math.sin(k * Math.PI); // raise then lower
        arms.forEach((a) => {
          a.rotation.z = a.userData.rest + a.userData.side * up * 2.5 + Math.sin(st.t * 22) * 0.15 * up;
        });
        if (k >= 1) {
          st.type = null;
          resetPose(p, st);
        }
      } else {
        const k = Math.min(1, st.t / 1.1);
        const droop = Math.sin(k * Math.PI);
        p.scale.set(st.baseScale * (1 + droop * 0.03), st.baseScale * (1 - droop * 0.08), st.baseScale);
        p.rotation.x = droop * 0.14;
        p.rotation.y = st.baseRotY + Math.sin(st.t * 18) * 0.28 * Math.max(0, 1 - st.t / 0.8);
        arms.forEach((a) => (a.rotation.z = a.userData.rest - a.userData.side * droop * 0.2));
        if (k >= 1) {
          st.type = null;
          resetPose(p, st);
          setFace(p, false);
        }
      }
    });

    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= dt;
      if (f.kind === 'heart') {
        f.sprite.position.x += f.vx * dt;
        f.sprite.position.y += f.vy * dt;
      } else {
        f.sprite.position.x = f.owner.position.x + Math.sin(f.life * 10) * 0.05;
      }
      f.sprite.material.opacity = Math.max(0, Math.min(1, f.life * 2));
      if (f.life <= 0) {
        scene.remove(f.sprite);
        f.sprite.material.dispose();
        floaters.splice(i, 1);
      }
    }
  }

  function choose(side) {
    if (phase !== 'playing' || !currentMesh || flyVelX !== 0 || wrongCd > 0) return;
    const correct = side === currentTpl.owner;
    flyVelX = side === 'thy' ? -1 : 1;
    flySide = side;
    flyT = 0;
    // Minh or Thy reacts (instead of showing points) when the gift lands in their arms
    pendingReaction = { side, type: correct ? 'happy' : 'sad' };

    if (correct) {
      sorted++;
      streak++;
      const mult = streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;
      const pts = Math.round(80 * mult);
      score += pts;
      shell.fx.sound.swish();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.heart(); }, 160);
      if (streak > 0 && streak % 5 === 0) setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.sparkle(true); }, 320);
    } else {
      streak = 0;
      wrongCd = 0.6;
      score = Math.max(0, score - 100);
      shell.fx.sound.swish();
      setTimeout(() => { if (alive && phase === 'playing') shell.fx.sound.oops(); }, 160);
    }
  }

  // ---- Gesture hints during the 3-2-1 (owner: "just do it for His & Hers. Timber as well") ----
  // 3 = roses on the table, a finger swipes left and they fly to Thy (she cheers);
  // 2 = bread, swipe right, it flies to Minh; 1 = no hint (owner: "the tap tutorial is
  // not needed"), just the last count. Demo only: no points.
  const hint = makeGestureHint(root);
  function demoGift(shape) {
    const tpl = GIFTS.find((g) => g.shape === shape);
    if (currentMesh) scene.remove(currentMesh);
    currentTpl = tpl;
    currentMesh = buildGiftMesh(tpl);
    currentMesh.position.set(0, table.scale.y < 1 ? 0.7 : 1.1, 2.4);
    currentMesh.scale.setScalar(0.01);
    shadowize(currentMesh, true, false);
    scene.add(currentMesh);
    flyVelX = 0;
    flyT = 0;
  }
  function demoSend(side, delay) {
    setTimeout(() => {
      if (!alive || phase !== 'ready' || !currentMesh || flyVelX !== 0) return;
      flySide = side;
      flyVelX = side === 'thy' ? -1 : 1;
      flyT = 0;
      pendingReaction = { side, type: 'happy' };
      shell.fx.sound.swish();
      setTimeout(() => { if (alive) shell.fx.sound.heart(); }, 160);
    }, delay);
  }
  function showHint(n) {
    if (n === 3) {
      demoGift('roses');
      hint.show('swipe-left');
      demoSend('thy', 620);
    } else if (n === 2) {
      demoGift('bread');
      hint.show('swipe-right');
      demoSend('minh', 620);
    } else if (n === 1) {
      hint.remove(); // no hint on the last count
    } else {
      hint.remove();
      if (flyVelX === 0) spawnGift(); // a fresh random gift to start
    }
  }

  shell.onStart(
    () => {
      phase = 'playing';
      startTime = performance.now();
      shell.fx.loop('waves', 1);
    },
    { stepMs: HINT_STEP_MS, onCount: showHint }
  );

  root.querySelector('#vs-thy').addEventListener('pointerdown', (e) => { e.preventDefault(); choose('thy'); });
  root.querySelector('#vs-minh').addEventListener('pointerdown', (e) => { e.preventDefault(); choose('minh'); });

  let swipe = null;
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (phase !== 'playing' || swipe) return;
    swipe = { id: e.pointerId, x: e.clientX };
    try { renderer.domElement.setPointerCapture(e.pointerId); } catch (_) {}
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!swipe || e.pointerId !== swipe.id) return;
    const dx = e.clientX - swipe.x;
    swipe = null;
    if (phase !== 'playing') return;
    if (Math.abs(dx) >= 30) choose(dx < 0 ? 'thy' : 'minh');
    // A plain tap picks by side: Thy sits on the left, Minh on the right.
    else choose(e.clientX < window.innerWidth / 2 ? 'thy' : 'minh');
  });
  renderer.domElement.addEventListener('pointercancel', (e) => {
    if (swipe && e.pointerId === swipe.id) swipe = null;
  });

  const onKey = (e) => {
    if (phase !== 'playing' || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') choose('thy');
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') choose('minh');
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
        if (flyT >= 1) {
          if (pendingReaction) react(pendingReaction.side, pendingReaction.type);
          pendingReaction = null;
          spawnGift();
        }
      } else {
        const s = currentMesh.scale.x + (1 - currentMesh.scale.x) * Math.min(1, dt * 12);
        currentMesh.scale.setScalar(s);
        currentMesh.position.y = (table.scale.y < 1 ? 0.7 : 1.1) + Math.sin(clock.elapsedTime * 3) * 0.05;
      }
    }

    if (wrongCd > 0) wrongCd = Math.max(0, wrongCd - dt);
    animateReactions(dt);
    camera.position.x = Math.sin(clock.elapsedTime * 0.4) * (portraitView ? 0.08 : 0.25);
    camera.lookAt(CAM_LOOK);

    if (phase === 'playing') {
      const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
      shell.setHud(score, `${streak}x`, left);
      if (left <= 0) {
        phase = 'finished';
        shell.complete(
          score,
          sorted
            ? ctx.lang === 'vi'
              ? `Valentine vui vẻ! Bạn đã chia ${sorted} món quà cho Thy & Minh!`
              : `Happy Valentine’s! You sorted ${sorted} gift${sorted === 1 ? '' : 's'} between Thy & Minh!`
            : ctx.lang === 'vi'
            ? 'Lần này chưa món quà nào đến đúng người!'
            : 'No gifts reached the right person this time!'
        );
        return;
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
