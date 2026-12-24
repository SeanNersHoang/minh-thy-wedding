// HomelessWilliams — Third-Person Walk, Interact & Demolition Physics Engine
// Articulated 3rd-person character, doorway/fence/wall sliding collision,
// interactive doors/furniture/firepits/pools, Sledgehammer & Shovel tools,
// rigid-body debris & dust physics, destructible backyard/fences/neighbors,
// and real-time structural wall-load roof sagging & collapse physics!

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
import { FURNITURE_BY_ID, EXTERIOR_BY_ID, DOOR_TYPES } from './catalog.js';
import { WATER_TABLE_Y } from './world3d.js';

const GRAVITY = -34.0;
const PLAYER_RADIUS = 0.68;
const MAX_DEBRIS = 260;
const FP_EYE_H = 5.25;
const FP_SEATED_EYE_H = 3.75;
const WATER_SURFACE_Y = WATER_TABLE_Y + 0.16; // Player Y corresponding to groundwater surface (-3.24 ft)

function pointToSeg2D(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) {
    return { dist: Math.hypot(px - x1, pz - z1), x: x1, z: z1, t: 0, len: 0 };
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / lenSq));
  const cx = x1 + t * dx;
  const cz = z1 + t * dz;
  return { dist: Math.hypot(px - cx, pz - cz), x: cx, z: cz, t, len: Math.sqrt(lenSq) };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export class WalkPhysicsController {
  constructor(world, callbacks = {}) {
    this.world = world;
    this.cb = callbacks;

    this.active = false;
    this.tool = 'hand'; // 'hand' | 'hammer' | 'shovel'
    this.shovelMode = 'dig'; // 'dig' | 'raise' | 'smooth'
    this.viewMode = 'first'; // 'first' (default natural eye-level) | 'third' (over-shoulder)

    // Player physical state
    this.pos = new THREE.Vector3(18.0, 0, 32.0);
    this.vel = new THREE.Vector3(0, 0, 0);
    this.facing = Math.PI; // Facing North (-Z) toward front door
    this.grounded = true;
    this.inWater = false;
    this.isSwimming = false;
    this.underwater = false;
    this.splashTimer = 0;
    this.walkPhase = 0;
    this.seatedOn = null; // { id, x, z, y, rot }

    // Camera state (First-Person eye-level default + 3rd-Person orbit fallback)
    this.camYaw = 0; // Camera looks toward -Z when yaw = 0
    this.camPitch = 0.03; // Level horizon in 1st-person (+ looks down, - looks up)
    this.camDist = 13.5;
    this.curCamDist = 13.5;
    this.camShake = 0;
    this.fpFovOffset = 0;
    this.fpInteractKick = 0;
    this.fpSwapBounce = 0;

    // Input state (keyboard + mobile virtual joystick + pointer look)
    this.keys = new Set();
    this.joy = { x: 0, y: 0 };
    this.pointerDrag = null;
    this.isPointerLocked = false;
    this.lastPointerUnlockAt = 0;
    this.manualLookCooldown = 0;

    this._onPointerLockChange = () => {
      const dom = this.world.renderer?.domElement;
      const wasLocked = this.isPointerLocked;
      this.isPointerLocked = Boolean(dom && document.pointerLockElement === dom);
      if (this.isPointerLocked) {
        this.pointerDrag = null;
      } else if (wasLocked && !this.isPointerLocked) {
        this.lastPointerUnlockAt = performance.now();
      }
      if (this.cb.onPointerLockChange) this.cb.onPointerLockChange(this.isPointerLocked);
    };
    this._onDocumentMouseMove = (e) => {
      if (!this.active || !this.isPointerLocked) return;
      const mx = e.movementX || 0;
      const my = e.movementY || 0;
      // Guard browser pointer-lock entry delta spikes
      if (Math.abs(mx) > 260 || Math.abs(my) > 260) return;
      this.applyMouseLook(mx, my);
    };
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
    document.addEventListener('mousemove', this._onDocumentMouseMove);

    // Tool swing animation state
    this.swing = { active: false, t: 0, duration: 0.36, hitDone: false, tool: 'hammer' };

    // Dedicated scene group for avatar, debris, dust, cracks, flames
    this.fxGroup = new THREE.Group();
    this.world.scene.add(this.fxGroup);
    this.fxGroup.visible = false;

    this.avatar = null;
    this.avatarParts = {};
    this._buildAvatar();

    // First-Person held tool viewmodel & warm interior bounce fill-light
    this.fpRig = null;
    this.fpParts = {};
    this._buildFirstPersonRig();
    this.fpLight = new THREE.PointLight('#FFF9EE', 1.15, 36, 1.1);
    this.fxGroup.add(this.fpLight);

    // Enshrouded-style glowing 3D terrain excavation aim ring!
    this.digCursor = null;
    this.digCursorMat = null;
    this.lastAimHit = null;
    this._buildDigCursor();
    this._aimRaycaster = new THREE.Raycaster();

    // Dynamic physics pools & structural trackers
    this.debris = [];
    this.particles = [];
    this.crackDecals = [];
    this.dugHoles = [];
    this.litObjects = new Map(); // id -> { group, kind, x, y, z }
    this.wallHealth = new Map(); // wallId -> { hp, maxHp }
    this.envState = new Map(); // destructibleEnv id -> { hp, maxHp, state, vy, tiltX, tiltZ, rubbleSpawned }
    this.roofStates = []; // per roofWing structural & collapse physics!
    this.roofIntegrity = 100;
    this.collapsedRoofs = 0;
    this.destroyedCounts = { walls: 0, doors: 0, windows: 0, furniture: 0, exterior: 0, fences: 0, backyard: 0, neighbors: 0 };
    this.interactionCount = 0;
    this.nearestInteract = null;
    this._hudThrottle = 0;
    this._dustGeo = new THREE.DodecahedronGeometry(0.65, 0);
    this._boxGeo = new THREE.BoxGeometry(1, 1, 1);
  }

  // ---------------------------------------------------------------------------
  // Stylized Articulated 3rd-Person Character with Swappable Tools & Hard Hat
  // ---------------------------------------------------------------------------
  _buildAvatar() {
    const root = new THREE.Group();

    const skinMat = new THREE.MeshLambertMaterial({ color: '#F0C5A2' });
    const hairMat = new THREE.MeshLambertMaterial({ color: '#2A231E' });
    const shirtMat = new THREE.MeshLambertMaterial({ color: '#2563EB' });
    const pantsMat = new THREE.MeshLambertMaterial({ color: '#334155' });
    const shoeMat = new THREE.MeshLambertMaterial({ color: '#1E242B' });
    const helmetMat = new THREE.MeshLambertMaterial({ color: '#FACC15' });
    const woodMat = new THREE.MeshLambertMaterial({ color: '#9C6B3E' });
    const steelMat = new THREE.MeshLambertMaterial({ color: '#374151' });
    const shovelBladeMat = new THREE.MeshLambertMaterial({ color: '#8C98A6' });
    const shovelDarkMat = new THREE.MeshLambertMaterial({ color: '#475569' });

    // Subtle ground contact shadow disc
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(1.1, 16),
      new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.05;
    root.add(shadowDisc);

    // Body rig container (moves up/down for walk bob & sitting)
    const rig = new THREE.Group();
    root.add(rig);

    // Legs (pivoted at hip y = 2.4) — slim realistic proportions
    const makeLeg = (ox) => {
      const piv = new THREE.Group();
      piv.position.set(ox, 2.4, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.1, 0.44), pantsMat);
      leg.position.y = -1.05;
      leg.castShadow = true;
      piv.add(leg);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.78), shoeMat);
      shoe.position.set(0, -2.2, 0.14);
      shoe.castShadow = true;
      piv.add(shoe);
      rig.add(piv);
      return piv;
    };
    const leftLeg = makeLeg(-0.26);
    const rightLeg = makeLeg(0.26);

    // Torso (y = 2.4 .. 4.35) — slim natural shoulders (~1.7' total with arms)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.92, 0.62), shirtMat);
    torso.position.set(0, 3.36, 0);
    torso.castShadow = true;
    rig.add(torso);

    // Head + Hair + Eyes + Construction Hard Hat (auto-toggles with Hammer/Shovel!)
    const headG = new THREE.Group();
    headG.position.set(0, 4.82, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.86, 0.84), skinMat);
    head.castShadow = true;
    headG.add(head);
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.89, 0.3, 0.89), hairMat);
    hair.position.set(0, 0.36, -0.03);
    headG.add(hair);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });
    for (const ex of [-0.18, 0.18]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.06), eyeMat);
      eye.position.set(ex, 0.04, 0.42);
      headG.add(eye);
    }
    // Hard hat (cleanly replaces hair box when wielding demolition tools — zero Z-clipping!)
    const hardHat = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), helmetMat);
    dome.position.y = 0.24;
    dome.castShadow = true;
    hardHat.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.75, 0.09, 16), helmetMat);
    brim.position.set(0, 0.25, 0.07);
    hardHat.add(brim);
    hardHat.visible = false;
    headG.add(hardHat);
    rig.add(headG);

    // Left Arm
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.71, 4.14, 0);
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.58, 0.34), shirtMat);
    lSleeve.position.y = -0.75;
    lSleeve.castShadow = true;
    leftArm.add(lSleeve);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), skinMat);
    lHand.position.y = -1.6;
    leftArm.add(lHand);
    rig.add(leftArm);

    // Right Arm + Swappable 3D Tools!
    const rightArm = new THREE.Group();
    rightArm.position.set(0.71, 4.14, 0);
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.58, 0.34), shirtMat);
    rSleeve.position.y = -0.75;
    rSleeve.castShadow = true;
    rightArm.add(rSleeve);
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), skinMat);
    rHand.position.y = -1.6;
    rightArm.add(rHand);

    // Tool 1: Sledgehammer
    const hammerG = new THREE.Group();
    hammerG.position.set(0, -1.65, 0.25);
    hammerG.rotation.x = Math.PI * 0.36;
    const hHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), woodMat);
    hHandle.position.y = 1.0;
    hHandle.castShadow = true;
    hammerG.add(hHandle);
    const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.62, 1.45), steelMat);
    hHead.position.y = 2.4;
    hHead.castShadow = true;
    hammerG.add(hHead);
    hammerG.visible = false;
    rightArm.add(hammerG);

    // Tool 2: Heavy Trenching Shovel (wood shaft, D-grip, steel ferrule & pointed spade blade!)
    const shovelG = new THREE.Group();
    shovelG.position.set(0, -1.65, 0.28);
    shovelG.rotation.x = Math.PI * 0.34;
    const sHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), woodMat);
    sHandle.position.y = 1.05;
    sHandle.castShadow = true;
    shovelG.add(sHandle);
    const sGripBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.14), shovelDarkMat);
    sGripBar.position.y = -0.58;
    shovelG.add(sGripBar);
    const sSocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.22), shovelDarkMat);
    sSocket.position.y = 2.65;
    shovelG.add(sSocket);
    const sTread = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.2), shovelDarkMat);
    sTread.position.y = 2.86;
    shovelG.add(sTread);
    // Seamless pointed steel spade blade (zero multi-mesh seams!)
    const spade3p = new THREE.Shape();
    spade3p.moveTo(-0.54, 0);
    spade3p.lineTo(0.54, 0);
    spade3p.lineTo(0.51, 1.05);
    spade3p.lineTo(0, 1.62);
    spade3p.lineTo(-0.51, 1.05);
    spade3p.closePath();
    const sBladeGeo = new THREE.ExtrudeGeometry(spade3p, { depth: 0.08, bevelEnabled: false });
    sBladeGeo.translate(0, 0, -0.04);
    const sBlade = new THREE.Mesh(sBladeGeo, shovelBladeMat);
    sBlade.position.set(0, 2.88, 0.02);
    sBlade.rotation.x = 0.08;
    sBlade.castShadow = true;
    shovelG.add(sBlade);
    shovelG.visible = false;
    rightArm.add(shovelG);

    rig.add(rightArm);

    this.avatar = root;
    this.avatarParts = { rig, leftLeg, rightLeg, leftArm, rightArm, headG, hair, hardHat, hammerG, shovelG };
    this.fxGroup.add(root);
  }

  // ---------------------------------------------------------------------------
  // First-Person Viewmodel Rig (Sleek Lower-Right Sledgehammer & Shovel)
  // Hand mode keeps the view 100% unobstructed for natural room walkthroughs!
  // ---------------------------------------------------------------------------
  _buildFirstPersonRig() {
    const rig = new THREE.Group();
    const pivot = new THREE.Group();
    pivot.position.set(0.44, -0.4, -0.72);
    rig.add(pivot);

    const skinMat = new THREE.MeshLambertMaterial({ color: '#F0C5A2' });
    const woodMat = new THREE.MeshLambertMaterial({ color: '#9C6B3E' });
    const steelMat = new THREE.MeshLambertMaterial({ color: '#374151' });
    const shovelBladeMat = new THREE.MeshLambertMaterial({ color: '#94A3B8' });
    const shovelDarkMat = new THREE.MeshLambertMaterial({ color: '#475569' });

    // 1. Hand mode: clean unobstructed architectural view (empty group)
    const fpHand = new THREE.Group();
    pivot.add(fpHand);

    // 2. First-Person Sledgehammer (sleek, tucked cleanly in lower-right corner)
    const fpHammer = new THREE.Group();
    const fhGrip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.44, 0.032), woodMat);
    fhGrip.position.set(0, 0.1, 0);
    fpHammer.add(fhGrip);
    const fhHand = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.075), skinMat);
    fhHand.position.set(0, -0.06, 0.01);
    fpHammer.add(fhHand);
    const fhHead = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.085, 0.18), steelMat);
    fhHead.position.set(0, 0.32, 0);
    fpHammer.add(fhHead);
    fpHammer.rotation.set(-0.24, -0.32, 0.18);
    fpHammer.visible = false;
    pivot.add(fpHammer);

    // 3. First-Person Heavy Shovel (wood handle, steel socket, foot tread & pointed metal spade!)
    const fpShovel = new THREE.Group();
    const fsShaft = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.44, 0.032), woodMat);
    fsShaft.position.set(0, 0.06, 0);
    fpShovel.add(fsShaft);
    const fsHand = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.075), skinMat);
    fsHand.position.set(0, -0.07, 0.01);
    fpShovel.add(fsHand);
    const fsSocket = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.09, 0.045), shovelDarkMat);
    fsSocket.position.set(0, 0.27, 0);
    fpShovel.add(fsSocket);
    const fsTread = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.022, 0.042), shovelDarkMat);
    fsTread.position.set(0, 0.305, 0.005);
    fpShovel.add(fsTread);
    const spadeFp = new THREE.Shape();
    spadeFp.moveTo(-0.088, 0);
    spadeFp.lineTo(0.088, 0);
    spadeFp.lineTo(0.082, 0.165);
    spadeFp.lineTo(0, 0.255);
    spadeFp.lineTo(-0.082, 0.165);
    spadeFp.closePath();
    const fsBladeGeo = new THREE.ExtrudeGeometry(spadeFp, { depth: 0.016, bevelEnabled: false });
    fsBladeGeo.translate(0, 0, -0.008);
    const fsBlade = new THREE.Mesh(fsBladeGeo, shovelBladeMat);
    fsBlade.position.set(0, 0.305, 0.006);
    fsBlade.rotation.x = 0.08;
    fpShovel.add(fsBlade);
    fpShovel.rotation.set(-0.22, -0.28, 0.2);
    fpShovel.visible = false;
    pivot.add(fpShovel);

    rig.visible = false;
    this.fpRig = rig;
    this.fpParts = { pivot, fpHand, fpHammer, fpShovel };
    this.fxGroup.add(rig);
  }

  _buildDigCursor() {
    const g = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#F59E0B',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.15, 3.6, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    g.add(ring);

    // Subtle translucent Enshrouded-style spherical volume guide so sloped crater walls read clearly!
    const domeMat = new THREE.MeshBasicMaterial({
      color: '#F59E0B',
      transparent: true,
      opacity: 0.14,
      wireframe: true,
      depthWrite: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 8), domeMat);
    dome.scale.y = 0.55;
    g.add(dome);

    g.visible = false;
    g.renderOrder = 4;
    this.digCursor = g;
    this.digCursorMat = ringMat;
    this.digCursorDomeMat = domeMat;
    this.fxGroup.add(g);
  }

  // ---------------------------------------------------------------------------
  // Enter / Exit / Reset Walk Mode
  // ---------------------------------------------------------------------------
  enter() {
    this.active = true;
    this.viewMode = 'first';
    this.fxGroup.visible = true;
    this.world.setTerrainWalkMode(true);
    this.clearInputs();
    this._clearDynamicFx();
    this.seatedOn = null;
    this.inWater = false;
    this.isSwimming = false;
    this.underwater = false;
    this.splashTimer = 0;
    this.shovelMode = 'dig';
    this.destroyedCounts = { walls: 0, doors: 0, windows: 0, furniture: 0, exterior: 0, fences: 0, backyard: 0, neighbors: 0 };
    this.interactionCount = 0;

    // Warm neutral bounce light so indoor ceilings look bright white/ivory (never grass-green!)
    if (this.world.hemiLight) {
      this._savedHemiGround = this.world.hemiLight.groundColor.getHex();
      this._savedHemiIntensity = this.world.hemiLight.intensity;
      this.world.hemiLight.groundColor.set('#EFEAE0');
      this.world.hemiLight.intensity = 1.08;
    }

    // Spawn on front walkway framing the porch, 3726 entry, sconces & living room window
    this.pos.set(18.0, 0, 35.8);
    this.vel.set(0, 0, 0);
    this.facing = Math.PI;
    this.camYaw = 0;
    this.camPitch = 0.02;
    this.camDist = 13.5;
    this.curCamDist = 13.5;
    this.fpFovOffset = 0;
    this.fpInteractKick = 0;
    this.fpSwapBounce = 0;
    this.grounded = true;
    this.manualLookCooldown = 0;
    this.lastPointerUnlockAt = 0;

    this.avatar.visible = false;
    this.fpRig.visible = true;
    this.syncCameraProjection();
    this.setTool(this.tool || 'hand');

    // Initialize structural wall HP, environment HP, and roof wing support graphs!
    this.resetStructuralTrackers();

    this.avatar.position.copy(this.pos);
    this.avatar.rotation.y = this.facing;
    this._updateCameraImmediate();
    this._emitHud(true);
  }

  exit() {
    this.active = false;
    this.exitPointerLock();
    this.fxGroup.visible = false;
    this.world.setTerrainWalkMode(false);
    if (this.digCursor) this.digCursor.visible = false;
    this.clearInputs();
    this._clearDynamicFx();
    this.seatedOn = null;
    if (this.underwater) {
      this.underwater = false;
      this.cb.onUnderwaterChange?.(false);
    }
    // Restore crisp 40° Build Mode dollhouse camera projection & exterior hemisphere bounce!
    if (this.world.hemiLight && this._savedHemiGround != null) {
      this.world.hemiLight.groundColor.setHex(this._savedHemiGround);
      this.world.hemiLight.intensity = this._savedHemiIntensity ?? 0.85;
    }
    const cam = this.world.camera;
    if (cam) {
      cam.fov = 40;
      cam.near = 0.5;
      cam.updateProjectionMatrix();
    }
  }

  syncCameraProjection() {
    const cam = this.world.camera;
    if (!cam) return;
    const isPortrait = cam.aspect < 0.9;
    if (this.viewMode === 'first') {
      const baseFov = isPortrait ? 82 : 70;
      cam.fov = clamp(baseFov + this.fpFovOffset, 58, 92);
      cam.near = 0.16;
    } else {
      cam.fov = isPortrait ? 72 : 62;
      cam.near = 0.25;
    }
    cam.updateProjectionMatrix();
  }

  setViewMode(mode) {
    this.viewMode = mode === 'third' ? 'third' : 'first';
    this.avatar.visible = this.viewMode === 'third';
    this.fpRig.visible = this.viewMode === 'first';
    if (this.viewMode === 'first') {
      this.camPitch = this.camPitch > 0.25 ? 0.03 : clamp(this.camPitch, -1.25, 1.25);
      this.facing = normalizeAngle(this.camYaw + Math.PI);
    } else {
      this.camPitch = clamp(Math.max(0.28, this.camPitch), 0.14, 1.08);
    }
    this.syncCameraProjection();
    this._updateCameraImmediate();
    if (this.cb.onViewModeChange) this.cb.onViewModeChange(this.viewMode);
    this._emitHud(true);
  }

  toggleViewMode() {
    this.setViewMode(this.viewMode === 'first' ? 'third' : 'first');
    if (this.cb.onToast) {
      this.cb.onToast(this.viewMode === 'first' ? 'First-Person View (1P)' : 'Third-Person View (3P)');
    }
  }

  requestPointerLock() {
    const dom = this.world.renderer?.domElement;
    if (!dom || typeof dom.requestPointerLock !== 'function') return false;
    if (document.pointerLockElement === dom) return true;
    try {
      const res = dom.requestPointerLock();
      if (res && typeof res.catch === 'function') res.catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  exitPointerLock() {
    if (document.pointerLockElement && typeof document.exitPointerLock === 'function') {
      try {
        document.exitPointerLock();
      } catch {
        // Ignore if not locked
      }
    }
    this.isPointerLocked = false;
  }

  applyMouseLook(dx, dy) {
    if (!this.active) return;
    const minPitch = this.viewMode === 'first' ? -1.25 : 0.14;
    const maxPitch = this.viewMode === 'first' ? 1.25 : 1.08;
    this.camYaw = normalizeAngle(this.camYaw - dx * 0.0026);
    this.camPitch = clamp(this.camPitch + dy * 0.0022, minPitch, maxPitch);
    if (this.viewMode === 'first') {
      this.facing = normalizeAngle(this.camYaw + Math.PI);
    }
    this.manualLookCooldown = 1.8;
  }

  resetStructuralTrackers() {
    this._clearDynamicFx();
    this.wallHealth.clear();
    this.envState.clear();
    this.seatedOn = null;
    this.destroyedCounts = { walls: 0, doors: 0, windows: 0, furniture: 0, exterior: 0, fences: 0, backyard: 0, neighbors: 0 };

    // Initialize wall health
    for (const w of this.world.plan?.walls || []) {
      const maxHp = w.kind === 'exterior' ? 3 : 2;
      this.wallHealth.set(w.id, { hp: maxHp, maxHp });
    }

    // Initialize destructible environment (fences, backyard structures, neighbor houses)
    for (const d of this.world.destructibleEnv) {
      this.envState.set(d.id, {
        hp: d.maxHp || 2,
        maxHp: d.maxHp || 2,
        state: 'intact', // 'intact' | 'collapsing' | 'destroyed'
        vy: 0,
        tiltX: 0,
        tiltZ: 0,
        targetTiltX: 0,
        targetTiltZ: 0,
        angVx: 0,
        angVz: 0,
      });
    }

    // Snapshot initial wall support for EVERY architectural roof wing!
    this.roofStates = [];
    for (const rw of this.world.roofWings) {
      const sup = this._measureWingSupport(rw);
      this.roofStates.push({
        wing: rw,
        origTotalLen: Math.max(8, sup.totalLen),
        origWallCount: Math.max(1, sup.wallCount),
        origSides: { ...sup.sides },
        integrity: 1.0,
        state: 'intact', // 'intact' | 'sagging' | 'collapsing' | 'collapsed'
        sagY: 0,
        vy: 0,
        tiltX: 0,
        tiltZ: 0,
        targetTiltX: 0,
        targetTiltZ: 0,
        angVx: 0,
        angVz: 0,
        dustTimer: 0,
        bounced: false,
      });
    }

    this.roofIntegrity = 100;
    this.collapsedRoofs = 0;
    this._emitHud(true);
  }

  _clearDynamicFx() {
    for (const d of this.debris) this.fxGroup.remove(d.mesh);
    this.debris = [];
    for (const p of this.particles) this.fxGroup.remove(p.mesh);
    this.particles = [];
    for (const c of this.crackDecals) this.fxGroup.remove(c.mesh || c);
    this.crackDecals = [];
    for (const h of this.dugHoles) this.fxGroup.remove(h);
    this.dugHoles = [];
    for (const lit of this.litObjects.values()) this.fxGroup.remove(lit.group);
    this.litObjects.clear();
  }

  setTool(toolId) {
    const norm = toolId === 'maul' ? 'shovel' : toolId;
    this.tool = ['hand', 'hammer', 'shovel'].includes(norm) ? norm : 'hand';
    const isDemo = this.tool === 'hammer' || this.tool === 'shovel';
    this.avatarParts.hardHat.visible = isDemo;
    if (this.avatarParts.hair) this.avatarParts.hair.visible = !isDemo;
    this.avatarParts.hammerG.visible = this.tool === 'hammer';
    this.avatarParts.shovelG.visible = this.tool === 'shovel';
    if (this.fpParts.fpHand) {
      this.fpParts.fpHand.visible = this.tool === 'hand';
      this.fpParts.fpHammer.visible = this.tool === 'hammer';
      this.fpParts.fpShovel.visible = this.tool === 'shovel';
    }
    this.fpSwapBounce = 1.0;
    if (this.digCursor && this.tool !== 'shovel') this.digCursor.visible = false;
    if (this.cb.onToolChange) this.cb.onToolChange(this.tool);
    this._emitHud(true);
  }

  setShovelMode(mode) {
    this.shovelMode = ['dig', 'raise', 'smooth'].includes(mode) ? mode : 'dig';
    if (this.cb.onShovelModeChange) this.cb.onShovelModeChange(this.shovelMode);
    this._emitHud(true);
  }

  cycleShovelMode() {
    const order = ['dig', 'raise', 'smooth'];
    const next = order[(order.indexOf(this.shovelMode) + 1) % order.length];
    this.setShovelMode(next);
    const lbl = next === 'dig' ? '⬇ Dig Down' : next === 'raise' ? '⬆ Raise / Fill Earth' : '〰 Smooth Slopes';
    if (this.cb.onToast) this.cb.onToast(`Shovel Mode: ${lbl}`);
  }

  setJoystick(dx, dy) {
    this.joy.x = clamp(dx, -1, 1);
    this.joy.y = clamp(dy, -1, 1);
  }

  clearInputs() {
    this.keys.clear();
    this.joy.x = 0;
    this.joy.y = 0;
    this.pointerDrag = null;
  }

  // ---------------------------------------------------------------------------
  // Input Handlers (Forwarded cleanly by World3D when Walk Mode is active)
  // ---------------------------------------------------------------------------
  onKeyDown(k) {
    this.keys.add(k);
    if (k === '1') this.setTool('hand');
    else if (k === '2') this.setTool('hammer');
    else if (k === '3') this.setTool('shovel');
    else if (k === 'r' && this.tool === 'shovel') this.cycleShovelMode();
    else if (k === 'v') this.toggleViewMode();
    else if (k === ' ') this.jump();
    else if (k === 'e') this.interact();
    else if (k === 'f') this.useTool();
  }

  onKeyUp(k) {
    this.keys.delete(k);
  }

  onWheel(deltaY) {
    if (this.viewMode === 'first') {
      this.fpFovOffset = clamp(this.fpFovOffset + (deltaY > 0 ? 3 : -3), -12, 16);
      this.syncCameraProjection();
      return;
    }
    this.camDist = clamp(this.camDist + (deltaY > 0 ? 1.4 : -1.4), 6.5, 32.0);
  }

  onPointerDown(e) {
    // 1. Mobile / Touch: Multi-touch swipe look (left thumb uses joystick, right thumb swipes canvas!)
    if (e.pointerType === 'touch') {
      if (this.pointerDrag) return;
      try {
        this.world.renderer?.domElement?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
      this.pointerDrag = {
        id: e.pointerId,
        isTouch: true,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
        button: 0,
        requestedLock: false,
      };
      return;
    }

    // 2. Desktop while Pointer Lock is active: Left-click aims & swings/digs,
    // Right-click raises earth when holding Shovel (Enshrouded style!) or interacts otherwise!
    if (this.isPointerLocked) {
      if (e.button === 0) {
        this.facing = normalizeAngle(this.camYaw + Math.PI);
        this.useTool();
      } else if (e.button === 2) {
        if (this.tool === 'shovel') {
          this.facing = normalizeAngle(this.camYaw + Math.PI);
          this.useTool('raise');
        } else {
          this.interact();
        }
      }
      return;
    }

    // 3. Desktop unlocked: Left-click engages Pointer Lock mouse-look (with graceful drag fallback!)
    let requestedLock = false;
    if (e.button === 0) {
      requestedLock = this.requestPointerLock();
    }
    this.pointerDrag = {
      id: e.pointerId,
      isTouch: false,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
      button: e.button,
      requestedLock,
    };
  }

  onPointerMove(e) {
    if (this.isPointerLocked) return;
    if (!this.pointerDrag || this.pointerDrag.id !== e.pointerId) return;
    const dx = e.clientX - this.pointerDrag.lastX;
    const dy = e.clientY - this.pointerDrag.lastY;
    this.pointerDrag.lastX = e.clientX;
    this.pointerDrag.lastY = e.clientY;
    if (Math.hypot(e.clientX - this.pointerDrag.startX, e.clientY - this.pointerDrag.startY) > 6) {
      this.pointerDrag.moved = true;
    }
    const yawRate = this.pointerDrag.isTouch ? 0.0078 : 0.0068;
    const pitchRate = this.pointerDrag.isTouch ? 0.0056 : 0.0052;
    const minPitch = this.viewMode === 'first' ? -1.25 : 0.14;
    const maxPitch = this.viewMode === 'first' ? 1.25 : 1.08;
    this.camYaw = normalizeAngle(this.camYaw - dx * yawRate);
    this.camPitch = clamp(this.camPitch + dy * pitchRate, minPitch, maxPitch);
    if (this.viewMode === 'first') {
      this.facing = normalizeAngle(this.camYaw + Math.PI);
    }
    this.manualLookCooldown = 1.8;
  }

  onPointerUp(e) {
    if (!this.pointerDrag || this.pointerDrag.id !== e.pointerId) return;
    const drag = this.pointerDrag;
    this.pointerDrag = null;
    if (e.type !== 'pointerup' || drag.moved) return;

    if (drag.isTouch) {
      if (this.manualLookCooldown > 0 && Math.hypot(this.joy.x, this.joy.y) < 0.12) {
        this.facing = normalizeAngle(this.camYaw + Math.PI);
      }
      this.useTool();
    } else if (drag.button === 2) {
      if (this.tool === 'shovel') this.useTool('raise');
      else this.interact();
    } else if (drag.button === 0 && !drag.requestedLock) {
      this.useTool();
    }
  }

  jump() {
    if (this.seatedOn) {
      this.seatedOn = null;
      this.vel.y = 8.5;
      this.grounded = false;
      return;
    }
    if (this.inWater || this.isSwimming) {
      // Swim upward / hop cleanly out onto pond bank!
      this.vel.y = 11.8;
      this.grounded = false;
      this._spawnWaterSplash(this.pos.x, WATER_TABLE_Y + 0.1, this.pos.z, 8);
      return;
    }
    if (this.grounded) {
      this.vel.y = 13.5;
      this.grounded = false;
      this._spawnDust(this.pos.x, this.pos.y + 0.3, this.pos.z, 4, '#DDD6CA', 0.45);
    }
  }

  useTool(overrideShovelMode = null) {
    if (this.tool === 'hand') {
      return this.interact();
    }
    if (this.swing.active) return null;
    this.seatedOn = null;
    this.swing = {
      active: true,
      t: 0,
      duration: this.tool === 'shovel' ? 0.28 : 0.32,
      hitDone: false,
      tool: this.tool,
      actionMode: overrideShovelMode || this.shovelMode,
    };
    return { startedSwing: true, tool: this.tool, actionMode: this.swing.actionMode };
  }

  // ---------------------------------------------------------------------------
  // Interactions (Open/Close Doors, Sit on Furniture, Light Firepit/BBQ, Splash!)
  // ---------------------------------------------------------------------------
  interact() {
    const target = this._findNearestInteractable();
    if (!target) {
      if (this.seatedOn) {
        this.seatedOn = null;
        if (this.cb.onToast) this.cb.onToast('Stood up');
        return { action: 'stand' };
      }
      if (this.cb.onToast) this.cb.onToast('Walk closer to a door, sofa, firepit, or pool to interact');
      return null;
    }

    this.interactionCount += 1;
    this.fpInteractKick = 1.0;

    if (target.kind === 'door') {
      const rec = this.world.doorRecords.get(target.id);
      if (rec) {
        rec.isOpen = !rec.isOpen;
        if (this.cb.onToast) {
          this.cb.onToast(`${rec.isOpen ? 'Opened' : 'Closed'} ${DOOR_TYPES[rec.door.type]?.label || 'Door'}`);
        }
        return { action: 'door', id: target.id, isOpen: rec.isOpen };
      }
    }

    if (target.kind === 'seat') {
      if (this.seatedOn && this.seatedOn.id === target.id) {
        this.seatedOn = null;
        if (this.cb.onToast) this.cb.onToast('Stood up');
        return { action: 'stand', id: target.id };
      }
      this.seatedOn = { id: target.id, x: target.x, z: target.z, y: target.seatY || 1.25, rot: target.rot || 0 };
      this.pos.set(target.x, 0, target.z);
      this.facing = target.rot ?? this.facing;
      if (this.viewMode === 'first') {
        this.camYaw = normalizeAngle(this.facing + Math.PI);
        this.camPitch = 0.02;
      }
      if (this.cb.onToast) this.cb.onToast(`Relaxing on ${target.label} (Move or Space to stand)`);
      return { action: 'sit', id: target.id, label: target.label };
    }

    if (target.kind === 'toggle_fx') {
      if (this.litObjects.has(target.id)) {
        const old = this.litObjects.get(target.id);
        this.fxGroup.remove(old.group);
        this.litObjects.delete(target.id);
        if (this.cb.onToast) this.cb.onToast(`Turned off ${target.label}`);
        return { action: 'fx_off', id: target.id };
      }
      const g = new THREE.Group();
      if (target.fxType === 'fire') {
        const flameMat = new THREE.MeshBasicMaterial({ color: '#FF7B24' });
        const coreMat = new THREE.MeshBasicMaterial({ color: '#FFE066' });
        const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 7), flameMat);
        f1.position.set(target.x, target.y + 1.1, target.z);
        g.add(f1);
        const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 6), coreMat);
        f2.position.set(target.x, target.y + 0.9, target.z);
        g.add(f2);
      } else {
        // Warm glow halo for TV / Lamp / Stove
        const glow = new THREE.Mesh(
          new THREE.SphereGeometry(1.1, 10, 10),
          new THREE.MeshBasicMaterial({ color: '#FFE899', transparent: true, opacity: 0.45 })
        );
        glow.position.set(target.x, target.y + 1.8, target.z);
        g.add(glow);
      }
      this.fxGroup.add(g);
      this.litObjects.set(target.id, { group: g, kind: target.fxType, x: target.x, y: target.y, z: target.z, phase: 0 });
      if (this.cb.onToast) this.cb.onToast(`Activated ${target.label}!`);
      return { action: 'fx_on', id: target.id };
    }

    if (target.kind === 'water') {
      this._spawnDebris(target.x, 1.2, target.z, '#7CE3F5', 14, 1.0, 0.35);
      if (this.cb.onToast) this.cb.onToast(`Splashed in ${target.label}!`);
      return { action: 'splash', id: target.id };
    }

    return null;
  }

  _findNearestInteractable() {
    let best = null;
    let bestScore = 999;
    const px = this.pos.x;
    const pz = this.pos.z;
    const lookX = -Math.sin(this.camYaw);
    const lookZ = -Math.cos(this.camYaw);
    const scoreOf = (tx, tz, dist) => {
      if (dist < 0.05) return -1;
      const dot = ((tx - px) * lookX + (tz - pz) * lookZ) / dist;
      return dist - Math.max(0, dot) * 1.8;
    };

    // 1. Doors (highest priority within 5.8')
    for (const [id, rec] of this.world.doorRecords.entries()) {
      const w = rec.wall;
      const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1) || 1;
      const t = rec.opMid / len;
      const dx = w.x1 + (w.x2 - w.x1) * t;
      const dz = w.z1 + (w.z2 - w.z1) * t;
      const dist = Math.hypot(px - dx, pz - dz);
      if (dist < 5.8) {
        const sc = scoreOf(dx, dz, dist) - 0.35;
        if (sc < bestScore) {
          bestScore = sc;
          best = {
            kind: 'door',
            id,
            x: dx,
            z: dz,
            label: DOOR_TYPES[rec.door.type]?.label || 'Door',
            prompt: `${rec.isOpen ? 'Close' : 'Open'} ${DOOR_TYPES[rec.door.type]?.label || 'Door'}`,
          };
        }
      }
    }

    // 2. Interactive Interior Furniture (sit / toggle TV / stove)
    for (const f of this.world.plan?.furniture || []) {
      if ((f.floorLevel || 1) !== 1) continue;
      const spec = FURNITURE_BY_ID[f.catalogId];
      if (!spec) continue;
      const dist = Math.hypot(px - f.x, pz - f.z);
      if (dist >= 6.2) continue;
      const sc = scoreOf(f.x, f.z, dist);
      if (sc >= bestScore) continue;
      if (['sofa', 'sectional', 'chair', 'bed'].includes(spec.shape)) {
        bestScore = sc;
        best = {
          kind: 'seat',
          id: f.id,
          x: f.x,
          z: f.z,
          seatY: spec.shape === 'bed' ? 1.55 : 1.15,
          rot: -(f.rot * Math.PI) / 180,
          label: spec.name,
          prompt: `Sit on ${spec.name}`,
        };
      } else if (['tv_console', 'stove', 'lamp'].includes(spec.shape)) {
        bestScore = sc;
        best = {
          kind: 'toggle_fx',
          fxType: spec.shape === 'stove' ? 'fire' : 'glow',
          id: f.id,
          x: f.x,
          y: 1.5,
          z: f.z,
          label: spec.name,
          prompt: `Toggle ${spec.name}`,
        };
      }
    }

    // 3. Interactive Backyard Features (firepit, BBQ, pool, hot tub, lounge)
    for (const ex of this.world.plan?.exterior || []) {
      const spec = EXTERIOR_BY_ID[ex.catalogId];
      if (!spec) continue;
      const dist = Math.hypot(px - ex.x, pz - ex.z);
      if (dist >= 6.8) continue;
      const sc = scoreOf(ex.x, ex.z, dist);
      if (sc >= bestScore) continue;
      if (['firepit', 'outdoor_kitchen', 'lamp'].includes(spec.shape)) {
        bestScore = sc;
        best = {
          kind: 'toggle_fx',
          fxType: spec.shape === 'lamp' ? 'glow' : 'fire',
          id: ex.id,
          x: ex.x,
          y: spec.shape === 'outdoor_kitchen' ? 3.1 : 1.3,
          z: ex.z,
          label: spec.name,
          prompt: `${this.litObjects.has(ex.id) ? 'Extinguish' : 'Light'} ${spec.name}`,
        };
      } else if (['plunge_pool', 'hot_tub', 'water_fountain'].includes(spec.shape)) {
        bestScore = sc;
        best = {
          kind: 'water',
          id: ex.id,
          x: ex.x,
          z: ex.z,
          label: spec.name,
          prompt: `Splash in ${spec.name}`,
        };
      } else if (['patio_lounge', 'lounge_chairs', 'picnic'].includes(spec.shape)) {
        bestScore = sc;
        best = {
          kind: 'seat',
          id: ex.id,
          x: ex.x,
          z: ex.z,
          seatY: 1.15,
          rot: -(ex.rot * Math.PI) / 180,
          label: spec.name,
          prompt: `Sit on ${spec.name}`,
        };
      }
    }

    return best;
  }

  // ---------------------------------------------------------------------------
  // Enshrouded-Style 3D Terrain Raycast Aim, Sculpting & Demolition Combat!
  // ---------------------------------------------------------------------------
  _raycastTerrainAim(maxRange = 20) {
    if (!this.world.terrainMesh) return null;
    this._aimRaycaster.setFromCamera(new THREE.Vector2(0, 0), this.world.camera);
    this._aimRaycaster.far = maxRange;
    const hits = this._aimRaycaster.intersectObject(this.world.terrainMesh, false);
    if (hits.length === 0) return null;
    return { point: hits[0].point, dist: hits[0].distance, normal: hits[0].face?.normal || null };
  }

  _updateDigCursor() {
    if (!this.digCursor) return;
    if (!this.active || this.tool !== 'shovel') {
      this.digCursor.visible = false;
      this.lastAimHit = null;
      return;
    }
    const hit = this._raycastTerrainAim(20);
    if (!hit) {
      this.digCursor.visible = false;
      this.lastAimHit = null;
      return;
    }
    this.lastAimHit = hit;
    this.digCursor.visible = true;
    this.digCursor.position.set(hit.point.x, hit.point.y + 0.06, hit.point.z);
    if (hit.normal) {
      this.digCursor.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hit.normal.clone().normalize());
    } else {
      this.digCursor.quaternion.identity();
    }
    if (this.digCursorMat) {
      const col =
        this.shovelMode === 'raise'
          ? '#22C55E'
          : this.shovelMode === 'smooth'
            ? '#38BDF8'
            : hit.point.y <= WATER_TABLE_Y + 0.25
              ? '#22D3EE'
              : '#F59E0B';
      this.digCursorMat.color.set(col);
      if (this.digCursorDomeMat) this.digCursorDomeMat.color.set(col);
    }
  }

  _getGroundYAt(x, z) {
    const ty = this.world.sampleTerrainY(x, z) + 0.16;
    const inRoom = (this.world.plan?.rooms || []).some(
      (r) => (r.floorLevel || 1) === 1 && r.type !== 'patio' && x >= r.x - 0.1 && x <= r.x + r.w + 0.1 && z >= r.z - 0.1 && z <= r.z + r.h + 0.1
    );
    return inRoom ? Math.max(ty, 0) : ty;
  }

  _spawnWaterSplash(x, y, z, count = 10) {
    this._spawnDebris(x, y + 0.35, z, '#5FD6EA', count, 0.85, 0.22, 0, 0, 1.15);
    this._spawnShockwave(x, WATER_TABLE_Y + 0.08, z, '#9CEEFB', 3.4);
  }

  _executeSwingImpact() {
    const isShovel = this.swing.tool === 'shovel';
    const actMode = this.swing.actionMode || this.shovelMode || 'dig';
    const damage = isShovel ? 3 : 1;
    const reach = isShovel ? 9.0 : 6.6;
    const maxHits = isShovel ? 3 : 1;

    const fwdX = Math.sin(this.facing);
    const fwdZ = Math.cos(this.facing);
    const strikeX = this.pos.x + fwdX * (reach * 0.48);
    const strikeZ = this.pos.z + fwdZ * (reach * 0.48);

    // Enshrouded-style Shovel terrain priority:
    // 1. Raise or Smooth mode ALWAYS sculpts terrain cleanly without damaging walls.
    // 2. Dig mode when deliberately aiming downward at the earth (camPitch > 0.26) ALWAYS excavates right at the crosshair!
    if (isShovel && (actMode === 'raise' || actMode === 'smooth' || this.camPitch > 0.26)) {
      const aim = this._raycastTerrainAim(20);
      if (aim) {
        this._sculptAt(aim.point.x, aim.point.z, fwdX, fwdZ, actMode);
        return;
      }
      if (actMode !== 'dig') {
        this._sculptAt(strikeX, strikeZ, fwdX, fwdZ, actMode);
        return;
      }
    }

    const candidates = [];
    const scoreCand = (cand, dist) => {
      // Favor objects roughly in front of the player, while still allowing close-range hits
      const toX = cand.hx - this.pos.x;
      const toZ = cand.hz - this.pos.z;
      const d = Math.hypot(toX, toZ) || 0.01;
      const dot = (toX * fwdX + toZ * fwdZ) / d;
      if (dist > 3.6 && dot < -0.15) return;
      candidates.push({ ...cand, score: dist - dot * 1.4 });
    };

    // 1. House Walls (1F)
    for (const w of this.world.plan?.walls || []) {
      if ((w.floorLevel || 1) !== 1) continue;
      const r = pointToSeg2D(strikeX, strikeZ, w.x1, w.z1, w.x2, w.z2);
      const rPlayer = pointToSeg2D(this.pos.x, this.pos.z, w.x1, w.z1, w.x2, w.z2);
      const bestD = Math.min(r.dist, rPlayer.dist);
      if (bestD < reach * 0.72) {
        scoreCand({ kind: 'wall', id: w.id, obj: w, hx: r.x, hz: r.z }, bestD);
      }
    }

    // 2. Interior Furniture (1F)
    for (const f of this.world.plan?.furniture || []) {
      if ((f.floorLevel || 1) !== 1) continue;
      const spec = FURNITURE_BY_ID[f.catalogId];
      const pad = spec ? Math.max(spec.w, spec.d) * 0.35 : 1.5;
      const d = Math.max(0, Math.hypot(strikeX - f.x, strikeZ - f.z) - pad);
      if (d < reach * 0.65) {
        scoreCand({ kind: 'furniture', id: f.id, obj: f, spec, hx: f.x, hz: f.z }, d + 0.25);
      }
    }

    // 3. Placed Exterior Items
    for (const ex of this.world.plan?.exterior || []) {
      const spec = EXTERIOR_BY_ID[ex.catalogId];
      const pad = spec ? Math.max(spec.w, spec.d) * 0.38 : 2.0;
      const d = Math.max(0, Math.hypot(strikeX - ex.x, strikeZ - ex.z) - pad);
      if (d < reach * 0.72) {
        scoreCand({ kind: 'exterior', id: ex.id, obj: ex, spec, hx: ex.x, hz: ex.z }, d + 0.15);
      }
    }

    // 4. Destructible Environment: Breakable Fences, Static Backyard (Pergola/Shed/Beds/Planters/Trees), & All 5 Neighbor Houses!
    const customYard = this.world.plan?.meta?.backyardStyle && this.world.plan.meta.backyardStyle !== 'real_current';
    for (const env of this.world.destructibleEnv) {
      if (env.inExistingYard && customYard) continue;
      const st = this.envState.get(env.id);
      if (!st || st.state !== 'intact' || !env.mesh.visible) continue;

      let d = Infinity;
      let hx = env.cx;
      let hz = env.cz;
      if (env.seg) {
        const rs = pointToSeg2D(strikeX, strikeZ, env.seg.x1, env.seg.z1, env.seg.x2, env.seg.z2);
        const rp = pointToSeg2D(this.pos.x, this.pos.z, env.seg.x1, env.seg.z1, env.seg.x2, env.seg.z2);
        d = Math.min(rs.dist, rp.dist);
        hx = rs.x;
        hz = rs.z;
      } else if (env.boxes && env.boxes.length > 0) {
        for (const b of env.boxes) {
          const cx = clamp(strikeX, b.minX, b.maxX);
          const cz = clamp(strikeZ, b.minZ, b.maxZ);
          const px = clamp(this.pos.x, b.minX, b.maxX);
          const pz = clamp(this.pos.z, b.minZ, b.maxZ);
          const bd = Math.min(Math.hypot(strikeX - cx, strikeZ - cz), Math.hypot(this.pos.x - px, this.pos.z - pz));
          if (bd < d) {
            d = bd;
            hx = cx;
            hz = cz;
          }
        }
      } else if (env.box) {
        const cx = clamp(strikeX, env.box.minX, env.box.maxX);
        const cz = clamp(strikeZ, env.box.minZ, env.box.maxZ);
        const px = clamp(this.pos.x, env.box.minX, env.box.maxX);
        const pz = clamp(this.pos.z, env.box.minZ, env.box.maxZ);
        d = Math.min(Math.hypot(strikeX - cx, strikeZ - cz), Math.hypot(this.pos.x - px, this.pos.z - pz));
        hx = cx;
        hz = cz;
      } else {
        d = Math.max(0, Math.hypot(strikeX - env.cx, strikeZ - env.cz) - (env.radius || 2.0));
      }
      if (d < reach * 0.85) {
        scoreCand({ kind: 'env', id: env.id, obj: env, hx, hz }, d);
      }
    }

    candidates.sort((a, b) => a.score - b.score);
    const chosen = candidates.slice(0, maxHits);

    if (chosen.length === 0) {
      if (isShovel) {
        const aim = this._raycastTerrainAim(20);
        const tx = aim ? aim.point.x : strikeX;
        const tz = aim ? aim.point.z : strikeZ;
        this._sculptAt(tx, tz, fwdX, fwdZ, actMode);
        return;
      }
      // Whiff dust puff on ground
      this._spawnDust(strikeX, this.pos.y + 0.35, strikeZ, 3, '#D4CFC5', 0.45);
      return;
    }

    this.camShake = Math.max(this.camShake, isShovel ? 0.44 : 0.24);
    // Juicy expanding impact shockwave ring at primary strike point!
    this._spawnShockwave(chosen[0].hx, this.pos.y + 0.35, chosen[0].hz, isShovel ? '#B47B48' : '#FFFFFF', isShovel ? 4.4 : 2.8);
    for (const c of chosen) {
      if (c.kind === 'wall') this._damageWall(c.obj, damage, c.hx, c.hz, fwdX, fwdZ);
      else if (c.kind === 'furniture') this._smashFurniture(c.obj, c.spec, fwdX, fwdZ);
      else if (c.kind === 'exterior') this._smashExterior(c.obj, c.spec, fwdX, fwdZ);
      else if (c.kind === 'env') this._damageEnv(c.obj, damage, c.hx, c.hz, fwdX, fwdZ);
    }

    this._emitHud(true);
  }

  _sculptAt(x, z, dirX, dirZ, mode = 'dig') {
    const radius = mode === 'smooth' ? 4.4 : 3.8;
    const delta = mode === 'dig' ? -2.2 : 1.85;
    const res = this.world.sculptTerrain(x, z, radius, delta, mode);
    if (!res) {
      this._spawnDust(x, this.pos.y + 0.4, z, 3, '#D4CFC5', 0.45);
      if (this.cb.onToast) this.cb.onToast('Aim at the yard or dirt outside to dig!');
      return;
    }

    // Break any undermined pavers / brick borders with flying chips!
    for (const bp of res.brokenProps || []) {
      this._spawnDebris(bp.x, res.centerY + 1.0, bp.z, bp.color || '#C8897A', 8, 0.9, 0.32, dirX, dirZ, 2.2);
    }

    const spawnY = Math.max(res.centerY + 0.6, WATER_TABLE_Y + 0.2);
    // Transient soil/clay clods fly dramatically out of the crater & dissolve cleanly after landing!
    this._spawnDebris(x, spawnY, z, res.materialColor, mode === 'smooth' ? 5 : 14, 1.0, 0.28, -dirX * 0.4, -dirZ * 0.4, 1.45);
    this._spawnDust(x, spawnY + 0.3, z, 4, res.materialColor, 0.65);
    if (res.underwater) {
      this._spawnWaterSplash(x, WATER_TABLE_Y + 0.15, z, 10);
    } else {
      this._spawnShockwave(x, res.centerY + 0.18, z, mode === 'raise' ? '#22C55E' : '#B47B48', 3.5);
    }
    this.camShake = Math.max(this.camShake, 0.18);

    if (res.hitWaterFirstTime) {
      if (this.cb.onToast) this.cb.onToast('💧 Struck groundwater (-3.4 ft)! Keep digging to carve a pond!');
    } else if (mode === 'raise') {
      if (this.cb.onToast) this.cb.onToast('Raised earth mound');
    } else if (mode === 'smooth') {
      if (this.cb.onToast) this.cb.onToast('Smoothed terrain slope');
    } else if (res.underwater) {
      if (this.cb.onToast) this.cb.onToast(`💧 Pond depth: ${res.depthFt} ft`);
    } else if (res.depthFt >= 2.0) {
      if (this.cb.onToast) this.cb.onToast(`Excavated ${res.depthFt} ft deep`);
    }

    this._emitHud(true);
  }

  _damageWall(wall, dmg, hx, hz, dirX, dirZ) {
    const st = this.wallHealth.get(wall.id) || { hp: 2, maxHp: 2 };
    st.hp -= dmg;
    this.wallHealth.set(wall.id, st);

    const wallCol = wall.kind === 'exterior' ? '#B9C0C6' : '#EFECE5';
    this._spawnDebris(hx, 3.6, hz, wallCol, st.hp <= 0 ? 22 : 9, st.hp <= 0 ? 1.45 : 0.9, 0.55, dirX, dirZ);
    this._spawnDust(hx, 3.4, hz, st.hp <= 0 ? 10 : 5, '#E4DFD5', st.hp <= 0 ? 1.3 : 0.8);

    if (st.hp > 0) {
      // Stamp visible dark structural crack decal tied to wall.id (auto-clears when wall breaks!)
      const crack = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 2.2, 0.95),
        new THREE.MeshBasicMaterial({ color: '#2B3036' })
      );
      crack.position.set(hx, 3.6, hz);
      crack.rotation.set(0.3, Math.random() * Math.PI, 0.45);
      this.fxGroup.add(crack);
      this.crackDecals.push({ wallId: wall.id, mesh: crack });
      if (this.cb.onToast) this.cb.onToast(`Cracked wall! (${st.hp}/${st.maxHp} HP left)`);
      return;
    }

    // Clear crack decals & attached porch sconces/column for this demolished wall (zero floating fixtures!)
    for (let ci = this.crackDecals.length - 1; ci >= 0; ci -= 1) {
      if (this.crackDecals[ci].wallId === wall.id) {
        this.fxGroup.remove(this.crackDecals[ci].mesh);
        this.crackDecals.splice(ci, 1);
      }
    }
    const wallFix = this.world.porchFixtures?.get(wall.id);
    if (wallFix) {
      for (const fx of wallFix) fx.visible = false;
    }

    // DESTROY WALL! Remove from plan + remove its 3D groups cleanly (preserving falling roofs!)
    const plan = this.world.plan;
    const brokenDoors = plan.doors.filter((d) => d.wallId === wall.id);
    const brokenWins = plan.windows.filter((win) => win.wallId === wall.id);
    for (const d of brokenDoors) {
      this.world.doorRecords.delete(d.id);
      this.destroyedCounts.doors += 1;
    }
    for (let i = 0; i < brokenWins.length; i += 1) {
      this._spawnDebris(hx, 4.4, hz, '#93D5F0', 12, 1.3, 0.28, dirX, dirZ);
      this.destroyedCounts.windows += 1;
    }

    plan.walls = plan.walls.filter((w) => w.id !== wall.id);
    plan.doors = plan.doors.filter((d) => d.wallId !== wall.id);
    plan.windows = plan.windows.filter((win) => win.wallId !== wall.id);
    this.wallHealth.delete(wall.id);
    this.destroyedCounts.walls += 1;

    // Remove the destroyed wall's 3D meshes directly from houseGroup so roof wing physics stays uninterrupted!
    const recIdx = this.world.wallRecords.findIndex((r) => r.wall.id === wall.id);
    if (recIdx >= 0) {
      const rec = this.world.wallRecords[recIdx];
      const wg = rec.lowerGroup.parent;
      if (wg && wg.parent) wg.parent.remove(wg);
      this.world.wallRecords.splice(recIdx, 1);
    }

    // Also add flying timber stud planks!
    this._spawnDebris(hx, 4.5, hz, '#9C734B', 8, 1.5, 0.4, dirX, dirZ);
    this.camShake = Math.max(this.camShake, 0.42);
    if (this.cb.onToast) this.cb.onToast('💥 Wall demolished!');

    // Recompute structural roof support immediately!
    this._recalcRoofStability();
  }

  _smashFurniture(f, spec, dirX, dirZ) {
    const plan = this.world.plan;
    plan.furniture = plan.furniture.filter((it) => it.id !== f.id);
    this.destroyedCounts.furniture += 1;
    if (this.seatedOn?.id === f.id) this.seatedOn = null;
    if (this.litObjects.has(f.id)) {
      this.fxGroup.remove(this.litObjects.get(f.id).group);
      this.litObjects.delete(f.id);
    }
    this._removeHouseMeshByPick('furniture', f.id);
    this._spawnDebris(f.x, 2.0, f.z, spec?.color || '#9C734B', 14, 1.25, 0.45, dirX, dirZ);
    this._spawnDebris(f.x, 2.4, f.z, spec?.accent || '#E5DDD0', 6, 1.15, 0.35, dirX, dirZ);
    this._spawnDust(f.x, 1.6, f.z, 6, '#DFD8CC', 0.9);
    if (this.cb.onToast) this.cb.onToast(`Smashed ${spec?.name || 'furniture'}!`);
  }

  _smashExterior(ex, spec, dirX, dirZ) {
    const plan = this.world.plan;
    plan.exterior = (plan.exterior || []).filter((it) => it.id !== ex.id);
    this.destroyedCounts.exterior += 1;
    this.destroyedCounts.backyard += 1;
    if (this.seatedOn?.id === ex.id) this.seatedOn = null;
    if (this.litObjects.has(ex.id)) {
      this.fxGroup.remove(this.litObjects.get(ex.id).group);
      this.litObjects.delete(ex.id);
    }
    this._removeHouseMeshByPick('exterior', ex.id);
    this._spawnDebris(ex.x, 2.5, ex.z, spec?.color || '#8D5E38', 18, 1.4, 0.52, dirX, dirZ);
    this._spawnDebris(ex.x, 2.8, ex.z, spec?.accent || '#4F7D3E', 8, 1.3, 0.4, dirX, dirZ);
    this._spawnDust(ex.x, 2.0, ex.z, 8, '#D8D1C4', 1.15);
    if (this.cb.onToast) this.cb.onToast(`Wrecked ${spec?.name || 'yard item'}!`);
  }

  _damageEnv(env, dmg, hx, hz, dirX, dirZ) {
    const st = this.envState.get(env.id);
    if (!st || st.state !== 'intact') return;
    st.hp -= dmg;

    this._spawnDebris(hx, Math.min(4.5, (env.height || 5) * 0.5), hz, env.color || '#8A735B', st.hp <= 0 ? 22 : 8, st.hp <= 0 ? 1.5 : 0.95, 0.55, dirX, dirZ);
    this._spawnDust(hx, 3.0, hz, st.hp <= 0 ? 10 : 4, '#DDD5C7', st.hp <= 0 ? 1.35 : 0.8);

    if (st.hp > 0) {
      // Visually rock & lean damaged structure/neighbor house!
      const damageFrac = 1 - st.hp / st.maxHp;
      st.targetTiltZ = (Math.random() > 0.5 ? 1 : -1) * damageFrac * (env.kind === 'neighbor' ? 0.14 : 0.22);
      st.targetTiltX = (Math.random() > 0.5 ? 1 : -1) * damageFrac * (env.kind === 'neighbor' ? 0.12 : 0.18);
      if (this.cb.onToast) this.cb.onToast(`Damaged ${env.label}! (${st.hp}/${st.maxHp} HP)`);
      return;
    }

    // DESTROYED!
    if (env.kind === 'neighbor') {
      // Dramatic collapsing animation for neighbor houses!!
      st.state = 'collapsing';
      st.vy = -1.5;
      st.angVx = (Math.random() > 0.5 ? 1 : -1) * 0.65;
      st.angVz = (Math.random() > 0.5 ? 1 : -1) * 0.55;
      this.destroyedCounts.neighbors += 1;
      this.camShake = Math.max(this.camShake, 0.95);
      this._spawnDebris(env.cx, env.height * 0.65, env.cz, env.color || '#DCC9A8', 32, 2.2, 0.95, dirX, dirZ);
      this._spawnDebris(env.cx, env.height + 1.5, env.cz, env.roofColor || '#4C5259', 26, 2.4, 0.9, dirX, dirZ);
      this._spawnDust(env.cx, 4.5, env.cz, 18, '#DFD8CC', 2.8);
      if (this.cb.onToast) this.cb.onToast(`💥 ${env.label} COLLAPSED!!`);
    } else {
      st.state = 'destroyed';
      env.mesh.visible = false;
      if (env.kind === 'fence') {
        this.destroyedCounts.fences += 1;
        this._spawnDebris(hx, 3.0, hz, env.color || '#C47A42', 16, 1.4, 0.45, dirX, dirZ);
        if (this.cb.onToast) this.cb.onToast(`🪵 Breached ${env.label}! You can walk through!`);
      } else {
        this.destroyedCounts.backyard += 1;
        if (env.roofColor) this._spawnDebris(env.cx, env.height * 0.8, env.cz, env.roofColor, 14, 1.6, 0.6, dirX, dirZ);
        if (this.cb.onToast) this.cb.onToast(`💥 Demolished ${env.label}!`);
      }
    }
  }

  _removeHouseMeshByPick(kind, id) {
    const toRemove = [];
    for (const child of this.world.houseGroup.children) {
      let match = false;
      child.traverse((node) => {
        if (node.userData?.pickKind === kind && node.userData?.pickId === id) match = true;
      });
      if (match) toRemove.push(child);
    }
    for (const c of toRemove) this.world.houseGroup.remove(c);
  }

  // ---------------------------------------------------------------------------
  // Real-Time Structural Wall Support & Roof Collapse Physics Engine!
  // ---------------------------------------------------------------------------
  _measureWingSupport(rw) {
    let totalLen = 0;
    let wallCount = 0;
    const sides = { n: 0, s: 0, e: 0, w: 0 };
    const margin = 1.6;
    const edgeTol = 2.6;

    for (const w of this.world.plan?.walls || []) {
      if ((w.floorLevel || 1) !== 1) continue;
      const mx = (w.x1 + w.x2) / 2;
      const mz = (w.z1 + w.z2) / 2;
      if (mx < rw.minX - margin || mx > rw.maxX + margin || mz < rw.minZ - margin || mz > rw.maxZ + margin) continue;
      const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
      const weight = w.kind === 'exterior' ? 1.25 : 0.75;
      totalLen += len * weight;
      wallCount += 1;
      if (Math.abs(mz - rw.minZ) < edgeTol) sides.n += len;
      if (Math.abs(mz - rw.maxZ) < edgeTol) sides.s += len;
      if (Math.abs(mx - rw.minX) < edgeTol) sides.w += len;
      if (Math.abs(mx - rw.maxX) < edgeTol) sides.e += len;
    }

    return { totalLen, wallCount, sides };
  }

  _recalcRoofStability() {
    if (this.roofStates.length === 0) {
      this.roofIntegrity = 100;
      return;
    }

    let sumInt = 0;
    let collapsed = 0;
    for (const rs of this.roofStates) {
      if (rs.state === 'collapsing' || rs.state === 'collapsed') {
        rs.integrity = 0;
        collapsed += 1;
        continue;
      }

      const cur = this._measureWingSupport(rs.wing);
      const ratio = clamp(cur.totalLen / rs.origTotalLen, 0, 1);
      rs.integrity = ratio;

      // Compute directional imbalance (which side lost support!) so the roof physically tilts that way!
      const lossN = rs.origSides.n > 2 ? 1 - cur.sides.n / rs.origSides.n : 0;
      const lossS = rs.origSides.s > 2 ? 1 - cur.sides.s / rs.origSides.s : 0;
      const lossW = rs.origSides.w > 2 ? 1 - cur.sides.w / rs.origSides.w : 0;
      const lossE = rs.origSides.e > 2 ? 1 - cur.sides.e / rs.origSides.e : 0;
      const lostSides = [lossN, lossS, lossW, lossE].filter((l) => l > 0.65).length;

      // Tilt direction: losing South (+Z) pitches rotation.x > 0; losing East (+X) pitches rotation.z < 0
      const leanX = clamp(lossE - lossW, -1, 1);
      const leanZ = clamp(lossS - lossN, -1, 1);

      if (ratio <= 0.48 || cur.wallCount <= 2 || lostSides >= 3) {
        this._triggerRoofCollapse(rs, leanX, leanZ);
        collapsed += 1;
      } else if (ratio <= 0.76 || lostSides >= 2) {
        rs.state = 'sagging';
        const stress = clamp((0.82 - ratio) / 0.35, 0.15, 1.0);
        rs.targetTiltX = (leanZ || 0.35) * 0.14 * stress;
        rs.targetTiltZ = -(leanX || 0.3) * 0.14 * stress;
        rs.sagY = -0.35 - stress * 0.95;
        this._spawnDust(rs.wing.cx, rs.wing.origY - 0.5, rs.wing.cz, 6, '#DCD5C8', 1.2);
        if (this.cb.onToast) this.cb.onToast(`⚠ Roof creaking & sagging! (${Math.round(ratio * 100)}% support)`);
      } else {
        rs.state = 'intact';
        rs.targetTiltX = 0;
        rs.targetTiltZ = 0;
        rs.sagY = 0;
      }
      sumInt += rs.integrity;
    }

    this.collapsedRoofs = collapsed;
    this.roofIntegrity = Math.round((sumInt / this.roofStates.length) * 100);
    this._emitHud(true);
  }

  _triggerRoofCollapse(rs, leanX, leanZ) {
    rs.state = 'collapsing';
    rs.integrity = 0;
    rs.vy = -2.2;
    rs.angVx = (Math.abs(leanZ) > 0.1 ? Math.sign(leanZ) : 1) * (0.45 + Math.random() * 0.35);
    rs.angVz = -(Math.abs(leanX) > 0.1 ? Math.sign(leanX) : 1) * (0.45 + Math.random() * 0.35);

    const w = rs.wing;
    this.camShake = Math.max(this.camShake, 1.15);

    // Massive rain of timber rafters, shingles, and drywall chunks + dust cloud!
    this._spawnDebris(w.cx, w.origY + 1.0, w.cz, w.color || '#9E9B92', 32, 2.2, 0.95, leanX * 0.6, leanZ * 0.6);
    this._spawnDebris(w.cx, w.origY - 0.3, w.cz, '#8E643B', 18, 2.0, 0.72, -leanX * 0.4, -leanZ * 0.4);
    this._spawnDust(w.cx, w.origY - 1.0, w.cz, 18, '#E0D9CC', 2.8);

    if (this.cb.onToast) this.cb.onToast('🏚️💥 ROOF COLLAPSING!! Structural failure!');
  }

  // ---------------------------------------------------------------------------
  // Rigid-Body Debris & Dust Particle Systems
  // ---------------------------------------------------------------------------
  _spawnDebris(x, y, z, colorHex, count, speedScale = 1.0, sizeScale = 0.5, biasX = 0, biasZ = 0, maxLife = 0) {
    const mat = new THREE.MeshLambertMaterial({ color: colorHex });
    for (let i = 0; i < count; i += 1) {
      if (this.debris.length >= MAX_DEBRIS) {
        const old = this.debris.shift();
        this.fxGroup.remove(old.mesh);
      }
      const sx = sizeScale * (0.45 + Math.random() * 1.1);
      const sy = sizeScale * (0.3 + Math.random() * 0.85);
      const sz = sizeScale * (0.45 + Math.random() * 1.1);
      const m = new THREE.Mesh(this._boxGeo, mat);
      m.scale.set(sx, sy, sz);
      m.position.set(
        x + (Math.random() - 0.5) * 3.4,
        Math.max(y - 0.8, y + (Math.random() - 0.5) * 1.6),
        z + (Math.random() - 0.5) * 3.4
      );
      m.castShadow = true;
      this.fxGroup.add(m);

      const ang = Math.random() * Math.PI * 2;
      const spd = (4.5 + Math.random() * 9.5) * speedScale;
      this.debris.push({
        mesh: m,
        vx: Math.cos(ang) * spd + biasX * 7.5,
        vy: (5.0 + Math.random() * 9.0) * speedScale,
        vz: Math.sin(ang) * spd + biasZ * 7.5,
        rx: (Math.random() - 0.5) * 8.0,
        ry: (Math.random() - 0.5) * 8.0,
        rz: (Math.random() - 0.5) * 8.0,
        halfH: sy * 0.5,
        settled: false,
        age: 0,
        maxLife,
      });
    }
  }

  _spawnShockwave(x, y, z, colorHex, maxRadius = 3.2) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
    const m = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.85, 20), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    this.fxGroup.add(m);
    this.particles.push({
      mesh: m,
      mat,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      life: 0.28,
      isRing: true,
      maxRadius,
    });
  }

  _spawnDust(x, y, z, count, colorHex, size = 1.0) {
    for (let i = 0; i < count; i += 1) {
      let px = x + (Math.random() - 0.5) * 3.2;
      const py = Math.max(0.5, y + (Math.random() - 0.5) * 1.8);
      let pz = z + (Math.random() - 0.5) * 3.2;
      // Keep dust clouds outside the 1st-person camera lens so they never obscure the view!
      if (this.viewMode === 'first') {
        const dx = px - this.pos.x;
        const dz = pz - this.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 2.8) {
          const push = 2.8 - d;
          const nx = d > 1e-3 ? dx / d : -Math.sin(this.camYaw);
          const nz = d > 1e-3 ? dz / d : -Math.cos(this.camYaw);
          px += nx * push;
          pz += nz * push;
        }
      }
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.45, depthWrite: false });
      const m = new THREE.Mesh(this._dustGeo, mat);
      m.position.set(px, py, pz);
      const s = size * (0.55 + Math.random() * 0.65);
      m.scale.set(s, s, s);
      this.fxGroup.add(m);
      this.particles.push({
        mesh: m,
        mat,
        vx: (Math.random() - 0.5) * 3.8,
        vy: 1.4 + Math.random() * 2.6,
        vz: (Math.random() - 0.5) * 3.8,
        age: 0,
        life: 0.65 + Math.random() * 0.55,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 60fps Simulation Step: Movement, Collisions, Doors, Roof Physics & Debris
  // ---------------------------------------------------------------------------
  update(dt) {
    if (!this.active) return;

    this._updateMovement(dt);
    this._updateAvatarAnimation(dt);
    this._updateDoors(dt);
    this._updateRoofPhysics(dt);
    this._updateEnvCollapses(dt);
    this._updateDebrisAndParticles(dt);
    this.world.updateTerrainWater(dt);
    this._updateCamera(dt);
    this._updateDigCursor();

    this._hudThrottle += dt;
    if (this._hudThrottle >= 0.12) {
      this._hudThrottle = 0;
      this.nearestInteract = this._findNearestInteractable();
      this._emitHud(false);
    }
  }

  _updateMovement(dt) {
    if (this.manualLookCooldown > 0) {
      this.manualLookCooldown = Math.max(0, this.manualLookCooldown - dt);
    }

    // Camera keyboard look (Q / , / .)
    if (this.keys.has('q') || this.keys.has(',')) {
      this.camYaw = normalizeAngle(this.camYaw + 2.0 * dt);
      if (this.viewMode === 'first') this.facing = normalizeAngle(this.camYaw + Math.PI);
      this.manualLookCooldown = 1.2;
    }
    if (this.keys.has('.')) {
      this.camYaw = normalizeAngle(this.camYaw - 2.0 * dt);
      if (this.viewMode === 'first') this.facing = normalizeAngle(this.camYaw + Math.PI);
      this.manualLookCooldown = 1.2;
    }

    let inFwd = 0;
    let inRight = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) inFwd += 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) inFwd -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) inRight += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) inRight -= 1;

    // Combine with mobile virtual joystick
    inRight += this.joy.x;
    inFwd -= this.joy.y;

    const mag = Math.hypot(inFwd, inRight);
    if (mag > 0.08) {
      this.seatedOn = null;
      const norm = Math.min(1, mag);
      const nf = inFwd / mag;
      const nr = inRight / mag;

      // Mobile / Touch Auto-Follow Camera:
      // In 1st-Person, tilting joystick left/right while moving forward gently turns your view;
      // in 3rd-Person, camera glides behind your walking direction. Always pauses on manual touch swipe!
      if (
        this.viewMode === 'first' &&
        !this.isPointerLocked &&
        !this.pointerDrag &&
        this.manualLookCooldown <= 0 &&
        Math.abs(this.joy.x) > 0.16 &&
        this.joy.y < 0.72
      ) {
        this.camYaw = normalizeAngle(this.camYaw - this.joy.x * dt * 1.9);
        this.facing = normalizeAngle(this.camYaw + Math.PI);
      }

      // Forward direction relative to camera yaw (camera looks toward (-sin(yaw), -cos(yaw)))
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const moveX = nf * fwdX + nr * rightX;
      const moveZ = nf * fwdZ + nr * rightZ;
      const waterDrag = this.isSwimming ? 0.64 : this.inWater ? 0.76 : 1.0;
      const speed = (this.keys.has('shift') ? 19.5 : 13.0) * norm * waterDrag;

      this.vel.x = moveX * speed;
      this.vel.z = moveZ * speed;

      // In 3rd-Person turn avatar toward travel direction; in 1st-Person keep facing locked to look/crosshair!
      if (this.viewMode === 'third') {
        const targetFacing = Math.atan2(moveX, moveZ);
        const diff = normalizeAngle(targetFacing - this.facing);
        this.facing += diff * Math.min(1, dt * 13);

        if (
          !this.isPointerLocked &&
          !this.pointerDrag &&
          this.manualLookCooldown <= 0 &&
          Math.abs(this.joy.x) > 0.16 &&
          this.joy.y < 0.72
        ) {
          const desiredYaw = normalizeAngle(this.facing + Math.PI);
          const yawDiff = normalizeAngle(desiredYaw - this.camYaw);
          this.camYaw = normalizeAngle(this.camYaw + yawDiff * Math.min(1, dt * 2.35 * Math.abs(this.joy.x)));
        }
      }
      this.walkPhase += speed * dt * 0.85;
    } else {
      this.vel.x *= Math.max(0, 1 - dt * 14);
      this.vel.z *= Math.max(0, 1 - dt * 14);
    }

    // Apply horizontal motion + steep carved-cliff sliding + wall/fence/neighbor collision + pond buoyancy!
    if (!this.seatedOn) {
      const oldX = this.pos.x;
      const oldZ = this.pos.z;
      const curGroundY = this._getGroundYAt(oldX, oldZ);

      const candX = oldX + this.vel.x * dt;
      const candZ = oldZ + this.vel.z * dt;
      const nextGroundY = this._getGroundYAt(candX, candZ);
      const maxStepUp = this.inWater || this.isSwimming ? 2.4 : 1.75;

      // Enshrouded-style steep cliff resistance: slide along vertical excavated earth walls!
      // Jump (Space) or dig/smooth a ramp to climb out of deep pits!
      if (this.pos.y < nextGroundY - 0.95 && nextGroundY - curGroundY > maxStepUp) {
        const gX = this._getGroundYAt(candX, oldZ);
        const gZ = this._getGroundYAt(oldX, candZ);
        if (gX - curGroundY <= maxStepUp || this.pos.y >= gX - 0.95) this.pos.x = candX;
        if (gZ - curGroundY <= maxStepUp || this.pos.y >= gZ - 0.95) this.pos.z = candZ;
      } else {
        this.pos.x = candX;
        this.pos.z = candZ;
      }
      this._resolveCollisions();

      const groundY = this._getGroundYAt(this.pos.x, this.pos.z);
      const hasPondWater = Boolean(this.world.terrain?.hasPond);
      const swimSurfaceY = WATER_SURFACE_Y - 3.65; // Eyes skim nicely right above shimmering pond water!

      // Check water immersion & buoyant swimming vs normal terrain gravity
      if (hasPondWater && groundY < WATER_SURFACE_Y - 0.35 && this.pos.y < WATER_SURFACE_Y) {
        this.inWater = true;
        const deepEnoughToSwim = groundY < swimSurfaceY + 0.15;
        this.isSwimming = deepEnoughToSwim && this.pos.y <= swimSurfaceY + 0.55;

        if (this.isSwimming) {
          // Buoyant floating physics in your hand-dug pond!
          const bob = Math.sin(performance.now() * 0.0032) * 0.12;
          const targetY = swimSurfaceY + bob;
          const buoyAccel = (targetY - this.pos.y) * 18.0 - this.vel.y * 5.5;
          this.vel.y += buoyAccel * dt;
          this.pos.y += this.vel.y * dt;
          if (this.pos.y < groundY) {
            this.pos.y = groundY;
            this.vel.y = Math.max(0, this.vel.y);
          }
          this.grounded = false;
        } else {
          // Wading in shallow pond bank
          this.vel.y += GRAVITY * 0.65 * dt;
          this.pos.y += this.vel.y * dt;
          if (this.pos.y <= groundY) {
            this.pos.y = groundY;
            this.vel.y = 0;
            this.grounded = true;
          }
        }

        // Periodic water ripples & splashes while wading/swimming!
        const horizSpeed = Math.hypot(this.vel.x, this.vel.z);
        if (horizSpeed > 1.2) {
          this.splashTimer += dt;
          if (this.splashTimer > 0.34) {
            this.splashTimer = 0;
            this._spawnShockwave(this.pos.x, WATER_TABLE_Y + 0.06, this.pos.z, '#9CEEFB', 2.4);
          }
        }
      } else {
        this.inWater = false;
        this.isSwimming = false;
        // Normal gravity onto carved 3D terrain height!
        this.vel.y += GRAVITY * dt;
        this.pos.y += this.vel.y * dt;
        if (this.pos.y <= groundY) {
          this.pos.y = groundY;
          this.vel.y = 0;
          this.grounded = true;
        } else if (this.grounded && this.pos.y - groundY < 0.75 && this.vel.y <= 0) {
          // Smoothly hug downward terrain slopes while walking into a pit/pond!
          this.pos.y = groundY;
          this.vel.y = 0;
        }
      }
    }

    // Keep inside neighborhood playable world bounds (all 5 neighbor yards + Martin Dr + Casanova Dr!)
    this.pos.x = clamp(this.pos.x, -72, 114);
    this.pos.z = clamp(this.pos.z, -162, 74);

    this.avatar.position.set(this.pos.x, this.pos.y, this.pos.z);
    this.avatar.rotation.y = this.facing;
  }

  _resolveCollisions() {
    const r = PLAYER_RADIUS;
    // Two passes for crisp corner sliding without snagging!
    for (let pass = 0; pass < 2; pass += 1) {
      // 1. Intact 1F House Walls (automatically passable through OPEN doors!)
      for (const w of this.world.plan?.walls || []) {
        if ((w.floorLevel || 1) !== 1) continue;
        const hit = pointToSeg2D(this.pos.x, this.pos.z, w.x1, w.z1, w.x2, w.z2);
        if (hit.dist >= r + 0.28) continue;

        // Check if player is aligned with an OPEN doorway along this wall
        const off = hit.t * hit.len;
        let inOpenDoor = false;
        for (const rec of this.world.doorRecords.values()) {
          if (rec.wall.id !== w.id) continue;
          if (rec.isOpen && Math.abs(off - rec.opMid) < rec.opW * 0.52) {
            inOpenDoor = true;
            break;
          }
        }
        if (inOpenDoor) continue;

        const push = r + 0.28 - hit.dist;
        const nx = hit.dist > 1e-4 ? (this.pos.x - hit.x) / hit.dist : 0;
        const nz = hit.dist > 1e-4 ? (this.pos.z - hit.z) / hit.dist : 1;
        this.pos.x += nx * push;
        this.pos.z += nz * push;
      }

      // 2. Intact Fence Panels & Intact Neighbor Houses!
      for (const env of this.world.destructibleEnv) {
        const st = this.envState.get(env.id);
        if (!st || st.state !== 'intact' || !env.mesh.visible) continue;
        if (env.kind === 'fence' && env.seg) {
          const hit = pointToSeg2D(this.pos.x, this.pos.z, env.seg.x1, env.seg.z1, env.seg.x2, env.seg.z2);
          if (hit.dist < r + 0.24) {
            const push = r + 0.24 - hit.dist;
            const nx = hit.dist > 1e-4 ? (this.pos.x - hit.x) / hit.dist : 1;
            const nz = hit.dist > 1e-4 ? (this.pos.z - hit.z) / hit.dist : 0;
            this.pos.x += nx * push;
            this.pos.z += nz * push;
          }
        } else if (env.kind === 'neighbor') {
          const boxList = env.boxes && env.boxes.length > 0 ? env.boxes : (env.box ? [env.box] : []);
          for (const b of boxList) {
            const cx = clamp(this.pos.x, b.minX, b.maxX);
            const cz = clamp(this.pos.z, b.minZ, b.maxZ);
            const dx = this.pos.x - cx;
            const dz = this.pos.z - cz;
            const dist = Math.hypot(dx, dz);
            if (dist < r) {
              if (dist > 1e-4) {
                this.pos.x += (dx / dist) * (r - dist);
                this.pos.z += (dz / dist) * (r - dist);
              } else {
                this.pos.z = b.maxZ + r;
              }
            }
          }
        }
      }
    }
  }

  _updateAvatarAnimation(dt) {
    const p = this.avatarParts;
    const speed = Math.hypot(this.vel.x, this.vel.z);

    if (this.seatedOn) {
      p.rig.position.y = this.seatedOn.y - 1.25;
      p.leftLeg.rotation.x = -Math.PI * 0.45;
      p.rightLeg.rotation.x = -Math.PI * 0.45;
      p.leftArm.rotation.x = -0.35;
      p.rightArm.rotation.x = -0.35;
      return;
    }

    p.rig.position.y = speed > 0.5 && this.grounded ? Math.abs(Math.sin(this.walkPhase)) * 0.22 : 0;
    const stride = this.grounded ? Math.min(1, speed / 12) * 0.72 : 0.35;
    p.leftLeg.rotation.x = Math.sin(this.walkPhase) * stride;
    p.rightLeg.rotation.x = -Math.sin(this.walkPhase) * stride;
    p.leftArm.rotation.x = -Math.sin(this.walkPhase) * stride * 0.75;

    // Right arm swing animation (or carry pose when wielding hammer/shovel!)
    if (this.swing.active) {
      this.swing.t += dt;
      const frac = this.swing.t / this.swing.duration;
      if (frac < 0.28) {
        // Wind-up overhead!
        const u = frac / 0.28;
        p.rightArm.rotation.x = -2.35 * u;
        p.rightArm.rotation.z = -0.25 * u;
      } else if (frac < 0.62) {
        // Heavy downward smash!
        const u = (frac - 0.28) / 0.34;
        p.rightArm.rotation.x = -2.35 + u * 3.1;
        p.rightArm.rotation.z = -0.25 + u * 0.55;
        if (!this.swing.hitDone && u >= 0.45) {
          this.swing.hitDone = true;
          this._executeSwingImpact();
        }
      } else if (frac < 1.0) {
        // Recover cleanly
        const u = (frac - 0.62) / 0.38;
        p.rightArm.rotation.x = 0.75 * (1 - u) - 0.35 * u;
        p.rightArm.rotation.z = 0.3 * (1 - u);
      } else {
        this.swing.active = false;
        p.rightArm.rotation.z = 0;
      }
    } else if (this.tool === 'hammer' || this.tool === 'shovel') {
      p.rightArm.rotation.x = -0.42 + Math.sin(this.walkPhase) * stride * 0.3;
      p.rightArm.rotation.z = 0;
    } else {
      p.rightArm.rotation.x = Math.sin(this.walkPhase) * stride * 0.75;
      p.rightArm.rotation.z = 0;
    }
  }

  _updateDoors(dt) {
    for (const rec of this.world.doorRecords.values()) {
      const target = rec.isOpen ? 1 : 0;
      if (Math.abs(rec.openAmount - target) < 0.005) continue;
      rec.openAmount += (target - rec.openAmount) * Math.min(1, dt * 8.5);
      if (rec.pivot) {
        rec.pivot.rotation.y = rec.closedRot + (rec.openRot - rec.closedRot) * rec.openAmount;
      } else if (rec.isGarage) {
        rec.leaf.position.y = rec.opTop / 2 + rec.openAmount * (rec.opTop * 0.88);
        rec.leaf.scale.y = Math.max(0.12, 1 - rec.openAmount * 0.85);
      } else if (rec.isSliding || rec.isCloset) {
        rec.leaf.position.x = rec.opMid + rec.openAmount * (rec.opW * 0.72);
      }
    }
  }

  _updateRoofPhysics(dt) {
    for (const rs of this.roofStates) {
      const g = rs.wing.group;
      if (!g) continue;

      if (rs.state === 'sagging') {
        rs.tiltX += (rs.targetTiltX - rs.tiltX) * Math.min(1, dt * 4.5);
        rs.tiltZ += (rs.targetTiltZ - rs.tiltZ) * Math.min(1, dt * 4.5);
        g.rotation.x = rs.tiltX;
        g.rotation.z = rs.tiltZ;
        const targetY = rs.wing.origY + rs.sagY;
        g.position.y += (targetY - g.position.y) * Math.min(1, dt * 4.5);

        // Occasional falling plaster/shingle crumbs while stressed!
        rs.dustTimer += dt;
        if (rs.dustTimer > 1.35) {
          rs.dustTimer = 0;
          this._spawnDebris(
            rs.wing.cx + (Math.random() - 0.5) * rs.wing.rw * 0.5,
            g.position.y - 0.5,
            rs.wing.cz + (Math.random() - 0.5) * rs.wing.rd * 0.5,
            rs.wing.color,
            2,
            0.35,
            0.28
          );
        }
      } else if (rs.state === 'collapsing') {
        rs.vy += -28.0 * dt;
        g.position.y += rs.vy * dt;
        g.rotation.x = clamp(g.rotation.x + rs.angVx * dt, -0.44, 0.44);
        g.rotation.z = clamp(g.rotation.z + rs.angVz * dt, -0.44, 0.44);

        const groundRestY = 1.45;
        if (g.position.y <= groundRestY) {
          g.position.y = groundRestY;
          if (!rs.bounced) {
            rs.bounced = true;
            rs.vy = Math.abs(rs.vy) * 0.24;
            rs.angVx *= 0.3;
            rs.angVz *= 0.3;
            this.camShake = Math.max(this.camShake, 0.75);
            this._spawnDust(rs.wing.cx, 1.6, rs.wing.cz, 16, '#DDD5C8', 2.6);
            this._spawnDebris(rs.wing.cx, 2.0, rs.wing.cz, rs.wing.color, 20, 1.5, 0.75);
            // Crush any furniture directly underneath the fallen roof wing!
            const under = (this.world.plan?.furniture || []).filter(
              (f) => f.x >= rs.wing.minX && f.x <= rs.wing.maxX && f.z >= rs.wing.minZ && f.z <= rs.wing.maxZ
            );
            for (const f of under.slice(0, 6)) {
              this._smashFurniture(f, FURNITURE_BY_ID[f.catalogId], 0, 0);
            }
          } else {
            rs.vy = 0;
            rs.state = 'collapsed';
          }
        }
      }
    }
  }

  _updateEnvCollapses(dt) {
    for (const env of this.world.destructibleEnv) {
      const st = this.envState.get(env.id);
      if (!st) continue;
      if (st.state === 'intact' && (st.targetTiltX !== 0 || st.targetTiltZ !== 0)) {
        st.tiltX += (st.targetTiltX - st.tiltX) * Math.min(1, dt * 6);
        st.tiltZ += (st.targetTiltZ - st.tiltZ) * Math.min(1, dt * 6);
        env.mesh.rotation.x = st.tiltX;
        env.mesh.rotation.z = st.tiltZ;
      } else if (st.state === 'collapsing') {
        st.vy += -24.0 * dt;
        env.mesh.position.y += st.vy * dt;
        env.mesh.scale.y = Math.max(0.14, env.mesh.scale.y - dt * 1.15);
        env.mesh.rotation.x = clamp(env.mesh.rotation.x + st.angVx * dt, -0.32, 0.32);
        env.mesh.rotation.z = clamp(env.mesh.rotation.z + st.angVz * dt, -0.32, 0.32);
        if (env.mesh.scale.y <= 0.16) {
          env.mesh.visible = false;
          st.state = 'destroyed';
          this._spawnDust(env.cx, 1.5, env.cz, 14, '#DCD4C7', 2.4);
        }
      }
    }
  }

  _updateDebrisAndParticles(dt) {
    for (let di = this.debris.length - 1; di >= 0; di -= 1) {
      const d = this.debris[di];
      if (d.maxLife > 0) {
        d.age += dt;
        if (d.age >= d.maxLife) {
          this.fxGroup.remove(d.mesh);
          this.debris.splice(di, 1);
          continue;
        }
        if (d.age > d.maxLife * 0.7) {
          const shrink = Math.max(0.05, 1 - (d.age - d.maxLife * 0.7) / (d.maxLife * 0.3));
          d.mesh.scale.multiplyScalar(Math.pow(shrink, dt * 8));
        }
      }
      if (d.settled) continue;
      d.vy += GRAVITY * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.y += d.ry * dt;
      d.mesh.rotation.z += d.rz * dt;
      const floorY = this._getGroundYAt(d.mesh.position.x, d.mesh.position.z);
      if (d.mesh.position.y <= floorY + d.halfH) {
        d.mesh.position.y = floorY + d.halfH;
        d.vy = Math.abs(d.vy) > 2.4 ? -d.vy * 0.32 : 0;
        d.vx *= 0.65;
        d.vz *= 0.65;
        d.rx *= 0.55;
        d.ry *= 0.55;
        d.rz *= 0.55;
        if (Math.abs(d.vy) < 0.2 && Math.hypot(d.vx, d.vz) < 0.3) {
          d.settled = true;
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.fxGroup.remove(p.mesh);
        p.mat.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const frac = p.age / p.life;
      if (p.isRing) {
        const s = 0.6 + frac * (p.maxRadius || 3.2);
        p.mesh.scale.set(s, s, 1);
        p.mat.opacity = 0.72 * (1 - frac);
        continue;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const sc = 1 + frac * 1.4;
      p.mesh.scale.multiplyScalar(1 + dt * 0.9);
      p.mat.opacity = 0.55 * (1 - frac);
      if (sc > 6) p.mat.opacity *= 0.5;
    }

    // Animate lit firepits / BBQ / lamps
    for (const lit of this.litObjects.values()) {
      lit.phase += dt * 9;
      lit.group.scale.y = 0.88 + Math.sin(lit.phase) * 0.16;
    }
  }

  _updateCameraImmediate() {
    this.curCamDist = this.camDist;
    this._updateCamera(0.016);
  }

  _updateCamera(dt) {
    let sx = 0;
    let sy = 0;
    if (this.camShake > 0.01) {
      sx = (Math.random() - 0.5) * this.camShake * (this.viewMode === 'first' ? 0.55 : 1.4);
      sy = (Math.random() - 0.5) * this.camShake * (this.viewMode === 'first' ? 0.55 : 1.4);
      this.camShake = Math.max(0, this.camShake - dt * 2.4);
    }

    // Keep warm interior bounce fill-light right with player so rooms feel bright & spacious!
    if (this.fpLight) {
      this.fpLight.position.set(this.pos.x, this.pos.y + 5.8, this.pos.z);
    }

    if (this.viewMode === 'first') {
      const speed = Math.hypot(this.vel.x, this.vel.z);
      const bobAmp = speed > 0.6 && this.grounded && !this.seatedOn ? Math.min(1, speed / 13) : 0;
      const bobY = Math.sin(this.walkPhase * 2) * 0.09 * bobAmp;
      const bobX = Math.cos(this.walkPhase) * 0.045 * bobAmp;

      const baseEye = this.seatedOn ? FP_SEATED_EYE_H : FP_EYE_H;
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);
      const eyeX = this.pos.x + rightX * bobX + sx * 0.4;
      const eyeY = this.pos.y + baseEye + bobY + sy * 0.4;
      const eyeZ = this.pos.z + rightZ * bobX;

      const lookDirX = -Math.sin(this.camYaw) * Math.cos(this.camPitch);
      const lookDirY = -Math.sin(this.camPitch);
      const lookDirZ = -Math.cos(this.camYaw) * Math.cos(this.camPitch);

      this.world.camera.position.set(eyeX, eyeY, eyeZ);
      this.world.camera.lookAt(eyeX + lookDirX * 10, eyeY + lookDirY * 10, eyeZ + lookDirZ * 10);

      // Smooth aqua underwater vignette when camera eyes dip below pond groundwater surface!
      const isSub = Boolean(this.world.terrain?.hasPond) && eyeY < WATER_TABLE_Y + 0.04;
      if (isSub !== this.underwater) {
        this.underwater = isSub;
        this.cb.onUnderwaterChange?.(isSub);
      }

      // Sync First-Person held viewmodel cleanly onto the camera!
      if (this.fpRig) {
        this.fpRig.visible = true;
        this.fpRig.position.copy(this.world.camera.position);
        this.fpRig.quaternion.copy(this.world.camera.quaternion);
        this._updateFirstPersonRig(dt, bobAmp);
      }
      return;
    }

    if (this.fpRig) this.fpRig.visible = false;

    const lookX = this.pos.x;
    const lookY = this.pos.y + 4.25;
    const lookZ = this.pos.z;

    const dirX = Math.sin(this.camYaw) * Math.cos(this.camPitch);
    const dirY = Math.sin(this.camPitch);
    const dirZ = Math.cos(this.camYaw) * Math.cos(this.camPitch);

    // Smooth camera spring-arm occlusion check against BOTH intact 1F walls AND intact roof wings
    let targetDist = this.camDist;
    const rayDir = new THREE.Vector3(dirX, dirY, dirZ).normalize();
    const ray = new THREE.Raycaster(new THREE.Vector3(lookX, lookY, lookZ), rayDir, 0.8, this.camDist);
    const occluders = [];
    for (const wr of this.world.wallRecords) {
      if (wr.upperGroup?.visible) occluders.push(wr.upperGroup);
      if (wr.lowerGroup?.visible) occluders.push(wr.lowerGroup);
    }
    for (const rs of this.roofStates) {
      if (rs.state === 'intact' || rs.state === 'sagging') {
        occluders.push(rs.wing.group);
      }
    }
    if (occluders.length > 0) {
      const hits = ray.intersectObjects(occluders, true);
      if (hits.length > 0 && hits[0].distance < targetDist) {
        targetDist = Math.max(4.4, hits[0].distance - 0.9);
      }
    }

    this.curCamDist += (targetDist - this.curCamDist) * Math.min(1, dt * 14);

    const camX = lookX + dirX * this.curCamDist + sx;
    const camY = Math.max(2.2, lookY + dirY * this.curCamDist + sy);
    const camZ = lookZ + dirZ * this.curCamDist;

    this.world.camera.position.set(camX, camY, camZ);
    this.world.camera.lookAt(lookX, lookY, lookZ);
  }

  _updateFirstPersonRig(dt, bobAmp) {
    const piv = this.fpParts.pivot;
    if (!piv) return;
    if (this.fpSwapBounce > 0) this.fpSwapBounce = Math.max(0, this.fpSwapBounce - dt * 5.2);
    if (this.fpInteractKick > 0) this.fpInteractKick = Math.max(0, this.fpInteractKick - dt * 5.5);

    let ox = 0.44 + Math.cos(this.walkPhase) * 0.016 * bobAmp;
    let oy = -0.4 + Math.abs(Math.sin(this.walkPhase)) * 0.018 * bobAmp - this.fpSwapBounce * 0.14;
    let oz = -0.72 - Math.sin(this.fpInteractKick * Math.PI) * 0.08;
    let rx = 0;
    let ry = 0;
    let rz = 0;

    if (this.swing.active) {
      const frac = this.swing.t / this.swing.duration;
      if (this.swing.tool === 'shovel') {
        // Real Enshrouded-style Shovel thrust-in, scoop & toss dirt animation!
        if (frac < 0.34) {
          const u = frac / 0.34;
          rx = -0.82 * u;
          rz = 0.22 * u;
          ox -= 0.08 * u;
          oy -= 0.14 * u;
          oz -= 0.24 * u;
        } else if (frac < 0.72) {
          const u = (frac - 0.34) / 0.38;
          rx = -0.82 + u * 1.48;
          ry = -0.32 * u;
          rz = 0.22 - u * 0.72;
          ox += -0.08 + 0.16 * u;
          oy += -0.14 + 0.24 * u;
          oz += -0.24 + 0.14 * u;
        } else {
          const u = (frac - 0.72) / 0.28;
          rx = 0.66 * (1 - u);
          ry = -0.32 * (1 - u);
          rz = -0.5 * (1 - u);
          ox += 0.08 * (1 - u);
          oy += 0.1 * (1 - u);
          oz -= 0.1 * (1 - u);
        }
      } else if (frac < 0.28) {
        const u = frac / 0.28;
        rx = 0.55 * u;
        rz = -0.38 * u;
        oy += 0.08 * u;
        oz += 0.05 * u;
      } else if (frac < 0.62) {
        const u = (frac - 0.28) / 0.34;
        rx = 0.55 - u * 1.75;
        ry = u * 0.45;
        rz = -0.38 + u * 0.92;
        ox -= 0.14 * u;
        oy += 0.08 - 0.14 * u;
        oz += 0.05 - 0.2 * u;
      } else {
        const u = (frac - 0.62) / 0.38;
        rx = -1.2 * (1 - u);
        ry = 0.45 * (1 - u);
        rz = 0.54 * (1 - u);
        ox -= 0.14 * (1 - u);
        oy -= 0.06 * (1 - u);
        oz -= 0.15 * (1 - u);
      }
    }

    piv.position.set(ox, oy, oz);
    piv.rotation.set(rx, ry, rz);
  }

  _emitHud(force = false) {
    if (!this.cb.onHudUpdate && !force) return;
    const curRoom = (this.world.plan?.rooms || []).find(
      (r) => (r.floorLevel || 1) === 1 && this.pos.x >= r.x && this.pos.x <= r.x + r.w && this.pos.z >= r.z && this.pos.z <= r.z + r.h
    );
    const baseLoc = curRoom
      ? curRoom.name
      : this.pos.x < -4
        ? '3730 Martin Dr Yard'
        : this.pos.x > 46.5
          ? '3722 Martin Dr Yard'
          : this.pos.z < -51
            ? 'Casanova Dr Yards'
            : this.pos.z > 48
              ? 'Martin Dr Street'
              : this.pos.z > 25.5
                ? 'Front Porch / Yard'
                : '3726 Backyard';
    const curGround = this._getGroundYAt(this.pos.x, this.pos.z);
    const depthLabel = curGround < -0.5 ? ` (${Math.abs(curGround).toFixed(1)}' deep)` : '';
    const location = this.isSwimming
      ? `💧 Swimming in Pond${depthLabel}`
      : this.inWater
        ? `💧 Wading in Pond${depthLabel}`
        : `${baseLoc}${depthLabel}`;

    const prompt = this.seatedOn ? 'Stand Up' : (this.nearestInteract?.prompt || null);

    if (this.cb.onHudUpdate) {
      this.cb.onHudUpdate({
        tool: this.tool,
        location,
        roofIntegrity: this.roofIntegrity,
        collapsedRoofs: this.collapsedRoofs,
        totalRoofs: this.roofStates.length,
        prompt,
        destroyed: { ...this.destroyedCounts },
      });
    }
  }

  // Telemetry & deterministic script helper for automated multi-scenario playtesting!
  getTelemetry() {
    return {
      active: this.active,
      viewMode: this.viewMode,
      fov: Math.round(this.world.camera?.fov || 40),
      tool: this.tool,
      pos: { x: Number(this.pos.x.toFixed(2)), y: Number(this.pos.y.toFixed(2)), z: Number(this.pos.z.toFixed(2)) },
      facing: Number(this.facing.toFixed(2)),
      camYaw: Number(this.camYaw.toFixed(3)),
      camPitch: Number(this.camPitch.toFixed(3)),
      camDist: Number(this.curCamDist.toFixed(2)),
      isPointerLocked: this.isPointerLocked,
      manualLookCooldown: Number(this.manualLookCooldown.toFixed(2)),
      roofIntegrity: this.roofIntegrity,
      collapsedRoofs: this.collapsedRoofs,
      totalRoofs: this.roofStates.length,
      roofStates: this.roofStates.map((r) => ({ id: r.wing.id, state: r.state, integrity: Math.round(r.integrity * 100), y: Number(r.wing.group.position.y.toFixed(2)) })),
      wallsRemaining: (this.world.plan?.walls || []).filter((w) => (w.floorLevel || 1) === 1).length,
      doorsRemaining: (this.world.plan?.doors || []).length,
      furnitureRemaining: (this.world.plan?.furniture || []).length,
      exteriorRemaining: (this.world.plan?.exterior || []).length,
      destroyed: { ...this.destroyedCounts },
      interactions: this.interactionCount,
      activeDebris: this.debris.length,
      shovelMode: this.shovelMode,
      groundY: Number(this._getGroundYAt(this.pos.x, this.pos.z).toFixed(2)),
      inWater: this.inWater,
      isSwimming: this.isSwimming,
      terrain: this.world.getTerrainStats(),
      seated: Boolean(this.seatedOn),
      nearestPrompt: this.nearestInteract?.prompt || null,
    };
  }
}
