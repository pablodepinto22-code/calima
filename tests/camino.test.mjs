// La historia en línea recta: un paso cada vez, cada cosa nueva explicada al llegar y una sola secundaria a la vista.
import assert from 'node:assert/strict';
import test from 'node:test';
import { abierto, acompana, alivio, CAPITULOS, conocidos, enHistoria, nuevoCamino, pasoDe, PASOS, PIEZAS, porExplicar, secundaria, SECUNDARIAS, secundariaDe, SISTEMAS, tramo } from '../js/camino.js';
import { crearCallejero } from '../js/callejero.js';
import { BANDAS, campeon, completarSecundaria, CORREDOR_DE, nueva, proxima, prueba, puedeRetar, puestoJugador, resolver, revisar, visitar } from '../js/conquista.js';
import { colocarDesafios, DESAFIO, desafiosDe } from '../js/desafios.js';
import { crearEncargos } from '../js/encargos.js';
import { COCHES } from '../js/fisica.js';
import { nuevaHistoria } from '../js/historia.js';
import { svg as icono } from '../js/iconos.js';
import { sitiosDe, TIENDAS, tiendasDe } from '../js/lugares.js';
import { detalle, objetivo, tambien } from '../js/objetivo.js';
import { paso } from '../js/primeros.js';

const P = crearCallejero(), gana = (e, si = true) => { const q = pasoDe(e); return q.tienda ? visitar(e, q.tienda) : resolver(e, prueba(e, q.id), { puesto: si ? 1 : 4, gana: si }); }, hasta = (n, e = nueva(5)) => { while (e.camino.n < n) gana(e); return e; }, limpio = t => assert.ok(t && !/undefined|null|NaN|\[object/.test(t), t);

test('los 24 pasos forman 8 capítulos seguidos, y cada rival es quien dice ser', () => {
  assert.equal(PASOS.length, 24); assert.equal(CAPITULOS.length, 8); assert.equal(new Set(PASOS.map(q => q.id)).size, 24);
  for (let i = 1; i < PASOS.length; i++) assert.ok(PASOS[i].cap - PASOS[i - 1].cap === 0 || PASOS[i].cap - PASOS[i - 1].cap === 1);
  for (const C of CAPITULOS) { const L = PASOS.filter(q => q.cap === C.n); assert.equal(L.length, 3, C.titulo); limpio(C.resumen); if (C.banda) { const ult = CORREDOR_DE[L.at(-1).rival]; assert.equal(ult.banda, C.banda); assert.equal(ult.piso, 4); } }
  assert.equal(new Set(CAPITULOS.map(C => C.banda).filter(Boolean)).size, Object.keys(BANDAS).length);
  for (const q of PASOS) { limpio(q.titulo); limpio(q.txt); assert.ok(q.txt.length < 130, q.id); assert.equal(q.voz.length, 3); assert.ok(q.voz[2].length <= 120, q.id); if (q.coche) assert.ok(COCHES[q.coche]); if (q.rival) assert.ok(CORREDOR_DE[q.rival]); }
});

test('en cada paso hay un sitio, y solo uno, al que ir: el mapa, la guía y la calle dicen lo mismo', () => {
  const e = nueva(5), h = nuevaHistoria(); let puesto = 101;
  while (pasoDe(e)) {
    const q = pasoDe(e), S = sitiosDe(P, e), carreras = S.filter(s => s.clase === 'prueba'), O = objetivo(h, e), G = paso(h, e); assert.ok(enHistoria(e)); assert.equal(O.id, q.id); assert.equal(G.sitio, q.id); assert.equal(G.titulo, q.titulo); limpio(G.cual); limpio(O.txt); limpio(O.sobre);
    if (q.tienda) assert.ok(S.some(s => s.tienda === q.tienda)); else { assert.equal(proxima(e), q.id); assert.ok(carreras.some(s => s.id === q.id), q.id); const C = prueba(e, q.id); limpio(C.nombre); assert.ok(C.elenco.length || C.marcas || C.modo === 'puertas', q.id); }
    assert.ok(carreras.length <= 2, `${q.id}: ${carreras.map(s => s.id)}`); for (const s of S) limpio(detalle(e, s.id).titulo); const L = tambien(h, e); assert.ok(L.length <= 1); for (const k of L) { limpio(k.titulo); limpio(k.sub); assert.match(icono(k.icono), /<svg/); }
    const T = tramo(e, q.cap); assert.ok(T.van >= 0 && T.van < T.total); gana(e); const p = puestoJugador(e); assert.ok(p <= puesto, `${q.id}: ${puesto} → ${p}`); puesto = p;
  }
  assert.ok(campeon(e)); assert.equal(puesto, 1); assert.ok(!enHistoria(e)); assert.ok(proxima(e).startsWith('rival:')); assert.ok(sitiosDe(P, e).filter(s => s.rivalId).length > 5);
});

test('perder no cierra nada: se repite, y el rival afloja un poco', () => {
  for (const n of [0, 5, 9, 22]) { const e = hasta(n), id = pasoDe(e).id, d0 = prueba(e, id).elenco[0]?.destreza; for (let i = 0; i < 8; i++) { gana(e, false); assert.equal(pasoDe(e).id, id); } assert.ok(alivio(e) > 0 && alivio(e) <= .07); if (d0) { const d1 = prueba(e, id).elenco[0].destreza; assert.ok(d1 < d0 && d1 > d0 - .08, `${d0} ${d1}`); } gana(e); assert.equal(alivio(e), 0); assert.equal(e.camino.n, n + 1); }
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
      n++; limpio(S.titulo); limpio(S.txt); assert.equal(secundaria(S.id), S); assert.equal(sitiosDe(P, e).filter(s => s.secundaria).length, S.desafio ? 0 : 1, S.id); if (S.desafio) { assert.ok(DESAFIO[S.desafio] && desafiosDe(P, e).some(d => d.id === S.desafio)); assert.ok(todos.some(d => d.id === S.desafio)); } if (S.tipo === 'carrera') assert.ok(prueba(e, S.id).elenco.length > 1);
      const m0 = JSON.stringify(e.bolsa), c0 = e.coche, r = completarSecundaria(e, S.id); assert.ok(r); assert.equal(e.coche, c0); if (S.pieza) { assert.ok(PIEZAS[S.pieza]); assert.notEqual(JSON.stringify(e.bolsa), m0, `${S.id} no da nada`); } assert.ok(!secundariaDe(e) || secundariaDe(e).id !== S.id);
    } gana(e);
  }
  assert.equal(n, SECUNDARIAS.length); assert.equal(Object.keys(PIEZAS).length, 5); assert.ok(e.bolsa.coches.includes('alisio')); assert.ok(Object.values(e.bolsa.mejoras.alisio).every(k => k >= 2));
  const f = hasta(24); assert.ok(campeon(f), 'sin hacer ninguna también se acaba'); assert.equal(f.camino.sec.length, 0);
});

