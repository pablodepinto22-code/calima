// Lo que convierte unas calles en circuito cerrado: atajos por los pasajes, rampas y las barreras que tapan el resto. Sin gráficos.
import { ACERA, caja } from './callejero.js';

const FUERA_PISTA = ACERA - .3, FUERA_PASAJE = 1.35, CEL = 24, HONDO = 2.6; // con la casa más atrás que HONDO, por ahí cabría un coche
const mod = (a, n) => ((a % n) + n) % n;

/** Fichas de los atajos de una ruta, en el sentido de la marcha. `aqui(x, z)` proyecta un punto en la ruta y devuelve { s, d, i } */
export function fichasDeAtajos(t, plano, lista, aqui) {
  return (lista || []).map(q => {
    const C = q.por.split('+').map(k => plano.calles.find(c => c.id === (k[0] === '=' ? 'p-' + k.slice(1) : 'c' + k))); if (C.some(c => !c)) throw new Error('no hay pasaje en ' + q.por);
    let P = C[0].P.slice(); const pega = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .5;
    if (C[1]) { let R = C[1].P.slice(); if (pega(P[0], R[0]) || pega(P[0], R.at(-1))) P.reverse(); if (pega(P.at(-1), R.at(-1))) R = R.reverse(); if (!pega(P.at(-1), R[0])) throw new Error('los pasajes no se tocan ' + q.por); P = [...P, ...R.slice(1)]; }
    let A = aqui(...P[0]), B = aqui(...P.at(-1)); if (Math.max(Math.abs(A.d), Math.abs(B.d)) > 9) throw new Error('el pasaje no sale a la ruta ' + q.por);
    if (mod(B.s - A.s, t.largo) > t.largo / 2) { P.reverse(); [A, B] = [B, A]; }
    const acum = [0]; for (let i = 1; i < P.length; i++) acum.push(acum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = acum.at(-1), en = s => { let i = 0; while (i < P.length - 2 && acum[i + 1] < s) i++; const f = (s - acum[i]) / (acum[i + 1] - acum[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
    // Cuánto se cruza el pasaje con la calle en cada punta: cuanto más de frente, antes hay que empezar a girar y más abierto se entra
    const punta = (Q, a, b, g) => { const vx = (b[0] - a[0]) * g, vz = (b[1] - a[1]) * g, l = Math.hypot(vx, vz), tx = t.tx[Q.i], tz = t.tz[Q.i]; return { lado: Math.sign(-vx * tz + vz * tx) || 1, recto: Math.abs(vx * tz - vz * tx) / l }; };
    const e = punta(A, P[0], en(14), 1), f = punta(B, P.at(-1), en(L - 14), 1), entra = 28 - 4 * e.recto, sale = 28 - 4 * f.recto, m0 = 20 - 6 * e.recto, m1 = 20 - 6 * f.recto, N = Math.max(2, Math.round((L - m0 - m1) / 16)), puntos = [], medio = C[1] ? acum[C[0].P.length - 1] : 0, VUELO = 46;
    // Al saltar una calle se va derecho: en el aire no se puede girar
    const I = C[1] && en(medio - VUELO), J = C[1] && en(medio + VUELO), sitio = s => { const p = en(s), u = (s - medio + VUELO) / (2 * VUELO); return !C[1] || u < 0 || u > 1 ? p : [I[0] + (J[0] - I[0]) * u, I[1] + (J[1] - I[1]) * u]; };
    for (let k = 0; k <= N; k++) puntos.push(sitio(m0 + (L - m0 - m1) * k / N));
    return { ...q, de: mod(A.s - entra, t.largo), a: mod(B.s + sale, t.largo), lado: e.lado, ladoFin: f.lado, d0: -e.lado * 2.6 * e.recto, d1: -f.lado * 2.6 * f.recto, ancho: 8.6, firme: 'calle', puntos, centro: P, medio, cruza: C[1] ? P[C[0].P.length - 1] : null };
  });
}

// Rampas: en un pasaje corto, al poco de entrar; en uno doble, justo antes de la calle que se salta
export function rampasDe(t, plano) {
  const L = []; for (const a of t.atajos) if (a.salto) {
    let q = 0; if (a.cruza) { let m = Infinity; for (let i = 0; i < a.n; i++) { const d = Math.hypot(a.x[i] - a.cruza[0], a.z[i] - a.cruza[1]); if (d < m) { m = d; q = i * a.paso; } } q -= 14; } else q = a.entra * a.paso + 36;
    const i = Math.min(a.n - 2, Math.floor(q / a.paso)), tx = a.tx[i], tz = a.tz[i], R = { x: a.x[i], z: a.z[i], tx, tz, L: a.cruza ? 10 : 8.5, W: 5, h: a.cruza ? 1.5 : 1.15, atajo: a, s: i * a.paso }; R.y = plano.altura(R.x, R.z);
    const bloque = (u0, u1, v, top, w = .3) => { const u = (u0 + u1) / 2 - R.L, x = R.x + tx * u - tz * v, z = R.z + tz * u + tx * v; return { ...caja(x, z, Math.atan2(tx, tz), w, Math.abs(u1 - u0)), top }; };
    R.lados = [bloque(R.L - .3, R.L, 0, R.h, R.W * 2)]; for (const l of [-1, 1]) for (let k = 2; k < 5; k++) R.lados.push(bloque(R.L * k / 5, R.L * (k + 1) / 5, l * R.W, perfil(R, R.L * k / 5)));
    L.push(R);
  }
  return L;
}
// La rampa empieza tumbada y se empina hacia el borde
const perfil = (R, u) => { const q = u / R.L; return R.h * (.55 * q + .45 * q * q); };
/** Altura y cuesta que añade una rampa en un punto; null si no hay */
export function rampaEn(t, x, z, sal = {}) {
  for (const R of t.rampas || []) { const dx = x - R.x, dz = z - R.z, u = dx * R.tx + dz * R.tz + R.L; if (u < 0 || u > R.L || Math.abs(-dx * R.tz + dz * R.tx) > R.W) continue; const g = R.h / R.L * (.55 + .9 * u / R.L); sal.h = perfil(R, u); sal.x = g * R.tx; sal.z = g * R.tz; return sal; } return null;
}

/** Barreras del circuito: allí donde el borde de la acera no tiene una casa detrás. Se deja abierta la boca de cada atajo de la ruta */
export function cerrar(t, plano) {
  const vias = [{ x: t.x, z: t.z, tx: t.tx, tz: t.tz, n: t.n, medio: i => t.ancho[i] / 2 + FUERA_PISTA, cerrada: true }, ...t.atajos.map(a => ({ x: a.x, z: a.z, tx: a.tx, tz: a.tz, n: a.n, medio: () => a.ancho[0] / 2 + FUERA_PASAJE, boca: i => i < a.entra + 9 || i > a.sale - 9 ? 2.4 : 0 }))];
  const PUNTO = 12, reja = new Map(); vias.forEach((v, k) => { for (let i = 0; i < v.n; i++) { const c = Math.floor(v.x[i] / PUNTO) * 4096 + Math.floor(v.z[i] / PUNTO); if (!reja.has(c)) reja.set(c, []); reja.get(c).push([k, i]); } });
  const dentro = (x, z, holgura = 1) => { const a = Math.floor(x / PUNTO), b = Math.floor(z / PUNTO); for (let p = a - 2; p <= a + 2; p++) for (let q = b - 2; q <= b + 2; q++) for (const [k, i] of reja.get(p * 4096 + q) || []) { const v = vias[k], m = v.medio(i) - .55 + (v.boca?.(i) || 0) * holgura; if ((v.x[i] - x) ** 2 + (v.z[i] - z) ** 2 < m * m) return true; } return false; };
  // Metros que hay hasta la primera pared, mirando hacia fuera; infinito si cabe un coche por el hueco
  const fondo = (x, z, nx, nz) => { for (let d = 0; d < HONDO; d += .4) if (casa(x + nx * d, z + nz * d)) return d; return Infinity; };
  const casa = (x, z) => { for (const b of plano.cerca(x, z) || []) { if (b.coche || b.arbol) continue; const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hx + .15 && Math.abs(dx * b.s + dz * b.c) < b.hz + .15) return true; } return false; };
  const L = [], cabos = [];
  for (const v of vias) for (const l of [-1, 1]) {
    const E = []; for (let i = 0; i < v.n; i++) { const d = l * (v.medio(i) + (v.boca?.(i) || 0)), x = v.x[i] - v.tz[i] * d, z = v.z[i] + v.tx[i] * d; if (dentro(x, z) || plano.enPuente(x, z)) { E.push(null); continue; } const nx = v.tz[i] * l, nz = -v.tx[i] * l; 
      // Entre este punto y el siguiente no puede quedar una rendija por la que quepa un coche
      let tapa = fondo(x, z, -nx, -nz); for (const h of [-.75, .75]) tapa = Math.max(tapa, fondo(x + v.tx[i] * h, z + v.tz[i] * h, -nx, -nz)); E.push({ x, z, tapa, nx, nz }); }
    const tramo = (ax, az, bx, bz, nx, nz, i) => { const w = Math.hypot(bx - ax, bz - az); if (w > .05) L.push({ ...caja((ax + bx) / 2, (az + bz) / 2, Math.atan2(bx - ax, bz - az), .5, w + .3), nx, nz, largo: w, via: v, i }); };
    // Un tramo por cada pareja en la que falta casa. Donde acaba, la barrera se dobla hasta la pared para no dejar rendijas
    const m = v.cerrada ? v.n : v.n - 1; for (let i = 0; i < m; i++) { const a = E[i], b = E[(i + 1) % v.n]; if (!a !== !b) cabos.push({ ...(a || b), v, l, i, fin: !!a }); if (!a || !b || a.tapa < 9 && b.tapa < 9) continue; const e = E[(i + 2) % v.n]; if (e && i + 2 < m && Math.min(a.tapa, b.tapa, e.tapa) > 9 && !plano.enCiudad(a.x, a.z) && !plano.enCiudad(e.x, e.z)) { tramo(a.x, a.z, e.x, e.z, b.nx, b.nz, i); i++; continue; } tramo(a.x, a.z, b.x, b.z, a.nx, a.nz, i); for (const q of [a, b]) if (q.tapa < 9) tramo(q.x, q.z, q.x - q.nx * q.tapa, q.z - q.nz * q.tapa, q === a ? v.tx[i] : -v.tx[i], q === a ? v.tz[i] : -v.tz[i], i); }
  }
  // Bocas de los atajos: el borde de la calle y el del pasaje se cortan antes de tocarse. Se unen sus extremos para que por la esquina no quepa nadie
  const libre = (a, b) => { for (let f = .04; f < .97; f += .05) if (dentro(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f, 0)) return false; return true; };
  const une = (a, b, n, v, i) => { const m = Math.hypot(b.x - a.x, b.z - a.z); if (m < .3) return; let nx = -(b.z - a.z) / m, nz = (b.x - a.x) / m; if (nx * n.nx + nz * n.nz < 0) { nx = -nx; nz = -nz; } L.push({ ...caja((a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(b.x - a.x, b.z - a.z), .5, m + .5), nx, nz, largo: m, via: v, i }); };
  cabos.forEach(a => {
    if (a.unido) return; const C = cabos.filter(q => q !== a && !(q.v === a.v && q.l === a.l && Math.abs(q.i - a.i) < 3 && !(a.fin !== q.fin && (a.fin ? q.i > a.i : a.i > q.i)))).map(q => [Math.hypot(q.x - a.x, q.z - a.z), q]).filter(q => q[0] < 30).sort((x, y) => x[0] - y[0]);
    // Derecho si se puede; si la calle hace barriga en medio, con un codo hacia fuera
    for (const [m, b] of C) for (const h of [0, 2.5, 5, 8, 11]) { const n = { nx: a.nx + b.nx, nz: a.nz + b.nz }, l = Math.hypot(n.nx, n.nz) || 1, M = { x: (a.x + b.x) / 2 - n.nx / l * h, z: (a.z + b.z) / 2 - n.nz / l * h }; if (h > m * .8 || !(h ? libre(a, M) && libre(M, b) : libre(a, b))) continue; a.unido = b; b.unido ||= a; if (h) { une(a, M, n, a.v, a.i); une(M, b, n, a.v, a.i); } else une(a, b, n, a.v, a.i); return; }
  });
  return L;
}
/** Junta barreras y costados de rampa en una rejilla para los choques */
export function rejilla(cajas) { const m = new Map(); for (const b of cajas) { const R = Math.hypot(b.hx, b.hz) + 1.3; for (let i = Math.floor((b.x - R) / CEL); i <= Math.floor((b.x + R) / CEL); i++) for (let j = Math.floor((b.z - R) / CEL); j <= Math.floor((b.z + R) / CEL); j++) { const k = i * 4096 + j; if (!m.has(k)) m.set(k, []); m.get(k).push(b); } } return (x, z) => m.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)); }
