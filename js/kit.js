// Piezas con volumen de verdad para vestir la ciudad: marcos, balcones, cornisas, escaparates, portales, azoteas y mobiliario.
// Cada pieza se modela una vez y se repite. En la gráfica solo están las que rodean a la cámara: una lista por pieza que se rehace al avanzar.
// Lo que hay en cada edificio se calcula al acercarse y se olvida al alejarse, así que tener miles de balcones no ocupa memoria.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh } from './three.min.js';
import { material } from './materiales.js';
import { GLSL_PBR, PBR } from './pbr.js';

// E (estilo de una cara): c color propio, t cuánto lo tiñe el edificio, q capa, m metal, r aspereza añadida, e luz propia de noche, a cielo que ve (si falta, sale de lo que asoma de la pared)
const E = (c, q = 'revoco', o = {}) => ({ c, q: parseFloat(PBR[q]), t: 0, m: 0, r: 0, e: 0, ...o });
const OBRA = E([1, 1, 1], 'revoco', { t: 1 }), PIEDRA = E([1, 1, 1], 'losa', { t: 1 }), HORM = E([.50, .485, .455], 'hormigon'), HIERRO = E([.030, .031, .034], 'pintura', { m: .5, r: -.1 }), ALU = E([.42, .43, .44], 'pintura', { m: .8, r: -.2 }), BLANCA = E([.66, .65, .62], 'pintura'), MADERA = E([.20, .105, .050], 'madera'), MADERA2 = E([.105, .052, .026], 'madera');
const NEGRA = E([.018, .018, .020], 'pintura'), VIDRIO = E([.030, .040, .046], 'pintura', { m: .35, r: -.62 }), TINTE = E([1, 1, 1], 'pintura', { t: 1 }), LONA = E([1, 1, 1], 'revoco', { t: 1, r: .1 }), BOMBILLA = E([1, .66, .34], 'revoco', { e: 9, a: 1 }), HOJA = E([.050, .098, .026], 'revoco', { r: .2 });

class Pieza {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.x = []; this.k = []; }
  /** Cara plana de cuatro esquinas (o tres). hacia: por dónde mira; si se dan al revés, se les da la vuelta */
  cara(a, b, c, d, est, hacia = null) {
    const n = (p, q, r) => { const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...w) || 1; return w.map(q => q / l); };
    let N = n(a, b, c); if (d && N.every(v => !v)) N = n(a, c, d); if (hacia && N[0] * hacia[0] + N[1] * hacia[1] + N[2] * hacia[2] < 0) { [b, d] = d ? [d, b] : [c, null]; if (!d) c = arguments[1]; N = N.map(v => -v); }
    const i = this.p.length / 3, L = d ? [a, b, c, d] : [a, b, c]; for (const q of L) this.v(q, N, est.ey ? { ...est, e: est.e * est.ey(q) } : est); this.k.push(i, i + 1, i + 2); if (d) this.k.push(i, i + 2, i + 3); return this;
  }
  v(q, N, e) {
    this.p.push(...q); this.n.push(...N.map(v => Math.round(v * 127)), 0); this.c.push(...e.c.map(v => Math.round(Math.min(1, v) * 255)), Math.round(e.t * 255));
    const a = e.a ?? (.50 + .50 * Math.min(1, Math.max(0, q[2]) / .30)) * (N[1] < -.5 ? .62 : 1); this.s.push(255, Math.round(a * 255), 255, Math.round((1 - e.m) * 255)); this.x.push(e.q, Math.round(e.e * 20), Math.round(128 + e.r * 127), 0); return this.p.length / 3 - 1;
  }
  /** Caja de una esquina a otra. sin: caras que no se ven (x X y Y z Z: mínima y máxima de cada eje) */
  caja(x0, y0, z0, x1, y1, z1, est, sin = 'z') {
    const f = (l, ...q) => { if (!sin.includes(l)) this.cara(...q); };
    f('Z', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], est, [0, 0, 1]); f('X', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], est, [1, 0, 0]); f('x', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], est, [-1, 0, 0]);
    f('Y', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], est, [0, 1, 0]); f('y', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], est, [0, -1, 0]); f('z', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], est, [0, 0, -1]); return this;
  }
  /** Perfil [sale, altura] de abajo arriba, estirado a lo ancho, con sus dos tapas */
  moldura(P, x0, x1, est, tapas = true) {
    for (let i = 0; i < P.length - 1; i++) { const [z0, y0] = P[i], [z1, y1] = P[i + 1]; this.cara([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], est); }
    if (tapas) for (let i = 1; i < P.length - 1; i++) for (const [x, s] of [[x0, -1], [x1, 1]]) this.cara([x, P[0][1], P[0][0]], [x, P[i][1], P[i][0]], [x, P[i + 1][1], P[i + 1][0]], null, est, [s, 0, 0]); return this;
  }
  /** Moldura a inglete alrededor de un hueco de w x h apoyado en y0. P: [hacia fuera del hueco, sale]. lados: abajo, derecha, arriba, izquierda */
  cerco(w, h, y0, P, est, lados = [1, 1, 1, 1], xc = 0) {
    const L = [[[-1, 0], [1, 0], [0, -1]], [[1, 0], [1, 1], [1, 0]], [[1, 1], [-1, 1], [0, 1]], [[-1, 1], [-1, 0], [-1, 0]]], pt = ([sx, sy], d, z) => [xc + sx * (w / 2 + d), y0 + (sy ? h + d : -d), z];
    L.forEach(([a, b, o], k) => { if (!lados[k]) return; for (let i = 0; i < P.length - 1; i++) { const [d0, z0] = P[i], [d1, z1] = P[i + 1]; this.cara(pt(a, d0, z0), pt(b, d0, z0), pt(b, d1, z1), pt(a, d1, z1), est, [-(z1 - z0) * o[0], -(z1 - z0) * o[1], d1 - d0]); } }); return this;
  }
  /** Barra fina entre dos puntos: dos caras en ángulo que miran hacia `m` */
  barra(a, b, g, est, m = [0, 0, 1]) { const w = m[2] ? [g, 0, 0] : [0, 0, g], q = (p, s, f) => [p[0] + w[0] * s + m[0] * f, p[1], p[2] + w[2] * s + m[2] * f], n = [m[0], 0, m[2]]; this.cara(q(a, -.5, 0), q(a, 0, g * .5), q(b, 0, g * .5), q(b, -.5, 0), est, n); return this.cara(q(a, 0, g * .5), q(a, .5, 0), q(b, .5, 0), q(b, 0, g * .5), est, n); }
  tubo(a, b, r0, r1, n, est, tapa = false) {
    const d = b.map((v, k) => v - a[k]), l = Math.hypot(...d); d.forEach((v, k) => { d[k] = v / l; }); const q = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = (p, r) => [p[1] * r[2] - p[2] * r[1], p[2] * r[0] - p[0] * r[2], p[0] * r[1] - p[1] * r[0]]; let u = x(d, q); const m = Math.hypot(...u); u = u.map(v => v / m); const w = x(d, u), i0 = this.p.length / 3;
    for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), N = u.map((v, j) => v * c + w[j] * s); this.v(a.map((v, j) => v + N[j] * r0), N, est); this.v(b.map((v, j) => v + N[j] * r1), N, est); }
    for (let i = 0; i < n; i++) { const j = i0 + i * 2; this.k.push(j, j + 2, j + 3, j, j + 3, j + 1); }
    if (tapa) { const c = this.v(b, d, est), e = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t); e.push(this.v(b.map((v, j) => v + (u[j] * cs + w[j] * sn) * r1), d, est)); } for (let i = 0; i < n; i++) this.k.push(c, e[i], e[i + 1]); } return this;
  }
  /** Mata de hojas: puntas en varias direcciones, claras por fuera y oscuras por dentro */
  mata(x, y, z, r, h, n, est, g = 0) { for (let i = 0; i < n; i++) { const a = g + i * 2.4, k = .55 + .45 * ((i * 7 % 5) / 4), c = Math.cos(a), s = Math.sin(a), e = { ...est, a: 1 }, o = { ...est, a: .35 }, b = [x + c * r * .15, y, z + s * r * .15], t = [x + c * r * k, y + h * (.55 + .45 * ((i * 3 % 7) / 6)), z + s * r * k], w = [-s * r * .42, 0, c * r * .42], N = [c * .6, .7, s * .6], i0 = this.p.length / 3; this.v([b[0] - w[0] * .5, b[1], b[2] - w[2] * .5], N, o); this.v([b[0] + w[0] * .5, b[1], b[2] + w[2] * .5], N, o); this.v([t[0] + w[0] * .5, t[1] - h * .18, t[2] + w[2] * .5], N, e); this.v(t, N, e); this.v([t[0] - w[0] * .5, t[1] - h * .18, t[2] - w[2] * .5], N, e); this.k.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 4, i0 + 4, i0 + 2, i0 + 3, i0 + 1, i0, i0 + 2, i0 + 2, i0, i0 + 4, i0 + 2, i0 + 4, i0 + 3); } return this; }
  geometria() {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(this.n), 4, true)); g.setAttribute('aTono', new BufferAttribute(new Uint8Array(this.c), 4, true));
    g.setAttribute('aSol', new BufferAttribute(new Uint8Array(this.s), 4, true)); g.setAttribute('aCapa', new BufferAttribute(new Uint8Array(this.x), 4)); g.setIndex(this.k); g.computeBoundingSphere(); return g;
  }
}

