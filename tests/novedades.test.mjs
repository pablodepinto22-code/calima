import test from 'node:test';
import assert from 'node:assert/strict';
import { NOVEDADES, perdidas, sinVer } from '../js/novedades.js';
import { VERSION } from '../js/version.js';
import { nueva, revisar } from '../js/conquista.js';

// La regla pedida: cada parche cuenta sus cambios la primera vez que se abre
test('la versión del juego tiene sus novedades, las primeras de la lista', () => {
  assert.equal(NOVEDADES[0].version, VERSION);
  for (const N of NOVEDADES) { assert.ok(N.cambios.length && N.cambios.length <= 5, N.version); for (const [n, t] of N.cambios) assert.ok(n.length <= 28 && t.length <= 110, `${n}: ${t.length}`); }
});
test('se cuentan solo las que no se han visto', () => {
  assert.deepEqual(sinVer(VERSION), []); assert.deepEqual(sinVer('0.73').map(N => N.version), ['0.74']); assert.deepEqual(sinVer('').map(N => N.version), ['0.74', '0.73']);
});
test('una partida de antes ve las misiones que se le dieron por hechas, y una nueva ninguna', () => {
  const h = { vistas: [], tutoriales: [] }, vieja = revisar({ ...nueva(5), camino: { n: 12 } }), P = perdidas(vieja, h);
  assert.ok(P.length > 0 && P.every(q => vieja.camino.hechos.includes(q.id)), `${P.length}`);
  assert.equal(perdidas(vieja, { vistas: P.map(q => q.id), tutoriales: [] }).length, 0); assert.equal(perdidas(nueva(5), h).length, 0);
});
