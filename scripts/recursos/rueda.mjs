// Saca el neumático, el disco y la pinza de un prototipo libre sin marca (véase CREDITOS.md). Carrocerías y llantas son propias.
//   node rueda.mjs <CarConcept.glb> <carpeta_salida>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { empaquetar, reducir } from './empaquetar.mjs';

const [, , ENT, SAL] = process.argv, RADIO = .38;
const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(ENT), R = {};
const clase = m => /^Brake$/.test(m) ? 'pinza' : /Disc/.test(m) ? 'disco' : /Tire/.test(m) ? 'goma' : null;
for (const nodo of doc.getRoot().listNodes()) {
  const malla = nodo.getMesh(); if (!malla) continue;
  let rueda = null; for (let q = nodo; q; q = q.getParentNode()) if (q.getName() === 'WheelRearL') rueda = q; if (!rueda) continue; // la delantera viene girada
  const m = nodo.getWorldMatrix(), c = rueda.getWorldTranslation(), v = [0, 0, 0], n = [0, 0, 0];
  for (const prim of malla.listPrimitives()) {
    const k = clase(prim.getMaterial()?.getName() || ''); if (!k) continue;
    const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), I = prim.getIndices(), d = R[k] ||= { p: [], n: [], o: [], i: [] }, base = d.p.length / 3;
    for (let i = 0; i < P.getCount(); i++) {
      P.getElement(i, v); N.getElement(i, n); const g = [0, 1, 2].map(q => m[q] * n[0] + m[4 + q] * n[1] + m[8 + q] * n[2]), l = Math.hypot(...g) || 1;
      for (let q = 0; q < 3; q++) { d.p.push(m[q] * v[0] + m[4 + q] * v[1] + m[8 + q] * v[2] + m[12 + q] - c[q]); d.n.push(g[q] / l); } d.o.push(1);
    }
    for (let i = 0; i < I.getCount(); i++) d.i.push(I.getScalar(i) + base);
  }
}
const partes = {};
for (const [nivel, D] of [[0, { pinza: 320, disco: 240, goma: 504 }], [1, { disco: 60, goma: 260 }]]) for (const [k, n] of Object.entries(D)) partes[k + nivel] = reducir({ p: Float32Array.from(R[k].p), n: Float32Array.from(R[k].n), o: R[k].o, i: Uint32Array.from(R[k].i) }, n, nivel ? .06 : .02);
empaquetar(SAL, 'rueda', { radio: RADIO }, partes);
