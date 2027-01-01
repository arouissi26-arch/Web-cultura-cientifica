import gsap from 'gsap';
import { MEDIA } from '../content/media.js';
import { kindHTML } from './marks.js';
import { DISPAR } from '../scenes/voyager.js';

// ─────────────────────────────────────────────────────────────
//  Moments en temps real (no depenen del capçal del timeline):
//  barrids recreació ↔ imatge real, zoom al camp profund del Webb,
//  el Pale Blue Dot amb la Terra marcada, el forat negre que s'emborrona
//  fins a la resolució de l'EHT, i el diagrama de dispersió d'un FRB.
//  Cada moment: enter(fast) quan s'arriba al beat, leave() quan se'n surt.
//  Si s'hi arriba saltant o enrere, es mostra directament l'estat final.
// ─────────────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function base({ id, from, to, build, onEnter, onLeave, layer }) {
  const el = document.createElement('div');
  el.className = `moment moment--${id}`;
  layer.append(el);
  const m = { id, from, to, el, tl: null, on: false, seq: 0, reduced: false };
  build(m);
  m.enter = (fast) => {
    m.on = true;
    m.fast = fast; // abans de res: els sons del moment no sonen si només s'hi passa de llarg
    gsap.killTweensOf(el);
    gsap.set(el, { autoAlpha: 1 });
    m.tl.pause(0);
    if (fast || m.reduced) m.tl.progress(1);
    else m.tl.play(0);
    onEnter?.(m, fast);
  };
  m.leave = () => {
    m.on = false;
    m.tl.pause();
    gsap.to(el, { autoAlpha: 0, duration: 0.5, ease: 'power2.in' });
    onLeave?.(m);
  };
  return m;
}

