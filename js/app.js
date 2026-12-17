/**
 * Minh & Thy Wedding Website — Interactive Application Logic
 * Zero-dependency vanilla JS (+ optional Leaflet for the Saigon map).
 */
(function () {
  'use strict';

  const DATA = window.WEDDING_DATA;
  if (!DATA) return;

  const VALID_PAGES = ['home', 'schedule', 'travel', 'registry', 'faqs', 'rsvp'];

  const state = {
    lang: localStorage.getItem('minhThyLang') || DATA.config.defaultLang || 'en',
    activePage: 'home',
    heroIndex: 0,
    heroTimer: null,
    registryFilter: 'all',
    activeFundId: null,
    giftAmount: 100,
    map: null,
    mapMarkers: {},
    activePinId: 'gem-center'
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function t() {
    return DATA.i18n[state.lang] || DATA.i18n.en;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatUSD(amount) {
    return '$' + Number(amount).toLocaleString('en-US');
  }

  // --------------------------------------------------------------------------
  // HERO SLIDESHOW
  // --------------------------------------------------------------------------
  function renderHeroSlides() {
    const slidesEl = $('#hero-slides');
    const indicatorsEl = $('#hero-indicators');
    const photos = DATA.photos;

    slidesEl.innerHTML = photos
      .map(
        (photo, i) => `
        <div class="hero-slide ${i === state.heroIndex ? 'is-active' : ''}" data-slide="${i}">
          <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt[state.lang] || photo.alt.en)}" style="object-position: ${escapeHtml(photo.focalPoint || 'center 30%')};" ${i > 0 ? 'loading="lazy"' : 'fetchpriority="high"'} />
        </div>
      `
      )
      .join('');

    indicatorsEl.innerHTML = photos
      .map(
        (_, i) => `
        <button type="button" class="hero-bar ${i === state.heroIndex ? 'is-active' : ''}" data-slide="${i}" role="tab" aria-selected="${i === state.heroIndex}" aria-label="Slide ${i + 1}"></button>
      `
      )
      .join('');

    $$('.hero-bar', indicatorsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        goToSlide(Number(btn.dataset.slide));
        restartHeroAutoplay();
      });
    });
  }

  function goToSlide(index) {
    const total = DATA.photos.length;
    state.heroIndex = ((index % total) + total) % total;

    $$('.hero-slide').forEach((el, i) => {
      el.classList.toggle('is-active', i === state.heroIndex);
    });
    $$('.hero-bar').forEach((el, i) => {
      const active = i === state.heroIndex;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', String(active));
    });
  }

  function startHeroAutoplay() {
    stopHeroAutoplay();
    state.heroTimer = window.setInterval(() => {
      goToSlide(state.heroIndex + 1);
    }, 5500);
  }

  function stopHeroAutoplay() {
    if (state.heroTimer) {
      window.clearInterval(state.heroTimer);
      state.heroTimer = null;
    }
  }

  function restartHeroAutoplay() {
    stopHeroAutoplay();
    startHeroAutoplay();
  }

  function bindHeroControls() {
    const slideshow = $('#hero-slideshow');
    $('#hero-prev').addEventListener('click', () => {
      goToSlide(state.heroIndex - 1);
      restartHeroAutoplay();
    });
    $('#hero-next').addEventListener('click', () => {
      goToSlide(state.heroIndex + 1);
      restartHeroAutoplay();
    });
    slideshow.addEventListener('mouseenter', stopHeroAutoplay);
    slideshow.addEventListener('mouseleave', startHeroAutoplay);
  }

  // --------------------------------------------------------------------------
  // LIVE COUNTDOWN
  // --------------------------------------------------------------------------
  function updateCountdown() {
    const el = $('#countdown');
    const target = new Date(DATA.config.weddingDateISO).getTime();
    const now = Date.now();
    const diff = target - now;
    const labels = t().hero.countdown;

    if (diff <= 0) {
      // Within 24 hours after start -> "Today is the day!"
      const msg = diff > -86400000 ? labels.today : labels.married;
      el.innerHTML = `<span class="countdown-status">${escapeHtml(msg)}</span>`;
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    el.innerHTML = `
      <div class="countdown-unit">
        <span class="countdown-num">${days}</span>
        <span class="countdown-label">${escapeHtml(labels.days)}</span>
      </div>
      <div class="countdown-unit">
        <span class="countdown-num">${String(hours).padStart(2, '0')}</span>
        <span class="countdown-label">${escapeHtml(labels.hours)}</span>
      </div>
      <div class="countdown-unit">
        <span class="countdown-num">${String(minutes).padStart(2, '0')}</span>
        <span class="countdown-label">${escapeHtml(labels.minutes)}</span>
      </div>
      <div class="countdown-unit">
        <span class="countdown-num">${String(seconds).padStart(2, '0')}</span>
        <span class="countdown-label">${escapeHtml(labels.seconds)}</span>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // SCHEDULE + .ICS CALENDAR EXPORT
  // --------------------------------------------------------------------------
  function downloadICS(ev) {
    const locationStr = [ev.venue, ev.address].filter(Boolean).join(', ');
    const descStr = [ev.attire, ...(ev.description || [])].filter(Boolean).join('\\n\\n');
    const dtLines = ev.allDayStart
      ? [`DTSTART;VALUE=DATE:${ev.allDayStart}`, `DTEND;VALUE=DATE:${ev.allDayEnd}`]
      : [
          `DTSTART;TZID=Asia/Ho_Chi_Minh:${ev.startICS}`,
          `DTEND;TZID=Asia/Ho_Chi_Minh:${ev.endICS}`
        ];
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Minh and Thy Wedding//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${ev.id}-20261225@minhandthy`,
      ...dtLines,
      `SUMMARY:${ev.title} — Minh & Thy`,
      `LOCATION:${locationStr.replace(/,/g, '\\,')}`,
      `DESCRIPTION:${descStr.replace(/\n/g, '\\n')}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `minh-thy-${ev.id}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function renderCollapsibleProgramCard(section, options = {}) {
    if (!section) return '';
    const rows = section.items || section.days || [];
    const rowsHtml = rows
      .map(
        (row) => `
        <div class="program-row ${options.isDate ? 'program-row--date' : ''}">
          <span class="program-time ${options.isDate ? 'trip-date' : ''}">${escapeHtml(row.time || row.date)}</span>
          <div class="program-row-body">
            <h4>${escapeHtml(row.title)}${row.key && section.keyLabel ? ` <span class="program-key">${escapeHtml(section.keyLabel)}</span>` : ''}</h4>
            <p>${escapeHtml(row.desc)}</p>
            ${(row.links || []).length ? `<p class="program-links">${row.links.map((l) => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">📍 ${escapeHtml(l.label)}</a>`).join('')}</p>` : ''}
          </div>
        </div>
      `
      )
      .join('');

    const checklist = section.checklist;
    const checklistHtml = checklist
      ? `<div class="trip-checklist">
          <p class="trip-stay-label">${escapeHtml(checklist.label)}</p>
          <ul>${checklist.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        </div>`
      : '';

    const calBtnHtml =
      section.icsEvent && section.addToCalendar
        ? `<div class="trip-actions"><button type="button" class="btn btn-outline" id="hoian-ics-btn">${escapeHtml(section.addToCalendar)}</button></div>`
        : '';

    const stay = section.stay;
    const stayHtml = stay
      ? `<div class="trip-stay">
          <p class="trip-stay-label">${escapeHtml(stay.label)}</p>
          <p class="trip-stay-name">${escapeHtml(stay.name)}</p>
          <p class="trip-stay-address">${escapeHtml(stay.address)}</p>
          <div class="trip-actions">
            <a href="${escapeHtml(stay.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${escapeHtml(stay.mapBtn)}</a>
          </div>
        </div>`
      : '';

    const footerNoteHtml = section.tentative
      ? `<p class="trip-tentative">${escapeHtml(section.tentative)}</p>`
      : '';

    return `
      <details class="trip-card ${options.extraClass || ''}">
        <summary class="trip-summary">
          <span class="trip-summary-text">
            <span class="program-eyebrow">${escapeHtml(section.eyebrow)}</span>
            <span class="trip-title">${escapeHtml(section.title)}</span>
          </span>
          <span class="trip-toggle">
            <span class="trip-toggle-open">${escapeHtml(section.expandLabel)}</span>
            <span class="trip-toggle-close">${escapeHtml(section.collapseLabel)}</span>
            <span class="trip-chevron" aria-hidden="true">⌄</span>
          </span>
        </summary>
        <div class="trip-body">
          <p class="trip-note">${escapeHtml(section.note)}</p>
          ${stayHtml}
          ${calBtnHtml}
          <div class="program-list">${rowsHtml}</div>
          ${checklistHtml}
          ${footerNoteHtml}
        </div>
      </details>
    `;
  }

  function renderSchedule() {
    const sched = t().schedule;
    const ev = sched.event;
    const container = $('#schedule-program');
    if (!container || !ev) return;

    const pillsHtml = (sched.pills || [])
      .map((pill) => `<span class="program-pill">${escapeHtml(pill)}</span>`)
      .join('');

    const rowsHtml = (sched.program || [])
      .map(
        (item) => `
        <div class="program-row">
          <span class="program-time">${escapeHtml(item.time)}</span>
          <div class="program-row-body">
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.desc)}</p>
          </div>
        </div>
      `
      )
      .join('');

    const noteHtml = sched.arrivalNote
      ? `<p class="program-note">${escapeHtml(sched.arrivalNote)}</p>`
      : '';

    container.innerHTML = `
      ${renderCollapsibleProgramCard(sched.morning, { isDate: false, extraClass: 'trip-card--top' })}
      <div class="program-paper">
        <div class="program-inner">
          <p class="program-eyebrow">${escapeHtml(sched.eyebrow)}</p>
          <h2 class="program-title">${escapeHtml(sched.heading)}</h2>
          <p class="program-venue-line">${escapeHtml(sched.venueLine)}</p>
          <div class="program-pills">${pillsHtml}</div>
          <div class="program-actions">
            <a href="${escapeHtml(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${escapeHtml(sched.mapBtn)}</a>
            <button type="button" class="btn btn-primary" id="schedule-ics-btn">${escapeHtml(sched.addToCalendar)}</button>
          </div>
          <div class="program-list">${rowsHtml}</div>
          ${noteHtml}
        </div>
      </div>
      ${renderCollapsibleProgramCard(sched.hoian, { isDate: true })}
    `;

    const icsBtn = $('#schedule-ics-btn', container);
    if (icsBtn) {
      icsBtn.addEventListener('click', () => downloadICS(ev));
    }
  }

  // --------------------------------------------------------------------------
  // TRAVEL & INTERACTIVE SAIGON MAP
  // --------------------------------------------------------------------------
  function buildPopupHtml(pin) {
    const openLabel = t().travel.openInMaps;
    return `
      <div class="map-popup">
        <span class="map-popup-tag">${escapeHtml(pin.tag[state.lang] || pin.tag.en)}</span>
        <h4>${escapeHtml(pin.label[state.lang] || pin.label.en)}</h4>
        <p class="map-popup-address">${escapeHtml(pin.address)}</p>
        <p>${escapeHtml(pin.note[state.lang] || pin.note.en)}</p>
        <a class="map-popup-link" href="${escapeHtml(pin.mapsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(openLabel)} →</a>
      </div>
    `;
  }

  function initSaigonMap() {
    const mapContainer = $('#saigon-map');
    if (!mapContainer) return;

    if (typeof window.L === 'undefined') {
      // Graceful offline fallback if CDN isn't reachable
      mapContainer.style.height = 'auto';
      mapContainer.style.padding = '20px';
      mapContainer.innerHTML = DATA.mapPins
        .map(
          (pin) => `
          <p style="margin:8px 0;">
            <strong>${escapeHtml(pin.label[state.lang])}</strong> — ${escapeHtml(pin.address)}
            (<a href="${escapeHtml(pin.mapsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t().travel.openInMaps)}</a>)
          </p>
        `
        )
        .join('');
      return;
    }

    if (!state.map) {
      state.map = window.L.map('saigon-map', {
        center: [10.804, 106.7007],
        zoom: 12,
        scrollWheelZoom: false
      });

      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(state.map);

      DATA.mapPins.forEach((pin) => {
        const iconSymbol = pin.type === 'venue' ? '★' : pin.type === 'airport' ? '✈' : '●';
        const iconSize = pin.type === 'venue' ? 34 : 28;
        const icon = window.L.divIcon({
          className: '',
          html: `<div class="custom-pin custom-pin--${pin.type}" style="width:${iconSize}px;height:${iconSize}px;">${iconSymbol}</div>`,
          iconSize: [iconSize, iconSize],
          iconAnchor: [iconSize / 2, iconSize / 2],
          popupAnchor: [0, -iconSize / 2]
        });

        const marker = window.L.marker([pin.lat, pin.lng], { icon }).addTo(state.map);
        marker.bindPopup(buildPopupHtml(pin), {
          maxWidth: 280,
          autoPan: true,
          autoPanPaddingTopLeft: [24, 36],
          autoPanPaddingBottomRight: [24, 24]
        });
        marker.on('click', () => {
          state.activePinId = pin.id;
          highlightActiveMapPill();
        });
        state.mapMarkers[pin.id] = marker;
      });

      // Open GEM Center popup on initial load with comfortable top margin
      if (state.mapMarkers['gem-center']) {
        state.mapMarkers['gem-center'].openPopup();
      }
    } else {
      // Refresh popup content on language switch
      DATA.mapPins.forEach((pin) => {
        const marker = state.mapMarkers[pin.id];
        if (marker) {
          marker.setPopupContent(buildPopupHtml(pin));
        }
      });
    }
  }

  function highlightActiveMapPill() {
    $$('.map-pill').forEach((btn) => {
      const active = btn.dataset.pinId === state.activePinId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderTravel() {
    const travel = t().travel;
    $('#travel-eyebrow').textContent = travel.eyebrow;
    $('#travel-heading').textContent = travel.heading;
    $('#map-title').textContent = travel.mapTitle;
    $('#map-subtitle').textContent = travel.mapSubtitle;

    const pillsEl = $('#map-pills');
    pillsEl.innerHTML = DATA.mapPins
      .map(
        (pin) => `
        <button type="button" class="map-pill ${pin.id === state.activePinId ? 'is-active' : ''}" data-pin-id="${escapeHtml(pin.id)}" role="tab" aria-selected="${pin.id === state.activePinId}">
          ${escapeHtml(pin.label[state.lang] || pin.label.en)}
        </button>
      `
      )
      .join('');

    $$('.map-pill', pillsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const pin = DATA.mapPins.find((p) => p.id === btn.dataset.pinId);
        if (!pin) return;
        state.activePinId = pin.id;
        highlightActiveMapPill();
        if (state.map && state.mapMarkers[pin.id]) {
          const targetZoom = pin.type === 'venue' ? 14 : 13;
          const latOffset = pin.type === 'venue' ? 0.0055 : 0.011;
          state.map.flyTo([pin.lat + latOffset, pin.lng], targetZoom, { duration: 0.65 });
          state.mapMarkers[pin.id].openPopup();
        }
      });
    });

    if (state.activePage === 'travel') {
      initSaigonMap();
    } else if (state.map) {
      // Refresh already-initialized popups on language switch
      DATA.mapPins.forEach((pin) => {
        const marker = state.mapMarkers[pin.id];
        if (marker) marker.setPopupContent(buildPopupHtml(pin));
      });
    }

    $('#travel-list').innerHTML = travel.sections
      .map(
        (sec) => `
        <article class="split-card">
          <div class="split-left">
            <span class="split-category">${escapeHtml(sec.category)}</span>
            <h3 class="split-heading">${escapeHtml(sec.heading)}</h3>
          </div>
          <div class="split-divider" aria-hidden="true"></div>
          <div class="split-right">
            ${sec.paragraphs.map((p) => `<p>${p}</p>`).join('')}
            ${sec.callout ? `<div class="travel-callout">${escapeHtml(sec.callout)}</div>` : ''}
          </div>
        </article>
      `
      )
      .join('');
  }

  // --------------------------------------------------------------------------
  // STANDALONE REGISTRY & PAYMENT MODAL (Venmo)
  // --------------------------------------------------------------------------
  function renderRegistry() {
    const reg = t().registry;
    $('#registry-eyebrow').textContent = reg.eyebrow;
    $('#registry-heading').textContent = reg.heading;
    $('#registry-intro').textContent = reg.intro;
    $('#filter-all').textContent = reg.filters.all;
    $('#filter-available').textContent = reg.filters.available;
    $('#filter-purchased').textContent = reg.filters.purchased;

    const filtered = DATA.registryItems.filter((item) => {
      if (state.registryFilter === 'all') return true;
      return item.status === state.registryFilter;
    });

    const grid = $('#registry-grid');
    grid.innerHTML = filtered
      .map((item) => {
        const isPurchased = item.status === 'purchased' || item.raised >= item.goal;
        const pct = Math.min(100, Math.round((item.raised / item.goal) * 100));
        const remaining = Math.max(0, item.goal - item.raised);
        const title = item.title[state.lang] || item.title.en;
        const subtitle = item.subtitle[state.lang] || item.subtitle.en;

        return `
          <article class="registry-card ${isPurchased ? 'is-purchased' : ''}">
            <div class="registry-img-wrap">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(title)}" loading="lazy" />
              <span class="registry-badge ${isPurchased ? 'registry-badge--purchased' : ''}">
                ${escapeHtml(isPurchased ? reg.badges.purchased : reg.badges.groupGift)}
              </span>
            </div>
            <h3 class="registry-title">${escapeHtml(title)}</h3>
            <p class="registry-subtitle">${escapeHtml(subtitle)}</p>
            <div class="registry-meta">
              <span>${escapeHtml(reg.cashFundLabel)}</span>
              <strong>${formatUSD(item.goal)}</strong>
            </div>
            <div class="registry-progress" aria-label="${pct}% funded">
              <div class="registry-progress-fill" style="width: ${pct}%"></div>
            </div>
            <p class="registry-remaining">
              ${isPurchased ? escapeHtml(reg.fundedLabel) : `${escapeHtml(reg.stillNeeds)} ${formatUSD(remaining)}`}
            </p>
            ${
              isPurchased
                ? `<button type="button" class="btn btn-outline registry-btn" disabled>${escapeHtml(reg.badges.purchased)}</button>`
                : `<button type="button" class="btn btn-primary registry-btn" data-fund-id="${escapeHtml(item.id)}">${escapeHtml(reg.contributeBtn)}</button>`
            }
          </article>
        `;
      })
      .join('');

    $$('[data-fund-id]', grid).forEach((btn) => {
      btn.addEventListener('click', () => openGiftModal(btn.dataset.fundId));
    });
  }

  function copyToClipboard(text, buttonEl) {
    const copiedLabel = t().registry.modal.copiedBtn;
    const defaultLabel = t().registry.modal.copyBtn;

    const finish = () => {
      buttonEl.textContent = copiedLabel;
      window.setTimeout(() => {
        buttonEl.textContent = defaultLabel;
      }, 1600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(finish).catch(() => fallbackCopy(text, finish));
    } else {
      fallbackCopy(text, finish);
    }
  }

  function fallbackCopy(text, cb) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } catch (_) {
      // ignore
    }
    area.remove();
    cb();
  }

  function renderPaymentPanel() {
    const panel = $('#payment-panel');
    const fund = DATA.registryItems.find((i) => i.id === state.activeFundId);
    if (!fund) return;

    const m = t().registry.modal;
    const venmo = DATA.config.payments.venmo;
    const fundTitle = fund.title[state.lang] || fund.title.en;
    const amountVal = Number(state.giftAmount) > 0 ? Number(state.giftAmount) : '';

    const qrBlock = venmo.qrImage
      ? `<div class="qr-box"><img src="${escapeHtml(venmo.qrImage)}" alt="Venmo QR Code" /></div>`
      : '';

    const cleanHandle = venmo.handle.replace(/^@/, '');
    const memo = `Minh & Thy Wedding - ${fundTitle}`;
    const venmoUrl = `https://venmo.com/${encodeURIComponent(cleanHandle)}?txn=pay${amountVal ? `&amount=${encodeURIComponent(amountVal)}` : ''}&note=${encodeURIComponent(memo)}`;

    panel.innerHTML = `
      <div class="pay-row">
        <div><span class="pay-key">${escapeHtml(m.venmoHandle)}</span><span class="pay-val">${escapeHtml(venmo.handle)}</span></div>
        <button type="button" class="copy-btn" data-copy="${escapeHtml(venmo.handle)}">${escapeHtml(m.copyBtn)}</button>
      </div>
      <div class="pay-row">
        <div><span class="pay-key">${escapeHtml(m.venmoName)}</span><span class="pay-val">${escapeHtml(venmo.displayName)}</span></div>
      </div>
      <div class="pay-row">
        <div><span class="pay-key">${escapeHtml(m.transferMemo)}</span><span class="pay-val">${escapeHtml(memo)}</span></div>
        <button type="button" class="copy-btn" data-copy="${escapeHtml(memo)}">${escapeHtml(m.copyBtn)}</button>
      </div>
      ${qrBlock}
      <div class="pay-cta-wrap">
        <a href="${venmoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${escapeHtml(m.openVenmo)}</a>
      </div>
    `;

    $$('.copy-btn', panel).forEach((btn) => {
      btn.addEventListener('click', () => copyToClipboard(btn.dataset.copy, btn));
    });
  }

  function openGiftModal(fundId) {
    const fund = DATA.registryItems.find((i) => i.id === fundId);
    if (!fund) return;
    state.activeFundId = fundId;

    const m = t().registry.modal;
    $('#gift-modal-prefix').textContent = m.titlePrefix;
    $('#gift-modal-title').textContent = fund.title[state.lang] || fund.title.en;
    $('#gift-modal-subtitle').textContent = m.subtitle;
    $('#gift-amount-label').textContent = m.suggestedAmount;

    renderPaymentPanel();
    $('#gift-modal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeGiftModal() {
    $('#gift-modal').hidden = true;
    document.body.style.overflow = '';
  }

  function bindRegistryControls() {
    $$('.filter-pill', $('#registry-filters')).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.registryFilter = btn.dataset.filter;
        $$('.filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderRegistry();
      });
    });

    $('#gift-modal-close').addEventListener('click', closeGiftModal);
    $('#gift-modal').addEventListener('click', (e) => {
      if (e.target.id === 'gift-modal') closeGiftModal();
    });

    const customInput = $('#gift-custom-amount');
    $$('.amount-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.giftAmount = Number(chip.dataset.amount);
        customInput.value = '';
        $$('.amount-chip').forEach((c) => c.classList.toggle('is-active', c === chip));
        renderPaymentPanel();
      });
    });

    customInput.addEventListener('input', () => {
      $$('.amount-chip').forEach((c) => c.classList.remove('is-active'));
      state.giftAmount = Number(customInput.value) || 0;
      renderPaymentPanel();
    });
  }

  // --------------------------------------------------------------------------
  // FAQs
  // --------------------------------------------------------------------------
  function renderFaqParagraph(p) {
    if (typeof p === 'string') return `<p>${escapeHtml(p)}</p>`;
    const lead = p.lead ? `<strong>${escapeHtml(p.lead)}</strong> ` : '';
    const text = p.text ? escapeHtml(p.text) : '';
    const link =
      p.link && /^https:\/\//.test(p.link.url)
        ? `<a href="${escapeHtml(p.link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.link.text)}</a>`
        : '';
    const after = p.after ? escapeHtml(p.after) : '';
    return `<p>${lead}${text}${link}${after}</p>`;
  }

  function renderFaqs() {
    const faqs = t().faqs;
    $('#faqs-eyebrow').textContent = faqs.eyebrow;
    $('#faqs-heading').textContent = faqs.heading;

    $('#faqs-list').innerHTML = faqs.items
      .map(
        (item, idx) => `
        <article class="split-card">
          <div class="split-left">
            <span class="split-category">Q${String(idx + 1).padStart(2, '0')}</span>
            <h3 class="split-heading">${escapeHtml(item.q)}</h3>
          </div>
          <div class="split-divider" aria-hidden="true"></div>
          <div class="split-right">
            ${item.a.map(renderFaqParagraph).join('')}
            ${item.callout ? `<div class="travel-callout">${escapeHtml(item.callout)}</div>` : ''}
          </div>
        </article>
      `
      )
      .join('');
  }

  // --------------------------------------------------------------------------
  // STANDALONE RSVP FORM
  // --------------------------------------------------------------------------
  function renderRsvpLabels() {
    const r = t().rsvp;
    $('#rsvp-eyebrow').textContent = r.eyebrow;
    $('#rsvp-heading').textContent = r.heading;
    $('#rsvp-intro').textContent = r.intro;

    $('#lbl-fullName').textContent = r.labels.fullName;
    $('#rsvp-name').placeholder = r.labels.fullNamePlaceholder;
    $('#lbl-contact').textContent = r.labels.contact;
    $('#rsvp-contact').placeholder = r.labels.contactPlaceholder;
    $('#lbl-attending').textContent = r.labels.attending;
    $('#lbl-accept').textContent = r.labels.accept;
    $('#lbl-decline').textContent = r.labels.decline;
    $('#lbl-partySize').textContent = r.labels.partySize;
    $('#lbl-guestNames').textContent = r.labels.guestNames;
    $('#rsvp-guest-names').placeholder = r.labels.guestNamesPlaceholder;
    $('#lbl-dietary').textContent = r.labels.dietary;
    $('#rsvp-dietary').placeholder = r.labels.dietaryPlaceholder;
    $('#rsvp-submit').textContent = r.labels.submit;
    $('#rsvp-email-fallback').textContent = r.messages.emailFallbackBtn;
    $('#rsvp-reset-btn').textContent = r.messages.resetBtn;
  }

  function buildRsvpMailto(payload) {
    const email = (DATA.config.rsvp.email || '').trim();
    const subject = encodeURIComponent(`Wedding RSVP — ${payload.fullName} (${payload.attending})`);
    const body = encodeURIComponent(
      [
        `Name: ${payload.fullName}`,
        `Email: ${payload.contact}`,
        `Response: ${payload.attending}`,
        `Party Size: ${payload.partySize}`,
        payload.guestNames ? `Additional Guests: ${payload.guestNames}` : '',
        payload.events ? `Events: ${payload.events}` : '',
        payload.dietary ? `Dietary Notes: ${payload.dietary}` : ''
      ]
        .filter(Boolean)
        .join('\n')
    );
    return `mailto:${email}?subject=${subject}&body=${body}`;
  }

  function bindRsvpForm() {
    const form = $('#rsvp-form');
    const detailsBox = $('#attending-details');
    const errEl = $('#rsvp-error');
    const mailFallbackBtn = $('#rsvp-email-fallback');
    const submitBtn = $('#rsvp-submit');
    const successBox = $('#rsvp-success');

    $$('input[name="attending"]', form).forEach((radio) => {
      radio.addEventListener('change', () => {
        detailsBox.hidden = radio.value === 'no' && radio.checked;
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.hidden = true;
      mailFallbackBtn.hidden = true;

      const r = t().rsvp;
      const fullName = $('#rsvp-name').value.trim();
      const contact = $('#rsvp-contact').value.trim();
      const attendingEl = $('input[name="attending"]:checked', form);

      if (!fullName || !contact || !attendingEl) {
        errEl.textContent = r.messages.validation;
        errEl.hidden = false;
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        errEl.textContent = r.messages.invalidEmail;
        errEl.hidden = false;
        $('#rsvp-contact').focus();
        return;
      }

      const isAttending = attendingEl.value === 'yes';
      const attending = isAttending ? 'Joyfully Accepts' : 'Regretfully Declines';

      const payload = {
        fullName,
        contact,
        attending,
        partySize: isAttending ? $('#rsvp-party-size').value : '0',
        guestNames: isAttending ? $('#rsvp-guest-names').value.trim() : '',
        events: isAttending ? 'Wedding Reception at GEM Center (6:00 PM – 10:00 PM)' : '',
        dietary: isAttending ? $('#rsvp-dietary').value.trim() : ''
      };

      const emailPayload = {
        'Full Name': payload.fullName,
        Email: payload.contact,
        Response: payload.attending,
        'Party Size': payload.partySize,
        'Additional Guests': payload.guestNames || '—',
        Events: payload.events || '—',
        'Dietary Notes': payload.dietary || '—',
        Language: state.lang.toUpperCase(),
        _subject: `Wedding RSVP — ${payload.fullName} (${payload.attending})`,
        _template: 'table',
        _captcha: 'false',
        _honey: ''
      };

      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        emailPayload.email = contact;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = r.labels.submitting;

      const endpoint = (DATA.config.rsvp.endpoint || '').trim();

      try {
        if (!endpoint) throw new Error('No endpoint configured');

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(emailPayload)
        });
        const result = await res.json().catch(() => ({}));

        if (result && typeof result.message === 'string' && /activat/i.test(result.message)) {
          errEl.textContent = result.message;
          errEl.hidden = false;
          return;
        }

        if (!res.ok || result.success === false || result.success === 'false') {
          throw new Error(result.message || 'Submission failed');
        }

        showRsvpSuccess(r.messages.successLive.replace('{name}', fullName));
      } catch (_) {
        errEl.textContent = r.messages.error;
        errEl.hidden = false;
        if (DATA.config.rsvp.email) {
          mailFallbackBtn.href = buildRsvpMailto(payload);
          mailFallbackBtn.hidden = false;
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = r.labels.submit;
      }
    });

    $('#rsvp-reset-btn').addEventListener('click', () => {
      form.reset();
      detailsBox.hidden = false;
      errEl.hidden = true;
      mailFallbackBtn.hidden = true;
      successBox.hidden = true;
      form.hidden = false;
      renderRsvpLabels();
    });
  }

  function showRsvpSuccess(message) {
    $('#rsvp-form').hidden = true;
    $('#rsvp-success').hidden = false;
    $('#rsvp-success-msg').textContent = message;
  }

  // --------------------------------------------------------------------------
  // NAVIGATION, SCROLLSPY & LANGUAGE TOGGLE
  // --------------------------------------------------------------------------
  function renderStaticShell() {
    const copy = t();
    document.documentElement.lang = state.lang;
    document.title = copy.pageTitle;

    $('#site-title').textContent = copy.siteTitle;

    $$('.nav-link').forEach((link) => {
      const key = link.dataset.nav;
      if (copy.nav[key]) link.textContent = copy.nav[key];
    });

    $('#hero-eyebrow').textContent = copy.hero.eyebrow;
    $('#hero-bride').textContent = copy.hero.bride;
    $('#hero-and').textContent = copy.hero.and;
    $('#hero-groom').textContent = copy.hero.groom;
    $('#hero-date').textContent = copy.hero.date;
    $('#hero-location').textContent = copy.hero.location;
    $('#hero-cta').textContent = copy.hero.cta;

    $$('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderAll() {
    renderStaticShell();
    renderHeroSlides();
    updateCountdown();
    renderSchedule();
    renderTravel();
    renderRegistry();
    renderFaqs();
    renderRsvpLabels();
  }

  function getPageFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    return VALID_PAGES.includes(raw) ? raw : 'home';
  }

  function navigateTo(pageId, options = {}) {
    const { updateHash = true, scrollTop = true } = options;
    const targetPage = VALID_PAGES.includes(pageId) ? pageId : 'home';
    state.activePage = targetPage;

    $$('main > section.page-view').forEach((sec) => {
      sec.classList.toggle('is-active', sec.id === targetPage);
    });

    $$('.nav-link').forEach((link) => {
      const active = link.dataset.nav === targetPage;
      link.classList.toggle('is-active', active);
      link.setAttribute('aria-current', active ? 'page' : 'false');
    });

    if (updateHash) {
      const desiredHash = targetPage === 'home' ? '#home' : `#${targetPage}`;
      if (window.location.hash !== desiredHash) {
        window.history.pushState(null, '', desiredHash);
      }
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (targetPage === 'home') {
      startHeroAutoplay();
    } else {
      stopHeroAutoplay();
    }

    if (targetPage === 'travel') {
      window.requestAnimationFrame(() => {
        initSaigonMap();
        if (state.map) {
          state.map.invalidateSize();
          const activePin = DATA.mapPins.find((p) => p.id === state.activePinId) || DATA.mapPins[0];
          if (activePin && state.mapMarkers[activePin.id]) {
            state.map.setView([activePin.lat + 0.012, activePin.lng], 12, { animate: false });
            state.mapMarkers[activePin.id].openPopup();
          }
        }
      });
    }
  }

  // The reception game stays hidden until after the wedding: the "Games" nav
  // link appears automatically from Dec 26, 2026 (00:00 in Vietnam, UTC+7).
  const GAMES_PUBLIC_FROM = Date.UTC(2026, 11, 25, 17, 0, 0);

  function showGamesLinkIfTime() {
    const link = $('#nav-games');
    if (!link) return;
    const preview = new URLSearchParams(window.location.search).get('showgames') === '1';
    link.hidden = !preview && Date.now() < GAMES_PUBLIC_FROM;
  }

  function bindNavigation() {
    showGamesLinkIfTime();
    const header = $('#site-header');
    const nav = $('#main-nav');
    const menuBtn = $('#mobile-menu-btn');

    window.addEventListener(
      'scroll',
      () => {
        header.classList.toggle('is-scrolled', window.scrollY > 24);
      },
      { passive: true }
    );

    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    // Intercept internal page links (#home, #schedule, #travel, #registry, #faqs, #rsvp)
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const targetId = link.getAttribute('href').slice(1).toLowerCase();
      if (targetId === 'top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (!VALID_PAGES.includes(targetId)) return;
      e.preventDefault();
      nav.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      navigateTo(targetId, { updateHash: true, scrollTop: true });
    });

    window.addEventListener('hashchange', () => {
      navigateTo(getPageFromHash(), { updateHash: false, scrollTop: true });
    });

    window.addEventListener('popstate', () => {
      navigateTo(getPageFromHash(), { updateHash: false, scrollTop: true });
    });

    // Language toggle buttons
    $$('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang;
        if (nextLang === state.lang) return;
        state.lang = nextLang;
        localStorage.setItem('minhThyLang', nextLang);
        renderAll();
      });
    });

    // Global keyboard shortcut for gift modal
    document.addEventListener('keydown', (e) => {
      if (!$('#gift-modal').hidden && e.key === 'Escape') {
        closeGiftModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // BOOT
  // --------------------------------------------------------------------------
  function init() {
    state.activePage = getPageFromHash();
    renderAll();
    bindNavigation();
    bindHeroControls();
    bindRegistryControls();
    bindRsvpForm();
    navigateTo(state.activePage, { updateHash: false, scrollTop: false });
    window.setInterval(updateCountdown, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
