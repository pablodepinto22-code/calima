// Los 37 coches: que estén enteros, y que los rivales sepan usar los atajos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearCarrera } from '../js/carrera.js';
import { iguales, PRECIOS } from '../js/economia.js';
import { COCHES } from '../js/fisica.js';
import { SERIE } from '../js/garaje.js';
import { cambiarTrafico, TANDAS, TRAFICO } from '../js/paseo.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

const NUEVOS = Object.keys(COCHES).slice(17);
test('hay 37 coches, cada uno con su malla, y los nuevos miden lo que dice su ficha', () => {
  assert.equal(Object.keys(COCHES).length, 37); for (const [id, m] of Object.entries(COCHES)) {
    const b = readFileSync(new URL(`../recursos/coches/${id}.bin`, import.meta.url)), I = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); assert.equal(m.id, id); assert.ok(SERIE[id] && PRECIOS[id], id); if (!NUEVOS.includes(id)) continue; assert.ok(Math.abs(I.largo - m.largo) < .12, `${id}: largo ${I.largo} y ${m.largo}`); assert.ok(Math.abs(I.medio - m.semi) < .09, `${id}: medio ${I.medio} y ${m.semi}`); assert.ok(Math.abs(I.ejes[0] - I.ejes[1] - m.batalla) < .06, `${id}: batalla`);
  }
  assert.equal(new Set(Object.values(COCHES).map(m => m.nombre)).size, 37); assert.equal(new Set(Object.values(COCHES).map(m => m.tipo)).size > 30, true);
});
test('en la calle circulan cinco modelos, y cada tanda trae otros', () => { for (const T of TANDAS) { assert.equal(new Set(T).size, 5); for (const id of T) assert.ok(COCHES[id], id); } cambiarTrafico(6); assert.deepEqual(TRAFICO, TANDAS[2]); cambiarTrafico(0); assert.deepEqual(TRAFICO, TANDAS[0]); });
test('a un rival le sale a cuenta ir por los atajos, y no se estrella al salir de una rampa', () => {
  for (const id of ['muelle', 'rascacielos']) { const t = crearTrazado(id), linea = crearTrazada(t), T = {}; for (const siempre of [true, false]) {
    const e = crearCarrera(t, { linea, vueltas: 1, modelo: 'cardon', mejoras: iguales(3), elenco: [{ nombre: 'x', coche: 'cardon', destreza: 1.1, arrojo: .8, mejoras: iguales(3), calma: 0 }] }), o = e.coches.find(c => !c.esJugador); e.pilotos[e.coches.indexOf(o)].siempre = siempre; let q = 0, peor = 0; while (!o.tiempoFin && q++ < 6000) { e.jugador.fuera = 1; e.avanzar(1 / 30, {}); for (const s of e.sucesos.splice(0)) if (s.tipo === 'muro' && s.coche === o) peor = Math.max(peor, s.fuerza); } T[siempre] = o.tiempoFin; assert.ok(o.tiempoFin && peor < 12, `${id}: golpe de ${peor.toFixed(0)} m/s`); }
    assert.ok(T.true < T.false + .5, `${id}: con atajo ${T.true.toFixed(1)}, sin él ${T.false.toFixed(1)}`); }
});
