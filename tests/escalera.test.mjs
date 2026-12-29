import assert from 'node:assert/strict';
import test from 'node:test';
import { ESCALERA, OFICIOS, PELDANOS } from '../js/escalera.js';
import { abierta, BANDAS, caidos, cobrados, dueloListo, nueva, perdonados, porGanar, prueba, PRUEBAS, resolver, revisar, sale, tenienteDe, tratar, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { aspectoDe } from '../js/caras.js';
import { CAMPOS, fichaDe, revisarAspecto } from '../js/aspecto.js';
import { CONDUCE } from '../js/jefes.js';
import { COCHES } from '../js/fisica.js';
import { crearRadio, FRASES } from '../js/radio.js';
import { ESCENAS, GENTE, nuevaHistoria, pendientes, soploDe } from '../js/historia.js';
import { anfitrion, sitiosDe } from '../js/lugares.js';
import { crearCallejero } from '../js/callejero.js';
import { contar } from '../js/mapa-isla.js';

const gana = (e, id) => resolver(e, prueba(e, id), { puesto: 1, gana: true });
const abajo = z => ZONAS_MAPA[z].pruebas.filter(q => !q.manda), arriba = z => tenienteDe(z).prueba;
const tomar = (e, z, trato) => { for (const q of abajo(z).slice(0, 2)) gana(e, q.id); const p = gana(e, arriba(z)); if (trato) tratar(e, z, trato); return p; };

test('cada territorio tiene un teniente y tres de los suyos, uno de cada oficio, y nadie se repite en la isla', () => {
  const T = Object.values(PELDANOS), jefes = Object.values(BANDAS).map(B => B.jefe); assert.equal(T.length, 72); assert.equal(new Set(T.map(q => q.nombre)).size, 72); assert.ok(T.every(q => !jefes.includes(q.nombre)));
  assert.equal(new Set(T.map(q => q.apodo)).size, 72, 'apodos repetidos'); assert.equal(new Set(T.map(q => q.pulla || q.consejo)).size, 72);
  for (const z of Object.keys(ZONAS_MAPA)) { const L = ZONAS_MAPA[z].pruebas.map(q => PELDANOS[q.quien]); assert.equal(L.filter(q => q.manda).length, 1, z); assert.deepEqual(L.filter(q => !q.manda).map(q => q.oficio).sort(), Object.keys(OFICIOS).sort(), z); assert.equal(new Set(L.map(q => q.coche)).size, 4, z); assert.ok(ESCALERA[z]); }
  for (const Q of T) { assert.ok(COCHES[Q.coche] && CONDUCE[Q.id] && GENTE[Q.id], Q.id); for (const k of ['pulla', 'cae', 'consejo', 'perdon', 'cobro']) if (Q[k]) assert.ok(Q[k].length <= 66, `${Q.id}.${k}: ${Q[k].length}`); }
});
test('todos tienen su cara, siempre la misma, y con piezas que existen', () => {
  const vistas = new Set(); for (const id of Object.keys(PELDANOS)) { const a = aspectoDe(id); assert.deepEqual(a, aspectoDe(id), id); assert.deepEqual(revisarAspecto(a), a, `${id}: algo de su aspecto no existe`); assert.ok(fichaDe(a), id); vistas.add(JSON.stringify(a)); } assert.equal(vistas.size, 72, 'hay dos iguales'); assert.equal(aspectoDe('nadie'), null); assert.ok(CAMPOS.peinado);
});
test('el teniente sale con dos de los suyos en el suelo, y a cada uno que dejas en pie se le nota', () => {
  const e = nueva(), z = 'muelle', M = arriba(z), L = abajo(z); assert.ok(!abierta(e, M)); assert.ok(L.every(q => abierta(e, q.id))); gana(e, L[0].id); assert.ok(!sale(e, z)); const p = gana(e, L[1].id); assert.ok(p.some(q => q.tipo === 'teniente')); assert.ok(sale(e, z) && abierta(e, M)); assert.equal(porGanar(e, z), M);
  const con = fuera => { const f = nueva(); for (const q of L) if (q.quien !== fuera) f.hechas[q.id] = 1; return prueba(f, M); }, limpio = con(null), de = o => con(L.find(q => PELDANOS[q.quien].oficio === o).quien), M0 = limpio.elenco[0];
  assert.equal(M0.nombre, tenienteDe(z).nombre); assert.ok(de('mecanico').elenco[0].trae > M0.trae, 'el mecánico le pone más piezas'); assert.ok(de('vigia').elenco[0].delante > 0 && !M0.delante, 'el vigía le da metros'); assert.ok(de('maton').elenco.some(q => q.firma === 'maton') && !limpio.elenco.some(q => q.firma === 'maton'), 'el guardaespaldas viene');
});
test('perdonar quita el pulso y ablanda al jefe; cobrar paga, pero enciende la revancha', () => {
  const a = nueva(3), b = nueva(3); for (const z of zonasDe('risco')) { tomar(a, z, 'perdon'); const d = b.bolsa.dinero; tomar(b, z); const n = tratar(b, z, 'cobro'); assert.ok(n > 0 && b.bolsa.dinero >= d + n); assert.equal(tratar(b, z, 'cobro') || 0, 0, 'solo se cobra una vez'); }
  assert.deepEqual([perdonados(a), cobrados(a), perdonados(b), cobrados(b)], [3, 0, 0, 3]); assert.ok(dueloListo(a, 'risco') && dueloListo(b, 'risco')); const fuerza = e => prueba(e, 'cara:risco').elenco[0]; assert.ok(fuerza(b).destreza > fuerza(a).destreza);
  for (let k = 0; k < 60; k++) { gana(a, 'muelle.1'); assert.equal(a.pulso, null, 'a un territorio perdonado no vuelve nadie'); } let vuelve = 0; for (let k = 0; k < 60 && !vuelve; k++) { gana(b, 'muelle.1'); vuelve = b.pulso ? 1 : 0; } assert.ok(vuelve, 'a quien cobraste sí vuelve');
  assert.ok(soploDe(a, prueba(a, 'cara:risco')).txt.length > 5); assert.equal(soploDe(b, prueba(b, 'cara:risco')), null); assert.equal(soploDe(a, prueba(a, 'muelle.1')), null);
});
test('una partida de antes de la Escalera conserva sus territorios', () => {
  const v = JSON.parse(JSON.stringify(nueva(4))); delete v.tratos; v.mias = ['flores']; v.hechas = { 'flores.1': 1, 'flores.2': 1, 'flores.3': 1, 'mirador.2': 1 }; const e = revisar(v); assert.deepEqual(e.mias, ['flores']); assert.ok(caidos(e, 'flores') >= 2 && e.hechas[arriba('flores')]); assert.ok(!e.hechas[arriba('mirador')] && caidos(e, 'mirador') === 1, 'esa victoria pasa a uno de los suyos'); assert.deepEqual(revisar(JSON.parse(JSON.stringify(e))), e);
});
test('cada teniente tiene su escena antes de jugarse el territorio, y el final cuenta lo que hiciste con ellos', () => {
  const e = nueva(), h = nuevaHistoria(); for (const z of Object.keys(ZONAS_MAPA)) { const S = ESCENAS['manda:' + z]; assert.ok(S && S.lineas.some(l => l[0] === tenienteDe(z).id), z); for (const q of abajo(z)) e.hechas[q.id] = 1; assert.ok(pendientes(h, e, 'antes', prueba(e, arriba(z))).includes('manda:' + z), z); assert.ok(!pendientes(h, e, 'antes', prueba(e, abajo(z)[0].id)).includes('manda:' + z), z); }
  assert.ok(ESCENAS.cena && ESCENAS.deudas);
});
test('quien te espera es de la Escalera, te habla en su carrera, y al caer deja el sitio vacío', () => {
  const e = nueva(); e.hechas['muelle.1'] = 1; const P0 = crearCallejero(), S = sitiosDe(P0, e), s = S.find(q => q.id === 'naves.1'); assert.equal(anfitrion(s, e), PRUEBAS['naves.1'].quien); assert.ok(!S.some(q => q.manda)); e.hechas['naves.1'] = 1; assert.equal(anfitrion(sitiosDe(P0, e).find(q => q.id === 'naves.1'), e), null);
  for (const id of Object.keys(PRUEBAS)) { const P = prueba(nueva(), id), Q = PELDANOS[P.quien], yo = { esJugador: true, z: 0, s: 0, vuelta: 1, puesto: 2 }, r = { nombre: Q.nombre, puesto: 1, s: 0, vuelta: 1 }; assert.ok(crearRadio(P, { coches: [yo, r], jugador: yo, vueltas: 1, t: { largo: 1000 }, tiempo: 0, estado: 'carrera', sucesos: [] }, () => 0), id); if (P.elenco.length) assert.equal(P.elenco[0].nombre, Q.nombre, id); }
  for (const [k, B] of Object.entries(FRASES.GREMIO)) for (const L of Object.values(B)) for (const x of L) assert.ok(x.length <= 60, `${k}: ${x}`);
});
test('lo que pasa al vencer se cuenta en frases', () => {
  const e = nueva(), L = tomar(e, 'cristal'), f = contar(e, L).map(q => q.txt).join(' '); assert.match(f, /ya es tu territorio/); assert.ok(!/undefined|\[object/.test(f)); const g = nueva(), h = contar(g, gana(g, abajo('cristal')[0].id)); assert.ok(h.some(q => /cae\. /.test(q.txt)), JSON.stringify(h));
});
