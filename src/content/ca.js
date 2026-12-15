// ─────────────────────────────────────────────────────────────
//  ÚLTIMA HORA: tots els textos visibles, en català.
//  Edita aquest fitxer per canviar noms, frases o dades.
//  Les dades s'han revisat amb les fonts que hi ha a `fonts`.
// ─────────────────────────────────────────────────────────────

export const PRESENTERS = ['[Nom 1]', '[Nom 2]', '[Nom 3]', '[Nom 4]'];

export const META = {
  title: 'ÚLTIMA HORA',
  subtitle: 'Descobriments del cosmos',
  course: 'Cultura Científica',
  start: 'Prem per començar',
  startHint: 'Clic o qualsevol tecla. Activa el so.',
  signal: 'Senyal entrant',
  locked: 'Senyal captat',
  syncing: 'Sincronitzant',
  soundOn: 'So activat',
  soundOff: 'So silenciat',
  fullscreen: 'Pantalla completa',
  keys: '→ següent   ← anterior   1–4 capítols   F pantalla completa',
  notToScale: 'Il·lustració. No a escala.',
};

export const CHAPTERS = [
  { n: '01', title: 'Llunes amb oceans', presenter: PRESENTERS[0] },
  { n: '02', title: 'Ones gravitacionals', presenter: PRESENTERS[1] },
  { n: '03', title: 'Les primeres fotos de forats negres', presenter: PRESENTERS[2] },
  { n: '04', title: 'Misteris actuals', presenter: PRESENTERS[3] },
];

// Tipus de disseny de cada beat (layout):
//  title, credits, card, line, facts, callouts, compare, void, outro, roll
// pos: on es col·loca una "line": 'bl' (baix esquerra), 'tl' (dalt esquerra), 'br', 'c'
export const BEATS = [
  {
    id: 'titol', chapter: -1, layout: 'title',
    big: 'ÚLTIMA HORA', small: 'Descobriments del cosmos',
  },
  {
    id: 'credits', chapter: -1, layout: 'credits',
    kicker: 'Una presentació de Cultura Científica',
    names: PRESENTERS,
  },

  // ── CAPÍTOL 1 ───────────────────────────────────────────
  { id: 'c1', chapter: 0, layout: 'card' },
  {
    id: 'europa', chapter: 0, layout: 'line', pos: 'bl',
    kicker: 'Europa, lluna de Júpiter',
    big: 'Una lluna coberta de gel.',
    small: 'Les línies vermelloses són esquerdes immenses al gel.',
  },
  {
    id: 'europa-tall', chapter: 0, layout: 'callouts',
    big: 'Sota el gel, un oceà.',
    small: 'Podria contenir el doble d\'aigua que tots els oceans de la Terra junts.',
    note: 'Il·lustració. No a escala.',
    labels: ['Escorça de gel', 'Oceà d\'aigua salada', 'Mantell rocós', 'Nucli metàl·lic'],
  },
  {
    id: 'encelad', chapter: 0, layout: 'line', pos: 'tl',
    kicker: 'Encèlad, lluna de Saturn',
    big: 'Només fa uns 500 km.',
    small: 'I també amaga un oceà sota el gel.',
  },
  {
    id: 'gueisers', chapter: 0, layout: 'line', pos: 'bl',
    kicker: 'Pol sud d\'Encèlad',
    big: 'Dispara aigua a l\'espai.',
    small: 'La sonda Cassini va travessar els guèisers: vapor d\'aigua, gel, sals i molècules orgàniques.',
  },
  {
    id: 'tita', chapter: 0, layout: 'line', pos: 'bl',
    kicker: 'Tità, lluna de Saturn',
    big: 'Rius, llacs i mars. Però no d\'aigua.',
    small: 'Són de metà i età líquids, a uns −179 °C. És l\'únic lloc conegut, a part de la Terra, amb líquids estables a la superfície.',
  },

  // ── CAPÍTOL 2 ───────────────────────────────────────────
  { id: 'c2', chapter: 1, layout: 'card' },
  {
    id: 'espaitemps', chapter: 1, layout: 'line', pos: 'tl',
    kicker: 'Albert Einstein, 1916',
    big: 'L\'espai-temps es pot ondular.',
    small: 'Les masses el deformen. Si acceleren, hi fan onades: ones gravitacionals.',
  },
  {
    id: 'ligo', chapter: 1, layout: 'line', pos: 'bl',
    kicker: 'LIGO, als Estats Units',
    big: 'Dos detectors en forma de L. Braços de 4 km.',
    small: 'Han de detectar canvis de longitud més petits que l\'amplada d\'un protó.',
  },
  {
    id: 'fusio', chapter: 1, layout: 'line', pos: 'tl',
    kicker: 'GW150914',
    big: '14 de setembre de 2015.',
    small: 'El senyal real va pujar de 35 a 250 Hz en 0,2 segons. Aquí sona alentit.',
  },
  {
    id: 'dades', chapter: 1, layout: 'facts',
    big: 'Dos forats negres xoquen.',
    facts: [
      { value: '36 + 29', label: 'masses solars abans del xoc' },
      { value: '62', label: 'masses solars després' },
      { value: '3', label: 'masses solars convertides en ones' },
    ],
    small: 'Va passar fa uns 1.300 milions d\'anys.',
  },
  {
    id: 'nobel', chapter: 1, layout: 'line', pos: 'bl',
    kicker: 'Anunciat l\'11 de febrer de 2016',
    big: 'Premi Nobel de Física, 2017.',
    small: 'Rainer Weiss, Barry C. Barish i Kip S. Thorne.',
  },

  // ── CAPÍTOL 3 ───────────────────────────────────────────
  { id: 'c3', chapter: 2, layout: 'card' },
  {
    id: 'disc', chapter: 2, layout: 'line', pos: 'bl',
    kicker: 'Disc d\'acreció',
    big: 'Un forat negre no es pot veure. El que l\'envolta, sí.',
    small: 'El gas que hi cau gira, s\'escalfa i brilla. La gravetat en corba la llum.',
  },
  {
    id: 'eht', chapter: 2, layout: 'line', pos: 'tl',
    kicker: 'Event Horizon Telescope',
    big: 'Un telescopi de la mida de la Terra.',
    small: 'Radiotelescopis de tot el planeta observant alhora, com si fossin una sola antena.',
  },
  {
    id: 'caiguda', chapter: 2, layout: 'line', pos: 'c',
    kicker: 'Horitzó de successos',
    big: 'D\'aquí, ni la llum en surt.',
  },
  { id: 'silenci', chapter: 2, layout: 'void' },
  {
    id: 'm87', chapter: 2, layout: 'line', pos: 'bl',
    kicker: 'M87*, abril de 2019',
    big: 'La primera foto d\'un forat negre.',
    small: '6.500 milions de masses solars, a 55 milions d\'anys llum.',
    note: 'Recreació de la imatge de l\'EHT.',
  },
  {
    id: 'sgra', chapter: 2, layout: 'compare',
    big: 'I el nostre: Sagitari A*.',
    left: { name: 'M87*', when: 'Abril de 2019', lines: ['6.500 milions de masses solars', 'a 55 milions d\'anys llum'] },
    right: { name: 'Sagitari A*', when: 'Maig de 2022', lines: ['4 milions de masses solars', 'a 27.000 anys llum'] },
    small: 'Més de mil vegades menys massiu. Com que és molt més a prop, al cel es veuen gairebé de la mateixa mida.',
  },

  // ── CAPÍTOL 4 ───────────────────────────────────────────
  { id: 'c4', chapter: 3, layout: 'card' },
  {
    id: 'frb', chapter: 3, layout: 'line', pos: 'bl',
    kicker: 'FRB: Fast Radio Bursts',
    big: 'Esclats de ràdio que duren mil·lisegons.',
    small: 'Descoberts el 2007. La majoria venen d\'altres galàxies. Alguns es repeteixen; molts, no.',
  },
  {
    id: 'magnetar', chapter: 3, layout: 'line', pos: 'tl',
    kicker: '28 d\'abril de 2020',
    big: 'Un magnetar de la nostra galàxia en va emetre un.',
    small: 'Primera pista sòlida de l\'origen. Però no ho explica tot.',
  },
  {
    id: 'lrd', chapter: 3, layout: 'line', pos: 'bl',
    kicker: 'Little Red Dots, JWST',
    big: 'Punts vermells a l\'univers primitiu.',
    small: 'Detectats amb el James Webb des del 2023. Forats negres embolcallats de gas? Galàxies d\'estrelles ultradenses? Encara no ho sabem.',
  },
  {
    id: 'orc', chapter: 3, layout: 'line', pos: 'tl',
    kicker: 'ORCs: Odd Radio Circles',
    big: 'Anells fantasma d\'un milió d\'anys llum.',
    small: 'Descoberts el 2019 amb el radiotelescopi ASKAP (CSIRO, Austràlia). Només es veuen en ràdio, i encara no se sap amb certesa què els forma.',
  },
  {
    id: 'allunyament', chapter: 3, layout: 'line', pos: 'bl',
    big: 'Com més lluny mirem…',
  },
  {
    id: 'outro', chapter: 4, layout: 'outro',
    big: '…més preguntes trobem.',
    question: 'Preguntes?',
  },
  { id: 'roll', chapter: 4, layout: 'roll' },
];

