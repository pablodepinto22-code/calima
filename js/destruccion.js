// Objetos que se rompen y estructuras que caen a la calzada. Sin gráficos y determinista: metros, segundos y radianes.
import { azar } from './ruido.js';
import { danar } from './danos.js';
import { rellenar } from './turbo.js';
import { alturaEn, indiceDe, localizar, posicionEn, valor, ZONAS } from './trazado.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const C = (r, alto, masa, clase) => ({ cil: true, r, medio: alto / 2, hx: r, hy: alto / 2, hz: r, masa, clase });
const B = (x, y, z, masa, clase) => ({ hx: x / 2, hy: y / 2, hz: z / 2, masa, clase });
// Medidas de cada pieza. Los cilindros tienen el eje en vertical (y). masa: parte de la velocidad que quita a un coche
export const PIEZAS = {
  farola: C(.11, 8.6, .060, 'metal'), coche: B(1.76, 1.36, 4.1, .30, 'metal'), papelera: C(.24, .92, .012, 'metal'), senal: C(.05, 2.5, .016, 'metal'), buzon: B(.52, 1.25, .46, .034, 'metal'), macetero: B(1.5, .74, .56, .045, 'piedra'), cono: C(.20, .70, .003, 'goma'), cable: C(.02, 1, 0, 'metal'), ancla: B(.78, .62, .78, .028, 'piedra'), bidon: C(.30, .92, .020, 'metal'), deposito: C(1.35, 2.3, .22, 'metal'), tronco: C(.27, 4.6, .085, 'madera'), poste: C(.055, 2.3, .006, 'madera'), tubo: C(.045, 3, .010, 'metal'), fruta: C(.085, .16, 0, 'fruta'), sombrilla: C(1.25, .5, .006, 'tela'),
  tablon: B(2.4, .24, .05, .006, 'madera'), viejo: B(4.4, .22, .05, .010, 'madera'), pata: B(.09, 1.05, .55, .005, 'madera'), caja: B(.82, .72, .82, .016, 'madera'), cesta: B(.62, .30, .44, .005, 'madera'), pale: B(1.2, .15, 1.0, .012, 'madera'), toldo: B(2.7, .07, 2.0, .008, 'tela'), mostrador: B(2.4, .08, .8, .012, 'madera'),
  mesa: B(.75, .74, .75, .009, 'metal'), silla: B(.46, .86, .46, .005, 'metal'), fardo: B(1.25, .62, .62, .024, 'paja'), piedra: B(.62, .46, .55, .050, 'piedra'), andamio: B(2.5, .06, .9, .022, 'metal'), viga: B(5.6, .26, .16, .050, 'metal'), lona: B(4.2, 1.5, .04, .008, 'tela'), contenedor: B(2.3, 2.3, 4.6, .30, 'metal'), pilar: B(.22, 3.4, .22, .040, 'metal'),
};

