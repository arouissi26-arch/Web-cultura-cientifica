import { LEVELS, IMAGE_KINDS } from '../content/ca.js';

// ─────────────────────────────────────────────────────────────
//  Segells de certesa i etiquetes del tipus d'imatge.
//  Segell = forma + color + paraula (cercle ple, mig cercle, cercle discontinu, creu).
//  Etiqueta d'imatge = rectangle monocrom amb una icona (visor, ona, cub, estrella):
//  així no es confon mai amb un segell.
// ─────────────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SEAL_SVG = {
  fet: '<circle cx="8" cy="8" r="6.2" fill="currentColor"/>',
  hip: '<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 2.4a5.6 5.6 0 0 0 0 11.2z" fill="currentColor"/>',
  esp: '<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-dasharray="2.6 2.2"/>',
  fals: '<path d="M3.2 3.2l9.6 9.6M12.8 3.2l-9.6 9.6" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
};
const KIND_SVG = {
  real: '<path d="M1.5 5V1.5H5M11 1.5h3.5V5M14.5 11v3.5H11M5 14.5H1.5V11" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/>',
  dades: '<path d="M1 9h2.4l1.8-5.5 2.6 9 2.2-7 1.6 3.5H15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  sim: '<path d="M8 1.5l6 3.2v6.6l-6 3.2-6-3.2V4.7zM2 4.7l6 3.2 6-3.2M8 7.9v6.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  fant: '<path d="M8 1l1.7 5.3L15 8l-5.3 1.7L8 15l-1.7-5.3L1 8l5.3-1.7z" fill="currentColor"/>',
};

export function sealHTML(level, { long = true } = {}) {
  if (!level || !LEVELS[level]) return '<span class="seal seal--none" aria-hidden="true"></span>';
  return (
    `<span class="seal seal--${level}"><svg viewBox="0 0 16 16" aria-hidden="true">${SEAL_SVG[level]}</svg>` +
    `<b>${esc(long ? LEVELS[level].label : LEVELS[level].label.split(' ')[0])}</b></span>`
  );
}

export function kindHTML(kind, detail = '') {
  const K = IMAGE_KINDS[kind];
  if (!K) return '';
  return (
    `<span class="kind kind--${kind}"><svg viewBox="0 0 16 16" aria-hidden="true">${KIND_SVG[kind]}</svg><b>${esc(K.label)}</b></span>` +
    (detail ? `<span class="kind__t">${esc(detail)}</span>` : '')
  );
}

export function claimsHTML(claims = []) {
  return claims
    .map((c) => `<li class="claim claim--${c.l || 'none'}">${sealHTML(c.l)}<span class="claim__t">${esc(c.t)}</span></li>`)
    .join('');
}
