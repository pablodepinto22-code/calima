// La ciudad abierta: calles, manzanas, edificios macizos, relieve y caminos. Todo es inventado. Sin gráficos.
// Metros; x este, z sur, y arriba. Es una cuadrícula deformada: ninguna calle es del todo recta.
import { azar, suave } from './ruido.js';
import { crearAfueras, MUNDO, poblar } from './afueras.js';

export const NX = 12, NZ = 9, BORDILLO = .15, ACERA = 4.4;
const PASO_X = 116, PASO_Z = 102, AV_X = [3, 6, 9], AV_Z = [2, 5, 8];
// Calles que no existen: ahí se juntan dos manzanas en una plaza, un parque o un solar grande. h: a lo largo de x
const SIN = { h: ['5,4', '2,7', '10,3', '1,2'], v: ['9,6', '7,7', '11,5'] };
// Manzanas partidas por un pasaje. v: de norte a sur; h: de oeste a este; ne, no, se, so: corta esa esquina en diagonal. Con «!» queda despejado porque hay carreras que saltan en él
const CALLEJONES = { '0,0': 'v!', '0,1': 'v!', '0,2': 'v!', '0,3': 'v!', '0,4': 'v', '0,5': 'v!', '0,6': 'h', '0,7': 'v!', '1,4': 'v', '1,5': 'h!', '1,7': 'v!', '2,0': 'h', '2,3': 'h!', '2,4': 'h!', '3,0': 'h!', '3,4': 'v', '3,5': 'v', '3,6': 'h!', '3,7': 'so', '4,1': 'h', '4,2': 'v', '4,3': 'v!', '4,4': 'v!', '4,5': 'v', '4,6': 'h!', '4,7': 'v!', '4,8': 'h!', '5,2': 'h!', '5,5': 'se', '5,7': 'h!', '5,8': 'v', '6,1': 'h!', '6,2': 'se', '6,6': 'h', '7,0': 'v', '7,2': 'v!', '7,3': 'v!', '7,4': 'v!', '7,5': 'so', '7,8': 'v', '8,1': 'h', '8,5': 'h', '8,7': 'v!', '9,0': 'h!', '9,2': 'v!', '9,4': 'h!', '9,7': 'v!', '9,8': 'v', '10,0': 'h!', '10,1': 'v', '10,4': 'v!', '10,6': 'v!', '10,7': 'v!', '11,0': 'h!', '11,2': 'se', '11,3': 'h!', '11,4': 'v!', '11,7': 'v!', '11,8': 'se' };
const ACERA_PASAJE = 1.6; // en los pasajes las casas se arriman: 12 metros de pared a pared
const ABIERTAS = { '5,3': 'plaza', '5,4': 'plaza', '2,6': 'parque', '2,7': 'parque', '9,5': 'parque', '8,6': 'nave', '7,1': 'plaza', '0,8': 'plaza' };

export const barrioDe = (cx, cz) => cx >= 4 && cx <= 7 && cz >= 1 && cz <= 6 ? 'torres' : cx < 4 && cz < 4 ? 'riscos' : cx >= 8 && cz < 4 ? 'picon' : cx >= 5 && cz >= 6 || cx >= 9 ? 'darsena' : 'ensanche';

// Relieve: el puerto está a ras de mar y la ciudad sube hacia el noroeste, con lomas que se notan al pasar rápido
export function alturaCiudad(x, z) {
  const sube = suave(330, -430, z), oeste = suave(330, -520, x), llano = suave(430, 300, z);
  return 5.6 + 25 * sube * (.35 + .65 * oeste) + llano * (1.9 * Math.sin(x / 61 + .6) * Math.sin(z / 73) + 1.1 * Math.sin(z / 39 + x / 160) + 7 * Math.exp(-((x - 60) ** 2 + (z + 190) ** 2) / 26000));
}
// Avenidas que siguen fuera de la ciudad: hacia dónde salen (u, v de la cuadrícula) y cuánto miden de ancho
const SALIDAS = { '3,0': [0, -1], '9,0': [0, -1], '0,5': [-1, 0], '12,5': [1, 0], '12,8': [1, 0] }, ANCHO_SALIDA = { '12,8': 15 };

// Cada barrio tiene su trazado: Las Torres, a cordel; Los Riscos, retorcido; El Picón gira alrededor de su cono. En sus bordes todos casan
const zona = (u, v, u0, u1, v0, v1) => suave(u0, u0 + 1, u) * suave(u1, u1 - 1, u) * suave(v0, v0 + 1, v) * suave(v1, v1 - 1, v);
const base = (u, v) => {
  const k = Math.max(0, 1 - ((u - 10) ** 2 + (v - 2) ** 2) / 4) ** 2 * .50, c = Math.cos(k), s = Math.sin(k), du = (u - 10) * PASO_X, dv = (v - 2) * PASO_Z, x = (10 - NX / 2) * PASO_X + du * c - dv * s, z = (2 - NZ / 2) * PASO_Z + du * s + dv * c;
  const r = zona(u, v, .2, 4.4, .5, 4.6), q = 1 - .8 * zona(u, v, 3.6, 8.4, .6, 7.4), T = Math.PI;
  return [x + q * (24 * Math.sin(z / 88 + 1.1) + 11 * Math.sin(x / 140 + z / 210)) + r * 21 * Math.sin(T * (v * .92 + u * .34) + .4), z + q * (25 * Math.sin(x / 101 + .5) + 9 * Math.sin(z / 130 + x / 230)) + r * 19 * Math.sin(T * (u * .86 - v * .3) + 1.1)];
};
const clave = (i, j) => i + ',' + j;
const largoDe = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };

