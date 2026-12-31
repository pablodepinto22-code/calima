// Objetos que se rompen y estructuras que caen a la calzada. Sin gráficos y determinista: metros, segundos y radianes.
import { arbolEn, arbolesDeOrilla } from './orilla.js';
import { B, C, cantosDe, obrasDe } from './obras.js';
import { Pieza } from './pieza.js';
import { azar } from './ruido.js';
import { danar, estrellarse, perder } from './danos.js';
import { volcar } from './vuelco.js';
import { rellenar } from './turbo.js';
import { DE_CARROCERIA, DURA_CHORRO, ESCUPE, EXPLOTA, PARTE, RESERVA, RESTOS } from './roturas.js';
import { alturaEn, indiceDe, localizar, posicionEn, valor, ZONAS } from './trazado.js';
import { hipo } from './hipo.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
// Medidas de cada pieza (los restos están en roturas.js). Los cilindros tienen el eje en vertical (y). masa: parte de la velocidad que quita a un coche
export const PIEZAS = {
  farola: C(.11, 8.6, .060, 'metal', true), coche: B(1.76, 1.36, 4.1, .30, 'metal'), papelera: C(.24, .92, .012, 'metal'), senal: C(.05, 2.5, .016, 'metal'), buzon: B(.52, 1.25, .46, .034, 'metal'), macetero: B(1.5, .74, .56, .045, 'piedra'), cono: C(.20, .70, .003, 'goma'), cable: C(.02, 1, 0, 'metal'), ancla: B(.78, .62, .78, .028, 'piedra'), bidon: C(.30, .92, .020, 'metal'), deposito: C(1.35, 2.3, .22, 'metal'), tronco: C(.27, 4.6, .085, 'madera'), poste: C(.055, 2.3, .006, 'madera'), tubo: C(.045, 3, .010, 'metal'), fruta: C(.085, .16, 0, 'fruta'), sombrilla: C(1.25, .5, .006, 'tela'),
  bombona: C(.17, .62, .012, 'metal'), hidrante: C(.17, .82, .030, 'metal'), bolardo: C(.10, .92, .030, 'metal'), moto: B(.62, 1.08, 1.78, .060, 'metal'), cubo: B(.60, 1.06, .72, .020, 'goma'), banco: B(1.75, .82, .56, .022, 'madera'), cartel: B(.66, 1.05, .52, .008, 'madera'), sandia: { ...C(.16, .30, .003, 'fruta') }, arbol: C(.70, 7, .30, 'madera'),
  luna: B(1.45, 1.75, .05, .004, 'cristal'), montante: C(.045, 2.4, .010, 'metal'), techo: B(3.3, .14, 1.5, .035, 'metal'), tejadillo: B(2.3, .16, 2.1, .030, 'madera'), panel: B(1.9, 1.0, .06, .012, 'madera'), valla: B(5.4, 2.5, .14, .070, 'madera'), rejilla: B(1.5, .06, .8, .020, 'metal'),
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
  bombona: () => [['bombona', 0, .31, 0]], hidrante: () => [['hidrante', 0, .41, 0]], bolardo: () => [['bolardo', 0, .46, 0]], moto: r => [['moto', 0, .54, 0, L90 + (r() - .5) * .12, 0, 0, r()]], cubo: r => [['cubo', 0, .53, 0, (r() - .5) * .3, 0, 0, r()]], banco: r => [['banco', 0, .41, 0, L90, 0, 0, r()]], cartel: r => [['cartel', 0, .525, 0, 0, 0, 0, r()]],
  sandias: r => { const s = [['pale', 0, .08, 0, L90]]; for (const [n, y] of [[3, .31], [2, .57], [1, .83]]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s.push(['sandia', (i - (n - 1) / 2) * .33, y, (j - (n - 1) / 2) * .33, r() * 6, L90 * (r() - .5) * .4, 0, r()]); return s; },
  bombonas: r => [['rejilla', 0, .03, 0, L90], ...[0, 1, 2, 3, 4, 5].map(i => ['bombona', (i % 2 - .5) * .40, .37, (Math.floor(i / 2) - 1) * .42, r() * 6])],
  marquesina: r => [...[-1.5, 1.5].flatMap(z => [-.6, .6].map(x => ['montante', x, 1.2, z])), ['techo', 0, 2.47, 0, L90, 0, 0, r()], ['luna', .62, 1.25, -.74, L90], ['luna', .62, 1.25, .74, L90], ['banco', .25, .41, 0, L90, 0, 0, r()]],
  kiosco: r => { const t = r(); return [...[-.95, .95].flatMap(z => [-.85, .85].map(x => ['montante', x, 1.2, z])), ['tejadillo', 0, 2.48, 0, L90, 0, 0, t], ['panel', -.86, .52, 0, L90, 0, 0, r()], ['panel', .86, .52, 0, L90, 0, 0, r()], ['panel', .86, 1.6, 0, L90, 0, 0, r()], ['mostrador', -.75, 1.08, 0, L90]]; },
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
  // Valla publicitaria sobre dos pies, y torre de bidones con su bombona
  cartelon: { nombre: 'Valla publicitaria', lado: true, de: r => [...[-1.7, 1.7].map(z => ['pilar', 0, 1.7, z]), ['valla', 0, 4.65, 0, L90, 0, 0, r()], ['tubo', .55, 1.5, -1.7, 0, 0, .34], ['tubo', .55, 1.5, 1.7, 0, 0, .34]] },
  bidonada: { nombre: 'Torre de bidones', lado: true, de: r => { const s = []; for (const [n, y] of [[3, .46], [2, 1.40], [1, 2.34]]) for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) s.push(['bidon', (j - .5) * .66, y, (i - (n - 1) / 2) * .66, r() * 6, 0, 0, r()]); s.push(['bombona', -.75, .31, -.5], ['bombona', -.75, .31, .3]); return s; } },
  // Contenedores mal apilados
  contenedores: { nombre: 'Contenedores', lado: true, de: r => [['contenedor', .1, 1.15, 0, .03, 0, 0, r()], ['contenedor', -.25, 3.47, .3, -.06, 0, 0, r()], ['pale', -1.7, .08, 2.6], ['bidon', -1.6, .46, -2.8, 0, 0, 0, r()], ['bidon', -1.0, .46, -3.1, 0, 0, 0, r()]] },
};

const MUEBLES = { puerto: ['cajas', 'puesto', 'bidones', 'pales', 'conos', 'terraza'], ciudad: ['conos', 'puesto', 'terraza', 'cajas', 'conos', 'bidones'], costa: ['cajas', 'bidones', 'conos', 'pales', 'terraza'], montana: ['fardos', 'vallas', 'conos', 'lenos'], lava: ['piedras', 'bidones', 'vallas', 'conos'] };
const EN_ATAJO = { tierra: ['fardos', 'cajas', 'lenos', 'bidones', 'conos'], cemento: ['cajas', 'puesto', 'pales', 'bidones', 'terraza'] };

