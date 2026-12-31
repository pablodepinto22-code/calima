// Turbo que se acaba y coches que se abollan y se rompen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { crearCarrera, PASO } from '../js/carrera.js';
import { avanzarCoche, chocar, crearCoche, recolocar } from '../js/fisica.js';
import { sacudir } from '../js/ruedas.js';
import { ABOLLADURAS, danar, merma, pasarDano, PARADO, remendar } from '../js/danos.js';
import { gastar, PAUSA_SECO, prende, rellenar, VUELVE } from '../js/turbo.js';

const t = crearTrazado('cristal'), linea = crearTrazada(t);
const nuevo = () => { const c = crearCoche('guirre', t, 300, 0); c.rumbo = 0; return c; };
const morro = (c, v, lx = 0) => { c.dano.espera = 0; return danar(c, v, c.x + lx, c.z + 2.1, 0, -1); };

test('con el botón pisado el turbo se acaba y no vuelve a prender hasta soltarlo y recargar', () => {
  const c = nuevo(); c.nitro = 1; let T = 0; const usa = dt => { c.nitroEspera = Math.max(0, c.nitroEspera - dt); c.usandoNitro = prende(c, true); if (c.usandoNitro) gastar(c, dt); rellenar(c, .017 * dt); };
  while (!c.nitroSeco && T < 10) { usa(PASO); T += PASO; } assert.ok(T > 2.5 && T < 4.5, `dura ${T} s`);
  for (let q = 0; q < 60; q += PASO) { usa(PASO); assert.equal(c.usandoNitro, false); } // sin soltar no hay más
  c.nitro = VUELVE - .05; assert.equal(prende(c, false), false); assert.equal(prende(c, true), false); c.nitro = VUELVE; assert.equal(prende(c, true), true);
});
test('mientras se usa, y justo después, el turbo no se rellena', () => {
  const c = nuevo(); c.nitro = .5; c.usandoNitro = true; rellenar(c, .1); assert.equal(c.nitro, .5); c.usandoNitro = false; c.nitroEspera = PAUSA_SECO; rellenar(c, .1); assert.equal(c.nitro, .5); rellenar(c, .3, true); assert.equal(c.nitro, .8); c.nitroEspera = 0; rellenar(c, .5); assert.equal(c.nitro, 1);
});
test('en una carrera entera el turbo se usa una parte pequeña del tiempo', () => {
  const e = crearCarrera(t, { linea, modo: 'libre' }); let usa = 0; while (e.estado === 'cuenta') e.avanzar(PASO * 4, {});
  for (let T = 0; T < 60; T += PASO * 4) { const c = e.jugador; c.vx = Math.sin(c.rumbo) * 30; c.vz = Math.cos(c.rumbo) * 30; e.avanzar(PASO * 4, { gas: 1, nitro: true }); if (c.usandoNitro) usa += PASO * 4; e.sucesos.length = 0; } assert.ok(usa > .5 && usa < 8, `${usa} s de 60`);
});
test('un roce no hace nada; un golpe abolla donde pega', () => {
  const c = nuevo(); assert.equal(morro(c, 2.5), 0); assert.equal(c.dano.golpes.length, 0);
  assert.ok(morro(c, 18, .6) > .05); const g = c.dano.golpes[0]; assert.ok(g.z > 1.8 && g.x > .4 && g.dz < -.05, JSON.stringify(g)); assert.ok(c.dano.zonas[0] > 0 && c.dano.zonas[1] === 0);
  c.dano.espera = 0; danar(c, 14, c.x + 1, c.z, -1, 0); assert.ok(c.dano.zonas[2] > 0 && c.dano.golpes[1].dx < 0);
});
test('un mismo choque no se cuenta dos veces', () => { const c = nuevo(); morro(c, 15); const d = c.dano.total; for (let k = 0; k < 5; k++) danar(c, 15, c.x, c.z + 2.1, 0, -1); assert.equal(c.dano.total, d); });
test('ningún golpe suelto rompe el coche, pero varios sí, y luego vuelve remendado', () => {
  const c = nuevo(); morro(c, 80); assert.equal(c.dano.roto, 0); let n = 1; while (!c.dano.roto && n < 40) { morro(c, 26, (n % 5 - 2) * .4); n++; } assert.ok(n >= 3 && n <= 8, `${n} golpes`);
  assert.equal(pasarDano(c, PASO), 'roto'); let T = 0, q = ''; while (!(q = pasarDano(c, PASO)) && T < 9) T += PASO; assert.equal(q, 'listo'); assert.ok(Math.abs(T - PARADO) < .1); remendar(c); assert.ok(c.dano.total < .4 && c.dano.golpes.length); assert.equal(morro(c, 30), 0, 'hay una tregua al volver');
});
test('las abolladuras no crecen sin fin ni se salen de su sitio', () => {
  const c = nuevo(); c.soloChapa = true; for (let k = 0; k < 200; k++) { c.dano.espera = 0; const a = k * 2.4; danar(c, 8 + k % 25, c.x + Math.sin(a) * 2, c.z + Math.cos(a) * 3, -Math.sin(a), -Math.cos(a)); }
  assert.ok(c.dano.golpes.length <= ABOLLADURAS); for (const g of c.dano.golpes) assert.ok(Math.abs(g.dx) <= .28 && Math.abs(g.dz) <= .53 && g.r <= 1.5); assert.equal(c.dano.roto, 0, 'solo chapa: no se rompe'); assert.equal(merma(c), 1);
});
test('volver a la pista conserva los daños y la reserva', () => { const c = nuevo(); morro(c, 20); c.nitroSeco = true; const d = c.dano; recolocar(c, t); assert.equal(c.dano, d); assert.equal(c.nitroSeco, true); });
test('en un choque entre coches se abollan los dos', () => { const a = nuevo(), b = nuevo(); b.z = a.z + 4; b.y = a.y; a.vz = 30; assert.ok(chocar(a, b) > 10); assert.ok(a.dano.zonas[0] > 0 && b.dano.zonas[1] > 0); });
test('roto en carrera: se para, vuelve a la pista y sigue corriendo', () => {
  const e = crearCarrera(t, { linea }), c = e.jugador; while (e.estado === 'cuenta') e.avanzar(PASO * 4, {}); for (let T = 0; T < 5; T += PASO * 4) e.avanzar(PASO * 4, { gas: 1 }); c.dano.tregua = 0; c.dano.total = .99; e.sucesos.length = 0; morro(c, 30); const V = [];
  for (let T = 0; T < 4.5; T += PASO * 4) { e.avanzar(PASO * 4, { gas: 1 }); for (const x of e.sucesos) if (x.coche === c) V.push(x.tipo); e.sucesos.length = 0; } assert.ok(V.includes('roto') && V.includes('repuesto'), V.join()); assert.ok(c.dano.total < .6 && !c.dano.roto); const s = c.recorrido; for (let T = 0; T < 1.5; T += PASO * 4) e.avanzar(PASO * 4, { gas: 1 }); assert.ok(c.recorrido > s + 3);
});

