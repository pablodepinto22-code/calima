// La malla de cada persona, hecha por piezas: cara esculpida en una sola superficie, peinados, gorros, gafas, barbas y ropa.
// x: su izquierda, y: arriba, z: hacia donde mira. En metros, de pie y con los brazos caídos. Sin pantalla: lo usan el juego, el editor y las pruebas.
import { DIBUJO } from './estilo.js';
import { BufferAttribute, BufferGeometry, Euler, Matrix4, Vector3 } from './three.min.js';

export const lin = h => [1, 3, 5].map(k => (parseInt(h.slice(k, k + 2), 16) / 255) ** 2.2);
const osc = (c, k) => c.map(v => v * k), mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const sua = (a, b, x) => { const t = acotar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, pot = (v, e) => Math.sign(v) * Math.abs(v) ** e, gau = (x, s) => Math.exp(-.5 * (x / s) ** 2);
const TAU = Math.PI * 2, PI = Math.PI;

// --- Huesos -------------------------------------------------------------------------
export const HUESOS = ['CADERA', 'PECHO', 'CABEZA', 'BRAZO_I', 'BRAZO_D', 'ANTE_I', 'ANTE_D', 'OJOS', 'PARPADO', 'CEJA_I', 'CEJA_D', 'BOCA', 'LABIO_S', 'LABIO_I', 'DEDO', 'TELA', 'YEMA'];
export const H = Object.fromEntries(HUESOS.map((k, i) => [k, i]));
export const HOMBRO = [.186, 1.372], CODO = -.262, NUCA = 1.452, CINTURA = 1.0, CY = .205, OJO_Y = CY + .018, OJO_X = .0605;
const NEGRO = lin('#17131f'), DIENTES = lin('#fff6e6'), METAL = lin('#c4ccd4'), ORO = lin('#ffc21a'); // colores de siempre

// --- Piezas -------------------------------------------------------------------------
// o.en: origen de la pieza, en el cuerpo. o.h: hueso que la mueve. o.mezcla(x, y, z): [otro hueso, cuánto], para que hombros, codos y cintura se doblen sin partirse
const nuevo = () => ({ p: [], n: [], c: [], h: [], i: [], q: [], en: [0, 0, 0], hueso: 0, mezcla: null, tintas: new Map(), junta: null, brillo: 0 });
// Cada color es una pieza distinta para la tinta: donde se juntan dos, hay línea. junta: todo lo que venga cuenta como la misma pieza, tenga el color que tenga
const pieza_ = (o, c) => { const k = o.junta ?? c.map(v => Math.round(v * 200)).join(); let n = o.tintas.get(k); if (n === undefined) o.tintas.set(k, n = (o.tintas.size * 7 % 32 + 1) / 33); return n; };
const como = (o, junta, brillo = o.brillo) => { o.junta = junta; o.brillo = brillo; return o; };
const con = (o, hueso, en, mezcla = null) => { o.hueso = hueso; o.en = en; o.mezcla = mezcla; return o; };
const cruce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Superficie f(u, v). Cerrada en u salvo que se diga. Las normales salen de la propia malla */
function piel(o, nu, nv, f, color, { abierta = false, fijo = false } = {}) {
  if (o.fino < 1) { if (nu > 6) nu = Math.max(6, Math.round(nu * o.fino)); if (!fijo && nv > 4) nv = Math.max(4, Math.round(nv * o.fino)); } // versión ligera, para quien está lejos
  const b = o.p.length / 3, W = nu + 1, P = [], N = Array.from({ length: W * (nv + 1) }, () => [0, 0, 0]), T = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(!abierta && i === nu ? 0 : i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; T.push([a, a + 1, a + W + 1], [a, a + W + 1, a + W]); }
  for (const [a, d, e] of T) { const A = P[a], q = cruce(P[d].map((v, k) => v - A[k]), P[e].map((v, k) => v - A[k])); for (const v of [a, d, e]) for (let k = 0; k < 3; k++) N[v][k] += q[k]; }
  if (!abierta) for (let j = 0; j <= nv; j++) { const a = N[j * W], z = N[j * W + nu]; for (let k = 0; k < 3; k++) a[k] = z[k] = a[k] + z[k]; }
  for (const j of [0, nv]) { const A = P[j * W], D = P[j * W + (nu >> 1)]; if (Math.hypot(A[0] - D[0], A[1] - D[1], A[2] - D[2]) > 1e-5) continue; const s = [0, 0, 0]; for (let i = 0; i <= nu; i++) for (let k = 0; k < 3; k++) s[k] += N[j * W + i][k]; for (let i = 0; i <= nu; i++) N[j * W + i] = s; }
  P.forEach((q, k) => {
    const n = N[k], l = Math.hypot(...n) || 1, c = typeof color === 'function' ? color(...q, k % W / nu, Math.floor(k / W) / nv) : color, x = q[0] + o.en[0], y = q[1] + o.en[1], z = q[2] + o.en[2], m = o.mezcla?.(x, y, z);
    o.p.push(x, y, z); o.n.push(n[0] / l, n[1] / l, n[2] / l); o.c.push(c[0], c[1], c[2]); o.h.push(o.hueso, m ? m[0] : o.hueso, m ? m[1] : 0); o.q.push(pieza_(o, color.una || c), o.brillo);
  });
  for (const [a, d, e] of T) o.i.push(b + a, b + d, b + e);
}
const M4 = new Matrix4(), EU = new Euler(), V3 = new Vector3();
/** Elipsoide. gx, gy, gz: giros. e: por debajo de 1, más cuadrado */
function bola(o, [x, y, z], [rx, ry, rz], color, { gx = 0, gy = 0, gz = 0, e = 1, nu = 12, nv = 8 } = {}) {
  const M = new Matrix4().makeRotationFromEuler(EU.set(gx, gy, gz, 'YXZ'));
  piel(o, nu, nv, (u, w) => { const a = u * TAU, b = (w - .5) * PI, c = Math.cos(b); V3.set(rx * pot(Math.sin(a), e) * c ** e, ry * pot(Math.sin(b), e), rz * pot(Math.cos(a), e) * c ** e).applyMatrix4(M); return [x + V3.x, y + V3.y, z + V3.z]; }, color);
}
/** Tubo por una lista de puntos [x, y, z, radio, radio z], con las puntas redondas */
function tubo(o, L, color, { nu = 10, eje = null } = {}) {
  if (!eje) { const d = [0, 1, 2].map(k => L.slice(1).reduce((s, q, i) => s + Math.abs(q[k] - L[i][k]), 0)), m = d.indexOf(Math.min(...d)); eje = [0, 1, 2].map(k => +(k === (d[0] < .6 * Math.max(...d) ? 0 : m))); } // el mismo en todo el tubo, para que no se retuerza
  const A = new Vector3(), B = new Vector3(), D = new Vector3(), U = new Vector3(), V = new Vector3(), n = L.length, punto = k => L[acotar(k, 0, n - 1)], Q = [[L[0], 0, -.8], [L[0], .62, -.6], ...L.map(q => [q, 1, 0]), [L[n - 1], .62, .6], [L[n - 1], 0, .8]];
  piel(o, nu, Q.length - 1, (u, w) => {
    const k = Math.round(w * (Q.length - 1)), [q, f, s] = Q[k], i = acotar(k - 2, 0, n - 1); A.fromArray(punto(i - 1)); B.fromArray(punto(i + 1)); D.subVectors(B, A).normalize(); U.fromArray(eje); V.crossVectors(D, U).normalize(); U.crossVectors(V, D).normalize();
    const a = u * TAU, r = q[3], r2 = q[4] ?? r, c = Math.cos(a) * r * f, d = Math.sin(a) * r2 * f, g = Math.min(r, r2); return [q[0] + U.x * c + V.x * d + D.x * s * g, q[1] + U.y * c + V.y * d + D.y * s * g, q[2] + U.z * c + V.z * d + D.z * s * g];
  }, color, { fijo: true });
}
/** Una curva suave por los puntos que se le den: mechones, cables, trenzas */
function curva(L, pasos = 4) { L = L.map(q => [q[0], q[1], q[2], q[3], q[4] ?? q[3]]); const R = [], g = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), P = k => L[acotar(k, 0, L.length - 1)]; for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < pasos; j++) R.push(L[i].map((_, k) => g(P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k], j / pasos))); R.push([...L[L.length - 1]]); return R; }
/** Torno de sección ovalada: perfil [y, rx, rz, z]. abre: hueco delante, en radianes */
function torno(o, L, color, { nu = 32, abre = null, e = .86 } = {}) {
  piel(o, nu, L.length - 1, (u, w) => { const k = Math.round(w * (L.length - 1)), [y, rx, rz, z = 0] = L[k], g = abre ? typeof abre === 'function' ? abre(w) : abre : 0, q = (u - .5) * TAU, a = abre ? PI + (u - .5) * 2 * (PI - g) : q - .35 * Math.sin(q); return [rx * pot(Math.sin(a), e), y, z + rz * pot(Math.cos(a), e)]; }, color, { fijo: true, abierta: !!abre });
}
/** Anillos de más justo donde cambia el color, para que el corte salga limpio */
const cortes = (L, ys) => { const R = []; L.forEach((q, i) => { const s = L[i + 1]; R.push(q); if (!s) return; for (const y of [...ys].sort((a, b) => a - b)) for (const v of [y - .0012, y + .0012]) if (v > q[0] + .0004 && v < s[0] - .0004) { const k = (v - q[0]) / (s[0] - q[0]); R.push([v, ...[1, 2, 3].map(j => (q[j] || 0) + ((s[j] || 0) - (q[j] || 0)) * k)]); } }); return R; };
const aro = (o, [x, y, z], r, g, c, { gy = 0, gx = 0, arco = TAU, desde = 0, nu = 7, n = 20 } = {}) => { const M = M4.makeRotationFromEuler(EU.set(gx, gy, 0, 'YXZ')).clone(), v = new Vector3(), L = []; for (let k = 0; k <= n; k++) { const a = desde + arco * k / n; v.set(Math.sin(a) * r, Math.cos(a) * r, 0).applyMatrix4(M); L.push([x + v.x, y + v.y, z + v.z, g]); } tubo(o, L, c, { nu, eje: v.set(0, 0, 1).applyMatrix4(M).toArray() }); };

