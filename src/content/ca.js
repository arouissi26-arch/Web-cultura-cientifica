// ─────────────────────────────────────────────────────────────
//  ÚLTIMA HORA: tots els textos visibles i el guió, en català.
//  Edita aquest fitxer per canviar noms, frases, dades o el guió.
//  Cada xifra té la font a `src` (curta, a pantalla) i a SOURCES (completa).
// ─────────────────────────────────────────────────────────────

export const PRESENTERS = ['Fernando', 'Lucas', 'Aissa', 'Aram'];

export const META = {
  title: 'ÚLTIMA HORA',
  subtitle: 'Descobriments del cosmos',
  course: 'Cultura Científica',
  start: 'Prem per començar',
  startHint: 'Clic o Enter. Activa el so. Tecla P: vista del presentador. Tecla T: prova d\'aquest ordinador.',
  presentMode: 'Mode presentació: la introducció es reproduirà sencera. Clic o Enter per començar.',
  presentBlocked: 'El navegador ha bloquejat la finestra del presentador. Permet les finestres emergents i torna a prémer P, o fes servir el guió imprès (GUIO.md).',
  skipHint: 'Qualsevol tecla: saltar la introducció',
  signal: 'Senyal entrant',
  locked: 'Senyal captat',
  soundOn: 'So activat',
  soundOff: 'So silenciat',
  fullscreen: 'Pantalla completa',
  safe: 'Mode segur: imatges fixes',
};

// ── Introducció: titulars reals, amb data (dia de la notícia o de la publicació) ──
// still: imatge fixa d'un beat, per id (render de la presentació); media: foto real de media.js
export const INTRO = [
  { date: '11/02/2016', head: 'Detectades per primera vegada les ones gravitacionals', still: 'espaitemps', kind: 'fant', t: 'Metàfora: la malla representa l\'espai-temps', src: 'LIGO/Virgo, PRL 116, 061102' },
  { date: '10/04/2019', head: 'Primera imatge d\'un forat negre: M87*', media: 'eht-m87', src: 'EHT, ApJL 875, L1' },
  { date: '28/04/2020', head: 'Un magnetar de la nostra galàxia emet un esclat ràpid de ràdio', still: 'magnetar', kind: 'sim', t: 'Simulació d\'un esclat', src: 'CHIME/FRB i STARE2, Nature 587 (2020)' },
  { date: '12/05/2022', head: 'Primera imatge de Sagitari A*, el forat negre de la Via Làctia', media: 'eht-sgra', src: 'EHT, ApJL 930, L12' },
  { date: '14/06/2023', head: 'Trobat fòsfor als guèisers d\'Encèlad', media: 'enceladus-geysers', src: 'Postberg et al., Nature 618, 489' },
  { date: '21/09/2023', head: 'El James Webb detecta diòxid de carboni a Europa', media: 'europa-galileo', src: 'Villanueva et al. i Trumbo i Brown, Science 381' },
  { date: '14/10/2024', head: 'S\'enlaira la sonda Europa Clipper cap a Júpiter', media: 'clipper-chamber', src: 'NASA' },
  { date: '01/2026', head: 'CHIME publica el segon catàleg: més de 4.500 esclats ràpids de ràdio', media: 'chime', src: 'CHIME/FRB, arXiv:2601.09399' },
];

// ── Nivells de certesa (criteri 2) ─────────────────────────
// Cada nivell té color i FORMA pròpia (cercle ple, mig cercle, cercle buit discontinu, creu),
// perquè es distingeixi encara que el projector renti els colors o hi hagi daltonisme.
export const LEVELS = {
  fet: { label: 'Fet provat', desc: 'Mesurat i contrastat.' },
  hip: { label: 'Hipòtesi', desc: 'Encaixa, però falta confirmar-ho.' },
  esp: { label: 'Especulació', desc: 'Possible, sense cap dada.' },
  fals: { label: 'Fals', desc: 'S\'ha desmentit.' },
};

// ── Tipus d'imatge (criteri 4) ─────────────────────────────
export const IMAGE_KINDS = {
  real: { label: 'Imatge real', desc: 'Feta per un instrument.' },
  dades: { label: 'A partir de dades', desc: 'Calculada amb mesures.' },
  sim: { label: 'Simulació', desc: 'Feta per ordinador.' },
  fant: { label: 'Metàfora', desc: 'Per entendre-ho. No és així.' },
};

export const CHAPTERS = [
  { n: '01', title: 'Llunes amb oceans?', presenter: PRESENTERS[0] },
  { n: '02', title: 'Ones gravitacionals', presenter: PRESENTERS[1] },
  { n: '03', title: 'Les primeres fotos de forats negres', presenter: PRESENTERS[2] },
  { n: '04', title: 'Misteris actuals', presenter: PRESENTERS[3] },
];

// ─────────────────────────────────────────────────────────────
//  BEATS
//  layout: title, credits, legend, card, line, myth, callouts, compare, void, outro, roll
//  pla:    tipus de pla (PER-QUE.md): sang, detall, escala, dada, compara, peu, lateral
//  claims: frases amb el seu segell { l: 'fet'|'hip'|'esp'|'fals'|null, t: 'text' }
//  img:    tipus de la imatge 3D que es veu { k: 'real'|'dades'|'sim'|'fant', t: 'detall' }
//  imgSeq: seqüència de tipus d'imatge dins el beat (es canvia amb el paràmetre P.seq)
//  media:  fotos reals (src/content/media.js) · wipe: barrid recreació ↔ imatge real
//  src:    font curta a pantalla · who: qui parla
//  say:    guió. (Entre parèntesis: indicacions, no es llegeixen.) {{Entre claus dobles: prescindible si aneu tard.}}
//  mut:    segons del beat en què ningú parla (transició, so, silenci)
//  so:     { t: què sona, s: segons que cal esperar abans de parlar }
//  sec:    temps objectiu. Es calcula sol: paraules a 130 per minut + mut
// ─────────────────────────────────────────────────────────────
const [FERNANDO, LUCAS, AISSA, ARAM] = PRESENTERS;
const TOTS = 'Tots';

