// La isla viva: reclutas, apuestas, fama y persecuciones, rivales que aprenden y las vueltas siguientes
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALIADOS, aliadosDe, BANDAS, campeon, nueva, observar, otraRonda, ponerRonda, prueba, PRUEBAS, resolver, revisar, ROLES, socio, tenienteDe, terminada, tratar, ZONAS_MAPA, mandaDe } from '../js/conquista.js';
import { ESCALERA, PELDANOS } from '../js/escalera.js';
import { APRENDE, crearOjo, MANIAS, sabe } from '../js/manias.js';
import { apuestas, pagar } from '../js/apuestas.js';
import { INICIAL, NIVELES, nuevaBolsa, revisarBolsa } from '../js/economia.js';
import { botin, crearPersecucion, extra, grado, GRADOS, multa, partes, sonar } from '../js/fama.js';
import { crearVida, DICHOS } from '../js/vida.js';
import { crearCarrera } from '../js/carrera.js';
import { crearTrazado, crearTrazada } from '../js/trazado.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { sitiosDe } from '../js/lugares.js';
import { CONDUCE } from '../js/jefes.js';
import { nuevosMandos, perseguir } from '../js/perseguir.js';
import { nuevaHistoria, pendientes } from '../js/historia.js';

const tomar = (e, z, trato) => { for (const q of ZONAS_MAPA[z].pruebas) e.hechas[q.id] = 1; e.mias.push(z); if (trato) tratar(e, z, trato); }, conquistar = e => { for (const z in ZONAS_MAPA) tomar(e, z, 'perdon'); for (const b in BANDAS) { e.caras.push(b); e.rendidas.push(b); e.hechas['final.' + b] = 1; } e.hechas.vuelta = 1; };