// Desplaza una línea hacia su derecha (d > 0) mirando en el sentido de la marcha
function paralela(P, d) {
  return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1, q = typeof d === 'function' ? d(p) : d; return [p[0] - z / l * q, p[1] + x / l * q]; });
}
// Distancia de un punto a una línea quebrada
export const cercaDe = (P, x, z) => { let m = Infinity; for (let i = 1; i < P.length; i++) { const a = P[i - 1], ux = P[i][0] - a[0], uz = P[i][1] - a[1], f = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(x - a[0] - ux * f, z - a[1] - uz * f)); } return m; };
const cruce = (a, b, c, d) => { const rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], k = rx * sz - rz * sx; if (Math.abs(k) < 1e-9) return null; const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / k, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / k; return t >= -1e-6 && t <= 1 + 1e-6 && u >= -1e-6 && u <= 1 + 1e-6 ? [a[0] + rx * t, a[1] + rz * t] : null; };
// Quita `m` metros del final de una línea
function recortar(P, m) { const Q = P.slice(); while (Q.length > 1) { const a = Q[Q.length - 2], b = Q[Q.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > m) { Q[Q.length - 1] = [b[0] + (a[0] - b[0]) * m / l, b[1] + (a[1] - b[1]) * m / l]; break; } m -= l; Q.pop(); } return Q; }

