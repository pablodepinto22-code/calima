// Genera las carrocerías a partir de un prototipo libre sin marca (véase CREDITOS.md).
// Se quitan los logotipos, se deforma la chapa para cada modelo, se añaden piezas propias y se crean versiones ligeras.
//   node coches.mjs <CarConcept.glb> <carpeta_salida> [modelos...]
import { writeFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptSimplifier as S } from 'meshoptimizer';
import sharp from 'sharp';

const [, , ENT, SAL, ...SOLO] = process.argv;
await S.ready;
const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(ENT);
const sua = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mez = (a, b, f) => a + (b - a) * f;

// --- Lectura -------------------------------------------------------------
const texOcl = doc.getRoot().listTextures().find(t => /Occlusion/i.test(t.getName() + t.getURI()));
const ocl = texOcl ? await sharp(Buffer.from(texOcl.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true }) : null;
const muestraOcl = (u, v) => { const { width: w, height: h, channels: c } = ocl.info, x = Math.min(w - 1, Math.floor(((u % 1) + 1) % 1 * w)), y = Math.min(h - 1, Math.floor(((v % 1) + 1) % 1 * h)); return ocl.data[(y * w + x) * c] / 255; };
const FUERA = /License|Wipers$|Pedal|SteeringHandle|SteeringEmblem|SteeringWheel0[34]|HoodInterior|DoorHandle01|Engine|Floormats/;
const clase = (mat, nodo) => {
  if (/Paint 1/.test(mat)) return 'pintura'; if (/Paint 2/.test(mat)) return 'carbono'; if (/Glass/.test(mat)) return 'cristal';
  if (/Brakelight/.test(mat)) return 'piloto'; if (/Signallight/.test(mat)) return 'ambar'; if (/Headlight/.test(mat)) return 'faro'; if (/Mirror/.test(mat)) return 'cromo';
  if (/Rim/.test(mat)) return 'llanta'; if (/^Brake$/.test(mat)) return 'pinza'; if (/Disc/.test(mat)) return 'disco'; if (/Tire/.test(mat)) return 'goma';
  if (/Interior 3/.test(mat)) return 'cuero'; if (/^Interior|Seats|Dash/.test(nodo) && !/Cage|Pillar/.test(nodo)) return 'interior';
  return 'negro';
};
const crudo = {}; // clase -> { p, n, o }
const ruedas = {};
for (const nodo of doc.getRoot().listNodes()) {
  const malla = nodo.getMesh(); if (!malla) continue;
  let nombre = nodo.getName(), rueda = null;
  for (let q = nodo; q; q = q.getParentNode()) if (/^Wheel(Front|Rear)[LR]$/.test(q.getName())) rueda = q;
  if (FUERA.test(nombre)) continue;
  const m = nodo.getWorldMatrix(), c = rueda ? rueda.getWorldTranslation() : [0, 0, 0];
  for (const prim of malla.listPrimitives()) {
    const mat = prim.getMaterial(), k = clase(mat?.getName() || '', nombre), P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), U = prim.getAttribute('TEXCOORD_1'), I = prim.getIndices();
    if (rueda) { ruedas[rueda.getName()] = c; if (rueda.getName() !== 'WheelRearL') continue; /* la delantera viene girada */ }
    const d = ((rueda ? ruedas.malla ||= {} : crudo)[k] ||= { p: [], n: [], o: [], i: [] }), base = d.p.length / 3, v = [0, 0, 0], n = [0, 0, 0], u = [0, 0];
    for (let i = 0; i < P.getCount(); i++) {
      P.getElement(i, v); N.getElement(i, n);
      const X = m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12] - c[0], Y = m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13] - c[1], Z = m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14] - c[2];
      const a = m[0] * n[0] + m[4] * n[1] + m[8] * n[2], b = m[1] * n[0] + m[5] * n[1] + m[9] * n[2], e = m[2] * n[0] + m[6] * n[1] + m[10] * n[2], l = Math.hypot(a, b, e) || 1;
      d.p.push(X, Y, Z); d.n.push(a / l, b / l, e / l);
      let oc = 1; if (U && ocl && !rueda) { U.getElement(i, u); oc = muestraOcl(u[0], u[1]); }
      d.o.push(oc);
    }
    for (let i = 0; i < I.getCount(); i++) d.i.push(I.getScalar(i) + base);
  }
}
const lim = { a: [9, 9, 9], b: [-9, -9, -9] };
for (const d of Object.values(crudo)) for (let i = 0; i < d.p.length; i++) { lim.a[i % 3] = Math.min(lim.a[i % 3], d.p[i]); lim.b[i % 3] = Math.max(lim.b[i % 3], d.p[i]); }
console.log('límites', lim.a.map(v => +v.toFixed(2)), lim.b.map(v => +v.toFixed(2)), 'ruedas', Object.fromEntries(Object.entries(ruedas).filter(([k]) => k !== 'malla').map(([k, v]) => [k, v.map(x => +x.toFixed(3))])));
console.log('clases', Object.fromEntries(Object.entries(crudo).map(([k, d]) => [k, d.i.length / 3])));
const EJE_D = ruedas.WheelFrontL[2], EJE_T = ruedas.WheelRearL[2], RADIO0 = .38, Y0 = ruedas.WheelFrontL[1] - RADIO0;

