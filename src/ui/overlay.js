import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { BEATS, CHAPTERS, CREDITS_ROLL, SOURCES, ROLL_END, META, LEVELS, IMAGE_KINDS } from '../content/ca.js';
import { MEDIA, TEXTURE_CREDITS } from '../content/media.js';
import { sealHTML, kindHTML, claimsHTML } from './marks.js';

gsap.registerPlugin(SplitText);

const h = (tag, cls, html) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html != null) el.innerHTML = html;
  return el;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Construeix el DOM de tots els beats a partir de src/content/ca.js.
// Tot el text és HTML real (nítid i llegible al projector), amb un vel fosc darrere.
export function buildOverlay(stage, calloutLayer) {
  const map = new Map();

  for (const b of BEATS) {
    const el = h('section', `beat beat--${b.layout} beat-${b.id}${b.pos ? ` beat--pos-${b.pos}` : ''}${b.media?.length ? ' has-media' : ''}`);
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
    } else if (b.layout === 'legend') {
      const wrap = h('div', 'legend');
      parts.big = h('h2', 'legend__title', esc(b.big));
      const seals = h('ul', 'legend__col legend__col--seals');
      seals.innerHTML =
        `<li class="legend__head">Què afirmem</li>` +
        Object.entries(LEVELS).map(([k, v]) => `<li>${sealHTML(k)}<span>${esc(v.desc)}</span></li>`).join('');
      const kinds = h('ul', 'legend__col legend__col--kinds');
      kinds.innerHTML =
        `<li class="legend__head">Què veieu</li>` +
        Object.entries(IMAGE_KINDS).map(([k, v]) => `<li>${kindHTML(k)}<span>${esc(v.desc)}</span></li>`).join('');
      parts.cols = [seals, kinds];
      wrap.append(parts.big, seals, kinds);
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
    } else if (b.layout === 'myth') {
      const wrap = h('div', 'myth');
      parts.kicker = h('p', 'myth__kicker', esc(b.kicker));
      parts.big = h('blockquote', 'myth__quote', esc(b.big));
      parts.claims = h('ul', 'claims claims--myth', claimsHTML(b.claims));
      parts.src = h('p', 't-src', b.src ? `Font: ${esc(b.src)}` : '');
      wrap.append(parts.kicker, parts.big, parts.claims, parts.src);
      el.append(wrap);
    } else if (['line', 'callouts', 'compare'].includes(b.layout)) {
      const block = h('div', `block pos-${b.pos || (b.layout === 'compare' ? 'tl' : 'bl')}`);
      if (b.kicker) block.append((parts.kicker = h('p', 't-kicker', esc(b.kicker))));
      if (b.big) block.append((parts.big = h('h2', 't-line', esc(b.big))));
      if (b.claims?.length) block.append((parts.claims = h('ul', 'claims', claimsHTML(b.claims))));
      if (b.detector) {
        const d = h('ul', 'detector', b.detector.map((t) => `<li><i></i>${esc(t)}</li>`).join(''));
        block.append(d);
        parts.detector = [...d.children];
      }
      if (b.src) block.append((parts.src = h('p', 't-src', `Font: ${esc(b.src)}`)));
      parts.block = block;
      if (b.layout === 'compare') {
        const wrap = h('div', 'compare');
        wrap.append(block);
        parts.cols = [b.left, b.right].map((side, i) => {
          const col = h('div', `compare__col compare__col--${i ? 'r' : 'l'}`);
          col.innerHTML =
            `<p class="compare__name">${esc(side.name)}</p>` +
            side.lines.map((l) => `<span class="compare__line">${esc(l)}</span>`).join('');
          wrap.append(col);
          return col;
        });
        el.append(wrap);
      } else {
        el.append(block);
      }
      if (b.labels) {
        parts.callouts = b.labels.map((label) => {
          const c = h('div', `callout callout--${b.id}`, `<span class="callout__dot"></span><span class="callout__line"></span><span class="callout__text">${esc(label)}</span>`);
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
      html += `<div class="roll__sources"><span class="roll__heading">Fonts</span>`;
      for (const s of SOURCES) html += `<p class="roll__source"><b>${esc(s.org)}</b><span>${esc(s.what)}</span></p>`;
      // Crèdit de cada imatge real (una sola vegada per crèdit)
      const credits = [...new Set(Object.values(MEDIA).map((m) => `${m.credit} (${m.id})`))];
      html += `<p class="roll__source"><b>Imatges</b><span>${esc(credits.join(' · '))}</span></p>`;
      for (const t of TEXTURE_CREDITS) html += `<p class="roll__source"><b>Textures</b><span>${esc(t)}</span></p>`;
      html += `<span class="roll__end">${esc(ROLL_END)}</span></div>`;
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
      if (parts.kicker && beat.layout !== 'myth') parts.kickerSplit = SplitText.create(parts.kicker, { type: 'chars' });
      if (parts.big && beat.layout !== 'myth' && beat.layout !== 'legend') parts.bigSplit = SplitText.create(parts.big, { type: 'words', mask: 'words' });
    }
    if (beat.layout === 'outro') parts.qSplit = SplitText.create(parts.q, { type: 'chars' });
    if (beat.layout === 'credits') parts.nameEls = [...parts.names.children];
    if (parts.claims) parts.claimEls = [...parts.claims.children];
  }
}

// ── Entrades i sortides per al timeline mestre ─────────────
// Totes són fromTo: es poden rebobinar.
export function addIn(tl, item, at, dur = 1.6) {
  const { beat, el, parts } = item;
  tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'none' }, at);
  const k = Math.max(0.6, dur / 1.6);

  switch (beat.layout) {
    case 'credits':
      tl.fromTo(parts.kicker, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8 * k, ease: 'power2.out' }, at);
      tl.fromTo(parts.nameEls, { autoAlpha: 0, letterSpacing: '0.9em' }, { autoAlpha: 1, letterSpacing: '0.2em', duration: 1.4 * k, stagger: 0.16 * k, ease: 'expo.out' }, at + 0.2 * k);
      break;
    case 'legend':
      tl.fromTo(parts.big, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8 * k, ease: 'power3.out' }, at);
      parts.cols.forEach((c, ci) => {
        tl.fromTo(c.children, { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.6 * k, stagger: 0.12 * k, ease: 'power3.out' }, at + (0.35 + ci * 0.25) * k);
      });
      break;
    case 'card':
      tl.fromTo(parts.num, { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 12 }, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 1.2 * k, ease: 'expo.out' }, at);
      tl.fromTo(parts.bigSplit.words, { yPercent: 110 }, { yPercent: 0, duration: 1.0 * k, stagger: 0.07 * k, ease: 'expo.out' }, at + 0.25 * k);
      tl.fromTo(parts.by, { autoAlpha: 0, letterSpacing: '0.3em' }, { autoAlpha: 1, letterSpacing: '0em', duration: 1.1 * k, ease: 'power3.out' }, at + 0.6 * k);
      break;
    case 'myth': {
      tl.fromTo(parts.kicker, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 * k, ease: 'power2.out' }, at);
      tl.fromTo(parts.big, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.8 * k, ease: 'power3.out' }, at + 0.15 * k);
      const isFalse = beat.claims?.[0]?.l === 'fals';
      if (isFalse) tl.fromTo(parts.big, { '--strike': '0%' }, { '--strike': '100%', duration: 0.5, ease: 'power3.in' }, at + 0.9 * k);
      tl.fromTo(parts.claimEls, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5 * k, stagger: 0.2 * k, ease: 'back.out(1.6)' }, at + 1.05 * k);
      tl.fromTo(parts.src, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, at + 1.15 * k);
      break;
    }
    case 'outro':
      tl.fromTo(parts.bigSplit.words, { yPercent: 110 }, { yPercent: 0, duration: 1.1 * k, stagger: 0.08 * k, ease: 'expo.out' }, at);
      break;
    case 'roll':
    case 'void':
    case 'title':
      break;
    default: {
      if (parts.kickerSplit) {
        tl.fromTo(parts.kickerSplit.chars, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, stagger: { each: 0.016 * k, from: 'random' }, ease: 'none' }, at);
      }
      if (parts.bigSplit) {
        tl.fromTo(parts.bigSplit.words, { yPercent: 115 }, { yPercent: 0, duration: 0.95 * k, stagger: 0.05 * k, ease: 'expo.out' }, at + 0.1 * k);
      }
      if (parts.claimEls) {
        tl.fromTo(parts.claimEls, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7 * k, stagger: 0.16 * k, ease: 'power3.out' }, at + 0.45 * k);
      }
      if (parts.src) tl.fromTo(parts.src, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 * k }, at + 0.8 * k);
      if (parts.callouts) {
        parts.callouts.forEach((c, i) => {
          const at2 = at + (0.4 + i * 0.18) * k;
          tl.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, at2);
          tl.fromTo(c.querySelector('.callout__line'), { scaleX: 0 }, { scaleX: 1, duration: 0.6 * k, ease: 'expo.out' }, at2);
          tl.fromTo(c.querySelector('.callout__text'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 * k }, at2 + 0.25 * k);
        });
      }
      if (parts.cols) {
        parts.cols.forEach((c, i) => {
          tl.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 * k, ease: 'power2.out' }, at + (0.5 + i * 0.22) * k);
        });
      }
    }
  }
}

