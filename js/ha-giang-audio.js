/*
 * Hà Giang at Sunset: soundtrack and sound effects, all synthesised with Web Audio
 * (no audio files).
 *
 * Music: an original piece in D major pentatonic (the scale of a lot of Vietnamese
 * folk music) at 76 bpm. A plucked đàn tranh-like zither plays arpeggios, a
 * bamboo-flute-like lead slides between notes, warm pads and a soft bass sit
 * under it. The arrangement follows the film's clock: it builds through the ride,
 * resolves on a big chord the moment the motorbike stops, then a slow outro plays
 * under the end card.
 *
 * Sound effects: mountain wind and birdsong, the motorbike's putt-putt (louder when
 * the camera is close), horn beeps and a whoosh as each Honda Cub passes, goats,
 * the kids' "yay" when they wave, and Minh's cheer at the end.
 *
 * The film calls update(t, info) every frame. Notes are scheduled a little ahead in
 * audio time from the film's own time, so pausing (which suspends the audio) and
 * replaying stay in sync.
 */

const BPM = 76;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const START = 0.5; // the music starts half a second into the film

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// D – Bm – G – A, one bar each
const CHORDS = [
  { pad: [50, 54, 57, 62], arp: [62, 66, 69, 74, 78, 74, 69, 66], bass: 38 },
  { pad: [47, 54, 59, 62], arp: [59, 62, 66, 71, 74, 71, 66, 62], bass: 35 },
  { pad: [43, 55, 59, 62], arp: [55, 59, 62, 67, 71, 67, 62, 59], bass: 31 },
  { pad: [45, 52, 57, 61], arp: [57, 61, 64, 69, 73, 69, 64, 61], bass: 33 }
];

// melodies: per bar, [beat, midi, length in beats]
const PHRASE_A = [
  [[0, 69, 1.5], [1.5, 71, 0.5], [2, 69, 1], [3, 66, 1]],
  [[0, 64, 1], [1, 66, 1], [2, 62, 2]],
  [[0, 71, 1.5], [1.5, 69, 0.5], [2, 71, 1], [3, 74, 1]],
  [[0, 76, 2], [2, 74, 1], [3, 71, 1]],
  [[0, 69, 1.5], [1.5, 71, 0.5], [2, 74, 1], [3, 76, 1]],
  [[0, 78, 1.5], [1.5, 76, 0.5], [2, 74, 2]],
  [[0, 71, 1], [1, 74, 1], [2, 76, 1], [3, 71, 1]],
  [[0, 69, 3]]
];
const PHRASE_B = [
  [[0, 74, 1], [1, 76, 1], [2, 78, 2]],
  [[0, 76, 1], [1, 74, 1], [2, 71, 2]],
  [[0, 74, 1.5], [1.5, 71, 0.5], [2, 69, 2]],
  [[0, 71, 1], [1, 69, 1], [2, 64, 2]],
  [[0, 66, 1], [1, 69, 1], [2, 71, 1], [3, 74, 1]],
  [[0, 76, 1.5], [1.5, 78, 0.5], [2, 76, 1], [3, 74, 1]],
  [[0, 71, 1], [1, 69, 1], [2, 71, 1], [3, 74, 1]],
  [[0, 74, 4]]
];
const PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86];

