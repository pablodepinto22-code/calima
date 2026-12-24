// Árboles y matas. Cada especie es un puñado de bolas: con ellas se hace la malla de cerca y se pinta la lámina de lejos, así que casan.
import { BufferAttribute, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, LinearFilter, LinearMipmapLinearFilter, SphereGeometry, SRGBColorSpace } from './three.min.js';
import { azar } from './ruido.js';

// Cinco especies por paisaje: dos altas (0, 1), dos medianas (2, 3) y un arbusto (4). alto y medio ancho, en metros
const e = (id, alto, medio) => ({ id, alto, medio });
export const ESPECIES = {
  pinar: [e('pinoA', 17.17, 3.83), e('pinoB', 14.14, 3.55), e('encina', 8.59, 3.64), e('laurel', 9.6, 6.02), e('lentisco', 2.53, 1.07)],
  niebla: [e('abetoA', 18.18, 3.45), e('abetoB', 14.14, 3.21), e('laurel', 9.6, 6.02), e('sabina', 6.06, 3.80), e('zarza', 2.93, 1.84)],
  malpais: [e('drago', 4.65, 1.60), e('dragoAlto', 7.58, 1.81), e('sabina', 6.06, 3.80), e('zarza', 2.93, 1.84), e('tabaiba', 2.32, .76)],
};
// bola: [x, y, z, ancho, alto]. Medidas de 0 a 1: x y z sobre el medio ancho del árbol, y e alto sobre su altura. tronco: [x, y, radio] de abajo arriba
const PISO = (y, a, h, gira = 0) => [[Math.cos(gira) * a * .16, y, Math.sin(gira) * a * .16, a, h]], COPAS = {
  pino: { hoja: [74, 140, 70], tronco: [[0, 0, .085], [.03, .45, .06], [0, .9, .02]], bolas: [...PISO(.44, .92, .075, 1), ...PISO(.57, .84, .078, 3), ...PISO(.69, .68, .075, 5), ...PISO(.80, .50, .07, 1.6), ...PISO(.91, .30, .075, 4)] },
  pinoB: { hoja: [92, 156, 66], tronco: [[0, 0, .10], [-.05, .4, .07], [.05, .75, .03]], bolas: [[.05, .56, .1, .80, .10], [-.32, .68, -.1, .62, .10], [.36, .74, .12, .58, .10], [0, .87, 0, .56, .115]] },
  abeto: { hoja: [48, 118, 84], tronco: [[0, 0, .08], [0, .9, .02]], conos: [[.16, .95, .30], [.34, .80, .27], [.52, .62, .25], [.70, .43, .30]] },
  copa: { hoja: [104, 168, 58], tronco: [[0, 0, .085], [.05, .3, .06], [0, .6, .04]], bolas: [[-.46, .52, .12, .50, .22], [.46, .55, -.14, .50, .23], [.05, .50, .46, .46, .20], [-.04, .52, -.46, .46, .21], [.02, .76, 0, .58, .235]] },
  laurel: { hoja: [66, 146, 72], tronco: [[0, 0, .06], [-.04, .34, .045], [0, .6, .03]], bolas: [[-.54, .50, .06, .44, .22], [.52, .47, .16, .46, .21], [.08, .46, .54, .42, .19], [-.08, .48, -.54, .42, .20], [-.20, .74, .08, .46, .22], [.28, .78, -.12, .44, .21]] },
  sabina: { hoja: [118, 156, 74], tronco: [[0, 0, .10], [.22, .28, .08], [.10, .55, .05]], bolas: [[-.40, .58, 0, .56, .20], [.22, .50, .3, .50, .17], [.10, .62, -.3, .50, .19], [-.12, .80, .02, .50, .18]] },
  drago: { hoja: [96, 158, 92], tronco: [[0, 0, .20], [.02, .5, .15], [0, .74, .20]], bolas: [[-.42, .80, .1, .50, .13], [.42, .80, -.1, .50, .13], [.06, .79, .44, .46, .12], [-.06, .79, -.44, .46, .12], [0, .88, 0, .60, .115]] },
  mata: { hoja: [112, 164, 60], tronco: null, bolas: [[-.46, .30, .1, .50, .30], [.46, .28, .06, .50, .28], [.02, .30, .46, .46, .29], [0, .54, -.08, .62, .44]] },
  tabaiba: { hoja: [150, 184, 84], tronco: null, bolas: [[-.40, .42, 0, .52, .34], [.42, .36, .12, .50, .32], [0, .66, -.06, .58, .32]] },
};
const ESPECIE = { pinoA: 'pino', pinoB: 'pinoB', encina: 'copa', laurel: 'laurel', lentisco: 'mata', drago: 'drago', dragoAlto: 'drago', sabina: 'sabina', zarza: 'mata', tabaiba: 'tabaiba', abetoA: 'abeto', abetoB: 'abeto' };
const deEspecie = id => COPAS[ESPECIE[id] || 'copa'], MADERA = [126, 84, 62], TINTA = '#1c1a2a';
const lineal = v => (v /= 255, v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), css = (c, k) => `rgb(${c.map(v => Math.round(Math.min(255, v * k))).join()})`;