test('un teniente perdonado puede correr contigo, y si le cobras, no', () => {
  const e = nueva(); tomar(e, 'flores', 'perdon'); tomar(e, 'mirador', 'cobro'); const a = tenienteDe('flores').id, b = tenienteDe('mirador').id, L = aliadosDe(e); assert.ok(L.includes('guaci') && L.includes(a) && !L.includes(b));
  e.aliado = a; const P = prueba(e, ZONAS_MAPA.cristal.pruebas.find(q => q.modo === 'circuito')?.id || 'cristal.1'); if (P.aliado) assert.equal(P.aliado.nombre, PELDANOS[a].nombre); assert.equal(revisar(JSON.parse(JSON.stringify(e))).aliado, a);
  for (const z in ZONAS_MAPA) { const S = socio(tenienteDe(z).id); assert.ok(ROLES[S.rol] && S.destreza < 1 && S.coche !== S.otro, z); } assert.equal(new Set(Object.keys(ZONAS_MAPA).map(z => socio(tenienteDe(z).id).rol)).size, Object.keys(ROLES).length);
});
test('quien corre contigo nunca sale también de rival', () => {
  for (let n = 1; n < 4; n++) { ponerRonda(n); const e = nueva(); e.ronda = n; for (const z in ZONAS_MAPA) e.tratos[z] = 'perdon'; for (const a of aliadosDe(e)) { e.aliado = a; for (const id in PRUEBAS) { const P = prueba(e, id); if (P.aliado) assert.ok(!P.elenco.some(q => q.nombre === P.aliado.nombre), `${id} ${a}`); } } } ponerRonda(1);
});
test('cada pareja hace lo suyo: el abrepuertas frena a quien llevas delante y el manitas arregla la chapa', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t), corre = rol => { const c = crearCarrera(t, { modo: 'circuito', linea, modelo: 'guirre', elenco: [1, 2, 3].map(k => ({ nombre: 'R' + k, coche: 'guirre', destreza: .9 })), aliado: { ...ALIADOS.guaci, rol }, vueltas: 2 }); for (let i = 0; i < 60 * 8; i++) c.avanzar(1 / 60, { gas: 1 }); return c; };
  const m = corre('manitas'); m.jugador.dano.total = .6; m.jugador.dano.zonas = [.6, 0, 0, 0]; m.jugador.nitro = .1; m.apoyo.carga = 1; m.avanzar(1 / 60, { gas: 1, equipo: true }); assert.ok(m.jugador.dano.total < .3); for (let i = 0; i < 120; i++) m.avanzar(1 / 60, { gas: 0 }); assert.ok(m.jugador.nitro > .15);
  const a = corre('ariete'); a.apoyo.carga = 1; a.avanzar(1 / 60, { gas: 1, equipo: true }); assert.ok(a.apoyo.activo > 0); for (let i = 0; i < 200; i++) a.avanzar(1 / 60, { gas: 1 });
});
test('una banda aprende si repites dos veces seguidas, y lo olvida si cambias', () => {
  const e = nueva(); assert.deepEqual(observar(e, 'risco', { atajo: true, salida: false, golpe: false }), []); assert.deepEqual(observar(e, 'risco', { atajo: true, salida: false, golpe: false }), ['atajo']); assert.deepEqual(sabe(e.manias, 'risco'), ['atajo']); assert.deepEqual(sabe(e.manias, 'picon'), []);
  const P = prueba(e, 'flores.1'); assert.ok(P.elenco.slice(0, 3).every(q => q.aprendido.includes('atajo')) && !P.elenco[4]?.aprendido); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))).manias, e.manias);
  observar(e, 'risco', { atajo: false, salida: false, golpe: false }); assert.deepEqual(sabe(e.manias, 'risco'), []); assert.ok(APRENDE < 1); for (const k in MANIAS) assert.ok(MANIAS[k].nota && MANIAS[k].aviso);
});
test('el ojo ve el turbo de la salida', () => { const c = { jugador: { usandoNitro: true }, coches: [{}, {}], t: { atajos: [] }, estado: 'carrera', tiempo: 1 }, o = crearOjo(c); for (let i = 0; i < 60; i++) o.paso(1 / 60, []); assert.deepEqual(o.visto(), { salida: true, golpe: false }); });
test('se apuesta dinero, una mejora o el coche, y el coche perdido vuelve al ganar', () => {
  const e = nueva(); e.bolsa.dinero = 3000; let L = apuestas(e.bolsa, INICIAL, 'guirre', 1200); assert.ok(L.find(a => a.id === 'coche').no, 'el de Candelaria no se apuesta'); assert.ok(L.find(a => a.id === 'pieza').no); assert.equal(L[0].no, undefined);
  const D = L.find(a => a.id === 'dinero'); pagar(e, D, 'flores', true); assert.equal(e.bolsa.dinero, 4200); pagar(e, D, 'flores', false); assert.equal(e.bolsa.dinero, 3000);
  e.bolsa.coches.push('guirre'); e.coche = 'guirre'; e.bolsa.mejoras.guirre = { motor: 2 }; L = apuestas(e.bolsa, 'guirre', 'malpais', 1200); const M = L.find(a => a.id === 'pieza'); assert.ok(!M.no); pagar(e, M, 'flores', false); assert.equal(e.bolsa.mejoras.guirre.motor, 1);
  L = apuestas(e.bolsa, 'guirre', 'malpais', 1200); const K = L.find(a => a.id === 'coche'); assert.ok(!K.no, K.no); pagar(e, K, 'flores', false); assert.ok(!e.bolsa.coches.includes('guirre') && e.coche === INICIAL); const B = revisarBolsa(JSON.parse(JSON.stringify(e.bolsa))); assert.equal(B.fuera.guirre.zona, 'flores'); assert.equal(B.fuera.guirre.mejoras.motor, 1);
  pagar(e, L[0], 'mirador', true); assert.ok(!e.bolsa.coches.includes('guirre')); pagar(e, null, 'flores', true); assert.ok(e.bolsa.coches.includes('guirre') && e.bolsa.mejoras.guirre.motor === 1 && !e.bolsa.fuera.guirre);
  e.coche = 'guirre'; pagar(e, apuestas(e.bolsa, 'guirre', 'malpais', 1200).find(a => a.id === 'coche'), 'flores', true); assert.ok(e.bolsa.coches.includes('malpais')); for (const k of Object.keys(e.bolsa.mejoras.guirre)) assert.ok(e.bolsa.mejoras.guirre[k] <= NIVELES); assert.equal(nuevaBolsa().fuera, undefined);
});
test('la fama sube por grados, paga más y tiene tope', () => {
  const e = nueva(); assert.equal(grado(0), 0); assert.equal(sonar(e, GRADOS[1] + .01), 1); assert.equal(extra(e), 1.15); sonar(e, 5); assert.equal(e.fama, 1); assert.equal(grado(e.fama), 3); assert.deepEqual(partes(1), [1, 1, 1]); e.bolsa.dinero = 100; assert.ok(multa(e) <= 100); assert.ok(botin(3, 60) > botin(1, 60)); assert.equal(revisar({ v: 2, fama: 'x' }).fama, 0);
});
test('una persecución acaba parado junto a la patrulla o lejos de todas', () => {
  let Q = crearPersecucion(1), r = null, n = 0; while (!r && n++ < 6000) r = Q.paso(1 / 60, 0, 5, true); assert.equal(r, 'pillado'); assert.ok(n < 60 * 4); Q = crearPersecucion(1); r = null; n = 0; while (!r && n++ < 6000) r = Q.paso(1 / 60, 30, 200, false); assert.equal(r, 'escapa'); assert.ok(n > 60 * 9); Q = crearPersecucion(1); for (let i = 0; i < 1200; i++) assert.equal(Q.paso(1 / 60, 25, 20, true), null);
});

