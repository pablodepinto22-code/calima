// Conducción arcade con derrape. Determinista y sin gráficos: metros, segundos y radianes.
import { aplastar, crearDano, danar, estrellarse, merma, VUELO } from './danos.js';
import { gastar, prende } from './turbo.js';
import { leerCalle, leerFirme } from './firme.js';
import { suave } from './ruido.js';
import { alturaEn, indiceDe, localizar, valor } from './trazado.js';
import { rampaEn } from './cierre.js';
import { crearRuedas, pasarRuedas, sacudir } from './ruedas.js';
import { hipo } from './hipo.js';
import { rodar, volcar, voltear } from './vuelco.js';

// `giro`: cuánto más que el agarre puede girar el coche en manos del jugador. Los rivales no lo usan.
// kg, metros y fracción del par en el eje delantero. Batallas y anchos según las mallas.
export const COCHES = {
  guirre: { id: 'guirre', masa: 1370, largo: 4.2, semi: 1, alto: 1.19, batalla: 2.64, cdg: 0.46, parDel: 0, nombre: 'Guirre GT', tipo: 'Equilibrado', potencia: 264, traccion: 10.4, punta: 82, agarre: 17.7, giro: 1.60, derrape: 1.0, frenada: 16.3 },
  perenquen: { id: 'perenquen', masa: 1270, largo: 3.88, semi: 1.01, alto: 1.37, batalla: 2.48, cdg: 0.5, parDel: 0.38, integral: true, nombre: 'Perenquén RS', tipo: 'Agarre y derrape', potencia: 244, traccion: 11.0, punta: 77, agarre: 17.2, giro: 1.64, derrape: 1.12, frenada: 15.8 },
  malpais: { id: 'malpais', masa: 1690, largo: 4.54, semi: 1.04, alto: 1.3, batalla: 2.8, cdg: 0.53, parDel: 0, nombre: 'Malpaís V8', tipo: 'Potencia', potencia: 254, traccion: 9.6, punta: 78, agarre: 16.4, giro: 1.55, derrape: 1.02, frenada: 15.0 },
  cernicalo: { id: 'cernicalo', masa: 1080, largo: 3.92, semi: 0.87, alto: 1.26, batalla: 2.44, cdg: 0.47, parDel: 0, nombre: 'Cernícalo 16', tipo: 'Viejo y noble', potencia: 178, traccion: 9.0, punta: 63, agarre: 15.4, giro: 1.5, derrape: 1.12, frenada: 13.8 },
  tabaiba: { id: 'tabaiba', masa: 1480, largo: 4.16, semi: 1.0, alto: 1.21, batalla: 2.64, cdg: 0.45, parDel: 0.5, integral: true, nombre: 'Tabaiba GT4', tipo: 'Salida y aplomo', potencia: 222, traccion: 11.0, punta: 73, agarre: 16.8, giro: 1.56, derrape: 1.06, frenada: 15.2 },
  alisio: { id: 'alisio', masa: 1230, largo: 4.9, semi: 1.025, alto: 1.13, batalla: 2.94, cdg: 0.39, parDel: 0, nombre: 'Alisio LM', tipo: 'Velocidad punta', potencia: 314, traccion: 11.0, punta: 93, agarre: 18.8, giro: 1.7, derrape: 0.84, frenada: 18.0 },
  jameo: { id: 'jameo', masa: 1120, largo: 4, semi: 1, alto: 1.09, batalla: 2.56, cdg: 0.42, parDel: 0, nombre: 'Jameo Spyder', tipo: 'Derrape', potencia: 198, traccion: 9.6, punta: 68, agarre: 15.9, giro: 1.62, derrape: 1.24, frenada: 14.4 },
  mencey: { id: 'mencey', masa: 1550, largo: 4.5, semi: 0.995, alto: 1.3, batalla: 2.82, cdg: 0.48, parDel: 0.32, integral: true, nombre: 'Mencey GT', tipo: 'Estable y rápido', potencia: 290, traccion: 10.8, punta: 87, agarre: 17.8, giro: 1.62, derrape: 0.92, frenada: 16.8 },
  drago: { id: 'drago', masa: 1310, largo: 4.42, semi: 1.02, alto: 1.2, batalla: 2.7, cdg: 0.43, parDel: 0.3, integral: true, nombre: 'Drago', tipo: 'Hecho para saltar', potencia: 304, traccion: 11.6, punta: 90, agarre: 18.3, giro: 1.7, derrape: 1.0, frenada: 17.4 },
  siroco: { id: 'siroco', masa: 1280, largo: 4.06, semi: .977, alto: 1.308, batalla: 2.50, cdg: .46, parDel: .43, integral: true, nombre: 'Siroco RS', tipo: 'Tracción de montaña', potencia: 270, traccion: 11.6, punta: 81, agarre: 18.2, giro: 1.65, derrape: 1.07, frenada: 16.8 },
  nacar: { id: 'nacar', masa: 1355, largo: 4.44, semi: 1.045, alto: 1.191, batalla: 2.82, cdg: .41, parDel: 0, nombre: 'Nácar R', tipo: 'Gran turismo de propulsión', potencia: 325, traccion: 11.3, punta: 95, agarre: 18.9, giro: 1.71, derrape: 1.02, frenada: 18.2 },
  // Los que alargan la escala: por debajo, por el medio y por arriba
  pardela: { id: 'pardela', masa: 1190, largo: 4.06, semi: 0.913, alto: 1.24, batalla: 2.5, cdg: .47, parDel: 0, nombre: 'Pardela 24', tipo: 'Ligero y vivo', potencia: 214, traccion: 9.8, punta: 71, agarre: 16.2, giro: 1.60, derrape: 1.16, frenada: 14.7 },
  sabina: { id: 'sabina', masa: 1520, largo: 4.4, semi: 0.987, alto: 1.36, batalla: 2.78, cdg: .5, parDel: .4, integral: true, nombre: 'Sabina SW', tipo: 'Familiar con prisa', potencia: 256, traccion: 10.6, punta: 80, agarre: 17.2, giro: 1.58, derrape: 1.0, frenada: 16.0 },
  cardon: { id: 'cardon', masa: 1480, largo: 4.42, semi: 1.0, alto: 1.33, batalla: 2.8, cdg: .48, parDel: 0, nombre: 'Cardón DT', tipo: 'Berlina de circuito', potencia: 280, traccion: 11.0, punta: 84, agarre: 17.7, giro: 1.58, derrape: 1.04, frenada: 16.5 },
  hubara: { id: 'hubara', masa: 1390, largo: 4.44, semi: 1.015, alto: 1.2, batalla: 2.82, cdg: .46, parDel: 0, nombre: 'Hubara GTR', tipo: 'Capó largo, a fondo', potencia: 302, traccion: 10.6, punta: 90, agarre: 18.2, giro: 1.66, derrape: .94, frenada: 17.3 },
  garoe: { id: 'garoe', masa: 1340, largo: 4.36, semi: 1.009, alto: 1.13, batalla: 2.76, cdg: .42, parDel: .35, integral: true, nombre: 'Garoé', tipo: 'Hiperdeportivo', potencia: 334, traccion: 11.8, punta: 96, agarre: 19.0, giro: 1.70, derrape: .92, frenada: 18.4 },
  timanfaya: { id: 'timanfaya', masa: 1290, largo: 4.76, semi: 1.03, alto: 1.08, batalla: 2.94, cdg: .41, parDel: .3, integral: true, nombre: 'Timanfaya', tipo: 'Puro volcán', potencia: 356, traccion: 12.2, punta: 99, agarre: 19.3, giro: 1.74, derrape: .94, frenada: 18.8 },
  // Los veinte de la 0.61. Se dibujan en scripts/recursos/modelos2.mjs, y las medidas salen de allí
  lapa: { id: 'lapa', masa: 780, largo: 3.2, semi: .765, alto: 1.38, batalla: 1.98, cdg: .47, parDel: 0, nombre: 'Lapa 5', tipo: 'Pequeña y matona', potencia: 178, traccion: 8.6, punta: 61, agarre: 16, giro: 1.64, derrape: 1.1, frenada: 14.5 },
  burgao: { id: 'burgao', masa: 890, largo: 3.54, semi: .81, alto: 1.39, batalla: 2.32, cdg: .52, parDel: 1, nombre: 'Burgao 1.6', tipo: 'Utilitario con genio', potencia: 182, traccion: 8.4, punta: 67, agarre: 15.9, giro: 1.57, derrape: .92, frenada: 14.4 },
  majorero: { id: 'majorero', masa: 1520, largo: 4.56, semi: .925, alto: 1.35, batalla: 2.86, cdg: .55, parDel: 0, nombre: 'Majorero V8', tipo: 'Camioneta de calle', potencia: 220, traccion: 9.4, punta: 71, agarre: 15.3, giro: 1.52, derrape: 1.2, frenada: 14 },
  chinijo: { id: 'chinijo', masa: 760, largo: 3.32, semi: .762, alto: 1.17, batalla: 2.12, cdg: .43, parDel: 0, nombre: 'Chinijo K', tipo: 'Peso pluma', potencia: 199, traccion: 9.2, punta: 65, agarre: 17.1, giro: 1.67, derrape: 1.04, frenada: 15.7 },
  orchilla: { id: 'orchilla', masa: 1220, largo: 3.82, semi: .855, alto: 1.39, batalla: 2.48, cdg: .5, parDel: .47, integral: true, nombre: 'Orchilla 4x4', tipo: 'Leyenda de tramo', potencia: 227, traccion: 11.2, punta: 68, agarre: 16.6, giro: 1.6, derrape: 1.1, frenada: 15.1 },
  falua: { id: 'falua', masa: 1180, largo: 4.32, semi: .85, alto: 1.23, batalla: 2.56, cdg: .48, parDel: 0, nombre: 'Falúa 330', tipo: 'Clásico de línea larga', potencia: 225, traccion: 9.4, punta: 80, agarre: 16.1, giro: 1.56, derrape: 1.16, frenada: 14.6 },
  verode: { id: 'verode', masa: 1040, largo: 3.88, semi: .88, alto: 1.08, batalla: 2.38, cdg: .43, parDel: 0, nombre: 'Verode Spyder', tipo: 'Descapotable de curvas', potencia: 225, traccion: 9.8, punta: 72, agarre: 17.4, giro: 1.67, derrape: 1.14, frenada: 16.1 },
  tarajal: { id: 'tarajal', masa: 1390, largo: 4.16, semi: .945, alto: 1.38, batalla: 2.64, cdg: .49, parDel: 1, nombre: 'Tarajal R', tipo: 'Compacto rabioso', potencia: 220, traccion: 9.6, punta: 78, agarre: 17.5, giro: 1.64, derrape: .9, frenada: 16.4 },
  bimbache: { id: 'bimbache', masa: 1720, largo: 4.68, semi: .965, alto: 1.31, batalla: 2.84, cdg: .52, parDel: 0, nombre: 'Bimbache GTO', tipo: 'Músculo con pico', potencia: 261, traccion: 9.8, punta: 82, agarre: 16.1, giro: 1.56, derrape: 1.12, frenada: 15.2 },
  tenique: { id: 'tenique', masa: 1690, largo: 4.48, semi: .985, alto: 1.37, batalla: 2.86, cdg: .52, parDel: .42, integral: true, nombre: 'Tenique X', tipo: 'Cruzado de hombros', potencia: 264, traccion: 11.2, punta: 80, agarre: 17.2, giro: 1.59, derrape: 1, frenada: 16.3 },
  guayota: { id: 'guayota', masa: 1410, largo: 4.4, semi: .93, alto: 1.27, batalla: 2.6, cdg: .46, parDel: 0, nombre: 'Guayota Z', tipo: 'Rey del derrape', potencia: 258, traccion: 10.2, punta: 85, agarre: 17.3, giro: 1.67, derrape: 1.24, frenada: 16.5 },
  chacara: { id: 'chacara', masa: 1360, largo: 4.18, semi: .965, alto: 1.31, batalla: 2.4, cdg: .46, parDel: 0, nombre: 'Chácara Turbo', tipo: 'Turbo a la antigua', potencia: 261, traccion: 11.2, punta: 88, agarre: 17.8, giro: 1.64, derrape: 1.12, frenada: 17 },
  faycan: { id: 'faycan', masa: 1780, largo: 4.86, semi: .975, alto: 1.39, batalla: 2.96, cdg: .49, parDel: .3, integral: true, nombre: 'Faycán S', tipo: 'Berlina de cuatro trompetas', potencia: 278, traccion: 11, punta: 90, agarre: 17.4, giro: 1.6, derrape: .96, frenada: 16.9 },
  echeyde: { id: 'echeyde', masa: 1250, largo: 3.96, semi: .925, alto: 1.39, batalla: 2.54, cdg: .47, parDel: .48, integral: true, nombre: 'Echeyde WR', tipo: 'Puro tramo', potencia: 289, traccion: 12, punta: 81, agarre: 18.9, giro: 1.72, derrape: 1.1, frenada: 17.9 },
  magec: { id: 'magec', masa: 1590, largo: 4.4, semi: .97, alto: 1.28, batalla: 2.84, cdg: .43, parDel: .35, integral: true, nombre: 'Magec', tipo: 'Silencio y empuje', potencia: 298, traccion: 12.2, punta: 87, agarre: 18.3, giro: 1.66, derrape: .92, frenada: 17.6 },
  atlante: { id: 'atlante', masa: 1640, largo: 4.74, semi: 1, alto: 1.25, batalla: 2.94, cdg: .47, parDel: 0, nombre: 'Atlante V12', tipo: 'Gran turismo de doce cilindros', potencia: 291, traccion: 10.4, punta: 97, agarre: 18.1, giro: 1.65, derrape: 1.02, frenada: 17.6 },
  achaman: { id: 'achaman', masa: 1480, largo: 4.38, semi: 1.015, alto: 1.13, batalla: 2.62, cdg: .43, parDel: 0, nombre: 'Achamán', tipo: 'Cuña de póster', potencia: 298, traccion: 10.8, punta: 98, agarre: 18.4, giro: 1.64, derrape: 1.04, frenada: 17.4 },
  tindaya: { id: 'tindaya', masa: 1280, largo: 4.62, semi: 1.02, alto: 1.18, batalla: 2.78, cdg: .42, parDel: 0, nombre: 'Tindaya GT3', tipo: 'Coche de carreras', potencia: 301, traccion: 11.4, punta: 92, agarre: 19.7, giro: 1.73, derrape: .88, frenada: 19.4 },
  sirinoque: { id: 'sirinoque', masa: 1060, largo: 4.9, semi: 1.015, alto: 1.11, batalla: 3, cdg: .38, parDel: .25, integral: true, nombre: 'Sirinoque H', tipo: 'Prototipo de resistencia', potencia: 321, traccion: 12, punta: 97, agarre: 19.6, giro: 1.72, derrape: .84, frenada: 19.2 },
  tajogaite: { id: 'tajogaite', masa: 1080, largo: 4.56, semi: 1.01, alto: 1.1, batalla: 2.86, cdg: .39, parDel: 0, nombre: 'Tajogaite', tipo: 'Circuito con matrícula', potencia: 322, traccion: 11.8, punta: 98, agarre: 20, giro: 1.73, derrape: .9, frenada: 19.5 },
  // No se compran: el de la maestra, al reunir sus cinco piezas, y el que no se rompe, al terminarlo todo
  bencomo: { id: 'bencomo', masa: 1180, largo: 4.92, semi: .985, alto: 1.16, batalla: 2.84, cdg: .41, parDel: .3, integral: true, nombre: 'Bencomo', tipo: 'La obra de Guayarmina', potencia: 372, traccion: 12.7, punta: 102, agarre: 20.2, giro: 1.72, derrape: 1.02, frenada: 19.9 },
  tibicena: { id: 'tibicena', masa: 1240, largo: 4.78, semi: 1.01, alto: 1.11, batalla: 2.94, cdg: .38, parDel: .35, integral: true, entero: true, nombre: 'Tibicena', tipo: 'No se rompe', potencia: 420, traccion: 14, punta: 108, agarre: 20.8, giro: 1.72, derrape: .9, frenada: 20 },
};
export const MARCHAS = [0, 13, 23, 34, 46, 60, 90];
export const RPM_MAX = 8200;
const G = 9.81, ROCE_GIRO = .27;
// Lo que se suma al giro de la ficha en manos del jugador, y cuánto más a mucha velocidad, que es donde más se echaba en falta
export const VIVO = 1.09, VIVO_DEPRISA = .07;
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