// --- La cabeza ----------------------------------------------------------------------
/** Punto de la cabeza lisa en una dirección. s: cuánto sobresale. De aquí cuelga lo que se pone encima */
function craneo(G) {
  const rx = .150 * (G.cara || 1), ry = .186, rz = .162, m = G.mandibula ?? .3, qu = G.quijada ?? .5;
  // De los pómulos para arriba, un huevo. Para abajo, la mandíbula: baja recta hasta el ángulo, gira y acaba en un mentón con su ancho
  return (a, b, s = 1, e = .94) => { const c = Math.cos(b), dy = Math.sin(b), baja = sua(.10, -.95, dy), abajo = sua(.15, -.55, dy), ex = e - .42 * abajo, ladoA = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), f = c ** ex, an = f * (1 - (m - .06) * baja) + .055 * qu * gau(ladoA - 1.25, .42) * gau(dy + .52, .20), nuca = sua(1.5, 2.4, ladoA) * abajo;
    return [rx * s * pot(Math.sin(a), e) * an, CY + ry * s * pot(dy, e) - .006 * baja, (rz * s * pot(Math.cos(a), e) * (f - .26 * nuca * f)) * (1 - .20 * baja) + .018 * baja]; };
}
/** La cara, con su relieve: cuencas, cejas, nariz, pómulos, labios y mentón, en metros hacia fuera */
function relieve(G) {
  const nz = G.nariz || 1, an = G.nariz2 || 1, po = G.pomulos ?? 1, me = G.menton ?? 1, ca = G.mofletes ?? 0;
  return (x, h) => { const X = Math.abs(x), puente = gau(x, .0105 * an) * sua(.052, .010, h) * sua(-.062, -.040, h);
    return -.016 * gau(X - OJO_X, .033) * gau(h - .018, .025) + .0065 * gau(X - .048, .036) * gau(h - .058, .013) + (.012 + .010 * sua(.03, -.03, h)) * nz * puente + .019 * nz * gau(x, .0155 * an) * gau(h + .034, .0145) + .0085 * nz * gau(X - .0175 * an, .0085) * gau(h + .043, .0095)
      + .0038 * po * gau(X - .088, .030) * gau(h + .024, .026) - .0016 * po * gau(X - .080, .026) * gau(h + .084, .030) + .010 * ca * gau(X - .070, .034) * gau(h + .066, .032) + .0065 * gau(x, .032) * gau(h + .092, .018) - .0035 * gau(x, .030) * gau(h + .122, .010) + .0105 * me * gau(x, .028) * gau(h + .152, .019); };
}
/* más puntos donde está la cara */ const DENSO = q => q - .58 * Math.sin(q), BAJO = q => q - .25 * Math.sin(2 * q); // más puntos donde está la cara
/** La cabeza, algo mayor de lo que tocaría: así se lee el gesto en una tarjeta pequeña */
function agrandar(o, k) { const e = v => { v[0] *= k; v[1] = NUCA + (v[1] - NUCA) * k; v[2] *= k; }; for (let i = 0; i < o.p.length; i += 3) { const v = [o.p[i], o.p[i + 1], o.p[i + 2]]; e(v); [o.p[i], o.p[i + 1], o.p[i + 2]] = v; } for (const v of [o.boca, o.ejeOjos, ...o.cejas]) e(v); }
function cabeza(o, G) {
  const C = craneo(G), R = relieve(G), P = lin(G.piel), S = osc(P, .60), O = con(o, H.CABEZA, [0, NUCA, 0]); if (G.gorro?.[0] === 'casco') return casco(O, G, C);
  const cara = (a, b) => { const q = C(a, b), h = q[1] - CY, f = sua(.02, .07, q[2]), d = f ? R(q[0], h) * f : 0, l = Math.hypot(q[0], q[2]) || 1; return [q[0] + q[0] / l * d * .35, q[1], q[2] + d]; };
  const labio = lin(G.labio || '#8a4a3a'), sombra = G.sombraOjos && lin(G.sombraOjos), rubor = mez(P, lin('#d9503c'), .5), barbaC = G.barba && lin(G.barba[1]), pinta = G.pintura && lin(G.pintura);
  como(O, 'cara'); piel(O, 56, 40, (u, w) => cara(DENSO((u - .5) * TAU), BAJO((w - .5) * PI)), (x, y, z) => {
    const h = y - CY, X = Math.abs(x); let c = P; if (z < .03) return c; c = mez(c, S, .42 * gau(X - OJO_X, .026) * gau(h - .020, .017)); if (sombra) c = mez(c, sombra, .85 * gau(X - OJO_X - .004, .026) * gau(h - .034, .013)); c = mez(c, rubor, (G.rubor ?? .28) * gau(X - .082, .022) * gau(h + .036, .018)); c = mez(c, rubor, .22 * gau(x, .014) * gau(h + .034, .012));
    c = mez(c, labio, .50 * gau(x, .026) * gau(h + .094, .010)); if (barbaC && G.barba[0] === 'sombra') c = mez(c, barbaC, .55 * sua(-.030, -.062, h - X * .35 + .012) * (1 - gau(x, .030) * gau(h + .093, .008)) * sua(.012, .035, X + (h < -.10 ? .04 : 0) + (h > -.085 && X < .05 ? .03 : 0)));
    if (pinta) c = mez(c, pinta, sua(.010, .006, Math.abs(h + .012 + X * .12)) * sua(.022, .032, X) * sua(.135, .125, X)); return c;
  });
  como(O, null); const enCara = (x, h, s = 0) => { let a = Math.asin(acotar(x / (.150 * (G.cara || 1)), -.98, .98)), b = Math.asin(acotar(h / .186, -.98, .98)); for (let k = 0; k < 6; k++) { const q = C(a, b); a += (x - q[0]) / .15; b += (h + CY - q[1]) / .186; } const q = cara(a, b); return [x, h + CY, q[2] + s]; };
  // Orejas
  como(O, 'cara'); for (const l of [-1, 1]) { const q = C(l * 1.60, -.02); bola(O, [q[0] + l * .004, q[1], q[2] - .004], [.014, .036, .025], P, { nu: 12, nv: 10, gy: l * .25, gx: -.12 }); bola(O, [q[0] + l * .013, q[1] + .003, q[2] + .001], [.006, .022, .014], S, { nu: 8, nv: 6, gy: l * .25, gx: -.12 }); }
  como(O, null); ojos(o, G, enCara); boca(o, G, enCara); con(o, H.CABEZA, [0, NUCA, 0]);
  for (const l of [-1, 1]) bola(O, enCara(l * .0085, -.0475, -.0012), [.0042, .0026, .003], osc(P, .34), { nu: 8, nv: 5 }); // orificios de la nariz
  como(O, 'cara'); for (const m of G.marcas || []) MARCAS[m]?.(O, enCara, C, P); como(O, ['bob', 'flequillo', 'melena', 'coleta'].includes(G.pelo?.[0]) ? 'pelo' : null, .5); O.tapado = !!G.gorro && !['cinta', 'cascos'].includes(G.gorro[0]); (PELOS[G.pelo?.[0]] || PELOS.calvo)(O, C, lin(G.pelo?.[1] || '#2a1a14'), lin(G.pelo?.[2] || G.pelo?.[1] || '#2a1a14'), { gorro: O.tapado, enCara }); O.tapado = false; como(O, null, 0);
  if (G.barba) BARBAS[G.barba[0]]?.(O, C, barbaC, enCara); if (G.gorro) GORROS[G.gorro[0]]?.(O, C, lin(G.gorro[1]), lin(G.gorro[2] || '#17131f')); if (G.gafas) GAFAS[G.gafas[0]]?.(O, enCara, lin(G.gafas[1] || '#17131f'), G); if (G.pendiente) PENDIENTES[G.pendiente]?.(O, C);
}
function ojos(o, G, enCara) { // cada parte se distingue por su color, así que la tinta las perfila sola
  const P = lin(G.piel), iris = lin(G.ojos || '#3b2a1a'), r = .0415 * (G.ojo || 1) * (DIBUJO ? 1 : .86), Z = enCara(OJO_X, .018)[2] - r + .0105, eje = [0, NUCA + OJO_Y, Z], parpado = G.sombraOjos ? mez(osc(P, .74), lin(G.sombraOjos), .7) : osc(P, .74), ceja = lin(G.cejas || '#2a1a14'), g = G.gordaCeja || 1; o.ejeOjos = eje;
  // Párpado: media cáscara alrededor del ojo que gira sobre un eje horizontal
  const tapa = (l, e0, e1, R, c) => piel(o, 18, 8, (u, w) => { const x = (u - .5) * 2.9, t = e0 + (e1 - e0) * w, k = Math.cos(x); return [l * OJO_X + R * Math.sin(x), R * k * Math.sin(t), R * k * Math.cos(t)]; }, c, { abierta: true });
  for (const l of [-1, 1]) {
    con(o, H.CABEZA, eje); bola(o, [l * OJO_X, 0, 0], [r, r, r], DIENTES, { nu: 18, nv: 12 }); como(o, 'cara'); tapa(l, -1.9, -.50, r * 1.05, osc(P, .84)); como(o, null);
    con(o, H.OJOS, eje); const x = l * (OJO_X - .0035); bola(o, [x, 0, r * .885], [r * .60, r * .62, r * .16], osc(iris, .45), { nu: 16, nv: 6 }); bola(o, [x, 0, r * .905], [r * .51, r * .53, r * .165], iris, { nu: 16, nv: 6 }); bola(o, [x, 0, r * .93], [r * .24, r * .26, r * .165], NEGRO, { nu: 12, nv: 6 }); bola(o, [x + r * .18, r * .20, r * 1.045], [r * .105, r * .115, r * .06], [1.7, 1.7, 1.7], { nu: 8, nv: 5 });
    con(o, H.PARPADO, eje); tapa(l, .52, 2.3, r * 1.075, parpado); const L = []; for (let k = 0; k <= 10; k++) { const a = (k / 10 - .5) * 2.5, q = Math.cos(a), R = r * 1.085; L.push([l * OJO_X + R * Math.sin(a), R * q * Math.sin(.52), R * q * Math.cos(.52), (G.pestanas ? .0044 : .0030) * (.45 + .55 * q)]); } tubo(o, L, NEGRO, { nu: 6, eje: [0, 1, 0] }); if (G.pestanas) for (const [a, s] of [[.95, .011], [1.18, .012]]) { const R = r * 1.085, x0 = l * OJO_X + l * R * Math.sin(a), y0 = R * Math.cos(a) * Math.sin(.52), z0 = R * Math.cos(a) * Math.cos(.52); tubo(o, [[x0, y0, z0, .0022], [x0 + l * s, y0 + s * .75, z0 - .002, .0007]], NEGRO, { nu: 5 }); }
    // Cejas: siguen la frente y giran sobre su centro
    const c = enCara(l * .052, .062, .003), Q = [-.030, -.016, 0, .016, .031].map((d, k) => { const q = enCara(l * (.052 + d), .062 + [-.0035, .001, .0045, .0045, -.001][k], .0032); return [q[0] - c[0], q[1] - c[1], q[2] - c[2], [.0062, .0088, .0092, .0072, .0028][k] * g, .0044]; }), en = [c[0], NUCA + c[1], c[2]]; o.cejas[l > 0 ? 0 : 1] = en; con(o, l > 0 ? H.CEJA_I : H.CEJA_D, en); tubo(o, curva(Q, 3), ceja, { nu: 8, eje: [0, 1, 0] });
  }
}
// La boca: hueco, dientes y lengua se estiran al abrirla; cada labio va por su lado y conserva su grosor
const BOCA_A = .042, BOCA_H = .021;
function boca(o, G, enCara) {
  const q = enCara(0, -.094), en = [0, NUCA + q[1], q[2] - .0015], L = lin(G.labio || '#8a4a3a'), hondo = x => -4.2 * x * x, parche = (y0, y1, z, c, w = 1) => piel(o, 14, 4, (u, v) => { const x = (u - .5) * 2 * BOCA_A * w, k = 1 - (x / BOCA_A) ** 2; return [x, k * (y0 + (y1 - y0) * v), hondo(x) + z]; }, c, { abierta: true }); o.boca = en;
  con(o, H.BOCA, en); parche(-BOCA_H, BOCA_H, .0012, lin('#3a0d14')); parche(BOCA_H * .28, BOCA_H * .98, .0022, DIENTES, .84); parche(-BOCA_H * .95, -BOCA_H * .42, .0020, lin('#c24a52'), .66);
  for (const [h, g] of [[H.LABIO_S, .0030], [H.LABIO_I, .0036]]) { con(o, h, en); const l = []; for (let k = 0; k <= 12; k++) { const x = (k / 12 - .5) * 2 * BOCA_A * .99, w = 1 - (x / (BOCA_A * .99)) ** 2; l.push([x, 0, hondo(x) + .0026 - .0130 * (1 - w) ** 2, (.0020 + g * w) * (G.labios || 1), .0032]); } tubo(o, l, h === H.LABIO_S ? osc(L, .86) : L, { nu: 7, eje: [0, 1, 0] }); }
}

