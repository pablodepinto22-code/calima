// Une las piezas de cada coche en pocas mallas y levanta los accesorios del garaje sobre su propia chapa.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from './three.min.js';
import { pieza } from './recursos.js';

// Orden de los materiales dentro de la malla unida: el sombreador los busca por este número
export const PZ = ['carbono', 'negro', 'interior', 'cuero', 'piloto', 'ambar', 'faro', 'cromo', 'ala', 'goma', 'llanta', 'disco'];
const v = new Vector3();
export function unir(lista) {
  let nv = 0, ni = 0; lista = lista.filter(Boolean); for (const { q } of lista) { nv += q.p.length / 3; ni += q.i.length; }
  const p = new Float32Array(nv * 3), n = new Int16Array(nv * 4), d = new Uint8Array(nv * 4), i = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let a = 0, b = 0;
  for (const { q, pz = 0, m = null } of lista) {
    const c = q.p.length / 3, giro = m && m.determinant() < 0;
    for (let k = 0; k < c; k++) {
      v.set(q.p[k * 3], q.p[k * 3 + 1], q.p[k * 3 + 2]); if (m) v.applyMatrix4(m); v.toArray(p, (a + k) * 3);
      v.set(q.n[k * 3], q.n[k * 3 + 1], q.n[k * 3 + 2]); if (m) v.transformDirection(m); for (let j = 0; j < 3; j++) n[(a + k) * 4 + j] = Math.round(v.getComponent(j) * 32767);
      d[(a + k) * 4] = q.o[k]; d[(a + k) * 4 + 1] = pz;
    }
    for (let k = 0; k < q.i.length; k += 3) { i[b] = q.i[k] + a; i[b + 1] = q.i[k + (giro ? 2 : 1)] + a; i[b + 2] = q.i[k + (giro ? 1 : 2)] + a; b += 3; } a += c;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(n, 4, true)); g.setAttribute('aDat', new BufferAttribute(d, 4)); g.setIndex(new BufferAttribute(i, 1)); g.computeBoundingSphere(); return g;
}
export const planas = g => ({ p: g.attributes.position.array, n: g.attributes.normal.array, o: g.attributes.aO.array, i: g.index.array });

