// Convierte la lista de puntos de un circuito en una carretera y responde a consultas geométricas. Sin DOM ni 3D.
// Ejes: x este, z sur, y arriba. `d` es el desplazamiento lateral, positivo a la derecha de la marcha.

import { ZONAS } from './zonas.js';
import { CIRCUITOS } from './circuitos.js';
import { ruta } from './rutas.js';
import { crearCallejero } from './callejero.js';
import { cerrar, fichasDeAtajos, rampasDe, rejilla } from './cierre.js';
import { hipo } from './hipo.js';

export { ZONAS };
const Z = Object.fromEntries(ZONAS.map((z, i) => [z, i]));

export const PASO_OBJETIVO = 2;
const mod = (a, n) => ((a % n) + n) % n;
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));

function catmull(p0, p1, p2, p3, u) {
  const u2 = u * u, u3 = u2 * u;
  return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (3 * p1 - p0 - 3 * p2 + p3) * u3);
}

function suavizar(v, veces) {
  const n = v.length;
  let a = Float64Array.from(v), b = new Float64Array(n);
  for (let k = 0; k < veces; k++) {
    b[0] = a[0] * .5 + (a[n - 1] + a[1 % n]) * .25; for (let i = 1; i < n - 1; i++) b[i] = a[i] * .5 + (a[i - 1] + a[i + 1]) * .25; if (n > 1) b[n - 1] = a[n - 1] * .5 + (a[n - 2] + a[0]) * .25;
    const c = a; a = b; b = c;
  }
  return a;
}

// Remuestrea la curva cerrada a paso constante.
function remuestrear(cols, n) {
  const m = cols.x.length, acum = new Float64Array(m + 1);
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    acum[i + 1] = acum[i] + hipo(cols.x[j] - cols.x[i], cols.z[j] - cols.z[i]);
  }
  const largo = acum[m];
  const total = n || Math.round(largo / PASO_OBJETIVO);
  const sal = {};
  for (const k of Object.keys(cols)) sal[k] = new Float64Array(total);
  let i = 0;
  for (let q = 0; q < total; q++) {
    const s = largo * q / total;
    while (acum[i + 1] < s) i++;
    const f = (s - acum[i]) / (acum[i + 1] - acum[i] || 1), j = (i + 1) % m;
    for (const k of Object.keys(cols)) sal[k][q] = k === 'zona' ? cols[k][i] : cols[k][i] + (cols[k][j] - cols[k][i]) * f;
  }
  return { cols: sal, largo };
}

// circuito: una ficha de circuitos.js o su nombre
export function crearTrazado(circuito = 'isla') {
  const ficha = typeof circuito === 'string' ? CIRCUITOS[circuito] || ruta(circuito) : circuito; const t = ficha.ciudad ? trazarRuta(ficha) : completar(...ejeSuelto(ficha)); t.clave = typeof circuito === 'string' ? circuito : null; /* con él buscan los rivales lo que saben del circuito */ return t;
}
// Eje de un circuito suelto: la curva que pasa por sus puntos, suavizada y rizada
function ejeSuelto(ficha) {
  const puntos = ficha.puntos;
  const N = puntos.length, SUB = 60;
  const c = { x: [], y: [], z: [], ancho: [], zona: [] };
  for (let i = 0; i < N; i++) {
    const p = k => puntos[mod(i + k, N)];
    for (let j = 0; j < SUB; j++) {
      const u = j / SUB, eje = e => catmull(p(-1)[e], p(0)[e], p(1)[e], p(2)[e], u);
      c.x.push(eje(0)); c.y.push(eje(1)); c.z.push(eje(2));
      c.ancho.push(p(0)[3] + (p(1)[3] - p(0)[3]) * u);
      c.zona.push(Z[p(0)[4]]);
    }
  }
  let r = remuestrear(c);
  for (const [k, v] of [['x', 60], ['z', 60], ['y', 260], ['ancho', 40]]) r.cols[k] = suavizar(r.cols[k], v);
  return serpentear(ficha, r);
}