export function crearCoche(idModelo, t, s, d) {
  const m = COCHES[idModelo], sal = localizarInicial(t, s, d);
  return {
    modelo: m, ...sal, vx: 0, vy: 0, vz: 0, giroVel: 0, vF: 0, vL: 0, vel: 0, angulo: 0,
    derrapando: false, enSuelo: true, nitro: .5, usandoNitro: false, nitroEspera: 0, nitroSeco: false, nitroSuelto: false, dano: crearDano(), marcha: 1, rpm: 1000, corte: 0,
    aLong: 0, aLat: 0, volante: 0, gas: 0, freno: 0, pisaba: true, reversa: false, mano: false, rebufo: 0, golpe: 0, golpeLado: 0, roce: 0, aterriza: 0, tAire: 0, alza: 0, vuela: 0, volteo: null /* mientras da vueltas (vuelco.js) */, trompo: 0 /* segundos girando sin mando tras un golpe en una esquina */, florX: 1e9, florZ: 0, flor: null, canto: null, ra: sal.rumbo,
    agua: 0, adherencia: 1, patina: 0, cargaDel: .5, apoyo: 1,
    mezcla: 0, directo: false, tFreno: 0, tClavado: 0, tSale: 0, nSale: 0, balanceo: 0, cabeceo: 0, hunde: 0, vb: 0, vc: 0, vh: 0, ruedas: crearRuedas(),
    tabla: null, /* tablero de atajo por el que rueda */ via: null, sv: 0, dv: 0, iv: 0, // atajo por el que va, y su posición dentro de él
    rueda: 0, alto: 0, campo: 0, gx: 0, gz: 0, perdido: false, caido: false, // en la ciudad: subido a la acera, cuesta, si está fuera del circuito y si ha caído al agua
  };
}

