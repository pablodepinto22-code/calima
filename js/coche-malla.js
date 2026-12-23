// Coches modelados por secciones. Tres carrocerías propias a partir de curvas de perfil.
import {
  AddEquation, BufferAttribute, BufferGeometry, Color, CustomBlending, Group, Mesh, MeshBasicMaterial, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, SrcAlphaFactor, ZeroFactor,
} from './three.min.js';
import { material } from './materiales.js';
import { Malla } from './malla.js';
import { lienzo, textura, texturaMancha } from './texturas.js';

// Interpolación monótona por tramos: [[z, valor], ...] con z decreciente o creciente
const curva = pts => {
  const p = pts.slice().sort((a, b) => a[0] - b[0]), n = p.length;
  const m = p.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const a = (p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0]), b = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  });
  return x => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0; while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return p[i][1] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + p[i + 1][1] * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2);
  };
};
const sua = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Medidas en metros. z positivo hacia el morro.
export const CARROCERIAS = {
  guirre: { // cupé de motor delantero, zaga corta
    largo: 4.46, ejes: [1.36, -1.30], rueda: .345, radios: 5,
    cima: [[2.23, .56], [2.05, .665], [1.5, .765], [.8, .86], [.1, .90], [-1, .95], [-1.75, 1.00], [-2.1, 1.005], [-2.23, .95]],
    hombro: [[2.23, .55], [2.0, .665], [1.36, .805], [.75, .80], [0, .805], [-.7, .85], [-1.3, .925], [-1.9, .925], [-2.23, .87]],
    ancho: [[2.23, .92], [1.36, .955], [.55, .895], [-.4, .90], [-1.3, .985], [-2.23, .95]],
    bajo: [[2.23, .20], [1.95, .155], [0, .175], [-1.95, .20], [-2.23, .245]],
    techo: [[.98, .80], [.72, .93], [.25, 1.145], [-.15, 1.225], [-.55, 1.225], [-1.1, 1.13], [-1.62, .99], [-1.8, .93]], base: .775, alto: .56,
    ventana: [.50, -1.16], aleron: 'pato', drl: 'filo', piloto: 'barra',
  },
  perenquen: { // compacto de rally, voladizos cortos y techo largo
    largo: 4.12, ejes: [1.28, -1.24], rueda: .335, radios: 7,
    cima: [[2.06, .64], [1.9, .765], [1.4, .87], [.95, .935], [.1, .95], [-1, .97], [-1.75, .99], [-2.06, .97]],
    hombro: [[2.06, .62], [1.85, .75], [1.28, .87], [.7, .85], [0, .855], [-.7, .89], [-1.24, .955], [-1.8, .95], [-2.06, .90]],
    ancho: [[2.06, .90], [1.28, .955], [.5, .875], [-.4, .88], [-1.24, .97], [-2.06, .93]],
    bajo: [[2.06, .22], [1.8, .175], [0, .19], [-1.8, .22], [-2.06, .26]],
    techo: [[1.12, .87], [.85, 1.0], [.35, 1.26], [-.05, 1.345], [-.7, 1.35], [-1.3, 1.30], [-1.72, 1.17], [-1.98, .95]], base: .78, alto: .60,
    ventana: [.60, -1.42], aleron: 'techo', drl: 'doble', piloto: 'ele',
  },
  malpais: { // muscle de capó largo
    largo: 4.72, ejes: [1.46, -1.36], rueda: .36, radios: 10,
    cima: [[2.36, .68], [2.2, .79], [1.6, .865], [.75, .925], [0, .93], [-1, .965], [-1.8, 1.0], [-2.2, 1.0], [-2.36, .95]],
    hombro: [[2.36, .68], [2.15, .80], [1.46, .865], [.7, .845], [0, .85], [-.75, .90], [-1.36, .965], [-2.0, .955], [-2.36, .90]],
    ancho: [[2.36, .95], [1.46, .965], [.55, .91], [-.5, .92], [-1.36, 1.0], [-2.36, .96]],
    bajo: [[2.36, .22], [2.1, .165], [0, .18], [-2.05, .21], [-2.36, .26]],
    techo: [[.72, .87], [.48, .97], [.05, 1.19], [-.3, 1.265], [-.7, 1.262], [-1.25, 1.15], [-1.85, .985], [-2.0, .94]], base: .79, alto: .57,
    ventana: [.28, -1.28], aleron: 'labio', drl: 'cuadro', piloto: 'triple',
  },
};

