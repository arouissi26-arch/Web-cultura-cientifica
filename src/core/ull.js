import * as THREE from 'three';
import { MEDIA } from '../content/media.js';

// ─────────────────────────────────────────────────────────────
//  El càlcul de l'EHT, simplificat però de debò. Cada parella d'antenes mesura UN punt de la transformada
//  de Fourier de la imatge: el vector que les uneix, vist des de M87*. Quan la Terra gira, el punt dibuixa
//  un arc. Aquí s'agafa la imatge publicada, se'n queden només els punts que cobreixen les antenes
//  (posicions reals de 2017) i es torna a muntar.
//  L'algorisme de l'EHT és molt més complex: el mètode d'aquí és il·lustratiu i l'etiqueta ho diu.
// ─────────────────────────────────────────────────────────────
const D = Math.PI / 180;
export const DEC = 12.39 * D; // declinació de M87
// Longitud est i latitud de cada lloc que podia veure M87* l'abril de 2017 (a Xile i a Hawaii n'hi havia dues)
export const LLOCS = [
  { n: 'Granada', lon: -3.39, lat: 37.07 }, // IRAM 30 m, Pico Veleta
  { n: 'Xile', lon: -67.76, lat: -23.02, dos: true }, // ALMA i APEX
  { n: 'Mèxic', lon: -97.31, lat: 18.98 }, // LMT, Sierra Negra
  { n: 'Arizona', lon: -109.89, lat: 32.7 }, // SMT, Mount Graham
  { n: 'Hawaii', lon: -155.48, lat: 19.82, dos: true }, // SMA i JCMT, Maunakea
];
export const PARELLES = [];
for (let i = 0; i < LLOCS.length; i++) for (let j = i + 1; j < LLOCS.length; j++) PARELLES.push([i, j]);

const VOLTA = 13; // segons de pantalla que dura la nit d'observació
const L0 = -8, L1 = -128; // longitud de la Terra que mira cap a M87*, al començament i al final (8 h)
export const FI = VOLTA + 3;
const EL = Math.sin(10 * D); // per sota de 10° d'altura no s'observa
const CAMP = 150; // μas: l'amplada de la imatge publicada (l'anell fa 42)
const CEL = ((6371e3 / 1.3e-3) * 4.848e-12) * CAMP; // cel·les de Fourier per radi terrestre, a 1,3 mm
const K = 10, SIG = 1.55, M = 96;

// Posició d'un lloc vist des de M87*: x cap a la dreta (est), y amunt (nord), z cap a M87*
export function vista(lon, lat, lam, out) {
  const h = (lon - lam) * D, c = Math.cos(lat * D), s = Math.sin(lat * D);
  const x = c * Math.sin(h), z0 = c * Math.cos(h);
  return out.set(x, s * Math.cos(DEC) - z0 * Math.sin(DEC), s * Math.sin(DEC) + z0 * Math.cos(DEC));
}
export const lamDe = (s) => {
  const a = Math.min(Math.max(s - 1, 0), VOLTA) / VOLTA;
  return L0 + (L1 - L0) * a - Math.min(Math.max(s - 1 - VOLTA, 0), 40) * 0.25;
};