// Riza las rectas: donde la carretera va derecha se le añaden eses de unos metros. No toca la salida, las bocas de los atajos, el puente, el túnel ni el muelle.
// Mientras hay un atajo al lado, la carretera solo se aparta de él.
// Las marcas de la ficha van en metros, así que se pasan a la medida nueva.
const ESE = 7.5, ONDA = 185;
function serpentear(ficha, r) {
  const { x, z, zona } = r.cols, n = x.length, paso = r.largo / n, L = r.largo, libre = new Float64Array(n).fill(1), quita = (a, b) => { for (let s = a; s <= b; s += paso * .5) libre[mod(Math.round(s / paso), n)] = 0; };
  quita(-170, 270); const huye = new Float64Array(n), onda = ficha.estilo === 'torres' ? 150 : ficha.estilo ? 172 : ONDA, ese = ficha.estilo === 'torres' ? 8.5 : ficha.estilo ? 6.6 : ESE, boca = ficha.estilo === 'torres' ? 45 : ficha.estilo ? 105 : 70; for (const a of ficha.atajos || []) { const b = a.a > a.de ? a.a : a.a + L; quita(a.de - boca, a.de + boca); quita(b - boca, b + boca); for (let s = a.de; s <= b; s += paso * .5) huye[mod(Math.round(s / paso), n)] = -a.lado; } if (ficha.muelle) quita(ficha.muelle[0] - 40, ficha.muelle[1] + 40); if (ficha.viaducto) quita(ficha.viaducto[0] - 40, ficha.viaducto[1] + 40); for (const a of ficha.arcos || []) quita(a[0] - 20, a[1] + 20); for (const d of ficha.derrumbes || []) quita(d.s - 60, d.s + 60);
  const tx = new Float64Array(n), tz = new Float64Array(n), m = Math.round(12 / paso); for (let i = 0; i < n; i++) { const a = mod(i - m, n), b = (i + m) % n, l = hipo(x[b] - x[a], z[b] - z[a]); tx[i] = (x[b] - x[a]) / l; tz[i] = (z[b] - z[a]) / l; if (zona[i] === Z.puente || zona[i] === Z.tunel) libre[i] = 0; }
  for (let i = 0; i < n; i++) { const a = mod(i - m, n), b = (i + m) % n; if (Math.abs(Math.asin(acotar(tx[a] * tz[b] - tz[a] * tx[b], -1, 1))) / (2 * m * paso) > .0085) libre[i] = 0; }
  const margen = ficha.estilo ? 25 : 60, v = suavizar(libre.map((_, i) => { for (let k = -margen; k <= margen; k += 5) if (!libre[mod(i + Math.round(k / paso), n)]) return 0; return 1; }), ficha.estilo ? 45 : 70), ox = Float64Array.from(x), oz = Float64Array.from(z); let fase = 0;
  for (let i = 0; i < n; i++) { if (v[i] < .02) { fase = 0; continue; } fase += paso; const g = fase / onda * Math.PI * 2, d = (huye[i] ? huye[i] * .85 * (1 - Math.cos(g)) : Math.sin(g)) * ese * v[i]; x[i] = ox[i] - tz[i] * d; z[i] = oz[i] + tx[i] * d; }
  const acum = new Float64Array(n + 1); for (let i = 0; i < n; i++) acum[i + 1] = acum[i] + hipo(x[(i + 1) % n] - x[i], z[(i + 1) % n] - z[i]);
  const M = s => { if (s > 9000 || s < 0) return s; const u = mod(s, L) / paso, i = Math.floor(u) % n; return Math.round((acum[i] + (acum[i + 1] - acum[i]) * (u - Math.floor(u))) * 10) / 10; }, f = { ...ficha };
  for (const k of ['cebras', 'muelle', 'gruas', 'pasarelas', 'viaducto', 'centro']) if (f[k]) f[k] = f[k].map(M); for (const k of ['vallas', 'porticos', 'cargueros']) if (f[k]) f[k] = f[k].map(q => [M(q[0]), ...q.slice(1)]); if (f.arcos) f.arcos = f.arcos.map(q => q.map(M)); for (const k of ['faro', 'bajada']) if (f[k]) f[k] = M(f[k]); for (const k of ['derrumbes']) if (f[k]) f[k] = f[k].map(q => ({ ...q, s: M(q.s) })); if (f.atajos) f.atajos = f.atajos.map(a => ({ ...a, de: M(a.de), a: M(a.a) }));
  return [f, remuestrear(r.cols)];
}


