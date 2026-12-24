window.GAMEDAY_DATA = {
  eventDateISO: '2026-12-25',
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
      searchPlaceholder: 'Fast search: table D4, Penny, Bewitched, overtime, Anh Thư, 188M, saxo...',
      tabs: [
        { id: 'timeline', icon: '⚡', short: 'Timeline', label: 'Run of Show' },
        { id: 'music', icon: '🎵', short: 'Music', label: 'Music & Cues' },
        { id: 'floor', icon: '🗺️', short: 'Tables', label: 'Floor Plan (33)' },
        { id: 'menus', icon: '🍽️', short: 'Menus', label: 'Menus & Drinks' },
        { id: 'budget', icon: '💰', short: 'Bill', label: 'Final Bill' },
        { id: 'ops', icon: '📞', short: 'Ops', label: 'Contacts & Ops' }
      ],
      phases: [
        { id: 'all', label: 'Full Day' },
        { id: 'morning', label: 'Morning Tea (7:30–1:30)' },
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
      noHits: 'No matches found. Try "D4", "Penny", "saxo", "overtime", "corkage", or "188".',
      jumpToTab: 'Open in tab →',
      copiedToast: 'Copied to clipboard'
    },
    vi: {
      eyebrow: '25/12/2026 · GEM CENTER · SẢNH CASTOR 4 (LẦU 5)',
      title: 'Bảng Điều Hành Ngày Cưới',
      searchPlaceholder: 'Tìm nhanh: bàn D4, Penny, Bewitched, overtime, Anh Thư, 188tr, saxo...',
      tabs: [
        { id: 'timeline', icon: '⚡', short: 'Lịch', label: 'Lịch Trình' },
        { id: 'music', icon: '🎵', short: 'Nhạc', label: 'Âm Nhạc & Cue' },
        { id: 'floor', icon: '🗺️', short: 'Sơ Đồ', label: 'Sơ Đồ 33 Bàn' },
        { id: 'menus', icon: '🍽️', short: 'Thực Đơn', label: 'Thực Đơn & Nước' },
        { id: 'budget', icon: '💰', short: 'Thanh Toán', label: 'Quyết Toán' },
        { id: 'ops', icon: '📞', short: 'Liên Hệ', label: 'Liên Hệ & Ops' }
      ],
      phases: [
        { id: 'all', label: 'Cả Ngày' },
        { id: 'morning', label: 'Lễ Gia Tiên (7:30–13:30)' },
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
      noHits: 'Không tìm thấy. Thử "D4", "Penny", "saxo", "overtime", "rượu", hoặc "188".',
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
      id: 'tl-tea-gather',
      phase: 'morning',
      startMin: 450,
      endMin: 540,
      time: '7:30 – 9:00 AM',
      critical: true,
      title: { en: '★ Tea Ceremony Gather, Photos & Walkthrough', vi: '★ Tập Trung Lễ Gia Tiên, Chụp Hình & Ôn Nghi Lễ' },
      bullets: {
        en: [
          '7:30 AM sharp — Groomsmen at Minh’s Apt (Apt 3710, Landmark 3, Vinhomes Central Park); Bridesmaids at Thy’s home (29 Dương Văn An, Bình Trưng).',
          '7:30–9:00 AM: Getting-ready photos in traditional outfits, hanging out, and walking through ceremony steps.',
          '09:00 AM (GEM): Orange Blossom borrows 33 nametag stands from GEM to stick table labels.'
        ],
        vi: [
          '7:30 đúng giờ — Phù rể tại căn hộ Minh (Căn 3710, Landmark 3, Vinhomes Central Park); Phù dâu tại nhà Thy (29 Dương Văn An, P. Bình Trưng).',
          '7:30–9:00: Chụp hình trang phục truyền thống, trò chuyện và ôn lại các bước nghi lễ.',
          '09:00 (tại GEM): Agency mượn 33 cây nametag của GEM để dán tên bàn.'
        ]
      },
      owners: ['G&B', 'Wedding Party', 'OB Team']
    },
    {
      id: 'tl-tea-depart',
      phase: 'morning',
      startMin: 545,
      endMin: 560,
      time: '9:05 AM',
      critical: true,
      title: { en: '★ Groomsmen Depart for Thy’s Home', vi: '★ Nhà Trai Xuất Phát Sang Nhà Thy' },
      bullets: {
        en: ['Strictly on time for auspicious hour — groomsmen leave Landmark 3 for 29 Dương Văn An.'],
        vi: ['Đúng giờ đẹp — nhà trai rời Landmark 3 sang 29 Dương Văn An.']
      },
      owners: ['Groom', 'Groomsmen', 'Groom Family']
    },
    {
      id: 'tl-tea-thy',
      phase: 'morning',
      startMin: 560,
      endMin: 645,
      time: '9:20 – 10:45 AM',
      title: { en: 'Tea Ceremony & Photos at Thy’s Home', vi: 'Lễ Gia Tiên & Chụp Hình tại Nhà Gái' },
      bullets: {
        en: ['Mâm quả gift-tray exchange, traditional tea ceremony, and family/wedding-party photos at Thy’s home.'],
        vi: ['Trao nhận mâm quả, nghi lễ gia tiên và chụp hình gia đình tại nhà Thy.']
      },
      owners: ['Both Families', 'G&B', 'Wedding Party']
    },
    {
      id: 'tl-tea-minh',
      phase: 'morning',
      startMin: 645,
      endMin: 690,
      time: '10:45 – 11:30 AM',
      critical: true,
      title: { en: '★ Final Ceremony at Minh’s Home', vi: '★ Lễ Cuối tại Nhà Trai' },
      bullets: {
        en: ['Strictly on time — entire party heads to Minh’s home (Landmark 3, Apt 3710) for the final ceremony.'],
        vi: ['Đúng giờ đẹp — cả đoàn di chuyển sang nhà Minh (Landmark 3, Căn 3710) làm lễ cuối.']
      },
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
          '2:00 – 3:00 PM: Groom makeup & hair at home.',
          '2:30 PM: Photo & video team arrives.'
        ],
        vi: [
          '13:30 – 15:30: Cô dâu makeup, thay đồ tại GEM → lên sân thượng chụp vài tấm.',
          '14:00 – 15:00: Chú rể makeup và làm tóc ở nhà.',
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
      title: { en: 'Groom Arrives at GEM (3:00 PM) → First Look & Private Vows', vi: 'Chú Rể tới GEM (15:00) → First Look & Private Vows' },
      bullets: {
        en: [
          '3:00 PM: Groom arrives at GEM Center → solo portraits first (note: tight transition from 2:00–3:00 PM hair/makeup at home!).',
          '4:30 – 5:15 PM: First Look + Private Vows on stage (GEM cleared center-stage setup for 30 min starting 4:30 PM).'
        ],
        vi: [
          '15:00: Chú rể có mặt tại GEM → chụp hình một mình trước (lưu ý sát giờ makeup 14:00–15:00 ở nhà!).',
          '16:30 – 17:15: First Look + Private Vows trên sân khấu (GEM hỗ trợ 30 phút không setup khu trung tâm từ 16:30).'
        ]
      },
      owners: ['G&B', 'Photo/Video', 'GEM', 'OB Team']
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
          'Family photos & guest arrival photos at backdrop + photobooth.',
          'Screens loop: Pre-wedding slideshow + Friends/Family slideshow + Quỳnh’s dance clip.',
          'Reminder: Tell GEM captain when you want the 2.5h drink package clock to start!'
        ],
        vi: [
          'Chụp hình gia đình và đón khách tại backdrop + photobooth.',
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
          'HARD OUT 10:00 PM: Overtime at GEM after 22:00 is 48,000,000++/hour! Settle remaining balance (188,919,170 VND + incidentals) at GEM right after.'
        ],
        vi: [
          'MC thông báo mở sàn khiêu vũ cho mọi người + hoạt động gói hoa mang về.',
          'Playlist Spotify: Wedding Social Dance — KHÔNG SHUFFLE, phát từ bài đầu tiên!',
          'Sau 21:30: Tung hoa cưới (Tùy chọn).',
          'CHỐT SẢNH 22:00: Phí overtime sau 22:00 là 48.000.000++/giờ! Thanh toán phần còn lại (188.919.170 VNĐ + phát sinh) tại GEM ngay sau tiệc.'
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
  // All 33 tables matching exact Castor 4 PDF geometry (SVG viewBox 0 0 640 540)
  tables: [
    // Col A (6 tables)
    { id: 'A1', col: 'A', x: 64, y: 118, shape: 'rect' },
    { id: 'A2', col: 'A', x: 64, y: 174, shape: 'rect' },
    { id: 'A3', col: 'A', x: 64, y: 230, shape: 'rect' },
    { id: 'A4', col: 'A', x: 64, y: 286, shape: 'rect' },
    { id: 'A5', col: 'A', x: 64, y: 342, shape: 'rect' },
    { id: 'A6', col: 'A', x: 64, y: 398, shape: 'rect' },
    // Col B (7 tables)
    { id: 'B1', col: 'B', x: 152, y: 98, shape: 'rect' },
    { id: 'B2', col: 'B', x: 152, y: 150, shape: 'rect' },
    { id: 'B3', col: 'B', x: 152, y: 202, shape: 'rect' },
    { id: 'B4', col: 'B', x: 152, y: 254, shape: 'rect' },
    { id: 'B5', col: 'B', x: 152, y: 306, shape: 'rect' },
    { id: 'B6', col: 'B', x: 152, y: 358, shape: 'rect' },
    { id: 'B7', col: 'B', x: 152, y: 410, shape: 'rect' },
    // Col C (4 tables, C2 VIP round)
    { id: 'C1', col: 'C', x: 244, y: 202, shape: 'rect' },
    { id: 'C2', col: 'C', x: 244, y: 262, shape: 'round', vip: true },
    { id: 'C3', col: 'C', x: 244, y: 322, shape: 'rect' },
    { id: 'C4', col: 'C', x: 244, y: 382, shape: 'rect' },
    // Col D (4 tables, D2 VIP round, D3 TBD allergy, D4 1 No-Pork + 1 Veg)
    { id: 'D1', col: 'D', x: 396, y: 202, shape: 'rect' },
    { id: 'D2', col: 'D', x: 396, y: 262, shape: 'round', vip: true },
    {
      id: 'D3', col: 'D', x: 396, y: 322, shape: 'rect',
      special: 'tbd',
      notes: {
        en: ['TBD with GEM (D3 or E6): Penny — Shellfish allergy (Set Menu 03)', 'TBD with GEM (D3 or E6): Jamie — Gluten + Soy + Walnut allergy (Set Menu 04)'],
        vi: ['Chờ chốt vị trí với GEM (D3 hoặc E6): Penny — Dị ứng hải sản có vỏ (Set Menu 03)', 'Chờ chốt vị trí với GEM (D3 hoặc E6): Jamie — Dị ứng gluten + đậu nành + óc chó (Set Menu 04)']
      }
    },
    {
      id: 'D4', col: 'D', x: 396, y: 382, shape: 'rect',
      special: 'confirmed',
      tags: ['halal', 'veg'],
      notes: {
        en: ['1 × Set Menu 02 — No Pork / Halal (no pork, pork paste, pork seasoning/bone)', '1 × Menu Chay — Vegetarian'],
        vi: ['1 × Set Menu 02 — Không Heo / Halal (không thịt heo, paste heo, hạt nêm/xương heo)', '1 × Menu Chay']
      }
    },
    // Col E (6 tables, E1 VIP round, E6 TBD allergy)
    { id: 'E1', col: 'E', x: 488, y: 118, shape: 'round', vip: true },
    { id: 'E2', col: 'E', x: 488, y: 174, shape: 'rect' },
    { id: 'E3', col: 'E', x: 488, y: 230, shape: 'rect' },
    { id: 'E4', col: 'E', x: 488, y: 286, shape: 'rect' },
    { id: 'E5', col: 'E', x: 488, y: 342, shape: 'rect' },
    {
      id: 'E6', col: 'E', x: 488, y: 398, shape: 'rect',
      special: 'tbd',
      notes: {
        en: ['TBD with GEM (D3 or E6): Penny — Shellfish allergy (Set Menu 03)', 'TBD with GEM (D3 or E6): Jamie — Gluten + Soy + Walnut allergy (Set Menu 04)'],
        vi: ['Chờ chốt vị trí với GEM (D3 hoặc E6): Penny — Dị ứng hải sản có vỏ (Set Menu 03)', 'Chờ chốt vị trí với GEM (D3 hoặc E6): Jamie — Dị ứng gluten + đậu nành + óc chó (Set Menu 04)']
      }
    },
    // Col F (6 tables, F4 1 Veg)
    { id: 'F1', col: 'F', x: 576, y: 118, shape: 'rect' },
    { id: 'F2', col: 'F', x: 576, y: 174, shape: 'rect' },
    { id: 'F3', col: 'F', x: 576, y: 230, shape: 'rect' },
    {
      id: 'F4', col: 'F', x: 576, y: 286, shape: 'rect',
      special: 'confirmed',
      tags: ['veg'],
      notes: {
        en: ['1 × Menu Chay — Vegetarian'],
        vi: ['1 × Menu Chay']
      }
    },
    { id: 'F5', col: 'F', x: 576, y: 342, shape: 'rect' },
    { id: 'F6', col: 'F', x: 576, y: 398, shape: 'rect' }
  ],
  menus: [
    {
      id: 'menu-std',
      badge: { en: '×305 Guests · Standard', vi: '×305 Khách · Tiêu chuẩn' },
      badgeTone: 'sage',
      title: { en: 'Set Menu 01 — Standard', vi: 'Set Menu 01 — Tiêu Chuẩn' },
      price: '1,275,000++ / guest',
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
      price: '1,275,000++ / guest',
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
      price: '1,275,000++ / guest',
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
      price: '1,275,000++ / guest',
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
      price: '1,090,000++ / guest',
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
      price: '600,000++ / child',
      courses: [
        'Cánh Gà – Khoai Tây Chiên (Chicken Wings & Fries)',
        'Mì Ý Xốt Bò Bằm (Spaghetti Bolognese)'
      ]
    }
  ],
  bill: {
    sectionA: [
      { item: 'Set Menu Portion - Mặn (305 std + 3 allergy)', unit: 'Guest', qty: 308, rate: 1275000, total: 392700000 },
      { item: 'Set Menu Portion - Chay', unit: 'Guest', qty: 2, rate: 1090000, total: 2180000 },
      { item: 'Menu Kid', unit: 'Child', qty: 5, rate: 600000, total: 3000000 },
      { item: 'Thuê module (Stage modules)', unit: 'Unit', qty: 9, rate: 500000, total: 4500000 },
      { item: 'Phí mở rộng sảnh (Hall expansion)', unit: 'Guest', qty: 15, rate: 600000, total: 9000000 }
    ],
    subtotalA: 411380000,
    svcA: 20569000,
    vatA: 34555920,
    totalA: 466504920,
    sectionB: [
      { item: 'Drinks 2.5h: Soft drinks, water, Heineken 330ml', unit: 'Guest', qty: 310, rate: 455000, total: 141050000 },
      { item: 'Drinks 2.5h: Soft drinks, water (Kids)', unit: 'Child', qty: 5, rate: 260000, total: 1300000 }
    ],
    subtotalB: 142350000,
    svcB: 7117500,
    vatB: 14946750,
    totalB: 164414250,
    contractTotal: 630919170,
    deposit1: 127000000,
    deposit2: 315000000,
    remainingBase: 188919170
  },
  incidentals: [
    { id: 'wine', label: { en: 'Wine Corkage (550k++ / btl)', vi: 'Phí rượu vang mang vào (550k++/chai)' }, base: 550000, vat: 0.10 },
    { id: 'spirits', label: { en: 'Spirits Corkage (825k++ / btl)', vi: 'Phí rượu mạnh mang vào (825k++/chai)' }, base: 825000, vat: 0.10 },
    { id: 'heineken', label: { en: 'Extra Heineken 330ml after 2.5h (75k++)', vi: 'Bia Heineken sau 2,5h (75k++/chai)' }, base: 75000, vat: 0.10 },
    { id: 'pepsi', label: { en: 'Extra Pepsi after 2.5h (50k++)', vi: 'Pepsi sau 2,5h (50k++/lon)' }, base: 50000, vat: 0.10 },
    { id: 'lavie', label: { en: 'Extra Lavie after 2.5h (35k++)', vi: 'Nước suối Lavie sau 2,5h (35k++/chai)' }, base: 35000, vat: 0.10 },
    { id: 'standby', label: { en: 'Standby Guest Meal + Drinks (1,730k++)', vi: 'Khách dự phòng: Ăn + Nước (1.730k++)' }, base: 1730000, vat: 0.09 },
    { id: 'overtime', label: { en: 'Overtime after 22:00 (48M++ / hr)', vi: 'Overtime sau 22:00 (48tr++/giờ)' }, base: 48000000, vat: 0.10 }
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
      en: 'Wrap up by 22:00 sharp to avoid 48,000,000++/hr overtime, then review & settle final GEM balance (188,919,170 VND + incidentals).',
      vi: 'Kết thúc đúng 22:00 để tránh phí overtime 48.000.000++/giờ, sau đó đối chiếu & thanh toán phần còn lại (188.919.170 VNĐ + phát sinh).'
    }
  ]
};
