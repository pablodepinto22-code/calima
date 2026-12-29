// Rivales que crecen contigo, suelo sin huecos, cámara en las cuestas y ayuda de la pausa
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { avance, nueva, prueba, zonasDe, ZONAS_MAPA } from '../js/conquista.js';
import { crearCarrera, igualar } from '../js/carrera.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { iguales } from '../js/economia.js';
import { afilado } from '../js/posproceso.js';
import { comoSeJuega } from '../js/ayuda-juego.js';
import { crearCamara } from '../js/camara.js';
import { fichaDe, NUEVA } from '../js/aspecto.js';
import { hacerGente, leerGente, tejerGente } from '../js/gente.js';

const con = n => { const e = nueva(5); e.mias = Object.keys(ZONAS_MAPA).slice(0, n); return e; };
test('el avance empieza en cero, no baja nunca y acaba en uno', () => {
  const L = Array.from({ length: 19 }, (_, n) => avance(con(n))); assert.equal(L[0], 0); assert.equal(L[1], 0); assert.equal(L[18], 1); for (let i = 1; i < L.length; i++) assert.ok(L[i] >= L[i - 1]); assert.ok(L[3] > 0);
});
test('la misma prueba es más dura con más isla ganada, y perder no la ablanda', () => {
  const id = ZONAS_MAPA[zonasDe('brezo')[0]].pruebas[0].id, a = prueba(con(1), id), b = prueba(con(14), id); assert.ok(b.avance > a.avance && b.holgura < a.holgura);
  for (const r of [-1, -3, -9]) { const e = con(14); e.racha = r; assert.deepEqual(prueba(e, id), b); }
});
test('un rival nunca empeora al igualarse contigo, y al final su coche pasa al tuyo', () => {
  const suyo = { potencia: 1, punta: 60, agarre: 15, traccion: 1, frenada: 1 }, tuyo = { potencia: 2, punta: 80, agarre: 18, traccion: 1.2, frenada: 1.1 };
  assert.equal(igualar(suyo, tuyo, 0), suyo); let antes = suyo; for (const a of [.2, .5, .8, 1]) { const m = igualar(suyo, tuyo, a); for (const k in suyo) assert.ok(m[k] >= antes[k]); antes = m; } for (const k in tuyo) assert.ok(antes[k] > tuyo[k]);
  const mejor = igualar(tuyo, suyo, .5); for (const k in tuyo) assert.equal(mejor[k], tuyo[k]);
});
test('mejorar tu coche no deja atrás a los rivales con la isla casi ganada', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t), punta = avance => crearCarrera(t, { modo: 'circuito', linea, modelo: 'mencey', mejoras: iguales(3), elenco: [{ nombre: 'R', coche: 'cernicalo', destreza: 1 }], avance }).coches.find(c => !c.esJugador).modelo; assert.ok(punta(1).potencia > punta(0).potencia && punta(1).agarre > punta(0).agarre);
});
test('cuesta arriba la cámara sube y no se hunde detrás del coche', () => {
  const mide = pend => { const cam = { aspect: 2, position: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }, lookAt() {}, updateProjectionMatrix() {}, rotateX() {}, rotateY() {}, rotateZ() {}, rotation: { z: 0 }, up: { set() {} } }, C = crearCamara(cam), v = 50, c = { vel: v, vx: 0, vz: v, aLong: 0, aLat: 0, rumbo: 0 }, p = { x: 0, y: 0, z: 0, rumbo: 0, pend }; C.saltar(c); for (let i = 0; i < 240; i++) { p.z += v / 60; p.y += v / 60 * pend; C.seguir(p, c, null, 1 / 60); } return cam.position.y - cam.position.z * pend; /* sobre la carretera que tiene debajo */ };
  const llano = mide(0), sube = mide(.15); assert.ok(sube > llano + .3, `${llano} ${sube}`);
});
test('a cualquier resolución, cada punto de la pantalla tiene algún vecino que cuenta', () => {
  for (let r = 1; r <= 5; r += .05) assert.ok(1 - .5 * afilado(r) * .25 > .1, r); // .5: lo más lejos, al cuadrado, que queda el vecino más próximo
});
test('la ayuda de la pausa explica lo básico, con el dedo y con teclas', () => {
  for (const dedo of [true, false]) { const L = comoSeJuega(dedo); assert.ok(L.length >= 12); assert.equal(new Set(L.map(o => o.id)).size, L.length); for (const o of L) assert.ok(o.nombre && o.nota.length > 10 && o.nota.length < 190, o.id + ' ' + o.nota.length); for (const id of ['gas', 'giro', 'freno', 'turbo']) assert.ok(L.some(o => o.id === id)); }
  assert.notEqual(comoSeJuega(true)[0].nota, comoSeJuega(false)[0].nota);
});
test('tejer a alguien a ratos da la misma malla que de una vez', async () => {
  await leerGente(fs.readFileSync(new URL('../recursos/gente/gente.bin', import.meta.url)));
  const G = fichaDe(NUEVA), de = hacerGente(G), g = tejerGente(G); let n = 0, q; do { q = g.next(); n++; } while (!q.done); assert.ok(n > 60, 'ratos ' + n); assert.deepEqual(q.value.g.attributes.position.array, de.g.attributes.position.array); assert.deepEqual(q.value.g.attributes.normal.array, de.g.attributes.normal.array);
});
