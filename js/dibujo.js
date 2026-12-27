// Texturas del mundo: se pintan aquí mismo, sin fotografías. Colores planos, dos o tres tonos y bordes limpios.
import { CanvasTexture, ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from './three.min.js';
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
  asfalto: [[98, 101, 114], 'asfalto'], asfalto2: [[118, 114, 118], 'asfalto'], hormigon: [[168, 163, 151], 'manchas'], tejas: [[205, 92, 54], 'tejas'], acera: [[158, 150, 156], 'manchas'],
  hierba: [[126, 164, 62], 'hierba'], bosque: [[122, 122, 58], 'hierba'], roca: [[158, 122, 98], 'facetas'], grava: [[186, 163, 130], 'cantos'],
  niebla_hierba: [[86, 150, 66], 'hierba'], niebla_bosque: [[78, 108, 48], 'hierba'], niebla_roca: [[106, 116, 106], 'facetas'], niebla_grava: [[134, 116, 94], 'cantos'],
  malpais_hierba: [[184, 130, 68], 'hierba'], malpais_bosque: [[92, 66, 66], 'cantos'], malpais_roca: [[92, 70, 76], 'facetas'], malpais_grava: [[150, 100, 76], 'cantos'],
  palma: [[168, 132, 92], 'corteza'],
};
const L = 512;
// Repite cada trazo en los bordes para que la textura case consigo misma
const casar = (x, y, r, pinta) => { for (const a of [-L, 0, L]) for (const b of [-L, 0, L]) if (x + a > -r && x + a < L + r && y + b > -r && y + b < L + r) pinta(x + a, y + b); };
const TRAZO = {
  manchas(g, c, r) {
    for (let k = 0; k < 9; k++) mancha(g, tono(c, k % 2 ? .97 : 1.025), r() * L, r() * L, 40 + r() * 80, r);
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

export function pintar(nombre) {
  const [c, trazo] = PINTA[nombre], [im, g] = lienzo(L, L); g.fillStyle = tono(c, 1); g.fillRect(0, 0, L, L); let s = 7; for (const l of nombre) s = s * 31 + l.charCodeAt(0) | 0; TRAZO[trazo](g, c, azar(s)); return aTextura(im, { aniso: nombre.startsWith('asfalto') ? 8 : 4 });
}

/** Hoja de palmera: raquis en el centro y folíolos a los lados, en tres tonos */
export function pintarPalma() {
  const [c, g] = lienzo(512, 256), H = 128, foli = (x, l, lado, col, w) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w, H); g.quadraticCurveTo(x + l * .30, H + lado * l * .55, x + l * .62, H + lado * l); g.quadraticCurveTo(x + l * .55, H + lado * l * .42, x + w, H); g.fill(); };
  for (const [k, col] of [[0, 'rgb(44,104,62)'], [1, 'rgb(74,150,70)'], [2, 'rgb(120,186,82)']]) for (let i = 0; i < 26; i++) { const f = i / 25, x = 14 + f * 440, l = Math.sin(Math.min(1, f * 1.25 + .22) * 2.6) * 112 * (1 - k * .16) + 8; for (const lado of [-1, 1]) foli(x + k * 3, l, lado, col, 9 - k * 2.4); }
  g.strokeStyle = 'rgb(168,150,80)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(2, H); g.lineTo(492, H); g.stroke(); return aTextura(c, { repetir: false });
}