function localizarInicial(t, s, d) {
  const q = ((s % t.largo) + t.largo) % t.largo;
  const x = valor(t, 'x', q), z = valor(t, 'z', q), tx = valor(t, 'tx', q), tz = valor(t, 'tz', q);
  return { x: x - tz * d, z: z + tx * d, y: t.plano ? t.plano.altura(x - tz * d, z + tx * d) : alturaEn(t, q, d), rumbo: Math.atan2(tx, tz), s: q, d, i: Math.floor(q / t.paso) % t.n };
}

export function recolocar(c, t, s = c.s, d = 0) {
  // Mantiene la posición de carrera y la reserva de turbo, con la puesta a punto del garaje; resetea también suspensión y cambio.
  const { nitro, nitroSeco, nitroEspera, dano } = c;
  Object.assign(c, crearCoche(c.modelo.id, t, s, d), { nitro, nitroSeco, nitroEspera, dano, modelo: c.modelo });
}

const loc = {}, aux = {};

// Misma proyección de la carrocería al elegir vía y al resolver el muro.
// Una diferencia de centímetros aquí impediría cruzar la boca de un atajo.
function limite(c, via, i) {
  const m = c.modelo, cruzado = Math.abs(Math.sin(c.rumbo) * via.tz[i] - Math.cos(c.rumbo) * via.tx[i]);
  return via.ancho[i] / 2 - m.semi - (m.largo / 2 - m.semi) * cruzado;
}

// Un coche puede ir por la pista o por un atajo: vale cualquier punto que caiga dentro de uno de los dos.
// Deja en `loc` la posición en la vía que ocupa y devuelve esa vía.
function ubicar(c, t) {
  localizar(t, c.x, c.z, c.i, loc);
  if (Math.abs(loc.d) <= limite(c, t, loc.i)) { c.via = null; return t; }
  if (c.via) {
    const a = c.via; localizar(a, c.x, c.z, c.iv, aux);
    if (aux.i > 0 && aux.i < a.n - 1) { const fuera = Math.abs(aux.d) - limite(c, a, aux.i), pista = Math.abs(loc.d) - limite(c, t, loc.i); if (fuera <= 0 || aux.i > a.entra && aux.i < a.sale || fuera < pista) { Object.assign(loc, aux); return a; } }
    c.via = null; return t;
  }
  for (const a of t.atajos) {
    let ds = loc.s - a.de; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo;
    if (ds < -10 || ds > a.sm[a.n - 1] - a.de + 10) continue;
    localizar(a, c.x, c.z, -1, aux);
    if (aux.i > 0 && aux.i < a.n - 1 && Math.abs(aux.d) <= limite(c, a, aux.i)) { c.via = a; Object.assign(loc, aux); return a; }
  }
  return t;
}

