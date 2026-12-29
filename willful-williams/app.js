{
const app = document.getElementById('app'), F = FSRS, sched = F.fsrs({ enable_fuzz: true });
const KEY = 'ww.progress', OPT = 'ww.options', ZH = 'ww.cards', DRAFT = 'ww.paste', SAVED = 'ww.backup', UNSENT = 'ww.unsent', DONE = 'ww.import', NEW = 10;
const load = Local.get, store = Local.set;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dayOf = t => { const d = new Date(t); return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate() };
const now = () => Date.now(), endToday = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return +d };
const NUM = ['stability', 'difficulty', 'elapsed_days', 'scheduled_days', 'reps', 'lapses', 'learning_steps', 'state', 'due', 'last_review', 'first', 'at'];
const clean = o => { const c = {}; for (const k of NUM) { c[k] = Number(o?.[k]); if (!Number.isFinite(c[k])) return null } return c };
const ZID = /^z[a-z0-9]{6,20}$/;
const cleanZh = o => o && typeof o.han === 'string' ? { han: o.han, pin: String(o.pin ?? ''), en: String(o.en ?? ''), n: Number(o.n) || 0, at: Number(o.at) || 0, gone: !!o.gone } : null;

let cards = {}, zh = {}, extra = { ja: 0, zh: 0 }, moreRev = { ja: 0, zh: 0 }, S = null, view = 'home', drafts = null, skipped = 0, editing = null;
let account = null, sync = 'loading', note = '';
const GOALS = [20, 40, 80, 0], opts = { front: { ja: 'audio', zh: 'text' }, goal: 40 }; // goal: reviews a day in each deck, 0 for no limit
{ const o = load(OPT, {}), f = o.front; if (GOALS.includes(o.goal)) opts.goal = o.goal; if (f) for (const k of ['ja', 'zh']) if (['audio', 'text'].includes(f[k])) opts.front[k] = f[k] }
for (const [id, c] of Object.entries(load(KEY, {}))) if (clean(c)) cards[id] = clean(c);
for (const [id, c] of Object.entries(load(ZH, {}))) if (ZID.test(id) && cleanZh(c)) zh[id] = cleanZh(c);

/* a deck is a list of notes: { id, deck, word, en } plus what its back shows */
const DECKS = {
  zh: { name: 'Chinese', glyph: '中', lang: 'zh-CN', text: 'Characters' },
  ja: { name: 'Japanese', glyph: 'あ', lang: 'ja', text: 'Word' }
};
const JA = WORDS.map(w => ({ ...w, deck: 'ja' }));
let zhNotes = null; // rebuilt after any change to the Chinese cards
const notes = d => d === 'ja' ? JA : zhNotes ??= Object.entries(zh).filter(([, c]) => !c.gone).sort((a, b) => a[1].n - b[1].n).map(([id, c]) => ({ id, deck: 'zh', ...c, say: c.han }));

/* saving: this device first, then the account. What still has to be sent is remembered, so closing the app loses nothing */
const unsent = new Set([].concat(load(UNSENT, []))); let sending = false, behind = false;
const saved = id => id[0] === '@' ? zh[id.slice(1)] : cards[id];
const keepUnsent = () => store(UNSENT, [...unsent]);
function push(...ids) { for (const id of ids) unsent.add(id); keepUnsent(); if (account) behind ? syncNow() : flush() }
async function flush() {
  if (sending || !account) return; sending = true; const uid = Account.uid;
  if (unsent.size > 20) setSync('sending');
  try {
    while (unsent.size) {
      const ids = [...unsent].slice(0, 400), sent = ids.map(saved);
      const list = ids.map((id, i) => ({ kind: id[0] === '@' ? 'cards' : 'progress', id: id.replace('@', ''), value: sent[i] })).filter(x => x.value);
      if (list.length) await Account.save(list);
      if (Account.uid !== uid) break;
      ids.forEach((id, i) => { if (saved(id) === sent[i]) unsent.delete(id) }); keepUnsent();
    }
    if (Account.uid === uid) setSync('ok');
  } catch { if (Account.uid === uid) { behind = true; setSync('fail') } }
  sending = false; if (account && Account.uid !== uid) flush();
}
function setSync(v) { sync = v; const e = document.getElementById('saved'); if (e) e.innerHTML = savedHtml() }
const SYNC = { loading: 'Checking your account.', sending: 'Saved on this device. Copying to your account.', ok: 'Saved to your account, with a copy on this device.', local: 'Saved on this device only.', signedout: 'Saved on this device only. Sign in to keep an online copy.', fail: "Saved on this device. It will reach your account when you're back online.", signin: "Sign-in didn't finish. Your cards are still saved on this device." };
const savedHtml = () => `${SYNC[sync]}${sync === 'signedout' || sync === 'signin' ? '<button class="link" data-a="signin">Sign in with Google</button>' : ''}`;
const footer = () => `<div id="saved" role="status">${savedHtml()}</div>`;
const redraw = () => { if (view === 'home') home(); else if (view === 'settings') settings(); else if (view === 'find' && !editing) list() };
/* keep whichever copy of a card is further along. took: copied to this device. missing: the other side needs these,
   judged from every card when data is everything it has (full), otherwise only from the cards in data */