// --- Deformación por modelo -------------------------------------------------
// Cada modelo recoloca los ejes, alarga el morro o la zaga y cambia alturas con funciones suaves.
const MODELOS = {
  guirre: {
    ejes: [1.34, -1.30], radio: .355, ancho: .905, morro: 1.0, zaga: 1.28, alto: 1.03,
    fn: (x, y, z) => [x * (1 + .025 * sua(-.6, -1.5, z) * sua(.3, .6, y)), y + .035 * sua(-.9, -1.75, z) * sua(.55, .95, y), z],
  },
  perenquen: {
    ejes: [1.27, -1.24], radio: .34, ancho: .885, morro: .78, zaga: 1.05, alto: 1.07,
    fn: (x, y, z) => {
      const c = sua(.62, 1.05, y); let h = y + .135 * c * sua(1.0, .1, z) + .075 * sua(.45, .85, y) * sua(1.0, 2.0, z);
      h += .10 * c * sua(-.35, -1.35, z); return [x * (1 - .015 * c), h, z];
    },
  },
  malpais: {
    ejes: [1.47, -1.33], radio: .37, ancho: .915, morro: .96, zaga: 1.55, alto: 1.05,
    fn: (x, y, z) => {
      const cab = sua(.80, .98, y) * sua(1.9, .9, z) * sua(-2.2, -1.2, z);
      let h = y + .115 * sua(.40, .80, y) * sua(.7, 1.9, z) + .055 * cab + .03 * sua(.5, .9, y) * sua(-1.2, -2.0, z);
      const zz = z - .26 * sua(.62, .95, y) * sua(2.1, 1.1, z) * sua(-1.9, -.9, z);
      return [x * (1 + .02 * sua(.4, .8, y) * sua(-.6, -1.4, z)), h, zz];
    },
  },
  // Compacto: morro corto, techo alto que sigue recto hasta un portón casi vertical
  cernicalo: {
    ejes: [1.24, -1.16], radio: .325, ancho: .855, morro: .66, zaga: .74, alto: 1.10,
    fn: (x, y, z) => { const c = sua(.60, 1.02, y); return [x * (1 - .02 * c + .03 * sua(.3, .6, y) * sua(-.7, -1.2, z)), y + .17 * c * sua(1.0, .2, z) + .19 * c * sua(-.10, -1.05, z) + .07 * sua(.45, .85, y) * sua(.9, 1.7, z), z + .13 * c * sua(-.8, -1.5, z)]; },
  },
  // Todoterreno de raid: carrocería alzada sobre ruedas grandes
  tabaiba: {
    ejes: [1.42, -1.36], radio: .425, ancho: .955, morro: .74, zaga: .86, alto: 1.06, alza: .19,
    fn: (x, y, z) => { const c = sua(.62, 1.0, y); return [x * (1 - .01 * c), y + .15 * c * sua(1.1, .2, z) + .17 * c * sua(-.1, -1.2, z) + .11 * sua(.42, .8, y) * sua(.8, 1.8, z), z]; },
  },
  // Prototipo: bajo, ancho y de cola larga
  alisio: {
    ejes: [1.52, -1.42], radio: .36, ancho: .985, morro: 1.22, zaga: 1.75, alto: .93,
    fn: (x, y, z) => { const c = sua(.62, 1.0, y); return [x * (1 - .16 * c * sua(1.2, -.4, z)), y - .03 * c - .05 * sua(.4, .8, y) * sua(1.3, 2.3, z), z + .22 * c * sua(-1.6, -.2, z) * sua(1.9, .6, z)]; },
  },
  // Descapotable: sin techo, con parabrisas bajo y arcos detrás de los asientos
  jameo: {
    ejes: [1.30, -1.26], radio: .345, ancho: .90, morro: .92, zaga: 1.06, alto: 1.0, abierto: true,
    fn: (x, y, z) => [x, y + .05 * sua(.45, .8, y) * sua(.9, 1.9, z), z],
  },
  // Gran turismo: capó largo y cabina echada hacia atrás
  mencey: {
    ejes: [1.60, -1.34], radio: .375, ancho: .93, morro: .90, zaga: 1.22, alto: 1.08,
    fn: (x, y, z) => { const c = sua(.66, .98, y); return [x * (1 + .015 * sua(.35, .7, y) * sua(-.6, -1.4, z)), y + .10 * sua(.42, .78, y) * sua(.8, 1.9, z) + .05 * c, z - .30 * sua(.60, .92, y) * sua(2.2, 1.2, z) * sua(-2.1, -1.1, z)]; },
  },
};
function deformar(M) {
  const [d, t] = M.ejes, base = (x, y, z) => {
    let q; if (z > EJE_D) q = d + (z - EJE_D) * M.morro; else if (z < EJE_T) q = t + (z - EJE_T) * M.zaga; else q = mez(t, d, (z - EJE_T) / (EJE_D - EJE_T));
    // Los pasos de rueda conservan la forma redonda alrededor de cada eje
    for (const [e0, e1] of [[EJE_D, d], [EJE_T, t]]) { const w = 1 - sua(.40, .72, Math.abs(z - e0)); q = mez(q, e1 + (z - e0) * (M.radio / RADIO0), w); }
    const yb = (y - Y0) * M.radio / RADIO0, ya = (y - Y0) * M.alto, Y = mez(yb, ya, sua(.25, .9, y - Y0));
    const r = M.fn(x * M.ancho, Y, q), alza = M.alza || 0; r[1] += alza;
    // Las aletas se ciñen a la rueda aunque el resto de la carrocería suba
    for (const [e0, e1] of [[EJE_D, d], [EJE_T, t]]) { const w = (1 - sua(.45, .74, Math.hypot(y - Y0 - RADIO0, z - e0))) * sua(.60, .80, Math.abs(x)) * (1 - sua(.74, .96, y - Y0)); if (w > 0) { r[0] = mez(r[0], x * M.ancho, w); r[1] = mez(r[1], yb + alza * .45, w); r[2] = mez(r[2], e1 + (z - e0) * (M.radio / RADIO0), w); } }
    return r;
  };
  return base;
}
function aplicar(f, d) {
  const n = d.p.length, p = new Float32Array(n), N = new Float32Array(n), e = 1e-3;
  for (let i = 0; i < n; i += 3) {
    const [x, y, z] = [d.p[i], d.p[i + 1], d.p[i + 2]], o = f(x, y, z), a = f(x + e, y, z), b = f(x, y + e, z), c = f(x, y, z + e);
    p.set(o, i);
    // normal = cofactores del jacobiano por la normal original
    const J = [a, b, c].map(q => q.map((v, k) => (v - o[k]) / e)), cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const A = cr(J[1], J[2]), B = cr(J[2], J[0]), C = cr(J[0], J[1]), [nx, ny, nz] = [d.n[i], d.n[i + 1], d.n[i + 2]], r = [0, 1, 2].map(k => A[k] * nx + B[k] * ny + C[k] * nz), l = Math.hypot(...r) || 1;
    N.set(r.map(v => v / l), i);
  }
  return { p, n: N, o: Float32Array.from(d.o), i: Uint32Array.from(d.i) };
}

