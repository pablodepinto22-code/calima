#!/usr/bin/env node
// Mejora y genera las texturas realistas de personajes en recursos/gente/ a partir de la base de `main`.
// Uso: node scripts/recursos/gente-texturas.mjs [--desde-git main]
// Requiere Python 3 con Pillow (solo para leer/escribir WebP y PNG). Sin dependencias externas de Node.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const PY = spawnSync('/opt/pyenv/shims/python3', ['-c', 'import PIL']).status === 0 ? '/opt/pyenv/shims/python3' : 'python3';
const BASE_REF = process.argv.includes('--desde-git') ? process.argv[process.argv.indexOf('--desde-git') + 1] : 'main';
const DIR_OUT = 'recursos/gente';
const TMP = mkdtempSync(join(tmpdir(), 'rebufo-gente-'));

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const clamp255 = v => (v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (x, s) => Math.exp(-0.5 * (x / s) ** 2);
const lerp = (a, b, t) => a + (b - a) * t;

// --- Ruido determinista y tileable -----------------------------------------------------------
function hash2(ix, iy, seed = 0) {
  let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, px, py, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px;
  const y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  const a = hash2(x0, y0, seed), b = hash2(x1, y0, seed), c = hash2(x0, y1, seed), d = hash2(x1, y1, seed);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}
function fbmTile(u, v, freq, oct = 4, seed = 1) {
  let s = 0, amp = 0.5, f = freq, norm = 0;
  for (let i = 0; i < oct; i++) {
    s += amp * vnoise(u * f, v * f, f, f, seed + i * 31);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return s / norm;
}
function fbm2(x, y, oct = 4, seed = 7) {
  let s = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    const xi = Math.floor(x * f), yi = Math.floor(y * f), fx = x * f - xi, fy = y * f - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi, seed + i * 19), b = hash2(xi + 1, yi, seed + i * 19);
    const c = hash2(xi, yi + 1, seed + i * 19), d = hash2(xi + 1, yi + 1, seed + i * 19);
    s += amp * lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return s / norm;
}

// --- I/O de imágenes (vía Pillow) ------------------------------------------------------------
function gitBytes(relPath) {
  try {
    return execFileSync('git', ['show', `${BASE_REF}:${relPath}`], { maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return readFileSync(relPath);
  }
}
function readImage(relPath, mode = 'RGB', resizeW = 0, resizeH = 0) {
  const srcPath = join(TMP, 'in_' + relPath.replace(/\W+/g, '_'));
  const rawPath = srcPath + '.raw';
  writeFileSync(srcPath, gitBytes(relPath));
  const out = execFileSync(PY, ['-c', `
from PIL import Image
im = Image.open(${JSON.stringify(srcPath)}).convert(${JSON.stringify(mode)})
if ${resizeW} > 0 and ${resizeH} > 0 and im.size != (${resizeW}, ${resizeH}):
    im = im.resize((${resizeW}, ${resizeH}), Image.LANCZOS)
open(${JSON.stringify(rawPath)}, 'wb').write(im.tobytes())
print(im.size[0], im.size[1])
`], { encoding: 'utf8' }).trim().split(/\s+/).map(Number);
  return { w: out[0], h: out[1], data: new Uint8Array(readFileSync(rawPath)) };
}
function saveImage(outPath, w, h, data, mode = 'RGB', quality = 90) {
  const rawPath = join(TMP, 'out_' + outPath.replace(/\W+/g, '_') + '.raw');
  writeFileSync(rawPath, data);
  execFileSync(PY, ['-c', `
from PIL import Image
im = Image.frombytes(${JSON.stringify(mode)}, (${w}, ${h}), open(${JSON.stringify(rawPath)}, 'rb').read())
p = ${JSON.stringify(outPath)}
if p.endswith('.webp'):
    im.save(p, quality=${quality}, method=5)
else:
    im.save(p, optimize=True)
`]);
}

// Box blur separable rápido sobre Float32Array (1 canal)
function blur1(src, w, h, r) {
  const tmp = new Float32Array(w * h), dst = new Float32Array(w * h);
  const inv = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    let s = 0; const row = y * w;
    for (let k = -r; k <= r; k++) s += src[row + clamp(k, 0, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = s * inv;
      s += src[row + clamp(x + r + 1, 0, w - 1)] - src[row + clamp(x - r, 0, w - 1)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += tmp[clamp(k, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = s * inv;
      s += tmp[clamp(y + r + 1, 0, h - 1) * w + x] - tmp[clamp(y - r, 0, h - 1) * w + x];
    }
  }
  return dst;
}
function blur1Tile(src, w, h, r) {
  const tmp = new Float32Array(w * h), dst = new Float32Array(w * h);
  const inv = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    let s = 0; const row = y * w;
    for (let k = -r; k <= r; k++) s += src[row + ((k % w) + w) % w];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = s * inv;
      s += src[row + (x + r + 1) % w] - src[row + ((x - r) % w + w) % w];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += tmp[(((k % h) + h) % h) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = s * inv;
      s += tmp[((y + r + 1) % h) * w + x] - tmp[(((y - r) % h + h) % h) * w + x];
    }
  }
  return dst;
}

// --- Carga de gente.bin base para mapeo exacto 3D <-> UV -------------------------------------
const rawBin = gunzipSync(gitBytes('recursos/gente/gente.bin'));
const hdrLen = rawBin.readUInt32LE(0);
const J = JSON.parse(rawBin.subarray(4, 4 + hdrLen).toString());
const TA = { Int16: Int16Array, Uint16: Uint16Array, Uint8: Uint8Array, Float32: Float32Array };
const de = k => { const q = J.dir[k]; return q && new TA[q[1]](rawBin.buffer, rawBin.byteOffset + 4 + hdrLen + q[0], q[2]); };
const cMedia = de('c:media'), mMedia = de('m:media'), hueso = de('hueso'), peso = de('peso');
const NB = J.huesos.length;
const P_BASE = new Float32Array(cMedia.length);
for (let i = 0; i < P_BASE.length; i++) P_BASE[i] = cMedia[i] * J.paso;

function evalPart3D(q) {
  const r = de(`p:${q}:r`), w = de(`p:${q}:w`), d = de(`p:${q}:d`), uv = de(`p:${q}:uv`), z = de(`p:${q}:z`), ix = de(`p:${q}:i`);
  const info = J.partes[q], nv = r.length / 3;
  const e = [0, 1, 2].map(j => { const s = info.esc?.[j]; return s && s[2] ? Math.abs(P_BASE[s[0] * 3 + j] - P_BASE[s[1] * 3 + j]) / s[2] : 0.1045; });
  const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), wb = new Float32Array(NB);
  for (let v = 0; v < nv; v++) {
    let x = d ? d[v * 3] * e[0] : 0, y = d ? d[v * 3 + 1] * e[1] : 0, l = d ? d[v * 3 + 2] * e[2] : 0;
    wb.fill(0);
    for (let k = 0; k < 3; k++) {
      const a = r[v * 3 + k], g = w[v * 3 + k]; if (!g) continue;
      x += P_BASE[a * 3] * g; y += P_BASE[a * 3 + 1] * g; l += P_BASE[a * 3 + 2] * g;
      for (let j = 0; j < 4; j++) wb[hueso[a * 4 + j]] += peso[a * 4 + j] / 255 * Math.max(0, g);
    }
    let s = 0; for (let k = 0; k < NB; k++) s += wb[k];
    let X = 0, Y = 0, Z = 0;
    for (let k = 0; k < NB; k++) if (wb[k] > 1e-4) {
      const g = wb[k] / s, m = k * 12;
      X += g * (mMedia[m] * x + mMedia[m + 1] * y + mMedia[m + 2] * l + mMedia[m + 3]);
      Y += g * (mMedia[m + 4] * x + mMedia[m + 5] * y + mMedia[m + 6] * l + mMedia[m + 7]);
      Z += g * (mMedia[m + 8] * x + mMedia[m + 9] * y + mMedia[m + 10] * l + mMedia[m + 11]);
    }
    pos[v * 3] = X; pos[v * 3 + 1] = Y; pos[v * 3 + 2] = Z;
  }
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3;
    const ax = pos[b] - pos[a], ay = pos[b + 1] - pos[a + 1], az = pos[b + 2] - pos[a + 2];
    const bx = pos[c] - pos[a], by = pos[c + 1] - pos[a + 1], bz = pos[c + 2] - pos[a + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    for (const o of [a, b, c]) { nrm[o] += nx; nrm[o + 1] += ny; nrm[o + 2] += nz; }
  }
  for (let v = 0; v < nv; v++) {
    const o = v * 3, l = Math.hypot(nrm[o], nrm[o + 1], nrm[o + 2]) || 1;
    nrm[o] /= l; nrm[o + 1] /= l; nrm[o + 2] /= l;
  }
  return { pos, nrm, uv, z, ix, info };
}

// Rasteriza coordenadas 3D (X, Y, Z), normal (NY, NZ) y zona sobre el espacio UV local de una pieza
function rasterUV3D(partName, sitioName, w, h, padPx = 2) {
  const { pos, nrm, uv, z, ix } = evalPart3D(partName);
  const [sx, sy, sw, sh] = J.sitio[sitioName];
  const X = new Float32Array(w * h), Y = new Float32Array(w * h), Z = new Float32Array(w * h);
  const NY = new Float32Array(w * h), NZ = new Float32Array(w * h);
  const ZM = new Int8Array(w * h).fill(-1);
  const cov = new Uint8Array(w * h);
  const toLocal = v => [
    ((uv[v * 2] / 65535 * 2048 - sx - 2) / (sw - 4)) * w,
    ((uv[v * 2 + 1] / 65535 * 2048 - sy - 2) / (sh - 4)) * h,
  ];
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t], b = ix[t + 1], c = ix[t + 2];
    const [ax, ay] = toLocal(a), [bx, by] = toLocal(b), [cx, cy] = toLocal(c);
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 1)), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx) + 1));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 1)), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy) + 1));
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(det) < 1e-6) continue;
    const za = z[a];
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      const u = ((by - cy) * (px + 0.5 - cx) + (cx - bx) * (py + 0.5 - cy)) / det;
      const v = ((cy - ay) * (px + 0.5 - cx) + (ax - cx) * (py + 0.5 - cy)) / det;
      const ww = 1 - u - v;
      if (u < -0.04 || v < -0.04 || ww < -0.04) continue;
      const i = py * w + px;
      const cu = clamp(u), cv = clamp(v), cw = clamp(ww), cs = cu + cv + cw || 1;
      const bu = cu / cs, bv = cv / cs, bw = cw / cs;
      X[i] = bu * pos[a * 3] + bv * pos[b * 3] + bw * pos[c * 3];
      Y[i] = bu * pos[a * 3 + 1] + bv * pos[b * 3 + 1] + bw * pos[c * 3 + 1];
      Z[i] = bu * pos[a * 3 + 2] + bv * pos[b * 3 + 2] + bw * pos[c * 3 + 2];
      NY[i] = bu * nrm[a * 3 + 1] + bv * nrm[b * 3 + 1] + bw * nrm[c * 3 + 1];
      NZ[i] = bu * nrm[a * 3 + 2] + bv * nrm[b * 3 + 2] + bw * nrm[c * 3 + 2];
      ZM[i] = za; cov[i] = 1;
    }
  }
  // Dilatar unos píxeles hacia fuera para evitar costuras en los bordes UV
  for (let pass = 0; pass < padPx; pass++) {
    const prev = cov.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (prev[i]) continue;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < w && ny >= 0 && ny < h && prev[ny * w + nx]) {
          const j = ny * w + nx;
          X[i] = X[j]; Y[i] = Y[j]; Z[i] = Z[j]; NY[i] = NY[j]; NZ[i] = NZ[j]; ZM[i] = ZM[j]; cov[i] = 1;
          break;
        }
      }
    }
  }
  return { X, Y, Z, NY, NZ, ZM, cov };
}

