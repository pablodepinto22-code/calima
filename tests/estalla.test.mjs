// Quien vuela mucho y se da de frente, revienta. Quien da un saltito, no.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearDano, danar, estrellarse, pasarDano, PARADO, remendar, VUELO } from '../js/danos.js';
import { crearDestrozos } from '../js/destruccion.js';
import { avanzarCoche, chocar, crearCoche } from '../js/fisica.js';
import { trazadoPaseo } from '../js/paseo.js';

const t = trazadoPaseo(), P = t.plano, DT = 1 / 120, MANDOS = { gas: .3, freno: 0, giro: 0 };
/** Suelta un coche en el aire, a `alto` metros y `v` m/s, hacia una casa de cara a la calle */
function volar({ v = 26, alto = 2.4, vy = 2, soloChapa = false, segundos = 3, giro = 0 } = {}) {
  const b = P.edificios.find(b => b.frente !== undefined && !b.fuera && [14, 10, 6].every(d => { const x = b.x + b.s * (b.hz + d), z = b.z + b.c * (b.hz + d); return P.en(x, z) > 0 && !(P.cerca(x, z) || []).some(o => o !== b && Math.hypot(o.x - x, o.z - z) < Math.hypot(o.hx, o.hz) + 2); })), D = 22;
  const c = crearCoche('guirre', t, 0, 0), a = Math.atan2(-b.s, -b.c); c.esJugador = true; c.soloChapa = soloChapa; Object.assign(c, { x: b.x + b.s * (b.hz + D), z: b.z + b.c * (b.hz + D), rumbo: a + giro, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vel: v, enSuelo: false, vy }); c.y = P.altura(c.x, c.z) + alto; const E = crearDestrozos(t, null), S = [];
  for (let k = 0; k < segundos / DT; k++) { avanzarCoche(c, MANDOS, DT, t); const q = pasarDano(c, DT); if (q) S.push({ tipo: q }); if (c.dano.roto > PARADO - .001) S.push({ tipo: 'para' }); E.paso([c], DT, (tipo, x) => S.push({ tipo, ...x })); if (S.some(s => s.tipo === 'explota')) break; } return { c, S, E };
}

test('volando alto y de frente contra una casa, estalla y suelta sus trozos', () => {
  const { c, S, E } = volar(); assert.ok(S.some(s => s.tipo === 'roto'), 'no se ha roto'); const x = S.find(s => s.tipo === 'explota'); assert.ok(x?.propio, 'no ha estallado'); assert.ok(c.dano.reventado && c.dano.roto > PARADO - .1); assert.ok(E.restos.filter(p => p.tipo === 'tapacubos' && p.estado === 1).length >= 4); assert.ok(c.vy > 4, 'no sale despedido');
  remendar(c); assert.ok(!c.dano.reventado && !c.dano.estalla && c.dano.total < .5);
});
test('a la misma velocidad por el suelo, no', () => { const { c, S } = volar({ alto: 0, vy: 0 }); assert.ok(!S.some(s => s.tipo === 'explota')); assert.ok(!c.dano.reventado); });
test('con «solo chapa» en los ajustes, tampoco', () => assert.ok(!volar({ soloChapa: true }).S.some(s => s.tipo === 'explota')));
test('de costado o despacio no cuenta', () => {
  const c = { vuela: .3, rumbo: 0, dano: crearDano() }; assert.ok(!estrellarse(c, 20, -1, 0)); assert.ok(!estrellarse(c, 8, 0, -1)); assert.ok(!estrellarse(c, 20, 0, 1), 'por detrás'); assert.ok(estrellarse(c, 20, 0, -1)); assert.equal(c.dano.total, 1); assert.ok(!estrellarse(c, 20, 0, -1), 'dos veces no');
});
test('el aviso se apaga al poco de tocar tierra', () => {
  const c = crearCoche('guirre', t, 0, 0); c.enSuelo = false; c.y += 3; c.vy = 0; let max = 0, n = 0; for (let k = 0; k < 360; k++) { avanzarCoche(c, MANDOS, DT, t); max = Math.max(max, c.vuela); if (c.enSuelo && c.vuela > 0) n++; } assert.equal(max, VUELO.queda); assert.ok(n * DT < VUELO.queda + .02 && n > 10); assert.ok(c.vuela <= 0);
});
test('contra otro coche solo revienta el que volaba', () => {
  const a = crearCoche('guirre', t, 0, 0), b = crearCoche('guirre', t, 0, 0); Object.assign(a, { rumbo: 0, vx: 0, vz: 22, vuela: .3, y: 0 }); Object.assign(b, { x: a.x, z: a.z + 4.1, y: 0, rumbo: Math.PI, vx: 0, vz: -4 }); assert.ok(chocar(a, b) > 11); assert.ok(a.dano.reventado); assert.ok(!b.dano.reventado);
});
