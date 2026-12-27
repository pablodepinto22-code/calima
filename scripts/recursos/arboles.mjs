// Convierte árboles escaneados (millones de triángulos) en versiones para el juego, sin tarjeta gráfica.
//   node arboles.mjs <carpeta_modelos> <carpeta_intermedia> <especie>
// Salida por especie: láminas de ocho vistas, ramitas fotografiadas para las hojas y una malla ligera.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { MeshoptSimplifier as S } from 'meshoptimizer';

export const NW = 256, NH = 408, VISTAS = 8, CELDA = 512;
// alto: metros en el juego. racimos: grupos de hojas de la malla ligera. madera: triángulos de tronco y ramas
const ESPECIES = {
  pinoA: { modelo: 'pine_tree_01', nodo: 0, alto: 17, racimos: 190, madera: 620 }, pinoB: { modelo: 'pine_tree_01', nodo: 2, alto: 14, racimos: 170, madera: 560 },
  abetoA: { modelo: 'fir_tree_01', nodo: 0, alto: 18, racimos: 190, madera: 600 }, abetoB: { modelo: 'fir_tree_01', nodo: 1, alto: 14, racimos: 170, madera: 560 }, abetoC: { modelo: 'fir_sapling_medium', nodo: 1, alto: 7, racimos: 120, madera: 200 },
  encina: { modelo: 'island_tree_01', nodo: 0, alto: 8.5, racimos: 180, madera: 700 }, sabina: { modelo: 'island_tree_02', nodo: 0, alto: 6, racimos: 150, madera: 620 }, laurel: { modelo: 'tree_small_02', nodo: 0, alto: 9.5, racimos: 190, madera: 620 },
  lentisco: { modelo: 'searsia_lucida', nodo: 0, alto: 2.5, racimos: 70, madera: 120 }, zarza: { modelo: 'searsia_burchellii', nodo: 0, alto: 2.9, racimos: 80, madera: 160 }, tabaiba: { modelo: 'othonna_cerarioides', nodo: 0, alto: 2.3, racimos: 60, madera: 100 },
  drago: { modelo: 'quiver_tree_02', nodo: 0, alto: 4.6, entero: 2300 }, dragoAlto: { modelo: 'quiver_tree_01', nodo: 0, alto: 7.5, entero: 2300 },
};
const GRUESO = /trunk|^island_tree_0\d$|^tree_small_02_trunk|dead|^searsia_lucida$|^searsia_burchellii$|^othonna_cerarioides$/;
const HOJA = /twig|leaves|leaf/i, lin = Float32Array.from({ length: 256 }, (_, i) => (i /= 255) <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4), srgb = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

