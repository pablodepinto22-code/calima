// Suspensión y agarre de cada rueda, y tráfico y rivales que ven venir el golpe
import test from 'node:test';
import assert from 'node:assert/strict';
import { avanzarCoche, crearCoche } from '../js/fisica.js';
import { crearRuedas, pasarRuedas } from '../js/ruedas.js';
import { crearTrazado, crearTrazada } from '../js/trazado.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { crearPiloto, decidir } from '../js/piloto.js';

const dt = 1 / 120, t = crearTrazado('isla');
const quieto = () => { const c = crearCoche('guirre', t, 40, 0); Object.assign(c, { aLong: 0, aLat: 0, apoyo: 1, enSuelo: true, ruedas: crearRuedas() }); return c; };
const rodar = (c, n, piso = () => 0) => { for (let i = 0; i < n; i++) pasarRuedas(c, dt, piso, true); };

test('parado en llano, el coche se queda a su altura y cada rueda lleva su parte', () => {
  const c = quieto(); c.hunde = -.05; rodar(c, 480);
  assert.ok(Math.abs(c.hunde) < .004 && Math.abs(c.balanceo) < .002 && Math.abs(c.cabeceo) < .004, `${c.hunde} ${c.balanceo} ${c.cabeceo}`);
  for (const q of c.ruedas.carga) assert.ok(Math.abs(q - 1) < .06, String(q));
});

test('en curva carga las ruedas de fuera y se tumba hacia ellas; al soltar vuelve recto sin quedarse botando', () => {
  const c = quieto(); c.aLat = 16; rodar(c, 240); const [di, dd, ti, td] = c.ruedas.carga;
  assert.ok(di > dd + .4 && ti > td + .4 || dd > di + .4 && td > ti + .4, String(c.ruedas.carga));
  const fuera = di > dd ? 1 : -1; assert.ok(-fuera * c.balanceo > .015 && Math.abs(c.balanceo) < .09, String(c.balanceo));
  assert.ok(c.ruedas.agarre >= .9 && c.ruedas.agarre <= 1.03);
  c.aLat = 0; rodar(c, 180); assert.ok(Math.abs(c.balanceo) < .004 && Math.abs(c.vb) < .03);
});

test('un bache bajo una sola rueda la mueve a ella y apenas a las demás', () => {
  const c = quieto(); rodar(c, 120); rodar(c, 24, (x, z) => x > 0 && z > 0 ? .06 : 0); const s = c.ruedas.sube;
  assert.ok(s[0] > .04 && s.slice(1).every(q => Math.abs(q) < .012), String(s));
  assert.ok(c.balanceo > 0 && c.cabeceo < 0, 'la carrocería sube por esa esquina');
});

test('la carrocería no tiembla ni se dispara en una vuelta con baches, golpes y frenazos', () => {
  const c = crearCoche('guirre', t, 40, 0); let peor = 0;
  for (let i = 0; i < 120 * 20; i++) { avanzarCoche(c, { gas: i % 400 < 260 ? 1 : 0, freno: i % 400 > 330 ? 1 : 0, giro: Math.sin(i / 90) * .6 }, dt, t); for (const v of [c.hunde, c.balanceo, c.cabeceo, ...c.ruedas.carga, ...c.ruedas.sube]) assert.ok(Number.isFinite(v)); peor = Math.max(peor, Math.abs(c.vb), Math.abs(c.vc)); }
  assert.ok(peor < 2.5, String(peor));
});

test('un rival frena o se aparta ante un coche parado en su línea', () => {
  for (const s of [60, 220, 400]) {
    const linea = crearTrazada(t), a = crearCoche('guirre', t, s, linea.d[Math.floor(s / t.paso)]), b = crearCoche('guirre', t, s + 75, linea.d[Math.floor((s + 75) / t.paso)]), p = crearPiloto(.97); for (const c of [a, b]) Object.assign(c, { recorrido: 0, fuera: 0 });
    a.vx = Math.sin(a.rumbo) * 26; a.vz = Math.cos(a.rumbo) * 26; let toca = false;
    for (let i = 0; i < 120 * 6 && !toca; i++) { avanzarCoche(a, decidir(p, a, [a, b], t, linea, 0, dt), dt, t); a.recorrido += a.vel * dt; toca = Math.hypot(a.x - b.x, a.z - b.z) < 2; }
    assert.equal(toca, false, `metro ${s}`);
  }
});

test('el tráfico se aparta de quien se le echa encima de frente', () => {
  const tp = trazadoPaseo('noche'); let topes = 0, casos = 0;
  for (let k = 0; k < 6; k++) {
    const e = crearPaseo(tp, { semilla: 2 + k, modelo: 'guirre' }), J = e.jugador; for (let i = 0; i < 90; i++) e.avanzar(1 / 60, {});
    const o = e.coches.find(c => c !== J && c.vel > 7); if (!o) continue; casos++; const s = Math.sin(o.rumbo), q = Math.cos(o.rumbo);
    Object.assign(J, { x: o.x + s * 50, z: o.z + q * 50, rumbo: o.rumbo + Math.PI, vx: -s * 18, vz: -q * 18 }); J.y = tp.plano.altura(J.x, J.z); e.sucesos.length = 0;
    for (let i = 0; i < 180; i++) e.avanzar(1 / 60, {}); if (e.sucesos.some(x => x.tipo === 'choque' && (x.a === o || x.b === o))) topes++;
  }
  assert.ok(casos >= 4 && topes <= 1, `${topes} de ${casos}`);
});
