// ─────────────────────────────────────────────────────────────
//  Imatges REALS (no recreacions), amb el crèdit i l'origen exactes.
//  Descarregades de les fonts oficials el desembre de 2026 i comprimides
//  (màx. 1600 px). Les imatges de NASA/JPL no tenen copyright als EUA; les de
//  l'ESO/EHT i ESA/Webb es poden fer servir citant-ne el crèdit (CC BY 4.0).
//  Vite les incrusta al build: així funcionen també des de file://.
// ─────────────────────────────────────────────────────────────
import europaGalileo from '../assets/media/europa-galileo.jpg';
import europaJuno from '../assets/media/europa-juno.jpg';
import encFountains from '../assets/media/enceladus-fountains.jpg';
import encGeysers from '../assets/media/enceladus-geysers.jpg';
import titanHuygens from '../assets/media/titan-huygens.jpg';
import titanIR from '../assets/media/titan-infrared.jpg';
import saturnSmiled from '../assets/media/saturn-earth-smiled.jpg';
import clipperWords from '../assets/media/clipper-water-words.jpg';
import clipperChamber from '../assets/media/clipper-chamber.jpg';
import ligoHanford from '../assets/media/ligo-hanford.jpg';
import ehtM87 from '../assets/media/eht-m87.jpg';
import ehtSgra from '../assets/media/eht-sgra.jpg';
import webbLRD from '../assets/media/webb-little-red-dots.jpg';
import paleBlueDot from '../assets/media/pale-blue-dot.jpg';
import goldenRecord from '../assets/media/golden-record.jpg';
import goldenInstall from '../assets/media/golden-record-install.jpg';
import paleCrop from '../assets/media/pale-blue-dot-crop.jpg';
import paleEarth from '../assets/media/pale-blue-dot-earth.jpg';
import m87Square from '../assets/media/eht-m87-square.jpg';
import m8718 from '../assets/media/eht-m87-2018.jpg';
import jades0 from '../assets/media/jades-0.jpg';
import jades1 from '../assets/media/jades-1.jpg';
import jades2 from '../assets/media/jades-2.jpg';
import chime from '../assets/media/chime.jpg';
import webbMirror from '../assets/media/webb-mirror.jpg';