// Una calle de verdad con alguien conduciendo por ella
const T = trazadoPaseo(), P = T.plano;
function calle(e, x, z) {
  const q = P.calleLejos(x, z, {}), L = sitiosDe(P, e), C = crearPaseo(T, { modelo: 'guirre', sitio: { x: q.x, z: q.z, rumbo: Math.atan2(q.tx, q.tz) }, sitios: L, trafico: 3 }), avisos = []; let s = 9; const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
  const V = crearVida({ carrera: C, e, plano: P, azar, traer: async (quien, papel, m) => C.aparecer(quien.ronda ? quien : CONDUCE[quien], papel, m), irse: c => C.echar(c), papel: C.encargar, decir: q => { assert.ok(q.quien && q.txt && !/\{p\}/.test(q.txt), q.txt); }, avisar: x => avisos.push(x), contar: () => {}, rumbo: d => C.ir(d), alCambiar: () => {}, fallo: q => { throw q; } });
  const g = { mandos: nuevosMandos() }, meta = L.find(o => o.clase === 'tienda' && Math.hypot(o.x - q.x, o.z - q.z) > 400); return { C, V, avisos, paso(tope, extra = {}) { const M = { ...perseguir(P, g, C.jugador, C.destino || meta, 1 / 60, { tope }), nitro: false, ...extra }; C.avanzar(1 / 60, M); V.paso(1 / 60, C.sucesos.splice(0), M, false); } };
}
const famoso = () => { const e = nueva(); tomar(e, 'flores', 'cobro'); tomar(e, 'mirador', 'perdon'); e.rendidas.push('risco'); e.fama = .5; e.bolsa.dinero = 5000; return e; };
test('la Ronda te alcanza si te paras y te multa', async () => {
  const e = famoso(), K = calle(e, 200, -150); for (let i = 0; i < 400; i++) K.paso(18); await K.V.saleRonda(); assert.ok(K.V.caza && K.V.ocupada); let n = 0; while (K.V.caza && n++ < 60 * 60) { const M = { gas: 0, freno: K.C.jugador.vel > .3 ? 1 : 0, giro: 0 }; K.C.avanzar(1 / 60, M); K.V.paso(1 / 60, K.C.sucesos.splice(0), M, false); } assert.ok(!K.V.caza, 'sigue la persecución'); assert.ok(e.bolsa.dinero < 5000 && e.fama < .2); assert.ok(!K.C.gente.length);
});
test('un reto se acepta con el turbo, se corre hasta un sitio y acaba', async () => {
  const e = famoso(), K = calle(e, 200, -150); for (let i = 0; i < 300; i++) K.paso(18); assert.ok(await K.V.empezar('reto')); for (let i = 0; i < 90; i++) K.paso(18); K.paso(18, { nitro: true }); let n = 0; while (K.V.lance && n++ < 60 * 130) K.paso(34); assert.ok(!K.V.lance); assert.notEqual(e.bolsa.dinero, 5000); assert.match(K.avisos.at(-1), /Ganas a|Gana /);
});
test('quien cobraste viene a por ti y quien perdonaste te echa una mano', async () => {
  const e = famoso(), K = calle(e, -1100, 60); for (let i = 0; i < 300; i++) K.paso(20); assert.ok(await K.V.empezar('asalto')); assert.equal(K.V.lance.quien, tenienteDe('flores').id); let n = 0; while (K.V.lance && n++ < 60 * 40) K.paso(28); assert.ok(!K.V.lance);
  e.fama = .5; assert.ok(await K.V.empezar('visita', null, 'ronda')); n = 0; while (K.V.lance && n++ < 60 * 15) K.paso(20); assert.ok(e.fama < .35); for (const k in DICHOS) assert.ok(DICHOS[k].every(x => x.length < 90), k);
});
test('durante la guía no pasa nada de esto', () => { const e = nueva(), K = calle(e, 200, -150); e.fama = 1; let pide = 0; const V = crearVida({ carrera: K.C, e, plano: P, traer: async () => { pide++; return null; }, irse() {}, decir() {}, avisar() {}, rumbo() {}, alCambiar() {} }); for (let i = 0; i < 9000; i++) V.paso(1 / 60, [{ tipo: 'rompe', coche: K.C.jugador, piezas: 3 }], {}, true); assert.equal(pide, 0); });
test('la guía del mapa nunca manda por un pasaje tapiado', () => { for (const c of P.calles) if (c.tapias?.length) { const a = c.P[0], b = c.P[c.P.length - 1], L = P.camino(a[0] - 40, a[1] - 40, b[0] + 40, b[1] + 40); const m = c.P[Math.floor(c.P.length / 2)]; const dentro = P.calleEn(a[0] - 40, a[1] - 40, {})?.calle === c || P.calleEn(b[0] + 40, b[1] + 40, {})?.calle === c; if (!dentro) assert.ok(!L.some(q => q[0] === m[0] && q[1] === m[1]), c.id); } });

