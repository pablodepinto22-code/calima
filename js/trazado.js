// Circuito de la isla: datos del trazado y consultas geométricas. Sin DOM ni 3D.
// Ejes: x este, z sur, y arriba. `d` es el desplazamiento lateral, positivo a la derecha de la marcha.

export const ZONAS = ['puerto', 'ciudad', 'puente', 'montana', 'tunel', 'costa'];
const Z = Object.fromEntries(ZONAS.map((z, i) => [z, i]));

// x, altura, z, ancho, zona desde ese punto
const PUNTOS = [
  [-430, 4, 318, 17, 'puerto'], [-200, 4, 322, 17, 'puerto'], [20, 4, 306, 17, 'puerto'],
  [220, 4, 300, 17, 'puerto'], [385, 5, 268, 16, 'ciudad'], [470, 8, 165, 16, 'ciudad'],
  [462, 12, 50, 15, 'ciudad'], [530, 16, -55, 15, 'ciudad'], [655, 20, -120, 15, 'ciudad'],
  [765, 27, -225, 15, 'puente'], [812, 35, -370, 15, 'puente'], [775, 43, -520, 15, 'montana'],
  [640, 52, -600, 14, 'montana'], [490, 61, -545, 14, 'montana'], [365, 70, -560, 14, 'montana'],
  [340, 78, -680, 14, 'montana'], [420, 85, -790, 14, 'montana'], [345, 92, -890, 14, 'montana'],
  [180, 98, -860, 14, 'montana'], [40, 100, -770, 14, 'tunel'], [-110, 97, -720, 14, 'tunel'],
  [-260, 91, -760, 14, 'montana'], [-385, 83, -860, 14, 'montana'], [-505, 74, -835, 14, 'montana'],
  [-510, 66, -715, 14, 'montana'], [-425, 58, -600, 14, 'montana'], [-470, 50, -480, 14, 'montana'],
  [-610, 41, -470, 14, 'montana'], [-745, 32, -520, 14, 'montana'], [-845, 23, -430, 14, 'costa'],
  [-835, 15, -285, 15, 'costa'], [-870, 9, -130, 16, 'costa'], [-885, 5, 40, 16, 'costa'],
  [-825, 4, 195, 16, 'costa'], [-670, 4, 295, 17, 'puerto'],
];

export const PASO_OBJETIVO = 2;
const mod = (a, n) => ((a % n) + n) % n;
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));

function catmull(p0, p1, p2, p3, u) {
  const u2 = u * u, u3 = u2 * u;
  return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (3 * p1 - p0 - 3 * p2 + p3) * u3);
}

function suavizar(v, veces) {
  const n = v.length;
  let a = Float64Array.from(v);
  for (let k = 0; k < veces; k++) {
    const b = new Float64Array(n);
    for (let i = 0; i < n; i++) b[i] = a[i] * .5 + (a[mod(i - 1, n)] + a[mod(i + 1, n)]) * .25;
    a = b;
  }
  return a;
}

// Remuestrea la curva cerrada a paso constante.
function remuestrear(cols, n) {
  const m = cols.x.length, acum = new Float64Array(m + 1);
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    acum[i + 1] = acum[i] + Math.hypot(cols.x[j] - cols.x[i], cols.z[j] - cols.z[i]);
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

export function crearTrazado(puntos = PUNTOS) {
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
  r = remuestrear(r.cols);
  const { x, y, z, ancho, zona } = r.cols, n = x.length, largo = r.largo, paso = largo / n;

  const tx = new Float64Array(n), tz = new Float64Array(n), pend = new Float64Array(n);
  let curva = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n), b = (i + 1) % n;
    const dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz);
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

  // Distancia a otros tramos del circuito: sirve para no invadirlos con taludes ni edificios.
  const holgura = new Float64Array(n).fill(400), hueco = Math.round(90 / paso);
  for (let i = 0; i < n; i += 2) {
    let m = 400;
    for (let j = 0; j < n; j += 3) {
      const sep = Math.abs(i - j);
      if (Math.min(sep, n - sep) < hueco) continue;
      const q = Math.hypot(x[i] - x[j], z[i] - z[j]);
      if (q < m) m = q;
    }
    holgura[i] = m; holgura[(i + 1) % n] = m;
  }

  const t = { n, paso, largo, x, y, z, tx, tz, curva, pend, peralte, ancho, zona, holgura, indice: null };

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
  return t;
}