// --- Piezas propias ---------------------------------------------------------
class Pieza {
  constructor() { this.p = []; this.n = []; this.o = []; this.i = []; }
  quad(a, b, c, d, oc = 1) { const u = b.map((v, k) => v - a[k]), w = d.map((v, k) => v - a[k]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1, k = this.p.length / 3; n = n.map(v => v / l); for (const q of [a, b, c, d]) { this.p.push(...q); this.n.push(...n); this.o.push(oc); } this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  // Banda suave: rejilla de puntos con normales promediadas
  banda(G) { const F = G.length, C = G[0].length, k = this.p.length / 3, n = Array.from({ length: F * C }, () => [0, 0, 0]); for (let f = 1; f < F; f++) for (let c = 1; c < C; c++) { const a = G[f - 1][c - 1], b = G[f][c], d = G[f - 1][c], e = G[f][c - 1], u = b.map((v, q) => v - a[q]), w = d.map((v, q) => v - e[q]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const q of [(f - 1) * C + c - 1, f * C + c, (f - 1) * C + c, f * C + c - 1]) for (let t = 0; t < 3; t++) n[q][t] += m[t]; const A = k + (f - 1) * C + c - 1; this.i.push(A, A + C, A + C + 1, A, A + C + 1, A + 1); } G.flat().forEach((q, t) => { const l = Math.hypot(...n[t]) || 1; this.p.push(...q); this.n.push(...n[t].map(v => v / l)); this.o.push(1); }); }
  caja(x, y, z, a, b, c) { const P = (i, j, k) => [x + i * a / 2, y + j * b / 2, z + k * c / 2]; for (const [q, r, s, t] of [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]) this.quad(P(...q), P(...r), P(...s), P(...t)); }
  // Ala: perfil aerodinámico barrido a lo ancho; y y z dependen de x
  ala(medio, cuerda, grosor, fy, fz, N = 22) { const pf = []; for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2, c = (1 + Math.cos(a)) / 2; pf.push([(c - .5) * cuerda, Math.sin(a) * grosor * Math.pow(Math.max(0, c), .45) * (1.05 - c * .3) - .10 * cuerda * Math.sin(c * Math.PI)]); } const G = []; for (let i = 0; i <= N; i++) { const x = -medio + 2 * medio * i / N; G.push(pf.map(([z, y]) => [x, fy(x) + y, fz(x) + z])); } this.banda(G); }
  tubo(x, y, z0, z1, r0, r1, N = 18) { const G = []; for (const [z, r] of [[z0, r0], [z1, r1]]) G.push(Array.from({ length: N + 1 }, (_, k) => [x + Math.cos(k / N * 6.28319) * r, y + Math.sin(k / N * 6.28319) * r, z])); this.banda(G); }
}
// Altura de la chapa más alta (y punto más atrasado) para apoyar alerones y matrícula
function sondear(cl) {
  const cima = (x, z) => { let y = -1; for (const k of ['pintura', 'carbono', 'cristal']) { const p = cl[k].p; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i] - x) < .10 && Math.abs(p[i + 2] - z) < .07) y = Math.max(y, p[i + 1]); } return y; };
  const cola = (x, y) => { let z = 9; for (const k of ['pintura', 'carbono', 'negro']) { const p = cl[k]?.p; if (p) for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i] - x) < .14 && Math.abs(p[i + 1] - y) < .06) z = Math.min(z, p[i + 2]); } return z; };
  return { cima, cola };
}
// Rayo contra la chapa: eje 2 (desde atrás o delante) o eje 1 (desde arriba)
function rayo(cl, eje, signo) {
  const T = []; for (const k of ['pintura', 'carbono', 'negro']) if (cl[k]) T.push(cl[k]);
  const [u, v] = eje === 2 ? [0, 1] : [0, 2];
  return (a, b) => {
    let m = null;
    for (const { p, i } of T) for (let q = 0; q < i.length; q += 3) {
      const A = i[q] * 3, B = i[q + 1] * 3, C = i[q + 2] * 3, x0 = p[A + u] - a, y0 = p[A + v] - b, x1 = p[B + u] - a, y1 = p[B + v] - b, x2 = p[C + u] - a, y2 = p[C + v] - b;
      if ((x0 > 0 && x1 > 0 && x2 > 0) || (x0 < 0 && x1 < 0 && x2 < 0) || (y0 > 0 && y1 > 0 && y2 > 0) || (y0 < 0 && y1 < 0 && y2 < 0)) continue;
      const w2 = x0 * y1 - x1 * y0, w0 = x1 * y2 - x2 * y1, w1 = x2 * y0 - x0 * y2; if (!((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0))) continue;
      const S2 = w0 + w1 + w2; if (Math.abs(S2) < 1e-12) continue; const h = (w0 * p[A + eje] + w1 * p[B + eje] + w2 * p[C + eje]) / S2; if (m === null || h * signo > m * signo) m = h;
    }
    return m;
  };
}
// Descapotable: se quita todo lo que queda por encima de la cintura salvo el parabrisas
function abrir(cl) {
  for (const k of ['pintura', 'carbono', 'cristal', 'negro']) {
    const d = cl[k], i = []; if (!d) continue;
    for (let t = 0; t < d.i.length; t += 3) {
      const v = [d.i[t] * 3, d.i[t + 1] * 3, d.i[t + 2] * 3], y = (d.p[v[0] + 1] + d.p[v[1] + 1] + d.p[v[2] + 1]) / 3, z = (d.p[v[0] + 2] + d.p[v[1] + 2] + d.p[v[2] + 2]) / 3;
      const fuera = z < .46 && z > -1.02 ? y > .80 : z >= .46 ? y > 1.03 : y > 1.5; if (!fuera) i.push(d.i[t], d.i[t + 1], d.i[t + 2]);
    }
    d.i = Uint32Array.from(i);
  }
}
function piezas(id, cl) {
  const { cima, cola } = sondear(cl), extra = { carbono: new Pieza(), negro: new Pieza(), cromo: new Pieza(), placa: new Pieza(), piloto: new Pieza(), faro: new Pieza() }, z0 = cola(0, .55), C = extra.carbono;
  const atras = rayo(cl, 2, -1), frente = rayo(cl, 2, 1), arriba = rayo(cl, 1, 1);
  // Panel pegado a la chapa. forma(u, v) con u, v en 0..1 devuelve [x, altura o z]
  const panel = (d, ray, eje, signo, forma, sep, N = 14, M = 3, dos = true) => { for (const lado of dos ? [1, -1] : [1]) { const G = []; let ult = null; for (let i = 0; i <= N; i++) G.push(Array.from({ length: M + 1 }, (_, j) => { const [a, b] = forma(i / N, j / M), x = a * lado; let h = ray(x, b); if (h === null) h = ult ?? 0; ult = h; return eje === 2 ? [x, b, h + signo * sep] : [x, h + signo * sep, b]; })); if ((eje === 2 ? signo < 0 : signo > 0) === (lado > 0)) G.reverse(); d.banda(G); } };
  const banda = (x0, x1, y0, y1, f = 0) => (u, v) => { const x = x0 + (x1 - x0) * u, r = Math.min(1, Math.min(x0 ? u : 1, 1 - u) * 9 + .35); return [x, (y0 + y1) / 2 + (v - .5) * (y1 - y0) * r + f * u * u]; };
  const N = extra.negro, P = extra.piloto, F = extra.faro;
  if (id === 'guirre') {
    const z = z0 + .13, y = cima(0, z + .04); C.ala(.66, .22, .012, x => y + .028 - .05 * (x / .66) ** 4, x => z + .10 * (x / .66) ** 2);
    panel(N, atras, 2, -1, banda(0, .80, .725, .815, .02), .006); panel(P, atras, 2, -1, banda(.03, .77, .757, .782, .02), .012, 18, 1);
    panel(N, frente, 2, 1, banda(.36, .74, .30, .43, .03), .005); panel(N, frente, 2, 1, banda(0, .30, .29, .345), .005);
    for (const k of [0, 1, 2]) panel(N, arriba, 1, 1, (u, v) => [.26 + .22 * u, 1.62 - k * .10 - .05 * v - .10 * u], .004, 5, 1);
  }
  if (id === 'perenquen') {
    const z = z0 + .30, y = cima(0, z + .1); C.ala(.68, .25, .014, () => y + .16, x => z + .03 * (x / .68) ** 2);
    for (const s of [-1, 1]) { C.caja(s * .685, y + .145, z - .01, .010, .11, .28); C.caja(s * .36, y + .06, z + .02, .014, .22, .11); }
    panel(N, atras, 2, -1, banda(.40, .82, .68, .90), .006); panel(P, atras, 2, -1, banda(.45, .78, .845, .872), .012, 10, 1); panel(P, atras, 2, -1, (u, v) => [.735 + .035 * v, .72 + .13 * u], .012, 6, 1); panel(P, atras, 2, -1, banda(.45, .70, .72, .74), .012, 8, 1);
    panel(N, frente, 2, 1, (u, v) => [.50 * u * (1.12 - .24 * v), .27 + .19 * v], .005); for (const c of [.62]) panel(F, frente, 2, 1, (u, v) => [c + Math.cos(-u * 6.2832) * .055 * v, .40 + Math.sin(-u * 6.2832) * .055 * v], .010, 16, 2);
    panel(N, arriba, 1, 1, (u, v) => [.24 * u, 1.46 - .13 * v - .05 * u], .004, 6, 1);
  }
  if (id === 'malpais') {
    const z = z0 + .10, y = cima(0, z + .04); C.ala(.70, .17, .011, () => y + .022, x => z + .07 * (x / .7) ** 2);
    panel(N, atras, 2, -1, banda(0, .84, .72, .86), .006, 18); for (let k = 0; k < 3; k++) panel(P, atras, 2, -1, (u, v) => [.40 + k * .135 + .10 * u, .742 + .095 * v], .012, 3, 2);
    panel(N, frente, 2, 1, banda(0, .62, .52, .635), .005, 18); panel(N, frente, 2, 1, (u, v) => [.58 * u * (1.1 - .2 * v), .27 + .14 * v], .005); for (let k = 0; k < 3; k++) panel(extra.cromo, frente, 2, 1, banda(0, .58, .545 + k * .032, .552 + k * .032), .010, 12, 1);
    for (const x of [.17]) panel(N, arriba, 1, 1, (u, v) => [x + .16 * u, 1.55 - .30 * v], .004, 4, 4);
  }
  if (id === 'cernicalo') {
    const z = z0 + .20, y = cima(0, z + .12); C.ala(.56, .24, .014, x => y + .035 - .02 * (x / .56) ** 2, () => z + .02);
    panel(N, atras, 2, -1, banda(0, .74, .60, .66), .006); panel(N, atras, 2, -1, (u, v) => [.57 * u * (1.06 - .14 * v), .86 + .17 * v], .006, 14, 5); panel(P, atras, 2, -1, (u, v) => [.62 + .13 * u, .70 + .24 * v], .010, 4, 5); panel(N, atras, 2, -1, (u, v) => [.655 + .06 * u, .75 + .14 * v], .015, 3, 4); panel(extra.cromo, atras, 2, -1, banda(0, .50, .805, .815), .008, 10, 1);
    for (const c of [.60]) { panel(N, frente, 2, 1, (u, v) => [c + Math.cos(-u * 6.2832) * .105 * v, .56 + Math.sin(-u * 6.2832) * .105 * v], .006, 20, 2); panel(F, frente, 2, 1, (u, v) => [c + Math.cos(-u * 6.2832) * .080 * v, .56 + Math.sin(-u * 6.2832) * .080 * v], .012, 20, 2); }
    panel(N, frente, 2, 1, (u, v) => [.46 * u, .30 + .17 * v], .005); panel(extra.cromo, frente, 2, 1, banda(0, .46, .525, .537), .008, 10, 1); for (const x of [.10]) panel(C, arriba, 1, 1, (u, v) => [x + .16 * u, 1.75 - 2.9 * v], .004, 3, 34);
  }
  if (id === 'tabaiba') {
    const yT = Math.max(...[-.8, -.6, -.4, -.2, 0].map(z => arriba(.3, z) ?? 0)) + .045; for (const x of [-.50, .50]) { N.tubo(x, yT, -.95, .30, .018, .018, 8); for (const z of [-.80, .12]) { const yb = arriba(x, z) ?? yT - .2; N.caja(x, (yT + yb) / 2, z, .03, yT - yb + .03, .05); } } for (let k = 0; k < 6; k++) N.caja(0, yT + .008, -.92 + k * .235, 1.02, .018, .035);
    N.caja(0, yT + .035, .32, 1.06, .085, .05); for (let k = 0; k < 6; k++) F.caja(-.43 + k * .172, yT + .035, .35, .135, .060, .02);
    panel(N, atras, 2, -1, (u, v) => [.56 * u * (1.05 - .12 * v), 1.04 + .10 * v], .006, 14, 4);
    const zF = Math.max(frente(0, .55) ?? 2, frente(.3, .55) ?? 2) + .07; for (const y of [.50, .72]) N.caja(0, y, zF, 1.18, .045, .045); for (const x of [-.42, .42]) N.caja(x, .62, zF, .045, .34, .045); for (const x of [-.20, .20]) { F.tubo(x, .80, zF + .03, zF + .035, .001, .085, 18); N.tubo(x, .80, zF + .035, zF - .05, .092, .070, 18); }
    for (const s of [-1, 1]) for (const z of [1.42, -1.36]) { const G = []; for (let k = 0; k <= 16; k++) { const a = (-.04 + 1.08 * k / 16) * Math.PI; G.push([[s * .90, .545], [s * 1.035, .53], [s * 1.045, .49], [s * .90, .475]].map(([x, r]) => [x, .465 + Math.sin(a) * r, z + Math.cos(a) * r])); } if (s > 0) G.reverse(); N.banda(G); }
    panel(N, atras, 2, -1, banda(0, .80, .80, .98), .006); panel(P, atras, 2, -1, (u, v) => [.60 + .16 * u, .83 + .12 * v], .012, 4, 3); const zR = z0 - .10; for (const [r, d, q] of [[.33, .10, N], [.18, .115, extra.cromo]]) { q.tubo(.0, .98, zR + .1, zR - d + .1, r, r * .94, 22); q.tubo(0, .98, zR - d + .1, zR - d + .1001, r * .94, .002, 22); }
    N.tubo(.70, .95, .55, .56, .035, .035, 8); N.caja(.80, 1.05, .62, .07, .62, .07);
  }
  if (id === 'alisio') {
    const z = z0 + .16; C.ala(.90, .34, .016, () => 1.02, x => z + .02 * (x / .9) ** 2); C.ala(.90, .12, .010, () => 1.075, () => z - .20); for (const s of [-1, 1]) C.caja(s * .905, .97, z - .06, .014, .27, .50); for (const s of [-1, 1]) C.caja(s * .30, .84, z + .04, .018, .36, .24);
    const G = []; for (let i = 0; i <= 14; i++) { const zz = mez(-.35, z0 + .22, i / 14), b = Math.max(.4, cima(0, zz)) - .02, h = mez(.02, .30, sua(0, .75, i / 14)); G.push([[-.008, b, zz], [-.006, Math.max(b, .80) + h * .8, zz], [.006, Math.max(b, .80) + h * .8, zz], [.008, b, zz]]); } C.banda(G.reverse());
    panel(N, atras, 2, -1, banda(0, .88, .50, .66), .014, 24, 6); panel(P, atras, 2, -1, (u, v) => [.80 + .020 * v, .40 + .28 * u], .020, 8, 1); panel(P, atras, 2, -1, banda(.45, .82, .662, .682), .020, 10, 1);
    for (const y of [.47, .53]) panel(F, frente, 2, 1, (u, v) => [.60 + .24 * u, y + .020 * v - .03 * u], .010, 8, 1); C.caja(0, .13, 0, .01, .01, .01); panel(N, arriba, 1, 1, (u, v) => [.62 + .16 * u, 1.70 - .22 * v], .004, 5, 5);
  }
  if (id === 'jameo') {
    for (const x of [-.34, .34]) { const R = .17, G = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI, cx = x + Math.cos(a) * R, cy = .80 + Math.sin(a) * R * 1.35; G.push(Array.from({ length: 9 }, (_, k) => { const b = k / 8 * 6.2832; return [cx + Math.cos(a) * Math.cos(b) * .024, cy + Math.sin(a) * Math.cos(b) * .024, -.70 + Math.sin(b) * .024]; })); } extra.cromo.banda(G); }
    const G = []; for (let i = 0; i <= 10; i++) { const zz = mez(-.72, -1.35, i / 10); G.push(Array.from({ length: 13 }, (_, k) => { const x = -.62 + k / 12 * 1.24, b = Math.max(.02, 1 - Math.abs(Math.abs(x) - .34) / .24); return [x, .80 + .12 * b * b * (3 - 2 * b) * (1 - sua(.1, 1, i / 10)) + .012, zz]; })); } C.banda(G.reverse());
    panel(N, atras, 2, -1, banda(0, .78, .70, .80), .006); for (const c of [.42, .60]) panel(P, atras, 2, -1, (u, v) => [c + Math.cos(-u * 6.2832) * .042 * v, .75 + Math.sin(-u * 6.2832) * .042 * v], .012, 18, 2);
    panel(N, frente, 2, 1, (u, v) => [.40 * u, .29 + .13 * v * (1 - .5 * u)], .005); for (const k of [0, 1]) panel(N, arriba, 1, 1, (u, v) => [.20 + .20 * u, 1.55 - k * .12 - .05 * v], .004, 5, 1);
  }
  if (id === 'mencey') {
    const z = z0 + .09, y = cima(0, z + .04); C.ala(.60, .14, .010, () => y + .012, x => z + .06 * (x / .6) ** 2);
    panel(N, atras, 2, -1, banda(0, .80, .70, .79), .006, 18); panel(P, atras, 2, -1, banda(.02, .78, .752, .768), .012, 18, 1); panel(P, atras, 2, -1, banda(.02, .78, .722, .734), .012, 18, 1);
    panel(N, frente, 2, 1, (u, v) => [.36 * u * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 4 * .5)), .30 + .30 * v], .006, 10, 8); for (let k = 0; k < 8; k++) panel(extra.cromo, frente, 2, 1, (u, v) => [.022 + k * .043 + .010 * u, .33 + .24 * v], .014, 1, 5); panel(extra.cromo, frente, 2, 1, (u, v) => [.355 + .015 * v, .31 + .28 * u], .014, 6, 1);
    panel(N, arriba, 1, 1, (u, v) => [.30 + .05 * u, 1.75 - .55 * v], .004, 2, 9);
  }
  // Escapes y matrícula
  const xs = { perenquen: [-.09, .09], malpais: [-.58, -.46, .46, .58], cernicalo: [.42, .52], tabaiba: [-.60, .60], alisio: [-.20, .20], jameo: [-.06, .06], mencey: [-.62, -.50, .50, .62] }[id] || [-.13, 0, .13], yE = { malpais: .30, tabaiba: .50, mencey: .30, alisio: .34 }[id] || .335;
  for (const x of xs) { const z = Math.min(cola(x, yE), z0 + .10) - .015; extra.cromo.tubo(x, yE, z + .22, z, .050, .053); extra.cromo.tubo(x, yE, z, z + .02, .053, .043); N.tubo(x, yE, z + .02, z + .22, .043, .040); (extra.escapes ||= []).push([+x.toFixed(3), yE, +(z).toFixed(3)]); }
  const yP = { perenquen: .60, tabaiba: .62, cernicalo: .52, alisio: .44 }[id] || .56, zP = Math.min(cola(-.2, yP), cola(.2, yP), cola(0, yP + .05), cola(0, yP - .05)) - .012;
  extra.placa.quad([.26, yP - .055, zP], [-.26, yP - .055, zP], [-.26, yP + .055, zP], [.26, yP + .055, zP]); N.caja(0, yP, zP + .012, .55, .135, .018);
  extra.zPlaca = zP; return extra;
}

