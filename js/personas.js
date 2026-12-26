// Los personajes, en 3D y de cuerpo entero. Se modelan aquí mismo: cada uno es una sola malla con huesos, así que cuesta una llamada de dibujo.
// x: su izquierda, y: arriba, z: hacia donde mira. Medidas en metros.
import { BackSide, BufferAttribute, BufferGeometry, Color, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, Vector4, WebGLRenderTarget } from './three.min.js';
import { material } from './materiales.js';

const lin = h => [1, 3, 5].map(k => (parseInt(h.slice(k, k + 2), 16) / 255) ** 2.2), osc = (c, k) => c.map(v => v * k);
const sua = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, pot = (v, e) => Math.sign(v) * Math.abs(v) ** e;
// Huesos
const [CADERA, PECHO, CABEZA, BRAZO_I, BRAZO_D, ANTE_I, ANTE_D, OJOS, CEJA_I, CEJA_D, BOCA, DEDO, TELA] = Array.from({ length: 13 }, (_, k) => k), HUESOS = 13;
const NEGRO = lin('#17131f'), CUERO = lin('#241d2b'), DIENTES = lin('#fff6e6'), METAL = lin('#c4ccd4');

// --- Piezas -----------------------------------------------------------------------
const cuerpo = () => ({ p: [], n: [], c: [], h: [], i: [] });
// Superficie f(u, v) cerrada en u. Las normales salen de la propia malla
function piel(o, hueso, nu, nv, f, color) {
  const b = o.p.length / 3, W = nu + 1, P = [], N = Array.from({ length: W * (nv + 1) }, () => [0, 0, 0]);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i === nu ? 0 : i / nu, j / nv));
  const T = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; T.push([a, a + 1, a + W + 1], [a, a + W + 1, a + W]); }
  for (const [a, d, e] of T) { const A = P[a], D = P[d], E = P[e], u = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], v = [E[0] - A[0], E[1] - A[1], E[2] - A[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [a, d, e]) for (let k = 0; k < 3; k++) N[q][k] += n[k]; }
  for (let j = 0; j <= nv; j++) { const a = N[j * W], z = N[j * W + nu]; for (let k = 0; k < 3; k++) a[k] = z[k] = a[k] + z[k]; } // la costura
  for (const j of [0, nv]) { const s = [0, 0, 0]; const A = P[j * W], D = P[j * W + (nu >> 1)]; if (Math.hypot(A[0] - D[0], A[1] - D[1], A[2] - D[2]) < 1e-5) { for (let i = 0; i <= nu; i++) for (let k = 0; k < 3; k++) s[k] += N[j * W + i][k]; for (let i = 0; i <= nu; i++) N[j * W + i] = s; } } // los polos
  P.forEach((q, k) => { const n = N[k], l = Math.hypot(...n) || 1, c = typeof color === 'function' ? color(...q, k % W / nu, Math.floor(k / W) / nv) : color; o.p.push(...q); o.n.push(n[0] / l, n[1] / l, n[2] / l); o.c.push(c[0], c[1], c[2]); o.h.push(hueso); });
  for (const [a, d, e] of T) o.i.push(b + a, b + d, b + e);
}
// Elipsoide. gx, gz: giros. e: por debajo de 1, más cuadrado
function bola(o, h, [x, y, z], [rx, ry, rz], color, { gx = 0, gy = 0, gz = 0, e = 1, nu = 12, nv = 8 } = {}) {
  const M = new Matrix4().makeRotationFromEuler(new Euler(gx, gy, gz, 'YXZ')), v = new Vector3();
  piel(o, h, nu, nv, (u, w) => { const a = u * 6.28318, b = (w - .5) * 3.14159, c = Math.cos(b); v.set(rx * pot(Math.sin(a), e) * c ** e, ry * pot(Math.sin(b), e), rz * pot(Math.cos(a), e) * c ** e).applyMatrix4(M); return [x + v.x, y + v.y, z + v.z]; }, color);
}
// Tubo por una lista de puntos [x, y, z, radio, radio z], con las puntas redondas
function tubo(o, h, L, color, { nu = 10, eje = null } = {}) {
  // El eje de referencia es el mismo en todo el tubo: si cambiase a mitad, se retorcería
  if (!eje) { const d = [0, 1, 2].map(k => L.slice(1).reduce((s, q, i) => s + Math.abs(q[k] - L[i][k]), 0)), m = d.indexOf(Math.min(...d)); eje = [0, 1, 2].map(k => +(k === (d[0] < .6 * Math.max(...d) ? 0 : m))); }
  const A = new Vector3(), B = new Vector3(), D = new Vector3(), U = new Vector3(), V = new Vector3(), Q = [];
  const n = L.length, punto = k => L[Math.max(0, Math.min(n - 1, k))];
  const q0 = [...L[0]], q1 = [...L[n - 1]]; Q.push([q0, 0, -.8], [q0, .62, -.6]); L.forEach(q => Q.push([q, 1, 0])); Q.push([q1, .62, .6], [q1, 0, .8]);
  piel(o, h, nu, Q.length - 1, (u, w) => { const k = Math.round(w * (Q.length - 1)), [q, f, s] = Q[k], i = Math.max(0, Math.min(n - 1, k - 2)); A.fromArray(punto(i - 1)); B.fromArray(punto(i + 1)); D.subVectors(B, A).normalize(); U.fromArray(eje); V.crossVectors(D, U).normalize(); U.crossVectors(V, D).normalize();
    const a = u * 6.28318, r = q[3], r2 = q[4] ?? r, c = Math.cos(a) * r * f, d = Math.sin(a) * r2 * f; return [q[0] + U.x * c + V.x * d + D.x * s * r, q[1] + U.y * c + V.y * d + D.y * s * r, q[2] + U.z * c + V.z * d + D.z * s * r]; }, color);
}
// Torno de sección ovalada: perfil [y, rx, rz, z]. abre: hueco delante, en radianes, para chaquetas y pelo
function torno(o, h, L, color, { nu = 20, abre = null, e = .86 } = {}) {
  piel(o, h, nu, L.length - 1, (u, w) => { const k = Math.round(w * (L.length - 1)), [y, rx, rz, z = 0] = L[k], a = u * 6.28318, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), g = abre ? (typeof abre === 'function' ? abre(w) : abre) : 0, f = da < g ? .80 : 1; return [rx * pot(Math.sin(a), e) * f, y, z + rz * pot(Math.cos(a), e) * f]; }, color);
}

// --- La cabeza ---------------------------------------------------------------------
const CY = .205; // centro de la cabeza sobre la nuca
function craneo(G) {
  const rx = .152 * (G.cara || 1), ry = .188, rz = .163, m = G.mandibula ?? .3;
  // Punto de la cabeza en una dirección. s: cuánto sobresale
  return (a, b, s = 1, e = .92) => { const c = Math.cos(b), dy = Math.sin(b), baja = sua(.05, -.95, dy); return [rx * s * pot(Math.sin(a), e) * c ** e * (1 - m * baja), CY + ry * s * pot(dy, e) - .012 * baja, (rz * s * pot(Math.cos(a), e) * c ** e) * (1 - .18 * baja) + .014 * baja]; };
}
/** Pelo: cáscara sobre la cabeza que se mete dentro por debajo de su línea. raya(a): altura de la línea según el ángulo; largo(a, b): cuánto abulta */
const pelo = (o, C, color, raya, bulto = () => 1.09, nu = 26, nv = 16) => piel(o, CABEZA, nu, nv, (u, w) => { const a = u * 6.28318, da = Math.atan2(Math.sin(a), Math.cos(a)), b = (w - .5) * 3.14159, f = sua(raya(da) - .10, raya(da) + .05, b); return C(a, b, .88 + (bulto(da, b) - .88) * f); }, color);

