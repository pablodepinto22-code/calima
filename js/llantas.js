// Llantas de diseño propio, generadas al arrancar. Eje x hacia fuera; radio de neumático de referencia: .38 m.
import { BufferAttribute, BufferGeometry } from './three.min.js';
import { hipo } from './hipo.js';

const R = .272, FUERA = .118; // radio del asiento del neumático y plano exterior
// n radios; perfil [r, medio ancho, x de la cara]; giro: adelanto del radio por metro; doble: separación de radios gemelos
const DISENOS = {
  estrella: { n: 5, doble: .062, P: [[.060, .020, .070], [.15, .015, .088], [R + .004, .021, .108]], fondo: .035 },
  malla: { n: 10, cruz: .16, P: [[.055, .010, .066], [.16, .008, .090], [R + .004, .011, .110]], fondo: .030 },
  aspa: { n: 9, giro: 1.9, P: [[.050, .014, .080], [.14, .020, .098], [R + .004, .034, .106]], fondo: .040 },
  cuenco: { n: 6, P: [[.060, .024, .030], [.13, .014, .040], [.222, .022, .052]], fondo: .034, borde: .215, tornillos: 24 },
  disco: { n: 14, giro: -.55, P: [[.070, .011, .094], [.17, .024, .104], [R + .004, .046, .108]], fondo: .026 },
  abanico: { n: 20, giro: .9, P: [[.060, .007, .078], [.15, .006, .098], [R + .004, .008, .112]], fondo: .030 },
  erizo: { n: 12, doble: .012, P: [[.052, .008, .074], [.17, .005, .096], [R + .004, .006, .110]], fondo: .028 },
  trebol: { n: 3, doble: .17, P: [[.070, .030, .060], [.16, .026, .084], [R + .004, .040, .106]], fondo: .045 },
  timple: { n: 5, P: [[.062, .030, .074], [.15, .024, .092], [R + .004, .040, .108]], fondo: .040 },
  helice: { n: 7, giro: -2.4, P: [[.055, .012, .078], [.15, .024, .098], [R + .004, .020, .108]], fondo: .036 },
  gemela: { n: 7, doble: .034, P: [[.056, .011, .072], [.16, .009, .092], [R + .004, .012, .110]], fondo: .032 },
  rosa: { n: 9, doble: .05, giro: .5, P: [[.058, .008, .070], [.15, .010, .088], [R + .004, .016, .108]], fondo: .030 },
  cruceta: { n: 4, doble: .10, P: [[.066, .022, .064], [.16, .020, .088], [R + .004, .026, .108]], fondo: .042 },
  hondo: { n: 10, P: [[.060, .012, .010], [.13, .010, .022], [.205, .016, .040]], fondo: .030, borde: .198, tornillos: 30 },
  campo: { n: 8, P: [[.070, .026, .050], [.14, .020, .066], [.236, .030, .090]], fondo: .05, borde: .232, tornillos: 16 },
};
const cache = new Map();
export function llanta(id, lejos = false) {
  const k = id + lejos; if (cache.has(k)) return cache.get(k);
  const D = DISENOS[id], p = [], n = [], o = [], I = [];
  const cara = (V, N, oc = 1) => { const b = p.length / 3; for (const [i, v] of V.entries()) { p.push(...v); n.push(...(Array.isArray(N[0]) ? N[i] : N)); o.push(255 * (Array.isArray(oc) ? oc[i] : oc)); } for (let i = 2; i < V.length; i++) I.push(b, b + i - 1, b + i); };
  const pol = (x, r, a) => [x, Math.sin(a) * r, Math.cos(a) * r], uni = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  // Superficie de revolución por un perfil [x, r]: la normal mira a la izquierda del avance
  const torno = (Q, m, oc = 1) => { for (let q = 1; q < Q.length; q++) { const [x0, r0] = Q[q - 1], [x1, r1] = Q[q], l = hipo(x1 - x0, r1 - r0), nx = -(r1 - r0) / l, nr = (x1 - x0) / l; for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2, b = (j + 1) / m * Math.PI * 2, na = [nx, Math.sin(a) * nr, Math.cos(a) * nr], nb = [nx, Math.sin(b) * nr, Math.cos(b) * nr]; cara([pol(x0, r0, a), pol(x1, r1, a), pol(x1, r1, b), pol(x0, r0, b)], [na, na, nb, nb], oc); } } };
  const m = lejos ? 18 : 44, B = D.borde;
  torno([[FUERA + .004, R - .012], [FUERA + .014, R + .002], [FUERA + .004, R + .016], [FUERA - .02, R + .016]], m); // pestaña
  torno([[-.13, R - .006], [.06, R - .012], [FUERA + .004, R - .012]].reverse(), m, B ? .9 : .5); // garganta, vista por dentro
  if (B) { torno([[.092, B - .010], [.098, B + .006], [.092, R - .012]].map(([x, r]) => [x - (id === 'cuenco' || id === 'hondo' ? .042 : 0), r]), m); }
  torno([[D.P[0][2] - .05, .062], [D.P[0][2] + .010, .060], [D.P[0][2] + .016, .046], [D.P[0][2] + .010, .0]].reverse(), lejos ? 10 : 24); // buje
  const radio = (a0, giro, ladoG) => {
    const S = lejos ? 1 : 5, sec = []; for (let i = 0; i <= S * (D.P.length - 1); i++) { const f = i / S, j = Math.min(D.P.length - 2, Math.floor(f)), t = f - j, [A, C] = [D.P[j], D.P[j + 1]], q = u => A[u] + (C[u] - A[u]) * t * (S > 1 ? t * (3 - 2 * t) / Math.max(t, 1e-6) : 1), r = A[0] + (C[0] - A[0]) * t; sec.push([r, q(1), q(2), a0 + giro * (r - D.P[0][0]) + ladoG * (r - D.P[0][0]) / R]); }
    const pun = ([r, w, x, a], u, h) => { const c = Math.cos(a), s = Math.sin(a), y = s * r + c * u * w, z = c * r - s * u * w; return [x - h, y, z]; };
    for (let i = 1; i < sec.length; i++) { const A = sec[i - 1], C = sec[i], ch = .24, F = D.fondo, a = (A[3] + C[3]) / 2, t = [0, Math.cos(a), -Math.sin(a)], bi = .006;
      cara([pun(A, -1 + ch, 0), pun(A, 1 - ch, 0), pun(C, 1 - ch, 0), pun(C, -1 + ch, 0)], uni([1, -.0, 0]), 1);
      for (const s of [1, -1]) { const V = [pun(A, s * (1 - ch), 0), pun(A, s, bi), pun(C, s, bi), pun(C, s * (1 - ch), 0)], W = [pun(A, s, bi), pun(A, s, F), pun(C, s, F), pun(C, s, bi)]; if (s < 0) { V.reverse(); W.reverse(); } cara(V, uni([.75, t[1] * s, t[2] * s]), .95); cara(W, uni([.12, t[1] * s, t[2] * s]), s > 0 ? [.8, .3, .3, .8] : [.8, .3, .3, .8]); }
    }
  };
  for (let i = 0; i < D.n; i++) { const a = i / D.n * Math.PI * 2; if (D.doble) for (const s of [-1, 1]) radio(a + s * D.doble, 0, s * .16); else if (D.cruz) for (const s of [-1, 1]) radio(a, 0, s * D.cruz * 1.9); else radio(a, D.giro || 0, 0); }
  if (!lejos) { const T = (r, a, x, g) => { const c = pol(x, r, a), V = []; for (let j = 0; j < 6; j++) { const q = j / 6 * Math.PI * 2; V.push([x + .008, c[1] + Math.sin(q) * g, c[2] + Math.cos(q) * g]); } cara(V, [1, 0, 0]); for (let j = 0; j < 6; j++) { const A = V[j], C = V[(j + 1) % 6]; cara([C, A, [x - .01, A[1], A[2]], [x - .01, C[1], C[2]]], uni([0, (A[1] + C[1]) / 2 - c[1], (A[2] + C[2]) / 2 - c[2]]), .7); } }; for (let i = 0; i < 5; i++) T(.036, i / 5 * Math.PI * 2, D.P[0][2] + .012, .0075); for (let i = 0; i < (D.tornillos || 0); i++) T(B + .012, i / D.tornillos * Math.PI * 2, id === 'cuenco' ? .052 : .094, .006); }
  // El sentido de cada triángulo se ajusta a su normal
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = [0, 1, 2].map(j => p[b + j] - p[a + j]), w = [0, 1, 2].map(j => p[c + j] - p[a + j]); if ((u[1] * w[2] - u[2] * w[1]) * n[a] + (u[2] * w[0] - u[0] * w[2]) * n[a + 1] + (u[0] * w[1] - u[1] * w[0]) * n[a + 2] < 0) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(Float32Array.from(p), 3)); g.setAttribute('normal', new BufferAttribute(Float32Array.from(n), 3)); g.setAttribute('aO', new BufferAttribute(Uint8Array.from(o), 1, true)); g.setIndex(I); g.computeBoundingSphere(); cache.set(k, g); return g;
}
