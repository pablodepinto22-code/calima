import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearTapados, cuadros } from '../js/tapados.js';
import { azar } from '../js/ruido.js';

const casa = (x, z, hx, hz, alto, giro = 0) => ({ x, z, c: Math.cos(giro), s: Math.sin(giro), hx, hz, alto });
// Caja sin tapa, como lista de triángulos
const bulto = (x, z, r, alto) => { const p = []; for (const [a, b, c, d] of [[-r, -r, r, -r], [r, -r, r, r], [r, r, -r, r], [-r, r, -r, -r]]) p.push(x + a, 0, z + b, x + c, 0, z + d, x + c, alto, z + d, x + a, 0, z + b, x + c, alto, z + d, x + a, alto, z + b); return new Float32Array(p); };
const una = (T, pos, mas = {}) => { const m = { visto: true }; T.sumar({ pos, poner: si => { m.visto = si; }, ...mas }); return m; };

test('un edificio esconde lo que tiene justo detrás, y nada más', () => {
  const T = crearTapados([casa(0, 30, 20, 5, 25)]), detras = una(T, bulto(0, 60, 4, 6)), alta = una(T, bulto(0, 60, 4, 90)), lado = una(T, bulto(70, 60, 4, 6)), delante = una(T, bulto(0, 15, 4, 6)), asoma = una(T, bulto(46, 60, 4, 6));
  T.mirar(0, 2, 0, 0, 1);
  assert.deepEqual([detras.visto, alta.visto, lado.visto, delante.visto, asoma.visto], [false, true, true, true, true]);
  T.mirar(60, 2, 0, 0, 1); assert.ok(detras.visto, 'al cambiar de sitio vuelve a verse');
  T.mirar(0, 2, 0, 0, 1); assert.ok(!detras.visto); T.mirar(0, 60, 0, 0, 1); assert.ok(detras.visto, 'desde lo alto se ve por encima');
  T.mirar(0, 2, 0, 0, 1); T.olvidar(); assert.ok(detras.visto && T.tapadas === 0);
});

test('lo cercano que echa sombra y lo ya descartado no se tocan', () => {
  const T = crearTapados([casa(0, 30, 20, 5, 25)]), sombra = una(T, bulto(0, 60, 4, 6), { desdeQue: () => 180 }), apagada = una(T, bulto(0, 60, 4, 6), { activa: () => false });
  T.mirar(0, 2, 0, 0, 1); assert.ok(sombra.visto && apagada.visto);
});

test('los cuadros de una malla abarcan todos sus vértices', () => {
  const r = azar(5), p = new Float32Array(900).map((_, i) => (r() - .5) * (i % 3 === 1 ? 20 : 130)), Q = cuadros(p);
  for (let i = 0; i < p.length; i += 9) { // cada triángulo, entero dentro de alguno
    assert.ok(Q.some(([x, z, rad, alto]) => [0, 3, 6].every(k => Math.hypot(p[i + k] - x, p[i + k + 2] - z) <= rad + 1e-3 && p[i + k + 1] <= alto + 1e-3)));
  }
});

test('en una ciudad al azar, de lo escondido no se ve ni un punto', () => {
  const r = azar(77), casas = []; for (let i = -6; i <= 6; i++) for (let k = -6; k <= 6; k++) if (i || k) casas.push(casa(i * 42 + r() * 8, k * 42 + r() * 8, 9 + r() * 6, 9 + r() * 6, 8 + r() * 45, r() * 3));
  const T = crearTapados(casas), L = []; for (let k = 0; k < 260; k++) { const x = (r() - .5) * 600, z = (r() - .5) * 600, R = 2 + r() * 18, h = 1 + r() * 25; L.push({ x, z, R, h, m: una(T, bulto(x, z, R, h)) }); }
  // ¿Corta la recta de la cámara al punto algún edificio?
  const corta = (cx, cy, cz, px, py, pz) => casas.some(b => { let a = 0, e = 1; const o = [(cx - b.x) * b.c - (cz - b.z) * b.s, (cx - b.x) * b.s + (cz - b.z) * b.c], dx = px - cx, dz = pz - cz, d = [dx * b.c - dz * b.s, dx * b.s + dz * b.c]; for (const [q, w, H] of [[o[0], d[0], b.hx], [o[1], d[1], b.hz]]) { if (Math.abs(w) < 1e-9) { if (Math.abs(q) > H) return false; continue; } const u = (-H - q) / w, v = (H - q) / w; a = Math.max(a, Math.min(u, v)); e = Math.min(e, Math.max(u, v)); } return a <= e && Math.min(cy + (py - cy) * a, cy + (py - cy) * e) <= b.alto + 1e-3; });
  let escondidas = 0; for (let n = 0; n < 60; n++) {
    const cx = (r() - .5) * 240, cz = (r() - .5) * 240, cy = 1 + r() ** 2 * 30, a = r() * 6.28, fx = Math.sin(a), fz = Math.cos(a), ancho = n % 2 ? 1.3 : 0; if (casas.some(b => Math.hypot(b.x - cx, b.z - cz) < 22)) continue; T.mirar(cx, cy, cz, fx, fz, ancho);
    for (const q of L) if (!q.m.visto) { escondidas++; for (let j = 0; j < 24; j++) { const s = r() * 2 - 1, l = j % 4, u = l === 0 ? s : l === 1 ? 1 : l === 2 ? s : -1, v = l === 0 ? -1 : l === 1 ? s : l === 2 ? 1 : s, py = q.h * r(), dx = q.x + u * q.R - cx, dz = q.z + v * q.R - cz, f = dx * fx + dz * fz; if (f < 0 || ancho && Math.abs(dx * fz - dz * fx) > f * ancho) continue; /* fuera de la pantalla */ assert.ok(corta(cx, cy, cz, q.x + u * q.R, py, q.z + v * q.R), `se veía un punto a ${Math.hypot(q.x - cx, q.z - cz).toFixed(0)} m`); } }
  }
  assert.ok(escondidas > 300, `escondidas ${escondidas}`);
});

test('three.min.js lleva los ahorros que usa el juego (se genera con scripts/three.mjs, no con esbuild a secas)', () => {
  const s = readFileSync(new URL('../js/three.min.js', import.meta.url), 'utf8');
  for (const n of ['quieta', 'vistas', '__gl', 'comunes', 'fija', 'fila']) assert.ok(s.includes(n), `falta ${n}`);
});

test('ver() deja solo lo que se ve, detrás de lo que ya había en la lista', () => {
  const T = crearTapados([{ x: 0, z: 30, c: 1, s: 0, hx: 40, hz: 4, alto: 30 }]), pon = (nombre, x, z, activa = true) => T.sumar({ malla: nombre, trozos: [[x, z, 3, 5]], activa: () => activa, poner() {} });
  pon('delante', 0, 15); pon('detrás del edificio', 0, 140); pon('a la espalda', 0, -40); pon('apagada', 0, 16, false);
  T.mirar(0, 2, 0, 0, 1, .8); assert.deepEqual(T.ver(['cielo'], 1), ['cielo', 'delante']);
  T.mirar(0, 2, 0, 0, -1, .8); assert.deepEqual(T.ver(['cielo', 'sobra', 'sobra'], 1), ['cielo', 'a la espalda']);
});
