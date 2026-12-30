// Los atajos escondidos: algunos tienen las dos bocas tapadas y solo se descubren embistiendo. Aquí están las medidas, las piezas que ve la física
// y su dibujo, que salen de la misma lista. Lo que delata cada tapia son las rodadas que llegan hasta ella y la luz que se cuela por las rendijas.
import { aLinea } from './cruces.js';
import { B, C, grupo, pieza } from './obras.js';
import { ATAJOS } from './atajos.js';

/** Con qué está tapado cada uno. Los que no salen aquí se quedan con su boca abierta y su farolillo */
export const TAPADOS = {
  estanco: 'tablas', obra: 'vallado', contenedores: 'contenedor', lonja: 'cajas', tapia: 'ladrillo', horno: 'lava', lagar: 'barriles', aserradero: 'troncos', carga: 'bultos',
  laurel: 'troncos', cantera: 'lava', duna: 'cajas', baliza: 'vallado',
};
const POR_NOMBRE = Object.fromEntries(Object.values(ATAJOS).map(a => [a.nombre, a.id]));
/** ¿Está tapada la boca de este atajo del trazado? */
export const tapado = a => TAPADOS[POR_NOMBRE[a.nombre]] || null;

const dado = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, K = Math.SQRT1_2;
const PINO = [.42, .29, .15], VIEJA = [.24, .19, .14], HIERRO = [.16, .15, .15, .7], LUZ = [5.5, 2.5, .55];
const tono = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0], TELAS = [[.50, .13, .06, .25], [.06, .22, .32, .25], [.48, .31, .06, .25], [.10, .27, .19, .25]], CESTOS = [[.10, .24, .44], [.50, .14, .07], [.12, .34, .22], [.52, .40, .10]];

/**
 * Cada tapia, por trozos: { d, h, v, w, a, l, T, tipo, eje, pinta(g, P, y) }. d: metros a la derecha del centro; h: base; v: avance; w, a, l: ancho, alto y largo.
 * m: medio ancho que hay que tapar; n: semilla. eje: 'd' para lo que va tumbado de lado a lado.
 */
