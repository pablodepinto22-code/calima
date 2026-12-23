// Página del horno: modela vegetación y fachadas en 3D y las convierte en texturas y mallas ligeras.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Tree } from '@dgreenheck/ez-tree';

const R = new T.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping;
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cargar = u => new Promise((ok, mal) => new T.TextureLoader().load(u, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, mal));
const SRGB = 'vec3 sale(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); }';

// Dibuja `escena` con sobremuestreo y devuelve píxeles RGBA de w x h
function foto(escena, cam, w, h, ss = 3) {
  R.setSize(w * ss, h * ss, false); R.setClearColor(0, 0); R.clear(); R.render(escena, cam);
  const g = R.getContext(), a = new Uint8Array(w * h * ss * ss * 4), o = new Float32Array(w * h * 4); g.readPixels(0, 0, w * ss, h * ss, g.RGBA, g.UNSIGNED_BYTE, a);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, v = 0, b = 0, al = 0; const k = ((h - 1 - y) * w + x) * 4;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const q = ((y * ss + j) * w * ss + x * ss + i) * 4, m = a[q + 3] / 255; r += a[q] * m; v += a[q + 1] * m; b += a[q + 2] * m; al += m; }
    if (al) { o[k] = r / al; o[k + 1] = v / al; o[k + 2] = b / al; } o[k + 3] = al / ss / ss * 255;
  }
  return o;
}
// Extiende el color bajo la transparencia para que los niveles de detalle no saquen halos
function dilatar(d, w, h, n = 24) {
  let lleno = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) lleno[i] = d[i * 4 + 3] > 12 ? 1 : 0;
  for (let k = 0; k < n; k++) { const s = lleno.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (lleno[i]) continue; let r = 0, g = 0, b = 0, c = 0; for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + e; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (lleno[j]) { r += d[j * 4]; g += d[j * 4 + 1]; b += d[j * 4 + 2]; c++; } } if (c) { d[i * 4] = r / c; d[i * 4 + 1] = g / c; d[i * 4 + 2] = b / c; s[i] = 1; } } lleno = s; }
  return d;
}
class Atlas {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Float32Array(w * h * 4); }
  poner(px, x, y, w, h) { for (let j = 0; j < h; j++) this.d.set(px.subarray(j * w * 4, (j + 1) * w * 4), ((y + j) * this.w + x) * 4); }
  bytes() { return b64(Uint8Array.from(this.d, v => Math.max(0, Math.min(255, Math.round(v))))); }
}
function b64(u) { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }

// --- Árboles ---------------------------------------------------------------
// hoja: cuadrante del atlas de hojas [u0, v0]; alto en metros
const pino = (semilla, inicio, largo, ang) => ({
  seed: semilla, type: 'evergreen', bark: { type: 'pine', tint: 16777215, flatShading: false, textured: false, textureScale: { x: 1, y: 1 } },
  branch: { levels: 1, angle: { 1: ang, 2: 16, 3: 60 }, children: { 0: 46, 1: 3, 2: 5 }, force: { direction: { x: 0, y: 1, z: 0 }, strength: .012 }, gnarliness: { 0: .045, 1: .10, 2: 0, 3: 0 }, length: { 0: 52, 1: largo, 2: 14, 3: 1 }, radius: { 0: .95, 1: .34, 2: .7, 3: .7 }, sections: { 0: 9, 1: 4, 2: 8, 3: 6 }, segments: { 0: 7, 1: 3, 2: 4, 3: 3 }, start: { 1: inicio, 2: .14, 3: .3 }, taper: { 0: .72, 1: .7, 2: .7, 3: .7 }, twist: { 0: 0, 1: 0, 2: 0, 3: 0 } },
  leaves: { type: 'pine', billboard: 'double', angle: 34, count: 15, start: .22, size: 3.0, sizeVariance: .35, tint: 16777215, alphaTest: .3 }, trellis: { enabled: false },
});
const frondoso = (semilla, hijos, largo, tam, cuenta) => ({
  seed: semilla, type: 'deciduous', bark: { type: 'oak', tint: 16777215, flatShading: false, textured: false, textureScale: { x: 1, y: 4 } },
  branch: { levels: 2, angle: { 1: 52, 2: 50, 3: 32 }, children: { 0: hijos, 1: 5, 2: 3 }, force: { direction: { x: 0, y: 1, z: 0 }, strength: .01 }, gnarliness: { 0: .06, 1: .12, 2: .18, 3: .09 }, length: { 0: largo, 1: 19, 2: 12, 3: 7 }, radius: { 0: 1.4, 1: .7, 2: .6, 3: 1 }, sections: { 0: 6, 1: 4, 2: 3, 3: 1 }, segments: { 0: 7, 1: 4, 2: 3, 3: 3 }, start: { 1: .30, 2: .18, 3: .12 }, taper: { 0: .72, 1: .6, 2: .7, 3: .75 }, twist: { 0: .2, 1: .3, 2: 0, 3: 0 } },
  leaves: { type: 'oak', billboard: 'double', angle: 46, count: cuenta, start: .1, size: tam, sizeVariance: .5, tint: 16777215, alphaTest: .5 }, trellis: { enabled: false },
});
const ESPECIES = [
  { id: 'pinoA', hoja: 0, corteza: 0, alto: 17, op: pino(4117, .36, 17, 84) }, { id: 'pinoB', hoja: 0, corteza: 0, alto: 14, op: pino(9031, .28, 20, 76) },
  { id: 'laurelA', hoja: 1, corteza: 1, alto: 10.5, op: frondoso(3121, 8, 30, 7.4, 13) }, { id: 'laurelB', hoja: 2, corteza: 1, alto: 9, op: frondoso(771, 9, 25, 7.0, 13) },
  { id: 'mata', hoja: 1, corteza: 1, alto: 2.6, op: (o => { o.branch.start[1] = .02; o.branch.radius = { 0: .4, 1: .2, 2: .15, 3: .1 }; o.branch.length = { 0: 7, 1: 13, 2: 8, 3: 1 }; o.branch.children = { 0: 9, 1: 3, 2: 0 }; o.leaves.size = 6.4; o.leaves.count = 9; return o; })(frondoso(58, 9, 8, 6.2, 9)) },
];
const NW = 256, NH = 384, VISTAS = 8;

