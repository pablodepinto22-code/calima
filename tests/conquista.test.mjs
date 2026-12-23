import assert from 'node:assert/strict';
import test from 'node:test';
import { ALIADOS, aliadosDe, BANDAS, cochesDe, dueloListo, medalla, nueva, prueba, PULSO, resolver, revisar, terminada, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { crearCarrera, MODOS, PASO } from '../js/carrera.js';
import { RUTAS } from '../js/rutas.js';
import { COCHES } from '../js/fisica.js';
import { crearPiloto } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

const correr = (e, id, puesto) => resolver(e, prueba(e, id), { puesto });
const gana = (e, id) => { const P = prueba(e, id); return resolver(e, P, { puesto: 1, gana: true }); };
const pista = {}, montar = id => pista[id] ||= (() => { const t = crearTrazado(id); return { t, linea: crearTrazada(t) }; })();
const lanzar = (P, coche, destreza) => { const { t, linea } = montar(P.circuito); return crearCarrera(t, { linea, modo: P.modo, modelo: coche, elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, piloto: crearPiloto(destreza) }); };
const hasta = (e, max, mandos = () => ({})) => { let T = 0; for (; e.estado !== 'fin' && T < max; T += PASO * 4) e.avanzar(PASO * 4 + 1e-9, mandos(e)); return T; };

test('cada banda tiene tres zonas y todo apunta a circuitos, coches y modos que existen', () => {
  for (const [b, B] of Object.entries(BANDAS)) { assert.equal(zonasDe(b).length, 3, b); assert.ok(COCHES[B.coche] && RUTAS[B.duelo], b); for (const [, c] of B.gente) assert.ok(COCHES[c], c); }
  for (const [z, Z] of Object.entries(ZONAS_MAPA)) assert.ok(RUTAS[Z.circuito] && MODOS[Z.modo], z);
  for (const A of Object.values(ALIADOS)) assert.ok(COCHES[A.coche] && COCHES[A.otro] && A.coche !== A.otro);
});
test('dos victorias toman una zona; perder resta y nunca se sale de 0 a 100', () => {
  const e = nueva(); assert.equal(correr(e, 'flores', 5)[0].ahora, 0); assert.equal(correr(e, 'flores', 1)[0].ahora, 50); assert.equal(correr(e, 'flores', 6)[0].ahora, 40); assert.equal(correr(e, 'flores', 2)[0].ahora, 70);
  const p = correr(e, 'flores', 1); assert.equal(p[0].ahora, 100); assert.ok(p.some(q => q.tipo === 'tomada')); assert.deepEqual(e.mias, ['flores']);
});
test('el jefe solo acepta el duelo con sus tres zonas perdidas, y al ganarlo se une a ti', () => {
  const e = nueva(); for (const z of zonasDe('risco')) { assert.ok(!dueloListo(e, 'risco')); while (!e.mias.includes(z)) { if (e.pulso) gana(e, e.pulso.zona); else gana(e, z); } }
  if (e.pulso) gana(e, e.pulso.zona); assert.ok(dueloListo(e, 'risco')); const P = prueba(e, 'duelo:risco'); assert.equal(P.modo, 'duelo'); assert.equal(P.elenco.length, 1);
  resolver(e, P, { puesto: 2, gana: false }); assert.ok(!e.rendidas.length); resolver(e, P, { puesto: 1, gana: true }); assert.deepEqual(e.rendidas, ['risco']); assert.ok(aliadosDe(e).includes('yaiza') && cochesDe(e).includes('mencey')); assert.ok(!dueloListo(e, 'risco'));
});
test('un pulso sin defender devuelve la zona a su banda; defendido, se queda', () => {
  const con = () => { const e = nueva(); e.mias = ['flores']; e.influencia.flores = 100; e.pulso = { zona: 'flores', queda: PULSO.plazo }; return e; };
  let e = con(); correr(e, 'cono', 3); assert.ok(e.mias.includes('flores')); assert.ok(correr(e, 'cono', 3).some(q => q.tipo === 'perdida')); assert.ok(!e.mias.includes('flores')); assert.equal(e.influencia.flores, 50);
  e = con(); assert.ok(prueba(e, 'flores').defensa); assert.equal(correr(e, 'flores', 2)[0].tipo, 'defendida'); assert.ok(e.mias.includes('flores') && !e.pulso); e = con(); assert.equal(correr(e, 'flores', 4)[0].tipo, 'perdida');
});
test('la isla se puede terminar, y una partida guardada se recupera igual aunque llegue rota', () => {
  const e = nueva(3); let n = 0; while (!terminada(e) && n++ < 200) { const b = Object.keys(BANDAS).find(q => dueloListo(e, q)); gana(e, e.pulso?.zona || (b ? 'duelo:' + b : Object.keys(ZONAS_MAPA).find(z => !e.mias.includes(z)))); }
  assert.ok(terminada(e), `${n} pruebas`); assert.ok(n >= 28 && n < 60, `${n} pruebas`); assert.deepEqual([...cochesDe(e)].sort(), ['cernicalo', ...Object.values(BANDAS).map(B => B.coche)].sort()); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))), e);
  for (const mala of [null, {}, { v: 9 }, { v: 1, mias: 'x', influencia: { flores: 'a', otra: 5 }, aliado: 'nadie', coche: 'alisio', pulso: { zona: 'no' } }]) { const q = revisar(mala); assert.deepEqual(q.mias, []); assert.equal(q.coche, 'cernicalo'); assert.equal(q.aliado, 'guaci'); assert.equal(q.pulso, null); }
});
test('no hay dos coches iguales en ninguna prueba de la conquista', () => {
  const e = nueva(); e.rendidas = Object.keys(BANDAS); e.mias = Object.keys(ZONAS_MAPA);
  for (const c of Object.keys(COCHES)) for (const a of Object.keys(ALIADOS)) { e.coche = c; e.aliado = a; e.rendidas = []; for (const z of Object.keys(ZONAS_MAPA)) { const P = prueba(e, z), l = [...P.elenco.map(q => q.coche), ...(P.aliado ? [P.aliado.coche] : [])]; assert.equal(new Set([c, ...l]).size, l.length + 1, `${z} ${c} ${a}: ${l}`); } }
});
test('último fuera: caen de uno en uno y gana quien aguanta', () => {
  const e = nueva(), P = prueba(e, 'escaleras'), k = lanzar(P, 'cernicalo', .99); let caidos = []; const T = hasta(k, 200, q => { caidos.push(...q.sucesos.filter(s => s.tipo === 'eliminado').map(s => s.nombre)); q.sucesos.length = 0; return {}; }); caidos.push(...k.sucesos.filter(s => s.tipo === 'eliminado').map(s => s.nombre));
  assert.equal(k.estado, 'fin', T); assert.equal(new Set(caidos).size, caidos.length); assert.ok(caidos.length >= 1 && caidos.length <= 5, caidos.join()); assert.equal(k.orden.filter(c => c.fuera).length, caidos.length); assert.ok(k.orden.slice(-caidos.length).every(c => c.fuera), 'los eliminados cierran la lista');
});
test('el hilo lo gana quien va por delante, para los dos lados', () => {
  const e = nueva(), P = prueba(e, 'duelo:risco'); const quieto = lanzar(P, 'cernicalo', .5); hasta(quieto, 200); assert.equal(quieto.estado, 'fin'); assert.equal(quieto.ganaHilo, false);
  const P2 = { ...P, elenco: [{ ...P.elenco[0], destreza: .6 }] }, k = lanzar(P2, 'alisio', 1); hasta(k, 200); assert.equal(k.ganaHilo, true, `hilo ${k.hilo}`);
});
test('el compañero acude cuando se le llama y su ayuda se nota', () => {
  const e = nueva(); e.rendidas = ['risco']; e.aliado = 'yaiza'; const P = prueba(e, 'colada'); assert.equal(P.aliado.rol, 'estela');
  const k = lanzar(P, 'cernicalo', .9); hasta(k, 16); assert.ok(k.apoyo.carga >= .9); while (k.apoyo.carga < 1) k.avanzar(PASO * 4 + 1e-9, {}); k.sucesos.length = 0; k.avanzar(PASO * 4 + 1e-9, { equipo: true }); assert.ok(k.apoyo.activo > 7); assert.ok(k.sucesos.some(s => s.tipo === 'apoyo'));
  for (let T = 0; T < 9; T += PASO * 4) k.avanzar(PASO * 4 + 1e-9, {}); assert.equal(k.apoyo.activo, 0); assert.ok(k.apoyo.carga < .2);
});
test('las marcas de contrarreloj y de bajada dan oro, plata, bronce o nada', () => {
  const e = nueva(), C = prueba(e, 'cono'), D = prueba(e, 'mirador'); assert.equal(medalla(C, C.marcas[0]), 1); assert.equal(medalla(C, C.marcas[1] - .1), 2); assert.equal(medalla(C, C.marcas[2] + .1), 0); assert.equal(medalla(D, D.marcas[0]), 1); assert.equal(medalla(D, D.marcas[2]), 3); assert.equal(medalla(D, 10), 0);
});
