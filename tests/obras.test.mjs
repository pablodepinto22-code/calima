// Lo que se levanta al borde de la calle existe de verdad: se cae si es ligero y para el coche si es macizo.
import { PASOS } from '../js/camino.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCallejero } from '../js/callejero.js';
import { crearCarrera } from '../js/carrera.js';
import { crearDestrozos } from '../js/destruccion.js';
import { avanzarCoche, crearCoche } from '../js/fisica.js';
import { nueva } from '../js/conquista.js';
import { sitiosDe } from '../js/lugares.js';
import { arcosDeLuz, arcosDePrueba, farolillos, hitosDe, obrasDe, portico } from '../js/obras.js';
import { obraDe } from '../js/sitios-formas.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { crearTrazado } from '../js/trazado.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const P = crearCallejero(), DT = 1 / 120, subida = q => 1 - 2 * (q[0] * q[0] + q[2] * q[2]);
// Un coche que solo embiste: a `v` m/s contra una pieza, durante `s` segundos
function embiste(E, p, g, v = 24, s = 6) {
  const D = 9, c = { x: p.x0 - Math.sin(g) * D, z: p.z0 - Math.cos(g) * D, rumbo: g, vx: Math.sin(g) * v, vz: Math.cos(g) * v, vel: v, golpe: 0, esJugador: true, enSuelo: true, modelo: { largo: 4.4, semi: .95, alto: 1.2, masa: 1300 } }; c.y = P.altura(c.x, c.z);
  for (let t = 0; t < s; t += DT) { if (t < 2) { c.x += c.vx * DT; c.z += c.vz * DT; } else c.vel = c.vx = c.vz = 0; c.y = P.altura(c.x, c.z); E.paso([c], DT, () => {}); c.vel = Math.hypot(c.vx, c.vz); } return c;
}
const enElSuelo = p => { const h = p.y - P.altura(p.x, p.z); return h < 2.2; };

test('los arcos de luz de cada ciudad se vienen abajo al tocar un poste, y no paran en seco', () => {
  const E = crearDestrozos({ plano: P }, null), vistos = new Set();
  for (const A of arcosDeLuz(P)) { if (vistos.has(A.c.barrio)) continue; vistos.add(A.c.barrio); const p = A.postes[1], n = E.cuenta, v = embiste(E, p, A.giro); assert.ok(A.grupo.roto, A.c.barrio); assert.ok(E.cuenta > n); assert.ok(Math.abs(subida(p.q)) < .5, 'el poste acaba tumbado'); for (const q of A.viga) assert.ok(enElSuelo(q), `${A.c.barrio}: la viga cae`); void v; }
  assert.ok(vistos.size >= 5, [...vistos].join());
  const c = crearDestrozos({ plano: P }, null), A = arcosDeLuz(P).find(a => a.c.barrio === 'hangares'), q = embiste(c, A.postes[1], A.giro, 30, .8); assert.ok(q.vel > 24, `sigue rodando: ${q.vel.toFixed(1)}`);
});

test('los hitos vuelan sin frenar ni dar turbo', () => {
  const E = crearDestrozos({ plano: P }, null), H = hitosDe(P), h = H[300], c = embiste(E, h.p, h.rumbo, 30, .8); assert.ok(h.p.g.roto); assert.ok(c.vel > 29); assert.equal(E.cuenta, 0); assert.equal(E.racha.n, 0); assert.ok(H.length > 1500);
  assert.ok(H.every(q => P.en(q.x, q.z) === 4), 'todos los hitos deben ir fuera de calzada, acera y atajos');
});

test('el pórtico de salida, los farolillos y los arcos de radares y puertas caen, y en otra carrera vuelven a estar', () => {
  const t = crearTrazado('cristal'); let E = crearDestrozos(t, null); const A = portico(t), F = farolillos(t); assert.ok(F.length >= 2); for (const G of [A.grupo, F[0].p.g]) assert.ok(E.sueltas.includes(G.piezas[0]));
  embiste(E, A.postes[1], A.giro); assert.ok(A.grupo.roto); assert.ok(A.viga.every(enElSuelo)); embiste(E, F[0].p, Math.atan2(F[0].a.tx[F[0].a.entra], F[0].a.tz[F[0].a.entra])); assert.ok(F[0].p.g.roto);
  E = crearDestrozos(t, null); for (const G of obrasDe(t)) { assert.equal(G.roto, false); for (const p of G.piezas) assert.deepEqual([p.x, p.y, p.z, p.estado], [p.x0, p.y0, p.z0, 0]); }
  for (const modo of ['radares', 'puertas']) { const e = crearCarrera(t, { modo, modelo: 'guirre' }), S = e.radares || e.puertas; if (!S) continue; const L = arcosDePrueba(S); assert.equal(L.filter(Boolean).length, S.length - 1); assert.ok(L.filter(Boolean).every(a => e.destrozos.sueltas.includes(a.viga[0]))); const a = L[0]; embiste(e.destrozos, a.postes[-1], Math.atan2(S[0].tx, S[0].tz)); assert.ok(a.grupo.roto, modo); }
});

