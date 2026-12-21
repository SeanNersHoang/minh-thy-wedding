// HomelessWilliams — The Sims-Style 3D Perspective Renderer (Three.js r169)
// Features sunlit yard, textured floors, real door/window wall cutouts,
// Sims wall cutaway modes (Full / Cutaway / Down), procedural 3D furniture,
// and smooth mouse + touch orbit/pan/zoom camera controls.

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
import { FLOOR_MATERIALS, FURNITURE_BY_ID, WINDOW_TYPES } from './catalog.js';
import { Build3D } from './build3d.js';
import { NEIGHBORS, BACK_NEIGHBORS, STREET, BACK_STREET, SIDE_FENCES, REAR_FENCE, OTHER_FENCES, OUR_FRONT, BACKYARD, NEIGHBOR_YARD } from './site.js';

const WALL_FULL_H = 8.5;
const WALL_CUT_H = 2.1;
const WALL_DOWN_H = 1.1;
const MIN_RADIUS = 16;
const MAX_RADIUS = 92; // far enough to see the neighbors and the street, no further

export class Render3D {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks;
    this.plan = null;
    this.selection = null;
    this.wallMode = 'cutaway'; // 'full' | 'cutaway' | 'down'
    this.active = false;

    // Spherical orbit camera state (world coordinates in feet; X=East, Y=Up, Z=South)
    this.target = new THREE.Vector3(21, 0, 8);
    this.theta = Math.PI * 0.84; // azimuth around Y — start looking from the backyard, where additions go
    this.phi = Math.PI * 0.28; // polar angle from Y+
    this.radius = 52;

    this.wallMeshes = []; // { group, normalX, normalZ, isExterior }
    this.pickables = [];
    this.textures = {};
    this.pointers = new Map();
    this.drag = null;
    this.pinch = null;
    this.needsRender = true;

