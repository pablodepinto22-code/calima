import { PASOS } from '../js/camino.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { ESCALERA, OFICIOS, PELDANOS } from '../js/escalera.js';
import { aliadosDe, BANDAS, nueva, ZONAS_MAPA } from '../js/conquista.js';
import { costeMejoraMiembro, despedirPiloto, ficharPiloto, fundarBanda, MAX_MIEMBROS, mejorarMiembro } from '../js/banda.js';
import { aspectoDe } from '../js/caras.js';
import { CAMPOS, fichaDe, revisarAspecto } from '../js/aspecto.js';
import { CONDUCE } from '../js/jefes.js';
import { COCHES } from '../js/fisica.js';
import { GENTE } from '../js/historia.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

test('los 72 pilotos callejeros tienen nombres, apodos, coches y fichas únicas', () => {
  const T = Object.values(PELDANOS), jefes = Object.values(BANDAS).map(B => B.jefe);
  assert.equal(T.length, 72);
  assert.equal(new Set(T.map(q => q.nombre)).size, 72);
  assert.ok(T.every(q => !jefes.includes(q.nombre)));
  assert.equal(new Set(T.map(q => q.apodo)).size, 72, 'apodos repetidos');
  assert.equal(new Set(T.map(q => q.pulla || q.consejo)).size, 72);
  for (const z of Object.keys(ZONAS_MAPA)) {
    const L = Object.values(PELDANOS).filter(q => q.casa === z);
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

test('tu propia banda: fundar, fichar 9 pilotos en 3 pisos (3 por piso), sustituir y mejorar con vales o dinero', () => {
  const e = libre();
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