const FORMAS = {
  // Tablas clavadas a unos postes, con carteles viejos
  tablas(m, n) {
    const L = [], filas = 8, t = m * 2 / 3; for (let k = 0; k <= 4; k++) L.push({ d: -m + .1 + (m * 2 - .2) * k / 4, h: 0, v: .10, w: .12, a: 3.05, l: .12, T: C(.07, 3.05, .004, 'madera', true), tipo: 'estaca', c: tono(VIEJA, .7) });
    for (let f = 0; f < filas; f++) for (let k = 0; k < 3; k++) { const s = dado(n + f, k + 3), corta = s < .16 ? .7 : 1; L.push({ d: -m + t * (k + .5) + (corta < 1 ? .2 : 0), h: .10 + f * .37, v: -.02, w: t * corta - .03, a: .30 + .04 * s, l: .05, T: B(t * corta, .32, .06, .004, 'madera'), tipo: f % 2 ? 'tablon' : 'tabla', c: tono(s > .5 ? PINO : VIEJA, .6 + .6 * dado(k, f + n)), luz: s > .72 ? .035 : 0, cartel: f === 3 && k !== 1 ? TELAS[(k + n) % 4] : null }); }
    return L;
  },
  // Planchas de obra pintadas, sobre pies de hormigón
  vallado(m, n) {
    const L = [], N = Math.round(m * 2 / 1.9), t = m * 2 / N; for (let k = 0; k < N; k++) { const d = -m + t * (k + .5), c = k % 2 ? [.52, .51, .48, .3] : [.50, .24, .04, .3]; L.push({ d, h: .12, v: 0, w: t - .06, a: 2.35, l: .06, T: B(t, 2.35, .07, .010, 'metal'), tipo: 'plancha', c, onda: 7, luz: dado(k, n) > .45 ? .05 : 0, franja: k === Math.floor(N / 2) }); }
    for (let k = 0; k <= N; k++) L.push({ d: -m + t * k, h: 0, v: 0, w: .62, a: .15, l: .30, T: B(.62, .15, .30, .006, 'piedra'), tipo: 'pie', c: [.34, .33, .31] }); return L;
  },
  // Un contenedor atravesado: solo queda la chapa
  contenedor(m, n) {
    const L = [], N = 5, t = m * 2 / N, c = TELAS[n % 4]; for (let k = 0; k < N; k++) L.push({ d: -m + t * (k + .5), h: .22, v: 0, w: t - .02, a: 2.36, l: .07, T: B(t, 2.36, .09, .014, 'metal'), tipo: 'plancha', c: tono(c, .85 + .25 * dado(k, n)), onda: 8, luz: k === 1 || k === 3 ? .04 : 0, franja: k === 2 });
    for (const [h, a] of [[0, .22], [2.58, .24]]) for (const l of [-1, 1]) L.push({ d: l * m / 2, h, v: 0, w: m - .02, a, l: .16, T: B(m, a, .16, .012, 'metal'), tipo: 'larguero', c: tono(c, .55) }); return L;
  },
  // Cajas de fruta o de pescado, apiladas
  cajas(m, n) {
    const L = [], N = Math.floor(m * 2 / 1.02), t = m * 2 / N; for (let k = 0; k < N; k++) { const alto = 3 + (dado(k, n) > .3); for (let f = 0; f < alto; f++) { const s = dado(k * 7 + f, n + 2); L.push({ d: -m + t * (k + .5) + (s - .5) * .10, h: f * .76, v: (dado(f, k + n) - .5) * .16, w: t - .05, a: .74, l: .70, T: B(t, .74, .70, .003, 'madera'), tipo: (k + f) % 3 ? 'caja' : 'cajon', c: s > .55 ? CESTOS[(k + f * 2 + n) % 4] : tono(PINO, .7 + .5 * s), listones: 1, luz: s > .86 ? .04 : 0 }); } } return L;
  },
  // Maletas y cajas de cartón de la terminal
  bultos(m, n) {
    const L = []; for (let f = 0, h = 0; f < 4; f++) { const a = .66 - f * .04; for (let d = -m, k = 0; d < m - .3; k++) { const s = dado(k + f * 13, n), w = Math.min(m - d, .95 + .6 * s); if (f < 3 || s > .3) L.push({ d: d + w / 2, h, v: (s - .5) * .2, w: w - .04, a: a - .02, l: .66, T: B(w, a, .66, .004, 'madera'), tipo: (k + f) % 3 ? 'caja' : 'cajon', c: s > .6 ? tono(TELAS[(k + f) % 4], .8) : [.40, .29, .17], cinta: s <= .6, luz: s > .9 ? .04 : 0 }); d += w; } h += a; } return L;
  },
  // Muro de bloques, a rompejuntas
  ladrillo(m, n) {
    const L = [], a = .47, u = 1.42; for (let f = 0; f < 6; f++) for (let d = -m - (f % 2 ? u / 2 : 0), k = 0; d < m - .1; k++, d += u) { const d0 = Math.max(-m, d), d1 = Math.min(m, d + u), s = dado(k + f * 11, n); if (d1 - d0 < .2 || f === 5 && s < .35) continue; L.push({ d: (d0 + d1) / 2, h: f * a, v: 0, w: d1 - d0 - .025, a: a - .025, l: .28, T: B(d1 - d0, a, .28, .0045, 'piedra'), tipo: 'bloque', c: s > .72 ? [.50, .46, .40] : tono([.36, .20, .13], .75 + .5 * s), luz: s > .93 ? .05 : 0 }); } return L;
  },
  // Piedra seca volcánica: ningún trozo igual
  lava(m, n) {
    const L = []; for (let f = 0, h = 0; f < 4; f++) { const a = .74 - f * .06; for (let d = -m, k = 0; d < m - .2; k++) { const s = dado(k + f * 17, n), w = Math.min(m - d, .75 + .95 * s); if (f < 3 || s > .4) L.push({ d: d + w / 2, h, v: (dado(k, f + n) - .5) * .12, w: w - .03, a: a * (.86 + .13 * s), l: .5 + .2 * s, T: B(w, a, .55, .005, 'piedra'), tipo: 'roca', c: tono([.085, .07, .065], .8 + .9 * dado(f, k + n)), chaflan: .10 + .06 * s, luz: s > .84 ? .05 : 0 }); d += w; } h += a; } return L;
  },
  barriles(m, n) {
    const L = [], N = Math.floor(m * 2 / .82), t = m * 2 / N; for (let f = 0; f < 3; f++) for (let k = 0; k < N - f % 2; k++) { const s = dado(k + f * 5, n); if (f === 2 && s < .25) continue; L.push({ d: -m + t * (k + .5 + (f % 2) / 2), h: f * .93, v: 0, w: .76, a: .92, l: .76, T: C(.38, .92, .006, 'madera'), tipo: 'barril', c: tono([.30, .17, .08], .75 + .5 * s), barril: true, luz: 0 }); } return L;
  },
  // Troncos tumbados entre estacas
  troncos(m, n) {
    const L = [], r = .23, w = m; for (let f = 0; f < 6; f++) for (const l of [-1, 1]) { const s = dado(f, l + n + 2); L.push({ d: l * m / 2 + (f % 2 ? .2 : -.2) * (l > 0 ? 1 : -1), h: f * r * 1.86, v: (f % 2 - .5) * .10, w: w - .1, a: r * 2, l: r * 2, eje: 'd', T: C(r, w - .1, .011, 'madera'), tipo: 'leno', c: tono([.20, .135, .085], .8 + .5 * s) }); }
    for (const l of [-.9, 0, .9]) for (const v of [-1, 1]) L.push({ d: l * m, h: 0, v: v * .34, w: .13, a: 2.9, l: .13, T: C(.07, 2.9, .004, 'madera', true), tipo: 'estaca', c: VIEJA }); return L;
  },
};

