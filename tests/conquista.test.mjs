import assert from 'node:assert/strict';
import test from 'node:test';
import { ALIADOS, aliadosDe, BANDAS, CORREDORES, FINALISIMA, campeon, cochesDe, dueloListo, medalla, nueva, piramideBanda, polvoListo, prueba, PRUEBAS, puestoJugador, repetida, resolver, retoDe, revisar, superada, terminada, vencidos, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { CAMPEONATO, ficharPiloto, tablaCampeonato } from '../js/banda.js';
import { crearCarrera, MODOS, PASO } from '../js/carrera.js';
import { conBrio } from '../scripts/persona.mjs';
import { RUTAS, ruta } from '../js/rutas.js';
import { LAMINA, TERRITORIOS } from '../js/territorios.js';
import { COCHES } from '../js/fisica.js';
import { aprender, crearPiloto } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { nuevaHistoria, siguiente } from '../js/historia.js';

/** Una partida con la historia acabada: la isla abierta, con el Ranking entero */
const libre = (...a) => { const e = nueva(...a); e.camino.libre = true; return e; };

const gana = (e, id, extra = {}) => { const P = prueba(e, id); return resolver(e, P, { puesto: 1, gana: true, ...extra }); };
const pista = {}, montar = id => pista[id] ||= (() => { const t = crearTrazado(id); return { t, linea: crearTrazada(t) }; })();
const lanzar = (P, coche, destreza) => { const { t, linea } = montar(P.circuito); return crearCarrera(t, { linea, modo: P.modo, modelo: coche, elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, piloto: crearPiloto(destreza) }); };
const hasta = (e, max, mandos = () => ({})) => { let T = 0; for (; e.estado !== 'fin' && T < max; T += PASO * 4) e.avanzar(PASO * 4 + 1e-9, mandos(e)); return T; };

test('las 6 bandas tienen pirámide de 4 pisos y los 100 corredores apuntan a circuitos, coches y modos válidos', () => {
  assert.equal(CORREDORES.length, 100);
  for (const [b, B] of Object.entries(BANDAS)) {
    assert.equal(zonasDe(b).length, 3, b);
    assert.ok(COCHES[B.coche] && RUTAS[B.duelo], b);
    assert.equal(B.tenientes.length, 3, b);
    for (const T of B.tenientes) assert.ok(COCHES[T.coche], T.id);
    const pir = piramideBanda(libre(), b);
    assert.equal(pir[1].miembros.length, 3, b);
    assert.equal(pir[2].miembros.length, 3, b);
    assert.equal(pir[3].miembros.length, 3, b);
    assert.equal(pir[4].miembros.length, 1, b);
  }
  for (const c of CORREDORES) {
    assert.ok(COCHES[c.coche] && ruta(c.circuito) && MODOS[c.modo], c.id);
  }
  for (const [z, Z] of Object.entries(ZONAS_MAPA)) { assert.equal(Z.pruebas.length, 4, z); assert.ok(new Set(Z.pruebas.map(q => q.modo)).size >= 3, `${z}: variedad`); for (const q of Z.pruebas) { assert.ok(ruta(q.circuito) && MODOS[q.modo], q.id); assert.equal(PRUEBAS[q.id], q); } const T = TERRITORIOS[z]; assert.ok(T && T.d.length > 50 && T.x > LAMINA.x && T.x < LAMINA.x + LAMINA.w && T.z > LAMINA.z && T.z < LAMINA.z + LAMINA.h, z); }
  assert.ok(!MODOS.derrape && !Object.values(PRUEBAS).some(q => q.modo === 'derrape'), 'no hay pruebas de derrape');
  for (const A of Object.values(ALIADOS)) assert.ok(COCHES[A.coche] && COCHES[A.otro] && A.coche !== A.otro);
  assert.equal(CAMPEONATO.length, 10);
});

test('cada jefe de banda (Piso 4 · Top 7) se desbloquea al barrer su Piso 3 (3/3) y al vencerlo entrega su coche', () => {
  const e = libre();
  assert.ok(!dueloListo(e, 'risco'));
  for (const p of piramideBanda(e, 'risco')[3].miembros) e.ranking.vencidos[p.id] = 1;
  assert.ok(dueloListo(e, 'risco'));
  assert.equal(retoDe(e, 'risco'), 'rival:mateo');
  const P = prueba(e, retoDe(e, 'risco'));
  assert.equal(P.modo, 'duelo'); assert.equal(P.elenco.length, 1); assert.ok(!P.aliado);
  resolver(e, P, { puesto: 2, gana: false });
  assert.ok(!e.rendidas.length); assert.ok(!repetida(e, P));
  resolver(e, P, { puesto: 1, gana: true });
  assert.deepEqual(e.rendidas, ['risco']);
  assert.ok(cochesDe(e).includes(BANDAS.risco.coche));
  assert.ok(repetida(e, P));
  assert.ok(!dueloListo(e, 'risco'));
});

test('la campaña completa se termina (Ranking 100 -> Top 10 Pro -> 10 pruebas de Temporada) y se guarda sin perder nada', () => {
  const e = libre(3), h = nuevaHistoria();
  let n = 0;
  while (!terminada(e) && n++ < 90) gana(e, siguiente(h, e).id);
  assert.ok(terminada(e), `${n} pruebas, puesto #${puestoJugador(e)}`);
  assert.ok(puestoJugador(e) <= 10);
  assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))), e);

  // Temporada Profesional de Ciudad Circuito: 10 carreras distintas con tabla de puntos
  assert.equal(FINALISIMA.pruebas.length, 10);
  assert.ok(!polvoListo(e));
  for (let i = 0; i < CAMPEONATO.length; i++) {
    const id = CAMPEONATO[i].id;
    assert.equal(vencidos(e), i);
    const P = prueba(e, id);
    if (id === 'camp.10') assert.equal(P.elenco[0].nombre, 'Vargas');
    gana(e, id, { puestoAliado: 2 });
    assert.equal(vencidos(e), i + 1);
  }
  assert.ok(campeon(e));
  assert.equal(puestoJugador(e), 1);
  assert.ok(cochesDe(e).includes('timanfaya'));
  const tabla = tablaCampeonato(e);
  assert.equal(tabla[0].id, 'tu');
  assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))), e);

  // Protección ante partidas corruptas o versiones desconocidas
  for (const mala of [null, {}, { v: 9 }, { v: 1, mias: 'x', aliado: 'nadie', coche: 'alisio' }]) {
    const q = revisar(mala);
    assert.deepEqual(q.mias, []); assert.equal(q.coche, 'cernicalo'); assert.equal(q.aliado, 'polvo');
  }
});

