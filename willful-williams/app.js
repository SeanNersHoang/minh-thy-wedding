{
const app = document.getElementById('app'), F = FSRS, sched = F.fsrs({ enable_fuzz: true });
const KEY = 'ww.progress', OPT = 'ww.options', ZH = 'ww.cards', DRAFT = 'ww.paste', UNSENT = 'ww.unsent', DONE = 'ww.import', NEW = 10;
const load = Local.get, store = Local.set;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dayOf = t => { const d = new Date(t); return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate() };
const now = () => Date.now(), endToday = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return +d };
const NUM = ['stability', 'difficulty', 'elapsed_days', 'scheduled_days', 'reps', 'lapses', 'learning_steps', 'state', 'due', 'last_review', 'first', 'at'];
const clean = o => { const c = {}; for (const k of NUM) { c[k] = Number(o?.[k]); if (!Number.isFinite(c[k])) return null } return c };
const ZID = /^z[a-z0-9]{6,20}$/;
const cleanZh = o => o && typeof o.han === 'string' ? { han: o.han, pin: String(o.pin ?? ''), en: String(o.en ?? ''), n: Number(o.n) || 0, at: Number(o.at) || 0, gone: !!o.gone } : null;

let cards = {}, zh = {}, extra = { ja: 0, zh: 0 }, S = null, view = 'home', drafts = null, skipped = 0, editing = null;
let account = null, sync = 'loading', note = '';
const opts = { front: { ja: 'audio', zh: 'text' } }; { const f = load(OPT, {}).front; if (f) for (const k of ['ja', 'zh']) if (['audio', 'text'].includes(f[k])) opts.front[k] = f[k] }
for (const [id, c] of Object.entries(load(KEY, {}))) if (clean(c)) cards[id] = clean(c);
for (const [id, c] of Object.entries(load(ZH, {}))) if (ZID.test(id) && cleanZh(c)) zh[id] = cleanZh(c);

/* a deck is a list of notes: { id, deck, word, en } plus what its back shows */
const DECKS = {
  ja: { name: 'Japanese', sub: 'First 100 words', glyph: 'あ', lang: 'ja', text: 'Word' },
  zh: { name: 'Chinese', sub: 'From your lessons', glyph: '中', lang: 'zh-CN', text: 'Characters' }
};
const JA = WORDS.map(w => ({ ...w, deck: 'ja' }));
const notes = d => d === 'ja' ? JA : Object.entries(zh).filter(([, c]) => !c.gone).sort((a, b) => a[1].n - b[1].n).map(([id, c]) => ({ id, deck: 'zh', ...c, say: c.han }));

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
const savedHtml = () => `${SYNC[sync]}${sync === 'signedout' || sync === 'signin' ? '<button class="alt" data-a="signin">Sign in with Google</button>' : ''}`;
const footer = () => `<div id="saved" role="status">${savedHtml()}</div>`;
const redraw = () => { if (view === 'home') home(); else if (DECKS[view] && !editing) deck(view) };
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
  const a = store(KEY, cards), b = store(ZH, zh); return { took, missing, stored: a && b };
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

/* what is waiting */
const due = d => notes(d).filter(w => cards[w.id] && cards[w.id].due <= endToday()).sort((a, b) => cards[a.id].due - cards[b.id].due);
const fresh = d => { const ns = notes(d), did = ns.filter(w => cards[w.id] && dayOf(cards[w.id].first) === dayOf(now())).length; return ns.filter(w => !cards[w.id]).slice(0, Math.max(0, NEW + extra[d] - did)) };
const counts = d => { const u = due(d); return { fresh: fresh(d).length, learn: u.filter(w => cards[w.id].state !== 2).length, review: u.filter(w => cards[w.id].state === 2).length } };
const total = c => c.fresh + c.learn + c.review;
const status = w => { const c = cards[w.id]; return !c ? 'New' : c.state === 2 ? (c.stability >= 21 ? 'Known well' : 'Reviewing') : 'Learning' };
const countRow = c => `<div class="counts"><div><b>${c.fresh}</b><span>new</span></div><div><b>${c.learn}</b><span>learning</span></div><div><b>${c.review}</b><span>to review</span></div></div>`;
const waitBtn = (a, label) => `<button class="go" data-a="${a}" ${sync === 'loading' ? 'disabled' : ''}>${sync === 'loading' ? 'Loading your progress' : label}</button>`;
const top0 = () => scrollTo(0, 0);