// Contorno de una manzana: cada lado metido hacia dentro medio ancho de su calle, con las esquinas redondas
function contorno(lados, radio = 10) {
  const O = lados.map(l => paralela(l.P, l.m)), n = O.length, esquina = [];
  for (let k = 0; k < n; k++) {
    const A = O[k], B = O[(k + 1) % n]; let hecho = null;
    for (let i = A.length - 1; i > Math.max(0, A.length - 14) && !hecho; i--) for (let j = 0; j < Math.min(B.length - 1, 13); j++) { const p = cruce(A[i - 1], A[i], B[j], B[j + 1]); if (p) { hecho = p; A.length = i; A.push(p); B.splice(0, j + 1, p); break; } }
    esquina.push(hecho);
  }
  const sal = [];
  for (let k = 0; k < n; k++) {
    const antes = esquina[(k + n - 1) % n], fin = esquina[k], L = largoDe(O[k]), r = Math.min(radio, L * .4); let Q = O[k]; if (fin) Q = recortar(Q, r); if (antes) Q = recortar(Q.slice().reverse(), r).reverse();
    sal.push(...Q); if (fin) { const N = O[(k + 1) % n], L2 = largoDe(N), a = Q[Q.length - 1], b = recortar(N.slice().reverse(), Math.min(radio, L2 * .4)).at(-1); for (let q = 1; q < 6; q++) { const t = q / 6; sal.push([0, 1].map(e => (1 - t) ** 2 * a[e] + 2 * t * (1 - t) * fin[e] + t * t * b[e])); } }
  }
  return sal.filter((p, i) => { const q = sal[(i + sal.length - 1) % sal.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .05; });
}
export const dentroDe = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
export { paralela };

export const caja = (x, z, giro, w, d) => ({ x, z, giro, c: Math.cos(giro), s: Math.sin(giro), hx: w / 2, hz: d / 2 });
export const pisa = (a, b, m) => { // ejes separadores
  const dx = b.x - a.x, dz = b.z - a.z; for (const [p, q] of [[a, b], [b, a]]) for (const [ux, uz, h] of [[p.c, -p.s, p.hx], [p.s, p.c, p.hz]]) { const d = Math.abs(dx * ux + dz * uz), e = h + Math.abs(q.c * ux - q.s * uz) * q.hx + Math.abs(q.s * ux + q.c * uz) * q.hz; if (d > e + m) return false; } return true;
};

let hecho = null;
/** El plano entero de la ciudad. Se calcula una vez y siempre sale igual. */
export function crearCallejero() {
  if (hecho) return hecho;
  const r = azar(2026), calles = new Map(), nodos = new Map(), K = 20;
  const nodo = (id, p) => { if (!nodos.has(id)) nodos.set(id, { id, x: p[0], z: p[1], vecinos: [] }); return nodos.get(id); };
  const HECHURA = { torres: [15.2, 20, .25], darsena: [15.4, 18, .6], riscos: [12.4, 18, 1.35], picon: [13.4, 18, 1], ensanche: [13.4, 18, 1] }, hechura = (tipo, i, j) => HECHURA[barrioDe(Math.min(i, NX - 1), Math.min(j, NZ - 1))]; // calle, avenida y cuánto se comba
  const ancho = (tipo, i, j) => (tipo === 'v' ? AV_X.includes(i) : AV_Z.includes(j)) ? hechura(tipo, i, j)[1] : tipo === 'h' && j === NZ ? 17 : hechura(tipo, i, j)[0];
  // Calles: cada tramo se comba un poco hacia un lado
  for (const tipo of ['h', 'v']) for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    if (tipo === 'h' ? i === NX : j === NZ) continue; const comba = (r() < .5 ? -1 : 1) * (3 + r() * 5), id = tipo + clave(i, j); if (SIN[tipo].includes(clave(i, j))) continue;
    const w = ancho(tipo, i, j), k0 = w > 16 ? .45 : hechura(tipo, i, j)[2], P = []; for (let k = 0; k <= K; k++) { const f = k / K, p = tipo === 'h' ? base(i + f, j) : base(i, j + f), b = comba * k0 * Math.sin(Math.PI * f) ** 2; P.push(tipo === 'h' ? [p[0], p[1] + b] : [p[0] + b, p[1]]); }
    calles.set(id, { id, tipo, i, j, w, P, a: clave(i, j), b: tipo === 'h' ? clave(i + 1, j) : clave(i, j + 1), largo: largoDe(P), medio: null });
  }
  const C = (tipo, i, j) => calles.get(tipo + clave(i, j));
  // Línea de borde aunque la calle no exista (afuera de la ciudad)
  const borde = (tipo, i, j) => { const P = []; for (let k = 0; k <= K; k++) { const f = k / K; P.push(tipo === 'h' ? base(i + f, j) : base(i, j + f)); } return P; };
  for (const [cel, tipo] of Object.entries(CALLEJONES)) {
    const [i, j] = cel.split(',').map(Number), forma = tipo.replace('!', ''), lado = { n: ['h', i, j], s: ['h', i, j + 1], o: ['v', i, j], e: ['v', i + 1, j] }, [la, lb] = { v: 'ns', h: 'oe' }[forma] || [forma[0], forma[1]], A = C(...lado[la]), B = C(...lado[lb]); if (!A || !B) throw new Error('callejón sin calle ' + cel);
    A.medio = B.medio = true; const p = A.P[K / 2], q = B.P[K / 2], P = [], L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, nz = (q[0] - p[0]) / L, quiebro = (r() < .5 ? -1 : 1) * (tipo.endsWith('!') ? .4 : 4); for (let k = 0; k <= K; k++) { const f = k / K, b = quiebro * Math.sin(Math.PI * 2 * f) * Math.sin(Math.PI * f); P.push([p[0] + (q[0] - p[0]) * f + nx * b, p[1] + (q[1] - p[1]) * f + nz * b]); }
    calles.set('c' + cel, { id: 'c' + cel, tipo: 'c', forma, salto: tipo.endsWith('!'), i, j, w: 8.6, P, a: 'm' + A.id, b: 'm' + B.id, largo: largoDe(P), callejon: true });
  }
  // Grafo: las calles con un callejón en medio se parten en dos
  const unir = (a, b, calle, P) => { const A = nodo(a, P[0]), B = nodo(b, P[P.length - 1]), l = largoDe(P); A.vecinos.push({ a: B, calle, P, l }); B.vecinos.push({ a: A, calle, P: P.slice().reverse(), l }); };
  for (const c of calles.values()) if (c.medio) { const m = 'm' + c.id; unir(c.a, m, c, c.P.slice(0, K / 2 + 1)); unir(m, c.b, c, c.P.slice(K / 2)); } else unir(c.a, c.b, c, c.P);

  const salida = id => { const [i, j] = id.split(',').map(Number), [u, v] = SALIDAS[id]; return { p: base(i, j), recta: [.14, .28, .42, .56, .72].map(k => base(i + u * k, j + v * k * 1.1)) }; }, abre = id => SALIDAS[id] ? (ANCHO_SALIDA[id] || 18) / 2 : 0;

  // --- Manzanas -----------------------------------------------------------------
  const manzanas = [], vistas = new Set(), rev = P => P.slice().reverse();
  const lado = (tipo, i, j, alReves) => { const c = C(tipo, i, j), P = c ? c.P : borde(tipo, i, j); return { P: alReves ? rev(P) : P, m: c ? c.w / 2 : 0 }; };
  const alta = (lados, datos) => { const P = contorno(lados), pasaje = lados.filter(l => l.pasaje).map(l => l.P); let cx = 0, cz = 0; for (const p of P) { cx += p[0] / P.length; cz += p[1] / P.length; } manzanas.push({ k: manzanas.length, P, x: cx, z: cz, R: Math.max(...P.map(p => Math.hypot(p[0] - cx, p[1] - cz))), pasaje, ...datos }); };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const cel = clave(i, j); if (vistas.has(cel)) continue; const datos = { cel, barrio: barrioDe(i, j), uso: ABIERTAS[cel] || 'casas' };
    if (SIN.h.includes(clave(i, j + 1))) { vistas.add(clave(i, j + 1)); alta([lado('h', i, j), lado('v', i + 1, j), lado('v', i + 1, j + 1), lado('h', i, j + 2, true), lado('v', i, j + 1, true), lado('v', i, j, true)], datos); continue; }
    if (SIN.v.includes(clave(i + 1, j))) { vistas.add(clave(i + 1, j)); alta([lado('h', i, j), lado('h', i + 1, j), lado('v', i + 2, j), lado('h', i + 1, j + 1, true), lado('h', i, j + 1, true), lado('v', i, j, true)], datos); continue; }
    const T = lado('h', i, j), D = lado('v', i + 1, j), B = lado('h', i, j + 1, true), I = lado('v', i, j, true), c = calles.get('c' + cel), h = K / 2, med = (l, a, b) => ({ ...l, P: l.P.slice(a, b) });
    const ida = c && { P: c.P, m: c.w / 2, pasaje: true }, vuelta = c && { P: rev(c.P), m: c.w / 2, pasaje: true }, hasta = l => med(l, 0, h + 1), desde = l => med(l, h);
    for (const L of !c ? [[T, D, B, I]] : {
      v: () => [[hasta(T), ida, desde(B), I], [desde(T), D, hasta(B), vuelta]], h: () => [[T, hasta(D), vuelta, desde(I)], [ida, desde(D), B, hasta(I)]],
      ne: () => [[desde(T), hasta(D), vuelta], [hasta(T), ida, desde(D), B, I]], no: () => [[desde(I), hasta(T), ida], [desde(T), D, B, hasta(I), vuelta]],
      se: () => [[desde(D), hasta(B), ida], [T, hasta(D), vuelta, desde(B), I]], so: () => [[desde(B), hasta(I), vuelta], [T, D, hasta(B), ida, desde(I)]],
    }[c.forma]()) alta(L, datos);
  }
  // Orla: la última fila de casas por fuera; al sur, el muelle
  const FUERA = .56, orla = (u0, v0, u1, v1, dentro, w, datos, corta = []) => { const S = []; const L = (a, b) => { const P = []; for (let k = 0; k <= K; k++) { const f = k / K; P.push(base(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)); } return P; }; const E = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (let q = 0; q < 4; q++) S.push({ P: q === dentro.q ? dentro.P : L(E[q], E[(q + 1) % 4]), m: q === dentro.q ? w / 2 : corta[q] || 0 }); alta(S, { cel: '', uso: 'casas', orla: true, ...datos }); };
  for (let i = -1; i <= NX; i++) {
    const u0 = i < 0 ? -FUERA : i, u1 = i < 0 ? 0 : i === NX ? NX + FUERA : i + 1, c = C('h', i, 0), s = C('h', i, NZ), b = barrioDe(Math.max(0, Math.min(NX - 1, i)), 0);
    orla(u0, -FUERA, u1, 0, c ? { q: 2, P: rev(c.P) } : { q: -1 }, c?.w || 0, { barrio: b }, [0, abre(clave(i + 1, 0)), 0, abre(clave(i, 0))]); orla(u0, NZ, u1, NZ + .26, s ? { q: 0, P: s.P } : { q: -1 }, s?.w || 0, { barrio: 'darsena', uso: 'muelle' });
  }
  for (let j = 0; j < NZ; j++) { const o = C('v', 0, j), e = C('v', NX, j); orla(-FUERA, j, 0, j + 1, { q: 1, P: o.P }, o.w, { barrio: barrioDe(0, j) }, [j ? abre(clave(0, j)) : 0, 0, abre(clave(0, j + 1))]); orla(NX, j, NX + FUERA, j + 1, { q: 3, P: rev(e.P) }, e.w, { barrio: barrioDe(NX - 1, j) }, [j ? abre(clave(NX, j)) : 0, 0, abre(clave(NX, j + 1))]); }

  // --- Mapa de suelos: 0 vacío, 1 calzada, 2 acera, 3 solar (para las casas) ------
  let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9; for (const m of manzanas) for (const [x, z] of m.P) { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); } X0 = Math.floor(X0) - 2; Z0 = Math.floor(Z0) - 2; const W = Math.ceil(X1) + 3 - X0, H = Math.ceil(Z1) + 3 - Z0, suelo = new Uint8Array(W * H);
  const rellenar = (P, v) => { let a = 1e9, b = -1e9; for (const p of P) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (let z = Math.ceil(a - Z0 - .5); z + Z0 + .5 <= b; z++) { const q = z + Z0 + .5, c = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > q) !== (P[j][1] > q)) c.push((P[j][0] - P[i][0]) * (q - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]); c.sort((m, n) => m - n); for (let k = 0; k + 1 < c.length; k += 2) for (let x = Math.ceil(c[k] - X0 - .5); x + X0 + .5 <= c[k + 1]; x++) if (x >= 0 && x < W && z >= 0 && z < H) suelo[z * W + x] = v; } };
  const marco = []; for (let k = 0; k <= NX * 4; k++) marco.push(base(k / 4, 0)); for (let k = 1; k <= NZ * 4; k++) marco.push(base(NX, k / 4)); for (let k = 1; k <= NX * 4; k++) marco.push(base(NX - k / 4, NZ)); for (let k = 1; k < NZ * 4; k++) marco.push(base(0, NZ - k / 4)); rellenar(marco, 1); for (const id in SALIDAS) { const { p, recta } = salida(id), L = [p, ...recta], w = abre(id) + 1; rellenar([...paralela(L, -w), ...rev(paralela(L, w))], 1); }
  for (const c of calles.values()) if (!c.callejon) rellenar([...paralela(c.P, -c.w / 2 - 1), ...rev(paralela(c.P, c.w / 2 + 1))], 1);
  for (const m of manzanas) { rellenar(m.P, 2); m.solar = paralela(m.P, m.uso === 'muelle' ? 9 : !m.pasaje.length ? ACERA : p => m.pasaje.some(P => cercaDe(P, p[0], p[1]) < 4.5) ? ACERA_PASAJE : ACERA); rellenar(m.solar.filter(p => dentroDe(m.P, p[0], p[1])), 3); }
  // El resto de la isla. En la caja de la ciudad manda su relieve; fuera, el del monte, y entre los dos se pasa sin escalón
  const limites = { X0, X1, Z0, Z1 }, A = crearAfueras({ ciudad: alturaCiudad, salida, caja: limites }), PEGA = 26;
  for (const c of A.calles) { c.medio = false; calles.set(c.id, c); unir(c.a, c.b, c, c.P); }
  const altura = (x, z) => { const d = Math.max(X0 - x, x - X1, Z0 - z, z - Z1); return d <= 0 ? alturaCiudad(x, z) : d >= PEGA ? A.altura(x, z) : alturaCiudad(x, z) + (A.altura(x, z) - alturaCiudad(x, z)) * suave(0, PEGA, d); };
  const gradiente = (x, z, s = {}) => { const e = .8; s.x = (altura(x + e, z) - altura(x - e, z)) / (2 * e); s.z = (altura(x, z + e) - altura(x, z - e)) / (2 * e); return s; };
  const enCiudad = (x, z) => { const a = Math.floor(x - X0), b = Math.floor(z - Z0); return a < 0 || b < 0 || a >= W || b >= H ? 0 : suelo[b * W + a]; };
  /** 0 agua, 1 calzada, 2 acera, 3 solar, 4 campo, 5 pista de tierra */
  const en = (x, z) => enCiudad(x, z) || (x > X0 && x < X1 && z > zMuelle(x) ? 0 : A.en(x, z)), orilla = Array.from({ length: NX * 4 + 9 }, (_, k) => base(k / 4 - 1, NZ)), zMuelle = x => { let k = 0; while (k < orilla.length - 2 && orilla[k + 1][0] < x) k++; const [a, b] = [orilla[k], orilla[k + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };

  // --- Edificios: cajas macizas. Las primeras dan a la calle; las de dentro rellenan ---
  const CEL = 24, reja = new Map(), edificios = [], guardar = b => { const R = Math.hypot(b.hx, b.hz) + 1.3; for (let i = Math.floor((b.x - R) / CEL); i <= Math.floor((b.x + R) / CEL); i++) for (let j = Math.floor((b.z - R) / CEL); j <= Math.floor((b.z + R) / CEL); j++) { const k = i * 4096 + j; if (!reja.has(k)) reja.set(k, []); reja.get(k).push(b); } };
  const cabe = (b, junto, minimo = 3) => { for (const [u, v] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [0, 0]]) if (en(b.x + u * b.hx * b.c + v * b.hz * b.s, b.z - u * b.hx * b.s + v * b.hz * b.c) < minimo) return false; const R = Math.hypot(b.hx, b.hz); for (let i = Math.floor((b.x - R) / CEL); i <= Math.floor((b.x + R) / CEL); i++) for (let j = Math.floor((b.z - R) / CEL); j <= Math.floor((b.z + R) / CEL); j++) for (const o of reja.get(i * 4096 + j) || []) if (pisa(b, o, junto)) return false; return true; };
  const TALLA = { torres: [17, 30, 16, 23], darsena: [14, 26, 15, 22], riscos: [7.5, 13, 9, 12], picon: [11, 21, 12, 17], ensanche: [11, 19, 12, 16] };
  for (const m of manzanas) {
    if (m.uso === 'plaza' || m.uso === 'parque' || m.uso === 'muelle') continue; const [w0, w1, d0, d1] = TALLA[m.barrio], S = m.solar, L = largoDe([...S, S[0]]), f = azar(977 + m.k * 131);
    const pos = s => { let q = ((s % L) + L) % L; for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (q <= l) return [a[0] + (b[0] - a[0]) * q / (l || 1), a[1] + (b[1] - a[1]) * q / (l || 1), Math.atan2(b[0] - a[0], b[1] - a[1])]; q -= l; } return [S[0][0], S[0][1], 0]; };
    for (let s = 0; s < L;) { let puesto = 0; const wa = w0 + f() * (w1 - w0), da = d0 + f() * (d1 - d0); for (const k of [1, .7, .5]) { const w = Math.max(6.4, wa * k), d = Math.max(7, da * (.55 + .45 * k)), a = pos(s), b = pos(s + w), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < w * .86) continue; const g = Math.atan2(dx, dz) + Math.PI / 2, nx = -dz / l, nz = dx / l, B = caja((a[0] + b[0]) / 2 + nx * (d / 2 + .5), (a[1] + b[1]) / 2 + nz * (d / 2 + .5), g, w, d); if (!dentroDe(m.P, B.x, B.z) || !cabe(B, .12)) continue; Object.assign(B, { frente: true, m: m.k, barrio: m.barrio }); edificios.push(B); guardar(B); puesto = w + .35; break; } s += puesto || 2.5; }
    const G = m.barrio === 'riscos' ? 11 : 19, t = Math.atan2(S[1][0] - S[0][0], S[1][1] - S[0][1]) + Math.PI / 2; for (let v = -m.R; v < m.R; v += G) for (let u = -m.R; u < m.R; u += G) { const w = G * (.7 + f() * .25), d = G * (.7 + f() * .25), c = Math.cos(t), q = Math.sin(t), B = caja(m.x + u * c + v * q, m.z - u * q + v * c, t, w, d); if (!dentroDe(m.P, B.x, B.z) || !cabe(B, .8)) continue; Object.assign(B, { frente: false, m: m.k, barrio: m.barrio }); edificios.push(B); guardar(B); }
  }
  // Otros macizos: troncos de los parques y farolas grandes. r: radio
  const macizos = [];
  for (const m of manzanas) if (m.uso === 'parque' || m.uso === 'plaza') { const f = azar(31 + m.k * 7), n = m.uso === 'parque' ? 30 : 9; for (let k = 0, q = 0; k < 400 && q < n; k++) { const x = m.x + (f() - .5) * 2 * m.R, z = m.z + (f() - .5) * 2 * m.R; if (en(x, z) !== 3 || !dentroDe(m.P, x, z) || macizos.some(o => Math.hypot(o.x - x, o.z - z) < (m.uso === 'parque' ? 7 : 11))) continue; const B = { ...caja(x, z, 0, .7, .7), arbol: true, m: m.k }; macizos.push(B); guardar(B); q++; } }

  // --- Lo que hay en las aceras: farolas (se tumban), árboles y coches (macizos) y trastos (se rompen) ---
  // corte: metros que el cruce le quita a la calle por cada punta
  const grueso = id => { let w = 0; for (const v of nodos.get(id).vecinos) w = Math.max(w, v.calle.w); return w; }, farolas = [], aparcados = [], muebles = [], f = azar(515);
  for (const c of calles.values()) { c.corte = c.fuera ? [c.a, c.b].map(id => c.tierra ? grueso(id) / 2 - 1 : /\d$/.test(id) && !id.includes(',') ? 0 : grueso(id) / 2 + 9) : c.callejon ? [c.a, c.b].map(id => (grueso(id) / 2 + 3) * (c.forma.length > 1 ? 1.42 : 1)) : [c.a, c.b].map(id => grueso(id) / 2 + 9); c.acum = [0]; for (let k = 1; k < c.P.length; k++) c.acum.push(c.acum[k - 1] + Math.hypot(c.P[k][0] - c.P[k - 1][0], c.P[k][1] - c.P[k - 1][1])); }
  // Punto de una calle a `s` metros de su origen y `d` a la derecha
  const puntoCalle = (c, s, d = 0) => { let k = 0; const A = c.acum; while (k < A.length - 2 && A[k + 1] < s) k++; const p = c.P[k], q = c.P[k + 1], l = A[k + 1] - A[k], u = (s - A[k]) / l, tx = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l; return { x: p[0] + (q[0] - p[0]) * u - tz * d, z: p[1] + (q[1] - p[1]) * u + tx * d, tx, tz, rumbo: Math.atan2(tx, tz) }; };
  const TRASTOS = { torres: ['terraza', 'puesto', 'conos', 'papelera', 'macetero', 'senal', 'buzon', 'cajas'], darsena: ['pales', 'bidones', 'cajas', 'conos', 'senal', 'papelera'], riscos: ['terraza', 'puesto', 'cajas', 'macetero', 'papelera', 'senal'], picon: ['bidones', 'pales', 'cajas', 'conos', 'senal', 'papelera'], ensanche: ['terraza', 'puesto', 'cajas', 'bidones', 'buzon', 'papelera', 'macetero', 'senal'] };
  const NUEVOS = { torres: ['motos', 'kiosco', 'marquesina', 'hidrante', 'cubos', 'banco', 'bolardos', 'cartel'], darsena: ['bombonas', 'cubos', 'bolardos', 'hidrante', 'sandias'], riscos: ['motos', 'sandias', 'banco', 'cubos', 'bombonas', 'hidrante', 'cartel'], picon: ['bombonas', 'cubos', 'hidrante', 'banco', 'motos'], ensanche: ['motos', 'kiosco', 'marquesina', 'hidrante', 'sandias', 'cubos', 'bombonas', 'banco'] };
  const GRANDES = { torres: ['cartelon'], darsena: ['bidonada', 'deposito', 'cartelon'], riscos: ['cartelon', 'deposito'], picon: ['bidonada', 'tolva', 'cartelon'], ensanche: ['cartelon', 'deposito'] };
  for (const c of calles.values()) {
    if (c.fuera) continue; const L = c.largo - c.corte[0] - c.corte[1], w = c.w / 2, medio = puntoCalle(c, c.largo / 2), b = barrioDe(Math.min(NX - 1, c.i), Math.min(NZ - 1, c.j)), mitad = s => c.medio && Math.abs(s - c.largo / 2) < 27; c.barrio = b;
    if (c.callejon) { const p = puntoCalle(c, c.largo / 2, w + .9); farolas.push({ ...p, lado: 1, brazo: 1.6, floja: true }); if (!c.salto) for (let s = c.corte[0] + 12, n = 0; s < c.largo - c.corte[1] - 8; s += 15 + f() * 9, n++) { const l = n % 2 ? 1 : -1, q = puntoCalle(c, s, l * (w - .75)); muebles.push({ ...q, lado: l, que: ['cajas', 'bidones', 'pales'][Math.floor(f() * 3)] }); } continue; }
    for (let k = 0; k * 32 < L; k++) {
      const s = c.corte[0] + k * 32, l = k % 2 ? 1 : -1; if (!k) for (const [u, q] of [[c.corte[0] + 1, 1], [c.largo - c.corte[1] - 1, -1]]) { const p = puntoCalle(c, u, q * (w + 1.15)); if (en(p.x, p.z) > 1) farolas.push({ ...p, lado: q, brazo: 3 }); }
      if (k && !mitad(s) && s < c.largo - c.corte[1] - 2) { const p = puntoCalle(c, s, l * (w + 1.15)); if (en(p.x, p.z) > 1) farolas.push({ ...p, lado: l, brazo: 3 }); if (c.w > 15) { const q = puntoCalle(c, s, -l * (w + 1.7)); if (en(q.x, q.z) > 1) { const B = { ...caja(q.x, q.z, 0, .5, .5), arbol: true, avenida: true }; macizos.push(B); guardar(B); } } }
      for (const lado of [-1, 1]) for (const e of [8, 16, 24]) {
        const q = s + e, z = f(), que = f(); if (q > c.largo - c.corte[1] - 7 || mitad(q)) continue; const p = puntoCalle(c, q, lado * (w + 1.28)); if (en(p.x, p.z) < 2) continue;
        if (z < .30) { const g = p.rumbo + (que < .3 ? Math.PI : 0) + (que - .5) * .05, B = caja(p.x, p.z, g, 1.76, 4.1); if (B && !macizos.some(o => Math.abs(o.x - p.x) < 5 && Math.abs(o.z - p.z) < 5)) { B.coche = true; macizos.push(B); guardar(B); aparcados.push({ x: p.x, z: p.z, giro: g, q: que, B }); } }
        else if (z < .56) muebles.push({ ...puntoCalle(c, q, lado * (w + 1.9)), lado, que: TRASTOS[b][Math.floor(que * TRASTOS[b].length)] });
        else if (z < .72) muebles.push({ ...puntoCalle(c, q, lado * (w + 1.9)), lado, nuevo: true, que: NUEVOS[b][Math.floor(que * NUEVOS[b].length)] });
      }
    }
  }

  // Alguna estructura grande que se viene abajo sobre la calle, donde quede acera libre
  { const f2 = azar(9091); for (const c of calles.values()) { if (c.fuera || c.callejon || c.w < 11 || f2() > .34) continue; const lado = f2() < .5 ? 1 : -1, L = GRANDES[c.barrio], que = L[Math.floor(f2() * L.length)]; for (let s = c.corte[0] + 14; s < c.largo - c.corte[1] - 14; s += 4) { const p = puntoCalle(c, s, lado * (c.w / 2 + 2.1)), lejos = l => l.every(o => Math.hypot(o.x - p.x, o.z - p.z) > 6.2); if (c.medio && Math.abs(s - c.largo / 2) < 30 || [1.2, 3.1].some(d => { const q = puntoCalle(c, s, lado * (c.w / 2 + d)); return en(q.x, q.z) < 2; }) || !lejos(muebles) || !lejos(aparcados) || !lejos(farolas) || !lejos(macizos.filter(m => m.arbol))) continue; muebles.push({ ...p, lado, que }); break; } } }

  const cerca = (x, z) => reja.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL));
  const B = poblar({ puntoCalle, altura, en }, A, { caja, pisa, guardar, cerca }); edificios.push(...B.edificios); farolas.push(...B.farolas); macizos.push(...B.macizos);

  // --- Buscar calle y camino ---------------------------------------------------
  const CP = 30, hilos = new Map(); for (const c of calles.values()) for (let k = 0; k < c.P.length - 1; k++) { const x = (c.P[k][0] + c.P[k + 1][0]) / 2, z = (c.P[k][1] + c.P[k + 1][1]) / 2, q = Math.floor(x / CP) * 4096 + Math.floor(z / CP); if (!hilos.has(q)) hilos.set(q, []); hilos.get(q).push([c, k]); }
  // La calle más cercana: rumbo, desplazamiento y ancho
  const calleEn = (x, z, sal = {}) => { let m = Infinity; const a = Math.floor(x / CP), b = Math.floor(z / CP); sal.calle = null; for (let i = a - 2; i <= a + 2; i++) for (let j = b - 2; j <= b + 2; j++) for (const [c, k] of hilos.get(i * 4096 + j) || []) { const p = c.P[k], q = c.P[k + 1], ux = q[0] - p[0], uz = q[1] - p[1], l2 = ux * ux + uz * uz, f = Math.max(0, Math.min(1, ((x - p[0]) * ux + (z - p[1]) * uz) / l2)), px = p[0] + ux * f, pz = p[1] + uz * f, d = (x - px) ** 2 + (z - pz) ** 2; if (d < m) { const l = Math.sqrt(l2); m = d; sal.calle = c; sal.k = k + f; sal.x = px; sal.z = pz; sal.tx = ux / l; sal.tz = uz / l; sal.dist = Math.sqrt(d); } } return sal.calle ? sal : null; };
  // Camino más corto por las calles entre dos puntos: lista de [x, z]
  function camino(x0, z0, x1, z1) {
    const A = calleEn(x0, z0, {}), B = calleEn(x1, z1, {}); if (!A || !B) return []; const K1 = c => c.P.length - 1, corta = (c, k0, k1) => { const s = [], d = k1 > k0 ? 1 : -1; for (let k = d > 0 ? Math.ceil(k0) : Math.floor(k0); d > 0 ? k <= k1 : k >= k1; k += d) s.push(c.P[k]); return s; };
    const extremos = c => c.medio ? [[c.a, 0], ['m' + c.id, K1(c) / 2], [c.b, K1(c)]] : [[c.a, 0], [c.b, K1(c)]]; if (A.calle === B.calle) return [[A.x, A.z], ...corta(A.calle, A.k, B.k), [B.x, B.z]];
    const D = new Map(), de = new Map(), cola = [], meter = (id, d, q) => { if (d < (D.get(id) ?? Infinity)) { D.set(id, d); de.set(id, q); cola.push([d, id]); } }; for (const [id, k] of extremos(A.calle)) meter(id, Math.abs(k - A.k) / K1(A.calle) * A.calle.largo, null);
    const meta = new Map(extremos(B.calle).map(([id, k]) => [id, Math.abs(k - B.k) / K1(B.calle) * B.calle.largo])); let mejor = Infinity, fin = null;
    while (cola.length) { let m = 0; for (let i = 1; i < cola.length; i++) if (cola[i][0] < cola[m][0]) m = i; const [d, id] = cola.splice(m, 1)[0]; if (d > D.get(id)) continue; if (d >= mejor) break; if (meta.has(id) && d + meta.get(id) < mejor) { mejor = d + meta.get(id); fin = id; } for (const v of nodos.get(id).vecinos) meter(v.a.id, d + v.l * (v.calle.callejon ? 1.25 : v.calle.tierra ? 1.5 : v.calle.zona === 'autopista' ? .8 : 1), { id, P: v.P }); }
    if (!fin) return []; const tr = []; let id = fin; while (de.get(id)) { tr.unshift(...de.get(id).P); id = de.get(id).id; } const kA = extremos(A.calle).find(q => q[0] === id)[1], kB = extremos(B.calle).find(q => q[0] === fin)[1]; return [[A.x, A.z], ...corta(A.calle, A.k, kA), ...tr, ...corta(B.calle, kB, B.k), [B.x, B.z]];
  }
  // Como calleEn, pero sin límite de distancia: para volver desde el monte
  const calleLejos = (x, z, sal = {}) => { const q = calleEn(x, z, sal); if (q) return q; let m = Infinity, p = null; for (const c of calles.values()) for (let k = 0; k < c.P.length; k += 4) { const d = (c.P[k][0] - x) ** 2 + (c.P[k][1] - z) ** 2; if (d < m) { m = d; p = c.P[k]; } } return calleEn(p[0], p[1], sal); };
  // Vuelta cerrada por una lista de nudos: entre dos seguidos se va por la carretera que los une, o recto por la cuadrícula
  function vuelta(L) {
    const S = [], N = L.map(n => n.includes(',') ? n : 'a-' + n); for (let q = 0; q < N.length; q++) {
      const a = N[q], b = N[(q + 1) % N.length]; if (a.includes(',') && b.includes(',')) { const [i, j] = a.split(',').map(Number), [k, l] = b.split(',').map(Number); S.push(...esquinas([[i, j], [k, l]], true)); continue; }
      // Un tramo puede estar partido por pistas de tierra: se siguen sus trozos
      const busca = (n, de, via, cam) => { for (const v of nodos.get(n).vecinos) { if (v.a.id === de || v.calle.tierra || !v.calle.fuera || via && v.calle.via !== via) continue; const R = [...cam, { calle: v.calle, P: v.P }]; if (v.a.id === b) return R; if (/\d$/.test(v.a.id) && !v.a.id.includes(',')) { const z = busca(v.a.id, n, v.calle.via, R); if (z) return z; } } return null; };
      const R = busca(a, null, null, []); if (!R) throw new Error(`no hay carretera de ${a} a ${b}`); S.push(...R);
    }
    const dir = (P, fin) => { const n = P.length - 1, k = Math.min(3, n), [p, q] = fin ? [P[n - k], P[n]] : [P[0], P[k]]; return Math.atan2(q[0] - p[0], q[1] - p[1]); };
    return S.map((t, i) => { const g = dir(t.P, false) - dir(S[(i + S.length - 1) % S.length].P, true); return { calle: t.calle, P: t.P, gira: Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) > .32 }; });
  }
  // Une esquinas en línea recta por la cuadrícula: [[i, j], ...] cerrada
  function esquinas(E, abierta = false) { const S = []; for (let q = 0; q < E.length - (abierta ? 1 : 0); q++) { const [a, b] = E[q], [c, d] = E[(q + 1) % E.length], di = Math.sign(c - a), dj = Math.sign(d - b); if ((di && dj) || (!di && !dj)) throw new Error(`tramo imposible ${E[q]} a ${c},${d}`); for (let i = a, j = b; i !== c || j !== d; i += di, j += dj) { const ca = di ? C('h', Math.min(i, i + di), j) : C('v', i, Math.min(j, j + dj)); if (!ca) throw new Error(`no hay calle en ${i},${j}`); S.push({ calle: ca, P: di + dj > 0 ? ca.P : rev(ca.P), gira: i === a && j === b }); } } return S; }
  return hecho = { calles: [...calles.values()], nodos, manzanas, edificios, macizos, farolas, aparcados, muebles, puntoCalle, altura, gradiente, en, cerca, calleEn, camino, esquinas, limites, base, enCiudad, vuelta, calleLejos, afueras: A, arboles: B.arboles, marcas: B.marcas, hitos: B.hitos, baranda: B.baranda, enPuente: (x, z) => B.baranda.some(b => Math.hypot(b.x - x, b.z - z) < 2.6), mundo: MUNDO };
}
