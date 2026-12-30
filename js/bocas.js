// Bocas de los túneles: frontal de hormigón con arco de dovelas, pilastras, cornisa y barandilla, y muros de piedra que se abren hacia la ladera.
// El monte baja hasta el muro y la calzada entra en trinchera (terreno.js); la tierra que queda encima la cose carretera.js.
import { altoMuro, frontal, MURO } from './terreno.js';
import { libreDe } from './carretera.js';

const por = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0], F = [.50, .475, .43], OSCURO = [.03, .032, .035, .3], ACERO = [.42, .43, .44, .85], CORAL = [.62, .115, .05], AMARILLO = [.78, .50, .03], NEGRO = [.02, .02, .02];
const ALTO = 7.7, FUERA = 1, SALE = .32; // alto del arco, dónde queda la cara del muro y cuánto sobresalen las dovelas
const grano = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

/** m: malla donde se dibuja. dir: -1 si por ahí se entra, 1 si se sale. boveda: media sección del túnel, [separación del borde, altura]. piedra: color de los muros laterales (su cuarto valor dice qué piedra es) */
export function ponerBoca(m, t, i, dir, boveda, { luces = null, noche = 0, piedra = [.47, .445, .41, .04] } = {}) {
  const k = libreDe(t, i), w = t.ancho[k], W = w / 2 + 1.1, C = frontal(w), y0 = t.y[k], tx = t.tx[k], tz = t.tz[k], giro = Math.atan2(tx, tz);
  // u: a la derecha de quien mira la boca desde fuera; h: sobre la calzada; av: hacia fuera
  const P = (u, h, av = 0) => { const d = dir < 0 ? u : -u; return [t.x[k] - tz * d + tx * av * dir, y0 + h, t.z[k] + tx * d + tz * av * dir]; };
  const muro = u => altoMuro(w, u), abre = u => FUERA + Math.max(0, Math.abs(u) - C) * .22;
  const caja = (u, h, av, an, al, fo, c, op) => { const p = P(u, h, av); m.caja(p[0], p[1], p[2], an, al, fo, giro, c, op); };
  // Lienzo entre dos columnas, en filas para que la luz y la suciedad tengan dónde cambiar
  const lienzo = (u0, u1, b0, b1, c, filas, talud = 0, tope = .72) => {
    const a0 = muro(u0), a1 = muro(u1), v0 = abre(u0), v1 = abre(u1), en = (u, b, a, v, f) => P(u, b + (a - b) * f, v + talud * (1 - f));
    for (let q = 0; q < filas; q++) { const f0 = q / filas, f1 = (q + 1) / filas; m.cara(en(u0, b0, a0, v0, f0), en(u1, b1, a1, v1, f0), en(u1, b1, a1, v1, f1), en(u0, b0, a0, v0, f1), por(c, .90 + .16 * grano(q * 7 + Math.round(u0 * 3))), { pie: q ? .96 : .74, cima: q === filas - 1 ? tope : .96 }); }
  };
  const cornisa = (u0, u1, vuelo, canto, c, fondo = -.7) => {
    const a0 = muro(u0) + .12, a1 = muro(u1) + .12, v0 = abre(u0), v1 = abre(u1), f0 = v0 + vuelo, f1 = v1 + vuelo;
    m.cara(P(u0, a0 - canto, f0), P(u1, a1 - canto, f1), P(u1, a1, f1), P(u0, a0, f0), c); m.cara(P(u0, a0 - canto, v0), P(u1, a1 - canto, v1), P(u1, a1 - canto, f1), P(u0, a0 - canto, f0), por(c, .7), { pie: .5, cima: .7 });
    m.cara(P(u0, a0, f0), P(u1, a1, f1), P(u1, a1, v1 + fondo), P(u0, a0, v0 + fondo), por(c, 1.06));
  };

  // --- Frontal: del arco a la cornisa ---
  const N = 18, arco = Array.from({ length: N + 1 }, (_, q) => { const g = Math.PI * (1 - q / N); return [Math.cos(g) * W, Math.max(0, Math.sin(g)) ** .7 * ALTO]; }), fuera = ([x, y], r) => [x * (1 + r / W), y * (1 + r / ALTO)];
  for (let q = 0; q < N; q++) { const [x0, h0] = arco[q], [x1, h1] = arco[q + 1]; lienzo(x0, x1, h0, h1, F, 3); }
  for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { const a = W + (C - W) * q / 2, b = W + (C - W) * (q + 1) / 2; lienzo(s < 0 ? -b : a, s < 0 ? -a : b, -1.5, -1.5, F, 4); }
  // --- Dovelas, clave y filo de color ---
  // Donde el rayo del centro a la dovela corta la bóveda: de ahí al arco se cierra el paso, o se vería el cielo por la rendija
  const S = boveda.map(([e, h]) => [w / 2 + e, h]), corta = ([x, y]) => { const a = Math.abs(x); for (let q = 0; q < S.length - 1; q++) { const [x0, h0] = S[q], [x1, h1] = S[q + 1], c0 = x0 * y - h0 * a, c1 = x1 * y - h1 * a; if (c0 * c1 <= 0 && c0 !== c1) { const f = c0 / (c0 - c1); return [Math.sign(x) * (x0 + (x1 - x0) * f) * .97, (h0 + (h1 - h0) * f) * .985]; } } return [x * .86, y * .86]; };
  const dov = (a, b, c, d, col, op) => m.cara(d, c, b, a, col, op); // el arco se recorre de izquierda a derecha
  for (let q = 0; q < N; q++) {
    const A = arco[q], B = arco[q + 1], A1 = fuera(A, .86), B1 = fuera(B, .86), A2 = fuera(A, .16), B2 = fuera(B, .16), v = FUERA + SALE, c = por(F, (q % 2 ? 1.20 : 1.05) + .08 * grano(q)), J = q < 1 ? -1.5 : 0, K = q === N - 1 ? -1.5 : 0;
    dov(P(A[0], A[1] + J, v), P(A1[0], A1[1] + J, v), P(B1[0], B1[1] + K, v), P(B[0], B[1] + K, v), c); // de frente
    dov(P(A1[0], A1[1] + J, v), P(A1[0], A1[1] + J, FUERA), P(B1[0], B1[1] + K, FUERA), P(B1[0], B1[1] + K, v), por(c, .92)); // por fuera
    dov(P(A[0], A[1] + J, -.05), P(A[0], A[1] + J, v), P(B[0], B[1] + K, v), P(B[0], B[1] + K, -.05), por(F, .72), { pie: .7, cima: .7 }); // por dentro
    const Ai = corta(A), Bi = corta(B); dov(P(Ai[0], Ai[1] + J, -.05), P(A[0], A[1] + J, -.05), P(B[0], B[1] + K, -.05), P(Bi[0], Bi[1] + K, -.05), por(F, .62), { pie: .6, cima: .6 }); dov(P(Bi[0], Bi[1] + K, -.05), P(B[0], B[1] + K, -.05), P(A[0], A[1] + J, -.05), P(Ai[0], Ai[1] + J, -.05), por(F, .5), { pie: .45, cima: .45 }); /* y desde dentro, al salir */
    dov(P(A[0], A[1], v + .02), P(A2[0], A2[1], v + .02), P(B2[0], B2[1], v + .02), P(B[0], B[1], v + .02), CORAL);
  }
  caja(0, ALTO - .12, FUERA + SALE + .02, .95, 1.32, .34, por(F, 1.28), { base: true });
  // --- Pilastras ---
  for (const s of [-1, 1]) { const u = s * C, a = muro(C - .01); for (let q = 0; q < 3; q++) caja(u, -1.5 + (a + 1.6) / 3 * q, FUERA + .1, 1.35, (a + 1.6) / 3, 1.1, por(F, 1.02 + .10 * grano(q + s * 5)), { pie: q ? 1 : .75, tapa: q === 2 }); caja(u, a + .1, FUERA + .1, 1.75, .42, 1.5, por(F, 1.18), { base: true }); caja(u, a + .52, FUERA + .1, 1.2, .26, 1.0, por(F, 1.1)); }
  // --- Muros de piedra ---
  for (const s of [-1, 1]) for (let q = 0; q < 8; q++) { const a = C + (MURO - C) * q / 8, b = C + (MURO - C) * (q + 1) / 8, u0 = s < 0 ? -b : a, u1 = s < 0 ? -a : b; lienzo(s < 0 ? u0 : u0 + .001, s < 0 ? u1 - .001 : u1, -1.5, -1.5, piedra, 4, .55, .8); cornisa(s < 0 ? u0 : u0 + .001, s < 0 ? u1 - .001 : u1, .20, .34, por(F, 1.08)); }
  // --- Cornisa y barandilla ---
  const T = 12; for (let q = 0; q < T; q++) cornisa(-C + 2 * C * q / T, -C + 2 * C * (q + 1) / T, .42, .58, por(F, 1.12));
  const R = Math.round(C * 2 / 2.1), en = q => -C + .9 + (2 * C - 1.8) * q / R; for (let q = 0; q <= R; q++) {
    const u = en(q), b = muro(u) + .1; m.tubo(P(u, b, .55), P(u, b + 1.05, .55), .035, .035, 5, ACERO);
    if (q) for (const h of [.42, .74, 1.05]) { const o = en(q - 1); m.tubo(P(o, muro(o) + .1 + h, .55), P(u, b + h, .55), .026, .026, 4, ACERO); }
  }
  // --- Señales: carril abierto sobre cada sentido y balizas de galibo en las jambas ---
  for (const s of [-1, 1]) {
    const u = s * W * .46, h = 9.15, v = FUERA + .37, G = [.12, 4.6, 1.1], c = [.02, .10, .04]; caja(u, h, FUERA + .18, 1.12, 1.12, .36, OSCURO, { base: true });
    m.cara(P(u - .11, h + .5, v), P(u + .11, h + .5, v), P(u + .11, h + .95, v), P(u - .11, h + .95, v), c, { emi: G }); m.cara(P(u, h + .16, v), P(u + .34, h + .52, v), P(u, h + .52, v), P(u - .34, h + .52, v), c, { emi: G });
    for (let q = 0; q < 7; q++) { const a = s * (W + .43), b = .35 + q * .25, e = FUERA + SALE + .03; m.cara(P(a - .21, b, e), P(a + .21, b + .12 * s, e), P(a + .21, b + .25 + .12 * s, e), P(a - .21, b + .25, e), q % 2 ? NEGRO : AMARILLO); }
    // Focos bajo la cornisa: de noche lavan el muro
    const f = s * C * .62; caja(f, muro(f) - .62, FUERA + .75, .5, .16, .3, OSCURO, { base: true }); if (noche) { caja(f, muro(f) - .65, FUERA + .75, .42, .04, .24, [0, 0, 0], { emi: [13 * noche, 9.4 * noche, 5.4 * noche], base: true }); const l = P(f, muro(f) - 1.4, FUERA + 2.2); luces?.poner(l[0], l[1], l[2], 210 * noche, 150 * noche, 84 * noche, { alcance: 20 }); }
  }
}