// --- Pelo ---------------------------------------------------------------------------
/** Cáscara sobre la cabeza que se mete dentro por debajo de su línea. raya(a): altura de la línea según el ángulo; bulto(a, b): cuánto abulta */
const casquete = (o, C, color, raya, bulto = () => 1.08, nu = 48, nv = 30) => piel(o, nu, nv, (u, w) => { const q = (u - .5) * TAU, a = q - .4 * Math.sin(q), b = (w - .5) * PI, r = raya(a), f = sua(r - .07, r + .06, b); return C(a, b, .90 + (bulto(a, b) - .90) * f); }, color);
const frente = (alta, sien, nuca) => a => { const q = Math.abs(a); return alta + (sien - alta) * sua(.55, 1.12, q) + (nuca - sien) * sua(1.45, 2.0, q); }; // línea del pelo: frente, patilla y nuca
const mechon = (o, C, L, c, nu = 9) => tubo(o, curva(L.map(([a, b, s, r, r2]) => { /* bajo una gorra, el pelo no la atraviesa */ const t = o.tapado ? sua(.10, .45, b > PI / 2 ? PI - b : b) : 0; return [...C(a, b, s + (.98 - s) * t), r * (1 - .5 * t), (r2 ?? r) * (1 - .5 * t)]; }), 4), c, { nu });
const una = (f, c) => Object.assign(f, { una: c }); // varios tonos, pero la misma pieza
const veta = (a, b, n = 9) => una((x, y, z) => Math.sin(Math.atan2(x, z) * n + y * 14) > .35 ? b : a, a);
export const PELOS = {
  calvo() {},
  rapado: (o, C, A) => casquete(o, C, A, frente(.56, .02, -.45), () => 1.016),
  corto(o, C, A, B, q) { /* los lados cortos y arriba peinado hacia atrás */ casquete(o, C, osc(A, .72), frente(.58, -.05, -.50), (a, b) => 1.022 + .055 * sua(.35, .8, b)); if (q.gorro) return; for (let k = 0; k < 8; k++) { const x = -.088 + k * .0252, s = Math.sin(k * 2.1), q0 = C(x * 7.2, .60, 1.0); tubo(o, curva([[q0[0], q0[1] - .004, q0[2] - .010, .014, .010], [x * 1.04, q0[1] + .044 + .006 * s, q0[2] + .010, .021, .019], [x * .98 + .008, CY + .192 + .008 * s - x * x * 3, .070, .025, .021], [x * .92 + .012, CY + .200 + .004 * s - x * x * 3.4, -.010, .024, .019], [x * .84 + .010, CY + .172 - x * x * 3, -.090, .011, .008]], 4), k % 3 === 1 ? B : k % 2 ? A : osc(A, .84), { nu: 9, eje: [1, 0, 0] }); } },
  rizado(o, C, A, B, q) { casquete(o, C, A, frente(.55, .02, -.45), () => 1.06); if (q.gorro) return; for (let k = 0; k < 64; k++) { const h = 1 - (k + .5) / 64 * 1.05, b = Math.asin(acotar(h, -1, 1)), a = k * 2.39996, d = Math.atan2(Math.sin(a), Math.cos(a)); if (b < frente(.62, .20, -.30)(d)) continue; const r = (.030 + (k * 7 % 5) * .0028) * (DIBUJO ? 1 : .82); bola(o, C(d, b, 1.12), [r, r, r], k % 3 ? A : osc(A, 1.7), { nu: 8, nv: 6 }); } },
  afro(o, C, A, B, q) { casquete(o, C, A, frente(.52, .02, -.55), (a, b) => q.gorro ? 1.10 : 1.36 + .02 * Math.sin(a * 13) * Math.sin(b * 11) - .16 * sua(1.0, .5, b) * sua(1.1, .5, Math.abs(a)) - .10 * sua(-.1, -.7, b), 56, 36); },
  trenzas(o, C, A, B) { casquete(o, C, osc(A, .8), frente(.56, .02, -.50), () => 1.012); for (let k = 0; k < 7; k++) { const a = -.95 + k * .3167, L = []; for (let j = 0; j <= 7; j++) { const t = j / 7, b = .58 + t * 1.9 - Math.abs(a) * .28 * (1 - t); L.push([...C(b > PI / 2 ? PI - a * (1 - t * .3) * -1 : a, b > PI / 2 ? PI - b : b, 1.045), .0135 + (j % 2) * .0025]); } const f = L[L.length - 1]; for (let j = 1; j < 7; j++) L.push([f[0] * (1.02 + j * .03), f[1] - j * .042, f[2] - .022 - j * .003, .0135 + (j % 2) * .003]); tubo(o, L, k % 3 === 1 ? B : A, { nu: 8 }); } },
  coleta(o, C, A, B) { casquete(o, C, veta(A, osc(A, 1.45), 13), frente(.60, -.02, -.42), (a, b) => 1.045 + .035 * sua(.5, 1.3, b)); tubo(o, curva([[0, CY + .125, -.135, .030], [0, CY + .150, -.195, .044], [0, CY + .070, -.255, .056, .046], [.01, CY - .070, -.262, .052, .042], [.02, CY - .200, -.225, .036, .030], [.03, CY - .280, -.205, .008]], 4), A, { nu: 12 }); tubo(o, curva([[.02, CY + .150, -.190, .020], [.040, CY + .070, -.268, .030], [.045, CY - .080, -.272, .028], [.04, CY - .235, -.222, .009]], 4), B, { nu: 9 }); aro(o, [0, CY + .140, -.168], .030, .012, NEGRO, { gx: .75, n: 14 }); mechon(o, C, [[.22, .98, 1.05, .016], [.58, .72, 1.10, .024, .016], [.98, .28, 1.12, .022, .014], [1.12, -.16, 1.08, .006]], B); mechon(o, C, [[-.18, .98, 1.05, .014], [-.60, .70, 1.09, .020, .014], [-1.0, .30, 1.10, .016, .012], [-1.14, -.02, 1.07, .005]], A); },
  mono(o, C, A, B, q) { casquete(o, C, veta(A, osc(A, .82), 11), frente(.60, .02, -.42), (a, b) => 1.045 + .02 * sua(.4, 1.1, b)); if (q.gorro) { bola(o, [0, CY - .02, -.19], [.052, .048, .044], A, { nu: 14, nv: 10 }); return; } bola(o, [0, CY + .215, -.055], [.066, .058, .064], veta(A, osc(A, .82), 7), { nu: 18, nv: 12 }); aro(o, [0, CY + .178, -.045], .040, .011, B, { gx: 1.35, n: 16 }); for (const l of [-1, 1]) mechon(o, C, [[l * .95, .52, 1.05, .010], [l * 1.14, .22, 1.09, .012, .008], [l * 1.14, -.10, 1.08, .003]], A); },
  melena(o, C, A, B) { const f = veta(A, osc(A, .78), 15); casquete(o, C, f, a => frente(.60, -.10, -1.4)(a), (a, b) => 1.075 + .05 * sua(.4, 1.2, b)); torno(o, [[CY - .30, .02, .02, -.10], [CY - .295, .135, .060, -.095], [CY - .20, .162, .088, -.075], [CY - .06, .168, .118, -.052], [CY + .06, .160, .140, -.030], [CY + .13, .10, .09, -.02]], f, { nu: 36, e: .95 }); for (const l of [-1, 1]) { mechon(o, C, [[l * .06, 1.08, 1.05, .018], [l * .52, .82, 1.13, .034, .022], [l * 1.0, .38, 1.17, .034, .022], [l * 1.18, -.18, 1.16, .030, .020], [l * 1.12, -.80, 1.22, .008]], l > 0 ? B : A, 10); } },
  bob(o, C, A, B) { const f = veta(A, osc(A, .86), 9); casquete(o, C, f, a => a < 0 ? frente(.50, -.42, -.62)(a) : frente(.72, -.30, -.62)(a), (a, b) => 1.085 + .075 * sua(.2, -.55, b) * sua(.7, 1.3, Math.abs(a)) + .03 * sua(.6, 1.2, b)); for (let k = 0; k < 5; k++) mechon(o, C, [[.42 - k * .05, 1.02, 1.05, .018], [.02 - k * .13, .90 - k * .02, 1.15, .038, .022], [-.42 - k * .13, .62 - k * .04, 1.18, .036, .020], [-.86 - k * .09, .10 - k * .06, 1.17, .028, .018], [-1.02 - k * .08, -.52 - k * .03, 1.18, .007]], k % 2 ? osc(A, .86) : A, 10); for (let k = 0; k < 3; k++) mechon(o, C, [[.46 + k * .05, 1.02, 1.05, .016], [.82 + k * .1, .72, 1.13, .032, .020], [1.10 + k * .1, .20, 1.16, .028, .018], [1.12 + k * .1, -.48, 1.17, .007]], k % 2 ? B : A, 10); },
  cresta(o, C, A, B) { casquete(o, C, osc(mez(A, NEGRO, .5), .9), frente(.56, .02, -.45), () => 1.012); for (let k = 0; k < 11; k++) { const b = .62 + k * .185, at = b > PI / 2, q = C(at ? PI : 0, at ? PI - b : b, 1.0), n = [0, q[1] - CY, q[2]], l = Math.hypot(...n), h = .085 * Math.sin((k + 1.2) / 12.5 * PI) + .022, p = s => [0, q[1] + n[1] / l * h * s, q[2] + n[2] / l * h * s - h * s * s * .35]; tubo(o, [[...p(-.15), .020, .026], [...p(.35), .017, .030], [...p(.75), .011, .022], [...p(1.1), .002, .004]], k % 2 ? B : A, { nu: 9 }); } },
  flequillo(o, C, A, B) { casquete(o, C, A, frente(.60, -.20, -.70), (a, b) => 1.055 + .05 * sua(.3, 1.1, b)); for (let k = 0; k < 7; k++) mechon(o, C, [[-.75 + k * .09, 1.16 - k * .02, 1.05, .022], [-.34 + k * .11, .98, 1.14, .036, .024], [.12 + k * .13, .72 - k * .03, 1.19, .034, .022], [.44 + k * .13, .36 - k * .035, 1.16, .010]], k % 3 === 1 ? B : k % 2 ? A : osc(A, .84), 10); for (const l of [-1, 1]) mechon(o, C, [[l * 1.0, .55, 1.05, .018], [l * 1.18, .12, 1.10, .022, .014], [l * 1.16, -.34, 1.09, .006]], A); },
  rastas(o, C, A, B) { casquete(o, C, A, frente(.58, .02, -.50), (a, b) => 1.05 + .03 * Math.sin(a * 12)); for (let k = 0; k < 22; k++) { const a = .95 + k / 21 * (TAU - 1.9), v = Math.sin(k * 5.3), q = C(a, .30 + .22 * Math.sin(k * 2.7), 1.06), l = .30 + .07 * v, s = Math.sin(a), z = Math.cos(a); tubo(o, curva([[q[0], q[1], q[2], .014], [q[0] + s * .030, q[1] - l * .30, q[2] + z * .026, .0165], [q[0] + s * .030, q[1] - l * .66, q[2] + z * .020 - .008, .0155], [q[0] + s * .016, q[1] - l, q[2] + z * .008 - .012, .010]], 3), k % 4 === 1 ? B : A, { nu: 7 }); } },
};

