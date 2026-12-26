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
    mapLayerGroup: null,
    mapMarkers: {},
    travelCity: 'saigon',
    travelCategory: 'all',
    activePinId: 'sg-gem-center'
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

  // Schedule parts that are over fold up by themselves. `endsAt` in js/data.js
  // is when a part ends, in Vietnam time (+07:00).
  function isPast(item) {
    return Boolean(item && item.endsAt) && Date.now() >= Date.parse(item.endsAt);
  }

  // Trip days as a timeline (same idea as the GameDay app): one band per day,
  // one card per event. Finished days start folded.
  function renderTripDays(section) {
    return `<div class="tl">${section.days
      .map(
        (day) => `
        <details class="tl-day"${isPast(day) ? '' : ' open'}>
          <summary class="tl-band">
            <span><span class="tl-band-date">${escapeHtml(day.date)}</span> <span class="tl-band-title">${escapeHtml(day.title)}</span></span>
            <span class="tl-chevron" aria-hidden="true">⌄</span>
          </summary>
          ${day.times
            .map(
              (x) => `
          <div class="tl-card" data-start="${escapeHtml(x.startsAt)}" data-end="${escapeHtml(x.endsAt)}">
            <span class="tl-time">${escapeHtml(x.time)}</span>
            <div>
              <h4 class="tl-title">${escapeHtml(x.title)} <span class="tl-tag" data-now="${escapeHtml(section.nowLabel)}" data-next="${escapeHtml(section.nextLabel)}" hidden></span></h4>
              <p class="tl-text">${escapeHtml(x.text)}${x.mapsUrl ? ` · <a href="${escapeHtml(x.mapsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(x.mapLabel)}</a>` : ''}</p>
            </div>
          </div>`
            )
            .join('')}
        </details>`
      )
      .join('')}</div>`;
  }

  // Marks what's on now (or next) and shrinks what's over; runs every minute.
  function updateTimeline() {
    const now = Date.now();
    const cards = $$('.tl-card');
    const at = (card, key) => Date.parse(card.dataset[key]);
    const live = cards.find((c) => at(c, 'start') <= now && now < at(c, 'end'));
    const next = live ? null : cards.find((c) => at(c, 'start') > now);
    cards.forEach((card) => {
      const tag = $('.tl-tag', card);
      card.classList.toggle('is-past', at(card, 'end') <= now);
      card.classList.toggle('is-now', card === live);
      tag.hidden = card !== live && card !== next;
      tag.textContent = card === live ? tag.dataset.now : card === next ? tag.dataset.next : '';
    });
  }

  function renderCollapsibleProgramCard(section, options = {}) {
    if (!section) return '';
    const rows = section.items || [];
    const rowsHtml = rows
      .map((row) => `
        <div class="program-row ${options.isDate ? 'program-row--date' : ''}">
          <span class="program-time ${options.isDate ? 'trip-date' : ''}">${escapeHtml(row.time || row.date)}</span>
          <div class="program-row-body">
            <h4>${escapeHtml(row.title)}${row.key && section.keyLabel ? ` <span class="program-key">${escapeHtml(section.keyLabel)}</span>` : ''}</h4>
            <p>${escapeHtml(row.desc)}</p>
            ${(row.links || []).length ? `<p class="program-links">${row.links.map((l) => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.icon || '📍')} ${escapeHtml(l.label)}</a>`).join('')}</p>` : ''}
          </div>
        </div>
      `)
      .join('');

    const checklist = section.checklist;
    const checklistHtml = checklist
      ? `<div class="trip-checklist">
          <p class="trip-stay-label">${escapeHtml(checklist.label)}</p>
          ${checklist.groups
            ? checklist.groups.map((g) => `<details class="info-group"><summary class="tl-band"><span class="tl-band-date">${escapeHtml(g.title)}</span><span class="tl-chevron" aria-hidden="true">⌄</span></summary>
          <dl class="info-list">${g.items.map((i) => `<div><dt>${escapeHtml(i.name)}</dt><dd>${escapeHtml(i.text)}</dd></div>`).join('')}</dl></details>`).join('')
            : `<ul>${checklist.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`}
        </div>`
      : '';

    const calBtnHtml =
      section.icsEvent && section.addToCalendar
        ? `<div class="trip-actions"><button type="button" class="btn btn-outline" id="hoian-ics-btn">${escapeHtml(section.addToCalendar)}</button></div>`
        : '';

    const stay = section.stay;
    const stayExtraLinksHtml =
      stay && (stay.extraLinks || []).length
        ? stay.extraLinks
            .map(
              (l) =>
                `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${escapeHtml(l.label)}</a>`
            )
            .join('')
        : '';
    const stayHtml = stay
      ? `<div class="trip-stay${section.days ? ' trip-stay--compact' : ''}">
          <p class="trip-stay-label">${escapeHtml(stay.label)}</p>
          <p class="trip-stay-name">${escapeHtml(stay.name)}</p>
          <p class="trip-stay-address">${escapeHtml(stay.address)}</p>
          <div class="trip-actions">
            <a href="${escapeHtml(stay.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${escapeHtml(stay.mapBtn)}</a>
            ${stayExtraLinksHtml}
          </div>
        </div>`
      : '';

    const footerNoteHtml = section.tentative
      ? `<p class="trip-tentative">${escapeHtml(section.tentative)}</p>`
      : '';

    return `
      <details class="trip-card ${options.extraClass || ''}"${options.open ? ' open' : ''}>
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
          ${section.days ? renderTripDays(section) : `<div class="program-list">${rowsHtml}</div>`}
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

    const receptionBodyHtml = `
          <p class="program-venue-line">${escapeHtml(sched.venueLine)}</p>
          <div class="program-pills">${pillsHtml}</div>
          <div class="program-actions">
            <a href="${escapeHtml(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${escapeHtml(sched.mapBtn)}</a>
            <button type="button" class="btn btn-primary" id="schedule-ics-btn">${escapeHtml(sched.addToCalendar)}</button>
          </div>
          <div class="program-list">${rowsHtml}</div>
          ${noteHtml}`;

    const receptionHtml = isPast(sched)
      ? `
      <details class="trip-card trip-card--reception">
        <summary class="trip-summary">
          <span class="trip-summary-text">
            <span class="program-eyebrow">${escapeHtml(sched.eyebrow)}</span>
            <span class="trip-title">${escapeHtml(sched.heading)}</span>
          </span>
          <span class="trip-toggle">
            <span class="trip-toggle-open">${escapeHtml(sched.hoian.expandLabel)}</span>
            <span class="trip-toggle-close">${escapeHtml(sched.hoian.collapseLabel)}</span>
            <span class="trip-chevron" aria-hidden="true">⌄</span>
          </span>
        </summary>
        <div class="trip-body">${receptionBodyHtml}
        </div>
      </details>`
      : `
      <div class="program-paper">
        <div class="program-inner">
          <p class="program-eyebrow">${escapeHtml(sched.eyebrow)}</p>
          <h2 class="program-title">${escapeHtml(sched.heading)}</h2>${receptionBodyHtml}
        </div>
      </div>`;

    container.innerHTML = `
      ${renderCollapsibleProgramCard(sched.wednesday, { isDate: false, extraClass: 'trip-card--top' })}
      ${renderCollapsibleProgramCard(sched.morning, { isDate: false, extraClass: 'trip-card--top' })}
      ${receptionHtml}
      ${renderCollapsibleProgramCard(sched.hoian, { isDate: true, open: !isPast(sched.hoian) })}
    `;

    updateTimeline();

    const icsBtn = $('#schedule-ics-btn', container);
    if (icsBtn) {
      icsBtn.addEventListener('click', () => downloadICS(ev));
    }
  }

  // --------------------------------------------------------------------------
  // TRAVEL & 3-CITY INTERACTIVE VIETNAM MAP (SÀI GÒN · HỘI AN · HÀ NỘI)
  // --------------------------------------------------------------------------
  function getActiveTravelCity() {
    const cities = DATA.travelCities || [];
    return cities.find((c) => c.id === state.travelCity) || cities[0];
  }

  function getFilteredTravelPlaces(city) {
    if (!city) return [];
    if (state.travelCategory === 'all') return city.places;
    return city.places.filter((p) => p.cat === state.travelCategory);
  }

  function locText(field) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[state.lang] || field.en || '';
  }

  const PIN_ICONS = {
    venue:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2.4l2.85 6.06 6.65.94-4.82 4.68 1.15 6.62L12 17.56 6.17 20.7l1.15-6.62L2.5 9.4l6.65-.94z"/></svg>',
    sight:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V10"/><path d="M9 21V10"/><path d="M15 21V10"/><path d="M19 21V10"/><path d="M2 10l10-7 10 7z"/></svg>',
    food:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><path d="M6 2v3"/><path d="M10 2v3"/><path d="M14 2v3"/></svg>',
    activity:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    gaming:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="13" r="0.8" fill="currentColor"/><circle cx="17.5" cy="11" r="0.8" fill="currentColor"/><path d="M17.32 5H6.68a4 4 0 0 0-3.98 3.59l-.68 6.46A3 3 0 0 0 5 18.4a2.8 2.8 0 0 0 2.3-1.2l1.1-1.6a1.5 1.5 0 0 1 1.24-.6h4.72a1.5 1.5 0 0 1 1.24.6l1.1 1.6A2.8 2.8 0 0 0 19 18.4a3 3 0 0 0 2.98-3.35l-.68-6.46A4 4 0 0 0 17.32 5z"/></svg>'
  };

  function getPinIconSvg(type) {
    return PIN_ICONS[type] || PIN_ICONS.sight;
  }

  function isMobileViewport() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 640px)').matches;
  }

  function renderTravelSpotlight(pin) {
    const slot = $('#travel-spotlight');
    if (!slot) return;
    if (!pin) {
      slot.innerHTML = '';
      slot.hidden = true;
      return;
    }
    slot.hidden = false;
    const travel = t().travel;
    const tipText = locText(pin.tip);
    slot.innerHTML = `
      <div class="travel-spotlight-main">
        <div class="travel-place-pin custom-pin custom-pin--${escapeHtml(pin.type)}" aria-hidden="true">${getPinIconSvg(pin.type)}</div>
        <div class="travel-spotlight-body">
          <div class="travel-place-meta">
            <span class="travel-place-cat">${escapeHtml(locText(pin.tag))} · ${escapeHtml(locText(pin.area))} · ${escapeHtml(locText(pin.duration))}</span>
            ${pin.pick ? `<span class="travel-pick-badge">${escapeHtml(travel.pickBadge)}</span>` : ''}
          </div>
          <h4 class="travel-spotlight-title">${escapeHtml(locText(pin.title))}</h4>
          <p class="travel-spotlight-desc">${escapeHtml(locText(pin.desc))}</p>
          ${tipText ? `<p class="travel-spotlight-tip"><strong>${escapeHtml(travel.tipPrefix)}</strong> ${escapeHtml(tipText)}</p>` : ''}
        </div>
      </div>
      <a class="btn btn-primary travel-spotlight-cta" href="${escapeHtml(pin.mapsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(travel.openInMaps)} →</a>
    `;
  }

  function syncTravelMap(options = {}) {
    const { fit = false, animate = false, openActiveTooltip = false } = options;
    const mapContainer = $('#saigon-map');
    const city = getActiveTravelCity();
    if (!mapContainer || !city) return;

    const places = getFilteredTravelPlaces(city);

    if (typeof window.L === 'undefined') {
      // Graceful offline fallback if CDN isn't reachable
      mapContainer.style.height = 'auto';
      mapContainer.style.padding = '20px';
      mapContainer.innerHTML = places
        .map(
          (pin) => `
          <p style="margin:8px 0;">
            <strong>${escapeHtml(locText(pin.title))}</strong> — ${escapeHtml(pin.address)}
            (<a href="${escapeHtml(pin.mapsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t().travel.openInMaps)}</a>)
          </p>
        `
        )
        .join('');
      return;
    }

    if (!state.map) {
      state.map = window.L.map('saigon-map', {
        center: city.center,
        zoom: city.zoom,
        scrollWheelZoom: false
      });

      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(state.map);

      state.mapLayerGroup = window.L.layerGroup().addTo(state.map);
    }

    state.mapLayerGroup.clearLayers();
    state.mapMarkers = {};

    const bounds = [];

    places.forEach((pin) => {
      const isVenue = pin.type === 'venue';
      const isActive = pin.id === state.activePinId;
      const iconW = isVenue ? 40 : 36;
      const iconH = isVenue ? 48 : 44;
      const icon = window.L.divIcon({
        className: 'teardrop-marker-host',
        html: `<div class="pin-teardrop-wrap ${isActive ? 'is-active' : ''}" data-pin-id="${escapeHtml(pin.id)}"><div class="pin-teardrop custom-pin--${escapeHtml(pin.type)}">${getPinIconSvg(pin.type)}</div></div>`,
        iconSize: [iconW, iconH],
        iconAnchor: [iconW / 2, iconH - 2]
      });

      const marker = window.L.marker([pin.lat, pin.lng], {
        icon,
        zIndexOffset: isActive ? 500 : isVenue ? 200 : 0
      }).addTo(state.mapLayerGroup);

      marker.bindTooltip(escapeHtml(locText(pin.title)), {
        direction: 'top',
        offset: [0, -(iconH - 4)],
        className: 'map-pin-tooltip',
        opacity: 1
      });

      marker.on('click', () => {
        focusTravelPlace(pin.id, { scrollToMap: false, panMap: false });
      });

      state.mapMarkers[pin.id] = marker;
      if (!(state.travelCategory === 'all' && pin.fitIgnoreOnAll)) {
        bounds.push([pin.lat, pin.lng]);
      }
    });

    if (fit) {
      if (bounds.length > 1) {
        state.map.fitBounds(bounds, {
          paddingTopLeft: [44, 52],
          paddingBottomRight: [44, 32],
          maxZoom: 14,
          animate
        });
      } else if (bounds.length === 1) {
        state.map.setView(bounds[0], 14, { animate });
      } else {
        state.map.setView(city.center, city.zoom, { animate });
      }
    }

    if (openActiveTooltip && state.activePinId && state.mapMarkers[state.activePinId]) {
      state.mapMarkers[state.activePinId].openTooltip();
    }
  }

  function highlightActiveTravelPlace() {
    const city = getActiveTravelCity();
    const activePin = city ? city.places.find((p) => p.id === state.activePinId) : null;
    renderTravelSpotlight(activePin);

    $$('#travel-places-grid .travel-compact-card').forEach((card) => {
      const active = card.dataset.pinId === state.activePinId;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', String(active));
    });

    Object.entries(state.mapMarkers).forEach(([id, marker]) => {
      const active = id === state.activePinId;
      const el = marker.getElement && marker.getElement();
      if (el) {
        const wrap = el.querySelector('.pin-teardrop-wrap');
        if (wrap) wrap.classList.toggle('is-active', active);
      }
      if (marker.setZIndexOffset) {
        const pin = city && city.places.find((p) => p.id === id);
        marker.setZIndexOffset(active ? 500 : pin && pin.type === 'venue' ? 200 : 0);
      }
      if (active) {
        if (marker.openTooltip) marker.openTooltip();
      } else if (marker.closeTooltip) {
        marker.closeTooltip();
      }
    });
  }

  function focusTravelPlace(pinId, options = {}) {
    const { scrollToMap = false, panMap = true } = options;
    const city = getActiveTravelCity();
    if (!city) return;
    const pin = city.places.find((p) => p.id === pinId);
    if (!pin) return;

    state.activePinId = pin.id;
    highlightActiveTravelPlace();

    if (scrollToMap) {
      const mapCard = $('#travel .map-card');
      if (mapCard) {
        mapCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    if (panMap && state.map && state.mapMarkers[pin.id]) {
      state.map.flyTo([pin.lat, pin.lng], Math.max(state.map.getZoom(), 14), { duration: 0.55 });
    }
  }

  function renderTravel(mapOptions = null) {
    const travel = t().travel;
    const cities = DATA.travelCities || [];
    const city = getActiveTravelCity();
    if (!city) return;

    $('#travel-eyebrow').textContent = travel.eyebrow;
    $('#travel-heading').textContent = travel.heading;
    $('#travel-intro').innerHTML = `${escapeHtml(travel.introBefore)}<a href="#faqs">${escapeHtml(travel.introLink)}</a>${escapeHtml(travel.introAfter)}`;

    // 1. 3-City Selector Tabs
    const tabsEl = $('#travel-city-tabs');
    tabsEl.innerHTML = cities
      .map((c) => {
        const active = c.id === city.id;
        return `
          <button type="button" class="travel-city-tab ${active ? 'is-active' : ''}" data-city-id="${escapeHtml(c.id)}" role="tab" aria-selected="${active}">
            <span class="travel-city-num">${escapeHtml(c.num)}</span>
            <span class="travel-city-name">${escapeHtml(locText(c.name))}</span>
            <span class="travel-city-dates">${escapeHtml(locText(c.dates))}</span>
          </button>
        `;
      })
      .join('');

    $$('.travel-city-tab', tabsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCityId = btn.dataset.cityId;
        if (nextCityId === state.travelCity) return;
        state.travelCity = nextCityId;
        state.travelCategory = 'all';
        const nextCity = getActiveTravelCity();
        state.activePinId = nextCity && nextCity.places[0] ? nextCity.places[0].id : null;
        renderTravel({ fit: true, animate: true, openActiveTooltip: true });
      });
    });

    // 2. City Header, Weather Badge & Stay Tip
    $('#map-title').textContent = locText(city.name);
    $('#map-weather-badge').textContent = locText(city.weather);
    $('#map-subtitle').textContent = locText(city.tagline);
    const stayTipEl = $('#travel-stay-tip');
    stayTipEl.replaceChildren(document.createTextNode(locText(city.stayTip)));
    if (city.guideLink && city.guideLink.url) {
      stayTipEl.appendChild(document.createTextNode(' · '));
      const guideA = document.createElement('a');
      guideA.href = city.guideLink.url;
      guideA.target = '_blank';
      guideA.rel = 'noopener noreferrer';
      guideA.textContent = locText(city.guideLink.label);
      stayTipEl.appendChild(guideA);
    }

    // 3. Category Filter Pills
    const catKeys = ['all', 'sights', 'food', 'gaming'];
    const catEl = $('#travel-cat-filters');
    catEl.innerHTML = catKeys
      .map((key) => {
        const active = key === state.travelCategory;
        return `
          <button type="button" class="filter-pill ${active ? 'is-active' : ''}" data-cat="${escapeHtml(key)}" role="tab" aria-selected="${active}">
            ${escapeHtml(travel.categories[key])}
          </button>
        `;
      })
      .join('');

    $$('.filter-pill', catEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCat = btn.dataset.cat;
        if (nextCat === state.travelCategory) return;
        state.travelCategory = nextCat;
        const filteredNow = getFilteredTravelPlaces(city);
        if (filteredNow.length && !filteredNow.some((p) => p.id === state.activePinId)) {
          state.activePinId = filteredNow[0].id;
        }
        renderTravel({ fit: true, animate: true, openActiveTooltip: true });
      });
    });

    // Ensure activePinId belongs to the currently filtered places
    const places = getFilteredTravelPlaces(city);
    if (places.length && !places.some((p) => p.id === state.activePinId)) {
      state.activePinId = places[0].id;
    }

    // 4. Attached Spotlight Bar + Compact 2-Column Directory Grid below the Map
    const activePin = places.find((p) => p.id === state.activePinId) || places[0] || null;
    renderTravelSpotlight(activePin);

    const gridEl = $('#travel-places-grid');
    gridEl.innerHTML = places
      .map((pin) => {
        const active = pin.id === state.activePinId;
        return `
          <button type="button" class="travel-compact-card ${active ? 'is-active' : ''}" data-pin-id="${escapeHtml(pin.id)}" aria-pressed="${active}">
            <span class="travel-compact-pin custom-pin custom-pin--${escapeHtml(pin.type)}" aria-hidden="true">${getPinIconSvg(pin.type)}</span>
            <span class="travel-compact-body">
              <span class="travel-compact-title">${escapeHtml(locText(pin.title))}</span>
              <span class="travel-compact-sub">${escapeHtml(locText(pin.area))} · ${escapeHtml(locText(pin.duration))}</span>
            </span>
            ${pin.pick ? `<span class="travel-pick-badge travel-pick-badge--star" title="${escapeHtml(travel.pickBadge)}" aria-label="${escapeHtml(travel.pickBadge)}">★</span>` : ''}
          </button>
        `;
      })
      .join('');

    $$('.travel-compact-card', gridEl).forEach((card) => {
      card.addEventListener('click', () => {
        focusTravelPlace(card.dataset.pinId, { scrollToMap: true, panMap: true });
      });
    });

    // 5. Sync Leaflet Map
    if (state.activePage === 'travel') {
      syncTravelMap(mapOptions || { fit: false, animate: false, openActiveTooltip: true });
    } else if (state.map) {
      syncTravelMap({ fit: false, animate: false, openActiveTooltip: false });
    }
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
        $$('.filter-pill', $('#registry-filters')).forEach((b) => b.classList.toggle('is-active', b === btn));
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
        syncTravelMap({ fit: true, animate: false, openActiveTooltip: true });
        if (state.map) {
          state.map.invalidateSize();
          window.setTimeout(() => {
            if (state.map) {
              state.map.invalidateSize();
              syncTravelMap({ fit: true, animate: false, openActiveTooltip: true });
            }
          }, 80);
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
    window.setInterval(updateTimeline, 60000);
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
