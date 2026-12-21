// HomelessWilliams — Interactive 2D Architectural Floorplan Editor (Mouse + Touch)

import { ROOM_TYPES, FURNITURE_BY_ID, DOOR_TYPES, WINDOW_TYPES } from './catalog.js';
import { backyardZoneRects, HOUSE_BACK_Y, DEFAULT_MAX_DEPTH } from './planner.js';
import { NEIGHBORS, BACK_NEIGHBORS, STREET, BACK_STREET, PROPERTY_LINES, OUR_FRONT, BACKYARD, NEIGHBOR_YARD, REAR_FENCE } from './site.js';
import { ORIGINAL_FOOTPRINT, ORIGINAL_DIMENSION_CALLOUTS } from './house-data.js';

const HANDLE_KEYS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

function snapVal(v, step = 0.5) {
  return Math.round(v / step) * step;
}

function pointToSegDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return { dist: Math.hypot(px - x1, py - y1), t: 0, x: x1, y: y1, len: 0 };
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return { dist: Math.hypot(px - cx, py - cy), t, x: cx, y: cy, len: Math.sqrt(lenSq) };
}

export class Editor2D {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks;

    this.plan = null;
    this.selection = null; // { kind: 'room'|'wall'|'door'|'window'|'furniture', id }
    this.tool = { mode: 'select', subType: null };
    this.options = {
      snap: true,
      showDimensions: true,
      showOriginalGhost: true,
      showYard: true,
      buildDepth: DEFAULT_MAX_DEPTH,
    };

    // Camera in feet -> pixels
    this.scale = 18; // px per foot
    this.panX = 120;
    this.panY = 100;

    // Interaction state
    this.pointers = new Map();
    this.drag = null;
    this.hoverWorld = null;
    this.hoverWallSnap = null;
    this.pinchStart = null;
    this.hasFittedOnce = false;

