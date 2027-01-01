import gsap from 'gsap';
import { INTRO, META } from '../content/ca.js';
import { MEDIA } from '../content/media.js';
import { kindHTML } from './marks.js';
import { stillUrl } from './safe.js';

// ─────────────────────────────────────────────────────────────
//  Introducció (≈41 s, més 4 s de compte enrere): un teletip «EN DIRECTE» amb vuit titulars reals i
//  datats; després de cada titular, un flaix del fenomen amb la seva etiqueta
//  (imatge real / dades / simulació / metàfora). Clímax: muntatge ràpid,
//  col·lapse de la pantalla (com un televisor antic que s'apaga), 1 s de
//  silenci i «ÚLTIMA HORA» a pantalla completa.
//
//  - Qualsevol tecla la salta (excepte en mode presentació).
//  - prefers-reduced-motion: fosos suaus, sense zoom, sense muntatge ni col·lapse.
//  - Tot és DOM: no carrega la gràfica (el 3D està tapat fins al final).
// ─────────────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function itemImage(it) {
  if (it.media) {
    const m = MEDIA[it.media];
    return { src: m.src, kind: m.kind, t: `${m.mission} · ${m.color}`, credit: m.credit };
  }
  return { src: stillUrl(it.still), kind: it.kind, t: it.t, credit: 'Render d\'aquesta presentació' };
}

