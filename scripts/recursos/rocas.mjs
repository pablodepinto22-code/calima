// Peñascos escaneados (Poly Haven, CC0) reducidos a pocas caras. La textura la pone el suelo de cada circuito.
//   node rocas.mjs <carpeta_modelos> <recursos/plantas/rocas.bin>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MeshoptSimplifier as S } from 'meshoptimizer';
await S.ready;
const [, , MOD, SAL] = process.argv, L = [['boulder_01', 0], ['namaqualand_boulder_02', 0], ['namaqualand_boulder_04', 0], ['namaqualand_boulder_05', 0], ['rock_moss_set_01', 0], ['rock_moss_set_01', 3]];
const info = { rocas: [] }, trozos = []; let pos = 0; const mete = b => { const k = pos; trozos.push(b); pos += b.length; while (pos % 4) { trozos.push(Buffer.alloc(1)); pos++; } return k; };
for (const [id, nodo] of L) {
  const j = JSON.parse(readFileSync(join(MOD, id, 'm.gltf'))), B = readFileSync(join(MOD, id, j.buffers[0].uri)), q = j.meshes[j.nodes.filter(n => n.mesh !== undefined)[nodo].mesh].primitives[0];
  const ver = (k, T, c) => { const a = j.accessors[k], v = j.bufferViews[a.bufferView], o = B.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0); return new T(B.buffer.slice(o, o + a.count * c * T.BYTES_PER_ELEMENT)); };
  const p = ver(q.attributes.POSITION, Float32Array, 3), i0 = Uint32Array.from(ver(q.indices, j.accessors[q.indices].componentType === 5125 ? Uint32Array : Uint16Array, 1)), a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i++) { a[i % 3] = Math.min(a[i % 3], p[i]); b[i % 3] = Math.max(b[i % 3], p[i]); }
  const k = 2 / Math.max(b[0] - a[0], b[2] - a[2]), cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, ficha = {};
  // Las costuras de la textura parten los vértices: se sueldan por posición antes de reducir
  const m = new Map(), re = new Uint32Array(p.length / 3), v = []; for (let i = 0; i < re.length; i++) { const c = `${Math.round(p[i * 3] * 2e3)},${Math.round(p[i * 3 + 1] * 2e3)},${Math.round(p[i * 3 + 2] * 2e3)}`; if (!m.has(c)) { m.set(c, v.length / 3); v.push((p[i * 3] - cx) * k, (p[i * 3 + 1] - a[1]) * k, (p[i * 3 + 2] - cz) * k); } re[i] = m.get(c); }
  const V = new Float32Array(v), I = i0.map(x => re[x]);
  for (const [niv, n] of [['cerca', 420], ['lejos', 90]]) {
    const [ix] = S.simplify(I, V, 3, n * 3, .3, ['Prune']), N = new Float32Array(V.length), us = new Map(), P = [], NN = [], O = [];
    for (let t = 0; t < ix.length; t += 3) { const [x, y, z] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3], u = [0, 1, 2].map(c => V[y + c] - V[x + c]), w = [0, 1, 2].map(c => V[z + c] - V[x + c]), nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const e of [x, y, z]) for (let c = 0; c < 3; c++) N[e + c] += nn[c]; }
    const idx = [...ix].map(e => { if (!us.has(e)) { us.set(e, P.length / 4); const l = Math.hypot(N[e * 3], N[e * 3 + 1], N[e * 3 + 2]) || 1; P.push(...[0, 1, 2].map(c => Math.round(V[e * 3 + c] / 3 * 32767)), 0); NN.push(...[0, 1, 2].map(c => Math.round(N[e * 3 + c] / l * 127)), 0); O.push(Math.round(255 * Math.min(1, .45 + V[e * 3 + 1] * 1.1))); } return us.get(e); });
    ficha[niv] = { nv: O.length, ni: idx.length, p: mete(Buffer.from(Int16Array.from(P).buffer)), n: mete(Buffer.from(Int8Array.from(NN).buffer)), o: mete(Buffer.from(Uint8Array.from(O).buffer)), i: mete(Buffer.from(Uint16Array.from(idx).buffer)) };
  }
  info.rocas.push(ficha); console.log(id, ficha.cerca.ni / 3, ficha.lejos.ni / 3);
}
let j = Buffer.from(JSON.stringify(info)); while ((j.length + 4) % 4) j = Buffer.concat([j, Buffer.from(' ')]); const c = Buffer.alloc(4); c.writeUInt32LE(j.length); writeFileSync(SAL, Buffer.concat([c, j, ...trozos]));
