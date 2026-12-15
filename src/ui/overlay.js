import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { BEATS, CHAPTERS, CREDITS_ROLL, SOURCES, ROLL_END, META } from '../content/ca.js';
import { MEDIA, TEXTURE_CREDITS } from '../content/media.js';

gsap.registerPlugin(SplitText);

const h = (tag, cls, html) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html != null) el.innerHTML = html;
  return el;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Construeix el DOM de tots els beats a partir de src/content/ca.js
export function buildOverlay(stage, calloutLayer) {
  const map = new Map();

  for (const b of BEATS) {
    const el = h('section', `beat beat--${b.layout}`);
    // El text d'aquest beat va pintat/gravat sobre una nau 3D: l'HTML queda per als lectors de pantalla
    if (b.carrier && (b.big || b.kicker || b.small)) el.classList.add('beat--diegetic');
    el.dataset.id = b.id;
    const parts = {};

    if (b.layout === 'title') {
      const wrap = h('div', 'title-wrap');
      parts.big = h('h1', 't-title', esc(b.big));
      parts.small = h('p', 't-sub', esc(b.small));
      wrap.append(parts.big, parts.small);
      el.append(wrap);
    } else if (b.layout === 'credits') {
      const wrap = h('div', 'credits');
      parts.kicker = h('p', 't-kicker', esc(b.kicker));
      parts.names = h('ul', 'credits__names', b.names.map((n) => `<li>${esc(n)}</li>`).join(''));
      wrap.append(parts.kicker, parts.names);
      el.append(wrap);
    } else if (b.layout === 'card') {
      const c = CHAPTERS[b.chapter];
      const wrap = h('div', 'card');
      parts.num = h('p', 'card__num', esc(c.n));
      const body = h('div', 'card__body');
      parts.big = h('h2', 'card__title', esc(c.title));
      parts.by = h('p', 'card__by', `presentat per <b>${esc(c.presenter)}</b>`);
      body.append(parts.big, parts.by);
      wrap.append(parts.num, body);
      el.append(wrap);
    } else if (b.layout === 'line' || b.layout === 'callouts' || b.layout === 'facts' || b.layout === 'compare') {
      const block = h('div', `block pos-${b.pos || (b.layout === 'facts' || b.layout === 'compare' ? 'tl' : 'bl')}`);
      if (b.kicker) block.append((parts.kicker = h('p', 't-kicker', esc(b.kicker))));
      if (b.big) block.append((parts.big = h('h2', 't-line', esc(b.big))));
      if (b.small) block.append((parts.small = h('p', 't-small', esc(b.small))));
      if (b.note) block.append((parts.note = h('p', 't-note', esc(b.note))));
      parts.block = block;
      if (b.layout === 'compare') {
        const wrap = h('div', 'compare');
        wrap.append(block);
        parts.cols = [b.left, b.right].map((side, i) => {
          const col = h('div', `compare__col compare__col--${i ? 'r' : 'l'}`);
          col.innerHTML =
            `<p class="compare__name">${esc(side.name)}</p><span class="compare__when">${esc(side.when)}</span>` +
            side.lines.map((l) => `<span class="compare__line">${esc(l)}</span>`).join('');
          wrap.append(col);
          return col;
        });
        el.append(wrap);
      } else {
        el.append(block);
      }
      if (b.layout === 'facts') {
        const list = h('ul', 'facts');
        parts.facts = b.facts.map((f) => {
          const li = h('li', 'fact', `<span class="fact__value">${esc(f.value)}</span><span class="fact__label">${esc(f.label)}</span>`);
          list.append(li);
          return li;
        });
        el.append(list);
      }
      if (b.layout === 'callouts') {
        parts.callouts = b.labels.map((label) => {
          const c = h('div', 'callout', `<span class="callout__dot"></span><span class="callout__line"></span><span class="callout__text">${esc(label)}</span>`);
          calloutLayer.append(c);
          return c;
        });
      }
    } else if (b.layout === 'outro') {
      const wrap = h('div', 'outro');
      parts.big = h('h2', 't-line', esc(b.big));
      parts.q = h('p', 'outro__q', esc(b.question));
      wrap.append(parts.big, parts.q);
      el.append(wrap);
    } else if (b.layout === 'roll') {
      const wrap = h('div', 'roll');
      const inner = h('div', 'roll__inner');
      let html = `<p class="roll__title">${esc(META.title)}</p>`;
      for (const g of CREDITS_ROLL) {
        html += `<div class="roll__group"><span class="roll__role">${esc(g.role)}</span>${g.names.map((n) => `<span class="roll__name">${esc(n)}</span>`).join('')}</div>`;
      }
      html += `<span class="roll__heading">Fonts</span>`;
      for (const s of SOURCES) html += `<p class="roll__source"><b>${esc(s.org)}</b><span>${esc(s.what)}</span></p>`;
      // Crèdit de cada imatge real (una sola vegada per crèdit)
      const credits = [...new Set(Object.values(MEDIA).map((m) => `${m.credit} (${m.id})`))];
      html += `<p class="roll__source"><b>Imatges</b><span>${esc(credits.join(' · '))}</span></p>`;
      for (const t of TEXTURE_CREDITS) html += `<p class="roll__source"><b>Textures</b><span>${esc(t)}</span></p>`;
      html += `<span class="roll__end">${esc(ROLL_END)}</span>`;
      inner.innerHTML = html;
      wrap.append(inner);
      el.append(wrap);
      parts.roll = wrap;
      parts.inner = inner;
    }

    stage.append(el);
    map.set(b.id, { beat: b, el, parts });
  }
  return map;
}

