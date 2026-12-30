// Reducción de mallas y formato .bin de los coches, común a rueda.mjs y propios.mjs.
import { writeFileSync } from 'node:fs';
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';
await Promise.all([E.ready, S.ready]);
export function reducir(d, objetivo, error) {
  const nv = d.p.length / 3; if (d.i.length / 3 <= objetivo) return compactar(d, d.i);
  const [idx] = S.simplifyWithAttributes(d.i, d.p, 3, d.n, 3, [.35, .35, .35], null, Math.floor(objetivo) * 3, error, ['Prune']);
  void nv; return compactar(d, idx);
}
/** Como `reducir`, pero solo por error y mirando también la sombra propia, que si no se estira de una pieza a otra */
export function afinar(d, error) {
  const n = d.o.length, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let q = 0; q < 3; q++) A[i * 4 + q] = d.n[i * 3 + q]; A[i * 4 + 3] = d.o[i]; }
  return compactar(d, S.simplifyWithAttributes(Uint32Array.from(d.i), Float32Array.from(d.p), 3, A, 4, [.35, .35, .35, .10], null, 12, error, ['Prune'])[0]);
}
export function compactar(d, idx) { const m = new Map(), p = [], n = [], o = [], i = []; for (const k of idx) { let v = m.get(k); if (v === undefined) { v = m.size; m.set(k, v); p.push(d.p[k * 3], d.p[k * 3 + 1], d.p[k * 3 + 2]); n.push(d.n[k * 3], d.n[k * 3 + 1], d.n[k * 3 + 2]); o.push(d.o[k]); } i.push(v); } return { p, n, o, i }; }
export const sumar = (a, b) => { if (!b?.i.length) return a; const k = a.p.length / 3; return { p: [...a.p, ...b.p], n: [...a.n, ...b.n], o: [...a.o, ...b.o], i: [...a.i, ...b.i.map(v => v + k)] }; };

// Los coches van comprimidos con meshoptimizer, sin pérdida: posición con la oclusión en su cuarta cifra, normal e índices.
// Los triángulos se ordenan para la gráfica. La matrícula conserva su orden: sus coordenadas de textura dependen de él (coche-malla.js).
export function comprimir(nombre, P, N, O, idx) {
  let nv = O.length, I = Uint32Array.from(idx), orden = null; if (nombre !== 'placa0') { [orden, nv] = E.reorderMesh(I, true, false); }
  const p = new Int16Array(nv * 4), n = new Int16Array(nv * 4);
  for (let i = 0; i < O.length; i++) { const v = orden ? orden[i] : i; if (v === 0xffffffff) continue; for (let q = 0; q < 3; q++) { p[v * 4 + q] = P[i * 4 + q]; n[v * 4 + q] = N[i * 4 + q]; } p[v * 4 + 3] = O[i]; }
  const b = x => new Uint8Array(x.buffer), ver = x => Buffer.from(E.encodeVertexBuffer(b(x), nv, 8));
  return { nv, ni: I.length, p: ver(p), n: ver(n), i: Buffer.from(E.encodeIndexBuffer(b(Uint16Array.from(I)), I.length, 2)) };
}
export function empaquetar(SAL, archivo, info, partes, apretar = false) {
  const trozos = []; let pos = 0; info.partes = {};
  const mete = b => { const o = pos; trozos.push(b); pos += b.length; while (pos % 4) { trozos.push(Buffer.alloc(1)); pos++; } return o; };
  for (const [k, d] of Object.entries(partes)) {
    const nv = d.p.length / 3; if (!nv) continue; if (nv > 65535) throw new Error('demasiados vértices en ' + k);
    const P = new Int16Array(nv * 4), N = new Int16Array(nv * 4), O = new Uint8Array(nv);
    for (let i = 0; i < nv; i++) { for (let q = 0; q < 3; q++) { P[i * 4 + q] = Math.round(d.p[i * 3 + q] / 4 * 32767); N[i * 4 + q] = Math.round(Math.max(-1, Math.min(1, d.n[i * 3 + q])) * 32767); } O[i] = Math.round(Math.max(0, Math.min(1, d.o[i])) * 255); }
    if (apretar) { const c = comprimir(k, P, N, O, d.i), t = x => [mete(x), x.length]; info.partes[k] = { nv: c.nv, ni: c.ni, p: t(c.p), n: t(c.n), i: t(c.i) }; continue; }
    info.partes[k] = { nv, ni: d.i.length, p: mete(Buffer.from(P.buffer)), n: mete(Buffer.from(N.buffer)), o: mete(Buffer.from(O.buffer)), i: mete(Buffer.from(Uint16Array.from(d.i).buffer)) };
  }
  let j = Buffer.from(JSON.stringify(info)); while ((j.length + 4) % 4) j = Buffer.concat([j, Buffer.from(' ')]);
  const cab = Buffer.alloc(4); cab.writeUInt32LE(j.length); const b = Buffer.concat([cab, j, ...trozos]); writeFileSync(`${SAL}/${archivo}.bin`, b);
  console.log(archivo, Math.round(b.length / 1024) + ' KB', Object.entries(info.partes).map(([k, v]) => `${k}:${v.ni / 3}`).join(' '));
}
