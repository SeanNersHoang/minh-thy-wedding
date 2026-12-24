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
    teaHouse: 'all',
    search: '',
    selectedTable: 'D4',
    floorFilter: 'all',
    doneTimeline: {},
    doneActions: {},
    incCounts: {},
    authLoading: false,
    authError: '',
    authEmailMasked: '',
    authMissingFile: false
  };

  // Sensitive auth tokens & private cost data live strictly in closure memory (NEVER persisted to browser storage).
  let authToken = null;
  let authTokenExp = 0;
  let gisTokenClient = null;
  let gisPending = null;
  let gisScriptLoaded = false;
  let privateCosts = null;

  const DRIVE_READ_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';

  // Load persisted non-sensitive UI state (checkmarks, language only — never financial inputs or auth tokens)
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved.lang === 'vi' || saved.lang === 'en') state.lang = saved.lang;
    if (saved.doneTimeline && typeof saved.doneTimeline === 'object') state.doneTimeline = saved.doneTimeline;
    if (saved.doneActions && typeof saved.doneActions === 'object') state.doneActions = saved.doneActions;
  } catch (_) {
    // Ignore storage access errors in private browsing
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        lang: state.lang,
        doneTimeline: state.doneTimeline,
        doneActions: state.doneActions
      }));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function maskEmail(email) {
    if (!email || typeof email !== 'string' || !email.includes('@')) return '';
    const [local, domain] = email.split('@');
    const visible = local.slice(0, Math.min(3, local.length));
    return `${visible}***@${domain}`;
  }

  async function sha256Hex(str) {
    const data = new TextEncoder().encode(String(str || '').trim().toLowerCase());
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // TODO(security): Google Identity Services (https://accounts.google.com/gsi/client) is a rotating first-party
  // Google auth script that does not publish static SRI hashes; it is origin-pinned via strict CSP script-src.
  function ensureGisLoaded() {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      if (!gisScriptLoaded) {
        gisScriptLoaded = true;
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.defer = true;
        s.onerror = () => {
          gisScriptLoaded = false;
          reject(new Error(state.lang === 'vi'
            ? 'Không tải được Google Sign-In. Kiểm tra kết nối mạng.'
            : 'Could not reach Google Sign-In. Check your internet connection.'));
        };
        document.head.appendChild(s);
      }
      const start = Date.now();
      const timer = setInterval(() => {
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          clearInterval(timer);
          resolve();
        } else if (Date.now() - start > 10000) {
          clearInterval(timer);
          reject(new Error(state.lang === 'vi'
            ? 'Hết thời gian kết nối Google Sign-In.'
            : 'Timed out loading Google Sign-In.'));
        }
      }, 80);
    });
  }

  function requestGoogleToken() {
    if (authToken && Date.now() < authTokenExp - 60000) {
      return Promise.resolve(authToken);
    }
    const cfg = DATA.authConfig || {};
    if (!cfg.googleClientId) {
      return Promise.reject(new Error('Google Sign-In is not configured.'));
    }
    return ensureGisLoaded().then(() => new Promise((resolve, reject) => {
      if (!gisTokenClient) {
        gisTokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: cfg.googleClientId,
          scope: DRIVE_READ_SCOPE,
          callback: (resp) => {
            const p = gisPending;
            gisPending = null;
            if (!p) return;
            if (resp && resp.access_token) {
              authToken = resp.access_token;
              authTokenExp = Date.now() + (Number(resp.expires_in) || 3600) * 1000;
              p.resolve(authToken);
            } else {
              p.reject(new Error(state.lang === 'vi' ? 'Đăng nhập Google không thành công.' : 'Google Sign-In did not complete.'));
            }
          },
          error_callback: (err) => {
            const p = gisPending;
            gisPending = null;
            if (!p) return;
            const closed = err && err.type === 'popup_closed';
            p.reject(new Error(closed
              ? (state.lang === 'vi' ? 'Đã đóng cửa sổ đăng nhập.' : 'Sign-in popup was closed.')
              : (state.lang === 'vi' ? 'Không thể đăng nhập Google.' : 'Google Sign-In failed.')));
          }
        });
      }
      gisPending = { resolve, reject };
      gisTokenClient.requestAccessToken({ prompt: 'select_account' });
    }));
  }

  async function fetchCostFileId(tok) {
    const cfg = DATA.authConfig || {};
    const name = cfg.costFileName || 'gameday-costs.json';
    const safeName = name.replace(/'/g, '');
    const headers = { Authorization: 'Bearer ' + tok };

    // 1. Check the shared Minh & Thy folder first
    if (cfg.driveFolderId) {
      const q1 = `'${cfg.driveFolderId}' in parents and name = '${safeName}' and trashed = false`;
      const r1 = await fetch(
        'https://www.googleapis.com/drive/v3/files?orderBy=modifiedTime%20desc&pageSize=1&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true&q=' + encodeURIComponent(q1),
        { headers, cache: 'no-store' }
      );
      if (r1.status === 401) throw { code: 401 };
      if (r1.ok) {
        const d1 = await r1.json();
        if (d1 && Array.isArray(d1.files) && d1.files.length) return d1.files[0].id;
      }
    }

    // 2. Fallback: search anywhere accessible in the signed-in user's Drive
    const q2 = `name = '${safeName}' and trashed = false`;
    const r2 = await fetch(
      'https://www.googleapis.com/drive/v3/files?orderBy=modifiedTime%20desc&pageSize=1&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true&q=' + encodeURIComponent(q2),
      { headers, cache: 'no-store' }
    );
    if (r2.status === 401) throw { code: 401 };
    if (r2.ok) {
      const d2 = await r2.json();
      if (d2 && Array.isArray(d2.files) && d2.files.length) return d2.files[0].id;
    }
    return null;
  }

  async function unlockCostsWithGoogle() {
    if (state.authLoading) return;
    state.authLoading = true;
    state.authError = '';
    state.authMissingFile = false;
    renderActiveTab();

    try {
      const tok = await requestGoogleToken();
      const headers = { Authorization: 'Bearer ' + tok };

      // Identify signed-in user & enforce Minh & Thy allowlist (fail-closed)
      const about = await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)', { headers, cache: 'no-store' });
      if (about.status === 401) throw { code: 401 };
      if (!about.ok) {
        throw new Error(state.lang === 'vi' ? 'Không xác minh được tài khoản Google.' : 'Could not verify Google account identity.');
      }
      const info = await about.json();
      const rawEmail = info && info.user && info.user.emailAddress ? String(info.user.emailAddress).trim().toLowerCase() : '';
      state.authEmailMasked = maskEmail(rawEmail);

      const allowed = (DATA.authConfig && Array.isArray(DATA.authConfig.allowedEmailHashes)) ? DATA.authConfig.allowedEmailHashes : [];
      if (allowed.length) {
        const emailHash = rawEmail ? await sha256Hex(rawEmail) : '';
        if (!emailHash || !allowed.includes(emailHash)) {
          // Immediately revoke unauthorized token and fail closed
          if (window.google && window.google.accounts && window.google.accounts.oauth2) {
            try { window.google.accounts.oauth2.revoke(tok, () => {}); } catch (_) {}
          }
          authToken = null;
          authTokenExp = 0;
          privateCosts = null;
          throw new Error(state.lang === 'vi'
            ? 'Chỉ tài khoản Google của Minh và Thy mới có quyền xem thông tin chi phí.'
            : 'Access restricted to Minh & Thy’s Google accounts only.');
        }
      }

      const fileId = await fetchCostFileId(tok);
      if (!fileId) {
        privateCosts = null;
        state.authMissingFile = true;
        state.authError = state.lang === 'vi'
          ? 'Tài khoản Google này không có quyền xem hoặc chưa thấy tệp gameday-costs.json trong Google Drive.'
          : 'This Google account cannot access gameday-costs.json in Google Drive (not shared or not uploaded yet).';
        return;
      }

      const media = await fetch(
        'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '?alt=media&supportsAllDrives=true',
        { headers, cache: 'no-store' }
      );
      if (media.status === 401) {
        authToken = null;
        throw new Error(state.lang === 'vi' ? 'Phiên Google đã hết hạn. Vui lòng đăng nhập lại.' : 'Google session expired. Please sign in again.');
      }
      if (media.status === 403 || media.status === 404) {
        privateCosts = null;
        throw new Error(state.lang === 'vi' ? 'Tài khoản Google này không được cấp quyền xem dữ liệu chi phí.' : 'This Google account does not have permission to view private cost data.');
      }
      if (!media.ok) {
        throw new Error(state.lang === 'vi' ? 'Không đọc được tệp chi phí từ Google Drive.' : 'Could not read cost file from Google Drive.');
      }

      const parsed = await media.json();
      if (!parsed || !parsed.bill || typeof parsed.bill.remainingBase !== 'number') {
        throw new Error(state.lang === 'vi' ? 'Định dạng tệp gameday-costs.json không hợp lệ.' : 'Invalid gameday-costs.json format.');
      }

      privateCosts = parsed;
      state.authError = '';
      state.authMissingFile = false;
      showToast(state.lang === 'vi' ? 'Đã mở khóa thông tin chi phí' : 'Financial details unlocked');
    } catch (err) {
      privateCosts = null;
      if (err && err.code === 401) {
        authToken = null;
        state.authError = state.lang === 'vi' ? 'Phiên đăng nhập đã hết hạn. Vui lòng thử lại.' : 'Session expired. Please sign in again.';
      } else {
        state.authError = (err && err.message) ? String(err.message) : (state.lang === 'vi' ? 'Đăng nhập thất bại.' : 'Sign-in failed.');
      }
    } finally {
      state.authLoading = false;
      renderNav();
      renderClockAndBars();
      if (state.search) renderSearch(state.search);
      else renderActiveTab();
    }
  }

  function signOutAndLock() {
    if (authToken && window.google && window.google.accounts && window.google.accounts.oauth2) {
      try {
        window.google.accounts.oauth2.revoke(authToken, () => {});
      } catch (_) {
        // Ignore revoke errors
      }
    }
    authToken = null;
    authTokenExp = 0;
    privateCosts = null;
    state.incCounts = {};
    state.authError = '';
    state.authEmailMasked = '';
    state.authMissingFile = false;
    showToast(state.lang === 'vi' ? 'Đã đăng xuất và khóa chi phí' : 'Signed out & locked');
    // Full reload clears any transient memory/view state cleanly per session lifecycle best practice
    window.location.reload();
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
        if (privateCosts && privateCosts.bill) {
          text = state.lang === 'vi'
            ? 'Quyết toán tại GEM: ' + formatVnd(privateCosts.bill.remainingBase) + ' + phát sinh'
            : 'Settle at GEM: ' + formatVnd(privateCosts.bill.remainingBase) + ' + incidentals';
        } else {
          text = state.lang === 'vi'
            ? 'Kết thúc tiệc · Mở mục Quyết Toán để đăng nhập xem số tiền'
            : 'Event wrap-up · Sign in on Final Bill tab to view balance';
        }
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
    const tabIcon = (tab) => (tab.id === 'budget' ? (privateCosts ? '💰' : '🔒') : tab.icon);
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
        }, [el('span', { 'aria-hidden': 'true', text: tabIcon(tab) }), tab.label])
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
          el('span', { className: 'gd-mob-tab-ico', 'aria-hidden': 'true', text: tabIcon(tab) }),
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

    if (state.phase === 'tea-script') {
      root.replaceChildren(pills, renderTeaScriptView());
      return;
    }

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

      const itemBullets = [...(item.bullets[state.lang] || item.bullets.en)];
      if (item.id === 'tl-open-dance' && privateCosts && privateCosts.overtimeSummary) {
        itemBullets[itemBullets.length - 1] = loc(privateCosts.overtimeSummary);
      }

      const bodyChildren = [
        el('h3', { className: 'gd-tl-title', text: loc(item.title) }),
        el('ul', { className: 'gd-bullets' }, itemBullets.map((b) => el('li', { text: b })))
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

      if (item.scriptJump) {
        bodyChildren.push(
          el('div', { className: 'gd-btn-row' }, [
            el('button', {
              type: 'button',
              className: 'gd-btn gd-btn--primary gd-btn--sm',
              text: item.scriptJump === 'bride'
                ? (state.lang === 'vi' ? '📜 Mở Kịch Bản Lễ Hỏi & Vu Quy (Nhà Gái) →' : '📜 Open Full Script: Bride’s Home (17 steps) →')
                : (state.lang === 'vi' ? '📜 Mở Kịch Bản Lễ Tân Hôn (Nhà Trai) →' : '📜 Open Full Script: Groom’s Home (7 steps) →'),
              onclick: () => {
                state.phase = 'tea-script';
                state.teaHouse = item.scriptJump;
                renderActiveTab();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            })
          ])
        );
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

    root.replaceChildren(pills, list);
  }

  function renderTeaScriptView() {
    const tc = DATA.teaCeremony;
    const wrap = el('div', { className: 'gd-script-wrap' });

    // Sub-filter: Both / Bride's House / Groom's House
    const houseBtns = [
      { id: 'all', label: state.lang === 'vi' ? 'Cả 2 Nhà (Nhà Gái + Nhà Trai)' : 'Both Houses (All 24 Steps)' },
      { id: 'bride', label: state.lang === 'vi' ? '1. Nhà Gái · Lễ Hỏi & Vu Quy (9h–10h)' : '1. Bride’s Home · Lễ Hỏi & Vu Quy (9–10 AM)' },
      { id: 'groom', label: state.lang === 'vi' ? '2. Nhà Trai · Lễ Tân Hôn (10h30–11h)' : '2. Groom’s Home · Lễ Tân Hôn (10:30–11 AM)' }
    ];
    wrap.appendChild(
      el('div', { className: 'gd-pills' },
        houseBtns.map((b) =>
          el('button', {
            type: 'button',
            className: 'gd-pill' + (state.teaHouse === b.id ? ' is-active' : ''),
            text: b.label,
            onclick: () => {
              state.teaHouse = b.id;
              renderActiveTab();
            }
          })
        )
      )
    );

    // Quick Meta & Key Roles card
    wrap.appendChild(
      el('div', { className: 'gd-card gd-card--warn' }, [
        el('span', { className: 'gd-card-kicker', text: loc(tc.meta.lunarDate) + ' · ' + (state.lang === 'vi' ? 'Xuất phát: ' : 'Depart: ') + tc.meta.departTime }),
        el('h2', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Đại Diện Hai Họ & Vai Trò Quan Trọng' : 'Family Representatives & Critical Morning Roles' }),
        el('ul', { className: 'gd-bullets gd-mt-8' }, [
          el('li', { text: (state.lang === 'vi' ? 'Đại diện Nhà Trai: ' : 'Groom’s Rep: ') + loc(tc.meta.groomRep) }),
          el('li', { text: (state.lang === 'vi' ? 'Đại diện Nhà Gái: ' : 'Bride’s Rep: ') + loc(tc.meta.brideRep) }),
          ...(tc.meta.specialRoles[state.lang] || tc.meta.specialRoles.en).map((r) => el('li', { text: r }))
        ])
      ])
    );

    const buildStepCard = (step) => {
      const children = [
        el('div', { className: 'gd-script-step-head' }, [
          el('h4', { className: 'gd-script-step-title' }, [
            el('span', { className: 'gd-step-num', text: String(step.num) }),
            loc(step.ritual)
          ]),
          el('span', { className: 'gd-badge gd-badge--sage', text: loc(step.speaker) })
        ])
      ];
      if (step.alert) {
        children.push(el('div', { className: 'gd-script-alert', text: loc(step.alert) }));
      }
      children.push(el('p', { className: 'gd-script-summary', text: loc(step.summary) }));
      if (step.quote) {
        children.push(el('blockquote', { className: 'gd-script-quote', text: step.quote }));
      }
      return el('article', { id: step.id, className: 'gd-script-step' + (step.alert ? ' is-alert' : '') }, children);
    };

    // PART 1: BRIDE'S HOUSE
    if (state.teaHouse === 'all' || state.teaHouse === 'bride') {
      const bh = tc.brideHouse;
      wrap.appendChild(el('div', { className: 'gd-phase-banner', text: loc(bh.title) + ' · ' + bh.time + ' · ' + bh.address }));

      // 07 Mâm Quả card
      wrap.appendChild(
        el('div', { className: 'gd-card' }, [
          el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'SÍNH LỄ NHÀ TRAI' : 'GROOM’S BETROTHAL OFFERINGS' }),
          el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? '07 Mâm Quả + Tiền Nạp Tài' : '07 Gift Trays (Mâm Quả) + Tiền Nạp Tài' }),
          el('div', { className: 'gd-tray-grid' },
            tc.trays.map((tr) =>
              el('div', { className: 'gd-tray-item' }, [
                el('span', { className: 'gd-tray-num', text: String(tr.num) }),
                el('div', null, [
                  el('span', { className: 'gd-tray-name', text: tr.vi }),
                  state.lang === 'en' ? el('span', { className: 'gd-tray-sub', text: tr.en }) : null
                ])
              ])
            )
          )
        ])
      );

      // Gate reception card
      wrap.appendChild(
        el('div', { className: 'gd-card' }, [
          el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'TRƯỚC CỔNG NHÀ GÁI' : 'GATE RECEPTION PROTOCOL' }),
          el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? '1/ Đón Tiếp Nhà Trai & Trao Mâm Quả' : '1/ Gate Greeting, Wine Tray & Tray Handover' }),
          el('ul', { className: 'gd-bullets gd-mt-8' }, (bh.gateReception[state.lang] || bh.gateReception.en).map((b) => el('li', { text: b })))
        ])
      );

      wrap.appendChild(el('div', { className: 'gd-script-list' }, bh.steps.map(buildStepCard)));
    }

    // PART 2: GROOM'S HOUSE
    if (state.teaHouse === 'all' || state.teaHouse === 'groom') {
      const gh = tc.groomHouse;
      wrap.appendChild(el('div', { className: 'gd-phase-banner', text: loc(gh.title) + ' · ' + gh.time + ' · ' + gh.address }));

      wrap.appendChild(
        el('div', { className: 'gd-card gd-card--alert' }, [
          el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'DI CHUYỂN TỪ NHÀ GÁI VỀ NHÀ TRAI' : 'CONVOY TRANSFER RULES' }),
          el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Chú Rể Ở Lại · Khay Rượu Về Bàn Họ · Cách Nhau 10 Phút' : 'Groom Stays Behind · Bring Wine Tray Back · 10-Min Gap' }),
          el('ul', { className: 'gd-bullets gd-mt-8' }, (gh.convoy[state.lang] || gh.convoy.en).map((b) => el('li', { text: b }))),
          el('p', { className: 'gd-note-small', text: '🎁 ' + loc(gh.returnTray) })
        ])
      );

      wrap.appendChild(el('div', { className: 'gd-script-list' }, gh.steps.map(buildStepCard)));
    }

    return wrap;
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

  // ================= TAB 3: INTERACTIVE FLOOR PLAN & SEATING CHART =================
  function renderFloorTab(root) {
    const head = el('div', { className: 'gd-section-head' }, [
      el('div', null, [
        el('h2', { className: 'gd-section-title', text: state.lang === 'vi' ? 'Sơ Đồ Sảnh Castor 4 & Bảng Chỗ Ngồi (33 Bàn)' : 'Castor 4 Floor Plan & Seating Chart (33 Tables)' }),
        el('p', { className: 'gd-section-sub', text: state.lang === 'vi' ? 'Tầng 5 GEM Center (~27 × 28m) · Nhấn từng bàn để xem nhóm khách, danh sách bạn bè & thực đơn đặc biệt.' : 'Floor 5 GEM Center (~27 × 28m) · Tap any table to inspect group tag, friend guest list, usher guide flags & dietary notes.' })
      ])
    ]);

    const guideTableIds = new Set(['C4', 'D4', 'E5', 'F5']);
    const filters = [
      { id: 'all', label: state.lang === 'vi' ? 'Tất cả 33 bàn (+F7)' : 'All 33 Tables (+F7)' },
      { id: 'friends', label: state.lang === 'vi' ? 'Bạn bè CDCR (6 bàn)' : 'Friends Rosters (6)' },
      { id: 'guide', label: state.lang === 'vi' ? '★ Cần hướng dẫn (Tô đậm)' : '★ Needs Guide (Bold)' },
      { id: 'special', label: state.lang === 'vi' ? 'Dị ứng / Chay / Halal (4)' : 'Dietary / Allergy (4)' },
      { id: 'vip', label: state.lang === 'vi' ? 'VIP & Bàn 2 Họ (4)' : 'VIP & 2 Họ (4)' }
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
      if (state.floorFilter === 'friends' && !tb.friends) dimmed = true;
      if (state.floorFilter === 'guide' && !guideTableIds.has(tb.id)) dimmed = true;

      let fill = '#ffffff';
      let stroke = '#4b6153';
      let textFill = '#0a3d1f';

      if (tb.standby) {
        fill = '#f3f4f6';
        stroke = '#9ca3af';
        textFill = '#6b7280';
      } else if (tb.special === 'confirmed') {
        fill = '#ecfdf3';
        stroke = '#166534';
      } else if (tb.special === 'tbd') {
        fill = '#fef3f2';
        stroke = '#b42318';
      } else if (tb.friends) {
        fill = '#eff6ff';
        stroke = '#1d4ed8';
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
        opacity: dimmed ? '0.24' : '1',
        tabindex: '0',
        role: 'button',
        'aria-label': 'Table ' + tb.id + ' ' + (tb.tag || ''),
        onclick: () => {
          state.selectedTable = tb.id;
          renderActiveTab();
        }
      });

      if (tb.shape === 'round') {
        g.appendChild(svgEl('circle', { cx: tb.x, cy: tb.y, r: 21, fill, stroke, 'stroke-width': isSelected ? 3 : 1.6 }));
      } else {
        const rectAttrs = { x: tb.x - 24, y: tb.y - 16, width: 48, height: 32, rx: 6, fill, stroke, 'stroke-width': isSelected ? 3 : 1.5 };
        if (tb.standby) rectAttrs['stroke-dasharray'] = '3 2';
        g.appendChild(svgEl('rect', rectAttrs));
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
      el('span', { className: 'gd-legend-item' }, [el('span', { className: 'gd-swatch gd-swatch--friends' }), state.lang === 'vi' ? 'Bạn bè CDCR (C4, D3, D4, E5, E6, F5)' : 'Friends Rosters (C4, D3, D4, E5, E6, F5)']),
      el('span', { className: 'gd-legend-item' }, [el('span', { className: 'gd-swatch gd-swatch--veg' }), state.lang === 'vi' ? 'Chay/Halal (D4, F4)' : 'Veg/Halal (D4, F4)']),
      el('span', { className: 'gd-legend-item' }, [el('span', { className: 'gd-swatch gd-swatch--tbd' }), state.lang === 'vi' ? 'Dị ứng TBD (D3 / E6)' : 'Allergy TBD (D3 / E6)']),
      el('span', { className: 'gd-legend-item' }, [el('span', { className: 'gd-swatch gd-swatch--vip' }), state.lang === 'vi' ? 'VIP / Bàn 2 Họ (C2, D2, E1, E2)' : 'VIP / 2 Họ (C2, D2, E1, E2)'])
    ]);

    const svgCard = el('div', { className: 'gd-svg-wrap' }, [svg, legend]);

    // Right inspector column
    const sel = DATA.tables.find((x) => x.id === state.selectedTable) || DATA.tables[0];
    const selRoster = sel.rosterId && DATA.seatingRosters ? DATA.seatingRosters[sel.rosterId] : null;
    const selChildren = [
      el('div', { className: 'gd-card-head' }, [
        el('div', null, [
          el('span', { className: 'gd-card-kicker', text: (state.lang === 'vi' ? 'ĐANG CHỌN · DÃY ' : 'SELECTED · LINE ') + sel.col + (sel.standby ? (state.lang === 'vi' ? ' · DỰ PHÒNG' : ' · STANDBY') : '') }),
          el('h3', { className: 'gd-card-title', text: (state.lang === 'vi' ? 'Bàn ' : 'Table ') + sel.id + ' · ' + (sel.tag || '—') })
        ]),
        sel.special === 'tbd'
          ? el('span', { className: 'gd-badge gd-badge--alert', text: state.lang === 'vi' ? 'Chờ chốt dị ứng' : 'Allergy TBD' })
          : sel.special === 'confirmed'
            ? el('span', { className: 'gd-badge gd-badge--veg', text: state.lang === 'vi' ? 'Có suất đặc biệt' : 'Special Meal' })
            : sel.standby
              ? el('span', { className: 'gd-badge gd-badge--sage', text: state.lang === 'vi' ? 'Trống / Dự phòng' : 'Empty / Standby' })
              : el('span', { className: 'gd-badge gd-badge--gold', text: sel.vip ? (sel.shape === 'round' ? 'Round VIP' : 'VIP / 2 Họ') : (state.lang === 'vi' ? 'Tiêu chuẩn' : 'Standard') })
      ])
    ];

    if (sel.notes) {
      selChildren.push(el('ul', { className: 'gd-bullets' }, (sel.notes[state.lang] || sel.notes.en).map((n) => el('li', { text: n }))));
    } else if (sel.standby) {
      selChildren.push(el('p', {
        className: 'gd-note-small',
        text: state.lang === 'vi' ? 'Bàn F7 hiện chưa gán khách (trống / dự phòng trên sơ đồ).' : 'Table F7 is currently unassigned / standby on the seating sheet.'
      }));
    } else if (!selRoster) {
      selChildren.push(el('p', {
        className: 'gd-note-small',
        text: state.lang === 'vi'
          ? 'Nhóm khách: ' + sel.tag + ' · Phục vụ Set Menu 01 tiêu chuẩn (theo khẩu phần).'
          : 'Group: ' + sel.tag + ' · Standard Set Menu 01 (portion-served).'
      }));
    }

    const renderGuestRows = (roster) =>
      el('ul', { className: 'gd-guest-list' },
        roster.guests.map((g) =>
          el('li', { className: 'gd-guest-row' + (g.guide ? ' is-guide' : '') }, [
            el('div', { className: 'gd-guest-main' }, [
              el('span', { className: 'gd-guest-name', text: g.name }),
              g.guide ? el('span', { className: 'gd-badge gd-badge--warn', text: state.lang === 'vi' ? '★ Cần hướng dẫn' : '★ Needs Guide' }) : null,
              g.allergy ? el('span', { className: 'gd-badge gd-badge--alert', text: g.allergy }) : null
            ]),
            el('span', { className: 'gd-guest-pax', text: String(g.pax) })
          ])
        )
      );

    if (selRoster) {
      selChildren.push(
        el('div', { className: 'gd-mt-12' }, [
          el('span', {
            className: 'gd-card-kicker',
            text: (state.lang === 'vi' ? 'DANH SÁCH BẠN BÈ CDCR · ' : 'FRIENDS GUEST ROSTER · ') + selRoster.title + ' (' + selRoster.totalPax + ' pax)'
          }),
          renderGuestRows(selRoster)
        ])
      );
    }

    const inspector = el('div', { className: 'gd-card' }, selChildren);

    // Special Meals Quick Reference Card
    const dietaryCard = el('div', { className: 'gd-card gd-card--warn gd-mt-12' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'TỔNG HỢP 5 SUẤT ĐẶC BIỆT + 5 TRẺ EM' : 'ALL 5 SPECIAL MEALS + 5 KIDS' }),
      el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Vị Trí Thực Đơn Đặc Biệt' : 'Dietary & Allergy Quick Map' }),
      el('ul', { className: 'gd-bullets gd-mt-8' }, state.lang === 'vi' ? [
        el('li', { text: 'Bàn D4 (Gettysburg + Dance): 1 × Không Heo / Halal (Menu 02) + 1 × Chay' }),
        el('li', { text: 'Bàn F4 (Hàng xóm): 1 × Chay (Menu Chay)' }),
        el('li', { text: '⚠️ D3 hoặc E6 (Dance Friends): Penny — Dị ứng hải sản có vỏ (Menu 03)' }),
        el('li', { text: '⚠️ D3 hoặc E6 (Dance Friends): Jamie — Dị ứng gluten + đậu nành + óc chó (Menu 04)' }),
        el('li', { text: 'Suất trẻ em: 5 × Menu Kid · GEM chuẩn bị ghế em bé' })
      ] : [
        el('li', { text: 'Table D4 (Gettysburg + Dance): 1 × No Pork / Halal (Menu 02) + 1 × Vegetarian' }),
        el('li', { text: 'Table F4 (Hàng xóm): 1 × Vegetarian (Menu Chay)' }),
        el('li', { text: '⚠️ D3 or E6 (Dance Friends): Penny — Shellfish allergy (Menu 03)' }),
        el('li', { text: '⚠️ D3 or E6 (Dance Friends): Jamie — Gluten + Soy + Walnut allergy (Menu 04)' }),
        el('li', { text: 'Kids Meals: 5 × Menu Kid · high chairs ready by GEM' })
      ]),
      el('div', { className: 'gd-table-chips' },
        ['C4', 'D4', 'D3', 'E6', 'E5', 'F5', 'F4', 'E2'].map((id) =>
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

    // Friends Detailed Seating Plan (4 groups)
    const friendsHead = el('div', { className: 'gd-section-head gd-mt-12' }, [
      el('div', null, [
        el('h3', { className: 'gd-section-title', text: state.lang === 'vi' ? 'Seating Plan Bạn Bè CDCR (58 Khách)' : 'Couple’s Friends Seating Plan (58 Guests)' }),
        el('p', { className: 'gd-section-sub', text: state.lang === 'vi' ? 'Tô vàng + ★ Cần hướng dẫn = khách cần hỗ trợ dẫn vào bàn.' : 'Highlighted + ★ Needs Guide = bolded guests on seating sheet needing usher guidance.' })
      ])
    ]);

    const rosterCards = el('div', { className: 'gd-grid-2' },
      Object.values(DATA.seatingRosters || {}).map((roster) =>
        el('article', { className: 'gd-card' }, [
          el('div', { className: 'gd-card-head' }, [
            el('div', null, [
              el('span', { className: 'gd-card-kicker', text: roster.tables.join(' + ') + ' · ' + roster.totalPax + ' pax' }),
              el('h4', { className: 'gd-card-title', text: roster.title })
            ]),
            el('button', {
              type: 'button',
              className: 'gd-btn gd-btn--sm',
              text: state.lang === 'vi' ? 'Xem trên sơ đồ ↑' : 'Locate ↑',
              onclick: () => {
                state.selectedTable = roster.tables[0];
                state.floorFilter = 'all';
                renderActiveTab();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            })
          ]),
          renderGuestRows(roster)
        ])
      )
    );

    // Complete 33-table Tag Directory
    const dirCard = el('div', { className: 'gd-card gd-mt-12' }, [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'DANH SÁCH TOÀN BỘ 33 BÀN (+F7)' : 'COMPLETE 33-TABLE TAG DIRECTORY (+F7)' }),
      el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Nhấn Bất Kỳ Bàn Nào Để Highlight Trên Sơ Đồ' : 'Tap Any Table to Highlight on Floor Plan' }),
      el('div', { className: 'gd-dir-grid' },
        DATA.tables.map((tb) =>
          el('button', {
            type: 'button',
            className: 'gd-dir-chip' + (tb.id === state.selectedTable ? ' is-selected' : ''),
            onclick: () => {
              state.selectedTable = tb.id;
              state.floorFilter = 'all';
              renderActiveTab();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }, [
            el('span', { className: 'gd-dir-id', text: tb.id }),
            el('span', { className: 'gd-dir-tag', text: tb.tag || '—' })
          ])
        )
      )
    ]);

    root.replaceChildren(head, pills, layout, friendsHead, rosterCards, dirCard);
  }

  // ================= TAB 4: MENUS & DRINKS =================
  function renderMenusTab(root) {
    const head = el('div', { className: 'gd-section-head' }, [
      el('div', null, [
        el('h2', { className: 'gd-section-title', text: state.lang === 'vi' ? 'Thực Đơn & Gói Thức Uống' : 'Menus & Beverage Rules' }),
        el('p', { className: 'gd-section-sub', text: state.lang === 'vi' ? 'Phục vụ theo khẩu phần (portion) · 315 khách đảm bảo + 15 dự phòng · 33 bàn.' : 'Portion-served banquet · 315 guaranteed guests + 15 standby · 33 tables.' })
      ])
    ]);

    // Drinks & Overtime critical card (exact fees unlocked only after Google Sign-In)
    const drinkBullets = privateCosts && privateCosts.drinkRules
      ? (privateCosts.drinkRules[state.lang] || privateCosts.drinkRules.en)
      : (state.lang === 'vi' ? [
          'Gói nước 2,5h (310 người lớn: nước ngọt, nước suối, bia Heineken chai 330ml; 5 bé: nước ngọt, nước suối) CHỈ bắt đầu khi đại diện gia đình yêu cầu.',
          'Sau 2,5 giờ tính theo tiêu thụ thực tế (chai/lon) và rượu mang vào áp dụng phí phục vụ riêng.',
          'Chốt sảnh đúng 22:00 để tránh phí overtime; khách vượt 15 suất dự phòng áp dụng phụ phí.'
        ] : [
          '2.5h Drink Package (310 adults: soft drinks, water, Heineken 330ml; 5 kids: soft drinks, water) starts ONLY when family representative requests.',
          'After 2.5 hours, beverages are billed à la carte; outside alcohol incurs corkage fees.',
          'Hard out at 22:00 sharp to avoid overtime charges; guests beyond 15 standby incur a surcharge.'
        ]);

    const drinkAlertChildren = [
      el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'LƯU Ý QUAN TRỌNG VỀ NƯỚC & GIỜ GIẤC' : 'CRITICAL DRINKS & OVERTIME RULES' }),
      el('h3', { className: 'gd-card-title', text: state.lang === 'vi' ? 'Gói Nước 2,5 Giờ · Rượu Mang Vào · Chốt Sảnh 22:00' : '2.5h Drinks Package · Corkage · 22:00 Hard Out' }),
      el('ul', { className: 'gd-bullets gd-mt-8' }, drinkBullets.map((line) => el('li', { text: line })))
    ];

    if (!privateCosts) {
      drinkAlertChildren.push(
        el('div', { className: 'gd-locked-inline' }, [
          el('button', {
            type: 'button',
            className: 'gd-btn gd-btn--primary gd-btn--sm',
            text: state.lang === 'vi' ? '🔒 Đăng nhập Google để xem bảng giá & phí chi tiết' : '🔒 Sign in with Google to view exact prices & fees',
            onclick: () => setTab('budget')
          })
        ])
      );
    }

    const drinkAlert = el('div', { className: 'gd-card gd-card--alert gd-mb-14' }, drinkAlertChildren);

    const grid = el('div', { className: 'gd-grid-2' },
      DATA.menus.map((m) => {
        const unlockedPrice = privateCosts && privateCosts.menuPrices ? privateCosts.menuPrices[m.id] : null;
        const kickerText = unlockedPrice || (state.lang === 'vi' ? 'Phục vụ theo khẩu phần · 🔒 Đăng nhập để xem giá' : 'Portion-served · 🔒 Sign in to view price');
        const items = [
          el('div', { className: 'gd-card-head' }, [
            el('div', null, [
              el('span', { className: 'gd-card-kicker', text: kickerText }),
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

  // ================= TAB 5: BUDGET & CHECKOUT CALCULATOR (GOOGLE SIGN-IN LOCKED) =================
  function renderBudgetTab(root) {
    if (!privateCosts || !privateCosts.bill) {
      const cfg = DATA.authConfig || {};
      const lockChildren = [
        el('div', { className: 'gd-lock-icon', 'aria-hidden': 'true', text: '🔒' }),
        el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'BẢO MẬT BẰNG GOOGLE SIGN-IN & GOOGLE DRIVE' : 'PROTECTED BY GOOGLE SIGN-IN & PRIVATE DRIVE' }),
        el('h2', { className: 'gd-section-title', text: state.lang === 'vi' ? 'Thông Tin Chi Phí & Quyết Toán Đã Khóa' : 'Financial Details & Final Bill Locked' }),
        el('p', {
          className: 'gd-lock-desc',
          text: state.lang === 'vi'
            ? 'Chỉ dành riêng cho Minh & Thy. Toàn bộ giá thực đơn, tiền cọc, phí phát sinh và quyết toán GEM Center không lưu trong mã nguồn công khai — chỉ tải từ Google Drive riêng tư sau khi đăng nhập đúng tài khoản.'
            : 'Restricted to Minh & Thy only. All menu prices, contract totals, deposits, corkage/overtime fees, and the GEM final bill are kept out of the public site and loaded from private Google Drive only after signing in.'
        }),
        el('button', {
          type: 'button',
          className: 'gd-btn gd-btn--google',
          disabled: state.authLoading ? 'disabled' : null,
          text: state.authLoading
            ? (state.lang === 'vi' ? 'Đang xác thực với Google…' : 'Signing in with Google…')
            : (state.lang === 'vi' ? 'Đăng nhập bằng Google để mở khóa' : 'Sign in with Google to Unlock Costs'),
          onclick: unlockCostsWithGoogle
        })
      ];

      if (state.authEmailMasked) {
        lockChildren.push(
          el('p', {
            className: 'gd-note-small',
            text: (state.lang === 'vi' ? 'Tài khoản đang chọn: ' : 'Signed in as: ') + state.authEmailMasked
          })
        );
      }

      if (state.authError) {
        lockChildren.push(el('div', { className: 'gd-auth-err', role: 'alert', text: state.authError }));
      }

      if (state.authMissingFile && cfg.driveFolderUrl) {
        lockChildren.push(
          el('div', { className: 'gd-btn-row gd-btn-row--center gd-mt-12' }, [
            el('a', {
              href: cfg.driveFolderUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'gd-btn gd-btn--sm',
              text: state.lang === 'vi' ? 'Mở thư mục Google Drive ↗' : 'Open Shared Drive Folder ↗'
            })
          ])
        );
      }

      root.replaceChildren(el('div', { className: 'gd-card gd-lock-card' }, lockChildren));
      return;
    }

    const b = privateCosts.bill;
    const incidentals = privateCosts.incidentals || [];
    const signatory = privateCosts.signatory || 'Ông Đỗ Văn Thịnh';
    const contractCode = privateCosts.contractCode || 'PE/261225/001';

    const authBar = el('div', { className: 'gd-auth-bar' }, [
      el('span', {
        className: 'gd-auth-status',
        text: '🔓 ' + (state.lang === 'vi' ? 'Đã mở khóa từ Google Drive' : 'Unlocked via Google Drive') + (state.authEmailMasked ? ' · ' + state.authEmailMasked : '')
      }),
      el('div', { className: 'gd-btn-row gd-mt-0' }, [
        el('button', {
          type: 'button',
          className: 'gd-btn gd-btn--sm',
          text: state.lang === 'vi' ? 'Tải lại' : 'Refresh',
          onclick: unlockCostsWithGoogle
        }),
        el('button', {
          type: 'button',
          className: 'gd-btn gd-btn--primary gd-btn--sm',
          text: state.lang === 'vi' ? 'Đăng xuất & Khóa' : 'Sign Out & Lock',
          onclick: signOutAndLock
        })
      ])
    ]);

    const hero = el('div', { className: 'gd-card gd-card--forest gd-money-hero' }, [
      el('div', null, [
        el('span', { className: 'gd-card-kicker', text: state.lang === 'vi' ? 'CÒN LẠI THANH TOÁN TẠI GEM SAU TIỆC (+ PHÁT SINH)' : 'REMAINING BALANCE DUE AT GEM AFTER EVENT (+ INCIDENTALS)' }),
        el('div', { className: 'gd-money-big', text: formatVnd(b.remainingBase) })
      ]),
      el('div', { className: 'gd-hero-meta' }, [
        el('div', { text: (state.lang === 'vi' ? 'Tổng hợp đồng tối thiểu: ' : 'Contract Minimum: ') + formatVnd(b.contractTotal) }),
        el('div', { text: (state.lang === 'vi' ? 'Đã cọc lần 1 + lần 2: ' : 'Deposits Paid (1 + 2): ') + formatVnd(b.deposit1 + b.deposit2) }),
        el('div', { text: 'Contract #' + contractCode + ' · ' + (state.lang === 'vi' ? 'Đứng tên: ' : 'Signatory: ') + signatory })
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

    // Live Incidentals Checkout Calculator (state kept in memory only)
    let incNet = 0;
    const calcRows = incidentals.map((inc) => {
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

    root.replaceChildren(authBar, hero, billCard, calcCard);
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
          el('span', { text: (a.id === 'act-hardout' && privateCosts && privateCosts.overtimeSummary) ? loc(privateCosts.overtimeSummary) : loc(a) })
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
      const hay = ['table bàn ' + tb.id, tb.tag || '', tb.vip ? 'vip round tròn' : '', ...notes].join(' ');
      hits.push({
        tab: 'floor',
        tableId: tb.id,
        tag: '🗺️ Table ' + tb.id + (tb.tag ? ' · ' + tb.tag : ''),
        title: (state.lang === 'vi' ? 'Bàn ' : 'Table ') + tb.id + ' — ' + (tb.tag || '—'),
        body: tb.notes ? (tb.notes[state.lang] || tb.notes.en).join(' · ') : (state.lang === 'vi' ? 'Dãy ' : 'Line ') + tb.col + (tb.vip ? ' · VIP' : ''),
        hay
      });
    });
    Object.values(DATA.seatingRosters || {}).forEach((roster) => {
      roster.guests.forEach((g) => {
        const hay = [g.name, roster.title, ...roster.tables, g.guide ? 'cần hướng dẫn guide bold usher' : '', g.allergy || '', 'guest seat seating bạn bè'].join(' ');
        hits.push({
          tab: 'floor',
          tableId: roster.tables[0],
          tag: '🪑 ' + roster.tables.join(' / '),
          title: g.name + ' (' + g.pax + ' pax)' + (g.guide ? ' ★' : ''),
          body: roster.title + (g.guide ? (state.lang === 'vi' ? ' · Cần hướng dẫn' : ' · Needs usher guide') : '') + (g.allergy ? ' · ' + g.allergy : ''),
          hay
        });
      });
    });
    if (DATA.teaCeremony) {
      const tc = DATA.teaCeremony;
      hits.push({
        tab: 'timeline',
        teaHouse: 'bride',
        tag: '📜 07 Mâm Quả',
        title: state.lang === 'vi' ? '07 Mâm Quả + Tiền Nạp Tài (Nhà Gái)' : '07 Gift Trays (Mâm Quả) + Tiền Nạp Tài',
        body: tc.trays.map((tr) => tr.num + '. ' + tr.vi).join(' · '),
        hay: 'mâm quả sính lễ nạp tài rồng phụng trầu cau trà ô long rượu cặp đèn bánh phu thê bánh cốm xôi 7 trays'
      });
      tc.brideHouse.steps.forEach((s) => {
        const hay = [s.ritual.en, s.ritual.vi, s.speaker.en, s.speaker.vi, s.summary.en, s.summary.vi, s.quote || '', s.alert ? s.alert.en + ' ' + s.alert.vi : '', 'lễ hỏi vu quy nhà gái tea ceremony script'].join(' ');
        hits.push({
          tab: 'timeline',
          teaHouse: 'bride',
          jumpId: s.id,
          tag: '📜 Nhà Gái #' + s.num,
          title: loc(s.ritual) + ' (' + loc(s.speaker) + ')',
          body: s.alert ? loc(s.alert) : loc(s.summary),
          hay
        });
      });
      tc.groomHouse.steps.forEach((s) => {
        const hay = [s.ritual.en, s.ritual.vi, s.speaker.en, s.speaker.vi, s.summary.en, s.summary.vi, s.quote || '', 'lễ tân hôn nhà trai khay rượu xe dâu rể tea ceremony script'].join(' ');
        hits.push({
          tab: 'timeline',
          teaHouse: 'groom',
          jumpId: s.id,
          tag: '📜 Nhà Trai #' + s.num,
          title: loc(s.ritual) + ' (' + loc(s.speaker) + ')',
          body: loc(s.summary),
          hay
        });
      });
    }
    DATA.menus.forEach((m) => {
      const hay = [m.title.en, m.title.vi, m.badge.en, m.badge.vi, m.restriction ? m.restriction.en + ' ' + m.restriction.vi : '', ...m.courses, 'menu food allergy'].join(' ');
      hits.push({ tab: 'menus', tag: '🍽️ ' + loc(m.badge), title: loc(m.title), body: m.courses.slice(0, 3).join(' · '), hay });
    });
    // Financials & Drinks rules (only indexed after Google Sign-In unlocks privateCosts)
    if (privateCosts && privateCosts.bill) {
      const b = privateCosts.bill;
      hits.push({
        tab: 'budget',
        tag: '💰 Final Bill',
        title: (state.lang === 'vi' ? 'Còn lại tại GEM: ' : 'Remaining Balance at GEM: ') + formatVnd(b.remainingBase),
        body: (state.lang === 'vi' ? 'Hợp đồng ' : 'Contract ') + formatVnd(b.contractTotal) + ' · ' + loc(privateCosts.overtimeSummary),
        hay: 'bill payment balance deposit money vnd overtime corkage wine spirits heineken pepsi lavie thanh toán cọc quyết toán chi phí ' + String(b.remainingBase) + ' ' + String(b.contractTotal)
      });
    } else {
      hits.push({
        tab: 'budget',
        tag: '🔒 Final Bill',
        title: state.lang === 'vi' ? 'Quyết Toán & Chi Phí (Cần Đăng Nhập Google)' : 'Final Bill & Costs (Google Sign-In Required)',
        body: state.lang === 'vi' ? 'Nhấn để mở mục Quyết Toán và đăng nhập Google xem bảng giá & số tiền.' : 'Tap to open the Final Bill tab and sign in with Google to view private cost details.',
        hay: 'bill cost price payment balance deposit money vnd overtime corkage thanh toán cọc quyết toán chi phí giá'
      });
    }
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
            if (hit.teaHouse) {
              state.phase = 'tea-script';
              state.teaHouse = hit.teaHouse;
            } else if (hit.jumpId) {
              state.phase = 'all';
            }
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
