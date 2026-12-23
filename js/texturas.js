// Texturas generadas en lienzo: ruido, fachadas, rótulos y hojas de palmera.
import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, RGBAFormat, SRGBColorSpace } from './three.min.js';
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
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

// Atlas de fachadas: 4 estilos en columnas de 8x8 vanos. Devuelve color y emisión.
export const VANOS = 8;
export function texturaFachadas() {
  const T = 512, [c, g] = lienzo(T * 4, T), [e, h] = lienzo(T * 4, T), r = azar(5);
  h.fillStyle = '#000'; h.fillRect(0, 0, T * 4, T);
  const luces = ['#ffb768', '#ffd9a0', '#ff9a4d', '#bfe6ff', '#ffe9c7', '#7de3d8'];
  for (let est = 0; est < 4; est++) {
    const ox = est * T, cel = T / VANOS;
    g.fillStyle = ['#d8cfc4', '#c9c2ba', '#7d8590', '#e2d8c8'][est]; g.fillRect(ox, 0, T, T);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() < .5 ? '60,40,30' : '255,250,240'},${r() * .06})`; g.fillRect(ox + r() * T, r() * T, 2 + r() * 40, 1 + r() * 8); }
    for (let y = 0; y < VANOS; y++) for (let x = 0; x < VANOS; x++) {
      const px = ox + x * cel, py = y * cel, enc = r() < [.34, .42, .5, .3][est], luz = luces[Math.floor(r() * luces.length)];
      const caja = [[18, 12, 28, 40], [8, 14, 48, 34], [2, 8, 60, 46], [12, 10, 16, 44]][est];
      const hueco = (a, b, w, al) => {
        g.fillStyle = '#17191f'; g.fillRect(px + a, py + b, w, al);
        g.fillStyle = 'rgba(120,130,150,.25)'; g.fillRect(px + a, py + b, w, 3);
        if (enc) {
          const q = h.createLinearGradient(0, py + b, 0, py + b + al); q.addColorStop(0, luz); q.addColorStop(1, '#5a2d14');
          h.globalAlpha = .45 + r() * .55; h.fillStyle = q; h.fillRect(px + a + 2, py + b + 2, w - 4, al - 4); h.globalAlpha = 1;
          h.fillStyle = 'rgba(0,0,0,.75)';
          if (r() < .6) h.fillRect(px + a + 2, py + b + 2, (w - 4) * (.2 + r() * .4), al - 4);
          if (r() < .4) h.fillRect(px + a + 4 + r() * (w * .5), py + b + al * .5, 6, al * .5);
        }
        g.strokeStyle = est === 2 ? '#454c57' : '#8d7a66'; g.lineWidth = 2; g.strokeRect(px + a, py + b, w, al);
      };
      hueco(...caja);
      if (est === 3) hueco(36, 10, 16, 44);
      if (est === 1) { g.fillStyle = '#5d4a3a'; g.fillRect(px + 4, py + 46, 56, 9); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 4, py + 55, 56, 5); }
      if (est === 0) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px + 16, py + 53, 32, 4); }
    }
  }
  return { color: textura(c, { repetir: true }), luz: textura(e, { repetir: true }) };
}

// Bajos comerciales: 8 locales en fila
export function texturaBajos() {
  const W = 2048, H = 256, [c, g] = lienzo(W, H), [e, h] = lienzo(W, H), r = azar(23), w = W / 8;
  h.fillStyle = '#000'; h.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) {
    const x = i * w, abierto = i % 3 !== 2, luz = ['#ffbe76', '#8ff0e0', '#ff8f6b', '#ffe2b0', '#ff6fa3', '#9fd0ff'][i % 6];
    g.fillStyle = ['#8c7d6e', '#5f676f', '#a08a74'][i % 3]; g.fillRect(x, 0, w, H);
    g.fillStyle = '#121419'; g.fillRect(x + 14, 60, w - 28, H - 60);
    if (abierto) {
      const q = h.createLinearGradient(0, 60, 0, H); q.addColorStop(0, luz); q.addColorStop(1, '#4a2614');
      h.fillStyle = q; h.fillRect(x + 18, 64, w - 36, H - 70);
      h.fillStyle = 'rgba(0,0,0,.8)';
      for (let k = 0; k < 9; k++) { const a = 20 + r() * 70; h.fillRect(x + 22 + r() * (w - 60), H - a, 8 + r() * 22, a); }
      for (let k = 1; k < 4; k++) h.fillRect(x + 14 + k * (w - 28) / 4, 60, 5, H);
      h.fillStyle = luz; h.fillRect(x + 14, 44, w - 28, 8);
      g.fillStyle = '#c9b8a3'; g.fillRect(x + 8, 40, w - 16, 14);
    } else {
      g.fillStyle = '#6a6e74';
      for (let y = 62; y < H; y += 9) { g.fillStyle = y % 18 ? '#6e737a' : '#555a61'; g.fillRect(x + 16, y, w - 32, 8); }
    }
  }
  return { color: textura(c, { repetir: true }), luz: textura(e, { repetir: true }) };
}

// Rótulos luminosos: negocios inventados de la isla
export const ROTULOS = [
  ['BAR EL FARO CHICO', '#ff6b4a'], ['TALLER QUEMAO', '#39e0cf'], ['HOTEL MÉDANO', '#ff4f8b'], ['CHURROS 24 H', '#ffc24a'],
  ['SALA ALISIO', '#7ad7ff'], ['LAVA CAR', '#ff7a2f'], ['PENSIÓN TARAJAL', '#ffd9a0'], ['BILLARES GOFIO', '#5ff0a8'],
];
export function texturaRotulos() {
  const W = 1024, H = 1024, [c, g] = lienzo(W, H), n = ROTULOS.length, a = H / n;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  ROTULOS.forEach(([t, col], i) => {
    const y = i * a;
    g.save(); g.beginPath(); g.rect(0, y, W, a); g.clip();
    g.strokeStyle = col; g.lineWidth = 7; g.shadowColor = col; g.shadowBlur = 22;
    g.strokeRect(20, y + 16, W - 40, a - 32);
    g.font = `800 ${i % 2 ? 70 : 74}px "Archivo Black", "Arial Black", Impact, sans-serif`;
    g.fillStyle = col; g.fillText(t, W / 2, y + a / 2 + 4, W - 110);
    g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.30)'; g.fillText(t, W / 2, y + a / 2 + 4, W - 110);
    g.restore();
  });
  return textura(c, { aniso: 4 });
}

export function texturaPalma() {
  const W = 256, H = 128, [c, g] = lienzo(W, H), r = azar(9);
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round';
  for (let k = 0; k < 74; k++) {
    const x = 6 + k * 3.3, largo = (H * .5 - 4) * Math.sin(Math.min(1, .18 + k / 40) * Math.PI / 2) * (1 - (k / 78) ** 3 * .8);
    for (const lado of [-1, 1]) {
      g.strokeStyle = `rgb(${70 + r() * 40},${100 + r() * 50},${60 + r() * 30})`; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(x, H / 2); g.quadraticCurveTo(x + 9, H / 2 + lado * largo * .6, x + 17 + r() * 6, H / 2 + lado * largo * (.86 + r() * .14)); g.stroke();
    }
  }
  g.strokeStyle = '#8a7a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W - 10, H / 2); g.stroke();
  return textura(c, { aniso: 4 });
}

export function texturaMancha() {
  const [c, g] = lienzo(128, 128), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q; g.fillRect(0, 0, 128, 128);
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

// Huella de los faros: dos haces con corte superior
export function texturaFaros() {
  const N = 256, [c, g] = lienzo(N, N), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x / N) * 2 - 1, v = (y / N) * 2 - 1, i = (y * N + x) * 4;
    let l = 0;
    for (const cx of [-.13, .13]) l += Math.exp(-(((u - cx) / .30) ** 2) - (((v - .13) / .17) ** 2)) * .85 + Math.exp(-(((u - cx) / .62) ** 2) - (((v - .3) / .34) ** 2)) * .3;
    l *= Math.min(1, Math.max(0, (v + .10 + Math.max(0, u) * .12) / .09));
    l *= .9 + .2 * ruido(x / 14, y / 5);
    const q = Math.min(1, l) * 255;
    im.data[i] = q; im.data[i + 1] = q * .97; im.data[i + 2] = q * .9; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = textura(c, { srgb: false });
  t.flipY = true;
  return t;
}
