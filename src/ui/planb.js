import EV from '../assets/video/esdeveniments.json';
import { INSPIRAL } from '../scenes/ch2-waves.js';

// ─────────────────────────────────────────────────────────────
//  Pla B amb moviment: al mode segur, els moments grans són vídeos gravats d'aquesta mateixa presentació (scripts/videos.cjs),
//  amb la gamma alta. Textos, segells, gràfics i sons continuen sent els de la web, al damunt i sincronitzats.
//  Només es reprodueixen endavant i a velocitat normal; saltant o enrere es veu la imatge fixa, com sempre.
// ─────────────────────────────────────────────────────────────
const files = import.meta.glob('../assets/video/*.webm', { eager: true, import: 'default', query: '?url' });
const SRC = Object.fromEntries(Object.entries(files).map(([k, u]) => [k.match(/([^/]+)\.webm$/)[1], u]));

export function createPlanB({ audio, plot, sonaSol }) {
  const capa = document.createElement('div');
  capa.id = 'planb';
  const vs = [0, 1].map(() => {
    const v = document.createElement('video');
    v.muted = v.playsInline = true;
    v.preload = 'auto';
    v.disableRemotePlayback = true;
    capa.append(v);
    return v;
  });
  document.getElementById('safe').after(capa);
  const urls = {}; // id → promesa amb l'URL del Blob (es fa servir un cop descodificat el base64)
  const url = (id) => (urls[id] ||= new Promise((ok) => setTimeout(() => { // sense fetch: des de file:// alguns navegadors el bloquegen
    const bin = atob(SRC[id].slice(SRC[id].indexOf(',') + 1)), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    ok(URL.createObjectURL(new Blob([a], { type: 'video/webm' })));
  }, 0)));
  let davant = 0, ara = null, t = 0, fets = 0;

  const prepara = (id) => {
    if (!SRC[id]) return;
    const v = vs[1 - davant];
    if (v.dataset.id === id) return;
    v.dataset.id = id;
    url(id).then((u) => { if (v.dataset.id === id) { v.src = u; v.load(); } }).catch(() => {});
  };
  return {
    te: (id) => !!SRC[id],
    ids: Object.keys(SRC),
    prepara,
    get id() { return ara; },
    get t() { return t; },
    comenca(id) {
      if (ara && ara !== id) this.para(true);
      ara = EV[id] || SRC[id] ? id : null;
      t = fets = 0;
      if (!SRC[id]) return;
      prepara(id);
      const v = vs[1 - davant];
      davant = 1 - davant;
      const juga = () => { if (ara !== id) return; v.currentTime = Math.min(t, Math.max(0, (v.duration || 1e3) - 0.05)); v.play().catch(() => {}); v.classList.add('is-on'); vs[1 - davant].classList.remove('is-on'); };
      if (v.readyState >= 2) juga(); else v.addEventListener('loadeddata', juga, { once: true });
    },
    // «Següent» a mig vídeo: es queda al final
    acaba() {
      if (!ara) return;
      const v = vs[davant];
      if (v.dataset.id === ara && v.duration) { v.pause(); v.currentTime = Math.max(0, v.duration - 0.05); }
      if (ara === 'fusio') plot.draw({ mode: 'fusio', u: 1, real: 1 });
      t = 99;
      fets = 99;
    },
    para(suau) {
      ara = null;
      if (!suau) for (const v of vs) { v.pause(); v.classList.remove('is-on'); }
      t = 0;
    },
    // Quants elements ha «detectat» la nau (o quants senyals han arribat) a hores d'ara
    n(id) {
      if (ara !== id || !EV[id]) return 9;
      return EV[id].ev.filter(([s, n]) => s <= t && (id !== 'gueisers' || /gra/.test(n))).length;
    },
    get seqFusio() { return ara === 'fusio' && t < (EV.fusio?.ev[0]?.[0] ?? 3.4) + INSPIRAL ? 0 : 1; },
    frame(dt) {
      if (!ara) return;
      t += dt;
      const e = EV[ara]?.ev || [];
      while (fets < e.length && e[fets][0] <= t) { if (e[fets][1] === 'TALL') audio.hardCut(); else if (sonaSol(e[fets][1])) audio.play(e[fets][1], e[fets][1] === 'gamma' ? { dur: 1.5, fade: 0.8 } : undefined); fets++; }
      if (ara === 'fusio') {
        const s = t - (e[0]?.[0] ?? 3.4);
        plot.draw({ mode: 'fusio', u: Math.min(1, Math.max(0, s / INSPIRAL)), real: Math.min(1, Math.max(0, (s - INSPIRAL - 0.6) / 1.4)) });
      }
      // Si el vídeo i el rellotge se separen més d'un quart de segon, es tornen a ajuntar
      const v = vs[davant];
      if (v.dataset.id === ara && !v.paused && !v.ended && Math.abs(v.currentTime - t) > 0.25 && t < v.duration) v.currentTime = t;
    },
  };
}