export const PINTURAS = {
  brasa: { base: '#c8300e', tono: [1.7, .55, 1.6], vinilo: '#10100f', neon: [1, .30, .12] },
  jable: { base: '#d9a441', tono: [1.15, .75, .95], vinilo: '#16120e', neon: [1, .62, .2] },
  marea: { base: '#0c7f86', tono: [1.5, .7, 2.1], vinilo: '#e9e2d4', neon: [.14, .95, .85] },
  basalto: { base: '#23262b', tono: [2.6, 1.3, 2.4], vinilo: '#d5431c', neon: [1, .26, .42] },
  tajinaste: { base: '#a3123f', tono: [.8, .7, 2.4], vinilo: '#f0e6da', neon: [1, .2, .5] },
  salitre: { base: '#cfd0cc', tono: [.95, 1.02, 1.2], vinilo: '#0c5f66', neon: [.6, .85, 1] },
};

function geometriaCarroceria(E) {
  const L2 = E.largo / 2, f = {};
  for (const k of ['cima', 'hombro', 'ancho', 'bajo', 'techo']) f[k] = curva(E[k]);
  const Ra = E.rueda + .058, [zd, zt] = E.ejes;
  const puntas = z => {
    const [z0, p] = z > 0 ? [L2 - .62, 2.3] : [L2 - .34, 2.8], a = Math.abs(z);
    return a <= z0 ? 1 : Math.pow(Math.max(0, 1 - ((a - z0) / (L2 - z0)) ** p), 1 / p);
  };
  const aleta = (z, y) => { let s = 0; for (const e of E.ejes) { const r = Math.hypot(z - e, y - E.rueda); s += .030 * Math.exp(-(((r - Ra) / .075) ** 2)); } return s; };
  const w = z => f.ancho(z) * puntas(z);
  const bajo = z => { let y = f.bajo(z); for (const e of E.ejes) { const d = Ra * Ra - (z - e) ** 2; if (d > 0) y = Math.max(y, E.rueda + Math.sqrt(d)); } return y; };
  // Semiancho del costado a la altura y
  const lado = (z, y) => {
    const y0 = f.bajo(z), y1 = f.hombro(z), a = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
    const vientre = .925 + .075 * Math.sin(Math.min(1, a * 1.25) * Math.PI / 2) - .020 * Math.exp(-(((a - .36) / .13) ** 2)) - .018 * sua(.82, 1, a);
    return w(z) * vientre + aleta(z, y) * puntas(z);
  };
  const R = .055;
  // v: 0 estribo .. .5 hombro .. 1 centro
  const seccion = (z, v) => {
    const yb = bajo(z), yh = f.hombro(z), yc = f.cima(z);
    if (v <= .5) { const y = yb + (yh - R - yb) * (v / .5); return [lado(z, y), y]; }
    const x0 = lado(z, yh - R), r = Math.min(R, x0);
    if (v <= .62) { const g = (v - .5) / .12 * Math.PI / 2; return [x0 - r + Math.cos(g) * r, yh - R + Math.sin(g) * R]; }
    const q = (v - .62) / .38, x = (x0 - r) * (1 - q), m = sua(0, .72, q);
    return [x, yh + (yc - yh) * m - .012 * Math.exp(-(((q - .30) / .06) ** 2)) * sua(.4, .9, z) * 1];
  };
  return { f, L2, Ra, lado, seccion, bajo, w, puntas };
}