// --- Barbas, marcas, gorros, gafas y pendientes --------------------------------------
const vello = (o, C, c, linea, grosor) => piel(o, 48, 28, (u, w) => { const q = (u - .5) * TAU, a = q - .5 * Math.sin(q), d = Math.abs(a), b = -1.42 + w * 1.75, hueco = 1 - sua(.40, .24, d) * sua(-.74, -.62, b) * sua(-.36, -.44, b), f = sua(linea(d) + .10, linea(d) - .16, b) * sua(1.80, 1.48, d) * hueco; return C(a, b, .93 + (grosor(d, b) - .93) * f); }, c);
const bigote = (o, enCara, c, g = 1, cae = .006) => { for (const l of [-1, 1]) tubo(o, curva([[...enCara(l * .003, -.066, .006), .0085 * g, .009], [...enCara(l * .018, -.066, .007), .0110 * g, .010], [...enCara(l * .036, -.070 - cae, .006), .0085 * g, .008], [...enCara(l * .052, -.068 - cae * .4, .005), .0020]], 4), c, { nu: 9, eje: [0, 1, 0] }); };
const BARBAS = {
  bigote: (o, C, c, E) => bigote(o, E, c, 1.05), mostacho: (o, C, c, E) => { bigote(o, E, c, 1.55, .012); },
  perilla: (o, C, c, E) => { bigote(o, E, c, .7, .010); tubo(o, curva([[...E(0, -.122, .002), .012, .006], [...E(0, -.148, .006), .022, .012], [0, CY - .186, E(0, -.150)[2] - .004, .013, .012], [0, CY - .206, E(0, -.150)[2] - .014, .003]], 4), c, { nu: 12, eje: [1, 0, 0] }); },
  barba: (o, C, c, E) => { vello(o, C, c, d => -.44 + .62 * sua(.42, 1.25, d), (d, b) => 1.075 + .05 * sua(-.5, -1.1, b)); bigote(o, E, c, 1.1); },
  larga: (o, C, c, E) => { vello(o, C, c, d => -.44 + .66 * sua(.42, 1.25, d), (d, b) => 1.12 + .22 * sua(-.55, -1.25, b)); bigote(o, E, c, 1.35, .010); },
};
const MARCAS = {
  cicatriz(o, E, C, P) { tubo(o, [[.040, .094], [.050, .074], [.0555, .052], [.064, -.016], [.071, -.040]].map(([x, h], k) => [...E(x, h, .0008), [.0016, .0034, .0036, .0034, .0014][k], .0028]), mez(P, lin('#ffd9cc'), .75), { nu: 6 }); },
  pecas(o, E, C, P) { for (const [x, h] of [[.030, -.018], [.044, -.030], [.060, -.022], [.052, -.012], [.072, -.034], [.036, -.036], [.010, -.012]]) for (const l of [-1, 1]) bola(o, E(l * x, h, .0002), [.0030, .0030, .0014], osc(P, .52), { nu: 7, nv: 4 }); },
  tizne(o, E) { const c = lin('#2c2a30'); tubo(o, curva([[...E(-.086, -.016, .0004), .004, .0022], [...E(-.070, -.032, .0006), .0075, .0024], [...E(-.052, -.044, .0004), .003, .002]], 4), c, { nu: 7 }); tubo(o, curva([[...E(.040, .104, .0004), .003, .002], [...E(.064, .096, .0006), .006, .0024], [...E(.084, .078, .0004), .002, .002]], 4), c, { nu: 7 }); },
  tirita(o, E) { const c = lin('#f0c9a0'); tubo(o, curva([[...E(-.020, .004, .001), .0075, .0022], [...E(0, .006, .0016), .008, .0024], [...E(.020, .004, .001), .0075, .0022]], 4), c, { nu: 8, eje: [0, 1, 0] }); },
};
const visera = (o, C, c, g = 1) => piel(o, 26, 10, (u, w) => { const x = (u - .5) * 2, b = .60, a = x * .95, q = C(a, b, 1.10), s = Math.sin(w * TAU), r = .5 - .5 * Math.cos(w * PI * 2), k = (1 - x * x * .72) * .100 * g; return [q[0], q[1] - .010 - .006 * s - r * k * .30, q[2] - .012 + r * k]; }, c, { abierta: true });
const GORROS = {
  casco() {},
  beanie(o, C, A, B) { casquete(o, C, una((x, y, z) => Math.sin(Math.atan2(x, z) * 30) > .2 ? A : osc(A, .86), A), a => .44 - .30 * sua(1.0, 2.2, Math.abs(a)), (a, b) => 1.13 + .06 * sua(.8, 1.5, b)); const L = []; for (let k = 0; k <= 30; k++) { const a = k / 30 * TAU, d = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); L.push([...C(Math.atan2(Math.sin(a), Math.cos(a)), .46 - .30 * sua(1.0, 2.2, d), 1.13), .024, .013]); } tubo(o, L, B, { nu: 9, eje: [0, 1, 0] }); },
  gorra(o, C, A, B) { casquete(o, C, A, a => .58 - .30 * sua(.9, 2.2, Math.abs(a)), (a, b) => 1.11 + .04 * sua(.7, 1.4, b)); visera(o, C, B); bola(o, [0, CY + .222, -.004], [.012, .008, .012], B, { nu: 8, nv: 5 }); },
  atras(o, C, A, B) { casquete(o, C, A, a => .50 - .10 * sua(1.0, 2.2, Math.abs(a)), (a, b) => 1.11 + .04 * sua(.7, 1.4, b)); const G = nuevo(); G.en = [0, 0, 0]; visera(G, C, B); const b0 = o.p.length / 3; for (let k = 0; k < G.p.length; k += 3) { o.p.push(-G.p[k] + o.en[0], G.p[k + 1] - .012 + o.en[1], -G.p[k + 2] + o.en[2]); o.n.push(-G.n[k], G.n[k + 1], -G.n[k + 2]); o.c.push(G.c[k], G.c[k + 1], G.c[k + 2]); o.h.push(o.hueso, o.hueso, 0); o.q.push(pieza_(o, B), o.brillo); } for (const i of G.i) o.i.push(b0 + i); },
  marinero(o, C, A, B) { casquete(o, C, A, a => .52 - .10 * sua(1.0, 2.2, Math.abs(a)), (a, b) => 1.13 + .05 * sua(.7, 1.4, b)); const L = []; for (let k = 0; k <= 30; k++) { const a = k / 30 * TAU - PI, d = Math.abs(a); L.push([...C(a, .52 - .10 * sua(1.0, 2.2, d), 1.14), .034, .015]); } tubo(o, L, B, { nu: 9, eje: [0, 1, 0] }); },
  cinta(o, C, A, B) { const L = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * TAU - PI; L.push([...C(a, .50 - .16 * sua(1.0, 2.4, Math.abs(a)), 1.085), .018, .010]); } tubo(o, L, A, { nu: 8, eje: [0, 1, 0] }); for (const l of [-1, 1]) tubo(o, curva([[l * .008, CY + .062, -.178, .012, .006], [l * .040, CY + .010, -.205, .016, .006], [l * .058, CY - .070, -.198, .013, .005], [l * .064, CY - .120, -.190, .003]], 3), A, { nu: 7 }); },
  capucha(o, C, A) { piel(o, 44, 26, (u, w) => { const q = (u - .5) * TAU, a = q - .4 * Math.sin(q), b = (w - .5) * PI, d = Math.abs(a), borde = sua(.98, .80, d) * sua(1.02, .86, b), r = 1.26 + .05 * sua(.3, 1.2, b) + .10 * sua(2.2, 3.1, d) * sua(-.6, .6, b), p = C(a, Math.max(b, -1.2), r * (1 - .42 * borde)); p[1] -= .05 * sua(-.6, -1.4, b); return p; }, A); const L = []; for (let k = 0; k <= 34; k++) { const t = k / 34 * TAU, b = .06 + .88 * Math.cos(t), a = .92 * Math.sin(t); if (b < -.80) continue; L.push([...C(a, b, 1.25), o.borde || .0145]); } const c = L.length >> 1; let s = 0; for (let k = 1; k < L.length; k++) if (L[k][1] < L[k - 1][1] - .03 || Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1]) > .09) s = k; tubo(o, s ? [...L.slice(s), ...L.slice(0, s)] : L, osc(A, .62), { nu: 8, eje: [0, 0, 1] }); return c; },
  cascos(o, C, A, B) { aro(o, [0, CY + .004, -.012], .206, .012, A, { arco: 3.2, desde: -1.6, nu: 9, n: 26 }); for (const l of [-1, 1]) { bola(o, [l * .170, CY - .010, -.008], [.024, .050, .046], B, { nu: 14, nv: 10 }); bola(o, [l * .188, CY - .010, -.008], [.016, .038, .034], A, { nu: 14, nv: 8 }); } tubo(o, curva([[.180, CY - .045, .020, .0048], [.150, CY - .110, .100, .0048], [.080, CY - .118, .158, .0048], [.056, CY - .112, .170, .0085]], 4), NEGRO, { nu: 7 }); },
};
// Casco cerrado: no se le ve la cara
function casco(o, G, C) {
  const A = lin(G.gorro[1]), D = lin(G.gorro[2] || '#fff0d2'), B = osc(A, .52), K = G.cristal ? lin(G.cristal).map(v => v * 1.5) : [2.2, .62, .08];
  piel(o, 52, 36, (u, w) => { const a = DENSO((u - .5) * TAU), b = BAJO((w - .5) * PI), q = C(a, b, 1.20, .86), h = q[1] - CY; return [q[0], q[1] + .012, q[2] - .012 * gau(h - .012, .040) * sua(.04, .12, q[2]) + .020 * gau(h + .118, .036) * sua(.02, .10, q[2])]; }, (x, y) => y - CY < -.080 ? B : A); for (const l of [-1, 1]) { const L = []; for (let k = 0; k <= 16; k++) { const b = .46 + k * .125, at = b > PI / 2, q = C(at ? PI : 0, at ? PI - b : b, 1.198, .86); L.push([l * .030, q[1] + .012, q[2] * .985, .011, .004]); } tubo(o, L, D, { nu: 8, eje: [1, 0, 0] }); }
  piel(o, 34, 12, (u, w) => { const a = (u - .5) * 2.5, b = .060 + (w - .5) * .62 * (1 - .10 * a * a), q = C(a, b, 1.185 + .035 * Math.sin(w * PI), .86); return [q[0], q[1] + .012, q[2]]; }, NEGRO, { abierta: true }); for (const l of [-1, 1]) { piel(o, 16, 8, (u, w) => { const a = l * (.12 + u * .72), b = .055 + (w - .5) * .36 * (1 - .5 * (u - .3) ** 2), q = C(l > 0 ? a : l * (.12 + (1 - u) * .72), b, 1.242 + .014 * Math.sin(u * PI) * Math.sin(w * PI), .86); return [q[0], q[1] + .012, q[2]]; }, K, { abierta: true }); }
  for (let k = -2; k <= 2; k++) { const q = C(k * .13, -.46, 1.225, .86); bola(o, [q[0], q[1] + .004, q[2] + .006], [.0055, .019, .008], NEGRO, { nu: 8, nv: 6 }); } for (const l of [-1, 1]) bola(o, [l * .172 * (G.cara || 1), CY + .012, .006], [.014, .030, .030], B, { nu: 14, nv: 8 });
}
const lente = (o, E, l, c, { rx = .032, ry = .027, g = .0035, relleno = null, e = 2 } = {}) => { const L = [], z = x => E(x, .016)[2]; for (let k = 0; k <= 26; k++) { const t = k / 26 * TAU, x = l * .055 + rx * pot(Math.cos(t), 2 / e), y = CY + .016 + ry * pot(Math.sin(t), 2 / e); L.push([x, y, .172 - Math.abs(x) ** 2 * 3.2 + .004, g]); } tubo(o, L, c, { nu: 7, eje: [0, 0, 1] }); if (relleno) piel(o, 24, 5, (u, w) => { const t = -u * TAU, x = l * .055 + rx * w * pot(Math.cos(t), 2 / e), y = CY + .016 + ry * w * pot(Math.sin(t), 2 / e); return [x, y, .172 - x * x * 3.2 + .005 + .004 * (1 - w * w)]; }, (x, y) => y - CY > .020 + (x - l * .055) * .4 && y - CY < .029 + (x - l * .055) * .4 ? relleno.map(v => v * 3 + .12) : relleno); return z; };
const patillas = (o, c, x = .086) => { tubo(o, [[-.024, CY + .020, .174, .0032], [0, CY + .024, .178, .0034], [.024, CY + .020, .174, .0032]], c, { nu: 6 }); for (const l of [-1, 1]) tubo(o, [[l * x, CY + .020, .150, .0034], [l * .148, CY + .022, .085, .0034], [l * .158, CY + .014, -.005, .003]], c, { nu: 6 }); };
const GAFAS = {
  redondas: (o, E, c) => { for (const l of [-1, 1]) lente(o, E, l, c, { rx: .037, ry: .037, g: .0040 }); patillas(o, c, .092); },
  sol: (o, E, c) => { for (const l of [-1, 1]) lente(o, E, l, c, { rx: .037, ry: .027, g: .0042, relleno: [.012, .012, .02], e: 3 }); patillas(o, c, .092); },
  deporte: (o, E, c) => { piel(o, 40, 10, (u, w) => { const x = (u - .5) * .232, h = (w - .5) * .058 * (1 - 14 * x * x); return [x, CY + .018 + h + Math.abs(x) * .05, .184 - x * x * 5.4 - 6 * h * h]; }, (x, y) => y - CY > .026 ? c.map(v => v * 1.9 + .05) : c, { abierta: true }); patillas(o, NEGRO, .112); },
  frente: (o, E, c) => { for (const l of [-1, 1]) { bola(o, [l * .046, CY + .120, .132], [.044, .036, .030], NEGRO, { gx: -.62, gy: l * .30, nu: 18, nv: 10 }); bola(o, [l * .046, CY + .127, .146], [.034, .026, .026], c.map(v => v * 1.6 + .04), { gx: -.62, gy: l * .30, nu: 16, nv: 9 }); } aro(o, [0, CY + .098, -.004], .160, .0105, NEGRO, { gx: 1.30, n: 30 }); },
};
const PENDIENTES = {
  aros: (o, C) => { for (const l of [-1, 1]) { const q = C(l * 1.58, -.24, 1.10); aro(o, [q[0], q[1] - .030, q[2]], .030, .0042, ORO, { gy: .55, n: 20 }); } },
  bolitas: (o, C) => { for (const l of [-1, 1]) bola(o, C(l * 1.52, -.21, 1.09), [.0075, .0075, .0075], ORO, { nu: 9, nv: 7 }); },
  piercings: (o, C) => { for (const [b, r] of [[.14, .0055], [.05, .0055], [-.05, .006], [-.18, .0075]]) bola(o, C(-1.52, b, 1.115), [r, r, r], METAL, { nu: 8, nv: 6 }); bola(o, C(1.52, -.2, 1.09), [.0075, .0075, .0075], METAL, { nu: 8, nv: 6 }); },
};