// --- La ciudad: es macizo lo que de verdad lo es y, en carrera, también las barreras que cierran el circuito ---
const cuesta = {}, delante = {}, detras = {}, calle = {}, rampa = {};
// Quien va por el tablero de un atajo rueda por él; quien pasa por debajo, por la calle
const tablero = (t, x, z, y) => t.plano.altos.sobre(x, z, y), pisoEn = (t, x, z, c) => { const q = c?.tabla && t.plano.altos.en(x, z); return q ? q.y : t.plano.altura(x, z) + (rampaEn(t, x, z, rampa)?.h || 0); };
const cuestaEn = (t, x, z, g, c) => { const q = c?.tabla && t.plano.altos.en(x, z); if (q) { g.x = q.gx; g.z = q.gz; return; } t.plano.gradiente(x, z, g); if (rampaEn(t, x, z, rampa)) { g.x += rampa.x; g.z += rampa.z; } };
const NADA = [];
// Lo que cuesta un golpe y cuánto gira el morro en ese instante. Sin tope, la imagen daba un latigazo
const pierde = vn => Math.max(.6, 1 - Math.max(0, vn - 2) * .02), endereza = (dif, vn, tope = .035) => acotar(dif * (.06 + vn * .03), -tope, tope);
// Lo que hace un golpe serio contra algo que no se mueve: si da con una esquina del morro, la cola se va; de frente y deprisa, la cola se levanta; de lado, vuelca
function embestir(c, vn, nx, nz, x, z, bajo = false) {
  const m = c.modelo, s = Math.sin(c.rumbo), q = Math.cos(c.rumbo), frente = Math.abs(nx * s + nz * q); if (c.volteo) { if (vn > 5) volcar(c, nz * -vn * .12, (x * nz - z * nx) * -vn * .10, nx * vn * .12, vn * .05); return; }
  const palanca = x * nz - z * nx, k2 = (m.largo ** 2 + 4 * m.semi ** 2) / 12, w = palanca * vn / (k2 + palanca * palanca); // giro que da el golpe por no ir centrado
  if (Math.abs(w) > 1.2 && vn > 9) { c.giroVel = acotar(c.giroVel - w * .8, -4.2, 4.2); c.trompo = Math.max(c.trompo, Math.min(.7, (vn - 8) * .05)); }
  if (frente < .5 && vn > 14.5) rodar(c, -nx, -nz, Math.min(6, (vn - 8) * .42), Math.min(2.6, .6 + vn * .08)); else if (frente > .72 && vn > (bajo ? 14 : 19)) rodar(c, -nx, -nz, bajo ? Math.min(6.5, vn * .20) : Math.min(2.3, (vn - 11) * .13), bajo ? 1.5 + vn * .10 : .7);
}
function muros(c, P, t) {
  const m = c.modelo, a = c.volteo ? .5 : m.largo / 2 - m.semi, alto = c.tabla && Math.abs(c.y - P.altura(c.x, c.z)) > 2.2;
  for (const k of [1, -1, 0]) {
    const sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo), px = c.x + sn * a * k, pz = c.z + co * a * k, unas = P.cerca(px, pz) || NADA, otras = t.cerca && t.cerca(px, pz) || NADA, n = unas.length + otras.length;
    for (let q = 0; q < n; q++) {
      const b = q < unas.length ? unas[q] : otras[q - unas.length]; if (b.top !== undefined && c.y + c.gx * sn * a * k + c.gz * co * a * k > P.altura(px, pz) + b.top - .42) continue; // por encima de la rampa se pasa
      if (b.tab ? c.y + m.alto < b.ya || c.y > b.yb - .3 : alto) continue; // un puente no estorba a quien pasa por debajo, ni la calle a quien va por arriba
      const dx = px - b.x, dz = pz - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, qx = acotar(lx, -b.hx, b.hx), qz = acotar(lz, -b.hz, b.hz); let ux = lx - qx, uz = lz - qz, pen; if (b.suelto) continue; const dist = Math.sqrt(ux * ux + uz * uz);
      if (dist > 1e-6) { if (dist >= m.semi) continue; ux /= dist; uz /= dist; pen = m.semi - dist; } else if (b.hx - Math.abs(lx) < b.hz - Math.abs(lz)) { ux = Math.sign(lx) || 1; uz = 0; pen = b.hx - Math.abs(lx) + m.semi; } else { ux = 0; uz = Math.sign(lz) || 1; pen = b.hz - Math.abs(lz) + m.semi; }
      const nx = ux * b.c + uz * b.s, nz = -ux * b.s + uz * b.c, vn = -(c.vx * nx + c.vz * nz), lado = -nx * co + nz * sn > 0 ? -1 : 1; c.x += nx * pen; c.z += nz * pen; c.golpeLado = lado; c.roce = 1; if (vn <= 0) break;
      if (b.blanda ? b.poste && estrellarse(c, vn, nx, nz) : (b.coche || b.arbol) && estrellarse(c, vn, nx, nz)) { /* de los demás se encarga danar */ }
      if (b.blanda && vn > b.blanda) { b.suelto = true; break; } // un banco o un poste de la luz: de aquí en adelante lo lleva destruccion.js
      if ((b.coche ? vn > 2.6 : b.arbol && vn > 9) && P.empujados) { b.suelto = true; P.empujados.push({ b, c, nx, nz, v: vn, x: px - nx * m.semi, z: pz - nz * m.semi }); c.vx += nx * vn * .42; c.vz += nz * vn * .42; c.golpe = Math.max(c.golpe, vn * .6); danar(c, vn * .55, px - nx * m.semi, pz - nz * m.semi, nx, nz); break; } // un aparcado no es un muro, y un árbol tampoco si se va deprisa: se lo lleva por delante
      if (vn > 6 && P.paredes && q < unas.length && !b.arbol && b.top === undefined) P.paredes.push({ c, x: px - nx * m.semi, z: pz - nz * m.semi, nx, nz, v: vn, casa: !!b.frente });
      const rebote = 1 + .22 / (1 + vn * .06), roza = pierde(vn); c.vx += nx * vn * rebote; c.vz += nz * vn * rebote; if (vn > 1.2) { c.vx *= roza; c.vz *= roza; c.golpe = Math.max(c.golpe, vn); danar(c, vn, px - nx * m.semi, pz - nz * m.semi, nx, nz, 1, Math.max(b.hx, b.hz) < .7 ? 'poste' : 'muro'); sacudir(c, nx * vn * .7, nz * vn * .7); }
      if (vn > 7) embestir(c, vn, nx, nz, px - nx * m.semi - c.x, pz - nz * m.semi - c.z, !!b.roca);
      // El morro resbala por la pared hacia el lado que ya llevaba, para que nadie se quede clavado
      const ta = sn * nz - co * nx >= 0 ? 1 : -1, dif = envolver(Math.atan2(nz * ta, -nx * ta) - c.rumbo); if (Math.abs(dif) < 1.5) c.rumbo += endereza(dif, vn);
      if (vn > 5) { c.derrapando = false; c.giroVel *= .5; } c.vb += lado * Math.min(.95, vn * .045); break;
    }
  }
}
// Por dónde va: la calle del circuito o uno de sus atajos. El circuito está cerrado, así que no hay otra; si algo lo echa fuera, no avanza
const cabe = (v, l, m) => Math.abs(l.d) <= v.ancho[l.i] / 2 + m;
function seguirRuta(c, t) {
  if (c.via) {
    const a = c.via; localizar(a, c.x, c.z, c.iv, aux); if (aux.i > 0 && aux.i < a.n - 1 && cabe(a, aux, 5)) {
      const s = valor(a, 'sm', aux.s); let fuera = true;
      if (aux.i <= a.entra || aux.i >= a.sale) { localizar(t, c.x, c.z, indiceDe(t, s), loc); fuera = Math.abs(loc.d) - t.ancho[loc.i] / 2 > Math.abs(aux.d) - a.ancho[aux.i] / 2; }
      if (fuera) { c.iv = aux.i; c.sv = aux.s; c.dv = aux.d; c.s = ((s % t.largo) + t.largo) % t.largo; c.i = indiceDe(t, c.s); c.d = a.lado * 60 + aux.d; c.perdido = false; return; }
    }
    c.via = null; c.i = indiceDe(t, valor(a, 'sm', aux.s));
  }
  localizar(t, c.x, c.z, c.i, loc); let salto = Math.abs(loc.i - c.i); salto = Math.min(salto, t.n - salto);
  if (salto < 40 && cabe(t, loc, 1)) { c.i = loc.i; c.s = loc.s; c.d = loc.d; c.perdido = false; return; }
  for (const a of t.atajos) {
    let ds = c.s - a.de; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo; if (ds < -12 || ds > a.sm[a.n - 1] - a.de + 12) continue;
    localizar(a, c.x, c.z, -1, aux); if (aux.i > a.entra - 4 && aux.i < a.sale + 4 && cabe(a, aux, 2)) { c.via = a; c.iv = aux.i; c.sv = aux.s; c.dv = aux.d; return; }
  }
  if (salto < 40 && cabe(t, loc, 9)) { c.i = loc.i; c.s = loc.s; c.d = loc.d; c.perdido = false; } else c.perdido = true;
}

// Qué pisa cada rueda: el terreno en su sitio, el bordillo si está subida a él y el grano de la calzada, que va con la distancia recorrida
let quien = null, viaR = null, pista = null; const RIZO = [0, .37, 0, .37];
function pisoRueda(x, z) {
  const c = quien, sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo), ox = sn * z + co * x, oz = co * z - sn * x; let alza;
  if (pista.plano) { const P = pista.plano, q = c.tabla ? 1 : P.en(c.x + ox, c.z + oz); alza = pisoEn(pista, c.x + ox, c.z + oz, c) + (q === 2 || q === 3 ? .15 : 0) - c.y - c.gx * ox - c.gz * oz; }
  else { const s = c.via ? c.sv : c.s, d = c.via ? c.dv : c.d, tx = valor(viaR, 'tx', s), tz = valor(viaR, 'tz', s), pe = valor(viaR, 'pend', s), ba = Math.tan(valor(viaR, 'peralte', s)), ds = ox * tx + oz * tz, dd = oz * tx - ox * tz; alza = alturaEn(viaR, s + ds, d + dd) - c.y - pe * ds - ba * dd; }
  const r = c.rueda + z + RIZO[x > 0 ? 0 : 1] * 9, rizo = (Math.sin(r * .9) * Math.sin(r * .41) + .3 * Math.sin(r * 2.1)) * (1 - .8 * suave(18, 50, c.vel)); // deprisa se notaría como un temblor
  return alza + (viaR.tierra ? .033 : .004 + .034 * c.campo) * rizo;
}
function suspension(c, dt, via, t, firme) { quien = c; viaR = via; pista = t; pasarRuedas(c, dt, pisoRueda, !firme); }

