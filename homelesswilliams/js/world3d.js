// HomelessWilliams — Interactive 3D Sims 4 Build Mode Engine (Three.js r169)
// Direct 3D room drag-creation, 4-way white push/pull arrows, roof builder,
// wall-snapping doors/windows, click-to-paint exterior/interior/floors/roof,
// furniture & landscaping placement with green 4-arrow Sims footprints,
// and real 3726 Martin Dr San Mateo lot + 5 neighboring houses.

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
import {
  FLOOR_MATERIALS,
  EXTERIOR_SWATCH_BY_ID,
  ROOF_MAT_BY_ID,
  INTERIOR_PAINT_BY_ID,
  FURNITURE_BY_ID,
  EXTERIOR_BY_ID,
  DOOR_TYPES,
  WINDOW_TYPES,
  ROOM_TYPES,
} from './catalog.js';
import {
  LOT,
  validateRoomBounds,
  estimateSingleRoomCost,
  formatMoney,
} from './zoning-costs.js';
import {
  NEIGHBORS,
  BACK_NEIGHBORS,
  STREET,
  BACK_STREET,
  OUR_FRONT,
  BACKYARD,
  NEIGHBOR_YARD,
  SIDE_FENCES,
  REAR_FENCE,
  OTHER_FENCES,
} from './site.js';

const FLOOR_H = 8.6;
const WALL_CUT_H = 2.2;
const WALL_DOWN_H = 1.05;

function snap(v, step = 0.5) {
  return Math.round(v / step) * step;
}

function pointToSegDist(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) return { dist: Math.hypot(px - x1, pz - z1), t: 0, x: x1, z: z1, len: 0 };
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / lenSq));
  const cx = x1 + t * dx;
  const cz = z1 + t * dz;
  return { dist: Math.hypot(px - cx, pz - cz), t, x: cx, z: cz, len: Math.sqrt(lenSq) };
}

export class World3D {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks;

    this.plan = null;
    this.selection = null; // { kind: 'room'|'wall'|'door'|'window'|'furniture'|'exterior', id }
    this.tool = { mode: 'select', subType: null, rot: 0 };
    this.activeFloor = 1; // 1 | 2
    this.wallMode = 'cutaway'; // 'full' | 'cutaway' | 'down'
    this.showRoof = true;
    this.lightingMode = 'day'; // 'day' | 'golden'
    this.cameraView = '3d'; // '3d' | 'top'

    // Orbit camera state
    this.target = new THREE.Vector3(21, 1, 6);
    this.theta = Math.PI * 0.22;
    this.phi = Math.PI * 0.29;
    this.radius = 78;
    this._saved3dPhi = this.phi;
    this._saved3dRadius = this.radius;

    // Scene registries
    this.textures = {};
    this.wallRecords = [];
    this.neighborCutaways = [];
    this.pickables = [];
    this.gizmoHandles = [];
    this.roofGroup = null;
    this.lotOverlayGroup = null;

    // Interaction state
    this.pointers = new Map();
    this.keysHeld = new Set();
    this.drag = null;
    this.pinch = null;
    this.hoverGround = null;
    this.needsRender = true;

