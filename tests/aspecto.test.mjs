import assert from 'node:assert/strict';
import test from 'node:test';
import { alAzar, CAMPOS, conNombre, limpio, nombreDe, nombreEntero, NUEVA, revisarAspecto } from '../js/aspecto.js';
import { hacerMalla } from '../js/persona-malla.js';
import { fichaDe } from '../js/aspecto.js';
import { crearPersona, PERSONAS, traerGente, triangulos, vestirYo } from '../js/personas.js';
import { hacerGente } from '../js/gente.js';
import { readFileSync } from 'node:fs';
import { ESCENAS } from '../js/historia.js';
import { VOCES0 } from '../js/noche.js';
import { FRASES } from '../js/radio.js';

const sana = (a, que) => { const M = hacerMalla(fichaDe(a), .58), g = M.g, n = g.attributes.position.count; assert.ok(n > 2000, que); for (const k of ['position', 'normal', 'color', 'aH']) assert.ok(g.attributes[k].array.every(Number.isFinite), `${que}: ${k}`); assert.ok(g.index.array.every(i => i < n), que); g.computeBoundingBox(); const b = g.boundingBox; assert.ok(b.min.y > -.05 && b.max.y < 2.3 && b.max.x < 1.2 && b.min.x > -1.2, `${que}: ${b.min.y} ${b.max.y}`); };
test('una hoja rota o a medias se arregla sola', () => {
  for (const x of [null, 3, 'x', [], {}, { piel: 'verde', peinado: '__proto__', nombre: 7 }]) { const a = revisarAspecto(x); for (const k in CAMPOS) assert.ok(Object.hasOwn(CAMPOS[k].de, a[k]), k); }
  assert.deepEqual(Object.keys(NUEVA).filter(k => !CAMPOS[k]).sort(), ['apellidos', 'nombre']); const a = revisarAspecto({ nombre: '  Ana<b>  María ', apellidos: "O'Neill  Pérez-Güell", gorro: 'gorra' }); assert.equal(a.nombre, 'Anab María'); assert.equal(a.apellidos, "O'Neill Pérez-Güell"); assert.equal(a.gorro, 'gorra'); assert.deepEqual(revisarAspecto(a), a);
});
test('el nombre cabe donde sale y se coloca en las frases', () => {
  assert.equal(limpio('x'.repeat(60)).length, 16); assert.equal(nombreDe({ nombre: '' }), 'Tú'); assert.equal(nombreEntero({ nombre: 'Ada', apellidos: 'Lovelace' }), 'Ada Lovelace'); assert.equal(conNombre('Hola, {n} {a}', { nombre: 'Ada', apellidos: 'L' }), 'Hola, Ada L'); assert.equal(conNombre('{n}', {}), 'piloto');
  const yo = { nombre: 'Maximiliano José'.slice(0, 16), apellidos: '' }, T = [...Object.values(ESCENAS).flatMap(S => S.lineas.map(l => l[2])), ...VOCES0.map(v => v[2]), ...FRASES.FINAL.map(v => v[2])]; assert.ok(T.filter(x => x.includes('{n}')).length > 15); for (const x of T) { const y = conNombre(x, yo); assert.ok(!/[{}]/.test(y) && y.length <= 175, y); }
});
test('cada opción del editor da una persona entera, sin agujeros', () => {
  for (const [k, C] of Object.entries(CAMPOS)) if (!C.tono) for (const o of Object.keys(C.de)) sana({ ...NUEVA, [k]: o }, `${k}: ${o}`); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 25; i++) { const a = alAzar(NUEVA, r); assert.deepEqual(revisarAspecto(a), a); sana(a, JSON.stringify(a)); }
});
test('al cambiar el aspecto, quien ya está en escena cambia también', () => {
  const a = crearPersona('tu'), m = a.raiz.children[0], g = m.geometry; vestirYo({ ...NUEVA, peinado: 'afro', altura: 'alta' }); a.paso(.1); assert.notEqual(m.geometry, g); assert.ok(a.raiz.scale.x > 1.05); a.ligera = true; assert.ok(m.geometry.index.count < g.index.count * .6); vestirYo(NUEVA);
});
test('los cuerpos de verdad: enteros, ligeros y con todas las opciones del editor', async () => {
  const b = readFileSync(new URL('../recursos/gente/gente.bin', import.meta.url)); await traerGente(null, false, b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const mira = (G, que) => { for (const lejos of [false, true]) { const K = hacerGente(G, lejos), g = K.g, n = g.attributes.position.count, t = g.index.count / 3; assert.ok(t < (lejos ? 18000 : 38000), `${que}: ${t}`); for (const k of ['position', 'normal', 'color', 'aH', 'uv', 'aG']) assert.ok(g.attributes[k].array.every(Number.isFinite), `${que}: ${k}`); assert.ok(g.index.array.every(i => i < n), que); assert.ok(g.attributes.uv.array.every(v => v >= 0 && v <= 1), que); g.computeBoundingBox(); const c = g.boundingBox; assert.ok(c.min.y > -.08 && c.min.y < .06 && c.max.y > 1.55 && c.max.y < 2.2 && c.max.x < .75 && c.min.x > -.75, `${que}: ${c.min.y} ${c.max.y} ${c.max.x}`); assert.ok(K.sitios.flat().every(Number.isFinite), que); g.dispose(); } };
  for (const q of PERSONAS) { assert.ok(triangulos(q) < 36000 && triangulos(q, true) < 18000, q); }
  for (const [k, C] of Object.entries(CAMPOS)) if (!C.tono) for (const o of Object.keys(C.de)) mira(fichaDe({ ...NUEVA, [k]: o }), `${k}: ${o}`); for (const f of ['fina', 'curva', 'fuerte2']) mira(fichaDe({ ...NUEVA, figura: f, prenda: 'mono', gorro: 'casco' }), f);
});
