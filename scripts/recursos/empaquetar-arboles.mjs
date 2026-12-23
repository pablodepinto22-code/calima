// Reúne las especies de cada paisaje en un atlas de láminas, otro de ramas y un binario con las mallas.
//   node empaquetar-arboles.mjs <carpeta_intermedia> <recursos/plantas>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
const [, , ENT, SAL] = process.argv, W = 2048, NH = 408, C = 512;
// [especie, fila del atlas de ramas, columna de desvío, corteza 0 pino, 1 roble]
const PAISAJES = {
  pinar: [['pinoA', 0, 0, 0], ['pinoB', 0, 0, 0], ['encina', 1, 0, 1], ['laurel', 2, 0, 1], ['lentisco', 3, 0, 1]],
  niebla: [['abetoA', 0, 0, 0], ['abetoB', 0, 0, 0], ['laurel', 1, 0, 1], ['sabina', 2, 0, 1], ['zarza', 3, 0, 1]],
  malpais: [['drago', 0, 0, 1], ['dragoAlto', 0, 1, 1], ['sabina', 1, 0, 1], ['zarza', 2, 0, 1], ['tabaiba', 3, 0, 1]],
};
for (const [pais, L] of Object.entries(PAISAJES)) {
  const imp = Buffer.alloc(W * NH * 5 * 4), ram = Buffer.alloc(W * C * 4 * 4), info = { arboles: [] }, trozos = []; let pos = 0; const mete = b => { const k = pos; trozos.push(b); pos += b.length; while (pos % 4) { trozos.push(Buffer.alloc(1)); pos++; } return k; };
  for (const [f, [id, fila, col, corteza]] of L.entries()) {
    readFileSync(join(ENT, id + '_imp.raw')).copy(imp, W * NH * 4 * f); const r = readFileSync(join(ENT, id + '_ram.raw')), a = JSON.parse(readFileSync(join(ENT, id + '.json'))), nc = a.entero ? (id === 'drago' ? 1 : 3) : 4;
    if (!L.slice(0, f).some(q => q[1] === fila && q[2] === col)) for (let y = 0; y < C; y++) r.copy(ram, ((fila * C + y) * W + col * C) * 4, y * W * 4, (y * W + nc * C) * 4);
    const q = { id, alto: a.alto, medio: a.medio, corteza, entero: a.entero };
    for (const k of ['tronco', 'copa']) {
      const { p, n, o, uv, i } = a[k], nv = p.length / 3, P = new Int16Array(nv * 4), N = new Int8Array(nv * 4), U = new Float32Array(nv * 2), O = new Uint8Array(nv); if (nv > 65535) throw new Error('demasiados vértices');
      for (let v = 0; v < nv; v++) { for (let c = 0; c < 3; c++) { P[v * 4 + c] = Math.round(p[v * 3 + c] / 24 * 32767); N[v * 4 + c] = Math.round(Math.max(-1, Math.min(1, n[v * 3 + c])) * 127); } O[v] = Math.round(Math.min(1, o[v]) * 255); U[v * 2] = k === 'copa' ? uv[v * 2] + col / 4 : uv[v * 2]; U[v * 2 + 1] = k === 'copa' ? 1 - (fila + uv[v * 2 + 1]) / 4 : uv[v * 2 + 1]; }
      q[k] = { nv, ni: i.length, p: mete(Buffer.from(P.buffer)), n: mete(Buffer.from(N.buffer)), uv: mete(Buffer.from(U.buffer)), o: mete(Buffer.from(O.buffer)), i: mete(Buffer.from(Uint16Array.from(i).buffer)) };
    }
    info.arboles.push(q);
  }
  let j = Buffer.from(JSON.stringify(info)); while ((j.length + 4) % 4) j = Buffer.concat([j, Buffer.from(' ')]); const c = Buffer.alloc(4); c.writeUInt32LE(j.length); const b = Buffer.concat([c, j, ...trozos]); writeFileSync(join(SAL, pais + '.bin'), b);
  const op = { alphaQuality: 88, exact: true, effort: 5 }, a = await sharp(imp, { raw: { width: W, height: NH * 5, channels: 4 } }).webp({ quality: 84, ...op }).toFile(join(SAL, pais + '_laminas.webp')), h = await sharp(ram, { raw: { width: W, height: C * 4, channels: 4 } }).webp({ quality: 80, ...op }).toFile(join(SAL, pais + '_ramas.webp'));
  console.log(pais, 'mallas', b.length >> 10, 'KB, láminas', a.size >> 10, 'KB, ramas', h.size >> 10, 'KB');
}