// Divideix els textos un cop carregades les fonts
export function splitAll(map) {
  for (const { beat, parts } of map.values()) {
    if (beat.layout === 'title') {
      parts.split = SplitText.create(parts.big, { type: 'chars', charsClass: 'char' });
    } else {
      if (parts.kicker) parts.kickerSplit = SplitText.create(parts.kicker, { type: 'chars' });
      if (parts.big) parts.bigSplit = SplitText.create(parts.big, { type: 'words', mask: 'words' });
    }
    if (beat.layout === 'outro') parts.qSplit = SplitText.create(parts.q, { type: 'chars' });
    if (beat.layout === 'credits') parts.nameEls = [...parts.names.children];
  }
}

// ── Entrades i sortides per al timeline mestre ─────────────
// Totes són fromTo: es poden rebobinar amb el desplaçament.
export function addIn(tl, item, at, dur = 1.6) {
  const { beat, el, parts } = item;
  tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'none' }, at);
  const k = Math.max(0.6, dur / 1.6);

  switch (beat.layout) {
    case 'credits':
      tl.fromTo(parts.kicker, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8 * k, ease: 'power2.out' }, at);
      tl.fromTo(parts.nameEls, { autoAlpha: 0, letterSpacing: '1.1em' }, { autoAlpha: 1, letterSpacing: '0.32em', duration: 1.4 * k, stagger: 0.18 * k, ease: 'expo.out' }, at + 0.2 * k);
      break;
    case 'card':
      tl.fromTo(parts.num, { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 12 }, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 1.2 * k, ease: 'expo.out' }, at);
      tl.fromTo(parts.bigSplit.words, { yPercent: 110 }, { yPercent: 0, duration: 1.0 * k, stagger: 0.07 * k, ease: 'expo.out' }, at + 0.25 * k);
      tl.fromTo(parts.by, { autoAlpha: 0, letterSpacing: '0.3em' }, { autoAlpha: 1, letterSpacing: '0em', duration: 1.1 * k, ease: 'power3.out' }, at + 0.6 * k);
      break;
    case 'outro':
      tl.fromTo(parts.bigSplit.words, { yPercent: 110 }, { yPercent: 0, duration: 1.1 * k, stagger: 0.08 * k, ease: 'expo.out' }, at);
      tl.fromTo(parts.qSplit.chars, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 * k, stagger: { each: 0.06 * k, from: 'center' }, ease: 'power2.out' }, at + 1.1 * k);
      tl.fromTo(parts.q, { letterSpacing: '0.6em', scale: 0.92 }, { letterSpacing: '0.02em', scale: 1, duration: 1.8 * k, ease: 'expo.out' }, at + 1.1 * k);
      break;
    case 'roll':
      break;
    case 'void':
      break;
    default: {
      if (parts.kickerSplit) {
        tl.fromTo(parts.kickerSplit.chars, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, stagger: { each: 0.018 * k, from: 'random' }, ease: 'none' }, at);
      }
      if (parts.bigSplit) {
        tl.fromTo(parts.bigSplit.words, { yPercent: 115 }, { yPercent: 0, duration: 0.95 * k, stagger: 0.055 * k, ease: 'expo.out' }, at + 0.12 * k);
      }
      if (parts.small) tl.fromTo(parts.small, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9 * k, ease: 'power3.out' }, at + 0.55 * k);
      if (parts.note) tl.fromTo(parts.note, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 * k }, at + 0.9 * k);
      if (parts.facts) {
        parts.facts.forEach((f, i) => {
          const v = f.children[0];
          const l = f.children[1];
          tl.fromTo(v, { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 0.9 * k, ease: 'expo.out' }, at + (0.35 + i * 0.22) * k);
          tl.fromTo(l, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.7 * k, ease: 'power2.out' }, at + (0.55 + i * 0.22) * k);
        });
      }
      if (parts.callouts) {
        parts.callouts.forEach((c, i) => {
          const at2 = at + (0.5 + i * 0.2) * k;
          tl.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, at2);
          tl.fromTo(c.querySelector('.callout__line'), { scaleX: 0 }, { scaleX: 1, duration: 0.7 * k, ease: 'expo.out' }, at2);
          tl.fromTo(c.querySelector('.callout__text'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 * k }, at2 + 0.3 * k);
        });
      }
      if (parts.cols) {
        parts.cols.forEach((c, i) => {
          tl.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 * k, ease: 'power2.out' }, at + (0.6 + i * 0.25) * k);
          tl.fromTo(c.children, { y: 16 }, { y: 0, duration: 0.9 * k, stagger: 0.05, ease: 'power3.out' }, at + (0.6 + i * 0.25) * k);
        });
      }
    }
  }
}