// Conjuntos: [pieza, x (derecha), y (centro), z (avance), giro, vuelco adelante, vuelco lateral, tinte]
const L90 = Math.PI / 2;
const CONJUNTOS = {
  cono: () => [['cono', 0, .35, 0]],
  bidones: r => Array.from({ length: 2 + Math.floor(r() * 3) }, (_, i) => ['bidon', (i % 2) * .72 - .3 + r() * .1, .46, Math.floor(i / 2) * .74 + r() * .1, r() * 6, 0, 0, r()]),
  cajas: r => { const s = []; for (const [n, y] of [[3, .36], [2, 1.08], [1, 1.80]]) for (let i = 0; i < n; i++) if (y < 1 || r() < .8) s.push(['caja', (r() - .5) * .12 + (n === 3 && i === 2 ? .4 : 0), y, (i - (n - 1) / 2) * .88, (r() - .5) * .3, 0, 0, r()]); return s; },
  valla: () => [['pata', -.95, .52, 0], ['pata', .95, .52, 0], ['tablon', 0, .92, .03], ['tablon', 0, .55, .03]],
  tablero: r => [['viejo', 0, .45, 0, 0, 0, .02 - r() * .04], ['viejo', 0, .86, .02, 0, 0, .05 - r() * .1], ['viejo', 0, 1.28, 0, 0, 0, .03 - r() * .06], ['poste', -1.9, 1.05, .08], ['poste', 0, 1.05, .08], ['poste', 1.9, 1.05, .08]],
  puesto: r => {
    const s = [['toldo', 0, 2.36, 0, 0, .10, 0, r()], ['mostrador', 0, .92, .25, 0]]; for (const x of [-1.2, 1.2]) for (const z of [-.85, .85]) s.push(['poste', x, 1.15, z]);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * .78, t = r(); s.push(['cesta', x, 1.11, .25, 0, 0, 0, t]); for (let k = 0; k < 4; k++) s.push(['fruta', x + (k % 2 - .5) * .26, 1.30, .25 + (k > 1 ? .1 : -.1), 0, 0, 0, t]); }
    s.push(['caja', -.8, .36, -.5, .2, 0, 0, r()], ['caja', .7, .36, -.45, -.1, 0, 0, r()]); return s;
  },
  terraza: r => [['mesa', 0, .37, 0], ['poste', 0, 1.15, 0], ['sombrilla', 0, 2.42, 0, 0, 0, 0, r()], ['silla', .75, .43, 0, -L90], ['silla', -.75, .43, 0, L90], ['silla', 0, .43, .8, Math.PI]],
  fardos: r => [['fardo', 0, .31, -.68, L90], ['fardo', 0, .31, .68, L90], ['fardo', 0, .93, 0, L90 + (r() - .5) * .3]],
  pales: r => [['pale', 0, .08, 0, r() * .3], ['pale', 0, .23, 0, r() * .3], ['pale', 0, .38, 0, r() * .3], ['bidon', 0, .92, 0, 0, 0, 0, r()]],
  piedras: r => Array.from({ length: 3 }, (_, i) => ['piedra', (r() - .5) * .8, .22, i * .7, r() * 6, 0, 0, r()]),
  papelera: r => [['papelera', 0, .46, 0, 0, 0, 0, r()]], senal: r => [['senal', 0, 1.25, 0, 0, 0, 0, r()]], buzon: r => [['buzon', 0, .625, 0, 0, 0, 0, r()]], macetero: r => [['macetero', 0, .37, 0, L90, 0, 0, r()]],
  lenos: r => [-.56, 0, .56].map(x => ['tronco', x, .27, 0, 0, L90, 0, r()]).concat([-.28, .28].map(x => ['tronco', x, .74, 0, 0, L90, 0, r()])),
};

// Estructuras grandes al borde de la calzada. Un cable las sujeta a un anclaje que está ANTES metros atrás: al golpear
// el anclaje o uno de los apoyos se viene todo abajo, así que se ve caer por delante. `hacia`: lado al que cae
const ANTES = 38;
export const DERRUMBES = {
  // Andamio con pasarela de lado a lado de la calle
  andamio: { nombre: 'Andamio', de: (r, W) => {
    const s = [], X = W / 2 - 1.05; for (const l of [-1, 1]) { for (const x of [-.42, .42]) for (const z of [-1.2, 1.2]) for (const n of [0, 1]) s.push(['tubo', l * X + x, 1.5 + n * 3, z, 0, 0, 0, r()]); for (const y of [3.05, 6.05]) s.push(['andamio', l * X, y, 0, L90, 0, 0, r()]); s.push(['tubo', l * X - .42, 1.5, 0, 0, .68, 0, r()], ['tubo', l * X + .42, 4.5, 0, 0, -.68, 0, r()]); }
    const n = Math.ceil(W / 5.6); for (let i = 0; i < n; i++) for (const z of [-.8, .8]) s.push(['viga', (i - (n - 1) / 2) * (W / n), 6.25, z]); for (let i = 0; i < n; i++) s.push(['andamio', (i - (n - 1) / 2) * (W / n), 6.42, 0, 0, 0, 0, r()]);
    for (const x of [-2.2, 2.2]) s.push(['lona', x, 5.35, -.95, 0, 0, 0, x > 0 ? 1 : 0]); for (const l of [-1, 1]) s.push(['cono', l * (X - 1), .35, -2.6]); return s;
  } },
  // Depósito de agua sobre pilares
  deposito: { nombre: 'Depósito de agua', lado: true, agua: true, de: r => [...[-.9, .9].flatMap(x => [-1.05, 1.05].map(z => ['pilar', x, 1.7, z])), ...[-1, 1].map(z => ['viga', 0, 3.5, z * .9, 0, 0, 0, r()]), ['deposito', 0, 4.8, 0], ['andamio', 0, .5, 1.5], ['bidon', 1.2, .46, -1.7, 0, 0, 0, r()]] },
  // Tolva cargada de piedra volcánica
  tolva: { nombre: 'Tolva de picón', lado: true, de: r => [...[-.9, .9].flatMap(x => [-1.05, 1.05].map(z => ['pilar', x, 1.7, z])), ...[-1, 1].map(z => ['viga', 0, 3.5, z * .9, 0, 0, 0, r()]), ...[-1.1, 1.1].map(x => ['andamio', x, 4.1, 0, L90, 0, L90]), ...Array.from({ length: 16 }, (_, i) => ['piedra', (i % 4 - 1.5) * .55, 3.9 + Math.floor(i / 8) * .5, (Math.floor(i / 4) % 2 - .5) * .9, r() * 6, 0, 0, r()])] },
  // Pila de troncos sujeta por estacas
  troncos: { nombre: 'Pila de troncos', lado: true, de: r => { const s = []; for (const [n, y] of [[4, .28], [3, .76], [2, 1.24], [1, 1.72]]) for (let i = 0; i < n; i++) for (const z of n > 2 ? [-2.4, 2.4] : [0]) s.push(['tronco', (i - (n - 1) / 2) * .56 + .2, y, z, 0, L90, 0, r()]); for (const z of [-3.6, -1.2, 1.2, 3.6]) s.push(['poste', -1.25, 1.1, z]); return s; } },
  // Contenedores mal apilados
  contenedores: { nombre: 'Contenedores', lado: true, de: r => [['contenedor', .1, 1.15, 0, .03, 0, 0, r()], ['contenedor', -.25, 3.47, .3, -.06, 0, 0, r()], ['pale', -1.7, .08, 2.6], ['bidon', -1.6, .46, -2.8, 0, 0, 0, r()], ['bidon', -1.0, .46, -3.1, 0, 0, 0, r()]] },
};

