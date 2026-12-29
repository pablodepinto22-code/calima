// Lo difícil que es el juego, medido: las pruebas contra el reloj se pueden ganar, pero sin regalos, y a un rival no se le deja atrás así como así.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCarrera } from '../js/carrera.js';
import { nueva, prueba, PRUEBAS, resolver, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { iguales } from '../js/economia.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { COCHE, conBrio, corre } from '../scripts/persona.mjs';

const montar = (id, e = nueva()) => {
  const P = prueba(e, id), t = crearTrazado(P.circuito), linea = crearTrazada(t), [modelo, n] = COCHE[ZONAS_MAPA[PRUEBAS[id].zona].banda];
  return { P, nueva: () => crearCarrera({ ...t, ficha: { ...t.ficha, ambiente: P.hora || t.ficha.ambiente } }, { linea, modo: P.modo, elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, modelo, mejoras: iguales(n) }) };
};
const reloj = Object.values(PRUEBAS).filter(q => q.modo === 'crono' || q.modo === 'puertas').map(q => q.id);
test('todas las pruebas contra el reloj se pueden ganar, y en ninguna sobra mucho', () => {
  for (const id of reloj) {
    const M = montar(id), prueba1 = pulso => { const e = M.nueva(), t = corre(e, { pulso }); return M.P.modo === 'crono' ? M.P.marcas[1] - t : e.agotado ? -1 : e.queda; };
    let s = prueba1(null); if (s < 0) s = Math.max(s, prueba1(1.08)); if (s < 0) s = Math.max(s, prueba1(1.2)); assert.ok(s >= 0, `${id}: no hay quien la gane`); assert.ok(s < 12, `${id}: sobran ${s.toFixed(1)} s`);
  }
});
test('ni con un coche trucado se deja a los rivales fuera de la vista', () => {
  for (const id of ['flores.1', 'muelle.1']) { const M = montar(id), e = M.nueva(); e.jugador.modelo = conBrio(e.jugador.modelo, .3); corre(e, { pulso: 1.08 }); const o = Math.max(...e.coches.filter(c => !c.equipo).map(c => c.recorrido)); assert.ok(e.jugador.recorrido - o < 260, `${id}: ${Math.round(e.jugador.recorrido - o)} m`); }
});
test('contra el primer jefe se gana con el coche a punto y se pierde con el de la lona, siempre por poco', () => {
  const van = {}; for (const ni of [0, 3]) { const e0 = nueva(5); for (const z of zonasDe('risco')) for (const q of [...ZONAS_MAPA[z].pruebas].sort((a, b) => (a.manda || 0) - (b.manda || 0))) resolver(e0, prueba(e0, q.id), { puesto: 1, gana: true }); e0.racha = 0; e0.coche = 'cernicalo'; e0.bolsa.mejoras.cernicalo = iguales(ni); const P = prueba(e0, 'cara:risco'), t = crearTrazado(P.circuito), e = crearCarrera(t, { linea: crearTrazada(t), modo: P.modo, elenco: P.elenco, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, avance: P.avance, modelo: 'cernicalo', mejoras: iguales(ni) }); corre(e); van[ni] = e.jugador.recorrido - e.coches.find(c => !c.esJugador).recorrido; }
  assert.ok(van[0] < 0, `con el coche sin tocar gana por ${van[0].toFixed(0)} m`); assert.ok(van[3] > -20 && van[3] < 100, `a tope queda a ${van[3].toFixed(0)} m`); assert.ok(van[0] > -260, `sin tocar queda a ${van[0].toFixed(0)} m`);
});