// =============================================================================================
// 1. MICRO-MAPAS TILEABLES REALES: micro_piel.webp y micro_tela.webp (512x512)
// =============================================================================================
function genMicroSkin() {
  const S = 512, H = new Float32Array(S * S);
  // Células Voronoi periódicas finas e irregulares para poros naturales + red sutil de microsurcos epidérmicos
  const G = 48; // poros más finos y densos
  const px = new Float32Array(G * G), py = new Float32Array(G * G), pr = new Float32Array(G * G), ps = new Float32Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    const k = j * G + i;
    px[k] = i + 0.08 + 0.84 * hash2(i, j, 101);
    py[k] = j + 0.08 + 0.84 * hash2(i, j, 202);
    pr[k] = 0.09 + 0.13 * hash2(i, j, 303);
    // Fuerza irregular: muchos poros suaves y algunos más marcados, como en piel real
    ps[k] = 0.25 + 0.75 * Math.pow(hash2(i, j, 353), 1.6);
  }
  const G2 = 80;
  const p2x = new Float32Array(G2 * G2), p2y = new Float32Array(G2 * G2);
  for (let j = 0; j < G2; j++) for (let i = 0; i < G2; i++) {
    const k = j * G2 + i;
    p2x[k] = i + 0.12 + 0.76 * hash2(i, j, 404);
    p2y[k] = j + 0.12 + 0.76 * hash2(i, j, 505);
  }
  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const gx = u * G, gy = v * G, ix = Math.floor(gx), iy = Math.floor(gy);
      let d1 = 9, d2 = 9, rad1 = 0.14, str1 = 0.5;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const cx = ((ix + ox) % G + G) % G, cy = ((iy + oy) % G + G) % G, k = cy * G + cx;
        let dx = px[k] - gx, dy = py[k] - gy;
        if (dx > G * 0.5) dx -= G; else if (dx < -G * 0.5) dx += G;
        if (dy > G * 0.5) dy -= G; else if (dy < -G * 0.5) dy += G;
        const d = Math.hypot(dx, dy);
        if (d < d1) { d2 = d1; d1 = d; rad1 = pr[k]; str1 = ps[k]; }
        else if (d < d2) d2 = d;
      }
      const pore = -Math.exp(-((d1 / rad1) ** 2.0)) * 0.45 * str1;
      const furrow = -Math.exp(-(((d2 - d1) / 0.13) ** 2)) * 0.22;

      const gx2 = u * G2, gy2 = v * G2, ix2 = Math.floor(gx2), iy2 = Math.floor(gy2);
      let m1 = 9, m2 = 9;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const cx = ((ix2 + ox) % G2 + G2) % G2, cy = ((iy2 + oy) % G2 + G2) % G2, k = cy * G2 + cx;
        let dx = p2x[k] - gx2, dy = p2y[k] - gy2;
        if (dx > G2 * 0.5) dx -= G2; else if (dx < -G2 * 0.5) dx += G2;
        if (dy > G2 * 0.5) dy -= G2; else if (dy < -G2 * 0.5) dy += G2;
        const d = Math.hypot(dx, dy);
        if (d < m1) { m2 = m1; m1 = d; } else if (d < m2) m2 = d;
      }
      const microLine = -Math.exp(-(((m2 - m1) / 0.16) ** 2)) * 0.16;
      const undul = (fbmTile(u, v, 8, 4, 77) - 0.5) * 0.34;
      const fine = (fbmTile(u, v, 32, 2, 113) - 0.5) * 0.14;
      H[y * S + x] = 0.55 + pore * 0.46 + furrow * 0.32 + microLine * 0.28 + undul * 0.34 + fine;
    }
  }
  const Hs = blur1Tile(H, S, S, 1);
  const out = new Uint8Array(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const xm = (x - 1 + S) % S, xp = (x + 1) % S, ym = (y - 1 + S) % S, yp = (y + 1) % S;
    const dx = (Hs[y * S + xp] - Hs[y * S + xm]) * 2.3;
    const dy = (Hs[yp * S + x] - Hs[ym * S + x]) * 2.3;
    const len = Math.hypot(dx, dy, 1);
    const o = (y * S + x) * 3;
    out[o] = clamp255(((-dx / len) * 0.5 + 0.5) * 255);
    out[o + 1] = clamp255(((-dy / len) * 0.5 + 0.5) * 255);
    out[o + 2] = clamp255(clamp(Hs[y * S + x], 0, 1) * 255);
  }
  saveImage(join(DIR_OUT, 'micro_piel.webp'), S, S, out, 'RGB', 92);
  console.log('✓ micro_piel.webp');
}

function genMicroCloth() {
  const S = 512, H = new Float32Array(S * S);
  const T = 64; // 64 hilos por baldosa -> fino y nítido sin aliasing
  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const fx = u * T, fy = v * T;
      const ix = Math.floor(fx), iy = Math.floor(fy);
      const px = fx - ix, py = fy - iy;
      // Sarga cruzada 2/2 realista con ligera irregularidad natural de hilo
      const slubX = 0.88 + 0.24 * vnoise(ix * 0.35, fy * 0.08, T, T, 11);
      const slubY = 0.88 + 0.24 * vnoise(fx * 0.08, iy * 0.35, T, T, 23);
      const phase = ((ix + iy) % 4 + 4) % 4;
      const warpUp = phase < 2 ? 1 : 0;
      const wx = Math.sin(px * Math.PI), wy = Math.sin(py * Math.PI);
      const twistX = 0.92 + 0.08 * Math.sin((fy * 3.1 + px * 2.2) * Math.PI);
      const twistY = 0.92 + 0.08 * Math.sin((fx * 3.1 + py * 2.2) * Math.PI);
      const hWarp = wx * (0.45 + 0.55 * (warpUp ? Math.sin(((phase + py) / 2) * Math.PI) : 0.18)) * slubX * twistX;
      const hWeft = wy * (0.45 + 0.55 * (!warpUp ? Math.sin((((phase - 2) + px) / 2) * Math.PI) : 0.18)) * slubY * twistY;
      const weave = Math.max(hWarp, hWeft);
      const macro = (fbmTile(u, v, 8, 3, 91) - 0.5) * 0.14;
      H[y * S + x] = 0.25 + weave * 0.65 + macro;
    }
  }
  const Hs = blur1Tile(H, S, S, 1);
  const out = new Uint8Array(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const xm = (x - 1 + S) % S, xp = (x + 1) % S, ym = (y - 1 + S) % S, yp = (y + 1) % S;
    const dx = (Hs[y * S + xp] - Hs[y * S + xm]) * 2.4;
    const dy = (Hs[yp * S + x] - Hs[ym * S + x]) * 2.4;
    const len = Math.hypot(dx, dy, 1);
    const o = (y * S + x) * 3;
    out[o] = clamp255(((-dx / len) * 0.5 + 0.5) * 255);
    out[o + 1] = clamp255(((-dy / len) * 0.5 + 0.5) * 255);
    out[o + 2] = clamp255(clamp(Hs[y * S + x], 0, 1) * 255);
  }
  saveImage(join(DIR_OUT, 'micro_tela.webp'), S, S, out, 'RGB', 92);
  console.log('✓ micro_tela.webp');
}

