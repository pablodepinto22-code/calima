// La libreta de Guaci y El primer barco: cuándo se apunta, cuándo se puede reconocer, y la carrera del ferri de principio a fin
import test from 'node:test';
import assert from 'node:assert/strict';
import { apuntarNota, indicacion, NOTAS } from '../js/libreta.js';
import { FORMATOS, muestraDe, parejas, revisarBarco, seCorre, sumar } from '../js/barco.js';
import { ESCENAS, GENTE, lineasDe, nuevaHistoria, pendientes, revisarHistoria, vista } from '../js/historia.js';
import { BANDAS, nueva, prueba, PRUEBAS, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { ESCALERA, PELDANOS } from '../js/escalera.js';
import { crearCarrera } from '../js/carrera.js';
import { crearPiloto, decidir } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { aspectoDe } from '../js/caras.js';
import { CONDUCE } from '../js/jefes.js';

const caer = (e, z) => { for (const Q of ESCALERA[z].suyos) e.hechas[Q.prueba] = 1; };
test('cada territorio tiene su nota, y la cuenta alguien de ese barrio', () => {
  assert.deepEqual(Object.keys(NOTAS).sort(), Object.keys(ZONAS_MAPA).sort());
  for (const [z, N] of Object.entries(NOTAS)) { assert.ok(PELDANOS[N.quien], N.quien); assert.equal(PELDANOS[N.quien].casa, z, `${N.quien} no vive en ${z}`); assert.ok(N.apunta.length <= 70, N.apunta); }
});
test('Guaci apunta con los tres de abajo vencidos, una sola vez, y la nota sobrevive a la temporada', () => {
  const e = nueva(), h = nuevaHistoria(); assert.equal(apuntarNota(h, e, 'flores'), false); caer(e, 'flores'); assert.equal(apuntarNota(h, e, 'flores'), true); assert.equal(apuntarNota(h, e, 'flores'), false);
  assert.deepEqual(revisarHistoria(JSON.parse(JSON.stringify(h)), nueva()).notas, ['flores']); assert.deepEqual(revisarHistoria({ v: 1, vistas: [], notas: ['flores', 'nada', 'flores'] }, e).notas, ['flores']);
});
test('con una nota se reconocen los dos encuentros con el jefe y con dos su prueba de Ciudad Circuito', () => {
  for (const b of Object.keys(BANDAS)) {
    const e = nueva(), h = nuevaHistoria(), [z1, z2] = zonasDe(b), C = prueba(e, 'cara:' + b), D = prueba(e, 'duelo:' + b), F = prueba(e, 'final.' + b);
    assert.equal(indicacion(h, C), null); h.notas.push(z1); assert.ok(indicacion(h, C)); assert.ok(indicacion(h, D)); assert.equal(indicacion(h, F), null); h.notas.push(z2); assert.ok(indicacion(h, F)); assert.equal(indicacion(h, prueba(e, z1 + '.1')), null);
  }
});
test('Inés y Elio tienen cara, coche y ficha', () => { for (const q of ['ines', 'elio']) { assert.ok(GENTE[q].nombre); assert.ok(aspectoDe(q).piel); assert.ok(CONDUCE[q].coche); } });
test('El primer barco avanza con las llaves y no corta el paso a nadie', () => {
  const e = nueva(), h = nuevaHistoria(), B = Object.keys(BANDAS), toca = m => pendientes(h, e, m); for (const k of ['victoria', 'derrota']) vista(h, k);
  assert.ok(!toca('menu').includes('barco:llamada')); e.rendidas.push(B[1]); assert.ok(toca('menu').includes('barco:llamada')); assert.deepEqual(toca('ferri'), []); vista(h, 'barco:llamada'); e.rendidas.push(B[2]); assert.deepEqual(toca('ferri'), ['barco:plaza']); vista(h, 'barco:plaza');
  assert.deepEqual(toca('bar'), []); e.rendidas.push(B[3]); vista(h, 'hilos3'); vista(h, 'visita'); assert.deepEqual(toca('bar'), ['barco:mesa']); vista(h, 'barco:mesa'); assert.deepEqual(toca('bar'), []);
  h.barco.opcion = 'solo'; assert.deepEqual(toca('bar'), ['barco:falta']); const crono = Object.keys(PRUEBAS).find(k => PRUEBAS[k].modo === 'crono' && PRUEBAS[k].zona); e.hechas[crono] = 3; assert.equal(muestraDe(e, 'solo'), null); e.hechas[crono] = 2; assert.equal(muestraDe(e, 'solo'), crono);
  vista(h, 'arena'); assert.ok(toca('bar').includes('barco:hoja')); h.barco.muestra = crono; assert.ok(!seCorre(h, e, 'solo'), 'aún manda Polvo'); for (const b of B) e.hechas['final.' + b] = 1; e.hechas.vuelta = 1; e.rendidas = [...B]; assert.ok(seCorre(h, e, 'solo')); assert.ok(!seCorre(h, e, 'parejas'));
  assert.deepEqual(revisarBarco({ opcion: 'nada', muestra: 'x', veces: -3 }), { opcion: null, muestra: null, estreno: null, mejor: 0, veces: 0 });
});
test('por parejas se suman los puestos y el empate lo rompe el segundo coche', () => {
  const o = (...L) => L.map(x => ({ equipo: x === 'm', tiempoFin: 1 })), f = L => sumar(L).gana; assert.equal(f(o('m', 's', 'm', 's')), true); assert.equal(f(o('s', 'm', 's', 'm')), false); assert.equal(f(o('m', 's', 's', 'm')), false); assert.equal(f(o('s', 'm', 'm', 's')), true);
  const q = o('m', 's', 's', 'm'); q[3].tiempoFin = 0; assert.equal(f(q), false); q[2].tiempoFin = 0; assert.equal(f(q), null);
});
test('la carrera por parejas llega entera a la meta, y la de una pista se acaba', () => {
  const P = parejas(nueva()), F = FORMATOS.parejas, t = crearTrazado(F.circuito, F.hora), linea = crearTrazada(t), c = crearCarrera(t, { modo: F.modo, linea, vueltas: F.vueltas, modelo: 'cernicalo', ...P }), pil = crearPiloto(.9, 0, .2);
  assert.equal(c.coches.length, 4); assert.equal(c.coches.filter(q => q.equipo).length, 2); for (let k = 0; k < 40000 && c.estado !== 'fin'; k++) c.avanzar(1 / 60, decidir(pil, c.jugador, c.coches, t, linea, 0, 1 / 60)); assert.equal(c.estado, 'fin'); for (let k = 0; k < 5400 && !c.coches.every(q => q.tiempoFin); k++) c.avanzar(1 / 30, {});
  assert.ok(c.coches.every(q => q.tiempoFin > 0)); assert.notEqual(sumar(c.orden).gana, null); assert.ok(FORMATOS.solo.circuito && FORMATOS.solo.modo === 'crono');
});
test('las líneas que dependen de la partida solo salen cuando tocan', () => {
  const e = nueva(), h = nuevaHistoria(), n = k => lineasDe(ESCENAS[k], e, h).length, antes = n('vuelta:gana'); h.echado = true; assert.equal(n('vuelta:gana'), antes + 3); assert.equal(lineasDe(ESCENAS['vuelta:gana']).length, antes); for (const k of Object.keys(ESCENAS)) assert.ok(k === 'ronda' || /^barco:(falta|hoja)$/.test(k) || n(k) > 0, k);
});