function cabeza(o, G) {
  const C = craneo(G), P = lin(G.piel), S = osc(P, .62), iris = lin(G.ojos || '#3b2a1a'); if (G.casco) return casco(o, G, C);
  piel(o, CABEZA, 22, 16, (u, w) => C(u * 6.28318, (w - .5) * 3.14159), P);
  tubo(o, CABEZA, [[0, -.05, -.012, .066 * (G.cuello || 1)], [0, .06, -.008, .062 * (G.cuello || 1)]], S);
  for (const l of [-1, 1]) { const q = C(l * 1.52, -.05); bola(o, CABEZA, [q[0], q[1], q[2] - .01], [.018, .036, .026], P, { nu: 8, nv: 6 }); }
  // Nariz, pómulos y mentón
  const nz = C(0, -.13); tubo(o, CABEZA, [[0, CY + .03, nz[2] + .002, .012], [0, nz[1] + .004, nz[2] + .020, .019 * (G.nariz || 1), .016]], osc(P, 1.06), { nu: 8 });
  for (const l of [-1, 1]) { const q = C(l * .62, -.24); bola(o, CABEZA, [q[0], q[1], q[2] - .012], [.036, .022, .020], osc(P, 1.05), { nu: 8, nv: 6 }); }
  // Ojos: blanco, iris y pupila, con el párpado de arriba cortando recto
  for (const l of [-1, 1]) {
    const a = l * .40, q = C(a, .07), gy = l * .30, dir = (x, y, z) => [q[0] + x * Math.cos(gy) + z * Math.sin(gy), q[1] - (CY + .02) + y, q[2] - x * Math.sin(gy) + z * Math.cos(gy)];
    bola(o, OJOS, dir(0, 0, -.004), [.041, .030, .014], NEGRO, { gy, nu: 12, nv: 6 }); bola(o, OJOS, dir(-l * .001, -.002, .000), [.035, .0245, .014], DIENTES, { gy, nu: 12, nv: 6 });
    bola(o, OJOS, dir(-l * .006, -.002, .009), [.0165, .0185, .008], iris, { gy, nu: 10, nv: 6 }); bola(o, OJOS, dir(-l * .006, -.002, .0145), [.0082, .0098, .005], NEGRO, { gy, nu: 8, nv: 5 }); bola(o, OJOS, dir(-l * .006 + .006, .005, .018), [.0036, .0036, .003], [1.6, 1.6, 1.6], { nu: 6, nv: 4 });
    bola(o, OJOS, dir(0, .021 - (G.parpado || 0), .001), [.043, .016, .018], osc(P, .86), { gy, gz: -l * .16, nu: 10, nv: 6 }); if (G.sombraOjos) bola(o, OJOS, dir(0, .014, .0005), [.045, .021, .0165], lin(G.sombraOjos), { gy, gz: -l * .16, nu: 10, nv: 6 });
    const e = C(l * .40, .33, 1.02), H = l > 0 ? CEJA_I : CEJA_D, g = G.gordaCeja || 1; tubo(o, H, [[-l * .046, -.006, .004, .0085 * g], [-l * .012, .004, .006, .0115 * g], [l * .040, .002, -.012, .0065 * g]], lin(G.cejas), { nu: 6 }); o.cejas[l > 0 ? 0 : 1] = e;
  }
  // Boca: hueco oscuro, dientes y labios. Se abre y se tuerce con su hueso
  const b = C(0, -.52); o.boca = [0, b[1], b[2] - .002]; bola(o, BOCA, [0, 0, -.004], [.051, .029, .013], lin(G.labio || '#6d2f2a'), { nu: 14, nv: 8 }); bola(o, BOCA, [0, 0, .000], [.046, .025, .012], lin('#3a0d14'), { nu: 14, nv: 8 }); bola(o, BOCA, [0, .012, .003], [.038, .0085, .011], DIENTES, { nu: 12, nv: 6, e: .8 }); bola(o, BOCA, [0, -.015, .003], [.026, .007, .010], lin('#c24a52'), { nu: 10, nv: 5 });
  if (G.cicatriz) { const q = [.62, .40, .16, -.06, -.26].map((v, k) => { const w = C(G.cicatriz * (.50 - k * .035), v, 1.012); return [...w, .0055]; }); tubo(o, CABEZA, q, osc(lin('#ffd9c4'), 1.1), { nu: 6 }); }
  if (G.pecas) for (const l of [-1, 1]) for (const [a, h] of [[.50, -.13], [.62, -.10], [.56, -.22]]) { const q = C(l * a, h, 1.03); bola(o, CABEZA, q, [.005, .005, .004], S, { nu: 6, nv: 4 }); }
  if (G.tizne) for (const [a, h, r] of [[-.72, -.10, .034], [.8, -.32, .026], [-.35, .62, .03]]) { const q = C(a, h, .955); bola(o, CABEZA, q, [r, r * .5, .020], lin('#2c2a30'), { gy: a, gz: .4, nu: 8, nv: 5 }); }
  if (G.pintura) for (const l of [-1, 1]) { const L = [.16, .34, .56, .78].map((a, k) => { const q = C(l * a, -.16 - k * .05, 1.008); return [...q, .012 - k * .002, .005]; }); tubo(o, CABEZA, L, lin(G.pintura), { nu: 6 }); }
  G.cabeza?.(o, C, P);
}
// Casco cerrado con gafas de arena: no se le ve la cara
function casco(o, G, C) {
  const A = lin(G.casco), B = osc(A, .5); piel(o, CABEZA, 24, 16, (u, w) => { const q = C(u * 6.28318, (w - .5) * 3.14159, 1.20, .84); return [q[0], q[1] + .012, q[2]]; }, (x, y) => Math.abs(x) < .026 && y > CY ? lin('#fff0d2') : y < CY - .10 ? B : A);
  bola(o, CABEZA, [0, CY + .012, .125], [.150, .070, .088], NEGRO, { e: .72, nu: 18, nv: 10 }); for (const l of [-1, 1]) { bola(o, CABEZA, [l * .062, CY + .014, .176], [.056, .043, .040], G.cristal ? lin(G.cristal).map(v => v * 1.5) : [2.2, .62, .08], { gy: l * .28, e: .8, nu: 12, nv: 8 }); bola(o, CABEZA, [l * .040, CY + .034, .215], [.016, .007, .006], [2.6, 2.0, 1.2], { gy: l * .28, nu: 6, nv: 4 }); }
  bola(o, CABEZA, [0, CY - .115, .098], [.105, .075, .095], B, { e: .75, nu: 16, nv: 10 }); for (const l of [-1, 0, 1]) bola(o, CABEZA, [l * .034, CY - .118, .190], [.009, .034, .008], NEGRO, { nu: 6, nv: 5 });
  tubo(o, CABEZA, [[0, -.05, -.01, .075], [0, .06, 0, .075]], NEGRO);
}

