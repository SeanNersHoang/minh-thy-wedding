// HomelessWilliams — Build directly in the 3D view (build-mode style)
//
// Room tool: drag on the ground to pull out a room (walls come with it).
// Wall tool: drag a wall. Door / window tools: hover a wall, a ghost snaps on, click to place.
// Furniture: a ghost follows the cursor, click to drop.  Delete tool: click anything to remove it.
// Select tool: click a room to select it, drag it to move it, drag its arrows to push / pull a wall.
// Everything snaps to a 6-inch grid, and shows a green (OK) or red (not allowed) preview
// with live size, so the back-only rule is visible before you let go.

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
import { ROOM_TYPES, DOOR_TYPES, WINDOW_TYPES, FURNITURE_BY_ID } from './catalog.js';
import { backyardZoneRects, isRoomAllowed, whyNotAllowed, HOUSE_BACK_Y, DEFAULT_MAX_DEPTH } from './planner.js';

const OK_COLOR = '#1F7A5C';
const BAD_COLOR = '#C94A38';
const FLOOR_Y = 0.2;

function snap(v, step = 0.5) {
  return Math.round(v / step) * step;
}

function pointToSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + dx * t;
  const cy = y1 + dy * t;
  return { dist: Math.hypot(px - cx, py - cy), t, len: Math.sqrt(lenSq) };
}

function fmtFt(v) {
  return `${Number.isInteger(v) ? v : v.toFixed(1)}\u2032`;
}

export class Build3D {
  constructor(r3d, callbacks) {
    this.r3d = r3d;
    this.cb = callbacks;
    this.tool = { mode: 'select', subType: null };
    this.buildDepth = DEFAULT_MAX_DEPTH;
    this.drag = null;
    this.hover = null;
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR_Y);

    this.helpers = new THREE.Group();
    r3d.scene.add(this.helpers);
    this.ghost = new THREE.Group();
    r3d.scene.add(this.ghost);
    this.handles = new THREE.Group();
    r3d.scene.add(this.handles);

    this.tip = document.createElement('div');
    this.tip.className = 'build-tip';
    this.tip.hidden = true;
    r3d.container.appendChild(this.tip);

    this._buildZone();
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------
  setTool(tool) {
    this.tool = tool;
    this.drag = null;
    this._clearGhost();
    this.tip.hidden = true;
    this.grid.visible = tool.mode !== 'select';
    this.r3d.renderer.domElement.style.cursor = tool.mode === 'select' ? 'grab' : tool.mode === 'delete' ? 'not-allowed' : 'crosshair';
    this.r3d.needsRender = true;
  }

  setBuildDepth(depth) {
    if (depth === this.buildDepth) return;
    this.buildDepth = depth;
    this._buildZone();
  }

  // Called by Render3D after it rebuilds the house
  afterRebuild() {
    this._buildHandles();
  }

  // ---------------------------------------------------------------------------
  // Scene helpers: backyard zone, grid, labels
  // ---------------------------------------------------------------------------
  _buildZone() {
    while (this.helpers.children.length) this.helpers.remove(this.helpers.children[0]);
    const zoneMat = new THREE.MeshBasicMaterial({ color: '#4C9A68', transparent: true, opacity: 0.22, depthWrite: false });
    for (const z of backyardZoneRects(this.buildDepth)) {
      if (z.w <= 0 || z.h <= 0) continue;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(z.w, z.h), zoneMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(z.x + z.w / 2, -0.1, z.y + z.h / 2);
      this.helpers.add(m);
    }
    // dashed outline of the build area
    const top = HOUSE_BACK_Y - this.buildDepth;
    const pts = [
      new THREE.Vector3(0, -0.08, HOUSE_BACK_Y),
      new THREE.Vector3(0, -0.08, top),
      new THREE.Vector3(42.5, -0.08, top),
      new THREE.Vector3(42.5, -0.08, 12.5),
    ];
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineDashedMaterial({ color: OK_COLOR, dashSize: 0.8, gapSize: 0.5 })
    );
    line.computeLineDistances();
    this.helpers.add(line);

