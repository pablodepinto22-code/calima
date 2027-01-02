import assert from 'node:assert/strict';
import test from 'node:test';
import { BANDAS, nueva, prueba, PRUEBAS, ZONAS_MAPA } from '../js/conquista.js';
import { ESCENAS, GENTE } from '../js/historia.js';
import { PASOS } from '../js/camino.js';
import { CAMPEONATO } from '../js/liga.js';
import { crearPersona, GESTOS3, PERSONAS, POSES, triangulos } from '../js/personas.js';
import { crearEscuela, LECCIONES } from '../js/escuela.js';
import { crearCarrera } from '../js/carrera.js';
import { crearRadio, FRASES } from '../js/radio.js';
import { BANDA, preparar, temaDe, TEMAS } from '../js/temas.js';
import { readFileSync } from 'node:fs';
import { crearPiloto, decidir } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { PELDANOS } from '../js/escalera.js';
import { aspectoDe } from '../js/caras.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

test('cada escena tiene quien la diga, con retrato, gesto y un texto que cabe', () => {
  for (const [k, S] of Object.entries(ESCENAS)) {
    assert.ok(S.titulo && S.lineas.length, k);
    for (const [p, g, txt] of S.lineas) {
      assert.ok(p === 'acto' || (GENTE[p] && (PERSONAS.includes(p) || PELDANOS[p] || aspectoDe(p))), `${k}: ${p}`);
      assert.ok(GESTOS3[g], `${k}: ${g}`);
      assert.ok(txt.length > 3 && txt.length <= 165, `${k}: ${txt.length} letras`);
    }
  }
  for (const b of Object.keys(BANDAS)) for (const q of ['banda', 'gana']) assert.ok(ESCENAS[`${q}:${b}`], q + b);
  for (const q of [...Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas), ...CAMPEONATO]) assert.ok(q.modo === 'circuito' || ESCENAS['modo:' + q.modo], q.modo);
});

test('cada personaje es una malla sana, con sus huesos en cualquier gesto y postura', () => {
  for (const q of PERSONAS) {
    const a = crearPersona(q), g = a.raiz.children[0].geometry, P = g.attributes.position.array, n = P.length / 3;
    assert.ok(triangulos(q) < 36000 && triangulos(q, true) < 18000, `${q}: ${triangulos(q)} y ${triangulos(q, true)}`);
    assert.ok(P.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite), q);
    assert.ok(g.index.array.every(i => i < n));
    for (const k of Object.keys(GESTOS3)) for (const p of [null, ...Object.keys(POSES)]) {
      a.actua(k, p); a.habla = true;
      for (let i = 0; i < 3; i++) a.paso(.2);
      assert.ok(a.u.uH.value.every(m => m.elements.every(Number.isFinite)), q + k + p);
    }
  }
});

test('la escuela se aprueba conduciendo, lección a lección', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t), e = crearCarrera(t, { modo: 'libre', modelo: 'cernicalo', linea, elenco: [], aliado: { nombre: 'Polvo', coche: 'perenquen', destreza: .9, arrojo: .6, rol: 'estela' }, soloChapa: true });
  while (e.estado !== 'carrera') e.avanzar(1 / 60, {}); const E = crearEscuela(e), p = crearPiloto(.72), hechas = {}; let T = 0, dT = 0, q = '';
  for (; T < 330 && q !== 'fin'; T += 1 / 60) {
    const c = e.jugador, L = E.leccion.id, m = { ...decidir(p, c, e.coches, t, linea, 0, 1 / 60) }; m.nitro = L === 'turbo'; m.equipo = L === 'equipo'; dT += 1 / 60;
    if (L === 'freno' && c.vel * 3.6 > 74) p.para = true; if (p.para) { m.gas = 0; m.freno = 1; if (c.vel * 3.6 < 28 || L !== 'freno') p.para = false; }
    if (L === 'derrape' && Math.abs(m.giro) > .3 && c.vel > 12) { m.giro = Math.sign(m.giro); const frena = dT % 1.4 < .4; m.firme = false; m.mano = frena; m.freno = 0; m.gas = 1; }
    if (L === 'rebufo') p.dMeta = e.amigo.d; else p.dMeta = undefined; p.siempre = L === 'atajo' ? true : undefined;
    if (L === 'romper' && dT > 25) { q = E.saltar(); dT = 0; continue; }
    e.sucesos.length = 0; e.avanzar(1 / 60, m); q = E.paso(1 / 60, m, e.sucesos); if (q === 'bien') { hechas[L] = +dT.toFixed(1); dT = 0; }
  }
  assert.equal(q, 'fin', `parada en ${E.leccion?.id} tras ${T.toFixed(0)} s: ${JSON.stringify(hechas)}`); for (const L of LECCIONES) if (L.id !== 'romper') assert.ok(hechas[L.id] !== undefined, L.id);
});