export const BEATS = [
  {
    id: 'titol', chapter: -1, layout: 'title', who: TOTS, mut: 45,
    big: 'ÚLTIMA HORA', small: 'Descobriments del cosmos',
    img: { k: 'sim', t: 'Júpiter i Saturn mai no es veuen així de junts' },
    so: { t: 'La introducció sencera', s: 45 },
    say: '(Compte enrere i introducció: 45 segons. No parleu. Quan surti el títol i es faci el silenci, passeu al següent.)',
  },
  {
    id: 'credits', chapter: -1, layout: 'credits', who: FERNANDO, mut: 5,
    kicker: 'Una presentació de Cultura Científica',
    names: PRESENTERS,
    img: { k: 'sim', t: 'Mapes reals, no a escala' },
    say: `Bon dia! Som ${FERNANDO}, ${LUCAS}, ${AISSA} i ${ARAM}. Us portem quatre notícies de l'univers que encara s'estan escrivint.`,
  },
  {
    id: 'llegenda', chapter: -1, layout: 'legend', who: FERNANDO, mut: 5.5,
    big: 'Com llegir aquesta presentació',
    say: 'A les notícies no tot és igual de segur. Per això, aquí cada frase porta un segell. Cercle ple, fet provat: s\'ha mesurat i contrastat. Mig cercle, hipòtesi: encaixa, però no està confirmada. Cercle buit, especulació: és possible, però cap dada ho recolza. I la creu vol dir fals. A dalt, a l\'esquerra, sempre veureu què és la imatge: foto real, feta amb dades, simulació o metàfora.',
  },

  // ── CAPÍTOL 1 ───────────────────────────────────────────
  {
    id: 'c1', chapter: 0, layout: 'card', who: FERNANDO, mut: 2.7,
    img: { k: 'sim', t: 'Mapes reals, no a escala' },
    so: { t: 'Cop de gel de la portada', s: 2 },
    say: 'Comencem amb una pregunta: on buscaríeu vida fora de la Terra? A Mart? Potser hauríeu de mirar sota el gel d\'una lluna.',
  },
  {
    id: 'europa', chapter: 0, layout: 'line', pla: 'lateral', pos: 'bl', who: FERNANDO, mut: 2,
    kicker: 'Europa, lluna de Júpiter',
    big: 'Una lluna coberta de gel.',
    claims: [
      { l: 'fet', t: 'Gel d\'aigua, ple d\'esquerdes.' },
      { l: 'fet', t: 'Gairebé no té cràters: és una superfície jove.' },
    ],
    src: 'NASA · Galileo i Voyager',
    img: { k: 'sim', t: 'Mapa i foto reals. Relleu estimat' },
    wipe: { media: 'europa-galileo', a: '', b: 'Galileo' },
    say: 'Això és Europa, una lluna de Júpiter una mica més petita que la nostra. {{La forma està feta amb ordinador, però la pell és real: són fotos de les sondes Voyager i Galileo.}} Tot és gel d\'aigua, ple d\'esquerdes. I hi falta una cosa: cràters. Quasi no n\'hi ha. Vol dir que alguna cosa renova la superfície.',
  },
  {
    id: 'europa-tall', chapter: 0, layout: 'callouts', pla: 'detall', who: FERNANDO, mut: 2,
    big: 'Sota el gel, probablement un oceà.',
    claims: [
      { l: 'hip', t: 'La pista: respon al camp magnètic de Júpiter com ho faria l\'aigua salada.' },
    ],
    src: 'NASA · Kivelson et al., Science (2000) · Levin et al., Nature Astronomy (2025)',
    img: { k: 'sim', t: 'Camp esquemàtic. Gruixos no a escala' },
    labels: ['Gel: 15–25 km', 'Oceà: 60–150 km', 'Roca', 'Ferro'],
    say: 'Si la talléssim com una taronja, creiem que hi trobaríem això: gel, un oceà d\'aigua salada, roca i ferro. Com ho sabem? Pel camp magnètic de Júpiter. Quan escombra Europa, la lluna hi respon amb un camp propi, com faria una capa d\'aigua salada. El gel faria uns quinze o vint-i-cinc quilòmetres, potser més. Però mireu el segell: hipòtesi. Aquest oceà no l\'ha vist mai ningú.',
  },
  {
    id: 'marees', chapter: 0, layout: 'line', pla: 'peu', pos: 'bl', who: FERNANDO, mut: 1,
    kicker: 'Per què no es glaça?',
    big: 'Júpiter l\'estira i l\'arronsa.',
    claims: [
      { l: 'fet', t: 'A Io, la lluna veïna, aquesta calor fa centenars de volcans.' },
      { l: 'hip', t: 'A Europa, mantindria l\'oceà líquid.' },
    ],
    src: 'NASA, europa.nasa.gov («Ingredients for Life») · NASA, Io',
    img: { k: 'fant', t: 'L\'estirament està exagerat milers de vegades' },
    say: 'I per què no s\'ha glaçat tot? Per Júpiter. A cada volta, la seva gravetat estira la lluna i la deixa anar, i això l\'escalfa per dins, com un filferro que dobleguem moltes vegades. A Io, la lluna groga del costat, aquesta calor alimenta centenars de volcans. A Europa, podria mantenir l\'oceà líquid.',
  },
  {
    id: 'europa-co2', chapter: 0, layout: 'line', pla: 'lateral', pos: 'bl', who: FERNANDO, mut: 1,
    kicker: 'Telescopi James Webb, 2023',
    big: 'El Webb hi troba diòxid de carboni.',
    claims: [
      { l: 'fet', t: 'Cada molècula deixa la seva empremta en la llum.' },
      { l: 'hip', t: 'El carboni vindria de l\'oceà de sota.' },
    ],
    src: 'Villanueva et al. i Trumbo i Brown, Science (2023) · ESA/Webb',
    labels: ['Webb', 'Hi falta llum: CO₂'],
    img: { k: 'sim', t: 'Mapa real. Espectre esquemàtic, en colors falsos' },
    say: 'El 2023, el telescopi James Webb hi va trobar diòxid de carboni, en una zona de gel jove. Com se sap des de tan lluny? Obrint la llum en colors. Cada molècula se\'n menja uns de concrets: és la seva empremta dactilar. Que hi ha CO₂ és un fet. Que el carboni vingui de l\'oceà de sota, de moment, una hipòtesi.',
  },
  {
    id: 'encelad', chapter: 0, layout: 'line', pla: 'peu', pos: 'bl', who: FERNANDO, mut: 2,
    kicker: 'Encèlad, lluna de Saturn',
    big: 'Es balanceja massa: hi ha un oceà.',
    claims: [
      { l: 'fet', t: 'Amb el gel enganxat a la roca, gairebé no es mouria.' },
    ],
    src: 'Thomas et al., Icarus (2016) · Cassini',
    img: { k: 'sim', t: 'Mapa real, relleu estimat. Balanceig exagerat 60 vegades' },
    labels: ['Gel enganxat', 'Gel que sura'],
    say: 'Ara, cap a Saturn. Aquesta boleta és Encèlad: cinc-cents quilòmetres de punta a punta, com de Barcelona a Madrid. La sonda Cassini va veure que, mentre gira, es balanceja massa. Si el gel estigués enganxat a la roca, gairebé no es mouria. Només quadra si la closca sura sobre un oceà. Aquí sí: fet provat.',
  },
  {
    id: 'gueisers', chapter: 0, sola: 2.5, layout: 'line', pla: 'sang', pos: 'bl', who: FERNANDO, mut: 7,
    kicker: 'Pol sud d\'Encèlad',
    big: 'Dispara el seu oceà a l\'espai.',
    claims: [
      { l: 'fet', t: 'Cassini va travessar els dolls i en va analitzar els grans.' },
    ],
    detector: ['Aigua', 'Sals', 'Orgànics', 'Fosfats (2023)'],
    src: 'Porco et al., Science (2006) · Postberg et al., Nature (2023)',
    media: ['enceladus-geysers'],
    img: { k: 'sim', t: 'Mapa i nau de la NASA. Dolls recreats, no a escala' },
    so: { t: 'Un toc per cada gra que detecta la Cassini', s: 6 },
    say: '(Espereu que la nau travessi els dolls.) Aquest oceà s\'escapa. Pel pol sud surten dolls que llancen gel i vapor a l\'espai. Cada toc que heu sentit és un gra que xoca amb la sonda Cassini, que els va travessar. Hi va trobar aigua, sals com les del mar i molècules orgàniques. I el 2023, repassant aquelles dades, fosfats: una peça del nostre ADN.',
  },
  {
    id: 'mite-vida', chapter: 0, layout: 'myth', who: FERNANDO, mut: 3,
    kicker: 'Fet o mite?',
    big: '«Ja s\'ha trobat vida a Europa o a Encèlad.»',
    claims: [
      { l: 'fals', t: 'Hi ha ingredients, però cap ésser viu.' },
      { l: 'esp', t: 'Que n\'hi hagi, avui, és especulació.' },
    ],
    src: 'NASA · ESA',
    img: { k: 'sim', t: 'Encèlad, amb el mapa real de Cassini' },
    say: 'Ara voteu vosaltres. Fet o mite: «ja s\'ha trobat vida a Europa o a Encèlad»? Mans amunt si creieu que és veritat… (Espereu les mans.) Doncs és fals. Hi ha aigua, calor i ingredients, però cap ésser viu. Que n\'hi hagi és possible, però avui cap dada ho diu.',
  },
  {
    id: 'tita', chapter: 0, layout: 'line', pla: 'escala', pos: 'bl', who: FERNANDO, mut: 2,
    kicker: 'Tità, lluna de Saturn',
    big: 'Què hi ha sota la boira?',
    claims: [
      { l: 'fet', t: 'Rius, llacs i mars. Però de metà líquid, a −179 °C.' },
    ],
    src: 'NASA/ESA, Cassini-Huygens',
    img: { k: 'sim', t: 'Boira recreada; a sota, el mapa infraroig real' },
    say: 'L\'última és Tità. A simple vista, només boira. Però amb infraroig apareix el terra. I hi ha rius, llacs i mars, com aquí! Només que no són d\'aigua: són de metà líquid, a 179 graus sota zero. I nosaltres hi hem aterrat.',
  },
  {
    id: 'huygens', chapter: 0, layout: 'line', pla: 'sang', pos: 'tl', who: FERNANDO, mut: 11,
    kicker: '14 de gener de 2005',
    big: 'La Huygens toca terra.',
    claims: [
      { l: 'fet', t: 'Les «pedres» són de gel.' },
      { l: 'hip', t: 'Oceà a sota? El 2025 es va posar en dubte.' },
    ],
    src: 'ESA/NASA · Iess et al., Science (2012) · Petricca et al., Nature (2025)',
    imgSeq: [
      { k: 'sim', t: 'Descens recreat, temps comprimit' },
      { k: 'real', t: 'El terra de Tità. Color aproximat' },
    ],
    so: { t: 'El paracaigudes i el contacte', s: 11 },
    say: '(Deixeu que la sonda baixi i aterri.) El 2005, la sonda Huygens va baixar dues hores i mitja penjada d\'un paracaigudes, enmig de la boira. I aquesta foto és real: el terra de Tità. Les pedres són de gel. I a sota, hi ha un oceà? El 2012 semblava que sí. El 2025, un altre estudi va dir que potser només hi ha gel mig desfet, com un granissat. Encara s\'ho discuteixen.',
  },
  {
    id: 'clipper', chapter: 0, layout: 'line', pla: 'dada', pos: 'bl', who: FERNANDO, mut: 2,
    kicker: 'Europa Clipper',
    big: 'Arribarà a Júpiter l\'abril de 2030.',
    claims: [
      { l: null, t: 'Desembre de 2026: passa arran de la Terra per agafar impuls.' },
    ],
    src: 'NASA (2024 i 2026)',
    labels: ['Europa Clipper', 'Júpiter'],
    media: ['clipper-chamber'],
    img: { k: 'sim', t: 'Trajectòria esquemàtica, no a escala' },
    say: `Com sortirem de dubtes? Anant-hi. Europa Clipper ja hi va: el desembre del 2026 va passar arran de la Terra per agafar impuls, i arribarà a Júpiter l'abril del 2030. {{I cap a Tità anirà Dragonfly, un dron de la mida d'un cotxe, que ha de sortir el 2028.}} Potser haurem de canviar algun segell. ${LUCAS}, i si en lloc de mirar l'univers, l'escoltem?`,
  },

  // ── CAPÍTOL 2 ───────────────────────────────────────────
  {
    id: 'c2', chapter: 1, layout: 'card', who: LUCAS, mut: 2,
    img: { k: 'fant', t: 'La malla representa l\'espai-temps' },
    so: { t: 'Cop de la portada: una ona que s\'allunya', s: 2 },
    say: 'I si pogués tremolar l\'espai mateix? Com ho notaríem?',
  },
  {
    id: 'espaitemps', chapter: 1, layout: 'line', pla: 'escala', pos: 'br', who: LUCAS, mut: 1,
    kicker: 'Albert Einstein, 1915–1916',
    big: 'La massa corba l\'espai-temps.',
    claims: [
      { l: 'fet', t: 'Fins i tot el GPS ho ha de tenir en compte.' },
      { l: 'fet', t: 'Dues masses que giren de pressa fan ones gravitacionals.' },
    ],
    src: 'Abbott et al., PRL (2016) · Ashby, Living Rev. Relativ. (2003)',
    img: { k: 'fant', t: 'L\'espai-temps no és una làmina elàstica' },
    say: 'Fa més de cent anys, Einstein va dir que la massa corba l\'espai i el temps. I que dues masses enormes, girant de pressa, hi fan onades: les ones gravitacionals. Ho dibuixem com una malla, però és una metàfora: l\'espai no és un llit elàstic. {{Sembla teoria pura, però sense tenir-ho en compte el GPS del mòbil no serviria.}}',
  },
  {
    id: 'hulse', chapter: 1, layout: 'line', pla: 'lateral', pos: 'tl', who: LUCAS, mut: 5,
    kicker: 'El púlsar de Hulse i Taylor',
    big: 'La primera prova, indirecta.',
    claims: [
      { l: 'fet', t: 'Dues estrelles de neutrons s\'acosten, any rere any, tal com prediu Einstein.' },
    ],
    src: 'Hulse i Taylor, ApJ (1975) · Weisberg i Taylor (2005) · Nobel de 1993',
    labels: ['Púlsar', 'Companya'],
    img: { k: 'sim', t: 'Òrbita real; mides i ritme, exagerats' },
    so: { t: 'El tic-tac del púlsar, al seu ritme real', s: 4 },
    say: '(Deixeu sonar el púlsar.) Això és el ritme d\'un púlsar: una estrella morta que gira com un far, disset vegades per segon. El 1974 en van trobar un que feia voltes amb una companya. I l\'òrbita s\'encongeix uns tres mil·límetres a cada volta: just el que prediu Einstein si perden energia en forma d\'ones. Però era una prova indirecta.',
  },
  {
    id: 'ligo', chapter: 1, layout: 'line', pla: 'sang', pos: 'tl', who: LUCAS, mut: 3,
    kicker: 'LIGO: com funciona',
    big: 'Llum contra llum.',
    claims: [
      { l: 'fet', t: 'En calma, les dues llums s\'anul·len. Si passa una ona, el detector s\'encén.' },
    ],
    labels: ['Làser', 'Mirall', 'Braç de 4 km', 'Detector'],
    src: 'LIGO Caltech · Abbott et al., PRL (2016)',
    img: { k: 'sim', t: 'Moviment molt exagerat. El làser real és infraroig' },
    say: 'Per notar-les de debò hi ha LIGO. Un làser es parteix en dos, recorre braços de quatre quilòmetres, rebota als miralls i torna. Quan les dues llums es troben, s\'anul·len: al detector, foscor. Però si passa una ona gravitacional, un braç s\'allarga i l\'altre s\'escurça. Les llums ja no encaixen, i el detector s\'encén.',
  },
  {
    id: 'fusio', chapter: 1, sola: 6.6, layout: 'line', pla: 'sang', pos: 'tl', who: LUCAS, mut: 14,
    kicker: 'GW150914',
    big: '14 de setembre de 2015.',
    claims: [
      { l: 'fet', t: 'Dos forats negres xoquen. El senyal puja de 35 a 150 Hz en 0,2 s.' },
      { l: null, t: 'Aquí sona alentit.' },
    ],
    src: 'Abbott et al., PRL 116, 061102 (2016)',
    imgSeq: [
      { k: 'sim', t: 'Simulació de la fusió i del senyal' },
      { k: 'dades', t: 'Dades reals de LIGO Hanford (GWOSC)' },
    ],
    so: { t: 'El xirp, el so més important de tots', s: 13 },
    say: '(No digueu res: deixeu que xoquin i que torni el silenci.) 14 de setembre del 2015. Dos forats negres xoquen a mil tres-cents milions d\'anys llum, i LIGO ho nota. La línia blanca surt de les equacions d\'Einstein. La taronja és el que va mesurar el detector. Encaixen.',
  },
  {
    id: 'dades', chapter: 1, layout: 'line', pla: 'dada', pos: 'tl', who: LUCAS, mut: 2,
    kicker: 'Les dades reals',
    big: 'El mateix senyal, a 3.000 km.',
    claims: [
      { l: 'fet', t: 'Arriba als dos detectors amb 7 ms de diferència: no és soroll.' },
      { l: 'fet', t: 'Tres masses solars es van convertir en ones.' },
    ],
    src: 'GWOSC (CC BY 4.0) · Abbott et al. (2016) · Nobel de Física 2017',
    img: { k: 'dades', t: 'LIGO (GWOSC), entre 35 i 350 Hz' },
    say: 'I si era un camió que passava? Per això hi ha dos detectors, a 3.000 quilòmetres. Un camió en sacseja un. Aquesta ona va arribar a tots dos, amb 7 mil·lisegons de diferència. Eren dos forats negres de 36 i 29 sols, i en va quedar un de 62. Els tres que falten es van tornar ones. I els miralls es van moure quatre-centes vegades menys que l\'amplada d\'un protó. Nobel de Física del 2017.',
  },
  {
    id: 'gw170817', chapter: 1, layout: 'line', pla: 'lateral', pos: 'bl', who: LUCAS, mut: 9,
    kicker: '17 d\'agost de 2017',
    big: 'Ones i llum del mateix xoc.',
    claims: [
      { l: 'fet', t: 'Dues estrelles de neutrons xoquen i fabriquen elements pesants, com l\'estronci.' },
    ],
    detector: ['Ones', 'Raigs gamma, 1,7 s després'],
    src: 'Abbott et al., PRL 119, 161101 (2017) · Watson et al., Nature (2019)',
    img: { k: 'sim', t: 'Dies comprimits en segons. Colors aproximats' },
    so: { t: 'El senyal, 1,7 segons d\'espera real i el flaix', s: 8 },
    say: '(Deixeu passar el senyal, l\'espera i el flaix.) Heu notat l\'espera? Va ser així: el 2017 van arribar les ones de dues estrelles de neutrons, i 1,7 segons després, els raigs gamma. Per primera vegada notàvem i vèiem el mateix xoc. En aquella llum hi havia estronci acabat de fabricar. {{Potser també l\'or va néixer així, però això és una hipòtesi.}}',
  },
  {
    id: 'mites-ones', chapter: 1, layout: 'myth', who: LUCAS, mut: 2,
    kicker: 'Fet o mite?',
    big: '«Abans de LIGO ja n\'havien trobat.»',
    claims: [
      { l: 'fals', t: '1969, el cilindre de Weber: ningú no ho va poder repetir.' },
      { l: 'fals', t: '2014, BICEP2: era pols de la nostra galàxia.' },
    ],
    src: 'Weber, PRL (1969) · Aguiar (2010) · BICEP2/Keck i Planck, PRL (2015)',
    img: { k: 'sim', t: 'Recreació: el cilindre de Weber i, al fons, pols' },
    say: 'Fet o mite: abans de LIGO ja n\'havien trobat? Ho van anunciar dos cops. El 1969, Joseph Weber, amb un cilindre d\'alumini de més d\'una tona: ningú més ho va poder repetir. I el 2014, BICEP2, que creia veure les del Big Bang: era pols de la nostra galàxia. {{És la ciència corregint-se.}}',
  },
  {
    id: 'ones-avui', chapter: 1, layout: 'line', pla: 'dada', pos: 'bl', who: LUCAS, mut: 2.8,
    kicker: 'Catàleg de desembre de 2026',
    big: 'La primera, el 2015. Ja en són 490.',
    claims: [
      { l: 'fet', t: 'Senyals amb més d\'un 50 % de probabilitat de ser reals.' },
      { l: 'hip', t: 'I un brunzit de fons, potser de forats negres gegants.' },
    ],
    labels: ['La primera', 'La més gran'],
    src: 'LVK, GWTC-6.0, arXiv:2612.29073 (2026) · NANOGrav, ApJL 951, L8 (2023)',
    img: { k: 'dades', t: 'Masses de 350 fusions (GWOSC). Posicions il·lustratives' },
    say: `La del mig és la primera. I aquestes, les que han vingut després: el catàleg de desembre del 2026 en té 490. Algun pot ser soroll: hi entra tot el que té més d'un 50 per cent de probabilitats de ser real. ${AISSA}, i un forat negre, es pot veure?`,
  },

  // ── CAPÍTOL 3 ───────────────────────────────────────────
  {
    id: 'c3', chapter: 2, layout: 'card', who: AISSA, mut: 7,
    img: { k: 'sim', t: 'La llum d\'una estrella, desviada per un forat negre' },
    so: { t: 'Sonificació real de Perseu (NASA/Chandra). S\'apaga sola', s: 7 },
    say: '(Deixeu sonar Perseu fins que s\'apagui.) Com es fa la foto d\'una cosa que no deixa escapar la llum? Mireu aquella estrella: alguna cosa invisible li doblega la llum i en fa un anell.',
    sound: 'Sonificació de dades reals: ones de pressió del forat negre del cúmul de Perseu, pujades 57 i 58 octaves (NASA/CXC/SAO, K. Arcand, SYSTEM Sounds)',
  },
  {
    id: 'que-es', chapter: 2, sola: 5.5, layout: 'line', pla: 'peu', pos: 'bl', who: AISSA, mut: 4,
    kicker: 'Què és un forat negre?',
    big: 'Ni la llum en pot sortir.',
    claims: [
      { l: 'fet', t: 'Els petits neixen quan s\'enfonsa el nucli d\'una estrella enorme.' },
      { l: null, t: 'L\'origen dels gegants encara s\'investiga.' },
    ],
    src: 'NASA, «Black Hole Types»',
    img: { k: 'sim', t: 'Esquemàtic: temps i mides no a escala' },
    say: 'És tanta massa en tan poc espai que ni la llum se n\'escapa. Els petits neixen així: una estrella enorme es queda sense combustible, el nucli cau sobre si mateix i la resta surt disparada. Al mig, queda el forat. {{Per fer-ne un amb la Terra, l\'hauríem d\'esprémer fins a una bola de dos centímetres.}}',
  },
  {
    id: 'disc', chapter: 2, sola: 2.2, layout: 'line', pla: 'sang', pos: 'tl', who: AISSA, mut: 6,
    kicker: 'El gas que hi gira',
    big: 'No es veu. El que l\'envolta, sí.',
    claims: [
      { l: 'fet', t: 'El gas gira, s\'escalfa i brilla.' },
      { l: 'fet', t: 'El costat que ve cap a nosaltres brilla més.' },
    ],
    src: 'EHT Collaboration, ApJL 875, L5 (2019)',
    img: { k: 'sim', t: 'Llum calculada raig a raig. La textura del gas és il·lustrativa' },
    say: '(Deixeu uns segons la imatge sola.) El forat no es veu: es veu el gas que hi dona voltes, roent. El disc és pla. L\'arc de dalt és la part de darrere: la llum fa la corba i ens arriba per sobre. (Si voleu, premeu O i gireu-lo amb el ratolí.)',
  },
  {
    id: 'caiguda', chapter: 2, sola: 1.2, layout: 'line', pla: 'sang', pos: 'tl', who: AISSA, mut: 11,
    kicker: 'Hem creuat l\'horitzó de successos',
    big: 'D\'aquí ja no se surt.',
    claims: [
      { l: 'fet', t: 'Segons Einstein, en creuar-lo no notaries res. Encara veuries el cel.' },
      { l: 'esp', t: 'Un túnel a un altre univers?' },
    ],
    src: 'NASA Goddard, SVS 14576 (2024)',
    img: { k: 'sim', t: 'El que veuria algú que cau. Temps alentit' },
    so: { t: 'Creix durant la caiguda i es talla en sec', s: 10 },
    say: '(Mentre caiem, no parleu.) Ja som a dins. I no hem notat res: cap paret, cap xoc. Encara veiem el cel. Però ja no podem tornar, ni avisar ningú. {{Un túnel cap a un altre univers? Especulació: des de fora no ho podrem mirar mai.}}',
  },
  {
    id: 'silenci', chapter: 2, layout: 'void', who: AISSA, mut: 6,
    img: { k: 'fant', t: '' },
    so: { t: 'Silenci total', s: 6 },
    say: '(Silenci total. El cel s\'enfosqueix fins que no queda res. Compteu fins a tres i passeu al següent.)',
  },
  {
    id: 'eht', chapter: 2, layout: 'line', pla: 'lateral', pos: 'tl', who: AISSA, mut: 2,
    kicker: 'Event Horizon Telescope',
    big: 'Un telescopi de la mida de la Terra.',
    claims: [
      { l: 'fet', t: 'Moltes antenes en fan una. La Terra gira i omple forats.' },
    ],
    labels: ['Granada', 'Xile', 'Mèxic', 'Arizona', 'Hawaii'],
    src: 'EHT Collaboration, ApJL 875, L2 (2019) · ESO eso1907',
    img: { k: 'sim', t: 'Posicions reals. Antenes fora d\'escala. Càlcul simplificat' },
    say: 'I la foto? Caldria una antena com tota la Terra. Solució: moltes alhora, de Granada a Hawaii. Cada parella omple un tros de la imatge, i la Terra, girant, n\'omple més. Amb aquesta vista, des de París llegiríeu un diari a Nova York.',
  },
  {
    id: 'm87', chapter: 2, sola: 1.5, layout: 'line', pla: 'peu', pos: 'bl', who: AISSA, mut: 3,
    kicker: 'M87*, 10 d\'abril de 2019',
    big: 'La primera imatge d\'un forat negre.',
    claims: [
      { l: 'fet', t: 'Quatre equips separats van obtenir el mateix anell.' },
      { l: null, t: 'És llum de ràdio: el taronja és afegit.' },
    ],
    src: 'EHT Collaboration, ApJL 875, L1 i L4 (2019)',
    imgSeq: [
      { k: 'sim', t: 'Vista des de 17°, com M87*' },
      { k: 'sim', t: 'La mateixa, amb la resolució de l\'EHT' },
      { k: 'dades', t: 'M87*, EHT, abril de 2017' },
    ],
    say: 'Aquesta és la nostra simulació, de cara. L\'EHT la veuria així. I aquesta ja és de veritat: M87*, del 2019. Té 6.500 milions de vegades la massa del Sol i és a 55 milions d\'anys llum. Està feta amb ones de ràdio, i el taronja és afegit. Quatre equips la van calcular per separat, i a tots els va sortir l\'anell.',
  },
  {
    id: 'eht-avui', chapter: 2, layout: 'compare', pla: 'compara', who: AISSA, mut: 2,
    big: 'Un any després, l\'anell hi torna a ser.',
    left: { name: 'Abril de 2017', lines: ['publicada el 2019'] },
    right: { name: 'Abril de 2018', lines: ['publicada el 2024', 'imatge refeta el 2025, més nítida'] },
    claims: [
      { l: 'fet', t: 'Mateixa mida. El que canvia és la part brillant: el gas es mou.' },
    ],
    src: 'EHT, A&A 681, A79 (2024) · Dahale et al. (EHT), arXiv:2505.10333, CC BY 4.0',
    img: { k: 'dades', t: 'M87*, EHT. Color fals' },
    say: 'I si va ser casualitat? A l\'esquerra, 2017. A la dreta, 2018. La mateixa mida. Només ha canviat la part brillant, perquè el gas es mou. {{I el 2021 va tornar a sortir.}}',
  },
  {
    id: 'sgra', chapter: 2, layout: 'compare', pla: 'compara', who: AISSA, mut: 2,
    big: 'El nostre: Sagitari A*.',
    left: { name: 'M87*', lines: ['6.500 milions de sols', 'a 55 milions d\'anys llum'] },
    right: { name: 'Sagitari A*', lines: ['4 milions de sols', 'a 27.000 anys llum'] },
    claims: [
      { l: 'fet', t: 'Al cel es veuen gairebé iguals.' },
    ],
    src: 'EHT Collaboration, ApJL 930, L12 (2022) · ESO eso2208',
    img: { k: 'dades', t: 'EHT, dades de 2017. Color fals' },
    say: 'I al centre de la nostra galàxia hi ha Sagitari A*: més de mil vegades menys massa, però molt més a prop. Per això es veuen gairebé iguals.',
  },
  {
    id: 'mites-fn', chapter: 2, layout: 'myth', who: AISSA, mut: 3,
    kicker: 'Fet o mite?',
    big: '«Un forat negre ho aspira tot.»',
    claims: [
      { l: 'fals', t: 'De lluny, atrau igual que una estrella de la mateixa massa.' },
    ],
    src: 'NASA, «Black Hole Basics»',
    img: { k: 'sim', t: 'El Sol, canviat per un forat negre. Mides exagerades' },
    say: `Últim mite: un forat negre ho aspira tot? Fals. Canviem el Sol per un forat negre de la mateixa massa… i la Terra continua girant igual. Això sí, a les fosques. ${ARAM}, què més hi ha allà fora que encara no entenem?`,
  },

  // ── CAPÍTOL 4 ───────────────────────────────────────────
  {
    id: 'c4', chapter: 3, layout: 'card', who: ARAM, mut: 2,
    img: { k: 'real', t: 'James Webb, camp profund JADES. Infraroig' },
    cartell: 'jades-0',
    so: { t: 'Cop de la portada, greu i llunyà', s: 2 },
    say: 'Què fas quan un telescopi troba una cosa que no surt a cap llibre? Us en porto quatre.',
  },
  {
    id: 'frb', chapter: 3, layout: 'line', pla: 'dada', pos: 'tl', who: ARAM, mut: 8,
    kicker: 'FRB: esclats ràpids de ràdio',
    big: 'Un flaix de mil·lisegons.',
    claims: [
      { l: 'fet', t: 'El gas de l\'espai frena més les freqüències baixes.' },
      { l: 'fet', t: 'El retard diu quant gas hi ha.' },
    ],
    labels: ['Gas de l\'espai'],
    src: 'Lorimer et al. (2007) · CHIME/FRB, Nature 587, 54 (2020) · Macquart et al., Nature (2020)',
    img: { k: 'sim', t: 'Retard real de FRB 20200428. Colors falsos' },
    so: { t: 'L\'esclat que es dispersa, al ritme del gràfic', s: 7 },
    say: '(Deixeu que l\'esclat travessi el gas.) Això és un FRB: un esclat de ràdio de mil·lisegons que gairebé sempre ve d\'una altra galàxia. Entra al gas de l\'espai tot junt i en surt desfet: les freqüències baixes es queden enrere, aquí més de sis segons. Com més retard, més gas ha travessat. Així, el 2020, es va trobar matèria que faltava: era entre les galàxies. {{El 2025 se\'n va localitzar un a 130 milions d\'anys llum. Per a un FRB, és el veí del costat.}}',
  },
  {
    id: 'magnetar', chapter: 3, layout: 'line', pla: 'detall', pos: 'tl', who: ARAM, mut: 2,
    kicker: '28 d\'abril de 2020',
    big: 'Un va sortir d\'un magnetar.',
    claims: [
      { l: 'fet', t: 'Una estrella morta amb un camp magnètic descomunal.' },
      { l: 'hip', t: 'Molts FRB podrien venir d\'aquí.' },
    ],
    src: 'CHIME/FRB i Bochenek et al. (STARE2), Nature 587 (2020)',
    media: ['chime'],
    img: { k: 'sim', t: 'Línies de camp i esclat, alentits' },
    say: 'I què els fa? El 28 d\'abril del 2020 en va arribar un de la nostra galàxia. Venia d\'un magnetar: una estrella morta amb un camp magnètic més de cent bilions de vegades el de la Terra. Quan es retorça, deixa anar energia de cop. Que molts FRB vinguin d\'aquí és una bona hipòtesi, però no ho explica tot: n\'hi ha que es repeteixen.',
  },
  {
    id: 'peryton', chapter: 3, layout: 'myth', who: ARAM, mut: 5,
    kicker: 'Fet o mite?',
    big: '«Un radiotelescopi capta senyals misteriosos.»',
    claims: [
      { l: 'fals', t: 'Era el microones de la cuina, quan l\'obrien abans d\'hora.' },
    ],
    src: 'Petroff et al., MNRAS 451, 3933 (2015)',
    img: { k: 'sim', t: 'Recreació. Senyal esquemàtic' },
    so: { t: 'El «ding» del microones', s: 4 },
    say: '(Espereu el ding.) Aquest «ding» va resoldre un misteri. Durant anys, el radiotelescopi de Parkes captava uns senyals estranys que s\'assemblaven als FRB. Era el microones de la cuina de l\'observatori, quan algú tenia gana i obria la porta abans d\'hora. {{Van haver de fer de detectius. Això també és ciència.}}',
  },
  {
    id: 'webb', chapter: 3, layout: 'line', pla: 'lateral', pos: 'tl', who: ARAM, mut: 2,
    kicker: 'Per a què serveix el Webb?',
    big: 'Mirar lluny és mirar enrere.',
    claims: [
      { l: 'fet', t: 'Veiem les galàxies com eren fa milers de milions d\'anys.' },
      { l: 'fet', t: 'L\'expansió de l\'espai n\'ha estirat la llum.' },
    ],
    src: 'NASA, Webb FAQ · ESA/Webb',
    labels: ['Surt ultraviolada', 'Arriba infraroja'],
    media: ['webb-mirror'],
    img: { k: 'sim', t: 'Ona i desplegament esquemàtics' },
    say: 'Abans del tercer misteri, una idea: mirar lluny és mirar enrere, perquè la llum triga a arribar. I pel camí s\'estira, perquè l\'univers s\'expandeix. La de les primeres galàxies surt ultraviolada i arriba infraroja. Per veure-la es va fer el James Webb: un mirall de sis metres i mig i un para-sol com una pista de tennis, a més de 220 graus sota zero.',
  },
  {
    id: 'lrd', chapter: 3, layout: 'line', pla: 'detall', pos: 'bl', who: ARAM, mut: 5,
    kicker: 'Little Red Dots · James Webb',
    big: 'Punts vermells a l\'univers primitiu.',
    claims: [
      { l: 'fet', t: 'El Webb n\'ha trobat centenars.' },
      { l: 'hip', t: 'Potser són forats negres dins d\'una bola de gas densa.' },
    ],
    labels: ['Forat negre', 'Gas dens'],
    src: 'Matthee et al., ApJ (2024) · Naidu et al. (2025) · NASA (juny de 2026)',
    imgSeq: [
      { k: 'sim', t: 'Recreació dels punts vermells' },
      { k: 'real', t: 'Webb (JADES), infraroig. Zoom ×16' },
      { k: 'sim', t: 'Tall imaginat de la hipòtesi, dins la foto real' },
    ],
    wipe: { media: 'jades', a: '', b: 'Webb (JADES)' },
    say: 'Això és una imatge real del Webb. Fem zoom. Veieu aquest puntet vermell? N\'han trobat centenars, de quan l\'univers era molt jove, i ningú no se\'ls esperava. Què són? Obrim-ne un. La idea que guanya força: a dins hi ha un forat negre, embolcallat en gas tan dens que de fora sembla una estrella. El juny del 2026 en va sortir la prova més forta fins ara, però continua sent una hipòtesi.',
  },
  {
    id: 'lrd-mites', chapter: 3, layout: 'myth', who: ARAM, mut: 1,
    kicker: 'Fet o mite?',
    big: '«El James Webb ha refutat el Big Bang.»',
    claims: [
      { l: 'fals', t: 'Les dades hi encaixen. Es revisa com van néixer les primeres galàxies.' },
    ],
    src: 'Chworowsky et al., AJ (2024) · NASA (agost de 2024)',
    media: ['webb-lrd'],
    img: { k: 'real', t: 'Webb: sis Little Red Dots. Infraroig' },
    say: 'El James Webb ha refutat el Big Bang? Fals. Sí que hi ha més galàxies brillants de les que s\'esperaven. Però algunes semblaven massa grans perquè la llum del seu forat negre enganyava. El que es revisa és com de pressa van néixer.',
  },
  {
    id: 'orc', chapter: 3, sola: 1.2, layout: 'line', pla: 'peu', pos: 'tl', who: ARAM, mut: 2,
    kicker: 'ORC: cercles de ràdio estranys',
    big: 'Semblen anells. Són bombolles?',
    claims: [
      { l: 'fet', t: 'Només s\'han vist en ràdio. Descoberts el 2019 amb ASKAP.' },
      { l: 'hip', t: 'Closques buides, d\'ones de xoc de galàxies.' },
    ],
    src: 'Norris et al., PASA (2021) · Norris et al., MNRAS (2022) · Coil et al., Nature (2024)',
    img: { k: 'sim', t: 'Closca buida, oberta per veure-hi. Colors falsos' },
    say: 'I l\'últim: els ORC, cercles de ràdio que fan cap a un milió d\'anys llum. Els va descobrir un radiotelescopi australià. Semblen anells, però segurament són bombolles buides: a la vora hi travessem més gas de cop, i per això brilla més. {{Com quan mires una bombolla de sabó.}} Podrien ser ones de xoc que surten de galàxies.',
  },
  {
    id: 'vora', chapter: 3, layout: 'line', pla: 'escala', pos: 'bl', who: ARAM, mut: 5,
    kicker: 'Fins a la vora',
    big: 'L\'univers que podem veure.',
    claims: [
      { l: 'fet', t: 'La llum més antiga: fa uns 13.800 milions d\'anys que viatja.' },
      { l: null, t: 'No és una paret: és fins on hi veiem.' },
    ],
    src: 'ESA i Planck Collaboration, A&A 641, A6 (2020)',
    img: { k: 'dades', t: 'Fons de microones (Planck, ESA)' },
    so: { t: 'La música del viatge comença baixa', s: 5 },
    say: '(Deixeu que ens allunyem.) I ara, enrere, fins on s\'acaba el que podem veure. Aquesta és la llum més antiga que existeix: fa 13.800 milions d\'anys que viatja. El mapa és real, del satèl·lit Planck. Però no és cap paret: és fins on hi veiem. Tornem a casa?',
  },
  {
    id: 'tornada', chapter: 3, layout: 'void', who: ARAM, mut: 10,
    img: { k: 'sim', t: 'Les mateixes simulacions, en ordre invers' },
    so: { t: 'La música del viatge de tornada, fins al tall', s: 10 },
    say: '(No parleu: el viatge de tornada dura deu segons i s\'atura en sec.)',
  },
  {
    id: 'terra', chapter: 3, layout: 'line', pla: 'sang', pos: 'bl', who: ARAM, mut: 9,
    big: 'Som aquí.',
    claims: [
      { l: 'fet', t: 'Aquest punt blau és la Terra, vista per la Voyager 1 des de 6.000 milions de km.' },
    ],
    src: 'NASA/JPL-Caltech, PIA23645',
    img: { k: 'real', t: 'Voyager 1, 1990. Restaurada el 2020' },
    imgSeq: [
      { k: 'sim', t: 'Voyager 1. Model de la NASA' },
      { k: 'real', t: 'Voyager 1, 1990. Restaurada el 2020' },
    ],
    so: { t: 'Res: el silenci és l\'efecte', s: 9 },
    say: '(Silenci. Espereu que surti la foto i compteu fins a tres.) Aquesta foto és real. La va fer la Voyager 1 el 1990, des de 6.000 milions de quilòmetres. Veieu aquest punt blau, més petit que un píxel? És la Terra. Som aquí. Tots.',
  },
  {
    id: 'outro', chapter: 4, layout: 'outro', who: TOTS, mut: 9,
    big: 'Com més lluny mirem… més preguntes trobem.',
    question: 'Preguntes?',
    img: { k: 'fant', t: 'Decoració: camp d\'estrelles' },
    so: { t: 'Un acord que s\'apaga. Després, silenci', s: 6 },
    say: '(Deixeu que l\'acord s\'apagui.) Com més lluny mirem, més preguntes trobem. Moltes gràcies. I ara, les vostres. (Deixeu aquesta pantalla quieta tota l\'estona que calgui.)',
  },
  {
    id: 'roll', chapter: 4, layout: 'roll', who: TOTS, mut: 0,
    img: { k: 'fant', t: '' },
    say: '(Crèdits i fonts: ensenyeu-los si el professor ho demana, o al final del torn de preguntes.)',
  },
];