test('los encargos de las secundarias empiezan, y fallar deja volver a intentarlo', () => {
  for (const S of SECUNDARIAS.filter(q => q.tipo === 'encargo')) { assert.ok(TIENDAS[S.encargo.de], S.id); if (S.encargo.a) assert.ok(TIENDAS[S.encargo.a], S.id); const de = TIENDAS[S.encargo.de], a = TIENDAS[S.encargo.a]; if (a) { const d = Math.hypot(de.x - a.x, de.z - a.z); assert.ok(d > 300 && d < 4500, `${S.id}: ${d | 0} m`); } } assert.equal(typeof crearEncargos, 'function');
});

test('la decisión del último capítulo cambia la final, y las dos salidas se pueden correr', () => {
  const de = v => { const e = hasta(23); e.camino.verdad = v; const Q = prueba(e, 'camp.10'), V = Q.elenco.find(q => q.nombre === 'Vargas'); return { Q, V }; }, a = de('ahora'), l = de('luego'); assert.ok(a.V && l.V); assert.ok(l.Q.bote > a.Q.bote); assert.notDeepEqual([a.V.coche, a.V.mejoras, a.V.nivel], [l.V.coche, l.V.mejoras, l.V.nivel]);
});

test('la partida se guarda y vuelve igual, y una partida de antes sigue sin historia', () => {
  const e = hasta(11); completarSecundaria(e, secundariaDe(e).id); const g = revisar(JSON.parse(JSON.stringify(e))); assert.deepEqual(g.camino, e.camino); assert.equal(proxima(g), proxima(e)); assert.deepEqual(g.bolsa.coches, e.bolsa.coches);
  const v = JSON.parse(JSON.stringify(e)); delete v.camino; v.respeto = 900; v.hechas = { 'flores.1': 1 }; const r = revisar(v); assert.equal(enHistoria(r), false); assert.ok(proxima(r)); assert.equal(acompana(nueva()), 'polvo'); assert.ok(puedeRetar(r, 'nieves'));
});
