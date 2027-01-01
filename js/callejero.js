// El plano de la isla: las seis ciudades (calles, manzanas, edificios macizos y relieve) y los caminos que las unen. Todo es inventado. Sin gráficos.
// Metros; x este, z sur, y arriba. Cada ciudad es una cuadrícula deformada a su manera: su ficha está en ciudades.js.
import { azar, suave } from './ruido.js';
import { crearAfueras, MUNDO, poblar } from './afueras.js';
import { crearAltos } from './altos.js';
import { contornoDe, esCruce, separar } from './cruces.js';
import { noraysDe, patasDeGrua, rocasDeAfueras } from './obras.js';
import { CIUDADES, ciudadDeColumna, global, PASOS } from './ciudades.js';
import { hipo } from './hipo.js';
import { apurado, respiro } from './ceder.js';

export const BORDILLO = .15, ACERA = 4.4;
const ACERA_PASAJE = 1.6; // en los pasajes las casas se arriman: 12 metros de pared a pared
const clave = (i, j) => i + ',' + j;
const largoDe = P => { let l = 0; for (let i = 1; i < P.length; i++) l += hipo(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };

// Desplaza una línea hacia su derecha (d > 0) mirando en el sentido de la marcha
function paralela(P, d) {
  return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], z = b[1] - a[1], l = hipo(x, z) || 1, q = typeof d === 'function' ? d(p) : d; return [p[0] - z / l * q, p[1] + x / l * q]; });
}
// Distancia de un punto a una línea quebrada
export const cercaDe = (P, x, z) => { let m = Infinity; for (let i = 1; i < P.length; i++) { const a = P[i - 1], ux = P[i][0] - a[0], uz = P[i][1] - a[1], f = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, hipo(x - a[0] - ux * f, z - a[1] - uz * f)); } return m; };
const cruce = (a, b, c, d) => { const rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], k = rx * sz - rz * sx; if (Math.abs(k) < 1e-9) return null; const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / k, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / k; return t >= -1e-6 && t <= 1 + 1e-6 && u >= -1e-6 && u <= 1 + 1e-6 ? [a[0] + rx * t, a[1] + rz * t] : null; };
// Quita `m` metros del final de una línea
function recortar(P, m) { const Q = P.slice(); while (Q.length > 1) { const a = Q[Q.length - 2], b = Q[Q.length - 1], l = hipo(b[0] - a[0], b[1] - a[1]); if (l > m) { Q[Q.length - 1] = [b[0] + (a[0] - b[0]) * m / l, b[1] + (a[1] - b[1]) * m / l]; break; } m -= l; Q.pop(); } return Q; }

// Contorno de una manzana: cada lado metido hacia dentro medio ancho de su calle, con las esquinas redondas
// estira: si dos lados no llegan a cruzarse por unos centímetros, se alargan hasta que lo hacen. Si no, la esquina deja una aguja de acera en medio del cruce
function contorno(lados, radio = 10, estira = false) {
  const O = lados.map(l => paralela(l.P, l.m)), n = O.length, esquina = [], sigue = (a, b, m = 14) => { const l = hipo(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + (b[0] - a[0]) * m / l, b[1] + (b[1] - a[1]) * m / l]; };
  const suelta = (A, B) => { const a = A.at(-2), b = A.at(-1), [c, d] = B, ux = b[0] - a[0], uz = b[1] - a[1], vx = d[0] - c[0], vz = d[1] - c[1]; return hipo(b[0] - c[0], b[1] - c[1]) > .6 && Math.abs(ux * vz - uz * vx) > .35 * hipo(ux, uz) * hipo(vx, vz); };
  const busca = (A, B) => { for (let i = A.length - 1; i > Math.max(0, A.length - 14); i--) for (let j = 0; j < Math.min(B.length - 1, 13); j++) if (cruce(A[i - 1], A[i], B[j], B[j + 1])) return true; return false; };
  for (let k = 0; k < n; k++) {
    const A = O[k], B = O[(k + 1) % n]; let hecho = null; if (estira && !busca(A, B) && suelta(A, B)) { const a = sigue(A.at(-2), A.at(-1)), b = sigue(B[1], B[0]); A.push(a); B.unshift(b); if (!busca(A, B)) { A.pop(); B.shift(); } }
    for (let i = A.length - 1; i > Math.max(0, A.length - 14) && !hecho; i--) for (let j = 0; j < Math.min(B.length - 1, 13); j++) { const p = cruce(A[i - 1], A[i], B[j], B[j + 1]); if (p) { hecho = p; A.length = i; A.push(p); B.splice(0, j + 1, p); break; } }
    esquina.push(hecho);
  }
  const sal = [];
  for (let k = 0; k < n; k++) {
    const antes = esquina[(k + n - 1) % n], fin = esquina[k], L = largoDe(O[k]), r = Math.min(radio, L * .4); let Q = O[k]; if (fin) Q = recortar(Q, r); if (antes) Q = recortar(Q.slice().reverse(), r).reverse();
    sal.push(...Q); if (fin) { const N = O[(k + 1) % n], L2 = largoDe(N), a = Q[Q.length - 1], b = recortar(N.slice().reverse(), Math.min(radio, L2 * .4)).at(-1); for (let q = 1; q < 6; q++) { const t = q / 6; sal.push([0, 1].map(e => (1 - t) ** 2 * a[e] + 2 * t * (1 - t) * fin[e] + t * t * b[e])); } }
  }
  return sal.filter((p, i) => { const q = sal[(i + sal.length - 1) % sal.length]; return hipo(p[0] - q[0], p[1] - q[1]) > .05; });
}
export const dentroDe = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
export { paralela };

export const caja = (x, z, giro, w, d) => ({ x, z, giro, c: Math.cos(giro), s: Math.sin(giro), hx: w / 2, hz: d / 2 });
export const pisa = (a, b, m) => { // ejes separadores
  const dx = b.x - a.x, dz = b.z - a.z; for (const [p, q] of [[a, b], [b, a]]) for (const [ux, uz, h] of [[p.c, -p.s, p.hx], [p.s, p.c, p.hz]]) { const d = Math.abs(dx * ux + dz * uz), e = h + Math.abs(q.c * ux - q.s * uz) * q.hx + Math.abs(q.s * ux + q.c * uz) * q.hz; if (d > e + m) return false; } return true;
};