test('al ganar la Vuelta se puede empezar otra: gente nueva, todo por ganar y lo tuyo, tuyo', () => {
  const e = nueva(5); assert.equal(otraRonda(e), false); conquistar(e); assert.ok(campeon(e) && terminada(e)); e.bolsa.dinero = 7777; e.bolsa.coches.push('malpais'); e.atajos = ['cristal']; e.fama = .8; const antes = Object.keys(ZONAS_MAPA).map(z => tenienteDe(z).id), P1 = prueba(nueva(5), 'cristal.1');
  assert.equal(otraRonda(e), true); assert.equal(e.ronda, 2); assert.equal(e.mias.length + e.rendidas.length + Object.keys(e.hechas).length, 0); assert.ok(e.bolsa.dinero === 7777 && e.bolsa.coches.includes('malpais') && e.atajos.length === 1 && e.fama === 0); const ahora = Object.keys(ZONAS_MAPA).map(z => tenienteDe(z).id); assert.ok(ahora.every((q, i) => q !== antes[i])); assert.equal(new Set(ahora).size, 18);
  const P2 = prueba(e, 'cristal.1'); assert.ok(P2.elenco[0].destreza > P1.elenco[0].destreza && P2.bote > P1.bote); const g = JSON.parse(JSON.stringify(e)); ponerRonda(1); const r = revisar(g); assert.equal(r.ronda, 2); assert.equal(tenienteDe(Object.keys(ZONAS_MAPA)[0]).id, ahora[0]); assert.deepEqual(pendientes(nuevaHistoria(), r, 'menu'), ['ronda']); ponerRonda(1); assert.equal(tenienteDe(Object.keys(ZONAS_MAPA)[0]).id, antes[0]);
});
test('en la segunda vuelta también se cuenta bien cada victoria y cada derrota', async () => {
  globalThis.document ??= { createElement: () => ({ style: {}, classList: { add() {} }, append() {}, getContext: () => null }) }; const { contar } = await import('../js/mapa-isla.js');
  for (const gana of [true, false]) { const e = nueva(5); conquistar(e); otraRonda(e); const ids = [...Object.keys(PRUEBAS), ...Object.keys(BANDAS).flatMap(b => ['cara:' + b, 'duelo:' + b]), 'vuelta']; for (const id of ids) for (const f of contar(e, resolver(e, prueba(e, id), { puesto: gana ? 1 : 6, gana }))) assert.ok(typeof f.txt === 'string' && !/undefined|NaN|null/.test(f.txt), `${id}: ${f.txt}`); } ponerRonda(1);
});
test('en cualquier vuelta cada territorio tiene teniente y un oficio de cada', () => {
  for (let n = 1; n < 9; n++) { ponerRonda(n); const L = new Set(); for (const z in ZONAS_MAPA) { const E = ESCALERA[z]; L.add(E.teniente.id); assert.ok(E.teniente.perdon && E.teniente.cobro && E.teniente.consejo && E.teniente.prueba === mandaDe(z), `${n} ${z}`); assert.equal(new Set(E.suyos.map(q => q.oficio)).size, 3); for (const q of E.suyos) { L.add(q.id); assert.ok(q.pulla && q.cae && !q.manda); assert.equal(PELDANOS[q.id].zona, z); } } assert.equal(L.size, 72); } ponerRonda(1);
});
