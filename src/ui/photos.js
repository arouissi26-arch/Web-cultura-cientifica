import { MEDIA } from '../content/media.js';
import { kindHTML } from './marks.js';

// ─────────────────────────────────────────────────────────────
//  Fotos REALS de cada beat. Arriben línia a línia, com una descàrrega de
//  telemetria d'una sonda, amb el segell de la missió i el crèdit exacte.
//  Tecla R: amplia la foto del beat actual a pantalla completa.
// ─────────────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function createPhotos(BEATS) {
  const layer = document.getElementById('photos');
  const groups = new Map();
  for (const b of BEATS) {
    if (!b.media?.length) continue;
    const g = document.createElement('div');
    g.className = `photos photos--${b.media.length}`;
    g.dataset.beat = b.id;
    const figs = b.media.map((key) => {
      const m = MEDIA[key];
      if (!m) throw new Error(`Falta la imatge ${key} a media.js`);
      const f = document.createElement('figure');
      f.className = 'photo';
      f.innerHTML =
        `<div class="photo__frame"><img src="${m.src}" alt="${esc(m.caption)}" decoding="async" draggable="false" />` +
        `<span class="photo__scan" aria-hidden="true"></span></div>` +
        `<figcaption><span class="photo__kind">${kindHTML(m.kind || 'real', m.color || '')}</span>` +
        `<span class="photo__meta">${esc(m.mission)} · ${esc(m.year)}</span>` +
        `<span class="photo__cap">${esc(m.caption)}</span>` +
        `<span class="photo__credit">${esc(m.credit)} · ${esc(m.id)}</span></figcaption>`;
      g.append(f);
      return f;
    });
    layer.append(g);
    groups.set(b.id, { el: g, figs });
  }

  function schedule(tl, { i, b, start, dur, textAt }) {
    if (i > 0) {
      const prev = groups.get(BEATS[i - 1].id);
      if (prev) tl.fromTo(prev.el, { autoAlpha: 1 }, { autoAlpha: 0, duration: Math.min(0.6, dur * 0.25), ease: 'power2.in', immediateRender: false }, start);
    }
    const g = groups.get(b.id);
    if (!g) return;
    // La descàrrega ha d'acabar abans que s'aturi el capçal (al final del beat)
    const n = g.figs.length;
    const end = start + dur;
    const at = Math.max(start + 0.2, Math.min(textAt + 0.5, end - 1.75 - (n - 1) * 0.45));
    tl.fromTo(g.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none', immediateRender: false }, at);
    g.figs.forEach((f, k) => {
      const frame = f.querySelector('.photo__frame');
      const img = f.querySelector('img');
      const scan = f.querySelector('.photo__scan');
      const cap = f.querySelector('figcaption');
      const t0 = at + k * 0.45;
      // Descàrrega línia a línia
      tl.fromTo(img, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'steps(40)', immediateRender: false }, t0);
      tl.fromTo(scan, { top: '0%', autoAlpha: 1 }, { top: '100%', duration: 1.3, ease: 'steps(40)', immediateRender: false }, t0);
      tl.fromTo(scan, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2, immediateRender: false }, t0 + 1.3);
      tl.fromTo(frame, { '--glitch': 1 }, { '--glitch': 0, duration: 1.6, ease: 'power2.out', immediateRender: false }, t0);
      tl.fromTo(cap, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, t0 + 1.0);
    });
  }

  // Zoom (tecla R): la foto del beat actual, a pantalla completa
  let zoomed = null;
  function toggleZoom(beatId) {
    if (zoomed) {
      zoomed.classList.remove('is-zoomed');
      document.body.classList.remove('photo-zoom');
      zoomed = null;
      return;
    }
    const g = groups.get(beatId);
    if (!g) return;
    zoomed = g.el;
    zoomed.classList.add('is-zoomed');
    document.body.classList.add('photo-zoom');
  }
  function onBeat() {
    if (zoomed) toggleZoom();
  }

  return { schedule, toggleZoom, onBeat, has: (id) => groups.has(id) };
}
