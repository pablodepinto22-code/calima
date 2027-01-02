import assert from 'node:assert/strict';
import test from 'node:test';
import { BASICAS, crearEscuela, enPista, quedaPorContar } from '../js/escuela.js';

test('Tutorial interactivo de primera carrera para la cámara hasta pulsar el botón pedido y vuelve a correr', () => {
  const fakeCarrera = {
    estado: 'carrera',
    jugador: { vel: 0, nitro: 1, nitroSeco: false, derrapando: false, angulo: 0, exhibe: false, via: false, recorrido: 0, s: 0, d: 0 },
    amigo: null,
    apoyo: null,
    destrozos: { cuenta: 0 },
    t: { atajos: [], largo: 1000 },
  };
  const esc = crearEscuela(fakeCarrera, { lista: ['gas', 'giro', 'freno'], pausarAccion: true });

  // Paso 1 (gas): cámara congelada y foco en 'gas'
  assert.equal(esc.esperando, true);
  assert.equal(esc.foco, 'gas');
  // Mientras no pulses Acelerar sigue en pausa
  assert.equal(esc.comprobarPulso({ gas: 0, giro: 0, freno: 0 }), '');
  assert.equal(esc.esperando, true);
  // Al pulsar Acelerar, suelta la pausa y vuelve a correr
  assert.equal(esc.comprobarPulso({ gas: 1, giro: 0, freno: 0 }), 'reanuda');
  assert.equal(esc.esperando, false);
  assert.equal(esc.foco, null);

  // Supera 'gas' al llegar a 80 km/h (23 m/s) y avanza a 'giro' -> vuelve a parar la cámara en 'giro'!
  fakeCarrera.jugador.vel = 24;
  assert.equal(esc.paso(.1, { gas: 1 }), 'bien');
  assert.equal(esc.paso(2.5, { gas: 1 }), 'otra');
  assert.equal(esc.leccion.id, 'giro');
  assert.equal(esc.esperando, true);
  assert.equal(esc.foco, 'giro');

  // Pulsar solo gas NO suelta la pausa de 'giro'
  assert.equal(esc.comprobarPulso({ gas: 1, giro: 0 }), '');
  assert.equal(esc.esperando, true);
  // Pulsar dirección SÍ suelta la pausa de 'giro'
  assert.equal(esc.comprobarPulso({ gas: 1, giro: .6 }), 'reanuda');
  assert.equal(esc.esperando, false);
});

const falsa = (c = {}) => ({ estado: 'carrera', jugador: { vel: 25, nitro: 1, rebufo: 0, recorrido: 0, s: 0, d: 0, ...c }, amigo: null, apoyo: null, coches: [], destrozos: { cuenta: 0 }, t: { atajos: [], largo: 1000 } });
test('en la primera carrera se enseñan los cinco mandos, y quien ya pisa el gas no tiene que soltarlo', () => {
  const e = falsa({ vel: 0 }), q = crearEscuela(e, { lista: BASICAS, plazo: 14, pausarAccion: true, carrera: true }); assert.equal(q.total, 5); assert.equal(q.esperando, true); assert.equal(q.comprobarPulso({ gas: 1 }), 'reanuda');
});
test('la cámara no se para con el coche roto o parado, pero tampoco espera para siempre', () => {
  const e = falsa({ vel: 2 }), q = crearEscuela(e, { lista: ['giro'], pausarAccion: true, carrera: true }); assert.equal(q.esperando, false); e.jugador.vel = 20; assert.equal(q.esperando, true); e.jugador.dano = { roto: 1 }; assert.equal(q.esperando, false); for (let k = 0; k < 60; k++) q.paso(.1, {}); assert.equal(q.esperando, true);
});
test('después, una cosa nueva por carrera y solo cuando se puede hacer', () => {
  const e = falsa(); assert.equal(enPista(e, []), null); e.coches = [e.jugador, { recorrido: 30 }]; assert.equal(enPista(e, []), 'pista:rebufo'); assert.equal(enPista(e, ['pista:rebufo']), null); e.jugador.nitro = .2; assert.equal(enPista(e, ['pista:rebufo']), 'pista:romper');
  const q = crearEscuela(e, { lista: ['pista:rebufo'], plazo: 17, carrera: true }); assert.equal(q.esperando, false, 'sin parar la carrera'); e.jugador.rebufo = .8; let r = ''; for (let k = 0; k < 20 && r !== 'bien'; k++) r = q.paso(.1, {}); assert.equal(r, 'bien'); assert.equal(q.paso(3, {}), 'fin');
  assert.ok(quedaPorContar([])); assert.ok(!quedaPorContar(['pista:rebufo', 'pista:atajo', 'pista:equipo', 'pista:romper']));
});
