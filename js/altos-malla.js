// Lo que se ve de los atajos en alto: el tablero, sus barandas y lo que lo sostiene. Cada tipo está hecho de una cosa distinta.
// Coincide con las cajas de altos.js: donde hay pared, se ve pared, y sobre las calles solo queda el tablero.
import { azar } from './ruido.js';
import { MEDIO } from './altos.js';

const por = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0], W = MEDIO + .15, FUERA = MEDIO + 1.1;
const HORMIGON = [.36, .35, .33], ACERO = [.40, .41, .43, .75], TUBO = [.46, .44, .38, .6], TABLA = [.30, .20, .11], PIEDRA = [.30, .27, .23], NEGRO = [.035, .036, .04, .4], TEJA = [.42, .17, .09];
const LONAS = [[.52, .13, .07, .2], [.06, .24, .34, .2], [.55, .33, .06, .2], [.10, .30, .22, .2], [.44, .43, .40, .2], [.30, .10, .18, .2]];
// suelo: color del tablero. pared: con qué se cierra por debajo. baranda: cómo se protege. luz: color de sus lámparas
const TIPOS = {
  andamio: { suelo: TABLA, pared: [.07, .16, .13], luz: [1, .78, .42], tabla: true }, azotea: { suelo: [.25, .22, .20], pared: null, luz: [1, .70, .40] }, pasarela: { suelo: [.20, .21, .22, .5], pared: [.27, .28, .29], luz: [.62, .86, 1] },
  obra: { suelo: HORMIGON, pared: [.33, .32, .30], luz: [1, .92, .74] }, contenedores: { suelo: [.24, .25, .26, .5], pared: null, luz: [1, .74, .36] }, piedra: { suelo: PIEDRA, pared: PIEDRA, luz: [1, .66, .32] }, madera: { suelo: TABLA, pared: [.20, .13, .075], luz: [1, .70, .34], tabla: true },
};