// =============================================================================================
// 2. OJOS FOTORREALISTAS: ojos.webp (1600x320 -> 5 ojos de 320x320)
// =============================================================================================
function genEyes() {
  const S = 320, W = S * 5, H = S;
  const out = new Uint8Array(W * H * 3);
  // Coordenadas exactas medidas en ojos.webp original
  const EYES = [[0.7001, 0.2985], [0.2822, 0.7111]];
  const R_PUPIL = 0.0395, R_IRIS = 0.1215;
  // Paletas reales (outer limbus, iris outer, iris mid, iris fiber light, central collarette)
  const PAL = [
    // 0: cafe (castaño cálido profundo con fibras ámbar)
    { lim: [24, 14, 10], out: [68, 36, 18], mid: [108, 60, 28], fib: [152, 92, 46], col: [135, 76, 30] },
    // 1: miel (avellana dorado con halo oliva)
    { lim: [34, 28, 16], out: [104, 82, 34], mid: [158, 114, 42], fib: [204, 156, 68], col: [188, 118, 36] },
    // 2: verde (esmeralda natural con centro dorado)
    { lim: [20, 36, 26], out: [54, 102, 62], mid: [88, 142, 84], fib: [142, 186, 114], col: [176, 134, 58] },
    // 3: azul (azul océano profundo con fibras celestes y collarette ocre suave)
    { lim: [18, 34, 54], out: [44, 92, 146], mid: [76, 138, 194], fib: [146, 196, 232], col: [154, 146, 112] },
    // 4: gris (pizarra azulada luminosa con anillo limbal nítido)
    { lim: [34, 40, 48], out: [94, 108, 118], mid: [138, 152, 160], fib: [188, 200, 206], col: [160, 152, 132] },
  ];

  for (let k = 0; k < 5; k++) {
    const P = PAL[k];
    for (let y = 0; y < S; y++) {
      const v = (y + 0.5) / S;
      for (let x = 0; x < S; x++) {
        const u = (x + 0.5) / S;
        // Elegir el ojo más cercano
        let bestD = 9, dx = 0, dy = 0, eyeIdx = 0;
        for (let e = 0; e < 2; e++) {
          const ddx = u - EYES[e][0], ddy = v - EYES[e][1], dd = Math.hypot(ddx, ddy);
          if (dd < bestD) { bestD = dd; dx = ddx; dy = ddy; eyeIdx = e; }
        }
        const r = bestD, ang = Math.atan2(dy, dx);
        let R, G, B;
        // Esclerótica limpia y natural con venitas muy sutiles solo en las esquinas lejanas
        const scBase = 234 - 14 * smooth(0.13, 0.27, r);
        const veinNoise = fbm2(Math.cos(ang) * 4 + eyeIdx * 7 + k, Math.sin(ang) * 4 + r * 28, 3, 41 + k * 7);
        const vein = Math.pow(clamp(1 - Math.abs(veinNoise - 0.5) * 20), 3.5) * smooth(0.175, 0.26, r);
        const cornerWarm = smooth(0.18, 0.28, r);
        R = scBase + 2 * cornerWarm + 7 * vein;
        G = scBase - 2 - 6 * cornerWarm - 14 * vein;
        B = scBase - 6 - 9 * cornerWarm - 16 * vein;

        // Sombra suave gris-azulada en la transición esclera -> limbo
        const limBlend = smooth(R_IRIS + 0.014, R_IRIS - 0.005, r);
        if (limBlend > 0.001) {
          const t = clamp((r - R_PUPIL) / (R_IRIS - R_PUPIL));
          // Fibras radiales del estroma (múltiples frecuencias angulares)
          const aWarp = ang + (fbm2(Math.cos(ang) * 3.5 + t * 2, Math.sin(ang) * 3.5 + t * 2, 3, 13 + k) - 0.5) * 0.28;
          const f1 = fbm2(Math.cos(aWarp) * 11, Math.sin(aWarp) * 11 + t * 2.2, 3, 31 + k);
          const f2 = fbm2(Math.cos(aWarp * 2) * 18, Math.sin(aWarp * 2) * 18 + t * 3.5, 2, 57 + k);
          const fiber = clamp(f1 * 0.65 + f2 * 0.35);
          // Criptas de Fuchs y surcos concéntricos
          const crypt = smooth(0.32, 0.16, fbm2(Math.cos(ang) * 6 + t * 5, Math.sin(ang) * 6 + t * 5, 3, 83 + k)) * smooth(0.15, 0.45, t) * smooth(0.92, 0.65, t);
          const ring = 0.5 + 0.5 * Math.sin(t * 24 + f1 * 3);
          const coll = gauss(t - 0.24, 0.14) * (0.55 + 0.45 * fiber);
          const limRing = smooth(0.74, 0.96, t);
          // Sombra ligera en el borde superior del iris (párpado)
          const topSh = 1 - 0.16 * smooth(0.0, -R_IRIS, dy);

          let iR = lerp(P.mid[0], P.out[0], smooth(0.35, 0.85, t));
          let iG = lerp(P.mid[1], P.out[1], smooth(0.35, 0.85, t));
          let iB = lerp(P.mid[2], P.out[2], smooth(0.35, 0.85, t));
          // Fibras claras del estroma
          const fibW = smooth(0.42, 0.82, fiber) * (1 - limRing * 0.7);
          iR = lerp(iR, P.fib[0], fibW * 0.78);
          iG = lerp(iG, P.fib[1], fibW * 0.78);
          iB = lerp(iB, P.fib[2], fibW * 0.78);
          // Collarette cálido alrededor de la pupila
          iR = lerp(iR, P.col[0], coll * 0.75);
          iG = lerp(iG, P.col[1], coll * 0.75);
          iB = lerp(iB, P.col[2], coll * 0.75);
          // Criptas oscuras y anillos sutiles
          const dark = (1 - 0.42 * crypt) * (0.94 + 0.06 * ring) * topSh;
          iR *= dark; iG *= dark; iB *= dark;
          // Anillo limbal oscuro nítido
          iR = lerp(iR, P.lim[0], limRing * 0.88);
          iG = lerp(iG, P.lim[1], limRing * 0.88);
          iB = lerp(iB, P.lim[2], limRing * 0.88);

          // Pupila negro terciopelo con borde ligeramente suavizado
          const pup = smooth(R_PUPIL + 0.005, R_PUPIL - 0.003, r);
          iR = lerp(iR, 6, pup); iG = lerp(iG, 5, pup); iB = lerp(iB, 7, pup);

          // Mezcla suave del limbo sobre la esclerótica
          const scLim = 1 - 0.14 * smooth(R_IRIS + 0.025, R_IRIS, r);
          R = lerp(R * scLim, iR, limBlend);
          G = lerp(G * scLim, iG, limBlend);
          B = lerp(B * scLim, iB, limBlend);
        }
        const o = (y * W + k * S + x) * 3;
        out[o] = clamp255(R); out[o + 1] = clamp255(G); out[o + 2] = clamp255(B);
      }
    }
  }
  saveImage(join(DIR_OUT, 'ojos.webp'), W, H, out, 'RGB', 94);
  console.log('✓ ojos.webp (1600x320)');
}

// =============================================================================================
// 3. DIENTES REALISTAS: dientes.webp (256x256)
// =============================================================================================
function genTeeth() {
  const src = readImage('recursos/gente/dientes.webp', 'RGB', 256, 256);
  const { w, h, data } = src;
  for (let i = 0; i < w * h; i++) {
    const o = i * 3, r = data[o], g = data[o + 1], b = data[o + 2];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    if (sat < 38) {
      // Esmalte natural ligeramente marfil con ligera variación para no parecer plástico blanco
      const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      const e = 0.78 + 0.20 * lum;
      data[o] = clamp255(e * 246);
      data[o + 1] = clamp255(e * 238);
      data[o + 2] = clamp255(e * 222);
    } else {
      // Encía natural rosada húmeda
      data[o] = clamp255(r * 0.92 + 12);
      data[o + 1] = clamp255(g * 0.85 + 6);
      data[o + 2] = clamp255(b * 0.85 + 6);
    }
  }
  saveImage(join(DIR_OUT, 'dientes.webp'), w, h, data, 'RGB', 92);
  console.log('✓ dientes.webp (256x256)');
}

// =============================================================================================
// 4. PIELES Y MÁSCARAS ANATÓMICAS (piel_*.webp + mascaras.png)
// =============================================================================================
// Coordenadas 3D exactas de la cara en espacio UV de `cara` (768x1408)
const faceUV3D = rasterUV3D('piel:cara', 'cara', 768, 1408, 3);
const I_MEDIA = J.cuerpos.media;
const EYE_L = I_MEDIA.ojos[0], EYE_R = I_MEDIA.ojos[1];
const EYE_Y = (EYE_L[1] + EYE_R[1]) * 0.5, EYE_X = Math.abs(EYE_L[0]);
const EYE_Z = (EYE_L[2] + EYE_R[2]) * 0.5;
const MOUTH_Y = I_MEDIA.boca[1], MOUTH_Z = I_MEDIA.boca[2];
const HEAD_TOP = I_MEDIA.alto;

