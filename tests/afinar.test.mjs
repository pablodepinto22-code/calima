// Carreras justas: mismo coche, mismos metros; suelo sin huecos, cámara en las cuestas y ayuda de la pausa
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { avance, nueva, prueba, tablaRanking, zonasDe, ZONAS_MAPA } from '../js/conquista.js';
import { crearCarrera } from '../js/carrera.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { iguales, mejorar } from '../js/economia.js';
import { avanzarCoche, COCHES, crearCoche } from '../js/fisica.js';
import { afilado } from '../js/posproceso.js';
import { comoSeJuega } from '../js/ayuda-juego.js';
import { crearCamara } from '../js/camara.js';
import { fichaDe, NUEVA } from '../js/aspecto.js';
import { hacerGente, leerGente, tejerGente } from '../js/gente.js';

/** Alguien en un puesto del Ranking */
const con = p => { const e = nueva(5), T = tablaRanking(e).filter(f => !f.esJugador); e.liga.puntos.tu = [p > 199 ? 0 : T[p - 1].puntos + 1]; e.liga.v++; return e; };
test('el avance empieza en cero, no baja nunca y acaba en uno', () => {
  const L = [200, 160, 120, 80, 40, 20, 10, 5, 1].map(p => avance(con(p))); assert.equal(L[0], 0); assert.equal(L.at(-1), 1); for (let i = 1; i < L.length; i++) assert.ok(L[i] >= L[i - 1]); assert.ok(L[3] > 0);
});
test('la misma carrera es más dura cuanto más arriba se está, y perder no la ablanda', () => {
  const id = ZONAS_MAPA[zonasDe('brezo')[0]].pruebas[0].id, a = prueba(con(190), id), b = prueba(con(20), id); assert.ok(b.avance > a.avance && b.rivales > a.rivales && b.elenco[0].destreza > a.elenco[0].destreza);
  for (const r of [-1, -3, -9]) { const e = con(20); e.racha = r; assert.deepEqual(prueba(e, id), b); }
});
const ISLA = crearTrazado(), LLANO = { ...ISLA, ancho: new Float64Array(ISLA.n).fill(600) }, QUIEN = [['cernicalo', 0], ['pardela', 2], ['malpais', 5], ['garoe', 3], ['timanfaya', 5]];
test('en recta, un rival y tú con el mismo coche hacéis los mismos metros: nadie corre más por ser quien es', () => {
  for (const [id, n] of QUIEN) {
    const t = crearTrazado('flores'), mide = m => { const c = crearCoche(id, LLANO, 40, 0), v = []; c.modelo = m; for (let i = 0; i < 540; i++) { avanzarCoche(c, { gas: 1, freno: 0, giro: 0, nitro: i > 200 }, 1 / 60, LLANO); if (i % 60 === 59) v.push(+c.vel.toFixed(6), +c.nitro.toFixed(6)); } return v; };
    const e = crearCarrera(t, { linea: crearTrazada(t), modo: 'duelo', modelo: id, mejoras: iguales(n), avance: 1, elenco: [{ nombre: 'R', coche: id, mejoras: iguales(n), destreza: 1.15, arrojo: 1, firma: 'polvo' }] });
    const r = e.coches.find(c => !c.esJugador); const a = mide(r.modelo), b = mide(e.jugador.modelo); assert.deepEqual(a, b, id); assert.ok(a[a.length - 2] > 35, `${id}: ${a}`);
  }
});
test('lo que anda un rival es lo que pone en la ficha de su coche, ni más ni menos, y no cambia en toda la carrera', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t);
  for (const destreza of [.86, 1, 1.15]) for (const [id, n] of QUIEN) for (const avance of [0, 1]) {
    const e = crearCarrera(t, { linea, modo: 'duelo', modelo: 'mencey', mejoras: iguales(3), avance, elenco: [{ nombre: 'R', coche: id, mejoras: iguales(n), destreza }] }), r = e.coches.find(c => !c.esJugador), papel = mejorar(COCHES[id], iguales(n)), antes = JSON.stringify(r.modelo);
    for (const k of ['potencia', 'punta', 'frenada', 'traccion', 'masa', 'giro', 'gasto']) assert.equal(r.modelo[k], papel[k], `${id} ${k}`);
    assert.ok(r.modelo.agarre <= papel.agarre * papel.giro * 1.2, 'gira con el margen que tienes tú');
    if (avance && destreza === 1.15 && n === 5) { while (e.estado === 'cuenta') e.avanzar(1 / 30, {}); for (const salto of [600, -900]) { e.jugador.recorrido += salto; for (let T = 0; T < 4; T += 1 / 30) e.avanzar(1 / 30, { gas: 1 }); assert.equal(JSON.stringify(r.modelo), antes); } }
  }
});
test('con el mismo coche, el que mejor conduce da antes la vuelta', () => {
  for (const id of ['flores', 'cumbre']) { const t = crearTrazado(id), linea = crearTrazada(t), T = [.86, .95, 1.05, 1.14].map(destreza => { const e = crearCarrera(t, { linea, modo: 'crono', vueltas: 1, modelo: 'cernicalo', elenco: [{ nombre: 'R', coche: 'perenquen', mejoras: iguales(2), destreza, arrojo: .2 }] }), r = e.coches.find(c => !c.esJugador); while (e.estado === 'cuenta') e.avanzar(1 / 30, { freno: 1 }); for (let q = 0; q < 300 && !r.tiempoFin; q += 1 / 30) { e.avanzar(1 / 30, { freno: 1 }); e.sucesos.length = 0; } return r.tiempoFin; }); for (let i = 1; i < 4; i++) assert.ok(T[i] < T[i - 1] - .3, `${id}: ${T.map(v => v.toFixed(1))}`); assert.ok(T[0] - T[3] > 3, 'se nota la mano'); }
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