const MUEBLES = { puerto: ['cajas', 'puesto', 'bidones', 'pales', 'conos', 'terraza'], ciudad: ['conos', 'puesto', 'terraza', 'cajas', 'conos', 'bidones'], costa: ['cajas', 'bidones', 'conos', 'pales', 'terraza'], montana: ['fardos', 'vallas', 'conos', 'lenos'], lava: ['piedras', 'bidones', 'vallas', 'conos'] };
const EN_ATAJO = { tierra: ['fardos', 'cajas', 'lenos', 'bidones', 'conos'], cemento: ['cajas', 'puesto', 'pales', 'bidones', 'terraza'] };

// Cuaterniones [x, y, z, w]
const mult = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const giro = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
// Fila vertical de la matriz: cuánto apunta hacia arriba cada eje de la pieza
const arriba = q => [2 * (q[0] * q[1] + q[2] * q[3]), 1 - 2 * (q[0] * q[0] + q[2] * q[2]), 2 * (q[1] * q[2] - q[0] * q[3])];
const eje = (q, k) => k === 0 ? [1 - 2 * (q[1] * q[1] + q[2] * q[2]), 2 * (q[0] * q[1] + q[2] * q[3]), 2 * (q[0] * q[2] - q[1] * q[3])] : k === 1 ? [2 * (q[0] * q[1] - q[2] * q[3]), 1 - 2 * (q[0] * q[0] + q[2] * q[2]), 2 * (q[1] * q[2] + q[0] * q[3])] : [2 * (q[0] * q[2] + q[1] * q[3]), 2 * (q[1] * q[2] - q[0] * q[3]), 1 - 2 * (q[0] * q[0] + q[1] * q[1])];
const altoDe = (T, u) => T.cil ? Math.abs(u[1]) * T.medio + Math.sqrt(Math.max(0, 1 - u[1] * u[1])) * T.r : Math.abs(u[0]) * T.hx + Math.abs(u[1]) * T.hy + Math.abs(u[2]) * T.hz;

export const QUIETA = 0, SUELTA = 1, FUERA = 2;
const CELDA = 14;

/** Farolas de un circuito de la isla. Van en el mismo borde, así que rozarlo las tumba */
export function postesDe(t) {
  const L = [], pon = (v, i, lado, brazo, fuerza) => { const d = lado * (v.ancho[i] / 2 + .10), P = posicionEn(v, i * v.paso, d); if (v === t && t.junto(P.x, P.z, .8)) return; L.push({ via: v, s: i * v.paso, d, lado, brazo, fuerza, x: P.x, y: P.y, z: P.z, rumbo: P.rumbo }); };
  for (let i = 0, k = 0, p = Math.round(32 / t.paso); i < t.n - p * .5; i += p, k++) { const z = ZONAS[t.zona[i]]; if (z === 'puerto' || z === 'ciudad' || z === 'puente') pon(t, i, k % 2 ? 1 : -1, 3, 1); else if (z === 'costa' && k % 3 === 0) pon(t, i, -1, 3, 1); }
  for (const A of t.atajos) if (A.firme !== 'tierra') for (let i = Math.round(14 / A.paso), n = 0; i < A.n - 6; i += Math.round(30 / A.paso), n++) if (i > A.entra - 6 && i < A.sale + 6) pon(A, i, n % 2 ? 1 : -1, 2.2, .42);
  return L;
}

