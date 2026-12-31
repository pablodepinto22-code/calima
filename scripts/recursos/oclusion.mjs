// Oclusión ambiental de verdad para los coches: desde cada vértice se lanzan rayos a su alrededor y se mira cuántos tropiezan con el propio coche,
// las ruedas o la sombra que deja en el suelo. Se hornea aquí una vez y al jugar no cuesta nada: ocupa el mismo byte que antes llevaba un degradado por altura.
const RAYOS = 128, LEJOS = 1.15, HOJA = 6;

// Árbol de cajas sobre triángulos sueltos: nodos en listas planas, partidos por la mediana del eje más largo
function arbol(T) {
  const n = T.length / 9, id = Uint32Array.from({ length: n }, (_, i) => i), C = new Float32Array(n * 3), cajas = [], hijos = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) C[i * 3 + k] = (T[i * 9 + k] + T[i * 9 + 3 + k] + T[i * 9 + 6 + k]) / 3;
  const nodo = (a, b) => {
    const yo = hijos.length / 2, L = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; hijos.push(0, 0); cajas.push(0, 0, 0, 0, 0, 0);
    for (let i = a; i < b; i++) for (let v = 0; v < 9; v++) { const q = T[id[i] * 9 + v], k = v % 3; if (q < L[k]) L[k] = q; if (q > L[k + 3]) L[k + 3] = q; }
    for (let k = 0; k < 6; k++) cajas[yo * 6 + k] = L[k];
    if (b - a <= HOJA) { hijos[yo * 2] = -a - 1; hijos[yo * 2 + 1] = b; return yo; }
    let e = 0; for (let k = 1; k < 3; k++) if (L[k + 3] - L[k] > L[e + 3] - L[e]) e = k;
    id.subarray(a, b).sort((p, q) => C[p * 3 + e] - C[q * 3 + e]); const m = (a + b) >> 1; hijos[yo * 2] = nodo(a, m); hijos[yo * 2 + 1] = nodo(m, b); return yo;
  };
  nodo(0, n); return { T, id, cajas: Float32Array.from(cajas), hijos: Int32Array.from(hijos) };
}
const pila = new Int32Array(128);
// Distancia al primer choque, o `max` si no hay
function choque({ T, id, cajas, hijos }, o, d, max) {
  let s = 0, m = max; pila[s++] = 0; const ix = 1 / (d[0] || 1e-9), iy = 1 / (d[1] || 1e-9), iz = 1 / (d[2] || 1e-9);
  while (s) {
    const q = pila[--s], c = q * 6, ax = (cajas[c] - o[0]) * ix, bx = (cajas[c + 3] - o[0]) * ix, ay = (cajas[c + 1] - o[1]) * iy, by = (cajas[c + 4] - o[1]) * iy, az = (cajas[c + 2] - o[2]) * iz, bz = (cajas[c + 5] - o[2]) * iz;
    if (Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz), 0) > Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz), m)) continue;
    if (hijos[q * 2] >= 0) { pila[s++] = hijos[q * 2]; pila[s++] = hijos[q * 2 + 1]; continue; }
    for (let i = -hijos[q * 2] - 1; i < hijos[q * 2 + 1]; i++) {
      const t = id[i] * 9, e1x = T[t + 3] - T[t], e1y = T[t + 4] - T[t + 1], e1z = T[t + 5] - T[t + 2], e2x = T[t + 6] - T[t], e2y = T[t + 7] - T[t + 1], e2z = T[t + 8] - T[t + 2], px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
      const tx = o[0] - T[t], ty = o[1] - T[t + 1], tz = o[2] - T[t + 2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) continue; const w = (e2x * qx + e2y * qy + e2z * qz) / det; if (w > 1e-4 && w < m) m = w;
    }
  }
  return m;
}
const DIR = Array.from({ length: RAYOS }, (_, i) => { let v = 0, f = .5, k = i; while (k) { v += f * (k & 1); k >>= 1; f /= 2; } const r = Math.sqrt((i + .5) / RAYOS), a = v * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]; });