// Elipse de adherencia por eje. Al pedir aceleración o frenada queda menos
// fuerza lateral. El reparto de carga cambia al frenar y al acelerar.
function neumaticos(c, demanda, vel, firme) {
  const m = c.modelo;
  if (!c.enSuelo) { c.patina = 0; return { avance: 0, lateral: 0 }; }
  const apoyo = c.adherencia * Math.sqrt(c.apoyo);
  const acelera = demanda >= 0, reparto = acelera ? m.parDel : .67;
  const eje = c.cargaDel, uso = Math.abs(demanda);
  const max = apoyo * (acelera ? 21 : m.frenada * 1.06);
  const fd = Math.min(uso * reparto, max * eje), ft = Math.min(uso * (1 - reparto), max * (1 - eje));
  c.patina = Math.max(0, uso - fd - ft) / Math.max(1, uso);
  // Margen del control de estabilidad y del ABS en frenada combinada.
  const reserva = x => Math.sqrt(Math.max(0, 1 - .78 * x * x));
  const libre = eje * reserva(fd / (max * eje)) + (1 - eje) * reserva(ft / (max * (1 - eje)));
  const aero = Math.min(5, vel * vel * .0011);
  return { avance: Math.sign(demanda) * (fd + ft), lateral: (m.agarre + aero) * apoyo * libre * (firme ? c.ruedas.agarre : Math.max(1, c.ruedas.agarre)) }; // a quien juega, el reparto de peso nunca le quita giro
}

// Muros, y por dónde va: lo mismo rodando que dando vueltas. Devuelve la vía en la que ha quedado, con su sitio en `loc`
function toparse(c, dt, t, firme) {
  const plano = t.plano, m = c.modelo;
  c.golpe = 0; c.roce = Math.max(0, c.roce - dt * 6); const T = plano ? t : ubicar(c, t), lim = plano ? Infinity : limite(c, T, loc.i);
  if (plano) { muros(c, plano, t); if (!t.paseo) seguirRuta(c, t); }
  else if (Math.abs(loc.d) > lim) {
    const lado = Math.sign(loc.d), nx = -T.tz[loc.i] * lado, nz = T.tx[loc.i] * lado, exceso = Math.abs(loc.d) - lim;
    c.x -= nx * exceso; c.z -= nz * exceso; loc.d = lado * lim;
    const vn = c.vx * nx + c.vz * nz;
    if (vn > 0) {
      const rebote = 1 + .26 / (1 + vn * .055);
      c.vx -= nx * vn * rebote; c.vz -= nz * vn * rebote;
      const roza = pierde(vn);
      if (vn > 1.2) { c.vx *= roza; c.vz *= roza; c.golpe = vn; c.golpeLado = lado; if (vn > 7) embestir(c, vn, -nx, -nz, Math.sin(c.rumbo) * (m.largo / 2 - m.semi) * (Math.sin(c.rumbo) * nx + Math.cos(c.rumbo) * nz > 0 ? 1 : -1) + nx * m.semi, Math.cos(c.rumbo) * (m.largo / 2 - m.semi) * (Math.sin(c.rumbo) * nx + Math.cos(c.rumbo) * nz > 0 ? 1 : -1) + nz * m.semi); const p = (m.largo / 2 - m.semi) * (Math.sin(c.rumbo) * nx + Math.cos(c.rumbo) * nz > 0 ? 1 : -1); danar(c, vn, c.x + Math.sin(c.rumbo) * p + nx * m.semi, c.z + Math.cos(c.rumbo) * p + nz * m.semi, -nx, -nz, 1, 'muro'); sacudir(c, -nx * vn * .7, -nz * vn * .7); }
      c.roce = 1; c.golpeLado = lado;
      // Endereza el morro hacia la marcha para que el muro nunca atrape al coche.
      const recto = Math.atan2(T.tx[loc.i], T.tz[loc.i]), dif = envolver(recto - c.rumbo);
      if (Math.abs(dif) < 1.5) c.rumbo += endereza(dif, vn + 1.4, firme ? 1 : .035);
      if (vn > 5) { c.derrapando = false; c.giroVel *= .5; }
      c.vb += lado * Math.min(.95, vn * .045);
    }
  }
  if (plano) { /* ya está puesto */ } else if (T === t) { c.i = loc.i; c.s = loc.s; c.d = loc.d; } else { // en el atajo, `s` es el metro equivalente del circuito y `d` queda fuera de la pista
    c.iv = loc.i; c.sv = loc.s; c.dv = loc.d; const s = valor(T, 'sm', loc.s); c.s = ((s % t.largo) + t.largo) % t.largo; c.i = Math.floor(c.s / t.paso) % t.n; c.d = T.lado * 60 + loc.d;
  }
  return T;
}

// Mientras da vueltas nadie lo conduce: solo pesa, golpea y resbala (vuelco.js)
function revolcar(c, dt, t) {
  const m = c.modelo, plano = t.plano; c.gas = c.freno = c.volante = 0; c.cabeceo = c.balanceo = 0; c.mano = c.reversa = c.usandoNitro = c.derrapando = false; c.mezcla = c.trompo = c.tClavado = c.tSale = 0; c.flor = null;
  if (plano) { c.tabla = tablero(t, c.x, c.z, c.y)?.A || null; cuestaEn(t, c.x, c.z, cuesta, c); c.gx = cuesta.x; c.gz = cuesta.z; } const T = toparse(c, dt, t, false);
  if (!plano) { if (T === t) { c.i = loc.i; c.s = loc.s; c.d = loc.d; } else { c.iv = loc.i; c.sv = loc.s; c.dv = loc.d; const s = valor(T, 'sm', loc.s); c.s = ((s % t.largo) + t.largo) % t.largo; c.i = Math.floor(c.s / t.paso) % t.n; c.d = T.lado * 60 + loc.d; } const pe = valor(T, 'pend', loc.s), ba = Math.tan(valor(T, 'peralte', loc.s)), tx = valor(T, 'tx', loc.s), tz = valor(T, 'tz', loc.s); c.gx = pe * tx + ba * tz; c.gz = pe * tz - ba * tx; }
  else { const q = c.tabla ? 1 : plano.en(c.x, c.z); c.caido = !q; c.campo += ((q === 4 ? 1 : 0) - c.campo) * Math.min(1, dt * 8); c.alto = q === 2 || q === 3 ? 1 : 0; }
  const suelo = plano ? pisoEn(t, c.x, c.z, c) + c.alto * .15 : alturaEn(T, loc.s, loc.d); c.aterriza = 0; c.enSuelo = false; if (c.vuela > 0) c.vuela -= dt;
  voltear(c, dt, suelo, c.gx, c.gz, (v, lx, ly, lz) => { if (v < 3 || c.volteo.t - c.volteo.golpe < .14) return; c.volteo.golpe = c.volteo.t; if (c.golpe < v) { c.golpe = v; c.golpeLado = lx > 0 ? -1 : 1; } c.aterriza = Math.max(c.aterriza, v); aplastar(c, v, lx, ly, lz); });
  c.roce = c.volteo?.toca ? 1 : c.roce; const R = c.ruedas; for (let i = 0; i < 4; i++) { R.sube[i] += (-.07 - R.sube[i]) * Math.min(1, dt * 9); R.carga[i] = 0; } c.hunde *= Math.exp(-6 * dt);
  c.vF = c.vx * Math.sin(c.rumbo) + c.vz * Math.cos(c.rumbo); c.vL = -c.vx * Math.cos(c.rumbo) + c.vz * Math.sin(c.rumbo); c.vel = hipo(c.vx, c.vz); c.angulo = 0; c.aLong *= .97; c.aLat *= .97; c.rpm += (1200 - c.rpm) * Math.min(1, 3 * dt); c.marcha = Math.max(1, Math.min(c.marcha, 3)); c.golpeLado ||= 1;
}

