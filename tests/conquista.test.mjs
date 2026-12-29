import assert from 'node:assert/strict';
import test from 'node:test';
import { ALIADOS, aliadosDe, BANDAS, FINALISIMA, campeon, cochesDe, dueloListo, ganadas, medalla, nueva, PIDE, polvoListo, porGanar, prueba, PRUEBAS, PULSO, repetida, resolver, retoDe, revisar, superada, tenienteDe, terminada, vencidos, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { crearCarrera, MODOS, PASO } from '../js/carrera.js';
import { conBrio } from '../scripts/persona.mjs';
import { RUTAS, ruta } from '../js/rutas.js';
import { LAMINA, TERRITORIOS } from '../js/territorios.js';
import { COCHES } from '../js/fisica.js';
import { crearPiloto } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { nuevaHistoria, siguiente } from '../js/historia.js';

const correr = (e, id, puesto) => resolver(e, prueba(e, id), { puesto });
const gana = (e, id) => { const P = prueba(e, id); return resolver(e, P, { puesto: 1, gana: true }); };
const pista = {}, montar = id => pista[id] ||= (() => { const t = crearTrazado(id); return { t, linea: crearTrazada(t) }; })();
const lanzar = (P, coche, destreza) => { const { t, linea } = montar(P.circuito); return crearCarrera(t, { linea, modo: P.modo, modelo: coche, elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, piloto: crearPiloto(destreza) }); };
const hasta = (e, max, mandos = () => ({})) => { let T = 0; for (; e.estado !== 'fin' && T < max; T += PASO * 4) e.avanzar(PASO * 4 + 1e-9, mandos(e)); return T; };

test('cada banda tiene tres zonas y todo apunta a circuitos, coches y modos que existen', () => {
  for (const [b, B] of Object.entries(BANDAS)) { assert.equal(zonasDe(b).length, 3, b); assert.ok(COCHES[B.coche] && RUTAS[B.duelo], b); assert.equal(B.tenientes.length, 3, b); for (const T of B.tenientes) assert.ok(COCHES[T.coche], T.id); }
  for (const [z, Z] of Object.entries(ZONAS_MAPA)) { assert.equal(Z.pruebas.length, 4, z); assert.ok(new Set(Z.pruebas.map(q => q.modo)).size >= 3, `${z}: variedad`); for (const q of Z.pruebas) { assert.ok(ruta(q.circuito) && MODOS[q.modo], q.id); assert.equal(PRUEBAS[q.id], q); } const T = TERRITORIOS[z]; assert.ok(T && T.d.length > 50 && T.x > LAMINA.x && T.x < LAMINA.x + LAMINA.w && T.z > LAMINA.z && T.z < LAMINA.z + LAMINA.h, z); }
  assert.ok(!MODOS.derrape && !Object.values(PRUEBAS).some(q => q.modo === 'derrape'), 'no hay pruebas de derrape'); assert.ok(Object.values(PRUEBAS).filter(q => q.modo === 'tropel').length >= 6 && Object.values(PRUEBAS).filter(q => q.modo === 'caza').length >= 6);
  assert.equal(new Set(Object.values(PRUEBAS).map(q => [q.circuito, q.modo, q.desde || 0].join())).size, Object.keys(PRUEBAS).length, 'ninguna prueba se repite');
  for (const A of Object.values(ALIADOS)) assert.ok(COCHES[A.coche] && COCHES[A.otro] && A.coche !== A.otro);
});
test('un territorio cae con dos de los suyos y su teniente; perder o repetir no cambia la cuenta', () => {
  const e = nueva(), M = tenienteDe('flores').prueba, L = ZONAS_MAPA.flores.pruebas.filter(q => q.id !== M), Q = [L[0], L[1], PRUEBAS[M]]; assert.equal(porGanar(e, 'flores'), Q[0].id); assert.equal(correr(e, Q[0].id, 6)[0].ahora, 0);
  for (let n = 0; n < PIDE; n++) { const q = gana(e, Q[n].id), a = q.find(x => x.tipo === 'avance'); assert.deepEqual([a.antes, a.ahora], [n, n + 1]); assert.equal(q.some(x => x.tipo === 'tomada'), n === PIDE - 1); if (n === 0) { gana(e, Q[0].id); assert.equal(ganadas(e, 'flores'), 1); assert.equal(porGanar(e, 'flores'), Q[1].id); } }
  assert.deepEqual(e.mias, ['flores']);
  const f = nueva(); gana(f, M); assert.deepEqual([ganadas(f, 'flores'), f.mias.length, f.hechas[M] || 0], [0, 0, 0], 'el teniente no acepta antes de tiempo');
});
test('el jefe solo te recibe con sus tres zonas perdidas: primero cara a cara, luego al hilo, y al ganarlo se une a ti', () => {
  const e = nueva(); for (const z of zonasDe('risco')) { assert.ok(!dueloListo(e, 'risco')); while (!e.mias.includes(z)) { if (e.pulso) gana(e, e.pulso.zona); else gana(e, z); } }
  if (e.pulso) gana(e, e.pulso.zona); assert.ok(dueloListo(e, 'risco')); assert.equal(retoDe(e, 'risco'), 'cara:risco'); const C = prueba(e, 'cara:risco'); assert.equal(C.modo, 'circuito'); assert.equal(C.elenco.length, 1); assert.ok(!C.aliado); resolver(e, C, { puesto: 2 }); assert.equal(retoDe(e, 'risco'), 'cara:risco'); assert.ok(!repetida(e, C)); resolver(e, C, { puesto: 1 }); assert.equal(retoDe(e, 'risco'), 'duelo:risco'); assert.ok(repetida(e, C)); const P = prueba(e, 'duelo:risco'); assert.equal(P.modo, 'duelo'); assert.equal(P.elenco.length, 1);
  resolver(e, P, { puesto: 2, gana: false }); assert.ok(!e.rendidas.length); resolver(e, P, { puesto: 1, gana: true }); assert.deepEqual(e.rendidas, ['risco']); assert.ok(aliadosDe(e).includes('yaiza') && cochesDe(e).includes('pardela')); assert.ok(!dueloListo(e, 'risco'));
});
test('un pulso sin defender devuelve el territorio a su banda; defendido, se queda', () => {
  const con = () => { const e = nueva(); e.mias = ['flores']; for (const q of ZONAS_MAPA.flores.pruebas) if (q.manda || q !== ZONAS_MAPA.flores.pruebas[0]) e.hechas[q.id] = 1; e.pulso = { zona: 'flores', queda: PULSO.plazo }; return e; }, otra = ZONAS_MAPA.cono.pruebas[0].id;
  let e = con(); for (let n = 1; n < PULSO.plazo; n++) { correr(e, otra, 6); assert.ok(e.mias.includes('flores')); } assert.ok(correr(e, otra, 6).some(q => q.tipo === 'perdida')); assert.ok(!e.mias.includes('flores')); assert.equal(ganadas(e, 'flores'), PIDE - 1);
  e = con(); assert.ok(prueba(e, 'flores').defensa && prueba(e, 'flores.d').defensa); assert.equal(correr(e, 'flores.d', 2)[0].tipo, 'defendida'); assert.ok(e.mias.includes('flores') && !e.pulso); e = con(); assert.equal(correr(e, 'flores.d', 4)[0].tipo, 'perdida');
});
test('una partida de cuando el mapa era otro empieza de cero', () => {
  const e = revisar({ v: 1, mias: ['flores', 'jable'], hechas: { 'flores.1': 1 }, rendidas: ['risco'], pruebas: 9 }); assert.deepEqual([e.mias, e.rendidas, e.pruebas], [[], [], 0]); assert.deepEqual(e.hechas, {});
});
test('la isla se puede terminar, y una partida guardada se recupera igual aunque llegue rota', () => {
  const e = nueva(3); let n = 0; while (!terminada(e) && n++ < 200) { const b = Object.keys(BANDAS).find(q => dueloListo(e, q)); gana(e, e.pulso?.zona || (b ? retoDe(e, b) : Object.keys(ZONAS_MAPA).find(z => !e.mias.includes(z)))); }
  assert.ok(terminada(e), `${n} pruebas`); assert.ok(n >= 60 && n < 110, `${n} pruebas`); assert.deepEqual([...cochesDe(e)].sort(), ['cernicalo', ...Object.values(BANDAS).map(B => B.coche)].sort()); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))), e);
  // Ciudad Circuito: los seis jefes, en cualquier orden, y solo entonces Polvo
  assert.ok(!polvoListo(e)); const L = FINALISIMA.pruebas.map(q => q.id).reverse(); assert.equal(L.length, 6); assert.ok(new Set(FINALISIMA.pruebas.map(q => q.modo)).size === 6, 'cada jefe, su prueba'); L.forEach((id, k) => { assert.ok(resolver(e, prueba(e, id), { puesto: 3, gana: false }).every(q => !q.gana)); assert.equal(vencidos(e), k); const q = gana(e, id); assert.equal(vencidos(e), k + 1); assert.equal(q.some(x => x.tipo === 'polvo'), k === 5); });
  assert.ok(polvoListo(e) && !campeon(e)); const V = prueba(e, 'vuelta'); assert.equal(V.elenco.length, 1); assert.equal(V.elenco[0].nombre, 'Polvo'); assert.ok(!V.aliado); resolver(e, V, { puesto: 2 }); assert.ok(!campeon(e)); resolver(e, V, { puesto: 1 }); assert.ok(campeon(e)); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))), e);
  const trampa = revisar({ v: 1, rendidas: ['risco'], hechas: { vuelta: 1, 'final.risco': 1 } }); assert.ok(!campeon(trampa) && !vencidos(trampa));
  for (const mala of [null, {}, { v: 9 }, { v: 1, mias: 'x', influencia: { flores: 'a', otra: 5 }, aliado: 'nadie', coche: 'alisio', pulso: { zona: 'no' } }]) { const q = revisar(mala); assert.deepEqual(q.mias, []); assert.equal(q.coche, 'cernicalo'); assert.equal(q.aliado, 'guaci'); assert.equal(q.pulso, null); }
});
test('en ninguna prueba de la conquista se repite un coche más de dos veces', () => {
  const e = nueva(); e.rendidas = Object.keys(BANDAS); e.mias = Object.keys(ZONAS_MAPA); e.hechas['flores.2'] = 1; /* la primera de todas se corre con coches iguales, a propósito */
  for (const c of Object.keys(COCHES)) for (const a of Object.keys(ALIADOS)) { e.coche = c; e.aliado = a; for (const z of [...Object.keys(PRUEBAS), ...FINALISIMA.pruebas.map(q => q.id), 'vuelta', ...Object.keys(BANDAS).map(b => 'cara:' + b)]) { const P = prueba(e, z), l = [...P.elenco.map(q => q.coche), ...(P.aliado ? [P.aliado.coche] : [])]; const q = [c, ...l]; assert.ok(q.every(o => q.filter(x => x === o).length < 3), `${z} ${c} ${a}: ${l}`); } }
});
test('último fuera: caen de uno en uno y gana quien aguanta', () => {
  const e = nueva(), P = prueba(e, Object.values(PRUEBAS).find(q => q.modo === 'eliminacion').id), k = lanzar(P, 'cernicalo', .99); let caidos = []; const T = hasta(k, 200, q => { caidos.push(...q.sucesos.filter(s => s.tipo === 'eliminado').map(s => s.nombre)); q.sucesos.length = 0; return {}; }); caidos.push(...k.sucesos.filter(s => s.tipo === 'eliminado').map(s => s.nombre));
  assert.equal(k.estado, 'fin', T); assert.equal(new Set(caidos).size, caidos.length); assert.ok(caidos.length >= 1 && caidos.length <= 5, caidos.join()); assert.equal(k.orden.filter(c => c.fuera).length, caidos.length); assert.ok(k.orden.slice(-caidos.length).every(c => c.fuera), 'los eliminados cierran la lista');
});
test('el hilo lo gana quien va por delante, para los dos lados', () => {
  const e = nueva(), P = prueba(e, 'duelo:risco'); const quieto = lanzar(P, 'cernicalo', .5); hasta(quieto, 200); assert.equal(quieto.estado, 'fin'); assert.equal(quieto.ganaHilo, false);
  const P2 = { ...P, elenco: [{ ...P.elenco[0], destreza: .6 }] }, k = lanzar(P2, 'alisio', 1); hasta(k, 200); assert.equal(k.ganaHilo, true, `hilo ${k.hilo}`);
});
test('el compañero acude cuando se le llama y su ayuda se nota', () => {
  const e = nueva(); e.rendidas = ['risco']; e.aliado = 'yaiza'; const P = prueba(e, ZONAS_MAPA.colada.pruebas.find(q => q.modo === 'circuito').id); assert.equal(P.aliado.rol, 'estela');
  const k = lanzar(P, 'cernicalo', .9); hasta(k, 16); assert.ok(k.apoyo.carga >= .9); while (k.apoyo.carga < 1) k.avanzar(PASO * 4 + 1e-9, {}); k.sucesos.length = 0; k.avanzar(PASO * 4 + 1e-9, { equipo: true }); assert.ok(k.apoyo.activo > 7); assert.ok(k.sucesos.some(s => s.tipo === 'apoyo'));
  for (let T = 0; T < 9; T += PASO * 4) k.avanzar(PASO * 4 + 1e-9, {}); assert.equal(k.apoyo.activo, 0); assert.ok(k.apoyo.carga < .2);
});
test('las marcas de contrarreloj dan oro, plata, bronce o nada', () => {
  const e = nueva(); for (const q of Object.values(PRUEBAS).filter(x => x.modo === 'crono')) { const P = prueba(e, q.id), M = P.marcas, s = 1; assert.ok((M[1] - M[0]) * s > 0 && (M[2] - M[1]) * s > 0, q.id); assert.deepEqual([M[0], M[1], M[2], M[2] + 9 * s].map(v => medalla(P, v)), [1, 2, 3, 0], q.id); assert.ok(superada(P, 2) && !superada(P, 3)); }
});
test('travesía: solo se corre el final del recorrido y gana el primero en llegar', () => {
  const P = prueba(nueva(), Object.values(PRUEBAS).find(q => q.modo === 'travesia').id), k = lanzar(P, 'alisio', .95), T = hasta(k, 300); assert.equal(k.estado, 'fin', T); assert.ok(P.desde > .1 && k.coches.length === 6); assert.ok(k.orden[0].tiempoFin && k.orden.every((c, i, L) => !i || !c.tiempoFin || c.tiempoFin >= L[i - 1].tiempoFin));
});
test('radares: cada paso suma la velocidad y ordena a los coches', () => {
  const P = prueba(nueva(), Object.values(PRUEBAS).find(q => q.modo === 'radares').id), k = lanzar(P, 'alisio', .95), v = []; hasta(k, 300, q => { v.push(...q.sucesos.filter(s => s.tipo === 'radar' && s.coche.esJugador).map(s => s.vel)); q.sucesos.length = 0; return {}; }); v.push(...k.sucesos.filter(s => s.tipo === 'radar' && s.coche.esJugador).map(s => s.vel));
  assert.equal(k.estado, 'fin'); assert.equal(v.length, k.radares.length); assert.ok(Math.abs(v.reduce((a, b) => a + b, 0) - k.jugador.suma) < 2); const S = k.orden.map(c => k.cuentaRadar(c)); assert.ok(S.every((x, i) => !i || S[i - 1] >= x), S.join());
});
test('caza: la presa sale con ventaja, y se gana al dejarla atrás', () => {
  const P = prueba(nueva(), 'playa.3'), k = lanzar(P, 'alisio', 1.12); k.jugador.modelo = conBrio(k.jugador.modelo, .4); assert.equal(k.coches.length, 2); const o = k.coches.find(c => !c.esJugador); assert.ok(o.recorrido - k.jugador.recorrido > 120); hasta(k, 300); assert.equal(k.estado, 'fin'); assert.ok(k.atrapado && k.puestoEquipo() === 1);
  const lento = lanzar(P, 'cernicalo', .6); hasta(lento, 400); assert.ok(!lento.atrapado && lento.puestoEquipo() === 2);
});
test('tropel: ocho coches, y todos acaban en su sitio', () => {
  const P = prueba(nueva(), 'flores.4'), k = lanzar(P, 'alisio', .97); assert.equal(k.coches.length, 8); hasta(k, 300); assert.equal(k.estado, 'fin'); assert.ok(k.coches.every(c => Number.isFinite(c.x) && c.recorrido > 0));
});
test('Polvo no espera a nadie: con un coche corriente no se le gana', () => {
  const e = nueva(); e.rendidas = Object.keys(BANDAS); e.coche = 'mencey'; const P = prueba(e, 'vuelta'), k = lanzar({ ...P, vueltas: 1 }, 'mencey', .97); hasta(k, 200); assert.equal(k.estado, 'fin'); assert.equal(k.puestoEquipo(), 2); const o = k.coches.find(c => !c.esJugador); assert.ok(o.tiempoFin && k.jugador.tiempoFin - o.tiempoFin > 1.5, `${k.jugador.tiempoFin - o.tiempoFin}`);
});
test('puertas: quien conduce bien llega; quien se queda quieto, no', () => {
  const P = prueba(nueva(), Object.values(PRUEBAS).find(q => q.modo === 'puertas').id), k = lanzar(P, 'alisio', 1.08); k.jugador.modelo = conBrio(k.jugador.modelo, .3); hasta(k, 400); assert.equal(k.estado, 'fin'); assert.ok(!k.agotado, `puerta ${k.puerta}`); assert.ok(k.puerta >= k.puertas.length - 1);
  const lento = lanzar(P, 'cernicalo', .45); hasta(lento, 400); assert.equal(lento.estado, 'fin'); assert.ok(lento.agotado);
});

