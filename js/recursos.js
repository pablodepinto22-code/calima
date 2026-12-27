// Descarga y prepara texturas fotográficas, coches y árboles. Las licencias están en CREDITOS.md.
import { BufferAttribute, BufferGeometry, ClampToEdgeWrapping, CompressedTexture, RGBA_ASTC_5x5_Format, RGBA_ASTC_6x6_Format, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture } from './three.min.js';
import { filtrar } from './filtro.js';
import { indices, prepararMallas, vertices } from './mallas.js';
import { DIBUJO } from './estilo.js';
import { neutra, pintar, pintarCielo, recortar } from './dibujo.js';

const COMUNES = ['asfalto', 'asfalto2', 'hormigon', 'revoco', 'tejas', 'acera'];
const SUELTAS = { pino: 'tex/pino_c.jpg', palma: 'tex/palma_c.jpg', fachadas_c: 'tex/fachadas_c.webp', fachadas_n: 'tex/fachadas_n.jpg', hoja: 'plantas/palma_hoja.webp', matas: 'plantas/matas.webp' };
const SUELO = ['hierba', 'bosque', 'roca', 'grava'], PREFIJO = { pinar: '', niebla: 'niebla_', malpais: 'malpais_' }; // de quién son los suelos y los árboles

export async function bajar(ruta) {
  if (globalThis.calimaRecurso) return globalThis.calimaRecurso(ruta);
  const r = await fetch(new URL('../recursos/' + ruta, import.meta.url)).catch(() => null);
  if (!r || !r.ok) throw new Error('No se pudo cargar ' + ruta);
  return r;
}
// Las gráficas de móvil leen ASTC sin descomprimirlo: ocupa unas ocho veces menos y mueve menos memoria en cada imagen. Donde no lo hay, JPG
let comprimidas = false;
export const usarComprimidas = v => { comprimidas = v; };
async function comprimida(ruta, reduce) {
  const { info, b, base } = leerBinario(await (await bajar('astc/' + ruta.replace(/\.\w+$/, '.astc'))).arrayBuffer());
  return { astc: (reduce ? info.niveles.slice(1) : info.niveles).map(([width, height, d, n]) => ({ width, height, data: new Uint8Array(b, base + d, n) })), formato: info.b === 5 ? RGBA_ASTC_5x5_Format : RGBA_ASTC_6x6_Format };
}
async function imagen(ruta, reduce) {
  if (comprimidas && !DIBUJO) try { return await comprimida(ruta, reduce); } catch { /* falta esa versión: se usa la fotografía */ }
  const b = await (await bajar(ruta)).blob();
  try {
    const op = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    if (!reduce) return { im: await createImageBitmap(b, op), volteada: true };
    const a = await createImageBitmap(b);
    const resizeWidth = a.width / 2, resizeHeight = a.height / 2; a.close();
    const im = await createImageBitmap(b, { ...op, resizeWidth, resizeHeight, resizeQuality: 'high' });
    return { im, volteada: true };
  } catch {
    const im = new Image(); im.src = URL.createObjectURL(b);
    try { await im.decode(); return { im, volteada: false }; }
    finally { URL.revokeObjectURL(im.src); }
  }
}
function textura({ im, volteada, astc, formato }, { srgb = true, repetir = true, aniso = 4 } = {}) {
  const t = astc ? new CompressedTexture(astc, astc[0].width, astc[0].height, formato) : new Texture(im); t.flipY = !astc && !volteada; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.wrapS = repetir ? RepeatWrapping : ClampToEdgeWrapping; t.wrapT = repetir === true ? RepeatWrapping : ClampToEdgeWrapping;
  t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true;
  return filtrar(t, aniso);
}
export function leerBinario(b) {
  const n = new DataView(b).getUint32(0, true);
  return { info: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, base: 4 + n };
}
// Pieza empaquetada -> listas planas. Los coches van comprimidos: cada trozo es [posición, longitud] y la oclusión viaja en la cuarta cifra de la posición
export function pieza(bin, d, escala, bits = 16) {
  if (Array.isArray(d.p)) return desplegar(bin, d, escala);
  const { b, base } = bin, P = new Int16Array(b, base + d.p, d.nv * 4), N = bits === 16 ? new Int16Array(b, base + d.n, d.nv * 4) : new Int8Array(b, base + d.n, d.nv * 4), kn = bits === 16 ? 32767 : 127;
  const p = new Float32Array(d.nv * 3), n = new Float32Array(d.nv * 3), k = escala / 32767;
  for (let i = 0; i < d.nv; i++) for (let q = 0; q < 3; q++) { p[i * 3 + q] = P[i * 4 + q] * k; n[i * 3 + q] = N[i * 4 + q] / kn; }
  return { p, n, o: new Uint8Array(b, base + d.o, d.nv), i: new Uint16Array(b, base + d.i, d.ni), uv: d.uv !== undefined ? new Float32Array(b, base + d.uv, d.nv * 2) : null };
}
function desplegar({ b, base }, d, escala) {
  const P = vertices(b, base, d.p, d.nv), N = vertices(b, base, d.n, d.nv), p = new Float32Array(d.nv * 3), n = new Float32Array(d.nv * 3), o = new Uint8Array(d.nv), k = escala / 32767;
  for (let i = 0; i < d.nv; i++) { for (let q = 0; q < 3; q++) { p[i * 3 + q] = P[i * 4 + q] * k; n[i * 3 + q] = N[i * 4 + q] / 32767; } o[i] = P[i * 4 + 3]; }
  return { p, n, o, i: indices(b, base, d.i, d.ni), uv: null };
}
export function aGeometria(q) {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(q.p, 3)); g.setAttribute('normal', new BufferAttribute(q.n, 3));
  g.setAttribute('aO', new BufferAttribute(q.o, 1, true)); if (q.uv) g.setAttribute('uv', new BufferAttribute(q.uv, 2)); g.setIndex(new BufferAttribute(q.i, 1)); g.computeBoundingSphere();
  return g;
}

