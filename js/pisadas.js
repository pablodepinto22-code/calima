// Por dónde han pasado los coches fuera del asfalto: lo que crece se queda tumbado en las rodadas, y no vuelve a levantarse en cuanto se van.
// Una textura que se repite cada LADO metros alrededor de la cámara. Lo que sale de ella se guarda, y reaparece al volver.
import { DataTexture, LinearFilter, RepeatWrapping, RGBAFormat, Vector4 } from './three.min.js';

const N = 384, LADO = 96, B = 16, NB = N / B, METRO = N / LADO, MEDIO = LADO / 2 - 4, GUARDA = 900; // B: puntos de lado de cada losa
const d = new Uint8Array(N * N * 4); for (let i = 0; i < d.length; i += 4) d[i + 1] = d[i + 2] = 128;
const textura = new DataTexture(d, N, N, RGBAFormat); textura.magFilter = textura.minFilter = LinearFilter; textura.wrapS = textura.wrapT = RepeatWrapping; textura.generateMipmaps = false; textura.needsUpdate = true;
/** uPisadas: cuánto está pisado y hacia dónde (seno y coseno del rumbo). uPisaC: centro, 1 / lado y alcance */
export const PISADAS = { uPisadas: { value: textura }, uPisaC: { value: new Vector4(0, 0, 1 / LADO, MEDIO) } };
export const GLSL_PISADAS = /* glsl */`uniform sampler2D uPisadas; uniform vec4 uPisaC;
  vec4 pisada(vec2 p){ vec2 e = abs(p - uPisaC.xy); return texture2D(uPisadas, p * uPisaC.z) * vec4(smoothstep(uPisaC.w, uPisaC.w - 6., max(e.x, e.y)), 1., 1., 1.); }`;

const losas = new Map(), puestas = new Int32Array(NB * NB * 2).fill(1e9), clave = (i, j) => i * 65536 + j, mod = (a, n) => ((a % n) + n) % n; let sucias = new Set();
const filas = (u, v) => { for (let y = 0; y < B; y++) textura.addUpdateRange(((v * B + y) * N + u * B) * 4, B * 4); textura.needsUpdate = true; };
// Pone en su hueco la losa (i, j) del mundo, con lo que tuviera guardado
function poner(i, j) {
  const u = mod(i, NB), v = mod(j, NB), h = (v * NB + u) * 2; if (puestas[h] === i && puestas[h + 1] === j) return; const L = losas.get(clave(i, j)), habia = puestas[h] < 1e8 && losas.has(clave(puestas[h], puestas[h + 1])); puestas[h] = i; puestas[h + 1] = j; if (!L && !habia) return;
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const o = ((v * B + y) * N + u * B + x) * 4, q = (y * B + x) * 3; d[o] = L ? L[q] : 0; d[o + 1] = L ? L[q + 1] : 128; d[o + 2] = L ? L[q + 2] : 128; } sucias.add(v * NB + u);
}
function punto(X, Z, f, a, b) {
  const i = Math.floor(X / B), j = Math.floor(Z / B), k = clave(i, j); let L = losas.get(k); if (!L) { losas.set(k, L = new Uint8Array(B * B * 3).fill(128)); for (let q = 0; q < L.length; q += 3) L[q] = 0; if (losas.size > GUARDA) losas.delete(losas.keys().next().value); }
  const x = X - i * B, z = Z - j * B, q = (z * B + x) * 3; if (L[q] >= f) return; L[q] = f; L[q + 1] = a; L[q + 2] = b; const u = mod(i, NB), v = mod(j, NB), h = (v * NB + u) * 2; if (puestas[h] !== i || puestas[h + 1] !== j) return; const o = ((v * B + z) * N + u * B + x) * 4; d[o] = f; d[o + 1] = a; d[o + 2] = b; sucias.add(v * NB + u);
}
/** Lo que aplasta un coche al ir de donde estaba a donde está: las dos rodadas del todo, la panza a medias y los bordes un poco */
export function pisar(c, x0, z0) {
  const dx = c.x - x0, dz = c.z - z0, l = Math.sqrt(dx * dx + dz * dz); if (l > 9) return; const m = c.modelo, s = Math.sin(c.rumbo), q = Math.cos(c.rumbo), a = Math.round(s * 127 + 128), b = Math.round(q * 127 + 128), n = Math.ceil(l * METRO) || 1, w = m.semi, L = m.largo / 2 - .3;
  // Avanzando basta con el morro: la carrocería entera solo hace falta al ponerlo ahí o si se cruza
  const cruza = Math.abs(dx * q - dz * s) > .3 * l || c.vF < 0, de = l < .05 || cruza ? -L : L - l - .3;
  for (let v = de; v <= L; v += .22) for (let u = -w - .16; u <= w + .16; u += .2) { const h = Math.abs(u), f = h > w ? 90 : h > w - .42 ? 255 : 176; punto(Math.floor((c.x + s * v + q * u) * METRO), Math.floor((c.z + q * v - s * u) * METRO), f, a, b); }
}
/** Lo que hay alrededor de (x, z) sube a la gráfica. Sin nada nuevo, no cuesta */
const ult = [1e9, 1e9];
export function centrar(x, z) {
  PISADAS.uPisaC.value.x = x; PISADAS.uPisaC.value.y = z; const i = Math.floor(x * METRO / B), j = Math.floor(z * METRO / B);
  if (i !== ult[0] || j !== ult[1]) { ult[0] = i; ult[1] = j; for (let u = i - NB / 2; u < i + NB / 2; u++) for (let v = j - NB / 2; v < j + NB / 2; v++) poner(u, v); }
  if (sucias.size) { if (sucias.size > NB * NB / 3) { textura.clearUpdateRanges(); textura.needsUpdate = true; } else for (const k of sucias) filas(k % NB, Math.floor(k / NB)); sucias.clear(); }
}
/** Otra partida o otro sitio: todo en pie */
export function levantar() { losas.clear(); puestas.fill(1e9); ult[0] = 1e9; for (let i = 0; i < d.length; i += 4) { d[i] = 0; d[i + 1] = d[i + 2] = 128; } sucias.clear(); textura.clearUpdateRanges(); textura.needsUpdate = true; }
/** Cuánto hay pisado en un punto, de 0 a 1 */
export const pisado = (x, z) => { const X = Math.floor(x * METRO), Z = Math.floor(z * METRO), i = Math.floor(X / B), j = Math.floor(Z / B), L = losas.get(clave(i, j)); return L ? L[((Z - j * B) * B + X - i * B) * 3] / 255 : 0; };
