// ─────────────────────────────────────────────────────────────
//  Tubería de modelos 3D de la NASA (domini públic): npm run models -- "<carpeta 3D Models>"
//
//  El descompressor Draco dels GLB originals necessita fitxers a part i falla amb file://.
//  Aquí es descomprimeixen, es netegen, es simplifiquen i es tornen a comprimir amb meshopt
//  (el descompressor va dins del JS). Els materials es refan a src/core/models.js pel nom.
//  Sortida: src/assets/models/*.glb i la textura de relleu de la manta tèrmica (foil-n.webp).
// ─────────────────────────────────────────────────────────────
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, joinPrimitives, reorder, quantize, textureCompress, unpartition } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import { statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = process.argv[2] || '/home/user/nasa/nasa-3d-resources/3D Models';
const OUT = new URL('../src/assets/models/', import.meta.url).pathname;
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
});

// Webb: molts materials gairebé iguals → pocs grups amb nom clar
const WEBB = (n) =>
  /mirror-sm|TopReflector|gold/i.test(n) ? 'or'
  : /FoilLayer([1-5])/.test(n) ? `vela${n.match(/FoilLayer([1-5])/)[1]}`
  : /PURPLEY|pmli|smli/i.test(n) ? 'porpra'
  : /Solar/.test(n) ? 'solar'
  : /silver|whitepaint|Default/i.test(n) ? 'plata'
  : 'negre';

const MODELS = [
  { out: 'cassini.glb', src: 'Cassini-Huygens (A)/Cassini-Huygens (A) (without Hyugens).glb', ratio: 1, tex: 1024 },
  { out: 'huygens.glb', src: 'Cassini-Huygens (A)/Cassini-Huygens (A) (without Cassini).glb', ratio: 1, tex: 512, notex: true },
  { out: 'voyager.glb', src: 'Voyager Probe (B)/Voyager Probe (B).glb', ratio: 1, tex: 1024 },
  { out: 'webb.glb', src: 'James Webb Space Telescope (B)/James Webb Space Telescope (B).glb', ratio: 0.45, err: 0.004, tex: 512, map: WEBB },
];

// Projecció de caixa: coordenades de textura per a les peces que no en porten (relleu de la manta)
function boxUV(doc, prim, esc = 0.5) {
  if (prim.getAttribute('TEXCOORD_0')) return;
  const p = prim.getAttribute('POSITION'), n = prim.getAttribute('NORMAL');
  const a = new Float32Array(p.getCount() * 2), v = [0, 0, 0], m = [0, 1, 0];
  for (let i = 0; i < p.getCount(); i++) {
    p.getElement(i, v);
    if (n) n.getElement(i, m);
    const [x, y, z] = m.map(Math.abs);
    const uv = x > y && x > z ? [v[2], v[1]] : y > z ? [v[0], v[2]] : [v[0], v[1]];
    a[i * 2] = uv[0] * esc;
    a[i * 2 + 1] = uv[1] * esc;
  }
  prim.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(a).setBuffer(doc.getRoot().listBuffers()[0]));
}

for (const M of MODELS) {
  const doc = await io.read(join(SRC, M.src));
  const root = doc.getRoot();
  root.listExtensionsUsed().forEach((e) => /draco/i.test(e.extensionName) && e.dispose());
  for (const n of root.listNodes()) if (n.getName() === '_root' && n.getMesh()) n.setMesh(null); // caixa envoltant de la NASA
  if (M.map) {
    const mats = new Map();
    for (const mesh of root.listMeshes()) {
      const grups = new Map();
      for (const p of mesh.listPrimitives()) {
        const nom = M.map(p.getMaterial().getName());
        if (!mats.has(nom)) mats.set(nom, doc.createMaterial(nom));
        p.setMaterial(mats.get(nom));
        for (const s of p.listSemantics()) if (s !== 'POSITION' && s !== 'NORMAL') p.setAttribute(s, null);
        (grups.get(nom) || grups.set(nom, []).get(nom)).push(p);
      }
      for (const ps of grups.values()) {
        if (ps.length < 2) continue;
        const j = joinPrimitives(ps);
        ps.forEach((p) => { mesh.removePrimitive(p); });
        mesh.addPrimitive(j);
      }
    }
  }
  const f = [dedup({ propertyTypes: ['Accessor', 'Mesh', 'Texture'] }), weld()]; // (dedup de materials ajuntaria noms diferents)
  if (M.ratio < 1) f.push(simplify({ simplifier: MeshoptSimplifier, ratio: M.ratio, error: M.err, lockBorder: false }));
  await doc.transform(...f);
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) boxUV(doc, p);
  if (M.notex) root.listTextures().forEach((t) => M.notex && t.setName(t.getName()));
  await doc.transform(
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [M.tex, M.tex], quality: 82 }),
    prune({ keepAttributes: true }),
    reorder({ encoder: MeshoptEncoder }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }),
    unpartition(),
  );
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(OUT + M.out, doc);
  let tris = 0;
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) tris += p.getIndices().getCount() / 3;
  console.log(M.out.padEnd(14), `${(statSync(OUT + M.out).size / 1024).toFixed(0)} KB`.padStart(8), `${tris | 0} triangles`, root.listMaterials().map((m) => m.getName()).join(' '));
}

// ── Relleu de la manta tèrmica: plecs de làmina arrugada (facetes de Voronoi a tres escales) ──
{
  const N = 512;
  const h = new Float32Array(N * N);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const [k, amp] of [[7, 1], [15, 0.42], [34, 0.16]]) {
    const c = Array.from({ length: k * k }, () => [rnd(), rnd(), (rnd() - 0.5) * 2, (rnd() - 0.5) * 2, rnd()]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x / N) * k, v = (y / N) * k, iu = Math.floor(u), iv = Math.floor(v);
      let best = 9, val = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const q = c[((iv + j + k) % k) * k + ((iu + i + k) % k)];
        const dx = iu + i + q[0] - u, dy = iv + j + q[1] - v, d = dx * dx + dy * dy;
        if (d < best) { best = d; val = dx * q[2] + dy * q[3] + q[4] * 0.35; }
      }
      h[y * N + x] += (val * amp) / k;
    }
  }
  const buf = Buffer.alloc(N * N * 3);
  const H = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = Math.max(-1.6, Math.min(1.6, (H(x + 1, y) - H(x - 1, y)) * N * 0.5));
    const dy = Math.max(-1.6, Math.min(1.6, (H(x, y + 1) - H(x, y - 1)) * N * 0.5));
    const l = 1 / Math.hypot(dx, dy, 1);
    buf.set([(-dx * l * 0.5 + 0.5) * 255, (dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255], (y * N + x) * 3);
  }
  await sharp(buf, { raw: { width: N, height: N, channels: 3 } }).blur(0.6).webp({ quality: 88 }).toFile(OUT + 'foil-n.webp');
  console.log('foil-n.webp', (statSync(OUT + 'foil-n.webp').size / 1024).toFixed(0), 'KB');
}