export function createUll() {
  const w = 2 * K + 1;
  const W = new Float32Array(w * w), F = new Float32Array(w * w * 2);
  const cv = document.createElement('canvas'), uv = document.createElement('canvas');
  cv.width = cv.height = M;
  uv.width = uv.height = 320;
  let llest = false, fet = 0, max = 1, arcs = [];
  const p = LLOCS.map(() => new THREE.Vector3());
  // Taules de cosinus de la transformada inversa
  const C = new Float32Array(w * M), S = new Float32Array(w * M);
  for (let k = -K; k <= K; k++) for (let x = 0; x < M; x++) {
    const a = 2 * Math.PI * k * ((x + 0.5) / M - 0.5);
    C[(k + K) * M + x] = Math.cos(a);
    S[(k + K) * M + x] = Math.sin(a);
  }
  const im = new Image();
  im.onload = () => {
    const N = 128, c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data;
    for (let v = -K; v <= K; v++) {
      for (let u = -K; u <= K; u++) {
        let re = 0, ii = 0;
        for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) {
          const q = (y * N + x) * 4, l = Math.max((d[q] * 0.3 + d[q + 1] * 0.59 + d[q + 2] * 0.11 - 8) / 255, 0);
          const a = -2 * Math.PI * (u * ((x + 0.5) / N - 0.5) + v * ((y + 0.5) / N - 0.5));
          re += l * Math.cos(a);
          ii += l * Math.sin(a);
        }
        const o = ((v + K) * w + u + K) * 2;
        F[o] = re;
        F[o + 1] = ii;
      }
    }
    llest = true;
    st.net();
  };
  im.src = MEDIA['eht-m87-square'].src;

  function punt(u, v) {
    for (const s of [1, -1]) {
      const cu = u * s, cv0 = v * s;
      for (let y = Math.max(-K, Math.floor(cv0 - 5)); y <= Math.min(K, cv0 + 5); y++) for (let x = Math.max(-K, Math.floor(cu - 5)); x <= Math.min(K, cu + 5); x++) {
        const r = ((x - cu) ** 2 + (y - cv0) ** 2) / (2 * SIG * SIG), o = (y + K) * w + x + K;
        W[o] = Math.max(W[o], Math.exp(-r));
      }
    }
  }
  function mostra(lam) {
    LLOCS.forEach((l, i) => vista(l.lon, l.lat, lam, p[i]));
    PARELLES.forEach(([i, j], n) => {
      if (p[i].z < EL || p[j].z < EL) return;
      const u = p[i].x - p[j].x, v = p[i].y - p[j].y;
      punt(u * CEL, v * CEL);
      arcs.push([u, v, n]);
    });
  }
  const tR = new Float32Array(w * M), tI = new Float32Array(w * M), px = new Float32Array(M * M);
  function pinta() {
    if (!llest) return;
    // Transformada inversa, primer per files i després per columnes
    for (let v = 0; v < w; v++) for (let x = 0; x < M; x++) {
      let a = 0, b = 0;
      for (let u = 0; u < w; u++) {
        const o = v * w + u, k = W[o];
        if (k < 0.004) continue;
        const c = C[u * M + x], s = S[u * M + x], re = F[o * 2] * k, ii = F[o * 2 + 1] * k;
        a += re * c - ii * s;
        b += re * s + ii * c;
      }
      tR[v * M + x] = a;
      tI[v * M + x] = b;
    }
    max = 1e-6;
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      let a = 0;
      for (let v = 0; v < w; v++) a += tR[v * M + x] * C[v * M + y] - tI[v * M + x] * S[v * M + y];
      px[y * M + x] = a;
      if (a > max) max = a;
    }
    const g = cv.getContext('2d'), d = g.createImageData(M, M);
    for (let i = 0; i < M * M; i++) {
      const v = Math.min(Math.max(px[i] / max, 0), 1);
      const x = ((i % M) + 0.5) / M - 0.5, y = (Math.floor(i / M) + 0.5) / M - 0.5, e = Math.min(Math.max((0.5 - Math.hypot(x, y)) / 0.06, 0), 1);
      const t = v * e;
      // Els mateixos colors falsos de la imatge publicada: negre, vermell, taronja, groc clar
      d.data[i * 4] = 255 * Math.min(t * 2, 1);
      d.data[i * 4 + 1] = 255 * Math.min(Math.max(t * 2 - 0.5, 0), 1);
      d.data[i * 4 + 2] = 255 * Math.min(Math.max(t * 2 - 1, 0), 1);
      d.data[i * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  }
  function pintaUV() {
    const g = uv.getContext('2d'), n = uv.width, c = n / 2, R = c / 2.06;
    g.clearRect(0, 0, n, n);
    g.fillStyle = '#05070a';
    g.beginPath();
    g.arc(c, c, c - 2, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#ffd9a0';
    for (const [u, v] of arcs) for (const s of [1, -1]) {
      g.beginPath();
      g.arc(c + u * s * R, c + v * s * R, 3.6, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.arc(c, c, 3.6, 0, 7);
    g.fill();
  }
  const st = {
    cv, uv, s: 0, lam: L0,
    net() {
      W.fill(0);
      arcs = [];
      fet = 0;
      punt(0, 0);
      pinta();
      pintaUV();
      st.a(st.s);
    },
    // Avança fins al segon s (si va enrere, torna a començar)
    a(s) {
      st.s = s;
      st.lam = lamDe(s);
      const pas = Math.floor(Math.min(Math.max((s - 1) / VOLTA, 0), 1) * 128);
      if (pas < fet) return st.net();
      if (s < 1 || pas === fet) return undefined;
      while (fet < pas) {
        fet++;
        mostra(L0 + ((L1 - L0) * fet) / 128);
      }
      pinta();
      pintaUV();
      return undefined;
    },
  };
  st.net();
  return st;
}
