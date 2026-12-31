// Los choques serios: vuelcos, trompos, piezas que se sueltan, y lo que antes se atravesaba.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { crearDestrozos } from '../js/destruccion.js';
import { DE_CARROCERIA, RESTOS } from '../js/roturas.js';
import { crearDano, danar, enderezar, PARTES, pasarDano, remendar } from '../js/danos.js';
import { avanzarCoche, chocar, COCHES, crearCoche } from '../js/fisica.js';
import { trazadoPaseo } from '../js/paseo.js';
import { morroDe, rodar, techoDe, voltear } from '../js/vuelco.js';
import { GLSL_PARTES, parteDe, sacarPiezas } from '../js/desguace.js';
import { centrar, levantar, pisado, pisar } from '../js/pisadas.js';
import { leerBinario } from '../js/recursos.js';
import { prepararMallas } from '../js/mallas.js';

const t = trazadoPaseo(), P = t.plano, DT = 1 / 120, QUIETO = { gas: 0, freno: 0, giro: 0 };
const base = crearCoche('guirre', t, 0, 0), s0 = Math.sin(base.rumbo), q0 = Math.cos(base.rumbo);
const pon = (v, giro, de, lado = 0, id = 'guirre') => { const c = crearCoche(id, t, 0, 0), r = base.rumbo + giro; Object.assign(c, { x: base.x + s0 * de - q0 * lado, z: base.z + q0 * de + s0 * lado, rumbo: r, vx: Math.sin(r) * v, vz: Math.cos(r) * v, vel: v }); c.y = P.altura(c.x, c.z); return c; };
function lanzar(cs, seg) { const E = crearDestrozos(t, null), S = []; let techo = 1; for (let k = 0; k < seg / DT; k++) { for (const c of cs) { avanzarCoche(c, QUIETO, DT, t); pasarDano(c, DT); if (c.volteo) techo = Math.min(techo, techoDe(c.volteo.q)); assert.ok([c.x, c.y, c.z, c.rumbo, c.vel, c.giroVel].every(Number.isFinite)); } if (cs[1]) chocar(cs[0], cs[1]); E.paso(cs, DT, (tipo, x) => S.push({ tipo, ...x })); } return { S, techo, E }; }