/** Malla de cerca: bolas con bultos suaves y tronco, con el color en los vértices */
export function mallaArbol(e, sp) {
  const C = deEspecie(e.id), W = e.medio, H = e.alto, p = [], n = [], c = [], o = [], idx = [], hoja = C.hoja.map(lineal), palo = MADERA.map(lineal);
  const poner = (x, y, z, nx, ny, nz, col, os) => { const l = Math.hypot(nx, ny, nz) || 1; p.push(x, y, z); n.push(nx / l, ny / l, nz / l); c.push(...col); o.push(os); return p.length / 3 - 1; };
  const ico = new SphereGeometry(1, 14, 9).toNonIndexed().attributes.position; let q = 0;
  for (const [x, y, z, a, h] of C.bolas || []) { q++; const vistos = new Map(); for (let i = 0; i < ico.count; i++) { const X = ico.getX(i), Y = ico.getY(i), Z = ico.getZ(i), k = `${X.toFixed(3)},${Y.toFixed(3)},${Z.toFixed(3)}`; if (!vistos.has(k)) { const b = 1 + .13 * Math.sin(X * 5.1 + q * 2 + sp) * Math.sin(Y * 4.3 + q) * Math.sin(Z * 4.7 + q * 3), Yb = Y < 0 ? Y * .72 : Y; vistos.set(k, poner((x + X * a * b) * W, (y + Yb * h * b) * H, (z + Z * a * b) * W, X / a, Yb / (h * H / W), Z / a, hoja, .55 + .45 * Math.min(1, Math.max(0, y + Yb * h)))); } idx.push(vistos.get(k)); } }
  for (const [y, a, h] of C.conos || []) { const N = 14, base = p.length / 3; for (let j = 0; j < 3; j++) for (let i = 0; i <= N; i++) { const t = i / N * 6.2832, f = [1, .52, .02][j], pico = 1 + (j ? 0 : (i % 2 ? .07 : -.07)), yy = y + [0, h * .42, h][j]; poner(Math.cos(t) * a * f * pico * W, yy * H, Math.sin(t) * a * f * pico * W, Math.cos(t), .55, Math.sin(t), hoja, [.6, .8, 1][j]); } for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const k = base + j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } const cen = poner(0, (y + h * .1) * H, 0, 0, -1, 0, hoja, .3), b2 = p.length / 3; for (let i = 0; i <= N; i++) { const t = i / N * 6.2832; poner(Math.cos(t) * a * W, y * H, Math.sin(t) * a * W, 0, -1, 0, hoja, .3); } for (let i = 0; i < N; i++) idx.push(cen, b2 + i, b2 + i + 1); }
  if (C.tronco) { const N = 8, base = p.length / 3; for (const [x, y, r] of C.tronco) for (let i = 0; i <= N; i++) { const t = i / N * 6.2832; poner((x + Math.cos(t) * r) * W, y * H, Math.sin(t) * r * W, Math.cos(t), .05, Math.sin(t), palo, 1); } for (let j = 0; j < C.tronco.length - 1; j++) for (let i = 0; i < N; i++) { const k = base + j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } }
  const g = new BufferGeometry(); for (const [k, v, t] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['aO', o, 1]]) g.setAttribute(k, new BufferAttribute(new Float32Array(v), t)); g.setIndex(idx); return g;
}

