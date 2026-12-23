import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearTrazado, ZONAS } from '../js/trazado.js';
import { avanzarCoche, chocar, crearCoche, recolocar } from '../js/fisica.js';
import { charco, leerFirme } from '../js/firme.js';
import { afinar } from '../js/garaje.js';

const dt = 1 / 120, t = crearTrazado('isla');
const lluvia = { ...t, ficha: { ...t.ficha, ambiente: 'lluvia' } };
function lanzado(vel = 35) {
  const c = crearCoche('guirre', t, 40, 0);
  c.vx = vel * Math.sin(c.rumbo); c.vz = vel * Math.cos(c.rumbo);
  return c;
}

test('la lluvia aumenta la distancia de frenado en la misma recta', () => {
  function frenar(via) {
    const c = lanzado(), { x, z } = c;
    for (let i = 0; i < 600; i++) {
      avanzarCoche(c, { freno: 1 }, dt, via);
      assert.equal(c.golpe, 0);
      if (c.vF < 1) return Math.hypot(c.x - x, c.z - z);
    }
    assert.fail('el coche no ha frenado en cinco segundos');
  }
  const seco = frenar(t), mojado = frenar(lluvia);
  assert.ok(seco > 35 && seco < 50);
  assert.ok(mojado > seco + .5);
});

test('la frenada carga el eje delantero y reduce el agarre disponible para girar', () => {
  const libre = lanzado(), frenando = lanzado();
  const giro = { giro: .4, directo: true, firme: true };
  for (let i = 0; i < 30; i++) {
    avanzarCoche(libre, giro, dt, t);
    avanzarCoche(frenando, { ...giro, freno: 1 }, dt, t);
  }
  assert.ok(frenando.cargaDel > libre.cargaDel + .1);
  assert.ok(frenando.cabeceo > libre.cabeceo);
  assert.ok(frenando.giroVel > 0 && frenando.giroVel < libre.giroVel);
  assert.ok(Math.abs(frenando.aLat) < Math.abs(libre.aLat));
});

test('los charcos restan más agarre a gran velocidad y el túnel protege de la lluvia', () => {
  const c = lanzado(), i = c.i, ancho = t.ancho[i];
  let s = 0;
  while (s < 500 && charco(s, 0, ancho) < .75) s++;
  assert.ok(s < 500);
  leerFirme(c, lluvia, i, s, 0, 10);
  const lento = c.adherencia;
  leerFirme(c, lluvia, i, s, 0, 65);
  assert.ok(c.adherencia < lento && c.agua > .8);
  const tunel = { ...lluvia, zona: { [i]: ZONAS.indexOf('tunel') } };
  leerFirme(c, tunel, i, s, 0, 65);
  assert.ok(c.adherencia > lento && c.agua < .15);
});

test('la tracción integral ofrece ventaja en tierra', () => {
  const pista = { ...t, abierta: true, tierra: true };
  const integral = crearCoche('tabaiba', t, 40, 0), trasera = lanzado();
  for (const c of [integral, trasera]) leerFirme(c, pista, c.i, c.s, c.d, 20);
  assert.ok(integral.adherencia < 1 && integral.adherencia > trasera.adherencia);
});

test('en vuelo no hay tracción ni gasto de nitro y el aterrizaje comprime la suspensión una vez', () => {
  const c = lanzado(12);
  c.enSuelo = false; c.y += 1;
  const { nitro, y } = c;
  const mandos = { gas: 1, giro: 1, nitro: true };
  for (let i = 0; i < 30; ++i) avanzarCoche(c, mandos, dt, t);
  assert.equal(c.enSuelo, false);
  assert.equal(c.nitro, nitro);
  assert.ok(Math.abs(c.y - (y - 9.81 * .25 ** 2 / 2)) < 1e-8);
  assert.ok(c.vel <= 12 && c.giroVel === 0);
  for (let i = 0; !c.enSuelo && i < 120; ++i) avanzarCoche(c, {}, dt, t);
  assert.ok(c.enSuelo && c.aterriza > 3 && c.vh < 0);
  const altura = c.hunde;
  for (let i = 0; i < 10; ++i) {
    avanzarCoche(c, {}, dt, t);
    assert.equal(c.aterriza, 0);
  }
  assert.ok(c.hunde < altura);
  c.puntos = 140; c.nitro = .87;
  recolocar(c, t);
  assert.deepEqual([c.nitro, c.puntos, c.vh, c.hunde, c.vel], [.87, 140, 0, 0, 0]);
});

test('el choque conserva el momento, desplaza más al ligero y transmite giro si es oblicuo', () => {
  function par(z) {
    const a = crearCoche('cernicalo', t, 0, 0), b = crearCoche('tabaiba', t, 0, 0);
    Object.assign(a, { x: 0, z: 0, rumbo: 0, vx: 10 });
    Object.assign(b, { x: 1.8, z, rumbo: 0 });
    return [a, b];
  }
  const [a, b] = par(0);
  assert.equal(chocar(a, b), 10);
  assert.ok(Math.abs(a.vx * a.modelo.masa + b.vx * b.modelo.masa - 10 * a.modelo.masa) < 1e-7);
  assert.ok(10 - a.vx > b.vx && -a.x > b.x - 1.8);
  assert.equal(a.giroVel, 0);
  assert.equal(chocar(a, b), 0);
  const [c, d] = par(1);
  assert.ok(chocar(c, d) > 0 && Math.abs(c.giroVel) > .1);
  const [e, f] = par(0);
  e.y += f.modelo.alto + .2;
  assert.equal(chocar(e, f), 0);
});

test('las cuatro capas de detalle se distribuyen a 2048 × 2048', () => {
  for (const nombre of ['arido', 'poro', 'fisuras', 'laca']) {
    const jpeg = readFileSync(new URL('../recursos/detalle/' + nombre + '.jpg', import.meta.url));
    const i = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
    assert.ok(i >= 0, nombre);
    assert.deepEqual([jpeg.readUInt16BE(i + 5), jpeg.readUInt16BE(i + 7)], [2048, 2048], nombre);
  }
});

test('volver a la pista conserva la puesta a punto del garaje', () => {
  const c = crearCoche('guirre', t, 100, 0);
  c.modelo = afinar(c.modelo, { cambio: 2, tacto: -1, turbo: 1 }); const suya = c.modelo; c.nitro = .8;
  recolocar(c, t, 300, 0);
  assert.equal(c.modelo, suya); assert.equal(c.nitro, .8); assert.equal(c.modelo.masa, 1370); assert.equal(c.vel, 0);
});
