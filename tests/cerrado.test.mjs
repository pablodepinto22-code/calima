import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { ACERA } from '../js/callejero.js';
import { avanzarCoche, crearCoche, recolocar } from '../js/fisica.js';
import { trazadoPaseo } from '../js/paseo.js';
import { RUTAS } from '../js/rutas.js';
import { CIUDADES, PASOS } from '../js/ciudades.js';
import { crearTrazado } from '../js/trazado.js';

const PASO = 1 / 120, hecho = {}, ruta = id => hecho[id] ||= crearTrazado(id);
// Metros que hay hasta el borde de la calle o del atajo más cercano
const fuera = (t, x, z) => { let m = Infinity; for (const v of [t, ...t.atajos]) for (let i = 0; i < v.n; i++) m = Math.min(m, Math.hypot(v.x[i] - x, v.z[i] - z) - v.ancho[i] / 2); return m; };

test('cada carrera tiene un atajo como mucho y más de una cuarta parte ninguno; todas las ciudades tienen sitios de sobra', () => {
  let sin = 0, fuera = 0; const usados = [];
  for (const id of Object.keys(RUTAS)) { const t = ruta(id), n = t.atajos.length, r = t.rampas.length; if (RUTAS[id].barrio === 'circuito') { assert.equal(n, 0, `${id}: en Ciudad Circuito no hay atajos`); continue; } fuera++; assert.ok(n <= 1, `${id}: ${n}`); if (!n) sin++; else usados.push(t.atajos[0].nombre); assert.equal(r, t.atajos.filter(a => a.salto && !a.alto).length); }
  assert.ok(sin > fuera / 4 && sin < fuera / 2, `${sin} de ${fuera}`); assert.equal(new Set(usados).size, usados.length, 'ningún atajo se repite');
  for (const C of CIUDADES) { const L = Object.values(PASOS).filter(p => p.ciudad === C.id); assert.ok(L.length >= 4, C.id); assert.ok(L.some(p => !p.salto), C.id); }
  assert.ok(CIUDADES.filter(C => Object.values(PASOS).some(p => p.ciudad === C.id && p.salto)).length >= 5);
});
test('el circuito está cerrado: ningún coche se sale de la ruta por mucho que empuje', () => {
  for (const id of ['cristal', 'flores', 'naves']) { const t = ruta(id); let peor = 0, donde = '';
    for (let s = 20; s < t.largo; s += 74) for (const l of [-1, 1]) {
      const c = crearCoche('malpais', t, s, 0); recolocar(c, t, s, 0); c.rumbo += -l * 1.15; c.vx = Math.sin(c.rumbo) * 32; c.vz = Math.cos(c.rumbo) * 32;
      for (let T = 0; T < 3; T += PASO) avanzarCoche(c, { gas: 1 }, PASO, t); const f = fuera(t, c.x, c.z); if (f > peor) { peor = f; donde = `${s} ${l}`; }
    }
    assert.ok(peor < ACERA + 9, `${id}: a ${peor.toFixed(1)} m en ${donde}`);
  }
});
test('las rampas hacen volar, y se cae dentro del atajo', () => {
  const t = ruta(Object.keys(RUTAS).find(k => ruta(k).rampas.length)), R = t.rampas[0], c = crearCoche('guirre', t, 0, 0); Object.assign(c, { x: R.x - R.tx * 40, z: R.z - R.tz * 40, rumbo: Math.atan2(R.tx, R.tz) }); c.y = t.plano.altura(c.x, c.z); c.vx = R.tx * 34; c.vz = R.tz * 34; let aire = 0;
  for (let T = 0; T < 3; T += PASO) { avanzarCoche(c, { gas: 1 }, PASO, t); if (!c.enSuelo) aire += PASO; } assert.ok(aire > .4 && aire < 2, `${aire.toFixed(2)} s`); assert.ok(c.vel > 25);
});
test('al pasear, las calles están abiertas y sin rampas', () => { const t = trazadoPaseo(); assert.ok(!t.cerca && !t.rampas && !t.atajos.length); assert.ok(ruta('cristal').cerca, 'la carrera sí se cierra'); });
test('frenar en curva no cruza el coche; con el volante a fondo y el freno mantenido, sí', () => {
  const t = crearTrazado('isla'), ancho = { ...t, ancho: new Float64Array(t.n).fill(600) }, maximo = giro => { const c = crearCoche('guirre', ancho, 100, 0); c.vx = Math.sin(c.rumbo) * 34; c.vz = Math.cos(c.rumbo) * 34; let m = 0; for (let T = 0; T < 1.1; T += PASO) { avanzarCoche(c, { giro, freno: 1, directo: true }, PASO, ancho); m = Math.max(m, Math.abs(c.angulo)); } return m; };
  assert.ok(maximo(.7) < .12, `${maximo(.7)}`); assert.ok(maximo(1) > .25, `${maximo(1)}`);
});
test('un temblor del pulgar apenas se nota a toda velocidad', () => {
  const t = crearTrazado('isla'), ancho = { ...t, ancho: new Float64Array(t.n).fill(600) }, c = crearCoche('guirre', ancho, 100, 0); c.vx = Math.sin(c.rumbo) * 62; c.vz = Math.cos(c.rumbo) * 62; let m = 0; for (let T = 0; T < 2; T += PASO) { avanzarCoche(c, { gas: 1, giro: .2 * Math.sin(T * 25), directo: true }, PASO, ancho); m = Math.max(m, Math.abs(c.giroVel)); } assert.ok(m < .066, `${m}`); /* a esta velocidad a fondo se gira un 16 % más que cuando el tope era .06: el temblor puede crecer menos que eso */
});
test('cada textura tiene su versión comprimida, con todos los niveles', () => {
  const raiz = new URL('../recursos/', import.meta.url); let n = 0;
  for (const d of ['tex', 'plantas', 'detalle']) for (const f of readdirSync(new URL(d, raiz))) { if (!/\.(jpg|webp)$/.test(f) || f === 'pbr_m.jpg') continue; /* esa va dentro del alfa de las otras dos */ const r = new URL(`astc/${d}/${f.replace(/\.\w+$/, '.astc')}`, raiz); assert.ok(existsSync(r), f); const b = readFileSync(r), k = b.readUInt32LE(0), I = JSON.parse(b.subarray(4, 4 + k)), u = I.niveles.at(-1); n++;
    assert.deepEqual(u.slice(0, 2), [1, 1], f); assert.equal(4 + k + u[2] + u[3], b.length, f); for (const [w, h, , l] of I.niveles) assert.equal(l, Math.ceil(w / I.b) * Math.ceil(h / I.b) * 16 * (I.capas || 1), f); }
  assert.ok(n > 50);
});
