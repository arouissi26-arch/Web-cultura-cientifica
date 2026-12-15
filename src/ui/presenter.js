import { BEATS, CHAPTERS } from '../content/ca.js';

// ─────────────────────────────────────────────────────────────
//  Vista del presentador (tecla P): una segona finestra amb el beat actual,
//  el següent, les notes i un cronòmetre. Es projecta la finestra principal
//  i aquesta queda al portàtil. Funciona també des de file://.
// ─────────────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const label = (b) => {
  if (!b) return '—';
  if (b.layout === 'card') {
    const c = CHAPTERS[b.chapter];
    return `${c.n} ${c.title}`;
  }
  return b.big || b.kicker || (b.layout === 'void' ? '(negre)' : b.layout === 'roll' ? 'Crèdits finals' : b.id);
};

export function createPresenter({ onKey }) {
  let win = null;
  let t0 = 0;
  let timer = 0;
  let last = -1;

  const STYLE = `
    :root{color-scheme:dark}
    body{margin:0;background:#07090b;color:#eaf1f5;font:16px/1.4 system-ui,sans-serif;display:grid;grid-template-columns:1.4fr 1fr;grid-template-rows:auto 1fr auto;gap:18px;padding:22px;height:100vh;box-sizing:border-box}
    header{grid-column:1/3;display:flex;justify-content:space-between;align-items:baseline;color:#7d8792}
    #clock{font-size:42px;font-variant-numeric:tabular-nums;color:#eaf1f5}
    .card{background:#11151a;border:1px solid #1f262e;border-radius:10px;padding:18px;overflow:auto}
    .k{color:#8fd3ff;font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin:0 0 8px}
    .big{font:500 30px/1.15 Georgia,serif;margin:0 0 10px}
    .next .big{font-size:22px;color:#b7c1ca}
    .notes{grid-column:1/3;font-size:20px;color:#dfe7ed}
    .meta{color:#7d8792;font-size:14px}
    footer{grid-column:1/3;color:#7d8792;font-size:13px}
    kbd{border:1px solid #2a323b;border-radius:4px;padding:1px 5px}
  `;

  function render(i) {
    if (!win || win.closed) return;
    const b = BEATS[i];
    const n = BEATS[i + 1];
    const d = win.document;
    const ch = CHAPTERS[b.chapter];
    d.getElementById('idx').textContent = `${String(i + 1).padStart(2, '0')} / ${BEATS.length}${ch ? ` · ${ch.n} ${ch.title} · ${ch.presenter}` : ''}`;
    d.getElementById('cur').innerHTML = `<p class="k">${esc(b.kicker || 'Ara')}</p><p class="big">${esc(label(b))}</p><p class="meta">${esc(b.small || '')}</p>`;
    d.getElementById('nxt').innerHTML = `<p class="k">Següent</p><p class="big">${esc(label(n))}</p>`;
    d.getElementById('notes').innerHTML = `<p class="k">Notes</p>${esc(b.notes || '—')}`;
  }

  function tick() {
    if (!win || win.closed) {
      clearInterval(timer);
      win = null;
      return;
    }
    const s = Math.floor((performance.now() - t0) / 1000);
    win.document.getElementById('clock').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function open(index) {
    if (win && !win.closed) {
      win.focus();
      return;
    }
    win = window.open('', 'ultima-hora-presentador', 'width=1000,height=640');
    if (!win) return; // bloquejat pel navegador
    win.document.title = 'ÚLTIMA HORA · presentador';
    win.document.head.innerHTML = `<meta charset="utf-8"><title>ÚLTIMA HORA · presentador</title><style>${STYLE}</style>`;
    win.document.body.innerHTML =
      `<header><span id="idx"></span><span id="clock">00:00</span></header>` +
      `<section class="card" id="cur"></section><section class="card next" id="nxt"></section>` +
      `<section class="card notes" id="notes"></section>` +
      `<footer><kbd>→</kbd> següent · <kbd>←</kbd> anterior · <kbd>1–4</kbd> capítols · <kbd>R</kbd> foto real · <kbd>0</kbd> reinicia el cronòmetre</footer>`;
    // Les tecles de la finestra del presentador també controlen la presentació
    win.addEventListener('keydown', (e) => {
      if (e.key === '0') t0 = performance.now();
      else onKey(e);
    });
    t0 = performance.now();
    clearInterval(timer);
    timer = setInterval(tick, 500);
    last = -1;
    update(index);
  }

  function update(i) {
    if (i === last) return;
    last = i;
    render(i);
  }

  return { open, update };
}
