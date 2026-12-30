// Los cruces de las carreteras: hasta dónde llega el asfalto de cada uno. Lo usan la física (callejero.js) y el dibujo (monte.js), que así no pueden discrepar.
import { hipo } from './hipo.js';
const hip = hipo; export const aLinea = (P, x, z, n = P.length) => { let m = Infinity; for (let k = 1; k < P.length && k < n; k++) { const [ax, az] = P[k - 1], dx = P[k][0] - ax, dz = P[k][1] - az, f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, hip(x - ax - dx * f, z - az - dz * f)); } return m; };
/** ¿Es un cruce de carreteras? Los de la ciudad los dibuja urbe.js, y los que acaban en número son salidas en plena recta */
export const esCruce = N => N.id.startsWith('a-') && !/\d$/.test(N.id);
const brazos = N => N.vecinos.filter(v => !v.calle.tierra).map(v => ({ v, c: v.calle, ida: v.calle.a === N.id, w: v.calle.w / 2 }));
const punto = (puntoCalle, b, s, d = 0) => { const g = b.ida ? 1 : -1, p = puntoCalle(b.c, b.ida ? s : b.c.largo - s, g * d); return { x: p.x, z: p.z, tx: p.tx * g, tz: p.tz * g }; };
/** Metros desde el cruce a los que dos carreteras dejan de pisarse. Si salen casi juntas son muchos: cortarlas antes las pintaba una encima de otra */
const despegue = (puntoCalle, a, b, base) => { let s = base; for (let q = base; q < Math.min(90, a.c.largo); q++) { const p = punto(puntoCalle, a, q); if (aLinea(b.v.P, p.x, p.z, 40) < a.w + b.w + .5) s = q + 1; } return s; };
/** Alarga los cortes de las calles que llegan a un cruce hasta donde se separan. `base`: lo que se corta como poco */
export function separar(N, puntoCalle, base) { const B = brazos(N); N.base = base; for (const a of B) { const k = a.ida ? 0 : 1; a.c.corte[k] = Math.max(base, Math.min(a.c.largo - a.c.corte[1 - k] - 6, Math.max(base, ...B.filter(b => b !== a).map(b => despegue(puntoCalle, a, b, base))))); } }
/** El borde del asfalto de un cruce, en orden, y sus lados que dan al campo: listas de [x, z, nx, nz] con la normal hacia fuera */
export function contornoDe(N, puntoCalle) {
  const S = brazos(N).map(b => { const o = punto(puntoCalle, b, b.c.corte[b.ida ? 0 : 1]); return { ...b, corte: b.c.corte[b.ida ? 0 : 1], a: Math.atan2(o.tx, o.tz) }; }).sort((p, q) => p.a - q.a), P = [], lados = [], base = N.base;
  S.forEach((p, i) => {
    const q = S[(i + 1) % S.length]; let da = q.a - p.a; if (da <= 0) da += Math.PI * 2; const a = punto(puntoCalle, p, p.corte, -p.w - .1), b = punto(puntoCalle, q, q.corte, q.w + .1), L = [];
    if (da < 1 && Math.min(hip(a.x - b.x, a.z - b.z), aLinea(q.v.P, a.x, a.z, 40) - q.w, aLinea(p.v.P, b.x, b.z, 40) - p.w) < 4) { P.push([a.x, a.z], [b.x, b.z]); return; } // la punta entre dos que se separan despacio
    const sp = Math.min(p.corte, despegue(puntoCalle, p, q, base)), sq = Math.min(q.corte, despegue(puntoCalle, q, p, base)); for (let s = p.corte; s > sp + .01; s -= 4) { const e = punto(puntoCalle, p, s, -p.w - .1); L.push([e.x, e.z]); }
    const u = punto(puntoCalle, p, sp, -p.w - .1), v = punto(puntoCalle, q, sq, q.w + .1), cr = u.tx * v.tz - u.tz * v.tx; let cx = (u.x + v.x) / 2, cz = (u.z + v.z) / 2;
    if (Math.abs(cr) > .2) { const t = ((v.x - u.x) * v.tz - (v.z - u.z) * v.tx) / cr; if (t < 0) { cx = u.x + u.tx * t; cz = u.z + u.tz * t; const l = hip(cx - N.x, cz - N.z), m = base * 1.4; if (l > m) { cx = N.x + (cx - N.x) * m / l; cz = N.z + (cz - N.z) * m / l; } } }
    const n = Math.max(8, Math.ceil(hip(u.x - v.x, u.z - v.z) / 4)); for (let k = 0; k <= n; k++) { const f = k / n; L.push([(1 - f) ** 2 * u.x + 2 * f * (1 - f) * cx + f * f * v.x, (1 - f) ** 2 * u.z + 2 * f * (1 - f) * cz + f * f * v.z]); }
    for (let s = sq + 4; s < q.corte - 1; s += 4) { const e = punto(puntoCalle, q, s, q.w + .1); L.push([e.x, e.z]); } if (q.corte > sq + .01) L.push([b.x, b.z]);
    P.push(...L); lados.push(L.map(([x, z], k) => { const [ax, az] = L[Math.max(0, k - 1)], [bx, bz] = L[Math.min(L.length - 1, k + 1)], l = hip(bx - ax, bz - az) || 1; return [x, z, -(bz - az) / l, (bx - ax) / l]; }));
  });
  const B = P.filter((p, i) => { const q = P[(i + 1) % P.length]; return hip(p[0] - q[0], p[1] - q[1]) > .05; }); let area = 0; B.forEach((p, i) => { const q = B[(i + 1) % B.length]; area += p[0] * q[1] - q[0] * p[1]; }); if (area < 0) B.reverse();
  for (const L of lados) { const [x, z, nx, nz] = L[L.length >> 1]; if (dentroDe(B, x + nx * .4, z + nz * .4)) for (const q of L) { q[2] = -q[2]; q[3] = -q[3]; } }
  return { B, lados, eje: S[0] && punto(puntoCalle, S[0], S[0].corte) };
}
export const dentroDe = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
export const aBorde = (P, x, z) => aLinea([...P, P[0]], x, z);
/** Triángulos de un contorno cualquiera (área positiva), partidos para que ninguno pase de `L` metros y sigan el terreno. Devuelve puntos y ternas */
export function rellenarContorno(B, L = 6) {
  const p = B.map(q => q.slice()), I = p.map((_, i) => i), T = [], cruz = (a, b, c) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);
  while (I.length > 2) { let mejor = -1, nota = -Infinity; for (let i = 0; i < I.length; i++) { const a = I[(i + I.length - 1) % I.length], b = I[i], c = I[(i + 1) % I.length], k = cruz(a, b, c); if (k <= 1e-9 || I.some(q => q !== a && q !== b && q !== c && cruz(a, b, q) >= 0 && cruz(b, c, q) >= 0 && cruz(c, a, q) >= 0)) continue; const n = -hip(p[a][0] - p[c][0], p[a][1] - p[c][1]); if (n > nota) { nota = n; mejor = i; } }
    if (mejor < 0) { mejor = I.findIndex((b, i) => Math.abs(cruz(I[(i + I.length - 1) % I.length], b, I[(i + 1) % I.length])) < 1e-6); if (mejor < 0) mejor = 0; I.splice(mejor, 1); continue; } T.push([I[(mejor + I.length - 1) % I.length], I[mejor], I[(mejor + 1) % I.length]]); I.splice(mejor, 1); }
  const medio = new Map(), parte = (a, b) => { if (hip(p[a][0] - p[b][0], p[a][1] - p[b][1]) <= L) return -1; const k = Math.min(a, b) * 65536 + Math.max(a, b); if (!medio.has(k)) { medio.set(k, p.length); p.push([(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2]); } return medio.get(k); };
  let R = T, otra = true; while (otra) { otra = false; const S = []; for (const [a, b, c] of R) { const x = parte(a, b), y = parte(b, c), z = parte(c, a), n = (x >= 0) + (y >= 0) + (z >= 0); if (!n) { S.push([a, b, c]); continue; } otra = true; if (n === 3) S.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); else if (n === 2) { const [u, v, w, m, o] = x < 0 ? [a, b, c, y, z] : y < 0 ? [b, c, a, z, x] : [c, a, b, x, y]; /* m parte v-w y o parte w-u */ S.push([w, o, m], [u, v, m], [u, m, o]); } else { const [u, v, w, m] = x >= 0 ? [a, b, c, x] : y >= 0 ? [b, c, a, y] : [c, a, b, z]; S.push([u, m, w], [m, v, w]); } } R = S; }
  return { p, T: R };
}
