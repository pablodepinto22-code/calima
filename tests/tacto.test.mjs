// Lo que se nota en las manos y en los oídos: ritmo de las imágenes, ayudas, salir de un muro y banco de sonidos
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearCompas } from '../js/ritmo.js';
import { FRENADAS, apuro, asistir } from '../js/ayudas.js';
import { crearTrazado, crearTrazada } from '../js/trazado.js';
import { crearCarrera } from '../js/carrera.js';
import { COCHES } from '../js/fisica.js';
import { PIEZAS } from '../js/destruccion.js';
import { VARIANTES, claseGolpe, mezclaRegimen } from '../js/sonido.js';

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
  const pide = [...Object.keys(COCHES).flatMap(c => J.rpm.flatMap(r => [`${c}_${r}_si`, `${c}_${r}_no`])), ...Object.entries(VARIANTES).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => k + i)), 'chirrido0', 'chirrido1', 'muro', 'grava', 'cambio', 'aterriza', 'derrumbe', 'arranque', 'chapuzon'];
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
