import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nueva } from '../js/conquista.js';

test('en cualquier taller se cambia de coche, y en la lección sale ya elegido el nuevo', async () => {
  globalThis.document ??= { createElement: () => ({ style: {}, classList: { add() {} }, append() {}, setAttribute() {}, addEventListener() {} }) }; const { crearTiendas } = await import('../js/opciones.js');
  const e = nueva(5), op = { garaje: {} }, puestos = []; let leccion = false; const J = { op, bolsa: e.bolsa, e, id: () => e.coche, estilo: () => ({}), guardar() {}, probar() {}, quedar() {}, mirar() {}, traer() {}, cambiar(id) { e.coche = id; }, cambiado: id => puestos.push(id), estrena: () => leccion ? 'pardela' : null }, T = crearTiendas(J), taller = () => T.abrir('taller')();
  assert.ok(!taller().some(p => p.nombre === 'Mis coches'), 'con un solo coche no hay nada que cambiar'); e.bolsa.coches.push('pardela', 'jameo'); leccion = true; let A = taller().find(p => p.nombre === 'Mis coches');
  assert.deepEqual(A.opciones.map(o => o.id), e.bolsa.coches); assert.equal(A.actual, 'pardela'); assert.ok(A.opciones.every(o => o.precio !== undefined && o.nota)); A.alAceptar(A.opciones[1]); assert.equal(e.coche, 'pardela'); assert.deepEqual(puestos, ['pardela']);
  leccion = false; A = taller().find(p => p.nombre === 'Mis coches'); assert.equal(A.actual, 'pardela'); A.alAceptar(A.opciones[1]); assert.equal(puestos.length, 1, 'quedarse con el mismo no es cambiar');
});