// --- El cuerpo ----------------------------------------------------------------------
const HOMBRO = [.198, 1.375], CODO = -.262, NUCA = 1.452, CINTURA = 1.0;
function vestir(o, G) {
  const w = G.ancho || 1, g = G.gordo || 1, R = lin(G.ropa), F = lin(G.fondo || '#241d2b'), T = lin(G.pantalon || '#262433'), Z = lin(G.zapato || '#17131f'), M = lin(G.manga || G.ropa), P = lin(G.piel);
  const f = w * g, hx = HOMBRO[0] * w;
  // Piernas: plantadas, una algo adelantada
  for (const l of [-1, 1]) { const x = .098 * w, q = l * .035; tubo(o, CADERA, [[l * (x - .012), .93, 0, .088 * w], [l * (x + .006), .80, .004, .092 * w], [l * (x + .022), .52, .012 + q, .078], [l * (x + .036), .13, q, .062]], T); tubo(o, CADERA, [[l * (x + .036), .20, q, .078], [l * (x + .038), .075, q, .073]], Z); bola(o, CADERA, [l * (x + .046), .050, q + .058], [.066, .055, .140], Z, { e: .8, gy: l * .2 }); bola(o, CADERA, [l * (x + .046), .014, q + .060], [.071, .018, .147], lin(G.suela || '#fff0d2'), { e: .8, gy: l * .2 }); }
  // Tronco, contado desde la cintura
  const y = v => v - CINTURA; torno(o, PECHO, [[y(.86), 0, 0], [y(.88), .150 * f, .112 * g], [y(.98), .152 * f, .114 * g], [y(1.10), .160 * f, .120 * g, .006], [y(1.24), .186 * w, .134 * (g + 1) / 2, .012], [y(1.34), .196 * w, .124, .006], [y(1.415), .142 * w, .092, -.004], [y(1.455), .066, .060, -.006], [y(1.47), 0, 0, -.006]], F);
  torno(o, PECHO, [[y(.905), .154 * f, .117 * g], [y(.93), .160 * f, .123 * g], [y(.955), .154 * f, .117 * g]], NEGRO); bola(o, PECHO, [0, y(.93), .121 * g], [.030, .022, .012], lin(G.hebilla || '#e8b23a'), { e: .7 });
  if (G.chaqueta !== false) { const L = G.chaqueta === 'larga' ? [[y(.56), .250 * f, .205 * g], [y(.72), .226 * f, .182 * g], [y(.86), .190 * f, .150 * g]] : [[y(.90), .150 * f, .116 * g]]; torno(o, PECHO, [...L, [y(.93), .172 * f, .136 * g], [y(1.08), .176 * f, .137 * g, .006], [y(1.24), .204 * w, .150 * (g + 1) / 2, .012], [y(1.345), .214 * w, .138, .004], [y(1.42), .150 * w, .104, -.008], [y(1.455), .092, .080, -.012]], R, { nu: 28, abre: G.abre ?? .42 }); }
  if (G.cuello3) { const c = lin(G.cuello3), a = G.altoCuello || .07; torno(o, PECHO, [[y(1.405), .108 * w, .098, -.004], [y(1.43), .116 * w, .104, -.006], [y(1.43 + a), .124, .118, -.012], [y(1.425 + a), .108, .102, -.012]], c, { nu: 24, abre: .34 }); }
  // Brazos: del hombro al codo y del codo a la mano
  for (const l of [-1, 1]) {
    const b = l > 0 ? BRAZO_I : BRAZO_D, a = l > 0 ? ANTE_I : ANTE_D, r = .060 * (G.brazo || 1), des = G.sinMangas, K = des ? P : M; bola(o, b, [0, -.010, 0], [.078 * (G.brazo || 1), .080, .080], R); tubo(o, b, [[0, -.02, 0, r * 1.08], [0, -.14, 0, r * 1.02], [0, CODO, 0, r * .84]], K); tubo(o, a, [[0, 0, 0, r * .84], [0, -.10, 0, r * .86], [0, -.205, 0, r * .62]], G.arremanga ? P : K); if (!des && !G.arremanga) tubo(o, a, [[0, -.175, 0, r * .80], [0, -.205, 0, r * .78]], lin(G.puno || G.fondo || '#17131f'));
    if (G.tatuaje && (des || G.arremanga)) for (let k = 0; k < 3; k++) torno(o, a, [[-.04 - k * .045, r * .87, r * .87], [-.055 - k * .045, r * .885, r * .885], [-.066 - k * .045, r * .86, r * .86]], lin(G.tatuaje), { nu: 10, e: 1 });
    const H = G.guante ? lin(G.guante) : P, q = G.medioGuante ? P : H; bola(o, a, [0, -.262, .006], [.040, .050, .032], H, { e: .85 }); for (let k = 0; k < 3; k++) bola(o, a, [0, -.300 + k * .001, .020 - k * .020], [.036, .024, .012], q, { e: .9, nu: 8, nv: 6 }); tubo(o, a, [[-l * .020, -.245, .030, .014], [-l * .030, -.282, .036, .012]], q, { nu: 7 });
    if (l < 0) tubo(o, DEDO, [[0, 0, 0, .0135], [0, -.040, 0, .0125], [0, -.078, .002, .0110]], q, { nu: 7 });
  }
  G.cuerpo?.(o, { y, w, g, hx, R, F });
}