// Barrid: la imatge real entra des de la dreta i s'atura a la meitat (comparació)
function wipe(layer, beat, { full = false, align = null, zoom = null, to = null } = {}) {
  const w = beat.wipe;
  const mediaKeys = zoom || [w.media];
  const M0 = MEDIA[mediaKeys[0]];
  return base({
    id: `wipe-${beat.id}`,
    from: beat.id,
    to: to || beat.id,
    layer,
    build(m) {
      m.el.classList.add('wipe');
      m.el.innerHTML =
        `<div class="wipe__real">${mediaKeys.map((k, i) => `<img class="wipe__img wipe__img--${i}" src="${MEDIA[k].src}" alt="${esc(MEDIA[k].caption)}" draggable="false">`).join('')}` +
        (zoom ? '<div class="wipe__mark"><span class="wipe__ring"></span><span class="wipe__marklab">Candidat a punt vermell</span></div>' : '') +
        `</div><div class="wipe__line"></div>` +
        `<div class="wipe__lab wipe__lab--a">${kindHTML('sim', w.a)}</div>` +
        `<div class="wipe__lab wipe__lab--b">${kindHTML('real', w.b)}</div>` +
        `<div class="wipe__cred">${esc(M0.credit)} · ${esc(M0.id)}</div>`;
      const imgs = [...m.el.querySelectorAll('.wipe__img')];
      m.imgs = imgs;
      m.align = align;
      const st = { x: 100, z: 0 };
      m.st = st;
      const apply = () => {
        m.el.style.setProperty('--x', `${st.x}%`);
        if (zoom) m.el.style.setProperty('--lab', gsap.utils.clamp(0, 1, (66 - st.x) / 12).toFixed(3)); // l'etiqueta, quan ja hi cap
        if (zoom) {
          // Zoom exponencial: cada nivell és 4 vegades més a prop que l'anterior
          const zz = Math.pow(4, st.z);
          imgs.forEach((im, i) => {
            const s = zz / Math.pow(4, i);
            const op = i === 0 ? 1 : gsap.utils.clamp(0, 1, (st.z - (i - 0.25)) / 0.25);
            im.style.transform = `translate(-50%, -50%) scale(${s.toFixed(4)})`;
            im.style.opacity = op.toFixed(3);
          });
        }
      };
      apply();
      const tl = gsap.timeline({ paused: true, onUpdate: apply });
      tl.set(m, { seq: 0 }, 0);
      // Amb una esfera alineada, la línia s'atura al centre del disc (meitat recreació, meitat foto)
      tl.fromTo(st, { x: 100 }, { x: full || zoom ? 0 : () => m.stopX || 50, duration: full || zoom ? 2.2 : 1.6, ease: 'power2.inOut', immediateRender: false }, 2.4);
      tl.set(m, { seq: 1 }, 3.2);
      if (zoom) {
        tl.fromTo(m.el.querySelectorAll('.wipe__lab'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, 4.4);
        tl.fromTo(st, { z: 0 }, { z: imgs.length - 1, duration: 6, ease: 'power1.inOut' }, 5.2);
        tl.fromTo(m.el.querySelector('.wipe__mark'), { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: 'back.out(1.6)' }, 11.4);
        // El punt s'obre: a través de la foto es veu el tall de la hipòtesi
        tl.set(m, { seq: 2 }, 14);
      }
      m.tl = tl;
    },
  });
}

// Pale Blue Dot: la foto real sencera i un zoom fins a la Terra (foto original de 5.230 px, PIA23645)
// La Terra és al píxel (3110, 2686) de l'original; el retall final són 480 × 480 px originals.
function paleDot(layer, beat, items) {
  const W0 = MEDIA['pale-blue-dot'];
  const C = MEDIA['pale-blue-dot-earth'];
  const FX = 3110 / 5230, FY = 2686 / 5175; // posició de la Terra a la foto sencera
  const ZMAX = 5230 / 480; // ampliació fins al retall
  return base({
    id: 'pale',
    from: beat.id,
    to: beat.id,
    layer,
    build(m) {
      m.el.innerHTML =
        `<figure class="pale"><div class="pale__box">` +
        `<img class="pale__wide" src="${W0.src}" alt="${esc(W0.caption)}" draggable="false">` +
        `<img class="pale__crop" src="${C.src}" alt="${esc(C.caption)}" draggable="false">` +
        `<span class="pale__ring"></span><span class="pale__lab">La Terra</span></div>` +
        `<figcaption><span class="pale__cred">${esc(W0.credit)} · ${esc(W0.id)} · ${esc(W0.year)}</span></figcaption></figure>`;
      const box = m.el.querySelector('.pale__box');
      const wide = m.el.querySelector('.pale__wide');
      const crop = m.el.querySelector('.pale__crop');
      const st = { z: 0 };
      const apply = () => {
        const S = box.clientWidth || 600;
        const s = Math.pow(ZMAX, st.z);
        const k = gsap.utils.clamp(0, 1, st.z / 0.35);
        const ke = k * k * (3 - 2 * k);
        // On és la Terra a la pantalla: centrada a mesura que s'amplia
        const ex = S / 2 + (1 - ke) * (FX - 0.5) * S;
        const ey = S / 2 + (1 - ke) * (FY - 0.5) * S * (5175 / 5230);
        const wW = S * s, wH = S * s * (5175 / 5230);
        wide.style.width = `${wW}px`;
        wide.style.height = `${wH}px`;
        wide.style.transform = `translate(${ex - FX * wW}px, ${ey - FY * wH}px)`;
        // Retall d'alta resolució (480 px originals) superposat exactament al seu lloc
        const cW = (wW * 480) / 5230;
        crop.style.width = crop.style.height = `${cW}px`;
        crop.style.transform = `translate(${ex - cW / 2}px, ${ey - cW / 2}px)`;
        crop.style.opacity = gsap.utils.clamp(0, 1, (st.z - 0.62) / 0.25).toFixed(3);
      };
      m.apply = apply;
      const D0 = DISPAR + 0.5; // primer la nau es gira i dispara; després, la foto
      const tl = gsap.timeline({ paused: true, onUpdate: apply, onStart: apply });
      const fig = m.el.querySelector('.pale');
      const item = items.get(beat.id);
      tl.call(() => item?.el.classList.remove('is-shown'), null, 0);
      tl.set(m, { seq: 0 }, 0);
      tl.set(m, { seq: 1 }, D0);
      tl.fromTo(fig, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: 'power2.out' }, D0 + 0.2);
      tl.fromTo(st, { z: 0 }, { z: 1, duration: 4.6, ease: 'power2.inOut' }, D0 + 1.8);
      tl.fromTo(m.el.querySelector('.pale__ring'), { autoAlpha: 0, scale: 3 }, { autoAlpha: 1, scale: 1, duration: 1, ease: 'expo.out' }, D0 + 6.4);
      tl.fromTo(m.el.querySelector('.pale__lab'), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.6 }, D0 + 6.8);
      tl.call(() => item?.el.classList.add('is-shown'), null, D0 + 7.2);
      m.tl = tl;
      window.addEventListener('resize', () => m.on && apply());
    },
    onEnter(m) {
      m.apply();
    },
    onLeave(m) {
      // Fora ràpid: no s'ha de barrejar amb la frase final
      gsap.to(m.el, { autoAlpha: 0, duration: 0.2, overwrite: true });
    },
  });
}

