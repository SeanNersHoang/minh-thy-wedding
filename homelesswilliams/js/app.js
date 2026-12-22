// HomelessWilliams — Main Application Controller
// Strictly uses safe DOM creation APIs (createElement / textContent / replaceChildren).

import {
  ROOM_TYPES,
  FLOOR_MATERIALS,
  DOOR_TYPES,
  WINDOW_TYPES,
  FURNITURE_CATEGORIES,
  FURNITURE_CATALOG,
  FURNITURE_BY_ID,
} from './catalog.js';
import { createOriginalHousePlan, clonePlan } from './house-data.js';
import { applyAutoFillToRoom, applyAutoFillWholeHouse } from './autofill.js';
import { ADDITION_PROPOSALS, buildProposalWithBonus } from './advisor.js';
import { PATIO_IDEAS } from './patios.js';
import {
  generateAddition,
  normalizeOptions,
  isRoomAllowed,
  whyNotAllowed,
  DEFAULT_PLANNER_OPTIONS,
  CURRENT_BEDS,
  CURRENT_BATHS,
} from './planner.js';
import { Editor2D } from './editor2d.js';
import { Render3D } from './render3d.js';
import { CloudSync } from './cloud-sync.js';
import { rebuildAutoWalls } from './autowalls.js';

const STORAGE_KEY_ACTIVE = 'homelesswilliams_active_v1';
const STORAGE_KEY_SLOTS = 'homelesswilliams_slots_v1';

