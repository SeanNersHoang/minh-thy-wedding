window.GAMEDAY_DATA = {
  eventDateISO: '2026-12-25',
  // Public Firebase Web client config for wedding-games-3f9e9.
  // All private cost data lives exclusively in Realtime Database (/private/gameday_costs),
  // locked server-side by RTDB security rules to Minh & Thy's verified Google accounts (email-only sign-in, zero Drive access).
  firebaseConfig: {
    apiKey: 'AIzaSyAqaGid3lNDwegdtsQSydW74En8_qXF0ZA',
    authDomain: 'wedding-games-3f9e9.firebaseapp.com',
    databaseURL: 'https://wedding-games-3f9e9-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'wedding-games-3f9e9',
    storageBucket: 'wedding-games-3f9e9.firebasestorage.app',
    messagingSenderId: '593523365854',
    appId: '1:593523365854:web:3329b784c4a344f5f8ef4f',
    costPath: '/private/gameday_costs',
    // SHA-256 hashes of Minh & Thy's Google accounts (defense-in-depth on top of RTDB server-side rules)
    allowedEmailHashes: [
      'd49bf9991bc5437e2dc4562ce87a6569b3b63caaa4e01f528c6c746dea07e4d6',
      '967de4c04747fbd2f19c415a0b26266f8899f8e06e9f444385b46e56d840bfcd'
    ]
  },
  contract: {
    code: 'PE/261225/001',
    sentDate: '23/12/2026',
    hall: 'Castor 4 (4 Lines) · Floor 5 (~27 × 28m)',
    venueName: 'GEM Center',
    venueAddress: '8 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh',
    venueMaps: 'https://maps.google.com/?cid=8149787302180688878',
    guaranteedTotal: 315,
    standbyGuests: 15,
    tableCount: 33,
    breakdown: { std: 305, allergy: 3, veg: 2, kids: 5 }
  },
  ui: {
    en: {
      eyebrow: 'DEC 25, 2026 · GEM CENTER · CASTOR 4 (FLOOR 5)',
      title: 'Game Day Command Center',
      searchPlaceholder: 'Fast search: Rosetta, D4, BIDV, mâm quả, trầu cau, Penny, saxo...',
      tabs: [
        { id: 'timeline', icon: '⚡', short: 'Timeline', label: 'Run of Show' },
        { id: 'music', icon: '🎵', short: 'Music', label: 'Music & Cues' },
        { id: 'floor', icon: '🗺️', short: 'Tables', label: 'Floor Plan (33)' },
        { id: 'menus', icon: '🍽️', short: 'Menus', label: 'Menus & Drinks' },
        { id: 'budget', icon: '🔒', short: 'Bill', label: 'Final Bill' },
        { id: 'ops', icon: '📞', short: 'Ops', label: 'Contacts & Ops' }
      ],
      phases: [
        { id: 'all', label: 'Full Day' },
        { id: 'morning', label: 'Morning Tea (5:30–1:30)' },
        { id: 'tea-script', label: '📜 Tea Script (2 Houses)' },
        { id: 'tribute', label: '💌 Tribute Speech' },
        { id: 'prep', label: 'GEM Prep (2:00–5:45)' },
        { id: 'ceremony', label: 'Ceremony (5:45–7:30)' },
        { id: 'reception', label: 'Dinner & Dance (7:30–10:00+)' }
      ],
      nowKickerLive: 'HAPPENING NOW',
      nowKickerNext: 'UP NEXT',
      nowKickerBefore: 'WEDDING DAY COUNTDOWN · DEC 25',
      nowKickerAfter: 'WRAP-UP · SETTLEMENT TIME',
      drinkIdle: '2.5h Drink Package (starts on family request)',
      drinkStart: 'Start 2.5h Timer',
      drinkRunning: '2.5h Drink Package Left',
      drinkExpired: '2.5h Package Ended — À La Carte',
      drinkReset: 'Reset',
      doneLabel: 'Done',
      markDoneLabel: 'Mark done',
      openSpotify: 'Open in Spotify ↗',
      searchHits: 'instant matches across all game-day docs',
      noHits: 'No matches found. Try "D4", "Rosetta", "mâm quả", "trầu cau", "Penny", or "saxo".',
      jumpToTab: 'Open in tab →',
      copiedToast: 'Copied to clipboard'
    },
    vi: {
      eyebrow: '25/12/2026 · GEM CENTER · SẢNH CASTOR 4 (LẦU 5)',
      title: 'Bảng Điều Hành Ngày Cưới',
      searchPlaceholder: 'Tìm nhanh: Rosetta, bàn D4, BIDV, mâm quả, trầu cau, Penny, saxo...',
      tabs: [
        { id: 'timeline', icon: '⚡', short: 'Lịch', label: 'Lịch Trình' },
        { id: 'music', icon: '🎵', short: 'Nhạc', label: 'Âm Nhạc & Cue' },
        { id: 'floor', icon: '🗺️', short: 'Sơ Đồ', label: 'Sơ Đồ 33 Bàn' },
        { id: 'menus', icon: '🍽️', short: 'Thực Đơn', label: 'Thực Đơn & Nước' },
        { id: 'budget', icon: '🔒', short: 'Thanh Toán', label: 'Quyết Toán' },
        { id: 'ops', icon: '📞', short: 'Liên Hệ', label: 'Liên Hệ & Ops' }
      ],
      phases: [
        { id: 'all', label: 'Cả Ngày' },
        { id: 'morning', label: 'Lễ Gia Tiên (5:30–13:30)' },
        { id: 'tea-script', label: '📜 Kịch Bản 2 Nhà' },
        { id: 'tribute', label: '💌 Bài Tri Ân Bố Mẹ' },
        { id: 'prep', label: 'Chuẩn Bị GEM (2:00–17:45)' },
        { id: 'ceremony', label: 'Đón Khách & Lễ (17:45–19:30)' },
        { id: 'reception', label: 'Tiệc Tối & Nhảy (19:30–22:00+)' }
      ],
      nowKickerLive: 'ĐANG DIỄN RA',
      nowKickerNext: 'TIẾP THEO',
      nowKickerBefore: 'ĐẾM NGƯỢC NGÀY CƯỚI · 25/12',
      nowKickerAfter: 'KẾT THÚC TIỆC · THANH TOÁN TẠI GEM',
      drinkIdle: 'Gói nước 2,5h (chỉ bắt đầu khi gia đình báo)',
      drinkStart: 'Bấm giờ 2,5h',
      drinkRunning: 'Gói nước 2,5h còn lại',
      drinkExpired: 'Hết gói 2,5h — Tính theo chai/lon',
      drinkReset: 'Đặt lại',
      doneLabel: 'Xong',
      markDoneLabel: 'Đánh dấu xong',
      openSpotify: 'Mở Spotify ↗',
      searchHits: 'kết quả tìm nhanh trên toàn bộ tài liệu',
      noHits: 'Không tìm thấy. Thử "D4", "Rosetta", "mâm quả", "trầu cau", "Penny", hoặc "saxo".',
      jumpToTab: 'Mở mục này →',
      copiedToast: 'Đã sao chép'
    }
  },
  timeline: [
    // GEM OPS EARLY MILESTONES (in prep filter, early morning)
    {
      id: 'tl-loadin',
      phase: 'prep',
      startMin: 120,
      endMin: 180,
      time: '02:00 AM',
      title: { en: 'Orange Blossom Load-In at GEM', vi: 'Orange Blossom vào hàng setup tại GEM' },
      bullets: {
        en: ['Agency enters Castor 4 (Floor 5) after 02:00 AM under GEM Security supervision.', 'GEM already delivered white-hiflex stage, dance floor & runway on Dec 24.'],
        vi: ['Agency vào hàng setup sảnh Castor 4 sau 02:00 sáng (Security GEM theo dõi).', 'GEM đã bàn giao bục sân khấu, sàn nhảy, lối đi bọc hiflex trắng ngày 24/12.']
      },
      owners: ['OB Team', 'GEM Security']
    },
    // MORNING TEA CEREMONY
    {
      id: 'tl-tea-makeup',
      phase: 'morning',
      startMin: 330,
      endMin: 465,
      time: '5:30 – 7:45 AM',
      critical: true,
      title: { en: '★ Early Makeup (Bride, Both Moms & Mợ) + Crew Arrives (7:00)', vi: '★ Makeup Sáng (Cô Dâu, Hai Mẹ & Mợ) + Team Quay Chụp Tới (7:00)' },
      bullets: {
        en: [
          '5:30 – 7:30 AM (Bride’s Home — 29 Dương Văn An): Bride makeup & dressed (contact: Bride).',
          '5:30 – 7:45 AM (Bride’s Home): Bride’s mom & Mợ makeup & dressed.',
          '6:00 AM (Groom’s Home — Apt 3710, Landmark 3): Groom’s mom starts makeup (contact: Groom’s mom).',
          '7:00 AM (Both Homes): Photo & video crew arrives (contact: OB team).'
        ],
        vi: [
          '5:30 – 7:30 (Nhà gái — 29 Dương Văn An): Cô dâu makeup và thay đồ xong (Liên hệ cô dâu).',
          '5:30 – 7:45 (Nhà gái): Mẹ cô dâu và mợ makeup và thay đồ xong.',
          '6:00 (Nhà trai — Căn 3710, Landmark 3): Mẹ chú rể bắt đầu makeup (Liên hệ mẹ CR).',
          '7:00 (Cả hai nhà): Team quay chụp có mặt (Liên hệ OB team).'
        ]
      },
      owners: ['Bride', 'Both Moms', 'Photo/Video', 'OB Team']
    },
    {
      id: 'tl-tea-gather',
      phase: 'morning',
      startMin: 450,
      endMin: 510,
      time: '7:30 – 8:30 AM',
      critical: true,
      title: { en: '★ Both Homes Dressed, Wedding Party & Family Photos', vi: '★ Chuẩn Bị, Thay Đồ & Chụp Hình Hai Nhà' },
      bullets: {
        en: [
          '7:30 – 8:30 AM (Groom’s Home): Groom & family dressed + photos; groomsmen (bưng quả nam) & Groom’s relatives arrive for photos.',
          '7:30 AM (Bride’s Home): Bridesmaids (bưng quả nữ) arrive & take photos with Bride; walk through ceremony steps.',
          '8:00 AM (Bride’s Home): Bride’s relatives arrive & take photos.',
          '09:00 AM (GEM): Orange Blossom borrows 33 nametag stands from GEM to stick table labels.'
        ],
        vi: [
          '7:30 – 8:30 (Nhà trai): Chú rể và gia đình chuẩn bị thay đồ xong > chụp hình; bưng quả nam + họ hàng nhà trai có mặt chụp hình.',
          '7:30 (Nhà gái): Bưng quả nữ có mặt > chụp hình với cô dâu & ôn nhanh các bước nghi lễ.',
          '8:00 (Nhà gái): Họ hàng nhà gái có mặt > chụp hình.',
          '09:00 (tại GEM): Agency mượn 33 cây nametag của GEM để dán tên bàn.'
        ]
      },
      owners: ['G&B', 'Wedding Party', 'Both Families', 'OB Team']
    },
    {
      id: 'tl-tea-depart',
      phase: 'morning',
      startMin: 510,
      endMin: 560,
      time: '8:30 – 9:01 AM',
      critical: true,
      title: { en: '★ Lobby Photos (8:30), Cars Arrive (8:45) & Depart (9:01 AM!)', vi: '★ Chụp Lobby (8:30), Xe Tới (8:45) & Xuất Phát Đúng 9:01!' },
      bullets: {
        en: [
          '8:30 AM: Head down to Landmark 3 lobby for a few quick photos before leaving.',
          '8:45 AM: Wedding car (xe hoa) & 16-seater van (xe 16c) arrive (contact: OB team).',
          '9:01 AM sharp (Lunar 17/12 Bính Ngọ — script buffer 9:05): Groom’s convoy departs Landmark 3 for 29 Dương Văn An.',
          'Procession order at gate: Grandparents → Parents → Groom → Tray bearers (7 mâm quả) → Family. Check: Groom’s mom holds wedding rings; chief rep & groomsman carry wine tray.'
        ],
        vi: [
          '8:30: Di chuyển xuống sảnh lobby Landmark 3 chụp thêm vài tấm trước khi đi.',
          '8:45: Xe hoa và xe 16 chỗ có mặt (Liên hệ OB team).',
          '9:01 đúng giờ (17/12 năm Bính Ngọ — kịch bản 9h05): Nhà trai xuất phát sang 29 Dương Văn An.',
          'Thứ tự vào cổng: Ông Bà → Cha mẹ → Chú rể → Đội bưng quả (07 mâm quả) → Gia đình. Kiểm tra: Mẹ chú rể giữ nhẫn cưới; Chủ hôn & phù rể cầm khay rượu.'
        ]
      },
      owners: ['Groom', 'Groomsmen', 'Groom Family', 'OB Team']
    },
    {
      id: 'tl-tea-thy',
      phase: 'morning',
      startMin: 560,
      endMin: 645,
      time: '9:20 – 10:45 AM',
      title: { en: 'Lễ Hỏi & Lễ Vu Quy at Thy’s Home (Latest Out: 10:45 AM)', vi: 'Lễ Hỏi & Lễ Vu Quy tại Nhà Gái (Trễ Nhất 10:45 Xuất Phát)' },
      bullets: {
        en: [
          '~9:20 AM: Groom’s family arrives → Gate wine tray greeting → Bride’s rep (Cậu Tuấn) accepts → exchange 07 mâm quả + tiền nạp tài.',
          'Key couple cues: Groom gives bouquet → exchange rings (Groom’s mom holds rings!) → Groom’s mom gifts jewelry → serve tea (Groom serves Bride’s side, Bride serves Groom’s side).',
          'Altar ritual: Bride picks 3 betel leaves (3 lá trầu), Groom picks 3 areca nuts (3 trái cau) + bring the pair of candles (cặp đèn) upstairs!',
          'Wrap-up (latest 10:45 AM depart!): OB team handles lại quả (leave Dragon & Phoenix trays intact) → dowry & family gifts → red envelopes (lì xì trả duyên) → Khôi carries mâm đáp lễ.'
        ],
        vi: [
          'Khoảng 9:20: Nhà trai đến nơi → Chủ hôn & phù rể mang khay rượu xin dâu → Nhà gái (Cậu Tuấn) chấp thuận → trao 07 mâm quả + tiền nạp tài.',
          'Mốc quan trọng của CDCR: Chú rể trao hoa → trao nhẫn cưới (mẹ chú rể giữ!) → mẹ chú rể trao nữ trang → mời trà (chú rể mời nhà gái, cô dâu mời nhà trai).',
          'Dâng trầu cau: Cô dâu lấy 3 lá trầu, chú rể bẻ 3 trái cau + mang luôn cặp đèn lên tầng thờ!',
          'Kết lễ (trễ nhất 10:45 xuất phát về nhà trai!): OB team lại quả (mâm rồng phụng để nguyên lại) → quà hồi môn & chúc phúc → lì xì trả duyên → Khôi mang mâm đáp lễ.'
        ]
      },
      scriptJump: 'bride',
      owners: ['Both Families', 'G&B', 'Cậu Tuấn', 'OB Team', 'Khôi']
    },
    {
      id: 'tl-tea-minh',
      phase: 'morning',
      startMin: 645,
      endMin: 690,
      time: '10:45 – 11:30 AM',
      critical: true,
      title: { en: '★ Lễ Tân Hôn at Minh’s Home (Script: 10:30–11:00)', vi: '★ Lễ Tân Hôn tại Nhà Trai (Kịch bản: 10h30–11h)' },
      bullets: {
        en: [
          'Convoy rule: Groom’s family leaves first (Groom STAYS behind! Bring wine tray back to place on family table).',
          '10 minutes later: Couple’s car leads the Bride’s convoy to Landmark 3 (Apt 3710).',
          'Ritual order: Welcome & tea → Bride’s family presents return tray (mâm trà rượu, trái cây & bánh) → Ancestral altar upstairs → Couple serves tea (parents → both families → guests) → Family blessings/gifts → Invite everyone to Floor 66 lunch.'
        ],
        vi: [
          'Di chuyển: Đoàn nhà trai về trước (Chú rể ở lại! Nhớ mang khay rượu về để bàn họ làm lễ tiếp).',
          'Sau 10 phút: Xe dâu rể dẫn đoàn nhà gái sang Landmark 3 (Căn 3710).',
          'Trình tự lễ: Đón nhà gái & tiếp trà → Nhà gái trình mâm đưa dâu (trà rượu, trái cây, bánh) → Thắp hương bàn thờ Gia tiên → CDCR mời trà (Ba mẹ 2 nhà → 2 họ → khách) → Người thân chúc phúc trao quà → Phát biểu kết thúc & mời tiệc trưa tầng 66.'
        ]
      },
      scriptJump: 'groom',
      owners: ['Both Families', 'G&B', 'Wedding Party']
    },
    {
      id: 'tl-tea-lunch',
      phase: 'morning',
      startMin: 690,
      endMin: 810,
      time: '11:30 AM – 1:30 PM',
      title: { en: 'Lunch at Landmark Tower (Floor 66)', vi: 'Ăn Trưa tại Tòa Landmark (Tầng 66)' },
      bullets: {
        en: [
          'Walk over to Landmark Tower Floor 66 for family & close friends lunch.',
          'Outfit return: collect traditional outfits after lunch (or guests bring them to the evening reception).',
          '1:00 PM (GEM): Family holding room ready at GEM Center.'
        ],
        vi: [
          'Đi bộ sang tòa Landmark tầng 66 dùng bữa trưa cùng gia đình & bạn thân.',
          'Thu hồi trang phục: nhận lại đồ truyền thống sau bữa trưa (hoặc khách mang đến tiệc tối).',
          '13:00 (tại GEM): Phòng hậu cần cho Gia đình đã sẵn sàng.'
        ]
      },
      owners: ['Both Families', 'G&B', 'GEM']
    },
    // PREP AT GEM
    {
      id: 'tl-prep-makeup',
      phase: 'prep',
      startMin: 810,
      endMin: 930,
      time: '1:30 – 3:30 PM',
      title: { en: 'Bride & Groom Prep + Photo/Video Crew Arrives', vi: 'Makeup, Thay Đồ & Team Quay Chụp Tới' },
      bullets: {
        en: [
          '1:30 – 3:30 PM: Bride makeup & outfit change at GEM → rooftop for a few portraits.',
          '2:00 – 3:00 PM: Groom hair/makeup at home & get dressed ready to go (thay đồ sẵn).',
          '2:30 PM: Photo & video team arrives.'
        ],
        vi: [
          '13:30 – 15:30: Cô dâu makeup, thay đồ tại GEM → lên sân thượng chụp vài tấm.',
          '14:00 – 15:00: Chú rể làm tóc tại nhà & thay đồ sẵn.',
          '14:30: Team quay chụp tới.'
        ]
      },
      owners: ['G&B', 'Photo/Video']
    },
    {
      id: 'tl-prep-vows',
      phase: 'prep',
      startMin: 900,
      endMin: 1035,
      time: '3:00 – 5:15 PM',
      critical: true,
      title: { en: 'Groom at GEM (3:00), Both Moms Makeup (3:30–5:15) & First Look / Vows', vi: 'Chú Rể tới GEM (15:00), Hai Mẹ Makeup (15:30–17:15) & First Look / Vows' },
      bullets: {
        en: [
          '3:00 PM: Groom arrives at GEM Center → solo portraits first.',
          '3:30 – 5:15 PM: Both mothers makeup & dressed (Hai mẹ make up và thay đồ xong).',
          '4:30 – 5:15 PM: First Look + Private Vows on stage (GEM cleared center-stage setup for 30 min starting 4:30 PM).'
        ],
        vi: [
          '15:00: Chú rể có mặt tại GEM → chụp hình một mình trước.',
          '15:30 – 17:15: Hai mẹ makeup và thay đồ xong.',
          '16:30 – 17:15: First Look + Private Vows trên sân khấu (GEM hỗ trợ 30 phút không setup khu trung tâm từ 16:30).'
        ]
      },
      owners: ['G&B', 'Both Moms', 'Photo/Video', 'GEM', 'OB Team']
    },
    {
      id: 'tl-prep-rehearsal',
      phase: 'prep',
      startMin: 1035,
      endMin: 1050,
      time: '5:15 – 5:30 PM',
      title: { en: 'Couple Rehearsal', vi: 'Chạy Chương Trình Cô Dâu Chú Rể' },
      bullets: {
        en: ['Quick walk-through of aisle entrance, wooden box ritual, and stage marks.'],
        vi: ['Chạy thử nhanh lối đi, nghi thức đóng hộp gỗ và vị trí đứng trên sân khấu.']
      },
      owners: ['G&B', 'OB Team', 'MC']
    },
    {
      id: 'tl-prep-snack',
      phase: 'prep',
      startMin: 1050,
      endMin: 1065,
      time: '5:30 – 5:45 PM',
      title: { en: 'Family Light Meal (6 pax), Couple Backdrop Photos & Soundcheck', vi: 'Ăn Nhẹ Gia Đình (6 khách), Chụp Backdrop & Soundcheck' },
      bullets: {
        en: [
          '5:30 PM: GEM serves complimentary light pre-event meal for Bride, Groom & Parents (6 pax) — grab a quick bite if time permits!',
          '5:30 PM: GEM Security begins welcoming early guests; couple shoots at main backdrop.',
          '5:45 PM: Khôi (saxophonist) soundcheck (GEM provides 1 XLR/canon jack).'
        ],
        vi: [
          '17:30: GEM phục vụ bữa ăn nhẹ trước tiệc cho CDCR & Gia đình (6 khách) — tranh thủ ăn nếu kịp!',
          '17:30: Security GEM bắt đầu đón khách; chụp hình couple tại backdrop.',
          '17:45: Khôi soundcheck saxophone (GEM cấp 1 jack canon).'
        ]
      },
      owners: ['G&B', 'GEM', 'Khôi Saxo', 'Tech']
    },
    // CEREMONY
    {
      id: 'tl-welcome',
      phase: 'ceremony',
      startMin: 1065,
      endMin: 1125,
      time: '5:45 – 6:45 PM',
      title: { en: 'Doors Open, Welcome Photos & Slideshow', vi: 'Đón Khách, Chụp Hình Gia Đình & Chiếu Slideshow' },
      bullets: {
        en: [
          '5:45 – 6:00 PM: Both families arrive at GEM Center → family photos with Bride & Groom.',
          'Guest arrival photos at backdrop + photobooth.',
          'Screens loop: Pre-wedding slideshow + Friends/Family slideshow + Quỳnh’s dance clip.',
          'Reminder: Tell GEM captain when you want the 2.5h drink package clock to start!'
        ],
        vi: [
          '17:45 – 18:00: Gia đình hai bên có mặt ở GEM Center → chụp hình với cô dâu chú rể.',
          'Đón khách và chụp hình tại backdrop + photobooth.',
          'Màn hình chiếu xen kẽ: Slide Pre-wedding + slide bạn bè, gia đình + clip nhảy chị Quỳnh.',
          'Lưu ý: Báo quản lý GEM khi muốn bắt đầu tính giờ gói nước 2,5h!'
        ]
      },
      music: {
        label: 'Welcome Guest Playlist (Spotify)',
        url: 'https://open.spotify.com/playlist/34wFwx9QmR5PbEc6rMya25?si=47ad5da128314323'
      },
      owners: ['G&B', 'OB Team', 'Tech']
    },
    {
      id: 'tl-seating',
      phase: 'ceremony',
      startMin: 1130,
      endMin: 1140,
      time: '6:50 – 7:00 PM',
      title: { en: 'Guest Seating Announcements (×2)', vi: 'MC Mời Khách Ổn Định Chỗ Ngồi (2 lần)' },
      bullets: {
        en: ['MC announces seating twice; screens show pre-wedding / guest photos.'],
        vi: ['MC thông báo khách ổn định chỗ ngồi 02 lần; chiếu slideshow hình pre-wedding / CDCR với khách.']
      },
      owners: ['MC', 'OB Team', 'Tech']
    },
    {
      id: 'tl-mc-open',
      phase: 'ceremony',
      startMin: 1140,
      endMin: 1145,
      time: '7:00 – 7:05 PM',
      title: { en: 'MC Entrance & Welcome Story', vi: 'MC Xuất Hiện & Giới Thiệu Câu Chuyện Tình Yêu' },
      bullets: {
        en: ['MC enters, welcomes guests, and introduces the ceremony & Minh & Thy’s love story.'],
        vi: ['MC xuất hiện chào khách, giới thiệu lý do buổi lễ và câu chuyện tình yêu của CDCR.']
      },
      music: { label: 'MC Entrance: Here Comes the Sun' },
      owners: ['MC', 'OB Team', 'Tech']
    },
    {
      id: 'tl-entrance',
      phase: 'ceremony',
      startMin: 1145,
      endMin: 1150,
      time: '7:05 – 7:10 PM',
      critical: true,
      title: { en: '★ Groom & Bride Grand Entrance (Live Saxo)', vi: '★ Chú Rể & Cô Dâu Tiến Vào Lễ Đường (Saxophone)' },
      bullets: {
        en: [
          'First 59 seconds: Groom enters solo from the end of the aisle.',
          'At Chorus: Hall doors open → Bride enters from outside with both parents.',
          'After handover: Bride’s parents return to the back of the hall to re-enter with Groom’s parents at 7:15 PM.'
        ],
        vi: [
          '59 giây đầu: Chú rể xuất hiện một mình từ cuối lối đi.',
          'Đoạn điệp khúc: Mở cửa → Cô dâu xuất hiện từ bên ngoài cùng bố mẹ.',
          'Sau khi trao tay: Bố mẹ cô dâu quay về cuối sảnh để xuất hiện cùng bố mẹ chú rể lúc 19:15.'
        ]
      },
      music: { label: 'Live Saxo: Lễ Đường (Kai Đinh) · Backup: Spotify' },
      owners: ['G&B', 'Khôi Saxo', 'MC', 'OB Team']
    },
    {
      id: 'tl-ritual',
      phase: 'ceremony',
      startMin: 1150,
      endMin: 1155,
      time: '7:10 – 7:15 PM',
      critical: true,
      title: { en: 'Ceremony Ritual: Wooden Box + Handwritten Letters', vi: 'Nghi Thức: Đóng Hộp Gỗ + Thư Tay' },
      bullets: {
        en: [
          'GROOM BRINGS TO GEM: Remember to bring the wooden box + handwritten letters up to GEM!',
          'Minh & Thy seal the wooden box & letters (managed by Orange Blossom, cold-smoke effect; no cake cutting or champagne tower).',
          'Audio cue alert: Skip Bewitched intro to 0:17s!'
        ],
        vi: [
          'CHÚ RỂ MANG LÊN GEM: Nhớ mang theo hộp gỗ + thư tay lên GEM!',
          'CDCR thực hiện nghi thức đóng hộp gỗ + thư tay (OB phụ trách, có khói lạnh; không cắt bánh hay rót rượu).',
          'Lưu ý nhạc: Tua bỏ đoạn intro bài Bewitched tới 0:17s!'
        ]
      },
      music: { label: 'Bewitched — Laufey (SKIP INTRO TO 0:17s!) · Backup: L-O-V-E' },
      owners: ['G&B', 'OB Team', 'Tech']
    },
    {
      id: 'tl-parents',
      phase: 'ceremony',
      startMin: 1155,
      endMin: 1165,
      time: '7:15 – 7:25 PM',
      title: { en: 'Both Parents Enter & Both Fathers Speak', vi: 'Bố Mẹ Hai Bên Xuất Hiện & Hai Bố Phát Biểu' },
      bullets: {
        en: [
          'Both sets of parents walk in simultaneously (Groom’s parents + Bride’s parents).',
          'Family speeches: Groom’s father (Ông Hoàng Minh Châu) → Bride’s father (Ông Đỗ Văn Thịnh).',
          'MC translates — check with both dads beforehand on how they want translation done.'
        ],
        vi: [
          'Bố mẹ chú rể & bố mẹ cô dâu xuất hiện cùng lúc.',
          'Đại diện hai gia đình phát biểu: Bố chú rể (Ông Hoàng Minh Châu) → Bố cô dâu (Ông Đỗ Văn Thịnh).',
          'MC dịch — check lại trước với hai bố xem muốn dịch như thế nào.'
        ]
      },
      music: { label: 'Parents Entrance: Rondeau · Speech & Wine: To the Same Heights' },
      owners: ['Both Families', 'MC', 'OB Team', 'Tech']
    },
    {
      id: 'tl-toast',
      phase: 'ceremony',
      startMin: 1165,
      endMin: 1170,
      time: '7:25 – 7:30 PM',
      title: { en: 'Wine Offering to Parents & Opening Toast', vi: 'Dâng Rượu Mời Bố Mẹ & Nâng Ly Khai Tiệc' },
      bullets: {
        en: [
          'G&B offer wine to both sets of parents (GEM prepares 06 toast glasses).',
          'Families + all guests raise glasses for opening toast.',
          'Exit order: Parents exit stage first → G&B exit after → quick photos.'
        ],
        vi: [
          'CDCR dâng rượu mời bố mẹ hai bên (GEM chuẩn bị sẵn 06 ly rượu).',
          'Gia đình cùng toàn thể khách mời nâng ly khai tiệc.',
          'Thứ tự rời sân khấu: Bố mẹ xuống trước → CDCR xuống sau → chụp hình.'
        ]
      },
      music: { label: 'Toast & Exit: Signed Sealed Delivered · Backup: I Just Might' },
      owners: ['G&B', 'Both Families', 'GEM', 'MC']
    },
    // RECEPTION
    {
      id: 'tl-change1',
      phase: 'reception',
      startMin: 1170,
      endMin: 1185,
      time: '7:30 – 7:45 PM',
      title: { en: 'Bride (Dress 2) & Both Moms Change + Saxophone Set Starts', vi: 'Cô Dâu Thay Váy 2, Hai Mẹ Thay Váy & Khôi Chơi Saxophone' },
      bullets: {
        en: [
          'Bride changes into table-greeting dress (~15 min) + Dress 2 portraits.',
          'Both mothers change dresses.',
          'Khôi plays his 4-song saxophone set (All of Me · L.O.V.E · Stand by Me · Một Đời) while slideshow runs during dinner.'
        ],
        vi: [
          'Cô dâu thay váy chào bàn (~15 phút) + chụp hình váy 2.',
          'Hai mẹ thay váy.',
          'Khôi chơi saxophone 4 bài (All of Me · L.O.V.E · Stand by Me · Một Đời) cùng slideshow chiếu trong tiệc.'
        ]
      },
      music: { label: 'Live Saxo (4 songs): All of Me · L.O.V.E · Stand by Me · Một Đời' },
      owners: ['G&B', 'Both Moms', 'Khôi Saxo', 'Tech']
    },
    {
      id: 'tl-table-visits',
      phase: 'reception',
      startMin: 1185,
      endMin: 1215,
      time: '7:45 – 8:15 PM',
      title: { en: 'Table Visits (33 Tables), Live Saxo & Parents Tribute (7:55–8:05)', vi: 'Đi Chào 33 Bàn, Saxophone & Tri Ân Bố Mẹ (19:55–20:05)' },
      bullets: {
        en: [
          '7:45 – 8:15 PM (~30–40 min): Minh, Thy & both sets of parents greet tables while Khôi plays saxophone.',
          '7:55 – 8:05 PM: Parents Tribute — G&B go up on stage to thank parents while photos play simultaneously (vừa nói vừa chiếu), then continue greeting remaining tables if time permits.'
        ],
        vi: [
          '19:45 – 20:15 (~30–40 phút): CDCR cùng bố mẹ hai bên đi chào bàn, Khôi chơi saxophone.',
          '19:55 – 20:05: Tri ân bố mẹ — CDCR lên sân khấu cảm ơn bố mẹ (vừa nói vừa chiếu hình), sau đó tiếp tục đi chào các bàn còn lại nếu còn thời gian.'
        ]
      },
      music: { label: 'Parents Tribute BG: Summer Breeze, Your Breath' },
      tributeJump: true,
      owners: ['G&B', 'Both Families', 'Khôi Saxo', 'MC', 'OB Team']
    },
    {
      id: 'tl-reception-game',
      phase: 'reception',
      startMin: 1205,
      endMin: 1220,
      time: '8:05 – 8:20 PM',
      critical: true,
      title: { en: '★ Groom’s Live Reception Game (10 min)', vi: '★ Chơi Game Chú Rể Chuẩn Bị (10 phút)' },
      bullets: {
        en: [
          'Display QR code on screens → invite all guests to scan & play → highest score wins!',
          'URL on OB sheet: https://minhthywedding.com/ngan/ (verify live host screen before start!).',
          'MC needs upbeat music ready for announcing the winners.'
        ],
        vi: [
          'Trình chiếu mã QR code → mời mọi người scan vào game → người chơi điểm cao nhất chiến thắng!',
          'Link trên lịch OB: https://minhthywedding.com/ngan/ (kiểm tra màn hình host trước khi bắt đầu!).',
          'MC cần nhạc sôi nổi cho phần công bố người chiến thắng.'
        ]
      },
      music: { label: 'Upbeat Winner Reveal Music (MC cue) · Link: minhthywedding.com/ngan/' },
      owners: ['Groom', 'MC', 'Tech', 'OB Team']
    },
    {
      id: 'tl-speeches',
      phase: 'reception',
      startMin: 1220,
      endMin: 1235,
      time: '8:20 – 8:35 PM',
      title: { en: 'Friends Speeches (3) & Bride Dance Dress Change', vi: 'Bạn Bè Chia Sẻ (3 Người) & Cô Dâu Thay Váy Nhảy' },
      bullets: {
        en: [
          '3 friend speeches: Michael · anh Tài · Rosetta.',
          'Bride changes into dance dress (~10 min).'
        ],
        vi: [
          '3 người bạn chia sẻ: Michael · anh Tài · Rosetta.',
          'Cô dâu đi thay váy nhảy (~10 phút).'
        ]
      },
      music: { label: 'Speeches BG: Summer Breeze, Your Breath' },
      owners: ['Michael', 'a.Tài', 'Rosetta', 'MC', 'OB Team']
    },
    {
      id: 'tl-dance-jams',
      phase: 'reception',
      startMin: 1235,
      endMin: 1245,
      time: '8:35 – 8:45 PM',
      critical: true,
      title: { en: '★ First Dance, Steal Dance & Snowball Jam!', vi: '★ First Dance, Steal Dance & Snowball!' },
      bullets: {
        en: [
          '1. First Dance: Mill House Stomp (Johnathan Stout and his Campus Five).',
          '2. Steal Dance: MC invites friends onto floor → Like It Is.',
          '3. Snowball: MC introduces Snowball → Bounce Me Brother With a Solid Four (Minh shouts "Snowball!" mid-song!).',
          'After the 2 jams: Bride changes back into greeting dress to see guests off (~15 min).'
        ],
        vi: [
          '1. First Dance: Mill House Stomp (Johnathan Stout and his Campus Five).',
          '2. Steal Dance: MC mời bạn bè lên nhảy → Like It Is.',
          '3. Snowball: MC giới thiệu Snowball → Bounce Me Brother With a Solid Four (chú rể tự hô "Snowball!" giữa bài).',
          'Sau 2 bài jam: Cô dâu thay lại váy chào bàn tiễn khách (~15 phút).'
        ]
      },
      music: {
        label: 'First Dance Track (Mill House Stomp)',
        url: 'https://open.spotify.com/track/2mxM4yyQfeVBp0vlaTX2ew?si=081c5fa702264277'
      },
      owners: ['G&B', 'MC', 'Tech', 'Friends']
    },
    {
      id: 'tl-open-dance',
      phase: 'reception',
      startMin: 1245,
      endMin: 1320,
      time: '8:45 – 10:00 PM',
      critical: true,
      title: { en: 'Open Swing Dance Floor, Flower Wrapping & Farewell (Hard Out 10:00 PM!)', vi: 'Open Dance Floor, Gói Hoa, Tiễn Khách & Chốt Sảnh Đúng 22:00!' },
      bullets: {
        en: [
          'MC announces Open Dance Floor for everyone + Flower Wrapping activity.',
          'Spotify Playlist: Wedding Social Dance — DO NOT SHUFFLE, play from track 1!',
          'After 9:30 PM: Bouquet toss (Optional).',
          'HARD OUT 10:00 PM: Wrap up strictly on time to avoid GEM overtime fees, then settle final balance at GEM (sign in on the Bill tab for exact figures).'
        ],
        vi: [
          'MC thông báo mở sàn khiêu vũ cho mọi người + hoạt động gói hoa mang về.',
          'Playlist Spotify: Wedding Social Dance — KHÔNG SHUFFLE, phát từ bài đầu tiên!',
          'Sau 21:30: Tung hoa cưới (Tùy chọn).',
          'CHỐT SẢNH 22:00: Kết thúc đúng giờ để tránh phí overtime tại GEM, sau đó quyết toán tại sảnh (đăng nhập Google ở mục Quyết Toán để xem chi tiết số tiền).'
        ]
      },
      music: {
        label: 'Wedding Social Dance Playlist (No Shuffle!)',
        url: 'https://open.spotify.com/playlist/5u37fQqf4mjrBrAfLjpl8F?si=ef7bd7b5fa46433e'
      },
      owners: ['G&B', 'MC', 'OB Team', 'Tech', 'GEM']
    }
  ],
  musicCues: [
    {
      id: 'm1', time: '5:45 – 6:45 PM', moment: { en: 'Welcome Guests', vi: 'Đón Khách' },
      track: 'Welcome Guest Playlist', note: { en: 'Loop while slides & dance clip play', vi: 'Phát nền khi chiếu slide & clip nhảy' },
      url: 'https://open.spotify.com/playlist/34wFwx9QmR5PbEc6rMya25?si=47ad5da128314323'
    },
    {
      id: 'm2', time: '7:00 PM', moment: { en: 'MC Entrance', vi: 'MC Xuất Hiện' },
      track: 'Here Comes the Sun', note: { en: 'MC walks out & welcomes guests', vi: 'MC bước ra chào khách' }
    },
    {
      id: 'm3', time: '7:05 PM', moment: { en: 'Groom & Bride Entrance', vi: 'CDCR Xuất Hiện' },
      track: 'Lễ Đường — Kai Đinh (Live Saxo)',
      note: { en: '0:00–0:59 Groom enters → Chorus doors open → Bride enters. Backup: Spotify track.', vi: '59s đầu chú rể đi vào → Điệp khúc mở cửa đón cô dâu. Backup: Spotify.' },
      alert: true
    },
    {
      id: 'm4', time: '7:10 PM', moment: { en: 'Wooden Box + Letters Ritual', vi: 'Nghi Thức Hộp Gỗ + Thư Tay' },
      track: 'Bewitched — Laufey',
      note: { en: 'SKIP INTRO TO 0:17s! Backup: L-O-V-E', vi: 'TUA BỎ INTRO ĐẾN 0:17s! Backup: L-O-V-E' },
      alert: true
    },
    {
      id: 'm5', time: '7:15 PM', moment: { en: 'Parents Entrance & Speech', vi: 'Bố Mẹ Xuất Hiện & Phát Biểu' },
      track: 'Rondeau → To the Same Heights',
      note: { en: 'Rondeau for parents walk-in; To the Same Heights for father’s speech & wine offering.', vi: 'Rondeau lúc bố mẹ bước ra; To the Same Heights lúc phát biểu & dâng rượu.' }
    },
    {
      id: 'm6', time: '7:25 PM', moment: { en: 'Opening Toast & Stage Exit', vi: 'Nâng Ly Khai Tiệc & Rời Sân Khấu' },
      track: 'Signed, Sealed, Delivered',
      note: { en: 'Backup: I Just Might', vi: 'Backup: I Just Might' }
    },
    {
      id: 'm7', time: '7:30 – 8:15 PM', moment: { en: 'Khôi Live Saxophone Set (During Dress Change & Table Visits)', vi: 'Khôi Biểu Diễn Saxophone (Thay Váy & Chào Bàn)' },
      track: '1. All of Me · 2. L.O.V.E · 3. Stand by Me · 4. Một Đời',
      note: { en: '4 songs during 7:30–8:15 PM dinner & table visits. GEM provides 1 XLR/canon jack.', vi: '4 bài trong lúc thay váy & đi chào bàn 19:30–20:15. GEM cấp 1 jack canon.' }
    },
    {
      id: 'm8', time: '7:55 & 8:20 PM', moment: { en: 'Parents Tribute & 3 Friend Speeches', vi: 'Tri Ân Bố Mẹ & Bạn Bè Chia Sẻ' },
      track: 'Summer Breeze · Your Breath',
      note: { en: 'Soft background music for parents tribute (7:55) and speeches by Michael, a.Tài & Rosetta (8:20).', vi: 'Nhạc nền nhẹ cho tri ân bố mẹ (19:55) và chia sẻ của Michael, a.Tài, Rosetta (20:20).' }
    },
    {
      id: 'm8b', time: '8:05 – 8:20 PM', moment: { en: 'Reception Game Winner Reveal', vi: 'Công Bố Kết Quả Game' },
      track: 'Upbeat Winner Reveal Track (MC)',
      note: { en: 'MC needs upbeat celebratory music when announcing top-scoring winner (minhthywedding.com/ngan/).', vi: 'MC cần nhạc sôi nổi khi công bố người chiến thắng (minhthywedding.com/ngan/).' }
    },
    {
      id: 'm9', time: '8:35 PM', moment: { en: 'First Dance', vi: 'First Dance' },
      track: 'Mill House Stomp — Johnathan Stout and his Campus Five',
      note: { en: 'Direct Spotify track link below.', vi: 'Link Spotify trực tiếp bên dưới.' },
      url: 'https://open.spotify.com/track/2mxM4yyQfeVBp0vlaTX2ew?si=081c5fa702264277'
    },
    {
      id: 'm10', time: '8:38 PM', moment: { en: 'Steal Dance', vi: 'Steal Dance' },
      track: 'Like It Is',
      note: { en: 'MC invites friends up to steal-dance with Minh & Thy.', vi: 'MC mời bạn bè lên steal dance cùng CDCR.' },
      url: 'https://open.spotify.com/playlist/5u37fQqf4mjrBrAfLjpl8F'
    },
    {
      id: 'm11', time: '8:41 PM', moment: { en: 'Snowball Jam', vi: 'Nhảy Snowball' },
      track: 'Bounce Me Brother With a Solid Four',
      note: { en: 'Minh calls out "Snowball!" himself mid-song!', vi: 'Chú rể tự hô "Snowball!" giữa bài!' },
      url: 'https://open.spotify.com/playlist/5u37fQqf4mjrBrAfLjpl8F',
      alert: true
    },
    {
      id: 'm12', time: '8:45 – 10:00 PM', moment: { en: 'Open Social Dance Floor', vi: 'Sàn Khiêu Vũ Tự Do' },
      track: 'Wedding Social Dance (Spotify Playlist)',
      note: { en: 'DO NOT SHUFFLE — play straight from track 1!', vi: 'KHÔNG SHUFFLE — phát từ bài đầu tiên!' },
      url: 'https://open.spotify.com/playlist/5u37fQqf4mjrBrAfLjpl8F?si=ef7bd7b5fa46433e',
      alert: true
    }
  ],
  // All 33 active tables + F7 standby matching exact Castor 4 PDF geometry (SVG viewBox 0 0 640 535)
  tables: [
    // Col A (6 tables)
    { id: 'A1', col: 'A', x: 64, y: 118, shape: 'rect', tag: 'BIDV' },
    { id: 'A2', col: 'A', x: 64, y: 174, shape: 'rect', tag: 'BIDV' },
    { id: 'A3', col: 'A', x: 64, y: 230, shape: 'rect', tag: 'BIDV' },
    { id: 'A4', col: 'A', x: 64, y: 286, shape: 'rect', tag: 'BIDV' },
    { id: 'A5', col: 'A', x: 64, y: 342, shape: 'rect', tag: 'BIDV' },
    { id: 'A6', col: 'A', x: 64, y: 398, shape: 'rect', tag: 'BIDV' },
    // Col B (7 tables)
    { id: 'B1', col: 'B', x: 152, y: 98, shape: 'rect', tag: 'BIDV' },
    { id: 'B2', col: 'B', x: 152, y: 150, shape: 'rect', tag: 'Bạn ba cô dâu' },
    { id: 'B3', col: 'B', x: 152, y: 202, shape: 'rect', tag: 'Bạn ba cô dâu' },
    { id: 'B4', col: 'B', x: 152, y: 254, shape: 'rect', tag: 'BIDV' },
    { id: 'B5', col: 'B', x: 152, y: 306, shape: 'rect', tag: 'BIDV + VRB' },
    { id: 'B6', col: 'B', x: 152, y: 358, shape: 'rect', tag: 'Nhạc viện' },
    { id: 'B7', col: 'B', x: 152, y: 410, shape: 'rect', tag: 'BIDV' },
    // Col C (4 tables, C2 VIP round, C4 TCU)
    { id: 'C1', col: 'C', x: 244, y: 202, shape: 'rect', tag: 'BIDV' },
    { id: 'C2', col: 'C', x: 244, y: 262, shape: 'round', vip: true, tag: 'Nhạc viện' },
    { id: 'C3', col: 'C', x: 244, y: 322, shape: 'rect', tag: 'Nhạc viện' },
    { id: 'C4', col: 'C', x: 244, y: 382, shape: 'rect', tag: 'TCU', friends: true, rosterId: 'c4' },
    // Col D (4 tables, D2 VIP round, D3 Dance Friends, D4 Gettysburg + Dance Friends)
    { id: 'D1', col: 'D', x: 396, y: 202, shape: 'rect', tag: 'Khách nhà trai' },
    { id: 'D2', col: 'D', x: 396, y: 262, shape: 'round', vip: true, tag: 'Khách ASTAR' },
    {
      id: 'D3', col: 'D', x: 396, y: 322, shape: 'rect',
      tag: 'Dance Friends',
      friends: true,
      rosterId: 'd3e6',
      special: 'tbd',
      notes: {
        en: ['TBD with GEM (D3 or E6): Penny — Shellfish allergy (Set Menu 03)', 'TBD with GEM (D3 or E6): Jamie — Gluten + Soy + Walnut allergy (Set Menu 04)'],
        vi: ['Chờ chốt vị trí với GEM (D3 hoặc E6): Penny — Dị ứng hải sản có vỏ (Set Menu 03)', 'Chờ chốt vị trí với GEM (D3 hoặc E6): Jamie — Dị ứng gluten + đậu nành + óc chó (Set Menu 04)']
      }
    },
    {
      id: 'D4', col: 'D', x: 396, y: 382, shape: 'rect',
      tag: 'Gettysburg + Dance Friends',
      friends: true,
      rosterId: 'd4',
      special: 'confirmed',
      tags: ['halal', 'veg'],
      notes: {
        en: ['1 × Set Menu 02 — No Pork / Halal (no pork, pork paste, pork seasoning/bone)', '1 × Menu Chay — Vegetarian'],
        vi: ['1 × Set Menu 02 — Không Heo / Halal (không thịt heo, paste heo, hạt nêm/xương heo)', '1 × Menu Chay']
      }
    },
    // Col E (6 tables, E1 VIP round Nhà 89, E2 Bàn 2 Họ, E5 Bạn LHP, E6 Dance Friends)
    { id: 'E1', col: 'E', x: 488, y: 118, shape: 'round', vip: true, tag: 'Nhà 89' },
    { id: 'E2', col: 'E', x: 488, y: 174, shape: 'rect', vip: true, tag: 'Bàn 2 Họ' },
    { id: 'E3', col: 'E', x: 488, y: 230, shape: 'rect', tag: 'Khách nhà trai' },
    { id: 'E4', col: 'E', x: 488, y: 286, shape: 'rect', tag: 'Khách mẹ cô dâu' },
    { id: 'E5', col: 'E', x: 488, y: 342, shape: 'rect', tag: 'Bạn LHP', friends: true, rosterId: 'e5f5' },
    {
      id: 'E6', col: 'E', x: 488, y: 398, shape: 'rect',
      tag: 'Dance Friends',
      friends: true,
      rosterId: 'd3e6',
      special: 'tbd',
      notes: {
        en: ['TBD with GEM (D3 or E6): Penny — Shellfish allergy (Set Menu 03)', 'TBD with GEM (D3 or E6): Jamie — Gluten + Soy + Walnut allergy (Set Menu 04)'],
        vi: ['Chờ chốt vị trí với GEM (D3 hoặc E6): Penny — Dị ứng hải sản có vỏ (Set Menu 03)', 'Chờ chốt vị trí với GEM (D3 hoặc E6): Jamie — Dị ứng gluten + đậu nành + óc chó (Set Menu 04)']
      }
    },
    // Col F (6 active tables + F7 standby)
    { id: 'F1', col: 'F', x: 576, y: 98, shape: 'rect', tag: 'Nhà 89' },
    { id: 'F2', col: 'F', x: 576, y: 150, shape: 'rect', tag: 'Khách nhà trai' },
    { id: 'F3', col: 'F', x: 576, y: 202, shape: 'rect', tag: 'Khách nhà trai' },
    {
      id: 'F4', col: 'F', x: 576, y: 254, shape: 'rect',
      tag: 'Hàng xóm',
      special: 'confirmed',
      tags: ['veg'],
      notes: {
        en: ['1 × Menu Chay — Vegetarian'],
        vi: ['1 × Menu Chay']
      }
    },
    { id: 'F5', col: 'F', x: 576, y: 306, shape: 'rect', tag: 'Bạn LHP', friends: true, rosterId: 'e5f5' },
    { id: 'F6', col: 'F', x: 576, y: 358, shape: 'rect', tag: 'Sugar' },
    { id: 'F7', col: 'F', x: 576, y: 410, shape: 'rect', tag: '—', standby: true }
  ],
  seatingRosters: {
    c4: {
      id: 'c4',
      tables: ['C4'],
      title: 'C4 · TCU',
      totalPax: 10,
      guests: [
        { name: 'a Tài + c Trang', pax: 2 },
        { name: 'a Lân + c Phương + ThyThy', pax: 3 },
        { name: 'a Nhân + c Mai Anh + Hiếu An', pax: 3, guide: true },
        { name: 'anh Quang + 1', pax: 2 }
      ]
    },
    d4: {
      id: 'd4',
      tables: ['D4'],
      title: 'D4 · Gettysburg + Dance Friends',
      totalPax: 10,
      guests: [
        { name: 'Minh Hà + a Minh Anh', pax: 2 },
        { name: 'Hoa Anh + James', pax: 2 },
        { name: 'Naufa + Ben', pax: 2 },
        { name: 'Nina + Anthony', pax: 2, guide: true },
        { name: 'Benny', pax: 1, guide: true },
        { name: 'Hazel', pax: 1, guide: true }
      ]
    },
    d3e6: {
      id: 'd3e6',
      tables: ['D3', 'E6'],
      title: 'D3 + E6 · Dance Friends',
      totalPax: 19,
      guests: [
        { name: 'Michael + Natasha', pax: 2 },
        { name: 'Rex + Marian', pax: 2 },
        { name: 'Stanley + Tina', pax: 2 },
        { name: 'Rosetta + Teddy', pax: 2 },
        { name: 'Alyssa + Andrew', pax: 2 },
        { name: 'Wesley + Susan', pax: 2 },
        { name: 'Calvin', pax: 1 },
        { name: 'Jamie', pax: 1, allergy: 'Gluten/Soy/Walnut (Menu 04)' },
        { name: 'Aini', pax: 1 },
        { name: 'Steven', pax: 1 },
        { name: 'Penny', pax: 1, allergy: 'Shellfish (Menu 03)' },
        { name: 'Taiga', pax: 1 },
        { name: 'Alice', pax: 1 }
      ]
    },
    e5f5: {
      id: 'e5f5',
      tables: ['E5', 'F5'],
      title: 'E5 + F5 · Bạn LHP',
      totalPax: 19,
      guests: [
        { name: 'Bác Trang + Bill', pax: 2 },
        { name: 'Thanh My + mẹ', pax: 2 },
        { name: 'Ngọc Bội', pax: 1 },
        { name: 'Anh Đức + Hoài', pax: 2 },
        { name: 'Đoang Trang + mẹ', pax: 2 },
        { name: 'c Nhi + a Tiến', pax: 2 },
        { name: 'Hảo + Hưng', pax: 2 },
        { name: 'Bác Nga + Bác Đồng', pax: 2 },
        { name: 'Quỳnh Anh + Dennis', pax: 2 },
        { name: 'Sơn Bùi + Bạn Gái', pax: 2, guide: true }
      ]
    }
  },
  menus: [
    {
      id: 'menu-std',
      badge: { en: '×305 Guests · Standard', vi: '×305 Khách · Tiêu chuẩn' },
      badgeTone: 'sage',
      title: { en: 'Set Menu 01 — Standard', vi: 'Set Menu 01 — Tiêu Chuẩn' },
      courses: [
        'Bánh Đầu Giờ (Welcome Bread)',
        'Súp Vịt Đút Lò Hoisin (Roasted Duck Hoisin Soup)',
        'Hải Sản Chiên Giòn – Xà Lách (Crispy Seafood & Salad)',
        'Bò Hầm Xốt Rượu Porto – Bánh Mì (Porto Wine Braised Beef & Bread)',
        'Tôm Càng Nướng Xốt Kem Truffle – Mì Fettuccine (Grilled River Prawn Truffle Cream Fettuccine)',
        'Kem Ổi Hồng — không gói mang về (Pink Guava Ice Cream — dine-in only)',
        'Trà Nóng (Hot Tea)'
      ]
    },
    {
      id: 'menu-halal',
      badge: { en: '×1 · Table D4 · Halal / No Pork', vi: '×1 · Bàn D4 · Không Heo' },
      badgeTone: 'halal',
      title: { en: 'Set Menu 02 — No Pork (Halal)', vi: 'Set Menu 02 — Không Heo (Đạo Hồi)' },
      restriction: {
        en: 'Strict Halal: NO pork, NO pork paste, NO pork seasoning or pork bone stock.',
        vi: 'Đạo Hồi: Không thịt heo, paste heo, không hạt nêm từ thịt hay xương heo.'
      },
      courses: [
        'Bánh Đầu Giờ Chay (Vegetarian Welcome Bread)',
        'Súp Vịt Đút Lò Hoisin',
        'Hải Sản Chiên Giòn – Xà Lách',
        'Bò Hầm Xốt Rượu Porto – Bánh Mì',
        'Tôm Càng Nướng Xốt Kem Truffle – Mì Fettuccine',
        'Trái Cây (Cam – Nho)',
        'Trà Nóng'
      ]
    },
    {
      id: 'menu-shellfish',
      badge: { en: '×1 · Penny (D3/E6 TBD) · Allergy', vi: '×1 · Penny (D3/E6) · Dị Ứng' },
      badgeTone: 'alert',
      title: { en: 'Set Menu 03 — Shellfish Allergy (Penny)', vi: 'Set Menu 03 — Dị Ứng Hải Sản Có Vỏ (Penny)' },
      restriction: {
        en: 'Confirmed table needed with GEM: Penny (D3 or E6). No shellfish!',
        vi: 'Cần chốt bàn cuối với GEM: Penny (D3 hoặc E6). Không hải sản có vỏ!'
      },
      courses: [
        'Bánh Đầu Giờ',
        'Súp Vịt Đút Lò Hoisin',
        'Cá Chẽm Cuộn Phô Mai Chiên Giòn Xốt Chanh Cay – Xà Lách Táo',
        'Bò Hầm Xốt Rượu Porto – Bánh Mì',
        'Thăn Heo Áp Chảo Xốt Cay – Cơm Chiên',
        'Kem Ổi Hồng (không gói mang về)',
        'Trà Nóng'
      ]
    },
    {
      id: 'menu-gluten',
      badge: { en: '×1 · Jamie (D3/E6 TBD) · Allergy', vi: '×1 · Jamie (D3/E6) · Dị Ứng' },
      badgeTone: 'alert',
      title: { en: 'Set Menu 04 — Gluten + Soy + Walnut (Jamie)', vi: 'Set Menu 04 — Dị Ứng Gluten + Đậu Nành + Óc Chó (Jamie)' },
      restriction: {
        en: 'Confirmed table needed with GEM: Jamie (D3 or E6). NO flour, bread, noodles, soy sauce, or soybean oil!',
        vi: 'Cần chốt bàn cuối với GEM: Jamie (D3 hoặc E6). Không bột mì, bánh mì, mì, nước tương, xì dầu, dầu đậu nành!'
      },
      courses: [
        'Súp Vịt Đút Lò Hoisin (no bread course)',
        'Hải Sản Chiên Giòn – Xà Lách',
        'Bò Hầm Xốt Rượu Porto (no bread)',
        'Thăn Heo Áp Chảo Xốt Cay – Cơm Chiên',
        'Kem Ổi Hồng (không gói mang về)',
        'Trà Nóng'
      ]
    },
    {
      id: 'menu-veg',
      badge: { en: '×2 · Tables D4 & F4 · Vegetarian', vi: '×2 · Bàn D4 & F4 · Chay' },
      badgeTone: 'veg',
      title: { en: 'Menu Chay — Vegetarian', vi: 'Menu Chay (×2)' },
      courses: [
        'Bánh Đầu Giờ Chay',
        'Súp Nấm Cepes',
        'Rau Củ Chiên Giòn – Xà Lách',
        'Đậu Hũ và Nấm Bạch Linh Xào Xốt Truffle – Bánh Mì',
        'Filo Pastry Rau Củ – Nui Ý Xốt Cà',
        'Trái Cây (Cam – Nho)'
      ]
    },
    {
      id: 'menu-kid',
      badge: { en: '×5 Kids', vi: '×5 Bé' },
      badgeTone: 'blue',
      title: { en: 'Menu Kid (×5)', vi: 'Menu Kid (×5)' },
      courses: [
        'Cánh Gà – Khoai Tây Chiên (Chicken Wings & Fries)',
        'Mì Ý Xốt Bò Bằm (Spaghetti Bolognese)'
      ]
    }
  ],
  contacts: [
    {
      role: { en: 'GEM Center Sales / Event Lead', vi: 'Sales / Điều Phối GEM Center' },
      name: 'Anh Thư',
      phone: '0933 987 066',
      tel: '+84933987066',
      note: { en: 'Contract PE/261225/001 · Castor 4 (Floor 5)', vi: 'Hợp đồng PE/261225/001 · Sảnh Castor 4 (Lầu 5)' }
    },
    {
      role: { en: 'Bride’s Father (BEO Signatory)', vi: 'Ba Cô Dâu (Đứng Tên Hợp Đồng)' },
      name: 'Chú Thịnh (Ông Đỗ Văn Thịnh)',
      phone: '0913 914 994',
      tel: '+84913914994',
      note: { en: '29 Dương Văn An, P. Bình Trưng, TP. HCM', vi: '29 Dương Văn An, P. Bình Trưng, TP. HCM' }
    },
    {
      role: { en: 'Wedding Planner & Decor', vi: 'Wedding Planner & Trang Trí' },
      name: 'Orange Blossom Co., Ltd',
      note: { en: '36 Đường 9A, An Phú, Q2 · Runs MC, Saxo, Ritual, Decor, Lighting, Printed Menus', vi: '36 Đường 9A, An Phú, Q2 · Phụ trách MC, Saxo, Nghi thức, Decor, Ánh sáng, In menu' }
    }
  ],
  venues: [
    {
      name: { en: 'GEM Center — Castor 4 (Floor 5)', vi: 'GEM Center — Sảnh Castor 4 (Lầu 5)' },
      address: '8 Nguyễn Bỉnh Khiêm, Đa Kao, District 1',
      url: 'https://maps.google.com/?cid=8149787302180688878'
    },
    {
      name: { en: 'Minh’s Apartment (Tea Ceremony)', vi: 'Căn Hộ Minh (Lễ Gia Tiên)' },
      address: 'Apt 3710, Landmark 3, Vinhomes Central Park, Bình Thạnh',
      url: 'https://maps.app.goo.gl/Lxkh2V2ffuYfe6KC6'
    },
    {
      name: { en: 'Thy’s Family Home (Tea Ceremony)', vi: 'Nhà Thy (Lễ Gia Tiên)' },
      address: '29 Dương Văn An, Phường Bình Trưng, TP. HCM',
      url: 'https://www.google.com/maps/search/?api=1&query=29+Duong+Van+An,+Binh+Trung,+Ho+Chi+Minh+City'
    },
    {
      name: { en: 'Tea Ceremony Lunch — Floor 66', vi: 'Ăn Trưa Lễ Gia Tiên — Tầng 66' },
      address: 'Landmark Tower, Floor 66 (walkable from Landmark 3)',
      url: 'https://maps.app.goo.gl/fJBdazAkJ8G1y5Gv8'
    }
  ],
  parents: {
    groom: 'Ông Hoàng Minh Châu & Bà Nguyễn Thị Mai Hằng',
    bride: 'Ông Đỗ Văn Thịnh & Bà Hồ Minh Phương'
  },
  responsibilities: {
    gem: {
      en: [
        'Foyer cocktail tables + 4 IBM reception tables',
        'Brown tablecloths/chair covers, pocket napkins, Pure Grac white/green table florals',
        '33 tables setup + high chairs + 06 glasses for wine offering toast',
        '13:00 Family holding room · 17:30 Family light meal (6 pax)',
        '09:00 AM lend 33 nametag stands to Orange Blossom',
        '16:30 pause center-stage setup 30 min for Private Vows',
        'Pro audio, 1 XLR/canon jack for saxo, 2 projectors + screens',
        'White-hiflex risers: Stage 7.2×3.6×0.6m · Dance Floor 4.8×3.6×0.2m · Runway 2.4×7.2×0.2m',
        'LED welcome / elevator / parking text: HAPPY WEDDING HOÀNG MINH & PHƯƠNG THY 25.12.2026'
      ],
      vi: [
        'Bàn cocktail đón khách + 4 bàn IBM khu vực lễ tân',
        'Khăn bàn bao ghế tông nâu, napkin túi, hoa bàn tiệc Pure Grac trắng lá xanh',
        'Setup 33 bàn + ghế em bé + 06 ly rượu cho nghi thức dâng rượu',
        '13:00 phòng hậu cần gia đình · 17:30 bữa ăn nhẹ cho gia đình (6 khách)',
        '09:00 sáng cho agency mượn 33 cây nametag',
        '16:30 hỗ trợ 30 phút không setup trung tâm cho Private Vows',
        'Âm thanh chuyên nghiệp, 1 jack canon cho saxo, 2 máy chiếu + màn hình',
        'Bục hiflex trắng: Sân khấu 7,2×3,6×0,6m · Sàn nhảy 4,8×3,6×0,2m · Lối đi 2,4×7,2×0,2m',
        'Chạy chữ LED / thang máy / bãi xe: HAPPY WEDDING HOÀNG MINH & PHƯƠNG THY 25.12.2026'
      ]
    },
    agency: {
      en: [
        'Backdrop, photo gallery, reception table decor, photobooth, 3-wall silk drapes',
        'Stage lighting, stage/dance-floor/runway floral decor, ceremony direction',
        'MC & Khôi (saxophonist)',
        'Wooden box + handwritten letters ritual + cold-smoke effect',
        'Printed table menus & table name cards (on GEM’s 33 stands)'
      ],
      vi: [
        'Backdrop chụp ảnh, gallery, bàn lễ tân, photobooth, màn lụa 3 mặt sảnh',
        'Ánh sáng sân khấu, trang trí sân khấu/sàn nhảy/lối đi, điều phối nghi lễ',
        'MC & Khôi (saxophone)',
        'Nghi thức đóng hộp gỗ + thư tay + hiệu ứng khói lạnh',
        'In thực đơn để bàn & bảng tên bàn (dán lên 33 cây của GEM)'
      ]
    },
    notUsed: {
      en: ['NO cake cutting / wedding cake', 'NO champagne tower / GEM champagne', 'NO GEM Vietnamese MC', 'NO GEM-printed menus or table numbers'],
      vi: ['KHÔNG cắt bánh / bánh cưới của GEM', 'KHÔNG tháp champagne / rượu của GEM', 'KHÔNG dùng MC của GEM', 'KHÔNG dùng menu hay bảng tên bàn in từ GEM']
    }
  },
  actionChecklist: [
    {
      id: 'act-rings',
      en: 'Morning (Thy’s Home): Groom’s mom holds the wedding rings; Groom’s family rep (Bác) & groomsman bring the wine tray for gate greeting.',
      vi: 'Sáng (Nhà gái): Mẹ chú rể giữ nhẫn cưới; Chủ hôn nhà trai (Bác) & phù rể mang khay rượu xin dâu trước cổng.'
    },
    {
      id: 'act-betel',
      en: 'Morning Altar Ritual: Bride takes 3 betel leaves (3 lá trầu), Groom breaks 3 areca nuts (3 trái cau) + bring the pair of candles (cặp đèn) upstairs!',
      vi: 'Nghi thức dâng trầu cau: Cô dâu lấy 3 lá trầu, chú rể bẻ 3 trái cau + nhớ mang luôn cặp đèn lên tầng thờ!'
    },
    {
      id: 'act-convoy',
      en: 'Transfer to Minh’s Home: Groom’s family leaves first (Groom stays behind for couple’s car 10 min later); bring wine tray back for family table; Khôi carries mâm đáp lễ; OB team keeps Dragon & Phoenix trays intact.',
      vi: 'Di chuyển về nhà trai: Đoàn nhà trai về trước (chú rể ở lại đi xe dâu rể sau 10 phút); mang khay rượu về để bàn họ; Khôi mang mâm đáp lễ; OB team lại quả (mâm rồng phụng để nguyên lại).'
    },
    {
      id: 'act-box',
      en: 'Bring the wooden box + handwritten letters to GEM Center for the 7:10 PM ceremony ritual!',
      vi: 'Nhớ mang hộp gỗ + thư tay lên GEM Center cho nghi thức lúc 19:10!'
    },
    {
      id: 'act-dads',
      en: 'Check with both dads (Ông Hoàng Minh Châu → Ông Đỗ Văn Thịnh) & MC on how they want speech translation handled at 7:15 PM.',
      vi: 'Trao đổi trước với hai bố (Bố CR → Bố CD) và MC về cách dịch phần phát biểu lúc 19:15.'
    },
    {
      id: 'act-allergy',
      en: 'Confirm final table (D3 vs E6) for Penny (shellfish allergy) & Jamie (gluten/soy/walnut allergy) with Anh Thư / GEM captain.',
      vi: 'Chốt vị trí bàn cuối (D3 hay E6) cho Penny (dị ứng hải sản có vỏ) & Jamie (dị ứng gluten/đậu nành/óc chó) với Anh Thư / quản lý GEM.'
    },
    {
      id: 'act-nametag',
      en: '09:00 AM: Confirm Orange Blossom picked up the 33 nametag stands from GEM.',
      vi: '09:00 sáng: Xác nhận Orange Blossom đã nhận 33 cây nametag từ GEM.'
    },
    {
      id: 'act-outfits',
      en: 'Morning outfits: Remind groomsmen & bridesmaids to return traditional outfits after Floor 66 lunch or bring to evening reception.',
      vi: 'Áo dài sáng: Nhắc đội phù dâu phù rể trả trang phục sau bữa trưa tầng 66 hoặc mang đến tiệc tối.'
    },
    {
      id: 'act-drinks',
      en: 'Tell GEM captain when to start the 2.5h drink package (e.g. 7:15–7:30 PM so it lasts through ~9:45–10:00 PM).',
      vi: 'Báo quản lý GEM thời điểm mở gói nước 2,5h (VD 19:15–19:30 để kéo dài đến ~21:45–22:00).'
    },
    {
      id: 'act-music',
      en: 'Double-check Tech/DJ cues: skip Bewitched intro to 0:17s; do NOT shuffle Wedding Social Dance playlist (play from track 1).',
      vi: 'Nhắc kỹ thuật nhạc: tua bỏ intro bài Bewitched đến 0:17s; KHÔNG shuffle playlist Wedding Social Dance (phát từ bài 1).'
    },
    {
      id: 'act-hardout',
      en: 'Wrap up by 22:00 sharp to avoid GEM overtime fees, then review & settle the final GEM balance (open the locked Final Bill tab).',
      vi: 'Kết thúc đúng 22:00 để tránh phí overtime tại GEM, sau đó đối chiếu & thanh toán phần còn lại (mở mục Quyết Toán sau khi đăng nhập Google).'
    }
  ],
  parentsTribute: {
    docUrl: 'https://docs.google.com/document/d/1lSzSLsZDYg1Go9Cj9s9rDH_i22iIYtRVlkld0T9xY1I/edit?tab=t.h2xsrxne1sit',
    time: '7:55 – 8:05 PM',
    bgMusic: 'Summer Breeze · Your Breath (vừa nói vừa chiếu hình)',
    turns: [
      {
        id: 'pt-1',
        speaker: 'minh',
        label: { en: 'Minh — To Groom’s Parents (Bố Châu & Mẹ Hằng)', vi: 'Minh — Gửi Bố Mẹ Nhà Trai (Bố Châu & Mẹ Hằng)' },
        cue: '✋ [Hand gesture to both sides / Đưa tay hướng về hai bên gia đình]',
        paragraphs: [
          'Nhân dịp đặc biệt này và trước sự chứng kiến của bạn bè và người thân, chúng con có đôi điều muốn gửi tới bố mẹ [hand gesture to both sides]. Bố mẹ à, thường đi chơi mọi người hay hỏi là thằng Minh nhìn giống bố hay giống mẹ. Thì mình hay nói là cái mắt nó như này, cái mũi nó như thế kia, nói tóm lại là có cái gì đẹp thì giống bố, còn cái gì xấu thì giống mẹ!',
          'Thật ra, ngoài vẻ ngoài, còn rất nhiều điều đẹp đẽ khác mà con được thừa hưởng từ cả hai bên. Đó là lòng yêu thương và sự ấm áp từ mẹ, cách mẹ quan tâm lo lắng cho các cậu mợ. Và nếu có ai có nói con là điềm tĩnh hay thông minh, thì toàn bộ là con thừa hưởng từ bố hết. Những kỉ niệm con nhớ nhất là những tối bố kể chuyện. Hay có lần là bố giảng bài về cái bàn đạp côn nó hoạt động ra sao. Nhờ có bố mẹ mà con mới có được ngày hôm nay. Con cảm ơn bố mẹ rất nhiều vì đã luôn yêu thương con, và giờ là yêu thương thêm cả Thy nữa.'
        ]
      },
      {
        id: 'pt-2',
        speaker: 'thy',
        label: { en: 'Thy — To Groom’s Parents (Bố Châu & Mẹ Hằng)', vi: 'Thy — Gửi Bố Châu & Mẹ Hằng' },
        paragraphs: [
          'Bố Châu và Mẹ Hằng - bố mẹ rất là tâm lý và tình cảm. Từ những ngày đầu tiên con gặp bố mẹ, con luôn cảm thấy được chào đón và quan tâm. Bố Châu thì lúc nào cũng ân cần chỉ bảo cho tụi con nhiều kiến thức trong cuộc sống, xã hội, và những câu chuyện thú vị thời trẻ mà bố đã trả qua. Với mẹ Hằng thì dẫu khoảng cách xa xôi, lúc nào cũng nhắn tin hỏi thăm và nhắc nhở tụi con giữ sức khoẻ. Con rất biết ơn và cảm ơn Bố Mẹ, không ngại khoảng cách của 2 thành phố, 2 vùng miền khác biệt, tạo điều kiện để bọn con có thể đến với nhau tổ chức được một bữa tiệc đám cưới trọn vẹn và ấm cúng nhất.'
        ]
      },
      {
        id: 'pt-3',
        speaker: 'minh',
        label: { en: 'Minh — To Bride’s Parents (Bố Thịnh & Mẹ Phương)', vi: 'Minh — Gửi Bố Thịnh & Mẹ Phương' },
        paragraphs: [
          'Và con cũng muốn gửi lời cảm ơn chân thành nhất tới Bố Thịnh và Mẹ Phương. Con cảm ơn bố mẹ vì đã nuôi dạy Thy trở thành một người hết sức mạnh mẽ và giàu tình cảm. Con cũng rất cảm ơn bố mẹ đã vất vả chuẩn bị chu đáo để chúng con có được ngày cưới hôm nay. Con hứa sẽ luôn trân trọng, yêu thương và chăm sóc Thy thật tốt, lúc vui cũng như lúc buồn.'
        ]
      },
      {
        id: 'pt-4',
        speaker: 'thy',
        label: { en: 'Thy — To Bride’s Parents (Bố Thịnh & Mẹ Phương)', vi: 'Thy — Gửi Bố Thịnh & Mẹ Phương' },
        paragraphs: [
          'Bố Thịnh và Mẹ Phương. Từ trước đến giờ gia đình mình không hay bày tỏ cảm xúc với nhau trực tiếp, lúc nào cũng sẽ mượn hành động, mượn một tấm thiệp, một món quà hay một tin nhắn để giải bày. Nên lúc này đây là con đang sử dụng hết sự dũng cảm và tự tin để nói ra những lời chân thành nhất. Con biết con là 1 đứa rất cứng đầu, lì lợm bố mẹ hay ngăn cản con làm cái này cái nọ, nhưng cuối cùng cũng tin tưởng và chấp nhận cho con được thoả sức vùng mình và thử những điều mới. Con rất biết ơn bố mẹ đã cho con một cuộc sống đủ đầy, bằng bạn bằng bè, muốn học gì thì học, muốn đi đâu thì đi, … nên con được bước ra biển lớn, sống ở nước ngoài 1 mình hơn 10 năm qua với sự tự tin vững vàng nhất định. Cảm ơn bố Thịnh, vì đã cho con thấy và hiểu được tầm quan trọng của sự cần cù, kỷ luật, trách nhiệm, sự liêm chính, và độc lập. Sự hy sinh thầm lặng và dõi theo của bố cả cuộc đời con đều hiểu và biết ơn. Cảm ơn mẹ Phương vì đã cho con thời gian và tuổi trẻ của mẹ, con học ở mẹ sự tình cảm, nhẫn nhịn, chân thành và hy sinh. Nhờ có mẹ mà gia đình mình tình cảm, mềm mỏng hơn, dẫu ở ngoài có cứng cáp và mạnh mẽ đến bao nhiêu. Không có bố mẹ thì sẽ không có con của ngày hôm nay.',
          'Con cũng muốn cảm ơn bố mẹ vì đã chu toàn lo cho con và a Minh con một ngày đám hỏi, đám cưới thật đủ đầy và đáng nhớ. Con mong bố mẹ đừng nghĩ rằng sau ngày hôm nay, bố mẹ mất đi một người con gái, mà hãy nghĩ là sau hôm nay, nhà mình có thêm một người con trai trong nhà.'
        ]
      },
      {
        id: 'pt-5',
        speaker: 'both',
        label: { en: 'Closing — Minh → Thy → Both Together', vi: 'Kết Bài — Minh → Thy → Cả Hai Cùng Nói' },
        lines: [
          { who: 'Minh:', text: 'Một lần nữa, bọn con yêu' },
          { who: 'Thy:', text: 'và thương bố mẹ' },
          { who: 'Both:', text: 'rất nhiều.' }
        ]
      }
    ]
  },
  teaCeremony: {
    meta: {
      lunarDate: { en: 'Dec 25, 2026 (Lunar: 17th day, 12th month, Bính Ngọ)', vi: 'Ngày 25/12/2026 (nhằm ngày 17 tháng 12 năm Bính Ngọ)' },
      departTime: '9:01 AM',
      groomRep: { en: 'Groom’s Uncle (Bác của Hoàng Minh — confirm name)', vi: 'Đại diện nhà trai (Bác của cháu Hoàng Minh)' },
      brideRep: { en: 'Uncle Tuấn (Cậu Tuấn — Cậu của Phương Thy)', vi: 'Cậu Tuấn (Cậu của cháu Phương Thy)' },
      specialRoles: {
        en: [
          'Rings custody: Groom’s mother (Mẹ chú rể giữ nhẫn cưới)',
          'Return-gift tray (Mâm đáp lễ): Khôi carries to Groom’s home',
          'Tray return prep (Lại quả): OB team (keep Dragon & Phoenix trays intact!)'
        ],
        vi: [
          'Giữ nhẫn cưới: Mẹ chú rể',
          'Mâm đáp lễ sang nhà trai: Khôi phụ trách mang theo họ nhà gái',
          'Lại quả: OB team (Mâm rồng phụng để nguyên lại!)'
        ]
      }
    },
    trays: [
      { num: 1, vi: 'Mâm Rồng kết trái cây', en: 'Dragon-sculpted Fruit Tray' },
      { num: 2, vi: 'Mâm Phụng kết trầu cau', en: 'Phoenix-sculpted Betel & Areca Tray' },
      { num: 3, vi: 'Mâm trà ô long', en: 'Oolong Tea Tray' },
      { num: 4, vi: 'Mâm rượu và cặp đèn', en: 'Wine & Pair of Candles Tray' },
      { num: 5, vi: 'Mâm bánh phu thê', en: 'Bánh Phu Thê (Husband & Wife Cakes)' },
      { num: 6, vi: 'Mâm bánh cốm', en: 'Bánh Cốm (Green Rice Cakes)' },
      { num: 7, vi: 'Mâm xôi', en: 'Sticky Rice Tray (Mâm Xôi)' }
    ],
    brideHouse: {
      title: { en: 'Part 1: Lễ Hỏi & Lễ Vu Quy — Bride’s Home', vi: 'Phần 1: Lễ Hỏi & Lễ Vu Quy — Nhà Gái' },
      time: '9:00 – 10:00 AM (Depart 9:05 AM)',
      address: '29 Dương Văn An, P. Bình Trưng, TP. HCM',
      gateReception: {
        en: [
          'Near auspicious hour, Groom’s procession lines up in order: Grandparents → Parents → Groom → Tray bearers → Family members.',
          'Bride’s family comes out to welcome Groom’s family in front of the gate.',
          'Groom’s chief rep (chủ hôn) & groomsman bring the wine tray to the gate, deliver a brief request to enter, and state the time. Bride’s rep drinks 1 cup of wine to accept, then Groom’s chief rep invites the whole Groom’s family inside.',
          'Groom’s tray bearers hand the 07 gift trays to Bride’s tray bearers at the gate while both families watch from the courtyard.',
          'After tray handover & photos, both families enter the house per Bride’s family seating.'
        ],
        vi: [
          'Khi gần đến giờ lành, đoàn Nhà Trai theo thứ tự: Ông Bà → Cha mẹ → Chú rể → Đội bưng quả → Thành viên gia đình tiến vào nhà gái.',
          'Gia đình nhà gái ra chào đón nhà trai trước cổng.',
          'Đại diện Họ nhà trai (chủ hôn) và phù rể mang khay rượu đến trước cổng nhà gái, phát biểu ngắn xin dâu và trình thời gian để Họ nhà trai vào. Đại diện Nhà gái uống 1 ly rượu chấp thuận; sau đó chủ hôn nhà trai ra mời toàn bộ gia đình nhà trai tiến vào.',
          'Đội bưng quả nhà trai trao lễ vật cho đội bưng quả nhà gái trước cổng. Cả hai họ đứng trong sân xem trao quả.',
          'Hoàn tất trao quả, chụp hình, cả hai họ tiến vào trong nhà theo sự sắp xếp của nhà gái.'
        ]
      },
      steps: [
        {
          id: 'tc-b1', num: 1,
          ritual: { en: 'Opening Introduction (Groom’s Side First)', vi: 'Giới thiệu (Đại diện nhà trai trước)' },
          speaker: { en: 'Groom’s Rep (Bác)', vi: 'Đại diện nhà trai (Bác)' },
          summary: { en: 'Introduce Groom’s family, announce Dec 25, 2026 (17/12 Bính Ngọ) Lễ Hỏi & Lễ Xin Dâu for Hoàng Minh & Phương Thy, and introduce attending Groom’s family members.', vi: 'Chào hai họ, tuyên bố tổ chức lễ hỏi & lễ xin dâu ngày 25/12/2026 (17/12 Bính Ngọ) cho Hoàng Minh & Phương Thy, giới thiệu thành phần tham dự họ nhà trai.' },
          quote: '“Kính thưa quý Ông, Quý Bà, Đại diện hai bên Gia đình. Tôi là …., là Bác của cháu Hoàng Minh. Hôm nay là ngày 25 tháng 12 năm 2026 nhằm ngày 17 tháng 12 năm Bính Ngọ, được sự thống nhất và đồng ý của 2 bên gia đình, chúng tôi xin tổ chức lễ hỏi và lễ xin dâu của Gia đình chúng tôi cho 2 con, cháu chúng tôi là Hoàng Minh và Phương Thy. Trước khi vào buổi lễ, tôi xin trân trọng giới thiệu về thành phần tham dự buổi lễ ngày hôm nay của họ nhà trai…”'
        },
        {
          id: 'tc-b2', num: 2,
          ritual: { en: 'Bride’s Family Welcome & Introductions', vi: 'Giới thiệu thành phần tham dự (Nhà gái)' },
          speaker: { en: 'Bride’s Rep (Cậu Tuấn)', vi: 'Đại diện nhà gái (Cậu Tuấn)' },
          summary: { en: 'Uncle Tuấn welcomes Groom’s family, introduces Bride’s family members, and invites Groom’s side to state their purpose and present the gift trays.', vi: 'Cậu Tuấn đón tiếp nhà trai, giới thiệu thành viên nhà gái tham dự, và mời nhà trai trình bày lý do & giới thiệu lễ vật.' },
          quote: '“Tôi tên là Tuấn là Cậu của cháu Phương Thy, đại diện Họ nhà gái. Nhà gái rất vui mừng đón tiếp nhà Trai và toàn thể gia đình tham dự buổi lễ hỏi và lễ Vu Quy của 2 con, cháu chúng tôi là Hoàng Minh và Phương Thy. Tôi cũng xin giới thiệu thành viên nhà gái tham dự buổi lễ hôm nay gồm có… Sau đây, Chúng tôi xin mời nhà trai, trình bày lý do và giới thiệu lễ vật.”'
        },
        {
          id: 'tc-b3', num: 3,
          ritual: { en: 'Present 07 Gift Trays & Tiền Nạp Tài', vi: 'Trao Mâm quả & tiền nạp tài' },
          speaker: { en: 'Groom’s Rep', vi: 'Đại diện nhà trai' },
          summary: { en: 'Pour wine, present the 07 gift trays (Dragon fruit, Phoenix betel/areca, Oolong tea, Wine & candles, Bánh phu thê, Bánh cốm, Xôi) + tiền nạp tài (dowry contribution), and invite Bride’s parents to accept.', vi: 'Rót rượu trình bày lý do, giới thiệu 07 mâm quả + trao tiền nạp tài cảm ơn công lao nuôi dưỡng, mời uống ly rượu lễ và mời Ba mẹ Phương Thy lên nhận lễ.' },
          quote: '“Sau một thời gian tìm hiểu và yêu nhau, được sự đồng ý của 2 bên gia đình, và hôm nay, nhân ngày lành tháng tốt gia đình nhà trai chúng tôi đến đây có chuẩn bị lễ vật xin được hỏi cưới và đón cháu Phương Thy về làm dâu thảo bên gia đình chúng tôi. Sính lễ gồm 07 mâm quả… Và sau cùng nhà trai trao tiền nạp tài cho nhà gái thay cho lời cảm ơn công lao nuôi dưỡng Phương Thy trở thành con dâu ngoan hiền của gia đình chúng tôi. Nếu gia đình nhà gái đồng ý tiếp nhận lễ thì xin mời uống ly rượu lễ từ gia đình chúng tôi. Tôi xin mời Đại diện Nhà gái tiếp nhận lễ và mời Ba mẹ Phương Thy cùng lên nhận lễ từ nhà trai.”'
        },
        {
          id: 'tc-b4', num: 4,
          ritual: { en: 'Accept Gift Trays', vi: 'Tiếp nhận Mâm lễ' },
          speaker: { en: 'Bride’s Rep & Bride’s Parents', vi: 'Đại diện nhà gái & Ba mẹ cô dâu' },
          summary: { en: 'Bride’s rep formally accepts the trays & consents to the marriage; Bride’s parents step up to receive the trays.', vi: 'Nhà gái cảm ơn, tiếp nhận mâm lễ và đồng ý hôn sự; Ba mẹ Phương Thy lên tiếp nhận mâm lễ nhà trai.' },
          quote: '“Gia đình chúng tôi xin cám ơn Nhà trai và xin tiếp nhận mâm lễ và đồng ý cho Cháu Phương Thy về làm con dâu Gia đình Anh Chị và Hoàng Minh là con rể của chúng tôi.”'
        },
        {
          id: 'tc-b5', num: 5,
          ritual: { en: 'Request to Bring Out the Bride', vi: 'Mời cô dâu ra mắt hai họ' },
          speaker: { en: 'Groom’s Rep', vi: 'Đại diện nhà trai' },
          summary: { en: 'Thank Bride’s family for accepting and ask permission to bring Phương Thy out to meet both families.', vi: 'Cảm ơn sự chấp nhận của nhà gái; xin phép được đưa cháu Phương Thy trình diện quan viên 2 họ.' }
        },
        {
          id: 'tc-b6', num: 6,
          ritual: { en: 'Bride Enters & Bouquet Handover', vi: 'Cô dâu ra mắt' },
          speaker: { en: 'Bride’s Mom & Groom', vi: 'Mẹ cô dâu & Chú rể' },
          summary: { en: 'Bride’s mother escorts Thy down from her room to Minh to greet both families. Groom hands wedding bouquet to Bride.', vi: 'Mẹ cô dâu lên phòng đưa cô dâu xuống trao cho chú rể và ra mắt gia đình hai họ. Chú rể trao hoa cho cô dâu.' }
        },
        {
          id: 'tc-b7', num: 7,
          ritual: { en: 'Wedding Ring Exchange', vi: 'Trao nhẫn cưới' },
          speaker: { en: 'Bride & Groom', vi: 'Cô dâu chú rể' },
          alert: { en: '★ Groom’s mother holds the wedding rings!', vi: '★ Lưu ý: Nhẫn cưới mẹ chú rể giữ!' },
          summary: { en: 'Hoàng Minh & Phương Thy exchange wedding rings and promise to love and care for each other for life.', vi: 'Hoàng Minh và Phương Thy trao nhẫn cưới và hứa hẹn sẽ yêu thương, chăm sóc nhau trọn đời.' }
        },
        {
          id: 'tc-b8', num: 8,
          ritual: { en: 'Jewelry Gift for the Bride', vi: 'Trao nữ trang cho cô dâu' },
          speaker: { en: 'Groom’s Mom, Bride & Groom', vi: 'Mẹ chú rể, CD CR' },
          summary: { en: 'Groom’s mother gifts the jewelry set to Thy to welcome her into the family and bless the marriage.', vi: 'Mẹ chú rể trao bộ trang sức tặng con dâu, chào đón con về làm dâu và chúc hôn nhân hai con hạnh phúc viên mãn.' }
        },
        {
          id: 'tc-b9', num: 9,
          ritual: { en: 'Couple Serves Tea to Both Families', vi: 'Cô dâu chú rể chào hai họ (Mời trà)' },
          speaker: { en: 'Bride & Groom', vi: 'Cô dâu, chú rể' },
          summary: { en: 'Pour and serve tea to both families: Groom serves Bride’s side; Bride serves Groom’s side.', vi: 'Rót trà mời gia đình hai bên: chú rể mời nhà gái, cô dâu mời nhà trai.' }
        },
        {
          id: 'tc-b10', num: 10,
          ritual: { en: 'Betel & Areca Offering Ritual', vi: 'Nghi thức dâng trầu cau' },
          speaker: { en: 'Bride & Groom', vi: 'Cô dâu, chú rể' },
          alert: { en: '★ Bride takes 3 betel leaves (3 lá trầu) · Groom breaks 3 areca nuts (3 trái cau) · Bring the pair of candles (cặp đèn) too!', vi: '★ Cô dâu lấy 3 lá trầu · Chú rể bẻ 3 trái cau · Lúc này mang luôn cặp đèn!' },
          summary: { en: 'Bride’s chief rep invites the couple to prepare betel & areca on a small dish and bring it upstairs to the altar along with the pair of candles.', vi: 'Chủ hôn nhà gái mời CDCR thực hiện nghi thức bẻ trầu cau để vào đĩa nhỏ và mang lên bàn thờ trên tầng để dâng (mang luôn cặp đèn).' }
        },
        {
          id: 'tc-b11', num: 11,
          ritual: { en: 'Incense & Candles at Ancestral Altar', vi: 'Thắp hương và lên đèn bàn thờ Gia tiên' },
          speaker: { en: 'Bride’s Rep', vi: 'Đại diện nhà gái' },
          summary: { en: 'Both sets of parents, chief rep, and couple go upstairs to light incense & candles before the ancestral altar.', vi: 'Mời Ba mẹ cô dâu, ba mẹ chú rể, chủ hôn cùng CDCR lên tầng thờ thắp hương trước bàn thờ Gia tiên.' },
          quote: '“Sau đây xin mời Ba mẹ cô dâu, ba mẹ chú rể, chủ hôn cùng cô dâu và chú rể cùng lên tầng thờ để thắp hương trước bàn thờ Gia tiên mong sự chứng giám và phù hộ của Ông bà tổ tiên cho hai con về chung một nhà. Xin mời.”'
        },
        {
          id: 'tc-b12', num: 12,
          ritual: { en: 'Return-Tray Prep (Lại Quả)', vi: 'Trả quả (Lại quả)' },
          speaker: { en: 'OB Team', vi: 'OB team' },
          alert: { en: '★ Keep Dragon & Phoenix trays intact!', vi: '★ Mâm rồng phụng để nguyên lại!' },
          summary: { en: 'Trays are brought inside to prepare the return-gift portion (lại quả). Dragon & Phoenix trays stay untouched.', vi: 'Lúc này quả sẽ được mang vào bên trong để tiến hành lại quả (Mâm rồng phụng để nguyên lại).' }
        },
        {
          id: 'tc-b13', num: 13,
          ritual: { en: 'Bride’s Parents Present Dowry Gifts', vi: 'Ba mẹ cô dâu trao quà hồi môn' },
          speaker: { en: 'Bride’s Rep', vi: 'Đại diện nhà gái' },
          summary: { en: 'Invite Bride’s parents to present dowry gifts to Thy and Minh.', vi: 'Xin mời Ba mẹ cô dâu trao quà hồi môn cho CD và CR.' }
        },
        {
          id: 'tc-b14', num: 14,
          ritual: { en: 'Relatives’ Blessings & Gifts', vi: 'Người Thân Chúc Phúc & Trao Quà' },
          speaker: { en: 'Bride’s Rep', vi: 'Đại diện nhà gái' },
          summary: { en: 'Call relatives in order: Grandmothers (Bà Nội, Bà Ngoại) → Uncles & Aunts (Bác, Cô, Chú) → Maternal Aunts/Uncles & Siblings (Cậu, Dì, Anh chị).', vi: 'Mời theo thứ tự: Bà Nội, Bà Ngoại → các Bác, Cô, Chú → các Cậu, Dì, Anh chị.' }
        },
        {
          id: 'tc-b15', num: 15,
          ritual: { en: 'Procession Announcement & Closing at Bride’s Home', vi: 'Rước dâu & Kết lễ' },
          speaker: { en: 'Groom’s Rep → Bride’s Rep', vi: 'Nhà trai → Nhà gái' },
          summary: { en: 'Groom’s family thanks Bride’s family and asks to head back first to prepare to welcome the Bride for Lễ Tân Hôn. Bride’s side thanks everyone.', vi: 'Nhà trai cảm ơn sự đón tiếp chu đáo, xin phép về trước chuẩn bị đón Cô dâu & nhà gái làm Lễ Tân Hôn. Nhà gái cảm ơn hai họ & quan khách.' }
        },
        {
          id: 'tc-b16', num: 16,
          ritual: { en: 'Tray Return & Red Envelopes (Lì Xì Trả Duyên)', vi: 'Lì xì trả duyên' },
          speaker: { en: 'Bride & Groom', vi: 'Cô dâu chú rể' },
          summary: { en: 'Bridesmaids line up at the floral gate facing groomsmen to return the trays; Minh & Thy hand out red envelopes (lì xì trả duyên) to all tray bearers and take photos.', vi: 'Dàn bưng quả nữ bê mâm quả đứng xếp hàng trước cổng hoa đối diện bưng quả nam (như lúc đầu) để trả quả. CDCR cùng lì xì trả duyên cho các bạn bưng quả và chụp hình.' }
        },
        {
          id: 'tc-b17', num: 17,
          ritual: { en: 'Return-Gift Tray (Mâm Đáp Lễ)', vi: 'Mâm đáp lễ' },
          speaker: { en: 'Khôi', vi: 'Khôi' },
          alert: { en: '★ Khôi brings mâm đáp lễ with Bride’s convoy to Minh’s home.', vi: '★ Khôi phụ trách mang mâm đáp lễ theo họ nhà gái sang nhà trai.' },
          summary: { en: 'Khôi is in charge of carrying the mâm đáp lễ with the Bride’s side to the Groom’s home.', vi: 'Khôi phụ trách mang mâm đáp lễ theo họ nhà gái sang nhà trai.' }
        }
      ]
    },
    groomHouse: {
      title: { en: 'Part 2: Lễ Tân Hôn — Groom’s Home', vi: 'Phần 2: Lễ Tân Hôn — Nhà Trai' },
      time: '10:30 – 11:00 AM',
      address: 'Apt 3710, Landmark 3, Vinhomes Central Park',
      convoy: {
        en: [
          '1. Groom’s family departs first — GROOM STAYS BEHIND! (Remember: bring the wine tray back to place on the family table to continue the ceremony at Groom’s home!)',
          '2. Bride’s convoy departs 10 minutes later: Couple’s car leads the convoy, followed by Bride’s family vehicles to Landmark 3.'
        ],
        vi: [
          '1. Đoàn nhà trai di chuyển về trước — CHÚ RỂ Ở LẠI! (Lưu ý: Khay rượu mang về được để bàn họ để tiếp tục làm lễ tại nhà trai!)',
          '2. Đoàn nhà gái di chuyển sau 10 phút: Xe dâu rể dẫn đoàn, tiếp theo là xe đoàn nhà gái cùng di chuyển về địa chỉ nhà trai.'
        ]
      },
      returnTray: { en: 'Bride’s Return Tray: Tea & wine, fruit, and cakes (Mâm trà rượu, trái cây và bánh)', vi: 'Mâm lễ đưa dâu nhà gái: Mâm trà rượu, trái cây và bánh' },
      steps: [
        {
          id: 'tc-g1', num: 1,
          ritual: { en: 'Welcome Bride’s Family', vi: 'Đón nhà gái' },
          speaker: { en: 'Groom’s Rep', vi: 'Đại diện nhà trai' },
          summary: { en: 'Invite both families and guests to be seated and serve tea & refreshments.', vi: 'Nhà trai mời hai họ và khách an vị, tiếp trà nước cho hai họ và khách mời.' }
        },
        {
          id: 'tc-g2', num: 2,
          ritual: { en: 'Bride Handover Ceremony (Lễ Đưa Dâu)', vi: 'Lễ đưa dâu' },
          speaker: { en: 'Bride’s Rep', vi: 'Đại diện nhà gái' },
          summary: { en: 'Present Bride’s customary tray (tea & wine, fruit, and cakes), entrust Phương Thy to the Groom’s family, and invite Groom’s side to drink the acceptance wine.', vi: 'Trình mâm lễ đưa dâu (Mâm trà rượu, trái cây và bánh), gửi gắm Phương Thy về làm dâu và mời Nhà trai uống ly rượu tiếp nhận lễ.' },
          quote: '“Kính thưa Họ nhà Trai, Họ nhà gái xin trình mâm lễ đưa dâu theo phong tục gồm: Mâm trà rượu, trái cây và bánh. Để đáp lại tấm chân tình của Nhà trai, chúng tôi đưa con, cháu là Phương Thy làm dâu, rất mong được sự thương yêu và hướng dẫn, dạy dỗ thêm cho cháu có cuộc sống ấm áp, hạnh phúc bên Gia đình chồng. Xin mời Nhà trai uống ly rượu tiếp nhận lễ.”'
        },
        {
          id: 'tc-g3', num: 3,
          ritual: { en: 'Accept Bride’s Tray', vi: 'Nhận lễ từ nhà gái' },
          speaker: { en: 'Groom’s Rep', vi: 'Đại diện nhà trai' },
          summary: { en: 'Thank Bride’s family and formally accept the tray.', vi: 'Cảm ơn và tiếp nhận mâm lễ từ nhà gái.' },
          quote: '“Chân thành cảm ơn Nhà gái. Nhà trai xin tiếp nhận lễ.”'
        },
        {
          id: 'tc-g4', num: 4,
          ritual: { en: 'Ancestral Altar Ceremony (Groom’s Home)', vi: 'Lễ Gia Tiên (Nhà trai)' },
          speaker: { en: 'Groom’s Rep', vi: 'Đại diện nhà trai' },
          summary: { en: 'Invite both sets of parents, chief rep, and couple upstairs to light incense at the Groom’s ancestral altar.', vi: 'Mời Ba mẹ cô dâu, ba mẹ chú rể, chủ hôn cùng CDCR lên tầng thờ thắp hương bàn thờ Gia tiên nhà trai.' },
          quote: '“Kính thưa quý Ông, Quý Bà, Đại diện hai bên Gia đình. Sau đây tôi xin mời Ba mẹ cô dâu, ba mẹ chú rể, chủ hôn cùng cô dâu và chú rể cùng lên tầng thờ để thắp hương trước bàn thờ Gia tiên chứng giám và phù hộ cho hai con về chung một nhà.”'
        },
        {
          id: 'tc-g5', num: 5,
          ritual: { en: 'Tea Offering to Both Families', vi: 'Lễ ra mắt hai họ (Mời trà)' },
          speaker: { en: 'Bride & Groom', vi: 'Cô dâu chú rể' },
          summary: { en: '1. Serve tea to both sets of parents → 2. Serve tea to both families by seating order → 3. Serve tea to guests.', vi: '1. CDCR mời trà Ba Mẹ 2 nhà → 2. Mời trà lần lượt theo vị trí hai họ ngồi → 3. Mời trà khách mời.' }
        },
        {
          id: 'tc-g6', num: 6,
          ritual: { en: 'Relatives’ Blessings & Gifts', vi: 'Người Thân Chúc Phúc & Trao Quà' },
          speaker: { en: 'Groom’s Rep', vi: 'Đại diện nhà trai' },
          summary: { en: 'Invite Groom’s relatives in order from eldest to youngest to offer blessings and gifts to the couple.', vi: 'Mời lần lượt người thân trong gia đình lên chúc phúc và trao quà cho CDCR theo trình tự từ người lớn đến nhỏ.' }
        },
        {
          id: 'tc-g7', num: 7,
          ritual: { en: 'Closing Remarks & Lunch Invitation', vi: 'Phát biểu kết thúc, mời tiệc trưa' },
          speaker: { en: 'Groom’s Rep → Bride’s Rep', vi: 'Nhà trai → Nhà gái' },
          summary: { en: 'Groom’s rep thanks everyone and invites both families & guests to lunch at Landmark Tower (Floor 66). Bride’s rep thanks Groom’s family for the warm welcome.', vi: 'Nhà trai cảm ơn và mời quan viên hai họ & quý khách dùng bữa trưa tại Landmark Tower (Tầng 66). Nhà gái cảm ơn sự đón tiếp chu đáo.' },
          quote: 'Nhà trai: “Tôi thay mặt Nhà trai cảm ơn Nhà gái và quý khách đã đến và tham dự lễ Tân hôn của 2 con, cháu chúng tôi. Kính chúc sức khỏe, hạnh phúc hai họ và quý khách mời. Và sau đây, xin mời quan viên 2 họ và quý khách dùng bữa trưa tại Landmark Tower, Tầng 66.” · Nhà gái: “Xin cảm ơn nhà trai đã đón tiếp chu đáo, kính chúc toàn thể quý vị sức khỏe hạnh phúc.”'
        }
      ]
    }
  }
};
