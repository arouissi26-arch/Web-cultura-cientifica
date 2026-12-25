// Aligera el model del Webb: les peces negres petites (cargols, frontisses) són el 70 % dels triangles i no es veuen.
// Ús: node scripts/webb-lleuger.mjs  (després de scripts/models.mjs)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weldPrimitive, simplifyPrimitive, meshopt, prune, dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
const F = 'src/assets/models/webb.glb';
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(F);
await doc.transform(dequantize());
let n = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const nom = p.getMaterial()?.getName();
  if (nom === 'negre' || nom === 'plata') {
    weldPrimitive(p);
    // Fora les peces soltes de menys de 20 cm; la resta, simplificada
    const P = p.getAttribute('POSITION'), I = p.getIndices().getArray(), u = Int32Array.from({ length: P.getCount() }, (_, i) => i), k = new Map(), e = [];
    const f = (x) => { while (u[x] !== x) x = u[x] = u[u[x]]; return x; };
    let mida = 0;
    { const a = P.getMin([]), b = P.getMax([]); mida = Math.max(...a.map((x, i) => b[i] - x)); }
    for (let i = 0; i < P.getCount(); i++) { P.getElement(i, e); const c = e.map((x) => Math.round((x / mida) * 2e4)).join(); if (k.has(c)) u[f(i)] = f(k.get(c)); else k.set(c, i); }
    for (let i = 0; i < I.length; i += 3) { u[f(I[i])] = f(I[i + 1]); u[f(I[i + 2])] = f(I[i + 1]); }
    const B = new Map();
    for (const i of I) { const r = f(i); P.getElement(i, e); const b = B.get(r) || B.set(r, [9, 9, 9, -9, -9, -9]).get(r); for (let j = 0; j < 3; j++) { b[j] = Math.min(b[j], e[j]); b[j + 3] = Math.max(b[j + 3], e[j]); } }
    const queda = [];
    for (let i = 0; i < I.length; i += 3) { const b = B.get(f(I[i])); if (Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / mida > 0.017) queda.push(I[i], I[i + 1], I[i + 2]); }
    p.setIndices(p.getIndices().clone().setArray(new Uint32Array(queda)));
    simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: nom === 'negre' ? 0.42 : 0.6, error: 0.004 });
  }
  const c = p.getIndices().getCount() / 3;
  n += c;
  console.log(nom, c);
}
console.log('total', n);
await doc.transform(prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(F, doc);