async function leer(ruta, nodo) {
  const j = JSON.parse(readFileSync(ruta)), B = readFileSync(join(dirname(ruta), j.buffers[0].uri)), nodos = j.nodes.filter(n => n.mesh !== undefined), n = nodos[nodo], sal = [];
  const vista = (k, T, c) => { const a = j.accessors[k], v = j.bufferViews[a.bufferView], o = (v.byteOffset || 0) + (a.byteOffset || 0), nc = a.count * c; return o % T.BYTES_PER_ELEMENT ? new T(B.buffer.slice(B.byteOffset + o, B.byteOffset + o + nc * T.BYTES_PER_ELEMENT)) : new T(B.buffer, B.byteOffset + o, nc); };
  for (const p of j.meshes[n.mesh].primitives) {
    const m = j.materials[p.material], im = j.images[j.textures[m.pbrMetallicRoughness.baseColorTexture.index].source].uri, t = await sharp(join(dirname(ruta), im)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const ti = j.accessors[p.indices].componentType === 5125 ? Uint32Array : Uint16Array; sal.push({ nombre: m.name, hoja: HOJA.test(m.name), p: vista(p.attributes.POSITION, Float32Array, 3), n: vista(p.attributes.NORMAL, Float32Array, 3), uv: vista(p.attributes.TEXCOORD_0, Float32Array, 2), i: vista(p.indices, ti, 1), tex: { d: t.data, w: t.info.width, h: t.info.height } });
  }
  return sal;
}

// Luz ambiente: rejilla con la densidad del follaje, recorrida hacia el cielo en varias direcciones
function oclusion(partes, lim) {
  const N = 40, t = [0, 1, 2].map(k => (lim.b[k] - lim.a[k]) / N * 1.001 + 1e-6), D = new Float32Array(N ** 3), celda = (x, y, z) => { const a = Math.floor((x - lim.a[0]) / t[0]), b = Math.floor((y - lim.a[1]) / t[1]), c = Math.floor((z - lim.a[2]) / t[2]); return a < 0 || b < 0 || c < 0 || a >= N || b >= N || c >= N ? -1 : (b * N + c) * N + a; };
  for (const q of partes) if (q.hoja) for (let i = 0; i < q.i.length; i += 3) { const [a, b, c] = [q.i[i] * 3, q.i[i + 1] * 3, q.i[i + 2] * 3], u = [0, 1, 2].map(k => q.p[b + k] - q.p[a + k]), v = [0, 1, 2].map(k => q.p[c + k] - q.p[a + k]), ar = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2, k = celda(q.p[a], q.p[a + 1], q.p[a + 2]); if (k >= 0) D[k] += ar; }
  const cara = t[0] * t[2]; let media = 0, c = 0; for (let i = 0; i < D.length; i++) { D[i] /= cara; if (D[i] > 0) { media += D[i]; c++; } } media /= c || 1; const k0 = .34 / Math.max(media, .02);
  const DIR = [[0, 1, 0]]; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; DIR.push([Math.cos(a) * .75, .66, Math.sin(a) * .75], [Math.cos(a + .5) * .97, .24, Math.sin(a + .5) * .97]); }
  const O = new Float32Array(N ** 3); for (let b = 0; b < N; b++) for (let cz = 0; cz < N; cz++) for (let a = 0; a < N; a++) { let s = 0, w = 0; for (const d of DIR) { let x = a + .5, y = b + .5, z = cz + .5, h = 0; for (let q = 0; q < N; q++) { x += d[0]; y += d[1] * t[0] / t[1]; z += d[2]; if (x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= N) break; h += D[(Math.floor(y) * N + Math.floor(z)) * N + Math.floor(x)]; } const p = .35 + d[1]; s += Math.exp(-h * k0) * p; w += p; } O[(b * N + cz) * N + a] = s / w; }
  return (x, y, z) => { const k = celda(x, y, z); return k < 0 ? 1 : O[k]; };
}