function genSkinsAndMasks() {
  // --- A) Reconstruir mascaras.png (1920x1408 -> 5x2 de 384x704) con arte natural de alta definición ---
  const mw = 384, mh = 704;
  const oldMask = readImage('recursos/gente/mascaras.png', 'L', mw * 5, mh * 2);
  const getOldMask = idx => {
    const ox = (idx % 5) * mw, oy = Math.floor(idx / 5) * mh;
    const arr = new Float32Array(mw * mh);
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) arr[y * mw + x] = oldMask.data[(oy + y) * (mw * 5) + ox + x] / 255;
    return arr;
  };
  const oldLabios = getOldMask(0);
  const oldParpado = getOldMask(1);

  const m3 = rasterUV3D('piel:cara', 'cara', mw, mh, 3);
  const makeMask = fn => {
    const a = new Float32Array(mw * mh);
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      const i = y * mw + x;
      a[i] = m3.cov[i] ? clamp(fn(m3.X[i], m3.Y[i], m3.Z[i], x / mw, y / mh, i)) : 0;
    }
    return a;
  };
  const segDist = (x, y, pts) => {
    let d = 9;
    for (let k = 0; k < pts.length - 1; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1], vx = bx - ax, vy = by - ay;
      const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1));
      d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t));
    }
    return d;
  };

  // Pecas naturales multi-escala (180 pecas orgánicas concentradas en puente nasal y pómulos)
  const freck = [];
  for (let k = 0; k < 185; k++) {
    const side = k < 35 ? (hash2(k, 1, 701) - 0.5) * 0.032 : (k % 2 ? 1 : -1) * (0.014 + Math.pow(hash2(k, 2, 702), 0.75) * 0.058);
    const fy = EYE_Y - 0.014 - Math.pow(hash2(k, 3, 703), 1.1) * 0.038 + (hash2(k, 4, 704) - 0.5) * 0.012;
    const rad = 0.0009 + Math.pow(hash2(k, 5, 705), 1.8) * 0.0020;
    const str = 0.40 + 0.60 * hash2(k, 6, 706);
    freck.push([side, fy, rad, str]);
  }

  // 0: labios (suavizado del borde de labios real de MPFB + transición vermilion limpia)
  const mLabios = blur1(oldLabios, mw, mh, 1);
  // 1: parpado (sombra de ojos ahumada y degradada hacia la esquina exterior)
  const mParpado = blur1(makeMask((x, y, z, u, v, i) => {
    const ax = Math.abs(x), base = oldParpado[i];
    const outer = gauss(ax - (EYE_X + 0.010), 0.015) * gauss(y - (EYE_Y + 0.006), 0.008) * smooth(EYE_Z - 0.03, EYE_Z + 0.01, z);
    return Math.max(base * 0.92, outer * 0.78);
  }), mw, mh, 2);
  // 2: cuero (línea de cabello suave y natural con pelusilla fina, nunca un casco recortado)
  const mCuero = blur1(makeMask((x, y, z, u, v) => {
    const ax = Math.abs(x);
    const n1 = fbm2(x * 75, y * 75, 3, 19);
    const n2 = fbm2(x * 240, y * 240, 2, 53);
    const frente = EYE_Y + 0.068 - 0.010 * smooth(0.02, 0.07, ax);
    const linea = z > EYE_Z - 0.065 ? frente - smooth(0.048, 0.076, ax) * 0.056 : EYE_Y - 0.016 - smooth(EYE_Z - 0.065, EYE_Z - 0.16, z) * 0.055;
    const edge = smooth(linea - 0.008, linea + 0.014, y + (n1 - 0.5) * 0.007);
    return edge * (0.78 + 0.22 * n2);
  }), mw, mh, 2);
  // 3: barba (folículos finos con degradado natural en mejilla baja, nunca sobre nariz u ojeras)
  const mBarba = makeMask((x, y, z, u, v) => {
    const ax = Math.abs(x);
    const fol = hash2(Math.floor(x * 820), Math.floor(y * 820), 88) * 0.25 + fbm2(x * 460, y * 460, 2, 99) * 0.40 + 0.35;
    const cheekLine = MOUTH_Y - 0.008 + ax * 0.26;
    const noNose = smooth(0.015, 0.032, ax);
    const jaw = smooth(cheekLine + 0.010, cheekLine - 0.018, y) * smooth(EYE_Z - 0.105, EYE_Z - 0.04, z) * (y > MOUTH_Y - 0.012 ? noNose : 1);
    const neckFade = smooth(MOUTH_Y - 0.088, MOUTH_Y - 0.048, y);
    const mouthHole = 1 - gauss(x, 0.025) * gauss(y - (MOUTH_Y - 0.002), 0.0105);
    const stache = gauss(y - (MOUTH_Y + 0.010), 0.0048) * smooth(0.030, 0.016, ax) * smooth(EYE_Z - 0.03, EYE_Z + 0.01, z);
    const zone = Math.max(jaw * neckFade * mouthHole, stache);
    return zone * (0.58 + 0.42 * fol);
  });
  // 4: pecas (naturales multi-escala)
  const mPecas = makeMask((x, y, z) => {
    if (z < EYE_Z - 0.04 || y > EYE_Y + 0.01 || y < MOUTH_Y + 0.015) return 0;
    let s = 0;
    for (let k = 0; k < freck.length; k++) {
      const [fx, fy, fr, fs] = freck[k];
      const dx = x - fx, dy = y - fy;
      if (Math.abs(dx) > fr * 2.5 || Math.abs(dy) > fr * 2.5) continue;
      const d = Math.hypot(dx, dy) / fr;
      if (d < 2.2) s = Math.max(s, Math.exp(-0.5 * d * d) * fs);
    }
    return s * smooth(EYE_Z - 0.04, EYE_Z + 0.005, z);
  });
  // 5: cicatriz (fina, ligeramente irregular y orgánica cruzando la ceja/mejilla)
  const scarPts = [[EYE_X - 0.003, EYE_Y + 0.036], [EYE_X + 0.002, EYE_Y + 0.015], [EYE_X + 0.005, EYE_Y - 0.016], [EYE_X + 0.009, EYE_Y - 0.038]];
  const mCicatriz = makeMask((x, y, z) => {
    const jx = (fbm2(x * 160, y * 160, 2, 17) - 0.5) * 0.0022;
    const d = segDist(x + jx, y, scarPts);
    const n = 0.75 + 0.25 * fbm2(x * 220, y * 220, 2, 31);
    return smooth(0.0028, 0.0008, d) * smooth(EYE_Z - 0.04, EYE_Z + 0.005, z) * n;
  });
  // 6: tizne (mancha de grasa orgánica de taller, trazos de dedo y textura)
  const mTizne = makeMask((x, y, z) => {
    const d1 = segDist(x, y, [[-0.062, EYE_Y - 0.022], [-0.045, EYE_Y - 0.034], [-0.030, EYE_Y - 0.042]]);
    const d2 = segDist(x, y, [[0.022, EYE_Y + 0.042], [0.044, EYE_Y + 0.036]]);
    const n1 = fbm2(x * 130, y * 130, 3, 61);
    const n2 = fbm2(x * 45 + y * 25, y * 95 - x * 25, 2, 73);
    const base = Math.max(smooth(0.013, 0.003, d1), smooth(0.010, 0.002, d2) * 0.85);
    return base * smooth(0.25, 0.72, n1 * 0.6 + n2 * 0.4) * smooth(EYE_Z - 0.04, EYE_Z + 0.005, z);
  });
  // 7: tirita (apósito de tela perforada en el puente nasal)
  const mTirita = makeMask((x, y, z) => {
    const bx = Math.abs(x), by = Math.abs(y - (EYE_Y - 0.010));
    const box = smooth(0.019, 0.016, bx) * smooth(0.0072, 0.0058, by);
    if (box < 0.01) return 0;
    const perf = (Math.sin(x * 1200) * Math.sin(y * 1200)) > 0.72 && bx > 0.006 ? 0.82 : 1;
    const pad = bx < 0.006 ? 1.0 : 0.92;
    return box * perf * pad * smooth(EYE_Z - 0.02, EYE_Z + 0.015, z);
  });
  // 8: pintura (trazos cepillados de pintura táctica bajo los ojos, sin división por cero en el centro)
  const mPintura = makeMask((x, y, z) => {
    const ax = Math.abs(x);
    const hMask = smooth(0.076, 0.060, ax) * smooth(0.019, 0.028, ax);
    if (hMask < 0.005) return 0;
    const yLine = EYE_Y - 0.026 + (ax - 0.045) * 0.08;
    const streak = fbm2(x * 90, y * 480, 2, 113);
    const width = 0.0058 * (0.78 + 0.40 * streak);
    const band = smooth(width, width * 0.35, Math.abs(y - yLine));
    return band * hMask * (0.68 + 0.32 * streak) * smooth(EYE_Z - 0.045, EYE_Z + 0.002, z);
  });
  // 9: rubor (sonrojo anatómico natural en pómulos y puente nasal)
  const mRubor = makeMask((x, y, z) => {
    const ax = Math.abs(x);
    const cheek = gauss(ax - 0.048, 0.020) * gauss(y - (EYE_Y - 0.030), 0.016);
    const nose = gauss(x, 0.012) * gauss(y - (EYE_Y - 0.024), 0.010) * 0.42;
    return (cheek + nose) * smooth(EYE_Z - 0.045, EYE_Z + 0.005, z);
  });

  const allMasks = [mLabios, mParpado, mCuero, mBarba, mPecas, mCicatriz, mTizne, mTirita, mPintura, mRubor];
  const maskSheet = new Uint8Array(mw * 5 * mh * 2);
  allMasks.forEach((arr, k) => {
    const ox = (k % 5) * mw, oy = Math.floor(k / 5) * mh;
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      maskSheet[(oy + y) * (mw * 5) + ox + x] = clamp255(arr[y * mw + x] * 255);
    }
  });
  saveImage(join(DIR_OUT, 'mascaras.png'), mw * 5, mh * 2, maskSheet, 'L');
  console.log('✓ mascaras.png (1920x1408)');

  // --- B) Mejorar las 8 hojas de piel (768x1880): limpieza de marcas de agua, pelo del cuero, tono natural, microcontraste y zonas vasculares ---
  const SKINS = [
    { id: 'ella', age: 0, dark: false },
    { id: 'el', age: 0, dark: false },
    { id: 'ella2', age: 1, dark: false },
    { id: 'el2', age: 1, dark: false },
    { id: 'ella3', age: 2, dark: false },
    { id: 'el3', age: 2, dark: false, fixOrange: true },
    { id: 'ella4', age: 0, dark: true },
    { id: 'el4', age: 0, dark: true },
  ];
  const newPieles = {};

  for (const sk of SKINS) {
    const im = readImage(`recursos/gente/piel_${sk.id}.webp`, 'RGB');
    const { w, h, data } = im;
    // 1. Medir tono medio limpio de la frente/mejilla para parches limpios
    let sr = 0, sg = 0, sb = 0, sc = 0;
    for (let y = 0; y < 1408; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!faceUV3D.cov[i]) continue;
      const X = faceUV3D.X[i], Y = faceUV3D.Y[i], Z = faceUV3D.Z[i];
      if (Z > EYE_Z - 0.02 && Math.abs(X) < 0.055 && Y > EYE_Y + 0.025 && Y < EYE_Y + 0.065) {
        const o = i * 3; sr += data[o]; sg += data[o + 1]; sb += data[o + 2]; sc++;
      }
    }
    const baseR = sr / sc, baseG = sg / sc, baseB = sb / sc;

    // 2. Eliminar marcas de agua ("MAKEHUMAN.ORG" / ".org" en esquina derecha y pulgar suelto en esquina inferior izquierda)
    for (let y = 800; y < 1408; y++) for (let x = 680; x < w; x++) {
      const o = (y * w + x) * 3;
      if (!faceUV3D.cov[y * w + x]) { data[o] = clamp255(baseR * 0.92); data[o + 1] = clamp255(baseG * 0.92); data[o + 2] = clamp255(baseB * 0.92); }
    }
    for (let y = 1150; y < 1408; y++) for (let x = 0; x < 280; x++) {
      const o = (y * w + x) * 3;
      if (!faceUV3D.cov[y * w + x]) { data[o] = clamp255(baseR * 0.92); data[o + 1] = clamp255(baseG * 0.92); data[o + 2] = clamp255(baseB * 0.92); }
    }

    // 3. Limpiar la pelusilla rapada del cuero cabelludo cerca de la frente/sienes (para que no asome bajo capuchas o coletas)
    //    y enriquecer micro-detalle, contraste anatómico y balance de color (especialmente el3)
    const lum = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const o = i * 3;
      lum[i] = (data[o] * 0.299 + data[o + 1] * 0.587 + data[o + 2] * 0.114) / 255;
    }
    const lumBlur = blur1(lum, w, h, 3);
    const lumWide = blur1(lum, w, h, 14);

    for (let y = 0; y < 1408; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const o = i * 3;
      let r = data[o] / 255, g = data[o + 1] / 255, b = data[o + 2] / 255;

      // Corrección cromática suave para el3 (frente amarillenta y ojos anaranjados en la foto original)
      if (sk.fixOrange && faceUV3D.cov[i]) {
        const X = faceUV3D.X[i], Y = faceUV3D.Y[i], Z = faceUV3D.Z[i];
        const l = r * 0.299 + g * 0.587 + b * 0.114;
        // Neutralizar excesos amarillos/naranjas manteniendo la calidez natural de mejillas y labios
        const rb = baseR / 255, gb = baseG / 255, bb = baseB / 255, lb = rb * 0.299 + gb * 0.587 + bb * 0.114;
        const targetR = l * (rb / lb), targetG = l * (gb / lb), targetB = l * (bb / lb);
        const isLip = Math.abs(X) < 0.032 && Math.abs(Y - MOUTH_Y) < 0.015 && Z > MOUTH_Z - 0.02;
        const mixK = isLip ? 0.15 : 0.48;
        r = lerp(r, targetR, mixK); g = lerp(g, targetG, mixK); b = lerp(b, targetB, mixK);
      }

      if (faceUV3D.cov[i]) {
        const X = faceUV3D.X[i], Y = faceUV3D.Y[i], Z = faceUV3D.Z[i], ax = Math.abs(X);
        const front = smooth(EYE_Z - 0.055, EYE_Z - 0.005, Z);

        // Suavizar la línea de pelo rapado horneada en la foto de MakeHuman en la zona de la frente/sienes/cuero cabelludo
        const frente = EYE_Y + 0.068 - 0.010 * smooth(0.02, 0.07, ax);
        const linea = Z > EYE_Z - 0.065 ? frente - smooth(0.048, 0.076, ax) * 0.056 : EYE_Y - 0.016 - smooth(EYE_Z - 0.065, EYE_Z - 0.16, Z) * 0.055;
        const inScalp = smooth(linea - 0.016, linea + 0.014, Y);
        if (inScalp > 0.01) {
          // Mezclar con tono de piel limpio + micrograno sutil para quitar la pelusilla tosca del cuero cabelludo original
          const n = (fbm2(x * 0.25, y * 0.25, 2, 13) - 0.5) * 0.035;
          const scalpDark = 1 - 0.14 * smooth(linea + 0.015, linea + 0.065, Y);
          const cleanR = (baseR / 255) * scalpDark + n, cleanG = (baseG / 255) * scalpDark + n * 0.9, cleanB = (baseB / 255) * scalpDark + n * 0.85;
          r = lerp(r, cleanR, inScalp * 0.84);
          g = lerp(g, cleanG, inScalp * 0.84);
          b = lerp(b, cleanB, inScalp * 0.84);
        }

        // Enriquecimiento anatómico subdérmico (zonas de sangre/calidez, sombra ocular, fosas nasales, comisuras, labios)
        const noseTip = gauss(X, 0.014) * gauss(Y - (EYE_Y - 0.035), 0.012) * front;
        const cheeks = gauss(ax - 0.044, 0.024) * gauss(Y - (EYE_Y - 0.026), 0.018) * front;
        const ears = smooth(0.068, 0.088, ax) * gauss(Y - (EYE_Y - 0.012), 0.026) * smooth(EYE_Z - 0.02, EYE_Z - 0.08, Z);
        const warm = clamp((noseTip * 0.48 + cheeks * 0.42 + ears * 0.45) * (sk.dark ? 0.55 : 0.85));
        r *= 1 + warm * 0.085; g *= 1 - warm * 0.045; b *= 1 - warm * 0.055;

        // Profundidad suave en cuencas oculares, línea de pestañas y comisuras de nariz y boca
        const eyeSocket = gauss(ax - EYE_X, 0.020) * gauss(Y - (EYE_Y + 0.008), 0.012) * front;
        const lashLine = gauss(ax - EYE_X, 0.014) * gauss(Y - (EYE_Y + 0.004), 0.0038) * front;
        const alar = gauss(ax - 0.0155, 0.0055) * gauss(Y - (EYE_Y - 0.039), 0.005) * front;
        const nostril = gauss(ax - 0.0075, 0.0042) * gauss(Y - (EYE_Y - 0.044), 0.0035) * front;
        const mouthCorner = gauss(ax - 0.025, 0.006) * gauss(Y - MOUTH_Y, 0.005) * front;
        const chinCrease = gauss(X, 0.018) * gauss(Y - (MOUTH_Y - 0.016), 0.005) * front;
        const ao = clamp(1 - eyeSocket * 0.14 - lashLine * 0.24 - alar * 0.18 - nostril * 0.32 - mouthCorner * 0.22 - chinCrease * 0.10, 0.48, 1);
        r *= ao; g *= ao * (1 - eyeSocket * 0.03); b *= ao * (1 - eyeSocket * 0.02);

        // Labios más naturales y con micro-pliegues verticales sutiles
        const lipZone = gauss(X, 0.022) * gauss(Y - MOUTH_Y, 0.009) * front;
        if (lipZone > 0.05) {
          const lipCrease = Math.sin(X * 920 + fbm2(x * 0.3, y * 0.15, 2, 44) * 3) * 0.035 * lipZone;
          r = r * (1 + 0.08 * lipZone + lipCrease);
          g = g * (1 - 0.06 * lipZone + lipCrease);
          b = b * (1 - 0.05 * lipZone + lipCrease);
        }

        // Líneas de expresión finas acordes a la edad
        if (sk.age >= 1) {
          const ageK = sk.age === 2 ? 1.0 : 0.42;
          // Surco nasolabial sutil
          const nl = gauss(ax - (0.017 + clamp(EYE_Y - 0.034 - Y, 0, 0.045) * 0.58), 0.0038) * smooth(EYE_Y - 0.030, EYE_Y - 0.042, Y) * smooth(MOUTH_Y - 0.015, MOUTH_Y + 0.006, Y) * front;
          // Patas de gallo suaves y líneas de frente
          const crow = gauss(ax - (EYE_X + 0.022), 0.009) * gauss(Y - (EYE_Y - 0.002), 0.009) * (0.5 + 0.5 * Math.sin((Y - EYE_Y) * 620 + ax * 140)) * front;
          const fLine = gauss(X, 0.042) * smooth(EYE_Y + 0.024, EYE_Y + 0.035, Y) * smooth(EYE_Y + 0.062, EYE_Y + 0.050, Y) * Math.pow(Math.max(0, Math.sin((Y - EYE_Y) * 580)), 4) * front;
          const wr = (nl * 0.14 + crow * 0.08 + fLine * 0.07) * ageK;
          r *= 1 - wr; g *= 1 - wr * 1.08; b *= 1 - wr * 1.10;
        }

        // Microcontraste nítido (unsharp mask selectivo en rostro, evitando halos en bordes del pelo)
        const hi = (lum[i] - lumBlur[i]) * (1 - inScalp * 0.8);
        const microMel = (fbm2(x * 0.45, y * 0.45, 3, 211) - 0.5) * 0.022 * (1 - inScalp);
        const sharp = clamp(hi * 0.55 + microMel, -0.08, 0.08);
        r += sharp; g += sharp * 0.92; b += sharp * 0.86;
      } else if (y < 1408) {
        // Fuera de UV facial: igualar fondo suavemente
        r = lerp(r, baseR / 255, 0.25); g = lerp(g, baseG / 255, 0.25); b = lerp(b, baseB / 255, 0.25);
      }

      data[o] = clamp255(r * 255); data[o + 1] = clamp255(g * 255); data[o + 2] = clamp255(b * 255);
    }

    // 4. Mejorar brazos, cuello y manos (y >= 1408): microcontraste nítido + suavizado de unión + tono cálido en nudillos
    for (let y = 1408; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 3;
      const hi = clamp((lum[i] - lumBlur[i]) * 0.45, -0.06, 0.06);
      const mid = clamp((lumBlur[i] - lumWide[i]) * 0.22, -0.04, 0.04);
      const add = (hi + mid) * 255;
      data[o] = clamp255(data[o] + add);
      data[o + 1] = clamp255(data[o + 1] + add * 0.94);
      data[o + 2] = clamp255(data[o + 2] + add * 0.90);
    }

    // Recalcular tono medio lineal de la frente/mejilla para calibración exacta de gente.bin
    let lr = 0, lg = 0, lb = 0, lc = 0;
    for (let y = 0; y < 1408; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!faceUV3D.cov[i]) continue;
      const X = faceUV3D.X[i], Y = faceUV3D.Y[i], Z = faceUV3D.Z[i];
      if (Z > EYE_Z - 0.025 && Math.abs(X) < 0.055 && Y > MOUTH_Y + 0.02 && Y < EYE_Y + 0.06) {
        const o = i * 3;
        lr += (data[o] / 255) ** 2.2; lg += (data[o + 1] / 255) ** 2.2; lb += (data[o + 2] / 255) ** 2.2; lc++;
      }
    }
    newPieles[sk.id] = [+(lr / lc).toFixed(4), +(lg / lc).toFixed(4), +(lb / lc).toFixed(4)];
    saveImage(join(DIR_OUT, `piel_${sk.id}.webp`), w, h, data, 'RGB', 90);
    console.log(`✓ piel_${sk.id}.webp`, newPieles[sk.id]);
  }
  return newPieles;
}

