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
  tide: 0, // marea d'Europa: estirament exagerat cap a Júpiter (metàfora)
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
  grain: 1, // gra de pel·lícula (0 al forat negre: la sombra ha de ser negra de debò)
  bgStar: 0, // estrella de fons darrere del forat (arribada: lent gravitacional)
  trauma: 0, // temblor de càmera (∝ trauma²); només a la fusió, la caiguda i el clímax final
  cmb: 0, // esfera de l'univers observable amb el mapa real de Planck
  pulse: 0, // camp d'estrelles que batega suaument (PREGUNTES?)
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
  // Per què no es glaça: Europa davant, Júpiter darrere; l'esfera s'estira cap a Júpiter (exagerat)
  marees: {
    dur: 4.0, ease: 'power2.inOut',
    cam: { p: [36, 1.6, 21], l: [-2, -0.75, 3], fov: 46 },
    params: { europaCut: 0, europaSpin: 0, bloom: 1.1, tide: 1 },
  },
  'europa-co2': {
    dur: 3.4,
    cam: { p: [9, -1.5, 14], l: [-2.8, 0, 0], fov: 38 },
    params: { europaCut: 0, europaSpin: 1, bloom: 1.1, tide: 0 },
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
  // Arribada: primer només una estrella de fons deformada (no hi ha disc: «no es veu»)
  c3: {
    dur: 8.0, card: true, audio: 'blackhole', seg: 'arrive',
    cam: { via: at(W.B, 0, 30, 640), p: at(W.B, 0, 3.5, 160), l: W.B.toArray(), fov: 34 },
    params: { grid: 0, disk: 0, bgStar: 1, lens: 1, pal: 3, skyI: 0.22, stars: 0.75, chroma: 0.12, grain: 0, bloom: 0.3 },
  },
  // Què és: encara sense disc, ens acostem una mica a l'estrella deformada
  'que-es': {
    dur: 4.0, ease: 'power1.inOut',
    cam: { p: at(W.B, 0, 3.0, 120), l: W.B.toArray(), fov: 34 },
    params: {},
  },
  // El disc s'encén mentre ens hi acostem, gairebé de cantell (el «plec» d'Interstellar)
  disc: {
    dur: 6.0, ease: 'power2.inOut',
    cam: { p: at(W.B, 3, 2.4, 40), l: at(W.B, -7, 0.2, 0), fov: 40 },
    params: { jet: 1 },
    track: [{ at: 0.05, d: 0.7, p: { disk: 1 }, ease: 'power2.inOut' }],
  },
  // Òrbita: de cantell a vist des de dalt (com veiem M87*)
  eht: { dur: 6.5, ease: 'power2.inOut', cam: { p: at(W.B, 8, 30, 22), l: at(W.B, -6, 0, 2), fov: 40 }, params: { jet: 0 } },
  // Caiguda (inspirada en la visualització de NASA Goddard, 2024): aberració, blueshift, l'horitzó
  caiguda: {
    dur: 9.0, audio: 'falling', seg: 'fall', ease: 'none', camEase: 'power2.in',
    cam: {
      pts: [at(W.B, 15, 9, 18), at(W.B, 7.5, 2.4, 8.5), at(W.B, 2.6, 0.65, 2.8)],
      lpts: [at(W.B, -2, 0, 0), W.B.toArray(), at(W.B, -0.5, -0.05, -1.5)],
      p: at(W.B, 0.1, 0.2, 0.3), l: at(W.B, -0.9, -0.35, -12), fov: 40, fovs: [40, 46, 58, 74],
    },
    params: { fall: 1, jet: 0, chroma: 0.2 },
    track: [{ at: 0.25, d: 0.65, p: { trauma: 0.9 }, ease: 'power2.in' }],
  },
  silenci: {
    dur: 2.6, audio: 'silence', ease: 'none',
    cam: { p: at(W.B, 0.08, 0.15, 0.2), l: at(W.B, -0.9, -0.35, -12), fov: 74 },
    params: { fade: 1, chroma: 0.12, trauma: 0 },
    after: { fall: 0 },
  },
  m87: {
    dur: 4.2, audio: 'ring', jump: true,
    cam: { p: at(W.B, 0, 52, 15.9), l: W.B.toArray(), fov: 30 },
    params: { face: 1, skyI: 0.08, stars: 0.4, chroma: 0.1, bgStar: 0 },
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
    params: { ring: 0, sgra: 0, deep: 1, pal: 4, skyI: 0.25, stars: 0.8, grain: 1, bloom: 1.1 },
  },
  frb: { dur: 3.0, cam: { p: at(W.D, 0, 0, 150), l: W.D.toArray(), fov: 46 }, params: { frb: 1 } },
  magnetar: { dur: 2.8, cam: { p: at(W.D, 8, 3, 112), l: W.D.toArray(), fov: 46 }, params: {} },
  peryton: { dur: 2.4, cam: { p: at(W.D, 14, 6, 100), l: W.D.toArray(), fov: 46 }, params: { dim: DIM } },
  // Per a què serveix el Webb: entrem al camp profund (encara sense els punts vermells)
  webb: {
    dur: 3.6, ease: 'power2.inOut',
    cam: { p: at(W.D, 0, 0, 70), l: W.D.toArray(), fov: 46 },
    params: { frb: 0, dim: 0.25 },
  },
  lrd: {
    dur: 4.2, audio: 'deeper',
    cam: { p: at(W.D, 0, 0, 30), l: at(W.D, 0, 0, -200), fov: 46 },
    params: { frb: 0, lrd: 1, skyI: 0.15, dim: 0 },
  },
  'lrd-mites': { dur: 2.2, cam: { p: at(W.D, 2, 1, 22), l: at(W.D, 0, 0, -200), fov: 46 }, params: { dim: DIM } },
  orc: { dur: 3.8, cam: { p: at(W.D, -6, 4, -30), l: at(W.D, 0, 2, -220), fov: 46 }, params: { orc: 1, dim: 0 } },
  // ── Final: fins a la vora i tornada ──
  // 1. Ens allunyem fins que l'univers observable és una esfera amb el mapa real de Planck
  vora: {
    dur: 9.0, audio: 'collapse', cue: 'collapse', ease: 'none', camEase: 'power2.inOut',
    cam: {
      pts: [at(W.D, 0, 60, -500), [0, 900, -7600]],
      lpts: [W.D.toArray(), [1600, 0, -2000]],
      p: [0, 1900, -11800], l: [2700, 0, -1600], fov: 46, fovs: [46, 50, 46],
    },
    params: { orc: 0, lrd: 0, frb: 0, grain: 0, chroma: 0.1, bloom: 0.9 },
    track: [
      { at: 0.15, d: 0.4, p: { cmb: 1 }, ease: 'power2.inOut' },
      { at: 0.4, d: 0.4, p: { stars: 0, skyI: 0, deep: 0 }, ease: 'power1.inOut' },
    ],
  },
  // 2. Tornada ràpida: muntatge de plans curts amb talls secs, cada cop més curts (accelera)
  tornada: {
    dur: 9.5, audio: 'deep', seg: 'return', ease: 'none', allScenes: true,
    cam: {
      shots: [
        // Capbussada cap a l'esfera: es dissol quan hi entrem
        { at: 0.0, p0: [0, 1900, -11800], p1: [0, 260, -5000], l0: [2700, 0, -1600], l1: [0, 0, -3000], f0: 46, f1: 62, ease: 'power2.in' },
        // Camp profund del Webb (i el FRB)
        { at: 0.15, p0: at(W.D, 0, 5, 330), p1: at(W.D, 0, 1, 80), l0: W.D.toArray(), f0: 46, f1: 42 },
        // El forat negre, gairebé de cantell
        { at: 0.32, p0: at(W.B, -16, 3.2, 46), p1: at(W.B, -3, 1.7, 21), l0: W.B.toArray(), l1: at(W.B, -1, 0, 0), f0: 40, f1: 46 },
        // La malla de l'espai-temps (LIGO)
        { at: 0.5, p0: at(W.G, 0, 74, 118), p1: at(W.G, 0, 34, 50), l0: at(W.G, 0, -5, 0), f0: 44, f1: 48 },
        // Encèlad i els guèisers
        { at: 0.64, p0: at(W.EN, 22, 6, 36), p1: at(W.EN, 6, 2.4, 10), l0: at(W.EN, -1.6, -0.4, 0), f0: 40, f1: 44 },
        // Júpiter
        { at: 0.77, p0: at(W.JUP, 300, 46, 340), p1: at(W.JUP, 140, 14, 124), l0: W.JUP.toArray(), f0: 46, f1: 50, ease: 'power2.out' },
      ],
      p: at(W.JUP, 140, 14, 124), l: W.JUP.toArray(), fov: 50,
    },
    params: { pal: 0 },
    track: [
      { at: 0.15, d: 0.01, p: { cmb: 0, stars: 1, skyI: 0.5, deep: 1, lrd: 0, frb: 0 }, ease: 'none' },
      { at: 0.26, d: 0.02, p: { frb: 1 }, ease: 'none' },
      { at: 0.32, d: 0.01, p: { deep: 0, lrd: 0, frb: 0, disk: 1, lens: 1, jet: 0.6, skyI: 0.3 }, ease: 'none' },
      { at: 0.5, d: 0.01, p: { disk: 0, jet: 0, grid: 1, skyI: 0.6 }, ease: 'none' },
      { at: 0.64, d: 0.01, p: { grid: 0, geyser: 1 }, ease: 'none' },
      { at: 0.77, d: 0.01, p: { geyser: 0 }, ease: 'none' },
      { at: 0.2, d: 0.6, p: { trauma: 0.55 }, ease: 'power1.in' },
      { at: 0.95, d: 0.05, p: { fade: 1, trauma: 0 }, ease: 'power2.in' },
    ],
    calls: [[0.01, 'dive'], [0.27, 'frb'], [0.32, 'bh'], [0.5, 'gw'], [0.64, 'geyser'], [0.77, 'jupiter'], [0.97, 'brake']],
  },
  // 3. Frenada: silenci i la foto real de la Voyager. «Som aquí.»
  terra: {
    dur: 2.0, audio: 'silence', ease: 'none',
    cam: { p: at(W.JUP, 140, 14, 124), l: W.JUP.toArray(), fov: 50 },
    params: { fade: 1, stars: 0, skyI: 0, pal: 4 },
  },
  outro: {
    dur: 3.0, audio: 'end', cue: 'resolve', ease: 'power2.out',
    cam: { p: [0, 0, 200], l: [0, 0, -400], fov: 50, path: 'line' },
    params: { fade: 0, stars: 1, skyI: 0, pulse: 1, deep: 0, lrd: 0, geyser: 0, grid: 0, disk: 0, lens: 0, jet: 0 },
    path: 'line', jump: true,
  },
  roll: { dur: 1.6, audio: 'end', ease: 'none', cam: { p: [0, 0, 200], l: [0, 0, -400], fov: 50 }, params: { pulse: 0.5 } },
};

// Quins beats necessita veure cada escena (índexs [des de, fins a])
export const SCENE_RANGES = {
  ch1: ['titol', 'c2'],
  ch2: ['tita', 'c3'],
  ch3: ['ones-avui', 'c4'],
  ch4: ['eht-avui', 'vora'],
  edge: ['orc', 'tornada'],
};
