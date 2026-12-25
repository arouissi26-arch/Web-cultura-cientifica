// ─────────────────────────────────────────────────────────────
//  Genera GUIO.md a partir de src/content/ca.js i compta les paraules.
//  Ús: npm run guio
//  El guió viu a ca.js (camp `say` de cada beat): si el canvieu, torneu a executar-ho.
// ─────────────────────────────────────────────────────────────
import { writeFileSync } from 'node:fs';
import { BEATS, CHAPTERS, LEVELS, IMAGE_KINDS, PRESENTERS } from '../src/content/ca.js';

const WPM = 130;
const words = (t) => {
  const x = String(t || '').replace(/\([^)]*\)/g, ' ').trim();
  return x ? x.split(/\s+/).length : 0;
};
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// Enllaços a les fonts primàries (per beat)
const LINKS = {
  europa: ['NASA, Europa Clipper: https://science.nasa.gov/mission/europa-clipper/', 'Imatge PIA19048: https://photojournal.jpl.nasa.gov/catalog/PIA19048'],
  'europa-tall': ['Kivelson et al., Science 289, 1340 (2000): https://doi.org/10.1126/science.289.5483.1340', 'NASA, oceà d\'Europa: https://science.nasa.gov/jupiter/jupiter-moons/europa/'],
  marees: ['NASA, Ingredients for Life: https://europa.nasa.gov/why-europa/ingredients-for-life/', 'NASA, Evidence for an Ocean: https://europa.nasa.gov/why-europa/evidence-for-an-ocean/', 'NASA, Io: https://science.nasa.gov/jupiter/jupiter-moons/io/'],
  'europa-co2': ['ESA/Webb, Spectroscopy with Webb: https://esawebb.org/about/general/spectroscopy-with-webb/', 'Villanueva et al., Science 381, 1305 (2023): https://doi.org/10.1126/science.adg4270', 'Trumbo i Brown, Science 381, 1308 (2023): https://doi.org/10.1126/science.adg4155'],
  encelad: ['Thomas et al., Icarus 264, 37 (2016): https://doi.org/10.1016/j.icarus.2015.08.037'],
  gueisers: ['Porco et al., Science 311, 1393 (2006): https://doi.org/10.1126/science.1123013', 'Postberg et al., Nature 618, 489 (2023): https://doi.org/10.1038/s41586-023-05987-9'],
  'mite-vida': ['NASA Astrobiology: https://astrobiology.nasa.gov/'],
  tita: ['Iess et al., Science 337, 457 (2012): https://doi.org/10.1126/science.1219631', 'Petricca et al., Nature 648, 556 (2025)', 'Huygens, PIA07232: https://photojournal.jpl.nasa.gov/catalog/PIA07232'],
  clipper: ['https://science.nasa.gov/mission/europa-clipper/', 'Dragonfly: https://science.nasa.gov/mission/dragonfly/'],
  espaitemps: ['Abbott et al., PRL 116, 061102 (2016): https://doi.org/10.1103/PhysRevLett.116.061102'],
  hulse: ['Hulse i Taylor, ApJ 195, L51 (1975): https://doi.org/10.1086/181708', 'Nobel 1993: https://www.nobelprize.org/prizes/physics/1993/summary/'],
  ligo: ['LIGO Caltech: https://www.ligo.caltech.edu/page/what-is-interferometer', 'LIGO’s Interferometer (300 rebots): https://www.ligo.caltech.edu/page/ligos-ifo'],
  fusio: ['Abbott et al., PRL 116, 061102 (2016): https://doi.org/10.1103/PhysRevLett.116.061102', 'GWOSC: https://gwosc.org/events/GW150914/'],
  dades: ['Per què dos detectors: https://www.ligo.caltech.edu/page/ligo-detectors', 'GWOSC (dades de la figura 1, CC BY 4.0): https://gwosc.org/events/GW150914/', 'Nobel 2017: https://www.nobelprize.org/prizes/physics/2017/summary/'],
  gw170817: ['Abbott et al., PRL 119, 161101 (2017): https://doi.org/10.1103/PhysRevLett.119.161101', 'Watson et al., Nature (2019), estronci: https://doi.org/10.1038/s41586-019-1676-3 (arXiv:1910.10510)'],
  'mites-ones': ['Weber, PRL 22, 1320 (1969): https://doi.org/10.1103/PhysRevLett.22.1320', 'BICEP2/Keck i Planck, PRL 114, 101301 (2015): https://doi.org/10.1103/PhysRevLett.114.101301'],
  'ones-avui': ['GWTC-6.0 (490 senyals): https://www.ligo.caltech.edu/news/ligo20261216 · https://arxiv.org/abs/2612.29073', 'Masses: https://gwosc.org/eventapi/', 'NANOGrav, ApJL 951, L8 (2023): https://doi.org/10.3847/2041-8213/acdac6', 'NANOGrav, ApJL 951, L11 (2023): https://doi.org/10.3847/2041-8213/acdc91'],
  'que-es': ['Origen dels forats negres gegants (revisió): https://arxiv.org/abs/2110.10175', 'NASA, Black Hole Types: https://science.nasa.gov/universe/black-holes/types/', 'Radi de Schwarzschild de la Terra: 2GM/c² = 2 · 6,674·10⁻¹¹ · 5,972·10²⁴ / (2,998·10⁸)² ≈ 8,87 mm'],
  disc: ['EHT, ApJL 875, L5 (2019): https://doi.org/10.3847/2041-8213/ab0f43'],
  eht: ['ESO, eso1907: https://www.eso.org/public/news/eso1907/'],
  caiguda: ['ESO, eso1907: https://www.eso.org/public/news/eso1907/'],
  m87: ['EHT, ApJL 875, L1 (2019): https://doi.org/10.3847/2041-8213/ab0ec7', 'EHT, ApJL 875, L4 (2019): https://doi.org/10.3847/2041-8213/ab0e85'],
  'mites-fn': ['NASA, Black holes: https://science.nasa.gov/universe/black-holes/'],
  sgra: ['EHT, ApJL 930, L12 (2022): https://doi.org/10.3847/2041-8213/ac6674'],
  'eht-avui': ['ESO, eso2406 (2024): https://www.eso.org/public/news/eso2406/', 'EHT, M87* 2021 (16/9/2025): https://eventhorizontelescope.org/', 'Base del raig, A&A (2026): https://arxiv.org/abs/2512.08970 · https://www.mpg.de/26046785/probing-the-jet-base-of-m87-s-supermassive-black-hole'],
  frb: ['FRB 20250316A, ApJL 989 (2025): https://arxiv.org/abs/2506.19006', 'Macquart et al., Nature (2020): https://doi.org/10.1038/s41586-020-2300-2 (arXiv:2005.13161)', 'Lorimer et al., Science 318, 777 (2007): https://doi.org/10.1126/science.1147532', 'CHIME/FRB, Nature 587, 54 (2020): https://doi.org/10.1038/s41586-020-2863-y', 'Segon catàleg CHIME/FRB: https://arxiv.org/abs/2601.09399'],
  magnetar: ['Bochenek et al., Nature 587, 59 (2020): https://doi.org/10.1038/s41586-020-2872-x'],
  peryton: ['Petroff et al., MNRAS 451, 3933 (2015): https://doi.org/10.1093/mnras/stv1242'],
  webb: ['NASA, Webb FAQ: https://science.nasa.gov/mission/webb/webb-faqs/', 'Foto: NASA/Chris Gunn, https://esawebb.org/images/weic2201a/'],
  lrd: ['Matthee et al., ApJ 963, 129 (2024)', 'JADES (ESA/Webb): https://esawebb.org/images/JADES2/'],
  'lrd-mites': ['Labbé et al., Nature 616, 266 (2023): https://doi.org/10.1038/s41586-023-05786-2', 'Little Red Dots (ESA/Webb): https://esawebb.org/images/littlereddots/'],
  orc: ['Norris et al., PASA 38, e003 (2021): https://doi.org/10.1017/pasa.2020.52', 'Coil et al., Nature 625, 459 (2024): https://doi.org/10.1038/s41586-023-06752-8'],
  allunyament: ['PIA23645: https://photojournal.jpl.nasa.gov/catalog/PIA23645'],
};