// Dibuja triángulos con z-búfer. base: [ejeX, ejeY, ejeZ] como vectores; caja: límites en x e y. Muestras ss x ss por píxel.
function dibujar(partes, base, caja, w, h, ss, luz, filtro = null) {
  const W = w * ss, H = h * ss, Z = new Float32Array(W * H).fill(-1e9), C = new Float32Array(W * H * 3), r = azar(5), kx = W / (caja[1] - caja[0]), ky = H / (caja[3] - caja[2]);
  for (const [np, q] of partes.entries()) {
    const nv = q.p.length / 3, X = new Float32Array(nv), Y = new Float32Array(nv), Q = new Float32Array(nv), { d, w: tw, h: th } = q.tex;
    for (let i = 0; i < nv; i++) { const a = q.p[i * 3], b = q.p[i * 3 + 1], c = q.p[i * 3 + 2]; X[i] = (a * base[0][0] + b * base[0][1] + c * base[0][2] - caja[0]) * kx; Y[i] = (caja[3] - (a * base[1][0] + b * base[1][1] + c * base[1][2])) * ky; Q[i] = a * base[2][0] + b * base[2][1] + c * base[2][2]; }
    const pinta = (k, z, u, v, sombra) => { if (z <= Z[k]) return; const x = Math.min(tw - 1, Math.max(0, Math.floor((u - Math.floor(u)) * tw))), y = Math.min(th - 1, Math.max(0, Math.floor((v - Math.floor(v)) * th))), t = (y * tw + x) * 4; if (q.hoja && (d[t + 3] < 100 || Math.max(d[t], d[t + 1], d[t + 2]) < 14)) return; Z[k] = z; C[k * 3] = lin[d[t]] * sombra; C[k * 3 + 1] = lin[d[t + 1]] * sombra; C[k * 3 + 2] = lin[d[t + 2]] * sombra; };
    for (let i = 0; i < q.i.length; i += 3) {
      if (filtro && !filtro(np, i / 3)) continue;
      const a = q.i[i], b = q.i[i + 1], c = q.i[i + 2], x0 = X[a], y0 = Y[a], x1 = X[b], y1 = Y[b], x2 = X[c], y2 = Y[c], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), A = Math.abs(ar) / 2; if (A < 1e-9) continue;
      const nz = q.n[a * 3] * base[2][0] + q.n[a * 3 + 1] * base[2][1] + q.n[a * 3 + 2] * base[2][2], ny = q.n[a * 3 + 1] * (nz < 0 ? -1 : 1), so = luz(q.p[a * 3], q.p[a * 3 + 1], q.p[a * 3 + 2]) * (.80 + .20 * ny);
      const xa = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), xb = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - .5)), ya = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), yb = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - .5)); let algo = false;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const px = x + .5, py = y + .5, w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / ar, w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / ar, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue; algo = true; pinta(y * W + x, Q[a] * w0 + Q[b] * w1 + Q[c] * w2, q.uv[a * 2] * w0 + q.uv[b * 2] * w1 + q.uv[c * 2] * w2, q.uv[a * 2 + 1] * w0 + q.uv[b * 2 + 1] * w1 + q.uv[c * 2 + 1] * w2, so); }
      if (!algo && r() < A * 1.6) { const x = Math.floor((x0 + x1 + x2) / 3), y = Math.floor((y0 + y1 + y2) / 3); if (x >= 0 && y >= 0 && x < W && y < H) pinta(y * W + x, (Q[a] + Q[b] + Q[c]) / 3, (q.uv[a * 2] + q.uv[b * 2] + q.uv[c * 2]) / 3, (q.uv[a * 2 + 1] + q.uv[b * 2 + 1] + q.uv[c * 2 + 1]) / 3, so); }
    }
  }
  const o = new Uint8Array(w * h * 4), L = new Float32Array(w * h * 3), lleno = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let n = 0, R = 0, G = 0, Bz = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const k = (y * ss + j) * W + x * ss + i; if (Z[k] > -1e8) { n++; R += C[k * 3]; G += C[k * 3 + 1]; Bz += C[k * 3 + 2]; } } const k = y * w + x; if (n) { L[k * 3] = R / n; L[k * 3 + 1] = G / n; L[k * 3 + 2] = Bz / n; lleno[k] = 1; } o[k * 4 + 3] = Math.round(n / ss / ss * 255); }
  // El color se extiende bajo la transparencia para que no aparezcan halos claros de lejos
  let f = []; for (let k = 0; k < w * h; k++) if (lleno[k]) f.push(k); while (f.length) { const s = []; for (const k of f) { const x = k % w, y = (k - x) / w; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || lleno[j]) continue; lleno[j] = 1; L[j * 3] = L[k * 3]; L[j * 3 + 1] = L[k * 3 + 1]; L[j * 3 + 2] = L[k * 3 + 2]; s.push(j); } } f = s; }
  for (let k = 0; k < w * h; k++) for (let c = 0; c < 3; c++) o[k * 4 + c] = Math.min(255, Math.round(srgb(L[k * 3 + c]) * 255));
  return o;
}
const poner = (at, aw, px, x, y, w, h) => { for (let j = 0; j < h; j++) at.set(px.subarray(j * w * 4, (j + 1) * w * 4), ((y + j) * aw + x) * 4); };

