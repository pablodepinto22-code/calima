// Lo que tapan los edificios no se dibuja. En cada imagen se levanta el perfil de la ciudad visto desde la cámara, de cerca a lejos,
// y se salta toda malla que quede entera por debajo. Son cuentas exactas y siempre del lado seguro: ante la duda, se dibuja.
import { hipo } from './hipo.js';
const N = 1024, VUELTA = N / (Math.PI * 2), TAU = Math.PI * 2;
const ANILLOS = [16, 26, 38, 52, 68, 86, 106, 128, 152, 178, 206, 238, 274, 316, 364, 420, 490, 580, 700];
const LEJOS = 340;       // m: más allá, un edificio tapa tan poco que no compensa contarlo
const PARTES = 4;        // cada malla se mira en PARTES x PARTES cuadros, cada uno con su altura

// Ángulo por polinomio, sin la función del sistema: se piden miles por imagen. Se equivoca menos de 2e-5 rad, y OJO lo compensa hacia el lado seguro
const OJO = .02; // columnas
export function angulo(z, x) {
  const ax = x < 0 ? -x : x, az = z < 0 ? -z : z, k = ax > az ? az / ax : ax / (az + 1e-30), s = k * k; let a = k * (.9998660 + s * (-.3302995 + s * (.1801410 + s * (-.0851330 + s * .0208351))));
  if (az >= ax) a = Math.PI / 2 - a; if (x < 0) a = Math.PI - a; return z < 0 ? -a : a;
}

/** Ángulo cuyo seno es k, por lo alto: nunca se queda corto */
const seno = k => k < .5 ? k * (1 + k * k * (.16667 + k * k * .12)) : angulo(k, Math.sqrt(1 - k * k)) + 1e-4;

