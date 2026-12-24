(function () {
  'use strict';

  const DATA = window.GAMEDAY_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'minhThyGameDay_v1';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const state = {
    lang: 'en',
    tab: 'timeline',
    phase: 'all',
    search: '',
    selectedTable: 'D4',
    floorFilter: 'all',
    doneTimeline: {},
    doneActions: {},
    drinkStartMs: null,
    incCounts: {}
  };

  // Load persisted non-sensitive UI state (checkmarks, drink timer, language)
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved.lang === 'vi' || saved.lang === 'en') state.lang = saved.lang;
    if (saved.doneTimeline && typeof saved.doneTimeline === 'object') state.doneTimeline = saved.doneTimeline;
    if (saved.doneActions && typeof saved.doneActions === 'object') state.doneActions = saved.doneActions;
    if (typeof saved.drinkStartMs === 'number') state.drinkStartMs = saved.drinkStartMs;
    if (saved.incCounts && typeof saved.incCounts === 'object') state.incCounts = saved.incCounts;
  } catch (_) {
    // Ignore storage access errors in private browsing
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        lang: state.lang,
        doneTimeline: state.doneTimeline,
        doneActions: state.doneActions,
        drinkStartMs: state.drinkStartMs,
        incCounts: state.incCounts
      }));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function t() {
    return DATA.ui[state.lang] || DATA.ui.en;
  }

  function loc(val) {
    if (val == null) return '';
    if (typeof val === 'string') return val;
    return val[state.lang] || val.en || '';
  }

  function formatVnd(n) {
    return Math.round(n).toLocaleString('en-US') + ' ₫';
  }

  // Safe DOM element builder (DOM APIs only)
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (v === null || v === undefined || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'onclick') node.addEventListener('click', v);
        else if (k === 'onchange') node.addEventListener('change', v);
        else if (k === 'checked') node.checked = Boolean(v);
        else if (k === 'hidden') node.hidden = Boolean(v);
        else node.setAttribute(k, String(v));
      });
    }
    if (children) {
      const list = Array.isArray(children) ? children : [children];
      list.forEach((child) => {
        if (child === null || child === undefined || child === false) return;
        if (typeof child === 'string' || typeof child === 'number') {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      });
    }
    return node;
  }

  function svgEl(tag, attrs, children) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (v === null || v === undefined) return;
        if (k === 'onclick') node.addEventListener('click', v);
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, String(v));
      });
    }
    if (children) {
      const list = Array.isArray(children) ? children : [children];
      list.forEach((c) => {
        if (c) node.appendChild(c);
      });
    }
    return node;
  }

  let toastTimer = null;
  function showToast(msg) {
    const box = document.getElementById('gd-toast');
    if (!box) return;
    box.textContent = msg;
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      box.hidden = true;
    }, 2000);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(t().copiedToast + ': ' + text)).catch(() => showToast(text));
    } else {
      showToast(text);
    }
  }

  // Saigon time (UTC+7) helpers
  function getSaigonParts() {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const vn = new Date(utcMs + 7 * 3600000);
    const y = vn.getFullYear();
    const m = String(vn.getMonth() + 1).padStart(2, '0');
    const d = String(vn.getDate()).padStart(2, '0');
    const hh = vn.getHours();
    const mm = vn.getMinutes();
    const ss = vn.getSeconds();
    return {
      isoDate: `${y}-${m}-${d}`,
      minutes: hh * 60 + mm,
      hh,
      mm,
      ss,
      clockText: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
    };
  }

  function getLiveTimelineMatch(parts) {
    if (parts.isoDate !== DATA.eventDateISO) return null;
    for (const item of DATA.timeline) {
      if (parts.minutes >= item.startMin && parts.minutes < item.endMin) {
        return { kind: 'live', item };
      }
    }
    const next = DATA.timeline.find((it) => it.startMin > parts.minutes);
    if (next) return { kind: 'next', item: next };
    return { kind: 'after', item: null };
  }

  function renderClockAndBars() {
    const parts = getSaigonParts();
    const clockEl = document.getElementById('gd-clock-time');
    if (clockEl) clockEl.textContent = parts.clockText;

    // NOW / UP NEXT Box
    const nowBox = document.getElementById('gd-now-box');
    if (nowBox) {
      const ui = t();
      const match = getLiveTimelineMatch(parts);
      let kicker = ui.nowKickerBefore;
      let text = state.lang === 'vi'
        ? '7:30 sáng: Tập trung Lễ Gia Tiên · 17:45 Đón khách GEM'
        : '7:30 AM: Tea Ceremony Gather · 5:45 PM GEM Doors Open';
      let jumpId = 'tl-tea-gather';

      if (match && match.kind === 'live') {
        kicker = `${ui.nowKickerLive} · ${match.item.time}`;
        text = loc(match.item.title);
        jumpId = match.item.id;
      } else if (match && match.kind === 'next') {
        kicker = `${ui.nowKickerNext} · ${match.item.time}`;
        text = loc(match.item.title);
        jumpId = match.item.id;
      } else if (match && match.kind === 'after') {
        kicker = ui.nowKickerAfter;
        text = state.lang === 'vi'
          ? 'Quyết toán tại GEM: 188.919.170 ₫ + phát sinh'
          : 'Settle at GEM: 188,919,170 ₫ + incidentals';
        jumpId = null;
      }

      nowBox.replaceChildren(
        el('div', { className: 'gd-now-meta' }, [
          el('span', { className: 'gd-now-kicker', text: kicker }),
          el('span', { className: 'gd-now-text', text })
        ]),
        el('button', {
          type: 'button',
          className: 'gd-mini-btn',
          text: jumpId ? (state.lang === 'vi' ? 'Xem →' : 'Jump →') : (state.lang === 'vi' ? 'Hóa đơn →' : 'Bill →'),
          onclick: () => {
            clearSearch();
            if (!jumpId) {
              setTab('budget');
              return;
            }
            state.phase = 'all';
            setTab('timeline');
            requestAnimationFrame(() => {
              const target = document.getElementById(jumpId);
              if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
          }
        })
      );
    }

    // 2.5-Hour Drink Package Timer Box
    const drinkBox = document.getElementById('gd-drink-box');
    if (drinkBox) {
      const ui = t();
      const DURATION_MS = 150 * 60 * 1000;
      if (!state.drinkStartMs) {
        drinkBox.classList.remove('is-warning');
        drinkBox.replaceChildren(
          el('div', { className: 'gd-now-meta' }, [
            el('span', { className: 'gd-drink-label', text: '🍺 ' + ui.drinkIdle }),
            el('span', { className: 'gd-drink-time', text: '02:30:00' })
          ]),
          el('button', {
            type: 'button',
            className: 'gd-mini-btn',
            text: ui.drinkStart,
            onclick: () => {
              state.drinkStartMs = Date.now();
              persist();
              renderClockAndBars();
            }
          })
        );
      } else {
        const remMs = state.drinkStartMs + DURATION_MS - Date.now();
        const isWarn = remMs <= 15 * 60 * 1000;
        drinkBox.classList.toggle('is-warning', isWarn);
        let timeStr = '00:00:00';
        if (remMs > 0) {
          const totalSec = Math.floor(remMs / 1000);
          const h = Math.floor(totalSec / 3600);
          const m = Math.floor((totalSec % 3600) / 60);
          const s = totalSec % 60;
          timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
        drinkBox.replaceChildren(
          el('div', { className: 'gd-now-meta' }, [
            el('span', { className: 'gd-drink-label', text: remMs > 0 ? '🍺 ' + ui.drinkRunning : '⚠️ ' + ui.drinkExpired }),
            el('span', { className: 'gd-drink-time', text: timeStr })
          ]),
          el('button', {
            type: 'button',
            className: 'gd-mini-btn gd-mini-btn--ghost',
            text: ui.drinkReset,
            onclick: () => {
              state.drinkStartMs = null;
              persist();
              renderClockAndBars();
            }
          })
        );
      }
    }
  }

  function setTab(tabId) {
    state.tab = tabId;
    renderNav();
    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function clearSearch() {
    state.search = '';
    const input = document.getElementById('gd-search');
    const clearBtn = document.getElementById('gd-search-clear');
    if (input) input.value = '';
    if (clearBtn) clearBtn.hidden = true;
    document.getElementById('gd-search-results').hidden = true;
    document.getElementById('gd-tab-content').hidden = false;
  }

  function renderNav() {
    const ui = t();
    document.getElementById('gd-eyebrow').textContent = ui.eyebrow;
    document.getElementById('gd-title').textContent = ui.title;
    document.getElementById('gd-search').setAttribute('placeholder', ui.searchPlaceholder);

    document.querySelectorAll('.gd-lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const desk = document.getElementById('gd-tabs-desktop');
    desk.replaceChildren(
      ...ui.tabs.map((tab) =>
        el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(tab.id === state.tab),
          className: 'gd-tab-btn' + (tab.id === state.tab ? ' is-active' : ''),
          onclick: () => {
            clearSearch();
            setTab(tab.id);
          }
        }, [el('span', { 'aria-hidden': 'true', text: tab.icon }), tab.label])
      )
    );

    const mob = document.getElementById('gd-tabs-mobile');
    mob.replaceChildren(
      ...ui.tabs.map((tab) =>
        el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(tab.id === state.tab),
          className: 'gd-mob-tab' + (tab.id === state.tab ? ' is-active' : ''),
          onclick: () => {
            clearSearch();
            setTab(tab.id);
          }
        }, [
          el('span', { className: 'gd-mob-tab-ico', 'aria-hidden': 'true', text: tab.icon }),
          el('span', { text: tab.short })
        ])
      )
    );
  }

  // ================= TAB 1: TIMELINE =================
  function renderTimelineTab(root) {
    const ui = t();
    const parts = getSaigonParts();
    const liveMatch = getLiveTimelineMatch(parts);
    const liveId = liveMatch && liveMatch.kind === 'live' ? liveMatch.item.id : null;

    // Quick KPI Strip
    const kpiStrip = el('div', { className: 'gd-kpi-strip' }, [
      el('div', { className: 'gd-kpi' }, [
        el('span', { className: 'gd-kpi-label', text: state.lang === 'vi' ? 'Khách đảm bảo' : 'Guaranteed Guests' }),
        el('span', { className: 'gd-kpi-val', text: '315 + 15' }),
        el('span', { className: 'gd-kpi-sub', text: state.lang === 'vi' ? '33 bàn · 305 mặn, 3 dị ứng, 2 chay, 5 bé' : '33 tables · 305 std, 3 allergy, 2 veg, 5 kids' })
      ]),
      el('div', { className: 'gd-kpi' }, [
        el('span', { className: 'gd-kpi-label', text: state.lang === 'vi' ? 'Còn thanh toán GEM' : 'GEM Final Balance' }),
        el('span', { className: 'gd-kpi-val', text: '188.9M ₫' }),
        el('span', { className: 'gd-kpi-sub', text: state.lang === 'vi' ? '188.919.170 ₫ + phát sinh' : '188,919,170 ₫ + incidentals' })
      ]),
      el('div', { className: 'gd-kpi' }, [
        el('span', { className: 'gd-kpi-label', text: state.lang === 'vi' ? 'Giờ chốt sảnh' : 'Hard Out Time' }),
        el('span', { className: 'gd-kpi-val', text: '22:00' }),
        el('span', { className: 'gd-kpi-sub', text: state.lang === 'vi' ? 'Overtime: 48tr++/giờ!' : 'Overtime: 48M++/hr!' })
      ]),
      el('div', { className: 'gd-kpi' }, [
        el('span', { className: 'gd-kpi-label', text: state.lang === 'vi' ? 'Bàn cần chốt dị ứng' : 'Allergy Tables TBD' }),
        el('span', { className: 'gd-kpi-val', text: 'D3 / E6' }),
        el('span', { className: 'gd-kpi-sub', text: 'Penny (shellfish) · Jamie (gluten/soy)' })
      ])
    ]);

    // Phase filter pills
    const pills = el('div', { className: 'gd-pills' },
      ui.phases.map((p) =>
        el('button', {
          type: 'button',
          className: 'gd-pill' + (state.phase === p.id ? ' is-active' : ''),
          text: p.label,
          onclick: () => {
            state.phase = p.id;
            renderActiveTab();
          }
        })
      )
    );

    const list = el('div', { className: 'gd-timeline-list' });
    const filtered = state.phase === 'all'
      ? DATA.timeline
      : DATA.timeline.filter((item) => item.phase === state.phase);

    let lastPhase = null;
    const phaseTitles = {
      morning: { en: 'Morning · Tea Ceremony (7:30 AM – 1:30 PM)', vi: 'Buổi Sáng · Lễ Gia Tiên (7:30 – 13:30)' },
      prep: { en: 'Preparation · GEM Center Setup & Vows (02:00 – 5:45 PM)', vi: 'Chuẩn Bị · Setup GEM Center & Private Vows (02:00 – 17:45)' },
      ceremony: { en: 'Evening Ceremony · Doors Open & Ritual (5:45 – 7:30 PM)', vi: 'Đón Khách & Làm Lễ (17:45 – 19:30)' },
      reception: { en: 'Dinner Banquet, Saxo, Speeches & Swing Dance (7:30 – 10:00 PM)', vi: 'Tiệc Tối, Saxophone, Chia Sẻ & Khiêu Vũ (19:30 – 22:00)' }
    };

    filtered.forEach((item) => {
      if (state.phase === 'all' && item.phase !== lastPhase) {
        lastPhase = item.phase;
        list.appendChild(el('div', { className: 'gd-phase-banner', text: loc(phaseTitles[item.phase]) }));
      }
      const isDone = Boolean(state.doneTimeline[item.id]);
      const isNow = item.id === liveId;
      let cls = 'gd-tl-card';
      if (isDone) cls += ' is-done';
      if (isNow) cls += ' is-now';
      else if (item.critical) cls += ' is-critical';

      const bodyChildren = [
        el('h3', { className: 'gd-tl-title', text: loc(item.title) }),
        el('ul', { className: 'gd-bullets' }, (item.bullets[state.lang] || item.bullets.en).map((b) => el('li', { text: b })))
      ];

      if (item.music) {
        const cueChildren = [el('span', { text: '🎵 ' + item.music.label })];
        if (item.music.url) {
          cueChildren.push(
            el('a', {
              href: item.music.url,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'gd-btn gd-btn--spotify gd-btn--sm',
              text: ui.openSpotify
            })
          );
        }
        bodyChildren.push(el('div', { className: 'gd-cue-box' }, cueChildren));
      }

      if (item.owners && item.owners.length) {
        bodyChildren.push(
          el('div', { className: 'gd-owners' }, item.owners.map((o) => el('span', { className: 'gd-badge gd-badge--sage', text: o })))
        );
      }

      const card = el('article', { id: item.id, className: cls }, [
        el('div', { className: 'gd-tl-left' }, [
          el('span', { className: 'gd-tl-time', text: item.time }),
          el('button', {
            type: 'button',
            className: 'gd-check-btn',
            text: isDone ? '✓ ' + ui.doneLabel : '○ ' + ui.markDoneLabel,
            onclick: () => {
              state.doneTimeline[item.id] = !state.doneTimeline[item.id];
              persist();
              renderActiveTab();
            }
          })
        ]),
        el('div', null, bodyChildren)
      ]);
      list.appendChild(card);
    });

    root.replaceChildren(kpiStrip, pills, list);
  }

  // ================= TAB 2: MUSIC & CUES =================
  function renderMusicTab(root) {
    const ui = t();
    const head = el('div', { className: 'gd-section-head' }, [
      el('div', null, [
        el('h2', { className: 'gd-section-title', text: state.lang === 'vi' ? 'Âm Nhạc & Cue Biểu Diễn' : 'Music & Performance Cues' }),
        el('p', { className: 'gd-section-sub', text: state.lang === 'vi' ? 'Toàn bộ link Spotify, mốc nhạc nghi lễ và setlist saxophone của Khôi.' : 'Every Spotify link, ceremony audio cue, and Khôi’s 4-song saxophone setlist.' })
      ])
    ]);

    const grid = el('div', { className: 'gd-grid-2' },
      DATA.musicCues.map((m) => {
        const cardCls = m.alert ? 'gd-card gd-card--warn' : 'gd-card';
        const children = [
          el('div', { className: 'gd-card-head' }, [
            el('div', null, [
              el('span', { className: 'gd-card-kicker', text: m.time + ' · ' + loc(m.moment) }),
              el('h3', { className: 'gd-card-title', text: m.track })
            ]),
            m.alert ? el('span', { className: 'gd-badge gd-badge--warn', text: state.lang === 'vi' ? 'Chú ý cue' : 'Key Cue' }) : null
          ]),
          el('p', { className: 'gd-note-small', text: loc(m.note) })
        ];
        if (m.url) {
          children.push(
            el('div', { className: 'gd-btn-row' }, [
              el('a', {
                href: m.url,
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'gd-btn gd-btn--spotify gd-btn--sm',
                text: ui.openSpotify
              }),
              el('button', {
                type: 'button',
                className: 'gd-btn gd-btn--sm',
                text: state.lang === 'vi' ? 'Sao chép link' : 'Copy Link',
                onclick: () => copyText(m.url)
              })
            ])
          );
        }
        return el('article', { className: cardCls }, children);
      })
    );

    root.replaceChildren(head, grid);
  }

  // ================= TAB 3: INTERACTIVE FLOOR PLAN =================
  function renderFloorTab(root) {
    const head = el('div', { className: 'gd-section-head' }, [
      el('div', null, [
        el('h2', { className: 'gd-section-title', text: state.lang === 'vi' ? 'Sơ Đồ Sảnh Castor 4 (33 Bàn)' : 'Castor 4 Floor Plan (33 Tables)' }),
        el('p', { className: 'gd-section-sub', text: state.lang === 'vi' ? 'Tầng 5 GEM Center (~27 × 28m) · Nhấn vào từng bàn để xem chi tiết thực đơn đặc biệt.' : 'Floor 5 GEM Center (~27 × 28m) · Tap any table to inspect dietary & location notes.' })
      ])
    ]);

    const filters = [
      { id: 'all', label: state.lang === 'vi' ? 'Tất cả 33 bàn' : 'All 33 Tables' },
      { id: 'special', label: state.lang === 'vi' ? 'Bàn dị ứng / Chay / Halal (4)' : 'Dietary / Allergy Tables (4)' },
      { id: 'vip', label: state.lang === 'vi' ? 'Bàn tròn VIP (C2, D2, E1)' : 'Round VIP Tables (C2, D2, E1)' }
    ];

    const pills = el('div', { className: 'gd-pills' },
      filters.map((f) =>
        el('button', {
          type: 'button',
          className: 'gd-pill' + (state.floorFilter === f.id ? ' is-active' : ''),
          text: f.label,
          onclick: () => {
            state.floorFilter = f.id;
            renderActiveTab();
          }
        })
      )
    );

    // Build interactive Castor 4 SVG
    const svg = svgEl('svg', {
      viewBox: '0 0 640 535',
      class: 'gd-floor-svg',
      role: 'img',
      'aria-label': 'GEM Center Castor 4 Floor Plan'
    });

    // Main hall outline
    svg.appendChild(svgEl('rect', { x: 14, y: 12, width: 612, height: 424, rx: 8, fill: '#fcfbf8', stroke: '#0a3d1f', 'stroke-width': 2 }));
    // Bars
    svg.appendChild(svgEl('rect', { x: 18, y: 16, width: 52, height: 34, rx: 4, fill: '#f59e0b', stroke: '#78350f', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl('text', { x: 44, y: 37, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#1f2937', text: 'BAR' }));
    svg.appendChild(svgEl('rect', { x: 570, y: 16, width: 52, height: 34, rx: 4, fill: '#f59e0b', stroke: '#78350f', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl('text', { x: 596, y: 37, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#1f2937', text: 'BAR' }));

    // Stage + Dance Floor + Runway
    svg.appendChild(svgEl('rect', { x: 230, y: 20, width: 180, height: 64, rx: 4, fill: '#e6efe9', stroke: '#0a3d1f', 'stroke-width': 1.6 }));
    svg.appendChild(svgEl('text', { x: 320, y: 48, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0a3d1f', text: 'STAGE (7.2 × 3.6m)' }));
    svg.appendChild(svgEl('text', { x: 320, y: 65, 'text-anchor': 'middle', 'font-size': 10, fill: '#4b6153', text: 'H: 0.6m · White Hiflex' }));

    svg.appendChild(svgEl('rect', { x: 262, y: 84, width: 116, height: 62, fill: '#f7eed6', stroke: '#0a3d1f', 'stroke-width': 1.4 }));
    svg.appendChild(svgEl('text', { x: 320, y: 112, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: '#6a4c11', text: 'DANCE FLOOR' }));
    svg.appendChild(svgEl('text', { x: 320, y: 127, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#6a4c11', text: '4.8 × 3.6m' }));

    svg.appendChild(svgEl('rect', { x: 294, y: 146, width: 52, height: 158, fill: '#f3f6f4', stroke: '#0a3d1f', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }));
    svg.appendChild(svgEl('text', { x: 320, y: 228, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: '#4b6153', transform: 'rotate(-90 320 228)', text: 'RUNWAY 2.4 × 7.2m' }));

    // AV Booth
    svg.appendChild(svgEl('rect', { x: 454, y: 416, width: 72, height: 18, rx: 3, fill: '#15803d' }));
    svg.appendChild(svgEl('text', { x: 490, y: 429, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#ffffff', text: 'AV BOOTH' }));

    // Foyer below hall
    svg.appendChild(svgEl('rect', { x: 14, y: 444, width: 612, height: 82, rx: 8, fill: '#f4f0e8', stroke: '#9ca3af', 'stroke-width': 1.4 }));
    svg.appendChild(svgEl('rect', { x: 22, y: 452, width: 32, height: 66, rx: 4, fill: '#fee2e2', stroke: '#b42318', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl('text', { x: 38, y: 488, 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': 700, fill: '#991b1b', transform: 'rotate(-90 38 488)', text: 'BACKDROP' }));
    svg.appendChild(svgEl('rect', { x: 84, y: 492, width: 120, height: 24, rx: 4, fill: '#ffffff', stroke: '#0a3d1f', 'stroke-width': 1 }));
    svg.appendChild(svgEl('text', { x: 144, y: 508, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#0a3d1f', text: 'RECEPTION' }));
    svg.appendChild(svgEl('rect', { x: 170, y: 452, width: 100, height: 26, rx: 4, fill: '#ffffff', stroke: '#0a3d1f', 'stroke-width': 1 }));
    svg.appendChild(svgEl('text', { x: 220, y: 469, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#0a3d1f', text: 'PHOTOBOOTH' }));
    svg.appendChild(svgEl('rect', { x: 320, y: 452, width: 104, height: 26, rx: 4, fill: '#ffffff', stroke: '#0a3d1f', 'stroke-width': 1 }));
    svg.appendChild(svgEl('text', { x: 372, y: 469, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#0a3d1f', text: 'BÀN LỄ TÂN' }));
    svg.appendChild(svgEl('rect', { x: 472, y: 452, width: 66, height: 66, rx: 4, fill: '#e5e7eb', stroke: '#6b7280', 'stroke-width': 1 }));
    svg.appendChild(svgEl('text', { x: 505, y: 489, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#374151', text: 'ELEVATOR' }));
    svg.appendChild(svgEl('rect', { x: 548, y: 452, width: 68, height: 66, rx: 4, fill: '#e5e7eb', stroke: '#6b7280', 'stroke-width': 1 }));
    svg.appendChild(svgEl('text', { x: 582, y: 489, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#374151', text: 'WC' }));

    // Tables
    DATA.tables.forEach((tb) => {
      const isSelected = tb.id === state.selectedTable;
      let dimmed = false;
      if (state.floorFilter === 'special' && !tb.special) dimmed = true;
      if (state.floorFilter === 'vip' && !tb.vip) dimmed = true;

      let fill = '#ffffff';
      let stroke = '#4b6153';
      let textFill = '#0a3d1f';

      if (tb.special === 'confirmed') {
        fill = '#ecfdf3';
        stroke = '#166534';
      } else if (tb.special === 'tbd') {
        fill = '#fef3f2';
        stroke = '#b42318';
      } else if (tb.vip) {
        fill = '#f7eed6';
        stroke = '#b54708';
      }

      if (isSelected) {
        fill = '#0a3d1f';
        stroke = '#c9983a';
        textFill = '#ffffff';
      }

      const g = svgEl('g', {
        class: 'fp-table',
        opacity: dimmed ? '0.26' : '1',
        tabindex: '0',
        role: 'button',
        'aria-label': 'Table ' + tb.id,
        onclick: () => {
          state.selectedTable = tb.id;
          renderActiveTab();
        }
      });

      if (tb.shape === 'round') {
        g.appendChild(svgEl('circle', { cx: tb.x, cy: tb.y, r: 21, fill, stroke, 'stroke-width': isSelected ? 3 : 1.6 }));
      } else {
        g.appendChild(svgEl('rect', { x: tb.x - 24, y: tb.y - 16, width: 48, height: 32, rx: 6, fill, stroke, 'stroke-width': isSelected ? 3 : 1.5 }));
      }
      g.appendChild(svgEl('text', { x: tb.x, y: tb.y + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: textFill, text: tb.id }));

      // Tiny dietary indicator dot
      if (tb.special) {
        g.appendChild(svgEl('circle', {
          cx: tb.x + 19,
          cy: tb.y - 13,
          r: 5.5,
          fill: tb.special === 'tbd' ? '#dc2626' : '#16a34a',
          stroke: '#ffffff',
          'stroke-width': 1.2
        }));
      }

      svg.appendChild(g);
    });

    const legend = el('div', { className: 'gd-legend' }, [
      el('span', { className: 'gd-legend-item' }, [el('span', { className: 'gd-swatch gd-swatch--veg' }), state.lang === 'vi' ? 'Xác nhận chay/Halal (D4, F4)' : 'Confirmed Veg/Halal (D4, F4)']),
      el('span', { className: 'gd-legend-item' }, [el('span', { className: 'gd-swatch gd-swatch--tbd' }), state.lang === 'vi' ? 'Chờ chốt dị ứng (D3 / E6)' : 'Allergy TBD (D3 / E6)']),
      el('span', { className: 'gd-legend-item' }, [el('span', { className: 'gd-swatch gd-swatch--vip' }), state.lang === 'vi' ? 'Bàn tròn VIP (C2, D2, E1)' : 'Round VIP (C2, D2, E1)'])
    ]);

    const svgCard = el('div', { className: 'gd-svg-wrap' }, [svg, legend]);

    // Right inspector column
    const sel = DATA.tables.find((x) => x.id === state.selectedTable) || DATA.tables[0];
    const selChildren = [
      el('div', { className: 'gd-card-head' }, [
        el('div', null, [
          el('span', { className: 'gd-card-kicker', text: (state.lang === 'vi' ? 'ĐANG CHỌN · DÃY ' : 'SELECTED · LINE ') + sel.col }),
          el('h3', { className: 'gd-card-title', text: (state.lang === 'vi' ? 'Bàn ' : 'Table ') + sel.id + (sel.vip ? ' · Round VIP' : '') })
        ]),
        sel.special === 'tbd'
          ? el('span', { className: 'gd-badge gd-badge--alert', text: state.lang === 'vi' ? 'Chờ chốt dị ứng' : 'Allergy TBD' })
          : sel.special === 'confirmed'
            ? el('span', { className: 'gd-badge gd-badge--veg', text: state.lang === 'vi' ? 'Có suất đặc biệt' : 'Special Meal' })
            : el('span', { className: 'gd-badge gd-badge--sage', text: state.lang === 'vi' ? 'Thực đơn tiêu chuẩn' : 'Standard Menu' })
      ])
    ];

    if (sel.notes) {
      selChildren.push(el('ul', { className: 'gd-bullets' }, (sel.notes[state.lang] || sel.notes.en).map((n) => el('li', { text: n }))));
    } else {
      selChildren.push(el('p', {
        className: 'gd-note-small',
        text: state.lang === 'vi'
          ? 'Phục vụ Set Menu 01 tiêu chuẩn (theo khẩu phần). Bàn có hoa Pure Grac tông trắng lá xanh và bảng tên từ Orange Blossom.'
          : 'Standard Set Menu 01 (portion-served). Pure Grac white/green floral centerpiece & Orange Blossom table nameplate.'
      }));
    }

    const inspector = el('div', { className: 'gd-card' }, selChildren);

    // Special Meals Quick Reference Card
    const dietaryCard = el('div', { className: 'gd-card gd-card--warn gd-mt-12' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'TỔNG HỢP 5 SUẤT ĐẶC BIỆT + 5 TRẺ EM' : 'ALL 5 SPECIAL MEALS + 5 KIDS' }),
      el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Vị Trí Thực Đơn Đặc Biệt' : 'Dietary & Allergy Quick Map' }),
      el('ul', { className: 'gd-bullets gd-mt-8' }, state.lang === 'vi' ? [
        el('li', { text: 'Bàn D4: 1 × Không Heo / Halal (Set Menu 02) + 1 × Chay (Menu Chay)' }),
        el('li', { text: 'Bàn F4: 1 × Chay (Menu Chay)' }),
        el('li', { text: '⚠️ D3 hoặc E6 (chốt với GEM): Penny — Dị ứng hải sản có vỏ (Set Menu 03)' }),
        el('li', { text: '⚠️ D3 hoặc E6 (chốt với GEM): Jamie — Dị ứng gluten + đậu nành + óc chó (Set Menu 04)' }),
        el('li', { text: 'Suất trẻ em: 5 × Menu Kid (cánh gà/khoai tây + mì Ý bò bằm) · GEM chuẩn bị ghế em bé' })
      ] : [
        el('li', { text: 'Table D4: 1 × No Pork / Halal (Menu 02) + 1 × Vegetarian (Menu Chay)' }),
        el('li', { text: 'Table F4: 1 × Vegetarian (Menu Chay)' }),
        el('li', { text: '⚠️ D3 or E6 (confirm with GEM): Penny — Shellfish allergy (Menu 03)' }),
        el('li', { text: '⚠️ D3 or E6 (confirm with GEM): Jamie — Gluten + Soy + Walnut allergy (Menu 04)' }),
        el('li', { text: 'Kids Meals: 5 × Menu Kid (wings/fries + bolognese) · high chairs ready by GEM' })
      ]),
      el('div', { className: 'gd-table-chips' },
        ['D4', 'F4', 'D3', 'E6', 'C2', 'D2', 'E1'].map((id) =>
          el('button', {
            type: 'button',
            className: 'gd-tchip' + (id === state.selectedTable ? ' is-selected' : ' gd-tchip--special'),
            text: id,
            onclick: () => {
              state.selectedTable = id;
              renderActiveTab();
            }
          })
        )
      )
    ]);

    const layout = el('div', { className: 'gd-floor-layout' }, [svgCard, el('div', null, [inspector, dietaryCard])]);
    root.replaceChildren(head, pills, layout);
  }

  // ================= TAB 4: MENUS & DRINKS =================
  function renderMenusTab(root) {
    const head = el('div', { className: 'gd-section-head' }, [
      el('div', null, [
        el('h2', { className: 'gd-section-title', text: state.lang === 'vi' ? 'Thực Đơn & Gói Thức Uống' : 'Menus & Beverage Rules' }),
        el('p', { className: 'gd-section-sub', text: state.lang === 'vi' ? 'Phục vụ theo khẩu phần (portion) · 315 khách đảm bảo + 15 dự phòng · 33 bàn.' : 'Portion-served banquet · 315 guaranteed guests + 15 standby · 33 tables.' })
      ])
    ]);

    // Drinks & Overtime critical card
    const drinkAlert = el('div', { className: 'gd-card gd-card--alert gd-mb-14' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'LƯU Ý QUAN TRỌNG VỀ NƯỚC & GIỜ GIẤC' : 'CRITICAL DRINKS & OVERTIME RULES' }),
      el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Gói Nước 2,5 Giờ · Phí Mang Rượu · Overtime 22:00' : '2.5h Drinks Package · Corkage · 22:00 Overtime' }),
      el('ul', { className: 'gd-bullets gd-mt-8' }, state.lang === 'vi' ? [
        'Gói nước 2,5h (310 người lớn: nước ngọt, nước suối, bia Heineken chai 330ml; 5 bé: nước ngọt, nước suối) CHỈ bắt đầu khi đại diện gia đình yêu cầu.',
        'Sau 2,5 giờ tính theo tiêu thụ: Bia Heineken 75.000++/chai · Pepsi 50.000++/lon · Lavie 35.000++/chai.',
        'Phí phục vụ rượu mang vào: Rượu vang 550.000++/chai · Rượu mạnh 825.000++/chai.',
        'Phí overtime sau 22:00: 48.000.000++/giờ!',
        'Bàn tăng vượt 15 khách dự phòng: tính giá thực đơn hiện tại + 10% phụ phí.'
      ] : [
        '2.5h Drink Package (310 adults: soft drinks, water, Heineken 330ml; 5 kids: soft drinks, water) starts ONLY when family representative requests.',
        'After 2.5 hours (à la carte): Heineken 75,000++/btl · Pepsi 50,000++/can · Lavie 35,000++/btl.',
        'Outside alcohol corkage: Wine 550,000++/btl · Spirits 825,000++/btl.',
        'Overtime after 22:00: 48,000,000++/hour!',
        'Extra guests beyond 15 standby: current menu price + 10% surcharge.'
      ])
    ]);

    const grid = el('div', { className: 'gd-grid-2' },
      DATA.menus.map((m) => {
        const items = [
          el('div', { className: 'gd-card-head' }, [
            el('div', null, [
              el('span', { className: 'gd-card-kicker', text: m.price }),
              el('h3', { className: 'gd-card-title', text: loc(m.title) })
            ]),
            el('span', { className: 'gd-badge gd-badge--' + m.badgeTone, text: loc(m.badge) })
          ])
        ];
        if (m.restriction) {
          items.push(el('p', { className: 'gd-note-small gd-text-alert', text: '⚠️ ' + loc(m.restriction) }));
        }
        items.push(el('ul', { className: 'gd-course-list' }, m.courses.map((c) => el('li', { text: c }))));
        return el('article', { className: 'gd-card' }, items);
      })
    );

    root.replaceChildren(head, drinkAlert, grid);
  }

  // ================= TAB 5: BUDGET & CHECKOUT CALCULATOR =================
  function renderBudgetTab(root) {
    const b = DATA.bill;

    const hero = el('div', { className: 'gd-card gd-card--forest gd-money-hero' }, [
      el('div', null, [
        el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'CÒN LẠI THANH TOÁN TẠI GEM SAU TIỆC (+ PHÁT SINH)' : 'REMAINING BALANCE DUE AT GEM AFTER EVENT (+ INCIDENTALS)' }),
        el('div', { className: 'gd-money-big', text: formatVnd(b.remainingBase) })
      ]),
      el('div', { className: 'gd-hero-meta' }, [
        el('div', { text: (state.lang === 'vi' ? 'Tổng hợp đồng tối thiểu: ' : 'Contract Minimum: ') + formatVnd(b.contractTotal) }),
        el('div', { text: (state.lang === 'vi' ? 'Đã cọc lần 1 + lần 2: ' : 'Deposits Paid (1 + 2): ') + formatVnd(b.deposit1 + b.deposit2) + ' (127M + 315M)' }),
        el('div', { text: 'Contract #PE/261225/001 · ' + (state.lang === 'vi' ? 'Đứng tên: Ông Đỗ Văn Thịnh' : 'Signatory: Ông Đỗ Văn Thịnh') })
      ])
    ]);

    // Itemized Breakdown Table
    const tbody = el('tbody');
    const addRow = (c1, c2, c3, c4, cls) => {
      tbody.appendChild(el('tr', { className: cls || null }, [
        el('td', { text: c1 }),
        el('td', { className: 'num', text: c2 }),
        el('td', { className: 'num', text: c3 }),
        el('td', { className: 'num', text: c4 })
      ]));
    };

    b.sectionA.forEach((r) => addRow(r.item, String(r.qty), r.rate.toLocaleString('en-US'), r.total.toLocaleString('en-US')));
    addRow(state.lang === 'vi' ? 'Tạm tính (A) + 5% phí PV + 8% VAT' : 'Subtotal (A) + 5% Svc + 8% VAT', '', '', b.totalA.toLocaleString('en-US'), 'is-sub');
    b.sectionB.forEach((r) => addRow(r.item, String(r.qty), r.rate.toLocaleString('en-US'), r.total.toLocaleString('en-US')));
    addRow(state.lang === 'vi' ? 'Tạm tính (B) + 5% phí PV + 10% VAT' : 'Subtotal (B) + 5% Svc + 10% VAT', '', '', b.totalB.toLocaleString('en-US'), 'is-sub');
    addRow(state.lang === 'vi' ? 'TỔNG GIÁ TRỊ HỢP ĐỒNG (A + B)' : 'TOTAL CONTRACT MINIMUM (A + B)', '', '', b.contractTotal.toLocaleString('en-US'), 'is-total');
    addRow(state.lang === 'vi' ? 'Cọc 1 (Đã thanh toán)' : 'Deposit 1 (Paid)', '', '', '−' + b.deposit1.toLocaleString('en-US'));
    addRow(state.lang === 'vi' ? 'Cọc 2 (Đã thanh toán)' : 'Deposit 2 (Paid)', '', '', '−' + b.deposit2.toLocaleString('en-US'));
    addRow(state.lang === 'vi' ? 'CÒN LẠI CẦN THANH TOÁN TẠI GEM' : 'REMAINING BALANCE DUE AT GEM', '', '', b.remainingBase.toLocaleString('en-US'), 'is-total');

    const billCard = el('div', { className: 'gd-card gd-mb-14' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'CHI TIẾT QUYẾT TOÁN' : 'ITEMIZED BREAKDOWN' }),
      el('h3', { className: 'gd-card-title gd-mb-8', text: state.lang === 'vi' ? 'Bảng Chi Phí GEM Center (VNĐ)' : 'GEM Center Contract Sheet (VND)' }),
      el('div', { className: 'gd-table-wrap' }, [
        el('table', { className: 'gd-bill-table' }, [
          el('thead', null, [
            el('tr', null, [
              el('th', { text: state.lang === 'vi' ? 'Dịch vụ' : 'Service' }),
              el('th', { className: 'num', text: state.lang === 'vi' ? 'SL' : 'Qty' }),
              el('th', { className: 'num', text: state.lang === 'vi' ? 'Đơn giá' : 'Rate' }),
              el('th', { className: 'num', text: state.lang === 'vi' ? 'Thành tiền' : 'Total (VND)' })
            ])
          ]),
          tbody
        ])
      ])
    ]);

    // Live Incidentals Checkout Calculator
    let incNet = 0;
    const calcRows = DATA.incidentals.map((inc) => {
      const count = state.incCounts[inc.id] || 0;
      const withTax = Math.round(count * inc.base * 1.05 * (1 + inc.vat));
      incNet += withTax;
      return el('div', { className: 'gd-calc-row' }, [
        el('span', { text: loc(inc.label) }),
        el('div', { className: 'gd-stepper' }, [
          el('button', {
            type: 'button',
            className: 'gd-step-btn',
            'aria-label': 'Decrease ' + loc(inc.label),
            text: '−',
            onclick: () => {
              state.incCounts[inc.id] = Math.max(0, (state.incCounts[inc.id] || 0) - 1);
              persist();
              renderActiveTab();
            }
          }),
          el('span', { className: 'gd-step-val', text: String(count) }),
          el('button', {
            type: 'button',
            className: 'gd-step-btn',
            'aria-label': 'Increase ' + loc(inc.label),
            text: '+',
            onclick: () => {
              state.incCounts[inc.id] = (state.incCounts[inc.id] || 0) + 1;
              persist();
              renderActiveTab();
            }
          })
        ]),
        el('span', { className: 'gd-calc-amt', text: formatVnd(withTax) })
      ]);
    });

    const calcCard = el('div', { className: 'gd-card' }, [
      el('div', { className: 'gd-card-head' }, [
        el('div', null, [
          el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'TÍNH NHANH PHÁT SINH LÚC 22:00' : 'LIVE 10 PM CHECKOUT ESTIMATOR' }),
          el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Cộng Phát Sinh (Đã Gồm 5% PV + VAT)' : 'Add Incidentals (Includes 5% Svc + VAT)' })
        ]),
        incNet > 0
          ? el('button', {
              type: 'button',
              className: 'gd-btn gd-btn--sm',
              text: state.lang === 'vi' ? 'Xóa hết' : 'Reset',
              onclick: () => {
                state.incCounts = {};
                persist();
                renderActiveTab();
              }
            })
          : null
      ]),
      ...calcRows,
      el('div', { className: 'gd-calc-total' }, [
        el('span', { text: state.lang === 'vi' ? 'Ước tính tổng thanh toán tại GEM:' : 'Estimated Total Due at GEM:' }),
        el('strong', { className: 'gd-calc-grand', text: formatVnd(b.remainingBase + incNet) })
      ])
    ]);

    root.replaceChildren(hero, billCard, calcCard);
  }

  // ================= TAB 6: CONTACTS & OPS =================
  function renderOpsTab(root) {
    // 1. Key Contacts
    const contactsCard = el('div', { className: 'gd-card' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'LIÊN HỆ KHẨN CẤP NGÀY CƯỚI' : 'KEY GAME-DAY CONTACTS' }),
      el('h3', { className: 'gd-card-title gd-mb-6', text: state.lang === 'vi' ? 'Gọi Nhanh 1 Chạm' : '1-Tap Call Directory' }),
      ...DATA.contacts.map((c) =>
        el('div', { className: 'gd-contact-row' }, [
          el('div', null, [
            el('div', { className: 'gd-contact-role', text: loc(c.role) }),
            el('div', { className: 'gd-contact-name', text: c.name + (c.phone ? ' · ' + c.phone : '') }),
            el('div', { className: 'gd-contact-note', text: loc(c.note) })
          ]),
          c.tel
            ? el('div', { className: 'gd-btn-row gd-mt-0' }, [
                el('a', { href: 'tel:' + c.tel, className: 'gd-btn gd-btn--primary gd-btn--sm', text: '📞 ' + (state.lang === 'vi' ? 'Gọi' : 'Call') }),
                el('button', { type: 'button', className: 'gd-btn gd-btn--sm', text: state.lang === 'vi' ? 'Chép số' : 'Copy', onclick: () => copyText(c.phone) })
              ])
            : null
        ])
      ),
      el('div', { className: 'gd-parents-box' }, [
        el('div', null, [el('strong', { text: state.lang === 'vi' ? 'Nhà Trai: ' : 'Groom’s Parents: ' }), DATA.parents.groom]),
        el('div', { className: 'gd-mt-4' }, [el('strong', { text: state.lang === 'vi' ? 'Nhà Gái: ' : 'Bride’s Parents: ' }), DATA.parents.bride])
      ])
    ]);

    // 2. Game-Day Action Checklist
    const checklistCard = el('div', { className: 'gd-card' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'VIỆC CẦN CHỐT TRONG NGÀY' : 'GAME-DAY ACTION CHECKLIST' }),
      el('h3', { className: 'gd-card-title gd-mb-6', text: state.lang === 'vi' ? 'Đánh Dấu Đã Xong (Lưu Trên Máy)' : 'Critical Checks (Saved Locally)' }),
      ...DATA.actionChecklist.map((a) => {
        const checked = Boolean(state.doneActions[a.id]);
        return el('label', { className: 'gd-checklist-item' + (checked ? ' is-checked' : '') }, [
          el('input', {
            type: 'checkbox',
            checked,
            onchange: (e) => {
              state.doneActions[a.id] = e.target.checked;
              persist();
              renderActiveTab();
            }
          }),
          el('span', { text: loc(a) })
        ]);
      })
    ]);

    // 3. Venues + Quick Wedding App Links
    const venuesCard = el('div', { className: 'gd-card gd-mt-12' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'ĐỊA ĐIỂM & LINK NHANH' : 'VENUES & WEDDING APP SHORTCUTS' }),
      el('h3', { className: 'gd-card-title gd-mb-6', text: state.lang === 'vi' ? 'Bản Đồ & Công Cụ Tiệc Cưới' : 'Google Maps & Quick Launch' }),
      ...DATA.venues.map((v) =>
        el('div', { className: 'gd-contact-row' }, [
          el('div', null, [
            el('div', { className: 'gd-venue-name', text: loc(v.name) }),
            el('div', { className: 'gd-contact-note', text: v.address })
          ]),
          el('a', { href: v.url, target: '_blank', rel: 'noopener noreferrer', className: 'gd-btn gd-btn--sm', text: '📍 Maps ↗' })
        ])
      ),
      el('div', { className: 'gd-btn-row gd-mt-12' }, [
        el('a', { href: '../host.html', target: '_blank', rel: 'noopener noreferrer', className: 'gd-btn gd-btn--primary gd-btn--sm', text: '📺 Host Leaderboard' }),
        el('a', { href: '../game.html', target: '_blank', rel: 'noopener noreferrer', className: 'gd-btn gd-btn--sm', text: '🎮 Reception Game' }),
        el('a', { href: '../admin/', target: '_blank', rel: 'noopener noreferrer', className: 'gd-btn gd-btn--sm', text: '⚙️ Admin Hub' }),
        el('a', { href: '../index.html#schedule', target: '_blank', rel: 'noopener noreferrer', className: 'gd-btn gd-btn--sm', text: '🌐 Public Schedule' })
      ])
    ]);

    // 4. GEM vs Agency Responsibilities
    const respGrid = el('div', { className: 'gd-grid-3 gd-mt-12' }, [
      el('div', { className: 'gd-card' }, [
        el('span', { className: 'gd-card-kicker', text: 'GEM CENTER' }),
        el('h3', { className: 'gd-card-title gd-mb-6', text: state.lang === 'vi' ? 'GEM Phụ Trách' : 'GEM Provides' }),
        el('ul', { className: 'gd-bullets' }, DATA.responsibilities.gem[state.lang].map((x) => el('li', { text: x })))
      ]),
      el('div', { className: 'gd-card' }, [
        el('span', { className: 'gd-card-kicker', text: 'ORANGE BLOSSOM' }),
        el('h3', { className: 'gd-card-title gd-mb-6', text: state.lang === 'vi' ? 'Agency Phụ Trách' : 'Agency Provides' }),
        el('ul', { className: 'gd-bullets' }, DATA.responsibilities.agency[state.lang].map((x) => el('li', { text: x })))
      ]),
      el('div', { className: 'gd-card gd-card--warn' }, [
        el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'KHÔNG SỬ DỤNG' : 'EXPLICITLY NOT USED' }),
        el('h3', { className: 'gd-card-title gd-mb-6', text: state.lang === 'vi' ? 'Bỏ Qua Từ Gói GEM' : 'Skipped GEM Perks' }),
        el('ul', { className: 'gd-bullets' }, DATA.responsibilities.notUsed[state.lang].map((x) => el('li', { text: x })))
      ])
    ]);

    root.replaceChildren(el('div', { className: 'gd-grid-2' }, [contactsCard, checklistCard]), venuesCard, respGrid);
  }

  function renderActiveTab() {
    const root = document.getElementById('gd-tab-content');
    if (!root) return;
    if (state.tab === 'timeline') renderTimelineTab(root);
    else if (state.tab === 'music') renderMusicTab(root);
    else if (state.tab === 'floor') renderFloorTab(root);
    else if (state.tab === 'menus') renderMenusTab(root);
    else if (state.tab === 'budget') renderBudgetTab(root);
    else if (state.tab === 'ops') renderOpsTab(root);
  }

  // ================= UNIVERSAL INSTANT SEARCH =================
  function buildSearchIndex() {
    const hits = [];
    DATA.timeline.forEach((it) => {
      const hay = [it.time, it.title.en, it.title.vi, ...(it.bullets.en || []), ...(it.bullets.vi || []), it.music ? it.music.label : '', ...(it.owners || [])].join(' ');
      hits.push({ tab: 'timeline', jumpId: it.id, tag: '⚡ ' + it.time, title: loc(it.title), body: (it.bullets[state.lang] || it.bullets.en)[0], hay });
    });
    DATA.musicCues.forEach((m) => {
      const hay = [m.time, m.moment.en, m.moment.vi, m.track, m.note.en, m.note.vi, 'music spotify song'].join(' ');
      hits.push({ tab: 'music', tag: '🎵 ' + m.time, title: m.track, body: loc(m.moment) + ' — ' + loc(m.note), hay });
    });
    DATA.tables.forEach((tb) => {
      const notes = tb.notes ? [...tb.notes.en, ...tb.notes.vi] : [];
      const hay = ['table bàn ' + tb.id, tb.vip ? 'vip round tròn' : '', ...notes].join(' ');
      hits.push({
        tab: 'floor',
        tableId: tb.id,
        tag: '🗺️ Table ' + tb.id,
        title: (state.lang === 'vi' ? 'Bàn ' : 'Table ') + tb.id + (tb.vip ? ' (Round VIP)' : ''),
        body: tb.notes ? (tb.notes[state.lang] || tb.notes.en).join(' · ') : (state.lang === 'vi' ? 'Thực đơn tiêu chuẩn · Dãy ' : 'Standard menu · Line ') + tb.col,
        hay
      });
    });
    DATA.menus.forEach((m) => {
      const hay = [m.title.en, m.title.vi, m.badge.en, m.badge.vi, m.restriction ? m.restriction.en + ' ' + m.restriction.vi : '', ...m.courses, 'menu food allergy'].join(' ');
      hits.push({ tab: 'menus', tag: '🍽️ ' + loc(m.badge), title: loc(m.title), body: m.courses.slice(0, 3).join(' · '), hay });
    });
    // Financials & Drinks rules
    hits.push({
      tab: 'budget',
      tag: '💰 Final Bill',
      title: 'Remaining Balance at GEM: 188,919,170 VND',
      body: 'Contract 630,919,170 − Deposit 1 (127M) − Deposit 2 (315M). Overtime after 22:00: 48,000,000++/hr. Wine corkage 550k++, Spirits 825k++.',
      hay: '188 188919170 630 630919170 127 315 bill payment balance deposit money vnd overtime 48000000 48m corkage wine spirits heineken 75k pepsi 50k lavie 35k thanh toán cọc'
    });
    DATA.contacts.forEach((c) => {
      const hay = [c.name, c.phone || '', c.role.en, c.role.vi, c.note.en, c.note.vi, 'contact phone call'].join(' ');
      hits.push({ tab: 'ops', tag: '📞 ' + loc(c.role), title: c.name + (c.phone ? ' · ' + c.phone : ''), body: loc(c.note), hay });
    });
    DATA.venues.forEach((v) => {
      const hay = [v.name.en, v.name.vi, v.address, 'address map venue'].join(' ');
      hits.push({ tab: 'ops', tag: '📍 Venue', title: loc(v.name), body: v.address, hay });
    });
    DATA.actionChecklist.forEach((a) => {
      hits.push({ tab: 'ops', tag: '✅ Checklist', title: loc(a), body: 'Game-Day Action Item', hay: a.en + ' ' + a.vi });
    });
    return hits;
  }

  function renderSearch(query) {
    const q = query.trim().toLowerCase();
    const resBox = document.getElementById('gd-search-results');
    const tabBox = document.getElementById('gd-tab-content');
    const clearBtn = document.getElementById('gd-search-clear');

    clearBtn.hidden = !q;
    if (!q) {
      resBox.hidden = true;
      tabBox.hidden = false;
      return;
    }

    resBox.hidden = false;
    tabBox.hidden = true;

    const terms = q.split(/\s+/).filter(Boolean);
    const all = buildSearchIndex();
    const matches = all.filter((item) => {
      const hay = item.hay.toLowerCase();
      return terms.every((term) => hay.includes(term));
    });

    const ui = t();
    if (!matches.length) {
      resBox.replaceChildren(el('div', { className: 'gd-card' }, [el('p', { className: 'gd-note-small', text: ui.noHits })]));
      return;
    }

    resBox.replaceChildren(
      el('p', { className: 'gd-search-count', text: `${matches.length} ${ui.searchHits}` }),
      ...matches.slice(0, 24).map((hit) =>
        el('button', {
          type: 'button',
          className: 'gd-search-hit',
          onclick: () => {
            clearSearch();
            if (hit.tableId) {
              state.selectedTable = hit.tableId;
              state.floorFilter = 'all';
            }
            if (hit.jumpId) state.phase = 'all';
            setTab(hit.tab);
            if (hit.jumpId) {
              requestAnimationFrame(() => {
                const target = document.getElementById(hit.jumpId);
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
              });
            }
          }
        }, [
          el('div', { className: 'gd-search-hit-top' }, [
            el('span', { className: 'gd-badge gd-badge--sage', text: hit.tag }),
            el('span', { className: 'gd-search-hit-jump', text: ui.jumpToTab })
          ]),
          el('span', { className: 'gd-search-hit-title', text: hit.title }),
          el('span', { className: 'gd-search-hit-body', text: hit.body })
        ])
      )
    );
  }

  // Event bindings
  document.querySelectorAll('.gd-lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      persist();
      renderNav();
      renderClockAndBars();
      if (state.search) renderSearch(state.search);
      else renderActiveTab();
    });
  });

  const searchInput = document.getElementById('gd-search');
  searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderSearch(state.search);
  });

  document.getElementById('gd-search-clear').addEventListener('click', () => {
    clearSearch();
    searchInput.focus();
  });

  // Keyboard shortcut: "/" focuses fast search on desktop
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === 'Escape' && state.search) {
      clearSearch();
    }
  });

  // Register offline Service Worker for GEM Center dead-zone resilience
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  // Initial render + live 1s clock/timer tick
  renderNav();
  renderClockAndBars();
  renderActiveTab();
  setInterval(renderClockAndBars, 1000);
})();
