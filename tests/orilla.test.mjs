// Árboles de la orilla en los circuitos sueltos: dónde están y cómo caen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearTrazada, crearTrazado, localizar, valor } from '../js/trazado.js';
import { arbolEn, arbolesDeOrilla } from '../js/orilla.js';
import { crearDestrozos, postesDe } from '../js/destruccion.js';
import { crearDano } from '../js/danos.js';
import { avanzarCoche, crearCoche, recolocar } from '../js/fisica.js';

const SUELTOS = ['isla', 'lava', 'niebla', 'noche', 'torres', 'riscos'], T = Object.fromEntries(SUELTOS.map(k => [k, crearTrazado(k)])), DT = 1 / 120;

test('los seis circuitos sueltos tienen árboles que caen, fuera de la pista y de los atajos', () => {
  for (const k of SUELTOS) { const t = T[k], L = arbolesDeOrilla(t, postesDe(t)); assert.ok(L.length > 40, `${k}: ${L.length}`); assert.equal(arbolesDeOrilla(t, []), L, 'siempre la misma lista');
    for (const a of L) { const l = localizar(t, a.x, a.z, -1, {}), e = Math.abs(l.d) - valor(t, 'ancho', l.s) / 2; assert.ok(e > .8 && e < 3, `${k} a ${e.toFixed(2)} m del borde`); assert.equal(Math.sign(l.d), a.lado); assert.ok(!t.junto(a.x, a.z, 1.5), k); } }
});
test('un golpe serio contra el borde tumba el árbol de al lado; un roce, no; y al repetir vuelven todos', () => {
  const t = T.isla, linea = crearTrazada(t); let caen = 0;
  for (const [v, ang, debe] of [[32, .30, true], [20, .08, false]]) {
    const E = crearDestrozos(t, linea), L = arbolesDeOrilla(t, postesDe(t)), S = []; assert.ok(L.every(a => !a.suelto), 'en pie al empezar');
    for (let n = 20; n < 60; n += 8) { const a = L[n], c = crearCoche('guirre', t, a.s - 9, 0); c.esJugador = true; c.dano = crearDano(); const i = c.i; recolocar(c, t, a.s - 9, a.lado * (t.ancho[i] / 2 - 3.2)); c.rumbo -= a.lado * ang; c.vx = Math.sin(c.rumbo) * v; c.vz = Math.cos(c.rumbo) * v; c.vel = v;
      for (let q = 0; q < 300; q++) { if (q < 60) avanzarCoche(c, { gas: 0, freno: 0, giro: 0, nitro: false, mano: false }, DT, t); E.paso(q < 60 ? [c] : [], DT, (tipo, x) => S.push({ tipo, ...x })); } }
    const n = S.filter(x => x.tipo === 'empuja' && x.arbol).length; if (debe) { caen = n; assert.ok(n >= 3, `caen ${n}`); assert.ok(S.filter(x => x.tipo === 'cae').length >= n - 1, 'llegan al suelo'); assert.equal(E.arrancados.length, n); for (const p of E.restos) if (p.tipo === 'arbol' && p.estado !== 2) assert.ok(Number.isFinite(p.x + p.y + p.z)); } else assert.equal(n, 0);
  }
  assert.ok(caen); const a = arbolesDeOrilla(t, [])[5]; assert.equal(arbolEn(t, [a], a.s + 2, a.lado, 5), a); assert.equal(arbolEn(t, [a], a.s + 2, -a.lado, 5), null); a.suelto = true; assert.equal(arbolEn(t, [a], a.s, a.lado, 5), null); a.suelto = false;
});
