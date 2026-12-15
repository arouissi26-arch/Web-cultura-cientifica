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

export const MEDIA = {
  'europa-galileo': {
    src: europaGalileo, id: 'PIA19048', mission: 'Galileo', year: 'Finals dels 90 (processada el 2014)',
    caption: 'Europa en color aproximat al de l\'ull humà.',
    credit: 'NASA/JPL-Caltech/SETI Institute',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA19048',
  },
  'europa-juno': {
    src: europaJuno, id: 'PIA25330', mission: 'Juno', year: '29 de setembre de 2022',
    caption: 'Sobrevol a uns 352 km de la superfície.',
    credit: 'NASA/JPL-Caltech/SwRI/MSSS',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA25330',
  },
  'enceladus-fountains': {
    src: encFountains, id: 'PIA07759', mission: 'Cassini', year: 'Novembre de 2005',
    caption: 'Els dolls del pol sud, a contrallum. Colors falsos per realçar-los.',
    credit: 'NASA/JPL/Space Science Institute',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA07759',
  },
  'enceladus-geysers': {
    src: encGeysers, id: 'PIA11688', mission: 'Cassini', year: '2009',
    caption: 'Guèisers al llarg de les «ratlles de tigre».',
    credit: 'NASA/JPL/Space Science Institute',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA11688',
  },
  'titan-huygens': {
    src: titanHuygens, id: 'PIA07232', mission: 'Huygens (ESA)', year: '14 de gener de 2005',
    caption: 'La superfície de Tità. Els «còdols» del centre fan uns 15 i 4 cm.',
    credit: 'ESA/NASA/JPL/University of Arizona',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA07232',
  },
  'titan-infrared': {
    src: titanIR, id: 'PIA21923', mission: 'Cassini (VIMS)', year: '2018',
    caption: 'Tità en infraroig, a través de la boira. 13 anys de dades.',
    credit: 'NASA/JPL-Caltech/University of Nantes/University of Arizona',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA21923',
  },
  'saturn-earth-smiled': {
    src: saturnSmiled, id: 'PIA17172', mission: 'Cassini', year: '19 de juliol de 2013',
    caption: 'Saturn eclipsant el Sol. La Terra és un punt entre els anells.',
    credit: 'NASA/JPL-Caltech/SSI',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA17172',
  },
  'clipper-water-words': {
    src: clipperWords, id: 'PIA26063', mission: 'Europa Clipper', year: '2024',
    caption: 'La placa real: la paraula «aigua» en més de 100 llengües, en ones de so.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA26063',
  },
  'clipper-chamber': {
    src: clipperChamber, id: 'PIA26064', mission: 'Europa Clipper', year: 'Febrer de 2024',
    caption: 'La nau dins el simulador d\'espai del JPL.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA26064',
  },
  'ligo-hanford': {
    src: ligoHanford, id: 'ligo20150731d', mission: 'LIGO Hanford', year: '2008',
    caption: 'El detector de Hanford (Washington). Cada braç fa 4 km.',
    credit: 'Caltech/MIT/LIGO Lab',
    url: 'https://www.ligo.caltech.edu/WA/image/ligo20150731d',
  },
  'eht-m87': {
    src: ehtM87, id: 'eso1907a', mission: 'Event Horizon Telescope', year: '10 d\'abril de 2019',
    caption: 'M87*: la primera imatge d\'un forat negre.',
    credit: 'EHT Collaboration',
    url: 'https://www.eso.org/public/images/eso1907a/',
  },
  'eht-sgra': {
    src: ehtSgra, id: 'eso2208-eht-mwa', mission: 'Event Horizon Telescope', year: '12 de maig de 2022',
    caption: 'Sagitari A*, el forat negre del centre de la nostra galàxia.',
    credit: 'EHT Collaboration',
    url: 'https://www.eso.org/public/images/eso2208-eht-mwa/',
  },
  'webb-lrd': {
    src: webbLRD, id: 'littlereddots', mission: 'James Webb (NIRCam)', year: 'Gener de 2025',
    caption: 'Sis Little Red Dots. «z» indica com de lluny (i d\'antic) és cadascun.',
    credit: 'NASA, ESA, CSA, STScI, Dale Kocevski (Colby College)',
    url: 'https://esawebb.org/images/littlereddots/',
  },
  'pale-blue-dot': {
    src: paleBlueDot, id: 'PIA23645', mission: 'Voyager 1', year: '1990 (reprocessada el 2020)',
    caption: 'La Terra, un punt blau pàl·lid dins el raig de llum, a la dreta del centre.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA23645',
  },
  'golden-record': {
    src: goldenRecord, id: 'PIA14113', mission: 'Voyager', year: '1977',
    caption: 'El Disc d\'Or que porten les dues Voyager.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA14113',
  },
  'golden-record-install': {
    src: goldenInstall, id: 'PIA21740', mission: 'Voyager 1', year: '1977',
    caption: 'Enginyers fixant la tapa del Disc d\'Or a la Voyager 1.',
    credit: 'NASA/JPL-Caltech',
    url: 'https://photojournal.jpl.nasa.gov/catalog/PIA21740',
  },
};

// Crèdits de textures (no són fotos, però es basen en dades reals)
export const TEXTURE_CREDITS = [
  'Textures de Júpiter i Saturn: Solar System Scope (CC BY 4.0), basades en dades de NASA.',
];
