/**
 * Little Lotus Village — every sound is synthesised (Web Audio, no files):
 * tool sounds, pickups, talk blips, ambient birds/crickets/waves/rain and a soft
 * generative pentatonic tune that changes between day and night.
 */
export function makeAudio() {
  let ctx = null;
  let master = null;
  let musicBus = null;
  let enabled = true;
  let noiseBuf = null;
  const loops = {};

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? 0.8 : 0;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.32;
    musicBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function tone(freq, dur = 0.15, { type = 'sine', vol = 0.2, slide = 0, delay = 0, bus = null, attack = 0.008 } = {}) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus || master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(dur = 0.2, { freq = 1200, q = 0.8, type = 'bandpass', vol = 0.2, delay = 0, slide = 0 } = {}) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime + delay;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.05);
  }

  function loop(name, { freq = 800, type = 'lowpass', q = 0.5 } = {}) {
    if (!ctx) return null;
    if (loops[name]) return loops[name];
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start();
    loops[name] = { g, f };
    return loops[name];
  }
  function setLoop(name, vol, opts) {
    const l = loop(name, opts);
    if (!l) return;
    l.g.gain.setTargetAtTime(enabled ? vol : 0, ctx.currentTime, 0.4);
  }

  // ---------------------------------------------------------------- music
  const SCALE_DAY = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
  const SCALE_NIGHT = [220.0, 261.6, 293.7, 329.6, 392.0, 440.0, 523.3];
  let musicOn = true;
  let beat = 0;
  let nextBeat = 0;
  let night = false;
  let phrase = [];
  function newPhrase() {
    const sc = night ? SCALE_NIGHT : SCALE_DAY;
    phrase = [];
    let i = Math.floor(Math.random() * 4) + 2;
    for (let k = 0; k < 8; k++) {
      i = Math.max(0, Math.min(sc.length - 1, i + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      phrase.push(Math.random() < 0.25 ? null : sc[i]);
    }
  }
  function pluck(f, t, vol = 0.12, dur = 0.9) {
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o2.type = 'sine';
    o.frequency.value = f;
    o2.frequency.value = f * 2;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    o.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(musicBus);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.05);
    o2.stop(t + dur + 0.05);
  }
  function tickMusic() {
    if (!ctx || !enabled || !musicOn) return;
    const spb = night ? 0.62 : 0.5;
    if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + 0.05;
    while (nextBeat < ctx.currentTime + 0.3) {
      if (beat % 8 === 0 && (beat / 8) % 2 === 0) newPhrase();
      const f = phrase[beat % 8];
      if (f && !(night && beat % 2)) pluck(f, nextBeat, night ? 0.08 : 0.1, night ? 1.4 : 0.9);
      if (beat % 4 === 0) {
        const root = (night ? SCALE_NIGHT : SCALE_DAY)[[0, 3, 4, 2][(beat / 4) % 4 | 0]] / 2;
        pluck(root, nextBeat, 0.07, 2.2);
        pluck(root * 1.5, nextBeat + 0.02, 0.04, 2.0);
      }
      beat++;
      nextBeat += spb;
    }
  }

  // ---------------------------------------------------------------- ambient
  let ambT = 0;
  function ambient(dt, env) {
    if (!ctx || !enabled) return;
    night = env.night;
    tickMusic();
    setLoop('waves', env.shore * 0.16, { freq: 500 });
    setLoop('rain', env.rain ? 0.12 : 0, { freq: 2400, type: 'bandpass', q: 0.4 });
    ambT -= dt;
    if (ambT <= 0) {
      ambT = 1.2 + Math.random() * 3;
      if (env.rain || env.snow) return;
      if (!env.night && env.season !== 3) {
        // a little bird
        const f = 2400 + Math.random() * 1200;
        for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) tone(f + Math.random() * 300, 0.07, { vol: 0.03, slide: 600, delay: i * 0.1 });
      } else if (env.night && env.season !== 3) {
        for (let i = 0; i < 3; i++) tone(4200, 0.04, { vol: 0.015, type: 'square', delay: i * 0.07 });
      }
    }
  }

  const S = {
    chop() {
      noise(0.12, { freq: 900, vol: 0.35 });
      tone(160, 0.12, { type: 'triangle', vol: 0.25, slide: -60 });
    },
    mine() {
      tone(1400, 0.12, { type: 'square', vol: 0.06, slide: -200 });
      noise(0.1, { freq: 3000, vol: 0.2 });
    },
    dig() {
      noise(0.16, { freq: 400, vol: 0.35, type: 'lowpass' });
    },
    water() {
      noise(0.5, { freq: 2600, vol: 0.12, slide: -1500 });
    },
    plant() {
      tone(520, 0.08, { vol: 0.12, slide: 200 });
    },
    pick() {
      tone(660, 0.08, { vol: 0.14 });
      tone(990, 0.12, { vol: 0.12, delay: 0.07 });
    },
    coin() {
      tone(1320, 0.08, { type: 'square', vol: 0.05 });
      tone(1760, 0.2, { type: 'square', vol: 0.05, delay: 0.07 });
    },
    splash() {
      noise(0.35, { freq: 1500, vol: 0.25, slide: -800 });
    },
    cast() {
      noise(0.2, { freq: 3000, vol: 0.08, slide: -2000 });
    },
    bite() {
      tone(880, 0.06, { type: 'square', vol: 0.08 });
      tone(880, 0.06, { type: 'square', vol: 0.08, delay: 0.1 });
      noise(0.2, { freq: 1800, vol: 0.2 });
    },
    catch() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'triangle', vol: 0.12, delay: i * 0.08 }));
    },
    miss() {
      tone(300, 0.25, { type: 'triangle', vol: 0.12, slide: -120 });
    },
    swish() {
      noise(0.15, { freq: 2000, vol: 0.12, slide: 1500 });
    },
    open() {
      tone(700, 0.06, { vol: 0.08 });
      tone(1050, 0.08, { vol: 0.06, delay: 0.05 });
    },
    close() {
      tone(900, 0.06, { vol: 0.06 });
      tone(600, 0.08, { vol: 0.06, delay: 0.05 });
    },
    error() {
      tone(220, 0.18, { type: 'square', vol: 0.05 });
    },
    blip(pitch = 1) {
      tone((380 + Math.random() * 160) * pitch, 0.05, { type: 'triangle', vol: 0.06 });
    },
    rustle() {
      noise(0.35, { freq: 3500, vol: 0.12, type: 'highpass' });
    },
    thud() {
      noise(0.2, { freq: 200, vol: 0.4, type: 'lowpass' });
      tone(90, 0.2, { vol: 0.2, slide: -30 });
    },
    heart() {
      tone(784, 0.12, { vol: 0.1 });
      tone(1047, 0.2, { vol: 0.1, delay: 0.1 });
    },
    sleep() {
      [523, 440, 392, 330, 262].forEach((f, i) => tone(f, 0.5, { type: 'sine', vol: 0.08, delay: i * 0.22 }));
    },
    morning() {
      [392, 523, 659, 784].forEach((f, i) => tone(f, 0.4, { type: 'triangle', vol: 0.08, delay: i * 0.15 }));
    },
    firework() {
      noise(0.9, { freq: 600, vol: 0.25, type: 'lowpass', slide: -400 });
    },
    eat() {
      noise(0.08, { freq: 1200, vol: 0.15 });
      noise(0.08, { freq: 1100, vol: 0.15, delay: 0.14 });
    }
  };

  return {
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    setEnabled(v) {
      enabled = v;
      if (master) master.gain.value = v ? 0.8 : 0;
    },
    get enabled() {
      return enabled;
    },
    play(name, ...a) {
      if (S[name]) S[name](...a);
    },
    ambient
  };
}
