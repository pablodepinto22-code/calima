// Lo que se ve de los atajos de ciudad: el tablero, lo que lo sostiene o lo encierra, y el sitio que cruza cada uno. Coincide con las cajas de altos.js.
// El tablero se dibuja con la misma curva por la que ruedan los coches. Lo propio de cada sitio está en altos-sitios.js.
import { azar } from './ruido.js';
import { MEDIO, TECHO } from './altos.js';
import { SITIOS } from './altos-sitios.js';
import { TAPADOS } from './tapias.js';
import { hipo } from './hipo.js';

export const por = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0], W = MEDIO + .15, FUERA = MEDIO + 1.1;
export const HORMIGON = [.36, .35, .33], ACERO = [.40, .41, .43, .75], TUBO = [.46, .44, .38, .6], TABLA = [.30, .20, .11], PIEDRA = [.30, .27, .23], NEGRO = [.035, .036, .04, .4], TEJA = [.42, .17, .09], CAL = [.62, .59, .53];
export const LONAS = [[.52, .13, .07, .2], [.06, .24, .34, .2], [.55, .33, .06, .2], [.10, .30, .22, .2], [.44, .43, .40, .2], [.30, .10, .18, .2]];

/** trozo(x, z): acumulador de esa parte de la ciudad. tono(barrio): color de fachada. letrero: dónde está cada rótulo en su textura */
export function mallasDeAltos(altos, { trozo, luzDe, halo, tono, letrero }) {
  for (const A of altos.lista) {
    const T = SITIOS[A.sitio], r = azar(3100 + A.k * 17), D = A.paso, n = A.n, casa = T.casa || tono(A.ciudad), base = 64 * (A.k + 3);
    // Punto a `s` metros de la boca y `d` a la derecha: en `h` metros sobre el tablero, sobre la calle o absolutos
    const en = (s, d, y) => { const q = Math.max(0, Math.min(n - 1.001, s / D)), i = Math.floor(q), f = q - i, x = A.x[i] + (A.x[i + 1] - A.x[i]) * f, z = A.z[i] + (A.z[i + 1] - A.z[i]) * f, tx = A.tx[i] + (A.tx[i + 1] - A.tx[i]) * f, tz = A.tz[i] + (A.tz[i + 1] - A.tz[i]) * f; return [x - tz * d, y, z + tx * d]; };
    const Y = (s, d = 0) => A.alto(s, Math.max(-W, Math.min(W, d))), S0 = s => A.lee(A.suelo, s), giro = s => { const i = Math.max(0, Math.min(n - 1, Math.round(s / D))); return Math.atan2(A.tx[i], A.tz[i]); }, M = s => { const p = en(s, 0, 0); return trozo(p[0], p[2]).gen; };
    const hacia = (S, m, p, q, u, v, c, o) => { const a = [0, 1, 2].map(k => q[k] - p[k]), b = [0, 1, 2].map(k => v[k] - p[k]), w = (a[1] * b[2] - a[2] * b[1]) * m[0] + (a[2] * b[0] - a[0] * b[2]) * m[1] + (a[0] * b[1] - a[1] * b[0]) * m[2]; if (w > 0) S.cara(p, q, u, v, c, o); else S.cara(q, p, v, u, c, o); };
    const lado = (s, l) => { const i = Math.max(0, Math.min(n - 1, Math.round(s / D))); return [-A.tz[i] * l, 0, A.tx[i] * l]; };
    const P = (s, d, h) => en(s, d, Y(s) + h), C = (s, d, h) => en(s, d, S0(s) + h);
    /** Herramientas para vestir un sitio. s: metros desde la boca; d: a la derecha del eje; h: sobre el tablero */
    const K = {
      A, r, casa, P, C, Y, S0, W, FUERA, giro, malla: M, cruce: A.cruces[0]?.s ?? (A.s0 + A.s1) / 2, medio: (A.cruces[0]?.w ?? 12) / 2 + 5, s: f => A.s0 + (A.s1 - A.s0) * f,
      caja: (s, d, h, ancho, alto, largo, c, o = {}) => M(s).caja(...(o.calle ? C : P)(s, d, h), ancho, alto, largo, giro(s) + (o.gira || 0), c, { base: true, ...o }),
      tubo: (a, b, r0, r1, lados, c, emi) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 > 1e-5 && M(a[0]).tubo(P(...a), P(...b), r0, r1, lados, c, emi),
      /** Un perfil [[d, h], …] que recorre el tablero de s0 a s1. mira: 1 si se ve desde el lado izquierdo de su avance; -1, desde el otro */
      tira(s0, s1, L, c, { mira = 1, paso = 4, emi = null, oc = 1, calle = false } = {}) {
        const m = Math.max(1, Math.round((s1 - s0) / paso)), Q = calle ? C : P; for (let k = 0; k < m; k++) { const a = s0 + (s1 - s0) * k / m, b = s0 + (s1 - s0) * (k + 1) / m, S = M(a), t = lado(a, 1), col = typeof c === 'function' ? c(k, a) : c; for (let j = 0; j < L.length - 1; j++) { const [d0, h0] = L[j], [d1, h1] = L[j + 1], nx = -(h1 - h0) * mira, ny = (d1 - d0) * mira; hacia(S, [t[0] * nx, ny, t[2] * nx], Q(a, d0, h0), Q(b, d0, h0), Q(b, d1, h1), Q(a, d1, h1), typeof col[0] === 'object' ? col[j % col.length] : col, { emi, pie: oc, cima: oc }); } }
      },
      /** Cara transversal que cierra un hueco: de d0 a d1 y de h0 a h1. mira: 1 hacia la boca del principio; -1, hacia la otra */
      tapa(s, d0, d1, h0, h1, c, mira = 1, o = {}) { const i = Math.max(0, Math.min(n - 1, Math.round(s / D))); hacia(M(s), [-A.tx[i] * mira, 0, -A.tz[i] * mira], P(s, d0, h0), P(s, d1, h0), P(s, d1, h1), P(s, d0, h1), c, o); },
      cada(s0, s1, paso, f) { const m = Math.max(1, Math.round((s1 - s0) / paso)); for (let k = 0; k <= m; k++) f(s0 + (s1 - s0) * k / m, k, m); },
      luz: (s, d, h, c, f = 240, alcance = 24) => luzDe(...P(s, d, h), c, f, alcance), halo: (s, d, h, rad, c, f = .5) => halo(...P(s, d, h), rad, c, f),
      /** Lámpara: caja que brilla, con su luz */
      foco(s, d, h, c, { ancho = .5, largo = .26, f = 240, brillo = 11, alcance = 24, brilla = 0 } = {}) { M(s).caja(...P(s, d, h), ancho, .12, largo, giro(s), [0, 0, 0], { emi: c.map(v => v * brillo), base: true }); if (f) luzDe(...P(s, d, h - .4), c, f, alcance); if (brilla) halo(...P(s, d, h), brilla, c, .5); },
      /** Rótulo cruzado sobre el tablero, que se lee por las dos caras. tipo: e (estaciones), c (carteles), h (locales) */
      rotulo(s, d, h, w, a, tipo, k, fuerza = 3.2) { const p = P(s, 0, 0), S = trozo(p[0], p[2]).neo, u = letrero[tipo](k); for (const l of [1, -1]) { const q = (o, y) => { const e = P(s - l * .08, d - l * o * w / 2, h + y); return e; }; S.cara(q(1, 0), q(-1, 0), q(-1, a), q(1, a), [fuerza / 8, 0, .3], { uv: u }); } K.caja(s, d, h - .06, w + .16, a + .12, .1, NEGRO); },
      /** Rótulo pegado a una pared lateral, mirando al tablero */
      cartel(s, d, h, w, a, tipo, k, fuerza = 2.4) { const p = P(s, 0, 0), S = trozo(p[0], p[2]).neo, l = Math.sign(d); S.cara(P(s + l * w / 2, d, h), P(s - l * w / 2, d, h), P(s - l * w / 2, d, h + a), P(s + l * w / 2, d, h + a), [fuerza / 8, tipo === 'c' ? .5 : 0, .4], { uv: letrero[tipo](k) }); },
    };

    // --- El tablero ---
    const suelo = T.suelo || HORMIGON, tramos = []; { const m = Math.max(12, Math.round((A.s1 - A.s0) / D)); for (let k = 0; k < m; k++) tramos.push([A.s0 + (A.s1 - A.s0) * k / m, A.s0 + (A.s1 - A.s0) * (k + 1) / m]); }
    if (T.tabla || T.chapa) tramos.forEach(([a, b], k) => { // tablones de lado a lado con su junta, o planchas en dos filas
      const S = M(a), v = T.tabla ? 3 : 1, pon = (u, e, d0, d1, c) => hacia(S, [0, 1, 0], en(u, d0, Y(u, d0) + .02), en(u, d1, Y(u, d1) + .02), en(e, d1, Y(e, d1) + .02), en(e, d0, Y(e, d0) + .02), c); for (let j = 0; j < v; j++) { const u = a + (b - a) * j / v, e = a + (b - a) * (j + 1) / v; if (T.tabla) { pon(u, e - .05, -W, W, por(suelo, .6 + r() * .55)); pon(e - .05, e, -W, W, por(suelo, .12)); } else for (const l of [-1, 1]) { const q = l * W, x = l * .04; pon(u, e - .05, Math.min(q, x), Math.max(q, x), por(suelo, .62 + r() * .5)); pon(e - .05, e, Math.min(q, x), Math.max(q, x), por(suelo, .2)); } if (T.chapa) { pon(u, e, -.04, .04, por(suelo, .2)); if (k % 2) for (const l of [-1, 1]) pon(u, e, l * 4.35 - .08, l * 4.35 + .08, [.60, .42, .05]); } } });
    else { // de obra: la misma calzada que la calle, con su grano y sus rodadas
      let ant = null, V = null; const m = tramos.length; for (let i = 0; i <= m; i++) { const s = A.s0 + (A.s1 - A.s0) * i / m, p = en(s, 0, 0), Q = trozo(p[0], p[2]).via, q = Math.min(n - 2, Math.floor(s / D)), f = s / D - q, tx = A.tx[q], tz = A.tz[q], g = A.cuesta[q] + (A.cuesta[q + 1] - A.cuesta[q]) * f, l = hipo(g, 1), fila = H => [-1, -.5, 0, .5, 1].map(u => { const d = u * W, e = en(s, d, Y(s, d) + .02); H.p.push(...e); H.n.push(-g * tx / l, 1 / l, -g * tz / l); H.ruta.push(d, base + s, W * 2, 99); H.dir.push(tx, tz, 0); return H.p.length / 3 - 1; }); const w = fila(V || Q); if (ant) for (let k = 0; k < 4; k++) V.k.push(ant[k], ant[k + 1], w[k + 1], ant[k], w[k + 1], w[k]); ant = w; if (!V || Q !== V && i < m) { if (V) ant = fila(Q); V = Q; } }
    }

    // --- Lo que lo sostiene por fuera, o la zanja ---
    const luzS = T.luz.map(v => v * 11), F = T.pared || HORMIGON, bordes = []; { const m = Math.max(6, Math.round((A.s1 - A.s0) / 4)), Z = Array.from({ length: m + 1 }, (_, k) => A.s0 + (A.s1 - A.s0) * k / m); for (const c of A.cruces) if (!A.hondo(c.s)) for (const g of [-1, 1]) { const s = c.s + g * (c.w / 2 + 5); if (s <= A.s0 + .3 || s >= A.s1 - .3) continue; let j = 1; for (let k = 1; k < m; k++) if (Math.abs(Z[k] - s) < Math.abs(Z[j] - s)) j = k; if (Math.abs(Z[j] - s) < 2.1) Z[j] = s; } /* el muro lateral acaba justo donde empieza el estribo: si no, asomaba por dentro */ Z.sort((a, b) => a - b); for (let k = 0; k < Z.length - 1; k++) if (Z[k + 1] - Z[k] > .02) bordes.push([Z[k], Z[k + 1]]); }
    bordes.forEach(([a, b], k) => {
      const S = M(a), m = (a + b) / 2, vuela = A.vuela(m), h = Y(m) - S0(m), g = giro(m), largo = b - a; if (Math.abs(h) < .12) return;
      if (h < 0) { if (A.tapado(m)) return; for (const l of [-1, 1]) { hacia(S, lado(m, -l), en(a, l * W, Y(a) - .1), en(b, l * W, Y(b) - .1), en(b, l * W, S0(b) + .1), en(a, l * W, S0(a) + .1), F, { pie: .5, cima: .5 }); // paredes de la zanja y pretil
        K.tira(a, b, [[l * 4.28, .1], [l * 4.28, 1.02], [l * 5.06, 1.02], [l * 5.06, .1]], por(F, .9), { mira: l, calle: true, paso: 9 }); K.tira(a, b, [[l * 4.27, .72], [l * 4.27, .84]], [0, 0, 0], { mira: l, calle: true, paso: 9, emi: T.luz.map(v => v * 1.6) }); } if (k % 3 === 1) for (const l of [-1, 1]) K.foco(m, l * (W - .1), Math.min(2.6, -h - .4), T.luz, { ancho: .12, largo: .9, f: 90, alcance: 14 }); return; }
      for (const l of [-1, 1]) {
        const L = lado(m, l), i = lado(m, -l), ya = Y(a, l * W), yb = Y(b, l * W), p0 = vuela ? ya - .75 : S0(a) - .4, p1 = vuela ? yb - .75 : S0(b) - .4, B = MEDIO + .28, bh = Math.min(1.05, h), E = T.estilo;
        if (E === 'contenedores' && !vuela) { for (let y = p0, q = 0; y < Math.min(ya, yb) - .05; y += 2.6, q++) { const t = Math.min(y + 2.6, ya), e = Math.min(y + 2.6, yb), c = por(LONAS[(Math.floor(a / 12) * 5 + q * 3 + (l > 0 ? 2 : 0)) % 6], q % 2 ? .9 : 1); hacia(S, L, en(a, l * FUERA, y), en(b, l * FUERA, y), en(b, l * FUERA, e), en(a, l * FUERA, t), c); for (let j = 0; j < 4; j++) { const u = a + largo * (j + .5) / 4; S.tubo(en(u, l * (FUERA + .03), y + .15), en(u, l * (FUERA + .03), Math.max(y + .2, Math.min(t, e) - .12)), .07, .07, 3, por(c, .7)); } } }
        else if (E !== 'patas' || vuela) hacia(S, L, en(a, l * FUERA, p0), en(b, l * FUERA, p1), en(b, l * FUERA, yb), en(a, l * FUERA, ya), E === 'azotea' ? casa : F, { pie: vuela ? 1 : .6 });
        else { hacia(S, L, en(a, l * FUERA, ya - .8), en(b, l * FUERA, yb - .8), en(b, l * FUERA, yb), en(a, l * FUERA, ya), F); hacia(S, L, en(a, l * (FUERA - .5), p0), en(b, l * (FUERA - .5), p1), en(b, l * (FUERA - .5), yb - .8), en(a, l * (FUERA - .5), ya - .8), por(F, .22), { pie: .4 }); if (k % 2) S.caja(...en(m, l * (FUERA - .2), S0(m) - .3), .8, Math.max(.2, Y(m) - S0(m) - .4), .8, g, F); }
        if (!vuela && h > 2.4) {
          if (E === 'andamio') { for (const s of [a, m]) S.tubo(en(s, l * (FUERA + .5), S0(s) - .2), en(s, l * (FUERA + .5), Y(s) + 2.9), .055, .055, 5, TUBO); for (let y = 1.9; y < h; y += 2) S.tubo(en(a, l * (FUERA + .5), S0(a) + y), en(b, l * (FUERA + .5), S0(b) + y), .045, .045, 4, TUBO); S.tubo(en(k % 2 ? a : b, l * (FUERA + .52), S0(m) + .1), en(k % 2 ? b : a, l * (FUERA + .52), Y(m)), .04, .04, 4, TUBO); }
          else if (E === 'azotea') for (let y = 1.0; y + 1.9 < h; y += 3) { const luz = r() < .45, o = en(m, l * (FUERA + .02), S0(m) + y), c = r() < .8 ? [1.5, .92, .42] : [.6, .9, 1.2]; S.caja(...o, .10, 1.65, 1.75, g, por(casa, .55), { base: true }); S.caja(...en(m, l * (FUERA + .06), S0(m) + y + .12), .08, 1.4, 1.5, g, [.03, .04, .05, .6], luz ? { emi: c, base: true } : { base: true }); S.caja(...en(m, l * (FUERA + .12), S0(m) + y - .12), .34, .12, 2, g, por(casa, .75), { base: true }); }
          else if (E === 'celosia') { S.tubo(en(a, l * (FUERA + .12), S0(a) - .2), en(a, l * (FUERA + .12), ya - .2), .16, .14, 6, ACERO); S.tubo(en(k % 2 ? a : b, l * (FUERA + .1), S0(m) + .3), en(k % 2 ? b : a, l * (FUERA + .1), Y(m) - .7), .07, .07, 5, ACERO); }
          else if (E === 'arcos' && k % 2 === 0) { const H = Math.min(h - 1.1, 4.4), o = S0(m); S.caja(...en(m, l * (FUERA + .02), o - .2), .1, H * .66, 2.5, g, [.045, .04, .038]); S.tubo(en(m, l * (FUERA - .02), o + H * .62), en(m, l * (FUERA + .09), o + H * .62), 1.25, 1.25, 14, [.045, .04, .038]); S.caja(...en(m, l * (FUERA + .1), o + H * .62 + 1.15), .3, .5, .6, g, por(F, 1.25), { base: true }); }
          else if (E === 'postes') { S.caja(...en(a, l * (FUERA + .18), S0(a) - .3), .34, ya - S0(a) + .3, .34, g, por(F, .8)); S.tubo(en(k % 2 ? a : b, l * (FUERA + .2), S0(m)), en(k % 2 ? b : a, l * (FUERA + .2), Y(m) - .4), .12, .12, 4, por(F, .65)); }
        }
        // Baranda: maciza o de barras
        if (T.baranda === 'muro') { const c = T.pretil || por(casa, .8), cap = T.albardilla || por(c, 1.2); hacia(S, i, en(a, l * B, ya - .05), en(b, l * B, yb - .05), en(b, l * B, yb + bh), en(a, l * B, ya + bh), c); hacia(S, [0, 1, 0], en(a, l * B, ya + bh), en(b, l * B, yb + bh), en(b, l * FUERA, yb + bh), en(a, l * FUERA, ya + bh), cap); hacia(S, L, en(a, l * FUERA, ya - .05), en(b, l * FUERA, yb - .05), en(b, l * FUERA, yb + bh), en(a, l * FUERA, ya + bh), c); }
        else { const c = T.barras || TUBO; hacia(S, [0, 1, 0], en(a, l * W, ya + .02), en(b, l * W, yb + .02), en(b, l * FUERA, yb + .02), en(a, l * FUERA, ya + .02), por(suelo, .6)); S.caja(...en(a, l * B, ya), .12, bh + .1, .12, g, c); for (const q of [.5, 1]) S.tubo(en(a, l * B, ya + bh * q), en(b, l * B, yb + bh * q), .05, .05, 4, c); if (T.panel) hacia(S, i, en(a, l * (B + .05), ya), en(b, l * (B + .05), yb), en(b, l * (B + .05), yb + bh * .5), en(a, l * (B + .05), ya + bh * .5), T.panel); if (T.panel) hacia(S, L, en(a, l * (B + .06), ya), en(b, l * (B + .06), yb), en(b, l * (B + .06), yb + bh * .5), en(a, l * (B + .06), ya + bh * .5), por(T.panel, .85)); }
      }
      if (vuela) { hacia(S, [0, -1, 0], en(a, -FUERA, Y(a) - .75), en(a, FUERA, Y(a) - .75), en(b, FUERA, Y(b) - .75), en(b, -FUERA, Y(b) - .75), por(HORMIGON, .55)); for (const d of [-3, 0, 3]) S.caja(...en(m, d, Y(m) - 1.05), .3, .34, largo + .05, g, por(ACERO, .6), { base: true }); }
      if (h > 3 && k % 5 === 2 && !T.oscuro) { const l = k % 10 === 2 ? 1 : -1; S.tubo(P(m, l * FUERA, 0), P(m, l * FUERA, 3.9), .06, .05, 5, NEGRO); S.tubo(P(m, l * FUERA, 3.9), P(m, l * (MEDIO - .5), 4), .04, .04, 4, NEGRO); K.foco(m, l * (MEDIO - .5), 3.86, T.luz, { brilla: 2.2 }); }
    });

    // --- Donde cruza la calle ---
    for (const c of A.cruces) {
      const bajo = A.hondo(c.s); for (const g of [-1, 1]) {
        const s = c.s + g * (c.w / 2 + 5), S = M(s), i = Math.round(s / D), m = [-A.tx[i] * g, 0, -A.tz[i] * g];
        if (bajo) { // pretil sobre la calle, con la entrada para quien va a pie
          const q = s + g * .4; S.caja(...C(q, 0, -.1), W * 2 + 1.6, 1.15, .5, giro(q), por(F, .9)); S.caja(...C(q, 0, 1.05), W * 2 + 1.8, .1, .7, giro(q), por(F, 1.2)); S.caja(...C(q - g * .27, 0, .62), W * 2, .12, .04, giro(q), [0, 0, 0], { emi: T.luz.map(v => v * 2.2), base: true });
          for (const l of [-1, 1]) S.caja(...C(q, l * 3.6, 1), .16, 2.5, .16, giro(q), NEGRO); S.caja(...C(q, 0, 3.1), 7.4, .9, .16, giro(q), por(F, .5), { base: true }); if (T.rotulo !== undefined) { const N = trozo(...[0, 2].map(e => C(q, 0, 0)[e])).neo, w = 6.6, e = (o, y) => C(q - g * .1, g * o * w / 2, 3.16 + y); N.cara(e(-1, 0), e(1, 0), e(1, .78), e(-1, .78), [.45, 0, .3], { uv: letrero.e(T.rotulo) }); } luzDe(...C(q - g * 2, 0, 3), T.luz, 160, 18); continue;
        }
        const y0 = S0(s) - .4, y1 = Y(s) - .7, col = T.estilo === 'azotea' ? casa : T.estilo === 'contenedores' ? LONAS[A.k % 6] : F; hacia(S, m, en(s, -FUERA, y0), en(s, FUERA, y0), en(s, FUERA, y1), en(s, -FUERA, y1), col, { pie: .6 }); for (const l of [-1, 1]) S.caja(...en(s - g * .3, l * (FUERA - .5), y0), 1, y1 - y0, .8, giro(s), por(F, .8));
        S.caja(...en(s - g * .2, 0, y1 - .55), W * 2, .3, .12, giro(s), [.02, .02, .02], { base: true }); for (let k = 0; k < 6; k++) S.caja(...en(s - g * .27, -W + 1 + k * 1.6, y1 - .52), .7, .24, .04, giro(s), [.62, .38, .03], { base: true });
      }
      if (!bajo) { const y = Y(c.s) - 1.2, p = en(c.s, 0, y); M(c.s).caja(...p, .3, .12, 2.6, giro(c.s), [0, 0, 0], { emi: luzS, base: true }); luzDe(p[0], p[1] - .4, p[2], T.luz, 260, 24); }
    }
    // Bocas: dos pilares con una franja reflectante y una luz floja. Se ven si se mira; en los escondidos, ni eso
    for (const [s, g] of [[A.s0, 1], [A.s1, -1]]) for (const l of [-1, 1]) { const p = en(s + g * 1.2, l * (MEDIO + 1.05), S0(s) - .3), S = M(s); S.caja(...p, .9, 1.55, .9, giro(s), por(HORMIGON, .8)); S.caja(p[0], p[1] + 1.0, p[2], .94, .3, .94, giro(s), TAPADOS[A.id] ? por(HORMIGON, .6) : [.55, .32, .04], { emi: TAPADOS[A.id] ? null : [.5, .24, .04], base: true }); }

    // --- El sitio que cruza. En lo hondo, `sala` es el tramo con techo: su portada cierra el paso de la zanja al túnel ---
    const T2 = []; for (let s = A.s0; s <= A.s1; s += .5) if (A.tapado(s)) T2.push(s); if (T2.length) { K.sala = [T2[0], T2.at(-1)]; for (const [s, g] of [[K.sala[0], 1], [K.sala[1], -1]]) { const alto = S0(s) - Y(s); K.tapa(s, -W - .1, W + .1, T.alto || 4.2, alto + .95, por(F, .95), g); K.caja(s + g * .3, 0, alto + .85, W * 2 + 1.2, .2, .8, por(F, 1.2)); K.caja(s + g * .3, 0, alto - .2, W * 2 + .2, 1.06, .52, por(F, .95)); /* el pretil de la portada también se ve desde la calle de arriba */ K.caja(s - g * .06, 0, (T.alto || 4.2) + .1, W * 2 - 1, .1, .06, [0, 0, 0], { emi: T.luz.map(v => v * 5) }); for (const l of [-1, 1]) if (T.medio > W) K.tapa(s, l * W, l * (T.medio + .1), -.4, T.alto || 4.2, por(F, .6), -g, { pie: .3, cima: .3 }); } }
    T.hace(K);
  }
}
export { MEDIO, TECHO };
