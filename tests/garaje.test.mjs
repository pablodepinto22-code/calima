// Garaje (qué se guarda y qué cambia al conducir) y ritmo de imagen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { afinar, alAzar, COLORES, deSerie, esDeSerie, limpiarPlaca, LLANTAS, MANDOS, PLACA, revisarEstilo, revisarGaraje, SERIE, VINILOS } from '../js/garaje.js';
import { avanzarCoche, COCHES, crearCoche } from '../js/fisica.js';
import { TIPOS } from '../js/vinilos.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { crearCarrera } from '../js/carrera.js';
import { crearPiloto } from '../js/piloto.js';
import { CALOR, crearFreno, crearRitmo, calidadDeSerie, refrescos, SIGUIENTE, toca, topeCuarenta, topeLento, topeDeCalor, topeDeEstado, topeParejo } from '../js/ritmo.js';

test('lo guardado en el garaje se revisa y lo que no vale vuelve a como sale de serie', () => {
  for (const malo of [null, undefined, 7, 'x', [], { guirre: 3 }, { guirre: { color: '__proto__', vinilo: 'constructor', neon: 4, placa: {}, puesta: 'no' } }]) assert.deepEqual(revisarGaraje(malo).guirre, deSerie('guirre'));
  const g = revisarGaraje({ jameo: { color: 'oro', acabado: 'mate', llanta: 'nada', placa: '  <b>volcán 1234567', puesta: { cambio: 40, tacto: -1.4, turbo: 'x' } } });
  assert.equal(g.jameo.color, 'oro'); assert.equal(g.jameo.acabado, 'mate'); assert.equal(g.jameo.llanta, SERIE.jameo.llanta); assert.deepEqual(g.jameo.puesta, { cambio: 2, tacto: -1, turbo: 0 }); assert.ok(g.jameo.placa.length <= PLACA && !/[<>]/.test(g.jameo.placa));
  assert.deepEqual(revisarGaraje(JSON.parse(JSON.stringify(g))), g, 'guardar y volver a leer no cambia nada'); assert.deepEqual(Object.keys(g), Object.keys(COCHES));
  assert.equal(limpiarPlaca('ñandú 7'), 'ÑAND 7'); assert.ok(esDeSerie('mencey', g.mencey)); assert.ok(!esDeSerie('jameo', g.jameo));
});

test('cada vinilo y cada llanta del garaje existe en el dibujo', async () => {
  assert.deepEqual([...Object.keys(VINILOS), 'oxido'].sort(), [...TIPOS].sort()); /* el óxido no se vende: es como llega el primer coche */ const l = await readFile(new URL('../js/llantas.js', import.meta.url), 'utf8'); for (const k of Object.keys(LLANTAS)) assert.match(l, new RegExp(`^  ${k}: \\{ n: `, 'm'), k);
  for (const [id, e] of Object.entries(SERIE)) assert.deepEqual(revisarEstilo(id, e), deSerie(id), id);
});

test('al azar sale siempre algo válido, con el vinilo a la vista y sin tocar matrícula ni puesta a punto', () => {
  let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; const e = { ...deSerie('alisio'), placa: 'MAR 7', puesta: { cambio: 1, tacto: 0, turbo: -2 } }, vistos = new Set();
  for (let i = 0; i < 200; i++) { const q = alAzar('alisio', e, r); assert.deepEqual(revisarEstilo('alisio', q), q); assert.notEqual(q.va, q.color); assert.notEqual(q.va, q.vb); assert.equal(q.placa, 'MAR 7'); assert.deepEqual(q.puesta, e.puesta); vistos.add(q.color); }
  assert.ok(vistos.size > Object.keys(COLORES).length * .8);
});

test('la puesta a punto da por un lado lo que quita por el otro', () => {
  const t = crearTrazado('isla'), corre = p => { const c = crearCoche('guirre', t, 400, 0); c.modelo = afinar(COCHES.guirre, p); let v3 = 0; for (let k = 0; k < 120 * 3; k++) avanzarCoche(c, { gas: 1 }, 1 / 120, t); v3 = c.vF; return v3; };
  assert.ok(corre({ cambio: -2 }) > corre({ cambio: 2 }), 'cambio corto sale mejor'); assert.ok(afinar(COCHES.guirre, { cambio: 2 }).punta > COCHES.guirre.punta); const T = afinar(COCHES.guirre, { turbo: 2 }); assert.ok(T.empuje > 1 && T.gasto > 1); const D = afinar(COCHES.guirre, { tacto: 2 }); assert.ok(D.derrape > COCHES.guirre.derrape && D.agarre < COCHES.guirre.agarre);
  assert.equal(afinar(COCHES.guirre, { cambio: 0, tacto: 0, turbo: 0 }), COCHES.guirre);
});