test('lo de cada sitio de la calle: cada caja a la altura del coche es de una pieza o es maciza', () => {
  const L = sitiosDe(P, libre()), vistos = new Set(); for (const s of L) { const k = s.tienda || s.gesto; if (vistos.has(k)) continue; vistos.add(k); const { o, partes } = obraDe(s), suyas = new Set(partes.flatMap(p => p.tramos.map(q => q.join()))); for (const q of o.cajas) if (q.y1 > .4 && q.y0 < 1.2) assert.ok(suyas.has([q.a, q.b].join()), k); assert.ok(partes.every(p => p.maciza || p.w * p.l < 60)); }
  assert.ok(vistos.size >= 12, [...vistos].join());
});

test('en la calle, un arco derribado vuelve a su sitio cuando te alejas, y los postes de una tienda paran el coche', () => {
  const L = sitiosDe(P, libre()), t = trazadoPaseo(), e = crearPaseo(t, { sitios: L, trafico: 0 }), s = L.find(q => q.gesto === 'arco'), p = obraDe(s).partes.find(q => q.p && !q.viga).p, yo = e.jugador;
  embiste(e.destrozos, p, s.rumbo); assert.ok(p.g.roto); yo.x = s.x + 900; yo.z = s.z; for (let i = 0; i < 80; i++) e.avanzar(1 / 60, {}); assert.equal(p.g.roto, false); assert.equal(p.x, p.x0);
  const T = L.find(q => q.tienda === 'taller'), hay = t.cerca(T.x, T.z) || []; assert.ok(hay.length >= 3, 'toldo macizo');
  const b = hay.find(q => Math.max(q.hx, q.hz) < .3), sn = Math.sin(T.rumbo), co = Math.cos(T.rumbo), c = crearCoche('guirre', t, 0, 0); Object.assign(c, { x: b.x + co * 6, z: b.z - sn * 6, rumbo: Math.atan2(-co, sn), vx: -co * 16, vz: sn * 16 }); c.y = P.altura(c.x, c.z); let g = 0; for (let i = 0; i < 120; i++) { avanzarCoche(c, { gas: 0, freno: 0, giro: 0 }, DT, t, false); g = Math.max(g, c.golpe); } assert.ok(g > 5, 'el poste del toldo aguanta');
});

test('las rocas grandes junto a la carretera son macizas', () => {
  const L = P.rocas.filter(q => q.e < 26 && q.T > .9 && !(P.cerca(q.x, q.z) || []).some(b => !b.roca && Math.hypot(b.x - q.x, b.z - q.z) < 9)); assert.ok(L.length > 20); const t = trazadoPaseo(), q = L[0], D = 14, c = crearCoche('guirre', t, 0, 0); Object.assign(c, { x: q.x - D, z: q.z, y: P.altura(q.x - D, q.z), rumbo: Math.PI / 2, vx: 20, vz: 0 }); let choca = false;
  for (let i = 0; i < 180; i++) { avanzarCoche(c, { gas: 0, freno: 0, giro: 0 }, DT, t, false); if (c.golpe > 3) choca = true; assert.ok(Math.hypot(c.x - q.x, c.z - q.z) > q.T * .5, 'no la atraviesa'); } assert.ok(choca);
});

test('en todas las tiendas y pruebas se entra y se sale conduciendo por el carril, sin tocar nada', () => {
  const L = sitiosDe(P, libre()), t = trazadoPaseo(), e = crearPaseo(t, { sitios: L, trafico: 0 }); assert.ok(e);
  for (const s of L) { const sn = Math.sin(s.rumbo), co = Math.cos(s.rumbo), c = crearCoche('guirre', t, 0, 0); Object.assign(c, { x: s.x - sn * 14, z: s.z - co * 14, rumbo: s.rumbo, vx: sn * 12, vz: co * 12 }); c.y = P.altura(c.x, c.z); let d = 0; const antes = e.destrozos.sueltas.filter(p => p.g.roto).length;
    for (let i = 0; i < 260; i++) { avanzarCoche(c, { gas: .3, freno: 0, giro: 0 }, DT, t, false); if (s.clase === 'tienda') e.destrozos.paso([c], DT, () => {}); assert.ok(!(c.golpe > 1), `${s.id}: choca a ${d.toFixed(1)} m`); d = (c.x - s.x) * sn + (c.z - s.z) * co; }
    assert.ok(d > 8, `${s.id}: se queda a ${d.toFixed(1)} m`); if (s.clase === 'tienda') assert.equal(e.destrozos.sueltas.filter(p => p.g.roto).length, antes, `${s.id}: rompe algo al entrar`); }
});
