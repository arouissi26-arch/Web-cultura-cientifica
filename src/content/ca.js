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
  fet: { label: 'Fet provat', desc: 'Mesurat, publicat i replicat.' },
  hip: { label: 'Hipòtesi plausible', desc: 'Encaixa amb les dades, però encara no està confirmat.' },
  esp: { label: 'Especulació', desc: 'Possible, però cap dada no ho recolza.' },
  fals: { label: 'Fals', desc: 'Es va dir o encara circula, i s\'ha demostrat que no és cert.' },
};

// ── Tipus d'imatge (criteri 4) ─────────────────────────────
export const IMAGE_KINDS = {
  real: { label: 'Imatge real', desc: 'Fotografia feta per un instrument.' },
  dades: { label: 'Reconstrucció a partir de dades', desc: 'Imatge o gràfic calculat a partir de mesures reals.' },
  sim: { label: 'Simulació / recreació', desc: 'Feta per ordinador amb la física coneguda. Plausible, no fotografiada.' },
  fant: { label: 'Fantasia / metàfora', desc: 'Decoració o comparació per entendre-ho. No és així a la realitat.' },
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
    img: { k: 'sim', t: 'Recreació 3D. Júpiter i Saturn mai no es veuen així de junts' },
    say: '(Introducció de 40 segons: no parleu. Deixeu que passin els titulars i els flaixos; cada imatge porta la seva etiqueta.)',
  },
  {
    id: 'credits', chapter: -1, layout: 'credits', who: PRESENTERS[0], sec: 20,
    kicker: 'Una presentació de Cultura Científica',
    names: PRESENTERS,
    img: { k: 'sim', t: 'Recreació 3D amb la textura real de Júpiter (NASA)' },
    say: 'Bon dia a tothom. Som [Nom 1], [Nom 2], [Nom 3] i [Nom 4]. Avui us expliquem quatre notícies de l\'univers que encara són d\'última hora: algunes s\'han publicat aquest mateix any.',
  },
  {
    id: 'llegenda', chapter: -1, layout: 'legend', who: PRESENTERS[0], sec: 42,
    big: 'Com llegir aquesta presentació',
    say: 'Abans de començar, una regla del joc: no tot el que surt a les notícies és igual de segur. Cada frase porta un segell. Fet provat, el cercle ple: mesurat i comprovat per altres equips. Hipòtesi, el mig cercle: encaixa amb les dades, però no està confirmada. Especulació, el cercle buit: és possible, però cap dada no la recolza. I fals, la creu: es va dir, i s\'ha demostrat que no és cert. A dalt a l\'esquerra veureu què és la imatge: foto real, reconstrucció a partir de dades, simulació o metàfora.',
  },

  // ── CAPÍTOL 1 ───────────────────────────────────────────
  {
    id: 'c1', chapter: 0, layout: 'card', who: PRESENTERS[0], sec: 6,
    img: { k: 'sim', t: 'Il·lustració. No a escala: Júpiter, Europa i Saturn no estan junts' },
    say: 'Primera notícia, amb interrogant: hi ha llunes amb oceans?',
  },
  {
    id: 'europa', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 31,
    kicker: 'Europa, lluna de Júpiter',
    big: 'Una lluna coberta de gel.',
    claims: [{ l: 'fet', t: 'La superfície és gel d\'aigua, plena d\'esquerdes vermelloses de centenars de quilòmetres.' }],
    src: 'NASA · Galileo i Voyager',
    img: { k: 'sim', t: 'Recreació 3D amb el mapa real de Galileo i Voyager (USGS)' },
    wipe: { media: 'europa-galileo', a: 'Recreació 3D', b: 'Imatge real · Galileo' },
    say: 'Això és Europa, una lluna de Júpiter una mica més petita que la nostra. Aquesta esfera és una recreació en 3D, però la pell és el mapa real que van fer les sondes Voyager i Galileo. I ara compareu-la amb la foto de veritat, de la sonda Galileo: encaixen. Tota la superfície és gel d\'aigua, ple d\'esquerdes vermelloses de centenars de quilòmetres. Això és un fet provat.',
  },
  {
    id: 'europa-tall', chapter: 0, layout: 'callouts', who: PRESENTERS[0], sec: 38,
    big: 'Sota el gel, probablement un oceà.',
    claims: [
      { l: 'hip', t: 'Un oceà d\'aigua salada. La pista: el camp magnètic que hi va mesurar Galileo.' },
      { l: 'hip', t: 'Podria tenir el doble d\'aigua que tots els oceans de la Terra.' },
    ],
    src: 'Kivelson et al., Science (2000) · NASA · Juno (2025)',
    img: { k: 'sim', t: 'Il·lustració. Gruixos aproximats, no a escala' },
    labels: ['Gel: 15–30 km', 'Oceà salat: 60–150 km', 'Mantell de roca', 'Nucli de ferro'],
    say: 'Si la tallem com una taronja, els models diuen que hi trobaríem això: una closca de gel d\'entre 15 i 30 quilòmetres, i a sota un oceà d\'aigua salada de fins a 150 quilòmetres de fondària. Fixeu-vos en el segell: és una hipòtesi. Encaixa molt bé amb les dades, sobretot amb el camp magnètic que va mesurar la sonda Galileo. Però ningú no ha vist mai aquest oceà directament. Si existeix, tindria el doble d\'aigua que tots els oceans de la Terra junts.',
  },
  {
    id: 'marees', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 37,
    kicker: 'Per què no es glaça?',
    big: 'Júpiter l\'estira i l\'arronsa.',
    claims: [
      { l: 'fet', t: 'Les marees escalfen les llunes: a Io, la veïna d\'Europa, l\'estira-i-arronsa de la gravetat de Júpiter alimenta centenars de volcans.' },
      { l: 'hip', t: 'A Europa, els models diuen que aquesta calor de marea basta per mantenir l\'oceà líquid.' },
      { l: null, t: 'Per què hi busquem vida: la vida que coneixem necessita aigua líquida, química i energia.' },
    ],
    src: 'NASA, europa.nasa.gov («Ingredients for Life») · NASA, Io',
    img: { k: 'fant', t: 'Metàfora: l\'estirament cap a Júpiter està exagerat milers de vegades' },
    say: 'Però si Europa és tan lluny del Sol, per què aquesta aigua no es glaça? Per Júpiter. A cada volta, la seva gravetat estira la lluna i l\'afluixa, i aquest estira-i-arronsa l\'escalfa per dins, com un clip que doblegueu moltes vegades. A Io, la lluna veïna, aquesta calor fa centenars de volcans. A Europa, els models diuen que basta per mantenir l\'oceà líquid: hipòtesi. I per què hi busquem vida? Perquè la vida que coneixem necessita aigua líquida, química i energia.',
  },
  {
    id: 'europa-co2', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 27,
    kicker: 'Última hora, 2023',
    big: 'El Webb hi troba diòxid de carboni.',
    claims: [
      { l: 'fet', t: 'El telescopi James Webb va detectar CO₂ en una zona jove de la superfície.' },
      { l: 'fet', t: 'Com: descompon la llum en colors (un espectre). Cada molècula en deixa una marca pròpia, com una empremta dactilar.' },
      { l: 'hip', t: 'Probablement ve de l\'oceà de sota.' },
    ],
    src: 'Villanueva et al. i Trumbo i Brown, Science (2023) · ESA/Webb',
    img: { k: 'sim', t: 'Recreació 3D amb el mapa real' },
    say: 'El 2023, el telescopi James Webb hi va detectar diòxid de carboni, en una zona de gel jove. Com, des de tan lluny? Descompon la llum en colors, i cada molècula s\'hi «menja» uns colors concrets: és la seva empremta dactilar. Que hi ha CO₂ és un fet. Que vingui de l\'oceà de sota, de moment, una hipòtesi.',
  },
  {
    id: 'encelad', chapter: 0, layout: 'line', pos: 'tl', who: PRESENTERS[0], sec: 28,
    kicker: 'Encèlad, lluna de Saturn',
    big: 'Només fa uns 500 km.',
    claims: [{ l: 'fet', t: 'També té un oceà sota el gel: ho demostra com es balanceja quan gira.' }],
    src: 'Thomas et al., Icarus (2016) · Cassini',
    media: ['enceladus-fountains'],
    img: { k: 'sim', t: 'Recreació 3D. Saturn: textura de dades de NASA' },
    say: 'Ara anem fins a Saturn. Aquesta boleta és Encèlad, una lluna de només 500 quilòmetres: més o menys la distància de Barcelona a Madrid. La sonda Cassini va mesurar que, quan gira, es balanceja massa. I això només s\'explica si la closca de gel no està enganxada a la roca, sinó que sura sobre un oceà global. Aquí sí: fet provat.',
  },
  {
    id: 'gueisers', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 29,
    kicker: 'Pol sud d\'Encèlad',
    big: 'Dispara aigua a l\'espai.',
    claims: [
      { l: 'fet', t: 'Cassini va travessar els guèisers: vapor d\'aigua, gel, sals i molècules orgàniques.' },
      { l: 'fet', t: 'El 2023 s\'hi van trobar fosfats, un dels ingredients de la vida.' },
    ],
    src: 'Porco et al., Science (2006) · Postberg et al., Nature (2023)',
    media: ['enceladus-geysers'],
    img: { k: 'sim', t: 'Recreació dels guèisers. A la dreta, la foto real (Cassini)' },
    say: 'I a més, aquest oceà s\'escapa. Pel pol sud surten guèisers que llancen aigua a l\'espai; a la dreta en teniu la foto real de Cassini. La sonda hi va passar pel mig i en va tastar el contingut: vapor d\'aigua, gel, sals i molècules orgàniques. I el 2023 s\'hi van trobar fosfats, una peça del nostre ADN. Tot això està mesurat.',
  },
  {
    id: 'mite-vida', chapter: 0, layout: 'myth', who: PRESENTERS[0], sec: 28,
    kicker: 'Fet o mite?',
    big: '«Ja s\'ha trobat vida a Europa o a Encèlad.»',
    claims: [
      { l: 'fals', t: 'Fals. Hi ha ingredients (aigua, sals, orgànics, fosfats), però cap ésser viu.' },
      { l: 'esp', t: 'Que hi hagi vida en aquests oceans, avui, és especulació.' },
    ],
    src: 'NASA · ESA',
    img: { k: 'sim', t: 'Recreació 3D' },
    say: 'I ara, una pregunta per a vosaltres: fet o mite? «Ja s\'ha trobat vida a Europa o a Encèlad.» Aixequeu la mà si creieu que és veritat… Doncs és fals. Tenim ingredients, però cap ésser viu. Que n\'hi hagi és, ara com ara, una especulació: no es pot descartar, però cap dada no ho demostra.',
  },
  {
    id: 'tita', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 35,
    kicker: 'Tità, lluna de Saturn',
    big: 'Rius, llacs i mars. Però no d\'aigua.',
    claims: [
      { l: 'fet', t: 'Són de metà i età líquids, a −179 °C. La sonda Huygens hi va aterrar el 2005.' },
      { l: 'hip', t: 'Es creia que a sota hi havia un oceà d\'aigua (2012). Una anàlisi del 2025 diu que potser és fang de gel: debat obert.' },
    ],
    src: 'Iess et al., Science (2012) · Petricca et al., Nature (2025)',
    media: ['titan-huygens', 'titan-infrared'],
    img: { k: 'sim', t: 'Recreació 3D de Tità i la seva boira. A la dreta, fotos reals' },
    say: 'L\'última lluna, Tità, és la més estranya. Té rius, llacs i mars, però no d\'aigua: són de metà i età líquids, a 179 graus sota zero. La sonda Huygens hi va aterrar el 2005, i aquesta és la seva foto: les pedres són de gel. I ciència en directe: el 2012 es va proposar un oceà d\'aigua a sota, i un estudi del 2025 diu que potser només és fang de gel. Hipòtesi en revisió.',
  },
  {
    id: 'clipper', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 27,
    kicker: 'Última hora: Europa Clipper',
    big: 'Arribarà a Júpiter l\'11 d\'abril de 2030.',
    claims: [
      { l: null, t: 'Va sortir el 14 d\'octubre de 2024. El 3 de desembre de 2026 va passar a prop de la Terra per agafar impuls.' },
      { l: null, t: 'Dragonfly, un helicòpter de la NASA, sortirà cap a Tità el juliol de 2028.' },
    ],
    src: 'NASA (desembre de 2026)',
    media: ['clipper-water-words'],
    img: { k: 'sim', t: 'Recreació 3D. Placa: foto real' },
    say: 'Per sortir de dubtes, ja hi ha naus en camí. Europa Clipper va sortir l\'octubre de 2024; el 3 de desembre va passar a prop de la Terra per agafar impuls, i arribarà a Júpiter el 2030. I el 2028 sortirà Dragonfly, un helicòpter de la NASA que volarà per Tità. Ara, [Nom 2] us explicarà com s\'escolta l\'univers.',
  },

  // ── CAPÍTOL 2 ───────────────────────────────────────────
  {
    id: 'c2', chapter: 1, layout: 'card', who: PRESENTERS[1], sec: 6,
    img: { k: 'fant', t: 'Metàfora: la malla representa l\'espai-temps' },
    say: 'Segona notícia: per primera vegada, hem sentit vibrar l\'espai.',
  },
  {
    id: 'espaitemps', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 27,
    kicker: 'Albert Einstein, 1915–1916',
    big: 'La massa corba l\'espai-temps.',
    claims: [
      { l: 'fet', t: 'Ho diu la relativitat general, comprovada moltes vegades. Fins i tot el GPS l\'ha de tenir en compte.' },
      { l: 'fet', t: 'Si dues masses enormes giren molt de pressa, fan onades: ones gravitacionals.' },
    ],
    src: 'Einstein (1916) · Abbott et al., PRL (2016)',
    img: { k: 'fant', t: 'Metàfora. L\'espai-temps no és una làmina elàstica' },
    say: 'Fa més de cent anys, Einstein va dir que la massa corba l\'espai i el temps, i que dues masses enormes girant molt de pressa fan onades: les ones gravitacionals. Ho dibuixem com una malla que s\'enfonsa, però mireu l\'etiqueta: és una metàfora. L\'espai no és un llit elàstic, i no hi ha cap «a sota» on enfonsar-se.',
  },
  {
    id: 'hulse', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 23,
    kicker: '1974: el púlsar de Hulse i Taylor',
    big: 'La primera prova, indirecta.',
    claims: [{ l: 'fet', t: 'Dues estrelles de neutrons s\'acosten tal com caldria si perdessin energia en ones gravitacionals. Nobel de 1993.' }],
    src: 'Hulse i Taylor, ApJ (1975) · nobelprize.org',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'La primera pista va arribar el 1974. Dues estrelles de neutrons que giren l\'una al voltant de l\'altra s\'acosten exactament el que preveu Einstein si perden energia en forma d\'ones. Els seus descobridors van guanyar el Nobel el 1993. Però era una prova indirecta: les ones encara no s\'havien detectat.',
  },
  {
    id: 'weber', chapter: 1, layout: 'myth', who: PRESENTERS[1], sec: 20,
    kicker: 'Fet o mite?',
    big: '«Joseph Weber va detectar ones gravitacionals el 1969.»',
    claims: [{ l: 'fals', t: 'Fals. Ho va anunciar, però cap altre laboratori ho va poder reproduir.' }],
    src: 'Weber, PRL (1969)',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'Ara, fet o mite: el 1969, el físic Joseph Weber va anunciar que les havia detectat amb uns grans cilindres d\'alumini. És fals. Cap altre laboratori ho va poder repetir. I en ciència, un resultat que ningú no pot reproduir no és un fet.',
  },
  {
    id: 'ligo', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 41,
    kicker: 'LIGO: com funciona',
    big: 'Un làser vigila dos braços de 4 km.',
    claims: [
      { l: 'fet', t: 'El làser es divideix en dos, rebota unes 300 vegades entre miralls de 40 kg i torna. Les dues llums s\'anul·len.' },
      { l: 'fet', t: 'Quan passa una ona, un braç s\'estira i l\'altre s\'encongeix: ja no s\'anul·len i el detector s\'encén.' },
    ],
    src: 'LIGO Caltech · Abbott et al., PRL (2016)',
    img: { k: 'sim', t: 'Simulació. Moviment exagerat: el real és d\'uns 0,000000000000000004 m. El làser real és infraroig' },
    say: 'Llavors, com es detecten de debò? Amb LIGO, als Estats Units, i aquest és l\'esquema. Un làser es divideix en dos camins perpendiculars de 4 quilòmetres. Cada feix rebota en un mirall de 40 quilos i torna. Quan les dues llums es tornen a trobar, s\'anul·len: el detector queda a les fosques. Però quan passa una ona gravitacional, un braç s\'allarga i l\'altre s\'escurça. Les llums ja no encaixen… i el detector s\'encén. El moviment està exageradíssim, i el làser real és infraroig: aquí el pintem de vermell.',
  },
  {
    id: 'fusio', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 30,
    kicker: 'GW150914',
    big: '14 de setembre de 2015.',
    claims: [{ l: 'fet', t: 'Dos forats negres xoquen. El senyal va pujar de 35 a 250 Hz en 0,2 s. Aquí sona alentit.' }],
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
    big: 'El mateix senyal, a 3.000 km de distància.',
    claims: [
      { l: 'fet', t: 'Per què dos: un camió o un terratrèmol en sacseja només un. Una ona de debò arriba als dos, amb menys de 10 ms de diferència. Aquí, 7 ms.' },
      { l: 'fet', t: '36 + 29 masses solars → 62. Les 3 que falten es van convertir en ones.' },
      { l: 'fet', t: 'Els braços es van moure uns 4·10⁻¹⁸ m: unes 400 vegades menys que l\'amplada d\'un protó.' },
    ],
    src: 'GWOSC (CC BY 4.0) · Nobel de Física 2017',
    img: { k: 'dades', t: 'Dades reals de LIGO (GWOSC), filtrades entre 35 i 350 Hz' },
    say: 'Aquestes dades són públiques: el senyal dels dos detectors, separats per 3.000 quilòmetres. Per què dos? Perquè són tan sensibles que un camió o un terratrèmol en sacseja un; una ona de debò arriba als dos gairebé alhora. Livingston la va rebre 7 mil·lisegons abans que Hanford, i aquest retard diu d\'on venia. Eren dos forats negres de 36 i 29 sols que en van fer un de 62: les tres masses solars que falten es van convertir en ones. I els braços es van moure quatre-centes vegades menys que l\'amplada d\'un protó. Nobel de Física, 2017.',
  },
  {
    id: 'gw170817', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 31,
    kicker: '17 d\'agost de 2017',
    big: 'Ones i llum, alhora.',
    claims: [
      { l: 'fet', t: 'Dues estrelles de neutrons xoquen. 1,7 s després arriba un esclat de raigs gamma, i desenes de telescopis en veuen la llum.' },
      { l: 'fet', t: 'En aquella llum s\'hi va identificar estronci acabat de fabricar: aquests xocs creen elements pesants.' },
      { l: 'hip', t: 'Potser hi neix bona part de l\'or i el platí de l\'univers.' },
    ],
    src: 'Abbott et al., PRL 119, 161101 (2017) · Watson et al., Nature (2019)',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'El 2017, una altra fita: el xoc de dues estrelles de neutrons. Primer van arribar les ones, i 1,7 segons després, un esclat de raigs gamma: per primer cop vam sentir i veure el mateix esdeveniment. I en aquella llum s\'hi va trobar estronci acabat de fer: aquests xocs fabriquen elements pesants. Potser fins i tot l\'or de les vostres joies, però això encara és una hipòtesi.',
  },
  {
    id: 'bicep2', chapter: 1, layout: 'myth', who: PRESENTERS[1], sec: 25,
    kicker: 'Fet o mite?',
    big: '«BICEP2 va veure les ones del Big Bang (2014).»',
    claims: [
      { l: 'fals', t: 'Fals. Era pols de la nostra galàxia. Ho va demostrar una anàlisi amb el satèl·lit Planck (2015).' },
      { l: null, t: 'Així funciona la ciència: es comprova i es corregeix.' },
    ],
    src: 'BICEP2/Keck i Planck, PRL 114, 101301 (2015)',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'Un altre fet o mite: el 2014, el telescopi BICEP2, al Pol Sud, va anunciar que havia vist les ones del Big Bang. Un any després, comparant-ho amb les dades del satèl·lit Planck, es va veure que el senyal era pols de la nostra galàxia. Fals. No és un fracàs: és la ciència corregint-se.',
  },
  {
    id: 'ones-avui', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 33,
    kicker: 'Última hora',
    big: 'Ja en portem centenars.',
    claims: [
      { l: 'fet', t: 'El catàleg GWTC-4.0 (2025) en recull 218. El senyal més clar: GW250114, el gener de 2025.' },
      { l: 'hip', t: 'Un «brunzit» de fons detectat amb púlsars (NANOGrav, 2023): probablement parelles de forats negres gegants.' },
      { l: 'esp', t: 'Que el causin cordes còsmiques o física nova del Big Bang és, avui, especulació.' },
    ],
    src: 'LVK, arXiv:2508.18080 (2025) · NANOGrav, ApJL 951, L8 i L11 (2023)',
    media: ['ligo-hanford'],
    img: { k: 'fant', t: 'Metàfora' },
    say: 'I per a què serveix tot això? És un sentit nou: dos forats negres que xoquen no fan llum, però ara els podem sentir. Avui és rutina: el catàleg de 2025 ja en recull 218. I observant púlsars durant quinze anys s\'ha detectat un brunzit de fons, probablement de parelles de forats negres gegants: hipòtesi. Que el causin cordes còsmiques del Big Bang, especulació. [Nom 3], ens ensenyes els forats negres?',
  },

  // ── CAPÍTOL 3 ───────────────────────────────────────────
  {
    id: 'c3', chapter: 2, layout: 'card', who: PRESENTERS[2], sec: 10,
    img: { k: 'sim', t: 'Simulació física: la llum d\'una estrella del fons, desviada per un forat negre que no es veu' },
    say: 'Tercera notícia: hem fotografiat el que no es pot veure. (Deixeu un moment de silenci: la remor que sona és una sonificació real del forat negre del cúmul de Perseu, feta per la NASA amb dades del telescopi Chandra.) Mireu l\'estrella del fons: alguna cosa invisible la deforma i en fa un anell.',
    sound: 'Sonificació de dades reals: ones de pressió del forat negre del cúmul de Perseu, pujades 57 i 58 octaves (NASA/CXC/SAO, K. Arcand, SYSTEM Sounds)',
  },
  {
    id: 'que-es', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 26,
    kicker: 'Què és un forat negre?',
    big: 'Tanta massa en tan poc espai que ni la llum en surt.',
    claims: [
      { l: 'fet', t: 'Neix quan mor una estrella d\'unes 20 vegades la massa del Sol o més: el nucli s\'enfonsa sobre si mateix.' },
      { l: null, t: 'Per fer-ne un amb la Terra, caldria comprimir-la en una bola de menys de 2 cm.' },
    ],
    src: 'NASA, «Black Hole Types» · Càlcul: radi de Schwarzschild, 2GM/c² (8,9 mm per a la Terra)',
    img: { k: 'sim', t: 'Simulació física: la llum d\'una estrella del fons, desviada per un forat negre que no es veu' },
    say: 'Però, què és un forat negre? És tanta massa en tan poc espai que la gravetat no deixa escapar res, ni tan sols la llum. Neix quan mor una estrella d\'unes vint vegades la massa del Sol o més: el nucli s\'enfonsa sobre si mateix. Per fer-vos-en una idea: per convertir la Terra en un forat negre, l\'hauríem d\'esprémer fins a una bola de menys de dos centímetres.',
  },
  {
    id: 'disc', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 45,
    kicker: 'El gas que hi cau',
    big: 'Un forat negre no es veu. El que l\'envolta, sí.',
    claims: [
      { l: 'fet', t: 'El gas que hi cau fa un disc, s\'escalfa a milions de graus i brilla.' },
      { l: 'fet', t: 'Un costat brilla més: el gas que s\'acosta a nosaltres sembla més brillant (efecte Doppler).' },
    ],
    src: 'EHT Collaboration, ApJL 875, L5 (2019)',
    img: { k: 'sim', t: 'Simulació física: cada píxel segueix un raig de llum amb la relativitat general. Raig (jet): Simulació. El raig és real; aquesta imatge, no' },
    say: 'Un forat negre no emet llum. El que veiem és el gas que hi cau: gira, s\'escalfa a milions de graus i brilla. Aquesta simulació està feta de debò: l\'ordinador segueix cada raig de llum amb les equacions d\'Einstein. Per això veieu el disc per sobre i per sota: la llum de la part de darrere es corba i ens arriba per dalt. Els anells prims són llum que ha fet una volta sencera al forat. I un costat brilla més perquè aquell gas ve cap a nosaltres a la meitat de la velocitat de la llum.',
  },
  {
    id: 'eht', chapter: 2, layout: 'line', pos: 'tl', who: PRESENTERS[2], sec: 25,
    kicker: 'Event Horizon Telescope',
    big: 'Un telescopi de la mida de la Terra.',
    claims: [
      { l: 'fet', t: 'Radiotelescopis de tot el món observen alhora i ajunten les dades com si fossin una sola antena.' },
      { l: null, t: 'Veu tan fi com si llegíssiu un diari a Nova York des de París.' },
    ],
    src: 'ESO, eso1907 (2019)',
    img: { k: 'sim', t: 'Simulació física: el disc vist des de dalt. El costat que s\'acosta brilla més i és més blanc (Doppler)' },
    say: 'Mentre el mirem des de dalt, com veiem M87*: per fotografiar-ne un caldria un telescopi enorme, així que se\'n fan servir molts. Radiotelescopis de tot el planeta observen alhora i combinen les dades: és com una antena de la mida de la Terra, capaç de llegir un diari a Nova York des de París. (Si voleu, premeu O i gireu el forat negre amb el ratolí; fletxa dreta per continuar.)',
  },
  {
    id: 'caiguda', chapter: 2, layout: 'line', pos: 'c', who: PRESENTERS[2], sec: 38,
    kicker: 'Hem creuat l\'horitzó de successos',
    big: 'D\'aquí, ni la llum en surt.',
    claims: [
      { l: 'fet', t: 'L\'ombra que vèiem des de fora no és l\'horitzó: és unes 2,5 vegades més gran, perquè la gravetat desvia la llum que hi passa a prop.' },
      { l: 'esp', t: 'Un túnel cap a un altre univers a dins? Especulació: des de fora no es pot observar.' },
    ],
    src: 'EHT Collaboration, ApJL 875, L1 (2019) · NASA Goddard (2024)',
    img: { k: 'sim', t: 'Simulació física: aberració i blueshift d\'algú que cau. El temps està comprimit' },
    say: '(Mentre caiem, no parleu.) Ara hi caiem. El cel de darrere s\'encongeix i la llum es torna blava, perquè caiem a una velocitat enorme. En creuar l\'horitzó de successos: negre i silenci. D\'aquí, ni la llum en surt. L\'ombra que vèiem des de fora era unes dues vegades i mitja més gran que l\'horitzó, perquè la gravetat desvia la llum del voltant. I a dins? Hi ha qui diu que un túnel cap a un altre univers: especulació, perquè des de fora no ho podrem observar mai.',
  },
  {
    id: 'silenci', chapter: 2, layout: 'void', who: PRESENTERS[2], sec: 6,
    img: { k: 'fant', t: '' },
    say: '(Silenci total. Compteu fins a tres mentalment i passeu al següent.)',
  },
  {
    id: 'm87', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 40,
    kicker: 'M87*, 10 d\'abril de 2019',
    big: 'La primera imatge d\'un forat negre.',
    claims: [
      { l: 'fet', t: '6.500 milions de masses solars, a 55 milions d\'anys llum.' },
      { l: 'fet', t: 'Quatre equips separats, sense parlar-se, van obtenir el mateix anell.' },
      { l: null, t: 'Color fals: és llum de ràdio, invisible. El taronja és afegit.' },
    ],
    src: 'EHT Collaboration, ApJL 875, L1 i L4 (2019)',
    imgSeq: [
      { k: 'sim', t: 'Simulació (vista des de 17°, com M87*)' },
      { k: 'sim', t: 'Resolució de l\'EHT: la mateixa simulació, borrosa (feix de 20 µas)' },
      { k: 'dades', t: 'Reconstrucció a partir de dades: M87*, EHT, abril de 2017' },
    ],
    say: 'Tornem a mirar-lo de cara. Així el veu la nostra simulació, amb tot detall. Però l\'EHT no té tanta resolució: el veuria així, borrós. I ara, la imatge de veritat: M87*, publicada el 2019. Té 6.500 milions de vegades la massa del Sol i és a 55 milions d\'anys llum. No és una foto de mòbil: és una reconstrucció a partir de dades de ràdio, i el taronja és afegit. Quatre equips la van calcular per separat, sense parlar-se, i tots van obtenir el mateix anell.',
  },
  {
    id: 'mites-fn', chapter: 2, layout: 'myth', who: PRESENTERS[2], sec: 23,
    kicker: 'Fet o mite?',
    big: '«Un forat negre ho aspira tot.»',
    claims: [
      { l: 'fals', t: 'Fals. De lluny atrau igual que una estrella de la mateixa massa. Només cal no acostar-s\'hi massa.' },
      { l: 'fals', t: '«La imatge és una foto com la d\'un mòbil.» Fals: és una reconstrucció a partir de dades.' },
    ],
    src: 'NASA · EHT',
    img: { k: 'dades', t: 'M87*: reconstrucció a partir de dades (EHT)' },
    say: 'Un mite molt estès: «un forat negre ho aspira tot». Fals. Si el Sol es convertís en un forat negre de la mateixa massa, la Terra continuaria girant igual. Només és perillós si t\'hi acostes molt. I recordeu l\'altre mite: aquesta imatge no és una foto normal, és una reconstrucció.',
  },
  {
    id: 'sgra', chapter: 2, layout: 'compare', who: PRESENTERS[2], sec: 18,
    big: 'I el nostre: Sagitari A*.',
    left: { name: 'M87*', when: 'Abril de 2019', lines: ['6.500 milions de masses solars', 'a 55 milions d\'anys llum'] },
    right: { name: 'Sagitari A*', when: 'Maig de 2022', lines: ['4 milions de masses solars', 'a 27.000 anys llum'] },
    claims: [{ l: 'fet', t: 'El forat negre del centre de la Via Làctia. Al cel es veuen gairebé iguals: el nostre és més petit, però molt més a prop.' }],
    src: 'EHT Collaboration, ApJL 930, L12 (2022)',
    img: { k: 'dades', t: 'Reconstruccions a partir de dades (EHT). Color fals' },
    say: 'El 2022 van presentar el del centre de la nostra galàxia, Sagitari A*. És més de mil vegades menys massiu que M87*, però com que està moltíssim més a prop, al cel es veu gairebé de la mateixa mida.',
  },
  {
    id: 'eht-avui', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 21,
    kicker: 'Última hora',
    big: 'L\'anell torna a sortir. I canvia.',
    claims: [
      { l: 'fet', t: 'M87* es veu igual el 2018 i el 2021: no era casualitat. Té un raig de gas de milers d\'anys llum.' },
      { l: 'fet', t: 'S\'hi mesuren camps magnètics, que a M87* han canviat de sentit (2025).' },
      { l: 'hip', t: 'Sagitari A* podria tenir un raig amagat (2024).' },
    ],
    src: 'ESO eso2406 (2024) · EHT (setembre de 2025)',
    img: { k: 'dades', t: 'M87*: reconstrucció a partir de dades (EHT, 2019). Color fals' },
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
    big: 'Un flaix de ràdio de mil·lisegons.',
    claims: [
      { l: 'fet', t: 'Descoberts el 2007. La majoria venen d\'altres galàxies.' },
      { l: 'fet', t: 'Les freqüències baixes arriben més tard: el gas de l\'espai les frena. Com més retard, més lluny.' },
      { l: 'fet', t: 'Per a què serveixen: el retard «pesa» el gas que hi ha pel camí. Així s\'ha trobat la matèria ordinària que faltava entre galàxies.' },
    ],
    src: 'Lorimer et al., Science (2007) · CHIME/FRB, Nature 587, 54 (2020) · Macquart et al., Nature (2020)',
    img: { k: 'sim', t: 'Simulació amb la dispersió real de FRB 20200428' },
    say: 'Els FRB són flaixos de ràdio de mil·lisegons; la majoria vénen d\'altres galàxies. Mireu i escolteu: no arriben tot de cop. Les freqüències baixes arriben més tard, perquè el gas de l\'espai les frena; en aquest esclat real del 2020, més de sis segons de retard. Com més retard, més gas ha travessat. I això els fa útils: el 2020, amb aquest retard, es va «pesar» la matèria ordinària que hi ha entre galàxies, que no es veia de cap altra manera. Hi era tota la que prediu el Big Bang.',
  },
  {
    id: 'magnetar', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 34,
    kicker: '28 d\'abril de 2020',
    big: 'Un magnetar de la nostra galàxia en va emetre un.',
    claims: [
      { l: 'fet', t: 'Magnetar: una estrella de neutrons amb un camp magnètic fins a mil bilions de vegades el de la Terra.' },
      { l: 'hip', t: 'Molts FRB podrien venir de magnetars. Però no tots s\'expliquen així.' },
      { l: 'esp', t: 'Naus extraterrestres? Es va proposar el 2017. Cap dada no ho recolza.' },
    ],
    src: 'CHIME/FRB i STARE2, Nature (2020) · Lingam i Loeb, ApJL (2017)',
    img: { k: 'sim', t: 'Simulació d\'esclats' },
    say: 'Què els produeix? El 28 d\'abril de 2020 vam tenir una pista: un magnetar de la nostra galàxia en va emetre un. Un magnetar és el que queda d\'una estrella morta, amb un camp magnètic fins a mil bilions de vegades el de la Terra. Que molts FRB vinguin de magnetars és una hipòtesi sòlida, però no ho explica tot. I les naus extraterrestres que es van proposar el 2017? Especulació, sense cap dada.',
  },
  {
    id: 'peryton', chapter: 3, layout: 'myth', who: PRESENTERS[3], sec: 24,
    kicker: 'Fet o mite?',
    big: '«Els perytons: senyals misteriosos captats per un radiotelescopi.»',
    claims: [{ l: 'fals', t: 'Eren el microones de la cuina de l\'observatori de Parkes, quan algú l\'obria abans d\'hora.' }],
    src: 'Petroff et al., MNRAS 451, 3933 (2015)',
    img: { k: 'fant', t: 'Decoració' },
    say: 'Fet o mite: durant anys, el radiotelescopi de Parkes, a Austràlia, va captar uns senyals estranys que s\'assemblaven als FRB, i els van anomenar perytons. Què eren? El microones de la cuina de l\'observatori, quan algú l\'obria abans que acabés. Això també és ciència: investigar fins al final, encara que faci riure.',
  },
  {
    id: 'webb', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 45,
    kicker: 'Per a què serveix el James Webb?',
    big: 'Mirar lluny és mirar enrere.',
    claims: [
      { l: 'fet', t: 'La llum triga a arribar: veiem les galàxies llunyanes com eren fa milers de milions d\'anys.' },
      { l: 'fet', t: 'Per què infraroig: l\'expansió de l\'univers estira la llum de les primeres galàxies fins a l\'infraroig. També travessa la pols.' },
      { l: 'fet', t: 'Mirall de 6,5 m, a 1,5 milions de km. Ha d\'estar per sota de −223 °C perquè la seva calor no tapi la llum feble.' },
    ],
    src: 'NASA, Webb FAQ · ESA/Webb',
    media: ['webb-mirror'],
    img: { k: 'sim', t: 'Recreació d\'un camp profund. A la dreta, foto real del telescopi' },
    say: 'Abans del següent misteri: per a què serveix el James Webb? La llum triga a arribar, així que mirar lluny és mirar enrere en el temps. La llum de les primeres galàxies ha viatjat tant que l\'expansió de l\'univers l\'ha estirat fins a l\'infraroig, que no veiem. Per això el Webb mira en infraroig. Aquí el teniu, a terra: un mirall daurat de sis metres i mig. Ara és a un milió i mig de quilòmetres, i ha d\'estar a menys de 223 graus sota zero perquè la seva pròpia calor no tapi uns senyals tan febles.',
  },
  {
    id: 'lrd', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 40,
    kicker: 'Little Red Dots · James Webb',
    big: 'Punts vermells a l\'univers primitiu.',
    claims: [
      { l: 'fet', t: 'Des del 2023, el Webb n\'ha trobat centenars, de quan l\'univers tenia menys de 1.500 milions d\'anys.' },
      { l: 'hip', t: 'Hipòtesi de 2025: forats negres embolcallats per una bola de gas densa, una «estrella de forat negre».' },
    ],
    src: 'Matthee et al., ApJ (2024) · de Graaff et al. i Naidu et al. (2025)',
    imgSeq: [
      { k: 'sim', t: 'Recreació 3D dels punts vermells' },
      { k: 'real', t: 'Webb (JADES), infraroig amb colors assignats. Zoom ×16' },
    ],
    wipe: { media: 'jades', a: 'Recreació 3D', b: 'Imatge real · Webb (JADES), infraroig' },
    say: 'Aquesta és una imatge real del Webb, en infraroig: galàxies de quan l\'univers era un nadó. Fem zoom: cada pas, quatre vegades més a prop. El Webb hi ha trobat centenars de punts vermells, petits i molt brillants, que ningú esperava: els Little Red Dots. Aquest que marquem n\'és un candidat: per confirmar-ho cal l\'espectre. Què són? La hipòtesi més nova, del 2025, diu que són forats negres embolcallats en una bola de gas tan densa que sembla una estrella.',
  },
  {
    id: 'lrd-mites', chapter: 3, layout: 'myth', who: PRESENTERS[3], sec: 31,
    kicker: 'Fet o mite?',
    big: '«El James Webb ha refutat el Big Bang.»',
    claims: [
      { l: 'fals', t: 'Fals. Les dades encaixen amb el Big Bang. El que es revisa és com es van formar les primeres galàxies.' },
      { l: 'fals', t: '«Galàxies impossibles» (2023): eren massa grans? Avui sembla que bona part de la llum ve d\'un forat negre.' },
    ],
    src: 'Labbé et al., Nature (2023) · Space.com (2022)',
    media: ['webb-lrd'],
    img: { k: 'real', t: 'Webb (NIRCam): sis Little Red Dots confirmats. Infraroig, colors assignats' },
    say: 'Aquí en teniu sis de confirmats. I compte amb els titulars: el Webb no ha refutat el Big Bang. Fals: les dades hi encaixen; el que es revisa és com es van formar les primeres galàxies. I les «galàxies impossibles» del 2023, massa grans per a la seva edat? Bona part de la seva llum sembla venir d\'un forat negre: el problema s\'ha fet molt més petit.',
  },
  {
    id: 'orc', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 30,
    kicker: 'ORCs: cercles de ràdio estranys',
    big: 'Anells d\'un milió d\'anys llum.',
    claims: [
      { l: 'fet', t: 'Descoberts el 2019 amb ASKAP, a Austràlia. Només es veuen en ràdio: no els va trobar el Webb.' },
      { l: 'hip', t: 'Ones de xoc de vents galàctics, o del xoc de dos forats negres gegants.' },
      { l: 'esp', t: '«Boques de forats de cuc»? S\'ha dit als mitjans. Cap dada no ho recolza.' },
    ],
    src: 'Norris et al., PASA (2021) · Coil et al., Nature (2024)',
    img: { k: 'sim', t: 'Recreació dels anells, basada en les imatges de ràdio d\'ASKAP i MeerKAT' },
    say: 'I l\'últim misteri: els ORC, uns cercles de ràdio enormes, d\'un milió d\'anys llum. Compte: no els va descobrir el Webb, sinó un radiotelescopi australià, ASKAP, el 2019, i només es veuen en ràdio. La hipòtesi principal és que són ones de xoc, de vents de galàxies o del xoc de dos forats negres gegants. I els forats de cuc que potser heu llegit? Especulació.',
  },
  {
    id: 'vora', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 25,
    kicker: 'Fins a la vora',
    big: 'L\'univers que podem veure.',
    claims: [
      { l: 'fet', t: 'Més enllà no hi veiem: la llum no ha tingut temps d\'arribar-nos. La paret és la llum més antiga, el fons de microones, de fa 13.800 milions d\'anys.' },
      { l: null, t: 'No hi ha un «fora»: l\'esfera és la part que podem veure, no una vora de l\'univers.' },
    ],
    src: 'ESA i Planck Collaboration, A&A 641, A6 (2020)',
    img: { k: 'dades', t: 'Dades reals (Planck, ESA): mapa del fons de microones' },
    say: 'Ens allunyem. Passem el camp profund del Webb fins a la llum més antiga que existeix: el fons de microones, de fa 13.800 milions d\'anys. Aquest mapa és real, del satèl·lit Planck. Però l\'esfera és una fantasia: no hi ha un «fora» de l\'univers, només la part que podem veure. I ara, tornem a casa.',
  },
  {
    id: 'tornada', chapter: 3, layout: 'void', who: PRESENTERS[3], sec: 10,
    img: { k: 'sim', t: 'Tornada: les mateixes simulacions de la presentació, en ordre invers' },
    say: '(No parleu: deixeu que el viatge de tornada soni. Dura deu segons.)',
  },
  {
    id: 'terra', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 16,
    big: 'Som aquí.',
    claims: [{ l: 'fet', t: 'Aquest punt blau és la Terra, fotografiada per la Voyager 1 a 6.000 milions de km, el 14 de febrer de 1990.' }],
    src: 'NASA/JPL-Caltech, PIA23645',
    img: { k: 'real', t: 'Imatge real (Voyager 1, 1990). Versió restaurada el 2020' },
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
  { org: 'Ones', what: 'Abbott et al., PRL 116, 061102 (2016) · PRL 119, 161101 (2017) · Weber, PRL 22, 1320 (1969) · Hulse i Taylor, ApJ 195, L51 (1975) · BICEP2/Keck i Planck, PRL 114, 101301 (2015) · NANOGrav, ApJL 951, L8 i L11 (2023) · LVK, GWTC-4.0, arXiv:2508.18080 (2025) · Nobel 1993 i 2017, nobelprize.org · Watson et al., Nature (2019), doi:10.1038/s41586-019-1676-3: estronci a GW170817 · LIGO Caltech, «LIGO’s Interferometer» i «LIGO Detectors».' },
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