test('ninguna puesta a punto extrema regala ni arruina una carrera', () => {
  const t = crearTrazado('lava'), linea = crearTrazada(t), tarda = puesta => { const e = crearCarrera(t, { modo: 'crono', linea, modelo: 'guirre', puesta, piloto: crearPiloto(.9) }); for (let k = 0; k < 400 * 30 && e.estado !== 'fin'; k++) { e.avanzar(1 / 30, {}); e.sucesos.length = 0; } assert.equal(e.estado, 'fin'); return e.jugador.tiempoFin; };
  const base = tarda(null); for (const k of Object.keys(MANDOS)) for (const v of [-2, 2]) { const f = tarda({ [k]: v }) / base; assert.ok(f > .94 && f < 1.06, `${k} ${v}: ${f.toFixed(3)}`); }
});

// Equipo de mentira: cuánto tarda un fotograma según la resolución, con pantalla de 60
const equipo = (fijo, porPixel) => e => { const ms = fijo + porPixel * e.escala ** 2 * (e.ahorro ? .75 : 1); return Math.max(1, Math.ceil(ms / 16.67 - .02)) * 16.67; };
const probar = (cuesta, op = {}, seg = 60) => { const e = crearRitmo(op), que = []; let T = 0; while (T < seg * 1000) { const ms = cuesta(e, T); T += ms; const q = e.paso(ms); if (q) que.push(q); } return { e, que }; };