const newer = (a, b) => !b || a.reps > b.reps || (a.reps === b.reps && a.at > b.at);
function merge(data, full) {
  const remote = {}, rz = {}, missing = [], took = [];
  for (const [id, x] of Object.entries(data?.progress || {})) { const v = clean(x); if (v && (ZID.test(id) || JA.some(w => w.id === id))) remote[id] = v }
  for (const [id, x] of Object.entries(data?.cards || {})) { const v = cleanZh(x); if (v && ZID.test(id)) rz[id] = v }
  for (const id in remote) if (newer(remote[id], cards[id])) { cards[id] = remote[id]; took.push(id) }
  for (const id in full ? cards : remote) if (newer(cards[id], remote[id])) missing.push(id);
  for (const id in rz) if (!zh[id] || rz[id].at > zh[id].at) { zh[id] = rz[id]; took.push('@' + id) }
  for (const id in full ? zh : rz) if (!rz[id] || zh[id].at > rz[id].at) missing.push('@' + id);
  zhNotes = null; const a = store(KEY, cards), b = store(ZH, zh); return { took, missing, stored: a && b };
}
let busy = false, synced = 0;
async function syncNow() {
  if (busy || !Account.uid) return; busy = true;
  let again = false;
  try {
    const data = await Account.load(); again = data.uid !== Account.uid;
    if (!again) {
      const { took, missing, stored } = merge(data, data.full);
      took.forEach(id => unsent.delete(id)); missing.forEach(id => unsent.add(id));
      if (keepUnsent() && stored) data.done(); // otherwise the next sync reads the same changes again
      account = Account; behind = false; synced = now(); setSync(unsent.size ? 'sending' : 'ok'); flush();
    }
  } catch { if (Account.uid) setSync('fail') }
  busy = false; if (again) return syncNow(); redraw();
}
Account.start(on => { if (on) syncNow(); else { account = null; setSync(Account.available ? 'signedout' : 'local'); redraw() } }, () => setSync('signin')).catch(() => { setSync('fail'); redraw() });
setTimeout(() => { if (sync === 'loading') { setSync('fail'); redraw() } }, 8000);
addEventListener('online', syncNow);
document.addEventListener('visibilitychange', () => { if (!document.hidden && now() - synced > 6e4) { syncNow(); redraw() } });

/* sound: the phone's own voices, which also work offline */
const synth = self.speechSynthesis; let voices = [];
const getV = () => voices = synth?.getVoices() || []; getV(); synth?.addEventListener?.('voiceschanged', getV);
const PICK = { ja: [/^ja/i, /kyoko|o-ren|google/i], 'zh-CN': [/^(zh[-_](cn|hans)|cmn)/i, /tingting|ting-ting|google/i] };
function speak(text, lang) {
  if (!synth) return; synth.cancel();
  const u = new SpeechSynthesisUtterance(text), vs = voices.filter(v => PICK[lang][0].test(v.lang)), v = vs.find(v => PICK[lang][1].test(v.name)) || vs[0];
  u.lang = lang === 'ja' ? 'ja-JP' : lang; u.rate = .85; if (v) u.voice = v; synth.speak(u);
}
const hush = () => synth?.cancel();
const sayNote = w => speak(w.say, DECKS[w.deck].lang);

/* tones: read from the card's own pinyin when it has one syllable for each character, otherwise from the pinyin library */
const MARK = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 }, isHan = c => /\p{Script=Han}/u.test(c);
const SYL = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:(?:iang|iong|uang|ang|eng|ing|ong)(?![aeiouv])|(?:ian|uan|van|an|en|in|un|vn)(?![aeiouv])|er(?![aeiouv])|iao|uai|ai|ei|ao|ou|ua|uo|ui|iu|ie|ia|ve|ue|[aeiouv])/y;
function syllables(pin) { // 'chāoshì' to [['chāo', 1], ['shì', 4]], or null if it doesn't read as pinyin
  let plain = ''; const src = [], tone = [];
  for (const ch of pin.normalize('NFD')) {
    const i = plain.length - 1;
    if (MARK[ch] && i >= 0) { tone[i] = MARK[ch]; src[i] += ch } else if (ch === '\u0308' && i >= 0) { plain = plain.slice(0, i) + 'v'; src[i] += ch } else if (!/\p{M}/u.test(ch)) { plain += ch.toLowerCase(); src.push(ch) }
  }
  if (plain.length !== src.length) return null;
  const out = [];
  for (let i = 0; i < plain.length;) {
    if (!/[a-z]/.test(plain[i])) { i++; continue }
    SYL.lastIndex = i; const m = SYL.exec(plain); if (!m) return null;
    const ts = tone.slice(i, i + m[0].length).filter(Boolean); if (ts.length > 1) return null;
    out.push([src.slice(i, i + m[0].length).join('').normalize('NFC'), ts[0] || 0]); i += m[0].length;
  }
  return out.some(x => x[1]) ? out : null;
}
const toneMemo = new Map();
function tones(han, pin) { // one [pinyin, tone] for each Chinese character, or null
  const key = han + '|' + pin; if (toneMemo.has(key)) return toneMemo.get(key);
  const n = [...han].filter(isHan).length; let t = syllables(pin || '');
  if (t?.length !== n) {
    t = null; if (!self.pinyinPro) return null;
    const o = { type: 'array', nonZh: 'removed' }, p = pinyinPro.pinyin(han, o), k = pinyinPro.pinyin(han, { ...o, pattern: 'num' }); if (p.length === n) t = p.map((x, i) => [x, +k[i] || 0]);
  }
  toneMemo.set(key, t); return t;
}
const tint = (han, pin, t = tones(han, pin)) => { let i = 0; return [...han].map(c => t && isHan(c) ? `<span class="t${t[i++][1]}">${esc(c)}</span>` : esc(c)).join('') };
const bare = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/* what is waiting today. Reviews stop at the daily goal, counting what was already reviewed today; the most overdue come first */
const startToday = () => new Date().setHours(0, 0, 0, 0), known = w => cards[w.id]?.state === 2;
const waiting = d => { const end = endToday(); return notes(d).filter(w => cards[w.id]?.due <= end).sort((a, b) => cards[a.id].due - cards[b.id].due) };
const didRev = d => { const t0 = startToday(); return notes(d).filter(w => cards[w.id]?.at >= t0 && cards[w.id].first < t0).length };
const didNew = d => { const t0 = startToday(); return notes(d).filter(w => cards[w.id]?.first >= t0).length };
const due = d => {
  const all = waiting(d); if (!opts.goal) return all;
  let left = opts.goal + moreRev[d] - didRev(d);
  return all.filter(w => !known(w) || left-- > 0);
};
const fresh = d => notes(d).filter(w => !cards[w.id]).slice(0, Math.max(0, NEW + extra[d] - didNew(d)));
const counts = d => { const u = due(d); return { fresh: fresh(d).length, learn: u.filter(w => !known(w)).length, review: u.filter(known).length, waiting: waiting(d).filter(known).length, unseen: notes(d).filter(w => !cards[w.id]).length } };
const total = c => c.fresh + c.learn + c.review;
const top0 = () => scrollTo(0, 0);
const svg = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = { x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), back: svg('<path d="M15 5l-7 7 7 7"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), find: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.500 4.500"/>'),
  undo: svg('<path d="M9 4L4 9l5 5M4 9h10a5.500 5.500 0 0 1 0 11h-2"/>'), pen: svg('<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/>'), say: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.500 6a8 8 0 0 1 0 12"/>'),
  set: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>') };