// ── Temps ────────────────────────────────────────────────
// Paraules que es diuen de debò: fora les indicacions entre parèntesis, i les xifres
// compten com es llegeixen («2015» són tres paraules, «1,7» també, «13.800» també).
export const WPM = 130;
const PER_XIFRES = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 3, 6: 4 };
export function paraules(text) {
  const net = String(text || '').replace(/\([^)]*\)/g, ' ').replace(/[{}]/g, '');
  let n = 0;
  for (const w of net.split(/\s+/)) {
    if (!/[\p{L}\p{N}]/u.test(w)) continue;
    const d = w.replace(/\D/g, '');
    if (!d || /\p{L}/u.test(w)) n += 1;
    else if (/\d,\d/.test(w)) n += 3;
    else n += PER_XIFRES[d.length] || 4;
  }
  return n;
}
for (const b of BEATS) b.sec = Math.round((paraules(b.say) / WPM) * 600) / 10 + (b.mut || 0);

// ── Preguntes probables del professor (i qui les contesta) ──
export const PREGUNTES = [
  { who: FERNANDO, q: 'Com sabeu que Europa té un oceà si ningú no l\'ha vist?', a: 'No ho sabem del cert: per això porta el segell d\'hipòtesi. La prova principal és el camp magnètic induït que va mesurar la sonda Galileo (Kivelson, 2000), que s\'explica bé amb una capa d\'aigua salada, que condueix l\'electricitat. La NASA mateixa diu que la seva presència s\'ha de confirmar. Europa Clipper ho mirarà a partir del 2030.' },
  { who: FERNANDO, q: 'Per què Encèlad és «fet provat» i Europa només «hipòtesi»?', a: 'Perquè a Encèlad hi ha dues proves diferents que diuen el mateix: el balanceig que va mesurar Cassini, massa gran per a una closca enganxada, i els dolls, que la sonda va travessar i analitzar. A Europa tenim una sola pista forta i és indirecta.' },
  { who: FERNANDO, q: 'Els colors de les llunes són reals?', a: 'Els mapes són fets amb fotos reals, però alguns tenen el color reforçat i el relleu és estimat. Tità sota la boira és un mapa infraroig: aquells tons no els veuríeu amb els ulls. Per això cada imatge porta la seva etiqueta.' },
  { who: FERNANDO, q: 'Quant gel té Europa: quinze, vint-i-cinc o vint-i-nou quilòmetres?', a: 'No se sap del cert. La NASA parla de 15 a 25. Juno va calcular, el 2022, uns 29 amb un marge de 10 en la zona que va sobrevolar, suposant gel pur. Són dues mesures compatibles fetes amb mètodes diferents.' },
  { who: LUCAS, q: 'Com pot LIGO mesurar una cosa més petita que un protó?', a: 'No mesura la posició d\'un àtom: compara dues llums. El làser fa uns 300 viatges per cada braç, i això multiplica l\'efecte. I la llum rebota en milers de milions d\'àtoms del mirall alhora: se\'n mesura la mitjana. Un canvi minúscul de longitud es veu com un canvi de brillantor al detector.' },
  { who: LUCAS, q: 'Si els 490 són «candidats», per què hi poseu «fet»?', a: 'El que és un fet és la definició: 490 senyals amb més d\'un 50 % de probabilitat de ser reals. Això vol dir que algun pot ser soroll, i ho diem en veu alta. GW150914, en canvi, és segur: la probabilitat que fos soroll era de menys d\'una entre 200.000 anys d\'observació.' },
  { who: LUCAS, q: 'El so del xirp és real?', a: 'Les ones gravitacionals no són so. La freqüència sí que és de les que l\'oïda sent, de 35 a 250 hertzs, i per això es poden passar a un altaveu. Nosaltres l\'hem alentit perquè dura només 0,2 segons, i hi hem afegit cos perquè se senti a l\'aula. La gràfica sí que són les dades de LIGO.' },
  { who: LUCAS, q: 'Per què dieu que BICEP2 és «fals» si eren científics seriosos?', a: 'El que era fals és l\'anunci, no els científics. El senyal hi era, però venia de la pols de la Via Làctia. Ells mateixos ho van comprovar amb les dades del satèl·lit Planck i ho van publicar plegats el 2015.' },
  { who: AISSA, q: 'Les imatges dels forats negres són fotos?', a: 'No com les d\'un mòbil. Són reconstruccions fetes amb les ones de ràdio que van captar vuit telescopis. Falten dades, i es poden omplir de moltes maneres: per això quatre equips ho van fer per separat, sense parlar-se. El color és afegit, perquè la ràdio no en té.' },
  { who: AISSA, q: 'Què passa de debò quan creues l\'horitzó?', a: 'Segons la relativitat general, en aquell moment, res d\'especial: no hi ha cap paret i continues veient el cel, deformat. El que canvia és que ja no pots tornar. En un forat petit, les marees t\'haurien trencat molt abans; en un de gegant, no. Hi ha teories que diuen que a l\'horitzó sí que passaria alguna cosa, però no en tenim cap prova.' },
  { who: AISSA, q: 'El vostre forat negre és com els de veritat?', a: 'La llum està calculada amb les equacions de Schwarzschild, que descriuen un forat negre que no gira. Els de veritat segurament giren, i l\'ombra es deforma una mica. La forma del disc és física; la textura del gas és il·lustrativa, i ho diu l\'etiqueta.' },
  { who: ARAM, q: 'Què és exactament la dispersió d\'un FRB?', a: 'Els electrons lliures del gas de l\'espai frenen més les ones de freqüència baixa. El retard és proporcional a la quantitat d\'electrons que ha travessat l\'esclat. Si saps de quina galàxia ve, pots calcular quanta matèria hi ha entremig.' },
  { who: ARAM, q: 'Què són exactament els Little Red Dots?', a: 'Encara no se sap segur. Són objectes petits, vermells i molt brillants de l\'univers primitiu. Molts indicis apunten a forats negres que creixen dins d\'un embolcall de gas dens. El juny del 2026, la NASA va presentar l\'espectre més detallat fins ara, que hi encaixa. Però és un sol objecte i hi ha altres explicacions.' },
  { who: ARAM, q: 'I si el Webb ha trobat galàxies massa grans, no falla el Big Bang?', a: 'No. El Big Bang es recolza en proves independents, com el fons de microones o l\'expansió. El que no quadrava era quantes galàxies grans hi havia tan aviat. Un estudi del 2024 va veure que algunes semblaven més massives per la llum del seu forat negre. Encara se\'n veuen més de les previstes, però cap no trenca el model.' },
  { who: TOTS, q: 'Heu fet servir intel·ligència artificial? Les imatges són inventades?', a: 'La web s\'ha programat amb ajuda d\'IA, i cada dada s\'ha comprovat amb la seva font (és a VERIFICACION.md). No hi ha cap imatge generada que es faci passar per real: o és una foto amb el seu crèdit, o són dades, o és una simulació feta amb codi, i ho diu sempre l\'etiqueta de dalt a l\'esquerra.' },
];