async function hojas(rutas) {
  // Cuatro cuadrantes: pino, laurel, encina y fronda de palmera
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), F = ['none', 'none', 'none'];
  for (let i = 0; i < 3; i++) { const im = new Image(); im.src = rutas[i]; await im.decode(); g.filter = F[i]; g.drawImage(im, 0, 0, im.width, im.height, i % 2 * 512 + 3, (i >> 1) * 512 + 3, 506, 506); }
  const d = g.getImageData(0, 0, 1024, 1024), o = Float32Array.from(d.data);
  // Verdes de monte canario: menos saturados y más oscuros que las fotos de estudio
  const TONO = [[.72, .86, .80], [.80, .86, .70], [.86, .80, .62]];
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) { const q = (y >> 9) * 2 + (x >> 9), k = (y * 1024 + x) * 4; if (q > 2) continue; const L = o[k] * .3 + o[k + 1] * .59 + o[k + 2] * .11; for (let j = 0; j < 3; j++) o[k + j] = (L + (o[k + j] - L) * .72) * TONO[q][j]; }
  return o;
}
function fronda() { // hoja de palmera: raquis con foliolos caídos
  const p = [], c = [], idx = [], r = azar(5); const v = (x, y, z, k) => { p.push(x, y, z); c.push(k[0], k[1], k[2]); return p.length / 3 - 1; };
  for (let i = 0; i < 74; i++) for (const s of [-1, 1]) {
    const f = .06 + i / 74 * .93, x = f * 2, l = .46 * Math.sin(Math.min(1, f * 1.15 + .12) * Math.PI) ** .55 * (.85 + r() * .25), a = (1.05 - f * .55) + (r() - .5) * .16, w = .012, ex = x + Math.cos(a) * l, ey = s * Math.sin(a) * l, t = .75 + r() * .5, seca = r() < .06, col = seca ? [.30, .22, .09] : [.085 * t, .135 * t, .038 * t], o = [col[0] * 1.6, col[1] * 1.45, col[2] * 1.3];
    const A = v(x, s * .008, i * .001, col), B = v(x + w * 1.8, s * .008, i * .001, col), C = v((x + ex) / 2 + w, (ey) * .55, i * .001, col), D = v(ex, ey, i * .001, o); idx.push(A, B, C, A, C, D);
  }
  for (let i = 0; i < 20; i++) { const a = i / 20 * 2, b = (i + 1) / 20 * 2, w = .022 * (1 - i / 22), k = [.20, .19, .07], A = v(a, -w, .2, k), B = v(b, -w, .2, k), C = v(b, w, .2, k), D = v(a, w, .2, k); idx.push(A, B, C, A, C, D); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx);
  const e = new T.Scene(); e.add(new T.Mesh(g, new T.ShaderMaterial({ side: 2, vertexColors: true, vertexShader: 'varying vec3 c; void main(){ c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 c; ${SRGB} void main(){ gl_FragColor = vec4(sale(c), 1.); }` })));
  return foto(e, new T.OrthographicCamera(-.02, 2.02, .5, -.5, -5, 5), 512, 512, 4);
}

function arbol(E) {
  const t = new Tree(); t.options.copy ? t.options.copy(E.op) : Object.assign(t.options, E.op); t.generate();
  const sacar = m => { const g = m.geometry; return { p: Float32Array.from(g.attributes.position.array), n: Float32Array.from(g.attributes.normal.array), uv: Float32Array.from(g.attributes.uv.array), i: Uint32Array.from(g.index.array) }; };
  const B = sacar(t.branchesMesh), L = sacar(t.leavesMesh); let alto = 0; for (let i = 1; i < L.p.length; i += 3) alto = Math.max(alto, L.p[i]); const k = E.alto / alto;
  for (const g of [B, L]) for (let i = 0; i < g.p.length; i++) g.p[i] *= k;
  // Centro y radio de la copa: de ahí salen las normales y la oclusión de las hojas
  const c = [0, 0, 0]; let y0 = 99, y1 = 0; for (let i = 0; i < L.p.length; i += 3) { for (let q = 0; q < 3; q++) c[q] += L.p[i + q]; y0 = Math.min(y0, L.p[i + 1]); y1 = Math.max(y1, L.p[i + 1]); } for (let q = 0; q < 3; q++) c[q] /= L.p.length / 3; let rad = 0; const ds = []; for (let i = 0; i < L.p.length; i += 3) ds.push(Math.hypot(L.p[i] - c[0], L.p[i + 2] - c[2])); ds.sort((a, b) => a - b); rad = ds[Math.floor(ds.length * .97)];
  const alt = (y1 - y0) / 2; L.o = new Float32Array(L.p.length / 3); B.o = new Float32Array(B.p.length / 3);
  const cono = E.hoja === 0;
  for (let i = 0; i < L.p.length; i += 3) {
    const f = Math.min(1, Math.max(0, (L.p[i + 1] - y0) / (y1 - y0))), R0 = cono ? rad * (1.05 - .8 * f) : rad * Math.sqrt(Math.max(.05, 1 - (f * 2 - 1) ** 2)) * 1.05;
    const dx = (L.p[i] - c[0]), dz = (L.p[i + 2] - c[2]), h = Math.hypot(dx, dz) / R0, dy = (L.p[i + 1] - (cono ? L.p[i + 1] - rad * .35 : c[1])) / alt, e = [dx / rad, dy * .9 + .12, dz / rad], l = Math.hypot(...e) || 1; for (let q = 0; q < 3; q++) L.n[i + q] = e[q] / l;
    L.o[i / 3] = Math.min(1, (.30 + .70 * Math.min(1, h) ** 1.4) * (.62 + .38 * f));
    const u = L.uv[i / 3 * 2], v = L.uv[i / 3 * 2 + 1]; L.uv[i / 3 * 2] = (E.hoja % 2) * .5 + .003 + u * .494; L.uv[i / 3 * 2 + 1] = 1 - ((E.hoja >> 1) * .5 + .003 + (1 - v) * .494);
  }
  for (let i = 0; i < B.o.length; i++) { const y = B.p[i * 3 + 1]; B.o[i] = y < y0 ? .95 : Math.max(.35, .8 - .5 * Math.min(1, (y - y0) / 4)); }
  // La corteza se repite cada 1,6 m en altura
  for (let i = 0; i < B.o.length; i++) { B.uv[i * 2] *= E.corteza ? 2 : 2; B.uv[i * 2 + 1] = B.p[i * 3 + 1] / 1.6; }
  return { id: E.id, alto: E.alto, rad, base: y0, tronco: B, copa: L };
}
async function arboles(rHojas, rCorteza) {
  const px = await hojas(rHojas), fr = fronda(); for (let y = 0; y < 512; y++) px.set(fr.subarray(y * 512 * 4, (y + 1) * 512 * 4), ((y + 512) * 1024 + 512) * 4);
  const aHojas = new Atlas(1024, 1024); aHojas.d = dilatar(px, 1024, 1024, 20);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; cv.getContext('2d').putImageData(new ImageData(Uint8ClampedArray.from(aHojas.d), 1024, 1024), 0, 0);
  // El lienzo premultiplica: la textura del horno se sube en crudo
  const tH = new T.DataTexture(Uint8Array.from(aHojas.d, v => Math.max(0, Math.min(255, v))), 1024, 1024); tH.flipY = false; tH.colorSpace = T.SRGBColorSpace; tH.generateMipmaps = true; tH.minFilter = T.LinearMipmapLinearFilter; tH.magFilter = T.LinearFilter; tH.needsUpdate = true;
  const tC = await Promise.all(rCorteza.map(cargar)); tC.forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
  const imp = new Atlas(NW * VISTAS, NH * ESPECIES.length), salida = [];
  for (const [f, E] of ESPECIES.entries()) {
    const A = arbol(E), e = new T.Scene(), geo = g => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(g.p, 3)); b.setAttribute('uv', new T.BufferAttribute(g.uv, 2)); b.setAttribute('o', new T.BufferAttribute(g.o, 1)); b.setIndex(new T.BufferAttribute(g.i, 1)); return b; };
    const mat = (map, corte, inv) => new T.ShaderMaterial({ side: 2, uniforms: { map: { value: map } }, vertexShader: 'attribute float o; varying vec2 u; varying float q; void main(){ u = uv; q = o; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `uniform sampler2D map; varying vec2 u; varying float q; ${SRGB} void main(){ vec4 c = texture2D(map, ${inv ? 'vec2(u.x, 1. - u.y)' : 'u'}); if (c.a < ${corte}) discard; gl_FragColor = vec4(sale(c.rgb * q), 1.); }` });
    const mesh = [new T.Mesh(geo(A.tronco), mat(tC[E.corteza], '.0', false)), new T.Mesh(geo(A.copa), mat(tH, '.34', true))]; const g = new T.Group(); g.add(...mesh); e.add(g);
    let ancho = 0; for (let i = 0; i < A.copa.p.length; i += 3) ancho = Math.max(ancho, Math.hypot(A.copa.p[i], A.copa.p[i + 2])); const H = E.alto * 1.02, W = Math.min(ancho, H * .52);
    for (let k = 0; k < VISTAS; k++) { g.rotation.y = -k / VISTAS * Math.PI * 2; imp.poner(dilatar(foto(e, new T.OrthographicCamera(-W, W, H, 0, -40, 40), NW, NH, 3), NW, NH, 16), k * NW, f * NH, NW, NH); }
    salida.push({ id: A.id, alto: H, medio: W, base: A.base, corteza: E.corteza, tris: [A.tronco.i.length / 3, A.copa.i.length / 3], tronco: pasa(A.tronco), copa: pasa(A.copa) });
  }
  return { hojas: aHojas.bytes(), impostores: imp.bytes(), tam: [imp.w, imp.h], arboles: salida };
}
const pasa = g => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, b64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength))]));

