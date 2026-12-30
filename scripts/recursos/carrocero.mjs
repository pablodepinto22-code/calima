// Carrocerías de diseño propio a partir de su perfil: cuerpo, cabina, lunas, faros, puertas y pasos de rueda.
// Cada superficie es una rejilla lisa de medio coche; las formas se recortan con campos de distancia y al final se refleja.
// Vértice: [x, y, z, nx, ny, nz, a, v]. Las ópticas, tomas, alerones y butacas están en piezas.mjs.  a: metros de contorno desde el centro del morro. v: 0-1 costado, 1-2 canto, 2-3 tapa.
import { adornos, butaca } from './piezas.mjs';
const sua = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const abs = Math.abs, mez = (a, b, f) => a + (b - a) * f, aco = (v, a, b) => Math.min(b, Math.max(a, v));
// Curva suave por puntos [x, y] ordenados (Hermite monótona: no se pasa de los puntos)
export function curva(P) {
  P = [...P].sort((a, b) => a[0] - b[0]); const n = P.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => {
    if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
// Distancias: caja redondeada, círculo, polígono y banda alrededor de un borde
export const caja = (x, y, a, b, r = 0) => { const q = Math.abs(x) - a + r, w = Math.abs(y) - b + r; return Math.hypot(Math.max(q, 0), Math.max(w, 0)) + Math.min(Math.max(q, w), 0) - r; };
export const poli = P => (x, y) => { let d = Infinity, s = 1; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = x - P[i][0], wy = y - P[i][1], k = aco((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, (wx - ex * k) ** 2 + (wy - ey * k) ** 2); const c = [y >= P[i][1], y < P[j][1], ex * wy > ey * wx]; if (c.every(Boolean) || !c.some(Boolean)) s = -s; } return s * Math.sqrt(d); };

const NQ = [36, 72, 36], NCOL = NQ[0] + NQ[1] + NQ[2];
// Contorno en planta (medio): de la punta del morro a la de la zaga, con las esquinas siempre en las mismas columnas
function contorno(W, zf, zr, nf, nr) {
  const zc = (zf + zr) / 2, lf = zf - zc, lr = zc - zr, T = [[90, 45], [45, -45], [-45, -90]], o = [];
  T.forEach(([a, b], s) => {
    const L = [], N = 160; for (let i = 0; i <= N; i++) { const t = (a + (b - a) * i / N) * Math.PI / 180, n = t >= 0 ? nf : nr, c = Math.max(0, Math.cos(t)) ** (2 / n), se = Math.abs(Math.sin(t)) ** (2 / n); L.push([W * c, zc + (t >= 0 ? lf : -lr) * se]); }
    const A = [0]; for (let i = 1; i <= N; i++) A.push(A[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    let k = 0; for (let i = s ? 1 : 0; i <= NQ[s]; i++) { const q = A[N] * i / NQ[s]; while (k < N - 1 && A[k + 1] < q) k++; const f = (q - A[k]) / (A[k + 1] - A[k] || 1); o.push([mez(L[k][0], L[k + 1][0], f), mez(L[k][1], L[k + 1][1], f)]); }
  });
  return o;
}
// Redondea el canto superior siguiendo la inclinación que ya trae cada columna: el cristal se funde con el techo
function remate(F, alto, v0 = 1, n = 6) {
  const A = F.at(-1).p, B = F.at(-2).p, c = (Math.max(...A.map(p => p[2])) + Math.min(...A.map(p => p[2]))) / 2;
  const q = A.map((p, i) => { let dx = p[0] - B[i][0], dz = p[2] - B[i][2]; const dy = Math.max(1e-4, p[1] - B[i][1]), a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], h = Math.hypot(dx, dz); let nx = b[2] - a[2], nz = -(b[0] - a[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (i === 0 || i === A.length - 1) { nx = 0; nz = -Math.sign(p[2] - c); } const e = Math.max(0, dx * nx + dz * nz), f = Math.min(1.15, Math.atan2(e, dy)); void h; let R = 0; for (let j = 0, zz = p[2]; j < 6; j++) { R = Math.max(.015, alto(zz) - p[1]) / (.9886 - Math.sin(f)); zz = p[2] + nz * R * (Math.cos(f) - Math.cos(1.42)); } return [nx, nz, f, R]; });
  for (let k = 1; k <= n; k++) F.push({ v: v0 + k / n, p: A.map((p, i) => { const [nx, nz, f, R] = q[i], t = f + (1.42 - f) * k / n, h = R * (Math.cos(f) - Math.cos(t)); return [Math.max(0, p[0] + nx * h), p[1] + R * (Math.sin(t) - Math.sin(f)), p[2] + nz * h]; }) });
}
// Rejilla de filas -> malla con normales suaves
function rejilla(F, ref) {
  const V = [], I = [], C = NCOL + 1; for (const f of F) for (const p of f.p) V.push([p[0], p[1], p[2], 0, 0, 0, 0, f.v]);
  for (let r = 1; r < F.length; r++) for (let c = 1; c < C; c++) { const a = (r - 1) * C + c - 1, b = a + 1, d = a + C, e = d + 1; I.push([a, b, e], [a, e, d]); }
  for (const t of I) { const [a, b, c] = t.map(i => V[i]), u = [0, 1, 2].map(k => b[k] - a[k]), w = [0, 1, 2].map(k => c[k] - a[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) v[3 + k] += n[k]; }
  // Las normales miran hacia fuera
  let s = 0; for (const v of V) s += v[3] * v[0] + v[4] * (v[1] - ref) + v[5] * v[2]; if (s < 0) { for (const v of V) for (let k = 3; k < 6; k++) v[k] *= -1; for (const t of I) t.reverse(); }
  for (const v of V) { if (v[0] < 1e-5) { v[0] = 0; v[3] = 0; } const l = Math.hypot(v[3], v[4], v[5]) || 1; for (let k = 3; k < 6; k++) v[k] /= l; }
  // Metros de contorno medidos a media altura
  const m = F.findIndex(f => f.v >= .549), A = [0]; for (let c = 1; c < C; c++) { const p = F[m].p[c - 1], q = F[m].p[c]; A.push(A[c - 1] + Math.hypot(p[0] - q[0], p[2] - q[2])); }
  V.forEach((v, i) => { v[6] = A[i % C]; }); return { V, I, largo: A[C - 1], arco: A };
}
// Corta la malla por f = 0. Devuelve lo de dentro (f < 0), lo de fuera y las aristas del corte
function partir(M, f) {
  const d = M.V.map(v => { const q = f(v); return Math.abs(q) < 1e-7 ? 1e-7 : q; }), D = { V: [], I: [] }, F = { V: [], I: [] }, mD = new Map(), mF = new Map(), aristas = [];
  const de = (L, m, k, v) => { let i = m.get(k); if (i === undefined) { i = L.V.length; m.set(k, i); L.V.push(v.slice()); } return i; };
  const cruce = (a, b) => { const [i, j] = a < b ? [a, b] : [b, a], t = d[i] / (d[i] - d[j]); return [`${i}_${j}`, M.V[i].map((v, k) => v + (M.V[j][k] - v) * t)]; };
  for (const t of M.I) {
    const s = t.map(i => d[i] < 0), n = s.filter(Boolean).length;
    if (n === 3) { D.I.push(t.map(i => de(D, mD, i, M.V[i]))); continue; } if (n === 0) { F.I.push(t.map(i => de(F, mF, i, M.V[i]))); continue; }
    const k = s.indexOf(n === 1), [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]], [ka, va] = cruce(a, b), [kb, vb] = cruce(a, c), [S, mS, G, mG] = n === 1 ? [D, mD, F, mF] : [F, mF, D, mD];
    S.I.push([de(S, mS, a, M.V[a]), de(S, mS, ka, va), de(S, mS, kb, vb)]); const g = [de(G, mG, ka, va), de(G, mG, b, M.V[b]), de(G, mG, c, M.V[c]), de(G, mG, kb, vb)]; G.I.push([g[0], g[1], g[2]], [g[0], g[2], g[3]]);
    aristas.push(n === 1 ? [va, vb] : [vb, va]);
  }
  return [D, F, aristas];
}

// Parte las aristas largas cercanas a f = 0 para que el corte salga limpio. Se decide por arista: los triángulos vecinos siempre casan
function afinar(M, f, min) {
  for (let vuelta = 0; vuelta < 5; vuelta++) {
    const d = M.V.map(f), m = new Map(), I = []; let hay = false;
    const medio = (a, b) => { const k = a < b ? a * 1048576 + b : b * 1048576 + a; if (m.has(k)) return m.get(k); const p = M.V[a], q = M.V[b], L = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); let i = -1; if (L > min && Math.min(Math.abs(d[a]), Math.abs(d[b])) < L * 1.1) { const v = p.map((x, j) => (x + q[j]) / 2), l = Math.hypot(v[3], v[4], v[5]) || 1; for (let j = 3; j < 6; j++) v[j] /= l; i = M.V.length; M.V.push(v); hay = true; } m.set(k, i); return i; };
    for (const [a, b, c] of M.I) {
      const x = medio(a, b), y = medio(b, c), z = medio(c, a), n = (x >= 0) + (y >= 0) + (z >= 0);
      if (!n) I.push([a, b, c]); else if (n === 3) I.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]);
      else { let [A, B, C, X, Y, Z] = [a, b, c, x, y, z]; while (n === 1 ? X < 0 : Z >= 0) [A, B, C, X, Y, Z] = [B, C, A, Y, Z, X]; if (n === 1) I.push([A, X, C], [X, B, C]); else I.push([X, B, Y], [A, X, Y], [A, Y, C]); }
    }
    M.I = I; if (!hay) break;
  }
  return M;
}

class Taller {
  constructor() { this.c = {}; }
  de(k) { return this.c[k] ||= { p: [], n: [], o: [], i: [] }; }
  // Añade una malla de medio coche y su reflejo. mete: metros hacia dentro
  malla(k, M, { mete = 0, luz = null, espejo = true } = {}) {
    const d = this.de(k); for (const s of espejo ? [1, -1] : [1]) { const b = d.p.length / 3; for (const v of M.V) { const h = typeof mete === 'function' ? mete(v) : mete; d.p.push((v[0] - v[3] * h) * s, v[1] - v[4] * h, v[2] - v[5] * h); { const l = Math.hypot(v[3], v[4], v[5]) || 1; d.n.push(v[3] * s / l, v[4] / l, v[5] / l); } d.o.push(luz ? luz(v) : 1); } for (const t of M.I) s > 0 ? d.i.push(b + t[0], b + t[1], b + t[2]) : d.i.push(b + t[0], b + t[2], b + t[1]); }
  }
  // Pared entre el borde del corte y la pieza hundida
  pared(k, aristas, mete) {
    const M = { V: [], I: [] }, m = new Map(), q = v => [v[0] - v[3] * mete, v[1] - v[4] * mete, v[2] - v[5] * mete];
    // Vértices compartidos entre aristas vecinas; dos juegos, uno por cara
    const de = (v, cara, N) => { const c = `${cara}|${Math.round(v[0] * 2e4)}|${Math.round(v[1] * 2e4)}|${Math.round(v[2] * 2e4)}`; let i = m.get(c); if (i === undefined) { i = M.V.length; m.set(c, i); M.V.push([v[0], v[1], v[2], 0, 0, 0, 0, 0]); } for (let j = 0; j < 3; j++) M.V[i][3 + j] += N[j] * (cara ? -1 : 1); return i; };
    for (const [a, b] of aristas) { const c = q(a), e = q(b), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); if (l < 1e-10) continue; const N = n.map(v => v / l); for (const cara of [0]) { /* la otra cara queda dentro de la chapa */ const [i, j, g, h] = [a, b, e, c].map(v => de(v, cara, N)); M.I.push(...(cara ? [[i, g, j], [i, h, g]] : [[i, j, g], [i, g, h]])); } }
    for (const v of M.V) { const l = Math.hypot(v[3], v[4], v[5]) || 1; for (let j = 3; j < 6; j++) v[j] /= l; } this.malla('hondo', M, { luz: () => .4 }); void k;
  }
  // Caja redondeada girada sobre el eje x (cabeceo) y opcionalmente repetida al otro lado
  bloque(k, x, y, z, a, b, c, { r = .02, cabeceo = 0, espejo = x !== 0, luz = 1, n = 4 } = {}) {
    const M = { V: [], I: [] }, h = [a / 2 - r, b / 2 - r, c / 2 - r].map(v => Math.max(v, 0)), co = Math.cos(cabeceo), se = Math.sin(cabeceo);
    const N = n * 2 + 2, ej = i => i <= n ? [-1, (i / n - 1)] : [1, (i - n - 1) / n];
    for (let i = 0; i < N; i++) for (let j = 0; j < N * 2 - 2; j++) { // esfera partida en ocho y separada por la caja
      const la = (() => { const [s, t] = ej(i); return [s, t * Math.PI / 2]; })(), g = j < N ? ej(j) : ej(N * 2 - 3 - j + 0), fi = la[1], lo = j < N ? g[1] * Math.PI / 2 : Math.PI - g[1] * Math.PI / 2;
      const nx = Math.cos(fi) * Math.sin(lo), nz = Math.cos(fi) * Math.cos(lo), ny = Math.sin(fi), px = Math.sign(nx || g[0]) * h[0] + nx * r, pz = (j < N ? 1 : -1) * h[2] + nz * r, py = la[0] * h[1] + ny * r;
      M.V.push([x + px, y + py * co - pz * se, z + py * se + pz * co, nx, ny * co - nz * se, ny * se + nz * co, 0, 0]);
    }
    const C = N * 2 - 2; for (let i = 1; i < N; i++) for (let j = 0; j < C; j++) { const q = (j + 1) % C, A = (i - 1) * C + j, B = (i - 1) * C + q, D = i * C + j, E = i * C + q; M.I.push([A, B, E], [A, E, D]); }
    for (const [i, s] of [[0, -1], [N - 1, 1]]) { const c0 = M.V.length; M.V.push([x, y + s * (b / 2) * co, z + s * (b / 2) * se, 0, s * co, s * se, 0, 0]); for (let j = 0; j < C; j++) { const q = (j + 1) % C; M.I.push(s < 0 ? [c0, i * C + q, i * C + j] : [c0, i * C + j, i * C + q]); } }
    this.malla(k, M, { espejo, luz: () => luz });
  }
  // Tubo por una lista de puntos
  tubo(k, P, r, { espejo = false, N = 10, luz = 1, eje = null } = {}) {
    const M = { V: [], I: [] }; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t); t = t.map(v => v / l); const h = eje || (Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0]); let u = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]]; const m = Math.hypot(...u); u = u.map(v => v / m); const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; for (let j = 0; j <= N; j++) { const g = j / N * Math.PI * 2, n = [0, 1, 2].map(q => u[q] * Math.cos(g) + w[q] * Math.sin(g)); M.V.push([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r, ...n, 0, 0]); } });
    for (let i = 1; i < P.length; i++) for (let j = 1; j <= N; j++) { const a = (i - 1) * (N + 1) + j - 1, b = a + N + 1; M.I.push([a, a + 1, b + 1], [a, b + 1, b]); } this.malla(k, M, { espejo, luz: () => luz });
  }
  // Círculo orientado según una normal
  tapa(k, c, n, r, { luz = 1, N = 22, espejo = true } = {}) { const h = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let u = [h[1] * n[2] - h[2] * n[1], h[2] * n[0] - h[0] * n[2], h[0] * n[1] - h[1] * n[0]]; const l = Math.hypot(...u); u = u.map(v => v / l); const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], M = { V: [[...c, ...n, 0, 0]], I: [] }; for (let j = 0; j <= N; j++) { const g = j / N * Math.PI * 2; M.V.push([...[0, 1, 2].map(q => c[q] + (u[q] * Math.cos(g) + w[q] * Math.sin(g)) * r), ...n, 0, 0]); if (j) M.I.push([0, j, j + 1]); } this.malla(k, M, { espejo, luz: () => luz }); }
  disco(k, x, y, z, r, s = 1, { luz = 1, N = 26, espejo = x !== 0 } = {}) { const M = { V: [[x, y, z, 0, 0, s, 0, 0]], I: [] }; for (let j = 0; j <= N; j++) { const g = j / N * Math.PI * 2; M.V.push([x + Math.cos(g) * r, y + Math.sin(g) * r, z, 0, 0, s, 0, 0]); if (j) M.I.push(s > 0 ? [0, j, j + 1] : [0, j + 1, j]); } this.malla(k, M, { espejo, luz: () => luz }); }
}