// --- Quién es quién --------------------------------------------------------------------
const aro = (o, h, [x, y, z], r, g, c, { gy = 0, gx = 0, arco = 6.28318, desde = 0, nu = 7, n = 18 } = {}) => { const M = new Matrix4().makeRotationFromEuler(new Euler(gx, gy, 0, 'YXZ')), v = new Vector3(), L = []; for (let k = 0; k <= n; k++) { const a = desde + arco * k / n; v.set(Math.sin(a) * r, Math.cos(a) * r, 0).applyMatrix4(M); L.push([x + v.x, y + v.y, z + v.z, g]); } tubo(o, h, L, c, { nu, eje: v.set(0, 0, 1).applyMatrix4(M).toArray() }); };
const cadena = (o, y, r, c, w = 1) => { for (let k = -5; k <= 5; k++) { const a = k * .20; bola(o, PECHO, [Math.sin(a) * r * w, y - .075 * (1 - (k / 5) ** 2), .055 + Math.cos(a) * .098], [.014, .011, .009], c, { nu: 6, nv: 5 }); } };
const GENTE3 = {
  guaci: { piel: '#a86b43', ojos: '#2f1c10', cejas: '#241712', ropa: '#ffc21a', fondo: '#fff0d2', puno: '#d9950c', pantalon: '#2b4a6b', zapato: '#3fe6d2', cuello3: '#ffd45c', altoCuello: .035, abre: .10, pecas: 1, labio: '#7a3f30', cara: .97, alto: .95, pose: 'firme',
    cabeza(o, C) { const N = lin('#2a1a14'); pelo(o, C, N, a => .50 - sua(.7, 1.5, Math.abs(a)) * .75, () => 1.10); for (let k = 0; k < 30; k++) { const a = k * 2.4, b = .55 + (k % 5) * .20, q = C(a, b, 1.13), r = .040 + (k % 3) * .008; if (Math.cos(a) > .3 && b < .7) continue; bola(o, CABEZA, q, [r, r, r], k % 4 ? N : osc(N, 1.9), { nu: 7, nv: 5 }); } const V = lin('#3fe6d2'); aro(o, CABEZA, [0, CY + .01, -.01], .205, .014, V, { arco: 3.3, desde: -1.65 }); for (const l of [-1, 1]) { bola(o, CABEZA, [l * .172, CY - .02, -.005], [.030, .055, .050], V); bola(o, CABEZA, [l * .190, CY - .02, -.005], [.018, .036, .034], NEGRO); } tubo(o, CABEZA, [[.178, CY - .06, .02, .006], [.150, CY - .13, .10, .006], [.075, CY - .135, .162, .011]], NEGRO, { nu: 6 }); } },
  candelaria: { piel: '#c98a5e', ojos: '#5a3a1e', cejas: '#d9d6cf', ropa: '#1f8a86', manga: '#e9dcc3', fondo: '#e9dcc3', pantalon: '#1f8a86', zapato: '#5a3420', arremanga: 1, abre: 0, labio: '#8a4a3a', cara: .98, alto: .93, gordo: 1.08, gordaCeja: 1.1, parpado: .003, pose: 'caderas',
    cabeza(o, C) { const N = lin('#e4e1da'); pelo(o, C, N, a => .56 - sua(.8, 1.6, Math.abs(a)) * 1.0, () => 1.07); bola(o, CABEZA, [0, CY + .235, -.05], [.075, .070, .072], N); aro(o, CABEZA, [0, CY + .095, 0], .168, .024, lin('#ff6a2b'), { gx: 1.25, n: 22 }); for (const l of [-1, 1]) tubo(o, CABEZA, [[l * .02, CY + .06, -.185, .020], [l * .07, CY + .005, -.215, .012]], lin('#ff6a2b'), { nu: 7 }); for (const l of [-1, 1]) aro(o, CABEZA, [l * .060, CY + .012, .176], .046, .0052, NEGRO, { gy: l * .28 }); tubo(o, CABEZA, [[-.018, CY + .018, .190, .005], [.018, CY + .018, .190, .005]], NEGRO, { nu: 6 }); },
    cuerpo(o, { y }) { bola(o, PECHO, [0, y(1.20), .130], [.115, .115, .030], lin('#1f8a86'), { e: .6, nu: 14 }); bola(o, PECHO, [0, y(1.17), .158], [.060, .040, .010], lin('#156662'), { e: .6 }); for (const l of [-1, 1]) bola(o, PECHO, [l * .095, y(1.30), .128], [.014, .014, .010], lin('#e8b23a')); tubo(o, ANTE_D, [[0, -.275, -.13, .013], [0, -.275, .17, .013]], METAL, { nu: 6 }); aro(o, ANTE_D, [0, -.275, .205], .030, .013, METAL, { gy: 1.57, arco: 4.8, desde: 2.2 }); } },
  yaiza: { piel: '#d79a6c', ojos: '#2f7a3a', cejas: '#1c1416', ropa: '#ff2f7d', fondo: '#1d1b26', puno: '#1d1b26', pantalon: '#1d1b26', zapato: '#fff0d2', cuello3: '#1d1b26', labio: '#d11f5b', sombraOjos: '#1c1416', guante: '#1d1b26', medioGuante: 1, gordaCeja: 1.05, cicatriz: 1, cara: .94, mandibula: .38, alto: .97, pose: 'cruza',
    cabeza(o, C) { const N = lin('#1c1416'), K = lin('#ff2f7d'); pelo(o, C, N, a => .62 - sua(.75, 1.5, Math.abs(a)) * .95, (a, b) => 1.07 + .06 * sua(.6, 1.3, b)); tubo(o, CABEZA, [[0, CY + .17, -.12, .035], [0, CY + .20, -.21, .050], [0, CY + .06, -.27, .054], [0, CY - .14, -.25, .044], [.02, CY - .30, -.20, .018]], N); tubo(o, CABEZA, [[.03, CY + .19, -.18, .024], [.045, CY + .07, -.235, .030], [.045, CY - .12, -.215, .024], [.04, CY - .26, -.18, .010]], K); tubo(o, CABEZA, [[.05, CY + .165, .11, .018], [.10, CY + .13, .115, .024], [.150, CY + .02, .075, .018], [.150, CY - .10, .050, .007]], K, { nu: 8 }); for (const l of [-1, 1]) aro(o, CABEZA, [l * .150, CY - .115, .000], .040, .0065, lin('#ffc21a'), { gy: .5 }); },
    cuerpo(o, { y }) { for (const l of [-1, 1]) for (let k = 0; k < 3; k++) { const h = l > 0 ? BRAZO_I : BRAZO_D; bola(o, h, [l * .052, .030 - k * .035, 0], [.014, .012, .012], METAL, { nu: 6, nv: 5 }); } } },
  doramas: { piel: '#b87850', ojos: '#2c4a5c', cejas: '#2b2420', ropa: '#1d425c', fondo: '#d7c39a', pantalon: '#2a2a35', zapato: '#4a2f1c', cuello3: '#2b5f80', altoCuello: .06, ancho: 1.34, gordo: 1.18, brazo: 1.35, cuello: 1.35, cara: 1.10, mandibula: .16, nariz: 1.35, gordaCeja: 1.5, parpado: .005, alto: 1.10, chaqueta: 'larga', cicatriz: -1, guante: '#4a2f1c', pose: 'cruza',
    cabeza(o, C) { const N = lin('#2b2420'), A = lin('#ffc21a'); pelo(o, C, A, a => .40 - sua(.9, 1.7, Math.abs(a)) * .35, (a, b) => 1.12 + .05 * sua(.8, 1.5, b)); aro(o, CABEZA, [0, CY + .082, -.002], .180, .030, lin('#ffe08a'), { gx: 1.45, n: 24, nu: 8 }); barba(o, C, N, .34); },
    cuerpo(o, { y }) { cadena(o, y(1.36), .17, METAL, 1.1); bola(o, PECHO, [0, y(1.255), .168], [.030, .038, .012], METAL, { e: .8 }); } },
  tino: { piel: '#dca27a', ojos: '#6b3410', cejas: '#5b3420', ropa: '#e8680c', fondo: '#2d3033', pantalon: '#e8680c', zapato: '#2a211c', sinMangas: 1, tatuaje: '#22303c', brazo: 1.5, ancho: 1.24, gordo: 1.16, cuello: 1.4, cara: 1.10, mandibula: .14, nariz: 1.5, gordaCeja: 1.6, chaqueta: false, tizne: 1, alto: 1.02, pose: 'puno',
    cabeza(o, C) { const B = lin('#7a4326'); for (const l of [-1, 1]) { const q = C(l * .08, -.36, 1.06), r = C(l * .42, -.46, 1.08), s = C(l * .62, -.36, 1.12); tubo(o, CABEZA, [[...q, .024], [...r, .024], [...s, .009]], B, { nu: 8 }); } aro(o, CABEZA, [0, CY + .100, 0], .166, .015, NEGRO, { gx: 1.28, n: 22 }); for (const l of [-1, 1]) { bola(o, CABEZA, [l * .052, CY + .128, .142], [.044, .040, .024], NEGRO, { gx: -.5, gy: l * .3 }); bola(o, CABEZA, [l * .052, CY + .134, .154], [.033, .030, .022], [1.5, .55, .08], { gx: -.5, gy: l * .3 }); } for (const l of [-1, 1]) { const q = C(l * 1.52, -.16, 1.06); aro(o, CABEZA, q, .018, .004, lin('#ffc21a'), { gy: .6 }); } },
    cuerpo(o, { y, w }) { bola(o, PECHO, [0, y(1.16), .140], [.135, .135, .036], lin('#e8680c'), { e: .6, nu: 14 }); for (const l of [-1, 1]) { tubo(o, PECHO, [[l * .105, y(1.27), .150, .024, .012], [l * .125, y(1.40), .070, .024, .012], [l * .120, y(1.40), -.06, .024, .012]], lin('#b34a05'), { nu: 8 }); bola(o, PECHO, [l * .105, y(1.27), .168], [.018, .018, .010], METAL); } tubo(o, ANTE_D, [[0, -.275, -.16, .017], [0, -.275, .20, .017]], lin('#8a5a34'), { nu: 7 }); bola(o, ANTE_D, [0, -.275, .235], [.045, .085, .042], METAL, { e: .5 }); } },
  nira: { piel: '#e4b48c', ojos: '#2fa4ff', cejas: '#b9a884', ropa: '#f4f7f8', fondo: '#0f2f4a', puno: '#2fb4ff', pantalon: '#e4ebef', zapato: '#0f2f4a', cuello3: '#2fb4ff', altoCuello: .10, labio: '#a51f38', sombraOjos: '#1b4c78', cara: .92, mandibula: .42, gordaCeja: .9, parpado: .004, alto: 1.03, abre: .20, guante: '#0f2f4a', hebilla: '#2fb4ff', pose: 'caderas',
    cabeza(o, C) { const N = lin('#efe2c4'), S = lin('#cdb98c'); pelo(o, C, N, a => a < -.2 ? .52 - sua(.7, 1.3, -a) * 1.55 : .74 - sua(.6, 1.3, a) * 1.75, (a, b) => 1.10 + .10 * sua(.1, -.7, b) * sua(.8, 1.5, Math.abs(a))); tubo(o, CABEZA, [[.05, CY + .175, .09, .020], [-.05, CY + .150, .145, .034], [-.125, CY + .055, .125, .032], [-.150, CY - .10, .070, .024], [-.142, CY - .17, .062, .006]], N, { nu: 8 }); tubo(o, CABEZA, [[.05, CY + .180, .07, .012], [.110, CY + .13, .105, .022], [.150, CY - .02, .065, .024], [.148, CY - .16, .045, .007]], S, { nu: 8 }); for (const l of [-1, 1]) bola(o, CABEZA, [l * .148, CY - .085, .02], [.008, .020, .008], [.5, 1.5, 2.2], { nu: 6, nv: 5 }); },
    cuerpo(o, { y }) { for (const l of [-1, 1]) tubo(o, PECHO, [[l * .175, y(1.36), .085, .010], [l * .150, y(1.18), .145, .010], [l * .140, y(.96), .145, .010]], lin('#2fb4ff'), { nu: 6 }); } },
  ubay: { piel: '#c78e63', ojos: '#8fdc3a', cejas: '#1d1a16', ropa: '#3f6e2a', fondo: '#1c2318', pantalon: '#33301f', zapato: '#3a2a1a', cara: .95, mandibula: .36, gordaCeja: 1.1, parpado: .008, pintura: '#101510', alto: 1.04, abre: .16, chaqueta: 'larga', guante: '#1c2318', medioGuante: 1, pose: 'firme',
    cabeza(o, C) { const V = lin('#3f6e2a'), N = lin('#2b2018'); pelo(o, C, N, a => .60 - sua(.45, .95, Math.abs(a)) * 1.9, () => 1.05); torno(o, CABEZA, [[CY - .30, .20, .17, -.04], [CY - .16, .195, .185, -.035], [CY + .02, .205, .205, -.03], [CY + .16, .175, .185, -.035], [CY + .245, .095, .11, -.06], [CY + .275, .012, .012, -.09]], V, { nu: 28, abre: w => .95 - 1.1 * sua(.55, .85, w) }); tubo(o, CABEZA, [[-.150, CY - .10, .105, .022], [-.150, CY + .08, .120, .024], [-.075, CY + .205, .115, .026], [0, CY + .235, .120, .027], [.075, CY + .205, .115, .026], [.150, CY + .08, .120, .024], [.150, CY - .10, .105, .022]], osc(V, .66), { nu: 8 }); barba(o, C, N, -.05, .5); } },
  arminda: { piel: '#cf9a74', ojos: '#8a5cff', cejas: '#6d7178', ropa: '#4a2f86', fondo: '#17131f', pantalon: '#17131f', zapato: '#2a1c44', cuello3: '#6a45bd', altoCuello: .085, labio: '#7a2440', cicatriz: 1, cara: .97, mandibula: .30, gordaCeja: 1.15, parpado: .005, alto: 1.05, chaqueta: 'larga', guante: '#17131f', hebilla: '#c4ccd4', pose: 'caderas',
    cabeza(o, C) { const N = lin('#c9ced3'), S = lin('#5d626b'); pelo(o, C, S, a => .50 - sua(.8, 1.5, Math.abs(a)) * .85, () => 1.03); for (let k = 0; k < 7; k++) { const a = -1.05 + k * .33, q = C(a * .55, .92, 1.10), r = C(a * .9 + .5, .70, 1.24), s = C(a * 1.1 + 1.0, .20 - k * .03, 1.17); tubo(o, CABEZA, [[...C(-.7 + k * .1, 1.15 - k * .02, 1.08), .028], [...q, .042], [...r, .038], [...s, .012]], k % 2 ? N : osc(N, .82), { nu: 8 }); } for (const [a, h] of [[-1.5, .10], [-1.5, 0], [-1.5, -.12]]) { const q = C(a, h, 1.13); bola(o, CABEZA, q, [.008, .008, .008], METAL, { nu: 6, nv: 5 }); } },
    cuerpo(o, { y }) { for (const l of [-1, 1]) tubo(o, PECHO, [[l * .085, y(1.42), .085, .024, .010], [l * .115, y(1.28), .150, .034, .010], [l * .060, y(1.10), .150, .012, .008]], lin('#6a45bd'), { nu: 8 }); } },
  polvo: { piel: '#8a6a48', casco: '#dba45f', ropa: '#a8743c', fondo: '#3b2a1c', pantalon: '#4a3826', zapato: '#2a1f16', ancho: 1.14, gordo: 1.05, brazo: 1.12, alto: 1.12, chaqueta: 'larga', guante: '#2a1f16', hebilla: '#c4ccd4', abre: .30, pose: 'firme', cuerpo: (o, q) => panuelo(o, q) },
  bentor: { piel: '#dcab84', ojos: '#2f7fc4', cejas: '#e6e0d2', ropa: '#a8743c', fondo: '#3b2a1c', pantalon: '#4a3826', zapato: '#2a1f16', ancho: 1.14, gordo: 1.05, brazo: 1.12, alto: 1.08, chaqueta: 'larga', guante: '#2a1f16', abre: .30, cara: 1.02, mandibula: .22, gordaCeja: 1.3, parpado: .004, pose: 'firme', cuerpo: (o, q) => panuelo(o, q),
    cabeza(o, C) { const N = lin('#f0e9da'); pelo(o, C, N, a => .56 - sua(.8, 1.5, Math.abs(a)) * .9, (a, b) => 1.08 + .04 * sua(.7, 1.3, b)); barba(o, C, N, -.02); } },
  // Quien lleva el volante: casco cerrado y visera oscura. Puede ser cualquiera
  tu: { piel: '#8a6a48', casco: '#f4f1ea', cristal: '#2b6cff', ropa: '#d9202f', fondo: '#17131f', pantalon: '#17131f', zapato: '#f4f1ea', cuello3: '#17131f', altoCuello: .04, guante: '#17131f', abre: .12, alto: 1, pose: 'firme' },
};
// Barba: otra cáscara, por debajo de la nariz y con hueco para la boca
function barba(o, C, c, alto, fina = 1) { piel(o, CABEZA, 26, 14, (u, w) => { const a = u * 6.28318, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), b = (w - .5) * 3.14159, linea = -.28 + (alto + .28) * sua(.45, 1.3, da) * fina, atras = sua(1.9 * (fina < 1 ? .35 : 1), 1.6 * (fina < 1 ? .25 : 1), da), hueco = 1 - sua(.46, .30, da) * sua(-.76, -.66, b) * sua(-.30, -.38, b), f = sua(linea + .06, linea - .05, b) * atras * hueco; return C(a, b, .90 + (.20 + .10 * sua(-.5, -1.2, b)) * f); }, c); }
const panuelo = (o, { y }) => { const A = lin('#ead2a2'), B = lin('#c79f63'); torno(o, PECHO, [[y(1.375), .150, .135, .012], [y(1.41), .176, .160, .012], [y(1.455), .168, .152, .006], [y(1.50), .140, .130, 0], [y(1.51), .100, .095, 0]], A, { nu: 24, e: 1 }); aro(o, PECHO, [0, y(1.425), .010], .160, .024, B, { gx: 1.40, n: 24 }); tubo(o, TELA, [[0, 0, 0, .050, .016], [.02, -.02, -.14, .062, .014], [.03, -.05, -.32, .070, .012], [.02, -.10, -.50, .060, .010]], A, { nu: 8 }); tubo(o, TELA, [[.04, -.02, 0, .040, .014], [.10, -.05, -.16, .050, .012], [.13, -.12, -.34, .040, .010]], B, { nu: 8 }); };

