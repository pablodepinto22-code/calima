// Piezas que comparten las carrocerías: ópticas con interior, tomas con marco, alerones de perfil, butacas y jaula.
// E: lo que entrega carrocero.mjs a cada diseño. a: metros de contorno desde el centro del morro (o de la zaga con atras)
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cruz = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], uni = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
const mez = (a, b, f) => a + (b - a) * f, abs = Math.abs;

/** Superficie por una rejilla de puntos G[fila][columna] con normales suaves. cierra: la última columna se une a la primera. centro(i): punto hacia el que NO mira la normal */
export function loft(T, k, G, { cierra = false, centro = null, luz = 1, espejo = true, tapas = false } = {}) {
  const F = G.length, C = G[0].length, M = { V: [], I: [] }, W = cierra ? C + 1 : C;
  for (let i = 0; i < F; i++) for (let j = 0; j < W; j++) {
    const q = j % C, a = G[Math.max(0, i - 1)][q], b = G[Math.min(F - 1, i + 1)][q], c = cierra ? G[i][(q + C - 1) % C] : G[i][Math.max(0, q - 1)], d = cierra ? G[i][(q + 1) % C] : G[i][Math.min(C - 1, q + 1)];
    M.V.push([...G[i][q], ...uni(cruz(res(b, a), res(d, c))), 0, 0]);
  }
  for (let i = 1; i < F; i++) for (let j = 1; j < W; j++) { const a = (i - 1) * W + j - 1, b = a + W; M.I.push([a, b, b + 1], [a, b + 1, a + 1]); }
  let s = 0; M.V.forEach((v, n) => { const i = Math.floor(n / W), c = centro ? centro(i) : [0, 1, 2].map(q => G[i].reduce((x, p) => x + p[q], 0) / C); s += (v[0] - c[0]) * v[3] + (v[1] - c[1]) * v[4] + (v[2] - c[2]) * v[5]; });
  if (s < 0) for (const v of M.V) for (let q = 3; q < 6; q++) v[q] *= -1;
  orienta(M);
  if (tapas) for (const i of [0, F - 1]) { const c = [0, 1, 2].map(q => G[i].reduce((x, p) => x + p[q], 0) / C), d = [0, 1, 2].map(q => G[i ? F - 2 : 1].reduce((x, p) => x + p[q], 0) / C), n = uni(res(c, d)), b = M.V.length; M.V.push([...c, ...n, 0, 0]); for (let j = 0; j <= C; j++) { M.V.push([...G[i][j % C], ...n, 0, 0]); if (j) M.I.push([b, b + j, b + j + 1]); } orienta(M); }
  T.malla(k, M, { espejo, luz: typeof luz === 'function' ? luz : () => luz });
}
// Cada triángulo mira hacia donde apuntan sus normales
function orienta(M) { for (const t of M.I) { const [a, b, c] = t.map(i => M.V[i]), n = cruz(res(b, a), res(c, a)); if (n[0] * (a[3] + b[3] + c[3]) + n[1] * (a[4] + b[4] + c[4]) + n[2] * (a[5] + b[5] + c[5]) < 0) t.reverse(); } }
/** Revolución alrededor de un eje: perfil [radio, avance] */
export function torno(T, k, c, eje, Q, { N = 20, luz = 1, espejo = true } = {}) {
  const d = uni(eje), u = uni(cruz(abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), w = cruz(d, u), M = { V: [], I: [] };
  for (let q = 1; q < Q.length; q++) { const [r0, h0] = Q[q - 1], [r1, h1] = Q[q], l = Math.hypot(r1 - r0, h1 - h0) || 1, nr = (h0 - h1) / l * -1, nh = (r0 - r1) / l; for (let j = 0; j <= N; j++) { const g = j / N * 6.283185, e = [0, 1, 2].map(i => u[i] * Math.cos(g) + w[i] * Math.sin(g)), n = uni([0, 1, 2].map(i => e[i] * nr + d[i] * nh)); for (const [r, h] of [[r0, h0], [r1, h1]]) M.V.push([...[0, 1, 2].map(i => c[i] + e[i] * r + d[i] * h), ...n, 0, 0]); if (j) { const b = M.V.length - 4; M.I.push([b, b + 1, b + 3], [b, b + 3, b + 2]); } } }
  // La cara buena es la que mira hacia delante del eje
  let s = 0; for (const v of M.V) s += v[3] * d[0] + v[4] * d[1] + v[5] * d[2]; if (s < 0) for (const v of M.V) for (let i = 3; i < 6; i++) v[i] *= -1; orienta(M); T.malla(k, M, { espejo, luz: () => luz });
}
/** Chapa plana de grosor g en el plano x: A y B son sus dos bordes, listas de [y, z] del mismo largo */
export function placa(T, k, A, B, x, g = .012, { luz = 1, dx = 0 } = {}) {
  const n = A.length, M = { V: [], I: [] }, X = (i, s) => x + s * g / 2 + dx * i / (n - 1), cara = (P, N) => { const b = M.V.length; for (const p of P) M.V.push([...p, ...N, 0, 0]); M.I.push([b, b + 1, b + 2], [b, b + 2, b + 3]); };
  for (let i = 1; i < n; i++) { for (const s of [-1, 1]) cara([[X(i - 1, s), ...A[i - 1]], [X(i, s), ...A[i]], [X(i, s), ...B[i]], [X(i - 1, s), ...B[i - 1]]], [s, 0, 0]); for (const [P, Q] of [[A, B], [B, A]]) { const e = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], m = [(P[i][0] - Q[i][0]), (P[i][1] - Q[i][1])]; let N = uni([0, e[1], -e[0]]); if (N[1] * m[0] + N[2] * m[1] < 0) N = N.map(v => -v); cara([[X(i - 1, -1), ...P[i - 1]], [X(i, -1), ...P[i]], [X(i, 1), ...P[i]], [X(i - 1, 1), ...P[i - 1]]], N); } }
  for (const i of [0, n - 1]) { const j = i ? n - 2 : 1, N = uni([0, (A[i][0] + B[i][0] - A[j][0] - B[j][0]), (A[i][1] + B[i][1] - A[j][1] - B[j][1])]); cara([[X(i, -1), ...A[i]], [X(i, 1), ...A[i]], [X(i, 1), ...B[i]], [X(i, -1), ...B[i]]], N); }
  orienta(M); T.malla(k, M, { luz: () => luz });
}
/** Óptica hundida: cubeta negra, focos con cuenco cromado y lente, guías de luz y cristal por delante.
 *  f(v): forma. focos: [a, y, radio]. guias: [{ P: [[a, y]…], r, k }]. hacia: cuánto miran al frente en vez de seguir la chapa */