    this._initScene();
    this._bindEvents();
    this._startLoop();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#CBE5F6');
    this.scene.fog = new THREE.Fog('#CBE5F6', 230, 520);

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.5, 620);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.className = 'world-canvas';
    this.container.appendChild(this.renderer.domElement);

    // Lighting
    this.hemiLight = new THREE.HemisphereLight('#FFFDF8', '#7FA16B', 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#FFF5DE', 1.3);
    this.sunLight.position.set(68, 92, 64);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 15;
    this.sunLight.shadow.camera.far = 260;
    const sd = 115;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight('#C7E1FF', 0.35);
    this.fillLight.position.set(-55, 42, -45);
    this.scene.add(this.fillLight);

    // Static neighborhood & lot environment
    this.envGroup = new THREE.Group();
    this.scene.add(this.envGroup);
    this._buildSanMateoNeighborhood();

    // Dynamic lot build-envelope & grid overlay
    this.lotOverlayGroup = new THREE.Group();
    this.scene.add(this.lotOverlayGroup);
    this._rebuildLotOverlay();

    // Dynamic house group (rooms, walls, doors, windows, furniture, exterior, roof)
    this.houseGroup = new THREE.Group();
    this.scene.add(this.houseGroup);

    // Selection gizmos (yellow rim + 4 white push/pull arrows)
    this.gizmoGroup = new THREE.Group();
    this.scene.add(this.gizmoGroup);

    // Live placement / drag preview group
    this.previewGroup = new THREE.Group();
    this.scene.add(this.previewGroup);

    this.raycaster = new THREE.Raycaster();
    this.resize();
    this._updateCamera();
  }

  // ---------------------------------------------------------------------------
  // Real 3726 Martin Dr, San Mateo Lot, Backyard & 5 Detailed Neighbor Houses
  // (Traced from the 23 Google Maps Satellite, 3D & Street View reference photos)
  // ---------------------------------------------------------------------------
  _buildSanMateoNeighborhood() {
    const flat = (w, d, color, x, z, y = -0.14) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshLambertMaterial({ color })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      m.receiveShadow = true;
      this.envGroup.add(m);
      return m;
    };

    // Broad sunlit neighborhood lawn plane
    flat(440, 460, '#99BD72', 20, -40, -0.22);

    // Slightly brighter lush grass on YOUR 50' x 100' parcel
    flat(50, 100, '#A6CB7A', (LOT.minX + LOT.maxX) / 2, (LOT.minZ + LOT.maxZ) / 2, -0.19);

    // Our own concrete driveway & front walkway (exact from photos 02 & 07)
    flat(OUR_FRONT.driveway.w, OUR_FRONT.driveway.h, '#C8CBC6', OUR_FRONT.driveway.x + OUR_FRONT.driveway.w / 2, OUR_FRONT.driveway.y + OUR_FRONT.driveway.h / 2, -0.14);
    flat(OUR_FRONT.walkway.w, OUR_FRONT.walkway.h, '#D8D3C8', OUR_FRONT.walkway.x + OUR_FRONT.walkway.w / 2, OUR_FRONT.walkway.y + OUR_FRONT.walkway.h / 2, -0.14);

    // Front public street (Martin Dr): sidewalk, curb, asphalt road, yellow center dashes
    const roadLen = 280;
    flat(roadLen, STREET.sidewalkY2 - STREET.sidewalkY1, '#D9D5CC', 20, (STREET.sidewalkY1 + STREET.sidewalkY2) / 2, -0.12);
    flat(roadLen, STREET.roadY2 - STREET.roadY1, '#5B6168', 20, (STREET.roadY1 + STREET.roadY2) / 2, -0.13);
    const frontMidZ = (STREET.roadY1 + STREET.roadY2) / 2;
    for (let x = -100; x < 140; x += 12) flat(6, 0.45, '#F2D46B', x, frontMidZ, -0.11);
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(roadLen, 0.45, 0.5),
      new THREE.MeshLambertMaterial({ color: '#BDB8AE' })
    );
    curb.position.set(20, 0.02, STREET.roadY1);
    this.envGroup.add(curb);
    this.envGroup.add(this._flatLabel(STREET.label, 21, frontMidZ, 30, '#FFFFFF'));

    // Side Neighbors (3730 Martin Dr SE & 3722 Martin Dr NW): multi-block hip/gable roofs, porches, windows, driveways & lawns
    for (const n of NEIGHBORS) {
      this.envGroup.add(this._makeNeighborHouse(n));
      if (n.driveway) {
        flat(n.driveway.w, n.driveway.h, '#C8CBC6', n.driveway.x + n.driveway.w / 2, n.driveway.y + n.driveway.h / 2, -0.14);
      }
      if (n.lawn) {
        flat(n.lawn.w, n.lawn.h, '#93B872', n.lawn.x + n.lawn.w / 2, n.lawn.y + n.lawn.h / 2, -0.15);
        if (n.lawn.brickEdging) {
          // 3730's distinctive red brick edging border around front lawn (visible in photos 02 & 17)
          const bm = new THREE.MeshLambertMaterial({ color: '#A6543D' });
          const addEdge = (ew, ed, ex, ez) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(ew, 0.35, ed), bm);
            m.position.set(ex, -0.02, ez);
            this.envGroup.add(m);
          };
          addEdge(n.lawn.w, 0.6, n.lawn.x + n.lawn.w / 2, n.lawn.y + 0.3);
          addEdge(0.6, n.lawn.h, n.lawn.x + 0.3, n.lawn.y + n.lawn.h / 2);
          addEdge(0.6, n.lawn.h, n.lawn.x + n.lawn.w - 0.3, n.lawn.y + n.lawn.h / 2);
        }
      }
      this.envGroup.add(this._flatLabel(n.label, n.x + n.w / 2, n.y - 3.2, 24, '#6E6254'));
    }

    // Back Neighbors (3729, 3725, 3721 Casanova Dr) + Casanova Dr street & driveways
    for (const n of BACK_NEIGHBORS) {
      this.envGroup.add(this._makeNeighborHouse(n));
      this.envGroup.add(this._flatLabel(n.label, n.x + n.w / 2, n.y + n.h + 4, 22, '#6E6254'));
      flat(12, n.y - BACK_STREET.sidewalkY2, '#C8CBC6', n.x + n.w - 8, (n.y + BACK_STREET.sidewalkY2) / 2, -0.14);
    }
    flat(roadLen, BACK_STREET.sidewalkY2 - BACK_STREET.sidewalkY1, '#D9D5CC', 20, (BACK_STREET.sidewalkY1 + BACK_STREET.sidewalkY2) / 2, -0.12);
    flat(roadLen, BACK_STREET.roadY2 - BACK_STREET.roadY1, '#5B6168', 20, (BACK_STREET.roadY1 + BACK_STREET.roadY2) / 2, -0.13);
    this.envGroup.add(this._flatLabel(BACK_STREET.label, 21, (BACK_STREET.roadY1 + BACK_STREET.roadY2) / 2, 24, '#FFFFFF'));

    // Over-the-fence structures & real trees in neighbors' yards (pergola, greenhouse, shed, purple maple, palm!)
    for (const st of NEIGHBOR_YARD.structures) this.envGroup.add(this._makeYardStructure(st));
    for (const t of NEIGHBOR_YARD.trees) this.envGroup.add(this._makeSiteTree(t));

    // Wood privacy fences: new warm cedar on West (3730), weathered dark lattice-top on East (3722) & Rear!
    const weatheredFenceMat = new THREE.MeshLambertMaterial({ color: '#6E5B4C' });
    const newCedarFenceMat = new THREE.MeshLambertMaterial({ color: '#C47A42' });
    const latticeMat = new THREE.MeshLambertMaterial({ color: '#5A4A3E' });
    const addFence = (len, x, z, alongX, h = 5.8, mat = weatheredFenceMat, withLattice = true) => {
      const mainH = withLattice ? h - 1.0 : h;
      const fence = new THREE.Mesh(
        new THREE.BoxGeometry(alongX ? len : 0.35, mainH, alongX ? 0.35 : len),
        mat
      );
      fence.position.set(x, mainH / 2 - 0.16, z);
      fence.castShadow = true;
      fence.receiveShadow = true;
      this.envGroup.add(fence);
      if (withLattice) {
        const topRail = new THREE.Mesh(
          new THREE.BoxGeometry(alongX ? len : 0.38, 0.25, alongX ? 0.38 : len),
          latticeMat
        );
        topRail.position.set(x, h - 0.28, z);
        this.envGroup.add(topRail);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(alongX ? len : 0.36, 0.72, alongX ? 0.36 : len),
          new THREE.MeshLambertMaterial({ color: '#7D6857', transparent: true, opacity: 0.78 })
        );
        cap.position.set(x, mainH + 0.36 - 0.16, z);
        this.envGroup.add(cap);
      }
    };
    // West side fence (brand-new warm cedar!), East side fence (weathered dark lattice-top)
    addFence(SIDE_FENCES[0].y2 - SIDE_FENCES[0].y1, SIDE_FENCES[0].x, (SIDE_FENCES[0].y1 + SIDE_FENCES[0].y2) / 2, false, 6.2, newCedarFenceMat, false);
    addFence(SIDE_FENCES[1].y2 - SIDE_FENCES[1].y1, SIDE_FENCES[1].x, (SIDE_FENCES[1].y1 + SIDE_FENCES[1].y2) / 2, false, 6.4, weatheredFenceMat, true);
    for (const f of OTHER_FENCES) addFence(f.y2 - f.y1, f.x, (f.y1 + f.y2) / 2, false, 5.8, weatheredFenceMat, false);
    addFence(REAR_FENCE.x2 - REAR_FENCE.x1, (REAR_FENCE.x1 + REAR_FENCE.x2) / 2, REAR_FENCE.y, true, 6.4, weatheredFenceMat, true);

    // Our renovated backyard (concrete patio, semicircular brick apron, DG center yard, dark mulch beds,
    // white rock + square terracotta stepping paver path, 5 East cedar planters, 2 West raised beds, renovated shed!)
    flat(BACKYARD.concrete.w, BACKYARD.concrete.h, '#D7D5CE', BACKYARD.concrete.x + BACKYARD.concrete.w / 2, BACKYARD.concrete.y + BACKYARD.concrete.h / 2, -0.15);

    // Red-brick border along the North edge of the concrete patio connecting into the semicircular brick apron!
    const patioBrickEdge = new THREE.Mesh(
      new THREE.BoxGeometry(24.2, 0.16, 0.72),
      new THREE.MeshLambertMaterial({ color: '#B45D49' })
    );
    patioBrickEdge.position.set(12.1, -0.12, -18.0);
    patioBrickEdge.receiveShadow = true;
    this.envGroup.add(patioBrickEdge);

    // Semicircular brick-edged concrete apron curving north under the pergola (Photo 1)
    const ap = BACKYARD.brickApron;
    const brickRim = new THREE.Mesh(
      new THREE.CylinderGeometry(ap.r + 0.85, ap.r + 0.85, 0.14, 28, 1, false, Math.PI * 0.5, Math.PI),
      new THREE.MeshLambertMaterial({ color: '#B45D49' })
    );
    brickRim.position.set(ap.cx, -0.14, ap.cz);
    brickRim.receiveShadow = true;
    this.envGroup.add(brickRim);
    const apronFill = new THREE.Mesh(
      new THREE.CylinderGeometry(ap.r, ap.r, 0.16, 28, 1, false, Math.PI * 0.5, Math.PI),
      new THREE.MeshLambertMaterial({ color: '#D7D5CE' })
    );
    apronFill.position.set(ap.cx, -0.135, ap.cz);
    apronFill.receiveShadow = true;
    this.envGroup.add(apronFill);

    // Warm decomposed-granite center yard (Photo 5)
    flat(BACKYARD.dgYard.w, BACKYARD.dgYard.h, '#B29B7E', BACKYARD.dgYard.x + BACKYARD.dgYard.w / 2, BACKYARD.dgYard.y + BACKYARD.dgYard.h / 2, -0.17);

    // Dark red-brown mulch planting beds along West & Back fences (Photos 4 & 5)
    flat(BACKYARD.mulchWest.w, BACKYARD.mulchWest.h, '#5A3122', BACKYARD.mulchWest.x + BACKYARD.mulchWest.w / 2, BACKYARD.mulchWest.y + BACKYARD.mulchWest.h / 2, -0.16);
    flat(BACKYARD.mulchBack.w, BACKYARD.mulchBack.h, '#5A3122', BACKYARD.mulchBack.x + BACKYARD.mulchBack.w / 2, BACKYARD.mulchBack.y + BACKYARD.mulchBack.h / 2, -0.16);

    // Crisp white marble-chip gravel path + square terracotta-pink stepping pavers (Photos 4 & 5!)
    flat(BACKYARD.paverPathWest.w, BACKYARD.paverPathWest.h, '#F1F3F5', BACKYARD.paverPathWest.x + BACKYARD.paverPathWest.w / 2, BACKYARD.paverPathWest.y + BACKYARD.paverPathWest.h / 2, -0.145);
    flat(BACKYARD.paverPathBack.w, BACKYARD.paverPathBack.h, '#F1F3F5', BACKYARD.paverPathBack.x + BACKYARD.paverPathBack.w / 2, BACKYARD.paverPathBack.y + BACKYARD.paverPathBack.h / 2, -0.145);

    const paverMat = new THREE.MeshLambertMaterial({ color: '#C8897A' });
    const addPaver = (px, pz) => {
      const pv = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 1.55), paverMat);
      pv.position.set(px, -0.11, pz);
      pv.receiveShadow = true;
      this.envGroup.add(pv);
    };
    for (let pz = -20.5; pz >= -44.0; pz -= 2.75) addPaver(BACKYARD.paverPathWest.x + BACKYARD.paverPathWest.w / 2, pz);
    for (let px = 4.2; px <= 28.2; px += 2.75) addPaver(px, BACKYARD.paverPathBack.y + BACKYARD.paverPathBack.h / 2);

    // Row of 5 fresh cedar raised planter boxes along the East fence (Photo 2!)
    const ep = BACKYARD.eastPlanters;
    const cedarMat = new THREE.MeshLambertMaterial({ color: '#CFA06A' });
    const soilMat = new THREE.MeshLambertMaterial({ color: '#3F2D21' });
    const flowerCols = ['#F4F6F0', '#C44D73', '#E88B3A', '#6A9B52', '#D96688'];
    for (let i = 0; i < ep.count; i += 1) {
      const bz = ep.zStart - i * (ep.boxL + ep.gap) - ep.boxL / 2;
      const box = new THREE.Mesh(new THREE.BoxGeometry(ep.boxW, 2.0, ep.boxL), cedarMat);
      box.position.set(ep.x + ep.boxW / 2, 0.82, bz);
      box.castShadow = true;
      box.receiveShadow = true;
      this.envGroup.add(box);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(ep.boxW - 0.35, 0.15, ep.boxL - 0.35), soilMat);
      soil.position.set(ep.x + ep.boxW / 2, 1.8, bz);
      this.envGroup.add(soil);
      for (let k = -1; k <= 1; k += 1) {
        const fl = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.55, 0),
          new THREE.MeshLambertMaterial({ color: flowerCols[(i + k + 5) % flowerCols.length] })
        );
        fl.position.set(ep.x + ep.boxW / 2 + (k === 0 ? 0.2 : -0.2), 2.25, bz + k * 1.15);
        this.envGroup.add(fl);
      }
    }

    // Two large redwood-stained raised garden beds inside the West white-rock paver path (+ A-frame wood trellis!)
    // Stored in its own group so it cleanly auto-hides if the user builds a rear addition over that spot.
    this.existingGardenBedsGroup = new THREE.Group();
    const redwoodMat = new THREE.MeshLambertMaterial({ color: '#7E442B' });
    const trellisWoodMat = new THREE.MeshLambertMaterial({ color: '#B28455' });
    const sproutMat = new THREE.MeshLambertMaterial({ color: '#4E8240' });
    const wireMat = new THREE.LineBasicMaterial({ color: '#D6D3CB' });
    for (const wb of BACKYARD.westBeds) {
      const cx = wb.x + wb.w / 2;
      const cz = wb.y + wb.h / 2;
      const bed = new THREE.Mesh(new THREE.BoxGeometry(wb.w, 2.0, wb.h), redwoodMat);
      bed.position.set(cx, 0.85, cz);
      bed.castShadow = true;
      bed.receiveShadow = true;
      this.existingGardenBedsGroup.add(bed);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(wb.w - 0.4, 0.14, wb.h - 0.4), soilMat);
      soil.position.set(cx, 1.82, cz);
      this.existingGardenBedsGroup.add(soil);
      // Small leafy vegetable sprouts inside the beds
      for (let gx = wb.x + 1.1; gx <= wb.x + wb.w - 1.1; gx += 1.5) {
        const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), sproutMat);
        sp.position.set(gx, 2.15, cz + ((Math.round(gx) % 2 === 0) ? 0.4 : -0.4));
        this.existingGardenBedsGroup.add(sp);
      }
      if (wb.trellis) {
        // Tall wooden garden trellis frame + twine lines rising over the rear garden bed!
        const tH = 5.4;
        for (const tx of [wb.x + 0.5, wb.x + wb.w - 0.5]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, tH, 0.18), trellisWoodMat);
          post.position.set(tx, 1.85 + tH / 2, wb.y + wb.h - 0.45);
          post.castShadow = true;
          this.existingGardenBedsGroup.add(post);
        }
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(wb.w - 0.7, 0.2, 0.2), trellisWoodMat);
        topBar.position.set(cx, 1.85 + tH, wb.y + wb.h - 0.45);
        topBar.castShadow = true;
        this.existingGardenBedsGroup.add(topBar);
        for (let ty = 3.0; ty <= 6.2; ty += 1.05) {
          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(wb.x + 0.5, ty, wb.y + wb.h - 0.45),
            new THREE.Vector3(wb.x + wb.w - 0.5, ty, wb.y + wb.h - 0.45),
          ]);
          this.existingGardenBedsGroup.add(new THREE.Line(lineGeo, wireMat));
        }
      }
    }
    this.envGroup.add(this.existingGardenBedsGroup);

    // Small decorative mulch shrubs (purple barberry + hydrangea from Photos 4 & 5)
    for (const [sx, sz, col] of [[-1.6, -37.5, '#7E2E3B'], [2.0, -47.8, '#9A88C4'], [13.0, -48.0, '#4E7D43']]) {
      const sh = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), new THREE.MeshLambertMaterial({ color: col }));
      sh.position.set(sx, 0.8, sz);
      sh.scale.y = 0.75;
      sh.castShadow = true;
      this.envGroup.add(sh);
    }

    // Renovated light blue-gray shed (Photos 2 & 3) + real backyard trees
    this.envGroup.add(this._makeYardStructure({ ...BACKYARD.shed, kind: 'shed' }));
    this.envGroup.add(this._flatLabel('SHED', BACKYARD.shed.x + BACKYARD.shed.w / 2, BACKYARD.shed.y + BACKYARD.shed.h + 1.6, 6, '#5F513E'));
    for (const t of BACKYARD.trees) this.envGroup.add(this._makeSiteTree(t));

    // Existing renovated cedar pergola + string lights + dining table (auto-hides if user builds a room over it!)
    this.existingPergolaGroup = this._buildRenovatedPergola(BACKYARD.pergola);
    this.envGroup.add(this.existingPergolaGroup);

    // Front-yard & street trees
    for (const [tx, tz, sc] of [[-16, 46, 0.9], [7, 40.5, 0.72], [66, 46, 0.95]]) {
      const tree = this._makeStylizedTree(sc, '#588B4B');
      tree.position.set(tx, -0.18, tz);
      this.envGroup.add(tree);
    }
  }

  _buildRenovatedPergola(p) {
    const g = new THREE.Group();
    const cedar = new THREE.MeshLambertMaterial({ color: '#B8783E' });
    const darkCedar = new THREE.MeshLambertMaterial({ color: '#8E5A2B' });
    const baseMat = new THREE.MeshLambertMaterial({ color: '#272B30' });
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#FFE28A' });
    const potMat = new THREE.MeshLambertMaterial({ color: '#B55B39' });
    const plantMat = new THREE.MeshLambertMaterial({ color: '#4B7D3E' });

    const cx = p.x + p.w / 2;
    const cz = p.y + p.h / 2;
    const H = 8.4;

    // 4 heavy cedar posts with black steel anchor bases + curved diagonal braces
    const corners = [
      [p.x + 0.6, p.y + 0.6],
      [p.x + p.w - 0.6, p.y + 0.6],
      [p.x + 0.6, p.y + p.h - 0.6],
      [p.x + p.w - 0.6, p.y + p.h - 0.6],
    ];
    for (const [px, pz] of corners) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.85), baseMat);
      base.position.set(px, 0.22, pz);
      g.add(base);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.62, H, 0.62), cedar);
      post.position.set(px, H / 2, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      g.add(post);
    }

    // Perimeter header beams
    for (const bz of [p.y + 0.6, p.y + p.h - 0.6]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(p.w + 1.4, 0.72, 0.45), cedar);
      beam.position.set(cx, H - 0.2, bz);
      beam.castShadow = true;
      g.add(beam);
    }
    for (const bx of [p.x + 0.6, p.x + p.w - 0.6]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, p.h + 1.4), cedar);
      beam.position.set(bx, H + 0.15, cz);
      beam.castShadow = true;
      g.add(beam);
    }

    // Top cedar rafters & shade slats
    for (let rx = p.x - 0.4; rx <= p.x + p.w + 0.4; rx += 1.45) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, p.h + 1.8), darkCedar);
      rafter.position.set(rx, H + 0.65, cz);
      rafter.castShadow = true;
      g.add(rafter);
    }
    for (let rz = p.y - 0.2; rz <= p.y + p.h + 0.2; rz += 1.15) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(p.w + 1.6, 0.18, 0.22), cedar);
      slat.position.set(cx, H + 1.0, rz);
      g.add(slat);
    }

    // Glowing warm Edison string light bulbs draped under the beams (Photo 1!)
    for (let i = 0; i < 6; i += 1) {
      const t = i / 5;
      const sag = Math.sin(t * Math.PI) * 0.65;
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), bulbMat);
      b1.position.set(p.x + 1.2 + t * (p.w - 2.4), H - 0.65 - sag, p.y + 1.2);
      g.add(b1);
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), bulbMat);
      b2.position.set(p.x + 1.2 + t * (p.w - 2.4), H - 0.65 - sag, p.y + p.h - 1.2);
      g.add(b2);
      const bDiag = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), bulbMat);
      bDiag.position.set(p.x + 1.2 + t * (p.w - 2.4), H - 0.7 - sag, p.y + 1.2 + t * (p.h - 2.4));
      g.add(bDiag);
    }

    // Warm cedar dining table + bench under the pergola (Photos 1 & 3!)
    const tblTop = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.26, 3.6), cedar);
    tblTop.position.set(cx, 2.55, cz);
    tblTop.castShadow = true;
    g.add(tblTop);
    for (const [lx, lz] of [[-3.0, -1.4], [3.0, -1.4], [-3.0, 1.4], [3.0, 1.4]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.5, 0.32), darkCedar);
      leg.position.set(cx + lx, 1.25, cz + lz);
      g.add(leg);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 1.3), cedar);
    bench.position.set(cx, 1.5, cz - 2.45);
    bench.castShadow = true;
    g.add(bench);

    // Terracotta potted plants by the pergola posts (Photos 1 & 3!)
    for (const [tx, tz] of [[p.x - 0.8, p.y + 0.2], [p.x + p.w + 0.6, p.y + 0.2], [p.x + 1.5, p.y - 1.2]]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.45, 1.15, 10), potMat);
      pot.position.set(tx, 0.58, tz);
      pot.castShadow = true;
      g.add(pot);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), plantMat);
      bush.position.set(tx, 1.65, tz);
      bush.castShadow = true;
      g.add(bush);
    }

    g.position.y = -0.15;
    return g;
  }

  _hipRoofGeometry(x0, z0, x1, z1, h) {
    const w = x1 - x0;
    const d = z1 - z0;
    const v = [];
    const tri = (a, b, c) => v.push(...a, ...b, ...c);
    const quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
    if (w >= d) {
      const zc = (z0 + z1) / 2;
      const r0 = [x0 + d / 2, h, zc];
      const r1 = [x1 - d / 2, h, zc];
      quad([x0, 0, z1], [x1, 0, z1], r1, r0);
      quad([x1, 0, z0], [x0, 0, z0], r0, r1);
      tri([x0, 0, z0], [x0, 0, z1], r0);
      tri([x1, 0, z1], [x1, 0, z0], r1);
    } else {
      const xc = (x0 + x1) / 2;
      const r0 = [xc, h, z0 + w / 2];
      const r1 = [xc, h, z1 - w / 2];
      quad([x1, 0, z1], [x1, 0, z0], r0, r1);
      quad([x0, 0, z0], [x0, 0, z1], r1, r0);
      tri([x0, 0, z1], [x1, 0, z1], r1);
      tri([x1, 0, z0], [x0, 0, z0], r0);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    return geo;
  }

  _makeNeighborHouse(n) {
    const g = new THREE.Group();
    const extFullGroup = new THREE.Group();
    const cutInteriorGroup = new THREE.Group();
    g.add(extFullGroup);
    g.add(cutInteriorGroup);

    const wallMat = new THREE.MeshLambertMaterial({ color: n.wall });
    const defaultRoofMat = new THREE.MeshLambertMaterial({ color: n.roof, side: THREE.DoubleSide });
    const trimMat = new THREE.MeshLambertMaterial({ color: n.trim || '#FFFFFF' });
    const glass = new THREE.MeshLambertMaterial({ color: '#90B4C7' });
    const capMat = new THREE.MeshLambertMaterial({ color: '#525C66' });
    const H = n.wallH || 9.5;
    const over = 1.2;

    for (const b of n.blocks) {
      const bH = b.wallH || H;
      const roofMat = b.roofColor
        ? new THREE.MeshLambertMaterial({ color: b.roofColor, side: THREE.DoubleSide })
        : defaultRoofMat;
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, bH, b.h), wallMat);
      body.position.set(b.x + b.w / 2, bH / 2, b.y + b.h / 2);
      body.castShadow = true;
      body.receiveShadow = true;
      extFullGroup.add(body);

      const fascia = new THREE.Mesh(new THREE.BoxGeometry(b.w + over * 2, 0.55, b.h + over * 2), trimMat);
      fascia.position.set(b.x + b.w / 2, bH - 0.1, b.y + b.h / 2);
      extFullGroup.add(fascia);

      let roof;
      if (b.roof === 'gable') {
        const shape = new THREE.Shape();
        shape.moveTo(-b.w / 2 - over, 0);
        shape.lineTo(b.w / 2 + over, 0);
        shape.lineTo(0, b.roofH);
        shape.closePath();
        roof = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { depth: b.h + over * 2, bevelEnabled: false }),
          roofMat
        );
        roof.position.set(b.x + b.w / 2, bH + 0.18, b.y - over);
      } else {
        roof = new THREE.Mesh(
          this._hipRoofGeometry(b.x - over, b.y - over, b.x + b.w + over, b.y + b.h + over, b.roofH),
          roofMat
        );
        roof.position.y = bH + 0.18;
      }
      roof.castShadow = true;
      extFullGroup.add(roof);
    }

    // Framed windows on street & yard faces (both 1F and 2F for 2-story rear neighbors!)
    const main = n.blocks[0];
    const north = n.streetSide === 'north';
    const front = north ? main : n.blocks.reduce((a, b) => (b.y + b.h > a.y + a.h ? b : a));
    const streetZ = north ? front.y - 0.12 : front.y + front.h + 0.12;
    const yardZ = north ? main.y + main.h + 0.12 : main.y - 0.12;
    const stories = H > 14 ? [5, 13.8] : [5];
    for (const z of [streetZ, yardZ]) {
      for (const wy of stories) {
        for (const wx of n.windows || []) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.0, 0.24), trimMat);
          frame.position.set(wx, wy, z);
          extFullGroup.add(frame);
          const win = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 0.3), glass);
          win.position.set(wx, wy, z + (north === (z === streetZ) ? -0.05 : 0.05));
          extFullGroup.add(win);
        }
      }
    }

    // Front entry door
    if (n.door) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.0, 0.3), new THREE.MeshLambertMaterial({ color: '#5A4A3C' }));
      door.position.set(n.door.x, 3.5, streetZ + 0.05);
      extFullGroup.add(door);
    }

    // Elevated rear wood deck (always visible in both exterior & cutaway!)
    if (n.deck) {
      const d = n.deck;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(d.w, 1.2, d.h), new THREE.MeshLambertMaterial({ color: '#9B7350' }));
      deck.position.set(d.x + d.w / 2, 0.6, d.y + d.h / 2);
      deck.castShadow = true;
      deck.receiveShadow = true;
      g.add(deck);
    }

    // Side windows facing our yard on 3730 & 3722
    if (!north) {
      const facingX = n.id === 'west' ? n.x + n.w + 0.12 : n.x - 0.12;
      const sideBlock = n.blocks[0];
      for (let z = sideBlock.y + 6; z < sideBlock.y + sideBlock.h - 3; z += 10) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 3.6), glass);
        win.position.set(facingX, 5.2, z);
        extFullGroup.add(win);
      }
    }

    // Front porch / covered stoop with posts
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
        extFullGroup.add(post);
      }
      const cover = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.8, 0.4, p.h + 0.6), defaultRoofMat);
      cover.position.set(p.x + p.w / 2, H + 0.1, p.y + p.h / 2);
      cover.castShadow = true;
      extFullGroup.add(cover);
    }

    // Prepopulated Furnished Interior for Cutaway / Low / Top-Down peek-inside view!
    this._populateNeighborInterior(cutInteriorGroup, n, wallMat, capMat);

    const showFull = this.wallMode === 'full' && this.showRoof;
    extFullGroup.visible = showFull;
    cutInteriorGroup.visible = !showFull;
    this.neighborCutaways.push({ extFullGroup, cutInteriorGroup });

    g.position.y = -0.18;
    return g;
  }

  _populateNeighborInterior(group, n, extWallMat, capMat) {
    const cutH = 2.4;
    const intWallMat = new THREE.MeshLambertMaterial({ color: '#F3EFE7' });
    const palettes = {
      west: { floor: '#CFA97A', sofa: '#557282', sofa2: '#7A6A5C', bed1: '#879B86', bed2: '#C0835E', bed3: '#6E8296', cab: '#4B5B64', car: '#CBD2D9' },
      east: { floor: '#D6B78C', sofa: '#7D6352', sofa2: '#5B766B', bed1: '#6D7F94', bed2: '#9F8672', bed3: '#7F9382', cab: '#596A5E', car: '#4A5562' },
      back_left: { floor: '#C4A37B', sofa: '#6A7A6E', sofa2: '#8B7562', bed1: '#8D7B91', bed2: '#7D929E', bed3: '#B4886A', cab: '#4A525A', car: '#B84A44' },
      back_center: { floor: '#D1B184', sofa: '#4F6E5D', sofa2: '#8A735C', bed1: '#B58463', bed2: '#6C8496', bed3: '#7D8E78', cab: '#3E544C', car: '#E6E9EC' },
      back_right: { floor: '#C8A175', sofa: '#7D637A', sofa2: '#596D7E', bed1: '#5E8078', bed2: '#C29563', bed3: '#7A899C', cab: '#554E46', car: '#354F6B' },
    };
    const pal = palettes[n.id] || palettes.west;
    const mats = {
      wood: new THREE.MeshLambertMaterial({ color: pal.floor }),
      garage: new THREE.MeshLambertMaterial({ color: '#C6C8CA' }),
      kitchen: new THREE.MeshLambertMaterial({ color: '#E4DFD5' }),
      bath: new THREE.MeshLambertMaterial({ color: '#D3E3E8' }),
      closet: new THREE.MeshLambertMaterial({ color: '#E2D8C8' }),
      sunroom: new THREE.MeshLambertMaterial({ color: '#EAE5DB' }),
      furnWood: new THREE.MeshLambertMaterial({ color: '#7D5B3B' }),
      darkWood: new THREE.MeshLambertMaterial({ color: '#4E3926' }),
      white: new THREE.MeshLambertMaterial({ color: '#F7F8F9' }),
      rug: new THREE.MeshLambertMaterial({ color: '#E6DDD0' }),
      rugAlt: new THREE.MeshLambertMaterial({ color: '#D8DDE0' }),
      steel: new THREE.MeshLambertMaterial({ color: '#BFC7CE' }),
      glass: new THREE.MeshLambertMaterial({ color: '#9AC3D8', transparent: true, opacity: 0.72 }),
      cab: new THREE.MeshLambertMaterial({ color: pal.cab }),
      counter: new THREE.MeshLambertMaterial({ color: '#F2EFE9' }),
      tv: new THREE.MeshLambertMaterial({ color: '#1F2429' }),
      chair: new THREE.MeshLambertMaterial({ color: '#DCD4C6' }),
      plant: new THREE.MeshLambertMaterial({ color: '#4C7A46' }),
      pot: new THREE.MeshLambertMaterial({ color: '#B86A42' }),
    };

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = h > 0.4;
      m.receiveShadow = true;
      group.add(m);
    };

    const addFloor = (x, z, w, d, kind = 'wood') => {
      const mat = mats[kind] || mats.wood;
      const y = kind === 'wood' ? 0.18 : 0.21;
      addBox(w, 0.36, d, x + w / 2, y, z + d / 2, mat);
    };

    // Wall helper with optional doorway gap [gapStart, gapEnd] along wall length
    const addWall = (x1, z1, x2, z2, isExt = false, gap = null) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.4) return;
      const drawSeg = (t0, t1) => {
        const sx1 = x1 + dx * t0;
        const sz1 = z1 + dz * t0;
        const sx2 = x1 + dx * t1;
        const sz2 = z1 + dz * t1;
        const slen = Math.hypot(sx2 - sx1, sz2 - sz1);
        if (slen < 0.35) return;
        const thick = isExt ? 0.55 : 0.32;
        const ang = Math.atan2(sz2 - sz1, sx2 - sx1);
        const wg = new THREE.Group();
        wg.position.set((sx1 + sx2) / 2, cutH / 2 + 0.15, (sz1 + sz2) / 2);
        wg.rotation.y = -ang;
        const wallM = new THREE.Mesh(new THREE.BoxGeometry(slen, cutH, thick), isExt ? extWallMat : intWallMat);
        wallM.castShadow = true;
        wallM.receiveShadow = true;
        wg.add(wallM);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(slen + 0.1, 0.12, thick + 0.05), capMat);
        cap.position.y = cutH / 2 + 0.05;
        wg.add(cap);
        group.add(wg);
      };
      if (gap && gap.length === 2) {
        const g0 = Math.max(0, gap[0] / len);
        const g1 = Math.min(1, gap[1] / len);
        if (g0 > 0.02) drawSeg(0, g0);
        if (g1 < 0.98) drawSeg(g1, 1);
      } else {
        drawSeg(0, 1);
      }
    };

    const addBed = (cx, cz, bedColor, rotY = 0, king = false) => {
      const bg = new THREE.Group();
      bg.position.set(cx, 0.36, cz);
      bg.rotation.y = rotY;
      const bw = king ? 6.0 : 4.8;
      const bl = king ? 6.6 : 6.2;
      const bMat = new THREE.MeshLambertMaterial({ color: bedColor });
      const addB = (w, h, d, x, y, z, mat) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        bg.add(m);
      };
      addB(bw + 2.2, 0.05, bl + 1.4, 0, 0.03, 0.2, mats.rug);
      addB(bw + 0.2, 0.65, bl + 0.2, 0, 0.36, 0, mats.furnWood);
      addB(bw, 0.72, bl, 0, 1.0, 0, mats.white);
      addB(bw + 0.06, 0.38, bl * 0.64, 0, 1.34, bl * 0.16, bMat);
      addB(bw + 0.2, 2.5, 0.32, 0, 1.25, -bl / 2 - 0.05, mats.furnWood);
      addB(bw * 0.36, 0.34, 1.05, -bw * 0.24, 1.48, -bl / 2 + 1.0, mats.white);
      addB(bw * 0.36, 0.34, 1.05, bw * 0.24, 1.48, -bl / 2 + 1.0, mats.white);
      addB(1.5, 1.65, 1.4, -(bw / 2 + 1.05), 0.85, -bl / 2 + 0.8, mats.furnWood);
      addB(1.5, 1.65, 1.4, bw / 2 + 1.05, 0.85, -bl / 2 + 0.8, mats.furnWood);
      group.add(bg);
    };

    const addDresser = (cx, cz, rotY = 0) => {
      const dg = new THREE.Group();
      dg.position.set(cx, 0.36, cz);
      dg.rotation.y = rotY;
      const m = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 1.6), mats.furnWood);
      m.position.y = 1.2;
      m.castShadow = true;
      dg.add(m);
      group.add(dg);
    };

    const addLivingSet = (cx, cz, sofaColor, rotY = 0, withChair = true) => {
      const lg = new THREE.Group();
      lg.position.set(cx, 0.36, cz);
      lg.rotation.y = rotY;
      const sMat = new THREE.MeshLambertMaterial({ color: sofaColor });
      const addL = (w, h, d, x, y, z, mat) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        lg.add(m);
      };
      addL(8.6, 0.05, 6.8, 0, 0.03, 0, mats.rug);
      addL(7.0, 1.1, 2.8, 0, 0.6, -2.2, sMat);
      addL(7.0, 1.35, 0.65, 0, 1.55, -3.3, sMat);
      addL(3.8, 1.15, 2.0, 0, 0.6, 0.6, mats.furnWood);
      if (withChair) {
        addL(2.4, 1.1, 2.4, -4.4, 0.6, 0.6, sMat);
      }
      addL(5.4, 1.45, 1.4, 0, 0.75, 3.6, mats.darkWood);
      addL(4.2, 1.85, 0.16, 0, 2.35, 3.6, mats.tv);
      group.add(lg);
    };

    const addDiningSet = (cx, cz, round = false, rotY = 0) => {
      const dg = new THREE.Group();
      dg.position.set(cx, 0.36, cz);
      dg.rotation.y = rotY;
      const addD = (w, h, d, x, y, z, mat) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        dg.add(m);
      };
      if (round) {
        const top = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.22, 16), mats.furnWood);
        top.position.y = 2.35;
        top.castShadow = true;
        dg.add(top);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 2.2, 12), mats.furnWood);
        leg.position.y = 1.15;
        dg.add(leg);
        for (const [ox, oz] of [[0, -2.8], [0, 2.8], [-2.8, 0], [2.8, 0]]) {
          addD(1.15, 1.45, 1.15, ox, 0.75, oz, mats.chair);
        }
      } else {
        addD(5.8, 0.22, 3.4, 0, 2.35, 0, mats.furnWood);
        for (const [lx, lz] of [[-2.3, -1.2], [2.3, -1.2], [-2.3, 1.2], [2.3, 1.2]]) {
          addD(0.35, 2.25, 0.35, lx, 1.12, lz, mats.furnWood);
        }
        for (const ox of [-1.7, 0, 1.7]) {
          addD(1.1, 1.45, 1.1, ox, 0.75, -2.15, mats.chair);
          addD(1.1, 1.45, 1.1, ox, 0.75, 2.15, mats.chair);
        }
      }
      group.add(dg);
    };

    const addGarageSet = (bx, bz, bw, bd, carRotY = 0, laundryNorth = true) => {
      addFloor(bx, bz, bw, bd, 'garage');
      const cx = bx + bw / 2;
      const cz = bz + bd / 2 + (laundryNorth ? 1.6 : -1.6);
      const cg = new THREE.Group();
      cg.position.set(cx, 0.38, cz);
      cg.rotation.y = carRotY;
      const carMat = new THREE.MeshLambertMaterial({ color: pal.car });
      const winMat = new THREE.MeshLambertMaterial({ color: '#394652' });
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.0, 13.0), carMat);
      body.position.y = 1.3;
      body.castShadow = true;
      cg.add(body);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.6, 6.8), carMat);
      cabin.position.set(0, 2.9, -0.4);
      cabin.castShadow = true;
      cg.add(cabin);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.1, 5.4), winMat);
      glass.position.set(0, 2.95, -0.4);
      cg.add(glass);
      group.add(cg);

      // Washer + Dryer laundry pair against rear wall of garage (like Regan/Santiago/49 E 38th!)
      const lz = laundryNorth ? bz + 1.6 : bz + bd - 1.6;
      addBox(2.3, 2.8, 2.2, bx + 2.1, 1.75, lz, mats.white);
      addBox(2.3, 2.8, 2.2, bx + 4.7, 1.75, lz, mats.white);
    };

    const addKitchenSet = (bx, bz, bw, bd, opts = {}) => {
      addFloor(bx, bz, bw, bd, 'kitchen');
      const { uShape = true, island = false, openSide = 'east' } = opts;
      // Back counter run (along North by default, or South if openSide === 'north')
      if (openSide !== 'north') {
        addBox(bw - 1.0, 2.6, 2.1, bx + bw / 2, 1.65, bz + 1.35, mats.cab);
        addBox(bw - 0.9, 0.18, 2.25, bx + bw / 2, 3.02, bz + 1.35, mats.counter);
      }
      if (openSide !== 'west') {
        addBox(2.1, 2.6, bd - 2.4, bx + 1.35, 1.65, bz + bd / 2, mats.cab);
        addBox(2.25, 0.18, bd - 2.3, bx + 1.35, 3.02, bz + bd / 2, mats.counter);
      }
      if (uShape && openSide !== 'east') {
        addBox(2.1, 2.6, bd - 2.4, bx + bw - 1.35, 1.65, bz + bd / 2, mats.cab);
        addBox(2.25, 0.18, bd - 2.3, bx + bw - 1.35, 3.02, bz + bd / 2, mats.counter);
      }
      // Stainless fridge
      const fx = openSide === 'west' ? bx + bw - 1.8 : bx + 1.8;
      const fz = bz + bd - 2.0;
      addBox(2.8, 5.2, 2.4, fx, 2.95, fz, mats.steel);
      // Center island if room is wide enough
      if (island && bw >= 10 && bd >= 10) {
        addBox(Math.min(5.8, bw * 0.44), 2.6, 2.8, bx + bw * 0.52, 1.65, bz + bd * 0.56, mats.cab);
        addBox(Math.min(6.0, bw * 0.46), 0.2, 3.0, bx + bw * 0.52, 3.02, bz + bd * 0.56, mats.counter);
      }
    };

    const addBathSet = (bx, bz, bw, bd, primary = false) => {
      addFloor(bx, bz, bw, bd, 'bath');
      if (primary && bd >= 8) {
        // Soaking tub + glass walk-in shower + dual vanity + toilet (like 3612 Santiago & 313 Del Rosa!)
        addBox(Math.min(5.2, bw * 0.56), 1.7, 2.6, bx + 2.9, 1.2, bz + 1.7, mats.white);
        addBox(3.0, 2.2, 3.0, bx + bw - 1.9, 1.45, bz + 1.9, mats.glass);
        addBox(Math.min(5.4, bw * 0.58), 2.5, 1.8, bx + 3.1, 1.6, bz + bd - 1.3, mats.furnWood);
        addBox(Math.min(5.5, bw * 0.6), 0.16, 1.9, bx + 3.1, 2.92, bz + bd - 1.3, mats.white);
        addBox(1.5, 2.0, 2.1, bx + bw - 1.5, 1.35, bz + bd - 1.8, mats.white);
      } else {
        // Classic San Mateo hall bath: alcove tub, vanity, toilet
        addBox(Math.min(4.8, bw - 2.2), 1.65, 2.4, bx + Math.min(2.7, bw * 0.4), 1.18, bz + 1.55, mats.white);
        addBox(Math.min(3.4, bw * 0.46), 2.45, 1.7, bx + bw - 2.1, 1.58, bz + bd - 1.25, mats.furnWood);
        addBox(Math.min(3.5, bw * 0.48), 0.16, 1.8, bx + bw - 2.1, 2.88, bz + bd - 1.25, mats.white);
        addBox(1.5, 2.0, 2.0, bx + 1.4, 1.35, bz + bd - 1.6, mats.white);
      }
    };

    // -------------------------------------------------------------------------
    // Neighbor-specific realistic San Mateo 94403 floor plans!
    // -------------------------------------------------------------------------
    if (n.id === 'west') {
      // 3730 Martin Dr — inspired by 3944 Regan Dr (San Mateo 94403):
      // Front block (-50.5..-6, 4..33.5) + deep Rear Expansion (-47..-10, -30.5..4)
      addFloor(-50.5, 4, 44.5, 29.5, 'wood');
      addFloor(-47, -30.5, 37, 34.5, 'wood');
      addFloor(-20, 15.5, 14, 3.0, 'closet'); // Bedroom 2/3 closets
      addFloor(-22, -13, 12, 4.5, 'closet');  // Primary WIC

      // True outer perimeter (no internal seam wall!)
      addWall(-50.5, 33.5, -6, 33.5, true);
      addWall(-6, 33.5, -6, 4, true);
      addWall(-6, 4, -10, 4, true);
      addWall(-10, 4, -10, -30.5, true);
      addWall(-10, -30.5, -47, -30.5, true);
      addWall(-47, -30.5, -47, 4, true);
      addWall(-47, 4, -50.5, 4, true);
      addWall(-50.5, 4, -50.5, 33.5, true);

      // Garage (SW, aligned with driveway -50..-35)
      addGarageSet(-50.5, 12.5, 13.0, 21.0, 0, true);
      addWall(-37.5, 12.5, -37.5, 33.5, false);
      addWall(-50.5, 12.5, -37.5, 12.5, false, [8.5, 11.2]);

      // Kitchen (West-mid, behind garage, opening into Dining/Family Great Room!)
      addKitchenSet(-50.5, 0.5, 13.0, 12.0, { uShape: false, island: true, openSide: 'east' });

      // Front Living Room (South-center, off porch)
      addLivingSet(-29.0, 22.8, pal.sofa, -Math.PI / 2, true);

      // East Bedroom Wing (facing 3726 Martin Dr) + Hallway (-21..-17.5)
      addWall(-20.0, 18.5, -20.0, 33.5, false, [0.8, 3.6]); // Bed 3 west wall
      addWall(-20.0, 18.5, -6.0, 18.5, false);              // Bed 3 / closet divider
      addWall(-20.0, 15.5, -6.0, 15.5, false);              // Closet / Bed 2 divider
      addWall(-17.5, 4.0, -17.5, 15.5, false, [8.0, 10.8]); // Bed 2 west wall
      addBed(-13.0, 26.2, pal.bed3, Math.PI / 2);
      addDresser(-13.0, 20.0, 0);
      addBed(-11.8, 9.6, pal.bed2, Math.PI / 2);

      // Hall Bath (center, back-to-back with Primary Bath!)
      addBathSet(-27.5, 4.0, 7.0, 8.0, false);
      addWall(-27.5, 4.0, -27.5, 12.0, false);
      addWall(-27.5, 12.0, -20.5, 12.0, false, [3.6, 6.2]);
      addWall(-20.5, 4.0, -20.5, 12.0, false);

      // Rear Great Room: Dining + Family Room (West-rear -47..-25, -30.5..0.5)
      addDiningSet(-36.5, -6.5, false, 0);
      addLivingSet(-36.0, -20.5, pal.sofa2, 0, true);

      // Rear Primary Suite Wing (East-rear -25..-10, -30.5..4)
      addWall(-25.0, -30.5, -25.0, 4.0, false, [26.5, 29.8]); // Suite spine wall
      addBathSet(-25.0, -8.5, 15.0, 12.5, true);              // Primary Bath back-to-back with Hall Bath!
      addWall(-25.0, -8.5, -10.0, -8.5, false, [1.0, 3.6]);
      addWall(-25.0, -13.0, -10.0, -13.0, false, [1.2, 4.0]); // Walk-In Closet
      addBed(-17.5, -22.2, pal.bed1, Math.PI, true);
      addDresser(-17.5, -14.8, 0);
    } else if (n.id === 'east') {
      // 3722 Martin Dr — inspired by 313 Del Rosa Way & Image 2 (Sun Room / Family Room):
      // Main block (48.5..93, -5..36) + Rear NE Sunroom/Family bump-out (75..93, -15..-5)
      addFloor(48.5, -5, 44.5, 41, 'wood');
      addFloor(75, -15, 18, 10.5, 'sunroom');
      addFloor(48.5, 6.5, 13.0, 2.8, 'closet'); // Bedroom closets

      // True outer perimeter
      addWall(48.5, 36, 93, 36, true);
      addWall(93, 36, 93, -15, true);
      addWall(93, -15, 75, -15, true);
      addWall(75, -15, 75, -5, true);
      addWall(75, -5, 48.5, -5, true);
      addWall(48.5, -5, 48.5, 36, true);

      // Garage (SE corner, aligned with East driveway at x=93.5!)
      addGarageSet(80.0, 14.5, 13.0, 21.5, 0, true);
      addWall(80.0, 14.5, 80.0, 36.0, false);
      addWall(80.0, 14.5, 93.0, 14.5, false, [1.5, 4.3]);

      // Open Kitchen + Rear Family / Sun Room (East side flowing straight to backyard!)
      addKitchenSet(78.5, 1.5, 14.5, 13.0, { uShape: false, island: true, openSide: 'west' });
      addLivingSet(84.0, -7.8, pal.sofa2, Math.PI, false);

      // Front Living Room (SW) + Dining Room (South-center)
      addLivingSet(56.5, 28.2, pal.sofa, Math.PI / 2, false);
      addDiningSet(71.5, 26.8, false, Math.PI / 2);
      addWall(48.5, 21.5, 63.0, 21.5, false, [11.0, 14.0]);

      // West Bedroom Wing (facing 3726 Martin Dr) + Center Hall Bath + Rear Primary Suite
      addWall(61.5, 9.3, 61.5, 21.5, false, [8.2, 11.0]); // Bed 3 east wall
      addWall(48.5, 9.3, 61.5, 9.3, false);
      addWall(48.5, 6.5, 61.5, 6.5, false);
      addBed(54.8, 15.4, pal.bed2, -Math.PI / 2);

      // Hall Bath (center) + Back-to-back Primary Bath (north-center)
      addBathSet(66.0, 6.0, 9.0, 8.5, false);
      addWall(66.0, 6.0, 66.0, 14.5, false, [5.0, 7.6]);
      addWall(66.0, 14.5, 75.0, 14.5, false);
      addWall(75.0, -5.0, 75.0, 14.5, false);

      addBathSet(64.5, -5.0, 10.5, 11.0, true);
      addWall(64.5, -5.0, 64.5, 6.0, false, [7.2, 9.8]);
      addWall(64.5, 6.0, 75.0, 6.0, false);

      // Primary Suite (NW corner)
      addBed(56.2, 0.8, pal.bed1, -Math.PI / 2, true);
    } else if (n.id === 'back_left') {
      // 3729 Casanova Dr (facing North -Z) — inspired by 49 E 38th Ave (compact 3B/2BA) + rear Sunroom!
      addFloor(-52, -138, 46, 36, 'wood');
      addFloor(-42, -102, 20, 6, 'sunroom');

      addWall(-52, -138, -6, -138, true);
      addWall(-6, -138, -6, -102, true);
      addWall(-6, -102, -22, -102, true);
      addWall(-22, -102, -22, -96, true);
      addWall(-22, -96, -42, -96, true);
      addWall(-42, -96, -42, -102, true);
      addWall(-42, -102, -52, -102, true);
      addWall(-52, -102, -52, -138, true);

      // NW Garage (facing Casanova Dr)
      addGarageSet(-52, -138, 13.0, 22.0, Math.PI, false);
      addWall(-39, -138, -39, -116, false);
      addWall(-52, -116, -39, -116, false, [8.5, 11.3]);

      // Kitchen (SW) + Dining (South-center) + Living (North-center)
      addKitchenSet(-52, -116, 13.0, 14.0, { uShape: true, island: false, openSide: 'east' });
      addLivingSet(-30.0, -128.0, pal.sofa, Math.PI / 2, true);
      addDiningSet(-32.0, -109.0, true, 0);

      // Back-to-back Hall Bath + Primary Bath
      addBathSet(-24.0, -118.0, 7.5, 8.0, false);
      addBathSet(-24.0, -110.0, 7.5, 8.0, false);
      addWall(-24.0, -118.0, -24.0, -102.0, false);
      addWall(-24.0, -110.0, -16.5, -110.0, false);
      addWall(-24.0, -118.0, -16.5, -118.0, false);

      // East 3-Bedroom Wing
      addWall(-16.5, -138, -16.5, -102, false, [14.0, 22.0]);
      addWall(-16.5, -126, -6, -126, false);
      addWall(-16.5, -114, -6, -114, false);
      addBed(-11.2, -132.0, pal.bed3, Math.PI / 2);
      addBed(-11.2, -120.0, pal.bed2, Math.PI / 2);
      addBed(-11.2, -108.0, pal.bed1, Math.PI / 2);
    } else if (n.id === 'back_center') {
      // 3725 Casanova Dr (facing North -Z) — inspired by Image 2 (Family/Dining + Sunroom + Primary)
      addFloor(0, -131, 32, 48, 'wood');
      addFloor(15, -96, 17, 13, 'sunroom');

      addWall(0, -131, 32, -131, true);
      addWall(32, -131, 32, -137, true);
      addWall(32, -137, 45, -137, true);
      addWall(45, -137, 45, -110, true);
      addWall(45, -110, 32, -110, true);
      addWall(32, -110, 32, -83, true);
      addWall(32, -83, 0, -83, true);
      addWall(0, -83, 0, -131, true);

      // East Garage wing (blocks[1])
      addGarageSet(32, -137, 13, 27, Math.PI, false);
      addWall(32, -131, 32, -110, false, [16.5, 19.3]);

      // East-Center Living + Kitchen + Family/Sun Room opening onto deck
      addLivingSet(23.5, -121.0, pal.sofa, Math.PI, false);
      addKitchenSet(19.5, -111.5, 12.5, 12.5, { uShape: false, island: false, openSide: 'west' });
      addDiningSet(23.5, -91.0, false, 0);

      // West Bedroom Wing + Back-to-back Baths + Rear Primary Suite
      addWall(14.5, -131, 14.5, -83, false, [16.0, 22.0]);
      addWall(0, -118, 14.5, -118, false);
      addWall(0, -104, 14.5, -104, false);
      addBed(7.2, -124.5, pal.bed3, -Math.PI / 2);
      addBed(7.2, -111.0, pal.bed2, -Math.PI / 2);
      addBathSet(0, -104, 8.5, 8.5, false);
      addWall(0, -95.5, 14.5, -95.5, false, [9.5, 12.5]);
      addBed(7.5, -89.2, pal.bed1, -Math.PI / 2, true);
    } else if (n.id === 'back_right') {
      // 3721 Casanova Dr (facing North -Z) — inspired by 3612 Santiago St
      addFloor(51, -124, 32, 39, 'wood');

      addWall(51, -124, 77, -124, true);
      addWall(77, -124, 77, -135, true);
      addWall(77, -135, 94, -135, true);
      addWall(94, -135, 94, -109, true);
      addWall(94, -109, 83, -109, true);
      addWall(83, -109, 83, -85, true);
      addWall(83, -85, 51, -85, true);
      addWall(51, -85, 51, -124, true);

      // NE Garage Wing
      addGarageSet(77, -135, 17, 26, Math.PI, false);
      addWall(77, -124, 77, -109, false, [10.0, 12.8]);

      // East-Center Kitchen + Dining + Living
      addKitchenSet(70, -109, 13, 12, { uShape: false, island: true, openSide: 'west' });
      addLivingSet(74, -92.5, pal.sofa, Math.PI, false);
      addDiningSet(68.5, -117, true, 0);

      // West Bedroom Wing + Primary Suite
      addWall(63.5, -124, 63.5, -85, false, [14.0, 19.5]);
      addWall(51, -111, 63.5, -111, false);
      addWall(51, -99, 63.5, -99, false);
      addBed(57.2, -117.5, pal.bed2, -Math.PI / 2);
      addBathSet(51, -111, 8.5, 12.0, true);
      addBed(57.2, -92.0, pal.bed1, -Math.PI / 2, true);
    }
  }

  _makeYardStructure(st) {
    const g = new THREE.Group();
    const cx = st.x + st.w / 2;
    const cz = st.y + st.h / 2;
    if (st.kind === 'pergola') {
      const wood = new THREE.MeshLambertMaterial({ color: '#7D5C3E' });
      for (const [px, pz] of [
        [st.x + 0.4, st.y + 0.4],
        [st.x + st.w - 0.4, st.y + 0.4],
        [st.x + 0.4, st.y + st.h - 0.4],
        [st.x + st.w - 0.4, st.y + st.h - 0.4],
      ]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8.0, 0.5), wood);
        post.position.set(px, 4.0, pz);
        post.castShadow = true;
        g.add(post);
      }
      for (let x = st.x; x <= st.x + st.w; x += 1.4) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.45, st.h + 1.0), wood);
        slat.position.set(x, 8.2, cz);
        slat.castShadow = true;
        g.add(slat);
      }
    } else if (st.kind === 'greenhouse') {
      const glassMat = new THREE.MeshLambertMaterial({ color: '#C1E2EA', transparent: true, opacity: 0.72 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(st.w, 6.2, st.h), glassMat);
      body.position.set(cx, 3.1, cz);
      g.add(body);
      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(st.w, 6.2, st.h)),
        new THREE.LineBasicMaterial({ color: '#FFFFFF' })
      );
      frame.position.set(cx, 3.1, cz);
      g.add(frame);
    } else {
      const H = 7.4;
      const wallCol = st.renovated ? '#C6CED5' : '#8E8A80';
      const roofCol = st.renovated ? '#4D565F' : '#56616B';
      const body = new THREE.Mesh(new THREE.BoxGeometry(st.w, H, st.h), new THREE.MeshLambertMaterial({ color: wallCol }));
      body.position.set(cx, H / 2, cz);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      const shape = new THREE.Shape();
      shape.moveTo(-st.w / 2 - 0.5, 0);
      shape.lineTo(st.w / 2 + 0.5, 0);
      shape.lineTo(0, 2.4);
      shape.closePath();
      const roof = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: st.h + 1.0, bevelEnabled: false }),
        new THREE.MeshLambertMaterial({ color: roofCol })
      );
      roof.position.set(cx, H, st.y - 0.5);
      roof.castShadow = true;
      g.add(roof);
      if (st.renovated) {
        // Renovated dove-gray shed with crisp white corner trim, double navy doors on West face,
        // and gable-end window + attic vent + black barn sconce on South face!
        const trimM = new THREE.MeshLambertMaterial({ color: '#F7F8F9' });
        const navyM = new THREE.MeshLambertMaterial({ color: '#24374C' });
        const glassM = new THREE.MeshLambertMaterial({ color: '#6E8EA3' });
        const hingeM = new THREE.MeshLambertMaterial({ color: '#AEB6BE' });

        // White vertical corner trim boards on all 4 corners
        for (const [tx, tz] of [
          [st.x + 0.15, st.y + 0.15],
          [st.x + st.w - 0.15, st.y + 0.15],
          [st.x + 0.15, st.y + st.h - 0.15],
          [st.x + st.w - 0.15, st.y + st.h - 0.15],
        ]) {
          const ct = new THREE.Mesh(new THREE.BoxGeometry(0.42, H + 0.1, 0.42), trimM);
          ct.position.set(tx, H / 2, tz);
          g.add(ct);
        }

        // White fascia eaves along West & East roof edges
        for (const ex of [st.x - 0.45, st.x + st.w + 0.45]) {
          const eave = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, st.h + 1.0), trimM);
          eave.position.set(ex, H - 0.05, cz);
          g.add(eave);
        }

        // West face (facing yard): Double navy doors framed in crisp white + silver hinges + left window!
        const wx = st.x - 0.06;
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.1, 5.4), trimM);
        doorFrame.position.set(wx, 3.15, cz + 1.2);
        g.add(doorFrame);
        for (const dz of [-1.2, 1.2]) {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.3, 2.05), navyM);
          leaf.position.set(wx - 0.02, 3.15, cz + 1.2 + dz);
          g.add(leaf);
          for (const hy of [1.2, 3.15, 5.1]) {
            const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.55), hingeM);
            hinge.position.set(wx - 0.04, hy, cz + 1.2 + (dz < 0 ? -2.2 : 2.2));
            g.add(hinge);
          }
        }
        // Window to the left of the double doors (North end of West wall)
        const wwFrame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 2.6), trimM);
        wwFrame.position.set(wx, 4.3, st.y + 1.8);
        g.add(wwFrame);
        const wwGlass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.2, 2.0), glassM);
        wwGlass.position.set(wx - 0.02, 4.3, st.y + 1.8);
        g.add(wwGlass);

        // South gable end (facing pergola/house): white-trimmed window, upper gable vent & matte-black barn sconce
        const sz = st.y + st.h + 0.08;
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.1, 0.2), trimM);
        wFrame.position.set(cx + 0.8, 4.1, sz);
        g.add(wFrame);
        const wGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.5, 0.26), glassM);
        wGlass.position.set(cx + 0.8, 4.1, sz + 0.02);
        g.add(wGlass);
        const vent = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.16), hingeM);
        vent.position.set(cx, H + 0.95, sz);
        g.add(vent);
        const sconce = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.45, 8), new THREE.MeshLambertMaterial({ color: '#1F2429' }));
        sconce.position.set(cx - 2.4, 5.4, sz + 0.28);
        g.add(sconce);
      } else {
        const door = new THREE.Mesh(new THREE.BoxGeometry(4.0, 6.0, 0.2), new THREE.MeshLambertMaterial({ color: '#6E6A62' }));
        door.position.set(cx, 3.0, st.y + st.h + 0.1);
        g.add(door);
      }
    }
    g.position.y = -0.18;
    return g;
  }

  _makeSiteTree(t) {
    const g = new THREE.Group();
    if (t.kind === 'palm') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, t.h, 7), new THREE.MeshLambertMaterial({ color: '#8C7458' }));
      trunk.position.y = t.h / 2;
      trunk.castShadow = true;
      g.add(trunk);
      const frondMat = new THREE.MeshLambertMaterial({ color: '#5F8F45', side: THREE.DoubleSide });
      for (let i = 0; i < 8; i += 1) {
        const frond = new THREE.Mesh(new THREE.PlaneGeometry(1.4, t.r * 1.65), frondMat);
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
      const crown2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(t.r * 0.7, 1),
        new THREE.MeshLambertMaterial({ color: t.kind === 'maple' ? '#80485C' : '#6A9B5B' })
      );
      crown2.position.set(t.r * 0.45, t.h - t.r * 1.1, t.r * 0.3);
      crown2.castShadow = true;
      g.add(crown2);
    }
    g.position.set(t.x, -0.18, t.y);
    return g;
  }

  _flatLabel(text, x, z, widthFt, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.font = '700 48px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 512, 50);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(widthFt, widthFt * (96 / 1024)),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, -0.06, z);
    return m;
  }

  _makeStylizedTree(scale = 1, leafColor = '#558B4B') {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * scale, 0.62 * scale, 4.2 * scale, 7),
      new THREE.MeshLambertMaterial({ color: '#78583E' })
    );
    trunk.position.y = 2.1 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const f1 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(3.1 * scale, 1),
      new THREE.MeshLambertMaterial({ color: leafColor })
    );
    f1.position.y = 5.4 * scale;
    f1.castShadow = true;
    g.add(f1);
    return g;
  }

  _rebuildLotOverlay() {
    while (this.lotOverlayGroup.children.length > 0) {
      this.lotOverlayGroup.remove(this.lotOverlayGroup.children.pop());
    }

    const yBase = this.activeFloor === 2 ? FLOOR_H + 0.24 : -0.11;
    const rearMinZ = this.activeFloor === 2 ? LOT.buildMinZRear2F : LOT.buildMinZRear1F;

    // 1. Crisp Sims-style white parcel boundary (50' x 100')
    const lotPts = [
      new THREE.Vector3(LOT.minX, -0.1, LOT.minZ),
      new THREE.Vector3(LOT.maxX, -0.1, LOT.minZ),
      new THREE.Vector3(LOT.maxX, -0.1, LOT.maxZ),
      new THREE.Vector3(LOT.minX, -0.1, LOT.maxZ),
      new THREE.Vector3(LOT.minX, -0.1, LOT.minZ),
    ];
    this.lotOverlayGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(lotPts),
        new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.72 })
      )
    );

    // 2. Buildable San Mateo setback envelope (emerald dashed border + subtle build grid when building!)
    const bw = LOT.buildMaxX - LOT.buildMinX;
    const bd = LOT.buildMaxZFront - rearMinZ;
    const envPts = [
      new THREE.Vector3(LOT.buildMinX, yBase + 0.04, rearMinZ),
      new THREE.Vector3(LOT.buildMaxX, yBase + 0.04, rearMinZ),
      new THREE.Vector3(LOT.buildMaxX, yBase + 0.04, LOT.buildMaxZFront),
      new THREE.Vector3(LOT.buildMinX, yBase + 0.04, LOT.buildMaxZFront),
      new THREE.Vector3(LOT.buildMinX, yBase + 0.04, rearMinZ),
    ];
    const envLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(envPts),
      new THREE.LineDashedMaterial({
        color: this.activeFloor === 2 ? '#F59E0B' : '#22C55E',
        dashSize: 1.5,
        gapSize: 0.9,
      })
    );
    envLine.computeLineDistances();
    this.lotOverlayGroup.add(envLine);

    // Show subtle grid lines + soft red setback strips whenever a build tool is armed!
    const isBuildTool = ['room', 'wall', 'furniture', 'exterior'].includes(this.tool.mode);
    if (isBuildTool || this.activeFloor === 2) {
      const gridPts = [];
      for (let x = LOT.buildMinX; x <= LOT.buildMaxX + 0.01; x += 2.5) {
        gridPts.push(new THREE.Vector3(x, yBase + 0.02, rearMinZ), new THREE.Vector3(x, yBase + 0.02, LOT.buildMaxZFront));
      }
      for (let z = rearMinZ; z <= LOT.buildMaxZFront + 0.01; z += 2.5) {
        gridPts.push(new THREE.Vector3(LOT.buildMinX, yBase + 0.02, z), new THREE.Vector3(LOT.buildMaxX, yBase + 0.02, z));
      }
      this.lotOverlayGroup.add(
        new THREE.LineSegments(
          new THREE.BufferGeometry().setFromPoints(gridPts),
          new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: this.activeFloor === 2 ? 0.35 : 0.24 })
        )
      );

      // Soft red no-build setback strips on West, East, and Rear so neighbors/setbacks are crystal clear!
      const noBuildMat = new THREE.MeshBasicMaterial({
        color: '#EF4444',
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      });
      const addStrip = (x, z, w, d) => {
        if (w <= 0 || d <= 0) return;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), noBuildMat);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x + w / 2, yBase + 0.01, z + d / 2);
        this.lotOverlayGroup.add(m);
      };
      addStrip(LOT.minX, LOT.minZ, LOT.buildMinX - LOT.minX, LOT.maxZ - LOT.minZ);
      addStrip(LOT.buildMaxX, LOT.minZ, LOT.maxX - LOT.buildMaxX, LOT.maxZ - LOT.minZ);
      addStrip(LOT.buildMinX, LOT.minZ, bw, rearMinZ - LOT.minZ);
      addStrip(LOT.buildMinX, LOT.buildMaxZFront, bw, LOT.maxZ - LOT.buildMaxZFront);
    }
    this.needsRender = true;
  }

  // ---------------------------------------------------------------------------
  // Procedural High-Craft Canvas Textures (Siding, Roof, Floors)
  // ---------------------------------------------------------------------------
  _getTexture(cacheKey, drawFn) {
    if (this.textures[cacheKey]) return this.textures[cacheKey];
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    drawFn(ctx, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textures[cacheKey] = tex;
    return tex;
  }

  _getFloorTexture(floorId) {
    const spec = FLOOR_MATERIALS[floorId] || FLOOR_MATERIALS.hardwood_oak;
    return this._getTexture(`fl_${spec.id}`, (ctx, w, h) => {
      ctx.fillStyle = spec.base;
      ctx.fillRect(0, 0, w, h);
      if (spec.pattern === 'plank' || spec.pattern === 'deck') {
        ctx.strokeStyle = spec.accent;
        ctx.lineWidth = spec.pattern === 'deck' ? 4 : 2.5;
        const step = spec.pattern === 'deck' ? 32 : 28;
        for (let y = 0; y < h; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      } else if (spec.pattern === 'tile') {
        ctx.strokeStyle = spec.accent;
        ctx.lineWidth = 3;
        for (let i = 0; i <= w; i += 64) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, h);
          ctx.moveTo(0, i);
          ctx.lineTo(w, i);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = spec.accent;
        for (let i = 0; i < 240; i += 1) {
          ctx.fillRect((i * 47) % w, (i * 73) % h, 2, 2);
        }
      }
    });
  }

  _getExteriorTexture(swatchId) {
    const spec = EXTERIOR_SWATCH_BY_ID[swatchId] || EXTERIOR_SWATCH_BY_ID.dove_gray_orig;
    return this._getTexture(`ext_${spec.id}`, (ctx, w, h) => {
      ctx.fillStyle = spec.base;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = spec.accent;
      if (spec.pattern === 'clapboard') {
        ctx.lineWidth = 4;
        for (let y = 0; y < h; y += 26) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      } else if (spec.pattern === 'vertical') {
        ctx.lineWidth = 4;
        for (let x = 0; x < w; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = spec.accent;
        ctx.globalAlpha = 0.28;
        for (let i = 0; i < 360; i += 1) {
          ctx.fillRect((i * 59) % w, (i * 83) % h, 3, 3);
        }
        ctx.globalAlpha = 1;
      }
    });
  }

  _getRoofTexture(matId) {
    const spec = ROOF_MAT_BY_ID[matId] || ROOF_MAT_BY_ID.shingle_light;
    return this._getTexture(`roof_${spec.id}`, (ctx, w, h) => {
      ctx.fillStyle = spec.base;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = spec.accent;
      if (spec.pattern === 'seam') {
        // Standing-seam metal roof lines (just like the Sims 4 YouTube Short!)
        ctx.lineWidth = 5;
        for (let x = 0; x < w; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
      } else {
        ctx.lineWidth = 3;
        for (let y = 0; y < h; y += 24) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
          const off = (y / 24) % 2 === 0 ? 0 : 20;
          for (let x = off; x < w; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 24);
            ctx.stroke();
          }
        }
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Public State Setters
  // ---------------------------------------------------------------------------
  setPlan(plan, recenter = false) {
    this.plan = plan;
    this.rebuild(recenter);
  }

  setSelection(sel) {
    this.selection = sel;
    this._rebuildSelectionGizmos();
    if (this.plan) this.rebuild(false);
  }

  setTool(tool) {
    this.tool = { rot: 0, ...tool };
    this._clearPreview();
    this._rebuildLotOverlay();
    const dom = this.renderer.domElement;
    if (tool.mode === 'select') dom.style.cursor = 'default';
    else if (tool.mode === 'sledge') dom.style.cursor = 'not-allowed';
    else dom.style.cursor = 'crosshair';
  }

  setActiveFloor(fl) {
    this.activeFloor = fl === 2 ? 2 : 1;
    this._rebuildLotOverlay();
    this.rebuild(false);
  }

  setWallMode(mode) {
    this.wallMode = mode;
    this._applyWallCutaway();
    this.needsRender = true;
  }

  setShowRoof(show) {
    this.showRoof = Boolean(show);
    if (this.roofGroup) {
      this.roofGroup.visible = this.showRoof && this.wallMode === 'full';
    }
    this._syncNeighborCutaways();
    this.needsRender = true;
  }

  _syncNeighborCutaways() {
    const showFull = this.wallMode === 'full' && this.showRoof && this.cameraView !== 'top';
    for (const nc of this.neighborCutaways) {
      nc.extFullGroup.visible = showFull;
      nc.cutInteriorGroup.visible = !showFull;
    }
  }

  setLightingMode(mode) {
    this.lightingMode = mode;
    if (mode === 'golden') {
      this.scene.background = new THREE.Color('#F3CFA8');
      this.scene.fog = new THREE.Fog('#F3CFA8', 230, 520);
      this.sunLight.color.set('#FFC98B');
      this.sunLight.intensity = 1.45;
      this.sunLight.position.set(-72, 46, 52);
      this.hemiLight.intensity = 0.72;
    } else {
      this.scene.background = new THREE.Color('#CBE5F6');
      this.scene.fog = new THREE.Fog('#CBE5F6', 230, 520);
      this.sunLight.color.set('#FFF5DE');
      this.sunLight.intensity = 1.3;
      this.sunLight.position.set(68, 92, 64);
      this.hemiLight.intensity = 0.85;
    }
    this.needsRender = true;
  }

  setCameraView(mode) {
    this.cameraView = mode;
    if (mode === 'top') {
      this._saved3dPhi = this.phi;
      this._saved3dRadius = this.radius;
      this.phi = 0.04;
      this.theta = 0;
      this.radius = Math.max(82, this.radius * 1.15);
    } else {
      this.phi = this._saved3dPhi || Math.PI * 0.29;
      this.radius = this._saved3dRadius || 74;
      this.theta = Math.PI * 0.22;
    }
    this._updateCamera();
    this._applyWallCutaway();
    this.needsRender = true;
  }

  setCameraAngle(preset) {
    this.cameraView = '3d';
    if (preset === 'front') { this.theta = Math.PI * 0.16; this.phi = Math.PI * 0.31; }
    else if (preset === 'back') { this.theta = Math.PI * 0.86; this.phi = Math.PI * 0.30; }
    else if (preset === 'left') { this.theta = -Math.PI * 0.34; this.phi = Math.PI * 0.30; }
    else if (preset === 'right') { this.theta = Math.PI * 0.42; this.phi = Math.PI * 0.30; }
    this._updateCamera();
    this._applyWallCutaway();
    this.needsRender = true;
  }

  zoomBy(factor) {
    this.radius = Math.max(22, Math.min(165, this.radius / factor));
    this._updateCamera();
    this.needsRender = true;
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

  worldToScreen(vec3) {
    const v = vec3.clone().project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + ((v.x + 1) / 2) * rect.width,
      y: rect.top + ((-v.y + 1) / 2) * rect.height,
    };
  }

  project3D(x, y, z) {
    return this.worldToScreen(new THREE.Vector3(x, y, z));
  }

  // ---------------------------------------------------------------------------
  // Rebuild Full 3D House Scene
  // ---------------------------------------------------------------------------
  rebuild(recenter = false) {
    while (this.houseGroup.children.length > 0) {
      this.houseGroup.remove(this.houseGroup.children.pop());
    }
    this.wallRecords = [];
    this.pickables = [];
    this.roofGroup = null;

    if (!this.plan) return;

    const extTexBase = this._getExteriorTexture(this.plan.style?.exterior || 'dove_gray_orig');
    const trimColor = (EXTERIOR_SWATCH_BY_ID[this.plan.style?.exterior] || EXTERIOR_SWATCH_BY_ID.dove_gray_orig).trim;

    // 1. Rooms (Floors)
    for (const r of this.plan.rooms) {
      const fl = r.floorLevel || 1;
      if (fl > this.activeFloor && this.wallMode !== 'full') continue;

      const yFloor = fl === 1 ? 0 : FLOOR_H;
      const isSel = this.selection?.kind === 'room' && this.selection?.id === r.id;
      const tex = this._getFloorTexture(r.floor || 'hardwood_oak').clone();
      tex.needsUpdate = true;
      tex.repeat.set(Math.max(1, r.w / 4.5), Math.max(1, r.h / 4.5));

      const slabH = r.type === 'patio' ? 0.35 : 0.45;
      const mat = new THREE.MeshLambertMaterial({
        map: tex,
        color: isSel ? '#FFF6CC' : '#FFFFFF',
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(r.w, slabH, r.h), mat);
      mesh.position.set(r.x + r.w / 2, yFloor + slabH / 2 - 0.25, r.z + r.h / 2);
      mesh.receiveShadow = true;
      mesh.castShadow = fl >= 2 || r.type === 'patio';
      mesh.userData = { pickKind: 'room', pickId: r.id };
      this.houseGroup.add(mesh);
      this.pickables.push(mesh);
    }

    // 2. Walls (with real door/window cutouts + dual-sided exterior siding / interior paint!)
    for (const w of this.plan.walls) {
      const fl = w.floorLevel || 1;
      if (fl > this.activeFloor && this.wallMode !== 'full') continue;
      const wallDoors = this.plan.doors.filter((d) => d.wallId === w.id);
      const wallWins = this.plan.windows.filter((win) => win.wallId === w.id);
      this._buildWall3D(w, wallDoors, wallWins, extTexBase, trimColor);
    }

    // 3. Furniture
    for (const f of this.plan.furniture) {
      const fl = f.floorLevel || 1;
      if (fl > this.activeFloor && this.wallMode !== 'full') continue;
      const m = this._buildFurniture3D(f);
      if (m) this.houseGroup.add(m);
    }

    // 4. Exterior Landscaping & Yard Decor
    for (const ex of this.plan.exterior || []) {
      const m = this._buildExterior3D(ex);
      if (m) this.houseGroup.add(m);
    }

    // 5. Auto-Roof (shown cleanly in Walls Up mode when Roof toggle is on!)
    this._buildAutoRoof(trimColor);

    // Real front entry porch & garage facade details (3726 white porch column, wide concrete porch,
    // barn sconces flanking garage & door, coir doormat, cedar shoe cabinet & front rose bed!)
    if (this.plan.doors.some((d) => d.id === 'd_entry' && d.wallId === 'w_liv_south')) {
      const porchG = new THREE.Group();
      const whiteM = new THREE.MeshLambertMaterial({ color: '#F7F8F9' });
      const blackM = new THREE.MeshLambertMaterial({ color: '#1E2328' });
      const bulbM = new THREE.MeshBasicMaterial({ color: '#FFE48C' });

      // Wide concrete front porch slab filling the recessed entry pocket (x: 15..30, z: 26.5..34.0)
      const porchSlab = new THREE.Mesh(
        new THREE.BoxGeometry(15.0, 0.16, 7.5),
        new THREE.MeshLambertMaterial({ color: '#D7D5CE' })
      );
      porchSlab.position.set(22.5, -0.06, 30.25);
      porchSlab.receiveShadow = true;
      porchG.add(porchSlab);

      // Crisp white square porch column with vertical "3726" address numbers!
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.58, FLOOR_H, 0.58), whiteM);
      col.position.set(15.65, FLOOR_H / 2, 28.6);
      col.castShadow = true;
      porchG.add(col);
      const addrCanvas = document.createElement('canvas');
      addrCanvas.width = 96;
      addrCanvas.height = 384;
      const actx = addrCanvas.getContext('2d');
      actx.fillStyle = '#F7F8F9';
      actx.fillRect(0, 0, 96, 384);
      actx.fillStyle = '#18222B';
      actx.font = '800 68px Plus Jakarta Sans, sans-serif';
      actx.textAlign = 'center';
      actx.textBaseline = 'middle';
      ['3', '7', '2', '6'].forEach((ch, idx) => actx.fillText(ch, 48, 64 + idx * 82));
      const addrTex = new THREE.CanvasTexture(addrCanvas);
      addrTex.colorSpace = THREE.SRGBColorSpace;
      const addrPlate = new THREE.Mesh(
        new THREE.PlaneGeometry(0.56, 2.3),
        new THREE.MeshBasicMaterial({ map: addrTex })
      );
      addrPlate.position.set(15.65, 5.7, 28.91);
      porchG.add(addrPlate);

      // Coir doormat right in front of the navy front door (x ~ 17.6, z ~ 28.0)
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.08, 2.0),
        new THREE.MeshLambertMaterial({ color: '#9D754A' })
      );
      matMesh.position.set(17.6, 0.04, 27.9);
      matMesh.receiveShadow = true;
      porchG.add(matMesh);

      // Warm cedar entryway cabinet between door & living window (x ~ 20.4, z ~ 27.4)
      const cabFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 2.5, 1.25),
        new THREE.MeshLambertMaterial({ color: '#AE6335' })
      );
      cabFrame.position.set(20.4, 1.25, 27.45);
      cabFrame.castShadow = true;
      porchG.add(cabFrame);
      const cabFront = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 1.9, 0.1),
        new THREE.MeshLambertMaterial({ color: '#D7B78E' })
      );
      cabFront.position.set(20.4, 1.3, 28.1);
      porchG.add(cabFront);

      // Helper for matte-black gooseneck barn sconces (1 by front door + 2 flanking garage!)
      const addBarnSconce = (sx, sy, sz) => {
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.42, 12), blackM);
        shade.position.set(sx, sy, sz);
        porchG.add(shade);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), bulbM);
        bulb.position.set(sx, sy - 0.25, sz);
        porchG.add(bulb);
      };
      addBarnSconce(20.1, 6.85, 27.35);

      if (this.plan.doors.some((d) => d.id === 'd_gar_main' && d.wallId === 'w_gar_south')) {
        addBarnSconce(30.9, 6.85, 34.75);
        addBarnSconce(41.6, 6.85, 34.75);
      }

      // Front yard rose tree mulch bed with terracotta brick border (x: 22.5..29.0, z: 34.5..38.5)
      const roseMulch = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 0.14, 3.8),
        new THREE.MeshLambertMaterial({ color: '#5A3424' })
      );
      roseMulch.position.set(25.6, -0.09, 36.4);
      roseMulch.receiveShadow = true;
      porchG.add(roseMulch);
      const brickM = new THREE.MeshLambertMaterial({ color: '#B45D49' });
      const bN = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.28, 0.35), brickM);
      bN.position.set(25.6, -0.02, 34.5);
      porchG.add(bN);
      const bW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 4.0), brickM);
      bW.position.set(22.4, -0.02, 36.4);
      porchG.add(bW);
      // Blooming rose tree (stem + leafy crown + pink & orange rose blooms!)
      const rStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.8, 6), new THREE.MeshLambertMaterial({ color: '#6E5039' }));
      rStem.position.set(25.5, 1.4, 36.2);
      porchG.add(rStem);
      const rCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), new THREE.MeshLambertMaterial({ color: '#4F7D3E' }));
      rCrown.position.set(25.5, 3.0, 36.2);
      rCrown.scale.set(1.25, 0.65, 1.1);
      rCrown.castShadow = true;
      porchG.add(rCrown);
      for (const [rx, ry, rz, col] of [[24.8, 3.25, 36.7, '#F08CA4'], [26.2, 3.3, 36.6, '#F27D35'], [25.5, 3.4, 35.8, '#F6A4B8']]) {
        const bl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), new THREE.MeshLambertMaterial({ color: col }));
        bl.position.set(rx, ry, rz);
        porchG.add(bl);
      }

      this.houseGroup.add(porchG);
    }

    // Auto-hide existing cedar pergola & redwood garden beds if the user builds a room/deck directly over them!
    if (this.existingPergolaGroup) {
      const pg = BACKYARD.pergola;
      const blocked = this.plan.rooms.some(
        (r) => (r.floorLevel || 1) === 1 && r.x < pg.x + pg.w - 0.5 && r.x + r.w > pg.x + 0.5 && r.z < pg.y + pg.h - 0.5 && r.z + r.h > pg.y + 0.5
      );
      this.existingPergolaGroup.visible = !blocked;
    }
    if (this.existingGardenBedsGroup) {
      const blocked = this.plan.rooms.some(
        (r) => (r.floorLevel || 1) === 1 && r.x < 10.6 && r.x + r.w > 3.8 && r.z < -19.8 && r.z + r.h > -29.8
      );
      this.existingGardenBedsGroup.visible = !blocked;
    }

    if (recenter) {
      this._recenterCamera();
    }

    this._applyWallCutaway();
    this._rebuildSelectionGizmos();
    this.needsRender = true;
  }

  _recenterCamera() {
    if (!this.plan || this.plan.rooms.length === 0) {
      this.target.set(21, 0, 4);
      this.radius = this.camera.aspect < 0.85 ? 115 : 82;
      this._updateCamera();
      return;
    }
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const r of this.plan.rooms) {
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.w);
      minZ = Math.min(minZ, r.z);
      maxZ = Math.max(maxZ, r.z + r.h);
    }
    this.target.set((minX + maxX) / 2, 1.5, (minZ + maxZ) / 2);
    const span = Math.max(46, maxX - minX, maxZ - minZ);
    const portraitBoost = this.camera.aspect < 0.85 ? Math.min(1.8, 0.92 / Math.max(0.42, this.camera.aspect)) : 1;
    this.radius = Math.max(54, span * 1.38 * portraitBoost);
    this._saved3dRadius = this.radius;
    this._updateCamera();
  }

  _buildWall3D(w, doors, windows, extTexBase, trimColor) {
    const dx = w.x2 - w.x1;
    const dz = w.z2 - w.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;

    const fl = w.floorLevel || 1;
    const yOffset = fl === 1 ? 0.2 : FLOOR_H + 0.2;
    const thick = w.kind === 'exterior' ? 0.54 : 0.34;
    const angle = Math.atan2(dz, dx);
    const isSel = this.selection?.kind === 'wall' && this.selection?.id === w.id;

    // Determine room interior paint if adjacent to a room
    let intColor = '#F6F3EC';
    const mx = (w.x1 + w.x2) / 2;
    const mz = (w.z1 + w.z2) / 2;
    for (const r of this.plan.rooms) {
      if ((r.floorLevel || 1) !== fl) continue;
      if (mx >= r.x - 0.4 && mx <= r.x + r.w + 0.4 && mz >= r.z - 0.4 && mz <= r.z + r.h + 0.4) {
        const p = INTERIOR_PAINT_BY_ID[r.wallPaint];
        if (p) { intColor = p.color; break; }
      }
    }

    const openings = [];
    for (const d of doors) {
      const spec = DOOR_TYPES[d.type] || DOOR_TYPES.interior;
      openings.push({
        kind: 'door',
        item: d,
        start: Math.max(0.15, d.offset - d.width / 2),
        end: Math.min(len - 0.15, d.offset + d.width / 2),
        bottom: 0,
        top: spec.height || 7.0,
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
        top: Math.min(FLOOR_H - 0.5, spec.sill + spec.height),
      });
    }
    openings.sort((a, b) => a.start - b.start);

    // Wall material: exterior uses per-wall or global siding/stucco texture, interior uses painted drywall
    let wallMat;
    if (isSel) {
      wallMat = new THREE.MeshLambertMaterial({ color: '#F27C54' });
    } else if (w.kind === 'exterior') {
      const baseExt = w.extSwatch ? this._getExteriorTexture(w.extSwatch) : extTexBase;
      const tex = baseExt.clone();
      tex.needsUpdate = true;
      tex.repeat.set(Math.max(1, len / 6), 1.4);
      wallMat = new THREE.MeshLambertMaterial({ map: tex });
    } else {
      wallMat = new THREE.MeshLambertMaterial({ color: intColor });
    }
    const capMat = new THREE.MeshLambertMaterial({ color: w.isNew ? '#1F7A5C' : '#525C66' });
    const trimMat = new THREE.MeshLambertMaterial({ color: trimColor });

    const wallGroup = new THREE.Group();
    wallGroup.position.set(w.x1, yOffset, w.z1);
    wallGroup.rotation.y = -angle;

    const lowerGroup = new THREE.Group();
    const upperGroup = new THREE.Group();
    wallGroup.add(lowerGroup);
    wallGroup.add(upperGroup);

    const addSeg = (x0, x1, y0, y1) => {
      const sw = x1 - x0;
      const sh = y1 - y0;
      if (sw < 0.05 || sh < 0.05) return;
      if (y0 < WALL_CUT_H) {
        const lt = Math.min(y1, WALL_CUT_H);
        const lh = lt - y0;
        if (lh > 0.04) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(sw, lh, thick), wallMat);
          m.position.set((x0 + x1) / 2, y0 + lh / 2, 0);
          m.castShadow = true;
          m.receiveShadow = true;
          m.userData = { pickKind: 'wall', pickId: w.id };
          lowerGroup.add(m);
          this.pickables.push(m);
        }
      }
      if (y1 > WALL_CUT_H) {
        const ub = Math.max(y0, WALL_CUT_H);
        const uh = y1 - ub;
        if (uh > 0.04) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(sw, uh, thick), wallMat);
          m.position.set((x0 + x1) / 2, ub + uh / 2, 0);
          m.castShadow = true;
          m.receiveShadow = true;
          m.userData = { pickKind: 'wall', pickId: w.id };
          upperGroup.add(m);
          this.pickables.push(m);
        }
      }
    };

    let cursor = 0;
    for (const op of openings) {
      if (op.start > cursor) addSeg(cursor, op.start, 0, FLOOR_H);
      if (op.bottom > 0.05) addSeg(op.start, op.end, 0, op.bottom);
      if (op.top < FLOOR_H - 0.05) addSeg(op.start, op.end, op.top, FLOOR_H);

      const opW = op.end - op.start;
      const opMid = (op.start + op.end) / 2;

      if (op.kind === 'window') {
        const win = op.item;
        const spec = WINDOW_TYPES[win.type] || WINDOW_TYPES.standard;
        const winH = op.top - op.bottom;
        const isSelWin = this.selection?.kind === 'window' && this.selection?.id === win.id;
        const frameMat = new THREE.MeshLambertMaterial({ color: isSelWin ? '#F27C54' : '#F4F2EC' });

        // Translucent reflective glass
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(opW - 0.16, winH - 0.16, 0.1),
          new THREE.MeshPhongMaterial({ color: '#A5DDF2', transparent: true, opacity: 0.48, shininess: 95 })
        );
        glass.position.set(opMid, op.bottom + winH / 2, 0);
        glass.userData = { pickKind: 'window', pickId: win.id };
        upperGroup.add(glass);
        this.pickables.push(glass);

        // Sill & header frame
        const sill = new THREE.Mesh(new THREE.BoxGeometry(opW + 0.2, 0.18, thick + 0.2), frameMat);
        sill.position.set(opMid, op.bottom + 0.06, 0);
        upperGroup.add(sill);
        const head = new THREE.Mesh(new THREE.BoxGeometry(opW + 0.2, 0.16, thick + 0.16), frameMat);
        head.position.set(opMid, op.top - 0.06, 0);
        upperGroup.add(head);

        // Mullions (especially crisp on the 3-panel Tall Modern Window!)
        const panels = spec.panels || 2;
        for (let p = 0; p <= panels; p += 1) {
          const px = op.start + (opW / panels) * p;
          const mull = new THREE.Mesh(new THREE.BoxGeometry(0.14, winH, thick + 0.08), frameMat);
          mull.position.set(px, op.bottom + winH / 2, 0);
          upperGroup.add(mull);
        }
      } else if (op.kind === 'door') {
        const d = op.item;
        const spec = DOOR_TYPES[d.type] || DOOR_TYPES.interior;
        const isSelDoor = this.selection?.kind === 'door' && this.selection?.id === d.id;
        const isSliding = d.type === 'sliding';
        const isGarage = d.type === 'garage';
        const leafMat = isSliding
          ? new THREE.MeshPhongMaterial({ color: isSelDoor ? '#F27C54' : '#9BD4EC', transparent: true, opacity: 0.45 })
          : new THREE.MeshLambertMaterial({ color: isSelDoor ? '#F27C54' : spec.color });

        const leaf = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.14, op.top - 0.08, 0.16), leafMat);
        leaf.userData = { pickKind: 'door', pickId: d.id };
        this.pickables.push(leaf);

        // Door casing trim (top + crisp side jambs!)
        const topTrim = new THREE.Mesh(new THREE.BoxGeometry(opW + 0.34, 0.22, thick + 0.14), trimMat);
        topTrim.position.set(opMid, op.top - 0.02, 0);
        upperGroup.add(topTrim);
        if (d.type === 'entry') {
          for (const sx of [op.start - 0.08, op.end + 0.08]) {
            const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, op.top, thick + 0.12), trimMat);
            jamb.position.set(sx, op.top / 2, 0);
            upperGroup.add(jamb);
          }
          // Warm amber semicircular fanlight glass window on the navy front entry door!
          const fanlight = new THREE.Mesh(
            new THREE.CylinderGeometry(0.75, 0.75, 0.2, 16, 1, false, 0, Math.PI),
            new THREE.MeshBasicMaterial({ color: '#E8A44A' })
          );
          fanlight.rotation.z = Math.PI / 2;
          fanlight.rotation.y = Math.PI / 2;
          fanlight.position.set(0, op.top * 0.31, 0);
          leaf.add(fanlight);
        }

        if (isGarage || isSliding || d.type === 'closet') {
          leaf.position.set(opMid, op.top / 2, 0);
          upperGroup.add(leaf);
          if (isGarage) {
            // Iconic twin dark arched top windows + horizontal panel grooves on the white garage door!
            const winM = new THREE.MeshLambertMaterial({ color: '#273038' });
            const lineM = new THREE.MeshLambertMaterial({ color: '#D7D5CE' });
            for (const wx of [-opW * 0.22, opW * 0.22]) {
              const gWin = new THREE.Mesh(new THREE.BoxGeometry(opW * 0.34, 0.95, 0.2), winM);
              gWin.position.set(wx, op.top * 0.34, 0);
              leaf.add(gWin);
            }
            for (const py of [-op.top * 0.24, 0, op.top * 0.16]) {
              const groove = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.3, 0.06, 0.19), lineM);
              groove.position.set(0, py, 0);
              leaf.add(groove);
            }
          }
        } else {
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

    if (cursor < len) addSeg(cursor, len, 0, FLOOR_H);

    // Wall caps
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(len + thick * 0.45, 0.12, thick + 0.04), capMat);
    topCap.position.set(len / 2, FLOOR_H + 0.05, 0);
    upperGroup.add(topCap);

    const cutCap = new THREE.Mesh(new THREE.BoxGeometry(len + thick * 0.4, 0.1, thick + 0.04), capMat);
    cutCap.position.set(len / 2, WALL_CUT_H + 0.04, 0);
    lowerGroup.add(cutCap);

    this.houseGroup.add(wallGroup);
    this.wallRecords.push({
      wall: w,
      floorLevel: fl,
      lowerGroup,
      upperGroup,
      cutCap,
      midX: mx,
      midZ: mz,
      isExterior: w.kind === 'exterior',
    });
  }

  // ---------------------------------------------------------------------------
  // Auto-Roof Generator (Hip / Gable / Shed / Flat + Paintable Swatches!)
  // ---------------------------------------------------------------------------
  _createHipRoofMesh(w, d, h, mat) {
    const hw = w / 2;
    const hd = d / 2;
    const ridgeW = Math.max(0.2, Math.abs(w - d) * 0.42);
    const alongX = w >= d;
    const rx = alongX ? ridgeW : 0.1;
    const rz = alongX ? 0.1 : ridgeW;

    const vertices = new Float32Array([
      // South face
      -hw, 0, hd,  hw, 0, hd,  rx, h, rz,
      -hw, 0, hd,  rx, h, rz,  -rx, h, rz,
      // North face
      hw, 0, -hd,  -hw, 0, -hd,  -rx, h, -rz,
      hw, 0, -hd,  -rx, h, -rz,  rx, h, -rz,
      // East face
      hw, 0, hd,  hw, 0, -hd,  rx, h, -rz,
      hw, 0, hd,  rx, h, -rz,  rx, h, rz,
      // West face
      -hw, 0, -hd,  -hw, 0, hd,  -rx, h, rz,
      -hw, 0, -hd,  -rx, h, rz,  -rx, h, -rz,
    ]);
    const uvs = new Float32Array([
      0, 0, w / 6, 0, w / 8, d / 6,
      0, 0, w / 8, d / 6, 0.5, d / 6,
      0, 0, w / 6, 0, w / 8, d / 6,
      0, 0, w / 8, d / 6, 0.5, d / 6,
      0, 0, d / 6, 0, d / 8, w / 6,
      0, 0, d / 8, w / 6, 0.5, w / 6,
      0, 0, d / 6, 0, d / 8, w / 6,
      0, 0, d / 8, w / 6, 0.5, w / 6,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }

  _createGableRoofMesh(w, d, h, mat, gableWallMat) {
    const g = new THREE.Group();
    const hw = w / 2;
    const hd = d / 2;
    const alongX = w >= d;
    const endMat = gableWallMat.clone();
    endMat.side = THREE.DoubleSide;

    if (alongX) {
      const slopeVerts = new Float32Array([
        // South slope
        -hw, 0, hd,  hw, 0, hd,  hw, h, 0,
        -hw, 0, hd,  hw, h, 0,  -hw, h, 0,
        // North slope
        hw, 0, -hd,  -hw, 0, -hd,  -hw, h, 0,
        hw, 0, -hd,  -hw, h, 0,  hw, h, 0,
      ]);
      const uvs = new Float32Array([
        0, 0, w / 5, 0, w / 5, d / 5,
        0, 0, w / 5, d / 5, 0, d / 5,
        0, 0, w / 5, 0, w / 5, d / 5,
        0, 0, w / 5, d / 5, 0, d / 5,
      ]);
      const slopeGeo = new THREE.BufferGeometry();
      slopeGeo.setAttribute('position', new THREE.BufferAttribute(slopeVerts, 3));
      slopeGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      slopeGeo.computeVertexNormals();
      g.add(new THREE.Mesh(slopeGeo, mat));

      const gx = Math.max(0.4, hw - 0.85);
      const gz = Math.max(0.4, hd - 0.08);
      const endVerts = new Float32Array([
        gx, 0, gz,  gx, 0, -gz,  gx, h, 0,
        -gx, 0, -gz,  -gx, 0, gz,  -gx, h, 0,
      ]);
      const endGeo = new THREE.BufferGeometry();
      endGeo.setAttribute('position', new THREE.BufferAttribute(endVerts, 3));
      endGeo.computeVertexNormals();
      g.add(new THREE.Mesh(endGeo, endMat));
    } else {
      const slopeVerts = new Float32Array([
        // East slope
        hw, 0, hd,  hw, 0, -hd,  0, h, -hd,
        hw, 0, hd,  0, h, -hd,  0, h, hd,
        // West slope
        -hw, 0, -hd,  -hw, 0, hd,  0, h, hd,
        -hw, 0, -hd,  0, h, hd,  0, h, -hd,
      ]);
      const uvs = new Float32Array([
        0, 0, d / 5, 0, d / 5, w / 5,
        0, 0, d / 5, w / 5, 0, w / 5,
        0, 0, d / 5, 0, d / 5, w / 5,
        0, 0, d / 5, w / 5, 0, w / 5,
      ]);
      const slopeGeo = new THREE.BufferGeometry();
      slopeGeo.setAttribute('position', new THREE.BufferAttribute(slopeVerts, 3));
      slopeGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      slopeGeo.computeVertexNormals();
      g.add(new THREE.Mesh(slopeGeo, mat));

      const gx = Math.max(0.4, hw - 0.08);
      const gz = Math.max(0.4, hd - 0.85);
      const endVerts = new Float32Array([
        -gx, 0, gz,  gx, 0, gz,  0, h, gz,
        gx, 0, -gz,  -gx, 0, -gz,  0, h, -gz,
      ]);
      const endGeo = new THREE.BufferGeometry();
      endGeo.setAttribute('position', new THREE.BufferAttribute(endVerts, 3));
      endGeo.computeVertexNormals();
      g.add(new THREE.Mesh(endGeo, endMat));
    }
    return g;
  }

  _computeRoofWings(enclosed) {
    if (enclosed.length <= 3) {
      return enclosed.map((r) => ({ minX: r.x, maxX: r.x + r.w, minZ: r.z, maxZ: r.z + r.h }));
    }

    // Exact coordinate-compressed union -> minimal maximal-rectangle architectural wing cover!
    // Prevents tiny closets/baths/hallways from creating bumpy mini-pyramids in the middle of the roof.
    const xSet = new Set();
    const zSet = new Set();
    for (const r of enclosed) {
      xSet.add(Math.round(r.x * 2) / 2);
      xSet.add(Math.round((r.x + r.w) * 2) / 2);
      zSet.add(Math.round(r.z * 2) / 2);
      zSet.add(Math.round((r.z + r.h) * 2) / 2);
    }
    const xs = Array.from(xSet).sort((a, b) => a - b);
    const zs = Array.from(zSet).sort((a, b) => a - b);
    const nx = xs.length - 1;
    const nz = zs.length - 1;

    if (nx <= 0 || nz <= 0 || nx > 26 || nz > 26) {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const r of enclosed) {
        minX = Math.min(minX, r.x);
        maxX = Math.max(maxX, r.x + r.w);
        minZ = Math.min(minZ, r.z);
        maxZ = Math.max(maxZ, r.z + r.h);
      }
      return [{ minX, maxX, minZ, maxZ }];
    }

    const occ = Array.from({ length: nz }, () => new Array(nx).fill(false));
    const uncov = Array.from({ length: nz }, () => new Array(nx).fill(false));
    const cellArea = Array.from({ length: nz }, () => new Array(nx).fill(0));
    let remainingArea = 0;

    for (let iz = 0; iz < nz; iz += 1) {
      const cz = (zs[iz] + zs[iz + 1]) / 2;
      const dz = zs[iz + 1] - zs[iz];
      for (let ix = 0; ix < nx; ix += 1) {
        const cx = (xs[ix] + xs[ix + 1]) / 2;
        const dx = xs[ix + 1] - xs[ix];
        const inside = enclosed.some((r) => cx > r.x + 0.01 && cx < r.x + r.w - 0.01 && cz > r.z + 0.01 && cz < r.z + r.h - 0.01);
        occ[iz][ix] = inside;
        uncov[iz][ix] = inside;
        cellArea[iz][ix] = dx * dz;
        if (inside) remainingArea += dx * dz;
      }
    }

    const wings = [];
    for (let iter = 0; iter < 8 && remainingArea > 1.0; iter += 1) {
      let best = null;
      let bestScore = -1;

      for (let z0 = 0; z0 < nz; z0 += 1) {
        const colSolid = new Array(nx).fill(true);
        for (let z1 = z0; z1 < nz; z1 += 1) {
          for (let ix = 0; ix < nx; ix += 1) {
            if (!occ[z1][ix]) colSolid[ix] = false;
          }
          // Scan maximal solid horizontal runs across [z0..z1]
          let x0 = 0;
          while (x0 < nx) {
            while (x0 < nx && !colSolid[x0]) x0 += 1;
            if (x0 >= nx) break;
            let x1 = x0;
            while (x1 < nx && colSolid[x1]) x1 += 1;
            // Evaluate this maximal solid span [x0..x1-1] x [z0..z1]
            let uncovA = 0;
            let totalA = 0;
            for (let rz = z0; rz <= z1; rz += 1) {
              for (let rx = x0; rx < x1; rx += 1) {
                totalA += cellArea[rz][rx];
                if (uncov[rz][rx]) uncovA += cellArea[rz][rx];
              }
            }
            if (uncovA > 0.5) {
              const score = uncovA * 8 + totalA;
              if (score > bestScore) {
                bestScore = score;
                best = { x0, x1, z0, z1 };
              }
            }
            x0 = x1;
          }
        }
      }

      if (!best) break;
      for (let rz = best.z0; rz <= best.z1; rz += 1) {
        for (let rx = best.x0; rx < best.x1; rx += 1) {
          if (uncov[rz][rx]) {
            uncov[rz][rx] = false;
            remainingArea -= cellArea[rz][rx];
          }
        }
      }
      wings.push({
        minX: xs[best.x0],
        maxX: xs[best.x1],
        minZ: zs[best.z0],
        maxZ: zs[best.z1 + 1],
      });
    }

    return wings.sort((a, b) => (b.maxX - b.minX) * (b.maxZ - b.minZ) - (a.maxX - a.minX) * (a.maxZ - a.minZ));
  }

  _buildAutoRoof(trimColor) {
    const rg = new THREE.Group();
    const roofTex = this._getRoofTexture(this.plan.style?.roofMaterial || 'shingle_light');
    const roofMat = new THREE.MeshLambertMaterial({ map: roofTex, side: THREE.DoubleSide });
    const trimMat = new THREE.MeshLambertMaterial({ color: trimColor });
    const gableWallMat = new THREE.MeshLambertMaterial({
      color: (EXTERIOR_SWATCH_BY_ID[this.plan.style?.exterior] || EXTERIOR_SWATCH_BY_ID.dove_gray_orig).base,
    });
    const style = this.plan.style?.roofStyle || 'hip';
    const pitch = Number(this.plan.style?.roofPitch) || 0.30;

    // Clean architectural wing decomposition: stepped gables for 1-3 room custom builds,
    // and seamless intersecting maximal roof masses for multi-room houses!
    for (const fl of [1, 2]) {
      const enclosed = this.plan.rooms.filter((r) => (r.floorLevel || 1) === fl && r.type !== 'patio');
      if (enclosed.length === 0) continue;

      const wings = this._computeRoofWings(enclosed);

      const yTop = (fl === 1 ? FLOOR_H : FLOOR_H * 2) + 0.25;
      for (let wi = 0; wi < wings.length; wi += 1) {
        const wg = wings[wi];
        const rw = wg.maxX - wg.minX + 1.8;
        const rd = wg.maxZ - wg.minZ + 1.8;
        const cx = (wg.minX + wg.maxX) / 2;
        const cz = (wg.minZ + wg.maxZ) / 2;
        const roofH = Math.max(2.4, Math.min(10.5, Math.min(rw, rd) * pitch));

        // Fascia trim
        const fascia = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.45, rd), trimMat);
        fascia.position.set(cx, yTop + wi * 0.02, cz);
        fascia.castShadow = true;
        fascia.userData = { pickKind: 'roof', pickId: `roof_${fl}_${wi}` };
        rg.add(fascia);
        this.pickables.push(fascia);

        let topMesh;
        if (style === 'flat') {
          topMesh = new THREE.Mesh(new THREE.BoxGeometry(rw - 0.5, 0.75, rd - 0.5), roofMat);
          topMesh.position.set(cx, yTop + 0.52 + wi * 0.02, cz);
        } else if (style === 'shed') {
          const hw = rw / 2, hd = rd / 2;
          const shedH = roofH * 0.72;
          const sv = new Float32Array([
            -hw, 0, hd,  hw, 0, hd,  hw, shedH, -hd,
            -hw, 0, hd,  hw, shedH, -hd,  -hw, shedH, -hd,
          ]);
          const sg = new THREE.BufferGeometry();
          sg.setAttribute('position', new THREE.BufferAttribute(sv, 3));
          sg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 5, 0, 5, 5, 0, 0, 5, 5, 0, 5]), 2));
          sg.computeVertexNormals();
          topMesh = new THREE.Mesh(sg, roofMat);
          topMesh.position.set(cx, yTop + 0.22 + wi * 0.02, cz);
        } else if (style === 'gable') {
          topMesh = this._createGableRoofMesh(rw, rd, roofH, roofMat, gableWallMat);
          topMesh.position.set(cx, yTop + 0.18 + wi * 0.02, cz);
        } else {
          topMesh = this._createHipRoofMesh(rw, rd, roofH, roofMat);
          topMesh.position.set(cx, yTop + 0.18 + wi * 0.02, cz);
        }

        topMesh.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            child.userData = { pickKind: 'roof', pickId: `roof_${fl}_${wi}` };
            this.pickables.push(child);
          }
        });
        rg.add(topMesh);
      }
    }

    this.roofGroup = rg;
    this.roofGroup.visible = this.showRoof && this.wallMode === 'full';
    this.houseGroup.add(rg);
  }

  _applyWallCutaway() {
    const camDirX = this.camera.position.x - this.target.x;
    const camDirZ = this.camera.position.z - this.target.z;

    if (this.roofGroup) {
      this.roofGroup.visible = this.showRoof && this.wallMode === 'full';
    }
    this._syncNeighborCutaways();

    for (const wm of this.wallRecords) {
      if (this.wallMode === 'full') {
        wm.upperGroup.visible = true;
        wm.lowerGroup.scale.y = 1;
        wm.cutCap.visible = false;
      } else if (this.wallMode === 'down') {
        wm.upperGroup.visible = false;
        wm.lowerGroup.scale.y = WALL_DOWN_H / WALL_CUT_H;
        wm.cutCap.visible = true;
      } else {
        const relX = wm.midX - this.target.x;
        const relZ = wm.midZ - this.target.z;
        const dot = relX * camDirX + relZ * camDirZ;
        const shouldCut = this.cameraView === 'top' || dot > -45 || !wm.isExterior;
        wm.upperGroup.visible = !shouldCut;
        wm.lowerGroup.scale.y = 1;
        wm.cutCap.visible = shouldCut;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Sims 4 Selection Highlight + 4 White Push/Pull Arrow Gizmos!
  // ---------------------------------------------------------------------------
  _rebuildSelectionGizmos() {
    while (this.gizmoGroup.children.length > 0) {
      this.gizmoGroup.remove(this.gizmoGroup.children.pop());
    }
    this.gizmoHandles = [];
    if (!this.plan || !this.selection || this.selection.kind !== 'room') return;

    const r = this.plan.rooms.find((rm) => rm.id === this.selection.id);
    if (!r) return;

    const fl = r.floorLevel || 1;
    const yBase = fl === 1 ? 0.25 : FLOOR_H + 0.25;
    const yRim = yBase + (this.wallMode === 'down' ? WALL_DOWN_H : this.wallMode === 'full' ? FLOOR_H : WALL_CUT_H) + 0.15;
    const cx = r.x + r.w / 2;
    const cz = r.z + r.h / 2;

    // 1. Crisp white selection wireframe box (just like The Sims 4!)
    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(r.w + 0.14, yRim - yBase, r.h + 0.14));
    const wire = new THREE.LineSegments(boxEdges, new THREE.LineBasicMaterial({ color: '#FFFFFF' }));
    wire.position.set(cx, (yBase + yRim) / 2, cz);
    this.gizmoGroup.add(wire);

    // 2. Glowing yellow top rim strip around selected room
    const rimMat = new THREE.MeshBasicMaterial({ color: '#FACC15', transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const rimT = 0.65;
    const addRim = (x, z, w, d) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), rimMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, yRim + 0.05, z);
      this.gizmoGroup.add(m);
    };
    addRim(cx, r.z, r.w, rimT);
    addRim(cx, r.z + r.h, r.w, rimT);
    addRim(r.x, cz, rimT, r.h);
    addRim(r.x + r.w, cz, rimT, r.h);

    // 3. Four outward-facing WHITE 3D Push/Pull Arrow Gizmos (N, S, E, W)!
    const arrowY = yBase + 2.6;
    const dirs = [
      { edge: 'n', x: cx, z: r.z - 1.6, rotY: Math.PI },
      { edge: 's', x: cx, z: r.z + r.h + 1.6, rotY: 0 },
      { edge: 'e', x: r.x + r.w + 1.6, z: cz, rotY: Math.PI / 2 },
      { edge: 'w', x: r.x - 1.6, z: cz, rotY: -Math.PI / 2 },
    ];
    for (const d of dirs) {
      const ag = new THREE.Group();
      ag.position.set(d.x, arrowY, d.z);
      ag.rotation.y = d.rotY;

      const whiteMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
      const outlineMat = new THREE.MeshBasicMaterial({ color: '#1F7A5C' });

      // Double-sided chevron/arrow mesh with generous invisible hit box so grabbing is effortless!
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 4), whiteMat);
      cone.rotation.x = Math.PI / 2;
      cone.position.z = 0.45;
      ag.add(cone);

      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 1.25), outlineMat);
      stem.position.z = -0.55;
      ag.add(stem);

      // Generous invisible collider for touch & mouse
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 3.0, 3.6),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData = { gizmoEdge: d.edge, roomId: r.id };
      ag.add(hitMesh);
      this.gizmoHandles.push(hitMesh);

      this.gizmoGroup.add(ag);
    }
    this.needsRender = true;
  }

  // ---------------------------------------------------------------------------
  // 3D Furniture & Exterior Landscaping Procedural Meshes
  // ---------------------------------------------------------------------------
  _buildFurniture3D(f) {
    const spec = FURNITURE_BY_ID[f.catalogId];
    if (!spec) return null;
    const fl = f.floorLevel || 1;
    const yBase = fl === 1 ? 0.22 : FLOOR_H + 0.22;
    const isSel = this.selection?.kind === 'furniture' && this.selection?.id === f.id;

    const g = new THREE.Group();
    g.position.set(f.x, yBase, f.z);
    g.rotation.y = -(f.rot * Math.PI) / 180;

    const mainMat = new THREE.MeshLambertMaterial({ color: isSel ? '#F27C54' : spec.color });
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
        addBox(spec.w, 0.65, spec.d, 0, 0.45, 0, woodMat);
        addBox(spec.w - 0.2, 0.75, spec.d - 0.2, 0, 1.1, 0, accMat);
        addBox(spec.w - 0.15, 0.42, spec.d * 0.65, 0, 1.48, spec.d * 0.16, mainMat);
        addBox(spec.w, 3.1, 0.32, 0, 1.55, -spec.d / 2 + 0.16, woodMat);
        const pCount = spec.w > 4 ? 2 : 1;
        const pw = (spec.w - 0.8) / pCount - 0.15;
        for (let i = 0; i < pCount; i += 1) {
          addBox(pw, 0.42, 1.15, -spec.w / 2 + 0.45 + pw / 2 + i * (pw + 0.25), 1.65, -spec.d / 2 + 1.0, whiteMat);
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
        for (const lx of [-spec.w / 2 + 0.5, spec.w / 2 - 0.5]) {
          for (const lz of [-spec.d / 2 + 1.0, spec.d / 2 - 1.0]) {
            addBox(0.28, 2.4, 0.28, lx, 1.2, lz, woodMat);
          }
        }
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
      case 'stairs': {
        const steps = 11;
        for (let i = 0; i < steps; i += 1) {
          const sh = (FLOOR_H / steps) * (i + 1);
          const sz = -spec.d / 2 + (spec.d / steps) * (i + 0.5);
          addBox(spec.w, sh, spec.d / steps + 0.05, 0, sh / 2, sz, mainMat);
        }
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
      case 'rug': {
        addBox(spec.w, 0.05, spec.d, 0, 0.04, 0, mainMat);
        break;
      }
      default: {
        addBox(spec.w, spec.h, spec.d, 0, spec.h / 2, 0, mainMat);
      }
    }

    if (isSel) {
      this._addSimsFootprintRing(g, spec.w + 0.6, spec.d + 0.6, '#22C55E');
    }
    return g;
  }

  _buildExterior3D(ex) {
    const spec = EXTERIOR_BY_ID[ex.catalogId];
    if (!spec) return null;
    const isSel = this.selection?.kind === 'exterior' && this.selection?.id === ex.id;
    const g = new THREE.Group();
    // Sit neatly on deck if placed over a patio room!
    let yBase = -0.14;
    for (const r of this.plan.rooms) {
      if (r.type === 'patio' && ex.x >= r.x && ex.x <= r.x + r.w && ex.z >= r.z && ex.z <= r.z + r.h) {
        yBase = 0.14;
        break;
      }
    }
    g.position.set(ex.x, yBase, ex.z);
    g.rotation.y = -(ex.rot * Math.PI) / 180;

    const mainMat = new THREE.MeshLambertMaterial({ color: isSel ? '#F27C54' : spec.color });
    const accMat = new THREE.MeshLambertMaterial({ color: spec.accent });
    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = h > 0.25;
      m.receiveShadow = true;
      m.userData = { pickKind: 'exterior', pickId: ex.id };
      g.add(m);
      this.pickables.push(m);
      return m;
    };

    switch (spec.shape) {
      case 'picnic': {
        addBox(spec.w, 0.22, 2.2, 0, 2.35, 0, mainMat);
        addBox(spec.w, 0.2, 1.0, 0, 1.35, -1.75, accMat);
        addBox(spec.w, 0.2, 1.0, 0, 1.35, 1.75, accMat);
        addBox(0.35, 2.3, 3.8, -spec.w / 2 + 0.9, 1.15, 0, accMat);
        addBox(0.35, 2.3, 3.8, spec.w / 2 - 0.9, 1.15, 0, accMat);
        break;
      }
      case 'patio_lounge': {
        addBox(spec.w, 1.1, 2.6, 0, 0.65, -1.2, mainMat);
        addBox(spec.w - 0.4, 0.9, 0.5, 0, 1.6, -2.2, accMat);
        addBox(3.4, 0.85, 1.9, 0, 0.45, 1.5, accMat);
        break;
      }
      case 'pergola': {
        const hw = spec.w / 2 - 0.4, hd = spec.d / 2 - 0.4;
        for (const px of [-hw, hw]) {
          for (const pz of [-hd, hd]) {
            addBox(0.55, 8.2, 0.55, px, 4.1, pz, accMat);
          }
        }
        addBox(spec.w, 0.55, 0.55, 0, 8.3, -hd, mainMat);
        addBox(spec.w, 0.55, 0.55, 0, 8.3, hd, mainMat);
        for (let bx = -hw; bx <= hw + 0.1; bx += 1.6) {
          addBox(0.28, 0.45, spec.d, bx, 8.65, 0, mainMat);
        }
        break;
      }
      case 'firepit': {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 1.35, 14), mainMat);
        ring.position.y = 0.68;
        ring.castShadow = true;
        ring.userData = { pickKind: 'exterior', pickId: ex.id };
        g.add(ring);
        this.pickables.push(ring);
        const ember = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.3, 12), accMat);
        ember.position.y = 1.25;
        g.add(ember);
        break;
      }
      case 'cypress': {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.0, 6), new THREE.MeshLambertMaterial({ color: '#6D4E35' }));
        trunk.position.y = 1.0;
        g.add(trunk);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 10.5, 8), mainMat);
        cone.position.y = 6.2;
        cone.castShadow = true;
        cone.userData = { pickKind: 'exterior', pickId: ex.id };
        g.add(cone);
        this.pickables.push(cone);
        break;
      }
      case 'shrub': {
        for (const [ox, oz, rad] of [[-0.65, 0, 1.1], [0.7, 0.25, 0.95], [0, -0.45, 0.85]]) {
          const b = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), mainMat);
          b.position.set(ox, rad * 0.85, oz);
          b.castShadow = true;
          b.userData = { pickKind: 'exterior', pickId: ex.id };
          g.add(b);
          this.pickables.push(b);
        }
        break;
      }
      case 'planter': {
        addBox(spec.w, 1.35, spec.d, 0, 0.68, 0, mainMat);
        addBox(spec.w - 0.4, 0.65, spec.d - 0.4, 0, 1.55, 0, accMat);
        break;
      }
      case 'palm': {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 12.0, 8), accMat);
        trunk.position.y = 6.0;
        trunk.castShadow = true;
        trunk.userData = { pickKind: 'exterior', pickId: ex.id };
        g.add(trunk);
        this.pickables.push(trunk);
        for (let i = 0; i < 6; i += 1) {
          const a = (i * Math.PI) / 3;
          const frond = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 1.2), mainMat);
          frond.position.set(Math.cos(a) * 1.9, 12.1, Math.sin(a) * 1.9);
          frond.rotation.y = -a;
          frond.rotation.z = -0.35;
          frond.castShadow = true;
          frond.userData = { pickKind: 'exterior', pickId: ex.id };
          g.add(frond);
          this.pickables.push(frond);
        }
        break;
      }
      case 'tree': {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.56, 4.0, 7), new THREE.MeshLambertMaterial({ color: '#6E4E37' }));
        trunk.position.y = 2.0;
        trunk.castShadow = true;
        g.add(trunk);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8, 1), mainMat);
        crown.position.y = 5.6;
        crown.castShadow = true;
        crown.userData = { pickKind: 'exterior', pickId: ex.id };
        g.add(crown);
        this.pickables.push(crown);
        break;
      }
      case 'shed': {
        addBox(spec.w, 6.2, spec.d, 0, 3.1, 0, mainMat);
        const r = this._createHipRoofMesh(spec.w + 0.8, spec.d + 0.8, 2.0, accMat);
        r.position.y = 6.2;
        g.add(r);
        break;
      }
      case 'plant': {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.48, 1.2, 10), accMat);
        pot.position.y = 0.6;
        pot.castShadow = true;
        pot.userData = { pickKind: 'exterior', pickId: ex.id };
        g.add(pot);
        this.pickables.push(pot);
        const fern = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), mainMat);
        fern.position.y = 1.9;
        fern.castShadow = true;
        fern.userData = { pickKind: 'exterior', pickId: ex.id };
        g.add(fern);
        this.pickables.push(fern);
        break;
      }
      case 'paver': {
        addBox(spec.w, 0.14, spec.d, 0, 0.08, 0, mainMat);
        break;
      }
      default: {
        addBox(0.28, 6.8, 0.28, 0, 3.4, 0, mainMat);
        addBox(0.9, 0.9, 0.9, 0, 7.0, 0, accMat);
      }
    }

    if (isSel) {
      this._addSimsFootprintRing(g, spec.w + 0.6, spec.d + 0.6, '#22C55E');
    }
    return g;
  }

  // Sims 4-style bright green square placement outline + 4 outward direction triangles!
  _addSimsFootprintRing(parent, w, d, color = '#22C55E') {
    const hw = w / 2, hd = d / 2;
    const pts = [
      new THREE.Vector3(-hw, 0.12, -hd),
      new THREE.Vector3(hw, 0.12, -hd),
      new THREE.Vector3(hw, 0.12, hd),
      new THREE.Vector3(-hw, 0.12, hd),
      new THREE.Vector3(-hw, 0.12, -hd),
    ];
    parent.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color })
      )
    );
    // Outward green orientation triangles (just like step_52.png in the YouTube Short!)
    const triMat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const arrows = [
      [0, -hd - 0.45, Math.PI],
      [0, hd + 0.45, 0],
      [hw + 0.45, 0, Math.PI / 2],
      [-hw - 0.45, 0, -Math.PI / 2],
    ];
    for (const [ax, az, rot] of arrows) {
      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 3), triMat);
      tri.rotation.x = Math.PI / 2;
      tri.rotation.z = -rot;
      tri.position.set(ax, 0.14, az);
      parent.add(tri);
    }
  }

  // ---------------------------------------------------------------------------
  // Live Ghost Previews (Drag Room, Wall, Door/Window Snap, Furniture/Decor)
  // ---------------------------------------------------------------------------
  _clearPreview() {
    while (this.previewGroup.children.length > 0) {
      this.previewGroup.remove(this.previewGroup.children.pop());
    }
    this.cb.onLiveTooltip(null);
    this.needsRender = true;
  }

  _showRoomGhost(x, z, w, h, roomType, clientX, clientY) {
    this._clearPreview();
    const fl = this.activeFloor;
    const yBase = fl === 1 ? 0.1 : FLOOR_H + 0.1;
    const check = validateRoomBounds({ x, z, w, h }, fl, roomType);
    const valid = check.ok && w >= 3 && h >= 3;
    const color = valid ? '#22C55E' : '#EF4444';
    const boxH = roomType === 'patio' ? 0.4 : FLOOR_H;

    // Translucent 3D room ghost volume (just like step_2.png in the Sims 4 Short!)
    const ghost = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.5, w), boxH, Math.max(0.5, h)),
      new THREE.MeshBasicMaterial({
        color: valid ? '#CBD5E1' : '#FCA5A5',
        transparent: true,
        opacity: 0.42,
      })
    );
    ghost.position.set(x + w / 2, yBase + boxH / 2, z + h / 2);
    this.previewGroup.add(ghost);

    // Bright green/red ground footprint outline
    const fpPts = [
      new THREE.Vector3(x, yBase + 0.08, z),
      new THREE.Vector3(x + w, yBase + 0.08, z),
      new THREE.Vector3(x + w, yBase + 0.08, z + h),
      new THREE.Vector3(x, yBase + 0.08, z + h),
      new THREE.Vector3(x, yBase + 0.08, z),
    ];
    this.previewGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(fpPts),
        new THREE.LineBasicMaterial({ color })
      )
    );

    // Sims vertical white guide pole at corner
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, boxH + 3.5, 6),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
    );
    pole.position.set(x + w, yBase + (boxH + 3.5) / 2, z + h);
    this.previewGroup.add(pole);

    const estCost = estimateSingleRoomCost({ w, h, type: roomType, floorLevel: fl, isNew: true }, true);
    const label = valid
      ? `${formatMoney(estCost)} · ${w.toFixed(1)}' × ${h.toFixed(1)}' (${Math.round(w * h)} sf)`
      : check.reason || 'Drag bigger (min 3\' × 3\')';
    this.cb.onLiveTooltip({ text: label, x: clientX, y: clientY, invalid: !valid });
    this.needsRender = true;
  }

  _showWallGhost(x1, z1, x2, z2, kind, clientX, clientY) {
    this._clearPreview();
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.25) return;
    const yBase = this.activeFloor === 1 ? 0.15 : FLOOR_H + 0.15;
    const thick = kind === 'exterior' ? 0.54 : 0.34;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(len, FLOOR_H, thick),
      new THREE.MeshBasicMaterial({ color: '#22C55E', transparent: true, opacity: 0.42 })
    );
    m.position.set((x1 + x2) / 2, yBase + FLOOR_H / 2, (z1 + z2) / 2);
    m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    this.previewGroup.add(m);
    const rate = kind === 'exterior' ? 380 : 185;
    this.cb.onLiveTooltip({
      text: `${formatMoney(len * rate)} · ${len.toFixed(1)}' wall`,
      x: clientX,
      y: clientY,
      invalid: false,
    });
    this.needsRender = true;
  }

  _showOpeningSnapGhost(snapInfo, kind, subType, clientX, clientY) {
    this._clearPreview();
    if (!snapInfo) return;
    const spec = kind === 'door' ? DOOR_TYPES[subType] || DOOR_TYPES.interior : WINDOW_TYPES[subType] || WINDOW_TYPES.standard;
    const w = snapInfo.wall;
    const yBase = (w.floorLevel || 1) === 1 ? 0.2 : FLOOR_H + 0.2;
    const angle = Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
    const h = kind === 'door' ? spec.height || 7.0 : spec.height || 4.0;
    const bot = kind === 'door' ? 0 : spec.sill || 2.6;

    const m = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width, h, 0.8),
      new THREE.MeshBasicMaterial({ color: '#22C55E', transparent: true, opacity: 0.48 })
    );
    m.position.set(snapInfo.x, yBase + bot + h / 2, snapInfo.z);
    m.rotation.y = -angle;
    this.previewGroup.add(m);

    this.cb.onLiveTooltip({
      text: `${formatMoney(spec.cost)} · ${spec.label} (${spec.width}')`,
      x: clientX,
      y: clientY,
      invalid: false,
    });
    this.needsRender = true;
  }

  _showObjectGhost(x, z, kind, subType, rot, clientX, clientY) {
    this._clearPreview();
    const spec = kind === 'exterior' ? EXTERIOR_BY_ID[subType] : FURNITURE_BY_ID[subType];
    if (!spec) return;
    const yBase = kind === 'exterior' ? -0.1 : this.activeFloor === 1 ? 0.2 : FLOOR_H + 0.2;
    const g = new THREE.Group();
    g.position.set(x, yBase, z);
    g.rotation.y = -(rot * Math.PI) / 180;

    const m = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w, Math.max(0.4, spec.h), spec.d),
      new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.55 })
    );
    m.position.y = Math.max(0.4, spec.h) / 2;
    g.add(m);
    this._addSimsFootprintRing(g, spec.w + 0.5, spec.d + 0.5, '#22C55E');
    this.previewGroup.add(g);

    this.cb.onLiveTooltip({
      text: `${formatMoney(spec.cost)} · ${spec.name} (R to rotate)`,
      x: clientX,
      y: clientY,
      invalid: false,
    });
    this.needsRender = true;
  }

  // ---------------------------------------------------------------------------
  // Raycasting Helpers
  // ---------------------------------------------------------------------------
  _raycastFloorPlane(clientX, clientY, floorLevel = this.activeFloor) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const y = floorLevel === 2 ? FLOOR_H + 0.15 : 0.0;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y);
    const out = new THREE.Vector3();
    return this.raycaster.ray.intersectPlane(plane, out) ? out : null;
  }

  _findClosestWallOnFloor(wx, wz, maxDist = 2.6) {
    if (!this.plan) return null;
    let best = null;
    let bestD = maxDist;
    for (const w of this.plan.walls) {
      if ((w.floorLevel || 1) !== this.activeFloor) continue;
      const res = pointToSegDist(wx, wz, w.x1, w.z1, w.x2, w.z2);
      if (res.dist < bestD && res.len >= 2.2) {
        bestD = res.dist;
        best = { wall: w, offset: res.t * res.len, x: res.x, z: res.z, len: res.len };
      }
    }
    return best;
  }

  _snapWallAtPointer(clientX, clientY) {
    if (!this.plan) return null;
    // 1. Raycast directly against visible 3D wall meshes on the active floor first so clicking
    //    front exterior walls in Full/Roof mode always hits that exact wall (never walls behind it)!
    const wallMeshes = this.pickables.filter((m) => m.userData?.pickKind === 'wall');
    const hits = this._pickVisible(clientX, clientY, wallMeshes);
    for (const h of hits) {
      const wall = this.plan.walls.find((w) => w.id === h.object.userData?.pickId);
      if (!wall || (wall.floorLevel || 1) !== this.activeFloor) continue;
      const res = pointToSegDist(h.point.x, h.point.z, wall.x1, wall.z1, wall.x2, wall.z2);
      if (res.len >= 2.2) {
        return { wall, offset: res.t * res.len, x: res.x, z: res.z, len: res.len };
      }
    }
    // 2. Fallback to floor-plane proximity (great for Cutaway/Low mode and quick taps near wall bases)
    const pt = this._raycastFloorPlane(clientX, clientY);
    return pt ? this._findClosestWallOnFloor(pt.x, pt.z, 2.8) : null;
  }

  _pickVisible(clientX, clientY, list) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    return this.raycaster.intersectObjects(list, false).filter((h) => {
      let obj = h.object;
      while (obj) {
        if (!obj.visible && !obj.userData?.gizmoEdge) return false;
        obj = obj.parent;
      }
      return true;
    });
  }

  // ---------------------------------------------------------------------------
  // Pointer / Touch Events (Sims 4 Direct 3D Interaction!)
  // ---------------------------------------------------------------------------
  _bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => this._onPointerDown(e));
    window.addEventListener('pointermove', (e) => this._onPointerMove(e));
    window.addEventListener('pointerup', (e) => this._onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this._onPointerUp(e));
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
      },
      { passive: false }
    );

    // Sims 4-style smooth keyboard camera movement: WASD / Arrows to pan, Q/E or ,/. to rotate, Shift for boost!
    const CAM_KEYS = new Set(['w', 'a', 's', 'd', 'q', 'e', ',', '.', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift']);
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (CAM_KEYS.has(k)) {
        if (k.startsWith('arrow')) e.preventDefault();
        this.keysHeld.add(k);
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keysHeld.delete(e.key.toLowerCase());
    });
    window.addEventListener('blur', () => {
      this.keysHeld.clear();
    });
  }

  _onPointerDown(e) {
    if (!this.plan) return;
    const dom = this.renderer.domElement;
    dom.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger gesture on mobile/trackpad: pinch to zoom + twist to rotate angle + vertical drag to tilt pitch!
    if (this.pointers.size === 2) {
      const pts = Array.from(this.pointers.values());
      this.drag = null;
      this.pinch = {
        dist: Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
        angle: Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x),
        radius: this.radius,
        theta: this.theta,
        phi: this.phi,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      return;
    }

    // Right-click or Middle-click or Shift-drag always orbits/pans camera smoothly!
    if (e.button === 2 || e.button === 1 || e.shiftKey) {
      this.drag = {
        type: e.button === 1 || e.shiftKey ? 'pan' : 'orbit',
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
      };
      return;
    }

    // 1. Check active placement / paint / sledgehammer tools first!
    if (this.tool.mode === 'room') {
      const pt = this._raycastFloorPlane(e.clientX, e.clientY);
      if (!pt) return;
      const sx = snap(pt.x, 0.5);
      const sz = snap(pt.z, 0.5);
      this.drag = { type: 'draw_room', x1: sx, z1: sz, x2: sx, z2: sz, roomType: this.tool.subType || 'bedroom' };
      return;
    }

    if (this.tool.mode === 'wall') {
      const pt = this._raycastFloorPlane(e.clientX, e.clientY);
      if (!pt) return;
      const sx = snap(pt.x, 0.5);
      const sz = snap(pt.z, 0.5);
      this.drag = { type: 'draw_wall', x1: sx, z1: sz, x2: sx, z2: sz, kind: this.tool.subType || 'interior' };
      return;
    }

    if (this.tool.mode === 'door' || this.tool.mode === 'window') {
      const sn = this._snapWallAtPointer(e.clientX, e.clientY);
      if (sn) {
        if (this.tool.mode === 'door') this.cb.onPlaceDoor(sn.wall.id, sn.offset, this.tool.subType, e.clientX, e.clientY);
        else this.cb.onPlaceWindow(sn.wall.id, sn.offset, this.tool.subType, e.clientX, e.clientY);
      } else {
        this.cb.onNotify('Hover & tap directly onto a 3D wall to snap.');
      }
      return;
    }

    if (this.tool.mode === 'furniture' || this.tool.mode === 'exterior') {
      const fl = this.tool.mode === 'exterior' ? 1 : this.activeFloor;
      const pt = this._raycastFloorPlane(e.clientX, e.clientY, fl);
      if (!pt) return;
      const fx = snap(pt.x, 0.5);
      const fz = snap(pt.z, 0.5);
      if (this.tool.mode === 'furniture') {
        this.cb.onPlaceFurniture(this.tool.subType, fx, fz, this.tool.rot || 0, e.clientX, e.clientY);
      } else {
        this.cb.onPlaceExterior(this.tool.subType, fx, fz, this.tool.rot || 0, e.clientX, e.clientY);
      }
      return;
    }

    if (this.tool.mode === 'paint_ext' || this.tool.mode === 'paint_roof' || this.tool.mode === 'paint_int' || this.tool.mode === 'paint_floor') {
      const hits = this._pickVisible(e.clientX, e.clientY, this.pickables);
      const best = hits[0]?.object?.userData;
      this.cb.onApplySwatch(this.tool.mode, this.tool.subType, best || null, e.clientX, e.clientY);
      return;
    }

    if (this.tool.mode === 'sledge') {
      const hits = this._pickVisible(e.clientX, e.clientY, this.pickables);
      const pref = hits.find((h) => ['furniture', 'exterior', 'door', 'window'].includes(h.object.userData?.pickKind))
        || hits.find((h) => h.object.userData?.pickKind === 'wall')
        || hits.find((h) => h.object.userData?.pickKind === 'room');
      if (pref?.object?.userData) {
        const { pickKind, pickId } = pref.object.userData;
        if (pickKind !== 'roof') {
          this.cb.onSledgeDelete({ kind: pickKind, id: pickId }, e.clientX, e.clientY);
        }
      }
      return;
    }

    // 2. Select Mode: First check 3D White Push/Pull Arrow Gizmos!
    if (this.gizmoHandles.length > 0) {
      const gHits = this._pickVisible(e.clientX, e.clientY, this.gizmoHandles);
      if (gHits.length > 0) {
        const { gizmoEdge, roomId } = gHits[0].object.userData;
        const r = this.plan.rooms.find((rm) => rm.id === roomId);
        if (r) {
          this.cb.onBeforeMutate();
          // Find walls aligned with this room edge so stretching the room stretches its wall cleanly!
          const fl = r.floorLevel || 1;
          const edgeCoord =
            gizmoEdge === 'n' ? r.z : gizmoEdge === 's' ? r.z + r.h : gizmoEdge === 'w' ? r.x : r.x + r.w;
          const isHoriz = gizmoEdge === 'n' || gizmoEdge === 's';
          const linkedWalls = [];
          for (const w of this.plan.walls) {
            if ((w.floorLevel || 1) !== fl) continue;
            if (isHoriz) {
              const wHoriz = Math.abs(w.z1 - w.z2) < 0.2;
              const onLine = Math.abs(w.z1 - edgeCoord) < 0.35;
              const overlapX = Math.max(w.x1, w.x2) > r.x + 0.1 && Math.min(w.x1, w.x2) < r.x + r.w - 0.1;
              if (wHoriz && onLine && overlapX) {
                linkedWalls.push({ id: w.id, mode: 'shift_z', origZ1: w.z1, origZ2: w.z2 });
              } else if (!wHoriz) {
                const touchesX = Math.abs(w.x1 - r.x) < 0.35 || Math.abs(w.x1 - (r.x + r.w)) < 0.35;
                if (touchesX && Math.abs(w.z1 - edgeCoord) < 0.35) {
                  linkedWalls.push({ id: w.id, mode: 'end_z1', origZ1: w.z1 });
                } else if (touchesX && Math.abs(w.z2 - edgeCoord) < 0.35) {
                  linkedWalls.push({ id: w.id, mode: 'end_z2', origZ2: w.z2 });
                }
              }
            } else {
              const wVert = Math.abs(w.x1 - w.x2) < 0.2;
              const onLine = Math.abs(w.x1 - edgeCoord) < 0.35;
              const overlapZ = Math.max(w.z1, w.z2) > r.z + 0.1 && Math.min(w.z1, w.z2) < r.z + r.h - 0.1;
              if (wVert && onLine && overlapZ) {
                linkedWalls.push({ id: w.id, mode: 'shift_x', origX1: w.x1, origX2: w.x2 });
              } else if (!wVert) {
                const touchesZ = Math.abs(w.z1 - r.z) < 0.35 || Math.abs(w.z1 - (r.z + r.h)) < 0.35;
                if (touchesZ && Math.abs(w.x1 - edgeCoord) < 0.35) {
                  linkedWalls.push({ id: w.id, mode: 'end_x1', origX1: w.x1 });
                } else if (touchesZ && Math.abs(w.x2 - edgeCoord) < 0.35) {
                  linkedWalls.push({ id: w.id, mode: 'end_x2', origX2: w.x2 });
                }
              }
            }
          }

          this.drag = {
            type: 'push_pull',
            roomId: r.id,
            edge: gizmoEdge,
            orig: { x: r.x, z: r.z, w: r.w, h: r.h },
            linkedWalls,
            moved: false,
          };
          return;
        }
      }
    }

    // 3. Select Mode: Check if dragging an already-selected furniture/exterior item or orbit on empty space
    const hits = this._pickVisible(e.clientX, e.clientY, this.pickables);
    const topObj = hits.find((h) => ['furniture', 'exterior', 'door', 'window'].includes(h.object.userData?.pickKind));
    if (topObj && this.selection && this.selection.kind === topObj.object.userData.pickKind && this.selection.id === topObj.object.userData.pickId) {
      if (this.selection.kind === 'furniture' || this.selection.kind === 'exterior') {
        const list = this.selection.kind === 'furniture' ? this.plan.furniture : this.plan.exterior;
        const item = list.find((it) => it.id === this.selection.id);
        const pt = this._raycastFloorPlane(e.clientX, e.clientY, this.selection.kind === 'exterior' ? 1 : this.activeFloor);
        if (item && pt) {
          this.cb.onBeforeMutate();
          this.drag = {
            type: 'move_object',
            kind: this.selection.kind,
            id: item.id,
            offX: pt.x - item.x,
            offZ: pt.z - item.z,
            moved: false,
          };
          return;
        }
      }
    }

    // Mobile touch (1 finger): drag pans/moves around smoothly!
    // Desktop mouse (left click): drag orbits smoothly (right/shift-drag pans).
    // Tapping without dragging selects whatever you tapped!
    this.drag = {
      type: e.pointerType === 'touch' ? 'pan' : 'orbit',
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  }

  _onPointerMove(e) {
    if (!this.plan) return;
    if (this.pointers.has(e.pointerId)) {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch to zoom + twist to rotate angle + vertical drag to tilt pitch!
    if (this.pointers.size === 2 && this.pinch) {
      const pts = Array.from(this.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      const midY = (pts[0].y + pts[1].y) / 2;

      // Zoom
      this.radius = Math.max(22, Math.min(185, this.pinch.radius * (this.pinch.dist / Math.max(10, dist))));

      // Rotate horizontal angle & tilt vertical pitch
      if (this.cameraView !== 'top') {
        let dAng = angle - this.pinch.angle;
        while (dAng > Math.PI) dAng -= Math.PI * 2;
        while (dAng < -Math.PI) dAng += Math.PI * 2;
        this.theta = this.pinch.theta - dAng * 1.15;

        const dyMid = midY - this.pinch.midY;
        this.phi = Math.max(0.08, Math.min(Math.PI * 0.46, this.pinch.phi - dyMid * 0.0055));
      }

      this._updateCamera();
      this._applyWallCutaway();
      this.needsRender = true;
      return;
    }

    // Hover previews when not dragging
    if (!this.drag) {
      if (this.tool.mode === 'door' || this.tool.mode === 'window') {
        const sn = this._snapWallAtPointer(e.clientX, e.clientY);
        this._showOpeningSnapGhost(sn, this.tool.mode, this.tool.subType, e.clientX, e.clientY);
      } else if (this.tool.mode === 'furniture' || this.tool.mode === 'exterior') {
        const fl = this.tool.mode === 'exterior' ? 1 : this.activeFloor;
        const pt = this._raycastFloorPlane(e.clientX, e.clientY, fl);
        if (pt) this._showObjectGhost(snap(pt.x, 0.5), snap(pt.z, 0.5), this.tool.mode, this.tool.subType, this.tool.rot || 0, e.clientX, e.clientY);
      }
      return;
    }

    // Active drag handlers
    if (this.drag.type === 'orbit' || this.drag.type === 'pan') {
      const dx = e.clientX - this.drag.lastX;
      const dy = e.clientY - this.drag.lastY;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      if (Math.hypot(e.clientX - this.drag.startX, e.clientY - this.drag.startY) > 6) {
        this.drag.moved = true;
      }
      if (this.drag.type === 'orbit' && this.cameraView !== 'top') {
        this.theta -= dx * 0.0075;
        this.phi = Math.max(0.08, Math.min(Math.PI * 0.46, this.phi - dy * 0.0065));
      } else {
        this._panByScreenDelta(dx, dy);
      }
      this._updateCamera();
      this._applyWallCutaway();
      this.needsRender = true;
      return;
    }

    if (this.drag.type === 'draw_room') {
      const pt = this._raycastFloorPlane(e.clientX, e.clientY);
      if (!pt) return;
      this.drag.x2 = snap(pt.x, 0.5);
      this.drag.z2 = snap(pt.z, 0.5);
      const rx = Math.min(this.drag.x1, this.drag.x2);
      const rz = Math.min(this.drag.z1, this.drag.z2);
      const rw = Math.abs(this.drag.x2 - this.drag.x1);
      const rh = Math.abs(this.drag.z2 - this.drag.z1);
      if (rw >= 0.5 || rh >= 0.5) {
        this._showRoomGhost(rx, rz, Math.max(1, rw), Math.max(1, rh), this.drag.roomType, e.clientX, e.clientY);
      }
      return;
    }

    if (this.drag.type === 'draw_wall') {
      const pt = this._raycastFloorPlane(e.clientX, e.clientY);
      if (!pt) return;
      let x2 = snap(pt.x, 0.5);
      let z2 = snap(pt.z, 0.5);
      if (Math.abs(x2 - this.drag.x1) > Math.abs(z2 - this.drag.z1) * 3) z2 = this.drag.z1;
      else if (Math.abs(z2 - this.drag.z1) > Math.abs(x2 - this.drag.x1) * 3) x2 = this.drag.x1;
      this.drag.x2 = x2;
      this.drag.z2 = z2;
      this._showWallGhost(this.drag.x1, this.drag.z1, x2, z2, this.drag.kind, e.clientX, e.clientY);
      return;
    }

    if (this.drag.type === 'push_pull') {
      const r = this.plan.rooms.find((rm) => rm.id === this.drag.roomId);
      if (!r) return;
      const pt = this._raycastFloorPlane(e.clientX, e.clientY, r.floorLevel || 1);
      if (!pt) return;
      const o = this.drag.orig;
      const edge = this.drag.edge;
      let left = o.x, right = o.x + o.w, top = o.z, bottom = o.z + o.h;
      const sx = snap(pt.x, 0.5);
      const sz = snap(pt.z, 0.5);

      if (edge === 'w') left = Math.min(right - 3.5, sx);
      if (edge === 'e') right = Math.max(left + 3.5, sx);
      if (edge === 'n') top = Math.min(bottom - 3.5, sz);
      if (edge === 's') bottom = Math.max(top + 3.5, sz);

      const nextRect = { x: left, z: top, w: right - left, h: bottom - top };
      const check = validateRoomBounds(nextRect, r.floorLevel || 1, r.type);
      if (!check.ok) {
        this.cb.onLiveTooltip({ text: check.reason, x: e.clientX, y: e.clientY, invalid: true });
        return;
      }

      if (nextRect.x !== r.x || nextRect.z !== r.z || nextRect.w !== r.w || nextRect.h !== r.h) {
        const delta =
          edge === 'n' ? top - o.z : edge === 's' ? bottom - (o.z + o.h) : edge === 'w' ? left - o.x : right - (o.x + o.w);
        r.x = nextRect.x;
        r.z = nextRect.z;
        r.w = nextRect.w;
        r.h = nextRect.h;
        r.isNew = true;

        // Move linked perimeter walls right alongside the pushed/pulled room edge!
        const wallMap = new Map(this.plan.walls.map((w) => [w.id, w]));
        for (const lw of this.drag.linkedWalls) {
          const w = wallMap.get(lw.id);
          if (!w) continue;
          if (lw.mode === 'shift_z') { w.z1 = lw.origZ1 + delta; w.z2 = lw.origZ2 + delta; }
          else if (lw.mode === 'end_z1') { w.z1 = lw.origZ1 + delta; }
          else if (lw.mode === 'end_z2') { w.z2 = lw.origZ2 + delta; }
          else if (lw.mode === 'shift_x') { w.x1 = lw.origX1 + delta; w.x2 = lw.origX2 + delta; }
          else if (lw.mode === 'end_x1') { w.x1 = lw.origX1 + delta; }
          else if (lw.mode === 'end_x2') { w.x2 = lw.origX2 + delta; }
        }

        this.drag.moved = true;
        this.rebuild(false);
        const estCost = estimateSingleRoomCost(r, this.plan.meta?.mode === 'empty_lot');
        this.cb.onLiveTooltip({
          text: `${r.w.toFixed(1)}' × ${r.h.toFixed(1)}' (${Math.round(r.w * r.h)} sf) · ${formatMoney(estCost)}`,
          x: e.clientX,
          y: e.clientY,
          invalid: false,
        });
      }
      return;
    }

    if (this.drag.type === 'move_object') {
      const list = this.drag.kind === 'furniture' ? this.plan.furniture : this.plan.exterior;
      const item = list.find((it) => it.id === this.drag.id);
      if (!item) return;
      const pt = this._raycastFloorPlane(e.clientX, e.clientY, this.drag.kind === 'exterior' ? 1 : this.activeFloor);
      if (!pt) return;
      const nx = snap(pt.x - this.drag.offX, 0.5);
      const nz = snap(pt.z - this.drag.offZ, 0.5);
      if (nx !== item.x || nz !== item.z) {
        item.x = nx;
        item.z = nz;
        this.drag.moved = true;
        this.rebuild(false);
      }
    }
  }

  _onPointerUp(e) {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinch = null;
    if (!this.drag) return;
    const d = this.drag;
    this.drag = null;

    if ((d.type === 'orbit' || d.type === 'pan') && !d.moved && e.type === 'pointerup') {
      this._selectAt(e.clientX, e.clientY);
      return;
    }

    if (d.type === 'draw_room') {
      this._clearPreview();
      const rw = Math.abs(d.x2 - d.x1);
      const rh = Math.abs(d.z2 - d.z1);
      if (rw >= 3.0 && rh >= 3.0) {
        this.cb.onAddRoom(Math.min(d.x1, d.x2), Math.min(d.z1, d.z2), rw, rh, d.roomType, e.clientX, e.clientY);
      } else {
        // Single-tap default-sized drop (super convenient on mobile & quick clicks!)
        const spec = ROOM_TYPES[d.roomType] || ROOM_TYPES.bedroom;
        const rx = snap(d.x1 - spec.defaultW / 2, 0.5);
        const rz = snap(d.z1 - spec.defaultH / 2, 0.5);
        this.cb.onAddRoom(rx, rz, spec.defaultW, spec.defaultH, d.roomType, e.clientX, e.clientY);
      }
      return;
    }

    if (d.type === 'draw_wall') {
      this._clearPreview();
      if (Math.hypot(d.x2 - d.x1, d.z2 - d.z1) >= 1.0) {
        this.cb.onAddWall(d.x1, d.z1, d.x2, d.z2, d.kind, e.clientX, e.clientY);
      }
      return;
    }

    if (d.type === 'push_pull' || d.type === 'move_object') {
      this.cb.onLiveTooltip(null);
      if (d.moved) this.cb.onPlanMutated();
      else this.cb.onCancelMutate();
    }
  }

  _selectAt(clientX, clientY) {
    const hits = this._pickVisible(clientX, clientY, this.pickables);
    if (hits.length > 0) {
      const pref =
        hits.find((h) => ['door', 'window', 'furniture', 'exterior'].includes(h.object.userData?.pickKind)) ||
        hits.find((h) => h.object.userData?.pickKind === 'room') ||
        hits[0];
      const { pickKind, pickId } = pref.object.userData || {};
      if (pickKind && pickId && pickKind !== 'roof') {
        this.cb.onSelect({ kind: pickKind, id: pickId });
        return;
      }
    }
    this.cb.onSelect(null);
  }

  _panByScreenDelta(dx, dy) {
    const scale = this.radius * 0.0018;
    const rightX = Math.cos(this.theta);
    const rightZ = -Math.sin(this.theta);
    const fwdX = -Math.sin(this.theta);
    const fwdZ = -Math.cos(this.theta);
    this.target.x = Math.max(-95, Math.min(135, this.target.x - (dx * rightX - dy * fwdX) * scale));
    this.target.z = Math.max(-175, Math.min(95, this.target.z - (dx * rightZ - dy * fwdZ) * scale));
  }

  _updateCamera() {
    const sinPhi = Math.sin(this.phi);
    const x = this.target.x + this.radius * sinPhi * Math.sin(this.theta);
    const y = this.target.y + this.radius * Math.cos(this.phi);
    const z = this.target.z + this.radius * sinPhi * Math.cos(this.theta);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.target);
  }

  _updateKeyboardCamera(dt) {
    if (this.keysHeld.size === 0) return false;
    const h = this.keysHeld;
    let moveFwd = 0;
    let moveRight = 0;
    let rotDir = 0;

    if (h.has('w') || h.has('arrowup')) moveFwd += 1;
    if (h.has('s') || h.has('arrowdown')) moveFwd -= 1;
    if (h.has('d') || h.has('arrowright')) moveRight += 1;
    if (h.has('a') || h.has('arrowleft')) moveRight -= 1;
    if (h.has('q') || h.has(',')) rotDir -= 1;
    if (h.has('e') || h.has('.')) rotDir += 1;

    if (moveFwd === 0 && moveRight === 0 && rotDir === 0) return false;

    const boost = h.has('shift') ? 1.85 : 1.0;
    if (rotDir !== 0 && this.cameraView !== 'top') {
      this.theta += rotDir * 1.45 * boost * dt;
    }

    if (moveFwd !== 0 || moveRight !== 0) {
      const len = Math.hypot(moveFwd, moveRight) || 1;
      const nf = moveFwd / len;
      const nr = moveRight / len;
      const speed = Math.max(26, this.radius * 0.65) * boost * dt;
      const rightX = Math.cos(this.theta);
      const rightZ = -Math.sin(this.theta);
      const fwdX = -Math.sin(this.theta);
      const fwdZ = -Math.cos(this.theta);

      this.target.x = Math.max(-90, Math.min(130, this.target.x + (nf * fwdX + nr * rightX) * speed));
      this.target.z = Math.max(-170, Math.min(95, this.target.z + (nf * fwdZ + nr * rightZ) * speed));
    }

    this._updateCamera();
    this._applyWallCutaway();
    this.needsRender = true;
    return true;
  }

  _startLoop() {
    let lastTime = performance.now();
    const tick = (now) => {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      this._updateKeyboardCamera(dt);
      if (this.needsRender) {
        this.renderer.render(this.scene, this.camera);
        this.needsRender = false;
      }
    };
    requestAnimationFrame(tick);
  }
}