// Helper to build DOM nodes safely
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k.startsWith('on') && typeof v === 'function') {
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

let uidCounter = 1;
function uid(prefix) {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

function validatePlanShape(obj) {
  if (!obj || typeof obj !== 'object') return false;
  if (!Array.isArray(obj.rooms) || !Array.isArray(obj.walls)) return false;
  if (!Array.isArray(obj.doors) || !Array.isArray(obj.windows) || !Array.isArray(obj.furniture)) return false;
  return obj.rooms.every(
    (r) =>
      r &&
      typeof r.id === 'string' &&
      typeof r.name === 'string' &&
      Number.isFinite(r.x) &&
      Number.isFinite(r.y) &&
      Number.isFinite(r.w) &&
      Number.isFinite(r.h)
  );
}

class HomelessWilliamsApp {
  constructor() {
    this.plan = this._loadInitialPlan();
    this.workingDraftBackup = null;
    this.undoStack = [];
    this.redoStack = [];
    this.pendingUndoSnapshot = null;
    this.viewMode = '2d'; // '2d' | '3d'
    this.activeTab = 'plan'; // 'plan' | 'build' | 'furniture'
    this.tool = { mode: 'select', subType: null };
    this.selection = null;
    this.furnitureCategory = 'all';
    this.furnitureSearch = '';
    this.advisorPrefs = { keepGarage: 'yes', direction: 'any', bonus: 'none' };
    this.roomAutoFillCount = new Map();
    this.toastTimer = null;
    this.cloudStatus = 'signed_out';
    this.cloudUser = null;
    this.cloudError = '';
    this.cloudSnapshots = [];

    this._cacheDom();
    this._initEngines();
    this._initCloudSync();
    this._bindUI();
    this._renderAll(true);
    this.setViewMode('3d');

    // Expose read-only inspection helper for verification
    window.__hw = {
      getStats: () => this.computeStats(),
      setView: (m) => this.setViewMode(m),
      loadProposal: (id) => this.loadProposal(id),
    };
  }

  _loadInitialPlan() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ACTIVE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (validatePlanShape(parsed)) return parsed;
      }
    } catch {
      // Ignore corrupt localStorage and fall back to original house
    }
    return createOriginalHousePlan();
  }

  _persistActive(pushToCloud = true) {
    const json = JSON.stringify(this.plan);
    // Selecting something also lands here, so only a real change counts as an edit to sync.
    const changed = this.lastPlanJson !== undefined && json !== this.lastPlanJson;
    this.lastPlanJson = json;
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE, json);
    } catch {
      // Quota exceeded or private mode — non-fatal
    }
    // Recorded even when offline or not signed in yet, so the edit syncs later instead of being replaced.
    if (pushToCloud && changed) this.cloud?.markEdited();
  }

  _planSummary() {
    const s = this.computeStats();
    return `${s.beds} Bed · ${s.baths} Bath · ${s.livingSqFt} sf`;
  }

  _loadSlots() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SLOTS);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((s) => s && typeof s.name === 'string' && validatePlanShape(s.plan)) : [];
    } catch {
      return [];
    }
  }

  _saveSlots(slots) {
    try {
      localStorage.setItem(STORAGE_KEY_SLOTS, JSON.stringify(slots));
    } catch {
      this.notify('Could not save to browser storage.');
    }
  }

  _cacheDom() {
    this.dom = {
      planNamePill: document.getElementById('plan-name-pill'),
      statBeds: document.getElementById('stat-beds'),
      statBaths: document.getElementById('stat-baths'),
      statSqft: document.getElementById('stat-sqft'),
      btnView2d: document.getElementById('btn-view-2d'),
      btnView3d: document.getElementById('btn-view-3d'),
      btnUndo: document.getElementById('btn-undo'),
      btnRedo: document.getElementById('btn-redo'),
      btnIdeasTop: document.getElementById('btn-ideas-top'),
      btnCloud: document.getElementById('btn-cloud'),
      cloudLabel: document.getElementById('cloud-label'),
      btnPlans: document.getElementById('btn-plans'),
      btnPlanHint: document.getElementById('btn-plan-hint'),
      sidePanel: document.getElementById('side-panel'),
      btnCloseSheet: document.getElementById('btn-close-sheet'),
      panelTabs: Array.from(document.querySelectorAll('.panel-tab')),
      panelBody: document.getElementById('panel-body'),
      canvas2d: document.getElementById('canvas-2d'),
      viewport3d: document.getElementById('viewport-3d'),
      toolBanner: document.getElementById('tool-banner'),
      toolBannerText: document.getElementById('tool-banner-text'),
      btnCancelTool: document.getElementById('btn-cancel-tool'),
      inspector: document.getElementById('inspector'),
      hud2d: document.getElementById('hud-2d-controls'),
      hud3d: document.getElementById('hud-3d-controls'),
      btnZoomOut: document.getElementById('btn-zoom-out'),
      btnZoomIn: document.getElementById('btn-zoom-in'),
      btnFit: document.getElementById('btn-fit'),
      btnToggleDims: document.getElementById('btn-toggle-dims'),
      btnToggleGhost: document.getElementById('btn-toggle-ghost'),
      dockBtns: Array.from(document.querySelectorAll('.dock-btn')),
      buildTools: document.getElementById('build-tools'),
      buildTray: document.getElementById('build-tray'),
      toast: document.getElementById('toast'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalContent: document.getElementById('modal-content'),
      btnModalClose: document.getElementById('btn-modal-close'),
    };
  }

  _initEngines() {
    this.editor2d = new Editor2D(this.dom.canvas2d, {
      onSelect: (sel) => this.setSelection(sel),
      onAddRoom: (x, y, w, h, roomType) => this.addRoom(x, y, w, h, roomType),
      onAddWall: (x1, y1, x2, y2, kind) => this.addWall(x1, y1, x2, y2, kind),
      onPlaceDoor: (wallId, offset, doorType) => this.placeDoor(wallId, offset, doorType),
      onPlaceWindow: (wallId, offset, winType) => this.placeWindow(wallId, offset, winType),
      onPlaceFurniture: (catalogId, x, y) => this.placeFurniture(catalogId, x, y),
      onBeforeMutate: () => {
        this.pendingUndoSnapshot = clonePlan(this.plan);
      },
      onCancelMutate: () => {
        this.pendingUndoSnapshot = null;
      },
      onPlanMutated: () => {
        const bad = this._findDisallowedMove(this.pendingUndoSnapshot);
        if (bad && this.pendingUndoSnapshot) {
          this.plan = this.pendingUndoSnapshot;
          this.pendingUndoSnapshot = null;
          this._syncAfterChange(false);
          this.notify(whyNotAllowed(bad, this._buildDepth()), 4200);
          return;
        }
        this._rebuildWallsAfterRoomEdit(this.pendingUndoSnapshot);
        if (this.pendingUndoSnapshot) {
          this._pushHistory(this.pendingUndoSnapshot);
          this.pendingUndoSnapshot = null;
        } else {
          this._pushHistory();
        }
        this._syncAfterChange(false);
      },
      onNotify: (msg) => this.notify(msg),
    });

    this.render3d = new Render3D(this.dom.viewport3d, {
      onSelect: (sel) => this.setSelection(sel),
      onAddRoom: (x, y, w, h, roomType) => this.addRoom(x, y, w, h, roomType),
      onAddWall: (x1, y1, x2, y2, kind) => this.addWall(x1, y1, x2, y2, kind),
      onPlaceDoor: (wallId, offset, doorType) => this.placeDoor(wallId, offset, doorType),
      onPlaceWindow: (wallId, offset, winType) => this.placeWindow(wallId, offset, winType),
      onPlaceFurniture: (catalogId, x, y) => this.placeFurniture(catalogId, x, y),
      onRoomRect: (id, rect) => this.setRoomRect(id, rect),
      onMoveFurniture: (id, x, y) => this.moveFurniture(id, x, y),
      onDelete: (sel) => {
        this.selection = sel;
        this.deleteSelection();
      },
      onNotify: (msg) => this.notify(msg),
    });
  }

  // Rooms drive walls: after a room is moved / resized, rebuild its walls and carry its doors along.
  _rebuildWallsAfterRoomEdit(before) {
    if (!before) return;
    const prev = new Map(before.rooms.map((r) => [r.id, r]));
    const moves = [];
    for (const r of this.plan.rooms) {
      const p = prev.get(r.id);
      if (!p) continue;
      if (p.x !== r.x || p.y !== r.y || p.w !== r.w || p.h !== r.h) {
        moves.push({ from: { x: p.x, y: p.y, w: p.w, h: p.h }, to: { x: r.x, y: r.y, w: r.w, h: r.h } });
      }
    }
    if (moves.length) rebuildAutoWalls(this.plan, { moves });
  }

  // A room that was moved / resized out of the allowed area (house + backyard) is put back.
  _findDisallowedMove(before) {
    if (!before) return null;
    const prev = new Map(before.rooms.map((r) => [r.id, r]));
    const depth = this._buildDepth();
    for (const r of this.plan.rooms) {
      const p = prev.get(r.id);
      if (p && p.x === r.x && p.y === r.y && p.w === r.w && p.h === r.h) continue;
      if (!isRoomAllowed(r, depth)) return r;
    }
    return null;
  }

  _initCloudSync() {
    this.cloud = new CloudSync({
      validatePlan: (p) => validatePlanShape(p),
      getActivePlan: () => ({
        plan: clonePlan(this.plan),
        name: this.plan.meta?.name || 'My Plan',
        summary: this._planSummary(),
      }),
      onStatusChange: (status, user, errorMsg) => {
        this.cloudStatus = status;
        this.cloudUser = user;
        this.cloudError = errorMsg || '';
        this._updateCloudButton();
        if (!this.dom.modalBackdrop.hidden) {
          this._renderPlansModalBody();
        }
      },
      onCloudSnapshotsChanged: (snapshots) => {
        this.cloudSnapshots = snapshots;
        if (!this.dom.modalBackdrop.hidden) {
          this._renderPlansModalBody();
        }
      },
      onRemoteActivePlan: (remotePlan, showToast) => {
        if (JSON.stringify(remotePlan) === this.lastPlanJson) return;
        this.plan = clonePlan(remotePlan);
        this.selection = null;
        this._persistActive(false);
        this._updateHeaderStats();
        this.editor2d.setPlan(this.plan, !showToast);
        this.editor2d.setSelection(null);
        if (this.viewMode === '3d') {
          this.render3d.rebuild(this.plan, !showToast);
        }
        this._renderInspector();
        if (showToast) {
          this.notify('Synced latest layout from another device');
        }
      },
      onInitialCloudSeedNeeded: async () => {
        await this.cloud.pushActive();
        // Also migrate any existing local snapshots into the user's cloud account!
        const localSlots = this._loadSlots();
        for (const slot of localSlots.slice(0, 8)) {
          await this.cloud.savePlanDoc(slot.id, slot.plan, slot.name, slot.summary || '');
        }
        this.notify('Uploaded your current layouts to cloud sync!');
      },
      onNotify: (msg, ms) => this.notify(msg, ms),
    });
  }

  _updateCloudButton() {
    const btn = this.dom.btnCloud;
    const lbl = this.dom.cloudLabel;
    if (!btn || !lbl) return;
    btn.classList.remove('synced', 'syncing', 'error', 'offline');
    if (this.cloudStatus === 'synced') {
      btn.classList.add('synced');
      lbl.textContent = 'Synced';
    } else if (this.cloudStatus === 'syncing') {
      btn.classList.add('syncing');
      lbl.textContent = 'Syncing…';
    } else if (this.cloudStatus === 'offline') {
      btn.classList.add('offline');
      lbl.textContent = 'Offline';
    } else if (this.cloudStatus === 'error') {
      btn.classList.add('error');
      lbl.textContent = this.cloudUser ? 'Not synced' : 'Sync';
    } else {
      lbl.textContent = 'Sign In';
    }
  }

  _bindUI() {
    // View switcher
    this.dom.btnView2d.addEventListener('click', () => this.setViewMode('2d'));
    this.dom.btnView3d.addEventListener('click', () => this.setViewMode('3d'));

    // Undo / Redo / Ideas / Plans
    this.dom.btnUndo.addEventListener('click', () => this.undo());
    this.dom.btnRedo.addEventListener('click', () => this.redo());
    this.dom.btnIdeasTop.addEventListener('click', () => {
      this.setTab('plan');
      this.openMobileSheet();
    });
    this.dom.btnCloud.addEventListener('click', () => {
      if (!this.cloudUser) {
        this.cloud.signInWithGoogle();
      } else {
        this.openPlansModal();
      }
    });
    this.dom.btnPlans.addEventListener('click', () => this.openPlansModal());
    this.dom.btnPlanHint.addEventListener('click', () => {
      this.setTab('plan');
      this.openMobileSheet();
      this._updateDockActive('plan');
    });

    // Sidebar tabs
    for (const tabBtn of this.dom.panelTabs) {
      tabBtn.addEventListener('click', () => this.setTab(tabBtn.dataset.tab));
    }

    this.dom.btnCloseSheet.addEventListener('click', () => this.closeMobileSheet());
    this.dom.btnCancelTool.addEventListener('click', () => this.setTool({ mode: 'select', subType: null }));

    // 2D HUD controls
    this.dom.btnZoomIn.addEventListener('click', () => this.editor2d.zoomBy(1.22));
    this.dom.btnZoomOut.addEventListener('click', () => this.editor2d.zoomBy(1 / 1.22));
    this.dom.btnFit.addEventListener('click', () => this.editor2d.fitToPlan());
    this.dom.btnToggleDims.addEventListener('click', () => {
      const next = !this.editor2d.options.showDimensions;
      this.editor2d.setOptions({ showDimensions: next });
      this.dom.btnToggleDims.classList.toggle('active', next);
    });
    this.dom.btnToggleGhost.addEventListener('click', () => {
      const next = !this.editor2d.options.showOriginalGhost;
      this.editor2d.setOptions({ showOriginalGhost: next });
      this.dom.btnToggleGhost.classList.toggle('active', next);
    });

    // 3D HUD controls
    this.dom.hud3d.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.wallmode) {
        this.render3d.setWallMode(btn.dataset.wallmode);
        this.dom.hud3d.querySelectorAll('[data-wallmode]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
      } else if (btn.dataset.cam) {
        this.render3d.setCameraPreset(btn.dataset.cam);
      }
    });

    // Mobile Bottom Dock
    for (const btn of this.dom.dockBtns) {
      btn.addEventListener('click', () => {
        const action = btn.dataset.dock;
        if (action === 'select') {
          this.setTool({ mode: 'select', subType: null });
          this.closeMobileSheet();
          this._updateDockActive('select');
        } else if (action === 'build' || action === 'furniture' || action === 'plan') {
          const alreadyOpen = this.dom.sidePanel.classList.contains('open') && this.activeTab === action;
          if (alreadyOpen) {
            this.closeMobileSheet();
          } else {
            this.setTab(action);
            this.openMobileSheet();
          }
          this._updateDockActive(action);
        } else if (action === 'autofill') {
          this.closeMobileSheet();
          if (this.selection?.kind === 'room') {
            this.autoFillSelectedRoom();
          } else {
            this.autoFillHouse();
          }
        }
      });
    }

    // Modal close
    this.dom.btnModalClose.addEventListener('click', () => this.closeModal());
    this.dom.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.dom.modalBackdrop) this.closeModal();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) this.redo();
        else this.undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        this.redo();
      } else if (e.key === 'Escape') {
        this.setTool({ mode: 'select', subType: null });
        this.closeModal();
      } else if (e.key.toLowerCase() === 'r' && this.selection?.kind === 'furniture') {
        this.rotateSelectedFurniture(90);
      } else if (e.key.toLowerCase() === 'r' && this.selection?.kind === 'door') {
        this.cycleSelectedDoorOrientation();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && this.selection) {
        e.preventDefault();
        this.deleteSelection();
      } else if (this.viewMode === '3d' && !e.metaKey && !e.ctrlKey && ['q', 'e'].includes(e.key.toLowerCase())) {
        this.render3d.rotateBy(e.key.toLowerCase() === 'q' ? Math.PI / 4 : -Math.PI / 4);
      } else if (this.viewMode === '3d' && !e.metaKey && !e.ctrlKey && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        const k = e.key.toLowerCase();
        const step = 60;
        if (k === 'w' || k === 'arrowup') this.render3d.panBy(0, step);
        else if (k === 's' || k === 'arrowdown') this.render3d.panBy(0, -step);
        else if (k === 'a' || k === 'arrowleft') this.render3d.panBy(step, 0);
        else this.render3d.panBy(-step, 0);
      } else if (e.key === '2') {
        this.setViewMode('2d');
      } else if (e.key === '3') {
        this.setViewMode('3d');
      }
    });

    window.addEventListener('resize', () => {
      this.editor2d.resize();
      this.render3d.resize();
    });
  }

  // ---------------------------------------------------------------------------
  // State Mutations & History
  // ---------------------------------------------------------------------------
  _pushHistory(snapshot = null) {
    this.undoStack.push(snapshot || clonePlan(this.plan));
    if (this.undoStack.length > 40) this.undoStack.shift();
    this.redoStack = [];
    this._updateUndoRedoButtons();
  }

  undo() {
    if (this.undoStack.length === 0) return;
    this.redoStack.push(clonePlan(this.plan));
    this.plan = this.undoStack.pop();
    this.selection = null;
    this._syncAfterChange(false);
    this._renderPanelBody();
    this.notify('Undid last change');
  }

  redo() {
    if (this.redoStack.length === 0) return;
    this.undoStack.push(clonePlan(this.plan));
    this.plan = this.redoStack.pop();
    this.selection = null;
    this._syncAfterChange(false);
    this._renderPanelBody();
    this.notify('Redid change');
  }

  _updateUndoRedoButtons() {
    this.dom.btnUndo.disabled = this.undoStack.length === 0;
    this.dom.btnRedo.disabled = this.redoStack.length === 0;
  }

  _syncAfterChange(refit = false) {
    this.editor2d.options.buildDepth = this._buildDepth();
    this.render3d.setBuildDepth(this._buildDepth());
    this._persistActive();
    this._updateHeaderStats();
    this._updateUndoRedoButtons();
    this.editor2d.setPlan(this.plan, refit);
    this.editor2d.setSelection(this.selection);
    if (this.viewMode === '3d') {
      this.render3d.setSelection(this.selection);
      this.render3d.rebuild(this.plan, refit);
    }
    this._renderInspector();
  }

  _renderAll(refit = false) {
    this._renderPanelBody();
    this._syncAfterChange(refit);
  }

  computeStats() {
    let beds = 0;
    let baths = 0;
    let livingSqFt = 0;
    let garageSqFt = 0;
    for (const r of this.plan.rooms) {
      const spec = ROOM_TYPES[r.type] || ROOM_TYPES.living;
      const area = r.w * r.h;
      if (spec.countsAsBed) beds += 1;
      if (spec.countsAsBath) baths += spec.bathValue ?? 1;
      if (spec.livingSpace) livingSqFt += area;
      else if (r.type === 'garage') garageSqFt += area;
    }
    return {
      beds,
      baths,
      livingSqFt: Math.round(livingSqFt),
      garageSqFt: Math.round(garageSqFt),
    };
  }

  _updateHeaderStats() {
    const s = this.computeStats();
    this.dom.statBeds.textContent = `${s.beds} Bed`;
    this.dom.statBaths.textContent = `${s.baths} Bath`;
    this.dom.statSqft.textContent = `${s.livingSqFt.toLocaleString()} sf`;
    this.dom.planNamePill.textContent = this.plan.meta?.name || 'Custom Plan';
    this.dom.btnPlanHint.hidden = this.plan.meta?.proposalId !== 'original' || this.tool.mode !== 'select';
  }

  // ---------------------------------------------------------------------------
  // View / Tab / Tool Controls
  // ---------------------------------------------------------------------------
  setViewMode(mode) {
    this.viewMode = mode;
    const is3d = mode === '3d';
    this.dom.btnView2d.classList.toggle('active', !is3d);
    this.dom.btnView2d.setAttribute('aria-selected', String(!is3d));
    this.dom.btnView3d.classList.toggle('active', is3d);
    this.dom.btnView3d.setAttribute('aria-selected', String(is3d));

    this.dom.canvas2d.hidden = is3d;
    this.dom.viewport3d.hidden = !is3d;
    this.dom.hud2d.hidden = is3d;
    this.dom.hud3d.hidden = !is3d;

    this._renderBuildBar();
    if (this.activeTab === 'plan') this._renderPanelBody();
    if (is3d) {
      this.render3d.setActive(true);
      this.render3d.rebuild(this.plan, true);
    } else {
      this.render3d.setActive(false);
      this.editor2d.resize();
      this.editor2d.render();
    }
  }

  setTab(tab) {
    this.activeTab = tab;
    for (const btn of this.dom.panelTabs) {
      const isAct = btn.dataset.tab === tab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    }
    this._renderPanelBody();
  }

  setTool(tool) {
    this.tool = tool;
    this.editor2d.setTool(tool);

    this.render3d.setTool(tool);
    this._renderBuildBar();
    this.dom.btnPlanHint.hidden = this.plan.meta?.proposalId !== 'original' || tool.mode !== 'select';

    if (tool.mode === 'select') {
      this.dom.toolBanner.hidden = true;
    } else {
      let msg = 'Tap canvas to place';
      if (tool.mode === 'room') {
        const label = ROOM_TYPES[tool.subType]?.label || 'Room';
        msg = `Adding ${label}: drag on the ground to draw it, or tap to drop one`;
      } else if (tool.mode === 'wall') {
        msg = `Drawing ${tool.subType === 'exterior' ? 'Exterior' : 'Interior'} Wall: Drag start to end`;
      } else if (tool.mode === 'door') {
        msg = `Placing ${DOOR_TYPES[tool.subType]?.label || 'Door'}: Tap any wall`;
      } else if (tool.mode === 'window') {
        msg = `Placing ${WINDOW_TYPES[tool.subType]?.label || 'Window'}: Tap any wall`;
      } else if (tool.mode === 'furniture') {
        msg = `Placing ${FURNITURE_BY_ID[tool.subType]?.name || 'Item'}: Tap anywhere in a room`;
      } else if (tool.mode === 'delete') {
        msg = 'Delete: tap a room, wall, door, window or item';
      }
      this.dom.toolBannerText.textContent = msg;
      this.dom.toolBanner.hidden = false;
      this.closeMobileSheet();
    }
    this._renderPanelBody();
  }

  setSelection(sel) {
    if (sel && this.tool.mode === 'delete') {
      this.selection = sel;
      this.deleteSelection();
      return;
    }
    this.selection = sel;
    this.editor2d.setSelection(sel);
    if (this.viewMode === '3d') {
      this.render3d.setSelection(sel);
    }
    this._renderInspector();
  }

  openMobileSheet() {
    this.dom.sidePanel.classList.add('open');
  }

  closeMobileSheet() {
    this.dom.sidePanel.classList.remove('open');
  }

  _updateDockActive(key) {
    for (const b of this.dom.dockBtns) {
      b.classList.toggle('active', b.dataset.dock === key);
    }
  }

  // ---------------------------------------------------------------------------
  // Plan Editing Actions
  // ---------------------------------------------------------------------------
  addRoom(x, y, w, h, roomType) {
    const depth = this._buildDepth();
    if (!isRoomAllowed({ x, y, w, h, type: roomType }, depth)) {
      this.notify(whyNotAllowed({ x, y, w, h, type: roomType }, depth), 4200);
      return;
    }
    this._pushHistory();
    const spec = ROOM_TYPES[roomType] || ROOM_TYPES.bedroom;
    const room = {
      id: uid('r'),
      name: spec.label,
      type: roomType,
      x,
      y,
      w,
      h,
      floor: spec.floor,
      isNew: true,
    };
    this.plan.rooms.push(room);

    // Walls come with the room automatically (and follow it when it moves)
    rebuildAutoWalls(this.plan);

    this.selection = { kind: 'room', id: room.id };
    this._syncAfterChange(false);
    this.notify(`Added ${room.name} (${w}′ × ${h}′). Draw another, or press Esc when you’re done.`);
  }

  _buildDepth() {
    return this.plan.meta?.planner?.maxDepth || this.plannerDepth || DEFAULT_PLANNER_OPTIONS.maxDepth;
  }

  // Move / resize a room from the 3D view (walls and doors follow it)
  setRoomRect(id, rect) {
    const r = this.plan.rooms.find((rm) => rm.id === id);
    if (!r) return;
    const depth = this._buildDepth();
    if (!isRoomAllowed({ ...rect, type: r.type }, depth)) {
      this.notify(whyNotAllowed({ ...rect, type: r.type }, depth), 4200);
      return;
    }
    this._pushHistory();
    const from = { x: r.x, y: r.y, w: r.w, h: r.h };
    const moved = rect.w === r.w && rect.h === r.h;
    if (moved) {
      const dx = rect.x - r.x;
      const dy = rect.y - r.y;
      for (const f of this.plan.furniture) {
        if (f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h) {
          f.x += dx;
          f.y += dy;
        }
      }
    }
    Object.assign(r, rect);
    rebuildAutoWalls(this.plan, { moves: [{ from, to: { ...rect } }] });
    this.selection = { kind: 'room', id };
    this._syncAfterChange(false);
    this.notify(moved ? `Moved ${r.name}` : `${r.name} is now ${r.w}\u2032 × ${r.h}\u2032`);
  }

  moveFurniture(id, x, y) {
    const f = this.plan.furniture.find((it) => it.id === id);
    if (!f) return;
    this._pushHistory();
    f.x = x;
    f.y = y;
    this.selection = { kind: 'furniture', id };
    this._syncAfterChange(false);
  }

  // ---------------------------------------------------------------------------
  // Build bar (tool row + item tray), like a game's build mode
  // ---------------------------------------------------------------------------
  _renderBuildBar() {
    const tools = [
      ['select', '↖', 'Select', 'Select & move (drag a room to move it, drag its arrows to resize)'],
      ['room', '▢', 'Room', 'Draw a room: drag on the ground'],
      ['wall', '▮', 'Wall', 'Draw a wall'],
      ['door', '⌂', 'Door', 'Place a door on a wall'],
      ['window', '◫', 'Window', 'Place a window on a wall'],
      ['furniture', '🛋', 'Furnish', 'Place furniture'],
      ['delete', '✕', 'Delete', 'Remove a room, wall, door, window or item'],
    ];
    const defaults = { room: 'bedroom', wall: 'interior', door: 'interior', window: 'standard', furniture: 'bed_queen' };
    const toolsEl = this.dom.buildTools;
    toolsEl.replaceChildren(
      ...tools.map(([mode, ico, label, title]) =>
        el(
          'button',
          {
            type: 'button',
            className: `bt-btn${this.tool.mode === mode ? ' active' : ''}${mode === 'delete' ? ' danger' : ''}`,
            title,
            'aria-pressed': String(this.tool.mode === mode),
            dataset: { tool: mode },
            onClick: () => {
              if (mode === 'select') this.setTool({ mode: 'select', subType: null });
              else {
                const keep = this.tool.mode === mode ? this.tool.subType : this.lastSubType?.[mode];
                this.setTool({ mode, subType: mode === 'delete' ? null : keep || defaults[mode] });
              }
            },
          },
          [el('span', { className: 'bt-ico', text: ico }), el('span', { className: 'bt-label', text: label })]
        )
      ),
      el('span', { className: 'bt-sep' }),
      el('button', { type: 'button', className: 'bt-btn small', title: 'Rotate view left (Q)', onClick: () => this.render3d.rotateBy(Math.PI / 4), dataset: { cam: 'left' } }, [el('span', { className: 'bt-ico', text: '⟲' }), el('span', { className: 'bt-label', text: 'Q' })]),
      el('button', { type: 'button', className: 'bt-btn small', title: 'Rotate view right (E)', onClick: () => this.render3d.rotateBy(-Math.PI / 4), dataset: { cam: 'right' } }, [el('span', { className: 'bt-ico', text: '⟳' }), el('span', { className: 'bt-label', text: 'E' })])
    );
    for (const b of toolsEl.querySelectorAll('[data-cam]')) b.hidden = this.viewMode !== '3d';
    toolsEl.querySelector('.bt-sep').hidden = this.viewMode !== '3d';

    // Item tray for the active tool
    const tray = this.dom.buildTray;
    const mode = this.tool.mode;
    let items = [];
    if (mode === 'room') {
      items = Object.values(ROOM_TYPES)
        .filter((rt) => rt.id !== 'garage')
        .map((rt) => ({ id: rt.id, title: rt.label, sub: `${rt.defaultW}′ × ${rt.defaultH}′`, swatch: rt.fill2d, border: rt.stroke2d }));
    } else if (mode === 'wall') {
      items = [
        { id: 'exterior', title: 'Outside wall', sub: 'thick', swatch: '#64707D' },
        { id: 'interior', title: 'Inside wall', sub: 'thin', swatch: '#B9B2A6' },
      ];
    } else if (mode === 'door') {
      items = Object.values(DOOR_TYPES).map((d) => ({ id: d.id, title: d.label, sub: `${d.width}′`, swatch: d.color }));
    } else if (mode === 'window') {
      items = Object.values(WINDOW_TYPES).map((w) => ({ id: w.id, title: w.label, sub: `${w.width}′`, swatch: '#9FC5D4' }));
    } else if (mode === 'furniture') {
      items = FURNITURE_CATALOG.map((f) => ({ id: f.id, title: f.name, sub: `${f.w}′ × ${f.d}′`, swatch: f.color }));
    }
    tray.hidden = items.length === 0;
    tray.replaceChildren(
      ...items.map((it) =>
        el(
          'button',
          {
            type: 'button',
            className: `tray-item${this.tool.subType === it.id ? ' active' : ''}`,
            title: it.title,
            onClick: () => {
              this.lastSubType = { ...(this.lastSubType || {}), [mode]: it.id };
              this.setTool({ mode, subType: it.id });
            },
          },
          [
            (() => {
              const sw = el('span', { className: 'tray-swatch' });
              sw.style.background = it.swatch;
              sw.style.borderColor = it.border || 'rgba(0,0,0,0.12)';
              return sw;
            })(),
            el('span', { className: 'tray-title', text: it.title }),
            el('span', { className: 'tray-sub', text: it.sub }),
          ]
        )
      )
    );
    const act = tray.querySelector('.tray-item.active');
    if (act && typeof act.scrollIntoView === 'function') act.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  addWall(x1, y1, x2, y2, kind) {
    this._pushHistory();
    const wall = { id: uid('w'), x1, y1, x2, y2, kind: kind || 'interior', isNew: true };
    this.plan.walls.push(wall);
    this.selection = { kind: 'wall', id: wall.id };
    this._syncAfterChange(false);
    this.notify(`Added ${wall.kind} wall`);
  }

  placeDoor(wallId, offset, doorType) {
    const wall = this.plan.walls.find((w) => w.id === wallId);
    if (!wall) return;
    const spec = DOOR_TYPES[doorType] || DOOR_TYPES.interior;
    const len = Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1);
    const width = Math.min(spec.width, Math.max(2.0, len - 0.6));
    const clampedOffset = Math.max(width / 2 + 0.2, Math.min(len - width / 2 - 0.2, offset));

    this._pushHistory();
    const door = {
      id: uid('d'),
      wallId,
      offset: Math.round(clampedOffset * 4) / 4,
      width,
      type: doorType,
      swing: 1,
      hinge: -1,
    };
    this.plan.doors.push(door);
    this.selection = { kind: 'door', id: door.id };
    this._syncAfterChange(false);
    this.notify(`Placed ${spec.label}`);
  }

  placeWindow(wallId, offset, winType) {
    const wall = this.plan.walls.find((w) => w.id === wallId);
    if (!wall) return;
    const spec = WINDOW_TYPES[winType] || WINDOW_TYPES.standard;
    const len = Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1);
    const width = Math.min(spec.width, Math.max(2.0, len - 0.6));
    const clampedOffset = Math.max(width / 2 + 0.2, Math.min(len - width / 2 - 0.2, offset));

    this._pushHistory();
    const win = {
      id: uid('win'),
      wallId,
      offset: Math.round(clampedOffset * 4) / 4,
      width,
      type: winType,
    };
    this.plan.windows.push(win);
    this.selection = { kind: 'window', id: win.id };
    this._syncAfterChange(false);
    this.notify(`Placed ${spec.label}`);
  }

  placeFurniture(catalogId, x, y) {
    const spec = FURNITURE_BY_ID[catalogId];
    if (!spec) return;
    this._pushHistory();
    const item = { id: uid('f'), catalogId, x, y, rot: 0 };
    this.plan.furniture.push(item);
    this.selection = { kind: 'furniture', id: item.id };
    this._syncAfterChange(false);
    this.notify(`Placed ${spec.name}`);
  }

  rotateSelectedFurniture(deg = 90) {
    if (this.selection?.kind !== 'furniture') return;
    const f = this.plan.furniture.find((it) => it.id === this.selection.id);
    if (!f) return;
    this._pushHistory();
    f.rot = (f.rot + deg + 360) % 360;
    this._syncAfterChange(false);
  }

  cycleSelectedDoorOrientation() {
    if (this.selection?.kind !== 'door') return;
    const d = this.plan.doors.find((dr) => dr.id === this.selection.id);
    if (!d) return;
    this._pushHistory();
    const curSwing = d.swing >= 0 ? 1 : -1;
    const curHinge = d.hinge === 1 ? 1 : -1;
    // Cycle all 4 orientations: (1,-1) -> (-1,-1) -> (-1,1) -> (1,1)
    if (curSwing === 1 && curHinge === -1) {
      d.swing = -1;
    } else if (curSwing === -1 && curHinge === -1) {
      d.hinge = 1;
    } else if (curSwing === -1 && curHinge === 1) {
      d.swing = 1;
    } else {
      d.hinge = -1;
    }
    this._syncAfterChange(false);
  }

  duplicateSelectedFurniture() {
    if (this.selection?.kind !== 'furniture') return;
    const f = this.plan.furniture.find((it) => it.id === this.selection.id);
    if (!f) return;
    this._pushHistory();
    const copy = { ...f, id: uid('f'), x: f.x + 1.5, y: f.y + 1.5 };
    this.plan.furniture.push(copy);
    this.selection = { kind: 'furniture', id: copy.id };
    this._syncAfterChange(false);
  }

  autoFillSelectedRoom() {
    if (this.selection?.kind !== 'room') return;
    const room = this.plan.rooms.find((r) => r.id === this.selection.id);
    if (!room) return;
    this._pushHistory();
    const v = this.roomAutoFillCount.get(room.id) || 0;
    const count = applyAutoFillToRoom(this.plan, room.id, v);
    this.roomAutoFillCount.set(room.id, v + 1);
    this._syncAfterChange(false);
    this.notify(`Auto-filled ${room.name} with ${count} item${count === 1 ? '' : 's'} (tap again for another layout)`);
  }

  autoFillHouse() {
    this._pushHistory();
    const count = applyAutoFillWholeHouse(this.plan, Math.floor(Math.random() * 4));
    this._syncAfterChange(false);
    this.notify(`Auto-filled entire house with ${count} furniture pieces!`);
  }

  clearFurnitureInSelectedRoom() {
    if (this.selection?.kind !== 'room') return;
    const room = this.plan.rooms.find((r) => r.id === this.selection.id);
    if (!room) return;
    this._pushHistory();
    this.plan.furniture = this.plan.furniture.filter(
      (f) => !(f.x >= room.x && f.x <= room.x + room.w && f.y >= room.y && f.y <= room.y + room.h)
    );
    this._syncAfterChange(false);
    this.notify(`Cleared furniture in ${room.name}`);
  }

  deleteSelection() {
    if (!this.selection) return;
    const { kind, id } = this.selection;
    this._pushHistory();
    if (kind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === id);
      this.plan.rooms = this.plan.rooms.filter((rm) => rm.id !== id);
      if (r) {
        if (r.isNew) {
          this.plan.furniture = this.plan.furniture.filter((f) => !(f.x > r.x && f.x < r.x + r.w && f.y > r.y && f.y < r.y + r.h));
        }
        rebuildAutoWalls(this.plan, { moves: [{ from: { x: r.x, y: r.y, w: r.w, h: r.h }, to: null }] });
      }
    } else if (kind === 'wall') {
      const w = this.plan.walls.find((wl) => wl.id === id);
      if (w?.auto) {
        // Knocking out a room's wall makes an opening that stays open (open plan)
        this.plan.removedWalls = [...(this.plan.removedWalls || []), { x1: w.x1, y1: w.y1, x2: w.x2, y2: w.y2 }];
      }
      this.plan.walls = this.plan.walls.filter((w) => w.id !== id);
      this.plan.doors = this.plan.doors.filter((d) => d.wallId !== id);
      this.plan.windows = this.plan.windows.filter((win) => win.wallId !== id);
    } else if (kind === 'door') {
      this.plan.doors = this.plan.doors.filter((d) => d.id !== id);
    } else if (kind === 'window') {
      this.plan.windows = this.plan.windows.filter((win) => win.id !== id);
    } else if (kind === 'furniture') {
      this.plan.furniture = this.plan.furniture.filter((f) => f.id !== id);
    }
    this.selection = null;
    this._syncAfterChange(false);
    this.notify('Deleted item');
  }

  loadProposal(proposalId) {
    if (!this.workingDraftBackup && this.plan.meta?.proposalId !== proposalId) {
      this.workingDraftBackup = clonePlan(this.plan);
    }
    this._pushHistory();
    this.plan = buildProposalWithBonus(proposalId, 'none');
    this.lastReport = null;
    this.selection = null;
    this._renderAll(true);
    this.closeMobileSheet();
    this.notify(`Loaded: ${this.plan.meta.name}`);
  }

  loadOriginalHouse() {
    this._pushHistory();
    this.plan = createOriginalHousePlan();
    this.selection = null;
    this._renderAll(true);
    this.notify('Loaded Original Current House layout');
  }

  // ---------------------------------------------------------------------------
  // Sidebar Rendering (Build / Furniture / Ideas)
  // ---------------------------------------------------------------------------
  _renderPanelBody() {
    const body = this.dom.panelBody;
    body.replaceChildren();

    if (this.activeTab === 'build') {
      this._renderBuildTab(body);
    } else if (this.activeTab === 'furniture') {
      this._renderFurnitureTab(body);
    } else {
      this._renderPlanTab(body);
    }
  }

  _renderBuildTab(container) {
    const tip = (k, t) => el('li', {}, [el('kbd', { text: k }), el('span', { text: t })]);
    container.appendChild(
      el('div', { className: 'section-block' }, [
        el('h3', { className: 'plan-heading', text: 'Build by hand' }),
        el('p', { className: 'section-hint', text: 'Use the build bar at the bottom of the view, in 3D or 2D. Rooms bring their own walls, and walls follow when you move or resize a room.' }),
        el('ol', { className: 'howto' }, [
          el('li', { text: 'Room: pick a room type, then drag on the ground. Green means OK; red means that spot isn’t allowed.' }),
          el('li', { text: 'Select: click a room to select it. Drag it to move it. Drag its orange arrows to push or pull a wall.' }),
          el('li', { text: 'Door / Window: hover a wall and a preview snaps on. Click to place.' }),
          el('li', { text: 'Furnish: pick an item and click to drop it. Press R to rotate the selected item.' }),
          el('li', { text: 'Delete: click a room, wall, door, window or item to remove it. Knock out a wall between new rooms for an open plan.' }),
        ]),
      ])
    );
    container.appendChild(
      el('div', { className: 'section-block' }, [
        el('h3', { className: 'section-title', text: 'Keys (3D view)' }),
        el('ul', { className: 'keys' }, [
          tip('Q / E', 'rotate the view'),
          tip('W A S D', 'move around'),
          tip('Scroll', 'zoom'),
          tip('Right-drag', 'pan'),
          tip('Ctrl+Z', 'undo'),
          tip('Esc', 'back to Select'),
        ]),
      ])
    );
    container.appendChild(
      el('button', { type: 'button', className: 'quick-action-btn', text: '✨ Auto-Fill furniture in every room', onClick: () => this.autoFillHouse() })
    );
  }

  _renderFurnitureTab(container) {
    const search = el('input', {
      type: 'search',
      className: 'search-input',
      placeholder: 'Search sofa, island, king bed…',
      value: this.furnitureSearch,
      onInput: (e) => {
        this.furnitureSearch = e.target.value;
        this._renderFurnitureList(listWrap);
      },
    });

    const pills = el(
      'div',
      { className: 'pill-row' },
      FURNITURE_CATEGORIES.map((cat) =>
        el('button', {
          type: 'button',
          className: `filter-pill${this.furnitureCategory === cat.id ? ' active' : ''}`,
          text: cat.label,
          onClick: () => {
            this.furnitureCategory = cat.id;
            this._renderPanelBody();
          },
        })
      )
    );

    const listWrap = el('div', { className: 'tool-grid' });
    this._renderFurnitureList(listWrap);

    container.appendChild(
      el('div', { className: 'section-block' }, [
        el('button', {
          type: 'button',
          className: 'quick-action-btn',
          text: this.selection?.kind === 'room' ? '✨ Auto-Fill Selected Room' : '✨ Auto-Fill Whole House',
          onClick: () => {
            if (this.selection?.kind === 'room') this.autoFillSelectedRoom();
            else this.autoFillHouse();
          },
        }),
        search,
        pills,
        el('p', { className: 'section-hint', text: 'Pick an item, then tap any spot on the 2D plan to place it.' }),
        listWrap,
      ])
    );
  }

  _renderFurnitureList(listWrap) {
    listWrap.replaceChildren();
    const q = this.furnitureSearch.trim().toLowerCase();
    const items = FURNITURE_CATALOG.filter((it) => {
      if (this.furnitureCategory !== 'all' && it.category !== this.furnitureCategory) return false;
      if (q && !it.name.toLowerCase().includes(q) && !it.category.includes(q)) return false;
      return true;
    });

    if (items.length === 0) {
      listWrap.appendChild(el('p', { className: 'section-hint', text: 'No matching furniture.' }));
      return;
    }

    for (const item of items) {
      const active = this.tool.mode === 'furniture' && this.tool.subType === item.id;
      listWrap.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: `tool-card${active ? ' active' : ''}`,
            onClick: () => this.setTool({ mode: 'furniture', subType: item.id }),
          },
          [
            el('span', { className: 'tool-card-title', text: item.name }),
            el('span', { className: 'tool-card-meta', text: `${item.w}' × ${item.d}'` }),
          ]
        )
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Step 1 · Plan: pick what you want, get a buildable backyard layout instantly
  // ---------------------------------------------------------------------------
  _plannerOptions() {
    return normalizeOptions(this.plan.meta?.planner || { ...DEFAULT_PLANNER_OPTIONS, maxDepth: this.plannerDepth || DEFAULT_PLANNER_OPTIONS.maxDepth });
  }

  applyPlanner(patch) {
    const opts = normalizeOptions({ ...this._plannerOptions(), ...patch });
    this.plannerDepth = opts.maxDepth;
    const handEdited = this.lastGeneratedJson && JSON.stringify(this.plan) !== this.lastGeneratedJson;
    const { plan, report } = generateAddition(opts);
    this._pushHistory();
    this.plan = plan;
    this.lastReport = report;
    this.lastGeneratedJson = JSON.stringify(plan);
    this.selection = null;
    this.editor2d.setOptions({ buildDepth: opts.maxDepth });
    this._syncAfterChange(true);
    this._renderPanelBody();
    if (handEdited) this.notify('Rebuilt the addition. Your hand edits were replaced (Undo brings them back).', 4200);
  }

  _renderPlanTab(container) {
    const opts = this._plannerOptions();
    const isPlannerPlan = this.plan.meta?.proposalId === 'planner' || this.plan.meta?.proposalId === 'original';
    const report = isPlannerPlan ? this.lastReport || generateAddition(opts).report : null;
    const stats = this.computeStats();

    container.appendChild(
      el('div', { className: 'plan-intro' }, [
        el('h3', { className: 'plan-heading', text: 'What do you want to add?' }),
        el('p', { className: 'section-hint', text: `Your house today: ${CURRENT_BEDS} bed · ${CURRENT_BATHS} bath. Pick what you want and the plan updates right away. Additions only go into the backyard (the green area).` }),
      ])
    );

    const stepper = (label, hint, value, min, max, step, onChange, fmt = (v) => String(v), deltaLabel = '') =>
      el('div', { className: 'plan-row' }, [
        el('div', { className: 'plan-row-text' }, [
          el('span', { className: 'plan-row-label', text: label }),
          el('span', { className: 'plan-row-hint', text: hint }),
        ]),
        el('div', { className: 'stepper' }, [
          el('button', { type: 'button', className: 'stepper-btn', 'aria-label': `Fewer ${label.toLowerCase()}`, disabled: value <= min, onClick: () => onChange(Math.max(min, value - step)) }, '−'),
          el('span', { className: 'stepper-value', 'aria-live': 'polite', text: fmt(value) }),
          el('button', { type: 'button', className: 'stepper-btn', 'aria-label': `More ${label.toLowerCase()}`, disabled: value >= max, onClick: () => onChange(Math.min(max, value + step)) }, '+'),
        ]),
        deltaLabel ? el('span', { className: 'plan-delta', text: deltaLabel }) : null,
      ]);

    const addBeds = opts.beds - CURRENT_BEDS;
    const addBaths = opts.baths - CURRENT_BATHS;
    const fmtBath = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
    container.appendChild(
      el('div', { className: 'plan-card' }, [
        stepper('Bedrooms', 'total, after the addition', opts.beds, CURRENT_BEDS, 6, 1, (v) => this.applyPlanner({ beds: v }), String, addBeds ? `+${addBeds} new` : 'no change'),
        stepper('Bathrooms', '.5 = half bath (toilet + sink)', opts.baths, CURRENT_BATHS, 4, 0.5, (v) => this.applyPlanner({ baths: v }), fmtBath, addBaths ? `+${fmtBath(addBaths)} new` : 'no change'),
      ])
    );

    // Laundry choice as big tappable options
    const laundryChoices = [
      ['none', 'No laundry', 'Keep things as they are'],
      ['addition', 'Laundry room', 'A 6\u2032-deep room in the addition'],
      ['closet', 'Hall closet', 'Turn the small hall closet into laundry'],
      ['garage', 'In the garage', 'Washer & dryer on the back wall'],
    ];
    container.appendChild(
      el('div', { className: 'plan-card' }, [
        el('span', { className: 'plan-row-label', text: 'Laundry' }),
        el(
          'div',
          { className: 'choice-grid' },
          laundryChoices.map(([val, title, sub]) =>
            el(
              'button',
              {
                type: 'button',
                className: `choice-btn${opts.laundry === val ? ' active' : ''}`,
                'aria-pressed': String(opts.laundry === val),
                onClick: () => this.applyPlanner({ laundry: val }),
              },
              [el('span', { className: 'choice-title', text: title }), el('span', { className: 'choice-sub', text: sub })]
            )
          )
        ),
        el('label', { className: 'check-row' }, [
          el('input', { type: 'checkbox', checked: opts.office, onChange: (e) => this.applyPlanner({ office: e.target.checked }) }),
          el('span', { text: 'Add a home office too' }),
        ]),
      ])
    );

    // Back patio ideas (laid out behind the house or the new addition, around the shed and trees)
    container.appendChild(
      el('div', { className: 'plan-card' }, [
        el('div', { className: 'plan-row-text' }, [
          el('span', { className: 'plan-row-label', text: 'Back patio' }),
          el('span', { className: 'plan-row-hint', text: 'Pick one to see it in your yard. It goes behind the addition, around the shed.' }),
        ]),
        el(
          'div',
          { className: 'patio-grid' },
          [
            el(
              'button',
              {
                type: 'button',
                className: `patio-card none${opts.patio === 'none' ? ' active' : ''}`,
                'aria-pressed': String(opts.patio === 'none'),
                onClick: () => this.applyPlanner({ patio: 'none' }),
              },
              [el('span', { className: 'choice-title', text: 'No new patio' }), el('span', { className: 'choice-sub', text: 'Keep the yard as it is' })]
            ),
            ...PATIO_IDEAS.map((p) =>
              el(
                'button',
                {
                  type: 'button',
                  className: `patio-card${opts.patio === p.id ? ' active' : ''}`,
                  'aria-pressed': String(opts.patio === p.id),
                  onClick: () => this.applyPlanner({ patio: p.id }),
                },
                [
                  el('span', { className: 'choice-title', text: p.title }),
                  el('span', { className: 'choice-sub', text: p.blurb }),
                  el('span', { className: 'patio-tags' }, p.tags.map((t) => el('span', { className: 'metric-tag', text: t }))),
                ]
              )
            ),
          ]
        ),
      ])
    );

    // Result
    if (report) {
      const resultKids = [];
      if (report.depth > 0) {
        resultKids.push(
          el('div', { className: `fit-badge ${report.fits ? 'ok' : 'bad'}`, text: report.fits ? '✓ Fits in your backyard' : '⚠ Too deep for your backyard' }),
          el('p', { className: 'result-line', text: `Addition: ${report.width}\u2032 wide × ${report.depth}\u2032 deep · +${report.addedSqFt} sq ft` }),
          el('p', { className: 'result-line strong', text: `Result: ${stats.beds} bed · ${fmtBath(stats.baths)} bath · ${stats.livingSqFt.toLocaleString()} sq ft` }),
          el('ul', { className: 'result-rooms' }, report.roomsAdded.map((r) => el('li', { text: `${r.name} — ${r.w}\u2032 × ${r.h}\u2032` })))
        );
        if (!report.fits) {
          resultKids.push(el('p', { className: 'result-warn', text: `This needs ${report.depth}\u2032 of backyard, but your limit is ${report.maxDepth}\u2032. Try one of these:` }));
          const fixes = el('div', { className: 'fix-row' });
          if (opts.laundry === 'addition') {
            fixes.appendChild(el('button', { type: 'button', className: 'fix-btn', text: 'Move laundry to the garage', onClick: () => this.applyPlanner({ laundry: 'garage' }) }));
          }
          if (opts.office) {
            fixes.appendChild(el('button', { type: 'button', className: 'fix-btn', text: 'Skip the office', onClick: () => this.applyPlanner({ office: false }) }));
          }
          fixes.appendChild(el('button', { type: 'button', className: 'fix-btn', text: `My lot allows ${Math.ceil(report.depth)}\u2032`, onClick: () => this.applyPlanner({ maxDepth: Math.ceil(report.depth) }) }));
          resultKids.push(fixes);
        }
      } else if (opts.laundry !== 'none' || report.patio) {
        resultKids.push(el('div', { className: 'fit-badge ok', text: report.patio ? '✓ Patio fits in your backyard' : '✓ No addition needed' }));
      } else {
        resultKids.push(el('p', { className: 'section-hint', text: 'This is your house as it is today. Add a bedroom, a bathroom or laundry above to see the addition.' }));
      }
      for (const n of report.notes) resultKids.push(el('p', { className: 'result-note', text: n }));
      container.appendChild(el('div', { className: 'plan-card result-card' }, resultKids));
    } else {
      container.appendChild(
        el('div', { className: 'plan-card result-card' }, [
          el('p', { className: 'section-hint', text: 'You are looking at a hand-edited or ready-made layout. Change anything above to start a fresh plan from your current house.' }),
        ])
      );
    }

    // Next steps
    container.appendChild(
      el('div', { className: 'next-steps' }, [
        el('button', {
          type: 'button',
          className: 'idea-apply-btn',
          text: this.viewMode === '3d' ? 'See the 2D blueprint' : 'See it in 3D',
          onClick: () => {
            this.setViewMode(this.viewMode === '3d' ? '2d' : '3d');
            this._renderPanelBody();
            this.closeMobileSheet();
          },
        }),
        el('button', { type: 'button', className: 'secondary-wide-btn', text: 'Build or change rooms by hand →', onClick: () => { this.setTab('build'); this.setTool({ mode: 'room', subType: 'bedroom' }); } }),
      ])
    );

    // Backyard limit (lot setback)
    container.appendChild(
      el('div', { className: 'plan-card subtle' }, [
        stepper('Backyard limit', 'how far back your lot lets you build', opts.maxDepth, 8, 40, 1, (v) => this.applyPlanner({ maxDepth: v }), (v) => `${v}\u2032`),
      ])
    );

    // Ready-made designer layouts (backyard-only)
    const rear = ADDITION_PROPOSALS.filter((p) => p.direction === 'north');
    const det = el('details', { className: 'premade' }, [
      el('summary', { text: 'Or start from a designer layout (3 bed / 2 bath + bigger kitchen)' }),
      ...rear.map((p) =>
        el('article', { className: `idea-card${this.plan.meta?.proposalId === p.id ? ' active' : ''}` }, [
          el('div', { className: 'idea-head' }, [el('h4', { className: 'idea-title', text: p.title })]),
          el('div', { className: 'idea-metrics' }, [
            el('span', { className: 'metric-tag', text: `+${p.addedSqFt} sf` }),
            el('span', { className: 'metric-tag', text: '3 Bed · 2 Bath' }),
          ]),
          el('p', { className: 'idea-desc', text: p.summary }),
          el('button', { type: 'button', className: 'idea-apply-btn', text: 'Use this layout', onClick: () => this.loadProposal(p.id) }),
        ])
      ),
    ]);
    container.appendChild(det);

    container.appendChild(
      el('button', {
        type: 'button',
        className: 'idea-revert-btn',
        text: '↩ Start over from my current house',
        onClick: () => this.applyPlanner({ ...DEFAULT_PLANNER_OPTIONS, maxDepth: opts.maxDepth }),
      })
    );
  }

  // ---------------------------------------------------------------------------
  // Contextual Selection Inspector
  // ---------------------------------------------------------------------------
  _renderInspector() {
    const box = this.dom.inspector;
    box.replaceChildren();
    if (!this.selection) {
      box.hidden = true;
      return;
    }

    const { kind, id } = this.selection;

    const head = (title, sub) =>
      el('div', { className: 'insp-head' }, [
        el('div', {}, [
          el('h3', { className: 'insp-title', text: title }),
          el('p', { className: 'insp-sub', text: sub }),
        ]),
        el('button', {
          type: 'button',
          className: 'insp-close',
          text: '✕',
          'aria-label': 'Close inspector',
          onClick: () => this.setSelection(null),
        }),
      ]);

    if (kind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === id);
      if (!r) {
        box.hidden = true;
        return;
      }
      const area = Math.round(r.w * r.h);

      const nameInput = el('input', {
        type: 'text',
        className: 'insp-input',
        value: r.name,
        maxlength: '32',
        onChange: (e) => {
          this._pushHistory();
          r.name = e.target.value.trim() || 'Room';
          this._syncAfterChange(false);
        },
      });

      const typeSelect = el(
        'select',
        {
          className: 'insp-select',
          onChange: (e) => {
            this._pushHistory();
            r.type = e.target.value;
            r.floor = ROOM_TYPES[r.type]?.floor || r.floor;
            rebuildAutoWalls(this.plan);
            this._syncAfterChange(false);
          },
        },
        Object.values(ROOM_TYPES).map((rt) =>
          el('option', { value: rt.id, text: rt.label, selected: r.type === rt.id })
        )
      );

      const floorSelect = el(
        'select',
        {
          className: 'insp-select',
          onChange: (e) => {
            this._pushHistory();
            r.floor = e.target.value;
            this._syncAfterChange(false);
          },
        },
        Object.entries(FLOOR_MATERIALS).map(([fk, fv]) =>
          el('option', { value: fk, text: fv.label, selected: (r.floor || 'hardwood') === fk })
        )
      );

      box.appendChild(head(r.name, `${r.w}' × ${r.h}' · ${area} sq ft`));
      box.appendChild(
        el('button', {
          type: 'button',
          className: 'insp-btn primary',
          text: '✨ Auto-Fill Furniture',
          onClick: () => this.autoFillSelectedRoom(),
        })
      );
      box.appendChild(el('div', { className: 'insp-field' }, [el('label', { className: 'insp-label', text: 'Room Name' }), nameInput]));
      box.appendChild(
        el('div', { className: 'insp-grid-2' }, [
          el('div', { className: 'insp-field' }, [el('label', { className: 'insp-label', text: 'Type' }), typeSelect]),
          el('div', { className: 'insp-field' }, [el('label', { className: 'insp-label', text: 'Floor' }), floorSelect]),
        ])
      );
      box.appendChild(
        el('div', { className: 'insp-grid-2' }, [
          el('button', {
            type: 'button',
            className: 'insp-btn',
            text: 'Clear Items',
            onClick: () => this.clearFurnitureInSelectedRoom(),
          }),
          el('button', {
            type: 'button',
            className: 'insp-btn danger',
            text: 'Delete Room',
            onClick: () => this.deleteSelection(),
          }),
        ])
      );
      box.hidden = false;
      return;
    }

    if (kind === 'furniture') {
      const f = this.plan.furniture.find((it) => it.id === id);
      const spec = f ? FURNITURE_BY_ID[f.catalogId] : null;
      if (!f || !spec) {
        box.hidden = true;
        return;
      }
      box.appendChild(head(spec.name, `${spec.w}' × ${spec.d}' · Rotation ${f.rot}°`));
      box.appendChild(
        el('div', { className: 'insp-grid-2' }, [
          el('button', {
            type: 'button',
            className: 'insp-btn primary',
            text: '↻ Rotate 90°',
            onClick: () => this.rotateSelectedFurniture(90),
          }),
          el('button', {
            type: 'button',
            className: 'insp-btn',
            text: 'Duplicate',
            onClick: () => this.duplicateSelectedFurniture(),
          }),
        ])
      );
      box.appendChild(
        el('button', {
          type: 'button',
          className: 'insp-btn danger',
          text: 'Delete Item',
          onClick: () => this.deleteSelection(),
        })
      );
      box.hidden = false;
      return;
    }

    if (kind === 'wall') {
      const w = this.plan.walls.find((wl) => wl.id === id);
      if (!w) {
        box.hidden = true;
        return;
      }
      const len = Math.hypot(w.x2 - w.x1, w.y2 - w.y1).toFixed(1);
      box.appendChild(head(`${w.kind === 'exterior' ? 'Exterior' : 'Interior'} Wall`, `Length: ${len}'`));
      box.appendChild(
        el('div', { className: 'insp-grid-2' }, [
          el('button', {
            type: 'button',
            className: 'insp-btn',
            text: w.kind === 'exterior' ? 'Make Interior' : 'Make Exterior',
            onClick: () => {
              this._pushHistory();
              w.kind = w.kind === 'exterior' ? 'interior' : 'exterior';
              this._syncAfterChange(false);
            },
          }),
          el('button', {
            type: 'button',
            className: 'insp-btn danger',
            text: 'Delete Wall',
            onClick: () => this.deleteSelection(),
          }),
        ])
      );
      box.hidden = false;
      return;
    }

    if (kind === 'door') {
      const d = this.plan.doors.find((dr) => dr.id === id);
      if (!d) {
        box.hidden = true;
        return;
      }
      const spec = DOOR_TYPES[d.type] || DOOR_TYPES.interior;
      const styleSelect = el(
        'select',
        {
          className: 'insp-select',
          onChange: (e) => {
            const nextSpec = DOOR_TYPES[e.target.value];
            if (!nextSpec) return;
            this._pushHistory();
            d.type = nextSpec.id;
            const wall = this.plan.walls.find((w) => w.id === d.wallId);
            if (wall) {
              const len = Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1);
              d.width = Math.min(nextSpec.width, Math.max(2.0, len - 0.5));
            } else {
              d.width = nextSpec.width;
            }
            this._syncAfterChange(false);
          },
        },
        Object.values(DOOR_TYPES).map((dt) =>
          el('option', { value: dt.id, text: `${dt.label} (${dt.width}')`, selected: d.type === dt.id })
        )
      );

      box.appendChild(head(spec.label, `Width: ${d.width}' · Drag along or onto any wall`));
      box.appendChild(
        el('div', { className: 'insp-grid-2' }, [
          el('button', {
            type: 'button',
            className: 'insp-btn primary',
            text: '⇅ Flip In / Out',
            onClick: () => {
              this._pushHistory();
              d.swing = d.swing >= 0 ? -1 : 1;
              this._syncAfterChange(false);
            },
          }),
          el('button', {
            type: 'button',
            className: 'insp-btn primary',
            text: '⇄ Flip Hinge',
            onClick: () => {
              this._pushHistory();
              d.hinge = d.hinge === 1 ? -1 : 1;
              this._syncAfterChange(false);
            },
          }),
        ])
      );
      box.appendChild(el('div', { className: 'insp-field' }, [el('label', { className: 'insp-label', text: 'Door Style' }), styleSelect]));
      box.appendChild(
        el('button', {
          type: 'button',
          className: 'insp-btn danger',
          text: 'Delete Door',
          onClick: () => this.deleteSelection(),
        })
      );
      box.hidden = false;
      return;
    }

    if (kind === 'window') {
      const win = this.plan.windows.find((wn) => wn.id === id);
      if (!win) {
        box.hidden = true;
        return;
      }
      const spec = WINDOW_TYPES[win.type] || WINDOW_TYPES.standard;
      box.appendChild(head(spec.label, `Width: ${win.width}' · Drag along wall to slide`));
      box.appendChild(
        el('button', {
          type: 'button',
          className: 'insp-btn danger',
          text: 'Delete Window',
          onClick: () => this.deleteSelection(),
        })
      );
      box.hidden = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Saved Plans & Cloud Sync Modal
  // ---------------------------------------------------------------------------
  openPlansModal() {
    this.dom.modalTitle.textContent = 'Plans & Cloud Sync';
    this._renderPlansModalBody();
    this.dom.modalBackdrop.hidden = false;
  }

  closeModal() {
    this.dom.modalBackdrop.hidden = true;
  }

  _renderPlansModalBody() {
    const content = this.dom.modalContent;
    content.replaceChildren();

    // 1. Cloud Sync Status Card
    const badgeClass =
      this.cloudStatus === 'synced'
        ? 'cloud-badge synced'
        : this.cloudStatus === 'syncing'
        ? 'cloud-badge syncing'
        : this.cloudStatus === 'offline'
        ? 'cloud-badge offline'
        : this.cloudStatus === 'error'
        ? 'cloud-badge error'
        : 'cloud-badge';
    const badgeText =
      this.cloudStatus === 'synced'
        ? 'Synced ✓'
        : this.cloudStatus === 'syncing'
        ? 'Syncing…'
        : this.cloudStatus === 'offline'
        ? 'Offline'
        : this.cloudStatus === 'error'
        ? 'Setup Needed'
        : 'Local Only';

    if (!this.cloudUser) {
      content.appendChild(
        el('div', { className: 'cloud-card' }, [
          el('div', { className: 'cloud-card-head' }, [
            el('strong', { text: 'Multi-Device Cloud Sync' }),
            el('span', { className: badgeClass, text: badgeText }),
          ]),
          el('p', {
            className: 'section-hint',
            text: 'Sign in with Google to automatically sync your active floor plan and saved layouts across your laptop and phone.',
          }),
          this.cloudError ? el('p', { className: 'cloud-error-note', text: this.cloudError }) : null,
          el('button', {
            type: 'button',
            className: 'insp-btn primary',
            text: 'Sign in with Google',
            onClick: () => this.cloud.signInWithGoogle(),
          }),
        ])
      );
    } else {
      const accountLine = this.cloudUser.maskedEmail
        ? `${this.cloudUser.displayName} (${this.cloudUser.maskedEmail})`
        : this.cloudUser.displayName;
      content.appendChild(
        el('div', { className: `cloud-card${this.cloudStatus === 'synced' ? ' synced' : ''}` }, [
          el('div', { className: 'cloud-card-head' }, [
            el('strong', { text: accountLine }),
            el('span', { className: badgeClass, text: badgeText }),
          ]),
          el('p', {
            className: 'section-hint',
            text:
              this.cloudStatus === 'offline'
                ? "No connection. Changes are saved on this device and sync when you're back online."
                : 'Edits auto-sync in real time to every device signed into this account.',
          }),
          this.cloudError ? el('p', { className: 'cloud-error-note', text: this.cloudError }) : null,
          el('div', { className: 'insp-grid-2' }, [
            el('button', {
              type: 'button',
              className: 'insp-btn primary',
              text: 'Sync Now',
              onClick: async () => {
                const ok = await this.cloud.pushActive();
                this.notify(ok ? 'Synced to cloud!' : 'Saved on this device. It syncs when you have a connection.');
              },
            }),
            el('button', {
              type: 'button',
              className: 'insp-btn',
              text: 'Sign Out',
              onClick: () => this.cloud.signOut(),
            }),
          ]),
        ])
      );
    }

    // 2. Save current plan input row
    const nameInput = el('input', {
      type: 'text',
      className: 'insp-input',
      placeholder: 'Name this version (e.g., Rear Suite v2)',
      value: this.plan.meta?.name || 'My Addition Plan',
      maxlength: '48',
    });

    const saveBtn = el('button', {
      type: 'button',
      className: 'insp-btn primary',
      text: this.cloudUser ? 'Save Cloud Snapshot' : 'Save Local Snapshot',
      onClick: async () => {
        const name = nameInput.value.trim() || 'Saved Plan';
        this.plan.meta = { ...(this.plan.meta || {}), name };
        const stats = this.computeStats();
        const summary = `${stats.beds} Bed · ${stats.baths} Bath · ${stats.livingSqFt} sf`;
        const slotId = uid('slot');
        const snap = {
          id: slotId,
          name,
          savedAt: new Date().toLocaleDateString(),
          summary,
          plan: clonePlan(this.plan),
        };
        const slots = this._loadSlots();
        slots.unshift(snap);
        this._saveSlots(slots.slice(0, 12));
        this._updateHeaderStats();

        if (this.cloudUser) {
          const result = await this.cloud.savePlanDoc(slotId, snap.plan, name, summary);
          this.notify(
            result === 'saved'
              ? `Saved "${name}" to cloud!`
              : result === 'queued'
              ? `Saved "${name}". It uploads when you're back online.`
              : `Saved "${name}" locally`
          );
        } else {
          this.notify(`Saved "${name}" on this device`);
        }
        this._renderPlansModalBody();
      },
    });

    content.appendChild(
      el('div', { className: 'section-block' }, [
        el('label', { className: 'insp-label', text: 'Save Current Layout' }),
        nameInput,
        saveBtn,
      ])
    );

    // Quick load Original House
    content.appendChild(
      el('div', { className: 'slot-row' }, [
        el('div', { className: 'slot-info' }, [
          el('span', { className: 'slot-name', text: 'Original House (Current Blueprint)' }),
          el('span', { className: 'slot-meta', text: '2 Bed · 1 Bath · 875 sf + Garage' }),
        ]),
        el('button', {
          type: 'button',
          className: 'insp-btn',
          text: 'Load',
          onClick: () => {
            this.loadOriginalHouse();
            this.closeModal();
          },
        }),
      ])
    );

    // 3. Saved snapshots (Cloud when signed in, Local otherwise)
    const displaySlots = this.cloudUser ? this.cloudSnapshots : this._loadSlots();
    if (displaySlots.length > 0) {
      content.appendChild(
        el('h3', {
          className: 'section-title',
          text: this.cloudUser ? 'Cloud Synced Snapshots' : 'Saved on This Device',
        })
      );
      for (const slot of displaySlots) {
        content.appendChild(
          el('div', { className: 'slot-row' }, [
            el('div', { className: 'slot-info' }, [
              el('span', { className: 'slot-name', text: slot.name }),
              el('span', { className: 'slot-meta', text: `${slot.summary} · ${slot.savedAt}` }),
            ]),
            el('div', { className: 'slot-actions' }, [
              el('button', {
                type: 'button',
                className: 'insp-btn primary',
                text: 'Load',
                onClick: () => {
                  this._pushHistory();
                  this.plan = clonePlan(slot.plan);
                  this.selection = null;
                  this._renderAll(true);
                  this.closeModal();
                  this.notify(`Loaded "${slot.name}"`);
                },
              }),
              el('button', {
                type: 'button',
                className: 'insp-btn danger',
                text: '✕',
                'aria-label': `Delete ${slot.name}`,
                onClick: async () => {
                  if (slot.isCloud && this.cloudUser) {
                    await this.cloud.deletePlanDoc(slot.id);
                  } else {
                    const next = this._loadSlots().filter((s) => s.id !== slot.id);
                    this._saveSlots(next);
                    this._renderPlansModalBody();
                  }
                },
              }),
            ]),
          ])
        );
      }
    }

    // Export / Import JSON
    const fileInput = el('input', {
      type: 'file',
      accept: 'application/json,.json',
      hidden: true,
      onChange: (e) => {
        const file = e.target.files?.[0];
        if (!file || file.size > 2 * 1024 * 1024) {
          this.notify('Please select a valid JSON plan file under 2MB.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            if (!validatePlanShape(parsed)) {
              this.notify('Invalid plan JSON format.');
              return;
            }
            this._pushHistory();
            this.plan = parsed;
            this.selection = null;
            this._renderAll(true);
            this.closeModal();
            this.notify('Imported floor plan JSON!');
          } catch {
            this.notify('Could not parse JSON file.');
          }
        };
        reader.readAsText(file);
      },
    });

    const exportBtn = el('button', {
      type: 'button',
      className: 'insp-btn',
      text: 'Export JSON',
      onClick: () => {
        const blob = new Blob([JSON.stringify(this.plan, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = el('a', { href: url, download: 'homelesswilliams-plan.json' });
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        this.notify('Exported plan JSON');
      },
    });

    const importBtn = el('button', {
      type: 'button',
      className: 'insp-btn',
      text: 'Import JSON',
      onClick: () => fileInput.click(),
    });

    content.appendChild(el('h3', { className: 'section-title', text: 'Share / Backup File' }));
    content.appendChild(el('div', { className: 'insp-grid-2' }, [exportBtn, importBtn, fileInput]));
  }

  notify(message, ms = 2800) {
    this.dom.toast.textContent = message;
    this.dom.toast.hidden = false;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.dom.toast.hidden = true;
    }, ms);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new HomelessWilliamsApp();
});

// Saves the app on the device so it opens without a connection (see sw.js).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  // On the Home Screen: ask the phone not to clear saved plans when space runs low.
  if (matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.().catch(() => {});
}