// Reparte los objetos. El dibujo y la partida usan la misma lista, así que coinciden siempre.
export function repartir(t, linea) {
  const r = azar(4242), grupos = [], piezas = [];
  function poner(v, s, d, lista, { giro: g = 0, derrumbe = null, hacia = 0 } = {}) {
    const P = posicionEn(v, s, 0), a = P.rumbo + g, sn = Math.sin(a), co = Math.cos(a), pie = posicionEn(v, s, d), G = { id: grupos.length, piezas: [], via: v, s, x: pie.x, y: pie.y, z: pie.z, derrumbe, hacia: [-Math.cos(P.rumbo) * hacia, Math.sin(P.rumbo) * hacia] };
    for (const [tipo, x, y, z, gy = 0, gx = 0, gz = 0, tinte = .5] of lista) {
      const px = pie.x - co * x + sn * z, pz = pie.z + sn * x + co * z, l = localizar(v, px, pz, indiceDe(v, s), {}), q = mult(mult(giro(0, 1, 0, a + gy), giro(1, 0, 0, gx)), giro(0, 0, 1, gz));
      const p = { tipo, T: PIEZAS[tipo], g: G, via: v, i: l.i, x0: px, y0: alturaEn(v, l.s, l.d) + y, z0: pz, q0: q, tinte, k: piezas.length }; piezas.push(p); G.piezas.push(p);
    }
    grupos.push(G); return G;
  }
  // Un grupo en el borde. En la pista se evita el lado por el que pasa la trazada
  function mueble(v, s, lado, que) {
    const W = valor(v, 'ancho', s), i = indiceDe(v, s), hueco = { puesto: 1.5, terraza: 1.55, lenos: 1.3 }[que] ?? 1.15, d = lado * (W / 2 - hueco), n = Math.round(12 / v.paso);
    for (let k = -4; k <= n; k += 2) { const j = v.abierta ? acotar(i + k, 0, v.n - 1) : (i + k + v.n) % v.n; if (v.abierto.barrera[lado][j]) return false; }
    if (que === 'conos') { const c = 4 + Math.floor(r() * 3); for (let k = 0; k < c; k++) poner(v, s + k * 3.1, lado * (W / 2 - .7 - Math.min(k, c - 1 - k) * .28), CONJUNTOS.cono()); }
    else if (que === 'vallas') for (let k = 0; k < 2 + Math.floor(r() * 2); k++) poner(v, s + k * 2.9, lado * (W / 2 - 1.0), CONJUNTOS.valla(), { giro: L90 + (r() - .5) * .25 });
    else poner(v, s, d, CONJUNTOS[que](r), { giro: que === 'puesto' ? (lado > 0 ? L90 : -L90) : que === 'lenos' ? 0 : (r() - .5) * .4 });
    return true;
  }
  const lejos = (s, m) => { let q = Math.abs(s - m) % t.largo; return Math.min(q, t.largo - q); }, grandes = t.ficha.derrumbes || [];
  for (let s = 190; s < t.largo - 110; s += 46 + r() * 52) {
    const i = indiceDe(t, s), lista = MUEBLES[ZONAS[t.zona[i]]], borde = t.ancho[i] / 2, l0 = r() < .5 ? 1 : -1; if (!lista || grandes.some(g => lejos(s, g.s) < 34)) { r(); continue; }
    const lado = [l0, -l0].find(l => { for (let k = -10; k <= 14; k += 4) if (l * linea.d[(i + k + t.n) % t.n] > borde - 4.6) return false; return true; }); if (lado) mueble(t, s, lado, lista[Math.floor(r() * lista.length)]);
  }
  for (const a of t.atajos) { // la boca se cierra con tablones; dentro, trastos a los dos lados
    const s0 = Math.min(a.sale - 20, a.entra + 7) * a.paso, W = a.ancho[0]; for (const l of [-1, 1]) poner(a, s0, l * W / 4, CONJUNTOS.tablero(r));
    for (let s = s0 + 28, k = 0; s < a.sale * a.paso - 14; s += 24 + r() * 14, k++) mueble(a, s, k % 2 ? 1 : -1, EN_ATAJO[a.firme][Math.floor(r() * 5)]);
  }
  for (const g of grandes) { const D = DERRUMBES[g.tipo], W = valor(t, 'ancho', g.s), lado = D.lado ? g.lado || (linea.d[indiceDe(t, g.s)] > 0 ? -1 : 1) : 0; poner(t, g.s, D.lado ? lado * (W / 2 - 1.35) : 0, D.de(r, W).map(p => lado < 0 ? [p[0], -p[1], ...p.slice(2)] : p), { derrumbe: g.tipo, hacia: -lado });
    const G = grupos.at(-1), l = lado || (linea.d[indiceDe(t, g.s - ANTES)] > 0 ? -1 : 1), sa = g.s - ANTES, da = l * (valor(t, 'ancho', sa) / 2 - 1.05), n = piezas.length; G.lado = lado; G.ancla = sa; G.ladoAncla = l;
    poner(t, sa, da, [['ancla', 0, .31, 0], ['cono', -l * .15, .35, -1.5], ['cono', -l * .15, .35, 1.4]]); grupos.pop(); for (const p of piezas.slice(n)) { p.g = G; p.ancla = true; G.piezas.push(p); }
    // El cable: un cilindro estirado entre el anclaje y lo alto de la estructura
    const A = piezas[n], cima = posicionEn(t, g.s, l * (W / 2 - 1.35)), a = [A.x0, A.y0 + .3, A.z0], b = [cima.x, G.y + (g.tipo === 'troncos' ? 1.9 : g.tipo === 'contenedores' ? 4.4 : 3.5), cima.z], v = b.map((q, k) => q - a[k]), L = Math.hypot(...v), u = v.map(q => q / L), w = 1 + u[1], q = [u[2], 0, -u[0], w], m = Math.hypot(...q);
    const p = { tipo: 'cable', T: PIEZAS.cable, g: G, via: t, i: A.i, x0: (a[0] + b[0]) / 2, y0: (a[1] + b[1]) / 2, z0: (a[2] + b[2]) / 2, q0: q.map(k => k / m), largo: L, tinte: .5, k: piezas.length, ancla: true }; piezas.push(p); G.piezas.push(p);
  }
  for (const f of postesDe(t)) poner(f.via, f.s, f.d, [['farola', 0, 4.3, 0, 0, 0, 0, 1]], { giro: f.lado > 0 ? 0 : Math.PI });
  return { grupos, piezas };
}

