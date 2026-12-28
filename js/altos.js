// Los atajos que suben: andamios, azoteas, puentes. Un tablero corre por encima del pasaje y se llega a él por una rampa en cada punta,
// así que sirve en los dos sentidos. Es un segundo piso de verdad: quien va por arriba rueda por el tablero y quien cruza la calle pasa por debajo.
import { global, PASOS } from './ciudades.js';

export const MEDIO = 4.7; // medio ancho del tablero
const GALIBO = 4.9, CEL = 12, PASO = 2; // altura libre sobre las calles
const pega = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .5;

/** Une varias calles seguidas en una sola línea. cruces: metros a los que se pasa de una a otra */
export function enlazar(C) {
  let P = C[0].P.slice(); const cruces = []; const largo = L => L.reduce((s, p, i) => i ? s + Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0, 0);
  for (let k = 1; k < C.length; k++) {
    let R = C[k].P.slice(); if (k === 1 && (pega(P[0], R[0]) || pega(P[0], R.at(-1)))) P.reverse(); if (pega(P.at(-1), R.at(-1))) R = R.reverse(); if (!pega(P.at(-1), R[0])) throw new Error('los pasajes no se tocan ' + C.map(c => c.id));
    cruces.push(largo(P)); P = [...P, ...R.slice(1)];
  }
  return { P, cruces, largo: largo(P) };
}