/** Todas las tapias de la isla: [{ id, tipo, x, z, grupo, trozos }]. Dos por atajo, una en cada boca */
export function tapiasDe(P) {
  if (P.tapias) return P.tapias; const L = [];
  for (const [id, tipo] of Object.entries(TAPADOS)) {
    const A = P.altos.porId[id], c = !A && P.calles.find(q => q.tierra && q.via === id), m = A ? 4.65 : c.w / 2 + 1.5;
    for (const fin of [0, 1]) {
      let s, tx, tz, x, z; if (A) { s = fin ? A.s1 - 3.4 : A.s0 + 3.4; const i = Math.round(s / A.paso); x = A.lee(A.x, s); z = A.lee(A.z, s); tx = A.tx[i]; tz = A.tz[i]; } else { /* cruzada en la pista, pero sin pisar la carretera: donde la pista sale al sesgo hay que meterla más */ const vias = P.nodos.get(fin ? c.b : c.a).vecinos.filter(v => !v.calle.tierra), libre = q => [-1, 0, 1].every(l => { const o = P.puntoCalle(c, q, l * (m + .4)); return vias.every(v => aLinea(v.P, o.x, o.z, 30) > v.calle.w / 2); }), g = fin ? -1 : 1; s = fin ? c.largo - c.corte[1] - 7 : c.corte[0] + 7; for (let k = 0; k < 30 && !libre(s); k++) s += g; ({ x, z, tx, tz } = P.puntoCalle(c, s)); }
      const g = Math.atan2(tx, tz), suelo = (d, v) => A ? A.alto(s + v, Math.max(-4.6, Math.min(4.6, d))) : P.altura(x - tz * d + tx * v, z + tx * d + tz * v), G = grupo(x, suelo(0, 0), z), n = L.length * 3 + 1, S = Math.sin(g / 2), Co = Math.cos(g / 2);
      const trozos = FORMAS[tipo](m, n).map(q => { const X = x - tz * q.d + tx * q.v, Z = z + tx * q.d + tz * q.v, y = (q.eje ? suelo(0, 0) : suelo(q.d, q.v)) + q.h; return { ...q, x: X, y, z: Z, p: pieza(G, q.tipo, q.T, X, y + q.a / 2, Z, q.eje ? [S * K, S * K, Co * K, Co * K] : [0, S, 0, Co]) }; });
      G.tapia = id; L.push({ id, tipo, x, z, g, tx, tz, grupo: G, trozos });
    }
  }
  return P.tapias = L;
}

