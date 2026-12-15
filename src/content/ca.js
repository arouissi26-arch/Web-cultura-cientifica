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
    img: { k: 'fant', t: 'Introducció: titulars reals, imatges de cada fenomen' },
    say: '(Introducció de 40 segons: no parleu. Deixeu que passin els titulars. Cada flaix porta la seva etiqueta: imatge real, dades o simulació.)',
  },
  {
    id: 'credits', chapter: -1, layout: 'credits', who: PRESENTERS[0], sec: 20,
    kicker: 'Una presentació de Cultura Científica',
    names: PRESENTERS,
    img: { k: 'real', t: 'Júpiter: textura de dades de NASA' },
    say: 'Bon dia. Som [Nom 1], [Nom 2], [Nom 3] i [Nom 4]. Us portem quatre notícies de l\'univers que encara són d\'última hora: algunes s\'han descobert aquest mateix any.',
  },
  {
    id: 'llegenda', chapter: -1, layout: 'legend', who: PRESENTERS[0], sec: 28,
    big: 'Com llegir aquesta presentació',
    say: 'Abans de començar, una regla del joc. Cada frase porta un segell: fet provat, si s\'ha mesurat i comprovat; hipòtesi, si encaixa amb les dades però no està confirmada; especulació, si no hi ha dades; i fals, si es va dir i s\'ha desmentit. I cada imatge diu què és: una foto real, una reconstrucció a partir de dades, una simulació o una metàfora.',
  },

  // ── CAPÍTOL 1 ───────────────────────────────────────────
  {
    id: 'c1', chapter: 0, layout: 'card', who: PRESENTERS[0], sec: 8,
    img: { k: 'sim', t: 'Il·lustració. No a escala: Júpiter, Europa i Saturn no estan junts' },
    say: 'Primera pregunta, amb interrogant: hi ha llunes amb oceans?',
  },
  {
    id: 'europa', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 26,
    kicker: 'Europa, lluna de Júpiter',
    big: 'Una lluna coberta de gel.',
    claims: [{ l: 'fet', t: 'La superfície és gel d\'aigua, plena d\'esquerdes vermelloses de centenars de quilòmetres.' }],
    src: 'NASA · Galileo i Voyager',
    img: { k: 'sim', t: 'Recreació 3D amb el mapa real de Galileo i Voyager (USGS)' },
    wipe: { media: 'europa-galileo', a: 'Recreació 3D', b: 'Imatge real · Galileo' },
    say: 'Això és Europa, una lluna de Júpiter una mica més petita que la nostra. Aquesta esfera és una recreació, però la pell és el mapa real que van fer les sondes. I ara mireu la foto de veritat, de la sonda Galileo: tota la superfície és gel, ple d\'esquerdes. Això és un fet provat.',
  },
  {
    id: 'europa-tall', chapter: 0, layout: 'callouts', who: PRESENTERS[0], sec: 34,
    big: 'Sota el gel, probablement un oceà.',
    claims: [
      { l: 'hip', t: 'Un oceà d\'aigua salada. La pista: el camp magnètic que hi va mesurar Galileo.' },
      { l: 'hip', t: 'Podria tenir el doble d\'aigua que tots els oceans de la Terra.' },
    ],
    src: 'Kivelson et al., Science (2000) · NASA · Juno (2025)',
    img: { k: 'sim', t: 'Il·lustració. Gruixos aproximats, no a escala' },
    labels: ['Gel: 15–30 km', 'Oceà salat: 60–150 km', 'Mantell de roca', 'Nucli de ferro'],
    say: 'Si la tallem, els models diuen això: una closca de gel d\'entre 15 i 30 quilòmetres, i a sota un oceà de fins a 150 quilòmetres de fondària. Fixeu-vos en el segell: és una hipòtesi. Encaixa amb les dades, sobretot amb el camp magnètic que va mesurar la sonda Galileo, però ningú no ha vist mai aquest oceà. La sonda Juno, el 2025, va mesurar uns 29 quilòmetres de gel en una zona.',
  },
  {
    id: 'europa-co2', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 20,
    kicker: 'Última hora, 2023',
    big: 'El Webb hi troba diòxid de carboni.',
    claims: [
      { l: 'fet', t: 'El telescopi James Webb va detectar CO₂ en una zona jove de la superfície.' },
      { l: 'hip', t: 'Probablement ve de l\'oceà de sota.' },
    ],
    src: 'Villanueva et al. i Trumbo i Brown, Science (2023)',
    img: { k: 'sim', t: 'Recreació 3D amb el mapa real' },
    say: 'I una pista nova: el 2023, el telescopi Webb hi va trobar diòxid de carboni en una zona de gel jove. Que hi és, és un fet. Que vingui de l\'oceà de sota, de moment és una hipòtesi.',
  },
  {
    id: 'encelad', chapter: 0, layout: 'line', pos: 'tl', who: PRESENTERS[0], sec: 20,
    kicker: 'Encèlad, lluna de Saturn',
    big: 'Només fa uns 500 km.',
    claims: [{ l: 'fet', t: 'També té un oceà sota el gel: ho demostra com es balanceja quan gira.' }],
    src: 'Thomas et al., Icarus (2016) · Cassini',
    media: ['enceladus-fountains'],
    img: { k: 'sim', t: 'Recreació 3D. Saturn: textura de dades de NASA' },
    say: 'Anem a Saturn. Aquesta boleta és Encèlad: fa uns 500 quilòmetres, com la distància de Barcelona a Madrid. La sonda Cassini va mesurar que es balanceja massa quan gira, i això només s\'explica si la closca de gel flota sobre un oceà. Aquí sí que parlem d\'un fet provat.',
  },
  {
    id: 'gueisers', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 28,
    kicker: 'Pol sud d\'Encèlad',
    big: 'Dispara aigua a l\'espai.',
    claims: [
      { l: 'fet', t: 'Cassini va travessar els guèisers: vapor d\'aigua, gel, sals i molècules orgàniques.' },
      { l: 'fet', t: 'El 2023 s\'hi van trobar fosfats, un dels ingredients de la vida.' },
    ],
    src: 'Porco et al., Science (2006) · Postberg et al., Nature (2023)',
    media: ['enceladus-geysers'],
    img: { k: 'sim', t: 'Recreació dels guèisers. A la dreta, la foto real (Cassini)' },
    say: 'I a més, l\'oceà s\'escapa. Pel pol sud surten guèisers que llancen aigua a l\'espai. La sonda Cassini hi va passar pel mig i en va tastar el contingut: aigua, sal i molècules orgàniques. I el 2023 s\'hi van trobar fosfats, que són part del nostre ADN.',
  },
  {
    id: 'mite-vida', chapter: 0, layout: 'myth', who: PRESENTERS[0], sec: 24,
    kicker: 'Fet o mite?',
    big: '«Ja s\'ha trobat vida a Europa o a Encèlad.»',
    claims: [
      { l: 'fals', t: 'Fals. Hi ha ingredients (aigua, sals, orgànics, fosfats), però cap ésser viu.' },
      { l: 'esp', t: 'Que hi hagi vida en aquests oceans, avui, és especulació.' },
    ],
    src: 'NASA · ESA',
    img: { k: 'sim', t: 'Recreació 3D' },
    say: 'Pregunta per a vosaltres: fet o mite? «Ja s\'ha trobat vida a Europa o a Encèlad.» Aixequeu la mà els que creieu que és veritat… És fals. Tenim ingredients, però cap ésser viu. Que n\'hi hagi és, ara com ara, especulació.',
  },
  {
    id: 'tita', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 30,
    kicker: 'Tità, lluna de Saturn',
    big: 'Rius, llacs i mars. Però no d\'aigua.',
    claims: [
      { l: 'fet', t: 'Són de metà i età líquids, a −179 °C. La sonda Huygens hi va aterrar el 2005.' },
      { l: 'hip', t: 'Es creia que a sota hi havia un oceà d\'aigua (2012). Una anàlisi del 2025 diu que potser és fang de gel: debat obert.' },
    ],
    src: 'Iess et al., Science (2012) · Petricca et al., Nature (2025)',
    media: ['titan-huygens', 'titan-infrared'],
    img: { k: 'sim', t: 'Recreació 3D de Tità i la seva boira. A la dreta, fotos reals' },
    say: 'L\'última lluna, Tità, és la més estranya: té rius, llacs i mars, però de metà i età líquids, a 179 graus sota zero. La sonda europea Huygens hi va aterrar el 2005 i aquesta és la seva foto. I aquí teniu la ciència en directe: el 2012 es va proposar un oceà d\'aigua a sota, i un estudi de fa un any diu que potser només és fang de gel. És una hipòtesi en revisió.',
  },
  {
    id: 'clipper', chapter: 0, layout: 'line', pos: 'bl', who: PRESENTERS[0], sec: 22,
    kicker: 'Última hora: Europa Clipper',
    big: 'Arribarà a Júpiter l\'11 d\'abril de 2030.',
    claims: [
      { l: null, t: 'Va sortir el 14 d\'octubre de 2024. El 3 de desembre de 2026 va passar a prop de la Terra per agafar impuls.' },
      { l: null, t: 'Dragonfly, un helicòpter de la NASA, sortirà cap a Tità el juliol de 2028.' },
    ],
    src: 'NASA (desembre de 2026)',
    media: ['clipper-water-words'],
    img: { k: 'sim', t: 'Recreació 3D. Placa: foto real' },
    say: 'I la resposta definitiva està en camí. La sonda Europa Clipper va passar a prop de la Terra el 3 de desembre de 2026 per agafar impuls, i arribarà a Júpiter el 2030. Porta una placa amb la paraula «aigua» en més de cent llengües. I el 2028 sortirà Dragonfly, un helicòpter que volarà per Tità. Ara, [Nom 2] ens explica com s\'escolta l\'univers.',
  },

  // ── CAPÍTOL 2 ───────────────────────────────────────────
  {
    id: 'c2', chapter: 1, layout: 'card', who: PRESENTERS[1], sec: 8,
    img: { k: 'fant', t: 'Metàfora: la malla representa l\'espai-temps' },
    say: 'Segona notícia: per primer cop, hem sentit vibrar l\'espai.',
  },
  {
    id: 'espaitemps', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 26,
    kicker: 'Albert Einstein, 1915–1916',
    big: 'La massa corba l\'espai-temps.',
    claims: [
      { l: 'fet', t: 'Ho diu la relativitat general, comprovada moltes vegades. Fins i tot el GPS l\'ha de tenir en compte.' },
      { l: 'fet', t: 'Si dues masses enormes giren molt de pressa, fan onades: ones gravitacionals.' },
    ],
    src: 'Einstein (1916) · Abbott et al., PRL (2016)',
    img: { k: 'fant', t: 'Metàfora. L\'espai-temps no és una làmina elàstica' },
    say: 'Einstein va dir que la massa corba l\'espai i el temps, i que si dues masses giren molt de pressa, fan onades. Ho dibuixem com una malla que s\'enfonsa, però compte: és una metàfora. L\'espai no és un llit elàstic, i aquí no hi ha cap «a sota» on enfonsar-se. Només ens ajuda a imaginar-ho.',
  },
  {
    id: 'hulse', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 20,
    kicker: '1974: el púlsar de Hulse i Taylor',
    big: 'La primera prova, indirecta.',
    claims: [{ l: 'fet', t: 'Dues estrelles de neutrons s\'acosten tal com caldria si perdessin energia en ones gravitacionals. Nobel de 1993.' }],
    src: 'Hulse i Taylor, ApJ (1975) · nobelprize.org',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'La primera pista va arribar el 1974: dues estrelles de neutrons que giren l\'una al voltant de l\'altra s\'acosten exactament el que preveu Einstein si perden energia en forma d\'ones. Van guanyar el Nobel el 1993. Però era una prova indirecta: les ones no s\'havien detectat.',
  },
  {
    id: 'weber', chapter: 1, layout: 'myth', who: PRESENTERS[1], sec: 20,
    kicker: 'Fet o mite?',
    big: '«Joseph Weber va detectar ones gravitacionals el 1969.»',
    claims: [{ l: 'fals', t: 'Fals. Ho va anunciar, però cap altre laboratori ho va poder reproduir.' }],
    src: 'Weber, PRL (1969)',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'Fet o mite: el 1969, el físic Joseph Weber va anunciar que les havia detectat amb uns cilindres d\'alumini. Fals: ningú no ho va poder repetir. Un resultat que no es pot reproduir no és un fet.',
  },
  {
    id: 'ligo', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 40,
    kicker: 'LIGO: com funciona',
    big: 'Un làser vigila dos braços de 4 km.',
    claims: [
      { l: 'fet', t: 'El làser es divideix en dos, rebota en miralls de 40 kg i torna. Les dues llums s\'anul·len.' },
      { l: 'fet', t: 'Quan passa una ona, un braç s\'estira i l\'altre s\'encongeix: ja no s\'anul·len i el detector s\'encén.' },
    ],
    src: 'LIGO Caltech · Abbott et al., PRL (2016)',
    img: { k: 'sim', t: 'Simulació. Moviment exagerat: el real és d\'uns 0,000000000000000004 m. El làser real és infraroig' },
    say: 'Com es detecta? Amb LIGO, als Estats Units. Un làser es divideix en dos camins perpendiculars de 4 quilòmetres, rebota en uns miralls de 40 quilos i torna. Està ajustat perquè les dues llums s\'anul·lin: el detector és a les fosques. Quan passa una ona, un braç s\'estira i l\'altre s\'encongeix. Les llums ja no encaixen… i el detector s\'encén. Aquí ho exagerem moltíssim: el canvi real és centenars de vegades més petit que un protó.',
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
    say: 'I el 14 de setembre de 2015, va passar. Escolteu: això és el que van captar, alentit perquè l\'oïda ho senti. Dos forats negres que giren cada cop més ràpid i xoquen. Primer veieu la simulació del senyal… i ara, a sobre, el senyal real que va registrar el detector. Encaixen.',
  },
  {
    id: 'dades', chapter: 1, layout: 'line', pos: 'tl', who: PRESENTERS[1], sec: 32,
    kicker: 'Les dades reals',
    big: 'El mateix senyal, a 3.000 km de distància.',
    claims: [
      { l: 'fet', t: 'Va arribar a Livingston 7 mil·lisegons abans que a Hanford.' },
      { l: 'fet', t: '36 + 29 masses solars → 62. Les 3 que falten es van convertir en ones.' },
      { l: 'fet', t: 'Els braços es van moure uns 4·10⁻¹⁸ m: unes 400 vegades menys que l\'amplada d\'un protó.' },
    ],
    src: 'GWOSC (CC BY 4.0) · Nobel de Física 2017',
    img: { k: 'dades', t: 'Dades reals de LIGO (GWOSC), filtrades entre 35 i 350 Hz' },
    say: 'Aquestes són les dades reals, publicades en obert. El mateix senyal a dos detectors separats per 3.000 quilòmetres, amb 7 mil·lisegons de diferència, i aquest retard ens diu de quina direcció venia. Dos forats negres de 36 i 29 sols en van fer un de 62: tres sols convertits en energia d\'ones. I els braços es van moure unes quatre-centes vegades menys que l\'amplada d\'un protó. Per això, el Nobel del 2017.',
  },
  {
    id: 'gw170817', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 20,
    kicker: '17 d\'agost de 2017',
    big: 'Ones i llum, alhora.',
    claims: [{ l: 'fet', t: 'Dues estrelles de neutrons xoquen. 1,7 s després arriba un esclat de raigs gamma, i desenes de telescopis en veuen la llum.' }],
    src: 'Abbott et al., PRL 119, 161101 (2017)',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'El 2017 va arribar una altra fita: el xoc de dues estrelles de neutrons. Primer les ones, i 1,7 segons després, llum. Va ser la primera vegada que vam veure i sentir el mateix esdeveniment.',
  },
  {
    id: 'bicep2', chapter: 1, layout: 'myth', who: PRESENTERS[1], sec: 22,
    kicker: 'Fet o mite?',
    big: '«BICEP2 va veure les ones del Big Bang (2014).»',
    claims: [
      { l: 'fals', t: 'Fals. Era pols de la nostra galàxia. Ho va demostrar una anàlisi amb el satèl·lit Planck (2015).' },
      { l: null, t: 'Així funciona la ciència: es comprova i es corregeix.' },
    ],
    src: 'BICEP2/Keck i Planck, PRL 114, 101301 (2015)',
    img: { k: 'fant', t: 'Metàfora' },
    say: 'Un altre fet o mite: el 2014, el telescopi BICEP2 va anunciar que havia vist ones del Big Bang. Va sortir a tots els diaris. Un any després, comparant-ho amb el satèl·lit Planck, es va veure que era pols de la nostra galàxia. Fals. I això no és un fracàs: és la ciència fent la seva feina.',
  },
  {
    id: 'ones-avui', chapter: 1, layout: 'line', pos: 'bl', who: PRESENTERS[1], sec: 26,
    kicker: 'Última hora',
    big: 'Ja en portem centenars.',
    claims: [
      { l: 'fet', t: 'El catàleg GWTC-4.0 (2025) en recull 218. El senyal més clar: GW250114, el gener de 2025.' },
      { l: 'hip', t: 'Un «brunzit» de fons detectat amb púlsars (NANOGrav, 2023): probablement parelles de forats negres gegants.' },
    ],
    src: 'LVK, arXiv:2508.18080 (2025) · NANOGrav, ApJL 951, L8 (2023)',
    media: ['ligo-hanford'],
    img: { k: 'fant', t: 'Metàfora' },
    say: 'Avui, les deteccions ja són rutina: el catàleg de 2025 en té 218, i el senyal més net de la història va arribar el gener de 2025. I hi ha una hipòtesi nova: amb púlsars s\'ha detectat un brunzit de fons que podria venir de parelles de forats negres gegants. Parlant de forats negres: [Nom 3], ens els ensenyes?',
  },

  // ── CAPÍTOL 3 ───────────────────────────────────────────
  {
    id: 'c3', chapter: 2, layout: 'card', who: PRESENTERS[2], sec: 8,
    img: { k: 'sim', t: 'Simulació física' },
    say: 'Tercera notícia: hem fotografiat el que no es pot veure.',
  },
  {
    id: 'disc', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 32,
    kicker: 'El gas que hi cau',
    big: 'Un forat negre no es veu. El que l\'envolta, sí.',
    claims: [
      { l: 'fet', t: 'El gas que hi cau fa un disc, s\'escalfa a milions de graus i brilla.' },
      { l: 'fet', t: 'Un costat brilla més: el gas que s\'acosta a nosaltres sembla més brillant (efecte Doppler).' },
    ],
    src: 'EHT Collaboration, ApJL 875, L5 (2019)',
    img: { k: 'sim', t: 'Simulació física: cada píxel segueix un raig de llum amb la relativitat general. El disc és inventat' },
    say: 'Un forat negre no emet llum: és negre. El que veiem és el gas que hi cau, que gira i s\'escalfa fins a brillar. Aquesta imatge és una simulació, però de debò: l\'ordinador segueix cada raig de llum amb les equacions d\'Einstein. Per això veieu el disc per sobre i per sota: la gravetat corba la llum. I un costat brilla més perquè el gas ve cap a nosaltres a una velocitat enorme.',
  },
  {
    id: 'eht', chapter: 2, layout: 'line', pos: 'tl', who: PRESENTERS[2], sec: 28,
    kicker: 'Event Horizon Telescope',
    big: 'Un telescopi de la mida de la Terra.',
    claims: [
      { l: 'fet', t: 'Radiotelescopis de tot el món observen alhora i ajunten les dades com si fossin una sola antena.' },
      { l: null, t: 'Veu tan fi com si llegíssiu un diari a Nova York des de París.' },
    ],
    src: 'ESO, eso1907 (2019)',
    img: { k: 'sim', t: 'Simulació física' },
    say: 'Per veure\'n un de debò, cal un telescopi enorme. Com que no el podem construir, se\'n fan servir molts: radiotelescopis de tot el planeta que observen alhora i combinen les dades. És com tenir una antena de la mida de la Terra, capaç de llegir un diari a Nova York des de París.',
  },
  {
    id: 'caiguda', chapter: 2, layout: 'line', pos: 'c', who: PRESENTERS[2], sec: 24,
    kicker: 'Horitzó de successos',
    big: 'D\'aquí, ni la llum en surt.',
    claims: [{ l: 'fet', t: 'L\'ombra negra és unes 2,5 vegades més gran que l\'horitzó: la gravetat hi desvia la llum.' }],
    src: 'ESO, eso1907 (2019)',
    img: { k: 'sim', t: 'Simulació física' },
    say: 'Ara hi caiem. La frontera d\'on ni la llum pot sortir és l\'horitzó de successos. Un detall: l\'ombra que veiem és unes dues vegades i mitja més gran que l\'horitzó, perquè la gravetat corba la llum del voltant.',
  },
  {
    id: 'silenci', chapter: 2, layout: 'void', who: PRESENTERS[2], sec: 6,
    img: { k: 'fant', t: '' },
    say: '(Silenci total. Compteu fins a tres mentalment i passeu al següent.)',
  },
  {
    id: 'm87', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 42,
    kicker: 'M87*, 10 d\'abril de 2019',
    big: 'La primera imatge d\'un forat negre.',
    claims: [
      { l: 'fet', t: '6.500 milions de masses solars, a 55 milions d\'anys llum.' },
      { l: 'fet', t: 'Quatre equips separats, sense parlar-se, van obtenir el mateix anell.' },
      { l: null, t: 'Color fals: és llum de ràdio, invisible. El taronja és afegit.' },
    ],
    src: 'EHT Collaboration, ApJL 875, L1 i L4 (2019)',
    imgSeq: [
      { k: 'sim', t: 'Simulació nítida' },
      { k: 'sim', t: 'La mateixa simulació, a la resolució de l\'EHT' },
      { k: 'dades', t: 'M87*: reconstrucció a partir de dades de ràdio (EHT)' },
    ],
    say: 'Si l\'EHT mirés la nostra simulació, no la veuria nítida: la veuria així, borrosa, perquè no té més resolució. I ara, la de veritat: M87*, el 2019. 6.500 milions de vegades la massa del Sol. No és una foto com la d\'un mòbil: és una reconstrucció a partir de dades de ràdio. I per estar segurs, quatre equips la van calcular per separat sense parlar-se. Tots van obtenir el mateix anell.',
  },
  {
    id: 'mites-fn', chapter: 2, layout: 'myth', who: PRESENTERS[2], sec: 24,
    kicker: 'Fet o mite?',
    big: '«Un forat negre ho aspira tot.»',
    claims: [
      { l: 'fals', t: 'Fals. De lluny atrau igual que una estrella de la mateixa massa. Només cal no acostar-s\'hi massa.' },
      { l: 'fals', t: '«La imatge és una foto com la d\'un mòbil.» Fals: és una reconstrucció a partir de dades.' },
    ],
    src: 'NASA · EHT',
    img: { k: 'dades', t: 'M87*: reconstrucció a partir de dades (EHT)' },
    say: 'Un mite molt estès: «un forat negre ho aspira tot». Fals. Si el Sol es convertís en un forat negre de la mateixa massa, la Terra continuaria girant igual. Només és perillós si t\'hi acostes molt. I recordeu l\'altre: la imatge no és una foto normal, és una reconstrucció.',
  },
  {
    id: 'sgra', chapter: 2, layout: 'compare', who: PRESENTERS[2], sec: 24,
    big: 'I el nostre: Sagitari A*.',
    left: { name: 'M87*', when: 'Abril de 2019', lines: ['6.500 milions de masses solars', 'a 55 milions d\'anys llum'] },
    right: { name: 'Sagitari A*', when: 'Maig de 2022', lines: ['4 milions de masses solars', 'a 27.000 anys llum'] },
    claims: [{ l: 'fet', t: 'El forat negre del centre de la Via Làctia. Al cel es veuen gairebé iguals: el nostre és més petit, però molt més a prop.' }],
    src: 'EHT Collaboration, ApJL 930, L12 (2022)',
    img: { k: 'dades', t: 'Reconstruccions a partir de dades (EHT). Color fals' },
    say: 'El 2022 van fer el del centre de la nostra galàxia, Sagitari A*. És més de mil vegades menys massiu, però com que està molt més a prop, al cel es veu gairebé de la mateixa mida.',
  },
  {
    id: 'eht-avui', chapter: 2, layout: 'line', pos: 'bl', who: PRESENTERS[2], sec: 22,
    kicker: 'Última hora',
    big: 'L\'anell torna a sortir. I canvia.',
    claims: [
      { l: 'fet', t: 'M87* es veu igual el 2018 i el 2021: no era casualitat. Té un raig de gas de milers d\'anys llum.' },
      { l: 'fet', t: 'S\'hi mesuren camps magnètics, que a M87* han canviat de sentit (2025).' },
      { l: 'hip', t: 'Sagitari A* podria tenir un raig amagat (2024).' },
    ],
    src: 'ESO eso2406 (2024) · EHT (setembre de 2025)',
    img: { k: 'dades', t: 'M87*: reconstrucció a partir de dades (EHT, 2019). Color fals' },
    say: 'I les últimes notícies: l\'anell de M87* ha tornat a sortir el 2018 i el 2021, o sigui que no era casualitat. A més, s\'hi han mesurat camps magnètics que, el 2025, van canviar de sentit. I es sospita que el nostre forat negre té un raig amagat: hipòtesi. Per acabar, [Nom 4] ens porta als misteris que encara no tenen resposta.',
  },

  // ── CAPÍTOL 4 ───────────────────────────────────────────
  {
    id: 'c4', chapter: 3, layout: 'card', who: PRESENTERS[3], sec: 8,
    img: { k: 'sim', t: 'Recreació d\'un camp profund' },
    say: 'Última notícia: el que encara no entenem.',
  },
  {
    id: 'frb', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 34,
    kicker: 'FRB: esclats ràpids de ràdio',
    big: 'Un flaix de ràdio de mil·lisegons.',
    claims: [
      { l: 'fet', t: 'Descoberts el 2007. La majoria venen d\'altres galàxies.' },
      { l: 'fet', t: 'Les freqüències baixes arriben més tard: el gas de l\'espai les frena. Com més retard, més lluny.' },
    ],
    src: 'Lorimer et al., Science (2007) · CHIME/FRB, Nature 587, 54 (2020)',
    img: { k: 'sim', t: 'Simulació amb la dispersió real de FRB 20200428. CHIME: recreació, no a escala' },
    say: 'Els FRB són flaixos de ràdio que duren mil·lisegons i vénen d\'altres galàxies. Mireu el gràfic i escolteu: un FRB no arriba tot de cop. Les freqüències altes arriben abans i les baixes més tard, perquè el gas de l\'espai les frena. Aquest és el retard real d\'un FRB del 2020. I com més retard, més lluny és. Aquest és CHIME, el radiotelescopi del Canadà que n\'ha trobat milers: quatre cilindres de 100 metres.',
  },
  {
    id: 'magnetar', chapter: 3, layout: 'line', pos: 'tl', who: PRESENTERS[3], sec: 30,
    kicker: '28 d\'abril de 2020',
    big: 'Un magnetar de la nostra galàxia en va emetre un.',
    claims: [
      { l: 'fet', t: 'Magnetar: una estrella de neutrons amb un camp magnètic fins a mil bilions de vegades el de la Terra.' },
      { l: 'hip', t: 'Molts FRB podrien venir de magnetars. Però no tots s\'expliquen així.' },
      { l: 'esp', t: 'Naus extraterrestres? Es va proposar el 2017. Cap dada no ho recolza.' },
    ],
    src: 'CHIME/FRB i STARE2, Nature (2020) · Lingam i Loeb, ApJL (2017)',
    img: { k: 'sim', t: 'Simulació d\'esclats' },
    say: 'Què els produeix? El 2020 vam tenir una pista: un magnetar de la nostra galàxia en va fer un. Un magnetar és el que queda d\'una estrella morta, amb un camp magnètic mil bilions de vegades el de la Terra. Que molts FRB vinguin d\'aquí és una hipòtesi. I sí, algú va proposar que eren naus extraterrestres: especulació sense cap dada.',
  },
  {
    id: 'peryton', chapter: 3, layout: 'myth', who: PRESENTERS[3], sec: 22,
    kicker: 'Fet o mite?',
    big: '«Els perytons: senyals misteriosos captats per un radiotelescopi.»',
    claims: [{ l: 'fals', t: 'Eren el microones de la cuina de l\'observatori de Parkes, quan algú l\'obria abans d\'hora.' }],
    src: 'Petroff et al., MNRAS 451, 3933 (2015)',
    img: { k: 'fant', t: 'Decoració' },
    say: 'Fet o mite: durant anys, el radiotelescopi de Parkes, a Austràlia, va captar uns senyals que s\'assemblaven als FRB i els van anomenar perytons. Què eren? El microones de la cuina, quan algú l\'obria abans que acabés. Ciència de debò: investigar fins a trobar la resposta, encara que faci riure.',
  },
  {
    id: 'lrd', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 34,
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
    say: 'El telescopi Webb mira tan lluny que veu l\'univers quan era un nadó. I hi ha trobat uns punts vermells petits que ningú esperava: els Little Red Dots. Aquesta és la imatge real del Webb, i aquí teniu sis dels punts. Què són? La hipòtesi més nova, del 2025, diu que són forats negres embolcallats d\'una bola de gas tan densa que sembla una estrella.',
  },
  {
    id: 'lrd-mites', chapter: 3, layout: 'myth', who: PRESENTERS[3], sec: 24,
    kicker: 'Fet o mite?',
    big: '«El James Webb ha refutat el Big Bang.»',
    claims: [
      { l: 'fals', t: 'Fals. Les dades encaixen amb el Big Bang. El que es revisa és com es van formar les primeres galàxies.' },
      { l: 'fals', t: '«Galàxies impossibles» (2023): eren massa grans? Avui sembla que bona part de la llum ve d\'un forat negre.' },
    ],
    src: 'Labbé et al., Nature (2023) · Space.com (2022)',
    media: ['webb-lrd'],
    img: { k: 'real', t: 'Webb (NIRCam): sis Little Red Dots confirmats. Infraroig, colors assignats' },
    say: 'Potser heu llegit que el Webb ha refutat el Big Bang. És fals: era un titular. El 2023 també es deia que eren galàxies impossibles, massa grans per a la seva edat. Avui sembla que bona part d\'aquesta llum ve d\'un forat negre, i el problema s\'ha fet més petit. Una hipòtesi que es revisa.',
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
    say: 'I l\'últim misteri: els ORC, cercles de ràdio enormes, d\'un milió d\'anys llum. Compte: no els va descobrir el Webb, sinó un radiotelescopi australià, ASKAP, el 2019, i només es veuen en ràdio. Hipòtesi: són ones de xoc, de vents de galàxies o de xocs de forats negres gegants. I els forats de cuc que heu pogut llegir, especulació.',
  },
  {
    id: 'allunyament', chapter: 3, layout: 'line', pos: 'bl', who: PRESENTERS[3], sec: 22,
    big: 'Com més lluny mirem…',
    claims: [{ l: 'fet', t: 'Aquest punt és la Terra, fotografiada per la Voyager 1 a 6.000 milions de km (1990).' }],
    src: 'NASA/JPL, PIA23645',
    img: { k: 'real', t: 'Imatge real · Voyager 1' },
    say: 'Hem viatjat fins al límit. I des d\'allà, mireu enrere: aquest punt és la Terra, fotografiada per la Voyager 1 el 1990, a 6.000 milions de quilòmetres. Tots nosaltres som aquí dins.',
  },
  {
    id: 'outro', chapter: 4, layout: 'outro', who: 'Tots', sec: 14,
    big: '…més preguntes trobem.',
    question: 'Preguntes?',
    img: { k: 'sim', t: 'Recreació: l\'univers s\'allunya fins a un punt' },
    say: 'Com més lluny mirem, més preguntes trobem. Moltes gràcies. Teniu preguntes?',
  },
  {
    id: 'roll', chapter: 4, layout: 'roll', who: 'Tots', sec: 0,
    img: { k: 'fant', t: '' },
    say: '(Torn de preguntes. Els crèdits i les fonts queden a la pantalla.)',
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
  { org: 'Europa', what: 'NASA, europa.nasa.gov · Kivelson et al., Science 289, 1340 (2000) · Levin et al. (Juno), Nature Astronomy (2025) · Villanueva et al., Science 381, 1305 (2023) · Trumbo i Brown, Science 381, 1308 (2023).' },
  { org: 'Encèlad', what: 'Porco et al., Science 311, 1393 (2006) · Thomas et al., Icarus 264, 37 (2016) · Postberg et al., Nature 618, 489 (2023).' },
  { org: 'Tità', what: 'ESA/NASA Huygens (2005) · Iess et al., Science 337, 457 (2012) · Petricca et al., Nature 648, 556 (2025).' },
  { org: 'Missions', what: 'NASA: Europa Clipper (assistència a la Terra, 3/12/2026; Júpiter, 11/4/2030) · Dragonfly (llançament, juliol de 2028).' },
  { org: 'Ones', what: 'Abbott et al., PRL 116, 061102 (2016) · PRL 119, 161101 (2017) · Weber, PRL 22, 1320 (1969) · Hulse i Taylor, ApJ 195, L51 (1975) · BICEP2/Keck i Planck, PRL 114, 101301 (2015) · NANOGrav, ApJL 951, L8 (2023) · LVK, GWTC-4.0, arXiv:2508.18080 (2025) · Nobel 1993 i 2017, nobelprize.org.' },
  { org: 'Dades', what: 'Senyal de GW150914: Gravitational Wave Open Science Center, gwosc.org, doi:10.7935/K5MW2F23 (CC BY 4.0). LIGO Laboratory i LIGO Scientific Collaboration.' },
  { org: 'EHT', what: 'EHT Collaboration, ApJL 875, L1–L6 (2019) · ApJL 930, L12 (2022) · ESO eso1907 i eso2406 (2024) · EHT, M87* 2021 (setembre de 2025).' },
  { org: 'FRB', what: 'Lorimer et al., Science 318, 777 (2007) · CHIME/FRB, Nature 587, 54 (2020) · Bochenek et al. (STARE2), Nature 587, 59 (2020) · Petroff et al., MNRAS 451, 3933 (2015) · Lingam i Loeb, ApJL 837, L23 (2017).' },
  { org: 'JWST', what: 'Labbé et al., Nature 616, 266 (2023) · Matthee et al., ApJ 963, 129 (2024) · de Graaff et al. (2025) · Naidu et al., arXiv:2511.21820 (2025).' },
  { org: 'ORCs', what: 'Norris et al., PASA 38, e003 (2021) · Norris et al., MNRAS 513, 1300 (2022) · Coil et al., Nature 625, 459 (2024).' },
];

export const ROLL_END = 'Segells: fet provat · hipòtesi · especulació · fals. Etiquetes: imatge real · reconstrucció a partir de dades · simulació · metàfora. Les naus, la malla de l\'espai-temps i els models 3D són recreacions.';