// --- Reducción y salida ------------------------------------------------------
function reducir(d, objetivo, error) {
  const nv = d.p.length / 3; if (d.i.length / 3 <= objetivo) return compactar(d, d.i);
  const [idx] = S.simplifyWithAttributes(d.i, d.p, 3, d.n, 3, [.35, .35, .35], null, Math.floor(objetivo) * 3, error, ['Prune']);
  void nv; return compactar(d, idx);
}
function compactar(d, idx) { const m = new Map(), p = [], n = [], o = [], i = []; for (const k of idx) { let v = m.get(k); if (v === undefined) { v = m.size; m.set(k, v); p.push(d.p[k * 3], d.p[k * 3 + 1], d.p[k * 3 + 2]); n.push(d.n[k * 3], d.n[k * 3 + 1], d.n[k * 3 + 2]); o.push(d.o[k]); } i.push(v); } return { p, n, o, i }; }
const sumar = (a, b) => { if (!b?.i.length) return a; const k = a.p.length / 3; return { p: [...a.p, ...b.p], n: [...a.n, ...b.n], o: [...a.o, ...b.o], i: [...a.i, ...b.i.map(v => v + k)] }; };

function empaquetar(archivo, info, partes) {
  const trozos = []; let pos = 0; info.partes = {};
  const mete = b => { const o = pos; trozos.push(b); pos += b.length; while (pos % 4) { trozos.push(Buffer.alloc(1)); pos++; } return o; };
  for (const [k, d] of Object.entries(partes)) {
    const nv = d.p.length / 3; if (!nv) continue; if (nv > 65535) throw new Error('demasiados vértices en ' + k);
    const P = new Int16Array(nv * 4), N = new Int16Array(nv * 4), O = new Uint8Array(nv);
    for (let i = 0; i < nv; i++) { for (let q = 0; q < 3; q++) { P[i * 4 + q] = Math.round(d.p[i * 3 + q] / 4 * 32767); N[i * 4 + q] = Math.round(Math.max(-1, Math.min(1, d.n[i * 3 + q])) * 32767); } O[i] = Math.round(Math.max(0, Math.min(1, d.o[i])) * 255); }
    info.partes[k] = { nv, ni: d.i.length, p: mete(Buffer.from(P.buffer)), n: mete(Buffer.from(N.buffer)), o: mete(Buffer.from(O.buffer)), i: mete(Buffer.from(Uint16Array.from(d.i).buffer)) };
  }
  let j = Buffer.from(JSON.stringify(info)); while ((j.length + 4) % 4) j = Buffer.concat([j, Buffer.from(' ')]);
  const cab = Buffer.alloc(4); cab.writeUInt32LE(j.length); const b = Buffer.concat([cab, j, ...trozos]); writeFileSync(`${SAL}/${archivo}.bin`, b);
  console.log(archivo, Math.round(b.length / 1024) + ' KB', Object.entries(info.partes).map(([k, v]) => `${k}:${v.ni / 3}`).join(' '));
}
const DETALLE = { // triángulos por clase en cada nivel
  0: { pintura: 17000, carbono: 7500, cristal: 2600, negro: 6500, interior: 3200, cuero: 2200, piloto: 224, ambar: 152, faro: 288, cromo: 500 },
  1: { pintura: 4600, carbono: 2000, cristal: 900, negro: 1500, interior: 500, cuero: 400, piloto: 200, ambar: 80, faro: 160, cromo: 80 },
  2: { pintura: 900, carbono: 420, cristal: 260, negro: 260, piloto: 90, faro: 60 },
};
const ERROR = { 0: .004, 1: .02, 2: .08 };
for (const [id, M] of Object.entries(MODELOS)) {
  if (SOLO.length && !SOLO.includes(id)) continue;
  const f = deformar(M), cl = Object.fromEntries(Object.entries(crudo).map(([k, d]) => [k, aplicar(f, d)])); if (M.abierto) abrir(cl);
  const ex = piezas(id, cl), partes = {};
  for (const lod of [0, 1, 2]) for (const [k, n] of Object.entries(DETALLE[lod])) {
    let d = reducir(cl[k], n, ERROR[lod]); if (ex[k]?.i.length && (lod < 2 || k === 'carbono' || k === 'piloto')) d = sumar(d, lod === 1 ? reducir({ p: Float32Array.from(ex[k].p), n: Float32Array.from(ex[k].n), o: ex[k].o, i: Uint32Array.from(ex[k].i) }, ex[k].i.length / 6, .02) : ex[k]);
    partes[k + lod] = d;
  }
  partes.placa0 = ex.placa;
  let zMin = 9, zMax = -9, yMax = 0, xMax = 0; for (const k of ['pintura', 'carbono']) { const p = cl[k].p; for (let i = 0; i < p.length; i += 3) { xMax = Math.max(xMax, p[i]); yMax = Math.max(yMax, p[i + 1]); zMin = Math.min(zMin, p[i + 2]); zMax = Math.max(zMax, p[i + 2]); } }
  const via = ruedas.WheelFrontL[0] * M.ancho, viaT = ruedas.WheelRearL[0] * M.ancho;
  empaquetar(id, { id, largo: +(zMax - zMin).toFixed(3), zMin: +zMin.toFixed(3), zMax: +zMax.toFixed(3), alto: +yMax.toFixed(3), medio: +xMax.toFixed(3), ejes: M.ejes, radio: M.radio, via: [+via.toFixed(3), +viaT.toFixed(3)], escapes: ex.escapes, zPlaca: +ex.zPlaca.toFixed(3) }, partes);
}
if (!SOLO.length || SOLO.includes('rueda')) {
  const partes = {}, R = ruedas.malla;
  for (const [lod, D] of [[0, { llanta: 3600, pinza: 320, disco: 240, goma: 504 }], [1, { llanta: 700, disco: 60, goma: 260 }]]) for (const [k, n] of Object.entries(D)) partes[k + lod] = reducir({ p: Float32Array.from(R[k].p), n: Float32Array.from(R[k].n), o: R[k].o, i: Uint32Array.from(R[k].i) }, n, lod ? .06 : .02);
  empaquetar('rueda', { radio: RADIO0 }, partes);
}
