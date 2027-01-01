import perseus from '../assets/audio/perseus-chandra.mp3';

// ─────────────────────────────────────────────────────────────
//  Motor de so. Regla de l'obra: silenci per defecte. No hi ha cap so de fons: només
//  els sons de la llista de PER-QUE.md, fabricats fora de línia amb scripts/sons.py, i la
//  sonificació real de Perseu (NASA/Chandra). Cada so és una mostra que es dispara una vegada.
//
//  play(nom, { at, dur, fade, level, pan })  ·  stopAll(segons)  ·  hardCut()
//  Quan s'avança, es retrocedeix o se salta, el director crida stopAll(): mai queda un so viu fora de lloc.
// ─────────────────────────────────────────────────────────────
const files = import.meta.glob('../assets/audio/*.ogg', { eager: true, import: 'default' });
const URLS = { perseus };
for (const [k, url] of Object.entries(files)) URLS[k.match(/\/([^/]+)\.ogg$/)[1]] = url;
const PAS = 0.1; // volum: del 0 al 100 % de 10 en 10

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ready = false;
    this.volume = 1;
    this.live = new Set();
    this.log = []; // què ha sonat i quan (proves)
    this.buf = {};
  }

  async init() {
    if (this.ctx) return this.ctx.resume();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return undefined;
    const ctx = (this.ctx = new AC({ latencyHint: 'interactive' }));
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;
    // Xarxa de seguretat: si dos sons coincidissin, el pic no passaria de −3 dBFS
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -4;
    this.limiter.knee.value = 0;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.001;
    this.limiter.release.value = 0.12;
    // El compressor de Web Audio afegeix guany de compensació: es desfà
    this.comp = ctx.createGain();
    this.comp.gain.value = Math.pow(10, (-4 * (1 - 1 / 20) * 0.6) / 20);
    this.master.connect(this.limiter).connect(this.comp).connect(ctx.destination);
    this.ready = true;
    const r = ctx.resume();
    // Es descodifica tot ara: cap so arriba tard (uns 100 s de mostres, ~35 MB)
    this.loaded = Promise.all(Object.keys(URLS).map((n) => this._load(n)));
    await Promise.race([this.loaded, new Promise((f) => setTimeout(f, 2500))]);
    return r;
  }

  async _load(nom) {
    try {
      // data: → bytes sense fetch (des de file:// alguns navegadors el bloquegen)
      const url = URLS[nom];
      let raw;
      if (url.startsWith('data:')) {
        const bin = atob(url.slice(url.indexOf(',') + 1));
        raw = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
        raw = raw.buffer;
      } else raw = await (await fetch(url)).arrayBuffer();
      this.buf[nom] = await this.ctx.decodeAudioData(raw);
    } catch (e) {
      console.warn('So no disponible:', nom, e);
    }
  }

  get now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }
  // Hi ha algun so viu? (amb nom: aquell en concret)
  playing(nom) {
    for (const s of this.live) if (!s.end && (!nom || s.nom === nom)) return true;
    return false;
  }

  play(nom, { at = 0, offset = 0, dur = 0, ent = 0, fade = 0.6, level = 1, pan = 0 } = {}) {
    if (!this.ready || !this.buf[nom]) return null;
    const ctx = this.ctx;
    const t = this.now + at;
    const src = ctx.createBufferSource();
    src.buffer = this.buf[nom];
    const g = ctx.createGain();
    if (ent) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(level, t + ent);
    } else g.gain.setValueAtTime(level, t);
    if (dur) {
      g.gain.setValueAtTime(level, t + Math.max(ent, dur - fade));
      g.gain.linearRampToValueAtTime(0, t + dur);
    }
    let out = src.connect(g);
    if (pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      out = out.connect(p);
    }
    out.connect(this.master);
    src.start(t, offset);
    if (dur) src.stop(t + dur + 0.05);
    const s = { nom, src, g, end: false };
    this.live.add(s);
    src.onended = () => this.live.delete(s);
    this.log.push([nom, +t.toFixed(2)]);
    return s;
  }

  _fora(s, time) {
    if (s.end) return;
    s.end = true;
    const t = this.now;
    const g = s.g.gain;
    const v = g.value;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
    else {
      g.cancelScheduledValues(t);
      g.setValueAtTime(v, t);
    }
    g.linearRampToValueAtTime(0, t + time);
    try {
      s.src.stop(t + time + 0.02);
    } catch {
      /* ja s'havia aturat */
    }
  }
  stop(nom, time = 0.35) {
    for (const s of this.live) if (s.nom === nom) this._fora(s, time);
  }
  stopAll(time = 0.35) {
    for (const s of this.live) this._fora(s, time);
  }
  // Tall sec: 8 ms, el mínim perquè no faci un clic
  hardCut() {
    this.stopAll(0.008);
  }

  setMuted(m) {
    this.muted = m;
    this._vol();
  }
  // Volum: +1 o −1 pas. Pujar-lo torna a activar el so
  nudge(d) {
    this.volume = Math.min(1, Math.max(0, +(this.volume + d * PAS).toFixed(2)));
    if (d > 0) this.muted = false;
    this._vol();
    return this.volume;
  }
  _vol() {
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.now, 0.04);
  }
}
