import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Dos animaciones con el mismo nombre se pisan sin avisar: así dejó de verse la cuenta atrás de la salida
test('no hay dos animaciones con el mismo nombre', () => {
  const css = readFileSync(new URL('../css/juego.css', import.meta.url), 'utf8'), L = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]);
  assert.deepEqual(L.filter((n, i) => L.indexOf(n) !== i), []);
});

test('la cuenta atrás se ve al latir', () => {
  const css = readFileSync(new URL('../css/juego.css', import.meta.url), 'utf8');
  assert.match(css, /\.cuenta\.late \{ animation: late /);
  assert.match(css, /@keyframes late \{[^@]*14% \{ opacity: 1/);
});
