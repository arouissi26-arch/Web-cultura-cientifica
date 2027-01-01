import { memoria } from '../core/memoria.js';

// ─────────────────────────────────────────────────────────────
//  ?prova (o tecla T a la pantalla d'inici): recorre sola tots els beats i les transicions en uns 2 minuts, mesura
//  el ritme REAL de cada un i acaba amb una taula i un consell en lletra gran. Sense so i sense tocar res.
// ─────────────────────────────────────────────────────────────
const QUIET = 1.1; // segons aturat a cada beat, després d'arribar-hi
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] || 0; };
const n1 = (v) => v.toFixed(1).replace('.', ',');

// El consell, a partir de les xifres (separat perquè es pugui provar: scripts/prova-consell.mjs)
export function consell({ mitjana, lents, gamma, segur }) {
  if (segur) return { to: 'mal', t: 'USEU EL MODE SEGUR', d: 'El 3D no funciona en aquest ordinador. Es veuran vídeos i imatges fixes.' };
  if (gamma === 'baixa') {
    if (mitjana >= 24 && lents <= 2) return { to: 'be', t: 'VA PERFECTO', d: 'Obriu-la com sempre.' };
    if (mitjana >= 15) return { to: 'mig', t: 'ES POT FER SERVIR, PERÒ VA JUSTA', d: 'Tanqueu la resta de pestanyes, endolleu el carregador i repetiu la prova. Si es veu a batzegades, tecla S: mode segur.' };
    return { to: 'mal', t: 'USEU EL MODE SEGUR', d: 'Premeu S a la pantalla d\'inici: vídeos i imatges fixes, amb els mateixos textos i sons.' };
  }
  if (mitjana >= 40 && lents <= 2) return { to: 'be', t: 'VA PERFECTO', d: 'Obriu-la com sempre.' };
  return { to: 'mig', t: 'OBRIU-LA EN GAMMA BAIXA', d: 'Afegiu ?gamma=baixa al final de l\'adreça, o premeu B a la pantalla d\'inici. Després, repetiu la prova.' };
}

export function provaOrdinador({ director, engine, scene, safe, audio, det, has3D, ratlla = document.body, reinicia }) {
  audio.setMuted?.(true);
  const B = director.beats, caixa = document.createElement('div');
  caixa.id = 'prova';
  caixa.innerHTML = '<div class="prova__barra"><b>PROVA DE L\'ORDINADOR</b><span></span><i>No toqueu res. Esc: sortir.</i></div>';
  ratlla.append(caixa);
  const peu = caixa.querySelector('span'), dades = B.map(() => []);
  let i = 0, viva = true, ultim = 0, t0 = performance.now();
  const segur = !has3D || safe.on;
  const gpu = () => {
    if (det.gpu) return det.gpu;
    const gl = engine.renderer?.getContext(), x = gl?.getExtension('WEBGL_debug_renderer_info');
    return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '';
  };
  if (has3D) {
    const r = engine.render.bind(engine);
    engine.render = (dt) => { r(dt); const a = performance.now(); if (viva && ultim && i > 0) dades[i].push(a - ultim); ultim = a; };
  }
  const surt = (e) => { if (e.key === 'Escape') reinicia(); };
  window.addEventListener('keydown', surt);

  return new Promise((fet) => {
    const seguent = () => {
      i++;
      if (i >= B.length) return acaba();
      peu.textContent = `${i} de ${B.length - 1} · ${B[i].id} · falten uns ${Math.max(1, Math.round(((performance.now() - t0) / i) * (B.length - i) / 1000) || 120)} s`;
      director.goTo(i, 'jump');
      const mira = () => (director.navigating ? setTimeout(mira, 60) : setTimeout(seguent, QUIET * 1000));
      setTimeout(mira, 200);
    };
    const acaba = () => {
      viva = false;
      const fps = dades.map((d) => (d.length ? 1000 / (d.reduce((a, b) => a + b, 0) / d.length) : 0)), tots = dades.flat();
      const mitjana = tots.length ? 1000 / (tots.reduce((a, b) => a + b, 0) / tots.length) : 0;
      const ordre = B.map((b, k) => ({ id: b.id, fps: fps[k], pitjor: Math.max(0, ...dades[k]), med: median(dades[k]) })).filter((x) => x.fps > 0).sort((a, b) => a.fps - b.fps);
      const lents = ordre.filter((x) => x.fps < 20).length, pitjor = [...ordre].sort((a, b) => b.pitjor - a.pitjor)[0];
      const C = consell({ mitjana, lents, gamma: det.tier, segur });
      const mem = has3D ? memoria(engine, scene) : null, pm = performance.memory;
      const v = document.createElement('video');
      const vp9 = !!v.canPlayType('video/webm; codecs="vp9"');
      const res = {
        'Ritme mitjà': segur ? 'sense 3D' : `${n1(mitjana)} fotogrames per segon`,
        'Pitjor tirada': pitjor ? `${Math.round(pitjor.pitjor)} ms, a «${pitjor.id}»` : '—',
        'Beats per sota de 20': segur ? '—' : `${lents} de ${ordre.length}`,
        'Els tres més lents': ordre.slice(0, 3).map((x) => `${x.id} ${Math.round(x.fps)}`).join(' · ') || '—',
        Gamma: `${det.tier} (${det.reason})`,
        'Targeta gràfica': gpu() || 'el navegador no la diu',
        Memòria: `${navigator.deviceMemory ? `${navigator.deviceMemory} GB (el navegador no en diu més de 8)` : 'el navegador no la diu'}${pm ? ` · pàgina: ${Math.round(pm.usedJSHeapSize / 1048576)} MB` : ''}${mem ? ` · gràfics: uns ${Math.round(mem.textures + mem.models)} MB` : ''}`,
        Pantalla: `${Math.round(screen.width * devicePixelRatio)} × ${Math.round(screen.height * devicePixelRatio)}${has3D ? ` · 3D a ${engine.renderer?.domElement.width || '?'} × ${engine.renderer?.domElement.height || '?'}` : ''}`,
        'Plan B (vídeo)': vp9 ? 'el navegador el pot reproduir' : 'NO es pot reproduir: el mode segur només tindrà imatges fixes',
        'Pantalla completa': document.fullscreenEnabled ? 'sí' : 'NO: el navegador no la permet',
        'Pantalla sempre encesa': 'wakeLock' in navigator ? 'sí' : 'NO: desactiveu la suspensió a la configuració',
        Durada: `${Math.round((performance.now() - t0) / 1000)} s`,
      };
      caixa.className = `es-${C.to}`;
      caixa.innerHTML = `<div class="prova__cos"><p class="prova__que">Prova de l'ordinador</p><h1>${C.t}</h1><p class="prova__d">${C.d}</p><table>${Object.entries(res).map(([k, x]) => `<tr><th>${k}</th><td>${String(x).replace(/</g, '&lt;')}</td></tr>`).join('')}</table><p class="prova__peu">Feu una foto d'aquesta pantalla. El so l'heu de provar vosaltres: no es pot mesurar. <b>Esc</b>: tornar a l'inici.</p></div>`;
      fet({ consell: C, res, beats: ordre });
    };
    seguent();
  });
}
