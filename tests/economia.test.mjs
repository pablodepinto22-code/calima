import assert from 'node:assert/strict';
import test from 'node:test';
import { BANDAS, nueva, prueba, revisar } from '../js/conquista.js';
import { comprarCoche, comprarMejora, comprarPieza, ganar, iguales, INICIAL, mejorar, MEJORAS, NIVELES, nota, nuevaBolsa, porPagar, precioMejora, precioPieza, PRECIOS, RESTAURAR, premio, respetar, restaurar, revisarBolsa, SALDO, soloPagado } from '../js/economia.js';
import { COCHES } from '../js/fisica.js';
import { deSerie, SERIE } from '../js/garaje.js';

test('se empieza con el peor coche y cada uno más caro es mejor', () => {
  const l = Object.keys(PRECIOS).sort((a, b) => PRECIOS[a] - PRECIOS[b]); assert.deepEqual([...l].sort(), Object.keys(COCHES).sort()); assert.equal(l[0], INICIAL); const n = l.map(k => nota(COCHES[k])); assert.equal(Math.min(...n), n[0]); assert.equal(Math.max(...n), n.at(-1)); for (let i = 1; i < n.length; i++) assert.ok(n[i] > n[i - 1] - 3, `${l[i]}: ${n}`);
  for (const k of l) assert.ok(COCHES[k].alto < 1.4, `${k} no tiene altura de deportivo`);
});
test('sin dinero no se compra nada, y con dinero se cobra justo', () => {
  const B = nuevaBolsa(); assert.equal(B.dinero, SALDO); assert.ok(!comprarCoche(B, 'alisio')); B.dinero = RESTAURAR - 1; assert.ok(!restaurar(B)); B.dinero = SALDO; assert.ok(SALDO >= RESTAURAR, 'el óxido se quita con lo que se empieza'); ganar(B, 100000); assert.ok(comprarCoche(B, 'jameo')); assert.equal(B.dinero, SALDO + 100000 - PRECIOS.jameo); assert.ok(!comprarCoche(B, 'jameo')); assert.ok(!comprarMejora(B, 'alisio', 'motor'));
  let d = B.dinero, ant = 0; for (let i = 0; i < NIVELES; i++) { const p = precioMejora(B, 'jameo', 'motor'); assert.ok(p > ant); ant = p; assert.ok(comprarMejora(B, 'jameo', 'motor')); d -= p; assert.equal(B.dinero, d); } assert.equal(precioMejora(B, 'jameo', 'motor'), null); assert.ok(!comprarMejora(B, 'jameo', 'motor'));
});
test('las mejoras se notan y una pieza pagada sirve para siempre', () => {
  const a = COCHES.cernicalo, b = mejorar(a, iguales(NIVELES)); assert.ok(b.potencia > a.potencia * 1.1 && b.punta > a.punta && b.agarre > a.agarre && b.giro > a.giro * 1.15 && b.frenada > a.frenada); assert.ok(nota(b) > nota(a)); assert.ok(Object.keys(MEJORAS).length === 5); assert.equal(mejorar(a, null).potencia, a.potencia);
  const B = nuevaBolsa(); B.dinero = 9999; const v = Object.keys({ lava: 1, viento: 1, drago: 1 }).find(k => precioPieza(B, INICIAL, 'vinilo', k) > 0); const e = { ...deSerie(INICIAL), vinilo: v }; assert.equal(porPagar(B, INICIAL, e).length, 1); assert.equal(soloPagado(B, INICIAL, e).vinilo, SERIE[INICIAL].vinilo); assert.ok(comprarPieza(B, INICIAL, 'vinilo', v)); assert.equal(porPagar(B, INICIAL, e).length, 0); assert.equal(precioPieza(B, INICIAL, 'vinilo', v), 0);
});
test('ganar paga más que perder, y las bandas fuertes más que las flojas', () => {
  const e = nueva(), P = prueba(e, 'flores'); assert.ok(premio(P, 1) > premio(P, 2) && premio(P, 2) > premio(P, 3) && premio(P, 3) > premio(P, 6) && premio(P, 6) > 0); assert.ok(premio(P, 1, { repetida: true }) < premio(P, 1)); assert.ok(BANDAS.alisios.bote > BANDAS.risco.bote);
});
test('una partida de antes de la economía conserva coches y piezas, y una rota no estropea nada', () => {
  const viejo = JSON.parse(JSON.stringify(nueva())); delete viejo.bolsa; viejo.mias = ['flores', 'mirador', 'escaleras']; viejo.influencia = { flores: 100, mirador: 100, escaleras: 100 }; viejo.rendidas = ['risco']; const q = revisar(viejo); assert.ok(q.bolsa.coches.includes(BANDAS.risco.coche)); assert.ok(q.bolsa.dinero > SALDO && q.bolsa.restaurado);
  const v = ['lava', 'viento', 'drago'].find(k => precioPieza(q.bolsa, INICIAL, 'vinilo', k) > 0); respetar(q.bolsa, { [INICIAL]: { ...deSerie(INICIAL), vinilo: v } }); assert.equal(precioPieza(q.bolsa, INICIAL, 'vinilo', v), 0); assert.ok(!('antigua' in q.bolsa));
  for (const mala of [{ dinero: 'x', coches: 3 }, { dinero: -5, coches: ['nave', 'alisio'], mejoras: { alisio: { motor: 99, ala: 2 } }, piezas: { vinilo: ['nada'] } }, []]) { const b = revisarBolsa(mala); assert.ok(b.dinero >= 0 && Number.isInteger(b.dinero)); assert.ok(b.coches.includes(INICIAL)); assert.ok(b.coches.every(k => COCHES[k])); for (const m of Object.values(b.mejoras)) for (const n of Object.values(m)) assert.ok(n <= NIVELES); }
});
