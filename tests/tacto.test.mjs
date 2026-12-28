// Lo que se nota en las manos y en los oídos: ritmo de las imágenes, ayudas, salir de un muro y banco de sonidos
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearCompas } from '../js/ritmo.js';
import { FRENADAS, apuro, asistir } from '../js/ayudas.js';
import { crearTrazado, crearTrazada } from '../js/trazado.js';
import { crearCarrera } from '../js/carrera.js';
import { COCHES, MARCHAS, avanzarCoche, crearCoche } from '../js/fisica.js';
import { iguales, mejorar } from '../js/economia.js';
import { crearPalanca, ejeAnalogico, mandosTactiles } from '../js/entrada.js';
import { PIEZAS } from '../js/destruccion.js';
import { VARIANTES, VOZ, claseGolpe, mezclaRegimen } from '../js/sonido.js';

const env = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Alguien que apunta bien pero va siempre a fondo, con la ayuda de frenada que se diga */
function vuelta(circuito, nivel) {
  const t = crearTrazado(circuito), l = crearTrazada(t), e = crearCarrera(t, { linea: l, modo: 'libre', vueltas: 1, modelo: 'guirre' }), c = e.jugador; while (e.estado === 'cuenta') e.avanzar(1 / 60, {});
  let T = 0, hecho = 0, antes = c.s, toques = 0;
  while (T < 260 && hecho < t.largo) {
    const i = Math.floor(((c.s + 9 + c.vel * .62) % t.largo) / t.paso) % t.n, d = l.d[i] * .8, a = env(Math.atan2(t.x[i] - t.tz[i] * d - c.x, t.z[i] + t.tx[i] * d - c.z) - c.rumbo); let m = { giro: Math.max(-1, Math.min(1, -a * 3.4)), gas: 1, freno: 0, directo: true, ayuda: 1 };
    if (nivel) m = asistir(m, c, apuro(c, t, l, FRENADAS[nivel].margen), FRENADAS[nivel].k); e.avanzar(1 / 60, m); T += 1 / 60; for (const s of e.sucesos) if (s.tipo === 'muro' && s.coche === c) toques++; e.sucesos.length = 0; let ds = c.s - antes; if (ds < -t.largo / 2) ds += t.largo; if (ds > t.largo / 2) ds -= t.largo; hecho += ds; antes = c.s;
  }
  return { T, toques, acaba: hecho >= t.largo };
}

test('el compás quita el temblor de los tiempos sin perder ni ganar reloj', () => {
  const C = crearCompas(); let z = 3, real = 0, dado = 0, ultimo = 0; const r = () => (z = z * 16807 % 2147483647) / 2147483647 - .5; let brinco = 0;
  for (let i = 0; i < 900; i++) { const ahora = i * 1000 / 60 + r() * 3, ms = Math.max(1, ahora - real); real = ahora; C.aviso(ms); const p = C.paso(ms); dado += p; if (i > 240) brinco = Math.max(brinco, Math.abs(p - ultimo)); ultimo = p; }
  assert.ok(brinco < 1.5, `el paso salta ${brinco.toFixed(2)} ms`); assert.ok(Math.abs(dado - real) < 40, `se descuadra ${(dado - real).toFixed(0)} ms`);
});
for (const z of ['isla', 'cristal', 'flores']) test(`con la ayuda de frenada completa se da una vuelta a fondo sin tocar: ${z}`, () => { const v = vuelta(z, 'alta'); assert.ok(v.acaba, 'no termina'); assert.ok(v.toques <= 1, `${v.toques} toques`); });

test('un coche clavado de morro contra un muro sale solo aunque se siga acelerando', () => {
  for (const z of ['cristal', 'muelle']) {
    const t = crearTrazado(z), e = crearCarrera(t, { linea: crearTrazada(t), modo: 'libre', vueltas: 1, modelo: 'guirre' }), c = e.jugador; while (e.estado === 'cuenta') e.avanzar(1 / 60, {});
    for (let i = 0; i < 90; i++) e.avanzar(1 / 60, { gas: 1 }); c.rumbo += Math.PI / 2; c.vx = c.vz = 0; const s0 = c.s; let lejos = 0;
    for (let i = 0; i < 60 * 14; i++) { e.avanzar(1 / 60, { gas: 1, giro: 0, ayuda: 1 }); e.sucesos.length = 0; lejos = Math.max(lejos, Math.abs(((c.s - s0 + t.largo * 1.5) % t.largo) - t.largo / 2)); }
    assert.ok(lejos > 25, `${z}: solo se ha movido ${lejos.toFixed(1)} m`);
  }
});