const con = (e, o) => ({ ...e, ...o });
/** Barandilla de hierro de balcón: pasamanos, barra de abajo y balaustres cada `paso` */
function reja(m, w, d, y0, h, paso, est) {
  const x = w / 2; for (const [y, g] of [[y0 + .08, .03], [y0 + h, .045]]) { m.caja(-x, y - g, d - g, x, y, d, est, ''); for (const s of [-1, 1]) m.caja(s > 0 ? x - g : -x, y - g, 0, s > 0 ? x : -x + g, y, d, est, 'zZ'); }
  const n = Math.round(w / paso), q = Math.max(2, Math.round(d / paso)); for (let i = 0; i <= n; i++) { const u = -x + .015 + (w - .03) * i / n; m.barra([u, y0 + .05, d - .02], [u, y0 + h, d - .02], .018, est); } for (let i = 1; i < q; i++) for (const s of [-1, 1]) m.barra([s * (x - .02), y0 + .05, d * i / q], [s * (x - .02), y0 + h, d * i / q], .018, est, [s, 0, 0]);
}
const sillar = (m, l) => { for (let k = 0; k < 6; k++) { const w = k % 2 ? .34 : .52, y = k * .5, a = -.05 * l, b = w * l; m.caja(Math.min(a, b), y + .015, -.4, Math.max(a, b), y + .485, .065, con(PIEDRA, { a: 1 }), 'z'); } };
const LOSA = d => [[0, -.17], [d - .10, -.17], [d - .02, -.12], [d - .02, -.07], [d, -.05], [d, 0], [0, 0]];

