// La isla viva: reclutas, apuestas, encuentros, rivales que aprenden y las vueltas siguientes
import { PASOS } from '../js/camino.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALIADOS, aliadosDe, nueva, observar, prueba, PRUEBAS, revisar, ROLES, socio, ZONAS_MAPA } from '../js/conquista.js';
import { ESCALERA, PELDANOS } from '../js/escalera.js';
import { APRENDE, crearOjo, MANIAS, sabe } from '../js/manias.js';
import { crearVida, DICHOS } from '../js/vida.js';
import { crearCarrera } from '../js/carrera.js';
import { crearTrazado, crearTrazada } from '../js/trazado.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { sitiosDe } from '../js/lugares.js';
import { CONDUCE } from '../js/jefes.js';
import { nuevosMandos, perseguir } from '../js/perseguir.js';

import { ficharPiloto } from '../js/banda.js';
import { CORREDORES } from '../js/ranking.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const tenienteDe = z => ESCALERA[z].teniente;

test('un piloto fichado para tu banda puede correr contigo y se guarda en la partida', () => {
  const e = libre(); const a = tenienteDe('flores').id, b = tenienteDe('mirador').id;
  ficharPiloto(e, a);
  const L = aliadosDe(e); assert.ok(L.includes('polvo') && L.includes(a) && !L.includes(b));
  e.aliado = a; const P = prueba(e, ZONAS_MAPA.cristal.pruebas.find(q => q.modo === 'circuito')?.id || 'cristal.1'); if (P.aliado) assert.equal(P.aliado.nombre, PELDANOS[a].nombre); assert.equal(revisar(JSON.parse(JSON.stringify(e))).aliado, a);
  for (const z in ZONAS_MAPA) { const S = socio(tenienteDe(z).id); assert.ok(ROLES[S.rol] && S.destreza >= .88 && S.destreza <= 1.1 && S.coche !== S.otro, z); } assert.equal(new Set(Object.keys(ZONAS_MAPA).map(z => socio(tenienteDe(z).id).rol)).size, Object.keys(ROLES).length);
});
test('quien corre contigo nunca sale también de rival', () => {
  const e = libre(); for (const c of CORREDORES.slice(-30, -24)) ficharPiloto(e, c.id); for (const a of aliadosDe(e)) { e.aliado = a; for (const id of [...Object.keys(PRUEBAS), 'copa:100']) { const P = prueba(e, id); if (P.aliado) assert.ok(!P.elenco.some(q => q.nombre === P.aliado.nombre), `${id} ${a}`); } }
});
test('cada pareja hace lo suyo: el abrepuertas frena a quien llevas delante y el manitas arregla la chapa', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t), corre = rol => { const c = crearCarrera(t, { modo: 'circuito', linea, modelo: 'guirre', elenco: [1, 2, 3].map(k => ({ nombre: 'R' + k, coche: 'guirre', destreza: .9 })), aliado: { ...ALIADOS.guaci, rol }, vueltas: 2 }); for (let i = 0; i < 60 * 8; i++) c.avanzar(1 / 60, { gas: 1 }); return c; };
  const m = corre('manitas'); m.jugador.dano.total = .6; m.jugador.dano.zonas = [.6, 0, 0, 0]; m.jugador.nitro = .1; m.apoyo.carga = 1; m.avanzar(1 / 60, { gas: 1, equipo: true }); assert.ok(m.jugador.dano.total < .3); for (let i = 0; i < 120; i++) m.avanzar(1 / 60, { gas: 0 }); assert.ok(m.jugador.nitro > .15);
  const a = corre('ariete'); a.apoyo.carga = 1; a.avanzar(1 / 60, { gas: 1, equipo: true }); assert.ok(a.apoyo.activo > 0); for (let i = 0; i < 200; i++) a.avanzar(1 / 60, { gas: 1 });
});
test('una banda aprende si repites dos veces seguidas, y lo olvida si cambias', () => {
  const e = libre(); assert.deepEqual(observar(e, 'risco', { atajo: true, salida: false, golpe: false }), []); assert.deepEqual(observar(e, 'risco', { atajo: true, salida: false, golpe: false }), ['atajo']); assert.deepEqual(sabe(e.manias, 'risco'), ['atajo']); assert.deepEqual(sabe(e.manias, 'picon'), []);
  let P; for (let n = 0; n < 60 && P?.bandaReal !== 'risco'; n++) { e.liga.semana = n % 10; e.liga.temporada = 1 + (n / 10 | 0); P = prueba(e, 'copa:100'); } assert.equal(P.bandaReal, 'risco'); assert.ok(P.elenco.slice(0, 3).every(q => q.aprendido.includes('atajo')) && !P.elenco[4]?.aprendido); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))).manias, e.manias);
  observar(e, 'risco', { atajo: false, salida: false, golpe: false }); assert.deepEqual(sabe(e.manias, 'risco'), []); assert.ok(APRENDE < 1); for (const k in MANIAS) assert.ok(MANIAS[k].nota && MANIAS[k].aviso);
});
test('el ojo ve el turbo de la salida', () => { const c = { jugador: { usandoNitro: true }, coches: [{}, {}], t: { atajos: [] }, estado: 'carrera', tiempo: 1 }, o = crearOjo(c); for (let i = 0; i < 60; i++) o.paso(1 / 60, []); assert.deepEqual(o.visto(), { salida: true, golpe: false }); });
// Una calle de verdad con alguien conduciendo por ella
const T = trazadoPaseo(), P = T.plano;
function calle(e, x, z) {
  const q = P.calleLejos(x, z, {}), L = sitiosDe(P, e), C = crearPaseo(T, { modelo: 'guirre', sitio: { x: q.x, z: q.z, rumbo: Math.atan2(q.tx, q.tz) }, sitios: L, trafico: 3 }), avisos = []; let s = 9; const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
  const V = crearVida({ carrera: C, e, plano: P, azar, traer: async (quien, papel, m) => C.aparecer(CONDUCE[quien], papel, m), irse: c => C.echar(c), papel: C.encargar, decir: q => { assert.ok(q.quien && q.txt && !/\{p\}/.test(q.txt), q.txt); }, avisar: x => avisos.push(x), contar: () => {}, rumbo: d => C.ir(d), alCambiar: () => {}, fallo: q => { throw q; } });
  const g = { mandos: nuevosMandos() }, meta = L.find(o => o.clase === 'tienda' && Math.hypot(o.x - q.x, o.z - q.z) > 400); return { C, V, avisos, paso(tope, extra = {}) { const M = { ...perseguir(P, g, C.jugador, C.destino || meta, 1 / 60, { tope }), nitro: false, ...extra }; C.avanzar(1 / 60, M); V.paso(1 / 60, C.sucesos.splice(0), M, false); } };
}
const conHistoria = () => { const e = libre(), L = CORREDORES.filter(c => c.piso < 4 && !c.esVargas); e.pruebas = 5; e.ranking.vencidos = { [L.at(-1).id]: 1, [L.at(-2).id]: 1 }; ficharPiloto(e, L.at(-2).id); e.aliado = 'polvo'; e.bolsa.dinero = 5000; return e; };
test('un reto se acepta con el turbo, se corre hasta un sitio y acaba', async () => {
  const e = conHistoria(), K = calle(e, 200, -150); for (let i = 0; i < 300; i++) K.paso(18); assert.ok(await K.V.empezar('reto')); for (let i = 0; i < 90; i++) K.paso(18); K.paso(18, { nitro: true }); let n = 0; while (K.V.lance && n++ < 60 * 130) K.paso(34); assert.ok(!K.V.lance); assert.notEqual(e.bolsa.dinero, 5000); assert.match(K.avisos.at(-1), /Ganas a|Gana /);
});
test('a quien ganaste viene a por ti y tu banda te echa una mano', async () => {
  const e = conHistoria(), K = calle(e, -1100, 60); for (let i = 0; i < 300; i++) K.paso(20); assert.ok(await K.V.empezar('asalto')); assert.ok(e.ranking.vencidos[K.V.lance.quien] && !e.banda.miembros.some(m => m.id === K.V.lance.quien)); let n = 0; while (K.V.lance && n++ < 60 * 40) K.paso(28); assert.ok(!K.V.lance);
  K.C.jugador.nitro = .1; assert.ok(await K.V.empezar('visita', null, 'turbo')); n = 0; while (K.V.lance && n++ < 60 * 15) K.paso(20); assert.ok(K.C.jugador.nitro > .8); for (const k in DICHOS) assert.ok(DICHOS[k].every(x => x.length < 90), k);
});
test('durante la guía no pasa nada de esto', () => { const e = libre(), K = calle(e, 200, -150); let pide = 0; const V = crearVida({ carrera: K.C, e, plano: P, traer: async () => { pide++; return null; }, irse() {}, decir() {}, avisar() {}, rumbo() {}, alCambiar() {} }); for (let i = 0; i < 9000; i++) V.paso(1 / 60, [{ tipo: 'rompe', coche: K.C.jugador, piezas: 3 }], {}, true); assert.equal(pide, 0); });
test('la guía del mapa nunca manda por un pasaje tapiado', () => { for (const c of P.calles) if (c.tapias?.length) { const a = c.P[0], b = c.P[c.P.length - 1], L = P.camino(a[0] - 40, a[1] - 40, b[0] + 40, b[1] + 40); const m = c.P[Math.floor(c.P.length / 2)]; const dentro = P.calleEn(a[0] - 40, a[1] - 40, {})?.calle === c || P.calleEn(b[0] + 40, b[1] + 40, {})?.calle === c; if (!dentro) assert.ok(!L.some(q => q[0] === m[0] && q[1] === m[1]), c.id); } });

