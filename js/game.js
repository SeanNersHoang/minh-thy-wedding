/**
 * Minh & Thy — Wedding Game (game.html)
 *
 * One ~5-minute run: 4 short quiz chapters (3 questions each) paired with 4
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
  // QUIZ BANK (English + Vietnamese). `pick` in SHOW_PLAN chooses which
  // questions are used, so the unused ones stay here and are easy to swap back.
  // --------------------------------------------------------------------------
  const QUIZ_BLOCKS = {
    ch1_vietnam: {
      title: { en: 'Flights, Adventures & Arriving in Vietnam', vi: 'Chuyến bay, phiêu lưu & đến Việt Nam' },
      eyebrow: { en: 'Quiz 1 · How They Met & Travels', vi: 'Câu đố 1 · Gặp gỡ & những chuyến đi' },
      questions: [
        {
          q: {
            en: 'Who first introduced Minh and Thy (even though they didn’t keep in touch right away)?',
            vi: 'Ai là người đầu tiên giới thiệu Minh và Thy với nhau (dù lúc đó hai bạn chưa giữ liên lạc ngay)?'
          },
          options: {
            en: ['Their friend Tài', 'Their dance teacher', 'A roommate in Seattle', 'A barista in Saigon'],
            vi: ['Bạn Tài', 'Thầy dạy nhảy', 'Bạn cùng phòng ở Seattle', 'Một barista ở Sài Gòn']
          },
          answer: 0,
          fact: {
            en: 'Mutual friend Tài introduced them! Six months later, fate brought them back together.',
            vi: 'Chính bạn Tài đã giới thiệu hai người! Sáu tháng sau, duyên số lại đưa họ gặp nhau.'
          }
        },
        {
          q: {
            en: 'Where did Minh and Thy randomly cross paths 6 months later over Thanksgiving and actually hit it off?',
            vi: 'Sáu tháng sau, dịp Lễ Tạ ơn, Minh và Thy tình cờ gặp lại và "bắt sóng" nhau ở đâu?'
          },
          options: {
            en: ['San Francisco', 'Washington, D.C.', 'Ho Chi Minh City', 'New York City'],
            vi: ['San Francisco', 'Washington, D.C.', 'TP. Hồ Chí Minh', 'New York']
          },
          answer: 1,
          fact: {
            en: 'Minh was in D.C. for a dance event & Thy was visiting friends—and Minh bought a plane ticket the very next weekend!',
            vi: 'Minh đến D.C. dự sự kiện nhảy, Thy đi thăm bạn bè — và ngay cuối tuần sau, Minh đã mua vé máy bay!'
          }
        },
        {
          q: {
            en: 'For 1.5 years during COVID, Minh and Thy dated long-distance (a 2-hour flight) between which two places?',
            vi: 'Suốt 1,5 năm mùa COVID, Minh và Thy yêu xa (cách nhau 2 tiếng bay) giữa hai nơi nào?'
          },
          options: {
            en: ['Seattle & Sunnyvale (Bay Area)', 'Los Angeles & Boston', 'Saigon & Hanoi', 'Chicago & Austin'],
            vi: ['Seattle & Sunnyvale (vùng Vịnh)', 'Los Angeles & Boston', 'Sài Gòn & Hà Nội', 'Chicago & Austin']
          },
          answer: 0,
          fact: {
            en: 'Remote work during COVID actually helped them fly back and forth between Seattle and the Bay Area!',
            vi: 'Làm việc từ xa thời COVID giúp hai bạn bay qua bay lại giữa Seattle và vùng Vịnh!'
          }
        },
        {
          q: {
            en: 'Minh and Thy love backpacking, hiking, and skiing—where did they take a full 1-month adventure trip together?',
            vi: 'Minh và Thy mê đi phượt, leo núi và trượt tuyết — hai bạn từng có chuyến phiêu lưu trọn 1 tháng ở đâu?'
          },
          options: {
            en: ['Banff', 'Lake Tahoe', 'Swiss Alps', 'Yosemite'],
            vi: ['Banff', 'Lake Tahoe', 'Dãy Alps (Thụy Sĩ)', 'Yosemite']
          },
          answer: 1,
          fact: {
            en: 'A full month in Lake Tahoe! Speaking of travel—step behind the SGN immigration desk next!',
            vi: 'Trọn một tháng ở Lake Tahoe! Nói đến du lịch — tiếp theo, mời bạn vào quầy nhập cảnh SGN!'
          }
        }
      ]
    },
    ch2_saigon: {
      title: { en: 'Building a Home & Surviving Saigon', vi: 'Xây tổ ấm & sống sót ở Sài Gòn' },
      eyebrow: { en: 'Quiz 2 · Home, Hobbies & Saigon', vi: 'Câu đố 2 · Tổ ấm, sở thích & Sài Gòn' },
      questions: [
        {
          q: {
            en: 'Minh and Thy renovated an old house with their own hands! What are their two favorite hands-on hobbies?',
            vi: 'Minh và Thy tự tay sửa lại một căn nhà cũ! Hai sở thích "tự làm" yêu thích của hai bạn là gì?'
          },
          options: {
            en: ['Woodworking (Minh) & Gardening (Thy)', 'Pottery & Surfing', 'Baking & Painting', 'Fishing & Knitting'],
            vi: ['Làm mộc (Minh) & làm vườn (Thy)', 'Làm gốm & lướt sóng', 'Làm bánh & vẽ tranh', 'Câu cá & đan len']
          },
          answer: 0,
          fact: {
            en: 'Minh learned electrical & carpentry online for their house, and Thy brings the garden to life!',
            vi: 'Minh tự học điện và mộc trên mạng để sửa nhà, còn Thy thổi hồn vào khu vườn!'
          }
        },
        {
          q: {
            en: 'Instead of cake cutting tonight at GEM Center (Castor Hall, Floor 5), what special ritual are Minh & Thy doing?',
            vi: 'Thay vì cắt bánh tối nay tại GEM Center (Sảnh Castor, Lầu 5), Minh & Thy sẽ làm nghi thức đặc biệt nào?'
          },
          options: {
            en: [
              'Releasing lanterns indoors',
              'Assembling a reclaimed-wood box & sealing letters for 5 years',
              'Pouring a 10-tier boba tower',
              'Painting a mural live on stage'
            ],
            vi: [
              'Thả đèn lồng trong sảnh',
              'Lắp một chiếc hộp gỗ tái chế & niêm phong thư trong 5 năm',
              'Rót tháp trà sữa 10 tầng',
              'Vẽ tranh tường ngay trên sân khấu'
            ]
          },
          answer: 1,
          fact: {
            en: 'Minh handcrafted the wooden box from wood saved during their house renovation—to be opened on their 5th anniversary!',
            vi: 'Minh tự tay đóng chiếc hộp từ gỗ giữ lại khi sửa nhà — sẽ được mở vào kỷ niệm 5 năm ngày cưới!'
          }
        },
        {
          q: {
            en: 'When did Minh suddenly realize Thy was the missing piece that completed his life?',
            vi: 'Khi nào Minh chợt nhận ra Thy chính là mảnh ghép còn thiếu của đời mình?'
          },
          options: {
            en: ['On their first hello', 'At the airport gate', 'On New Year’s Eve with friends', 'While painting a ceiling'],
            vi: ['Ngay lần đầu chào nhau', 'Ở cửa ra máy bay', 'Đêm giao thừa năm mới cùng bạn bè', 'Khi đang sơn trần nhà']
          },
          answer: 2,
          fact: {
            en: 'New Year’s Eve! And for Thy, love grew gently in everyday moments of feeling 100% herself with Minh.',
            vi: 'Đêm giao thừa! Còn với Thy, tình yêu lớn dần qua những khoảnh khắc thường ngày được là chính mình bên Minh.'
          }
        },
        {
          q: {
            en: 'What is the golden rule for crossing a busy District 1 street in Saigon to reach GEM Center?',
            vi: 'Quy tắc vàng khi băng qua một con đường đông đúc ở Quận 1 để đến GEM Center là gì?'
          },
          options: {
            en: ['Sprint as fast as you can', 'Freeze in the middle', 'Walk steadily & predictably', 'Close your eyes'],
            vi: ['Chạy thật nhanh', 'Đứng yên giữa đường', 'Bước đều & dễ đoán', 'Nhắm mắt lại']
          },
          answer: 2,
          fact: {
            en: 'Steady confidence! Put it to the test in Cross the Vietnam Street next!',
            vi: 'Cứ bình tĩnh và tự tin! Thử ngay trong trò Băng Qua Đường Sài Gòn tiếp theo!'
          }
        }
      ]
    },
    ch3_snacks: {
      title: { en: 'The Sweetest Inside Jokes', vi: 'Những chuyện riêng ngọt ngào' },
      eyebrow: { en: 'Quiz 3 · Love Notes & Snacks', vi: 'Câu đố 3 · Thơ tình & đồ ăn vặt' },
      questions: [
        {
          q: {
            en: 'Every Valentine’s Day, Minh brings Thy flowers and lots of chocolate. What happens to the chocolate?',
            vi: 'Mỗi dịp Valentine, Minh tặng Thy hoa và thật nhiều sô-cô-la. Số sô-cô-la đó đi đâu?'
          },
          options: {
            en: ['Thy finishes it in one night', 'Minh eats it all himself!', 'They freeze it for Christmas', 'They regift it to Tài'],
            vi: ['Thy ăn hết trong một đêm', 'Minh tự ăn hết!', 'Cất tủ đông đến Giáng sinh', 'Đem tặng lại cho Tài']
          },
          answer: 1,
          fact: {
            en: 'Thy keeps the flowers and Minh happily handles the chocolate because our bride isn’t big on sweets!',
            vi: 'Thy giữ hoa, còn Minh vui vẻ "xử lý" sô-cô-la vì cô dâu không mê đồ ngọt!'
          }
        },
        {
          q: {
            en: 'Minh writes handmade love poems for Thy. What does Thy lovingly tease them as?',
            vi: 'Minh hay tự làm thơ tình tặng Thy. Thy trìu mến trêu chúng là gì?'
          },
          options: {
            en: ['Thơ "con cóc" (toad poems)', 'Shakespeare Remix', 'Minh’s Haiku Club', 'Secret Rap Lyrics'],
            vi: ['Thơ "con cóc"', 'Shakespeare phiên bản mới', 'Câu lạc bộ Haiku của Minh', 'Lời rap bí mật']
          },
          answer: 0,
          fact: {
            en: 'Thơ "con cóc"—maybe a little clumsy, but 100% sincere and from the heart!',
            vi: 'Thơ "con cóc" — có thể hơi vụng về, nhưng chân thành 100% từ trái tim!'
          }
        },
        {
          q: {
            en: 'Even though Thy skips most sweets, what chewy snack does she ACTUALLY love?',
            vi: 'Dù không mê đồ ngọt, Thy THẬT SỰ thích món ăn vặt dẻo dai nào?'
          },
          options: {
            en: ['Gummy Bears', 'Black licorice', 'Fruitcake', 'Mint candies'],
            vi: ['Kẹo dẻo gấu', 'Kẹo cam thảo đen', 'Bánh trái cây', 'Kẹo bạc hà']
          },
          answer: 0,
          fact: {
            en: 'Gummy Bears! Grab every Gummy Bear you see in the next mini-game!',
            vi: 'Kẹo dẻo gấu! Hãy hứng thật nhiều kẹo dẻo gấu trong trò chơi tiếp theo nhé!'
          }
        },
        {
          q: {
            en: 'Heads up for the next game! What crunchy sweet snack does Thy strictly AVOID?',
            vi: 'Chú ý trò chơi tiếp theo! Thy tuyệt đối TRÁNH món ngọt giòn nào?'
          },
          options: {
            en: ['Boba tea', 'Soft mochi', 'Crunchy sweet things (like Oreos & Cookies!)', 'Savory bánh mì'],
            vi: ['Trà sữa', 'Mochi mềm', 'Đồ ngọt giòn (như Oreo & bánh quy!)', 'Bánh mì mặn']
          },
          answer: 2,
          fact: {
            en: 'REMEMBER THIS! In Catch Thy’s Snacks next, DODGE Oreos, cookies & waffle cones or lose points!',
            vi: 'NHỚ KỸ NHÉ! Trong trò Hứng Đồ Ăn Vặt Của Thy, hãy NÉ Oreo, bánh quy và ốc quế kẻo bị trừ điểm!'
          }
        }
      ]
    },
    ch4_dance: {
      title: { en: 'Hit the Dance Floor', vi: 'Ra sàn nhảy thôi' },
      eyebrow: { en: 'Quiz 4 · Swing Jazz & Finale', vi: 'Câu đố 4 · Swing jazz & màn kết' },
      questions: [
        {
          q: {
            en: 'How did Minh and Thy’s romance really spark during that Thanksgiving trip in Washington, D.C.?',
            vi: 'Tình yêu của Minh và Thy thật sự "bén lửa" thế nào trong chuyến đi Lễ Tạ ơn ở Washington, D.C.?'
          },
          options: {
            en: [
              'They got stuck in an elevator',
              'Thy tagged along to watch a show at Minh’s dance event',
              'They raced in a marathon',
              'They bid on the same chair'
            ],
            vi: [
              'Bị kẹt trong thang máy',
              'Thy đi cùng Minh xem biểu diễn ở sự kiện nhảy',
              'Cùng chạy marathon',
              'Cùng đấu giá một chiếc ghế'
            ]
          },
          answer: 1,
          fact: {
            en: 'Ever adventurous, Thy joined Minh at his dance event after dinner—and the rest is history!',
            vi: 'Vốn ưa phiêu lưu, Thy đi cùng Minh đến sự kiện nhảy sau bữa tối — và phần còn lại đã là lịch sử!'
          }
        },
        {
          q: {
            en: 'What is the title of Minh & Thy’s First Dance song tonight?',
            vi: 'Bài hát cho điệu nhảy đầu tiên của Minh & Thy tối nay tên là gì?'
          },
          options: {
            en: ['Fly Me to the Moon', 'Mill House Stomp', 'All of Me', 'La Vie en Rose'],
            vi: ['Fly Me to the Moon', 'Mill House Stomp', 'All of Me', 'La Vie en Rose']
          },
          answer: 1,
          fact: {
            en: 'Mill House Stomp by Jonathan Stout and his Campus Five—with live saxophone by Khôi earlier tonight!',
            vi: 'Mill House Stomp của Jonathan Stout and his Campus Five — cùng tiếng saxophone trực tiếp của Khôi đầu buổi tối nay!'
          }
        },
        {
          q: {
            en: 'During tonight’s Swing "Steal Jam," how do you jump in to dance with the bride or groom?',
            vi: 'Trong màn "Steal Jam" swing tối nay, làm sao để nhảy cùng cô dâu hoặc chú rể?'
          },
          options: {
            en: ['Shout "Snowball!"', 'Tap someone’s shoulder to "steal" their partner', 'Wait in a ticket line', 'Throw confetti first'],
            vi: ['Hô to "Snowball!"', 'Vỗ vai ai đó để "cướp" bạn nhảy của họ', 'Xếp hàng lấy vé', 'Tung hoa giấy trước']
          },
          answer: 1,
          fact: {
            en: 'Tap a shoulder to steal a partner—followed by a Snowball dance until the whole floor is full!',
            vi: 'Vỗ vai để cướp bạn nhảy — tiếp theo là màn Snowball cho đến khi cả sàn kín người!'
          }
        },
        {
          q: {
            en: 'What makes tonight’s December 25 celebration in Ho Chi Minh City extra unforgettable?',
            vi: 'Điều gì khiến buổi tiệc 25/12 tối nay tại TP. Hồ Chí Minh càng khó quên?'
          },
          options: {
            en: [
              'It’s snowing in District 1',
              'They combined 2 weddings into 1 Christmas celebration!',
              'Everyone has to wear ski boots',
              'It starts at 4:00 AM'
            ],
            vi: [
              'Tuyết rơi ở Quận 1',
              'Hai bạn gộp 2 đám cưới thành 1 buổi tiệc Giáng sinh!',
              'Ai cũng phải mang giày trượt tuyết',
              'Tiệc bắt đầu lúc 4 giờ sáng'
            ]
          },
          answer: 1,
          fact: {
            en: 'Merry Christmas & congratulations Minh & Thy! Time for the Dance-Floor finale!',
            vi: 'Giáng sinh an lành & chúc mừng Minh & Thy! Đến màn kết trên sàn nhảy rồi!'
          }
        }
      ]
    }
  };

  // --------------------------------------------------------------------------
  // THE ~5-MINUTE SHOW: 12 questions + 4 x 20s mini-games.
  // Mini-game raw points are scaled so a strong run (`par`) is worth ~1000,
  // which keeps games and quizzes (max 400 per question) roughly balanced.
  // --------------------------------------------------------------------------
  const QUESTION_SEC = 10;
  const FACT_AUTO_ADVANCE_MS = 4500;
  const GAME_SEC = 20;

  const SHOW_PLAN = [
    { type: 'quiz', blockKey: 'ch1_vietnam', pick: [0, 1, 3] },
    { type: 'immigration3d', run: 'runImmigration3D', par: 2400, name: { en: 'SGN Immigration Stamp Rush', vi: 'Đóng Dấu Nhập Cảnh SGN' } },
    { type: 'quiz', blockKey: 'ch2_saigon', pick: [1, 2, 3] },
    { type: 'cross3d', run: 'runCrossStreet3D', par: 1200, name: { en: 'Cross the Vietnam Street', vi: 'Băng Qua Đường Sài Gòn' } },
    { type: 'quiz', blockKey: 'ch3_snacks', pick: [1, 2, 3] },
    { type: 'snacks3d', run: 'runSnacks3D', par: 1400, name: { en: "Catch Thy's Snacks", vi: 'Hứng Đồ Ăn Vặt Của Thy' } },
    { type: 'quiz', blockKey: 'ch4_dance', pick: [0, 1, 3] },
    { type: 'rhythm3d', run: 'runRhythm3D', par: 3600, name: { en: 'Dance-Floor Rhythm Finale', vi: 'Sàn Nhảy Theo Nhịp' } }
  ];
  const TOTAL_QUESTIONS = SHOW_PLAN.filter((r) => r.type === 'quiz').reduce((n, r) => n + r.pick.length, 0);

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
      subtitle: `${TOTAL_QUESTIONS} quick questions about Minh & Thy and 4 mini-games — about 5 minutes. Your score is accuracy + speed, so answer right and answer fast!`,
      liveBadge: (code) => `Live room ${code} · your score shows on the big screen`,
      practiceBadge: (code) => `Practice room ${code} · replay as often as you like`,
      nameLabel: 'Your name (shown on the big screen)',
      namePlaceholder: 'e.g., Alex — Table 4',
      roomLabel: 'Room code (optional — shown on the big screen)',
      roomPlaceholder: 'e.g. THYM',
      start: 'Start Game →',
      resume: (r, n) => `Continue my game (round ${r} of ${n}) →`,
      seeResults: 'See my results →',
      sound: 'Sound effects',
      errName: 'Please enter your name so we can put you on the leaderboard.',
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
      total: (pts) => `Total: ${pts} pts`,
      rank: (r, n) => `You’re #${r} of ${n} right now`,
      upNext: 'Up next',
      continue: 'Continue →',
      seeFinal: 'See my final score →',
      exit: 'Exit',
      nextGameDesc: (sec) => `${sec}-second mini-game`,
      nextQuizDesc: (n) => `${n} questions · ${QUESTION_SEC}s each`,
      doneBadge: 'Game complete!',
      accuracy: (c, n) => `${c}/${n} questions right`,
      speed: (s) => `${s}s average answer`,
      bestRank: [
        [5200, 'Wedding Game Legend 🏆'],
        [3800, 'Honorary Saigon Local 🌟'],
        [2400, 'Certified Wedding Pro 🎉'],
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
      subtitle: `${TOTAL_QUESTIONS} câu hỏi nhanh về Minh & Thy và 4 trò chơi nhỏ — khoảng 5 phút. Điểm tính theo độ chính xác + tốc độ, nên hãy trả lời đúng và thật nhanh!`,
      liveBadge: (code) => `Phòng ${code} · điểm của bạn hiện trên màn hình lớn`,
      practiceBadge: (code) => `Phòng tập ${code} · chơi lại bao nhiêu lần cũng được`,
      nameLabel: 'Tên của bạn (hiện trên màn hình lớn)',
      namePlaceholder: 'Ví dụ: Lan — Bàn 4',
      roomLabel: 'Mã phòng (không bắt buộc — có trên màn hình lớn)',
      roomPlaceholder: 'Ví dụ: THYM',
      start: 'Bắt đầu chơi →',
      resume: (r, n) => `Chơi tiếp (vòng ${r}/${n}) →`,
      seeResults: 'Xem kết quả của mình →',
      sound: 'Hiệu ứng âm thanh',
      errName: 'Vui lòng nhập tên để tụi mình đưa bạn lên bảng xếp hạng.',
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
      total: (pts) => `Tổng: ${pts} điểm`,
      rank: (r, n) => `Bạn đang hạng ${r}/${n}`,
      upNext: 'Tiếp theo',
      continue: 'Tiếp tục →',
      seeFinal: 'Xem điểm cuối cùng →',
      exit: 'Thoát',
      nextGameDesc: (sec) => `Trò chơi nhỏ ${sec} giây`,
      nextQuizDesc: (n) => `${n} câu hỏi · mỗi câu ${QUESTION_SEC} giây`,
      doneBadge: 'Hoàn thành!',
      accuracy: (c, n) => `Đúng ${c}/${n} câu`,
      speed: (s) => `Trả lời trung bình ${s} giây`,
      bestRank: [
        [5200, 'Huyền thoại trò chơi đám cưới 🏆'],
        [3800, 'Dân Sài Gòn danh dự 🌟'],
        [2400, 'Khách mời chuyên nghiệp 🎉'],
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

  function isPractice(code) {
    return /^TEST/.test(code || '');
  }

  // ?fast=1 shortens timers for quick test runs (practice rooms / solo only).
  const FAST = params.get('fast') === '1' && (!state.roomCode || isPractice(state.roomCode));
  const Q_SEC = FAST ? 4 : QUESTION_SEC;
  const G_SEC = FAST ? 4 : GAME_SEC;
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
    return `minhThyGameRun_v2_${code || 'solo'}`;
  }

  function loadRun() {
    const mode = state.roomCode ? 'live' : 'solo';
    const store = runStore(mode);
    if (!store) return null;
    try {
      const run = JSON.parse(store.getItem(runKey(state.roomCode)) || 'null');
      return run && run.v === 2 ? run : null;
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
  function playerSnapshot(run) {
    const rounds = {};
    run.breakdown.forEach((b) => {
      rounds[String(b.idx)] = b.points;
    });
    const last = run.breakdown[run.breakdown.length - 1];
    return {
      name: run.name,
      rounds,
      totalScore: run.totalScore,
      lastDelta: last ? last.points : 0,
      progress: run.breakdown.length,
      roundCount: SHOW_PLAN.length,
      status: run.done ? 'done' : 'playing',
      correct: run.correct,
      answered: run.answered,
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
    if (state.view === 'view-intermission') renderRankLine($('#inter-rank'));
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
    ['view-lobby', 'view-stage', 'view-intermission', 'view-podium'].forEach((v) => {
      $('#' + v).hidden = v !== id;
    });
    $('#topbar-hud').hidden = id === 'view-lobby' || id === 'view-podium';
    $('#topbar-lang').hidden = !(id === 'view-lobby' || id === 'view-podium');
    window.scrollTo(0, 0);
  }

  function updateHud() {
    const run = state.run;
    if (!run) return;
    $('#hud-round').textContent = t('roundOf', Math.min(run.roundIndex + 1, SHOW_PLAN.length), SHOW_PLAN.length);
    $('#hud-score').textContent = fmt(run.totalScore);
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
    $('#room-code-label').textContent = t('roomLabel');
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
      v: 2,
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
        if (room.status === 'podium' && !isPractice(code)) {
          // Game is over: switch this page to play-for-fun (solo) mode.
          state.roomCode = '';
          const url = new URL(window.location.href);
          url.searchParams.delete('room');
          window.history.replaceState(null, '', url.toString());
          renderLobby();
          $('#room-code-field').hidden = true;
          showError(t('errEnded'));
          return;
        }
        if (!state.roomCode) {
          state.roomCode = code;
          const url = new URL(window.location.href);
          url.searchParams.set('room', code);
          window.history.replaceState(null, '', url.toString());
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
  function waitFor3DPack(callback) {
    if (window.Wedding3DGames) {
      callback(window.Wedding3DGames);
      return;
    }
    const stage = $('#view-stage');
    stage.innerHTML = `<p class="stage-loading">${escapeHtml(t('loading3d'))}</p>`;
    let tries = 0;
    const poll = setInterval(() => {
      tries++;
      if (window.Wedding3DGames) {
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

  function launchRound() {
    runCleanups();
    const run = state.run;
    const round = SHOW_PLAN[run.roundIndex];
    if (!round) {
      showResults();
      return;
    }
    updateHud();
    showView('view-stage');
    const stage = $('#view-stage');
    stage.innerHTML = '';

    if (round.type === 'quiz') {
      runQuizRound(stage, round);
      return;
    }

    const ctx3d = {
      sfx,
      playTone,
      registerCleanup,
      lang: state.lang,
      duration: G_SEC,
      finishRound: (raw, summary) => {
        const pts = Math.max(0, Math.round(((Number(raw) || 0) * 1000) / round.par));
        completeRound(pts, summary);
      },
      onExit: exitToLobby
    };
    waitFor3DPack((g) => g[round.run](stage, ctx3d));
  }

  function completeRound(points, summary) {
    runCleanups();
    document.body.classList.remove('is-playing-3d');
    const run = state.run;
    const idx = run.roundIndex;
    const round = SHOW_PLAN[idx];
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

    if (run.done) {
      showResults();
      return;
    }

    if (points >= 900) fireConfetti(50);
    $('#inter-badge').textContent = roundName(round);
    $('#inter-title').textContent = points >= 900 ? t('great') : points > 0 ? t('nice') : t('roundDone');
    $('#inter-points').textContent = `+${fmt(points)} ${t('ptsShort')}`;
    $('#inter-summary').textContent = summary || '';
    $('#inter-total').textContent = t('total', fmt(run.totalScore));
    renderRankLine($('#inter-rank'));

    const next = SHOW_PLAN[run.roundIndex];
    $('#inter-next-title').textContent = roundName(next);
    $('#inter-next-desc').textContent =
      next.type === 'quiz' ? t('nextQuizDesc', next.pick.length) : t('nextGameDesc', G_SEC);
    $('#btn-next-round').textContent = t('continue');
    updateHud();
    showView('view-intermission');
  }

  // --------------------------------------------------------------------------
  // QUIZ ROUND: 10s per question. Correct = 200 (accuracy) + up to 200 (speed).
  // Progress is saved after every answer; leaving mid-question counts it as
  // timed out, so reloading can't be used to peek at answers.
  // --------------------------------------------------------------------------
  function runQuizRound(stage, round) {
    const run = state.run;
    const block = QUIZ_BLOCKS[round.blockKey];
    const questions = round.pick.map((i) => block.questions[i]);

    if (!run.quiz || run.quiz.round !== run.roundIndex) {
      run.quiz = { round: run.roundIndex, qIdx: 0, points: 0, correct: 0, streak: 0, inQuestion: null };
    }
    const qs = run.quiz;
    if (qs.inQuestion !== null && qs.inQuestion !== undefined) {
      // Left during this question last time: it counts as unanswered.
      run.answered++;
      qs.qIdx = qs.inQuestion + 1;
      qs.inQuestion = null;
      qs.streak = 0;
      saveRun();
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
        <div class="quiz-options" id="q-options">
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
        const remaining = Math.max(0, Q_SEC - elapsedMs / 1000);
        const isCorrect = chosenIdx === item.answer;
        let earned = 0;

        run.answered++;
        if (chosenIdx !== -1) run.answerMsSum += elapsedMs;
        else run.answerMsSum += Q_SEC * 1000;

        if (isCorrect) {
          earned = 200 + Math.round((remaining / Q_SEC) * 200);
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
        // Show the running score in the HUD right away (round total is added at the end)
        $('#hud-score').textContent = fmt(run.totalScore + qs.points);

        $$('.quiz-opt', stage).forEach((btn, idx) => {
          btn.disabled = true;
          if (idx === item.answer) btn.classList.add('is-correct');
          else if (idx === chosenIdx) btn.classList.add('is-wrong');
          else btn.classList.add('is-dim');
        });

        const fb = $('#q-feedback', stage);
        fb.hidden = false;
        fb.innerHTML = `
          <strong>${escapeHtml(
            chosenIdx === -1 ? t('timesUp') : isCorrect ? t('correct', earned, (elapsedMs / 1000).toFixed(1)) : t('wrong')
          )}</strong>
          <p>${escapeHtml(L(item.fact))}</p>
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
          <strong>+${fmt(b.points)}</strong>
        </div>`
      )
      .join('');

    const isLive = run.mode === 'live';
    const canReplay = !isLive || isPractice(run.room);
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
          highscoreRows = await Sync.submitHighScore('wedding_game', run.name, run.totalScore);
          run.highscoreSaved = true;
          saveRun();
        } catch (_) {
          highscoreRows = [];
        }
      } else if (!highscoreRows && Sync) {
        try {
          highscoreRows = await Sync.getHighScores('wedding_game');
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
          <span>${r.rank ? `<b class="lb-pos">${r.rank}.</b> ` : ''}${escapeHtml(r.name)}${r.isMe ? escapeHtml(t('you')) : ''}</span>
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
    const ranked = Sync.getRankedPlayers(room);
    const rows = ranked.slice(0, 10).map((p, i) => ({
      rank: i + 1,
      name: p.name,
      score: p.totalScore,
      isMe: p.id === run.playerId
    }));
    const meIdx = ranked.findIndex((p) => p.id === run.playerId);
    if (meIdx >= 10) {
      rows.push({ rank: meIdx + 1, name: ranked[meIdx].name, score: ranked[meIdx].totalScore, isMe: true });
    }
    renderBoardRows(rows, $('#leaderboard-list'));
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