// --- El cuerpo ----------------------------------------------------------------------
/** ropa: [tipo, color, segundo color]. Tipos: cazadora, mono, sudadera, abrigo, chaleco, camiseta */
function vestir(o, G) {
  const [tipo, r1, r2 = '#17131f'] = G.ropa, w = G.ancho || 1, g = G.gordo || 1, ta = G.talle || 1, ca = G.cadera || 1, R = lin(r1), R2 = lin(r2), F = lin(G.camiseta || '#fff0d2'), T = lin(G.pantalon || '#262433'), Z = lin(G.zapato || '#17131f'), P = lin(G.piel), oR = osc(R, .72), br = G.brazo || 1, hx = HOMBRO[0] * w, mono = tipo === 'mono', manga = !['chaleco', 'camiseta'].includes(tipo), larga = tipo === 'abrigo';
  const talle = (x, y) => [H.CADERA, sua(1.04, .90, y)], cuello = (x, y) => [H.CABEZA, sua(1.43, 1.51, y)];
  // Piernas: cada una con su rodilla, y arrugas donde el pantalón se junta con la bota
  con(o, H.CADERA, [0, 0, 0]);
  torno(o, [[.80, 0, 0], [.815, .060 * g, .070 * g], [.86, .140 * ca * g, .108 * g], [.92, .152 * ca * g, .114 * g], [.985, .142 * g * ta, .106 * g], [1.0, 0, 0]], mono ? R : T, { nu: 28 });
  for (const l of [-1, 1]) {
    const x = .080 * (.6 + .4 * w) * ca, q = l * .038, C1 = mono ? R : T, raya = mono || G.raya; tubo(o, curva([[l * x, .900, 0, .084 * g, .092 * g], [l * (x + .012), .780, .006, .088 * g, .097 * g], [l * (x + .020), .640, .014 + q * .4, .070, .078], [l * (x + .022), .540, .024 + q * .7, .061, .067], [l * (x + .022), .500, .024 + q * .7, .063, .068], [l * (x + .024), .455, .010 + q * .8, .058, .063], [l * (x + .030), .370, -.006 + q, .062, .071], [l * (x + .030), .270, -.002 + q, .054, .059], [l * (x + .030), .245, q, .060, .064], [l * (x + .030), .222, q, .055, .060], [l * (x + .030), .200, q, .066, .070], [l * (x + .030), .176, q, .064, .069]], 2), raya ? (px, py, pz) => px * l > x + .030 && Math.abs(pz - q * .8 - .004) < .024 ? R2 : C1 : C1, { nu: 18, eje: [1, 0, 0] });
    tubo(o, [[l * (x + .030), .215, q - .002, .050, .053], [l * (x + .030), .150, q - .002, .054, .058], [l * (x + .031), .075, q, .056, .064]], Z, { nu: 16, eje: [1, 0, 0] }); bola(o, [l * (x + .036), .056, q + .052], [.055, .052, .132], Z, { e: .84, gy: l * .17, nu: 22, nv: 12 }); bola(o, [l * (x + .036), .016, q + .054], [.061, .017, .141], lin(G.suela || '#fff0d2'), { e: .72, gy: l * .17, nu: 24, nv: 8 }); for (let k = 0; k < 3; k++) bola(o, [l * (x + .034), .116 - k * .012, q + .040 + k * .028], [.030, .007, .009], lin(G.suela || '#fff0d2'), { gy: l * .17, gx: .4, nu: 10, nv: 5 });
    // Bolsillo, costura y rodillera
    const cT = osc(C1, .62); tubo(o, curva([[l * (x - .010), .905, .099 * g, .0034], [l * (x + .030) * g, .880, .092 * g, .0034], [l * (x + .066) * g, .868, .058 * g, .0034]], 3), cT, { nu: 6 }); if (G.rodillera) bola(o, [l * (x + .023), .515, .086 + q * .7], [.046, .062, .018], lin(G.rodillera), { e: .6, nu: 16, nv: 10 }); if (G.cargo) bola(o, [l * (x + .094), .640, .012 + q * .4], [.014, .062, .046], osc(C1, .84), { e: .5, nu: 14, nv: 8 });
  }
  // Tronco y cuello
  con(o, H.PECHO, [0, 0, 0], talle); const pecho = G.pecho || 0, tr = [[.86, 0, 0], [.875, .140 * g * ca, .102 * g], [.93, .144 * g * ta * (.5 + .5 * ca), .108 * g], [1.02, .138 * g * ta, .106 * g, .002], [1.10, .146 * (g * ta + w) / 2, .112 * g, .004], [1.20, .164 * w, .122 * (g + 1) / 2 + pecho * .018, .010 + pecho * .008], [1.28, .178 * w, .122 + pecho * .010, .008 + pecho * .004], [1.34, .182 * w, .112, .002], [1.378, .164 * w, .098, -.004], [1.405, .126 * w, .084, -.008], [1.430, .086, .070, -.011], [1.452, .060, .058, -.012], [1.462, 0, 0, -.012]];
  torno(o, tr, F, { nu: 36 }); con(o, H.PECHO, [0, 0, 0], cuello); const cu = .060 * (G.cuello || 1); tubo(o, [[0, 1.400, -.014, cu * 1.22, cu * 1.10], [0, 1.440, -.010, cu, cu], [0, 1.485, -.004, cu * .97, cu * .97], [0, 1.545, .002, cu, cu]], osc(P, .80), { nu: 18 }); con(o, H.PECHO, [0, 0, 0], talle);
  const fuera = (s, d = .012) => tr.slice(1, -1).map(([y, a, b, z = 0]) => [y, a * s + d, b * s + d, z]), linea = (g0, L, c, r = .005) => { for (const l of [-1, 1]) tubo(o, L.map(([y, a, b, z = 0]) => [l * a * pot(Math.sin(g0), .86) * .985, y, z + b * pot(Math.cos(g0), .86) * .985, r]), c, { nu: 7, eje: [1, 0, 0] }); };
  const cinto = (d = 0) => { torno(o, [[.918, .146 * g * ca + d, .110 * g + d], [.922, .154 * g * ca + d, .117 * g + d], [.948, .152 * g * ca + d, .116 * g + d], [.952, .144 * g + d, .108 * g + d]], NEGRO, { nu: 32 }); bola(o, [0, .935, .118 * g + d], [.026, .018, .009], lin(G.hebilla || '#e8b23a'), { e: .5, nu: 14, nv: 8 }); };
  if (tipo === 'camiseta' || tipo === 'chaleco') { torno(o, fuera(1.015, .004), tipo === 'camiseta' ? R : F, { nu: 36 }); cinto(); if (tipo === 'chaleco') { const L = fuera(1.05, .012).filter(q => q[0] > .87 && q[0] < 1.40); torno(o, [[.878, .120 * g, .095 * g], ...L, [1.415, .118 * w, .088, -.006]], R, { nu: 40, abre: .44 }); linea(.47, L, R2); for (const l of [-1, 1]) bola(o, [l * .098 * w, 1.05, .118 * g], [.036, .034, .012], oR, { e: .55, gy: l * .55, nu: 14, nv: 8 }); } }
  if (['cazadora', 'sudadera', 'mono', 'abrigo'].includes(tipo)) {
    const ab = mono || tipo === 'sudadera' ? 0 : G.abre ?? .30, L = fuera(1.05, .014).filter(q => q[0] > (larga ? 1.0 : .885) && q[0] < 1.40).map(q => q[0] < 1.0 ? [q[0], Math.max(q[1], .160 * g * ca + .012), Math.max(q[2], .118 * g + .012), q[3]] : q), hb = larga ? [[.545, .222 * g * ca, .178 * g, -.012], [.56, .230 * g * ca, .186 * g, -.012], [.70, .206 * g * ca, .166 * g, -.006], [.84, .180 * g * ca, .146 * g], [.93, .168 * g * ca, .136 * g]] : mono ? [] : [[.868, .138 * g * ca, .106 * g], [.872, .166 * g * ca, .130 * g], [.905, .164 * g * ca, .129 * g]];
    const FR = mono ? [1.235, 1.30] : tipo === 'cazadora' ? [.912, 1.30] : tipo === 'sudadera' ? [.912] : [], franja = mono ? (x, y) => y > 1.235 && y < 1.30 ? R2 : R : tipo === 'cazadora' ? (x, y) => y < .912 ? R2 : y > 1.30 && G.canesu ? R2 : R : tipo === 'sudadera' ? (x, y) => y < .912 ? oR : R : R;
    torno(o, cortes([...hb, ...L, [1.412, .118 * w, .092, -.008], [1.432, .086, .078, -.012]], FR), franja, { nu: 44, abre: ab || null }); if (mono) cinto(.021); if (ab) { cinto(); linea(ab + .02, [...hb.slice(1), ...L], R2, .0048); }
    if (mono) { tubo(o, L.map(([y, a, b, z = 0]) => [0, y, z + b + .001, .0045]), METAL, { nu: 6, eje: [1, 0, 0] }); bola(o, [-.066 * w, 1.335, .118], [.028, .014, .006], F, { e: .4, gy: -.35, gx: -.25, nu: 12, nv: 6 }); }
    const en = (a, y, d) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < y) i++; const p = L[i], q = L[i + 1], k = acotar((y - p[0]) / (q[0] - p[0]), 0, 1), v = j => (p[j] || 0) + ((q[j] || 0) - (p[j] || 0)) * k; return [(v(1) + d) * pot(Math.sin(a), .86), y, v(3) + (v(2) + d) * pot(Math.cos(a), .86)]; };
    if (ab && (larga || G.vuelta)) for (const l of [-1, 1]) { const c = lin(G.vuelta || G.solapa || r2), y0 = larga ? 1.10 : 1.17, y1 = 1.394, an = v => .04 + .50 * sua(0, .70, v) - .20 * sua(.74, .80, v); piel(o, 8, 16, (u, v) => { const b = an(v), a = l > 0 ? ab - .03 + u * b : -ab + .03 - b + u * b, h = l > 0 ? u : 1 - u; return en(a, y0 + (y1 - y0) * v, .005 + .013 * Math.sqrt(Math.max(0, 1 - h * h))); }, c, { abierta: true, fijo: true }); }
    if (G.botones) for (let k = 0; k < 3; k++) for (const l of G.botones === 2 ? [-1, 1] : [1]) bola(o, en(l * (ab + .13), 1.12 - k * .075, .004), [.011, .011, .006], G.boton ? lin(G.boton) : ORO, { nu: 10, nv: 6 });
    if (G.parche) { const q = en(.62, 1.27, .004); como(o, null); bola(o, q, [.026, .026, .007], NEGRO, { gy: .60, gx: -.10, nu: 18, nv: 6 }); bola(o, [q[0] + .003, q[1], q[2] + .004], [.019, .019, .007], lin(G.parche), { gy: .60, gx: -.10, nu: 16, nv: 6 }); }
    if (G.charretera) for (const l of [-1, 1]) tubo(o, curva([[l * .090, 1.432, -.004, .009, .030], [l * .140 * w, 1.414, -.002, .009, .032], [l * .196 * w, 1.378, 0, .009, .030]], 3), lin(G.charretera), { nu: 10, eje: [0, 1, 0] });
    if (tipo === 'sudadera') { bola(o, [0, 1.02, .118 * g], [.092, .052, .020], oR, { e: .55, nu: 20, nv: 10 }); for (const l of [-1, 1]) tubo(o, curva([[l * .034, 1.405, .092, .0045], [l * .040, 1.33, .134, .0045], [l * .036, 1.25, .148, .0045]], 3), F, { nu: 6 }); if (G.gorro?.[0] !== 'capucha') tubo(o, curva([[-.092, 1.405, .062, .024], [-.125, 1.425, -.010, .032], [-.085, 1.400, -.098, .042, .052], [0, 1.385, -.122, .046, .060], [.085, 1.400, -.098, .042, .052], [.125, 1.425, -.010, .032], [.092, 1.405, .062, .024]], 4), R, { nu: 12, eje: [0, 1, 0] }); }
    if (larga || tipo === 'cazadora') for (const l of [-1, 1]) bola(o, [l * .112 * g, larga ? .86 : 1.02, .110 * g], [.034, .006, .010], oR, { gy: l * .7, gz: l * .5, nu: 12, nv: 5 });
    if (G.solapa) { const a = G.altoCuello || .06, c = lin(G.solapa); torno(o, [[1.395, .100, .086, -.008], [1.425, .108, .094, -.010], [1.425 + a, .122, .108, -.018], [1.430 + a, .116, .102, -.018], [1.428, .096, .082, -.010]], c, { nu: 40, abre: .62 }); } else if (tipo !== 'sudadera') aro(o, [0, 1.418, -.012], .088, .014, R2, { gx: 1.50, n: 26, nu: 9 });
  }
  // Brazos: una sola manga del hombro a la muñeca, que se dobla por el codo
  for (const l of [-1, 1]) {
    const B = l > 0 ? H.BRAZO_I : H.BRAZO_D, A = l > 0 ? H.ANTE_I : H.ANTE_D, r = .054 * br, y0 = HOMBRO[1], doble = (x, y) => y > y0 - .06 ? [H.PECHO, .55 * sua(y0 - .05, y0 + .035, y)] : [A, sua(y0 + CODO + .05, y0 + CODO - .05, y)], K = manga ? R : P, remanga = G.remangado || !manga;
    con(o, B, [l * hx, y0, 0], doble); const S = manga ? 1.12 : 1, br3 = mono ? (x, y) => y < y0 - .12 && y > y0 - .165 ? R2 : K : tipo === 'cazadora' && G.canesu ? (x, y) => y < y0 - .035 ? K : R2 : K;
    const brazo = [[-l * .074, .004, -.004, r * .52, r * .86], [-l * .036, -.006, -.002, r * .80, r * 1.04], [l * -.004, -.026, 0, r * .98, r * 1.12], [l * .008, -.066, 0, r * 1.06 * S, r * 1.12 * S], [l * .009, -.135, 0, r * 1.02 * S, r * 1.06 * S], [l * .006, CODO + .055, 0, r * .96 * S, r * .98 * S], [l * .004, CODO, -.004, r * .98 * S, r * 1.0 * S], [l * .002, CODO - .060, 0, r * .94 * S, r * .98 * S]];
    tubo(o, curva([...brazo, ...(remanga ? [[0, CODO - .075, 0, r * .98 * S, r * 1.0 * S]] : [[0, CODO - .130, 0, r * .84 * S, r * .88 * S], [0, CODO - .185, 0, r * .74 * S, r * .78 * S]])], 3), br3, { nu: 18, eje: [1, 0, 0] });
    if (!manga) { con(o, B, [l * hx, y0, 0], doble); tubo(o, curva([[-l * .076, .006, -.004, r * .58, r * .92], [-l * .036, -.003, -.002, r * .88, r * 1.12], [l * -.002, -.024, 0, r * 1.08, r * 1.22], [l * .010, -.066, 0, r * 1.20, r * 1.28], [l * .012, tipo === 'camiseta' ? -.138 : -.080, 0, r * 1.28, r * 1.36]], 3), tipo === 'camiseta' ? R : F, { nu: 18, eje: [1, 0, 0] }); }
    con(o, A, [l * hx, y0 + CODO, 0], (x, y) => [B, sua(y0 + CODO - .05, y0 + CODO + .05, y)]); if (remanga) { if (manga) tubo(o, [[0, -.058, 0, r * 1.14, r * 1.18], [0, -.085, 0, r * 1.14, r * 1.18]], oR, { nu: 16, eje: [1, 0, 0] }); tubo(o, curva([[0, -.050, 0, r * .92, r * .96], [0, -.095, 0, r * .92, r * .98], [0, -.155, 0, r * .74, r * .80], [0, -.215, 0, r * .60, r * .66]], 3), G.tatuaje ? una((x, y) => mez(P, lin(G.tatuaje), .85 * sua(.008, .005, Math.abs(((y + .06) % .034 + .034) % .034 - .017)) * sua(-.070, -.080, y)), P) : P, { nu: 16, eje: [1, 0, 0] }); }
    con(o, A, [l * hx, y0 + CODO, 0]); if (!remanga) tubo(o, [[0, -.182, 0, r * .92, r * .96], [0, -.212, 0, r * .90, r * .94]], tipo === 'sudadera' ? oR : R2, { nu: 16, eje: [1, 0, 0] }); mano(o, l, G, P, A, [l * hx, y0 + CODO, 0]);
  }
  G.extra?.(o, { w, g, hx });
}
function mano(o, l, G, P, A, en) {
  const m = G.brazo > 1.2 ? 1.18 : 1, K = G.guante ? lin(G.guante) : P, D = G.medioGuante ? P : K, d = (y, L) => L.map(([a, b, c, r]) => [-l * a * m, (b + y) * m, c * m, r * m]); con(o, A, [en[0], en[1] - .218, en[2]]);
  tubo(o, [[0, .012 * m, 0, .024 * m, .030 * m], [0, -.018 * m, .001, .022 * m, .038 * m], [0, -.056 * m, .001, .021 * m, .043 * m], [0, -.076 * m, 0, .017 * m, .040 * m]], K, { nu: 14, eje: [1, 0, 0] });
  for (let k = 0; k < 4; k++) { if (l < 0 && k === 0) continue; const z = .031 - k * .0205, s = [1, 1.06, 1, .84][k]; tubo(o, curva([[-l * -.002 * m, -.070 * m, z * m, .0118 * m], [-l * .002 * m, (-.070 - .030 * s) * m, z * m, .0112 * m], [-l * .020 * m, (-.076 - .034 * s) * m, z * m, .0105 * m], [-l * .036 * m, (-.076 - .018 * s) * m, z * m, .0085 * m]], 2), D, { nu: 9, eje: [0, 0, 1] }); }
  tubo(o, curva(d(0, [[.004, -.016, .030, .0150], [.018, -.040, .046, .0135], [.026, -.064, .044, .0115], [.028, -.080, .036, .0080]]), 2), D, { nu: 9, eje: [1, 0, 0] });
  if (l < 0) { o.dedo = [en[0], en[1] - .218 - .066 * m, .031 * m]; o.yema = [o.dedo[0], o.dedo[1] - .034 * m, o.dedo[2]]; con(o, H.DEDO, o.dedo); tubo(o, [[0, .006, 0, .0118 * m], [0, -.018 * m, 0, .0118 * m], [0, -.034 * m, 0, .0112 * m]], D, { nu: 9, eje: [1, 0, 0] }); con(o, H.YEMA, o.yema); tubo(o, curva([[0, .002, 0, .0112 * m], [0, -.018 * m, 0, .0106 * m], [0, -.038 * m, 0, .0082 * m]], 2), D, { nu: 9, eje: [1, 0, 0] }); }
}