    this._initScene();
    this.build = new Build3D(this, this.cb);
    this._bindEvents();
  }

  setTool(tool) {
    this.build.setTool(tool);
  }

  setBuildDepth(depth) {
    this.build.setBuildDepth(depth);
  }

  rotateBy(rad) {
    this.theta += rad;
    this._updateCamera();
    this._applyWallCutaway();
    this.needsRender = true;
  }

  panBy(dx, dy) {
    this._panByScreenDelta(dx, dy);
    this._updateCamera();
    this._applyWallCutaway();
    this.needsRender = true;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#DCEAF2');
    this.scene.fog = new THREE.Fog('#DCEAF2', 140, 340);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.5, 520);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.className = 'canvas-3d';
    this.container.appendChild(this.renderer.domElement);

    // Warm sunlit Sims lighting
    const hemi = new THREE.HemisphereLight('#FFFDF7', '#86A873', 0.85);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFF6E3', 1.25);
    sun.position.set(55, 78, 52);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 200;
    const d = 55;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight('#CFE4FF', 0.35);
    fill.position.set(-45, 35, -35);
    this.scene.add(fill);

    // Ground & Yard Group
    this.envGroup = new THREE.Group();
    this.scene.add(this.envGroup);
    this._buildYardEnvironment();

    // Dynamic House Group
    this.houseGroup = new THREE.Group();
    this.scene.add(this.houseGroup);

    this.raycaster = new THREE.Raycaster();
    this.resize();
    this._updateCamera();
  }

  _buildYardEnvironment() {
    // Lush lawn plane
    const lawnGeo = new THREE.PlaneGeometry(420, 440);
    const lawnMat = new THREE.MeshLambertMaterial({ color: '#9CC07A' });
    const lawn = new THREE.Mesh(lawnGeo, lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(20, -0.18, -40);
    lawn.receiveShadow = true;
    this.envGroup.add(lawn);

    // Our own concrete driveway to the garage and the front walk to the entry door (from the photos)
    const ourFlat = (r, color) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.h), new THREE.MeshLambertMaterial({ color }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(r.x + r.w / 2, -0.13, r.y + r.h / 2);
      m.receiveShadow = true;
      this.envGroup.add(m);
    };
    ourFlat(OUR_FRONT.driveway, '#C8CBC6');
    ourFlat(OUR_FRONT.walkway, '#D8D3C8');

    this._buildNeighborhood();

    this._buildBackyardToday();

    // Front-yard and street trees
    const treeCoords = [
      [-16, 47, 0.9],
      [7, 40.5, 0.7],
      [66, 47, 0.95],
    ];
    for (const [tx, tz, sc] of treeCoords) {
      const tree = this._makeTree(sc);
      tree.position.set(tx, -0.18, tz);
      this.envGroup.add(tree);
    }
  }

  _buildNeighborhood() {
    const flat = (w, d, color, x, z, y = -0.12) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ color }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      m.receiveShadow = true;
      this.envGroup.add(m);
      return m;
    };

    // Public street + sidewalk out front
    const roadLen = 260;
    flat(roadLen, STREET.sidewalkY2 - STREET.sidewalkY1, '#D9D5CC', 20, (STREET.sidewalkY1 + STREET.sidewalkY2) / 2, -0.11);
    flat(roadLen, STREET.roadY2 - STREET.roadY1, '#5B6168', 20, (STREET.roadY1 + STREET.roadY2) / 2, -0.12);
    const midZ = (STREET.roadY1 + STREET.roadY2) / 2;
    for (let x = -100; x < 140; x += 12) flat(6, 0.45, '#F2D46B', x, midZ, -0.1);
    // curb
    const curb = new THREE.Mesh(new THREE.BoxGeometry(roadLen, 0.5, 0.5), new THREE.MeshLambertMaterial({ color: '#BDB8AE' }));
    curb.position.set(20, 0.05, STREET.roadY1);
    this.envGroup.add(curb);
    this.envGroup.add(this._flatLabel(STREET.label + ' \u00B7 NO BUILDING', 21, midZ, 30, '#FFFFFF'));

    // Neighbor houses, rebuilt from the reference photos: stucco walls, hipped/gabled roofs,
    // front porch, windows, driveway and lawn.
    for (const n of NEIGHBORS) {
      this.envGroup.add(this._makeNeighborHouse(n));
      if (n.driveway) flat(n.driveway.w, n.driveway.h, '#C8CBC6', n.driveway.x + n.driveway.w / 2, n.driveway.y + n.driveway.h / 2, -0.13);
      if (n.lawn) flat(n.lawn.w, n.lawn.h, '#93B872', n.lawn.x + n.lawn.w / 2, n.lawn.y + n.lawn.h / 2, -0.14);
      this.envGroup.add(this._flatLabel(n.label + ' \u00B7 NO BUILDING', n.x + n.w / 2, n.y - 3, 24, '#7A6F62'));
    }

    // The three houses behind the back fence, and the street they face
    for (const n of BACK_NEIGHBORS) {
      this.envGroup.add(this._makeNeighborHouse(n));
      this.envGroup.add(this._flatLabel(n.label, n.x + n.w / 2, n.y + n.h + 4, 22, '#7A6F62'));
      flat(12, n.y - BACK_STREET.sidewalkY2, '#C8CBC6', n.x + n.w - 8, (n.y + BACK_STREET.sidewalkY2) / 2, -0.13);
    }
    flat(roadLen, BACK_STREET.sidewalkY2 - BACK_STREET.sidewalkY1, '#D9D5CC', 20, (BACK_STREET.sidewalkY1 + BACK_STREET.sidewalkY2) / 2, -0.11);
    flat(roadLen, BACK_STREET.roadY2 - BACK_STREET.roadY1, '#5B6168', 20, (BACK_STREET.roadY1 + BACK_STREET.roadY2) / 2, -0.12);

    // Over-the-fence structures and trees in the neighbors' yards
    for (const st of NEIGHBOR_YARD.structures) this.envGroup.add(this._makeYardStructure(st));
    for (const t of NEIGHBOR_YARD.trees) this.envGroup.add(this._makeSiteTree(t));

    // Wood fences on the property lines
    const fenceMat = new THREE.MeshLambertMaterial({ color: '#B89C78' });
    const addFence = (len, x, z, alongX) => {
      const fence = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len : 0.35, 5.5, alongX ? 0.35 : len), fenceMat);
      fence.position.set(x, 2.6, z);
      fence.castShadow = true;
      this.envGroup.add(fence);
    };
    for (const f of SIDE_FENCES) addFence(f.y2 - f.y1, f.x, (f.y1 + f.y2) / 2, false);
    for (const f of OTHER_FENCES) addFence(f.y2 - f.y1, f.x, (f.y1 + f.y2) / 2, false);
    addFence(REAR_FENCE.x2 - REAR_FENCE.x1, (REAR_FENCE.x1 + REAR_FENCE.x2) / 2, REAR_FENCE.y, true);
  }

  // What is in the backyard today: the concrete pad, the dirt garden, the shed at the back, trees and shrubs
  _buildBackyardToday() {
    const pad = (r, color, y) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.h), new THREE.MeshLambertMaterial({ color }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(r.x + r.w / 2, y, r.y + r.h / 2);
      m.receiveShadow = true;
      this.envGroup.add(m);
    };
    pad(BACKYARD.concrete, '#D3CEC3', -0.15);
    pad(BACKYARD.dirt, '#9C7F5E', -0.16);
    this.envGroup.add(this._makeYardStructure({ ...BACKYARD.shed, kind: 'shed' }));
    this.envGroup.add(this._flatLabel('SHED', BACKYARD.shed.x + BACKYARD.shed.w / 2, BACKYARD.shed.y + BACKYARD.shed.h + 1.6, 6, '#6B5A45'));
    for (const t of BACKYARD.trees) this.envGroup.add(this._makeSiteTree(t));
    const h = BACKYARD.hedge;
    const shrubMat = new THREE.MeshLambertMaterial({ color: '#557F48' });
    for (let z = h.y + 1.5; z < h.y + h.h; z += 3) {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 1), shrubMat);
      b.position.set(h.x + h.w / 2, 1.2, z);
      b.scale.y = 0.9;
      b.castShadow = true;
      this.envGroup.add(b);
    }
  }

  // Shed, greenhouse or pergola seen in a yard
  _makeYardStructure(st) {
    const g = new THREE.Group();
    const cx = st.x + st.w / 2;
    const cz = st.y + st.h / 2;
    if (st.kind === 'pergola') {
      const wood = new THREE.MeshLambertMaterial({ color: '#8A6A4C' });
      for (const [px, pz] of [[st.x + 0.4, st.y + 0.4], [st.x + st.w - 0.4, st.y + 0.4], [st.x + 0.4, st.y + st.h - 0.4], [st.x + st.w - 0.4, st.y + st.h - 0.4]]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8, 0.5), wood);
        post.position.set(px, 4, pz);
        post.castShadow = true;
        g.add(post);
      }
      for (let x = st.x; x <= st.x + st.w; x += 1.4) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.5, st.h + 1), wood);
        slat.position.set(x, 8.2, cz);
        slat.castShadow = true;
        g.add(slat);
      }
    } else if (st.kind === 'greenhouse') {
      const glassMat = new THREE.MeshLambertMaterial({ color: '#BFDDE3', transparent: true, opacity: 0.75 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(st.w, 6, st.h), glassMat);
      body.position.set(cx, 3, cz);
      g.add(body);
    } else {
      // garden shed: walls + low gable roof
      const H = 7;
      const body = new THREE.Mesh(new THREE.BoxGeometry(st.w, H, st.h), new THREE.MeshLambertMaterial({ color: '#8E8A80' }));
      body.position.set(cx, H / 2, cz);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      const shape = new THREE.Shape();
      shape.moveTo(-st.w / 2 - 0.5, 0);
      shape.lineTo(st.w / 2 + 0.5, 0);
      shape.lineTo(0, 2.2);
      shape.closePath();
      const roof = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: st.h + 1, bevelEnabled: false }),
        new THREE.MeshLambertMaterial({ color: '#56616B' })
      );
      roof.position.set(cx, H, st.y - 0.5);
      roof.castShadow = true;
      g.add(roof);
      const door = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 0.2), new THREE.MeshLambertMaterial({ color: '#6E6A62' }));
      door.position.set(cx, 3, st.y + st.h + 0.1);
      g.add(door);
    }
    g.position.y = -0.18;
    return g;
  }

  // A real tree from the photos: round canopy, a palm, or a purple maple
  _makeSiteTree(t) {
    const g = new THREE.Group();
    if (t.kind === 'palm') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, t.h, 7), new THREE.MeshLambertMaterial({ color: '#8C7458' }));
      trunk.position.y = t.h / 2;
      trunk.castShadow = true;
      g.add(trunk);
      const frondMat = new THREE.MeshLambertMaterial({ color: '#5F8F45', side: THREE.DoubleSide });
      for (let i = 0; i < 8; i += 1) {
        const frond = new THREE.Mesh(new THREE.PlaneGeometry(1.4, t.r * 1.6), frondMat);
        frond.position.set(0, t.h, 0);
        frond.rotation.order = 'YXZ';
        frond.rotation.y = (i / 8) * Math.PI * 2;
        frond.rotation.x = -Math.PI / 2 + 0.55;
        frond.translateY(t.r * 0.75);
        frond.castShadow = true;
        g.add(frond);
      }
    } else {
      const trunkH = t.h * 0.42;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.65, trunkH, 7), new THREE.MeshLambertMaterial({ color: '#6E5240' }));
      trunk.position.y = trunkH / 2;
      trunk.castShadow = true;
      g.add(trunk);
      const color = t.kind === 'maple' ? '#6E3B4E' : '#58884C';
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(t.r, 1), new THREE.MeshLambertMaterial({ color }));
      crown.position.y = t.h - t.r * 0.8;
      crown.scale.y = 0.85;
      crown.castShadow = true;
      g.add(crown);
      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(t.r * 0.7, 1), new THREE.MeshLambertMaterial({ color: t.kind === 'maple' ? '#80485C' : '#6A9B5B' }));
      crown2.position.set(t.r * 0.45, t.h - t.r * 1.1, t.r * 0.3);
      crown2.castShadow = true;
      g.add(crown2);
    }
    g.position.set(t.x, -0.18, t.y);
    return g;
  }

  // A hipped roof over an x/z rectangle: ridge along the longer side, all four sides slope down.
  _hipRoofGeometry(x0, z0, x1, z1, h) {
    const w = x1 - x0;
    const d = z1 - z0;
    const v = [];
    const tri = (a, b, c) => v.push(...a, ...b, ...c);
    const quad = (a, b, c, e) => {
      tri(a, b, c);
      tri(a, c, e);
    };
    if (w >= d) {
      const zc = (z0 + z1) / 2;
      const r0 = [x0 + d / 2, h, zc];
      const r1 = [x1 - d / 2, h, zc];
      quad([x0, 0, z1], [x1, 0, z1], r1, r0); // front slope
      quad([x1, 0, z0], [x0, 0, z0], r0, r1); // back slope
      tri([x0, 0, z0], [x0, 0, z1], r0); // west hip
      tri([x1, 0, z1], [x1, 0, z0], r1); // east hip
    } else {
      const xc = (x0 + x1) / 2;
      const r0 = [xc, h, z0 + w / 2];
      const r1 = [xc, h, z1 - w / 2];
      quad([x1, 0, z1], [x1, 0, z0], r0, r1); // east slope
      quad([x0, 0, z0], [x0, 0, z1], r1, r0); // west slope
      tri([x0, 0, z1], [x1, 0, z1], r1); // front hip
      tri([x1, 0, z0], [x0, 0, z0], r0); // back hip
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    return geo;
  }

  _makeNeighborHouse(n) {
    const g = new THREE.Group();
    const wallMat = new THREE.MeshLambertMaterial({ color: n.wall });
    const blockRoofMat = new THREE.MeshLambertMaterial({ color: n.roof, side: THREE.DoubleSide });
    const roofMat = blockRoofMat;
    const trimMat = new THREE.MeshLambertMaterial({ color: n.trim || '#FFFFFF' });
    const glass = new THREE.MeshLambertMaterial({ color: '#9FBFCF' });
    const H = n.wallH || 9;
    const over = 1.2;

    for (const b of n.blocks) {
      const H = b.wallH || n.wallH || 9;
      const roofMat = b.roofColor ? new THREE.MeshLambertMaterial({ color: b.roofColor, side: THREE.DoubleSide }) : blockRoofMat;
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, H, b.h), wallMat);
      body.position.set(b.x + b.w / 2, H / 2, b.y + b.h / 2);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      // white fascia under the roof edge
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(b.w + over * 2, 0.6, b.h + over * 2), trimMat);
      fascia.position.set(b.x + b.w / 2, H - 0.1, b.y + b.h / 2);
      g.add(fascia);

      let roof;
      if (b.roof === 'gable') {
        // ridge runs front-to-back; the gable end faces the back yard
        const shape = new THREE.Shape();
        shape.moveTo(-b.w / 2 - over, 0);
        shape.lineTo(b.w / 2 + over, 0);
        shape.lineTo(0, b.roofH);
        shape.closePath();
        roof = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: b.h + over * 2, bevelEnabled: false }), roofMat);
        roof.position.set(b.x + b.w / 2, H + 0.2, b.y - over);
      } else {
        roof = new THREE.Mesh(this._hipRoofGeometry(b.x - over, b.y - over, b.x + b.w + over, b.y + b.h + over, b.roofH), roofMat);
        roof.position.y = H + 0.2;
      }
      roof.castShadow = true;
      g.add(roof);
    }

    // Windows on both long faces of the main block (one row per story), front door on the street side
    const main = n.blocks[0];
    const north = n.streetSide === 'north';
    const front = north ? main : n.blocks.reduce((a, b) => (b.y + b.h > a.y + a.h ? b : a));
    const streetZ = north ? front.y - 0.12 : front.y + front.h + 0.12;
    const yardZ = north ? main.y + main.h + 0.12 : main.y - 0.12;
    const stories = H > 14 ? [5, 14] : [5];
    for (const z of [streetZ, yardZ]) {
      for (const wy of stories) {
        for (const wx of n.windows || []) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(5, 4.2, 0.25), trimMat);
          frame.position.set(wx, wy, z);
          g.add(frame);
          const win = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 0.3), glass);
          win.position.set(wx, wy, z + (north === (z === streetZ) ? -0.05 : 0.05));
          g.add(win);
        }
      }
    }
    const fz = streetZ;
    if (n.door) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7, 0.3), new THREE.MeshLambertMaterial({ color: '#5A4A3C' }));
      door.position.set(n.door.x, 3.5, fz + 0.05);
      g.add(door);
    }
    if (n.deck) {
      const d = n.deck;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(d.w, 1.2, d.h), new THREE.MeshLambertMaterial({ color: '#9B7350' }));
      deck.position.set(d.x + d.w / 2, 0.6, d.y + d.h / 2);
      deck.castShadow = true;
      deck.receiveShadow = true;
      g.add(deck);
    }
    // Side windows on the wall that faces this house, so the neighbor reads as lived-in from the backyard
    const facingX = n.id === 'west' ? n.x + n.w + 0.12 : n.x - 0.12;
    const sideBlock = n.blocks[0];
    for (let z = sideBlock.y + 6; n.id !== undefined && !north && z < sideBlock.y + sideBlock.h - 3; z += 10) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3, 3.6), glass);
      win.position.set(facingX, 5.2, z);
      g.add(win);
    }
    // Porch / entry stoop with posts
    if (n.porch) {
      const p = n.porch;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.6, p.h), new THREE.MeshLambertMaterial({ color: '#CFC8BC' }));
      slab.position.set(p.x + p.w / 2, 0.3, p.y + p.h / 2);
      slab.receiveShadow = true;
      g.add(slab);
      for (const px of [p.x + 0.4, p.x + p.w - 0.4]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, H - 0.6, 0.5), trimMat);
        post.position.set(px, (H - 0.6) / 2 + 0.6, p.y + p.h - 0.4);
        post.castShadow = true;
        g.add(post);
      }
      const cover = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.8, 0.4, p.h + 0.6), roofMat);
      cover.position.set(p.x + p.w / 2, H + 0.1, p.y + p.h / 2);
      cover.castShadow = true;
      g.add(cover);
    }
    g.position.y = -0.18;
    return g;
  }

  _flatLabel(text, x, z, widthFt, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.font = '700 50px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 512, 50);
    const tex = new THREE.CanvasTexture(canvas);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(widthFt, (widthFt * 96) / 1024),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = Math.PI; // reads the right way up from the default backyard view
    m.position.set(x, -0.04, z);
    return m;
  }

  _makeTree(scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45 * scale, 0.65 * scale, 4.2 * scale, 7),
      new THREE.MeshLambertMaterial({ color: '#7D5C43' })
    );
    trunk.position.y = 2.1 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const foliageMat = new THREE.MeshLambertMaterial({ color: '#5E9152' });
    const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2 * scale, 1), foliageMat);
    f1.position.y = 5.6 * scale;
    f1.castShadow = true;
    g.add(f1);

    const f2 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(2.3 * scale, 1),
      new THREE.MeshLambertMaterial({ color: '#6FA461' })
    );
    f2.position.set(1.3 * scale, 4.9 * scale, 0.8 * scale);
    f2.castShadow = true;
    g.add(f2);
    return g;
  }

  _getFloorTexture(key) {
    if (this.textures[key]) return this.textures[key];
    const spec = FLOOR_MATERIALS[key] || FLOOR_MATERIALS.hardwood;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = spec.base;
    ctx.fillRect(0, 0, 128, 128);

    if (key === 'hardwood' || key === 'deck') {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = key === 'deck' ? 3 : 2;
      for (let y = 0; y < 128; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(128, y);
        ctx.stroke();
      }
    } else if (key === 'tile' || key === 'tile_warm' || key === 'pavers') {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 2;
      for (let i = 0; i <= 128; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 128);
        ctx.moveTo(0, i);
        ctx.lineTo(128, i);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = spec.accent;
      for (let i = 0; i < 80; i += 1) {
        ctx.fillRect((i * 37) % 128, (i * 53) % 128, 2, 2);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textures[key] = tex;
    return tex;
  }

  setActive(active) {
    this.active = active;
    if (active) {
      this.resize();
      if (this.plan) this.rebuild(this.plan, false);
      this._renderLoop();
    }
  }

  setWallMode(mode) {
    this.wallMode = mode;
    this._applyWallCutaway();
    this.needsRender = true;
  }

  setCameraPreset(preset) {
    if (preset === 'se') {
      this.theta = Math.PI * 0.24;
      this.phi = Math.PI * 0.29;
    } else if (preset === 'sw') {
      this.theta = -Math.PI * 0.24;
      this.phi = Math.PI * 0.29;
    } else if (preset === 'ne') {
      this.theta = Math.PI * 0.76;
      this.phi = Math.PI * 0.29;
    } else if (preset === 'nw') {
      this.theta = -Math.PI * 0.76;
      this.phi = Math.PI * 0.29;
    } else if (preset === 'top') {
      this.phi = 0.08;
    }
    this._updateCamera();
    this._applyWallCutaway();
    this.needsRender = true;
  }

  zoomBy(factor) {
    this.radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, this.radius / factor));
    this._updateCamera();
    this.needsRender = true;
  }

  setSelection(sel) {
    this.selection = sel;
    if (this.active && this.plan) {
      this.rebuild(this.plan, false);
    }
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.needsRender = true;
  }

  rebuild(plan, recenter = false) {
    this.plan = plan;
    // Dispose previous house meshes
    while (this.houseGroup.children.length > 0) {
      const child = this.houseGroup.children.pop();
      this.houseGroup.remove(child);
    }
    this.wallMeshes = [];
    this.pickables = [];

    if (!plan) return;

    // Calculate center for camera recenter
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    // 1. Floors & foundation slab
    for (const r of plan.rooms) {
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.w);
      minZ = Math.min(minZ, r.y);
      maxZ = Math.max(maxZ, r.y + r.h);

      const isSel = this.selection?.kind === 'room' && this.selection?.id === r.id;
      const baseTex = this._getFloorTexture(r.floor || 'hardwood').clone();
      baseTex.needsUpdate = true;
      baseTex.repeat.set(Math.max(1, r.w / 4), Math.max(1, r.h / 4));

      const slabH = r.type === 'patio' ? 0.35 : 0.45;
      const floorMat = new THREE.MeshLambertMaterial({
        map: baseTex,
        color: isSel ? '#BCE8D6' : r.isNew ? '#F5FFF9' : '#FFFFFF',
      });
      const floor = new THREE.Mesh(new THREE.BoxGeometry(r.w, slabH, r.h), floorMat);
      floor.position.set(r.x + r.w / 2, slabH / 2 - 0.25, r.y + r.h / 2);
      floor.receiveShadow = true;
      floor.userData = { pickKind: 'room', pickId: r.id };
      this.houseGroup.add(floor);
      this.pickables.push(floor);

      // Highlight trim for selected room or new addition floor edge
      if (isSel || r.isNew) {
        const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(r.w + 0.04, 0.08, r.h + 0.04));
        const edgeMat = new THREE.LineBasicMaterial({ color: isSel ? '#E05D38' : '#1F7A5C' });
        const line = new THREE.LineSegments(edgeGeo, edgeMat);
        line.position.set(r.x + r.w / 2, 0.24, r.y + r.h / 2);
        this.houseGroup.add(line);
      }
    }

    if (recenter && Number.isFinite(minX)) {
      // Frame the house AND the backyard build area, so there's room to build in view
      const depth = this.build?.buildDepth || 20;
      minZ = Math.min(minZ, 2.5 - depth);
      minX = Math.min(minX, 0);
      maxX = Math.max(maxX, 42.5);
      // look a little behind the middle of the house, toward the backyard
      this.target.set((minX + maxX) / 2, 0, 2.5 + Math.min(4, (maxZ - 34) / 2));
      const span = Math.max(maxX - minX, maxZ - minZ) * 1.12; // wide enough to see the neighbors on both sides
      const portraitBoost = this.camera.aspect < 0.85 ? Math.min(1.85, 0.92 / Math.max(0.42, this.camera.aspect)) : 1;
      this.radius = Math.min(MAX_RADIUS, Math.max(36, span * 1.18 * portraitBoost));
      this._updateCamera();
    }

    // 2. Walls with real cutouts for doors & windows
    for (const w of plan.walls) {
      const wallDoors = plan.doors.filter((d) => d.wallId === w.id);
      const wallWins = plan.windows.filter((win) => win.wallId === w.id);
      this._buildWall3D(w, wallDoors, wallWins);
    }

    // 3. Furniture
    for (const f of plan.furniture) {
      const mesh = this._buildFurniture3D(f);
      if (mesh) {
        this.houseGroup.add(mesh);
      }
    }

    this._applyWallCutaway();
    this.build?.afterRebuild();
    this.needsRender = true;
  }

  _buildWall3D(w, doors, windows) {
    const dx = w.x2 - w.x1;
    const dz = w.y2 - w.y1;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;

    const thick = w.kind === 'exterior' ? 0.52 : 0.34;
    const angle = Math.atan2(dz, dx);
    const isSel = this.selection?.kind === 'wall' && this.selection?.id === w.id;

    // Collect openings along [0, len]
    const openings = [];
    for (const d of doors) {
      const h = d.type === 'garage' ? 7.2 : 7.0;
      openings.push({
        kind: 'door',
        item: d,
        start: Math.max(0.15, d.offset - d.width / 2),
        end: Math.min(len - 0.15, d.offset + d.width / 2),
        bottom: 0,
        top: h,
      });
    }
    for (const win of windows) {
      const spec = WINDOW_TYPES[win.type] || WINDOW_TYPES.standard;
      openings.push({
        kind: 'window',
        item: win,
        start: Math.max(0.15, win.offset - win.width / 2),
        end: Math.min(len - 0.15, win.offset + win.width / 2),
        bottom: spec.sill,
        top: Math.min(WALL_FULL_H - 0.6, spec.sill + spec.height),
      });
    }
    openings.sort((a, b) => a.start - b.start);

    const wallColor = isSel
      ? '#E05D38'
      : w.isNew
      ? '#E6F4EE'
      : w.kind === 'exterior'
      ? '#F2EFE8'
      : '#FAF8F4';
    const topCapColor = w.isNew ? '#1F7A5C' : '#64707D';

    const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
    const capMat = new THREE.MeshLambertMaterial({ color: topCapColor });

    // Create two containers per wall: base (always visible up to cut height) and upper (toggled in cutaway/down)
    const wallGroup = new THREE.Group();
    wallGroup.position.set(w.x1, 0.2, w.y1);
    wallGroup.rotation.y = -angle;

    const lowerGroup = new THREE.Group();
    const upperGroup = new THREE.Group();
    wallGroup.add(lowerGroup);
    wallGroup.add(upperGroup);

    const addSeg = (x0, x1, y0, y1) => {
      const segW = x1 - x0;
      const segH = y1 - y0;
      if (segW < 0.05 || segH < 0.05) return;

      // Split horizontally at WALL_CUT_H so cutaway mode looks super crisp!
      if (y0 < WALL_CUT_H) {
        const lowTop = Math.min(y1, WALL_CUT_H);
        const lowH = lowTop - y0;
        if (lowH > 0.04) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(segW, lowH, thick), wallMat);
          m.position.set((x0 + x1) / 2, y0 + lowH / 2, 0);
          m.castShadow = true;
          m.receiveShadow = true;
          lowerGroup.add(m);
        }
      }
      if (y1 > WALL_CUT_H) {
        const upBot = Math.max(y0, WALL_CUT_H);
        const upH = y1 - upBot;
        if (upH > 0.04) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(segW, upH, thick), wallMat);
          m.position.set((x0 + x1) / 2, upBot + upH / 2, 0);
          m.castShadow = true;
          m.receiveShadow = true;
          upperGroup.add(m);
        }
      }
    };

    let cursor = 0;
    for (const op of openings) {
      if (op.start > cursor) {
        addSeg(cursor, op.start, 0, WALL_FULL_H);
      }
      // Sill below window
      if (op.bottom > 0.05) {
        addSeg(op.start, op.end, 0, op.bottom);
      }
      // Header above door/window
      if (op.top < WALL_FULL_H - 0.05) {
        addSeg(op.start, op.end, op.top, WALL_FULL_H);
      }

      // Add architectural window or door detail mesh
      const opW = op.end - op.start;
      const opMid = (op.start + op.end) / 2;
      if (op.kind === 'window') {
        const winH = op.top - op.bottom;
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(opW - 0.16, winH - 0.16, 0.1),
          new THREE.MeshPhongMaterial({ color: '#9BD4EC', transparent: true, opacity: 0.45, shininess: 90 })
        );
        glass.position.set(opMid, op.bottom + winH / 2, 0);
        upperGroup.add(glass);

        const sill = new THREE.Mesh(
          new THREE.BoxGeometry(opW + 0.12, 0.14, thick + 0.16),
          new THREE.MeshLambertMaterial({ color: '#FFFFFF' })
        );
        sill.position.set(opMid, op.bottom + 0.05, 0);
        upperGroup.add(sill);
      } else if (op.kind === 'door') {
        const d = op.item;
        const isGarage = d.type === 'garage';
        const isSliding = d.type === 'sliding';
        const isSelDoor = this.selection?.kind === 'door' && this.selection?.id === d.id;
        const leafMat = isSliding
          ? new THREE.MeshPhongMaterial({ color: isSelDoor ? '#E87A56' : '#9BD4EC', transparent: true, opacity: 0.45 })
          : new THREE.MeshLambertMaterial({
              color: isSelDoor ? '#E87A56' : isGarage ? '#E3E0D9' : d.type === 'entry' ? '#4A5D4E' : '#966D47',
            });
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.14, op.top - 0.1, 0.14), leafMat);
        leaf.userData = { pickKind: 'door', pickId: d.id };
        this.pickables.push(leaf);
        if (isGarage || isSliding || d.type === 'closet') {
          leaf.position.set(opMid, op.top / 2, 0);
          upperGroup.add(leaf);
        } else {
          // Honor both swing (in/out) and hinge (left/right) in 3D!
          const hingeRight = d.hinge === 1;
          const swingDir = d.swing >= 0 ? 1 : -1;
          const pivot = new THREE.Group();
          if (hingeRight) {
            pivot.position.set(op.end - 0.08, 0, 0);
            pivot.rotation.y = swingDir > 0 ? 0.55 : -0.55;
            leaf.position.set(-(opW - 0.14) / 2, op.top / 2, 0);
          } else {
            pivot.position.set(op.start + 0.08, 0, 0);
            pivot.rotation.y = swingDir > 0 ? -0.55 : 0.55;
            leaf.position.set((opW - 0.14) / 2, op.top / 2, 0);
          }
          pivot.add(leaf);
          upperGroup.add(pivot);
        }
      }
      cursor = Math.max(cursor, op.end);
    }

    if (cursor < len) {
      addSeg(cursor, len, 0, WALL_FULL_H);
    }

    // Crisp wall top cap strip
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(len + thick * 0.5, 0.1, thick + 0.02), capMat);
    topCap.position.set(len / 2, WALL_FULL_H + 0.04, 0);
    upperGroup.add(topCap);

    const cutCap = new THREE.Mesh(new THREE.BoxGeometry(len + thick * 0.4, 0.08, thick + 0.02), capMat);
    cutCap.position.set(len / 2, WALL_CUT_H + 0.03, 0);
    lowerGroup.add(cutCap);

    this.houseGroup.add(wallGroup);

    const midX = (w.x1 + w.x2) / 2;
    const midZ = (w.y1 + w.y2) / 2;
    this.wallMeshes.push({
      wallGroup,
      lowerGroup,
      upperGroup,
      cutCap,
      midX,
      midZ,
      isExterior: w.kind === 'exterior',
    });
  }

  _applyWallCutaway() {
    // Camera direction vector from house center to camera
    const camDirX = this.camera.position.x - this.target.x;
    const camDirZ = this.camera.position.z - this.target.z;

    for (const wm of this.wallMeshes) {
      if (this.wallMode === 'full') {
        wm.upperGroup.visible = true;
        wm.lowerGroup.scale.y = 1;
        wm.cutCap.visible = false;
      } else if (this.wallMode === 'down') {
        wm.upperGroup.visible = false;
        wm.lowerGroup.scale.y = WALL_DOWN_H / WALL_CUT_H;
        wm.cutCap.visible = true;
      } else {
        // Sims Cutaway: hide upper walls on the camera-facing side of the house!
        const relX = wm.midX - this.target.x;
        const relZ = wm.midZ - this.target.z;
        const dot = relX * camDirX + relZ * camDirZ;
        const shouldCut = dot > -60 || !wm.isExterior;
        wm.upperGroup.visible = !shouldCut;
        wm.lowerGroup.scale.y = 1;
        wm.cutCap.visible = shouldCut;
      }
    }
  }

  _buildFurniture3D(f) {
    const spec = FURNITURE_BY_ID[f.catalogId];
    if (!spec) return null;
    const isSel = this.selection?.kind === 'furniture' && this.selection?.id === f.id;

    const g = new THREE.Group();
    g.position.set(f.x, 0.22, f.y);
    g.rotation.y = -(f.rot * Math.PI) / 180;

    const mainMat = new THREE.MeshLambertMaterial({ color: isSel ? '#E87A56' : spec.color });
    const accMat = new THREE.MeshLambertMaterial({ color: spec.accent });
    const woodMat = new THREE.MeshLambertMaterial({ color: '#7D5B3B' });
    const whiteMat = new THREE.MeshLambertMaterial({ color: '#F6F7F8' });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = h > 0.2;
      m.receiveShadow = true;
      m.userData = { pickKind: 'furniture', pickId: f.id };
      g.add(m);
      this.pickables.push(m);
      return m;
    };

    switch (spec.shape) {
      case 'bed': {
        // Bed frame + mattress + duvet + headboard + pillows
        addBox(spec.w, 0.65, spec.d, 0, 0.45, 0, woodMat);
        addBox(spec.w - 0.2, 0.75, spec.d - 0.2, 0, 1.1, 0, accMat);
        addBox(spec.w - 0.15, 0.42, spec.d * 0.65, 0, 1.48, spec.d * 0.16, mainMat);
        addBox(spec.w, 3.1, 0.32, 0, 1.55, -spec.d / 2 + 0.16, woodMat);
        const pCount = spec.w > 4 ? 2 : 1;
        const pw = (spec.w - 0.8) / pCount - 0.15;
        for (let i = 0; i < pCount; i += 1) {
          const px = -spec.w / 2 + 0.45 + pw / 2 + i * (pw + 0.25);
          addBox(pw, 0.42, 1.15, px, 1.65, -spec.d / 2 + 1.0, whiteMat);
        }
        break;
      }

      case 'sofa': {
        addBox(spec.w, 1.15, spec.d, 0, 0.72, 0, mainMat);
        addBox(spec.w, 1.45, 0.72, 0, 1.75, -spec.d / 2 + 0.36, accMat);
        addBox(0.65, 1.5, spec.d, -spec.w / 2 + 0.32, 1.2, 0, accMat);
        addBox(0.65, 1.5, spec.d, spec.w / 2 - 0.32, 1.2, 0, accMat);
        break;
      }

      case 'sectional': {
        addBox(spec.w, 1.15, 3.0, 0, 0.72, -spec.d / 2 + 1.5, mainMat);
        addBox(spec.w, 1.4, 0.7, 0, 1.75, -spec.d / 2 + 0.35, accMat);
        addBox(3.0, 1.15, spec.d - 3.0, -spec.w / 2 + 1.5, 0.72, 1.5, mainMat);
        addBox(0.7, 1.4, spec.d, -spec.w / 2 + 0.35, 1.75, 0, accMat);
        break;
      }

      case 'chair': {
        addBox(spec.w, 1.05, spec.d, 0, 0.7, 0, mainMat);
        addBox(spec.w, 1.35, 0.6, 0, 1.7, -spec.d / 2 + 0.3, accMat);
        addBox(0.45, 1.3, spec.d, -spec.w / 2 + 0.22, 1.15, 0, accMat);
        addBox(0.45, 1.3, spec.d, spec.w / 2 - 0.22, 1.15, 0, accMat);
        break;
      }

      case 'counter':
      case 'kitchen_sink':
      case 'vanity':
      case 'vanity_double': {
        addBox(spec.w, spec.h - 0.2, spec.d - 0.1, 0, (spec.h - 0.2) / 2, 0, accMat);
        addBox(spec.w + 0.08, 0.2, spec.d + 0.08, 0, spec.h - 0.08, 0, mainMat);
        if (spec.shape === 'kitchen_sink' || spec.shape === 'vanity') {
          addBox(1.8, 0.08, 1.2, 0, spec.h + 0.03, 0, new THREE.MeshLambertMaterial({ color: '#94A3B8' }));
        }
        break;
      }

      case 'island': {
        addBox(spec.w - 0.2, spec.h - 0.2, spec.d - 0.6, 0, (spec.h - 0.2) / 2, -0.15, accMat);
        addBox(spec.w, 0.22, spec.d, 0, spec.h - 0.08, 0, mainMat);
        // Stools
        const count = Math.max(2, Math.floor(spec.w / 1.9));
        for (let i = 0; i < count; i += 1) {
          const sx = -spec.w / 2 + (spec.w / (count + 1)) * (i + 1);
          addBox(0.85, 0.18, 0.85, sx, 2.0, spec.d / 2 + 0.15, woodMat);
          addBox(0.18, 2.0, 0.18, sx, 1.0, spec.d / 2 + 0.15, new THREE.MeshLambertMaterial({ color: '#334155' }));
        }
        break;
      }

      case 'stove': {
        addBox(spec.w, spec.h - 0.15, spec.d, 0, (spec.h - 0.15) / 2, 0, mainMat);
        addBox(spec.w, 0.75, 0.35, 0, spec.h + 0.22, -spec.d / 2 + 0.18, accMat);
        break;
      }

      case 'fridge': {
        addBox(spec.w, spec.h, spec.d, 0, spec.h / 2, 0, mainMat);
        addBox(0.1, 2.2, 0.15, -0.25, spec.h * 0.65, spec.d / 2 + 0.07, accMat);
        addBox(0.1, 2.2, 0.15, 0.25, spec.h * 0.65, spec.d / 2 + 0.07, accMat);
        break;
      }

      case 'bathtub': {
        addBox(spec.w, spec.h, spec.d, 0, spec.h / 2, 0, mainMat);
        addBox(spec.w - 0.6, 0.12, spec.d - 0.6, 0, spec.h + 0.02, 0, accMat);
        break;
      }

      case 'shower': {
        addBox(spec.w, 0.35, spec.d, 0, 0.18, 0, whiteMat);
        const glassMat = new THREE.MeshPhongMaterial({ color: '#A5D8EB', transparent: true, opacity: 0.35 });
        addBox(spec.w, 6.4, 0.1, 0, 3.4, spec.d / 2 - 0.05, glassMat);
        addBox(0.1, 6.4, spec.d, spec.w / 2 - 0.05, 3.4, 0, glassMat);
        break;
      }

      case 'toilet': {
        addBox(spec.w * 0.9, 2.5, 0.75, 0, 1.25, -spec.d / 2 + 0.4, mainMat);
        addBox(spec.w * 0.78, 1.35, 1.5, 0, 0.68, 0.32, mainMat);
        break;
      }

      case 'dining_rect': {
        addBox(spec.w - 0.2, 0.22, spec.d - 1.5, 0, 2.45, 0, mainMat);
        addBox(0.28, 2.4, 0.28, -spec.w / 2 + 0.5, 1.2, -spec.d / 2 + 1.0, woodMat);
        addBox(0.28, 2.4, 0.28, spec.w / 2 - 0.5, 1.2, -spec.d / 2 + 1.0, woodMat);
        addBox(0.28, 2.4, 0.28, -spec.w / 2 + 0.5, 1.2, spec.d / 2 - 1.0, woodMat);
        addBox(0.28, 2.4, 0.28, spec.w / 2 - 0.5, 1.2, spec.d / 2 - 1.0, woodMat);
        for (const cx of [-1.7, 0, 1.7]) {
          addBox(1.1, 1.4, 1.1, cx, 0.7, -spec.d / 2 + 0.4, accMat);
          addBox(1.1, 1.4, 1.1, cx, 0.7, spec.d / 2 - 0.4, accMat);
        }
        break;
      }

      case 'dining_round': {
        const top = new THREE.Mesh(new THREE.CylinderGeometry(spec.w * 0.36, spec.w * 0.36, 0.22, 18), mainMat);
        top.position.y = 2.45;
        top.castShadow = true;
        top.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(top);
        this.pickables.push(top);
        addBox(0.45, 2.4, 0.45, 0, 1.2, 0, woodMat);
        for (let i = 0; i < 4; i += 1) {
          const a = (i * Math.PI) / 2;
          addBox(1.0, 1.4, 1.0, Math.cos(a) * (spec.w * 0.42), 0.7, Math.sin(a) * (spec.d * 0.42), accMat);
        }
        break;
      }

      case 'tv_console': {
        addBox(spec.w, 1.75, spec.d, 0, 0.88, 0, mainMat);
        addBox(spec.w * 0.78, 2.2, 0.16, 0, 2.95, 0, accMat);
        break;
      }

      case 'plant': {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 1.2, 10), accMat);
        pot.position.y = 0.6;
        pot.castShadow = true;
        pot.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(pot);
        this.pickables.push(pot);
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), mainMat);
        bush.position.y = 2.4;
        bush.castShadow = true;
        bush.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(bush);
        this.pickables.push(bush);
        break;
      }

      case 'lamp': {
        addBox(0.18, 4.4, 0.18, 0, 2.2, 0, accMat);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 1.1, 12), mainMat);
        shade.position.y = 4.6;
        shade.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(shade);
        this.pickables.push(shade);
        break;
      }

      case 'car': {
        // Stylized modern compact SUV in the garage!
        addBox(spec.w - 0.3, 1.9, spec.d - 0.6, 0, 1.55, 0, mainMat);
        addBox(spec.w - 1.1, 1.65, spec.d * 0.48, 0, 3.2, 0.4, mainMat);
        addBox(spec.w - 1.0, 1.2, spec.d * 0.44, 0, 3.15, 0.4, accMat);
        const wheelMat = new THREE.MeshLambertMaterial({ color: '#1F2429' });
        for (const wx of [-spec.w / 2 + 0.35, spec.w / 2 - 0.35]) {
          for (const wz of [-spec.d * 0.32, spec.d * 0.32]) {
            addBox(0.55, 1.2, 1.2, wx, 0.6, wz, wheelMat);
          }
        }
        break;
      }

      case 'patio_cover': {
        // Solid roof on posts, sloping gently away from the house (the house side is local -z)
        const H = 8.6;
        const postMat = new THREE.MeshLambertMaterial({ color: spec.accent });
        const nx = Math.max(2, Math.round(spec.w / 9) + 1);
        for (let i = 0; i < nx; i += 1) {
          const px = -spec.w / 2 + 0.5 + (i * (spec.w - 1)) / (nx - 1);
          addBox(0.55, H, 0.55, px, H / 2, spec.d / 2 - 0.5, postMat);
        }
        const roof = addBox(spec.w + 1, 0.4, spec.d + 0.8, 0, H + 0.25, 0, mainMat);
        roof.rotation.x = 0.04;
        addBox(spec.w + 1, 0.7, 0.3, 0, H - 0.1, spec.d / 2 + 0.35, postMat);
        // a ceiling fan
        addBox(3.4, 0.08, 0.35, 0, H - 0.9, 0, woodMat);
        addBox(0.35, 0.08, 3.4, 0, H - 0.9, 0, woodMat);
        break;
      }

      case 'pergola': {
        const H = 8.6;
        const beamMat = new THREE.MeshLambertMaterial({ color: spec.accent });
        for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          addBox(0.6, H, 0.6, px * (spec.w / 2 - 0.5), H / 2, pz * (spec.d / 2 - 0.5), beamMat);
        }
        addBox(spec.w + 1.2, 0.7, 0.4, 0, H, -spec.d / 2 + 0.5, beamMat);
        addBox(spec.w + 1.2, 0.7, 0.4, 0, H, spec.d / 2 - 0.5, beamMat);
        for (let x = -spec.w / 2; x <= spec.w / 2 + 0.01; x += 1.2) addBox(0.22, 0.5, spec.d + 1.2, x, H + 0.55, 0, mainMat);
        break;
      }

      case 'umbrella': {
        addBox(0.18, 7.2, 0.18, 0, 3.6, 0, new THREE.MeshLambertMaterial({ color: '#4A4A48' }));
        const canopy = new THREE.Mesh(new THREE.ConeGeometry(spec.w / 2, 1.6, 8), mainMat);
        canopy.position.y = 7.4;
        canopy.castShadow = true;
        canopy.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(canopy);
        this.pickables.push(canopy);
        break;
      }

      case 'grill': {
        addBox(spec.w, 2.9, spec.d, 0, 1.45, 0, mainMat);
        addBox(spec.w + 0.3, 0.2, spec.d + 0.3, 0, 3.0, 0, new THREE.MeshLambertMaterial({ color: '#E9E3D8' }));
        addBox(3.0, 0.9, spec.d * 0.7, -spec.w / 2 + 2.2, 3.5, 0, accMat);
        addBox(1.6, 0.4, 1.4, spec.w / 2 - 1.4, 3.15, 0, new THREE.MeshLambertMaterial({ color: '#B8C2C8' }));
        break;
      }

      case 'bar': {
        addBox(spec.w, 3.4, 1.4, 0, 1.7, -spec.d / 2 + 0.7, mainMat);
        addBox(spec.w + 0.3, 0.2, 1.9, 0, 3.5, -spec.d / 2 + 0.9, new THREE.MeshLambertMaterial({ color: '#E9E3D8' }));
        for (let i = 0; i < 3; i += 1) addBox(1.1, 2.4, 1.1, -spec.w / 2 + 1.3 + i * ((spec.w - 2.6) / 2), 1.2, spec.d / 2 - 0.6, accMat);
        break;
      }

      case 'fireplace': {
        addBox(spec.w, spec.h - 1, spec.d, 0, (spec.h - 1) / 2, 0, mainMat);
        addBox(spec.w * 0.45, spec.h + 1, spec.d * 0.8, 0, (spec.h + 1) / 2, -0.1, mainMat);
        addBox(spec.w * 0.5, 1.6, 0.2, 0, 1.6, spec.d / 2 + 0.05, new THREE.MeshLambertMaterial({ color: '#2B2522' }));
        addBox(spec.w * 0.35, 0.6, 0.3, 0, 1.2, spec.d / 2 + 0.1, new THREE.MeshLambertMaterial({ color: spec.accent, emissive: '#7A2A08' }));
        break;
      }

      case 'firepit': {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(spec.w / 2, spec.w / 2 + 0.2, 1.2, 16), mainMat);
        ring.position.y = 0.6;
        ring.castShadow = true;
        ring.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(ring);
        this.pickables.push(ring);
        const fire = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 7), new THREE.MeshLambertMaterial({ color: spec.accent, emissive: '#8A3208' }));
        fire.position.y = 1.7;
        fire.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(fire);
        this.pickables.push(fire);
        break;
      }

      case 'lounger': {
        addBox(spec.w, 0.9, spec.d, 0, 0.55, 0, mainMat);
        const back = addBox(spec.w, 0.35, 2.2, 0, 1.5, -spec.d / 2 + 1.0, accMat);
        back.rotation.x = 0.7;
        break;
      }

      case 'hottub': {
        addBox(spec.w, spec.h, spec.d, 0, spec.h / 2, 0, mainMat);
        addBox(spec.w - 1.0, 0.12, spec.d - 1.0, 0, spec.h + 0.02, 0, new THREE.MeshLambertMaterial({ color: spec.accent, emissive: '#0E3540' }));
        break;
      }

      case 'screen': {
        for (let x = -spec.w / 2 + 0.3; x <= spec.w / 2; x += 0.9) addBox(0.6, spec.h, 0.25, x, spec.h / 2, 0, mainMat);
        addBox(0.35, spec.h + 0.3, 0.35, -spec.w / 2, (spec.h + 0.3) / 2, 0, accMat);
        addBox(0.35, spec.h + 0.3, 0.35, spec.w / 2, (spec.h + 0.3) / 2, 0, accMat);
        break;
      }

      case 'lightpost': {
        addBox(0.35, spec.h, 0.35, 0, spec.h / 2, 0, mainMat);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshLambertMaterial({ color: spec.accent, emissive: '#806020' }));
        bulb.position.y = spec.h - 0.4;
        g.add(bulb);
        break;
      }

      case 'planter': {
        addBox(spec.w, spec.h, spec.d, 0, spec.h / 2, 0, mainMat);
        addBox(spec.w - 0.4, 0.2, spec.d - 0.4, 0, spec.h + 0.02, 0, new THREE.MeshLambertMaterial({ color: '#5B4532' }));
        for (let x = -spec.w / 2 + 0.9; x < spec.w / 2; x += 1.5) {
          const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), accMat);
          leaf.position.set(x, spec.h + 0.45, 0);
          g.add(leaf);
        }
        break;
      }

      case 'tree': {
        addBox(0.5, 4.5, 0.5, 0, 2.25, 0, woodMat);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(spec.w / 2, 1), mainMat);
        crown.position.y = 6.6;
        crown.castShadow = true;
        crown.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(crown);
        this.pickables.push(crown);
        for (let i = 0; i < 6; i += 1) {
          const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 5), accMat);
          const a = (i / 6) * Math.PI * 2;
          fruit.position.set(Math.cos(a) * spec.w * 0.42, 6.2 + (i % 2) * 0.9, Math.sin(a) * spec.w * 0.42);
          g.add(fruit);
        }
        break;
      }

      case 'bench': {
        addBox(spec.w, 0.3, spec.d, 0, 1.5, 0, mainMat);
        addBox(spec.w, 1.3, 0.25, 0, 2.5, -spec.d / 2 + 0.15, mainMat);
        addBox(0.3, 1.4, spec.d, -spec.w / 2 + 0.3, 0.7, 0, accMat);
        addBox(0.3, 1.4, spec.d, spec.w / 2 - 0.3, 0.7, 0, accMat);
        break;
      }

      case 'playset': {
        const beam = new THREE.MeshLambertMaterial({ color: spec.color });
        // swing beam with A-frame legs
        addBox(spec.w * 0.6, 0.5, 0.5, -spec.w * 0.2, 8.2, 0, beam);
        for (const lx of [-spec.w / 2 + 0.4, spec.w * 0.1]) {
          for (const lz of [-1, 1]) {
            const leg = addBox(0.4, 8.6, 0.4, lx, 4.2, lz * 1.6, beam);
            leg.rotation.x = lz * 0.2;
          }
        }
        for (const sx of [-spec.w * 0.36, -spec.w * 0.06]) {
          addBox(0.08, 5.6, 0.08, sx - 0.7, 5.4, 0, accMat);
          addBox(0.08, 5.6, 0.08, sx + 0.7, 5.4, 0, accMat);
          addBox(1.7, 0.2, 0.8, sx, 2.5, 0, accMat);
        }
        // fort with slide
        addBox(4, 0.4, 4, spec.w / 2 - 2.2, 4.5, 0, beam);
        addBox(4, 2.6, 4, spec.w / 2 - 2.2, 7.9, 0, accMat).scale.set(1, 0.3, 1);
        for (const [fx, fz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) addBox(0.4, 7.5, 0.4, spec.w / 2 - 2.2 + fx * 1.8, 3.75, fz * 1.8, beam);
        const slide = addBox(1.6, 0.25, 6, spec.w / 2 - 2.2, 2.4, spec.d / 2 - 0.2, new THREE.MeshLambertMaterial({ color: '#E2B23C' }));
        slide.rotation.x = 0.7;
        break;
      }

      case 'trampoline': {
        const mat = new THREE.Mesh(new THREE.CylinderGeometry(spec.w / 2, spec.w / 2, 0.3, 24), mainMat);
        mat.position.y = 3;
        mat.userData = { pickKind: 'furniture', pickId: f.id };
        g.add(mat);
        this.pickables.push(mat);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(spec.w / 2, 0.25, 6, 28), accMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 3.1;
        g.add(rim);
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2;
          addBox(0.25, 3, 0.25, Math.cos(a) * (spec.w / 2 - 0.2), 1.5, Math.sin(a) * (spec.w / 2 - 0.2), accMat);
        }
        break;
      }

      case 'patio_set': {
        addBox(spec.w * 0.75, 1.2, 2.4, 0, 0.6, -spec.d / 2 + 1.2, mainMat);
        addBox(spec.w * 0.75, 1.3, 0.6, 0, 1.6, -spec.d / 2 + 0.3, accMat);
        addBox(2.6, 1.0, 2.0, 0, 0.5, spec.d / 2 - 1.2, woodMat);
        break;
      }

      case 'rug': {
        addBox(spec.w, 0.05, spec.d, 0, 0.04, 0, mainMat);
        break;
      }

      default: {
        addBox(spec.w, spec.h, spec.d, 0, spec.h / 2, 0, mainMat);
      }
    }

    return g;
  }

  _updateCamera() {
    const sinPhi = Math.sin(this.phi);
    const x = this.target.x + this.radius * sinPhi * Math.sin(this.theta);
    const y = this.target.y + this.radius * Math.cos(this.phi);
    const z = this.target.z + this.radius * sinPhi * Math.cos(this.theta);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.target);
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      dom.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        this.drag = null;
        this.pinch = {
          dist: Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
          radius: this.radius,
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
        };
        return;
      }

      if (this.pointers.size === 1 && !e.shiftKey && this.build.onPointerDown(e)) {
        this.drag = { mode: 'build' };
        return;
      }

      const mode = e.button === 2 || e.shiftKey ? 'pan' : 'orbit';
      this.drag = {
        mode,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.active) return;
      if (this.pointers.has(e.pointerId)) {
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (this.pointers.size === 2 && this.pinch) {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        this.radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, this.pinch.radius * (this.pinch.dist / Math.max(10, dist))));
        this._panByScreenDelta(midX - this.pinch.midX, midY - this.pinch.midY);
        this.pinch.midX = midX;
        this.pinch.midY = midY;
        this._updateCamera();
        this._applyWallCutaway();
        this.needsRender = true;
        return;
      }

      if (this.drag?.mode === 'build') {
        this.build.onPointerMove(e);
        return;
      }
      if (!this.drag) {
        if (e.target === dom) this.build.onPointerMove(e);
        return;
      }
      const dx = e.clientX - this.drag.lastX;
      const dy = e.clientY - this.drag.lastY;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      if (Math.hypot(e.clientX - this.drag.startX, e.clientY - this.drag.startY) > 5) {
        this.drag.moved = true;
      }

      if (this.drag.mode === 'orbit') {
        this.theta -= dx * 0.008;
        this.phi = Math.max(0.08, Math.min(Math.PI * 0.46, this.phi - dy * 0.007));
      } else {
        this._panByScreenDelta(dx, dy);
      }
      this._updateCamera();
      this._applyWallCutaway();
      this.needsRender = true;
    });

    const endPtr = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinch = null;
      if (this.drag?.mode === 'build') {
        this.drag = null;
        this.build.onPointerUp(e);
        return;
      }
      if (this.drag && !this.drag.moved && e.type === 'pointerup') {
        this._pickAt(e.clientX, e.clientY);
      }
      this.drag = null;
    };
    window.addEventListener('pointerup', endPtr);
    window.addEventListener('pointercancel', endPtr);
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.addEventListener('pointerleave', () => {
      if (!this.drag) {
        this.build.tip.hidden = true;
        this.build._clearGhost();
      }
    });
    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        // Proportional to how far the wheel / trackpad moved, so trackpads don't zoom in jumps
        const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        const factor = Math.exp(-Math.max(-60, Math.min(60, px)) * 0.0012);
        this.zoomBy(factor);
      },
      { passive: false }
    );
  }

  _panByScreenDelta(dx, dy) {
    const scale = this.radius * 0.0014;
    const rightX = Math.cos(this.theta);
    const rightZ = -Math.sin(this.theta);
    const fwdX = -Math.sin(this.theta);
    const fwdZ = -Math.cos(this.theta);
    this.target.x -= (dx * rightX - dy * fwdX) * scale;
    this.target.z -= (dx * rightZ - dy * fwdZ) * scale;
  }

  _pickAt(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster
      .intersectObjects(this.pickables, false)
      .filter((h) => {
        let obj = h.object;
        while (obj) {
          if (!obj.visible) return false;
          obj = obj.parent;
        }
        return true;
      });
    if (hits.length > 0) {
      // Prefer door or furniture over room floor
      const itemHit = hits.find(
        (h) => h.object.userData?.pickKind === 'door' || h.object.userData?.pickKind === 'furniture'
      );
      const best = itemHit || hits[0];
      const { pickKind, pickId } = best.object.userData || {};
      if (pickKind && pickId) {
        this.cb.onSelect({ kind: pickKind, id: pickId });
        return;
      }
    }
    this.cb.onSelect(null);
  }

  _renderLoop() {
    if (!this.active) return;
    requestAnimationFrame(() => this._renderLoop());
    if (this.needsRender) {
      this.renderer.render(this.scene, this.camera);
      this.needsRender = false;
    }
  }
}