export function construir(F) {
  const T = new Taller(), S = curva(F.cintura), R = curva(F.techo), Bz = z => F.bajo + (F.subeF ?? .03) * sua(F.ejes[0] + .35, F.frente, z) + (F.sube || .10) * sua(F.ejes[1] - .35, F.cola, z), W = F.ancho, zE = F.ejes;
  const rueda = F.radio, paso = rueda + (F.hueco || .034);
  const morro = curva(F.morro), zaga = curva(F.zaga), costado = curva(F.costado || [[0, .055], [.14, .018], [.46, 0], [.62, .003], [.70, .018], [1, .040]]), planta = curva(F.planta || [[F.cola, .965], [zE[1], 1], [0, .985], [zE[0], 1], [F.frente, .955]]);
  // --- Cuerpo ---
  // Nervios: aristas de chapa que corren por el costado. Cada una cae siempre en la misma fila de la malla, así sale viva.
  // v: altura (0 abajo, 1 en la cintura) en la cola y en el morro; a: cuánto sobresale; sube y baja: metros en los que muere a cada lado
  const filas = [], NV = 48, rc = Array.isArray(F.canto) ? curva(F.canto) : () => F.canto || .055, nervios = (F.nervios || [{ v: [.74, .66], a: .024, sube: .034, baja: .125 }, { v: [.27, .21], a: .017, sube: .100, baja: .035 }]).map(n => ({ ...n, fila: Math.round((n.v[0] + n.v[1]) / 2 * NV) / NV })).sort((a, b) => a.fila - b.fila);
  const enV = (v, z) => { const u = aco((z - F.cola) / (F.frente - F.cola), 0, 1); let a0 = 0, b0 = 0; for (const n of [...nervios, { fila: 1, v: [1, 1] }]) { const b = mez(n.v[0], n.v[1], u); if (v <= n.fila) return mez(b0, b, (v - a0) / (n.fila - a0)); a0 = n.fila; b0 = b; } return v; };
  const nervio = (v, z, alto) => { let q = 0; for (const n of nervios) { const u = aco((z - F.cola) / (F.frente - F.cola), 0, 1), h = (enV(v, z) - mez(n.v[0], n.v[1], u)) * alto; q += n.a * (Math.exp(h > 0 ? -h / n.sube : h / n.baja) - .35) * sua(0, .10, u) * sua(1, .86, u); } return q; };
  // Las esquinas de los parachoques llegan hasta el ancho de las ruedas y las tapan por delante; el arco devuelve la curva al morro visto desde arriba
  const arco = (x, z) => z - (F.arco ?? .13) * (x / W) ** 2 * sua(zE[0] + paso * .9, F.frente - .05, z) + (F.arcoZ ?? .06) * (x / W) ** 2 * sua(zE[1] - paso * .9, F.cola + .05, z);
  const fila = (v, vv, dentro, alza) => { const o = contorno(W, F.frente - morro(v), F.cola + zaga(v), Math.max((F.nf || 4.4) + 3.4, 7), Math.max((F.nr || 5) + 2, 7)); return { v: vv, p: o.map(([x, zz]) => { const z = arco(x, zz); const y0 = Bz(z), y1 = S(z) - rc(z), vz = enV(v, z), y = y0 + (y1 - y0) * vz + alza, k = (x / W) ** 3; let q = x * planta(z) - costado(vz) * k + nervio(v, z, y1 - y0) * k; for (const e of zE) { const d = Math.hypot(z - e, Math.max(0, y - rueda)); q += k * (F.aleta || .03) * Math.exp(-(((d - paso) / .17) ** 2)) * sua(paso - .1, paso, d); } if (F.cadera) zE.forEach((e, i) => { q += k * F.cadera[i] * Math.exp(-(((z - e) / (i ? .50 : .42)) ** 2)) * sua(y0 + .10, y1 - .02, y); }); q -= k * (F.hueca ?? .03) * Math.exp(-(((y - (F.bajo + .26)) / .13) ** 2)) * sua(zE[1] + .25, zE[1] + 1.1, z) * sua(zE[0] - .25, zE[0] - 1.1, z); const zc = (F.frente + F.cola) / 2; return [Math.max(0, q - dentro * (x / W)), y, z - dentro * Math.sign(z - zc) * aco(Math.abs(z - zc) / ((F.frente - F.cola) / 2), 0, 1) ** 6]; }) }; };
  for (let i = 0; i <= NV; i++) filas.push(fila(i / NV, i / NV, 0, 0)); remate(filas, S, 1, 10);
  // Capó: dos aristas que bajan de los montantes a los faros, también sobre una fila de la malla
  const w0 = 10 / 28, quilla = (w, z) => (F.quilla ?? .013) * Math.exp(w < w0 ? -(w0 - w) * W / .045 : -(w - w0) * W / .17) * sua(F.cabina.frente[0] - .25, F.cabina.frente[0] + .10, z) * sua(F.frente - .06, F.frente - .55, z);
  const borde = filas.at(-1).p, corona = curva(F.corona || [[F.cola, .015], [0, .02], [zE[0], .05], [F.frente, .02]]), bulto = F.bulto || (() => 0);
  // Valle: el capó se hunde entre dos aletas que se quedan altas. w: 0 en el hombro, 1 en el eje del coche
  const V2 = F.valle, NT = 28, fondo = (w, z) => { const q = 1 - (1 - w) ** 2; if (!V2) return q; const k = sua(-.25, .25, z); return mez(V2[1] ? sua(...V2[1], w) : q, V2[0] ? sua(...V2[0], w) : q, k); };
  for (let i = 1; i <= NT; i++) { const w = i / NT; filas.push({ v: 2 + w, p: borde.map(([x, y, z]) => { const zz = mez(z, aco(z, F.cola + .5, F.frente - (V2 ? .30 : .5)), w), xx = x * (1 - w); return [xx, S(zz) + (y - S(z)) * (1 - w) ** 2 + corona(zz) * fondo(w, zz) + bulto(xx, zz) * sua(0, .3, w) + quilla(w, zz) * sua(0, .2, w), zz]; }) }); }
  let C = rejilla(filas, .55); const P = C.largo;
  const arco0 = C.arco.slice(), copia = C.V;
  const luzC = v => mez(.45, 1, sua(F.bajo - .02, F.bajo + .32, v[1]));
  const lado = v => v[6] > C.arco[NQ[0]] * .62 && v[6] < P - (P - C.arco[NQ[0] + NQ[1]]) * .62;
  // Altura de la chapa vista desde arriba, antes de cortar nada
  const entera = C, altoEn = (x, z) => { let m = -1; for (const t of entera.tri ||= entera.I.filter(q => entera.V[q[0]][7] > 1)) { const [a, b, c] = t.map(i => copia[i]), x0 = a[0] - x, z0 = a[2] - z, x1 = b[0] - x, z1 = b[2] - z, x2 = c[0] - x, z2 = c[2] - z, w2 = x0 * z1 - x1 * z0, w0 = x1 * z2 - x2 * z1, w1 = x2 * z0 - x0 * z2; if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) { const s = w0 + w1 + w2; if (abs(s) > 1e-12) m = Math.max(m, (w0 * a[1] + w1 * b[1] + w2 * c[1]) / s); } } return m; };
  const alto = (x, z) => { x = Math.max(x, .006); const zc = (F.frente + F.cola) / 2; for (let i = 0; i < 40; i++) { const m = altoEn(x * (1 - i * .012), z + (zc - z) * i * .008); if (m > 0) return m; } return S(z); }; // fuera de la planta, el borde más cercano
  entera.tri = C.I.filter(q => C.V[q[0]][7] > 1).map(q => q.slice());
  const cortar = (k, f, { mete = 0, junta = null, pared = 'negro', vidrio = false, luz = luzC, fino = k === 'faro' || k === 'piloto' ? .006 : .014 } = {}) => { if (k) C = afinar(C, f, fino); const [d, f2, a] = partir(C, f); C.V = f2.V; C.I = f2.I; if (k && d.I.length) { T.malla(k, d, { mete, luz }); if (mete) T.pared(pared, a, mete); if (vidrio) T.malla('vidrio', d, { mete: .001 }); } if (junta) { const [j, g] = partir(C, v => f(v) - junta); C.V = g.V; C.I = g.I; T.malla('negro', j, { luz: () => .35 }); } };
  // Pasos de rueda: hueco, labio y fondo oscuro
  const piel = (z, y) => { let m = 0; for (const t of C.I) { const [a, b, c] = t.map(i => C.V[i]), x0 = a[2] - z, y0 = a[1] - y, x1 = b[2] - z, y1 = b[1] - y, x2 = c[2] - z, y2 = c[1] - y, w2 = x0 * y1 - x1 * y0, w0 = x1 * y2 - x2 * y1, w1 = x2 * y0 - x0 * y2; if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) { const s = w0 + w1 + w2; if (Math.abs(s) > 1e-12) m = Math.max(m, (w0 * a[0] + w1 * b[0] + w2 * c[0]) / s); } } return m; };
  const dR = (v, e) => Math.hypot(v[2] - e, Math.max(0, v[1] - rueda)) - paso;
  const arcos = zE.map(e => { const o = [], pie = s => Array.from({ length: 5 }, (_, i) => { const z = e + s * paso, y = mez(Bz(z) + .004, rueda, i / 5); return [piel(z, y), y, z, s, 0]; }); o.push(...pie(1)); for (let i = 0; i <= 28; i++) { const g = i / 28 * Math.PI, y = rueda + Math.sin(g) * paso, z = e + Math.cos(g) * paso; o.push([piel(z, y), y, z, Math.cos(g), Math.sin(g)]); } o.push(...pie(-1).reverse()); return o; });
  const via = zE.map(e => { let m = 9; for (const g of [.25, .5, .75]) m = Math.min(m, piel(e + Math.cos(g * Math.PI) * (paso + .02), rueda + Math.sin(g * Math.PI) * (paso + .02))); return m - .14 * rueda / .38 - .002 + (F.aletin?.s || 0) * .7; });
  // Labio del paso de rueda: la chapa se vuelve hacia fuera en un cordón redondeado y se mete. Es lo que da el filo de luz alrededor de la rueda
  if (!F.aletin && !F.faldon && F.labio !== 0) for (const o of arcos) {
    const g = F.labio || .011, PL = [[.040, -.003], [.034, .35 * g], [.024, .85 * g], [.012, g], [.004, .8 * g], [-.001, .25 * g], [-.004, -.008], [-.004, -.05]], n = PL.length, M = { V: [], I: [] };
    const e0 = zE[arcos.indexOf(o)], fuera = arcos.indexOf(o) ? -1 : 1, L = o.filter(([, y, z]) => y > ((z - e0) * fuera > 0 ? Math.max(rueda * .80, Bz(z) + .07) : Bz(z) + .062)); // no cuelga por debajo de la chapa
    L.forEach(([x, y, z, c, s], i) => { const xf = piel(z + c * .040, Math.max(y + s * .040, Bz(z) + .004)) || x; PL.forEach(([dr, dx]) => M.V.push([mez(x, xf, aco(dr / .040, 0, 1)) + (dx > 0 ? dx * sua(-.5, 3, Math.min(i, L.length - 1 - i)) : dx), y + s * dr, z + c * dr, 0, 0, 0, 0, 0])); if (i) for (let k = 1; k < n; k++) { const b = i * n + k, a = b - n; M.I.push([a - 1, b - 1, b], [a - 1, b, a]); } });
    for (const t of M.I) { const [a, b, c] = t.map(q => M.V[q]), u = [0, 1, 2].map(k => b[k] - a[k]), w = [0, 1, 2].map(k => c[k] - a[k]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) v[3 + k] += N[k]; }
    { let q = 0; M.V.forEach((v, k) => { if (k % n === 3) q += v[3]; }); if (q < 0) { for (const v of M.V) for (let k = 3; k < 6; k++) v[k] *= -1; for (const t of M.I) t.reverse(); } } for (const v of M.V) { const l = Math.hypot(v[3], v[4], v[5]) || 1; for (let k = 3; k < 6; k++) v[k] /= l; }
    T.malla('pintura', M, { luz: v => mez(.55, 1, sua(F.bajo, rueda, v[1])) });
  }
  for (const e of zE) cortar(null, v => lado(v) && v[7] <= 2 ? dR(v, e) : 1); // también el canto: en las aletas muy redondas el arco llega hasta él
  const al = F.aletin; for (const o of arcos) { const M = { V: [], I: [] }, N = { V: [], I: [] }; o.map(q => al && q[1] < Bz(q[2]) + .062 ? [q[0], Bz(q[2]) + .062, ...q.slice(2)] : q).forEach(([x, y, z, c, s], i) => { M.V.push([x + (al ? al.s : 0), y, z, 0, -s, -c, 0, 0], [x - .05, y + s * .004, z + c * .004, 0, -s, -c, 0, 0]); N.V.push([x - .05, y + s * .02, z + c * .02, 0, -s, -c, 0, 0], [.42, y + s * .02, z + c * .02, 0, -s, -c, 0, 0]); if (i) { const k = i * 2; for (const Q of [M, N]) Q.I.push([k - 2, k - 1, k + 1], [k - 2, k + 1, k]); } }); T.malla(F.faldon ? 'negro' : al ? al.k : 'pintura', M, { luz: () => .55 }); T.malla('negro', N, { luz: () => .18 }); }
  if (al) for (const e of zE) cortar(al.k, v => lado(v) && v[7] <= 2 ? Math.max(dR(v, e) - al.g, Bz(v[2]) + .060 - v[1]) : 1, { mete: -al.s });
  if (F.faldon) { for (const e of zE) cortar('negro', v => lado(v) && v[7] <= 1.01 ? dR(v, e) - .075 : 1, { mete: -.012 }); cortar('negro', v => v[7] <= 1 ? v[1] - F.faldon : 1, { mete: -.010 }); }
  else cortar('negro', v => v[7] <= 1 ? v[1] - Bz(v[2]) - .055 : 1, { mete: .004 });
  // --- Cabina ---
  const K = F.cabina, base = (z) => S(z) - .03 - (K.hunde || 0), fg = [], NG = 22, rg = K.canto || .06, comba = K.comba || .025;
  const filaG = (v, vv, dentro, alza) => { const zf = mez(K.frente[0], K.frente[1], v) + comba * Math.sin(Math.PI * v), zr = mez(K.cola[0], K.cola[1], v) - (K.combaCola ?? comba) * Math.sin(Math.PI * v), w = mez(K.ancho[0], K.ancho[1], v) + .018 * Math.sin(Math.PI * v), zc = (zf + zr) / 2, L = (zf - zr) / 2; return { v: vv, p: contorno(w, zf, zr, K.nf || 4, K.nr || 5).map(([x, z]) => { const yb = base(z), yt = R(z) - rg; return [Math.max(0, x - dentro * (x / w)), mez(yb, yt, v) + alza, z - dentro * Math.sign(z - zc) * (Math.abs(z - zc) / L) ** 6]; }) }; };
  for (let i = 0; i <= NG; i++) fg.push(filaG(i / NG, i / NG, 0, 0)); remate(fg, R);
  const bg = fg.at(-1).p; for (let i = 1; i <= 10; i++) { const w = i / 10; fg.push({ v: 2 + w, p: bg.map(([x, y, z]) => { const zz = mez(z, aco(z, K.cola[1] + .3, K.frente[1] - .3), w); return [x * (1 - w), R(zz) + (y - R(z)) * (1 - w) ** 2 + (K.corona || .025) * (1 - (1 - w) ** 2), zz]; }) }); }
  // Hueco del cuerpo bajo la cabina
  const zgB = z => { const zc = (K.frente[0] + K.cola[0]) / 2, L = (K.frente[0] - K.cola[0]) / 2 - .03, n = z > zc ? (K.nf || 4) : (K.nr || 5), q = Math.min(1, Math.abs(z - zc) / L); return (K.ancho[0] - .03) * (1 - q ** n) ** (1 / n); };
  const boca = v => v[7] > 1.5 ? Math.max(v[0] - zgB(v[2]), v[2] - K.frente[0] + .03, K.cola[0] + .03 - v[2]) : 1;
  if (K.abierta) { // el borde de la bañera baja hacia dentro y se ve por las dos caras
    const M = { V: [], I: [] }; for (const [a, b] of partir(C, boca)[2]) { const n = [-Math.sign(a[0]) * .9, 0, .43 * Math.sign((K.frente[0] + K.cola[0]) / 2 - a[2])], i = M.V.length; for (const v of [a, b]) M.V.push([v[0], v[1], v[2], ...n, 0, 0], [v[0] * .985, v[1] - .20, v[2], ...n, 0, 0]); M.I.push([i, i + 1, i + 3], [i, i + 3, i + 2], [i, i + 3, i + 1], [i, i + 2, i + 3]); } T.malla('interior', M, { luz: () => .7 });
  }
  cortar(null, boca);
  const cuerpo = C, G = rejilla(fg, 1.0), aF = G.arco[NQ[0]], aT = G.arco[NQ[0] + NQ[1]], PG = G.largo, H = z => R(z) - S(z);
  C = G; const luna = (a0, a1, v0, v1, rr, { goma = .016, clase = 'cristal' } = {}) => { const am = (a0 + a1) / 2, ha = (a1 - a0) / 2, h = K.altura || .40, f = v => v[7] <= 1.001 ? caja(v[6] - am, (v[7] - (v0 + v1) / 2) * h, ha, (v1 - v0) / 2 * h, rr) : 1; cortar(clase, f, { mete: .007, junta: goma, luz: () => 1 }); };
  if (K.abierta) { const lim = v => Math.max(v[6] - aF - .02, v[7] - 1.5); C = partir(C, lim)[0]; }
  for (const l of K.lunas({ aF, aT, fin: PG })) luna(...l);
  if (K.abierta) { const rev = M => ({ V: M.V.map(v => [v[0] - v[3] * .022, v[1] - v[4] * .022, v[2] - v[5] * .022, -v[3], -v[4], -v[5], v[6], v[7]]), I: M.I.map(t => [t[0], t[2], t[1]]) }); T.malla('negro', rev(C), { luz: () => .7 }); }
  if (K.techoNegro) cortar('carbono', v => v[7] >= 1.4 ? Math.max(-1, 1.4 - v[7]) : 1.4 - v[7], { luz: () => 1 });
  if (K.montantes) cortar('negro', v => v[7] <= 1 && K.montantes(v, { aF, aT, fin: PG }) ? -1 : 1, { luz: () => 1 });
  T.malla('pintura', C, { luz: v => mez(.8, 1, sua(0, .2, v[7])) }); C = cuerpo;
  // Punto de la chapa por contorno y altura, para apoyar piezas
  const en = (a, y) => { let m = null, d = 9; for (const v of copia) if (v[7] <= 1.3) { const q = Math.hypot(v[6] - a, v[1] - y); if (q < d) { d = q; m = v; } } return m; };
  // Punto y normal de la chapa entera (también canto y tapa) por contorno y altura, entre columnas y filas
  const enCol = (c, y) => { let i = 0; const m = NV + 10 + NT * .4; while (i < m - 1 && filas[i + 1].p[c][1] < y) i++; const A = filas[i].p[c], B = filas[i + 1].p[c], f = aco((y - A[1]) / (B[1] - A[1] || 1), 0, 1); return [0, 1, 2].map(q => mez(A[q], B[q], f)); };
  const enPiel = (a, y) => { let c = 0; while (c < NCOL - 1 && arco0[c + 1] < a) c++; const f = aco((a - arco0[c]) / (arco0[c + 1] - arco0[c]), 0, 1), A = enCol(c, y), B = enCol(c + 1, y); return [0, 1, 2].map(q => mez(A[q], B[q], f)); };
  const punto = (a, y) => { const p = enPiel(a, y), u = enPiel(Math.min(P, a + .02), y).map((v, q) => v - enPiel(Math.max(0, a - .02), y)[q]), w = enPiel(a, y + .012).map((v, q) => v - enPiel(a, y - .012)[q]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); const zc = (F.frente + F.cola) / 2; if (n[0] * p[0] + n[1] * (p[1] - .3) + n[2] * (p[2] - zc) < 0) n = n.map(v => -v); return { p, n }; };
  // Punto de la chapa original en la columna c y altura y, con su normal en planta
  const perfil = (c, y) => { let i = 0; while (i < NV - 1 && filas[i + 1].p[c][1] < y) i++; const A = filas[i].p[c], B = filas[i + 1].p[c], f = aco((y - A[1]) / (B[1] - A[1]), 0, 1); return [mez(A[0], B[0], f), y, mez(A[2], B[2], f)]; };
  // Tira de sección rectangular pegada al contorno entre a0 y a1
  const labio = (k, a0, a1, y, alto, fuera, dentro, { luz = 1, afina = .12 } = {}) => {
    const cs = []; for (let c = 0; c <= NCOL; c++) if (arco0[c] >= a0 - 1e-6 && arco0[c] <= a1 + 1e-6) cs.push(c); if (cs.length < 2) return; const L = { V: [], I: [] }, S4 = [];
    cs.forEach((c, i) => { const p = perfil(c, y), a = perfil(Math.max(0, c - 1), y), b = perfil(Math.min(NCOL, c + 1), y); let nx = -(b[2] - a[2]), nz = b[0] - a[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (c === 0 || c === NCOL) { nx = 0; nz = Math.sign(nz); } const t = afina ? Math.min(1, .25 + Math.min(a0 > 0 ? arco0[c] - a0 : 9, a1 < P - .01 ? a1 - arco0[c] : 9) / afina) : 1; S4.push([[fuera * t, -1], [fuera * t, 1], [-dentro, 1], [-dentro, -1]].map(([d, h]) => [Math.max(0, p[0] + nx * d), y + h * alto / 2, p[2] + nz * d, nx, nz])); });
    for (const [q, w, N] of [[0, 1, s => [s[3], 0, s[4]]], [1, 2, () => [0, 1, 0]], [2, 3, s => [-s[3], 0, -s[4]]], [3, 0, () => [0, -1, 0]]]) S4.forEach((s, i) => { const n = N(s[0]); L.V.push([...s[q].slice(0, 3), ...n, 0, 0], [...s[w].slice(0, 3), ...n, 0, 0]); if (i) { const b = L.V.length - 4, tri = [[b, b + 1, b + 3], [b, b + 3, b + 2]]; const [A, B, C2] = tri[0].map(j => L.V[j]), u = [0, 1, 2].map(j => B[j] - A[j]), v = [0, 1, 2].map(j => C2[j] - A[j]), g = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; L.I.push(...(g < 0 ? tri.map(t => [t[0], t[2], t[1]]) : tri)); } });
    for (const s of [S4[0], S4.at(-1)]) { if (s[0][0] < 1e-4 && s[2][0] < 1e-4) continue; const b = L.V.length; for (const q of s) L.V.push([q[0], q[1], q[2], q[4], 0, -q[3], 0, 0]); L.I.push([b, b + 1, b + 2], [b, b + 2, b + 3], [b, b + 2, b + 1], [b, b + 3, b + 2]); }
    T.malla(k, L, { luz: () => luz });
  };
  // Foco redondo sobre la chapa
  const foco = (a, y, r, { k = 'faro', aro = 'cromo', sale = .002, hunde = .02 } = {}) => { const v = en(a, y), n = v.slice(3, 6), p = d => [0, 1, 2].map(q => v[q] + n[q] * d); T.tubo(aro, [p(-hunde), p(sale)], r, { espejo: true, N: 20 }); T.tapa(k, p(sale - .004), n, r * .88); };
  const capo = (x, z0, z1, rr = .10) => cortar('pintura', v => Math.max(caja(v[0], v[2] - (z0 + z1) / 2, x, (z1 - z0) / 2, rr), (1.35 - v[7]) * .5), { junta: .0095, luz: () => 1 });
  const ladoEn = (z, y) => { let m = 0, d = 9; for (let c = 0; c <= NCOL; c++) { const p = perfil(c, y), q = Math.abs(p[2] - z); if (q < d) { d = q; m = p[0]; } } return m; };
  const E = { punto, alto, ladoEn, lado, paso, rueda, labio, foco, capo, T, F, cortar, caja, poli, P, S, R, Bz, en, sua, mez, curva, zE, zf: F.frente, zr: F.cola, atras: v => P - v[6] };
  // Zaga: tapa y paragolpes como piezas aparte. w: media anchura de la tapa; y: su borde de abajo; lado: altura de la junta en la aleta; z: bisagra; sale: cuánto asoma el paragolpes
  const zaga2 = ({ w, y, lado: yl, z = 9, r = .045, sale = 0 }, dz) => {
    if (w) cortar('pintura', v => { if (v[2] > zE[1]) return 1; const a = v[0] - w + r, b = y - v[1] + r; return Math.max(Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r, v[2] - z); }, { junta: .0075, fino: .018 });
    const f = v => Math.max(v[2] - zE[1] + paso + dz, v[1] - yl, (v[7] - 1.3) * .15); if (!sale) return cortar('pintura', f, { junta: .0065, fino: .03 });
    const h = v => sale * sua(zE[1] - paso - dz, zE[1] - paso - dz - .22, v[2]), [d, fuera] = partir(afinar(C, f, .02), f); C.V = fuera.V; C.I = fuera.I; T.malla('pintura', d, { mete: v => -h(v), luz: luzC });
    // Canto redondeado en todos los bordes de la pieza, que baja hasta la chapa de detrás
    const B = new Map(); for (const t of d.I) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], c = a < b ? a * 1048576 + b : b * 1048576 + a; if (B.has(c)) B.delete(c); else B.set(c, [a, b]); }
    const M = { V: [], I: [] }, m = new Map(), R4 = .0045, lista = [...B.values()].filter(([a, b]) => d.V[a][0] > 1e-4 || d.V[b][0] > 1e-4), N = new Map();
    for (const [a, b] of lista) { const p = d.V[a], q = d.V[b], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], n = [u[1] * p[5] - u[2] * p[4], u[2] * p[3] - u[0] * p[5], u[0] * p[4] - u[1] * p[3]]; for (const i of [a, b]) { const s = N.get(i) || [0, 0, 0]; for (let k = 0; k < 3; k++) s[k] += n[k]; N.set(i, s); } }
    const pt = (i, k) => { const c = i * 4 + k; if (m.has(c)) return m.get(c); const v = d.V[i], n = N.get(i), l = Math.hypot(...n) || 1, H = h(v), [al, fu, w0, w1] = [[H, 0, 1, 0], [H - R4 * .3, R4 * .7, .7, .7], [H - R4, R4, .1, 1], [-.007, R4, 0, 1]][k], P = [0, 1, 2].map(q => v[q] + v[3 + q] * al + n[q] / l * fu), G = [0, 1, 2].map(q => v[3 + q] * w0 + n[q] / l * w1), g = Math.hypot(...G) || 1; M.V.push([Math.max(0, P[0]), P[1], P[2], ...G.map(q => q / g), 0, 0]); m.set(c, M.V.length - 1); return M.V.length - 1; };
    for (const [a, b] of lista) for (let k = 0; k < 3; k++) { const [i, j, g, e] = [pt(a, k + 1), pt(b, k + 1), pt(b, k), pt(a, k)]; M.I.push([i, j, g], [i, g, e]); }
    T.malla('pintura', M, { luz: () => .9 }); { const [j, g] = partir(C, v => f(v) - .010); C.V = g.V; C.I = g.I; T.malla('negro', j, { luz: () => .35 }); }
  };
  F.detalles(E); adornos(E);
  if (F.juntas !== false) { // paragolpes y aletas como piezas aparte: una línea fina de lado a lado del costado
    const J = F.juntas || {}, dz = J.d ?? .055, yj = J.y ?? [F.bajo + .20, F.bajo + .20];
    cortar('pintura', v => Math.max(zE[0] + paso + dz - v[2], v[1] - S(v[2]) + .11, (v[7] - 1.3) * .15), { junta: .0055, fino: .03 });
    if (F.tapa) zaga2(F.tapa, dz); else cortar('pintura', v => Math.max(v[2] - zE[1] + paso + dz, v[1] - S(v[2]) + .13, (v[7] - 1.3) * .15), { junta: .0055, fino: .03 }); void yj;
    { const z = zE[1] + paso * .72, y = S(z) - .15; cortar('pintura', v => v[7] <= 1.01 && v[0] > W * .6 ? Math.hypot(v[2] - z, v[1] - y) - .072 : 1, { junta: .0095, fino: .012 }); }
  }
  if (!K.abierta && F.limpias !== false) for (const [x0, x1] of [[-.52, .06], [.10, .60]]) { // limpiaparabrisas recostados sobre la luna
    const q = (x, v) => { const zf = mez(K.frente[0], K.frente[1], v) + comba * Math.sin(Math.PI * v), w = mez(K.ancho[0], K.ancho[1], v), n = K.nf || 4, zc = (mez(K.frente[0], K.frente[1], v) + mez(K.cola[0], K.cola[1], v)) / 2, z = zc + (zf - zc) * (1 - Math.min(.98, Math.abs(x) / w) ** n) ** (1 / n); return [x, mez(base(z), R(z) - rg, v) + .012, z + .014]; };
    T.tubo('negro', [q(x0, .10), q(mez(x0, x1, .5), .15), q(x1, .20)], .0055, { N: 6, luz: 1 }); T.tubo('negro', [q(mez(x0, x1, -.02), .02), q(mez(x0, x1, .45), .15)], .008, { N: 6, luz: 1 });
  }
  // Suelo, interior y retrovisores
  T.bloque('negro', 0, F.bajo + .05, (zE[0] + zE[1]) / 2, W * 1.55, .05, zE[0] - zE[1] - paso * 2, { luz: .2 }); T.bloque('negro', 0, F.bajo + .10, zE[0], .80, .05, paso * 2 + .5, { luz: .15 }); T.bloque('negro', 0, F.bajo + .10, zE[1], .80, .05, paso * 2 + .5, { luz: .15 });
  const y0 = S(0), zA = K.asiento ?? F.asiento ?? -.15, yA = K.abierta ? y0 - .52 : Math.min(y0 - .36, R(zA - .2) - .87), xA = F.asientoX || .36, claro = .8;
  for (const [z, x] of F.detras ? [[zA, xA], [zA - .78, xA]] : [[zA, xA]]) { butaca(T, x, yA - .04, z + .06, { luz: claro }); }
  T.bloque('interior', 0, y0 - .075, K.frente[0] - .50, K.ancho[0] * 1.55, .15, .40, { r: .05, luz: .8 }); T.bloque('interior', 0, yA - .05, zA + .35, .20, .24, 1.3, { r: .04, luz: .5 }); T.bloque('interior', K.ancho[0] - .05, y0 - .20, (K.frente[0] + K.cola[0]) / 2, .04, .40, (K.frente[0] - K.cola[0]) * .50, { r: .015, luz: .5 });
  T.bloque('interior', 0, F.bajo + .12, (K.frente[0] + K.cola[0]) / 2, W * 1.35, .05, zE[0] - zE[1] - paso * 2, { luz: .25 }); T.bloque('interior', 0, y0 - .10, K.cola[0] + .46, K.ancho[0] * 1.45, .04, .50, { luz: .5 });
  { const Q = []; for (let i = 0; i <= 20; i++) { const g = i / 20 * Math.PI * 2; Q.push([xA + Math.cos(g) * .175, y0 + .02 + Math.sin(g) * .165, zA + .62 + Math.sin(g) * .07]); } T.tubo('interior', Q, .016, { N: 6 }); T.bloque('interior', xA, y0 + .01, zA + .66, .26, .05, .05, { espejo: false, luz: .8 }); }
  { // quien conduce: casco integral, mono oscuro y las manos en el volante
    const P = { espejo: false }, yC = yA + .69; T.bloque('interior', xA, yA + .33, zA - .02, .42, .50, .25, { r: .11, cabeceo: -.16, luz: 1, ...P }); T.bloque('interior', xA, yA + .54, zA - .05, .17, .12, .15, { r: .05, luz: .8, ...P });
    T.bloque('carbono', xA, yC, zA - .03, .235, .265, .30, { r: .115, n: 7, luz: 1, ...P }); T.bloque('cromo', xA, yC + .012, zA + .075, .200, .085, .105, { r: .042, n: 5, luz: .35, ...P }); T.bloque('carbono', xA, yC - .075, zA + .075, .15, .07, .10, { r: .034, luz: .9, ...P });
    for (const s of [-1, 1]) { T.tubo('interior', [[xA + s * .19, yA + .49, zA - .02], [xA + s * .265, yA + .33, zA + .24], [xA + s * .165, y0 + .03, zA + .59]], .046, { N: 9, luz: 1 }); T.bloque('negro', xA + s * .165, y0 + .035, zA + .60, .06, .10, .08, { r: .028, luz: 1, ...P }); }
  }
  if (F.retrovisor !== false) { // carcasa en gota: nariz redonda, más fina hacia fuera, base oscura y el cristal hundido por detrás
    const z = K.frente[0] - .36, y = S(z) + .100, x = K.ancho[0] + .165, M = { V: [], I: [] }, N = 28, L = [[.092, .10], [.084, .34], [.066, .60], [.040, .82], [.008, .96], [-.030, 1], [-.050, .985], [-.056, .93], [-.050, .88], [-.036, .86]];
    const pt = (g, k) => { const c = Math.cos(g), s = Math.sin(g), u = Math.sign(c) * Math.abs(c) ** .72 * .108 * k, t = u / .108; return [x + u, y + Math.sign(s) * Math.abs(s) ** .78 * .060 * k * (1 - .24 * t) - .010 * t * t]; };
    L.forEach(([dz, k], i) => { for (let j = 0; j <= N; j++) { const [a, b] = pt(j / N * Math.PI * 2, k); M.V.push([a, b, z + dz - (a - x) * .22, 0, 0, 0, 0, 0]); if (i && j) { const q = i * (N + 1) + j, w = q - N - 1; M.I.push([w - 1, q, w], [w - 1, q - 1, q]); } } });
    { const c = M.V.length; M.V.push([x, y, z + .096, 0, 0, 0, 0, 0]); for (let j = 1; j <= N; j++) M.I.push([c, j - 1, j]); }
    for (const t of M.I) { const [a, b, c] = t.map(q => M.V[q]), u = [0, 1, 2].map(k => b[k] - a[k]), w = [0, 1, 2].map(k => c[k] - a[k]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) v[3 + k] += m[k]; }
    for (let i = 0; i < L.length; i++) { const a = M.V[i * (N + 1)], b = M.V[i * (N + 1) + N]; for (let k = 3; k < 6; k++) a[k] = b[k] = a[k] + b[k]; } // la costura no se nota
    { const v = M.V.at(-1); if (v[5] < 0) { for (const q of M.V) for (let k = 3; k < 6; k++) q[k] *= -1; for (const t of M.I) t.reverse(); } } for (const v of M.V) { const l = Math.hypot(v[3], v[4], v[5]) || 1; for (let k = 3; k < 6; k++) v[k] /= l; }
    const [arriba, bajo] = partir(M, v => y - .026 - v[1]); T.malla('pintura', arriba); T.malla('carbono', bajo, { luz: () => .8 });
    { // el cristal es convexo y mira algo hacia arriba: dentro se ven el cielo, el horizonte y la carretera que queda atrás. Va en su clase porque al simplificarlo salía roto
      const G = { V: [], I: [] }, en = (a, b) => { const n = [(a - x) / .108 * .30 - .22, .13 + (b - y) / .060 * .26, -1], l = Math.hypot(...n); return [a, b, z - .038 - (a - x) * .22, ...n.map(v => v / l), 0, 0]; }; G.V.push(en(x, y)); for (const k of [.45, .88]) for (let j = 0; j < N; j++) G.V.push(en(...pt(j / N * Math.PI * 2, k)));
      for (let j = 0; j < N; j++) { const q = (j + 1) % N, a = 1 + j, b = 1 + q; G.I.push([0, b, a], [a, b, b + N], [a, b + N, a + N]); } T.malla('luneta', G); }
    T.tubo('negro', [[K.ancho[0] - .02, S(z) - .02, z + .035], [mez(K.ancho[0], x, .45), y - .058, z + .020], [x - .035, y - .050, z + .004]], .013, { espejo: true, N: 8 });
  }
  T.malla('pintura', cuerpo, { luz: luzC });
  return { clases: T.c, via, T };
}