// --- Molde --------------------------------------------------------------------------
/** De una ficha, su malla y dónde está cada hueso */
export function hacerMalla(G, fino = 1) {
  const o = nuevo(); o.fino = fino; o.cejas = [[0, 0, 0], [0, 0, 0]]; o.boca = [0, NUCA + CY - .094, .15]; o.ejeOjos = [0, NUCA + OJO_Y, .12]; o.dedo = [0, 0, 0]; o.yema = [0, 0, 0]; cabeza(o, G); agrandar(o, (G.testa || 1.09) * (DIBUJO ? 1 : .845)); vestir(o, G); const hx = HOMBRO[0] * (G.ancho || 1), y0 = HOMBRO[1];
  const g = new BufferGeometry(); for (const [k, v, n] of [['position', o.p, 3], ['normal', o.n, 3], ['color', o.c, 3], ['aH', o.h, 3], ['aQ', o.q, 2]]) g.setAttribute(k, new BufferAttribute(new Float32Array(v), n)); g.setIndex(o.i); g.computeBoundingSphere();
  return { g, G, nx: hx, boca: o.boca, cejas: o.cejas, ojos: o.ejeOjos, sitios: [[0, 0, 0], [0, CINTURA, 0], [0, NUCA, -.004], [hx, y0, 0], [-hx, y0, 0], [hx, y0 + CODO, 0], [-hx, y0 + CODO, 0], o.ejeOjos, o.ejeOjos, o.cejas[0], o.cejas[1], o.boca, o.boca, o.boca, o.dedo, [0, 1.42, -.13], o.yema] };
}
export const adornos = { nuevo, craneo, GORROS, GAFAS, PENDIENTES, veta };
export const pieza = { bola, tubo, curva, torno, aro, con, piel, osc, METAL, NEGRO, ORO };