export const MEDIA = {
  'europa-galileo': {
    kind: 'real', color: 'color aproximat a l\'ull humà',
    src: europaGalileo, id: 'PIA19048', mission: 'Galileo', year: 'Finals dels 90 (processada el 2014)',
    caption: 'Europa en color aproximat al de l\'ull humà.',
    credit: 'NASA/JPL-Caltech/SETI Institute',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA19048',
  },
  'europa-juno': {
    kind: 'real', color: 'blanc i negre',
    src: europaJuno, id: 'PIA25330', mission: 'Juno', year: '29 de setembre de 2022',
    caption: 'Sobrevol a uns 352 km de la superfície.',
    credit: 'NASA/JPL-Caltech/SwRI/MSSS',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA25330',
  },
  'enceladus-fountains': {
    kind: 'real', color: 'color fals',
    src: encFountains, id: 'PIA07759', mission: 'Cassini', year: 'Novembre de 2005',
    caption: 'Els dolls del pol sud, a contrallum. Colors falsos per realçar-los.',
    credit: 'NASA/JPL/Space Science Institute',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA07759',
  },
  'enceladus-geysers': {
    kind: 'real', color: 'blanc i negre',
    src: encGeysers, id: 'PIA11688', mission: 'Cassini', year: '2009',
    caption: 'Guèisers al llarg de les «ratlles de tigre».',
    credit: 'NASA/JPL/Space Science Institute',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA11688',
  },
  'titan-huygens': {
    kind: 'real', color: 'color aproximat',
    src: titanHuygens, id: 'PIA07232', mission: 'Huygens (ESA)', year: '14 de gener de 2005',
    caption: 'La superfície de Tità. Els «còdols» del centre fan uns 15 i 4 cm.',
    credit: 'ESA/NASA/JPL/University of Arizona',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA07232',
  },
  'titan-infrared': {
    kind: 'real', color: 'infraroig, color fals',
    src: titanIR, id: 'PIA21923', mission: 'Cassini (VIMS)', year: '2018',
    caption: 'Tità en infraroig, a través de la boira. 13 anys de dades.',
    credit: 'NASA/JPL-Caltech/University of Nantes/University of Arizona',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA21923',
  },
  'saturn-earth-smiled': {
    kind: 'real', color: 'color natural',
    src: saturnSmiled, id: 'PIA17172', mission: 'Cassini', year: '19 de juliol de 2013',
    caption: 'Saturn eclipsant el Sol. La Terra és un punt entre els anells.',
    credit: 'NASA/JPL-Caltech/SSI',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA17172',
  },
  'clipper-water-words': {
    kind: 'real', color: 'foto de la placa',
    src: clipperWords, id: 'PIA26063', mission: 'Europa Clipper', year: '2024',
    caption: 'La placa real: la paraula «aigua» en més de 100 llengües, en ones de so.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA26063',
  },
  'clipper-chamber': {
    kind: 'real', color: 'color natural',
    src: clipperChamber, id: 'PIA26064', mission: 'Europa Clipper', year: 'Febrer de 2024',
    caption: 'La nau dins el simulador d\'espai del JPL.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA26064',
  },
  'ligo-hanford': {
    kind: 'real', color: 'foto aèria',
    src: ligoHanford, id: 'ligo20150731d', mission: 'LIGO Hanford', year: '2008',
    caption: 'El detector de Hanford (Washington). Cada braç fa 4 km.',
    credit: 'Caltech/MIT/LIGO Lab',
    url: 'https://www.ligo.caltech.edu/WA/image/ligo20150731d',
  },
  'eht-m87': {
    kind: 'dades', color: 'ràdio, color fals',
    src: ehtM87, id: 'eso1907a', mission: 'Event Horizon Telescope', year: '10 d\'abril de 2019',
    caption: 'M87*: la primera imatge d\'un forat negre.',
    credit: 'EHT Collaboration',
    url: 'https://www.eso.org/public/images/eso1907a/',
  },
  'eht-sgra': {
    kind: 'dades', color: 'ràdio, color fals',
    src: ehtSgra, id: 'eso2208-eht-mwa', mission: 'Event Horizon Telescope', year: '12 de maig de 2022',
    caption: 'Sagitari A*, el forat negre del centre de la nostra galàxia.',
    credit: 'EHT Collaboration',
    url: 'https://www.eso.org/public/images/eso2208-eht-mwa/',
  },
  'webb-lrd': {
    kind: 'real', color: 'infraroig, colors assignats',
    src: webbLRD, id: 'littlereddots', mission: 'James Webb (NIRCam)', year: 'Gener de 2025',
    caption: 'Sis Little Red Dots. «z» indica com de lluny (i d\'antic) és cadascun.',
    credit: 'NASA, ESA, CSA, STScI, Dale Kocevski (Colby College)',
    url: 'https://esawebb.org/images/littlereddots/',
  },
  'pale-blue-dot': {
    kind: 'real', color: 'color aproximat',
    src: paleBlueDot, id: 'PIA23645', mission: 'Voyager 1', year: '1990 (reprocessada el 2020)',
    caption: 'La Terra, un punt blau pàl·lid dins el raig de llum, a la dreta del centre.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA23645',
  },
  'golden-record': {
    kind: 'real', color: 'color natural',
    src: goldenRecord, id: 'PIA14113', mission: 'Voyager', year: '1977',
    caption: 'El Disc d\'Or que porten les dues Voyager.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA14113',
  },
  'golden-record-install': {
    kind: 'real', color: 'color natural',
    src: goldenInstall, id: 'PIA21740', mission: 'Voyager 1', year: '1977',
    caption: 'Enginyers fixant la tapa del Disc d\'Or a la Voyager 1.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA21740',
  },
  'pale-blue-dot-crop': {
    kind: 'real', color: 'color aproximat',
    src: paleCrop, id: 'PIA23645', mission: 'Voyager 1', year: '14 de febrer de 1990',
    caption: 'La Terra, a 6.000 milions de km: ocupa menys d\'un píxel.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA23645',
  },
  'pale-blue-dot-earth': {
    kind: 'real', color: 'color aproximat',
    src: paleEarth, id: 'PIA23645', mission: 'Voyager 1', year: '14 de febrer de 1990',
    caption: 'Ampliació de la foto original al voltant de la Terra (480 × 480 píxels de 5.230).',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA23645',
  },
  'eht-m87-square': {
    kind: 'dades', color: 'ràdio, color fals',
    src: m87Square, id: 'eso1907a', mission: 'Event Horizon Telescope', year: '10 d\'abril de 2019',
    caption: 'M87*: reconstrucció a partir de dades de ràdio. Color fals.',
    credit: 'EHT Collaboration',
    url: 'https://www.eso.org/public/images/eso1907a/',
  },
  'eht-m87-2018': {
    kind: 'dades', color: 'ràdio, color fals',
    src: m8718, id: 'arXiv:2505.10333, fig. 5', mission: 'Event Horizon Telescope', year: 'dades d\'abril de 2018',
    caption: 'M87* l\'abril de 2018: reconstrucció a partir de dades de ràdio (centrada i escalada perquè l\'anell tingui la mateixa mida angular que la de 2017).',
    credit: 'R. Dahale, I. Cho et al., EHT Collaboration (CC BY 4.0)',
    url: 'https://arxiv.org/abs/2505.10333',
  },
  'jades-0': {
    kind: 'real', color: 'infraroig, colors assignats',
    src: jades0, id: 'JADES2', mission: 'James Webb (NIRCam)', year: '2023',
    caption: 'Camp profund JADES, en infraroig (colors assignats).',
    credit: 'NASA, ESA, CSA, B. Robertson (UC Santa Cruz), B. Johnson (CfA), S. Tacchella (Cambridge), M. Rieke (Arizona), D. Eisenstein (CfA), A. Pagan (STScI)',
    url: 'https://esawebb.org/images/JADES2/',
  },
  'jades-1': {
    kind: 'real', color: 'infraroig, colors assignats',
    src: jades1, id: 'JADES2', mission: 'James Webb (NIRCam)', year: '2023',
    caption: 'Zoom ×4.', credit: 'NASA, ESA, CSA, B. Robertson, B. Johnson, S. Tacchella, M. Rieke, D. Eisenstein, A. Pagan',
    url: 'https://esawebb.org/images/JADES2/',
  },
  'jades-2': {
    kind: 'real', color: 'infraroig, colors assignats',
    src: jades2, id: 'JADES2', mission: 'James Webb (NIRCam)', year: '2023',
    caption: 'Zoom ×16.', credit: 'NASA, ESA, CSA, B. Robertson, B. Johnson, S. Tacchella, M. Rieke, D. Eisenstein, A. Pagan',
    url: 'https://esawebb.org/images/JADES2/',
  },
  chime: {
    kind: 'real', color: 'color real',
    src: chime, id: 'Wikimedia Commons', mission: 'Radiotelescopi CHIME (Canadà)', year: '9 d\'agost de 2019',
    caption: 'CHIME: quatre cilindres de 20 × 100 m, sense parts mòbils. Escolta de 400 a 800 MHz.',
    credit: 'Z22 / Wikimedia Commons (CC BY-SA 4.0)',
    url: 'https://commons.wikimedia.org/wiki/File:Canadian_Hydrogen_Intensity_Mapping_Experiment_-_overall.jpg',
  },
  'webb-mirror': {
    kind: 'real', color: 'color real',
    src: webbMirror, id: 'weic2201a', mission: 'James Webb, a terra', year: 'Proves abans del llançament',
    caption: 'El mirall de 6,5 m: 18 hexàgons recoberts d\'or. Als costats, el para-sol plegat.',
    credit: 'NASA/Chris Gunn',
    url: 'https://esawebb.org/images/weic2201a/',
  },
};

