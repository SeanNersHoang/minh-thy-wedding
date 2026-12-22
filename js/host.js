/**
 * Minh & Thy — Wedding Game Host Screen (host.html, for the projector / TV)
 *
 * Guests scan the QR code and each plays their own ~5-minute run whenever they
 * like. This screen shows the live Top 10 as scores come in, and "Reveal
 * winners" freezes the standings and shows the podium.
 *
 * Tips:
 *  - host.html?room=ABCD reopens a specific room (the room also survives a refresh).
 *  - Rooms whose code starts with TEST (host.html?room=TEST) are practice rooms
 *    where players can replay as often as they like.
 */
(function () {
  'use strict';

  const Sync = window.LiveSync;
  if (!Sync) return;

  const $ = (sel) => document.querySelector(sel);
  const ROUND_COUNT = 11; // must match SHOW_PLAN in js/game.js

  let roomCode = '';
  let currentRoom = null;
  let unsubRoom = null;
  let confettiFiredFor = 0;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildJoinUrl(code) {
    const url = new URL('game.html', window.location.href);
    url.search = `?room=${encodeURIComponent(code)}`;
    return url.toString();
  }

  // QR code drawn right here on the page (no outside QR service needed at the venue)
  function drawQr(text) {
    const canvas = $('#room-qr');
    if (!window.qrcode || !canvas) return;
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const margin = 2;
    const size = canvas.width;
    const cell = size / (count + margin * 2);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#062513';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(
            Math.floor((c + margin) * cell),
            Math.floor((r + margin) * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
  }

  function renderSyncStatus() {
    const live = Sync.isFirebaseConfigured();
    const pill = $('#sync-mode-pill');
    pill.textContent = live ? '● Live' : '● Local demo';
    pill.classList.toggle('is-live', live);
    pill.classList.toggle('is-demo', !live);
    $('#sync-explain').hidden = live;
    $('#sync-explain').innerHTML = live
      ? ''
      : 'Local demo mode: only tabs in this browser can join. Paste your Firebase URL in <code>js/firebase-config.js</code> to go live.';
  }

  function showHostView(viewId) {
    ['host-live', 'host-podium'].forEach((id) => {
      $('#' + id).hidden = id !== viewId;
    });
    $('#btn-reveal').hidden = viewId === 'host-podium';
    $('#btn-live-board').hidden = viewId !== 'host-podium';
    $('#btn-credits').hidden = viewId !== 'host-podium';
    if (roomCode) $('#btn-credits').href = `our-story.html?thanks=1&return=${encodeURIComponent(`host.html?room=${roomCode}`)}`;
  }

  function progressBadge(p) {
    if (p.status === 'done') return '<span class="lb-progress lb-progress--done">✓ Finished · Xong</span>';
    // where they are in the show: question n of N, or the mini-game they're playing
    const pos = p.pos;
    if (pos && pos.k === 'q') return `<span class="lb-progress">Q ${Number(pos.n) || 1}/${Number(pos.of) || ''}</span>`;
    if (pos && pos.k === 'g') return `<span class="lb-progress">${escapeHtml(`${pos.emoji || ''} ${pos.name || ''}`.trim())}</span>`;
    const done = Number(p.progress) || 0;
    const total = Number(p.roundCount) || ROUND_COUNT;
    return `<span class="lb-progress">${Math.min(done + 1, total)}/${total}</span>`;
  }

  function renderLeaderboardRows(targetEl, ranked, limit, startRank = 1) {
    const slice = ranked.slice(0, limit);
    if (slice.length === 0) {
      targetEl.innerHTML =
        startRank === 1
          ? '<li class="empty-hint">Be the first to play!<br />Hãy là người chơi đầu tiên!</li>'
          : '';
      return;
    }
    targetEl.innerHTML = slice
      .map(
        (p, i) => `
          <li class="lb-row">
            <span class="lb-rank">${startRank + i}</span>
            <span class="lb-name">${escapeHtml(p.name)}</span>
            ${p.status ? progressBadge(p) : ''}
            <span class="lb-score">${(p.totalScore || 0).toLocaleString('en-US')}</span>
          </li>
        `
      )
      .join('');
  }

  function fireHostConfetti() {
    const canvas = $('#host-confetti');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#f5d27a', '#e0b354', '#fcf8f5', '#4ade80', '#f87171'];
    const bits = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 5,
      size: 7 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frames = 0;
    function tick() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bits.forEach((b) => {
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vrot;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.6);
        ctx.restore();
      });
      if (frames < 240) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  function renderPodium(room) {
    // Winners are frozen at the moment "Reveal winners" was pressed
    const ranked = Array.isArray(room.winners) && room.winners.length ? room.winners : Sync.getRankedPlayers(room);
    const top3 = [ranked[1], ranked[0], ranked[2]]; // visual order: 2nd, 1st, 3rd
    const meta = [
      { cls: 'podium-step--2', medal: '🥈' },
      { cls: 'podium-step--1', medal: '🏆' },
      { cls: 'podium-step--3', medal: '🥉' }
    ];
    $('#host-podium-blocks').innerHTML = top3
      .map((p, i) => {
        if (!p) {
          return `<div class="podium-step ${meta[i].cls}"><div class="podium-medal">${meta[i].medal}</div><p class="podium-name">—</p></div>`;
        }
        return `
          <div class="podium-step ${meta[i].cls}">
            <div class="podium-medal">${meta[i].medal}</div>
            <p class="podium-name">${escapeHtml(p.name)}</p>
            <p class="podium-pts">${(p.totalScore || 0).toLocaleString('en-US')}</p>
          </div>
        `;
      })
      .join('');
    renderLeaderboardRows($('#host-podium-rest'), ranked.slice(3), 7, 4);
    $('#host-podium-rest').hidden = ranked.length <= 3;
    const stamp = room.revealedAt || 1;
    if (confettiFiredFor !== stamp) {
      confettiFiredFor = stamp;
      fireHostConfetti();
    }
  }

  function renderRoom(room) {
    if (!room) return;
    currentRoom = room;

    if (room.status === 'podium') {
      showHostView('host-podium');
      renderPodium(room);
      return;
    }

    showHostView('host-live');
    const ranked = Sync.getRankedPlayers(room);
    $('#count-playing').textContent = ranked.filter((p) => p.status !== 'done').length;
    $('#count-done').textContent = ranked.filter((p) => p.status === 'done').length;
    renderLeaderboardRows($('#host-lb-list'), ranked, 10);
  }

  async function revealWinners() {
    if (!roomCode || !currentRoom) return;
    const winners = Sync.getRankedPlayers(currentRoom)
      .slice(0, 10)
      .map((p) => ({ id: p.id, name: p.name, totalScore: p.totalScore || 0 }));
    await Sync.updateRoomState(roomCode, { status: 'podium', revealedAt: Date.now(), winners });
  }

  async function backToLiveBoard() {
    if (!roomCode) return;
    await Sync.updateRoomState(roomCode, { status: 'open' });
  }

  async function initRoom(forceNew = false) {
    if (unsubRoom) {
      unsubRoom();
      unsubRoom = null;
    }

    const params = new URLSearchParams(window.location.search);
    const urlRoom = Sync.normalizeCode(params.get('room'));
    let savedRoom = '';
    try {
      savedRoom = forceNew ? '' : Sync.normalizeCode(sessionStorage.getItem('minhThyHostRoom'));
    } catch (_) {}

    roomCode = forceNew ? Sync.generateRoomCode() : urlRoom || savedRoom || Sync.generateRoomCode();
    try {
      sessionStorage.setItem('minhThyHostRoom', roomCode);
      // The planner's page (ngan/) uses this to reopen the same room after the tab is closed
      if (!roomCode.startsWith('TEST')) {
        localStorage.setItem('minhThyLastHostRoom', JSON.stringify({ code: roomCode, at: Date.now() }));
      }
    } catch (_) {}

    // Keep the room code in the address bar so a refresh or bookmark reopens it
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomCode);
    window.history.replaceState(null, '', url.toString());

    const existing = forceNew ? null : await Sync.getRoom(roomCode);
    if (!existing) {
      await Sync.createRoom(roomCode, ROUND_COUNT);
    }

    const joinUrl = buildJoinUrl(roomCode);
    $('#lobby-room-code').textContent = roomCode;
    $('#btn-open-player').href = joinUrl;
    drawQr(joinUrl);

    unsubRoom = await Sync.subscribeRoom(roomCode, renderRoom);
  }

  $('#btn-reveal').addEventListener('click', revealWinners);
  $('#btn-live-board').addEventListener('click', backToLiveBoard);
  $('#btn-new-room').addEventListener('click', () => {
    // eslint-disable-next-line no-alert
    if (window.confirm('Start a new room? Guests will need to scan the new QR code.')) initRoom(true);
  });

  // The host buttons (and the mouse pointer) hide after a few seconds without the
  // mouse or keyboard, so the room only sees the game.
  let idleTimer = null;
  function wakeControls() {
    document.body.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if ($('#host-controls').matches(':hover')) wakeControls();
      else document.body.classList.add('is-idle');
    }, 3000);
  }
  ['mousemove', 'mousedown', 'keydown', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, wakeControls, { passive: true })
  );
  wakeControls();

  renderSyncStatus();
  initRoom(false);
})();