export function createIntro({ audio, reducedMotion, title, P }) {
  const root = document.createElement('section');
  root.id = 'intro';
  root.setAttribute('aria-label', 'Introducció: titulars reals sobre l\'univers, del 2016 al 2026');
  const items = INTRO.map((it) => ({ ...it, img: itemImage(it) }));
  const tickerHTML = items.map((it) => `<span><em>${esc(it.date)}</em>${esc(it.head)}</span>`).join('');
  root.innerHTML = `
    <div class="intro__screen">
      <div class="intro__flash">
        ${items.map((it, i) => `<figure class="intro__img" data-i="${i}"><img src="${it.img.src}" alt="" draggable="false"></figure>`).join('')}
        <div class="intro__scan"></div>
      </div>
      <div class="intro__kind"></div>
      <div class="intro__type"><p class="intro__date"></p><p class="intro__head"></p></div>
      <div class="intro__cap"><p class="intro__date"></p><p class="intro__head"></p></div>
      <div class="intro__live"><i></i>EN DIRECTE</div>
      <div class="intro__clock">TRANSMISSIÓ <b>00:00</b></div>
      <div class="intro__tick"><b>ÚLTIMA HORA</b><div class="intro__track"><div class="intro__run">${tickerHTML}</div><div class="intro__run" aria-hidden="true">${tickerHTML}</div></div></div>
    </div>
    <div class="intro__dot"></div>
    <p class="intro__skip">${esc(META.skipHint)}</p>`;
  document.body.append(root);

  const $ = (s) => root.querySelector(s);
  const screen = $('.intro__screen');
  const imgs = [...root.querySelectorAll('.intro__img')];
  const kind = $('.intro__kind');
  const type = { box: $('.intro__type'), date: $('.intro__type .intro__date'), head: $('.intro__type .intro__head') };
  const cap = { box: $('.intro__cap'), date: $('.intro__cap .intro__date'), head: $('.intro__cap .intro__head') };
  const clock = $('.intro__clock b');
  const tick = $('.intro__tick');
  const track = $('.intro__track');
  const dot = $('.intro__dot');
  const skip = $('.intro__skip');

  gsap.set(imgs, { autoAlpha: 0 });
  window.addEventListener('resize', () => fitTitle());
  gsap.set([kind, cap.box, tick, dot, skip], { autoAlpha: 0 });

  // El títol del beat 0 es prepara per a la topada final (Archivo expandida, a tota l'amplada)
  function fitTitle() {
    // offsetWidth no compta les transformacions (l'escala de l'animació)
    const ls = title.big.style.letterSpacing;
    title.big.style.fontSize = '';
    title.big.style.letterSpacing = '0.02em';
    const w = title.big.offsetWidth;
    if (w > 0) title.big.style.fontSize = `${(parseFloat(getComputedStyle(title.big).fontSize) * window.innerWidth * 0.9) / w}px`;
    title.big.style.letterSpacing = ls;
  }

  // Teletip: les lletres apareixen una a una (amb un clic suau cada poques lletres)
  function typeIn(tl, at, el, text, dur, sound = true) {
    const o = { n: 0 };
    let last = 0;
    tl.fromTo(
      o,
      { n: 0 },
      {
        n: text.length,
        duration: dur,
        ease: 'none',
        onUpdate: () => {
          const n = Math.round(o.n);
          el.innerHTML = `${esc(text.slice(0, n))}<span class="intro__cur"></span>`;
          if (sound && n - last >= 3) {
            last = n;
            audio.play('tecla', { level: 0.7 + Math.random() * 0.5, pan: Math.random() * 0.6 - 0.3 });
          }
        },
        onStart: () => (last = 0),
      },
      at,
    );
  }

  let ticker = null;
  let clockTw = null;

  function build({ onTitle } = {}) {
    const tl = gsap.timeline({ paused: true });
    // T0, STEP i la cadència del muntatge són els mateixos que a scripts/sons.py: la música hi està composta a sobre
    const T0 = 1.2; // primer titular
    const STEP = 4.05; // durada de cada titular + flaix
    const N = items.length;
    const END = T0 + N * STEP; // ≈ 33,6 s

    // ── 0 s: negre, «EN DIRECTE», rellotge, soroll de transmissió ──
    tl.call(() => {
      if (reducedMotion) audio.play('intro', { dur: END + 0.6, fade: 1.2 });
      else audio.play('intro');
      const c = { t: 0 };
      clockTw = gsap.to(c, {
        t: 60,
        duration: 60,
        ease: 'none',
        onUpdate: () => (clock.textContent = `00:${String(Math.floor(c.t)).padStart(2, '0')}`),
      });
    }, null, 0);
    tl.fromTo('.intro__live, .intro__clock', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.2);
    tl.fromTo('.intro__live i', { opacity: 1 }, { opacity: 0.15, duration: 0.5, repeat: 85, yoyo: true, ease: 'steps(1)' }, 0.2);
    tl.fromTo(skip, { autoAlpha: 0 }, { autoAlpha: 0.75, duration: 0.6 }, 1.5);
    tl.to(skip, { autoAlpha: 0, duration: 0.8 }, 7);
    // Cinta de titulars
    tl.fromTo(tick, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.7, ease: 'power3.out' }, 0.8);
    tl.call(() => {
      if (reducedMotion) return;
      ticker = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
    }, null, 0.8);

    // ── Vuit titulars, cada un amb el seu flaix ──
    items.forEach((it, i) => {
      const t = T0 + i * STEP;
      // Teletip al centre
      tl.set(type.box, { autoAlpha: 1 }, t);
      tl.call(() => (type.date.textContent = `ÚLTIMA HORA · ${it.date}`), null, t);
      typeIn(tl, t, type.head, it.head, Math.min(1.5, 0.35 + it.head.length * 0.02));
      // Flaix: la imatge del fenomen, amb l'etiqueta del tipus d'imatge
      const f = t + 1.85;
      const img = imgs[i];
      tl.call(() => {
        kind.innerHTML = `${kindHTML(it.img.kind, it.img.t)}`;
        cap.date.textContent = it.date;
        cap.head.textContent = it.head;
        audio.play(`flaix-${i % 4}`);
      }, null, f);
      tl.to(type.box, { autoAlpha: 0, duration: reducedMotion ? 0.4 : 0.12 }, f);
      if (reducedMotion) {
        tl.fromTo(img, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, f);
      } else {
        tl.fromTo(img, { autoAlpha: 0, scale: 1.12, filter: 'brightness(2.6) saturate(0.4)' }, { autoAlpha: 1, scale: 1.0, filter: 'brightness(1) saturate(1)', duration: 2, ease: 'expo.out' }, f); // ha d'acabar abans del tall a negre; si no, la foto tornava
      }
      tl.fromTo([kind, cap.box], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, f + 0.15);
      // Tall a negre
      const out = t + STEP - 0.12;
      tl.to([img, kind, cap.box], { autoAlpha: 0, duration: reducedMotion ? 0.5 : 0.1 }, out - (reducedMotion ? 0.4 : 0));
    });

    // ── Clímax ──
    const M = END + 0.1;
    let S;
    if (!reducedMotion) {
      // Muntatge que s'accelera: el clímax ja és dins de la mostra «intro»
      tl.call(() => ticker && gsap.to(ticker, { timeScale: 8, duration: 3, ease: 'power2.in' }), null, M);
      const FOSC = [4, 6, 1, 0, 2, 3, 5, 7]; // Encèlad, Clipper, M87*, malla, magnetar, Sagitari A*, Europa, CHIME
      let tt = M;
      for (let k = 0; k < 16; k++) {
        const d = Math.max(0.07, 0.32 * Math.pow(0.86, k));
        // Seguretat (epilèpsia fotosensible): menys de 3 flaixos per segon. Cada foto aguanta dos cops de la música, amb un salt
        // de zoom, i van de la més fosca a la més clara: la llum només puja, no parpelleja
        const img = imgs[FOSC[(k >> 1) % N]];
        tl.set(img, { autoAlpha: 1, scale: 1 + (k & 1) * 0.16 + k * 0.01, filter: 'brightness(1)' }, tt);
        tl.set(img, { autoAlpha: 0 }, tt + d);
        tt += d;
      }
      // Col·lapse: la pantalla s'aplana en una línia i després en un punt
      const C = tt;
      tl.set(dot, { autoAlpha: 0 }, C);
      tl.to(screen, { scaleY: 0.004, filter: 'brightness(3)', duration: 0.22, ease: 'power4.in' }, C);
      tl.to(screen, { scaleX: 0, duration: 0.24, ease: 'power4.in' }, C + 0.22);
      tl.fromTo(dot, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.2, duration: 0.5, ease: 'power2.in', immediateRender: false }, C + 0.42);
      // 1 s de silenci absolut
      tl.call(() => audio.stopAll(0.03), null, C + 0.46);
      S = C + 0.46 + 1.0;
    } else {
      tl.to(screen, { autoAlpha: 0, duration: 1 }, M);
      tl.call(() => audio.stopAll(0.3), null, M + 0.6);
      S = M + 1.6;
    }

    // ── ÚLTIMA HORA ──
    tl.call(() => {
      fitTitle();
      audio.play('titol');
      ticker && ticker.kill();
      clockTw && clockTw.kill();
      onTitle && onTitle();
    }, null, S);
    tl.set(root, { autoAlpha: 0 }, S);
    tl.set(title.split.chars, { autoAlpha: 1 }, S);
    if (!reducedMotion) {
      tl.fromTo(title.big, { scale: 1.18, letterSpacing: '0.3em' }, { scale: 1, letterSpacing: '0.02em', duration: 0.7, ease: 'expo.out' }, S);
    } else {
      tl.fromTo(title.big, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, S);
    }
    tl.fromTo(title.small, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out' }, S + 0.6);
    // El cosmos apareix al darrere
    tl.to(P, { cardDip: 0, duration: 2.6, ease: 'power2.inOut' }, S + 1.0);
    tl.set({}, {}, S + 3.4);
    return tl;
  }

  return {
    build,
    // Estat final (si se salta): títol visible, introducció fora, so net
    finish() {
      ticker && ticker.kill();
      clockTw && clockTw.kill();
      audio.stopAll(0.25);
      fitTitle();
      gsap.set(root, { autoAlpha: 0 });
      gsap.set(title.split.chars, { autoAlpha: 1 });
      gsap.set(title.big, { scale: 1, letterSpacing: '0.02em', autoAlpha: 1 });
      gsap.set(title.small, { autoAlpha: 1, y: 0 });
      // Sense overwrite: matar els tweens de P trencaria els del director
      gsap.to(P, { cardDip: 0, duration: 1.2, ease: 'power2.out' });
    },
    destroy() {
      root.remove();
    },
  };
}
