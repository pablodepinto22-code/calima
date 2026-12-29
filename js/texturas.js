// Texturas que se dibujan al arrancar: ruido, rótulos, vallas y humo. Las fotográficas están en recursos.js.
import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, RGBAFormat, SRGBColorSpace } from './three.min.js';
import { filtrar } from './filtro.js';
import { azar, fbm, ruido } from './ruido.js';

export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

export function textura(c, { srgb = true, repetir = false, aniso = 8 } = {}) {
  const t = new CanvasTexture(c);
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  if (repetir) t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}

// RGBA: ruido grueso, ruido fino, grano, grietas
export function texturaRuido(N = 256) {
  const d = new Uint8Array(N * N * 4), r = azar(11);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, u = x / N, v = y / N;
    d[i] = fbm(u * 4, v * 4, 4, 4) * 255;
    d[i + 1] = fbm(u * 16 + 3, v * 16 + 7, 4, 16) * 255;
    d[i + 2] = r() * 255;
    const g = Math.abs(fbm(u * 8 + 31, v * 8 + 12, 4, 8) - .5);
    d[i + 3] = Math.min(255, g * 2600);
  }
  const t = new DataTexture(d, N, N, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return filtrar(t, 4);
}

// Rótulos pintados y vallas. Todos los nombres son inventados para esta isla.
export const ROTULOS = [
  ['Bar El Faro Chico', '#1f4e5f', '#f3e7cf'], ['Taller Quemao', '#d8cdb8', '#8c2f1b'], ['Hotel Médano', '#f1e9da', '#24505c'], ['Churros del Muelle', '#b5472c', '#fbeed3'],
  ['Sala Alisio', '#e7c35a', '#3a2a1c'], ['Lavadero Lava', '#2f6f73', '#f5efe0'], ['Pensión Tarajal', '#efe3cc', '#6d3a24'], ['Billares Gofio', '#3e5a3c', '#f2e6c4'],
];
export const VALLAS = 4;
const usado = (g, W, H, r, n) => { for (let k = 0; k < n; k++) { const x = r() * W, y = r() * H, h = 12 + r() * 70; g.fillStyle = `rgba(${r() < .5 ? '70,52,36' : '255,250,238'},${.02 + r() * .05})`; g.fillRect(x, y, 1 + r() * 3, h); } };
export function texturaRotulos() {
  const W = 1024, H = 1024, [c, g] = lienzo(W, H), n = ROTULOS.length, a = H / n, r = azar(5);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  ROTULOS.forEach(([t, fondo, letra], i) => {
    const y = i * a; g.fillStyle = fondo; g.fillRect(0, y, W, a); g.save(); g.beginPath(); g.rect(0, y, W, a); g.clip();
    g.strokeStyle = letra; g.lineWidth = 5; g.strokeRect(16, y + 14, W - 32, a - 28); g.fillStyle = letra;
    g.font = `${i % 3 === 1 ? 'italic 700' : '800'} 72px ${i % 2 ? 'Georgia, "Noto Serif", serif' : '"Archivo", "Helvetica Neue", Arial, sans-serif'}`; g.fillText(t, W / 2, y + a / 2 + 4, W - 110); g.restore();
  });
  usado(g, W, H, r, 900); return textura(c, { aniso: 4 });
}
export function texturaVallas() {
  const [c, g] = lienzo(1024, 1024), r = azar(8), F = (t, x, y, f, col, m = 900) => { g.font = f; g.fillStyle = col; g.fillText(t, x, y, m); };
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const T = [['#e2a13a', '#3b1d10', 'Vino de ceniza', 'Bodega Malpaís Alto', '#7a2318'], ['#1d5a66', '#f6ecd6', 'Radio Calima', 'Toda la isla en el 98.7', '#e8b64c'], ['#c9502f', '#fff1d9', 'Sal de las Eras', 'Recogida a mano', '#f4e3c0'], ['#eee3cd', '#26443a', 'Queso Tabaiba', 'De cabra y de aquí', '#c8792e']];
  T.forEach(([a, b, t, u, d], i) => {
    const y = i * 256; g.save(); g.beginPath(); g.rect(0, y, 1024, 256); g.clip(); g.fillStyle = a; g.fillRect(0, y, 1024, 256); g.fillStyle = d;
    if (i === 0) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(640 + k * 60, y + 256); g.lineTo(790 + k * 50, y + 60 + k * 40); g.lineTo(980 + k * 60, y + 256); g.globalAlpha = .55 + k * .2; g.fill(); } else if (i === 1) for (let k = 0; k < 5; k++) { g.lineWidth = 9; g.strokeStyle = d; g.beginPath(); g.arc(880, y + 150, 24 + k * 30, -2.4, -.7); g.stroke(); } else if (i === 2) { g.beginPath(); g.moveTo(720, y + 230); g.lineTo(850, y + 60); g.lineTo(985, y + 230); g.fill(); } else { g.beginPath(); g.arc(860, y + 135, 88, .5, 6.1); g.lineTo(860, y + 135); g.fill(); }
    g.globalAlpha = 1; F(t, 48, y + 128, '800 92px "Archivo", Arial, sans-serif', b, 640); F(u, 52, y + 190, '500 42px Georgia, serif', b, 600); g.restore();
  });
  usado(g, 1024, 1024, r, 700); return textura(c, { aniso: 4 });
}

