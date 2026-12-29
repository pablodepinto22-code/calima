// Los atajos: los de las ciudades suben por encima de la calle, los del campo son de tierra, y todos quedan en el mapa al pasar por ellos.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ATAJOS, CUANTOS, descubrir, hallados, lineaDe, pisando, TROFEO } from '../js/atajos.js';
import { SITIOS } from '../js/altos-sitios.js';
import { crearTrazado } from '../js/trazado.js';
import { crearCallejero } from '../js/callejero.js';
import { CIUDADES, PASOS } from '../js/ciudades.js';
import { nueva, revisar } from '../js/conquista.js';
import { comprarCoche, NO_SE_VENDE } from '../js/economia.js';
import { avanzarCoche, COCHES, crearCoche } from '../js/fisica.js';
import { trazadoPaseo } from '../js/paseo.js';

const P = crearCallejero(), t = trazadoPaseo(), PASO = 1 / 120, env = a => Math.atan2(Math.sin(a), Math.cos(a));
const poner = (x, z, rumbo, v, id = 'cernicalo') => { const c = crearCoche(id, t, 0, 0); Object.assign(c, { x, z, y: P.altura(x, z), rumbo, vx: Math.sin(rumbo) * v, vz: Math.cos(rumbo) * v }); return c; };
/** Recorre un atajo entero en un sentido, corrigiendo el rumbo como lo haría cualquiera */
function cruzar(A, ida, v = 18) {
  const n = A.n, k = i => ida ? i : n - 1 - i, c = poner(A.x[k(1)], A.z[k(1)], Math.atan2(A.x[k(4)] - A.x[k(1)], A.z[k(4)] - A.z[k(1)]), v); let alto = 0, visto = null, i = 1, golpe = 0;
  for (let T = 0; T < 30 && i < n - 3; T += PASO) {
    while (i < n - 1 && Math.hypot(A.x[k(i)] - c.x, A.z[k(i)] - c.z) < 7) i++; const g = env(Math.atan2(A.x[k(i)] - c.x, A.z[k(i)] - c.z) - c.rumbo); avanzarCoche(c, { giro: Math.max(-1, Math.min(1, -g * 3)), gas: c.vel < v ? 1 : 0, freno: c.vel > v + 3 ? .5 : 0, firme: true }, PASO, t);
    alto = Math.max(alto, Math.abs(c.y - P.altura(c.x, c.z))); golpe = Math.max(golpe, c.golpe || 0); visto ||= pisando(P, c);
  }
  return { llega: i >= n - 3, alto, visto, golpe };
}

