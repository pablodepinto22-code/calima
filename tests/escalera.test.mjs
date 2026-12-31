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

test('hay 48 carreras secundarias abiertas desde el inicio y cada tipo da una recompensa real', () => {
  assert.equal(IDS_SECUNDARIAS.length, 48);
  const e = nueva();
  for (const id of IDS_SECUNDARIAS) assert.ok(abierta(e, id), id);
  const porTipo = { fichaje: 0, taller: 0, respeto: 0, velocidad: 0 };
  for (const id of IDS_SECUNDARIAS) porTipo[tipoSecundaria(id).id]++;
  assert.deepEqual(porTipo, { fichaje: 18, taller: 12, respeto: 12, velocidad: 6 });

  const idFich = IDS_SECUNDARIAS.find(id => tipoSecundaria(id).id === 'fichaje');
  const idTall = IDS_SECUNDARIAS.find(id => tipoSecundaria(id).id === 'taller');
  const idResp = IDS_SECUNDARIAS.find(id => tipoSecundaria(id).id === 'respeto');
  const idVel = IDS_SECUNDARIAS.find(id => tipoSecundaria(id).id === 'velocidad');

  const pFich = gana(e, idFich);
  assert.ok(pFich.some(q => q.tipo === 'fichable'));
  const pTall = gana(e, idTall);
  assert.ok(pTall.some(q => q.tipo === 'contrato'));
  assert.ok(bonusBanda(e).descuentoTaller >= .03);
  const rAntes = e.respeto;
  gana(e, idResp);
  assert.ok(e.respeto - rAntes >= 90, 'pique de respeto da doble Respeto');
  const pVel = gana(e, idVel);
  assert.ok(pVel.some(q => q.tipo === 'vale') && e.banda.vales === 1);
});

test('tu propia banda: fundar, fichar rivales tras ganar, sustituir con 4 plazas y mejorar con vales o dinero', () => {
  const e = nueva();
  e.respeto = 120;
  assert.ok(fundarBanda(e, { nombre: 'Furia Volcánica', color: 'cian', emblema: 'rayo' }));
  assert.equal(e.banda.fundada, true);
  assert.equal(e.banda.nombre, 'Furia Volcánica');

  const fichajes = IDS_SECUNDARIAS.filter(id => tipoSecundaria(id).id === 'fichaje').slice(0, 5);
  const pilotos = fichajes.map(id => PRUEBAS[id].quien);
  for (let i = 0; i < MAX_MIEMBROS; i++) {
    assert.equal(ficharPiloto(e, pilotos[i]).ok, true);
    assert.ok(aliadosDe(e).includes(pilotos[i]));
  }
  assert.equal(e.banda.miembros.length, MAX_MIEMBROS);
  // Con la banda llena, sin reemplazo no entra; con reemplazo sustituye limpiamente
  const lleno = ficharPiloto(e, pilotos[4]);
  assert.equal(lleno.ok, false);
  assert.equal(lleno.llena, true);
  assert.equal(ficharPiloto(e, pilotos[4], pilotos[0]).ok, true);
  assert.ok(e.banda.miembros.some(m => m.id === pilotos[4]) && !e.banda.miembros.some(m => m.id === pilotos[0]));

  // Mejora gratis con vale de velocidad y luego pagando con dinero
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

test('quien te espera en la calle es un piloto callejero, habla por radio y las frases de resultado salen limpias', () => {
  const e = nueva(), P0 = crearCallejero(), S = sitiosDe(P0, e), s = S.find(q => q.id === 'naves.1');
  assert.equal(anfitrion(s, e), PRUEBAS['naves.1'].quien);
  for (const id of IDS_SECUNDARIAS) {
    const P = prueba(nueva(), id), Q = PELDANOS[P.quien];
    const yo = { esJugador: true, z: 0, s: 0, vuelta: 1, puesto: 2 }, r = { nombre: Q.nombre, puesto: 1, s: 0, vuelta: 1 };
    assert.ok(crearRadio(P, { coches: [yo, r], jugador: yo, vueltas: 1, t: { largo: 1000 }, tiempo: 0, estado: 'carrera', sucesos: [] }, () => 0), id);
    if (P.elenco.length) assert.equal(P.elenco[0].nombre, Q.nombre, id);
  }
  for (const [k, B] of Object.entries(FRASES.GREMIO)) for (const L of Object.values(B)) for (const x of L) assert.ok(x.length <= 60, `${k}: ${x}`);

  e.respeto = REQUISITO_LIDER.risco - 20;
  const pasa = gana(e, 'flores.1');
  const txt = contar(e, pasa).map(q => q.txt).join(' ');
  assert.match(txt, /Respeto/);
  assert.ok(!/undefined|\[object/.test(txt));
  assert.ok(rangoDe(e).nombre);
});
