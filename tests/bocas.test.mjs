// Bocas de los túneles: la tierra se apoya detrás del muro, tapa la bóveda y no invade la calzada
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearTrazado, ZONAS } from '../js/trazado.js';
import { altoMuro, altoTierra, crearRelieve, frontal, MURO } from '../js/terreno.js';
import { punto } from '../js/carretera.js';

test('la tierra de detrás queda siempre por debajo del muro y por encima de la bóveda', () => {
  for (const ancho of [12, 14, 16, 18]) for (let d = -MURO; d <= MURO; d += .5) {
    assert.ok(altoTierra(ancho, d) < altoMuro(ancho, d) - .25, `${ancho} ${d}`);
    if (Math.abs(d) < ancho / 2 + 1) assert.ok(altoTierra(ancho, d) > 7.7, `${ancho} ${d}`); // el arco mide 7,7 m
    if (Math.abs(d) <= frontal(ancho)) assert.ok(altoMuro(ancho, d) > 10.5);
  }
});
test('en cada circuito con túnel el monte sube hacia la boca sin tapar la calzada', () => {
  for (const id of ['isla', 'lava', 'noche']) {
    const t = crearTrazado(id), R = crearRelieve(t, ZONAS); assert.equal(R.bocas.length, 2, id); assert.deepEqual(R.bocas.map(b => b.dir).sort(), [-1, 1]);
    for (const { i, dir, campo } of R.bocas) {
      for (const m of [4, 8, 14]) for (const d of [-26, -12, 0, 12, 26]) { // por dentro: tapa la bóveda y sube desde el muro poco a poco
        const j = i - dir * Math.round(m / t.paso), p = punto(t, j, d), h = R.altura(p[0], p[2]) - t.y[((j % t.n) + t.n) % t.n]; assert.ok(h > (Math.abs(d) < 10 ? 7.8 : 5), `${id} ${i} dentro ${m} ${d}: ${h}`); assert.ok(h < altoMuro(t.ancho[i % t.n], d) + m * 1.1, `${id} ${i} dentro ${m} ${d}: ${h}`);
      }
      for (const m of [4, 12, 24, 40]) for (const s of [-1, 1]) { // por fuera: el borde de la calzada, limpio, y la ladera crece hacia la boca
        const j = ((i + dir * Math.round(m / t.paso)) % t.n + t.n) % t.n, w = t.ancho[j] / 2, p = punto(t, j, s * (w + .8)); assert.ok(Math.abs(R.altura(p[0], p[2]) - p[1]) < .6, `${id} ${i} fuera ${m}`);
        if (campo && m === 4) { const q = punto(t, j, s * (w + 24)); assert.ok(R.altura(q[0], q[2]) - t.y[j] > 4, `${id} ${i} ladera ${R.altura(q[0], q[2]) - t.y[j]}`); }
      }
    }
  }
});