const J = JSON.parse(readFileSync(new URL('../recursos/sonidos.json', import.meta.url))), Q = readFileSync(new URL('../recursos/sonidos.bin', import.meta.url)), M = new Int16Array(Q.buffer, Q.byteOffset, Q.length / 2);
test('el banco de sonidos tiene todo lo que el juego pide', () => {
  const pide = [...Object.keys(COCHES).map(VOZ).flatMap(c => J.rpm.flatMap(r => [`${c}_${r}_si`, `${c}_${r}_no`])), ...Object.entries(VARIANTES).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => k + i)), 'chirrido0', 'chirrido1', 'muro', 'grava', 'cambio', 'aterriza', 'derrumbe', 'arranque', 'chapuzon'];
  for (const p of pide) { const q = J.pistas[p]; assert.ok(q, 'falta ' + p); assert.ok(q[0] >= 0 && q[0] + q[1] <= M.length, p + ' se sale del archivo'); let pico = 0; for (let i = 0; i < q[1]; i++) pico = Math.max(pico, Math.abs(M[q[0] + i])); assert.ok(pico > 3000, p + ' casi no suena'); }
  for (const k of new Set(Object.values(PIEZAS).map(p => p.clase))) assert.ok(VARIANTES[k], 'sin sonido al romper ' + k);
});
test('los bucles casan el final con el principio, sin chasquido', () => {
  for (const [k, [a, n]] of Object.entries(J.pistas)) if (/_(si|no)$|^chirrido|^muro$|^grava$/.test(k)) { let paso = 0; for (let i = 1; i < n; i++) paso = Math.max(paso, Math.abs(M[a + i] - M[a + i - 1])); assert.ok(Math.abs(M[a] - M[a + n - 1]) <= paso * 1.15, `${k}: salta ${Math.abs(M[a] - M[a + n - 1])} y lo normal es ${paso}`); }
});
test('la mezcla de regímenes no cambia de volumen ni usa más de dos capas', () => {
  for (let r = 700; r < 9500; r += 37) { const w = mezclaRegimen(r, J.rpm), e = w.reduce((a, v) => a + v * v, 0); assert.ok(Math.abs(e - 1) < 1e-9, `${r}: ${e}`); assert.ok(w.filter(v => v > 1e-6).length <= 2); }
  assert.deepEqual([.1, .4, 1].map(claseGolpe), ['roce', 'golpe', 'choque']);
});