test('hay 43 atajos, y los de ciudad son 25 sitios distintos: unos por encima de la calle y otros por debajo', () => {
  assert.equal(CUANTOS, 43); assert.equal(CUANTOS, new Set(Object.values(ATAJOS).map(a => a.nombre)).size); for (const C of CIUDADES) assert.ok(P.altos.lista.filter(A => A.ciudad === C.id).length >= 4, C.id);
  const sitios = Object.values(PASOS).map(p => p.sitio); assert.equal(new Set(sitios).size, 25, 'no hay dos sitios iguales'); for (const s of sitios) assert.equal(typeof SITIOS[s]?.hace, 'function', s); assert.equal(sitios.filter(s => s.startsWith('metro')).length, 3, 'tres estaciones');
  let suben = 0, bajan = 0; for (const A of P.altos.lista) { let a = 0, b = 0; for (let i = 0; i < A.n; i++) { a = Math.max(a, A.y[i] - A.suelo[i]); b = Math.min(b, A.y[i] - A.suelo[i]); } assert.ok(a > 3.5 || b < -5, `${A.nombre}: ${a.toFixed(1)} / ${b.toFixed(1)} m`); if (a > 3.5) suben++; if (b < -5) bajan++; } assert.ok(suben >= 19 && bajan >= 5, `${suben} suben, ${bajan} bajan`);
  assert.equal(new Set(Object.values(PASOS).map(p => p.perfil)).size, 25, 'no hay dos perfiles iguales');
});
test('todos se cruzan en los dos sentidos por su sitio, y al pasar se descubren', () => {
  for (const A of P.altos.lista) for (const ida of [true, false]) { const R = cruzar(A, ida); assert.ok(R.llega, `${A.nombre} ${ida ? 'de ida' : 'de vuelta'}: no llega`); assert.ok(R.alto > 3.3, `${A.nombre}: solo se separa ${R.alto.toFixed(1)} m`); assert.ok(R.golpe < 9, `${A.nombre}: choca con ${R.golpe.toFixed(1)}`); assert.equal(R.visto, A.id); }
});
test('subido a un atajo, el coche no tiembla', () => {
  for (const A of P.altos.lista) { const c = poner(A.x[1], A.z[1], Math.atan2(A.tx[1], A.tz[1]), 12), L = []; let i = 1; for (let T = 0; T < 40 && i < A.n - 3; T += PASO) { while (i < A.n - 1 && Math.hypot(A.x[i] - c.x, A.z[i] - c.z) < 7) i++; avanzarCoche(c, { giro: Math.max(-1, Math.min(1, -env(Math.atan2(A.x[i] - c.x, A.z[i] - c.z) - c.rumbo) * 3)), gas: c.vel < 12 ? .7 : 0, firme: true }, PASO, t); if (c.tabla === A) L.push(c.cabeceo); }
    // Lo que se aparta el morro de su propia media en un tercio de segundo: eso es lo que se ve como temblor
    const M = 20; let e = 0, k = 0; for (let q = M; q < L.length - M; q++) { let m = 0; for (let j = -M; j <= M; j++) m += L[q + j]; e += (L[q] - m / (2 * M + 1)) ** 2; k++; } const g = Math.sqrt(e / k) * 180 / Math.PI; assert.ok(g < .25, `${A.nombre}: ${g.toFixed(2)}°`); }
});
test('por la calle de debajo se pasa sin tocar el tablero y sin descubrir nada', () => {
  for (const A of P.altos.lista) for (const { s } of A.cruces) { const x = A.lee(A.x, s), z = A.lee(A.z, s), q = P.calleEn(x, z, {}), c = poner(x - q.tx * 16, z - q.tz * 16, Math.atan2(q.tx, q.tz), 18); let m = 0; for (let T = 0; T < 1.6; T += PASO) { avanzarCoche(c, { gas: .6, firme: true }, PASO, t); m = Math.max(m, c.y - P.altura(c.x, c.z)); assert.equal(pisando(P, c), null); } assert.ok(m < 2 && c.vel > 9, `${A.nombre}: ${m.toFixed(1)} m, ${c.vel.toFixed(0)} m/s`); }
});
test('las pistas de tierra también se descubren, y solo si se recorren', () => {
  for (const c of P.calles.filter(q => q.tierra)) { const L = c.P, m = L[L.length >> 1], v = pisando(P, { x: m[0], z: m[1], tabla: null }); assert.equal(v, c.via, c.via); assert.equal(pisando(P, { x: L[2][0], z: L[2][1], tabla: null }), null, `${c.via}: basta con asomarse`); }
});
test('lo descubierto se guarda, se dibuja y al completar los 43 llega un coche que no se vende', () => {
  const e = nueva(), ids = Object.keys(ATAJOS); assert.deepEqual(e.atajos, []); assert.equal(descubrir(e, 'no-existe'), null); const uno = descubrir(e, ids[0]); assert.deepEqual([uno.n, uno.faltan, uno.trofeo], [1, 42, false]); assert.equal(descubrir(e, ids[0]), null, 'el mismo no cuenta dos veces');
  for (const id of ids) assert.ok(lineaDe(P, id).length > 3, `${id} no se puede dibujar`); assert.deepEqual(hallados(['cristal', 'cristal', 'x', 3, null]), ['cristal']); assert.deepEqual(hallados('nada'), []);
  assert.ok(NO_SE_VENDE.includes(TROFEO.coche) && COCHES[TROFEO.coche]); e.bolsa.dinero = 1e6; assert.ok(!comprarCoche(e.bolsa, TROFEO.coche)); let fin = null; for (const id of ids.slice(1)) { assert.ok(!e.bolsa.coches.includes(TROFEO.coche)); fin = descubrir(e, id); } assert.ok(fin.trofeo && e.bolsa.coches.includes(TROFEO.coche));
  const f = revisar(JSON.parse(JSON.stringify(e))); assert.deepEqual(f.atajos, e.atajos); assert.ok(f.bolsa.coches.includes(TROFEO.coche));
});
test('ningún muro de un paso elevado se mete en la calzada que cruza', () => {
  for (const id of ['flores', 'tejados', 'escaleras', 'cristal']) { const t = crearTrazado(id), P = t.plano; for (let i = 0; i < t.n; i++) for (const l of [-1, 1]) for (const e of [.6, 1.4]) { const d = l * (t.ancho[i] / 2 - e), x = t.x[i] - t.tz[i] * d, z = t.z[i] + t.tx[i] * d, y = P.altura(x, z);
    for (const b of P.cerca(x, z) || []) { if (!b.tab || y + 1.2 < b.ya || y > b.yb - .3) continue; const dx = x - b.x, dz = z - b.z; assert.ok(Math.abs(dx * b.c - dz * b.s) > b.hx || Math.abs(dx * b.s + dz * b.c) > b.hz, `${id}, metro ${Math.round(i * t.paso)}`); } } }
});