const lvl = (l) => (l ? LEVELS[l].label.toUpperCase() : '—');
const kinds = (b) =>
  (b.imgSeq || (b.img ? [b.img] : []))
    .filter((x) => x && IMAGE_KINDS[x.k])
    .map((x) => `${IMAGE_KINDS[x.k].label}${x.t ? ` (${x.t})` : ''}`)
    .join(' → ') || '—';

let md = `# ÚLTIMA HORA · Guió\n\n`;
md += `Generat automàticament a partir de \`src/content/ca.js\` amb \`npm run guio\`. **No l'editeu a mà**: canvieu el camp \`say\` de cada beat a \`ca.js\` i torneu a generar-lo.\n\n`;
md += `Ritme de referència: ${WPM} paraules per minut. Els noms \`[Nom 1]\`…\`[Nom 4]\` es canvien a \`PRESENTERS\` de \`ca.js\`.\n\n`;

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
  perChapter.set(k, c);
}
md += `## Resum\n\n| Part | Qui | Paraules | Temps objectiu |\n|---|---|---:|---:|\n`;
const partName = (k) => (k === -1 ? 'Introducció, crèdits i llegenda' : k === 4 ? 'Final' : `Capítol ${CHAPTERS[k].n}. ${CHAPTERS[k].title}`);
const partWho = (k) => (k === -1 ? `${PRESENTERS[0]} (i tots)` : k === 4 ? 'Tots' : CHAPTERS[k].presenter);
for (const [k, c] of perChapter) md += `| ${partName(k)} | ${partWho(k)} | ${c.w} | ${mmss(c.s)} |\n`;
md += `| **Total** | | **${totalW}** | **${mmss(totalS)}** |\n\n`;
md += `La introducció (42 s) i el silenci del forat negre (6 s) no tenen text. El torn de preguntes no compta.\n\n`;

