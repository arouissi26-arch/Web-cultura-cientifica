// ─────────────────────────────────────────────────────────────
//  Motor de so: tot sintetitzat amb Web Audio API, sense fitxers.
// ─────────────────────────────────────────────────────────────

// Presets del drone per escena. root en Hz; cada capítol és més fosc i més buit.
const PRESETS = {
  title:     { root: 55.0,  cutoff: 520, drone: 0.15, sub: 0.10, wind: 0.025, windF: 900,  glass: 0.018, pulse: 0.0 },
  ice:       { root: 73.42, cutoff: 980, drone: 0.12, sub: 0.07, wind: 0.05,  windF: 2600, glass: 0.05,  pulse: 0.0 },
  ocean:     { root: 55.0,  cutoff: 620, drone: 0.16, sub: 0.13, wind: 0.03,  windF: 500,  glass: 0.035, pulse: 0.0 },
  geyser:    { root: 73.42, cutoff: 1200, drone: 0.11, sub: 0.07, wind: 0.11, windF: 4200, glass: 0.03,  pulse: 0.0 },
  titan:     { root: 61.74, cutoff: 460, drone: 0.15, sub: 0.1,  wind: 0.08,  windF: 520,  glass: 0.0,   pulse: 0.0 },
  spacetime: { root: 46.25, cutoff: 380, drone: 0.15, sub: 0.14, wind: 0.018, windF: 700,  glass: 0.012, pulse: 0.55 },
  blackhole: { root: 36.71, cutoff: 280, drone: 0.17, sub: 0.18, wind: 0.05,  windF: 180,  glass: 0.0,   pulse: 0.15 },
  falling:   { root: 32.7,  cutoff: 200, drone: 0.2,  sub: 0.22, wind: 0.07,  windF: 140,  glass: 0.0,   pulse: 0.6 },
  silence:   { root: 32.7,  cutoff: 120, drone: 0.0,  sub: 0.0,  wind: 0.0,   windF: 140,  glass: 0.0,   pulse: 0.0 },
  ring:      { root: 55.0,  cutoff: 300, drone: 0.06, sub: 0.05, wind: 0.0,   windF: 300,  glass: 0.03,  pulse: 0.0 },
  deep:      { root: 41.2,  cutoff: 240, drone: 0.09, sub: 0.08, wind: 0.012, windF: 1600, glass: 0.012, pulse: 0.0 },
  deeper:    { root: 41.2,  cutoff: 180, drone: 0.06, sub: 0.06, wind: 0.008, windF: 1200, glass: 0.02,  pulse: 0.0 },
  collapse:  { root: 27.5,  cutoff: 420, drone: 0.15, sub: 0.16, wind: 0.04,  windF: 300,  glass: 0.0,   pulse: 0.0 },
  outro:     { root: 55.0,  cutoff: 700, drone: 0.11, sub: 0.08, wind: 0.0,   windF: 900,  glass: 0.03,  pulse: 0.0 },
  end:       { root: 55.0,  cutoff: 400, drone: 0.05, sub: 0.03, wind: 0.0,   windF: 900,  glass: 0.012, pulse: 0.0 },
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.scene = null;
    this.ready = false;
  }

  init() {
    if (this.ctx) return this.ctx.resume();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.resolve();
    const ctx = (this.ctx = new AC({ latencyHint: 'interactive' }));

    // Cadena final: bus → limitador → mute → sortida
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -10;
    this.limiter.knee.value = 8;
    this.limiter.ratio.value = 6;
    this.limiter.attack.value = 0.004;
    this.limiter.release.value = 0.25;
    this.muteGain = ctx.createGain();
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(this.limiter).connect(this.muteGain).connect(ctx.destination);
    // Analitzador de sub-greus: el temblor de la càmera hi va sincronitzat
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.6;
    this.limiter.connect(this.analyser);
    this._bins = new Uint8Array(this.analyser.frequencyBinCount);

    // Reverb d'espai: resposta d'impuls generada (soroll estèreo amb decaïment)
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this._impulse(4.2, 2.6);
    this.reverbGain = ctx.createGain();
    this.reverbGain.gain.value = 0.55;
    this.reverb.connect(this.reverbGain).connect(this.master);

    this.noiseBuf = this._noiseBuffer(3);
    this.crackleBuf = this._crackleBuffer(4);

    this._buildDrone();
    this.ready = true;
    return ctx.resume();
  }

  get playing() {
    return !!this._sample;
  }

  get now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  setMuted(m) {
    this.muted = m;
    if (!this.ctx) return;
    this.muteGain.gain.setTargetAtTime(m ? 0 : 1, this.now, 0.08);
  }

  // ── Drone ambiental ──────────────────────────────────────
  _buildDrone() {
    const ctx = this.ctx;
    this.droneBus = ctx.createGain();
    this.droneBus.gain.value = 0;
    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = 500;
    this.droneFilter.Q.value = 0.7;
    this.droneFilter.connect(this.droneBus);
    this.droneBus.connect(this.master);
    const send = ctx.createGain();
    send.gain.value = 0.5;
    this.droneBus.connect(send).connect(this.reverb);

    // Oscil·ladors desafinats
    this.oscs = [
      { type: 'sawtooth', mul: 1, det: -7, gain: 0.32 },
      { type: 'sawtooth', mul: 1, det: 6, gain: 0.32 },
      { type: 'sawtooth', mul: 2, det: 3, gain: 0.14 },
      { type: 'triangle', mul: 1.5, det: -2, gain: 0.16 },
    ].map((o) => {
      const osc = ctx.createOscillator();
      osc.type = o.type;
      osc.detune.value = o.det;
      const g = ctx.createGain();
      g.gain.value = o.gain;
      osc.connect(g).connect(this.droneFilter);
      osc.start();
      return { osc, mul: o.mul };
    });

    // Sub
    this.sub = ctx.createOscillator();
    this.sub.type = 'sine';
    this.subGain = ctx.createGain();
    this.subGain.gain.value = 0;
    this.sub.connect(this.subGain).connect(this.master);
    this.sub.start();

    // Pols lent (tremolo) per a l'espai-temps
    this.pulseLfo = ctx.createOscillator();
    this.pulseLfo.frequency.value = 0.9;
    this.pulseDepth = ctx.createGain();
    this.pulseDepth.gain.value = 0;
    this.pulseLfo.connect(this.pulseDepth).connect(this.droneBus.gain);
    this.pulseLfo.start();

    // LFO del filtre: respiració
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 140;
    lfo.connect(lfoG).connect(this.droneFilter.frequency);
    lfo.start();

    // Vent: soroll filtrat
    this.wind = ctx.createBufferSource();
    this.wind.buffer = this.noiseBuf;
    this.wind.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.Q.value = 0.9;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    const windPan = ctx.createStereoPanner();
    const panLfo = ctx.createOscillator();
    panLfo.frequency.value = 0.05;
    const panG = ctx.createGain();
    panG.gain.value = 0.6;
    panLfo.connect(panG).connect(windPan.pan);
    panLfo.start();
    this.wind.connect(this.windFilter).connect(this.windGain).connect(windPan).connect(this.master);
    windPan.connect(this.reverb);
    this.wind.start();

    // Vidre: harmònics aguts amb tremolo, el "gel"
    this.glassGain = ctx.createGain();
    this.glassGain.gain.value = 0;
    this.glassGain.connect(this.reverb);
    this.glassGain.connect(this.master);
    this.glass = [8, 12, 15].map((m, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      const g = ctx.createGain();
      g.gain.value = 0.25;
      const trem = ctx.createOscillator();
      trem.frequency.value = 0.11 + i * 0.07;
      const tg = ctx.createGain();
      tg.gain.value = 0.22;
      trem.connect(tg).connect(g.gain);
      trem.start();
      o.connect(g).connect(this.glassGain);
      o.start();
      return { o, m };
    });
  }

  setScene(name, glide = 2.2) {
    if (!this.ready || this.scene === name) return;
    const p = PRESETS[name];
    if (!p) return;
    this.scene = name;
    const t = this.now;
    const tc = glide / 3;
    const silence = name === 'silence';
    // El silenci és un tall, no una fosa
    const k = silence ? 0.05 : tc;
    for (const { osc, mul } of this.oscs) osc.frequency.setTargetAtTime(p.root * mul, t, tc);
    this.sub.frequency.setTargetAtTime(p.root / 2, t, tc);
    for (const { o, m } of this.glass) o.frequency.setTargetAtTime(p.root * m, t, tc);
    this.droneFilter.frequency.setTargetAtTime(p.cutoff, t, k);
    this.droneBus.gain.setTargetAtTime(p.drone, t, k);
    this.subGain.gain.setTargetAtTime(p.sub, t, k);
    this.windGain.gain.setTargetAtTime(p.wind, t, k);
    this.windFilter.frequency.setTargetAtTime(p.windF, t, tc);
    this.glassGain.gain.setTargetAtTime(p.glass, t, k);
    this.pulseDepth.gain.setTargetAtTime(p.drone * p.pulse, t, k);
    this.reverbGain.gain.setTargetAtTime(silence ? 0 : 0.55, t, silence ? 0.08 : 1);
  }

  // Nivell de sub-greus (< 90 Hz), 0–1
  bass() {
    if (!this.ready || this.muted) return 0.5;
    const a = this.analyser;
    a.getByteFrequencyData(this._bins);
    const hz = this.ctx.sampleRate / a.fftSize;
    const n = Math.max(1, Math.floor(90 / hz));
    let s = 0;
    for (let i = 1; i <= n; i++) s += this._bins[i];
    return Math.min(1, s / n / 200);
  }

  // Remor de caiguda: un sub-greu que puja de to i de volum durant `dur` segons
  rumble({ dur = 8, f0 = 26, f1 = 48, level = 0.32 } = {}) {
    if (!this.ready) return;
    this.cutRumble(0.05);
    const ctx = this.ctx;
    const t = this.now;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.exponentialRampToValueAtTime(level, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(90, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + dur);
    bus.connect(this.master);
    const nodes = [];
    for (const [mul, type, g] of [[1, 'sine', 0.8], [1.5, 'triangle', 0.25], [2.01, 'sawtooth', 0.12]]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f0 * mul, t);
      o.frequency.exponentialRampToValueAtTime(f1 * mul, t + dur);
      const og = ctx.createGain();
      og.gain.value = g;
      o.connect(og).connect(lp);
      o.start(t);
      nodes.push(o);
    }
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    n.loop = true;
    const ng = ctx.createGain();
    ng.gain.value = 0.5;
    n.connect(ng).connect(lp);
    n.start(t);
    nodes.push(n);
    lp.connect(bus);
    this._rumble = { bus, nodes };
  }
  cutRumble(time = 0.02) {
    const r = this._rumble;
    if (!r || !this.ctx) return;
    const t = this.now;
    r.bus.gain.cancelScheduledValues(t);
    r.bus.gain.setValueAtTime(r.bus.gain.value, t);
    r.bus.gain.linearRampToValueAtTime(0, t + time);
    r.nodes.forEach((o) => o.stop(t + time + 0.05));
    this._rumble = null;
  }

  // Tall sec a silenci total (horitzó de successos): sense cua de reverberació
  hardCut() {
    if (!this.ready) return;
    this.cutRumble(0.015);
    this.stopSample(0.015);
    this.setScene('silence');
    const t = this.now;
    this.reverbGain.gain.cancelScheduledValues(t);
    this.reverbGain.gain.setValueAtTime(0, t);
  }

  // So real (sonificació de dades): es descodifica un cop i es reprodueix amb fosa
  async loadSample(name, url) {
    if (!this.ready) return null;
    this._samples = this._samples || {};
    if (this._samples[name]) return this._samples[name];
    try {
      const buf = await (await fetch(url)).arrayBuffer();
      this._samples[name] = await this.ctx.decodeAudioData(buf);
    } catch {
      this._samples[name] = null;
    }
    return this._samples[name];
  }
  async playSample(name, url, { level = 0.5, fadeIn = 1.5, offset = 0 } = {}) {
    const buf = await this.loadSample(name, url);
    if (!buf) return;
    this.stopSample(0.3);
    const ctx = this.ctx;
    const t = this.now;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + fadeIn);
    src.connect(g).connect(this.master);
    const send = ctx.createGain();
    send.gain.value = 0.25;
    g.connect(send).connect(this.reverb);
    src.start(t, offset);
    this._sample = { src, g };
    src.onended = () => {
      if (this._sample && this._sample.src === src) this._sample = null;
    };
  }
  stopSample(time = 1.2) {
    const s = this._sample;
    if (!s || !this.ctx) return;
    const t = this.now;
    s.g.gain.cancelScheduledValues(t);
    s.g.gain.setValueAtTime(Math.max(s.g.gain.value, 0.0001), t);
    s.g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    s.src.stop(t + time + 0.05);
    this._sample = null;
  }

  // Resolució final: el mateix acord del títol (La), primer suspès (Re) i després resolt
  resolve({ dur = 14 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.exponentialRampToValueAtTime(0.15, t + 2.2);
    bus.gain.setValueAtTime(0.15, t + 4);
    bus.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    lp.connect(bus);
    bus.connect(this.master);
    bus.connect(this.reverb);
    const voice = (f, start, stop, type = 'sine', g0 = 0.2) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = (Math.random() - 0.5) * 8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + start);
      g.gain.exponentialRampToValueAtTime(g0, t + start + 0.8);
      if (stop < dur) g.gain.exponentialRampToValueAtTime(0.0001, t + stop + 0.8);
      o.connect(g).connect(lp);
      o.start(t + start);
      o.stop(t + Math.min(stop, dur) + 0.9);
    };
    // La – Mi – La (comú) · Re (suspensió) → Do# (resolució)
    voice(110, 0, dur, 'sine', 0.24);
    voice(164.81, 0, dur, 'triangle', 0.16);
    voice(220, 0, dur, 'sine', 0.2);
    voice(329.63, 0, dur, 'triangle', 0.12);
    voice(293.66, 0, 2.6, 'sine', 0.13);
    voice(277.18, 2.6, dur, 'sine', 0.15);
    voice(440, 3.2, dur, 'sine', 0.05);
  }

  // ── Efectes puntuals ────────────────────────────────────
  whoosh({ dur = 2.2, intensity = 1, delay = 0 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(180, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.62);
    bp.frequency.exponentialRampToValueAtTime(300, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55 * intensity, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(-0.8, t);
    pan.pan.linearRampToValueAtTime(0.8, t + dur);
    src.connect(bp).connect(g).connect(pan);
    pan.connect(this.master);
    pan.connect(this.reverb);
    src.start(t, Math.random() * 1.5, dur + 0.1);
  }

  impact({ intensity = 1, delay = 0, low = 34 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now + delay;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(low, t + 0.9);
    const shaper = ctx.createWaveShaper();
    shaper.curve = this._driveCurve(2.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9 * intensity, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    o.connect(shaper).connect(g).connect(this.master);
    g.connect(this.reverb);
    o.start(t);
    o.stop(t + 2.8);

    // Cop de soroll greu
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, t);
    lp.frequency.exponentialRampToValueAtTime(90, t + 0.6);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.5 * intensity, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    n.connect(lp).connect(ng).connect(this.master);
    ng.connect(this.reverb);
    n.start(t, 0, 1);
  }

  // El xirp de LIGO: freqüència f(t) = f0 · (1 − t/T)^(−3/8) (inspiral newtonià),
  // amplitud ∝ f^(2/3), tall sec i un "ringdown" curt.
  chirp({ duration = 5, f0 = 38, f1 = 320 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now + 0.02;
    const N = 512;
    const freq = new Float32Array(N);
    const amp = new Float32Array(N);
    const ratio = f1 / f0;
    const endFrac = 1 - Math.pow(ratio, -8 / 3);
    for (let i = 0; i < N; i++) {
      const u = (i / (N - 1)) * endFrac;
      const f = f0 * Math.pow(1 - u, -3 / 8);
      freq[i] = f;
      amp[i] = 0.04 + 0.5 * Math.pow(f / f1, 2 / 3);
    }
    const bus = ctx.createGain();
    bus.gain.value = 0.9;
    bus.connect(this.master);
    const send = ctx.createGain();
    send.gain.value = 0.35;
    bus.connect(send).connect(this.reverb);

    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setValueCurveAtTime(amp, t, duration);
    g.gain.setValueAtTime(amp[N - 1], t + duration + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration + 0.12);

    // Sinus pur + serra filtrada (així se sent als altaveus d'un portàtil)
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    const o2 = ctx.createOscillator();
    o2.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 4;
    const g2 = ctx.createGain();
    g2.gain.value = 0.35;
    for (const o of [o1, o2]) {
      o.frequency.value = freq[0];
      o.frequency.setValueCurveAtTime(freq, t, duration);
      o.frequency.setValueAtTime(f1, t + duration + 0.002);
      o.frequency.exponentialRampToValueAtTime(f1 * 1.15, t + duration + 0.12);
    }
    const cut = new Float32Array(N);
    for (let i = 0; i < N; i++) cut[i] = freq[i] * 5;
    lp.frequency.value = cut[0];
    lp.frequency.setValueCurveAtTime(cut, t, duration);
    o1.connect(g);
    o2.connect(lp).connect(g2).connect(g);
    g.connect(bus);
    o1.start(t);
    o2.start(t);
    o1.stop(t + duration + 0.2);
    o2.stop(t + duration + 0.2);
    return t;
  }

  // Dispersió d'un FRB, en temps real: cada freqüència de ràdio (800 → 400 MHz) arriba quan li toca
  // (Δt ∝ ν⁻²) i es fa sonar com un to audible ×2 (1600 → 800 Hz). Com més avall, més tard.
  dispersion({ duration = 6.5 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now + 0.02;
    const N = 256;
    const freq = new Float32Array(N);
    const k = 1 / (0.4 * 0.4) - 1 / (0.8 * 0.8);
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1); // fracció del temps total
      const nu = 1 / Math.sqrt(1 / (0.8 * 0.8) + u * k); // GHz
      freq[i] = nu * 2000;
    }
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq[0];
    o.frequency.setValueCurveAtTime(freq, t, duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.05);
    g.gain.setValueAtTime(0.16, t + duration - 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g).connect(this.master);
    g.connect(this.reverb);
    o.start(t);
    o.stop(t + duration + 0.05);
  }

  // Esclat ràpid de ràdio: un escombratge descendent (com la dispersió d'un FRB real:
  // les freqüències altes arriben abans que les baixes).
  ping({ pan = 0, intensity = 1 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now;
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(3800, t);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.16);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.5;
    bp.frequency.setValueAtTime(3200, t);
    bp.frequency.exponentialRampToValueAtTime(300, t + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32 * intensity, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    o.connect(bp).connect(g).connect(p);
    p.connect(this.master);
    p.connect(this.reverb);
    o.start(t);
    o.stop(t + 0.25);
    // Clic de pic
    this.impact({ intensity: 0.25 * intensity, low: 50 });
  }

  // Ràfega de vapor d'un guèiser
  hiss({ dur = 2.4, intensity = 1 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28 * intensity, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(hp).connect(g);
    g.connect(this.master);
    g.connect(this.reverb);
    src.start(t, Math.random(), dur + 0.1);
  }

  // ── Transmissió d'entrada ───────────────────────────────
  staticOn(level = 0.18) {
    if (!this.ready) return;
    const ctx = this.ctx;
    if (!this.staticSrc) {
      this.staticSrc = ctx.createBufferSource();
      this.staticSrc.buffer = this.crackleBuf;
      this.staticSrc.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2200;
      bp.Q.value = 0.6;
      this.staticGain = ctx.createGain();
      this.staticGain.gain.value = 0;
      this.staticSrc.connect(bp).connect(this.staticGain).connect(this.master);
      this.staticSrc.start();
      // Un to de portadora que s'escapa
      this.carrier = ctx.createOscillator();
      this.carrier.type = 'sine';
      this.carrier.frequency.value = 1180;
      this.carrierGain = ctx.createGain();
      this.carrierGain.gain.value = 0;
      this.carrier.connect(this.carrierGain).connect(this.master);
      this.carrier.start();
      const wob = ctx.createOscillator();
      wob.frequency.value = 0.4;
      const wg = ctx.createGain();
      wg.gain.value = 90;
      wob.connect(wg).connect(this.carrier.frequency);
      wob.start();
    }
    this.staticGain.gain.setTargetAtTime(level, this.now, 0.15);
    this.carrierGain.gain.setTargetAtTime(level * 0.12, this.now, 0.3);
  }

  staticOff(time = 0.25) {
    if (!this.staticGain) return;
    this.staticGain.gain.setTargetAtTime(0, this.now, time);
    this.carrierGain.gain.setTargetAtTime(0, this.now, time);
  }

  beep(freq = 880, dur = 0.14, level = 0.22) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.006);
    g.gain.setValueAtTime(level, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    g.connect(this.reverb);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  // Acord final que s'obre
  swell({ dur = 6 } = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = this.now;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, t);
    bus.gain.exponentialRampToValueAtTime(0.16, t + dur * 0.45);
    bus.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    bus.connect(this.master);
    bus.connect(this.reverb);
    [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = (Math.random() - 0.5) * 10;
      const g = ctx.createGain();
      g.gain.value = 0.2;
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + dur + 0.1);
    });
  }

  // ── Utilitats ───────────────────────────────────────────
  _noiseBuffer(seconds) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  _crackleBuffer(seconds) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let env = 0;
      for (let i = 0; i < len; i++) {
        if (Math.random() < 0.0004) env = 0.6 + Math.random() * 0.4;
        env *= 0.996;
        const crack = Math.random() < 0.0015 ? (Math.random() * 2 - 1) * 1.2 : 0;
        d[i] = (Math.random() * 2 - 1) * (0.35 + env * 0.65) + crack;
      }
    }
    return buf;
  }

  _impulse(seconds, decay) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  _driveCurve(k) {
    const n = 1024;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.tanh(k * x) / Math.tanh(k);
    }
    return curve;
  }
}