// mandos: gas 0..1, freno 0..1, giro -1..1 (derecha positivo), mano, nitro
export function avanzarCoche(c, mandos, dt, t, bloqueado = false) {
  if (c.volteo) { revolcar(c, dt, t); return; } const loco = c.trompo > 0 ? Math.min(1, c.trompo * 4) : 0; if (loco) c.trompo -= dt;
  const m = c.modelo, via = c.via || t, sVia = c.via ? c.sv : c.s, iVia = c.via ? c.iv : c.i, tierra = c.via && c.via.tierra ? 1 : 0;
  const roto = c.dano.roto > 0, gas = bloqueado || roto ? 0 : acotar(mandos.gas || 0, 0, 1), freno = bloqueado ? 1 : roto ? .45 : acotar(mandos.freno || 0, 0, 1); // roto: sin motor, se para solo
  const mano = !bloqueado && !!mandos.mano;
  // La marcha atrás se pide: frenar y seguir pisando solo para el coche. Hay que soltar y volver a pisar ya parado, así que nadie sale hacia atrás por llegar con el pie en el freno
  const pisa = (mandos.freno || 0) > .05; if (!pisa) c.reversa = false; else if (!c.pisaba && !bloqueado && c.vel < 1.6) c.reversa = true; c.pisaba = pisa;
  c.gas = bloqueado && !roto ? acotar(mandos.gas || 0, 0, 1) : gas; c.freno = freno; c.mano = mano;
  // El joystick manda casi al momento, también en las correcciones pequeñas: solo se quita el temblor del pulgar.
  // Las teclas son todo o nada y necesitan un recorrido, algo más largo cuanto más rápido. `firme`: los rivales, que ya corrigen solos
  const rapido = suave(16, 62, c.vel), pide = acotar(mandos.giro || 0, -1, 1), volante = mandos.firme ? pide : Math.sign(pide) * Math.abs(pide) ** (1 + .12 * rapido * (1 - c.mezcla));
  const pulgar = 20 + 40 * suave(.03, .3, Math.abs(volante - c.volante));
  const respuesta = mandos.firme ? Math.abs(pide) > Math.abs(c.volante) ? 7 : 11 : Math.abs(volante) > Math.abs(c.volante) ? (mandos.directo ? pulgar : 9 - 2.6 * rapido) : (mandos.directo || c.directo ? pulgar : 17 - 4 * rapido);
  c.directo = !!mandos.directo || c.directo && !pide; // al soltar el joystick se endereza igual de rápido que gira
  // Al cambiar de lado con el teclado se atraviesa el centro con la
  // velocidad de retorno. El recorrido hacia fuera sigue siendo progresivo.
  const cruzaCentro = !mandos.firme && !mandos.directo && volante * c.volante < 0;
  const tasa = cruzaCentro ? 21 - 5 * rapido : respuesta;
  c.volante += (volante - c.volante) * Math.min(1, tasa * dt);

  const sen = Math.sin(c.rumbo), cos = Math.cos(c.rumbo);
  let vF = c.vx * sen + c.vz * cos, vL = -c.vx * cos + c.vz * sen;
  const vel = hipo(vF, vL), psi0 = vel > .5 ? Math.atan2(c.vx, c.vz) : c.rumbo;
  const vF0 = vF, dVia = c.via ? c.dv : c.d;
  const plano = t.plano; if (plano) c.tabla = tablero(t, c.x, c.z, c.y)?.A || null; if (plano) leerCalle(c, t, vel); else leerFirme(c, via, iVia, sVia, dVia, vel);
  const tx = valor(via, 'tx', sVia), tz = valor(via, 'tz', sVia);
  const alFrente = sen * tx + cos * tz, aDerecha = cos * tx - sen * tz;
  const pe = valor(via, 'pend', sVia), ba = Math.tan(valor(via, 'peralte', sVia));
  let pendiente = pe * alFrente - ba * aDerecha, caida = pe * aDerecha + ba * alFrente;
  let cambio = (valor(via, 'pend', sVia + 3) - valor(via, 'pend', sVia - 3)) / 6;
  if (plano) {
    cuestaEn(t, c.x, c.z, cuesta, c); if (c.tabla) { cuestaEn(t, c.x + sen * 3, c.z + cos * 3, delante, c); cuestaEn(t, c.x - sen * 3, c.z - cos * 3, detras, c); } else { plano.gradiente(c.x + sen * 3, c.z + cos * 3, delante); plano.gradiente(c.x - sen * 3, c.z - cos * 3, detras); } c.gx = cuesta.x; c.gz = cuesta.z;
    pendiente = cuesta.x * sen + cuesta.z * cos; caida = cuesta.x * cos - cuesta.z * sen; cambio = ((delante.x - detras.x) * sen + (delante.z - detras.z) * cos) / 6;
  }
  c.apoyo = c.enSuelo ? acotar(1 + cambio * vel * vel / G, .62, 1.32) : 0;

  c.nitroEspera = Math.max(0, c.nitroEspera - dt);
  c.usandoNitro = prende(c, !!mandos.nitro && !roto) && c.enSuelo && !bloqueado && vF > 4 && gas > 0;
  if (c.usandoNitro) gastar(c, dt);
  const empuje = c.usandoNitro ? 1 + .75 * (m.empuje || 1) : 1;

  // Motor, freno y resistencias
  const marcha = c.marcha, tope = MARCHAS[c.marcha];
  if (vF > tope * .985 && c.marcha < 6) { c.marcha++; c.corte = .11; }
  else if (c.marcha > 1 && vF < MARCHAS[c.marcha - 1] * .8) c.marcha--;
  if (c.marcha !== marcha && c.marcha < marcha) c.corte = 0;
  c.corte = Math.max(0, c.corte - dt);
  const resist = m.potencia / m.punta ** 3 * (1 - .22 * c.rebufo);
  let a = 0;
  if (c.enSuelo) {
    if (gas > 0 && vF > -1) a += gas * Math.min(m.traccion + (c.usandoNitro ? 4.5 * (m.empuje || 1) : 0), m.potencia * empuje * merma(c) / Math.max(vF, 5)) * (c.corte > 0 ? .25 : 1);
    if (freno > 0) {
      if (vF > .6) a -= freno * m.frenada;
      else if (!bloqueado && !roto && c.reversa) a -= freno * 5.5 * (vF > -13 ? 1 : 0);
    }
    if (gas > 0 && vF <= -1) a += gas * m.frenada;
    if (mano && vF > 1) a -= 4.2;
    if (!gas && !freno && Math.abs(vF) > .1) a -= Math.sign(vF) * 1.5;
  }
  const fuerzas = neumaticos(c, a, vel, mandos.firme), viveza = mandos.firme ? 1 : (m.giro || 1) * (VIVO + VIVO_DEPRISA * rapido);
  a = fuerzas.avance - resist * vF * Math.abs(vF);
  // Girar más de lo que da el agarre se puede siempre, pero cuesta velocidad: frenar antes de la curva sigue saliendo a cuenta
  if (viveza > 1 && c.enSuelo && vF > 8) a -= Math.max(0, Math.abs(c.aLat) - fuerzas.lateral) * ROCE_GIRO;
  if (c.enSuelo) {
    a -= G * pendiente;
    a -= Math.sign(vF) * (tierra * .85 + c.alto * 1.1 + c.campo * (1.5 + .0017 * vel * vel) + c.agua * .00024 * vel * vel);
    // El peralte empuja al interior y la pendiente tira cuesta abajo.
    vL += G * caida * dt;
  }
  vF += a * dt;
  if (bloqueado) vF = vL = 0;
  if (!gas && !freno && Math.abs(vF) < .05) vF = 0;
  if (freno > .05 && !c.reversa && !gas && c.enSuelo && vF < .6 && vF > -9) vF = vF < 0 ? Math.min(0, vF + freno * m.frenada * dt) : 0; // parado se queda, también en cuesta

  // Entrada y salida del derrape. ang: positivo si el morro apunta a la derecha de la trayectoria.
  let ang = vel > 3 && vF > 0 ? envolver(psi0 - c.rumbo) : 0;
  const curva = Math.abs(c.volante);
  // El derrape se busca: volante a fondo y freno mantenido un momento. Frenar girando un poco solo frena; antes cruzaba el coche sin querer
  c.tFreno = freno > .5 && curva > .92 && vF > 15 && vF < 48 && !mandos.firme && !mandos.asistido && c.enSuelo ? c.tFreno + dt : 0;
  if (!c.derrapando && c.enSuelo && vF > 13 && ((mano && curva > .18) || c.tFreno > .35 || Math.abs(ang) > (mandos.firme ? .2 : .32))) {
    c.derrapando = true; c.ladoDerrape = Math.sign(Math.abs(ang) > .2 ? ang : c.volante); c.tDerrape = 0;
  }
  if (c.derrapando) {
    c.tDerrape += dt;
    // Acaba al enderezarse. Con el volante suelto, el jugador no tiene que esperar a que esté recto del todo
    if (vF < 8 || (!mano && c.tDerrape > .35 && Math.abs(ang) < (!mandos.firme && curva < .12 ? .16 : .09))) c.derrapando = false;
  }

  // Entre agarrar y derrapar se pasa poco a poco, tanto al entrar como al salir
  c.mezcla = acotar(c.mezcla + (c.derrapando ? dt * (mano || mandos.firme ? 6 : 3) : -dt * (mandos.firme ? 20 : 3)), 0, 1); const mz = c.mezcla * c.mezcla * (3 - 2 * c.mezcla);
  // Agarre lateral: el neumático trabaja con algo de deslizamiento, que crece con la fuerza, hasta su límite.
  const total = fuerzas.lateral * viveza * (viveza > 1 ? 1 + .24 * freno : 1); // y frenando se gira casi igual: es cuando más falta hace
  let agarre = total * 1.12 * (1 - mz) + mz * total / Math.sqrt(viveza) * (.74 + .52 * Math.min(Math.abs(ang), .8)) * m.derrape * (mano ? .82 : 1);
  if (loco) agarre *= 1 - .62 * loco; // recién golpeado en una esquina, gira sobre sí mismo y las gomas solo resbalan
  // Cada fotograma el giro del morro convierte parte del avance en velocidad lateral; esto la corrige.
  const quita = acotar(mandos.firme ? -vL : -vL * (1 - Math.exp(-dt * (36 + 50 * c.mezcla))), -agarre * dt, agarre * dt);
  vL += quita;
  c.aLat += (quita / dt - c.aLat) * Math.min(1, 9 * dt);

  c.vx = vF * sen - vL * cos; c.vz = vF * cos + vL * sen;
  const vel1 = hipo(vF, vL), psi1 = vel1 > .5 ? Math.atan2(c.vx, c.vz) : c.rumbo;

  // Guiñada (derecha positiva)
  let objetivo;
  const dPsi = -envolver(psi1 - psi0) / dt;
  if (!c.enSuelo) {
    c.giroVel *= Math.exp(-dt * .55);
  } else {
    let cruza = 0; if (mz > 0) { // cruzado: el volante pide un ángulo, menor cuanto más rápido
      const lado = c.ladoDerrape, meta = c.volante * lado, corre = 1 - .38 * suave(28, 62, vel);
      // Al jugador el ángulo se lo da entero el volante: suelto pide cero, así que el coche se endereza solo y nunca se queda cruzado
      const beta = lado * (mandos.firme ? meta > 0 ? .3 + .44 * meta * (gas > .2 ? 1 : .8) : Math.max(0, .2 + .7 * meta) : meta > 0 ? .64 * meta ** 1.2 * (gas > .2 ? 1 : .84) : 0) * (mano ? 1.12 : 1) * corre;
      cruza = acotar(dPsi + (beta - ang) * (mandos.firme ? 3.6 : Math.abs(beta) < Math.abs(ang) ? 4.6 : 3.4), -2.1, 2.1);
    }
    const apoyoGiro = Math.max(0, total / (mandos.firme ? c.ruedas.agarre : Math.max(1, c.ruedas.agarre)) * .98 + G * caida * Math.sign(c.volante * vF));
    const limite = Math.min(Math.abs(vF) * .40 / m.batalla, apoyoGiro / Math.max(Math.abs(vF), 1), mandos.firme ? 1.9 : 2.1);
    objetivo = c.volante * limite * Math.sign(vF || 1);
    // Si aún hay deslizamiento, el coche tiende a alinearse con su trayectoria.
    objetivo -= ang * 2.2 * (1 - mz);
    if (mandos.ayuda && !mz && vF > 6) { // acompaña la curva y endereza con el volante suelto
      const libre = plano && (t.paseo || c.perdido), Ca = libre ? plano.calleEn(c.x, c.z, calle) : null, sg = Ca && Ca.tx * sen + Ca.tz * cos < 0 ? -1 : 1, enCalle = !libre || Ca && Ca.dist < Ca.calle.w / 2 + 1;
      const dif = Ca ? envolver(Math.atan2(Ca.tx * sg, Ca.tz * sg) - c.rumbo) : envolver(Math.atan2(via.tx[iVia], via.tz[iVia]) - c.rumbo), suelto = 1 - Math.min(1, curva * 1.6);
      if (enCalle && Math.abs(dif) < (libre ? .5 : .9)) objetivo += mandos.ayuda * (acotar((libre ? 0 : via.curva[iVia]) * vF, -limite, limite) * (.25 + .5 * suelto) - dif * 1.5 * suelto);
    }
    objetivo += (cruza - objetivo) * mz; c.giroVel += (objetivo - c.giroVel) * Math.min(1, (mandos.firme ? 10 : 33 - 3 * rapido) * dt * 2.64 / m.batalla * (1 - .985 * loco)); if (loco) c.giroVel *= Math.exp(-.9 * dt);
  }
  c.rumbo -= c.giroVel * dt;
  // Clavado de frente contra algo con el pie a fondo: recula un poco y se endereza solo, sin tener que buscar la marcha atrás. Si vuelve a clavarse enseguida, recula más
  const auto = !!(mandos.firme || mandos.rival);
  c.tClavado = !auto && !roto && gas > .3 && c.vel < 4.5 && c.roce > .5 && !bloqueado ? c.tClavado + dt : Math.max(0, c.tClavado - dt * .5); c.tSale = Math.max(-5, c.tSale - dt);
  if (c.tClavado > .5 && c.tSale <= 0) { c.nSale = c.tSale > -4 ? Math.min(4, c.nSale + 1) : 1; c.tSale = .35 + .25 * c.nSale; c.tClavado = 0; }
  if (c.tSale > 0 && !auto) {
    const Ca = plano && (t.paseo || c.perdido) ? plano.calleEn(c.x, c.z, calle) : null; let meta;
    if (Ca) meta = Math.atan2(Ca.tx, Ca.tz) + (Ca.tx * sen + Ca.tz * cos < 0 ? Math.PI : 0);
    else { const V = c.via || t, k = (c.via ? c.iv : c.i) + Math.round(14 / V.paso), q = c.via ? Math.min(V.n - 1, k) : k % V.n; meta = Math.atan2(V.x[q] - c.x, V.z[q] - c.z); } // al centro de la calle, un poco más adelante
    const dif = envolver(meta - c.rumbo), va = -5.5; c.rumbo += acotar(dif, -2.6 * dt, 2.6 * dt); c.vx = sen * va; c.vz = cos * va; c.giroVel = 0;
  }

  // Traslación y suelo
  c.x += c.vx * dt; c.z += c.vz * dt;
  const T = toparse(c, dt, t, auto);

  if (plano) { // el bordillo se sube con un bote
    c.tabla = tablero(t, c.x, c.z, c.y)?.A || null; const sn = Math.sin(c.rumbo) * 1.3, co = Math.cos(c.rumbo) * 1.3, q0 = c.tabla ? 1 : plano.en(c.x + sn, c.z + co), q1 = c.tabla ? 1 : plano.en(c.x - sn, c.z - co), alza = q => q === 2 || q === 3 ? .5 : 0, sube = alza(q0) + alza(q1), blando = (q0 === 4 ? .5 : q0 === 5 ? .2 : 0) + (q1 === 4 ? .5 : q1 === 5 ? .2 : 0); c.campo += (blando - c.campo) * Math.min(1, dt * 8); c.caido = !q0 && !q1;
    if (c.enSuelo && Math.abs(vL) > 13 && (Math.abs(sube - c.alto) > .45 || c.campo > .7 && Math.abs(vL) > 17)) { const l = Math.sign(vL); rodar(c, -Math.cos(c.rumbo) * l, Math.sin(c.rumbo) * l, 2.4 + Math.abs(vL) * .12, 1.6 + Math.abs(vL) * .06); c.vx *= .86; c.vz *= .86; } // de lado contra un bordillo, o por el campo: se traba y vuelca
    if (Math.abs(sube - c.alto) > .45 && vel1 > 5 && c.enSuelo) c.vh += .15 * Math.sign(sube - c.alto); c.alto += acotar(sube - c.alto, -dt * 9, dt * 9);
  }
  const suelo = plano ? pisoEn(t, c.x, c.z, c) + c.alto * .15 : alturaEn(T, loc.s, loc.d), dh = (suelo - c.y) / dt;
  const balistica = c.y + (c.vy - .5 * G * dt) * dt;
  c.aterriza = 0;
  if (c.enSuelo ? plano && c.y - suelo > .22 || vel1 > 24 && cambio * vel1 * vel1 < -G && balistica > suelo : balistica > suelo) {
    c.enSuelo = false; c.y = balistica; c.vy -= G * dt; c.tAire += dt; c.alza = Math.max(c.alza, c.y - suelo); if (c.tAire > VUELO.t || c.alza > VUELO.alto) c.vuela = VUELO.queda;
  } else {
    if (!c.enSuelo) {
      // Velocidad de impacto relativa a la rampa y no al nivel del mar.
      const subida = pendiente * vF - caida * vL;
      c.aterriza = Math.max(0, subida - c.vy); c.vy = subida; if (c.aterriza > VUELO.suelo) estrellarse(c, c.aterriza, -Math.sin(c.rumbo), -Math.cos(c.rumbo));
    } else c.vy = acotar(dh, -vel1 * .25, vel1 * .25);
    c.y = suelo; c.enSuelo = true; c.tAire = c.alza = 0; if (c.vuela > 0) c.vuela -= dt;
  }

  // Magnitudes para cámara, sonido y marcador
  c.vF = c.vx * Math.sin(c.rumbo) + c.vz * Math.cos(c.rumbo);
  c.vL = -c.vx * Math.cos(c.rumbo) + c.vz * Math.sin(c.rumbo);
  c.vel = hipo(c.vx, c.vz);
  c.angulo = c.vel > 3 && c.vF > 0 ? envolver(Math.atan2(c.vx, c.vz) - c.rumbo) : 0;
  c.aLong += ((c.vF - vF0) / dt - c.aLong) * Math.min(1, 8 * dt);
  c.rueda += vel1 * dt; suspension(c, dt, T, t, auto);
  const base = MARCHAS[c.marcha - 1] * .62, frac = acotar((Math.abs(c.vF) - base) / (MARCHAS[c.marcha] - base), 0, 1.04);
  const rpm = bloqueado ? 1100 + c.gas * 5200 : 1000 + frac * (RPM_MAX - 1000) + (c.derrapando ? 500 : 0);
  c.rpm += (Math.min(RPM_MAX, rpm) - c.rpm) * Math.min(1, 13 * dt);
}

