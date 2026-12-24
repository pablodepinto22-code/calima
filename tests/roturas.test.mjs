// Lo que se parte, las reacciones en cadena, las bombonas, los chorros y los árboles que caen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { crearCallejero } from '../js/callejero.js';
import { ARBOLES, crearDestrozos, PIEZAS } from '../js/destruccion.js';
import { DURA_CHORRO, ESCUPE, PARTE, RESERVA, RESTOS } from '../js/roturas.js';
import { crearDano, danar } from '../js/danos.js';
import { COCHES, crearCoche } from '../js/fisica.js';

const plano = crearCallejero(), DT = 1 / 120, nueva = () => crearDestrozos({ plano }, null);
const coche = (x, z, vx = 0, vz = 0) => ({ x, z, y: plano.altura(x, z), rumbo: Math.atan2(vx, vz), vx, vz, vel: Math.hypot(vx, vz), modelo: COCHES.guirre, esJugador: true, enSuelo: true, vy: 0, nitro: 0, nitroEspera: 0, dano: crearDano() });
// Lanza un coche contra una pieza y deja pasar el tiempo
function embestir(E, p, v = 24, seg = 3) { const c = coche(p.x0, p.z0 - 2.6, 0, v), S = []; for (let k = 0; k < seg / DT; k++) { if (k < 40) { c.x += c.vx * DT; c.z += c.vz * DT; c.y = plano.altura(c.x, c.z); } E.paso(k < 40 ? [c] : [], DT, (tipo, x) => S.push({ tipo, ...x })); } return { c, S }; }
const grupos = (E, que) => E.grupos.filter(G => !G.derrumbe && G.piezas[0].tipo === que), vivos = (E, tipo) => E.restos.filter(p => p.tipo === tipo && p.estado !== 2).length;