// Ruta por las calles: el eje de cada una, con un arco en cada esquina
function ejeDeRuta(ficha, plano) {
  const T = ficha.nudos ? plano.vuelta(ficha.nudos) : plano.esquinas(ficha.esquinas), N = T.length, CORTE = ficha.escape ? 28 : 22, c = { x: [], z: [], ancho: [] };
  const largo = P => { const a = [0]; for (let i = 1; i < P.length; i++) a.push(a[i - 1] + hipo(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return a; }, en = (P, a, s) => { let i = 0; while (i < P.length - 2 && a[i + 1] < s) i++; const f = (s - a[i]) / (a[i + 1] - a[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
  const poner = (p, w) => { c.x.push(p[0]); c.z.push(p[1]); c.ancho.push(w); };
  T.forEach((q, k) => {
    const sig = T[(k + 1) % N], A = largo(q.P), L = A[A.length - 1], a = q.gira ? CORTE : 0, b = sig.gira ? CORTE : 0; for (let s = a; s < L - b - .01; s += 2) poner(en(q.P, A, s), q.calle.w);
    if (sig.gira) { const S = largo(sig.P), n0 = q.P[q.P.length - 1], p0 = en(q.P, A, L - CORTE), p1 = en(sig.P, S, CORTE), w = Math.min(q.calle.w, sig.calle.w); for (let j = 0; j < 16; j++) { const u = j / 16, m = [0, 1].map(e => (1 - u) ** 3 * p0[e] + 3 * (1 - u) * (1 - u) * u * (p0[e] + (n0[e] - p0[e]) * .58) + 3 * (1 - u) * u * u * (p1[e] + (n0[e] - p1[e]) * .58) + u ** 3 * p1[e]); poner(m, w); } }
  });
  let r = remuestrear(c); for (const [k, v] of [['x', 6], ['z', 6], ['ancho', 14]]) r.cols[k] = suavizar(r.cols[k], v);
  // El origen se adelanta un poco para que la parrilla quede entera en la recta
  const g = Math.round(16 / (r.largo / r.cols.x.length)); for (const k in r.cols) { const v = Array.from(r.cols[k]); r.cols[k] = Float64Array.from([...v.slice(g), ...v.slice(0, g)]); }
  r.cols.y = new Float64Array(r.cols.x.length); r.cols.zona = new Float64Array(r.cols.x.length).fill(Z.ciudad); return remuestrear(r.cols);
}
const trazarRuta = ficha => { const plano = crearCallejero(); return completar(ficha, ejeDeRuta(ficha, plano), plano); };

// Solo el dibujo y la medida de un circuito, para mapas y menús: mucho más rápido que levantarlo entero
const bosquejos = new Map();
export function bosquejo(id) {
  if (bosquejos.has(id)) return bosquejos.get(id); const deCiudad = ruta(id), [ficha, r] = deCiudad ? [deCiudad, ejeDeRuta(deCiudad, crearCallejero())] : ejeSuelto(CIRCUITOS[id]), { x, z } = r.cols, n = x.length, b = { ficha, n, paso: r.largo / n, largo: r.largo, x, z, tx: new Float64Array(n), tz: new Float64Array(n), atajos: [] }; for (let i = 0; i < n; i++) { const p = mod(i - 1, n), q = (i + 1) % n, l = hipo(x[q] - x[p], z[q] - z[p]); b.tx[i] = (x[q] - x[p]) / l; b.tz[i] = (z[q] - z[p]) / l; }
  bosquejos.set(id, b); return b;
}

function completar(ficha, r, plano = null) {
  const { x, y, z, ancho, zona } = r.cols, n = x.length, largo = r.largo, paso = largo / n;
  if (plano) for (let i = 0; i < n; i++) y[i] = plano.altura(x[i], z[i]);

  const tx = new Float64Array(n), tz = new Float64Array(n), pend = new Float64Array(n);
  let curva = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n), b = (i + 1) % n;
    const dx = x[b] - x[a], dz = z[b] - z[a], l = hipo(dx, dz);
    tx[i] = dx / l; tz[i] = dz / l;
    pend[i] = (y[b] - y[a]) / (2 * paso);
  }
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n), b = (i + 1) % n;
    // Positiva cuando la carretera gira a la derecha.
    curva[i] = Math.asin(acotar(tx[a] * tz[b] - tz[a] * tx[b], -1, 1)) / (2 * paso);
  }
  curva = suavizar(curva, 10);
  let peralte = curva.map((k, i) => acotar(k * 5.5, -.11, .11) * (zona[i] <= Z.ciudad ? .45 : 1));
  peralte = suavizar(peralte, 60);
  if (plano) for (let i = 0, g = {}; i < n; i++) { plano.gradiente(x[i], z[i], g); peralte[i] = -Math.atan(-g.x * tz[i] + g.z * tx[i]); } // en la ciudad manda la cuesta

  // Distancia a otros tramos del circuito: sirve para no invadirlos con taludes ni edificios.
  const holgura = new Float64Array(n).fill(400), hueco = Math.round(90 / paso);
  if (!plano) for (let i = 0; i < n; i += 2) {
    let m = 400;
    for (let j = 0; j < n; j += 3) {
      const sep = Math.abs(i - j);
      if (Math.min(sep, n - sep) < hueco) continue;
      const q = hipo(x[i] - x[j], z[i] - z[j]);
      if (q < m) m = q;
    }
    holgura[i] = m; holgura[(i + 1) % n] = m;
  }

  const t = { ficha, n, paso, largo, x, y, z, tx, tz, curva, pend, peralte, ancho, zona, holgura, indice: null, plano };

  // Sitio a cada lado del eje. En la ciudad se mide hasta el bordillo de verdad: los cruces son más anchos y las esquinas, más estrechas
  t.izq = ancho.map(a => a / 2); t.der = t.izq;
  if (plano) for (const [k, l] of [['izq', -1], ['der', 1]]) { const v = new Float64Array(n); for (let i = 0; i < n; i++) { let d = 0; while (d < ancho[i] / 2 + 3 && plano.en(x[i] - tz[i] * l * (d + .4), z[i] + tx[i] * l * (d + .4)) === 1) d += .4; v[i] = d; } t[k] = v.map((_, i) => { let m = Infinity; for (let q = -2; q <= 2; q++) m = Math.min(m, v[mod(i + q, n)]); return m; }); }

  // Índice espacial para búsquedas globales.
  const CELDA = 60, celdas = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.floor(x[i] / CELDA) + ',' + Math.floor(z[i] / CELDA);
    if (!celdas.has(k)) celdas.set(k, []);
    celdas.get(k).push(i);
  }
  t.cercanos = (px, pz, radio) => {
    const sal = [], cx0 = Math.floor((px - radio) / CELDA), cx1 = Math.floor((px + radio) / CELDA);
    const cz0 = Math.floor((pz - radio) / CELDA), cz1 = Math.floor((pz + radio) / CELDA);
    for (let a = cx0; a <= cx1; a++) for (let b = cz0; b <= cz1; b++) {
      const l = celdas.get(a + ',' + b);
      if (l) for (const i of l) sal.push(i);
    }
    return sal;
  };
  t.atajos = (plano ? fichasDeAtajos(t, plano, ficha.atajos, (x, z) => localizar(t, x, z, -1, {})) : ficha.atajos || []).map((a, i) => crearAtajo(t, a, i));
  if (plano) { // las barreras solo se calculan cuando se va a correr
    let C = null; t.rampas = rampasDe(t, plano); t.cierre = () => C ||= { barreras: cerrar(t, plano), cerca: null }; t.cerca = (x, z) => { const c = t.cierre(); c.cerca ||= rejilla([...c.barreras, ...t.rampas.flatMap(r => r.lados)]); return c.cerca(x, z); };
  }
  t.abierto = bocas(t, t.atajos);
  // El atajo más cercano a un punto, si su borde queda a menos de `margen` metros (e < 0: dentro de él)
  const CA = 40, reja = new Map(); for (const a of t.atajos) for (let i = 0; i < a.n; i++) { const k = Math.floor(a.x[i] / CA) + ',' + Math.floor(a.z[i] / CA); if (!reja.has(k)) reja.set(k, []); reja.get(k).push([a, i]); }
  t.junto = (px, pz, margen = 0) => {
    if (!t.atajos.length) return null; let m = Infinity, q = null; const cx = Math.floor(px / CA), cz = Math.floor(pz / CA);
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) for (const p of reja.get(i + ',' + j) || []) { const d = (p[0].x[p[1]] - px) ** 2 + (p[0].z[p[1]] - pz) ** 2; if (d < m) { m = d; q = p; } }
    if (!q) return null; const [a, i] = q, dx = px - a.x[i], dz = pz - a.z[i], av = Math.abs(dx * a.tx[i] + dz * a.tz[i]), d = -dx * a.tz[i] + dz * a.tx[i], e = (av > a.paso ? Math.sqrt(m) : Math.abs(d)) - a.ancho[i] / 2;
    return e < margen ? { a, i, d, e } : null;
  };
  return t;
}

