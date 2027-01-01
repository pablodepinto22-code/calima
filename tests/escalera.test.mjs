import assert from 'node:assert/strict';
import test from 'node:test';
import { ESCALERA, OFICIOS, PELDANOS } from '../js/escalera.js';
import { abierta, aliadosDe, BANDAS, nueva, prueba, PRUEBAS, resolver, ZONAS_MAPA } from '../js/conquista.js';
import { bonusBanda, costeMejoraMiembro, despedirPiloto, ficharPiloto, fundarBanda, IDS_SECUNDARIAS, MAX_MIEMBROS, mejorarMiembro, rangoDe, REQUISITO_LIDER, tipoSecundaria } from '../js/banda.js';
import { aspectoDe } from '../js/caras.js';
import { CAMPOS, fichaDe, revisarAspecto } from '../js/aspecto.js';
import { CONDUCE } from '../js/jefes.js';
import { COCHES } from '../js/fisica.js';
import { crearRadio, FRASES } from '../js/radio.js';
import { GENTE } from '../js/historia.js';
import { anfitrion, sitiosDe } from '../js/lugares.js';
import { crearCallejero } from '../js/callejero.js';
import { contar } from '../js/mapa-isla.js';

/** Una partida con la historia acabada: la isla abierta, con el Ranking entero */
const libre = (...a) => { const e = nueva(...a); e.camino.libre = true; return e; };

const gana = (e, id) => resolver(e, prueba(e, id), { puesto: 1, gana: true });

test('los 72 pilotos callejeros tienen nombres, apodos, coches y fichas únicas', () => {
  const T = Object.values(PELDANOS), jefes = Object.values(BANDAS).map(B => B.jefe);
  assert.equal(T.length, 72);
  assert.equal(new Set(T.map(q => q.nombre)).size, 72);
  assert.ok(T.every(q => !jefes.includes(q.nombre)));
  assert.equal(new Set(T.map(q => q.apodo)).size, 72, 'apodos repetidos');
  assert.equal(new Set(T.map(q => q.pulla || q.consejo)).size, 72);
  for (const z of Object.keys(ZONAS_MAPA)) {
    const L = ZONAS_MAPA[z].pruebas.map(q => PELDANOS[q.quien]);
    assert.equal(L.filter(q => q.manda).length, 1, z);
    assert.deepEqual(L.filter(q => !q.manda).map(q => q.oficio).sort(), Object.keys(OFICIOS).sort(), z);
    assert.equal(new Set(L.map(q => q.coche)).size, 4, z);
    assert.ok(ESCALERA[z]);
  }
  for (const Q of T) {
    assert.ok(COCHES[Q.coche] && CONDUCE[Q.id] && GENTE[Q.id], Q.id);
    for (const k of ['pulla', 'cae', 'consejo', 'perdon', 'cobro']) if (Q[k]) assert.ok(Q[k].length <= 66, `${Q.id}.${k}: ${Q[k].length}`);
  }
});

test('todos tienen su cara, siempre la misma, y con piezas que existen', () => {
  const vistas = new Set();
  for (const id of Object.keys(PELDANOS)) {
    const a = aspectoDe(id);
    assert.deepEqual(a, aspectoDe(id), id);
    assert.deepEqual(revisarAspecto(a), a, `${id}: algo de su aspecto no existe`);
    assert.ok(fichaDe(a), id);
    vistas.add(JSON.stringify(a));
  }
  assert.equal(vistas.size, 72, 'hay dos iguales');
  assert.equal(aspectoDe('nadie'), null);
  assert.ok(CAMPOS.peinado);
});

test('las 99 carreras de rivales del Ranking dan Respeto, fichajes y bonos reales en tu pirámide de banda', () => {
  const e = libre();
  const libres = Object.values(PELDANOS).filter(q => !q.manda).slice(0, 9);
  for (let i = 0; i < 3; i++) assert.equal(ficharPiloto(e, libres[i].id, null, 1).ok, true);
  for (let i = 3; i < 6; i++) assert.equal(ficharPiloto(e, libres[i].id, null, 2).ok, true);
  for (let i = 6; i < 9; i++) assert.equal(ficharPiloto(e, libres[i].id, null, 3).ok, true);
  const b = bonusBanda(e);
  assert.equal(b.multRespeto, 1.15);
  assert.ok(b.descuentoTaller >= .15);
  assert.equal(b.multDinero, 1.25);

  const e2 = libre(), rAntes = e2.respeto;
  const pasa = gana(e2, 'rival:nieves');
  assert.ok(e2.respeto > rAntes, 'vencer a un rival de tu categoría suma Respeto');
  assert.ok(pasa.some(q => q.tipo === 'fichable' && q.quien === 'nieves'));
});