/** Las dibuja en la malla de su trozo de ciudad o de campo */
export function dibujarTapias(P, trozo) {
  for (const t of tapiasDe(P)) {
    const M = trozo(t.x, t.z).gen, g = t.g, en = (q, d, h, v = 0) => [q.x - t.tz * d + t.tx * v, q.y + h, q.z + t.tx * d + t.tz * v];
    for (const q of t.trozos) M.parte(q.p, () => {
      if (q.eje) { M.tubo(en(q, -q.w / 2, q.a / 2), en(q, q.w / 2, q.a / 2), q.a / 2, q.a / 2 * .9, 9, q.c); for (const l of [-1, 1]) M.tubo(en(q, l * q.w / 2, q.a / 2), en(q, l * (q.w / 2 + .012), q.a / 2), q.a / 2 * .9, .01, 9, [.46, .33, .19]); return; }
      if (q.barril) { const r = q.w / 2, y = [0, .24, .5, .76, 1]; for (let k = 0; k < 4; k++) { const R = u => r * (.82 + .18 * Math.sin(Math.PI * u)); M.tubo(en(q, 0, y[k] * q.a), en(q, 0, y[k + 1] * q.a), R(y[k]), R(y[k + 1]), 11, q.c); } for (const u of [.12, .34, .66, .88]) M.tubo(en(q, 0, u * q.a - .025), en(q, 0, u * q.a + .025), r * (.835 + .18 * Math.sin(Math.PI * u)), r * (.835 + .18 * Math.sin(Math.PI * u)), 11, HIERRO); M.tubo(en(q, 0, q.a - .03), en(q, 0, q.a - .02), r * .8, .01, 11, tono(q.c, 1.2)); return; }
      if (q.chaflan) { // piedra: dos cajas cruzadas que le quitan las esquinas
        const e = q.chaflan; M.caja(q.x, q.y + e * .5, q.z, q.w, q.a - e, q.l - e, g, q.c, { base: true }); M.caja(q.x, q.y, q.z, q.w - e, q.a, q.l, g, tono(q.c, .88), { base: true });
      } else M.caja(q.x, q.y, q.z, q.w, q.a, q.l, g, q.c, { base: true });
      if (q.onda) for (let k = 0; k < q.onda; k++) for (const v of [-1, 1]) { const d = q.w * ((k + .5) / q.onda - .5); M.caja(...en(q, d, .04, v * (q.l / 2 + .015)), q.w / q.onda * .5, q.a - .08, .05, g, tono(q.c, .82)); }
      if (q.listones) for (const v of [-1, 1]) for (const h of [.05, .44]) M.caja(...en(q, 0, h, v * (q.l / 2 + .01)), q.w + .02, .20, .03, g, tono(q.c, 1.2)); if (q.listones) M.caja(...en(q, 0, q.a - .02), q.w - .1, .025, q.l - .1, g, tono(q.c, .25));
      if (q.cinta) for (const v of [-1, 1]) M.caja(...en(q, 0, .02, v * q.l / 2), .09, q.a - .04, .012, g, [.52, .43, .28]);
      if (q.franja) for (const v of [-1, 1]) for (let k = 0; k < 4; k++) M.caja(...en(q, 0, .3 + k * .5, v * (q.l / 2 + .05)), q.w * .86, .16, .012, g, [.62, .60, .55, .1]);
      if (q.cartel) M.caja(...en(q, 0, -.55, -.05), .85, 1.15, .012, g, q.cartel), M.caja(...en(q, 0, .1, -.06), .6, .14, .012, g, [.6, .57, .48]);
      if (q.luz) for (const v of [-1, 1]) M.caja(...en(q, 0, -q.luz * .5, v * (q.l / 2 - .004)), q.w * .8, q.luz, .02, g, [.05, .03, .01], { emi: LUZ }); // rendija
    });
  }
}
