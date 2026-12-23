// Mapas periódicos de detalle para superponer a las fotos. No usan imágenes de entrada.
// node scripts/recursos/detalle.mjs [directorio] (requiere ImageMagick)
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { azar, ruido, suave } from '../../js/ruido.js';

const dir = process.argv[2] || 'recursos/detalle', N = 2048, area = N * N;
mkdirSync(dir, { recursive: true });
const indice = (x, y) => (y & (N - 1)) * N + (x & (N - 1));
const byte = f => Math.round(Math.max(0, Math.min(1, f)) * 255);
const campo = () => new Float32Array(area);
const tono = (x, y, f) => ruido(x * f / N, y * f / N, f) - .5;

// RG = normal tangente, B = detalle de reflectancia (gris medio neutro).
// Las diferencias centrales cruzan el borde. Y aumenta hacia abajo en el archivo.
function guardar(nombre, altura, luz, fuerza) {
  const b = Buffer.alloc(area * 3);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const dx = (altura[indice(x - 1, y)] - altura[indice(x + 1, y)]) * fuerza;
    const dy = (altura[indice(x, y + 1)] - altura[indice(x, y - 1)]) * fuerza;
    const f = .5 / Math.sqrt(1 + dx * dx + dy * dy);
    b[3 * i] = byte(.5 + dx * f); b[3 * i + 1] = byte(.5 + dy * f); b[3 * i + 2] = byte(luz[i]);
  }
  const temporal = dir + '/' + nombre + '-' + process.pid + '.rgb';
  writeFileSync(temporal, b, { flag: 'wx' });
  try {
    execFileSync('convert', ['-size', N + 'x' + N, '-depth', '8', temporal, '-sampling-factor', '4:4:4', '-quality', '95', dir + '/' + nombre + '.jpg'], { stdio: 'inherit' });
  } finally { unlinkSync(temporal); }
}

// Áridos machacados, con facetas y distinta exposición al desgaste. En el
// cemento se invierte el relieve de los granos para dejar poros y desconchones.
function aridos(cemento) {
  const h = campo(), l = campo(), r = azar(cemento ? 95 : 132);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const grano = (r() - .5) * .17 + tono(x, y, 580) * .25;
    h[i] = grano + tono(x, y, 116) * .26;
    l[i] = (cemento ? .52 : .36) + grano + tono(x, y, 33) * .14;
  }
  for (let n = 0; n < (cemento ? 42000 : 150000); n++) {
    const x = r() * N, y = r() * N, radio = 1 + r() ** 2 * (cemento ? 6 : 8);
    const a = r() * 6.283, c = Math.cos(a) / radio, s = Math.sin(a) / radio;
    const ancho = .4 + .6 * r(), corte = .12 + .45 * r(), valor = .33 + .59 * r() ** 1.4;
    for (let j = Math.floor(y - radio); j <= y + radio; j++) for (let k = Math.floor(x - radio); k <= x + radio; k++) {
      const u = (k - x) * c + (j - y) * s, v = ((j - y) * c - (k - x) * s) / ancho;
      const d = Math.max(u * u + v * v, u - v * .6 + corte, -v - u * .58 + .24);
      if (d >= 1) continue;
      const i = indice(k, j), f = suave(1, .52, d);
      if (cemento) { h[i] -= f * .56; l[i] -= f * .30; }
      else { h[i] += f * (.22 + valor * .5 + u * .18); l[i] += (valor - l[i]) * f * .88; }
    }
  }
  guardar(cemento ? 'poro' : 'arido', h, l, cemento ? .67 : .92);
}

// Grietas ramificadas de varios anchos y cercos de betún. Un módulo cubre 12 m.
function fisuras() {
  const h = campo(), l = campo(), r = azar(571); l.fill(.5);
  function rama(x, y, dir, largo, ancho, nivel) {
    let a = dir, grosor = ancho;
    for (let n = 0; n < largo; n++) {
      if (n % 7 === 0) { a = dir + (a - dir) * .68 + (r() - .5) * 1.55; grosor = ancho * (.6 + .8 * r()); }
      x += Math.cos(a) + r() * .8 - .4; y += Math.sin(a) + r() * .8 - .4;
      const radio = Math.max(.85, grosor * Math.min(1, n / 14, (largo - n) / 30));
      for (let j = Math.floor(y - radio * 2); j <= y + radio * 2; j++) for (let k = Math.floor(x - radio * 2); k <= x + radio * 2; k++) {
        const d = Math.sqrt((k - x) ** 2 + (j - y) ** 2) / radio, i = indice(k, j);
        if (d >= 2) continue;
        const f = suave(1.1, .35, d);
        h[i] = Math.min(h[i], -f * .7);
        l[i] = Math.min(l[i], .5 - .32 * f - .14 * suave(2, 0, d));
      }
      if (nivel && r() < .008) rama(x, y, a + (r() < .5 ? 1 : -1) * (r() + .45), largo * (.1 + r() * .24), ancho * .56, nivel - 1);
    }
  }
  for (let i = 0; i < 13; i++) rama(r() * N, r() * N, r() * 6.283, 160 + r() * 1500, 1 + r() * 3, 2);
  guardar('fisuras', h, l, 1.3);
}

// Capa de laca. Microarañazos de pulido y polvo en B, forma de gotas en RG.
function laca() {
  const h = campo(), l = campo(), r = azar(712);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++)
    l[i] = .5 + (r() - .5) * .50 + tono(x, y, 270) * .27 + tono(x, y, 40) * .12;
  for (let n = 0; n < 7800; n++) {
    const x = r() * N, y = r() * N, a = r() * 6.283, largo = 8 + r() ** 4 * 120;
    for (let k = 0; k < largo; k++) {
      const i = indice(Math.floor(x + Math.cos(a + k * .001) * k), Math.floor(y + Math.sin(a + k * .001) * k));
      l[i] += .35 * Math.sin(k / largo * Math.PI);
    }
  }
  for (let n = 0; n < 33000; n++) {
    const x = r() * N, y = r() * N, radio = 1.3 + r() ** 4 * 9, largo = radio * (1 + r() ** 6 * 1.6);
    for (let j = Math.floor(y - largo); j <= y + largo; j++) for (let k = Math.floor(x - radio); k <= x + radio; k++) {
      const d = ((k - x) / radio) ** 2 + ((j - y) / largo) ** 2;
      if (d >= 1) continue;
      const i = indice(k, j);
      h[i] = Math.max(h[i], radio * Math.sqrt(1 - d));
    }
  }
  guardar('laca', h, l, .55);
}

aridos(false); aridos(true); fisuras(); laca();