// Marca, a cada lado de una vía, los índices donde su borde cae dentro de otra: ahí no hay barrera.
// `hasta` mira también más afuera, para quitar la acera que cruza el desvío.
function bocas(t, otras) {
  const mirar = hasta => Object.fromEntries([-1, 1].map(lado => {
    const v = new Uint8Array(t.n), l = {};
    for (const o of otras) for (let i = 0; i < t.n; i++) for (const e of hasta) {
      const d = lado * (t.ancho[i] / 2 + e), x = t.x[i] - t.tz[i] * d, z = t.z[i] + t.tx[i] * d; localizar(o, x, z, -1, l);
      if (Math.abs(l.d) < o.ancho[l.i] / 2 + .25 && (!o.abierta || (l.i > 0 && l.i < o.n - 1))) v[i] = 1;
    }
    return [lado, v];
  }));
  return { barrera: mirar([.3]), acera: mirar([.3, 2, 4, 6, 7.9]) };
}

// Un atajo es una vía abierta: nace pegada al borde de la pista en `de`, se separa y vuelve a entrar en `a`.
// Tiene las mismas columnas que el trazado, y además `sm`: a qué metro del circuito equivale cada punto.
export function crearAtajo(t, f, indice = 0) {
  const lado = f.lado, ladoFin = f.ladoFin ?? lado, sale = f.a > f.de ? f.a : f.a + t.largo, W = f.ancho;
  const d0 = f.d0 ?? lado * (valor(t, 'ancho', f.de) / 2 - W / 2 - .2), d1 = f.d1 ?? ladoFin * (valor(t, 'ancho', sale) / 2 - W / 2 - .2);
  const ini = posicionEn(t, f.de, d0), fin = posicionEn(t, sale, d1), P = [[ini.x, ini.z], ...(f.puntos || []), [fin.x, fin.z]], N = P.length;
  const cuerda = i => hipo(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
  const tan = P.map((q, i) => { // tangentes: la de la pista en los extremos, la de los vecinos en medio
    if (i === 0) return [Math.sin(ini.rumbo), Math.cos(ini.rumbo)]; if (i === N - 1) return [Math.sin(fin.rumbo), Math.cos(fin.rumbo)];
    const x = P[i + 1][0] - P[i - 1][0], z = P[i + 1][1] - P[i - 1][1], l = hipo(x, z); return [x / l, z / l];
  });
  let X = [], Z = [];
  for (let i = 0; i < N - 1; i++) { const L = cuerda(i) * (f.tension ?? 1); for (let k = 0; k < 80; k++) {
    const u = k / 80, u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
    X.push(a * P[i][0] + b * L * tan[i][0] + c * P[i + 1][0] + d * L * tan[i + 1][0]); Z.push(a * P[i][1] + b * L * tan[i][1] + c * P[i + 1][1] + d * L * tan[i + 1][1]);
  } }
  X.push(fin.x); Z.push(fin.z);
  const acum = [0]; for (let i = 1; i < X.length; i++) acum.push(acum[i - 1] + hipo(X[i] - X[i - 1], Z[i] - Z[i - 1]));
  const largo = acum[acum.length - 1], n = Math.round(largo / PASO_OBJETIVO) + 1, paso = largo / (n - 1), col = () => new Float64Array(n);
  const a = { ...f, indice, ficha: t.ficha, abierta: true, atajo: true, tierra: f.firme === 'tierra', lado, ladoFin, d0, d1, n, paso, largo, x: col(), y: col(), z: col(), tx: col(), tz: col(), curva: col(), pend: col(), peralte: col(), ancho: col().fill(W), zona: col(), holgura: col().fill(400), sm: col() };
  for (let q = 0, i = 0; q < n; q++) { const s = Math.min(largo, q * paso); while (i < X.length - 2 && acum[i + 1] < s) i++; const u = (s - acum[i]) / (acum[i + 1] - acum[i] || 1); a.x[q] = X[i] + (X[i + 1] - X[i]) * u; a.z[q] = Z[i] + (Z[i + 1] - Z[i]) * u; }
  const der = (v, w) => { for (let i = 0; i < n; i++) { const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1); w[i] = (v[q] - v[p]) / ((q - p) * paso); } };
  der(a.x, a.tx); der(a.z, a.tz); for (let i = 0; i < n; i++) { const l = hipo(a.tx[i], a.tz[i]); a.tx[i] /= l; a.tz[i] /= l; }
  for (let i = 1; i < n - 1; i++) a.curva[i] = Math.asin(acotar(a.tx[i - 1] * a.tz[i + 1] - a.tz[i - 1] * a.tx[i + 1], -1, 1)) / (2 * paso);
  // Junto a la pista comparte su altura y su peralte; por en medio sube o baja con suavidad
  const M = Array.from({ length: n }, (_, i) => ({ ...localizar(t, a.x[i], a.z[i], -1, {}) })), junto = i => Math.abs(M[i].d) < t.ancho[M[i].i] / 2 + W / 2 + 1.5;
  let e = 0, s = n - 1; while (e < n - 1 && junto(e + 1) && Math.abs(M[e + 1].s - f.de) < 140) e++; while (s > e && junto(s - 1)) s--;
  a.entra = e; a.sale = s; // últimos índices pegados a la pista
  const D = t.largo, rel = v => { let q = v - f.de; if (q < -D / 2) q += D; else if (q > D) q -= D; return q; }, alt = i => alturaEn(t, M[i].s, M[i].d);
  for (let i = 0; i < n; i++) if (i <= e || i >= s) { a.y[i] = alt(i); a.peralte[i] = valor(t, 'peralte', M[i].s); a.sm[i] = f.de + rel(M[i].s); }
  const H = Math.max(1, s - e) * paso, m0 = (a.y[e] - a.y[Math.max(0, e - 3)]) / (Math.min(3, e) * paso || 1), m1 = (a.y[Math.min(n - 1, s + 3)] - a.y[s]) / (Math.min(3, n - 1 - s) * paso || 1);
  for (let i = e + 1; i < s; i++) {
    const u = (i - e) / (s - e), u2 = u * u, u3 = u2 * u, S = u * u * (3 - 2 * u);
    a.y[i] = (2 * u3 - 3 * u2 + 1) * a.y[e] + (u3 - 2 * u2 + u) * H * m0 + (3 * u2 - 2 * u3) * a.y[s] + (u3 - u2) * H * m1;
    const cerca = Math.max(1 - (i - e) * paso / 30, 1 - (s - i) * paso / 30, 0); a.peralte[i] = acotar(a.curva[i] * 4, -.08, .08) * (1 - cerca) + (u < .5 ? a.peralte[e] : a.peralte[s]) * cerca;
    a.sm[i] = a.sm[e] + (a.sm[s] - a.sm[e]) * u;
    a.zona[i] = t.zona[M[S < .5 ? e : s].i];
  }
  for (let i = 0; i < n; i++) if (i <= e || i >= s) a.zona[i] = t.zona[M[i].i];
  if (t.plano) for (let i = 0; i < n; i++) { const q = a.alto && t.plano.altos.en(a.x[i], a.z[i]); a.y[i] = q ? q.y : t.plano.altura(a.x[i], a.z[i]); }
  der(a.y, a.pend); a.recorta = a.sm[n - 1] - a.sm[0] - largo;
  // Velocidad de paso: por las curvas, y frenando para volver a la pista
  const lat = a.tierra ? 11.5 : 14; a.v = col(); for (let i = 0; i < n; i++) { let k = 0; for (let j = -3; j <= 3; j++) k += Math.abs(a.curva[acotar(i + j, 1, n - 2)]) / 7; a.v[i] = Math.min(a.tierra ? 52 : 62, Math.sqrt(lat / Math.max(k, 1e-4))); }
  for (let i = n - 2; i >= 0; i--) a.v[i] = Math.min(a.v[i], Math.sqrt(a.v[i + 1] ** 2 + 2 * 11 * paso));
  a.abierto = bocas(a, [t]);
  return a;
}