// Sombra de contacto: el hueco bajo el coche y el apoyo de cada rueda. Medidas en fracción de ancho y largo.
export function texturaContacto(ejes, largo, via) {
  const W = 128, H = 256, [c, g] = lienzo(W, H), pon = (x, y, w, h, b, a) => { g.save(); g.shadowColor = `rgba(255,255,255,${a})`; g.shadowBlur = b; g.shadowOffsetX = 1000; g.fillStyle = '#fff'; g.fillRect(x - w / 2 - 1000, y - h / 2, w, h); g.restore(); };
  pon(64, 128, 72, 178, 34, .80); pon(64, 128, 66, 172, 14, .85); // penumbra ancha y, dentro, el negro de los bajos
  for (const [i, z] of ejes.entries()) for (const s of [-1, 1]) {
    const x = 64 + s * via[i] / 2.9 * W, y = 128 + z / (largo * 1.26) * H;
    pon(x, y, 18, 22, 9, .94); pon(x, y, 13, 15, 3, 1);
  }
  return textura(c, { srgb: false });
}

export function texturaHumo() {
  const N = 128, [c, g] = lienzo(N, N), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - 64, y - 64) / 64, n = fbm(x / 22, y / 22, 4), i = (y * N + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
    im.data[i + 3] = Math.max(0, Math.min(1, (1 - d) * 1.5)) ** 1.4 * Math.max(0, n * 1.7 - .35) * 255;
  }
  g.putImageData(im, 0, 0);
  return textura(c, { srgb: false });
}

// Resplandor de la luz bajo el chasis: fuerte junto al faldón y apagado bajo el coche
// Charco de los faros visto desde arriba: dos haces que se abren y se juntan, con más luz cerca. Arriba de la imagen es lejos
export function texturaHaz() {
  const W = 64, H = 128, [c, g] = lienzo(W, H), I = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = (y + .5) / H * 17, u = (x + .5 - W / 2) / W * 7.5; let k = 0; for (const s of [-.68, .68]) k += Math.exp(-(((u - s) / (.34 + l * .115)) ** 2)) ; k *= Math.min(1, l / 1.6) * Math.exp(-l * .13) * Math.max(0, 1 - l / 17) * Math.min(1, (3.75 - Math.abs(u)) / .8); const i = (y * W + x) * 4; I.data[i] = I.data[i + 1] = I.data[i + 2] = 255; I.data[i + 3] = Math.min(255, k * 190); }
  g.putImageData(I, 0, 0); return textura(c);
}

export function texturaNeon() {
  const N = 128, [c, g] = lienzo(N, N), I = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = Math.abs(x + .5 - N / 2) / (N / 2) * 2.15, v = Math.abs(y + .5 - N / 2) / (N / 2) * 1.52, a = Math.max(0, u - .80), b = Math.max(0, (v - .92) * 2.25), d = Math.hypot(a, b), k = (d > 0 ? Math.exp(-d * 2.6) : .55) * Math.max(0, 1 - d / 1.33) ** 1.2, i = (y * N + x) * 4; I.data[i] = I.data[i + 1] = I.data[i + 2] = 255; I.data[i + 3] = k * 235; }
  g.putImageData(I, 0, 0); return textura(c);
}

// Banda lateral del neumático, desenrollada en una vuelta. El relieve se lee
// en coordenadas polares de la rueda para que gire con la llanta.
export function texturaFlanco() {
  const [c, g] = lienzo(2048, 96);
  g.fillStyle = '#171717'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#686868';
  for (const y of [5, 10, 87]) g.fillRect(0, y, c.width, 2);
  for (let x = 0; x < c.width; x += 1024) {
    g.font = 'italic 900 48px Arial, sans-serif'; g.fillStyle = '#dedede';
    g.fillText('C A L I M A', x + 24, 66);
    g.font = 'bold 26px Arial, sans-serif'; g.fillStyle = '#a0a0a0';
    g.fillText('RADIAL   •   SPORT     XL', x + 368, 58);
    for (let i = 0; i < 13; i++) {
      const u = x + 740 + i * 19;
      g.beginPath(); g.moveTo(u, 66); g.lineTo(u + 15, 29);
      g.lineWidth = 7; g.strokeStyle = '#898989'; g.stroke();
    }
  }
  return textura(c, { srgb: false, repetir: true, aniso: 4 });
}

// Lona del puente de cronometraje, impresa a dos tintas sobre fondo oscuro.
export function texturaMeta(circuito) {
  const [c, g] = lienzo(2048, 192);
  g.fillStyle = '#131d22'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#f05631'; g.fillRect(0, 178, 2048, 14);
  g.save(); g.transform(1, 0, -.3, 1, 30, 0);
  for (const x of [0, 1792]) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = (i + j) % 2 ? '#f05631' : '#2c3134';
    g.fillRect(x + i * 44, j * 44, 44, 44);
  }
  g.fillStyle = '#faf4db'; g.font = '900 148px Arial, sans-serif';
  g.fillText('CALIMA', 342, 142, 575);
  g.fillStyle = '#f05631'; g.fillRect(985, 29, 13, 118);
  g.font = '800 90px Arial, sans-serif'; g.fillStyle = '#faf4db';
  g.fillText(circuito.toLocaleUpperCase('es'), 1078, 125, 647);
  g.restore(); usado(g, c.width, c.height, azar(22), 420);
  return textura(c);
}