export function optica(E, f, { hondo = .045, focos = [], guias = [], atras = false, hacia = .72, k = atras ? 'piloto' : 'faro', fondo = 'negro', junta = .006, vidrio = true } = {}) {
  const { T, cortar } = E, A = a => atras ? E.P - a : a, eje = [0, 0, atras ? -1 : 1];
  cortar(fondo, f, { mete: hondo, vidrio, luz: () => .66, fino: .007 }); if (junta) cortar('negro', v => f(v) - junta, { mete: .003, luz: () => .55, fino: .01 });
  for (const [a, y, r, h = hondo * .8] of focos) {
    const q = E.punto(A(a), y), d = uni([0, 1, 2].map(i => mez(q.n[i], eje[i], hacia))), c = mas(q.p, q.n, -h);
    if (atras) { torno(T, 'negro', c, d, [[r * 1.25, -.03], [r * 1.25, .016], [r * 1.10, .020], [r * 1.02, .006]], { N: 26, luz: .8 }); torno(T, k, c, d, [[r * 1.02, .006], [r * .82, .017], [r * .64, .008], [r * .56, -.004]], { N: 26 }); torno(T, 'cromo', c, d, [[r * .58, -.004], [r * .50, .008], [r * .34, .015], [.0001, .018]], { N: 20 }); continue; } // aro rojo que se enciende y, en medio, el reflector
    torno(T, 'negro', c, d, [[r * 1.26, -.04], [r * 1.26, .010], [r * 1.16, .017], [r * 1.06, .012]], { N: 26, luz: .75 });
    torno(T, 'cromo', c, d, [[r * 1.06, .012], [r * .98, .004], [r * .78, -.012]], { N: 26 });
    torno(T, k, c, d, [[r * .78, -.012], [r * .72, .004], [r * .56, .013], [r * .32, .019], [.0001, .021]], { N: 26 });
  }
  for (const g of guias) {
    const h = g.h ?? hondo * .45, P = []; for (let i = 1; i < g.P.length; i++) { const [a0, y0] = g.P[i - 1], [a1, y1] = g.P[i], n = Math.max(1, Math.round(Math.hypot(a1 - a0, y1 - y0) / .035)); for (let j = i > 1 ? 1 : 0; j <= n; j++) { const q = E.punto(A(mez(a0, a1, j / n)), mez(y0, y1, j / n)); P.push(mas(q.p, q.n, -h)); } }
    T.tubo(g.k || k, P, (g.r || .0065) * (atras ? 1.5 : 1.15), { espejo: true, N: 8 });
  }
}
/** Toma de aire: rejilla de panal al fondo y un marco que sobresale */
export function toma(E, f, { mete = .07, marco = .014, k = 'carbono', sale = .005, luz = .4, fino } = {}) { E.cortar('negro', f, { mete, luz: () => luz, ...(fino ? { fino } : {}) }); if (marco) E.cortar(k, v => f(v) - marco, { mete: -sale, luz: () => 1, ...(fino ? { fino } : {}) }); }
// Perfil de ala: cara de arriba casi plana, panza por debajo y un labio vertical en el borde de salida, que es lo que se ve desde atrás. Mitad del ala (se refleja)
const PERFIL = [[.5, .0], [.465, .026], [.34, .040], [.10, .038], [-.20, .030], [-.43, .042], [-.470, .050], [-.480, .098], [-.5, .100], [-.5, .040], [-.40, .006], [-.16, -.034], [.12, -.056], [.34, -.046], [.465, -.024]];
export function plano(E, { w, y, z, c, cab = .14, k = 'ala', flecha = .05, cae = .03, punta = .94 }) {
  const co = Math.cos(cab), se = Math.sin(cab), G = []; for (let i = 0; i <= 12; i++) { const u = i / 12, K = c * mez(1, punta, u ** 3); G.push(PERFIL.map(([a, b]) => { const q = a * K, h = b * K; return [u * w, y - cae * u * u + h * co - q * se, z + q * co + h * se - flecha * u * u]; })); } loft(E.T, k, G, { cierra: true });
}
/** Alerón completo. cuello: los pies cogen el ala por arriba. pie: x; base: [y, z] donde nace en la chapa; dos: segundo plano */
export function aleron(E, { y, z, w = .86, c = .30, cab = .14, pie = .46, base, cuello = true, deriva = [.10, .11], dos = null, flecha = .05, cae = .03, kPie = 'ala' }) {
  const { T } = E; plano(E, { w, y, z, c, cab, flecha, cae }); if (dos) plano(E, { w, y: y + (dos.y ?? .085), z: z - (dos.z ?? .20), c: dos.c || .13, cab: dos.cab || .42, flecha, cae });
  const zz = z - flecha, H = y - cae, ab = Math.min(.105, deriva[0] * .62), ar = dos ? deriva[1] : deriva[1] * .42, de = c * .52, at = dos ? c * .86 : c * .60, L = (q, a, b) => [q, mez(zz + de, zz - at, a) + b]; // derivas de competición: chapa recta que sube hacia atrás, con las esquinas matadas
  const FD = [0, .055, .30, .93, 1], borde = (h, V) => FD.map((f, i) => L(H + h * V[i], f, 0)); placa(T, 'ala', borde(ar + .016, [.34, .50, .66, 1, .88]), borde(-ab, [.42, .60, 1, 1, .88]), w + .005, .014);
  if (!pie) return; const [yb, zb] = base, N = 12, A = [], B = [], pt = cuello ? [[yb - .02, zb + .10], [mez(yb, y, .55), zb + .11], [y + .075, z + c * .34], [y + .070, z + c * .06], [y + .022, z - c * .02]] : [[yb - .02, zb + .08], [mez(yb, y, .5), mez(zb, z, .5) + .06], [y - .004, z + c * .20]], pb = cuello ? [[yb - .02, zb - .04], [mez(yb, y, .55), zb + .02], [y + .025, z + c * .40], [y + .038, z + c * .22], [y + .022, z + c * .12]] : [[yb - .02, zb - .07], [mez(yb, y, .5), mez(zb, z, .5) - .05], [y - .004, z - c * .16]];
  const spl = (P, t) => { const n = P.length - 1, q = Math.min(n - .0001, t * n), i = Math.floor(q), f = q - i, g = j => P[Math.max(0, Math.min(n, j))]; return [0, 1].map(d => .5 * (2 * g(i)[d] + (g(i + 1)[d] - g(i - 1)[d]) * f + (2 * g(i - 1)[d] - 5 * g(i)[d] + 4 * g(i + 1)[d] - g(i + 2)[d]) * f * f + (3 * g(i)[d] - g(i - 1)[d] - 3 * g(i + 1)[d] + g(i + 2)[d]) * f ** 3)); };
  for (let i = 0; i <= N; i++) { A.push(spl(pt, i / N)); B.push(spl(pb, i / N)); } placa(T, kPie, A, B, pie, .016);
}
/** Difusor: rampa que sube hacia atrás y quillas curvas */
export function difusor(E, { ancho = .62, y = .15, alto = .20, fondo = .46, n = 4, sale = .006 } = {}) { n = Math.max(2, Math.round(n * .62)); // pocas quillas y gruesas: muchas y finas parecían un peine
  const G = []; for (let i = 0; i <= 8; i++) { const u = i / 8; G.push([0, 1, 2, 3, 4].map(j => [ancho * j / 4, y + alto * u ** 1.6, E.zr + fondo * (1 - u) + .015])); } loft(E.T, 'carbono', G, { centro: () => [0, y + 2, E.zr], luz: .75 });
  for (let i = 0; i < n; i++) { const x = ancho * (i + .5) / n, A = [], B = []; for (let j = 0; j <= 7; j++) { const u = j / 7, z = E.zr + fondo * (1 - u) - sale * u; A.push([y + alto * u ** 1.6 + .005, z]); B.push([y - .012 + alto * .50 * u ** 1.8, z - .012 * u + .05 * u]); } placa(E.T, 'interior', A, B, x, .019, { luz: .42 }); } // en negro mate y a media luz: de carbono, al sol bajo se encendían todas a la vez
  E.T.bloque('negro', 0, y + alto * .52, E.zr + fondo * .46, ancho * 1.94, alto * .72, .02, { r: .004 }); // fondo oscuro del túnel: entre las quillas ya no se ve la carretera
  E.T.bloque('carbono', 0, y + alto - .004, E.zr + .040, ancho * 2 + .02, .018, .046, { r: .006 }); E.T.bloque('piloto', 0, y + alto - .036, E.zr + .046, .11, .032, .018, { r: .006 }); // labio de la rampa, por delante de los escapes, y luz de lluvia
}
/** Hoja delantera de dos alturas con tirantes */
export function hoja(E, { hasta = 1.04, y = .13, sale = .06, tirante = .34 } = {}) { E.labio('carbono', 0, hasta, y, .016, sale, .20, { afina: .22 }); E.labio('carbono', 0, hasta - .06, y + .022, .014, sale * .35, .08, { afina: .10 }); if (tirante) { const q = E.punto(tirante, y + .16), p = E.punto(tirante, y); E.T.tubo('cromo', [mas(q.p, q.n, .002), mas(p.p, p.n, sale * .72)], .0045, { espejo: true, N: 6 }); } }
/** Aletín curvo de esquina (canard) */
export function canard(E, a0, a1, y0, y1, w = .075) { const G = []; for (let i = 0; i <= 8; i++) { const u = i / 8, q = E.punto(mez(a0, a1, u), mez(y0, y1, u ** 1.5)), s = w * Math.sin(Math.PI * Math.min(1, .16 + u * .84) * .62) , o = uni([q.n[0], 0, q.n[2]]); G.push([mas(q.p, o, -.01), mas(mas(q.p, o, s), [0, .010, 0]), mas(mas(q.p, o, s), [0, .022, 0]), mas(mas(q.p, o, s - .008), [0, .010, 0]), mas(q.p, o, -.01).map((v, j) => v - (j === 1 ? .008 : 0))]); } loft(E.T, 'carbono', G, { cierra: true, tapas: true }); }
/** Butaca de competición: concha con orejas, forro por dentro y fibra por fuera */
export function butaca(T, x, y, z, { luz = .85 } = {}) {
  const L = [[.40, .10, .20, .02], [.30, .085, .225, .06], [.12, .05, .235, .10], [-.04, .06, .235, .13], [-.12, .16, .235, .15], [-.17, .32, .24, .13], [-.215, .48, .245, .115], [-.25, .60, .215, .09], [-.265, .655, .155, .075], [-.275, .70, .135, .07], [-.284, .765, .130, .06], [-.288, .815, .105, .045], [-.288, .845, .060, .03]], fila = (q, m) => { const [dz, dy, w, o] = q, r = []; for (let j = -7; j <= 7; j++) { const u = j / 7, e = abs(u) ** 2.6, i = L.indexOf(q), a = Math.min(1, Math.max(0, (dy - .06) / .2)); void i; r.push([x + u * (w + m), y + dy + e * o * (1 - a) - m * (1 - a), z + dz + e * o * a - m * a]); } return r; };
  loft(T, 'cuero', L.map(q => fila(q, 0)), { centro: i => { const [dz, dy] = L[i]; return [x, y + dy - 1.2, z + dz - 1.2]; }, luz }); loft(T, 'carbono', L.map(q => fila(q, .016)), { centro: i => { const [dz, dy] = L[i]; return [x, y + dy + 1.2, z + dz + 1.2]; }, luz: luz * .8 });
}
/** Jaula: arco tras los asientos, montantes hasta la luna y aspa */
export function jaula(E, { z = -.42, k = 'carbono', r = .021, meteX = .085, aspa = true } = {}) {
  const K = E.F.cabina, xb = K.ancho[0] - meteX, xt = K.ancho[1] - .045, yb = E.S(z) - .10, yt = E.R(z) - .075, H = [[xb, yb, z], [mez(xb, xt, .55), mez(yb, yt, .62), z], [xt, yt - .05, z], [xt - .05, yt - .006, z], [0, yt, z]]; E.T.tubo(k, H, r, { espejo: true, N: 8, luz: .9 });
  // La barra delantera va por dentro del montante, siguiendo la curva del parabrisas
  const den = (x, v) => { const zf = mez(K.frente[0], K.frente[1], v), zr = mez(K.cola[0], K.cola[1], v), zc = (zf + zr) / 2, n = K.nf || 4, w = mez(K.ancho[0], K.ancho[1], v); return zc + (zf - zc) * Math.max(0, 1 - (x / w) ** n) ** (1 / n) - .055; }, P1 = [.95, .62, .30, .02].map(v => { const x = mez(xb, xt, v) - .015, zz = den(x, v); return [x, mez(E.S(zz) - .04, E.R(zz) - .085, v), zz]; });
  E.T.tubo(k, [[xt - .01, yt - .02, z], [xt - .012, E.R((z + P1[0][2]) / 2) - .080, (z + P1[0][2]) / 2], ...P1], r * .9, { espejo: true, N: 8, luz: .9 });
  if (aspa) E.T.tubo(k, [[-xb, yb, z - .01], [xt - .02, yt - .03, z - .01]], r * .85, { espejo: true, N: 8, luz: .9 });
}
/** Cola de escape: labio redondeado y un tubo hondo y oscuro por dentro */
export function cola(T, x, y, z, r) {
  T.tubo('cromo', [[x, y, z + .16], [x, y, z + .02]], r * .985, { N: 20 }); const c = [x, y, z], d = [0, 0, -1];
  torno(T, 'cromo', c, d, [[r * .985, -.020], [r * 1.02, -.010], [r * 1.03, -.003], [r * 1.005, .002], [r * .95, .003], [r * .905, -.002], [r * .885, -.022]], { N: 22, espejo: false }); torno(T, 'interior', c, d, [[r * .885, -.020], [r * .86, -.033], [.0001, -.035]], { N: 18, luz: .10, espejo: false });
}
// Marco sobre la chapa de la zaga: el punto x, y con «derecha» y «arriba» según se mira el coche por detrás
const marcoZaga = (E, x, y) => { const q = E.punto(E.P - abs(x), y), s = x < 0 ? -1 : 1, p = [q.p[0] * s, q.p[1], q.p[2]], n = [q.n[0] * s, q.n[1], q.n[2]], de = e => uni(mas(e, n, -(e[0] * n[0] + e[1] * n[1] + e[2] * n[2]))); return { p, n, u: de([-1, 0, 0]), w: de([0, 1, 0]) }; };
/** Emblema redondo: aro cromado, fondo negro y un volcán */
export function emblema(E, x, y, r = .029, sale = .001) {
  const { T } = E, { p, n, u, w } = marcoZaga(E, x, y), c = mas(p, n, sale), en = (a, b, h) => mas(mas(mas(c, u, a), w, b), n, h), op = { N: 24, espejo: false };
  torno(T, 'cromo', c, n, [[r, -.006], [r, .003], [r * .94, .0052], [r * .82, .0044], [r * .80, .0014]], op); T.tapa('interior', mas(c, n, .0016), n, r * .81, { espejo: false, luz: .6 });
  const M = { V: [[-.52, -.34], [.52, -.34], [.15, .46], [.05, .34], [-.05, .34], [-.15, .46]].map(([a, b]) => [...en(a * r, b * r, .0036), ...n, 0, 0]), I: [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]] }; orienta(M); T.malla('cromo', M, { espejo: false });
}
// Letras de palo, en una celda de 1 x 1: [x0, y0, x1, y1]
const LETRAS = { A: [[0, 0, .42, 1], [.42, 1, .58, 1], [.58, 1, 1, 0], [.18, .34, .82, .34]], B: [[0, 0, 0, 1], [0, 1, .8, 1], [.8, 1, .8, .52], [0, .52, 1, .52], [1, .52, 1, 0], [1, 0, 0, 0]], C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]], D: [[0, 0, 0, 1], [0, 1, .7, 1], [.7, 1, 1, .7], [1, .7, 1, .3], [1, .3, .7, 0], [.7, 0, 0, 0]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, .5, .85, .5], [0, 0, 1, 0]], F: [[0, 0, 0, 1], [0, 1, 1, 1], [0, .5, .85, .5]], G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, .48], [1, .48, .55, .48]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], I: [[.5, 0, .5, 1]], J: [[1, 1, 1, 0], [1, 0, 0, 0], [0, 0, 0, .3]], L: [[0, 1, 0, 0], [0, 0, 1, 0]], M: [[0, 0, 0, 1], [0, 1, .5, .4], [.5, .4, 1, 1], [1, 1, 1, 0]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .45], [1, .45, 0, .45]], Q: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0], [.6, .34, 1.1, -.12]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .45], [1, .45, 0, .45], [.45, .45, 1, 0]], S: [[1, 1, 0, 1], [0, 1, 0, .5], [0, .5, 1, .5], [1, .5, 1, 0], [1, 0, 0, 0]], T: [[0, 1, 1, 1], [.5, 1, .5, 0]], U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]], Y: [[0, 1, .5, .48], [1, 1, .5, .48], [.5, .48, .5, 0]] };
/** Nombre en letras cromadas. x: centro (positivo, a la izquierda según se mira por detrás) */
export function nombre(E, txt, y, { x = 0, alto = .026, paso = .040, g = .0050, sale = .0035 } = {}) {
  const M = { V: [], I: [] }, ancho = alto * .78;
  [...txt].forEach((l, i) => {
    const { p, n, u, w } = marcoZaga(E, x + ((txt.length - 1) / 2 - i) * paso, y), en = (a, b, h) => mas(mas(mas(p, u, a), w, b), n, h);
    for (const [x0, y0, x1, y1] of LETRAS[l] || []) {
      let a = [(x0 - .5) * ancho, (y0 - .5) * alto], b = [(x1 - .5) * ancho, (y1 - .5) * alto]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], t = [-d[1], d[0]], q = g / 2;
      const Q = [[a, -1, -1], [b, 1, -1], [b, 1, 1], [a, -1, 1]].map(([c, s, k]) => [c[0] + d[0] * q * s + t[0] * q * k, c[1] + d[1] * q * s + t[1] * q * k]), o = M.V.length; for (const c of Q) M.V.push([...en(c[0], c[1], sale), ...n, 0, 0]); M.I.push([o, o + 1, o + 2], [o, o + 2, o + 3]);
      Q.forEach((c, k) => { const e = Q[(k + 1) % 4], m = uni([e[1] - c[1], c[0] - e[0], 0]), N = uni(mas(mas([0, 0, 0], u, m[0]), w, m[1])), o2 = M.V.length; for (const [z, h] of [[c, -.004], [e, -.004], [e, sale], [c, sale]]) M.V.push([...en(z[0], z[1], h), ...N, 0, 0]); M.I.push([o2, o2 + 1, o2 + 2], [o2, o2 + 2, o2 + 3]); });
    }
  });
  orienta(M); E.T.malla('cromo', M, { espejo: false });
}
/** Lo que lleva la zaga además de su forma: letras, emblema, catadióptricos, tercera luz de freno y antena. Todo sale de la ficha del coche */
export function adornos(E) {
  const { F, T } = E, sale = F.tapa?.sale || 0;
  if (F.letras) nombre(E, ...F.letras); if (F.emblema) emblema(E, ...F.emblema); if (F.antena) antena(E, F.antena); if (F.freno) { const [y, z, w] = F.freno; T.bloque('piloto', 0, y, E.zr + z, w, .011, .012, { r: .004 }); }
  if (F.ojos) { const [x, y, a, b] = F.ojos; E.cortar('reflex', v => { if (v[7] > 1.2 || v[2] > 0) return 1; const q = abs(E.atras(v) - x) - a + b * .8, w = abs(v[1] - y) - b + b * .8; return Math.hypot(Math.max(q, 0), Math.max(w, 0)) + Math.min(Math.max(q, w), 0) - b * .8; }, { mete: .002 - sale, fino: .012 }); }
}
/** Aleta de antena en el techo. Va con el interior: así no cuenta para medir el techo, donde se apoyan los accesorios del garaje */
export function antena(E, z, k = 'interior') { const G = []; for (let i = 0; i <= 9; i++) { const u = i / 9, Z = z - u * .150, y = E.R(Z), h = .050 * Math.sin(Math.min(1, u / .84) * 1.5708) ** 1.6 * (1 - Math.max(0, (u - .84) / .16) * .92), w = .021 * (1 - .45 * u) * Math.min(1, u * 5 + .15); G.push([[w, y - .012, Z], [w * .82, y + h * .30, Z - h * .10], [w * .42, y + h * .78, Z - h * .30], [0, y + h, Z - h * .42]]); } loft(E.T, k, G, { centro: i => [-.05, G[i][0][1] - .05, G[i][0][2]] }); }