/** Cuadros de una malla: [x, z, radio, altura] por cada uno que tenga algo. Cada triángulo cuenta entero en el cuadro de su centro */
export function cuadros(pos, indice, partes = PARTES) {
  let X0 = Infinity, X1 = -Infinity, Z0 = Infinity, Z1 = -Infinity; for (let i = 0; i < pos.length; i += 3) { X0 = Math.min(X0, pos[i]); X1 = Math.max(X1, pos[i]); Z0 = Math.min(Z0, pos[i + 2]); Z1 = Math.max(Z1, pos[i + 2]); }
  const C = new Map(), n = indice ? indice.length : pos.length / 3, kx = partes / (X1 - X0 + 1e-3), kz = partes / (Z1 - Z0 + 1e-3);
  for (let i = 0; i < n; i += 3) {
    const a = (indice ? indice[i] : i) * 3, b = (indice ? indice[i + 1] : i + 1) * 3, c = (indice ? indice[i + 2] : i + 2) * 3;
    const k = Math.floor(((pos[a] + pos[b] + pos[c]) / 3 - X0) * kx) * partes + Math.floor(((pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3 - Z0) * kz);
    let q = C.get(k); if (!q) C.set(k, q = [Infinity, -Infinity, Infinity, -Infinity, -Infinity]);
    for (const v of [a, b, c]) { const x = pos[v], y = pos[v + 1], z = pos[v + 2]; if (x < q[0]) q[0] = x; if (x > q[1]) q[1] = x; if (z < q[2]) q[2] = z; if (z > q[3]) q[3] = z; if (y > q[4]) q[4] = y; }
  }
  return [...C.values()].map(q => [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2, hipo(q[1] - q[0], q[3] - q[2]) / 2, q[4]]);
}

/** cajas: edificios macizos { x, z, c, s, hx, hz, alto }, apoyados en el suelo; `alto` es la cota de arriba */
export function crearTapados(cajas) {
  const perfil = new Float32Array(N), mallas = [], nb = cajas.length, B = new Float32Array(nb * 4), cerca = new Int32Array(nb), fila = new Int32Array(ANILLOS.length + 1), sigue = new Int32Array(nb);
  let Q = new Float32Array(0), de = new Int32Array(0), prox = new Int32Array(0), ang = new Float32Array(0), medio = new Float32Array(0), pend = new Float32Array(0), nq = 0, lista = [], cubo = new Int32Array(ANILLOS.length), enteras = new Int32Array(ANILLOS.length), tras = new Int32Array(0), sucia = false;
  cajas.forEach((b, i) => { B[i * 4] = b.x; B[i * 4 + 1] = b.z; B[i * 4 + 2] = hipo(b.hx, b.hz); B[i * 4 + 3] = b.alto; });
  const TABLA = Int8Array.from({ length: ANILLOS.at(-1) + 1 }, (_, d) => { let k = -1; while (k + 1 < ANILLOS.length && ANILLOS[k + 1] <= d) k++; return k; }), anillo = d => d < 0 ? -1 : TABLA[d < TABLA.length ? d | 0 : TABLA.length - 1]; // último anillo que queda por delante de una distancia

  function montar() {
    sucia = false; lista = mallas; nq = 0; for (const m of mallas) nq += m.q.length;
    Q = new Float32Array(nq * 4); de = new Int32Array(nq); prox = new Int32Array(nq); tras = new Int32Array(mallas.length); ang = new Float32Array(nq); medio = new Float32Array(nq); pend = new Float32Array(nq);
    let k = 0; mallas.forEach((m, i) => { m.desde = k; for (const q of m.q) { Q.set(q, k * 4); de[k++] = i; } m.hasta = k; });
  }
  /** Añade el perfil de un edificio: solo las columnas que cubre de lado a lado, y a la distancia de su esquina más lejana */
  function levantar(i, cx, cy, cz) {
    const b = cajas[i], dx = b.x - cx, dz = b.z - cz, a0 = angulo(dz, dx); let mi = 0, ma = 0, dmi = 0, dma = 0;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? b.hx : -b.hx, v = k & 2 ? b.hz : -b.hz, x = dx + u * b.c + v * b.s, z = dz - u * b.s + v * b.c; const a = angulo(z * dx - x * dz, x * dx + z * dz), d = x * x + z * z; /* girado para que el centro caiga en 0 */ if (a < mi) { mi = a; dmi = d; } if (a > ma) { ma = a; dma = d; }
    }
    const p = (b.alto - cy) / Math.sqrt(Math.max(dmi, dma)), x = Math.ceil((a0 + mi + TAU) * VUELTA + OJO), y = Math.floor((a0 + ma + TAU) * VUELTA - OJO);
    for (let k = x; k < y; k++) { const j = k & (N - 1); if (p > perfil[j]) perfil[j] = p; }
  }
  /** Si algo que va de ang - medio a ang + medio, con esa pendiente, sale por encima del perfil */
  function asoma(ang, medio, p) { const y = Math.floor((ang + medio) * VUELTA + OJO); for (let j = Math.floor((ang - medio) * VUELTA - OJO); j <= y; j++) if (perfil[j & (N - 1)] < p) return true; return false; }
  /** Los cuadros de una malla, cada uno al último anillo que no llega a tocarlo */
  function partir(m, cx, cy, cz, minimo, pide, fuera, desde) {
    let alguno = false;
    for (let k = m.desde; k < m.hasta; k++) {
      const dx = Q[k * 4] - cx, dz = Q[k * 4 + 1] - cz, r = Q[k * 4 + 2]; if (fuera(dx, dz, r)) continue; alguno = true;
      const d = Math.sqrt(dx * dx + dz * dz), q = d - r > minimo ? anillo(d - r) : -1; if (q < 0) { m.vista = true; return; } const a = q > desde ? q : desde; // los anillos anteriores ya están mirados
      const h = Q[k * 4 + 3] - cy; ang[k] = angulo(dz, dx) + TAU; medio[k] = seno(r / d); pend[k] = h > 0 ? h / (d - r) : h / (d + r); prox[k] = cubo[a]; cubo[a] = k;
    }
    if (!alguno) m.vista = pide;
  }
  const api = {
    /** m: objeto con `pos` e `indice` de su geometría ya en el mundo, `esfera` [x, y, z, r] o `trozos` ya hechos, [x, z, radio, altura]. desdeQue(): metros por debajo de los cuales se dibuja siempre. poner(si): lo enseña o lo esconde. malla: la de three.js, para `ver` */
    sumar({ pos, indice, esfera, trozos, malla, activa = () => true, desdeQue = () => 0, poner }) { const q = trozos || (esfera ? [[esfera[0], esfera[2], esfera[3], esfera[1] + esfera[3]]] : cuadros(pos, indice)); if (!q.length) return; let x = 0, z = 0, r = 0; for (const c of q) { x += c[0] / q.length; z += c[1] / q.length; } for (const c of q) r = Math.max(r, hipo(c[0] - x, c[1] - z) + c[2]); mallas.push({ q, x, z, r, h: Math.max(...q.map(c => c[3])), a: 0, m: 0, p: 0, malla, activa, desdeQue, poner, activada: false, tapada: false, vista: false, desde: 0, hasta: 0 }); sucia = true; },
    get mallas() { return mallas; }, tapadas: 0,
    /** Deja en `L`, desde su puesto n, las mallas que la última cuenta da por vistas */
    ver(L, n) { for (const m of lista) if (m.activada && m.vista) L[n++] = m.malla; L.length = n; return L; },
    olvidar() { for (const m of mallas) if (m.tapada) { m.tapada = false; m.poner(true); } api.tapadas = 0; },
    /** (cx, cy, cz): cámara. (fx, fz): hacia dónde mira, en planta. ancho: tangente de medio encuadre; sin él se mira alrededor */
    mirar(cx, cy, cz, fx = 0, fz = 0, ancho = 0) {
      if (sucia) montar();
      // Fuera del encuadre: por detrás, o más allá de uno de los dos costados
      const largo = Math.sqrt(1 + ancho * ancho), fuera = (dx, dz, r) => { const f = dx * fx + dz * fz; return f < -r || ancho > 0 && Math.abs(dx * fz - dz * fx) - f * ancho > r * largo; };
      perfil.fill(-1e9); fila.fill(-1); cubo.fill(-1); enteras.fill(-1);
      // Edificios, al anillo en el que ya han quedado enteros por delante
      for (let i = 0; i < nb; i++) {
        const dx = B[i * 4] - cx, dz = B[i * 4 + 1] - cz, r = B[i * 4 + 2], d2 = dx * dx + dz * dz; if (d2 > LEJOS * LEJOS || B[i * 4 + 3] <= cy || fuera(dx, dz, r)) continue;
        const d = Math.sqrt(d2); if (d < r + 1.5) { const b = cajas[i], u = Math.abs(dx * b.c - dz * b.s) - b.hx, v = Math.abs(dx * b.s + dz * b.c) - b.hz; if (u < 1.2 && v < 1.2) continue; } // pegados a la pared, puede quedar cortada
        const k = anillo(d + r) + 1; sigue[i] = fila[k]; fila[k] = i;
      }
      // Cada malla se mira primero entera, como un solo cuadro con su altura mayor. Solo si asoma se mira por partes
      for (let i = 0; i < lista.length; i++) {
        const m = lista[i]; m.activada = m.activa(); m.vista = !m.activada; if (m.vista) continue; const minimo = m.desdeQue(), dx = m.x - cx, dz = m.z - cz, d = Math.sqrt(dx * dx + dz * dz), pide = d - m.r <= minimo; /* fuera del encuadre solo hace falta lo que puede echar sombra dentro */ if (fuera(dx, dz, m.r)) { m.vista = pide; continue; }
        const a = pide ? -1 : anillo(d - m.r); if (a < 0) { partir(m, cx, cy, cz, minimo, pide, fuera, 0); continue; }
        const h = m.h - cy; m.a = angulo(dz, dx) + TAU; m.m = seno(m.r / d); m.p = h > 0 ? h / (d - m.r) : h / (d + m.r); tras[i] = enteras[a]; enteras[a] = i;
      }
      for (let a = 0; a < ANILLOS.length; a++) {
        for (let i = fila[a]; i >= 0; i = sigue[i]) levantar(i, cx, cy, cz);
        for (let i = enteras[a]; i >= 0; i = tras[i]) { const m = lista[i]; if (asoma(m.a, m.m, m.p)) { if (m.hasta - m.desde > 1) partir(m, cx, cy, cz, m.desdeQue(), false, fuera, a); else m.vista = true; } }
        for (let k = cubo[a]; k >= 0; k = prox[k]) { const m = lista[de[k]]; if (!m.vista && asoma(ang[k], medio[k], pend[k])) m.vista = true; }
      }
      let n = 0; for (const m of lista) { const t = !m.vista; if (t) n++; if (t !== m.tapada) { m.tapada = t; m.poner(!t); } } api.tapadas = n; return n;
    },
  };
  return api;
}