// =============================================================================================
// 5. PELO, BARBAS, CEJAS Y PESTAÑAS CON HEBRAS NÍTIDAS Y CANAL B DE DESPLAZAMIENTO/OCLUSIÓN
// =============================================================================================
function enhanceHairTexture(fileName, { mode = 'hair', resize = 0 } = {}) {
  const src = readImage(`recursos/gente/${fileName}`, 'RGB', resize || 0, resize || 0);
  const { w, h, data } = src;
  const R = new Float32Array(w * h), G = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { R[i] = data[i * 3] / 255; G[i] = data[i * 3 + 1] / 255; }

  // Eliminar marcas de agua en esquinas (MakeHuman suele poner un bloque o texto en top-left / top-right / bottom-right)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const cornerTL = x < w * 0.18 && y < h * 0.04;
    const cornerTR = x > w * 0.80 && y < h * 0.06;
    const cornerBR = x > w * 0.80 && y > h * 0.94;
    if (cornerTL || ((cornerTR || cornerBR) && G[y * w + x] < 0.35)) { R[y * w + x] = 0.5; G[y * w + x] = 0; }
  }

  // Calcular orientación dominante de las hebras (tensor de estructura de R y G)
  const smoothR = blur1(R, w, h, 2);
  const smoothG = blur1(G, w, h, 2);
  const jxx = new Float32Array(w * h), jyy = new Float32Array(w * h), jxy = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = (smoothR[i + 1] - smoothR[i - 1]) + (smoothG[i + 1] - smoothG[i - 1]) * 0.5;
    const gy = (smoothR[i + w] - smoothR[i - w]) + (smoothG[i + w] - smoothG[i - w]) * 0.5;
    jxx[i] = gx * gx; jyy[i] = gy * gy; jxy[i] = gx * gy;
  }
  const sxx = blur1(jxx, w, h, 5), syy = blur1(jyy, w, h, 5), sxy = blur1(jxy, w, h, 5);
  const rWide = blur1(R, w, h, 10);
  const gBlur = blur1(G, w, h, 3);

  const out = new Uint8Array(w * h * 3);
  const isAfro = fileName === 'pelo_afro.webp';
  const isBeard = fileName.startsWith('barba_');
  const isBrow = fileName.startsWith('ceja_') || fileName.startsWith('pestana_');

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w, i = y * w + x;
      let lum = R[i], alpha = G[i], shift = 0.5;

      if (isAfro) {
        // Rizos densos y naturales para el afro: eliminar huecos de queso suizo en topR y en las tarjetas inferiores
        const curl1 = fbm2(u * 68, v * 68, 3, 301);
        const curl2 = fbm2(u * 145 + curl1 * 4.5, v * 145 - curl1 * 4.5, 3, 307);
        const tuft = Math.sin((u * 95 + curl1 * 6) * Math.PI) * Math.sin((v * 95 + curl2 * 6) * Math.PI);
        const inTopL = v < 0.62 && u < 0.64;
        const inTopR = v < 0.62 && u >= 0.60;
        if (inTopL) {
          // Casquete interior compacto de rizos oscuros
          lum = 0.42 + (curl2 - 0.5) * 0.44 + tuft * 0.08;
          shift = 0.25 + curl1 * 0.45;
        } else if (inTopR && gBlur[i] > 0.08) {
          // Capa exterior de rizos densos (cerrar huecos negros para dar volumen real)
          const env = smooth(0.06, 0.28, gBlur[i]);
          alpha = clamp(Math.max(alpha, env * (0.62 + 0.48 * smooth(0.28, 0.68, curl2))));
          lum = 0.48 + (curl2 - 0.5) * 0.55 + tuft * 0.12;
          shift = 0.35 + curl2 * 0.60;
        } else if (v >= 0.62) {
          // Rizos del borde: más suaves y tupidos en su base, sin aristas negras
          const baseGrad = smooth(0.68, 0.96, v);
          const dense = clamp(alpha * 1.15 + baseGrad * gBlur[i] * 0.55);
          alpha = clamp(dense * (0.72 + 0.35 * curl2));
          lum = 0.46 + (curl2 - 0.5) * 0.50 + tuft * 0.10;
          shift = 0.35 + curl1 * 0.60;
        }
      } else if (isBeard) {
        // Barba y bigote: dar textura real de vello a los rectángulos sólidos inferiores y enriquecer las hebras exteriores
        const inSolidBox = v > 0.56 && alpha > 0.85;
        const wave = Math.sin(v * 24 + fbm2(u * 18, v * 12, 2, 411) * 5) * 0.015;
        const strandA = fbm2((u + wave) * 190, v * 16, 3, 419);
        const strandB = fbm2((u - wave * 0.7) * 340, v * 28, 2, 431);
        const hairV = strandA * 0.62 + strandB * 0.38;
        if (inSolidBox) {
          // Base interna de la barba: oscura y tupida con hebras visibles
          lum = 0.36 + (hairV - 0.5) * 0.48;
          shift = 0.25 + strandA * 0.45;
          // Suavizar ligeramente el borde inferior del rectángulo
          alpha = alpha * smooth(1.0, 0.92, v);
        } else {
          // Hebras sueltas exteriores: mayor nitidez, más cuerpo en la raíz y puntas afiladas
          const hi = (R[i] - rWide[i]) * 1.25;
          lum = clamp(0.47 + hi * 0.85 + (hairV - 0.5) * 0.52, 0.12, 0.95);
          alpha = clamp(alpha > 0.06 ? alpha * (0.85 + 0.35 * hairV) + gBlur[i] * 0.22 * smooth(0.35, 0.70, hairV) : 0);
          shift = 0.30 + strandB * 0.65;
        }
      } else if (isBrow) {
        // Cejas y pestañas de 256x256: afilar cada pelito individual
        const hi = (R[i] - rWide[i]) * 1.5;
        const fine = fbm2(u * 140, v * 140, 2, 503);
        lum = clamp(0.50 + hi * 1.1 + (fine - 0.5) * 0.22, 0.15, 0.95);
        alpha = clamp(alpha > 0.04 ? Math.pow(alpha, 0.86) * (0.88 + 0.18 * fine) : 0);
        shift = 0.35 + fine * 0.50;
      } else {
        // Peinados: sintetizar hebras finas alineadas al flujo real de cada tarjeta
        // El vector tangente de la hebra es perpendicular al gradiente dominante
        const th = 0.5 * Math.atan2(2 * sxy[i], sxx[i] - syy[i]) + Math.PI * 0.5;
        const tx = Math.cos(th), ty = Math.sin(th);
        const nx = -ty, ny = tx; // dirección perpendicular a las hebras
        const pAcross = u * nx + v * ny, pAlong = u * tx + v * ty;
        const wav = (fbm2(u * 14, v * 14, 2, 601) - 0.5) * 0.012;
        const s1 = fbm2((pAcross + wav) * 210, pAlong * 22, 3, 613);
        const s2 = fbm2((pAcross - wav * 0.6) * 420, pAlong * 42, 2, 631);
        const clump = fbm2((pAcross + wav) * 52, pAlong * 9, 2, 643);
        const strand = s1 * 0.52 + s2 * 0.30 + clump * 0.18;

        const hi = R[i] - rWide[i];
        // Enriquecer contraste de mechones + profundidad de raíz a punta
        lum = clamp(0.49 + hi * 1.35 + (strand - 0.5) * 0.56, 0.12, 0.96);
        // Desflecado natural en los bordes de alfa (evita cortes de cartón en puntas)
        if (alpha > 0.03 && alpha < 0.97) {
          alpha = clamp(alpha + (s1 - 0.48) * 0.45 * smooth(0.03, 0.25, alpha));
        }
        // Canal B: desplazamiento tangente por mechón (0..1) + modulación de profundidad
        shift = clamp(0.15 + clump * 0.45 + s2 * 0.40);
      }

      const o = i * 3;
      out[o] = clamp255(lum * 255);
      out[o + 1] = clamp255(alpha * 255);
      out[o + 2] = clamp255(shift * 255);
    }
  }

  // Dilatar R y B fuera del borde alfa para que el filtrado bilineal/mipmaps nunca saque halo oscuro
  const rSrc = new Float32Array(w * h), bSrc = new Float32Array(w * h), wSrc = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const valid = out[i * 3 + 1] > 45 ? 1 : 0;
    wSrc[i] = valid;
    rSrc[i] = valid ? out[i * 3] / 255 : 0;
    bSrc[i] = valid ? out[i * 3 + 2] / 255 : 0;
  }
  const rDil = blur1(rSrc, w, h, 8), bDil = blur1(bSrc, w, h, 8), wDil = blur1(wSrc, w, h, 8);
  for (let i = 0; i < w * h; i++) {
    if (out[i * 3 + 1] <= 45 && wDil[i] > 0.002) {
      out[i * 3] = clamp255((rDil[i] / wDil[i]) * 255);
      out[i * 3 + 2] = clamp255((bDil[i] / wDil[i]) * 255);
    }
  }
  saveImage(join(DIR_OUT, fileName), w, h, out, 'RGB', isBrow ? 93 : 90);
}