// Malla suave a partir de una rejilla de puntos
function rejilla(filas, cols, fn) {
  const p = [], uv = [], idx = [];
  for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) { const [x, y, z, u, v] = fn(i, j); p.push(x, y, z); uv.push(u, v); }
  for (let i = 1; i < filas; i++) for (let j = 1; j < cols; j++) { const k = i * cols + j; idx.push(k - cols - 1, k, k - 1, k - cols - 1, k - cols, k); }
  return { p, uv, idx };
}
function unir(partes) {
  const p = [], uv = [], idx = [];
  for (const q of partes) { const o = p.length / 3; for (const v of q.p) p.push(v); for (const v of q.uv) uv.push(v); for (const k of q.idx) idx.push(k + o); }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const cacheGeo = new Map();
function geometrias(id) {
  if (cacheGeo.has(id)) return cacheGeo.get(id);
  const E = CARROCERIAS[id], S = geometriaCarroceria(E), { L2, f } = S;
  // Estaciones: más densas en los extremos y en los pasos de rueda
  const zs = [];
  for (let i = 0; i <= 190; i++) zs.push(-Math.cos(i / 190 * Math.PI) * .42 * L2 + (i / 95 - 1) * .58 * L2);
  zs[0] = -L2; zs[190] = L2;
  const NV = 33, V = 2 * NV - 1;
  const cuerpo = rejilla(zs.length, V, (i, j) => {
    const z = zs[i], izq = j >= NV, v = (izq ? V - 1 - j : j) / (NV - 1), [x, y] = S.seccion(z, v);
    return [izq ? -x : x, y, z, (z + L2) / E.largo, .28 + .72 * (izq ? 1 - v / 2 : v / 2)];
  });
  // Cabina
  const zc0 = E.techo[E.techo.length - 1][0], zc1 = E.techo[0][0], NC = 70, NK = 21, VC = 2 * NK - 1;
  const cab = (z, v) => {
    const y1 = f.techo(z), y0 = Math.min(y1 - .002, f.hombro(z) - .05), alto = Math.max(0, (y1 - .80) / (Math.max(...E.techo.map(q => q[1])) - .80));
    const cierra = Math.pow(Math.max(0, 1 - Math.abs((z - (zc0 + zc1) / 2) / ((zc1 - zc0) / 2)) ** 5), .5);
    const wb = E.base * (.80 + .20 * cierra), wt = wb + (E.alto - wb) * Math.min(1, alto);
    const n = 3.4, g = v * Math.PI / 2, c = Math.pow(Math.cos(g), 2 / n), s = Math.pow(Math.sin(g), 2 / n), y = y0 + (y1 - y0) * s;
    return [(wb + (wt - wb) * s) * c, y];
  };
  const cabina = rejilla(NC, VC, (i, j) => {
    const z = zc0 + (zc1 - zc0) * i / (NC - 1), izq = j >= NK, v = (izq ? VC - 1 - j : j) / (NK - 1), [x, y] = cab(z, v);
    return [izq ? -x : x, y, z, (z - zc0) / (zc1 - zc0), .26 * (izq ? 1 - v / 2 : v / 2)];
  });
  const pintado = unir([cuerpo, cabina]);

  // --- Piezas negras y luces ---
  const N = [.018, .018, .020], M = new Malla(), F = new Malla(), T = new Malla(), LED = new Malla();
  // Superficie del morro o la zaga: z para (x, y)
  const frente = (x, y, dir) => {
    let a = 0, b = L2; const q = Math.abs(x);
    for (let k = 0; k < 24; k++) { const m = (a + b) / 2; S.lado(dir * m, y) > q && y >= f.bajo(dir * m) - .2 && y <= f.cima(dir * m) + .03 ? a = m : b = m; }
    return dir * a;
  };
  const parche = (malla, dir, x0, x1, yA, yB, col, emi, sep = .008, n = 14) => {
    // yA, yB: funciones de x (0..1 a lo largo del parche)
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n, xa = x0 + (x1 - x0) * a, xb = x0 + (x1 - x0) * b;
      const Q = (x, y) => [x, y, frente(x, y, dir) + dir * sep];
      const ya0 = yA(a), ya1 = yB(a), yb0 = yA(b), yb1 = yB(b), H = 3;
      for (let h = 0; h < H; h++) {
        const m = (p, q, t) => p + (q - p) * t, A = Q(xa, m(ya0, ya1, h / H)), B = Q(xb, m(yb0, yb1, h / H)), C = Q(xb, m(yb0, yb1, (h + 1) / H)), D = Q(xa, m(ya0, ya1, (h + 1) / H));
        (dir > 0) === (x1 > x0) ? malla.cara(A, B, C, D, col, { emi }) : malla.cara(B, A, D, C, col, { emi });
      }
    }
  };
  const c = v => () => v, y0 = f.hombro(L2 - .1), nar = f.cima(L2 - .02);
  // Morro: entradas de aire, parrilla y splitter
  const bT = f.bajo(L2 - .1) + .04;
  parche(M, 1, -.58, .58, q => bT + .0 * q, q => bT + .14 + .03 * Math.cos((q - .5) * 3), N, null);
  for (const s of [-1, 1]) parche(M, 1, s * .64, s * .85, q => bT + .02 + q * .02, q => bT + .19 - q * .01, N, null, .01, 7);
  for (let k = 1; k < 4; k++) parche(M, 1, -.56, .56, c(bT + k * .036), c(bT + k * .036 + .008), [.09, .09, .1], null, .018);
  if (id === 'malpais') { parche(M, 1, -.80, .80, c(nar - .17), c(nar - .045), N, null, .010, 20); parche(M, 1, -.40, .40, c(nar - .115), c(nar - .100), [.25, .25, .26], null, .02); }
  else parche(M, 1, -.30, .30, q => nar - .125 + Math.abs(q - .5) * .03, q => nar - .085 + Math.abs(q - .5) * .01, N, null, .008, 8);
  // Faros
  for (const s of [-1, 1]) {
    const yF = (id === 'malpais' ? nar - .11 : y0 - .065), B = [22, 21, 19.5];
    if (id !== 'malpais') parche(M, 1, s * .42, s * .885, q => yF - .035 + q * .035, q => yF + .025 + q * .05, [.012, .012, .014], null, .008, 12);
    if (E.drl === 'filo') { parche(F, 1, s * .43, s * .87, q => yF + .012 + q * .05, q => yF + .024 + q * .05, [0, 0, 0], B, .016, 12); parche(F, 1, s * .54, s * .64, c(yF - .014), c(yF + .008), [0, 0, 0], B.map(v => v * 1.3), .016, 4); parche(F, 1, s * .67, s * .77, c(yF - .003), c(yF + .018), [0, 0, 0], B.map(v => v * 1.3), .016, 4); }
    if (E.drl === 'doble') for (const h of [-.022, .014]) parche(F, 1, s * .46, s * .84, q => yF + h + q * .035, q => yF + h + .015 + q * .035, [0, 0, 0], B, .016, 10);
    if (E.drl === 'cuadro') for (const x of [.50, .67]) { for (const h of [-.038, .032]) parche(F, 1, s * x, s * (x + .115), c(yF + h), c(yF + h + .010), [0, 0, 0], B, .018, 4); for (const g of [0, .105]) parche(F, 1, s * (x + g), s * (x + g + .010), c(yF - .038), c(yF + .042), [0, 0, 0], B, .018, 2); }
  }
  // Zaga: panel, pilotos, difusor y escapes
  const yz = f.hombro(-L2 + .08) - .075, R = [1, .035, .02], bz = f.bajo(-L2 + .02);
  parche(M, -1, -.84, .84, c(yz - .065), c(yz + .045), [.012, .012, .014], null, .008, 24);
  if (E.piloto === 'barra') parche(T, -1, -.82, .82, q => yz - .004 - .02 * Math.abs(q - .5), q => yz + .018 - .02 * Math.abs(q - .5), [0, 0, 0], R, .016, 26);
  for (const s of [-1, 1]) {
    if (E.piloto === 'barra') parche(T, -1, s * .60, s * .83, c(yz - .045), c(yz - .030), [0, 0, 0], R, .016, 8);
    if (E.piloto === 'ele') { parche(T, -1, s * .46, s * .85, c(yz + .012), c(yz + .034), [0, 0, 0], R, .016, 10); parche(T, -1, s * .79, s * .855, c(yz - .13), c(yz + .034), [0, 0, 0], R, .016, 4); }
    if (E.piloto === 'triple') for (const x of [.40, .555, .71]) parche(T, -1, s * x, s * (x + .115), c(yz - .045), c(yz + .028), [0, 0, 0], R, .016, 4);
  }
  parche(M, -1, -.80, .80, c(bz + .005), q => bz + .20 - Math.abs(q - .5) ** 3 * .5, N, null, .012, 22);
  parche(M, -1, -.27, .27, c(bz + .235), c(bz + .365), [.03, .03, .032], null, .010, 8);
  parche(M, -1, -.235, .235, c(bz + .25), c(bz + .35), [.62, .60, .55], [.10, .09, .08], .016, 8);
  parche(M, -1, -.17, .17, c(bz + .282), c(bz + .318), [.02, .02, .03], null, .020, 6);
  for (const s of [-1, 1]) parche(M, -1, s * .66, s * .80, c(bz + .235), c(bz + .275), [.25, .02, .02], [.5, .03, .02], .012, 4);
  for (let k = -3; k <= 3; k++) M.caja(k * .16, bz - .085, -L2 + .13, .016, .15, .30, 0, [.05, .05, .054]);
  const esc = id === 'perenquen' ? [-.07, .07] : [-.50, -.36, .36, .50];
  for (const x of esc) { const z = -L2 - .02, y = bz + .095; M.tubo([x, y, z + .3], [x, y, z], .052, .052, 12, [.34, .33, .33]); M.tubo([x, y, z], [x, y, z + .25], .042, .040, 12, [.01, .01, .01]); }
  // Splitter, faldones, bajos y pasos de rueda
  const zf = L2 - .60;
  for (let k = 0; k < 16; k++) {
    const a = -.86 + k / 16 * 1.72, b = a + 1.72 / 16, za = frente(a, bT + .05, 1) + .055, zb = frente(b, bT + .05, 1) + .055, y = f.bajo(L2 - .3) - .035;
    M.cara([a, y + .022, za], [b, y + .022, zb], [b, y + .022, zf], [a, y + .022, zf], N); M.cara([a, y, za], [b, y, zb], [b, y + .022, zb], [a, y + .022, za], N);
  }
  for (const s of [-1, 1]) {
    const a = E.ejes[1] + S.Ra + .02, b = E.ejes[0] - S.Ra - .02;
    M.caja(s * (S.lado((a + b) / 2, .3) - .05), .10, (a + b) / 2, .16, .085, b - a, 0, N);
    for (const e of E.ejes) for (let k = 0; k < 18; k++) {
      const g0 = -.35 + k / 18 * (Math.PI + .7), g1 = -.35 + (k + 1) / 18 * (Math.PI + .7), r = S.Ra + .004, P = (g, x) => [x, Math.max(.12, E.rueda + Math.sin(g) * r), e + Math.cos(g) * r];
      const xo = s * (S.lado(e, .7) - .02), xi = s * .50, q = [P(g0, xo), P(g1, xo), P(g1, xi), P(g0, xi)];
      M.cara(...(s > 0 ? q : q.reverse()), [.008, .008, .009]);
      if (k === 0) M.cara(...[[xi, .1, e - r], [xi, .1, e + r], [xi, E.rueda + r, e + r], [xi, E.rueda + r, e - r]][s > 0 ? 'slice' : 'reverse'](), [.006, .006, .007]);
    }
    // Retrovisores
    const zr = E.ventana[0] - .08, xr = E.base + .07, yr = f.hombro(zr) + .10;
    M.caja(s * xr, yr, zr, .17, .105, .075, s * .12, N); M.caja(s * (xr - .10), yr - .03, zr, .12, .025, .04, 0, N);
    // Toma de aire lateral
    if (id !== 'perenquen') { const z0 = E.ejes[1] + S.Ra + .10, z1 = z0 + .30; const Q = (z, y) => [s * (S.lado(z, y) + .006), y, z]; const q = [Q(z1, .46), Q(z0, .40), Q(z0, .66), Q(z1, .58)]; M.cara(...(s > 0 ? q : q.reverse()), N); }
  }
  M.cara([-.8, .16, -L2 + .25], [.8, .16, -L2 + .25], [.8, .13, L2 - .35], [-.8, .13, L2 - .35], [.006, .006, .006]);
  // Alerones
  const zt = -L2 + .12, yt = f.cima(-L2 + .2);
  if (E.aleron === 'pato') for (let k = 0; k < 12; k++) { const a = -.80 + k / 12 * 1.6, b = a + 1.6 / 12, h = x => .075 * (1 - (x / .86) ** 4), z = x => zt - .10 + .16 * (x / .86) ** 2; M.cara([b, yt - .01, z(b) + .26], [a, yt - .01, z(a) + .26], [a, yt + h(a), z(a)], [b, yt + h(b), z(b)], N); M.cara([a, yt - .05, z(a) + .02], [b, yt - .05, z(b) + .02], [b, yt + h(b), z(b)], [a, yt + h(a), z(a)], N); }
  if (E.aleron === 'labio') { M.caja(0, yt + .17, zt + .02, 1.62, .028, .27, 0, N, { base: true }); for (const s of [-1, 1]) { M.caja(s * .62, yt - .02, zt + .06, .03, .2, .16, 0, N); M.caja(s * .81, yt + .11, zt + .02, .016, .13, .31, 0, N); } }
  if (E.aleron === 'techo') { const y = f.techo(-1.42) - .01; M.caja(0, y - .015, -1.68, 1.16, .03, .42, 0, N, { base: true }); for (const s of [-1, 1]) M.caja(s * .58, y - .07, -1.68, .02, .10, .40, 0, N); }
  // Pinza y disco van fijos al coche
  // --- Rueda: cubierta y llanta, cara exterior en +x ---
  const cub = new Malla(), lla = new Malla(), r = E.rueda, an = .135, G = [.022, .021, .022], A = id === 'malpais' ? [.62, .46, .30] : id === 'perenquen' ? [.86, .86, .84] : [.30, .30, .32];
  const perfil = [[-an * .80, r * .70], [-an, r * .78], [-an, r * .93], [-an * .82, r], [an * .82, r], [an, r * .93], [an, r * .78], [an * .80, r * .70]], D = 36;
  const giro = (m, pf, col) => { for (let k = 0; k < D; k++) for (let q = 0; q < pf.length - 1; q++) { const g0 = k / D * 6.28319, g1 = (k + 1) / D * 6.28319, P = (g, [x, R]) => [x, Math.sin(g) * R, Math.cos(g) * R]; m.cara(P(g0, pf[q]), P(g0, pf[q + 1]), P(g1, pf[q + 1]), P(g1, pf[q]), col); } };
  giro(cub, perfil, G);
  giro(lla, [[an * .80, r * .705], [an * .92, r * .70], [an * .86, r * .655], [-an * .7, r * .63], [-an * .7, r * .1]], por(A, .8));
  giro(lla, [[.005, r * .50], [.02, r * .50], [.02, r * .20]], [.42, .40, .38]); // disco de freno
  const nr = E.radios, gr = nr > 8 ? .085 : nr > 6 ? .11 : .20;
  for (let k = 0; k < nr; k++) for (const par of nr === 5 ? [-.11, .11] : [0]) {
    const g = k / nr * 6.28319, P = (R, u, x) => [x, Math.sin(g + par * (R / r)) * R + Math.cos(g) * u, Math.cos(g + par * (R / r)) * R - Math.sin(g) * u];
    const w0 = gr * .20, w1 = gr * .13, x0 = an * .46, x1 = an * .84, R0 = r * .12, R1 = r * .67;
    const a = [P(R0, -w0, x0 + .02), P(R0, w0, x0 + .02), P(R1, w1, x1), P(R1, -w1, x1)], b = [P(R0, -w0, x0 - .03), P(R0, w0, x0 - .03), P(R1, w1, x1 - .035), P(R1, -w1, x1 - .035)];
    lla.cara(a[1], a[0], a[3], a[2], A); lla.cara(a[0], a[1], a[2], a[3], A); lla.cara(a[0], b[0], b[3], a[3], por(A, .7)); lla.cara(b[1], a[1], a[2], b[2], por(A, .7));
  }
  giro(lla, [[an * .52, r * .17], [an * .60, r * .15], [an * .62, .001]], por(A, .5));
  const geo = {
    pintado, negro: M.geometria(), faros: F.geometria(), pilotos: T.geometria(), cubierta: cub.geometria(), llanta: lla.geometria(), datos: S, spec: E, escapes: esc.map(x => [x, bz + .095, -L2 - .03]),
    faro: [.66, y0 - .05, frente(.66, y0 - .05, 1)], caja: zc0 + ',' + zc1,
  };
  void LED;
  cacheGeo.set(id, geo);
  return geo;
}
const por = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// Lienzo desplegado: la banda superior es la cabina; el resto, el cuerpo (estribo derecho - capó - estribo izquierdo)
function lienzoPintura(id, P) {
  const E = CARROCERIAS[id], W = 2048, H = 1024, [c, g] = lienzo(W, H), L2 = E.largo / 2;
  const U = z => (z + L2) / E.largo * W, Vb = v => H * (1 - (.28 + .72 * v)), Vc = v => H * (1 - .26 * v);
  const zc0 = E.techo[E.techo.length - 1][0], zc1 = E.techo[0][0], Uc = z => (z - zc0) / (zc1 - zc0) * W;
  g.fillStyle = P.base; g.fillRect(0, 0, W, H);
  // Vinilos propios de cada carrocería, simétricos
  const espejo = fn => { fn(v => Vb(v)); fn(v => Vb(1 - v)); };
  g.fillStyle = P.vinilo;
  if (id === 'guirre') espejo(V => { g.beginPath(); g.moveTo(U(1.0), V(.02)); g.lineTo(U(.35), V(.16)); g.lineTo(U(-1.55), V(.142)); g.lineTo(U(-1.72), V(.105)); g.lineTo(U(-.2), V(.11)); g.lineTo(U(.55), V(.02)); g.fill(); });
  if (id === 'perenquen') espejo(V => { for (let k = 0; k < 9; k++) { const z = -.4 - k * .21, a = .05 + k * .006; g.beginPath(); g.moveTo(U(z), V(.01)); g.lineTo(U(z - .12), V(.01)); g.lineTo(U(z - .34), V(a + .15)); g.lineTo(U(z - .22), V(a + .15)); g.fill(); } });
  if (id === 'malpais') for (const s of [-1, 1]) { g.fillRect(U(.75), Vb(.5 + s * .045) - 26, U(2.4) - U(.75), 52); g.fillRect(U(-2.4), Vb(.5 + s * .045) - 26, U(-1.9) - U(-2.4), 52); }
  // Juntas de chapa
  g.strokeStyle = 'rgba(0,0,0,.82)'; g.lineWidth = 4; g.lineJoin = 'round';
  const [pa, pb] = [E.ventana[0] + .10, Math.max(E.ventana[1] + .5, E.ejes[1] + .62)];
  espejo(V => {
    g.beginPath(); g.moveTo(U(pa), V(.27)); g.lineTo(U(pa + .03), V(.12)); g.lineTo(U(pa - .06), V(.035)); g.lineTo(U(pb + .10), V(.035)); g.lineTo(U(pb - .08), V(.15)); g.lineTo(U(pb - .02), V(.27)); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(U(pb + .06), V(.215) - 4, U(.2) - U(0), 9);
    g.beginPath(); g.moveTo(U(E.techo[0][0] + .02), V(.335)); g.lineTo(U(L2 - .42), V(.345)); g.lineTo(U(L2 - .30), V(.42)); g.stroke();
    g.beginPath(); g.moveTo(U(-L2 + .5), V(.33)); g.lineTo(U(-L2 + .10), V(.33)); g.stroke();
    // salidas de aire del capó
    g.fillStyle = 'rgba(0,0,0,.88)';
    for (let k = 0; k < 3; k++) { g.beginPath(); const z = E.ejes[0] - .02 - k * .11; g.moveTo(U(z), V(.385)); g.lineTo(U(z - .05), V(.385)); g.lineTo(U(z - .09), V(.445)); g.lineTo(U(z - .04), V(.445)); g.fill(); }
  });
  // Cabina: cristales oscuros sobre montantes de color
  const [va, vb] = E.ventana; g.fillStyle = '#050607';
  g.fillStyle = P.base; g.fillRect(0, H * .74, W, H * .26);
  g.fillStyle = '#040507';
  for (const m of [v => v, v => 1 - v]) {
    g.beginPath(); g.moveTo(Uc(va + .18), Vc(m(.075))); g.lineTo(Uc(va - .30), Vc(m(.262))); g.lineTo(Uc(vb + .25), Vc(m(.262))); g.lineTo(Uc(vb - .12), Vc(m(.10))); g.lineTo(Uc(vb + .05), Vc(m(.075))); g.closePath(); g.fill();
    g.fillStyle = P.base; g.save(); g.globalAlpha = id === 'perenquen' ? 1 : 0; g.fillRect(Uc(-.62), Vc(m(.18)) - 30, 26, 60); g.restore(); g.fillStyle = '#040507';
  }
  const picoZ = E.techo.reduce((a, b) => b[1] > a[1] ? b : a)[0];
  g.beginPath(); g.moveTo(Uc(zc1), Vc(.20)); g.lineTo(Uc(picoZ + .22), Vc(.315)); g.quadraticCurveTo(Uc(picoZ + .12), Vc(.5), Uc(picoZ + .22), Vc(.685)); g.lineTo(Uc(zc1), Vc(.80)); g.fill();
  const zl = id === 'perenquen' ? -1.50 : -.82;
  g.beginPath(); g.moveTo(Uc(zl), Vc(.335)); g.quadraticCurveTo(Uc(zl + .10), Vc(.5), Uc(zl), Vc(.665)); g.lineTo(Uc(zc0 + .12), Vc(.70)); g.lineTo(Uc(zc0 + .12), Vc(.30)); g.closePath(); g.fill();
  return textura(c, { aniso: 8 });
}

