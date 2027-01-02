import { HITOS } from '../js/liga.js';
// Las piezas del coche, los kits, las legendarias y los premios de colección.
import assert from 'node:assert/strict'; import { existsSync } from 'node:fs'; import { test } from 'node:test';
import { DE_GUAYARMINA, PASOS, SECUNDARIAS, secundariaDe } from '../js/camino.js';
import { AJUSTES, ajustar, ALMA, kitDe, LEGENDARIAS, MAESTRAS, montadas, montarKit, PIEZA, SISTEMAS_COCHE, TOTAL_PIEZAS } from '../js/componentes.js';
import { completarSecundaria, nueva, revisar } from '../js/conquista.js';
import { CLASES_DESAFIO, crearDesafios, DESAFIO, DESAFIOS, registrar, serie } from '../js/desafios.js';
import { comprarComponente, ganarLegendaria, iguales, mejorar, montaje, NIVELES, nota, ponerLegendaria, PRECIOS, tieneLegendaria } from '../js/economia.js';
import { COCHES } from '../js/fisica.js'; import { CLASES_COCHE, claseCoche } from '../js/niveles.js';
import { cien, COCHE_INVENCIBLE, COCHE_LEGENDARIO, premiosDe } from '../js/premios.js';

const libre = () => { const e = nueva(5); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 99; e.camino.sec = SECUNDARIAS.filter(S => !S.leyenda).map(S => S.id); return e; }, guarda = e => revisar(JSON.parse(JSON.stringify(e)));
test('cinco sistemas de cinco piezas, cada una con su foto y algo que cambia', () => {
  assert.equal(TOTAL_PIEZAS, 25); for (const S of Object.values(SISTEMAS_COCHE)) assert.equal(S.piezas.length, NIVELES);
  for (const id of [...Object.keys(PIEZA), ...Object.keys(LEGENDARIAS), ALMA.id, COCHE_LEGENDARIO, COCHE_INVENCIBLE]) assert.ok(existsSync(new URL(`../recursos/componentes/${id}.webp`, import.meta.url)), id);
  for (const P of Object.values(PIEZA)) assert.ok(Object.values(P.da).some(v => v));
});
test('se monta la pieza que se elige, se cobra una vez y se recuerda al guardar', () => {
  const e = libre(), B = e.bolsa; B.dinero = 1e6; assert.ok(comprarComponente(B, 'cernicalo', 'pistones')); const d = B.dinero; assert.ok(!comprarComponente(B, 'cernicalo', 'pistones')); assert.equal(B.dinero, d); assert.ok(comprarComponente(B, 'cernicalo', 'levas'));
  assert.deepEqual(montadas(B.mejoras.cernicalo, 'motor'), ['pistones', 'levas']); ajustar(B.mejoras.cernicalo, 'levas', 'viento'); const g = guarda(e).bolsa.mejoras.cernicalo; assert.deepEqual(montadas(g, 'motor'), ['pistones', 'levas']); assert.equal(g.ajuste.levas, 'viento'); B.dinero = 0; assert.ok(!comprarComponente(B, 'cernicalo', 'discos'));
});
test('cada kit cambia el coche hacia lo suyo, ninguno gana en todo y todos andan parecido', () => {
  const con = k => mejorar(COCHES.guirre, montarKit(iguales(NIVELES), k)), casa = con('calle'), N = []; const suyo = { viento: 'punta', risco: 'giro', volcan: 'traccion', marea: 'frenada' };
  for (const k in suyo) { const m = con(k); assert.equal(kitDe(montarKit(iguales(NIVELES), k)).id, k); assert.ok(m[suyo[k]] > casa[suyo[k]] * 1.03, `${k}: ${m[suyo[k]]} ${casa[suyo[k]]}`); assert.ok(['punta', 'giro', 'frenada', 'potencia', 'agarre'].some(c => m[c] < casa[c]), `${k} no pierde nada`); N.push(nota(m)); for (const o in suyo) if (o !== k) assert.ok(m[suyo[k]] > con(o)[suyo[k]], `${k} ${o}`); }
  assert.ok(Math.max(...N) - Math.min(...N) <= 9, N.join()); assert.equal(kitDe(montarKit({ motor: 2 }, 'viento')), null);
  assert.equal(Object.keys(AJUSTES).length, 5);
});
test('las legendarias valen para todos los coches, una por sistema, y se quitan y se ponen', () => {
  const e = libre(), B = e.bolsa; assert.ok(ganarLegendaria(B, 'corazon')); assert.ok(!ganarLegendaria(B, 'corazon')); ganarLegendaria(B, 'rayo'); assert.equal(B.leg.puestas.motor, 'corazon'); assert.ok(ponerLegendaria(B, 'rayo')); assert.equal(B.leg.puestas.motor, 'rayo'); assert.ok(!ponerLegendaria(B, 'danza'));
  for (const id of ['cernicalo', 'garoe']) assert.ok(mejorar(COCHES[id], montaje(B, id)).punta > COCHES[id].punta * 1.04, id); ponerLegendaria(B, 'rayo'); assert.equal(montaje(B, 'garoe'), undefined); assert.deepEqual(guarda(e).bolsa.leg, B.leg);
  const S = Object.values(LEGENDARIAS).map(L => L.sistema); for (const s in SISTEMAS_COCHE) assert.equal(S.filter(q => q === s).length, 2, s);
});
test('las cinco misiones de Guayarmina dan sus piezas y su coche, y no se pierden al guardar', () => {
  const e = libre(); assert.equal(DE_GUAYARMINA.length, 5); assert.deepEqual(DE_GUAYARMINA.map(S => S.leyenda).sort(), [...MAESTRAS].sort()); for (let k = 0; k < 5; k++) { const S = secundariaDe(e); assert.ok(S?.leyenda); assert.ok(!premiosDe(e).some(q => q.tipo === 'coche')); assert.equal(completarSecundaria(e, S.id).leyenda, S.leyenda); } assert.equal(secundariaDe(e), null);
  assert.ok(premiosDe(e).some(q => q.id === COCHE_LEGENDARIO)); assert.ok(e.bolsa.coches.includes(COCHE_LEGENDARIO)); const g = guarda(e); assert.ok(g.bolsa.coches.includes(COCHE_LEGENDARIO)); assert.deepEqual(g.camino.sec, e.camino.sec);
});
test('cada serie de desafíos da su pieza, todas dan el Alma y el 100 % da el coche invencible', () => {
  const e = nueva(5); for (const k in CLASES_DESAFIO) { const L = DESAFIOS.filter(D => D.clase === k); for (const D of L) { assert.ok(!serie(e, k).hecha); registrar(e, D.id, D.marcas[1]); } assert.ok(serie(e, k).hecha); const p = premiosDe(e).map(q => q.id); assert.ok(p.includes(Object.keys(LEGENDARIAS).find(x => LEGENDARIAS[x].de === k)), k); }
  assert.ok(tieneLegendaria(e.bolsa, ALMA.id)); assert.ok(mejorar(COCHES.lapa, montaje(e.bolsa, 'lapa')).entero); assert.ok(!e.bolsa.coches.includes(COCHE_INVENCIBLE)); assert.ok(!cien(e).listo);
  e.camino.sec = SECUNDARIAS.map(S => S.id); e.camino.hechos = PASOS.map(q => q.id); for (const c of ['100', '250', '500', '1000', 'grande', 'camp']) e.liga.titulos[c] = 1; assert.ok(!cien(e).listo); e.liga.hitos = HITOS.map(h => h.puesto); assert.ok(cien(e).listo, JSON.stringify(cien(e))); assert.equal(cien(e).pct, 100); premiosDe(e); assert.ok(e.bolsa.coches.includes(COCHE_INVENCIBLE)); const n = e.bolsa.coches.length; premiosDe(e); assert.equal(e.bolsa.coches.length, n);
});
test('la frenada y el aguante se empiezan deprisa y se cuentan en metros', () => {
  const e = libre(), dice = [], sitio = id => ({ id, x: 0, z: 0, rumbo: 0, ancho: 10, nombre: id, color: '#fff', D: DESAFIO[id] }), c = { x: 0, z: -20, vel: 36, vx: 0, vz: 36, dano: { roto: 0 } }, J = s => crearDesafios({ e, lista: [s], avisar: t => dice.push(t), rumbo() {}, destino: () => null, alCambiar() {} }), anda = (R, hasta, a) => { for (let i = 0; i < 6000 && !hasta(); i++) { c.vel = Math.max(0, c.vel + a * (c.z > 0 || a > 0 ? 1 : 0) / 60); c.z += c.vel / 60; R.paso(1 / 60, c, true); } };
  let R = J(sitio('frenada1')); anda(R, () => c.vel < .1, -16); assert.ok(e.calle.mejor.frenada1 > 30 && e.calle.mejor.frenada1 < 44, `${e.calle.mejor.frenada1}`); assert.equal(e.calle.estrellas.frenada1, 2); assert.ok(!R.ocupado);
  c.z = -20; c.vel = 32; R = J(sitio('aguante1')); anda(R, () => R.ocupado, 0); assert.ok(R.letrero(c).txt); anda(R, () => c.z > 1200, 0); c.vel = 10; R.paso(1 / 60, c, true); assert.ok(!R.ocupado); assert.equal(e.calle.estrellas.aguante1, 2);
  c.z = -20; c.vel = 20; R = J(sitio('frenada2')); anda(R, () => c.z > 20, 0); assert.ok(!R.ocupado, 'despacio no empieza');
});
test('las clases de coche van con su valor, y lo invencible solo es uno', () => {
  const V = Object.keys(CLASES_COCHE); let a = 0; for (const id of Object.keys(PRECIOS).filter(k => !['drago', 'timanfaya', 'bencomo', 'tibicena'].includes(k))) { const k = V.indexOf(claseCoche(id)); assert.ok(k >= a, id); a = k; } assert.deepEqual(Object.keys(COCHES).filter(id => claseCoche(id) === V.at(-1)), [COCHE_INVENCIBLE]);
});
test('si pasas despacio por la frenada o el aguante, se dice cuánto hacía falta', () => {
  const e = libre(), dice = [], s = { id: 'frenada1', x: 0, z: 0, rumbo: 0, ancho: 10, nombre: 'x', color: '#fff', D: DESAFIO.frenada1 }, c = { x: 0, z: -10, vel: 12, vx: 0, vz: 12, dano: { roto: 0 } };
  const R = crearDesafios({ e, lista: [s], avisar: t => dice.push(t), rumbo() {}, destino: () => null, alCambiar() {} }); for (let i = 0; i < 100; i++) { c.z += c.vel / 60; R.paso(1 / 60, c, true); }
  assert.ok(!R.ocupado); assert.ok(dice.some(t => /hacen falta 80/.test(t)), dice.join('|'));
});
