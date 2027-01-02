import { PASOS } from '../js/camino.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { ALIADOS, BANDAS, CORREDORES, medalla, nueva, prueba, PRUEBAS, revisar, superada, ZONAS_MAPA } from '../js/conquista.js';
import { ficharPiloto } from '../js/banda.js';
import { crearCarrera, MODOS, PASO } from '../js/carrera.js';
import { conBrio } from '../scripts/persona.mjs';
import { COCHES } from '../js/fisica.js';
import { aprender, crearPiloto } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const gana = (e, id, extra = {}) => { const P = prueba(e, id); return resolver(e, P, { puesto: 1, gana: true, ...extra }); };
const pista = {}, montar = id => pista[id] ||= (() => { const t = crearTrazado(id); return { t, linea: crearTrazada(t) }; })();
const lanzar = (P, coche, destreza) => { const { t, linea } = montar(P.circuito); return crearCarrera(t, { linea, modo: P.modo, modelo: coche, elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, piloto: crearPiloto(destreza) }); };
const hasta = (e, max, mandos = () => ({})) => { let T = 0; for (; e.estado !== 'fin' && T < max; T += PASO * 4) e.avanzar(PASO * 4 + 1e-9, mandos(e)); return T; };

test('en ninguna carrera suelta se repite un coche más de dos veces', () => {
  const e = libre();
  for (const c of Object.keys(COCHES)) for (const a of Object.keys(ALIADOS)) {
    e.coche = c; e.aliado = a;
    for (const z of [...Object.keys(PRUEBAS).filter((_, i) => i % 3 === 0), ...Object.keys(BANDAS).map(b => 'apuesta:' + b), 'sec:garra']) {
      const P = prueba(e, z), l = [...P.elenco.map(q => q.coche), ...(P.aliado ? [P.aliado.coche] : [])];
      const q = [c, ...l];
      assert.ok(q.every(o => q.filter(x => x === o).length < 3), `${z} ${c} ${a}: ${l}`);
    }
  }
});

test('último fuera: caen de uno en uno y gana quien aguanta', () => {
  const e = libre(), P = prueba(e, Object.values(PRUEBAS).find(q => q.modo === 'eliminacion').id), k = lanzar(P, 'cernicalo', .99); let caidos = []; const T = hasta(k, 200, q => { caidos.push(...q.sucesos.filter(s => s.tipo === 'eliminado').map(s => s.nombre)); q.sucesos.length = 0; return {}; }); caidos.push(...k.sucesos.filter(s => s.tipo === 'eliminado').map(s => s.nombre));
  assert.equal(k.estado, 'fin', T); assert.equal(new Set(caidos).size, caidos.length); assert.ok(caidos.length >= 1 && caidos.length <= 5, caidos.join()); assert.equal(k.orden.filter(c => c.fuera).length, caidos.length); assert.ok(k.orden.slice(-caidos.length).every(c => c.fuera), 'los eliminados cierran la lista');
});

test('el hilo lo gana quien va por delante, para los dos lados', () => {
  const e = libre(), P = { ...prueba(e, 'flores.1'), modo: 'duelo', vueltas: 1 }; P.elenco = P.elenco.slice(0, 1); P.aliado = null; const quieto = lanzar(P, 'cernicalo', .5); hasta(quieto, 200); assert.equal(quieto.estado, 'fin'); assert.equal(quieto.ganaHilo, false);
  const P2 = { ...P, elenco: [{ ...P.elenco[0], destreza: .6 }] }, k = lanzar(P2, 'alisio', 1), T = montar(P2.circuito); aprender(k.pilotos[k.coches.indexOf(k.jugador)], k.jugador.modelo, T.linea, T.t); hasta(k, 200); assert.equal(k.ganaHilo, true, `hilo ${k.hilo}`);
});

test('el compañero de tu banda acude cuando se le llama y su ayuda se nota', () => {
  const e = libre(), quien = CORREDORES.find(c => c.rol === 'estela' && c.piso < 4)?.id || CORREDORES.find(c => c.piso === 2).id; assert.ok(ficharPiloto(e, quien)); e.aliado = quien;
  const P = prueba(e); assert.equal(P.elenco.length + 2, 10); assert.equal(P.aliado.corredorId, quien); assert.ok(!P.elenco.some(q => q.corredorId === quien)); P.aliado.rol = 'estela';
  const k = lanzar(P, 'cernicalo', .9); hasta(k, 16); assert.ok(k.apoyo.carga >= .9); while (k.apoyo.carga < 1) k.avanzar(PASO * 4 + 1e-9, {}); k.sucesos.length = 0; k.avanzar(PASO * 4 + 1e-9, { equipo: true }); assert.ok(k.apoyo.activo > 7); assert.ok(k.sucesos.some(s => s.tipo === 'apoyo'));
  for (let T = 0; T < 9; T += PASO * 4) k.avanzar(PASO * 4 + 1e-9, {}); assert.equal(k.apoyo.activo, 0); assert.ok(k.apoyo.carga < .2);
});