/** trozo(x, z): acumulador de esa parte de la ciudad. tono(barrio, r): color de fachada para los edificios por los que se pasa */
export function mallasDeAltos(altos, { trozo, luzDe, halo, tono }) {
  for (const A of altos.lista) {
    const T = TIPOS[A.tipo], r = azar(3100 + A.k * 17), D = A.paso, luzS = T.luz.map(v => v * 11), casa = tono(A.ciudad, r), n = A.n;
    // Punto a `s` metros de la boca, `d` a la derecha y altura absoluta `y`
    const en = (s, d, y) => { const q = Math.max(0, Math.min(n - 1.001, s / D)), i = Math.floor(q), f = q - i, x = A.x[i] + (A.x[i + 1] - A.x[i]) * f, z = A.z[i] + (A.z[i + 1] - A.z[i]) * f; return [x - A.tz[i] * d, y, z + A.tx[i] * d]; };
    const Y = s => A.lee(A.y, s), S0 = s => A.lee(A.suelo, s), giro = s => { const i = Math.max(0, Math.min(n - 1, Math.round(s / D))); return Math.atan2(A.tx[i], A.tz[i]); }, G = s => { const p = en(s, 0, 0); return trozo(p[0], p[2]).gen; };
    // Cara que mira hacia `m`, se den como se den sus esquinas
    const hacia = (M, m, p, q, u, v, c, o) => { const a = [0, 1, 2].map(k => q[k] - p[k]), b = [0, 1, 2].map(k => v[k] - p[k]), w = (a[1] * b[2] - a[2] * b[1]) * m[0] + (a[2] * b[0] - a[0] * b[2]) * m[1] + (a[0] * b[1] - a[1] * b[0]) * m[2]; if (w > 0) M.cara(p, q, u, v, c, o); else M.cara(q, p, v, u, c, o); };
    const lado = (s, l) => { const i = Math.max(0, Math.min(n - 1, Math.round(s / D))); return [-A.tz[i] * l, 0, A.tx[i] * l]; };
    const tramos = []; { const m = Math.max(6, Math.round((A.s1 - A.s0) / 4)); for (let k = 0; k < m; k++) tramos.push([A.s0 + (A.s1 - A.s0) * k / m, A.s0 + (A.s1 - A.s0) * (k + 1) / m]); }

    tramos.forEach(([a, b], k) => {
      const M = G(a), ya = Y(a), yb = Y(b), m = (a + b) / 2, vuela = A.vuela(m), alto = Y(m) - S0(m), g = giro(m), largo = b - a;
      // Tablero: tablas con su junta o losa con una raya al borde
      if (T.tabla) for (let j = 0; j < 4; j++) { const u = a + largo * j / 4, v = a + largo * (j + 1) / 4 - .05, c = por(T.suelo, .72 + r() * .5); hacia(M, [0, 1, 0], en(u, -W, Y(u) + .02), en(u, W, Y(u) + .02), en(v, W, Y(v) + .02), en(v, -W, Y(v) + .02), c); }
      else hacia(M, [0, 1, 0], en(a, -W, ya + .02), en(a, W, ya + .02), en(b, W, yb + .02), en(b, -W, yb + .02), por(T.suelo, .92 + r() * .16));
      for (const l of [-1, 1]) {
        hacia(M, [0, 1, 0], en(a, l * (W - .42), ya + .035), en(a, l * (W - .24), ya + .035), en(b, l * (W - .24), yb + .035), en(b, l * (W - .42), yb + .035), [.5, .30, .05]); // raya gastada de aviso
        if (alto < .25) continue; const L = lado(m, l), i = lado(m, -l), h = Math.min(1.05, alto);
        // Lo de fuera: por debajo del tablero, la pared; sobre la calle, solo el canto
        const p0 = vuela ? ya - .75 : S0(a) - .4, p1 = vuela ? yb - .75 : S0(b) - .4;
        if (A.tipo === 'contenedores' && !vuela) { const c = por(LONAS[(Math.floor(a / 12) * 5 + (l > 0 ? 2 : 0)) % 6], 1), H = 2.6; for (let y = p0, q = 0; y < Math.min(ya, yb) - .05; y += H, q++) { const t = Math.min(y + H, ya), e = Math.min(y + H, yb), cc = q % 2 ? por(LONAS[(Math.floor(a / 12) + q * 3 + (l > 0 ? 1 : 4)) % 6], .9) : c; hacia(M, L, en(a, l * FUERA, y), en(b, l * FUERA, y), en(b, l * FUERA, e), en(a, l * FUERA, t), cc); for (let j = 0; j < 4; j++) { const u = a + largo * (j + .5) / 4; M.tubo(en(u, l * (FUERA + .03), y + .15), en(u, l * (FUERA + .03), Math.max(y + .2, Math.min(t, e) - .12)), .07, .07, 3, por(cc, .7)); } } }
        else hacia(M, L, en(a, l * FUERA, p0), en(b, l * FUERA, p1), en(b, l * FUERA, yb), en(a, l * FUERA, ya), A.tipo === 'azotea' ? casa : T.pared || HORMIGON, { pie: vuela ? 1 : .6 });
        // Lo que lleva encima esa pared
        if (!vuela && alto > 2.4) {
          if (A.tipo === 'andamio') { for (const s of [a, m]) M.tubo(en(s, l * (FUERA + .5), S0(s) - .2), en(s, l * (FUERA + .5), Y(s) + 2.9), .055, .055, 5, TUBO); for (let y = 1.9; y < alto; y += 2) M.tubo(en(a, l * (FUERA + .5), S0(a) + y), en(b, l * (FUERA + .5), S0(b) + y), .045, .045, 4, TUBO); M.tubo(en(k % 2 ? a : b, l * (FUERA + .52), S0(m) + .1), en(k % 2 ? b : a, l * (FUERA + .52), Y(m)), .04, .04, 4, TUBO); }
          else if (A.tipo === 'azotea') { for (let y = 1.0; y + 1.9 < alto; y += 3) { const luz = r() < .45, o = en(m, l * (FUERA + .02), S0(m) + y), c = r() < .8 ? [1.5, .92, .42] : [.6, .9, 1.2]; M.caja(...o, .10, 1.65, 1.75, g, por(casa, .55), { base: true }); M.caja(...en(m, l * (FUERA + .06), S0(m) + y + .12), .08, 1.4, 1.5, g, [.03, .04, .05, .6], luz ? { emi: c, base: true } : { base: true }); M.caja(...en(m, l * (FUERA + .12), S0(m) + y - .12), .34, .12, 2, g, por(casa, .75), { base: true }); } }
          else if (A.tipo === 'pasarela') { M.tubo(en(a, l * (FUERA + .12), S0(a) - .2), en(a, l * (FUERA + .12), ya - .2), .16, .14, 6, ACERO); M.tubo(en(k % 2 ? a : b, l * (FUERA + .1), S0(m) + .3), en(k % 2 ? b : a, l * (FUERA + .1), Y(m) - .7), .07, .07, 5, ACERO); }
          else if (A.tipo === 'obra') { M.caja(...en(a, l * (FUERA + .1), S0(a) - .3), .55, ya - S0(a) + .2, .55, g, por(HORMIGON, .85)); if (k % 2) M.caja(...en(m, l * (FUERA + .05), Y(m) - 3), .2, .35, largo, g, por(HORMIGON, 1.1), { base: true }); }
          else if (A.tipo === 'piedra' && k % 2 === 0) { const H = Math.min(alto - 1.1, 4.4), o = S0(m); M.caja(...en(m, l * (FUERA + .02), o - .2), .1, H * .66, 2.5, g, [.045, .04, .038]); M.tubo(en(m, l * (FUERA - .02), o + H * .62), en(m, l * (FUERA + .09), o + H * .62), 1.25, 1.25, 14, [.045, .04, .038]); M.caja(...en(m, l * (FUERA + .1), o + H * .62 + 1.15), .3, .5, .6, g, por(PIEDRA, 1.25), { base: true }); }
          else if (A.tipo === 'madera') { M.caja(...en(a, l * (FUERA + .18), S0(a) - .3), .34, ya - S0(a) + .3, .34, g, por(TABLA, .8)); M.tubo(en(k % 2 ? a : b, l * (FUERA + .2), S0(m)), en(k % 2 ? b : a, l * (FUERA + .2), Y(m) - .4), .12, .12, 4, por(TABLA, .65)); }
        }
        // Baranda
        const B = MEDIO + .28;
        if (A.tipo === 'azotea' || A.tipo === 'piedra' || A.tipo === 'contenedores') { const c = A.tipo === 'azotea' ? por(casa, .8) : A.tipo === 'piedra' ? por(PIEDRA, 1.1) : [.5, .40, .06, .2]; hacia(M, i, en(a, l * B, ya), en(b, l * B, yb), en(b, l * B, yb + h), en(a, l * B, ya + h), c); hacia(M, L, en(a, l * FUERA, ya), en(b, l * FUERA, yb), en(b, l * FUERA, yb + h), en(a, l * FUERA, ya + h), c); hacia(M, [0, 1, 0], en(a, l * B, ya + h), en(b, l * B, yb + h), en(b, l * FUERA, yb + h), en(a, l * FUERA, ya + h), A.tipo === 'azotea' ? TEJA : por(c, 1.2)); }
        else {
          const c = A.tipo === 'madera' ? por(TABLA, .9) : A.tipo === 'pasarela' ? ACERO : TUBO, R = A.tipo === 'madera' ? .09 : .05; hacia(M, [0, 1, 0], en(a, l * W, ya + .02), en(b, l * W, yb + .02), en(b, l * FUERA, yb + .02), en(a, l * FUERA, ya + .02), por(T.suelo, .7));
          M.caja(...en(a, l * B, ya), .12, h + .1, .12, g, c); for (const q of [.5, 1]) M.tubo(en(a, l * B, ya + h * q), en(b, l * B, yb + h * q), R, R, 4, c); if (A.tipo !== 'pasarela') { hacia(M, i, en(a, l * (B + .05), ya), en(b, l * (B + .05), yb), en(b, l * (B + .05), yb + h * .5), en(a, l * (B + .05), ya + h * .5), A.tipo === 'obra' ? [.55, .20, .04] : por(T.suelo, .8)); }
          else if (alto > 3) { M.tubo(en(a, l * (FUERA + .1), ya + 3.4), en(b, l * (FUERA + .1), yb + 3.4), .11, .11, 5, ACERO); M.tubo(en(a, l * (FUERA + .1), ya), en(a, l * (FUERA + .1), ya + 3.4), .09, .09, 5, ACERO); M.tubo(en(k % 2 ? a : b, l * (FUERA + .1), (k % 2 ? ya : yb) + .1), en(k % 2 ? b : a, l * (FUERA + .1), (k % 2 ? yb : ya) + 3.4), .06, .06, 4, ACERO); }
        }
      }
      // Por debajo, el canto del tablero y sus vigas, que se ven al pasar por la calle
      if (vuela) { hacia(M, [0, -1, 0], en(a, -FUERA, ya - .75), en(a, FUERA, ya - .75), en(b, FUERA, yb - .75), en(b, -FUERA, yb - .75), por(HORMIGON, .55)); for (const d of [-3, 0, 3]) M.caja(...en(m, d, Y(m) - 1.05), .3, .34, largo + .05, g, A.tipo === 'madera' ? TABLA : por(ACERO, .6), { base: true }); }
      // Un arco de tubos cada tanto y las lámparas
      if (alto > 3 && k % 4 === 2) { const l = k % 8 === 2 ? 1 : -1, q = en(m, l * (FUERA + .1), Y(m)), x = en(m, l * (MEDIO - .5), Y(m) + 3.75); if (A.tipo === 'andamio' && !vuela) M.tubo(en(m, -FUERA - .5, Y(m) + 5.4), en(m, FUERA + .5, Y(m) + 5.4), .055, .055, 5, TUBO), [-1, 1].forEach(o => M.tubo(en(m, o * (FUERA + .5), Y(m)), en(m, o * (FUERA + .5), Y(m) + 5.4), .055, .055, 5, TUBO)); M.tubo(q, [q[0], q[1] + 4, q[2]], .06, .05, 5, NEGRO); M.tubo([q[0], q[1] + 4, q[2]], [x[0], x[1] + .25, x[2]], .04, .04, 4, NEGRO); M.caja(...x, .5, .16, .26, g, [0, 0, 0], { emi: luzS, base: true }); luzDe(x[0], x[1] - .3, x[2], T.luz, 240, 26); halo(...x, 2.2, T.luz, .55); }
    });
    // Muros a los lados de cada calle que cruza, y la luz que hay debajo
    for (const c of A.cruces) { for (const g of [-1, 1]) { const s = c.s + g * (c.w / 2 + 5), M = G(s), y0 = S0(s) - .4, y1 = Y(s) - .7, i = Math.round(s / D), m = [-A.tx[i] * g, 0, -A.tz[i] * g], col = A.tipo === 'azotea' ? casa : A.tipo === 'contenedores' ? LONAS[A.k % 6] : T.pared; hacia(M, m, en(s, -FUERA, y0), en(s, FUERA, y0), en(s, FUERA, y1), en(s, -FUERA, y1), col, { pie: .6 }); for (const l of [-1, 1]) M.caja(...en(s - g * .3, l * (FUERA - .5), y0), 1, y1 - y0, .8, giro(s), A.tipo === 'madera' ? TABLA : A.tipo === 'pasarela' ? ACERO : por(HORMIGON, .8));
      // Franja que avisa del gálibo y luz sobre la acera
      M.caja(...en(s - g * .2, 0, y1 - .55), W * 2, .3, .12, giro(s), [.02, .02, .02], { base: true }); for (let k = 0; k < 6; k++) M.caja(...en(s - g * .27, -W + 1 + k * 1.6, y1 - .52), .7, .24, .04, giro(s), [.62, .38, .03], { base: true }); }
      const y = Y(c.s) - 1.2, p = en(c.s, 0, y); G(c.s).caja(...p, .3, .12, 2.6, giro(c.s), [0, 0, 0], { emi: luzS, base: true }); luzDe(p[0], p[1] - .4, p[2], T.luz, 260, 24); }
    // Bocas: dos pilares con una franja reflectante y una luz floja. Se ven si se mira
    for (const [s, g] of [[A.s0, 1], [A.s1, -1]]) { const M = G(s); for (const l of [-1, 1]) { const p = en(s + g * 1.2, l * (MEDIO + 1.05), S0(s) - .3); M.caja(...p, .9, 1.55, .9, giro(s), por(HORMIGON, .8)); M.caja(p[0], p[1] + 1.0, p[2], .94, .3, .94, giro(s), [.55, .32, .04], { emi: [.5, .24, .04], base: true }); } }
  }
}