// PREGUNTES?: la frase final i, després, la pregunta a pantalla completa (es queda quieta)
function preguntes(layer, beat, items) {
  return base({
    id: 'preguntes',
    from: beat.id,
    to: beat.id,
    layer,
    build(m) {
      const item = items.get(beat.id);
      const tl = gsap.timeline({ paused: true });
      tl.call(() => item?.el.classList.remove('is-q'), null, 0);
      tl.call(() => item?.el.classList.add('is-q'), null, 4.2);
      m.tl = tl;
    },
    onLeave() {
      items.get(beat.id)?.el.classList.remove('is-q');
    },
  });
}

// Forat negre: nítid (simulació) → borrós (resolució de l'EHT) → imatge real de M87*
function m87(layer, beat, until, bh) {
  const M = MEDIA['eht-m87-square'];
  let sortida = null;
  return base({
    id: 'm87',
    from: beat.id,
    to: until,
    layer,
    build(m) {
      m.el.innerHTML = `<img class="m87real" src="${M.src}" alt="${esc(M.caption)}" draggable="false">`;
      const img = m.el.firstChild;
      m.img = img;
      const tl = gsap.timeline({ paused: true });
      tl.set(m, { seq: 0 }, 0);
      tl.set(bh, { blur: 0, real: 0 }, 0);
      tl.set(m, { seq: 1 }, 3.6);
      tl.fromTo(bh, { blur: 0 }, { blur: 1, duration: 2.6, ease: 'power1.inOut' }, 3.6);
      tl.set(m, { seq: 2 }, 8.4);
      tl.fromTo(bh, { real: 0 }, { real: 1, duration: 1.8, ease: 'power2.inOut' }, 8.4);
      tl.fromTo(img, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.8, ease: 'power2.inOut' }, 8.4);
      m.tl = tl;
    },
    onEnter() {
      // Només s'atura la sortida pendent. (Abans es feia killTweensOf(bh), que també matava els passos d'aquest moment:
      // el desenfocament no es veia mai i, en tornar-hi, el forat es continuava calculant sota la foto.)
      sortida?.kill();
    },
    onLeave() {
      // La simulació nítida no torna fins que la foto ja s'ha fos
      sortida = gsap.to(bh, { blur: 0, real: 0, duration: 0.3, delay: 1.3, overwrite: false });
    },
  });
}

