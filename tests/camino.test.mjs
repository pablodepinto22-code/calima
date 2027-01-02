// La historia: misiones que abren otras, cada cosa nueva explicada al llegar, una sola secundaria a la vista y un Ranking que sube y baja sin cortar el camino.
import assert from 'node:assert/strict';
import test from 'node:test';
import { abiertas, abierto, acompana, alivio, avanzar, CAPITULOS, conocidos, enHistoria, nuevoCamino, pasoDe, pasoDeId, PASOS, PIEZAS, planDe, porExplicar, revisarCamino, secundaria, SECUNDARIAS, secundariaDe, seguirPaso, SISTEMAS, tramo } from '../js/camino.js';
import { crearCallejero } from '../js/callejero.js';
import { BANDAS, campeon, completarSecundaria, CORREDOR_DE, nueva, proxima, prueba, puedeRetar, puestoJugador, resolver, revisar, visitar } from '../js/conquista.js';
import { colocarDesafios, DESAFIO, desafiosDe } from '../js/desafios.js';
import { crearEncargos } from '../js/encargos.js';
import { COCHES } from '../js/fisica.js';
import { ESCENAS, nuevaHistoria } from '../js/historia.js';
import { svg as icono } from '../js/iconos.js';
import { anfitrion, sitiosDe, TIENDAS, tiendasDe } from '../js/lugares.js';
import { contar } from '../js/mapa-isla.js';
import { detalle, objetivo, tambien } from '../js/objetivo.js';
import { paso } from '../js/primeros.js';
import { cumplir, esReto, HITOS, PLAZA, prima, retosDe, talonDe } from '../js/puestos.js';