test('las marcas de contrarreloj dan oro, plata, bronce o nada', () => {
  const e = libre(); for (const q of Object.values(PRUEBAS).filter(x => x.modo === 'crono')) { const P = prueba(e, q.id), M = P.marcas, s = 1; assert.ok((M[1] - M[0]) * s > 0 && (M[2] - M[1]) * s > 0, q.id); assert.deepEqual([M[0], M[1], M[2], M[2] + 9 * s].map(v => medalla(P, v)), [1, 2, 3, 0], q.id); assert.ok(superada(P, 2) && !superada(P, 3)); }
});

test('travesía: solo se corre el final del recorrido y gana el primero en llegar', () => {
  const P = prueba(libre(), Object.values(PRUEBAS).find(q => q.modo === 'travesia').id), k = lanzar(P, 'alisio', .95), T = hasta(k, 300); assert.equal(k.estado, 'fin', T); assert.ok(P.desde > .1 && k.coches.length === 6); assert.ok(k.orden[0].tiempoFin && k.orden.every((c, i, L) => !i || !c.tiempoFin || c.tiempoFin >= L[i - 1].tiempoFin));
});

test('radares: cada paso suma la velocidad y ordena a los coches', () => {
  const P = prueba(libre(), Object.values(PRUEBAS).find(q => q.modo === 'radares').id), k = lanzar(P, 'alisio', .95), v = []; hasta(k, 300, q => { v.push(...q.sucesos.filter(s => s.tipo === 'radar' && s.coche.esJugador).map(s => s.vel)); q.sucesos.length = 0; return {}; }); v.push(...k.sucesos.filter(s => s.tipo === 'radar' && s.coche.esJugador).map(s => s.vel));
  assert.equal(k.estado, 'fin'); assert.equal(v.length, k.radares.length); assert.ok(Math.abs(v.reduce((a, b) => a + b, 0) - k.jugador.suma) < 2); const S = k.orden.map(c => k.cuentaRadar(c)); assert.ok(S.every((x, i) => !i || S[i - 1] >= x), S.join());
});

test('caza: la presa sale con ventaja, y se gana al dejarla atrás', () => {
  const P = prueba(libre(), 'playa.3'), k = lanzar(P, 'alisio', 1.12); k.jugador.modelo = aprender(k.pilotos[k.coches.indexOf(k.jugador)], k.jugador.modelo, k.linea, k.t); assert.equal(k.coches.length, 2); const o = k.coches.find(c => !c.esJugador); assert.ok(o.recorrido - k.jugador.recorrido > 120); hasta(k, 300); assert.equal(k.estado, 'fin'); assert.ok(k.atrapado && k.puestoEquipo() === 1);
  const lento = lanzar(P, 'cernicalo', .6); hasta(lento, 400); assert.ok(!lento.atrapado && lento.puestoEquipo() === 2);
});

test('tropel: ocho coches, y todos acaban en su sitio', () => {
  const P = prueba(libre(), 'flores.4'), k = lanzar(P, 'alisio', .97); assert.equal(k.coches.length, 8); hasta(k, 300); assert.equal(k.estado, 'fin'); assert.ok(k.coches.every(c => Number.isFinite(c.x) && c.recorrido > 0));
});

test('puertas: quien conduce bien llega; quien se queda quieto, no', () => {
  const P = prueba(libre(), Object.values(PRUEBAS).find(q => q.modo === 'puertas').id), k = lanzar(P, 'alisio', 1.08); k.jugador.modelo = conBrio(k.jugador.modelo, .3); hasta(k, 400); assert.equal(k.estado, 'fin'); assert.ok(!k.agotado, `puerta ${k.puerta}`); assert.ok(k.puerta >= k.puertas.length - 1);
  const lento = lanzar(P, 'cernicalo', .45); hasta(lento, 400); assert.equal(lento.estado, 'fin'); assert.ok(lento.agotado);
});

test('una partida de cuando había tres niveles de mejora no pierde nada', () => {
  const v = JSON.parse(JSON.stringify(libre())); delete v.bolsa.escala; v.bolsa.mejoras = { cernicalo: { motor: 3, gomas: 2, frenos: 1 } }; const e = revisar(v), m = e.bolsa.mejoras.cernicalo; assert.deepEqual([m.motor, m.gomas, m.frenos], [5, 3, 2]); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))).bolsa.mejoras.cernicalo, m, 'y solo se convierte una vez');
});