export function addOut(tl, item, at, dur = 0.7) {
  const { el, parts } = item;
  tl.fromTo(el, { autoAlpha: 1 }, { autoAlpha: 0, duration: dur, ease: 'power2.in', immediateRender: false }, at);
  const inner = parts.block ? parts.block.children : null;
  if (inner && inner.length) {
    tl.fromTo(inner, { y: 0 }, { y: -14, duration: dur, ease: 'power2.in', immediateRender: false }, at);
  }
  if (parts.callouts) {
    tl.fromTo(parts.callouts, { autoAlpha: 1 }, { autoAlpha: 0, duration: dur * 0.7, immediateRender: false }, at);
  }
}

// ── HUD ───────────────────────────────────────────────────
export function buildHud(onJump) {
  const prog = document.getElementById('hud-progress');
  const segs = CHAPTERS.map((c, i) => {
    const b = document.createElement('button');
    b.className = 'hud__seg';
    b.type = 'button';
    b.setAttribute('aria-label', `Capítol ${c.n}: ${c.title}`);
    b.innerHTML = '<i></i>';
    b.addEventListener('click', () => onJump(i));
    prog.append(b);
    return b.firstChild;
  });
  const chapterEl = document.getElementById('hud-chapter');
  const presenterEl = document.getElementById('hud-presenter');
  let last = -2;
  return {
    update(chapter, progresses) {
      for (let i = 0; i < segs.length; i++) segs[i].style.transform = `scaleX(${progresses[i].toFixed(4)})`;
      if (chapter === last) return;
      last = chapter;
      const c = CHAPTERS[chapter];
      chapterEl.innerHTML = c ? `<b>${esc(c.n)}</b>${esc(c.title)}` : '';
      presenterEl.textContent = c ? c.presenter : '';
    },
  };
}