// En la ciudad abierta los trastos están en las aceras y las farolas también se tumban
let deCiudad = null;
export function repartirCiudad(plano) {
  if (deCiudad) return deCiudad; const r = azar(6060), grupos = [], piezas = [];
  const poner = (x, z, a, lista) => {
    const sn = Math.sin(a), co = Math.cos(a), G = { id: grupos.length, piezas: [], x, y: plano.altura(x, z), z, derrumbe: null, hacia: [0, 0] };
    for (const [tipo, u, y, v, gy = 0, gx = 0, gz = 0, tinte = .5] of lista) { const px = x - co * u + sn * v, pz = z + sn * u + co * v, p = { tipo, T: PIEZAS[tipo], g: G, via: null, i: 0, x0: px, y0: sueloDe(plano, px, pz) + y, z0: pz, q0: mult(mult(giro(0, 1, 0, a + gy), giro(1, 0, 0, gx)), giro(0, 0, 1, gz)), tinte, k: piezas.length }; piezas.push(p); G.piezas.push(p); }
    grupos.push(G);
  };
  for (const f of plano.farolas) poner(f.x, f.z, f.rumbo + (f.lado > 0 ? 0 : Math.PI), [['farola', 0, 4.3, 0, 0, 0, 0, f.floja ? 0 : 1]]);
  for (const m of plano.muebles) { if (m.que === 'conos') { for (let k = 0; k < 4; k++) poner(m.x + m.tx * k * 1.5, m.z + m.tz * k * 1.5, r() * 6, CONJUNTOS.cono()); continue; } poner(m.x, m.z, m.rumbo + (m.que === 'puesto' ? m.lado * L90 : (r() - .5) * .4), CONJUNTOS[m.que](r)); }
  for (const a of plano.aparcados) { poner(a.x, a.z, a.giro, [['coche', 0, .68, 0, 0, 0, 0, a.q]]); const p = piezas.at(-1); p.caja = a.B; a.B.pieza = p.k; }
  return deCiudad = { grupos, piezas };
}
const sueloDe = (plano, x, z) => plano.altura(x, z) + (plano.en(x, z) > 1 ? .15 : 0);