const P = crearCallejero(), corre = q => q.tipo === 'carrera' || q.tipo === 'final', gana = (e, si = true, q = pasoDe(e)) => q.tienda ? visitar(e, q.tienda) : corre(q) ? resolver(e, prueba(e, q.id), { puesto: si ? 1 : 4, gana: si }) : cumplir(e, q.id)?.pasa || [], hasta = (id, e = nueva(5)) => { while (!e.camino.hechos.includes(id)) gana(e); return e; }, limpio = t => assert.ok(t && !/undefined|null|NaN|\[object/.test(t), t);
const DE_LIDER = Object.keys(BANDAS).map(b => [b, CAPITULOS.find(C => C.banda === b)]);

test('las misiones forman once capítulos, cada una abre la siguiente y ninguna queda fuera', () => {
  assert.equal(CAPITULOS.length, 11); assert.ok(PASOS.length >= 40); assert.equal(new Set(PASOS.map(q => q.id)).size, PASOS.length);
  for (const q of PASOS) {
    limpio(q.titulo); limpio(q.txt); assert.ok(q.txt.length < 130, q.id); assert.equal(q.voz.length, 3); assert.ok(q.voz[2].length <= 120, q.id); if (q.coche) assert.ok(COCHES[q.coche]); if (q.rival) assert.ok(CORREDOR_DE[q.rival]); if (q.bote) assert.match(icono(q.icono || 'historia'), /<svg/);
    for (const t of q.tras) { const A = pasoDeId(t); assert.ok(A, `${q.id}: ${t}`); assert.ok(PASOS.indexOf(A) < PASOS.indexOf(q) && q.cap - A.cap <= 1, `${t} → ${q.id}`); } if (q !== PASOS[0]) assert.ok(q.tras.length, q.id);
    if (q.tipo === 'cita') { assert.equal(ESCENAS[q.id]?.cuando, 'cita', q.id); assert.ok(ESCENAS[q.id].lineas.some(l => l[0] === q.quien), q.id); } if (q.tipo === 'encargo') assert.equal(planDe(q).length, 3); if (q.tipo === 'desafio') assert.ok(DESAFIO[q.desafio]);
  }
  for (const S of Object.values(ESCENAS)) if (S.cuando === 'tras') assert.ok(pasoDeId(S.paso), S.titulo);
  for (const C of CAPITULOS) { const L = PASOS.filter(q => q.cap === C.n); assert.ok(L.length >= 2, C.titulo); limpio(C.resumen); if (C.n > 1) assert.ok(ESCENAS['cap:' + C.n], C.titulo); if (C.banda) { const ult = CORREDOR_DE[L.at(-1).rival]; assert.equal(ult.banda, C.banda); assert.equal(ult.piso, 4); } }
  assert.ok(DE_LIDER.every(([, C]) => C));
});

test('hay varias misiones abiertas a la vez, se hacen en cualquier orden y siempre se llega al final', () => {
  for (const s of [1, 2, 3, 4, 5, 6]) {
    const e = nueva(s), h = nuevaHistoria(); let r = s * 7919, varias = 0, n = 0;
    while (pasoDe(e)) {
      const L = abiertas(e); assert.ok(L.length >= 1 && L.length <= 3, L.map(q => q.id).join()); if (L.length > 1) varias++; r = (r * 1103 + 12345) % 2147483648; const q = L[r % L.length]; assert.ok(seguirPaso(e, q.id)); assert.equal(pasoDe(e), q); assert.equal(paso(h, e).id, q.id);
      const faltan = L.filter(x => x !== q); assert.ok(gana(e)); assert.ok(e.camino.hechos.includes(q.id)); for (const x of faltan) assert.ok(x.id === 'plaza' || abiertas(e).includes(x), `${q.id} cierra ${x.id}`); assert.ok(++n < 60);
    }
    assert.ok(campeon(e)); assert.equal(puestoJugador(e), 1); assert.ok(varias >= 12, varias); assert.equal(e.camino.n, PASOS.length);
  }
  const e = nueva(5); assert.equal(seguirPaso(e, 'camp.10'), false); assert.equal(avanzar(e, 'camp.10'), null); assert.equal(e.camino.n, 0);
});

test('el mapa, la guía y la calle dicen lo mismo de cada misión abierta', () => {
  const e = nueva(5), h = nuevaHistoria();
  while (pasoDe(e)) {
    const q = pasoDe(e), S = sitiosDe(P, e), D = desafiosDe(P, e), O = objetivo(h, e), G = paso(h, e); assert.ok(enHistoria(e)); assert.equal(O.id, q.id); assert.equal(G.titulo, q.titulo); limpio(G.cual); limpio(O.txt); limpio(O.sobre);
    for (const x of abiertas(e)) {
      const T = detalle(e, x.id); limpio(T.titulo); limpio(T.que); assert.match(icono(T.icono), /<svg/, x.id);
      if (x.tienda) assert.ok(S.some(s => s.tienda === x.tienda)); else if (x.desafio) assert.ok(D.some(s => s.id === x.desafio)); else { const s = S.filter(k => k.id === x.id); assert.equal(s.length, 1, x.id); limpio(s[0].nombre); if (x.tipo === 'cita') assert.equal(anfitrion(s[0]), x.quien); }
      if (corre(x)) { const C = prueba(e, x.id); assert.equal(C.id, x.id); limpio(C.nombre); assert.ok(C.elenco.length || C.marcas || C.modo === 'puertas', x.id); if (x.rival && !x.modo) assert.ok(puedeRetar(e, x.rival).ok); }
    }
    assert.ok(prueba(e, proxima(e)).id); assert.ok(S.filter(s => s.historia).length <= 3); for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) if (S[i].historia) assert.ok(Math.hypot(S[i].x - S[j].x, S[i].z - S[j].z) > 30, `${S[i].id} ${S[j].id}`);
    const L = tambien(h, e); assert.ok(L.length <= 1); for (const k of L) { limpio(k.titulo); limpio(k.sub); } const T = tramo(e, q.cap); assert.ok(T.van >= 0 && T.van < T.total); for (const f of contar(e, gana(e).pasa || [])) limpio(f.txt);
  }
  assert.ok(!enHistoria(e)); assert.ok(proxima(e).startsWith('rival:')); assert.ok(sitiosDe(P, e).filter(s => s.rivalId).length > 5);
});