export const indiceDe = (t, s) => t.abierta ? Math.floor(acotar(s, 0, t.largo - .001) / t.paso) : Math.floor(mod(s, t.largo) / t.paso) % t.n;

// Valor interpolado de una columna en la distancia s.
export function valor(t, col, s) {
  const v = t[col];
  if (t.abierta) { const q = acotar(s, 0, t.largo) / t.paso, i = Math.min(t.n - 2, Math.floor(q)); return v[i] + (v[i + 1] - v[i]) * (q - i); }
  const q = mod(s, t.largo) / t.paso, i = Math.floor(q) % t.n, f = q - Math.floor(q);
  return v[i] + (v[(i + 1) % t.n] - v[i]) * f;
}

export function alturaEn(t, s, d) {
  return valor(t, 'y', s) - d * Math.tan(valor(t, 'peralte', s));
}

export function posicionEn(t, s, d = 0) {
  const x = valor(t, 'x', s), z = valor(t, 'z', s), tx = valor(t, 'tx', s), tz = valor(t, 'tz', s);
  const l = hipo(tx, tz);
  return { x: x - tz / l * d, y: alturaEn(t, s, d), z: z + tx / l * d, rumbo: Math.atan2(tx, tz) };
}

const saltos = new WeakMap(); function mayorSalto(t) { let m = saltos.get(t.x); if (!m) { m = .01; for (let i = 1; i < t.n; i++) m = Math.max(m, hipo(t.x[i] - t.x[i - 1], t.z[i] - t.z[i - 1])); saltos.set(t.x, m *= 1.000001); } return m; }
// Proyecta un punto sobre el eje. Con `cerca` busca solo alrededor de ese índice.
export function localizar(t, px, pz, cerca = -1, sal = {}) {
  let mejor = Infinity, i0 = 0;
  const probar = i => {
    const q = (t.x[i] - px) ** 2 + (t.z[i] - pz) ** 2;
    if (q < mejor) { mejor = q; i0 = i; }
  };
  if (cerca >= 0) for (let k = -8; k <= 8; k++) probar(t.abierta ? acotar(cerca + k, 0, t.n - 1) : mod(cerca + k, t.n));
  // Búsqueda completa. Entre un punto y el siguiente no hay más de `salto` metros, así que desde uno lejano se pueden pasar por alto los que no llegarían a ser el más cercano
  if (cerca < 0 || mejor > 900) { const salto = mayorSalto(t); let r = Infinity; mejor = Infinity; for (let i = 0; i < t.n;) { const a = mejor; probar(i); if (mejor < a) { r = Math.sqrt(mejor); i++; } else i += Math.max(1, Math.floor((hipo(t.x[i] - px, t.z[i] - pz) - r) / salto - 1e-6)); } }
  const dx = px - t.x[i0], dz = pz - t.z[i0];
  const av = dx * t.tx[i0] + dz * t.tz[i0];
  sal.i = i0;
  const s = i0 * t.paso + acotar(av, -t.paso, t.paso);
  sal.s = t.abierta ? acotar(s, 0, t.largo) : mod(s, t.largo);
  sal.d = -dx * t.tz[i0] + dz * t.tx[i0];
  return sal;
}

