// Las viñas del malpaís: que estén en la lava, fuera de la carretera, sin pisarse entre ellas y sin árboles ni postes dentro.
import assert from 'node:assert/strict';
import test from 'node:test';
import { colada } from '../js/afueras.js';
import { crearCallejero } from '../js/callejero.js';

const P = crearCallejero(), H = P.campos.vinas.lista.flat();

test('hay viñas por todo el malpaís y ninguna pisa la carretera', () => {
  assert.ok(H.length > 1500 && H.length < 6000, `${H.length} hoyos`);
  for (const h of H) { assert.ok(P.afueras.borde(h.x, h.z) > 7, 'un hoyo en la cuneta'); assert.ok(colada(h.x, h.z) > .5, 'una viña fuera de la lava'); assert.equal(P.en(h.x, h.z), 4); }
});

test('los muretes no se tocan y dentro no crece otra cosa', () => {
  const C = new Map(), k = (x, z) => Math.floor(x / 8) + ',' + Math.floor(z / 8); for (const h of H) { const q = k(h.x, h.z); if (!C.has(q)) C.set(q, []); C.get(q).push(h); }
  const cerca = (x, z) => [-8, 0, 8].flatMap(a => [-8, 0, 8].flatMap(b => C.get(k(x + a, z + b)) || []));
  for (const h of H) for (const o of cerca(h.x, h.z)) if (o !== h) assert.ok(Math.hypot(o.x - h.x, o.z - h.z) > 4.3, 'dos muretes se pisan');
  for (const a of P.arboles) for (const o of cerca(a.x, a.z)) assert.ok(Math.hypot(o.x - a.x, o.z - a.z) > 2.2, 'un árbol dentro de un hoyo');
  for (const p of P.tendido.flat()) for (const o of cerca(p.x, p.z)) assert.ok(Math.hypot(o.x - p.x, o.z - p.z) > 2.2, 'un poste dentro de un hoyo');
});