test('tu propia banda: fundar, fichar 9 pilotos en 3 pisos (3 por piso), sustituir y mejorar con vales o dinero', () => {
  const e = libre();
  e.respeto = 120;
  assert.ok(fundarBanda(e, { nombre: 'Furia Volcánica', color: 'marea', emblema: 'duelo' }));
  assert.equal(e.banda.fundada, true);
  assert.equal(e.banda.nombre, 'Furia Volcánica');

  const pilotos = Object.keys(PELDANOS).slice(0, MAX_MIEMBROS + 1);
  for (let i = 0; i < MAX_MIEMBROS; i++) {
    assert.equal(ficharPiloto(e, pilotos[i]).ok, true);
    assert.ok(aliadosDe(e).includes(pilotos[i]));
  }
  assert.equal(e.banda.miembros.length, MAX_MIEMBROS);
  // Con la banda llena (9/9), sin reemplazo no entra; con reemplazo sustituye limpiamente
  const lleno = ficharPiloto(e, pilotos[MAX_MIEMBROS]);
  assert.equal(lleno.ok, false);
  assert.equal(lleno.llena, true);
  assert.equal(ficharPiloto(e, pilotos[MAX_MIEMBROS], pilotos[0]).ok, true);
  assert.ok(e.banda.miembros.some(m => m.id === pilotos[MAX_MIEMBROS]) && !e.banda.miembros.some(m => m.id === pilotos[0]));

  // Mejora gratis con vale y luego pagando con dinero
  e.banda.vales = 1;
  assert.equal(mejorarMiembro(e, pilotos[1]).ok, true);
  assert.equal(e.banda.vales, 0);
  assert.equal(e.banda.miembros.find(m => m.id === pilotos[1]).nivel, 2);
  e.bolsa.dinero = costeMejoraMiembro(2) + 100;
  assert.equal(mejorarMiembro(e, pilotos[1]).ok, true);
  assert.equal(e.banda.miembros.find(m => m.id === pilotos[1]).nivel, 3);
  assert.equal(despedirPiloto(e, pilotos[1]), true);
  assert.equal(e.banda.miembros.length, MAX_MIEMBROS - 1);
});

test('quien te espera en la calle es un piloto del Ranking, habla por radio y las frases de resultado salen limpias', () => {
  const e = libre(), P0 = crearCallejero(), S = sitiosDe(P0, e), s = S.find(q => q.clase === 'prueba' && q.rivalId);
  assert.equal(anfitrion(s, e), s.rivalId);
  for (const sit of S.filter(q => q.clase === 'prueba' && q.rivalId).slice(0, 12)) {
    const P = prueba(libre(), sit.id);
    const yo = { esJugador: true, z: 0, s: 0, vuelta: 1, puesto: 2 }, r = { nombre: P.elenco[0]?.nombre || 'Rival', puesto: 1, s: 0, vuelta: 1 };
    assert.ok(crearRadio(P, { coches: [yo, r], jugador: yo, vueltas: 1, t: { largo: 1000 }, tiempo: 0, estado: 'carrera', sucesos: [] }, () => 0), sit.id);
  }
  for (const [k, B] of Object.entries(FRASES.GREMIO)) for (const L of Object.values(B)) for (const x of L) assert.ok(x.length <= 60, `${k}: ${x}`);

  const pasa = gana(e, 'rival:nieves');
  const txt = contar(e, pasa).map(q => q.txt).join(' ');
  assert.match(txt, /Respeto|Ranking/);
  assert.ok(!/undefined|\[object/.test(txt));
  assert.ok(rangoDe(e).nombre);
});