/** Cambia `o` en cada parte (el nombre acaba en su nivel de detalle). Tapa lo del nivel 0. F: ficha del coche; via: media vía de cada eje. El cristal no tapa: deja pasar la luz */
export function hornear(clases, F, via) {
  const T = []; for (const [k, d] of Object.entries(clases)) if (k.endsWith('0') && k !== 'cristal0') for (const i of d.i) T.push(d.p[i * 3], d.p[i * 3 + 1], d.p[i * 3 + 2]);
  F.ejes.forEach((z, e) => { for (const s of [-1, 1]) for (let j = 0; j < 20; j++) { const P = (g, x) => [s * x, F.radio + Math.sin(g) * F.radio, z + Math.cos(g) * F.radio], a = j / 10 * Math.PI, b = (j + 1) / 10 * Math.PI, d0 = via[e] - .10, d1 = via[e] + .10; T.push(...P(a, d0), ...P(b, d0), ...P(b, d1), ...P(a, d0), ...P(b, d1), ...P(a, d1)); for (const x of [d0, d1]) T.push(s * x, F.radio, z, ...P(a, x), ...P(b, x)); } });
  const A = arbol(Float32Array.from(T)), W = F.ancho + .04, zc = (F.frente + F.cola) / 2, L = (F.frente - F.cola) / 2 + .04, ya = new Map(), o = [0, 0, 0], d = [0, 0, 0];
  for (const [k, c] of Object.entries(clases)) {
    const pinta = /^(pintura|cristal)/.test(k), Q = pinta ? new Float32Array(c.o.length) : null;
    for (let v = 0; v < c.o.length; v++) {
      const x = c.p[v * 3], y = c.p[v * 3 + 1], z = c.p[v * 3 + 2], nx = c.n[v * 3], ny = c.n[v * 3 + 1], nz = c.n[v * 3 + 2], cl = `${Math.round(Math.abs(x) * 2000)},${Math.round(y * 2000)},${Math.round(z * 2000)},${Math.round(nx * Math.sign(x || 1) * 12)},${Math.round(ny * 12)},${Math.round(nz * 12)}`;
      let q = ya.get(cl);
      if (q === undefined) {
        const s = nz < 0 ? -1 : 1, a = -1 / (s + nz), b = nx * ny * a, t1 = [1 + s * nx * nx * a, s * b, -s * nx], t2 = [b, s + ny * ny * a, -ny]; o[0] = x + nx * .004; o[1] = y + ny * .004; o[2] = z + nz * .004; let tapa = 0;
        for (const [p, r, h] of DIR) {
          d[0] = t1[0] * p + t2[0] * r + nx * h; d[1] = t1[1] * p + t2[1] * r + ny * h; d[2] = t1[2] * p + t2[2] * r + nz * h;
          const m = choque(A, o, d, LEJOS); if (pinta && m < .035) continue; /* un marco o una junta pegados no tiznan la chapa de al lado */ if (m < LEJOS) { tapa += (1 - m / LEJOS) ** .7; continue; }
          if (d[1] < -.01) { const g = o[1] / -d[1], fx = Math.abs(o[0] + d[0] * g) - W, fz = Math.abs(o[2] + d[2] * g - zc) - L, f = Math.max(fx, fz); tapa += .92 * Math.min(1, Math.max(0, 1 - f / .55)); } // el suelo bajo el coche está en sombra; más allá devuelve luz
        }
        ya.set(cl, q = 1 - tapa / RAYOS);
      }
      // Lo demás ya traía su valor (y por debajo de .5 significa rejilla): solo se oscurece
      if (pinta) Q[v] = q; c.o[v] = pinta ? Math.max(.06, q) : c.o[v] >= .5 ? Math.max(.51, c.o[v] * (.30 + .70 * q)) : c.o[v] * (.45 + .55 * q);
    }
    if (pinta) for (let n = 0; n < 3; n++) { // cada vértice se promedia con sus vecinos: en chapas casi planas el azar de los rayos dejaba rayas
      const S = new Float32Array(Q.length), W2 = new Float32Array(Q.length), i = c.i; for (let t = 0; t < i.length; t += 3) for (let j = 0; j < 3; j++) { const a = i[t + j], b = i[t + (j + 1) % 3], L = Math.hypot(c.p[a * 3] - c.p[b * 3], c.p[a * 3 + 1] - c.p[b * 3 + 1], c.p[a * 3 + 2] - c.p[b * 3 + 2]), w = Math.exp(-L / .06) + .02; S[a] += Q[b] * w; W2[a] += w; S[b] += Q[a] * w; W2[b] += w; }
      for (let v = 0; v < Q.length; v++) if (W2[v]) Q[v] = Q[v] * .4 + S[v] / W2[v] * .6; if (n === 2) for (let v = 0; v < Q.length; v++) c.o[v] = Math.max(.06, Q[v]);
    }
  }
}

