// Los campos de flores: que se vean desde arriba, que no pisen la carretera y que haya bastantes.
import assert from 'node:assert/strict';
import test from 'node:test';
import { crearCallejero } from '../js/callejero.js';
import { mallaDeCampo } from '../js/campos-malla.js';

const P = crearCallejero(), L = P.campos.lista;

test('la cara de arriba de cada bancal mira al cielo', () => {
  // Del revés la gráfica la descarta sin avisar: solo asoma el canto y el campo se queda en rayas
  let caras = 0; for (const c of L) {
    const g = mallaDeCampo(P, c); if (!g) continue; const p = g.attributes.position.array, t = g.attributes.aTono.array, k = g.index.array;
    for (let i = 0; i < k.length; i += 3) {
      const [a, b, d] = [k[i], k[i + 1], k[i + 2]].map(v => v * 3); if (!(t[k[i] * 4 + 3] && t[k[i + 1] * 4 + 3] && t[k[i + 2] * 4 + 3])) continue; caras++;
      assert.ok((p[b + 2] - p[a + 2]) * (p[d] - p[a]) - (p[b] - p[a]) * (p[d + 2] - p[a + 2]) > 0, 'una cara de flores mira al suelo');
    }
  }
  assert.ok(caras > 5000, `${caras} caras`);
});

test('hay campos de sobra y ninguno invade la carretera', () => {
  assert.ok(L.length > 35, `${L.length} campos`);
  for (const c of L) for (const o of c.columnas) { const D = (c.w + c.bandas[0].a) * c.lado; assert.ok(P.afueras.borde(o.x - o.tz * D, o.z + o.tx * D) > 2.5, 'un bancal en el arcén'); }
});

test('los bancales sin florecer no llevan flores sueltas', () => {
  let verdes = 0; for (const c of L) for (const b of c.bandas) if (b.verde) { verdes++; const o = c.columnas[Math.floor(c.columnas.length / 2)], D = (c.w + (b.a + b.b) / 2) * c.lado, q = P.campos.bancal(o.x - o.tz * D, o.z + o.tx * D); assert.ok(!q || !q.verde); }
  assert.ok(verdes > 20, `${verdes} bancales verdes`);
});