test('en ninguna prueba de la campaña se repite un coche más de dos veces', () => {
  const e = libre(); e.rendidas = Object.keys(BANDAS); e.respeto = 2000; e.pruebas = 5;
  const muestra = CORREDORES.filter(c => !c.esVargas && c.piso < 4).filter((_, i) => i % 4 === 0).map(c => 'rival:' + c.id);
  for (const c of Object.keys(COCHES)) for (const a of Object.keys(ALIADOS)) {
    e.coche = c; e.aliado = a;
    for (const z of [...muestra, ...FINALISIMA.pruebas.map(q => q.id), ...Object.keys(BANDAS).map(b => 'rival:' + BANDAS[b].jefe.toLowerCase())]) {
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
  const e = libre(), P = prueba(e, 'duelo:risco'); const quieto = lanzar(P, 'cernicalo', .5); hasta(quieto, 200); assert.equal(quieto.estado, 'fin'); assert.equal(quieto.ganaHilo, false);
  const P2 = { ...P, elenco: [{ ...P.elenco[0], destreza: .6 }] }, k = lanzar(P2, 'alisio', 1), T = montar(P2.circuito); aprender(k.pilotos[k.coches.indexOf(k.jugador)], k.jugador.modelo, T.linea, T.t); hasta(k, 200); assert.equal(k.ganaHilo, true, `hilo ${k.hilo}`);
});

test('el compañero de tu banda acude cuando se le llama y su ayuda se nota', () => {
  const e = libre(); e.rendidas = ['risco']; e.aliado = 'mateo';
  const P = prueba(e, ZONAS_MAPA.colada.pruebas.find(q => q.modo === 'circuito').id);
  assert.equal(P.aliado.rol, 'estela');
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

test('Darío Vargas en la Gran Final no espera a nadie: con un coche corriente no se le gana', () => {
  const e = libre(); e.rendidas = Object.keys(BANDAS); e.coche = 'mencey';
  const P = prueba(e, 'camp.10'), k = lanzar({ ...P, vueltas: 1 }, 'mencey', .97);
  hasta(k, 200); assert.equal(k.estado, 'fin'); assert.ok(k.puestoEquipo() > 1, `puesto ${k.puestoEquipo()}`);
  const o = k.coches.find(c => c.nombre === 'Vargas');
  assert.ok(o?.tiempoFin && k.jugador.tiempoFin - o.tiempoFin > 1.5, `${k.jugador.tiempoFin - o?.tiempoFin}`);
});

test('puertas: quien conduce bien llega; quien se queda quieto, no', () => {
  const P = prueba(libre(), Object.values(PRUEBAS).find(q => q.modo === 'puertas').id), k = lanzar(P, 'alisio', 1.08); k.jugador.modelo = conBrio(k.jugador.modelo, .3); hasta(k, 400); assert.equal(k.estado, 'fin'); assert.ok(!k.agotado, `puerta ${k.puerta}`); assert.ok(k.puerta >= k.puertas.length - 1);
  const lento = lanzar(P, 'cernicalo', .45); hasta(lento, 400); assert.equal(lento.estado, 'fin'); assert.ok(lento.agotado);
});

test('a Vargas se le gana su Timanfaya una sola vez al ganar la Temporada Profesional', () => {
  const e = libre(); e.respeto = 1800;
  assert.ok(!cochesDe(e).includes('timanfaya'));
  for (let i = 1; i <= 9; i++) resolver(e, prueba(e, 'camp.' + i), { puesto: 1, gana: true });
  assert.ok(!cochesDe(e).includes('timanfaya'));
  assert.equal(resolver(e, prueba(e, 'camp.10'), { puesto: 1, gana: true }).find(q => q.tipo === 'vuelta').coche, 'timanfaya');
  assert.equal(resolver(e, prueba(e, 'camp.10'), { puesto: 1, gana: true }).find(q => q.tipo === 'vuelta').coche, null);
  assert.equal(cochesDe(revisar(JSON.parse(JSON.stringify(e)))).filter(c => c === 'timanfaya').length, 1);
});

test('un piloto fichado corre con el color de tu banda', () => {
  const e = libre();
  assert.ok(ficharPiloto(e, 'aday'));
  e.aliado = 'aday';
  const P = prueba(e, 'flores.1');
  assert.equal(P.aliado.nombre, 'Aday');
});

test('una partida de cuando había tres niveles de mejora no pierde nada', () => {
  const v = JSON.parse(JSON.stringify(libre())); delete v.bolsa.escala; v.bolsa.mejoras = { cernicalo: { motor: 3, gomas: 2, frenos: 1 } }; const e = revisar(v), m = e.bolsa.mejoras.cernicalo; assert.deepEqual([m.motor, m.gomas, m.frenos], [5, 3, 2]); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))).bolsa.mejoras.cernicalo, m, 'y solo se convierte una vez');
});