    this._bindEvents();
    this.resize();
  }

  setPlan(plan, refit = false) {
    this.plan = plan;
    if (refit || !this.hasFittedOnce) {
      this.fitToPlan();
      this.hasFittedOnce = true;
    }
    this.render();
  }

  setSelection(sel) {
    this.selection = sel;
    this.render();
  }

  setTool(tool) {
    this.tool = tool;
    this.drag = null;
    this.hoverWallSnap = null;
    this._updateCursor();
    this.render();
  }

  setOptions(opts) {
    Object.assign(this.options, opts);
    this.render();
  }

  _updateCursor() {
    if (!this.canvas) return;
    if (this.tool.mode === 'select') this.canvas.style.cursor = 'default';
    else if (this.tool.mode === 'wall' || this.tool.mode === 'room') this.canvas.style.cursor = 'crosshair';
    else this.canvas.style.cursor = 'copy';
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.plan) this.render();
  }

  getPlanBounds() {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    if (this.plan) {
      for (const r of this.plan.rooms) {
        minX = Math.min(minX, r.x);
        minY = Math.min(minY, r.y);
        maxX = Math.max(maxX, r.x + r.w);
        maxY = Math.max(maxY, r.y + r.h);
      }
      for (const w of this.plan.walls) {
        minX = Math.min(minX, w.x1, w.x2);
        minY = Math.min(minY, w.y1, w.y2);
        maxX = Math.max(maxX, w.x1, w.x2);
        maxY = Math.max(maxY, w.y1, w.y2);
      }
    }
    if (!Number.isFinite(minX)) return { minX: 0, minY: 0, maxX: 42.5, maxY: 34 };
    if (this.options.showYard) {
      // Always keep the whole backyard build area + the street label in view
      minY = Math.min(minY, HOUSE_BACK_Y - this.options.buildDepth - 2.2, PROPERTY_LINES.back - 1.5);
      maxY = Math.max(maxY, STREET.roadY1 + 4);
      // show a slice of each neighbor's house so it's clear the sides are taken
      minX = Math.min(minX, NEIGHBORS[0].x + NEIGHBORS[0].w - 8);
      maxX = Math.max(maxX, NEIGHBORS[1].x + 8);
    }
    return { minX, minY, maxX, maxY };
  }

  fitToPlan() {
    const b = this.getPlanBounds();
    const bw = Math.max(10, b.maxX - b.minX);
    const bh = Math.max(10, b.maxY - b.minY);
    const padX = this.width < 600 ? 36 : 90;
    const padY = this.width < 600 ? 52 : 84;
    const availW = Math.max(120, this.width - padX * 2);
    const availH = Math.max(120, this.height - padY * 2);
    this.scale = Math.max(4, Math.min(34, Math.min(availW / bw, availH / bh)));
    this.minScale = this.scale * 0.7; // don't let people zoom out into empty space
    const cx = (b.minX + b.maxX) / 2;
    const cy = (b.minY + b.maxY) / 2;
    this.panX = this.width / 2 - cx * this.scale;
    this.panY = this.height / 2 - cy * this.scale;
    this.render();
  }

  zoomBy(factor, clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX != null ? clientX - rect.left : this.width / 2;
    const sy = clientY != null ? clientY - rect.top : this.height / 2;
    const wx = (sx - this.panX) / this.scale;
    const wy = (sy - this.panY) / this.scale;
    this.scale = Math.max(this.minScale || 5, Math.min(55, this.scale * factor));
    this.panX = sx - wx * this.scale;
    this.panY = sy - wy * this.scale;
    this.render();
  }

  screenToWorld(sx, sy) {
    return {
      x: (sx - this.panX) / this.scale,
      y: (sy - this.panY) / this.scale,
    };
  }

  worldToScreen(wx, wy) {
    return {
      x: this.panX + wx * this.scale,
      y: this.panY + wy * this.scale,
    };
  }

  _snap(v, step = 0.5) {
    return this.options.snap ? snapVal(v, step) : Math.round(v * 20) / 20;
  }

  // Hit-testing priority: resize handle -> doors & windows -> furniture -> wall -> room
  _hitTest(wx, wy) {
    if (!this.plan) return null;
    const tol = Math.max(0.65, 13 / this.scale);

    // 1. Resize handles of currently selected room
    if (this.selection && this.selection.kind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === this.selection.id);
      if (r) {
        const handles = this._getRoomHandles(r);
        for (const key of HANDLE_KEYS) {
          const h = handles[key];
          if (Math.hypot(wx - h.x, wy - h.y) <= Math.max(0.7, 13 / this.scale)) {
            return { kind: 'room_handle', id: r.id, handle: key };
          }
        }
      }
    }

    // 2. Doors & Windows (checked before furniture so rugs/tables near walls never block grabbing a door!)
    const wallMap = new Map(this.plan.walls.map((w) => [w.id, w]));
    for (const d of this.plan.doors) {
      const wall = wallMap.get(d.wallId);
      if (!wall) continue;
      const pos = this._openingCenter(wall, d.offset);
      if (!pos) continue;
      const dx = wx - pos.x;
      const dy = wy - pos.y;
      const lx = dx * pos.ux + dy * pos.uy;
      const ly = dx * pos.nx + dy * pos.ny;
      const half = d.width / 2;
      const spec = DOOR_TYPES[d.type] || DOOR_TYPES.interior;

      // Threshold strip along the wall
      const hitThreshold = Math.abs(lx) <= half + 0.45 && Math.abs(ly) <= Math.max(0.85, tol);
      // Visible swing leaf / arc zone extending into the room
      const dir = d.swing >= 0 ? 1 : -1;
      let hitSwing = false;
      if (spec.style === 'swing') {
        const inSwingDir = dir > 0 ? ly >= -0.35 && ly <= d.width + 0.4 : ly <= 0.35 && ly >= -(d.width + 0.4);
        hitSwing = Math.abs(lx) <= half + 0.4 && inSwingDir;
      } else if (spec.style === 'double') {
        const inSwingDir = dir > 0 ? ly >= -0.35 && ly <= half + 0.4 : ly <= 0.35 && ly >= -(half + 0.4);
        hitSwing = Math.abs(lx) <= half + 0.4 && inSwingDir;
      } else if (spec.style === 'bifold') {
        hitSwing = Math.abs(lx) <= half + 0.4 && Math.abs(ly) <= 1.1;
      }

      if (hitThreshold || hitSwing) {
        return { kind: 'door', id: d.id };
      }
    }
    for (const win of this.plan.windows) {
      const wall = wallMap.get(win.wallId);
      if (!wall) continue;
      const pos = this._openingCenter(wall, win.offset);
      if (!pos) continue;
      const dx = wx - pos.x;
      const dy = wy - pos.y;
      const lx = dx * pos.ux + dy * pos.uy;
      const ly = dx * pos.nx + dy * pos.ny;
      const half = win.width / 2;
      if (Math.abs(lx) <= half + 0.45 && Math.abs(ly) <= Math.max(0.85, tol)) {
        return { kind: 'window', id: win.id };
      }
    }

    // 3. Furniture (topmost first, rugs last so furniture on rugs is easy to grab!)
    const nonRugs = [];
    const rugs = [];
    for (let i = this.plan.furniture.length - 1; i >= 0; i -= 1) {
      const f = this.plan.furniture[i];
      const spec = FURNITURE_BY_ID[f.catalogId];
      if (!spec) continue;
      if (spec.shape === 'rug') rugs.push(f);
      else nonRugs.push(f);
    }
    for (const f of [...nonRugs, ...rugs]) {
      const spec = FURNITURE_BY_ID[f.catalogId];
      const rad = -(f.rot * Math.PI) / 180;
      const dx = wx - f.x;
      const dy = wy - f.y;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (Math.abs(lx) <= spec.w / 2 + 0.25 && Math.abs(ly) <= spec.d / 2 + 0.25) {
        return { kind: 'furniture', id: f.id };
      }
    }

    // 4. Walls
    let bestWall = null;
    let bestDist = tol;
    for (const w of this.plan.walls) {
      const hit = pointToSegDist(wx, wy, w.x1, w.y1, w.x2, w.y2);
      if (hit.dist < bestDist) {
        bestDist = hit.dist;
        bestWall = w;
      }
    }
    if (bestWall) return { kind: 'wall', id: bestWall.id };

    // 5. Rooms (topmost / smallest first so closets inside or next to rooms are easy to tap)
    let matchedRoom = null;
    let smallestArea = Infinity;
    for (const r of this.plan.rooms) {
      if (wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) {
        const area = r.w * r.h;
        if (area < smallestArea) {
          smallestArea = area;
          matchedRoom = r;
        }
      }
    }
    if (matchedRoom) return { kind: 'room', id: matchedRoom.id };
    return null;
  }

  _findClosestWall(wx, wy, maxDist = 2.0) {
    if (!this.plan) return null;
    let best = null;
    let bestDist = maxDist;
    for (const w of this.plan.walls) {
      const res = pointToSegDist(wx, wy, w.x1, w.y1, w.x2, w.y2);
      if (res.dist < bestDist && res.len >= 2.2) {
        bestDist = res.dist;
        best = { wall: w, offset: res.t * res.len, x: res.x, y: res.y, len: res.len };
      }
    }
    return best;
  }

  _openingCenter(wall, offset) {
    const dx = wall.x2 - wall.x1;
    const dy = wall.y2 - wall.y1;
    const len = Math.hypot(dx, dy);
    if (len < 0.1) return null;
    const t = Math.max(0, Math.min(1, offset / len));
    return {
      x: wall.x1 + dx * t,
      y: wall.y1 + dy * t,
      ux: dx / len,
      uy: dy / len,
      nx: -dy / len,
      ny: dx / len,
      len,
    };
  }

  _getRoomHandles(r) {
    return {
      nw: { x: r.x, y: r.y },
      n: { x: r.x + r.w / 2, y: r.y },
      ne: { x: r.x + r.w, y: r.y },
      e: { x: r.x + r.w, y: r.y + r.h / 2 },
      se: { x: r.x + r.w, y: r.y + r.h },
      s: { x: r.x + r.w / 2, y: r.y + r.h },
      sw: { x: r.x, y: r.y + r.h },
      w: { x: r.x, y: r.y + r.h / 2 },
    };
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => this._onPointerDown(e));
    window.addEventListener('pointermove', (e) => this._onPointerMove(e));
    window.addEventListener('pointerup', (e) => this._onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this._onPointerUp(e));
    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        const factor = Math.exp(-Math.max(-60, Math.min(60, px)) * 0.0012);
        this.zoomBy(factor, e.clientX, e.clientY);
      },
      { passive: false }
    );
  }

  _onPointerDown(e) {
    if (!this.plan) return;
    if (e.button === 2) return;
    this.canvas.setPointerCapture(e.pointerId);
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    this.pointers.set(e.pointerId, { sx, sy });

    // Two-finger pinch zoom / pan
    if (this.pointers.size === 2) {
      const pts = Array.from(this.pointers.values());
      const dist = Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy);
      const midX = (pts[0].sx + pts[1].sx) / 2;
      const midY = (pts[0].sy + pts[1].sy) / 2;
      this.drag = null;
      this.pinchStart = {
        dist: Math.max(10, dist),
        scale: this.scale,
        panX: this.panX,
        panY: this.panY,
        midX,
        midY,
      };
      return;
    }

    const wPt = this.screenToWorld(sx, sy);

    // Middle mouse or Spacebar pan
    if (e.button === 1) {
      this.drag = { type: 'pan', startSX: sx, startSY: sy, panX: this.panX, panY: this.panY };
      return;
    }

    // Tool-specific actions
    if (this.tool.mode === 'door') {
      const snap = this._findClosestWall(wPt.x, wPt.y, 2.2);
      if (snap) {
        this.cb.onPlaceDoor(snap.wall.id, snap.offset, this.tool.subType || 'interior');
      } else {
        this.cb.onNotify('Tap directly on a wall to place a door.');
      }
      return;
    }

    if (this.tool.mode === 'window') {
      const snap = this._findClosestWall(wPt.x, wPt.y, 2.2);
      if (snap) {
        this.cb.onPlaceWindow(snap.wall.id, snap.offset, this.tool.subType || 'standard');
      } else {
        this.cb.onNotify('Tap directly on a wall to place a window.');
      }
      return;
    }

    if (this.tool.mode === 'furniture') {
      const fx = this._snap(wPt.x, 0.25);
      const fy = this._snap(wPt.y, 0.25);
      this.cb.onPlaceFurniture(this.tool.subType, fx, fy);
      return;
    }

    if (this.tool.mode === 'wall') {
      const x1 = this._snap(wPt.x, 0.5);
      const y1 = this._snap(wPt.y, 0.5);
      this.drag = { type: 'draw_wall', x1, y1, x2: x1, y2: y1, kind: this.tool.subType || 'interior' };
      this.render();
      return;
    }

    if (this.tool.mode === 'room') {
      const x1 = this._snap(wPt.x, 0.5);
      const y1 = this._snap(wPt.y, 0.5);
      this.drag = {
        type: 'draw_room',
        x1,
        y1,
        x2: x1,
        y2: y1,
        roomType: this.tool.subType || 'bedroom',
        startSX: sx,
        startSY: sy,
      };
      this.render();
      return;
    }

    // Select mode
    const hit = this._hitTest(wPt.x, wPt.y);
    if (!hit) {
      this.cb.onSelect(null);
      this.drag = { type: 'pan', startSX: sx, startSY: sy, panX: this.panX, panY: this.panY };
      return;
    }

    if (hit.kind === 'room_handle' && this.tool.mode !== 'delete') {
      const r = this.plan.rooms.find((rm) => rm.id === hit.id);
      if (this.cb.onBeforeMutate) this.cb.onBeforeMutate();
      this.drag = {
        type: 'resize_room',
        id: r.id,
        handle: hit.handle,
        orig: { x: r.x, y: r.y, w: r.w, h: r.h },
        moved: false,
      };
      return;
    }

    this.cb.onSelect({ kind: hit.kind, id: hit.id });
    if (this.tool.mode === 'delete') return; // the app removed it

    if (hit.kind === 'furniture') {
      const f = this.plan.furniture.find((item) => item.id === hit.id);
      if (this.cb.onBeforeMutate) this.cb.onBeforeMutate();
      this.drag = {
        type: 'move_furniture',
        id: f.id,
        offX: wPt.x - f.x,
        offY: wPt.y - f.y,
        origX: f.x,
        origY: f.y,
        moved: false,
      };
    } else if (hit.kind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === hit.id);
      if (this.cb.onBeforeMutate) this.cb.onBeforeMutate();
      const attachedFurniture = this.plan.furniture
        .filter((f) => f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h)
        .map((f) => ({ id: f.id, origX: f.x, origY: f.y }));
      this.drag = {
        type: 'move_room',
        id: r.id,
        startWX: wPt.x,
        startWY: wPt.y,
        origX: r.x,
        origY: r.y,
        attachedFurniture,
        moved: false,
      };
    } else if (hit.kind === 'door' || hit.kind === 'window') {
      const list = hit.kind === 'door' ? this.plan.doors : this.plan.windows;
      const item = list.find((it) => it.id === hit.id);
      const wall = this.plan.walls.find((w) => w.id === item.wallId);
      if (wall) {
        if (this.cb.onBeforeMutate) this.cb.onBeforeMutate();
        this.drag = {
          type: 'slide_opening',
          kind: hit.kind,
          id: item.id,
          wall,
          origWallId: item.wallId,
          origOffset: item.offset,
          moved: false,
        };
      }
    }
  }

  _onPointerMove(e) {
    if (!this.plan) return;
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (this.pointers.has(e.pointerId)) {
      this.pointers.set(e.pointerId, { sx, sy });
    }

    // Pinch zoom
    if (this.pointers.size === 2 && this.pinchStart) {
      const pts = Array.from(this.pointers.values());
      const dist = Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy);
      const midX = (pts[0].sx + pts[1].sx) / 2;
      const midY = (pts[0].sy + pts[1].sy) / 2;
      const factor = dist / this.pinchStart.dist;
      const newScale = Math.max(this.minScale || 5, Math.min(55, this.pinchStart.scale * factor));
      const worldMidX = (this.pinchStart.midX - this.pinchStart.panX) / this.pinchStart.scale;
      const worldMidY = (this.pinchStart.midY - this.pinchStart.panY) / this.pinchStart.scale;
      this.scale = newScale;
      this.panX = midX - worldMidX * newScale;
      this.panY = midY - worldMidY * newScale;
      this.render();
      return;
    }

    const wPt = this.screenToWorld(sx, sy);
    this.hoverWorld = wPt;

    if (!this.drag) {
      if (this.tool.mode === 'door' || this.tool.mode === 'window') {
        this.hoverWallSnap = this._findClosestWall(wPt.x, wPt.y, 2.2);
        this.render();
      } else if (this.tool.mode === 'furniture') {
        this.render();
      } else if (this.tool.mode === 'select') {
        const hit = this._hitTest(wPt.x, wPt.y);
        this.canvas.style.cursor =
          hit && (hit.kind === 'door' || hit.kind === 'window' || hit.kind === 'furniture' || hit.kind === 'room_handle')
            ? 'grab'
            : 'default';
      }
      return;
    }

    if (this.drag.type === 'pan') {
      this.panX = this.drag.panX + (sx - this.drag.startSX);
      this.panY = this.drag.panY + (sy - this.drag.startSY);
      this.render();
      return;
    }

    if (this.drag.type === 'move_furniture') {
      const f = this.plan.furniture.find((item) => item.id === this.drag.id);
      if (!f) return;
      const nx = this._snap(wPt.x - this.drag.offX, 0.25);
      const ny = this._snap(wPt.y - this.drag.offY, 0.25);
      if (nx !== f.x || ny !== f.y) {
        f.x = nx;
        f.y = ny;
        this.drag.moved = true;
        this.render();
      }
      return;
    }

    if (this.drag.type === 'move_room') {
      const r = this.plan.rooms.find((rm) => rm.id === this.drag.id);
      if (!r) return;
      const dx = this._snap(wPt.x - this.drag.startWX, 0.5);
      const dy = this._snap(wPt.y - this.drag.startWY, 0.5);
      const nx = this.drag.origX + dx;
      const ny = this.drag.origY + dy;
      if (nx !== r.x || ny !== r.y) {
        r.x = nx;
        r.y = ny;
        // Move only the furniture that started inside this room (prevents grabbing items from other rooms while passing over)
        const furnMap = new Map(this.plan.furniture.map((f) => [f.id, f]));
        for (const af of this.drag.attachedFurniture) {
          const f = furnMap.get(af.id);
          if (f) {
            f.x = af.origX + dx;
            f.y = af.origY + dy;
          }
        }
        this.drag.moved = true;
        this.render();
      }
      return;
    }

    if (this.drag.type === 'resize_room') {
      const r = this.plan.rooms.find((rm) => rm.id === this.drag.id);
      if (!r) return;
      const o = this.drag.orig;
      const h = this.drag.handle;
      const wx = this._snap(wPt.x, 0.5);
      const wy = this._snap(wPt.y, 0.5);
      let left = o.x;
      let right = o.x + o.w;
      let top = o.y;
      let bottom = o.y + o.h;

      if (h.includes('w')) left = Math.min(right - 3, wx);
      if (h.includes('e')) right = Math.max(left + 3, wx);
      if (h.includes('n')) top = Math.min(bottom - 3, wy);
      if (h.includes('s')) bottom = Math.max(top + 3, wy);

      r.x = left;
      r.y = top;
      r.w = right - left;
      r.h = bottom - top;
      this.drag.moved = true;
      this.render();
      return;
    }

    if (this.drag.type === 'slide_opening') {
      const list = this.drag.kind === 'door' ? this.plan.doors : this.plan.windows;
      const item = list.find((it) => it.id === this.drag.id);
      if (!item) return;

      // Allow dragging a door or window seamlessly onto another nearby wall!
      let targetWall = this.drag.wall;
      let hit = pointToSegDist(wPt.x, wPt.y, targetWall.x1, targetWall.y1, targetWall.x2, targetWall.y2);
      const nearest = this._findClosestWall(wPt.x, wPt.y, 2.0);
      if (nearest && nearest.wall.id !== targetWall.id && nearest.len >= Math.min(item.width, 2.2) + 0.4) {
        const nearestDist = pointToSegDist(wPt.x, wPt.y, nearest.wall.x1, nearest.wall.y1, nearest.wall.x2, nearest.wall.y2).dist;
        if (nearestDist + 0.35 < hit.dist) {
          targetWall = nearest.wall;
          this.drag.wall = targetWall;
          item.wallId = targetWall.id;
          hit = pointToSegDist(wPt.x, wPt.y, targetWall.x1, targetWall.y1, targetWall.x2, targetWall.y2);
        }
      }

      const maxHalf = Math.min(item.width / 2 + 0.2, Math.max(0.25, hit.len / 2 - 0.1));
      const clamped = Math.max(maxHalf, Math.min(hit.len - maxHalf, hit.t * hit.len));
      const snapped = this._snap(clamped, 0.25);
      if (snapped !== item.offset || targetWall.id !== this.drag.origWallId) {
        item.offset = Math.max(maxHalf, Math.min(hit.len - maxHalf, snapped));
        this.drag.moved = true;
        this.render();
      }
      return;
    }

    if (this.drag.type === 'draw_wall') {
      let x2 = this._snap(wPt.x, 0.5);
      let y2 = this._snap(wPt.y, 0.5);
      // Axis lock if near horizontal/vertical
      const dx = x2 - this.drag.x1;
      const dy = y2 - this.drag.y1;
      if (Math.abs(dx) > Math.abs(dy) * 3) y2 = this.drag.y1;
      else if (Math.abs(dy) > Math.abs(dx) * 3) x2 = this.drag.x1;
      this.drag.x2 = x2;
      this.drag.y2 = y2;
      this.render();
      return;
    }

    if (this.drag.type === 'draw_room') {
      this.drag.x2 = this._snap(wPt.x, 0.5);
      this.drag.y2 = this._snap(wPt.y, 0.5);
      this.render();
    }
  }

  _onPointerUp(e) {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) {
      this.pinchStart = null;
    }
    if (!this.drag) return;

    const d = this.drag;
    this.drag = null;

    if (d.type === 'draw_wall') {
      const len = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
      if (len >= 1.0) {
        this.cb.onAddWall(d.x1, d.y1, d.x2, d.y2, d.kind);
      }
      this.render();
      return;
    }

    if (d.type === 'draw_room') {
      const rw = Math.abs(d.x2 - d.x1);
      const rh = Math.abs(d.y2 - d.y1);
      if (rw >= 3.0 && rh >= 3.0) {
        this.cb.onAddRoom(Math.min(d.x1, d.x2), Math.min(d.y1, d.y2), rw, rh, d.roomType);
      } else {
        // Single-tap drop (super convenient on mobile!)
        const spec = ROOM_TYPES[d.roomType] || ROOM_TYPES.bedroom;
        const x = this._snap(d.x1 - spec.defaultW / 2, 0.5);
        const y = this._snap(d.y1 - spec.defaultH / 2, 0.5);
        this.cb.onAddRoom(x, y, spec.defaultW, spec.defaultH, d.roomType);
      }
      this.render();
      return;
    }

    const isMutatingDrag =
      d.type === 'move_furniture' ||
      d.type === 'move_room' ||
      d.type === 'resize_room' ||
      d.type === 'slide_opening';
    if (isMutatingDrag) {
      if (d.moved) {
        this.cb.onPlanMutated();
      } else if (this.cb.onCancelMutate) {
        this.cb.onCancelMutate();
      }
    }
    this.render();
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  render() {
    const ctx = this.ctx;
    if (!ctx || !this.plan) return;

    // Warm blueprint paper background
    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(0, 0, this.width, this.height);

    this._drawGrid(ctx);

    ctx.save();
    ctx.translate(this.panX, this.panY);
    ctx.scale(this.scale, this.scale);

    // 0. Backyard build area + front / side labels so it's obvious where you can build
    if (this.options.showYard) this._drawYard(ctx);

    // 1. Rooms
    for (const r of this.plan.rooms) {
      this._drawRoom(ctx, r);
    }

    // 2. Original Footprint Ghost Outline
    if (this.options.showOriginalGhost) {
      this._drawOriginalGhost(ctx);
    }

    // 3. Furniture (rugs first, then rest)
    const rugs = this.plan.furniture.filter((f) => FURNITURE_BY_ID[f.catalogId]?.shape === 'rug');
    const items = this.plan.furniture.filter((f) => FURNITURE_BY_ID[f.catalogId]?.shape !== 'rug');
    for (const f of [...rugs, ...items]) {
      this._drawFurniture(ctx, f);
    }

    // 4. Walls
    for (const w of this.plan.walls) {
      this._drawWall(ctx, w);
    }

    // 5. Doors & Windows
    const wallMap = new Map(this.plan.walls.map((w) => [w.id, w]));
    for (const win of this.plan.windows) {
      const wall = wallMap.get(win.wallId);
      if (wall) this._drawWindow(ctx, wall, win);
    }
    for (const d of this.plan.doors) {
      const wall = wallMap.get(d.wallId);
      if (wall) this._drawDoor(ctx, wall, d);
    }

    // 6. Room labels (drawn crisp above furniture if needed, with soft pill)
    for (const r of this.plan.rooms) {
      this._drawRoomLabel(ctx, r);
    }

    // 7. Dimension callouts
    if (this.options.showDimensions) {
      this._drawDimensions(ctx);
    }

    // 8. Selection resize handles for room
    if (this.selection && this.selection.kind === 'room') {
      const r = this.plan.rooms.find((rm) => rm.id === this.selection.id);
      if (r) this._drawRoomHandles(ctx, r);
    }

    // 9. Active tool previews
    this._drawToolPreview(ctx);

    ctx.restore();
  }

  _drawGrid(ctx) {
    const stepPx = this.scale;
    const startX = ((this.panX % stepPx) + stepPx) % stepPx;
    const startY = ((this.panY % stepPx) + stepPx) % stepPx;

    // 1-ft minor grid
    if (stepPx >= 8) {
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = startX; x < this.width; x += stepPx) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = startY; y < this.height; y += stepPx) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
    }

    // 5-ft major grid
    const majorPx = stepPx * 5;
    const mStartX = ((this.panX % majorPx) + majorPx) % majorPx;
    const mStartY = ((this.panY % majorPx) + majorPx) % majorPx;
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = mStartX; x < this.width; x += majorPx) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = mStartY; y < this.height; y += majorPx) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();
  }

  _drawRoom(ctx, r) {
    const spec = ROOM_TYPES[r.type] || ROOM_TYPES.living;
    const isSel = this.selection && this.selection.kind === 'room' && this.selection.id === r.id;

    ctx.save();
    ctx.fillStyle = spec.fill2d;
    ctx.fillRect(r.x, r.y, r.w, r.h);

    // Subtle material texture lines
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();

    if (r.floor === 'tile' || r.floor === 'tile_warm') {
      ctx.strokeStyle = 'rgba(0,0,0,0.045)';
      ctx.lineWidth = 0.05;
      for (let x = Math.ceil(r.x); x < r.x + r.w; x += 1.5) {
        ctx.beginPath();
        ctx.moveTo(x, r.y);
        ctx.lineTo(x, r.y + r.h);
        ctx.stroke();
      }
      for (let y = Math.ceil(r.y); y < r.y + r.h; y += 1.5) {
        ctx.beginPath();
        ctx.moveTo(r.x, y);
        ctx.lineTo(r.x + r.w, y);
        ctx.stroke();
      }
    } else if (r.floor === 'hardwood' || r.floor === 'deck') {
      ctx.strokeStyle = r.floor === 'deck' ? 'rgba(92,55,20,0.14)' : 'rgba(120,85,45,0.06)';
      ctx.lineWidth = 0.05;
      const spacing = r.floor === 'deck' ? 0.65 : 0.9;
      for (let y = r.y + spacing; y < r.y + r.h; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(r.x, y);
        ctx.lineTo(r.x + r.w, y);
        ctx.stroke();
      }
    }

    // Highlight newly added rooms with warm architectural tint border
    if (r.isNew) {
      ctx.fillStyle = 'rgba(31, 122, 92, 0.07)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    ctx.restore();

    if (isSel) {
      ctx.strokeStyle = '#1F7A5C';
      ctx.lineWidth = 0.22;
      ctx.setLineDash([0.5, 0.3]);
      ctx.strokeRect(r.x + 0.1, r.y + 0.1, r.w - 0.2, r.h - 0.2);
      ctx.setLineDash([]);
    }
  }

  _drawRoomLabel(ctx, r) {
    if (r.w < 2.8 || r.h < 2.2) return;
    if (r.type === 'hallway' && r.name === 'Gallery') return; // seamless open connector
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const area = Math.round(r.w * r.h);
    const fontSize = Math.max(0.55, Math.min(0.95, r.w / 10));

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Semi-transparent readable pill behind text
    const title = r.name.toUpperCase();
    const sub = r.w >= 5.5 && r.h >= 4.2 ? `${r.w.toFixed(r.w % 1 ? 1 : 0)}' × ${r.h.toFixed(r.h % 1 ? 1 : 0)}' · ${area} sf` : '';

    ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
    const tw = ctx.measureText(title).width;
    ctx.font = `500 ${fontSize * 0.76}px Inter, system-ui, sans-serif`;
    const sw = sub ? ctx.measureText(sub).width : 0;
    const pillW = Math.max(tw, sw) + 0.9;
    const pillH = sub ? fontSize * 2.55 : fontSize * 1.55;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    this._roundRect(ctx, cx - pillW / 2, cy - pillH / 2, pillW, pillH, 0.32);
    ctx.fill();

    ctx.fillStyle = r.isNew ? '#135A43' : '#1E293B';
    ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillText(title, cx, sub ? cy - fontSize * 0.45 : cy);

    if (sub) {
      ctx.fillStyle = '#52606D';
      ctx.font = `500 ${fontSize * 0.74}px Inter, system-ui, sans-serif`;
      ctx.fillText(sub, cx, cy + fontSize * 0.55);
    }

    if (r.isNew && r.w >= 5.5 && r.h >= 4.5) {
      const bx = r.x + 0.45;
      const by = r.y + 0.45;
      ctx.fillStyle = '#1F7A5C';
      this._roundRect(ctx, bx, by, 2.1, 0.95, 0.25);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 0.52px Inter, system-ui, sans-serif';
      ctx.fillText('NEW', bx + 1.05, by + 0.49);
    }

    ctx.restore();
  }

  _drawYard(ctx) {
    const depth = this.options.buildDepth;
    const zones = backyardZoneRects(depth);
    ctx.save();
    // What is in the backyard today (under the build area): concrete pad and dirt garden
    ctx.fillStyle = 'rgba(185, 178, 165, 0.32)';
    ctx.fillRect(BACKYARD.concrete.x, BACKYARD.concrete.y, BACKYARD.concrete.w, BACKYARD.concrete.h);
    ctx.fillStyle = 'rgba(156, 127, 94, 0.22)';
    ctx.fillRect(BACKYARD.dirt.x, BACKYARD.dirt.y, BACKYARD.dirt.w, BACKYARD.dirt.h);
    ctx.fillStyle = 'rgba(76, 154, 104, 0.12)';
    for (const z of zones) ctx.fillRect(z.x, z.y, z.w, z.h);
    // dashed outline of the build area
    const top = HOUSE_BACK_Y - depth;
    ctx.beginPath();
    ctx.moveTo(0, HOUSE_BACK_Y);
    ctx.lineTo(0, top);
    ctx.lineTo(42.5, top);
    ctx.lineTo(42.5, 12.5);
    ctx.strokeStyle = 'rgba(31, 122, 92, 0.75)';
    ctx.lineWidth = 0.14;
    ctx.setLineDash([0.6, 0.4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1F7A5C';
    ctx.font = '700 0.95px Inter, system-ui, sans-serif';
    ctx.fillText(`BACKYARD \u2014 YOU CAN BUILD HERE (up to ${depth}\u2032 behind the house)`, 21.25, top - 0.9);

    // Public street out front
    ctx.fillStyle = '#D9D5CC';
    ctx.fillRect(-120, STREET.sidewalkY1, 300, STREET.sidewalkY2 - STREET.sidewalkY1);
    ctx.fillStyle = '#6B7178';
    ctx.fillRect(-120, STREET.roadY1, 300, STREET.roadY2 - STREET.roadY1);
    ctx.fillStyle = '#F2D46B';
    const midY = (STREET.roadY1 + STREET.roadY2) / 2;
    for (let x = -118; x < 178; x += 12) ctx.fillRect(x, midY - 0.2, 6, 0.4);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 1.3px Inter, system-ui, sans-serif';
    ctx.fillText('PUBLIC STREET \u00B7 NO BUILDING', 21.25, STREET.roadY1 + 2.4);
    ctx.fillStyle = '#7A6F62';
    ctx.font = '700 0.9px Inter, system-ui, sans-serif';
    ctx.fillText('FRONT YARD \u00B7 NO BUILDING', 21.25, 40);

    // Our driveway and front walk, plus each neighbor's driveway and lawn
    const pave = (r, color) => {
      if (!r) return;
      ctx.fillStyle = color;
      ctx.fillRect(r.x, r.y, r.w, r.h);
    };
    pave(OUR_FRONT.driveway, 'rgba(190, 192, 186, 0.45)');
    pave(OUR_FRONT.walkway, 'rgba(205, 198, 186, 0.5)');
    for (const n of NEIGHBORS) {
      pave(n.driveway, 'rgba(190, 192, 186, 0.45)');
      pave(n.lawn, 'rgba(147, 184, 114, 0.28)');
    }

    // Property lines (fences): both sides and across the back
    ctx.strokeStyle = '#B89C78';
    ctx.lineWidth = 0.22;
    ctx.setLineDash([0.9, 0.5]);
    ctx.beginPath();
    ctx.moveTo(PROPERTY_LINES.west, STREET.sidewalkY1);
    ctx.lineTo(PROPERTY_LINES.west, PROPERTY_LINES.back);
    ctx.lineTo(PROPERTY_LINES.east, PROPERTY_LINES.back);
    ctx.lineTo(PROPERTY_LINES.east, STREET.sidewalkY1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#8A7356';
    ctx.font = '700 0.8px Inter, system-ui, sans-serif';
    ctx.fillText('REAR PROPERTY LINE', 21.25, PROPERTY_LINES.back + 1.1);
    // the neighbors share the same rear line
    ctx.strokeStyle = 'rgba(184, 156, 120, 0.7)';
    ctx.setLineDash([0.9, 0.5]);
    ctx.beginPath();
    ctx.moveTo(REAR_FENCE.x1, PROPERTY_LINES.back);
    ctx.lineTo(PROPERTY_LINES.west, PROPERTY_LINES.back);
    ctx.moveTo(PROPERTY_LINES.east, PROPERTY_LINES.back);
    ctx.lineTo(REAR_FENCE.x2, PROPERTY_LINES.back);
    ctx.stroke();
    ctx.setLineDash([]);

    // The shed that stays, trees and shrubs
    const sh = BACKYARD.shed;
    ctx.fillStyle = '#8E8A80';
    ctx.fillRect(sh.x, sh.y, sh.w, sh.h);
    ctx.strokeStyle = '#56616B';
    ctx.lineWidth = 0.25;
    ctx.strokeRect(sh.x, sh.y, sh.w, sh.h);
    ctx.beginPath();
    ctx.moveTo(sh.x + sh.w / 2, sh.y);
    ctx.lineTo(sh.x + sh.w / 2, sh.y + sh.h);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 0.9px Inter, system-ui, sans-serif';
    ctx.fillText('SHED', sh.x + sh.w / 2, sh.y + sh.h / 2 - 0.5);
    ctx.font = '600 0.62px Inter, system-ui, sans-serif';
    ctx.fillText('stays', sh.x + sh.w / 2, sh.y + sh.h / 2 + 0.6);
    for (const st of NEIGHBOR_YARD.structures) {
      ctx.fillStyle = st.kind === 'greenhouse' ? 'rgba(170, 210, 220, 0.5)' : 'rgba(120, 110, 100, 0.25)';
      ctx.fillRect(st.x, st.y, st.w, st.h);
    }
    const drawTree = (t) => {
      ctx.fillStyle = t.kind === 'maple' ? 'rgba(110, 59, 78, 0.45)' : t.kind === 'palm' ? 'rgba(95, 143, 69, 0.4)' : 'rgba(88, 136, 76, 0.42)';
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(50, 90, 45, 0.6)';
      ctx.lineWidth = 0.15;
      ctx.stroke();
      ctx.fillStyle = '#6E5240';
      ctx.beginPath();
      ctx.arc(t.x, t.y, 0.35, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const t of BACKYARD.trees) drawTree(t);
    for (const t of NEIGHBOR_YARD.trees) drawTree(t);
    const hg = BACKYARD.hedge;
    ctx.fillStyle = 'rgba(85, 127, 72, 0.45)';
    for (let z = hg.y + 1.5; z < hg.y + hg.h; z += 3) {
      ctx.beginPath();
      ctx.arc(hg.x + hg.w / 2, z, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // The three houses behind the back fence and the street they face
    ctx.fillStyle = '#D9D5CC';
    ctx.fillRect(-120, BACK_STREET.sidewalkY1, 300, BACK_STREET.sidewalkY2 - BACK_STREET.sidewalkY1);
    ctx.fillStyle = '#6B7178';
    ctx.fillRect(-120, BACK_STREET.roadY1, 300, BACK_STREET.roadY2 - BACK_STREET.roadY1);

    for (const n of [...NEIGHBORS, ...BACK_NEIGHBORS]) {
      for (const b of n.blocks) {
        ctx.fillStyle = 'rgba(95, 100, 108, 0.22)';
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
      ctx.strokeStyle = 'rgba(70, 72, 78, 0.6)';
      ctx.lineWidth = 0.3;
      for (const b of n.blocks) ctx.strokeRect(b.x, b.y, b.w, b.h);
      // roof lines (hips and ridges) like the satellite view
      ctx.lineWidth = 0.18;
      ctx.beginPath();
      for (const b of n.blocks) {
        if (b.roof === 'gable') {
          ctx.moveTo(b.x + b.w / 2, b.y);
          ctx.lineTo(b.x + b.w / 2, b.y + b.h);
        } else if (b.w >= b.h) {
          const zc = b.y + b.h / 2;
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x + b.h / 2, zc);
          ctx.lineTo(b.x, b.y + b.h);
          ctx.moveTo(b.x + b.h / 2, zc);
          ctx.lineTo(b.x + b.w - b.h / 2, zc);
          ctx.moveTo(b.x + b.w, b.y);
          ctx.lineTo(b.x + b.w - b.h / 2, zc);
          ctx.lineTo(b.x + b.w, b.y + b.h);
        } else {
          const xc = b.x + b.w / 2;
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(xc, b.y + b.w / 2);
          ctx.lineTo(b.x + b.w, b.y);
          ctx.moveTo(xc, b.y + b.w / 2);
          ctx.lineTo(xc, b.y + b.h - b.w / 2);
          ctx.moveTo(b.x, b.y + b.h);
          ctx.lineTo(xc, b.y + b.h - b.w / 2);
          ctx.lineTo(b.x + b.w, b.y + b.h);
        }
      }
      ctx.stroke();
      if (n.streetSide === 'north') {
        // back neighbor: label along its back wall, facing our yard
        const m = n.blocks[0];
        ctx.fillStyle = '#4F4740';
        ctx.font = '700 1.1px Inter, system-ui, sans-serif';
        ctx.fillText(n.label, m.x + m.w / 2, m.y + m.h - 2.4);
        continue;
      }
      // label near the edge that faces this house, reading along the side
      const lx = n.id === 'west' ? n.x + n.w - 3.2 : n.x + 3.2;
      ctx.save();
      ctx.translate(lx, n.blocks[0].y + n.blocks[0].h / 2);
      ctx.rotate(n.id === 'west' ? -Math.PI / 2 : Math.PI / 2);
      ctx.fillStyle = '#4F4740';
      ctx.font = '700 1.1px Inter, system-ui, sans-serif';
      ctx.fillText(n.label, 0, -0.7);
      ctx.font = '600 0.8px Inter, system-ui, sans-serif';
      ctx.fillText('no building on this side', 0, 0.8);
      ctx.restore();
    }
    ctx.restore();
  }

  _drawOriginalGhost(ctx) {
    ctx.save();
    ctx.beginPath();
    ORIGINAL_FOOTPRINT.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(217, 119, 54, 0.55)';
    ctx.lineWidth = 0.2;
    ctx.setLineDash([0.7, 0.5]);
    ctx.stroke();
    ctx.restore();
  }

  _drawWall(ctx, w) {
    const isSel = this.selection && this.selection.kind === 'wall' && this.selection.id === w.id;
    const thick = w.kind === 'exterior' ? 0.55 : 0.34;
    ctx.save();
    ctx.lineCap = 'square';
    ctx.lineWidth = thick;
    if (isSel) {
      ctx.strokeStyle = '#E05D38';
    } else if (w.isNew) {
      ctx.strokeStyle = '#1F7A5C';
    } else {
      ctx.strokeStyle = '#1B232B';
    }
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y1);
    ctx.lineTo(w.x2, w.y2);
    ctx.stroke();

    // Inner bright core on new walls for crisp blueprint readability
    if (w.isNew && !isSel) {
      ctx.lineWidth = thick * 0.32;
      ctx.strokeStyle = '#A7E2CB';
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawDoor(ctx, wall, d) {
    const pos = this._openingCenter(wall, d.offset);
    if (!pos) return;
    const isSel = this.selection && this.selection.kind === 'door' && this.selection.id === d.id;
    const spec = DOOR_TYPES[d.type] || DOOR_TYPES.interior;
    const half = d.width / 2;
    const angle = Math.atan2(pos.uy, pos.ux);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    // Clear wall opening gap
    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(-half, -0.35, d.width, 0.7);

    const strokeColor = isSel ? '#E05D38' : spec.color;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;

    if (spec.style === 'garage') {
      ctx.lineWidth = 0.22;
      ctx.strokeRect(-half, -0.18, d.width, 0.36);
      ctx.setLineDash([0.5, 0.4]);
      ctx.lineWidth = 0.08;
      ctx.beginPath();
      ctx.moveTo(-half, 0);
      ctx.lineTo(half, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (spec.style === 'sliding') {
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.moveTo(-half, -0.1);
      ctx.lineTo(0.2, -0.1);
      ctx.moveTo(-0.2, 0.1);
      ctx.lineTo(half, 0.1);
      ctx.stroke();
      ctx.strokeStyle = '#62A3C4';
      ctx.lineWidth = 0.07;
      ctx.strokeRect(-half, -0.22, d.width, 0.44);
    } else if (spec.style === 'bifold') {
      const dir = d.swing >= 0 ? 1 : -1;
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.moveTo(-half, 0);
      ctx.lineTo(-half / 2, dir * 0.7);
      ctx.lineTo(0, 0);
      ctx.lineTo(half / 2, dir * 0.7);
      ctx.lineTo(half, 0);
      ctx.stroke();
    } else if (spec.style === 'double') {
      const dir = d.swing >= 0 ? 1 : -1;
      const leaf = half;
      ctx.lineWidth = 0.15;
      ctx.beginPath();
      ctx.moveTo(-half, 0);
      ctx.lineTo(-half, dir * leaf);
      ctx.moveTo(half, 0);
      ctx.lineTo(half, dir * leaf);
      ctx.stroke();
      ctx.lineWidth = 0.07;
      ctx.setLineDash([0.2, 0.2]);
      ctx.beginPath();
      ctx.arc(-half, 0, leaf, dir > 0 ? 0 : -Math.PI / 2, dir > 0 ? Math.PI / 2 : 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(half, 0, leaf, dir > 0 ? Math.PI / 2 : Math.PI, dir > 0 ? Math.PI : Math.PI * 1.5);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Standard hinged swing door (supports both swing In/Out AND hinge Left/Right!)
      const dir = d.swing >= 0 ? 1 : -1;
      const hingeSide = d.hinge === 1 ? 1 : -1;
      const hx = hingeSide * half;
      ctx.lineWidth = isSel ? 0.22 : 0.16;
      ctx.beginPath();
      ctx.moveTo(hx, 0);
      ctx.lineTo(hx, dir * d.width);
      ctx.stroke();

      ctx.lineWidth = isSel ? 0.12 : 0.08;
      ctx.strokeStyle = isSel ? '#E05D38' : 'rgba(100, 80, 55, 0.55)';
      ctx.beginPath();
      if (hingeSide < 0) {
        if (dir > 0) ctx.arc(hx, 0, d.width, 0, Math.PI / 2);
        else ctx.arc(hx, 0, d.width, -Math.PI / 2, 0);
      } else {
        if (dir > 0) ctx.arc(hx, 0, d.width, Math.PI / 2, Math.PI);
        else ctx.arc(hx, 0, d.width, Math.PI, Math.PI * 1.5);
      }
      ctx.stroke();
    }

    if (isSel) {
      ctx.fillStyle = 'rgba(224, 93, 56, 0.18)';
      ctx.fillRect(-half, -0.36, d.width, 0.72);
      ctx.fillStyle = '#E05D38';
      ctx.beginPath();
      ctx.arc(0, 0, 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawWindow(ctx, wall, win) {
    const pos = this._openingCenter(wall, win.offset);
    if (!pos) return;
    const isSel = this.selection && this.selection.kind === 'window' && this.selection.id === win.id;
    const half = win.width / 2;
    const angle = Math.atan2(pos.uy, pos.ux);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    ctx.fillStyle = '#EAF6FB';
    ctx.fillRect(-half, -0.3, win.width, 0.6);
    ctx.strokeStyle = isSel ? '#E05D38' : '#2D7DA1';
    ctx.lineWidth = 0.14;
    ctx.strokeRect(-half, -0.28, win.width, 0.56);

    // Center glass pane line
    ctx.lineWidth = 0.08;
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.lineTo(half, 0);
    ctx.stroke();

    ctx.restore();
  }

  _drawFurniture(ctx, f) {
    const spec = FURNITURE_BY_ID[f.catalogId];
    if (!spec) return;
    const isSel = this.selection && this.selection.kind === 'furniture' && this.selection.id === f.id;
    const hw = spec.w / 2;
    const hd = spec.d / 2;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate((f.rot * Math.PI) / 180);

    // Subtle drop shadow (skip rugs)
    if (spec.shape !== 'rug') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
      this._roundRect(ctx, -hw + 0.12, -hd + 0.14, spec.w, spec.d, 0.18);
      ctx.fill();
    }

    ctx.strokeStyle = isSel ? '#E05D38' : 'rgba(27, 35, 43, 0.55)';
    ctx.lineWidth = isSel ? 0.16 : 0.08;

    switch (spec.shape) {
      case 'bed': {
        // Frame + blanket + headboard + 2 pillows
        ctx.fillStyle = spec.accent;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.2);
        ctx.fill();
        ctx.stroke();
        // Blanket / duvet lower 65%
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw + 0.12, -hd + spec.d * 0.32, spec.w - 0.24, spec.d * 0.64, 0.14);
        ctx.fill();
        // Headboard
        ctx.fillStyle = '#6D4F35';
        ctx.fillRect(-hw, -hd, spec.w, 0.35);
        // Pillows
        ctx.fillStyle = '#FFFFFF';
        const pCount = spec.w > 4 ? 2 : 1;
        const pw = (spec.w - 0.6 - (pCount - 1) * 0.25) / pCount;
        for (let i = 0; i < pCount; i += 1) {
          this._roundRect(ctx, -hw + 0.3 + i * (pw + 0.25), -hd + 0.5, pw, 1.15, 0.2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.18)';
          ctx.lineWidth = 0.05;
          ctx.stroke();
        }
        break;
      }

      case 'sofa': {
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.25);
        ctx.fill();
        ctx.stroke();
        // Backrest + armrests
        ctx.fillStyle = spec.accent;
        ctx.fillRect(-hw + 0.1, -hd + 0.1, spec.w - 0.2, 0.75);
        ctx.fillRect(-hw + 0.1, -hd + 0.1, 0.6, spec.d - 0.2);
        ctx.fillRect(hw - 0.7, -hd + 0.1, 0.6, spec.d - 0.2);
        break;
      }

      case 'sectional': {
        ctx.fillStyle = spec.color;
        ctx.beginPath();
        ctx.moveTo(-hw, -hd);
        ctx.lineTo(hw, -hd);
        ctx.lineTo(hw, -hd + 3.0);
        ctx.lineTo(-hw + 3.0, -hd + 3.0);
        ctx.lineTo(-hw + 3.0, hd);
        ctx.lineTo(-hw, hd);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = spec.accent;
        ctx.fillRect(-hw + 0.12, -hd + 0.12, spec.w - 0.24, 0.7);
        ctx.fillRect(-hw + 0.12, -hd + 0.12, 0.7, spec.d - 0.24);
        break;
      }

      case 'bathtub': {
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.22);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = spec.accent;
        this._roundRect(ctx, -hw + 0.35, -hd + 0.35, spec.w - 0.7, spec.d - 0.7, 0.5);
        ctx.fill();
        break;
      }

      case 'shower': {
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.14);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(45,125,161,0.4)';
        ctx.lineWidth = 0.06;
        ctx.beginPath();
        ctx.moveTo(-hw, -hd);
        ctx.lineTo(hw, hd);
        ctx.moveTo(hw, -hd);
        ctx.lineTo(-hw, hd);
        ctx.stroke();
        ctx.fillStyle = '#6B8A98';
        ctx.beginPath();
        ctx.arc(0, 0, 0.22, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'toilet': {
        ctx.fillStyle = spec.color;
        ctx.fillRect(-hw + 0.05, -hd, spec.w - 0.1, 0.7);
        ctx.strokeRect(-hw + 0.05, -hd, spec.w - 0.1, 0.7);
        ctx.beginPath();
        ctx.ellipse(0, 0.3, hw * 0.82, hd * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'vanity':
      case 'vanity_double':
      case 'kitchen_sink': {
        ctx.fillStyle = spec.color;
        ctx.fillRect(-hw, -hd, spec.w, spec.d);
        ctx.strokeRect(-hw, -hd, spec.w, spec.d);
        ctx.fillStyle = spec.accent;
        if (spec.shape === 'vanity_double') {
          ctx.beginPath();
          ctx.ellipse(-hw * 0.45, 0, 0.75, 0.5, 0, 0, Math.PI * 2);
          ctx.ellipse(hw * 0.45, 0, 0.75, 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          this._roundRect(ctx, -0.95, -0.58, 1.9, 1.16, 0.2);
          ctx.fill();
        }
        break;
      }

      case 'stove': {
        ctx.fillStyle = spec.color;
        ctx.fillRect(-hw, -hd, spec.w, spec.d);
        ctx.strokeRect(-hw, -hd, spec.w, spec.d);
        ctx.fillStyle = spec.accent;
        const pts = [[-0.6, -0.45], [0.6, -0.45], [-0.6, 0.45], [0.6, 0.45]];
        for (const [bx, by] of pts) {
          ctx.beginPath();
          ctx.arc(bx, by, 0.34, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'island': {
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.14);
        ctx.fill();
        ctx.stroke();
        // Bar stool circles on one side
        ctx.fillStyle = spec.accent;
        const count = Math.max(2, Math.floor(spec.w / 1.9));
        for (let i = 0; i < count; i += 1) {
          const sx = -hw + (spec.w / (count + 1)) * (i + 1);
          ctx.beginPath();
          ctx.arc(sx, hd - 0.1, 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'dining_rect': {
        // Chairs around table
        ctx.fillStyle = spec.accent;
        for (const cx of [-1.7, 0, 1.7]) {
          this._roundRect(ctx, cx - 0.55, -hd, 1.1, 0.7, 0.14);
          ctx.fill();
          this._roundRect(ctx, cx - 0.55, hd - 0.7, 1.1, 0.7, 0.14);
          ctx.fill();
        }
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw + 0.1, -hd + 0.75, spec.w - 0.2, spec.d - 1.5, 0.18);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'dining_round': {
        ctx.fillStyle = spec.accent;
        for (let i = 0; i < 4; i += 1) {
          const a = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * (hw - 0.45), Math.sin(a) * (hd - 0.45), 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = spec.color;
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(hw, hd) * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'plant': {
        ctx.fillStyle = spec.accent;
        ctx.beginPath();
        ctx.arc(0, 0, hw * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = spec.color;
        for (let i = 0; i < 6; i += 1) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.45, 0.22, a, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'car': {
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw + 0.2, -hd + 0.2, spec.w - 0.4, spec.d - 0.4, 1.1);
        ctx.fill();
        ctx.stroke();
        // Windshield & rear glass
        ctx.fillStyle = spec.accent;
        this._roundRect(ctx, -hw + 0.75, -hd + 3.2, spec.w - 1.5, 2.2, 0.35);
        ctx.fill();
        this._roundRect(ctx, -hw + 0.85, hd - 4.4, spec.w - 1.7, 1.7, 0.3);
        ctx.fill();
        break;
      }

      case 'rug': {
        ctx.fillStyle = spec.color;
        ctx.globalAlpha = 0.75;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.18);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isSel ? '#E05D38' : spec.accent;
        ctx.lineWidth = isSel ? 0.16 : 0.1;
        ctx.strokeRect(-hw + 0.2, -hd + 0.2, spec.w - 0.4, spec.d - 0.4);
        break;
      }

      case 'patio_cover':
      case 'pergola': {
        // overhead: see-through so the furniture under it stays visible
        ctx.fillStyle = spec.shape === 'pergola' ? 'rgba(154, 110, 72, 0.10)' : 'rgba(120, 110, 95, 0.12)';
        ctx.fillRect(-hw, -hd, spec.w, spec.d);
        ctx.strokeStyle = isSel ? '#E05D38' : spec.shape === 'pergola' ? 'rgba(125, 88, 56, 0.7)' : 'rgba(90, 80, 70, 0.6)';
        ctx.lineWidth = isSel ? 0.16 : 0.1;
        ctx.setLineDash(spec.shape === 'pergola' ? [] : [0.6, 0.35]);
        ctx.strokeRect(-hw, -hd, spec.w, spec.d);
        ctx.setLineDash([]);
        if (spec.shape === 'pergola') {
          ctx.lineWidth = 0.06;
          for (let x = -hw + 1.2; x < hw; x += 1.2) {
            ctx.beginPath();
            ctx.moveTo(x, -hd);
            ctx.lineTo(x, hd);
            ctx.stroke();
          }
        }
        ctx.fillStyle = '#6E5840';
        for (const [px, py] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) ctx.fillRect(px - 0.3, py - 0.3, 0.6, 0.6);
        break;
      }

      case 'umbrella':
      case 'firepit':
      case 'trampoline':
      case 'tree': {
        const see = spec.shape === 'umbrella' || spec.shape === 'tree';
        ctx.fillStyle = spec.color;
        ctx.globalAlpha = see ? 0.35 : 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, hw, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.stroke();
        if (spec.shape === 'firepit' || spec.shape === 'trampoline') {
          ctx.fillStyle = spec.accent;
          ctx.beginPath();
          ctx.arc(0, 0, hw * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'hottub': {
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = spec.accent;
        this._roundRect(ctx, -hw + 0.5, -hd + 0.5, spec.w - 1, spec.d - 1, 0.8);
        ctx.fill();
        break;
      }

      default: {
        ctx.fillStyle = spec.color;
        this._roundRect(ctx, -hw, -hd, spec.w, spec.d, 0.14);
        ctx.fill();
        ctx.stroke();
        if (spec.shape === 'tv_console') {
          ctx.fillStyle = spec.accent;
          ctx.fillRect(-hw * 0.75, -0.18, spec.w * 0.75, 0.36);
        } else if (spec.shape === 'laundry') {
          ctx.strokeStyle = spec.accent;
          ctx.lineWidth = 0.08;
          ctx.beginPath();
          ctx.moveTo(0, -hd);
          ctx.lineTo(0, hd);
          ctx.stroke();
        }
      }
    }

    if (isSel) {
      // Direction indicator dot on front edge
      ctx.fillStyle = '#E05D38';
      ctx.beginPath();
      ctx.arc(0, hd + 0.35, 0.22, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawDimensions(ctx) {
    ctx.save();
    ctx.font = '600 0.72px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Show classic blueprint exterior dimensions when viewing the original layout
    const isOriginal = this.plan.meta?.proposalId === 'original';
    if (isOriginal) {
      for (const dim of ORIGINAL_DIMENSION_CALLOUTS) {
        const mx = (dim.x1 + dim.x2) / 2;
        const my = (dim.y1 + dim.y2) / 2;
        let ox = 0;
        let oy = 0;
        if (dim.side === 'top') oy = -1.1;
        if (dim.side === 'bottom') oy = 1.15;
        if (dim.side === 'left') ox = -1.25;
        if (dim.side === 'right') ox = 1.25;

        ctx.fillStyle = 'rgba(247, 245, 240, 0.88)';
        this._roundRect(ctx, mx + ox - 1.15, my + oy - 0.55, 2.3, 1.1, 0.25);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillText(dim.label, mx + ox, my + oy);
      }
    } else {
      // Dynamic exterior wall length labels for edited / addition plans
      for (const w of this.plan.walls) {
        if (w.kind !== 'exterior') continue;
        const len = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
        if (len < 3.5) continue;
        const mx = (w.x1 + w.x2) / 2;
        const my = (w.y1 + w.y2) / 2;
        const label = `${Number(len.toFixed(1))}'`;
        ctx.fillStyle = w.isNew ? 'rgba(31, 122, 92, 0.92)' : 'rgba(247, 245, 240, 0.9)';
        this._roundRect(ctx, mx - 1.1, my - 0.52, 2.2, 1.04, 0.25);
        ctx.fill();
        ctx.fillStyle = w.isNew ? '#FFFFFF' : '#334155';
        ctx.fillText(label, mx, my);
      }
    }
    ctx.restore();
  }

  _drawRoomHandles(ctx, r) {
    const handles = this._getRoomHandles(r);
    const size = Math.max(0.42, 7 / this.scale);
    ctx.save();
    for (const key of HANDLE_KEYS) {
      const h = handles[key];
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1F7A5C';
      ctx.lineWidth = Math.max(0.1, 2 / this.scale);
      ctx.beginPath();
      ctx.arc(h.x, h.y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawToolPreview(ctx) {
    if (this.drag && this.drag.type === 'draw_wall') {
      const d = this.drag;
      const len = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
      ctx.save();
      ctx.strokeStyle = '#1F7A5C';
      ctx.lineWidth = d.kind === 'exterior' ? 0.55 : 0.34;
      ctx.setLineDash([0.5, 0.3]);
      ctx.beginPath();
      ctx.moveTo(d.x1, d.y1);
      ctx.lineTo(d.x2, d.y2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (len > 0.5) {
        const mx = (d.x1 + d.x2) / 2;
        const my = (d.y1 + d.y2) / 2 - 1.0;
        ctx.fillStyle = '#1B232B';
        this._roundRect(ctx, mx - 1.5, my - 0.6, 3.0, 1.2, 0.3);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 0.72px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${len.toFixed(1)}'`, mx, my);
      }
      ctx.restore();
      return;
    }

    if (this.drag && this.drag.type === 'draw_room') {
      const d = this.drag;
      const rx = Math.min(d.x1, d.x2);
      const ry = Math.min(d.y1, d.y2);
      const rw = Math.abs(d.x2 - d.x1);
      const rh = Math.abs(d.y2 - d.y1);
      if (rw > 0.5 && rh > 0.5) {
        ctx.save();
        ctx.fillStyle = 'rgba(31, 122, 92, 0.16)';
        ctx.strokeStyle = '#1F7A5C';
        ctx.lineWidth = 0.25;
        ctx.setLineDash([0.5, 0.3]);
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.setLineDash([]);
        ctx.fillStyle = '#135A43';
        ctx.font = '700 0.85px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${rw.toFixed(1)}' × ${rh.toFixed(1)}' (${Math.round(rw * rh)} sf)`, rx + rw / 2, ry + rh / 2);
        ctx.restore();
      }
      return;
    }

    if ((this.tool.mode === 'door' || this.tool.mode === 'window') && this.hoverWallSnap) {
      const snap = this.hoverWallSnap;
      ctx.save();
      ctx.strokeStyle = '#1F7A5C';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.arc(snap.x, snap.y, 0.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (this.tool.mode === 'furniture' && this.hoverWorld && this.tool.subType) {
      const spec = FURNITURE_BY_ID[this.tool.subType];
      if (spec) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        this._drawFurniture(ctx, {
          id: '__preview',
          catalogId: this.tool.subType,
          x: this._snap(this.hoverWorld.x, 0.25),
          y: this._snap(this.hoverWorld.y, 0.25),
          rot: 0,
        });
        ctx.restore();
      }
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
}