function genAllHair() {
  const hairs = ['afro', 'bob', 'bob2', 'coleta', 'corto', 'cresta', 'flequillo', 'lado', 'melena', 'mono', 'rastas', 'trenzas'];
  for (const h of hairs) enhanceHairTexture(`pelo_${h}.webp`, { mode: 'hair' });
  for (const b of ['larga', 'bigote']) enhanceHairTexture(`barba_${b}.webp`, { mode: 'beard' });
  for (const c of ['fina', 'media', 'gruesa']) enhanceHairTexture(`ceja_${c}.webp`, { mode: 'brow', resize: 256 });
  for (const p of ['corta', 'larga']) enhanceHairTexture(`pestana_${p}.webp`, { mode: 'brow', resize: 256 });
  console.log('✓ 12 pelos + 2 barbas + 3 cejas + 2 pestañas');
}

// =============================================================================================
// 6. ROPA Y CALZADO DE ALTA DEFINICIÓN (mapeados a la geometría 3D exacta de gente.bin)
// =============================================================================================
// Calibra un buffer gris [0..1] para que su luminosidad lineal media en las zonas cubiertas sea 0.2159 (sRGB ~128)
function calibrateGray(buf, cov, zm = null) {
  const zones = new Set();
  for (let i = 0; i < cov.length; i++) if (cov[i]) zones.add(zm ? zm[i] : 0);
  for (const z of zones) {
    let s = 0, n = 0;
    for (let i = 0; i < buf.length; i++) if (cov[i] && (!zm || zm[i] === z)) { s += Math.pow(clamp(buf[i], 0.02, 0.98), 2.2); n++; }
    if (!n) continue;
    const scale = Math.pow(0.2159 / Math.max(0.005, s / n), 1 / 2.2);
    for (let i = 0; i < buf.length; i++) if (cov[i] && (!zm || zm[i] === z)) buf[i] = clamp(buf[i] * scale, 0.04, 0.96);
  }
}

function saveGrayRGB(fileName, w, h, buf, cov = null, quality = 90) {
  // Dilatar fuera de cov para evitar sangrado negro en mipmaps
  let b = buf;
  if (cov) {
    const s = new Float32Array(w * h), m = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { s[i] = cov[i] ? buf[i] : 0; m[i] = cov[i] ? 1 : 0; }
    const sb = blur1(s, w, h, 8), mb = blur1(m, w, h, 8);
    b = buf.slice();
    for (let i = 0; i < w * h; i++) if (!cov[i]) b[i] = mb[i] > 0.002 ? sb[i] / mb[i] : 0.5;
  }
  const out = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const v = clamp255(b[i] * 255), o = i * 3;
    out[o] = out[o + 1] = out[o + 2] = v;
  }
  saveImage(join(DIR_OUT, fileName), w, h, out, 'RGB', quality);
}