test('perder no cierra nada: se repite, y el rival afloja un poco', () => {
  for (const id of ['', 'rival:suso', 'rival:tirma', 'camp.1']) {
    const e = id ? hasta(id) : nueva(5); while (!corre(pasoDe(e))) gana(e); const q = pasoDe(e).id, d0 = prueba(e, q).elenco[0]?.destreza; for (let i = 0; i < 8; i++) { gana(e, false); assert.equal(pasoDe(e).id, q); } assert.ok(alivio(e) > 0 && alivio(e) <= .12); if (d0) { const d1 = prueba(e, q).elenco[0].destreza; assert.ok(d1 < d0 && d1 > d0 - .13, `${d0} ${d1}`); } gana(e); assert.equal(alivio(e), 0); assert.ok(e.camino.hechos.includes(q));
  }
});

test('el Ranking sube al ganar y baja al perder, pero insistir en una misión no hunde a nadie', () => {
  const e = hasta('cita:bentor'), q = abiertas(e).find(corre), a = puestoJugador(e); gana(e, false, q); const b = puestoJugador(e); assert.ok(b > a && b <= a + 3, `${a} ${b}`); gana(e, false, q); const c = puestoJugador(e); assert.ok(c >= b); for (let i = 0; i < 6; i++) gana(e, false, q); assert.ok(puestoJugador(e) <= c + 2, 'solo se cuela quien te pisa los talones'); const d = puestoJugador(e); gana(e, true, q); assert.ok(puestoJugador(e) < d);
  // Quien pierde siempre una vez antes de ganar no llega solo al puesto 10: para eso están los retos. Y la final no se le cierra
  const f = nueva(9); let plaza = 0; while (pasoDe(f)) { const k = pasoDe(f); if (corre(k)) gana(f, false, k); if (k.id === 'plaza') plaza = puestoJugador(f); gana(f, true, k); } assert.ok(plaza > PLAZA + 15, plaza); assert.ok(campeon(f));
});

test('los retos dan el sitio de quien pierde, cuestan tres puestos y no salen hasta que se explican', () => {
  const e = nueva(5); assert.deepEqual(retosDe(e), []); hasta('rival:suso', e); let n = 0;
  for (let k = 0; k < 12; k++) {
    const L = retosDe(e); assert.ok(L.length <= 3); if (!L.length) break; const R = L[0], yo = puestoJugador(e); assert.ok(R.puesto < yo); assert.ok(esReto(e, R.id) && puedeRetar(e, R.id).ok); const C = prueba(e, 'rival:' + R.id); assert.equal(C.reto, R.puesto); assert.ok(C.elenco.length || C.modo === 'puertas' || C.marcas);
    const r = resolver(e, C, { puesto: k % 4 === 3 ? 5 : 1, gana: k % 4 !== 3 }); for (const f of contar(e, r)) limpio(f.txt); const ya = puestoJugador(e); if (k % 4 === 3) assert.ok(ya >= yo + 3 && ya <= yo + 4, `${yo} ${ya}`); else { assert.ok(ya <= R.puesto + 1, `${R.puesto} ${ya}`); n++; }
  }
  assert.ok(n > 6); assert.equal(e.camino.hechos.at(-1), 'rival:suso', 'un reto no mueve la historia'); assert.ok(!retosDe(e).some(R => PASOS.some(q => q.rival === R.id)));
});

test('alguien te pisa los talones: si se le deja, pasa; si se le gana, se va', () => {
  const e = hasta('rival:mateo'); let n = 0; while (!talonDe(e) && n++ < 9) gana(e, false, abiertas(e).find(corre) || PASOS[0]); const T = talonDe(e); assert.ok(T); assert.ok(T.puesto > puestoJugador(e)); const f = revisar(JSON.parse(JSON.stringify(e))); assert.deepEqual(f.ranking.talon, e.ranking.talon); const r = resolver(f, prueba(f, 'rival:' + T.id), { puesto: 1, gana: true }); assert.ok(r.some(q => q.tipo === 'talon' && q.que === 'fuera')); assert.equal(talonDe(f), null);
  const suso = 'rival:suso'; let paso2 = null; for (let k = 0; k < 6 && !paso2; k++) paso2 = resolver(e, prueba(e, suso), { puesto: 1, gana: true }).find(q => q.que === 'pasa'); assert.ok(paso2);
});

