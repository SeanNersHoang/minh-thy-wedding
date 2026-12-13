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
  // 3. SAIGON INTERACTIVE MAP PINS
  // --------------------------------------------------------------------------
  mapPins: [
    {
      id: 'gem-center',
      type: 'venue',
      lat: 10.79055,
      lng: 106.70072,
      mapsUrl: 'https://maps.google.com/?cid=8149787302180688878',
      label: {
        en: 'GEM Center (Reception)',
        vi: 'GEM Center (Tiệc Cưới)'
      },
      tag: {
        en: 'Wedding Venue',
        vi: 'Địa điểm tiệc cưới'
      },
      address: '8 Đường Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh',
      note: {
        en: 'Dinner reception from 6:00 PM – 10:00 PM at Castor Hall (5th Floor). Indoor, air-conditioned venue in District 1.',
        vi: 'Tiệc tối từ 18:00 – 22:00 tại Sảnh Castor (Lầu 5). Không gian trong nhà có điều hòa tại Quận 1.'
      }
    },
    {
      id: 'sgn-airport',
      type: 'airport',
      lat: 10.81846,
      lng: 106.65882,
      mapsUrl: 'https://maps.google.com/?q=Tan+Son+Nhat+International+Airport',
      label: {
        en: 'Tan Son Nhat Airport (SGN)',
        vi: 'Sân bay Tân Sơn Nhất (SGN)'
      },
      tag: {
        en: 'Arrival Airport',
        vi: 'Sân bay quốc tế'
      },
      address: 'Trường Sơn, Phường 2, Tân Bình, TP. Hồ Chí Minh',
      note: {
        en: 'About 25–40 mins to District 1 by Grab. Allow 1–2 hours for international immigration & security.',
        vi: 'Cách Quận 1 khoảng 25–40 phút đi Grab. Nên dự trù 1–2 tiếng cho thủ tục xuất nhập cảnh.'
      }
    },
    {
      id: 'district-1',
      type: 'stay',
      lat: 10.77689,
      lng: 106.70090,
      mapsUrl: 'https://maps.google.com/?q=District+1,+Ho+Chi+Minh+City',
      label: {
        en: 'District 1',
        vi: 'Quận 1'
      },
      tag: {
        en: 'Best for First-Timers',
        vi: 'Phù hợp khách lần đầu'
      },
      address: 'Quận 1, TP. Hồ Chí Minh',
      note: {
        en: 'Heart of the action—walkable, top hotels, restaurants, attractions, and closest to GEM Center.',
        vi: 'Trung tâm sôi động—dễ đi bộ, nhiều khách sạn, nhà hàng, điểm tham quan và gần GEM Center nhất.'
      }
    },
    {
      id: 'district-3',
      type: 'stay',
      lat: 10.78437,
      lng: 106.68441,
      mapsUrl: 'https://maps.google.com/?q=District+3,+Ho+Chi+Minh+City',
      label: {
        en: 'District 3',
        vi: 'Quận 3'
      },
      tag: {
        en: 'Quiet & Local Coffee',
        vi: 'Yên tĩnh & cà phê địa phương'
      },
      address: 'Quận 3, TP. Hồ Chí Minh',
      note: {
        en: 'Tree-lined streets, amazing local coffee culture, boutique fashion, and quieter than District 1.',
        vi: 'Nhiều cây xanh, văn hóa cà phê tuyệt vời, thời trang địa phương và yên tĩnh hơn Quận 1.'
      }
    },
    {
      id: 'district-2',
      type: 'stay',
      lat: 10.80381,
      lng: 106.73642,
      mapsUrl: 'https://maps.google.com/?q=Thao+Dien,+Ho+Chi+Minh+City',
      label: {
        en: 'District 2 (Thảo Điền)',
        vi: 'Quận 2 (Thảo Điền)'
      },
      tag: {
        en: 'Best for Families',
        vi: 'Phù hợp gia đình'
      },
      address: 'Thảo Điền, TP. Thủ Đức (Quận 2), TP. Hồ Chí Minh',
      note: {
        en: 'Trendy expat neighborhood with Western dining, safe residential streets, and parks.',
        vi: 'Khu dân cư hiện đại, nhiều nhà hàng Âu, đường phố yên bình và công viên cho gia đình.'
      }
    },
    {
      id: 'district-7',
      type: 'stay',
      lat: 10.73403,
      lng: 106.72185,
      mapsUrl: 'https://maps.google.com/?q=Phu+My+Hung,+District+7,+Ho+Chi+Minh+City',
      label: {
        en: 'District 7',
        vi: 'Quận 7'
      },
      tag: {
        en: 'Best for Extended Stays',
        vi: 'Phù hợp lưu trú dài ngày'
      },
      address: 'Phú Mỹ Hưng, Quận 7, TP. Hồ Chí Minh',
      note: {
        en: 'Slower-paced, modern, self-contained neighborhood ideal for longer visits.',
        vi: 'Nhịp sống thư thái, hiện đại và tiện nghi, rất hợp cho chuyến đi dài ngày.'
      }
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
            'Join Minh & Thy for their Christmas evening wedding reception at GEM Center (Castor Hall, 5th Floor) — doors open at 6:00 PM, 5-year wood box ritual, dinner banquet, live saxophone, and swing dancing.'
          ]
        },
        program: [
          {
            time: '6:00 PM',
            title: 'Doors Open & Welcome',
            desc: 'Arrive at Castor Hall (5F), take photos with Minh & Thy, and enjoy the Christmas evening.'
          },
          {
            time: '7:00 PM',
            title: 'Ceremony & 5-Year Wood Box Ritual',
            desc: 'Entrance of the bride & groom, assembling their handcrafted reclaimed-wood box, sealing letters for their 5th anniversary, and family toasts.'
          },
          {
            time: '7:30 PM',
            title: 'Dinner Banquet & Table Greetings',
            desc: 'Cheers (Một, hai, ba, Dô!) and dinner service as Minh, Thy, and both families visit every table.'
          },
          {
            time: '8:10 PM',
            title: 'Parents Tribute, Live Saxophone & Friends’ Speeches',
            desc: 'A heartfelt thank-you to both sets of parents, a live saxophone set by Khôi, and speeches from Michael, Tài, and Rosetta.'
          },
          {
            time: '9:00 PM',
            title: 'Swing Jazz First Dance, Steal Jam & Snowball',
            desc: 'First dance to Mill House Stomp, Steal Jam, and Snowball dance floor.'
          },
          {
            time: '9:30 PM',
            title: 'Open Dance Floor, Bouquet Toss & Farewell',
            desc: 'Open social dancing, bouquet toss, flower wrapping, and warm goodbyes until 10:00 PM.'
          }
        ]
      },
      travel: {
        eyebrow: 'Visiting Ho Chi Minh City',
        heading: 'Travel & Stay',
        mapTitle: 'Interactive Saigon Guide',
        mapSubtitle: 'Select GEM Center, the airport, or a neighborhood below to explore on the map.',
        openInMaps: 'Open in Google Maps',
        sections: [
          {
            category: 'Travel Note',
            heading: 'Visa to Vietnam',
            icon: 'passport',
            paragraphs: [
              'Most travelers will need an e-Visa, including Americans. You can apply through the official government portal at <a href="https://evisa.gov.vn" target="_blank" rel="noopener noreferrer">evisa.gov.vn</a>, and the process is quite straightforward, typically taking 3 to 5 business days. If the application is confusing, please let us know—we can connect you with friends who have already gone through the process to help guide you.'
            ]
          },
          {
            category: 'Flight',
            heading: 'Getting to Vietnam',
            icon: 'plane',
            paragraphs: [
              '<strong>Arrival Airport:</strong> Please fly into Tan Son Nhat International Airport (SGN) in Saigon.'
            ],
            callout: 'Travel heads-up: Clearing security and immigration at international terminals in Vietnam can take 1–2 hours for both inbound and outbound flights, so please plan to arrive early and allow extra time.'
          },
          {
            category: 'Getting Around',
            heading: 'Local Transportation',
            icon: 'car',
            paragraphs: [
              'We highly recommend downloading the <strong>Grab</strong> app before you arrive. It is the most reliable and affordable way to get around the city, with rides usually costing between $3–$5 for cars and $1–$3 for motorcycles. If you do not have a local SIM, you can register using your WhatsApp number.',
              'Traditional taxi brands are also widely available—reliable national brands include <strong>Vinasun</strong>, <strong>Xanh SM</strong>, and <strong>Mai Linh</strong>.'
            ]
          },
          {
            category: 'Where to Stay',
            heading: 'Neighborhoods in Saigon',
            icon: 'stay',
            paragraphs: [
              '<strong>District 1 — For first-timers & short stays:</strong> The heart of the action, where you’ll find most tourist attractions, upscale hotels, diverse international restaurants, and vibrant nightlife. Highly convenient, walkable, and closest to GEM Center.',
              '<strong>District 3 — For a quiet, local stay:</strong> Similar to District 1 in terms of eateries, but quieter with less traffic and more greenery. Perfect for exploring local coffee culture and the boutique fashion scene.',
              '<strong>District 2 (Thảo Điền) — For families:</strong> Popular among expats, this is one of the trendiest and fastest-developing areas, with higher-end Western cuisine, calm residential streets, and parks.',
              '<strong>District 7 — For an extended stay:</strong> Another expat-friendly area that is slower-paced than District 2. Self-contained and great for experiencing a modern local lifestyle during a longer visit.'
            ]
          },
          {
            category: 'Travel Note',
            heading: 'Weather & Packing Tips',
            icon: 'sun',
            paragraphs: [
              'Expect tropical, warm weather between <strong>25°C and 31°C (77°F to 88°F)</strong>. Light, breathable clothing is best for daytime exploring.',
              '<strong>Pro-tip:</strong> Bring a portable fan (e.g. Jisulife), sunglasses, a hat, and sunscreen—you will cruise right through Saigon weather!'
            ]
          }
        ]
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
            q: 'Is there parking near the venue?',
            a: [
              'Yes, parking is available. However, we highly recommend using a ride-share app like Grab for the most stress-free experience. Each ride typically costs between $3 and $5, making it an easy way to avoid city traffic.',
              "If you don't have a local SIM card, you can sign up for Grab using your WhatsApp number. Please download the app and complete identity verification before arriving in Vietnam so you're ready to go!"
            ]
          },
          {
            q: "What's the weather like in Vietnam in December?",
            a: [
              'December is one of the best times to visit, though weather varies by region. In Saigon, expect tropical, dry, and warm weather with temperatures between 25°C and 31°C (77°F to 88°F).'
            ]
          },
          {
            q: 'Will the ceremony be indoors or outdoors?',
            a: [
              "The reception will be held indoors in climate-controlled rooms, so you don't need to worry about humidity or rain during the celebration."
            ]
          },
          {
            q: 'Will there be dancing during the wedding?',
            a: [
              "Even though we don't have a dedicated social dance segment in the formal program, we'd love to celebrate our love for swing dance with friends through a mini jam and/or snowball dance. Please join us on the dance floor!"
            ]
          },
          {
            q: 'What should I do if I have dietary restrictions?',
            a: [
              'Your comfort is important to us, and we want everyone to enjoy the celebration. Because the wedding menu is set in advance, the venue is unable to make individual alterations or substitutions on the day of the event. A menu listing the ingredients for every dish will be provided at each table so you can navigate the meal safely.'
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
          contact: 'Email or Phone / WhatsApp *',
          contactPlaceholder: 'you@example.com or +1 / +84 ...',
          attending: 'Will you be attending the Wedding Reception? *',
          accept: 'Joyfully Accepts',
          decline: 'Regretfully Declines',
          partySize: 'Total Guests in Your Party',
          guestNames: 'Additional Guest Name (if 2 guests)',
          guestNamesPlaceholder: 'Full name of your plus-one',
          dietary: 'Dietary Notes or Allergies',
          dietaryPlaceholder: 'Optional — note that the banquet menu is fixed with ingredient cards at each table',
          submit: 'Send RSVP',
          submitting: 'Sending...'
        },
        messages: {
          validation: 'Please enter your full name, contact info, and whether you can attend.',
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
            'Tiệc cưới đêm Giáng sinh của Minh & Thy tại GEM Center (Sảnh Castor, Lầu 5) — đón khách lúc 18:00, nghi thức hộp gỗ 5 năm, khai tiệc, nhạc saxophone và khiêu vũ swing.'
          ]
        },
        program: [
          {
            time: '18:00',
            title: 'Đón khách & Chụp hình',
            desc: 'Đón khách tại Sảnh Castor (Lầu 5), chụp hình lưu niệm và hòa vào không khí đêm Giáng sinh.'
          },
          {
            time: '19:00',
            title: 'Nghi lễ & Ghép hộp gỗ 5 năm',
            desc: 'Cô dâu chú rể tiến vào lễ đường, lắp ghép chiếc hộp gỗ kỷ niệm, niêm phong thư gửi 5 năm sau và dâng rượu tri ân.'
          },
          {
            time: '19:30',
            title: 'Khai tiệc & Chào bàn',
            desc: 'Nâng ly chúc mừng (Một, hai, ba, Dô!) và thưởng thức tiệc tối khi Minh, Thy cùng ba mẹ hai bên đi chào từng bàn.'
          },
          {
            time: '20:10',
            title: 'Tri ân ba mẹ, Saxophone & Bạn bè chia sẻ',
            desc: 'Lời cảm ơn gửi ba mẹ hai bên, tiếng saxophone ngọt ngào của Khôi và đôi lời chia sẻ từ Michael, anh Tài và Rosetta.'
          },
          {
            time: '21:00',
            title: 'Swing Jazz First Dance, Steal Jam & Snowball',
            desc: 'Điệu nhảy đầu tiên (Mill House Stomp), Steal Jam và màn khiêu vũ Snowball sôi động.'
          },
          {
            time: '21:30',
            title: 'Mở sàn nhảy, Tung hoa & Tiễn khách',
            desc: 'Sàn nhảy mở cho tất cả mọi người, tung hoa cưới, gói hoa và gửi lời cảm ơn đến 22:00.'
          }
        ]
      },
      travel: {
        eyebrow: 'Hướng Dẫn Đến TP. Hồ Chí Minh',
        heading: 'Di Chuyển & Lưu Trú',
        mapTitle: 'Bản Đồ Sài Gòn Tương Tác',
        mapSubtitle: 'Chọn GEM Center, sân bay hoặc khu vực lưu trú bên dưới để xem vị trí trên bản đồ.',
        openInMaps: 'Mở trên Google Maps',
        sections: [
          {
            category: 'Lưu ý Visa',
            heading: 'Thị thực (e-Visa) Việt Nam',
            icon: 'passport',
            paragraphs: [
              'Hầu hết khách quốc tế (bao gồm công dân Mỹ) sẽ cần e-Visa. Bạn có thể đăng ký trực tiếp tại cổng thông tin chính thức <a href="https://evisa.gov.vn" target="_blank" rel="noopener noreferrer">evisa.gov.vn</a>, thời gian xử lý thường từ 3 đến 5 ngày làm việc. Nếu gặp khó khăn khi điền đơn, hãy nhắn cho tụi mình để được hướng dẫn nhé!'
            ]
          },
          {
            category: 'Chuyến bay',
            heading: 'Bay Đến Việt Nam',
            icon: 'plane',
            paragraphs: [
              '<strong>Sân bay đến:</strong> Sân bay Quốc tế Tân Sơn Nhất (SGN), TP. Hồ Chí Minh.'
            ],
            callout: 'Lưu ý quan trọng: Thủ tục nhập cảnh, xuất cảnh và soi chiếu an ninh tại ga quốc tế có thể mất từ 1–2 tiếng. Quý khách vui lòng sắp xếp thời gian đến sân bay sớm nhé!'
          },
          {
            category: 'Đi lại',
            heading: 'Di Chuyển Trong Thành Phố',
            icon: 'car',
            paragraphs: [
              'Tụi mình khuyên bạn tải sẵn ứng dụng <strong>Grab</strong> trước khi đến Việt Nam. Đây là cách di chuyển tiện lợi và tiết kiệm nhất (khoảng $3–$5 cho ô tô, $1–$3 cho xe máy). Nếu chưa có SIM Việt Nam, bạn có thể đăng ký bằng số WhatsApp.',
              'Ngoài ra, các hãng taxi uy tín tại Việt Nam gồm <strong>Vinasun</strong>, <strong>Xanh SM</strong> và <strong>Mai Linh</strong>.'
            ]
          },
          {
            category: 'Lưu trú',
            heading: 'Nên Ở Khu Vực Nào Tại Sài Gòn',
            icon: 'stay',
            paragraphs: [
              '<strong>Quận 1 — Phù hợp khách lần đầu & lưu trú ngắn ngày:</strong> Trung tâm sôi động nhất thành phố với nhiều khách sạn, nhà hàng quốc tế, điểm tham quan và gần GEM Center nhất.',
              '<strong>Quận 3 — Yên tĩnh & đậm chất địa phương:</strong> Nhiều quán ăn ngon tương tự Quận 1 nhưng rợp bóng cây xanh và ít kẹt xe hơn. Lý tưởng để khám phá cà phê và thời trang Sài Gòn.',
              '<strong>Quận 2 (Thảo Điền) — Phù hợp gia đình:</strong> Khu dân cư hiện đại được nhiều khách nước ngoài yêu thích, nhiều nhà hàng Âu, không gian an toàn và có công viên.',
              '<strong>Quận 7 — Phù hợp lưu trú dài ngày:</strong> Nhịp sống chậm rãi, quy hoạch hiện đại và đầy đủ tiện ích cho chuyến đi dài ngày.'
            ]
          },
          {
            category: 'Thời tiết',
            heading: 'Thời Tiết & Hành Lý',
            icon: 'sun',
            paragraphs: [
              'Sài Gòn tháng 12 có thời tiết nhiệt đới khô ráo, ấm áp khoảng <strong>25°C – 31°C (77°F – 88°F)</strong>. Trang phục mỏng nhẹ, thoáng mát rất phù hợp khi dạo phố ban ngày.',
              '<strong>Mẹo nhỏ:</strong> Mang theo quạt cầm tay mini (như Jisulife), kính râm, mũ và kem chống nắng để thoải mái khám phá Sài Gòn!'
            ]
          }
        ]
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
            q: 'Gần địa điểm tiệc có chỗ đậu xe không?',
            a: [
              'Có chỗ đậu xe tại GEM Center. Tuy nhiên, tụi mình khuyến khích đặt xe qua ứng dụng Grab cho thoải mái và tránh kẹt xe (chỉ khoảng $3–$5 mỗi chuyến).',
              'Nếu không có SIM nội địa, bạn có thể đăng ký Grab bằng số WhatsApp—hãy cài đặt và xác minh tài khoản trước khi bay nhé!'
            ]
          },
          {
            q: 'Thời tiết Việt Nam tháng 12 như thế nào?',
            a: [
              'Tháng 12 là một trong những thời điểm đẹp nhất để đến Việt Nam. Tại Sài Gòn, trời nắng ấm và khô ráo, nhiệt độ dao động từ 25°C đến 31°C.'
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
              'Dù chương trình không có phần social dance riêng, tụi mình vẫn rất muốn chia sẻ tình yêu swing dance cùng bạn bè bằng một màn jam nhỏ hoặc snowball dance. Nhớ ra sàn nhảy chung vui cùng Minh & Thy nhé!'
            ]
          },
          {
            q: 'Nếu mình có dị ứng hoặc ăn kiêng thì sao?',
            a: [
              'Sự thoải mái của bạn luôn là ưu tiên hàng đầu. Vì thực đơn tiệc cưới được đặt cố định từ trước nên nhà hàng không thể thay đổi từng món trong ngày tiệc. Tuy nhiên, trên mỗi bàn sẽ có thực đơn ghi rõ thành phần từng món để bạn dễ dàng lựa chọn an toàn.'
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
          contact: 'Email hoặc SĐT / WhatsApp *',
          contactPlaceholder: 'ban@example.com hoặc +84 ...',
          attending: 'Bạn có thể tham dự Tiệc Cưới không? *',
          accept: 'Hân hạnh tham dự',
          decline: 'Rất tiếc không thể tham dự',
          partySize: 'Tổng số khách trong nhóm',
          guestNames: 'Tên khách đi cùng (nếu đi 2 người)',
          guestNamesPlaceholder: 'Ghi rõ họ tên người đi cùng bạn',
          dietary: 'Ghi chú dị ứng / ăn kiêng',
          dietaryPlaceholder: 'Không bắt buộc — trên mỗi bàn tiệc đều có danh sách thành phần món ăn',
          submit: 'Gửi xác nhận',
          submitting: 'Đang gửi...'
        },
        messages: {
          validation: 'Vui lòng điền họ tên, thông tin liên hệ và xác nhận tham dự.',
          successLive: 'Cảm ơn {name}! Xác nhận của bạn đã được gửi đến Minh & Thy. Rất mong được gặp bạn trong ngày vui!',
          emailFallbackBtn: 'Gửi qua ứng dụng Email',
          resetBtn: 'Gửi thêm phản hồi khác',
          error: 'Chưa thể gửi tự động lúc này. Vui lòng thử lại hoặc nhấn nút bên dưới để gửi RSVP trực tiếp qua email.'
        }
      }
    }
  }
};