    const yardLabel = this._groundLabel('BACKYARD \u00B7 YOU CAN BUILD HERE', 21.25, top + 2.2, 26, OK_COLOR);
    yardLabel.rotation.z = Math.PI; // reads the right way up when looking from the backyard
    this.helpers.add(yardLabel);
    this.helpers.add(this._groundLabel('FRONT YARD \u00B7 NO BUILDING', 21.25, 40.5, 20, '#7A6F62'));

    // 1-foot grid over the buildable area (shown while a build tool is active)
    const size = 60;
    this.grid = new THREE.GridHelper(size, size, '#2E6B52', '#2E6B52');
    this.grid.material.transparent = true;
    this.grid.material.opacity = 0.22;
    this.grid.position.set(21, FLOOR_Y - 0.17, 10);
    this.grid.visible = this.tool.mode !== 'select';
    this.helpers.add(this.grid);
    this.r3d.needsRender = true;
  }

  _groundLabel(text, x, z, widthFt, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.font = '700 52px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 512, 50);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(widthFt, (widthFt * 96) / 1024), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, -0.05, z);
    return m;
  }

  // ---------------------------------------------------------------------------
  // Ghost previews
  // ---------------------------------------------------------------------------
  _clearGhost() {
    while (this.ghost.children.length) this.ghost.remove(this.ghost.children[0]);
    this.r3d.needsRender = true;
  }

  _ghostMat(ok, opacity = 0.38) {
    return new THREE.MeshBasicMaterial({ color: ok ? OK_COLOR : BAD_COLOR, transparent: true, opacity, depthWrite: false });
  }

  _ghostRoom(rect, ok) {
    this._clearGhost();
    if (rect.w <= 0 || rect.h <= 0) return;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(rect.w, 0.12, rect.h), this._ghostMat(ok, 0.45));
    floor.position.set(rect.x + rect.w / 2, FLOOR_Y + 0.08, rect.y + rect.h / 2);
    this.ghost.add(floor);
    // translucent walls rising around it
    const wallH = 3.2;
    const mat = this._ghostMat(ok, 0.28);
    const sides = [
      [rect.x + rect.w / 2, rect.y, rect.w, 0.35],
      [rect.x + rect.w / 2, rect.y + rect.h, rect.w, 0.35],
      [rect.x, rect.y + rect.h / 2, 0.35, rect.h],
      [rect.x + rect.w, rect.y + rect.h / 2, 0.35, rect.h],
    ];
    for (const [cx, cz, w, d] of sides) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), mat);
      m.position.set(cx, FLOOR_Y + wallH / 2, cz);
      this.ghost.add(m);
    }
    this.r3d.needsRender = true;
  }

  _ghostWall(x1, y1, x2, y2, ok) {
    this._clearGhost();
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 0.1) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, 8.2, 0.45), this._ghostMat(ok, 0.45));
    m.position.set((x1 + x2) / 2, FLOOR_Y + 4.1, (y1 + y2) / 2);
    m.rotation.y = -Math.atan2(y2 - y1, x2 - x1);
    this.ghost.add(m);
    this.r3d.needsRender = true;
  }

  _ghostOpening(snapHit, width, bottom, top, ok) {
    this._clearGhost();
    const w = snapHit.wall;
    const ang = Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
    const cx = w.x1 + (w.x2 - w.x1) * (snapHit.offset / snapHit.len);
    const cz = w.y1 + (w.y2 - w.y1) * (snapHit.offset / snapHit.len);
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, top - bottom, 0.9), this._ghostMat(ok, 0.55));
    m.position.set(cx, FLOOR_Y + (top + bottom) / 2, cz);
    m.rotation.y = -ang;
    this.ghost.add(m);
    this.r3d.needsRender = true;
  }

  _ghostFurniture(catalogId, x, y, rot = 0) {
    this._clearGhost();
    const spec = FURNITURE_BY_ID[catalogId];
    if (!spec) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(spec.w, Math.max(0.3, spec.h), spec.d), this._ghostMat(true, 0.45));
    m.position.set(x, FLOOR_Y + Math.max(0.3, spec.h) / 2, y);
    m.rotation.y = (-rot * Math.PI) / 180;
    this.ghost.add(m);
    this.r3d.needsRender = true;
  }

  _showTip(clientX, clientY, text, bad = false) {
    const rect = this.r3d.container.getBoundingClientRect();
    this.tip.textContent = text;
    this.tip.classList.toggle('bad', bad);
    this.tip.style.left = `${clientX - rect.left + 16}px`;
    this.tip.style.top = `${clientY - rect.top + 18}px`;
    this.tip.hidden = false;
  }

  // ---------------------------------------------------------------------------
  // Resize arrows for the selected room (push / pull walls)
  // ---------------------------------------------------------------------------
  _buildHandles() {
    while (this.handles.children.length) this.handles.remove(this.handles.children[0]);
    const sel = this.r3d.selection;
    const plan = this.r3d.plan;
    if (!sel || sel.kind !== 'room' || !plan) return;
    const r = plan.rooms.find((rm) => rm.id === sel.id);
    if (!r) return;
    const mat = new THREE.MeshLambertMaterial({ color: '#E05D38' });
    const spots = [
      ['n', r.x + r.w / 2, r.y, Math.PI],
      ['s', r.x + r.w / 2, r.y + r.h, 0],
      ['w', r.x, r.y + r.h / 2, -Math.PI / 2],
      ['e', r.x + r.w, r.y + r.h / 2, Math.PI / 2],
    ];
    for (const [edge, x, z, rot] of spots) {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.25, 24), mat);
      disc.userData = { handle: edge, roomId: r.id };
      g.add(disc);
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 16), new THREE.MeshLambertMaterial({ color: '#FFFFFF' }));
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.25, 0.1);
      arrow.userData = { handle: edge, roomId: r.id };
      g.add(arrow);
      g.rotation.y = rot;
      g.position.set(x, FLOOR_Y + 2.4, z);
      this.handles.add(g);
    }
    this.r3d.needsRender = true;
  }

  // ---------------------------------------------------------------------------
  // Picking helpers
  // ---------------------------------------------------------------------------
  _ray(clientX, clientY) {
    const rect = this.r3d.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.r3d.raycaster.setFromCamera(ndc, this.r3d.camera);
    return this.r3d.raycaster;
  }

  _ground(clientX, clientY) {
    const ray = this._ray(clientX, clientY).ray;
    const p = new THREE.Vector3();
    if (!ray.intersectPlane(this.plane, p)) return null;
    return { x: p.x, y: p.z };
  }

  _closestWall(x, y, maxDist = 2.2) {
    let best = null;
    for (const w of this.r3d.plan?.walls || []) {
      const hit = pointToSeg(x, y, w.x1, w.y1, w.x2, w.y2);
      if (hit.dist <= maxDist && (!best || hit.dist < best.dist)) best = { wall: w, offset: hit.t * hit.len, len: hit.len, dist: hit.dist };
    }
    return best;
  }

  _pickHandle(clientX, clientY) {
    const hits = this._ray(clientX, clientY).intersectObjects(this.handles.children, true);
    return hits.length ? hits[0].object.userData : null;
  }

  _pickItem(clientX, clientY) {
    const hits = this._ray(clientX, clientY)
      .intersectObjects(this.r3d.pickables, false)
      .filter((h) => {
        let o = h.object;
        while (o) {
          if (!o.visible) return false;
          o = o.parent;
        }
        return true;
      });
    if (!hits.length) return null;
    const item = hits.find((h) => h.object.userData?.pickKind === 'door' || h.object.userData?.pickKind === 'furniture') || hits[0];
    return item.object.userData?.pickKind ? { kind: item.object.userData.pickKind, id: item.object.userData.pickId } : null;
  }

  _roomCheck(rect) {
    const ok = isRoomAllowed(rect, this.buildDepth);
    return { ok, why: ok ? '' : whyNotAllowed(rect, this.buildDepth) };
  }

  // ---------------------------------------------------------------------------
  // Pointer handling (returns true when the build tool used the event)
  // ---------------------------------------------------------------------------
  onPointerDown(e) {
    if (e.button !== 0 || !this.r3d.plan) return false;
    const mode = this.tool.mode;
    const g = this._ground(e.clientX, e.clientY);
    if (!g) return false;

    if (mode === 'room') {
      const x = snap(g.x);
      const y = snap(g.y);
      this.drag = { type: 'room', x1: x, y1: y, x2: x, y2: y };
      return true;
    }
    if (mode === 'wall') {
      const x = snap(g.x);
      const y = snap(g.y);
      this.drag = { type: 'wall', x1: x, y1: y, x2: x, y2: y };
      return true;
    }
    if (mode === 'door' || mode === 'window' || mode === 'furniture' || mode === 'delete') {
      this.drag = { type: 'tap', mode, sx: e.clientX, sy: e.clientY };
      return true;
    }

    // Select tool: arrows first, then rooms / furniture
    const handle = this._pickHandle(e.clientX, e.clientY);
    if (handle) {
      const r = this.r3d.plan.rooms.find((rm) => rm.id === handle.roomId);
      if (r) {
        this.drag = { type: 'resize', id: r.id, edge: handle.handle, orig: { x: r.x, y: r.y, w: r.w, h: r.h }, rect: { x: r.x, y: r.y, w: r.w, h: r.h } };
        return true;
      }
    }
    const hit = this._pickItem(e.clientX, e.clientY);
    if (hit && (hit.kind === 'room' || hit.kind === 'furniture')) {
      const list = hit.kind === 'room' ? this.r3d.plan.rooms : this.r3d.plan.furniture;
      const obj = list.find((o) => o.id === hit.id);
      if (obj) {
        this.drag = { type: 'move', kind: hit.kind, id: hit.id, start: g, sx: e.clientX, sy: e.clientY, moved: false, origX: obj.x, origY: obj.y };
        return true;
      }
    }
    return false;
  }

  onPointerMove(e) {
    if (!this.r3d.plan) return false;
    const g = this._ground(e.clientX, e.clientY);
    if (!g) return Boolean(this.drag);
    const d = this.drag;
    const mode = this.tool.mode;

    if (d?.type === 'room') {
      d.x2 = snap(g.x);
      d.y2 = snap(g.y);
      const rect = { x: Math.min(d.x1, d.x2), y: Math.min(d.y1, d.y2), w: Math.abs(d.x2 - d.x1), h: Math.abs(d.y2 - d.y1), type: this.tool.subType };
      const chk = this._roomCheck(rect);
      this._ghostRoom(rect, chk.ok);
      const label = ROOM_TYPES[this.tool.subType]?.label || 'Room';
      this._showTip(e.clientX, e.clientY, chk.ok ? `${label} · ${fmtFt(rect.w)} × ${fmtFt(rect.h)} · ${Math.round(rect.w * rect.h)} sq ft` : chk.why, !chk.ok);
      return true;
    }
    if (d?.type === 'wall') {
      let x2 = snap(g.x);
      let y2 = snap(g.y);
      if (Math.abs(x2 - d.x1) > Math.abs(y2 - d.y1)) y2 = d.y1;
      else x2 = d.x1;
      d.x2 = x2;
      d.y2 = y2;
      this._ghostWall(d.x1, d.y1, x2, y2, true);
      this._showTip(e.clientX, e.clientY, `Wall · ${fmtFt(Math.hypot(x2 - d.x1, y2 - d.y1))}`);
      return true;
    }
    if (d?.type === 'resize') {
      const o = d.orig;
      const r = { ...o };
      const sx = snap(g.x);
      const sy = snap(g.y);
      if (d.edge === 'n') {
        r.y = Math.min(o.y + o.h - 3, sy);
        r.h = o.y + o.h - r.y;
      } else if (d.edge === 's') {
        r.h = Math.max(3, sy - o.y);
      } else if (d.edge === 'w') {
        r.x = Math.min(o.x + o.w - 3, sx);
        r.w = o.x + o.w - r.x;
      } else {
        r.w = Math.max(3, sx - o.x);
      }
      d.rect = r;
      const chk = this._roomCheck(r);
      this._ghostRoom(r, chk.ok);
      this._showTip(e.clientX, e.clientY, chk.ok ? `${fmtFt(r.w)} × ${fmtFt(r.h)} · ${Math.round(r.w * r.h)} sq ft` : chk.why, !chk.ok);
      return true;
    }
    if (d?.type === 'move') {
      if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return true;
      d.moved = true;
      const dx = snap(g.x - d.start.x);
      const dy = snap(g.y - d.start.y);
      d.dx = dx;
      d.dy = dy;
      if (d.kind === 'room') {
        const r = this.r3d.plan.rooms.find((rm) => rm.id === d.id);
        const rect = { x: d.origX + dx, y: d.origY + dy, w: r.w, h: r.h, type: r.type };
        const chk = this._roomCheck(rect);
        this._ghostRoom(rect, chk.ok);
        this._showTip(e.clientX, e.clientY, chk.ok ? `Move ${r.name}` : chk.why, !chk.ok);
      } else {
        const f = this.r3d.plan.furniture.find((it) => it.id === d.id);
        this._ghostFurniture(f.catalogId, snap(d.origX + dx, 0.25), snap(d.origY + dy, 0.25), f.rot || 0);
      }
      return true;
    }
    if (d) return true;

    // Hover previews
    if (mode === 'door' || mode === 'window') {
      const hit = this._closestWall(g.x, g.y);
      if (hit) {
        const spec = mode === 'door' ? DOOR_TYPES[this.tool.subType] || DOOR_TYPES.interior : WINDOW_TYPES[this.tool.subType] || WINDOW_TYPES.standard;
        const width = Math.min(spec.width, hit.len - 0.6);
        hit.offset = Math.max(width / 2 + 0.2, Math.min(hit.len - width / 2 - 0.2, snap(hit.offset, 0.25)));
        const bottom = mode === 'door' ? 0 : spec.sill;
        const top = mode === 'door' ? 7 : spec.sill + spec.height;
        this._ghostOpening(hit, width, bottom, top, width >= 1.5);
        this._showTip(e.clientX, e.clientY, `${spec.label} · click to place`);
      } else {
        this._clearGhost();
        this._showTip(e.clientX, e.clientY, `Point at a wall`, true);
      }
      return false;
    }
    if (mode === 'furniture') {
      this._ghostFurniture(this.tool.subType, snap(g.x, 0.25), snap(g.y, 0.25));
      this._showTip(e.clientX, e.clientY, `${FURNITURE_BY_ID[this.tool.subType]?.name || 'Item'} · click to place`);
      return false;
    }
    if (mode === 'room') {
      const spec = ROOM_TYPES[this.tool.subType] || ROOM_TYPES.bedroom;
      this._showTip(e.clientX, e.clientY, `Drag to draw a ${spec.label.toLowerCase()} (or click for ${spec.defaultW}\u2032 × ${spec.defaultH}\u2032)`);
      return false;
    }
    if (mode === 'wall') {
      this._showTip(e.clientX, e.clientY, 'Drag to draw a wall');
      return false;
    }
    if (mode === 'delete') {
      const hit = this._pickItem(e.clientX, e.clientY);
      const wall = !hit || hit.kind === 'room' ? this._closestWall(g.x, g.y, 0.6) : null;
      this._clearGhost();
      if (wall) {
        this._ghostWall(wall.wall.x1, wall.wall.y1, wall.wall.x2, wall.wall.y2, false);
        this._showTip(e.clientX, e.clientY, 'Click to knock out this wall', true);
      } else if (hit) {
        let name = hit.kind;
        if (hit.kind === 'room') name = this.r3d.plan.rooms.find((r) => r.id === hit.id)?.name;
        else if (hit.kind === 'furniture') name = FURNITURE_BY_ID[this.r3d.plan.furniture.find((f) => f.id === hit.id)?.catalogId]?.name?.toLowerCase();
        this._showTip(e.clientX, e.clientY, `Click to remove ${name || hit.kind}`, true);
      } else {
        this.tip.hidden = true;
      }
      return false;
    }
    return false;
  }

  onPointerUp(e) {
    const d = this.drag;
    this.drag = null;
    if (!d) return false;
    this._clearGhost();
    this.tip.hidden = true;

    if (d.type === 'room') {
      const w = Math.abs(d.x2 - d.x1);
      const h = Math.abs(d.y2 - d.y1);
      if (w >= 3 && h >= 3) {
        this.cb.onAddRoom(Math.min(d.x1, d.x2), Math.min(d.y1, d.y2), w, h, this.tool.subType || 'bedroom');
      } else {
        const spec = ROOM_TYPES[this.tool.subType] || ROOM_TYPES.bedroom;
        this.cb.onAddRoom(snap(d.x1 - spec.defaultW / 2), snap(d.y1 - spec.defaultH / 2), spec.defaultW, spec.defaultH, this.tool.subType || 'bedroom');
      }
      return true;
    }
    if (d.type === 'wall') {
      if (Math.hypot(d.x2 - d.x1, d.y2 - d.y1) >= 1) this.cb.onAddWall(d.x1, d.y1, d.x2, d.y2, this.tool.subType || 'interior');
      return true;
    }
    if (d.type === 'resize') {
      const r = d.rect;
      const o = d.orig;
      if (r.x !== o.x || r.y !== o.y || r.w !== o.w || r.h !== o.h) this.cb.onRoomRect(d.id, r);
      return true;
    }
    if (d.type === 'move') {
      if (!d.moved) {
        this.cb.onSelect({ kind: d.kind, id: d.id });
        return true;
      }
      if (d.kind === 'room') {
        const r = this.r3d.plan.rooms.find((rm) => rm.id === d.id);
        if (r) this.cb.onRoomRect(d.id, { x: d.origX + d.dx, y: d.origY + d.dy, w: r.w, h: r.h });
      } else {
        this.cb.onMoveFurniture(d.id, snap(d.origX + d.dx, 0.25), snap(d.origY + d.dy, 0.25));
      }
      return true;
    }
    if (d.type === 'tap') {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8) return true; // was a drag
      const g = this._ground(e.clientX, e.clientY);
      if (!g) return true;
      if (d.mode === 'door' || d.mode === 'window') {
        const hit = this._closestWall(g.x, g.y);
        if (!hit) {
          this.cb.onNotify(`Click right on a wall to place the ${d.mode}.`);
          return true;
        }
        if (d.mode === 'door') this.cb.onPlaceDoor(hit.wall.id, snap(hit.offset, 0.25), this.tool.subType || 'interior');
        else this.cb.onPlaceWindow(hit.wall.id, snap(hit.offset, 0.25), this.tool.subType || 'standard');
      } else if (d.mode === 'furniture') {
        this.cb.onPlaceFurniture(this.tool.subType, snap(g.x, 0.25), snap(g.y, 0.25));
      } else if (d.mode === 'delete') {
        const hit = this._pickItem(e.clientX, e.clientY);
        const wall = !hit || hit.kind === 'room' ? this._closestWall(g.x, g.y, 0.6) : null;
        if (wall) this.cb.onDelete({ kind: 'wall', id: wall.wall.id });
        else if (hit) this.cb.onDelete(hit);
      }
      return true;
    }
    return false;
  }
}
