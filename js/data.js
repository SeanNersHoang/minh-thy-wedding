/**
 * ============================================================================
 * MINH & THY — WEDDING WEBSITE CONFIGURATION & BILINGUAL CONTENT
 * ============================================================================
 * Edit this single file to customize almost everything on your website:
 *   - Couple info, wedding date, and announcement banner
 *   - Payment details (Venmo, Zelle, Vietnamese Bank / VietQR)
 *   - RSVP endpoint (Google Sheets Apps Script URL or Formspree URL)
 *   - Our Story milestones & Photo Gallery items
 *   - Schedule, Travel, Saigon Map pins, Registry funds, and FAQs (EN & VI)
 */

window.WEDDING_DATA = {
  // --------------------------------------------------------------------------
  // 1. CORE SETTINGS (Edit these first!)
  // --------------------------------------------------------------------------
  config: {
    defaultLang: 'en', // 'en' or 'vi'
    // Wedding start time in Ho Chi Minh City (UTC+07:00) for the live countdown
    weddingDateISO: '2026-12-25T09:00:00+07:00',

    // Standalone RSVP backend configuration:
    // Option A (Recommended - Free Google Sheets): Paste your Apps Script Web App URL below.
    //   See README.md & rsvp-google-sheet.gs for the 2-minute setup.
    // Option B (Free Formspree): Paste your https://formspree.io/f/xxxxxx URL below.
    // If left empty, the form still works in preview mode and offers an email fallback.
    rsvp: {
      endpoint: '', // e.g. 'https://script.google.com/macros/s/YOUR_ID/exec' or 'https://formspree.io/f/YOUR_ID'
      provider: 'auto', // 'auto' | 'google-sheets' | 'formspree'
      fallbackEmail: 'minh.thy.wedding@example.com' // Replace with your email address
    },

    // Standalone Registry / Cash Fund payment details:
    // Drop QR code images into assets/qr/ (e.g. venmo-qr.png, zelle-qr.png, vietqr.png)
    // and set qrImage to 'assets/qr/your-file.png' (leave '' to show clean details only).
    payments: {
      venmo: {
        enabled: true,
        handle: '@MinhAndThy', // Replace with your Venmo username (include @)
        displayName: 'Minh Hoang & Thy Do',
        lastFourDigits: '', // Optional last 4 digits of phone for Venmo verification
        qrImage: '' // e.g. 'assets/qr/venmo-qr.png'
      },
      zelle: {
        enabled: true,
        recipient: 'Minh Hoang', // Replace with legal name on Zelle account
        contact: 'your-email@example.com', // Replace with Zelle email or phone
        qrImage: '' // e.g. 'assets/qr/zelle-qr.png'
      },
      vietqr: {
        enabled: true,
        bankName: 'Vietcombank / Techcombank', // Replace with your Vietnamese bank
        accountNumber: '0123 4567 8910', // Replace with your account number
        accountName: 'HOANG MINH / DO THY', // Replace with exact account holder name
        transferNotePrefix: 'Mung cuoi Minh Thy',
        qrImage: '' // e.g. 'assets/qr/vietqr.png'
      }
    }
  },

  // --------------------------------------------------------------------------
  // 2. HERO SLIDESHOW & GALLERY PHOTOS
  // --------------------------------------------------------------------------
  photos: [
    {
      src: 'assets/images/hero-1.jpg',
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
      alt: {
        en: 'Minh and Thy engagement portrait at sunset',
        vi: 'Ảnh đính hôn của Minh và Thy lúc hoàng hôn'
      },
      caption: {
        en: 'Walking into forever',
        vi: 'Cùng nhau bước vào chương mới'
      },
      featured: true
    },
    {
      src: 'assets/images/hero-3.jpg',
      alt: {
        en: 'Minh and Thy smiling together by the waves',
        vi: 'Minh và Thy mỉm cười bên sóng biển'
      },
      caption: {
        en: 'Laughter & ocean breeze',
        vi: 'Tiếng cười và gió biển'
      },
      featured: true
    },
    {
      src: 'assets/images/hero-4.jpg',
      alt: {
        en: 'Minh and Thy dancing at sunset on the shore',
        vi: 'Minh và Thy khiêu vũ trên bờ biển lúc hoàng hôn'
      },
      caption: {
        en: 'Always ready for a dance',
        vi: 'Luôn sẵn sàng cho một điệu nhảy'
      },
      featured: true
    },
    {
      src: 'assets/images/hero-5.jpg',
      alt: {
        en: 'Minh and Thy silhouette against the sunset sky',
        vi: 'Minh và Thy dưới bầu trời hoàng hôn'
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
        en: 'Dinner reception from 5:30 PM – 10:00 PM. Indoor, air-conditioned venue in District 1.',
        vi: 'Tiệc tối từ 17:30 – 22:00. Không gian trong nhà có điều hòa tại Quận 1.'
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
      announcement: "We've combined the 2 weddings into one!",
      siteTitle: 'Minh & Thy',
      nav: {
        home: 'Home',
        story: 'Our Story',
        schedule: 'Schedule',
        travel: 'Travel',
        gallery: 'Gallery',
        registry: 'Registry',
        faqs: 'FAQs',
        rsvp: 'RSVP'
      },
      hero: {
        bride: 'Thy Do',
        and: 'and',
        groom: 'Minh Hoang',
        date: 'December 25, 2026',
        location: 'Ho Chi Minh City, Vietnam',
        cta: 'RSVP',
        countdown: {
          days: 'days',
          hours: 'hours',
          minutes: 'minutes',
          seconds: 'seconds',
          today: 'Today is the day! Welcome to Ho Chi Minh City!',
          married: 'Happily Married!'
        }
      },
      story: {
        eyebrow: 'Our Journey',
        heading: 'Our Story',
        intro: 'From our first steps together to celebrating with both families in Saigon—customize these milestones in js/data.js to share your favorite memories.',
        milestones: [
          {
            date: 'Chapter One',
            title: 'How We Met',
            text: 'Replace this note in js/data.js with how you two first met, your first impression of each other, or your favorite early memory together.'
          },
          {
            date: 'On the Dance Floor',
            title: 'Swing Dancing & Shared Adventures',
            text: 'From late-night swing dance socials and spontaneous food runs to laughing over memes and exploring new cities, life together has always been in motion.'
          },
          {
            date: 'The Proposal',
            title: 'Saying Yes by the Ocean',
            text: 'Add your proposal story here—the golden-hour beach sunset, the moment Minh asked, and how you celebrated afterward.'
          },
          {
            date: 'December 25, 2026',
            title: 'One Big Celebration in Saigon',
            text: "We've combined our two weddings into one joyful day in Ho Chi Minh City—blending cherished Vietnamese family traditions in the morning with an unforgettable evening reception at GEM Center."
          }
        ]
      },
      schedule: {
        eyebrow: 'The Wedding Day',
        heading: 'Friday, December 25, 2026',
        addToCalendar: 'Add to Calendar',
        mapBtn: 'Map',
        events: [
          {
            id: 'le-xin-dau',
            title: 'Lễ Xin Dâu (Bride Asking Ceremony)',
            time: '9:00 AM – 11:00 AM',
            startICS: '20261225T090000',
            endICS: '20261225T110000',
            venue: "Thy's Home",
            address: '',
            mapsUrl: '',
            attire: 'Semi-Formal / Traditional Áo Dài',
            description: [
              "Lễ Xin Dâu is a formal visit by the groom's (Minh's) family to Thy's home on the wedding day. During this ceremony, Minh's representatives request permission from Thy's family for her to join his household. It typically involves traditional greetings, an exchange of speeches, and the presentation of symbolic gift trays (mâm quả). This step emphasizes respect, gratitude, family approval, and the joining of two families."
            ]
          },
          {
            id: 'le-ruoc-dau',
            title: 'Lễ Rước Dâu (Bride Procession Ceremony)',
            time: '11:00 AM – 1:00 PM',
            startICS: '20261225T110000',
            endICS: '20261225T130000',
            venue: "Minh's Home",
            address: '',
            mapsUrl: '',
            attire: 'Semi-Formal / Traditional Áo Dài',
            description: [
              "Lễ Rước Dâu is the ceremonial procession in which the groom (Minh), accompanied by his family and friends, formally escorts the bride from Thy's home to Minh's residence. Following the approval granted during Lễ Xin Dâu, Thy says farewell to her family and joins Minh's family.",
              "During this ceremony, they will exchange rings and officially become husband and wife. It also marks Thy's formal introduction into Minh's family, as their families and loved ones witness the beginning of their life together as a married couple."
            ]
          },
          {
            id: 'wedding-reception',
            title: 'Wedding Reception',
            time: '5:30 PM – 10:00 PM',
            startICS: '20261225T173000',
            endICS: '20261225T220000',
            venue: 'GEM Center',
            address: '8 Đường Nguyễn Bỉnh Khiêm, Đa Kao, Thành phố Hồ Chí Minh 70000, Vietnam',
            mapsUrl: 'https://maps.google.com/?cid=8149787302180688878',
            attire: 'Semi-Formal / Cocktail Attire · Indoor',
            description: [
              "Although the traditional ceremonies (Lễ Xin Dâu and Lễ Rước Dâu) take place privately at Thy's and Minh's homes, a dinner reception for extended family and friends will follow at the GEM Center."
            ]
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
      gallery: {
        eyebrow: 'Engagement Photos',
        heading: 'Gallery',
        subtitle: 'Click any photo to view full screen.'
      },
      registry: {
        eyebrow: 'Wedding Gifts',
        heading: 'Registry',
        intro: 'Your presence in Ho Chi Minh City is the greatest gift of all! If you would like to contribute to our next chapter, you can pick a cash fund below and send a gift directly via Venmo, Zelle, or VietQR.',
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
          subtitle: 'Choose your preferred payment method below and include the fund name in your memo.',
          suggestedAmount: 'Suggested amount (optional)',
          tabs: {
            venmo: 'Venmo',
            zelle: 'Zelle',
            vietqr: 'VietQR / Bank'
          },
          copyBtn: 'Copy',
          copiedBtn: 'Copied!',
          venmoHandle: 'Venmo Handle',
          venmoName: 'Account Name',
          openVenmo: 'Open in Venmo App',
          zelleRecipient: 'Recipient Name',
          zelleContact: 'Zelle Email / Phone',
          bankName: 'Bank',
          accountNumber: 'Account Number',
          accountName: 'Account Holder',
          transferMemo: 'Suggested Memo',
          qrPlaceholder: 'Add your QR image in assets/qr/ and set qrImage in js/data.js'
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
        intro: "Please let us know if you'll be joining us in Ho Chi Minh City! If you're responding for your partner or family, you can include your entire party below.",
        labels: {
          fullName: 'Full Name *',
          fullNamePlaceholder: 'e.g., Sarah Fortune',
          contact: 'Email or Phone / WhatsApp *',
          contactPlaceholder: 'you@example.com or +1 / +84 ...',
          attending: 'Will you be attending? *',
          accept: 'Joyfully Accepts',
          decline: 'Regretfully Declines',
          partySize: 'Total Guests in Your Party',
          guestNames: 'Additional Guest Names (if applicable)',
          guestNamesPlaceholder: 'List full names of everyone in your group',
          events: 'Which events will you attend?',
          eventOptions: [
            { id: 'reception', label: 'Wedding Reception at GEM Center (5:30 PM – 10:00 PM)' },
            { id: 'xin-dau', label: "Lễ Xin Dâu — Thy's Home (9:00 AM, Family & Invited Guests)" },
            { id: 'ruoc-dau', label: "Lễ Rước Dâu — Minh's Home (11:00 AM, Family & Invited Guests)" }
          ],
          dietary: 'Dietary Notes or Allergies',
          dietaryPlaceholder: 'Optional — note that the banquet menu is fixed with ingredient cards at each table',
          songNote: 'Swing Dance Song Request or Note for Minh & Thy',
          songNotePlaceholder: 'Drop a favorite song or a warm wish for the couple!',
          submit: 'Send RSVP',
          submitting: 'Sending...'
        },
        messages: {
          validation: 'Please enter your full name, contact info, and whether you can attend.',
          successLive: 'Thank you, {name}! Your RSVP has been recorded. We cannot wait to celebrate with you!',
          successPreview: 'Thank you, {name}! Your RSVP has been saved in preview mode.',
          previewHint: 'Site owner note: Paste your Google Sheets Apps Script URL or Formspree URL in js/data.js to collect live guest responses.',
          emailFallbackBtn: 'Also Send via Email',
          resetBtn: 'Submit Another Response',
          error: 'Something went wrong while sending your RSVP. Please try again or email us directly.'
        }
      },
      footer: {
        tagline: 'With love from Ho Chi Minh City',
        dateLine: 'Minh Hoang & Thy Do · December 25, 2026',
        backToTop: 'Back to top'
      }
    },

    // ------------------------------------------------------------------------
    // VIETNAMESE TRANSLATION (Tiếng Việt)
    // ------------------------------------------------------------------------
    vi: {
      pageTitle: 'Minh & Thy — 25 tháng 12, 2026 | TP. Hồ Chí Minh',
      announcement: 'Chúng mình đã gộp 2 lễ cưới thành một ngày chung vui!',
      siteTitle: 'Minh & Thy',
      nav: {
        home: 'Trang chủ',
        story: 'Câu chuyện',
        schedule: 'Lịch trình',
        travel: 'Di chuyển',
        gallery: 'Thư viện ảnh',
        registry: 'Mừng cưới',
        faqs: 'Hỏi đáp',
        rsvp: 'Xác nhận'
      },
      hero: {
        bride: 'Thy Đỗ',
        and: 'và',
        groom: 'Minh Hoàng',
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
      story: {
        eyebrow: 'Hành trình yêu thương',
        heading: 'Câu Chuyện Của Chúng Mình',
        intro: 'Từ những bước nhảy đầu tiên cho đến ngày chung đôi tại Sài Gòn—bạn có thể dễ dàng chỉnh sửa các cột mốc này trong tệp js/data.js.',
        milestones: [
          {
            date: 'Chương Một',
            title: 'Lần Đầu Gặp Gỡ',
            text: 'Chỉnh sửa đoạn này trong js/data.js để kể về lần đầu Minh và Thy gặp nhau, ấn tượng ban đầu hoặc kỷ niệm đáng nhớ nhất.'
          },
          {
            date: 'Trên Sàn Nhảy',
            title: 'Swing Dance & Những Chuyến Đi',
            text: 'Từ những buổi nhảy swing tối muộn, những bữa ăn vặt cùng nhau cho đến tiếng cười qua những tấm meme và các chuyến phiêu lưu mới, cuộc sống bên nhau luôn ngập tràn niềm vui.'
          },
          {
            date: 'Lời Cầu Hôn',
            title: 'Gật Đầu Dưới Ánh Hoàng Hôn',
            text: 'Thêm câu chuyện cầu hôn của hai bạn tại đây—buổi chiều hoàng hôn bên bờ biển và khoảnh khắc thật đặc biệt.'
          },
          {
            date: '25 tháng 12, 2026',
            title: 'Một Ngày Chung Vui Tại Sài Gòn',
            text: 'Chúng mình gộp hai lễ cưới thành một ngày thật trọn vẹn tại TP. Hồ Chí Minh—buổi sáng ấm cúng với nghi lễ truyền thống Việt Nam và buổi tối rộn ràng tại GEM Center.'
          }
        ]
      },
      schedule: {
        eyebrow: 'Ngày Trọng Đại',
        heading: 'Thứ Sáu, ngày 25 tháng 12 năm 2026',
        addToCalendar: 'Thêm vào Lịch',
        mapBtn: 'Xem bản đồ',
        events: [
          {
            id: 'le-xin-dau',
            title: 'Lễ Xin Dâu',
            time: '9:00 – 11:00',
            startICS: '20261225T090000',
            endICS: '20261225T110000',
            venue: 'Tư gia nhà gái (Nhà Thy)',
            address: '',
            mapsUrl: '',
            attire: 'Trang trọng / Áo Dài truyền thống',
            description: [
              'Lễ Xin Dâu là nghi thức truyền thống khi gia đình nhà trai (Minh) sang thăm nhà gái (Thy) trong ngày cưới. Đại diện hai họ trao đổi lời chào, phát biểu chúc phúc và trao nhận mâm quả tượng trưng—thể hiện lòng tôn kính, tri ân và sự gắn kết của hai gia đình.'
            ]
          },
          {
            id: 'le-ruoc-dau',
            title: 'Lễ Rước Dâu',
            time: '11:00 – 13:00',
            startICS: '20261225T110000',
            endICS: '20261225T130000',
            venue: 'Tư gia nhà trai (Nhà Minh)',
            address: '',
            mapsUrl: '',
            attire: 'Trang trọng / Áo Dài truyền thống',
            description: [
              'Lễ Rước Dâu là nghi thức chú rể Minh cùng gia đình và bạn bè đón cô dâu Thy về nhà trai. Sau lời chào tạm biệt gia đình nhà gái, Thy chính thức ra mắt gia tiên và gia đình nhà chồng.',
              'Trong buổi lễ, cô dâu chú rể sẽ trao nhẫn cưới và chính thức nên duyên vợ chồng trước sự chứng kiến của người thân yêu.'
            ]
          },
          {
            id: 'wedding-reception',
            title: 'Tiệc Cưới Chiêu Đãi',
            time: '17:30 – 22:00',
            startICS: '20261225T173000',
            endICS: '20261225T220000',
            venue: 'GEM Center',
            address: '8 Đường Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh',
            mapsUrl: 'https://maps.google.com/?cid=8149787302180688878',
            attire: 'Trang phục dự tiệc / Cocktail · Trong nhà',
            description: [
              'Các nghi lễ truyền thống buổi sáng diễn ra thân mật tại tư gia hai bên gia đình. Buổi tối, gia đình trân trọng kính mời họ hàng và bạn bè đến chung vui tiệc tối tại GEM Center.'
            ]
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
      gallery: {
        eyebrow: 'Khoảnh Khắc Đáng Nhớ',
        heading: 'Thư Viện Ảnh',
        subtitle: 'Nhấn vào ảnh bất kỳ để xem toàn màn hình.'
      },
      registry: {
        eyebrow: 'Quà Mừng Cưới',
        heading: 'Hộp Mừng Cưới',
        intro: 'Sự hiện diện của bạn tại TP. Hồ Chí Minh là món quà quý giá nhất đối với tụi mình! Nếu muốn gửi thêm chút yêu thương cho hành trình mới của Minh & Thy, bạn có thể chọn một mục bên dưới để chuyển khoản qua Venmo, Zelle hoặc VietQR.',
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
          subtitle: 'Chọn phương thức chuyển khoản thuận tiện nhất và ghi tên mục vào lời nhắn nhé.',
          suggestedAmount: 'Số tiền gợi ý (tùy chọn)',
          tabs: {
            venmo: 'Venmo',
            zelle: 'Zelle',
            vietqr: 'VietQR / Ngân hàng'
          },
          copyBtn: 'Sao chép',
          copiedBtn: 'Đã sao chép!',
          venmoHandle: 'Tài khoản Venmo',
          venmoName: 'Tên chủ tài khoản',
          openVenmo: 'Mở ứng dụng Venmo',
          zelleRecipient: 'Người nhận',
          zelleContact: 'Email / SĐT Zelle',
          bankName: 'Ngân hàng',
          accountNumber: 'Số tài khoản',
          accountName: 'Chủ tài khoản',
          transferMemo: 'Nội dung gợi ý',
          qrPlaceholder: 'Thêm ảnh mã QR vào thư mục assets/qr/ và cập nhật qrImage trong js/data.js'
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
        intro: 'Hãy cho chúng mình biết bạn có thể đến chung vui tại TP. Hồ Chí Minh không nhé! Nếu bạn đi cùng người thương hoặc gia đình, có thể điền chung cho cả nhóm bên dưới.',
        labels: {
          fullName: 'Họ và tên *',
          fullNamePlaceholder: 'Ví dụ: Nguyễn Minh Anh',
          contact: 'Email hoặc SĐT / WhatsApp *',
          contactPlaceholder: 'ban@example.com hoặc +84 ...',
          attending: 'Bạn có thể tham dự không? *',
          accept: 'Hân hạnh tham dự',
          decline: 'Rất tiếc không thể tham dự',
          partySize: 'Tổng số khách trong nhóm',
          guestNames: 'Tên các khách đi cùng (nếu có)',
          guestNamesPlaceholder: 'Ghi rõ họ tên mọi người đi cùng bạn',
          events: 'Bạn sẽ tham dự những phần nào?',
          eventOptions: [
            { id: 'reception', label: 'Tiệc tối tại GEM Center (17:30 – 22:00)' },
            { id: 'xin-dau', label: 'Lễ Xin Dâu — Nhà gái (9:00, Gia đình & khách mời)' },
            { id: 'ruoc-dau', label: 'Lễ Rước Dâu — Nhà trai (11:00, Gia đình & khách mời)' }
          ],
          dietary: 'Ghi chú dị ứng / ăn kiêng',
          dietaryPlaceholder: 'Không bắt buộc — trên mỗi bàn tiệc đều có danh sách thành phần món ăn',
          songNote: 'Yêu cầu nhạc Swing hoặc lời chúc gửi Minh & Thy',
          songNotePlaceholder: 'Gợi ý một bài hát yêu thích hoặc lời chúc cho tụi mình nhé!',
          submit: 'Gửi xác nhận',
          submitting: 'Đang gửi...'
        },
        messages: {
          validation: 'Vui lòng điền họ tên, thông tin liên hệ và xác nhận tham dự.',
          successLive: 'Cảm ơn {name}! Chúng mình đã nhận được xác nhận của bạn và rất mong được gặp bạn trong ngày vui!',
          successPreview: 'Cảm ơn {name}! Xác nhận đã được lưu ở chế độ xem thử.',
          previewHint: 'Lưu ý chủ trang: Dán đường dẫn Google Sheets Apps Script hoặc Formspree vào js/data.js để lưu phản hồi thực tế.',
          emailFallbackBtn: 'Gửi thêm qua Email',
          resetBtn: 'Gửi thêm phản hồi khác',
          error: 'Có lỗi xảy ra khi gửi xác nhận. Vui lòng thử lại hoặc nhắn trực tiếp cho tụi mình.'
        }
      },
      footer: {
        tagline: 'Gửi trọn yêu thương từ TP. Hồ Chí Minh',
        dateLine: 'Minh Hoàng & Thy Đỗ · 25 tháng 12, 2026',
        backToTop: 'Lên đầu trang'
      }
    }
  }
};