test('un puesto mejor paga más, cada tramo de la lista da su premio una vez y el 10 abre la final sin repesca', () => {
  const e = hasta('rival:ubay'), q = abiertas(e).find(corre).id, antes = prueba(e, q).bote, p0 = prima(e); for (let k = 0; k < 40 && retosDe(e).length; k++) resolver(e, prueba(e, 'rival:' + retosDe(e).at(-1).id), { puesto: 1, gana: true }); assert.ok(puestoJugador(e) <= PLAZA, puestoJugador(e)); assert.ok(prima(e) > p0 && prueba(e, q).bote > antes); assert.deepEqual([...e.ranking.hitos].sort((a, b) => a - b), HITOS.map(H => H.puesto).sort((a, b) => a - b));
  hasta('rival:bruno', e); assert.ok(e.camino.hechos.includes('plaza'), 'con el puesto 10 no hay repesca'); assert.ok(!abiertas(e).some(x => x.id === 'plaza'));
});

test('cada cosa se explica una vez, al abrirse, y nunca dos de golpe', () => {
  const e = nueva(5), vistos = []; for (const S of SISTEMAS) { limpio(S.titulo); limpio(S.que); limpio(S.como); assert.ok(S.que.length + S.como.length < 260, S.id); assert.match(icono(S.icono), /<svg/); for (const k of S.tiendas || []) assert.ok(Object.keys(TIENDAS).some(t => t.replace(/\d$/, '') === k), k); }
  for (;;) { const L = porExplicar(e, vistos); assert.ok(L.length <= 1, `${e.camino.n}: ${L.map(q => q.id)}`); vistos.push(...L.map(q => q.id)); assert.deepEqual(conocidos(e).map(q => q.id).sort(), [...vistos].sort()); for (const s of sitiosDe(P, e)) if (s.tienda) assert.ok(abierto(e, s.tienda), s.tienda); if (!pasoDe(e)) break; gana(e); }
  assert.equal(vistos.length, SISTEMAS.length); assert.equal(sitiosDe(P, e).filter(s => s.clase === 'tienda').length, tiendasDe(P).length); assert.deepEqual(porExplicar({ ...nueva(), camino: { ...nuevoCamino(), libre: true } }, []), []);
});

test('hay una secundaria a la vista como mucho, se puede hacer y sirve para algo', () => {
  const e = nueva(5), todos = colocarDesafios(P); assert.equal(desafiosDe(P, e).length, 0); assert.equal(secundariaDe(e), null); let n = 0;
  while (pasoDe(e)) {
    const S = secundariaDe(e); if (S) {
      n++; limpio(S.titulo); limpio(S.txt); assert.equal(secundaria(S.id), S); assert.equal(sitiosDe(P, e).filter(s => s.secundaria).length, S.desafio ? 0 : 1, S.id); if (S.desafio) { assert.ok(DESAFIO[S.desafio] && desafiosDe(P, e).some(d => d.id === S.desafio)); assert.ok(todos.some(d => d.id === S.desafio)); } if (S.tipo === 'carrera') assert.ok(prueba(e, S.id).elenco.length > 0);
      const m0 = JSON.stringify(e.bolsa), c0 = e.coche, r = completarSecundaria(e, S.id); assert.ok(r); assert.equal(e.coche, c0); if (S.pieza) { assert.ok(PIEZAS[S.pieza]); assert.notEqual(JSON.stringify(e.bolsa), m0, `${S.id} no da nada`); } assert.ok(!secundariaDe(e) || secundariaDe(e).id !== S.id);
    } gana(e);
  }
  assert.equal(n, SECUNDARIAS.length); assert.equal(Object.keys(PIEZAS).length, 5); assert.ok(e.bolsa.coches.includes('alisio')); assert.ok(Object.values(e.bolsa.mejoras.alisio).every(k => k >= 2));
  const f = hasta('camp.10'); assert.ok(campeon(f), 'sin hacer ninguna también se acaba'); assert.equal(f.camino.sec.length, 0);
});

test('los encargos de las secundarias empiezan, y fallar deja volver a intentarlo', () => {
  for (const S of [...SECUNDARIAS, ...PASOS].filter(q => q.tipo === 'encargo')) { assert.ok(TIENDAS[S.encargo.de], S.id); if (S.encargo.a) assert.ok(TIENDAS[S.encargo.a], S.id); const de = TIENDAS[S.encargo.de], a = TIENDAS[S.encargo.a]; if (a) { const d = Math.hypot(de.x - a.x, de.z - a.z); assert.ok(d > 300 && d < 4500, `${S.id}: ${d | 0} m`); } } assert.equal(typeof crearEncargos, 'function');
});