test('por radio se habla poco, sin repetir, y la Gran Final sigue su guion con Vargas y Polvo', () => {
  const { t, linea } = (() => { const t = crearTrazado('flores'); return { t, linea: crearTrazada(t) }; })(), e = libre(), P = prueba(e, 'flores.1'), k = crearCarrera(t, { linea, modo: P.modo, modelo: 'cernicalo', elenco: P.elenco, aliado: P.aliado, piloto: crearPiloto(.95) }), R = crearRadio(P, k, () => .3), L = []; let T = 0;
  for (; T < 90 && k.estado !== 'fin'; T += 1 / 60) { k.avanzar(1 / 60, {}); const q = R.paso(1 / 60, k.sucesos); if (q) L.push([T, q]); k.sucesos.length = 0; }
  assert.ok(L.length >= 1 && L.length <= 10, `${L.length}`);
  assert.ok(L.every(([a], i) => !i || a - L[i - 1][0] >= 8.9));
  assert.equal(new Set(L.map(q => q[1].txt)).size, L.length);
  const tope = (o, quien) => { for (const v of Object.values(o)) for (const x of v) { assert.ok(GENTE[quien], quien); assert.ok(x.length <= 65, x); } };
  for (const g of [FRASES.JEFES, FRASES.MIOS]) for (const [q, o] of Object.entries(g)) tope(o, q);
  for (const [q, v] of Object.entries(FRASES.AMIGOS)) tope({ v }, q);
  assert.ok(FRASES.FINAL.every(([f, q, x], i) => GENTE[q] && x.length <= 75 && f < 1 && (!i || f > FRASES.FINAL[i - 1][0])));
});

test('los temas están completos: compases enteros, acordes para cada parte e instrumentos que existen', () => {
  const D = JSON.parse(readFileSync(new URL('../recursos/musica.json', import.meta.url))).pistas, hay = k => Object.keys(D).some(q => q.replace(/\d+$/, '') === k), usados = new Set([...Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas), ...Object.keys(BANDAS).map(b => ({ id: 'apuesta:' + b })), { id: 'copa:100' }, { id: 'rival:nieves' }].map(q => temaDe(prueba(libre(), q.id))));
  for (const [k, T] of Object.entries(TEMAS)) { const Q = preparar(T); for (const s of T.forma) assert.ok(Q.acordes[s], k + s); for (const [s, M] of Object.entries(Q.melodia)) assert.equal(M.pasos, Q.acordes[s].length * 16, k + s); for (const [r, p] of Object.entries(T.ritmo)) { assert.equal(p.length, 16, k + r); assert.ok(hay(r), r); } for (const r of ['bajo', 'riff', 'golpes', 'arpegio']) if (T[r]) { assert.equal(T[r][1].length, 16, k + r); assert.ok(hay(T[r][0]), T[r][0]); } assert.ok(hay(T.son) && hay(T.arm), k); }
  for (const u of [...usados, 'taller', 'paseo', 'duelo', 'polvo']) assert.ok(TEMAS[u], u); assert.ok(BANDA.every(b => BANDAS[b]) && TEMAS[temaDe(null, 'Paseo')]);
});