function home() {
  view = 'home'; S = null; app.className = 'home';
  const c = { ja: counts('ja'), zh: counts('zh') }, both = total(c.ja) && total(c.zh), hasZh = notes('zh').length;
  app.innerHTML = `<h1>Willful Williams</h1>${Object.entries(DECKS).map(([d, k]) => `<button class="tile" data-a="deck" data-d="${d}"><div class="in"><span><strong>${k.name}</strong><br>${k.sub}</span><span class="glyph" lang="${k.lang}">${k.glyph}</span></div><div class="band"></div>${notes(d).length ? countRow(c[d]) : '<div class="counts" style="display:block">No cards yet. Tap to paste your lesson notes.</div>'}</button>`).join('')}
${both ? waitBtn('both', `Study both, ${total(c.ja) + total(c.zh)} cards`) : ''}
<p class="hint2">${both ? 'Or tap a deck to study just that one.' : !hasZh ? 'Tap a deck to open it. Once Chinese has cards, you can study both together.' : total(c.ja) + total(c.zh) ? 'Only one deck has cards waiting. Tap it to study.' : "You're done for today. Open a deck to learn more."}</p>
${note ? `<p class="hint2" id="note" role="status">${note}</p>` : ''}
${footer()}
<details class="more"><summary>Backup and account</summary><button class="alt" data-a="backup">Save a backup file</button><label class="alt file">Restore from a backup<input type="file" id="restore" accept=".json,application/json"></label>${account ? '<button class="alt" data-a="signout">Sign out</button>' : ''}<p class="hint2" id="bmsg" role="status">A backup holds your Chinese cards and all your progress.</p></details>`;
}

const listRow = w => w.deck === 'ja'
  ? `<div class="row"><button class="w" data-a="hear" data-id="${w.id}"><span><b lang="ja">${w.kana}</b> <em>${w.ro}</em></span><span class="st">${status(w)}</span><span class="m">${w.en}${w.kanji ? ` <em lang="ja">${w.kanji}</em>` : ''}</span></button></div>`
  : editing === w.id ? draftHtml(w, 'edit')
  : `<div class="row"><button class="w" data-a="hear" data-id="${w.id}"><span><b lang="zh-CN">${esc(w.han)}</b> <em>${esc(w.pin)}</em></span><span class="st">${status(w)}</span><span class="m">${esc(w.en)}</span></button><button class="ed" data-a="edit" data-id="${w.id}">Edit</button></div>`;
function deck(d) {
  view = d; S = null; app.className = 'deck';
  const k = DECKS[d], ns = notes(d), c = counts(d), n = total(c), left = ns.filter(w => !cards[w.id]).length;
  const open = [...document.querySelectorAll('details[open]')].map(e => e.dataset.l);
  app.innerHTML = `<div class="bar"><button data-a="home">Back to decks</button></div><h1>${k.name}</h1>
${ns.length ? `<div class="tile">${countRow(c)}</div>${n ? waitBtn('one', `Study ${n} ${n === 1 ? 'card' : 'cards'}`) : left ? `<p>You're done for today.</p><button class="go" data-a="more" style="margin-top:12px">Learn ${Math.min(10, left)} more</button>` : `<p>Nothing is due today.</p>`}` : '<p>This deck is empty. Copy your notes from Google Docs after a lesson and paste them in to make cards.</p>'}
${d === 'zh' ? `<button class="${ns.length ? 'alt' : 'go'}" data-a="add" ${ns.length ? '' : 'style="margin-top:16px"'}>Paste lesson notes</button>` : ''}
${ns.length ? `<div class="panel" style="margin-top:22px"><div class="opt"><span>Front of card</span><div class="seg">${[['audio', 'Audio'], ['text', k.text]].map(([v, t]) => `<button data-a="front" data-v="${v}" aria-pressed="${opts.front[d] === v}">${t}</button>`).join('')}</div></div></div>
<h2>Cards</h2><div class="panel">${d === 'ja' ? LESSONS.map(([name], l) => { const ws = ns.filter(w => w.l === l); return `<details data-l="${l}" ${open.includes(String(l)) ? 'open' : ''}><summary><span>${name}</span><small>${ws.filter(w => cards[w.id]).length} of 10 started</small></summary>${ws.map(listRow).join('')}</details>` }).join('') : ns.map(listRow).join('')}</div><p>Tap a card to hear it.</p>` : ''}
${footer()}`;
}