// A) Cazadora + Abrigo dedicado (quita las rayas de payaso de la camisa interior, afila costuras y da paño/gabardina propia al abrigo)
function genCazadoraAndAbrigo() {
  const S = 1280;
  const src = readImage('recursos/gente/ropa_cazadora.webp', 'RGB', S, S);
  const uvCaz = rasterUV3D('cazadora', 'ropa', S, S, 4);
  const uvAbr = rasterUV3D('abrigo', 'ropa', S, S, 4);

  const lum = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) lum[i] = src.data[i * 3] / 255;
  const lumB = blur1(lum, S, S, 2);

  const caz = new Float32Array(S * S);
  const abr = new Float32Array(S * S);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S, i = y * S + x;
      const X = uvCaz.X[i], Y = uvCaz.Y[i], Z = uvCaz.Z[i], zc = uvCaz.ZM[i];
      // Quitar marca de agua superior derecha y suavizar la caja rectangular del centro de la espalda original
      const isWm = u > 0.80 && v < 0.06;
      const isBackBox = u > 0.095 && u < 0.148 && v > 0.345 && v < 0.475;
      const baseRaw = isWm ? 0.50 : lum[i];
      const base = isBackBox ? lerp(baseRaw, 0.52, 0.82) : baseRaw;
      const detail = isWm || isBackBox ? 0 : (lum[i] - lumB[i]);
      // Suavizar la banda negra excesivamente dura del cuello interno original
      const darkCollar = base < 0.18 && zc === 0;
      const baseClean = darkCollar ? lerp(base, 0.36, 0.65) : base;

      if (zc === 1) {
        // CAMISA INTERIOR LIMPIA (¡adiós rayas verticales de cebra y sin moiré!)
        // Punto fino de algodón con cuello acanalado suave y pliegues naturales
        const knit = (fbm2(u * 180, v * 180, 3, 11) - 0.5) * 0.032;
        const neckRib = smooth(1.44, 1.50, Y) * (fbm2(X * 240, Y * 60, 2, 17) - 0.5) * 0.04;
        const fold = (fbm2(X * 22, Y * 18, 3, 29) - 0.5) * 0.072;
        const chestShadow = 1 - 0.14 * smooth(0.06, 0.13, Math.abs(X));
        const placket = gauss(X, 0.008) * smooth(1.22, 1.46, Y) * 0.038;
        caz[i] = clamp((0.52 + knit + neckRib + fold - placket) * chestShadow);
        // En el abrigo: jersey/camisa interior lisa de punto grueso elegante
        const jerseyAbr = (fbm2(X * 140, Y * 40, 2, 23) - 0.5) * 0.036;
        abr[i] = clamp((0.51 + jerseyAbr + fold * 0.75) * chestShadow);
      } else if (zc === 2) {
        // VAQUEROS / PANTALÓN: sarga denim suave, costuras y desgaste natural en rodillas/muslos
        const denimTwill = (fbm2(u * 260, v * 65, 3, 41) - 0.5) * 0.034;
        const kneeFade = gauss(Y - 0.52, 0.14) * smooth(0.0, 0.08, Z) * 0.052;
        const seamAO = 1 - 0.16 * gauss(Y - 0.85, 0.04) * smooth(0.06, 0.0, Math.abs(X));
        caz[i] = clamp((base + detail * 0.90 + denimTwill + kneeFade) * seamAO);
        // Pantalón del abrigo: paño limpio de vestir/cargo sin bolsillos vaqueros heredados
        const woolWeave = (fbm2(u * 210, v * 210, 3, 47) - 0.5) * 0.028;
        const trouserFold = (fbm2(X * 14 + Z * 8, Y * 10, 3, 53) - 0.5) * 0.095;
        const outseam = gauss(Math.abs(Z) - 0.005, 0.005) * smooth(0.11, 0.16, Math.abs(X)) * 0.05;
        abr[i] = clamp((lerp(0.50, base, 0.22) + woolWeave + trouserFold + kneeFade * 0.35 - outseam) * seamAO);
      } else {
        // CHAQUETA (zona 0): afilar costuras, bolsillos, pespuntes y grano de lona/cuero mate
        const grain = (fbm2(u * 280, v * 280, 3, 55) - 0.5) * 0.032;
        const armpitAO = 1 - 0.20 * gauss(Math.abs(X) - 0.165, 0.042) * gauss(Y - 1.32, 0.06);
        const underCollar = 1 - 0.12 * smooth(1.42, 1.50, Y) * smooth(-0.02, 0.06, Z);
        const seamBoost = detail * 1.10;
        caz[i] = clamp((baseClean + seamBoost + grain) * armpitAO * underCollar);

        // ABRIGO LARGO (ropa_abrigo.webp): paño pesado de lana/gabardina limpio y natural (sin rayas cruzadas de costuras estiradas)
        const Xa = uvAbr.X[i], Ya = uvAbr.Y[i], Za = uvAbr.Z[i];
        const wool = (fbm2(u * 300, v * 300, 3, 67) - 0.5) * 0.036;
        const coatSkirt = smooth(0.96, 0.72, Ya);
        const ang = Math.atan2(Xa, Za);
        // Sombra suave de pliegues orgánicos + ligero sombreado en el dobladillo inferior
        const drape = (Math.sin(ang * 7 + 0.6) * 0.026 + Math.sin(ang * 13 + 2.1) * 0.014) * coatSkirt;
        const softFold = (fbm2(Xa * 11 + Za * 7, Ya * 6, 3, 79) - 0.5) * 0.065 * coatSkirt;
        const hemStitch = gauss(Ya - 0.54, 0.008) * 0.040;
        const baseCoat = lerp(baseClean, 0.52, 0.25 + coatSkirt * 0.72);
        abr[i] = clamp((baseCoat + detail * (0.72 * (1 - coatSkirt * 0.85)) + wool + drape + softFold - hemStitch) * armpitAO * underCollar);
      }
    }
  }

  calibrateGray(caz, uvCaz.cov, uvCaz.ZM);
  calibrateGray(abr, uvAbr.cov, uvAbr.ZM);
  saveGrayRGB('ropa_cazadora.webp', S, S, caz, uvCaz.cov, 90);
  saveGrayRGB('ropa_abrigo.webp', S, S, abr, uvAbr.cov, 90);
  console.log('✓ ropa_cazadora.webp + ropa_abrigo.webp');
}

// B) Monos de carreras FIA (mono y monoF): Nomex acolchado, fuelles elásticos, cremallera, costuras y AO 3D
function genRacingSuit(partName, outFile) {
  const S = 1280;
  const uv = rasterUV3D(partName, 'ropa', S, S, 4);
  const buf = new Float32Array(S * S).fill(0.5);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S, i = y * S + x;
      if (!uv.cov[i]) continue;
      const X = uv.X[i], Y = uv.Y[i], Z = uv.Z[i], ax = Math.abs(X), z = uv.ZM[i];

      // Tejido base Nomex de sarga fina y limpia
      const nomex = (fbm2(u * 260, v * 260, 3, 131) - 0.5) * 0.022;
      let val = 0.54 + nomex;

      // Acolchado FIA en rombos/canales suaves en pecho, espalda y muslos (zona 0)
      if (z === 0) {
        const torsoQ = smooth(0.99, 1.05, Y) * smooth(1.44, 1.38, Y) * smooth(0.185, 0.135, ax);
        const thighQ = smooth(0.56, 0.64, Y) * smooth(0.90, 0.82, Y);
        const qMask = Math.max(torsoQ, thighQ * 0.80);
        if (qMask > 0.02) {
          const q1 = Math.abs(((X * 20 + Y * 20) % 1 + 1) % 1 - 0.5);
          const q2 = Math.abs(((X * 20 - Y * 20) % 1 + 1) % 1 - 0.5);
          const puff = Math.sqrt(clamp(Math.min(q1, q2) * 2)) * 0.042;
          const stitch = (gauss(q1, 0.042) + gauss(q2, 0.042)) * 0.044;
          val += (puff - stitch) * qMask;
        }

        // Fuelles elásticos acanalados en codos, rodillas y zona lumbar
        const lumbar = smooth(-0.02, -0.07, Z) * gauss(Y - 1.00, 0.055) * smooth(0.15, 0.09, ax);
        const kneeRib = gauss(Y - 0.51, 0.042) * smooth(0.0, 0.06, Z);
        const elbowRib = smooth(0.17, 0.21, ax) * gauss(Y - 1.15, 0.042);
        const bellows = Math.max(lumbar, kneeRib * 0.85, elbowRib * 0.80);
        if (bellows > 0.02) {
          val += (Math.sin(Y * 300) * 0.042 - 0.018) * bellows;
        }

        // Canesú de hombros, charreteras FIA y costuras limpias de contraste sutil
        const shoulderSeam = gauss(Y - 1.385, 0.006) * 0.065;
        const chestSeam = gauss(Y - 1.245, 0.0055) * smooth(-0.02, 0.05, Z) * 0.058;
        const waistSeam = gauss(Y - 0.985, 0.007) * 0.072;
        const centerZip = gauss(X, 0.0065) * smooth(0.84, 0.90, Y) * smooth(0.04, 0.10, Z) * 0.078;
        const zipStitch = gauss(Math.abs(X) - 0.014, 0.0025) * smooth(0.86, 0.92, Y) * smooth(0.04, 0.10, Z) * 0.036;
        const collarSeam = gauss(Y - 1.485, 0.006) * 0.062;
        const sideSeam = gauss(Math.abs(Z) - 0.01, 0.0045) * smooth(0.10, 0.16, ax) * 0.045;
        const cuff = (smooth(0.16, 0.08, Y) + smooth(0.95, 0.86, Y) * smooth(0.19, 0.23, ax)) * Math.sin((X + Z) * 380) * 0.028;
        const pocket = gauss(Math.abs(X) - (0.095 + (0.94 - Y) * 0.35), 0.004) * smooth(0.95, 0.91, Y) * smooth(0.80, 0.84, Y) * smooth(0.02, 0.08, Z) * 0.055;
        val += cuff - shoulderSeam - chestSeam - waistSeam - centerZip - zipStitch - collarSeam - sideSeam - pocket;
      } else {
        const edge = Math.sin(Y * 45) * 0.012;
        val = 0.56 + nomex * 0.8 + edge;
      }

      // Pliegues naturales de tela en articulaciones + oclusión anatómica suave
      const fold = (fbm2(X * 16 + Z * 8, Y * 14, 3, 173) - 0.5) * 0.068;
      const creaseKnee = Math.sin((Y - 0.50) * 140) * gauss(Y - 0.50, 0.06) * smooth(0.02, -0.05, Z) * 0.036;
      const armpitAO = 1 - 0.16 * gauss(ax - 0.155, 0.042) * gauss(Y - 1.32, 0.065);
      const crotchAO = 1 - 0.14 * gauss(X, 0.045) * gauss(Y - 0.81, 0.06);
      const neckAO = 1 - 0.10 * smooth(1.48, 1.56, Y);
      buf[i] = clamp((val + fold + creaseKnee) * armpitAO * crotchAO * neckAO);
    }
  }
  calibrateGray(buf, uv.cov, uv.ZM);
  saveGrayRGB(outFile, S, S, buf, uv.cov, 90);
  console.log('✓', outFile);
}

