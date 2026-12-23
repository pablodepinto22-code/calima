// Azar con semilla y ruido de valor. Todo el mundo se genera igual en cada partida.
export function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (x, y) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const curva = t => t * t * t * (t * (t * 6 - 15) + 10);
// 0..1; con `periodo` se repite sin costuras
export function ruido(x, y, periodo = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), u = curva(x - xi), v = curva(y - yi);
  const m = a => periodo ? ((a % periodo) + periodo) % periodo : a;
  const a = hash(m(xi), m(yi)), b = hash(m(xi + 1), m(yi)), c = hash(m(xi), m(yi + 1)), d = hash(m(xi + 1), m(yi + 1));
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, octavas = 4, periodo = 0) {
  let s = 0, a = .5, n = 0;
  for (let o = 0; o < octavas; o++) { s += ruido(x, y, periodo) * a; n += a; a *= .5; x *= 2; y *= 2; periodo *= 2; }
  return s / n;
}
export const cresta = (x, y, octavas = 4) => {
  let s = 0, a = .5, n = 0;
  for (let o = 0; o < octavas; o++) { s += (1 - Math.abs(ruido(x, y) * 2 - 1)) * a; n += a; a *= .5; x = x * 2.03 + 17; y = y * 2.03 + 5; }
  return s / n;
};
export const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
export const mezcla = (a, b, f) => a + (b - a) * f;
export const suave = (a, b, x) => { const t = acotar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
