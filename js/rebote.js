// La luz entre las casas: cuánto cielo se ve desde cada punto de la calle, hasta dónde llega la sombra de lo que tapa el sol y cuánta luz devuelven el suelo y las fachadas soleadas.
// Se calcula sobre un plano de alturas de toda la isla. La sombra lejana y el rebote van en una textura que los materiales leen en cada vértice: no cuestan nada por píxel.
import { ClampToEdgeWrapping, DataTexture, HalfFloatType, LinearFilter, NoColorSpace, RGBAFormat } from './three.min.js';
import { uniformes } from './materiales.js';
import { media } from './malla.js';
import { hipo } from './hipo.js';
import { apurado, respiro } from './ceder.js';

const PASO = 5, BASE = 100, ALTURAS = [1.5, 9, 22, 60], RUMBOS = [[1, 0], [.707, .707], [0, 1], [-.707, .707], [-1, 0], [-.707, -.707], [0, -1], [.707, -.707]], SALTOS = [1.1, 2, 3.2, 5, 8, 13];
export const REBOTE = { base: BASE };

/** mundo: { X0, X1, Z0, Z1 }; altura(x, z): el suelo */
export function crearRebote({ mundo: W, altura }) {
  const X0 = W.X0, Z0 = W.Z0, nx = Math.ceil((W.X1 - X0) / PASO) + 1, nz = Math.ceil((W.Z1 - Z0) / PASO) + 1, N = nx * nz, suelo = new Float32Array(N), alto = new Float32Array(N), dentro = new Uint8Array(N);
  { const K = 2, mx = Math.ceil(nx / K) + 2, mz = Math.ceil(nz / K) + 2, G = new Float32Array(mx * mz); for (let j = 0; j < mz; j++) for (let i = 0; i < mx; i++) G[j * mx + i] = altura(X0 + i * K * PASO, Z0 + j * K * PASO); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = i >> 1, b = j >> 1, u = (i & 1) * .5, v = (j & 1) * .5, q = b * mx + a; suelo[j * nx + i] = (G[q] * (1 - u) + G[q + 1] * u) * (1 - v) + (G[q + mx] * (1 - u) + G[q + mx + 1] * u) * v; } }
  alto.set(suelo); let cielos = null, textura = null;
  // Rellena las casillas de dentro de los edificios con lo que hay en la calle de al lado: así, junto a la pared, no se cuela lo de debajo de la casa
  const derramar = (F, veces = 2) => { let hecho = dentro.slice(); for (let v = 0; v < veces; v++) { const nuevo = hecho.slice(); for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i; if (!hecho[q]) continue; let s = 0, n = 0; for (const d of [-1, 1, -nx, nx, -nx - 1, -nx + 1, nx - 1, nx + 1]) if (!hecho[q + d]) { s += F[q + d]; n++; } if (n) { F[q] = s / n; nuevo[q] = 0; } } hecho = nuevo; } };
  const mira = (F, x, z) => { const u = Math.min(nx - 1.001, Math.max(0, (x - X0) / PASO)), v = Math.min(nz - 1.001, Math.max(0, (z - Z0) / PASO)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * nx + i; return (F[q] * (1 - a) + F[q + 1] * a) * (1 - b) + (F[q + nx] * (1 - a) + F[q + nx + 1] * a) * b; };
  const api = {
    nx, nz,
    /** Edificios { x, z, c, s, hx, hz, alto }: se levantan sobre el plano y se cuenta el cielo que dejan ver a tres alturas */
    async levantar(cajas) {
      const cerca = new Uint8Array(N), R0 = 13;
      for (const b of cajas) { const R = hipo(b.hx, b.hz) + 1, i0 = Math.max(0, Math.floor((b.x - R - X0) / PASO)), i1 = Math.min(nx - 1, Math.ceil((b.x + R - X0) / PASO)), j0 = Math.max(0, Math.floor((b.z - R - Z0) / PASO)), j1 = Math.min(nz - 1, Math.ceil((b.z + R - Z0) / PASO)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = X0 + i * PASO - b.x, dz = Z0 + j * PASO - b.z; if (Math.abs(dx * b.c - dz * b.s) > b.hx + .4 || Math.abs(dx * b.s + dz * b.c) > b.hz + .4) continue; const q = j * nx + i; dentro[q] = 1; if (b.alto > alto[q]) alto[q] = b.alto; } for (let j = Math.max(0, j0 - R0); j <= Math.min(nz - 1, j1 + R0); j++) cerca.fill(1, j * nx + Math.max(0, i0 - R0), j * nx + Math.min(nx - 1, i1 + R0) + 1); }
      cielos = [0, 1, 2].map(() => new Float32Array(N).fill(1)); const D = RUMBOS.flatMap(([x, z]) => SALTOS.map(s => [Math.round(x * s), Math.round(z * s)])), L = D.map(([x, z]) => 1 / (hipo(x, z) * PASO)), nr = RUMBOS.length, ns = SALTOS.length;
      for (let j = 0; j < nz; j++) { if (apurado()) await respiro(); for (let i = 0; i < nx; i++) { const q = j * nx + i; if (!cerca[q] || dentro[q]) continue; const y = suelo[q]; let a = 0, b = 0, c = 0; for (let r = 0, k = 0; r < nr; r++) { let m0 = 0, m1 = 0, m2 = 0; for (let s = 0; s < ns; s++, k++) { const x = i + D[k][0], z = j + D[k][1]; if (x < 0 || z < 0 || x >= nx || z >= nz) continue; const h = alto[z * nx + x] - y, l = L[k], h0 = (h - ALTURAS[0]) * l; if (h0 <= 0) continue; if (h0 > m0) m0 = h0; const h1 = (h - ALTURAS[1]) * l, h2 = (h - ALTURAS[2]) * l; if (h1 > m1) m1 = h1; if (h2 > m2) m2 = h2; } a += 1 / (1 + m0 * m0); b += 1 / (1 + m1 * m1); c += 1 / (1 + m2 * m2); } cielos[0][q] = a / nr; cielos[1][q] = b / nr; cielos[2][q] = c / nr; } }
      for (let k = 0; k < 3; k++) { await respiro(); derramar(cielos[k]); cielos[k] = Uint8Array.from(cielos[k], v => v * 255 + .5); } // en bytes: ocho megas menos
    },
    /** Parte de cielo que se ve en un punto, de 0 a 1 */
    cielo(x, y, z) { if (!cielos) return 1; const h = y - mira(suelo, x, z), [a, b, c, d] = ALTURAS; if (h <= a) return mira(cielos[0], x, z) / 255; if (h >= d) return 1; const k = h < b ? 0 : h < c ? 1 : 2, u = mira(cielos[k], x, z) / 255, v = k < 2 ? mira(cielos[k + 1], x, z) / 255 : 1, p = ALTURAS[k]; return u + (v - u) * (h - p) / (ALTURAS[k + 1] - p); },
    tapado: (x, z) => dentro[Math.min(nz - 1, Math.max(0, Math.round((z - Z0) / PASO))) * nx + Math.min(nx - 1, Math.max(0, Math.round((x - X0) / PASO)))] > 0,
    /** S: hacia el sol. Barre el plano a favor de la luz: cada casilla hereda la sombra de la anterior, un poco más baja. activa: si hay mapa de sombras cerca; minimo: luz que llega a la sombra */
    alumbrar(S, activa, minimo) {
      const h = hipo(S.x, S.z) || 1e-6, ax = Math.abs(S.x) >= Math.abs(S.z), sg = (ax ? S.x : S.z) > 0 ? 1 : -1, o = ax ? S.z / Math.abs(S.x) : S.x / Math.abs(S.z), baja = PASO * Math.sqrt(1 + o * o) * S.y / h, n = ax ? nx : nz, m = ax ? nz : nx, di = ax ? 1 : nx, dj = ax ? nx : 1, H = new Float32Array(N).fill(-BASE + 1);
      for (let a = 1; a < n; a++) { const i = sg > 0 ? n - 1 - a : a, de = (i + sg) * di; for (let j = 0; j < m; j++) { const q = j + o, k = Math.floor(q), f = q - k; if (k < 0 || k + 1 >= m) continue; const A = de + k * dj, B = A + dj, u = alto[A] > H[A] ? alto[A] : H[A], v = alto[B] > H[B] ? alto[B] : H[B], r = u * (1 - f) + v * f - baja; if (r > -BASE + 1) H[i * di + j * dj] = r; } }
      // Rebote: qué parte de lo que hay alrededor está al sol, promediada en quince metros
      const V = new Float32Array(N), P = new Float32Array(N); for (let q = 0; q < N; q++) { const s = suelo[q]; if (dentro[q]) { P[q] = .7; V[q] = .7 * Math.min(1, Math.max(0, (alto[q] - Math.max(H[q], s)) / (alto[q] - s + .1))); } else { P[q] = 1; V[q] = Math.min(1, Math.max(0, (s + 1 - H[q]) * .5 + .5)); } }
      const R = 3, fila = new Float32Array(Math.max(nx, nz)); const difuso = (F, n1, n2, d1, d2) => { for (let b = 0; b < n2; b++) { let s = 0; const q0 = b * d2; for (let a = 0; a < Math.min(R, n1); a++) s += F[q0 + a * d1]; for (let a = 0; a < n1; a++) { if (a + R < n1) s += F[q0 + (a + R) * d1]; if (a - R - 1 >= 0) s -= F[q0 + (a - R - 1) * d1]; fila[a] = s; } for (let a = 0; a < n1; a++) F[q0 + a * d1] = fila[a]; } }; for (const F of [V, P]) { difuso(F, nx, nz, 1, nx); difuso(F, nz, nx, nx, 1); }
      derramar(H); const d = textura?.image.data || new Uint16Array(N * 4); for (let q = 0; q < N; q++) { d[q * 4] = media(H[q] + BASE); d[q * 4 + 1] = media(V[q] / Math.max(P[q], .01)); }
      if (!textura) { textura = new DataTexture(d, nx, nz, RGBAFormat, HalfFloatType); textura.minFilter = textura.magFilter = LinearFilter; textura.wrapS = textura.wrapT = ClampToEdgeWrapping; textura.generateMipmaps = false; textura.colorSpace = NoColorSpace; } textura.needsUpdate = true;
      uniformes.uReb.value = textura; uniformes.uRebCaja.value.set(X0 - PASO / 2, Z0 - PASO / 2, 1 / (nx * PASO), 1 / (nz * PASO)); uniformes.uRebK.value.set(1, minimo, activa ? 1 : 0);
    },
    liberar() { textura?.dispose(); apagarRebote(); },
  };
  return api;
}
const NADA = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); NADA.needsUpdate = true; uniformes.uReb.value = NADA;
/** Fuera de la ciudad abierta no hay plano de alturas: manda lo horneado en cada malla */
export function apagarRebote() { uniformes.uReb.value = NADA; uniformes.uRebK.value.set(0, 0, 1); }
