import test from 'node:test';
import assert from 'node:assert/strict';
import { NOVEDADES, sinVer } from '../js/novedades.js';
import { VERSION } from '../js/version.js';

// La regla pedida: cada parche cuenta sus cambios la primera vez que se abre
test('la versión del juego tiene sus novedades, las primeras de la lista', () => {
  assert.equal(NOVEDADES[0].version, VERSION);
  for (const N of NOVEDADES) { assert.ok(N.cambios.length && N.cambios.length <= 5, N.version); for (const [n, t] of N.cambios) assert.ok(n.length <= 28 && t.length <= 110, `${n}: ${t.length}`); }
});
test('se cuentan solo las que no se han visto', () => {
  assert.deepEqual(sinVer(VERSION), []); assert.deepEqual(sinVer('0.73').map(N => N.version), ['0.77', '0.76', '0.75'], 'un parche que empieza de cero no cuenta los de antes'); assert.deepEqual(sinVer('').map(N => N.version), ['0.77', '0.76', '0.75']);
});
