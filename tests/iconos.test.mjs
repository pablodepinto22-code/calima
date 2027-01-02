import test from 'node:test';
import assert from 'node:assert/strict';
import { ICONOS, svg } from '../js/iconos.js';
import { TIENDAS } from '../js/lugares.js';
import { BANDAS, ZONAS_MAPA } from '../js/conquista.js';
import { CAMPEONATO } from '../js/liga.js';

test('cada tienda, cada prueba y cada banda llevan un icono propio, y no hay dos iguales', () => {
  for (const id of Object.keys(TIENDAS)) assert.ok(ICONOS.tienda[id.replace(/\d$/, '')], `tienda ${id}`); for (const b of Object.keys(BANDAS)) assert.ok(ICONOS.banda[b], `banda ${b}`);
  for (const q of [...Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas), ...CAMPEONATO]) assert.ok(ICONOS.prueba[q.modo], `prueba ${q.modo}`); for (const k of ['cara', 'duelo', 'defensa', 'final']) assert.ok(ICONOS.prueba[k], k);
  const ids = Object.values(ICONOS).flatMap(Object.keys), L = ids.map(svg); assert.equal(new Set(ids).size, ids.length, 'ids repetidos'); assert.equal(new Set(L).size, L.length, 'dibujos repetidos'); assert.ok(L.every(x => /<path d="M/i.test(x) && !/undefined|NaN/.test(x)));
});
