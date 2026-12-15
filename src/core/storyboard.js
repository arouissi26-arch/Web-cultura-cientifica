import { W, at } from './world.js';

// ─────────────────────────────────────────────────────────────
//  Storyboard: càmera, paràmetres d'escena i so de cada beat.
//  dur = durada (s) de la transició que porta fins al beat.
//  cam.via = punt de pas (per a viatges llargs).
//  card = title card de capítol (escombrada de llum + fosa breu a negre).
// ─────────────────────────────────────────────────────────────

// Valors inicials de tots els paràmetres que el timeline anima
export const P0 = {
  cardDip: 0,
  sweep: 0,
  pal: 0,
  skyI: 1,
  stars: 1,
  europaCut: 0,
  europaSpin: 1,
  geyser: 0,
  haze: 0,
  hazeHue: 0,
  grid: 0,
  disk: 0,
  lens: 0,
  fall: 0,
  fade: 0,
  ring: 0,
  sgra: 0,
  jet: 0, // raig del forat negre (simulació)
  frb: 0,
  deep: 0,
  lrd: 0,
  orc: 0,
  collapse: 0,
  pointFade: 0,
  dof: 0,
  focus: 18,
  chroma: 0.3,
  bloom: 1.1,
  chirp: 0,
  dim: 0, // enfosqueix l'escena darrere textos llargs (llegenda, mites)
  ifo: 0, // interferòmetre de LIGO (vista zenital)
  blur: 0, // forat negre a la resolució de l'EHT
  face: 0, // forat negre vist de cara (com M87*)
};

const DIM = 0.55;