// C) Sudadera de algodón grueso (ropa_sudadera.webp)
function genHoodie() {
  const S = 1280;
  const uv = rasterUV3D('sudadera', 'ropa', S, S, 4);
  const buf = new Float32Array(S * S).fill(0.5);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S, i = y * S + x;
      if (!uv.cov[i]) continue;
      const X = uv.X[i], Y = uv.Y[i], Z = uv.Z[i], ax = Math.abs(X);

      // Felpa de algodón grueso (French terry)
      const fleece = (fbm2(u * 290, v * 290, 3, 223) - 0.5) * 0.048 + Math.sin(u * 900) * 0.010;
      let val = 0.52 + fleece;

      // Cinturilla acanalada inferior + puños acanalados
      const hemRib = smooth(0.97, 0.945, Y);
      const hemSeam = gauss(Y - 0.96, 0.0055) * 0.11;
      const ribPat = Math.sin(Math.atan2(X, Z) * 140) * 0.048 * hemRib;

      // Bolsillo canguro frontal con costuras dobles y abertura lateral
      const inPocket = smooth(0.115, 0.105, ax) * smooth(0.965, 0.98, Y) * smooth(1.135, 1.12, Y) * smooth(0.05, 0.11, Z);
      const pTop = gauss(Y - 1.128, 0.005) * smooth(0.105, 0.085, ax) * smooth(0.05, 0.11, Z) * 0.10;
      const pSide = gauss(ax - (0.095 + (1.13 - Y) * 0.25), 0.005) * smooth(1.13, 1.11, Y) * smooth(0.96, 0.98, Y) * smooth(0.05, 0.11, Z) * 0.12;

      // Costura central / cremallera + costuras ranglán en hombros
      const raglan = gauss(ax - (0.075 + (1.49 - Y) * 0.65), 0.0055) * smooth(1.26, 1.32, Y) * smooth(1.50, 1.46, Y) * 0.09;
      const centerLine = gauss(X, 0.006) * smooth(0.95, 1.47, Y) * smooth(0.06, 0.12, Z) * 0.09;
      // Pliegues naturales suaves de sudadera holgada
      const folds = (fbm2(X * 13, Y * 11, 3, 241) - 0.5) * 0.12 + Math.sin(Y * 65 + X * 15) * gauss(Y - 1.03, 0.07) * 0.032;
      const armpitAO = 1 - 0.24 * gauss(ax - 0.165, 0.045) * gauss(Y - 1.32, 0.07);
      const underHood = 1 - 0.18 * smooth(1.44, 1.54, Y);

      buf[i] = clamp((val + ribPat + inPocket * 0.025 + folds - hemSeam - pTop - pSide - raglan - centerLine) * armpitAO * underHood);
    }
  }
  calibrateGray(buf, uv.cov, uv.ZM);
  saveGrayRGB('ropa_sudadera.webp', S, S, buf, uv.cov, 90);
  console.log('✓ ropa_sudadera.webp');
}

// D) Peto y Camiseta+Vaqueros (limpiar halos blancos, quitar bandas raras, enriquecer sarga y costuras)
function genPetoAndCamiseta() {
  const S = 1280;
  // --- Peto ---
  {
    const src = readImage('recursos/gente/ropa_peto.webp', 'RGB', S, S);
    const uv = rasterUV3D('peto', 'ropa', S, S, 4);
    const lum = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) lum[i] = src.data[i * 3] / 255;
    const lumB = blur1(lum, S, S, 2);
    const out = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, i = y * S + x;
      const z = uv.ZM[i], X = uv.X[i], Y = uv.Y[i];
      let val = lum[i], det = lum[i] - lumB[i];
      if (z === 1) {
        // Camiseta interior del peto: quitar el halo blanco brillante en los bordes UV
        if (val > 0.72) { val = 0.50; det = 0; }
        const jersey = (fbm2(u * 260, v * 260, 2, 311) - 0.5) * 0.025;
        const neckRib = smooth(1.42, 1.48, Y) * Math.sin(X * 780) * 0.03;
        out[i] = clamp(lerp(val, 0.50, 0.25) + det * 0.75 + jersey + neckRib);
      } else if (z === 3) {
        // Hebillas y botones metálicos del peto: contraste metálico limpio
        out[i] = clamp(val * 0.95 + det * 1.4);
      } else {
        // Lona de taller pesada: trama de trabajo, doble pespunte y ligero desgaste en rodillas
        const canvas = Math.sin(u * 920) * 0.012 + Math.sin(v * 920) * 0.012 + (fbm2(u * 240, v * 240, 2, 317) - 0.5) * 0.032;
        const kneeWear = gauss(Y - 0.50, 0.11) * smooth(0.0, 0.07, uv.Z[i]) * 0.045;
        const crotchAO = 1 - 0.16 * gauss(X, 0.045) * gauss(Y - 0.81, 0.06);
        out[i] = clamp((val + det * 1.15 + canvas + kneeWear) * crotchAO);
      }
    }
    calibrateGray(out, uv.cov, uv.ZM);
    saveGrayRGB('ropa_peto.webp', S, S, out, uv.cov, 90);
    console.log('✓ ropa_peto.webp');
  }
  // --- Camiseta + Vaqueros ---
  {
    const src = readImage('recursos/gente/ropa_camiseta.webp', 'RGB', S, S);
    const uv = rasterUV3D('camiseta', 'ropa', S, S, 4);
    const lum = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) lum[i] = src.data[i * 3] / 255;
    const lumB = blur1(lum, S, S, 2);
    const out = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, i = y * S + x;
      const z = uv.ZM[i], X = uv.X[i], Y = uv.Y[i];
      const isWm = u > 0.80 && v > 0.94;
      let val = isWm ? 0.50 : lum[i], det = isWm ? 0 : (lum[i] - lumB[i]);
      if (z === 0) {
        // Camiseta de punto algodón: quitar sombra dura en bordes y añadir cuello acanalado
        const jersey = (fbm2(u * 280, v * 280, 2, 331) - 0.5) * 0.028;
        const neckRib = smooth(1.42, 1.48, Y) * Math.sin(X * 780) * 0.032;
        const armpitAO = 1 - 0.16 * gauss(Math.abs(X) - 0.155, 0.04) * gauss(Y - 1.32, 0.06);
        out[i] = clamp((lerp(val, 0.52, 0.25) + det * 0.85 + jersey + neckRib) * armpitAO);
      } else {
        // Vaqueros: corregir la franja oscura artificial de la cintura superior y afilar la sarga denim
        if (val < 0.28 && Y > 0.87) val = lerp(val, 0.44, 0.65);
        const denim = Math.sin(u * 1050 + v * 1050) * 0.016 + (fbm2(u * 240, v * 65, 2, 337) - 0.5) * 0.028;
        const kneeFade = gauss(Y - 0.52, 0.13) * smooth(0.0, 0.08, uv.Z[i]) * 0.05;
        out[i] = clamp(val + det * 1.1 + denim + kneeFade);
      }
    }
    calibrateGray(out, uv.cov, uv.ZM);
    saveGrayRGB('ropa_camiseta.webp', S, S, out, uv.cov, 90);
    console.log('✓ ropa_camiseta.webp');
  }
}

// E) Botas de cuero (zapato_bota.webp) y Zapatillas sin marcas (zapato_zapatilla.webp) a 512x512
function genShoes() {
  const S = 512;
  // --- Bota: cuero de grano entero calibrado a 0.2159 para que no salga negro aplastado ---
  {
    const src = readImage('recursos/gente/zapato_bota.webp', 'RGB', S, S);
    const uv = rasterUV3D('bota', 'zapato', S, S, 4);
    const lum = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) lum[i] = (src.data[i * 3] * 0.3 + src.data[i * 3 + 1] * 0.59 + src.data[i * 3 + 2] * 0.11) / 255;
    const lumB = blur1(lum, S, S, 2);
    const out = new Float32Array(S * S).fill(0.5);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, i = y * S + x;
      const Y = uv.Y[i], Z = uv.Z[i];
      // Levantamos la curva oscura de la bota original para recuperar sus costuras y suela
      const lifted = Math.pow(clamp(lum[i] * 2.6 + 0.12), 0.72);
      const det = (lum[i] - lumB[i]) * 2.8;
      const grain = (fbm2(u * 190, v * 190, 3, 401) - 0.5) * 0.065;
      // Puntera ligeramente bruñida, suela de goma oscura con costura Goodyear welt
      const sole = smooth(0.036, 0.022, Y);
      const welt = gauss(Y - 0.034, 0.005) * (0.65 + 0.35 * Math.sin(u * 360));
      const toeBurnish = smooth(0.11, 0.18, Z) * smooth(0.09, 0.03, Y) * 0.07;
      const laceArea = smooth(0.06, 0.11, Y) * smooth(0.15, 0.06, Z) * gauss(Math.abs(uv.X[i]) - 0.10, 0.045);
      const laces = laceArea * Math.sin(Y * 260) * 0.055;
      const base = lerp(0.52 + grain + toeBurnish + laces, 0.24 + grain * 0.4, sole);
      out[i] = clamp(lerp(base, lifted, 0.42) + det * 0.55 + welt * 0.12);
    }
    calibrateGray(out, uv.cov);
    saveGrayRGB('zapato_bota.webp', S, S, out, uv.cov, 90);
    console.log('✓ zapato_bota.webp');
  }
  // --- Zapatilla: sin marcas ni verde chillón, paneles limpios de malla/piel y cordones nítidos ---
  {
    const src = readImage('recursos/gente/zapato_zapatilla.webp', 'RGB', S, S);
    const uv = rasterUV3D('zapatilla', 'zapato', S, S, 4);
    const lum = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      const o = i * 3, r = src.data[o], g = src.data[o + 1], b = src.data[o + 2];
      // Desaturar cualquier verde de la zapatilla original a gris neutro limpio
      lum[i] = (r * 0.34 + g * 0.38 + b * 0.28) / 255;
    }
    const lumB = blur1(lum, S, S, 2);
    const out = new Float32Array(S * S).fill(0.5);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, i = y * S + x;
      // Limpiar la zona del logo de la suela (arriba a la izquierda de la suela: u in [0.24, 0.35], v in [0.10, 0.23])
      const isLogo = u > 0.24 && u < 0.35 && v > 0.08 && v < 0.24;
      const val = isLogo ? 0.22 : lum[i];
      const det = isLogo ? 0 : (lum[i] - lumB[i]) * 1.1;
      const mesh = (fbm2(u * 210, v * 210, 2, 421) - 0.5) * 0.032;
      out[i] = clamp(0.14 + val * 0.80 + det + mesh);
    }
    calibrateGray(out, uv.cov);
    saveGrayRGB('zapato_zapatilla.webp', S, S, out, uv.cov, 90);
    console.log('✓ zapato_zapatilla.webp');
  }
}

// --- Ejecutar todo ---------------------------------------------------------------------------
mkdirSync(DIR_OUT, { recursive: true });
genMicroSkin();
genMicroCloth();
genEyes();
genTeeth();
const pieles = genSkinsAndMasks();
genAllHair();
genCazadoraAndAbrigo();
genRacingSuit('mono', 'ropa_mono.webp');
genRacingSuit('monoF', 'ropa_monoF.webp');
genHoodie();
genPetoAndCamiseta();
genShoes();
writeFileSync(join(DIR_OUT, '.pieles.json'), JSON.stringify(pieles, null, 2));
rmSync(TMP, { recursive: true, force: true });
console.log('Todas las texturas realistas generadas en', DIR_OUT);
