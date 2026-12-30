import assert from 'node:assert/strict';
import test from 'node:test';
import { BANDAS, FINALISIMA, campeon, dueloListo, nueva, polvoListo, prueba, resolver, retoDe, terminada, ZONAS_MAPA } from '../js/conquista.js';
import { capitulo, ESCENAS, GENTE, nuevaHistoria, pendientes, revisarHistoria, siguiente, vista } from '../js/historia.js';
import { crearPersona, GESTOS3, PERSONAS, POSES, triangulos } from '../js/personas.js';
import { crearNoche, ELENCO0, RUTA0, SALE0, VOCES0 } from '../js/noche.js';
import { iguales, NIVELES } from '../js/economia.js';
import { crearEscuela, LECCIONES } from '../js/escuela.js';
import { crearCarrera } from '../js/carrera.js';
import { crearRadio, FRASES } from '../js/radio.js';
import { BANDA, preparar, temaDe, TEMAS } from '../js/temas.js';
import { readFileSync } from 'node:fs';
import { crearPiloto, decidir } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { PELDANOS } from '../js/escalera.js';
import { aspectoDe } from '../js/caras.js';
import { apuntarNota } from '../js/libreta.js';

test('cada escena tiene quien la diga, con retrato, gesto y un texto que cabe', () => {
  for (const [k, S] of Object.entries(ESCENAS)) { assert.ok(S.titulo && S.lineas.length, k); for (const [p, g, txt] of S.lineas) { assert.ok(p === 'acto' || GENTE[p] && (PERSONAS.includes(p) || PELDANOS[p] || aspectoDe(p)), `${k}: ${p}`); assert.ok(GESTOS3[g], `${k}: ${g}`); assert.ok(txt.length > 3 && txt.length <= 160, `${k}: ${txt.length} letras`); } }
  for (const b of Object.keys(BANDAS)) for (const q of ['banda', 'reto', 'tirar', 'pierde', 'hilo', 'final', 'fin']) assert.ok(ESCENAS[`${q}:${b}`], q + b);
  for (const z of Object.keys(ZONAS_MAPA)) assert.ok(ESCENAS['zona:' + z], z); for (const q of [...Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas), ...FINALISIMA.pruebas]) assert.ok(q.modo === 'circuito' || ESCENAS['modo:' + q.modo], q.modo);
});
test('cada personaje es una malla sana, con sus huesos en cualquier gesto y postura', () => {
  for (const q of PERSONAS) { const a = crearPersona(q), g = a.raiz.children[0].geometry, P = g.attributes.position.array, n = P.length / 3; assert.ok(triangulos(q) < 36000 && triangulos(q, true) < 18000, `${q}: ${triangulos(q)} y ${triangulos(q, true)}`); assert.ok(P.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite), q); assert.ok(g.index.array.every(i => i < n));
    for (const k of Object.keys(GESTOS3)) for (const p of [null, ...Object.keys(POSES)]) { a.actua(k, p); a.habla = true; for (let i = 0; i < 3; i++) a.paso(.2); assert.ok(a.u.uH.value.every(m => m.elements.every(Number.isFinite)), q + k + p); } }
});
// tu: lo que corre de más el coche de quien juega, para probar con alguien imposible de bueno
const primeraNoche = (mano, tu = 1, trampa = null) => {
  const t = primeraNoche.t ||= crearTrazado(RUTA0), linea = primeraNoche.l ||= crearTrazada(t), e = crearCarrera(t, { modo: 'travesia', modelo: 'alisio', linea, elenco: ELENCO0, desde: SALE0, mejoras: iguales(3) }), N = crearNoche(e, t), p = crearPiloto(mano, 0, 1), yo = e.jugador, L = []; let T = 0, cerca = 0;
  if (tu !== 1) { const m = yo.modelo; yo.modelo = { ...m, potencia: m.potencia * tu, punta: m.punta * tu, agarre: m.agarre * tu, frenada: m.frenada * tu }; }
  while (N.resultado === null && T < 260) { e.avanzar(1 / 30, e.estado === 'cuenta' ? {} : { ...decidir(p, yo, e.coches, t, linea, 0, 1 / 30) }); N.paso(1 / 30); trampa?.(N, e, t); e.sucesos.length = 0; T += 1 / 30; if (N.avance < .45 && N.delante < 90) cerca++; }
  return { N, e, cerca, yo };
};
test('la primera noche se pierde siempre, y Polvo se deja ver al principio', () => {
  for (const mano of [.9, 1, 1.1]) { const { N, e, cerca } = primeraNoche(mano); assert.equal(N.resultado, 'pierde', `mano ${mano}`); assert.ok(e.puestoEquipo() > 1); assert.ok(cerca > 350, `se ve ${cerca}`); }
});
test('ni con un coche imposible ni bloqueando a Polvo se cruza la meta por delante', () => {
  for (const tu of [1.5, 2.2]) { const { N, e, yo } = primeraNoche(1.2, tu); assert.ok(['pierde', 'embiste'].includes(N.resultado), `${tu}: ${N.resultado}`); if (N.resultado === 'embiste') assert.ok(yo.recorrido < e.meta, 'lo echan antes de la meta'); }
  // Polvo clavado contra una pared en cada ocasión: vuelve, o te echa
  const { N, e, yo } = primeraNoche(1, 1.2, (N, e) => { if (e.tiempo % 9 < 4) { N.polvo.vx = N.polvo.vz = 0; N.polvo.dano.total = 1; } }); assert.notEqual(N.resultado, null); assert.ok(yo.recorrido < e.meta || N.polvo.tiempoFin < yo.tiempoFin);
});
test('por la radio, la primera noche va en orden y cabe', () => {
  assert.ok(VOCES0.every(([f, q, x], i) => GENTE[q] && x.length <= 70 && f < 1 && (!i || f > VOCES0[i - 1][0])));
});
test('lo que te quitan la primera noche vuelve al rendir a cada banda', () => {
  const e = nueva(4), n0 = e.bolsa.dinero; for (const b of Object.keys(BANDAS)) { const q = resolver(e, prueba(e, 'duelo:' + b), { puesto: 1, gana: true }).find(x => x.tipo === 'rendida'); assert.ok(q.devuelve.que && (q.devuelve.txt || q.devuelve.dinero), b); } assert.ok(e.bolsa.dinero > n0 + 4000); assert.ok(e.bolsa.coches.includes('alisio')); assert.equal(e.bolsa.mejoras.alisio.motor, NIVELES); assert.ok(e.bolsa.mejoras.cernicalo.gomas >= 1 && e.bolsa.mejoras.cernicalo.direccion >= 1);
});
test('las viñetas existen, su texto cabe y cada banda cuenta un recuerdo', () => {
  for (const [k, S] of Object.entries(ESCENAS)) for (const txt of S.recuerdos || []) { assert.ok(txt.length > 3 && txt.length <= 90, `${k}: ${txt}`); }
  const R = Object.keys(BANDAS).map(b => ESCENAS['hilo:' + b].recuerdos); assert.ok(R.every(q => q.length === 1)); assert.deepEqual(R.flat().sort(), [...ESCENAS.isla.recuerdos].sort());
});
test('los nueve capítulos van en orden y ninguno se salta', () => {
  const e = nueva(5), h = nuevaHistoria(), V = [capitulo(e).n]; let n = 0; while (!campeon(e) && n++ < 260) { const P = prueba(e, siguiente(h, e).id); resolver(e, P, { puesto: 1, gana: true }); const K = capitulo(e).n; if (K !== V[V.length - 1]) V.push(K); }
  assert.deepEqual(V, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});
// Juega la historia siguiendo siempre lo que propone, y apunta las escenas en el orden en que salen
function jugar(semilla, falla = 0) {
  const e = nueva(semilla), h = nuevaHistoria(), L = [], ver = l => { for (const k of l) { L.push(k); vista(h, k); } }; let n = 0; ver(['prologo', 'prologo:apuesta', 'prologo:cae', 'prologo:taller']); ver(pendientes(h, e, 'menu'));
  while (!campeon(e) && n++ < 260) { const Q = siguiente(h, e), P = prueba(e, Q.id), gana = !falla || n % falla !== 0; ver(pendientes(h, e, 'antes', P)); const q = { puesto: gana ? 1 : 4, gana }; if (P.id === 'vuelta' && gana) h.vueltas++; resolver(e, P, q); if (gana && P.zona) q.nota = apuntarNota(h, e, P.zona); ver(pendientes(h, e, 'despues', P, q)); ver(pendientes(h, e, 'menu')); }
  return { e, h, L, n };
}
test('siguiendo la historia se llega al final y ninguna escena sale dos veces', () => {
  for (const [s, f] of [[7, 0], [3, 4], [91, 3]]) {
    const { e, L, n } = jugar(s, f); assert.ok(terminada(e), `semilla ${s}: ${n} pruebas`); assert.equal(L[0], 'prologo'); assert.equal(L[L.length - 2], 'vuelta:gana'); assert.equal(L[L.length - 1], 'epilogo'); assert.equal(new Set(L).size, L.length, L.join());
    for (const b of Object.keys(BANDAS)) { const o = ['banda', 'reto', 'tirar', 'hilo', 'final', 'fin'].map(q => L.indexOf(`${q}:${b}`)); assert.ok(o[0] >= 0 && o.every((v, i) => !i || v > o[i - 1]), `${b} ${o}`); } for (const z of Object.keys(ZONAS_MAPA)) { assert.ok(L.includes('zona:' + z), z); if (!f) assert.ok(L.filter(k => k === 'nota:' + z).length <= 1, z); } assert.ok(L.indexOf('isla') > L.indexOf('hilos5') && L.indexOf('verja') > L.indexOf('isla') && L.indexOf('calima') > L.indexOf('verja') && L.indexOf('vuelta:antes') > L.indexOf('calima'));
  }
});
test('lo próximo que propone se puede correr siempre', () => {
  const e = nueva(5), h = nuevaHistoria(); for (let n = 0; n < 125; n++) { const Q = siguiente(h, e); if (/^(cara|duelo):/.test(Q.id)) { const b = Q.id.split(':')[1]; assert.ok(dueloListo(e, b)); assert.equal(Q.id, retoDe(e, b)); } else if (Q.id.startsWith('final.')) assert.ok(terminada(e) && !e.hechas[Q.id]); else if (Q.id !== 'vuelta') assert.ok(prueba(e, Q.id).zona); else assert.ok(polvoListo(e)); const P = prueba(e, Q.id); assert.ok(P.nombre && Q.txt && Q.accion); resolver(e, P, { puesto: 1, gana: true }); }
  assert.ok(campeon(e));
});
test('una partida de antes no repite lo vivido, y lo guardado se recupera aunque llegue roto', () => {
  const { e, h } = jugar(7); const orden = q => ({ ...q, vistas: [...q.vistas].sort() }); assert.deepEqual(orden(revisarHistoria(JSON.parse(JSON.stringify(h)), e)), orden({ ...h, taller: true }));
  const vieja = nueva(); for (const z of ['flores', 'flores', 'cono']) resolver(vieja, prueba(vieja, z), { puesto: 1 }); const g = revisarHistoria(undefined, vieja); assert.deepEqual(pendientes(g, vieja, 'menu').filter(k => k !== 'pulso'), []); assert.ok(g.vistas.includes('banda:risco') && !g.vistas.includes('banda:brezo'));
  for (const mala of [null, 5, {}, { v: 1, vistas: 'x', vueltas: -4 }, { v: 1, vistas: ['nada', 'prologo'], escuela: 'si' }]) { const q = revisarHistoria(mala, nueva()); assert.equal(q.escuela, false); assert.equal(q.vueltas, 0); assert.ok(q.vistas.every(k => ESCENAS[k])); }
});
test('la escuela se aprueba conduciendo, lección a lección', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t), e = crearCarrera(t, { modo: 'libre', modelo: 'cernicalo', linea, elenco: [], aliado: { nombre: 'Guaci', coche: 'perenquen', destreza: .9, arrojo: .6, rol: 'estela' }, soloChapa: true });
  while (e.estado !== 'carrera') e.avanzar(1 / 60, {}); const E = crearEscuela(e), p = crearPiloto(.72), hechas = {}; let T = 0, dT = 0, q = '';
  for (; T < 330 && q !== 'fin'; T += 1 / 60) {
    const c = e.jugador, L = E.leccion.id, m = { ...decidir(p, c, e.coches, t, linea, 0, 1 / 60) }; m.nitro = L === 'turbo'; m.equipo = L === 'equipo'; dT += 1 / 60;
    if (L === 'freno' && c.vel * 3.6 > 74) p.para = true; if (p.para) { m.gas = 0; m.freno = 1; if (c.vel * 3.6 < 28 || L !== 'freno') p.para = false; }
    if (L === 'derrape' && Math.abs(m.giro) > .3 && c.vel > 12) { m.giro = Math.sign(m.giro); const frena = dT % 1.4 < .4; m.firme = false; m.mano = frena; m.freno = 0; m.gas = 1; }
    if (L === 'rebufo') p.dMeta = e.amigo.d; else p.dMeta = undefined; p.siempre = L === 'atajo' ? true : undefined;
    if (L === 'romper' && dT > 25) { q = E.saltar(); dT = 0; continue; }
    e.sucesos.length = 0; e.avanzar(1 / 60, m); q = E.paso(1 / 60, m, e.sucesos); if (q === 'bien') { hechas[L] = +dT.toFixed(1); dT = 0; }
  }
  assert.equal(q, 'fin', `parada en ${E.leccion?.id} tras ${T.toFixed(0)} s: ${JSON.stringify(hechas)}`); for (const L of LECCIONES) if (L.id !== 'romper') assert.ok(hechas[L.id] !== undefined, L.id); console.log(JSON.stringify(hechas));
});
test('por radio se habla poco, sin repetir, y la última carrera sigue su guion', () => {
  const { t, linea } = (() => { const t = crearTrazado('flores'); return { t, linea: crearTrazada(t) }; })(), e = nueva(), P = prueba(e, 'flores.1'), k = crearCarrera(t, { linea, modo: P.modo, modelo: 'cernicalo', elenco: P.elenco, aliado: P.aliado, piloto: crearPiloto(.95) }), R = crearRadio(P, k, () => .3), L = []; let T = 0;
  for (; T < 90 && k.estado !== 'fin'; T += 1 / 60) { k.avanzar(1 / 60, {}); const q = R.paso(1 / 60, k.sucesos); if (q) L.push([T, q]); k.sucesos.length = 0; } assert.ok(L.length >= 1 && L.length <= 10, `${L.length}`); assert.ok(L.every(([a], i) => !i || a - L[i - 1][0] >= 8.9)); assert.equal(new Set(L.map(q => q[1].txt)).size, L.length);
  const tope = (o, quien) => { for (const v of Object.values(o)) for (const x of v) { assert.ok(GENTE[quien], quien); assert.ok(x.length <= 60, x); } }; for (const g of [FRASES.JEFES, FRASES.MIOS]) for (const [q, o] of Object.entries(g)) tope(o, q); for (const [q, v] of Object.entries(FRASES.AMIGOS)) tope({ v }, q); assert.ok(FRASES.FINAL.every(([f, q, x], i) => GENTE[q] && x.length <= 70 && f < 1 && (!i || f > FRASES.FINAL[i - 1][0])));
});
test('quien ya va contigo te habla una vez por carrera, y nunca el jefe contra el que corres', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t), e = nueva(), P = prueba(e, 'flores.1'), suyo = BANDAS[P.banda].jefe.toLowerCase();
  for (const [amigos, veces] of [[[suyo], 0], [[suyo, 'ubay'], 1], [Object.keys(FRASES.AMIGOS), 1]]) { const k = crearCarrera(t, { linea, modo: P.modo, modelo: 'cernicalo', elenco: P.elenco, piloto: crearPiloto(.95) }), R = crearRadio(P, k, () => .6, amigos), yo = k.jugador, r0 = yo.recorrido, L = []; k.estado = 'carrera';
    for (let i = 0; i < 1500; i++) { k.tiempo = i / 15; yo.recorrido = r0 + (k.meta - r0) * i / 1500; const q = R.paso(1 / 15, []); if (q) L.push(q.quien); } const m = L.filter(q => q !== suyo && q !== P.quien && q !== 'guaci'); assert.ok(!L.includes(suyo)); assert.equal(m.length, veces, `${amigos}: ${L}`); }
});
test('la historia de la carta no se destripa antes de tiempo, y lo que se promete se cumple', () => {
  const dice = k => ESCENAS[k].lineas.map(l => l[2]).join(' '), { L } = jugar(7), va = k => L.indexOf(k); assert.ok(va('hilos3') < va('arena') && va('visita') < va('arena') && va('arena') < va('verja'), 'pistas en orden');
  assert.match(dice('hilos3'), /cuneta/); assert.match(dice('arena'), /arena/); assert.match(dice('vuelta:gana'), /cuneta/); assert.match(dice('calima'), /café/); assert.match(dice('vuelta:antes'), /café/);
  for (const [k, S] of Object.entries(ESCENAS)) if (!['vuelta:gana', 'epilogo', 'hoja', 'barco:puerto'].includes(k)) assert.ok(S.lineas.every(l => l[0] !== 'bentor'), `${k}: Bentor aún no se ha quitado el casco`);
});
test('los temas están completos: compases enteros, acordes para cada parte e instrumentos que existen', () => {
  const D = JSON.parse(readFileSync(new URL('../recursos/musica.json', import.meta.url))).pistas, hay = k => Object.keys(D).some(q => q.replace(/\d+$/, '') === k), usados = new Set([...Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas), ...FINALISIMA.pruebas].map(q => temaDe(prueba({ ...nueva(), rendidas: Object.keys(BANDAS) }, q.id))));
  for (const [k, T] of Object.entries(TEMAS)) { const Q = preparar(T); for (const s of T.forma) assert.ok(Q.acordes[s], k + s); for (const [s, M] of Object.entries(Q.melodia)) assert.equal(M.pasos, Q.acordes[s].length * 16, k + s); for (const [r, p] of Object.entries(T.ritmo)) { assert.equal(p.length, 16, k + r); assert.ok(hay(r), r); } for (const r of ['bajo', 'riff', 'golpes', 'arpegio']) if (T[r]) { assert.equal(T[r][1].length, 16, k + r); assert.ok(hay(T[r][0]), T[r][0]); } assert.ok(hay(T.son) && hay(T.arm), k); }
  for (const u of [...usados, 'taller', 'paseo', 'duelo', 'polvo']) assert.ok(TEMAS[u], u); assert.ok(BANDA.every(b => BANDAS[b]) && TEMAS[temaDe(null, 'Paseo')]);
});