// Cada pieza: [cómo se modela, hasta dónde se ve (m), cuántas caben, si da sombra]. En metros: x a lo ancho y centrada, y hacia arriba, z hacia la calle
const PIEZAS = {
  // --- Huecos: hechas para 1 x 1, el edificio les da el tamaño del suyo ---
  marco: [m => { m.cerco(1, 1, 0, [[0, 0], [.005, .055], [.085, .055], [.10, .035], [.10, 0]], OBRA, [0, 1, 1, 1]); m.moldura([[0, -.12], [.05, -.12], [.13, -.06], [.13, 0], [0, .015]], -.60, .60, PIEDRA); }, 105, 900],
  marcoB: [m => { m.cerco(1, 1, 0, [[0, 0], [.005, .07], [.10, .07], [.12, .045], [.12, 0]], PIEDRA, [0, 1, 1, 1]); m.moldura([[0, -.13], [.07, -.13], [.16, -.06], [.16, 0], [0, .015]], -.64, .64, PIEDRA); m.moldura([[0, 1.10], [.08, 1.10], [.10, 1.16], [.22, 1.20], [.22, 1.25], [0, 1.28]], -.66, .66, PIEDRA); for (const s of [-1, 1]) m.caja(s * .56 - .045, -.24, 0, s * .56 + .045, -.12, .09, PIEDRA, 'zY'); m.cara([-.09, 1.0, .10], [.09, 1.0, .10], [.12, 1.12, .12], [-.12, 1.12, .12], PIEDRA, [0, 0, 1]); }, 105, 700],
  cajon: [m => { m.cerco(1, 1, 0, [[-.015, 0], [-.015, .20], [.045, .20], [.045, 0]], con(ALU, { c: [.10, .105, .115] })); }, 105, 700],
  postigos: [m => { for (const s of [-1, 1]) { const a = s * .54, b = s * .98, x0 = Math.min(a, b), x1 = Math.max(a, b); m.caja(x0, .0, .03, x1, 1.0, .055, con(TINTE, { q: 3 })); for (const [y0, y1] of [[.06, .47], [.53, .94]]) for (let k = 0; k < 5; k++) { const y = y0 + (y1 - y0) * k / 5, h = (y1 - y0) / 5; m.cara([x0 + .05, y, .075], [x1 - .05, y, .075], [x1 - .05, y + h * .9, .056], [x0 + .05, y + h * .9, .056], con(TINTE, { q: 3, a: .8 }), [0, 0, 1]); } } }, 75, 380],
  // --- Vuelos ---
  balcon: [m => { m.moldura(LOSA(.92), -1.28, 1.28, PIEDRA); for (const s of [-1, 1]) m.moldura([[0, -.52], [.07, -.50], [.16, -.36], [.44, -.24], [.50, -.17], [0, -.17]], s * .86 - .07, s * .86 + .07, PIEDRA); reja(m, 2.46, .88, 0, 1.02, .16, HIERRO); }, 62, 300, true],
  balconL: [m => { m.moldura(LOSA(.92), -1.28, 1.28, PIEDRA, false); for (const s of [-1, 1]) m.cara([s * 1.28, -.17, 0], [s * 1.28, -.17, .9], [s * 1.28, 0, .92], [s * 1.28, 0, 0], PIEDRA, [s, 0, 0]); reja(m, 2.46, .88, 0, 1.02, .42, HIERRO); }, 135, 420, true],
  balconB: [m => { m.moldura([[0, -.20], [1.10, -.20], [1.12, -.17], [1.12, .06], [0, .06]], -1.45, 1.45, OBRA); m.caja(-1.42, .10, 1.05, 1.42, 1.0, 1.08, VIDRIO, ''); for (const s of [-1, 1]) m.caja(s > 0 ? 1.39 : -1.42, .10, 0, s > 0 ? 1.42 : -1.39, 1.0, 1.05, VIDRIO, 'zZ'); m.caja(-1.45, 1.0, 1.03, 1.45, 1.05, 1.10, ALU, ''); for (const s of [-1, 1]) m.caja(s > 0 ? 1.38 : -1.45, 1.0, 0, s > 0 ? 1.45 : -1.38, 1.05, 1.03, ALU, 'zZ'); for (const x of [-1.42, -.47, .47, 1.42]) m.caja(x - .025, .06, 1.02, x + .025, 1.0, 1.09, ALU, 'yY'); }, 130, 420, true],
  balconC: [m => { // balcón canario: madera, celosía y su tejadillo
    m.moldura([[0, -.20], [1.0, -.20], [1.03, -.14], [1.03, 0], [0, 0]], -1.4, 1.4, MADERA2); for (let k = 0; k < 6; k++) { const x = -1.25 + k * .5; m.caja(x - .06, -.34, 0, x + .06, -.20, 1.12, MADERA2, 'zY'); } m.caja(-1.36, .04, .93, 1.36, .80, .97, MADERA, ''); for (const s of [-1, 1]) m.caja(s > 0 ? 1.32 : -1.36, .04, 0, s > 0 ? 1.36 : -1.32, .80, .93, MADERA, 'zZ');
    for (let k = 0; k < 9; k++) { const x = -1.2 + k * .3; m.cara([x - .10, .14, .985], [x + .10, .14, .985], [x + .10, .70, .985], [x - .10, .70, .985], con(MADERA2, { a: .55 }), [0, 0, 1]); } m.caja(-1.42, .80, .90, 1.42, .90, 1.02, MADERA2, ''); for (const s of [-1, 1]) m.caja(s > 0 ? 1.30 : -1.42, .80, 0, s > 0 ? 1.42 : -1.30, .90, .9, MADERA2, 'zZ');
    for (const x of [-1.33, -.45, .45, 1.33]) { m.caja(x - .05, .90, .91, x + .05, 2.30, 1.01, MADERA2, 'yY'); m.caja(x - .09, 2.12, .89, x + .09, 2.24, 1.03, MADERA2, ''); } m.caja(-1.42, 2.30, .86, 1.42, 2.42, 1.04, MADERA2, ''); m.cara([-1.55, 2.44, 1.28], [1.55, 2.44, 1.28], [1.55, 2.86, 0], [-1.55, 2.86, 0], E([.33, .125, .060], 'ondulada', { r: .2 }), [0, 1, .4]); m.cara([-1.55, 2.38, 1.28], [1.55, 2.38, 1.28], [1.55, 2.44, 1.28], [-1.55, 2.44, 1.28], MADERA2, [0, 0, 1]); m.cara([-1.55, 2.40, 0], [1.55, 2.40, 0], [1.55, 2.38, 1.28], [-1.55, 2.38, 1.28], con(MADERA2, { a: .4 }), [0, -1, 0]); }, 120, 160, true],
  // --- Líneas del edificio: 1 m de ancho; el edificio las estira ---
  cornisa: [m => { m.moldura([[0, 0], [.07, 0], [.07, .10], [.13, .15], [.13, .24], [.40, .30], [.44, .37], [.44, .45], [.49, .49], [.49, .54], [0, .56]], -.5, .5, PIEDRA); }, 170, 260, true],
  dentellon: [m => { for (let k = 0; k < 4; k++) { const x = -1.125 + k * .75; m.moldura([[0, -.20], [.10, -.18], [.14, -.04], [.36, .16], [.38, .28], [0, .28]], x - .10, x + .10, PIEDRA); } }, 85, 420],
  alero: [m => { m.moldura([[0, 0], [.62, .02], [.64, .12], [0, .16]], -.5, .5, MADERA2); }, 150, 160, true],
  imposta: [m => { m.moldura([[0, 0], [.06, 0], [.11, .05], [.11, .15], [.05, .19], [0, .20]], -.5, .5, PIEDRA); }, 130, 420],
  repisa: [m => { m.moldura([[0, 0], [.30, 0], [.34, .04], [.34, .20], [0, .22]], -.5, .5, OBRA); }, 170, 700, true],
  zocalo: [m => { m.moldura([[0, 0], [.10, 0], [.10, .80], [.05, .90], [0, .90]], -.5, .5, con(PIEDRA, { q: 9 })); }, 110, 240],
  pilastra: [m => { m.caja(-.28, 0, 0, .28, 1, .11, OBRA, 'zyY'); m.caja(-.17, .02, .11, .17, .98, .14, OBRA, 'zyY'); }, 140, 500],
  sillares: [m => sillar(m, 1), 95, 300], sillaresD: [m => sillar(m, -1), 95, 300], // esquina de piedra, izquierda y derecha: una altura de 3 m
  montante: [m => { m.caja(-.045, 0, 0, .045, 1, .17, con(ALU, { t: .3 }), 'zyY'); }, 125, 700],
  bloque: [m => { m.caja(-.5, 0, 0, .5, 1, 1, con(OBRA, { q: 0 })); }, 150, 700, true],
  chapa: [m => { m.caja(-.5, 0, 0, .5, 1, 1, con(TINTE, { m: .7, r: -.12 })); }, 150, 1100, true],
  lama: [m => { m.caja(-.5, 0, 0, .5, 1, 1, con(OBRA, { q: 0 }), 'zyY'); }, 150, 800, true],
  pilar: [m => { m.caja(-.30, 0, 0, .30, 1, .22, con(OBRA, { q: 0 }), 'zyY'); m.caja(-.10, 0, .22, .10, 1, .34, HIERRO, 'zyY'); }, 130, 260],
  // --- A pie de calle ---
  escaparate: [m => {
    for (const s of [-1, 1]) { const a = s > 0 ? 2.22 : -2.5, b = s > 0 ? 2.5 : -2.22; m.caja(a, .34, 0, b, 3.82, .13, TINTE, 'zyYx'.replace(s > 0 ? 'x' : '', '')); m.caja(a - .01, 0, 0, b + .01, .34, .17, con(PIEDRA, { t: .5 }), 'zy'); m.caja(a + .06, .55, .13, b - .06, 3.55, .15, con(TINTE, { a: .75 }), 'zyY'); }
    m.moldura([[0, 3.82], [.12, 3.82], [.14, 3.88], [.14, 4.56], [.20, 4.62], [.26, 4.72], [.26, 4.77], [0, 4.80]], -2.5, 2.5, TINTE, false); m.moldura([[0, .02], [.07, .02], [.07, .36], [.02, .40], [0, .40]], -2.22, 2.22, con(TINTE, { a: .6 }), false);
    m.caja(-2.22, 3.02, .0, 2.22, 3.09, .07, HIERRO, 'zxX'); for (const x of [-1.15, .55, 1.62]) m.caja(x - .03, .36, 0, x + .03, 3.82, .07, HIERRO, 'zyY'); m.caja(.58, .06, .0, 1.59, .30, .05, HIERRO, 'zy'); m.tubo([.72, .95, .10], [.72, 1.75, .10], .02, .02, 5, ALU); m.caja(.50, -.02, 0, 1.68, .05, .34, HORM, 'zy');
    for (const x of [-1.5, 0, 1.5]) { m.tubo([x, 4.66, .22], [x, 4.95, .50], .016, .016, 4, HIERRO); m.tubo([x, 4.97, .50], [x, 4.80, .60], .05, .12, 7, HIERRO); m.caja(x - .06, 4.80, .55, x + .06, 4.81, .67, BOMBILLA, 'YxXzZ'); } }, 95, 200],
  toldo: [m => { const n = 6, w = 4.4; for (let k = 0; k < n * 2; k++) { const a = -w / 2 + w * k / n / 2, b = a + w / n / 2, e = k % 2 ? LONA : con(LONA, { c: [.86, .82, .72], t: 0 }); m.cara([a, 3.02, 1.45], [b, 3.02, 1.45], [b, 3.74, .10], [a, 3.74, .10], con(e, { a: 1 }), [0, 1, .5]); m.cara([a, 3.01, 1.45], [b, 3.01, 1.45], [b, 3.73, .10], [a, 3.73, .10], con(e, { a: .45 }), [0, -1, -.5]); m.cara([a, 2.80, 1.47], [b, 2.80, 1.47], [b, 3.02, 1.46], [a, 3.02, 1.46], con(e, { a: .95 }), [0, 0, 1]); m.cara([(a + b) / 2, 2.72, 1.47], [b, 2.80, 1.47], [a, 2.80, 1.47], null, con(e, { a: .95 }), [0, 0, 1]); } for (const s of [-1, 1]) { m.barra([s * 2.1, 3.0, 1.42], [s * 2.1, 3.02, 1.42], .03, HIERRO); m.cara([s * w / 2, 3.02, 1.45], [s * w / 2, 3.74, .10], [s * w / 2, 3.02, .10], null, con(LONA, { a: .8 }), [s, 0, 0]); m.cara([s * w / 2, 3.02, 1.45], [s * w / 2, 3.74, .10], [s * w / 2, 3.02, .10], null, con(LONA, { a: .5 }), [-s, 0, 0]); } }, 110, 120, true],
  portal: [m => {
    m.cerco(1.7, 2.75, 0, [[0, 0], [.01, .10], [.20, .10], [.24, .06], [.24, 0]], PIEDRA, [0, 1, 1, 1]); m.moldura([[0, 2.98], [.14, 2.98], [.18, 3.05], [.32, 3.10], [.32, 3.17], [0, 3.22]], -1.25, 1.25, PIEDRA); m.caja(-1.15, 0, 0, 1.15, .12, .42, HORM, 'zy');
    m.caja(-.85, 2.18, 0, .85, 2.72, .03, con(VIDRIO, { c: [1, .70, .38], e: .8, m: 0 }), 'zyYxX'); m.caja(-.85, 2.12, 0, .85, 2.20, .07, MADERA2, 'zxX'); m.caja(-.035, 2.2, 0, .035, 2.75, .05, MADERA2, 'zyY');
    for (const s of [-1, 1]) { const a = s > 0 ? .012 : -.85, b = s > 0 ? .85 : -.012; m.caja(a, .10, 0, b, 2.14, .045, con(MADERA, { t: .0 }), 'zy'); for (const [y0, y1] of [[.24, .72], [.86, 1.94]]) { m.cerco(b - a - .24, y1 - y0, y0, [[0, .046], [.02, .066], [.05, .066], [.07, .046]], MADERA2, [1, 1, 1, 1], (a + b) / 2); } m.tubo([s * .10, 1.10, .05], [s * .10, 1.10, .11], .03, .035, 6, ALU, true); }
    for (const s of [-1, 1]) { m.caja(s * 1.42 - .02, 2.36, 0, s * 1.42 + .02, 2.40, .22, HIERRO, 'z'); m.caja(s * 1.42 - .07, 2.06, .15, s * 1.42 + .07, 2.32, .29, BOMBILLA, 'yY'); m.caja(s * 1.42 - .09, 2.32, .13, s * 1.42 + .09, 2.36, .31, HIERRO, ''); m.caja(s * 1.42 - .08, 2.02, .14, s * 1.42 + .08, 2.06, .30, HIERRO, ''); } }, 95, 130],
  portalB: [m => { m.caja(-1.6, 3.0, 0, 1.6, 3.16, 1.7, con(ALU, { c: [.12, .125, .135] }), 'z'); m.caja(-1.4, 2.985, .3, 1.4, 3.0, 1.5, con(BOMBILLA, { c: [1, .86, .66], e: 4 }), 'YxXzZ'); for (const s of [-1, 1]) { m.tubo([s * 1.3, 3.1, 1.5], [s * 1.3, 4.3, .02], .02, .02, 4, ALU); m.caja(s * 1.5 - .12, 0, 0, s * 1.5 + .12, 3.0, .22, PIEDRA, 'zyY'); } for (const [x0, x1] of [[-1.38, -.70], [-.70, 0], [0, .70], [.70, 1.38]]) for (const [y0, y1] of [[0, .9], [.9, 2.3], [2.3, 3.0]]) m.cara([x0, y0, .03], [x1, y0, .03], [x1, y1, .03], [x0, y1, .03], con(VIDRIO, { c: [.62, .46, .28], e: 1, m: 0, ey: q => (.06 + .95 * (q[1] / 3) ** 2) * (1 - .55 * Math.abs(q[0]) / 1.38) }), [0, 0, 1]); for (const x of [-1.38, -.70, 0, .70, 1.38]) m.caja(x - .03, 0, 0, x + .03, 3.0, .08, ALU, 'zyY'); m.caja(-1.38, 2.30, 0, 1.38, 2.37, .08, ALU, 'zxX'); m.caja(-1.7, 0, 0, 1.7, .08, 1.2, HORM, 'zy'); for (const s of [-1, 1]) m.tubo([s * .12, .8, .13], [s * .12, 1.7, .13], .02, .02, 5, ALU); }, 95, 90],
  cierre: [m => { m.caja(-1.95, 0, 0, -1.78, 3.9, .16, HIERRO, 'zyY'); m.caja(1.78, 0, 0, 1.95, 3.9, .16, HIERRO, 'zyY'); m.moldura([[0, 3.62], [.30, 3.62], [.36, 3.70], [.36, 4.0], [.30, 4.08], [0, 4.08]], -1.98, 1.98, ALU); m.caja(-1.78, .02, 0, 1.78, 3.62, .06, con(TINTE, { q: 11 }), 'zyYxX'); m.caja(-1.78, .02, .05, 1.78, .14, .10, HIERRO, 'zy'); m.caja(-.18, .55, .06, .18, .62, .12, ALU, 'z'); for (const s of [-1, 1]) m.caja(s * 2.18 - .09, 0, .25, s * 2.18 + .09, 1.0, .43, con(TINTE, { c: [.72, .48, .05], t: 0 }), 'y'); m.tubo([0, 4.5, 0], [0, 4.62, .62], .03, .03, 5, HIERRO); m.tubo([0, 4.64, .62], [0, 4.46, .66], .06, .20, 8, HIERRO); m.caja(-.10, 4.46, .58, .10, 4.47, .76, BOMBILLA, 'YxXzZ'); }, 100, 120],
  // --- Lo que la gente cuelga ---
  aire: [m => { m.caja(-.42, .10, .06, .42, .68, .40, BLANCA, ''); m.caja(-.36, .15, .40, .16, .63, .405, NEGRA, 'zxXyY'); for (let k = 0; k < 6; k++) { const y = .19 + k * .08; m.caja(-.35, y, .405, .15, y + .018, .42, con(BLANCA, { a: .8 }), 'zxX'); } for (const s of [-1, 1]) m.caja(s * .30 - .02, 0, 0, s * .30 + .02, .10, .38, HIERRO, 'z'); m.caja(.22, .2, .40, .38, .6, .403, con(BLANCA, { a: .7 }), 'zxXyY'); }, 70, 260],
  macetas: [m => { m.caja(-.72, .0, .02, .72, .20, .26, E([.30, .115, .055], 'revoco'), 'z'); for (let k = 0; k < 5; k++) m.mata(-.58 + k * .29, .17, .14, .20, .26, 5, k % 2 ? HOJA : con(HOJA, { c: [.075, .13, .035] }), k); for (let k = 0; k < 7; k++) m.mata(-.62 + k * .2, .30 + (k % 3) * .04, .17 + (k % 2) * .05, .055, .07, 3, E([1, 1, 1], 'revoco', { t: 1 }), k); }, 62, 260],
  bajante: [m => { m.tubo([0, 0, .10], [0, 3, .10], .05, .05, 6, con(ALU, { c: [.26, .26, .26], m: .4, r: 0 })); for (const y of [.5, 2.2]) m.caja(-.08, y, 0, .08, y + .05, .16, HIERRO, 'z'); }, 85, 420],
  escala: [m => { // escalera de incendios: una planta de 3,5 m
    m.caja(-2.3, -.07, 0, 2.3, 0, 1.15, HIERRO, 'z'); for (const [y, g] of [[.50, .03], [1.0, .04]]) { m.caja(-2.3, y - g, 1.11, 2.3, y, 1.15, HIERRO, ''); for (const s of [-1, 1]) m.caja(s > 0 ? 2.26 : -2.3, y - g, 0, s > 0 ? 2.3 : -2.26, y, 1.11, HIERRO, 'zZ'); } for (let k = 0; k <= 8; k++) { const x = -2.28 + k * .57; m.barra([x, 0, 1.13], [x, 1, 1.13], .03, HIERRO); }
    for (const z of [.52, 1.02]) { m.cara([-1.7, 0, z], [-1.5, 0, z], [1.6, 3.43, z], [1.4, 3.43, z], HIERRO, [0, 0, 1]); m.cara([-1.7, 0, z], [-1.5, 0, z], [1.6, 3.43, z], [1.4, 3.43, z], HIERRO, [0, 0, -1]); } for (let k = 0; k < 12; k++) { const x = -1.5 + k * .262, y = .14 + k * .286; m.caja(x - .10, y, .52, x + .14, y + .03, 1.02, HIERRO, 'xXz'); } for (const s of [-1, 1]) m.cara([s * 2.0, -.55, 0], [s * 2.0, -.07, .95], [s * 2.0, -.07, 0], null, HIERRO, [s, 0, 0]); }, 105, 130, true],
  tendedero: [m => { for (const s of [-1, 1]) m.caja(s * 1.0 - .015, .95, 0, s * 1.0 + .015, .98, .62, HIERRO, 'z'); for (const z of [.34, .58]) m.barra([-1, .97, z], [1, .97, z], .01, HIERRO); const L = [[-.88, -.38, .62, [.62, .60, .56]], [-.30, .02, .80, [.50, .09, .07]], [.08, .34, .46, [.60, .56, .44]], [.42, .88, .72, [.08, .22, .36]]]; for (const [a, b, h, c] of L) for (const s of [1, -1]) { const e = E(c, 'revoco', { a: s > 0 ? 1 : .6, r: .1 }); m.cara([a, .97 - h, .60 + .03 * s], [b, .97 - h, .56], [b, .97, .58], [a, .97, .58], e, [0, 0, s]); } }, 65, 120],
  parabolica: [m => { m.tubo([0, 0, 0], [0, .25, .30], .02, .02, 5, ALU); const n = 10, c = [0, .32, .34], u = [.0, .55, .83]; for (let k = 0; k < n; k++) { const p = t => { const a = t / n * 6.2832; return [c[0] + Math.cos(a) * .34, c[1] + Math.sin(a) * .34 * u[2], c[2] + .12 - Math.sin(a) * .34 * u[1]]; }; m.cara(p(k), p(k + 1), c, null, con(BLANCA, { a: .9 }), [0, .4, 1]); m.cara(p(k), p(k + 1), c, null, con(BLANCA, { a: .6 }), [0, -.4, -1]); } m.tubo([0, .10, .36], [0, .52, .74], .012, .012, 4, ALU); }, 60, 120],
  // --- Azoteas ---
  clima: [m => { m.caja(-1.1, .18, -.7, 1.1, 1.35, .7, con(BLANCA, { a: 1 }), 'y'); for (const s of [-1, 1]) { m.caja(s * .8 - .06, 0, -.6, s * .8 + .06, .18, .6, HIERRO, 'yY'); m.tubo([s * .52, 1.35, 0], [s * .52, 1.50, 0], .42, .42, 12, ALU); m.tubo([s * .52, 1.44, 0], [s * .52, 1.45, 0], .41, .02, 10, con(NEGRA, { a: 1 })); } for (let k = 0; k < 7; k++) { const y = .30 + k * .13; m.caja(-1.0, y, .70, 1.0, y + .05, .73, con(ALU, { a: .8 }), 'z'); } }, 140, 160],
  caseton: [m => { m.caja(-1.5, 0, -1.3, 1.5, 2.5, 1.3, con(OBRA, { a: 1 }), 'y'); m.caja(-1.65, 2.5, -1.45, 1.65, 2.66, 1.45, con(HORM, { a: 1 }), ''); m.caja(-.45, .05, 1.3, .45, 2.1, 1.33, E([.11, .13, .14], 'pintura', { a: .8 }), 'z'); m.caja(-.12, 2.18, 1.3, .12, 2.30, 1.42, BOMBILLA, 'z'); }, 170, 90],
  deposito: [m => { for (const [x, z] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) m.caja(x - .06, 0, z - .06, x + .06, 1.3, z + .06, HIERRO, 'yY'); m.tubo([0, 1.3, 0], [0, 3.2, 0], 1.15, 1.10, 14, con(MADERA, { a: 1 })); for (const y of [1.5, 2.2, 2.9]) m.tubo([0, y, 0], [0, y + .06, 0], 1.17, 1.17, 14, con(HIERRO, { a: 1 })); m.tubo([0, 3.2, 0], [0, 3.95, 0], 1.25, .04, 14, E([.16, .17, .18], 'pintura', { m: .4, a: 1 })); }, 200, 60, true],
  antenas: [m => { m.tubo([0, 0, 0], [0, 4.2, 0], .035, .025, 5, con(ALU, { a: 1 })); for (const [y, w, n] of [[3.9, .9, 6], [3.2, .6, 4]]) { m.barra([-.04, y, 0], [-.04, y + .03, 0], .03, ALU); m.caja(-w / 2, y, -.012, w / 2, y + .024, .012, con(ALU, { a: 1 }), ''); for (let k = 0; k <= n; k++) { const x = -w / 2 + w * k / n; m.caja(x - .008, y - .22, -.008, x + .008, y + .22, .008, con(ALU, { a: 1 }), 'yY'); } } for (const [x, z] of [[1.4, 1], [-1.4, .8]]) m.barra([0, 3.6, 0], [x, 0, z], .008, con(ALU, { a: 1 })); }, 110, 110],
  baranda: [m => { for (const y of [.55, 1.05]) m.caja(-1.5, y - .035, -.02, 1.5, y, .02, con(ALU, { a: 1 }), 'xX'); for (let k = 0; k < 3; k++) { const x = -1.5 + k * 1.0; m.caja(x - .02, 0, -.02, x + .02, 1.05, .02, con(ALU, { a: 1 }), 'yY'); } }, 120, 420],
  placas: [m => { for (const x of [-1.05, 0, 1.05]) { m.cara([x - .5, .25, .8], [x + .5, .25, .8], [x + .5, 1.15, -.5], [x - .5, 1.15, -.5], E([.012, .020, .045], 'pintura', { m: .3, r: -.6, a: 1 }), [0, 1, .7]); m.cara([x - .5, .25, .8], [x + .5, .25, .8], [x + .5, 1.15, -.5], [x - .5, 1.15, -.5], con(ALU, { a: .5 }), [0, -1, -.7]); } m.caja(-1.6, 0, -.52, 1.6, .06, -.46, ALU, ''); for (const x of [-1.5, 0, 1.5]) m.caja(x - .03, 0, -.5, x + .03, 1.1, -.45, ALU, 'yY'); }, 110, 90],
  chimenea: [m => { m.caja(-.42, 0, -.42, .42, 1.7, .42, con(OBRA, { a: 1 }), 'yY'); m.caja(-.52, 1.7, -.52, .52, 1.84, .52, con(PIEDRA, { a: 1 }), ''); for (const s of [-1, 1]) { m.tubo([s * .2, 1.84, 0], [s * .2, 2.2, 0], .12, .10, 8, E([.30, .13, .07], 'revoco', { a: 1 })); m.tubo([s * .2, 2.19, 0], [s * .2, 2.2, 0], .10, .01, 8, con(NEGRA, { a: .5 })); } }, 150, 120, true],
};
export const NOMBRES = Object.keys(PIEZAS);
/** Solo para las pruebas y para mirarlas sueltas */
export const modelar = k => { const m = new Pieza(); PIEZAS[k][0](m); return m; };