test('la siguiente carrera sale de la banda con la que estás, no del orden de la lista', () => {
  const h = { ...nuevaHistoria() }, sigue = e => siguiente(h, e).id, banda = id => id.includes(':') ? id.split(':')[1] : ZONAS_MAPA[PRUEBAS[id.replace(/\.d$/, '.1')].zona].banda;
  const e = nueva(); let p = sigue(e); for (let n = 0; n < 2; n++) { resolver(e, prueba(e, p), { puesto: 1, gana: true }); p = sigue(e); } assert.equal(banda(p), 'risco');
  const otra = ZONAS_MAPA[zonasDe('bajamar')[0]].pruebas.filter(q => !q.manda); resolver(e, prueba(e, otra[0].id), { puesto: 1, gana: true }); const va = sigue(e); assert.equal(banda(va), 'bajamar'); assert.notEqual(va, otra[0].id);
  resolver(e, prueba(e, va), { puesto: 5, gana: false }); assert.equal(sigue(e), va, 'la que acabas de perder te espera');
  for (let n = 0; n < 40 && !e.rendidas.includes('bajamar'); n++) { const s = sigue(e); assert.ok(banda(s) === 'bajamar' || s.endsWith('.d'), s); resolver(e, prueba(e, s), { puesto: 1, gana: true }); } assert.ok(e.rendidas.includes('bajamar')); assert.equal(banda(sigue(e)), 'risco', 'al acabar con una, vuelve a la que dejaste a medias');
  const g = revisar(JSON.parse(JSON.stringify(e))); assert.equal(sigue(g), sigue(e), 'y se acuerda al volver a abrir el juego');
});
test('a Polvo se le gana su coche, una sola vez, y no hay otra forma de tenerlo', () => {
  const e = nueva(); e.rendidas = Object.keys(BANDAS); e.mias = Object.keys(ZONAS_MAPA); assert.ok(!cochesDe(e).includes('timanfaya')); resolver(e, prueba(e, 'vuelta'), { puesto: 2, gana: false }); assert.ok(!cochesDe(e).includes('timanfaya'));
  assert.equal(resolver(e, prueba(e, 'vuelta'), { puesto: 1, gana: true })[0].coche, 'timanfaya'); assert.equal(resolver(e, prueba(e, 'vuelta'), { puesto: 1, gana: true })[0].coche, null); assert.equal(cochesDe(revisar(JSON.parse(JSON.stringify(e)))).filter(c => c === 'timanfaya').length, 1);
});
test('una partida de cuando había tres niveles de mejora no pierde nada', () => {
  const v = JSON.parse(JSON.stringify(nueva())); delete v.bolsa.escala; v.bolsa.mejoras = { cernicalo: { motor: 3, gomas: 2, frenos: 1 } }; const e = revisar(v), m = e.bolsa.mejoras.cernicalo; assert.deepEqual([m.motor, m.gomas, m.frenos], [5, 3, 2]); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))).bolsa.mejoras.cernicalo, m, 'y solo se convierte una vez');
});
