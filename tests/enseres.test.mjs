// Lo que hay a pie de calle y en el monte tiene cuerpo: se tira, se parte y vuelve a su sitio en la carrera siguiente.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCallejero } from '../js/callejero.js';
import { crearDestrozos, FUERA, QUIETA } from '../js/destruccion.js';
import { crearEnseres, ENSERES } from '../js/enseres.js';
import { avanzarCoche, crearCoche } from '../js/fisica.js';
import { trazadoPaseo } from '../js/paseo.js';
import { ESCUPE, PARTE } from '../js/roturas.js';
import { VARIANTES } from '../js/sonido.js';

const PASO = 1 / 120, P = crearCallejero(), t = trazadoPaseo();
/** Un kit de mentira con una cosa puesta */
const con = (k, x, z, g = 0) => { const y = P.altura(x, z), c = Math.cos(g), s = Math.sin(g), M = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1]), E = crearEnseres(() => ({ c: [0, .45, .3], h: [.9, .45, .28] })); return { E, L: E.alta({ M, n: 1 }, k) }; };
/** Lanza un coche contra un punto en línea recta */
function lanzar(x, z, tx, tz, vel, D, segundos = 1.6, desde = 9) {
  const c = crearCoche('guirre', t, 0, 0); c.esJugador = true; Object.assign(c, { x: x - tx * desde, z: z - tz * desde, rumbo: Math.atan2(tx, tz), vx: tx * vel, vz: tz * vel, vel }); c.y = P.altura(c.x, c.z); const S = [];
  for (let k = 0; k < segundos / PASO; k++) { avanzarCoche(c, { gas: .4, freno: 0, giro: 0 }, PASO, t); D.paso([c], PASO, (tipo, x) => S.push({ tipo, ...x })); } return { c, S };
}

test('cada cosa sabe cómo suena y suelta algo o se parte', () => {
  for (const [k, F] of Object.entries(ENSERES)) { assert.ok(VARIANTES[F.clase], k); assert.ok(F.masa > 0 && F.masa < .15, k); const n = F.tipo || k; assert.ok(ESCUPE[n] || PARTE[n] || ['horquillas', 'piedras'].includes(n), n + ' no suelta nada'); }
});

test('un banco de la acera sale por los aires y en otra carrera vuelve a estar', () => {
  const c = P.calles.find(c => !c.fuera && !c.callejon && c.largo > 120), p = P.puntoCalle(c, 60, 0), D = crearDestrozos(t, null), { E, L } = con('veladores', p.x, p.z, p.rumbo); D.enseres = E; E.estrenar(D);
  const { S } = lanzar(p.x, p.z, p.tx, p.tz, 20, D), o = L[0]; assert.ok(o.p, 'no ha tomado cuerpo'); assert.ok(S.some(s => s.tipo === 'rompe'), 'nadie lo ha oído'); assert.ok(Math.hypot(o.p.x - p.x, o.p.z - p.z) > 1.5, 'no se ha movido'); assert.ok(E.tocados.length, 'el dibujo no se entera');
  const D2 = crearDestrozos(t, null); D2.enseres = E; E.estrenar(D2); assert.equal(o.p, null);
});

test('lejos no ocupa nada, y al olvidarse deja la reja limpia', () => {
  const c = P.calles.find(c => !c.fuera && !c.callejon && c.largo > 120), p = P.puntoCalle(c, 60, 0), D = crearDestrozos(t, null), { E, L } = con('maceton', p.x, p.z); D.enseres = E; E.estrenar(D);
  E.rodear({ x: p.x + 60, z: p.z }, P, t); assert.equal(L[0].p, null); E.rodear({ x: p.x + 3, z: p.z }, P, t); assert.equal(L[0].p.estado, QUIETA); const q = L[0].p; E.baja(L); assert.equal(q.estado, FUERA);
});

test('los setos y bancos de los parques ceden, y despacio paran', () => {
  assert.ok(P.jardin.length === P.blandas.filter(b => !b.poste).length && P.jardin.length > 100); const j = P.jardin.find(j => j.que === 'seto' && [6, 3].every(d => P.en(j.x + Math.sin(j.giro) * d, j.z + Math.cos(j.giro) * d) > 1 && !(P.cerca(j.x + Math.sin(j.giro) * d, j.z + Math.cos(j.giro) * d) || []).some(b => Math.hypot(b.x - j.x - Math.sin(j.giro) * d, b.z - j.z - Math.cos(j.giro) * d) < 3))), tx = -Math.sin(j.giro), tz = -Math.cos(j.giro);
  const D = crearDestrozos(t, null), { E, L } = con('seto', j.x, j.z, j.giro); D.enseres = E; E.estrenar(D); const { c } = lanzar(j.x, j.z, tx, tz, 15, D, 1, 6); assert.ok(L[0].p.caja?.suelto, 'el seto no ha cedido'); assert.ok(c.vel > 7, 'se ha quedado clavado: ' + c.vel);
});

test('un poste de la luz cae si se va deprisa y aguanta si no', () => {
  const p = P.tendido.flat().find(p => [2, 4, 6, 8].every(d => P.afueras.borde(p.x + Math.sin(p.giro) * -d, p.z + Math.cos(p.giro) * -d) > -8 && !(P.cerca(p.x - Math.sin(p.giro) * d, p.z - Math.cos(p.giro) * d) || []).some(b => b !== p.caja && Math.hypot(b.x - p.x + Math.sin(p.giro) * d, b.z - p.z + Math.cos(p.giro) * d) < 3)) && Math.abs(P.altura(p.x - Math.sin(p.giro) * 8, p.z - Math.cos(p.giro) * 8) - p.y) < .8), tx = Math.sin(p.giro), tz = Math.cos(p.giro);
  let D = crearDestrozos(t, null); lanzar(p.x, p.z, tx, tz, 4, D, 1, 4); assert.ok(!p.caja.suelto, 'despacio no debe caer');
  D = crearDestrozos(t, null); lanzar(p.x, p.z, tx, tz, 24, D, 2.5, 6); assert.ok(p.caja.suelto && p.p.g.roto, 'no ha caído'); assert.ok(Math.abs(p.p.q[0]) + Math.abs(p.p.q[2]) > .4, 'sigue de pie');
  D = crearDestrozos(t, null); assert.ok(!p.caja.suelto && p.p.estado === QUIETA);
});

test('una viña pisada pierde el murete', () => {
  const h = P.campos.vinas.lista.flat()[8], D = crearDestrozos(t, null), { S } = lanzar(h.x, h.z, 1, 0, 14, D, 1, 4); assert.ok(D.hollados.length >= 1); assert.ok(S.some(s => s.tipo === 'rompe' && s.clase === 'piedra')); crearDestrozos(t, null); assert.ok(!h.roto);
});
