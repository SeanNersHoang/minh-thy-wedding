/**
 * Minh & Thy — Big-Screen Host Controller (host.html)
 * Drives synchronized rounds across 20–30 guest phones via window.LiveSync.
 */
(function () {
  'use strict';

  const Sync = window.LiveSync;
  if (!Sync) return;

  const $ = (sel) => document.querySelector(sel);

  // Must match SHOW_PLAN order in js/game.js (4 Paired Quiz Chapters + 4 3D Mini-Games)
  const ROUNDS = [
    { name: 'Quiz 1: Flights & How They Met', desc: '4 questions from Tài, D.C. & Seattle to Tahoe & landing in Saigon!' },
    { name: '3D Game 1: SGN Immigration Stamp Rush', desc: '25s 3D airport desk — approve wedding guests & reject silly fakes!' },
    { name: 'Quiz 2: Home, Hobbies & Saigon', desc: '4 questions on woodworking, gardening, their 5-year box & Saigon!' },
    { name: '3D Game 2: Cross the Vietnam Street', desc: '25s 3D Crossy-Saigon — hop across District 1 motorbikes to GEM Center!' },
    { name: 'Quiz 3: The Sweetest Inside Jokes', desc: '4 questions on Valentine’s chocolate, thơ con cóc & Thy’s snacks!' },
    { name: "3D Game 3: Catch Thy's Snacks", desc: '25s 3D Catcher — grab Gummy Bears & Boba, DODGE Kẹo Lạc & crunchy sweets!' },
    { name: 'Quiz 4: Swing Jazz & Finale', desc: '4 final questions on D.C., Mill House Stomp & the Steal Jam!' },
    { name: '3D Game 4: Dance-Floor Rhythm Highway', desc: '25s glowing 3D beat runway — hit combos for the Wedding Crown!' }
  ];

  let roomCode = '';
  let currentRoom = null;
  let unsubRoom = null;
  let confettiFiredForPodium = false;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildJoinUrl(code) {
    const base = window.location.href.replace(/host\.html.*$/i, 'game.html');
    return `${base}?room=${encodeURIComponent(code)}`;
  }

  function renderSyncStatus() {
    const live = Sync.isFirebaseConfigured();
    const pill = $('#sync-mode-pill');
    pill.textContent = live ? '● Firebase Live' : '● Local Multi-Tab Demo';
    pill.classList.toggle('is-live', live);
    pill.classList.toggle('is-demo', !live);

    $('#sync-explain').innerHTML = live
      ? 'Connected to your <strong>Firebase Realtime Database</strong>! All 20–30 guest phones sync in real time.'
      : 'Running in <strong>Local Multi-Tab Demo Mode</strong>. Click <em>Open Player Tab ↗</em> above to test Host + Player sync right now! To go live across real phones, paste your free Firebase URL in <code>js/firebase-config.js</code> (see <a href="FIREBASE_SETUP.md" target="_blank">FIREBASE_SETUP.md</a>).';
  }

  function renderPlaylist() {
    const activeIdx = currentRoom ? currentRoom.roundIndex : -1;
    const isPlaying = currentRoom && currentRoom.status === 'playing';

    $('#host-playlist').innerHTML = ROUNDS.map(
      (r, idx) => `
      <li>
        <button type="button" class="playlist-btn ${isPlaying && idx === activeIdx ? 'is-active' : ''}" data-jump="${idx}">
          <span>${idx + 1}. ${escapeHtml(r.name)}</span>
          <span>▶</span>
        </button>
      </li>
    `
    ).join('');

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => startRound(Number(btn.dataset.jump)));
    });
  }

  function showHostView(viewId) {
    ['host-lobby', 'host-playing', 'host-leaderboard', 'host-podium'].forEach((id) => {
      $('#' + id).hidden = id !== viewId;
    });
  }

  function renderLeaderboardRows(targetEl, ranked, limit = 10) {
    const slice = ranked.slice(0, limit);
    if (slice.length === 0) {
      targetEl.innerHTML = '<p class="empty-hint">No player scores yet.</p>';
      return;
    }
    const maxScore = Math.max(1, slice[0].totalScore || 1);
    const medals = ['🥇', '🥈', '🥉'];

    targetEl.innerHTML = slice
      .map((p, idx) => {
        const pct = Math.max(6, Math.round(((p.totalScore || 0) / maxScore) * 100));
        return `
          <div class="lb-row ${idx === 0 ? 'lb-row--top1' : ''}">
            <div class="lb-rank">${medals[idx] || '#' + (idx + 1)}</div>
            <div class="lb-name-wrap">
              <span class="lb-name">${escapeHtml(p.name)}</span>
              <div class="lb-bar-track"><div class="lb-bar-fill" style="width:${pct}%"></div></div>
            </div>
            <div class="lb-score-wrap">
              <span class="lb-score">${(p.totalScore || 0).toLocaleString()} pts</span>
              ${p.lastDelta ? `<span class="lb-delta">+${p.lastDelta} last round</span>` : ''}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function fireHostConfetti() {
    const canvas = $('#host-confetti');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#f5d27a', '#e0b354', '#fcf8f5', '#4ade80', '#f87171'];
    const bits = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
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
      if (frames < 210) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  function renderRoom(room) {
    if (!room) return;
    currentRoom = room;
    renderPlaylist();

    const ranked = Sync.getRankedPlayers(room);
    const totalPlayers = ranked.length;

    if (room.status === 'lobby') {
      showHostView('host-lobby');
      $('#lobby-player-count').textContent = totalPlayers;
      const pillsEl = $('#lobby-player-pills');
      if (totalPlayers === 0) {
        pillsEl.innerHTML =
          '<p class="empty-hint">Scan the QR code or click <strong>Open Player Tab ↗</strong> above to test joining live!</p>';
      } else {
        pillsEl.innerHTML = ranked
          .map((p) => `<span class="player-pill">${escapeHtml(p.name)}</span>`)
          .join('');
      }
      return;
    }

    if (room.status === 'playing') {
      showHostView('host-playing');
      const idx = room.roundIndex || 0;
      const round = ROUNDS[idx] || ROUNDS[0];
      $('#play-round-tag').textContent = `Round ${idx + 1} of ${ROUNDS.length}`;
      $('#play-round-title').textContent = round.name;
      $('#play-round-desc').textContent = round.desc;

      const submitted = ranked.filter((p) => p.rounds && p.rounds[String(idx)] !== undefined).length;
      const pct = totalPlayers > 0 ? Math.round((submitted / totalPlayers) * 100) : 0;
      $('#play-sub-count').textContent = `${submitted} / ${totalPlayers} finished`;
      $('#play-sub-fill').style.width = `${pct}%`;

      renderLeaderboardRows($('#play-live-board'), ranked, 5);
      return;
    }

    if (room.status === 'leaderboard') {
      showHostView('host-leaderboard');
      const idx = room.roundIndex || 0;
      $('#lb-eyebrow').textContent = `Standings After Round ${idx + 1} of ${ROUNDS.length}`;
      const nextIdx = idx + 1;
      const nextBtn = $('#btn-launch-next');
      if (nextIdx < ROUNDS.length) {
        nextBtn.textContent = `Launch Round ${nextIdx + 1}: ${ROUNDS[nextIdx].name} →`;
      } else {
        nextBtn.textContent = 'Reveal Final Podium 🏆';
      }
      renderLeaderboardRows($('#host-lb-list'), ranked, 10);
      return;
    }

    if (room.status === 'podium') {
      showHostView('host-podium');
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
              <p class="podium-pts">${(p.totalScore || 0).toLocaleString()} pts</p>
            </div>
          `;
        })
        .join('');

      renderLeaderboardRows($('#host-podium-rest'), ranked.slice(3), 12);
      if (!confettiFiredForPodium) {
        confettiFiredForPodium = true;
        fireHostConfetti();
      }
    }
  }

  async function startRound(index) {
    if (!roomCode) return;
    await Sync.updateRoomState(roomCode, {
      status: 'playing',
      roundIndex: index,
      roundNonce: Date.now()
    });
  }

  async function initRoom(forceNew = false) {
    if (unsubRoom) {
      unsubRoom();
      unsubRoom = null;
    }
    confettiFiredForPodium = false;

    const params = new URLSearchParams(window.location.search);
    const urlRoom = Sync.normalizeCode(params.get('room'));
    const savedRoom = !forceNew ? Sync.normalizeCode(sessionStorage.getItem('minhThyHostRoom')) : '';

    roomCode = forceNew ? Sync.generateRoomCode() : urlRoom || savedRoom || Sync.generateRoomCode();
    sessionStorage.setItem('minhThyHostRoom', roomCode);

    const existing = forceNew ? null : await Sync.getRoom(roomCode);
    if (!existing) {
      await Sync.createRoom(roomCode, ROUNDS.length);
    }

    const joinUrl = buildJoinUrl(roomCode);
    $('#top-room-code').textContent = roomCode;
    $('#lobby-room-code').textContent = roomCode;
    $('#lobby-join-url').textContent = joinUrl;
    $('#btn-open-player').href = joinUrl;
    $('#room-qr').src =
      'https://api.qrserver.com/v1/create-qr-code/?size=230x230&color=0a3d1f&bgcolor=fcf8f5&data=' +
      encodeURIComponent(joinUrl);

    unsubRoom = await Sync.subscribeRoom(roomCode, renderRoom);
  }

  // Bind buttons
  $('#btn-start-round1').addEventListener('click', () => startRound(0));

  $('#btn-show-leaderboard').addEventListener('click', async () => {
    if (!roomCode) return;
    await Sync.updateRoomState(roomCode, { status: 'leaderboard' });
  });

  $('#btn-launch-next').addEventListener('click', async () => {
    if (!currentRoom) return;
    const nextIdx = (currentRoom.roundIndex || 0) + 1;
    if (nextIdx < ROUNDS.length) {
      await startRound(nextIdx);
    } else {
      await Sync.updateRoomState(roomCode, { status: 'podium' });
    }
  });

  $('#btn-new-room').addEventListener('click', () => initRoom(true));
  $('#btn-restart-show').addEventListener('click', () => initRoom(true));

  renderSyncStatus();
  initRoom(false);
})();