const ib = (a, label, icon, more = '') => `<button class="ib" data-a="${a}" aria-label="${label}" ${more}>${icon}</button>`;
const cardsN = n => `${n.toLocaleString('en')} ${n === 1 ? 'card' : 'cards'}`;

function block(d, c) {
  const k = DECKS[d], n = total(c), any = notes(d).length, busy1 = sync === 'loading', zhB = d === 'zh', goal = opts.goal;
  const [a, sub, big, small] = busy1 ? ['', 'Loading your progress', '', ''] : !any ? ['add', 'No cards yet. Tap to paste your lesson notes.', '', '']
    : n ? ['start', c.review < c.waiting ? `${c.waiting.toLocaleString('en')} waiting, ${goal} a day` : [c.learn + c.review && `${c.learn + c.review} to review`, c.fresh && `${c.fresh} new`].filter(Boolean).join(', '), n, n === 1 ? 'card today' : 'cards today']
    : c.waiting ? ['morerev', `Done for today. ${c.waiting.toLocaleString('en')} still waiting.`, 'Done', `Tap for ${Math.min(20, c.waiting)} more`] : c.unseen ? ['more', `Done for today. Tap for ${Math.min(10, c.unseen)} new cards.`, 'Done', `Tap for ${Math.min(10, c.unseen)} new cards`] : ['', 'All done for today', 'Done', 'Nothing left today'];
  return `<button class="block ${d}" data-a="${a}" data-d="${d}" data-n="${[c.fresh, c.learn, c.review]}" ${a ? '' : 'disabled'}><span class="top"><span><strong>${k.name}</strong><span class="sub">${zhB && !n && big ? '' : sub}</span></span><span class="glyph" lang="${k.lang}">${k.glyph}</span></span>
${zhB && big ? `<span class="low"><span><span class="num ${n ? '' : 'w'}">${big}</span><span>${small}</span></span>${a ? '<span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span>' : ''}</span>` : ''}</button>`;
}
function lastBackup() { const t = load(SAVED, 0), n = t ? Math.round((startToday() - new Date(t).setHours(0, 0, 0, 0)) / 864e5) : -1; return n < 0 ? '' : n === 0 ? 'Backed up today.' : n === 1 ? 'Backed up yesterday.' : `Backed up ${n} days ago.` }
function home() {
  view = 'home'; S = null; editing = null; hush(); app.className = 'home';
  const c = { ja: counts('ja'), zh: counts('zh') }, both = sync !== 'loading' && total(c.ja) && total(c.zh);
  app.innerHTML = `<div class="bar"><b>Willful Williams</b>${ib('settings', 'Settings', I.set)}</div>
${note ? `<p class="hint2" id="note" role="status" style="padding-bottom:12px">${note}</p>` : ''}${block('zh', c.zh)}${block('ja', c.ja)}
${both ? `<button class="both" data-a="both">Study both, ${total(c.ja) + total(c.zh)} cards</button>` : ''}
<div class="two"><button data-a="add">${I.plus}Add notes</button><button data-a="find">${I.find}Find a card</button></div>
<div class="keep">${footer()}${account ? '' : '<button class="link" data-a="backup">Back up</button>'}</div>`;
  if (notes('zh').length && !self.pinyinPro) setTimeout(() => pinLib().catch(() => {}), 300);
}