// Build the whole score as a list of timed events (film seconds)
function buildScore(rideT, locals) {
  const ev = [];
  const add = (t, type, a = {}) => ev.push(Object.assign({ t, type }, a));
  const bars = Math.floor((rideT - START) / BAR) + 1;
  const melodyAt = (b) => {
    if (b >= 8 && b < 16) return { ph: PHRASE_A, k: b - 8, voice: 'flute' };
    if (b >= 16 && b < 24) return { ph: PHRASE_B, k: b - 16, voice: 'flute' };
    if (b >= 24 && b < 32) return { ph: PHRASE_B, k: b - 24, voice: 'both' };
    if (b >= 32 && b < 40) return { ph: PHRASE_A, k: b - 32, voice: 'flute' };
    return null;
  };
  for (let b = 0; b < bars; b++) {
    const t0 = START + b * BAR;
    if (t0 >= rideT - 0.3) break;
    const ch = CHORDS[b % 4];
    const end = Math.min(BAR, rideT - t0);
    add(t0, 'pad', { notes: ch.pad, dur: end + 0.4, vol: b < 4 ? 0.6 : 1 });
    if (b === 0) add(t0 + BEAT, 'gliss', { up: true, vol: 0.6 });
    if (b === 23 || b === 31) add(t0 + BEAT * 3, 'gliss', { up: true, vol: 0.7 });
    // zither arpeggios from bar 4, 8th notes
    if (b >= 4) {
      for (let k = 0; k < 8; k++) {
        const t = t0 + k * (BEAT / 2);
        if (t < rideT - 0.05) add(t, 'pluck', { m: ch.arp[k], vol: (b < 8 ? 0.045 : 0.055) * (k % 2 ? 0.8 : 1) });
      }
    }
    // bass from bar 6
    if (b >= 6) {
      add(t0, 'bass', { m: ch.bass });
      if (t0 + BEAT * 2 < rideT) add(t0 + BEAT * 2, 'bass', { m: ch.bass + (b % 2 ? 7 : 0), vol: 0.75 });
    }
    // a soft shaker in the busy middle of the ride
    if (b >= 16 && b < 40) {
      for (let k = 0; k < 8; k++) {
        const t = t0 + k * (BEAT / 2);
        if (t < rideT) add(t, 'shaker', { vol: k % 2 ? 0.6 : 1 });
      }
    }
    const mel = melodyAt(b);
    if (mel) {
      mel.ph[mel.k].forEach(([beat, m, len]) => {
        const t = t0 + beat * BEAT;
        if (t >= rideT - 0.1) return;
        const dur = Math.min(len * BEAT, rideT - t);
        if (mel.voice !== 'pluck') add(t, 'flute', { m, dur });
        if (mel.voice === 'both') add(t, 'pluck', { m: m + 12, vol: 0.05 });
      });
    }
  }
  // the moment the bike stops: a big D chord, a glissando up, and the bass
  add(rideT, 'pad', { notes: [38, 50, 57, 62, 66, 69], dur: 3.2, vol: 1.3 });
  add(rideT, 'bass', { m: 38, vol: 1.2 });
  add(rideT, 'gliss', { up: true, vol: 0.9 });
  add(rideT + 0.05, 'flute', { m: 74, dur: 2.6 });
  // Minh cheers, Thy waves
  add(rideT + 2.5, 'cheer', {});
  add(rideT + 5.2, 'yay', { vol: 0.7 });
  // a slow outro under the end card (half the tempo of the ride)
  const SLOW = BEAT * 1.4;
  const o0 = rideT + 3.4;
  const outro = [
    [0, 69, 1.5], [1.5, 71, 0.5], [2, 69, 1], [3, 66, 1],
    [4, 64, 1], [5, 66, 1], [6, 62, 2],
    [8, 71, 1.5], [9.5, 69, 0.5], [10, 71, 1], [11, 74, 1]
  ];
  [0, 1, 2].forEach((k) => add(o0 + k * 4 * SLOW, 'pad', { notes: CHORDS[[0, 1, 2][k]].pad, dur: 4 * SLOW + 0.4, vol: 0.8 }));
  outro.forEach(([beat, m, len]) => add(o0 + beat * SLOW, 'flute', { m, dur: len * SLOW, soft: true }));
  for (let k = 0; k < 24; k++) add(o0 + k * (SLOW / 2), 'pluck', { m: CHORDS[Math.floor(k / 8)].arp[k % 8], vol: 0.03 });
  const fin = o0 + 12 * SLOW;
  add(fin, 'pad', { notes: [50, 57, 62, 66, 69, 74], dur: 7, vol: 1 });
  add(fin, 'bass', { m: 38, vol: 0.8 });
  add(fin + 0.2, 'gliss', { up: true, vol: 0.5 });
  // Honda Cubs passing the riders: a beep or two and a whoosh
  locals.forEach((tm, i) => {
    if (tm > 1 && tm < rideT - 0.5) {
      add(tm - 0.35, 'beep', { two: i % 2 === 0 });
      add(tm - 0.25, 'pass', {});
    }
  });
  ev.sort((a, b) => a.t - b.t);
  return ev;
}