export const nombreZona = (t, s) => ZONAS[t.zona[indiceDe(t, s)]];

// Curvatura geométrica (1/m, positiva a la derecha) de una línea definida por desplazamientos laterales d[i].
export function curvaturaLinea(t, d) {
  const n = t.n, x = new Float64Array(n), z = new Float64Array(n);
  for (let i = 0; i < n; i++) { x[i] = t.x[i] - t.tz[i] * d[i]; z[i] = t.z[i] + t.tx[i] * d[i]; }
  const kur = new Float64Array(n), H = 4;
  for (let i = 0; i < n; i++) {
    const a = mod(i - H, n), b = (i + H) % n;
    const ax = x[i] - x[a], az = z[i] - z[a], bx = x[b] - x[i], bz = z[b] - z[i];
    const la = hipo(ax, az), lb = hipo(bx, bz);
    kur[i] = Math.asin(acotar((ax * bz - az * bx) / (la * lb), -1, 1)) / ((la + lb) / 2);
  }
  return suavizar(kur, 4);
}

// Trazada ideal (mínima curvatura): abre por fuera antes de girar, muerde el vértice interior y sale abriéndose; en recta larga va derecha.
export function crearTrazada(t, { margen = 1.80, lateral = 15.5, frenada = 13, potencia = 230, punta = 76 } = {}) {
  const SALTO = 3, m = Math.floor(t.n / SALTO), o = new Float64Array(m);
  const idx = i => mod(i, m) * SALTO;
  const limI = new Float64Array(m), limD = new Float64Array(m), curvW = new Float64Array(m);
  const bx = new Float64Array(m), bz = new Float64Array(m), tx = new Float64Array(m), tz = new Float64Array(m);
  const px = new Float64Array(m), pz = new Float64Array(m);
  const margenEn = i => margen + (t.plano ? acotar((Math.abs(t.curva[i]) - .025) / .04, 0, 1) * .30 : .35);
  for (let i = 0; i < m; i++) {
    const j = idx(i), mg = margenEn(j);
    bx[i] = px[i] = t.x[j]; bz[i] = pz[i] = t.z[j]; tx[i] = t.tx[j]; tz[i] = t.tz[j];
    limI[i] = Math.min(0, mg - t.izq[j]); limD[i] = Math.max(0, t.der[j] - mg);
    let kc = 0; for (let q = -14; q <= 14; q++) kc = Math.max(kc, Math.abs(t.curva[idx(i + q)]));
    curvW[i] = acotar((kc - .004) / .015, 0, 1);
  }
  // Relajación biharmónica (minimiza ∫k²ds -> fuera-dentro-fuera) mezclada con tensión en recta para no serpentear
  for (const [k, veces, w] of [[24, 30, .35], [12, 55, .42], [6, 80, .46], [3, 100, .48], [1, 110, .45]]) {
    for (let v = 0; v < veces; v++) for (let i = 0; i < m; i++) {
      const im1 = mod(i - k, m), ip1 = mod(i + k, m), im2 = mod(i - 2 * k, m), ip2 = mod(i + 2 * k, m);
      const bx1 = (4 * (px[im1] + px[ip1]) - (px[im2] + px[ip2])) / 6;
      const bz1 = (4 * (pz[im1] + pz[ip1]) - (pz[im2] + pz[ip2])) / 6;
      const sx1 = (px[im1] + px[ip1]) * .5, sz1 = (pz[im1] + pz[ip1]) * .5;
      const alfa = .04 + .65 * (1 - curvW[i]);
      const mx = bx1 * (1 - alfa) + sx1 * alfa - px[i], mz = bz1 * (1 - alfa) + sz1 * alfa - pz[i];
      const no = acotar(o[i] + (-mx * tz[i] + mz * tx[i]) * w, limI[i], limD[i]);
      o[i] = no; px[i] = bx[i] - tz[i] * no; pz[i] = bz[i] + tx[i] * no;
    }
  }
  const des = new Float64Array(t.n);
  for (let i = 0; i < t.n; i++) {
    const q = i / SALTO, a = Math.floor(q), f = q - a;
    des[i] = o[mod(a, m)] * (1 - f) + o[mod(a + 1, m)] * f;
  }
  const d = suavizar(des, 8), n = t.n;
  for (let i = 0; i < n; i++) { const mg = margenEn(i); d[i] = acotar(d[i], Math.min(0, mg - t.izq[i]), Math.max(0, t.der[i] - mg)); }
  const kur = curvaturaLinea(t, d);
  const v = kur.map(k => Math.min(punta, Math.sqrt(lateral / Math.max(Math.abs(k), 1e-5))));
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[(i + 1) % n] ** 2 + 2 * frenada * t.paso));
    for (let i = 0; i < n; i++) {
      const a = v[mod(i - 1, n)], ac = Math.min(9, potencia / a) - 5e-4 * a * a;
      v[i] = Math.min(v[i], Math.sqrt(a * a + 2 * Math.max(ac, 0) * t.paso));
    }
  }
  return { d, v, curva: kur };
}
