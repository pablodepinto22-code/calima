// El modo de juego: un calendario de copas por invitación, un Ranking de 200 que se mueve cada semana y un campeonato para los diez primeros.
import assert from 'node:assert/strict';
import test from 'node:test';
import { apuestaDe, apuestasDe, opciones, parejos } from '../js/apuestas.js';
import { crearCallejero } from '../js/callejero.js';
import { abiertas, abierto, conocidos, empezando, pasoDe, PASOS, PIEZAS, planDe, porExplicar, secundaria, SECUNDARIAS, secundariaDe, SISTEMAS } from '../js/camino.js';
import { aspectoDe } from '../js/caras.js';
import { crearCarrera } from '../js/carrera.js';
import { BANDAS, campeon, COCHE_DE, completarSecundaria, cochesDe, deAntes, nueva, prueba, resolver, revisar, tuNivel, visitar } from '../js/conquista.js';
import { colocarDesafios, DESAFIO, desafiosDe } from '../js/desafios.js';
import { CIRCUITOS_DE } from '../js/distritos.js';
import { INICIAL, NO_SE_VENDE, PRECIOS } from '../js/economia.js';
import { COCHES } from '../js/fisica.js';
import { ESCENAS, GENTE, nuevaHistoria, pendientes, revisarHistoria, vista } from '../js/historia.js';
import { svg as icono } from '../js/iconos.js';
import { CONDUCE } from '../js/jefes.js';
import { anfitrion, sitiosDe, TIENDAS, tiendasDe } from '../js/lugares.js';
import { CAMPEONATO, carreraDe, corridas, copaDe, COPAS, copasDe, elegirCopa, GRANDES, inscritos, invitado, PUNTOS, reparto, semanaDe, SEMANAS, tablaCopa } from '../js/liga.js';
import { CARACTER, EMBLEMAS } from '../js/logos.js';
import { ataque, defensa, falta, filasCrono, hojaCruce, hojaCuadro, segundos } from '../js/hojas-copa.js';
import { ABANDONA, etapa, ordenCaza, parejas, PASAN, porPuntos, porTiempo, tiempoDe, TIPOS } from '../js/torneos.js';
import { TIEMPOS } from '../js/tiempos.js';
import { contar } from '../js/mapa-isla.js';
import { detalle, objetivo, OFRECE } from '../js/objetivo.js';
import { PERSONAS } from '../js/personas.js';
import { paso } from '../js/primeros.js';
import { BANDAS_ORDEN, CORREDORES, puestoDe, puestoJugador, tablaRanking, TOP_PRO, TOTAL_RANKING } from '../js/ranking.js';
import { ruta } from '../js/rutas.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { guiaDe } from '../js/tutoriales.js';

