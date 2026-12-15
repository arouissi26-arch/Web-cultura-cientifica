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
};

export const STORY = {
  titol: { dur: 0, cam: { p: [40, 6, 190], l: [-70, 14, -160], fov: 40 }, audio: 'title' },
  credits: { dur: 3.2, cam: { p: [26, 5, 150], l: [-70, 12, -170], fov: 40 }, ease: 'power1.inOut' },

  c1: {
    dur: 5.6, card: true, audio: 'ice',
    cam: { via: [18, 4, 80], p: [11, 3, 42], l: [-8, 1, -20], fov: 40 },
  },
  europa: { dur: 3.0, cam: { p: [3, 1.2, 19], l: [-4.4, 0.3, 0], fov: 38 }, params: { europaSpin: 1 } },
  'europa-tall': {
    dur: 3.8, audio: 'ocean',
    cam: { p: [10, 3.4, 15.5], l: [-2.6, 0.2, 0], fov: 40 },
    params: { europaCut: 1, europaSpin: 0, dof: 2.2, focus: 18.5, bloom: 1.35 },
  },
  encelad: {
    dur: 5.2, audio: 'ice', ease: 'expo.inOut', whoosh: true,
    cam: { via: at(W.EN, 40, 14, 120), p: at(W.EN, 6, 2.4, 10), l: at(W.EN, -1.6, -0.4, 0), fov: 38 },
    params: { europaCut: 0, europaSpin: 1, dof: 0, bloom: 1.1 },
  },
  gueisers: {
    dur: 3.4, audio: 'geyser', cue: 'geyser',
    cam: { p: at(W.EN, 1.4, -8.6, 4.6), l: at(W.EN, 0, -2.2, 0), fov: 52 },
    params: { geyser: 1 },
  },
  tita: {
    dur: 4.6, audio: 'titan', whoosh: true,
    cam: { p: at(W.TI, 13, 3, 30), l: at(W.TI, -6, 0, 0), fov: 36 },
    params: { geyser: 0, haze: 0.36, pal: 1, skyI: 0.9 },
  },
  clipper: {
    dur: 4.2, ease: 'power2.inOut',
    cam: { p: at(W.TI, 34, 14, 80), l: at(W.SAT, 24, 14, 0), fov: 40 },
    params: { haze: 0.12, skyI: 1 },
  },

  c2: {
    dur: 6.2, card: true, audio: 'spacetime',
    cam: { via: at(W.G, 0, 90, 320), p: at(W.G, 0, 42, 120), l: at(W.G, 0, 0, -30), fov: 42 },
    params: { pal: 2, grid: 1, skyI: 0.7 },
    hazeOut: true,
  },
  espaitemps: { dur: 3.2, cam: { p: at(W.G, 0, 24, 58), l: at(W.G, 0, -5, 0), fov: 42 } },
  ligo: { dur: 3.0, cam: { p: at(W.G, -34, 13, 44), l: at(W.G, 0, -5, 0), fov: 42 } },
  fusio: {
    dur: 3.0, cue: 'merger',
    cam: { p: at(W.G, 0, 36, 46), l: at(W.G, 0, -7, 0), fov: 46 },
    params: { chirp: 1 },
  },
  dades: { dur: 3.0, cam: { p: at(W.G, -24, 20, 52), l: at(W.G, 16, -6, 0), fov: 44 }, params: { chirp: 0 } },
  nobel: { dur: 3.4, cam: { p: at(W.G, 0, 82, 26), l: at(W.G, 0, -12, -4), fov: 44 } },
  gw250114: { dur: 3.6, cam: { p: at(W.G, 32, 24, 52), l: at(W.G, 0, -6, 0), fov: 44 } },

  c3: {
    dur: 6.2, card: true, audio: 'blackhole',
    cam: { via: at(W.B, 0, 60, 420), p: at(W.B, 0, 12, 150), l: W.B.toArray(), fov: 40 },
    params: { grid: 0, disk: 1, lens: 1, pal: 3, skyI: 0.45, chroma: 0.4 },
  },
  disc: { dur: 3.6, cam: { p: at(W.B, 4, 5.2, 44), l: at(W.B, -7, 0.4, 0), fov: 40 } },
  eht: { dur: 3.2, cam: { p: at(W.B, -20, 7, 36), l: at(W.B, 0, 0.4, 0), fov: 40 } },
  caiguda: {
    dur: 5.4, audio: 'falling', ease: 'power2.in',
    cam: { p: at(W.B, 0, 0.7, 7.0), l: W.B.toArray(), fov: 64 },
    params: { fall: 1, chroma: 1.2, skyI: 0.2 },
  },
  silenci: {
    dur: 2.6, audio: 'silence', ease: 'power3.in',
    cam: { p: at(W.B, 0, 0.1, 3.4), l: W.B.toArray(), fov: 80 },
    params: { fade: 1, chroma: 0.3 },
    after: { disk: 0, lens: 0, fall: 0 },
  },
  m87: {
    dur: 4.2, audio: 'ring', jump: true,
    cam: { p: at(W.R, 0, 0, 34), l: W.R.toArray(), fov: 36 },
    params: { ring: 1, skyI: 0.05, stars: 0.3 },
    fadeIn: true,
  },
  sgra: { dur: 3.4, cam: { p: at(W.R, 0, 0, 36), l: W.R.toArray(), fov: 36 }, params: { sgra: 1 } },

  c4: {
    dur: 6.2, card: true, audio: 'deep',
    cam: { via: at(W.D, 0, 10, 760), p: at(W.D, 0, 0, 260), l: W.D.toArray(), fov: 42 },
    params: { ring: 0, sgra: 0, deep: 1, pal: 4, skyI: 0.25, stars: 0.8 },
  },
  frb: { dur: 3.0, cam: { p: at(W.D, 0, 0, 150), l: W.D.toArray(), fov: 46 }, params: { frb: 1 } },
  magnetar: { dur: 2.8, cam: { p: at(W.D, 8, 3, 112), l: W.D.toArray(), fov: 46 } },
  lrd: {
    dur: 4.2, audio: 'deeper',
    cam: { p: at(W.D, 0, 0, 30), l: at(W.D, 0, 0, -200), fov: 46 },
    params: { frb: 0, lrd: 1, skyI: 0.15 },
  },
  orc: { dur: 3.8, cam: { p: at(W.D, -6, 4, -30), l: at(W.D, 0, 2, -220), fov: 46 }, params: { orc: 1 } },
  allunyament: {
    dur: 6.4, audio: 'collapse', cue: 'collapse',
    cam: { p: at(W.D, 0, 0, 900), l: W.D.toArray(), fov: 30 },
    params: { collapse: 1, skyI: 0, stars: 1, chroma: 0.2 },
  },
  outro: { dur: 4.0, audio: 'outro', cue: 'swell', cam: { p: at(W.D, 0, 0, 980), l: W.D.toArray(), fov: 30 }, params: { pointFade: 1, stars: 0, deep: 0, lrd: 0 } },
  roll: { dur: 28, audio: 'end', ease: 'none', cam: { p: at(W.D, 0, 0, 1000), l: W.D.toArray(), fov: 30 } },
};

// Quins beats necessita veure cada escena (índexs [des de, fins a])
export const SCENE_RANGES = {
  ch1: ['titol', 'c2'],
  ch2: ['tita', 'c3'],
  ch3: ['nobel', 'c4'],
  ch4: ['sgra', 'roll'],
};
