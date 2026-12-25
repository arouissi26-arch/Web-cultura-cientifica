// ─────────────────────────────────────────────────────────────
//  ÚLTIMA HORA: tots els textos visibles i el guió, en català.
//  Edita aquest fitxer per canviar noms, frases, dades o el guió.
//  Cada xifra té la font a `src` (curta, a pantalla) i a SOURCES (completa).
// ─────────────────────────────────────────────────────────────

export const PRESENTERS = ['[Nom 1]', '[Nom 2]', '[Nom 3]', '[Nom 4]'];

export const META = {
  title: 'ÚLTIMA HORA',
  subtitle: 'Descobriments del cosmos',
  course: 'Cultura Científica',
  start: 'Prem per començar',
  startHint: 'Clic o Enter. Activa el so. Tecla P: vista del presentador.',
  presentMode: 'Mode presentació: la introducció es reproduirà sencera. Clic o Enter per començar.',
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
  fet: { label: 'Fet provat', desc: 'Mesurat i replicat.' },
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
//  claims: frases amb el seu segell { l: 'fet'|'hip'|'esp'|'fals'|null, t: 'text' }
//  img:    tipus de la imatge 3D que es veu { k: 'real'|'dades'|'sim'|'fant', t: 'detall' }
//  imgSeq: seqüència de tipus d'imatge dins el beat (es canvia amb el paràmetre P.seq)
//  media:  fotos reals (src/content/media.js) · wipe: barrid recreació ↔ imatge real
//  src:    font curta a pantalla · say: guió (el que diu el presentador) · who · sec: temps objectiu (s)
// ─────────────────────────────────────────────────────────────
export const BEATS = [
  {
    id: 'titol', chapter: -1, layout: 'title', who: 'Tots', sec: 42,
    big: 'ÚLTIMA HORA', small: 'Descobriments del cosmos',
    img: { k: 'sim', t: 'Júpiter i Saturn mai no es veuen així de junts' },
    say: '(Introducció de 40 segons: no parleu. Deixeu que passin els titulars i els flaixos; cada imatge porta la seva etiqueta.)',
  },
  {
    id: 'credits', chapter: -1, layout: 'credits', who: PRESENTERS[0], sec: 20,
    kicker: 'Una presentació de Cultura Científica',
    names: PRESENTERS,
    img: { k: 'sim', t: 'Mapes reals, no a escala' },
    say: 'Bon dia a tothom. Som [Nom 1], [Nom 2], [Nom 3] i [Nom 4]. Avui us expliquem quatre notícies de l\'univers que encara són d\'última hora: algunes s\'han publicat aquest mateix any.',
  },
  {
    id: 'llegenda', chapter: -1, layout: 'legend', who: PRESENTERS[0], sec: 39,
    big: 'Com llegir aquesta presentació',
    say: 'Una regla del joc: no tot el que surt a les notícies és igual de segur. Cada frase porta un segell. Fet provat, el cercle ple: mesurat i comprovat per altres equips. Hipòtesi, el mig cercle: encaixa amb les dades, però no està confirmada. Especulació, el cercle buit: és possible, però cap dada no la recolza. I fals, la creu: s\'ha demostrat que no és cert. A dalt a l\'esquerra veureu què és la imatge: foto real, calculada a partir de dades, simulació o metàfora.',
  },

  // ── CAPÍTOL 1 ───────────────────────────────────────────
  {
    id: 'c1', chapter: 0, layout: 'card', who: PRESENTERS[0], sec: 6,
    img: { k: 'sim', t: 'Mapes reals, no a escala' },
    say: 'Primera notícia, amb interrogant: hi ha llunes amb oceans?',
  },
  {
    id: 'europa', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 31,
    kicker: 'Europa, lluna de Júpiter',
    big: 'Una lluna coberta de gel.',
    claims: [
      { l: 'fet', t: 'Gel d\'aigua, amb esquerdes de centenars de quilòmetres.' },
      { l: 'fet', t: 'Gairebé no té cràters: és una superfície jove.' },
    ],
    src: 'NASA · Galileo i Voyager',
    img: { k: 'sim', t: 'Mapa i foto reals. Relleu estimat' },
    wipe: { media: 'europa-galileo', a: '', b: 'Galileo' },
    say: 'Això és Europa, una lluna de Júpiter una mica més petita que la nostra. Aquesta esfera és una recreació en 3D, però la pell és real: són els mapes i les fotos de les sondes Voyager i Galileo. I aquesta n\'és la foto original, sense retocar. Tota la superfície és gel d\'aigua, ple d\'esquerdes vermelloses de centenars de quilòmetres. Això és un fet provat.',
  },
  {
    id: 'europa-tall', chapter: 0, layout: 'callouts', who: PRESENTERS[0], sec: 38,
    big: 'Sota el gel, probablement un oceà.',
    claims: [
      { l: 'hip', t: 'La pista: el camp magnètic de Júpiter la fa respondre, com faria aigua salada.' },
    ],
    src: 'Kivelson et al., Science (2000) · NASA · Juno (2025)',
    img: { k: 'sim', t: 'Camp esquemàtic. Gruixos no a escala' },
    labels: ['Gel: 15–30 km', 'Oceà: 60–150 km', 'Roca', 'Ferro'],
    say: 'Si la tallem com una taronja, els models diuen que hi trobaríem això: una closca de gel d\'entre 15 i 30 quilòmetres, i a sota un oceà d\'aigua salada de fins a 150 quilòmetres de fondària. Fixeu-vos en el segell: és una hipòtesi. Encaixa molt bé amb les dades, sobretot amb el camp magnètic que va mesurar la sonda Galileo. Però ningú no ha vist mai aquest oceà directament. Si existeix, tindria el doble d\'aigua que tots els oceans de la Terra junts.',
  },
  {
    id: 'marees', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 37,
    kicker: 'Per què no es glaça?',
    big: 'Júpiter l\'estira i l\'arronsa.',
    claims: [
      { l: 'fet', t: 'A Io, la lluna veïna, aquesta calor fa centenars de volcans.' },
      { l: 'hip', t: 'A Europa, mantindria l\'oceà líquid.' },
    ],
    src: 'NASA, europa.nasa.gov («Ingredients for Life») · NASA, Io',
    img: { k: 'fant', t: 'L\'estirament està exagerat milers de vegades' },
    say: 'Però si Europa és tan lluny del Sol, per què aquesta aigua no es glaça? Per Júpiter. A cada volta, la seva gravetat estira la lluna i l\'afluixa, i aquest estira-i-arronsa l\'escalfa per dins, com un clip que doblegueu moltes vegades. A Io, la lluna groga, aquesta calor fa centenars de volcans: a la vora en veieu els plomalls. A Europa, els models diuen que basta per mantenir l\'oceà líquid: hipòtesi. I per què hi busquem vida? Perquè la vida que coneixem necessita aigua líquida, química i energia.',
  },
  {
    id: 'europa-co2', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 27,
    kicker: 'Última hora, 2023',
    big: 'El Webb hi troba diòxid de carboni.',
    claims: [
      { l: 'fet', t: 'Cada molècula deixa la seva empremta en la llum.' },
      { l: 'hip', t: 'Probablement ve de l\'oceà de sota.' },
    ],
    src: 'Villanueva et al. i Trumbo i Brown, Science (2023) · ESA/Webb',
    labels: ['Webb', 'Hi falta llum: CO₂'],
    img: { k: 'sim', t: 'Mapa real. Espectre esquemàtic, en colors falsos' },
    say: 'El 2023, el telescopi James Webb hi va detectar diòxid de carboni, en una zona de gel jove. Com, des de tan lluny? Descompon la llum en colors, i cada molècula s\'hi «menja» uns colors concrets: és la seva empremta dactilar. Que hi ha CO₂ és un fet. Que vingui de l\'oceà de sota, de moment, una hipòtesi.',
  },
  {
    id: 'encelad', chapter: 0, layout: 'line', pos: 'tl', who: PRESENTERS[0], sec: 28,
    kicker: 'Encèlad, lluna de Saturn',
    big: 'Es balanceja massa: hi ha un oceà.',
    claims: [
      { l: 'fet', t: 'Amb el gel enganxat, gairebé no es mouria.' },
    ],
    src: 'Thomas et al., Icarus (2016) · Cassini',
    img: { k: 'sim', t: 'Mapa real, relleu estimat. Balanceig exagerat 60 vegades' },
    labels: ['Gel enganxat', 'Gel que sura'],
    say: 'Ara anem fins a Saturn. Aquesta boleta és Encèlad, una lluna de només 500 quilòmetres: més o menys la distància de Barcelona a Madrid. La sonda Cassini va mesurar que, quan gira, es balanceja massa. I això només s\'explica si la closca de gel no està enganxada a la roca, sinó que sura sobre un oceà global. Aquí sí: fet provat.',
  },
  {
    id: 'gueisers', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 29,
    kicker: 'Pol sud d\'Encèlad',
    big: 'Dispara aigua a l\'espai.',
    claims: [
      { l: 'fet', t: 'Cassini va travessar els dolls i en va tastar els grans.' },
    ],
    detector: ['Aigua', 'Sals', 'Orgànics', 'Fosfats (2023)'],
    src: 'Porco et al., Science (2006) · Postberg et al., Nature (2023)',
    media: ['enceladus-geysers'],
    img: { k: 'sim', t: 'Mapa i nau de la NASA. Dolls recreats, no a escala' },
    say: 'I a més, aquest oceà s\'escapa. Pel pol sud surten guèisers que llancen aigua a l\'espai; a sota en teniu la foto real. I mireu qui passa: la sonda Cassini, que els va travessar i en va tastar els grans. Primer, aigua. Després, sals, com les del mar. Després, molècules orgàniques. I el 2023, repassant aquelles dades, fosfats: una peça del nostre ADN. Tot això està mesurat.',
  },
  {
    id: 'mite-vida', chapter: 0, layout: 'myth', who: PRESENTERS[0], sec: 28,
    kicker: 'Fet o mite?',
    big: '«Ja s\'ha trobat vida a Europa o a Encèlad.»',
    claims: [
      { l: 'fals', t: 'Hi ha ingredients, però cap ésser viu.' },
      { l: 'esp', t: 'Que n\'hi hagi, avui, és especulació.' },
    ],
    src: 'NASA · ESA',
    img: { k: 'sim', t: 'Encèlad, amb el mapa real de Cassini' },
    say: 'I ara, una pregunta per a vosaltres: fet o mite? «Ja s\'ha trobat vida a Europa o a Encèlad.» Aixequeu la mà si creieu que és veritat… Doncs és fals. Tenim ingredients, però cap ésser viu. Que n\'hi hagi és, ara com ara, una especulació: no es pot descartar, però cap dada no ho demostra.',
  },
  {
    id: 'tita', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 16,
    kicker: 'Tità, lluna de Saturn',
    big: 'Què hi ha sota la boira?',
    claims: [
      { l: 'fet', t: 'Rius, llacs i mars. Però de metà líquid, a −179 °C.' },
    ],
    src: 'NASA/ESA, Cassini-Huygens',
    img: { k: 'sim', t: 'Boira recreada; a sota, el mapa infraroig real' },
    say: 'L\'última lluna, Tità, és la més estranya. A simple vista només hi veiem boira; amb infraroig, apareix el terra. Té rius, llacs i mars, però no d\'aigua: de metà líquid, a 179 graus sota zero. I nosaltres hi hem aterrat.',
  },
  {
    id: 'huygens', chapter: 0, layout: 'line', pos: 'tl', who: PRESENTERS[0], sec: 24,
    kicker: '14 de gener de 2005',
    big: 'La Huygens toca terra.',
    claims: [
      { l: 'fet', t: 'Les «pedres» són de gel d\'aigua.' },
      { l: 'hip', t: 'Oceà a sota? El 2025 es va posar en dubte.' },
    ],
    src: 'ESA/NASA · Iess et al., Science (2012) · Petricca et al., Nature (2025)',
    imgSeq: [
      { k: 'sim', t: 'Descens recreat, temps comprimit' },
      { k: 'real', t: 'El terra de Tità. Color aproximat' },
    ],
    say: 'El 2005, la sonda Huygens es va deixar caure: dues hores i mitja en paracaigudes, enmig de la boira, fins a tocar terra. (Deixeu que aterri.) I aquesta foto és real: el terra de Tità. Les pedres són de gel d\'aigua, dures com la roca. A sota hi ha un oceà? El 2012 es va proposar; un estudi del 2025 diu que potser només és fang de gel. Hipòtesi en revisió.',
  },
  {
    id: 'clipper', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 27,
    kicker: 'Última hora: Europa Clipper',
    big: 'Arribarà a Júpiter l\'11 d\'abril de 2030.',
    claims: [
      { l: null, t: 'El 3 de desembre va passar arran de la Terra per agafar impuls.' },
    ],
    src: 'NASA (desembre de 2026)',
    labels: ['Europa Clipper', 'Júpiter'],
    media: ['clipper-chamber'],
    img: { k: 'sim', t: 'Trajectòria esquemàtica, no a escala' },
    say: 'Per sortir de dubtes, ja hi ha naus en camí. Europa Clipper va sortir l\'octubre de 2024; el 3 de desembre va passar a prop de la Terra per agafar impuls, i arribarà a Júpiter el 2030. I el 2028 sortirà Dragonfly, un helicòpter de la NASA que volarà per Tità. Ara, [Nom 2] us explicarà com s\'escolta l\'univers.',
  },

  // ── CAPÍTOL 2 ───────────────────────────────────────────
  {
    id: 'c2', chapter: 1, layout: 'card', who: PRESENTERS[1], sec: 6,
    img: { k: 'fant', t: 'La malla representa l\'espai-temps' },
    say: 'Segona notícia: per primera vegada, hem sentit vibrar l\'espai.',
  },
  {
    id: 'espaitemps', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 27,
    kicker: 'Albert Einstein, 1915–1916',
    big: 'La massa corba l\'espai-temps.',
    claims: [
      { l: 'fet', t: 'Fins i tot el GPS ho ha de tenir en compte.' },
      { l: 'fet', t: 'Dues masses que giren de pressa fan ones gravitacionals.' },
    ],
    src: 'Einstein (1916) · Abbott et al., PRL (2016)',
    img: { k: 'fant', t: 'L\'espai-temps no és una làmina elàstica' },
    say: 'Fa més de cent anys, Einstein va dir que la massa corba l\'espai i el temps, i que dues masses enormes girant molt de pressa fan onades: les ones gravitacionals. Ho dibuixem com una malla que s\'enfonsa, però mireu l\'etiqueta: és una metàfora. L\'espai no és un llit elàstic, i no hi ha cap «a sota» on enfonsar-se.',
  },
  {
    id: 'hulse', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 26,
    kicker: '1974: el púlsar de Hulse i Taylor',
    big: 'La primera prova, indirecta.',
    claims: [
      { l: 'fet', t: 'Dues estrelles de neutrons s\'acosten tal com va predir Einstein: perden energia en ones.' },
    ],
    src: 'Hulse i Taylor, ApJ (1975) · Weisberg i Taylor (2005) · Nobel de 1993',
    labels: ['Púlsar', 'Companya'],
    img: { k: 'sim', t: 'Òrbita real; mides i ritme, exagerats' },
    say: 'El 1974, Hulse i Taylor van trobar dues estrelles de neutrons que giren l\'una al voltant de l\'altra. Una és un púlsar: un far que ens apunta 17 vegades per segon. Cronometrant-lo durant anys es va veure que l\'òrbita s\'encongeix, uns tres mil·límetres per volta: just el que prediu Einstein si perden energia en ones. Però era una prova indirecta: les ones encara no s\'havien detectat.',
  },
  {
    id: 'ligo', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 41,
    kicker: 'LIGO: com funciona',
    big: 'Llum contra llum.',
    claims: [
      { l: 'fet', t: 'En calma, les dues llums s\'anul·len. Si passa una ona, el detector s\'encén.' },
    ],
    labels: ['Làser', 'Mirall', 'Braç de 4 km', 'Detector'],
    src: 'LIGO Caltech · Abbott et al., PRL (2016)',
    img: { k: 'sim', t: 'Moviment molt exagerat. El làser real és infraroig' },
    say: 'Llavors, com es detecten de debò? Amb LIGO, als Estats Units, i aquest és l\'esquema. Un làser es divideix en dos camins perpendiculars de 4 quilòmetres. Cada feix rebota en un mirall de 40 quilos i torna. Quan les dues llums es tornen a trobar, s\'anul·len: el detector queda a les fosques. Però quan passa una ona gravitacional, un braç s\'allarga i l\'altre s\'escurça. Les llums ja no encaixen… i el detector s\'encén. El moviment està exageradíssim, i el làser real és infraroig: aquí el pintem de vermell.',
  },
  {
    id: 'fusio', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 30,
    kicker: 'GW150914',
    big: '14 de setembre de 2015.',
    claims: [
      { l: 'fet', t: 'Dos forats negres xoquen. El senyal puja de 35 a 250 Hz en 0,2 s.' },
      { l: null, t: 'Aquí sona alentit.' },
    ],
    src: 'Abbott et al., PRL 116, 061102 (2016)',
    imgSeq: [
      { k: 'sim', t: 'Simulació de la fusió i del senyal' },
      { k: 'dades', t: 'Dades reals de LIGO Hanford (GWOSC)' },
    ],
    say: 'I el 14 de setembre de 2015, va passar. Escolteu: aquest so és el senyal, alentit perquè l\'oïda el pugui sentir. Dos forats negres que giren cada cop més de pressa i xoquen. La línia blanca és la simulació que fan els ordinadors amb les equacions d\'Einstein. I ara, a sobre, en taronja, les dades reals que va registrar el detector de Hanford. Encaixen.',
  },
  {
    id: 'dades', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 45,
    kicker: 'Les dades reals',
    big: 'El mateix senyal, a 3.000 km.',
    claims: [
      { l: 'fet', t: 'Arriba als dos detectors amb 7 ms de diferència: no és soroll.' },
      { l: 'fet', t: 'Tres masses solars es van convertir en ones.' },
    ],
    src: 'GWOSC (CC BY 4.0) · Nobel de Física 2017',
    img: { k: 'dades', t: 'LIGO (GWOSC), entre 35 i 350 Hz' },
    say: 'Aquestes dades són públiques: el senyal dels dos detectors, separats per 3.000 quilòmetres. Per què dos? Perquè són tan sensibles que un camió o un terratrèmol en sacseja un; una ona de debò arriba als dos gairebé alhora. Livingston la va rebre 7 mil·lisegons abans que Hanford, i aquest retard diu d\'on venia. Eren dos forats negres de 36 i 29 sols que en van fer un de 62: les tres masses solars que falten es van convertir en ones. I els braços es van moure quatre-centes vegades menys que l\'amplada d\'un protó. Nobel de Física, 2017.',
  },
  {
    id: 'gw170817', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 31,
    kicker: '17 d\'agost de 2017',
    big: 'Ones i llum, alhora.',
    claims: [
      { l: 'fet', t: 'Dues estrelles de neutrons xoquen i fabriquen elements pesants, com l\'estronci.' },
    ],
    detector: ['Ones', 'Raigs gamma, 1,7 s després'],
    src: 'Abbott et al., PRL 119, 161101 (2017) · Watson et al., Nature (2019)',
    img: { k: 'sim', t: 'Dies comprimits en segons. Colors aproximats' },
    say: 'El 2017, una altra fita: el xoc de dues estrelles de neutrons. Primer van arribar les ones, i 1,7 segons després, un esclat de raigs gamma: per primer cop vam sentir i veure el mateix esdeveniment. I en aquella llum s\'hi va trobar estronci acabat de fer: aquests xocs fabriquen elements pesants. Potser fins i tot l\'or de les vostres joies, però això encara és una hipòtesi.',
  },
  {
    id: 'mites-ones', chapter: 1, layout: 'myth', who: PRESENTERS[1], sec: 30,
    kicker: 'Fet o mite?',
    big: '«Abans de LIGO ja n\'havien trobat.»',
    claims: [
      { l: 'fals', t: '1969, el cilindre de Weber: ningú no ho va repetir.' },
      { l: 'fals', t: '2014, BICEP2: era pols de la nostra galàxia.' },
    ],
    src: 'Weber, PRL (1969) · BICEP2/Keck i Planck, PRL 114, 101301 (2015)',
    img: { k: 'sim', t: 'Recreació: el cilindre de Weber i, al fons, pols' },
    say: 'Fet o mite: abans de LIGO, dues vegades es va anunciar que s\'havien detectat. El 1969, el físic Joseph Weber, amb un cilindre d\'alumini de més d\'una tona penjat d\'un cable. Ningú més no ho va poder repetir. I el 2014, el telescopi BICEP2, al Pol Sud, va dir que veia les del Big Bang: era pols de la nostra galàxia. Fals i fals. Però no és un fracàs: és la ciència corregint-se.',
  },
  {
    id: 'ones-avui', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 33,
    kicker: 'Última hora',
    big: 'La primera, el 2015. Ara, 490.',
    claims: [
      { l: 'fet', t: 'Cada parella és una fusió real.' },
      { l: 'hip', t: 'I un brunzit de fons, potser de forats negres gegants.' },
    ],
    labels: ['La primera', 'La més gran'],
    src: 'LVK, GWTC-6.0, arXiv:2612.29073 (2026) · NANOGrav, ApJL 951, L8 (2023)',
    img: { k: 'dades', t: 'Masses de 350 fusions (GWOSC). Posicions il·lustratives' },
    say: 'I per a què serveix tot això? És un sentit nou: dos forats negres que xoquen no fan llum, però ara els podem sentir. Aquesta del mig és la primera, del 2015. I aquestes són les altres: el catàleg d\'aquest desembre ja en recull 490. Cada parella que veieu és de debò, i la mida és la massa. I observant púlsars durant quinze anys s\'ha detectat un brunzit de fons, probablement de parelles de forats negres gegants: hipòtesi. Que el causin cordes còsmiques del Big Bang, especulació. [Nom 3], ens ensenyes els forats negres?',
  },

  // ── CAPÍTOL 3 ───────────────────────────────────────────
  {
    id: 'c3', chapter: 2, layout: 'card', who: PRESENTERS[2], sec: 10,
    img: { k: 'sim', t: 'La llum d\'una estrella, desviada per un forat negre' },
    say: 'Tercera notícia: hem fotografiat el que no es pot veure. (Deixeu un moment de silenci: la remor que sona és una sonificació real del forat negre del cúmul de Perseu, feta per la NASA amb dades del telescopi Chandra.) Mireu l\'estrella del fons: alguna cosa invisible la deforma i en fa un anell.',
    sound: 'Sonificació de dades reals: ones de pressió del forat negre del cúmul de Perseu, pujades 57 i 58 octaves (NASA/CXC/SAO, K. Arcand, SYSTEM Sounds)',
  },
  {
    id: 'que-es', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 26,
    kicker: 'Què és un forat negre?',
    big: 'Ni la llum en pot sortir.',
    claims: [
      { l: 'fet', t: 'Els estel·lars neixen quan s\'enfonsa el nucli d\'una estrella enorme.' },
      { l: null, t: 'L\'origen dels gegants encara s\'investiga.' },
    ],
    src: 'NASA, «Black Hole Types»',
    img: { k: 'sim', t: 'Esquemàtic: temps i mides no a escala' },
    say: 'Però, què és un forat negre? És tanta massa en tan poc espai que la gravetat no deixa escapar res, ni tan sols la llum. Neix quan mor una estrella d\'unes vint vegades la massa del Sol o més: el nucli s\'enfonsa sobre si mateix, la resta rebota i surt disparada, i al mig queda el forat. Això val per als petits: com es van formar els gegants, com el de M87, encara s\'investiga. Per fer-vos-en una idea: per convertir la Terra en un forat negre, l\'hauríem d\'esprémer fins a una bola de menys de dos centímetres.',
  },
  {
    id: 'disc', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 45,
    kicker: 'El gas que hi cau',
    big: 'No es veu. El que l\'envolta, sí.',
    claims: [
      { l: 'fet', t: 'El gas gira, s\'escalfa i brilla.' },
      { l: 'fet', t: 'El costat que ve cap a nosaltres brilla més.' },
    ],
    src: 'EHT Collaboration, ApJL 875, L5 (2019)',
    img: { k: 'sim', t: 'Física real, raig a raig. El raig de gas és il·lustratiu' },
    say: 'Un forat negre no emet llum. El que veiem és el gas que hi cau: gira, s\'escalfa moltíssim i brilla. Aquesta simulació està feta de debò: l\'ordinador segueix cada raig de llum amb les equacions d\'Einstein. Per això veieu el disc per sobre i per sota: la llum de la part de darrere es corba i ens arriba per dalt. Els anells prims són llum que ha fet una volta sencera al forat. I un costat brilla més perquè aquell gas ve cap a nosaltres a la meitat de la velocitat de la llum. (Si voleu, premeu O i gireu el forat negre amb el ratolí; fletxa dreta per continuar.)',
  },
  {
    id: 'caiguda', chapter: 2, layout: 'line', pos: 'c', who: PRESENTERS[2], sec: 38,
    kicker: 'Hem creuat l\'horitzó de successos',
    big: 'D\'aquí, ni la llum en surt.',
    claims: [
      { l: 'fet', t: 'L\'ombra que vèiem és unes 2,5 vegades més gran que l\'horitzó.' },
      { l: 'esp', t: 'Un túnel a un altre univers?' },
    ],
    src: 'EHT Collaboration, ApJL 875, L1 (2019) · NASA Goddard (2024)',
    img: { k: 'sim', t: 'El que veuria algú que cau. Temps comprimit' },
    say: '(Mentre caiem, no parleu.) Ara hi caiem. El cel de darrere s\'encongeix i la llum es torna blava, perquè caiem a una velocitat enorme. En creuar l\'horitzó de successos: negre i silenci. D\'aquí, ni la llum en surt. L\'ombra que vèiem des de fora era unes dues vegades i mitja més gran que l\'horitzó, perquè la gravetat desvia la llum del voltant. I a dins? Hi ha qui diu que un túnel cap a un altre univers: especulació, perquè des de fora no ho podrem observar mai.',
  },
  {
    id: 'silenci', chapter: 2, layout: 'void', who: PRESENTERS[2], sec: 6,
    img: { k: 'fant', t: '' },
    say: '(Silenci total. Compteu fins a tres mentalment i passeu al següent.)',
  },
  {
    id: 'eht', chapter: 2, layout: 'line', pos: 'tl', who: PRESENTERS[2], sec: 25,
    kicker: 'Event Horizon Telescope',
    big: 'Un telescopi de la mida de la Terra.',
    claims: [
      { l: 'fet', t: 'Moltes antenes en fan una. La Terra gira i omple forats.' },
    ],
    labels: ['Granada', 'Xile', 'Mèxic', 'Arizona', 'Hawaii'],
    src: 'EHT Collaboration, ApJL 875, L2 (2019)',
    img: { k: 'sim', t: 'Posicions reals. Antenes fora d\'escala. Càlcul simplificat' },
    say: 'I com se\'n fa una foto, d\'això? Caldria una antena de la mida de la Terra. No la tenim, així que se\'n fan servir moltes alhora, de Granada a Hawaii. Cada parella d\'antenes omple un punt del mirall, i com que la Terra gira, cada punt dibuixa un arc. Mireu la imatge: al principi és una taca, i a mesura que s\'omplen forats surt un anell. Amb aquesta vista llegiríeu un diari a Nova York des de París.',
  },
  {
    id: 'm87', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 40,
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
    say: 'Tornem a mirar-lo de cara. Així el veu la nostra simulació, amb tot detall. Però l\'EHT no té tanta resolució: el veuria així, borrós. I ara, la imatge de veritat: M87*, publicada el 2019. Té 6.500 milions de vegades la massa del Sol i és a 55 milions d\'anys llum. No és una foto de mòbil: és una reconstrucció a partir de dades de ràdio, i el taronja és afegit. Quatre equips la van calcular per separat, sense parlar-se, i tots van obtenir el mateix anell.',
  },
  {
    id: 'mites-fn', chapter: 2, layout: 'myth', who: PRESENTERS[2], sec: 23,
    kicker: 'Fet o mite?',
    big: '«Un forat negre ho aspira tot.»',
    claims: [
      { l: 'fals', t: 'De lluny atrau igual que una estrella de la mateixa massa.' },
    ],
    src: 'NASA · EHT',
    img: { k: 'dades', t: 'M87* (EHT). Color fals' },
    say: 'Un mite molt estès: «un forat negre ho aspira tot». Fals. Si el Sol es convertís en un forat negre de la mateixa massa, la Terra continuaria girant igual. Només és perillós si t\'hi acostes molt. I recordeu l\'altre mite: aquesta imatge no és una foto normal, és una reconstrucció.',
  },
  {
    id: 'sgra', chapter: 2, layout: 'compare', who: PRESENTERS[2], sec: 18,
    big: 'El nostre: Sagitari A*.',
    left: { name: 'M87*', lines: ['6.500 milions de sols', 'a 55 milions d\'anys llum'] },
    right: { name: 'Sagitari A*', lines: ['4 milions de sols', 'a 27.000 anys llum'] },
    claims: [
      { l: 'fet', t: 'Al cel es veuen gairebé iguals.' },
    ],
    src: 'EHT Collaboration, ApJL 930, L12 (2022)',
    img: { k: 'dades', t: 'EHT, 2019 i 2022. Color fals' },
    say: 'El 2022 van presentar el del centre de la nostra galàxia, Sagitari A*. És més de mil vegades menys massiu que M87*, però com que està moltíssim més a prop, al cel es veu gairebé de la mateixa mida.',
  },
  {
    id: 'eht-avui', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 21,
    kicker: 'Última hora',
    big: 'L\'anell torna a sortir. I canvia.',
    claims: [
      { l: 'fet', t: 'Surt igual el 2018 i el 2021: no era casualitat.' },
      { l: 'fet', t: 'El camp magnètic ha canviat de sentit.' },
    ],
    src: 'ESO eso2406 (2024) · EHT (setembre de 2025)',
    img: { k: 'dades', t: 'M87* (EHT, 2019). Color fals' },
    say: 'I les últimes notícies. L\'anell de M87* ha tornat a sortir el 2018 i el 2021: no era casualitat. I potser el nostre forat negre té un raig de gas amagat: hipòtesi. Per acabar, [Nom 4] ens porta als misteris que encara no tenen resposta.',
  },

  // ── CAPÍTOL 4 ───────────────────────────────────────────
  {
    id: 'c4', chapter: 3, layout: 'card', who: PRESENTERS[3], sec: 6,
    img: { k: 'sim', t: 'Recreació d\'un camp profund' },
    say: 'Última notícia: el que encara no entenem.',
  },
  {
    id: 'frb', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 42,
    kicker: 'FRB: esclats ràpids de ràdio',
    big: 'Un flaix de mil·lisegons.',
    claims: [
      { l: 'fet', t: 'El gas de l\'espai frena més les freqüències baixes.' },
      { l: 'fet', t: 'El retard diu quant gas hi ha.' },
    ],
    labels: ['Gas de l\'espai'],
    src: 'Lorimer et al., Science (2007) · CHIME/FRB, Nature 587, 54 (2020) · Macquart et al., Nature (2020)',
    img: { k: 'sim', t: 'Retard real de FRB 20200428. Colors falsos' },
    say: 'Els FRB són flaixos de ràdio de mil·lisegons; la majoria vénen d\'altres galàxies. Mireu i escolteu: no arriben tot de cop. Les freqüències baixes arriben més tard, perquè el gas de l\'espai les frena; en aquest esclat real del 2020, més de sis segons de retard. Com més retard, més gas ha travessat. I això els fa útils: el 2020, amb aquest retard, es va «pesar» la matèria ordinària que hi ha entre galàxies, que no es veia de cap altra manera. Hi era tota la que prediu el Big Bang.',
  },
  {
    id: 'magnetar', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 34,
    kicker: '28 d\'abril de 2020',
    big: 'Un va sortir d\'un magnetar.',
    claims: [
      { l: 'fet', t: 'Una estrella morta amb un camp magnètic descomunal.' },
      { l: 'hip', t: 'Molts FRB podrien venir d\'aquí.' },
    ],
    src: 'CHIME/FRB i STARE2, Nature (2020)',
    media: ['chime'],
    img: { k: 'sim', t: 'Línies de camp i esclat, alentits' },
    say: 'Què els produeix? El 28 d\'abril de 2020 vam tenir una pista: un magnetar de la nostra galàxia en va emetre un. Un magnetar és el que queda d\'una estrella morta, amb un camp magnètic fins a mil bilions de vegades el de la Terra. Que molts FRB vinguin de magnetars és una hipòtesi sòlida, però no ho explica tot. I les naus extraterrestres que es van proposar el 2017? Especulació, sense cap dada.',
  },
  {
    id: 'peryton', chapter: 3, layout: 'myth', who: PRESENTERS[3], sec: 24,
    kicker: 'Fet o mite?',
    big: '«Perytons: senyals misteriosos d\'un radiotelescopi.»',
    claims: [
      { l: 'fals', t: 'Era el microones de la cuina, quan l\'obrien abans d\'hora.' },
    ],
    src: 'Petroff et al., MNRAS 451, 3933 (2015)',
    img: { k: 'sim', t: 'Recreació. Senyal esquemàtic' },
    say: 'Fet o mite: durant anys, el radiotelescopi de Parkes, a Austràlia, va captar uns senyals estranys que s\'assemblaven als FRB, i els van anomenar perytons. Què eren? El microones de la cuina de l\'observatori, quan algú l\'obria abans que acabés. Això també és ciència: investigar fins al final, encara que faci riure.',
  },
  {
    id: 'webb', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 45,
    kicker: 'Per a què serveix el Webb?',
    big: 'Mirar lluny és mirar enrere.',
    claims: [
      { l: 'fet', t: 'Veiem les galàxies com eren fa milers de milions d\'anys.' },
      { l: 'fet', t: 'L\'espai n\'ha estirat la llum.' },
    ],
    src: 'NASA, Webb FAQ · ESA/Webb',
    labels: ['Surt blava', 'Arriba infraroja'],
    media: ['webb-mirror'],
    img: { k: 'sim', t: 'Ona i desplegament esquemàtics' },
    say: 'Abans del següent misteri: per a què serveix el James Webb? La llum triga a arribar, així que mirar lluny és mirar enrere en el temps. La llum de les primeres galàxies ha viatjat tant que l\'expansió de l\'univers l\'ha estirat fins a l\'infraroig, que no veiem. Per això el Webb mira en infraroig. Aquí el teniu, a terra: un mirall daurat de sis metres i mig. Ara és a un milió i mig de quilòmetres, i ha d\'estar a menys de 223 graus sota zero perquè la seva pròpia calor no tapi uns senyals tan febles.',
  },
  {
    id: 'lrd', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 40,
    kicker: 'Little Red Dots · James Webb',
    big: 'Punts vermells a l\'univers primitiu.',
    claims: [
      { l: 'fet', t: 'El Webb n\'ha trobat centenars.' },
      { l: 'hip', t: 'Potser són forats negres dins d\'una bola de gas densa.' },
    ],
    labels: ['Forat negre', 'Gas dens'],
    src: 'Matthee et al., ApJ (2024) · de Graaff et al. i Naidu et al. (2025)',
    imgSeq: [
      { k: 'sim', t: 'Recreació dels punts vermells' },
      { k: 'real', t: 'Webb (JADES), infraroig. Zoom ×16' },
      { k: 'sim', t: 'Tall imaginat de la hipòtesi, dins la foto real' },
    ],
    wipe: { media: 'jades', a: '', b: 'Webb (JADES)' },
    say: 'Aquesta és una imatge real del Webb, en infraroig: galàxies de quan l\'univers era un nadó. Fem zoom: cada pas, quatre vegades més a prop. El Webb hi ha trobat centenars de punts vermells, petits i molt brillants, que ningú esperava: els Little Red Dots. Aquest que marquem n\'és un candidat: per confirmar-ho cal l\'espectre. Què són? La hipòtesi més nova, del 2025, diu que són forats negres embolcallats en una bola de gas tan densa que sembla una estrella.',
  },
  {
    id: 'lrd-mites', chapter: 3, layout: 'myth', who: PRESENTERS[3], sec: 31,
    kicker: 'Fet o mite?',
    big: '«El James Webb ha refutat el Big Bang.»',
    claims: [
      { l: 'fals', t: 'Les dades hi encaixen. Es revisa com es van formar les primeres galàxies.' },
    ],
    src: 'Labbé et al., Nature (2023) · Space.com (2022)',
    media: ['webb-lrd'],
    img: { k: 'real', t: 'Webb: sis Little Red Dots. Infraroig' },
    say: 'Aquí en teniu sis de confirmats. I compte amb els titulars: el Webb no ha refutat el Big Bang. Fals: les dades hi encaixen; el que es revisa és com es van formar les primeres galàxies. I les «galàxies impossibles» del 2023, massa grans per a la seva edat? Bona part de la seva llum sembla venir d\'un forat negre: el problema s\'ha fet molt més petit.',
  },
  {
    id: 'orc', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 30,
    kicker: 'ORC: cercles de ràdio estranys',
    big: 'No són anells: són bombolles.',
    claims: [
      { l: 'fet', t: 'Només es veuen en ràdio. Descoberts el 2019 amb ASKAP.' },
      { l: 'hip', t: 'Podrien ser ones de xoc de galàxies.' },
    ],
    src: 'Norris et al., PASA (2021) · Coil et al., Nature (2024)',
    img: { k: 'sim', t: 'Closca buida, oberta per veure-hi. Colors falsos' },
    say: 'I l\'últim misteri: els ORC, uns cercles de ràdio enormes, d\'un milió d\'anys llum. Compte: no els va descobrir el Webb, sinó un radiotelescopi australià, ASKAP, el 2019, i només es veuen en ràdio. La hipòtesi principal és que són ones de xoc, de vents de galàxies o del xoc de dos forats negres gegants. I els forats de cuc que potser heu llegit? Especulació.',
  },
  {
    id: 'vora', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 25,
    kicker: 'Fins a la vora',
    big: 'L\'univers que podem veure.',
    claims: [
      { l: 'fet', t: 'La paret és la llum més antiga: té 13.800 milions d\'anys.' },
      { l: null, t: 'No és una vora: només fins on hi veiem.' },
    ],
    src: 'ESA i Planck Collaboration, A&A 641, A6 (2020)',
    img: { k: 'dades', t: 'Fons de microones (Planck, ESA)' },
    say: 'Ens allunyem. Passem el camp profund del Webb fins a la llum més antiga que existeix: el fons de microones, de fa 13.800 milions d\'anys. Aquest mapa és real, del satèl·lit Planck. Però l\'esfera és una fantasia: no hi ha un «fora» de l\'univers, només la part que podem veure. I ara, tornem a casa.',
  },
  {
    id: 'tornada', chapter: 3, layout: 'void', who: PRESENTERS[3], sec: 10,
    img: { k: 'sim', t: 'Les mateixes simulacions, en ordre invers' },
    say: '(No parleu: deixeu que el viatge de tornada soni. Dura deu segons.)',
  },
  {
    id: 'terra', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 16,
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
    say: '(Deixeu dos segons de silenci.) Aquesta foto és real. La va fer la Voyager 1 el 1990, des de 6.000 milions de quilòmetres. I aquest punt blau, que no arriba ni a un píxel, és la Terra. Som aquí. Tots.',
  },
  {
    id: 'outro', chapter: 4, layout: 'outro', who: 'Tots', sec: 8,
    big: 'Com més lluny mirem… més preguntes trobem.',
    question: 'Preguntes?',
    img: { k: 'fant', t: 'Decoració: camp d\'estrelles' },
    say: 'Com més lluny mirem, més preguntes trobem. Moltes gràcies. Teniu preguntes? (Deixeu aquesta pantalla quieta tota l\'estona que calgui.)',
  },
  {
    id: 'roll', chapter: 4, layout: 'roll', who: 'Tots', sec: 0,
    img: { k: 'fant', t: '' },
    say: '(Crèdits i fonts: ensenyeu-los si el professor ho demana, o al final del torn de preguntes.)',
  },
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
  { org: 'Encèlad', what: 'Porco et al., Science 311, 1393 (2006) · Thomas et al., Icarus 264, 37 (2016) · Postberg et al., Nature 618, 489 (2023).' },
  { org: 'Tità', what: 'ESA/NASA Huygens (2005) · Iess et al., Science 337, 457 (2012) · Petricca et al., Nature 648, 556 (2025).' },
  { org: 'Missions', what: 'NASA: Europa Clipper (assistència a la Terra, 3/12/2026; Júpiter, 11/4/2030) · Dragonfly (llançament, juliol de 2028).' },
  { org: 'Ones', what: 'Abbott et al., PRL 116, 061102 (2016) · PRL 119, 161101 (2017) · Weber, PRL 22, 1320 (1969) · Hulse i Taylor, ApJ 195, L51 (1975) · Weisberg i Taylor (2005), arXiv:astro-ph/0407149 · BICEP2/Keck i Planck, PRL 114, 101301 (2015) · NANOGrav, ApJL 951, L8 i L11 (2023) · LVK, GWTC-4.0, arXiv:2508.18080 (2025) · Nobel 1993 i 2017, nobelprize.org · Watson et al., Nature (2019), doi:10.1038/s41586-019-1676-3: estronci a GW170817 · LIGO Caltech, «LIGO’s Interferometer» i «LIGO Detectors».' },
  { org: 'Dades', what: 'Senyal de GW150914: Gravitational Wave Open Science Center, gwosc.org, doi:10.7935/K5MW2F23 (CC BY 4.0). LIGO Laboratory i LIGO Scientific Collaboration.' },
  { org: 'EHT', what: 'EHT Collaboration, ApJL 875, L1–L6 (2019) · ApJL 930, L12 (2022) · ESO eso1907 i eso2406 (2024) · EHT, M87* 2021 (setembre de 2025).' },
  { org: 'FRB', what: 'Lorimer et al., Science 318, 777 (2007) · CHIME/FRB, Nature 587, 54 (2020) · CHIME/FRB, segon catàleg, arXiv:2601.09399 (2026) · Bochenek et al. (STARE2), Nature 587, 59 (2020) · Petroff et al., MNRAS 451, 3933 (2015) · Lingam i Loeb, ApJL 837, L23 (2017) · Macquart et al., Nature (2020), doi:10.1038/s41586-020-2300-2: cens de barions amb FRB.' },
  { org: 'JWST', what: 'Labbé et al., Nature 616, 266 (2023) · Matthee et al., ApJ 963, 129 (2024) · de Graaff et al. (2025) · Naidu et al., arXiv:2511.21820 (2025) · NASA, Webb FAQ (science.nasa.gov/mission/webb/webb-faqs) · ESA/Webb, «Spectroscopy with Webb» · Foto del telescopi: NASA/Chris Gunn (ESA/Webb weic2201a).' },
  { org: 'ORCs', what: 'Norris et al., PASA 38, e003 (2021) · Norris et al., MNRAS 513, 1300 (2022) · Coil et al., Nature 625, 459 (2024).' },
  { org: 'Forat negre', what: 'Luminet, A&A 75, 228 (1979) · James, von Tunzelmann, Franklin i Thorne, Class. Quantum Grav. 32, 065001 (2015) · NASA Goddard, «Black hole plunge» (Schnittman i Powell, 2024) · Novikov i Thorne (1973); Page i Thorne, ApJ 191, 499 (1974) · NASA, «Black Hole Types» (science.nasa.gov).' },
  { org: 'So', what: 'Sonificació del cúmul de Perseu: NASA/CXC/SAO, K. Arcand, M. Russo i A. Santaguida (SYSTEM Sounds), 2022. Sense copyright reclamat (Chandra, política d\'ús).' },
  { org: 'Planck', what: 'ESA i Planck Collaboration: mapa SMICA del fons de microones (PR3, 2018), via IRSA/IPAC · Planck 2018 VI, A&A 641, A6 (2020): edat de l\'univers, 13.787 ± 20 milions d\'anys.' },
];

export const ROLL_END = 'Segells: fet provat · hipòtesi · especulació · fals. Etiquetes: imatge real · reconstrucció a partir de dades · simulació · metàfora. Les naus, la malla de l\'espai-temps i els models 3D són recreacions.';
