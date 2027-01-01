import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { META } from '../content/ca.js';

gsap.registerPlugin(ScrambleTextPlugin);

// Preloader "transmissió entrant": un oscil·loscopi amb soroll que, quan arriba
// el senyal, es converteix en una ona neta.
export function createPreloader({ reducedMotion }) {
  const root = document.getElementById('preloader');
  const canvas = document.getElementById('scope');
  const ctx = canvas.getContext('2d');
  const pct = document.getElementById('pre-pct');
  const signal = document.getElementById('pre-signal');
  const count = document.getElementById('pre-count');
  const btn = document.getElementById('pre-start');
  document.getElementById('pre-start-label').textContent = META.start;
  document.getElementById('pre-start-hint').textContent = META.startHint;

  const S = { noise: 1, lock: 0, amp: 0.35, spike: 0, alpha: 1, progress: 0 };
  let w = 0;
  let h = 0;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = Math.round(canvas.clientWidth * dpr);
    h = canvas.height = Math.round(canvas.clientHeight * dpr);
  };
  size();
  window.addEventListener('resize', size);

  let tt = 0;
  const draw = (time, dt) => {
    tt += dt / 1000;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = S.alpha;
    const mid = h / 2;
    ctx.lineWidth = Math.max(1.5, h * 0.006);
    ctx.strokeStyle = '#eaf1f5';
    ctx.shadowColor = '#8fd3ff';
    ctx.shadowBlur = h * 0.05;
    ctx.beginPath();
    const N = 260;
    for (let i = 0; i <= N; i++) {
      const x = (i / N) * w;
      const u = i / N;
      const env = Math.sin(u * Math.PI);
      const clean = Math.sin(u * 22 + tt * 5) * env;
      const dirty = (Math.random() * 2 - 1) * (0.4 + 0.6 * Math.abs(Math.sin(u * 9 + tt * 1.7)));
      const spike = Math.exp(-Math.pow((u - 0.5) * 9, 2)) * S.spike * Math.sin(u * 160 + tt * 30);
      const y = mid - (clean * S.lock + dirty * S.noise * (1 - S.lock) + spike) * S.amp * h * 0.5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  };
  gsap.ticker.add(draw);

  gsap.to(signal, { duration: 1.2, scrambleText: { text: META.signal, chars: '01░▒', speed: 0.5 } });

  const tierEl = document.getElementById('pre-tier');
  return {
    // Gamma detectada (es mostra petit sota el botó)
    setTier(label, reason) {
      if (tierEl) tierEl.textContent = `Qualitat gràfica: ${label} (${reason}) · B: gamma baixa · S: mode segur, sense 3D · F: pantalla completa · M: so`;
    },
    setProgress(p) {
      gsap.to(S, {
        progress: p,
        duration: 0.4,
        overwrite: true,
        onUpdate: () => (pct.textContent = String(Math.round(S.progress * 100)).padStart(2, '0')),
      });
    },
    // Espera el gest que activa l'àudio
    // La tecla P obre la vista del presentador sense començar (i activa el mode presentació)
    // Retorna què s'ha triat: 'comenca' o 'prova'. S, B, M i F no comencen: preparen l'ordinador
    waitForStart({ onPresenter, onSafe, onSound, onFs, onLow } = {}) {
      return new Promise((resolve) => {
        btn.disabled = false;
        gsap.to(S, { noise: 0.55, duration: 1 });
        gsap.to(btn, { autoAlpha: 1, duration: 0.8, ease: 'power2.out' });
        gsap.fromTo(btn.children, { y: 12 }, { y: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out' });
        btn.focus({ preventScroll: true });
        const go = (e) => {
          if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
          if (e.type === 'keydown' && (e.key === 'p' || e.key === 'P') && onPresenter) {
            e.preventDefault();
            const ok = onPresenter();
            document.getElementById('pre-start-hint').textContent = ok ? META.presentMode : META.presentBlocked;
            return;
          }
          if (e.type === 'keydown') {
            const k = e.key.toLowerCase(), eina = { s: onSafe, m: onSound, f: onFs, b: onLow }[k];
            if (eina && !e.ctrlKey && !e.metaKey) {
              e.preventDefault();
              return eina();
            }
            // Les tecles de la fila de dalt d'un Chromebook (brillantor, volum…) no han de començar la presentació
            if (!['enter', ' ', 'arrowright', 'pagedown', 't'].includes(k)) return;
          }
          e.preventDefault();
          window.removeEventListener('keydown', go, true);
          root.removeEventListener('pointerdown', go);
          resolve(e.type === 'keydown' && e.key.toLowerCase() === 't' ? 'prova' : 'comenca');
        };
        window.addEventListener('keydown', go, true);
        root.addEventListener('pointerdown', go);
      });
    },
    // Compte enrere i senyal que es fixa
    countdown(audio) {
      const tl = gsap.timeline();
      tl.to(btn, { autoAlpha: 0, duration: 0.3 });
      tl.to(signal, { duration: 0.8, scrambleText: { text: META.locked, chars: '01░▒' } }, 0);
      tl.to(S, { noise: 1, amp: 0.6, duration: 0.6 }, 0);
      const step = reducedMotion ? 0.7 : 0.9;
      ['3', '2', '1'].forEach((n, i) => {
        const at = 0.7 + i * step;
        tl.call(() => {
          count.textContent = n;
          audio.play(i === 2 ? 'compte-1' : 'compte');
        }, null, at);
        tl.fromTo(count, { autoAlpha: 1, scale: 1.08 }, { autoAlpha: 0.0, scale: 1, duration: step * 0.95, ease: 'power2.in' }, at);
        tl.to(S, { lock: (i + 1) / 3, noise: 1 - (i + 1) / 3, spike: 1, duration: 0.15, yoyo: true, repeat: 1 }, at);
      });
      const end = 0.7 + 3 * step;
      tl.to(S, { spike: 2.5, amp: 0.9, duration: 0.2, ease: 'power4.in' }, end);
      tl.to(S, { alpha: 0, duration: 0.4 }, end + 0.25);
      tl.to(root, { autoAlpha: 0, duration: 0.5, ease: 'power2.inOut' }, end + 0.3);
      tl.call(() => gsap.ticker.remove(draw), null, end + 0.9);
      return tl;
    },
  };
}
