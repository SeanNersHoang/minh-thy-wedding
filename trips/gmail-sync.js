// WalkingWilliams: "Sync from Gmail".
// Reads booking emails from the signed-in person's Gmail, turns the ones it
// understands into trip items, and lists the rest for review. Runs entirely
// in the browser; nothing is sent anywhere except Google's own APIs.
(function (root) {
  "use strict";

  // ---------- HTML -> text ----------
  const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", middot: "·", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", bull: "•", times: "×", rarr: "→", zwnj: "", zwj: "" };
  function decodeEntities(s) {
    return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === "#") { const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
      const v = ENT[e.toLowerCase()]; return v === undefined ? m : v;
    });
  }
  function htmlToText(html) {
    let s = String(html || "");
    s = s.replace(/<(script|style|head|title)\b[\s\S]*?<\/\1>/gi, " ");
    s = s.replace(/<!--[\s\S]*?-->/g, " ");
    s = s.replace(/<br\s*\/?>/gi, "\n");
    s = s.replace(/<\/(p|div|tr|li|h[1-6]|table|tbody|thead|section|article|center|blockquote)>/gi, "\n");
    s = s.replace(/<(td|th)\b[^>]*>/gi, " \t ");
    s = s.replace(/<[^>]+>/g, " ");
    s = decodeEntities(decodeEntities(s)); // some senders double-encode (&amp;zwnj;)
    s = s.replace(/[ ​-‏͏  ﻿­]/g, " ");
    return s.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n");
  }

  // ---------- dates, times, places ----------
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
  const pad = (n) => String(n).padStart(2, "0");
  // "Wed, Dec 16, 2026" · "Saturday, December 26, 2026" · "03Jan2027" · "26/10/2026" · "2026-12-16"
  function parseDate(str) {
    if (!str) return null;
    let m = String(str).match(/(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = String(str).match(/([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})/);
    if (m) { const mo = MON[m[1].slice(0, 3).toLowerCase()]; if (mo) return `${m[3]}-${pad(mo)}-${pad(+m[2])}`; }
    m = String(str).match(/(\d{1,2})\s*([A-Za-z]{3})[a-z]*\s*(\d{4})/);
    if (m && MON[m[2].toLowerCase()]) return `${m[3]}-${pad(MON[m[2].toLowerCase()])}-${pad(+m[1])}`;
    return null;
  }
  // "23:10" · "04:00 PM" · "05:08 pm" · "2:00 PM"
  function parseTime(str) {
    const m = String(str || "").match(/\b(\d{1,2}):(\d{2})\s*([ap]\.?m\.?)?/i);
    if (!m) return null;
    let h = +m[1]; const ap = (m[3] || "").toLowerCase()[0];
    if (ap === "p" && h < 12) h += 12; if (ap === "a" && h === 12) h = 0;
    return `${pad(h)}:${m[2]}`;
  }
  const AIRPORTS = {
    SFO: ["San Francisco", "America/Los_Angeles"], SJC: ["San Jose", "America/Los_Angeles"], OAK: ["Oakland", "America/Los_Angeles"],
    LAX: ["Los Angeles", "America/Los_Angeles"], BUR: ["Burbank", "America/Los_Angeles"], SNA: ["Santa Ana", "America/Los_Angeles"],
    LGB: ["Long Beach", "America/Los_Angeles"], ONT: ["Ontario", "America/Los_Angeles"], SAN: ["San Diego", "America/Los_Angeles"],
    SMF: ["Sacramento", "America/Los_Angeles"], SEA: ["Seattle", "America/Los_Angeles"], PDX: ["Portland", "America/Los_Angeles"],
    LAS: ["Las Vegas", "America/Los_Angeles"], PHX: ["Phoenix", "America/Phoenix"], DEN: ["Denver", "America/Denver"],
    SLC: ["Salt Lake City", "America/Denver"], ORD: ["Chicago", "America/Chicago"], MDW: ["Chicago", "America/Chicago"],
    DFW: ["Dallas", "America/Chicago"], AUS: ["Austin", "America/Chicago"], IAH: ["Houston", "America/Chicago"], MSY: ["New Orleans", "America/Chicago"],
    ATL: ["Atlanta", "America/New_York"], JFK: ["New York", "America/New_York"], LGA: ["New York", "America/New_York"], EWR: ["Newark", "America/New_York"],
    BOS: ["Boston", "America/New_York"], IAD: ["Washington", "America/New_York"], DCA: ["Washington", "America/New_York"], ORF: ["Norfolk", "America/New_York"],
    MIA: ["Miami", "America/New_York"], MCO: ["Orlando", "America/New_York"], HNL: ["Honolulu", "Pacific/Honolulu"], YVR: ["Vancouver", "America/Vancouver"],
    TPE: ["Taipei", "Asia/Taipei"], SGN: ["Ho Chi Minh City", "Asia/Ho_Chi_Minh"], HAN: ["Hanoi", "Asia/Ho_Chi_Minh"], DAD: ["Da Nang", "Asia/Ho_Chi_Minh"],
    CXR: ["Nha Trang", "Asia/Ho_Chi_Minh"], PQC: ["Phu Quoc", "Asia/Ho_Chi_Minh"], HUI: ["Hue", "Asia/Ho_Chi_Minh"], DLI: ["Da Lat", "Asia/Ho_Chi_Minh"],
    NRT: ["Tokyo", "Asia/Tokyo"], HND: ["Tokyo", "Asia/Tokyo"], KIX: ["Osaka", "Asia/Tokyo"], ICN: ["Seoul", "Asia/Seoul"],
    HKG: ["Hong Kong", "Asia/Hong_Kong"], SIN: ["Singapore", "Asia/Singapore"], BKK: ["Bangkok", "Asia/Bangkok"], MNL: ["Manila", "Asia/Manila"],
    KUL: ["Kuala Lumpur", "Asia/Kuala_Lumpur"], LHR: ["London", "Europe/London"], CDG: ["Paris", "Europe/Paris"], AMS: ["Amsterdam", "Europe/Amsterdam"],
  };
  const COUNTRY_TZ = { vietnam: "Asia/Ho_Chi_Minh", "viet nam": "Asia/Ho_Chi_Minh", taiwan: "Asia/Taipei", japan: "Asia/Tokyo", korea: "Asia/Seoul",
    thailand: "Asia/Bangkok", singapore: "Asia/Singapore", "hong kong": "Asia/Hong_Kong", philippines: "Asia/Manila", malaysia: "Asia/Kuala_Lumpur",
    france: "Europe/Paris", "united kingdom": "Europe/London", italy: "Europe/Rome", spain: "Europe/Madrid", mexico: "America/Mexico_City" };
  const US_TZ = [[/\b(CA|California|WA|Washington|OR|Oregon|NV|Nevada)\b/, "America/Los_Angeles"], [/\b(AZ|Arizona)\b/, "America/Phoenix"],
    [/\b(CO|Colorado|UT|Utah)\b/, "America/Denver"], [/\b(IL|Illinois|TX|Texas|LA|Louisiana|MN|Minnesota|WI|Wisconsin)\b/, "America/Chicago"],
    [/\b(HI|Hawaii)\b/, "Pacific/Honolulu"], [/\b(NY|New York|MA|Massachusetts|VA|Virginia|FL|Florida|GA|Georgia|DC|NJ|PA|NC)\b/, "America/New_York"]];
  function tzForAddress(addr) {
    const a = String(addr || "");
    for (const [k, tz] of Object.entries(COUNTRY_TZ)) if (a.toLowerCase().includes(k)) return tz;
    for (const [re, tz] of US_TZ) if (re.test(a)) return tz;
    return null;
  }
  const ap = (code) => ({ code, city: (AIRPORTS[code] || [code])[0] });
  const apTz = (code, fallback) => (AIRPORTS[code] || [])[1] || fallback || "UTC";
  // "2026-12-16T23:10:00-08:00" -> local "2026-12-16T23:10" plus a zone
  function isoLocal(iso) {
    const m = String(iso || "").match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?/);
    if (!m) return null;
    let tz = null;
    if (m[3] === "Z") tz = "UTC";
    else if (m[3]) { const sign = m[3][0], hh = +m[3].slice(1, 3), mm = +m[3].slice(-2); if (!mm) tz = `Etc/GMT${sign === "+" ? "-" : "+"}${hh}`; }
    return { local: m[2] ? `${m[1]}T${m[2]}` : m[1], tz };
  }
  const titleCase = (s) => String(s || "").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  // ---------- readers ----------
  // Each returns { items:[...], cancel:[confirmation...] } or null if it can't read the email.

  function readJsonLd(html) {
    const blocks = [...String(html || "").matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    if (!blocks.length) return null;
    const nodes = [];
    const walk = (n) => { if (!n) return; if (Array.isArray(n)) return n.forEach(walk); if (typeof n === "object") { nodes.push(n); if (n["@graph"]) walk(n["@graph"]); } };
    for (const b of blocks) { try { walk(JSON.parse(decodeEntities(b.trim()))); } catch {} }
    const out = { items: [], cancel: [] };
    for (const n of nodes) {
      const type = [].concat(n["@type"] || []).join(",");
      const cancelled = /Cancel/i.test(String(n.reservationStatus || ""));
      if (/FlightReservation/.test(type)) {
        const f = n.reservationFor || {};
        if (cancelled) { if (n.reservationNumber) out.cancel.push(String(n.reservationNumber)); continue; }
        const dep = isoLocal(f.departureTime), arr = isoLocal(f.arrivalTime);
        const from = f.departureAirport?.iataCode, to = f.arrivalAirport?.iataCode;
        if (!dep || !from || !to) continue;
        const code = f.airline?.iataCode || "";
        const name = [].concat(n.underName || []).map((p) => titleCase(p.name)).filter(Boolean);
        const seat = n.airplaneSeat;
        const item = {
          type: "flight", airline: f.airline?.name || code, flight: /^[A-Z0-9]{2}\d/.test(String(f.flightNumber || "")) ? String(f.flightNumber) : `${code}${f.flightNumber || ""}`,
          from: ap(from), to: ap(to), depart: dep.local, arrive: arr?.local || dep.local,
          departTz: apTz(from, dep.tz), arriveTz: apTz(to, arr?.tz), confirmation: String(n.reservationNumber || ""), travelers: name,
        };
        if (seat && name[0]) item.seats = { [name[0]]: String(seat) };
        out.items.push(item);
      } else if (/LodgingReservation/.test(type)) {
        if (cancelled) { if (n.reservationNumber) out.cancel.push(String(n.reservationNumber)); continue; }
        const h = n.reservationFor || {}, a = h.address || {};
        const address = typeof a === "string" ? a : (a.addressLocality && String(a.streetAddress || "").includes(a.addressLocality)) ? a.streetAddress
          : [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode, a.addressCountry?.name || a.addressCountry].filter(Boolean).join(", ");
        const ci = isoLocal(n.checkinTime || n.checkinDate), co = isoLocal(n.checkoutTime || n.checkoutDate);
        if (!ci || !co) continue;
        const nights = Math.round((Date.parse(co.local.slice(0, 10)) - Date.parse(ci.local.slice(0, 10))) / 864e5);
        out.items.push({
          type: "hotel", name: String(h.name || "Stay").replace(/!$/, ""), address, checkin: ci.local, checkout: co.local,
          tz: tzForAddress(address) || ci.tz || "UTC", nights, confirmation: String(n.reservationNumber || ""),
          total: n.totalPrice ? `${n.priceCurrency || ""} ${n.totalPrice}`.trim() : undefined,
        });
      }
    }
    return out.items.length || out.cancel.length ? out : null;
  }

  function readStarlux(text) {
    const conf = (text.match(/Booking Reference:\s*([A-Z0-9]{6})/i) || [])[1];
    if (!conf || !/STARLUX|COSMILE/i.test(text)) return null;
    const lines = text.split("\n"), items = [];
    for (let i = 0; i < lines.length; i++) {
      if (!/^JX\d{1,4}$/.test(lines[i])) continue;
      const blk = lines.slice(i + 1, i + 22);
      const dates = blk.filter((l) => /^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(l)).map(parseDate);
      const times = blk.filter((l) => /^\d{2}:\d{2}$/.test(l));
      const codes = blk.filter((l) => /^[A-Z]{3}$/.test(l));
      const terms = blk.filter((l) => /^Terminal /.test(l)).map((l) => l.replace(/^Terminal\s+/, "").replace(/^INTL$/i, "International"));
      const h = blk.find((l) => /^\d+ h$/.test(l)), mn = blk.find((l) => /^\d+ mins?$/.test(l));
      if (dates.length < 2 || times.length < 2 || codes.length < 2) continue;
      const from = { ...ap(codes[0]) }, to = { ...ap(codes[1]) };
      if (terms[0]) from.terminal = terms[0]; if (terms[1]) to.terminal = terms[1];
      items.push({
        type: "flight", airline: "STARLUX Airlines", flight: lines[i], from, to,
        depart: `${dates[0]}T${times[0]}`, arrive: `${dates[1]}T${times[1]}`, departTz: apTz(codes[0]), arriveTz: apTz(codes[1]),
        duration: h ? `${parseInt(h)}h ${pad(parseInt(mn || "0"))}m` : undefined, cabin: blk[0], aircraft: titleCase(blk.find((l) => /AIRBUS|BOEING/i.test(l)) || "").replace(/^Airbus/, "Airbus") || undefined,
        confirmation: conf, travelers: [titleCase((text.match(/Dear (?:MR|MS|MRS|MISS)?\s*([A-Z ]+),/) || [])[1] || "").trim()].filter(Boolean),
      });
    }
    return items.length ? { items, cancel: [] } : null;
  }

  function readEvaTicket(text) {
    if (!/EVA AIR/i.test(text) || !/Booking ref\s*:/i.test(text)) return null;
    const conf = (text.match(/Booking ref\s*:\s*([A-Z0-9]{6})/i) || [])[1];
    const ticket = (text.match(/Ticket number\s*:\s*([\d ]{10,})/i) || [])[1]?.trim();
    const pax = (text.match(/Passenger\s*:\s*([A-Za-z ]+?)\s+(?:Mr|Ms|Mrs|Miss|Mstr)\b/) || [])[1];
    const fare = (text.match(/Fare Calculation\s*:\s*([A-Z0-9 .]+)/) || [])[1] || "";
    const route = [...fare.matchAll(/(?:^|\s)([A-Z]{3})(?=\d|\s|$)/g)].map((m) => m[1]).filter((c) => !["END", "NUC", "ROE"].includes(c));
    const lines = text.split("\n"), items = [];
    for (let i = 0; i < lines.length; i++) {
      if (!/^(BR|B7)\d{1,4}$/.test(lines[i])) continue;
      const t1 = lines[i + 1], d1 = lines[i + 2], t2 = lines[i + 3], d2 = lines[i + 4];
      if (!/^\d{2}:\d{2}$/.test(t1) || !/^\d{2}:\d{2}$/.test(t2)) continue;
      const k = items.length, fromC = route[k], toC = route[k + 1];
      if (!fromC || !toC) continue;
      const blk = lines.slice(i + 5, i + 24).join("\n");
      const seat = (blk.match(/Seat\s*\n?\s*:\s*([0-9]{1,2}[A-K])/) || [])[1];
      const cls = (blk.match(/Class\s*:\s*([A-Z])/) || [])[1];
      const dur = (blk.match(/Duration\s*\n?\s*:\s*(\d{2}):(\d{2})/) || []);
      const before = lines.slice(Math.max(0, i - 4), i).filter((l) => /^Terminal\s*:/.test(l)).map((l) => l.split(":")[1].trim());
      const from = ap(fromC), to = ap(toC);
      if (before[0]) from.terminal = before[0] === "I" ? "International" : before[0];
      if (before[1]) to.terminal = before[1] === "I" ? "International" : before[1];
      const name = pax ? titleCase(pax.split(" ").reverse().join(" ")) : null; // "Hoang Minh" -> "Minh Hoang"
      const item = { type: "flight", airline: "EVA Air", flight: lines[i], from, to, depart: `${parseDate(d1)}T${t1}`, arrive: `${parseDate(d2)}T${t2}`,
        departTz: apTz(fromC), arriveTz: apTz(toC), duration: dur[1] ? `${+dur[1]}h ${dur[2]}m` : undefined, cabin: cls ? `Economy (${cls})` : undefined,
        confirmation: conf, ticket, travelers: name ? [name] : [] };
      if (seat && name) item.seats = { [name]: seat };
      items.push(item);
    }
    return items.length ? { items, cancel: [] } : null;
  }

  function readBookingCom(text, subject, from = "") {
    if (/cancel+ed/i.test(subject) && (/booking\.com/i.test(from + "\n" + text) || /PIN code/i.test(text))) {
      const c = (text.match(/Confirmation Number:\s*(\d{8,})/i) || text.match(/Booking number\s*(\d{8,})/i) || text.match(/Confirmation:\s*(\d{8,})/) || [])[1];
      return c ? { items: [], cancel: [c] } : null;
    }
    const conf = (text.match(/^Confirmation:\s*(\d{8,})/m) || [])[1];
    if (!conf) return null;
    const pin = (text.match(/^PIN:\s*(\d{4})/m) || [])[1];
    const name = (text.match(/^(.+?) is expecting you on/m) || [])[1];
    const after = (label) => { const m = text.match(new RegExp(`^${label}\\n(.+)$`, "m")); return m ? m[1] : null; };
    const ci = after("Check-in"), co = after("Check-out"), loc = after("Location");
    if (!name || !ci || !co) return null;
    const ciD = parseDate(ci), coD = parseDate(co);
    const ciT = parseTime((ci.match(/\(([^)]*)\)/) || [])[1]) || "14:00", coT = parseTime((co.match(/\(([^)]*)\)/) || [])[1]) || "12:00";
    const stay = (text.match(/^(\d+) nights?\s*,\s*(\d+) (rooms?|apartments?|villas?|units?)/m) || []);
    const guests = after("You booked for");
    const total = after("Total Price");
    const free = text.match(/until ([A-Z][a-z]+ \d{1,2}, \d{4}) (\d{1,2}:\d{2} [AP]M):\n[A-Z]{3} 0\b/);
    const tz = tzForAddress(loc) || "UTC";
    const item = { type: "hotel", name, via: "Booking.com", address: loc || "", checkin: `${ciD}T${ciT}`, checkout: `${coD}T${coT}`, tz,
      nights: stay[1] ? +stay[1] : Math.round((Date.parse(coD) - Date.parse(ciD)) / 864e5), rooms: stay[2] ? `${stay[2]} ${stay[3]}` : undefined,
      guests: guests || undefined, confirmation: conf, pin, total: total || undefined };
    if (free) { item.deadline = `${parseDate(free[1])}T${parseTime(free[2])}`; item.cancellation = `Free cancellation until ${free[1]}, ${free[2]} (local time)`; }
    return { items: [item], cancel: [] };
  }

  function readMarriott(text, subject) {
    const s = (subject || "").match(/Reservation Confirmation #(\d+) for (.+)$/i);
    if (!s) return null;
    const [, conf, name] = s;
    const lines = text.split("\n");
    const ni = lines.findIndex((l) => l === name.trim());
    const address = ni >= 0 ? lines[ni + 1] : "";
    const grab = (label) => { const i = lines.findIndex((l) => l.toLowerCase() === label.toLowerCase()); return i >= 0 ? [lines[i + 1], lines[i + 2]] : []; };
    const [ciD, ciT] = grab("Check-In"), [coD, coT] = grab("Check-Out");
    if (!ciD || !coD) return null;
    const ci = parseDate(ciD), co = parseDate(coD);
    const room = (text.match(/Confirmation Number:\s*\d+\n(.+)\n(?:Guests per room:\s*(.+))?/) || []);
    const total = grab("Total for Stay")[0];
    const parking = (text.match(/On-site parking[^\n]*?([\d.]+ USD daily)/) || [])[1];
    return { items: [{ type: "hotel", name: name.trim(), via: "Marriott", address, checkin: `${ci}T${parseTime(ciT) || "16:00"}`, checkout: `${co}T${parseTime(coT) || "12:00"}`,
      tz: tzForAddress(address) || "UTC", nights: Math.round((Date.parse(co) - Date.parse(ci)) / 864e5), rooms: room[1], guests: room[2],
      extras: parking ? `On-site parking ${parking.replace(" USD daily", "")} USD/day` : undefined, confirmation: conf,
      total: total ? total.replace(/^([\d.,]+) USD$/, "$$$1") : undefined }], cancel: [] };
  }

  function readChaseTravel(text) {
    if (!/Chase Travel/i.test(text)) return null;
    const conf = (text.match(/Airline confirmation:\s*([A-Z0-9]{6})/) || [])[1];
    if (!conf) return null;
    const lines = text.split("\n"), items = [];
    const travelers = lines.map((l, i) => (/^Traveler \d+:$/.test(l) ? titleCase(lines[i + 1]) : null)).filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^(?:Depart|Return)\s*:\s*(.+)$/);
      if (!m) continue;
      const d = parseDate(m[1]); const [t1, c1, t2, c2, dur] = lines.slice(i + 1, i + 6);
      const fl = lines.slice(i + 6, i + 12).find((l) => /^[A-Z0-9]{2} \d{1,4}$/.test(l));
      if (!d || !/^[A-Z]{3}$/.test(c1) || !/^[A-Z]{3}$/.test(c2) || !fl) continue;
      const dep = parseTime(t1), arr = parseTime(t2);
      const arrDate = arr < dep && apTz(c1) === apTz(c2) ? new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10) : d;
      const code = fl.split(" ")[0];
      items.push({ type: "flight", airline: { AA: "American Airlines", UA: "United Airlines", AS: "Alaska Airlines", DL: "Delta", WN: "Southwest", B6: "JetBlue" }[code] || code,
        flight: fl.replace(" ", ""), from: ap(c1), to: ap(c2), depart: `${d}T${dep}`, arrive: `${arrDate}T${arr}`, departTz: apTz(c1), arriveTz: apTz(c2),
        duration: dur && /\d+h/.test(dur) ? dur.replace(/(\d+)h (\d+)m/, (x, a, b) => `${a}h ${pad(b)}m`) : undefined, confirmation: conf, travelers });
    }
    return items.length ? { items, cancel: [] } : null;
  }

  const READERS = [readStarlux, readEvaTicket, readBookingCom, readMarriott, readChaseTravel];
  function readEmail({ subject, html, text, from }) {
    const ld = readJsonLd(html);
    if (ld) return ld;
    const t = text || htmlToText(html);
    for (const r of READERS) { const out = r(t, subject || "", from || ""); if (out) return out; }
    return null;
  }

  // ---------- which emails the app may open (privacy rules) ----------
  // ALLOWLIST: only travel companies. Everything else is never searched, opened or shown.
  const SENDERS = [
    // airlines
    "starlux-airlines.com", "evaair.com", "amadeus.com", "vietjetair.com", "vietnamairlines.com", "bambooairways.com", "aa.com", "united.com",
    "alaskaair.com", "southwest.com", "luv.southwest.com", "delta.com", "jetblue.com", "chinaairlines.com", "cathaypacific.com", "koreanair.com",
    "ana.co.jp", "jal.com", "singaporeair.com", "flyfrontier.com", "spirit.com", "hawaiianairlines.com", "aircanada.com", "britishairways.com",
    // stays
    "booking.com", "airbnb.com", "vrbo.com", "marriott.com", "hilton.com", "hyatt.com", "ihg.com", "accor.com", "wyndhamhotels.com", "choicehotels.com",
    "bestwestern.com", "agoda.com", "hotels.com", "expedia.com",
    // travel agencies
    "chasetravel.com", "cheapoair.com", "kayak.com", "priceline.com", "trip.com", "hopper.com", "orbitz.com", "travelocity.com"];
  // BLOCKLIST: banks, cards, brokerages, payments, taxes and credit. Blocked even if a rule above would allow it.
  const FINANCIAL_DOMAIN = /(^|\.)(chase\.com|jpmorgan\.com|bankofamerica\.com|bofa\.com|wellsfargo\.com|citi\.com|citibank\.com|capitalone\.com|americanexpress\.com|aexp\.com|discover\.com|usbank\.com|pnc\.com|ally\.com|sofi\.com|marcus\.com|goldmansachs\.com|schwab\.com|fidelity\.com|vanguard\.com|robinhood\.com|etrade\.com|morganstanley\.com|tdameritrade\.com|webull\.com|wealthfront\.com|betterment\.com|coinbase\.com|kraken\.com|binance\.com|gemini\.com|paypal\.com|venmo\.com|zellepay\.com|cash\.app|squareup\.com|wise\.com|revolut\.com|intuit\.com|turbotax\.com|creditkarma\.com|experian\.com|equifax\.com|transunion\.com|irs\.gov|ftb\.ca\.gov|plaid\.com|stripe\.com|affirm\.com|klarna\.com|afterpay\.com|synchrony\.com|barclays\.com|hsbc\.com|navyfederal\.org|usaa\.com|chime\.com)$/i;
  const FINANCIAL_SUBJECT = /statement|transaction|payment (received|due|confirm|scheduled|posted)|autopay|balance|deposit|withdraw|\bwire\b|transfer|\btrades?\b|trading|order (filled|executed)|brokerage|portfolio|dividend|\btax(es)?\b|1099|\bw-?2\b|credit (card|score|limit|report)|debit card|account (alert|ending|update|statement)|fraud|\bloan\b|mortgage|invoice|\bbills?\b|\bbank(ing)?\b|investment|401\(?k\)?|\bira\b|crypto|bitcoin|zelle|venmo|paypal|payroll|paycheck|salary/i;
  const HOUSEHOLD = () => ((root.TRIPS_CONFIG || {}).HOUSEHOLD_EMAILS || ["seannershoang@gmail.com", "thy.ph.do@gmail.com"]).map((e) => e.toLowerCase());
  const addrOf = (from) => (String(from).match(/<([^>]+)>/)?.[1] || String(from)).trim().toLowerCase();
  const domainOf = (from) => addrOf(from).split("@")[1] || "";
  const isTravelDomain = (d) => SENDERS.some((x) => d === x || d.endsWith("." + x));
  const travelSender = (from) => isTravelDomain(domainOf(from));
  const FORWARD = /^\s*(fwd?|fw)\s*:/i;
  // May the app open this email at all? Decided from the sender and subject only, before anything is read.
  function allowedToOpen(subject, from, fromReservations) {
    const d = domainOf(from);
    if (FINANCIAL_DOMAIN.test(d) || FINANCIAL_SUBJECT.test(subject)) return false;  // banking, trading, payments: never
    if (isTravelDomain(d)) return true;                                                // airlines, hotels, travel sites
    if (HOUSEHOLD().includes(addrOf(from))) return FORWARD.test(subject) && (TRAVEL.test(subject) || LOOKS_LIKE_BOOKING.test(subject)); // a booking you forwarded to each other
    if (fromReservations) return TRAVEL.test(subject) && !NOT_TRAVEL_SENDER.test(from); // Gmail itself filed it under Reservations
    return false;                                                                       // anything else is personal: never opened
  }
  // Search queries: each one only returns emails from the allowlist (kept small, Gmail limits search cost).
  function gmailQueries(afterDate, months = 3) {
    const when = afterDate ? `after:${afterDate.replace(/-/g, "/")}` : `newer_than:${months}m`;
    const qs = [];
    for (let i = 0; i < SENDERS.length; i += 10) qs.push({ q: `from:(${SENDERS.slice(i, i + 10).join(" OR ")}) -category:promotions ${when}` });
    qs.push({ q: `category:reservations subject:(flight OR hotel OR itinerary OR reservation OR booking OR stay OR trip OR "e-ticket" OR airbnb OR resort) -from:(opentable.com OR resy.com OR exploretock.com OR yelp.com OR eventbrite.com OR ticketmaster.com OR livenation.com OR axs.com OR dice.fm OR universe.com OR zocdoc.com OR calendly.com OR google.com OR apple.com) -category:promotions ${when}`, reservations: true });
    qs.push({ q: `from:(${HOUSEHOLD().join(" OR ")}) subject:(fwd OR fw) subject:(itinerary OR flight OR hotel OR reservation OR booking OR "e-ticket" OR ticket OR airbnb OR stay OR confirmation) ${when}` });
    return qs;
  }
  const gmailQuery = (a, m) => gmailQueries(a, m).map((x) => x.q).join("\n");
  const NOT_A_BOOKING = /check[- ]?in (now|is open|service)|time to check in|boarding pass|departing soon|gate change|approaching|reminder|survey|how was|tell us|review your|offer|sale|deal|points|miles|newsletter|welcome|password|verify|receipt for your ride|request sent|is almost here|what you'?ll need|get ready|rate the|rate your|rating|^\s*(updated )?invitation:|^\s*accepted:|^\s*declined:|deadline|availability|overflow/i;
  const TRAVEL = /flight|airline|airways|\bair\b|itinerary|e-?ticket|\btickets?\b|boarding|hotel|resort|check-?in|check-?out|reservation|airbnb|booking\.com|lodging|depart|arriv|\bpnr\b|\bnights?\b|\bvilla\b|\bhostel\b|\bseat\b/i;
  const NOT_TRAVEL_SENDER = /github|anthropic|claude\.ai|google|apple\.com|stripe|paypal|venmo|amazon|linkedin|slack|notion|figma|vercel|uber|lyft|doordash|opentable|resy|tock/i;
  const NOT_TRAVEL_SUBJECT = /^\s*re:|subscription|membership|invoice|payment|your order|order #|account|security|sign[- ]?in|verify|password|newsletter|pull request|\bPR #\d+/i;
  // Is an allowed email a booking (not a reminder, survey or receipt)?
  function maybeBooking(subject, from) {
    if (NOT_A_BOOKING.test(subject) || FINANCIAL_SUBJECT.test(subject) || FINANCIAL_DOMAIN.test(domainOf(from))) return false;
    if (NOT_TRAVEL_SENDER.test(from) && !travelSender(from)) return false;
    if (NOT_TRAVEL_SUBJECT.test(subject) && !(travelSender(from) && /itinerary|reservation|e-?ticket|confirm/i.test(subject))) return false;
    return travelSender(from) || TRAVEL.test(subject) || LOOKS_LIKE_BOOKING.test(subject);
  }
  // Couldn't read it automatically: is it travel enough to ask a person?
  function worthReview(subject, from, body) {
    if (!maybeBooking(subject, from)) return false;
    if (travelSender(from) || TRAVEL.test(subject)) return true;
    const hits = new Set((String(body).match(new RegExp(TRAVEL.source, "gi")) || []).map((w) => w.toLowerCase()));
    return hits.size >= 3;
  }
  const LOOKS_LIKE_BOOKING = /confirm|itinerary|e-?ticket|ticket number|booking|booked|reservation|trip id|you(?:'|’| a)re going|you'?re all set/i;

  const VIA = { "airbnb.com": "Airbnb", "booking.com": "Booking.com", "marriott.com": "Marriott", "hilton.com": "Hilton", "hyatt.com": "Hyatt",
    "ihg.com": "IHG", "expedia.com": "Expedia", "hotels.com": "Hotels.com", "agoda.com": "Agoda", "chasetravel.com": "Chase Travel" };

  // ---------- merging ----------
  const startOf = (it) => it.depart || it.checkin || it.start || "";
  const endOf = (it) => it.arrive || it.checkout || it.end || startOf(it);
  const keyOf = (it) => it.type === "flight" ? `f|${it.confirmation}|${it.flight}|${it.depart.slice(0, 10)}` : it.type === "hotel" ? `h|${it.confirmation}` : null;
  const COLORS = ["#d9692b", "#2f6f8f", "#7a4fa3", "#3d7a4f", "#b0413e", "#8a6d1f"];
  const dayDiff = (a, b) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5);

  function clean(o) { for (const k of Object.keys(o)) if (o[k] === undefined || o[k] === null || o[k] === "" || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; return o; }

  const CITIES = [...new Set(Object.values(AIRPORTS).map((a) => a[0]).concat(["Hoi An", "Saigon", "Sapa", "Ha Giang", "Ha Long", "Mui Ne", "Vung Tau",
    "Kyoto", "Tainan", "Taichung", "Kaohsiung", "Napa", "Sonoma", "Lake Tahoe", "Yosemite", "Palm Springs", "Santa Barbara", "Monterey", "Carmel"]))];
  function cityOf(it) {
    if (it.type === "flight") return it.to.city;
    for (const hay of [it.address || "", it.name || ""]) {
      const hit = CITIES.filter((c) => new RegExp(`\\b${c}\\b`, "i").test(hay)).sort((a, b) => b.length - a.length)[0];
      if (hit) return hit;
    }
    const parts = String(it.address || "").split(",").map((x) => x.trim()).filter((x) => x && !/\d/.test(x) && !/^(USA?|United States|[A-Z]{2})$/.test(x) && !COUNTRY_TZ[x.toLowerCase()]);
    return parts.pop() || it.name || "Trip";
  }

  // Applies one email's result to the data. Returns a list of human-readable changes.
  function merge(data, result, today) {
    const changes = [];
    data.trips = data.trips || [];
    data.cancelled = [...new Set([...(data.cancelled || []), ...(result.cancel || [])])];
    const cancelled = new Set(data.cancelled);
    for (const conf of result.cancel || []) {
      for (const t of data.trips) {
        const before = t.items.length;
        t.items = t.items.filter((it) => !(it.confirmation && it.confirmation === conf && (it.type === "hotel" || it.type === "flight")));
        if (t.items.length < before) changes.push(`Removed cancelled booking ${conf}`);
      }
    }
    for (const raw of result.items || []) {
      const it = clean({ ...raw });
      if (it.confirmation && cancelled.has(it.confirmation)) continue; // you cancelled this one
      const key = keyOf(it);
      let existing = null;
      for (const t of data.trips) for (const x of t.items) if (keyOf(x) === key) existing = x;
      if (existing) {
        for (const [k, v] of Object.entries(it)) {
          if (existing[k] === undefined) existing[k] = v;
          else if (k === "travelers") existing.travelers = [...new Set([...existing.travelers, ...v])];
          else if (k === "seats") existing.seats = { ...v, ...existing.seats };
        }
        continue;
      }
      const s = startOf(it), e = endOf(it);
      const home = data.home || ["SFO", "SJC", "OAK"];
      const within = (t, d) => dayDiff(t.start, d) >= -2 && dayDiff(d, t.end) >= -2;
      // A trip is still "open" while its latest flight lands away from home: later bookings belong to it.
      const isOpen = (t) => { const f = t.items.filter((x) => x.type === "flight").sort((a, b) => a.depart.localeCompare(b.depart)).pop(); return f && !home.includes(f.to.code); };
      let trip = data.trips.find((t) => within(t, s)) || data.trips.find((t) => within(t, e)) ||
                 data.trips.find((t) => isOpen(t) && s >= t.start && dayDiff(t.end, s) <= 30);
      if (!trip) {
        const city = cityOf(it);
        trip = { id: `trip-${s.slice(0, 10)}-${Math.random().toString(36).slice(2, 6)}`, title: city, subtitle: "", start: s.slice(0, 10), end: e.slice(0, 10),
          color: COLORS[data.trips.length % COLORS.length], items: [] };
        data.trips.push(trip);
        changes.push(`New trip: ${trip.title}`);
      }
      if (s.slice(0, 10) < trip.start) trip.start = s.slice(0, 10);
      if (e.slice(0, 10) > trip.end) trip.end = e.slice(0, 10);
      // a booking that fills a "nothing found" note replaces it
      trip.items = trip.items.filter((g) => !(g.type === "gap" && (
        (it.type === "hotel" && /lodging/i.test(g.text) && g.start < it.checkout.slice(0, 10) && g.end > it.checkin.slice(0, 10)) ||
        (it.type === "flight" && /no flights/i.test(g.text)))));
      const at = trip.items.findIndex((x) => x.type !== "gap" && startOf(x) > s);
      trip.items.splice(at < 0 ? trip.items.length : at, 0, it);
      changes.push(it.type === "flight" ? `Added ${it.flight} ${it.from.code} → ${it.to.code}` : `Added stay at ${it.name}`);
    }
    data.trips = data.trips.filter((t) => t.items.some((i) => i.type !== "gap") || t.items.length);
    return changes;
  }

  // Joins trip pieces that are really one journey: a trip whose last flight lands away
  // from home absorbs the next trip if it starts within 30 days.
  function consolidate(data) {
    const home = data.home || ["SFO", "SJC", "OAK"];
    const lastFlight = (t) => t.items.filter((x) => x.type === "flight").sort((a, b) => a.depart.localeCompare(b.depart)).pop();
    data.trips.sort((a, b) => a.start.localeCompare(b.start));
    for (let i = 0; i < data.trips.length - 1; ) {
      const a = data.trips[i], b = data.trips[i + 1], f = lastFlight(a);
      const overlaps = b.start <= a.end;
      if (overlaps || (f && !home.includes(f.to.code) && dayDiff(a.end, b.start) <= 30)) {
        a.items = [...a.items, ...b.items].sort((x, y) => startOf(x).localeCompare(startOf(y)));
        if (b.end > a.end) a.end = b.end;
        data.trips.splice(i + 1, 1);
      } else i++;
    }
  }

  // Keep "To check" to real, still-open items: not travel, cancelled, or already in the trips -> gone.
  function tidyReview(data) {
    const confs = [...new Set([...data.trips.flatMap((t) => t.items.map((x) => x.confirmation)), ...(data.cancelled || [])].filter((c) => c && c.length >= 5))];
    return (data.review || []).filter((r) => worthReview(r.subject, r.from, "") && !confs.some((c) => String(r.subject).includes(c))
      && !FINANCIAL_SUBJECT.test(r.subject) && !FINANCIAL_DOMAIN.test(r.domain || "") && !FINANCIAL_SUBJECT.test(r.from || ""));
  }

  // ---------- Gmail + Drive ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const isRateLimit = (e) => e.status === 429 || (e.status === 403 && /rate|quota|limit/i.test(e.detail || ""));
  let lastCall = 0;
  // Gmail allows a limited number of requests per minute per person. Space calls out,
  // and when Google says "slow down", wait and try again (20 s, then 40 s, then 60 s).
  async function api(token, url, opts = {}, onWait) {
    for (let attempt = 0; ; attempt++) {
      const gap = 400 - (Date.now() - lastCall); if (gap > 0) await sleep(gap);
      lastCall = Date.now();
      const r = await fetch(url, { ...opts, headers: { Authorization: "Bearer " + token, ...(opts.headers || {}) } });
      if (r.ok) return r;
      const e = new Error(`Google returned ${r.status}`); e.status = r.status;
      try { e.detail = (await r.json()).error?.message; } catch {}
      if (isRateLimit(e) && attempt < 1) {
        const wait = 60;
        for (let s = wait; s > 0; s--) { onWait?.(`Google asked us to slow down. Continuing in ${s} s…`); await sleep(1000); }
        continue;
      }
      if (isRateLimit(e)) e.rateLimited = true;
      throw e;
    }
  }
  function b64url(data) {
    const bin = atob(data.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder("utf-8").decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }
  async function getBodies(token, msg) {
    let html = "", text = "";
    const walk = async (p) => {
      if (!p) return;
      if (p.parts) for (const c of p.parts) await walk(c);
      const mt = p.mimeType || "";
      if (mt !== "text/html" && mt !== "text/plain") return;
      let data = p.body?.data;
      if (!data && p.body?.attachmentId) {
        data = (await (await api(token, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}/attachments/${p.body.attachmentId}`)).json()).data;
      }
      if (!data) return;
      const s = b64url(data);
      if (mt === "text/html" && !html) html = s; else if (mt === "text/plain" && !text) text = s;
    };
    await walk(msg.payload);
    return { html, text: html ? htmlToText(html) : text };
  }

  // The whole sync. io = { token, email, readData(), writeData(data), onProgress(msg) }
  async function run(io) {
    const today = new Date().toISOString().slice(0, 10);
    const first = await io.readData();
    const st = (first.sync = first.sync || {});
    const mine = (st[io.email] = st[io.email] || { processed: [], last: null });
    // Older versions skipped trips that had already happened; forget what they read so a sync can bring those in.
    if ((mine.rev || 1) < 2) { mine.processed = []; delete mine.last; delete mine.queue; mine.rev = 2; }
    const since = mine.last ? new Date(Date.parse(mine.last) - 7 * 864e5).toISOString().slice(0, 10) : null;
    const wait = (m) => io.onProgress(m);
    const done = new Set(mine.processed);
    const fromRes = new Set(mine.fromRes || []);
    let ids;
    const QUERY_VERSION = 3; // bump whenever the search rules change
    if (mine.queue?.length && mine.queueV !== QUERY_VERSION) { delete mine.queue; delete mine.fromRes; }
    if (!io.months && mine.queue?.length) {
      ids = mine.queue.filter((id) => !done.has(id)); // continue the last search: no new search needed
    } else {
      io.onProgress("Searching Gmail…");
      // io.months: how far back the person chose to look; otherwise only what's new since the last sync.
      const queries = gmailQueries(io.months ? null : since, io.months || 3);
      ids = [];
      try {
        for (const { q, reservations } of queries) {
          let page = "";
          for (let n = 0; n < 2; n++) {
            const r = await (await api(io.token, `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&q=${encodeURIComponent(q)}${page ? "&pageToken=" + page : ""}`, {}, wait)).json();
            for (const m of r.messages || []) { ids.push(m.id); if (reservations) fromRes.add(m.id); }
            if (!r.nextPageToken) break; page = r.nextPageToken;
          }
        }
      } catch (e) {
        if (e.rateLimited) e.message = "Google's Gmail limit is in effect. Wait a few minutes, then tap Sync Gmail again.";
        throw e;
      }
      ids = [...new Set(ids)];
      ids = ids.filter((id) => !done.has(id));
    }
    const PER_RUN = 100; // a big first sync is spread over a few taps
    const batch = ids.slice(0, PER_RUN);
    const results = [], review = [];
    // Confirmation numbers already in the trips: an email about one of them needs no review.
    const knownConfs = new Set(first.trips.flatMap((t) => t.items.map((x) => x.confirmation)).filter((c) => c && c.length >= 5));
    const knownKeys = new Set(first.trips.flatMap((t) => t.items.map(keyOf)).filter(Boolean));
    const label = (it) => it.type === "flight" ? `${it.flight} ${it.from.code} → ${it.to.code}` : it.name;
    // Live report for the sync page: one entry per email read.
    const tell = (e) => io.onEmail?.({ index: i, total: batch.length, ...e });
    io.onPlan?.({ batch: batch.length, total: ids.length });
    let i = 0, stopped = null;
    for (const id of batch) {
      io.onProgress(`Reading email ${++i} of ${batch.length}…`);
      try {
        // Subject and sender first (small); the whole email only if it could be a booking.
        const meta = await (await api(io.token, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`, {}, wait)).json();
        const hdr = (n) => (meta.payload?.headers || []).find((h) => h.name.toLowerCase() === n)?.value || "";
        const subject = hdr("subject"), from = hdr("from"), date = hdr("date");
        if (!allowedToOpen(subject, from, fromRes.has(id))) { results.push({ id, skip: true }); tell({ subject: "", from: "", kind: "private", text: "" }); continue; }
        if (!maybeBooking(subject, from)) { results.push({ id, skip: true }); tell({ subject, from, kind: "skip", text: "Not a booking" }); continue; }
        const msg = await (await api(io.token, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`, {}, wait)).json();
        const bodies = await getBodies(io.token, msg);
        const out = readEmail({ subject, from, html: bodies.html, text: bodies.text });
        if (out) {
          const via = Object.entries(VIA).find(([d]) => from.toLowerCase().includes(d))?.[1];
          if (via) for (const it of out.items) if (it.type === "hotel" && !it.via) it.via = via;
          results.push({ id, out });
          const fresh = out.items.filter((x) => !knownKeys.has(keyOf(x)));
          if (out.cancel.length) tell({ subject, from, kind: "cancel", text: `Cancellation of ${out.cancel.join(", ")}` });
          else if (fresh.length) tell({ subject, from, kind: "new", text: "Added " + fresh.map(label).join(" · ") });
          else tell({ subject, from, kind: "known", text: "Already in your trips" });
        }
        else if (worthReview(subject, from, bodies.text) && ![...knownConfs].some((c) => `${subject}\n${bodies.text}`.includes(c))) {
          results.push({ id });
          review.push({ id, account: io.email, domain: domainOf(from), subject, from: from.replace(/\s*<.*>$/, "").replace(/"/g, ""), date: new Date(date || Date.now()).toISOString().slice(0, 10),
            link: `https://mail.google.com/mail/?authuser=${encodeURIComponent(io.email)}#all/${id}` });
          tell({ subject, from, kind: "check", text: "Couldn't read it: added to To check" });
        } else {
          results.push({ id, skip: true });
          const known = [...knownConfs].some((c) => `${subject}\n${bodies.text}`.includes(c));
          tell({ subject, from, kind: known ? "known" : "skip", text: known ? "Already in your trips" : "Not a travel booking" });
        }
      } catch (e) {
        if (e.rateLimited) { stopped = "rate"; break; } // keep what we have; the next tap continues
        throw e;
      }
    }
    const remaining = ids.length - results.length;
    // Re-read just before writing so an edit made meanwhile (by the other person, or by Claude) isn't lost.
    io.onProgress("Saving to Google Drive…");
    const data = await io.readData();
    const s2 = (data.sync = data.sync || {}), m2 = (s2[io.email] = s2[io.email] || { processed: [], last: null });
    if (m2.queue?.length && m2.queueV !== QUERY_VERSION) { delete m2.queue; delete m2.fromRes; }
    if ((m2.rev || 1) < 2) { m2.processed = []; delete m2.last; delete m2.queue; m2.rev = 2; }
    const changes = [];
    const firstStart = (r) => r.out.items.map(startOf).sort()[0] || "9999";
    for (const r of results.filter((x) => x.out).sort((a, b) => firstStart(a).localeCompare(firstStart(b)))) changes.push(...merge(data, r.out, today));
    consolidate(data);
    data.review = tidyReview(data);
    const known = new Set((data.review || []).map((x) => x.id));
    data.review = [...(data.review || []), ...review.filter((x) => !known.has(x.id))];
    m2.processed = [...new Set([...m2.processed, ...results.map((r) => r.id)])].slice(-3000);
    const handled = new Set(results.map((r) => r.id));
    m2.queue = ids.filter((id) => !handled.has(id)); // emails still to read: the next tap starts here, without searching again
    m2.fromRes = m2.queue.filter((id) => fromRes.has(id));
    m2.queueV = QUERY_VERSION;
    if (!m2.queue.length) { delete m2.queue; delete m2.fromRes; m2.last = new Date().toISOString(); }
    data.updated = today;
    await io.writeData(data);
    if (!results.length && stopped) { const e = new Error("Google's Gmail limit is in effect. Your place is saved: wait a few minutes, then tap Sync Gmail again."); e.rateLimited = true; throw e; }
    return { data, changes, review: review.length, scanned: results.length, remaining: Math.max(0, remaining) };
  }

  const api_ = { allowedToOpen, gmailQueries, tidyReview, maybeBooking, worthReview, isRateLimit, htmlToText, readEmail, merge, consolidate, gmailQuery, run, parseDate, parseTime };
  if (typeof module !== "undefined") module.exports = api_;
  root.WWSync = api_;
})(typeof window !== "undefined" ? window : globalThis);
