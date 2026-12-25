// Rellotge d'escena: compta els segons des que el beat és a pantalla.
// engine.quiet = true  → estat final (captures del mode segur) · engine.quiet = 8 → congelat al segon 8 (proves)
export function crono(engine) {
  let c = 0;
  return {
    pas(dt, on) {
      c = on ? c + dt : 0;
      return engine.quiet === true ? 60 : typeof engine.quiet === 'number' ? engine.quiet : c;
    },
  };
}
export const sat = (x) => Math.min(1, Math.max(0, x));
export const suau = (a, b, x) => {
  const k = sat((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
