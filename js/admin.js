/**
 * Minh & Thy — private admin page (admin-cb5d9a.html)
 * Shortcuts for hosting and test play, a live room manager and high scores.
 */
(function () {
  'use strict';

  const Sync = window.LiveSync;
  const $ = (sel) => document.querySelector(sel);
  const WEDDING_AT = Date.UTC(2026, 11, 25, 11, 0, 0); // Dec 25, 6:00 PM Vietnam
  const GAMES_PUBLIC_FROM = Date.UTC(2026, 11, 25, 17, 0, 0); // Dec 26, 00:00 Vietnam
  const RECENT_KEY = 'minhThyAdminRecentRooms';

  let roomCode = '';
  let unsubRoom = null;
  let currentRoom = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  function hostUrl(code) {
    return `host.html?room=${encodeURIComponent(code)}`;
  }

  function joinUrl(code) {
    const url = new URL('game.html', window.location.href);
    url.search = `?room=${encodeURIComponent(code)}`;
    return url.toString();
  }

  function drawQr(canvas, text) {
    if (!window.qrcode || !canvas) return;
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const margin = 2;
    const size = canvas.width;
    const cell = size / (count + margin * 2);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fcf8f5';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0a3d1f';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(Math.floor((c + margin) * cell), Math.floor((r + margin) * cell), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  // ---------------------------------------------------------------- status
  function renderStatus() {
    const pill = $('#sync-pill');
    if (!Sync) {
      pill.textContent = '● Game scripts missing';
      pill.classList.add('is-bad');
    } else if (Sync.isFirebaseConfigured()) {
      pill.textContent = '● Firebase connected';
      pill.classList.add('is-good');
    } else {
      pill.textContent = '● Local demo mode (no Firebase URL)';
      pill.classList.add('is-bad');
    }

    const now = Date.now();
    $('#games-public-pill').textContent =
      now >= GAMES_PUBLIC_FROM ? 'Games link: public in navbar' : 'Games link: hidden until Dec 26 (Vietnam)';

    const diff = WEDDING_AT - now;
    if (diff > 0) {
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      $('#countdown-pill').textContent = `Reception in ${days}d ${hours}h`;
    } else {
      $('#countdown-pill').textContent = 'Married! 🎉';
    }
  }

  // ---------------------------------------------------------- recent rooms
  function getRecent() {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  function addRecent(code) {
    const list = [code].concat(getRecent().filter((c) => c !== code)).slice(0, 6);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch (_) {}
    renderRecent();
  }

  function renderRecent() {
    const list = getRecent();
    $('#recent-rooms').innerHTML = list.length
      ? `<span>Recent rooms:</span> ${list
          .map((c) => `<button type="button" class="adm-chip" data-room="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
          .join('')}`
      : '';
    document.querySelectorAll('#recent-rooms [data-room]').forEach((b) =>
      b.addEventListener('click', () => {
        $('#room-code').value = b.dataset.room;
        loadRoom(b.dataset.room);
      })
    );
  }

  // ---------------------------------------------------------- room manager
  function showRoomError(msg) {
    const el = $('#room-error');
    el.textContent = msg || '';
    el.hidden = !msg;
  }

  async function loadRoom(raw) {
    if (!Sync) return;
    const code = Sync.normalizeCode(raw);
    showRoomError('');
    if (!code) {
      showRoomError('Enter a room code.');
      return;
    }
    if (unsubRoom) {
      unsubRoom();
      unsubRoom = null;
    }
    try {
      const room = await Sync.getRoom(code);
      if (!room) {
        $('#room-panel').hidden = true;
        showRoomError(`Room ${code} doesn't exist yet. Open the host screen for it first.`);
        return;
      }
      roomCode = code;
      addRecent(code);
      $('#room-panel').hidden = false;
      $('#room-host-link').href = hostUrl(code);
      unsubRoom = await Sync.subscribeRoom(code, renderRoom);
    } catch (e) {
      showRoomError(`Couldn't load the room: ${e && e.message ? e.message : e}`);
    }
  }

  function renderRoom(room) {
    if (!room) {
      $('#room-players').innerHTML = '<tr><td colspan="8">Room was deleted.</td></tr>';
      return;
    }
    currentRoom = room;
    const ranked = Sync.getRankedPlayers(room);
    const done = ranked.filter((p) => p.status === 'done').length;
    const practice = /^TEST/.test(roomCode) ? ' · practice room' : '';
    $('#room-title').textContent = `Room ${roomCode}${practice}`;
    $('#room-meta').textContent = `${room.status === 'podium' ? 'Winners revealed' : 'Live'} · ${ranked.length} players · ${done} finished · created ${fmtTime(room.createdAt)}`;
    $('#btn-room-reveal').hidden = room.status === 'podium';
    $('#btn-room-live').hidden = room.status !== 'podium';

    $('#room-players').innerHTML = ranked.length
      ? ranked
          .map((p, i) => {
            const progress =
              p.status === 'done'
                ? '✓ done'
                : `round ${Math.min((Number(p.progress) || 0) + 1, Number(p.roundCount) || 11)}/${Number(p.roundCount) || 11}`;
            const correct = p.answered ? `${p.correct || 0}/${p.answered}` : '—';
            return `
              <tr>
                <td>${i + 1}</td>
                <td>${escapeHtml(p.name)}</td>
                <td>${progress}</td>
                <td><strong>${(p.totalScore || 0).toLocaleString()}</strong></td>
                <td>${correct}</td>
                <td>${fmtTime(p.startedAt || p.joinedAt)}</td>
                <td>${fmtTime(p.finishedAt)}</td>
                <td><button type="button" class="adm-link-btn" data-remove="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}">Remove</button></td>
              </tr>`;
          })
          .join('')
      : '<tr><td colspan="8" class="adm-empty">No players yet.</td></tr>';

    document.querySelectorAll('[data-remove]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!window.confirm(`Remove "${b.dataset.name}" from room ${roomCode}?`)) return;
        await Sync.removePlayer(roomCode, b.dataset.remove);
      })
    );
  }

  async function revealWinners() {
    if (!roomCode || !currentRoom) return;
    const winners = Sync.getRankedPlayers(currentRoom)
      .slice(0, 10)
      .map((p) => ({ id: p.id, name: p.name, totalScore: p.totalScore || 0 }));
    await Sync.updateRoomState(roomCode, { status: 'podium', revealedAt: Date.now(), winners });
  }

  async function backToLive() {
    if (!roomCode) return;
    await Sync.updateRoomState(roomCode, { status: 'open' });
  }

  async function resetRoom() {
    if (!roomCode) return;
    if (!window.confirm(`Reset room ${roomCode}? This removes every player and score in it.`)) return;
    await Sync.createRoom(roomCode, 11);
  }

  // ----------------------------------------------------------- high scores
  async function loadHighScores() {
    if (!Sync) return;
    const el = $('#hs-list');
    try {
      const rows = await Sync.getHighScores('wedding_game_v2');
      el.innerHTML = rows.length
        ? rows
            .map((r) => `<li><span>${escapeHtml(r.name)}</span><strong>${(r.score || 0).toLocaleString()}</strong></li>`)
            .join('')
        : '<li class="adm-empty">No solo scores yet.</li>';
    } catch (e) {
      el.innerHTML = `<li class="adm-empty">Couldn't load: ${escapeHtml(e && e.message ? e.message : e)}</li>`;
    }
  }

  async function clearHighScores() {
    if (!window.confirm('Clear all solo high scores?')) return;
    await Sync.clearHighScores('wedding_game_v2');
    loadHighScores();
  }

  // ------------------------------------------------------------------ wire
  $('#form-reopen').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = Sync ? Sync.normalizeCode($('#reopen-code').value) : '';
    if (!code) return;
    addRecent(code);
    window.open(hostUrl(code), '_blank', 'noopener');
  });

  $('#form-room').addEventListener('submit', (e) => {
    e.preventDefault();
    loadRoom($('#room-code').value);
  });

  $('#btn-room-reveal').addEventListener('click', revealWinners);
  $('#btn-room-live').addEventListener('click', backToLive);
  $('#btn-room-reset').addEventListener('click', resetRoom);
  $('#btn-hs-refresh').addEventListener('click', loadHighScores);
  $('#btn-hs-clear').addEventListener('click', clearHighScores);

  drawQr($('#test-qr'), joinUrl('TEST'));
  renderStatus();
  setInterval(renderStatus, 60000);
  renderRecent();
  loadHighScores();

  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom) {
    $('#room-code').value = urlRoom;
    loadRoom(urlRoom);
  }
})();
