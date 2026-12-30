// Los coches van comprimidos: se abren igual con los dos descompresores y conservan sus medidas
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { COCHES } from '../js/fisica.js';
import { cargarCoche, pieza } from '../js/recursos.js';
import { MeshoptDecoder as W } from '../js/meshopt_decoder.js';
import { MeshoptDecoder as J } from '../js/meshopt_decoder_reference.js';

const raiz = new URL('../recursos/', import.meta.url), leer = async r => new Response(await readFile(new URL(r, raiz)));
globalThis.calimaRecurso = leer;

test('las piezas de cada coche se abren enteras y con sus medidas', async () => {
  for (const id of Object.keys(COCHES)) {
    const B = await cargarCoche(id), I = B.info, lim = [Infinity, -Infinity]; assert.equal(I.id, id);
    for (const [k, d] of Object.entries(I.partes)) {
      const q = pieza(B, d, 4); assert.equal(q.p.length, d.nv * 3, k); assert.equal(q.i.length, d.ni, k); assert.ok(q.p.every(Number.isFinite), k);
      let tope = 0; for (const v of q.i) tope = Math.max(tope, v); assert.ok(tope < d.nv, `${id} ${k}: índice fuera`);
      for (let i = 0; i < d.nv; i += 7) { const h = Math.hypot(q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]); assert.ok(h > .4 && h < 1.01, `${id} ${k}: normal ${h}`); } // el modelo trae alguna corta
      if (/^(pintura|carbono|negro|ala)0$/.test(k)) for (let i = 2; i < q.p.length; i += 3) { lim[0] = Math.min(lim[0], q.p[i]); lim[1] = Math.max(lim[1], q.p[i]); }
    }
    assert.ok(Math.abs(lim[0] - I.zMin) < .03 && Math.abs(lim[1] - I.zMax) < .03, `${id}: ${lim} frente a ${I.zMin}, ${I.zMax}`);
  }
});
test('los modelos de la cámara de juego conservan toda la zaga con menos triángulos', async () => {
  for (const id of Object.keys(COCHES)) {
    const B = await cargarCoche(id), P = B.info.partes, suma = l => Object.entries(P).reduce((s, [k, d]) => s + (k.endsWith(l) ? d.ni / 3 : 0), 0), caja = k => { const q = pieza(B, P[k], 4), c = [0, 0, 9]; for (let i = 0; i < q.p.length; i += 3) { c[0] = Math.max(c[0], Math.abs(q.p[i])); c[1] = Math.max(c[1], q.p[i + 1]); c[2] = Math.min(c[2], q.p[i + 2]); } return c; };
    assert.ok(suma('3') < suma('1') * 1.1 && suma('4') < suma('1') * .7, `${id}: ${suma('1')}, ${suma('3')}, ${suma('4')}`);
    for (const [l, tope] of [['3', .012], ['4', .03]]) for (const k of ['pintura', 'negro', 'piloto', 'cromo']) { assert.ok(P[k + l]?.ni, `${id}: falta ${k + l}`); if (k === 'pintura') caja(k + '0').forEach((v, i) => assert.ok(Math.abs(v - caja(k + l)[i]) < tope, `${id} ${k + l}: lado ${i}`)); }
  }
});
test('el descompresor de JavaScript puro da lo mismo que el de WebAssembly', async () => {
  await W.ready; const { b, base, info } = await cargarCoche('guirre');
  for (const [k, d] of Object.entries(info.partes)) for (const [t, n, paso, f] of [[d.p, d.nv, 8, 'decodeVertexBuffer'], [d.n, d.nv, 8, 'decodeVertexBuffer'], [d.i, d.ni, 2, 'decodeIndexBuffer']]) {
    const [x, y] = [W, J].map(M => { const s = new Uint8Array(n * paso); M[f](s, n, paso, new Uint8Array(b, base + t[0], t[1])); return s; }); assert.deepEqual(x, y, k);
  }
});
