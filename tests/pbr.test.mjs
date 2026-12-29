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
