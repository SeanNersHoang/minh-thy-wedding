/**
 * Minh & Thy — Wedding Game (game.html)
 *
 * One ~4-5 minute run: 4 short quiz chapters (3 questions each) and 2
 * 20-second 3D mini-games. Score = accuracy + speed.
 *
 * Modes
 *  - live: opened from the projector QR (game.html?room=CODE). Each guest starts
 *          their own run whenever they like; every finished round is pushed to
 *          the room so the Host Screen (host.html) shows a live leaderboard.
 *          One scored run per phone. Rooms whose code starts with TEST are
 *          practice rooms where you can replay as often as you like.
 *  - solo: no room code (e.g. after the wedding). Saved to the global high scores.
 */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --------------------------------------------------------------------------
  // QUIZ BANK (English + Vietnamese), from the "Reception quiz questions" sheet.
  // Each question lists the correct answer first; the answers are shuffled for
  // every player (the same way on a resume). `allCorrect` questions are a joke:
  // every answer counts, and they keep their order (`fixed`).
  // --------------------------------------------------------------------------
  const QUIZ_BLOCKS = {
    b0: {
      title: { en: 'Warm-up', vi: 'Khởi động' },
      eyebrow: { en: 'Warm-up', vi: 'Khởi động' },
      questions: [
        {
          id: 'vn-traffic',
          q: { en: 'Let’s warm up first! How’s traffic in Vietnam?', vi: 'Khởi động chút nào! Giao thông ở Việt Nam thế nào?' },
          answers: {
            en: ['Organized chaos', 'A sea of motorbikes', 'Honk first, ask later', 'Somehow it all works'],
            vi: ['Hỗn loạn mà có trật tự', 'Một biển xe máy', 'Bóp còi trước, tính sau', 'Chẳng hiểu sao vẫn chạy ổn']
          },
          allCorrect: true,
          fixed: true,
          note: { en: 'All of the above! Every answer is right. 🛵', vi: 'Tất cả đều đúng! 🛵' }
        }
      ]
    },
    b1: {
      title: { en: 'Before They Met', vi: 'Trước khi gặp nhau' },
      eyebrow: { en: 'Quiz 1 · Before They Met', vi: 'Câu đố 1 · Trước khi gặp nhau' },
      questions: [
        {
          id: 'minh-college',
          q: { en: 'Where did Minh go to college?', vi: 'Minh học đại học ở đâu?' },
          answers: { en: ['Texas', 'California', 'New York', 'Washington'], vi: ['Texas', 'California', 'New York', 'Washington'] }
        },
        {
          id: 'thy-college',
          q: { en: 'Where did Thy go to college?', vi: 'Thy học đại học ở đâu?' },
          answers: { en: ['Pennsylvania', 'Texas', 'California', 'Washington'], vi: ['Pennsylvania', 'Texas', 'California', 'Washington'] }
        },
        {
          id: 'work-moves',
          q: { en: 'After college, where did each of them move for work?', vi: 'Ra trường, mỗi người chuyển đến đâu để đi làm?' },
          answers: {
            en: ['Minh to the San Francisco Bay Area, Thy to Seattle', 'Minh to Seattle, Thy to the Bay Area', 'Both to New York', 'Minh to Texas, Thy to Boston'],
            vi: ['Minh đến vùng Vịnh San Francisco, Thy đến Seattle', 'Minh đến Seattle, Thy đến vùng Vịnh', 'Cả hai đến New York', 'Minh đến Texas, Thy đến Boston']
          }
        },
        {
          id: 'languages',
          q: { en: 'Combined, how many languages can Minh and Thy speak?', vi: 'Cộng lại, Minh và Thy nói được bao nhiêu thứ tiếng?' },
          answers: { en: ['4', '2', '3', '6'], vi: ['4', '2', '3', '6'] }
        }
      ]
    },
    b2: {
      title: { en: 'The Little Things', vi: 'Những điều nhỏ xinh' },
      eyebrow: { en: 'Quiz 2 · The Little Things', vi: 'Câu đố 2 · Những điều nhỏ xinh' },
      questions: [
        {
          id: 'thy-drink',
          q: { en: 'Is Thy a tea or coffee drinker?', vi: 'Thy thích uống trà hay cà phê?' },
          answers: { en: ['Tea', 'Coffee'], vi: ['Trà', 'Cà phê'] }
        },
        {
          id: 'minh-drink',
          q: { en: 'Is Minh a tea or coffee drinker?', vi: 'Minh thích uống trà hay cà phê?' },
          answers: { en: ['Coffee', 'Tea'], vi: ['Cà phê', 'Trà'] }
        },
        {
          id: 'minh-food',
          q: { en: 'What does Minh like to eat?', vi: 'Minh thích ăn gì?' },
          answers: { en: ['Bread', 'Bread', 'Bread', 'Bread'], vi: ['Bánh mì', 'Bánh mì', 'Bánh mì', 'Bánh mì'] },
          allCorrect: true,
          fixed: true
        },
        {
          id: 'thy-food',
          q: { en: 'What does Thy like to eat?', vi: 'Thy thích ăn gì?' },
          answers: {
            en: ['Gummy bears', 'Chocolate', 'Oreo', 'Cookies'],
            vi: ['Kẹo dẻo hình gấu', 'Sô-cô-la', 'Bánh Oreo', 'Bánh quy']
          }
        }
      ]
    },
    b3: {
      title: { en: 'How It Started', vi: 'Chuyện bắt đầu thế nào' },
      eyebrow: { en: 'Quiz 3 · How It Started', vi: 'Câu đố 3 · Chuyện bắt đầu thế nào' },
      questions: [
        {
          id: 'first-meet',
          q: { en: 'How did Minh and Thy first meet?', vi: 'Minh và Thy gặp nhau lần đầu như thế nào?' },
          answers: {
            en: ['Through a mutual friend', 'At a dance', 'On a dating app', 'At work'],
            vi: ['Qua một người bạn chung', 'Ở một buổi khiêu vũ', 'Qua ứng dụng hẹn hò', 'Ở chỗ làm']
          }
        },
        {
          id: 'dc',
          q: {
            en: 'Half a year later, they ran into each other at Thanksgiving in Washington, D.C. What was Minh there for?',
            vi: 'Nửa năm sau, hai người tình cờ gặp lại nhau dịp Lễ Tạ ơn ở Washington, D.C. Minh đến đó để làm gì?'
          },
          answers: {
            en: ['A dance event', 'A tech conference', 'A marathon', 'A cousin’s wedding'],
            vi: ['Một sự kiện nhảy', 'Một hội nghị công nghệ', 'Một giải marathon', 'Đám cưới của một người họ hàng']
          }
        },
        {
          id: 'ticket',
          q: {
            en: 'Thy didn’t know how to dance, but she still went to watch Minh’s event. How much did she pay to get in?',
            vi: 'Thy không biết nhảy nhưng vẫn đến xem sự kiện của Minh. Thy đã trả bao nhiêu tiền vé vào cửa?'
          },
          answers: {
            en: ['$70', 'Nothing, she snuck in', '$20', '$200'],
            vi: ['70 đô', 'Không đồng nào, Thy lẻn vào', '20 đô', '200 đô']
          }
        }
      ]
    },
    b4: {
      title: { en: 'Adventures & Hobbies', vi: 'Phiêu lưu & sở thích' },
      eyebrow: { en: 'Quiz 4 · Adventures & Hobbies', vi: 'Câu đố 4 · Phiêu lưu & sở thích' },
      questions: [
        {
          id: 'first-trip',
          q: { en: 'Where was their first trip together?', vi: 'Chuyến đi đầu tiên của hai người là ở đâu?' },
          answers: { en: ['Leavenworth', 'Frankenmuth', 'Hà Giang', 'Solvang'], vi: ['Leavenworth', 'Frankenmuth', 'Hà Giang', 'Solvang'] }
        },
        {
          id: 'long-distance',
          q: {
            en: 'During COVID they dated long distance between Seattle and Sunnyvale. For how long?',
            vi: 'Mùa COVID, hai người yêu xa giữa Seattle và Sunnyvale. Trong bao lâu?'
          },
          answers: { en: ['A year and a half', 'A year', 'Three years', 'Less than a year'], vi: ['Một năm rưỡi', 'Một năm', 'Ba năm', 'Chưa đến một năm'] }
        },
        {
          id: 'done-together',
          q: { en: 'Which of these have Minh and Thy done together?', vi: 'Minh và Thy đã cùng nhau làm điều nào sau đây?' },
          answers: {
            en: ['Ran a big race', 'Went skydiving', 'Running home, holding each other’s hands under the rain, and singing their lungs out', 'Opened a stall at the flea market'],
            vi: ['Chạy một giải đua lớn', 'Nhảy dù', 'Nắm tay nhau chạy về nhà dưới mưa, hát vang hết cỡ', 'Mở sạp ở chợ đồ cũ']
          }
        },
        {
          id: 'outdoors',
          q: { en: 'What outdoor activity do Minh and Thy enjoy?', vi: 'Minh và Thy thích hoạt động ngoài trời nào?' },
          answers: { en: ['Backpacking', 'Skating', 'Stargazing', 'Climbing'], vi: ['Đi phượt cắm trại', 'Trượt patin', 'Ngắm sao', 'Leo núi'] }
        },
        {
          id: 'never-together',
          q: { en: 'Which of these have they NEVER done together?', vi: 'Việc nào hai người CHƯA từng làm cùng nhau?' },
          answers: { en: ['Paint', 'Play board games', 'Ski', 'Snorkel'], vi: ['Vẽ tranh', 'Chơi board game', 'Trượt tuyết', 'Lặn với ống thở'] }
        },
        {
          id: 'minh-hobby',
          q: {
            en: 'Besides their shared hobbies, what does Minh love to do on his own?',
            vi: 'Ngoài những sở thích chung, Minh thích tự mình làm gì?'
          },
          answers: {
            en: ['Woodworking', 'Playing games', 'Making memes', 'Getting distracted and getting into a new hobby'],
            vi: ['Làm đồ gỗ', 'Chơi game', 'Làm meme', 'Bị xao nhãng rồi lao vào một sở thích mới']
          },
          allCorrect: true,
          fixed: true
        }
      ]
    },
    b5: {
      title: { en: 'A Proposal & a Home', vi: 'Lời cầu hôn & tổ ấm' },
      eyebrow: { en: 'Quiz 5 · A Proposal & a Home', vi: 'Câu đố 5 · Lời cầu hôn & tổ ấm' },
      questions: [
        {
          id: 'ai-leaves',
          q: {
            en: 'Before the proposal trip, who promised Minh the fall leaves would be perfect?',
            vi: 'Trước chuyến đi cầu hôn, ai đã hứa với Minh rằng lá mùa thu sẽ đẹp hoàn hảo?'
          },
          answers: { en: ['Gemma Nye', 'Jean-Claude', 'Chad GPT', 'Marcus Muse'], vi: ['Gemma Nye', 'Jean-Claude', 'Chad GPT', 'Marcus Muse'] }
        },
        {
          id: 'proposal',
          q: {
            en: 'Minh proposed on a drive through the Blue Ridge Mountains in autumn 2025, timed for the fall leaves Thy loves. What happened?',
            vi: 'Minh cầu hôn trong chuyến lái xe qua dãy núi Blue Ridge vào mùa thu 2025, canh đúng mùa lá đổi màu mà Thy yêu thích. Chuyện gì đã xảy ra?'
          },
          answers: {
            en: ['They were too early: the leaves were still green', 'It snowed the whole drive', 'AI directed them to a “romantic” spot that had been closed for years', 'They were too late: the leaves had fallen'],
            vi: ['Đến quá sớm: lá vẫn còn xanh', 'Tuyết rơi suốt chặng đường', 'AI chỉ đường đến một điểm “lãng mạn” đã đóng cửa từ lâu', 'Đến quá muộn: lá đã rụng hết']
          }
        },
        {
          id: 'renovate',
          q: { en: 'How did they learn how to renovate their old house?', vi: 'Hai người học cách sửa căn nhà cũ của mình từ đâu?' },
          answers: {
            en: ['YouTube videos', 'AI', 'They didn’t. They just hired people', 'They fucked around and found out'],
            vi: ['Video trên YouTube', 'AI', 'Không học gì cả, thuê người làm hết', 'Cứ làm đại, hỏng đâu sửa đó']
          }
        },
        {
          id: 'thy-home',
          q: { en: 'And what does Thy love most at home?', vi: 'Còn ở nhà, Thy thích làm gì nhất?' },
          answers: {
            en: ['Cooking and gardening', 'Knitting and sewing', 'Reading and painting', 'Karaoke and K-dramas'],
            vi: ['Nấu ăn và làm vườn', 'Đan len và may vá', 'Đọc sách và vẽ tranh', 'Hát karaoke và xem phim Hàn']
          }
        },
        {
          id: 'plants',
          q: { en: 'How many plants does Thy have?', vi: 'Thy có bao nhiêu chậu cây?' },
          answers: { en: ['A lot', 'A LOT', 'Too many', 'Not enough (says Thy)'], vi: ['Nhiều', 'NHIỀU LẮM', 'Quá nhiều', 'Chưa đủ (theo lời Thy)'] },
          allCorrect: true,
          fixed: true
        }
      ]
    }
  };

  // --------------------------------------------------------------------------
  // THE SHOW, in the sheet's order: quizzes between 5 mini-games, then the
  // Our Story film as end credits. Mini-game raw points are scaled so a strong
  // run (`par`) earns the full GAME_MAX. `sec` is each game's own round length.
  // When a round gets longer, raise its par by the same ratio so the best score
  // stays 200 (Dec 2026: crossing 20→30 s, His & Hers 15→30, Timber! 22→30,
  // garden 36→45; Swing 20→30 on Dec 21).
  // Dec 21: pars tuned with simulated playtests (first-timer / casual / good / expert
  // players) so about only the expert level gets the full 200 and the rest spread out
  // below it. Retune the same way after any scoring or length change.
  // --------------------------------------------------------------------------
  const QUESTION_SEC = 15; // owner, Dec 21: "Each quiz should be 15s" (was 10)
  // SCORING (normalised): a question is worth up to 100, a mini-game up to 200 (= 2 questions).
  // Question: right = 100 × speed. Speed is 1.0 for the first GRACE seconds (time to read),
  // then slides down to 0.5 at the buzzer, so knowing the answer always beats being fast.
  // Wrong or timed out = 0. Mini-game: 200 × min(1, raw / par). Ties: less total answer time wins.
  const Q_MAX = 100;
  const GAME_MAX = 200;
  const GRACE_SEC = 2;
  const FACT_AUTO_ADVANCE_MS = 2600;

  const SHOW_PLAN = [
    { type: 'quiz', blockKey: 'b0', outro: { en: 'Show me how you get it done!', vi: 'Giờ thì cho xem bạn qua đường thế nào!' } },
    { type: 'game', key: 'cross', emoji: '🛵', run: 'runCrossStreet3D', sec: 30, par: 3000, name: { en: 'Rush Hour Crossing', vi: 'Qua Đường Giờ Cao Điểm' } },
    { type: 'quiz', blockKey: 'b1' },
    { type: 'quiz', blockKey: 'b2' },
    { type: 'game', key: 'hishers', emoji: '💐', run: 'runValentineSort3D', sec: 30, par: 2900, name: { en: 'His & Hers', vi: 'Quà của chàng, quà của nàng' } },
    { type: 'quiz', blockKey: 'b3' },
    { type: 'game', key: 'swing', emoji: '🎵', run: 'runRhythm3D', sec: 30, par: 6000, name: { en: 'Swing Into It', vi: 'Nhảy Swing Thôi!' } },
    { type: 'quiz', blockKey: 'b4' },
    { type: 'game', key: 'timber', emoji: '🪓', run: 'runWoodChop3DV2', sec: 30, par: 9000, name: { en: 'Timber!', vi: 'Timber!' } },
    { type: 'quiz', blockKey: 'b5' },
    { type: 'game', key: 'garden', emoji: '🌻', run: 'runGardenBloom3D', sec: 45, par: 6000, name: { en: 'Thy’s Garden Defense', vi: 'Thy Giữ Vườn' } }
  ];
  const MINI_LIST = SHOW_PLAN.filter((r) => r.type === 'game');
  const quizCount = (r) => QUIZ_BLOCKS[r.blockKey].questions.length;
  const TOTAL_QUESTIONS = SHOW_PLAN.filter((r) => r.type === 'quiz').reduce((n, r) => n + quizCount(r), 0);
  const GAME_COUNT = SHOW_PLAN.filter((r) => r.type !== 'quiz').length;
  const MAX_SCORE = TOTAL_QUESTIONS * Q_MAX + GAME_COUNT * GAME_MAX;
  const roundMax = (r) => (r.type === 'quiz' ? quizCount(r) * Q_MAX : GAME_MAX);
  // Typical run to a guest who uses most of each question's time. The host screen
  // (host.html, .qr-hint) shows the same range.
  const SHOW_MINUTES = { en: '7 to 9', vi: '7 đến 9' };


  // --------------------------------------------------------------------------
  // UI TEXT
  // --------------------------------------------------------------------------
  const UI = {
    en: {
      pageTitle: 'Minh & Thy — Wedding Game',
      backToSite: '← Wedding Site',
      brand: 'MINH & THY · WEDDING GAME',
      eyebrow: 'Christmas Reception Game',
      title: 'Minh & Thy<br />Wedding Game',
      subtitle: `${TOTAL_QUESTIONS} quick questions about Minh & Thy and ${GAME_COUNT} mini-games — ${SHOW_MINUTES.en} minutes. Each question is worth up to ${Q_MAX} points (right and fast), each mini-game up to ${GAME_MAX}.`,
      liveBadge: (code) => `Live room ${code} · your score shows on the big screen`,
      practiceBadge: (code) => `Practice room ${code} · replay as often as you like`,
      nameLabel: 'Your name (shown on the big screen)',
      namePlaceholder: 'e.g., Alex — Table 4',
      roomLabel: 'Room code (optional — shown on the big screen)',
      roomLabelJoin: 'Room code (on the big screen)',
      roomPlaceholder: 'e.g. THYM',
      start: 'Start Game →',
      resume: (r, n) => `Continue my game (round ${r} of ${n}) →`,
      seeResults: 'See my results →',
      sound: 'Sound effects',
      errName: 'Please enter your name so we can put you on the leaderboard.',
      errCode: 'Please enter the room code from the big screen.',
      errRoom: (code) => `Room "${code}" wasn’t found. Check the code on the big screen.`,
      errEnded: 'This game has ended and the winners have been revealed. Tap Start to play just for fun!',
      errNetwork: 'Couldn’t reach the game server. Check your internet connection and try again.',
      loading3d: 'Loading the 3D game…',
      error3d: 'Couldn’t load the 3D game. Check your internet connection, then tap Continue.',
      roundOf: (r, n) => `Round ${r}/${n}`,
      questionOf: (q, n) => `Question ${q} of ${n}`,
      streak: (n) => `🔥 ${n} in a row`,
      timesUp: "Time's up! +0",
      correct: (pts, sec) => `Correct! +${pts} pts (${sec}s)`,
      wrong: 'Not quite! +0',
      nextQuestion: 'Next →',
      finishQuiz: 'Finish quiz →',
      quizSummary: (c, n) => `${c} of ${n} correct!`,
      roundDone: 'Round complete!',
      great: 'Amazing round!',
      nice: 'Nice job!',
      leftEarly: 'Left early: the points so far count.',
      total: (pts) => `Total: ${pts} pts`,
      rank: (r, n) => `You’re #${r} of ${n} right now`,
      upNext: 'Up next',
      continue: 'Continue →',
      seeFinal: 'See my final score →',
      exit: 'Exit',
      nextGameDesc: (sec) => `${sec}-second mini-game · up to ${GAME_MAX} pts`,
      nextQuizDesc: (n) => `${n} question${n === 1 ? '' : 's'} · ${Q_SEC}s · up to ${Q_MAX} pts ${n === 1 ? '' : 'each'}`.trim(),
      allRight: 'Trick question: every answer is right! 😄',
      credits: '🎬 Watch our thank-you film',
      miniAgain: '🎮 Play the mini-games again',
      miniBadge: 'Just for fun',
      miniTitle: 'Mini-games',
      miniHint: 'Replays don’t change your score for tonight. Each game keeps its own all-time leaderboard, across every room and every guest.',
      miniBest: (n) => `Your best: ${n}`,
      miniTop: (n) => `All-time top: ${n}`,
      miniNone: 'Not played yet',
      miniNewBest: 'New personal best! 🎉',
      miniNice: 'Nice run!',
      miniBoard: 'All-time top scores',
      miniBoardHint: 'Everyone who has replayed this game, in every room.',
      miniPlay: 'Play again',
      miniList: 'All mini-games',
      myResults: '← My results',
      doneBadge: 'Game complete!',
      accuracy: (c, n) => `${c}/${n} questions right`,
      speed: (s) => `${s}s average answer`,
      outOf: (m) => `out of ${m}`,
      posQ: (n, of) => `Q ${n}/${of}`,
      posDone: '✅ Finished',
      boardNow: 'Leaderboard right now',
      boardNowHint: 'Everyone plays at their own pace: the tag shows where each player is.',
      bestRank: [
        [2000, 'Wedding Game Legend 🏆'],
        [1500, 'Honorary Saigon Local 🌟'],
        [1000, 'Certified Wedding Pro 🎉'],
        [0, 'Here for the Snacks & Vibes 🧋']
      ],
      liveBoard: (code) => `Room ${code} — live leaderboard`,
      liveHint: 'Watch the big screen — the winners are revealed at the end!',
      winnersBoard: 'Final results 🏆',
      winnersHint: 'Winners have been revealed on the big screen!',
      globalBoard: 'Top scores',
      globalHint: 'Best scores from everyone who has played.',
      localBoard: 'Top scores on this device',
      you: ' (you)',
      playAgain: 'Play again',
      practiceAgain: 'Play again (practice room)',
      backSite: 'Back to the wedding site',
      oneRun: 'One scored game per phone — thanks for playing!',
      emptyBoard: 'No scores yet.',
      ptsShort: 'pts'
    },
    vi: {
      pageTitle: 'Minh & Thy — Trò chơi đám cưới',
      backToSite: '← Trang cưới',
      brand: 'MINH & THY · TRÒ CHƠI',
      eyebrow: 'Trò chơi tiệc Giáng sinh',
      title: 'Minh & Thy<br />Trò Chơi Đám Cưới',
      subtitle: `${TOTAL_QUESTIONS} câu hỏi nhanh về Minh & Thy và ${GAME_COUNT} trò chơi nhỏ — ${SHOW_MINUTES.vi} phút. Mỗi câu hỏi tối đa ${Q_MAX} điểm (đúng và nhanh), mỗi trò chơi nhỏ tối đa ${GAME_MAX} điểm.`,
      liveBadge: (code) => `Phòng ${code} · điểm của bạn hiện trên màn hình lớn`,
      practiceBadge: (code) => `Phòng tập ${code} · chơi lại bao nhiêu lần cũng được`,
      nameLabel: 'Tên của bạn (hiện trên màn hình lớn)',
      namePlaceholder: 'Ví dụ: Lan — Bàn 4',
      roomLabel: 'Mã phòng (không bắt buộc — có trên màn hình lớn)',
      roomLabelJoin: 'Mã phòng (trên màn hình lớn)',
      roomPlaceholder: 'Ví dụ: THYM',
      start: 'Bắt đầu chơi →',
      resume: (r, n) => `Chơi tiếp (vòng ${r}/${n}) →`,
      seeResults: 'Xem kết quả của mình →',
      sound: 'Hiệu ứng âm thanh',
      errName: 'Vui lòng nhập tên để tụi mình đưa bạn lên bảng xếp hạng.',
      errCode: 'Vui lòng nhập mã phòng trên màn hình lớn.',
      errRoom: (code) => `Không tìm thấy phòng "${code}". Kiểm tra lại mã trên màn hình lớn nhé.`,
      errEnded: 'Trò chơi đã kết thúc và người thắng đã được công bố. Bấm Bắt đầu để chơi cho vui nhé!',
      errNetwork: 'Không kết nối được máy chủ trò chơi. Kiểm tra mạng rồi thử lại nhé.',
      loading3d: 'Đang tải trò chơi 3D…',
      error3d: 'Không tải được trò chơi 3D. Kiểm tra mạng rồi bấm Tiếp tục.',
      roundOf: (r, n) => `Vòng ${r}/${n}`,
      questionOf: (q, n) => `Câu ${q}/${n}`,
      streak: (n) => `🔥 đúng ${n} câu liền`,
      timesUp: 'Hết giờ! +0',
      correct: (pts, sec) => `Chính xác! +${pts} điểm (${sec} giây)`,
      wrong: 'Chưa đúng rồi! +0',
      nextQuestion: 'Tiếp →',
      finishQuiz: 'Xong phần câu đố →',
      quizSummary: (c, n) => `Đúng ${c}/${n} câu!`,
      roundDone: 'Xong vòng!',
      great: 'Vòng chơi tuyệt vời!',
      nice: 'Giỏi lắm!',
      leftEarly: 'Rời sớm: giữ số điểm đã có.',
      total: (pts) => `Tổng: ${pts} điểm`,
      rank: (r, n) => `Bạn đang hạng ${r}/${n}`,
      upNext: 'Tiếp theo',
      continue: 'Tiếp tục →',
      seeFinal: 'Xem điểm cuối cùng →',
      exit: 'Thoát',
      nextGameDesc: (sec) => `Trò chơi nhỏ ${sec} giây · tối đa ${GAME_MAX} điểm`,
      nextQuizDesc: (n) => (n === 1 ? `1 câu hỏi · ${Q_SEC} giây · tối đa ${Q_MAX} điểm` : `${n} câu hỏi · mỗi câu ${Q_SEC} giây, tối đa ${Q_MAX} điểm`),
      allRight: 'Câu đố mẹo: đáp án nào cũng đúng! 😄',
      credits: '🎬 Xem phim cảm ơn của tụi mình',
      miniAgain: '🎮 Chơi lại các trò chơi nhỏ',
      miniBadge: 'Chơi cho vui',
      miniTitle: 'Trò chơi nhỏ',
      miniHint: 'Chơi lại không thay đổi điểm của bạn tối nay. Mỗi trò có bảng xếp hạng mọi thời đại riêng, tính cho mọi phòng và mọi khách.',
      miniBest: (n) => `Điểm cao của bạn: ${n}`,
      miniTop: (n) => `Cao nhất mọi thời đại: ${n}`,
      miniNone: 'Chưa chơi',
      miniNewBest: 'Kỷ lục mới của bạn! 🎉',
      miniNice: 'Chơi hay lắm!',
      miniBoard: 'Điểm cao mọi thời đại',
      miniBoardHint: 'Tất cả những ai đã chơi lại trò này, ở mọi phòng.',
      miniPlay: 'Chơi lại',
      miniList: 'Tất cả trò chơi nhỏ',
      myResults: '← Kết quả của tôi',
      doneBadge: 'Hoàn thành!',
      accuracy: (c, n) => `Đúng ${c}/${n} câu`,
      speed: (s) => `Trả lời trung bình ${s} giây`,
      outOf: (m) => `trên tổng ${m}`,
      posQ: (n, of) => `Câu ${n}/${of}`,
      posDone: '✅ Đã xong',
      boardNow: 'Bảng xếp hạng lúc này',
      boardNowHint: 'Mỗi người chơi theo tốc độ riêng: nhãn cho biết từng người đang ở đâu.',
      bestRank: [
        [2000, 'Huyền thoại trò chơi đám cưới 🏆'],
        [1500, 'Dân Sài Gòn danh dự 🌟'],
        [1000, 'Khách mời chuyên nghiệp 🎉'],
        [0, 'Đến vì đồ ăn & không khí 🧋']
      ],
      liveBoard: (code) => `Phòng ${code} — bảng xếp hạng trực tiếp`,
      liveHint: 'Theo dõi màn hình lớn — người thắng sẽ được công bố cuối buổi!',
      winnersBoard: 'Kết quả chung cuộc 🏆',
      winnersHint: 'Người thắng đã được công bố trên màn hình lớn!',
      globalBoard: 'Điểm cao nhất',
      globalHint: 'Điểm cao nhất của mọi người đã chơi.',
      localBoard: 'Điểm cao trên máy này',
      you: ' (bạn)',
      playAgain: 'Chơi lại',
      practiceAgain: 'Chơi lại (phòng tập)',
      backSite: 'Về trang cưới',
      oneRun: 'Mỗi điện thoại tính điểm một lượt — cảm ơn bạn đã chơi!',
      emptyBoard: 'Chưa có điểm nào.',
      ptsShort: 'điểm'
    }
  };

  // --------------------------------------------------------------------------
  // STATE
  // --------------------------------------------------------------------------
  const Sync = window.LiveSync;
  const params = new URLSearchParams(window.location.search);

  function readLang() {
    const fromUrl = params.get('lang');
    if (fromUrl === 'vi' || fromUrl === 'en') return fromUrl;
    try {
      return localStorage.getItem('minhThyLang') === 'vi' ? 'vi' : 'en';
    } catch (_) {
      return 'en';
    }
  }

  const state = {
    lang: readLang(),
    soundEnabled: (() => {
      try {
        return localStorage.getItem('minhThyGameSound') !== 'off';
      } catch (_) {
        return true;
      }
    })(),
    roomCode: Sync ? Sync.normalizeCode(params.get('room')) : '',
    run: null,
    cleanupFns: [],
    roomUnsub: null,
    roomSubCode: '',
    lastRoom: null,
    syncTimer: null,
    view: 'view-lobby'
  };

  // minhthywedding.com/play (typed by guests who can't scan the QR code) opens
  // game.html?join=1: the room code is required, so nobody plays off the board.
  let joinByCode = params.get('join') === '1' && !state.roomCode;

  function isPractice(code) {
    return /^TEST/.test(code || '');
  }

  // ?fast=1 shortens timers for quick test runs (practice rooms / solo only).
  const FAST = params.get('fast') === '1' && (!state.roomCode || isPractice(state.roomCode));
  const Q_SEC = FAST ? 4 : QUESTION_SEC;
  const gameSec = (round) => (FAST ? 4 : round.sec || 20);
  const FACT_MS = FAST ? 400 : FACT_AUTO_ADVANCE_MS;

  function t(key, ...args) {
    const dict = UI[state.lang] || UI.en;
    const v = dict[key] !== undefined ? dict[key] : UI.en[key];
    return typeof v === 'function' ? v(...args) : v;
  }

  function L(obj) {
    if (!obj) return '';
    return obj[state.lang] !== undefined ? obj[state.lang] : obj.en;
  }

  function fmt(n) {
    return Math.round(n || 0).toLocaleString(state.lang === 'vi' ? 'vi-VN' : 'en-US');
  }

  function roundName(round) {
    if (round.type === 'quiz') return L(QUIZ_BLOCKS[round.blockKey].title);
    return L(round.name);
  }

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
  // SAVED RUN (so a reload or accidental exit resumes instead of restarting)
  // In a live Firebase room the run is kept in localStorage: one scored run per
  // phone. Elsewhere (solo / local demo) it lives in sessionStorage.
  // --------------------------------------------------------------------------
  function runStore(mode) {
    const useLocal = mode === 'live' && Sync && Sync.isFirebaseConfigured() && !isPractice(state.roomCode);
    try {
      return useLocal ? localStorage : sessionStorage;
    } catch (_) {
      return null;
    }
  }

  function runKey(code) {
    return `minhThyGameRun_v4_${code || 'solo'}`;
  }

  function loadRun() {
    const mode = state.roomCode ? 'live' : 'solo';
    const store = runStore(mode);
    if (!store) return null;
    try {
      const run = JSON.parse(store.getItem(runKey(state.roomCode)) || 'null');
      return run && run.v === 4 ? run : null;
    } catch (_) {
      return null;
    }
  }

  function saveRun() {
    if (!state.run) return;
    const store = runStore(state.run.mode);
    if (!store) return;
    try {
      store.setItem(runKey(state.run.room), JSON.stringify(state.run));
    } catch (_) {
      // storage full / private mode: the game still works, it just can't resume
    }
  }

  function clearRun() {
    if (!state.run) return;
    const store = runStore(state.run.mode);
    try {
      if (store) store.removeItem(runKey(state.run.room));
    } catch (_) {}
    state.run = null;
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
  // LIVE ROOM SYNC
  // --------------------------------------------------------------------------
  // Where a player is in the show (they all go at their own pace): question n of N,
  // a mini-game, or done. Shown next to names on the phones' boards and the projector.
  function playerPos(run) {
    if (run.done) return { k: 'done' };
    const round = SHOW_PLAN[run.roundIndex];
    if (!round) return { k: 'done' };
    if (round.type === 'quiz') return { k: 'q', n: Math.min(run.answered + 1, TOTAL_QUESTIONS), of: TOTAL_QUESTIONS };
    return { k: 'g', key: round.key, emoji: round.emoji, name: round.name.en };
  }
  function posLabel(pos) {
    if (!pos) return '';
    if (pos.k === 'done') return t('posDone');
    if (pos.k === 'q') return t('posQ', pos.n, pos.of);
    const g = MINI_LIST.find((r) => r.key === pos.key);
    return `${pos.emoji || ''} ${g ? L(g.name) : pos.name || ''}`.trim();
  }

  function playerSnapshot(run) {
    const rounds = {};
    run.breakdown.forEach((b) => {
      rounds[String(b.idx)] = b.points;
    });
    const last = run.breakdown[run.breakdown.length - 1];
    // points from the quiz round in progress count right away, so the board moves after every answer
    const inQuiz = !run.done && run.quiz && run.quiz.round === run.roundIndex ? run.quiz.points || 0 : 0;
    return {
      name: run.name,
      rounds,
      totalScore: run.totalScore + inQuiz,
      pos: playerPos(run),
      lastDelta: last ? last.points : 0,
      progress: run.breakdown.length,
      roundCount: SHOW_PLAN.length,
      status: run.done ? 'done' : 'playing',
      correct: run.correct,
      answered: run.answered,
      answerMs: Math.round(run.answerMsSum),
      finishedAt: run.done ? run.finishedAt : null,
      lang: state.lang,
      updatedAt: Date.now()
    };
  }

  async function syncRun() {
    const run = state.run;
    if (!run || run.mode !== 'live' || !Sync) return;
    clearTimeout(state.syncTimer);
    try {
      await Sync.updatePlayer(run.room, run.playerId, playerSnapshot(run));
      run.unsynced = false;
      saveRun();
    } catch (_) {
      // Phone lost signal: keep trying in the background until it goes through.
      run.unsynced = true;
      saveRun();
      state.syncTimer = setTimeout(syncRun, 5000);
    }
  }

  async function subscribeToRoom(code) {
    if (!Sync || !code) return;
    if (state.roomUnsub && state.roomSubCode === code) return;
    if (state.roomUnsub) state.roomUnsub();
    state.roomSubCode = code;
    try {
      state.roomUnsub = await Sync.subscribeRoom(code, (room) => {
        state.lastRoom = room;
        onRoomUpdate();
      });
    } catch (_) {
      state.roomUnsub = null;
      state.roomSubCode = '';
    }
  }

  function myRank(room) {
    if (!room || !state.run) return null;
    const ranked = Sync.getRankedPlayers(room);
    const idx = ranked.findIndex((p) => p.id === state.run.playerId);
    return idx >= 0 ? { rank: idx + 1, of: ranked.length, ranked } : { rank: null, of: ranked.length, ranked };
  }

  function onRoomUpdate() {
    if (state.view === 'view-intermission') {
      renderRankLine($('#inter-rank'));
      renderInterBoard();
    }
    if (state.view === 'view-podium') renderResultsBoard();
  }

  function renderRankLine(el) {
    if (!el) return;
    const r = state.run && state.run.mode === 'live' ? myRank(state.lastRoom) : null;
    if (r && r.rank) {
      el.textContent = t('rank', r.rank, r.of);
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  // --------------------------------------------------------------------------
  // VIEWS
  // --------------------------------------------------------------------------
  function showView(id) {
    state.view = id;
    ['view-lobby', 'view-stage', 'view-intermission', 'view-podium', 'view-mini', 'view-mini-score'].forEach((v) => {
      $('#' + v).hidden = v !== id;
    });
    const menu = id === 'view-lobby' || id === 'view-podium' || id === 'view-mini' || id === 'view-mini-score';
    $('#topbar-hud').hidden = menu || state.mini;
    $('#topbar-lang').hidden = !menu;
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }

  function updateHud() {
    const run = state.run;
    if (!run) return;
    $('#hud-round').textContent = t('roundOf', Math.min(run.roundIndex + 1, SHOW_PLAN.length), SHOW_PLAN.length);
    const inQuiz = !run.done && run.quiz && run.quiz.round === run.roundIndex ? run.quiz.points || 0 : 0;
    $('#hud-score').textContent = fmt(run.totalScore + inQuiz);
  }

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    document.title = t('pageTitle');
    $('#topbar-back').textContent = t('backToSite');
    $('#topbar-brand').textContent = t('brand');
    $('#hud-exit').textContent = t('exit');
    $('#lobby-eyebrow').textContent = t('eyebrow');
    $('#lobby-title').innerHTML = t('title');
    $('#lobby-subtitle').textContent = t('subtitle');
    $('#player-name-label').textContent = t('nameLabel');
    $('#player-name').placeholder = t('namePlaceholder');
    $('#room-code-label').textContent = t(joinByCode ? 'roomLabelJoin' : 'roomLabel');
    $('#room-code-input').placeholder = t('roomPlaceholder');
    $('#sound-label').textContent = t('sound');
    $('#inter-next-label').textContent = t('upNext');
    $('#btn-back-site').textContent = t('backSite');
    $$('.lang-btn').forEach((b) => {
      const on = b.dataset.lang === state.lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderLobby() {
    applyStaticText();
    const run = state.run;
    const code = state.roomCode;

    const badge = $('#lobby-room-badge');
    if (code) {
      badge.textContent = isPractice(code) ? t('practiceBadge', code) : t('liveBadge', code);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
    $('#room-code-field').hidden = !!code;

    const nameInput = $('#player-name');
    if (run && run.name) nameInput.value = run.name;
    nameInput.disabled = !!(run && code && !isPractice(code));

    const startBtn = $('#btn-start');
    const resumeBtn = $('#btn-resume');
    if (run && run.done) {
      resumeBtn.textContent = t('seeResults');
      resumeBtn.hidden = false;
      startBtn.hidden = !!code && !isPractice(code);
    } else if (run) {
      resumeBtn.textContent = t('resume', run.roundIndex + 1, SHOW_PLAN.length);
      resumeBtn.hidden = false;
      startBtn.hidden = !!code && !isPractice(code);
    } else {
      resumeBtn.hidden = true;
      startBtn.hidden = false;
    }
    startBtn.textContent = t('start');
    $('#toggle-sound').checked = state.soundEnabled;
    showView('view-lobby');
  }

  function showError(msg) {
    const el = $('#lobby-error');
    el.textContent = msg;
    el.hidden = !msg;
  }

  // --------------------------------------------------------------------------
  // START / RESUME
  // --------------------------------------------------------------------------
  function newRun(mode, room, playerId, name) {
    return {
      v: 4,
      seed: Math.floor(Math.random() * 1e9),
      mode,
      room: room || '',
      playerId: playerId || '',
      name,
      lang: state.lang,
      roundIndex: 0,
      totalScore: 0,
      breakdown: [],
      correct: 0,
      answered: 0,
      answerMsSum: 0,
      quiz: null,
      done: false,
      startedAt: Date.now(),
      finishedAt: null
    };
  }

  let starting = false;

  function setUrlRoom(code) {
    const url = new URL(window.location.href);
    url.searchParams.delete('join');
    if (code) url.searchParams.set('room', code);
    else url.searchParams.delete('room');
    window.history.replaceState(null, '', url.toString());
  }

  async function startGame() {
    if (starting) return;
    showError('');
    const name = ($('#player-name').value || '').trim().slice(0, 28);
    if (!name) {
      showError(t('errName'));
      $('#player-name').focus();
      return;
    }
    try {
      localStorage.setItem('minhThyPlayerName', name);
    } catch (_) {}

    const code = state.roomCode || (Sync ? Sync.normalizeCode($('#room-code-input').value) : '');
    if (joinByCode && !code) {
      showError(t('errCode'));
      $('#room-code-input').focus();
      return;
    }
    ensureAudio();

    if (code && Sync) {
      starting = true;
      const btn = $('#btn-start');
      btn.disabled = true;
      try {
        const room = await Sync.getRoom(code);
        if (!room) {
          showError(t('errRoom', code));
          return;
        }
        if (!state.roomCode) {
          // The code was typed. If this phone already has a run in that room,
          // offer to continue it instead of joining a second time.
          state.roomCode = code;
          const saved = loadRun();
          if (saved) {
            setUrlRoom(code);
            state.run = saved;
            renderLobby();
            return;
          }
          state.roomCode = '';
        }
        if (room.status === 'podium' && !isPractice(code)) {
          // Game is over: switch this page to play-for-fun (solo) mode.
          state.roomCode = '';
          joinByCode = false;
          $('#room-code-input').value = '';
          setUrlRoom('');
          renderLobby();
          $('#room-code-field').hidden = true;
          showError(t('errEnded'));
          return;
        }
        if (!state.roomCode) {
          state.roomCode = code;
          setUrlRoom(code);
        }
        const player = await Sync.joinRoom(code, name, {
          status: 'playing',
          progress: 0,
          roundCount: SHOW_PLAN.length,
          correct: 0,
          answered: 0,
          startedAt: Date.now(),
          lang: state.lang
        });
        state.run = newRun('live', code, player.id, name);
        saveRun();
        subscribeToRoom(code);
      } catch (_) {
        showError(t('errNetwork'));
        return;
      } finally {
        starting = false;
        btn.disabled = false;
      }
    } else {
      state.run = newRun('solo', '', '', name);
      saveRun();
    }
    launchRound();
  }

  function resumeGame() {
    if (!state.run) return;
    ensureAudio();
    if (state.run.mode === 'live') {
      subscribeToRoom(state.run.room);
      if (state.run.unsynced) syncRun();
    }
    if (state.run.done) showResults();
    else launchRound();
  }

  function exitToLobby() {
    runCleanups();
    document.body.classList.remove('is-playing-3d');
    saveRun();
    renderLobby();
  }

  // --------------------------------------------------------------------------
  // ROUND FLOW
  // --------------------------------------------------------------------------
  function waitFor3DPack(fnName, callback) {
    const ready = () => window.Wedding3DGames && typeof window.Wedding3DGames[fnName] === 'function';
    if (ready()) {
      callback(window.Wedding3DGames);
      return;
    }
    const stage = $('#view-stage');
    stage.innerHTML = `<p class="stage-loading">${escapeHtml(t('loading3d'))}</p>`;
    let tries = 0;
    const poll = setInterval(() => {
      tries++;
      if (ready()) {
        clearInterval(poll);
        callback(window.Wedding3DGames);
      } else if (tries > 150) {
        clearInterval(poll);
        stage.innerHTML = `
          <p class="stage-loading">${escapeHtml(t('error3d'))}</p>
          <div class="stage-actions"><button type="button" class="btn btn-primary" id="btn-retry-3d">${escapeHtml(t('continue'))}</button></div>`;
        $('#btn-retry-3d', stage).addEventListener('click', () => window.location.reload());
      }
    }, 100);
    registerCleanup(() => clearInterval(poll));
  }

  // A mini-game the guest left (Exit, reload, closed the tab) counts the points they had
  // when they left, like a quiz question left open counts as timed out. Otherwise Exit →
  // Continue restarted the game from scratch and a bad run could be retried.
  function gameRaw() {
    return Math.max(0, Number(state.run.inGame && state.run.inGame.raw) || 0);
  }
  function gamePts(round, raw) {
    return Math.round(GAME_MAX * Math.min(1, Math.max(0, Number(raw) || 0) / round.par));
  }
  function settleLeftGame() {
    const run = state.run;
    if (!run || !run.inGame || run.inGame.idx !== run.roundIndex) return false;
    const round = SHOW_PLAN[run.roundIndex];
    const raw = gameRaw();
    run.inGame = null;
    recordRound(gamePts(round, raw), t('leftEarly'));
    return true;
  }

  function launchRound() {
    runCleanups();
    const run = state.run;
    if (settleLeftGame() && run.done) {
      showResults();
      return;
    }
    const round = SHOW_PLAN[run.roundIndex];
    if (!round) {
      showResults();
      return;
    }
    updateHud();
    showView('view-stage');
    const stage = $('#view-stage');
    stage.innerHTML = '';

    // the last two rounds: quietly fetch the end-credits film's files so it starts faster
    if (run.roundIndex >= SHOW_PLAN.length - 2) prefetchFilm();

    if (round.type === 'quiz') {
      runQuizRound(stage, round);
      return;
    }

    run.inGame = { idx: run.roundIndex, raw: 0 };
    saveRun();
    syncRun(); // shows "playing <game>" next to this player's name
    let lastSave = 0;
    const ctx3d = {
      sfx,
      playTone,
      registerCleanup,
      lang: state.lang,
      isSoundEnabled: () => state.soundEnabled,
      duration: gameSec(round),
      // the score so far, saved about once a second so a reload still counts it
      onScore: (raw) => {
        if (!run.inGame || run.inGame.idx !== run.roundIndex || raw === run.inGame.raw) return;
        run.inGame.raw = raw;
        const now = Date.now();
        if (now - lastSave > 1000) {
          lastSave = now;
          saveRun();
        }
      },
      finishRound: (raw, summary) => {
        run.inGame = null;
        completeRound(gamePts(round, raw), summary);
      },
      onExit: () => {
        // leaving mid-game keeps the points so far and moves on (no restarts)
        settleLeftGame();
        exitToLobby();
      }
    };
    waitFor3DPack(round.run, (g) => {
      try {
        g[round.run](stage, ctx3d);
      } catch (_) {
        document.body.classList.remove('is-playing-3d');
        stage.innerHTML = `
          <p class="stage-loading">${escapeHtml(t('error3d'))}</p>
          <div class="stage-actions"><button type="button" class="btn btn-primary" id="btn-retry-3d">${escapeHtml(t('continue'))}</button></div>`;
        $('#btn-retry-3d', stage).addEventListener('click', () => window.location.reload());
      }
    });
  }

  function recordRound(points, summary) {
    const run = state.run;
    const idx = run.roundIndex;
    run.breakdown.push({ idx, points, summary: summary || '' });
    run.totalScore += points;
    run.roundIndex = idx + 1;
    run.quiz = null;
    if (run.roundIndex >= SHOW_PLAN.length) {
      run.done = true;
      run.finishedAt = Date.now();
    }
    saveRun();
    syncRun();
  }

  function completeRound(points, summary) {
    runCleanups();
    document.body.classList.remove('is-playing-3d');
    const run = state.run;
    const round = SHOW_PLAN[run.roundIndex];
    recordRound(points, summary);

    if (run.done) {
      // straight to the results; the thank-you film is optional, from a button there
      // (owner: "the film is optional now. Only if people click on it from the high score screen")
      showResults();
      return;
    }

    const great = points >= roundMax(round) * 0.9;
    if (great) fireConfetti(50);
    $('#inter-badge').textContent = roundName(round);
    // "Nice job!" only for a decent round (not for +3), else a plain "Round complete!"
    const nice = points >= roundMax(round) * 0.4;
    $('#inter-title').textContent = round.outro ? L(round.outro) : great ? t('great') : nice ? t('nice') : t('roundDone');
    // "170 / 200 pts": guests see each round's maximum (owner, Dec 21: games are worth up
    // to 200, quiz questions 100 each)
    $('#inter-points').innerHTML = `${fmt(points)}<span class="inter-max"> / ${fmt(roundMax(round))} ${escapeHtml(t('ptsShort'))}</span>`;
    $('#inter-summary').textContent = summary || '';
    $('#inter-total').textContent = t('total', fmt(run.totalScore));
    renderRankLine($('#inter-rank'));
    renderInterBoard();

    const next = SHOW_PLAN[run.roundIndex];
    $('#inter-next-title').textContent = roundName(next);
    $('#inter-next-desc').textContent =
      next.type === 'quiz' ? t('nextQuizDesc', quizCount(next)) : t('nextGameDesc', gameSec(next));
    $('#btn-next-round').textContent = t('continue');
    updateHud();
    showView('view-intermission');
  }

  // --------------------------------------------------------------------------
  // QUIZ ROUND: QUESTION_SEC (15 s) per question. Correct = up to 100, by speed.
  // Progress is saved after every answer; leaving mid-question counts it as
  // timed out, so reloading can't be used to peek at answers.
  // --------------------------------------------------------------------------
  function runQuizRound(stage, round) {
    const run = state.run;
    const block = QUIZ_BLOCKS[round.blockKey];
    const questions = block.questions.map((item) => {
      // answers: correct one first in the bank, shuffled per player (stable on resume)
      const order = item.answers.en.map((_, i) => i); // 2 or 4 answers
      if (!item.fixed) {
        let h = (run.seed || 1) >>> 0;
        for (const ch of item.id) h = (Math.imul(h ^ ch.charCodeAt(0), 2654435761) >>> 0) + 1;
        for (let i = order.length - 1; i > 0; i--) {
          h = (Math.imul(h, 1103515245) + 12345) >>> 0;
          const j = h % (i + 1);
          [order[i], order[j]] = [order[j], order[i]];
        }
      }
      return {
        q: item.q,
        options: { en: order.map((k) => item.answers.en[k]), vi: order.map((k) => item.answers.vi[k]) },
        answer: order.indexOf(0),
        allCorrect: !!item.allCorrect,
        note: item.note
      };
    });

    if (!run.quiz || run.quiz.round !== run.roundIndex) {
      run.quiz = { round: run.roundIndex, qIdx: 0, points: 0, correct: 0, streak: 0, inQuestion: null };
    }
    const qs = run.quiz;
    if (qs.inQuestion !== null && qs.inQuestion !== undefined) {
      // Left during this question last time: it counts as unanswered (and full timeout ms).
      run.answered++;
      run.answerMsSum += Q_SEC * 1000;
      qs.qIdx = qs.inQuestion + 1;
      qs.inQuestion = null;
      qs.streak = 0;
      saveRun();
      syncRun();
    }

    let timerId = null;

    function finishQuiz() {
      completeRound(qs.points, t('quizSummary', qs.correct, questions.length));
    }

    function renderQuestion() {
      if (qs.qIdx >= questions.length) {
        finishQuiz();
        return;
      }
      clearInterval(timerId);
      const item = questions[qs.qIdx];
      const options = L(item.options);
      let locked = false;

      qs.inQuestion = qs.qIdx;
      saveRun();

      stage.innerHTML = `
        <div class="quiz-header">
          <span class="eyebrow-badge" style="margin:0;">${escapeHtml(L(block.eyebrow))}</span>
          <span>${escapeHtml(t('questionOf', qs.qIdx + 1, questions.length))}${
            qs.streak >= 2 ? ` · ${escapeHtml(t('streak', qs.streak))}` : ''
          }</span>
          <strong id="q-timer">${Q_SEC}s</strong>
        </div>
        <div class="timer-track"><div class="timer-fill" id="q-timer-fill"></div></div>
        <h2 class="quiz-question">${escapeHtml(L(item.q))}</h2>
        <div class="quiz-options${options.length === 2 ? ' quiz-options--duo' : ''}" id="q-options">
          ${options
            .map(
              (opt, idx) => `
            <button type="button" class="quiz-opt" data-idx="${idx}">
              <span class="quiz-opt-key">${String.fromCharCode(65 + idx)}</span>
              <span>${escapeHtml(opt)}</span>
            </button>`
            )
            .join('')}
        </div>
        <div class="quiz-feedback" id="q-feedback" hidden></div>
        <div class="stage-actions" id="q-next-wrap" hidden>
          <button type="button" class="btn btn-primary" id="q-next-btn">
            ${escapeHtml(qs.qIdx + 1 < questions.length ? t('nextQuestion') : t('finishQuiz'))}
          </button>
          <div class="auto-next-track"><div class="auto-next-fill" id="q-auto-fill"></div></div>
        </div>
      `;

      const startMs = performance.now();
      timerId = setInterval(() => {
        const elapsed = (performance.now() - startMs) / 1000;
        const left = Math.max(0, Q_SEC - elapsed);
        const fillEl = $('#q-timer-fill', stage);
        const txtEl = $('#q-timer', stage);
        if (fillEl) fillEl.style.width = `${(left / Q_SEC) * 100}%`;
        if (txtEl) txtEl.textContent = `${Math.ceil(left)}s`;
        if (left <= 0 && !locked) resolveAnswer(-1);
      }, 80);
      registerCleanup(() => clearInterval(timerId));

      function resolveAnswer(chosenIdx) {
        if (locked) return;
        locked = true;
        clearInterval(timerId);
        const elapsedMs = Math.min(Q_SEC * 1000, performance.now() - startMs);
        const grace = FAST ? 0.5 : GRACE_SEC;
        const late = Math.min(1, Math.max(0, (elapsedMs / 1000 - grace) / (Q_SEC - grace)));
        const speed = 1 - 0.5 * late;
        const isCorrect = chosenIdx !== -1 && (item.allCorrect || chosenIdx === item.answer);
        let earned = 0;

        run.answered++;
        if (chosenIdx !== -1) run.answerMsSum += elapsedMs;
        else run.answerMsSum += Q_SEC * 1000;

        if (isCorrect) {
          earned = Math.round(Q_MAX * speed);
          qs.points += earned;
          qs.correct++;
          qs.streak++;
          run.correct++;
          sfx.correct();
        } else {
          qs.streak = 0;
          sfx.wrong();
        }
        qs.qIdx++;
        qs.inQuestion = null;
        saveRun();
        syncRun(); // the projector and other phones see the new score and question right away
        // Show the running score in the HUD right away (round total is added at the end)
        $('#hud-score').textContent = fmt(run.totalScore + qs.points);

        $$('.quiz-opt', stage).forEach((btn, idx) => {
          btn.disabled = true;
          if (idx === item.answer || item.allCorrect) btn.classList.add('is-correct');
          else if (idx === chosenIdx) btn.classList.add('is-wrong');
          else btn.classList.add('is-dim');
        });

        const fb = $('#q-feedback', stage);
        fb.hidden = false;
        fb.innerHTML = `
          <strong>${escapeHtml(
            chosenIdx === -1 ? t('timesUp') : isCorrect ? t('correct', earned, (elapsedMs / 1000).toFixed(1)) : t('wrong')
          )}</strong>
          ${item.allCorrect ? `<p>${escapeHtml(item.note ? L(item.note) : t('allRight'))}</p>` : ''}
        `;

        $('#q-next-wrap', stage).hidden = false;
        const go = () => {
          clearTimeout(autoTimer);
          renderQuestion();
        };
        $('#q-next-btn', stage).addEventListener('click', go);
        const autoFill = $('#q-auto-fill', stage);
        requestAnimationFrame(() => {
          if (autoFill) {
            autoFill.style.transition = `width ${FACT_MS}ms linear`;
            autoFill.style.width = '100%';
          }
        });
        const autoTimer = setTimeout(go, FACT_MS);
        registerCleanup(() => clearTimeout(autoTimer));
      }

      $$('.quiz-opt', stage).forEach((btn) => {
        btn.addEventListener('click', () => resolveAnswer(Number(btn.dataset.idx)));
      });
    }

    renderQuestion();
  }

  // --------------------------------------------------------------------------
  // THANK-YOU FILM: the Our Story film plays inside the page after the last round
  // (and again from the results). It has its own Skip button; when it's skipped
  // or over it posts 'hg-done' and we carry on.
  // --------------------------------------------------------------------------
  // Warm the browser cache with the film page and its scripts (three.js is already
  // cached by this page), so the end credits don't wait on the network.
  let filmPrefetched = false;
  function prefetchFilm() {
    if (filmPrefetched || !window.fetch) return;
    filmPrefetched = true;
    const get = (url) => fetch(url, { credentials: 'same-origin' }).then((r) => (r.ok ? r.text() : ''));
    get('our-story.html')
      .then((html) => {
        const m = html.match(/src="(js\/our-story\.js[^"]*)"/);
        return m ? get(m[1]) : '';
      })
      .then((js) => {
        // its own imports, e.g. './our-story-script.js?v=1'
        (js.match(/from '\.\/[^']+'/g) || []).forEach((imp) => get('js/' + imp.slice(8, -1)).catch(() => {}));
      })
      .catch(() => {});
  }

  function playFilm(onDone) {
    runCleanups();
    document.body.classList.remove('is-playing-3d');
    const wrap = document.createElement('div');
    wrap.className = 'film-overlay';
    wrap.innerHTML = `<iframe src="our-story.html?thanks=1&amp;lang=${state.lang}" allow="autoplay; fullscreen" title="Minh &amp; Thy"></iframe>`;
    document.body.appendChild(wrap);
    document.body.classList.add('is-film');
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      window.removeEventListener('message', onMsg);
      wrap.remove();
      document.body.classList.remove('is-film');
      onDone();
    }
    function onMsg(e) {
      if (e.origin === window.location.origin && e.data && e.data.type === 'hg-done') close();
    }
    window.addEventListener('message', onMsg);
  }

  // --------------------------------------------------------------------------
  // MINI-GAMES AGAIN (from the results): replay any of the 5 games just for fun.
  // Nothing goes to the room or the run; each game has its own all-time board
  // (highscores/mini_<key>) shared by every room, plus a personal best on the phone.
  // --------------------------------------------------------------------------
  const MINI_GAMES = SHOW_PLAN.filter((r) => r.type === 'game');
  const miniBoard = (round) => `mini_${round.key}`;
  function miniBests() {
    try {
      return JSON.parse(localStorage.getItem('minhThyMiniBest') || '{}') || {};
    } catch (_) {
      return {};
    }
  }
  function openMiniGames() {
    runCleanups();
    state.mini = false;
    document.body.classList.remove('is-playing-3d');
    applyStaticText();
    $('#mini-badge').textContent = t('miniBadge');
    $('#mini-title').textContent = t('miniTitle');
    $('#mini-hint').textContent = t('miniHint');
    $('#btn-mini-back').textContent = t('myResults');
    const best = miniBests();
    const list = $('#mini-list');
    list.innerHTML = MINI_GAMES.map(
      (r) => `
      <button type="button" class="mini-row" data-key="${r.key}">
        <span class="mini-emoji">${r.emoji}</span>
        <span class="mini-text">
          <strong>${escapeHtml(L(r.name))}</strong>
          <small>${escapeHtml(best[r.key] != null ? t('miniBest', fmt(best[r.key])) : t('miniNone'))}<span class="mini-top" data-top="${r.key}"></span></small>
        </span>
        <span class="mini-go">▶</span>
      </button>`
    ).join('');
    $$('.mini-row', list).forEach((b) =>
      b.addEventListener('click', () => launchMini(MINI_GAMES.find((r) => r.key === b.dataset.key)))
    );
    showView('view-mini');
    if (Sync) {
      MINI_GAMES.forEach(async (r) => {
        try {
          const rows = await Sync.getHighScores(miniBoard(r));
          const el = $(`[data-top="${r.key}"]`, list);
          if (el && rows && rows.length) el.textContent = ` · ${t('miniTop', fmt(rows[0].score))}`;
        } catch (_) {}
      });
    }
  }
  function launchMini(round) {
    runCleanups();
    state.mini = true;
    showView('view-stage');
    const stage = $('#view-stage');
    stage.innerHTML = '';
    const ctx3d = {
      sfx,
      playTone,
      registerCleanup,
      lang: state.lang,
      isSoundEnabled: () => state.soundEnabled,
      duration: gameSec(round),
      finishRound: (raw) => {
        runCleanups();
        document.body.classList.remove('is-playing-3d');
        state.mini = false;
        showMiniScore(round, Math.max(0, Math.round(Number(raw) || 0)));
      },
      onExit: openMiniGames
    };
    waitFor3DPack(round.run, (g) => {
      try {
        g[round.run](stage, ctx3d);
      } catch (_) {
        document.body.classList.remove('is-playing-3d');
        openMiniGames();
      }
    });
  }
  async function showMiniScore(round, raw, redraw) {
    state.miniLast = { round, raw };
    applyStaticText();
    const best = miniBests();
    const isBest = !redraw && (best[round.key] == null || raw > best[round.key]);
    if (isBest) {
      best[round.key] = raw;
      try {
        localStorage.setItem('minhThyMiniBest', JSON.stringify(best));
      } catch (_) {}
    }
    $('#mini-score-badge').textContent = `${round.emoji} ${L(round.name)}`;
    $('#mini-score-title').textContent = raw > 0 && (isBest || (redraw && raw >= (best[round.key] || 0))) ? t('miniNewBest') : t('miniNice');
    $('#mini-score-points').textContent = `${fmt(raw)} ${t('ptsShort')}`;
    $('#mini-score-best').textContent = t('miniBest', fmt(best[round.key] || raw));
    $('#mini-lb-title').textContent = t('miniBoard');
    $('#mini-lb-hint').textContent = t('miniBoardHint');
    $('#btn-mini-again').textContent = t('miniPlay');
    $('#btn-mini-list').textContent = t('miniList');
    showView('view-mini-score');
    if (isBest && raw > 0) fireConfetti(40);
    const name = state.run ? state.run.name : 'Wedding Guest';
    let rows = [];
    if (Sync) {
      try {
        rows = redraw ? await Sync.getHighScores(miniBoard(round)) : await Sync.submitHighScore(miniBoard(round), name, raw);
      } catch (_) {
        rows = [];
      }
    }
    let marked = false;
    renderBoardRows(
      (rows || []).slice(0, 10).map((r, i) => {
        const me = !marked && r.name === name && r.score === raw;
        if (me) marked = true;
        return { rank: i + 1, name: r.name, score: r.score, isMe: me };
      }),
      $('#mini-lb')
    );
  }

  // --------------------------------------------------------------------------
  // RESULTS
  // --------------------------------------------------------------------------
  let highscoreRows = null;

  async function showResults() {
    runCleanups();
    document.body.classList.remove('is-playing-3d');
    const run = state.run;
    applyStaticText();
    showView('view-podium');
    if (!run.celebrated) {
      fireConfetti(90);
      sfx.pop();
      run.celebrated = true;
      saveRun();
    }

    $('#podium-badge').textContent = t('doneBadge');
    $('#podium-score').textContent = `${fmt(run.totalScore)} ${t('ptsShort')}`;
    $('#podium-max').textContent = t('outOf', fmt(MAX_SCORE));
    const title = (t('bestRank').find(([min]) => run.totalScore >= min) || [0, ''])[1];
    $('#podium-rank').textContent = `${run.name} — ${title}`;
    const avg = run.answered ? (run.answerMsSum / run.answered / 1000).toFixed(1) : '–';
    $('#podium-stats').innerHTML = `
      <span>🎯 ${escapeHtml(t('accuracy', run.correct, TOTAL_QUESTIONS))}</span>
      <span>⚡ ${escapeHtml(t('speed', avg))}</span>`;

    $('#podium-breakdown').innerHTML = run.breakdown
      .map(
        (b) => `
        <div class="breakdown-row">
          <span>${escapeHtml(roundName(SHOW_PLAN[b.idx]))}</span>
          <strong>${fmt(b.points)}<span class="breakdown-max"> / ${fmt(roundMax(SHOW_PLAN[b.idx]))}</span></strong>
        </div>`
      )
      .join('');

    const isLive = run.mode === 'live';
    const canReplay = !isLive || isPractice(run.room);
    $('#btn-credits').textContent = t('credits');
    $('#btn-mini').textContent = t('miniAgain');
    const againBtn = $('#btn-play-again');
    againBtn.hidden = !canReplay;
    againBtn.textContent = isLive ? t('practiceAgain') : t('playAgain');
    const note = $('#podium-note');
    note.hidden = canReplay;
    note.textContent = t('oneRun');

    if (isLive) {
      subscribeToRoom(run.room);
      renderResultsBoard();
    } else {
      $('#podium-lb-title').textContent = Sync && Sync.isFirebaseConfigured() ? t('globalBoard') : t('localBoard');
      $('#podium-lb-hint').textContent = t('globalHint');
      if (!run.highscoreSaved && Sync) {
        try {
          highscoreRows = await Sync.submitHighScore('wedding_game_v2', run.name, run.totalScore);
          run.highscoreSaved = true;
          saveRun();
        } catch (_) {
          highscoreRows = [];
        }
      } else if (!highscoreRows && Sync) {
        try {
          highscoreRows = await Sync.getHighScores('wedding_game_v2');
        } catch (_) {
          highscoreRows = [];
        }
      }
      renderBoardRows(
        (highscoreRows || []).map((r) => ({ name: r.name, score: r.score, isMe: false })),
        $('#leaderboard-list')
      );
    }
  }

  function renderBoardRows(rows, el) {
    if (!rows.length) {
      el.innerHTML = `<li class="lb-empty">${escapeHtml(t('emptyBoard'))}</li>`;
      return;
    }
    el.innerHTML = rows
      .map(
        (r) => `
        <li class="${r.isMe ? 'is-me' : ''}">
          <span>${r.rank ? `<b class="lb-pos">${r.rank}.</b> ` : ''}${escapeHtml(r.name)}${r.isMe ? escapeHtml(t('you')) : ''}${r.where ? `<small class="lb-where">${escapeHtml(r.where)}</small>` : ''}</span>
          <strong>${fmt(r.score)}</strong>
        </li>`
      )
      .join('');
  }

  function renderResultsBoard() {
    const run = state.run;
    if (!run || run.mode !== 'live') return;
    const room = state.lastRoom;
    const ended = room && room.status === 'podium';
    $('#podium-lb-title').textContent = ended ? t('winnersBoard') : t('liveBoard', run.room);
    $('#podium-lb-hint').textContent = ended ? t('winnersHint') : t('liveHint');
    if (!room) return;
    if (ended && Array.isArray(room.winners) && room.winners.length) {
      const frozen = room.winners.map((p, i) => ({
        rank: i + 1,
        name: p.name,
        score: p.totalScore || 0,
        isMe: p.id === run.playerId
      }));
      if (!frozen.some((r) => r.isMe)) {
        const all = Sync.getRankedPlayers(room);
        const meIdx = all.findIndex((p) => p.id === run.playerId);
        if (meIdx >= 0) {
          frozen.push({
            rank: meIdx + 1,
            name: all[meIdx].name,
            score: all[meIdx].totalScore || 0,
            isMe: true
          });
        }
      }
      renderBoardRows(frozen, $('#leaderboard-list'));
      return;
    }
    const ranked = Sync.getRankedPlayers(room);
    renderBoardRows(liveRows(ranked, 10), $('#leaderboard-list'));
  }

  // top `limit` players (+ me if I'm further down), each with where they are in the show
  function liveRows(ranked, limit) {
    const run = state.run;
    const row = (p, i) => ({
      rank: i + 1,
      name: p.name,
      score: p.totalScore,
      isMe: p.id === run.playerId,
      where: posLabel(p.pos || (p.status === 'done' ? { k: 'done' } : null))
    });
    const rows = ranked.slice(0, limit).map(row);
    const meIdx = ranked.findIndex((p) => p.id === run.playerId);
    if (meIdx >= limit) rows.push(row(ranked[meIdx], meIdx));
    return rows;
  }

  // after a mini-game: how everyone is doing, live, before Continue
  function renderInterBoard() {
    const box = $('#inter-lb-box');
    const run = state.run;
    const just = run && SHOW_PLAN[run.roundIndex - 1];
    const show = !!(run && run.mode === 'live' && just && just.type === 'game' && state.lastRoom && Sync);
    box.hidden = !show;
    if (!show) return;
    $('#inter-lb-title').textContent = t('boardNow');
    $('#inter-lb-hint').textContent = t('boardNowHint');
    renderBoardRows(liveRows(Sync.getRankedPlayers(state.lastRoom), 5), $('#inter-lb'));
  }

  // --------------------------------------------------------------------------
  // CONTROLS
  // --------------------------------------------------------------------------
  function setLang(lang) {
    state.lang = lang === 'vi' ? 'vi' : 'en';
    try {
      localStorage.setItem('minhThyLang', state.lang);
    } catch (_) {}
    if (state.view === 'view-podium' && state.run) showResults();
    else if (state.view === 'view-mini' && state.run) openMiniGames();
    else if (state.view === 'view-mini-score' && state.miniLast) showMiniScore(state.miniLast.round, state.miniLast.raw, true);
    else renderLobby();
  }

  $$('.lang-btn').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  $('#toggle-sound').addEventListener('change', (e) => {
    state.soundEnabled = e.target.checked;
    try {
      localStorage.setItem('minhThyGameSound', state.soundEnabled ? 'on' : 'off');
    } catch (_) {}
  });

  $('#lobby-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!$('#btn-resume').hidden && $('#btn-start').hidden) resumeGame();
    else startGame();
  });
  $('#btn-start').addEventListener('click', (e) => {
    e.preventDefault();
    startGame();
  });
  $('#btn-resume').addEventListener('click', (e) => {
    e.preventDefault();
    resumeGame();
  });

  $('#btn-next-round').addEventListener('click', () => launchRound());
  $('#btn-credits').addEventListener('click', () => playFilm(showResults));
  $('#btn-mini').addEventListener('click', openMiniGames);
  $('#btn-mini-back').addEventListener('click', showResults);
  $('#btn-mini-list').addEventListener('click', openMiniGames);
  $('#btn-mini-again').addEventListener('click', () => state.miniLast && launchMini(state.miniLast.round));
  $('#hud-exit').addEventListener('click', exitToLobby);

  $('#btn-play-again').addEventListener('click', () => {
    const name = state.run ? state.run.name : '';
    clearRun();
    highscoreRows = null;
    renderLobby();
    if (name) $('#player-name').value = name;
  });

  // Initial screen
  try {
    const savedName = localStorage.getItem('minhThyPlayerName');
    if (savedName) $('#player-name').value = savedName;
  } catch (_) {}
  state.run = loadRun();
  if (state.run && state.run.mode === 'live') {
    subscribeToRoom(state.run.room);
    if (state.run.unsynced) syncRun();
  }
  if (state.run && state.run.done) {
    showResults();
  } else {
    renderLobby();
  }
})();