// Recta llana y sin bordes, para medir solo cómo responde el coche al dedo
const N = 1500, serie = v => new Float64Array(N).fill(v), llano = { n: N, paso: 4, largo: N * 4, x: serie(0), y: serie(0), z: serie(0).map((_, i) => i * 4), tx: serie(0), tz: serie(1), pend: serie(0), peralte: serie(0), curva: serie(0), ancho: serie(4000), zona: new Uint8Array(N), ficha: { ambiente: 'mediodia', nombre: 'llano' }, mojado: 0, atajos: [], abierta: false };
const lanzar = (id, v) => { const c = crearCoche(id, llano, 800, 0); c.vz = c.vel = c.vF = v; while (c.marcha < 6 && MARCHAS[c.marcha] < v) c.marcha++; return c; };
const con = (dedo, x) => { const m = mandosTactiles({ giro: dedo, gas: 1, ...x }); return { ...m, mano: false, directo: m.giro !== 0, ayuda: 0 }; };
test('el coche obedece al joystick en menos de 0,14 s, también en correcciones pequeñas y a toda velocidad', () => {
  for (const id of Object.keys(COCHES)) for (const v of [15, 35, 60]) for (const dedo of [1, .5, .25]) {
    const c = lanzar(id, v), W = []; for (let i = 0; i < 72; i++) { avanzarCoche(c, con(dedo), 1 / 120, llano); W.push(Math.abs(c.giroVel)); }
    const tope = Math.max(...W), t90 = W.findIndex(w => w > tope * .9) / 120; assert.ok(t90 < .14, `${id} a ${v} m/s, dedo ${dedo}: ${t90.toFixed(3)} s`);
    let T = 0; while (Math.abs(c.giroVel) > W[71] * .1 && T < 1) { avanzarCoche(c, con(0), 1 / 120, llano); T += 1 / 120; } assert.ok(T < .15, `${id} a ${v} m/s tarda ${T.toFixed(3)} s en enderezarse`);
  }
});
test('medio recorrido del joystick gira cerca de la mitad', () => { assert.ok(ejeAnalogico(.5) > .36 && ejeAnalogico(.25) > .11, `${ejeAnalogico(.5)} ${ejeAnalogico(.25)}`); });
test('al volver el pulgar, el joystick vuelve sin holgura aunque se hubiera pasado del círculo', () => { const p = crearPalanca(200, 300, 60, 844); p.mover(380, 300); assert.equal(p.giro, 1); p.mover(368, 300); assert.ok(p.giro < .82, `${p.giro}`); });
test('al soltar el joystick el derrape termina y el coche sigue recto', () => {
  for (const id of Object.keys(COCHES)) for (const v of [25, 40]) {
    const c = lanzar(id, v); let max = 0; for (let T = 0; T < 1.5; T += 1 / 120) { avanzarCoche(c, con(1, { freno: T < .6 ? 1 : 0 }), 1 / 120, llano); max = Math.max(max, Math.abs(c.angulo)); } assert.ok(max > .25, `${id}: no derrapa (${max.toFixed(2)})`);
    for (let T = 0; T < 1; T += 1 / 120) avanzarCoche(c, con(0), 1 / 120, llano); assert.ok(!c.derrapando && Math.abs(c.angulo) < .03 && Math.abs(c.giroVel) < .03, `${id} a ${v}: sigue a ${c.angulo.toFixed(2)} rad y gira ${c.giroVel.toFixed(2)}`);
  }
});
// Grados por segundo a fondo con el joystick
const gira = (id, v, mejoras = null, x = {}) => { const c = lanzar(id, v); c.modelo = mejorar(c.modelo, mejoras); let m = 0; for (let i = 0; i < 40; i++) { avanzarCoche(c, con(1, x), 1 / 120, llano); m = Math.max(m, Math.abs(c.giroVel) * 57.3); } return m; };
test('hasta el primer coche gira con ganas a cualquier velocidad, y con cada mejora de dirección gira más', () => {
  for (const id of Object.keys(COCHES)) for (const [v, pide] of [[15, 58], [40, 30], [56, 23]]) {
    let antes = gira(id, v); assert.ok(antes > pide, `${id} a ${v} m/s: ${antes.toFixed(0)}°/s`); assert.ok(gira(id, v, null, { freno: 1 }) > antes * .8, `${id} a ${v}: frenando no gira`);
    for (let n = 1; n <= 3; n++) { const g = gira(id, v, { direccion: n }); assert.ok(g > antes * 1.02, `${id} a ${v}, nivel ${n}: ${antes.toFixed(1)} -> ${g.toFixed(1)}`); antes = g; } assert.ok(gira(id, v, iguales(3)) > antes);
  }
});
test('girar a fondo cuesta velocidad, pero no clava el coche', () => {
  const c = lanzar('guirre', 50), r = lanzar('guirre', 50); for (let T = 0; T < 1; T += 1 / 120) { avanzarCoche(c, con(1), 1 / 120, llano); avanzarCoche(r, con(0), 1 / 120, llano); } assert.ok(c.vel < r.vel - 1.5 && c.vel > r.vel * .82, `${r.vel.toFixed(1)} recto, ${c.vel.toFixed(1)} girando`);
});

test('frenar hasta parar no mete la marcha atrás: hay que soltar y volver a pisar', () => {
  const t = crearTrazado('cristal'), c = crearCoche('cernicalo', t, 100, 0), va = () => c.vx * Math.sin(c.rumbo) + c.vz * Math.cos(c.rumbo), anda = (m, s) => { let v = 0; for (let i = 0; i < s * 120; i++) { avanzarCoche(c, { giro: 0, ...m }, 1 / 120, t); v = Math.min(v, va()); } return v; };
  anda({ gas: 1 }, 2); assert.ok(anda({ freno: 1 }, 5) > -.1, 'con el freno mantenido recula'); assert.ok(c.vel < .1, 'no se queda parado');
  anda({}, .1); assert.ok(anda({ freno: 1 }, 1) < -3, 'al volver a pisar no hay marcha atrás'); anda({ gas: 1 }, 2); assert.ok(va() > 3);
});
test('ninguna salida empieza hacia atrás aunque se llegue con el dedo en el freno', () => {
  for (const id of ['cristal', 'flores', 'muelle', 'anillo']) { const t = crearTrazado(id), e = crearCarrera(t, { linea: crearTrazada(t), modelo: 'cernicalo' }), c = e.jugador, r0 = c.recorrido; while (e.estado === 'cuenta') e.avanzar(1 / 30, { freno: 1 }); for (let i = 0; i < 90; i++) e.avanzar(1 / 30, { freno: 1 }); assert.ok(c.recorrido - r0 > -.5, `${id}: ${(c.recorrido - r0).toFixed(1)} m`); for (let i = 0; i < 60; i++) e.avanzar(1 / 30, { gas: 1 }); assert.ok(c.recorrido - r0 > 5, id); }
});