// Lo que le hace a un coche un golpe serio de otro: lo cambia de velocidad en `dv` hacia (nx, nz). En una esquina gira como una peonza; de lado vuelca; de frente se le levanta la cola
function sufrir(c, nx, nz, dv, w, vn, traia) {
  const s = Math.sin(c.rumbo), q = Math.cos(c.rumbo), lado = Math.abs(-nx * q + nz * s), largo = nx * s + nz * q;
  if (c.volteo) { volcar(c, nz * dv * .3, 0, -nx * dv * .3, dv * .1); return; }
  if (Math.abs(w) > 1.4) c.trompo = Math.max(c.trompo, Math.min(c.esJugador ? .45 : .95, .10 * Math.abs(w) + (vn - 6) * .035)); // quien juega recupera el mando antes
  if (dv * lado > 9.4) rodar(c, nx, nz, Math.min(6.5, (dv * lado - 5.2) * .55), Math.min(3.4, .8 + dv * .15)); // las ruedas se traban y el techo sigue
  else if (dv > 15 && largo < -.7 && traia > 9) rodar(c, -nx, -nz, Math.min(2.6, (dv - 9) * .14), Math.min(2.4, dv * .07));
}

// Cápsulas orientadas. El contacto más cercano entre los dos segmentos da un
// único impulso incluso cuando los coches se rozan de lado por ambos ejes.
export function chocar(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, A = a.modelo, B = b.modelo;
  if (dx * dx + dz * dz > 25 || a.fuera && b.fuera || a.y + A.alto < b.y || b.y + B.alto < a.y) return 0;
  const ax = Math.sin(a.rumbo), az = Math.cos(a.rumbo), bx = Math.sin(b.rumbo), bz = Math.cos(b.rumbo);
  const la = A.largo / 2 - A.semi, lb = B.largo / 2 - B.semi;
  const u = ax * dx + az * dz, v = bx * dx + bz * dz, cos = ax * bx + az * bz;
  const det = 1 - cos * cos;
  let p = acotar(det > .002 ? (u - cos * v) / det : u * .5, -la, la);
  const q = acotar(p * cos - v, -lb, lb);
  p = acotar(u + q * cos, -la, la);
  let nx = dx + bx * q - ax * p, nz = dz + bz * q - az * p;
  const dist = hipo(nx, nz), pen = A.semi + B.semi - dist;
  if (pen <= 0) return 0;
  if (dist > 1e-5) { nx /= dist; nz /= dist; }
  else {
    const lado = Math.sign(-az * dx + ax * dz) || 1;
    nx = -az * lado; nz = ax * lado;
  }
  const ia = 1 / A.masa, ib = 1 / B.masa, inv = ia + ib;
  a.x -= nx * pen * ia / inv; a.z -= nz * pen * ia / inv;
  b.x += nx * pen * ib / inv; b.z += nz * pen * ib / inv;

  // Velocidades en el punto de contacto, incluyendo la rotación de cada chasis.
  const x = p * ax + nx * A.semi, z = p * az + nz * A.semi;
  const y = q * bx - nx * B.semi, w = q * bz - nz * B.semi;
  const vx = a.vx - b.vx - a.giroVel * z + b.giroVel * w;
  const vz = a.vz - b.vz + a.giroVel * x - b.giroVel * y;
  const vn = vx * nx + vz * nz;
  if (vn <= 0) return 0;
  const iiA = 12 * ia / (A.largo ** 2 + 4 * A.semi ** 2);
  const iiB = 12 * ib / (B.largo ** 2 + 4 * B.semi ** 2);
  const ra = x * nz - z * nx, rb = y * nz - w * nx;
  const ta = x * nx + z * nz, tb = y * nx + w * nz;
  const j = vn * (1 + .18 / (1 + Math.max(0, vn - 10) * .12)) / // cuanto más fuerte, más se queda en la chapa y menos rebota
    (inv + ra * ra * iiA + rb * rb * iiB);
  const vaA = a.vx * nx + a.vz * nz, vaB = -(b.vx * nx + b.vz * nz), rozamiento = .24 - .08 * Math.max(a.agua, b.agua);
  const jt = acotar((vz * nx - vx * nz - j * (ra * ta * iiA + rb * tb * iiB)) /
    (inv + ta * ta * iiA + tb * tb * iiB), -j * rozamiento, j * rozamiento);
  const jx = j * nx - jt * nz, jz = j * nz + jt * nx;
  const masa = 2 * B.masa / (A.masa + B.masa), X = a.x + x, Z = a.z + z; danar(a, vn * masa, X, Z, -nx, -nz, .8); danar(b, vn * (2 - masa), X, Z, nx, nz, .8);
  a.vx -= jx * ia; a.vz -= jz * ia; b.vx += jx * ib; b.vz += jz * ib;
  if (vn > 2) { sacudir(a, -jx * ia, -jz * ia); sacudir(b, jx * ib, jz * ib); }
  // Un toque en una esquina de la cola deja las ruedas de atrás sin agarre: el coche se cruza más de lo que da el golpe por sí solo. Al del jugador no: que te saquen de la carrera de un toque no tiene gracia
  const cola = (c, r, e, l, w) => { const g = !c.esJugador && vn > 7 && e < -l * .8 && Math.abs(r) > .25 ? 1.9 : 1; return acotar(w * g, -4.5, 4.5); };
  const tope = vn > 7 ? 5 : 2.6, wa = cola(a, ra, p, la, (ra * j + ta * jt) * iiA), wb = cola(b, rb, q, lb, (rb * j + tb * jt) * iiB); if (!a.volteo) a.giroVel = acotar(a.giroVel - wa, -tope, tope); if (!b.volteo) b.giroVel = acotar(b.giroVel + wb, -tope, tope);
  if (vn > 6) { sufrir(a, -nx, -nz, j * ia, wa, vn, vaA); sufrir(b, nx, nz, j * ib, wb, vn, vaB); }
  return vn;
}
