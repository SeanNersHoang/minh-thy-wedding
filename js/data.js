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
      center: [10.7795, 106.6995],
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
        en: 'Electric boulevards, hidden alleyway cafés, and unforgettable street food — our wedding home base.',
        vi: 'Những đại lộ sôi động, quán cà phê ẩn mình trong hẻm và ẩm thực đường phố khó quên — nơi diễn ra ngày vui của tụi mình.'
      },
      stayTip: {
        en: 'Tip: Stay in District 1 (closest to GEM Center) or District 3 (quieter, leafy coffee alleys).',
        vi: 'Mẹo nhỏ: Nên ở Quận 1 (gần GEM Center nhất) hoặc Quận 3 (yên tĩnh, nhiều quán cà phê ngon).'
      },
      places: [
        {
          id: 'sg-gem-center',
          num: 1,
          type: 'venue',
          cat: 'sights',
          pick: true,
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
            en: 'Our Christmas evening reception at Castor Hall (5th Floor) — indoor, air-conditioned, and a short Grab from all downtown sights.',
            vi: 'Tiệc tối đêm Giáng sinh tại Sảnh Castor (Lầu 5) — không gian trong nhà có điều hòa, rất gần các điểm tham quan trung tâm.'
          },
          tip: {
            en: 'Leave 15–20 mins early on Christmas night.',
            vi: 'Nên đi sớm 15–20 phút vào tối Giáng sinh.'
          }
        },
        {
          id: 'sg-war-museum',
          num: 2,
          type: 'sight',
          cat: 'sights',
          pick: true,
          lat: 10.77951,
          lng: 106.69209,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=War+Remnants+Museum+Ho+Chi+Minh+City',
          title: {
            en: 'War Remnants Museum',
            vi: 'Bảo tàng Chứng tích Chiến tranh'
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
            en: '1.5–2 hrs · Morning',
            vi: '1,5–2 tiếng · Buổi sáng'
          },
          address: '28 Võ Văn Tần, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
          desc: {
            en: 'Powerful, essential history museum with archival photography and exhibitions. Easily paired with Independence Palace a 10-minute walk away.',
            vi: 'Bảo tàng lịch sử giàu cảm xúc với nhiều tư liệu và hình ảnh quý giá, chỉ cách Dinh Độc Lập khoảng 10 phút đi bộ.'
          },
          tip: {
            en: 'Go early (opens 7:30 AM) to beat the midday heat.',
            vi: 'Nên đi sớm (mở cửa từ 7:30) cho mát và đỡ đông.'
          }
        },
        {
          id: 'sg-palace',
          num: 3,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77699,
          lng: 106.69530,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Independence+Palace+Ho+Chi+Minh+City',
          title: {
            en: 'Independence Palace',
            vi: 'Dinh Độc Lập'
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
            en: '1–1.5 hrs · Morning',
            vi: '1–1,5 tiếng · Buổi sáng'
          },
          address: '135 Nam Kỳ Khởi Nghĩa, Bến Thành, Quận 1, TP. Hồ Chí Minh',
          desc: {
            en: 'Iconic 1960s modernist landmark preserved in time, surrounded by shady tree-lined grounds in the heart of District 1.',
            vi: 'Công trình kiến trúc hiện đại mang tính biểu tượng giữa khuôn viên xanh mát ngay trung tâm Quận 1.'
          },
          tip: {
            en: 'Walk over to the Central Post Office right afterward.',
            vi: 'Có thể đi bộ sang Bưu điện Thành phố ngay gần đó.'
          }
        },
        {
          id: 'sg-post-office',
          num: 4,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 10.77988,
          lng: 106.69993,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Saigon+Central+Post+Office',
          title: {
            en: 'Central Post Office & Book Street',
            vi: 'Bưu điện Thành phố & Đường Sách'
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
            en: 'French-colonial vaulted hall right beside Notre-Dame Cathedral and the shaded, pedestrian-only Nguyễn Văn Bình Book Street.',
            vi: 'Kiến trúc cổ điển Pháp nổi tiếng nằm cạnh Nhà thờ Đức Bà và Đường Sách Nguyễn Văn Bình rợp bóng cây.'
          },
          tip: {
            en: 'Mail a postcard home from the historic counter.',
            vi: 'Thử gửi một tấm bưu thiếp về nhà ngay tại quầy bưu điện!'
          }
        },
        {
          id: 'sg-cafe-apt',
          num: 5,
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
            en: 'Nine stories of indie coffee shops, matcha bars, and local boutiques tucked inside a vintage apartment block overlooking the boulevard.',
            vi: 'Tòa chung cư cũ 9 tầng đầy ắp các quán cà phê độc đáo, trà sữa và cửa hàng local brand nhìn thẳng ra phố đi bộ.'
          },
          tip: {
            en: 'Ride the elevator up and stroll down the stairwell.',
            vi: 'Đi thang máy lên tầng cao nhất rồi đi bộ xuống để ngắm từng tầng.'
          }
        },
        {
          id: 'sg-ben-thanh',
          num: 6,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 10.77251,
          lng: 106.69802,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ben+Thanh+Market+Ho+Chi+Minh+City',
          title: {
            en: 'Bến Thành Street Food & Local Eats',
            vi: 'Chợ Bến Thành & Ẩm thực Đường phố'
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
            en: 'Dive into Saigon’s greatest hits around District 1 & 3: phở, bánh mì, broken rice (cơm tấm), bún thịt nướng, and iced milk coffee (cà phê sữa đá).',
            vi: 'Thưởng thức đặc sản Sài Gòn quanh Quận 1 & Quận 3: phở, bánh mì, cơm tấm, bún thịt nướng và cà phê sữa đá.'
          },
          tip: {
            en: 'Look for busy spots with low plastic stools!',
            vi: 'Quán nào đông khách địa phương ngồi ghế nhựa là chuẩn ngon!'
          }
        },
        {
          id: 'sg-vespa-tour',
          num: 7,
          type: 'activity',
          cat: 'experiences',
          pick: true,
          lat: 10.77750,
          lng: 106.68850,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Saigon+Vespa+Street+Food+Tour+Ho+Chi+Minh+City',
          title: {
            en: 'Evening Vespa / Motorbike Food Tour',
            vi: 'Tour Ẩm thực Đêm bằng Vespa / Xe máy'
          },
          tag: {
            en: 'Experience',
            vi: 'Trải nghiệm'
          },
          area: {
            en: 'Districts 1, 3 & 4 · Hotel Pickup',
            vi: 'Quận 1, 3 & 4 · Đón tận khách sạn'
          },
          duration: {
            en: '3.5–4 hrs · Evening',
            vi: '3,5–4 tiếng · Buổi tối'
          },
          address: 'District 1 & District 3, TP. Hồ Chí Minh',
          desc: {
            en: 'Hop on the back of a vintage Vespa or scooter with local guides to taste hidden neighborhood eats, seafood alleys, and live music spots after dark.',
            vi: 'Ngồi sau tay lái hướng dẫn viên địa phương len lỏi các con hẻm ẩm thực, ốc đêm và nhạc sống cực vui.'
          },
          tip: {
            en: 'Come hungry — most tours include 5+ food stops.',
            vi: 'Nhớ để bụng đói vì tour thường ghé hơn 5 điểm ăn uống!'
          }
        },
        {
          id: 'sg-day-trips',
          num: 8,
          type: 'activity',
          cat: 'experiences',
          pick: false,
          lat: 10.76890,
          lng: 106.69390,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cu+Chi+Tunnels+Ho+Chi+Minh+City',
          title: {
            en: 'Củ Chi Tunnels or Mekong Delta Day Trip',
            vi: 'Địa đạo Củ Chi hoặc Miền Tây (Mekong)'
          },
          tag: {
            en: 'Experience',
            vi: 'Trải nghiệm'
          },
          area: {
            en: 'Departs from District 1',
            vi: 'Khởi hành từ Quận 1'
          },
          duration: {
            en: 'Half Day / Full Day',
            vi: 'Nửa ngày / Cả ngày'
          },
          address: 'District 1 Pickup → Củ Chi / Mỹ Tho / Bến Tre',
          desc: {
            en: 'Explore the historic underground tunnel network at Củ Chi (half day) or cruise coconut-lined canals and tropical orchards in the Mekong Delta (full day).',
            vi: 'Khám phá hệ thống địa đạo lịch sử Củ Chi (nửa ngày) hoặc ngồi xuồng ba lá len lỏi kênh rạch miền Tây sông nước (cả ngày).'
          },
          tip: {
            en: 'Easy to book a private car or small-group tour.',
            vi: 'Dễ dàng đặt xe riêng hoặc tour nhóm nhỏ trong ngày.'
          }
        }
      ]
    },
    {
      id: 'hoian',
      num: '02',
      center: [15.8825, 108.3400],
      zoom: 13,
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
        en: 'Lantern-lit riverside lanes, mustard-yellow shophouses, custom tailors, and coastal bike rides — our post-wedding getaway.',
        vi: 'Phố cổ lung linh đèn lồng bên sông Hoài, những ngôi nhà tường vàng, tiệm may đo lấy liền và biển xanh thư giãn — chuyến đi sau đám cưới của tụi mình.'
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
          pick: true,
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
            en: 'Our post-wedding home base on a peaceful river island — just across the footbridge from Ancient Town. Join us at the villa on the evening of Dec 26!',
            vi: 'Nơi lưu trú của Minh & Thy trên ốc đảo thanh bình giữa sông, chỉ cách phố cổ vài phút đi bộ. Hẹn mọi người tối 26/12 tại villa!'
          },
          tip: {
            en: 'See the Schedule tab for our Dec 26–29 Hội An plans.',
            vi: 'Xem mục Lịch trình để biết kế hoạch Hội An từ 26–29/12 nhé.'
          }
        },
        {
          id: 'ha-ancient-town',
          num: 2,
          type: 'sight',
          cat: 'sights',
          pick: true,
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
            en: 'UNESCO-listed merchant houses, historic assembly halls, and pedestrian alleys that light up with thousands of glowing silk lanterns after dusk.',
            vi: 'Di sản UNESCO với những ngôi nhà cổ tường vàng, hội quán lịch sử và những con phố rực rỡ hàng nghìn chiếc đèn lồng khi đêm xuống.'
          },
          tip: {
            en: 'Arrive around 4:30 PM to see both golden hour and lantern light.',
            vi: 'Ghé khoảng 16:30 để ngắm cả hoàng hôn lẫn lúc lên đèn.'
          }
        },
        {
          id: 'ha-lantern-boat',
          num: 3,
          type: 'activity',
          cat: 'experiences',
          pick: true,
          lat: 15.87575,
          lng: 108.32785,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=An+Hoi+Bridge+Hoi+An',
          title: {
            en: 'Thu Bồn River Lantern Boat Ride',
            vi: 'Đi thuyền thả hoa đăng trên sông Hoài'
          },
          tag: {
            en: 'Experience',
            vi: 'Trải nghiệm'
          },
          area: {
            en: 'Bạch Đằng Riverfront',
            vi: 'Bến sông Bạch Đằng'
          },
          duration: {
            en: '30 mins · Sunset / Dusk',
            vi: '30 phút · Hoàng hôn / Tối'
          },
          address: 'Đường Bạch Đằng & Cầu An Hội, Hội An',
          desc: {
            en: 'Drift along the lantern-lit river in a traditional wooden sampan at twilight and float glowing paper wish lanterns onto the water.',
            vi: 'Ngồi thuyền gỗ trôi nhẹ trên sông lúc chạng vạng và thả những chiếc đèn hoa đăng lung linh xuống mặt nước.'
          },
          tip: {
            en: 'Most magical between 6:00 and 7:30 PM.',
            vi: 'Đẹp nhất vào khoảng 18:00 – 19:30.'
          }
        },
        {
          id: 'ha-tailors',
          num: 4,
          type: 'activity',
          cat: 'experiences',
          pick: true,
          lat: 15.87805,
          lng: 108.32920,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tran+Phu+Street+Hoi+An+Tailors',
          title: {
            en: 'Custom Tailoring (Suits, Dresses & Linen)',
            vi: 'May đo theo yêu cầu (Vest, Váy & Linen)'
          },
          tag: {
            en: 'Experience',
            vi: 'Trải nghiệm'
          },
          area: {
            en: 'Trần Phú & Lê Lợi, Old Town',
            vi: 'Đường Trần Phú & Lê Lợi'
          },
          duration: {
            en: '24–48 hr turnaround',
            vi: 'Lấy trong 24–48 tiếng'
          },
          address: 'Trần Phú, Minh An, Hội An',
          desc: {
            en: 'Hội An is world-famous for bespoke tailoring at a fraction of US prices. Bring reference photos, pick your fabric, and return for fittings.',
            vi: 'Hội An nổi tiếng khắp thế giới với nghề may đo thủ công cực nhanh và đẹp. Bạn chỉ cần mang ảnh mẫu, chọn vải và thử đồ sau 1–2 ngày.'
          },
          tip: {
            en: 'Go on Day 1 (Dec 26 or morning of Dec 27) to allow time for fittings.',
            vi: 'Nên đi đo ngay ngày đầu (26/12 hoặc sáng 27/12) để kịp chỉnh sửa.'
          }
        },
        {
          id: 'ha-food',
          num: 5,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 15.87856,
          lng: 108.33165,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Banh+Mi+Phuong+Hoi+An',
          title: {
            en: 'Cao Lầu, White Rose & Bánh Mì Phượng',
            vi: 'Cao Lầu, Bánh Bao Bánh Vạc & Bánh Mì Phượng'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Old Town',
            vi: 'Phố Cổ Hội An'
          },
          duration: {
            en: 'Anytime',
            vi: 'Bất cứ lúc nào'
          },
          address: '2B Phan Chu Trinh & Old Town, Hội An',
          desc: {
            en: 'Try Hội An’s signature smoky pork noodles (cao lầu), delicate white rose dumplings, crispy wontons, nước mót herbal tea, and legendary banh mi.',
            vi: 'Nhất định phải thử cao lầu, bánh bao bánh vạc (hoa hồng trắng), hoành thánh chiên, nước Mót thảo mộc và bánh mì Phượng trứ danh.'
          },
          tip: {
            en: 'Grab a rooftop iced coffee overlooking the tiled roofs.',
            vi: 'Ghé một quán cà phê sân thượng để ngắm toàn cảnh mái ngói cổ.'
          }
        },
        {
          id: 'ha-coconut',
          num: 6,
          type: 'activity',
          cat: 'experiences',
          pick: false,
          lat: 15.87420,
          lng: 108.36880,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bay+Mau+Coconut+Forest+Hoi+An',
          title: {
            en: 'Cẩm Thanh Basket Boats & Cooking Class',
            vi: 'Thuyền thúng Rừng Dừa Bảy Mẫu & Lớp Nấu Ăn'
          },
          tag: {
            en: 'Experience',
            vi: 'Trải nghiệm'
          },
          area: {
            en: 'Cẩm Thanh (10 mins from Old Town)',
            vi: 'Cẩm Thanh (cách Phố Cổ 10 phút)'
          },
          duration: {
            en: 'Half Day · Morning',
            vi: 'Nửa ngày · Buổi sáng'
          },
          address: 'Rừng Dừa Bảy Mẫu, Cẩm Thanh, Hội An',
          desc: {
            en: 'Paddle round bamboo basket boats through tranquil nipa palm waterways, visit a local market, and cook classic central Vietnamese dishes.',
            vi: 'Chèo thuyền thúng len lỏi qua rừng dừa nước xanh mát, đi chợ địa phương và tự tay nấu các món đặc sản miền Trung.'
          },
          tip: {
            en: 'Great group activity for a relaxed morning.',
            vi: 'Rất vui khi đi theo nhóm bạn vào buổi sáng.'
          }
        },
        {
          id: 'ha-an-bang',
          num: 7,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 15.91360,
          lng: 108.34080,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=An+Bang+Beach+Hoi+An',
          title: {
            en: 'An Bàng Beach & Rice Paddy Bike Ride',
            vi: 'Biển An Bàng & Đạp xe qua đồng lúa'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Cẩm An (15 mins by bike or Grab)',
            vi: 'Cẩm An (15 phút đạp xe hoặc Grab)'
          },
          duration: {
            en: 'Half Day',
            vi: 'Nửa ngày'
          },
          address: 'Biển An Bàng, Cẩm An, Hội An',
          desc: {
            en: 'Rent a bicycle through emerald rice paddies to An Bàng’s relaxed beach lounges and seafood cafés, or take a side trip to the Marble Mountains.',
            vi: 'Đạp xe băng qua những cánh đồng lúa xanh mướt ra bãi biển An Bàng thư giãn, hoặc kết hợp thăm Ngũ Hành Sơn gần đó.'
          },
          tip: {
            en: 'Most hotels offer free bicycles for guests.',
            vi: 'Hầu hết các khách sạn ở Hội An đều cho mượn xe đạp miễn phí.'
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
        en: 'Misty lakes, thousand-year-old temples, steaming bowls of phở, and gateway to Hạ Long Bay — where Minh’s family is from.',
        vi: 'Những mặt hồ bảng lảng sương đông, di tích nghìn năm tuổi, bát phở nóng hổi và cửa ngõ đến vịnh Hạ Long — quê hương gia đình Minh.'
      },
      stayTip: {
        en: 'Tip: Pack a light jacket! Base yourself near Hoàn Kiếm Lake (classic) or West Lake (relaxed).',
        vi: 'Mẹo nhỏ: Nhớ mang áo khoác nhẹ! Nên ở quanh Hồ Hoàn Kiếm (tiện đi bộ) hoặc Hồ Tây (yên bình).'
      },
      places: [
        {
          id: 'hn-hoan-kiem',
          num: 1,
          type: 'sight',
          cat: 'sights',
          pick: true,
          lat: 21.02878,
          lng: 105.85236,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hoan+Kiem+Lake+Hanoi',
          title: {
            en: 'Hoàn Kiếm Lake & Ngọc Sơn Temple',
            vi: 'Hồ Hoàn Kiếm & Đền Ngọc Sơn'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Central Hoàn Kiếm',
            vi: 'Trung tâm Hoàn Kiếm'
          },
          duration: {
            en: '1–2 hrs · Dawn or Evening',
            vi: '1–2 tiếng · Sáng sớm hoặc Tối'
          },
          address: 'Hồ Hoàn Kiếm, Quận Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'The emerald heart of Hanoi. Stroll beneath weeping trees, cross the scarlet Húc Bridge to Ngọc Sơn Temple, and enjoy the car-free weekend walking street.',
            vi: 'Trái tim của thủ đô Hà Nội. Dạo bộ quanh bờ hồ, bước qua cầu Thê Húc đỏ rực vào đền Ngọc Sơn và hòa mình vào phố đi bộ cuối tuần.'
          },
          tip: {
            en: 'Magical at 7 AM with locals practicing tai chi.',
            vi: 'Đi dạo lúc 7 giờ sáng sẽ thấy không khí Hà Nội rất yên bình.'
          }
        },
        {
          id: 'hn-old-quarter',
          num: 2,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 21.03425,
          lng: 105.85050,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hanoi+Old+Quarter',
          title: {
            en: 'Old Quarter (36 Streets) & Bún Chả / Phở',
            vi: 'Phố Cổ 36 Phố Phường · Bún Chả & Phở Bò'
          },
          tag: {
            en: 'Food & Coffee',
            vi: 'Ẩm thực & Cà phê'
          },
          area: {
            en: 'Hoàn Kiếm Old Quarter',
            vi: 'Khu Phố Cổ, Hoàn Kiếm'
          },
          duration: {
            en: 'Half Day · Lunch & Dinner',
            vi: 'Nửa ngày · Trưa & Tối'
          },
          address: 'Khu Phố Cổ, Quận Hoàn Kiếm, Hà Nội',
          desc: {
            en: 'Wander historic guild lanes named after traditional trades, stopping for chargrilled pork bún chả, rich northern phở bò, and chả cá.',
            vi: 'Dạo bước qua những con phố nghề lâu đời, thưởng thức bún chả nướng thơm lừng, phở bò Hà Nội nóng hổi và chả cá Lã Vọng.'
          },
          tip: {
            en: 'Nothing beats steaming phở in crisp December air.',
            vi: 'Trời đông Hà Nội mà ăn bát phở nóng thì hết sảy!'
          }
        },
        {
          id: 'hn-cafe-giang',
          num: 3,
          type: 'food',
          cat: 'food',
          pick: true,
          lat: 21.03239,
          lng: 105.85426,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Cafe+Giang+39+Nguyen+Huu+Huan+Hanoi',
          title: {
            en: 'Cà Phê Giảng (Original 1946 Egg Coffee)',
            vi: 'Cà Phê Giảng (Cà phê trứng từ 1946)'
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
            en: 'Birthplace of Hanoi’s iconic cà phê trứng — rich Vietnamese coffee crowned with silky, custard-like whipped egg yolk cream.',
            vi: 'Nơi khai sinh món cà phê trứng trứ danh Hà Nội — lớp kem trứng béo mịn thơm lừng phủ trên nền cà phê đậm đà.'
          },
          tip: {
            en: 'Order it hot in December — tucked down a narrow alley.',
            vi: 'Trời lạnh gọi một ly cà phê trứng nóng là chuẩn bài nhất.'
          }
        },
        {
          id: 'hn-train-street',
          num: 4,
          type: 'sight',
          cat: 'sights',
          pick: true,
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
            en: 'Sip coffee or fresh beer inches from a historic railway track threading straight through narrow shophouses.',
            vi: 'Nhâm nhi cà phê sát đường ray xe lửa chạy xuyên qua những dãy nhà cổ cực kỳ độc đáo.'
          },
          tip: {
            en: 'Let a trackside café host guide you in and check train times.',
            vi: 'Nên hỏi giờ tàu chạy trước từ các quán cà phê ven đường ray.'
          }
        },
        {
          id: 'hn-temple-lit',
          num: 5,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 21.02755,
          lng: 105.83553,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Temple+of+Literature+Hanoi',
          title: {
            en: 'Temple of Literature (Văn Miếu)',
            vi: 'Văn Miếu – Quốc Tử Giám'
          },
          tag: {
            en: 'Sight',
            vi: 'Tham quan'
          },
          area: {
            en: 'Đống Đa',
            vi: 'Quận Đống Đa'
          },
          duration: {
            en: '1–1.5 hrs · Morning',
            vi: '1–1,5 tiếng · Buổi sáng'
          },
          address: '58 Quốc Tử Giám, Đống Đa, Hà Nội',
          desc: {
            en: 'Vietnam’s first national university, founded in 1070 AD — five tranquil walled courtyards, lotus ponds, and ancient stone doctoral steles.',
            vi: 'Trường đại học đầu tiên của Việt Nam (từ năm 1070) với kiến trúc cổ kính, hồ nước yên bình và bia tiến sĩ hàng trăm năm tuổi.'
          },
          tip: {
            en: 'A serene contrast to the lively Old Quarter.',
            vi: 'Không gian tĩnh lặng, rất hợp dạo chơi buổi sáng.'
          }
        },
        {
          id: 'hn-west-lake',
          num: 6,
          type: 'sight',
          cat: 'sights',
          pick: false,
          lat: 21.04793,
          lng: 105.83692,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tran+Quoc+Pagoda+Hanoi',
          title: {
            en: 'West Lake (Hồ Tây) & Trấn Quốc Pagoda',
            vi: 'Hồ Tây & Chùa Trấn Quốc'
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
          address: 'Đường Thanh Niên, Tây Hồ, Hà Nội',
          desc: {
            en: 'Visit Hanoi’s oldest 6th-century lakeside pagoda, then watch sunset over West Lake from one of Tây Hồ’s cozy cafés or lakeside restaurants.',
            vi: 'Ghé thăm ngôi chùa cổ nhất Hà Nội bên bờ hồ, sau đó ngắm hoàng hôn Hồ Tây từ những quán cà phê và nhà hàng ven hồ.'
          },
          tip: {
            en: 'Best sunset views in the entire city.',
            vi: 'Địa điểm ngắm hoàng hôn đẹp nhất Hà Nội.'
          }
        },
        {
          id: 'hn-halong-ninhbinh',
          num: 7,
          type: 'activity',
          cat: 'experiences',
          pick: true,
          lat: 21.02450,
          lng: 105.85720,
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ha+Long+Bay+Vietnam',
          title: {
            en: 'Hạ Long Bay Cruise, Ninh Bình or Hà Giang',
            vi: 'Du thuyền Vịnh Hạ Long, Ninh Bình hoặc Hà Giang'
          },
          tag: {
            en: 'Experience',
            vi: 'Trải nghiệm'
          },
          area: {
            en: '2–2.5 hrs from Hanoi (Old Quarter pickup)',
            vi: 'Cách Hà Nội 2–2,5 tiếng (đón tại Phố Cổ)'
          },
          duration: {
            en: '1 Day or 1–3 Nights',
            vi: 'Trong ngày hoặc 1–3 đêm'
          },
          address: 'Hanoi Old Quarter Pickup → Hạ Long / Ninh Bình / Hà Giang',
          desc: {
            en: 'Sail through emerald limestone karsts on an overnight Hạ Long / Lan Hạ Bay cruise, rowboat through Ninh Bình’s river caves (easy day trip), or ride the epic Hà Giang Loop.',
            vi: 'Ngủ đêm trên du thuyền vịnh Hạ Long / Lan Hạ, đi đò xuyên hang Tràng An – Ninh Bình (đi về trong ngày), hoặc khám phá cung đường đèo Hà Giang hùng vĩ.'
          },
          tip: {
            en: 'Ninh Bình is an easy 1-day trip; Hạ Long shines overnight.',
            vi: 'Ninh Bình rất tiện đi 1 ngày; Hạ Long đẹp nhất khi ngủ 1 đêm trên vịnh.'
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
              time: '7:30 – 8:30 AM',
              title: 'Photos',
              desc: 'Everyone: getting-ready photos in traditional clothes.'
            },
            {
              time: '8:30 – 9:00 AM',
              title: 'Breakfast',
              desc: 'Breakfast, and a moment to breathe :)'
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
              'Times marked ★ are very important to both families (the stars need to align!). If you can’t make one, please let us know in advance or as soon as possible.'
            ]
          }
        },
        hoian: {
          eyebrow: 'Post-Wedding Trip · December 26 – 29, 2026',
          title: 'Hội An Getaway',
          note: 'A relaxed post-wedding trip for friends and family joining us after Saigon. Flight times below are Minh & Thy’s flights for reference.',
          expandLabel: 'Expand',
          collapseLabel: 'Collapse',
          tentative: 'Activities marked TBD are still being finalized — stay tuned!',
          stay: {
            label: 'Where We’re Staying',
            name: 'Hoi An Memories Resort & Spa',
            address: 'Cồn Hến (turn left at 200 Nguyễn Tri Phương), Cẩm Nam, Hội An, Vietnam',
            mapsUrl: 'https://maps.google.com/?q=Hoi+An+Memories+Resort+%26+Spa,+200+Nguyen+Tri+Phuong,+Cam+Nam,+Hoi+An',
            mapBtn: 'Open in Google Maps'
          },
          days: [
            {
              date: 'Sat · Dec 26',
              title: 'Travel to Hội An & Villa Gathering',
              desc: 'Minh & Thy fly Saigon → Đà Nẵng (VJ630, 4:30 PM – 5:50 PM), then gather at M&T’s villa in Hội An for fun group activities.'
            },
            {
              date: 'Sun · Dec 27',
              title: 'Hội An & Evening Beach Activities (TBD)',
              desc: 'Explore Hội An at your own pace, with evening beach activities and ocean squid fishing planned (TBD).'
            },
            {
              date: 'Mon · Dec 28',
              title: 'Hội An & Social Dance (TBD)',
              desc: 'Relaxed day in Hội An followed by a swing social dance in the evening (TBD).'
            },
            {
              date: 'Tue · Dec 29',
              title: 'Farewells & Departures',
              desc: 'Minh & Thy fly Đà Nẵng → Hanoi (VJ524, 3:25 PM – 4:45 PM) to visit Minh’s grandparents and relatives; safe travels to everyone heading onward!'
            }
          ]
        }
      },
      travel: {
        eyebrow: 'South · Central · North',
        heading: 'Explore Vietnam',
        introBefore: 'Our favorite places, bites, and activities across Sài Gòn, Hội An, and Hà Nội. Looking for visas, airport info, Grab, neighborhoods, or packing tips? Visit ',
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
          experiences: 'Experiences'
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
              time: '7:30 – 8:30',
              title: 'Chụp hình',
              desc: 'Mọi người cùng chụp hình trong trang phục truyền thống.'
            },
            {
              time: '8:30 – 9:00',
              title: 'Ăn sáng',
              desc: 'Ăn sáng và nghỉ ngơi một chút :)'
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
              'Các mốc giờ có dấu ★ rất quan trọng với cả hai gia đình (giờ đẹp!). Nếu không đến kịp, mọi người báo tụi mình trước hoặc sớm nhất có thể nhé.'
            ]
          }
        },
        hoian: {
          eyebrow: 'Sau Tiệc Cưới · 26 – 29 tháng 12, 2026',
          title: 'Chuyến Đi Hội An',
          note: 'Chuyến du lịch thư giãn sau đám cưới dành cho bạn bè và gia đình đồng hành. Giờ bay bên dưới là chuyến bay của Minh & Thy để mọi người tham khảo.',
          expandLabel: 'Mở rộng',
          collapseLabel: 'Thu gọn',
          tentative: 'Các hoạt động ghi (TBD) đang được chốt lịch — tụi mình sẽ cập nhật thêm!',
          stay: {
            label: 'Nơi Lưu Trú',
            name: 'Hoi An Memories Resort & Spa',
            address: 'Cồn Hến (rẽ trái tại số 200 Nguyễn Tri Phương), Phường Cẩm Nam, Hội An',
            mapsUrl: 'https://maps.google.com/?q=Hoi+An+Memories+Resort+%26+Spa,+200+Nguyen+Tri+Phuong,+Cam+Nam,+Hoi+An',
            mapBtn: 'Mở trên Google Maps'
          },
          days: [
            {
              date: 'T7 · 26/12',
              title: 'Bay ra Hội An & Gặp gỡ tại Villa',
              desc: 'Minh & Thy bay Sài Gòn → Đà Nẵng (VJ630, 16:30 – 17:50), sau đó tụ họp tại villa của Minh & Thy ở Hội An để chơi các hoạt động nhóm.'
            },
            {
              date: 'CN · 27/12',
              title: 'Hội An & Hoạt động biển buổi tối (TBD)',
              desc: 'Tự do khám phá Hội An ban ngày; buổi tối dự kiến có hoạt động biển và câu mực đêm (TBD).'
            },
            {
              date: 'T2 · 28/12',
              title: 'Hội An & Social Dance (TBD)',
              desc: 'Thư giãn dạo phố cổ ban ngày và giao lưu khiêu vũ swing buổi tối tại Hội An (TBD).'
            },
            {
              date: 'T3 · 29/12',
              title: 'Chia tay & Khởi hành',
              desc: 'Minh & Thy bay Đà Nẵng → Hà Nội (VJ524, 15:25 – 16:45) để thăm ông bà và họ hàng; chúc mọi người tiếp tục hành trình thật vui!'
            }
          ]
        }
      },
      travel: {
        eyebrow: 'Nam · Trung · Bắc',
        heading: 'Khám Phá Việt Nam',
        introBefore: 'Những địa điểm tham quan, quán ngon và hoạt động yêu thích của tụi mình tại Sài Gòn, Hội An và Hà Nội. Cần thông tin về e-Visa, sân bay, Grab, khu vực lưu trú hay thời tiết? Xem tại mục ',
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
          experiences: 'Trải nghiệm'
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
