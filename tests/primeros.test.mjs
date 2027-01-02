import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { BANDAS, PRUEBAS } from '../js/conquista.js';
import { COMO, CONSEJOS, consejo, flecha, PRIMERA } from '../js/primeros.js';
import { GESTOS } from '../js/lugares.js';

test('hay consejos para cada tipo de prueba, y la flecha señala por dónde se va', async () => {
  for (const q of Object.values(PRUEBAS)) assert.ok(CONSEJOS[q.modo], q.modo);
  assert.equal(consejo('caza', 2), consejo('caza', 0));
  for (const k in COMO) assert.ok(GESTOS[k], k);
  assert.ok(BANDAS[PRIMERA]);
  const c = { x: 0, z: 0, rumbo: 0 };
  assert.ok(Math.abs(flecha([[0, 0], [0, 100]], c)) < .01);
  assert.ok(Math.abs(flecha([[0, 0], [-100, 0]], c) - Math.PI / 2) < .01, 'a la derecha, positivo');
  assert.ok(Math.abs(Math.abs(flecha([[0, 0], [0, -100]], c)) - Math.PI) < .01);
  assert.equal(flecha([], c), null);
  assert.match(await readFile(new URL('../index.html', import.meta.url), 'utf8'), /id="guia"/);
});