export const CREDITS_ROLL = [
  { role: 'Una presentació de', names: ['Cultura Científica'] },
  { role: 'Capítol 1. Llunes amb oceans?', names: [PRESENTERS[0]] },
  { role: 'Capítol 2. Ones gravitacionals', names: [PRESENTERS[1]] },
  { role: 'Capítol 3. Les primeres fotos de forats negres', names: [PRESENTERS[2]] },
  { role: 'Capítol 4. Misteris actuals', names: [PRESENTERS[3]] },
];

// Fonts completes (també a AUDITORIA.md i GUIO.md, amb enllaços)
export const SOURCES = [
  { org: 'Europa', what: 'NASA, europa.nasa.gov · Kivelson et al., Science 289, 1340 (2000) · Levin et al. (Juno), Nature Astronomy (2025) · Villanueva et al., Science 381, 1305 (2023) · Trumbo i Brown, Science 381, 1308 (2023) · NASA, «Ingredients for Life» i «Evidence for an Ocean» (europa.nasa.gov) · NASA, Io (science.nasa.gov).' },
  { org: 'Encèlad', what: 'Porco et al., Science 311, 1393 (2006) · Thomas et al., Icarus 264, 37 (2016), arXiv:1509.07555 · Postberg et al., Nature 618, 489 (2023).' },
  { org: 'Tità', what: 'ESA/NASA Huygens (2005) · Iess et al., Science 337, 457 (2012) · Petricca et al., Nature 648, 556 (2025).' },
  { org: 'Missions', what: 'NASA: Europa Clipper (assistència a la Terra, 3/12/2026; Júpiter, abril de 2030) · Dragonfly (llançament, no abans del juliol de 2028).' },
  { org: 'Ones', what: 'Ashby, Living Rev. Relativ. 6, 1 (2003) · Abbott et al., PRL 116, 061102 (2016) · PRL 119, 161101 (2017) i ApJL 848, L13 (2017) · Weber, PRL 22, 1320 (1969) · Aguiar (2010), arXiv:1009.1138 · Hulse i Taylor, ApJ 195, L51 (1975) · Weisberg i Taylor (2005), arXiv:astro-ph/0407149 · BICEP2/Keck i Planck, PRL 114, 101301 (2015) · NANOGrav, ApJL 951, L8 i L11 (2023) · LVK, GWTC-6.0, arXiv:2612.29073 (2026) · Nobel 1993 i 2017, nobelprize.org · Watson et al., Nature (2019), doi:10.1038/s41586-019-1676-3: estronci a GW170817 · LIGO Caltech, «LIGO’s Interferometer» i «LIGO Detectors».' },
  { org: 'Dades', what: 'Senyal de GW150914 i masses de 350 fusions (GWTC-1 a GWTC-6.0): Gravitational Wave Open Science Center, gwosc.org, doi:10.7935/K5MW2F23 (CC BY 4.0). LIGO Laboratory i LIGO Scientific Collaboration.' },
  { org: 'EHT', what: 'EHT Collaboration, ApJL 875, L1–L6 (2019) · ApJL 930, L12 (2022) · ESO eso1907 i eso2208 · EHT, M87* 2018, A&A 681, A79 (2024) · Dahale et al. (EHT), arXiv:2505.10333 (imatge de 2018, CC BY 4.0) · EHT, M87* 2017–2021, arXiv:2509.24593 (2025).' },
  { org: 'FRB', what: 'Lorimer et al., Science 318, 777 (2007) · CHIME/FRB, Nature 587, 54 (2020) · CHIME/FRB, segon catàleg, arXiv:2601.09399 (2026) · Bochenek et al. (STARE2), Nature 587, 59 (2020) · Petroff et al., MNRAS 451, 3933 (2015) · CHIME/FRB, FRB 20250316A, ApJL 989 (2025), arXiv:2506.19006 · Macquart et al., Nature (2020), doi:10.1038/s41586-020-2300-2: cens de barions amb FRB.' },
  { org: 'JWST', what: 'Matthee et al., ApJ 963, 129 (2024) · Naidu et al., arXiv:2503.16596 (2025) · de Graaff et al., arXiv:2511.21820 (2025) · NASA, «Strongest Evidence Yet for Black Hole Stars» (juny de 2026) · Chworowsky et al., arXiv:2311.14804 (2024) · NASA, «Early Galaxies Weren\'t Too Big for Their Britches» (agost de 2024) · NASA, Webb FAQ (science.nasa.gov/mission/webb/webb-faqs) · ESA/Webb, «Spectroscopy with Webb» · Foto del telescopi: NASA/Chris Gunn (ESA/Webb weic2201a).' },
  { org: 'ORCs', what: 'Norris et al., PASA 38, e003 (2021) · Norris et al., MNRAS 513, 1300 (2022) · Coil et al., Nature 625, 459 (2024).' },
  { org: 'Forat negre', what: 'Luminet, A&A 75, 228 (1979) · James, von Tunzelmann, Franklin i Thorne, Class. Quantum Grav. 32, 065001 (2015) · NASA Goddard, «Black hole plunge» (Schnittman i Powell, 2024) · Novikov i Thorne (1973); Page i Thorne, ApJ 191, 499 (1974) · NASA, «Black Hole Types» i «Black Hole Basics» (science.nasa.gov) · mètode de taules inspirat en E. Bruneton, «Real-time High-Quality Rendering of Non-Rotating Black Holes» (2020).' },
  { org: 'So', what: 'Sonificació del cúmul de Perseu: NASA/CXC/SAO, K. Arcand, M. Russo i A. Santaguida (SYSTEM Sounds), 2022. Sense copyright reclamat (Chandra, política d\'ús).' },
  { org: 'Planck', what: 'ESA i Planck Collaboration: mapa SMICA del fons de microones (PR3, 2018), via IRSA/IPAC · Planck 2018 VI, A&A 641, A6 (2020): edat de l\'univers, 13.787 ± 20 milions d\'anys.' },
];

export const ROLL_END = 'Segells: fet provat · hipòtesi · especulació · fals. Etiquetes: imatge real · reconstrucció a partir de dades · simulació · metàfora. Les naus, la malla de l\'espai-temps i els models 3D són recreacions.';