// Lo que llegó después se reparte aparte, para no mover de sitio lo de siempre
const OTROS = { puerto: ['bombonas', 'cubos', 'bolardos', 'sandias'], ciudad: ['motos', 'kiosco', 'marquesina', 'hidrante', 'sandias', 'cubos', 'bombonas', 'banco'], costa: ['sandias', 'motos', 'banco', 'hidrante', 'bombonas'], montana: ['bombonas', 'cartel', 'sandias', 'banco'], lava: ['bombonas', 'cartel'] };
// Los que van en fila: cada uno es suyo, y se tiran unos a otros. [pieza, cuántos, separación]
const FILAS = { motos: ['moto', 5, .82], bolardos: ['bolardo', 5, 1.7], cubos: ['cubo', 3, .78] };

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
      const p = new Pieza({ tipo, T: PIEZAS[tipo], g: G, via: v, i: l.i, x0: px, y0: alturaEn(v, l.s, l.d) + y, z0: pz, q0: q, tinte, k: piezas.length }); piezas.push(p); G.piezas.push(p);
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
    const p = new Pieza({ tipo: 'cable', T: PIEZAS.cable, g: G, via: t, i: A.i, x0: (a[0] + b[0]) / 2, y0: (a[1] + b[1]) / 2, z0: (a[2] + b[2]) / 2, q0: q.map(k => k / m), largo: L, tinte: .5, k: piezas.length, ancla: true }); piezas.push(p); G.piezas.push(p);
  }
  { const r2 = azar(7171), ocupado = s => grupos.some(G => G.via === t && lejos(s, G.s) < 13 || G.derrumbe && G.via === t && (lejos(s, G.s) < 34 || lejos(s, G.ancla) < 16));
    for (let s = 215; s < t.largo - 120; s += 34 + r2() * 40) {
      const i = indiceDe(t, s), L = OTROS[ZONAS[t.zona[i]]], borde = t.ancho[i] / 2, l0 = r2() < .5 ? 1 : -1, que = L && L[Math.floor(r2() * L.length)]; if (!que || ocupado(s)) continue;
      const lado = [l0, -l0].find(l => { for (let k = -10; k <= 14; k += 4) { const j = (i + k + t.n) % t.n; if (l * linea.d[j] > borde - 4.6 || t.abierto.barrera[l][j]) return false; } return true; }); if (!lado) continue; const F = FILAS[que], d = lado * (borde - (que === 'marquesina' || que === 'kiosco' ? 1.35 : 1.0));
      if (F) for (let k = 0; k < F[1]; k++) poner(t, s + (k - F[1] / 2) * F[2], d, CONJUNTOS[F[0]](r2)); else poner(t, s, d, CONJUNTOS[que](r2), { giro: lado > 0 ? 0 : Math.PI });
    } }
  for (const f of postesDe(t)) poner(f.via, f.s, f.d, [['farola', 0, 4.3, 0, 0, 0, 0, 1]], { giro: f.lado > 0 ? 0 : Math.PI });
  return { grupos, piezas };
}

// En la ciudad abierta los trastos están en las aceras y las farolas también se tumban
let deCiudad = null;
export function repartirCiudad(plano) {
  if (deCiudad) return deCiudad; const r = azar(6060), grupos = [], piezas = [];
  const poner = (x, z, a, lista, derrumbe = null, hacia = [0, 0]) => {
    const sn = Math.sin(a), co = Math.cos(a), G = { id: grupos.length, piezas: [], x, y: plano.altura(x, z), z, derrumbe, hacia };
    for (const [tipo, u, y, v, gy = 0, gx = 0, gz = 0, tinte = .5] of lista) { const px = x - co * u + sn * v, pz = z + sn * u + co * v, p = new Pieza({ tipo, T: PIEZAS[tipo], g: G, via: null, i: 0, x0: px, y0: sueloDe(plano, px, pz) + y, z0: pz, q0: mult(mult(giro(0, 1, 0, a + gy), giro(1, 0, 0, gx)), giro(0, 0, 1, gz)), tinte, k: piezas.length }); piezas.push(p); G.piezas.push(p); }
    grupos.push(G);
  };
  for (const f of plano.farolas) poner(f.x, f.z, f.rumbo + (f.lado > 0 ? 0 : Math.PI), [['farola', 0, 4.3, 0, 0, 0, 0, f.floja ? 0 : 1]]);
  for (const m of plano.muebles) { if (m.que === 'conos') { for (let k = 0; k < 4; k++) poner(m.x + m.tx * k * 1.5, m.z + m.tz * k * 1.5, r() * 6, CONJUNTOS.cono()); continue; }
    const F = FILAS[m.que], D = DERRUMBES[m.que]; if (F) { for (let k = 0; k < F[1]; k++) { const e = (k - (F[1] - 1) / 2) * F[2]; poner(m.x + m.tx * e, m.z + m.tz * e, m.rumbo + (m.lado > 0 ? 0 : Math.PI), CONJUNTOS[F[0]](r)); } continue; }
    if (D) { poner(m.x, m.z, m.rumbo + (m.lado > 0 ? 0 : Math.PI), D.de(r, 0), m.que, [m.lado * m.tz, -m.lado * m.tx]); continue; }
    if (m.nuevo) { poner(m.x, m.z, m.rumbo + (m.lado > 0 ? 0 : Math.PI), CONJUNTOS[m.que](r)); continue; }
    poner(m.x, m.z, m.rumbo + (m.que === 'puesto' ? m.lado * L90 : (r() - .5) * .4), CONJUNTOS[m.que](r)); }
  for (const a of plano.aparcados) { poner(a.x, a.z, a.giro, [['coche', 0, .68, 0, 0, 0, 0, a.q]]); const p = piezas.at(-1); p.caja = a.B; a.B.pieza = p.k; }
  return deCiudad = { grupos, piezas };
}
const sueloDe = (plano, x, z) => plano.altura(x, z) + (plano.en(x, z) > 1 ? .15 : 0);

// Reserva de restos, y de árboles que se arrancan. Sus números siguen a los de las piezas: el dibujo cuenta con el mismo orden
export const ARBOLES = 14;
export function crearRestos(base) {
  const L = [], pon = (tipo, T) => L.push(new Pieza({ tipo, T, g: { roto: true, piezas: [] }, via: null, i: 0, x0: 0, y0: -999, z0: 0, q0: [0, 0, 0, 1], tinte: 0, tono: 0, k: base + L.length, resto: true }));
  for (const [tipo, n] of Object.entries(RESERVA)) for (let i = 0; i < n; i++) pon(tipo, RESTOS[tipo]); for (let i = 0; i < ARBOLES; i++) pon('arbol', PIEZAS.arbol); return L;
}

