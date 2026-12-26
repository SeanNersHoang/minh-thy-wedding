/**
 * ============================================================================
 * MINH & THY — WEDDING WEBSITE CONFIGURATION & BILINGUAL CONTENT
 * ============================================================================
 * Edit this single file to customize almost everything on your website:
 *   - Couple info and wedding date
 *   - Payment details (Venmo)
 *   - RSVP email delivery (seannershoang@gmail.com via FormSubmit)
 *   - Engagement hero photos
 *   - Schedule, Travel, Saigon Map pins, Registry funds, and FAQs (EN & VI)
 */

window.WEDDING_DATA = {
  // --------------------------------------------------------------------------
  // 1. CORE SETTINGS (Edit these first!)
  // --------------------------------------------------------------------------
  config: {
    defaultLang: 'en', // 'en' or 'vi'
    // Wedding reception start time in Ho Chi Minh City (UTC+07:00) for the live countdown
    weddingDateISO: '2026-12-25T18:00:00+07:00',

    // Direct RSVP email configuration (sends formatted RSVP emails directly to your inbox):
    // Powered by FormSubmit.co (free, no backend required). On the very first submission
    // from your live site, click "Activate Form" in the confirmation email sent to your inbox.
    rsvp: {
      email: 'seannershoang@gmail.com',
      endpoint: 'https://formsubmit.co/ajax/seannershoang@gmail.com'
    },

    // Standalone Registry / Cash Fund payment details (Venmo):
    // Optional: drop your Venmo QR code into assets/qr/venmo-qr.png
    // and set qrImage to 'assets/qr/venmo-qr.png' (leave '' to show clean details only).
    payments: {
      venmo: {
        enabled: true,
        handle: '@Minh-Hoang-1',
        displayName: 'Minh Hoang & Thy Do',
        lastFourDigits: '', // Optional last 4 digits of phone for Venmo verification
        qrImage: '' // e.g. 'assets/qr/venmo-qr.png'
      }
    }
  },

  // --------------------------------------------------------------------------
  // 2. HERO SLIDESHOW PHOTOS (Starts with Golden Gate Bridge beach shot)
  // --------------------------------------------------------------------------
  photos: [
    {
      src: 'assets/images/hero-3.jpg',
      focalPoint: 'center 34%',
      alt: {
        en: 'Minh and Thy holding hands on the beach with the Golden Gate Bridge behind them',
        vi: 'Minh và Thy nắm tay nhau trên bãi biển với cầu Cổng Vàng phía sau'
      },
      caption: {
        en: 'Baker Beach & the Golden Gate',
        vi: 'Bãi biển Baker & Cầu Cổng Vàng'
      },
      featured: true
    },
    {
      src: 'assets/images/hero-1.jpg',
      focalPoint: 'center 28%',
      alt: {
        en: 'Minh and Thy embracing on the beach at sunset',
        vi: 'Minh và Thy ôm nhau trên bãi biển lúc hoàng hôn'
      },
      caption: {
        en: 'Golden hour by the ocean',
        vi: 'Hoàng hôn bên bờ biển'
      },
      featured: true
    },
    {
      src: 'assets/images/hero-2.jpg',
      focalPoint: 'center 20%',
      alt: {
        en: 'Minh and Thy dancing on the beach at sunset',
        vi: 'Minh và Thy khiêu vũ trên bãi biển lúc hoàng hôn'
      },
      caption: {
        en: 'Always ready for a dance',
        vi: 'Luôn sẵn sàng cho một điệu nhảy'
      },
      featured: true
    },
    {
      src: 'assets/images/hero-4.jpg',
      focalPoint: 'center 22%',
      alt: {
        en: 'Minh and Thy smiling together on the shore',
        vi: 'Minh và Thy mỉm cười bên nhau trên bờ biển'
      },
      caption: {
        en: 'Laughter & ocean breeze',
        vi: 'Tiếng cười và gió biển'
      },
      featured: true
    },
    {
      src: 'assets/images/hero-5.jpg',
      focalPoint: 'center 22%',
      alt: {
        en: 'Minh and Thy engagement portrait by the Golden Gate',
        vi: 'Ảnh đính hôn của Minh và Thy bên cầu Cổng Vàng'
      },
      caption: {
        en: 'December 25, 2026 — Ho Chi Minh City',
        vi: '25 tháng 12, 2026 — TP. Hồ Chí Minh'
      },
      featured: true
    }
  ],

  // --------------------------------------------------------------------------
  // 3. VIETNAM 3-CITY INTERACTIVE TRAVEL GUIDE (SÀI GÒN · HỘI AN · HÀ NỘI)
  // --------------------------------------------------------------------------
  travelCities: [
    {
      id: 'saigon',
      num: '01',
      center: [10.7810, 106.7010],
      zoom: 13,
      name: {
        en: 'Sài Gòn',
        vi: 'Sài Gòn'
      },
      dates: {
        en: 'Dec 25 · Wedding',
        vi: '25/12 · Tiệc Cưới'
      },
      weather: {
        en: '25–31°C · Sunny & Warm',
        vi: '25–31°C · Nắng ấm'
      },
      tagline: {
        en: 'Where the wedding is — great food, coffee shops, and plenty to explore.',
        vi: 'Nơi diễn ra tiệc cưới — nhiều quán ăn ngon, cà phê đẹp và chỗ đi chơi.'
      },
      stayTip: {
        en: 'Tip: Stay in District 1 (closest to GEM Center) or District 3 (quieter, great coffee).',
        vi: 'Mẹo nhỏ: Nên ở Quận 1 (gần GEM Center nhất) hoặc Quận 3 (yên tĩnh, nhiều quán cà phê ngon).'
      },
      guideLink: {
        url: 'https://docs.google.com/document/d/1q3z6RQdZHtirnbLvmnrNyr-yYKcDXlCcfReEBp-4Lk8/edit?tab=t.0#heading=h.dk8ijvteyptw',
        label: {
          en: 'Full Saigon Food & Sightseeing List ↗',
          vi: 'Danh Sách Ăn Chơi Sài Gòn Đầy Đủ ↗'
        }
      },
      places: [
        {
          id: 'sg-gem-center',
          num: 1,
          type: 'venue',
          cat: 'sights',
          pick: false,
          lat: 10.79055,
          lng: 106.70072,
          mapsUrl: 'https://maps.google.com/?cid=8149787302180688878',
          title: {
            en: 'GEM Center (Wedding Venue)',
            vi: 'GEM Center (Tiệc Cưới)'
          },
          tag: {
            en: 'Wedding Venue',
            vi: 'Địa điểm tiệc cưới'
          },
          area: {
            en: 'Đa Kao, District 1',
            vi: 'Đa Kao, Quận 1'
          },
          duration: {
            en: 'Dec 25 · 6:00 – 10:00 PM',
            vi: '25/12 · 18:00 – 22:00'
          },
          address: '8 Đường Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Our reception venue (Castor Hall, 5th Floor) — indoor, air-conditioned, and a quick Grab from downtown.',
            vi: 'Nơi tổ chức tiệc cưới (Sảnh Castor, Lầu 5) — trong nhà có máy lạnh, đi Grab từ trung tâm rất gần.'
          },
          tip: {
            en: 'Leave 15–20 mins early on Christmas night.',
            vi: 'Nên đi sớm 15–20 phút vào tối Giáng sinh.'
          }
        },
        {
          id: 'sg-post-office',
          num: 2,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77988,
          lng: 106.69993,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Saigon+Central+Post+Office',
          title: {
            en: 'Central Post Office, Notre-Dame & Book Street',
            vi: 'Bưu điện Thành phố, Nhà thờ Đức Bà & Đường Sách'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1 hr · Afternoon',
            vi: '1 tiếng · Buổi chiều'
          },
          address: '2 Công xã Paris & Đường Nguyễn Văn Bình, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Classic French-era post office right next to Notre-Dame Cathedral and Book Street — easy walking loop with Independence Palace and Saigon Opera House nearby.',
            vi: 'Bưu điện cổ nổi tiếng ngay cạnh Nhà thờ Đức Bà và Đường Sách — rất tiện kết hợp đi bộ tham quan Dinh Độc Lập và Nhà hát Thành phố.'
          },
          tip: {
            en: 'You can mail a postcard home right from the counter.',
            vi: 'Có thể gửi bưu thiếp về nhà ngay tại quầy.'
          }
        },
        {
          id: 'sg-cho-lon',
          num: 3,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.75018,
          lng: 106.65120,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cho+Lon+District+5+Ho+Chi+Minh+City',
          title: {
            en: 'Chợ Lớn (District 5 Chinatown)',
            vi: 'Chợ Lớn (Khu Người Hoa Quận 5)'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'District 5',
            vi: 'Quận 5'
          },
          duration: {
            en: '2 hrs · Morning or Afternoon',
            vi: '2 tiếng · Sáng hoặc Chiều'
          },
          address: 'Chợ Lớn, Quận 5, TP. Hồ Chí Minh',
          desc: {
            en: 'Saigon’s historic Chinatown — centuries-old temples, bustling wholesale markets, traditional herbal medicine streets, and great Chinese food & dim sum.',
            vi: 'Khu người Hoa lâu đời của Sài Gòn với nhiều chùa cổ, chợ đầu mối sầm uất, phố thuốc bắc và vô số quán đồ Hoa, dim sum ngon.'
          },
          tip: {
            en: 'Go in the morning for dim sum and lively market energy.',
            vi: 'Đi buổi sáng rất hợp để ăn dim sum và dạo chợ.'
          }
        },
        {
          id: 'sg-landmark-81',
          num: 4,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.79500,
          lng: 106.72185,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Landmark+81+Ho+Chi+Minh+City',
          title: {
            en: 'Landmark 81 SkyView & Central Park',
            vi: 'Landmark 81 SkyView & Công viên Central Park'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Bình Thạnh',
            vi: 'Quận Bình Thạnh'
          },
          duration: {
            en: '1–2 hrs · Late Afternoon / Evening',
            vi: '1–2 tiếng · Chiều muộn / Tối'
          },
          address: 'Vinhomes Central Park, 720A Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh',
          desc: {
            en: 'Vietnam’s tallest building with observation deck views, mall dining, and a big riverside park right by Minh’s apartment.',
            vi: 'Tòa nhà cao nhất Việt Nam với đài quan sát, khu ăn uống và công viên ven sông rộng mát ngay cạnh nhà Minh.'
          },
          tip: {
            en: 'Great spot for sunset views or an evening walk in the park.',
            vi: 'Rất đẹp để ngắm hoàng hôn hoặc đi dạo công viên buổi tối.'
          }
        },
        {
          id: 'sg-thao-dien',
          num: 5,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.80381,
          lng: 106.73642,
          mapsUrl: 'https://maps.google.com/?q=Thao+Dien,+Ho+Chi+Minh+City',
          title: {
            en: 'Thảo Điền (District 2)',
            vi: 'Thảo Điền (Quận 2)'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'District 2 (Thủ Đức)',
            vi: 'Quận 2 (TP. Thủ Đức)'
          },
          duration: {
            en: 'Half Day · Brunch or Afternoon',
            vi: 'Nửa ngày · Trưa hoặc Chiều'
          },
          address: 'Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh',
          desc: {
            en: 'Leafy, laid-back neighborhood packed with brunch spots, cafés, craft beer, spas, and local boutiques.',
            vi: 'Khu phố nhiều cây xanh với nhiều quán brunch, cà phê đẹp, bia thủ công, spa và cửa hàng thời trang.'
          },
          tip: {
            en: 'Easy 15-minute Grab ride from District 1 — stop by Vesta Lifestyle & Gifts for creative local souvenirs.',
            vi: 'Đi Grab từ Quận 1 sang chỉ khoảng 15 phút — ghé Vesta Lifestyle & Gifts nếu muốn mua quà lưu niệm xinh.'
          }
        },
        {
          id: 'sg-huynh-hoa',
          num: 6,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.77129,
          lng: 106.69135,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Banh+Mi+Huynh+Hoa+Ho+Chi+Minh+City',
          title: {
            en: 'Bánh Mì Huỳnh Hoa',
            vi: 'Bánh Mì Huỳnh Hoa'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: 'Quick Stop · Anytime',
            vi: 'Ghé nhanh · Bất cứ lúc nào'
          },
          address: '26 Lê Thị Riêng, Phạm Ngũ Lão, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Saigon’s most famous loaded bánh mì — crispy baguette stuffed with rich pâté, cold cuts, and fresh herbs.',
            vi: 'Tiệm bánh mì nổi tiếng nhất Sài Gòn với ổ bánh giòn rụm đầy ắp pate, thịt nguội và chả.'
          },
          tip: {
            en: 'One sandwich is huge — easy to split between two people!',
            vi: 'Một ổ rất to và nhiều nhân — hai người chia nhau ăn vừa đẹp!'
          }
        },
        {
          id: 'sg-ben-thanh',
          num: 7,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77251,
          lng: 106.69802,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ben+Thanh+Market+Ho+Chi+Minh+City',
          title: {
            en: 'Bến Thành Area & Street Food',
            vi: 'Khu Chợ Bến Thành & Đồ Ăn Đường Phố'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: 'Anytime',
            vi: 'Bất cứ lúc nào'
          },
          address: 'Chợ Bến Thành, Lê Lợi, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Great area to try Saigon staples: phở, bánh mì, broken rice (cơm tấm), bún thịt nướng, and iced milk coffee.',
            vi: 'Khu vực dễ tìm đủ món ngon Sài Gòn: phở, bánh mì, cơm tấm, bún thịt nướng và cà phê sữa đá.'
          },
          tip: {
            en: 'Try Bún Thịt Nướng Chị Tuyền (175C Cô Giang), Cơm Tấm Nguyễn Văn Cừ, Tân Sanh Hoạt (40-year family dim sum), or stroll Nguyễn Thượng Hiền (D3) for street food.',
            vi: 'Gợi ý gần đó: Bún Thịt Nướng Chị Tuyền (175C Cô Giang), Cơm Tấm Nguyễn Văn Cừ, Tân Sanh Hoạt (dimsum lâu năm), hoặc dạo phố ăn vặt Nguyễn Thượng Hiền (Q3).'
          }
        },
        {
          id: 'sg-cafe-apt',
          num: 8,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.77456,
          lng: 106.70372,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Cafe+Apartment+42+Nguyen+Hue+Ho+Chi+Minh+City',
          title: {
            en: 'The Café Apartment (42 Nguyễn Huệ)',
            vi: 'Chung cư Cà phê 42 Nguyễn Huệ'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Nguyễn Huệ Walking Street',
            vi: 'Phố đi bộ Nguyễn Huệ'
          },
          duration: {
            en: 'Afternoon · Sunset',
            vi: 'Buổi chiều · Hoàng hôn'
          },
          address: '42 Nguyễn Huệ, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Old 9-story apartment building converted into indie cafés, matcha spots, and local boutiques overlooking the walking street.',
            vi: 'Chung cư cũ 9 tầng gồm nhiều quán cà phê, trà sữa và cửa hàng local brand nhìn ra phố đi bộ.'
          },
          tip: {
            en: 'Take the elevator up and walk down the stairs to browse.',
            vi: 'Đi thang máy lên tầng trên rồi đi bộ xuống ngắm từng tầng.'
          }
        },
        {
          id: 'sg-qarena-esport',
          num: 9,
          type: 'gaming',
          cat: 'gaming',
          pick: false,
          lat: 10.80293,
          lng: 106.71309,
          mapsUrl: 'https://www.google.com/maps/place/Qarena+Esport/@10.802932,106.7130949,16z/data=!4m10!1m2!2m1!1sQarena+Esport!3m6!1s0x317529000dfe2a41:0x84999472f30e085b!8m2!3d10.802932!4d106.7130949',
          title: {
            en: 'Qarena Esport',
            vi: 'Qarena Esport'
          },
          tag: {
            en: 'Internet Café',
            vi: 'Quán Net'
          },
          area: {
            en: '441/51 Điện Biên Phủ, Bình Thạnh (near Landmark 81)',
            vi: '441/51 Điện Biên Phủ, Bình Thạnh (gần Landmark 81)'
          },
          duration: {
            en: 'Open 24 Hours · 4.9★ Cyber Café',
            vi: 'Mở cửa 24/7 · 4.9★ Cyber Game'
          },
          address: '441/51 Điện Biên Phủ, Thạnh Mỹ Tây, Bình Thạnh, TP. Hồ Chí Minh',
          desc: {
            en: 'Brand-new, super clean 24/7 esports lounge (4.9★) right in Bình Thạnh with high-FPS rigs, glass VIP rooms, elevator access, and food service.',
            vi: 'Phòng máy 24/7 mới và rất sạch đẹp (4.9★) ngay Bình Thạnh với dàn máy cấu hình khủng, phòng VIP kính, thang máy và đồ ăn ngon.'
          },
          tip: {
            en: 'Closest high-end cyber to Landmark 81 (~2.6 km) & GEM Center; Win.D Gaming Bình Thạnh (141 Võ Oanh) is also 250m away.',
            vi: 'Gần Landmark 81 (~2,6 km) và GEM Center; Win.D Gaming Bình Thạnh (141 Võ Oanh) cũng chỉ cách 250m.'
          }
        },
        {
          id: 'sg-wind-gaming',
          num: 10,
          type: 'gaming',
          cat: 'gaming',
          pick: false,
          lat: 10.77864,
          lng: 106.66317,
          mapsUrl: 'https://www.google.com/maps/place/Win.D+Gaming+Qu%E1%BA%ADn+10/@10.7786372,106.6631694,17z/data=!3m1!4b1!4m6!3m5!1s0x31752f500f3f31db:0x98f90b158c4a1812!8m2!3d10.7786372!4d106.6631694!16s%2Fg%2F11t9b55xf_',
          title: {
            en: 'Win.D Gaming Quận 10',
            vi: 'Win.D Gaming Quận 10'
          },
          tag: {
            en: 'Internet Café',
            vi: 'Quán Net'
          },
          area: {
            en: '64 Đồng Nai, District 10 (~15 min Grab)',
            vi: '64 Đồng Nai, Quận 10 (~15 phút Grab)'
          },
          duration: {
            en: '4.5★ Cyber Café (Closes ~10 PM)',
            vi: '4.5★ Cyber Game (Đóng khoảng 22:00)'
          },
          address: '64 Đ. Đồng Nai, Cư xá Bắc Hải, Quận 10, TP. Hồ Chí Minh',
          desc: {
            en: 'Sleek, spacious Saigon cyber café (4.5★, 2,100+ reviews) with 2K 240Hz–360Hz monitors, glass VIP rooms, and full food service.',
            vi: 'Cyber game hiện đại, rộng rãi (4.5★, hơn 2.100 đánh giá) với màn hình 2K 240Hz–360Hz, phòng VIP và thực đơn đồ ăn phong phú.'
          },
          tip: {
            en: 'Recent visitors note it closes around 10 PM; for 24/7 Win.D closer to Landmark 81, try Win.D Gaming Bình Thạnh (141 Võ Oanh).',
            vi: 'Khách gần đây lưu ý quán đóng khoảng 22:00; muốn chơi Win.D 24/7 gần Landmark 81 có thể ghé chi nhánh 141 Võ Oanh (Bình Thạnh).'
          }
        },
        {
          id: 'sg-war-remnants',
          num: 11,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77951,
          lng: 106.69209,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=War+Remnants+Museum+Ho+Chi+Minh+City',
          title: {
            en: 'War Remnants Museum',
            vi: 'Bảo Tàng Chứng Tích Chiến Tranh'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'District 3',
            vi: 'Quận 3'
          },
          duration: {
            en: '1.5–2 hrs · Morning or Afternoon',
            vi: '1,5–2 tiếng · Sáng hoặc Chiều'
          },
          address: '28 Võ Văn Tần, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
          desc: {
            en: 'Powerful, well-curated museum documenting Vietnam’s modern history with photography exhibits and outdoor aircraft displays.',
            vi: 'Bảo tàng nổi tiếng trưng bày nhiều tư liệu, hình ảnh lịch sử sâu sắc cùng khu trưng bày máy bay ngoài trời.'
          },
          tip: {
            en: 'Go earlier in the day to beat the midday crowds; also consider a Củ Chi Tunnels or Mekong Delta day tour if you have extra days.',
            vi: 'Nên đi buổi sáng cho đỡ đông; nếu có thêm ngày có thể đi tour Địa đạo Củ Chi hoặc miền Tây.'
          }
        },
        {
          id: 'sg-thu-thiem-park',
          num: 12,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77822,
          lng: 106.71072,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Thu+Thiem+Riverside+Park+Ho+Chi+Minh+City',
          title: {
            en: 'Thủ Thiêm Riverside Park',
            vi: 'Công Viên Bờ Sông Thủ Thiêm'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Thủ Thiêm (across from District 1)',
            vi: 'Thủ Thiêm (đối diện Quận 1)'
          },
          duration: {
            en: '1 hr · Sunset / Evening',
            vi: '1 tiếng · Hoàng hôn / Tối'
          },
          address: 'Công viên Bờ Sông Sài Gòn, Thủ Thiêm, TP. Thủ Đức, TP. Hồ Chí Minh',
          desc: {
            en: 'Breezy waterfront park with wide-open views of the downtown District 1 skyline — a favorite afternoon walk and local sunset hangout.',
            vi: 'Công viên ven sông thoáng mát nhìn thẳng sang toàn cảnh trung tâm Quận 1 — điểm dạo bộ và ngắm hoàng hôn siêu đẹp.'
          },
          tip: {
            en: 'Great around sunset; pair it with an evening stroll on Nguyễn Huệ Walking Street across the river.',
            vi: 'Đẹp nhất vào lúc hoàng hôn; có thể kết hợp dạo Phố đi bộ Nguyễn Huệ ngay bên kia sông.'
          }
        },
        {
          id: 'sg-ly-tu-trong',
          num: 13,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77722,
          lng: 106.70147,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=26+Ly+Tu+Trong+District+1+Ho+Chi+Minh+City',
          title: {
            en: '26 Lý Tự Trọng & The New Playground',
            vi: 'Chung Cư 26 Lý Tự Trọng & The New Playground'
          },
          tag: {
            en: 'Shopping & Cafés',
            vi: 'Mua sắm & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1–2 hrs · Afternoon',
            vi: '1–2 tiếng · Buổi chiều'
          },
          address: '26 Lý Tự Trọng, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Historic apartment shopping complex packed with Vietnamese local fashion brands, indie cafés, and The New Playground underground streetwear market.',
            vi: 'Chung cư mua sắm nổi tiếng với nhiều local brand Việt Nam, quán cà phê xinh và khu thời trang The New Playground.'
          },
          tip: {
            en: 'Also check out 42 Tôn Thất Thiệp apartment complex nearby for more indie shops and hidden cafés.',
            vi: 'Gần đó còn có chung cư 42 Tôn Thất Thiệp cũng rất nhiều shop local và quán cà phê ẩn mình.'
          }
        },
        {
          id: 'sg-pizza-4ps',
          num: 14,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.77771,
          lng: 106.70425,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pizza+4P%27s+Le+Thanh+Ton+Ho+Chi+Minh+City',
          title: {
            en: 'Pizza 4P’s',
            vi: 'Pizza 4P’s'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 (multiple locations)',
            vi: 'Quận 1 (nhiều chi nhánh)'
          },
          duration: {
            en: '1.5 hrs · Lunch or Dinner',
            vi: '1,5 tiếng · Trưa hoặc Tối'
          },
          address: '8/15 Lê Thánh Tôn, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Beloved Italian-Japanese fusion spot famous for house-made burrata pizzas and creative pastas — one of Saigon’s must-try restaurants.',
            vi: 'Nhà hàng Ý – Nhật cực kỳ nổi tiếng với pizza phô mai burrata tự làm và các món mì Ý sáng tạo.'
          },
          tip: {
            en: 'The crab spaghetti is a must-order! Book ahead online since dinner slots fill up fast.',
            vi: 'Mì Ý cua (Crab Spaghetti) là món nhất định phải gọi! Nên đặt bàn trước vì buổi tối rất đông.'
          }
        },
        {
          id: 'sg-quan-nem',
          num: 15,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.78548,
          lng: 106.70163,
          mapsUrl: 'https://maps.app.goo.gl/v6NhXKMP6xkjioB3A?g_st=ic',
          title: {
            en: 'Quán NEM',
            vi: 'Quán NEM'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 (near GEM Center)',
            vi: 'Quận 1 (gần GEM Center)'
          },
          duration: {
            en: '1 hr · Lunch or Dinner',
            vi: '1 tiếng · Trưa hoặc Tối'
          },
          address: '15E Nguyễn Thị Minh Khai, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Classic Northern Vietnamese cuisine right around the corner from GEM Center — famous for crispy square crab spring rolls (nem cua bể) and charcoal-grilled bún chả.',
            vi: 'Quán ẩm thực miền Bắc nổi tiếng ngay gần GEM Center — đặc sản nem cua bể giòn rụm và bún chả nướng thơm lừng.'
          },
          tip: {
            en: 'Also try Bún Đậu Homemade (multiple locations) if you want more Northern street food.',
            vi: 'Nếu thích thêm món Bắc đường phố, có thể thử Bún Đậu Homemade (nhiều chi nhánh).'
          }
        },
        {
          id: 'sg-nam-giao',
          num: 16,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77313,
          lng: 106.69766,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Quan+Nam+Giao+136%2F15+Le+Thanh+Ton+Ho+Chi+Minh+City',
          title: {
            en: 'Quán Nam Giao (Central Cuisine)',
            vi: 'Quán Nam Giao (Ẩm Thực Miền Trung)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1 hr · Lunch or Dinner',
            vi: '1 tiếng · Trưa hoặc Tối'
          },
          address: '136/15 Lê Thánh Tôn, Bến Thành, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Tucked-away District 1 favorite for traditional Huế & Central Vietnamese dishes — bún bò Huế, bánh bèo, bánh nậm, and crispy bánh khoái.',
            vi: 'Quán quen lâu năm trong hẻm Quận 1 chuyên món Huế & miền Trung chuẩn vị: bún bò Huế, bánh bèo, bánh nậm, bánh khoái.'
          },
          tip: {
            en: 'For home-style Central specialties, also check out Cơm Quê Mười Khó; for vegetarian, try Bê An Café (D1) or Chay Garden (D2/D3).',
            vi: 'Thích cơm nhà miền Trung thì ghé Cơm Quê Mười Khó; ăn chay ngon có Bê An (Q1) hoặc Chay Garden (Q2/Q3).'
          }
        },
        {
          id: 'sg-oc-dao',
          num: 17,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.76473,
          lng: 106.68789,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Oc+Dao+212B+Nguyen+Trai+District+1+Ho+Chi+Minh+City',
          title: {
            en: 'Ốc Đào (Snails & Seafood)',
            vi: 'Ốc Đào (Ốc & Hải Sản)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1–1.5 hrs · Evening',
            vi: '1–1,5 tiếng · Buổi tối'
          },
          address: '212B/D48 Nguyễn Trãi, Nguyễn Cư Trinh, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Iconic Saigon alley seafood & snail institution serving sizzling garlic-butter clams, tamarind snails, and grilled scallops.',
            vi: 'Quán ốc hẻm huyền thoại của Sài Gòn với ốc xào bơ tỏi, ốc rang me và sò nướng mỡ hành cực cuốn.'
          },
          tip: {
            en: 'For crab glass noodles (miến cua), also check out Quán Thủy 94 (94 Đinh Tiên Hoàng).',
            vi: 'Nếu thèm miến cua, nhớ thử thêm Quán Thủy 94 (94 Đinh Tiên Hoàng) nhé!'
          }
        },
        {
          id: 'sg-ngo-van-nam',
          num: 18,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.78042,
          lng: 106.70520,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ngo+Van+Nam+District+1+Ho+Chi+Minh+City',
          title: {
            en: 'Ngô Văn Năm Café Street & Boba Picks',
            vi: 'Phố Cà Phê Ngô Văn Năm & Trà Sữa Ngon'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1 hr · Anytime',
            vi: '1 tiếng · Bất cứ lúc nào'
          },
          address: 'Đường Ngô Văn Năm, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Shady District 1 street lined with local cafés where Saigon hangs out — and across the city, don’t miss Phê La (best milk tea & boba), Okkio Caffe, Cộng Cà Phê, and The Vagabond Patisserie.',
            vi: 'Con phố cà phê quen thuộc của giới trẻ Sài Gòn ngay Quận 1 — ngoài ra đừng bỏ qua Phê La (trà sữa đỉnh nhất), Okkio Caffe, Cộng Cà Phê và The Vagabond.'
          },
          tip: {
            en: 'Try Phê La’s oolong milk tea, Cộng Cà Phê’s coconut coffee, or The 350F for pastries!',
            vi: 'Nên thử trà sữa ô long Phê La, cà phê cốt dừa Cộng Cà Phê hoặc bánh ngọt ở The 350F!'
          }
        },
        {
          id: 'sg-independence-palace',
          num: 19,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77699,
          lng: 106.69531,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Independence+Palace+Ho+Chi+Minh+City',
          title: {
            en: 'Independence Palace & Opera House',
            vi: 'Dinh Độc Lập & Nhà Hát Thành Phố'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1.5 hrs · Morning or Afternoon',
            vi: '1,5 tiếng · Sáng hoặc Chiều'
          },
          address: '135 Nam Kỳ Khởi Nghĩa, Bến Thành, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Historic 1960s modernist landmark with preserved war rooms and lush grounds — completes District 1’s classic monument trio alongside Notre-Dame Cathedral and Saigon Opera House.',
            vi: 'Di tích lịch sử nổi tiếng với kiến trúc thập niên 1960 và khuôn viên xanh mát — cùng Nhà thờ Đức Bà và Nhà hát Thành phố tạo thành bộ ba biểu tượng Quận 1.'
          },
          tip: {
            en: 'Walk over to Saigon Opera House afterward for photos and coffee nearby.',
            vi: 'Sau đó có thể đi bộ sang Nhà hát Thành phố chụp hình và uống cà phê.'
          }
        },
        {
          id: 'sg-nguyen-hue',
          num: 20,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77400,
          lng: 106.70340,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nguyen+Hue+Walking+Street+Ho+Chi+Minh+City',
          title: {
            en: 'Nguyễn Huệ Walking Street',
            vi: 'Phố Đi Bộ Nguyễn Huệ'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1 hr · Late Afternoon / Night',
            vi: '1 tiếng · Chiều muộn / Tối'
          },
          address: 'Đường Nguyễn Huệ, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Wide pedestrian boulevard stretching from City Hall to the Saigon River — lively in the evening with street performers, cafés, and city lights.',
            vi: 'Con phố đi bộ rộng lớn nối từ UBND Thành phố ra bờ sông Sài Gòn — buổi tối rất nhộn nhịp và mát mẻ.'
          },
          tip: {
            en: 'Much nicer than Bùi Viện (which is super crowded and touristy — we’d skip it!).',
            vi: 'Dễ chịu hơn hẳn phố Bùi Viện (khá đông đúc và du lịch hóa — tụi mình không khuyến khích đi Bùi Viện lắm!).'
          }
        },
        {
          id: 'sg-ton-that-thiep',
          num: 21,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77455,
          lng: 106.70160,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=42+Ton+That+Thiep+District+1+Ho+Chi+Minh+City',
          title: {
            en: '42 Tôn Thất Thiệp Apartment Complex',
            vi: 'Chung Cư 42 Tôn Thất Thiệp'
          },
          tag: {
            en: 'Shopping & Cafés',
            vi: 'Mua sắm & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1 hr · Afternoon',
            vi: '1 tiếng · Buổi chiều'
          },
          address: '42 Tôn Thất Thiệp, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Classic Saigon old apartment complex tucked with indie boutiques, vintage clothing stores, cocktail bars, and cozy hidden cafés.',
            vi: 'Chung cư cũ đậm chất Sài Gòn với nhiều shop thời trang local, đồ vintage, quán bar nhỏ và cà phê ẩn mình.'
          },
          tip: {
            en: 'Right next to Nguyễn Huệ Walking Street — easy to pair with 42 Nguyễn Huệ and 26 Lý Tự Trọng.',
            vi: 'Ngay sát Phố đi bộ Nguyễn Huệ — rất tiện ghé cùng chung cư 42 Nguyễn Huệ và 26 Lý Tự Trọng.'
          }
        },
        {
          id: 'sg-day-tours',
          num: 22,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77660,
          lng: 106.70310,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cu+Chi+Tunnels+Ho+Chi+Minh+City',
          title: {
            en: 'Day Tours: Củ Chi, Mekong & Bike Food Tours',
            vi: 'Tour Trong Ngày: Củ Chi, Miền Tây & Food Tour Xe Máy'
          },
          tag: {
            en: 'Day Tour',
            vi: 'Tour trong ngày'
          },
          area: {
            en: 'Pickup from District 1',
            vi: 'Đón từ Quận 1'
          },
          duration: {
            en: 'Half Day – Full Day',
            vi: 'Nửa ngày – Cả ngày'
          },
          address: 'District 1 Hotel Pickup, Ho Chi Minh City',
          desc: {
            en: 'Have an extra day or evening? Book a half-day trip to the Củ Chi Tunnels, a Mekong Delta river tour, or an evening Saigon street food tour on the back of motorbikes.',
            vi: 'Nếu dư thêm thời gian, bạn có thể đặt tour Địa đạo Củ Chi, tour sông nước miền Tây hoặc food tour khám phá ẩm thực Sài Gòn bằng xe máy buổi tối.'
          },
          tip: {
            en: 'Bike food tours are one of the best ways to experience Saigon traffic and hidden alleys safely with a local guide.',
            vi: 'Food tour xe máy là cách cực vui và an toàn để khám phá hẻm nhỏ và ẩm thực địa phương cùng hướng dẫn viên.'
          }
        },
        {
          id: 'sg-com-que-muoi-kho',
          num: 23,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.78190,
          lng: 106.68890,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Com+Que+Muoi+Kho+Ho+Chi+Minh+City',
          title: {
            en: 'Cơm Quê Mười Khó',
            vi: 'Cơm Quê Mười Khó'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 3 (3 locations)',
            vi: 'Quận 3 (3 chi nhánh)'
          },
          duration: {
            en: '1 hr · Lunch or Dinner',
            vi: '1 tiếng · Trưa hoặc Tối'
          },
          address: '27 Trần Quốc Thảo, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
          desc: {
            en: 'Cozy rustic restaurant specializing in home-style Quảng Nam / Central Vietnamese dishes — unique regional specialties beyond the usual bún bò Huế.',
            vi: 'Nhà hàng ấm cúng chuyên đặc sản cơm quê Quảng Nam & miền Trung với nhiều món lạ miệng khó tìm.'
          },
          tip: {
            en: 'Great for groups to share several family-style dishes together.',
            vi: 'Rất hợp đi theo nhóm để gọi nhiều món ăn chung kiểu cơm gia đình.'
          }
        },
        {
          id: 'sg-chay-garden',
          num: 24,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77790,
          lng: 106.68940,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Chay+Garden+District+3+Ho+Chi+Minh+City',
          title: {
            en: 'Chay Garden & Bê An (Vegetarian)',
            vi: 'Chay Garden & Bê An (Đồ Chay)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 3, District 2 & District 1',
            vi: 'Quận 3, Quận 2 & Quận 1'
          },
          duration: {
            en: '1–1.5 hrs · Lunch or Dinner',
            vi: '1–1,5 tiếng · Trưa hoặc Tối'
          },
          address: '52 Võ Văn Tần, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
          desc: {
            en: 'Our top vegetarian picks in Saigon — Chay Garden (D3 & D2) offers a serene garden setting with elevated Vietnamese plant-based dishes, and Bê An Vegetarian Café (D1) is great downtown.',
            vi: 'Hai quán chay ngon nhất Sài Gòn — Chay Garden (Q3 & Q2) có không gian sân vườn cực yên bình, còn Bê An Vegetarian Café nằm ngay trung tâm Quận 1.'
          },
          tip: {
            en: 'Even non-vegetarians love the mushroom hotpot and crispy rolls at Chay Garden.',
            vi: 'Ngay cả người không ăn chay cũng rất mê các món nấm và gỏi cuốn tại Chay Garden.'
          }
        },
        {
          id: 'sg-banh-cuon-tay-ho',
          num: 25,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.78890,
          lng: 106.69680,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Banh+Cuon+Tay+Ho+127+Dinh+Tien+Hoang+Ho+Chi+Minh+City',
          title: {
            en: 'Bánh Cuốn Tây Hồ 127',
            vi: 'Bánh Cuốn Tây Hồ 127'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 (near GEM Center)',
            vi: 'Quận 1 (gần GEM Center)'
          },
          duration: {
            en: '45 mins · Breakfast or Lunch',
            vi: '45 phút · Sáng hoặc Trưa'
          },
          address: '127 Đinh Tiên Hoàng, Đa Kao, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Long-standing Saigon institution for freshly steamed rice rolls (bánh cuốn) filled with savory pork and wood-ear mushrooms, served with herbs and crispy shallots.',
            vi: 'Tiệm bánh cuốn nóng lâu đời ở Sài Gòn với lớp bánh mỏng mịn, nhân thịt mộc nhĩ thơm ngon và chả lụa.'
          },
          tip: {
            en: 'Also check out Bánh Cuốn Hồng Hạnh for another great Saigon bánh cuốn spot.',
            vi: 'Bạn cũng có thể thử thêm Bánh Cuốn Hồng Hạnh nhé!'
          }
        },
        {
          id: 'sg-com-tam-nvc',
          num: 26,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.76150,
          lng: 106.68730,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Com+Tam+Nguyen+Van+Cu+74+Nguyen+Van+Cu+Ho+Chi+Minh+City',
          title: {
            en: 'Cơm Tấm Nguyễn Văn Cừ (& Top Picks)',
            vi: 'Cơm Tấm Nguyễn Văn Cừ (& Quán Ngon)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '45 mins · Morning or Lunch',
            vi: '45 phút · Sáng hoặc Trưa'
          },
          address: '74 Nguyễn Văn Cừ, Nguyễn Cư Trinh, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Famous for massive, smoky charcoal-grilled pork chops over broken rice (cơm tấm) — the quintessential Saigon comfort dish.',
            vi: 'Nổi tiếng với miếng sườn nướng than hoa siêu dày và thơm trên đĩa cơm tấm — món ăn đặc trưng không thể thiếu của Sài Gòn.'
          },
          tip: {
            en: 'Other top cơm tấm picks: Cơm Tấm Sa Bì Chưởng (D5), Cơm Tấm Kiều Giang (192E Trần Quang Khải, D1), and Cơm Tấm Bà Chị Hai.',
            vi: 'Các quán cơm tấm ngon khác: Sa Bì Chưởng (Q5), Kiều Giang (192E Trần Quang Khải, Q1) và Bà Chị Hai.'
          }
        },
        {
          id: 'sg-chi-tuyen',
          num: 27,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.76340,
          lng: 106.69480,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bun+Thit+Nuong+Chi+Tuyen+175C+Co+Giang+Ho+Chi+Minh+City',
          title: {
            en: 'Bún Thịt Nướng Chị Tuyền',
            vi: 'Bún Thịt Nướng Chị Tuyền'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '45 mins · Lunch or Dinner',
            vi: '45 phút · Trưa hoặc Tối'
          },
          address: '175C Cô Giang, Phường Cô Giang, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Beloved District 1 spot serving smoky grilled pork vermicelli bowls topped with crispy spring rolls (chả giò), pickled veggies, crushed peanuts, and sweet fish sauce.',
            vi: 'Quán bún thịt nướng nổi tiếng Quận 1 với thịt nướng đậm đà, chả giò giòn rụm, đồ chua và nước mắm pha vừa miệng.'
          },
          tip: {
            en: 'Order the full combo bowl (đặc biệt) with extra spring rolls!',
            vi: 'Gọi tô đặc biệt thêm chả giò ăn cực đã!'
          }
        },
        {
          id: 'sg-hu-tieu-nam-vang',
          num: 28,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77050,
          lng: 106.69390,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hu+Tieu+Nam+Vang+Thanh+Dat+Ho+Chi+Minh+City',
          title: {
            en: 'Hủ Tiếu Nam Vang Thành Đạt & Cá Nam Lợi',
            vi: 'Hủ Tiếu Nam Vang Thành Đạt & Cá Nam Lợi'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '45 mins · Breakfast or Anytime',
            vi: '45 phút · Ăn sáng / Bất cứ lúc nào'
          },
          address: '34 Cô Bắc, Cầu Ông Lãnh, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Classic Southern Vietnamese noodle soups — try Thành Đạt (or Nhân Quán) for pork-and-shrimp Hủ Tiếu Nam Vang, and Hủ Tiếu Cá Nam Lợi (43 Tôn Thất Đạm) for a must-try fish noodle breakfast.',
            vi: 'Hai hương vị hủ tiếu trứ danh Sài Gòn — Thành Đạt (hoặc Nhân Quán) cho hủ tiếu Nam Vang, và Hủ Tiếu Cá Nam Lợi (43 Tôn Thất Đạm) cực kỳ đáng thử vào buổi sáng.'
          },
          tip: {
            en: 'Order hủ tiếu khô (dry noodles with broth on the side) for the most flavorful version!',
            vi: 'Gọi hủ tiếu khô (nước súp riêng) là chuẩn bài nhất!'
          }
        },
        {
          id: 'sg-thuy-94',
          num: 29,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.78970,
          lng: 106.69740,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Quan+Thuy+94+Mien+Cua+Dinh+Tien+Hoang+Ho+Chi+Minh+City',
          title: {
            en: 'Quán Thủy 94 (Miến Cua — Crab Noodles)',
            vi: 'Quán Thủy 94 (Miến Cua)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 (near GEM Center)',
            vi: 'Quận 1 (gần GEM Center)'
          },
          duration: {
            en: '1 hr · Lunch or Dinner',
            vi: '1 tiếng · Trưa hoặc Tối'
          },
          address: '94 Đinh Tiên Hoàng, Đa Kao, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Legendary Saigon crab spot just minutes from GEM Center — famous for stir-fried crab glass noodles (miến xào cua), crab spring rolls, and crispy soft-shell crab.',
            vi: 'Quán cua huyền thoại ngay gần GEM Center — nổi tiếng với miến xào cua đầy thịt, chả giò cua và cua lột chiên giòn.'
          },
          tip: {
            en: 'Also try Bún Riêu Tóp Mỡ Cô Hương Béo or Bún Quậy Kiến Xây for other local noodle favorites.',
            vi: 'Gợi ý thêm món nước địa phương: Bún Riêu Tóp Mỡ Cô Hương Béo hoặc Bún Quậy Kiến Xây.'
          }
        },
        {
          id: 'sg-bun-dau-homemade',
          num: 30,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77020,
          lng: 106.69280,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bun+Dau+Homemade+Ho+Chi+Minh+City',
          title: {
            en: 'Bún Đậu Homemade',
            vi: 'Bún Đậu Homemade'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Multiple locations (D1, D3, D2)',
            vi: 'Nhiều chi nhánh (Q1, Q3, Q2)'
          },
          duration: {
            en: '1 hr · Lunch or Dinner',
            vi: '1 tiếng · Trưa hoặc Tối'
          },
          address: '1 Nguyễn Văn Tráng, Phạm Ngũ Lão, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Clean, cozy Northern Vietnamese street-food chain serving bamboo platters of crispy fried tofu, rice vermicelli, pork, chả cốm, and fresh herbs.',
            vi: 'Chuỗi quán món Bắc sạch sẽ, nổi tiếng với mẹt bún đậu mắm tôm đầy đủ đậu hũ chiên giòn, chả cốm, thịt luộc và rau thơm.'
          },
          tip: {
            en: 'Not a fan of shrimp paste (mắm tôm)? Ask for fish sauce (nước mắm) instead! Also check out Ngõ 8 for more Hanoi food.',
            vi: 'Nếu không ăn được mắm tôm thì có thể xin nước mắm nhé! Có thể thử thêm Ngõ 8 cho đồ ăn Hà Nội.'
          }
        },
        {
          id: 'sg-nguyen-thuong-hien',
          num: 31,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77240,
          lng: 106.68450,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nguyen+Thuong+Hien+Food+Street+District+3+Ho+Chi+Minh+City',
          title: {
            en: 'Nguyễn Thượng Hiền Street Food Alley',
            vi: 'Phố Ăn Vặt Nguyễn Thượng Hiền'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 3',
            vi: 'Quận 3'
          },
          duration: {
            en: '1 hr · Late Afternoon / Evening',
            vi: '1 tiếng · Chiều muộn / Tối'
          },
          address: 'Đường Nguyễn Thượng Hiền (giao Nguyễn Thị Minh Khai), Quận 3, TP. Hồ Chí Minh',
          desc: {
            en: 'Lively Saigon snack street lined with stalls selling bánh tráng trộn (rice paper salad), grilled skewers, sweet soups (chè), and fresh juices — perfect for adventurous eaters!',
            vi: 'Con phố ăn vặt nức tiếng Quận 3 với đủ món bánh tráng trộn, xiên nướng, chè và nước ép — thiên đường cho team thích khám phá ẩm thực đường phố!'
          },
          tip: {
            en: 'Come hungry in the late afternoon or evening and graze from stall to stall.',
            vi: 'Đi tầm chiều tối khi các hàng quán lên đèn là vui và nhiều món nhất.'
          }
        },
        {
          id: 'sg-tan-sanh-hoat',
          num: 32,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.76950,
          lng: 106.69560,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tan+Sanh+Hoat+Restaurant+District+1+Ho+Chi+Minh+City',
          title: {
            en: 'Tân Sanh Hoạt (40-Year Family Dim Sum)',
            vi: 'Tân Sanh Hoạt (Mì & Dimsum Lâu Năm)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '45 mins · Morning or Lunch',
            vi: '45 phút · Sáng hoặc Trưa'
          },
          address: 'Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Low-key, no-frills Chinese noodle and dim sum stall that Thy’s whole family has been eating at for almost 40 years.',
            vi: 'Quán mì Hoa và dimsum bình dân mà cả gia đình Thy đã gắn bó gần 40 năm nay.'
          },
          tip: {
            en: 'Also check out Sủi Cảo Tân Tòng Lợi or Thiêm Huy Mì Gia for more classic Saigon-Chinese noodles.',
            vi: 'Có thể thử thêm Sủi Cảo Tân Tòng Lợi hoặc Thiêm Huy Mì Gia nếu mê mì & sủi cảo kiểu Hoa.'
          }
        },
        {
          id: 'sg-noir',
          num: 33,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.78730,
          lng: 106.69490,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Noir+Dining+in+the+Dark+Ho+Chi+Minh+City',
          title: {
            en: 'Noir — Dining in the Dark',
            vi: 'Noir — Trải Nghiệm Ăn Tối Trong Bóng Tối'
          },
          tag: {
            en: 'Food & Experience',
            vi: 'Ẩm thực & Trải nghiệm'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '2 hrs · Evening (Reservation Required)',
            vi: '2 tiếng · Buổi tối (Cần đặt trước)'
          },
          address: '178–180D Hai Bà Trưng, Đa Kao, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Unforgettable pitch-black sensory dining experience guided by visually impaired hosts, serving a surprise multi-course Eastern or Western tasting menu.',
            vi: 'Trải nghiệm ẩm thực độc đáo trong không gian tối hoàn toàn với thực đơn bí mật nhiều món, được phục vụ bởi đội ngũ nhân viên khiếm thị tận tâm.'
          },
          tip: {
            en: 'Book ahead online — a super memorable date night or small-group experience.',
            vi: 'Nhớ đặt bàn trước — trải nghiệm cực kỳ đáng nhớ cho cặp đôi hoặc nhóm bạn nhỏ.'
          }
        },
        {
          id: 'sg-phe-la',
          num: 34,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.77960,
          lng: 106.69890,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Phe+La+Coffee+District+1+Ho+Chi+Minh+City',
          title: {
            en: 'Phê La Coffee (Best Boba & Milk Tea)',
            vi: 'Phê La Coffee (Trà Sữa & Trân Châu Đỉnh Nhất)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Multiple locations across Saigon',
            vi: 'Nhiều chi nhánh khắp Sài Gòn'
          },
          duration: {
            en: '30–45 mins · Anytime',
            vi: '30–45 phút · Bất cứ lúc nào'
          },
          address: 'Quận 1 & nhiều chi nhánh tại TP. Hồ Chí Minh',
          desc: {
            en: 'Our #1 pick for milk tea and boba in Saigon — crafted with specialty Đà Lạt oolong tea, velvety cream, and chewy oolong pearls in a camping-chic space.',
            vi: 'Quán trà sữa ngon nhất Sài Gòn theo tụi mình — dùng trà ô long đặc sản Đà Lạt thơm đậm cùng trân châu ô long siêu dẻo.'
          },
          tip: {
            en: 'Also check out Katinat, The Coffee House, and Trung Nguyên Legend for easy grab-and-go drinks around town.',
            vi: 'Ngoài ra Katinat, The Coffee House và Trung Nguyên Legend cũng rất tiện ghé khắp thành phố.'
          }
        },
        {
          id: 'sg-vagabond',
          num: 35,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77840,
          lng: 106.69660,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Vagabond+Patisserie+and+Cafe+Ho+Chi+Minh+City',
          title: {
            en: 'The Vagabond Patisserie & Dessert Picks',
            vi: 'The Vagabond Patisserie & Quán Bánh Ngọt'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 & Thảo Điền',
            vi: 'Quận 1 & Thảo Điền'
          },
          duration: {
            en: '1 hr · Afternoon',
            vi: '1 tiếng · Buổi chiều'
          },
          address: '9 Trần Cao Vân, Đa Kao, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Elegant artisanal patisserie and café known for delicate entremets and plated desserts — a lovely afternoon recharge spot.',
            vi: 'Tiệm bánh ngọt và cà phê tinh tế nổi tiếng với các loại bánh Âu cầu kỳ — điểm nghỉ chân buổi chiều cực lý tưởng.'
          },
          tip: {
            en: 'More sweet tooth picks: SOO Phan Kế Bính (highly recommended!), The 350F Bakery, Mille Mille, NOS Yogurt, Tokyo Moon, and Cheesecake Ngon Thảo Điền.',
            vi: 'Thêm gợi ý cho team hảo ngọt: SOO Phan Kế Bính (cực nên thử!), The 350F, Mille Mille, NOS Yogurt, Tokyo Moon và Cheesecake Ngon Thảo Điền.'
          }
        },
        {
          id: 'sg-okkio-cong',
          num: 36,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77230,
          lng: 106.70090,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Okkio+Caffe+Le+Loi+Ho+Chi+Minh+City',
          title: {
            en: 'Okkio Caffe & Cộng Cà Phê',
            vi: 'Okkio Caffe & Cộng Cà Phê'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 (multiple locations)',
            vi: 'Quận 1 (nhiều chi nhánh)'
          },
          duration: {
            en: '45 mins · Morning or Afternoon',
            vi: '45 phút · Sáng hoặc Chiều'
          },
          address: '120–122 Lê Lợi, Bến Thành, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Two iconic Saigon coffee experiences: Okkio Caffe for stylish specialty coffee & egg coffee, and Cộng Cà Phê for its retro vintage concept and famous coconut coffee.',
            vi: 'Hai trải nghiệm cà phê rất riêng của Sài Gòn: Okkio Caffe với không gian đẹp cùng cà phê trứng/specialty, và Cộng Cà Phê phong cách hoài cổ với cà phê cốt dừa trứ danh.'
          },
          tip: {
            en: 'Don’t miss Cộng Cà Phê’s iced coconut coffee (cà phê cốt dừa)!',
            vi: 'Đừng bỏ qua món cà phê cốt dừa ở Cộng Cà Phê nhé!'
          }
        },
        {
          id: 'sg-esta-fusion',
          num: 37,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.78470,
          lng: 106.70100,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Esta+Eatery+Ho+Chi+Minh+City',
          title: {
            en: 'Esta Eatery & Modern Fusion Picks',
            vi: 'Esta Eatery & Nhà Hàng Fusion Nổi Bật'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1',
            vi: 'Quận 1'
          },
          duration: {
            en: '1.5–2 hrs · Dinner',
            vi: '1,5–2 tiếng · Bữa tối'
          },
          address: '27 Trần Quý Khoách, Tân Định, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Wood-fired contemporary Asian fusion spotlighting local Vietnamese ingredients — part of Saigon’s booming modern dining scene.',
            vi: 'Nhà hàng fusion Á – Âu nướng củi hiện đại tôn vinh nguyên liệu Việt Nam — một trong những điểm ăn tối đáng thử nhất Sài Gòn.'
          },
          tip: {
            en: 'More highly recommended fusion spots: The Monkey Gallery, Sol Kitchen & Bar, Zumwhere, 5G Saigon, 030 Cuisine, LUCA, and Nage Eatery.',
            vi: 'Các quán fusion rất đáng thử khác: The Monkey Gallery, Sol Kitchen & Bar, Zumwhere, 5G Saigon, 030 Cuisine, LUCA và Nage Eatery.'
          }
        },
        {
          id: 'sg-kyota-japanese',
          num: 38,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.77930,
          lng: 106.70480,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kyota+Sushi+Ho+Chi+Minh+City',
          title: {
            en: 'Kyota Sushi & Saigon Japanese Picks',
            vi: 'Kyota Sushi & Ẩm Thực Nhật Bản'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 (Japan Town)',
            vi: 'Quận 1 (Khu phố Nhật)'
          },
          duration: {
            en: '1.5 hrs · Dinner',
            vi: '1,5 tiếng · Bữa tối'
          },
          address: 'Khu phố Nhật Lê Thánh Tôn, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Saigon has incredible Japanese food — Kyota Sushi’s omakase set is a MUST TRY, right around District 1’s famous Lê Thánh Tôn Japan Town.',
            vi: 'Sài Gòn có cực kỳ nhiều quán Nhật ngon — set omakase tại Kyota Sushi là món NHẤT ĐỊNH PHẢI THỬ!'
          },
          tip: {
            en: 'More top Japanese picks: Tròn’s Kitchen, Sushi Hokkaido, Kanpai, MORICO, Gyu Shige, Ussina Sky 77 (in Landmark 81!), Matsuki Izakaya, Danbo Ramen, Oedo Alley, and FUJIRO.',
            vi: 'Thêm gợi ý quán Nhật ngon: Tròn’s Kitchen, Sushi Hokkaido, Kanpai, MORICO, Gyu Shige, Ussina Sky 77 (tầng 77 Landmark 81!), Matsuki Izakaya, Danbo Ramen, Oedo Alley và FUJIRO.'
          }
        },
        {
          id: 'sg-lusine-brunch',
          num: 39,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.77640,
          lng: 106.70390,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=L%27Usine+Le+Thanh+Ton+Ho+Chi+Minh+City',
          title: {
            en: 'L’Usine & Saigon Brunch Spots',
            vi: 'L’Usine & Các Quán Brunch Đẹp'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'District 1 & Thảo Điền',
            vi: 'Quận 1 & Thảo Điền'
          },
          duration: {
            en: '1–1.5 hrs · Brunch',
            vi: '1–1,5 tiếng · Brunch'
          },
          address: '19 Lê Thánh Tôn, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Stylish Saigon café-boutique serving great all-day brunch, coffee, and pastries in a sunlit industrial-chic space.',
            vi: 'Quán cà phê kết hợp cửa hàng concept cực chất với thực đơn brunch cả ngày, cà phê và bánh ngọt ngon.'
          },
          tip: {
            en: 'Other favorite brunch spots: Godmother, Cafe Marcel, The Vintage Emporium, and I Hate Monday Dining.',
            vi: 'Các quán brunch được yêu thích khác: Godmother, Cafe Marcel, The Vintage Emporium và I Hate Monday Dining.'
          }
        },
        {
          id: 'sg-the-log-buffet',
          num: 40,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 10.79070,
          lng: 106.70095,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Log+Restaurant+GEM+Center+Ho+Chi+Minh+City',
          title: {
            en: 'The Log & Saigon Seafood Buffets',
            vi: 'The Log & Buffet Hải Sản Sài Gòn'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'GEM Center Rooftop, District 1',
            vi: 'Tầng thượng GEM Center, Quận 1'
          },
          duration: {
            en: '2 hrs · Evening Buffet',
            vi: '2 tiếng · Buffet tối'
          },
          address: 'Rooftop, GEM Center, 8 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Warm wood-clad treehouse restaurant right on the rooftop of our wedding venue (GEM Center!) offering an upscale seafood & grill dinner buffet.',
            vi: 'Nhà hàng kiến trúc gỗ ấm cúng nằm ngay trên tầng thượng GEM Center (nơi tổ chức tiệc cưới!) với buffet hải sản và đồ nướng cao cấp.'
          },
          tip: {
            en: 'Other top Saigon buffets: Hotel Nikko (La Brasserie), Lotte Hotel Legend, and ROS Yacht Club on the Saigon River.',
            vi: 'Các buffet nổi tiếng khác ở Sài Gòn: Hotel Nikko, Lotte Legend và ROS Yacht Club ven sông Sài Gòn.'
          }
        }
      ]
    },
    {
      id: 'hoian',
      num: '02',
      center: [15.8805, 108.3335],
      zoom: 14,
      name: {
        en: 'Hội An',
        vi: 'Hội An'
      },
      dates: {
        en: 'Dec 26–29 · Post-Wedding',
        vi: '26–29/12 · Sau Tiệc Cưới'
      },
      weather: {
        en: '19–24°C · Mild & Breezy',
        vi: '19–24°C · Mát mẻ, dễ chịu'
      },
      tagline: {
        en: 'Our post-wedding trip — lantern town, local food spots, rice-field cafés, and rooftop drinks.',
        vi: 'Chuyến đi sau đám cưới — phố cổ đèn lồng, quán ngon địa phương, cà phê đồng lúa và rooftop chill.'
      },
      stayTip: {
        en: 'Minh & Thy are staying at Hoi An Memories Resort & Spa (Cồn Hến, Cẩm Nam).',
        vi: 'Minh & Thy ở tại Hoi An Memories Resort & Spa (Cồn Hến, Cẩm Nam).'
      },
      places: [
        {
          id: 'ha-memories-resort',
          num: 1,
          type: 'venue',
          cat: 'sights',
          pick: false,
          lat: 15.87595,
          lng: 108.33790,
          mapsUrl: 'https://maps.google.com/?q=Hoi+An+Memories+Resort+%26+Spa,+200+Nguyen+Tri+Phuong,+Cam+Nam,+Hoi+An',
          title: {
            en: 'Hoi An Memories Resort & Spa (M&T Base)',
            vi: 'Hoi An Memories Resort & Spa (Nơi ở M&T)'
          },
          tag: {
            en: 'M&T Base',
            vi: 'Nơi lưu trú M&T'
          },
          area: {
            en: 'Cồn Hến Island, Cẩm Nam',
            vi: 'Đảo Cồn Hến, Cẩm Nam'
          },
          duration: {
            en: 'Dec 26–29 · Villa Gathering',
            vi: '26–29/12 · Tụ họp tại Villa'
          },
          address: 'Cồn Hến (200 Nguyễn Tri Phương), Cẩm Nam, Hội An',
          desc: {
            en: 'Where we’re staying — just across the footbridge from Ancient Town. Come hang out at the villa on Dec 26 evening!',
            vi: 'Nơi Minh & Thy ở, đi bộ qua cầu là tới phố cổ. Hẹn mọi người tối 26/12 tụ họp ở villa!'
          },
          tip: {
            en: 'Check the Schedule tab for our Dec 26–29 Hội An plans.',
            vi: 'Xem mục Lịch trình để biết kế hoạch Hội An 26–29/12 nhé.'
          }
        },
        {
          id: 'ha-ancient-town',
          num: 2,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 15.87707,
          lng: 108.32614,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Japanese+Covered+Bridge+Hoi+An',
          title: {
            en: 'Ancient Town & Japanese Covered Bridge',
            vi: 'Phố cổ Hội An & Chùa Cầu'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Old Town (Car-Free)',
            vi: 'Khu Phố Cổ (Đi bộ)'
          },
          duration: {
            en: 'Late Afternoon → Night',
            vi: 'Chiều muộn → Buổi tối'
          },
          address: 'Nguyễn Thị Minh Khai & Trần Phú, Hội An',
          desc: {
            en: 'Walkable historic center with old yellow shophouses, cafés, and lanterns that light up every night.',
            vi: 'Khu phố đi bộ lịch sử với nhà cổ tường vàng, quán cà phê và đèn lồng sáng rực mỗi tối.'
          },
          tip: {
            en: 'Head over around 4:30 PM to catch both sunset and the lanterns.',
            vi: 'Ghé khoảng 16:30 để ngắm cả hoàng hôn lẫn lúc lên đèn.'
          }
        },
        {
          id: 'ha-night-market',
          num: 3,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 15.87532,
          lng: 108.32482,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hoi+An+Night+Market+Nguyen+Hoang',
          title: {
            en: 'Hội An Night Market (Nguyễn Hoàng St.)',
            vi: 'Chợ Đêm Hội An (Đường Nguyễn Hoàng)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'An Hội Island',
            vi: 'Đảo An Hội'
          },
          duration: {
            en: 'Evening · 6:00 – 10:00 PM',
            vi: 'Buổi tối · 18:00 – 22:00'
          },
          address: 'Đường Nguyễn Hoàng, Minh An, Hội An',
          desc: {
            en: 'Lively pedestrian street right across the bridge from Old Town with glowing lantern stalls, souvenirs, and grilled street snacks.',
            vi: 'Con phố đi bộ sôi động ngay bên kia cầu An Hội với gian hàng đèn lồng rực rỡ, đồ lưu niệm và món ăn vặt nướng.'
          },
          tip: {
            en: 'Best right after dinner — great spot for lantern photos.',
            vi: 'Đi dạo sau bữa tối rất vui — chụp hình với dãy đèn lồng cực đẹp.'
          }
        },
        {
          id: 'ha-thanh-cao-lau',
          num: 4,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 15.88192,
          lng: 108.32820,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Thanh+Cao+Lau+26+Thai+Phien+Hoi+An',
          title: {
            en: 'Thanh Cao Lầu',
            vi: 'Cao Lầu Thanh'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: '26 Thái Phiên (5 min walk from Old Town)',
            vi: '26 Thái Phiên (cách phố cổ 5 phút đi bộ)'
          },
          duration: {
            en: 'Breakfast or Lunch',
            vi: 'Bữa sáng hoặc trưa'
          },
          address: '26 Thái Phiên, Minh An, Hội An',
          desc: {
            en: 'Local favorite family shop for Hội An’s signature chewy cao lầu noodles with smoky pork, crispy croutons, and fresh herbs.',
            vi: 'Quán gia truyền nổi tiếng với người địa phương cho món cao lầu sợi dai, thịt xá xíu đậm đà và rau sống.'
          },
          tip: {
            en: 'Go before 2 PM — they often sell out early (closed Thursdays).',
            vi: 'Nên đi trước 14:00 vì quán hay hết sớm (nghỉ thứ Năm).'
          }
        },
        {
          id: 'ha-com-ga-ba-buoi',
          num: 5,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 15.87886,
          lng: 108.32872,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Com+Ga+Ba+Buoi+22+Phan+Chu+Trinh+Hoi+An',
          title: {
            en: 'Cơm Gà Bà Buội (Hội An Chicken Rice)',
            vi: 'Cơm Gà Bà Buội'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: '22 Phan Châu Trinh, Old Town',
            vi: '22 Phan Châu Trinh, Phố Cổ'
          },
          duration: {
            en: 'Lunch or Dinner',
            vi: 'Bữa trưa hoặc tối'
          },
          address: '22 Phan Châu Trinh, Minh An, Hội An',
          desc: {
            en: 'Classic Hội An chicken rice — shredded chicken, herbs, and pickled onions over fragrant yellow rice cooked in chicken broth.',
            vi: 'Quán cơm gà trứ danh Hội An với cơm nấu nước luộc gà vàng thơm, gà xé trộn rau răm và hành tây.'
          },
          tip: {
            en: 'If the line is long at lunch, Cơm Gà Nga down the street (8 Phan Châu Trinh) is also great.',
            vi: 'Nếu trưa đông quá, có thể ghé Cơm Gà Nga gần đó (8 Phan Châu Trinh) cũng rất ngon.'
          }
        },
        {
          id: 'ha-mi-quang-ong-hai',
          num: 6,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 15.88255,
          lng: 108.33240,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Mi+Quang+Ong+Hai+6A+Truong+Minh+Luong+Hoi+An',
          title: {
            en: 'Mì Quảng Ông Hai',
            vi: 'Mì Quảng Ông Hai'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: '6A Trương Minh Lượng',
            vi: '6A Trương Minh Lượng'
          },
          duration: {
            en: 'Breakfast, Lunch or Dinner',
            vi: 'Sáng, Trưa hoặc Tối'
          },
          address: '6A Trương Minh Lượng, Cẩm Châu, Hội An',
          desc: {
            en: 'Neighborhood favorite for central Vietnam’s signature turmeric noodles (mì quảng) topped with pork, shrimp, peanuts, and a crispy sesame rice cracker.',
            vi: 'Quán quen của người địa phương với món mì Quảng chuẩn vị gồm thịt, tôm, đậu phộng rang và bánh tráng mè giòn.'
          },
          tip: {
            en: 'Break the giant sesame cracker right into the bowl before mixing.',
            vi: 'Bẻ nhỏ bánh tráng mè vào tô rồi trộn đều ăn cực cuốn.'
          }
        },
        {
          id: 'ha-roving-chillhouse',
          num: 7,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 15.89195,
          lng: 108.34890,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Roving+Chillhouse+Hoi+An',
          title: {
            en: 'Roving Chillhouse',
            vi: 'Roving Chillhouse'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Cẩm Châu Rice Fields (10 mins from town)',
            vi: 'Đồng lúa Cẩm Châu (10 phút từ phố cổ)'
          },
          duration: {
            en: 'Afternoon · Sunset',
            vi: 'Buổi chiều · Hoàng hôn'
          },
          address: 'Đường Nguyễn Trãi, Thanh Tây, Cẩm Châu, Hội An',
          desc: {
            en: 'Open-air café and cocktail deck set right in the middle of the green rice fields — super relaxing for coffee, bites, or sunset drinks.',
            vi: 'Quán cà phê và cocktail không gian mở nằm ngay giữa cánh đồng lúa xanh mát — rất chill vào buổi chiều hoàng hôn.'
          },
          tip: {
            en: 'Go around 4 PM for golden hour over the rice paddies.',
            vi: 'Ghé khoảng 16:00 để đón nắng chiều trên đồng lúa đẹp nhất.'
          }
        },
        {
          id: 'ha-the-deck',
          num: 8,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 15.87562,
          lng: 108.32165,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Deck+Hoi+An+39+Dao+Duy+Tu',
          title: {
            en: 'The Deck Hoi An (Rooftop Bar)',
            vi: 'The Deck Hoi An (Rooftop Bar)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: '39 Đào Duy Từ (Riverfront)',
            vi: '39 Đào Duy Từ (Ven sông)'
          },
          duration: {
            en: 'Sunset · Evening Drinks',
            vi: 'Hoàng hôn · Buổi tối'
          },
          address: 'Hotel Royal Hoi An, 39 Đào Duy Từ, Cẩm Phô, Hội An',
          desc: {
            en: 'The highest rooftop bar in Hội An with wide views over the Thu Bồn River and Ancient Town — great for sunset cocktails or a nightcap.',
            vi: 'Rooftop bar cao nhất Hội An nhìn toàn cảnh sông Thu Bồn và phố cổ — rất hợp để uống cocktail ngắm hoàng hôn hoặc chill buổi tối.'
          },
          tip: {
            en: 'Open to non-hotel guests; arrive right before sunset for the best seats.',
            vi: 'Mở cửa cho khách bên ngoài; ghé trước hoàng hôn để chọn chỗ đẹp nhất.'
          }
        },
        {
          id: 'ha-infinity-esport',
          num: 9,
          type: 'gaming',
          cat: 'gaming',
          pick: false,
          fitIgnoreOnAll: true,
          lat: 15.97812,
          lng: 108.25097,
          mapsUrl: 'https://www.google.com/maps/place/INFINITY+ESPORT+STADIUM/@15.9781211,108.2509723,16z/data=!3m1!4b1!4m6!3m5!1s0x31752ff7d72ec9d9:0x6b4c345e41069c4b!8m2!3d15.9781211!4d108.2509723',
          title: {
            en: 'INFINITY ESPORT STADIUM (Đà Nẵng)',
            vi: 'INFINITY ESPORT STADIUM (Đà Nẵng)'
          },
          tag: {
            en: 'Internet Café',
            vi: 'Quán Net'
          },
          area: {
            en: 'Ngũ Hành Sơn, Đà Nẵng (~35 min from Hội An)',
            vi: 'Ngũ Hành Sơn, Đà Nẵng (~35 phút từ Hội An)'
          },
          duration: {
            en: 'Open 24 Hours · 4.7★ Esports Arena',
            vi: 'Mở cửa 24/7 · 4.7★ Cyber Game'
          },
          address: '236 Nam Kỳ Khởi Nghĩa, Ngũ Hành Sơn, Đà Nẵng',
          desc: {
            en: 'Closest genuinely modern, clean CyberCore esports arena (4.7★) — sleek LED halls, wide aisles, and a full drink bar right on the road between Hội An and Đà Nẵng.',
            vi: 'Cyber game hiện đại, sạch đẹp gần Hội An nhất (4.7★) — không gian rộng rãi chuẩn esports ngay trục đường đi Đà Nẵng.'
          },
          tip: {
            en: 'Hội An itself only has basic old-school shops, so this is well worth the short Grab up to south Đà Nẵng.',
            vi: 'Trong phố cổ Hội An chỉ có tiệm net nhỏ kiểu cũ nên đi Grab lên đây chơi sướng hơn nhiều.'
          }
        },
        {
          id: 'ha-36-cyber',
          num: 10,
          type: 'gaming',
          cat: 'gaming',
          pick: false,
          fitIgnoreOnAll: true,
          lat: 15.97781,
          lng: 108.25955,
          mapsUrl: 'https://www.google.com/maps/place/36+Cyber+Gaming/@15.9778075,108.2595463,16z/data=!3m1!4b1!4m6!3m5!1s0x314211754f0dab77:0xabee98c6d0a780e9!8m2!3d15.9778075!4d108.2595463',
          title: {
            en: '36 Cyber Gaming (Đà Nẵng)',
            vi: '36 Cyber Gaming (Đà Nẵng)'
          },
          tag: {
            en: 'Internet Café',
            vi: 'Quán Net'
          },
          area: {
            en: 'Ngũ Hành Sơn, Đà Nẵng (~35 min from Hội An)',
            vi: 'Ngũ Hành Sơn, Đà Nẵng (~35 phút từ Hội An)'
          },
          duration: {
            en: 'Open 24 Hours · 4.6★ Cyber Café',
            vi: 'Mở cửa 24/7 · 4.6★ Cyber Game'
          },
          address: 'Lô 116–117 Nam Kỳ Khởi Nghĩa, Ngũ Hành Sơn, Đà Nẵng',
          desc: {
            en: 'Spacious 24/7 modern gaming lounge (4.6★) with comfortable armchair-style gaming seats, a dedicated FPS zone, and a billiards area.',
            vi: 'Phòng máy 24/7 rộng rãi, hiện đại (4.6★) với ghế sofa gaming êm ái, khu FPS riêng và bàn bida.'
          },
          tip: {
            en: 'Just 1 minute down the same road from INFINITY ESPORT STADIUM.',
            vi: 'Nằm ngay cùng tuyến đường cách INFINITY ESPORT STADIUM chỉ 1 phút.'
          }
        }
      ]
    },
    {
      id: 'hanoi',
      num: '03',
      center: [21.0335, 105.8475],
      zoom: 13,
      name: {
        en: 'Hà Nội',
        vi: 'Hà Nội'
      },
      dates: {
        en: 'Dec 29+ · North Vietnam',
        vi: 'Từ 29/12 · Miền Bắc'
      },
      weather: {
        en: '14–21°C · Crisp Winter',
        vi: '14–21°C · Se lạnh mùa đông'
      },
      tagline: {
        en: 'Where Minh’s family is from — lakes, Old Quarter walks, and unbeatable northern street food.',
        vi: 'Quê gia đình Minh — dạo hồ, khám phá phố cổ và thưởng thức ẩm thực Hà Nội.'
      },
      stayTip: {
        en: 'Tip: Pack a light jacket! Stay near Hoàn Kiếm Lake (walkable) or West Lake (quieter).',
        vi: 'Mẹo nhỏ: Nhớ mang áo khoác nhẹ! Nên ở quanh Hồ Hoàn Kiếm (tiện đi bộ) hoặc Hồ Tây (yên bình).'
      },
      places: [
        {
          id: 'hn-hoan-kiem',
          num: 1,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 21.02878,
          lng: 105.85236,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hoan+Kiem+Lake+Hanoi',
          title: {
            en: 'Hoàn Kiếm Lake, Ngọc Sơn Temple & Old Quarter',
            vi: 'Hồ Hoàn Kiếm, Đền Ngọc Sơn & Phố Cổ (36 Phố Phường)'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Hoàn Kiếm',
            vi: 'Quận Hoàn Kiếm'
          },
          duration: {
            en: 'Half Day · Anytime',
            vi: 'Nửa ngày · Bất cứ lúc nào'
          },
          address: 'Hồ Hoàn Kiếm & Khu Phố Cổ, Quận Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Central lake walk, red bridge to Ngọc Sơn Temple, car-free weekend walking street, and the historic 36 guild streets right next door.',
            vi: 'Dạo quanh hồ trung tâm, qua cầu Thê Húc vào đền Ngọc Sơn, đi phố đi bộ cuối tuần và khám phá 36 phố phường ngay sát bên.'
          },
          tip: {
            en: 'Peaceful at 7 AM, lively at night — especially on weekends.',
            vi: 'Sáng sớm rất yên bình, buổi tối và cuối tuần cực kỳ nhộn nhịp.'
          }
        },
        {
          id: 'hn-train-street',
          num: 2,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 21.03195,
          lng: 105.84422,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hanoi+Train+Street',
          title: {
            en: 'Hanoi Train Street',
            vi: 'Phố Đường Tàu Hà Nội'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Phùng Hưng / Trần Phú',
            vi: 'Phùng Hưng / Trần Phú'
          },
          duration: {
            en: '1 hr · Afternoon / Evening',
            vi: '1 tiếng · Chiều / Tối'
          },
          address: 'Phố Phùng Hưng & Trần Phú, Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Grab a coffee at a tiny café right next to the active train tracks running through the neighborhood.',
            vi: 'Ngồi uống cà phê ngay sát đường tàu chạy xuyên qua khu phố.'
          },
          tip: {
            en: 'Ask a café host there for the next train time.',
            vi: 'Hỏi chủ quán cà phê ở đó để biết giờ tàu chạy gần nhất.'
          }
        },
        {
          id: 'hn-west-lake',
          num: 3,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 21.05450,
          lng: 105.82350,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=West+Lake+Ho+Tay+Hanoi',
          title: {
            en: 'West Lake (Hồ Tây)',
            vi: 'Hồ Tây'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Tây Hồ',
            vi: 'Quận Tây Hồ'
          },
          duration: {
            en: 'Late Afternoon · Sunset',
            vi: 'Cuối chiều · Hoàng hôn'
          },
          address: 'Hồ Tây, Quận Tây Hồ, Hà Nội',
          desc: {
            en: 'Hanoi’s biggest lake — relaxed waterfront streets lined with cafés, bakeries, and lakeside restaurants.',
            vi: 'Hồ lớn nhất Hà Nội với những con đường ven hồ thoáng đãng, nhiều quán cà phê và nhà hàng đẹp.'
          },
          tip: {
            en: 'Great spot for sunset.',
            vi: 'Ngắm hoàng hôn ở đây rất đẹp.'
          }
        },
        {
          id: 'hn-long-bien',
          num: 4,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 21.04340,
          lng: 105.85880,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Long+Bien+Bridge+Hanoi',
          title: {
            en: 'Long Biên Bridge',
            vi: 'Cầu Long Biên'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Hoàn Kiếm / Long Biên',
            vi: 'Hoàn Kiếm / Long Biên'
          },
          duration: {
            en: '30–45 mins · Golden Hour',
            vi: '30–45 phút · Chiều tà'
          },
          address: 'Cầu Long Biên, Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Historic 1902 steel bridge over the Red River — great walk and photo spot overlooking the river and banana island below.',
            vi: 'Cây cầu thép lịch sử từ năm 1902 bắc qua sông Hồng — địa điểm đi bộ và chụp ảnh mang đậm dấu ấn Hà Nội.'
          },
          tip: {
            en: 'Best right before sunset with a cup of hot tea or roasted corn.',
            vi: 'Đẹp nhất lúc gần hoàng hôn.'
          }
        },
        {
          id: 'hn-bun-cha',
          num: 5,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 21.01800,
          lng: 105.85420,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bun+Cha+Huong+Lien+Hanoi',
          title: {
            en: 'Bún Chả (Hương Liên / Đắc Kim / Hàng Quạt)',
            vi: 'Bún Chả (Hương Liên / Đắc Kim / Hàng Quạt)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Old Quarter / Hai Bà Trưng',
            vi: 'Phố Cổ / Hai Bà Trưng'
          },
          duration: {
            en: 'Lunch or Dinner',
            vi: 'Bữa trưa hoặc tối'
          },
          address: '24 Lê Văn Hưu (Hương Liên) & Old Quarter, Hà Nội',
          desc: {
            en: 'Hanoi’s signature grilled pork patties and pork belly served in sweet-savory broth with rice vermicelli and fresh herbs.',
            vi: 'Món đặc sản Hà Nội gồm chả nướng than hoa thơm lừng ăn kèm nước mắm chua ngọt, bún và rau sống.'
          },
          tip: {
            en: 'Always add a side of crispy crab spring rolls (nem cua bể).',
            vi: 'Nhớ gọi thêm nem cua bể chiên giòn ăn kèm nhé!'
          }
        },
        {
          id: 'hn-pho-bo',
          num: 6,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 21.03326,
          lng: 105.84664,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pho+Gia+Truyen+Bat+Dan+Hanoi',
          title: {
            en: 'Northern Phở Bò (Bát Đàn / Phở Thìn)',
            vi: 'Phở Bò Hà Nội (Phở Bát Đàn / Phở Thìn)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Old Quarter',
            vi: 'Phố Cổ, Hoàn Kiếm'
          },
          duration: {
            en: 'Breakfast or Lunch',
            vi: 'Bữa sáng hoặc trưa'
          },
          address: '49 Bát Đàn, Cửa Đông, Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Classic northern-style beef phở with clear, savory broth — simpler and cleaner than Saigon phở, and unbeatable in December.',
            vi: 'Phở bò chuẩn vị Bắc với nước dùng thanh ngọt đậm đà — ăn nóng giữa trời đông Hà Nội là hết ý.'
          },
          tip: {
            en: 'Dip fried dough sticks (quẩy) into the broth!',
            vi: 'Gọi thêm quẩy giòn chấm nước phở là chuẩn vị Hà Nội!'
          }
        },
        {
          id: 'hn-cha-ca',
          num: 7,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 21.03242,
          lng: 105.84463,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cha+Ca+Thang+Long+Hanoi',
          title: {
            en: 'Chả Cá Thăng Long',
            vi: 'Chả Cá Thăng Long'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Old Quarter',
            vi: 'Phố Cổ, Hoàn Kiếm'
          },
          duration: {
            en: 'Lunch or Dinner',
            vi: 'Bữa trưa hoặc tối'
          },
          address: '6B Đường Thành, Cửa Đông, Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Sizzling turmeric-marinated fish cooked right at your table with piles of fresh dill, scallions, peanuts, and rice noodles.',
            vi: 'Chả cá tẩm nghệ chiên nóng tại bàn cùng thật nhiều thì là, hành hoa, lạc rang và bún.'
          },
          tip: {
            en: 'Great sit-down meal for groups.',
            vi: 'Rất thích hợp đi ăn cùng nhóm bạn.'
          }
        },
        {
          id: 'hn-banh-cuon',
          num: 8,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 21.03480,
          lng: 105.85110,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Banh+Cuon+Gia+Truyen+Hang+Ga+Hanoi',
          title: {
            en: 'Bánh Cuốn & Xôi Xéo',
            vi: 'Bánh Cuốn & Xôi Xéo'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Old Quarter',
            vi: 'Phố Cổ, Hoàn Kiếm'
          },
          duration: {
            en: 'Morning Street Breakfast',
            vi: 'Bữa sáng đường phố'
          },
          address: 'Khu Phố Cổ, Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Classic Hanoi morning eats — thin freshly steamed rice rolls filled with pork & mushroom (bánh cuốn) and mung-bean sticky rice (xôi xéo).',
            vi: 'Hai món sáng quen thuộc của người Hà Nội: bánh cuốn nóng tráng tại chỗ và xôi xéo hành phi béo bùi.'
          },
          tip: {
            en: 'Best before 10 AM while everything is freshly steamed.',
            vi: 'Ăn trước 10 giờ sáng lúc còn nóng hổi là ngon nhất.'
          }
        },
        {
          id: 'hn-ta-hien',
          num: 9,
          type: 'food',
          cat: 'food',
          pick: false,
          lat: 21.03457,
          lng: 105.85226,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ta+Hien+Beer+Street+Hanoi',
          title: {
            en: 'Tạ Hiện Beer Street & Đồng Xuân Night Market',
            vi: 'Phố Bia Tạ Hiện & Chợ Đêm Đồng Xuân'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Old Quarter',
            vi: 'Phố Cổ, Hoàn Kiếm'
          },
          duration: {
            en: 'Evening · Nightlife',
            vi: 'Buổi tối'
          },
          address: 'Phố Tạ Hiện & Chợ Đêm Đồng Xuân, Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Lively pedestrian corner with tiny plastic stools, fresh draft Bia Hơi, street skewers, and the weekend night market nearby.',
            vi: 'Góc phố đêm sôi động với ghế nhựa vỉa hè, bia hơi mát lạnh, đồ nướng và chợ đêm cuối tuần ngay gần đó.'
          },
          tip: {
            en: 'The night market runs Friday through Sunday evenings.',
            vi: 'Chợ đêm mở từ tối thứ Sáu đến tối Chủ Nhật.'
          }
        },
        {
          id: 'hn-cafe-giang',
          num: 10,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 21.03239,
          lng: 105.85426,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafe+Giang+39+Nguyen+Huu+Huan+Hanoi',
          title: {
            en: 'Cà Phê Giảng (Original Egg Coffee)',
            vi: 'Cà Phê Giảng (Cà phê trứng)'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Old Quarter',
            vi: 'Phố Cổ, Hoàn Kiếm'
          },
          duration: {
            en: '45 mins · Morning or Afternoon',
            vi: '45 phút · Sáng hoặc Chiều'
          },
          address: '39 Nguyễn Hữu Huân, Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'The original 1946 shop that invented Hanoi’s famous egg coffee (cà phê trứng).',
            vi: 'Quán cà phê lâu đời từ năm 1946, nơi khởi nguồn món cà phê trứng nổi tiếng của Hà Nội.'
          },
          tip: {
            en: 'Order it hot in December — look for the small alley entrance.',
            vi: 'Trời lạnh gọi ly nóng rất ngon — quán nằm trong con ngõ nhỏ.'
          }
        },
        {
          id: 'hn-ocean-gaming',
          num: 11,
          type: 'gaming',
          cat: 'gaming',
          pick: false,
          lat: 21.02505,
          lng: 105.81877,
          mapsUrl: 'https://www.google.com/maps/place/Ocean+Gaming+Center/@21.025047,105.8187737,17z/data=!4m7!3m6!1s0x3135abb75a077ca5:0x7620245cab519c9!8m2!3d21.025047!4d105.8187737!16s%2Fg%2F11khrh1wf8',
          title: {
            en: 'Ocean Gaming Center',
            vi: 'Ocean Gaming Center'
          },
          tag: {
            en: 'Internet Café',
            vi: 'Quán Net'
          },
          area: {
            en: '3rd Floor, 168 Ngọc Khánh, Ba Đình',
            vi: 'Tầng 3, 168 Ngọc Khánh, Ba Đình'
          },
          duration: {
            en: 'Open 24 Hours · 4.7★ Cyber Café',
            vi: 'Mở cửa 24/7 · 4.7★ Cyber Game'
          },
          address: 'Tầng 3, 168 P. Ngọc Khánh, Giảng Võ, Ba Đình, Hà Nội',
          desc: {
            en: 'Top-rated 24/7 Hanoi gaming center (4.7★, 560+ reviews) with strong rigs, clean space, and in-seat food and drink ordering.',
            vi: 'Phòng máy 24/7 được đánh giá rất cao (4.7★) với dàn máy mạnh, không gian sạch đẹp và gọi đồ ăn nước uống tại chỗ.'
          },
          tip: {
            en: 'About 10–15 minutes by Grab from Hoàn Kiếm Lake.',
            vi: 'Cách Hồ Hoàn Kiếm khoảng 10–15 phút đi Grab.'
          }
        },
        {
          id: 'hn-leo-gaming',
          num: 12,
          type: 'gaming',
          cat: 'gaming',
          pick: false,
          lat: 21.00853,
          lng: 105.83444,
          mapsUrl: 'https://www.google.com/maps/place/LEO+GAMING+CENTER+CS4/@21.0085263,105.8344407,17z/data=!4m8!3m7!1s0x3135ad0015309a57:0xceef2429431ebd7f!8m2!3d21.0085263!4d105.8344407!9m1!1b1!16s%2Fg%2F11mz7z36xj',
          title: {
            en: 'LEO Gaming Center (Phạm Ngọc Thạch)',
            vi: 'LEO Gaming Center (Phạm Ngọc Thạch)'
          },
          tag: {
            en: 'Internet Café',
            vi: 'Quán Net'
          },
          area: {
            en: 'B14 Phạm Ngọc Thạch, Đống Đa',
            vi: 'B14 Phạm Ngọc Thạch, Đống Đa'
          },
          duration: {
            en: 'Open 24 Hours · 4.8★ Cyber Café',
            vi: 'Mở cửa 24/7 · 4.8★ Cyber Game'
          },
          address: 'B14 Phạm Ngọc Thạch, Kim Liên, Đống Đa, Hà Nội',
          desc: {
            en: 'High-rated 24/7 modern cyber café (4.8★) in central Đống Đa with crisp monitors, pro peripherals, and a full snack/drink menu.',
            vi: 'Cyber game hiện đại mở 24/7 (4.8★) tại Đống Đa với màn hình đẹp, gear xịn và đầy đủ đồ ăn nước uống.'
          },
          tip: {
            en: 'Top up at the counter and order noodles or drinks right from the PC.',
            vi: 'Nạp tài khoản tại quầy và gọi mì, nước uống ngay trên máy.'
          }
        }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 4. REGISTRY CASH FUNDS (Edit amounts, progress, or add/remove items)
  // --------------------------------------------------------------------------
  registryItems: [
    {
      id: 'dancing-shoes',
      image: 'assets/images/fund-dancing-shoes.jpg',
      goal: 300,
      raised: 49,
      status: 'available',
      title: {
        en: 'For more dancing shoes',
        vi: 'Thêm giày khiêu vũ'
      },
      subtitle: {
        en: 'So we never miss a beat on the swing floor',
        vi: 'Để hai đứa nhảy hết mình trên sàn swing'
      }
    },
    {
      id: 'adventures',
      image: 'assets/images/fund-adventures.jpg',
      goal: 2000,
      raised: 0,
      status: 'available',
      title: {
        en: 'For more adventures together',
        vi: 'Cho những chuyến phiêu lưu cùng nhau'
      },
      subtitle: {
        en: 'Future travels, passport stamps & unforgettable trips',
        vi: 'Những hành trình khám phá thế giới cùng nhau'
      }
    },
    {
      id: 'dancing-events',
      image: 'assets/images/fund-dancing-events.jpg',
      goal: 1500,
      raised: 0,
      status: 'available',
      title: {
        en: 'For more dancing events',
        vi: 'Cho các sự kiện khiêu vũ'
      },
      subtitle: {
        en: 'Swing festivals, workshops & live jazz nights',
        vi: 'Lễ hội swing, workshop và đêm nhạc jazz'
      }
    },
    {
      id: 'nice-dinners',
      image: 'assets/images/fund-dinners.jpg',
      goal: 500,
      raised: 0,
      status: 'available',
      title: {
        en: 'For nice dinners',
        vi: 'Cho những bữa tối lãng mạn'
      },
      subtitle: {
        en: 'Date nights and celebratory toasts as newlyweds',
        vi: 'Những buổi hẹn hò ngọt ngào của vợ chồng son'
      }
    },
    {
      id: 'new-house',
      image: 'assets/images/fund-house.jpg',
      goal: 4000,
      raised: 200,
      status: 'available',
      title: {
        en: 'For our new house',
        vi: 'Cho tổ ấm mới của hai đứa'
      },
      subtitle: {
        en: 'Helping us build a warm home together',
        vi: 'Góp gạch xây dựng ngôi nhà nhỏ ấm cúng'
      }
    },
    {
      id: 'gym-memberships',
      image: 'assets/images/fund-gym.jpg',
      goal: 750,
      raised: 0,
      status: 'available',
      title: {
        en: 'For gym memberships',
        vi: 'Cho thẻ tập gym'
      },
      subtitle: {
        en: 'Staying strong for all the snacks & dancing',
        vi: 'Giữ sức khỏe để ăn ngon và nhảy sung'
      }
    },
    {
      id: 'meme-content',
      image: 'assets/images/fund-memes.jpg',
      goal: 50,
      raised: 0,
      status: 'available',
      title: {
        en: 'For more meme content',
        vi: 'Cho thêm thật nhiều meme'
      },
      subtitle: {
        en: 'Keeping the group chat undefeated',
        vi: 'Nguồn năng lượng tiếng cười mỗi ngày'
      }
    },
    {
      id: 'thy-snacks',
      image: 'assets/images/fund-snacks.jpg',
      goal: 100,
      raised: 100,
      status: 'purchased',
      title: {
        en: 'For Thy to buy more snacks',
        vi: 'Cho Thy mua thêm đồ ăn vặt'
      },
      subtitle: {
        en: 'Fully funded — snack cabinet secured!',
        vi: 'Đã đủ quỹ — tủ đồ ăn vặt đã được đảm bảo!'
      }
    }
  ],

  // --------------------------------------------------------------------------
  // 5. BILINGUAL TEXT CONTENT (English & Vietnamese)
  // --------------------------------------------------------------------------
  i18n: {
    en: {
      pageTitle: 'Minh & Thy — December 25, 2026 | Ho Chi Minh City',
      siteTitle: 'Minh & Thy',
      nav: {
        home: 'Home',
        schedule: 'Schedule',
        travel: 'Travel',
        registry: 'Registry',
        games: 'Games',
        faqs: 'FAQs',
        rsvp: 'RSVP'
      },
      hero: {
        eyebrow: 'Celebrate With Us in Saigon',
        bride: 'Thy Do',
        and: '&',
        groom: 'Minh Hoang',
        date: 'December 25, 2026',
        location: 'Ho Chi Minh City, Vietnam',
        cta: 'RSVP',
        countdown: {
          days: 'days',
          hours: 'hours',
          minutes: 'min',
          seconds: 'sec',
          today: 'Today is the day! Welcome to Ho Chi Minh City!',
          married: 'Happily Married!'
        }
      },
      schedule: {
        endsAt: '2026-12-26T00:00:00+07:00',
        eyebrow: 'The Wedding Reception · Christmas Evening',
        heading: 'Friday, December 25, 2026',
        venueLine: 'GEM Center · Castor Hall (5th Floor) · 8 Nguyễn Bỉnh Khiêm, District 1, Ho Chi Minh City',
        pills: ['6:00 PM – 10:00 PM', 'Semi-Formal / Cocktail Attire', 'Indoor · Air-Conditioned'],
        addToCalendar: 'Add to Calendar',
        mapBtn: 'Open in Google Maps',
        event: {
          id: 'wedding-reception',
          title: 'Wedding Reception',
          startICS: '20261225T180000',
          endICS: '20261225T220000',
          venue: 'GEM Center — Castor Hall (5th Floor)',
          address: '8 Đường Nguyễn Bỉnh Khiêm, Đa Kao, District 1, Ho Chi Minh City 70000, Vietnam',
          mapsUrl: 'https://maps.google.com/?cid=8149787302180688878',
          attire: 'Semi-Formal / Cocktail Attire · Indoor',
          description: [
            'Join Minh & Thy for their Christmas evening wedding reception at GEM Center (Castor Hall, 5th Floor) — doors open at 6:00 PM, ceremony starts promptly at 7:00 PM, dinner banquet, live music, and swing dancing.'
          ]
        },
        program: [
          {
            time: '6:00 PM',
            title: 'Doors Open & Welcome Photos',
            desc: 'Arrive at Castor Hall (5th Floor), enjoy welcome drinks, and take photos with Minh & Thy. Ceremony begins promptly at 7:00 PM.'
          },
          {
            time: '7:00 PM',
            title: 'Wedding Ceremony & Opening Toast',
            desc: 'Grand entrance of the bride & groom, ceremony celebration, and our opening champagne toast.'
          },
          {
            time: '7:30 PM',
            title: 'Dinner Banquet',
            desc: 'Multi-course dinner served as Minh, Thy, and both families visit every table.'
          },
          {
            time: '8:15 PM',
            title: 'Live Music & Toasts',
            desc: 'Live music and heartfelt speeches from family and close friends.'
          },
          {
            time: '9:00 PM',
            title: 'First Dance & Swing Dancing',
            desc: 'Our first dance as newlyweds, followed by open swing dancing and warm farewells until 10:00 PM.'
          }
        ],
        arrivalNote: 'Christmas night tip: District 1 traffic can be lively on December 25 — we recommend leaving 15–20 minutes early via Grab and heading straight up to Castor Hall on the 5th Floor.',
        wednesday: {
          eyebrow: 'Pre-Wedding · Wednesday, December 23, 2026',
          title: 'Swing Social Night',
          note: 'Already in Saigon (or landing by Wednesday)? Come hang out with us! There’s a local Wednesday-night swing social at Sofitel Saigon Plaza, about 5 minutes from GEM Center. We’re planning to grab dinner first, catch Set 2, and hang out before and after.',
          expandLabel: 'Expand',
          collapseLabel: 'Collapse',
          stay: {
            label: 'Swing Social Location',
            name: 'Sofitel Saigon Plaza',
            address: '17 Lê Duẩn, Bến Nghé, District 1, Ho Chi Minh City (~5 minutes from GEM Center)',
            mapsUrl: 'https://maps.app.goo.gl/Ei8TmgLXUveMbF6w8',
            mapBtn: 'Open in Google Maps'
          },
          items: [
            {
              time: '7:30 PM',
              title: 'Pre-Social Group Dinner — Quán Nem',
              desc: 'Meet us at Quán Nem Restaurant (15E Nguyễn Thị Minh Khai, District 1) for dinner before heading over to Sofitel Saigon Plaza for Set 2 of the swing social.',
              links: [
                { label: 'Quán Nem Restaurant on Google Maps', url: 'https://maps.app.goo.gl/v6NhXKMP6xkjioB3A?g_st=ic' }
              ]
            },
            {
              time: '9:30 – 11:00 PM',
              title: 'Local Swing Social — Set 2',
              desc: 'Join us at Sofitel Saigon Plaza for Set 2 of the local swing social — Minh is DJ-ing with a super chill vibe leaning faster for Balboa plus some Slow Bal, and plenty of time to hang out before and after.',
              links: [
                { icon: '🎵', label: 'Listen to Minh’s DJ Playlist on Spotify', url: 'https://open.spotify.com/playlist/2J2XsYlZ2C0UxQaozM67O8' }
              ]
            }
          ]
        },
        morning: {
          eyebrow: 'Dec 25 · Morning · Family & Wedding Party',
          title: 'Tea Ceremony',
          note: 'In traditional Vietnamese weddings, groomsmen and bridesmaids play an active ceremonial role in carrying and receiving the symbolic gift trays (mâm quả). The morning tea ceremony is private for family, the wedding party, and invited guests. Thank you all so much for helping us!',
          expandLabel: 'Expand',
          collapseLabel: 'Collapse',
          keyLabel: '★ Please be on time',
          items: [
            {
              time: '7:30 AM',
              key: true,
              title: 'Wedding Party Gathers',
              desc: 'Groomsmen gather at Minh’s apartment (Vinhomes Landmark 3, Vinhomes Central Park, Bình Thạnh); bridesmaids gather at Thy’s home (29 Dương Văn An, Bình Trưng ward).',
              links: [
                { label: 'Minh’s apartment on Google Maps', url: 'https://maps.app.goo.gl/Lxkh2V2ffuYfe6KC6' },
                { label: 'Thy’s home on Google Maps', url: 'https://www.google.com/maps/search/?api=1&query=29+Duong+Van+An,+Binh+Trung,+Ho+Chi+Minh+City' }
              ]
            },
            {
              time: '7:30 – 9:00 AM',
              title: 'Photos, Hanging Out & Ceremony Walkthrough',
              desc: 'Getting-ready photos in traditional clothes, hanging out, and running through the ceremony steps you need to know.'
            },
            {
              time: '9:05 AM',
              key: true,
              title: 'Groomsmen Head to Thy’s Home',
              desc: 'Groomsmen leave Minh’s apartment for Thy’s home.'
            },
            {
              time: '9:20 – 10:45 AM',
              title: 'Ceremony at Thy’s Home',
              desc: 'The tea ceremony at Thy’s home, with lots of photos and lots of talking in Vietnamese 😅'
            },
            {
              time: '10:45 – 11:30 AM',
              key: true,
              title: 'Final Ceremony at Minh’s Home',
              desc: 'The whole party heads to Minh’s home for the last ceremony.'
            },
            {
              time: '11:30 AM – 1:30 PM',
              title: 'Lunch on Floor 66',
              desc: 'We’ll walk over to the Landmark tower, floor 66, for lunch with family and close friends.',
              links: [{ label: 'Lunch spot on Google Maps', url: 'https://maps.app.goo.gl/fJBdazAkJ8G1y5Gv8' }]
            }
          ],
          checklist: {
            label: 'Notes & Checklist',
            items: [
              'Groomsmen and bridesmaids wear traditional clothes from 7:30 to 11:30 AM.',
              'Groomsmen: please bring your beige pants. We’ll have the top ready for you.',
              'Bridesmaids: we’ll prepare both the top and bottom for you. There are no pockets, so bring a handbag or purse.',
              'Everyone: bring a change of clothes for lunch if you like, since it will be hot and humid.',
              'Everyone: bring a fan (or your jisuu fan) and sunglasses.',
              'Outfit return: hand your traditional outfit back after lunch or bring it to the evening reception.',
              'Times marked ★ are very important to both families (the stars need to align!). If you can’t make one, please let us know in advance or as soon as possible.'
            ]
          }
        },
        hoian: {
          endsAt: '2026-12-30T00:00:00+07:00',
          eyebrow: 'Post-Wedding Trip · December 26 – 29, 2026',
          title: 'Hội An Getaway',
          note: 'A relaxed post-wedding trip for friends and family joining us after Saigon. Many of us are flying together on VJ630 (Dec 26, 4:30 PM – 5:50 PM), with two 16-seater vans arranged for airport pickup from Đà Nẵng (DAD) to the resort.',
          expandLabel: 'Expand',
          collapseLabel: 'Collapse',
          checklist: {
            label: 'Good to Know at the Resort',
            groups: [
              {
                title: 'Hours',
                items: [
                  { name: 'Breakfast', text: '6:30 – 10:00 AM at An Bistro. Busiest 8:00 – 9:00 AM.' },
                  { name: 'Main pool', text: '6:30 AM – 7:00 PM' },
                  { name: 'Infinity pool', text: '6:30 AM – 10:00 PM. Children must be over 1.4 m tall.' },
                  { name: 'Gym', text: '6:30 AM – 6:00 PM' },
                  { name: 'Kids’ area', text: '9:00 AM – 6:00 PM' },
                  { name: 'Zense Spa', text: '10:00 AM – 6:00 PM (extra charge)' }
                ]
              },
              {
                title: 'Getting around',
                items: [
                  { name: 'To Old Town', text: 'Free electric shuttle, one way, at 9:00 AM and 3:00 PM to 01 Hoàng Diệu. Book with the front desk.' },
                  { name: 'Bikes', text: 'Free, 6:00 AM – 10:00 PM. No riding inside the Hội An Memories island grounds after 5:00 PM, and never over Ánh Trăng bridge.' },
                  { name: 'Buggy', text: 'For guests who have trouble walking, and for groups heading toward Ánh Trăng bridge.' },
                  { name: 'Airport, Dec 29', text: 'The resort bus leaves for Đà Nẵng Airport (DAD) at 9:30 AM and 1:00 PM. Check seats with the front desk ahead of time.' }
                ]
              },
              {
                title: 'Things to do',
                items: [
                  { name: 'Hội An Impression Park', text: 'Opens 4:00 PM, mini shows 5:00 – 7:00 PM. Bring your room card to get in.' },
                  { name: 'Hội An Memories Show', text: '8:00 – 9:00 PM' },
                  { name: 'Moonshine Bar', text: '7:00 – 10:00 PM at the infinity pool (paid)' },
                  { name: 'Craft workshop', text: '3:00 – 5:00 PM at Sala Workshop: paint a nón lá or hand fan, make or paint a lantern (paid, closed Tuesdays)' },
                  { name: 'Afternoon tea', text: '3:00 – 5:00 PM at Sala Trà Đạo or in your room (paid)' },
                  { name: 'Booking', text: 'Reserve paid activities at the front desk at least 4 hours ahead.' }
                ]
              },
              {
                title: 'Your room',
                items: [
                  { name: 'Wi-Fi', text: 'HoiAnMemories, no password' },
                  { name: 'Phone', text: 'Dial 0 for the front desk, or 8 + room number for another room.' },
                  { name: 'Room numbers', text: 'With 4 digits, the first 3 are the villa or apartment and the last is the room. 6102 = 610, room 2.' },
                  { name: 'Not allowed in rooms', text: 'Smoking (2,300,000 VND cleaning fee per room), durian, seafood or jackfruit.' },
                  { name: 'Key cards', text: 'Leave yours at the front desk when you go out. Lost or damaged: 150,000 VND each.' },
                  { name: 'Umbrellas', text: 'Lost: 330,000 VND each.' },
                  { name: 'Damage', text: 'The resort charges to clean, repair or replace damaged mattresses, bed linen and amenities.' },
                  { name: 'Valuables', text: 'Keep them in the room safe.' },
                  { name: 'Children', text: 'Need an adult with them near the pools, balconies, river and stairs, and when using any resort facility.' },
                  { name: 'Check-out', text: 'Tue, Dec 29, by 12:00 PM. Late check-out depends on availability.' }
                ]
              }
            ]
          },
          tentative: 'Times are flexible and may shift slightly. “~” means around that time.',
          stay: {
            label: 'Where We’re Staying',
            name: 'Hoi An Memories Resort & Spa',
            address: 'Cồn Hến (turn left at 200 Nguyễn Tri Phương), Cẩm Nam, Hội An, Vietnam',
            mapsUrl: 'https://maps.google.com/?q=Hoi+An+Memories+Resort+%26+Spa,+200+Nguyen+Tri+Phuong,+Cam+Nam,+Hoi+An',
            mapBtn: 'Open in Google Maps',
            extraLinks: [
              { label: 'Room Assignments', url: 'assets/hoian/hoi-an-rooming.png' }
            ]
          },
          nowLabel: 'Happening now',
          nextLabel: 'Up next',
          days: [
            {
              date: 'Sat · Dec 26',
              endsAt: '2026-12-27T00:00:00+07:00',
              title: 'Travel & Welcome Dinner',
              times: [
                { time: '4:30 – 5:50 PM', startsAt: '2026-12-26T16:30:00+07:00', endsAt: '2026-12-26T17:50:00+07:00', title: 'Group flight VJ630', text: 'Saigon → Đà Nẵng. Two 16-seater vans meet us at the airport (DAD) and go straight to the resort.' },
                { time: '6:30 PM', startsAt: '2026-12-26T18:30:00+07:00', endsAt: '2026-12-26T20:30:00+07:00', title: 'Welcome dinner', text: 'Group dinner party at the resort.' },
                { time: '~8:30 PM', startsAt: '2026-12-26T20:30:00+07:00', endsAt: '2026-12-27T00:00:00+07:00', title: 'Villa gathering', text: 'Fun group activities at M&T’s villa.' }
              ]
            },
            {
              date: 'Sun · Dec 27',
              endsAt: '2026-12-28T00:00:00+07:00',
              title: 'Hội An & Swing Social',
              times: [
                { time: '6:30 – 10:00 AM', startsAt: '2026-12-27T06:30:00+07:00', endsAt: '2026-12-27T10:00:00+07:00', title: 'Breakfast', text: 'An Bistro · included' },
                { time: '9:30 AM', startsAt: '2026-12-27T09:30:00+07:00', endsAt: '2026-12-27T13:00:00+07:00', title: 'Explore at your own pace', text: 'Old Town, cafés, tailors. Free shuttle to Old Town at 9:00 AM and 3:00 PM (book ahead).' },
                { time: '1:00 PM', startsAt: '2026-12-27T13:00:00+07:00', endsAt: '2026-12-27T18:30:00+07:00', title: 'Lunch & free time', text: 'On your own' },
                { time: '6:30 PM', startsAt: '2026-12-27T18:30:00+07:00', endsAt: '2026-12-27T21:00:00+07:00', title: 'Dinner', text: 'On your own' },
                { time: '~9:00 PM', startsAt: '2026-12-27T21:00:00+07:00', endsAt: '2026-12-28T00:00:00+07:00', title: 'Swing social dance', text: 'At M&T’s villa, in the resort' }
              ]
            },
            {
              date: 'Mon · Dec 28',
              endsAt: '2026-12-29T00:00:00+07:00',
              title: 'Relaxed Day & Nightlife',
              times: [
                { time: '6:30 – 10:00 AM', startsAt: '2026-12-28T06:30:00+07:00', endsAt: '2026-12-28T10:00:00+07:00', title: 'Breakfast', text: 'An Bistro · included' },
                { time: '9:30 AM', startsAt: '2026-12-28T09:30:00+07:00', endsAt: '2026-12-28T13:00:00+07:00', title: 'Relaxed morning', text: 'Pool, spa, cafés' },
                { time: '1:00 PM', startsAt: '2026-12-28T13:00:00+07:00', endsAt: '2026-12-28T18:30:00+07:00', title: 'Lunch & free time', text: 'On your own' },
                { time: '6:30 PM', startsAt: '2026-12-28T18:30:00+07:00', endsAt: '2026-12-28T20:30:00+07:00', title: 'Dinner', text: 'On your own' },
                { time: '~8:30 PM', startsAt: '2026-12-28T20:30:00+07:00', endsAt: '2026-12-29T00:00:00+07:00', title: 'Hội An nightlife together', text: 'Old Town, bars, lanterns' }
              ]
            },
            {
              date: 'Tue · Dec 29',
              endsAt: '2026-12-30T00:00:00+07:00',
              title: 'Farewells & Departures',
              times: [
                { time: '6:30 – 10:00 AM', startsAt: '2026-12-29T06:30:00+07:00', endsAt: '2026-12-29T10:00:00+07:00', title: 'Breakfast & farewells', text: 'An Bistro · included' },
                { time: 'By 12:00 PM', startsAt: '2026-12-29T09:30:00+07:00', endsAt: '2026-12-29T12:00:00+07:00', title: 'Check-out & departures', text: 'Safe travels to everyone heading onward!' },
                { time: '3:25 – 4:45 PM', startsAt: '2026-12-29T15:25:00+07:00', endsAt: '2026-12-29T16:45:00+07:00', title: 'M&T’s flight VJ524', text: 'Đà Nẵng → Hanoi, to visit Minh’s grandparents and relatives.' }
              ]
            }
          ]
        }
      },
      travel: {
        eyebrow: 'South · Central · North',
        heading: 'Explore Vietnam',
        introBefore: 'Ideas for places to visit and things to do in Sài Gòn, Hội An, and Hà Nội. For visas, flights, Grab, neighborhoods, and weather, check ',
        introLink: 'FAQs',
        introAfter: '.',
        openInMaps: 'Open in Google Maps',
        pickBadge: '★ M&T Pick',
        tipPrefix: 'Tip:',
        legend: {
          venue: 'M&T Base',
          sight: 'Sights',
          food: 'Food & Coffee',
          activity: 'Experiences'
        },
        categories: {
          all: 'All',
          sights: 'Sights',
          food: 'Food & Coffee',
          gaming: 'Internet Cafés'
        }
      },
      registry: {
        eyebrow: 'Wedding Gifts',
        heading: 'Registry',
        intro: 'Your presence in Ho Chi Minh City is the greatest gift of all! If you would like to contribute to our next chapter, you can pick a cash fund below and send a gift directly via Venmo.',
        filters: {
          all: 'All Funds',
          available: 'Available',
          purchased: 'Completed'
        },
        badges: {
          groupGift: 'Group Gift',
          purchased: 'Funded'
        },
        cashFundLabel: 'Cash fund',
        stillNeeds: 'Still needs',
        fundedLabel: 'Fully funded — thank you!',
        contributeBtn: 'Contribute',
        modal: {
          titlePrefix: 'Contribute to',
          subtitle: 'Send your gift directly via Venmo and include the fund name in your memo.',
          suggestedAmount: 'Suggested amount (optional)',
          copyBtn: 'Copy',
          copiedBtn: 'Copied!',
          venmoHandle: 'Venmo Handle',
          venmoName: 'Account Name',
          openVenmo: 'Open in Venmo App',
          transferMemo: 'Suggested Memo'
        }
      },
      faqs: {
        eyebrow: 'Good to Know',
        heading: 'Frequently Asked Questions',
        items: [
          {
            q: 'What is the dress code?',
            a: [
              'The dress code is Semi-Formal or Cocktail Attire. The reception venue (GEM Center) is upscale and indoors, so you will be in a comfortable, air-conditioned environment.'
            ]
          },
          {
            q: 'Will the reception be indoors or outdoors?',
            a: [
              "The reception will be held indoors in climate-controlled rooms, so you don't need to worry about humidity or rain during the celebration."
            ]
          },
          {
            q: 'Will there be dancing during the wedding?',
            a: [
              "Yes! After our first dance at 9:00 PM, the floor opens for social swing dancing until 10:00 PM. Whether you've been dancing for years or have never tried swing, come join us on the dance floor!"
            ]
          },
          {
            q: 'What should I do if I have dietary restrictions?',
            a: [
              'Good news: the venue can accommodate dietary restrictions and allergies. Just add them in the “Dietary Notes or Allergies” field when you RSVP, and we’ll make sure the venue has them.'
            ]
          },
          {
            q: 'Do I need a visa to visit Vietnam?',
            a: [
              {
                text: 'Most travelers will need an e-Visa, including Americans. You can apply through the official government portal at ',
                link: { text: 'evisa.gov.vn', url: 'https://evisa.gov.vn' },
                after: ', and the process is quite straightforward, typically taking 3 to 5 business days. If the application is confusing, please let us know—we can connect you with friends who have already gone through the process to help guide you.'
              }
            ]
          },
          {
            q: 'Which airport should I fly into, and how early should I arrive?',
            a: [
              {
                lead: 'Arrival Airport:',
                text: 'Please fly into Tan Son Nhat International Airport (SGN) in Saigon.'
              }
            ],
            callout: 'Travel heads-up: Clearing security and immigration at international terminals in Vietnam can take 1–2 hours for both inbound and outbound flights, so please plan to arrive early and allow extra time.'
          },
          {
            q: 'How should I get around Saigon, and is there parking?',
            a: [
              'We highly recommend downloading the Grab app before you arrive. It is the most reliable and affordable way to get around the city, with rides usually costing between $3–$5 for cars and $1–$3 for motorcycles. If you do not have a local SIM card, you can sign up using your WhatsApp number—please download the app and complete identity verification before arriving in Vietnam so you’re ready to go!',
              'Traditional taxi brands are also widely available—reliable national brands include Vinasun, Xanh SM, and Mai Linh.',
              'Parking is available at GEM Center if you are driving, though Grab is the easiest way to avoid Christmas night traffic.'
            ]
          },
          {
            q: 'Where should I stay in Saigon?',
            a: [
              {
                lead: 'District 1 — For first-timers & short stays:',
                text: 'The heart of the action, where you’ll find most tourist attractions, upscale hotels, diverse international restaurants, and vibrant nightlife. Highly convenient, walkable, and closest to GEM Center.'
              },
              {
                lead: 'District 3 — For a quiet, local stay:',
                text: 'Similar to District 1 in terms of eateries, but quieter with less traffic and more greenery. Perfect for exploring local coffee culture and the boutique fashion scene.'
              },
              {
                lead: 'District 2 (Thảo Điền) — For families:',
                text: 'Popular among expats, this is one of the trendiest and fastest-developing areas, with higher-end Western cuisine, calm residential streets, and parks.'
              },
              {
                lead: 'District 7 — For an extended stay:',
                text: 'Another expat-friendly area that is slower-paced than District 2. Self-contained and great for experiencing a modern local lifestyle during a longer visit.'
              }
            ]
          },
          {
            q: "What's the weather like in Vietnam in December, and what should I pack?",
            a: [
              'December is one of the best times to visit, though weather varies by region:',
              {
                lead: 'Sài Gòn:',
                text: 'Tropical, dry, and warm — around 25°C to 31°C (77°F to 88°F). Light, breathable clothing is best for daytime exploring.'
              },
              {
                lead: 'Hội An:',
                text: 'Mild and breezy — around 19°C to 24°C (66°F to 75°F), with occasional light rain showers. Bring a light layer or compact umbrella.'
              },
              {
                lead: 'Hà Nội:',
                text: 'Crisp winter weather — around 14°C to 21°C (57°F to 70°F). Pack a light jacket or sweater for cool mornings and evenings.'
              },
              {
                lead: 'Pro-tip:',
                text: 'Bring a portable fan (e.g. Jisulife), sunglasses, a hat, and sunscreen—you will cruise right through Saigon weather!'
              }
            ]
          }
        ]
      },
      rsvp: {
        eyebrow: 'Kindly Reply',
        heading: 'RSVP',
        intro: "Please let us know if you'll be joining us for our Wedding Reception at GEM Center in Ho Chi Minh City (December 25, 2026 · 6:00 PM – 10:00 PM)! If you're responding for your partner or family, you can include your entire party below.",
        labels: {
          fullName: 'Full Name *',
          fullNamePlaceholder: 'e.g., Sarah Fortune',
          contact: 'Email *',
          contactPlaceholder: 'you@example.com',
          attending: 'Will you be attending the Wedding Reception? *',
          accept: 'Joyfully Accepts',
          decline: 'Regretfully Declines',
          partySize: 'Total Guests in Your Party',
          guestNames: 'Additional Guest Name (if 2 guests)',
          guestNamesPlaceholder: 'Full name of your plus-one',
          dietary: 'Dietary Notes or Allergies',
          dietaryPlaceholder: 'Optional — e.g., vegetarian, shellfish or nut allergy',
          submit: 'Send RSVP',
          submitting: 'Sending...'
        },
        messages: {
          validation: 'Please enter your full name, email, and whether you can attend.',
          invalidEmail: 'Please enter a valid email address (e.g., you@example.com).',
          successLive: 'Thank you, {name}! Your RSVP has been sent to Minh & Thy. We cannot wait to celebrate with you!',
          emailFallbackBtn: 'Send via Email App Instead',
          resetBtn: 'Submit Another Response',
          error: 'Could not send automatically right now. Please try again or tap below to send your RSVP directly by email.'
        }
      }
    },

    // ------------------------------------------------------------------------
    // VIETNAMESE TRANSLATION (Tiếng Việt)
    // ------------------------------------------------------------------------
    vi: {
      pageTitle: 'Minh & Thy — 25 tháng 12, 2026 | TP. Hồ Chí Minh',
      siteTitle: 'Minh & Thy',
      nav: {
        home: 'Trang chủ',
        schedule: 'Lịch trình',
        travel: 'Di chuyển',
        registry: 'Mừng cưới',
        games: 'Trò chơi',
        faqs: 'Hỏi đáp',
        rsvp: 'Xác nhận'
      },
      hero: {
        eyebrow: 'Chung Vui Cùng Tụi Mình Tại Sài Gòn',
        bride: 'Phương Thy',
        and: '&',
        groom: 'Hoàng Minh',
        date: '25 tháng 12, 2026',
        location: 'TP. Hồ Chí Minh, Việt Nam',
        cta: 'Xác nhận tham dự',
        countdown: {
          days: 'ngày',
          hours: 'giờ',
          minutes: 'phút',
          seconds: 'giây',
          today: 'Hôm nay là ngày trọng đại! Chào mừng đến TP. Hồ Chí Minh!',
          married: 'Trăm năm hạnh phúc!'
        }
      },
      schedule: {
        endsAt: '2026-12-26T00:00:00+07:00',
        eyebrow: 'Tiệc Cưới Chiêu Đãi · Đêm Giáng Sinh',
        heading: 'Thứ Sáu, ngày 25 tháng 12, 2026',
        venueLine: 'GEM Center · Sảnh Castor (Lầu 5) · 8 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh',
        pills: ['18:00 – 22:00', 'Trang phục dự tiệc / Cocktail', 'Trong nhà · Máy lạnh'],
        addToCalendar: 'Thêm vào Lịch',
        mapBtn: 'Mở trên Google Maps',
        event: {
          id: 'wedding-reception',
          title: 'Tiệc Cưới Chiêu Đãi Minh & Thy',
          startICS: '20261225T180000',
          endICS: '20261225T220000',
          venue: 'GEM Center — Sảnh Castor (Lầu 5)',
          address: '8 Đường Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh',
          mapsUrl: 'https://maps.google.com/?cid=8149787302180688878',
          attire: 'Trang phục dự tiệc / Cocktail · Trong nhà',
          description: [
            'Tiệc cưới đêm Giáng sinh của Minh & Thy tại GEM Center (Sảnh Castor, Lầu 5) — đón khách lúc 18:00, lễ thành hôn lúc 19:00, tiệc tối, âm nhạc và khiêu vũ swing.'
          ]
        },
        program: [
          {
            time: '18:00',
            title: 'Đón khách & Chụp hình',
            desc: 'Đón khách tại Sảnh Castor (Lầu 5), chụp hình lưu niệm cùng Minh & Thy. Lễ thành hôn bắt đầu đúng 19:00.'
          },
          {
            time: '19:00',
            title: 'Lễ thành hôn & Nâng ly khai tiệc',
            desc: 'Cô dâu chú rể tiến vào lễ đường, nghi thức thành hôn và nâng ly chúc mừng cùng hai bên gia đình.'
          },
          {
            time: '19:30',
            title: 'Tiệc tối & Chào bàn',
            desc: 'Thưởng thức tiệc tối khi Minh, Thy cùng ba mẹ hai bên đến từng bàn gửi lời cảm ơn.'
          },
          {
            time: '20:15',
            title: 'Âm nhạc & Chia sẻ',
            desc: 'Tiết mục âm nhạc trực tiếp và những lời chúc ấm áp từ gia đình và bạn bè thân thiết.'
          },
          {
            time: '21:00',
            title: 'First Dance & Khiêu vũ Swing',
            desc: 'Điệu nhảy đầu tiên của cô dâu chú rể, tiếp nối bằng những giai điệu swing sôi động và lời chào tạm biệt đến 22:00.'
          }
        ],
        arrivalNote: 'Lưu ý đêm Giáng sinh: Khu vực Quận 1 tối 25/12 khá nhộn nhịp — quý khách nên di chuyển sớm hơn 15–20 phút (ưu tiên đi Grab) và lên thẳng Sảnh Castor ở Lầu 5 nhé!',
        wednesday: {
          eyebrow: 'Trước Đám Cưới · Thứ Tư, 23 tháng 12, 2026',
          title: 'Đêm Khiêu Vũ Swing',
          note: 'Bạn đã có mặt tại Sài Gòn (hoặc đáp chuyến bay vào thứ Tư)? Đến tụ họp cùng tụi mình nhé! Có một buổi social dance swing địa phương vào tối thứ Tư tại Sofitel Saigon Plaza, cách GEM Center khoảng 5 phút. Tụi mình dự định ăn tối trước, ghé nhảy Set 2 và trò chuyện cùng mọi người trước và sau buổi nhảy.',
          expandLabel: 'Mở rộng',
          collapseLabel: 'Thu gọn',
          stay: {
            label: 'Địa Điểm Khiêu Vũ Swing',
            name: 'Sofitel Saigon Plaza',
            address: '17 Lê Duẩn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh (cách GEM Center khoảng 5 phút)',
            mapsUrl: 'https://maps.app.goo.gl/Ei8TmgLXUveMbF6w8',
            mapBtn: 'Mở trên Google Maps'
          },
          items: [
            {
              time: '19:30',
              title: 'Ăn Tối Cùng Nhóm — Quán Nem',
              desc: 'Gặp nhau ăn tối tại Quán Nem Restaurant (15E Nguyễn Thị Minh Khai, Quận 1) trước khi sang Sofitel Saigon Plaza nhảy Set 2 của buổi swing social nhé!',
              links: [
                { label: 'Quán Nem Restaurant trên Google Maps', url: 'https://maps.app.goo.gl/v6NhXKMP6xkjioB3A?g_st=ic' }
              ]
            },
            {
              time: '21:30 – 23:00',
              title: 'Swing Social Dance Địa Phương — Set 2',
              desc: 'Gặp nhau tại Sofitel Saigon Plaza cho Set 2 của buổi swing social địa phương — Minh sẽ làm DJ với không khí thật thoải mái, nhạc thiên về tiết tấu nhanh cho Balboa xen lẫn Slow Bal, cùng thật nhiều thời gian trò chuyện trước và sau buổi nhảy.',
              links: [
                { icon: '🎵', label: 'Nghe Playlist DJ của Minh trên Spotify', url: 'https://open.spotify.com/playlist/2J2XsYlZ2C0UxQaozM67O8' }
              ]
            }
          ]
        },
        morning: {
          eyebrow: 'Sáng 25/12 · Gia Đình & Đội Phù Dâu Phù Rể',
          title: 'Lễ Gia Tiên',
          note: 'Trong đám cưới truyền thống Việt Nam, đội phù rể và phù dâu đảm nhận vai trò bưng và nhận mâm quả. Lễ gia tiên buổi sáng là nghi lễ riêng dành cho gia đình, đội phù dâu phù rể và khách được mời. Cảm ơn mọi người rất nhiều vì đã giúp tụi mình!',
          expandLabel: 'Mở rộng',
          collapseLabel: 'Thu gọn',
          keyLabel: '★ Vui lòng đúng giờ',
          items: [
            {
              time: '7:30',
              key: true,
              title: 'Đội phù rể & phù dâu tập trung',
              desc: 'Phù rể tập trung tại căn hộ của Minh (Vinhomes Landmark 3, Vinhomes Central Park, Bình Thạnh); phù dâu tập trung tại nhà Thy (29 Dương Văn An, phường Bình Trưng).',
              links: [
                { label: 'Căn hộ của Minh trên Google Maps', url: 'https://maps.app.goo.gl/Lxkh2V2ffuYfe6KC6' },
                { label: 'Nhà Thy trên Google Maps', url: 'https://www.google.com/maps/search/?api=1&query=29+Duong+Van+An,+Binh+Trung,+Ho+Chi+Minh+City' }
              ]
            },
            {
              time: '7:30 – 9:00',
              title: 'Chụp Hình, Trò Chuyện & Chạy Thử Nghi Lễ',
              desc: 'Chụp hình trong trang phục truyền thống, trò chuyện thư giãn và ôn qua các bước nghi lễ cần biết.'
            },
            {
              time: '9:05',
              key: true,
              title: 'Nhà trai sang nhà Thy',
              desc: 'Đội phù rể xuất phát từ căn hộ của Minh sang nhà Thy.'
            },
            {
              time: '9:20 – 10:45',
              title: 'Lễ tại nhà gái',
              desc: 'Lễ gia tiên tại nhà Thy, chụp thật nhiều hình và nói thật nhiều tiếng Việt 😅'
            },
            {
              time: '10:45 – 11:30',
              key: true,
              title: 'Lễ cuối tại nhà trai',
              desc: 'Cả đoàn di chuyển sang nhà Minh làm lễ cuối.'
            },
            {
              time: '11:30 – 13:30',
              title: 'Ăn trưa tại tầng 66',
              desc: 'Cả nhà đi bộ sang tòa Landmark, tầng 66, dùng bữa trưa cùng gia đình và bạn bè thân thiết.',
              links: [{ label: 'Chỗ ăn trưa trên Google Maps', url: 'https://maps.app.goo.gl/fJBdazAkJ8G1y5Gv8' }]
            }
          ],
          checklist: {
            label: 'Lưu Ý & Những Thứ Cần Mang',
            items: [
              'Phù rể và phù dâu mặc trang phục truyền thống từ 7:30 đến 11:30.',
              'Phù rể: nhớ mang quần màu be. Tụi mình sẽ chuẩn bị áo cho mọi người.',
              'Phù dâu: tụi mình chuẩn bị cả áo và quần. Trang phục không có túi nên mọi người nên mang theo túi xách nhỏ.',
              'Mọi người: mang thêm một bộ đồ để thay khi đi ăn trưa nếu muốn, vì trời sẽ nóng và ẩm.',
              'Mọi người: mang theo quạt (hoặc quạt jisuu) và kính râm.',
              'Trả trang phục: gửi lại trang phục truyền thống sau bữa trưa hoặc mang theo đến tiệc cưới buổi tối.',
              'Các mốc giờ có dấu ★ rất quan trọng với cả hai gia đình (giờ đẹp!). Nếu không đến kịp, mọi người báo tụi mình trước hoặc sớm nhất có thể nhé.'
            ]
          }
        },
        hoian: {
          endsAt: '2026-12-30T00:00:00+07:00',
          eyebrow: 'Sau Tiệc Cưới · 26 – 29 tháng 12, 2026',
          title: 'Chuyến Đi Hội An',
          note: 'Chuyến du lịch thư giãn sau đám cưới dành cho bạn bè và gia đình đồng hành. Rất nhiều bạn sẽ cùng bay chuyến VJ630 (26/12, 16:30 – 17:50) và tụi mình đã sắp xếp 2 xe 16 chỗ đón đoàn từ sân bay Đà Nẵng (DAD) thẳng về resort.',
          expandLabel: 'Mở rộng',
          collapseLabel: 'Thu gọn',
          checklist: {
            label: 'Thông Tin Hữu Ích Tại Resort',
            groups: [
              {
                title: 'Giờ mở cửa',
                items: [
                  { name: 'Bữa sáng', text: '6:30 – 10:00 tại An Bistro. Đông nhất từ 8:00 – 9:00.' },
                  { name: 'Hồ bơi trung tâm', text: '6:30 – 19:00' },
                  { name: 'Hồ bơi vô cực', text: '6:30 – 22:00. Trẻ em phải cao trên 1,4 m.' },
                  { name: 'Phòng gym', text: '6:30 – 18:00' },
                  { name: 'Khu trẻ em', text: '9:00 – 18:00' },
                  { name: 'Zense Spa', text: '10:00 – 18:00 (có tính phí)' }
                ]
              },
              {
                title: 'Đi lại',
                items: [
                  { name: 'Ra phố cổ', text: 'Xe điện miễn phí 1 chiều lúc 9:00 và 15:00 đến 01 Hoàng Diệu. Đặt trước với lễ tân nhé.' },
                  { name: 'Xe đạp', text: 'Miễn phí, 6:00 – 22:00. Sau 17:00 không đi trong nội khu Đảo Ký Ức Hội An, và không được đi qua cầu Ánh Trăng.' },
                  { name: 'Xe buggy', text: 'Dành cho khách khó di chuyển và đoàn đi về hướng cầu Ánh Trăng.' },
                  { name: 'Ra sân bay 29/12', text: 'Xe buýt của resort đi sân bay Đà Nẵng (DAD) lúc 9:30 và 13:00. Mọi người hỏi lễ tân trước để giữ chỗ nhé.' }
                ]
              },
              {
                title: 'Hoạt động',
                items: [
                  { name: 'Công viên Ấn Tượng Hội An', text: 'Mở cửa từ 16:00, mini show 17:00 – 19:00. Nhớ mang thẻ phòng để vào cổng.' },
                  { name: 'Show Ký Ức Hội An', text: '20:00 – 21:00' },
                  { name: 'Bar Moonshine', text: '19:00 – 22:00 tại hồ bơi vô cực (có tính phí)' },
                  { name: 'Workshop thủ công', text: '15:00 – 17:00 tại Sala Workshop: vẽ nón lá, làm hoặc vẽ lồng đèn, vẽ quạt cầm tay (có tính phí, nghỉ Thứ Ba)' },
                  { name: 'Trà chiều', text: '15:00 – 17:00 tại Sala Trà Đạo hoặc tại phòng (có tính phí)' },
                  { name: 'Đặt trước', text: 'Đặt các hoạt động có tính phí tại lễ tân trước ít nhất 4 tiếng.' }
                ]
              },
              {
                title: 'Phòng ở',
                items: [
                  { name: 'Wi-Fi', text: 'HoiAnMemories, không cần mật khẩu' },
                  { name: 'Điện thoại', text: 'Bấm 0 để gọi lễ tân, hoặc 8 + số phòng để gọi phòng khác.' },
                  { name: 'Số phòng', text: 'Nếu có 4 chữ số, 3 số đầu là số căn hộ, số cuối là số phòng. 6102 = căn 610, phòng 2.' },
                  { name: 'Không được trong phòng', text: 'Hút thuốc (phí vệ sinh 2.300.000 VND/phòng), sầu riêng, hải sản, mít.' },
                  { name: 'Thẻ chìa khóa', text: 'Gửi lại lễ tân khi ra ngoài. Mất hoặc hỏng: 150.000 VND/thẻ.' },
                  { name: 'Dù', text: 'Mất: 330.000 VND/cây.' },
                  { name: 'Hư hỏng', text: 'Resort tính phí vệ sinh, sửa chữa hoặc thay thế nếu nệm, khăn trải giường và tiện nghi bị hư hỏng.' },
                  { name: 'Đồ quý giá', text: 'Cất trong két an toàn của phòng.' },
                  { name: 'Trẻ em', text: 'Cần người lớn trông khi ở gần hồ bơi, ban công, sông, cầu thang và khi dùng tiện nghi của resort.' },
                  { name: 'Trả phòng', text: 'Thứ Ba, 29/12, trước 12:00. Trả phòng trễ tùy tình trạng phòng trống.' }
                ]
              }
            ]
          },
          tentative: 'Giờ giấc linh hoạt, có thể thay đổi nhẹ. Dấu “~” nghĩa là khoảng giờ đó.',
          stay: {
            label: 'Nơi Lưu Trú',
            name: 'Hoi An Memories Resort & Spa',
            address: 'Cồn Hến (rẽ trái tại số 200 Nguyễn Tri Phương), Phường Cẩm Nam, Hội An',
            mapsUrl: 'https://maps.google.com/?q=Hoi+An+Memories+Resort+%26+Spa,+200+Nguyen+Tri+Phuong,+Cam+Nam,+Hoi+An',
            mapBtn: 'Mở trên Google Maps',
            extraLinks: [
              { label: 'Phân Bổ Phòng', url: 'assets/hoian/hoi-an-rooming.png' }
            ]
          },
          nowLabel: 'Đang diễn ra',
          nextLabel: 'Tiếp theo',
          days: [
            {
              date: 'T7 · 26/12',
              endsAt: '2026-12-27T00:00:00+07:00',
              title: 'Bay Ra Hội An & Tiệc Chào Mừng',
              times: [
                { time: '16:30 – 17:50', startsAt: '2026-12-26T16:30:00+07:00', endsAt: '2026-12-26T17:50:00+07:00', title: 'Cả nhóm bay VJ630', text: 'Sài Gòn → Đà Nẵng. Hai xe 16 chỗ đón đoàn tại sân bay (DAD) và đưa thẳng về resort.' },
                { time: '18:30', startsAt: '2026-12-26T18:30:00+07:00', endsAt: '2026-12-26T20:30:00+07:00', title: 'Tiệc tối chào mừng', text: 'Ăn tối cùng cả nhóm tại resort.' },
                { time: '~20:30', startsAt: '2026-12-26T20:30:00+07:00', endsAt: '2026-12-27T00:00:00+07:00', title: 'Tụ họp ở villa', text: 'Hoạt động nhóm vui vẻ tại villa của M&T.' }
              ]
            },
            {
              date: 'CN · 27/12',
              endsAt: '2026-12-28T00:00:00+07:00',
              title: 'Hội An & Khiêu Vũ Swing',
              times: [
                { time: '6:30 – 10:00', startsAt: '2026-12-27T06:30:00+07:00', endsAt: '2026-12-27T10:00:00+07:00', title: 'Ăn sáng', text: 'An Bistro · đã bao gồm' },
                { time: '9:30', startsAt: '2026-12-27T09:30:00+07:00', endsAt: '2026-12-27T13:00:00+07:00', title: 'Tự do khám phá', text: 'Phố cổ, quán cà phê, tiệm may. Xe miễn phí ra phố cổ lúc 9:00 và 15:00 (đặt trước).' },
                { time: '13:00', startsAt: '2026-12-27T13:00:00+07:00', endsAt: '2026-12-27T18:30:00+07:00', title: 'Ăn trưa & tự do', text: 'Tự túc' },
                { time: '18:30', startsAt: '2026-12-27T18:30:00+07:00', endsAt: '2026-12-27T21:00:00+07:00', title: 'Ăn tối', text: 'Tự túc' },
                { time: '~21:00', startsAt: '2026-12-27T21:00:00+07:00', endsAt: '2026-12-28T00:00:00+07:00', title: 'Khiêu vũ swing', text: 'Tại villa của M&T ở resort' }
              ]
            },
            {
              date: 'T2 · 28/12',
              endsAt: '2026-12-29T00:00:00+07:00',
              title: 'Thư Giãn & Hội An Về Đêm',
              times: [
                { time: '6:30 – 10:00', startsAt: '2026-12-28T06:30:00+07:00', endsAt: '2026-12-28T10:00:00+07:00', title: 'Ăn sáng', text: 'An Bistro · đã bao gồm' },
                { time: '9:30', startsAt: '2026-12-28T09:30:00+07:00', endsAt: '2026-12-28T13:00:00+07:00', title: 'Buổi sáng thư giãn', text: 'Hồ bơi, spa, cà phê' },
                { time: '13:00', startsAt: '2026-12-28T13:00:00+07:00', endsAt: '2026-12-28T18:30:00+07:00', title: 'Ăn trưa & tự do', text: 'Tự túc' },
                { time: '18:30', startsAt: '2026-12-28T18:30:00+07:00', endsAt: '2026-12-28T20:30:00+07:00', title: 'Ăn tối', text: 'Tự túc' },
                { time: '~20:30', startsAt: '2026-12-28T20:30:00+07:00', endsAt: '2026-12-29T00:00:00+07:00', title: 'Cùng khám phá Hội An về đêm', text: 'Phố cổ, quán bar, đèn lồng' }
              ]
            },
            {
              date: 'T3 · 29/12',
              endsAt: '2026-12-30T00:00:00+07:00',
              title: 'Chia Tay & Khởi Hành',
              times: [
                { time: '6:30 – 10:00', startsAt: '2026-12-29T06:30:00+07:00', endsAt: '2026-12-29T10:00:00+07:00', title: 'Ăn sáng & chia tay', text: 'An Bistro · đã bao gồm' },
                { time: 'Trước 12:00', startsAt: '2026-12-29T09:30:00+07:00', endsAt: '2026-12-29T12:00:00+07:00', title: 'Trả phòng & khởi hành', text: 'Chúc mọi người tiếp tục hành trình thật vui!' },
                { time: '15:25 – 16:45', startsAt: '2026-12-29T15:25:00+07:00', endsAt: '2026-12-29T16:45:00+07:00', title: 'M&T bay VJ524', text: 'Đà Nẵng → Hà Nội, thăm ông bà và họ hàng.' }
              ]
            }
          ]
        }
      },
      travel: {
        eyebrow: 'Nam · Trung · Bắc',
        heading: 'Khám Phá Việt Nam',
        introBefore: 'Gợi ý các điểm tham quan, ăn uống và hoạt động tại Sài Gòn, Hội An và Hà Nội. Thông tin về e-Visa, sân bay, Grab, nơi ở và thời tiết nằm ở mục ',
        introLink: 'Hỏi đáp',
        introAfter: '.',
        openInMaps: 'Mở trên Google Maps',
        pickBadge: '★ Gợi ý của M&T',
        tipPrefix: 'Mẹo nhỏ:',
        legend: {
          venue: 'Địa điểm M&T',
          sight: 'Tham quan',
          food: 'Ẩm thực & Cà phê',
          activity: 'Trải nghiệm'
        },
        categories: {
          all: 'Tất cả',
          sights: 'Tham quan',
          food: 'Ẩm thực & Cà phê',
          gaming: 'Quán Net'
        }
      },
      registry: {
        eyebrow: 'Quà Mừng Cưới',
        heading: 'Hộp Mừng Cưới',
        intro: 'Sự hiện diện của bạn tại TP. Hồ Chí Minh là món quà quý giá nhất đối với tụi mình! Nếu muốn gửi thêm chút yêu thương cho hành trình mới của Minh & Thy, bạn có thể chọn một mục bên dưới để gửi quà trực tiếp qua Venmo.',
        filters: {
          all: 'Tất cả',
          available: 'Đang mở',
          purchased: 'Hoàn thành'
        },
        badges: {
          groupGift: 'Góp chung',
          purchased: 'Đã đủ quỹ'
        },
        cashFundLabel: 'Quỹ mừng cưới',
        stillNeeds: 'Còn cần',
        fundedLabel: 'Đã hoàn thành — cảm ơn rất nhiều!',
        contributeBtn: 'Gửi quà mừng',
        modal: {
          titlePrefix: 'Gửi quà cho mục',
          subtitle: 'Gửi quà trực tiếp qua Venmo và ghi tên mục vào lời nhắn nhé.',
          suggestedAmount: 'Số tiền gợi ý (tùy chọn)',
          copyBtn: 'Sao chép',
          copiedBtn: 'Đã sao chép!',
          venmoHandle: 'Tài khoản Venmo',
          venmoName: 'Tên chủ tài khoản',
          openVenmo: 'Mở ứng dụng Venmo',
          transferMemo: 'Nội dung gợi ý'
        }
      },
      faqs: {
        eyebrow: 'Thông Tin Hữu Ích',
        heading: 'Câu Hỏi Thường Gặp',
        items: [
          {
            q: 'Trang phục dự tiệc (Dress Code) là gì?',
            a: [
              'Trang phục Semi-Formal hoặc Cocktail lịch sự. Tiệc tối tại GEM Center diễn ra trong khán phòng máy lạnh sang trọng và thoáng mát.'
            ]
          },
          {
            q: 'Tiệc cưới tổ chức trong nhà hay ngoài trời?',
            a: [
              'Tiệc tối diễn ra hoàn toàn trong không gian trong nhà có điều hòa nên bạn không cần lo lắng về thời tiết hay độ ẩm.'
            ]
          },
          {
            q: 'Trong tiệc cưới có phần khiêu vũ không?',
            a: [
              'Có chứ! Sau điệu nhảy đầu tiên của cô dâu chú rể lúc 21:00, sàn nhảy sẽ mở cho mọi người cùng social dance swing đến 22:00. Dù bạn đã nhảy lâu năm hay chưa từng thử swing, hãy ra sàn chung vui cùng Minh & Thy nhé!'
            ]
          },
          {
            q: 'Nếu mình có dị ứng hoặc ăn kiêng thì sao?',
            a: [
              'Tin vui: nhà hàng có thể điều chỉnh món ăn cho khách ăn kiêng hoặc bị dị ứng. Bạn chỉ cần ghi chú trong mục “Ghi chú dị ứng / ăn kiêng” khi gửi RSVP, tụi mình sẽ báo lại với nhà hàng.'
            ]
          },
          {
            q: 'Mình có cần thị thực (e-Visa) để đến Việt Nam không?',
            a: [
              {
                text: 'Hầu hết khách quốc tế (bao gồm công dân Mỹ) sẽ cần e-Visa. Bạn có thể đăng ký trực tiếp tại cổng thông tin chính thức ',
                link: { text: 'evisa.gov.vn', url: 'https://evisa.gov.vn' },
                after: ', thời gian xử lý thường từ 3 đến 5 ngày làm việc. Nếu gặp khó khăn khi điền đơn, hãy nhắn cho tụi mình để được hướng dẫn nhé!'
              }
            ]
          },
          {
            q: 'Nên bay đến sân bay nào và cần đến sớm bao lâu?',
            a: [
              {
                lead: 'Sân bay đến:',
                text: 'Sân bay Quốc tế Tân Sơn Nhất (SGN), TP. Hồ Chí Minh.'
              }
            ],
            callout: 'Lưu ý quan trọng: Thủ tục nhập cảnh, xuất cảnh và soi chiếu an ninh tại ga quốc tế có thể mất từ 1–2 tiếng. Quý khách vui lòng sắp xếp thời gian đến sân bay sớm nhé!'
          },
          {
            q: 'Di chuyển tại Sài Gòn như thế nào và gần địa điểm tiệc có chỗ đậu xe không?',
            a: [
              'Tụi mình khuyên bạn tải sẵn ứng dụng Grab trước khi đến Việt Nam. Đây là cách di chuyển tiện lợi và tiết kiệm nhất (khoảng $3–$5 cho ô tô, $1–$3 cho xe máy). Nếu chưa có SIM Việt Nam, bạn có thể đăng ký bằng số WhatsApp—hãy cài đặt và xác minh tài khoản trước khi bay nhé!',
              'Ngoài ra, các hãng taxi uy tín tại Việt Nam gồm Vinasun, Xanh SM và Mai Linh.',
              'GEM Center vẫn có chỗ đậu xe nếu bạn tự lái, nhưng đi Grab sẽ thoải mái và tránh kẹt xe đêm Giáng sinh hơn.'
            ]
          },
          {
            q: 'Nên ở khu vực nào tại Sài Gòn?',
            a: [
              {
                lead: 'Quận 1 — Phù hợp khách lần đầu & lưu trú ngắn ngày:',
                text: 'Trung tâm sôi động nhất thành phố với nhiều khách sạn, nhà hàng quốc tế, điểm tham quan và gần GEM Center nhất.'
              },
              {
                lead: 'Quận 3 — Yên tĩnh & đậm chất địa phương:',
                text: 'Nhiều quán ăn ngon tương tự Quận 1 nhưng rợp bóng cây xanh và ít kẹt xe hơn. Lý tưởng để khám phá cà phê và thời trang Sài Gòn.'
              },
              {
                lead: 'Quận 2 (Thảo Điền) — Phù hợp gia đình:',
                text: 'Khu dân cư hiện đại được nhiều khách nước ngoài yêu thích, nhiều nhà hàng Âu, không gian an toàn và có công viên.'
              },
              {
                lead: 'Quận 7 — Phù hợp lưu trú dài ngày:',
                text: 'Nhịp sống chậm rãi, quy hoạch hiện đại và đầy đủ tiện ích cho chuyến đi dài ngày.'
              }
            ]
          },
          {
            q: 'Thời tiết Việt Nam tháng 12 như thế nào và nên mang theo gì?',
            a: [
              'Tháng 12 là một trong những thời điểm đẹp nhất để đến Việt Nam, dù thời tiết có sự khác biệt theo từng miền:',
              {
                lead: 'Sài Gòn:',
                text: 'Nắng ấm và khô ráo — khoảng 25°C – 31°C (77°F – 88°F). Trang phục mỏng nhẹ, thoáng mát rất phù hợp khi dạo phố ban ngày.'
              },
              {
                lead: 'Hội An:',
                text: 'Mát mẻ, dễ chịu — khoảng 19°C – 24°C (66°F – 75°F), đôi khi có mưa nhẹ. Nên mang theo áo khoác mỏng hoặc ô gấp gọn.'
              },
              {
                lead: 'Hà Nội:',
                text: 'Se lạnh mùa đông — khoảng 14°C – 21°C (57°F – 70°F). Hãy chuẩn bị áo khoác nhẹ hoặc áo len cho sáng sớm và buổi tối.'
              },
              {
                lead: 'Mẹo nhỏ:',
                text: 'Mang theo quạt cầm tay mini (như Jisulife), kính râm, mũ và kem chống nắng để thoải mái khám phá Sài Gòn!'
              }
            ]
          }
        ]
      },
      rsvp: {
        eyebrow: 'Xác Nhận Tham Dự',
        heading: 'RSVP',
        intro: 'Hãy cho chúng mình biết bạn có thể đến chung vui Tiệc Cưới tại GEM Center, TP. Hồ Chí Minh (25/12/2026 · 18:00 – 22:00) không nhé! Nếu bạn đi cùng người thương hoặc gia đình, có thể điền chung cho cả nhóm bên dưới.',
        labels: {
          fullName: 'Họ và tên *',
          fullNamePlaceholder: 'Ví dụ: Nguyễn Minh Anh',
          contact: 'Email *',
          contactPlaceholder: 'ban@example.com',
          attending: 'Bạn có thể tham dự Tiệc Cưới không? *',
          accept: 'Hân hạnh tham dự',
          decline: 'Rất tiếc không thể tham dự',
          partySize: 'Tổng số khách trong nhóm',
          guestNames: 'Tên khách đi cùng (nếu đi 2 người)',
          guestNamesPlaceholder: 'Ghi rõ họ tên người đi cùng bạn',
          dietary: 'Ghi chú dị ứng / ăn kiêng',
          dietaryPlaceholder: 'Không bắt buộc — ví dụ: ăn chay, dị ứng hải sản hoặc đậu phộng',
          submit: 'Gửi xác nhận',
          submitting: 'Đang gửi...'
        },
        messages: {
          validation: 'Vui lòng điền họ tên, email và xác nhận tham dự.',
          invalidEmail: 'Vui lòng nhập địa chỉ email hợp lệ (ví dụ: ban@example.com).',
          successLive: 'Cảm ơn {name}! Xác nhận của bạn đã được gửi đến Minh & Thy. Rất mong được gặp bạn trong ngày vui!',
          emailFallbackBtn: 'Gửi qua ứng dụng Email',
          resetBtn: 'Gửi thêm phản hồi khác',
          error: 'Chưa thể gửi tự động lúc này. Vui lòng thử lại hoặc nhấn nút bên dưới để gửi RSVP trực tiếp qua email.'
        }
      }
    }
  }
};
