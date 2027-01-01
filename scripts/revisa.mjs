// Comprova el contingut de ca.js: màxim 30 paraules i 2 segells per beat, i temps total.
// Ús: npm run revisa   (surt amb error si algun beat se'n passa)
import { BEATS } from '../src/content/ca.js';

const n = (t) => (String(t || '').match(/\S+/g) || []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
let bad = 0;
let sec = 0;
for (const b of BEATS) {
  sec += b.sec || 0;
  // La llegenda és l'única excepció: explica vuit etiquetes. Els crèdits finals són fonts.
  if (['roll', 'legend'].includes(b.layout)) continue;
  const side = [b.left, b.right].filter(Boolean).flatMap((x) => [x.name, ...x.lines]);
  const parts = [b.kicker, b.big, b.small, b.question, ...(b.claims || []).map((c) => c.t), ...(b.labels || []), ...(b.detector || []), ...side];
  const w = parts.reduce((a, t) => a + n(t), 0);
  const seals = (b.claims || []).filter((c) => c.l).length;
  const ko = w > 30 || seals > 2;
  if (ko) bad++;
  console.log(`${ko ? '✗' : ' '} ${b.id.padEnd(12)} ${String(w).padStart(2)} paraules · ${seals} segells`);
}
console.log(`\nTemps objectiu: ${Math.floor(sec / 60)}:${(sec % 60).toFixed(1).padStart(4, '0')}`);
if (bad) {
  console.error(`${bad} beats passen del límit (30 paraules, 2 segells).`);
  process.exit(1);
}
