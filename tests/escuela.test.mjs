import assert from 'node:assert/strict';
import test from 'node:test';
import { crearEscuela } from '../js/escuela.js';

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
