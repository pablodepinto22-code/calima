// Lo difícil que es el juego, medido: las pruebas contra el reloj se pueden ganar, pero sin regalos, y a un rival no se le deja atrás así como así.
import { PASOS } from '../js/camino.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCarrera } from '../js/carrera.js';
import { nueva, prueba, PRUEBAS, tablaRanking, ZONAS_MAPA } from '../js/conquista.js';
import { semanaDe } from '../js/liga.js';
import { iguales } from '../js/economia.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { COCHE, conBrio, corre } from '../scripts/persona.mjs';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const montar = (id, e = libre()) => {
  const P = prueba(e, id), t = crearTrazado(P.circuito), linea = crearTrazada(t), [modelo, n] = COCHE[ZONAS_MAPA[PRUEBAS[id].zona].banda];
  return { P, nueva: () => crearCarrera({ ...t, ficha: { ...t.ficha, ambiente: P.hora || t.ficha.ambiente } }, { linea, modo: P.modo, elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, modelo, mejoras: iguales(n) }) };
};
const reloj = Object.values(PRUEBAS).filter(q => q.modo === 'crono').map(q => q.id);
test('todas las pruebas contra el reloj se pueden ganar, y en ninguna sobra mucho', () => {
  for (const id of reloj) {
    const M = montar(id), prueba1 = quien => { const e = M.nueva(), t = corre(e, quien); return M.P.modo === 'crono' ? M.P.marcas[1] - t : e.agotado ? -1 : e.queda; };
    let s = -1; for (const quien of [{ experto: 1 }, { experto: .9 }, {}, { experto: .8 }, { pulso: 1.08 }]) if (s < 0) s = prueba1(quien); assert.ok(s >= 0, `${id}: no hay quien la gane`); assert.ok(s < 9, `${id}: sobran ${s.toFixed(1)} s`);
  }
});
test('ni con un coche trucado se deja a los rivales fuera de la vista', () => {
  for (const id of ['flores.1', 'muelle.1']) { const M = montar(id), e = M.nueva(); e.jugador.modelo = conBrio(e.jugador.modelo, .3); corre(e, { pulso: 1.08 }); const o = Math.max(...e.coches.filter(c => !c.equipo).map(c => c.recorrido)); assert.ok(e.jugador.recorrido - o < 260, `${id}: ${Math.round(e.jugador.recorrido - o)} m`); }
});
test('una Copa 1000 no se gana con el coche del principio, y con uno a su altura y buena mano se pelea', () => {
  const van = []; for (const [mod, ni, quien] of [['cernicalo', 0, {}], ['tindaya', 5, { experto: .8 }]]) {
    const e0 = libre(5), T = tablaRanking(e0).filter(f => !f.esJugador); e0.liga.puntos.tu = [T[24].puntos + 1]; e0.liga.v++; e0.coche = mod; e0.bolsa.coches.push(mod); e0.bolsa.mejoras[mod] = iguales(ni); let s = 0; while (!semanaDe(e0).some(q => q.cat === '1000')) e0.liga.semana = ++s;
    const P = prueba(e0, 'copa:1000'), t = crearTrazado(P.circuito), e = crearCarrera(t, { linea: crearTrazada(t), modo: P.modo, elenco: P.elenco, vueltas: P.vueltas, desde: P.desde, salida: P.salida, avance: P.avance, modelo: mod, mejoras: iguales(ni) }); corre(e, quien); van.push(1 + e.coches.filter(c => !c.esJugador && c.recorrido > e.jugador.recorrido).length);
  }
  assert.ok(van[0] >= 7, `con el coche inicial acaba ${van[0]}.º`); assert.ok(van[1] <= 4, `quien conduce muy bien acaba ${van[1]}.º`);
});
test('con el mismo coche, un rival conduce casi como un experto: no regala segundos ni tiene más coche', () => {
  const s = {}; for (const [id, m, n] of [['flores.1', 'cernicalo', 1], ['campanario.1', 'perenquen', 2], ['aero.1', 'alisio', 3]]) {
    const Q = PRUEBAS[id], t = crearTrazado(Q.circuito), linea = crearTrazada(t), mio = crearCarrera(t, { linea, elenco: [], vueltas: Q.vueltas || 1, modelo: m, mejoras: iguales(n) }), yo = corre(mio, { experto: 1 });
    for (const d of [1.03, 1.1]) { const e = crearCarrera(t, { linea, vueltas: Q.vueltas || 1, modelo: m, mejoras: iguales(n), elenco: [{ nombre: 'x', coche: m, destreza: d, arrojo: .5, mejoras: iguales(n), calma: 0 }] }), r = e.coches.find(c => !c.esJugador); assert.equal(r.modelo.potencia, e.jugador.modelo.potencia); assert.equal(r.modelo.punta, e.jugador.modelo.punta); let q = 0; while (!r.tiempoFin && q++ < 7200) { e.avanzar(1 / 30, {}); e.jugador.fuera = true; } s[id + d] = r.tiempoFin / yo; }
    assert.ok(s[id + 1.03] < 1.075, `${id}: un rival corriente tarda ${s[id + 1.03].toFixed(3)} veces lo del experto`); assert.ok(s[id + 1.1] > .96, `${id}: el mejor va más allá de lo que da el coche`);
  }
});