md += `## Llegenda\n\n- Segells: ${Object.values(LEVELS).map((l) => `**${l.label}** (${l.desc})`).join(' · ')}\n- Imatges: ${Object.values(IMAGE_KINDS).map((l) => `**${l.label}** (${l.desc})`).join(' · ')}\n\n`;

let cur = null;
BEATS.forEach((b, i) => {
  if (b.chapter !== cur) {
    cur = b.chapter;
    md += `\n## ${partName(cur)}\n\n`;
  }
  const title = b.layout === 'void' ? 'Silenci (6 s)' : b.layout === 'roll' ? 'Crèdits finals i fonts' : b.layout === 'card' ? `${CHAPTERS[b.chapter].n} ${CHAPTERS[b.chapter].title}` : b.big || b.kicker || b.id;
  md += `### ${String(i + 1).padStart(2, '0')} · ${title}\n\n`;
  md += `- **Qui parla:** ${b.who || '—'} · **Temps:** ${b.sec || 0} s · **Paraules:** ${words(b.say)}\n`;
  md += `- **Imatge:** ${kinds(b)}\n`;
  if (b.claims?.length) md += `- **Frases a la pantalla:**\n${b.claims.map((c) => `  - [${lvl(c.l)}] ${c.t}`).join('\n')}\n`;
  if (b.src) md += `- **Font a la pantalla:** ${b.src}\n`;
  if (LINKS[b.id]) md += `- **Enllaços:**\n${LINKS[b.id].map((l) => `  - ${l}`).join('\n')}\n`;
  md += `\n> ${String(b.say || '').replace(/\n/g, ' ')}\n\n`;
});

md += `\n## Xifres clau (per si us pregunten)\n\n| Dada | Valor | Font |\n|---|---|---|\n`;
const XIFRES = [
  ['Diàmetre d\'Europa', '3.122 km', 'NASA'],
  ['Gel d\'Europa', '15–25 km (NASA); ~29 ± 10 km on va mesurar Juno', 'NASA; Levin et al., Nat. Astron. (2025)'],
  ['Oceà d\'Europa', '60–150 km de fondària; ~2 vegades l\'aigua dels oceans de la Terra', 'NASA'],
  ['Diàmetre d\'Encèlad', '~500 km', 'NASA'],
  ['Temperatura de Tità', '−179 °C', 'ESA/NASA'],
  ['Europa Clipper', 'Llançament 14/10/2024; assistència de la Terra 3/12/2026; Júpiter 11/4/2030', 'NASA'],
  ['Dragonfly', 'Llançament previst el juliol de 2028', 'NASA'],
  ['GW150914', '36 + 29 → 62 masses solars; ~3 masses solars en ones; 35 → 250 Hz en 0,2 s', 'Abbott et al., PRL 116, 061102'],
  ['Retard Livingston–Hanford', '6,9 ms (+0,5/−0,4)', 'Abbott et al. (2016)'],
  ['Moviment dels miralls', '~4·10⁻¹⁸ m (deformació ~10⁻²¹ × 4 km), ~400 vegades menys que un protó', 'Càlcul a partir de LIGO'],
  ['Catàleg GWTC-4.0', '218 candidats (2025)', 'arXiv:2508.18080'],
  ['GW170817', 'Raigs gamma 1,7 s després de les ones', 'Abbott et al., PRL 119, 161101'],
  ['M87*', '6.500 milions de masses solars; 55 milions d\'anys llum; publicada el 10/4/2019', 'EHT, ApJL 875'],
  ['Sagitari A*', '4 milions de masses solars; 27.000 anys llum; publicada el 12/5/2022', 'EHT, ApJL 930'],
  ['Ombra vs. horitzó', '~2,5 vegades més gran', 'ESO, eso1907'],
  ['FRB 20200428', 'DM = 332,7 pc/cm³ → ~6,5 s de retard entre 800 i 400 MHz', 'CHIME/FRB, Nature 587, 54'],
  ['CHIME', '4 cilindres de 20 × 100 m, 400–800 MHz; 4.539 esclats al segon catàleg', 'CHIME/FRB, arXiv:2601.09399'],
  ['Magnetar', 'Camp de fins a ~10¹⁵ vegades el terrestre', 'NASA'],
  ['ORC', '~1 milió d\'anys llum; descoberts el 2019 amb ASKAP', 'Norris et al., PASA (2021)'],
  ['Pale Blue Dot', '14/2/1990, a ~6.000 milions de km; la Terra ocupa ~0,12 píxels', 'NASA/JPL, PIA23645'],
];
for (const x of XIFRES) md += `| ${x[0]} | ${x[1]} | ${x[2]} |\n`;

