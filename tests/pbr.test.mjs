// La biblioteca de materiales: las capas que nombra el juego son las que trae el archivo, y quien la usa pide capas que existen
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAPAS, GLSL_PBR, PBR } from '../js/pbr.js';

const lee = f => readFileSync(new URL('../' + f, import.meta.url));
test('hay tantas capas como nombres, y en el mismo orden que las prepara el guion', () => {
  for (const k of ['c', 'n']) { const b = lee(`recursos/astc/tex/pbr_${k}.astc`), I = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); assert.equal(I.capas, CAPAS.length); }
  const guion = lee('scripts/recursos/pbr.py').toString(); assert.deepEqual([...guion.matchAll(/'(\w+)': \('/g)].map(m => m[1]), CAPAS);
  assert.match(GLSL_PBR, new RegExp(`PB_M\\[${CAPAS.length}\\]`));
});
test('nadie pide una capa que no existe', () => {
  let n = 0; for (const f of ['entorno', 'fachadas', 'destrozos-malla', 'vegetacion', 'personas']) for (const [, k] of lee(`js/${f}.js`).toString().matchAll(/\bPBR\.(\w+)/g)) { n++; assert.ok(PBR[k], `${f}: ${k}`); }
  assert.ok(n > 20);
});

test('en la escena, quien escribe su color a mano lo pliega o suma: si no, en el móvil saldría con otra luz', async () => {
  const { readdirSync, readFileSync } = await import('node:fs'), js = new URL('../js/', import.meta.url), faltan = [];
  // Se quedan fuera los pasos de imagen, el mapa de reflejos, los retratos, el retrovisor, la sombra de los árboles y el propio plegado
  const libres = ['three.min.js', 'posproceso.js', 'escena.js', 'personas.js', 'retrovisor.js', 'vegetacion.js', 'materiales.js'];
  for (const f of readdirSync(js).filter(f => f.endsWith('.js') && !libres.includes(f))) for (const [, c] of readFileSync(new URL(f, js), 'utf8').matchAll(/gl_FragColor = ([^;]+);/g)) if (!/pliega\(|suma\(/.test(c)) faltan.push(`${f}: ${c.slice(0, 70)}`);
  assert.deepEqual(faltan, []);
});