/* studying: due cards first, then new ones; two decks take turns */
function start(ds) {
  const mix = ls => { const o = []; for (let i = 0; ls.some(l => i < l.length); i++) ls.forEach(l => i < l.length && o.push(l[i])); return o };
  const from = ds.length === 1 ? ds[0] : 'home';
  S = { q: [...mix(ds.map(due)), ...mix(ds.map(fresh))], done: 0, flip: false, peek: false, from }; view = 'study'; study(true); top0();
}
const sched4 = w => { const c = cards[w.id], t = new Date(); return sched.repeat(c ? { ...c, due: new Date(c.due), last_review: new Date(c.last_review) } : F.createEmptyCard(t), t) };
const gap = ms => { const d = Math.round(ms / 864e5); return ms < 36e5 ? Math.max(1, Math.round(ms / 6e4)) + ' min' : ms < 864e5 ? Math.round(ms / 36e5) + ' hr' : d < 30 ? d + (d === 1 ? ' day' : ' days') : Math.round(d / 30) + ' mo' };
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6a8 8 0 0 1 0 12"/></svg>';
const kana = w => `<div class="kana" lang="ja" style="--k:clamp(26px,${Math.min(17, 78 / w.m.length)}vw,${Math.min(76, 480 / w.m.length)}px)">${w.m.map(([k, r]) => `<span>${k}<i lang="en">${r}</i></span>`).join('')}</div>`;
const han = (w, pin) => { const n = [...w.han].length; return `<div class="kana" lang="zh-CN" style="--k:clamp(24px,${Math.min(20, 78 / n)}vw,${Math.min(84, 480 / n)}px)">${esc(w.han)}</div>${pin && w.pin ? `<div class="kanji">${esc(w.pin)}</div>` : ''}` };
function study(sound) {
  const w = S.q[0]; if (!w) return leave();
  const back = S.flip, ja = w.deck === 'ja', audio = opts.front[w.deck] === 'audio';
  app.className = 'study';
  const word = ja ? kana(w) + (w.kanji ? `<div class="kanji" lang="ja">${w.kanji}</div>` : '') : han(w, back);
  const face = back || !audio || S.peek ? word + (back || audio || S.peek ? `<button class="say" data-a="say">${ICON}Hear it</button>` : '') : `<button class="play" data-a="say" aria-label="Play the audio again">${ICON}</button><button class="peek" data-a="peek">Can't listen? Show the word</button>`;
  const g = back ? sched4(w) : null, info = ja ? `<button class="ex" data-a="ex" aria-label="Hear the example"><b lang="ja">${w.ex}</b><span>${w.exr}</span><span>${w.exe}</span></button><p class="note">${w.note}</p>` : '';
  app.innerHTML = `<div class="bar"><button data-a="quit">Close</button><progress max="${S.done + S.q.length}" value="${S.done}" aria-label="Session progress"></progress><span>${S.q.length} left</span></div>
<div class="sign"><div class="top">${face}</div><div class="band"></div><div class="ends"><span>${DECKS[w.deck].name}</span><span>${status(w)}</span></div>
${back ? `<div class="ans"><div class="en" ${info ? '' : 'style="margin:0"'}>${esc(w.en)}</div>${info}</div>` : ''}</div>
<div class="foot">${!back ? `<p class="hint">${cards[w.id] ? 'What does it mean?' : 'New card. Guess, then look.'}</p><button class="go" data-a="flip">Show answer</button>`
      : `<p class="hint">${cards[w.id] ? 'How well did you remember it?' : 'New to you? Choose Again and it comes right back.'}</p><div class="grades">${['Again', 'Hard', 'Good', 'Easy'].map((n, i) => `<button data-a="grade" data-g="${i + 1}">${n}<small>${gap(g[i + 1].card.due - now())}</small></button>`).join('')}</div>`}</div>`;
  if (sound && (audio || back)) sayNote(w);
}
function leave() { const f = S.from; f === 'home' ? home() : deck(f); top0() }
function grade(r) {
  const w = S.q.shift(), t = now(), c = sched4(w)[r].card, first = cards[w.id]?.first ?? t;
  cards[w.id] = clean({ ...c, due: +c.due, last_review: +c.last_review, first, at: t });
  if (!store(KEY, cards) && !account) setSync('fail'); push(w.id);
  // still learning: ask again a few cards later in this session
  if (c.state !== 2) S.q.splice(Math.min(r === 1 ? 3 : 6, S.q.length), 0, w);
  S.done++; S.flip = S.peek = false; study(true); top0();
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
  view = 'add'; app.className = 'deck';
  app.innerHTML = `<div class="bar"><button data-a="deck" data-d="zh">Back to Chinese</button></div><h1>Paste lesson notes</h1>
<label for="paste">One word or sentence per line works best</label><textarea id="paste" placeholder="学习 xuéxí to study&#10;图书馆 - library&#10;你今天忙吗？ Are you busy today?">${esc(load(DRAFT, ''))}</textarea>
<button class="go" data-a="parse" style="margin-top:14px">Make cards</button><p class="hint2" id="msg" role="status">Missing pinyin is filled in. You check every card before it's saved.</p>`;
}
const ready = () => drafts.filter(x => !x.drop && x.han.trim() && x.en.trim()).length;
function review() {
  view = 'review'; app.className = 'deck study'; const need = drafts.filter(x => !x.drop && !x.en.trim()).length;
  app.innerHTML = `<div class="bar"><button data-a="add">Back to notes</button></div><h1>Check your cards</h1>
<p style="margin-bottom:16px">${need ? `${need} ${need === 1 ? 'card needs' : 'cards need'} a meaning. ` : ''}${skipped ? `${skipped} ${skipped === 1 ? 'line' : 'lines'} without Chinese left out.` : ''}</p>
${drafts.map(draftHtml).join('')}<div class="foot"><button class="go" id="saveall" data-a="saveall"></button></div>`; saveLabel();
}
const saveLabel = () => { const b = document.getElementById('saveall'); if (b) { const n = ready(); b.disabled = !n; b.textContent = n ? `Save ${n} ${n === 1 ? 'card' : 'cards'}` : 'Add a meaning to save' } };
function putZh(id, c) { zh[id] = { ...c, at: now() }; store(ZH, zh); push('@' + id) }
let editBuf = null;