// --- Accesorios ----------------------------------------------------------
class Taller {
  constructor() { this.c = {}; }
  // Cara con normal propia. Los puntos van en orden y la normal decide de qué lado se ve
  cara(k, P, o = 1) {
    const d = this.c[k] ||= { p: [], n: [], o: [], i: [] }, b = d.p.length / 3, [A, B, C] = [P[0], P[1], P[P.length - 1]], u = [0, 1, 2].map(j => B[j] - A[j]), w = [0, 1, 2].map(j => C[j] - A[j]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
    for (const q of P) { d.p.push(...q); d.n.push(n[0] / l, n[1] / l, n[2] / l); d.o.push(255 * o); } for (let j = 2; j < P.length; j++) d.i.push(b, b + j - 1, b + j);
  }
  // Superficie por una rejilla de puntos, con normales suaves. M[fila][columna]; vuelta: se ve por el otro lado
  piel(k, M, { vuelta = false, o = 1 } = {}) {
    const d = this.c[k] ||= { p: [], n: [], o: [], i: [] }, b = d.p.length / 3, F = M.length, C = M[0].length, s = vuelta ? -1 : 1;
    for (let i = 0; i < F; i++) for (let j = 0; j < C; j++) {
      const a = M[Math.max(0, i - 1)][j], c = M[Math.min(F - 1, i + 1)][j], e = M[i][Math.max(0, j - 1)], f = M[i][Math.min(C - 1, j + 1)], u = [0, 1, 2].map(q => c[q] - a[q]), w = [0, 1, 2].map(q => f[q] - e[q]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = (Math.hypot(...n) || 1) * s; d.p.push(...M[i][j]); d.n.push(n[0] / l, n[1] / l, n[2] / l); d.o.push(255 * (typeof o === 'function' ? o(i / (F - 1), j / (C - 1)) : o));
    }
    for (let i = 1; i < F; i++) for (let j = 1; j < C; j++) { const q = b + (i - 1) * C + j - 1, t = [q, q + C, q + C + 1, q, q + C + 1, q + 1]; if (vuelta) t.reverse(); d.i.push(...t); }
  }
  // Tira de sección cerrada: cada sección es una lista de puntos en el mismo orden, y la normal sale hacia fuera
  barra(k, S, { o = 1, tapas = true } = {}) {
    const N = S[0].length, cen = S.map(s => [0, 1, 2].map(j => s.reduce((a, q) => a + q[j], 0) / N));
    for (let i = 1; i < S.length; i++) for (let j = 0; j < N; j++) { const j2 = (j + 1) % N, Q = [S[i - 1][j], S[i][j], S[i][j2], S[i - 1][j2]]; this.fuera(k, Q, cen[i - 1].map((q, z) => (q + cen[i][z]) / 2), o); }
    if (tapas) for (const [i, w] of [[0, 1], [S.length - 1, S.length - 2]]) this.fuera(k, S[i], cen[w], o);
  }
  fuera(k, P, centro, o) { const m = [0, 1, 2].map(j => P.reduce((a, q) => a + q[j], 0) / P.length - centro[j]), u = [0, 1, 2].map(j => P[1][j] - P[0][j]), w = [0, 1, 2].map(j => P[P.length - 1][j] - P[0][j]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; this.cara(k, n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? [...P].reverse() : P, o); }
  sale() { return Object.fromEntries(Object.entries(this.c).map(([k, d]) => [k, { p: Float32Array.from(d.p), n: Float32Array.from(d.n), o: Uint8Array.from(d.o), i: Uint32Array.from(d.i) }])); }
}

// Mira la forma de la chapa proyectándola en cuadrículas: alto(x, z) por arriba y lado(z) por el costado bajo
export function medirChapa(bin) {
  const I = bin.info, X = 48, Z = 200, x1 = 1.1, z0 = I.zMin - .1, z1 = I.zMax + .1, H = new Float32Array(X * Z).fill(-1), clase = new Uint8Array(X * Z), L = new Float32Array(Z).fill(0), px = i => (i + .5) / X * x1, pz = j => z0 + (j + .5) / Z * (z1 - z0);
  let zLuna = -9; const Y = 80, y1 = 1.6, F = new Float32Array(Z * Y).fill(-1); // F: lo más saliente del costado en cada (z, y)
  for (const [k, c] of [['pintura0', 1], ['carbono0', 1], ['cristal0', 2], ['negro0', 3], ['faro0', 3], ['piloto0', 3]]) {
    const D = I.partes[k]; if (!D) continue; const q = pieza(bin, D, 4);
    for (let t = 0; t < q.i.length; t += 3) {
      const [a, b, e] = [q.i[t] * 3, q.i[t + 1] * 3, q.i[t + 2] * 3], xs = [q.p[a], q.p[b], q.p[e]], ys = [q.p[a + 1], q.p[b + 1], q.p[e + 1]], zs = [q.p[a + 2], q.p[b + 2], q.p[e + 2]];
      if (c === 2 && Math.abs(xs[0]) < .25) zLuna = Math.max(zLuna, zs[0]);
      if (c === 1) for (let s = 0; s < 3; s++) if (ys[s] < .42) { const j = Math.floor((zs[s] - z0) / (z1 - z0) * Z); if (j >= 0 && j < Z) L[j] = Math.max(L[j], xs[s]); }
      if (c !== 2 && Math.max(...xs) > .3) { // el costado, visto de lado
        const dn = (ys[1] - ys[2]) * (zs[0] - zs[2]) + (zs[2] - zs[1]) * (ys[0] - ys[2]), aj = v => Math.max(0, Math.min(Z - 1, v)), ay = v => Math.max(0, Math.min(Y - 1, v));
        if (Math.abs(dn) > 1e-9) for (let j = aj(Math.floor((Math.min(...zs) - z0) / (z1 - z0) * Z - .5)), jf = aj(Math.ceil((Math.max(...zs) - z0) / (z1 - z0) * Z)); j <= jf; j++) for (let h = ay(Math.floor(Math.min(...ys) / y1 * Y - .5)), hf = ay(Math.ceil(Math.max(...ys) / y1 * Y)); h <= hf; h++) { const z = pz(j), y = (h + .5) / Y * y1, u = ((ys[1] - ys[2]) * (z - zs[2]) + (zs[2] - zs[1]) * (y - ys[2])) / dn, w = ((ys[2] - ys[0]) * (z - zs[2]) + (zs[0] - zs[2]) * (y - ys[2])) / dn; if (u < -.02 || w < -.02 || u + w > 1.02) continue; F[j * Y + h] = Math.max(F[j * Y + h], u * xs[0] + w * xs[1] + (1 - u - w) * xs[2]); }
      }
      if (Math.max(...xs) < 0) continue; const i0 = Math.max(0, Math.floor(Math.min(...xs) / x1 * X - .5)), i1 = Math.min(X - 1, Math.ceil(Math.max(...xs) / x1 * X)), j0 = Math.max(0, Math.floor((Math.min(...zs) - z0) / (z1 - z0) * Z - .5)), j1 = Math.min(Z - 1, Math.ceil((Math.max(...zs) - z0) / (z1 - z0) * Z));
      const den = (zs[1] - zs[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (zs[0] - zs[2]); if (Math.abs(den) < 1e-9) continue;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = px(i), z = pz(j), u = ((zs[1] - zs[2]) * (x - xs[2]) + (xs[2] - xs[1]) * (z - zs[2])) / den, w = ((zs[2] - zs[0]) * (x - xs[2]) + (xs[0] - xs[2]) * (z - zs[2])) / den; if (u < -.02 || w < -.02 || u + w > 1.02) continue; const y = u * ys[0] + w * ys[1] + (1 - u - w) * ys[2], k2 = j * X + i; if (y > H[k2]) { H[k2] = y; clase[k2] = c; } }
    }
  }
  const lee = (A, x, z) => { const f = Math.min(X - 1.001, Math.max(0, Math.abs(x) / x1 * X - .5)), g = Math.min(Z - 1.001, Math.max(0, (z - z0) / (z1 - z0) * Z - .5)), i = Math.floor(f), j = Math.floor(g), a = f - i, b = g - j, q = [A[j * X + i], A[j * X + i + 1], A[(j + 1) * X + i], A[(j + 1) * X + i + 1]], m = Math.max(...q); for (let n = 0; n < 4; n++) if (q[n] < 0) q[n] = m; return (q[0] * (1 - a) + q[1] * a) * (1 - b) + (q[2] * (1 - a) + q[3] * a) * b; };
  const lado = z => { const f = (z - z0) / (z1 - z0) * Z; let m = 0; for (let j = Math.floor(f) - 3; j <= f + 3; j++) if (j >= 0 && j < Z) m = Math.max(m, L[j]); return m; };
  const flanco = (z, y) => { const j = Math.round((z - z0) / (z1 - z0) * Z - .5), h = Math.round(y / y1 * Y - .5); let m = -1; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (j + a >= 0 && j + a < Z && h + b >= 0 && h + b < Y) m = Math.max(m, F[(j + a) * Y + h + b]); return m; };
  // Cubierta trasera: desde la cola hacia delante, el primer tramo casi plano en todo el ancho (una rueda de repuesto no vale). En los compactos es el borde del techo
  let zCola = z0 + .3; for (let j = 0; j < Z - 12; j++) { const a = H[j * X + 4], b = H[(j + 8) * X + 4], c = H[j * X + 26], d = H[(j + 8) * X + 26], D = 8 * (z1 - z0) / Z; if (a > .55 && c > .55 && (b - a) / D < .34 && Math.abs(d - c) / D < .8) { zCola = pz(j); break; } }
  return { alto: (x, z) => lee(H, x, z), lado, flanco, zLuna, zCola, yCola: lee(H, 0, zCola + .06), zMin: I.zMin, zMax: I.zMax, medio: I.medio };
}
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mez = (a, b, f) => a + (b - a) * f;

// Capó: tomas que siguen la chapa y abren hacia delante, o branquias de aire
function capo(T, C, tipo) {
  const z0 = Math.max(C.zLuna + .16, .55), z1 = C.zMax - .42, largo = z1 - z0; if (largo < .25) return;
  if (tipo === 'branquias') { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = z0 + largo * (.22 + i * .13), x = s * (.30 + i * .012), w = .13, a = [x - w, C.alto(x - w, z) + .004, z], b = [x + w, C.alto(x + w, z) + .004, z], e = .050, h = .020; T.barra('ala', [a, b].map(([X, Y, Zz]) => [[X, Y - .006, Zz + e], [X, Y + h, Zz - e * .2], [X, Y + h - .006, Zz - e * .5], [X, Y - .008, Zz - e * .1]])); } return; }
  const una = (x, w, h, a, b) => { // boca en b, cierre en a
    const N = 10, M = 12, f = j => { const u = j / M * 2 - 1; return [u, 1 - Math.abs(u) ** 4]; }, fila = (t, dentro) => Array.from({ length: M + 1 }, (_, j) => { const [u, c] = f(j), z = mez(b, a, t), W = w * mez(1, .80, t) - dentro, X = x + u * W; return [X, C.alto(X, z) + (h - dentro) * c * (1 - suave(.25, 1, t)) * mez(.86, 1, suave(0, .2, t)) + (dentro ? .004 : -.004), z - (1 - c) * .02]; });
    T.piel('pintura', Array.from({ length: N + 1 }, (_, i) => fila(i / N, 0)));
    const A = fila(0, 0), B = fila(0, .012), D = fila(.22, .012); T.piel('ala', [B, A]); T.piel('negro', [D, B], { o: i => .15 + .5 * i });
    T.cara('negro', [D[1], ...D.slice(2, -1).filter((_, i) => i % 2), D[M - 1]].reverse().map(q => q), .1);
  };
  const L = Math.min(.95, largo * .86), a = z0 + (largo - L) * .35; if (tipo === 'toma') una(0, .24, .085, a, a + L); else for (const s of [-1, 1]) una(s * .30, .125, .060, a + L * .08, a + L * .92);
}
// Perfil de ala entre x -w y w: curvo por debajo, con el borde de salida levantado
function plano(T, { w, y, z, c, cab, k = 'ala', flecha = 0 }) {
  const pf = [[.5, .0], [.40, .016], [.10, .020], [-.30, .012], [-.5, .030], [-.5, .022], [-.30, -.004], [.10, -.016], [.40, -.012]], co = Math.cos(cab), se = Math.sin(cab), S = []; for (let i = 0; i <= 10; i++) { const x = mez(-w, w, i / 10), q = 1 - .12 * Math.abs(x / w) ** 3; S.push(pf.map(([a, b]) => { const u = a * c * q, h = b * c / .28; return [x, y + h * co - u * se, z + u * co + h * se - flecha * Math.abs(x / w) ** 2]; })); } T.barra(k, S);
}
const chapaPlana = (T, x, g, P) => { for (const s of [-1, 1]) T.barra('ala', [x - g / 2, x + g / 2].map(X => P.map(([y, z]) => [s * X, y, z]))); };
function ala(T, C, tipo) {
  const zc = C.zCola, y0 = C.yCola, w = Math.min(.92, C.medio - .10);
  if (tipo === 'labio') { const N = 16, F = [[.16, .000], [.06, .012], [-.01, .044], [-.035, .056], [-.032, .046], [.0, .022], [.03, -.012]], S = []; let W = .74; while (W > .4 && C.alto(W, zc + .06) < y0 - .07) W -= .02; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, x = u * W, e = 1 - .55 * Math.abs(u) ** 5; S.push(F.map(([dz, h]) => { const z = zc + .03 + dz + .05 * u * u; return [x, Math.max(y0 - .07, Math.min(C.alto(x, Math.max(z, zc + .02)), y0 + .05)) + h * e, z]; })); } T.barra('ala', S); return; }
  const h = tipo === 'media' ? .20 : .34, z = zc + .10, y = y0 + h, W = tipo === 'media' ? Math.min(w, .78) : w, c = tipo === 'media' ? .24 : .29;
  plano(T, { w: W, y, z, c, cab: .16, flecha: .04 }); if (tipo === 'doble') plano(T, { w: W, y: y + .115, z: z - .11, c: .15, cab: .42, flecha: .04 });
  const a = tipo === 'doble' ? .17 : .10; chapaPlana(T, W + .006, .010, [[y - .10, z + c * .62], [y + .03, z + c * .62], [y + a, z - c * .35], [y + a, z - c * .85], [y - .10, z - c * .55]]);
  // Pies: suben por delante y cogen el plano desde arriba
  const xp = W * .52, yb = C.alto(xp, z + .10) - .01, yb2 = C.alto(xp, z + .24) - .01; chapaPlana(T, xp, .016, tipo === 'media' ? [[yb2, z + .20], [y - .005, z + .07], [y - .005, z - .05], [yb, z + .06]] : [[yb2, z + .24], [y + .050, z + .10], [y + .058, z - .02], [y + .012, z - .02], [y + .012, z + .02], [yb, z + .12]]);
}
function bajos(T, C, tipo, I) {
  const [e0, e1] = I.ejes, r = I.radio + .05, y = I.radio * .42;
  { // faldón entre ruedas
    const S = [], N = 12, a = e1 + r + .03, b = e0 - r - .03; for (let i = 0; i <= N; i++) { const z = mez(a, b, i / N), X = C.lado(z), s = .5 + .5 * suave(0, .12, i / N) * suave(0, .12, 1 - i / N); S.push([[X - .05, y + .012, z], [X + .050 * s, y + .006, z], [X + .058 * s, y - .006, z], [X + .050 * s, y - .016, z], [X - .05, y - .016, z]]); }
    for (const s of [-1, 1]) T.barra('ala', S.map(q => q.map(([X, Y, Zz]) => [s * X, Y, Zz])));
  }
  if (tipo === 'filo') { // hoja delantera: sigue la planta del morro
    const zf = x => { let z = C.zMax; while (z > C.zMax - .7 && C.lado(z) < Math.abs(x)) z -= .01; return z; }, W = C.medio - .10, N = 18, S = [];
    for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, x = u * W, z = zf(x) + .055 * (1 - Math.abs(u) ** 6); S.push([[x, y - .016, z - .24], [x, y + .002, z - .02], [x, y - .004, z], [x, y - .018, z - .01], [x, y - .026, z - .24]]); } T.barra('ala', S);
    for (const s of [-1, 1]) { const x = s * W * .62, z = zf(x) + .02; T.barra('negro', [[[x - .006, y, z], [x + .006, y, z], [x + .006, y, z - .012], [x - .006, y, z - .012]], [[x - .006, y + .17, z - .12], [x + .006, y + .17, z - .12], [x + .006, y + .17, z - .13], [x - .006, y + .17, z - .13]]]); }
  } else for (const [k, e] of I.ejes.entries()) { // aletines atornillados sobre el paso de rueda
    const ri = I.radio + .030, re = ri + .062, N = 22, S = [], g = i => mez(-.06, Math.PI + .06, i / N);
    // El borde de dentro y el de fuera se apoyan cada uno en su punto de la chapa, así que siguen la planta y el hombro del coche
    const apoyo = R => { let q = Array.from({ length: N + 1 }, (_, i) => C.flanco(e + Math.cos(g(i)) * R, I.radio + Math.sin(g(i)) * R)); const m = Math.max(...q); q = q.map((v, i) => { for (let d = 0; d <= N; d++) for (const s of [i - d, i + d]) if (q[s] > m - .30) return q[s]; return m; }); for (let n = 0; n < 3; n++) q = q.map((v, i) => (q[Math.max(0, i - 1)] + v * 2 + q[Math.min(N, i + 1)]) / 4); return q; }, A = apoyo(ri + .022), B = apoyo(re + .012);
    for (let i = 0; i <= N; i++) { const c = Math.cos(g(i)), s = Math.sin(g(i)), p = (R, x) => [x, I.radio + s * R, e + c * R]; S.push([p(ri, A[i] - .10), p(ri, A[i] + .026), p(ri + .012, A[i] + .036), p(re - .010, Math.min(A[i] + .02, B[i] + .016)), p(re, Math.min(A[i], B[i]) - .04)]); }
    for (const s of [-1, 1]) { T.barra('ala', S.map(q => q.map(([a, b, c]) => [s * a, b, c]))); for (let i = 1; i < 6; i++) { const G = i / 6 * Math.PI, R = ri + .032, n = Math.round((G + .06) / (Math.PI + .12) * N), c = [s * mez(A[n] + .036, Math.min(A[n] + .02, B[n] + .016), .4), I.radio + Math.sin(G) * R, e + Math.cos(G) * R], q = d => Array.from({ length: 6 }, (_, j) => [c[0] + s * d, c[1] + Math.sin(j / 6 * 6.283) * .008, c[2] + Math.cos(j / 6 * 6.283) * .008]); T.barra('cromo', [q(-.01), q(.006)]); } }
  }
}
const medidas = new WeakMap();
// Devuelve { chapa, resto }: geometrías de los accesorios elegidos, o null
export function accesorios(bin, e) {
  const T = new Taller(), I = bin.info, mide = () => { if (!medidas.has(bin)) medidas.set(bin, medirChapa(bin)); return medidas.get(bin); };
  if (e.capo !== 'serie') capo(T, mide(), e.capo); if (!['serie', 'sin'].includes(e.ala)) ala(T, mide(), e.ala); if (e.bajos !== 'serie') bajos(T, mide(), e.bajos, I);
  const q = T.sale(), resto = ['ala', 'negro', 'cromo'].filter(k => q[k]).map(k => ({ q: q[k], pz: PZ.indexOf(k) }));
  return { chapa: q.pintura ? unir([{ q: q.pintura }]) : null, resto: resto.length ? unir(resto) : null };
}
// Llanta más grande: el neumático pierde flanco por dentro y conserva el diámetro
export function rueda(goma, llanta, disco, k) {
  const g = { ...goma, p: Float32Array.from(goma.p) }, f = (.38 - .272 * k) / (.38 - .272); for (let i = 0; i < g.p.length; i += 3) { const r = Math.hypot(g.p[i + 1], g.p[i + 2]), n = r > .2 ? (.38 - (.38 - r) * f) / r : 1; g.p[i + 1] *= n; g.p[i + 2] *= n; }
  return unir([{ q: g, pz: PZ.indexOf('goma') }, { q: llanta, pz: PZ.indexOf('llanta'), m: new Matrix4().makeScale(1, k, k) }, { q: disco, pz: PZ.indexOf('disco'), m: new Matrix4().makeScale(1, k * .98, k * .98) }]);
}
