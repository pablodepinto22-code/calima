// Que el suelo que se pisa y el que se dibuja sean el mismo: cruces, juntas, salidas de las ciudades y tapias
import test from 'node:test';
import assert from 'node:assert/strict';
import { trazadoPaseo } from '../js/paseo.js';
import { aBorde, aLinea, dentroDe, esCruce, rellenarContorno } from '../js/cruces.js';
import { tapiasDe } from '../js/tapias.js';

const P = trazadoPaseo('claros').plano, hip = Math.hypot, cruces = [...P.nodos.values()].filter(esCruce), area = B => B.reduce((s, p, i) => { const q = B[(i + 1) % B.length]; return s + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0);

test('el asfalto de cada cruce es una pieza entera y sin solapes', () => {
  assert.ok(cruces.length > 25); for (const N of cruces) {
    const { B } = N.contorno, A = area(B), { p, T } = rellenarContorno(B); assert.ok(A > 200, N.id); let S = 0; for (const [a, b, c] of T) { const k = ((p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0])) / 2; assert.ok(k > -1e-6, N.id + ': triángulo del revés'); S += k; } assert.ok(Math.abs(S - A) < .5, `${N.id}: ${S} de ${A}`);
    for (const v of N.vecinos) if (!v.calle.tierra) { const c = v.calle, ida = c.a === N.id, k = c.corte[ida ? 0 : 1]; for (const d of [-c.w / 2, 0, c.w / 2]) { const o = P.puntoCalle(c, ida ? k : c.largo - k, d); assert.ok(aBorde(B, o.x, o.z) < .15, `${N.id}: hueco antes de ${c.id}`); } }
  }
});
test('en los cruces se pisa calzada justo donde hay asfalto', () => {
  for (const N of cruces) { const { B } = N.contorno; let mal = 0, n = 0; for (let i = -32; i <= 32; i += 1.5) for (let j = -32; j <= 32; j += 1.5) { const x = N.x + i, z = N.z + j, e = P.en(x, z), b = aBorde(B, x, z); if (b < 1 || P.enCiudad(x, z)) continue; n++; const via = N.vecinos.some(v => aLinea(v.P, x, z) < v.calle.w / 2 + 1); if (dentroDe(B, x, z) ? e !== 1 : e === 1 && !via) mal++; } assert.ok(mal < n * .01, `${N.id}: ${mal} de ${n}`); }
});
test('dos carreteras que se juntan no se pintan una encima de otra', () => {
  for (const N of cruces) { const V = N.vecinos.filter(v => !v.calle.tierra); for (const v of V) { const c = v.calle, ida = c.a === N.id, k = c.corte[ida ? 0 : 1]; for (const u of V) if (u !== v) { let pisa = 0; for (let s = k + 1; s < Math.min(k + 40, c.largo); s++) { const o = P.puntoCalle(c, ida ? s : c.largo - s); if (aLinea(u.P, o.x, o.z, 40) < (c.w + u.calle.w) / 2 - .3) pisa++; } assert.ok(pisa < 16, `${N.id}: ${c.id} pisa ${u.calle.id} ${pisa} m`); } } }
});
test('donde sale una pista, la carretera sigue sin cuñas', () => {
  for (const N of P.nodos.values()) if (/^a-.*\d$/.test(N.id)) { const V = N.vecinos.filter(v => !v.calle.tierra); if (V.length !== 2) continue; const [a, b] = V.map(v => { const ida = v.calle.a === N.id; return [-1, 1].map(l => P.puntoCalle(v.calle, ida ? 0 : v.calle.largo, (ida ? l : -l) * v.calle.w / 2)); }); for (const k of [0, 1]) assert.ok(hip(a[k].x - b[1 - k].x, a[k].z - b[1 - k].z) < .4, N.id); }
});
test('a los lados de las salidas de la ciudad hay campo, no calzada invisible', () => {
  let n = 0; for (const c of P.calles) if (c.fuera && c.a.includes(',')) for (let s = c.corte[0] + 8; s < Math.min(100, c.largo - c.corte[1]); s += 3) for (const l of [-1, 1]) { const o = P.puntoCalle(c, s, l * (c.w / 2 + 2.2)); if (P.calles.some(q => q !== c && Math.abs(q.P[0][0] - o.x) < 300 && aLinea(q.P, o.x, o.z) < q.w / 2 + 2)) continue; const e = P.en(o.x, o.z); n++; assert.notEqual(e, 1, `${c.id} en ${s}`); } assert.ok(n > 200);
});
test('ninguna tapia de atajo pisa la carretera', () => { for (const t of tapiasDe(P)) { const c = P.calles.find(q => q.tierra && q.via === t.id); if (!c) continue; const V = [c.a, c.b].flatMap(id => P.nodos.get(id).vecinos.filter(v => !v.calle.tierra)); for (const q of t.trozos) assert.ok(V.every(v => aLinea(v.P, q.x, q.z) > v.calle.w / 2 - .1), t.id); } });