let mancha;
export function crearCocheMalla(id, pintura, { calidad = 2 } = {}) {
  const G = geometrias(id), P = PINTURAS[pintura], raiz = new Group(), chasis = new Group();
  mancha ||= texturaMancha();
  const pint = material({ map: lienzoPintura(id, P), metalness: .50, roughness: .36, clearcoat: 1, clearcoatRoughness: .035, envMapIntensity: 1.25 }, {
    luz: false, farolas: 'todo', fisico: true, clave: 'pintura', uniforms: { uTono: { value: new Color(...P.tono) } },
    parches: {
      fPars: 'uniform vec3 uTono;',
      // Pintura camaleón: vira de tono al mirarla de refilón
      normal: 'float refilon = 1. - abs(dot(normalize(vViewPosition), normal)); diffuseColor.rgb *= mix(vec3(1.), uTono, smoothstep(.15,.95,refilon));',
    },
  });
  const negro = material({ vertexColors: true, roughness: .45, metalness: .2 }, { luz: false, farolas: calidad > 0 ? 'todo' : false, clave: 'negro' });
  const metal = material({ vertexColors: true, roughness: .26, metalness: .92, envMapIntensity: 1.5 }, { luz: false, farolas: calidad > 0 ? 'todo' : false, clave: 'negro' });
  const goma = material({ vertexColors: true, roughness: .92 }, { luz: false, clave: 'goma' });
  const luzF = new MeshBasicMaterial({ color: 0xffffff }), luzT = new MeshBasicMaterial({ color: 0xffffff });
  const brillo = geo => { if (!geo.userData.listo) { geo.setAttribute('color', geo.attributes.aEmi); geo.userData.listo = true; } return geo; };
  luzF.vertexColors = luzT.vertexColors = true;
  const cuerpo = new Mesh(G.pintado, pint), piezas = new Mesh(G.negro, negro);
  cuerpo.castShadow = piezas.castShadow = true; cuerpo.receiveShadow = false;
  chasis.add(cuerpo, piezas, new Mesh(brillo(G.faros), luzF), new Mesh(brillo(G.pilotos), luzT));
  raiz.add(chasis);
  const ruedas = [], E = G.spec;
  for (const [e, z] of E.ejes.entries()) for (const s of [1, -1]) {
    const giro = new Group(), eje = new Group(), lado = new Group();
    const cu = new Mesh(G.cubierta, goma), ll = new Mesh(G.llanta, metal); cu.castShadow = true;
    lado.rotation.y = s > 0 ? 0 : Math.PI; lado.add(cu, ll); eje.add(lado); giro.add(eje);
    giro.position.set(s * (G.datos.lado(z, .55) - .125), E.rueda, z);
    raiz.add(giro); ruedas.push({ giro, eje, delante: e === 0, lado: s });
  }
  // Sombra de contacto y resplandores sobre el asfalto. El alfa del lienzo no se toca: lleva la máscara de reflejos.
  const plano = (w, l, col, op, sumar) => {
    const m = new Mesh(new PlaneGeometry(w, l).rotateX(-Math.PI / 2), new MeshBasicMaterial({
      map: mancha, color: col, opacity: op, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation,
      blendSrc: SrcAlphaFactor, blendDst: sumar ? OneFactor : OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    m.renderOrder = 2; raiz.add(m); return m;
  };
  plano(2.9, E.largo * 1.34, 0x000000, 1, false).position.y = .025;
  const neon = plano(3.9, E.largo * 1.42, new Color(...P.neon).multiplyScalar(.85), .42, true); neon.position.y = .035; neon.renderOrder = 3;
  const roja = plano(3.4, 5.5, new Color(1, .05, .02).multiplyScalar(.8), .3, true); roja.position.set(0, .04, -E.largo / 2 - 1.5); roja.renderOrder = 3;
  const haz = plano(8, 24, new Color(1, .93, .8).multiplyScalar(.55), .5, true); haz.position.set(0, .05, E.largo / 2 + 11); haz.renderOrder = 3;
  return { raiz, chasis, ruedas, luzT, luzF, neon, roja, haz, pint, spec: E, geo: G, radio: E.rueda, escapes: G.escapes, faro: G.faro };
}
