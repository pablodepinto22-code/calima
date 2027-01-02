// Formatos con sitios marcados en la pista: salida a mitad de ruta, radares y puertas contra el reloj. Sin gráficos.
const mod = (a, n) => ((a % n) + n) % n;
/** Metros de ruta que ocupa cada atajo: ahí no se pone nada, porque quien ataja no pasa */
const ocupados = t => t.atajos.map(a => [a.de - 25, a.de + mod(a.a - a.de, t.largo) + 25]);
const libre = (t, O, s) => O.every(([a, b]) => ![-t.largo, 0, t.largo].some(k => s + k > a && s + k < b));

/** Dónde se sale para correr solo el final de la ruta: el sitio recto más cercano a la fracción pedida */
export function salidaEn(t, f) {
  const O = ocupados(t), n = t.n, m = Math.round(10 / t.paso); let mejor = null;
  for (let k = 0; k < n; k += 3) { const s = k * t.paso; if (s < 160 || s > t.largo - 500) continue; let c = 0; for (let q = -7; q <= 6; q++) c = Math.max(c, Math.abs(t.curva[mod(k + q * m, n)])); const pena = Math.abs(s - f * t.largo) + Math.max(0, c - .003) * 9e4 + ([0, -20, -40, -60, 30, 60].every(d => libre(t, O, s + d)) ? 0 : 5000); if (!mejor || pena < mejor[0]) mejor = [pena, s]; }
  return mejor ? mejor[1] : f * t.largo;
}
/** Sitios repartidos desde `ini` hasta la meta, en metros de recorrido (0 es la meta). El último es la propia meta */
function repartir(t, ini, fin, META, n, valor) {
  const O = ocupados(t), L = [], T = (fin - ini) / n; for (let k = 0; k < n - 1; k++) { let mejor = null; for (let q = .35; q <= .98; q += .05) { const r = ini + (k + q) * T, s = mod(r + META, t.largo); if (!libre(t, O, s) || L.length && r - L.at(-1) < 130 || fin - r < 130) continue; const v = valor(s); if (!mejor || v > mejor[0]) mejor = [v, r]; } if (mejor) L.push(mejor[1]); }
  return [...L, fin];
}
// Radares: donde más se corre de cada tramo
export const ponerRadares = (t, linea, ini, fin, META) => repartir(t, ini, fin, META, Math.max(4, Math.min(8, Math.round((fin - ini) / 520))), s => linea.v[Math.floor(s / t.paso) % t.n]);
/** Puertas y segundos que da cada una. holgura: cuánto margen se deja sobre el tiempo de quien conduce muy bien */
export function ponerPuertas(t, linea, ini, fin, META, holgura) {
  const R = repartir(t, ini, fin, META, Math.max(5, Math.min(14, Math.round((fin - ini) / 430))), s => -Math.abs(t.curva[Math.floor(s / t.paso) % t.n])), da = []; let a = ini;
  let v = 6; for (const r of R) { let T = 0; for (let q = a; q < r; q += 4) { /* nadie coge la punta de golpe: cuanto más deprisa se va, más cuesta */ v = Math.min(linea.v[Math.floor(mod(q + META, t.largo) / t.paso) % t.n], Math.sqrt(v * v + 8 * Math.max(.9, 11.5 * (1 - v / 88)))); T += 4 / v; } da.push(T * holgura + .85); a = r; } da[0] += 6; return R.map((r, k) => ({ r, da: da[k] }));
}
/** Qué parte del tiempo total se lleva quien conduce bien al pasar por cada punto: de 0 en la salida a 1 en la meta */
export function ritmoDe(t, linea, ini, fin, META) {
  const P = 20, A = [0]; let T = 0, v = 6; for (let q = ini; q < fin; q += P) { for (let k = 0; k < P; k += 4) { v = Math.min(linea.v[Math.floor(mod(q + k + META, t.largo) / t.paso) % t.n], Math.sqrt(v * v + 8 * Math.max(.9, 11.5 * (1 - v / 88)))); T += 4 / v; } A.push(T); }
  return r => { const x = Math.max(0, Math.min(A.length - 1.001, (r - ini) / P)), i = Math.floor(x); return (A[i] + (A[i + 1] - A[i]) * (x - i)) / T; };
}
/** Punto de la pista a tantos metros de recorrido */
export const sitioEn = (t, r, META) => { const s = mod(r + META, t.largo), i = Math.floor(s / t.paso) % t.n; return { s, i, x: t.x[i], y: t.y[i], z: t.z[i], tx: t.tx[i], tz: t.tz[i], ancho: t.ancho[i] }; };