export function crearDestrozos(t, linea) {
  const plano = t.plano, { grupos, piezas } = plano ? repartirCiudad(plano) : repartir(t, linea), celdas = new Map(), activas = new Set(), loc = {};
  const clave = (x, z) => Math.floor(x / CELDA) * 8192 + Math.floor(z / CELDA);
  const entrar = p => { p.c = clave(p.x, p.z); let l = celdas.get(p.c); if (!l) celdas.set(p.c, l = new Set()); l.add(p); }, salir = p => celdas.get(p.c)?.delete(p);
  const E = { grupos, piezas, grandes: grupos.filter(G => G.derrumbe && G.via), activas, cuenta: 0, caidas: 0, reloj: 0, mitad: 0, vuelta: 0, restos: crearRestos(piezas.length), chorros: [], mechas: [], racha: { n: 0, t: 0, mejor: 0 }, sueltas: [], partidas: [] /* las que se han deshecho desde la última imagen */ };
  const reserva = {}; for (const p of E.restos) (reserva[p.tipo] ||= { L: [], n: 0 }).L.push(p); let coches = [], avisa = () => {};
  for (const G of grupos) { G.roto = false; G.cae = 0; } if (plano) { plano.empujados = []; plano.paredes = []; for (const b of plano.arrancados || []) b.suelto = false; plano.arrancados = []; } const orilla = plano ? [] : arbolesDeOrilla(t, postesDe(t)); for (const a of orilla) a.suelto = false; E.arrancados = plano ? plano.arrancados : []; // coches aparcados que alguien acaba de mover: los apunta la física
  const preparar = p => Object.assign(p, { x: p.x0, y: p.y0, z: p.z0, q: p.q0.slice(), vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, estado: QUIETA, espera: 0, tregua: 0, golpes: 0, vida: 0, quieta: 0, suelo: 0, pos: null, topa: 0, hondo: null, de: null, vez: 0, vacia: false, mecha: false });
  for (const p of [...piezas, ...E.restos]) { preparar(p); if (p.resto) { p.estado = FUERA; p.caja = null; continue; } if (p.caja) p.caja.suelto = false; entrar(p); }
  /** Suma cosas de pie que no reparte nadie: arcos, hitos, lo de cada sitio (obras.js). Su dibujo va aparte, en sueltas.js */
  E.sumar = L => { for (const G of L) { G.roto = false; G.cae = 0; for (const p of G.piezas) { if (p.caja) p.caja.suelto = false; p.k = piezas.length + E.restos.length + E.sueltas.length; E.sueltas.push(p); preparar(p); entrar(p); } } };
  /** Vuelve a poner en pie un grupo */
  E.restaurar = G => { for (const p of G.piezas) { salir(p); activas.delete(p); const { vez } = p; preparar(p); p.vez = vez + 1; entrar(p); } G.roto = false; };
  E.sumar(obrasDe(t)); if (plano?.blandas) for (const b of plano.blandas) b.suelto = false;
  /** Lo que kit.js tiene alrededor de la cámara (enseres.js) toma cuerpo al acercarse un coche, y lo pierde al alejarse */
  E.enseres = null; E.brotar = p => { p.g.roto = false; p.g.cae = 0; preparar(p); entrar(p); }; E.segar = p => { salir(p); activas.delete(p); p.estado = FUERA; };
  E.hollados = []; const vinas = plano?.campos?.vinas; if (vinas) for (const h of vinas.hollados ||= []) h.roto = false; if (vinas) vinas.hollados = E.hollados;
  // Azar propio de cada pieza: igual en todas las repeticiones
  const az = (p, n) => { const v = Math.sin(p.k * 78.233 + n * 37.719 + p.vez * 5.13) * 43758.5453; return v - Math.floor(v); };

  function soltar(p, vx, vy, vz, w, espera = 0) {
    p.estado = SUELTA; p.espera = espera; p.quieta = p.vida = 0; p.vx = vx; p.vy = vy; p.vz = vz; p.wx = (az(p, 1) - .5) * w; p.wy = (az(p, 2) - .5) * w; p.wz = (az(p, 3) - .5) * w; activas.add(p); if (p.enser) E.enseres?.tocados.push(p);
  }
  // Un resto de la reserva: el más antiguo de su clase
  function echar(tipo, tono, x, y, z, vx, vy, vz, w = 14) {
    const R = reserva[tipo], p = R.L[R.n++ % R.L.length]; if (p.estado !== FUERA) { salir(p); activas.delete(p); } p.vez++; p.vacia = false; p.tono = Math.max(0, tono); p.x = x; p.y = y; p.z = z; p.q = giro(0, 1, 0, az(p, 9) * 6.28); p.via = t.plano ? null : t; p.i = -1; p.cada = 0; p.golpes = 0; p.tregua = 0; soltar(p, vx, vy, vz, w); entrar(p); return p;
  }
  function esparcir(p, L, vx, vy, vz) {
    const T = p.T, tono = Math.floor(p.tinte * 2.999); let n = 0; for (const [tipo, cuantos, c] of L) for (let i = 0; i < cuantos; i++, n++) { const a = q => az(p, 20 + n * 5 + q) - .5, e = [a(0) * 2 * T.hx, a(1) * 2 * T.hy, a(2) * 2 * T.hz], X = eje(p.q, 0), Y = eje(p.q, 1), Z = eje(p.q, 2), o = [0, 1, 2].map(q => X[q] * e[0] + Y[q] * e[1] + Z[q] * e[2]);
      echar(tipo, c < 0 ? tono : c, p.x + o[0], Math.max(p.y + o[1], p.y - T.hy + .1), p.z + o[2], vx * (.55 + a(3) * .5) + o[0] * 3 + a(3) * 4, vy * .5 + 1.2 + (a(4) + .5) * 3.6, vz * (.55 + a(4) * .5) + o[2] * 3 + a(1) * 4); }
  }
  // Se deshace en restos y deja de existir
  function partir(p) { if (p.estado === FUERA) return; salir(p); p.estado = FUERA; activas.delete(p); if (p.enser) E.enseres?.tocados.push(p); else if (p.k >= piezas.length + E.restos.length) E.partidas.push(p); esparcir(p, PARTE[p.tipo].en, p.vx, p.vy, p.vz); }
  const escupir = p => { const L = ESCUPE[p.tipo]; if (L && !p.vacia) { p.vacia = true; esparcir(p, L, p.vx * .8, p.vy, p.vz * .8); } };
  /** Una luna que se viene abajo: `medio` metros a cada lado de (x, z), en una fachada que mira hacia (nx, nz) */
  E.astillar = (x, y, z, nx, nz, medio, v) => { for (let i = 0; i < 26; i++) { const p = { k: i, vez: E.cuenta + E.reloj * 7 }, u = (az(p, 1) - .5) * 2 * medio, h = .5 + az(p, 2) * 2.9, f = .4 + az(p, 3) * Math.min(4.5, v * .18); echar('vidrio', 0, x + nz * u + nx * .25, y + h, z - nx * u + nz * .25, nx * f + (az(p, 4) - .5) * 2, az(p, 5) * 2, nz * f + (az(p, 6) - .5) * 2, 12); } };
  // Capó, paragolpes y puertas que un coche pierde: salen con su velocidad y con la del golpe
  function desguazar(c) {
    const L = c.dano.caen, m = c.modelo, sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo); while (L.length) { const k = L.pop(), a = n => az({ k: c.dano.version + k * 7, vez: E.vuelta % 89 }, n) - .5, [u, h, v, eu, ev, sube] = [[0, .85, m.largo * .30, a(1) * 2, -2.5, 4.4], [0, .42, m.largo * .47, a(1) * 4, 2.2, 1.8], [0, .45, -m.largo * .46, a(1) * 4, -2.2, 1.8], [m.semi, .6, 0, 3.4, a(2) * 2, 2], [-m.semi, .6, 0, -3.4, a(2) * 2, 2], [0, .95, -m.largo * .36, a(1) * 2, -2, 3.6]][k];
      const p = echar(DE_CARROCERIA[k], 0, c.x + co * u + sn * v, c.y + h, c.z - sn * u + co * v, c.vx * .82 + co * eu + sn * ev, sube + a(3) * 1.4, c.vz * .82 - sn * eu + co * ev, k ? 9 : 7); p.q = giro(0, 1, 0, c.rumbo); avisa('pieza', { coche: c, p, parte: k, vez: p.vez }); } }
  // Racha: lo que rompe el jugador sin dejar pasar mucho entre una cosa y otra
  function anotar(c) { if (!c?.esJugador) return; const R = E.racha; R.n = R.t > 0 ? R.n + 1 : 1; R.t = 2.6; R.mejor = Math.max(R.mejor, R.n); if (R.n >= 4 && R.n % 4 === 0) { rellenar(c, .06, true); avisa('racha', { coche: c, n: R.n }); } }
  const encender = (p, c, s = EXPLOTA.mecha) => { if (p.tipo === 'bombona' && !p.mecha) { p.mecha = true; E.mechas.push({ p, c, t: s }); } };
  // Suelta el resto de piezas de un grupo cuando se rompe la primera
  function desatar(G, p, c, vx, vz, x, z) {
    const v = hipo(vx, vz); G.roto = true; if (!G.mudo) { anotar(c); if (c.esJugador) E.cuenta++; } avisa('rompe', { coche: c, clase: p.T.clase, tipo2: p.tipo, fuerza: v, x: p.x, y: p.y, z: p.z, piezas: G.piezas.length, tapia: G.tapia || null });
    for (const o of G.piezas) if (o !== p && o.estado === QUIETA) { const d = hipo(o.x - p.x, o.z - p.z) + Math.abs(o.y - p.y) * .5, k = Math.max(.12, .8 - d * .22), sube = Math.min(4.5, v * .07); soltar(o, vx * k + (o.x - x) * .5 + (az(o, 7) - .5) * 2, sube * (.3 + az(o, 8)), vz * k + (o.z - z) * .5 + (az(o, 9) - .5) * 2, Math.min(16, 2 + v * .3) * k); o.de = c; if (PARTE[o.tipo] && k > .5 && v * k > PARTE[o.tipo].v) partir(o); else if (v > 13) encender(o, c, .12 + az(o, 3) * .5); }
  }
  // Lo que se cruza con una boca de riego o un depósito roto se moja: el chorro mana un rato
  const manar = p => { E.chorros.push({ x: p.x0, y: p.y0 - p.T.hy, z: p.z0, t: DURA_CHORRO }); avisa('chorro', { x: p.x0, y: p.y0, z: p.z0 }); };

  // Un coche que se estampa volando: sale despedido hacia arriba, suelta ruedas y chapas y se lleva lo que tenga alrededor
  function estallar(c) {
    const { x, y, z } = c, p = { k: c.s + E.cuenta, vez: E.vuelta % 97 }, sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo); onda(null, x, y, z, c); c.vx *= .22; c.vz *= .22; c.enSuelo = false; c.y += .24; c.vy = 0; volcar(c, (az(p, 1) - .5) * 7 + co * (az(p, 3) > .5 ? 1.6 : -1.6), (az(p, 2) - .5) * 4, (az(p, 4) - .5) * 7 - sn * (az(p, 3) > .5 ? 1.6 : -1.6), 6.2); /* salta por los aires dando vueltas */
    for (const [u, v] of [[.8, 1.3], [-.8, 1.3], [.8, -1.3], [-.8, -1.3]]) echar('tapacubos', 0, x + co * u + sn * v, y + .5, z - sn * u + co * v, c.vx + (co * u + sn * v) * 5, 5 + az(p, u + v + 9) * 5, c.vz + (co * v - sn * u) * 5, 20);
    for (let i = 0; i < 9; i++) { const a = az(p, i + 20) * 6.28, f = 4 + az(p, i + 30) * 7; echar(i % 3 ? 'chapa' : 'vidrio', i % 3 ? i % 2 : 0, x + Math.sin(a), y + .7, z + Math.cos(a), Math.sin(a) * f, 5 + az(p, i + 40) * 7, Math.cos(a) * f, 22); }
  }
  function explotar(p, c) { salir(p); p.estado = FUERA; activas.delete(p); anotar(c); onda(p, p.x, p.y, p.z, c); }
  /** La onda de una explosión. p: la bombona, o nada si lo que revienta es el propio coche */
  function onda(p, x, y, z, c) {
    const R = EXPLOTA.radio, propio = !p; p ||= { k: Math.floor(c.s), vez: 0 }; avisa('explota', { coche: c, x, y: propio ? y + .3 : y, z, propio });
    for (let i = 0; i < 4; i++) { const a = az(p, i) * 6.28; echar('chapa', 2, x, y + .2, z, Math.sin(a) * 7, 5 + az(p, i + 5) * 5, Math.cos(a) * 7, 24); }
    for (const q of alcance(x, z, R)) {
      if (q === p || q.largo || q.estado === FUERA) continue; const dx = q.x - x, dz = q.z - z, d = hipo(dx, dz), G = q.g; if (d > R || q.T.mota && q.estado === QUIETA && d > 5) continue; const f = 1 - d / R, l = d || 1;
      if (q.tipo === 'bombona') { encender(q, c, .10 + d * .05); if (d > 4) continue; } if (G.derrumbe && !G.roto) { if (d < 6) caer(G, c); continue; } if (q.tipo === 'arbol') continue; if (q.caja) { if (d > 6) continue; q.caja.suelto = true; }
      const pesa = 1 + q.T.masa * 14, k = 15 * f / pesa; if (k < 1.2) continue; if (PARTE[q.tipo] && k > PARTE[q.tipo].v * .8) { q.vx = dx / l * k; q.vz = dz / l * k; q.vy = 3; partir(q); } else { soltar(q, q.vx + dx / l * k, 2 + 6 * f / pesa, q.vz + dz / l * k, 18 / pesa); q.de = c; if (q.caja) escupir(q); if (q.T.poste) inclinar(q, dx / l, dz / l, 9); }
      if (!G.roto) { G.roto = true; if (c?.esJugador) E.cuenta++; for (const o of G.piezas) if (o.estado === QUIETA) soltar(o, dx / l * k * .5, 1.5, dz / l * k * .5, 6); }
    }
    for (const a of orilla) { const dx = a.x - x, dz = a.z - z, d = hipo(dx, dz); if (d < 7 && !a.suelto && !a.fuera) talar(a, c, dx / (d || 1), dz / (d || 1), 12); }
    for (const o of coches) { const dx = o.x - x, dz = o.z - z, d = hipo(dx, dz), A = EXPLOTA.coches; if (propio && o === c || d > A || Math.abs(o.y - y) > 4) continue; const f = (1 - d / A) * Math.min(1.2, 1370 / o.modelo.masa) * (o.tReviento > E.reloj ? .2 : 1), l = d || 1, nx = dx / l, nz = dz / l; o.vx += nx * 6 * f; o.vz += nz * 6 * f; if (o.enSuelo && f > .25) { o.enSuelo = false; o.y += .24; o.vy = 2 + 3 * f; } o.vb = (o.vb || 0) + (nx * Math.cos(o.rumbo) - nz * Math.sin(o.rumbo) > 0 ? -1 : 1) * f; if (!(o.tReviento > E.reloj)) o.tReviento = E.reloj + 1; /* si revientan varias seguidas, solo la primera lanza */ danar(o, 4 + 9 * f, o.x - nx * o.modelo.semi, o.z - nz * o.modelo.semi, nx, nz); if (o !== c && c) { o.tocadoPor = c; } }
  }
  // Piezas de alrededor de un punto
  function alcance(x, z, r) { const S = []; for (let i = Math.floor((x - r) / CELDA); i <= Math.floor((x + r) / CELDA); i++) for (let j = Math.floor((z - r) / CELDA); j <= Math.floor((z + r) / CELDA); j++) for (const q of celdas.get(i * 8192 + j) || []) S.push(q); return S; }
  // Cae hacia (ux, uz) girando por la base
  const inclinar = (p, ux, uz, v) => { const f = (.7 + v * .10) / Math.max(.4, p.T.hy) * 1.6; p.wx = uz * f + (az(p, 5) - .5) * .3; p.wz = -ux * f + (az(p, 6) - .5) * .3; };
  const caer = (G, c) => { const D = derrumbar(G, c || { vx: 0, vz: 0 }); anotar(c); if (c?.esJugador) E.caidas++; avisa('derrumbe', { coche: c || coches[0], nombre: D.nombre, agua: !!D.agua, x: G.x, y: G.y, z: G.z }); };
  // Una pieza en marcha tira a las que estaban quietas: motos en fila, bidones, el coche aparcado que se lleva la farola…
  function topar(p) {
    const T = p.T, v = hipo(p.vx, p.vz), w = (Math.abs(p.wx) + Math.abs(p.wz)) * T.hy; if (v < 2 && w < 1.1) return; const E0 = eje(p.q, 0), E1 = eje(p.q, 1), E2 = eje(p.q, 2), sup = (A, B, C, S, ux, uz) => S.cil ? Math.abs(B[0] * ux + B[2] * uz) * S.medio + Math.sqrt(Math.max(0, 1 - (B[0] * ux + B[2] * uz) ** 2)) * Math.min(S.r, .5) : Math.abs(A[0] * ux + A[2] * uz) * S.hx + Math.abs(B[0] * ux + B[2] * uz) * S.hy + Math.abs(C[0] * ux + C[2] * uz) * S.hz;
    for (const q of alcance(p.x, p.z, Math.max(T.hx, T.hy, T.hz) + 2.4)) {
      if (q === p || q.estado !== QUIETA || q.T.mota || q.largo || q.g === p.g || q.topa > E.reloj) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hipo(dx, dz) || .01, ux = dx / d, uz = dz / d; if (d > 8) continue;
      if (d > sup(E0, E1, E2, T, ux, uz) + sup(eje(q.q, 0), eje(q.q, 1), eje(q.q, 2), q.T, ux, uz) || Math.abs(q.y - p.y) > altoDe(T, E0.map((_, k) => [E0, E1, E2][k][1])) + altoDe(q.T, arriba(q.q))) continue;
      const va = Math.max(p.vx * ux + p.vz * uz, w * .55), m1 = T.masa + .001, m2 = q.T.masa + .001; if (va < 1) continue; const c = p.de; q.topa = E.reloj + .35;
      if (q.g.derrumbe && !q.g.roto) { if (m1 * va > .35) caer(q.g, c); continue; } if (m1 * va < m2 * (q.tipo === 'coche' ? 7 : q.T.poste ? 5 : 1.1)) { p.vx *= -.25; p.vz *= -.25; continue; }
      const k = Math.min(1.15, 1.5 * m1 / (m1 + m2)); soltar(q, ux * va * k + p.vx * .15, Math.min(3, va * .12), uz * va * k + p.vz * .15, Math.min(8, va * .5)); q.de = c; q.golpes = 1; if (q.T.hy > .4 && q.tipo !== 'coche') inclinar(q, ux, uz, va + 3); if (q.caja) q.caja.suelto = true; const pierde = 1 - .6 * m2 / (m1 + m2); p.vx *= pierde; p.vz *= pierde;
      if (!q.g.roto) desatar(q.g, q, c || { vx: 0, vz: 0 }, p.vx, p.vz, p.x, p.z); escupir(q); if (q.tipo === 'hidrante') manar(q); if (PARTE[q.tipo] && va > PARTE[q.tipo].v) partir(q); else if (va > 7) encender(q, c);
    }
  }
  // Las piezas caídas no se quedan metidas unas en otras: se busca por dónde salen antes y se apartan por ahí (cajas orientadas, ejes separadores)
  const XA = new Float64Array(18), H1 = [0, 0, 0], H2 = [0, 0, 0], poner3 = (o, q) => { const [x, y, z, w] = q; XA[o] = 1 - 2 * (y * y + z * z); XA[o + 1] = 2 * (x * y + w * z); XA[o + 2] = 2 * (x * z - w * y); XA[o + 3] = 2 * (x * y - w * z); XA[o + 4] = 1 - 2 * (x * x + z * z); XA[o + 5] = 2 * (y * z + w * x); XA[o + 6] = 2 * (x * z + w * y); XA[o + 7] = 2 * (y * z - w * x); XA[o + 8] = 1 - 2 * (x * x + y * y); };
  let hondo = 0, sx = 0, sy = 0, sz = 0;
  function eje3(nx, ny, nz, dx, dy, dz) { let r = 0; for (let k = 0; k < 3; k++) { const a = k * 3, b = 9 + a; r += H1[k] * Math.abs(XA[a] * nx + XA[a + 1] * ny + XA[a + 2] * nz) + H2[k] * Math.abs(XA[b] * nx + XA[b + 1] * ny + XA[b + 2] * nz); } const d = dx * nx + dy * ny + dz * nz, e = r - Math.abs(d); if (e <= 0) return false; if (e < hondo) { hondo = e; const s = d < 0 ? 1 : -1; sx = nx * s; sy = ny * s; sz = nz * s; } return true; }
  function metida(p, q) {
    const A = p.T, B = q.T, dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z; H1[0] = A.hx; H1[1] = A.hy; H1[2] = A.hz; H2[0] = B.hx; H2[1] = B.hy; H2[2] = B.hz; hondo = 1e9; poner3(9, q.q);
    for (let k = 0; k < 18; k += 3) if (!eje3(XA[k], XA[k + 1], XA[k + 2], dx, dy, dz)) return 0;
    for (let i = 0; i < 9; i += 3) for (let j = 9; j < 18; j += 3) { const x = XA[i + 1] * XA[j + 2] - XA[i + 2] * XA[j + 1], y = XA[i + 2] * XA[j] - XA[i] * XA[j + 2], z = XA[i] * XA[j + 1] - XA[i + 1] * XA[j], n = hipo(x, y, z); if (n > .05 && !eje3(x / n, y / n, z / n, dx, dy, dz)) return 0; }
    return hondo;
  }
  // Devuelve si descansa encima de otra
  function apartar(p) {
    poner3(0, p.q); const R = hipo(p.T.hx, p.T.hy, p.T.hz); let n = 0, encima = false;
    for (const q of alcance(p.x, p.z, R)) {
      if (q === p || q.estado === FUERA || q.largo || q.T.masa <= .004 || q.T.poste || q.estado === QUIETA && !q.g.roto) continue; const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, S = R + hipo(q.T.hx, q.T.hy, q.T.hz); if (dx * dx + dy * dy + dz * dz > S * S) continue;
      const h = metida(p, q); if (h < .02) continue; const suelta = q.estado === SUELTA, f = Math.min(.25, (h - .01) * .6) * (suelta ? q.T.masa / (p.T.masa + q.T.masa) : 1); p.x += sx * f; p.y += sy * f; p.z += sz * f; const v = p.vx * sx + p.vy * sy + p.vz * sz; if (v < 0) { p.vx -= sx * v; p.vy -= sy * v; p.vz -= sz * v; } if (sy > .5) { encima ||= h < .08; p.wx *= .9; p.wz *= .9; } if (++n >= 3) break;
    }
    return encima;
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
    if (b.arbol) return arrancar(b, c, v); const p = piezas[b.pieza]; if (p.estado !== QUIETA) return null; const vx = -nx * v * .62, vz = -nz * v * .62, bx = x - p.x, bz = z - p.z; const f = Math.max(0, v - 9); soltar(p, vx + c.vx * .08, Math.min(4.2, v * .10 + f * .09), vz + c.vz * .08, .5); p.wy = acotar((bz * vx - bx * vz) * .42, -4.5, 4.5);
    { const g = Math.atan2(2 * (p.q0[0] * p.q0[2] + p.q0[1] * p.q0[3]), 1 - 2 * (p.q0[0] ** 2 + p.q0[1] ** 2)), s = Math.sin(g), q = Math.cos(g), lado = Math.abs(-nx * q + nz * s), h = Math.min(.46, .05 + v * .018); p.hondo = [bx * q - bz * s, bx * s + bz * q, (-nx * q + nz * s) * h, (-nx * s - nz * q) * h]; if (f && lado > .55) { p.wx += -nz * f * .42; p.wz -= -nx * f * .42; } } /* la chapa se hunde donde le han dado y, si es fuerte y de lado, vuelca */ p.tregua = .45; p.golpes = 1; p.de = c; escupir(p); return p;
  }
  // Un árbol se parte por la base y cae hacia delante
  function arrancar(b, c, v) {
    const y = plano ? plano.altura(b.x, b.z) : b.y, n = Math.max(1, hipo(c.vx, c.vz)), p = echar('arbol', 0, b.x, y + PIEZAS.arbol.hy, b.z, c.vx * .22, .6, c.vz * .22, 0); p.q = [0, 0, 0, 1]; p.caja = b; b.suelto = true; E.arrancados.push(b); p.de = c; p.golpes = 1; p.tregua = 1.3; p.cayo = false; inclinar(p, c.vx / n, c.vz / n, v * .5); escupir(p); return p;
  }
  // Los de la orilla caen cruzados hacia la pista, por delante de quien se ha estampado
  function talar(a, c, ux, uz, v) { const p = arrancar(a, { vx: ux * v, vz: uz * v }, Math.min(16, v)); p.de = c; if (c?.esJugador) E.cuenta++; anotar(c); avisa('empuja', { coche: c || coches[0], fuerza: v, x: p.x, y: p.y, z: p.z, arbol: true }); }
  function derrumbar(G, c) {
    G.roto = true; const [hx, hz] = G.hacia, D = DERRUMBES[G.derrumbe], alto = Math.max(...G.piezas.map(p => p.ancla ? 1 : p.y - G.y)); if (c.modelo) for (const p of G.piezas) { p.de = c; if (p.tipo === 'bombona') encender(p, c, .5 + az(p, 2) * .6); }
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
      if (p.estado === FUERA || p.tregua > 0 || p.largo) continue; const T = p.T, dx = p.x - c.x, dz = p.z - c.z;
      if (T.mota) { if (T.aire && c.vel > 10 && p.estado === QUIETA && dx * dx + dz * dz < 6) { p.vez++; soltar(p, c.vx * .45 + (az(p, 1) - .5) * 5, 1.5 + az(p, 2) * 2.5, c.vz * .45 + (az(p, 3) - .5) * 5, 16); } continue; } /* los papeles vuelan al pasar */
      const mr = Math.max(T.hx, T.hy, T.hz); if (dx * dx + dz * dz > (mr > 5 ? (mr + 3.2) ** 2 : 34) || p.y - T.hy - c.y > 1.8 && p.estado === QUIETA || p.y + T.hy < c.y - .6 /* por debajo del tablero */ || p.caja && p.estado === QUIETA && !p.caja.suelto) continue;
      // Las piezas largas se prueban en varios puntos de su eje mayor
      const mayor = T.cil ? 1 : T.hx >= T.hy && T.hx >= T.hz ? 0 : T.hy > T.hz ? 1 : 2, ml = mayor ? mayor > 1 ? T.hz : T.hy : T.hx, gordo = T.cil ? Math.min(T.r, .7) : Math.min(.8, mayor === 0 ? Math.max(T.hy, T.hz) : mayor === 1 ? Math.max(T.hx, T.hz) : Math.max(T.hx, T.hy)), u = eje(p.q, mayor), n = ml > gordo * 1.6 ? Math.max(2, Math.ceil(ml / 1.1)) : 0; /* más juntos que el alto de un coche: si no, pasa entre dos */
      for (let k = -n; k <= n; k++) {
        const f = n ? k / n * (ml - gordo * .5) : 0, X = dx + u[0] * f, Y = p.y + u[1] * f - c.y, Z = dz + u[2] * f, av = X * sn + Z * co, lat = -X * co + Z * sn;
        if (Math.abs(av) > c.modelo.largo * .5 + gordo || Math.abs(lat) > c.modelo.semi + gordo || Y - gordo > c.modelo.alto || Y + gordo < .02) continue;
        // Solo cuenta si se acercan
        const rv = (c.vx - p.vx) * (av > 0 ? sn : -sn) + (c.vz - p.vz) * (av > 0 ? co : -co); if (c.vel < 1.2 && p.estado === QUIETA || (rv < .6 && p.estado === SUELTA && Y < 1)) break;
        const G = p.g, suelta = p.estado === SUELTA, dura = Math.min(1, .35 + c.vel / 45); quita = Math.max(quita, T.masa * dura) + Math.min(quita, T.masa * dura) * .35; choca ||= p; if (p.tipo === 'coche') { const l = hipo(dx, dz) || 1, nx = -dx / l, nz = -dz / l, vn = Math.max(1, -(c.vx * nx + c.vz * nz)); p.estado = SUELTA; activas.add(p); p.quieta = 0; p.vida = Math.min(p.vida, 5); p.vx += (-nx * vn * .7 - p.vx) * .7; p.vz += (-nz * vn * .7 - p.vz) * .7; p.wy = acotar(p.wy + (az(p, 4) - .5) * 2, -4, 4); p.tregua = .3; } else golpear(p, c, lat); p.de = c; if (T.poste && p.golpes === 1) tumbar(p, c); const antes = G.roto; if (c.vuela > 0 && T.masa > .07) estrellarse(c, rv, -(c.vx - p.vx) / (c.vel || 1), -(c.vz - p.vz) / (c.vel || 1));
        if (!suelta && !G.roto) {
          if (G.derrumbe) caer(G, c); else desatar(G, p, c, c.vx, c.vz, c.x, c.z);
        } else if (T.masa > .015 && c.esJugador && c.vel > 4) suceso('roza', { coche: c, clase: T.clase, fuerza: c.vel * (.3 + T.masa) });
        if (!antes || !p.vacia) escupir(p); if (p.tipo === 'hidrante' && !antes) manar(p); if (p.tipo === 'bombona') { if (c.vel > 8) encender(p, c); } else if (PARTE[p.tipo] && c.vel > PARTE[p.tipo].v) partir(p);
        break;
      }
    } }
    if (quita) { const q = 1 - Math.min(.45, quita * 1370 / c.modelo.masa); c.vx *= q; c.vz *= q; if (c.esJugador) rellenar(c, .004); if (quita > .25) danar(c, Math.min(16, c.vel * quita * .5), c.x + sn * c.modelo.largo / 2, c.z + co * c.modelo.largo / 2, -sn, -co, 1, choca?.T.cil ? 'poste' : ''); }
  }

  // Un hoyo de viña: el murete salta en piedras, la cepa queda aplastada y el coche lo nota
  function hollar(c, suceso) {
    if (c.vel < 3 || !c.enSuelo || c.via) return; const h = vinas.en(c.x, c.z, 1.9 + c.modelo.semi * .4); if (!h || h.roto) return; h.roto = true; E.hollados.push(h); const y = plano.altura(h.x, h.z), f = Math.min(1, c.vel / 22), a = n => { const v = Math.sin(h.x * 12.9 + h.z * 78.2 + n * 37.7) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < 7; i++) { const g = -Math.PI / 2 + (i / 6 - .5) * 3.4, u = Math.cos(g) * 1.6, v = Math.sin(g) * 1.6, X = h.x + u * Math.cos(h.g) + v * Math.sin(h.g), Z = h.z - u * Math.sin(h.g) + v * Math.cos(h.g); echar('casco', 4, X, y + .35, Z, c.vx * (.25 + a(i) * .5) + (X - h.x) * f * 1.6, 1.4 + a(i + 9) * 4 * f, c.vz * (.25 + a(i + 20) * .5) + (Z - h.z) * f * 1.6); }
    for (let i = 0; i < 6; i++) echar('hoja', 4, h.x + (a(i + 30) - .5) * 1.2, y + .5, h.z + (a(i + 40) - .5) * 1.2, c.vx * .5 + (a(i + 50) - .5) * 5, 2 + a(i + 60) * 3, c.vz * .5 + (a(i + 70) - .5) * 5);
    const q = 1 - .13 * 1370 / c.modelo.masa; c.vx *= q; c.vz *= q; c.vy = Math.max(c.vy, 0); if (c.vel > 14) danar(c, c.vel * .12, c.x + Math.sin(c.rumbo) * c.modelo.largo / 2, c.z + Math.cos(c.rumbo) * c.modelo.largo / 2, -Math.sin(c.rumbo), -Math.cos(c.rumbo)); suceso('rompe', { coche: c, clase: 'piedra', fuerza: c.vel, x: h.x, y, z: h.z, piezas: 5, tapia: null });
  }

  // Una piedra suelta no para a nadie: levanta una rueda, suena en los bajos y quita algo de velocidad
  const cantos = plano?.rocas ? cantosDe(plano) : null;
  function brincar(c, suceso) {
    if (!c.enSuelo || c.tabla || c.campo < .3 || c.vel < 2.5) return; const I = Math.floor(c.x / 4), J = Math.floor(c.z / 4); if (c.canto && (c.x - c.canto.x) ** 2 + (c.z - c.canto.z) ** 2 < 14) return; c.canto = null;
    for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) { const L = cantos.get(i * 8192 + j); if (L) for (const q of L) {
      const dx = q.x - c.x, dz = q.z - c.z, s = Math.sin(c.rumbo), o = Math.cos(c.rumbo), av = dx * s + dz * o, la = -dx * o + dz * s; if (Math.abs(av) > c.modelo.largo * .42 || Math.abs(la) > c.modelo.semi + q.T * .5) continue;
      const f = Math.min(1, c.vel / 24), k = 1 - .10 * f * q.T / .5 * 1370 / c.modelo.masa; c.canto = q; c.vx *= k; c.vz *= k; c.vb += Math.sign(la || 1) * -.55 * f; c.vc += Math.sign(av) * .5 * f; if (c.vel > 9) { c.enSuelo = false; c.y += .05; c.vy = Math.max(c.vy, 1 + 1.5 * f); } if (c.vel > 12) danar(c, c.vel * .16, q.x, q.z, -s, -o); suceso('roza', { coche: c, clase: 'piedra', fuerza: c.vel * .8 }); return;
    } }
  }

  // Las flores no paran un coche, pero lo agarran: tallos bajo las ruedas y pétalos por el aire
  function florear(c, dt, suceso) {
    if (!c.enSuelo || c.tabla || c.campo < .3) { c.flor = null; return; } const dx = c.x - (c.florX ?? 1e9), dz = c.z - (c.florZ ?? 0);
    if (dx * dx + dz * dz > 1.2) { c.florX = c.x; c.florZ = c.z; const m = c.modelo.largo * .4, x = c.x + Math.sin(c.rumbo) * m, z = c.z + Math.cos(c.rumbo) * m, b = plano.campos.bancal(x, z); c.flor = b ? b.tono : null; if (b && c.vel > 3) suceso('flores', { coche: c, x, y: c.y, z, tono: b.tono, fuerza: c.vel }); }
    if (c.flor && c.vel > .5) { const q = Math.max(0, 1 - (1.1 + .05 * c.vel + .0016 * c.vel * c.vel) * dt / c.vel); c.vx *= q; c.vz *= q; }
  }

  function mover(p, dt) {
    if (p.tregua > 0) p.tregua -= dt; if (p.espera > 0) { p.espera -= dt; return; }
    const T = p.T; p.vida += dt; p.vy -= 9.81 * 1.25 * dt; if (T.aire) { const f = Math.exp(-T.aire * dt); p.vx *= f; p.vz *= f; p.vy = Math.max(p.vy, -1.3); p.vx += Math.sin(p.vida * 6 + p.k) * 5 * dt; p.vz += Math.cos(p.vida * 5 + p.k * 2) * 5 * dt; } salir(p); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const w = hipo(p.wx, p.wy, p.wz); if (w > .001) { p.q = mult(giro(p.wx / w, p.wy / w, p.wz / w, w * dt), p.q); const m = Math.hypot(...p.q); for (let k = 0; k < 4; k++) p.q[k] /= m; }
    if (plano && p.T.hz > 1.5) for (const b of plano.cerca(p.x, p.z) || []) { // un coche empujado no atraviesa las casas
      if (b.coche || b.top !== undefined) continue; const dx = p.x - b.x, dz = p.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, m = .95, ex = b.hx + m - Math.abs(lx), ez = b.hz + m - Math.abs(lz); if (ex <= 0 || ez <= 0) continue;
      const ux = ex < ez ? Math.sign(lx) : 0, uz = ex < ez ? 0 : Math.sign(lz), nx = ux * b.c + uz * b.s, nz = -ux * b.s + uz * b.c, e = Math.min(ex, ez), vn = p.vx * nx + p.vz * nz; p.x += nx * e; p.z += nz * e; if (vn < 0) { p.vx -= nx * vn * 1.3; p.vz -= nz * vn * 1.3; p.wy *= .6; }
    }
    let suelo; if (T.mota && p.cada++ % 4) suelo = p.suelo; else if (plano) suelo = plano.altos?.sobre(p.x, p.z, p.y)?.y ?? (plano.en(p.x, p.z) ? sueloDe(plano, p.x, p.z) : -40); else { localizar(p.via, p.x, p.z, p.i, loc); p.i = loc.i; suelo = alturaEn(p.via, loc.s, acotar(loc.d, -14, 14)); } p.suelo = suelo; const u = arriba(p.q), h = altoDe(T, u);
    if (p.tipo === 'arbol' && !p.cayo && Math.abs(u[1]) < .42) { p.cayo = true; avisa('cae', { x: p.x, y: suelo, z: p.z, ux: u[0], uz: u[2], medio: T.medio }); } // la copa llega al suelo
    if (p.y - h < suelo) {
      p.y = suelo + h; const golpe = -p.vy; if (golpe > 7.5 && PARTE[p.tipo]) { entrar(p); partir(p); return; } p.vy = golpe > 1.2 ? golpe * (T.clase === 'goma' ? .45 : T.clase === 'fruta' ? .4 : .22) : 0;
      const tumbado = T.cil && !(T.rueda && hipo(p.vx, p.vz) < 2.4) && Math.abs(u[1]) < (T.medio > 1.1 ? .999 : T.rueda ? .8 : .55), // lo largo y delgado no se queda de pie
        fr = Math.exp(-(tumbado ? .75 : 2.6) * dt), a = Math.exp(-(tumbado ? 1 : 3.4) * dt); p.vx *= fr; p.vz *= fr; p.wx *= a; p.wy *= a; p.wz *= a;
      // Se tumba sobre la cara más cercana al suelo; los cilindros, de lado, ruedan
      const tabla = T.hx > 2.4 * Math.max(T.hy, T.hz); let m = T.cil || tabla ? 1 : 0, k = 0; if (!T.cil) for (let q = m + 1; q < 3; q++) if (Math.abs(u[q]) > Math.abs(u[m])) m = q; /* una viga no se queda de pie sobre la punta */ const e = eje(p.q, m), sg = Math.sign(e[1]) || 1;
      if (tumbado) { // el eje va a la horizontal
        const l = Math.max(.18, hipo(e[0], e[2])); k = (T.medio > 3 ? 9 : 26) * e[1] / l; p.wx += e[2] * k * dt; p.wz -= e[0] * k * dt;
        const wr = acotar((p.vz * e[0] - p.vx * e[2]) / l / T.r, -24, 24); p.wx += (e[0] / l * wr - p.wx) * Math.min(1, 6 * dt); p.wz += (e[2] / l * wr - p.wz) * Math.min(1, 6 * dt);
        const av = (p.vx * e[0] + p.vz * e[2]) / l, f = 1 - Math.exp(-4 * dt); p.vx -= e[0] / l * av * f; p.vz -= e[2] / l * av * f;
      } else { k = 30; p.wx += (sg * e[2]) * -k * dt; p.wz += (sg * e[0]) * k * dt; }
      if (p.vida > 7 || hipo(p.vx, p.vy, p.vz) < .5 && hipo(p.wx, p.wz) < .9) p.quieta += dt; else p.quieta = 0;
      if (p.quieta > .35) { p.vx = p.vy = p.vz = p.wx = p.wy = p.wz = 0; p.estado = QUIETA; p.g.roto = true; activas.delete(p); }
    }
    if (p.y < suelo - 30 || !Number.isFinite(p.x + p.y + p.z)) { p.estado = FUERA; activas.delete(p); return; }
    if (T.masa > .004 && p.vida > .25 && !T.poste && p.tipo !== 'arbol' && p.tipo !== 'coche' && (E.vuelta + p.k) % 2 === 0 && apartar(p) && (p.vida > 7 || hipo(p.vx, p.vy, p.vz) < .5)) { p.quieta += dt * 2; if (p.quieta > .35) { p.vx = p.vy = p.vz = p.wx = p.wy = p.wz = 0; p.estado = QUIETA; p.g.roto = true; activas.delete(p); } } // la que descansa sobre otra también se para
    entrar(p); if (T.masa > 0 && !p.ancla) topar(p);
  }

  E.paso = (lista, dt, suceso) => {
    coches = lista; avisa = suceso; E.reloj += dt; if (E.racha.t > 0 && (E.racha.t -= dt) <= 0) E.racha.n = 0;
    if (plano?.empujados.length) { for (const q of plano.empujados) { const p = empujar(q); if (p) { p.g.roto = true; if (q.c.esJugador) E.cuenta++; anotar(q.c); suceso('empuja', { coche: q.c, fuerza: q.v, x: p.x, y: p.y, z: p.z, arbol: !!q.b.arbol }); } } plano.empujados.length = 0; }
    if (plano?.paredes.length) { for (const q of plano.paredes) { if (q.c.tPared > E.reloj) continue; q.c.tPared = E.reloj + .4; const y = q.c.y + .55, n = Math.min(14, 2 + Math.floor(q.v / 2.2)); for (let i = 0; i < n; i++) { const a = (Math.sin(i * 9.7 + E.reloj * 31) * 3.4), s = Math.cos(i * 5.3 + E.reloj * 17); echar(q.casa && i % 3 === 2 ? 'vidrio' : 'casco', q.casa && i % 3 === 2 ? 0 : i % 4 === 1 ? 0 : i % 4 === 3 ? 1 : 3, q.x + q.nx * .2, y + i % 7 * .22, q.z + q.nz * .2, q.nx * (1.6 + i % 6 * .8) - q.nz * a + q.c.vx * .2, 1.5 + s * 1.2, q.nz * (1.6 + i % 6 * .8) + q.nx * a + q.c.vz * .2); } suceso('pared', { coche: q.c, fuerza: q.v, x: q.x, y, z: q.z, nx: q.nx, nz: q.nz, casa: q.casa }); } plano.paredes.length = 0; }
    if (orilla.length) for (const c of coches) if (c.golpe > 5.5 && !c.via && c.golpeLado && !(c.tArbol > E.reloj)) { c.tArbol = E.reloj + .5; const a = arbolEn(t, orilla, c.s + 1.5, c.golpeLado, 5.5); if (a) { const v = Math.max(1, hipo(c.vx, c.vz)), i = indiceDe(t, a.s), hx = t.tz[i] * a.lado, hz = -t.tx[i] * a.lado, ux = c.vx / v * .8 + hx * .6, uz = c.vz / v * .8 + hz * .6, n = hipo(ux, uz) || 1; talar(a, c, ux / n, uz / n, 6 + c.golpe * .8); } }
    for (let i = E.mechas.length; i--;) { const m = E.mechas[i]; if ((m.t -= dt) <= 0) { E.mechas.splice(i, 1); if (m.p.estado !== FUERA) explotar(m.p, m.c); } }
    for (let i = E.chorros.length; i--;) { const q = E.chorros[i]; if ((q.t -= dt) <= 0) { E.chorros.splice(i, 1); continue; } for (const c of coches) if (c.enSuelo && c.vel < 45 && (c.x - q.x) ** 2 + (c.z - q.z) ** 2 < 2.2 && !(c.tChorro > E.reloj)) { c.tChorro = E.reloj + 1.5; c.enSuelo = false; c.y += .24; c.vy = 3.6; } }
    for (const c of coches) {
      if (c.fuera) continue; E.enseres?.rodear(c, plano, t); if (vinas) hollar(c, suceso); if (plano?.campos) florear(c, dt, suceso); if (cantos) brincar(c, suceso); tocar(c, suceso); if (c.dano?.estalla) { c.dano.estalla = false; estallar(c); } const D = c.dano; if (!D) continue; if (D.caen.length) desguazar(c); if (D.piezas[0] === 1 && c.vel > 38 && !c.volteo) { D.soplo = (D.soplo || 0) + dt; if (D.soplo > 1.6) { D.soplo = 0; perder(D, 0); } } /* el viento se lleva el capó */ const antes = c.danoAntes ?? D.total; c.danoAntes = D.total; if (D.total - antes < .07) continue; // un golpe serio arranca trozos
      const sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo), l = D.version % 2 ? 1 : -1, e = D.version % 3 ? 1 : -1; echar('chapa', D.version % 2, c.x + sn * 2 * e, c.y + .5, c.z + co * 2 * e, c.vx * .7 + co * l * 2, 2.6, c.vz * .7 - sn * l * 2); if (D.total - antes > .13) { echar('tapacubos', 0, c.x + sn * 1.2 * e + co * l * .95, c.y + .34, c.z + co * 1.2 * e - sn * l * .95, c.vx * .9 + co * l * 2.4, 1.8, c.vz * .9 - sn * l * 2.4, 3).q = mult(giro(0, 1, 0, c.rumbo), giro(0, 0, 1, L90)); for (let i = 0; i < 4; i++) echar('vidrio', 0, c.x + sn * 2 * e, c.y + .7, c.z + co * 2 * e, c.vx * .5 + (i - 1.5) * 1.6, 2 + i * .4, c.vz * .5 + (i % 2 - .5) * 3); }
    }
    if (E.mitad) E.vuelta++; if ((E.mitad ^= 1) && activas.size) for (const p of [...activas]) mover(p, dt * 2);
  };
  return E;
}
