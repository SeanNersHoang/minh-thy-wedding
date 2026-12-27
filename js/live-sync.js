/**
 * Unified Real-Time Room & Leaderboard Sync Engine (window.LiveSync)
 * ------------------------------------------------------------------
 * - When window.FIREBASE_CONFIG.databaseURL is set:
 *     Uses Firebase Realtime Database v10 Web SDK for instant (<100ms) sync
 *     across 20–30+ phones and the Host projector screen.
 * - When databaseURL is empty:
 *     Falls back seamlessly to browser BroadcastChannel + localStorage so you
 *     can test Host Screen (Tab 1) + Guest Phone (Tab 2) immediately!
 */
(function () {
  'use strict';

  const STORAGE_PREFIX = 'minhThyLiveRoom_';
  const CHANNEL_NAME = 'minh-thy-live-sync-v1';

  let fbReadyPromise = null;
  let fbDb = null;
  let fbMod = null;

  function getDatabaseUrl() {
    const cfg = window.FIREBASE_CONFIG || {};
    return (cfg.databaseURL || '').trim().replace(/\/+$/, '');
  }

  function isFirebaseConfigured() {
    return /^https:\/\/.+\.(firebaseio\.com|firebasedatabase\.app)$/i.test(getDatabaseUrl());
  }

  async function ensureFirebase() {
    if (!isFirebaseConfigured()) return null;
    if (fbDb && fbMod) return { db: fbDb, mod: fbMod };
    if (!fbReadyPromise) {
      fbReadyPromise = (async () => {
        const [appMod, dbMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js')
        ]);
        const app = appMod.initializeApp({ databaseURL: getDatabaseUrl() });
        fbDb = dbMod.getDatabase(app);
        fbMod = dbMod;
        return { db: fbDb, mod: fbMod };
      })();
    }
    return fbReadyPromise;
  }

  // --------------------------------------------------------------------------
  // LOCAL MULTI-TAB FALLBACK (BroadcastChannel + localStorage)
  // --------------------------------------------------------------------------
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
  const localListeners = new Map(); // key -> Set<fn>

  function localRead(path) {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PREFIX + path) || 'null');
    } catch (_) {
      return null;
    }
  }

  function localWrite(path, val) {
    localStorage.setItem(STORAGE_PREFIX + path, JSON.stringify(val));
    if (bc) bc.postMessage({ path, val });
    notifyLocal(path, val);
  }

  function notifyLocal(path, val) {
    const subs = localListeners.get(path);
    if (subs) subs.forEach((fn) => fn(val));
  }

  if (bc) {
    bc.addEventListener('message', (e) => {
      if (e.data && e.data.path) {
        notifyLocal(e.data.path, e.data.val);
      }
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith(STORAGE_PREFIX)) {
      const path = e.key.slice(STORAGE_PREFIX.length);
      notifyLocal(path, localRead(path));
    }
  });

  // Helper to cleanly read/update a room object in local mode
  function localMutateRoom(roomCode, mutator) {
    const key = `rooms/${roomCode}`;
    const current = localRead(key);
    const next = mutator(current ? JSON.parse(JSON.stringify(current)) : null);
    localWrite(key, next);
    return next;
  }

  // --------------------------------------------------------------------------
  // PUBLIC API
  // --------------------------------------------------------------------------
  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  function generatePlayerId() {
    return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function normalizeCode(code) {
    return String(code || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
  }

  /**
   * Create or reset a live Host room.
   */
  async function createRoom(roomCode, roundCount) {
    const code = normalizeCode(roomCode) || generateRoomCode();
    const initialRoom = {
      code,
      status: 'open', // 'open' (guests play at their own pace) | 'podium' (winners revealed)
      roundIndex: 0,
      roundCount: roundCount || 7,
      roundNonce: Date.now(),
      createdAt: Date.now(),
      players: {}
    };

    const fb = await ensureFirebase();
    if (fb) {
      await fb.mod.set(fb.mod.ref(fb.db, `rooms/${code}`), initialRoom);
    } else {
      localWrite(`rooms/${code}`, initialRoom);
    }
    return initialRoom;
  }

  /**
   * Host updates room status / roundIndex.
   */
  async function updateRoomState(roomCode, patch) {
    const code = normalizeCode(roomCode);
    const fb = await ensureFirebase();
    if (fb) {
      await fb.mod.update(fb.mod.ref(fb.db, `rooms/${code}`), patch);
    } else {
      localMutateRoom(code, (room) => Object.assign(room || { code, players: {} }, patch));
    }
  }

  /**
   * Check if a room exists before a guest joins.
   */
  async function getRoom(roomCode) {
    const code = normalizeCode(roomCode);
    if (!code) return null;
    const fb = await ensureFirebase();
    if (fb) {
      const snap = await fb.mod.get(fb.mod.ref(fb.db, `rooms/${code}`));
      return snap.exists() ? snap.val() : null;
    }
    return localRead(`rooms/${code}`);
  }

  /**
   * Guest joins a live room.
   */
  async function joinRoom(roomCode, playerName, extra) {
    const code = normalizeCode(roomCode);
    const cleanName = String(playerName || 'Wedding Guest').trim().slice(0, 28) || 'Wedding Guest';
    const playerId = generatePlayerId();
    const playerData = Object.assign(
      {
        id: playerId,
        name: cleanName,
        totalScore: 0,
        lastDelta: 0,
        rounds: {},
        joinedAt: Date.now()
      },
      extra || {}
    );

    const fb = await ensureFirebase();
    if (fb) {
      await fb.mod.set(fb.mod.ref(fb.db, `rooms/${code}/players/${playerId}`), playerData);
    } else {
      localMutateRoom(code, (room) => {
        if (!room) {
          room = {
            code,
            status: 'open',
            roundIndex: 0,
            roundCount: 8,
            roundNonce: Date.now(),
            createdAt: Date.now(),
            players: {}
          };
        }
        room.players = room.players || {};
        room.players[playerId] = playerData;
        return room;
      });
    }
    return playerData;
  }

  /**
   * Guest submits points for a completed round (idempotent per roundIndex).
   */
  async function submitRoundScore(roomCode, playerId, roundIndex, points, extraPatch) {
    const code = normalizeCode(roomCode);
    const pts = Math.max(0, Math.round(Number(points) || 0));
    const fb = await ensureFirebase();

    if (fb) {
      const playerRef = fb.mod.ref(fb.db, `rooms/${code}/players/${playerId}`);
      const snap = await fb.mod.get(playerRef);
      const player = snap.exists() ? snap.val() : { rounds: {} };
      const rounds = Object.assign({}, player.rounds || {});
      rounds[String(roundIndex)] = pts;
      const totalScore = Object.values(rounds).reduce((sum, v) => sum + (Number(v) || 0), 0);
      await fb.mod.update(
        playerRef,
        Object.assign(
          {
            rounds,
            totalScore,
            lastDelta: pts,
            lastRoundSubmitted: roundIndex,
            updatedAt: Date.now()
          },
          extraPatch || {}
        )
      );
      return totalScore;
    }

    let total = 0;
    localMutateRoom(code, (room) => {
      if (!room || !room.players || !room.players[playerId]) return room;
      const p = room.players[playerId];
      p.rounds = p.rounds || {};
      p.rounds[String(roundIndex)] = pts;
      total = Object.values(p.rounds).reduce((sum, v) => sum + (Number(v) || 0), 0);
      p.totalScore = total;
      p.lastDelta = pts;
      p.lastRoundSubmitted = roundIndex;
      p.updatedAt = Date.now();
      Object.assign(p, extraPatch || {});
      return room;
    });
    return total;
  }

  /**
   * Patch a single player's record (status, progress, stats...).
   */
  async function updatePlayer(roomCode, playerId, patch) {
    const code = normalizeCode(roomCode);
    const fb = await ensureFirebase();
    if (fb) {
      await fb.mod.update(fb.mod.ref(fb.db, `rooms/${code}/players/${playerId}`), patch);
      return;
    }
    localMutateRoom(code, (room) => {
      if (!room || !room.players || !room.players[playerId]) return room;
      Object.assign(room.players[playerId], patch);
      return room;
    });
  }

  /**
   * Admin: remove one player from a room.
   */
  async function removePlayer(roomCode, playerId) {
    const code = normalizeCode(roomCode);
    const fb = await ensureFirebase();
    // Mark as removed first so a phone that is still playing can't re-add itself.
    if (fb) {
      await fb.mod.set(fb.mod.ref(fb.db, `rooms/${code}/removed/${playerId}`), true);
      await fb.mod.remove(fb.mod.ref(fb.db, `rooms/${code}/players/${playerId}`));
      return;
    }
    localMutateRoom(code, (room) => {
      if (!room) return room;
      room.removed = Object.assign({}, room.removed, { [playerId]: true });
      if (room.players) delete room.players[playerId];
      return room;
    });
  }

  /**
   * Admin: wipe a solo high-score board.
   */
  async function clearHighScores(boardKey) {
    const fb = await ensureFirebase();
    if (fb) {
      await fb.mod.remove(fb.mod.ref(fb.db, `highscores/${boardKey}`));
      return;
    }
    localWrite(`highscores_${boardKey}`, []);
  }

  /**
   * Subscribe to live room updates. Returns an unsubscribe function.
   */
  async function subscribeRoom(roomCode, callback) {
    const code = normalizeCode(roomCode);
    const fb = await ensureFirebase();
    if (fb) {
      const r = fb.mod.ref(fb.db, `rooms/${code}`);
      const unsub = fb.mod.onValue(r, (snap) => {
        callback(snap.exists() ? snap.val() : null);
      });
      return unsub;
    }

    const key = `rooms/${code}`;
    if (!localListeners.has(key)) localListeners.set(key, new Set());
    localListeners.get(key).add(callback);
    // Emit immediately
    callback(localRead(key));
    return () => {
      const set = localListeners.get(key);
      if (set) set.delete(callback);
    };
  }

  /**
   * Standalone High-Score Board (for solo / 3D / arcade play outside a live room).
   */
  async function submitHighScore(boardKey, name, score, limit = 12) {
    const entry = {
      name: String(name || 'Wedding Guest').trim().slice(0, 28) || 'Wedding Guest',
      score: Math.max(0, Math.round(Number(score) || 0)),
      ts: Date.now()
    };

    const fb = await ensureFirebase();
    if (fb) {
      const listRef = fb.mod.ref(fb.db, `highscores/${boardKey}`);
      const newRef = fb.mod.push(listRef);
      await fb.mod.set(newRef, entry);
      const snap = await fb.mod.get(listRef);
      const rows = snap.exists() ? Object.values(snap.val()) : [];
      rows.sort((a, b) => b.score - a.score);
      return rows.slice(0, limit);
    }

    const localKey = `highscores_${boardKey}`;
    const rows = localRead(localKey) || [];
    rows.push(entry);
    rows.sort((a, b) => b.score - a.score);
    localWrite(localKey, rows.slice(0, 200));
    return rows.slice(0, limit);
  }

  async function getHighScores(boardKey, limit = 12) {
    const fb = await ensureFirebase();
    if (fb) {
      const snap = await fb.mod.get(fb.mod.ref(fb.db, `highscores/${boardKey}`));
      const rows = snap.exists() ? Object.values(snap.val()) : [];
      rows.sort((a, b) => b.score - a.score);
      return rows.slice(0, limit);
    }
    const rows = localRead(`highscores_${boardKey}`) || [];
    rows.sort((a, b) => b.score - a.score);
    return rows.slice(0, limit);
  }

  /**
   * Sort room players into ranked leaderboard array.
   */
  function getRankedPlayers(room) {
    if (!room || !room.players) return [];
    const removed = room.removed || {};
    return Object.values(room.players)
      .filter((p) => p && p.id && !removed[p.id] && p.name)
      .sort((a, b) => {
      if ((b.totalScore || 0) !== (a.totalScore || 0)) {
        return (b.totalScore || 0) - (a.totalScore || 0);
      }
      // Same score: less total time answering questions ranks higher, then whoever finished first
      const am = a.answerMs == null ? Infinity : a.answerMs;
      const bm = b.answerMs == null ? Infinity : b.answerMs;
      if (am !== bm) return am - bm;
      const af = a.finishedAt || Infinity;
      const bf = b.finishedAt || Infinity;
      if (af !== bf) return af - bf;
      return (a.joinedAt || 0) - (b.joinedAt || 0);
    });
  }

  window.LiveSync = {
    isFirebaseConfigured,
    getModeLabel: () => (isFirebaseConfigured() ? 'Firebase Live' : 'Local Multi-Tab Demo'),
    generateRoomCode,
    normalizeCode,
    createRoom,
    updateRoomState,
    getRoom,
    joinRoom,
    submitRoundScore,
    updatePlayer,
    removePlayer,
    clearHighScores,
    subscribeRoom,
    submitHighScore,
    getHighScores,
    getRankedPlayers
  };
})();