const P0 = crearCallejero(), limpio = t => assert.ok(t && !/undefined|null|NaN|\[object/.test(t), t);
/** Los primeros pasos dados: el calendario abierto */
const libre = (s = 5) => { const e = nueva(s); e.camino.hechos = PASOS.map(q => q.id); return e; };
/** Corre lo que toca y acaba en ese puesto */
const corre = (e, puesto, id = pasoDe(e).id) => { const q = pasoDe(e); if (q.tienda) { visitar(e, q.tienda); return []; } return resolver(e, prueba(e, id), { puesto, gana: puesto === 1 }); };
const copa = (e, puestos, cat = null) => { if (cat) assert.ok(elegirCopa(e, cat), cat); let r, n = 0; do r = corre(e, puestos[n++ % puestos.length]); while (!r.find(q => q.tipo === 'copa')?.acaba); return r; };
/** Lleva la partida a la primera semana con una Copa 100 de esa clase */
const deClase = (e, clase, cat = '100') => { for (let t = 1; t < 9; t++) for (let w = 0; w < SEMANAS; w++) if (semanaDe(e, w, t).some(q => q.cat === cat && q.tipo === clase)) { e.liga.temporada = t; e.liga.semana = w; return semanaDe(e).find(q => q.cat === cat); } };
/** Te pone en un puesto del Ranking */
const subir = (e, puesto) => { const T = tablaRanking(e).filter(f => !f.esJugador); e.liga.puntos.tu.fill(0); e.liga.puntos.tu[(e.liga.semana + 5) % SEMANAS] = T[puesto - 1].puntos + 1; e.liga.v++; };

test('el Ranking tiene 200 corredores distintos, con cara, coche y ficha, y seis bandas de diez', () => {
  assert.equal(TOTAL_RANKING, 200); assert.equal(CORREDORES.length, 199); for (const k of ['id', 'nombre']) assert.equal(new Set(CORREDORES.map(c => c[k])).size, 199, k);
  for (const c of CORREDORES) assert.ok(COCHES[c.coche] && GENTE[c.id] && CONDUCE[c.id] && (PERSONAS.includes(c.id) || aspectoDe(c.id)), c.id); assert.ok(GENTE.comentarista && aspectoDe('comentarista'));
  for (const b of BANDAS_ORDEN) { assert.equal(CORREDORES.filter(c => c.banda === b).length, 10, b); assert.ok(EMBLEMAS[b] && CARACTER[b], b); for (const t of Object.values(CARACTER[b]).flat()) if (typeof t === 'string') limpio(t); } assert.equal(new Set(BANDAS_ORDEN.map(b => JSON.stringify(EMBLEMAS[b]))).size, 6, 'cada banda, su logo');
  const e = nueva(5), T = tablaRanking(e); assert.equal(puestoJugador(e), 200); assert.deepEqual(T.map(f => f.puesto), T.map((_, i) => i + 1)); assert.ok(T.every((f, i) => !i || T[i - 1].puntos >= f.puntos));
});
test('el calendario: diez semanas, nunca dos copas de la misma categoría a la vez, cuatro Grandes y circuitos distintos en cada copa', () => {
  for (const s of [1, 5, 99]) for (let t = 1; t < 6; t++) for (let w = 0; w < SEMANAS; w++) {
    const e = nueva(s), S = semanaDe(e, w, t); assert.equal(new Set(S.map(q => q.cat)).size, S.length); assert.equal(new Set(S.map(q => q.banda)).size, S.length, 'cada una en un distrito'); assert.equal(S.some(q => q.cat === 'grande'), !!GRANDES[w]); assert.ok(S.some(q => q.cat === '100'), 'siempre hay una para quien empieza');
    for (const C of S) { assert.equal(C.carreras.length, TIPOS[C.tipo].de); const suyos = [...CIRCUITOS_DE[C.banda].cortos, ...CIRCUITOS_DE[C.banda].largos].map(q => q.circuito); for (const q of C.carreras) { assert.ok(ruta(q.circuito), q.circuito); assert.ok(suyos.includes(q.circuito.replace('_r', '')), `${C.nombre}: ${q.circuito}`); } assert.equal(new Set(C.carreras.map(q => q.circuito)).size, C.carreras.length, C.nombre); assert.equal(new Set(C.carreras.map(q => q.circuito.replace('_r', ''))).size, C.tipo === 'caza' ? 3 : C.carreras.length, `${C.nombre}: se repite un circuito`); limpio(C.nombre); }
    assert.equal(new Set(S.map(q => q.tipo)).size, S.length, 'las de una semana son de clases distintas'); assert.deepEqual(S, semanaDe(nueva(s), w, t));
  } assert.equal(Object.keys(GRANDES).length, 4); assert.notDeepEqual(semanaDe(nueva(5), 0, 1), semanaDe(nueva(5), 0, 2)); assert.equal(CAMPEONATO.length, 10);
});
test('a las copas se va por invitación, según el puesto, y se elige cuál hasta correr la primera', () => {
  const e = libre(), puede = () => copasDe(e).map(q => q.cat); assert.deepEqual(puede(), ['100']); assert.ok(!elegirCopa(e, '250')); subir(e, 120); assert.deepEqual(puede(), ['100', '250']); subir(e, 60); assert.deepEqual(puede(), ['100', '250', '500']); assert.equal(copaDe(e).cat, '500'); subir(e, 20); assert.equal(puede().length, 4);
  for (const cat of puede()) { assert.ok(elegirCopa(e, cat)); assert.equal(copaDe(e).cat, cat); assert.equal(prueba(e).copa.cat, cat); const S = sitiosDe(P0, e).filter(s => s.copa); assert.equal(S.length, 4, 'todas están en la calle'); for (const s of S) assert.equal(prueba(e, s.id).id, s.id); }
  elegirCopa(e, '250'); corre(e, 3); assert.ok(!elegirCopa(e, '500')); assert.deepEqual(puede(), ['250']); assert.equal(sitiosDe(P0, e).filter(s => s.copa).length, 1);
  e.liga.copa = null; e.liga.semana = 2; subir(e, 90); assert.ok(invitado(e, 'grande')); assert.equal(copaDe(e).cat, '250', 'de serie no te manda contra los mejores'); assert.ok(elegirCopa(e, 'grande')); for (const k in COPAS) { limpio(COPAS[k].nombre); limpio(COPAS[k].texto); }
});
test('en una copa corren diez, cada carrera da 3, 2 y 1, y la gana quien más suma', () => {
  assert.deepEqual(PUNTOS, [3, 2, 1]); const e = libre(), C = copaDe(e), I = inscritos(e, C); assert.equal(I.length, 9); assert.equal(new Set(I).size, 9); const Q = prueba(e); assert.equal(Q.elenco.length + (Q.aliado ? 1 : 0), 9); assert.ok(new Set(Q.elenco.map(q => q.coche)).size <= 5, 'más modelos no caben en la memoria de un móvil');
  let r = corre(e, 1)[0]; assert.deepEqual([r.k, r.de, r.pts, r.acaba], [1, 4, 3, false]); assert.equal(tablaCopa(e.liga.copa)[0].id, 'tu'); assert.deepEqual(inscritos(e).sort(), [...I].sort(), 'los mismos en las cuatro'); r = corre(e, 5)[0]; assert.equal(r.pts, 0); corre(e, 1); r = corre(e, 1)[0]; assert.ok(r.acaba); assert.equal(r.tabla.find(f => f.id === 'tu').pts, 9); assert.equal(r.final, 1); assert.equal(r.tabla.reduce((n, f) => n + f.pts, 0), 24);
  const f = libre(), pleno = copa(f, [1, 1, 1, 1]).find(q => q.tipo === 'copa'); assert.equal(pleno.tabla[0].pts, 12); assert.equal(pleno.tabla[0].id, 'tu');
});
test('cada categoría pasa por las cinco clases de copa y un distrito no repite el mismo circuito en el mismo sentido dos veces seguidas', () => {
  assert.equal(semanaDe(nueva(5), 0, 1)[0].tipo, 'vueltas', 'la primera copa es la más fácil de entender');
  for (const s of [1, 5, 99]) for (let t = 1; t < 5; t++) { const e = nueva(s), clases = new Set(), ultimo = {}; for (let w = 0; w < SEMANAS; w++) for (const C of semanaDe(e, w, t)) { if (C.cat === '100') clases.add(C.tipo); if (C.tipo === 'vueltas' || C.tipo === 'vuelta' || C.tipo === 'crono') for (const q of C.carreras) { const b = q.circuito.replace('_r', ''); assert.notEqual(ultimo[b], q.circuito, `${C.nombre}: ${q.circuito}`); } for (const q of C.tipo === 'mixta' ? [] : C.carreras.filter(q => q.papel !== 'ataca')) ultimo[q.circuito.replace('_r', '')] = q.circuito; if (C.tipo === 'mixta') for (const q of C.carreras.filter(q => q.vueltas === 2)) ultimo[q.circuito.replace('_r', '')] = q.circuito; } assert.equal(clases.size, 5, `${s}.${t}`); }
  const V = semanaDe(nueva(5), 1, 1)[0]; assert.equal(V.tipo, 'vuelta'); assert.ok(V.carreras.every(q => q.vueltas === 1)); assert.ok(semanaDe(nueva(5), 0, 1)[0].carreras.every(q => q.vueltas >= 2));
});
test('contrarreloj: diez a solas, pasan los cinco mejores tiempos y la final es en otro circuito', () => {
  for (const q of Object.values(CIRCUITOS_DE).flatMap(D => [...D.cortos, ...D.largos])) for (const id of [q.circuito, q.circuito + '_r']) { const T = TIEMPOS[id]; assert.ok(T?.length === 6 && T.every(v => v > 40 && v < 200), id); assert.ok(tiempoDe(id, 5, .8) > tiempoDe(id, 90, .8) && tiempoDe(id, 50, .8) > tiempoDe(id, 50, .95), id); }
  const e = libre(), C = deClase(e, 'crono'), P = prueba(e); assert.equal(P.modo, 'crono'); assert.equal(P.copa.etapa, 'Semifinal'); assert.equal(P.elenco.length, 0); assert.equal(P.marcas, null); const T = porTiempo(P.copa.tiempos); assert.equal(T.length, 9); assert.equal(P.objetivo, T[PASAN - 1][1]); assert.deepEqual(prueba(e).copa.tiempos, P.copa.tiempos, 'no cambian por mirar');
  let r = resolver(e, P, { puesto: 5, gana: true, tiempo: P.objetivo - .1 })[0]; assert.deepEqual([r.puesto, r.pasa, r.acaba, r.k], [5, true, false, 1]); assert.ok(filasCrono(r.tiempos, r.corte, f => f)[4].corte); const g = revisar(JSON.parse(JSON.stringify(e))); assert.deepEqual(g.liga.copa, e.liga.copa); const F = prueba(g); assert.equal(F.copa.etapa, 'Final'); assert.notEqual(F.circuito.replace('_r', ''), P.circuito.replace('_r', '')); assert.equal(Object.keys(F.copa.tiempos).length, 4); assert.equal(F.objetivo, porTiempo(F.copa.tiempos)[0][1]);
  r = resolver(g, F, { puesto: 1, tiempo: F.objetivo - 1 })[0]; assert.ok(r.acaba && r.final === 1 && r.suma === 100); assert.equal(r.tabla.length, 10);
  const f = libre(); deClase(f, 'crono'); const Q = prueba(f); r = resolver(f, Q, { puesto: 6, gana: false, tiempo: Q.objetivo + .1 })[0]; assert.ok(r.acaba && !r.pasa && r.final === 6 && r.suma === 0); assert.equal(new Set(r.tabla.map(q => q.id)).size, 10); assert.equal(f.liga.copa, null); assert.equal(C.carreras.length, 2);
});
test('caza: ocho en el cuadro, cada cruce tiene una defensa y un ataque, y el uno a uno lo deciden los metros', () => {
  const e = libre(), C = deClase(e, 'caza'), P = prueba(e); assert.equal(C.carreras.length, 6); assert.deepEqual(C.carreras.map(q => q.papel), ['defiende', 'ataca', 'defiende', 'ataca', 'defiende', 'ataca']); for (const k of [0, 2, 4]) { assert.equal(C.carreras[k].circuito.replace('_r', ''), C.carreras[k + 1].circuito.replace('_r', '')); assert.notEqual(C.carreras[k].circuito, C.carreras[k + 1].circuito, 'la vuelta es al revés'); }
  assert.equal(P.papel, 'defiende'); assert.equal(P.elenco.length, 1); assert.equal(P.copa.etapa, 'Cuartos · Defiendes');
  const pareja = (suyo, mio) => { const f = libre(); deClase(f, 'caza'); const a = prueba(f), r1 = resolver(f, a, { gana: suyo < 0, puesto: 1, margen: suyo })[0]; assert.equal(f.liga.copa.pilotos.length, 8); assert.deepEqual(revisar(JSON.parse(JSON.stringify(f))).liga.copa, f.liga.copa); const b = prueba(f); assert.equal(b.papel, 'ataca'); assert.equal(b.quien, a.quien, 'mismo rival'); for (const t of [hojaCruce(r1, '#fff', id => id).txt, defensa(suyo), falta(suyo)]) limpio(t); const r2 = resolver(f, b, { gana: mio > 0, puesto: 1, margen: mio })[0]; for (const t of [hojaCruce(r2, '#fff', id => id).txt, ataque(mio)]) limpio(t); return [r2, f]; };
  assert.ok(pareja(-60, 30)[0].duelo.gana, 'ganas las dos'); assert.ok(!pareja(30, -60)[0].duelo.gana, 'pierdes las dos'); assert.ok(pareja(-60, -40)[0].duelo.gana, 'uno a uno: te acercas más'); assert.ok(!pareja(-40, -60)[0].duelo.gana); assert.ok(pareja(100, 250)[0].duelo.gana, 'lo atrapas antes'); assert.ok(!pareja(250, 100)[0].duelo.gana);
  const [cae, f] = pareja(-40, -60); assert.ok(cae.acaba && cae.final >= 5 && cae.suma === 0); assert.equal(cae.cuadro.rondas.length, 3, 'los demás acaban la suya'); assert.equal(new Set(cae.tabla.map(q => q.id)).size, 8); assert.equal(f.liga.copa, null);
  const [pasa, g] = pareja(-60, 30); assert.ok(!pasa.acaba && pasa.duelo.sigue); assert.equal(corridas(g.liga.copa), 2); assert.equal(parejas(g.liga.copa).length, 2); assert.equal(hojaCuadro(pasa.cuadro, {}, id => id).cuadro[1].filas.length, 4); const r = copa(g, [1])[0]; assert.ok(r.acaba && r.final === 1 && r.suma === 100); assert.equal(ordenCaza({ rondas: r.cuadro.rondas })[0], 'tu');
  const h = libre(); deClase(h, 'caza'); const x = resolver(h, prueba(h), { gana: false, puesto: 2, margen: ABANDONA })[0]; assert.ok(x.acaba && !x.duelo.gana, 'abandonar es perder el cruce'); limpio(hojaCruce(x, '#fff', id => id).txt);
  const s = libre(); deClase(s, 'caza'); corre(s, 1); corre(s, 1); corre(s, 2); const t = corre(s, 2)[0]; assert.ok([3, 4].includes(t.final), 'caer en semifinales es tercero o cuarto');
});
test('la caza de copa en la pista: sale por delante quien defiende y acaba al llegar o al ser atrapado', () => {
  const t = crearTrazado('muelle'), linea = crearTrazada(t), hace = (papel, destreza) => { const c = crearCarrera(t, { linea, modo: 'caza', vueltas: 1, papel, modelo: 'guirre', elenco: [{ nombre: 'x', coche: 'guirre', destreza, arrojo: .5 }] }), o = c.coches.find(q => !q.esJugador), d0 = o.recorrido - c.jugador.recorrido; for (let n = 0; n < 30 * 150 && c.estado !== 'fin'; n++) c.avanzar(1 / 30, {}); return [c, d0]; };
  const [a, d] = hace('defiende', .9); assert.ok(d < -40 && d > -60, `${d}`); assert.equal(a.estado, 'fin'); assert.ok(a.cazado && !a.ganaCaza && a.margen > 500, 'parado te atrapan'); const [b, e0] = hace('ataca', .9); assert.ok(e0 > 40 && e0 < 60); assert.ok(!b.cazado && !b.ganaCaza && b.margen < -500, 'parado se escapa');
});
test('la contrarreloj de copa dice si vas mejor o peor que el tiempo que hay que batir', () => {
  const t = crearTrazado('faro'), c = crearCarrera(t, { linea: crearTrazada(t), modo: 'crono', vueltas: 2, elenco: [], objetivo: 90 }); for (let n = 0; n < 300; n++) c.avanzar(1 / 30, {}); assert.ok(c.dif > 5, 'parado, cada vez peor'); assert.equal(c.vueltas, 2); assert.equal(segundos(9.5), '9,50'); assert.equal(filasCrono([['tu', 83.456]], 0, f => f)[0].pts, '1:23.45', 'el mismo reloj que en carrera');
});
test('una copa empezada con la versión de antes se acaba como se empezó', () => {
  const e = libre(), C = deClase(e, 'caza'), I = tablaRanking(e).slice(180, 189).map(f => f.id), v = JSON.parse(JSON.stringify(e)); v.liga.copa = { cat: '100', pilotos: ['tu', ...I], carreras: [['tu', ...I]] }; const g = revisar(v); assert.equal(g.liga.copa.tipo, 'mixta'); assert.equal(copaDe(g).banda, C.banda); assert.equal(carreraDe(g).k, 1); assert.equal(prueba(g).elenco.length, 9); const r = copa(g, [1])[0]; assert.ok(r.acaba && r.final === 1); assert.equal(g.liga.semana, e.liga.semana + 1);
  for (const K in TIPOS) { limpio(TIPOS[K].corto); limpio(TIPOS[K].gana); limpio(etapa({ tipo: K, k: 0, de: 4 })); assert.match(icono(TIPOS[K].icono), /<svg/); } assert.ok(!porPuntos('crono') && !porPuntos('caza'));
});
test('solo el podio de la copa suma en el Ranking, y los puntos caducan al año', () => {
  for (const k of ['100', '250', '500', '1000', 'grande']) { const [a, b, c] = reparto(k); assert.ok(a > b && b > c && c > 0); assert.equal(a, COPAS[k].puntos); }
  const a = libre(), r = copa(a, [1, 1, 1, 1])[0]; assert.equal(r.suma, 100); assert.ok(r.ahora < 185 && r.ahora === puestoJugador(a)); assert.equal(a.liga.semana, 1); const b = libre(), s = copa(b, [8, 8, 8, 8])[0]; assert.equal(s.suma, 0); assert.ok(puestoJugador(b) >= 195);
  const g = libre(); subir(g, 20); g.liga.semana = 2; const R = copa(g, [1, 1, 1, 1], 'grande')[0]; assert.equal(R.suma, 2000); assert.ok(R.ahora < 12);
  const e = libre(); copa(e, [1, 1, 1, 1]); const t = tablaRanking(e).find(f => f.esJugador).puntos; while (e.liga.temporada === 1) corre(e, 9); const r2 = copa(e, [9, 9, 9, 9])[0]; assert.equal(r2.defendia, 100, 'lo ganado hace un año se defiende'); assert.ok(tablaRanking(e).find(f => f.esJugador).puntos <= t - 100);
});
test('los demás también suben y bajan, y los nombres de arriba cambian con los años', () => {
  const e = libre(), antes = tablaRanking(e).map(f => f.id), unos = new Set(); for (let t = 0; t < 6; t++) { const de = e.liga.temporada; while (e.liga.temporada === de) { corre(e, 10); unos.add(tablaRanking(e)[0].id); } } const T = tablaRanking(e), cambia = T.filter((f, i) => f.id !== antes[i]).length; assert.ok(cambia > 150, `${cambia}`); assert.ok(unos.size >= 3, [...unos].join()); assert.ok(T.slice(0, 20).filter(f => antes.indexOf(f.id) < 45).length >= 12, 'pero los buenos siguen arriba'); assert.ok(puestoDe(e, 'vargas') <= 25); assert.equal(puestoJugador(e), 200);
});
test('al acabar el calendario, los diez primeros corren el campeonato; los demás empiezan otra temporada con su puesto', () => {
  const e = libre(); while (e.liga.semana < SEMANAS && e.liga.temporada === 1) corre(e, 6); assert.equal(e.liga.temporada, 2); assert.equal(e.liga.semana, 0); assert.ok(!e.camino.camp); assert.ok(!sitiosDe(P0, e).some(s => s.copa && s.id === 'copa:camp'));
  const f = libre(); let r; for (;;) { subir(f, 5); r = copa(f, [1, 2, 1, 2])[0]; if (r.clasifica) break; assert.equal(f.liga.temporada, 1); } assert.ok(r.ahora <= TOP_PRO); assert.equal(pasoDe(f).id, 'copa:camp'); assert.equal(prueba(f).elenco.length, 9); assert.ok(inscritos(f).every(id => puestoDe(f, id) <= 11));
  const mio = puestoJugador(f); let q; for (let k = 0; k < 10; k++) { assert.ok(!campeon(f)); assert.equal(carreraDe(f).k, k); q = corre(f, 1); } assert.ok(campeon(f)); assert.ok(q.some(x => x.tipo === 'regalo' && x.coche === 'timanfaya')); assert.equal(cochesDe(f).filter(c => c === 'timanfaya').length, 1); const F = q.find(x => x.tipo === 'copa'); assert.equal(F.temporada.campeon, 'tu'); assert.ok(F.temporada.dinero > 0); assert.equal(f.liga.temporada, 2); assert.ok(puestoJugador(f) <= mio);
});
test('se puede jugar para siempre: veinte temporadas sin que nada se rompa', () => {
  const e = libre(9); let n = 0; while (e.liga.temporada <= 20) { const q = pasoDe(e), r = corre(e, 1 + n++ * 7 % 5), t = contar(e, r).map(x => x.txt); t.forEach(limpio); assert.ok(n < 2000); if (n % 41 === 0) assert.deepEqual({ ...revisar(JSON.parse(JSON.stringify(e))).liga, v: e.liga.v }, e.liga, q.id); } const T = tablaRanking(e); assert.equal(T.length, 200); assert.ok(T.every(f => Number.isFinite(f.puntos) && f.puntos >= 0));
});
test('ganar una Copa 1000 o un Grande en casa de una banda da una vez el coche de su líder', () => {
  const e = libre(); subir(e, 20); const b = semanaDe(e).find(q => q.cat === '1000').banda, r = copa(e, [1, 1, 1, 1], '1000'); assert.equal(r.find(q => q.tipo === 'regalo').coche, COCHE_DE[b]); assert.deepEqual(e.rendidas, [b]); assert.equal(pendientes(nuevaHistoria(), e, 'despues', { id: 'copa:1000', copa: { cat: '1000' } }, { gana: true, pasa: r })[0], 'gana:' + b); for (const k of BANDAS_ORDEN) assert.ok(COCHES[COCHE_DE[k]]);
});
test('en cada distrito se apuesta dinero, un componente o el coche si son parejos, y lo perdido se recupera', () => {
  const e = libre(); e.liga.copas = 2; e.bolsa.dinero = 90000; e.bolsa.coches.push('guirre'); e.coche = 'guirre'; e.bolsa.mejoras.guirre = { motor: 2 }; const L = apuestasDe(e, tuNivel(e)); assert.equal(L.length, 6); assert.equal(sitiosDe(P0, e).filter(s => s.apuesta).length, 6);
  for (const A of L) { assert.ok(parejos(A.coche, 'guirre') && !NO_SE_VENDE.includes(A.coche), A.coche); const Q = prueba(e, A.id); assert.ok(Q.apuesta && Q.elenco.length === 1 && !Q.aliado, A.id); for (const O of opciones(e, A)) { assert.ok(!O.no, O.no); limpio(O.gana); limpio(O.pierde); assert.ok(anfitrion(sitiosDe(P0, e).find(s => s.id === A.id))); } }
  const juega = (b, k, gana) => { const Q = prueba(e, 'apuesta:' + b), O = k && opciones(e, Q.apuesta).find(o => o.id === k); return { O, r: resolver(e, Q, { puesto: gana ? 1 : 2, gana, opcion: O }) }; };
  let d = e.bolsa.dinero, { O } = juega('bajamar', 'poco', true); assert.equal(e.bolsa.dinero, d + O.cuanto); assert.equal(apuestaDe(e, 'bajamar', 20), null, 'una por semana'); d = e.bolsa.dinero; ({ O } = juega('brezo', 'mucho', false)); assert.equal(e.bolsa.dinero, d - O.cuanto); juega('picon', 'pieza', false); assert.equal(e.bolsa.mejoras.guirre.motor, 1); juega('cero', 'pieza', true); assert.equal(Object.values(e.bolsa.mejoras.guirre).filter(Number.isFinite).reduce((a, b) => a + b, 0), 2);
  juega('risco', 'coche', false); assert.ok(!e.bolsa.coches.includes('guirre')); assert.equal(e.coche, INICIAL); const g = revisar(JSON.parse(JSON.stringify(e))); assert.equal(g.bolsa.fuera.guirre.zona, 'risco'); assert.ok(apuestaDe(e, 'risco', 20).revancha); juega('risco', null, true); assert.ok(e.bolsa.coches.includes('guirre') && e.bolsa.mejoras.guirre.motor >= 1 && !e.bolsa.fuera.guirre);
  e.coche = INICIAL; assert.ok(opciones(e, L[0]).find(o => o.id === 'coche').no, 'el prestado no se apuesta'); e.coche = 'guirre'; const caro = Object.keys(PRECIOS).find(k => PRECIOS[k] > PRECIOS.guirre * 2); assert.match(opciones(e, { ...L[0], coche: caro }).find(o => o.id === 'coche').no, /parejos/);
});
test('las partidas de antes empiezan de cero y conservan el taller legendario, los atajos y las estrellas', () => {
  const v = { v: 4, semilla: 7, respeto: 900, bolsa: { dinero: 99999, coches: ['cernicalo', 'guirre'], leg: { mias: ['corazon'], puestas: { motor: 'corazon' } } }, atajos: ['cristal'], camino: { hechos: ['rival:nieves'] }, calle: { estrellas: { radar1: 3 } } }; assert.ok(deAntes(v)); const e = revisar(v); assert.ok(empezando(e)); assert.equal(puestoJugador(e), 200); assert.equal(e.bolsa.dinero, nueva().bolsa.dinero); assert.deepEqual(e.bolsa.coches, [INICIAL]); assert.equal(e.calle.estrellas.radar1, 3); assert.deepEqual(e.atajos, ['cristal']); assert.ok(JSON.stringify(e.bolsa.leg).includes('corazon')); assert.ok(!deAntes(e)); assert.ok(!deAntes(null)); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))), e);
  for (const roto of [null, 3, {}, { v: 5 }, { v: 5, liga: { semana: 'x', puntos: 3, copa: { cat: 'nada' } }, camino: 4 }, { v: 5, liga: { copa: { cat: '100', ids: ['nadie'], carreras: [['tu']] } } }]) { const f = revisar(roto); assert.ok(pasoDe(f)); assert.ok(prueba(f).elenco.length); } const h = revisarHistoria({ v: 3, vistas: ['llegada', 'prologo'], tutoriales: ['mapa'] }, nueva()); assert.ok(!h.vistas.includes('prologo'));
});
test('quien empieza sabe adónde ir: una carrera, el taller y el calendario', () => {
  const e = nueva(5), h = nuevaHistoria(); assert.deepEqual(pendientes(h, e, 'menu'), ['llegada']); vista(h, 'llegada'); assert.deepEqual(pendientes(h, e, 'menu'), []); assert.equal(desafiosDe(P0, e).length, 0); let n = 0;
  for (; n < 60; n++) { const S = sitiosDe(P0, e), O = objetivo(h, e), G = paso(h, e); assert.ok(S.some(s => s.id === O.id) || TIENDAS[pasoDe(e).tienda], O.id); for (const t of [O.titulo, O.txt, O.sobre, G.titulo, G.txt, G.cual]) limpio(t); for (const s of S) limpio(detalle(e, s.id).titulo); assert.ok(abiertas(e).length >= 1); if (empezando(e)) assert.equal(abiertas(e).length, 1); corre(e, 1 + n % 4); } for (const id in TIENDAS) assert.ok(OFRECE[id.replace(/\d$/, '')], id);
});
test('cada cosa se explica una vez, al abrirse, y la guía acaba por contarlo todo', () => {
  const e = nueva(5), vistos = []; for (const S of SISTEMAS) { limpio(S.titulo); limpio(S.que); limpio(S.como); assert.ok(S.que.length + S.como.length < 260, S.id); assert.match(icono(S.icono), /<svg/); for (const k of S.tiendas || []) assert.ok(Object.keys(TIENDAS).some(t => t.replace(/\d$/, '') === k), k); }
  for (let n = 0; n < 130 && vistos.length < SISTEMAS.length; n++) { const L = porExplicar(e, vistos); assert.ok(L.length <= 2, L.map(q => q.id).join()); vistos.push(...L.map(q => q.id)); assert.deepEqual(conocidos(e).map(q => q.id).sort(), [...vistos].sort()); for (const s of sitiosDe(P0, e)) if (s.tienda) assert.ok(abierto(e, s.tienda), s.tienda); for (const g of guiaDe(e)) { limpio(g.titulo); for (const q of g.items) { limpio(q.nombre); limpio(q.texto); assert.match(icono(q.icono), /<svg/, q.icono); } } corre(e, 1); }
  assert.equal(vistos.length, SISTEMAS.length, SISTEMAS.filter(S => !vistos.includes(S.id)).map(S => S.id).join()); assert.equal(sitiosDe(P0, e).filter(s => s.clase === 'tienda').length, tiendasDe(P0).length); const todo = guiaDe(e).flatMap(g => g.items.map(q => `${q.nombre} ${q.texto} ${q.como || ''}`)).join(' '); for (const k of ['Ranking', 'Copa', 'Grande', 'apuestas', 'Mi Banda', 'Ciudad Circuito', 'Taller', 'Atajos']) assert.ok(todo.includes(k), k); assert.ok(!/territorio|Respeto|capítulo/i.test(todo), todo.match(/.{30}(territorio|Respeto|capítulo).{20}/i)?.[0]);
});
test('hay una secundaria a la vista como mucho, se explica antes, se puede hacer y sirve para algo', () => {
  const e = libre(), todos = colocarDesafios(P0), vistas = new Set(); for (let n = 0; n < 200 && vistas.size < SECUNDARIAS.length; n++) { const S = secundariaDe(e); if (S) {
    vistas.add(S.id); assert.equal(secundaria(S.id), S); assert.equal(sitiosDe(P0, e).filter(s => s.secundaria).length, S.desafio ? 0 : 1, S.id); if (S.desafio) { assert.ok(DESAFIO[S.desafio] && todos.some(d => d.id === S.desafio)); assert.ok(desafiosDe(P0, e).some(d => d.id === S.desafio)); } if (S.tipo === 'carrera') assert.ok(prueba(e, S.id).elenco.length > 0); if (S.encargo) assert.ok(TIENDAS[S.encargo.de] && planDe(S));
    const m = JSON.stringify(e.bolsa) + e.banda.vales, r = completarSecundaria(e, S.id); assert.ok(r); if (S.pieza) assert.ok(PIEZAS[S.pieza]); assert.notEqual(JSON.stringify(e.bolsa) + e.banda.vales, m, `${S.id} no da nada`); assert.equal(completarSecundaria(e, S.id), null);
  } corre(e, 3); } assert.equal(vistas.size, SECUNDARIAS.length); assert.ok(e.bolsa.coches.includes('alisio'));
  for (const S of SECUNDARIAS) { assert.equal(S.pasos.length, 3, S.id); for (const t of [S.titulo, S.txt, ...S.pasos, S.mal]) { limpio(t); assert.ok(t.length <= 150, `${S.id}: ${t.length}`); } }
});
test('diez coches por carrera: la parrilla cabe, sales sexto y todos llegan a alguna parte', () => {
  const e = libre(), Q = prueba(e), t = crearTrazado(Q.circuito, Q.hora), c = crearCarrera(t, { linea: crearTrazada(t), modo: Q.modo, elenco: Q.elenco, vueltas: 1, salida: Q.salida, modelo: e.coche }); assert.equal(c.coches.length, 10); c.avanzar(1 / 60, {}); assert.equal(c.jugador.puesto, 6);
  for (const a of c.coches) for (const b of c.coches) assert.ok(a === b || Math.hypot(a.x - b.x, a.z - b.z) > 3.2, 'salen encajados'); for (let T = 0; T < 40; T += 1 / 30) c.avanzar(1 / 30, {}); assert.ok(c.coches.filter(q => !q.esJugador).every(q => q.recorrido > 250), c.coches.map(q => q.recorrido | 0).join());
});
test('las escenas son cortas', () => { for (const [k, S] of Object.entries(ESCENAS)) assert.ok(S.lineas.length <= 4, `${k}: ${S.lineas.length}`); for (const b in BANDAS) assert.ok(ESCENAS['banda:' + b] && ESCENAS['gana:' + b], b); });