test('cada cosa que se parte deja sus restos, y la reserva no crece', () => {
  for (const L of [...Object.values(PARTE).map(q => q.en), ...Object.values(ESCUPE)]) for (const [tipo, n] of L) { assert.ok(RESTOS[tipo], tipo); assert.ok(n <= RESERVA[tipo], tipo); } for (const k of [...Object.keys(PARTE), ...Object.keys(ESCUPE)]) assert.ok(PIEZAS[k], k);
  const E = nueva(), total = E.restos.length; assert.ok(E.restos.every(p => p.estado === 2)); const caja = E.piezas.find(p => p.tipo === 'caja'), mac = E.piezas.find(p => p.tipo === 'macetero'), buz = E.piezas.find(p => p.tipo === 'buzon');
  embestir(E, caja); assert.equal(caja.estado, 2); assert.ok(vivos(E, 'astilla') >= 7); embestir(E, mac); assert.ok(vivos(E, 'casco') >= 8 && vivos(E, 'hoja') >= 7); embestir(E, buz); assert.ok(vivos(E, 'papel') >= 9); assert.notEqual(buz.estado, 2, 'el buzón no se deshace');
  for (const p of E.piezas.filter(p => p.tipo === 'caja').slice(0, 60)) embestir(E, p, 24, .4); assert.equal(E.restos.length, total); assert.ok(vivos(E, 'astilla') <= RESERVA.astilla); for (const p of E.restos) assert.ok(Number.isFinite(p.x + p.y + p.z + p.q[0]));
});
test('las motos en fila se tiran unas a otras', () => {
  let mejor = 0; const E = nueva(), F = grupos(E, 'moto'); assert.ok(F.length > 60); for (let k = 0; k < 40; k += 5) { const L = F.slice(k, k + 5), p = L[0].piezas[0], q = L[1].piezas[0], dx = q.x0 - p.x0, dz = q.z0 - p.z0, d = Math.hypot(dx, dz), c = coche(p.x0 - dx / d * 3, p.z0 - dz / d * 3, dx / d * 20, dz / d * 20); for (let i = 0; i < 360; i++) { if (i < 14) { c.x += c.vx * DT; c.z += c.vz * DT; } E.paso(i < 14 ? [c] : [], DT, () => {}); } mejor = Math.max(mejor, L.filter(G => G.roto).length); }
  assert.ok(mejor >= 4, `solo caen ${mejor}`);
});
test('una bombona revienta un momento después, empuja lo que tiene cerca y prende a las demás', () => {
  const E = nueva(), G = E.grupos.find(q => !q.derrumbe && q.piezas[0].tipo === 'rejilla'), p = G.piezas[1], { S } = embestir(E, p, 20, 3); assert.ok(S.filter(x => x.tipo === 'explota').length >= 4); assert.ok(G.piezas.filter(q => q.tipo === 'bombona' && q.estado === 2).length >= 4); assert.equal(E.mechas.length, 0);
  const E2 = nueva(), q = E2.piezas.find(o => o.tipo === 'bombona' && !o.g.derrumbe), c = coche(q.x0 + 3, q.z0); q.mecha = true; E2.mechas.push({ p: q, c, t: .05 }); for (let k = 0; k < 30; k++) E2.paso([c], DT, () => {}); assert.ok(c.vx > 2, 'aparta al coche'); assert.ok(c.dano.total > 0 && c.dano.total < .4, `daño ${c.dano.total}`);
});
test('despacio no revienta nada', () => { const E = nueva(), p = E.piezas.find(o => o.tipo === 'bombona' && !o.g.derrumbe), { S } = embestir(E, p, 5, 2); assert.ok(!S.some(x => x.tipo === 'explota')); });
test('la boca de riego mana un rato y se seca; la valla y la torre de bidones se vienen abajo', () => {
  const E = nueva(), h = E.piezas.find(p => p.tipo === 'hidrante'), { S } = embestir(E, h, 22, 2); assert.equal(S.filter(x => x.tipo === 'chorro').length, 1); assert.equal(E.chorros.length, 1); for (let k = 0; k < DURA_CHORRO / DT; k++) E.paso([], DT, () => {}); assert.equal(E.chorros.length, 0);
  for (const que of ['cartelon', 'bidonada']) { const G = E.grupos.find(q => q.derrumbe === que), p = G.piezas.find(q => q.tipo === (que === 'cartelon' ? 'pilar' : 'bidon')), r = embestir(E, p, 26, 4); assert.ok(r.S.some(x => x.tipo === 'derrumbe'), que); }
});
test('un árbol cae si se va deprisa, y vuelve a su sitio en la carrera siguiente', () => {
  const E = nueva(), b = plano.macizos.find(m => m.arbol && !m.fuera), c = coche(b.x, b.z - 2, 0, 20); b.suelto = true; plano.empujados.push({ b, c, nx: 0, nz: 1, v: 20, x: b.x, z: b.z }); const S = []; for (let k = 0; k < 480; k++) E.paso([], DT, (tipo, x) => S.push({ tipo, ...x }));
  const p = E.restos.find(q => q.tipo === 'arbol' && q.estado !== 2); assert.ok(p && S[0].arbol); assert.ok(Math.abs(1 - 2 * (p.q[0] ** 2 + p.q[2] ** 2)) < .5, 'tumbado'); assert.deepEqual(plano.arrancados, [b]); assert.ok(ARBOLES >= 8); nueva(); assert.equal(b.suelto, false); assert.equal(plano.arrancados.length, 0);
});
test('la racha cuenta lo que se rompe seguido, da turbo y se corta', () => {
  const E = nueva(), c = coche(0, 0), L = grupos(E, 'cono').concat(grupos(E, 'papelera')).slice(0, 6), S = []; for (const G of L) { const p = G.piezas[0]; c.x = p.x0; c.z = p.z0 - 2; c.vz = c.vel = 18; for (let k = 0; k < 30; k++) { c.z += c.vz * DT; c.y = plano.altura(c.x, c.z); E.paso([c], DT, (tipo, x) => S.push({ tipo, ...x })); } }
  assert.ok(E.racha.mejor >= 6); assert.ok(S.some(x => x.tipo === 'racha' && x.n === 4)); assert.ok(c.nitro > 0); for (let k = 0; k < 400; k++) E.paso([], DT, () => {}); assert.equal(E.racha.n, 0);
});
test('un golpe serio arranca un tapacubos que acaba tumbado', () => {
  const E = nueva(), c = coche(plano.calles.values().next().value.x0 ?? 0, 0, 0, 20); E.paso([c], DT, () => {}); danar(c, 30, c.x, c.z + 2, 0, -1); E.paso([c], DT, () => {}); assert.ok(vivos(E, 'tapacubos') === 1 && vivos(E, 'chapa') === 1); for (let k = 0; k < 1800; k++) E.paso([], DT, () => {}); assert.equal(E.activas.size, 0); const p = E.restos.find(q => q.tipo === 'tapacubos' && q.estado !== 2); assert.ok(Math.abs(1 - 2 * (p.q[0] ** 2 + p.q[2] ** 2)) > .8);
});
test('con todo cayendo a la vez, un paso sigue siendo barato', () => {
  const E = nueva(), c = coche(0, 0); let n = 0; for (const G of E.grupos) { const p = G.piezas[0]; if (p.tipo === 'farola' || p.tipo === 'coche' || Math.hypot(p.x0, p.z0) > 260) continue; c.x = p.x0; c.z = p.z0 - 1; c.y = p.y0 - p.T.hy; c.vz = c.vel = 25; E.paso([c], DT, () => {}); if (++n > 120) break; } const T = performance.now(); for (let k = 0; k < 120; k++) E.paso([], DT, () => {}); const ms = (performance.now() - T) / 120; assert.ok(ms < 4, `${ms.toFixed(2)} ms`); console.log(`${E.activas.size} piezas en marcha, ${ms.toFixed(2)} ms por paso`);
  for (let k = 0; k < 20 / DT; k++) E.paso([], DT, () => {}); assert.equal(E.activas.size, 0, 'quedan piezas en marcha');
});
test('en los circuitos de la isla también hay de todo', () => { const vistos = new Set(); for (const id of ['isla', 'lava', 'noche', 'pinar']) { const t = crearTrazado(id), l = crearTrazada(t), E = crearDestrozos(t, l); for (const p of E.piezas) vistos.add(p.tipo); assert.ok(crearCoche('guirre', t, 0, 0)); } for (const k of ['bombona', 'sandia', 'banco', 'moto', 'cubo', 'bolardo']) assert.ok(vistos.has(k), k); });