test('la resolución baja solo lo que hace falta y se queda quieta', () => {
  const sobrado = probar(equipo(4, 6)); assert.equal(sobrado.e.escala, 1); assert.equal(sobrado.que.length, 0);
  const justo = probar(equipo(5, 16), { fijada: true }); assert.ok(justo.e.escala >= .7 && justo.e.escala < .95, justo.e.escala); assert.equal(justo.e.ahorro, 0); assert.ok(justo.e.media < 18); assert.ok(justo.que.length < 24, `${justo.que.length} cambios en un minuto`);
});
test('si el apuro pasa, la resolución vuelve a subir', () => { const e = probar((q, T) => equipo(4, T < 15000 ? 22 : 7)(q), { fijada: true }, 90).e; assert.ok(e.escala > .95, e.escala); });
test('con la calidad elegida por el jugador se ahorra, pero no se cambia de nivel; si no, baja', () => {
  const f = probar(equipo(9, 30), { fijada: true }); assert.ok(!f.que.includes('baja')); assert.equal(f.e.ahorro, 1); assert.ok(probar(equipo(26, 20), {}, 30).que.includes('baja'));
  const cpu = probar(equipo(22, 1), { fijada: true }); assert.ok(cpu.e.escala >= .69, 'si el freno no son los píxeles, no emborrona la imagen: ' + cpu.e.escala);
});
test('un tirón suelto no cuesta resolución', () => { let k = 0; const { e } = probar(() => ++k % 40 ? 16.67 : 200); assert.equal(e.escala, 1); });
test('el calor sube al momento y baja solo si se mantiene', () => {
  const f = crearFreno(); assert.ok(f.aviso(2)); for (const n of [1, 2, 1, 1, 2, 0, 0]) assert.ok(!f.aviso(n)); assert.ok(f.aviso(0)); assert.equal(f.calor, 1); assert.ok(f.aviso(9)); assert.equal(f.calor, 4);
});
test('cuanto más caliente, menos trabajo, y nunca se reparten mal las imágenes', () => {
  for (const T of [1000 / 60, 1000 / 90, 1000 / 120, 1000 / 144]) { let antes = Infinity; for (let n = 0; n < CALOR.length; n++) { const q = CALOR[n], f = Math.min(topeDeCalor(n, T) || 60, 60), va = 1000 / (refrescos(T, f) * T), trabajo = va * q.lienzo ** 2 * (.45 + .55 * q.escala ** 2); assert.ok(va >= 44.9, `${va} a ${T}`); assert.ok(trabajo < antes * .95, `nivel ${n} a ${(1000 / T).toFixed()} Hz: ${trabajo.toFixed(1)} de ${antes.toFixed(1)}`); antes = trabajo; } }
  assert.equal(topeDeCalor(0, 1000 / 60), 0); assert.equal(topeDeEstado('juego'), 0); assert.ok(topeDeEstado('pausa') <= 10);
});
test('se empieza en Media y a 60, y a las partidas de antes se les respeta lo elegido a mano', () => {
  for (const dedo of [true, false]) { assert.deepEqual(calidadDeSerie({ calidad: 'baja', fluidez: dedo ? 'nitida' : '60', puesta52: true }, dedo), { calidad: 'media', fluidez: '60' }); assert.deepEqual(calidadDeSerie({ calidad: 'baja', fluidez: '40', puesta52: true, puesta58: true }, dedo), { calidad: 'media', fluidez: '60' }); assert.deepEqual(calidadDeSerie({ calidad: 'alta', fijada: true, fluidez: '30', puesta52: true }, dedo), { calidad: 'alta', fluidez: '30' }); assert.deepEqual(calidadDeSerie({ calidad: 'baja', fluidez: 'nitida', puesta58: true, puesta59: true }, dedo), { calidad: 'baja', fluidez: 'nitida' }); }
  assert.equal(calidadDeSerie({}, true).calidad, 'media'); assert.equal(calidadDeSerie({ fluidez: '40', puesta52: true }, true).fluidez, '40');
});
test('de Media no se baja sola: si no se llega, se dan menos imágenes y todas iguales', () => {
  assert.equal(SIGUIENTE.alta, 'media'); assert.equal(SIGUIENTE.media, undefined);
  for (const [iba, hz, van] of [[60, 60, 30], [60, 90, 45], [45, 90, 30], [60, 120, 40], [40, 120, 30]]) for (const mal of [.985, 1, 1.015]) { const T = 1000 / (hz * mal); assert.equal(Math.round(hz / refrescos(T, topeLento(iba * mal, T))), van, `${iba} a ${hz} Hz`); }
  for (const mal of [.985, 1, 1.015]) assert.equal(refrescos(1000 / (90 * mal), 60), 2, '60 a 90 Hz no salta');
});
test('40 imágenes no saltan de un ritmo a otro aunque la medida de la pantalla baile', () => {
  for (const [hz, van] of [[60, 60], [90, 45], [120, 40], [144, 36]]) for (const mal of [.985, 1, 1.015]) { const T = 1000 / (hz * mal); assert.equal(Math.round(hz / refrescos(T, topeCuarenta(T))), van, `${hz} Hz`); }
});
test('el tope de «Nítida» se queda en 45-50 imágenes donde la pantalla lo reparte bien, y nunca por debajo', () => {
  for (const [hz, van] of [[60, 60], [90, 45], [120, 60], [144, 48]]) for (const mal of [.985, 1, 1.015]) { const T = 1000 / (hz * mal), n = refrescos(T, topeParejo(T)); assert.equal(Math.round(hz / n), van, `${hz} Hz`); }
});
test('ir a la mitad de imágenes no es para siempre, y si no sale bien se tarda más en volver a probar', () => {
  const f = crearFreno({ rato: 10 }), aguanta = () => { let s = 0; while (!f.paso(1)) s++; return s + 1; }; f.frenar(); assert.equal(aguanta(), 10); assert.ok(!f.lento);
  f.paso(4); f.frenar(); assert.equal(aguanta(), 20); f.paso(4); f.frenar(); assert.equal(aguanta(), 40); for (let i = 0; i < 60; i++) f.paso(1); f.frenar(); assert.equal(aguanta(), 10);
});
test('el tope de imágenes respeta pantallas rápidas', () => {
  const fps = (hz, tope) => { let u = 0, n = 0; for (let k = 1; k <= hz * 4; k++) { const a = k * 1000 / hz; if (toca(a - u, tope, 1000 / hz)) { u = a; n++; } } return n / 4; };
  assert.equal(fps(60, 60), 60); assert.equal(fps(120, 60), 60); assert.equal(fps(90, 60), 45, 'imágenes iguales entre sí antes que más imágenes a tirones'); assert.equal(fps(144, 60), 72); assert.equal(fps(120, 40), 40); assert.equal(fps(60, 30), 30); assert.equal(fps(120, 0), 120);
});