export const CREDITS_ROLL = [
  { role: 'Una presentació de', names: ['Cultura Científica'] },
  { role: 'Capítol 1. Llunes amb oceans', names: [PRESENTERS[0]] },
  { role: 'Capítol 2. Ones gravitacionals', names: [PRESENTERS[1]] },
  { role: 'Capítol 3. Les primeres fotos de forats negres', names: [PRESENTERS[2]] },
  { role: 'Capítol 4. Misteris actuals', names: [PRESENTERS[3]] },
];

export const SOURCES = [
  { org: 'NASA', what: 'Galileo, Cassini i Europa Clipper (JPL-Caltech). Porco et al., Science 311, 1393 (2006).' },
  { org: 'ESA', what: 'Sonda Huygens a Tità (missió Cassini-Huygens, NASA/ESA/ASI).' },
  { org: 'LIGO', what: 'LIGO Scientific Collaboration i Virgo. Abbott et al., Phys. Rev. Lett. 116, 061102 (2016).' },
  { org: 'Nobel', what: 'Premi Nobel de Física 2017, nobelprize.org.' },
  { org: 'EHT', what: 'Event Horizon Telescope Collaboration. ApJL 875, L1 (2019) i ApJL 930, L12 (2022).' },
  { org: 'JWST', what: 'Telescopi espacial James Webb (NASA/ESA/CSA). Matthee et al., ApJ 963, 129 (2024).' },
  { org: 'CSIRO/ASKAP', what: 'Norris et al., Publ. Astron. Soc. Australia 38, e003 (2021).' },
  { org: 'FRB', what: 'Lorimer et al., Science 318, 777 (2007). CHIME/FRB Collaboration, Nature 587, 54 (2020).' },
];

export const ROLL_END = 'Totes les imatges són recreacions generades en temps real.';