// --- Casas: ocho vanos por cuatro filas (casa canaria, pisos, oficinas y bajos). El alfa dice qué es cada cosa: 255 pared, 128 carpintería, 0 cristal
export function pintarFachadas(P = 256) {
  const N = 8, F = 4, [c, g] = lienzo(P * N, P * F), [m, q] = lienzo(P * N, P * F), u = P / 256, TI = '#1d1826'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height);
  let X = 0, Y = 0; const GR = '#808080', NE = '#000';
  const caja = (x, y, w, h, col, que = GR, borde = 5) => { for (const [G, a, b] of [[g, col, TI], [q, que, GR]]) { G.fillStyle = b; if (borde) G.fillRect((X + x - borde) * u, (Y + y - borde) * u, (w + borde * 2) * u, (h + borde * 2) * u); G.fillStyle = a; G.fillRect((X + x) * u, (Y + y) * u, w * u, h * u); } };
  const vidrio = (x, y, w, h) => caja(x, y, w, h, '#2a3550', NE, 0), sombra = (x, y, w, h = 9) => { g.fillStyle = '#c9c4cf'; g.fillRect((X + x) * u, (Y + y) * u, w * u, h * u); };
  const poli = (l, col, que = GR, trazo = 5) => { for (const [G, a, b] of [[g, col, TI], [q, que, GR]]) { G.beginPath(); l.forEach(([x, y], i) => G[i ? 'lineTo' : 'moveTo']((X + x) * u, (Y + y) * u)); G.closePath(); G.lineJoin = 'round'; G.lineWidth = trazo * 2 * u; G.strokeStyle = b; if (trazo) G.stroke(); G.fillStyle = a; G.fill(); } };
  // Ventana de hojas: marco, cristales y, si se pide, cortinas
  const ventana = (x, y, w, h, col, { n = 2, f = 1, cortina = 0, repisa = 1, rep = '#b9b0a4' } = {}) => {
    caja(x, y, w, h, col); const g0 = 9, a = (w - g0 * (n + 1)) / n, b = (h - g0 * (f + 1)) / f; for (let i = 0; i < n; i++) for (let j = 0; j < f; j++) { const vx = x + g0 + i * (a + g0), vy = y + g0 + j * (b + g0); vidrio(vx, vy, a, b); if (cortina && (i === 0 || i === n - 1)) { const cw = a * cortina; caja(i ? vx + a - cw : vx, vy, cw, b, '#e8dfca', GR, 0); } }
    if (repisa) { caja(x - 14, y + h + 5, w + 28, 11, rep); sombra(x - 10, y + h + 21, w + 20); }
  };
  const lamas = (x, y, w, h, col, osc) => { caja(x, y, w, h, col); for (let k = 0; k < h / 15 - 1; k++) caja(x + 6, y + 8 + k * 15, w - 12, 5, osc, GR, 0); };
  const maceta = (x, y, fl = '#ff7a9c') => { poli([[x - 13, y - 20], [x + 13, y - 20], [x + 9, y], [x - 9, y]], '#c9683c', GR, 4); for (const [G, a] of [[g, '#4f9a48'], [q, GR]]) { G.fillStyle = a; for (const [dx, dy, r] of [[-11, -30, 11], [10, -31, 11], [0, -39, 12]]) { G.beginPath(); G.arc((X + x + dx) * u, (Y + y + dy) * u, r * u, 0, 7); G.fill(); } } g.fillStyle = fl; for (const [dx, dy] of [[-10, -35], [7, -37], [1, -46]]) { g.beginPath(); g.arc((X + x + dx) * u, (Y + y + dy) * u, 4.5 * u, 0, 7); g.fill(); } };
  const reja = (x, y, w, h, n, col = '#2b2936') => { for (let k = 0; k <= n; k++) caja(x + w * k / n - 2.5, y, 5, h, col, GR, 0); caja(x - 6, y - 5, w + 12, 8, col, GR, 0); caja(x - 6, y + h - 3, w + 12, 8, col, GR, 0); };
  const toldo = (x, y, w, h, col) => { const n = 7, a = w / n; for (let k = 0; k < n; k++) { const z = k % 2 ? '#fff6e6' : col; poli([[x + 8 + (w - 16) * k / n, y], [x + 8 + (w - 16) * (k + 1) / n, y], [x + a * (k + 1), y + h], [x + a * k, y + h]], z, GR, 0); for (const [G, b] of [[g, z], [q, GR]]) { G.fillStyle = b; G.beginPath(); G.arc((X + x + a * (k + .5)) * u, (Y + y + h) * u, a / 2 * u, 0, 3.1416); G.fill(); } } g.strokeStyle = TI; g.lineWidth = 4 * u; g.strokeRect((X + x + 5) * u, (Y + y - 2) * u, (w - 10) * u, 3 * u); sombra(x + 6, y + h + a / 2, w - 12, 10); };
  const VERDE = '#2f8a62', VO = '#1f6448', MAD = '#a8683a', MO = '#74421f', AZ = '#3d7fc4', BL = '#f4efe4', GRIS = '#8a90a0', OSC = '#3a4054', PI = '#a89a8c';
  const pon = (i, j, f) => { X = i * 256; Y = j * 256; for (const G of [g, q]) { G.save(); G.beginPath(); G.rect(X * u, Y * u, P, P); G.clip(); } f(); g.restore(); q.restore(); };
  const CASA = [
    () => { ventana(86, 58, 84, 120, VERDE, { f: 2, cortina: .3 }); lamas(40, 58, 40, 120, VERDE, VO); lamas(176, 58, 40, 120, VERDE, VO); },
    () => { caja(82, 40, 92, 10, PI); lamas(86, 58, 38, 120, AZ, '#2a5c96'); lamas(132, 58, 38, 120, AZ, '#2a5c96'); caja(72, 184, 112, 11, PI); sombra(76, 200, 104); },
    () => { ventana(90, 50, 76, 180, MAD, { f: 3, cortina: .35, repisa: 0 }); caja(56, 232, 144, 12, PI); reja(62, 156, 132, 74, 9); maceta(82, 230); maceta(176, 230, '#ffd23f'); },
    () => { ventana(88, 70, 80, 160, MO, { f: 2, repisa: 0 }); caja(16, 14, 224, 24, MAD); for (let k = 0; k < 9; k++) caja(20 + k * 25, 30, 14, 12, MO, GR, 0); for (const x of [20, 122, 224]) caja(x, 42, 12, 190, MAD); caja(14, 232, 228, 14, MO); reja(28, 160, 200, 72, 12, MAD); },
    () => { caja(74, 66, 108, 122, PI); ventana(92, 82, 72, 90, MAD, { f: 2, repisa: 0 }); reja(94, 80, 68, 92, 4); },
    () => { caja(206, 0, 13, 256, BL, GR, 4); caja(202, 150, 21, 10, GRIS); },
    () => { ventana(50, 64, 156, 112, BL, { n: 4, cortina: .4 }); for (const [x, f] of [[84, '#ff7a9c'], [128, '#ffd23f'], [172, '#ff7a9c']]) maceta(x, 178, f); },
    () => {},
  ], PISO = [
    () => { ventana(64, 56, 128, 124, GRIS, { cortina: .3 }); caja(73, 65, 110, 46, '#d9d4c8', GR, 0); for (let k = 0; k < 4; k++) caja(73, 73 + k * 10, 110, 3, '#aaa5a0', GR, 0); },
    () => { caja(26, 40, 204, 190, '#4a5068'); ventana(56, 52, 144, 176, OSC, { cortina: .4, repisa: 0 }); caja(16, 162, 224, 78, '#f0a648'); caja(16, 162, 224, 12, '#ffd98a', GR, 0); caja(12, 236, 232, 12, BL); },
    () => { ventana(76, 62, 104, 112, BL, { cortina: .5 }); caja(170, 196, 72, 46, BL); for (const [G, a, b] of [[g, '#4a5068', '#2a2e40'], [q, GR, GR]]) { G.fillStyle = a; G.beginPath(); G.arc((X + 196) * u, (Y + 219) * u, 17 * u, 0, 7); G.fill(); G.fillStyle = b; G.beginPath(); G.arc((X + 196) * u, (Y + 219) * u, 7 * u, 0, 7); G.fill(); } },
    () => { caja(64, 56, 128, 124, '#d9d4c8'); for (let k = 0; k < 11; k++) caja(68, 64 + k * 11, 120, 4, '#aaa5a0', GR, 0); caja(50, 185, 156, 11, GRIS); sombra(54, 201, 148); },
    () => { caja(24, 36, 208, 196, '#4a5068'); ventana(90, 48, 130, 180, BL, { repisa: 0 }); caja(8, 168, 240, 76, '#fff', '#fff'); for (const x of [46, 80, 114]) maceta(x, 170, '#ff9a5c'); },
    () => { ventana(100, 34, 56, 200, OSC, { n: 1, f: 3, repisa: 0 }); caja(88, 22, 80, 9, OSC); },
    () => { g.strokeStyle = '#cfc9d4'; g.lineWidth = 5 * u; g.strokeRect((X + 2) * u, (Y + 2) * u, 252 * u, 252 * u); },
    () => { ventana(28, 60, 200, 118, OSC, { n: 3, cortina: .5 }); },
  ], OFI = Array.from({ length: 8 }, (_, i) => () => { caja(0, 0, 256, 256, '#6f7690', GR, 0); for (let k = 0; k < 3; k++) { vidrio(6 + k * 85, 14, 74, 170); if ((i * 3 + k * 5) % 4 < 2) caja(6 + k * 85, 14, 74, 26 + (i * 7 + k * 11) % 5 * 24, '#e4dcc8', GR, 0); } caja(0, 192, 256, 58, i % 4 === 3 ? '#454c64' : '#a6aec2', GR, 0); caja(0, 188, 256, 5, TI, GR, 0); caja(0, 250, 256, 6, TI, GR, 0); }),
  BAJO = [
    () => { caja(8, 6, 240, 30, '#4a5068'); caja(18, 48, 136, 172, OSC); vidrio(27, 58, 54, 96); vidrio(90, 58, 54, 96); caja(27, 158, 54, 54, '#c98a4c', GR, 0); caja(90, 158, 54, 54, '#6fa8a0', GR, 0); caja(168, 44, 74, 206, OSC); vidrio(178, 56, 54, 186); caja(0, 236, 164, 20, PI); },
    () => { caja(22, 50, 212, 204, MAD); for (let k = 0; k < 3; k++) { vidrio(32 + k * 67, 60, 57, 92); caja(32 + k * 67, 160, 57, 90, MO, GR, 0); } toldo(6, 10, 244, 40, '#f2703c'); },
    () => { caja(22, 14, 212, 14, PI); caja(28, 34, 200, 222, '#a3aabc'); for (let k = 0; k < 14; k++) caja(28, 46 + k * 15, 200, 4, '#7c8399', GR, 0); caja(112, 214, 32, 10, OSC); },
    () => { const arco = (r, y, n = 16) => [[128 - r, 256], ...Array.from({ length: n + 1 }, (_, i) => [128 - Math.cos(i / n * 3.1416) * r, y - Math.sin(i / n * 3.1416) * r]), [128 + r, 256]]; poli(arco(92, 112), PI); poli(arco(68, 114), MAD); caja(125, 48, 6, 208, MO, GR, 0); for (const x of [72, 142]) for (const y of [116, 162, 208]) caja(x, y, 42, 34, MO, GR, 0); },
    () => { caja(16, 50, 224, 204, VERDE); for (let k = 0; k < 4; k++) { vidrio(26 + k * 53, 60, 43, 100); caja(26 + k * 53, 168, 43, 80, VO, GR, 0); } toldo(6, 10, 244, 40, '#2fa8a4'); },
    () => { ventana(82, 60, 92, 112, MAD, { f: 2 }); reja(84, 58, 88, 116, 5); caja(0, 206, 256, 50, PI, GR, 0); caja(0, 202, 256, 5, TI, GR, 0); },
    () => { caja(0, 206, 256, 50, PI, GR, 0); caja(0, 202, 256, 5, TI, GR, 0); },
    () => { caja(58, 36, 140, 220, PI); caja(80, 56, 96, 200, MAD); caja(125, 56, 6, 200, MO, GR, 0); for (const x of [89, 138]) for (const y of [68, 130, 192]) caja(x, y, 29, 50, MO, GR, 0); toldo(48, 4, 160, 26, '#ffd23f'); },
  ];
  [CASA, PISO, OFI, BAJO].forEach((l, j) => l.forEach((f, i) => pon(i, j, f)));
  const W = c.width, H = c.height, A = g.getImageData(0, 0, W, H).data, M = q.getImageData(0, 0, W, H).data, d = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, k = ((H - 1 - y) * W + x) * 4; d[k] = A[o]; d[k + 1] = A[o + 1]; d[k + 2] = A[o + 2]; d[k + 3] = M[o]; }
  const t = new DataTexture(d, W, H); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return filtrar(t, 4);
}

// --- Cielos: degradado, nubes de algodón y estrellas. Encuadre: 360 grados por 90 de alto -------------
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