const textura = c => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 2; return t; };
/** Lámina de lejos: cada fila una especie y cada columna un lado */
export function laminasArboles(E) {
  const L = 256, c = document.createElement('canvas'); c.width = L * 8; c.height = L * E.length; const g = c.getContext('2d'); g.lineJoin = 'round';
  E.forEach((e, sp) => { const C = deEspecie(e.id); for (let k = 0; k < 8; k++) {
    g.save(); g.beginPath(); g.rect(k * L, sp * L, L, L); g.clip(); g.translate(k * L + L / 2, (sp + 1) * L); const M = L / 2 * .93, A = L * .96, a = k / 8 * 6.2832, co = Math.cos(a), se = Math.sin(a);
    if (C.tronco) { g.beginPath(); C.tronco.forEach(([x, y, r], i) => g[i ? 'lineTo' : 'moveTo']((x * co - r) * M, -y * A)); for (const [x, y, r] of [...C.tronco].reverse()) g.lineTo((x * co + r) * M, -y * A); g.closePath(); g.fillStyle = css(MADERA, .92); g.fill(); g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke(); }
    const B = (C.bolas || []).map(([x, y, z, w, h]) => ({ x: x * co - z * se, d: x * se + z * co, y, w, h })).sort((u, v) => u.d - v.d);
    const forma = (dx, dy, f) => { g.beginPath(); for (const b of B) { const X = b.x * M + dx * b.w * M, Y = -(b.y + dy * b.h) * A; g.moveTo(X + b.w * M * f, Y); g.ellipse(X, Y, b.w * M * f, b.h * A * f * .92, 0, 0, 7); } };
    if (B.length) { forma(0, 0, 1); g.lineWidth = 7; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = css(C.hoja, .70); g.fill(); g.save(); forma(0, 0, 1); g.clip(); for (const b of B) { const X = b.x * M, Y = -b.y * A; for (const [f, dy, t] of [[1, .0, .70], [.92, .14, 1], [.56, .38, 1.24]]) { g.fillStyle = css(C.hoja, t); g.beginPath(); g.ellipse(X, Y - dy * b.h * A, b.w * M * f, b.h * A * f * .9, 0, 0, 7); g.fill(); } } g.restore(); }
    for (const [y, w, h] of C.conos || []) { const X = w * M, Y = -y * A, T = -(y + h) * A, borde = () => { g.beginPath(); g.moveTo(0, T); g.lineTo(X, Y); for (let i = 6; i >= -6; i--) g.lineTo(X * i / 6, Y + (i % 2 ? 7 : -2)); g.closePath(); }; borde(); g.lineWidth = 6; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = css(C.hoja, .74); g.fill(); g.save(); borde(); g.clip(); g.fillStyle = css(C.hoja, 1.04); g.beginPath(); g.moveTo(0, T - 6); g.lineTo(X * .92, Y - 10); g.lineTo(-X, Y - 10); g.fill(); g.fillStyle = css(C.hoja, 1.28); g.beginPath(); g.moveTo(0, T - 6); g.lineTo(-X * .15, Y - 20); g.lineTo(-X * .8, Y - 20); g.fill(); g.restore(); }
    g.restore();
  } });
  return textura(c);
}

/** Ocho matas en dos filas de cuatro: hierba, hierba alta, mata seca, helecho, piteras, flores amarillas, flores rosas y juncos */
export function laminasMatas() {
  const L = 256, c = document.createElement('canvas'); c.width = L * 4; c.height = L * 2; const g = c.getContext('2d'), r = azar(505); g.lineCap = g.lineJoin = 'round';
  const hojas = (n, alto, abre, ancho, cols) => { for (let k = 0; k < n; k++) { const f = (k + .5) / n * 2 - 1, h = alto * (.62 + r() * .38) * (1 - Math.abs(f) * .35), x0 = f * 34, x1 = f * abre + (r() - .5) * 18, q = () => { g.beginPath(); g.moveTo(x0 - ancho, 0); g.quadraticCurveTo(x0 - ancho * .4 + (x1 - x0) * .25, -h * .62, x1, -h); g.quadraticCurveTo(x0 + ancho * .9 + (x1 - x0) * .35, -h * .55, x0 + ancho, 0); g.closePath(); }; q(); g.fillStyle = cols[k % cols.length]; g.fill(); } };
  const VERDE = ['#5f9a3a', '#7cba48', '#97d058'], SECO = ['#b98c44', '#d6ab58', '#e9c872'], PITA = ['#3f8a74', '#58ab8c', '#7cc9a4'], flor = (x, y, R, col, cen) => { g.fillStyle = col; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * 1.2566) * R * .7, y + Math.sin(i * 1.2566) * R * .7, R * .62, R * .62, 0, 0, 7); g.fill(); } g.fillStyle = cen; g.beginPath(); g.arc(x, y, R * .42, 0, 7); g.fill(); };
  const P = [() => hojas(15, 170, 104, 8, VERDE), () => hojas(13, 236, 88, 8, VERDE), () => hojas(17, 180, 112, 7, SECO), () => hojas(9, 190, 118, 17, ['#3f8a3a', '#57a848', '#79c45a']), () => hojas(9, 170, 116, 20, PITA),
    () => { hojas(13, 150, 96, 8, VERDE); for (let k = 0; k < 7; k++) flor((k - 3) * 30 + (r() - .5) * 14, -108 - r() * 70, 17, '#ffd23f', '#e8842a'); }, () => { hojas(13, 150, 96, 8, VERDE); for (let k = 0; k < 7; k++) flor((k - 3) * 30 + (r() - .5) * 14, -108 - r() * 70, 17, '#ff7fae', '#ffe9a8'); }, () => { hojas(11, 226, 60, 6, SECO.concat(VERDE[1])); }];
  P.forEach((f, i) => { g.save(); g.beginPath(); g.rect(i % 4 * L, (i >> 2) * L, L, L); g.clip(); g.translate(i % 4 * L + L / 2, ((i >> 2) + 1) * L - 1); f(); g.restore(); }); return textura(c);
}
