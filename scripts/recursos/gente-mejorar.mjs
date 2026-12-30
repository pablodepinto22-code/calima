#!/usr/bin/env node
// Mejora la geometría y metadatos de recursos/gente/gente.bin a partir de `main`:
//  1) Subdivide suavemente los globos oculares (`ojo`, 172 -> 688 tris) proyectados sobre su esfera para reflejos corneales nítidos.
//  2) Estiliza el faldón del abrigo (`abrigo`) con caída acampanada y abertura frontal natural.
//  3) Calibra `media` de `bota` y `zapatilla`, asigna `ropa_abrigo` a `abrigo` y actualiza `pieles` con las nuevas pieles.
// Uso: node scripts/recursos/gente-mejorar.mjs [--desde-git main]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

const BASE_REF = process.argv.includes('--desde-git') ? process.argv[process.argv.indexOf('--desde-git') + 1] : 'main';
const OUT_BIN = 'recursos/gente/gente.bin';
const PIELES_JSON = 'recursos/gente/.pieles.json';

let baseGz;
try {
  baseGz = execFileSync('git', ['show', `${BASE_REF}:${OUT_BIN}`], { maxBuffer: 64 * 1024 * 1024 });
} catch {
  baseGz = readFileSync(OUT_BIN);
}
const raw = gunzipSync(baseGz);
const hdrLen = raw.readUInt32LE(0);
const J = JSON.parse(raw.subarray(4, 4 + hdrLen).toString());
const TA = { Int16: Int16Array, Uint16: Uint16Array, Uint8: Uint8Array, Float32: Float32Array };
const arrays = {};
for (const [k, [off, type, len]] of Object.entries(J.dir)) {
  const T = TA[type];
  arrays[k] = new T(raw.buffer.slice(raw.byteOffset + 4 + hdrLen + off, raw.byteOffset + 4 + hdrLen + off + len * T.BYTES_PER_ELEMENT));
}

const cMedia = arrays['c:media'];
const P = new Float32Array(cMedia.length);
for (let i = 0; i < P.length; i++) P[i] = cMedia[i] * J.paso;

// --- 1. Subdivisión esférica suave de los ojos (`ojo`) ---------------------------------------
{
  const r = arrays['p:ojo:r'], w = arrays['p:ojo:w'], d = arrays['p:ojo:d'], uv = arrays['p:ojo:uv'], z = arrays['p:ojo:z'];
  const idx = arrays['p:ojo:i'];
  const info = J.partes.ojo;
  const e = [0, 1, 2].map(j => { const s = info.esc?.[j]; return s && s[2] ? Math.abs(P[s[0] * 3 + j] - P[s[1] * 3 + j]) / s[2] : 0.1045; });
  const nv = r.length / 3;
  // Evaluar posición sin posar de cada vértice y hallar el centro/radio de cada globo ocular
  const pos = [];
  const L = [], R = [];
  for (let v = 0; v < nv; v++) {
    let x = d[v * 3] * e[0], y = d[v * 3 + 1] * e[1], l = d[v * 3 + 2] * e[2];
    for (let k = 0; k < 3; k++) { const a = r[v * 3 + k], g = w[v * 3 + k]; x += P[a * 3] * g; y += P[a * 3 + 1] * g; l += P[a * 3 + 2] * g; }
    pos.push([x, y, l]);
    (x > 0 ? L : R).push(v);
  }
  const fitSphere = list => {
    const c = [0, 0, 0];
    for (const v of list) for (let j = 0; j < 3; j++) c[j] += pos[v][j] / list.length;
    const rads = list.map(v => Math.hypot(pos[v][0] - c[0], pos[v][1] - c[1], pos[v][2] - c[2]));
    return { c, rads };
  };
  const spL = fitSphere(L), spR = fitSphere(R);

  const nr = Array.from(r), nw = Array.from(w), nd = Array.from(d), nuv = Array.from(uv), nz = Array.from(z);
  const midCache = new Map();
  const getMid = (a, b) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    if (midCache.has(key)) return midCache.get(key);
    const id = nr.length / 3;
    midCache.set(key, id);
    const pa = pos[a], pb = pos[b];
    const mx = (pa[0] + pb[0]) * 0.5, my = (pa[1] + pb[1]) * 0.5, mz = (pa[2] + pb[2]) * 0.5;
    const sp = mx > 0 ? spL : spR;
    const ra = Math.hypot(pa[0] - sp.c[0], pa[1] - sp.c[1], pa[2] - sp.c[2]);
    const rb = Math.hypot(pb[0] - sp.c[0], pb[1] - sp.c[1], pb[2] - sp.c[2]);
    const rTarget = (ra + rb) * 0.5;
    const dx = mx - sp.c[0], dy = my - sp.c[1], dz = mz - sp.c[2];
    const dm = Math.hypot(dx, dy, dz) || 1e-6;
    // Proyectar suavemente sobre el radio interpolado de la esfera ocular
    const scale = rTarget / dm;
    const sx = sp.c[0] + dx * scale, sy = sp.c[1] + dy * scale, sz = sp.c[2] + dz * scale;
    // Referencia directa a los dos vértices de origen del ojo + desplazamiento esférico escalable
    nr.push(r[a * 3], r[b * 3], r[a * 3]);
    nw.push(0.5, 0.5, 0.0);
    nd.push(
      ((d[a * 3] + d[b * 3]) * 0.5) + (sx - mx) / e[0],
      ((d[a * 3 + 1] + d[b * 3 + 1]) * 0.5) + (sy - my) / e[1],
      ((d[a * 3 + 2] + d[b * 3 + 2]) * 0.5) + (sz - mz) / e[2],
    );
    nuv.push(Math.round((uv[a * 2] + uv[b * 2]) * 0.5), Math.round((uv[a * 2 + 1] + uv[b * 2 + 1]) * 0.5));
    nz.push(z[a]);
    return id;
  };
  const newIdx = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    const ab = getMid(a, b), bc = getMid(b, c), ca = getMid(c, a);
    newIdx.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  arrays['p:ojo:r'] = new Uint16Array(nr);
  arrays['p:ojo:w'] = new Float32Array(nw);
  arrays['p:ojo:d'] = new Float32Array(nd);
  arrays['p:ojo:uv'] = new Uint16Array(nuv);
  arrays['p:ojo:z'] = new Uint8Array(nz);
  arrays['p:ojo:i'] = new Uint16Array(newIdx);
  // LOD mantiene el ojo ligero original (índice 0..nv-1 sigue intacto)
  console.log(`✓ ojo subdividido: ${nv} -> ${nr.length / 3} vértices, ${idx.length / 3} -> ${newIdx.length / 3} triángulos`);
}

