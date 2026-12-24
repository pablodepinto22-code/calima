import assert from 'node:assert/strict';
import test from 'node:test';
import { BANDAS, dueloListo, nueva, prueba, resolver, terminada, ZONAS_MAPA } from '../js/conquista.js';
import { ESCENAS, GENTE, nuevaHistoria, pendientes, revisarHistoria, siguiente, vista } from '../js/historia.js';
import { GESTOS, RETRATADOS, retrato } from '../js/retratos.js';
import { crearEscuela, LECCIONES } from '../js/escuela.js';
import { crearCarrera } from '../js/carrera.js';
import { crearPiloto, decidir } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

test('cada escena tiene quien la diga, con retrato, gesto y un texto que cabe', () => {
  for (const [k, S] of Object.entries(ESCENAS)) { assert.ok(S.titulo && S.lineas.length, k); for (const [p, g, txt] of S.lineas) { assert.ok(GENTE[p] && RETRATADOS.includes(p), `${k}: ${p}`); assert.ok(GESTOS.includes(g), `${k}: ${g}`); assert.ok(txt.length > 3 && txt.length <= 160, `${k}: ${txt.length} letras`); } }
  for (const b of Object.keys(BANDAS)) for (const q of ['banda', 'reto', 'hilo']) assert.ok(ESCENAS[`${q}:${b}`], q + b);
  for (const p of RETRATADOS) for (const g of GESTOS) assert.ok(!/undefined|NaN/.test(retrato(p, g)), p + g);
});
// Juega la historia siguiendo siempre lo que propone, y apunta las escenas en el orden en que salen
function jugar(semilla, falla = 0) {
  const e = nueva(semilla), h = nuevaHistoria(), L = [], ver = l => { for (const k of l) { L.push(k); vista(h, k); } }; let n = 0; ver(pendientes(h, e, 'menu'));
  while (!h.vueltas && n++ < 260) { const Q = siguiente(h, e), P = prueba(e, Q.id), gana = !falla || n % falla !== 0; ver(pendientes(h, e, 'antes', P)); const q = { puesto: gana ? 1 : 4, gana }; if (P.id === 'vuelta' && gana) h.vueltas++; resolver(e, P, q); ver(pendientes(h, e, 'despues', P, q)); ver(pendientes(h, e, 'menu')); }
  return { e, h, L, n };
}
test('siguiendo la historia se llega al final y ninguna escena sale dos veces', () => {
  for (const [s, f] of [[7, 0], [3, 4], [91, 3]]) {
    const { e, L, n } = jugar(s, f); assert.ok(terminada(e), `semilla ${s}: ${n} pruebas`); assert.equal(L[0], 'prologo'); assert.equal(L[L.length - 1], 'vuelta:gana'); assert.equal(new Set(L).size, L.length, L.join());
    for (const b of Object.keys(BANDAS)) { const [a, r, k] = ['banda', 'reto', 'hilo'].map(q => L.indexOf(`${q}:${b}`)); assert.ok(a >= 0 && a < r && r < k, b); } assert.ok(L.indexOf('isla') > L.indexOf('hilos5') && L.indexOf('vuelta:antes') > L.indexOf('isla'));
  }
});
test('lo próximo que propone se puede correr siempre', () => {
  const e = nueva(5), h = nuevaHistoria(); for (let n = 0; n < 110; n++) { const Q = siguiente(h, e); if (Q.id.startsWith('duelo:')) assert.ok(dueloListo(e, Q.id.slice(6))); else if (Q.id !== 'vuelta') assert.ok(prueba(e, Q.id).zona); else assert.ok(terminada(e)); const P = prueba(e, Q.id); assert.ok(P.nombre && Q.txt && Q.accion); resolver(e, P, { puesto: 1, gana: true }); }
  const P = prueba(e, 'vuelta'), l = [e.coche, ...P.elenco.map(q => q.coche), P.aliado.coche]; assert.equal(new Set(l).size, l.length); assert.equal(P.elenco.length, 4);
});
test('una partida de antes no repite lo vivido, y lo guardado se recupera aunque llegue roto', () => {
  const { e, h } = jugar(7); const orden = q => ({ ...q, vistas: [...q.vistas].sort() }); assert.deepEqual(orden(revisarHistoria(JSON.parse(JSON.stringify(h)), e)), orden(h));
  const vieja = nueva(); for (const z of ['flores', 'flores', 'cono']) resolver(vieja, prueba(vieja, z), { puesto: 1 }); const g = revisarHistoria(undefined, vieja); assert.deepEqual(pendientes(g, vieja, 'menu').filter(k => k !== 'pulso'), ['prologo']); assert.ok(g.vistas.includes('banda:risco') && !g.vistas.includes('banda:brezo'));
  for (const mala of [null, 5, {}, { v: 1, vistas: 'x', vueltas: -4 }, { v: 1, vistas: ['nada', 'prologo'], escuela: 'si' }]) { const q = revisarHistoria(mala, nueva()); assert.equal(q.escuela, false); assert.equal(q.vueltas, 0); assert.ok(q.vistas.every(k => ESCENAS[k])); }
});
test('la escuela se aprueba conduciendo, lección a lección', () => {
  const t = crearTrazado('flores'), linea = crearTrazada(t), e = crearCarrera(t, { modo: 'libre', modelo: 'cernicalo', linea, elenco: [], aliado: { nombre: 'Guaci', coche: 'perenquen', destreza: .9, arrojo: .6, rol: 'estela' }, soloChapa: true });
  while (e.estado !== 'carrera') e.avanzar(1 / 60, {}); const E = crearEscuela(e), p = crearPiloto(.72), hechas = {}; let T = 0, dT = 0, q = '';
  for (; T < 330 && q !== 'fin'; T += 1 / 60) {
    const c = e.jugador, L = E.leccion.id, m = { ...decidir(p, c, e.coches, t, linea, 0, 1 / 60) }; m.nitro = L === 'turbo'; m.equipo = L === 'equipo'; dT += 1 / 60;
    if (L === 'freno' && c.vel * 3.6 > 74) p.para = true; if (p.para) { m.gas = 0; m.freno = 1; if (c.vel * 3.6 < 28 || L !== 'freno') p.para = false; }
    if (L === 'derrape' && Math.abs(m.giro) > .3 && c.vel > 12) { m.giro = Math.sign(m.giro); const frena = dT % 1.4 < .4; m.freno = frena ? 1 : 0; m.gas = frena ? 0 : 1; }
    if (L === 'rebufo') p.dMeta = e.amigo.d; else p.dMeta = undefined; p.siempre = L === 'atajo' ? true : undefined;
    if (L === 'romper' && dT > 25) { q = E.saltar(); dT = 0; continue; }
    e.sucesos.length = 0; e.avanzar(1 / 60, m); q = E.paso(1 / 60, m, e.sucesos); if (q === 'bien') { hechas[L] = +dT.toFixed(1); dT = 0; }
  }
  assert.equal(q, 'fin', `parada en ${E.leccion?.id} tras ${T.toFixed(0)} s: ${JSON.stringify(hechas)}`); for (const L of LECCIONES) if (L.id !== 'romper') assert.ok(hechas[L.id] !== undefined, L.id); console.log(JSON.stringify(hechas));
});