const pars = `attribute vec4 aTono, aCapa, iDato, iLuz; varying vec3 vMundo, vNorM, vLuz, vEmi; varying vec4 vTono; varying vec2 vCap; uniform float uAlcance;`;
const materialKit = alcance => material({ roughness: .8 }, { clave: 'kit', uniforms: { uAlcance: { value: alcance } }, parches: {
  vPars: pars,
  // Al llegar a su distancia límite la pieza se hunde en la pared: ni aparece ni desaparece de golpe
  vFin: `{ vec3 es = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); transformed.z *= smoothstep(uAlcance, uAlcance * .8, distance(cameraPosition.xz, instanceMatrix[3].xz));
    vMundo = position * es + vec3(iLuz.w * 17., iLuz.w * 9., 0.); vNorM = normal; vTono = vec4(aTono.rgb * mix(vec3(1.), iDato.rgb, aTono.a), 0.); vCap = vec2(aCapa.x, (aCapa.z - 128.) / 127.); vSol.y *= iDato.a; vLuz = iLuz.rgb * 8. * vSol.y; vEmi = aTono.rgb * aCapa.y * .05; }`,
  fPars: `varying vec3 vMundo, vNorM, vLuz, vEmi; varying vec4 vTono; varying vec2 vCap; float gMet, gDes; vec2 gRel; vec3 gTa, gBa; ${GLSL_PBR}`,
  albedo: `float ca = floor(vCap.x + .5); vec2 um = pbCara(vMundo, vNorM) * PB_M[int(ca)]; vec4 pc = pbC(um, ca), pn = pbNcerca(um, ca, length(vCalima)); gMet = 1. - vSol.w; diffuseColor.rgb = vTono.rgb * mix(vec3(1.), pc.rgb, gMet > .1 ? .45 : .8); gAO *= pc.a; gRel = (pn.xy * 2. - 1.) * 1.1;
    gDes = clamp(mix(pn.b + .04, .16 + .5 * pn.b, smoothstep(.05, .3, gMet)) + vCap.y - .24 * uMojado * max(vNorM.y, .35), .06, .97); diffuseColor.rgb *= 1. - .22 * uMojado * vSol.z;`,
  rugosidad: 'roughnessFactor = gDes;', metal: 'metalnessFactor = gMet;', normal: 'normal = normalize(normal + (abs(vNorM.x) > .7 ? vec3(0., gRel.y, 0.) : vec3(gRel * .8, 0.)));',
  emision: 'totalEmissiveRadiance += vLuz * diffuseColor.rgb * uLamparas + vEmi * (.10 + uNoche);',
} });