/* finding, hearing and editing cards */
const look = { d: 'zh', q: '', f: 'all', n: 0, open: null, items: [] };
const FILTERS = { all: 'All', due: 'Due today', learn: 'Learning', new: 'New' };
const when = w => { const c = cards[w.id]; if (!c) return 'New'; if (c.due <= endToday()) return 'Today'; const n = Math.ceil((c.due - endToday()) / 864e5); return n === 1 ? 'Tomorrow' : n < 14 ? n + ' days' : n < 60 ? Math.round(n / 7) + ' weeks' : n < 700 ? Math.round(n / 30) + ' months' : Math.round(n / 365) + ' years' };
function find() {
  if (!notes(look.d).length) look.d = 'ja';
  view = 'find'; S = null; app.className = 'find'; const zhN = notes('zh').length;
  app.innerHTML = `<div class="bar">${ib('home', 'Back', I.back)}<div class="seg">${Object.entries(DECKS).map(([d, k]) => `<button data-a="deck" data-d="${d}" aria-pressed="${look.d === d}">${k.name}</button>`).join('')}</div>${ib('add', 'Add cards', I.plus)}</div>
<div id="list"></div>
<div class="dock"><div class="chips">${Object.entries(FILTERS).map(([f, t]) => `<button data-a="filter" data-f="${f}" aria-pressed="${look.f === f}">${t}</button>`).join('')}</div>
<label class="search">${I.find}<input type="search" id="q" aria-label="Search cards" placeholder="${look.d === 'zh' ? 'Characters, pinyin or English' : 'Kana, romaji or English'}" value="${esc(look.q)}" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="search"></label></div>`;
  list();
  if (!self.pinyinPro) pinLib().then(() => { if (view === 'find' && !editing) list(true) }, () => {});
}
function matches() {
  const end = endToday(), q = bare(look.q.trim()), flat = q.replace(/[\s']/g, ''), f = look.f, c = w => cards[w.id];
  let ws = notes(look.d).filter(w => f === 'all' || (f === 'new' ? !c(w) : c(w) && (f === 'due' ? c(w).due <= end : c(w).state !== 2)));
  if (q) ws = ws.filter(w => w.deck === 'zh' ? w.han.includes(look.q.trim()) || bare(w.pin).replace(/[\s']/g, '').includes(flat) || w.en.toLowerCase().includes(q) : w.kana.includes(look.q.trim()) || (w.kanji || '').includes(look.q.trim()) || w.ro.replace(/\s/g, '').toLowerCase().includes(flat) || w.en.toLowerCase().includes(q));
  return look.d === 'ja' || f === 'new' ? ws : ws.sort((a, b) => (c(a)?.due ?? 9e15) - (c(b)?.due ?? 9e15));
}
const listRow = (w, i, all) => {
  if (editing === w.id) return draftHtml(w, 'edit');
  const ja = w.deck === 'ja', long = !ja && [...w.han].length > 6;
  return `${ja && look.f === 'all' && !look.q && w.l !== all[i - 1]?.l ? `<h2>${LESSONS[w.l][0]}</h2>` : ''}<div class="row"><button class="w" data-a="hear" data-id="${w.id}" aria-expanded="${look.open === w.id}"><span><span class="l"><b lang="${ja ? 'ja' : 'zh-CN'}" class="${long ? 's' : ''}">${ja ? w.kana : tint(w.han, w.pin)}</b><span class="pin">${esc(ja ? w.ro : w.pin)}</span></span><span class="m">${esc(w.en)}${ja && w.kanji ? ` <span lang="ja">${w.kanji}</span>` : ''}</span></span><span class="st">${when(w)}</span></button>
${look.open === w.id ? `${long ? `<p class="hint2 pin" style="margin:0 0 12px">${esc(w.pin)}</p>` : ''}<div class="more2"><button data-a="hear2" data-id="${w.id}">${I.say}Hear it</button>${ja ? '' : `<button data-a="edit" data-id="${w.id}">${I.pen}Edit</button>`}</div>` : ''}</div>`;
};
let watch = null;
function list(keep) {
  const e = document.getElementById('list'); if (!e) return;
  look.items = matches(); look.n = Math.min(look.items.length, Math.max(40, keep ? look.n : 0));
  e.innerHTML = look.items.length ? look.items.slice(0, look.n).map(listRow).join('') : `<p class="hint2" style="padding-top:20px">${look.q ? 'No cards match that.' : look.f === 'due' ? 'Nothing is due today.' : 'No cards here.'}</p>`;
  watch?.disconnect(); if (look.n < look.items.length) grow(e);
}
function grow(e) {
  const end = document.createElement('div'); end.style.height = '1px'; e.append(end);
  watch = new IntersectionObserver(x => { if (!x[0].isIntersecting) return; watch.disconnect(); end.remove(); const from = look.n; look.n = Math.min(look.items.length, from + 60); e.insertAdjacentHTML('beforeend', look.items.slice(from, look.n).map((w, i) => listRow(w, from + i, look.items)).join('')); if (look.n < look.items.length) grow(e) }, { rootMargin: '1200px' });
  watch.observe(end);
}

function settings() {
  view = 'settings'; S = null; app.className = 'settings'; const msg = document.getElementById('bmsg')?.textContent;
  const seg = (a, d, xs, on) => `<div class="seg">${xs.map(([v, t]) => `<button data-a="${a}" data-d="${d}" data-v="${v}" aria-pressed="${String(on) === String(v)}">${t}</button>`).join('')}</div>`;
  app.innerHTML = `<div class="bar">${ib('home', 'Back', I.back)}<b>Settings</b><span class="ib"></span></div><div class="page">
<div class="set"><span>Reviews a day</span>${seg('goal', '', GOALS.map(g => [g, g || 'All']), opts.goal)}<small>In each deck, plus up to ${NEW} new cards.</small></div>
${Object.entries(DECKS).map(([d, k]) => `<div class="set"><span>${k.name} cards start with</span>${seg('front', d, [['text', k.text], ['audio', 'Audio']], opts.front[d])}</div>`).join('')}
<h2>Backup</h2>${footer()}<p class="hint2">${lastBackup() || 'A backup holds your Chinese cards and all your progress.'}</p>
<button class="alt" data-a="backup">Save a backup file</button><label class="alt file">Restore from a backup<input type="file" id="restore" accept=".json,application/json"></label>${account ? '<button class="alt" data-a="signout">Sign out</button>' : ''}<p class="hint2" id="bmsg" role="status">${msg || ''}</p></div>`;
}

/* studying: due cards first, then new ones; two decks take turns */
function start(ds) {
  const mix = ls => { const o = []; for (let i = 0; ls.some(l => i < l.length); i++) ls.forEach(l => i < l.length && o.push(l[i])); return o };
  S = { hist: [], q: [...mix(ds.map(due)), ...mix(ds.map(fresh))], done: 0, flip: false, peek: false, edit: false }; view = 'study'; study(true); top0();
}
const sched4 = w => { const c = cards[w.id], t = new Date(); return sched.repeat(c ? { ...c, due: new Date(c.due), last_review: new Date(c.last_review) } : F.createEmptyCard(t), t) };
const gap = ms => { const d = Math.round(ms / 864e5); return ms < 36e5 ? Math.max(1, Math.round(ms / 6e4)) + ' min' : ms < 864e5 ? Math.round(ms / 36e5) + ' hr' : d < 30 ? d + ' d' : Math.round(d / 30) + ' mo' };
const kana = w => `<span class="kana" lang="ja" style="--k:clamp(26px,${Math.min(20, 82 / w.m.length)}vw,${Math.min(110, 560 / w.m.length)}px)">${w.m.map(([k, r]) => `<span>${k}<i lang="en">${r}</i></span>`).join('')}</span>${w.kanji ? `<span class="kanji" lang="ja">${w.kanji}</span>` : ''}`;
const LINE = ['<path d="M44 26H56"/>', '<path d="M8 14H92"/>', '<path d="M8 42L92 10"/>', '<path d="M8 20C26 48 48 52 60 38L92 10"/>', '<path d="M8 8L92 44"/>'];
const size = n => n < 10 ? 'clamp(44px,17vw,84px)' : n < 22 ? 'clamp(36px,13.500vw,64px)' : n < 45 ? 'clamp(28px,9.500vw,44px)' : n < 100 ? '26px' : '20px';
const few = w => { const cs = [...w.han]; return cs.length <= 4 && cs.every(isHan) ? cs : null };
/* another card that uses this word, the shortest first */
function also(w) {
  const n = [...w.han].length; if (n > 6 || !few(w) && n > 4) return '';
  const x = notes('zh').filter(o => o.en && o.han.length >= w.han.length + 2 && o.han.length <= 24 && o.han.includes(w.han)).sort((a, b) => a.han.length - b.han.length)[0]; if (!x) return '';
  const i = x.han.indexOf(w.han); return `<button class="ex" data-a="also" data-id="${x.id}" aria-label="Hear the sentence"><small>Also in your deck</small><b lang="zh-CN">${esc(x.han.slice(0, i))}${tint(w.han, w.pin)}${esc(x.han.slice(i + w.han.length))}</b><span>${esc(x.en)}</span></button>`;
}
function study(sound) {
  const w = S.q[0]; if (!w) return leave();
  const back = S.flip, ja = w.deck === 'ja', audio = opts.front[w.deck] === 'audio' && !S.peek, cs = ja ? null : few(w), n = ja ? 0 : [...w.han].length;
  app.className = 'study';
  const bar = `<div class="bar">${ib('quit', 'Stop studying', I.x)}<b>${S.q.length} to go</b>${ib('undo', 'Undo last card', I.undo, S.hist.length ? '' : 'style="visibility:hidden"')}</div>`;
  if (S.edit) { app.innerHTML = `${bar}<div class="page">${draftHtml(w, 'edit')}</div>`; return }
  const tag = cards[w.id] ? '' : '<span class="tag">New card</span>';
  let mid, foot;
  if (!back) {
    const word = ja ? kana(w) : cs ? `<span class="big ${cs.length === 4 ? 'sq' : ''}" lang="zh-CN" style="--n:${cs.length}">${cs.map(c => `<span>${c}</span>`).join('')}</span>` : `<span class="text" lang="zh-CN" style="--k:${size(n)}">${esc(w.han)}</span>`;
    mid = audio ? `<div class="face">${tag}<button class="listen" data-a="say" aria-label="Play the audio again">${I.say}</button><button class="link" data-a="peek">Can't listen? Show the word</button></div>` : `<button class="face" data-a="flip" aria-label="Show answer">${tag}${word}</button>`;
    foot = `<div class="foot show">${audio ? '' : ib('say', 'Hear it', I.say)}<button data-a="flip">Show answer</button></div>`;
  } else {
    const t = ja ? null : tones(w.han, w.pin), g = sched4(w), len = w.en.length;
    if (!ja && !t && !self.pinyinPro) pinLib().then(() => { if (S?.q[0] === w && S.flip && !S.edit) study(false) }, () => {});
    mid = (ja ? `<button class="blocks" data-a="say" aria-label="Hear it" style="--n:1"><span class="b3">${kana(w)}</span></button>`
      : cs && t ? `<button class="blocks ${cs.length === 4 ? 'sq' : ''}" data-a="say" aria-label="Hear ${esc(w.pin)}" style="--n:${cs.length}">${cs.map((c, i) => `<span class="b${t[i][1]}"><b lang="zh-CN">${c}</b><span class="pin">${esc(t[i][0])}</span><svg viewBox="0 0 100 52" aria-hidden="true">${LINE[t[i][1]]}</svg></span>`).join('')}</button>`
      : `<div class="sent"><span class="text" lang="zh-CN" style="--k:${size(n)}">${tint(w.han, w.pin, t)}</span><div><span class="pin">${esc(w.pin)}</span>${ib('say', 'Hear it', I.say)}</div></div>`)
      + `<div class="ans"><div class="h"><div class="en" style="--e:${len < 24 ? 32 : len < 60 ? 25 : 20}px">${esc(w.en)}</div>${ja ? '' : ib('fix', 'Edit this card', I.pen)}</div>${ja ? `<button class="ex" data-a="ex" aria-label="Hear the example"><b lang="ja">${w.ex}</b><span>${w.exr}</span><span>${w.exe}</span></button><p class="hint2" style="margin:0">${w.note}</p>` : also(w)}</div>`;
    foot = `<div class="foot grades">${['Again', 'Hard', 'Good', 'Easy'].map((x, i) => `<button data-a="grade" data-g="${i + 1}">${x}<small>${gap(g[i + 1].card.due - now())}</small></button>`).join('')}</div>`;
  }
  app.innerHTML = bar + mid + foot;
  if (sound && (audio || back)) sayNote(w);
}
function leave() { home(); top0() }
function grade(r) {
  S.hist.push({ q: [...S.q], id: S.q[0].id, was: cards[S.q[0].id] }); const w = S.q.shift(), t = now(), c = sched4(w)[r].card, first = cards[w.id]?.first ?? t;
  cards[w.id] = clean({ ...c, due: +c.due, last_review: +c.last_review, first, at: t });
  if (!store(KEY, cards) && !account) setSync('fail'); push(w.id);
  // still learning: ask again a few cards later in this session
  if (c.state !== 2) S.q.splice(Math.min(r === 1 ? 3 : 6, S.q.length), 0, w);
  S.done++; S.flip = S.peek = false; study(true); top0();
}
function undo() {
  const h = S.hist.pop(); if (!h) return;
  if (h.was) cards[h.id] = h.was; else delete cards[h.id];
  store(KEY, cards); push(h.id); S.q = h.q; S.done--; S.flip = S.peek = S.edit = false; hush(); study(false); top0();
}

/* pasted notes to draft cards */
const HAN = /\p{Script=Han}(?:[\p{Script=Han}，、。！？…·\s]*[\p{Script=Han}。！？])?/u, TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;
const vowels = s => (s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiouü]+/gi) || []).length;
const trim = s => s.replace(/^[\s\-–—:：=|/,，;；.。()（）\[\]【】•·*]+|[\s\-–—:：=|/,，;；(（\[【•·*]+$/g, '').replace(/\s+/g, ' ');
function split(rest, n) { // rest of a line without its characters: pinyin first or in brackets, then meaning
  rest = rest.normalize('NFC'); const tok = rest.split(/([\s()（）\[\]\/|=:：,，;；–—-]+)/), pin = [], left = []; let got = 0, on = false, ended = false;
  for (const t of tok) {
    const word = /[a-zü]/i.test(t), mark = TONE.test(t) || /^([a-zü]+[1-5])+$/i.test(t);
    if (word && !ended && (mark || (on && got < n && /^[a-zü']{1,6}$/i.test(t) && got + vowels(t) <= n && /^(de|le|ma|ne|ba|zi|men|ge|me|shang|xia|li|xie|you|fu|a|tou|shi|jie|di|ba|mei|guo|zhe|na|bian|sheng|huan|si|ta|qi|lai|qu|kan|er)$/i.test(t)))) { pin.push(t); got += vowels(t); on = true }
    else { if (word && on) ended = true; if (!on || ended || !/^[\s-]*$/.test(t)) left.push(t) }
  }
  return { pin: pin.join(' '), en: trim(left.join('')).replace(/\(\s*\)|（\s*）/g, '').trim() };
}
function parse(text) {
  const out = []; skipped = 0;
  for (let line of text.normalize('NFC').split(/\r?\n/)) {
    line = line.replace(/^\s*(?:[-–—•●○*▪]|\(?\d{1,3}[.)、])\s*/, '').trim(); if (!line) continue;
    const m = line.match(HAN);
    if (m) { const h = m[0].replace(/\s+/g, ''), n = [...h].filter(c => /\p{Script=Han}/u.test(c)).length; out.push({ han: h, ...split(line.slice(0, m.index) + ' ' + line.slice(m.index + m[0].length), n), n }); continue }
    const last = out[out.length - 1]; // pinyin or meaning on its own line belongs to the card above
    if (last && !last.en) { const p = split(line, last.n); if (p.pin && !last.pin) last.pin = p.pin; if (p.en) last.en = p.en } else skipped++;
  }
  const have = new Set(notes('zh').map(w => w.han)), seen = new Set();
  return out.map(({ han, pin, en }) => { const dup = have.has(han) ? 'Already in your deck' : seen.has(han) ? 'Repeated in these notes' : ''; seen.add(han); return { han, pin, en, dup, auto: false } }).map(x => ({ ...x, drop: !!x.dup }));
}
let pinReady; const pinLib = () => pinReady ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/pinyin.js'; s.onload = () => ok(self.pinyinPro); s.onerror = () => { pinReady = null; no() }; document.head.append(s) });
function draftHtml(x, i) {
  const e = i === 'edit', f = (k, ph) => `<input id="d-${i}-${k}" data-i="${i}" data-k="${k}" value="${esc(x[k])}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" autocapitalize="off" ${k === 'han' ? 'lang="zh-CN"' : ''} class="${k === 'en' && !x.en ? 'need' : ''}">`;
  if (x.drop) return `<div class="draft"><div class="f"><span><b lang="zh-CN">${esc(x.han)}</b> ${x.dup || 'Left out'}</span><button data-a="keep" data-i="${i}">Add anyway</button></div></div>`;
  return `<div class="draft"><div class="h">${f('han', 'Characters')}${f('pin', 'Pinyin')}</div>${f('en', 'Meaning')}<div class="f">${e ? '<button data-a="remove">Delete card</button><button data-a="saveedit">Save</button>' : `<span>${x.auto ? 'Pinyin filled in for you' : ''}</span><button data-a="drop" data-i="${i}">Leave out</button>`}</div></div>`;
}
function add() {
  view = 'add'; app.className = 'add';
  app.innerHTML = `<div class="bar">${ib('home', 'Back', I.back)}<b>Add notes</b><span class="ib"></span></div><div class="page"><h1>Paste your lesson notes</h1>
<label class="t" for="paste">One word or sentence per line works best</label><textarea id="paste" placeholder="学习 xuéxí to study&#10;图书馆 - library&#10;你今天忙吗？ Are you busy today?">${esc(load(DRAFT, ''))}</textarea>
<button class="go" data-a="parse">Make cards</button><p class="hint2" id="msg" role="status">Missing pinyin is filled in. You check every card before it's saved.</p></div>`;
}
const ready = () => drafts.filter(x => !x.drop && x.han.trim() && x.en.trim()).length;
function review() {
  view = 'review'; app.className = 'review'; const need = drafts.filter(x => !x.drop && !x.en.trim()).length;
  app.innerHTML = `<div class="bar">${ib('add', 'Back to your notes', I.back)}<b>Check your cards</b><span class="ib"></span></div><div class="page" style="padding-bottom:0">
<p class="hint2" style="margin-top:0">${need ? `${need} ${need === 1 ? 'card needs' : 'cards need'} a meaning. ` : ''}${skipped ? `${skipped} ${skipped === 1 ? 'line' : 'lines'} without Chinese left out.` : ''}</p>
${drafts.map(draftHtml).join('')}<div class="save"><button class="go" id="saveall" data-a="saveall"></button></div></div>`; saveLabel();
}
const saveLabel = () => { const b = document.getElementById('saveall'); if (b) { const n = ready(); b.disabled = !n; b.textContent = n ? `Save ${n} ${n === 1 ? 'card' : 'cards'}` : 'Add a meaning to save' } };
function putZh(id, c) { zh[id] = { ...c, at: now() }; zhNotes = null; store(ZH, zh); push('@' + id) }
let editBuf = null;

async function backup() {
  const d = new Date(), name = `willful-williams-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  const done = () => { store(SAVED, now()); note = ''; const b = document.getElementById('bmsg'); if (view === 'settings') { b.textContent = 'Backup saved.'; settings() } else if (view === 'home') { note = 'Backup saved. Keep the file somewhere safe.'; home(); note = '' } };
  const file = new File([JSON.stringify({ app: 'willful-williams', version: 1, progress: cards, cards: zh })], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) return navigator.share({ files: [file] }).then(done, () => {});
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); done();
}
async function restore(file) {
  let text = "That file isn't a Willful Williams backup.";
  try { const d = JSON.parse(await file.text()); if (d.app === 'willful-williams') { push(...merge(d).took); text = 'Backup restored. Where a card had newer progress here, that was kept.' } } catch {}
  settings(); document.getElementById('bmsg').textContent = text;
}

/* a link ending in #import=KEY adds the encrypted cards in import/cards.bin, once. The # stays in the address and the manifest goes,
   so a Home Screen icon made from the link keeps it: on an iPhone that icon has its own storage and has to import again */
async function importLink() {
  const key = location.hash.match(/^#import=([\w-]{43})$/)?.[1]; if (!key) return;
  document.querySelector('link[rel=manifest]')?.remove(); const tag = key.slice(0, 8); if (load(DONE, '') === tag) return;
  const say = t => { note = t; if (view === 'home') home() };
  say('Adding your cards.');
  try {
    const r = await fetch('import/cards.bin'); if (!r.ok) throw Error(r.status);
    const data = new Uint8Array(await r.arrayBuffer()), raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']), zip = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, k, data.slice(12));
    const d = await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).json(), { took, stored } = merge(d);
    push(...took); if (!stored) return say("Your cards don't fit in this browser's storage, so they'll be gone when you close the app.");
    store(DONE, tag); say(`Added ${Object.keys(d.cards).length.toLocaleString('en')} Chinese cards.`);
  } catch { say("Your cards couldn't be added. Check your connection, then open the link again.") }
}

function edited() { // back to where the edit started, with the change shown
  const id = editing, w = notes('zh').find(x => x.id === id); editing = null; if (!S) return list(true);
  const swap = q => q.flatMap(x => x.id !== id ? [x] : w ? [w] : []); S.edit = false; S.q = swap(S.q); S.hist = S.hist.filter(h => w || h.id !== id); S.hist.forEach(h => h.q = swap(h.q)); if (!w) S.flip = false; study(false);
}
const act = {
  backup, undo, signin() { Account.signIn().catch(() => setSync('signin')) }, signout() { Account.signOut() },
  home() { home(); top0() }, settings() { settings(); top0() }, find() { find(); top0() },
  start(b) { start([b.dataset.d]) }, both() { start(['zh', 'ja']) }, more(b) { const d = b.dataset.d; extra[d] = didNew(d) + 10 - NEW; start([b.dataset.d]) }, morerev(b) { const d = b.dataset.d; moreRev[d] = didRev(d) + 20 - opts.goal; start([b.dataset.d]) },
  goal(b) { opts.goal = +b.dataset.v; store(OPT, opts); settings() }, front(b) { opts.front[b.dataset.d] = b.dataset.v; store(OPT, opts); settings() }, quit() { hush(); leave() },
  deck(b) { Object.assign(look, { d: b.dataset.d, q: '', open: null }); editing = null; app.classList.remove('typing'); find(); top0() }, filter(b) { look.f = b.dataset.f; look.open = null; editing = null; document.querySelectorAll('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); top0() },
  hear(b) { const id = b.dataset.id; look.open = look.open === id ? null : id; if (look.open) sayNote(notes(look.d).find(w => w.id === id)); else hush(); list(true) }, hear2(b) { sayNote(notes(look.d).find(w => w.id === b.dataset.id)) },
  also(b) { sayNote(notes('zh').find(w => w.id === b.dataset.id)) }, say() { sayNote(S.q[0]) }, ex() { speak(S.q[0].ex, 'ja') },
  peek() { S.peek = true; study(false) }, flip() { S.flip = true; study(opts.front[S.q[0].deck] === 'text'); top0() }, grade(b) { grade(+b.dataset.g) },
  fix() { S.edit = true; editing = S.q[0].id; editBuf = { ...zh[editing] }; hush(); study(false); top0() },
  add() { add(); top0() },
  async parse() {
    drafts = parse(document.getElementById('paste').value); const msg = document.getElementById('msg');
    if (!drafts.length) { msg.textContent = "I couldn't find any Chinese characters in there. Paste notes that include them."; return }
    if (drafts.some(x => !x.pin)) { msg.textContent = 'Filling in pinyin.'; try { const p = await pinLib(); drafts.forEach(x => { if (!x.pin) { x.pin = p.pinyin(x.han).replace(/\s+([，、。！？…])/g, '$1'); x.auto = true } }) } catch {} }
    if (view === 'add') { review(); top0() }
  },
  drop(b) { drafts[b.dataset.i].drop = true; review() }, keep(b) { drafts[b.dataset.i].drop = false; review() },
  saveall() {
    const t = now(); let n = 0;
    drafts.forEach((x, i) => { if (!x.drop && x.han.trim() && x.en.trim()) { putZh('z' + t.toString(36) + i.toString(36).padStart(3, '0'), { han: x.han.trim(), pin: x.pin.trim(), en: x.en.trim(), n: t + i, gone: false }); n++ } });
    const rest = drafts.filter(x => !x.drop && !x.en.trim()); store(DRAFT, rest.map(x => x.han + ' ' + x.pin).join('\n')); drafts = null; Object.assign(look, { d: 'zh', q: '', f: 'new', open: null }); find(); top0();
  },
  edit(b) { editing = b.dataset.id; editBuf = { ...zh[editing] }; list(true) },
  saveedit() { if (!editBuf.han.trim() || !editBuf.en.trim()) return; putZh(editing, { ...editBuf, han: editBuf.han.trim(), en: editBuf.en.trim() }); edited() },
  remove() { putZh(editing, { ...zh[editing], gone: true }); edited() }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](b) });
app.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) restore(e.target.files[0]) });
app.addEventListener('input', e => {
  const t = e.target; if (t.id === 'paste') return store(DRAFT, t.value);
  if (t.id === 'q') { look.q = t.value; look.open = null; editing = null; list(); return top0() }
  const { i, k } = t.dataset; if (!k) return; const x = i === 'edit' ? editBuf : drafts[i]; x[k] = t.value; if (k === 'en') t.classList.toggle('need', !t.value.trim()); saveLabel();
});
/* while typing a search, the box moves to the top so the phone's keyboard can't cover the results */
app.addEventListener('focusin', e => { if (e.target.id === 'q') { app.classList.add('typing'); top0() } });
app.addEventListener('focusout', e => { if (e.target.id === 'q') setTimeout(() => { if (!look.q && document.activeElement?.id !== 'q') app.classList.remove('typing') }, 300) });
addEventListener('keydown', e => {
  if (view !== 'study' || S?.edit || !S?.q[0] || e.repeat || e.metaKey || e.ctrlKey) return;
  if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button')) return; e.preventDefault(); if (!S.flip) act.flip() }
  else if (e.key === 'r') act.say(); else if (e.key === 'u') undo();
  else if (S.flip && /^[1-4]$/.test(e.key)) grade(+e.key);
});
home(); importLink(); addEventListener('hashchange', importLink);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.().catch(() => {});
}