export function createFilmAudio({ rideT, locals = [] }) {
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  const ctx = new C();
  const master = ctx.createGain();
  const LEVEL = 1.5;
  master.gain.value = LEVEL;
  // a gentle compressor keeps the loud moments (the final chord, the cheer) in check
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  master.connect(comp);
  comp.connect(ctx.destination);
  const music = ctx.createGain();
  music.gain.value = 1.05;
  music.connect(master);
  const sfx = ctx.createGain();
  sfx.gain.value = 1;
  sfx.connect(master);

  // a soft room so the zither and flute ring
  const verb = ctx.createConvolver();
  {
    const len = ctx.sampleRate * 2.2;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    verb.buffer = ir;
  }
  const verbGain = ctx.createGain();
  verbGain.gain.value = 0.28;
  verb.connect(verbGain);
  verbGain.connect(master);

  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  {
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  // gain envelope helper: silent before `at` (no click), up in `atk`, down over `rel`
  function env(g, at, peak, atk, hold, rel) {
    g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + atk);
    if (hold > 0) g.gain.setValueAtTime(Math.max(0.0002, peak), at + atk + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, at + atk + hold + rel);
  }
  function noiseSrc(at, dur) {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.start(at, Math.random());
    s.stop(at + dur + 0.05);
    return s;
  }
  const toBus = (node, bus, wet = 0) => {
    node.connect(bus);
    if (wet) {
      const w = ctx.createGain();
      w.gain.value = wet;
      node.connect(w);
      w.connect(verb);
    }
  };

  // ---------------------------------------------------------------- instruments
  function pad(at, notes, dur, vol = 1) {
    notes.forEach((m) => {
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1100;
      f.Q.value = 0.4;
      [-6, 6].forEach((cents) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(m);
        o.detune.value = cents;
        o.connect(f);
        o.start(at);
        o.stop(at + dur + 1.6);
      });
      f.connect(g);
      env(g, at, 0.012 * vol, Math.min(1.0, dur * 0.4), Math.max(0, dur - 1.0), 1.4);
      toBus(g, music, 0.6);
    });
  }
  function pluck(at, m, vol = 0.05) {
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(4200, at);
    f.frequency.exponentialRampToValueAtTime(1400, at + 0.6);
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(mtof(m) * 1.01, at);
    o.frequency.exponentialRampToValueAtTime(mtof(m), at + 0.05);
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = mtof(m) * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.35;
    o.connect(f);
    o2.connect(g2);
    g2.connect(f);
    f.connect(g);
    env(g, at, vol, 0.004, 0, 1.6);
    [o, o2].forEach((x) => {
      x.start(at);
      x.stop(at + 1.8);
    });
    toBus(g, music, 0.8);
  }
  let lastFlute = null;
  function flute(at, m, dur, soft = false) {
    const f0 = mtof(m);
    const o = ctx.createOscillator();
    o.type = 'sine';
    // slide in from the previous note, like a bamboo flute or đàn bầu
    if (lastFlute && Math.abs(lastFlute - m) <= 7 && at - lastFluteEnd < 0.3) {
      o.frequency.setValueAtTime(mtof(lastFlute), at);
      o.frequency.exponentialRampToValueAtTime(f0, at + 0.09);
    } else {
      o.frequency.setValueAtTime(f0 * 0.985, at);
      o.frequency.exponentialRampToValueAtTime(f0, at + 0.06);
    }
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = f0;
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    // vibrato that grows on longer notes
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.3;
    const lg = ctx.createGain();
    lg.gain.setValueAtTime(0, at);
    lg.gain.linearRampToValueAtTime(f0 * 0.006, at + Math.min(0.5, dur * 0.6));
    lfo.connect(lg);
    lg.connect(o.frequency);
    lg.connect(o2.frequency);
    const g = ctx.createGain();
    o.connect(g);
    o2.connect(g2);
    g2.connect(g);
    const vol = soft ? 0.04 : 0.055;
    env(g, at, vol, 0.07, Math.max(0, dur - 0.2), 0.22);
    [o, o2, lfo].forEach((x) => {
      x.start(at);
      x.stop(at + dur + 0.4);
    });
    toBus(g, music, 0.7);
    // a breath at the start of the note
    const n = noiseSrc(at, 0.12);
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = f0 * 2.2;
    nf.Q.value = 2;
    const ng = ctx.createGain();
    n.connect(nf);
    nf.connect(ng);
    env(ng, at, vol * 0.25, 0.02, 0, 0.1);
    toBus(ng, music);
    lastFlute = m;
    lastFluteEnd = at + dur;
  }
  let lastFluteEnd = 0;
  function bass(at, m, vol = 1) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(mtof(m) * 1.02, at);
    o.frequency.exponentialRampToValueAtTime(mtof(m), at + 0.08);
    // an octave-up overtone so the bass line is heard on phone speakers too
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = mtof(m) * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.35;
    o2.connect(g2);
    const g = ctx.createGain();
    env(g, at, 0.085 * vol, 0.01, 0.2, 1.1);
    o.connect(g);
    g2.connect(g);
    [o, o2].forEach((x) => {
      x.start(at);
      x.stop(at + 1.5);
    });
    toBus(g, music);
  }
  function shaker(at, vol = 1) {
    const n = noiseSrc(at, 0.06);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6500;
    const g = ctx.createGain();
    n.connect(f);
    f.connect(g);
    env(g, at, 0.05 * vol, 0.005, 0, 0.05);
    toBus(g, music);
  }
  function gliss(at, up = true, vol = 0.6) {
    const notes = up ? PENTA : PENTA.slice().reverse();
    notes.forEach((m, i) => pluck(at + i * 0.045, m, 0.05 * vol));
  }
  // ---------------------------------------------------------------- sound effects
  function beep(at, two = true) {
    [0, two ? 0.14 : null].forEach((d) => {
      if (d === null) return;
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = 820;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 2200;
      const g = ctx.createGain();
      o.connect(f);
      f.connect(g);
      env(g, at + d, 0.022, 0.005, 0.06, 0.04);
      o.start(at + d);
      o.stop(at + d + 0.2);
      toBus(g, sfx);
    });
  }
  function pass(at) {
    // a little 110cc engine buzzing past (pitch drops as it goes by)
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(rnd(120, 150), at);
    o.frequency.exponentialRampToValueAtTime(rnd(78, 92), at + 0.9);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 700;
    const g = ctx.createGain();
    o.connect(f);
    f.connect(g);
    g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.05, at + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.0);
    o.start(at);
    o.stop(at + 1.1);
    toBus(g, sfx);
    const n = noiseSrc(at, 0.9);
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.setValueAtTime(900, at);
    nf.frequency.exponentialRampToValueAtTime(400, at + 0.9);
    const ng = ctx.createGain();
    n.connect(nf);
    nf.connect(ng);
    ng.gain.value = 0;
    ng.gain.setValueAtTime(0.0001, at);
    ng.gain.exponentialRampToValueAtTime(0.08, at + 0.35);
    ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
    toBus(ng, sfx);
  }
  function bleat(at) {
    // "meh-eh-eh": a buzzy tone with a fast wobble through a vowel-ish filter
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(rnd(380, 460), at);
    o.frequency.linearRampToValueAtTime(rnd(330, 380), at + 0.55);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = rnd(16, 22);
    const lg = ctx.createGain();
    lg.gain.value = 25;
    lfo.connect(lg);
    lg.connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1100;
    f.Q.value = 3;
    const g = ctx.createGain();
    o.connect(f);
    f.connect(g);
    env(g, at, 0.05, 0.05, 0.3, 0.2);
    [o, lfo].forEach((x) => {
      x.start(at);
      x.stop(at + 0.7);
    });
    toBus(g, sfx, 0.3);
  }
  function yay(at, vol = 1) {
    // children's "yaaay": a few rising voices
    for (let i = 0; i < 3; i++) {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      const f0 = rnd(520, 700);
      o.frequency.setValueAtTime(f0, at + i * 0.04);
      o.frequency.linearRampToValueAtTime(f0 * 1.45, at + 0.3 + i * 0.04);
      o.frequency.linearRampToValueAtTime(f0 * 1.2, at + 0.55);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1400;
      f.Q.value = 1.2;
      const g = ctx.createGain();
      o.connect(f);
      f.connect(g);
      env(g, at + i * 0.04, 0.022 * vol, 0.05, 0.25, 0.25);
      o.start(at + i * 0.04);
      o.stop(at + 0.8);
      toBus(g, sfx, 0.3);
    }
  }
  function cheer(at) {
    // Minh: "woo-hoo!", then a little crowd swell of the valley echoing
    [[0, 330, 620], [0.42, 400, 760]].forEach(([d, a, b]) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(a, at + d);
      o.frequency.exponentialRampToValueAtTime(b, at + d + 0.3);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 900;
      f.Q.value = 1;
      const g = ctx.createGain();
      o.connect(f);
      f.connect(g);
      env(g, at + d, 0.07, 0.04, 0.18, 0.2);
      o.start(at + d);
      o.stop(at + d + 0.5);
      toBus(g, sfx, 0.9);
    });
  }
  function chirp(at) {
    const base = rnd(2300, 3500);
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(base * rnd(0.92, 1.08), at + i * 0.09);
      o.frequency.exponentialRampToValueAtTime(base * 1.3, at + i * 0.09 + 0.07);
      const g = ctx.createGain();
      o.connect(g);
      env(g, at + i * 0.09, 0.012, 0.01, 0.02, 0.05);
      o.start(at + i * 0.09);
      o.stop(at + i * 0.09 + 0.12);
      toBus(g, sfx, 0.4);
    }
  }

  // ---------------------------------------------------------------- loops
  // mountain wind: two layers of filtered noise that slowly swell
  const wind = ctx.createGain();
  wind.gain.value = 0;
  wind.connect(sfx);
  [[380, 0.5, 0.6], [900, 0.8, 0.18]].forEach(([fr, q, lv]) => {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = fr;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = lv;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07 + Math.random() * 0.05;
    const lg = ctx.createGain();
    lg.gain.value = lv * 0.5;
    lfo.connect(lg);
    lg.connect(g.gain);
    s.connect(f);
    f.connect(g);
    g.connect(wind);
    s.start();
    lfo.start();
  });
  // the motorbike: a thumping single-cylinder note
  const engine = ctx.createGain();
  engine.gain.value = 0;
  const eo = ctx.createOscillator();
  eo.type = 'sawtooth';
  eo.frequency.value = 40;
  const ef = ctx.createBiquadFilter();
  ef.type = 'lowpass';
  ef.frequency.value = 560;
  ef.Q.value = 2;
  const thump = ctx.createGain();
  thump.gain.value = 0.55;
  const tl = ctx.createOscillator();
  tl.type = 'square';
  tl.frequency.value = 20;
  const tlg = ctx.createGain();
  tlg.gain.value = 0.45;
  // soften the square into round "putt-putt" pulses (a hard gate would click)
  const tlf = ctx.createBiquadFilter();
  tlf.type = 'lowpass';
  tlf.frequency.value = 90;
  tl.connect(tlf);
  tlf.connect(tlg);
  tlg.connect(thump.gain);
  eo.connect(ef);
  ef.connect(thump);
  thump.connect(engine);
  engine.connect(sfx);
  eo.start();
  tl.start();

  const score = buildScore(rideT, locals);
  let ptr = 0;
  let lastT = 0;
  let started = false;
  let muted = false;
  let nextChirp = 3;
  let goatsDone = false;

  function play(e, at) {
    switch (e.type) {
      case 'pad':
        return pad(at, e.notes, e.dur, e.vol);
      case 'pluck':
        return pluck(at, e.m, e.vol);
      case 'flute':
        return flute(at, e.m, e.dur, e.soft);
      case 'bass':
        return bass(at, e.m, e.vol);
      case 'shaker':
        return shaker(at, e.vol);
      case 'gliss':
        return gliss(at, e.up, e.vol);
      case 'beep':
        return beep(at, e.two);
      case 'pass':
        return pass(at);
      case 'cheer':
        return cheer(at);
      case 'yay':
        return yay(at, e.vol);
    }
  }

  const api = {
    ctx,
    // call from a tap/click: browsers only allow sound after a gesture
    start() {
      started = true;
      ctx.resume().catch(() => {});
      wind.gain.setTargetAtTime(0.09, ctx.currentTime, 1.2);
    },
    get started() {
      return started;
    },
    setMuted(m) {
      muted = m;
      master.gain.setTargetAtTime(m ? 0 : LEVEL, ctx.currentTime, 0.08);
    },
    get muted() {
      return muted;
    },
    pause() {
      if (started) ctx.suspend().catch(() => {});
    },
    resume() {
      if (started) ctx.resume().catch(() => {});
    },
    // t: film time; info: { camDist, speed, nearGoats }
    update(t, info = {}) {
      if (!started || ctx.state !== 'running') {
        lastT = t;
        return;
      }
      if (t < lastT - 0.5) {
        // replay: jump the score back
        ptr = score.findIndex((e) => e.t >= t - 0.02);
        if (ptr < 0) ptr = score.length;
        goatsDone = false;
        lastFlute = null;
        nextChirp = t + 2;
      }
      lastT = t;
      const now = ctx.currentTime;
      const horizon = t + 0.35;
      while (ptr < score.length && score[ptr].t < horizon) {
        const e = score[ptr++];
        if (e.t < t - 0.08) continue; // too late (e.g. the tab was busy)
        play(e, now + Math.max(0, e.t - t));
      }
      // engine: pitch follows the speed, loudness the camera's distance
      const d = info.camDist == null ? 30 : info.camDist;
      const near = Math.max(0.07, Math.min(1, (60 - d) / 52));
      const riding = t < rideT + 0.8;
      const v = info.speed || 0;
      eo.frequency.setTargetAtTime(30 + v * 1.6, now, 0.3);
      tl.frequency.setTargetAtTime(14 + v * 0.75, now, 0.3);
      engine.gain.setTargetAtTime(riding && t > 0.3 ? 0.1 * near : 0, now, riding ? 0.25 : 0.6);
      // the odd bird
      if (t > nextChirp) {
        nextChirp = t + rnd(2.2, 5.5);
        if (t < rideT + 12) chirp(now + 0.05);
      }
      if (info.nearGoats && !goatsDone) {
        goatsDone = true;
        bleat(now + 0.1);
        bleat(now + 0.9);
      }
    },
    // the kids by the road start waving
    kidsWave() {
      if (started && ctx.state === 'running') yay(ctx.currentTime + 0.05, 0.8);
    }
  };
  return api;
}