// --- Posturas: hombro (alza, abre, vira), codo, y lo que hacen tronco y cabeza ------------------------
// i: brazo izquierdo, d: el derecho. dedo: señala. t: tronco (inclina, gira). c: cabeza (inclina, gira, ladea)
export const POSES = {
  firme: { i: [.05, .20, 0, -.35], d: [.05, .20, 0, -.35], t: [0, 0], c: [.02, 0, 0] },
  cruza: { i: [-.62, .10, -1.25, -1.72], d: [-.78, .10, -1.25, -1.66], t: [-.05, 0], c: [.10, 0, 0] },
  caderas: { i: [.35, .72, -1.30, -1.62], d: [.35, .72, -1.30, -1.62], t: [-.03, 0], c: [-.04, .10, .06] },
  senala: { i: [.35, .72, -1.30, -1.62], d: [-1.42, .06, -.15, -.14], t: [.16, .26], c: [.12, -.18, .06], dedo: 1 },
  puno: { i: [.10, .34, 0, -.6], d: [-.92, .30, -.35, -1.95], t: [.10, .16], c: [.10, -.10, -.05] },
  abre: { i: [-.55, .62, .55, -.95], d: [-.55, .62, .55, -.95], t: [-.06, 0], c: [-.10, 0, .10] },
  encara: { i: [.25, .34, 0, -.55], d: [.25, .34, 0, -.55], t: [.26, 0], c: [-.10, 0, 0] },
  pena: { i: [.02, .10, 0, -.12], d: [.02, .10, 0, -.12], t: [.12, 0], c: [.36, .12, .05] },
  volante: { i: [-1.05, .02, -.30, -.55], d: [-1.05, .02, -.30, -.55], t: [.02, 0], c: [0, 0, 0] },
};
// Cara de cada gesto: cejas (giro, subida), boca (ancho, curva, abierta), ojos (abiertos). El ceño es lo normal aquí
export const GESTOS3 = {
  normal: { ce: .16, al: -.004, bo: [1, .3, .10], oj: .92 }, risa: { ce: .24, al: .002, bo: [1.22, 3.2, .62], oj: .78 }, serio: { ce: .42, al: -.014, bo: [.92, -1.6, .10], oj: .72 }, pena: { ce: -.34, al: .004, bo: [.82, -2.6, .12], oj: .84 },
  furia: { ce: .56, al: -.018, bo: [1.16, -2.4, .70], oj: .82 }, burla: { ce: .30, al: -.004, bo: [1.12, 2.2, .22], oj: .64 }, sorpresa: { ce: -.10, al: .020, bo: [.62, 0, .85], oj: 1.22 },
};
const POSTURA = { risa: 'abre', serio: 'cruza', furia: 'senala', burla: 'caderas', pena: 'pena', sorpresa: 'firme' };

