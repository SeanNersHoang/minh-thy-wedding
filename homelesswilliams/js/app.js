// HomelessWilliams — Sims 4-Inspired 3D House Addition Game Controller
// Strictly uses safe DOM creation APIs (createElement / textContent / replaceChildren).

import {
  ROOM_TYPES,
  EXTERIOR_SWATCHES,
  EXTERIOR_SWATCH_BY_ID,
  ROOF_MATERIALS,
  ROOF_MAT_BY_ID,
  ROOF_STYLES,
  INTERIOR_PAINTS,
  INTERIOR_PAINT_BY_ID,
  FLOOR_MATERIALS,
  DOOR_TYPES,
  WINDOW_TYPES,
  FURNITURE_CATEGORIES,
  FURNITURE_CATALOG,
  FURNITURE_BY_ID,
  EXTERIOR_CATALOG,
  EXTERIOR_BY_ID,
} from './catalog.js';
import {
  LOT,
  validateRoomBounds,
  computeZoningStats,
  estimateSingleRoomCost,
  estimateProjectCost,
  formatMoney,
  formatMoneyShort,
} from './zoning-costs.js';
import {
  PRESET_LIST,
  createOriginalHouse,
  clonePlan,
  addPerimeterWallsForRoom,
} from './presets.js';
import { applyAutoFillToRoom, applyAutoFillWholeHouse } from './autofill.js';
import { World3D } from './world3d.js';
import { WalkPhysicsController } from './walk-physics.js';
import { CloudSync } from './cloud-sync.js';

