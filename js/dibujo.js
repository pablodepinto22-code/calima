// Texturas del aspecto dibujado: se pintan aquí mismo, sin fotografías. Colores planos, dos o tres tonos y bordes limpios.
import { CanvasTexture, ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace } from './three.min.js';
import { filtrar } from './filtro.js';
import { azar } from './ruido.js';

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: false })]; };
const tono = (c, k) => `rgb(${c.map(v => Math.round(Math.min(255, v * k))).join()})`;
function aTextura(c, { repetir = true, aniso = 4 } = {}) {
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = repetir ? RepeatWrapping : ClampToEdgeWrapping; t.wrapT = repetir === true ? RepeatWrapping : ClampToEdgeWrapping;
  t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return filtrar(t, aniso);
}

// Color de cada suelo y con qué trazo se pinta
const PINTA = {
  asfalto: [[104, 101, 106], 'manchas'], asfalto2: [[118, 114, 118], 'manchas'], hormigon: [[168, 163, 151], 'manchas'], revoco: [[212, 208, 200], 'liso'], tejas: [[205, 92, 54], 'tejas'], acera: [[158, 150, 156], 'manchas'],
  hierba: [[126, 164, 62], 'hierba'], bosque: [[122, 122, 58], 'hierba'], roca: [[158, 122, 98], 'facetas'], grava: [[186, 163, 130], 'cantos'],
  niebla_hierba: [[86, 150, 66], 'hierba'], niebla_bosque: [[78, 108, 48], 'hierba'], niebla_roca: [[106, 116, 106], 'facetas'], niebla_grava: [[134, 116, 94], 'cantos'],
  malpais_hierba: [[184, 130, 68], 'hierba'], malpais_bosque: [[92, 66, 66], 'cantos'], malpais_roca: [[92, 70, 76], 'facetas'], malpais_grava: [[150, 100, 76], 'cantos'],
  pino: [[128, 82, 54], 'corteza'], palma: [[168, 132, 92], 'corteza'],
};
const L = 512;
// Repite cada trazo en los bordes para que la textura case consigo misma
const casar = (x, y, r, pinta) => { for (const a of [-L, 0, L]) for (const b of [-L, 0, L]) if (x + a > -r && x + a < L + r && y + b > -r && y + b < L + r) pinta(x + a, y + b); };
const TRAZO = {
  liso(g, c, r) { for (let k = 0; k < 5; k++) mancha(g, tono(c, .97 + r() * .06), r() * L, r() * L, 50 + r() * 70, r); },
  manchas(g, c, r) {
    for (let k = 0; k < 9; k++) mancha(g, tono(c, k % 2 ? .955 : 1.045), r() * L, r() * L, 40 + r() * 80, r);
    for (let k = 0; k < 26; k++) { const x = r() * L, y = r() * L, w = 3 + r() * 5; casar(x, y, 12, (X, Y) => { g.fillStyle = tono(c, k % 3 ? .90 : 1.10); g.beginPath(); g.ellipse(X, Y, w, w * .55, r() * 3, 0, 7); g.fill(); }); }
  },
  // Manchas suaves, chinitas de dos tonos y grietas finas selladas con alquitrán
  asfalto(g, c, r) {
    TRAZO.manchas(g, c, r); for (let k = 0; k < 150; k++) { const x = r() * L, y = r() * L, w = 1.3 + r() * 1.9; casar(x, y, 6, (X, Y) => { g.fillStyle = tono(c, k % 5 < 3 ? .84 : 1.17); g.beginPath(); g.ellipse(X, Y, w, w * .7, 0, 0, 7); g.fill(); }); }
    g.lineCap = g.lineJoin = 'round'; for (let k = 0; k < 4; k++) { let a = r() * 6.28; const x = r() * L, y = r() * L, P = [[0, 0]]; for (let i = 0; i < 7; i++) { a += (r() - .5) * 1.5; const [u, v] = P.at(-1), l = 14 + r() * 20; P.push([u + Math.cos(a) * l, v + Math.sin(a) * l]); } const b = a + (r() < .5 ? 1 : -1), [u, v] = P[3], R = [[u, v], [u + Math.cos(b) * 24, v + Math.sin(b) * 24], [u + Math.cos(b + .5) * 42, v + Math.sin(b + .5) * 42]];
      casar(x, y, 250, (X, Y) => { for (const [w, t, o] of [[4.2, 1.07, 2], [3, .70, 0]]) { g.strokeStyle = tono(c, t); g.lineWidth = w; for (const Q of [P, R]) { g.beginPath(); Q.forEach(([p, q], i) => g[i ? 'lineTo' : 'moveTo'](X + p, Y + q + o)); g.stroke(); } } }); }
  },
  // Tres capas: manchas, matojos con su sombra y, encima, hojas sueltas y florecillas
  hierba(g, c, r) {
    for (let k = 0; k < 12; k++) mancha(g, tono(c, k % 2 ? .90 : 1.07), r() * L, r() * L, 45 + r() * 80, r);
    for (let k = 0; k < 16; k++) { const R = 15 + r() * 15, x = r() * L, y = r() * L, q = Array.from({ length: 9 }, () => .7 + r() * .5); casar(x, y, 50, (X, Y) => { for (const [d, t, e] of [[5, .72, 1.05], [0, .96, 1], [-4, 1.15, .62]]) { g.fillStyle = tono(c, t); g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832, w = R * e * (i % 2 ? .72 : 1.12 * q[i >> 1]); g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * w, Y + d + Math.sin(a) * w * .72); } g.fill(); } }); }
    g.lineCap = 'round'; for (let k = 0; k < 90; k++) { const x = r() * L, y = r() * L, h = 13 + r() * 15, i = (r() - .5) * 9, col = tono(c, k % 3 ? .78 : 1.22); casar(x, y, 40, (X, Y) => { g.strokeStyle = col; g.lineWidth = 4.5; g.beginPath(); for (const d of [-1, 0, 1]) { g.moveTo(X + d * 3, Y); g.lineTo(X + d * 9 + i, Y - h * (d ? .75 : 1)); } g.stroke(); }); }
  },
  facetas(g, c, r) { // losas de roca con una cara clara y otra oscura
    const N = 5, P = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) P.push([(i + .15 + r() * .7) / N * L, (j + .15 + r() * .7) / N * L, .84 + Math.floor(r() * 4) * .10]);
    const im = g.getImageData(0, 0, L, L), d = im.data; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { let a = 1e9, b = 1e9, q = null; for (const p of P) { let u = Math.abs(p[0] - x), v = Math.abs(p[1] - y); u = Math.min(u, L - u); v = Math.min(v, L - v); const e = u * u * .8 + v * v * 1.3; if (e < a) { b = a; a = e; q = p; } else if (e < b) b = e; } const w = Math.sqrt(b) - Math.sqrt(a), k = q[2] * (w < 5 ? .74 : w < 11 ? 1.10 : 1), o = (y * L + x) * 4; for (let n = 0; n < 3; n++) d[o + n] = c[n] * k; }
    g.putImageData(im, 0, 0);
    // Vetas y grietas: un trazo oscuro con su filo de luz debajo
    g.lineCap = g.lineJoin = 'round'; for (let k = 0; k < 26; k++) { const x = r() * L, y = r() * L, a = (r() - .5) * .9 + (k % 4 ? 0 : 1.3), n = 2 + Math.floor(r() * 3), P = [[0, 0]]; for (let i = 0; i < n; i++) { const b = a + (r() - .5) * 1.1, l = 9 + r() * 17; P.push([P[i][0] + Math.cos(b) * l, P[i][1] + Math.sin(b) * l]); } casar(x, y, 120, (X, Y) => { for (const [w, t, o] of [[3, 1.14, 2.6], [2.8, .66, 0]]) { g.strokeStyle = tono(c, t); g.lineWidth = w; g.beginPath(); P.forEach(([p, q], i) => g[i ? 'lineTo' : 'moveTo'](X + p, Y + q + o)); g.stroke(); } }); }
    for (let k = 0; k < 34; k++) { const x = r() * L, y = r() * L, w = 2 + r() * 3.4; casar(x, y, 8, (X, Y) => { g.fillStyle = tono(c, k % 3 ? .74 : 1.16); g.beginPath(); g.ellipse(X, Y, w, w * .66, .3, 0, 7); g.fill(); }); }
  },
  cantos(g, c, r) {
    for (let k = 0; k < 8; k++) mancha(g, tono(c, k % 2 ? .93 : 1.05), r() * L, r() * L, 45 + r() * 70, r);
    for (let k = 0; k < 70; k++) { const x = r() * L, y = r() * L, w = 5 + r() ** 2 * 16, a = r() * 3, t = .82 + Math.floor(r() * 3) * .16; casar(x, y, 30, (X, Y) => { g.fillStyle = tono(c, .68); g.beginPath(); g.ellipse(X + 1.5, Y + 3, w, w * .7, a, 0, 7); g.fill(); g.fillStyle = tono(c, t); g.beginPath(); g.ellipse(X, Y, w, w * .7, a, 0, 7); g.fill(); }); }
  },
  corteza(g, c, r) { for (let k = 0; k < 34; k++) { const x = r() * L, y = r() * L, h = 50 + r() * 120, w = 6 + r() * 11; casar(x, y, 180, (X, Y) => { g.fillStyle = tono(c, k % 3 ? .74 : 1.16); g.beginPath(); g.ellipse(X, Y, w, h, 0, 0, 7); g.fill(); }); } },
  tejas(g, c, r) {
    const n = 8, a = L / n; for (let j = n; j >= -1; j--) for (let i = -1; i <= n; i++) { const x = (i + (j % 2 ? .5 : 0)) * a, y = j * a, k = .88 + ((i + n) % n * 5 + (j + n) % n * 3) % 4 * .08; g.fillStyle = tono(c, .52); g.beginPath(); g.roundRect(x, y - 4, a, a * 1.45, [0, 0, a / 2, a / 2]); g.fill(); g.fillStyle = tono(c, k); g.beginPath(); g.roundRect(x + 3, y - 8, a - 6, a * 1.42, [0, 0, a / 2, a / 2]); g.fill(); g.fillStyle = tono(c, k * 1.16); g.fillRect(x + a * .24, y - 8, a * .13, a * 1.05); } r();
  },
};
function mancha(g, col, x, y, R, r) { const n = 9, q = Array.from({ length: n }, () => R * (.72 + r() * .5)); casar(x, y, R * 1.4, (X, Y) => { g.fillStyle = col; g.beginPath(); for (let k = 0; k <= n; k++) { const a = k / n * 6.2832, b = (k + .5) / n * 6.2832, u = q[k % n], v = (u + q[(k + 1) % n]) * .56; k ? g.quadraticCurveTo(X + Math.cos(a - 3.1416 / n) * (q[k - 1] + u) * .56, Y + Math.sin(a - 3.1416 / n) * (q[k - 1] + u) * .56, X + Math.cos(a) * u, Y + Math.sin(a) * u) : g.moveTo(X + Math.cos(a) * u, Y + Math.sin(a) * u); void b; void v; } g.fill(); }); }