test('la decisión del último capítulo cambia la final, y las dos salidas se pueden correr', () => {
  const de = v => { const e = hasta('camp.6'); e.camino.verdad = v; const Q = prueba(e, 'camp.10'), V = Q.elenco.find(q => q.nombre === 'Vargas'); return { Q, V }; }, a = de('ahora'), l = de('luego'); assert.ok(a.V && l.V); assert.ok(l.Q.bote > a.Q.bote); assert.notDeepEqual([a.V.coche, a.V.mejoras, a.V.nivel], [l.V.coche, l.V.mejoras, l.V.nivel]);
});

test('la partida se guarda y vuelve igual, y una partida de antes sigue sin historia', () => {
  const e = hasta('rival:jonay'); gana(e, false, abiertas(e).find(corre)); completarSecundaria(e, secundariaDe(e).id); const g = revisar(JSON.parse(JSON.stringify(e))); assert.deepEqual(g.camino, e.camino); assert.equal(proxima(g), proxima(e)); assert.deepEqual(g.bolsa.coches, e.bolsa.coches);
  const v = JSON.parse(JSON.stringify(e)); delete v.camino; v.respeto = 900; v.hechas = { 'flores.1': 1 }; const r = revisar(v); assert.equal(enHistoria(r), false); assert.ok(proxima(r)); assert.equal(acompana(nueva()), 'polvo'); assert.ok(puedeRetar(r, 'nieves'));
});

test('una partida de la 0.72, que iba por número de paso, sigue por donde estaba', () => {
  const de = n => revisarCamino({ n, sec: ['sec:gomas'], verdad: null, libre: false }); assert.equal(de(0).hechos.length, 0); for (const [n, id, toca] of [[3, 'rival:chano', 'caja'], [6, 'rival:mateo', 'mensajero'], [12, 'rival:ubay', 'rival:lukas'], [21, 'rival:bruno', 'firmas'], [24, 'camp.10', null]]) { const c = de(n), e = { ronda: 1, camino: c }; assert.ok(c.hechos.includes(id), id); assert.equal(abiertas(e)[0]?.id ?? null, toca); assert.deepEqual(c.sec, ['sec:gomas']); }
  const roto = revisarCamino({ hechos: ['camp.10', 'rival:nieves', 'nada', 'rival:nieves'], va: 'nada', sec: 3 }); assert.deepEqual(roto.hechos, ['rival:nieves']); assert.equal(roto.va, null);
});

test('cada secundaria explica cómo se hace, qué da y qué hacer si sale mal', () => {
  for (const S of SECUNDARIAS) { assert.equal(S.pasos.length, 3, S.id); for (const t of [...S.pasos, S.mal]) { limpio(t); assert.ok(t.length <= 110, `${S.id}: ${t.length}`); } }
  const D = DESAFIO.frenada1.marcas[0]; assert.ok(SECUNDARIAS.find(S => S.desafio === 'frenada1').txt.includes(`${D} metros`));
});

test('los premios por puesto no llegan de golpe: ni por la repesca ni por traer una partida antigua', () => {
  const e = nueva(9); while (!abiertas(e).some(q => q.id === 'plaza')) { const q = pasoDe(e); if (corre(q)) gana(e, false, q); gana(e, true, q); } assert.ok(puestoJugador(e) > PLAZA); const r = resolver(e, prueba(e, 'plaza'), { puesto: 1, gana: true }); assert.equal(puestoJugador(e), PLAZA); assert.ok(!r.some(q => q.tipo === 'hito'));
  const v = JSON.parse(JSON.stringify(hasta('rival:tino'))); delete v.ranking.hitos; const f = revisar(v), q = abiertas(f).find(corre); assert.ok(f.ranking.hitos.includes(50)); assert.ok(!resolver(f, prueba(f, q.id), { puesto: 1, gana: true }).some(x => x.tipo === 'hito' && x.puesto >= 50));
});