// --- Hierba, helechos y arbustos escaneados ---------------------------------
async function matas(lista) {
  const W = 256, C = 4, F = Math.ceil(lista.length / C), at = new Atlas(W * C, W * F), info = [];
  for (const [k, { url, cual, alfa, tono, rep = 1, ancho = .9 }] of lista.entries()) {
    const gl = await new GLTFLoader().loadAsync(url), nodos = []; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => o.isMesh && nodos.push(o)); const ms = cual === null ? nodos : cual.map(i => nodos[i % nodos.length]);
    const e = new T.Scene(), g = new T.Group(); e.add(g); let n = 0; const az = azar(k * 31 + 7);
    for (const m of Array.from({ length: Math.max(ms.length, rep) }, (_, i) => ms[i % ms.length])) {
      const q = new T.Mesh(m.geometry, new T.ShaderMaterial({ side: 2, uniforms: { map: { value: m.material.map } }, vertexShader: 'varying vec2 u; varying vec3 n; varying float h; void main(){ u = uv; n = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position,1.); h = p.y; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `uniform sampler2D map; varying vec2 u; varying vec3 n; varying float h; ${SRGB} void main(){ vec4 c = texture2D(map, u); ${alfa ? `if (max(c.r, max(c.g, c.b)) < ${alfa}) discard;` : ''} vec3 N = gl_FrontFacing ? n : -n; float l = .62 + .38 * max(N.y, 0.) ; gl_FragColor = vec4(sale(c.rgb * vec3(${tono}) * l * smoothstep(-.05, .16, h) ), 1.); }` }));
      const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()); q.applyMatrix4(m.matrixWorld); q.position.x -= c.x; q.position.z -= c.z; if (rep > 1) { const h = az() - .5; q.rotation.y = az() * 6.28; q.position.x += h * ancho; q.position.z += (az() - .5) * .3; q.scale.multiplyScalar((.75 + az() * .5) * (1.1 - Math.abs(h) * .7)); } n++; g.add(q);
    }
    g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), s = b.getSize(new T.Vector3()), m = Math.max(s.x, s.y) * 1.02, cx = (b.min.x + b.max.x) / 2;
    at.poner(dilatar(foto(e, new T.OrthographicCamera(cx - m / 2, cx + m / 2, m, 0, -20, 20), W, W, 4), W, W, 16), k % C * W, Math.floor(k / C) * W, W, W); info.push({ m: +m.toFixed(2), piezas: nodos.length, tris: nodos.reduce((a, o) => a + (o.geometry.index?.count || 0) / 3, 0) });
  }
  return { px: at.bytes(), tam: [at.w, at.h], info };
}
Object.assign(globalThis, { T, R, foto, Atlas, dilatar, b64, azar, cargar, SRGB, arboles, matas, listo: true });