// Crèdits de textures (no són fotos, però es basen en dades reals)
export const TEXTURE_CREDITS = [
  'Cel: 9.931 estrelles reals (Hipparcos i XHIP, via d3-celestial, © Olaf Frohn, BSD-3). Via Làctia: mapa de Tycho, NASA/Goddard SVS.',
  'La Terra: Blue Marble, núvols, llums nocturnes i màscara d\'oceans de la NASA (domini públic), via el paquet earth-visualization.',
  'Fons de microones: mapa SMICA de Planck (PR3, 2018), ESA i Planck Collaboration, via IRSA/IPAC. Reprojectat a equirectangular i recolorit (escala per rang, no en µK).',
  // https://www.solarsystemscope.com/textures/ · https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_8k_saturn.jpg
  'Júpiter, Saturn i els anells: Solar System Scope (CC BY 4.0), a partir de dades de la NASA.',
  // https://astrogeology.usgs.gov/search/map/europa_voyager_galileo_ssi_global_mosaic_500m
  // https://photojournal.jpl.nasa.gov/catalog/PIA19048 · còpia del mosaic: npm astraeus-data 0.15.2
  'Europa: mosaic de Voyager i Galileo (USGS Astrogeology / NASA, domini públic) i foto PIA19048 (NASA/JPL-Caltech/SETI Institute). Relleu i part del color, estimats.',
  // https://astrogeology.usgs.gov/search/map/io_galileo_ssi_global_color_merge_mosaic_1km
  'Io: mosaic en color de la Galileo (USGS Astrogeology / NASA, domini públic). Color ajustat amb una foto de la Galileo (NASA/JPL).',
  // https://science.nasa.gov/photojournal/color-maps-of-enceladus-2014/
  'Encèlad: mapa global de Cassini PIA18435 (NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute). Relleu estimat.',
  // https://science.nasa.gov/photojournal/titan-global-map-june-2015/
  // https://github.com/nasa/NASA-3D-Resources · refets a scripts/models.mjs i src/core/models.js
  'Models 3D de Cassini, Huygens, Voyager i James Webb: NASA 3D Resources (domini públic). Materials i llum, refets.',
  'Tità: mapa infraroig de Cassini PIA19658 (NASA/JPL-Caltech/Space Science Institute).',
];