// --- 2. Caída y vuelo natural del faldón del abrigo (`abrigo`) -------------------------------
{
  const r = arrays['p:abrigo:r'], w = arrays['p:abrigo:w'], d = arrays['p:abrigo:d'], z = arrays['p:abrigo:z'];
  const info = J.partes.abrigo;
  const e = [0, 1, 2].map(j => { const s = info.esc?.[j]; return s && s[2] ? Math.abs(P[s[0] * 3 + j] - P[s[1] * 3 + j]) / s[2] : 0.1045; });
  const nv = r.length / 3;
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let tocados = 0;
  for (let v = 0; v < nv; v++) {
    if (z[v] !== 0) continue;
    let x = d[v * 3] * e[0], y = d[v * 3 + 1] * e[1], l = d[v * 3 + 2] * e[2];
    for (let k = 0; k < 3; k++) { const a = r[v * 3 + k], g = w[v * 3 + k]; x += P[a * 3] * g; y += P[a * 3 + 1] * g; l += P[a * 3 + 2] * g; }
    // Solo en el faldón inferior del abrigo (por debajo de la cadera)
    const f = smooth(0.95, 0.56, y);
    if (f < 0.005) continue;
    const ang = Math.atan2(x, l);
    // Vuelo acampanado suave + pliegues orgánicos + ligera apertura delantera sobre las rodillas
    const flare = 0.022 * f + 0.012 * f * f;
    const pleat = (0.008 * Math.sin(ang * 6 + 0.5) + 0.005 * Math.sin(ang * 11 + 1.9)) * f;
    const frontPart = l > 0.04 ? Math.sign(x || 1) * 0.016 * f * Math.exp(-((x / 0.09) ** 2)) : 0;
    const rad = Math.hypot(x, l) || 1;
    const push = flare + pleat;
    d[v * 3] += (x / rad * push + frontPart) / e[0];
    d[v * 3 + 2] += (l / rad * push) / e[2];
    tocados++;
  }
  console.log(`✓ abrigo faldón refinado (${tocados} vértices)`);
}

// --- 3. Metadatos calibrados para texturas mejoradas -----------------------------------------
J.partes.bota.media = { '0': [0.2159, 0.2159, 0.2159] };
J.partes.zapatilla.media = { '0': [0.2159, 0.2159, 0.2159] };
J.partes.abrigo.lamina = 'ropa_abrigo';
if (existsSync(PIELES_JSON)) {
  const pieles = JSON.parse(readFileSync(PIELES_JSON, 'utf8'));
  Object.assign(J.pieles, pieles);
  unlinkSync(PIELES_JSON);
  console.log('✓ pieles calibradas desde .pieles.json');
}
J.mejora = 1;

// Reempaquetar gente.bin (idéntico formato binario al de scripts/recursos/gente.mjs)
const salida = [], dir = {};
let n = 0;
for (const [k, a] of Object.entries(arrays)) {
  const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength);
  const pad = -b.length & 7;
  dir[k] = [n, a.constructor.name.replace(/Array$/, ''), a.length];
  salida.push(b, Buffer.alloc(pad));
  n += b.length + pad;
}
J.dir = dir;
let cab = Buffer.from(JSON.stringify(J));
cab = Buffer.concat([cab, Buffer.alloc(-(cab.length + 4) & 7, 32)]);
const lenBuf = Buffer.alloc(4);
lenBuf.writeUInt32LE(cab.length);
const todo = Buffer.concat([lenBuf, cab, ...salida]);
const gz = gzipSync(todo, { level: 9 });
writeFileSync(OUT_BIN, gz);
console.log(`✓ ${OUT_BIN} guardado (${(gz.length / 1024).toFixed(1)} KB comprimido)`);