export const STORY = {
  titol: { dur: 0, cam: { p: [40, 6, 190], l: [-70, 14, -160], fov: 40 }, audio: 'title' },
  credits: { dur: 3.2, cam: { p: [60, 2, 150], l: [70, 8, -170], fov: 40 }, ease: 'power1.inOut', params: { dim: 0.3 } },
  llegenda: { dur: 2.4, cam: { p: [56, 2, 140], l: [70, 8, -170], fov: 40 }, params: { dim: 0.72 } },

  // ── Capítol 1 ──
  c1: {
    dur: 5.6, card: true, audio: 'ice',
    cam: { via: [18, 4, 80], p: [3, -3.5, 40], l: [-7, -7.5, 0], fov: 40 },
    params: { dim: 0 },
  },
  europa: { dur: 3.0, cam: { p: [3, 1.2, 19], l: [-4.4, 0.3, 0], fov: 38 }, params: { europaSpin: 1 } },
  'europa-tall': {
    dur: 3.8, audio: 'ocean',
    cam: { p: [12.5, 4.2, 19.5], l: [-1.2, 0.2, 0], fov: 40 },
    params: { europaCut: 1, europaSpin: 0, bloom: 1.35 },
  },
  'europa-co2': {
    dur: 3.4,
    cam: { p: [9, -1.5, 14], l: [-2.8, 0, 0], fov: 38 },
    params: { europaCut: 0, europaSpin: 1, bloom: 1.1 },
  },
  encelad: {
    dur: 5.2, audio: 'ice', ease: 'expo.inOut', whoosh: true,
    cam: { via: at(W.EN, 40, 14, 120), p: at(W.EN, 6, 2.4, 10), l: at(W.EN, -1.6, -0.4, 0), fov: 38 },
  },
  gueisers: {
    dur: 3.4, audio: 'geyser', cue: 'geyser',
    cam: { p: at(W.EN, 1.4, -8.6, 4.6), l: at(W.EN, 0, -2.2, 0), fov: 52 },
    params: { geyser: 1 },
  },
  'mite-vida': {
    dur: 2.6,
    cam: { p: at(W.EN, 4, -10, 9), l: at(W.EN, 0, -2.6, 0), fov: 50 },
    params: { dim: DIM },
  },
  // Descens a Tità: de lluny, a través de la boira, fins a tocar l'atmosfera (com la Huygens el 2005)
  tita: {
    dur: 6.0, audio: 'titan', whoosh: true, ease: 'power2.inOut',
    cam: { via: at(W.TI, 18, 7, 36), p: at(W.TI, 4.6, 3.0, 10.4), l: at(W.TI, -2.2, -1.2, 0), fov: 40 },
    params: { geyser: 0, haze: 0.55, pal: 1, skyI: 0.9, dim: 0 },
  },
  clipper: {
    dur: 4.2, ease: 'power2.inOut',
    cam: { p: at(W.TI, 34, 14, 80), l: at(W.SAT, 24, 14, 0), fov: 40 },
    params: { haze: 0.12, skyI: 1 },
  },

  // ── Capítol 2 ──
  c2: {
    dur: 6.2, card: true, audio: 'spacetime',
    cam: { via: at(W.G, 0, 90, 320), p: at(W.G, 0, 42, 120), l: at(W.G, 0, 0, -30), fov: 42 },
    params: { pal: 2, grid: 1, skyI: 0.7 },
    hazeOut: true,
  },
  espaitemps: { dur: 3.2, cam: { p: at(W.G, 0, 24, 58), l: at(W.G, 0, -5, 0), fov: 42 } },
  hulse: { dur: 3.0, cam: { p: at(W.G, 26, 16, 48), l: at(W.G, -4, -5, 0), fov: 42 } },
  weber: { dur: 2.4, cam: { p: at(W.G, 30, 30, 60), l: at(W.G, 0, -5, 0), fov: 44 }, params: { dim: DIM } },
  ligo: {
    dur: 3.6,
    cam: { p: at(W.G, 0, 90, 24), l: at(W.G, 0, 0, 2), fov: 40 },
    params: { dim: 0.6, ifo: 1, grid: 0.55 },
  },
  fusio: {
    dur: 3.4,
    cam: { p: at(W.G, 0, 36, 46), l: at(W.G, 0, -7, 0), fov: 46 },
    params: { ifo: 0, grid: 1, chirp: 1 },
  },
  dades: { dur: 2.6, cam: { p: at(W.G, -24, 20, 52), l: at(W.G, 16, -6, 0), fov: 44 }, params: { dim: 0.5 } },
  gw170817: { dur: 3.2, cam: { p: at(W.G, 0, 82, 26), l: at(W.G, 0, -12, -4), fov: 44 }, params: { chirp: 0, dim: 0 } },
  bicep2: { dur: 2.4, cam: { p: at(W.G, 10, 70, 40), l: at(W.G, 0, -12, -4), fov: 44 }, params: { dim: DIM } },
  'ones-avui': { dur: 3.4, cam: { p: at(W.G, 32, 24, 52), l: at(W.G, 0, -6, 0), fov: 44 }, params: { dim: 0 } },

  // ── Capítol 3 ──
  c3: {
    dur: 6.2, card: true, audio: 'blackhole',
    cam: { via: at(W.B, 0, 60, 420), p: at(W.B, 0, 12, 150), l: W.B.toArray(), fov: 40 },
    params: { grid: 0, disk: 1, lens: 1, pal: 3, skyI: 0.45, chroma: 0.4 },
  },
  disc: { dur: 3.6, cam: { p: at(W.B, 4, 5.2, 44), l: at(W.B, -7, 0.4, 0), fov: 40 }, params: { jet: 1 } },
  eht: { dur: 3.2, cam: { p: at(W.B, -20, 7, 36), l: at(W.B, 0, 0.4, 0), fov: 40 }, params: { jet: 0.8 } },
  caiguda: {
    dur: 5.4, audio: 'falling', ease: 'power2.in',
    cam: { p: at(W.B, 0, 0.7, 7.0), l: W.B.toArray(), fov: 64 },
    params: { fall: 1, chroma: 1.2, skyI: 0.2, jet: 0 },
  },
  silenci: {
    dur: 2.6, audio: 'silence', ease: 'power3.in',
    cam: { p: at(W.B, 0, 0.1, 3.4), l: W.B.toArray(), fov: 80 },
    params: { fade: 1, chroma: 0.3 },
    after: { fall: 0 },
  },
  m87: {
    dur: 4.2, audio: 'ring', jump: true,
    cam: { p: at(W.B, 0, 52, 15.9), l: W.B.toArray(), fov: 30 },
    params: { face: 1, skyI: 0.1, stars: 0.4, chroma: 0.2 },
    fadeIn: true,
  },
  'mites-fn': { dur: 2.2, cam: { p: at(W.B, 0, 56, 17.1), l: W.B.toArray(), fov: 30 }, params: { dim: 0.45 } },
  sgra: {
    dur: 4.2, jump: true, fadeIn: true,
    cam: { p: at(W.R, 0, 0, 36), l: W.R.toArray(), fov: 36 },
    params: { ring: 1, sgra: 1, dim: 0, disk: 0, lens: 0, face: 0, blur: 0, skyI: 0.05, stars: 0.3 },
  },
  'eht-avui': { dur: 3.0, cam: { p: at(W.R, 0, 0, 30), l: W.R.toArray(), fov: 36 }, params: { sgra: 0 } },

  // ── Capítol 4 ──
  c4: {
    dur: 6.2, card: true, audio: 'deep',
    cam: { via: at(W.D, 0, 10, 760), p: at(W.D, 0, 0, 260), l: W.D.toArray(), fov: 42 },
    params: { ring: 0, sgra: 0, deep: 1, pal: 4, skyI: 0.25, stars: 0.8 },
  },
  frb: { dur: 3.0, cam: { p: at(W.D, 0, 0, 150), l: W.D.toArray(), fov: 46 }, params: { frb: 1 } },
  magnetar: { dur: 2.8, cam: { p: at(W.D, 8, 3, 112), l: W.D.toArray(), fov: 46 }, params: {} },
  peryton: { dur: 2.4, cam: { p: at(W.D, 14, 6, 100), l: W.D.toArray(), fov: 46 }, params: { dim: DIM } },
  lrd: {
    dur: 4.2, audio: 'deeper',
    cam: { p: at(W.D, 0, 0, 30), l: at(W.D, 0, 0, -200), fov: 46 },
    params: { frb: 0, lrd: 1, skyI: 0.15, dim: 0 },
  },
  'lrd-mites': { dur: 2.2, cam: { p: at(W.D, 2, 1, 22), l: at(W.D, 0, 0, -200), fov: 46 }, params: { dim: DIM } },
  orc: { dur: 3.8, cam: { p: at(W.D, -6, 4, -30), l: at(W.D, 0, 2, -220), fov: 46 }, params: { orc: 1, dim: 0 } },
  allunyament: {
    dur: 6.4, audio: 'collapse', cue: 'collapse',
    cam: { p: at(W.D, 0, 0, 900), l: W.D.toArray(), fov: 30 },
    params: { collapse: 1, skyI: 0, stars: 1, chroma: 0.2 },
  },
  outro: { dur: 4.0, audio: 'outro', cue: 'swell', cam: { p: at(W.D, 0, 0, 980), l: W.D.toArray(), fov: 30 }, params: { pointFade: 1, stars: 0, deep: 0, lrd: 0 } },
  roll: { dur: 30, audio: 'end', ease: 'none', cam: { p: at(W.D, 0, 0, 1000), l: W.D.toArray(), fov: 30 } },
};

// Quins beats necessita veure cada escena (índexs [des de, fins a])
export const SCENE_RANGES = {
  ch1: ['titol', 'c2'],
  ch2: ['tita', 'c3'],
  ch3: ['ones-avui', 'c4'],
  ch4: ['eht-avui', 'roll'],
};
