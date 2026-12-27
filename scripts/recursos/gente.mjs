// node gente.mjs carpeta_de_gente.py ruta_de_meshoptimizer : aligera las piezas, hace la versión de lejos y lo empaqueta todo en recursos/gente
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
const [, , DE, MO] = process.argv, { MeshoptSimplifier: S } = await import(pathToFileURL(MO + '/meshopt_simplifier.js')); await S.ready;
const J = JSON.parse(readFileSync(DE + '/gente.json')), B = readFileSync(DE + '/gente.crudo'), TIPO = { int16: Int16Array, uint16: Uint16Array, uint8: Uint8Array, uint32: Uint32Array, float32: Float32Array };
const lee = k => { const [d, t, n] = J.salida[k], T = TIPO[t], l = n.reduce((a, b) => a * b, 1); return new T(B.buffer.slice(B.byteOffset + d, B.byteOffset + d + l * T.BYTES_PER_ELEMENT)); };
const media = lee('c:media'), P0 = k => [media[k * 3] * J.paso, media[k * 3 + 1] * J.paso, media[k * 3 + 2] * J.paso], K = {}, salida = [], dir = {}; let n = 0;
const echa = (k, a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), relleno = -b.length & 7; dir[k] = [n, a.constructor.name.replace(/Array$/, ''), a.length]; salida.push(b, Buffer.alloc(relleno)); n += b.length + relleno; };
for (const k of Object.keys(J.salida)) if (!k.startsWith('p:')) echa(k, lee(k));
for (const [q, info] of Object.entries(J.partes)) {
  const r = lee(`p:${q}:r`), w = lee(`p:${q}:w`), d = lee(`p:${q}:d`), uv = lee(`p:${q}:uv`), z = lee(`p:${q}:z`), nv = r.length / 3, pos = new Float32Array(nv * 3); let idx = lee(`p:${q}:i`);
  const e = [0, 1, 2].map(j => { const s = info.esc?.[j]; return s && s[2] ? Math.abs(P0(s[0])[j] - P0(s[1])[j]) / s[2] : .1; });
  for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = d[i * 3 + j] * e[j]; for (let c = 0; c < 3; c++) pos[i * 3 + j] += P0(r[i * 3 + c])[j] * w[i * 3 + c]; }
  const at = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { at[i * 3] = uv[i * 2] / 65535; at[i * 3 + 1] = uv[i * 2 + 1] / 65535; at[i * 3 + 2] = z[i]; }
  const menos = (ix, k, err) => k >= 1 ? ix : S.simplifyWithAttributes(ix, pos, 3, at, 3, [1, 1, 1], null, Math.floor(ix.length * k / 3) * 3, err, ['Permissive'])[0];
  idx = menos(idx, info.reduce ?? 1, .02); const lod = menos(idx, q.startsWith('piel:') ? .30 : q === 'ojo' || q.startsWith('pestana') ? .5 : .42, .06);
  // solo los vértices que se usan, en el orden en que aparecen
  const M = new Map(), nuevo = ix => Uint16Array.from(ix, v => { if (!M.has(v)) M.set(v, M.size); return M.get(v); }), i0 = nuevo(idx), i1 = nuevo(lod), L = [...M.keys()], toma = (a, c) => { const o = new a.constructor(L.length * c); L.forEach((v, i) => { for (let j = 0; j < c; j++) o[i * c + j] = a[v * c + j]; }); return o; };
  if (L.length > 65535) throw new Error(q);
  echa(`p:${q}:r`, toma(r, 3)); echa(`p:${q}:w`, toma(w, 3)); if (!q.startsWith('piel:')) echa(`p:${q}:d`, toma(d, 3)); echa(`p:${q}:uv`, toma(uv, 2)); echa(`p:${q}:z`, toma(z, 1)); echa(`p:${q}:i`, i0); echa(`p:${q}:l`, i1);
  K[q] = [L.length, i0.length / 3, i1.length / 3];
}
delete J.salida; J.dir = dir; for (const p of Object.values(J.partes)) delete p.reduce;
let cab = Buffer.from(JSON.stringify(J)); cab = Buffer.concat([cab, Buffer.alloc(-(cab.length + 4) & 7, 32)]); const l = Buffer.alloc(4); l.writeUInt32LE(cab.length); const todo = Buffer.concat([l, cab, ...salida]), S0 = new URL('../../recursos/gente/', import.meta.url); mkdirSync(S0, { recursive: true }); writeFileSync(new URL('gente.bin', S0), gzipSync(todo, { level: 9 }));
for (const f of readdirSync(DE)) if (/\.(webp|png)$/.test(f)) copyFileSync(`${DE}/${f}`, new URL(f, S0)); console.log(K, todo.length);