// --- Moldes: la malla de cada cual se hace una vez -------------------------------------------------
const moldes = new Map();
function molde(quien) {
  if (moldes.has(quien)) return moldes.get(quien); const G = GENTE3[quien] || GENTE3.tu, o = cuerpo(); o.cejas = [[0, 0, 0], [0, 0, 0]]; o.boca = [0, 0, 0]; cabeza(o, G); vestir(o, G);
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(o.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(o.n), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(o.c), 3)); g.setAttribute('aH', new BufferAttribute(new Float32Array(o.h), 1)); g.setIndex(o.i); g.computeBoundingSphere();
  const m = { g, G, cejas: o.cejas, boca: o.boca, nx: HOMBRO[0] * (G.ancho || 1) }; moldes.set(quien, m); return m;
}
export const PERSONAS = Object.keys(GENTE3), triangulos = quien => molde(quien).g.index.count / 3;

const HUESO = `uniform mat4 uH[${HUESOS}]; uniform float uCurva; attribute float aH; mat4 miH(){ return uH[int(aH + .5)]; } vec3 torcer(vec3 p){ if (abs(aH - ${BOCA}.) < .5) p.y += uCurva * p.x * p.x; return p; }`;
// Luz propia: una llave fija a la izquierda de la cámara y un filo de color detrás, para que se les vea en plena noche
const LUZ = `uniform vec3 uFilo; uniform float uLlave; vec3 tebeo(vec3 n, vec3 c){ float k = dot(n, normalize(vec3(-.45, .62, .64))), r = dot(n, normalize(vec3(.80, .30, -.42))); float f = .16 + .28 * smoothstep(-.06, .02, k) + .34 * smoothstep(.46, .54, k); return c * f * uLlave * vec3(1., .95, .88) + uFilo * smoothstep(.62, .70, r) * (.25 + c); }`;
function tejido(filo) {
  const u = { uH: { value: Array.from({ length: HUESOS }, () => new Matrix4()) }, uCurva: { value: 0 }, uFilo: { value: new Color(...filo) }, uLlave: { value: 1 } };
  const m = material({ vertexColors: true }, { sol: false, faros: false, clave: 'persona', uniforms: u, parches: { vPars: HUESO, vFin: 'transformed = (miH() * vec4(torcer(transformed), 1.)).xyz;', fPars: LUZ, emision: 'totalEmissiveRadiance += tebeo(normalize(normal), diffuseColor.rgb);' } }), antes = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { antes(s, r); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(mat3(miH()) * objectNormal);'); }; m.u = u; return m;
}
// Para las tarjetas: se pinta directamente en pantalla, sin pasar por la cadena final
const VS = `${HUESO} varying vec3 vN, vC; uniform float uTinta; void main(){ mat4 h = miH(); vC = color; vec4 p = modelViewMatrix * h * vec4(torcer(position), 1.); vN = normalize(normalMatrix * mat3(h) * normal); p.xyz += vN * uTinta * -p.z; if (uTinta > 0.) p.z -= .022; gl_Position = projectionMatrix * p; }`;
const FS = `varying vec3 vN, vC; uniform float uTinta; ${LUZ} void main(){ vec3 c = uTinta > 0. ? vec3(.006, .004, .012) : tebeo(normalize(vN), vC) * 1.55; c = c / (1. + max(0., max(c.r, max(c.g, c.b)) - .85) * .6); gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.); }`;

const E = new Euler(), Q = new Quaternion(), UNO = new Vector3(1, 1, 1), V = new Vector3(), W = new Vector3(), A = new Matrix4(), B = new Matrix4();
const poner = (m, x, y, z, a = 0, b = 0, c = 0, orden = 'XYZ', s = UNO) => m.compose(V.set(x, y, z), Q.setFromEuler(E.set(a, b, c, orden)), s);

/** Un actor: la malla de alguien con sus huesos. Se le dice qué postura y qué gesto tiene, y si está hablando */
export function crearPersona(quien, { directo = false, filo = '#4fd8ff' } = {}) {
  const K = molde(quien), G = K.G, al = G.alto || 1, F = lin(filo), raiz = new Group(); let u;
  if (directo) { u = { uH: { value: Array.from({ length: HUESOS }, () => new Matrix4()) }, uCurva: { value: 0 }, uFilo: { value: new Color(...F) }, uLlave: { value: 1 } }; const mk = (t, x = {}) => new ShaderMaterial({ vertexShader: VS, fragmentShader: FS, vertexColors: true, uniforms: { ...u, uTinta: { value: t } }, ...x }); raiz.add(new Mesh(K.g, mk(0)), new Mesh(K.g, mk(.0085, { side: BackSide }))); }
  else { const m = tejido(F); u = m.u; raiz.add(new Mesh(K.g, m)); }
  for (const m of raiz.children) { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; } raiz.scale.setScalar(al);
  const base = POSES[G.pose || 'firme'], copia = P => ({ i: [...P.i], d: [...P.d], t: [...P.t], c: [...P.c], dedo: P.dedo || 0 }); let fase = quien.length * 1.7 + quien.charCodeAt(0), pestaneo = 1 + fase % 3, abre = 0, pos = copia(base); const cara = { ce: .16, al: 0, an: 1, cu: .3, ab: .1, oj: .92 };
  const e = {
    quien, raiz, u, gesto: 'normal', pose: null, habla: false, mira: 0,
    /** Cambia de gesto y, si no se dice otra cosa, de postura */
    actua(gesto = 'normal', pose = null) { e.gesto = GESTOS3[gesto] ? gesto : 'normal'; e.pose = pose || POSTURA[e.gesto] || null; },
    paso(dt, seco = false) {
      fase += dt; const k = seco ? 1 : 1 - Math.exp(-dt * 7), N = POSES[e.pose] || base, g = GESTOS3[e.gesto], va = (o, i, v) => { o[i] += (v - o[i]) * k; };
      for (const q of ['i', 'd', 't', 'c']) for (let j = 0; j < pos[q].length; j++) va(pos[q], j, N[q][j]); va(pos, 'dedo', N.dedo || 0); va(cara, 'ce', g.ce); va(cara, 'al', g.al); va(cara, 'an', g.bo[0]); va(cara, 'cu', g.bo[1]);
      // Al hablar la boca va a golpes de sílaba y el cuerpo acompaña
      const s = Math.sin, sil = e.habla ? Math.max(.12, .5 + .5 * s(fase * 17) * s(fase * 6.3 + 1) + .22 * s(fase * 29)) : g.bo[2]; abre += (sil - abre) * (seco ? 1 : 1 - Math.exp(-dt * 26)); const enf = e.habla ? 1 : .25, res = s(fase * 1.9) * .012;
      if ((pestaneo -= dt) < -.13) pestaneo = 1.6 + (fase * 7.3 % 3); const ojo = pestaneo < 0 ? .08 : g.oj; cara.oj += (ojo - cara.oj) * (seco ? 1 : 1 - Math.exp(-dt * 40)); if (seco) cara.oj = g.oj;
      const H = u.uH.value, m = e.mira;
      H[CADERA].identity(); poner(H[PECHO], 0, CINTURA + res * .25, 0, pos.t[0] + res + enf * .025 * s(fase * 3.1), pos.t[1] + m * .35, enf * .02 * s(fase * 1.7));
      poner(A, 0, NUCA - CINTURA, -.004, pos.c[0] + enf * (.05 * s(fase * 5.3) + .03 * s(fase * 2.1)), pos.c[1] + m * .65 + enf * .05 * s(fase * 1.3), pos.c[2] + enf * .03 * s(fase * 2.7), 'YXZ'); H[CABEZA].multiplyMatrices(H[PECHO], A);
      [[1, BRAZO_I, ANTE_I, pos.i], [-1, BRAZO_D, ANTE_D, pos.d]].forEach(([l, b, a, q], j) => { const v = enf * (j ? .09 : .05); A.makeRotationFromEuler(E.set(q[0] + v * s(fase * 4.1 + j), q[2] * l, q[1] * l + res, 'ZXY')); A.setPosition(l * K.nx, HOMBRO[1] - CINTURA + res * .4, 0); H[b].multiplyMatrices(H[PECHO], A); poner(B, 0, CODO, 0, q[3] - v * (1 + s(fase * 5.7 + j * 2))); H[a].multiplyMatrices(H[b], B); });
      poner(A, 0, -.292, .024, 0, 0, 0, 'XYZ', W.set(1, Math.max(.02, pos.dedo), 1)); H[DEDO].multiplyMatrices(H[ANTE_D], A);
      poner(A, 0, CY + .02, 0, 0, 0, 0, 'XYZ', W.set(1, cara.oj, 1)); H[OJOS].multiplyMatrices(H[CABEZA], A);
      for (const [l, b, c] of [[1, CEJA_I, K.cejas[0]], [-1, CEJA_D, K.cejas[1]]]) { poner(A, c[0], c[1] + cara.al + (e.habla ? .004 * s(fase * 4.4) : 0), c[2], 0, l * .32, l * cara.ce, 'YXZ'); H[b].multiplyMatrices(H[CABEZA], A); }
      poner(A, K.boca[0], K.boca[1], K.boca[2], 0, 0, 0, 'XYZ', W.set(cara.an * (1 - .16 * abre * (e.habla ? 1 : 0)), .16 + .95 * abre, 1)); H[BOCA].multiplyMatrices(H[CABEZA], A); u.uCurva.value = cara.cu * 2.6 / (.35 + abre);
      poner(A, 0, 1.44 - CINTURA, -.15, .30 + .22 * s(fase * 3.7), .35 * s(fase * 1.3), .1 * s(fase * 5)); H[TELA].multiplyMatrices(H[PECHO], A);
    },
    /** Dónde tiene los ojos, en el mundo */
    ojos(v) { return v.set(0, 1.66, 0).multiplyScalar(al).applyAxisAngle(ARRIBA, raiz.rotation.y).add(raiz.position); },
    soltar() { raiz.removeFromParent(); for (const m of raiz.children) m.material.dispose(); },
  };
  e.paso(0, true); return e;
}
const ARRIBA = new Vector3(0, 1, 0);

// --- Los que están en la calle -------------------------------------------------------------------
/** Actores de pie en el mundo, con su mancha de sombra */
export function crearReparto(escena) {
  const L = [], N = 20, p = [0, 0, 0], c = [0, 0, 0, .55], i = []; for (let k = 0; k <= N; k++) { const a = k / N * 6.28318; p.push(Math.sin(a) * .46, 0, Math.cos(a) * .40); c.push(0, 0, 0, 0); if (k) i.push(0, k, k + 1); } const gs = new BufferGeometry(); gs.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); gs.setAttribute('color', new BufferAttribute(new Float32Array(c), 4)); gs.setIndex(i); const ms = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return {
    get lista() { return L; }, de: quien => L.find(a => a.quien === quien) || null,
    /** donde: { x, y, z, rumbo }. filo: color de la luz de atrás */
    traer(quien, donde, { filo = '#4fd8ff', gesto = 'serio', pose = null } = {}) { this.echar(quien); /* cada cual, una vez */ const a = crearPersona(quien, { filo }), s = new Mesh(gs, ms); s.position.y = .025; a.raiz.add(s); a.raiz.position.set(donde.x, donde.y, donde.z); a.raiz.rotation.y = donde.rumbo; a.actua(gesto, pose); a.paso(0, true); escena.add(a.raiz); L.push(a); return a; },
    /** Alguien escondido, para que sus sombreadores se preparen con los del mundo y no en mitad de una escena */
    molde() { const a = crearPersona('guaci', {}), s = new Mesh(gs, ms); a.raiz.add(s); a.raiz.visible = false; escena.add(a.raiz); },
    echar(quien) { for (let k = L.length; k--;) if (quien === undefined || L[k].quien === quien) L.splice(k, 1)[0].soltar(); },
    paso(dt) { for (const a of L) a.paso(dt); },
  };
}