export function crearDestrozos(t, linea) {
  const plano = t.plano, { grupos, piezas } = plano ? repartirCiudad(plano) : repartir(t, linea), celdas = new Map(), activas = new Set(), loc = {};
  const clave = (x, z) => Math.floor(x / CELDA) * 8192 + Math.floor(z / CELDA);
  const entrar = p => { p.c = clave(p.x, p.z); let l = celdas.get(p.c); if (!l) celdas.set(p.c, l = new Set()); l.add(p); }, salir = p => celdas.get(p.c)?.delete(p);
  const E = { grupos, piezas, grandes: grupos.filter(G => G.derrumbe), activas, cuenta: 0, caidas: 0, reloj: 0, mitad: 0 };
  for (const G of grupos) { G.roto = false; G.cae = 0; } if (plano) plano.empujados = []; // coches aparcados que alguien acaba de mover: los apunta la física
  for (const p of piezas) { Object.assign(p, { x: p.x0, y: p.y0, z: p.z0, q: p.q0.slice(), vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, estado: QUIETA, espera: 0, tregua: 0, golpes: 0, vida: 0, quieta: 0, suelo: 0, pos: null }); if (p.caja) p.caja.suelto = false; entrar(p); }
  // Azar propio de cada pieza: igual en todas las repeticiones
  const az = (p, n) => { const v = Math.sin(p.k * 78.233 + n * 37.719) * 43758.5453; return v - Math.floor(v); };

  function soltar(p, vx, vy, vz, w, espera = 0) {
    p.estado = SUELTA; p.espera = espera; p.quieta = p.vida = 0; p.vx = vx; p.vy = vy; p.vz = vz; p.wx = (az(p, 1) - .5) * w; p.wy = (az(p, 2) - .5) * w; p.wz = (az(p, 3) - .5) * w; activas.add(p);
  }
  // Golpe directo a una pieza: sale despedida con el coche y se aparta hacia su lado
  function golpear(p, c, lat) {
    const T = p.T, v = c.vel, peso = Math.min(.75, T.masa * 3), k = 1.12 - peso, l = Math.sign(lat || az(p, 4) - .5), rx = -Math.cos(c.rumbo), rz = Math.sin(c.rumbo), ab = l * (1 + az(p, 5) * 2.6) * (1 - peso) * Math.min(1, v / 18);
    soltar(p, c.vx * k + rx * ab, Math.min(6.5, 1 + v * (.05 + az(p, 6) * .09)) * (1 - peso * .8), c.vz * k + rz * ab, Math.min(22, 3 + v * .42) * (1 - peso * .7)); p.golpes++; if (p.golpes > 1) { p.vx *= .55; p.vz *= .55; p.vy += 2.5; } p.tregua = p.golpes > 1 ? 2 : .3; // al segundo golpe pasa por encima en vez de ir empujado
  }
  // Un poste cede por la base: el pie sale hacia delante y la punta se queda atrás
  function tumbar(p, c) {
    const v = Math.max(1, c.vel), f = Math.min(1, v / 20), k = (.75 + v * .055) / p.T.medio * 2.1; p.vx = c.vx * .52; p.vz = c.vz * .52; p.vy = 1.4 + 2.6 * f; p.wz = k * c.vx / v + (az(p, 5) - .5) * .5; p.wx = -k * c.vz / v + (az(p, 6) - .5) * .5; p.wy = (az(p, 7) - .5) * 1.6; p.tregua = 1.1;
  }
  // Coche aparcado empujado por otro: se reparten la velocidad según el peso y sale girando si el golpe no fue centrado
  function empujar({ b, c, nx, nz, v, x, z }) {
    const p = piezas[b.pieza]; if (p.estado !== QUIETA) return null; const vx = -nx * v * .62, vz = -nz * v * .62, bx = x - p.x, bz = z - p.z; soltar(p, vx + c.vx * .08, Math.min(2.2, v * .10), vz + c.vz * .08, .5); p.wy = acotar((bz * vx - bx * vz) * .42, -4.5, 4.5); p.tregua = .45; p.golpes = 1; return p;
  }
  function derrumbar(G, c) {
    G.roto = true; const [hx, hz] = G.hacia, D = DERRUMBES[G.derrumbe], alto = Math.max(...G.piezas.map(p => p.ancla ? 1 : p.y - G.y));
    for (const p of G.piezas) if (p.tipo === 'cable') { salir(p); p.estado = FUERA; } else if (p.estado === QUIETA && !p.ancla) { // primero ceden los apoyos; lo de arriba tarda un poco más y cae hacia la pista
      const h = (p.y - G.y) / alto, f = 1.2 + h * (D.lado ? 3.4 : 1.2), giraX = hz * h, giraZ = -hx * h; soltar(p, hx * f + (az(p, 7) - .5) * 1.6 + c.vx * .06 * (1 - h), -.4 * h, hz * f + (az(p, 8) - .5) * 1.6 + c.vz * .06 * (1 - h), 1.4 + 1.6 * (1 - h), h * .12);
      p.wx += giraX * 1.1; p.wz += giraZ * 1.1; p.tregua = .5;
    }
    return D;
  }

  // Coche contra objetos. Devuelve en `sucesos` lo que se ha roto
  function tocar(c, suceso) {
    const sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo), cx = Math.floor(c.x / CELDA), cz = Math.floor(c.z / CELDA); let quita = 0, choca = null;
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) { const lista = celdas.get(i * 8192 + j); if (lista) for (const p of lista) {
      if (p.estado === FUERA || p.tregua > 0 || p.largo) continue; const T = p.T, dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 34 || p.y - T.hy - c.y > 1.8 && p.estado === QUIETA || p.caja && p.estado === QUIETA && !p.caja.suelto) continue;
      // Las piezas largas se prueban en varios puntos de su eje mayor
      const mayor = T.cil ? 1 : T.hx >= T.hy && T.hx >= T.hz ? 0 : T.hy > T.hz ? 1 : 2, ml = [T.hx, T.hy, T.hz][mayor], gordo = T.cil ? Math.min(T.r, .7) : Math.min(.8, [T.hx, T.hy, T.hz].filter((_, k) => k !== mayor).sort((a, b) => b - a)[0]), u = eje(p.q, mayor), n = ml > gordo * 1.6 ? 2 : 0;
      for (let k = -n; k <= n; k++) {
        const f = n ? k / n * (ml - gordo * .5) : 0, X = dx + u[0] * f, Y = p.y + u[1] * f - c.y, Z = dz + u[2] * f, av = X * sn + Z * co, lat = -X * co + Z * sn;
        if (Math.abs(av) > c.modelo.largo * .5 + gordo || Math.abs(lat) > c.modelo.semi + gordo || Y - gordo > c.modelo.alto || Y + gordo < .02) continue;
        // Solo cuenta si se acercan
        const rv = (c.vx - p.vx) * (av > 0 ? sn : -sn) + (c.vz - p.vz) * (av > 0 ? co : -co); if (c.vel < 1.2 && p.estado === QUIETA || (rv < .6 && p.estado === SUELTA && Y < 1)) break;
        const G = p.g, suelta = p.estado === SUELTA, dura = Math.min(1, .35 + c.vel / 45); quita = Math.max(quita, T.masa * dura) + Math.min(quita, T.masa * dura) * .35; choca ||= p; if (p.tipo === 'coche') { const l = Math.hypot(dx, dz) || 1, nx = -dx / l, nz = -dz / l, vn = Math.max(1, -(c.vx * nx + c.vz * nz)); p.estado = SUELTA; activas.add(p); p.quieta = 0; p.vida = Math.min(p.vida, 5); p.vx += (-nx * vn * .7 - p.vx) * .7; p.vz += (-nz * vn * .7 - p.vz) * .7; p.wy = acotar(p.wy + (az(p, 4) - .5) * 2, -4, 4); p.tregua = .3; } else golpear(p, c, lat); if (p.tipo === 'farola' && p.golpes === 1) tumbar(p, c);
        if (!suelta && !G.roto) {
          if (G.derrumbe) { const D = derrumbar(G, c); if (c.esJugador) E.caidas++; suceso('derrumbe', { coche: c, nombre: D.nombre, agua: !!D.agua, x: G.x, y: G.y, z: G.z }); }
          else { G.roto = true; if (c.esJugador) E.cuenta++; suceso('rompe', { coche: c, clase: T.clase, fuerza: c.vel, x: p.x, y: p.y, z: p.z, piezas: G.piezas.length });
            for (const o of G.piezas) if (o !== p && o.estado === QUIETA) { const d = Math.hypot(o.x - p.x, o.z - p.z) + Math.abs(o.y - p.y) * .5, k = Math.max(.12, .8 - d * .22), sube = Math.min(4.5, c.vel * .07); soltar(o, c.vx * k + (o.x - c.x) * .5 + (az(o, 7) - .5) * 2, sube * (.3 + az(o, 8)), c.vz * k + (o.z - c.z) * .5 + (az(o, 9) - .5) * 2, Math.min(16, 2 + c.vel * .3) * k); } }
        } else if (T.masa > .015 && c.esJugador && c.vel > 4) suceso('roza', { coche: c, clase: T.clase, fuerza: c.vel * (.3 + T.masa) });
        break;
      }
    } }
    if (quita) { const q = 1 - Math.min(.45, quita * 1370 / c.modelo.masa); c.vx *= q; c.vz *= q; if (c.esJugador) rellenar(c, .004); if (quita > .25) danar(c, Math.min(16, c.vel * quita * .5), c.x + sn * c.modelo.largo / 2, c.z + co * c.modelo.largo / 2, -sn, -co); }
  }

  function mover(p, dt) {
    if (p.tregua > 0) p.tregua -= dt; if (p.espera > 0) { p.espera -= dt; return; }
    const T = p.T; p.vida += dt; p.vy -= 9.81 * 1.25 * dt; salir(p); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const w = Math.hypot(p.wx, p.wy, p.wz); if (w > .001) { p.q = mult(giro(p.wx / w, p.wy / w, p.wz / w, w * dt), p.q); const m = Math.hypot(...p.q); for (let k = 0; k < 4; k++) p.q[k] /= m; }
    if (plano && p.T.hz > 1.5) for (const b of plano.cerca(p.x, p.z) || []) { // un coche empujado no atraviesa las casas
      if (b.coche || b.top !== undefined) continue; const dx = p.x - b.x, dz = p.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, m = .95, ex = b.hx + m - Math.abs(lx), ez = b.hz + m - Math.abs(lz); if (ex <= 0 || ez <= 0) continue;
      const ux = ex < ez ? Math.sign(lx) : 0, uz = ex < ez ? 0 : Math.sign(lz), nx = ux * b.c + uz * b.s, nz = -ux * b.s + uz * b.c, e = Math.min(ex, ez), vn = p.vx * nx + p.vz * nz; p.x += nx * e; p.z += nz * e; if (vn < 0) { p.vx -= nx * vn * 1.3; p.vz -= nz * vn * 1.3; p.wy *= .6; }
    }
    let suelo; if (plano) suelo = plano.en(p.x, p.z) ? sueloDe(plano, p.x, p.z) : -40; else { localizar(p.via, p.x, p.z, p.i, loc); p.i = loc.i; suelo = alturaEn(p.via, loc.s, acotar(loc.d, -14, 14)); } const u = arriba(p.q), h = altoDe(T, u);
    if (p.y - h < suelo) {
      p.y = suelo + h; const golpe = -p.vy; p.vy = golpe > 1.2 ? golpe * (T.clase === 'goma' ? .45 : T.clase === 'fruta' ? .4 : .22) : 0;
      const tumbado = T.cil && Math.abs(u[1]) < (T.medio > 1.1 ? .999 : .55), // lo largo y delgado no se queda de pie
        fr = Math.exp(-(tumbado ? .75 : 2.6) * dt), a = Math.exp(-(tumbado ? 1 : 3.4) * dt); p.vx *= fr; p.vz *= fr; p.wx *= a; p.wy *= a; p.wz *= a;
      // Se tumba sobre la cara más cercana al suelo; los cilindros, de lado, ruedan
      let m = T.cil ? 1 : 0, k = 0; if (!T.cil) for (let q = 1; q < 3; q++) if (Math.abs(u[q]) > Math.abs(u[m])) m = q; const e = eje(p.q, m), sg = Math.sign(e[1]) || 1;
      if (tumbado) { // el eje va a la horizontal
        const l = Math.max(.18, Math.hypot(e[0], e[2])); k = (T.medio > 3 ? 9 : 26) * e[1] / l; p.wx += e[2] * k * dt; p.wz -= e[0] * k * dt;
        const wr = acotar((p.vz * e[0] - p.vx * e[2]) / l / T.r, -24, 24); p.wx += (e[0] / l * wr - p.wx) * Math.min(1, 6 * dt); p.wz += (e[2] / l * wr - p.wz) * Math.min(1, 6 * dt);
        const av = (p.vx * e[0] + p.vz * e[2]) / l, f = 1 - Math.exp(-4 * dt); p.vx -= e[0] / l * av * f; p.vz -= e[2] / l * av * f;
      } else { k = 30; p.wx += (sg * e[2]) * -k * dt; p.wz += (sg * e[0]) * k * dt; }
      if (p.vida > 7 || Math.hypot(p.vx, p.vy, p.vz) < .5 && Math.hypot(p.wx, p.wz) < .9) p.quieta += dt; else p.quieta = 0;
      if (p.quieta > .35) { p.vx = p.vy = p.vz = p.wx = p.wy = p.wz = 0; p.estado = QUIETA; p.g.roto = true; activas.delete(p); }
    }
    if (p.y < suelo - 30 || !Number.isFinite(p.x + p.y + p.z)) { p.estado = FUERA; activas.delete(p); return; }
    entrar(p);
  }

  E.paso = (coches, dt, suceso) => {
    if (plano?.empujados.length) { for (const q of plano.empujados) { const p = empujar(q); if (p) { p.g.roto = true; if (q.c.esJugador) E.cuenta++; suceso('empuja', { coche: q.c, fuerza: q.v, x: p.x, y: p.y, z: p.z }); } } plano.empujados.length = 0; }
    for (const c of coches) tocar(c, suceso);
    if ((E.mitad ^= 1) && activas.size) for (const p of [...activas]) mover(p, dt * 2);
  };
  return E;
}
