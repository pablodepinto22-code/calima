// Página del horno: modela matas, palmas y fachadas en 3D y las convierte en texturas y mallas ligeras.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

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

// Guarda la fronda como RGBA de 512 x 512
const palma = () => { const a = new Atlas(512, 512); a.d = dilatar(fronda(), 512, 512, 20); return a.bytes(); };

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
Object.assign(globalThis, { T, R, foto, Atlas, dilatar, b64, azar, cargar, SRGB, palma, matas, listo: true });
