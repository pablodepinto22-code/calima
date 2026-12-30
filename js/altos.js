// Los atajos de ciudad: un tablero que sube por encima del pasaje o baja por debajo de él, con una rampa en cada punta, así que sirve en los dos sentidos.
// Es otro piso de verdad: quien va por él rueda por el tablero, y quien cruza la calle pasa por debajo o por encima.
// La altura y la cuesta salen de una curva sin quiebros. Cuando iban por tramos rectos, el coche temblaba en cada junta.
import { global, PASOS } from './ciudades.js';
import { hipo } from './hipo.js';

export const MEDIO = 4.7; // medio ancho del tablero
export const GALIBO = 4.9, TECHO = 1.0; // TECHO: metros entre la calle y el techo de un túnel
const CEL = 12, PASO = 2, ac = (v, a, b) => Math.min(b, Math.max(a, v));
const pega = (a, b) => hipo(a[0] - b[0], a[1] - b[1]) < .5;

/** Une varias calles seguidas en una sola línea. cruces: metros a los que se pasa de una a otra */
export function enlazar(C) {
  let P = C[0].P.slice(); const cruces = []; const largo = L => L.reduce((s, p, i) => i ? s + hipo(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0, 0);
  for (let k = 1; k < C.length; k++) {
    let R = C[k].P.slice(); if (k === 1 && (pega(P[0], R[0]) || pega(P[0], R.at(-1)))) P.reverse(); if (pega(P.at(-1), R.at(-1))) R = R.reverse(); if (!pega(P.at(-1), R[0])) throw new Error('los pasajes no se tocan ' + C.map(c => c.id));
    cruces.push(largo(P)); P = [...P, ...R.slice(1)];
  }
  return { P, cruces, largo: largo(P) };
}

// Altura entre dos puntos, con la cuesta de cada uno: pasa por los dos sin quiebro
const hermite = (A, i, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * A.y[i] + (3 * u2 - 2 * u3) * A.y[i + 1] + A.paso * ((u3 - 2 * u2 + u) * A.cuesta[i] + (u3 - u2) * A.cuesta[i + 1]); };

export function crearAltos({ calles, altura, guardar, caja }) {
  const lista = [], reja = new Map(), porId = {};
  for (const [id, F] of Object.entries(PASOS)) {
    const C = F.celdas.map(c => calles.get('c' + global(F.ciudad + ':' + c))), { P, cruces, largo: L } = enlazar(C), mt = [0]; for (let i = 1; i < P.length; i++) mt.push(mt[i - 1] + hipo(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const n = Math.round(L / PASO) + 1, paso = L / (n - 1), x = new Float64Array(n), z = new Float64Array(n), y = new Float64Array(n), suelo = new Float64Array(n), tx = new Float64Array(n), tz = new Float64Array(n);
    for (let k = 0, i = 0; k < n; k++) { const s = Math.min(L, k * paso); while (i < P.length - 2 && mt[i + 1] < s) i++; const f = (s - mt[i]) / (mt[i + 1] - mt[i]); x[k] = P[i][0] + (P[i + 1][0] - P[i][0]) * f; z[k] = P[i][1] + (P[i + 1][1] - P[i][1]) * f; }
    // Donde un pasaje no sigue del todo recto al siguiente, el tablero hace una curva suave
    for (let v = 0; v < 60; v++) for (const c of [x, z]) for (let k = 1; k < n - 1; k++) if (cruces.some(q => Math.abs(k * paso - q) < 34)) c[k] = c[k] * .5 + (c[k - 1] + c[k + 1]) * .25;
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), l = hipo(x[b] - x[a], z[b] - z[a]); tx[k] = (x[b] - x[a]) / l; tz[k] = (z[b] - z[a]) / l; suelo[k] = altura(x[k], z[k]); }
    const punta = c => (c.w || 13) / 2 + 4.4 + 6, extremo = (c, fin) => calles.get((fin ? c.b : c.a).slice(1)), pega0 = pega(C[0].P[0], P[0]), Cn = C.at(-1), pegaN = pega(Cn.P.at(-1), P.at(-1));
    const s0 = punta(extremo(C[0], !pega0)), s1 = L - punta(extremo(Cn, pegaN)) , en = s => { const q = Math.max(0, Math.min(n - 1, s / paso)), i = Math.min(n - 2, Math.floor(q)); return [i, q - i]; }, lee = (v, s) => { const [i, f] = en(s); return v[i] + (v[i + 1] - v[i]) * f; };
    // Altura del tablero: una curva por los puntos del perfil, medidos desde el suelo de cada sitio, y luego se le quitan las esquinas
    const donde = q => { const m = /^x([-+]\d+)?$/.exec(q); return m ? cruces[0] + (+m[1] || 0) : s0 + (s1 - s0) * q / 100; }, K = F.perfil.split(' ').map(q => { const [d, h] = q.split(':'), s = donde(d); return [s, lee(suelo, s) + +h]; });
    const pend0 = (lee(suelo, s0 + 2) - lee(suelo, s0)) / 2, pend1 = (lee(suelo, s1) - lee(suelo, s1 - 2)) / 2, tramo = (a, b) => (b[1] - a[1]) / (b[0] - a[0]);
    const M = K.map((q, k) => { if (!k) return pend0; if (k === K.length - 1) return pend1; const a = tramo(K[k - 1], q), b = tramo(q, K[k + 1]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
    for (let k = 0, i = 0; k < n; k++) { const s = k * paso; if (s <= s0 || s >= s1) { y[k] = suelo[k]; continue; } while (i < K.length - 2 && s > K[i + 1][0]) i++; const [a, b] = [K[i], K[i + 1]], h = b[0] - a[0], u = (s - a[0]) / h, u2 = u * u, u3 = u2 * u; y[k] = (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * M[i] + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * h * M[i + 1]; }
    for (let v = 0; v < 5; v++) { let ant = y[0]; for (let k = 1; k < n - 1; k++) { const q = y[k]; if (k * paso > s0 - 4 && k * paso < s1 + 4) y[k] = q * .5 + (ant + y[k + 1]) * .25; ant = q; } }
    for (let k = 0; k < n; k++) { const f = ac((Math.min(k * paso - s0, s1 - k * paso)) / 14, 0, 1); y[k] = suelo[k] + (y[k] - suelo[k]) * f * f * (3 - 2 * f); } // en las bocas nace del suelo, sin escalón
    // Cuesta en cada punto, y lo que se inclina hacia un lado: en las bocas, como la calle; después, nada
    const cuesta = new Float64Array(n), ladea = new Float64Array(n); for (let k = 0; k < n; k++) { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), s = k * paso, f = 1 - ac((Math.min(s - s0, s1 - s) - 1) / 13, 0, 1), g = f * f * (3 - 2 * f); cuesta[k] = (y[b] - y[a]) / ((b - a) * paso); if (g > 0) ladea[k] = g * (altura(x[k] - tz[k] * 4, z[k] + tx[k] * 4) - altura(x[k] + tz[k] * 4, z[k] - tx[k] * 4)) / 8; }
    const calleDe = cruces.map((_, k) => { const a = C[k], b = C[k + 1]; return calles.get([a.a, a.b].find(q => q === b.a || q === b.b).slice(1)); });
    // Si la calle pasa en diagonal o el cruce se abre, sus bordes llegan más lejos: hasta ahí el tablero también tiene que ir volado, o el muro que lo sostiene se mete en la calzada
    const alcanza = k => { const c = calleDe[k], N = [C[k].a, C[k].b].find(q => q === C[k + 1].a || q === C[k + 1].b), V = [...calles.values()].filter(q => q === c || !q.callejon && (q.a === N || q.b === N)); let m = 0;
      for (let u = -26; u <= 26; u++) { const s = cruces[k] + u; if (s < s0 || s > s1 || Math.abs(u) <= m) continue; for (const d of [-1, -.5, 0, .5, 1]) { const px = lee(x, s) - lee(tz, s) * d * (MEDIO + 1.5), pz = lee(z, s) + lee(tx, s) * d * (MEDIO + 1.5); if (V.some(q => q.P.some((a, j) => { const b = q.P[j + 1]; if (!b) return false; const ex = b[0] - a[0], ez = b[1] - a[1], f = ac(((px - a[0]) * ex + (pz - a[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1); return hipo(a[0] + ex * f - px, a[1] + ez * f - pz) < q.w / 2 + .5; }))) { m = Math.abs(u); break; } } }
      return Math.max(c.w, 2 * (m + 1.2 - 5)); };
    const A = { ...F, id, C, n, paso, L, x, y, z, tx, tz, suelo, cuesta, ladea, s0, s1, cruces: cruces.map((s, k) => ({ s, w: alcanza(k) })), lee };
    // hondo: por debajo de la calle. tapado: con la calle o una sala por encima
    A.hondo = s => lee(y, s) < lee(suelo, s) - .25; A.tapado = s => lee(y, s) < lee(suelo, s) - GALIBO + .1;
    /** Altura en un punto del tablero, con la misma curva que pisa el coche */
    A.alto = (s, d = 0) => { const [i, u] = en(s); return hermite(A, i, u) + d * (ladea[i] + (ladea[i + 1] - ladea[i]) * u); };
    // Sobre la calle el tablero no llega al suelo
    A.vuela = s => A.cruces.some(c => Math.abs(s - c.s) < c.w / 2 + 5); A.k = lista.length; lista.push(A); porId[id] = A;
    // Tabla para buscar rápido: la línea avanza siempre en la dirección que une sus puntas
    const dx = x[n - 1] - x[0], dz = z[n - 1] - z[0], l = hipo(dx, dz); A.ux = dx / l; A.uz = dz / l; A.tabla = new Uint16Array(Math.ceil(l) + 2); for (let k = 0, i = 0; k < A.tabla.length; k++) { while (i < n - 2 && (x[i + 1] - x[0]) * A.ux + (z[i + 1] - z[0]) * A.uz < k) i++; A.tabla[k] = i; }
    for (let k = 0; k < n; k++) for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const q = Math.floor((x[k] + u * 6) / CEL) * 4096 + Math.floor((z[k] + v * 6) / CEL); if (!reja.has(q)) reja.set(q, []); if (!reja.get(q).includes(A)) reja.get(q).push(A); }
    // Barandas macizas: de suelo a techo en las rampas y solo a la altura del tablero sobre las calles. En lo hondo, las paredes de la zanja, que bajo la calle no asoman
    const pon = (px, pz, giro, w, d, ya, yb, mas) => guardar(Object.assign(caja(px, pz, giro, w, d), { ya, yb, tab: true }, mas));
    for (let k = 0; k < n - 1; k += 2) { const j = Math.min(n - 1, k + 2), a = (k + j) / 2, i = Math.floor(a), s = a * paso, h0 = y[k] - suelo[k], h1 = y[j] - suelo[j], bajo = Math.min(h0, h1) < -.2; if (!bajo && Math.max(h0, h1) < .25) continue; for (const l of [-1, 1]) { const d = l * (MEDIO + .7), g = Math.atan2(x[j] - x[k], z[j] - z[k]); pon((x[k] + x[j]) / 2 - tz[i] * d, (z[k] + z[j]) / 2 + tx[i] * d, g, 1.4, hipo(x[j] - x[k], z[j] - z[k]) + .3, bajo ? y[i] - 2 : A.vuela(s) ? y[i] - .6 : suelo[i] - 2, bajo ? suelo[i] + (A.vuela(s) ? -TECHO : 2) : y[i] + 6.5); } }
    // Embudo en cada boca, para no engancharse en la punta de la baranda
    for (const [s, g] of [[s0, 1], [s1, -1]]) { const [i] = en(s), X = lee(x, s), Z = lee(z, s); /* en su metro justo, no en el punto anterior de la línea */ for (const l of [-1, 1]) { const px = X + tx[i] * g * .6 - tz[i] * l * (MEDIO + 1.35), pz = Z + tz[i] * g * .6 + tx[i] * l * (MEDIO + 1.35); pon(px, pz, Math.atan2(tx[i] * g * .87 - -tz[i] * l * -.5, tz[i] * g * .87 - tx[i] * l * -.5 * -1), .6, 3.4, suelo[i] - 2, suelo[i] + 7, { embudo: true }); pon(X + tx[i] * g * 1.2 - tz[i] * l * (MEDIO + 1.05), Z + tz[i] * g * 1.2 + tx[i] * l * (MEDIO + 1.05), Math.atan2(tx[i], tz[i]), .94, .94, suelo[i] - 2, suelo[i] + 2, { boca: true }); } }
    // A cada lado de las calles que cruza: el muro que sostiene el tablero o, si pasa por debajo, el pretil que cierra la zanja
    for (const c of A.cruces) for (const g of [-1, 1]) { const s = c.s + g * (c.w / 2 + 5.4), [i] = en(s); const bajo = y[i] < suelo[i]; pon(lee(x, s), lee(z, s), Math.atan2(tx[i], tz[i]), MEDIO * 2 + 2, .8, bajo ? suelo[i] - TECHO + .2 : suelo[i] - 2, bajo ? suelo[i] + 4 : y[i] - .7, { muro: true }); }
  }
  const o = { A: null, s: 0, d: 0, y: 0, gx: 0, gz: 0, i: 0, techo: false }, pie = { i: 0, u: 0, d: 0, s: 0, tx: 0, tz: 0 };
  /** Punto de la línea de un atajo más cercano a (x, z). Devuelve siempre el mismo objeto */
  function junto(A, x, z) {
    let i = A.tabla[ac(Math.floor((x - A.x[0]) * A.ux + (z - A.z[0]) * A.uz), 0, A.tabla.length - 1)], u = 0;
    for (let v = 0; v < 3; v++) { u = ((x - A.x[i]) * A.tx[i] + (z - A.z[i]) * A.tz[i]) / A.paso; if (u < 0 && i > 0) i--; else if (u > 1 && i < A.n - 2) i++; else break; }
    // El pie de la perpendicular, con la dirección que lleva la línea justo ahí: así ni el metro ni el lado dan saltos de un trozo al siguiente
    let X = 0, Z = 0, tx = 0, tz = 0; for (let v = 0; v < 2; v++) { u = ac(u, 0, 1); X = A.x[i] + (A.x[i + 1] - A.x[i]) * u; Z = A.z[i] + (A.z[i + 1] - A.z[i]) * u; tx = A.tx[i] + (A.tx[i + 1] - A.tx[i]) * u; tz = A.tz[i] + (A.tz[i + 1] - A.tz[i]) * u; if (!v) u += ((x - X) * tx + (z - Z) * tz) / A.paso; }
    pie.i = i; pie.u = u; pie.d = -(x - X) * tz + (z - Z) * tx; pie.s = (i + u) * A.paso; pie.tx = tx; pie.tz = tz; return pie;
  }
  /** Tablero que hay sobre un punto, o null: altura, cuesta, metro y desplazamiento. Devuelve siempre el mismo objeto */
  function en(x, z) {
    const L = reja.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)); if (!L) return null;
    for (const A of L) {
      const t = (x - A.x[0]) * A.ux + (z - A.z[0]) * A.uz; if (t < 0 || t > A.tabla.length - 1) continue;
      const { i, u, d, s, tx, tz } = junto(A, x, z); if (Math.abs(d) > MEDIO || s < A.s0 || s > A.s1) continue; const p = A.cuesta[i] + (A.cuesta[i + 1] - A.cuesta[i]) * u, q = A.ladea[i] + (A.ladea[i + 1] - A.ladea[i]) * u;
      o.A = A; o.s = s; o.d = d; o.i = i; o.y = hermite(A, i, u) + q * d; o.gx = p * tx - q * tz; o.gz = p * tz + q * tx; o.techo = A.vuela(s) && A.hondo(s); return o;
    }
    return null;
  }
  /** La cámara de quien va por un atajo: dentro de sus paredes, sobre su suelo y bajo su techo. Cambia y devuelve el punto */
  function encerrar(A, p) {
    const q = junto(A, p.x, p.z), s = q.s; if (s < A.s0 || s > A.s1) return p; const e = q.d - ac(q.d, -4.2, 4.2); p.x += q.tz * e; p.z -= q.tx * e; const y = A.alto(s, q.d - e);
    p.y = Math.max(p.y, y + .75); if (A.tapado(s)) p.y = Math.min(p.y, y + 3.7); return p;
  }
  /** Lo mismo, pero solo si quien está a la altura `y` va por el tablero. Por la calle, encima o debajo, se pasa de largo */
  const sobre = (x, z, y) => { const q = en(x, z); return q && y > q.y - 1.3 && !(q.techo && y > q.y + 3.2) ? q : null; };
  return { lista, porId, en, sobre, encerrar };
}