export const indiceDe = (t, s) => Math.floor(mod(s, t.largo) / t.paso) % t.n;

// Valor interpolado de una columna en la distancia s.
export function valor(t, col, s) {
  const q = mod(s, t.largo) / t.paso, i = Math.floor(q) % t.n, f = q - Math.floor(q);
  const v = t[col];
  return v[i] + (v[(i + 1) % t.n] - v[i]) * f;
}

export function alturaEn(t, s, d) {
  return valor(t, 'y', s) - d * Math.tan(valor(t, 'peralte', s));
}

export function posicionEn(t, s, d = 0) {
  const x = valor(t, 'x', s), z = valor(t, 'z', s), tx = valor(t, 'tx', s), tz = valor(t, 'tz', s);
  const l = Math.hypot(tx, tz);
  return { x: x - tz / l * d, y: alturaEn(t, s, d), z: z + tx / l * d, rumbo: Math.atan2(tx, tz) };
}

// Proyecta un punto sobre el eje. Con `cerca` busca solo alrededor de ese índice.
export function localizar(t, px, pz, cerca = -1, sal = {}) {
  let mejor = Infinity, i0 = 0;
  const probar = i => {
    const q = (t.x[i] - px) ** 2 + (t.z[i] - pz) ** 2;
    if (q < mejor) { mejor = q; i0 = i; }
  };
  if (cerca >= 0) for (let k = -8; k <= 8; k++) probar(mod(cerca + k, t.n));
  if (cerca < 0 || mejor > 900) { mejor = Infinity; for (let i = 0; i < t.n; i++) probar(i); }
  const dx = px - t.x[i0], dz = pz - t.z[i0];
  const av = dx * t.tx[i0] + dz * t.tz[i0];
  sal.i = i0;
  sal.s = mod(i0 * t.paso + acotar(av, -t.paso, t.paso), t.largo);
  sal.d = -dx * t.tz[i0] + dz * t.tx[i0];
  return sal;
}

export const nombreZona = (t, s) => ZONAS[t.zona[indiceDe(t, s)]];

// Trazada ideal: estira una goma elástica entre los bordes y calcula la velocidad de paso.
export function crearTrazada(t, { margen = 2.4, lateral = 15.5, frenada = 13, potencia = 230, punta = 76 } = {}) {
  const SALTO = 3, m = Math.floor(t.n / SALTO), o = new Float64Array(m);
  const idx = i => mod(i, m) * SALTO;
  const px = i => t.x[idx(i)] - t.tz[idx(i)] * o[mod(i, m)], pz = i => t.z[idx(i)] + t.tx[idx(i)] * o[mod(i, m)];
  for (const [k, veces] of [[24, 60], [12, 120], [6, 200], [3, 200], [1, 160]]) {
    for (let v = 0; v < veces; v++) for (let i = 0; i < m; i++) {
      const j = idx(i), lim = t.ancho[j] / 2 - margen;
      const mx = (px(i - k) + px(i + k)) / 2 - px(i), mz = (pz(i - k) + pz(i + k)) / 2 - pz(i);
      o[i] = acotar(o[i] + (-mx * t.tz[j] + mz * t.tx[j]) * .55, -lim, lim);
    }
  }
  const des = new Float64Array(t.n);
  for (let i = 0; i < t.n; i++) {
    const q = i / SALTO, a = Math.floor(q), f = q - a;
    des[i] = o[mod(a, m)] * (1 - f) + o[mod(a + 1, m)] * f;
  }
  const d = suavizar(des, 12), n = t.n;
  const x = d.map((v, i) => t.x[i] - t.tz[i] * v), z = d.map((v, i) => t.z[i] + t.tx[i] * v);
  let kur = new Float64Array(n);
  const H = 4;
  for (let i = 0; i < n; i++) {
    const a = mod(i - H, n), b = (i + H) % n;
    const ax = x[i] - x[a], az = z[i] - z[a], bx = x[b] - x[i], bz = z[b] - z[i];
    const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
    kur[i] = Math.asin(acotar((ax * bz - az * bx) / (la * lb), -1, 1)) / ((la + lb) / 2);
  }
  kur = suavizar(kur, 6);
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
