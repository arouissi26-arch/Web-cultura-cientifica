import { BEATS, CHAPTERS, LEVELS, IMAGE_KINDS, PREGUNTES } from '../content/ca.js';

// ─────────────────────────────────────────────────────────────
//  Vista del presentador (tecla P): una segona finestra amb el guió del beat,
//  qui parla, els segells de cada frase, el tipus d'imatge, el següent beat
//  i dos cronòmetres: el del beat (verd → ambre → vermell segons el temps
//  objectiu) i el total (ambre si aneu 30 s tard, vermell a partir de 20:00).
//  Abans de cada so avisa què sona i quants segons cal esperar. Les frases que es poden saltar van marcades.
//  Es projecta la finestra principal i aquesta queda al portàtil. Funciona des de file://.
// ─────────────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SEAL_COL = { fet: '#4fdc8b', hip: '#ffc23d', esp: '#b8a6ff', fals: '#ff5468' };
const SEAL_SHAPE = { fet: '●', hip: '◐', esp: '◌', fals: '✕' };

const label = (b) => {
  if (!b) return '—';
  if (b.layout === 'card') {
    const c = CHAPTERS[b.chapter];
    return `${c.n} ${c.title}`;
  }
  return b.big || b.kicker || (b.layout === 'void' ? '(negre)' : b.layout === 'roll' ? 'Crèdits finals' : b.id);
};

// Temps objectiu acumulat fins al final de cada beat
const CUM = [];
BEATS.reduce((acc, b, i) => (CUM[i] = acc + (b.sec || 0)), 0);
const TOTAL = CUM[CUM.length - 1];
const MAX = 20 * 60;
// Guió amb marques: {{frase prescindible}} i (acotació)
const guio = (s) =>
  esc(s)
    .replace(/\{\{(.+?)\}\}/g, '<span class="opc" title="Es pot saltar">$1</span>')
    .replace(/\(([^()]*[^()]*)\)/g, '<i class="aco">($1)</i>');