test('embestido de lado y deprisa, vuelca, y al final queda de pie en el suelo', () => {
  const a = pon(32, 0, 0), b = pon(0, Math.PI / 2, 12), { techo, S } = lanzar([a, b], 8); assert.ok(b.nVuelcos > 0, 'no vuelca'); assert.ok(techo < 0, `no llega a quedar boca abajo: ${techo.toFixed(2)}`); assert.ok(!b.volteo, 'sigue rodando'); assert.ok(Math.abs(b.y - P.altura(b.x, b.z)) < .4); assert.ok(S.some(x => x.tipo === 'pieza')); assert.ok(b.dano.zonas[2] + b.dano.zonas[3] > .3);
});
test('a paso de ciudad nadie vuelca', () => { const a = pon(11, 0, 0), b = pon(0, Math.PI / 2, 9); lanzar([a, b], 3); assert.ok(!a.nVuelcos && !b.nVuelcos); });
test('un toque fuerte en una esquina de la cola lo hace girar', () => { const a = pon(30, 0, 0), b = pon(12, 0, 8, 1.1), r = b.rumbo; let max = 0; for (let k = 0; k < 240; k++) { for (const c of [a, b]) avanzarCoche(c, QUIETO, DT, t); chocar(a, b); max = Math.max(max, Math.abs(b.rumbo - r)); } assert.ok(max > .35, `gira ${max.toFixed(2)}`); });
test('con «solo chapa» ni se vuelca ni se pierden piezas', () => { const a = pon(34, 0, 0), b = pon(0, Math.PI / 2, 12); a.soloChapa = b.soloChapa = true; lanzar([a, b], 4); assert.ok(!a.nVuelcos && !b.nVuelcos); assert.deepEqual([...a.dano.piezas, ...b.dano.piezas], Array(12).fill(0)); });
test('se clave como se clave, un coche que rueda acaba soltando el mando en pocos segundos', () => {
  for (const id of ['guirre', 'tenique', 'sirinoque']) for (let k = 0; k < 24; k++) { const a = k * .262, c = { modelo: COCHES[id], rumbo: k, x: 0, y: k % 3, z: 0, vx: Math.sin(k) * 25, vy: k % 5, vz: Math.cos(k * 2) * 25, cabeceo: 0, balanceo: 0, giroVel: 0, dano: crearDano() }; rodar(c, Math.sin(a), Math.cos(a), 2 + k % 7, 1); let T = 0; while (!voltear(c, DT, 0, .05, -.08) && T < 9) { T += DT; assert.ok(Math.abs(Math.hypot(...c.volteo.q) - 1) < 1e-6 && c.y > -.8 && c.y < 14, `${id} ${k}: y ${c.y}`); } assert.ok(T < 7.5, `${id} ${k}: ${T.toFixed(1)} s`); assert.ok(!c.volteo && Number.isFinite(c.rumbo)); }
  assert.ok(Math.abs(morroDe([0, Math.sin(.4), 0, Math.cos(.4)]) - .8) < 1e-9);
});
test('las piezas se descuelgan, se pierden una sola vez y al arreglarlo vuelven', () => {
  const c = pon(0, 0, 0), morro = v => { c.dano.espera = 0; danar(c, v, c.x + s0 * 2, c.z + q0 * 2, -s0, -q0); }; morro(20); assert.equal(c.dano.piezas[1], 1, 'cuelga el paragolpes'); morro(30); assert.equal(c.dano.piezas[1], 2); assert.ok(c.dano.caen.includes(1)); morro(30); assert.equal(c.dano.caen.filter(k => k === 1).length, 1);
  const E = crearDestrozos(t, null), S = []; E.paso([c], DT, (tipo, x) => S.push({ tipo, ...x })); const p = S.filter(x => x.tipo === 'pieza').map(x => x.p.tipo); assert.ok(p.includes('paragolpes'), p.join()); assert.equal(c.dano.caen.length, 0); assert.ok(DE_CARROCERIA.length === PARTES.length && DE_CARROCERIA.every(k => RESTOS[k]));
  remendar(c); assert.equal(c.dano.piezas[1], 2, 'tras romperse sigue sin él'); enderezar(c); assert.ok(c.dano.piezas.every(v => v === 0), 'el taller lo repone todo');
});
test('todos los coches tienen capó, paragolpes y puertas que soltar', async () => {
  await prepararMallas(); for (const f of readdirSync('recursos/coches')) { if (f === 'rueda.bin') continue; const b = readFileSync('recursos/coches/' + f), L = sacarPiezas(leerBinario(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))); for (const k of [0, 1, 2, 3, 4]) { assert.ok(L[k], `${f}: falta ${PARTES[k]}`); assert.ok(L[k].chapa.index.count > 150, `${f}: ${PARTES[k]} casi vacío`); } assert.ok(L[0].medidas[0] > .7 && L[1].medidas[0] > 1, f); }
});
test('las zonas de la carrocería son las mismas en la física y en el sombreador', () => {
  const C = { zMin: -2, zMax: 2.1, medio: .95, alto: 1.3, ejes: [1.3, -1.3], radio: .33 }; assert.deepEqual([[0, .8, 1.4], [0, .4, 1.95], [0, .4, -1.9], [.9, .6, 0], [-.9, .6, 0], [0, .9, -1.6], [0, 1.2, 0]].map(p => parteDe(C, ...p)), [0, 1, 2, 3, 4, 5, -1]); const cifras = s => s.match(/\.\d+/g).join(); const js = parteDe.toString(); assert.equal(cifras(GLSL_PARTES.slice(GLSL_PARTES.indexOf('int parteDe'), GLSL_PARTES.indexOf('/* el vano'))), cifras(js.slice(js.indexOf('{'))));
});
test('las flores se quedan pisadas por donde ha pasado el coche, y al empezar otra vez no', () => {
  const c = { x: 500, z: 500, rumbo: 0, modelo: COCHES.guirre, vF: 20 }; centrar(500, 500); for (let z = 490; z < 500; z += .3) { c.z = z + .3; pisar(c, 500, z); } assert.ok(pisado(500, 495) > .3); assert.ok(pisado(504, 495) < .05); levantar(); assert.ok(pisado(500, 495) < .05);
});
test('meterse en un campo de flores frena y suelta pétalos', () => {
  const C = P.campos.lista[20], o = C.columnas[6], D = (C.w + 16) * C.lado, x = o.x - o.tz * D, z = o.z + o.tx * D, r = Math.atan2(o.tx, o.tz), c = crearCoche('guirre', t, 0, 0); Object.assign(c, { x, z, rumbo: r, vx: Math.sin(r) * 20, vz: Math.cos(r) * 20, vel: 20 }); c.y = P.altura(x, z); const { S } = lanzar([c], 1.2); assert.ok(S.filter(q => q.tipo === 'flores').length > 4); assert.ok(c.vel < 17, `sale a ${c.vel.toFixed(1)}`);
});
