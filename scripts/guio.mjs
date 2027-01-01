// ─────────────────────────────────────────────────────────────
//  Genera GUIO.md a partir de src/content/ca.js i compta les paraules.
//  Ús: npm run guio
//  El guió viu a ca.js (camp `say` de cada beat): si el canvieu, torneu a executar-ho.
// ─────────────────────────────────────────────────────────────
import { writeFileSync } from 'node:fs';
import { BEATS, CHAPTERS, LEVELS, IMAGE_KINDS, PRESENTERS, PREGUNTES, WPM, paraules } from '../src/content/ca.js';

const words = paraules;
const mmss = (x) => { const s = Math.round(x); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Enllaços a les fonts primàries (per beat)
const LINKS = {
  europa: ['NASA, Europa Clipper: https://science.nasa.gov/mission/europa-clipper/', 'Imatge PIA19048: https://photojournal.jpl.nasa.gov/catalog/PIA19048'],
  'europa-tall': ['Kivelson et al., Science 289, 1340 (2000): https://doi.org/10.1126/science.289.5483.1340', 'NASA, oceà d\'Europa: https://science.nasa.gov/jupiter/jupiter-moons/europa/'],
  marees: ['NASA, Ingredients for Life: https://europa.nasa.gov/why-europa/ingredients-for-life/', 'NASA, Evidence for an Ocean: https://europa.nasa.gov/why-europa/evidence-for-an-ocean/', 'NASA, Io: https://science.nasa.gov/jupiter/jupiter-moons/io/'],
  'europa-co2': ['ESA/Webb, Spectroscopy with Webb: https://esawebb.org/about/general/spectroscopy-with-webb/', 'Villanueva et al., Science 381, 1305 (2023): https://doi.org/10.1126/science.adg4270', 'Trumbo i Brown, Science 381, 1308 (2023): https://doi.org/10.1126/science.adg4155'],
  encelad: ['Thomas et al., Icarus 264, 37 (2016): https://doi.org/10.1016/j.icarus.2015.08.037'],
  gueisers: ['Porco et al., Science 311, 1393 (2006): https://doi.org/10.1126/science.1123013', 'Postberg et al., Nature 618, 489 (2023): https://doi.org/10.1038/s41586-023-05987-9'],
  'mite-vida': ['NASA, Encèlad: https://science.nasa.gov/saturn/moons/enceladus/', 'Postberg et al., Nature 618, 489 (2023): https://doi.org/10.1038/s41586-023-05987-9'],
  huygens: ['Huygens, PIA07232: https://photojournal.jpl.nasa.gov/catalog/PIA07232', 'Iess et al., Science 337, 457 (2012): https://doi.org/10.1126/science.1219631', 'Petricca et al., Nature 648, 556 (2025)'],
  tita: ['NASA, Tità: https://science.nasa.gov/saturn/moons/titan/facts/'],
  clipper: ['https://science.nasa.gov/mission/europa-clipper/', 'Dragonfly: https://science.nasa.gov/mission/dragonfly/'],
  espaitemps: ['GPS i relativitat: Ashby, Living Rev. Relativ. 6, 1 (2003): https://doi.org/10.12942/lrr-2003-1', 'Abbott et al., PRL 116, 061102 (2016): https://doi.org/10.1103/PhysRevLett.116.061102'],
  hulse: ['Hulse i Taylor, ApJ 195, L51 (1975): https://doi.org/10.1086/181708', 'Weisberg i Taylor (2005): https://arxiv.org/abs/astro-ph/0407149', 'Nobel 1993: https://www.nobelprize.org/prizes/physics/1993/summary/'],
  ligo: ['LIGO Caltech: https://www.ligo.caltech.edu/page/what-is-interferometer', 'LIGO’s Interferometer (300 rebots): https://www.ligo.caltech.edu/page/ligos-ifo'],
  fusio: ['Abbott et al., PRL 116, 061102 (2016): https://doi.org/10.1103/PhysRevLett.116.061102', 'GWOSC: https://gwosc.org/events/GW150914/'],
  dades: ['Per què dos detectors: https://www.ligo.caltech.edu/page/ligo-detectors', 'GWOSC (dades de la figura 1, CC BY 4.0): https://gwosc.org/events/GW150914/', 'Nobel 2017: https://www.nobelprize.org/prizes/physics/2017/summary/'],
  gw170817: ['Abbott et al., PRL 119, 161101 (2017): https://doi.org/10.1103/PhysRevLett.119.161101', 'Watson et al., Nature (2019), estronci: https://doi.org/10.1038/s41586-019-1676-3 (arXiv:1910.10510)'],
  'mites-ones': ['Weber, PRL 22, 1320 (1969): https://doi.org/10.1103/PhysRevLett.22.1320', 'BICEP2/Keck i Planck, PRL 114, 101301 (2015): https://doi.org/10.1103/PhysRevLett.114.101301'],
  'ones-avui': ['GWTC-6.0 (490 senyals): https://www.ligo.caltech.edu/news/ligo20261216 · https://arxiv.org/abs/2612.29073', 'Masses: https://gwosc.org/eventapi/', 'NANOGrav, ApJL 951, L8 (2023): https://doi.org/10.3847/2041-8213/acdac6', 'NANOGrav, ApJL 951, L11 (2023): https://doi.org/10.3847/2041-8213/acdc91'],
  'que-es': ['Origen dels forats negres gegants (revisió): https://arxiv.org/abs/2110.10175', 'NASA, Black Hole Types: https://science.nasa.gov/universe/black-holes/types/', 'Radi de Schwarzschild de la Terra: 2GM/c² = 2 · 6,674·10⁻¹¹ · 5,972·10²⁴ / (2,998·10⁸)² ≈ 8,87 mm'],
  disc: ['EHT, ApJL 875, L5 (2019): https://doi.org/10.3847/2041-8213/ab0f43'],
  eht: ['ESO, eso1907: https://www.eso.org/public/news/eso1907/'],
  caiguda: ['NASA Goddard, SVS 14576: https://svs.gsfc.nasa.gov/14576/'],
  m87: ['EHT, ApJL 875, L1 (2019): https://doi.org/10.3847/2041-8213/ab0ec7', 'EHT, ApJL 875, L4 (2019): https://doi.org/10.3847/2041-8213/ab0e85'],
  'mites-fn': ['NASA, Black Hole Basics: https://science.nasa.gov/universe/black-holes/'],
  sgra: ['ESO, eso2208: https://www.eso.org/public/news/eso2208-eht-mw/', 'EHT, ApJL 930, L12 (2022): https://doi.org/10.3847/2041-8213/ac6674'],
'eht-avui': ['EHT, M87* 2018, A&A 681, A79 (2024): https://doi.org/10.1051/0004-6361/202347932', 'Imatge de 2018: Dahale et al. (EHT), https://arxiv.org/abs/2505.10333 (CC BY 4.0)', 'EHT, M87* 2017, 2018 i 2021: https://arxiv.org/abs/2509.24593'],
  frb: ['FRB 20250316A, ApJL 989 (2025): https://arxiv.org/abs/2506.19006', 'Macquart et al., Nature (2020): https://doi.org/10.1038/s41586-020-2300-2 (arXiv:2005.13161)', 'Lorimer et al., Science 318, 777 (2007): https://doi.org/10.1126/science.1147532', 'CHIME/FRB, Nature 587, 54 (2020): https://doi.org/10.1038/s41586-020-2863-y', 'Segon catàleg CHIME/FRB: https://arxiv.org/abs/2601.09399'],
  magnetar: ['Kaspi i Beloborodov / revisió de camps: https://arxiv.org/abs/2005.10828', 'Bochenek et al., Nature 587, 59 (2020): https://doi.org/10.1038/s41586-020-2872-x'],
  peryton: ['Petroff et al., MNRAS 451, 3933 (2015): https://doi.org/10.1093/mnras/stv1242'],
  webb: ['NASA, Webb FAQ: https://science.nasa.gov/mission/webb/webb-faqs/', 'Foto: NASA/Chris Gunn, https://esawebb.org/images/weic2201a/'],
  lrd: ['Matthee et al., ApJ 963, 129 (2024): https://arxiv.org/abs/2306.05448', 'Naidu et al.: https://arxiv.org/abs/2503.16596', 'de Graaff et al.: https://arxiv.org/abs/2511.21820', 'JADES (ESA/Webb): https://esawebb.org/images/JADES2/'],
  'lrd-mites': ['Chworowsky et al. (2024): https://arxiv.org/abs/2311.14804', 'Little Red Dots (ESA/Webb): https://esawebb.org/images/littlereddots/'],
  orc: ['Norris et al., PASA 38, e003 (2021): https://doi.org/10.1017/pasa.2020.52', 'Coil et al., Nature 625, 459 (2024): https://doi.org/10.1038/s41586-023-06752-8'],
  vora: ['Planck Collaboration, A&A 641, A6 (2020): https://arxiv.org/abs/1807.06209'],
  terra: ['PIA23645: https://photojournal.jpl.nasa.gov/catalog/PIA23645'],
};

const lvl = (l) => (l ? LEVELS[l].label.toUpperCase() : '—');
const kinds = (b) =>
  (b.imgSeq || (b.img ? [b.img] : []))
    .filter((x) => x && IMAGE_KINDS[x.k])
    .map((x) => `${IMAGE_KINDS[x.k].label}${x.t ? ` (${x.t})` : ''}`)
    .join(' → ') || '—';

let md = `# ÚLTIMA HORA · Guió\n\n`;
md += `Generat automàticament a partir de \`src/content/ca.js\` amb \`npm run guio\`. **No l'editeu a mà**: canvieu el camp \`say\` de cada beat a \`ca.js\` i torneu a generar-lo.\n\n`;
md += `Ritme de referència: ${WPM} paraules per minut. Les xifres compten com les paraules que es diuen en veu alta. Els textos entre parèntesis són indicacions: no es diuen.\n\n**So:** quan una fitxa diu «🔊 So: 5 s. Espereu», no parleu fins que s'acabi. La resta del temps hi ha silenci: la presentació no té cap so de fons.\n\n**Si aneu tard:** les frases ~~marcades així~~ es poden saltar sense perdre el fil (entre 10 i 18 s per persona).\n\n`;

let totalW = 0;
let totalS = 0;
const perChapter = new Map();
for (const b of BEATS) {
  const w = words(b.say);
  totalW += w;
  totalS += b.sec || 0;
  const k = b.chapter;
  const c = perChapter.get(k) || { w: 0, s: 0 };
  c.w += w;
  c.s += b.sec || 0;
  c.o = (c.o || 0) + [...String(b.say || '').matchAll(/\{\{(.+?)\}\}/g)].reduce((x, m) => x + paraules(m[1]), 0) / WPM * 60;
  perChapter.set(k, c);
}
md += `## Resum\n\n| Part | Qui | Paraules | Temps objectiu | Es pot estalviar |\n|---|---|---:|---:|---:|\n`;
const partName = (k) => (k === -1 ? 'Introducció, crèdits i llegenda' : k === 4 ? 'Final' : `Capítol ${CHAPTERS[k].n}. ${CHAPTERS[k].title}`);
const partWho = (k) => (k === -1 ? `${PRESENTERS[0]} (i tots)` : k === 4 ? 'Tots' : CHAPTERS[k].presenter);
for (const [k, c] of perChapter) md += `| ${partName(k)} | ${partWho(k)} | ${c.w} | ${mmss(c.s)} | ${Math.round(c.o || 0)} s |\n`;
md += `| **Total** | | **${totalW}** | **${mmss(totalS)}** | |\n\n`;
md += `El temps inclou la introducció (45 s, comptant el compte enrere), els moments en què només parla la imatge i els sons. El torn de preguntes no compta.\n\n`;

md += `## Llegenda\n\n- Segells: ${Object.values(LEVELS).map((l) => `**${l.label}** (${l.desc})`).join(' · ')}\n- Imatges: ${Object.values(IMAGE_KINDS).map((l) => `**${l.label}** (${l.desc})`).join(' · ')}\n\n`;

let cur = null;
BEATS.forEach((b, i) => {
  if (b.chapter !== cur) {
    cur = b.chapter;
    md += `\n## ${partName(cur)}\n\n`;
  }
  const title = b.layout === 'void' ? b.id === 'silenci' ? 'Silenci' : 'La tornada (ningú parla)' : b.layout === 'roll' ? 'Crèdits finals i fonts' : b.layout === 'card' ? `${CHAPTERS[b.chapter].n} ${CHAPTERS[b.chapter].title}` : b.big || b.kicker || b.id;
  md += `### ${String(i + 1).padStart(2, '0')} · ${title}\n\n`;
  md += `- **Qui parla:** ${b.who || '—'} · **Temps:** ${Math.round(b.sec || 0)} s · **Paraules:** ${words(b.say)}\n`;
  if (b.so) md += `- 🔊 **${b.so.s > 0 ? `So: ${b.so.s} s. Espereu.` : 'Silenci.'}** ${b.so.t}\n`;
  md += `- **Imatge:** ${kinds(b)}\n`;
  if (b.claims?.length) md += `- **Frases a la pantalla:**\n${b.claims.map((c) => `  - [${lvl(c.l)}] ${c.t}`).join('\n')}\n`;
  if (b.src) md += `- **Font a la pantalla:** ${b.src}\n`;
  if (LINKS[b.id]) md += `- **Enllaços:**\n${LINKS[b.id].map((l) => `  - ${l}`).join('\n')}\n`;
  md += `\n> ${String(b.say || '').replace(/\n/g, ' ').replace(/\{\{/g, '~~').replace(/\}\}/g, '~~').replace(/(\([^)]*\))/g, '*$1*')}\n\n`;
});

md += `\n## Xifres clau (per si us pregunten)\n\n| Dada | Valor | Font |\n|---|---|---|\n`;
const XIFRES = [
  ['Diàmetre d\'Europa', '3.122 km', 'NASA'],
  ['Gel d\'Europa', '15–25 km (NASA); 29 ± 10 km on va passar Juno el 2022, si és gel pur', 'NASA; Levin et al., Nat. Astron. (2025)'],
  ['Oceà d\'Europa', '60–150 km de fondària; ~2 vegades l\'aigua dels oceans de la Terra', 'NASA'],
  ['Diàmetre d\'Encèlad', '~500 km', 'NASA'],
  ['Temperatura de Tità', '−179 °C', 'ESA/NASA'],
  ['Europa Clipper', 'Llançament 14/10/2024; assistència de la Terra 3/12/2026; Júpiter, abril del 2030', 'NASA'],
  ['Dragonfly', 'Llançament, no abans del juliol de 2028', 'NASA'],
  ['GW150914', '36 + 29 → 62 masses solars; ~3 masses solars en ones; 35 → 150 Hz en 0,2 s (fins a 250 Hz en el xoc)', 'Abbott et al., PRL 116, 061102'],
  ['Retard Livingston–Hanford', '6,9 ms (+0,5/−0,4)', 'Abbott et al. (2016)'],
  ['Moviment dels miralls', '~4·10⁻¹⁸ m (deformació ~10⁻²¹ × 4 km), ~400 vegades menys que un protó', 'Càlcul a partir de LIGO'],
  ['Catàleg GWTC-6.0', '490 candidats amb més d\'un 50 % de probabilitat de ser reals (desembre de 2026)', 'LIGO, arXiv:2612.29073'],
  ['GW170817', 'Raigs gamma 1,7 s després de les ones', 'Abbott et al., PRL 119, 161101'],
  ['M87*', '6.500 milions de masses solars; 55 milions d\'anys llum; publicada el 10/4/2019', 'EHT, ApJL 875'],
  ['Sagitari A*', '4 milions de masses solars; 27.000 anys llum; publicada el 12/5/2022', 'EHT, ApJL 930'],
  ['Ombra vs. horitzó', '~2,5 vegades més gran', 'ESO, eso1907'],
  ['FRB 20200428', 'DM = 332,7 pc/cm³ → ~6,5 s de retard entre 800 i 400 MHz', 'CHIME/FRB, Nature 587, 54'],
  ['CHIME', '4 cilindres de 20 × 100 m, 400–800 MHz; 4.539 esclats al segon catàleg', 'CHIME/FRB, arXiv:2601.09399'],
  ['Púlsar de Hulse i Taylor', '59,03 ms (16,94 voltes per segon); òrbita de 7,75 h que s\'encongeix uns 3 mm per volta', 'Weisberg i Taylor (2005)'],
  ['Magnetar', 'Camp de més de 10¹⁴ gauss: més de cent bilions de vegades el terrestre (~0,5 gauss)', 'arXiv:2005.10828'],
  ['ORC', 'Al voltant d\'un milió d\'anys llum (300–500 kpc); descoberts amb el radiotelescopi ASKAP', 'Norris et al., PASA (2021); arXiv:2312.06387'],
  ['Pale Blue Dot', '14/2/1990, a ~6.000 milions de km; la Terra ocupa ~0,12 píxels', 'NASA/JPL, PIA23645'],
];
for (const x of XIFRES) md += `| ${x[0]} | ${x[1]} | ${x[2]} |\n`;

md += `\n## ${PREGUNTES.length} preguntes probables del professor\n\nCadascuna té un nom: respon qui ha fet el capítol. Si no ho sabeu, dir «no ho sé segur» també és una bona resposta.\n\n`;
for (const who of PRESENTERS) {
  md += `### ${who}\n\n`;
  for (const p of PREGUNTES.filter((x) => x.who === who)) md += `- **${p.q}**  \n  ${p.a}\n`;
  md += '\n';
}

writeFileSync(new URL('../GUIO.md', import.meta.url), md);
console.log(`GUIO.md: ${BEATS.length} beats, ${totalW} paraules, ${mmss(totalS)} de temps objectiu (${(totalW / WPM).toFixed(1)} min de text a ${WPM} p/min).`);
for (const [k, c] of perChapter) console.log(`  ${partName(k)}: ${c.w} paraules, ${mmss(c.s)}`);