let hecho = null, enObras = null;
/** El plano entero de la isla. Se calcula una vez y siempre sale igual. */
export function crearCallejero() { if (!hecho || enObras) { enObras ||= trazar(); while (!enObras.next().done); enObras = null; } return hecho; }
/** Lo mismo, soltando el turno cada poco: más de un segundo seguido de cuentas dejaba congelada la pantalla de carga */
export async function prepararCallejero() { while (!hecho || enObras) { enObras ||= trazar(); if (enObras.next().done) enObras = null; else if (apurado()) await respiro(); } return hecho; }
function* trazar() {
  const r = azar(2026), calles = new Map(), nodos = new Map(), K = 20;
  const nodo = (id, p) => { if (!nodos.has(id)) nodos.set(id, { id, x: p[0], z: p[1], vecinos: [] }); return nodos.get(id); };
  // Calles: cada tramo se comba un poco hacia un lado
  yield; for (const U of CIUDADES) for (const tipo of ['h', 'v']) for (let j = 0; j <= U.nz; j++) for (let i = 0; i <= U.nx; i++) {
    if (tipo === 'h' ? i === U.nx : j === U.nz) continue; const comba = (r() < .5 ? -1 : 1) * (3 + r() * 5), id = tipo + clave(U.i0 + i, j); if (U.sin[tipo].includes(clave(i, j))) continue;
    const base = (u, v) => U.base(u, v), w = (tipo === 'v' ? U.avV.includes(i) : U.avH.includes(j)) || tipo === 'h' && U.muelle && j === U.nz ? U.avenida : U.calle, k0 = w === U.avenida ? Math.min(.45, U.comba) : U.comba, P = []; for (let k = 0; k <= K; k++) { const f = k / K, p = tipo === 'h' ? base(i + f, j) : base(i, j + f), b = comba * k0 * Math.sin(Math.PI * f) ** 2; P.push(tipo === 'h' ? [p[0], p[1] + b] : [p[0] + b, p[1]]); }
    calles.set(id, { id, tipo, i: U.i0 + i, j, w, P, a: clave(U.i0 + i, j), b: tipo === 'h' ? clave(U.i0 + i + 1, j) : clave(U.i0 + i, j + 1), largo: largoDe(P), medio: null, barrio: U.id });
  }
  const C = (tipo, i, j) => calles.get(tipo + clave(i, j));
  // Línea de borde aunque la calle no exista (afuera de la ciudad)
  const base = (i, j) => { const U = ciudadDeColumna(Math.max(0, Math.floor(i + .001))); return U.base(i - U.i0, j); }, borde = (tipo, i, j) => { const P = []; for (let k = 0; k <= K; k++) { const f = k / K; P.push(tipo === 'h' ? base(i + f, j) : base(i, j + f)); } return P; };
  // Los pasajes de los atajos: parten las manzanas que atraviesan. v: de norte a sur; h: de oeste a este
  yield; for (const [idP, S] of Object.entries(PASOS)) for (const celda of S.celdas) {
    const cel = global(S.ciudad + ':' + celda), [i, j] = cel.split(',').map(Number), forma = S.forma, lado = { n: ['h', i, j], s: ['h', i, j + 1], o: ['v', i, j], e: ['v', i + 1, j] }, [la, lb] = { v: 'ns', h: 'oe' }[forma] || [forma[0], forma[1]], A = C(...lado[la]), B = C(...lado[lb]); if (!A || !B) throw new Error('callejón sin calle ' + S.ciudad + ' ' + celda);
    A.medio = B.medio = true; const p = A.P[K / 2], q = B.P[K / 2], P = [], L = hipo(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, nz = (q[0] - p[0]) / L, quiebro = r() < .5 ? -.3 : .3; for (let k = 0; k <= K; k++) { const f = k / K, b = quiebro * Math.sin(Math.PI * 2 * f) * Math.sin(Math.PI * f); P.push([p[0] + (q[0] - p[0]) * f + nx * b, p[1] + (q[1] - p[1]) * f + nz * b]); }
    calles.set('c' + cel, { id: 'c' + cel, tipo: 'c', forma, paso: idP, barrio: S.ciudad, i, j, w: 8.6, P, a: 'm' + A.id, b: 'm' + B.id, largo: largoDe(P), callejon: true });
  }
  // Grafo: las calles con un callejón en medio se parten en dos
  const unir = (a, b, calle, P) => { const A = nodo(a, P[0]), B = nodo(b, P[P.length - 1]), l = largoDe(P); A.vecinos.push({ a: B, calle, P, l }); B.vecinos.push({ a: A, calle, P: P.slice().reverse(), l }); };
  yield; for (const c of calles.values()) if (c.medio) { const m = 'm' + c.id; unir(c.a, m, c, c.P.slice(0, K / 2 + 1)); unir(m, c.b, c, c.P.slice(K / 2)); } else unir(c.a, c.b, c, c.P);

  const salida = id => { const [i, j] = id.split(',').map(Number), U = ciudadDeColumna(i), a = i - U.i0, [u, v] = U.salidas[clave(a, j)]; return { p: U.base(a, j), recta: [.14, .28, .42, .56, .72].map(k => U.base(a + u * k, j + v * k)) }; };

  // --- Manzanas -----------------------------------------------------------------
  const manzanas = [], vistas = new Set(), rev = P => P.slice().reverse();
  const lado = (tipo, i, j, alReves) => { const c = C(tipo, i, j), P = c ? c.P : borde(tipo, i, j); return { P: alReves ? rev(P) : P, m: c ? c.w / 2 : 0 }; };
  const alta = (lados, datos) => { const P = contorno(lados), pasaje = lados.filter(l => l.pasaje).map(l => l.P); let cx = 0, cz = 0; for (const p of P) { cx += p[0] / P.length; cz += p[1] / P.length; } manzanas.push({ k: manzanas.length, P, x: cx, z: cz, R: Math.max(...P.map(p => hipo(p[0] - cx, p[1] - cz))), pasaje, lados, ...datos }); };
  yield; for (const U of CIUDADES) for (let j = 0; j < U.nz; j++) for (let q = 0; q < U.nx; q++) {
    const i = U.i0 + q, cel = clave(i, j), suyo = clave(q, j); if (vistas.has(cel)) continue; const datos = { cel, barrio: U.id, uso: U.abiertas[suyo] || 'casas' };
    if (U.sin.h.includes(clave(q, j + 1))) { vistas.add(clave(i, j + 1)); alta([lado('h', i, j), lado('v', i + 1, j), lado('v', i + 1, j + 1), lado('h', i, j + 2, true), lado('v', i, j + 1, true), lado('v', i, j, true)], datos); continue; }
    if (U.sin.v.includes(clave(q + 1, j))) { vistas.add(clave(i + 1, j)); alta([lado('h', i, j), lado('h', i + 1, j), lado('v', i + 2, j), lado('h', i + 1, j + 1, true), lado('h', i, j + 1, true), lado('v', i, j, true)], datos); continue; }
    const T = lado('h', i, j), D = lado('v', i + 1, j), B = lado('h', i, j + 1, true), I = lado('v', i, j, true), c = calles.get('c' + cel), h = K / 2, med = (l, a, b) => ({ ...l, P: l.P.slice(a, b) });
    const ida = c && { P: c.P, m: c.w / 2, pasaje: true }, vuelta = c && { P: rev(c.P), m: c.w / 2, pasaje: true }, hasta = l => med(l, 0, h + 1), desde = l => med(l, h);
    for (const L of !c ? [[T, D, B, I]] : {
      v: () => [[hasta(T), ida, desde(B), I], [desde(T), D, hasta(B), vuelta]], h: () => [[T, hasta(D), vuelta, desde(I)], [ida, desde(D), B, hasta(I)]],
      ne: () => [[desde(T), hasta(D), vuelta], [hasta(T), ida, desde(D), B, I]], no: () => [[desde(I), hasta(T), ida], [desde(T), D, B, hasta(I), vuelta]],
      se: () => [[desde(D), hasta(B), ida], [T, hasta(D), vuelta, desde(B), I]], so: () => [[desde(B), hasta(I), vuelta], [T, D, hasta(B), ida, desde(I)]],
    }[c.forma]()) alta(L, datos);
  }
  // Orla: la última fila de casas por fuera; en el puerto, el lado sur es el muelle. Con poco fondo no caben casas: queda un paseo
  yield; for (const U of CIUDADES) {
    const abre = (a, b) => U.salidas[clave(a, b)] ? 9 : 0, { n, e, s, o } = U.orla, B = (a, b) => U.base(a, b);
    const orla = (u0, v0, u1, v1, dentro, w, datos, corta = []) => { const S = [], L = (a, b) => { const P = []; for (let k = 0; k <= K; k++) { const f = k / K; P.push(B(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)); } return P; }, E = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (let q = 0; q < 4; q++) S.push({ P: q === dentro.q ? dentro.P : L(E[q], E[(q + 1) % 4]), m: q === dentro.q ? w / 2 : corta[q] || 0 }); alta(S, { cel: '', uso: 'casas', orla: true, barrio: U.id, ...datos }); };
    for (let i = -1; i <= U.nx; i++) {
      const u0 = i < 0 ? -o : i, u1 = i < 0 ? 0 : i === U.nx ? U.nx + e : i + 1, c = i >= 0 && i < U.nx && C('h', U.i0 + i, 0), d = i >= 0 && i < U.nx && C('h', U.i0 + i, U.nz);
      orla(u0, -n, u1, 0, c ? { q: 2, P: rev(c.P) } : { q: -1 }, c?.w || 0, { uso: n < .3 ? 'paseo' : 'casas' }, [0, abre(i + 1, 0), 0, abre(i, 0)]);
      orla(u0, U.nz, u1, U.nz + s, d ? { q: 0, P: d.P } : { q: -1 }, d?.w || 0, { uso: U.muelle ? 'muelle' : 'casas' }, U.muelle ? [] : [0, abre(i + 1, U.nz), 0, abre(i, U.nz)]);
    }
    for (let j = 0; j < U.nz; j++) { const a = C('v', U.i0, j), b = C('v', U.i0 + U.nx, j); orla(-o, j, 0, j + 1, { q: 1, P: a.P }, a.w, {}, [j ? abre(0, j) : 0, 0, abre(0, j + 1)]); orla(U.nx, j, U.nx + e, j + 1, { q: 3, P: rev(b.P) }, b.w, {}, [j ? abre(U.nx, j) : 0, 0, abre(U.nx, j + 1)]); }
  }

  // --- Mapa de suelos: 0 vacío, 1 calzada, 2 acera, 3 solar (para las casas) ------
  // Cada ciudad lleva su cuadro de suelo, de un metro por celda, y su caja: x0 a x1 y z0 a z1
  yield; for (const U of CIUDADES) { let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9; for (const m of manzanas) if (m.barrio === U.id) for (const [x, z] of m.P) { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); } X0 = Math.floor(X0) - 2; Z0 = Math.floor(Z0) - 2; U.limites = { X0, X1, Z0, Z1 }; U.W = Math.ceil(X1) + 3 - X0; U.H = Math.ceil(Z1) + 3 - Z0; U.suelo = new Uint8Array(U.W * U.H); }
  const rellenar = (U, P, v) => { const { W, H, suelo } = U, { X0, Z0 } = U.limites; let a = 1e9, b = -1e9; for (const p of P) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (let z = Math.ceil(a - Z0 - .5); z + Z0 + .5 <= b; z++) { const q = z + Z0 + .5, c = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > q) !== (P[j][1] > q)) c.push((P[j][0] - P[i][0]) * (q - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]); c.sort((m, n) => m - n); for (let k = 0; k + 1 < c.length; k += 2) for (let x = Math.ceil(c[k] - X0 - .5); x + X0 + .5 <= c[k + 1]; x++) if (x >= 0 && x < W && z >= 0 && z < H) suelo[z * W + x] = v; } };
  yield; for (const U of CIUDADES) {
    const marco = [], B = (a, b) => marco.push(U.base(a, b)); for (let k = 0; k <= U.nx * 4; k++) B(k / 4, 0); for (let k = 1; k <= U.nz * 4; k++) B(U.nx, k / 4); for (let k = 1; k <= U.nx * 4; k++) B(U.nx - k / 4, U.nz); for (let k = 1; k < U.nz * 4; k++) B(0, U.nz - k / 4); rellenar(U, marco, 1);
    for (const id in U.salidas) { const { p, recta } = salida(global(U.id + ':' + id)), L = [p, ...recta]; rellenar(U, [...paralela(L, -10), ...rev(paralela(L, 10))], 1); }
  }
  yield; for (const c of calles.values()) if (!c.callejon) rellenar(ciudadDeColumna(c.i), [...paralela(c.P, -c.w / 2 - 1), ...rev(paralela(c.P, c.w / 2 + 1))], 1);
  yield; for (const m of manzanas) { const U = CIUDADES.find(q => q.id === m.barrio); rellenar(U, m.P, 2); m.solar = paralela(m.P, m.uso === 'muelle' ? 9 : !m.pasaje.length ? ACERA : p => m.pasaje.some(P => cercaDe(P, p[0], p[1]) < 4.5) ? ACERA_PASAJE : ACERA); if (m.uso !== 'paseo') rellenar(U, m.solar.filter(p => dentroDe(m.P, p[0], p[1])), 3); }
  // El resto de la isla. En la caja de cada ciudad manda su relieve; fuera, el del monte, y entre los dos se pasa sin escalón
  const A = yield* crearAfueras({ ciudades: CIUDADES, salida }), PEGA = 26, CM = 32, mx = Math.ceil((MUNDO.X1 - MUNDO.X0) / CM), mz = Math.ceil((MUNDO.Z1 - MUNDO.Z0) / CM), cual = new Uint8Array(mx * mz);
  yield; for (const U of CIUDADES) { const c = U.limites, m = PEGA + 1; for (let j = Math.max(0, Math.floor((c.Z0 - m - MUNDO.Z0) / CM)); j <= Math.min(mz - 1, Math.floor((c.Z1 + m - MUNDO.Z0) / CM)); j++) for (let i = Math.max(0, Math.floor((c.X0 - m - MUNDO.X0) / CM)); i <= Math.min(mx - 1, Math.floor((c.X1 + m - MUNDO.X0) / CM)); i++) { if (cual[j * mx + i]) throw new Error('dos ciudades se tocan'); cual[j * mx + i] = U.k + 1; } }
  // La ciudad que hay en un punto o a menos de 26 metros de él
  const juntoA = (x, z) => { const i = Math.floor((x - MUNDO.X0) / CM), j = Math.floor((z - MUNDO.Z0) / CM); return i < 0 || j < 0 || i >= mx || j >= mz ? undefined : CIUDADES[cual[j * mx + i] - 1]; };
  yield; for (const c of A.calles) { c.medio = false; calles.set(c.id, c); unir(c.a, c.b, c, c.P); }
  const altura = (x, z) => { const U = juntoA(x, z); if (!U) return A.altura(x, z); const c = U.limites, d = Math.max(c.X0 - x, x - c.X1, c.Z0 - z, z - c.Z1); return d <= 0 ? U.alto(x, z) : d >= PEGA ? A.altura(x, z) : U.alto(x, z) + (A.altura(x, z) - U.alto(x, z)) * suave(0, PEGA, d); };
  // La carretera que sale de una ciudad se abre paso entre las últimas casas
  yield; for (const U of CIUDADES) for (const id in U.salidas) { const { p } = salida(global(U.id + ':' + id)), { X0, Z0 } = U.limites, a0 = Math.max(0, Math.floor(p[0] - X0 - 130)), a1 = Math.min(U.W - 1, a0 + 260), b0 = Math.max(0, Math.floor(p[1] - Z0 - 130)), b1 = Math.min(U.H - 1, b0 + 260); for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (U.suelo[b * U.W + a] !== 1 && A.en(X0 + a + .5, Z0 + b + .5) === 1) U.suelo[b * U.W + a] = 1; }
  const gradiente = (x, z, s = {}) => { const e = .8; s.x = (altura(x + e, z) - altura(x - e, z)) / (2 * e); s.z = (altura(x, z + e) - altura(x, z - e)) / (2 * e); return s; };
  const enCiudad = (x, z) => { const U = juntoA(x, z); if (!U) return 0; const a = Math.floor(x - U.limites.X0), b = Math.floor(z - U.limites.Z0); return a < 0 || b < 0 || a >= U.W || b >= U.H ? 0 : U.suelo[b * U.W + a]; };
  const D = CIUDADES.find(U => U.muelle), orilla = Array.from({ length: D.nx * 4 + 9 }, (_, k) => D.base(k / 4 - 1, D.nz)), zMuelle = x => { let k = 0; while (k < orilla.length - 2 && orilla[k + 1][0] < x) k++; const [a, b] = [orilla[k], orilla[k + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
  // Delante del muelle hay mar, aunque la caja de la ciudad llegue más allá
  const enDarsena = (x, z) => x > D.limites.X0 && x < D.limites.X1 && z > D.limites.Z1 - 60 && z > zMuelle(x);
  /** 0 agua, 1 calzada, 2 acera, 3 solar, 4 campo, 5 pista de tierra */
  const en = (x, z) => enCiudad(x, z) || (enDarsena(x, z) ? 0 : A.en(x, z));

  // --- Edificios: cajas macizas. Las primeras dan a la calle; las de dentro rellenan ---
  const CEL = 24, reja = new Map(), edificios = [], guardar = b => { const R = hipo(b.hx, b.hz) + 1.3; for (let i = Math.floor((b.x - R) / CEL); i <= Math.floor((b.x + R) / CEL); i++) for (let j = Math.floor((b.z - R) / CEL); j <= Math.floor((b.z + R) / CEL); j++) { const k = i * 4096 + j; if (!reja.has(k)) reja.set(k, []); reja.get(k).push(b); } };
  const cabe = (b, junto, minimo = 3) => { for (const [u, v] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [0, 0]]) if (en(b.x + u * b.hx * b.c + v * b.hz * b.s, b.z - u * b.hx * b.s + v * b.hz * b.c) < minimo) return false; const R = hipo(b.hx, b.hz); for (let i = Math.floor((b.x - R) / CEL); i <= Math.floor((b.x + R) / CEL); i++) for (let j = Math.floor((b.z - R) / CEL); j <= Math.floor((b.z + R) / CEL); j++) for (const o of reja.get(i * 4096 + j) || []) if (pisa(b, o, junto)) return false; return true; };
  const TALLA = { torres: [17, 30, 16, 23], darsena: [14, 26, 15, 22], riscos: [7.5, 13, 9, 12], picon: [11, 21, 12, 17], brezal: [8, 14, 9, 13], hangares: [20, 36, 18, 27] };
  yield; for (const m of manzanas) {
    if (m.uso === 'plaza' || m.uso === 'parque' || m.uso === 'muelle' || m.uso === 'paseo') continue; const [w0, w1, d0, d1] = TALLA[m.barrio], S = m.solar, L = largoDe([...S, S[0]]), f = azar(977 + m.k * 131);
    const pos = s => { let q = ((s % L) + L) % L; for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length], l = hipo(b[0] - a[0], b[1] - a[1]); if (q <= l) return [a[0] + (b[0] - a[0]) * q / (l || 1), a[1] + (b[1] - a[1]) * q / (l || 1), Math.atan2(b[0] - a[0], b[1] - a[1])]; q -= l; } return [S[0][0], S[0][1], 0]; };
    for (let s = 0; s < L;) { let puesto = 0; const wa = w0 + f() * (w1 - w0), da = d0 + f() * (d1 - d0); for (const k of [1, .7, .5]) { const w = Math.max(6.4, wa * k), d = Math.max(7, da * (.55 + .45 * k)), a = pos(s), b = pos(s + w), dx = b[0] - a[0], dz = b[1] - a[1], l = hipo(dx, dz); if (l < w * .86) continue; const g = Math.atan2(dx, dz) + Math.PI / 2, nx = -dz / l, nz = dx / l, B = caja((a[0] + b[0]) / 2 + nx * (d / 2 + .5), (a[1] + b[1]) / 2 + nz * (d / 2 + .5), g, w, d); if (!dentroDe(m.P, B.x, B.z) || !cabe(B, .12) || m.orla && [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]].some(([u, v]) => A.borde(B.x + u * B.hx * B.c + v * B.hz * B.s, B.z - u * B.hx * B.s + v * B.hz * B.c) < 1.5)) continue; Object.assign(B, { frente: true, m: m.k, barrio: m.barrio }); edificios.push(B); guardar(B); puesto = w + .35; break; } s += puesto || 2.5; }
    const G = { riscos: 11, brezal: 13, hangares: 27 }[m.barrio] || 19, t = Math.atan2(S[1][0] - S[0][0], S[1][1] - S[0][1]) + Math.PI / 2; for (let v = -m.R; v < m.R; v += G) for (let u = -m.R; u < m.R; u += G) { const w = G * (.7 + f() * .25), d = G * (.7 + f() * .25), c = Math.cos(t), q = Math.sin(t), B = caja(m.x + u * c + v * q, m.z - u * q + v * c, t, w, d); if (!dentroDe(m.P, B.x, B.z) || !cabe(B, .8)) continue; Object.assign(B, { frente: false, m: m.k, barrio: m.barrio }); edificios.push(B); guardar(B); }
  }
  // Otros macizos: troncos de los parques y farolas grandes. r: radio
  const macizos = [];
  yield; for (const m of manzanas) if (m.uso === 'plaza') for (const g of [0, Math.PI / 4]) guardar(caja(m.x, m.z, g, 8.2, 8.2)); // el monumento de la ciudad, con sus gradas: dos cuadros cruzados hacen el redondel
  yield; for (const m of manzanas) if (m.uso === 'parque' || m.uso === 'plaza') { const f = azar(31 + m.k * 7), n = m.uso === 'parque' ? 30 : 9; for (let k = 0, q = 0; k < 400 && q < n; k++) { const x = m.x + (f() - .5) * 2 * m.R, z = m.z + (f() - .5) * 2 * m.R; if (en(x, z) !== 3 || !dentroDe(m.P, x, z) || m.uso === 'plaza' && hipo(x - m.x, z - m.z) < 7 || macizos.some(o => hipo(o.x - x, o.z - z) < (m.uso === 'parque' ? 7 : 11))) continue; const B = { ...caja(x, z, 0, .7, .7), arbol: true, m: m.k }; macizos.push(B); guardar(B); q++; } }

  // Lo fijo de plazas, parques y paseos: jardineras, setos, bancos y faroles. Las piezas son de kit.js; aquí ocupan su sitio y paran al coche
  const blandas = [], AGUANTA = { banco: 2.2, seto: 2.2, jardinera: 8, farolin: 3 } /* m/s: por debajo, paran al coche como un muro */, jardin = [], TALLAS = { banco: [1.9, .6], seto: [1.52, .55], jardinera: [3.1, .95], farolin: [.3, .3] };
  yield; for (const m of manzanas) {
    if (!['plaza', 'parque', 'paseo'].includes(m.uso) || m.pasaje?.length) continue; const suelo = m.uso === 'paseo' ? 2 : 3, f = azar(613 + m.k * 17);
    const planta = (que, x, z, giro) => { const [w, d] = TALLAS[que], B = caja(x, z, giro, w, d); if (![[0, 0], [1.3, 2], [1.3, -2], [-1.3, 2], [-1.3, -2]].every(([u, v]) => { const X = x + u * B.hx * B.c + v * B.hz * B.s, Z = z - u * B.hx * B.s + v * B.hz * B.c; return en(X, Z) === suelo && dentroDe(m.P, X, Z); }) || macizos.some(o => hipo(o.x - x, o.z - z) < w / 2 + 1)) return false; jardin.push({ que, x, z, giro, m: m.k }); B.blanda = AGUANTA[que]; blandas.push(B); guardar(B); return true; };
    if (m.uso === 'plaza') for (let j = 0; j < 24; j++) { const a = j / 24 * Math.PI * 2, R = 11.5, x = m.x + Math.sin(a) * R, z = m.z + Math.cos(a) * R; if (j % 6 === 0) continue; /* cuatro pasos */ planta(j % 6 === 3 ? 'farolin' : j % 2 ? 'banco' : 'jardinera', x, z, a); }
    // Recorrido por dentro del borde: tramos de seto con bancos y faroles en los huecos
    const k = m.uso === 'plaza' ? .74 : m.uso === 'parque' ? .93 : .55, S = m.solar.map(p => [m.x + (p[0] - m.x) * k, m.z + (p[1] - m.z) * k]); let s = 0;
    for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length], l = hipo(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2; for (; s < l; s += 1.56) { const n = Math.floor(f() * 3), q = jardin.vuelta = ((jardin.vuelta || 0) + 1) % 14, x = a[0] + (b[0] - a[0]) * s / l, z = a[1] + (b[1] - a[1]) * s / l; if (q < 8) { if (m.uso !== 'paseo') planta('seto', x, z, g); else if (q === 3) planta('jardinera', x, z, g); } else if (q === 9) planta('farolin', x, z, g); else if (q === 11 && n) planta('banco', x, z, g); } s -= l; }
  }

  // --- Lo que hay en las aceras: farolas (se tumban), árboles y coches (macizos) y trastos (se rompen) ---
  // corte: metros que el cruce le quita a la calle por cada punta
  const grueso = id => { let w = 0; for (const v of nodos.get(id).vecinos) w = Math.max(w, v.calle.w); return w; }, farolas = [], aparcados = [], muebles = [], f = azar(515);
  yield; for (const c of calles.values()) { c.corte = c.fuera ? [c.a, c.b].map(id => c.tierra ? grueso(id) / 2 - 1 : /\d$/.test(id) && !id.includes(',') ? 0 : grueso(id) / 2 + 9) : c.callejon ? [c.a, c.b].map(id => (grueso(id) / 2 + 3) * 1) : [c.a, c.b].map(id => grueso(id) / 2 + 9); c.acum = [0]; for (let k = 1; k < c.P.length; k++) c.acum.push(c.acum[k - 1] + hipo(c.P[k][0] - c.P[k - 1][0], c.P[k][1] - c.P[k - 1][1])); if (c.fuera) c.largo = c.acum.at(-1); }
  // Punto de una calle a `s` metros de su origen y `d` a la derecha
  const puntoCalle = (c, s, d = 0) => { let k = 0; const A = c.acum; while (k < A.length - 2 && A[k + 1] < s) k++; const p = c.P[k], q = c.P[k + 1], l = A[k + 1] - A[k], u = (s - A[k]) / l; let tx = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l; const T = !k && c.t0 || k === A.length - 2 && c.t1; if (T) { const f = Math.max(0, Math.min(1, T === c.t0 ? 1 - u : u)), x = tx + (T[0] - tx) * f, z = tz + (T[1] - tz) * f, m = hipo(x, z) || 1; tx = x / m; tz = z / m; } return { x: p[0] + (q[0] - p[0]) * u - tz * d, z: p[1] + (q[1] - p[1]) * u + tx * d, tx, tz, rumbo: Math.atan2(tx, tz) }; };
  // Donde una pista parte una carretera en dos, los dos trozos comparten la dirección en la junta: si no, en una horquilla se abría una cuña sin asfalto
  yield; for (const N of nodos.values()) if (/^a-.*\d$/.test(N.id)) { const V = N.vecinos.filter(v => !v.calle.tierra); if (V.length !== 2) continue; const [a, b] = V.map(v => { const x = v.P[1][0] - v.P[0][0], z = v.P[1][1] - v.P[0][1], l = hipo(x, z) || 1; return [x / l, z / l]; }), x = a[0] - b[0], z = a[1] - b[1], l = hipo(x, z); if (l < .5) continue; V.forEach((v, k) => { const g = (k ? -1 : 1) / l, c = v.calle; if (c.a === N.id) c.t0 = [x * g, z * g]; else c.t1 = [-x * g, -z * g]; }); }
  // Los cruces de las afueras: se separan las carreteras que se pisan y su asfalto cuenta como calzada
  const cruces = [...nodos.values()].filter(esCruce); for (const N of cruces) separar(N, puntoCalle, grueso(N.id) / 2 + 9); for (const N of cruces) { N.contorno = contornoDe(N, puntoCalle); const ramas = N.vecinos.map(v => { const c = v.calle, ida = c.a === N.id, k = c.corte[ida ? 0 : 1], P = []; for (let s = c.tierra ? 0 : k; s < Math.min(k + 60, c.largo); s += 3) { const p = puntoCalle(c, ida ? s : c.largo - s); P.push([p.x, p.z]); } return [P, c.w / 2]; }); A.abrir(N, N.contorno.B, ramas, N.vecinos[0].calle.zona, grueso(N.id) / 2 + 2); }
  const TRASTOS = { brezal: ['pales', 'cajas', 'papelera', 'bidones', 'macetero', 'senal'], hangares: ['pales', 'bidones', 'conos', 'cajas', 'senal', 'papelera'], torres: ['terraza', 'puesto', 'conos', 'papelera', 'macetero', 'senal', 'buzon', 'cajas'], darsena: ['pales', 'bidones', 'cajas', 'conos', 'senal', 'papelera'], riscos: ['terraza', 'puesto', 'cajas', 'macetero', 'papelera', 'senal'], picon: ['bidones', 'pales', 'cajas', 'conos', 'senal', 'papelera'] };
  const NUEVOS = { brezal: ['banco', 'cubos', 'bombonas', 'cartel', 'motos'], hangares: ['bombonas', 'bolardos', 'hidrante', 'cubos', 'marquesina'], torres: ['motos', 'kiosco', 'marquesina', 'hidrante', 'cubos', 'banco', 'bolardos', 'cartel'], darsena: ['bombonas', 'cubos', 'bolardos', 'hidrante', 'sandias'], riscos: ['motos', 'sandias', 'banco', 'cubos', 'bombonas', 'hidrante', 'cartel'], picon: ['bombonas', 'cubos', 'hidrante', 'banco', 'motos'] };
  const GRANDES = { brezal: ['deposito', 'cartelon'], hangares: ['deposito', 'bidonada', 'cartelon'], torres: ['cartelon'], darsena: ['bidonada', 'deposito', 'cartelon'], riscos: ['cartelon', 'deposito'], picon: ['bidonada', 'tolva', 'cartelon'] };
  yield; for (const c of calles.values()) {
    if (c.fuera) continue; const L = c.largo - c.corte[0] - c.corte[1], w = c.w / 2, b = c.barrio, mitad = s => c.medio && Math.abs(s - c.largo / 2) < 27;
    if (c.callejon) continue; // en los pasajes va el tablero del atajo, con sus propias luces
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
  { const f2 = azar(9091); for (const c of calles.values()) { if (c.fuera || c.callejon || c.w < 11 || f2() > .34) continue; const lado = f2() < .5 ? 1 : -1, L = GRANDES[c.barrio], que = L[Math.floor(f2() * L.length)]; for (let s = c.corte[0] + 14; s < c.largo - c.corte[1] - 14; s += 4) { const p = puntoCalle(c, s, lado * (c.w / 2 + 2.1)), lejos = l => l.every(o => hipo(o.x - p.x, o.z - p.z) > 6.2); if (c.medio && Math.abs(s - c.largo / 2) < 30 || [1.2, 3.1].some(d => { const q = puntoCalle(c, s, lado * (c.w / 2 + d)); return en(q.x, q.z) < 2; }) || !lejos(muebles) || !lejos(aparcados) || !lejos(farolas) || !lejos(macizos.filter(m => m.arbol))) continue; muebles.push({ ...p, lado, que }); break; } } }

  const cerca = (x, z) => reja.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL));
  // Los troncos de monte adentro son más de veinte mil: aquí solo se apunta en qué casillas caen, y su caja se hace la primera vez que alguien pasa por una
  const monte = new Map(), sigue = [], quien = [], xz = [], troncos = new Map(), lejano = (x, z) => { const n = xz.push(x, z) - 2, R = 1.8; for (let i = Math.floor((x - R) / CEL); i <= Math.floor((x + R) / CEL); i++) for (let j = Math.floor((z - R) / CEL); j <= Math.floor((z + R) / CEL); j++) { const k = i * 4096 + j; sigue.push(monte.get(k) ?? -1); quien.push(n); monte.set(k, sigue.length - 1); } };
  const conTroncos = (x, z) => { const k = Math.floor(x / CEL) * 4096 + Math.floor(z / CEL); let q = monte.get(k); if (q !== undefined) { monte.delete(k); if (!reja.has(k)) reja.set(k, []); const L = reja.get(k); for (; q >= 0; q = sigue[q]) { const n = quien[q]; if (!troncos.has(n)) troncos.set(n, { ...caja(xz[n], xz[n + 1], 0, .7, .7), arbol: true, m: -1, fuera: true }); L.push(troncos.get(n)); } } return reja.get(k); };
  yield; const B = yield* poblar({ puntoCalle, altura, en }, A, { caja, pisa, guardar, cerca, lejano }); edificios.push(...B.edificios); farolas.push(...B.farolas); macizos.push(...B.macizos);

  // Los atajos que suben: tableros a los que se llega por una rampa. Por debajo de los puentes se sigue pasando
  yield; const altos = crearAltos({ calles, altura, guardar, caja });

  // --- Buscar calle y camino ---------------------------------------------------
  const CP = 30, hilos = new Map(); for (const c of calles.values()) for (let k = 0; k < c.P.length - 1; k++) { const x = (c.P[k][0] + c.P[k + 1][0]) / 2, z = (c.P[k][1] + c.P[k + 1][1]) / 2, q = Math.floor(x / CP) * 4096 + Math.floor(z / CP); if (!hilos.has(q)) hilos.set(q, []); hilos.get(q).push([c, k]); }
  // La calle más cercana: rumbo, desplazamiento y ancho
  const calleEn = (x, z, sal = {}) => { let m = Infinity; const a = Math.floor(x / CP), b = Math.floor(z / CP); sal.calle = null; for (let i = a - 2; i <= a + 2; i++) for (let j = b - 2; j <= b + 2; j++) for (const [c, k] of hilos.get(i * 4096 + j) || []) { const p = c.P[k], q = c.P[k + 1], ux = q[0] - p[0], uz = q[1] - p[1], l2 = ux * ux + uz * uz, f = Math.max(0, Math.min(1, ((x - p[0]) * ux + (z - p[1]) * uz) / l2)), px = p[0] + ux * f, pz = p[1] + uz * f, d = (x - px) ** 2 + (z - pz) ** 2; if (d < m) { const l = Math.sqrt(l2); m = d; sal.calle = c; sal.k = k + f; sal.x = px; sal.z = pz; sal.tx = ux / l; sal.tz = uz / l; sal.dist = Math.sqrt(d); } } return sal.calle ? sal : null; };
  // Pasajes que la base de una rampa cierra a ras de suelo: por ahí no se puede mandar a nadie
  yield; for (const c of calles.values()) if (c.callejon) { c.tapias = []; for (let k = 0; k < c.P.length - 1; k++) for (let f = 0; f < 1; f += .25) { const x = c.P[k][0] + (c.P[k + 1][0] - c.P[k][0]) * f, z = c.P[k][1] + (c.P[k + 1][1] - c.P[k][1]) * f, y = altura(x, z) + .8; if ((cerca(x, z) || []).some(b => b.muro && b.ya < y && b.yb > y && hipo(b.x - x, b.z - z) < 1.6)) c.tapias.push(k + f); } }
  // Camino más corto por las calles entre dos puntos: lista de [x, z]
  function camino(x0, z0, x1, z1) {
    const A = calleEn(x0, z0, {}), B = calleEn(x1, z1, {}); if (!A || !B) return []; const K1 = c => c.P.length - 1, corta = (c, k0, k1) => { const s = [], d = k1 > k0 ? 1 : -1; for (let k = d > 0 ? Math.ceil(k0) : Math.floor(k0); d > 0 ? k <= k1 : k >= k1; k += d) s.push(c.P[k]); return s; };
    const extremos = c => c.medio ? [[c.a, 0], ['m' + c.id, K1(c) / 2], [c.b, K1(c)]] : [[c.a, 0], [c.b, K1(c)]], abiertos = q => { const L = extremos(q.calle), l = q.calle.tapias?.length ? L.filter(([, k]) => !q.calle.tapias.some(t => t > Math.min(k, q.k) && t < Math.max(k, q.k))) : L; return l.length ? l : L; }; if (A.calle === B.calle) return [[A.x, A.z], ...corta(A.calle, A.k, B.k), [B.x, B.z]];
    const D = new Map(), de = new Map(), cola = [], meter = (id, d, q) => { if (d < (D.get(id) ?? Infinity)) { D.set(id, d); de.set(id, q); cola.push([d, id]); } }; for (const [id, k] of abiertos(A)) meter(id, Math.abs(k - A.k) / K1(A.calle) * A.calle.largo, null);
    const meta = new Map(abiertos(B).map(([id, k]) => [id, Math.abs(k - B.k) / K1(B.calle) * B.calle.largo])); let mejor = Infinity, fin = null;
    while (cola.length) { let m = 0; for (let i = 1; i < cola.length; i++) if (cola[i][0] < cola[m][0]) m = i; const [d, id] = cola.splice(m, 1)[0]; if (d > D.get(id)) continue; if (d >= mejor) break; if (meta.has(id) && d + meta.get(id) < mejor) { mejor = d + meta.get(id); fin = id; } for (const v of nodos.get(id).vecinos) if (!v.calle.tapias?.length) meter(v.a.id, d + v.l * (v.calle.callejon ? 1.25 : v.calle.tierra ? 1.5 : v.calle.zona === 'autopista' ? .8 : 1), { id, P: v.P }); }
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
  // El asfalto de cada cruce: un cuadro que sigue a su primera calle. Lo dibuja urbe.js, y lo que en el borde de la ciudad quedaba como campo cuenta como calzada
  const cuadroDe = N => { const v = N.vecinos.find(q => !q.calle.callejon) || N.vecinos[0]; if (!v || N.id.startsWith('a-')) return null; const a = Math.atan2(v.P[1][0] - v.P[0][0], v.P[1][1] - v.P[0][1]); return { x: N.x, z: N.z, tx: Math.sin(a), tz: Math.cos(a), R: Math.max(...N.vecinos.map(q => q.calle.w)) / 2 + 12.5 }; };
  yield; for (const N of nodos.values()) {
    const q = cuadroDe(N), U = q && juntoA(q.x, q.z); if (!U) continue; const { X0, Z0 } = U.limites, D = q.R * 1.42;
    for (let b = Math.max(0, Math.floor(q.z - D - Z0)); b < Math.min(U.H, q.z + D - Z0 + 1); b++) for (let a = Math.max(0, Math.floor(q.x - D - X0)); a < Math.min(U.W, q.x + D - X0 + 1); a++) { if (U.suelo[b * U.W + a]) continue; const dx = X0 + a + .5 - q.x, dz = Z0 + b + .5 - q.z; if (Math.abs(dx * q.tx + dz * q.tz) < q.R - .3 && Math.abs(dz * q.tx - dx * q.tz) < q.R - .3 && !enDarsena(q.x + dx, q.z + dz)) U.suelo[b * U.W + a] = 1; }
  }
  // Las esquinas que se quedaron en punta se redondean cuando ya está todo puesto: así no se mueve ninguna casa
  yield; for (const m of manzanas) {
    const P = contorno(m.lados, 10, true); delete m.lados; if (P.length === m.P.length && P.every((p, i) => hipo(p[0] - m.P[i][0], p[1] - m.P[i][1]) < .05)) continue;
    const U = CIUDADES.find(q => q.id === m.barrio), solar = paralela(P, m.uso === 'muelle' ? 9 : !m.pasaje.length ? ACERA : p => m.pasaje.some(Q => cercaDe(Q, p[0], p[1]) < 4.5) ? ACERA_PASAJE : ACERA); rellenar(U, m.P, 1); rellenar(U, P, 2); if (m.uso !== 'paseo') rellenar(U, solar.filter(p => dentroDe(P, p[0], p[1])), 3); m.P = P; m.solar = solar;
  }
  // Donde una carretera de las afueras se mete en la última fila de casas, la acera se recorta a su borde. Lo que sobra al otro lado vuelve a ser campo
  { const eje = []; for (const c of A.calles) if (!c.tierra) for (let s = 0; s < c.largo; s++) { const p = puntoCalle(c, s); if (juntoA(p.x, p.z)) eje.push([p.x, p.z, c.w / 2 + .05]); }
    for (const m of manzanas) if (m.orla) {
      const L = eje.filter(q => (q[0] - m.x) ** 2 + (q[1] - m.z) ** 2 < (m.R + q[2]) ** 2), mete = (x, z, r = 0) => L.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < (q[2] - r) ** 2), sig = i => m.P[(i + 1) % m.P.length]; if (!m.P.some((p, i) => mete(...p, .9) || mete((p[0] + sig(i)[0]) / 2, (p[1] + sig(i)[1]) / 2, .9))) continue;
      const E = m.P.flatMap((p, i) => { const q = sig(i), k = Math.max(1, Math.ceil(hipo(q[0] - p[0], q[1] - p[1]) / 2)); return Array.from({ length: k }, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
      const P = E.map(([x, z]) => { const l = hipo(x - m.x, z - m.z), en = r => [m.x + (x - m.x) * r / l, m.z + (z - m.z) * r / l]; for (let r = 0; r < l + 1; r++) if (mete(...en(Math.min(r, l)))) { let a = r - 1, b = Math.min(r, l); for (let k = 0; k < 6; k++) { const c = (a + b) / 2; if (mete(...en(c))) b = c; else a = c; } return en(a); } return [x, z]; });
      const U = CIUDADES.find(q => q.id === m.barrio), { X0, Z0 } = U.limites, solar = paralela(P, ACERA); rellenar(U, m.P, 9); rellenar(U, P, 2); rellenar(U, solar.filter(p => dentroDe(P, p[0], p[1])), 3);
      for (let b = Math.max(0, Math.floor(m.z - m.R - Z0)); b < Math.min(U.H, m.z + m.R - Z0 + 1); b++) for (let a = Math.max(0, Math.floor(m.x - m.R - X0)); a < Math.min(U.W, m.x + m.R - X0 + 1); a++) if (U.suelo[b * U.W + a] === 9) U.suelo[b * U.W + a] = A.en(X0 + a + .5, Z0 + b + .5) === 1 ? 1 : 0;
      m.P = P; m.solar = solar;
    } }

  // A los lados de las salidas se había guardado sitio como si fuera calzada. Ya está todo puesto: lo que no lleva asfalto vuelve a ser campo, y la tierra se dibuja a su altura en vez de hundida en una zanja
  yield; for (const U of CIUDADES) for (const id in U.salidas) {
    const N = nodos.get(global(U.id + ':' + id)), { p, recta } = salida(N.id), L = [p, ...recta], q = cuadroDe(N), { X0, Z0 } = U.limites, V = N.vecinos.filter(v => !v.calle.fuera), hijas = V.flatMap(v => v.a.vecinos.filter(u => !u.calle.fuera)), a0 = Math.max(0, Math.floor(p[0] - X0 - 130)), b0 = Math.max(0, Math.floor(p[1] - Z0 - 130));
    yield; for (let b = b0; b <= Math.min(U.H - 1, b0 + 260); b++) for (let a = a0; a <= Math.min(U.W - 1, a0 + 260); a++) { const k = b * U.W + a; if (U.suelo[k] !== 1) continue; const x = X0 + a + .5, z = Z0 + b + .5, dx = x - q.x, dz = z - q.z; if (cercaDe(L, x, z) > 12 && A.en(x, z) !== 1 || Math.abs(dx * q.tx + dz * q.tz) < q.R && Math.abs(dz * q.tx - dx * q.tz) < q.R || [...V, ...hijas].some(v => cercaDe(v.P, x, z) < v.calle.w / 2 + 1.2)) continue; U.suelo[k] = 0; }
  }

  hecho = { calles: [...calles.values()], nodos, cuadroDe, manzanas, edificios, macizos, jardin, blandas, guardar, caja, farolas, aparcados, muebles, puntoCalle, altura, gradiente, en, cerca, altos, ciudades: CIUDADES, juntoA, enDarsena, calleEn, camino, esquinas, enCiudad, vuelta, calleLejos, afueras: A, arboles: B.arboles, campos: B.campos, tendido: B.tendido, marcas: B.marcas, hitos: B.hitos, autodromo: B.autodromo, baranda: B.baranda, enPuente: (x, z) => B.baranda.some(b => hipo(b.x - x, b.z - z) < 2.6), mundo: MUNDO };
  yield; for (const q of patasDeGrua(D)) guardar({ ...caja(q.x, q.z, q.g, 1.4, 1.4), m: -1, fuera: true }); for (const [x, z] of noraysDe(D, en)) guardar({ ...caja(x, z, 0, .4, .4), m: -1, fuera: true }); hecho.rocas = rocasDeAfueras(hecho, guardar, caja); hecho.cerca = conTroncos; return hecho;
}