export function crearAltos({ calles, altura, guardar, caja }) {
  const lista = [], reja = new Map(), porId = {};
  for (const [id, F] of Object.entries(PASOS)) {
    const C = F.celdas.map(c => calles.get('c' + global(F.ciudad + ':' + c))), { P, cruces, largo: L } = enlazar(C), ac = [0]; for (let i = 1; i < P.length; i++) ac.push(ac[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const n = Math.round(L / PASO) + 1, paso = L / (n - 1), x = new Float64Array(n), z = new Float64Array(n), y = new Float64Array(n), suelo = new Float64Array(n), tx = new Float64Array(n), tz = new Float64Array(n);
    for (let k = 0, i = 0; k < n; k++) { const s = Math.min(L, k * paso); while (i < P.length - 2 && ac[i + 1] < s) i++; const f = (s - ac[i]) / (ac[i + 1] - ac[i]); x[k] = P[i][0] + (P[i + 1][0] - P[i][0]) * f; z[k] = P[i][1] + (P[i + 1][1] - P[i][1]) * f; }
    // Donde un pasaje no sigue del todo recto al siguiente, el tablero hace una curva suave
    for (let v = 0; v < 60; v++) for (const c of [x, z]) for (let k = 1; k < n - 1; k++) if (cruces.some(q => Math.abs(k * paso - q) < 34)) c[k] = c[k] * .5 + (c[k - 1] + c[k + 1]) * .25;
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), l = Math.hypot(x[b] - x[a], z[b] - z[a]); tx[k] = (x[b] - x[a]) / l; tz[k] = (z[b] - z[a]) / l; suelo[k] = altura(x[k], z[k]); }
    const punta = c => (c.w || 13) / 2 + 4.4 + 6, extremo = (c, fin) => calles.get((fin ? c.b : c.a).slice(1)), pega0 = pega(C[0].P[0], P[0]), Cn = C.at(-1), pegaN = pega(Cn.P.at(-1), P.at(-1));
    const s0 = punta(extremo(C[0], !pega0)), s1 = L - punta(extremo(Cn, pegaN)) , en = s => { const q = Math.max(0, Math.min(n - 1, s / paso)), i = Math.min(n - 2, Math.floor(q)); return [i, q - i]; }, lee = (v, s) => { const [i, f] = en(s); return v[i] + (v[i + 1] - v[i]) * f; };
    // Altura del tablero: rampas y alturas en cada punta se eligen para que suba lo más posible sin empinarse, aunque la calle ya vaya cuesta arriba.
    // Sobre las calles que cruza siempre queda sitio para pasar por debajo
    const perfil = q => q <= 0 ? 0 : q >= 1 ? 1 : F.salto ? .55 * q + .45 * q * q : q < .22 ? q * q / .3432 : q > .78 ? 1 - (1 - q) * (1 - q) / .3432 : (q - .11) / .78, hueco = s1 - s0, cruza = Uint8Array.from(suelo, (_, k) => cruces.some(c => Math.abs(k * paso - c) < 9) ? 1 : 0), prueba = new Float64Array(n); let mejor = Infinity;
    for (let a = .16; a < .5; a += .06) for (let b = .16; b < .5; b += .06) for (let c = .4; c <= 1.25; c += .2) for (let d = .4; d <= 1.25; d += .2) {
      const r0 = hueco * a, r1 = hueco * b, y0 = lee(suelo, s0 + r0) + F.h * c, y1 = lee(suelo, s1 - r1) + F.h * d; let cuesta = 0, falta = 0, alto = 0;
      for (let k = 0; k < n; k++) { const s = k * paso, u = Math.max(0, Math.min(1, (s - s0 - r0) / (hueco - r0 - r1))), f = Math.min(perfil((s - s0) / r0), perfil((s1 - s) / r1)); prueba[k] = suelo[k] + (y0 + (y1 - y0) * u - suelo[k]) * f; falta = Math.max(falta, cruza[k] ? suelo[k] + GALIBO + .4 - prueba[k] : f === 1 ? suelo[k] + 1.2 - prueba[k] : 0); if (k) cuesta = Math.max(cuesta, Math.abs(prueba[k] - prueba[k - 1]) / paso); alto += prueba[k] - suelo[k]; }
      const nota = falta * 100 + Math.max(0, cuesta - .26) * 300 - alto / n; if (nota < mejor) { mejor = nota; y.set(prueba); }
    }
    const calleDe = cruces.map((_, k) => { const a = C[k], b = C[k + 1]; return calles.get([a.a, a.b].find(q => q === b.a || q === b.b).slice(1)); });
    const A = { ...F, id, C, n, paso, L, x, y, z, tx, tz, suelo, s0, s1, cruces: cruces.map((s, k) => ({ s, w: calleDe[k].w })), lee };
    // Sobre la calle el tablero no llega al suelo
    A.vuela = s => A.cruces.some(c => Math.abs(s - c.s) < c.w / 2 + 5); A.k = lista.length; lista.push(A); porId[id] = A;
    // Tabla para buscar rápido: la línea avanza siempre en la dirección que une sus puntas
    const dx = x[n - 1] - x[0], dz = z[n - 1] - z[0], l = Math.hypot(dx, dz); A.ux = dx / l; A.uz = dz / l; A.tabla = new Uint16Array(Math.ceil(l) + 2); for (let k = 0, i = 0; k < A.tabla.length; k++) { while (i < n - 2 && (x[i + 1] - x[0]) * A.ux + (z[i + 1] - z[0]) * A.uz < k) i++; A.tabla[k] = i; }
    for (let k = 0; k < n; k++) for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const q = Math.floor((x[k] + u * 6) / CEL) * 4096 + Math.floor((z[k] + v * 6) / CEL); if (!reja.has(q)) reja.set(q, []); if (!reja.get(q).includes(A)) reja.get(q).push(A); }
    // Barandas macizas: de suelo a techo en las rampas y solo a la altura del tablero sobre las calles. Nadie se cae y nadie se cuela por debajo
    const pon = (px, pz, giro, w, d, ya, yb, mas) => guardar(Object.assign(caja(px, pz, giro, w, d), { ya, yb, tab: true }, mas));
    for (let k = 0; k < n - 1; k += 2) { const j = Math.min(n - 1, k + 2), a = (k + j) / 2, i = Math.floor(a), s = a * paso; if (Math.max(y[k] - suelo[k], y[j] - suelo[j]) < .25) continue; for (const l of [-1, 1]) { const d = l * (MEDIO + .7), g = Math.atan2(x[j] - x[k], z[j] - z[k]); pon((x[k] + x[j]) / 2 - tz[i] * d, (z[k] + z[j]) / 2 + tx[i] * d, g, 1.4, Math.hypot(x[j] - x[k], z[j] - z[k]) + .3, A.vuela(s) ? y[i] - .6 : suelo[i] - 2, y[i] + 6.5); } }
    // Embudo en cada boca, para no engancharse en la punta de la baranda
    for (const [s, g] of [[s0, 1], [s1, -1]]) { const [i] = en(s); for (const l of [-1, 1]) { const px = x[i] + tx[i] * g * .6 - tz[i] * l * (MEDIO + 1.35), pz = z[i] + tz[i] * g * .6 + tx[i] * l * (MEDIO + 1.35); pon(px, pz, Math.atan2(tx[i] * g * .87 - -tz[i] * l * -.5, tz[i] * g * .87 - tx[i] * l * -.5 * -1), .6, 3.4, suelo[i] - 2, suelo[i] + 7, { embudo: true }); } }
    // Muro bajo el tablero a cada lado de las calles que cruza
    for (const c of A.cruces) for (const g of [-1, 1]) { const s = c.s + g * (c.w / 2 + 5.4), [i] = en(s); pon(x[i], z[i], Math.atan2(tx[i], tz[i]), MEDIO * 2 + 2, .8, suelo[i] - 2, y[i] - .7, { muro: true }); }
  }
  const o = { A: null, s: 0, d: 0, y: 0, gx: 0, gz: 0, i: 0 };
  /** Tablero que hay sobre un punto, o null: altura, cuesta, metro y desplazamiento. Devuelve siempre el mismo objeto */
  function en(x, z) {
    const L = reja.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)); if (!L) return null;
    for (const A of L) {
      const t = (x - A.x[0]) * A.ux + (z - A.z[0]) * A.uz; if (t < 0 || t > A.tabla.length - 1) continue; let i = A.tabla[Math.floor(t)], u = 0;
      for (let v = 0; v < 3; v++) { u = ((x - A.x[i]) * A.tx[i] + (z - A.z[i]) * A.tz[i]) / A.paso; if (u < 0 && i > 0) i--; else if (u > 1 && i < A.n - 2) i++; else break; }
      const d = -(x - A.x[i]) * A.tz[i] + (z - A.z[i]) * A.tx[i], s = (i + u) * A.paso; if (Math.abs(d) > MEDIO || s < A.s0 || s > A.s1) continue; const f = Math.max(0, Math.min(1, u)), p = (A.y[i + 1] - A.y[i]) / A.paso;
      o.A = A; o.s = s; o.d = d; o.i = i; o.y = A.y[i] + (A.y[i + 1] - A.y[i]) * f; o.gx = p * A.tx[i]; o.gz = p * A.tz[i]; return o;
    }
    return null;
  }
  /** Lo mismo, pero solo si quien está a la altura `y` va por arriba. Por debajo se pasa de largo */
  const sobre = (x, z, y) => { const q = en(x, z); return q && y > q.y - 1.3 ? q : null; };
  return { lista, porId, en, sobre };
}