md += `\n## 10 preguntes probables del professor (i respostes curtes)\n\n`;
const PREG = [
  ['Com sabeu que Europa té un oceà si ningú no l\'ha vist?', 'No ho sabem del cert: per això porta el segell d\'hipòtesi. La prova principal és el camp magnètic induït que va mesurar Galileo (Kivelson, 2000), que s\'explica bé amb una capa d\'aigua salada conductora. Europa Clipper ho comprovarà a partir del 2030.'],
  ['Per què Encèlad és «fet provat» i Europa només «hipòtesi»?', 'A Encèlad hi ha dues proves independents: el balanceig (libració) mesurat per Cassini, que exigeix un oceà global, i els guèisers que la sonda va travessar i analitzar. A Europa encara no hi ha cap mesura directa equivalent.'],
  ['Les imatges dels forats negres són fotos?', 'No. Són reconstruccions a partir de dades de ràdio de molts telescopis (interferometria). El color és fals: la llum és de ràdio. Quatre equips independents van obtenir el mateix anell.'],
  ['Com pot LIGO mesurar una cosa més petita que un protó?', 'Amb interferometria: compara dos feixos de làser que fan molts viatges pels braços de 4 km, amb miralls aïllats de les vibracions. No mesura la mida directament, sinó un canvi de fase de la llum.'],
  ['Per què el senyal va arribar abans a Livingston?', 'Perquè l\'ona venia del sud i va passar primer per Louisiana. Amb el retard de ~7 ms i la velocitat de la llum es calcula la zona del cel d\'on venia.'],
  ['Què és la dispersió d\'un FRB?', 'El gas ionitzat de l\'espai frena més les ones de freqüència baixa: arriben més tard. El retard és proporcional a la quantitat d\'electrons travessats (DM), i per tant dona una idea de la distància.'],
  ['Per què dieu que BICEP2 és «fals» si eren científics seriosos?', 'El resultat anunciat era fals perquè el senyal venia de la pols de la Via Làctia. Els mateixos equips ho van corregir amb Planck: és un exemple de com la ciència s\'autocorregeix.'],
  ['Què són exactament els Little Red Dots?', 'Encara no se sap: és el debat obert. La hipòtesi més recent (2025) és que són forats negres embolcallats en gas dens («black hole stars»). Abans es pensava que eren galàxies massa massives.'],
  ['Qui va descobrir els ORC?', 'El radiotelescopi ASKAP (Austràlia) el 2019 (Norris et al., 2021). Només es veuen en ràdio; el Webb no els va descobrir.'],
  ['Les imatges 3D de la presentació són reals?', 'No: totes porten l\'etiqueta. Les esferes són recreacions (algunes amb mapes reals), el forat negre és una simulació física i la malla de l\'espai-temps és una metàfora. Les fotos reals porten l\'etiqueta «Imatge real» i el crèdit.'],
];
PREG.forEach((p, i) => (md += `${i + 1}. **${p[0]}**  \n   ${p[1]}\n`));

writeFileSync(new URL('../GUIO.md', import.meta.url), md);
console.log(`GUIO.md: ${BEATS.length} beats, ${totalW} paraules, ${mmss(totalS)} de temps objectiu (${(totalW / WPM).toFixed(1)} min de text a ${WPM} p/min).`);
for (const [k, c] of perChapter) console.log(`  ${partName(k)}: ${c.w} paraules, ${mmss(c.s)}`);