// Reparte las hojas en grupos cercanos (k-medias) y halla los ejes propios de cada uno
function racimos(partes, K, lim) {
  const pts = [], r = azar(11); let total = 0; for (const q of partes) if (q.hoja) total += q.i.length / 3; const pr = Math.min(1, 240000 / total);
  for (const [np, q] of partes.entries()) if (q.hoja) for (let i = 0; i < q.i.length; i += 3) if (r() < pr) { const a = q.i[i] * 3; pts.push([q.p[a], q.p[a + 1], q.p[a + 2], np, i / 3]); }
  let C = Array.from({ length: K }, () => pts[Math.floor(r() * pts.length)].slice(0, 3)); const de = new Uint16Array(pts.length), paso = pts.length > 60000 ? Math.ceil(pts.length / 60000) : 1;
  const cerca = p => { let m = 1e9, k = 0; for (let c = 0; c < K; c++) { const d = (p[0] - C[c][0]) ** 2 + ((p[1] - C[c][1]) * 1.25) ** 2 + (p[2] - C[c][2]) ** 2; if (d < m) { m = d; k = c; } } return k; };
  for (let v = 0; v < 9; v++) { const A = C.map(() => [0, 0, 0, 0]); for (let i = v % paso; i < pts.length; i += paso) { const k = cerca(pts[i]); for (let q = 0; q < 3; q++) A[k][q] += pts[i][q]; A[k][3]++; } C = C.map((c, k) => A[k][3] ? A[k].slice(0, 3).map(x => x / A[k][3]) : pts[Math.floor(r() * pts.length)].slice(0, 3)); }
  const G = C.map(c => ({ c, l: [] })); pts.forEach((p, i) => { de[i] = cerca(p); G[de[i]].l.push(p); });
  for (const g of G) {
    if (g.l.length < 12) { g.l = []; continue; } const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of g.l) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a][b] += (p[a] - g.c[a]) * (p[b] - g.c[b]) / g.l.length;
    const pot = (M0, v) => { for (let k = 0; k < 40; k++) { const w = M0.map(f => f[0] * v[0] + f[1] * v[1] + f[2] * v[2]), l = Math.hypot(...w) || 1; v = w.map(x => x / l); } return v; }, e1 = pot(M, [.7, .3, .64]), l1 = M.reduce((s, f, a) => s + e1[a] * (f[0] * e1[0] + f[1] * e1[1] + f[2] * e1[2]), 0), M2 = M.map((f, a) => f.map((v, b) => v - l1 * e1[a] * e1[b])); let e2 = pot(M2, [.2, -.8, .5]); const d = e1.reduce((s, v, k) => s + v * e2[k], 0); e2 = e2.map((v, k) => v - d * e1[k]); const l = Math.hypot(...e2) || 1; e2 = e2.map(v => v / l);
    const fuera = e1[0] * g.c[0] + e1[2] * g.c[2] + e1[1] * .3; if (fuera < 0) e1.forEach((v, k) => { e1[k] = -v; }); const e3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (e3[1] < 0 ) { e2.forEach((v, k) => { e2[k] = -v; }); e3.forEach((v, k) => { e3[k] = -v; }); }
    g.e = [e1, e2, e3]; const pc = (e, f) => { const s = g.l.map(p => (p[0] - g.c[0]) * e[0] + (p[1] - g.c[1]) * e[1] + (p[2] - g.c[2]) * e[2]).sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; }; g.lim = g.e.map(e => [pc(e, .006), pc(e, .994)].map(v => v * 1.10));
  }
  return { G: G.filter(g => g.l.length) };
}

