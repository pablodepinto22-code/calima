// La libreta, el ferri y las líneas condicionales de la historia
import test from 'node:test';
import assert from 'node:assert/strict';
import { apuntarNota, indicacion, NOTAS } from '../js/libreta.js';
import { FORMATOS, parejas, revisarBarco, sumar } from '../js/barco.js';
import { ESCENAS, GENTE, lineasDe, nuevaHistoria } from '../js/historia.js';
import { BANDAS, nueva, prueba, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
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

test('apuntarNota marca la zona una sola vez y con una nota se reconocen los encuentros con el líder', () => {
  const e = nueva(), h = nuevaHistoria();
  assert.equal(apuntarNota(h, e, 'flores'), false);
  caer(e, 'flores');
  assert.equal(apuntarNota(h, e, 'flores'), true);
  assert.equal(apuntarNota(h, e, 'flores'), false);
  for (const b of Object.keys(BANDAS)) {
    const e2 = nueva(), h2 = nuevaHistoria(), [z1] = zonasDe(b), C = prueba(e2, 'cara:' + b), D = prueba(e2, 'duelo:' + b);
    assert.equal(indicacion(h2, C), null);
    h2.notas.push(z1);
    assert.ok(indicacion(h2, C));
    assert.ok(indicacion(h2, D));
  }
});

test('Inés, Elio, Vargas, Mateo y Bruno tienen cara, coche y ficha', () => {
  for (const q of ['ines', 'elio']) { assert.ok(GENTE[q].nombre); assert.ok(aspectoDe(q).piel); assert.ok(CONDUCE[q].coche); }
  for (const q of ['vargas', 'mateo', 'bruno', 'polvo']) { assert.ok(GENTE[q].nombre); assert.ok(CONDUCE[q].coche); }
});

test('revisarBarco limpia datos rotos y por parejas el empate lo rompe el segundo coche', () => {
  assert.deepEqual(revisarBarco({ opcion: 'nada', muestra: 'x', veces: -3 }), { opcion: null, muestra: null, estreno: null, mejor: 0, veces: 0 });
  const o = (...L) => L.map(x => ({ equipo: x === 'm', tiempoFin: 1 })), f = L => sumar(L).gana;
  assert.equal(f(o('m', 's', 'm', 's')), true); assert.equal(f(o('s', 'm', 's', 'm')), false);
  assert.equal(f(o('m', 's', 's', 'm')), false); assert.equal(f(o('m', 'm', 's', 's')), true);
  const q = o('m', 's', 's', 'm'); q[3].tiempoFin = 0; assert.equal(f(q), false); q[2].tiempoFin = 0; assert.equal(f(q), null);
});

test('la carrera por parejas llega entera a la meta, y la de una pista se acaba', () => {
  const P = parejas(nueva()), F = FORMATOS.parejas, t = crearTrazado(F.circuito, F.hora), linea = crearTrazada(t), c = crearCarrera(t, { modo: F.modo, linea, vueltas: F.vueltas, modelo: 'cernicalo', ...P }), pil = crearPiloto(.9, 0, .2);
  assert.equal(c.coches.length, 4); assert.equal(c.coches.filter(q => q.equipo).length, 2); for (let k = 0; k < 40000 && c.estado !== 'fin'; k++) c.avanzar(1 / 60, decidir(pil, c.jugador, c.coches, t, linea, 0, 1 / 60)); assert.equal(c.estado, 'fin'); for (let k = 0; k < 5400 && !c.coches.every(q => q.tiempoFin); k++) c.avanzar(1 / 30, {});
  assert.ok(c.coches.every(q => q.tiempoFin > 0)); assert.notEqual(sumar(c.orden).gana, null); assert.ok(FORMATOS.solo.circuito && FORMATOS.solo.modo === 'crono');
});

test('todas las escenas tienen líneas válidas', () => {
  const e = nueva(), h = nuevaHistoria(), n = k => lineasDe(ESCENAS[k], e, h).length;
  for (const k of Object.keys(ESCENAS)) assert.ok(k === 'ronda' || n(k) > 0, k);
});