// Huygens: el terra recreat i, al mateix lloc i amb el mateix angle, la foto real
function terraTita(layer, beat) {
  const M = MEDIA['titan-huygens'];
  return base({
    id: 'huygens', from: beat.id, to: beat.id, layer,
    build(m) {
      m.el.innerHTML =
        `<figure class="terratita"><img src="${M.src}" alt="${esc(M.caption)}" draggable="false"><span class="terratita__scan"></span>` +
        `<figcaption><span>${esc(M.credit)}<br>${esc(M.id)}</span></figcaption></figure>`;
      m.fig = m.el.firstChild;
      const img = m.el.querySelector('img'), scan = m.el.querySelector('.terratita__scan'), cap = m.el.querySelector('figcaption');
      const tl = gsap.timeline({ paused: true });
      tl.set(m, { seq: 0 }, 0);
      tl.fromTo(m.fig, { '--marc': 0 }, { '--marc': 1, duration: 0.8 }, 1.2);
      tl.fromTo(img, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.6, ease: 'none' }, 2.0);
      tl.fromTo(scan, { top: '0%', autoAlpha: 1 }, { top: '100%', duration: 2.6, ease: 'none' }, 2.0);
      tl.set(m, { seq: 1 }, 3.2);
      tl.to(scan, { autoAlpha: 0, duration: 0.2 }, 4.6);
      tl.fromTo(cap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 4.4);
      m.tl = tl;
    },
  });
}

