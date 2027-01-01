import gsap from 'gsap';
import ANCH from '../assets/stills/anchors.json';

// ─────────────────────────────────────────────────────────────
//  Mode segur: si l'ordinador no pot amb el 3D (o no té WebGL 2),
//  es mostra una imatge fixa per beat (capturada de la mateixa presentació)
//  i tota la resta (textos, segells, fotos, gràfics, so) funciona igual.
//  Mai pantalla negra.  Tecla S: activar/desactivar.
//  Les imatges es generen amb `npm run stills` (scripts/stills.cjs).
// ─────────────────────────────────────────────────────────────
const files = import.meta.glob('../assets/stills/*.webp', { eager: true, import: 'default' });
const STILLS = [];
const BY_ID = {};
for (const [k, url] of Object.entries(files)) {
  const m = k.match(/\/(\d+)-([^/]*)\.webp$/);
  if (m) {
    STILLS[+m[1]] = url;
    BY_ID[m[2]] = url;
  }
}

// Per a la introducció: la imatge fixa d'un beat (per id, o per índex), render de la mateixa presentació
export const stillUrl = (i) => (typeof i === 'string' ? BY_ID[i] : STILLS[i]) || null;

export function createSafeMode({ on = false, locked = false, auto = true } = {}) {
  const root = document.documentElement;
  const layer = document.createElement('div');
  layer.id = 'safe';
  layer.setAttribute('aria-hidden', 'true');
  const imgs = [new Image(), new Image()];
  imgs.forEach((im) => {
    im.alt = '';
    im.decoding = 'async';
    layer.append(im);
  });
  document.getElementById('gl').after(layer);
  const toast = document.createElement('div');
  toast.id = 'safe-toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);

  let cur = -1;
  let front = 0;
  let manual = false;
  let slowFor = 0;
  const st = { on: false };

  function say(text, seg = 5) {
    toast.textContent = text;
    gsap.killTweensOf(toast);
    gsap.fromTo(toast, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' });
    gsap.to(toast, { autoAlpha: 0, duration: 0.6, delay: seg });
  }

  function stillFor(i) {
    for (let k = i; k >= 0; k--) if (STILLS[k]) return STILLS[k];
    return null;
  }

  function show(i, force = false) {
    if (i === cur && !force) return;
    cur = i;
    const url = stillFor(i);
    if (!url) return;
    const next = imgs[1 - front];
    const prev = imgs[front];
    if (prev.getAttribute('src') === url) return;
    next.src = url;
    front = 1 - front;
    gsap.killTweensOf(imgs);
    gsap.to(next, { opacity: 1, duration: force ? 0 : 0.9, ease: 'power2.inOut' });
    gsap.to(prev, { opacity: 0, duration: force ? 0 : 0.9, ease: 'power2.inOut' });
  }

  function set(v, why = 'manual') {
    if (locked && !v) {
      say('Aquest navegador no té WebGL 2: es mostren vídeos i imatges fixes.');
      return;
    }
    if (st.on === v) return;
    st.on = v;
    root.classList.toggle('is-safe', v);
    if (v) show(Math.max(cur, 0), true);
    slowFor = 0;
    if (why === 'auto') say('Mode segur: aquest ordinador no mou bé el 3D. Es mostren vídeos i imatges fixes (tecla S per tornar-hi).');
    else if (why === 'manual') say(v ? 'Mode segur: vídeos i imatges fixes (tecla S per tornar al 3D).' : '3D activat (tecla S per al mode segur).');
  }

  set(on, locked ? 'locked' : 'init');
  if (locked) say('Aquest navegador no té WebGL 2: es mostren vídeos i imatges fixes.');

  return {
    get on() {
      return st.on;
    },
    set,
    say,
    show,
    toggle() {
      manual = true;
      set(!st.on, 'manual');
    },
    // Mode segur automàtic. fps: mediana del ritme REAL; seg: segons reals des de l'últim fotograma; alMinim: la
    // resolució ja no pot baixar més. Menys de 9 fps durant 6 s (o 12 s si encara podia baixar) → vídeo i imatges.
    watch(fps, seg, alMinim = true) {
      if (!auto || manual || st.on) return;
      slowFor = fps < 9 ? slowFor + Math.min(seg, 2) : 0;
      if (slowFor > (alMinim ? 6 : 12)) set(true, 'auto');
    },
    // Posicions (en fraccions de pantalla) on queden Europa, el forat negre i les columnes de Sgr A*
    anchors(i) {
      const a = ANCH[i] || {};
      const W = window.innerWidth;
      const H = window.innerHeight;
      const px = (p) => (p ? { x: p.x * W, y: p.y * H, r: p.r * H, on: true } : null);
      return { europa: px(a.europa), bh: px(a.bh), tita: px(a.tita), cols: a.cols ? a.cols.map((c) => ({ x: c.x * W, y: c.y * H })) : null };
    },
    count: STILLS.filter(Boolean).length,
  };
}