// Reparte el avance entre varias descargas
function tanda(avance) { const l = []; let hechas = 0; return { mas(p) { l.push(p.then(() => avance(++hechas / l.length))); }, fin: () => Promise.all(l) }; }
// En el aspecto dibujado no se descarga ninguna fotografía de suelo o pared
async function silueta(ruta, op) { const im = await createImageBitmap(await (await bajar(ruta)).blob()); try { return recortar(im, op); } finally { im.close(); } }
const par = (T, k, archivo, reducidas) => DIBUJO ? [Promise.resolve().then(() => { T[k] = { c: pintar(archivo), n: neutra(k === 'roca' ? .9 : .85) }; })] : ['c', 'n'].map(c => imagen(`tex/${archivo}_${c}.jpg`, reducidas).then(i => { (T[k] ||= {})[c] = textura(i, { srgb: c === 'c', aniso: (k.startsWith('asfalto') ? 8 : 4) / (c === 'c' ? 1 : 2) }); }));

// Lo que comparten todos los circuitos
export async function cargarComunes(avance = () => {}, { reducidas = false } = {}) {
  const T = {}, B = {}, L = tanda(avance);
  for (const k of COMUNES) par(T, k, k, reducidas).forEach(L.mas);
  for (const [k, r] of Object.entries(SUELTAS)) L.mas(DIBUJO && !k.startsWith('fachadas') ? (k === 'pino' || k === 'palma' ? Promise.resolve(pintar(k)) : silueta(r, { lado: k === 'matas' ? 1024 : 512, engorda: .8, viveza: 1.6 })).then(t => { T[k] = t; }) : imagen(r, false).then(i => { T[k] = textura(i, { srgb: k !== 'fachadas_n', repetir: k === 'pino' || k === 'palma' }); }));
  for (const [k, r] of [['rueda', 'coches/rueda.bin'], ['rocas', 'plantas/rocas.bin']]) L.mas(bajar(r).then(x => x.arrayBuffer()).then(b => { B[k] = leerBinario(b); }));
  await L.fin(); return { T, B };
}
// Suelos, árboles y cielo de un circuito. `liberar` los saca de la memoria gráfica
export const cargarCielo = c => DIBUJO ? Promise.resolve(pintarCielo(c)) : imagen(`tex/${c === 'cielo_calima' ? 'cielo_bruma' : c}.jpg`, false).then(i => textura(i, { repetir: 'x' })); // la calima es la foto nublada, teñida por su ambiente
export async function cargarPaisaje(paisaje, cielo, avance = () => {}, { reducidas = false } = {}) {
  const T = {}, B = {}, L = tanda(avance);
  for (const k of SUELO) par(T, k, PREFIJO[paisaje] + k, reducidas).forEach(L.mas);
  L.mas(cargarCielo(cielo).then(c => { T.cielo = c; }));
  for (const k of ['laminas', 'ramas']) L.mas(DIBUJO ? silueta(`plantas/${paisaje}_${k}.webp`, { lado: reducidas ? 768 : 1024 }).then(t => { T[k] = t; }) : imagen(`plantas/${paisaje}_${k}.webp`, reducidas).then(i => { T[k] = textura(i, { repetir: false }); }));
  L.mas(bajar(`plantas/${paisaje}.bin`).then(x => x.arrayBuffer()).then(b => { B.arboles = leerBinario(b); }));
  await L.fin(); return { T, B, cielo, liberar() { for (const t of Object.values(T)) for (const x of t.isTexture ? [t] : Object.values(t)) { if (x.isDataTexture) continue; x.dispose(); x.image?.close?.(); } } };
}
const coches = new Map();
export function cargarCoche(id) {
  if (!coches.has(id)) { const p = Promise.all([bajar(`coches/${id}.bin`).then(x => x.arrayBuffer()), prepararMallas()]).then(([b]) => leerBinario(b)); p.catch(() => coches.delete(id)); coches.set(id, p); }
  return coches.get(id);
}

// Capas comunes de alta frecuencia. Solo se piden si el dispositivo las va a usar.
export async function cargarDetalle(reducidas, avance = () => {}) {
  const rutas = {
    uArido: 'detalle/arido.jpg', uPoro: 'detalle/poro.jpg',
    uFisuras: 'detalle/fisuras.jpg', uLaca: 'detalle/laca.jpg',
  };
  const mapas = {};
  // Limita el pico de memoria al decodificar un solo mapa de 2K a la vez.
  try {
    for (const [k, ruta] of Object.entries(rutas)) {
      mapas[k] = textura(await imagen(ruta, reducidas), { srgb: false, aniso: k === 'uFisuras' ? 4 : 2 });
      avance(Object.keys(mapas).length / Object.keys(rutas).length);
    }
    return mapas;
  } catch (error) {
    for (const m of Object.values(mapas)) m.image.close?.();
    throw error;
  }
}
