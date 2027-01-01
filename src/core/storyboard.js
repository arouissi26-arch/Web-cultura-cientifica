import { W, at } from './world.js';
import { HU_CAM, HU_FOV } from './huygens-cam.js';

// ─────────────────────────────────────────────────────────────
//  Storyboard: càmera, paràmetres d'escena i so de cada beat.
//  dur = durada (s) de la transició que porta fins al beat.
//  cam.via = punt de pas (per a viatges llargs).
//  cam.s = [x, y] desplaçament òptic (−1…1): on surt a la pantalla el que mira la càmera.
//          s = [0.42, 0] el posa al 71 % de l'amplada: el text té sempre l'esquerra lliure.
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
  euFoto: 0, // Europa amb la llum de la foto de la Galileo (per al barrid)
  euTara: 0, // Europa girada amb Tara Regio al centre
  tide: 0, // marea d'Europa: estirament exagerat cap a Júpiter (metàfora)
  io: 0, // Io i els seus volcans
  co2: 0, // la llum d'Europa entra al Webb i s'obre en colors
  enDos: 0, // Encèlad oberta, al costat d'una de sense oceà
  enSud: 0, // Encèlad vist des del pol sud, a contrallum
  ti: 1, // Tità, visible
  tiIR: 0, // Tità: engega l'escombrat de llum visible a infraroig
  hu: 0, // descens de la Huygens (0 → 1)
  huOn: 0, // 1: som dins de la boira de Tità
  geyser: 0,
  haze: 0,
  hazeHue: 0,
  grid: 0,
  jup: 1, // Júpiter i Saturn: només quan tenen un paper a l'escena (mai darrere d'un text)
  sat: 1,
  satEn: 0, // 1: Saturn darrere d'Encèlad
  earth: 0, // la Terra i el pas d'Europa Clipper
  ns: 0, // les dues estrelles de neutrons de Hulse i Taylor
  disk: 0,
  lens: 0,
  fall: 0,
  fade: 0,
  ring: 0,
  sgra: 0,
  mw: 1, // Via Làctia darrere del forat negre
  ona: 0, // ones més altes i juntes (portada del capítol 2)
  solf: 0, // el Sol, canviat per un forat negre
  frb: 0,
  deep: 0,
  lrd: 0,
  lrdb: 0, // tall d'un punt vermell
  mag: 0, // magnetar
  per: 0, // microones de Parkes
  web: 0, // el Webb que es desplega
  voy: 0, // la Voyager 1
  orc: 0,
  collapse: 0,
  pointFade: 0,
  dof: 0,
  focus: 18,
  chroma: 0,
  bloom: 0.1,
  chirp: 0,
  dim: 0, // enfosqueix l'escena darrere textos llargs (llegenda, mites)
  ifo: 0, // LIGO en 3D: visible
  kn: 0, // kilonova
  mites: 0, // el cilindre de Weber i la pols
  cat: 0, // catàleg de fusions
  estel: 0, // l'estrella que s'enfonsa
  eht: 0, // la Terra amb els observatoris de l'EHT
  li: 0, // LIGO: viatge amb la llum (0 → 1)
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
  titol: { dur: 0, cam: { p: [40, 6, 190], l: [-70, 14, -160], fov: 40, s: [0, 0.3] } },
  credits: { dur: 3.2, cam: { p: [60, 2, 150], l: [-70, 8, -170], fov: 40, s: [0.22, 0.34] }, ease: 'power1.inOut', params: { dim: 0.15 } },
  llegenda: { dur: 2.4, cam: { p: [56, 2, 140], l: [-70, 8, -170], fov: 40, s: [0.22, 0.34] }, params: { dim: 0.97 } },

  // ── Capítol 1 ──
  c1: {
    dur: 5.6, card: true, calls: [[0.5, 'portada-1']],
    cam: { via: [18, 4, 80], p: [9.2, -2.4, 30], l: [0, 0, 0], fov: 40, s: [0.5, 0.44] },
    params: { dim: 0, bloom: 0.06, chroma: 0, sat: 0, ti: 0 },
  },
  // De lluny i amb teleobjectiu, com la Galileo: així el disc es veu igual que a la foto
  europa: { dur: 3.0, cam: { p: [-39.6, 4.5, 63.5], l: [0, 0, 0], fov: 10.6, s: [0.45, 0] }, params: { euFoto: 1, jup: 0, sat: 0, ti: 0, skyI: 0.4 } },
  'europa-tall': {
    dur: 3.8,
    cam: { p: [19.6, 4.4, 16.2], l: [0, 0, 0], fov: 40, s: [0.2, 0] },
    params: { europaCut: 1, euFoto: 0, skyI: 1, satEn: 1 },
  },
  // Per què no es glaça: Europa davant, Júpiter darrere; l'esfera s'estira cap a Júpiter (exagerat)
  marees: {
    dur: 4.0, ease: 'power2.inOut',
    cam: { p: [36, 1.6, 21], l: [-2, -0.75, 3], fov: 37, s: [-0.1, 0.2] },
    params: { jup: 1, io: 1, euTara: 1 },
    track: [{ at: 0, d: 0.55, p: { europaCut: 0 } }, { at: 0.55, d: 0.45, p: { tide: 1 } }], // primer es tanca el tall; després comença a estirar-se
  },
  'europa-co2': {
    dur: 3.4,
    cam: { p: [-7.4, 2.45, 36.6], l: [0, 0, 0], fov: 38, s: [0.6, 0.4] },
    params: { tide: 0, jup: 0, io: 0, co2: 1 },
  },
  encelad: {
    dur: 5.2, ease: 'expo.inOut',
    cam: { via: at(W.EN, 40, 14, 120), p: at(W.EN, -2.2, 1.15, 16.6), l: W.EN.toArray(), fov: 38, s: [0.3, 0.3] },
    params: { sat: 1, enDos: 1 },
    track: [{ at: 0.2, d: 0.2, p: { co2: 0 } }], // el Webb es queda a Europa
  },
  gueisers: {
    dur: 3.4,
    cam: { p: at(W.EN, 1.2, -1.0, 10.6), l: at(W.EN, 0, -1.3, 0), fov: 38, s: [0.42, 0] },
    params: { geyser: 1, enSud: 1, sat: 0, enDos: 0 },
  },
  'mite-vida': {
    dur: 2.6,
    cam: { p: at(W.EN, 4, -1.6, 15), l: at(W.EN, 0, -2.0, 0), fov: 40, s: [-0.42, 0] },
    params: { dim: 0.12 },
  },
  // Descens a Tità: de lluny, a través de la boira, fins a tocar l'atmosfera (com la Huygens el 2005)
  tita: {
    dur: 6.0, ease: 'power2.inOut',
    cam: { via: at(W.TI, 18, 7, 36), p: at(W.TI, 1.5, 3.0, 21), l: W.TI.toArray(), fov: 40, s: [0.62, -0.12] },
    params: { geyser: 0, pal: 1, skyI: 0.9, dim: 0, ti: 1, tiIR: 1 },
  },
  // La Huygens: es deixa anar, baixa amb el paracaigudes i toca terra. Acaba amb l'enquadrament de la foto real
  huygens: {
    dur: 11.6, seg: 'descent', ease: 'none',
    cam: {
      shots: [
        { at: 0, p0: at(W.TI, 1.5, 3.0, 21), p1: at(W.TI, 1.3, 2.7, 17.5), l0: W.TI.toArray(), f0: 40, f1: 36, s: [0.62, -0.12], ease: 'power1.in' },
        { at: 0.3, p0: at(W.HU, 3.2, 298.4, 14.2), p1: at(W.HU, 5.2, 299.2, 12.2), l0: at(W.HU, 0, 304.6, 0), l1: at(W.HU, 0, 304.2, 0), f0: 58, s: [0.4, 0], ease: 'none' },
        { at: 0.62, p0: at(W.HU, -4, 190, 46), p1: HU_CAM.p, l0: at(W.HU, 0, 0, -30), l1: HU_CAM.l, f0: 58, f1: HU_FOV, s: [0.42, 0], ease: 'expo.out' },
      ],
      ...HU_CAM, fov: HU_FOV, s: [0.42, 0],
    },
    params: { hu: 1 },
    track: [{ at: 0.3, d: 0.004, p: { huOn: 1, ti: 0 }, ease: 'none' }],
    calls: [[0.3, 'paracaigudes'], [0.985, 'contacte']],
  },
  clipper: {
    // Un altre lloc i un altre dia: tall net, sense travessar Saturn. Al cel, només la Terra
    dur: 4.2, jump: true, fadeIn: true,
    cam: { p: at(W.EA, 12.8, 6, 74), l: W.EA.toArray(), fov: 40, s: [0.44, -0.2] },
    params: { earth: 1, haze: 0, skyI: 1, ti: 0, tiIR: 0, hu: 0, huOn: 0 },
  },

  // ── Capítol 2 ──
  c2: {
    dur: 6.2, card: true, calls: [[0.5, 'portada-2']],
    cam: { via: at(W.G, 0, 90, 320), p: at(W.G, 8, 23, 74), l: at(W.G, 0, 0, 0), fov: 40, s: [0.12, 0.36] },
    params: { pal: 2, grid: 1, ona: 1, skyI: 1, stars: 1, bloom: 0.5, chroma: 0.1 },
    track: [{ at: 0.56, d: 0.01, p: { earth: 0 }, ease: 'none' }], // la Clipper i la Terra desapareixen quan la portada és negra
    hazeOut: true,
  },
  espaitemps: { dur: 3.2, cam: { p: at(W.G, -14, 17, 40), l: at(W.G, 0, -4, 0), fov: 44, s: [-0.36, 0.1] }, params: { ona: 0 } },
  hulse: {
    dur: 3.0, so: ['pulsar', { dur: 3, fade: 0.4 }], cam: { p: at(W.G, 26, 14, 52), l: W.G.toArray(), fov: 42, s: [0.4, 0] },
    params: { ns: 1, skyI: 0.8 },
    track: [{ at: 0, d: 0.45, p: { grid: 0 }, ease: 'power1.out' }],
  },
  // La càmera viatja amb la llum: làser, divisor, 4 km de tub, mirall, tornada i la L sencera
  ligo: {
    dur: 15, seg: 'ligo', ease: 'none', talla: 0.5, // el tall, tapat pel feix del púlsar (main.js)
    cam: {
      shots: [
        { at: 0, p0: at(W.LI, -6.2, 1.5, 4.6), p1: at(W.LI, -1.6, 0.75, 2.5), l0: at(W.LI, -3.9, 0, 0), l1: at(W.LI, 0.1, 0, 0), f0: 40, s: [0.3, 0], ease: 'power1.inOut' },
        { at: 0.24, p0: at(W.LI, 2, 0.12, 90.16), p1: at(W.LI, 316.6, 0.1, 90.2), l0: at(W.LI, 40, 0, 90), l1: at(W.LI, 322, 0, 90), f0: 62, f1: 46, s: [0.24, 0], ease: 'power2.inOut' },
        { at: 0.565, p0: at(W.LI, 316, 0.12, 90.16), p1: at(W.LI, 6, 0.12, 90.16), l0: at(W.LI, 290, 0, 90), l1: at(W.LI, -30, 0, 90), f0: 62, s: [0.24, 0], ease: 'power3.in' },
        { at: 0.72, p0: at(W.LI, 1.6, 0.9, 3.4), p1: at(W.LI, 14.5, 11.5, 19), l0: at(W.LI, 0, 0, 0), l1: at(W.LI, 2.4, 0, -0.6), f0: 40, f1: 40, s: [0.4, -0.2], ease: 'power2.inOut' },
      ],
      p: at(W.LI, 14.5, 11.5, 19), l: at(W.LI, 2.4, 0, -0.6), fov: 40, s: [0.4, -0.2],
    },
    params: { li: 1 },
    track: [{ at: 0.0325, d: 0.001, p: { ifo: 1, ns: 0, dim: 0, grid: 0, bloom: 0.5, skyI: 0, stars: 0, chroma: 0.05 }, ease: 'none' }],
  },
  fusio: {
    dur: 3.4,
    cam: { p: at(W.G, 0, 23, 52), l: at(W.G, 0, -5, 0), fov: 44, s: [0.42, 0.34] },
    params: { ifo: 0, li: 0, grid: 1, chirp: 1, bloom: 0.5, skyI: 1.1, stars: 1, chroma: 0.1 },
  },
  dades: { dur: 2.6, cam: { p: at(W.G, -4, 15, 40), l: at(W.G, 120, 0, -20), fov: 44, s: [0, 0] }, params: { dim: 0.35 } },
  gw170817: {
    dur: 4.0, jump: true, fadeIn: true,
    cam: { p: at(W.KN, 2.6, 4.4, 20), l: W.KN.toArray(), fov: 42, s: [0.42, 0] },
    params: { chirp: 0, dim: 0, grid: 0, kn: 1, skyI: 0.6, bloom: 0.8 },
  },
  // Dos anuncis que no ho eren: el cilindre de Weber, davant, i la pols de la galàxia, al fons
  'mites-ones': {
    dur: 3.4, jump: true, fadeIn: true,
    cam: { p: at(W.MT, 2.5, 0.55, 5.6), l: at(W.MT, 0, 0.12, 0), fov: 36, s: [0.44, 0.02] },
    params: { kn: 0, mites: 1, skyI: 0, stars: 0.5, bloom: 0.3, chroma: 0.05 },
  },
  // Comença amb GW150914, sola, i s'allunya fins que hi caben totes
  'ones-avui': {
    dur: 8, jump: true, fadeIn: true, ease: 'power2.inOut',
    cam: {
      shots: [{ at: 0, p0: at(W.CT, 0.4, 0.8, 5), p1: at(W.CT, 0, 6, 64), l0: W.CT.toArray(), l1: W.CT.toArray(), f0: 40, f1: 42, s: [0.45, 0], ease: 'power2.inOut' }],
      p: at(W.CT, 0, 6, 64), l: W.CT.toArray(), fov: 42, s: [0.45, 0],
    },
    params: { mites: 0, cat: 1, skyI: 0.15, stars: 0.25, bloom: 0.5 },
  },

  // ── Capítol 3 ──
  // Arribada: primer només una estrella de fons deformada (no hi ha disc: «no es veu»)
  c3: {
    tag: 0.13, dur: 8.0, card: true, calls: [[0.02, 'perseus'], [0.5, 'portada-3']],
    cam: { via: at(W.B, 0, 30, 640), p: at(W.B, 0, 3.5, 160), l: W.B.toArray(), fov: 34, s: [0.42, 0.44] },
    params: { cat: 0, grid: 0, disk: 0, bgStar: 1, lens: 1, pal: 3, skyI: 0.22, stars: 0.9, mw: 0.5, chroma: 0, grain: 0, bloom: 0 },
  },
  // Què és: encara sense disc, ens acostem una mica a l'estrella deformada
  'que-es': {
    tag: 0.12, dur: 4.0, ease: 'power1.inOut',
    cam: { p: at(W.B, 0, 3.0, 120), l: W.B.toArray(), fov: 34, s: [0, 0.26] },
    params: { bgStar: 0, estel: 1, mw: 0.25, stars: 0.6 },
  },
  // El disc s'encén i hi arribem a poc a poc: un sol arc, de dalt fins gairebé a ras del disc
  disc: {
    tag: 0.27, dur: 9.0, ease: 'none', camEase: 'sine.inOut',
    cam: {
      pts: [at(W.B, -30, 20, 52)], lpts: [W.B.toArray()],
      p: at(W.B, -11.5, 4.3, 20.5), l: W.B.toArray(), fov: 38, fovs: [34, 36, 38], s: [0.34, -0.08],
    },
    params: { mw: 1, stars: 1 },
    track: [{ at: 0.1, d: 0.5, p: { disk: 1 }, ease: 'power1.inOut' }, { at: 0, d: 0.12, p: { bgStar: 1 }, ease: 'none' }, { at: 0.12, d: 0.2, p: { estel: 0 }, ease: 'none' }, { at: 0.4, d: 0.4, p: { bgStar: 0 }, ease: 'none' }],
  },
  // Caiguda lliure: per sobre del disc, pel forat del mig i a través de l'horitzó. A dins, mirem de costat:
  // a l'esquerra, el negre; a la dreta, el cel que encara es veu (com a la visualització SVS 14576 de la NASA)
  caiguda: {
    dur: 10.0, seg: 'fall', ease: 'none', camEase: 'power1.in',
    cam: {
      pts: [at(W.B, -9, 4.1, 11), at(W.B, -4.6, 2.5, 4.2), at(W.B, -2.5, 1.7, 1.5), at(W.B, -0.95, 0.8, 0.25)],
      lpts: [W.B.toArray(), W.B.toArray(), at(W.B, 0, 0, -1.5), at(W.B, 0, 0.5, -6)],
      p: at(W.B, -0.42, 0.4, 0.02), l: at(W.B, 0.5, 1.5, -12), fov: 62, fovs: [40, 46, 56, 64, 66, 62], s: [0, 0],
    },
    params: { fall: 1 },
    track: [{ at: 0.25, d: 0.6, p: { trauma: 0.9 }, ease: 'power2.in' }],
  },
  silenci: {
    dur: 4.0, ease: 'none',
    cam: { p: at(W.B, -0.12, 0.13, 0.01), l: at(W.B, 0.5, 2, -12), fov: 62 },
    params: { trauma: 0 },
    track: [{ at: 0.45, d: 0.5, p: { fade: 1 }, ease: 'power1.in' }],
    after: { fall: 0 },
  },
  // Del negre de l'horitzó surt la Terra de nit: com es fotografia una cosa tan petita?
  eht: {
    dur: 4.4, jump: true, fadeIn: true, ease: 'power2.inOut',
    cam: { p: at(W.EH, 0, 0, 74), l: W.EH.toArray(), fov: 32, s: [0.16, -0.04] },
    params: { eht: 1, disk: 0, lens: 0, bgStar: 0, mw: 1, skyI: 0.2, stars: 0.7, chroma: 0.05, bloom: 0.5 },
  },
  m87: {
    dur: 4.2, jump: true,
    cam: { p: at(W.B, 0, 31, 9.5), l: W.B.toArray(), fov: 36, s: [0, 0.24] },
    params: { eht: 0, face: 1, disk: 1, lens: 1, mw: 0.35, stars: 0.5, chroma: 0, bgStar: 0, bloom: 0 },
    fadeIn: true,
  },
  // De la imatge de M87* surten les dues: 2017 i 2018, l'una al costat de l'altra
  'eht-avui': {
    dur: 3.6, jump: true, fadeIn: true,
    cam: { p: at(W.R, 0, 0, 38), l: W.R.toArray(), fov: 36, s: [0, 0.03] },
    params: { ring: 1, sgra: 0, disk: 0, lens: 0, face: 0, skyI: 0.05, stars: 0.3 },
  },
  // L'anell de 2018 es fon i, al mateix lloc, surt el del centre de la nostra galàxia
  sgra: { dur: 3.6, ease: 'power2.inOut', cam: { p: at(W.R, 0, 0, 39), l: W.R.toArray(), fov: 36, s: [0, 0.03] }, params: { sgra: 1 } },
  'mites-fn': {
    dur: 3.6, jump: true, fadeIn: true,
    cam: { p: at(W.SF, 4, 13, 31), l: at(W.SF, 0, 0, 0), fov: 42, s: [0.5, -0.02] },
    params: { ring: 0, sgra: 0, solf: 1, stars: 1, skyI: 1.2, bloom: 0.25 },
  },

  // ── Capítol 4 ──
  c4: {
    dur: 6.2, card: true, calls: [[0.5, 'portada-4']],
    cam: { via: at(W.D, 0, 10, 760), p: at(W.D, 0, 0, 260), l: W.D.toArray(), fov: 42 },
    params: { solf: 0, deep: 0.6, pal: 4, skyI: 0.25, stars: 0.8, grain: 1, bloom: 1.1 },
  },
  // El pols travessa el gas i en surt separat, al mateix temps que el gràfic i el so
  frb: {
    dur: 3.2, jump: true, fadeIn: true,
    cam: { p: at(W.FR, 0, 0, 20), l: W.FR.toArray(), fov: 40 },
    params: { deep: 0, frb: 0.6, skyI: 0.1, stars: 0.5, bloom: 0.5, chroma: 0.05 },
    track: [{ at: 0.95, d: 0.05, p: { frb: 1 }, ease: 'none' }],
  },
  magnetar: {
    dur: 3.0, jump: true, fadeIn: true,
    cam: { p: at(W.MG, 0, 1.5, 15), l: W.MG.toArray(), fov: 40, s: [0.56, 0] },
    params: { frb: 0, mag: 1, bloom: 0.6 },
  },
  // Primer, només el senyal. Després s'encén el llum… i és el microones de la cuina
  peryton: {
    dur: 3.3, jump: true, fadeIn: true,
    cam: { p: at(W.MW, 0.4, 2.2, 15), l: at(W.MW, 0, 0.9, 0), fov: 41, s: [0.51, 0] },
    params: { mag: 0, per: 1, skyI: 0, stars: 0.35, bloom: 0.35 },
  },
  // La porta del microones es tanca i tot queda negre: s'hi desplega el Webb
  webb: {
    dur: 3.2, jump: true, fadeIn: true,
    cam: { p: at(W.WB, 0, 0, 20), l: W.WB.toArray(), fov: 40 },
    params: { per: 0, web: 1, dim: 0, skyI: 0.1, stars: 0.6, bloom: 0.35 },
  },
  lrd: {
    dur: 4.2, jump: true, fadeIn: true,
    cam: { p: at(W.D, 0, 0, 30), l: at(W.D, 0, 0, -200), fov: 46, s: [0.36, 0.06] },
    params: { web: 0, deep: 1, lrd: 1, skyI: 0.15, stars: 0.8, dim: 0, bloom: 0.5 },
    track: [{ at: 0.9, d: 0.1, p: { lrdb: 1 }, ease: 'none' }],
  },
  'lrd-mites': { dur: 2.2, cam: { p: at(W.D, 0, 0, 29), l: at(W.D, 0, 0, -200), fov: 46, s: [0.36, 0.06] }, params: { dim: DIM } },
  orc: {
    dur: 3.6, jump: true, fadeIn: true,
    cam: { p: at(W.OR, 0, 2, 34), l: W.OR.toArray(), fov: 46, s: [0, 0.24] },
    params: { orc: 1, dim: 0, lrd: 0, lrdb: 0, deep: 0.5, bloom: 0.4, chroma: 0.05 },
  },
  // ── Final: fins a la vora i tornada ──
  // 1. Ens allunyem fins que l'univers observable és una esfera amb el mapa real de Planck
  vora: {
    tag: 0.34, dur: 9.0, ease: 'none', camEase: 'power2.inOut', calls: [[0.01, 'vora']],
    cam: {
      pts: [at(W.D, 0, 60, -500), [0, 900, -7600]],
      lpts: [W.D.toArray(), [1600, 0, -2000]],
      p: [0, 1900, -11800], l: [2700, 0, -1600], fov: 46, fovs: [46, 50, 46],
    },
    params: { lrd: 0, grain: 0, chroma: 0.1, bloom: 0.9 },
    track: [
      { at: 0, d: 0.3, p: { orc: 0 }, ease: 'power1.in' },
      { at: 0.15, d: 0.4, p: { cmb: 1 }, ease: 'power2.inOut' },
      { at: 0.4, d: 0.4, p: { stars: 0, skyI: 0, deep: 0 }, ease: 'power1.inOut' },
    ],
  },
  // 2. Tornada ràpida: muntatge de plans curts amb talls secs, cada cop més curts (accelera)
  tornada: {
    dur: 9.5, seg: 'return', ease: 'none', allScenes: true,
    cam: {
      shots: [
        // Capbussada cap a l'esfera: es dissol quan hi entrem
        { at: 0.0, p0: [0, 1900, -11800], p1: [0, 260, -5000], l0: [2700, 0, -1600], l1: [0, 0, -3000], f0: 46, f1: 62, ease: 'power2.in' },
        // Camp profund del Webb
        { at: 0.15, p0: at(W.D, 0, 5, 330), p1: at(W.D, 0, 1, 80), l0: W.D.toArray(), f0: 46, f1: 42 },
        // El forat negre, gairebé de cantell
        { at: 0.32, p0: at(W.B, -16, 3.2, 46), p1: at(W.B, -3, 1.7, 21), l0: W.B.toArray(), l1: at(W.B, -1, 0, 0), f0: 40, f1: 46 },
        // La malla de l'espai-temps (LIGO)
        { at: 0.5, p0: at(W.G, 0, 74, 118), p1: at(W.G, 0, 34, 50), l0: at(W.G, 0, -5, 0), f0: 44, f1: 48 },
        // Encèlad i els guèisers
        { at: 0.64, p0: at(W.EN, 22, 6, 36), p1: at(W.EN, 6, 2.4, 10), l0: at(W.EN, -1.6, -0.4, 0), f0: 40, f1: 44 },
        // Júpiter
        { at: 0.77, p0: at(W.JUP, 300, 46, 340), p1: at(W.JUP, 180, 18, 160), l0: at(W.JUP, -46, 0, 52), f0: 46, f1: 50, ease: 'power2.out' },
      ],
      p: at(W.JUP, 180, 18, 160), l: at(W.JUP, -46, 0, 52), fov: 50,
    },
    params: { pal: 0, jup: 1 },
    track: [
      { at: 0.15, d: 0.01, p: { cmb: 0, stars: 1, skyI: 0.5, deep: 1, lrd: 0 }, ease: 'none' },
      { at: 0.32, d: 0.01, p: { deep: 0, lrd: 0, disk: 1, lens: 1, mw: 1, skyI: 0.3 }, ease: 'none' },
      { at: 0.5, d: 0.01, p: { disk: 0, lens: 0, grid: 1, skyI: 0.6 }, ease: 'none' },
      { at: 0.64, d: 0.01, p: { grid: 0, geyser: 1, bloom: 0.08 }, ease: 'none' },
      { at: 0.77, d: 0.01, p: { geyser: 0 }, ease: 'none' },
      { at: 0.2, d: 0.6, p: { trauma: 0.55 }, ease: 'power1.in' },
      { at: 0.95, d: 0.05, p: { fade: 1, trauma: 0 }, ease: 'power2.in' },
    ],
    calls: [[0.002, 'tornada'], [0.97, 'tall']],
  },
  // 3. Frenada: silenci. La Voyager 1 es gira cap a casa i dispara; després, la foto real. «Som aquí.»
  terra: {
    dur: 3.3, ease: 'none', jump: true, fadeIn: true,
    cam: { p: at(W.VY, 0, 0.3, 7.5), l: W.VY.toArray(), fov: 40, s: [0.18, -0.1] },
    params: { voy: 1, jup: 0, stars: 0.8, skyI: 0.25, pal: 4, chroma: 0.05, bloom: 0.3 },
  },
  outro: {
    dur: 3.0, so: ['final', { dur: 6.5, fade: 2.4 }], ease: 'power2.out',
    cam: { p: [0, 0, 200], l: [0, 0, -400], fov: 50, path: 'line' },
    params: { voy: 0, fade: 0, stars: 1, skyI: 0, pulse: 1, deep: 0, lrd: 0, geyser: 0, grid: 0, disk: 0, lens: 0 },
    path: 'line', jump: true,
  },
  roll: { dur: 1.6, ease: 'none', cam: { p: [0, 0, 200], l: [0, 0, -400], fov: 50 }, params: { pulse: 0.5 } },
};

// Quins beats necessita veure cada escena (índexs [des de, fins a])
export const SCENE_RANGES = {
  ch1: ['titol', 'c2'],
  ch2: ['tita', 'c3'],
  ch3: ['ones-avui', 'c4'],
  ch4: ['mites-fn', 'outro'],
  edge: ['orc', 'tornada'],
};