// Desde dónde mira la cámara de juego: por detrás, hasta 42 grados a cada lado, de cerca y de lejos
const TRAS = [0, -10, 10, -21, 21, -32, 32, -42, 42].flatMap(g => [[4.2, .7], [4.3, 1.5], [4.6, 2.7], [7.8, 2.3], [16, 1.4], [12, 6]].map(([d, y]) => [Math.sin(g / 57.29578) * d, y, -Math.cos(g / 57.29578) * d]));
/** Del nivel 0, solo los triángulos que se ven desde la cámara de juego y los que los tocan. Ni el cristal tapa, ni el alerón, que se cambia en el garaje */
export function desdeAtras(partes) {
  const T = [], R = {}; for (const [k, d] of Object.entries(partes)) if (k.endsWith('0') && !['cristal0', 'ala0', 'placa0'].includes(k)) for (const i of d.i) T.push(d.p[i * 3], d.p[i * 3 + 1], d.p[i * 3 + 2]);
  const A = arbol(Float32Array.from(T)), o = [0, 0, 0], v = [0, 0, 0];
  for (const [k, d] of Object.entries(partes)) {
    if (!k.endsWith('0') || k === 'placa0') continue; const cerca = new Set(), I = [], pt = i => [d.p[i * 3], d.p[i * 3 + 1], d.p[i * 3 + 2]];
    for (let t = 0; t < d.i.length; t += 3) {
      const P = [0, 1, 2].map(j => pt(d.i[t + j])), g = [0, 1, 2].map(j => (P[0][j] + P[1][j] + P[2][j]) / 3), a = [0, 1, 2].map(j => P[1][j] - P[0][j]), b = [0, 1, 2].map(j => P[2][j] - P[0][j]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n); if (l < 1e-12) continue;
      const M = [g, ...P.map(q => [0, 1, 2].map(j => q[j] * .85 + g[j] * .15))];
      const ve = TRAS.some(c => M.some(m => { for (let j = 0; j < 3; j++) v[j] = c[j] - m[j]; const L = Math.hypot(...v); if (v[0] * n[0] + v[1] * n[1] + v[2] * n[2] < 0) return false; for (let j = 0; j < 3; j++) { o[j] = m[j] + n[j] / l * .002; v[j] /= L; } return choque(A, o, v, L) >= L - 1e-6; }));
      if (ve) for (let j = 0; j < 3; j++) cerca.add(d.i[t + j]);
    }
    for (let t = 0; t < d.i.length; t += 3) if (cerca.has(d.i[t]) || cerca.has(d.i[t + 1]) || cerca.has(d.i[t + 2])) I.push(d.i[t], d.i[t + 1], d.i[t + 2]);
    if (I.length) R[k.slice(0, -1)] = { ...d, i: Uint32Array.from(I) };
  }
  return R;
}

// El horno de personajes reutiliza el árbol de triángulos y la distribución de rayos.
export { arbol, choque, DIR };