const STORAGE_KEY_ACTIVE = 'homelesswilliams_v2_active';
const STORAGE_KEY_SLOTS = 'homelesswilliams_v2_slots';
const STORAGE_KEY_ACCOUNT = 'homelesswilliams_v2_account'; // who this device last synced with
const STORAGE_KEY_EDITED = 'homelesswilliams_v2_edited'; // when the plan was last changed on this device

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') {
      Object.assign(node.style, v);
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === 'dataset') {
      for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = String(dv);
    } else {
      node.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child == null || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

let uidSeq = 1;
function uid(prefix) {
  uidSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidSeq}`;
}

// Validate & auto-upgrade older v1 plans (y -> z) seamlessly so Cloud Sync never breaks!
function normalizePlan(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!Array.isArray(raw.rooms) || !Array.isArray(raw.walls)) return null;
  if (!Array.isArray(raw.doors) || !Array.isArray(raw.windows) || !Array.isArray(raw.furniture)) return null;

  const p = clonePlan(raw);
  p.style = {
    exterior: 'dove_gray_orig',
    exteriorChanged: false,
    roofStyle: 'hip',
    roofMaterial: 'shingle_light',
    roofPitch: 0.3,
    roofChanged: false,
    ...(p.style || {}),
  };
  p.exterior = Array.isArray(p.exterior) ? p.exterior : [];

  for (const r of p.rooms) {
    if (r.z == null && Number.isFinite(r.y)) r.z = r.y;
    if (!r.floorLevel) r.floorLevel = 1;
    if (!r.wallPaint) r.wallPaint = 'ivory';
    if (!FLOOR_MATERIALS[r.floor]) r.floor = 'hardwood_oak';
  }
  for (const w of p.walls) {
    if (w.z1 == null && Number.isFinite(w.y1)) w.z1 = w.y1;
    if (w.z2 == null && Number.isFinite(w.y2)) w.z2 = w.y2;
    if (!w.floorLevel) w.floorLevel = 1;
  }
  for (const f of p.furniture) {
    if (f.z == null && Number.isFinite(f.y)) f.z = f.y;
    if (!f.floorLevel) f.floorLevel = 1;
  }
  return p;
}

class HomelessWilliamsGame {
  constructor() {
    this.plan = this._loadInitialPlan();
    this.undoStack = [];
    this.redoStack = [];
    this.pendingUndoSnapshot = null;

    this.activeTab = 'rooms';
    this.paintSubTab = 'exterior'; // 'exterior' | 'interior' | 'floor'
    this.furnCat = 'all';
    this.presetFilter = 'all'; // 'all' | 'east_beds' | 'moved_kitchen' | 'backyard' | 'classics'
    this.tool = { mode: 'select', subType: null, rot: 0 };
    this.selection = null;
    this.activeFloor = 1;
    this.wallMode = 'cutaway';
    this.showRoof = true;
    this.cameraView = '3d';
    this.lightingMode = 'day';
    this.roomAutoFillCount = new Map();
    this.walkMode = false;
    this.preWalkSnapshot = null;

    this.cloudStatus = 'signed_out';
    this.cloudUser = null;
    this.cloudError = '';
    this.cloudSnapshots = [];
    this.activeModal = null;
    this.toastTimer = null;

    this._cacheDom();
    this._initWorld();
    this._initCloud();
    this._bindUI();
    this._renderDock();
    // On mobile (Option B), start with the bottom thumb rail collapsed for ~86% pure 3D canvas!
    if (window.innerWidth <= 880) {
      this.dom.buildDock.classList.add('collapsed');
      this.dom.btnDockCollapse.textContent = '⌃';
    }
    this._syncAll(true);
    this._syncFloatingBarOffsets();

    this.started = true;

    // Safe read-only & playtest helper hook
    window.__hw = {
      getStats: () => computeZoningStats(this.plan, ROOM_TYPES),
      getCosts: () => estimateProjectCost(this.plan, { DOOR_TYPES, WINDOW_TYPES, FURNITURE_BY_ID, EXTERIOR_BY_ID }),
      loadPreset: (id) => this.loadPreset(id),
      setFloor: (f) => this.setActiveFloor(f),
      setWallMode: (m) => this.setWallMode(m),
      setCameraView: (v) => this.setCameraView(v),
      setCameraAngle: (a) => this.world.setCameraAngle(a),
      project3D: (x, y, z) => this.world.project3D(x, y, z),
      getPlan: () => clonePlan(this.plan),
      walk: {
        enter: () => this.enterWalkMode(),
        exit: (restore = false) => this.exitWalkMode(restore),
        restore: () => this.restoreWalkHouse(),
        setTool: (t) => this.walkCtrl?.setTool(t),
        setShovelMode: (m) => this.walkCtrl?.setShovelMode(m),
        digAt: (x, z, r = 3.8, d = -2.2, mode = 'dig') => this.world.sculptTerrain(x, z, r, d, mode),
        getTerrainStats: () => this.world.getTerrainStats(),
        useTool: (m) => this.walkCtrl?.useTool(m || null),
        interact: () => this.walkCtrl?.interact(),
        jump: () => this.walkCtrl?.jump(),
        setJoystick: (x, y) => this.walkCtrl?.setJoystick(x, y),
        setViewMode: (m) => this.walkCtrl?.setViewMode(m),
        toggleViewMode: () => this.walkCtrl?.toggleViewMode(),
        simulateMouseLook: (dx, dy) => this.walkCtrl?.applyMouseLook(dx, dy),
        setCamera: (yaw, pitch, dist) => {
          if (!this.walkCtrl) return;
          if (Number.isFinite(yaw)) this.walkCtrl.camYaw = yaw;
          if (Number.isFinite(pitch)) this.walkCtrl.camPitch = pitch;
          if (Number.isFinite(dist)) this.walkCtrl.camDist = dist;
        },
        teleport: (x, z, facing) => {
          if (!this.walkCtrl) return;
          this.walkCtrl.seatedOn = null;
          const gy = this.walkCtrl._getGroundYAt(x, z);
          this.walkCtrl.pos.set(x, gy, z);
          if (Number.isFinite(facing)) this.walkCtrl.facing = facing;
        },
        getTelemetry: () => this.walkCtrl?.getTelemetry() || null,
        listEnv: () => this.world.destructibleEnv.map((d) => ({
          id: d.id,
          kind: d.kind,
          label: d.label,
          cx: Number(d.cx.toFixed(1)),
          cz: Number(d.cz.toFixed(1)),
          visible: d.mesh.visible,
          hp: this.walkCtrl?.envState.get(d.id)?.hp ?? d.maxHp,
          state: this.walkCtrl?.envState.get(d.id)?.state || 'intact',
        })),
      },
    };
  }

  _loadInitialPlan() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ACTIVE);
      if (raw) {
        const norm = normalizePlan(JSON.parse(raw));
        if (norm) return norm;
      }
    } catch {
      // Ignore corrupt cache
    }
    return createOriginalHouse();
  }

  _persist(pushToCloud = true) {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE, JSON.stringify(this.plan));
      if (pushToCloud && this.started && localStorage.getItem(STORAGE_KEY_ACCOUNT)) {
        localStorage.setItem(STORAGE_KEY_EDITED, String(Date.now()));
      }
    } catch {
      // Non-fatal
    }
    if (pushToCloud && this.cloud && this.cloudUser) {
      const st = computeZoningStats(this.plan, ROOM_TYPES);
      const summary = `${st.beds} Bed · ${st.baths} Bath · ${st.livingSqFt.toLocaleString()} sf`;
      this.cloud.scheduleActiveSave(this.plan, summary);
    }
  }

  _loadLocalSlots() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SLOTS);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((s) => s && typeof s.name === 'string' && normalizePlan(s.plan)) : [];
    } catch {
      return [];
    }
  }

  _saveLocalSlots(slots) {
    try {
      localStorage.setItem(STORAGE_KEY_SLOTS, JSON.stringify(slots));
    } catch {
      this.notify('Browser storage full — sign in to save to Cloud.');
    }
  }

  _cacheDom() {
    this.dom = {
      stage: document.getElementById('world-stage'),
      planTitle: document.getElementById('plan-title'),
      planSub: document.getElementById('plan-sub'),
      btnPlans: document.getElementById('btn-plans'),
      btnCloud: document.getElementById('btn-cloud'),
      cloudLabel: document.getElementById('cloud-label'),
      btnSelect: document.getElementById('btn-tool-select'),
      btnSledge: document.getElementById('btn-tool-sledge'),
      btnUndo: document.getElementById('btn-undo'),
      btnRedo: document.getElementById('btn-redo'),
      btnFloor: document.getElementById('btn-floor'),
      btnWalls: document.getElementById('btn-walls'),
      btnRoof: document.getElementById('btn-roof'),
      btnCamView: document.getElementById('btn-cam-view'),
      btnLight: document.getElementById('btn-light'),
      btnWalkMode: document.getElementById('btn-walk-mode'),
      btnMWalk: document.getElementById('btn-m-walk'),
      appShell: document.getElementById('app'),
      walkHud: document.getElementById('walk-hud'),
      btnWalkExit: document.getElementById('btn-walk-exit'),
      btnWalkRestore: document.getElementById('btn-walk-restore'),
      btnWalkView: document.getElementById('btn-walk-view'),
      walkLocation: document.getElementById('walk-location'),
      walkWrecked: document.getElementById('walk-wrecked'),
      walkWreckedVal: document.getElementById('walk-wrecked-val'),
      walkIntegrity: document.getElementById('walk-integrity'),
      walkIntegrityVal: document.getElementById('walk-integrity-val'),
      walkCrosshair: document.getElementById('walk-crosshair'),
      walkLockHint: document.getElementById('walk-lock-hint'),
      walkWaterTint: document.getElementById('walk-water-tint'),
      walkShovelModes: document.getElementById('walk-shovel-modes'),
      walkShovelBtns: Array.from(document.querySelectorAll('.ws-mode-btn')),
      walkHints: document.querySelector('.walk-hints'),
      walkPrompt: document.getElementById('walk-prompt'),
      walkToolBtns: Array.from(document.querySelectorAll('.walk-tool-btn')),
      walkJoystick: document.getElementById('walk-joystick'),
      walkJoyKnob: document.getElementById('walk-joy-knob'),
      btnWalkJump: document.getElementById('btn-walk-jump'),
      btnWalkInteract: document.getElementById('btn-walk-interact'),
      btnWalkUse: document.getElementById('btn-walk-use'),
      btnBudget: document.getElementById('btn-budget'),
      hudCost: document.getElementById('hud-cost'),
      btnZoning: document.getElementById('btn-zoning'),
      hudSqft: document.getElementById('hud-sqft'),
      hudFar: document.getElementById('hud-far'),
      btnZoomIn: document.getElementById('btn-zoom-in'),
      btnZoomOut: document.getElementById('btn-zoom-out'),
      camBtns: Array.from(document.querySelectorAll('.cam-btn[data-cam]')),
      contextBar: document.getElementById('context-bar'),
      activeToolBar: document.getElementById('active-tool-bar'),
      activeToolText: document.getElementById('active-tool-text'),
      btnRotateTool: document.getElementById('btn-rotate-tool'),
      btnCancelTool: document.getElementById('btn-cancel-tool'),
      buildDock: document.getElementById('build-dock'),
      dockTabs: Array.from(document.querySelectorAll('.dock-tab')),
      btnDockCollapse: document.getElementById('btn-dock-collapse'),
      dockSubbar: document.getElementById('dock-subbar'),
      dockStrip: document.getElementById('dock-strip'),
      liveTooltip: document.getElementById('live-tooltip'),
      floatLayer: document.getElementById('float-layer'),
      toast: document.getElementById('toast'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalBody: document.getElementById('modal-body'),
      btnModalClose: document.getElementById('btn-modal-close'),
      // Mobile Option B controls
      btnMMenu: document.getElementById('btn-m-menu'),
      btnMStats: document.getElementById('btn-m-stats'),
      mCost: document.getElementById('m-cost'),
      mSqft: document.getElementById('m-sqft'),
      btnMUndo: document.getElementById('btn-m-undo'),
      btnMView: document.getElementById('btn-m-view'),
      btnMFloor: document.getElementById('btn-m-floor'),
      btnMSledge: document.getElementById('btn-m-sledge'),
    };
  }

  _initWorld() {
    this.world = new World3D(this.dom.stage, {
      onSelect: (sel) => this.setSelection(sel),
      onAddRoom: (x, z, w, h, roomType, cx, cy) => this.addRoom(x, z, w, h, roomType, cx, cy),
      onAddWall: (x1, z1, x2, z2, kind, cx, cy) => this.addWall(x1, z1, x2, z2, kind, cx, cy),
      onPlaceDoor: (wallId, offset, doorType, cx, cy) => this.placeDoor(wallId, offset, doorType, cx, cy),
      onPlaceWindow: (wallId, offset, winType, cx, cy) => this.placeWindow(wallId, offset, winType, cx, cy),
      onPlaceFurniture: (catId, x, z, rot, cx, cy) => this.placeFurniture(catId, x, z, rot, cx, cy),
      onPlaceExterior: (catId, x, z, rot, cx, cy) => this.placeExterior(catId, x, z, rot, cx, cy),
      onApplySwatch: (mode, subType, target, cx, cy) => this.applySwatch(mode, subType, target, cx, cy),
      onSledgeDelete: (target, cx, cy) => this.deleteTarget(target, cx, cy),
      onBeforeMutate: () => {
        this.pendingUndoSnapshot = clonePlan(this.plan);
      },
      onCancelMutate: () => {
        this.pendingUndoSnapshot = null;
      },
      onPlanMutated: () => {
        if (this.pendingUndoSnapshot) {
          this._pushHistory(this.pendingUndoSnapshot);
          this.pendingUndoSnapshot = null;
        } else {
          this._pushHistory();
        }
        this._syncAll(false);
      },
      onLiveTooltip: (info) => this._renderLiveTooltip(info),
      onNotify: (msg) => this.notify(msg),
    });
    this.walkCtrl = new WalkPhysicsController(this.world, {
      onToast: (msg) => this.notify(msg),
      onToolChange: (tool) => this._syncWalkToolUI(tool),
      onShovelModeChange: (mode) => this._syncShovelModeUI(mode),
      onViewModeChange: (mode) => this._syncWalkViewUI(mode),
      onUnderwaterChange: (sub) => {
        if (this.dom.walkWaterTint) this.dom.walkWaterTint.hidden = !sub;
      },
      onHudUpdate: (info) => this._renderWalkHud(info),
      onPointerLockChange: (locked) => this._syncWalkPointerLockUI(locked),
    });
    this.world.walkController = this.walkCtrl;
  }

  _initCloud() {
    this.cloud = new CloudSync({
      validatePlan: (p) => Boolean(normalizePlan(p)),
      onStatusChange: (status, user, err) => {
        this.cloudStatus = status;
        this.cloudUser = user;
        this.cloudError = err || '';
        this._rememberAccount(status, user);
        this._updateCloudButton();
        if (this.activeModal === 'plans') this._renderPlansModal();
      },
      onCloudSnapshotsChanged: (snaps) => {
        this.cloudSnapshots = snaps;
        if (this.activeModal === 'plans') this._renderPlansModal();
      },
      onRemoteActivePlan: (remotePlan, showToast, remoteUpdatedAt) => {
        const norm = normalizePlan(remotePlan);
        if (!norm) return;
        // Changed here while offline, after the cloud copy was saved: keep it and send it up.
        if (!showToast && this._lastEditedAt() > remoteUpdatedAt) {
          this._saveActiveToCloud();
          return;
        }
        this.plan = norm;
        this.selection = null;
        this._persist(false);
        this._syncAll(!showToast);
        if (showToast) this.notify('Synced latest layout from another device');
      },
      onInitialCloudSeedNeeded: () => this._saveActiveToCloud(),
      onNotify: (msg) => this.notify(msg),
    });
  }

  async _saveActiveToCloud() {
    const st = computeZoningStats(this.plan, ROOM_TYPES);
    const summary = `${st.beds} Bed · ${st.baths} Bath · ${st.livingSqFt.toLocaleString()} sf`;
    await this.cloud.savePlanDoc('active', this.plan, this.plan.meta?.name || 'My Plan', summary, true);
  }

  _rememberAccount(status, user) {
    try {
      const known = localStorage.getItem(STORAGE_KEY_ACCOUNT);
      if (user && user.uid !== known) {
        localStorage.setItem(STORAGE_KEY_ACCOUNT, user.uid);
        localStorage.removeItem(STORAGE_KEY_EDITED);
      } else if (!user && status === 'signed_out') {
        localStorage.removeItem(STORAGE_KEY_ACCOUNT);
        localStorage.removeItem(STORAGE_KEY_EDITED);
      }
    } catch {
      // Storage blocked: the cloud copy wins, as before.
    }
  }

  _lastEditedAt() {
    try {
      return Number(localStorage.getItem(STORAGE_KEY_EDITED)) || 0;
    } catch {
      return 0;
    }
  }

  _bindUI() {
    this.dom.btnPlans.addEventListener('click', () => this.openModal('plans'));
    this.dom.btnBudget.addEventListener('click', () => this.openModal('budget'));
    this.dom.btnZoning.addEventListener('click', () => this.openModal('zoning'));
    this.dom.btnCloud.addEventListener('click', () => {
      if (!this.cloudUser) this.cloud.signInWithGoogle();
      else this.openModal('plans');
    });

    this.dom.btnSelect.addEventListener('click', () => this.setTool({ mode: 'select', subType: null }));
    this.dom.btnSledge.addEventListener('click', () =>
      this.setTool(this.tool.mode === 'sledge' ? { mode: 'select', subType: null } : { mode: 'sledge', subType: null })
    );
    this.dom.btnUndo.addEventListener('click', () => this.undo());
    this.dom.btnRedo.addEventListener('click', () => this.redo());

    this.dom.btnFloor.addEventListener('click', () => this.setActiveFloor(this.activeFloor === 1 ? 2 : 1));
    this.dom.btnWalls.addEventListener('click', () => {
      const next = this.wallMode === 'cutaway' ? 'full' : this.wallMode === 'full' ? 'down' : 'cutaway';
      this.setWallMode(next);
    });
    this.dom.btnRoof.addEventListener('click', () => {
      const visibleNow = this.showRoof && this.wallMode === 'full';
      if (!visibleNow) {
        this.showRoof = true;
        this.world.setShowRoof(true);
        if (this.wallMode !== 'full') {
          this.setWallMode('full');
        }
      } else {
        this.showRoof = false;
        this.world.setShowRoof(false);
      }
      this.dom.btnRoof.classList.toggle('active', this.showRoof && this.wallMode === 'full');
    });
    this.dom.btnCamView.addEventListener('click', () => this.setCameraView(this.cameraView === '3d' ? 'top' : '3d'));
    this.dom.btnLight.addEventListener('click', () => {
      this.lightingMode = this.lightingMode === 'day' ? 'golden' : 'day';
      this.world.setLightingMode(this.lightingMode);
      this.dom.btnLight.textContent = this.lightingMode === 'day' ? '☀' : '🌇';
    });

    // Third-Person Walk & Wreck Mode bindings
    if (this.dom.btnWalkMode) this.dom.btnWalkMode.addEventListener('click', () => this.enterWalkMode(true));
    if (this.dom.btnMWalk) this.dom.btnMWalk.addEventListener('click', () => this.enterWalkMode(false));
    if (this.dom.btnWalkExit) this.dom.btnWalkExit.addEventListener('click', () => this.exitWalkMode(false));
    if (this.dom.btnWalkRestore) this.dom.btnWalkRestore.addEventListener('click', () => this.restoreWalkHouse());
    if (this.dom.btnWalkView) this.dom.btnWalkView.addEventListener('click', () => this.walkCtrl?.toggleViewMode());
    if (this.dom.walkLockHint) this.dom.walkLockHint.addEventListener('click', () => this.walkCtrl?.requestPointerLock());
    if (this.dom.walkPrompt) this.dom.walkPrompt.addEventListener('click', () => this.walkCtrl?.interact());
    for (const btn of this.dom.walkToolBtns || []) {
      btn.addEventListener('click', () => this.walkCtrl?.setTool(btn.dataset.walkTool));
    }
    for (const btn of this.dom.walkShovelBtns || []) {
      btn.addEventListener('click', () => this.walkCtrl?.setShovelMode(btn.dataset.shovelMode));
    }
    if (this.dom.btnWalkJump) this.dom.btnWalkJump.addEventListener('click', () => this.walkCtrl?.jump());
    if (this.dom.btnWalkInteract) this.dom.btnWalkInteract.addEventListener('click', () => this.walkCtrl?.interact());
    if (this.dom.btnWalkUse) this.dom.btnWalkUse.addEventListener('click', () => this.walkCtrl?.useTool());
    this._bindWalkJoystick();

    this.dom.btnZoomIn.addEventListener('click', () => this.world.zoomBy(1.22));
    this.dom.btnZoomOut.addEventListener('click', () => this.world.zoomBy(1 / 1.22));
    for (const cb of this.dom.camBtns) {
      cb.addEventListener('click', () => {
        this.cameraView = '3d';
        this.dom.btnCamView.classList.remove('active');
        this.dom.btnCamView.textContent = 'Top';
        this.world.setCameraAngle(cb.dataset.cam);
      });
    }

      this.dom.dockTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const isMobile = window.innerWidth <= 880;
          const sameTab = this.activeTab === tab.dataset.tab;
          const isCollapsed = this.dom.buildDock.classList.contains('collapsed');
          this.activeTab = tab.dataset.tab;
          if (isMobile && sameTab && !isCollapsed) {
            this.dom.buildDock.classList.add('collapsed');
            this.dom.btnDockCollapse.textContent = '⌃';
          } else {
            this.dom.buildDock.classList.remove('collapsed');
            this.dom.btnDockCollapse.textContent = '⌄';
          }
          this._renderDock();
          this._syncFloatingBarOffsets();
        });
      });

    // Mobile Option B bar listeners
    if (this.dom.btnMMenu) {
      this.dom.btnMMenu.addEventListener('click', () => this.openModal('plans'));
      this.dom.btnMStats.addEventListener('click', () => this.openModal('budget'));
      this.dom.btnMUndo.addEventListener('click', () => this.undo());
      this.dom.btnMFloor.addEventListener('click', () => this.setActiveFloor(this.activeFloor === 1 ? 2 : 1));
      this.dom.btnMSledge.addEventListener('click', () =>
        this.setTool(this.tool.mode === 'sledge' ? { mode: 'select', subType: null } : { mode: 'sledge', subType: null })
      );
      this.dom.btnMView.addEventListener('click', () => {
        // One-tap cycle on mobile: Cutaway -> Full + Roof -> Top-Down -> Cutaway
        if (this.cameraView === 'top') {
          this.setCameraView('3d');
          this.setWallMode('cutaway');
        } else if (this.wallMode !== 'full' || !this.showRoof) {
          this.showRoof = true;
          this.world.setShowRoof(true);
          this.setWallMode('full');
        } else {
          this.setWallMode('cutaway');
          this.setCameraView('top');
        }
        this._syncMobileControls();
      });
    }
    this.dom.btnDockCollapse.addEventListener('click', () => {
      const collapsed = this.dom.buildDock.classList.toggle('collapsed');
      this.dom.btnDockCollapse.textContent = collapsed ? '⌃' : '⌄';
      this._syncFloatingBarOffsets();
    });

    this.dom.btnCancelTool.addEventListener('click', () => this.setTool({ mode: 'select', subType: null }));
    this.dom.btnRotateTool.addEventListener('click', () => {
      this.tool.rot = ((this.tool.rot || 0) + 90) % 360;
      this.world.setTool(this.tool);
      this.notify(`Rotation: ${this.tool.rot}°`);
    });

    this.dom.btnModalClose.addEventListener('click', () => this.closeModal());
    this.dom.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.dom.modalBackdrop) this.closeModal();
    });

    window.addEventListener('resize', () => {
      this.world.resize();
      this._syncFloatingBarOffsets();
      if (this.walkMode) this._syncWalkPointerLockUI(this.walkCtrl?.isPointerLocked || false);
    });
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === 'z') {
        e.preventDefault();
        if (e.shiftKey) this.redo();
        else this.undo();
      } else if ((e.metaKey || e.ctrlKey) && k === 'y') {
        e.preventDefault();
        this.redo();
      } else if (e.key === 'Escape') {
        if (this.walkMode) {
          if (this.walkCtrl?.isPointerLocked) {
            this.walkCtrl.exitPointerLock();
            return;
          }
          if (performance.now() - (this.walkCtrl?.lastPointerUnlockAt || 0) < 350) {
            return;
          }
          this.exitWalkMode(false);
          return;
        }
        this.setTool({ mode: 'select', subType: null });
        this.setSelection(null);
        this.closeModal();
      } else if (this.walkMode) {
        return;
      } else if (k === 'k') {
        this.setTool({ mode: 'sledge', subType: null });
      } else if (k === 'r') {
        if (this.tool.mode === 'furniture' || this.tool.mode === 'exterior') {
          this.tool.rot = ((this.tool.rot || 0) + 90) % 360;
          this.world.setTool(this.tool);
        } else if (this.selection?.kind === 'furniture' || this.selection?.kind === 'exterior') {
          this.rotateSelection(90);
        } else if (this.selection?.kind === 'door') {
          this.flipDoor(this.selection.id, 'cycle');
        }
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && this.selection) {
        e.preventDefault();
        this.deleteTarget(this.selection);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // History, Sync & Popups
  // ---------------------------------------------------------------------------
  _pushHistory(snapshot = null) {
    this.undoStack.push(snapshot || clonePlan(this.plan));
    if (this.undoStack.length > 40) this.undoStack.shift();
    this.redoStack = [];
    this._updateUndoButtons();
  }

  undo() {
    if (this.undoStack.length === 0) return;
    this.redoStack.push(clonePlan(this.plan));
    this.plan = this.undoStack.pop();
    this.selection = null;
    this._syncAll(false);
    this.notify('Undid last action');
  }

  redo() {
    if (this.redoStack.length === 0) return;
    this.undoStack.push(clonePlan(this.plan));
    this.plan = this.redoStack.pop();
    this.selection = null;
    this._syncAll(false);
    this.notify('Redid action');
  }

  _updateUndoButtons() {
    this.dom.btnUndo.disabled = this.undoStack.length === 0;
    this.dom.btnRedo.disabled = this.redoStack.length === 0;
    if (this.dom.btnMUndo) this.dom.btnMUndo.disabled = this.undoStack.length === 0;
  }

  _syncAll(recenter = false) {
    this._persist(true);
    this._updateUndoButtons();
    this._updateTopHud();
    this.world.setPlan(this.plan, recenter);
    this.world.setSelection(this.selection);
    this._renderContextBar();
    if (this.activeModal === 'budget') this._renderBudgetModal();
    if (this.activeModal === 'zoning') this._renderZoningModal();
  }

  _updateTopHud() {
    const st = computeZoningStats(this.plan, ROOM_TYPES);
    const costs = estimateProjectCost(this.plan, { DOOR_TYPES, WINDOW_TYPES, FURNITURE_BY_ID, EXTERIOR_BY_ID });

    this.dom.planTitle.textContent = this.plan.meta?.name || '3726 Martin Dr';
    this.dom.planSub.textContent =
      this.plan.meta?.mode === 'empty_lot' ? 'Empty Lot Build · 5,000 sf' : 'San Mateo · 5,000 sf lot';

    this.dom.hudCost.textContent = formatMoney(costs.grandTotal);
    this.dom.hudSqft.textContent = `${st.livingSqFt.toLocaleString()} sf · ${st.beds}B/${st.baths}BA`;
    this.dom.hudFar.textContent = `FAR ${st.far.toFixed(2)}/0.50`;

    this.dom.btnZoning.classList.remove('warn', 'error');
    if (!st.compliant) this.dom.btnZoning.classList.add('error');
    else if (st.triggersSFDDR || st.far >= 0.44) this.dom.btnZoning.classList.add('warn');
    this.dom.btnRoof.classList.toggle('active', this.showRoof && this.wallMode === 'full');

    // Sync ultra-clean Mobile Option B top chip (Cost + SqFt only, no FAR!)
    if (this.dom.mCost && this.dom.mSqft) {
      this.dom.mCost.textContent = formatMoney(costs.grandTotal);
      this.dom.mSqft.textContent = `${st.livingSqFt.toLocaleString()} sf`;
    }
    this._syncMobileControls();
  }

  _syncMobileControls() {
    if (!this.dom.btnMView) return;
    const isRoof = this.showRoof && this.wallMode === 'full' && this.cameraView !== 'top';
    this.dom.btnMView.textContent = this.cameraView === 'top' ? 'Top' : isRoof ? 'Roof' : 'Cut';
    this.dom.btnMView.classList.toggle('active', isRoof || this.cameraView === 'top');
    this.dom.btnMFloor.textContent = `${this.activeFloor}F`;
    this.dom.btnMFloor.classList.toggle('active', this.activeFloor === 2);
    this.dom.btnMSledge.classList.toggle('danger-active', this.tool.mode === 'sledge');
  }

  // ---------------------------------------------------------------------------
  // Third-Person Walk, Interact & Demolition Mode Lifecycle
  // ---------------------------------------------------------------------------
  _isTouchDevice() {
    return window.innerWidth <= 880 || window.matchMedia('(pointer: coarse)').matches;
  }

  _syncWalkPointerLockUI(locked) {
    const isDesktopWalk = this.walkMode && !this._isTouchDevice();
    if (this.dom.walkCrosshair) this.dom.walkCrosshair.hidden = !(isDesktopWalk && locked);
    if (this.dom.walkLockHint) this.dom.walkLockHint.hidden = !(isDesktopWalk && !locked);
  }

  enterWalkMode(autoLock = false) {
    if (this.walkMode) return;
    this.walkMode = true;
    this.preWalkSnapshot = {
      plan: clonePlan(this.plan),
      wallMode: this.wallMode,
      showRoof: this.showRoof,
      cameraView: this.cameraView,
      activeFloor: this.activeFloor,
    };
    this.setSelection(null);
    this.setTool({ mode: 'select', subType: null });
    this.closeModal();

    // Full 3D house + visible roofs so walls, doors & roof collapse physics shine!
    this.activeFloor = 1;
    this.cameraView = '3d';
    this.wallMode = 'full';
    this.showRoof = true;
    this.world.activeFloor = 1;
    this.world.cameraView = '3d';
    this.world.wallMode = 'full';
    this.world.showRoof = true;
    this.world.rebuild(false);

    this.dom.appShell.classList.add('walk-mode');
    this.dom.walkHud.hidden = false;
    this.walkCtrl.enter();
    this._syncWalkToolUI(this.walkCtrl.tool);
    this._syncShovelModeUI(this.walkCtrl.shovelMode);
    this._syncWalkViewUI(this.walkCtrl.viewMode);
    if (autoLock && !this._isTouchDevice()) {
      this.walkCtrl.requestPointerLock();
    }
    this._syncWalkPointerLockUI(this.walkCtrl.isPointerLocked);
    this.notify(
      this._isTouchDevice()
        ? '1st-Person Walk! Left thumb move · Swipe right side to look'
        : '1st-Person Walk! Move mouse to look · WASD move · L-Click swing · V 1P/3P'
    );
  }

  exitWalkMode(restoreOriginal = false) {
    if (!this.walkMode) return;
    this.walkCtrl.exit();
    this.walkMode = false;
    this._syncWalkPointerLockUI(false);
    this.dom.appShell.classList.remove('walk-mode');
    this.dom.walkHud.hidden = true;
    this.world.restoreEnvironment();

    const snap = this.preWalkSnapshot;
    if (restoreOriginal && snap?.plan) {
      this.plan = clonePlan(snap.plan);
    } else if (snap?.plan) {
      this._pushHistory(snap.plan);
    }
    this.preWalkSnapshot = null;

    this.wallMode = snap?.wallMode || 'cutaway';
    this.showRoof = snap?.showRoof ?? true;
    this.cameraView = snap?.cameraView || '3d';
    this.activeFloor = snap?.activeFloor || 1;
    this.world.wallMode = this.wallMode;
    this.world.showRoof = this.showRoof;
    this.world.cameraView = this.cameraView;
    this.world.activeFloor = this.activeFloor;
    this.dom.btnWalls.textContent = this.wallMode === 'full' ? 'Full' : this.wallMode === 'down' ? 'Low' : 'Cut';
    this.dom.btnFloor.textContent = `${this.activeFloor}F`;
    this.dom.btnCamView.textContent = this.cameraView === 'top' ? '3D' : 'Top';

    this._syncAll(true);
    this._syncFloatingBarOffsets();
  }

  restoreWalkHouse() {
    if (!this.walkMode || !this.preWalkSnapshot?.plan) return;
    this.plan = clonePlan(this.preWalkSnapshot.plan);
    this.world.restoreEnvironment();
    this.world.setPlan(this.plan, false);
    this.walkCtrl.resetStructuralTrackers();
    this.notify('House, roof, fences & neighborhood restored!');
  }

  _syncWalkToolUI(tool) {
    for (const btn of this.dom.walkToolBtns || []) {
      btn.classList.toggle('active', btn.dataset.walkTool === tool);
    }
    if (this.dom.walkShovelModes) {
      this.dom.walkShovelModes.hidden = tool !== 'shovel';
    }
    if (this.dom.walkHints) {
      this.dom.walkHints.textContent =
        tool === 'shovel'
          ? 'L-Click Dig Down · R-Click Raise Earth · R Switch Mode · Dig >3.4ft for Pond · Space Swim/Jump'
          : 'Mouse Look · WASD Move · L-Click Swing · R-Click/E Interact · Space Jump · V 1P/3P · Esc Release';
    }
    if (this.dom.btnWalkUse) {
      if (tool === 'shovel') {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'wt-svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('aria-hidden', 'true');
        const p1 = document.createElementNS(ns, 'path');
        p1.setAttribute('d', 'M16.5 3.5l4 4-2 2-1.2-1.2-7.8 7.8-1.4-1.4 7.8-7.8-1.2-1.2 1.8-2.2z');
        p1.setAttribute('fill', '#E7C49A');
        const p2 = document.createElementNS(ns, 'path');
        p2.setAttribute('d', 'M9.6 12.8l1.6 1.6-4.4 5.2c-1.1 1.2-2.7 1.6-3.8 1.4-.2-1.1.2-2.7 1.4-3.8l5.2-4.4z');
        p2.setAttribute('fill', '#F1F5F9');
        p2.setAttribute('stroke', '#1E293B');
        p2.setAttribute('stroke-width', '1.2');
        svg.append(p1, p2);
        this.dom.btnWalkUse.replaceChildren(svg);
      } else {
        this.dom.btnWalkUse.textContent = tool === 'hand' ? '✋' : '🔨';
      }
    }
  }

  _syncShovelModeUI(mode) {
    for (const btn of this.dom.walkShovelBtns || []) {
      btn.classList.toggle('active', btn.dataset.shovelMode === mode);
    }
  }

  _syncWalkViewUI(mode) {
    if (!this.dom.btnWalkView) return;
    const isFirst = mode === 'first';
    this.dom.btnWalkView.textContent = isFirst ? '👁 1P' : '👁 3P';
    this.dom.btnWalkView.title = isFirst ? '1st-Person View (press V for 3rd-Person)' : '3rd-Person View (press V for 1st-Person)';
  }

  _renderWalkHud(info) {
    if (!this.walkMode) return;
    if (this.dom.walkLocation) this.dom.walkLocation.textContent = info.location;
    if (this.dom.walkWrecked && this.dom.walkWreckedVal) {
      const totalWrecked = Object.values(info.destroyed || {}).reduce((a, b) => a + b, 0);
      this.dom.walkWrecked.hidden = totalWrecked === 0;
      this.dom.walkWreckedVal.textContent = String(totalWrecked);
    }
    if (this.dom.walkIntegrityVal && this.dom.walkIntegrity) {
      const pct = info.roofIntegrity;
      this.dom.walkIntegrityVal.textContent = info.collapsedRoofs > 0 && pct <= 5 ? 'COLLAPSED!' : `${pct}%`;
      this.dom.walkIntegrity.classList.remove('ok', 'warn', 'danger');
      if (pct <= 48 || info.collapsedRoofs > 0) this.dom.walkIntegrity.classList.add('danger');
      else if (pct <= 76) this.dom.walkIntegrity.classList.add('warn');
      else this.dom.walkIntegrity.classList.add('ok');
    }
    if (this.dom.walkPrompt) {
      if (info.prompt) {
        this.dom.walkPrompt.textContent = `[E] ${info.prompt}`;
        this.dom.walkPrompt.hidden = false;
      } else {
        this.dom.walkPrompt.hidden = true;
      }
    }
  }

  _bindWalkJoystick() {
    const pad = this.dom.walkJoystick;
    const knob = this.dom.walkJoyKnob;
    if (!pad || !knob) return;
    let activeId = null;
    const maxR = 32;
    const updateJoy = (clientX, clientY) => {
      const rect = pad.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(maxR, dist);
      const ang = Math.atan2(dy, dx);
      const kx = Math.cos(ang) * clamped;
      const ky = Math.sin(ang) * clamped;
      knob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
      this.walkCtrl?.setJoystick(kx / maxR, ky / maxR);
    };
    const resetJoy = () => {
      activeId = null;
      knob.style.transform = 'translate(0px, 0px)';
      this.walkCtrl?.setJoystick(0, 0);
    };
    pad.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      activeId = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeId) return;
      e.stopPropagation();
      updateJoy(e.clientX, e.clientY);
    });
    pad.addEventListener('pointerup', (e) => {
      if (e.pointerId === activeId) resetJoy();
    });
    pad.addEventListener('pointercancel', resetJoy);
  }

  _updateCloudButton() {
    const btn = this.dom.btnCloud;
    const lbl = this.dom.cloudLabel;
    btn.classList.remove('synced', 'syncing', 'error');
    if (this.dom.btnMMenu) this.dom.btnMMenu.classList.remove('synced', 'syncing', 'error');
    if (this.cloudStatus === 'synced') {
      btn.classList.add('synced');
      if (this.dom.btnMMenu) this.dom.btnMMenu.classList.add('synced');
      lbl.textContent = 'Synced';
    } else if (this.cloudStatus === 'syncing') {
      btn.classList.add('syncing');
      if (this.dom.btnMMenu) this.dom.btnMMenu.classList.add('syncing');
      lbl.textContent = 'Syncing…';
    } else if (this.cloudStatus === 'error') {
      btn.classList.add('error');
      if (this.dom.btnMMenu) this.dom.btnMMenu.classList.add('error');
      lbl.textContent = this.cloudUser ? 'Offline' : 'Sync';
    } else {
      lbl.textContent = 'Sign In';
    }
  }

  _spawnCashPop(amount, clientX, clientY, isRefund = false) {
    if (!amount || amount === 0) return;
    const x = clientX || window.innerWidth / 2;
    const y = clientY || window.innerHeight / 2;
    const pop = el('div', {
      className: `cash-pop${isRefund ? ' refund' : ''}`,
      text: `${isRefund ? '+' : '-'}${formatMoney(Math.abs(amount))}`,
      style: { left: `${x}px`, top: `${y}px` },
    });
    this.dom.floatLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 1300);
  }

  _renderLiveTooltip(info) {
    const tip = this.dom.liveTooltip;
    if (!info) {
      tip.hidden = true;
      return;
    }
    tip.textContent = info.text;
    tip.classList.toggle('invalid', Boolean(info.invalid));
    tip.style.left = `${Math.min(window.innerWidth - 220, Math.max(10, info.x))}px`;
    tip.style.top = `${Math.max(54, info.y)}px`;
    tip.hidden = false;
  }

  // ---------------------------------------------------------------------------
  // Modes & Tool Controls
  // ---------------------------------------------------------------------------
  setActiveFloor(fl) {
    this.activeFloor = fl === 2 ? 2 : 1;
    this.dom.btnFloor.textContent = `${this.activeFloor}F`;
    this.dom.btnFloor.classList.toggle('active', this.activeFloor === 2);
    this.world.setActiveFloor(this.activeFloor);
    this.notify(
      this.activeFloor === 2
        ? 'Floor 2 Active — San Mateo 25\' rear setback & SFDDR (>200 sf) apply'
        : 'Floor 1 Active — Ground level (15\' rear setback)'
    );
  }

  setWallMode(mode) {
    this.wallMode = mode;
    this.world.setWallMode(mode);
    this.dom.btnWalls.textContent = mode === 'full' ? 'Full' : mode === 'down' ? 'Low' : 'Cut';
    this.dom.btnRoof.classList.toggle('active', this.showRoof && mode === 'full');
  }

  setCameraView(mode) {
    this.cameraView = mode;
    this.world.setCameraView(mode);
    this.dom.btnCamView.textContent = mode === 'top' ? '3D' : 'Top';
    this.dom.btnCamView.classList.toggle('active', mode === 'top');
  }

  setSelection(sel) {
    this.selection = sel;
    this.world.setSelection(sel);
    this._renderContextBar();
  }

  setTool(tool) {
    this.tool = { rot: 0, ...tool };
    this.world.setTool(this.tool);

    this.dom.btnSelect.classList.toggle('active', this.tool.mode === 'select');
    this.dom.btnSledge.classList.toggle('danger-active', this.tool.mode === 'sledge');

    if (this.tool.mode === 'select') {
      this.dom.activeToolBar.hidden = true;
    } else {
      let msg = 'Click in 3D to build';
      const showRot = this.tool.mode === 'furniture' || this.tool.mode === 'exterior';
      if (this.tool.mode === 'room') {
        const lbl = ROOM_TYPES[this.tool.subType]?.label || 'Room';
        msg = `Build ${lbl} (${this.activeFloor}F): Drag on the lot or tap to drop`;
      } else if (this.tool.mode === 'wall') {
        msg = `Draw ${this.tool.subType === 'exterior' ? 'Exterior' : 'Interior'} Wall: Drag start to end`;
      } else if (this.tool.mode === 'door') {
        msg = `Snap ${DOOR_TYPES[this.tool.subType]?.label || 'Door'}: Click any 3D wall`;
      } else if (this.tool.mode === 'window') {
        msg = `Snap ${WINDOW_TYPES[this.tool.subType]?.label || 'Window'}: Click any 3D wall`;
      } else if (this.tool.mode === 'paint_ext') {
        msg = `Exterior Siding (${EXTERIOR_SWATCH_BY_ID[this.tool.subType]?.label}): Click any exterior wall`;
      } else if (this.tool.mode === 'paint_roof') {
        msg = `Roof Material (${ROOF_MAT_BY_ID[this.tool.subType]?.label}): Click the roof (Walls Full)`;
      } else if (this.tool.mode === 'paint_int') {
        msg = `Interior Paint (${INTERIOR_PAINT_BY_ID[this.tool.subType]?.label}): Click any room`;
      } else if (this.tool.mode === 'paint_floor') {
        msg = `Flooring (${FLOOR_MATERIALS[this.tool.subType]?.label}): Click any room`;
      } else if (this.tool.mode === 'furniture') {
        msg = `Place ${FURNITURE_BY_ID[this.tool.subType]?.name}: Click floor (R to rotate)`;
      } else if (this.tool.mode === 'exterior') {
        msg = `Place ${EXTERIOR_BY_ID[this.tool.subType]?.name}: Click yard or deck (R to rotate)`;
      } else if (this.tool.mode === 'sledge') {
        msg = 'Sledgehammer: Click any room, wall, door, window, or object to demolish';
      }
      this.dom.activeToolText.textContent = msg;
      this.dom.btnRotateTool.hidden = !showRot;
      this.dom.activeToolBar.hidden = false;
      // On mobile (Option B), auto-collapse the bottom tray once a placement tool is picked so the 3D lot is wide open!
      if (window.innerWidth <= 880 && this.tool.mode !== 'sledge') {
        this.dom.buildDock.classList.add('collapsed');
        this.dom.btnDockCollapse.textContent = '⌃';
      }
    }
    this._syncMobileControls();
    this._renderDock();
    this._syncFloatingBarOffsets();
  }

  _syncFloatingBarOffsets() {
    requestAnimationFrame(() => {
      const dockRect = this.dom.buildDock.getBoundingClientRect();
      const dockTopFromBottom = Math.max(60, Math.round(window.innerHeight - dockRect.top));
      const root = document.documentElement;
      root.style.setProperty('--dock-clear', `${dockTopFromBottom + 10}px`);
      const toolBarH = this.dom.activeToolBar.hidden ? 0 : Math.ceil(this.dom.activeToolBar.getBoundingClientRect().height) + 10;
      root.style.setProperty('--toast-clear', `${dockTopFromBottom + 10 + toolBarH}px`);
    });
  }

  // ---------------------------------------------------------------------------
  // Build / Decorate / Demolish Actions (with San Mateo Enforcement & Bay Area $)
  // ---------------------------------------------------------------------------
  addRoom(x, z, w, h, roomType, clientX, clientY) {
    const check = validateRoomBounds({ x, z, w, h }, this.activeFloor, roomType);
    if (!check.ok) {
      this.notify(check.reason);
      return;
    }

    // Check San Mateo 0.50 FAR cap (patios are exempt!)
    if (roomType !== 'patio') {
      const testPlan = clonePlan(this.plan);
      testPlan.rooms.push({ id: '__test', type: roomType, x, z, w, h, floorLevel: this.activeFloor });
      const st = computeZoningStats(testPlan, ROOM_TYPES);
      if (st.exceedsFar) {
        this.notify(`Blocked: Exceeds San Mateo 0.50 FAR (${st.grossSqFt.toLocaleString()} / 2,500 sf max gross)`);
        return;
      }
    }

    this._pushHistory();
    const spec = ROOM_TYPES[roomType] || ROOM_TYPES.bedroom;
    const room = {
      id: uid('r'),
      name: spec.label,
      type: roomType,
      x,
      z,
      w,
      h,
      floor: spec.floor,
      wallPaint: spec.wallPaint,
      floorLevel: this.activeFloor,
      isNew: true,
    };
    this.plan.rooms.push(room);
    if (roomType !== 'patio') {
      addPerimeterWallsForRoom(this.plan, room, true);
    }

    const cost = estimateSingleRoomCost(room, this.plan.meta?.mode === 'empty_lot');
    this._spawnCashPop(cost, clientX, clientY, false);
    this.selection = { kind: 'room', id: room.id };
    this.setTool({ mode: 'select', subType: null });
    this._syncAll(false);
    this.notify(`Built ${room.name} (${w}' × ${h}') — drag white 3D arrows to resize!`);
  }

  addWall(x1, z1, x2, z2, kind, clientX, clientY) {
    this._pushHistory();
    const w = {
      id: uid('w'),
      x1,
      z1,
      x2,
      z2,
      kind: kind || 'interior',
      floorLevel: this.activeFloor,
      isNew: true,
      standalone: true,
    };
    this.plan.walls.push(w);
    const len = Math.hypot(x2 - x1, z2 - z1);
    this._spawnCashPop(len * (w.kind === 'exterior' ? 380 : 185), clientX, clientY, false);
    this.selection = { kind: 'wall', id: w.id };
    this._syncAll(false);
  }

  placeDoor(wallId, offset, doorType, clientX, clientY) {
    const wall = this.plan.walls.find((w) => w.id === wallId);
    if (!wall) return;
    const spec = DOOR_TYPES[doorType] || DOOR_TYPES.interior;
    const len = Math.hypot(wall.x2 - wall.x1, wall.z2 - wall.z1);
    const width = Math.min(spec.width, Math.max(2.0, len - 0.5));
    const clamped = Math.max(width / 2 + 0.2, Math.min(len - width / 2 - 0.2, offset));

    this._pushHistory();
    const d = {
      id: uid('d'),
      wallId,
      offset: Math.round(clamped * 4) / 4,
      width,
      type: doorType,
      swing: 1,
      hinge: -1,
      isNew: true,
    };
    this.plan.doors.push(d);
    this._spawnCashPop(spec.cost, clientX, clientY, false);
    this.selection = { kind: 'door', id: d.id };
    this._syncAll(false);
    this.notify(`Placed ${spec.label}`);
  }

  placeWindow(wallId, offset, winType, clientX, clientY) {
    const wall = this.plan.walls.find((w) => w.id === wallId);
    if (!wall) return;
    const spec = WINDOW_TYPES[winType] || WINDOW_TYPES.standard;
    const len = Math.hypot(wall.x2 - wall.x1, wall.z2 - wall.z1);
    const width = Math.min(spec.width, Math.max(2.0, len - 0.5));
    const clamped = Math.max(width / 2 + 0.2, Math.min(len - width / 2 - 0.2, offset));

    this._pushHistory();
    const win = {
      id: uid('win'),
      wallId,
      offset: Math.round(clamped * 4) / 4,
      width,
      type: winType,
      isNew: true,
    };
    this.plan.windows.push(win);
    this._spawnCashPop(spec.cost, clientX, clientY, false);
    this.selection = { kind: 'window', id: win.id };
    this._syncAll(false);
    this.notify(`Placed ${spec.label} Window`);
  }

  placeFurniture(catalogId, x, z, rot, clientX, clientY) {
    const spec = FURNITURE_BY_ID[catalogId];
    if (!spec) return;
    this._pushHistory();
    const item = { id: uid('f'), catalogId, x, z, rot, floorLevel: this.activeFloor, isNew: true };
    this.plan.furniture.push(item);
    this._spawnCashPop(spec.cost, clientX, clientY, false);
    this.selection = { kind: 'furniture', id: item.id };
    this._syncAll(false);
  }

  placeExterior(catalogId, x, z, rot, clientX, clientY) {
    const spec = EXTERIOR_BY_ID[catalogId];
    if (!spec) return;
    if (x < LOT.minX || x > LOT.maxX || z < LOT.minZ || z > LOT.maxZ) {
      this.notify('Place landscaping inside your 3726 Martin Dr lot boundaries.');
      return;
    }
    this._pushHistory();
    const item = { id: uid('ex'), catalogId, x, z, rot, isNew: true };
    this.plan.exterior.push(item);
    this._spawnCashPop(spec.cost, clientX, clientY, false);
    this.selection = { kind: 'exterior', id: item.id };
    this._syncAll(false);
  }

  applySwatch(mode, subType, target, clientX, clientY) {
    if (mode === 'paint_ext') {
      this._pushHistory();
      if (target?.pickKind === 'wall') {
        const w = this.plan.walls.find((wl) => wl.id === target.pickId);
        if (w && w.kind === 'exterior') {
          w.extSwatch = subType;
          this.plan.style.exteriorChanged = true;
          this._spawnCashPop(2400, clientX, clientY, false);
          this._syncAll(false);
          this.notify(`Painted exterior wall: ${EXTERIOR_SWATCH_BY_ID[subType]?.label}`);
          return;
        }
      }
      // Fallback: apply to whole house exterior
      this.plan.style.exterior = subType;
      this.plan.style.exteriorChanged = subType !== 'dove_gray_orig';
      for (const w of this.plan.walls) delete w.extSwatch;
      this._spawnCashPop(EXTERIOR_SWATCH_BY_ID[subType]?.cost || 18500, clientX, clientY, false);
      this._syncAll(false);
      this.notify(`Applied ${EXTERIOR_SWATCH_BY_ID[subType]?.label} to house exterior`);
      return;
    }

    if (mode === 'paint_roof') {
      this._pushHistory();
      this.plan.style.roofMaterial = subType;
      this.plan.style.roofChanged = subType !== 'shingle_light';
      this.showRoof = true;
      this.world.setShowRoof(true);
      if (this.wallMode !== 'full') this.setWallMode('full');
      this._spawnCashPop(ROOF_MAT_BY_ID[subType]?.cost || 24000, clientX, clientY, false);
      this._syncAll(false);
      this.notify(`Roof material: ${ROOF_MAT_BY_ID[subType]?.label}`);
      return;
    }

    if (mode === 'paint_floor' && target?.pickKind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === target.pickId);
      if (!r) return;
      this._pushHistory();
      r.floor = subType;
      r.floorChanged = true;
      this._spawnCashPop(Math.round(r.w * r.h * 18), clientX, clientY, false);
      this._syncAll(false);
      this.notify(`Floored ${r.name} with ${FLOOR_MATERIALS[subType]?.label}`);
      return;
    }

    if (mode === 'paint_int' && target?.pickKind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === target.pickId);
      if (!r) return;
      this._pushHistory();
      r.wallPaint = subType;
      r.wallPainted = true;
      this._spawnCashPop(Math.round(r.w * r.h * 6), clientX, clientY, false);
      this._syncAll(false);
      this.notify(`Painted ${r.name} interior: ${INTERIOR_PAINT_BY_ID[subType]?.label}`);
      return;
    }

    this.notify('Click directly onto a room, wall, or roof to apply swatch.');
  }

  deleteTarget(target, clientX, clientY) {
    if (!target) return;
    this._pushHistory();
    let refund = 0;
    if (target.kind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === target.id);
      if (r) {
        refund = estimateSingleRoomCost(r, this.plan.meta?.mode === 'empty_lot');
        // Remove room + any walls exclusively generated for this room
        this.plan.rooms = this.plan.rooms.filter((rm) => rm.id !== target.id);
        this.plan.walls = this.plan.walls.filter((w) => !w.id.startsWith(`w_${target.id}_`));
        const validWalls = new Set(this.plan.walls.map((w) => w.id));
        this.plan.doors = this.plan.doors.filter((d) => validWalls.has(d.wallId));
        this.plan.windows = this.plan.windows.filter((w) => validWalls.has(w.wallId));
      }
    } else if (target.kind === 'wall') {
      this.plan.walls = this.plan.walls.filter((w) => w.id !== target.id);
      this.plan.doors = this.plan.doors.filter((d) => d.wallId !== target.id);
      this.plan.windows = this.plan.windows.filter((w) => w.wallId !== target.id);
    } else if (target.kind === 'door') {
      const d = this.plan.doors.find((it) => it.id === target.id);
      if (d?.isNew) refund = DOOR_TYPES[d.type]?.cost || 1100;
      this.plan.doors = this.plan.doors.filter((it) => it.id !== target.id);
    } else if (target.kind === 'window') {
      const w = this.plan.windows.find((it) => it.id === target.id);
      if (w?.isNew) refund = WINDOW_TYPES[w.type]?.cost || 1850;
      this.plan.windows = this.plan.windows.filter((it) => it.id !== target.id);
    } else if (target.kind === 'furniture') {
      const f = this.plan.furniture.find((it) => it.id === target.id);
      if (f?.isNew) refund = FURNITURE_BY_ID[f.catalogId]?.cost || 500;
      this.plan.furniture = this.plan.furniture.filter((it) => it.id !== target.id);
    } else if (target.kind === 'exterior') {
      const ex = this.plan.exterior.find((it) => it.id === target.id);
      if (ex?.isNew) refund = EXTERIOR_BY_ID[ex.catalogId]?.cost || 400;
      this.plan.exterior = this.plan.exterior.filter((it) => it.id !== target.id);
    }

    if (refund > 0) this._spawnCashPop(refund, clientX, clientY, true);
    if (this.selection && this.selection.kind === target.kind && this.selection.id === target.id) {
      this.selection = null;
    }
    this._syncAll(false);
    this.notify('Demolished item');
  }

  rotateSelection(deg = 90) {
    if (!this.selection) return;
    const list = this.selection.kind === 'furniture' ? this.plan.furniture : this.selection.kind === 'exterior' ? this.plan.exterior : null;
    if (!list) return;
    const item = list.find((it) => it.id === this.selection.id);
    if (!item) return;
    this._pushHistory();
    item.rot = (item.rot + deg + 360) % 360;
    this._syncAll(false);
  }

  flipDoor(doorId, mode) {
    const d = this.plan.doors.find((dr) => dr.id === doorId);
    if (!d) return;
    this._pushHistory();
    if (mode === 'swing') d.swing = d.swing >= 0 ? -1 : 1;
    else if (mode === 'hinge') d.hinge = d.hinge === 1 ? -1 : 1;
    else {
      const s = d.swing >= 0 ? 1 : -1;
      const h = d.hinge === 1 ? 1 : -1;
      if (s === 1 && h === -1) d.swing = -1;
      else if (s === -1 && h === -1) d.hinge = 1;
      else if (s === -1 && h === 1) d.swing = 1;
      else d.hinge = -1;
    }
    this._syncAll(false);
  }

  autoFillRoomById(roomId) {
    const r = this.plan.rooms.find((rm) => rm.id === roomId);
    if (!r) return;
    this._pushHistory();
    const v = this.roomAutoFillCount.get(roomId) || 0;
    const count = applyAutoFillToRoom(this.plan, roomId, v, true);
    this.roomAutoFillCount.set(roomId, v + 1);
    this._syncAll(false);
    this.notify(`Auto-filled ${r.name} with ${count} pieces (tap again to shuffle)`);
  }

  autoFillWholeHouse() {
    this._pushHistory();
    const count = applyAutoFillWholeHouse(this.plan, Math.floor(Math.random() * 4), true);
    this._syncAll(false);
    this.notify(`Auto-filled house with ${count} furniture pieces!`);
  }

  loadPreset(presetId) {
    const found = PRESET_LIST.find((p) => p.id === presetId);
    if (!found) return;
    this._pushHistory();
    this.plan = found.build();
    this.selection = null;
    this.activeFloor = 1;
    this.dom.btnFloor.textContent = '1F';
    this.dom.btnFloor.classList.remove('active');
    this.world.setActiveFloor(1);
    this.setWallMode('cutaway');
    this.setTool({ mode: 'select', subType: null });
    this._syncAll(true);
    this.notify(`Loaded: ${found.title}`);
  }

  // ---------------------------------------------------------------------------
  // Floating Context Action Bar (Sims 4 Style!)
  // ---------------------------------------------------------------------------
  _renderContextBar() {
    const bar = this.dom.contextBar;
    bar.replaceChildren();
    if (!this.selection) {
      bar.hidden = true;
      return;
    }

    const { kind, id } = this.selection;
    if (kind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === id);
      if (!r) { bar.hidden = true; return; }
      const typeSel = el(
        'select',
        {
          className: 'ctx-select',
          onChange: (e) => {
            this._pushHistory();
            r.type = e.target.value;
            r.name = ROOM_TYPES[r.type]?.label || r.name;
            r.floor = ROOM_TYPES[r.type]?.floor || r.floor;
            this._syncAll(false);
          },
        },
        Object.values(ROOM_TYPES).map((rt) => el('option', { value: rt.id, text: rt.label, selected: r.type === rt.id }))
      );
      bar.append(
        el('span', { className: 'ctx-title', text: `${r.name} (${r.w}'×${r.h}' · ${Math.round(r.w * r.h)} sf)` }),
        el('span', { className: 'ctx-sub', text: 'Drag arrows to resize' }),
        typeSel,
        el('button', { type: 'button', className: 'ctx-btn primary', text: '✨ Auto-Fill', onClick: () => this.autoFillRoomById(r.id) }),
        el('button', { type: 'button', className: 'ctx-btn danger', text: 'Delete', onClick: () => this.deleteTarget(this.selection) }),
        el('button', { type: 'button', className: 'ctx-btn', text: '✕', onClick: () => this.setSelection(null) })
      );
      bar.hidden = false;
      return;
    }

    if (kind === 'furniture' || kind === 'exterior') {
      const list = kind === 'furniture' ? this.plan.furniture : this.plan.exterior;
      const item = list.find((it) => it.id === id);
      const spec = item ? (kind === 'furniture' ? FURNITURE_BY_ID[item.catalogId] : EXTERIOR_BY_ID[item.catalogId]) : null;
      if (!item || !spec) { bar.hidden = true; return; }
      bar.append(
        el('span', { className: 'ctx-title', text: `${spec.name} (${formatMoney(spec.cost)})` }),
        el('span', { className: 'ctx-sub', text: 'Drag to move' }),
        el('button', { type: 'button', className: 'ctx-btn primary', text: '↻ Rotate 90°', onClick: () => this.rotateSelection(90) }),
        el('button', {
          type: 'button',
          className: 'ctx-btn',
          text: 'Duplicate',
          onClick: () => {
            this._pushHistory();
            const copy = { ...item, id: uid(kind === 'furniture' ? 'f' : 'ex'), x: item.x + 2, z: item.z + 2, isNew: true };
            list.push(copy);
            this.selection = { kind, id: copy.id };
            this._syncAll(false);
          },
        }),
        el('button', { type: 'button', className: 'ctx-btn danger', text: 'Delete', onClick: () => this.deleteTarget(this.selection) }),
        el('button', { type: 'button', className: 'ctx-btn', text: '✕', onClick: () => this.setSelection(null) })
      );
      bar.hidden = false;
      return;
    }

    if (kind === 'door') {
      const d = this.plan.doors.find((it) => it.id === id);
      if (!d) { bar.hidden = true; return; }
      bar.append(
        el('span', { className: 'ctx-title', text: `${DOOR_TYPES[d.type]?.label || 'Door'} (${d.width}')` }),
        el('button', { type: 'button', className: 'ctx-btn primary', text: '⇅ Flip In/Out', onClick: () => this.flipDoor(d.id, 'swing') }),
        el('button', { type: 'button', className: 'ctx-btn primary', text: '⇄ Flip Hinge', onClick: () => this.flipDoor(d.id, 'hinge') }),
        el('button', { type: 'button', className: 'ctx-btn danger', text: 'Delete', onClick: () => this.deleteTarget(this.selection) }),
        el('button', { type: 'button', className: 'ctx-btn', text: '✕', onClick: () => this.setSelection(null) })
      );
      bar.hidden = false;
      return;
    }

    if (kind === 'window' || kind === 'wall') {
      const label = kind === 'window' ? 'Window' : 'Wall';
      bar.append(
        el('span', { className: 'ctx-title', text: label }),
        el('button', { type: 'button', className: 'ctx-btn danger', text: `Delete ${label}`, onClick: () => this.deleteTarget(this.selection) }),
        el('button', { type: 'button', className: 'ctx-btn', text: '✕', onClick: () => this.setSelection(null) })
      );
      bar.hidden = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Bottom Sims 4 Build/Buy Dock Rendering
  // ---------------------------------------------------------------------------
  _renderDock() {
    for (const t of this.dom.dockTabs) {
      t.classList.toggle('active', t.dataset.tab === this.activeTab);
    }

    const sub = this.dom.dockSubbar;
    const strip = this.dom.dockStrip;
    sub.replaceChildren();
    strip.replaceChildren();
    sub.hidden = true;

    const addCard = (name, meta, swatchColor, active, onClick, iconText = '') => {
      strip.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: `cat-card${active ? ' active' : ''}`,
            onClick,
          },
          [
            el('div', { className: 'swatch-box', text: iconText, style: { background: swatchColor } }),
            el('span', { className: 'cat-name', text: name }),
            el('span', { className: 'cat-meta', text: meta }),
          ]
        )
      );
    };

    if (this.activeTab === 'rooms') {
      sub.hidden = false;
      sub.append(
        el('button', {
          type: 'button',
          className: `sub-pill${this.activeFloor === 1 ? ' active' : ''}`,
          text: '1st Floor (15\' Rear Setback)',
          onClick: () => { this.setActiveFloor(1); this._renderDock(); },
        }),
        el('button', {
          type: 'button',
          className: `sub-pill${this.activeFloor === 2 ? ' active' : ''}`,
          text: '2nd Floor (25\' Rear Setback)',
          onClick: () => { this.setActiveFloor(2); this._renderDock(); },
        }),
        el('button', {
          type: 'button',
          className: 'sub-pill accent',
          text: '✨ Auto-Fill Whole House',
          onClick: () => this.autoFillWholeHouse(),
        })
      );
      for (const r of Object.values(ROOM_TYPES)) {
        addCard(
          r.label,
          `${r.defaultW}'×${r.defaultH}' · ${r.rateLabel}`,
          r.color,
          this.tool.mode === 'room' && this.tool.subType === r.id,
          () => this.setTool({ mode: 'room', subType: r.id })
        );
      }
      return;
    }

    if (this.activeTab === 'roof') {
      sub.hidden = false;
      for (const rs of ROOF_STYLES) {
        sub.appendChild(
          el('button', {
            type: 'button',
            className: `sub-pill${(this.plan.style?.roofStyle || 'hip') === rs.id ? ' active' : ''}`,
            text: rs.label,
            onClick: () => {
              this._pushHistory();
              this.plan.style.roofStyle = rs.id;
              this.showRoof = true;
              this.world.setShowRoof(true);
              if (this.wallMode !== 'full') this.setWallMode('full');
              this._syncAll(false);
              this._renderDock();
            },
          })
        );
      }
      const pitchSlider = el('input', {
        type: 'range',
        min: '0.16',
        max: '0.52',
        step: '0.02',
        value: String(this.plan.style?.roofPitch || 0.3),
        onInput: (e) => {
          this.plan.style.roofPitch = Number(e.target.value);
          this.showRoof = true;
          this.world.setShowRoof(true);
          if (this.wallMode !== 'full') this.setWallMode('full');
          this.world.rebuild(false);
        },
        onChange: () => this._persist(true),
      });
      sub.appendChild(el('label', { className: 'pitch-wrap' }, ['Pitch', pitchSlider]));

      addCard(
        'Exterior Wall',
        '$380/ft',
        '#475569',
        this.tool.mode === 'wall' && this.tool.subType === 'exterior',
        () => this.setTool({ mode: 'wall', subType: 'exterior' }),
        '🧱'
      );
      addCard(
        'Interior Wall',
        '$185/ft',
        '#CBD5E1',
        this.tool.mode === 'wall' && this.tool.subType === 'interior',
        () => this.setTool({ mode: 'wall', subType: 'interior' }),
        '│'
      );
      for (const rm of ROOF_MATERIALS) {
        addCard(
          rm.label,
          rm.cost === 0 ? 'Original' : formatMoneyShort(rm.cost),
          rm.base,
          (this.plan.style?.roofMaterial || 'shingle_light') === rm.id,
          () => this.applySwatch('paint_roof', rm.id, null)
        );
      }
      return;
    }

    if (this.activeTab === 'openings') {
      for (const w of Object.values(WINDOW_TYPES)) {
        addCard(
          w.label,
          `${w.width}' · ${formatMoney(w.cost)}`,
          '#CBEBF7',
          this.tool.mode === 'window' && this.tool.subType === w.id,
          () => this.setTool({ mode: 'window', subType: w.id }),
          '🪟'
        );
      }
      for (const d of Object.values(DOOR_TYPES)) {
        addCard(
          d.label,
          `${d.width}' · ${formatMoney(d.cost)}`,
          d.color,
          this.tool.mode === 'door' && this.tool.subType === d.id,
          () => this.setTool({ mode: 'door', subType: d.id }),
          '🚪'
        );
      }
      return;
    }

    if (this.activeTab === 'paint') {
      sub.hidden = false;
      sub.append(
        el('button', {
          type: 'button',
          className: `sub-pill${this.paintSubTab === 'exterior' ? ' active' : ''}`,
          text: 'Exterior Siding / Stucco',
          onClick: () => { this.paintSubTab = 'exterior'; this._renderDock(); },
        }),
        el('button', {
          type: 'button',
          className: `sub-pill${this.paintSubTab === 'interior' ? ' active' : ''}`,
          text: 'Interior Paint',
          onClick: () => { this.paintSubTab = 'interior'; this._renderDock(); },
        }),
        el('button', {
          type: 'button',
          className: `sub-pill${this.paintSubTab === 'floor' ? ' active' : ''}`,
          text: 'Flooring & Deck',
          onClick: () => { this.paintSubTab = 'floor'; this._renderDock(); },
        })
      );
      if (this.paintSubTab === 'exterior') {
        sub.appendChild(
          el('button', {
            type: 'button',
            className: 'sub-pill accent',
            text: 'Paint All Exterior',
            onClick: () => {
              const sw = this.tool.mode === 'paint_ext' ? this.tool.subType : 'modern_white';
              this.applySwatch('paint_ext', sw, null);
            },
          })
        );
        for (const s of EXTERIOR_SWATCHES) {
          addCard(
            s.label,
            s.cost === 0 ? 'Original' : formatMoneyShort(s.cost),
            s.base,
            this.tool.mode === 'paint_ext' && this.tool.subType === s.id,
            () => this.setTool({ mode: 'paint_ext', subType: s.id })
          );
        }
      } else if (this.paintSubTab === 'interior') {
        for (const p of INTERIOR_PAINTS) {
          addCard(
            p.label,
            '$6/sf',
            p.color,
            this.tool.mode === 'paint_int' && this.tool.subType === p.id,
            () => this.setTool({ mode: 'paint_int', subType: p.id })
          );
        }
      } else {
        for (const fl of Object.values(FLOOR_MATERIALS)) {
          addCard(
            fl.label,
            '$18/sf',
            fl.base,
            this.tool.mode === 'paint_floor' && this.tool.subType === fl.id,
            () => this.setTool({ mode: 'paint_floor', subType: fl.id })
          );
        }
      }
      return;
    }

    if (this.activeTab === 'interior') {
      sub.hidden = false;
      sub.appendChild(
        el('button', {
          type: 'button',
          className: 'sub-pill accent',
          text: this.selection?.kind === 'room' ? '✨ Auto-Fill Room' : '✨ Auto-Fill House',
          onClick: () => {
            if (this.selection?.kind === 'room') this.autoFillRoomById(this.selection.id);
            else this.autoFillWholeHouse();
          },
        })
      );
      for (const c of FURNITURE_CATEGORIES) {
        sub.appendChild(
          el('button', {
            type: 'button',
            className: `sub-pill${this.furnCat === c.id ? ' active' : ''}`,
            text: c.label,
            onClick: () => { this.furnCat = c.id; this._renderDock(); },
          })
        );
      }
      const items = FURNITURE_CATALOG.filter((it) => this.furnCat === 'all' || it.category === this.furnCat);
      for (const it of items) {
        addCard(
          it.name,
          `${it.w}'×${it.d}' · ${formatMoney(it.cost)}`,
          it.color,
          this.tool.mode === 'furniture' && this.tool.subType === it.id,
          () => this.setTool({ mode: 'furniture', subType: it.id, rot: 0 })
        );
      }
      return;
    }

    if (this.activeTab === 'exterior') {
      sub.hidden = false;
      const curYard = this.plan.meta?.backyardStyle || 'real_current';
      const yardStyles = [
        { id: 'real_current', label: 'Your Real Yard' },
        { id: 'entertainer_bbq', label: 'BBQ & Lawn' },
        { id: 'pool_resort', label: 'Pool Resort' },
        { id: 'zen_studio', label: 'Zen Garden' },
        { id: 'edible_garden', label: 'Edible Garden' },
      ];
      for (const ys of yardStyles) {
        sub.appendChild(
          el('button', {
            type: 'button',
            className: `sub-pill${curYard === ys.id ? ' active' : ''}`,
            text: ys.label,
            onClick: () => {
              this._pushHistory();
              if (!this.plan.meta) this.plan.meta = {};
              this.plan.meta.backyardStyle = ys.id;
              this._syncAll(false);
              this._renderDock();
              this.notify(`Backyard ground: ${ys.label}`);
            },
          })
        );
      }
      for (const ex of EXTERIOR_CATALOG) {
        addCard(
          ex.name,
          `${ex.w}'×${ex.d}' · ${formatMoney(ex.cost)}`,
          ex.color,
          this.tool.mode === 'exterior' && this.tool.subType === ex.id,
          () => this.setTool({ mode: 'exterior', subType: ex.id, rot: 0 })
        );
      }
      return;
    }

    // Presets Tab with Architectural Filter Pills!
    sub.hidden = false;
    const filters = [
      { id: 'all', label: 'All Ideas' },
      { id: 'east_beds', label: 'Right-Side Beds' },
      { id: 'moved_kitchen', label: 'New Kitchen Spot' },
      { id: 'backyard', label: 'Backyard Designs' },
      { id: 'classics', label: '94403 & Starter' },
    ];
    for (const flt of filters) {
      sub.appendChild(
        el('button', {
          type: 'button',
          className: `sub-pill${this.presetFilter === flt.id ? ' active' : ''}`,
          text: flt.label,
          onClick: () => {
            this.presetFilter = flt.id;
            this._renderDock();
          },
        })
      );
    }
    const visiblePresets = PRESET_LIST.filter(
      (p) => this.presetFilter === 'all' || (p.tags || []).includes(this.presetFilter)
    );
    for (const p of visiblePresets) {
      const isCur = this.plan.meta?.presetId === p.id;
      const card = el(
        'button',
        {
          type: 'button',
          className: `cat-card preset-card${isCur ? ' active' : ''}`,
          onClick: () => this.loadPreset(p.id),
        },
        [
          el('span', { className: 'preset-badge', text: p.badge }),
          el('span', { className: 'cat-name', text: p.title }),
          el('span', { className: 'preset-desc', text: p.desc }),
        ]
      );
      card.dataset.preset = p.id;
      strip.appendChild(card);
    }
  }

  // ---------------------------------------------------------------------------
  // Modals: Bay Area Cost Ledger, San Mateo R1-C Zoning Scorecard, Cloud Plans
  // ---------------------------------------------------------------------------
  openModal(which) {
    this.activeModal = which;
    if (which === 'budget') this._renderBudgetModal();
    else if (which === 'zoning') this._renderZoningModal();
    else this._renderPlansModal();
    this.dom.modalBackdrop.hidden = false;
  }

  closeModal() {
    this.activeModal = null;
    this.dom.modalBackdrop.hidden = true;
  }

  _renderBudgetModal() {
    this.dom.modalTitle.textContent = 'Bay Area Construction Estimate (San Mateo)';
    const body = this.dom.modalBody;
    body.replaceChildren();
    const c = estimateProjectCost(this.plan, { DOOR_TYPES, WINDOW_TYPES, FURNITURE_BY_ID, EXTERIOR_BY_ID });

    const row = (label, val, isTotal = false) =>
      el('div', { className: `ledger-row${isTotal ? ' total' : ''}` }, [
        el('span', { text: label }),
        el('strong', { text: formatMoney(val) }),
      ]);

    body.append(
      el('div', {
        className: 'info-box',
        text:
          this.plan.meta?.mode === 'empty_lot'
            ? 'Empty Lot Mode: Estimates full ground-up San Mateo construction from scratch ($450–$680/sf).'
            : 'Remodel Mode: Existing 3726 Martin Dr structure is $0. Only NEW additions, remodels, finishes, landscaping & furniture are priced at 2026 Peninsula/San Mateo contractor rates.',
      }),
      row('1st Floor Room Additions & Conversions', c.additionsHard),
      row('Kitchen & Bathroom Wet Construction', c.kitchenBathHard),
      row('2nd Story Structural Addition', c.secondStoryHard),
      row('Patio Decks & Custom Walls', c.deckAndWallsHard),
      row('New Doors & Windows (Installed)', c.openingsHard),
      row('Exterior Siding & Roof Upgrades', c.exteriorFinishHard),
      row('San Mateo Permits, Arch & Title 24 (16%+)', c.softCosts),
      row('Interior Furniture & Flooring/Paint', c.interiorDecorCost),
      row('Backyard & Exterior Landscaping', c.exteriorDecorCost),
      row('Estimated Project Total', c.grandTotal, true),
      el('div', {
        className: 'info-box',
        text: 'Tip: Bay Area contractors also recommend keeping a 15–20% contingency reserve for older electrical/plumbing discoveries.',
      })
    );
  }

  _renderZoningModal() {
    this.dom.modalTitle.textContent = 'San Mateo R1-C Zoning & FAR Scorecard';
    const body = this.dom.modalBody;
    body.replaceChildren();
    const st = computeZoningStats(this.plan, ROOM_TYPES);
    const farPct = Math.min(100, (st.grossSqFt / LOT.maxGrossSqFt) * 100);
    const fillClass = st.exceedsFar ? 'far-meter-fill error' : farPct >= 88 ? 'far-meter-fill warn' : 'far-meter-fill';

    const row = (k, v) =>
      el('div', { className: 'ledger-row' }, [el('span', { text: k }), el('strong', { text: v })]);

    body.append(
      el('div', { className: 'info-box', text: `${LOT.address} · ${LOT.zoning} · Parcel: 5,000 sf (50' × 100')` }),
      el('div', {}, [
        el('div', { className: 'ledger-row' }, [
          el('span', { text: 'Gross Floor Area (FAR 0.50 max — includes attached garage)' }),
          el('strong', { text: `${st.grossSqFt.toLocaleString()} / 2,500 sf (${st.far.toFixed(3)})` }),
        ]),
        el('div', { className: 'far-meter-track' }, [el('div', { className: fillClass, style: { width: `${farPct}%` } })]),
      ]),
      row('1st Floor Living Area', `${st.living1F.toLocaleString()} sf`),
      row('2nd Floor Living Area', `${st.living2F.toLocaleString()} sf`),
      row('Total Living Area', `${st.livingSqFt.toLocaleString()} sf (${st.beds} Bed / ${st.baths} Bath)`),
      row('Attached Garage (Counts in San Mateo FAR)', `${st.garageSqFt.toLocaleString()} sf`),
      row('Ground Lot Coverage (50% Cap)', `${st.coveragePct.toFixed(1)}%`),
      row('Remaining Buildable FAR Allowance', `${st.remainingFarSqFt.toLocaleString()} sf`),
      row('Enforced Setbacks', '5\' Sides (3730/3722) · 15\' Front · 15\' Rear (25\' 2F)'),
      st.triggersSFDDR
        ? el('div', {
            className: 'info-box warn',
            text: 'Note: 2nd-story additions over 200 sf trigger San Mateo Single-Family Dwelling Design Review (SFDDR) and daylight-plane review.',
          })
        : el('div', {
            className: 'info-box',
            text: 'Single-story additions avoid 2nd-story SFDDR Design Review and can still comfortably reach ~2,000 sf living area while keeping 25\'+ of backyard!',
          }),
      st.violations.length > 0
        ? el('div', { className: 'info-box error', text: `Zoning warnings: ${st.violations.join(' · ')}` })
        : el('div', { className: 'info-box', text: '✓ Compliant with San Mateo R1-C FAR, setbacks, and neighbor boundaries! (Tip: A detached ADU up to 800 sf is exempt from FAR under CA law.)' })
    );
  }

  _renderPlansModal() {
    this.dom.modalTitle.textContent = 'Plans, Presets & Cloud Sync';
    const body = this.dom.modalBody;
    body.replaceChildren();

    // 1. Cloud Sync Card
    if (!this.cloudUser) {
      body.appendChild(
        el('div', { className: 'info-box' }, [
          el('div', { className: 'ledger-row' }, [
            el('strong', { text: 'Multi-Device Firebase Cloud Sync' }),
            el('span', { text: this.cloudStatus === 'error' ? 'Error' : 'Local Only' }),
          ]),
          el('p', { text: 'Sign in with Google to sync your 3726 Martin Dr builds live between laptop and phone.' }),
          this.cloudError ? el('p', { text: this.cloudError, style: { color: '#DC2626' } }) : null,
          el('button', { type: 'button', className: 'modal-btn primary', text: 'Sign in with Google', onClick: () => this.cloud.signInWithGoogle() }),
        ])
      );
    } else {
      const acct = this.cloudUser.maskedEmail
        ? `${this.cloudUser.displayName} (${this.cloudUser.maskedEmail})`
        : this.cloudUser.displayName;
      body.appendChild(
        el('div', { className: 'info-box' }, [
          el('div', { className: 'ledger-row' }, [
            el('strong', { text: acct }),
            el('span', { text: this.cloudStatus === 'synced' ? 'Synced ✓' : 'Syncing…' }),
          ]),
          el('div', { className: 'modal-grid-2', style: { marginTop: '8px' } }, [
            el('button', {
              type: 'button',
              className: 'modal-btn primary',
              text: 'Sync Now',
              onClick: async () => {
                const st = computeZoningStats(this.plan, ROOM_TYPES);
                const ok = await this.cloud.savePlanDoc('active', this.plan, this.plan.meta?.name || 'My Plan', `${st.beds}B/${st.baths}BA · ${st.livingSqFt} sf`, true);
                if (ok) this.notify('Synced to Firebase!');
              },
            }),
            el('button', { type: 'button', className: 'modal-btn', text: 'Sign Out', onClick: () => this.cloud.signOut() }),
          ]),
        ])
      );
    }

    // 2. Save Snapshot
    const nameInput = el('input', {
      type: 'text',
      className: 'modal-input',
      value: this.plan.meta?.name || 'My 3726 Martin Dr Plan',
      maxlength: '48',
    });
    body.append(
      nameInput,
      el('button', {
        type: 'button',
        className: 'modal-btn primary',
        text: this.cloudUser ? 'Save Cloud Snapshot' : 'Save Local Snapshot',
        onClick: async () => {
          const name = nameInput.value.trim() || 'Saved Plan';
          this.plan.meta = { ...(this.plan.meta || {}), name };
          const st = computeZoningStats(this.plan, ROOM_TYPES);
          const summary = `${st.beds}B/${st.baths}BA · ${st.livingSqFt.toLocaleString()} sf`;
          const id = uid('slot');
          const snap = { id, name, summary, savedAt: new Date().toLocaleDateString(), plan: clonePlan(this.plan) };
          const slots = this._loadLocalSlots();
          slots.unshift(snap);
          this._saveLocalSlots(slots.slice(0, 12));
          if (this.cloudUser) await this.cloud.savePlanDoc(id, snap.plan, name, summary, false);
          this._renderPlansModal();
          this.notify(`Saved "${name}"`);
        },
      })
    );

    // 3. Quick Start Presets
    body.appendChild(
      el('div', { className: 'modal-grid-2' }, [
        el('button', { type: 'button', className: 'modal-btn', text: '3726 Martin Dr (Orig)', onClick: () => { this.loadPreset('original'); this.closeModal(); } }),
        el('button', { type: 'button', className: 'modal-btn', text: 'Empty Lot (From 0)', onClick: () => { this.loadPreset('empty_lot'); this.closeModal(); } }),
        el('button', { type: 'button', className: 'modal-btn', text: 'Max ~2,000 sf (1F)', onClick: () => { this.loadPreset('max_2000_1story'); this.closeModal(); } }),
        el('button', { type: 'button', className: 'modal-btn', text: '2-Story (1,879 sf)', onClick: () => { this.loadPreset('two_story_2000'); this.closeModal(); } }),
      ])
    );

    // 4. Saved Snapshots List
    const list = this.cloudUser ? this.cloudSnapshots : this._loadLocalSlots();
    for (const s of list) {
      body.appendChild(
        el('div', { className: 'slot-row' }, [
          el('div', {}, [
            el('strong', { text: s.name }),
            el('div', { className: 'slot-meta', text: `${s.summary || ''} · ${s.savedAt || ''}` }),
          ]),
          el('div', { style: { display: 'flex', gap: '6px' } }, [
            el('button', {
              type: 'button',
              className: 'modal-btn primary',
              text: 'Load',
              onClick: () => {
                const norm = normalizePlan(s.plan);
                if (!norm) return;
                this._pushHistory();
                this.plan = norm;
                this.selection = null;
                this._syncAll(true);
                this.closeModal();
              },
            }),
            el('button', {
              type: 'button',
              className: 'modal-btn danger',
              text: '✕',
              onClick: async () => {
                if (s.isCloud && this.cloudUser) await this.cloud.deletePlanDoc(s.id);
                else {
                  this._saveLocalSlots(this._loadLocalSlots().filter((x) => x.id !== s.id));
                  this._renderPlansModal();
                }
              },
            }),
          ]),
        ])
      );
    }
  }

  notify(msg) {
    this.dom.toast.textContent = msg;
    this.dom.toast.hidden = false;
    this._syncFloatingBarOffsets();
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.dom.toast.hidden = true;
    }, 3000);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new HomelessWilliamsGame();
  // Saves the app on the device, so it opens at once and without a connection (see sw.js).
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
});

// Like a native app: a pinch never zooms the page (iPhones send this event for it). Pinches the app handles itself still work.
document.addEventListener('gesturestart', (e) => e.preventDefault());
