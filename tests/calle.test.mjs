import { PASOS } from '../js/camino.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { crearCallejero } from '../js/callejero.js';
import { crearCarrera } from '../js/carrera.js';
import { frasesDe, leer } from '../js/charla.js';
import { BANDAS, nueva, prueba, PRUEBAS, ZONAS_MAPA } from '../js/conquista.js';
import { iguales } from '../js/economia.js';
import { crearEscuela } from '../js/escuela.js';
import { COCHES } from '../js/fisica.js';
import { ESCENAS } from '../js/historia.js';
import { CONDUCE, ESTILO_JEFE, vestirJefe } from '../js/jefes.js';
import { anfitrion, crearTrato, GESTOS, plazas, sitiosDe, TIENDAS } from '../js/lugares.js';
import { crearVolante } from '../js/mostrador.js';
import { crearTiendas } from '../js/opciones.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { aprender, crearPiloto, FIRMAS } from '../js/piloto.js';
import { FRASES } from '../js/radio.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { revisarGaraje } from '../js/garaje.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const plano = crearCallejero(), e0 = libre(), sitios = sitiosDe(plano, e0);

test('cada sitio cae en una calle, separado de los demás, y las copas, las apuestas y las tiendas tienen el suyo', () => {
  for (const s of sitios) { assert.ok(plano.en(s.x, s.z) === 1, `${s.id} no está en la calzada`); assert.ok(GESTOS[s.gesto], s.id); assert.ok(s.nombre && /^#/.test(s.color)); for (const o of sitios) if (o !== s) assert.ok(Math.hypot(o.x - s.x, o.z - s.z) > 33, `${s.id} y ${o.id}, encima`); }
  for (const id of Object.keys(TIENDAS)) assert.ok(sitios.some(s => s.id === id), id);
  assert.ok(sitios.filter(s => s.copa).length >= 1 && sitios.filter(s => s.apuesta).length === 6);
  assert.ok(new Set(sitios.map(s => s.gesto)).size >= 10, 'cada clase de sitio tiene su maniobra');
});
test('se entra haciendo la maniobra, no con pasar por encima', () => {
  const hacer = (gesto, pasos) => { const s = { id: gesto, gesto, x: 0, z: 0, rumbo: 0, ancho: 12 }, T = crearTrato(); let r = null; for (const [c, m] of pasos) r ||= T.paso(.1, { x: 0, z: 0, rumbo: 0, vel: 0, angulo: 0, derrapando: false, ...c }, [s], s, { gas: 0, freno: 0, ...m }); return r; };
  const cruza = vel => Array.from({ length: 21 }, (_, k) => [{ z: -vel + k * vel * .1, vel }, { gas: 1 }]), parado = (n, c = {}, m = {}) => Array.from({ length: n }, () => [c, m]);
  assert.ok(hacer('radar', cruza(30))); assert.equal(hacer('radar', cruza(15)), null); assert.ok(hacer('tunel', cruza(9))); assert.equal(hacer('tunel', cruza(25)), null); assert.ok(hacer('rampa', cruza(16))); assert.ok(hacer('arco', cruza(10)));
  assert.ok(hacer('parrilla', parado(20))); assert.equal(hacer('parrilla', cruza(20)), null); assert.ok(hacer('corro', parado(9, { vel: 1 }, { gas: 1, freno: 1 }))); assert.equal(hacer('corro', parado(9)), null); assert.ok(hacer('corro', parado(20))); /* en el móvil no siempre hay dos dedos libres: parar también vale, pero tarda más */ assert.equal(hacer('corro', cruza(20)), null);
  assert.equal(hacer('semaforo', parado(30)), null); assert.ok(hacer('semaforo', [...parado(15), ...parado(2, {}, { gas: 1 })])); assert.equal(hacer('cruzado', parado(30)), null); assert.ok(hacer('cruzado', parado(30, { rumbo: 1.4 })));
});
test('quien espera en cada prueba tiene coche, y no aparece encima del tuyo', () => {
  for (const s of sitios) { const q = anfitrion(s, e0), L = plazas(s); if (q) assert.ok(COCHES[CONDUCE[q].coche], `${s.id}: ${q}`); if (s.gesto === 'parrilla') for (const p of L) assert.ok(Math.hypot(p.x - s.x, p.z - s.z) > 6, s.id); }
  for (const b of Object.values(BANDAS)) { const k = b.jefe.toLowerCase(); assert.ok(FIRMAS[k] && ESTILO_JEFE[k] && FRASES.TRUCOS[k].length <= 60, k); assert.ok(vestirJefe(b.jefe, b.coche)); } assert.equal(vestirJefe('Aday', 'guirre'), null);
  for (const [k, F] of Object.entries(CONDUCE)) assert.ok(F.nombre && COCHES[F.coche], k);
});
test('quien espera no se va: ni solo, ni de un empujón, y con otra prueba al lado', () => {
  const s = sitios.find(q => q.clase === 'prueba' && plazas(q).length), qId = anfitrion(s, e0), t = trazadoPaseo('noche'), e = crearPaseo(t, { sitios, trafico: 0 }), c = e.traer(CONDUCE[qId], plazas(s)[0]), H = plazas(s)[0], d = () => Math.hypot(c.x - H.x, c.z - H.z); e.anfitrion(c, s);
  for (let T = 0; T < 20; T += .1) e.avanzar(.1, {}); assert.ok(d() < .3, 'se ha ido: ' + d()); Object.assign(c, { x: c.x + 3, z: c.z + 1, vx: 4 }); for (let T = 0; T < 12; T += .1) e.avanzar(.1, {}); assert.ok(d() < .3, 'no vuelve: ' + d());
});
test('en todos los sitios de la isla se puede hacer la maniobra, con su rival esperando', () => {
  const t = trazadoPaseo('noche'), P = t.plano, e = crearPaseo(t, { sitios, trafico: 0 }), y = e.jugador, env = a => Math.atan2(Math.sin(a), Math.cos(a)), A = { radar: [14, 29], arco: [12, 12], barrera: [12, 12], hilo: [12, 14], rampa: [12, 15], tunel: [12, 10], surtidor: [12, 9], derrape: [22, 19] };
  for (const s of sitios) {
    const sn = Math.sin(s.rumbo), co = Math.cos(s.rumbo), q = anfitrion(s, e0), L = plazas(s), c = q && L.length ? e.traer(CONDUCE[q], L[0]) : null, [lejos, v] = A[s.gesto] || [15, 7]; if (c) e.anfitrion(c, s); const Y = { x: s.x - sn * lejos, z: s.z - co * lejos };
    Object.assign(y, { ...Y, y: P.altura(Y.x, Y.z), rumbo: s.rumbo, vx: sn * v, vz: co * v, vel: v, vF: v, giroVel: 0, vb: 0, derrapando: false }); e.ir(s); e.trato.soltar(); let hecho = '', T = 0;
    for (; T < 14 && !hecho; T += 1 / 30) {
      const m = { gas: 0, freno: 0, giro: 0, mano: false }, dx = s.x - y.x, dz = s.z - y.z, a = dx * sn + dz * co, G = s.gesto, X = G === 'toque' ? c : { x: s.x + sn * Math.max(0, 9 - a), z: s.z + co * Math.max(0, 9 - a) }; m.giro = Math.max(-1, Math.min(1, -env(Math.atan2(X.x - y.x, X.z - y.z) - y.rumbo) * 2.4));
      if (A[G]) { m.gas = y.vel < v ? 1 : 0; if (G === 'derrape') { m.giro = 1; m.mano = T < .7; m.gas = .7; } } else if (G === 'toque') m.gas = y.vel < 5 ? .5 : 0; else if (G === 'corro' && a < 8) { m.gas = 1; m.freno = 1; m.giro = 0; } else if (G === 'semaforo' && e.trato.avance >= .6) m.gas = 1; else if (a > (G === 'semaforo' ? 3 : 4)) m.gas = y.vel < 6 ? .5 : 0; else if (y.vel > .8) m.freno = .8; else m.mano = true;
      e.avanzar(1 / 30, m); hecho = e.sucesos.find(o => o.tipo === 'entra')?.sitio.id || ''; e.sucesos.length = 0;
    }
    assert.equal(hecho, s.id, `${s.id} (${s.gesto}): no se puede`); if (c) e.echar(c);
  }
});
test('quien te acompaña no empuja tu coche parado y te sigue cuando arrancas', () => {
  const e = crearPaseo(trazadoPaseo(), { sitios, trafico: 0 }), y = e.jugador; for (let k = 0; k < 5; k++) e.avanzar(.1, {}); const x0 = y.x, z0 = y.z, c = e.junto({ nombre: 'Guaci', coche: 'perenquen', pintura: 'retama' });
  for (let T = 0; T < 12; T += .1) e.avanzar(.1, {}); assert.ok(Math.hypot(y.x - x0, y.z - z0) < .5, 'me ha movido'); assert.ok(Math.hypot(c.x - y.x, c.z - y.z) < 40); e.echar(c); assert.ok(!e.coches.includes(c));
});
test('con el volante se elige: hay que soltar lo que venía pulsado y mantener para aceptar', () => {
  const V = crearVolante(), paso = (n, m) => { const L = []; for (let k = 0; k < n; k++) { const q = V.paso(.05, { giro: 0, gas: 0, freno: 0, nitro: false, ...m }); if (q) L.push(q); } return L; };
  assert.deepEqual(paso(40, { gas: 1 }), [], 'el gas con el que llegas no compra nada'); paso(1, {}); assert.deepEqual(paso(4, { gas: 1 }), [], 'un toque no basta'); paso(1, {}); assert.deepEqual(paso(12, { gas: 1 }), ['acepta']); paso(1, {});
  assert.deepEqual(paso(3, { giro: 1 }), ['despues']); paso(1, {}); assert.deepEqual(paso(3, { giro: -1 }), ['antes']); paso(1, {}); assert.deepEqual(paso(5, { nitro: true }), ['apartado']); paso(1, {}); assert.deepEqual(paso(12, { freno: 1 }), ['sale']);
});
// Una partida de mentira para recorrer las tiendas enteras
function partida(dinero) {
  const e = libre(), bolsa = e.bolsa, garaje = revisarGaraje(undefined), op = { circuito: 'isla', modo: 'circuito', hora: 'noche' }; bolsa.dinero = dinero;
  const J = { op, bolsa, e, id: () => e.coche, estilo: () => garaje[e.coche], probar() {}, quedar(E) { garaje[e.coche] = E; }, mirar() {}, traer() {}, cambiar(id) { e.coche = id; }, guardar() {}, aplicar() {}, dibujo: () => '', cara: () => '', horas: { noche: { nombre: 'De noche' } }, circuitos: () => [{ id: 'isla', nombre: 'Isla', texto: 'x', donde: 'fuera' }, { id: 'cristal', nombre: 'C', texto: 'x', donde: 'ciudad' }, { id: 'costa', nombre: 'K', texto: 'x', donde: 'isla' }], zarpar() {}, ajustes: f => [f('Hora', 'hora', { noche: { nombre: 'De noche' } })], escenas: () => [] };
  return { J, e, bolsa, garaje };
}
test('en cada tienda hay algo que hacer, y nada se lleva sin pagarlo', () => {
  const viejo = globalThis.document, nodo = () => ({ style: { setProperty() {} }, append() {}, addEventListener() {}, setAttribute() {} }); globalThis.document = { createElement: nodo, activeElement: null };
  try {
    for (const dinero of [0, 1e6]) for (const nuevo of [false, true]) { const { J, bolsa } = partida(dinero); bolsa.restaurado = nuevo; const T = crearTiendas(J); for (const k of ['taller', 'pintura', 'ruedas', 'luces', 'piezas', 'coches', 'equipo', 'ferri', 'emisora']) { const L = T[k](); assert.ok(L.length, k); for (const p of L) { assert.ok(p.nombre && p.opciones.length, k); for (const o of p.opciones) assert.ok(o.id !== undefined && o.nombre && !/undefined|NaN/.test(o.nombre + (o.precio ?? '') + (o.nota ?? '')), `${k}: ${JSON.stringify(o)}`); } } }
    const { J, bolsa, e } = partida(0), T = crearTiendas(J), C = T.coches()[0], otro = C.opciones.find(o => o.id !== e.coche); assert.ok(otro.no); assert.equal(C.alAceptar(otro), false); assert.equal(bolsa.coches.length, 1);
    bolsa.dinero = 1e6; assert.notEqual(T.coches()[0].alAceptar(otro), false); assert.equal(e.coche, otro.id); assert.ok(bolsa.dinero < 1e6);
  } finally { globalThis.document = viejo; }
});
test('una clase nunca se atasca, y las escenas se leen a tiempo', () => {
  for (const k of ['llegada', 'victoria']) for (const q of frasesDe(ESCENAS[k])) assert.ok(leer(q.txt) >= 2.3 && leer(q.txt) <= 9);
  const t = crearTrazado('muelle'), elenco = Object.values(BANDAS).map((B, k) => ({ nombre: B.jefe, coche: B.coche, destreza: .90 - k * .012, arrojo: .5, mejoras: iguales(1) })), e = crearCarrera(t, { linea: crearTrazada(t), modo: 'travesia', modelo: 'alisio', mejoras: iguales(3), desde: .06, elenco }); assert.equal(e.coches.length, 7);
  const E = crearEscuela(e, { lista: ['gas', 'giro', 'freno', 'turbo', 'derrape'], plazo: 15 }); let q = '', T = 0; while (e.estado === 'cuenta') e.avanzar(1 / 60, {}); for (; T < 90 && q !== 'fin'; T += 1 / 60) { e.avanzar(1 / 60, {}); q = E.paso(1 / 60, {}, e.sucesos); e.sucesos.length = 0; } assert.equal(q, 'fin'); assert.ok(T < 80, 'sin tocar nada, la clase también acaba: ' + T);
});
test('los jefes se notan: Ubay no deja un atajo y Doramas cierra la puerta', () => {
  const B = BANDAS.bajamar, P = { elenco: [{ nombre: B.jefe, coche: B.coche, destreza: 1, arrojo: CONDUCE.doramas?.arrojo ?? .6, mejoras: iguales(3), firma: 'doramas', implacable: true }] }, t = crearTrazado('bocana'), linea = crearTrazada(t), hace = new Set();
  for (const mano of [.96, 1.00, 1.04]) /* a su ritmo Top 7: a quien va lejos no hay puerta que cerrarle */ { const pil = crearPiloto(mano); const e = crearCarrera(t, { linea, modo: 'circuito', elenco: P.elenco, vueltas: 1, modelo: P.elenco[0].coche, mejoras: P.elenco[0].mejoras, piloto: pil }); e.jugador.modelo = aprender(pil, e.jugador.modelo, linea, t); for (let T = 0; T < 120 && e.estado !== 'fin'; T += .05) { e.avanzar(.05, {}); for (const q of e.sucesos) if (q.tipo === 'firma') { assert.equal(q.coche.nombre, 'Doramas'); hace.add(q.que); } e.sucesos.length = 0; } }
  assert.ok((hace.has('cierra') || hace.has('empuja')) && !hace.has('turbo'), [...hace].join());
  assert.ok(FIRMAS.ubay.atajos && FIRMAS.nira.temple && !FIRMAS.tino.temple && FIRMAS.tino.frena > 8.5);
});
test('la página tiene todo lo que buscan los programas', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), js = ['principal', 'marcador'].map(f => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join('\n');
  for (const [, id] of js.matchAll(/\$\('#([a-zA-Z]+)[^']*'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});
test('si el coche se encaja entre dos casas, vuelve solo a la calle', () => {
  const t = trazadoPaseo('noche'), e = crearPaseo(t, { modelo: 'alisio', trafico: 0, sitio: { x: -1794, z: 328.8, rumbo: -1.96, exacto: true } }), c = e.jugador; let vuelve = false;
  for (let T = 0; T < 14 && !vuelve; T += 1 / 30) { e.avanzar(1 / 30, { gas: 1, freno: 0, giro: 0, mano: false, nitro: false }); vuelve = e.sucesos.splice(0).some(s => s.tipo === 'repuesto') || Math.hypot(c.x + 1794, c.z - 328.8) > 12; }
  assert.ok(vuelve); const q = t.plano.calleEn(c.x, c.z, t.plano.vuelta || t.plano); assert.ok(!q || q.dist < 16);
  // y parado a propósito, sin tocar los pedales, no se mueve de donde está
  const x = c.x, z = c.z; for (let T = 0; T < 3; T += 1 / 30) e.avanzar(1 / 30, { gas: 0, freno: 0, giro: 0, mano: true, nitro: false }); for (let T = 0; T < 5; T += 1 / 30) e.avanzar(1 / 30, { gas: 0, freno: 0, giro: 0, mano: true, nitro: false }); assert.ok(!e.sucesos.some(s => s.tipo === 'repuesto'));
});
