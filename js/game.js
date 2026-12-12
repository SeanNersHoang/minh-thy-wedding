/**
 * Minh & Thy — Wedding Game Show Prototype
 * Mixes Kahoot-style speed quizzes with 4 fast-paced mobile & desktop mini-games.
 * Zero external dependencies — runs directly on GitHub Pages.
 */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // --------------------------------------------------------------------------
  // EDITABLE PAIRED QUIZ BANK (Real Minh & Thy Story -> Matching 3D Mini-Game!)
  // --------------------------------------------------------------------------
  const QUIZ_BLOCKS = {
    ch1_vietnam: {
      title: 'Chapter 1: Flights, Adventures & Arriving in Vietnam!',
      eyebrow: 'Quiz 1 · How They Met & Travels',
      questions: [
        {
          q: 'Who first introduced Minh and Thy (even though they didn’t keep in touch right away)?',
          options: ['Their friend Tài', 'Their dance teacher', 'A roommate in Seattle', 'A barista in Saigon'],
          answer: 0,
          fact: 'Mutual friend Tài introduced them! Six months later, fate brought them back together.'
        },
        {
          q: 'Where did Minh and Thy randomly cross paths 6 months later over Thanksgiving and actually hit it off?',
          options: ['San Francisco', 'Washington, D.C.', 'Ho Chi Minh City', 'New York City'],
          answer: 1,
          fact: 'Minh was in D.C. for a dance event & Thy was visiting friends—and Minh bought a plane ticket the very next weekend!'
        },
        {
          q: 'For 1.5 years during COVID, Minh and Thy dated long-distance (a 2-hour flight) between which two places?',
          options: ['Seattle & Sunnyvale (Bay Area)', 'Los Angeles & Boston', 'Saigon & Hanoi', 'Chicago & Austin'],
          answer: 0,
          fact: 'Remote work during COVID actually helped them fly back and forth between Seattle and the Bay Area!'
        },
        {
          q: 'Minh and Thy love backpacking, hiking, and skiing—where did they take a full 1-month adventure trip together?',
          options: ['Banff', 'Lake Tahoe', 'Swiss Alps', 'Yosemite'],
          answer: 1,
          fact: 'A full month in Lake Tahoe! Speaking of travel—step behind the SGN immigration desk in 3D next!'
        }
      ]
    },
    ch2_saigon: {
      title: 'Chapter 2: Building a Home & Surviving Saigon!',
      eyebrow: 'Quiz 2 · Home, Hobbies & Saigon',
      questions: [
        {
          q: 'Minh and Thy renovated an old house with their own hands! What are their two favorite hands-on hobbies?',
          options: ['Woodworking (Minh) & Gardening (Thy)', 'Pottery & Surfing', 'Baking & Painting', 'Fishing & Knitting'],
          answer: 0,
          fact: 'Minh learned electrical & carpentry online for their house, and Thy brings the garden to life!'
        },
        {
          q: 'Instead of cake cutting tonight at GEM Center (Castor Hall, Floor 5), what special ritual are Minh & Thy doing?',
          options: [
            'Releasing lanterns indoors',
            'Assembling a reclaimed-wood box & sealing letters for 5 years',
            'Pouring a 10-tier boba tower',
            'Painting a mural live on stage'
          ],
          answer: 1,
          fact: 'Minh handcrafted the wooden box from wood saved during their house renovation—to be opened on their 5th anniversary!'
        },
        {
          q: 'When did Minh suddenly realize Thy was the missing piece that completed his life?',
          options: ['On their first hello', 'At the airport gate', 'On New Year’s Eve with friends', 'While painting a ceiling'],
          answer: 2,
          fact: 'New Year’s Eve! And for Thy, love grew gently in everyday moments of feeling 100% herself with Minh.'
        },
        {
          q: 'What is the golden rule for crossing a busy District 1 street in Saigon to reach GEM Center?',
          options: ['Sprint as fast as you can', 'Freeze in the middle', 'Walk steadily & predictably', 'Close your eyes'],
          answer: 2,
          fact: 'Steady confidence! Put it to the test in Cross the Vietnam Street 3D next!'
        }
      ]
    },
    ch3_snacks: {
      title: 'Chapter 3: The Sweetest Inside Jokes!',
      eyebrow: 'Quiz 3 · Love Notes & Snacks',
      questions: [
        {
          q: 'Every Valentine’s Day (Feb 14), Minh brings Thy flowers and lots of chocolate. What happens to the chocolate?',
          options: ['Thy finishes it in one night', 'Minh eats it all himself!', 'They freeze it for Christmas', 'They regift it to Tài'],
          answer: 1,
          fact: 'Thy keeps the flowers and Minh happily handles the chocolate because our bride isn’t big on sweets!'
        },
        {
          q: 'Minh writes handmade love poems for Thy. What does Thy lovingly tease them as?',
          options: ['Thơ "con cóc" (toad poems)', 'Shakespeare Remix', 'Minh’s Haiku Club', 'Secret Rap Lyrics'],
          answer: 0,
          fact: 'Thơ "con cóc"—maybe a little clumsy, but 100% sincere and from the heart!'
        },
        {
          q: 'Even though Thy skips most sweets, what chewy snack does she ACTUALLY love?',
          options: ['Gummy Bears', 'Black licorice', 'Fruitcake', 'Mint candies'],
          answer: 0,
          fact: 'Gummy Bears! Grab every 3D Gummy Bear you see in the next mini-game!'
        },
        {
          q: 'Heads up for the next 3D game! What crunchy sweet snack does Thy strictly AVOID?',
          options: ['Boba tea', 'Soft mochi', 'Crunchy sweet things (like Oreos & Cookies!)', 'Savory bánh mì'],
          answer: 2,
          fact: 'REMEMBER THIS! In Catch Thy’s Snacks 3D next, DODGE Oreos, cookies & waffle cones or lose points!'
        }
      ]
    },
    ch4_dance: {
      title: 'Chapter 4: Hit the Dance Floor!',
      eyebrow: 'Quiz 4 · Swing Jazz & Finale',
      questions: [
        {
          q: 'How did Minh and Thy’s romance really spark during that Thanksgiving trip in Washington, D.C.?',
          options: [
            'They got stuck in an elevator',
            'Thy tagged along to watch a show at Minh’s dance event',
            'They raced in a marathon',
            'They bid on the same chair'
          ],
          answer: 1,
          fact: 'Ever adventurous, Thy joined Minh at his dance event after dinner—and the rest is history!'
        },
        {
          q: 'What is the title of Minh & Thy’s First Dance song tonight?',
          options: ['Fly Me to the Moon', 'Mill House Stomp', 'All of Me', 'La Vie en Rose'],
          answer: 1,
          fact: 'Mill House Stomp by Jonathan Stout and his Campus Five—with live saxophone by Khôi earlier tonight!'
        },
        {
          q: 'During tonight’s Swing "Steal Jam," how do you jump in to dance with the bride or groom?',
          options: ['Shout "Snowball!"', 'Tap someone’s shoulder to "steal" their partner', 'Wait in a ticket line', 'Throw confetti first'],
          answer: 1,
          fact: 'Tap a shoulder to steal a partner—followed by a Snowball dance until the whole floor is full!'
        },
        {
          q: 'What makes tonight’s December 25 celebration in Ho Chi Minh City extra unforgettable?',
          options: [
            'It’s snowing in District 1',
            'They combined 2 weddings into 1 Christmas celebration!',
            'Everyone has to wear ski boots',
            'It starts at 4:00 AM'
          ],
          answer: 1,
          fact: 'Merry Christmas & congratulations Minh & Thy! Time for the 3D Dance-Floor Rhythm Finale!'
        }
      ]
    }
  };

  // Full 8-round paired show: 4 Quiz Chapters (16 real questions) + 4 Matching 3D Mini-Games
  const SHOW_PLAN = [
    { type: 'quiz', blockKey: 'ch1_vietnam', name: 'Quiz 1: Flights & How They Met', desc: '4 questions from D.C. & Seattle to Tahoe & landing in Vietnam!' },
    { type: 'immigration3d', name: '3D Game 1: SGN Immigration Stamp Rush', desc: '25s 3D airport desk — approve wedding guests & reject silly fakes!' },
    { type: 'quiz', blockKey: 'ch2_saigon', name: 'Quiz 2: Home, Hobbies & Saigon', desc: '4 questions on woodworking, gardening, their 5-year box & Saigon!' },
    { type: 'cross3d', name: '3D Game 2: Cross the Vietnam Street', desc: '25s 3D Crossy-Saigon — hop through motorbikes to GEM Center!' },
    { type: 'quiz', blockKey: 'ch3_snacks', name: 'Quiz 3: The Sweetest Inside Jokes', desc: '4 questions on Valentine’s chocolate, thơ con cóc & Thy’s snacks!' },
    { type: 'snacks3d', name: "3D Game 3: Catch Thy's Snacks", desc: 'Catch 3D Gummy Bears & Boba — DODGE Oreos, cookies & crunchy sweets!' },
    { type: 'quiz', blockKey: 'ch4_dance', name: 'Quiz 4: Swing Jazz & Finale', desc: '4 final questions on D.C., Mill House Stomp & the Steal Jam!' },
    { type: 'rhythm3d', name: '3D Game 4: Dance-Floor Rhythm Highway', desc: '25s glowing 3D beat runway — hit combos to claim the Wedding Crown!' }
  ];

  // --------------------------------------------------------------------------
  // STATE & CLEANUP
  // --------------------------------------------------------------------------
  const Sync = window.LiveSync;

  const state = {
    playerName: localStorage.getItem('minhThyPlayerName') || 'Guest',
    soundEnabled: true,
    mode: 'show', // 'show' | 'single' | 'live'
    rounds: [],
    roundIndex: 0,
    totalScore: 0,
    breakdown: [],
    cleanupFns: [],
    // Live Host-synced multiplayer state
    liveRoomCode: '',
    livePlayerId: '',
    liveUnsub: null,
    liveLastNonce: 0,
    liveSubmittedRounds: new Set(),
    liveLastRoom: null
  };

  function registerCleanup(fn) {
    state.cleanupFns.push(fn);
  }

  function runCleanups() {
    while (state.cleanupFns.length) {
      const fn = state.cleanupFns.pop();
      try {
        fn();
      } catch (_) {
        // ignore
      }
    }
  }

  // --------------------------------------------------------------------------
  // WEB AUDIO SOUND SYNTH (Zero audio files needed!)
  // --------------------------------------------------------------------------
  let audioCtx = null;

  function ensureAudio() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.12, type = 'triangle', gainLevel = 0.12, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    correct() {
      playTone(523.25, 0.1, 'triangle', 0.14, 0);
      playTone(659.25, 0.12, 'triangle', 0.14, 0.08);
      playTone(783.99, 0.22, 'triangle', 0.14, 0.16);
    },
    wrong() {
      playTone(210, 0.18, 'sawtooth', 0.08, 0);
      playTone(165, 0.24, 'sawtooth', 0.08, 0.12);
    },
    tap() {
      playTone(420, 0.06, 'sine', 0.1, 0);
    },
    perfect() {
      playTone(740, 0.09, 'triangle', 0.13, 0);
      playTone(988, 0.14, 'triangle', 0.11, 0.05);
    },
    good() {
      playTone(587, 0.09, 'triangle', 0.1, 0);
    },
    pickup() {
      playTone(660, 0.08, 'sine', 0.11, 0);
      playTone(880, 0.1, 'sine', 0.1, 0.05);
    },
    hit() {
      playTone(140, 0.16, 'square', 0.08, 0);
    },
    pop() {
      playTone(260, 0.06, 'sine', 0.18, 0);
      playTone(620, 0.14, 'triangle', 0.18, 0.04);
      playTone(1046, 0.28, 'triangle', 0.14, 0.1);
    },
    swingBeat(accent) {
      playTone(accent ? 196 : 146.8, 0.07, 'triangle', accent ? 0.09 : 0.05, 0);
    }
  };

  // --------------------------------------------------------------------------
  // CONFETTI BURST
  // --------------------------------------------------------------------------
  function fireConfetti(count = 65) {
    const canvas = $('#confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#0a3d1f', '#c89b3c', '#f2d07b', '#2e7d4f', '#e59866', '#ffffff'];
    const pieces = Array.from({ length: count }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -6 - Math.random() * 9,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.rot += p.vrot;
        p.life -= 0.013;
        if (p.life > 0 && p.y < canvas.height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      });
      if (alive) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  // --------------------------------------------------------------------------
  // VIEW & SHOW FLOW MANAGEMENT
  // --------------------------------------------------------------------------
  function showView(id) {
    ['view-lobby', 'view-stage', 'view-intermission', 'view-live-wait', 'view-podium'].forEach((v) => {
      $('#' + v).hidden = v !== id;
    });
    $('#topbar-hud').hidden = id === 'view-lobby';
    $('#topbar-host-link').hidden = id !== 'view-lobby';
  }

  function updateHud() {
    $('#hud-round').textContent =
      state.mode === 'live'
        ? `Room ${state.liveRoomCode} · R${state.roundIndex + 1}`
        : state.mode === 'show'
        ? `Round ${Math.min(state.roundIndex + 1, state.rounds.length)}/${state.rounds.length}`
        : 'Free Play';
    $('#hud-score').textContent = state.totalScore.toLocaleString();
  }

  function savePlayerName() {
    const clean = ($('#player-name').value || '').trim() || 'Wedding Guest';
    state.playerName = clean;
    localStorage.setItem('minhThyPlayerName', clean);
    return clean;
  }

  function leaveLiveRoom() {
    if (state.liveUnsub) {
      state.liveUnsub();
      state.liveUnsub = null;
    }
    state.liveRoomCode = '';
    state.livePlayerId = '';
    state.liveLastNonce = 0;
    state.liveSubmittedRounds = new Set();
    state.liveLastRoom = null;
  }

  function startSession(rounds, mode) {
    runCleanups();
    leaveLiveRoom();
    savePlayerName();
    state.soundEnabled = $('#toggle-sound').checked;
    state.mode = mode;
    state.rounds = rounds;
    state.roundIndex = 0;
    state.totalScore = 0;
    state.breakdown = [];
    ensureAudio();
    launchCurrentRound();
  }

  function renderLiveRoomBoard(targetEl, room) {
    if (!Sync || !room) return;
    const ranked = Sync.getRankedPlayers(room);
    const myIdx = ranked.findIndex((p) => p.id === state.livePlayerId);
    const titleEl = $('#live-wait-rank-title');
    if (titleEl) {
      titleEl.textContent =
        myIdx >= 0
          ? `Live Standings — You're #${myIdx + 1} of ${ranked.length}!`
          : `Live Standings (${ranked.length} joined)`;
    }
    targetEl.innerHTML = ranked
      .slice(0, 8)
      .map((p) => {
        const isMe = p.id === state.livePlayerId;
        return `
          <li style="${isMe ? 'font-weight:700;color:#0a3d1f;' : ''}">
            <span>${p.name}${isMe ? ' (You)' : ''}</span>
            <strong>${(p.totalScore || 0).toLocaleString()} pts</strong>
          </li>
        `;
      })
      .join('');
  }

  async function joinLiveRoomFlow() {
    if (!Sync) return;
    const errEl = $('#room-join-error');
    errEl.hidden = true;

    const code = Sync.normalizeCode($('#room-code-input').value);
    if (!code || code.length < 3) {
      errEl.textContent = 'Please enter the 4-letter Room Code shown on the Host Screen.';
      errEl.hidden = false;
      return;
    }

    const name = savePlayerName();
    state.soundEnabled = $('#toggle-sound').checked;
    ensureAudio();

    const existing = await Sync.getRoom(code);
    if (!existing) {
      errEl.textContent = `Room "${code}" not found yet. Open the Host Screen first (or check the room code).`;
      errEl.hidden = false;
      return;
    }

    runCleanups();
    leaveLiveRoom();

    const player = await Sync.joinRoom(code, name);
    state.mode = 'live';
    state.rounds = SHOW_PLAN;
    state.liveRoomCode = code;
    state.livePlayerId = player.id;
    state.totalScore = 0;
    state.breakdown = [];
    state.liveLastNonce = 0;
    state.liveSubmittedRounds = new Set();

    state.liveUnsub = await Sync.subscribeRoom(code, onLiveRoomUpdate);
  }

  function onLiveRoomUpdate(room) {
    if (!room || state.mode !== 'live') return;
    state.liveLastRoom = room;
    const me = room.players && room.players[state.livePlayerId];
    if (me) {
      state.totalScore = me.totalScore || 0;
    }
    updateHud();

    if (room.status === 'lobby') {
      $('#live-wait-badge').textContent = `Room ${room.code} · ${Sync.getModeLabel()}`;
      $('#live-wait-title').textContent = `Welcome, ${state.playerName}!`;
      $('#live-wait-points').hidden = true;
      $('#live-wait-sub').textContent = 'You are in the live lobby! Watch the big screen — waiting for the Host to start Round 1...';
      renderLiveRoomBoard($('#live-wait-board'), room);
      showView('view-live-wait');
      return;
    }

    if (room.status === 'playing') {
      const idx = room.roundIndex || 0;
      const nonce = room.roundNonce || idx + 1;
      // Launch round once per Host roundNonce
      if (state.liveLastNonce !== nonce) {
        state.liveLastNonce = nonce;
        state.roundIndex = idx;
        if (!state.liveSubmittedRounds.has(nonce)) {
          launchCurrentRound();
          return;
        }
      }
      // If player already finished this round, refresh their live leaderboard view
      if (state.liveSubmittedRounds.has(nonce)) {
        renderLiveRoomBoard($('#live-wait-board'), room);
      }
      return;
    }

    if (room.status === 'leaderboard') {
      runCleanups();
      $('#live-wait-badge').textContent = `Room ${room.code} · Live Standings`;
      $('#live-wait-title').textContent = 'Eyes on the Big Screen!';
      $('#live-wait-sub').textContent = 'Host is showing the Top 10 Leaderboard — get ready for the next round!';
      renderLiveRoomBoard($('#live-wait-board'), room);
      showView('view-live-wait');
      return;
    }

    if (room.status === 'podium') {
      showPodium(room);
    }
  }

  function waitFor3DPack(callback) {
    if (window.Wedding3DGames) {
      callback(window.Wedding3DGames);
      return;
    }
    const stage = $('#view-stage');
    stage.innerHTML = '<p style="text-align:center;padding:40px 0;">Loading 3D WebGL engine...</p>';
    let tries = 0;
    const poll = setInterval(() => {
      tries++;
      if (window.Wedding3DGames) {
        clearInterval(poll);
        callback(window.Wedding3DGames);
      } else if (tries > 60) {
        clearInterval(poll);
        stage.innerHTML = '<p style="text-align:center;padding:30px;">Could not load 3D engine (check internet connection).</p>';
      }
    }, 100);
    registerCleanup(() => clearInterval(poll));
  }

  function launchCurrentRound() {
    runCleanups();
    const round = state.rounds[state.roundIndex];
    if (!round) {
      showPodium();
      return;
    }
    updateHud();
    showView('view-stage');
    const stage = $('#view-stage');
    stage.innerHTML = '';

    const game3DCtx = {
      sfx,
      playTone,
      finishRound,
      registerCleanup,
      onExit: () => {
        runCleanups();
        leaveLiveRoom();
        showView('view-lobby');
      }
    };

    if (round.type === 'quiz') runQuizRound(stage, round);
    else if (round.type === 'immigration3d') waitFor3DPack((g) => g.runImmigration3D(stage, game3DCtx));
    else if (round.type === 'cross3d') waitFor3DPack((g) => g.runCrossStreet3D(stage, game3DCtx));
    else if (round.type === 'snacks3d') waitFor3DPack((g) => g.runSnacks3D(stage, game3DCtx));
    else if (round.type === 'rhythm3d') waitFor3DPack((g) => g.runRhythm3D(stage, game3DCtx));
  }

  async function finishRound(points, summaryText) {
    runCleanups();
    const current = state.rounds[state.roundIndex];
    state.breakdown.push({ name: current.name, points });

    if (points >= 250) fireConfetti(50);

    // Live Host-synced mode: push score immediately and wait for Host to advance
    if (state.mode === 'live' && Sync && state.liveRoomCode) {
      state.liveSubmittedRounds.add(state.liveLastNonce);
      const newTotal = await Sync.submitRoundScore(
        state.liveRoomCode,
        state.livePlayerId,
        state.roundIndex,
        points
      );
      state.totalScore = newTotal;
      updateHud();

      $('#live-wait-badge').textContent = `Room ${state.liveRoomCode} · ${current.name}`;
      $('#live-wait-title').textContent = points >= 400 ? 'Amazing Round!' : 'Score Sent!';
      const ptsEl = $('#live-wait-points');
      ptsEl.textContent = `+${points.toLocaleString()} pts`;
      ptsEl.hidden = false;
      $('#live-wait-sub').textContent = `${summaryText} Waiting for the Host to launch the next round...`;
      if (state.liveLastRoom) renderLiveRoomBoard($('#live-wait-board'), state.liveLastRoom);
      showView('view-live-wait');
      return;
    }

    state.totalScore += points;
    updateHud();

    const next = state.rounds[state.roundIndex + 1];
    $('#inter-badge').textContent = current.name;
    $('#inter-title').textContent = points >= 400 ? 'Amazing Round!' : points > 0 ? 'Nice Job!' : 'Round Complete!';
    $('#inter-points').textContent = `+${points.toLocaleString()} pts`;
    $('#inter-summary').textContent = summaryText;

    const nextBox = $('#inter-next-box');
    const nextBtn = $('#btn-next-round');
    if (next) {
      nextBox.hidden = false;
      $('#inter-next-title').textContent = next.name;
      $('#inter-next-desc').textContent = next.desc;
      nextBtn.textContent = 'Start Next Round →';
    } else {
      nextBox.hidden = true;
      nextBtn.textContent = state.mode === 'show' ? 'See Final Scoreboard →' : 'See Results →';
    }

    showView('view-intermission');
  }

  async function showPodium(liveRoom) {
    runCleanups();
    showView('view-podium');
    fireConfetti(90);
    sfx.pop();

    $('#podium-score').textContent = `${state.totalScore.toLocaleString()} pts`;

    const rank =
      state.totalScore >= 2600
        ? 'VIP Dance-Floor Legend 🏆'
        : state.totalScore >= 1600
        ? 'Honorary Saigon Local 🌟'
        : state.totalScore >= 800
        ? 'Certified Wedding Party Pro 🎉'
        : 'Here for the Snacks & Vibes 🧋';
    $('#podium-rank').textContent = `${state.playerName} — ${rank}`;

    $('#podium-breakdown').innerHTML = state.breakdown
      .map(
        (b) => `
        <div class="breakdown-row">
          <span>${b.name}</span>
          <strong>+${b.points.toLocaleString()} pts</strong>
        </div>
      `
      )
      .join('');

    const lbList = $('#leaderboard-list');
    const lbTitle = $('#podium-lb-title');
    const lbHint = $('#podium-lb-hint');

    if (liveRoom && Sync) {
      const ranked = Sync.getRankedPlayers(liveRoom);
      lbTitle.textContent = `Room ${liveRoom.code} Final Leaderboard`;
      lbHint.textContent = `Synced live via ${Sync.getModeLabel()}.`;
      lbList.innerHTML = ranked
        .slice(0, 12)
        .map(
          (p) => `
          <li>
            <span>${p.name}${p.id === state.livePlayerId ? ' (You)' : ''}</span>
            <strong>${(p.totalScore || 0).toLocaleString()} pts</strong>
          </li>
        `
        )
        .join('');
    } else if (Sync) {
      const top = await Sync.submitHighScore('game_show', state.playerName, state.totalScore);
      lbTitle.textContent = Sync.isFirebaseConfigured()
        ? 'Global Live High Scores (Firebase)'
        : 'Local High Scores (Demo Mode)';
      lbHint.textContent = Sync.isFirebaseConfigured()
        ? 'Live across all guest phones!'
        : 'Paste your Firebase URL in js/firebase-config.js to sync across all guest phones.';
      lbList.innerHTML = top
        .map(
          (entry) => `
          <li>
            <span>${entry.name}</span>
            <strong>${(entry.score || 0).toLocaleString()} pts</strong>
          </li>
        `
        )
        .join('');
    }
  }

  // --------------------------------------------------------------------------
  // GAME 1: TIMED SPEED-BONUS QUIZ & "MINH OR THY?"
  // --------------------------------------------------------------------------
  function runQuizRound(stage, round) {
    const block = QUIZ_BLOCKS[round.blockKey] || QUIZ_BLOCKS.trivia1;
    let qIdx = 0;
    let roundPoints = 0;
    let correctCount = 0;
    let streak = 0;
    let timerId = null;

    const QUESTION_SEC = block.duo ? 10 : 14;

    function renderQuestion() {
      if (timerId) clearInterval(timerId);
      const item = block.questions[qIdx];
      let timeLeft = QUESTION_SEC;
      let locked = false;

      stage.innerHTML = `
        <div class="quiz-header">
          <span class="eyebrow-badge" style="margin:0;">${block.eyebrow}</span>
          <span>Question ${qIdx + 1} of ${block.questions.length}${streak >= 2 ? ` · 🔥 ${streak} streak` : ''}</span>
          <strong id="q-timer">${timeLeft}s</strong>
        </div>
        <div class="timer-track"><div class="timer-fill" id="q-timer-fill"></div></div>
        <h2 class="quiz-question">${item.q}</h2>
        <div class="quiz-options ${block.duo ? 'quiz-options--duo' : ''}" id="q-options">
          ${item.options
            .map(
              (opt, idx) => `
            <button type="button" class="quiz-opt" data-idx="${idx}">
              <span class="quiz-opt-key">${String.fromCharCode(65 + idx)}</span>
              <span>${opt}</span>
            </button>
          `
            )
            .join('')}
        </div>
        <div class="quiz-feedback" id="q-feedback" hidden></div>
        <div class="stage-actions" id="q-next-wrap" hidden>
          <button type="button" class="btn btn-primary" id="q-next-btn">
            ${qIdx + 1 < block.questions.length ? 'Next Question →' : 'Finish Quiz Round →'}
          </button>
        </div>
      `;

      const startMs = Date.now();
      timerId = setInterval(() => {
        const elapsed = (Date.now() - startMs) / 1000;
        timeLeft = Math.max(0, QUESTION_SEC - elapsed);
        const pct = (timeLeft / QUESTION_SEC) * 100;
        const fillEl = $('#q-timer-fill', stage);
        const txtEl = $('#q-timer', stage);
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (txtEl) txtEl.textContent = `${Math.ceil(timeLeft)}s`;
        if (timeLeft <= 0 && !locked) {
          resolveAnswer(-1, 0);
        }
      }, 80);

      registerCleanup(() => clearInterval(timerId));

      function resolveAnswer(chosenIdx, remainingSec) {
        if (locked) return;
        locked = true;
        clearInterval(timerId);

        const isCorrect = chosenIdx === item.answer;
        let earned = 0;

        if (isCorrect) {
          correctCount++;
          streak++;
          const speedBonus = Math.round((remainingSec / QUESTION_SEC) * 200);
          const streakBonus = streak >= 2 ? 50 : 0;
          earned = 250 + speedBonus + streakBonus;
          roundPoints += earned;
          sfx.correct();
        } else {
          streak = 0;
          sfx.wrong();
        }

        $$('.quiz-opt', stage).forEach((btn, idx) => {
          btn.disabled = true;
          if (idx === item.answer) btn.classList.add('is-correct');
          else if (idx === chosenIdx) btn.classList.add('is-wrong');
          else btn.classList.add('is-dim');
        });

        const fb = $('#q-feedback', stage);
        fb.hidden = false;
        fb.innerHTML = `
          <strong>${
            chosenIdx === -1
              ? "Time's up! (+0 pts)"
              : isCorrect
              ? `Correct! +${earned} pts${streak >= 2 ? ' 🔥' : ''}`
              : 'Close! Better luck on the next one'
          }</strong>
          <p>${item.fact}</p>
        `;

        $('#q-next-wrap', stage).hidden = false;
        $('#q-next-btn', stage).addEventListener('click', () => {
          qIdx++;
          if (qIdx < block.questions.length) renderQuestion();
          else {
            finishRound(
              roundPoints,
              `You answered ${correctCount}/${block.questions.length} correctly in ${block.title}!`
            );
          }
        });
      }

      $$('.quiz-opt', stage).forEach((btn) => {
        btn.addEventListener('click', () => resolveAnswer(Number(btn.dataset.idx), timeLeft));
      });
    }

    renderQuestion();
  }

  // --------------------------------------------------------------------------
  // MINI-GAME 2: SWING BEAT TAP (20-SECOND RHYTHM GAME)
  // --------------------------------------------------------------------------
  function runSwingGame(stage) {
    const DURATION = 20;
    const W = 420;
    const H = 380;
    const HIT_Y = 320;
    const LANE_W = W / 3;

    stage.innerHTML = `
      <div class="mini-hud">
        <span>🎷 Swing Beat Tap</span>
        <span>Combo: <strong id="sw-combo">0x</strong></span>
        <span>Score: <strong id="sw-score">0</strong></span>
        <span>Time: <strong id="sw-time">${DURATION}s</strong></span>
      </div>
      <p class="mini-instruction">Tap the dance-floor pad (or press <strong>A / S / D</strong> or <strong>← / ↓ / →</strong>) right when each gold note hits the green line!</p>
      <div class="rhythm-stage">
        <div class="canvas-wrap">
          <canvas id="swing-canvas" class="game-canvas" width="${W}" height="${H}"></canvas>
        </div>
        <div class="rhythm-pads">
          <button type="button" class="rhythm-pad" data-lane="0">STEP<br /><small>A / ←</small></button>
          <button type="button" class="rhythm-pad" data-lane="1">SPIN<br /><small>S / ↓</small></button>
          <button type="button" class="rhythm-pad" data-lane="2">SWING<br /><small>D / →</small></button>
        </div>
        <p class="rhythm-callout" id="sw-callout"></p>
      </div>
    `;

    const canvas = $('#swing-canvas', stage);
    const ctx = canvas.getContext('2d');
    const scoreEl = $('#sw-score', stage);
    const comboEl = $('#sw-combo', stage);
    const timeEl = $('#sw-time', stage);
    const calloutEl = $('#sw-callout', stage);

    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let hits = 0;
    let notes = [];
    let running = true;
    const startTime = performance.now();
    let lastBeatIdx = -1;
    let rafId = 0;
    const padFlash = [0, 0, 0];

    // Swing tempo: 124 BPM (~484ms per beat, slight swing feel)
    const BEAT_MS = 480;

    function spawnNote(beatIdx) {
      const pattern = [0, 1, 2, 1, 0, 2, 1, 0, 2, 1];
      const lane = Math.random() < 0.35 ? Math.floor(Math.random() * 3) : pattern[beatIdx % pattern.length];
      notes.push({ lane, y: -24, hit: false, missed: false });
      sfx.swingBeat(beatIdx % 2 === 0);
    }

    function triggerLane(lane) {
      if (!running) return;
      padFlash[lane] = 1;
      const padBtn = $(`.rhythm-pad[data-lane="${lane}"]`, stage);
      if (padBtn) {
        padBtn.classList.add('is-hit');
        setTimeout(() => padBtn.classList.remove('is-hit'), 90);
      }

      // Find closest unhit note in this lane
      let best = null;
      let bestDist = Infinity;
      for (const n of notes) {
        if (n.lane === lane && !n.hit && !n.missed) {
          const d = Math.abs(n.y - HIT_Y);
          if (d < bestDist) {
            bestDist = d;
            best = n;
          }
        }
      }

      if (best && bestDist <= 48) {
        best.hit = true;
        combo++;
        hits++;
        maxCombo = Math.max(maxCombo, combo);
        const mult = combo >= 8 ? 2 : combo >= 4 ? 1.5 : 1;
        if (bestDist <= 22) {
          const pts = Math.round(45 * mult);
          score += pts;
          calloutEl.textContent = `PERFECT! +${pts}`;
          sfx.perfect();
        } else {
          const pts = Math.round(25 * mult);
          score += pts;
          calloutEl.textContent = `GOOD! +${pts}`;
          sfx.good();
        }
      } else {
        combo = 0;
        calloutEl.textContent = 'Miss — stay on the beat!';
        sfx.tap();
      }
      scoreEl.textContent = score;
      comboEl.textContent = `${combo}x`;
    }

    $$('.rhythm-pad', stage).forEach((btn) => {
      const handler = (e) => {
        e.preventDefault();
        triggerLane(Number(btn.dataset.lane));
      };
      btn.addEventListener('pointerdown', handler);
    });

    const onKey = (e) => {
      if (e.repeat) return;
      const map = { a: 0, A: 0, ArrowLeft: 0, s: 1, S: 1, ArrowDown: 1, d: 2, D: 2, ArrowRight: 2 };
      if (map[e.key] !== undefined) {
        e.preventDefault();
        triggerLane(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);

    let lastFrame = performance.now();
    function loop(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const elapsedSec = (now - startTime) / 1000;
      const remaining = Math.max(0, DURATION - elapsedSec);
      timeEl.textContent = `${Math.ceil(remaining)}s`;

      if (elapsedSec < DURATION - 1.2) {
        const beatIdx = Math.floor((now - startTime) / BEAT_MS);
        if (beatIdx > lastBeatIdx) {
          lastBeatIdx = beatIdx;
          spawnNote(beatIdx);
        }
      }

      // Move notes
      const speed = 225;
      notes.forEach((n) => {
        n.y += speed * dt;
        if (!n.hit && !n.missed && n.y > HIT_Y + 50) {
          n.missed = true;
          combo = 0;
          comboEl.textContent = '0x';
        }
      });
      notes = notes.filter((n) => n.y < H + 40 && !n.hit);

      // Draw
      ctx.fillStyle = '#fcf8f5';
      ctx.fillRect(0, 0, W, H);

      // Lanes
      for (let i = 0; i < 3; i++) {
        if (padFlash[i] > 0) {
          ctx.fillStyle = `rgba(10, 61, 31, ${padFlash[i] * 0.16})`;
          ctx.fillRect(i * LANE_W, 0, LANE_W, H);
          padFlash[i] = Math.max(0, padFlash[i] - dt * 5);
        }
        if (i > 0) {
          ctx.strokeStyle = 'rgba(10, 61, 31, 0.14)';
          ctx.beginPath();
          ctx.moveTo(i * LANE_W, 0);
          ctx.lineTo(i * LANE_W, H);
          ctx.stroke();
        }
      }

      // Hit line & target rings
      ctx.strokeStyle = '#0a3d1f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, HIT_Y);
      ctx.lineTo(W, HIT_Y);
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(i * LANE_W + LANE_W / 2, HIT_Y, 22, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(10, 61, 31, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw notes
      notes.forEach((n) => {
        const cx = n.lane * LANE_W + LANE_W / 2;
        ctx.beginPath();
        ctx.arc(cx, n.y, 19, 0, Math.PI * 2);
        ctx.fillStyle = n.missed ? '#b8b8b8' : '#c89b3c';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#0a3d1f';
        ctx.stroke();

        ctx.fillStyle = '#0a3d1f';
        ctx.font = 'bold 16px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♪', cx, n.y + 1);
      });

      if (remaining <= 0) {
        running = false;
        finishRound(score, `You hit ${hits} swing beats with a best combo of ${maxCombo}x!`);
        return;
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    registerCleanup(() => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
    });
  }

  // --------------------------------------------------------------------------
  // MINI-GAME 3: CATCH THY'S SNACKS! (20-SECOND CANVAS CATCHER)
  // --------------------------------------------------------------------------
  function runSnacksGame(stage) {
    const DURATION = 20;
    const W = 460;
    const H = 380;

    stage.innerHTML = `
      <div class="mini-hud">
        <span>🧋 Catch Thy's Snacks!</span>
        <span>Caught: <strong id="sn-caught">0</strong></span>
        <span>Score: <strong id="sn-score">0</strong></span>
        <span>Time: <strong id="sn-time">${DURATION}s</strong></span>
      </div>
      <p class="mini-instruction">Drag / move mouse (or <strong>← / →</strong>) to catch 🧋🥖🧁💍 (+pts) and dodge 🏋️⏰ (-40 pts)!</p>
      <div class="canvas-wrap">
        <canvas id="snacks-canvas" class="game-canvas" width="${W}" height="${H}"></canvas>
      </div>
    `;

    const canvas = $('#snacks-canvas', stage);
    const ctx = canvas.getContext('2d');
    const scoreEl = $('#sn-score', stage);
    const caughtEl = $('#sn-caught', stage);
    const timeEl = $('#sn-time', stage);

    const GOOD_ITEMS = [
      { emoji: '🧋', pts: 40 },
      { emoji: '🥖', pts: 35 },
      { emoji: '🧁', pts: 35 },
      { emoji: '🍓', pts: 30 },
      { emoji: '💍', pts: 80 }
    ];
    const BAD_ITEMS = [
      { emoji: '🏋️', pts: -40 },
      { emoji: '⏰', pts: -40 }
    ];

    let basketX = W / 2;
    const basketW = 84;
    const basketY = H - 40;
    let score = 0;
    let caught = 0;
    let items = [];
    let popups = [];
    let running = true;
    const keys = { left: false, right: false };
    const startTime = performance.now();
    let spawnAcc = 0;
    let lastFrame = performance.now();
    let rafId = 0;

    function updatePointer(clientX) {
      const rect = canvas.getBoundingClientRect();
      const relX = ((clientX - rect.left) / rect.width) * W;
      basketX = Math.max(basketW / 2, Math.min(W - basketW / 2, relX));
    }

    canvas.addEventListener('pointermove', (e) => updatePointer(e.clientX));
    canvas.addEventListener('pointerdown', (e) => updatePointer(e.clientX));

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    function loop(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const elapsed = (now - startTime) / 1000;
      const remaining = Math.max(0, DURATION - elapsed);
      timeEl.textContent = `${Math.ceil(remaining)}s`;

      if (keys.left) basketX = Math.max(basketW / 2, basketX - 360 * dt);
      if (keys.right) basketX = Math.min(W - basketW / 2, basketX + 360 * dt);

      spawnAcc += dt;
      if (spawnAcc >= 0.42) {
        spawnAcc = 0;
        const isBad = Math.random() < 0.24;
        const tpl = isBad
          ? BAD_ITEMS[Math.floor(Math.random() * BAD_ITEMS.length)]
          : GOOD_ITEMS[Math.floor(Math.random() * GOOD_ITEMS.length)];
        items.push({
          ...tpl,
          bad: isBad,
          x: 28 + Math.random() * (W - 56),
          y: -24,
          vy: 165 + Math.random() * 110 + elapsed * 4
        });
      }

      // Move & collide
      items.forEach((it) => {
        it.y += it.vy * dt;
        const inY = it.y >= basketY - 18 && it.y <= basketY + 20;
        const inX = Math.abs(it.x - basketX) <= basketW / 2 + 12;
        if (inY && inX && !it.done) {
          it.done = true;
          score = Math.max(0, score + it.pts);
          if (!it.bad) {
            caught++;
            sfx.pickup();
          } else {
            sfx.hit();
          }
          popups.push({
            x: it.x,
            y: basketY - 26,
            text: it.pts > 0 ? `+${it.pts}` : `${it.pts}`,
            color: it.bad ? '#c53030' : '#0a3d1f',
            life: 0.7
          });
          scoreEl.textContent = score;
          caughtEl.textContent = caught;
        }
      });
      items = items.filter((it) => !it.done && it.y < H + 30);

      // Draw background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#fffaf4');
      grad.addColorStop(1, '#efe4d6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Draw falling items
      ctx.font = '30px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      items.forEach((it) => ctx.fillText(it.emoji, it.x, it.y));

      // Draw basket
      ctx.fillStyle = '#0a3d1f';
      ctx.beginPath();
      ctx.roundRect(basketX - basketW / 2, basketY - 12, basketW, 28, 10);
      ctx.fill();
      ctx.fillStyle = '#c89b3c';
      ctx.fillRect(basketX - basketW / 2 + 6, basketY - 8, basketW - 12, 4);
      ctx.fillStyle = '#fcf8f5';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('SNACKS', basketX, basketY + 6);

      // Floating score popups
      popups.forEach((p) => {
        p.y -= 45 * dt;
        p.life -= dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / 0.7);
        ctx.fillStyle = p.color;
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      });
      popups = popups.filter((p) => p.life > 0);

      if (remaining <= 0) {
        running = false;
        finishRound(score, `Thy's snack bag is stocked! You caught ${caught} treats.`);
        return;
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    registerCleanup(() => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    });
  }

  // --------------------------------------------------------------------------
  // MINI-GAME 4: SAIGON GRAB DASH (20-SECOND 3-LANE REFLEX GAME)
  // --------------------------------------------------------------------------
  function runGrabGame(stage) {
    const DURATION = 20;
    const W = 420;
    const H = 370;
    const LANE_W = W / 3;

    stage.innerHTML = `
      <div class="mini-hud">
        <span>🛵 Saigon Grab Dash</span>
        <span>Crashes: <strong id="gr-crash">0</strong></span>
        <span>Score: <strong id="gr-score">0</strong></span>
        <span>Time: <strong id="gr-time">${DURATION}s</strong></span>
      </div>
      <p class="mini-instruction">Race to GEM Center! Tap Left / Right (or <strong>← / →</strong>) to grab ☕🪷 (+45) and dodge 🚧🚗!</p>
      <div class="canvas-wrap">
        <canvas id="grab-canvas" class="game-canvas" width="${W}" height="${H}"></canvas>
      </div>
      <div class="lane-controls">
        <button type="button" class="lane-btn" id="gr-left">← Left</button>
        <button type="button" class="lane-btn" id="gr-right">Right →</button>
      </div>
    `;

    const canvas = $('#grab-canvas', stage);
    const ctx = canvas.getContext('2d');
    const scoreEl = $('#gr-score', stage);
    const crashEl = $('#gr-crash', stage);
    const timeEl = $('#gr-time', stage);

    let lane = 1;
    let scooterX = LANE_W * 1.5;
    const scooterY = H - 58;
    let score = 0;
    let crashes = 0;
    let roadOffset = 0;
    let entities = [];
    let spawnAcc = 0;
    let scoreAcc = 0;
    let flashRed = 0;
    let running = true;
    const startTime = performance.now();
    let lastFrame = performance.now();
    let rafId = 0;

    function move(dir) {
      if (!running) return;
      const next = Math.max(0, Math.min(2, lane + dir));
      if (next !== lane) {
        lane = next;
        sfx.tap();
      }
    }

    $('#gr-left', stage).addEventListener('pointerdown', (e) => {
      e.preventDefault();
      move(-1);
    });
    $('#gr-right', stage).addEventListener('pointerdown', (e) => {
      e.preventDefault();
      move(1);
    });

    // Also allow tapping left/right half of canvas directly
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const rel = (e.clientX - rect.left) / rect.width;
      move(rel < 0.5 ? -1 : 1);
    });

    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        e.preventDefault();
        move(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        e.preventDefault();
        move(1);
      }
    };
    window.addEventListener('keydown', onKey);

    function loop(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const elapsed = (now - startTime) / 1000;
      const remaining = Math.max(0, DURATION - elapsed);
      timeEl.textContent = `${Math.ceil(remaining)}s`;

      // Smooth lane lerp
      const targetX = lane * LANE_W + LANE_W / 2;
      scooterX += (targetX - scooterX) * Math.min(1, dt * 16);

      // Distance points
      scoreAcc += dt;
      if (scoreAcc >= 0.4) {
        scoreAcc = 0;
        score += 10;
        scoreEl.textContent = score;
      }

      roadOffset = (roadOffset + 260 * dt) % 44;

      // Spawn obstacles or iced coffee
      spawnAcc += dt;
      if (spawnAcc >= 0.62) {
        spawnAcc = 0;
        const objLane = Math.floor(Math.random() * 3);
        const isGood = Math.random() < 0.42;
        entities.push({
          lane: objLane,
          y: -30,
          good: isGood,
          emoji: isGood ? (Math.random() < 0.5 ? '☕' : '🪷') : Math.random() < 0.5 ? '🚧' : '🚗',
          hit: false
        });
      }

      const speed = 250 + elapsed * 6;
      entities.forEach((ent) => {
        ent.y += speed * dt;
        if (!ent.hit && Math.abs(ent.y - scooterY) < 30 && ent.lane === lane) {
          ent.hit = true;
          if (ent.good) {
            score += 45;
            sfx.pickup();
          } else {
            crashes++;
            score = Math.max(0, score - 50);
            flashRed = 0.5;
            crashEl.textContent = crashes;
            sfx.hit();
          }
          scoreEl.textContent = score;
        }
      });
      entities = entities.filter((e) => !e.hit && e.y < H + 40);

      // Draw Saigon street
      ctx.fillStyle = '#333b36';
      ctx.fillRect(0, 0, W, H);

      // Side curbs
      ctx.fillStyle = '#0a3d1f';
      ctx.fillRect(0, 0, 8, H);
      ctx.fillRect(W - 8, 0, 8, H);

      // Dashed lane markings
      ctx.strokeStyle = 'rgba(252, 248, 245, 0.45)';
      ctx.lineWidth = 3;
      ctx.setLineDash([22, 22]);
      ctx.lineDashOffset = -roadOffset;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * LANE_W, 0);
        ctx.lineTo(i * LANE_W, H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Draw entities
      ctx.font = '32px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      entities.forEach((ent) => {
        ctx.fillText(ent.emoji, ent.lane * LANE_W + LANE_W / 2, ent.y);
      });

      // Draw Grab scooter rider
      ctx.beginPath();
      ctx.arc(scooterX, scooterY, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#18794e';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fcf8f5';
      ctx.stroke();
      ctx.font = '26px serif';
      ctx.fillText('🛵', scooterX, scooterY + 1);

      if (flashRed > 0) {
        ctx.fillStyle = `rgba(197, 48, 48, ${flashRed * 0.45})`;
        ctx.fillRect(0, 0, W, H);
        flashRed = Math.max(0, flashRed - dt * 2.5);
      }

      if (remaining <= 0) {
        running = false;
        finishRound(score, `Made it to GEM Center! (${crashes} traffic bumps along the way)`);
        return;
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    registerCleanup(() => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
    });
  }

  // --------------------------------------------------------------------------
  // MINI-GAME 5: CHAMPAGNE POP SPRINT (10-SECOND PARTY TAP RACE)
  // --------------------------------------------------------------------------
  function runChampagneGame(stage) {
    const DURATION = 10;
    const TARGET_TAPS = 55;

    stage.innerHTML = `
      <div class="mini-hud">
        <span>🍾 Champagne Pop Sprint</span>
        <span>Taps: <strong id="ch-taps">0</strong></span>
        <span>Time: <strong id="ch-time">${DURATION.toFixed(1)}s</strong></span>
      </div>
      <p class="mini-instruction">Tap the button (or mash <strong>SPACE</strong>) as fast as you can for 10 seconds to pop the wedding champagne!</p>
      <div class="champagne-arena">
        <div class="bottle-wrap">
          <div class="bottle-emoji" id="ch-bottle">🍾</div>
        </div>
        <div class="pressure-meter">
          <div class="pressure-fill" id="ch-fill"></div>
        </div>
        <button type="button" class="tap-mega-btn" id="ch-btn">SHAKE &amp; TAP! 🥂</button>
      </div>
    `;

    const tapsEl = $('#ch-taps', stage);
    const timeEl = $('#ch-time', stage);
    const bottleEl = $('#ch-bottle', stage);
    const fillEl = $('#ch-fill', stage);
    const btn = $('#ch-btn', stage);

    let taps = 0;
    let popped = false;
    let started = false;
    let startTime = 0;
    let timerId = null;

    function doTap() {
      if (!started) {
        started = true;
        startTime = performance.now();
        timerId = setInterval(() => {
          const left = Math.max(0, DURATION - (performance.now() - startTime) / 1000);
          timeEl.textContent = `${left.toFixed(1)}s`;
          if (left <= 0) {
            endSprint();
          }
        }, 50);
        registerCleanup(() => clearInterval(timerId));
      }

      taps++;
      tapsEl.textContent = taps;
      const pct = Math.min(100, (taps / TARGET_TAPS) * 100);
      fillEl.style.width = `${pct}%`;

      const tilt = taps % 2 === 0 ? -14 : 14;
      const scale = 1 + Math.min(0.25, taps * 0.004);
      bottleEl.style.transform = `rotate(${tilt}deg) scale(${scale})`;
      sfx.tap();

      if (!popped && taps >= TARGET_TAPS) {
        popped = true;
        bottleEl.textContent = '🥂';
        sfx.pop();
        fireConfetti(70);
      }
    }

    function endSprint() {
      clearInterval(timerId);
      btn.disabled = true;
      const pts = Math.min(600, taps * 8 + (popped ? 120 : 0));
      finishRound(
        pts,
        popped
          ? `POP! Cheers! You hit ${taps} taps in 10 seconds (+120 pop bonus)!`
          : `So close! You reached ${taps} taps in 10 seconds — cheers!`
      );
    }

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      doTap();
    });

    const onKey = (e) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        doTap();
      }
    };
    window.addEventListener('keydown', onKey);
    registerCleanup(() => window.removeEventListener('keydown', onKey));
  }

  // --------------------------------------------------------------------------
  // BIND LOBBY & GLOBAL CONTROLS
  // --------------------------------------------------------------------------
  // Prefill saved player name & ?room=XXXX from QR code scan
  if (localStorage.getItem('minhThyPlayerName')) {
    $('#player-name').value = localStorage.getItem('minhThyPlayerName');
  }
  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom && Sync) {
    $('#room-code-input').value = Sync.normalizeCode(urlRoom);
  }

  $('#btn-join-room').addEventListener('click', joinLiveRoomFlow);

  $('#btn-leave-room').addEventListener('click', () => {
    runCleanups();
    leaveLiveRoom();
    showView('view-lobby');
  });

  $('#btn-start-show').addEventListener('click', () => {
    startSession(SHOW_PLAN, 'show');
  });

  $$('.arcade-tile[data-try]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const kind = tile.dataset.try;
      const map = {
        immigration3d: [SHOW_PLAN[1]],
        cross3d: [SHOW_PLAN[3]],
        snacks3d: [SHOW_PLAN[5]],
        rhythm3d: [SHOW_PLAN[7]],
        quiz: [SHOW_PLAN[0], SHOW_PLAN[2], SHOW_PLAN[4], SHOW_PLAN[6]]
      };
      startSession(map[kind] || [SHOW_PLAN[0]], 'single');
    });
  });

  $('#btn-next-round').addEventListener('click', () => {
    state.roundIndex++;
    if (state.roundIndex < state.rounds.length) launchCurrentRound();
    else showPodium();
  });

  $('#hud-exit').addEventListener('click', () => {
    runCleanups();
    leaveLiveRoom();
    showView('view-lobby');
  });

  $('#btn-play-again').addEventListener('click', () => {
    startSession(SHOW_PLAN, 'show');
  });

  $('#btn-back-lobby').addEventListener('click', () => {
    runCleanups();
    leaveLiveRoom();
    showView('view-lobby');
  });
})();
