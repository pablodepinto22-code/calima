import test from 'node:test';
import assert from 'node:assert/strict';
import { ATAJOS } from '../js/atajos.js';
import { avanzarCoche, crearCoche } from '../js/fisica.js';
import { crearDestrozos } from '../js/destruccion.js';
import { farolillos } from '../js/obras.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { RUTAS } from '../js/rutas.js';
import { TAPADOS, tapado, tapiasDe } from '../js/tapias.js';
import { crearTrazado } from '../js/trazado.js';

const DT = 1 / 60, calle = trazadoPaseo('noche'), P = calle.plano;
/** Lanza un coche contra una tapia, por fuera o por dentro, y cuenta cómo sale */
function embestir(T, v, sentido = 1, E = crearDestrozos(calle, null)) {
  const fin = T.fin * sentido, ux = T.tx * fin, uz = T.tz * fin, c = crearCoche('guirre', calle, 0, 0), x = T.x - ux * 9, z = T.z - uz * 9; let rotas = 0;
  Object.assign(c, { x, z, y: P.altos.sobre(x, z, 1e4)?.y ?? P.altura(x, z), rumbo: Math.atan2(ux, uz), vx: ux * v, vz: uz * v, vel: v, esJugador: true }); c.xa = c.x; c.za = c.z;
  let peor = 0; for (let i = 0; i < 60 * 16 / v; i++) { avanzarCoche(c, { gas: .6, freno: 0, giro: 0 }, DT, calle, false); peor = Math.max(peor, c.golpe || 0); E.paso([c], DT, q => { if (q === 'rompe') rotas++; }); }
  return { c, E, peor, rotas, pasado: (c.x - T.x) * ux + (c.z - T.z) * uz };
}
const L = tapiasDe(P).map((t, k) => ({ ...t, fin: k % 2 ? -1 : 1 }));

test('solo algunos atajos están escondidos, cada uno por sus dos bocas y con más de una clase de tapia', () => {
  const ids = Object.keys(TAPADOS); assert.ok(ids.length >= 8 && ids.length <= 43 * .4, `${ids.length}`); for (const id of ids) assert.ok(ATAJOS[id], id);
  assert.equal(L.length, ids.length * 2); assert.ok(new Set(Object.values(TAPADOS)).size >= 7);
  const con = Object.keys(RUTAS).map(id => crearTrazado(id)).filter(t => t.atajos.length); const esc = con.filter(t => t.atajos.some(tapado)); assert.ok(esc.length >= 5 && esc.length < con.length / 2, `${esc.length} de ${con.length}`);
  for (const t of esc) assert.equal(farolillos(t).length, 0, 'a los escondidos no los señala un farolillo');
});

test('no se ve por dónde se entra: la tapia cierra la boca de lado a lado y a la altura del coche', () => {
  for (const T of L) { const A = P.altos.porId[T.id], m = A ? 4.2 : 3.6; let abiertos = 0, n = 0;
    for (let d = -m; d <= m; d += .3) for (const h of [.5, 1.2, 1.9]) { n++; if (!T.trozos.some(q => { const dd = -(q.x - T.x) * T.tz + (q.z - T.z) * T.tx, y = q.y - T.grupo.y; return Math.abs(dd - d) <= q.w / 2 + .06 && h >= y - .25 && h <= y + q.a + .25; })) abiertos++; }
    assert.ok(abiertos / n < .12, `${T.id}: ${(abiertos / n * 100).toFixed(0)} % abierto`); }
});

test('todas se rompen al embestirlas, por fuera y por dentro, y no paran el coche ni lo levantan', () => {
  for (const T of L) for (const s of [1, -1]) { const r = embestir(T, 24, s), q = 1 - r.c.vel / 24, n = `${T.id} ${T.fin} ${s}`;
    assert.ok(T.grupo.roto, `${n}: no se rompe`); assert.ok(r.pasado > 3, `${n}: se queda a ${r.pasado.toFixed(1)} m`); assert.ok(q < .3, `${n}: pierde ${(q * 100).toFixed(0)} %`); assert.ok(r.peor < 1, `${n}: choca con algo macizo (${r.peor.toFixed(1)})`); { const { x, z, y } = r.c, piso = P.altos.sobre(x, z, y)?.y ?? P.altura(x, z); assert.ok(y - piso < 1, `${n}: sale volando a ${(y - piso).toFixed(1)} m`); } assert.ok(r.rotas >= 1, n); }
});

test('despacio también cede', () => { for (const T of L.filter((_, k) => k % 2 === 0)) { embestir(T, 5); assert.ok(T.grupo.roto, T.id); } });

test('en la calle vuelven a estar en pie cuando te alejas; en cada carrera empiezan enteras', () => {
  const T = L[0], e = crearPaseo(calle, { modelo: 'guirre' }), c = e.jugador; embestir(T, 24, 1, e.destrozos); assert.ok(T.grupo.roto);
  Object.assign(c, { x: T.x + 600, z: T.z, vx: 0, vz: 0, vel: 0 }); for (let i = 0; i < 150; i++) e.paso?.({}, DT) ?? e.avanzar(DT, {}); assert.ok(!T.grupo.roto);
  embestir(T, 24); assert.ok(T.grupo.roto); crearDestrozos(crearTrazado('muelle'), null); assert.ok(!T.grupo.roto);
});
