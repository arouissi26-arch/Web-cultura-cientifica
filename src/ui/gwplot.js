import { GW } from '../content/gw150914.js';

// ─────────────────────────────────────────────────────────────
//  El senyal de GW150914, gran i centrat.
//  mode 'fusio': la simulació (relativitat numèrica) es dibuixa sincronitzada amb el so;
//                després, a sobre, les dades reals de Hanford.
//  mode 'dades': Hanford i Livingston. Livingston es desplaça ~7 ms (i s'inverteix,
//                perquè els braços estan girats) i encaixa amb Hanford.
// ─────────────────────────────────────────────────────────────
const T0 = GW.t0;
const T1 = GW.t0 + (GW.n - 1) / GW.rate;
const PEAK = 0.4232; // màxim de la simulació

function sampleAt(arr, t) {
  const x = (t - T0) * GW.rate;
  const i = Math.floor(x);
  if (i < 0 || i >= GW.n - 1) return 0;
  const f = x - i;
  return (arr[i] * (1 - f) + arr[i + 1] * f) / 1000;
}

export function createGwPlot(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let dpr = 1;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = Math.max(10, Math.round(canvas.clientWidth * dpr));
    H = canvas.height = Math.max(10, Math.round(canvas.clientHeight * dpr));
  }
  size();
  const st = { mode: 'fusio', u: 0, real: 0, shift: 0 };
  window.addEventListener('resize', () => {
    size();
    draw(st);
  });

  // Mateixa unitat de text que el CSS (--u): 12,8 px a 1280 × 720
  const U = () => Math.min(window.innerWidth * 0.0112, window.innerHeight * 0.01778);

  function trace(arr, tA, tB, x0, x1, mid, amp, color, width, glow, dt = 0, sign = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * dpr;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow * dpr;
    ctx.beginPath();
    const N = Math.max(2, Math.round((x1 - x0) / (1.5 * dpr)));
    let first = true;
    for (let k = 0; k <= N; k++) {
      const t = tA + ((tB - tA) * k) / N;
      const x = x0 + ((t - T0) / (T1 - T0)) * (x1 - x0);
      if (x > x1 + 0.5) break;
      const y = mid - sign * sampleAt(arr, t - dt) * amp;
      if (first) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      first = false;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function axes(x0, x1, top, bot) {
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1 * dpr;
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
    ctx.fillStyle = '#c9d2d8';
    ctx.font = `${1.45 * U() * dpr}px Archivo, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let s = 0.25; s <= 0.4501; s += 0.05) {
      const x = x0 + ((s - T0) / (T1 - T0)) * (x1 - x0);
      ctx.fillText(`${s.toFixed(2).replace('.', ',')} s`, x, bot + 6 * dpr);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bot);
      ctx.stroke();
    }
  }

  function label(text, x, y, color) {
    ctx.font = `600 ${1.72 * U() * dpr}px Archivo, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function draw(s = st) {
    Object.assign(st, s);
    if (canvas.classList.contains('gran') !== (st.mode === 'dades')) { // a «dades», el gràfic és el protagonista
      canvas.classList.toggle('gran', st.mode === 'dades');
      size();
    }
    ctx.clearRect(0, 0, W, H);
    const x0 = 3.4 * U() * dpr; // hi cap mitja marca de l'eix («0,25 s») sense tallar-se
    const x1 = W - 3.4 * U() * dpr;
    const top = (st.mode === 'dades' ? 5.4 : 3.2) * U() * dpr;
    const bot = H - 2.6 * U() * dpr;
    axes(x0, x1, top, bot);
    if (st.mode === 'fusio') {
      const mid = (top + bot) / 2;
      const amp = (bot - top) * 0.36;
      // La simulació avança amb el so: u = 0 → inici, u = 1 → fusió
      const tEnd = st.u >= 1 ? T1 : T0 + (PEAK - T0) * st.u;
      trace(GW.NR, T0, tEnd, x0, x1, mid, amp, '#eef2ff', 3, 10);
      if (st.real > 0.001) {
        ctx.globalAlpha = st.real;
        trace(GW.H, T0, T1, x0, x1, mid, amp, '#ff9a3c', 2.2, 6);
        ctx.globalAlpha = 1;
      }
      label('Simulació', x0 + 8 * dpr, 8 * dpr, '#eef2ff');
      if (st.real > 0.05) {
        ctx.globalAlpha = st.real;
        label('Dades reals · LIGO Hanford', x0 + 11 * U() * dpr, 8 * dpr, '#ff9a3c');
        ctx.globalAlpha = 1;
      }
      if (st.u < 1) {
        const x = x0 + ((tEnd - T0) / (T1 - T0)) * (x1 - x0);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, mid - sampleAt(GW.NR, tEnd) * amp, 5 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Dues files: Hanford (dalt) i Livingston (baix). Livingston baixa i es desplaça fins a Hanford.
      const k = st.shift; // 0 → separats, 1 → superposats
      const rowH = (bot - top) / 2;
      const midH = top + rowH * (0.5 + 0.5 * k);
      const midL = top + rowH * (1.5 - 0.5 * k);
      const amp = rowH * 0.42;
      const dt = 0.0069 * k;
      trace(GW.H, T0, T1, x0, x1, midH, amp, '#ff9a3c', 2.4, 6);
      trace(GW.L, T0, T1, x0, x1, midL, amp, '#5fb6ff', 2.4, 6, dt, 1 - 2 * k);
      // Etiquetes sempre a dalt, en dues línies: no trepitgen mai les corbes
      label('Hanford', x0 + 8 * dpr, 8 * dpr, '#ff9a3c');
      label(k > 0.5 ? 'Livingston, desplaçat 6,9 ms i invertit: encaixen' : 'Livingston: arriba 6,9 ms abans', x0 + 8 * dpr, 2.8 * U() * dpr, '#5fb6ff');
    }
  }
  return { draw, state: st };
}