const lisas = new Map();
/** Relieve plano: en este aspecto las superficies no llevan rugosidad fina */
export function neutra(rugosa = .85) { if (!lisas.has(rugosa)) { const t = new DataTexture(new Uint8Array([128, 128, Math.round(rugosa * 255), 255]), 1, 1); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace; t.needsUpdate = true; lisas.set(rugosa, t); } return lisas.get(rugosa); }
export function pintar(nombre) {
  const [c, trazo] = PINTA[nombre], [im, g] = lienzo(L, L); g.fillStyle = tono(c, 1); g.fillRect(0, 0, L, L); let s = 7; for (const l of nombre) s = s * 31 + l.charCodeAt(0) | 0; TRAZO[trazo](g, c, azar(s)); return aTextura(im, { aniso: nombre.startsWith('asfalto') ? 8 : 4 });
}

/** Convierte una lámina de hojas en recorte de color: tres tonos vivos y siluetas redondeadas */
export function recortar(im, { lado = 1024, viveza = 1.45, engorda = 3 } = {}) {
  const w = lado, h = Math.round(lado * im.height / im.width), [c, g] = lienzo(w, h), [m, q] = lienzo(w >> 4, h >> 4); const [cr, gr] = lienzo(w, h); gr.filter = `blur(${engorda}px)`; gr.drawImage(im, 0, 0, w, h); const B = gr.getImageData(0, 0, w, h).data; void cr; g.filter = 'blur(1.4px)'; g.drawImage(im, 0, 0, w, h); g.filter = 'none'; q.drawImage(c, 0, 0, w >> 4, h >> 4); const [n, e] = lienzo(w, h); e.imageSmoothingQuality = 'high'; e.drawImage(m, 0, 0, w, h);
  const A = g.getImageData(0, 0, w, h), a = A.data, b = e.getImageData(0, 0, w, h).data;
  for (let k = 0; k < a.length; k += 4) {
    const l = a[k] * .3 + a[k + 1] * .59 + a[k + 2] * .11, r = b[k], v = b[k + 1], z = b[k + 2], s = r * .3 + v * .59 + z * .11 || 1, f = l / s, t = f < .72 ? .86 : f < 1.20 ? 1.16 : 1.55;
    a[k] = Math.max(0, s + (r - s) * viveza) * t; a[k + 1] = Math.max(0, s + (v - s) * viveza) * t * 1.05; a[k + 2] = Math.max(0, s + (z - s) * viveza) * t; const o = B[k + 3]; a[k + 3] = o < 74 ? 0 : o > 124 ? 255 : (o - 74) * 5.1;
  }
  // Fuera de la hoja se repite el color de al lado, para que los niveles pequeños no oscurezcan el borde
  g.putImageData(A, 0, 0); void n; const t = aTextura(c, { repetir: false }); t.premultiplyAlpha = false; return t;
}

