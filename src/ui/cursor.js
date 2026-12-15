import gsap from 'gsap';

// Cursor propi + botons magnètics. Es desactiva en pantalles tàctils.
export function initCursor({ reducedMotion }) {
  const fine = window.matchMedia('(pointer: fine)').matches;
  const body = document.body;
  let idleTimer = 0;
  const wake = () => {
    body.classList.remove('is-idle');
    clearTimeout(idleTimer);
    // En una projecció el cursor molesta: s'amaga si no es mou
    idleTimer = setTimeout(() => body.classList.add('is-idle'), 2600);
  };
  window.addEventListener('pointermove', wake, { passive: true });
  wake();

  if (!fine) return;
  body.classList.add('has-cursor');
  const cursor = document.getElementById('cursor');
  const dot = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: reducedMotion ? 0.05 : 0.45, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: reducedMotion ? 0.05 : 0.45, ease: 'power3' });
  window.addEventListener(
    'pointermove',
    (e) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    },
    { passive: true },
  );

  for (const el of document.querySelectorAll('.magnetic, .hud__seg')) {
    const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
    el.addEventListener('pointerleave', () => {
      cursor.classList.remove('is-hover');
      mx(0);
      my(0);
    });
    if (reducedMotion || !el.classList.contains('magnetic')) continue;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - (r.left + r.width / 2)) * 0.35);
      my((e.clientY - (r.top + r.height / 2)) * 0.45);
    });
  }
}