const id = process.argv[4], E = ESPECIES[id]; if (!E) throw new Error('Especie desconocida: ' + id); await S.ready;
const [, , MOD, SAL] = process.argv, T0 = Date.now(), partes = await leer(join(MOD, E.modelo, 'm.gltf'), E.nodo);
const lim = { a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }; for (const q of partes) for (let i = 0; i < q.p.length; i++) { lim.a[i % 3] = Math.min(lim.a[i % 3], q.p[i]); lim.b[i % 3] = Math.max(lim.b[i % 3], q.p[i]); }
const luz0 = oclusion(partes, lim), luz = (x, y, z) => .30 + .70 * luz0(x, y, z), k = E.alto / lim.b[1];
// --- Láminas
const H = lim.b[1] * 1.01, medio = Math.min(H * NW / NH / 2 * 2, Math.max(-lim.a[0], lim.b[0], -lim.a[2], lim.b[2]) * 1.02), imp = new Uint8Array(NW * VISTAS * NH * 4);
for (let v = 0; v < VISTAS; v++) { const a = v / VISTAS * Math.PI * 2, co = Math.cos(a), se = Math.sin(a); poner(imp, NW * VISTAS, dibujar(partes, [[co, 0, -se], [0, 1, 0], [se, 0, co]], [-medio, medio, 0, H], NW, NH, 3, luz), v * NW, 0, NW, NH); }
writeFileSync(join(SAL, id + '_imp.raw'), imp);
// --- Malla ligera
const copa = { p: [], n: [], o: [], uv: [], i: [] }, tronco = { p: [], n: [], o: [], uv: [], i: [] }, ram = new Uint8Array(CELDA * 4 * CELDA * 4);
let c0 = [0, 0, 0], y0 = 1e9, y1 = -1e9;
if (E.entero) { // dragos: la malla entera reducida, con su propia textura
  for (const [np, q] of partes.entries()) {
    const n = Math.round(E.entero * q.i.length / partes.reduce((s, x) => s + x.i.length, 0)), [idx] = S.simplifyWithAttributes(Uint32Array.from(q.i), q.p, 3, q.uv, 2, [.6, .6], null, n * 3, .06, []), m = new Map();
    for (const v of idx) { let w = m.get(v); if (w === undefined) { w = copa.p.length / 3; m.set(v, w); const x = q.p[v * 3], y = q.p[v * 3 + 1], z = q.p[v * 3 + 2]; copa.p.push(x * k, y * k, z * k); copa.n.push(q.n[v * 3], q.n[v * 3 + 1], q.n[v * 3 + 2]); copa.o.push(luz(x, y, z)); copa.uv.push((np + (q.uv[v * 2] - Math.floor(q.uv[v * 2]))) / 4, q.uv[v * 2 + 1] - Math.floor(q.uv[v * 2 + 1])); } copa.i.push(w); }
    const t = await sharp(Buffer.from(q.tex.d), { raw: { width: q.tex.w, height: q.tex.h, channels: 4 } }).resize(CELDA, CELDA).raw().toBuffer(); for (let i = 3; i < t.length; i += 4) t[i] = q.hoja && partes.length > 1 && Math.max(t[i - 1], t[i - 2], t[i - 3]) < 14 ? 0 : 255; poner(ram, CELDA * 4, t, np * CELDA, 0, CELDA, CELDA);
  }
} else {
  const { G } = racimos(partes, E.racimos, lim); let s = 0; for (const g of G) { for (let q = 0; q < 3; q++) c0[q] += g.c[q] * g.l.length; s += g.l.length; y0 = Math.min(y0, g.c[1]); y1 = Math.max(y1, g.c[1]); } c0 = c0.map(v => v / s);
  // Cuatro grupos bien poblados y parecidos al tipo medio hacen de modelo para las fotos
  const as = g => (g.lim[0][1] - g.lim[0][0]) / (g.lim[1][1] - g.lim[1][0]), ord = [...G].sort((a, b) => b.l.length - a.l.length).slice(0, Math.max(8, G.length >> 1)), med = ord.map(as).sort((a, b) => a - b)[ord.length >> 1], tipo = ord.sort((a, b) => Math.abs(as(a) - med) - Math.abs(as(b) - med)).slice(0, 12).sort((a, b) => b.l.length - a.l.length).slice(0, 4);
  for (const [t, g] of tipo.entries()) { const [e1, e2, e3] = g.e, o = v => v[0] * g.c[0] + v[1] * g.c[1] + v[2] * g.c[2], den = (np, i) => { const q = partes[np], a = q.i[i * 3] * 3, p = [q.p[a], q.p[a + 1], q.p[a + 2]]; if (Math.abs(p[0] - g.c[0]) + Math.abs(p[1] - g.c[1]) + Math.abs(p[2] - g.c[2]) > 4) return false; for (let c = 0; c < 2; c++) { const u = p.reduce((s, v, k) => s + (v - g.c[k]) * g.e[c][k], 0); if (u < g.lim[c][0] || u > g.lim[c][1]) return false; } const u = p.reduce((s, v, k) => s + (v - g.c[k]) * e3[k], 0); if (u < g.lim[2][0] * 1.3 || u > g.lim[2][1] * 1.3) return false; return q.hoja ? cercaDe(p) === g : !GRUESO.test(q.nombre); };
    const cercaDe = p => { let m = 1e9, r = null; for (const h of G) { const d = (p[0] - h.c[0]) ** 2 + ((p[1] - h.c[1]) * 1.25) ** 2 + (p[2] - h.c[2]) ** 2; if (d < m) { m = d; r = h; } } return r; };
    poner(ram, CELDA * 4, dibujar(partes, [e1, e2, e3], [o(e1) + g.lim[0][0], o(e1) + g.lim[0][1], o(e2) + g.lim[1][0], o(e2) + g.lim[1][1]], CELDA, CELDA, 3, () => 1, den), t * CELDA, 0, CELDA, CELDA); }
  const r = azar(3), rad = Math.max(...G.map(g => Math.hypot(g.c[0] - c0[0], g.c[2] - c0[2]))) || 1, alt = (y1 - y0) / 2 || 1;
  for (const g of G) { const [e1, e2, e3] = g.e, t = Math.floor(r() * 4), lado = r() < .5, L = g.lim, oc = luz(g.c[0], g.c[1], g.c[2]);
    for (const [eb, lb] of [[e2, L[1]], [e3, L[2].map((v, q) => Math.abs(v) < Math.abs(L[1][q]) * .55 ? L[1][q] * .55 : v)]]) { const b = copa.p.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = g.c.map((c, q) => c + e1[q] * L[0][u] + eb[q] * lb[v]), nn = [(p[0] - c0[0]) / rad, (p[1] - c0[1]) / alt * .8 + .25, (p[2] - c0[2]) / rad], l = Math.hypot(...nn) || 1; copa.p.push(...p.map(x => x * k)); copa.n.push(...nn.map(x => x / l)); copa.o.push(Math.min(1, oc * (.8 + .3 * u))); copa.uv.push((t + .004 + u * .992) / 4, lado ? .996 - v * .992 : .004 + v * .992); } copa.i.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
  const mad = partes.filter(q => !q.hoja && !/dead/.test(q.nombre)), tot = mad.reduce((s, q) => s + q.i.length, 0), gr = q => /trunk|^island_tree_0\d$|^tree_small_02_trunk/.test(q.nombre) ? 1 : 0;
  for (const q of mad) {
    const f = mad.length > 1 ? (gr(q) ? .5 : .5 / Math.max(1, mad.filter(x => !gr(x)).length)) : q.i.length / tot, [idx] = S.simplify(Uint32Array.from(q.i), q.p, 3, Math.floor(E.madera * f) * 3, .2, ['Prune']);
    for (let i = 0; i < idx.length; i += 3) { const a0 = []; for (let c = 0; c < 3; c++) { const v = idx[i + c]; a0.push(Math.atan2(q.p[v * 3], q.p[v * 3 + 2]) / 6.2832); } for (let c = 1; c < 3; c++) { if (a0[c] - a0[0] > .5) a0[c]--; if (a0[c] - a0[0] < -.5) a0[c]++; }
      for (let c = 0; c < 3; c++) { const v = idx[i + c], x = q.p[v * 3], y = q.p[v * 3 + 1], z = q.p[v * 3 + 2]; tronco.i.push(tronco.p.length / 3); tronco.p.push(x * k, y * k, z * k); tronco.n.push(q.n[v * 3], q.n[v * 3 + 1], q.n[v * 3 + 2]); tronco.o.push(luz(x, y, z)); tronco.uv.push(a0[c] * 2, y * k / 1.6); } }
  }
}
writeFileSync(join(SAL, id + '_ram.raw'), ram); writeFileSync(join(SAL, id + '.json'), JSON.stringify({ id, alto: H * k, medio: medio * k, entero: !!E.entero, copa, tronco }));
console.log(id, 'copa', copa.i.length / 3, 'tronco', tronco.i.length / 3, 'medio', (medio * k).toFixed(2), Date.now() - T0, 'ms');