async function backup() {
  const d = new Date(), name = `willful-williams-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  const file = new File([JSON.stringify({ app: 'willful-williams', version: 1, progress: cards, cards: zh })], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) return navigator.share({ files: [file] }).catch(() => {});
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
async function restore(file) {
  let text = "That file isn't a Willful Williams backup.";
  try { const d = JSON.parse(await file.text()); if (d.app === 'willful-williams') { push(...merge(d).took); text = 'Backup restored. Where a card had newer progress here, that was kept.' } } catch {}
  home(); document.querySelector('.more').open = true; document.getElementById('bmsg').textContent = text;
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

const act = {
  backup, signin() { Account.signIn().catch(() => setSync('signin')) }, signout() { Account.signOut() },
  home() { home(); top0() }, deck(b) { editing = null; deck(b.dataset.d); top0() }, both() { start(['ja', 'zh']) }, one() { start([view]) }, more() { extra[view] += 10; start([view]) },
  front(b) { opts.front[view] = b.dataset.v; store(OPT, opts); deck(view) }, quit() { hush(); leave() },
  hear(b) { sayNote(notes(view).find(w => w.id === b.dataset.id)) }, say() { sayNote(S.q[0]) }, ex() { speak(S.q[0].ex, 'ja') },
  peek() { S.peek = true; study(false) }, flip() { S.flip = true; study(opts.front[S.q[0].deck] === 'text') }, grade(b) { grade(+b.dataset.g) },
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
    const rest = drafts.filter(x => !x.drop && !x.en.trim()); store(DRAFT, rest.map(x => x.han + ' ' + x.pin).join('\n')); drafts = null; deck('zh'); top0();
  },
  edit(b) { editing = b.dataset.id; editBuf = { ...zh[editing] }; deck('zh') },
  saveedit() { if (!editBuf.han.trim() || !editBuf.en.trim()) return; putZh(editing, { ...editBuf, han: editBuf.han.trim(), en: editBuf.en.trim() }); editing = null; deck('zh') },
  remove() { putZh(editing, { ...zh[editing], gone: true }); editing = null; deck('zh') }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](b) });
app.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) restore(e.target.files[0]) });
app.addEventListener('input', e => {
  const t = e.target; if (t.id === 'paste') return store(DRAFT, t.value);
  const { i, k } = t.dataset; if (!k) return; const x = i === 'edit' ? editBuf : drafts[i]; x[k] = t.value; if (k === 'en') t.classList.toggle('need', !t.value.trim()); saveLabel();
});
addEventListener('keydown', e => {
  if (view !== 'study' || !S?.q[0] || e.repeat || e.metaKey || e.ctrlKey) return;
  if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button')) return; e.preventDefault(); if (!S.flip) act.flip() }
  else if (e.key === 'r') act.say();
  else if (S.flip && /^[1-4]$/.test(e.key)) grade(+e.key);
});
home(); importLink(); addEventListener('hashchange', importLink);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.().catch(() => {});
}