test('las farolas caen al chocar, en la ciudad y en los circuitos de la isla', async () => {
  const { crearCallejero } = await import('../js/callejero.js'), { crearDestrozos, postesDe } = await import('../js/destruccion.js'), { COCHES } = await import('../js/fisica.js'), { crearTrazado, crearTrazada } = await import('../js/trazado.js'), { crearDano } = await import('../js/danos.js');
  const plano = crearCallejero(), t = crearTrazado('noche'), casos = [[crearDestrozos({ plano }, null), p => plano.altura(p.x0, p.z0)], [crearDestrozos(t, crearTrazada(t)), p => p.y0 - 4.3]]; assert.ok(postesDe(t).length > 30);
  for (const [E, suelo] of casos) for (const p of E.piezas.filter(q => q.tipo === 'farola').slice(0, 40)) {
    const c = { x: p.x0, z: p.z0 - 2.1, y: suelo(p), rumbo: 0, vx: 0, vz: 20, vel: 20, modelo: COCHES.guirre, esJugador: true, nitro: 0, nitroEspera: 0, dano: crearDano() }, oido = []; for (let k = 0; k < 420; k++) { E.paso(k < 2 ? [c] : [], 1 / 120, tipo => oido.push(tipo)); }
    assert.ok(oido.includes('rompe'), 'cae'); const alto = 1 - 2 * (p.q[0] ** 2 + p.q[2] ** 2); assert.ok(Math.abs(alto) < .5, `tumbada: ${alto.toFixed(2)}`); assert.ok(Math.hypot(p.x - p.x0, p.z - p.z0) < 45);
  }
});

test('un coche aparcado se aparta al embestirlo y vuelve a su sitio en la partida siguiente', async () => {
  const { crearCallejero } = await import('../js/callejero.js'), { crearDestrozos } = await import('../js/destruccion.js'), plano = crearCallejero(), E = crearDestrozos({ plano }, null), p = E.piezas.find(q => q.tipo === 'coche'), b = p.caja, oido = [];
  b.suelto = true; plano.empujados.push({ b, c: { vx: 0, vz: 0, esJugador: true }, nx: -Math.cos(0), nz: 0, v: 14, x: p.x - .9, z: p.z + 1 }); for (let k = 0; k < 480; k++) E.paso([], 1 / 120, x => oido.push(x));
  assert.equal(oido[0], 'empuja'); assert.equal(oido.filter(x => x === 'empuja').length, 1); assert.ok(Math.hypot(p.x - p.x0, p.z - p.z0) > 1, 'se mueve'); assert.equal(p.estado, 0, 'acaba quieto'); crearDestrozos({ plano }, null); assert.equal(b.suelto, false);
});

test('un poste se clava hondo y estrecho; un muro aplasta a lo ancho', () => {
  const a = nuevo(), b = nuevo(); for (const [c, forma] of [[a, 'poste'], [b, 'muro']]) danar(c, 15, c.x, c.z + 2.1, 0, -1, 1, forma);
  const P = a.dano.golpes[0], M = b.dano.golpes[0]; assert.ok(P.r < M.r * .6, `radios ${P.r} y ${M.r}`); assert.ok(P.dz < M.dz * 1.3, `hondos ${P.dz} y ${M.dz}`);
  assert.ok(M.dy > 0 && M.dy <= .11); const l = nuevo(); danar(l, 15, l.x + 1, l.z, -1, 0); assert.equal(l.dano.golpes[0].dy, 0, 'de costado no se levanta el capó');
});
test('un golpe sacude la carrocería y luego se asienta; cuanto más fuerte, menos rebota', () => {
  const rebote = v => { const a = nuevo(), b = nuevo(); b.z = a.z + 4; b.y = a.y; a.vz = v; chocar(a, b); assert.ok(Math.abs(a.vc) > .05, 'cabecea'); return (b.vz - a.vz) / v; };
  assert.ok(rebote(40) < rebote(12) && rebote(40) > 0);
  const c = nuevo(); sacudir(c, 0, -12); for (let k = 0; k < 240; k++) avanzarCoche(c, {}, PASO, t); assert.ok(Math.abs(c.cabeceo) < .012 && Math.abs(c.vc) < .05, `${c.cabeceo} ${c.vc}`);
});
