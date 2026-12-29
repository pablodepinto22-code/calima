// Mapa de la isla vista desde arriba: barrancos, crestas y huecos que la malla del monte no tiene, para sombrearla como si los tuviera.
// Deja caer lluvia sobre las alturas del juego, que excava y deposita tierra, y guarda la diferencia: RG = inclinación añadida (este, sur), B = cresta (claro) o barranco (oscuro).
// node scripts/recursos/isla.mjs  y después  python scripts/recursos/astc.py tex/isla_n.jpg   (requiere ImageMagick)
import { execFileSync } from 'node:child_process';
import { unlinkSync, writeFileSync } from 'node:fs';
import { crearCallejero as callejero } from '../../js/callejero.js';
import { MUNDO } from '../../js/afueras.js';
import { azar, ruido, suave } from '../../js/ruido.js';

const W = 2048, H = 1024, sale = process.argv[2] || 'recursos/tex/isla_n.jpg', plano = callejero(), A = plano.afueras;
const ax = MUNDO.X1 - MUNDO.X0, az = MUNDO.Z1 - MUNDO.Z0, px = ax / W, pz = az / H, celda = (px + pz) / 2, X = i => MUNDO.X0 + (i + .5) * px, Z = j => MUNDO.Z0 + (j + .5) * pz;
const base = new Float32Array(W * H), libre = new Float32Array(W * H), h = new Float32Array(W * H), cauce = new Float32Array(W * H), r = azar(90210);
console.time('alturas');
for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) {
  const x = X(i), z = Z(j), y = plano.altura(x, z), e = A.borde(x, z); base[k] = y / celda; libre[k] = plano.enCiudad(x, z) || plano.enDarsena(x, z) ? 0 : suave(5, 34, e) * suave(1.5, 7, y);
}
// Aspereza de partida: sin ella el agua no sabe por dónde empezar a cavar
for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) {
  const gx = base[k + (i < W - 1 ? 1 : 0)] - base[k - (i ? 1 : 0)], gz = base[k + (j < H - 1 ? W : 0)] - base[k - (j ? W : 0)], pe = Math.min(1, Math.hypot(gx, gz) * 1.1), x = X(i), z = Z(j); let s = 0, a = 1, f = 1 / 120; for (let o = 0; o < 5; o++) { s += a * (1 - Math.abs(ruido(x * f + o * 7.3, z * f + 3) * 2 - 1)); a *= .5; f *= 2.1; }
  h[k] = base[k] + (s - 1) * (.35 + 2.1 * pe) * (.15 + .85 * libre[k]);
}
console.timeEnd('alturas'); console.time('lluvia');
// Gotas: bajan por la pendiente, arrancan lo que pueden llevar y lo sueltan donde se frenan
const RAD = 2, BR = []; { let s = 0; for (let v = -RAD; v <= RAD; v++) for (let u = -RAD; u <= RAD; u++) { const w = Math.max(0, RAD + .5 - Math.hypot(u, v)); if (w) { BR.push([v * W + u, w]); s += w; } } for (const b of BR) b[1] /= s; }
const GOTAS = 2.2e6; for (let g = 0; g < GOTAS; g++) {
  let x = 4 + r() * (W - 9), z = 4 + r() * (H - 9), dx = 0, dz = 0, v = 1, agua = 1, lleva = 0; if (base[(z | 0) * W + (x | 0)] < 1) continue;
  for (let p = 0; p < 56; p++) {
    const i = x | 0, j = z | 0, u = x - i, w = z - j, k = j * W + i, a = h[k], b = h[k + 1], c = h[k + W], d = h[k + W + 1], gx = (b - a) * (1 - w) + (d - c) * w, gz = (c - a) * (1 - u) + (d - b) * u, y = a * (1 - u) * (1 - w) + b * u * (1 - w) + c * (1 - u) * w + d * u * w;
    dx = dx * .08 - gx * .92; dz = dz * .08 - gz * .92; const l = Math.hypot(dx, dz); if (l < 1e-6) break; dx /= l; dz /= l; x += dx; z += dz; if (x < 3 || z < 3 || x > W - 5 || z > H - 5) break;
    const i2 = x | 0, j2 = z | 0, u2 = x - i2, w2 = z - j2, k2 = j2 * W + i2, y2 = h[k2] * (1 - u2) * (1 - w2) + h[k2 + 1] * u2 * (1 - w2) + h[k2 + W] * (1 - u2) * w2 + h[k2 + W + 1] * u2 * w2, dh = y2 - y, cabe = Math.max(-dh, .008) * v * agua * 3.4; cauce[k] += agua;
    if (lleva > cabe || dh > 0) { const q = dh > 0 ? Math.min(dh, lleva) : (lleva - cabe) * .28; lleva -= q; h[k] += q * (1 - u) * (1 - w); h[k + 1] += q * u * (1 - w); h[k + W] += q * (1 - u) * w; h[k + W + 1] += q * u * w; }
    else { const q = Math.min((cabe - lleva) * .22, -dh); for (const [o, m] of BR) h[k + o] -= q * m; lleva += q; }
    v = Math.sqrt(Math.max(.01, v * v - dh * 3.2)); agua *= .975;
  }
}
console.timeEnd('lluvia');
// Media en un cuadro de radio R, dos pasadas
const media = (a, R) => { const f = (s, d, n, m, q, p) => { for (let j = 0; j < m; j++) { let t = 0; for (let i = -R; i <= R; i++) t += s[j * p + Math.min(n - 1, Math.max(0, i)) * q]; for (let i = 0; i < n; i++) { d[j * p + i * q] = t / (2 * R + 1); t += s[j * p + Math.min(n - 1, i + R + 1) * q] - s[j * p + Math.max(0, i - R) * q]; } } }; let x = a; for (let v = 0; v < 2; v++) { const y = new Float32Array(W * H), z = new Float32Array(W * H); f(x, y, W, H, 1, W); f(y, z, H, W, W, 1); x = z; } return x; };
const m1 = media(h, 3), m2 = media(h, 11), c0 = media(cauce, 1), b = Buffer.alloc(W * H * 3), byte = f => Math.round(Math.max(0, Math.min(1, f)) * 255), d = new Float32Array(W * H); for (let k = 0; k < d.length; k++) d[k] = h[k] - base[k]; const ds = media(d, 1), dl = media(d, 40); let mx = 0, s2 = 0;
for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) {
  const q = libre[k], D = o => ds[o] - dl[o], gx = (D(k + (i < W - 1 ? 1 : 0)) - D(k - (i ? 1 : 0))) / 2 * q, gz = (D(k + (j < H - 1 ? W : 0)) - D(k - (j ? W : 0))) / 2 * q, cv = ((h[k] - m1[k]) * .55 + (h[k] - m2[k]) * .22) - Math.min(.22, Math.log1p(c0[k] / 40) * .06); mx = Math.max(mx, Math.abs(gx)); s2 += gx * gx;
  b[3 * k] = byte(.5 + gx * .62); b[3 * k + 1] = byte(.5 + gz * .62); b[3 * k + 2] = byte(.5 + (cv + .06) * q * .85);
}
console.log('inclinación máxima', mx.toFixed(2), 'media', Math.sqrt(s2 / d.length).toFixed(3));
const t = sale + '.' + process.pid + '.rgb'; writeFileSync(t, b, { flag: 'wx' });
try { execFileSync('convert', ['-size', W + 'x' + H, '-depth', '8', t, '-sampling-factor', '4:4:4', '-quality', '90', sale], { stdio: 'inherit' }); } finally { unlinkSync(t); }