const CASILLA = 64, VE = 170;
/** luces: lámparas horneadas. cielo(x, y, z): cuánto cielo se ve ahí, de 0 a 1 */
export function crearKit({ luces = null, cielo = () => .85 } = {}) {
  const grupo = new Group(), T = {}, celdas = new Map(), vivos = new Set(); let ult = [1e9, 0, 0, 0], pend = false; grupo.matrixAutoUpdate = false;
  for (const [k, [, alcance, cabe, sombra]] of Object.entries(PIEZAS)) {
    const g = modelar(k).geometria(), I = new InstancedMesh(g, materialKit(alcance), cabe); I.instanceMatrix.setUsage(DynamicDrawUsage); const D = new InstancedBufferAttribute(new Uint8Array(cabe * 4), 4, true), L = new InstancedBufferAttribute(new Uint8Array(cabe * 4), 4, true); D.setUsage(DynamicDrawUsage); L.setUsage(DynamicDrawUsage); g.setAttribute('iDato', D); g.setAttribute('iLuz', L);
    I.count = 0; I.visible = false; I.frustumCulled = false; I.matrixAutoUpdate = false; I.receiveShadow = true; I.name = 'kit-' + k; grupo.add(I); T[k] = { I, D, L, alcance, cabe, n: 0, sombra: !!sombra };
  }
  function hacer(c) {
    const q = new Map(), pos = [], nor = [], quien = [];
    c.f((k, x, y, z, giro, sx = 1, sy = 1, sz = 1, tono = [.6, .58, .54], az = 0) => { let l = q.get(k); if (!l) q.set(k, l = { M: [], D: [], L: [], n: 0 }); const co = Math.cos(giro), se = Math.sin(giro); l.M.push(co * sx, 0, -se * sx, 0, 0, sy, 0, 0, se * sz, 0, co * sz, 0, x, y, z, 1); l.D.push(...tono.slice(0, 3).map(v => Math.min(255, v * 255)), cielo(x + se * 2.5, y + .8 * sy, z + co * 2.5) * 255); l.L.push(0, 0, 0, az * 255); pos.push(x + se * .5, y + .5 * sy, z + co * .5); nor.push(se, 0, co); quien.push(l, l.n++); });
    if (luces) { const h = luces.hornear(pos, nor); for (let i = 0; i < quien.length; i += 2) quien[i].L.splice(quien[i + 1] * 4, 3, h[i / 2 * 3], h[i / 2 * 3 + 1], h[i / 2 * 3 + 2]); }
    c.l = [...q].map(([k, l]) => ({ k, n: l.n, M: new Float32Array(l.M), D: new Uint8Array(l.D), L: new Uint8Array(l.L) })); vivos.add(c);
  }
  const api = {
    grupo, tipos: T,
    /** Un sitio con piezas: centro, radio y la función que las coloca */
    sumar(x, z, r, f) { const k = Math.floor(x / CASILLA) + ',' + Math.floor(z / CASILLA); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push({ x, z, r, f, l: null }); },
    solear(si) { for (const t of Object.values(T)) t.I.castShadow = si && t.sombra; },
    /** Rehace las listas si la cámara ha avanzado o girado bastante. todo: sin límite de edificios nuevos por imagen (al montar) */
    actualizar(x, z, fx, fz, ancho = 1, todo = false) {
      if (!todo && !pend && Math.hypot(x - ult[0], z - ult[1]) < 7 && fx * ult[2] + fz * ult[3] > .985) return; ult = [x, z, fx, fz]; pend = false;
      const a = Math.floor((x - VE) / CASILLA), b = Math.floor((x + VE) / CASILLA), c = Math.floor((z - VE) / CASILLA), d = Math.floor((z + VE) / CASILLA), L = [], w = ancho * 1.25 + .2, largo = Math.hypot(1, w);
      for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) for (const q of celdas.get(i + ',' + j) || []) { const dx = q.x - x, dz = q.z - z, h = Math.hypot(dx, dz) - q.r; if (h > VE) continue; const f = dx * fx + dz * fz; if (f < -q.r - 14 || Math.abs(dx * fz - dz * fx) - Math.max(f, 0) * w > (q.r + 14) * largo) continue; q.h = h; L.push(q); }
      L.sort((p, q) => p.h - q.h); let cupo = todo ? 1e9 : 5; for (const q of L) if (!q.l) { if (cupo-- <= 0) { pend = true; continue; } hacer(q); }
      for (const t of Object.values(T)) t.n = 0;
      for (const q of L) if (q.l) for (const l of q.l) { const t = T[l.k]; if (q.h > t.alcance) continue; const n = Math.min(l.n, t.cabe - t.n); if (n <= 0) continue; const e = n < l.n; t.I.instanceMatrix.array.set(e ? l.M.subarray(0, n * 16) : l.M, t.n * 16); t.D.array.set(e ? l.D.subarray(0, n * 4) : l.D, t.n * 4); t.L.array.set(e ? l.L.subarray(0, n * 4) : l.L, t.n * 4); t.n += n; }
      for (const t of Object.values(T)) { t.I.count = t.n; t.I.visible = t.n > 0; if (t.n) for (const [q, k] of [[t.I.instanceMatrix, 16], [t.D, 4], [t.L, 4]]) { q.clearUpdateRanges(); q.addUpdateRange(0, t.n * k); q.needsUpdate = true; } }
      if (vivos.size > 260) for (const q of vivos) if (Math.hypot(q.x - x, q.z - z) - q.r > VE + 90) { q.l = null; vivos.delete(q); }
    },
  };
  return api;
}