// --- Las tarjetas: el busto de quien habla se pinta en vivo en su hueco de la pantalla ----------------------
export function crearBustos(renderer) {
  const esc = new Scene(), cam = new PerspectiveCamera(24, 1, .1, 10), actores = new Map(), M = [], ant = new Color(), fondo = new Color();
  const actor = quien => { let a = actores.get(quien); if (!a) actores.set(quien, a = crearPersona(quien, { directo: true, filo: '#ffffff' })); return a; };
  const encuadrar = (a, asp) => { const al = a.raiz.scale.x; cam.aspect = asp; cam.updateProjectionMatrix(); cam.position.set(-.34, 1.66 * al, 1.72 * al / Math.min(1, asp * 1.05)); cam.lookAt(0, 1.60 * al, 0); cam.updateMatrixWorld(); };
  // Se dibuja aparte, con antialiasing y profundidad propios, y se copia a su hueco: el lienzo del juego no tiene ni una cosa ni la otra
  const copia = new ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 vU; void main(){ gl_FragColor = texture2D(t, vU); }', depthTest: false, depthWrite: false }), marco = new Scene(), VP = new Vector4(); let RT = null;
  { const m = new Mesh(new PlaneGeometry(2, 2), copia); m.frustumCulled = false; marco.add(m); }
  function retratar(a, x, y, w, h, color) { // en píxeles de CSS y con la y desde abajo
    const k = Math.min(3, globalThis.devicePixelRatio || 1), W = Math.min(512, Math.round(w * k)), H = Math.min(512, Math.round(h * k)); RT ||= new WebGLRenderTarget(W, H, { samples: 4 }); if (RT.width !== W || RT.height !== H) RT.setSize(W, H);
    esc.clear(); esc.add(a.raiz); encuadrar(a, w / h); renderer.getClearColor(ant); const alfa = renderer.getClearAlpha(); fondo.set(color).convertLinearToSRGB(); renderer.setRenderTarget(RT); renderer.setClearColor(fondo, 1); renderer.clear(true, true, false); renderer.render(esc, cam); renderer.setRenderTarget(null); renderer.setClearColor(ant, alfa);
    renderer.getViewport(VP); copia.uniforms.t.value = RT.texture; renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.setScissorTest(true); renderer.render(marco, cam); renderer.setScissorTest(false); renderer.setViewport(VP);
  }
  return {
    /** Pone a alguien en un hueco. sitio: elemento de la página. null lo quita */
    poner(sitio, quien, gesto = 'normal', color = '#ffc92e', habla = true) { let q = M.find(m => m.sitio === sitio); if (!quien) { if (q) M.splice(M.indexOf(q), 1); return; } if (!q) M.push(q = { sitio }); const a = actor(quien); a.actua(gesto); if (q.a !== a) a.paso(0, true); a.habla = habla; Object.assign(q, { a, color, mide: 0, t: 0 }); },
    callar(sitio) { const q = M.find(m => m.sitio === sitio); if (q) q.a.habla = false; },
    dibujar(dt, alto) {
      if (!M.length) return; const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null);
      for (const q of M) { q.t += dt; if ((q.mide -= dt) <= 0 || !dt) { /* en pausa la página cambia de sitio las tarjetas */ const r = q.sitio.getBoundingClientRect(); q.r = r; q.mide = !dt || q.t < .6 ? 0 : .3; q.ve = r.width > 8 && r.bottom > 0 && r.top < alto && getComputedStyle(q.sitio).visibility !== 'hidden'; } if (!q.ve) continue; q.a.paso(Math.min(dt, .05)); retratar(q.a, q.r.left, alto - q.r.bottom, q.r.width, q.r.height, q.color); }
      renderer.autoClear = auto;
    },
    get hay() { return M.length > 0; },
    preparar() { const a = actor('guaci'); a.paso(0, true); RT ||= new WebGLRenderTarget(64, 64, { samples: 4 }); retratar(a, 0, 0, 2, 2, '#17131f'); },
    /** Foto fija para las listas de las tiendas, con el fondo transparente */
    foto(quien, gesto = 'normal') {
      const id = quien + gesto; if (fotos[id]) return fotos[id]; const n = 144, a = crearPersona(quien, { directo: true, filo: '#ffffff' }), RT = new WebGLRenderTarget(n, n, { samples: 4 }), antes = renderer.getRenderTarget(), alfa = renderer.getClearAlpha(); renderer.getClearColor(ant); a.actua(gesto); a.paso(0, true);
      esc.clear(); esc.add(a.raiz); encuadrar(a, 1); renderer.setRenderTarget(RT); renderer.setClearColor('#000000', 0); renderer.clear(); renderer.render(esc, cam); const px = new Uint8Array(n * n * 4); renderer.readRenderTargetPixels(RT, 0, 0, n, n, px); renderer.setRenderTarget(antes); renderer.setClearColor(ant, alfa); RT.dispose(); a.soltar();
      const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) im.data.set(px.subarray((n - 1 - j) * n * 4, (n - j) * n * 4), j * n * 4); x.putImageData(im, 0, 0); return fotos[id] = c.toDataURL('image/png');
    },
  };
}
const fotos = {};
