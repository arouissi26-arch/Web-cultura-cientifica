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
    id: 'titol', carrier: 'fairing', pos: 'c', notes: 'Benvinguda. Una cofia de coet que porta el títol: tot el que direm avui viatja en naus reals.', chapter: -1, layout: 'title',
    big: 'ÚLTIMA HORA', small: 'Descobriments del cosmos',
  },
  {
    id: 'credits', carrier: 'fairing', pos: 'c', notes: 'Presentem-nos. La cofia s\'obre i deixa veure la sonda.', chapter: -1, layout: 'credits',
    kicker: 'Una presentació de Cultura Científica',
    names: PRESENTERS,
  },

  // ── CAPÍTOL 1 ───────────────────────────────────────────
  { id: 'c1', notes: 'Comença el capítol 1.', chapter: 0, layout: 'card' },
  {
    id: 'europa', carrier: 'plate', media: ['europa-galileo'], notes: 'El text és gravat en una placa com la d\'Europa Clipper. A la dreta, foto real de Galileo.', chapter: 0, layout: 'line', pos: 'bl',
    kicker: 'Europa, lluna de Júpiter',
    big: 'Una lluna coberta de gel.',
    small: 'Les línies vermelloses són esquerdes immenses al gel.',
  },
  {
    id: 'europa-tall', notes: 'Il·lustració no a escala: escorça de gel, oceà, mantell i nucli.', chapter: 0, layout: 'callouts',
    big: 'Sota el gel, un oceà.',
    small: 'Podria contenir el doble d\'aigua que tots els oceans de la Terra junts.',
    note: 'Il·lustració. No a escala.',
    labels: ['Escorça de gel', 'Oceà d\'aigua salada', 'Mantell rocós', 'Nucli metàl·lic'],
  },
  {
    id: 'encelad', carrier: 'cassini', media: ['enceladus-fountains'], notes: 'Cassini. La foto té colors falsos per realçar els dolls.', chapter: 0, layout: 'line', pos: 'tl',
    kicker: 'Encèlad, lluna de Saturn',
    big: 'Només fa uns 500 km.',
    small: 'I també amaga un oceà sota el gel.',
  },
  {
    id: 'gueisers', carrier: 'cassini', media: ['enceladus-geysers'], notes: 'Cassini va travessar els guèisers i en va analitzar la composició.', chapter: 0, layout: 'line', pos: 'bl',
    kicker: 'Pol sud d\'Encèlad',
    big: 'Dispara aigua a l\'espai.',
    small: 'La sonda Cassini va travessar els guèisers: vapor d\'aigua, gel, sals i molècules orgàniques.',
  },
  {
    id: 'tita', carrier: 'chute', media: ['titan-huygens', 'titan-infrared'], notes: 'La Huygens va baixar en paracaigudes el 14 de gener de 2005. Primera foto des de la superfície.', chapter: 0, layout: 'line', pos: 'bl',
    kicker: 'Tità, lluna de Saturn',
    big: 'Rius, llacs i mars. Però no d\'aigua.',
    small: 'Són de metà i età líquids, a uns −179 °C. És l\'únic lloc conegut, a part de la Terra, amb líquids estables a la superfície.',
  },

  {
    id: 'clipper', chapter: 0, layout: 'line', pos: 'bl', carrier: 'plate', media: ['clipper-water-words'],
    notes: 'Última hora de veritat: Europa Clipper és en camí. La foto és la placa real.',
    kicker: 'Europa Clipper, ara mateix en camí',
    big: 'Arribarà a Júpiter l\'11 d\'abril de 2030.',
    small: 'Es va llançar el 14 d\'octubre de 2024. Porta gravada la paraula «aigua» en més de 100 llengües i un poema d\'Ada Limón.',
  },

  // ── CAPÍTOL 2 ───────────────────────────────────────────
  { id: 'c2', notes: 'Comença el capítol 2.', chapter: 1, layout: 'card' },
  {
    id: 'espaitemps', carrier: 'tube', notes: 'El text va pintat sobre un tub de buit com els dels braços de LIGO.', chapter: 1, layout: 'line', pos: 'tl',
    kicker: 'Albert Einstein, 1916',
    big: 'L\'espai-temps es pot ondular.',
    small: 'Les masses el deformen. Si acceleren, hi fan onades: ones gravitacionals.',
  },
  {
    id: 'ligo', carrier: 'tube', media: ['ligo-hanford'], notes: 'Foto aèria real del detector de Hanford.', chapter: 1, layout: 'line', pos: 'bl',
    kicker: 'LIGO, als Estats Units',
    big: 'Dos detectors en forma de L. Braços de 4 km.',
    small: 'Han de detectar canvis de longitud més petits que l\'amplada d\'un protó.',
  },
  {
    id: 'fusio', carrier: 'tube', notes: 'El so és el senyal real alentit.', chapter: 1, layout: 'line', pos: 'tl',
    kicker: 'GW150914',
    big: '14 de setembre de 2015.',
    small: 'El senyal real va pujar de 35 a 250 Hz en 0,2 segons. Aquí sona alentit.',
  },
  {
    id: 'dades', carrier: 'tube', notes: 'Les tres masses solars que falten es van convertir en energia d\'ones.', chapter: 1, layout: 'facts',
    big: 'Dos forats negres xoquen.',
    facts: [
      { value: '36 + 29', label: 'masses solars abans del xoc' },
      { value: '62', label: 'masses solars després' },
      { value: '3', label: 'masses solars convertides en ones' },
    ],
    small: 'Va passar fa uns 1.300 milions d\'anys.',
  },
  {
    id: 'nobel', carrier: 'tube', notes: 'Weiss, Barish i Thorne.', chapter: 1, layout: 'line', pos: 'bl',
    kicker: 'Anunciat l\'11 de febrer de 2016',
    big: 'Premi Nobel de Física, 2017.',
    small: 'Rainer Weiss, Barry C. Barish i Kip S. Thorne.',
  },

  {
    id: 'gw250114', chapter: 1, layout: 'line', pos: 'tl', carrier: 'tube',
    notes: 'Última hora de veritat: el senyal més clar fins ara, publicat el setembre de 2025.',
    kicker: 'GW250114, gener de 2025',
    big: 'El senyal més clar captat fins ara.',
    small: 'Dos forats negres d\'unes 34 i 32 masses solars. Confirma la llei d\'àrees de Hawking: l\'horitzó final és més gran que la suma dels inicials.',
  },

  // ── CAPÍTOL 3 ───────────────────────────────────────────
  { id: 'c3', notes: 'Comença el capítol 3.', chapter: 2, layout: 'card' },
  {
    id: 'disc', carrier: 'dish', notes: 'El text va pintat a la cabina d\'una antena com les de l\'EHT.', chapter: 2, layout: 'line', pos: 'bl',
    kicker: 'Disc d\'acreció',
    big: 'Un forat negre no es pot veure. El que l\'envolta, sí.',
    small: 'El gas que hi cau gira, s\'escalfa i brilla. La gravetat en corba la llum.',
  },
  {
    id: 'eht', carrier: 'dish', notes: 'Vuit observatoris units en un sol telescopi virtual.', chapter: 2, layout: 'line', pos: 'tl',
    kicker: 'Event Horizon Telescope',
    big: 'Un telescopi de la mida de la Terra.',
    small: 'Radiotelescopis de tot el planeta observant alhora, com si fossin una sola antena.',
  },
  {
    id: 'caiguda', notes: 'Moment de silenci: deixeu que la imatge parli.', chapter: 2, layout: 'line', pos: 'c',
    kicker: 'Horitzó de successos',
    big: 'D\'aquí, ni la llum en surt.',
  },
  { id: 'silenci', notes: '(Silenci)', chapter: 2, layout: 'void' },
  {
    id: 'm87', notes: 'Ara sí: és la imatge real de l\'EHT, no una recreació.', chapter: 2, layout: 'line', pos: 'bl',
    kicker: 'M87*, abril de 2019',
    big: 'La primera foto d\'un forat negre.',
    small: '6.500 milions de masses solars, a 55 milions d\'anys llum.',
    note: 'Imatge real: EHT Collaboration.',
  },
  {
    id: 'sgra', notes: 'Les dues imatges reals, una al costat de l\'altra.', chapter: 2, layout: 'compare',
    big: 'I el nostre: Sagitari A*.',
    left: { name: 'M87*', when: 'Abril de 2019', lines: ['6.500 milions de masses solars', 'a 55 milions d\'anys llum'] },
    right: { name: 'Sagitari A*', when: 'Maig de 2022', lines: ['4 milions de masses solars', 'a 27.000 anys llum'] },
    small: 'Més de mil vegades menys massiu. Com que és molt més a prop, al cel es veuen gairebé de la mateixa mida.',
    note: 'Imatges reals: EHT Collaboration.',
  },

  // ── CAPÍTOL 4 ───────────────────────────────────────────
  { id: 'c4', notes: 'Comença el capítol 4.', chapter: 3, layout: 'card' },
  {
    id: 'frb', carrier: 'chime', notes: 'Fixeu-vos com arriba el text: com un FRB, les freqüències baixes arriben més tard.', chapter: 3, layout: 'line', pos: 'bl',
    kicker: 'FRB: Fast Radio Bursts',
    big: 'Esclats de ràdio que duren mil·lisegons.',
    small: 'Descoberts el 2007. La majoria venen d\'altres galàxies. Alguns es repeteixen; molts, no.',
  },
  {
    id: 'magnetar', carrier: 'chime', notes: 'CHIME, al Canadà, va detectar aquest esclat el 28 d\'abril de 2020.', chapter: 3, layout: 'line', pos: 'tl',
    kicker: '28 d\'abril de 2020',
    big: 'Un magnetar de la nostra galàxia en va emetre un.',
    small: 'Primera pista sòlida de l\'origen. Però no ho explica tot.',
  },
  {
    id: 'lrd', carrier: 'jwst', media: ['webb-lrd'], notes: 'Imatge real del Webb: sis Little Red Dots.', chapter: 3, layout: 'line', pos: 'bl',
    kicker: 'Little Red Dots, JWST',
    big: 'Punts vermells a l\'univers primitiu.',
    small: 'Detectats amb el James Webb des del 2023. Forats negres embolcallats de gas? Galàxies d\'estrelles ultradenses? Encara no ho sabem.',
  },
  {
    id: 'orc', carrier: 'dish', notes: 'ASKAP també és un conjunt d\'antenes parabòliques.', chapter: 3, layout: 'line', pos: 'tl',
    kicker: 'ORCs: Odd Radio Circles',
    big: 'Anells fantasma d\'un milió d\'anys llum.',
    small: 'Descoberts el 2019 amb el radiotelescopi ASKAP (CSIRO, Austràlia). Només es veuen en ràdio, i encara no se sap amb certesa què els forma.',
  },
  {
    id: 'allunyament', carrier: 'record', pos: 'c', media: ['pale-blue-dot'], notes: 'El Disc d\'Or de la Voyager. A la dreta, la Terra vista des de 6.000 milions de km.', chapter: 3, layout: 'line', pos: 'bl',
    big: 'Com més lluny mirem…',
  },
  {
    id: 'outro', carrier: 'record', pos: 'c', notes: 'Torn de preguntes.', chapter: 4, layout: 'outro',
    big: '…més preguntes trobem.',
    question: 'Preguntes?',
  },
  { id: 'roll', notes: 'Crèdits i fonts.', chapter: 4, layout: 'roll' },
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
  { org: 'ASKAP', what: 'Norris et al., Publ. Astron. Soc. Australia 38, e003 (2021).' },
  { org: 'LVK', what: 'LIGO, Virgo i KAGRA. GW250114, Phys. Rev. Lett. (2025), arXiv:2509.08054.' },
  { org: 'Europa Clipper', what: 'NASA/JPL-Caltech. Arribada a Júpiter: 11 d\'abril de 2030. Placa de la volta: europa.nasa.gov.' },
  { org: 'FRB', what: 'Lorimer et al., Science 318, 777 (2007). CHIME/FRB Collaboration, Nature 587, 54 (2020).' },
];

export const ROLL_END = 'Les fotografies marcades «Imatge real» són de les missions citades. Les naus i escenes en 3D són recreacions inspirades en maquinari real.';