// --- Cielos: degradado, nubes de algodón y estrellas. Mismo encuadre que las fotografías: 360 grados por 90 de alto -------------
const CIELOS = {
  cielo_tarde: { alto: [40, 108, 214], medio: [92, 170, 240], bajo: [190, 226, 248], nube: [[255, 255, 255], [214, 230, 246], [176, 202, 232]], nubes: 26 },
  cielo_ocaso: { alto: [66, 58, 150], medio: [204, 96, 150], bajo: [255, 178, 104], nube: [[255, 214, 170], [246, 142, 128], [176, 84, 142]], nubes: 24 },
  cielo_bruma: { alto: [148, 176, 190], medio: [176, 198, 204], bajo: [206, 218, 218], nube: [[222, 232, 232], [196, 212, 216], [172, 192, 200]], nubes: 30 },
  cielo_calima: { alto: [206, 134, 78], medio: [224, 156, 92], bajo: [240, 182, 112], nube: [[236, 178, 116], [214, 146, 88], [190, 122, 74]], nubes: 34 },
  cielo_noche: { alto: [44, 58, 138], medio: [92, 96, 186], bajo: [204, 132, 196], nube: [[172, 164, 226], [116, 116, 190], [84, 88, 160]], nubes: 15, estrellas: 460, luna: [204, 210, 246] },
};
export function pintarCielo(nombre) {
  const C = CIELOS[nombre], W = 2048, H = 512, [im, g] = lienzo(W, H), r = azar(nombre.length * 977 + nombre.charCodeAt(7)), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, tono(C.alto, 1)); gr.addColorStop(.62, tono(C.medio, 1)); gr.addColorStop(1, tono(C.bajo, 1)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (C.estrellas) for (let k = 0; k < C.estrellas; k++) { const y = r() ** .8 * H * .9, x = r() * W, s = .7 + r() ** 5 * 2.2, e = 1 / Math.max(.2, Math.cos((1 - y / H) * 1.45)); g.fillStyle = k % 5 ? '#fff6de' : '#bfe4ff'; g.beginPath(); g.ellipse(x, y, s * e, s, 0, 0, 7); g.fill(); }
  if (C.estrellas) { const x = .558 * W, y = H * (1 - 40 / 90), e = 1 / Math.cos(.7); // luna con dos halos de borde limpio, como en un cartel
    for (const [R, a] of [[118, .10], [74, .13], [42, .18]]) { g.fillStyle = `rgba(${C.luna.join()},${a})`; g.beginPath(); g.ellipse(x, y, R * e, R, 0, 0, 7); g.fill(); } g.fillStyle = '#fffbe6'; g.beginPath(); g.ellipse(x, y, 21 * e, 21, 0, 0, 7); g.fill(); g.fillStyle = '#e4dcc0'; for (const [a, b, s] of [[-7, -5, 5], [8, 4, 6], [-3, 9, 3.5], [6, -9, 3]]) { g.beginPath(); g.ellipse(x + a * e, y + b, s * e, s, 0, 0, 7); g.fill(); } }
  for (let k = 0; k < C.nubes; k++) { // cada nube, tres capas de bolas con la base plana
    const t = r(), y = H * (.94 - t ** 1.5 * .55), x = r() * W, s = 10 + (1 - t) * 6 + r() * 16, n = 4 + Math.floor(r() * 5), B = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * s * 1.25, -(Math.sin((i + .5) / n * Math.PI) * s * (.6 + r() * .8)), s * (.7 + r() * .6)]);
    for (const dx of [-W, 0, W]) for (const [cap, dy, kk] of C.luna ? [[0, -2.5, 1], [1, 1.5, .97], [2, s * .55, .80]] /* de noche, el filo iluminado por la luna y la panza en sombra */ : [[2, 4, 1.04], [1, 0, 1], [0, -s * .26, .84]]) { g.save(); g.beginPath(); g.rect(x + dx - 400, y - 300, 800, 300 + (cap === 2 ? 4 : 0)); g.clip(); g.fillStyle = tono(C.nube[cap], 1); for (const [bx, by, br] of B) { g.beginPath(); g.ellipse(x + dx + bx, y + by * .8 + dy, br * 1.25 * kk, br * kk, 0, 0, 7); g.fill(); } g.restore(); }
  }
  return aTextura(im, { repetir: 'x' });
}