// FRB: diagrama freqüència–temps amb la dispersió real de FRB 20200428
// Δt = 4,149 ms · DM · (ν⁻² − ν_ref⁻²), ν en GHz, DM = 332,7 pc/cm³ (CHIME/FRB 2020)
function frb(layer, beat, audio) {
  const DM = 332.7;
  const delay = (f) => 4.149e-3 * DM * (1 / (f * f) - 1 / (0.8 * 0.8));
  const TMAX = delay(0.4); // ≈ 6,5 s
  return base({
    id: 'frb',
    from: beat.id,
    to: beat.id,
    layer,
    build(m) {
      m.el.innerHTML =
        `<figure class="frbplot"><canvas></canvas><figcaption>${kindHTML('sim', 'Simulació amb la dispersió real de FRB 20200428 (DM = 332,7)')}</figcaption></figure>`;
      const cv = m.el.querySelector('canvas');
      const st = { p: 0 };
      m.draw = () => {
        const r = cv.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = Math.max(10, Math.round(r.width * dpr));
        const H = Math.max(10, Math.round(r.height * dpr));
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const c = cv.getContext('2d');
        c.clearRect(0, 0, W, H);
        const uu = Math.min(window.innerWidth * 0.0112, window.innerHeight * 0.01778) * dpr;
        const L = 8.2 * uu, R = W - 1.8 * uu, T = 1.8 * uu, B = H - 5 * uu;
        c.fillStyle = 'rgba(0,0,0,0.78)';
        c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(255,255,255,0.5)';
        c.lineWidth = 1.5 * dpr;
        c.beginPath();
        c.moveTo(L, T);
        c.lineTo(L, B);
        c.lineTo(R, B);
        c.stroke();
        c.fillStyle = '#e8eef2';
        c.font = `${1.6 * uu}px Archivo, sans-serif`;
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        for (const f of [800, 700, 600, 500, 400]) {
          const y = T + ((800 - f) / 400) * (B - T);
          c.fillText(`${f} MHz`, L - 8 * dpr, y);
          c.strokeStyle = 'rgba(255,255,255,0.08)';
          c.beginPath();
          c.moveTo(L, y);
          c.lineTo(R, y);
          c.stroke();
        }
        c.textAlign = 'center';
        c.textBaseline = 'top';
        for (let s = 0; s <= 7; s++) {
          const x = L + (s / 7) * (R - L);
          c.fillText(`${s} s`, x, B + 8 * dpr);
        }
        c.fillText('temps d\'arribada →', (L + R) / 2, B + 2.7 * uu);
        // Corba: cada freqüència arriba quan li toca; es dibuixa fins al temps actual
        const now = st.p * 7;
        c.lineCap = 'round';
        for (let f = 800; f >= 400; f -= 2) {
          const t = delay(f / 1000);
          if (t > now) break;
          const x = L + (t / 7) * (R - L);
          const y = T + ((800 - f) / 400) * (B - T);
          const age = now - t;
          const glow = Math.exp(-age * 1.6);
          c.fillStyle = `rgba(255, ${Math.round(150 + 105 * glow)}, ${Math.round(80 + 175 * glow)}, ${(0.55 + 0.45 * glow).toFixed(3)})`;
          c.beginPath();
          c.arc(x, y, (2.4 + 3 * glow) * dpr, 0, Math.PI * 2);
          c.fill();
        }
      };
      const tl = gsap.timeline({ paused: true, onUpdate: m.draw });
      tl.fromTo(m.el.querySelector('.frbplot'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.3);
      tl.call(() => !m.fast && audio.play('frb'), null, 1.2);
      tl.fromTo(st, { p: 0 }, { p: 1, duration: 7, ease: 'none' }, 1.2);
      m.tl = tl;
    },
    onEnter(m, fast) {
      m.draw();
    },
  });
}

// GW150914: Livingston es desplaça 6,9 ms i encaixa amb Hanford
function gwDades(layer, beat, plot) {
  return base({
    id: 'dades',
    from: beat.id,
    to: beat.id,
    layer,
    build(m) {
      const st = { shift: 0 };
      const draw = () => plot.draw({ mode: 'dades', shift: st.shift });
      const tl = gsap.timeline({ paused: true, onUpdate: draw, onStart: draw });
      tl.fromTo(st, { shift: 0 }, { shift: 1, duration: 2.2, ease: 'power2.inOut' }, 4.5);
      m.tl = tl;
      m.draw = draw;
    },
    onEnter(m) {
      m.draw();
    },
    onLeave() {
      plot.draw({ mode: 'fusio', u: 1, real: 1 });
    },
  });
}

// EHT: a mesura que la Terra gira s'omple el mirall i la taca es torna un anell (càlcul a core/ull.js)
function ehtUll(layer, beat, ull) {
  return base({
    id: 'eht', from: beat.id, to: beat.id, layer,
    build(m) {
      m.el.innerHTML = `<div class="ull"><figure class="ull__img"><figcaption>El que es veu</figcaption></figure><figure class="ull__uv"><figcaption>El mirall que s'omple</figcaption></figure></div>`;
      m.el.querySelector('.ull__img').prepend(ull.cv);
      m.el.querySelector('.ull__uv').prepend(ull.uv);
      const s = { v: 0 };
      const tl = gsap.timeline({ paused: true, onUpdate: () => ull.a(s.v) });
      tl.fromTo(s, { v: 0 }, { v: 60, duration: 60, ease: 'none' }, 0);
      m.tl = tl;
    },
  });
}

export function createMoments({ BEATS, items, audio, bh, gwPlot, reducedMotion, ull }) {
  const layer = document.getElementById('wipes');
  const list = [];
  const byId = Object.fromEntries(BEATS.map((b, i) => [b.id, i]));
  for (const b of BEATS) {
    if (!b.wipe) continue;
    if (b.id === 'europa') list.push(wipe(layer, b, { align: { cx: 800 / 1600, cy: 834 / 1183, r: 741 / 1600, ar: 1183 / 1600 } }));
    else if (b.id === 'lrd') list.push(wipe(layer, b, { zoom: ['jades-0', 'jades-1', 'jades-2'], to: 'lrd-mites' }));
    else list.push(wipe(layer, b));
  }
  list.push(m87(layer, BEATS[byId.m87], 'm87', bh));
  list.push(ehtUll(layer, BEATS[byId.eht], ull));
  list.push(terraTita(layer, BEATS[byId.huygens]));
  list.push(frb(layer, BEATS[byId.frb], audio));
  list.push(gwDades(layer, BEATS[byId.dades], gwPlot));
  list.push(paleDot(layer, BEATS[byId.terra], items));
  list.push(preguntes(layer, BEATS[byId.outro], items));
  for (const m of list) {
    m.i0 = byId[m.from];
    m.i1 = byId[m.to];
    m.reduced = reducedMotion;
    gsap.set(m.el, { autoAlpha: 0 });
  }

  let cur = -1;
  const extra = {};
  return {
    list,
    extra,
    // Cridat quan canvia el beat actual
    update(i, fast) {
      const back = i < cur;
      cur = i;
      for (const m of list) m.surt = false;
      for (const m of list) {
        const inside = i >= m.i0 && i <= m.i1;
        m.el.classList.toggle('is-after', i > m.i0);
        if (inside && !m.on) m.enter(fast || back || i !== m.i0);
        else if (!inside && m.on) m.leave();
      }
    },
    // Cridat en començar un desplaçament cap al beat i: les fotos i els gràfics que allà no hi són
    // marxen ara, no quan s'arriba. (Abans, la foto de M87* tapava Sagitari A* durant tot el pas.)
    depart(i) {
      for (const m of list) {
        if (m.on && (i < m.i0 || i > m.i1)) m.leave();
        m.surt = m.on && i !== m.i0; // l'ull de la foto del Webb es tanca ja, no quan s'arriba
      }
    },
    // Seqüència d'imatge (imgSeq) del moment actiu en aquest beat
    seqFor(id) {
      if (id === 'fusio') return extra.fusio ? extra.fusio() : 0;
      const m = list.find((x) => x.on && x.from === id);
      return m ? m.seq : 0;
    },
    // El forat de la foto del Webb està obert? (tall del punt vermell)
    obert: () => list.some((m) => m.id === 'wipe-lrd' && m.on && (m.forat || 0) > 0.01),
    // Cada frame: alinea les imatges reals amb l'objecte 3D
    frame(anchors) {
      for (const m of list) {
        if (!m.on) continue;
        if (m.id === 'wipe-lrd') {
          // S'obre al beat 'lrd' després del zoom; al beat següent es tanca
          const vol = cur === m.i0 && m.seq === 2 && !m.surt ? 1 : 0;
          m.forat = (m.forat || 0) + (vol - (m.forat || 0)) * (m.tl.progress() === 1 && anchors.quiet ? 1 : 0.07);
          if (Math.abs(vol - m.forat) < 0.004) m.forat = vol;
          const k = m.forat, s = m.el.style;
          s.setProperty('--forat', k > 0 ? `${(5.5 + 35.5 * k).toFixed(2)}vh` : '0px');
          s.setProperty('--fx', `${50 + 18 * k}%`);
          s.setProperty('--fy', `${50 - 3 * k}%`);
          m.el.classList.toggle('is-obert', k > 0.02);
        }
        if (m.align && anchors.europa) {
          const a = anchors.europa;
          const w = (2 * a.r) / (2 * m.align.r); // amplada de la foto en px perquè el disc coincideixi
          const h = w * m.align.ar;
          const im = m.imgs[0];
          im.style.width = `${w}px`;
          im.style.height = `${h}px`;
          im.style.left = `${a.x - m.align.cx * w}px`;
          im.style.top = `${a.y - m.align.cy * h}px`;
          im.style.transform = 'none';
          m.stopX = Math.min(80, Math.max(30, (a.x / window.innerWidth) * 100));
        }
        if (m.id === 'huygens' && anchors.tita) {
          const a = anchors.tita, s = m.fig.style, h = 2 * a.r, w = (h * 316) / 628;
          s.width = `${w}px`;
          s.height = `${h}px`;
          s.left = `${a.x - w / 2}px`;
          s.top = `${a.y - h / 2}px`;
        }
        if (m.id === 'm87' && anchors.bh) {
          const a = anchors.bh;
          // L'anell real fa ~0,24 de l'amplada de la imatge; l'ajustem a l'anell de fotons simulat
          const w = (a.r * 2 * 1.32) / 0.24;
          const s = m.img.style;
          s.width = s.height = `${w}px`;
          s.left = `${a.x - w / 2}px`;
          s.top = `${a.y - w / 2}px`;
        }
      }
    },
  };
}