export function createPresenter({ onKey }) {
  let win = null;
  let t0 = 0;
  let tb = 0;
  let timer = 0;
  let last = -1;
  let cur = 0;

  const STYLE = `
    :root{color-scheme:dark}
    body{margin:0;background:#07090b;color:#eaf1f5;font:17px/1.45 system-ui,sans-serif;display:grid;grid-template-columns:1.5fr 1fr;grid-template-rows:auto auto 1fr auto;gap:14px;padding:18px;height:100vh;box-sizing:border-box}
    header{grid-column:1/3;display:flex;justify-content:space-between;align-items:center;color:#9aa5af;gap:20px}
    .clocks{display:flex;gap:26px;align-items:baseline}
    .clk{font-size:44px;font-variant-numeric:tabular-nums;color:#eaf1f5;line-height:1}
    .clk small{display:block;font-size:12px;color:#7d8792;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
    .clk.amber{color:#ffc23d}.clk.red{color:#ff5468}
    .card{background:#11151a;border:1px solid #1f262e;border-radius:10px;padding:14px 16px;overflow:auto}
    .k{color:#8fd3ff;font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin:0 0 6px}
    .big{font:500 26px/1.15 Georgia,serif;margin:0 0 8px}
    .next .big{font-size:19px;color:#b7c1ca}
    .who{display:inline-block;background:#8fd3ff;color:#000;font-weight:700;padding:2px 10px;border-radius:4px;margin-right:8px}
    .claims{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px}
    .claims li{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:baseline}
    .seal{font-weight:700;font-size:12px;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid;border-radius:4px;padding:1px 7px;white-space:nowrap}
    .kind{display:inline-block;border:1.5px solid #fff;padding:1px 8px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin-right:8px}
    .say{grid-column:1/3;font-size:22px;line-height:1.5;color:#f2f6f8}
    .say p{margin:0}
    .so{display:flex;gap:14px;align-items:center;background:#2a1d05;border:2px solid #ffc23d;color:#ffd98a;border-radius:8px;padding:8px 14px;margin:0 0 10px;font-size:20px}
    .so b{font-size:26px;color:#ffc23d;white-space:nowrap}
    .opc{color:#9fb0bd;border-bottom:2px dashed #5b6b78}.opc::after{content:' ⤼ es pot saltar';font-size:12px;color:#7d8792}
    .aco{color:#8fd3ff;font-size:.86em}
    .preg{font-size:16px;line-height:1.4;display:grid;grid-template-columns:1fr 1fr;gap:10px 22px}.preg p{margin:0}.preg b{color:#eaf1f5}.preg span{color:#b7c1ca}
    .meta{color:#9aa5af;font-size:14px;margin-top:8px}
    footer{grid-column:1/3;color:#7d8792;font-size:13px}
    kbd{border:1px solid #2a323b;border-radius:4px;padding:1px 5px}
  `;

  function claimsHTML(b) {
    if (!b.claims?.length) return '';
    return (
      '<ul class="claims">' +
      b.claims
        .map((c) => {
          const seal = c.l
            ? `<span class="seal" style="color:${SEAL_COL[c.l]};border-color:${SEAL_COL[c.l]}">${SEAL_SHAPE[c.l]} ${esc(LEVELS[c.l].label)}</span>`
            : '<span class="seal" style="color:#7d8792;border-color:#2a323b">sense segell</span>';
          return `<li>${seal}<span>${esc(c.t)}</span></li>`;
        })
        .join('') +
      '</ul>'
    );
  }
  function kindLine(b) {
    const parts = b.imgSeq || (b.img ? [b.img] : []);
    return parts
      .filter((x) => x && IMAGE_KINDS[x.k])
      .map((x) => `<span class="kind">${esc(IMAGE_KINDS[x.k].label)}</span>${esc(x.t)}`)
      .join(' → ');
  }

  function render(i) {
    if (!win || win.closed) return;
    const b = BEATS[i];
    const n = BEATS[i + 1];
    const d = win.document;
    const ch = CHAPTERS[b.chapter];
    d.getElementById('idx').innerHTML =
      `<b>${String(i + 1).padStart(2, '0')} / ${BEATS.length}</b>${ch ? ` · ${esc(ch.n)} ${esc(ch.title)}` : ''} · objectiu acumulat ${mmss(CUM[i])} de ${mmss(TOTAL)}`;
    d.getElementById('cur').innerHTML =
      `<p class="k">${esc(b.kicker || 'Ara')}</p><p class="big">${esc(label(b))}</p>${claimsHTML(b)}` +
      `<p class="meta">${kindLine(b)}</p>${b.src ? `<p class="meta">Font: ${esc(b.src)}</p>` : ''}`;
    d.getElementById('nxt').innerHTML = n
      ? `<p class="k">Següent · ${esc(n.who || '')}</p><p class="big">${esc(label(n))}</p>${n.so ? `<p class="meta" style="color:#ffc23d">So: ${n.so.s} s · ${esc(n.so.t)}</p>` : ''}<p class="meta">${esc((n.say || '').replace(/[{}]/g, '').slice(0, 150))}…</p>`
      : '<p class="k">Fi</p>';
    const so = b.so ? `<p class="so"><b>${b.so.s > 0 ? `So: ${b.so.s} s. Espereu` : 'Silenci'}</b><span>${esc(b.so.t)}</span></p>` : '';
    const preg = ['outro', 'roll'].includes(b.id)
      ? `<div class="preg">${PREGUNTES.map((q) => `<p><b>${esc(q.who)} · ${esc(q.q)}</b><br><span>${esc(q.a)}</span></p>`).join('')}</div>`
      : '';
    d.getElementById('say').innerHTML = `<p class="k"><span class="who">${esc(b.who || '—')}</span>Guió · objectiu ${b.sec || 0} s</p>${so}<p>${guio(b.say || '—')}</p>${preg}`;
  }

  function tick() {
    if (!win || win.closed) {
      clearInterval(timer);
      win = null;
      return;
    }
    const now = performance.now();
    const s = (now - t0) / 1000;
    const sb = (now - tb) / 1000;
    const d = win.document;
    const total = d.getElementById('clock');
    total.lastChild.textContent = mmss(s);
    total.className = `clk${s >= MAX ? ' red' : s > CUM[cur] + 30 ? ' amber' : ''}`;
    const beat = d.getElementById('bclock');
    const target = BEATS[cur].sec || 0;
    beat.lastChild.textContent = `${mmss(sb)} / ${mmss(target)}`;
    beat.className = `clk${target && sb > target * 1.25 ? ' red' : target && sb > target ? ' amber' : ''}`;
  }

  function open(index) {
    if (win && !win.closed) {
      win.focus();
      return true;
    }
    win = window.open('', 'ultima-hora-presentador', 'width=1100,height=720');
    if (!win) return false; // bloquejat pel navegador (habitual en un Chromebook d'escola)
    win.document.title = 'ÚLTIMA HORA · presentador';
    win.document.head.innerHTML = `<meta charset="utf-8"><title>ÚLTIMA HORA · presentador</title><style>${STYLE}</style>`;
    win.document.body.innerHTML =
      `<header><span id="idx"></span><span class="clocks"><span class="clk" id="bclock"><small>Aquest beat</small>00:00</span><span class="clk" id="clock"><small>Total (màx. 20:00)</small>00:00</span></span></header>` +
      `<section class="card" id="cur"></section><section class="card next" id="nxt"></section>` +
      `<section class="card say" id="say"></section>` +
      `<footer><kbd>→</kbd> següent · <kbd>←</kbd> anterior · <kbd>1–4</kbd> capítols · <kbd>R</kbd> foto real · <kbd>M</kbd> silenci · <kbd>+</kbd> <kbd>−</kbd> volum · <kbd>S</kbd> mode segur · <kbd>0</kbd> reinicia el cronòmetre</footer>`;
    // Les tecles de la finestra del presentador també controlen la presentació
    win.addEventListener('keydown', (e) => {
      if (e.key === '0') t0 = tb = performance.now();
      else onKey(e);
    });
    t0 = tb = performance.now();
    clearInterval(timer);
    timer = setInterval(tick, 250);
    last = -1;
    update(index);
    return true;
  }

  function update(i) {
    if (i === last) return;
    last = i;
    cur = i;
    tb = performance.now();
    render(i);
  }

  return {
    open,
    update,
    get isOpen() {
      return !!win && !win.closed;
    },
  };
}