export function addOut(tl, item, at, dur = 0.7) {
  const { el, parts } = item;
  tl.fromTo(el, { autoAlpha: 1 }, { autoAlpha: 0, duration: dur, ease: 'power2.in', immediateRender: false }, at);
  if (parts.callouts) {
    tl.fromTo(parts.callouts, { autoAlpha: 1 }, { autoAlpha: 0, duration: dur * 0.7, immediateRender: false }, at);
  }
}

// ── Etiqueta del tipus d'imatge (dalt a l'esquerra, sempre visible) ──
export function createKindTag() {
  const el = document.getElementById('kindtag');
  let last = '';
  return {
    // kind/detail: etiqueta principal · extra: segona etiqueta ({k, t}) · sound: text del so real
    set(kind, detail, extra = null, sound = '') {
      const key = `${kind}|${detail}|${extra?.k}|${extra?.t}|${sound}`;
      if (key === last) return;
      last = key;
      if (!kind || !IMAGE_KINDS[kind]) {
        gsap.to(el, { autoAlpha: 0, duration: 0.3, overwrite: true });
        return;
      }
      gsap.killTweensOf(el);
      gsap.fromTo(el, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', overwrite: true });
      el.innerHTML =
        `<span class="kindtag__row">${kindHTML(kind, detail)}</span>` +
        (extra && IMAGE_KINDS[extra.k] ? `<span class="kindtag__row">${kindHTML(extra.k, extra.t)}</span>` : '') +
        (sound ? `<span class="kindtag__row"><span class="kind kind--sound"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6h3l4-3v10l-4-3H3z" fill="currentColor"/><path d="M12 5.5c1 .8 1 4.2 0 5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg><b>So real</b></span><span class="kind__t">${esc(sound)}</span></span>` : '');
    },
    hide() {
      last = '';
      gsap.to(el, { autoAlpha: 0, duration: 0.3, overwrite: true });
    },
  };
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
