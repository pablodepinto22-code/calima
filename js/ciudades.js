// Las seis ciudades de la isla, una por banda. Cada una tiene su sitio, su trazado y sus calles. Todo es inventado. Solo datos, sin gráficos.
// Los cruces se nombran columna,fila dentro de su ciudad. Fuera de aquí llevan además el sitio de la ciudad: la columna suma TRAMA por cada una.
import { suave } from './ruido.js';

export const TRAMA = 10;
const T = Math.PI, gira = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
// nx, nz: manzanas. calle, avenida: anchos; comba: cuánto se curvan. avH, avV: filas y columnas que son avenidas.
// sin: calles que no existen, así que se juntan dos manzanas. abiertas: plazas, parques y naves grandes.
// salidas: por dónde sigue la calle fuera de la ciudad. orla: fondo de la última fila de casas a cada lado (n, e, s, o); muelle: ese lado da al mar.
// base(u, v): dónde cae cada punto de la cuadrícula. alto(x, z): relieve. llega: hasta cuántos metros se nota en el monte de alrededor.
const FICHAS = {
  // Rascacielos a cordel: avenidas rectas y anchas
  torres: {
    nombre: 'Las Torres', x: -40, z: -110, nx: 5, nz: 5, calle: 15.2, avenida: 20, comba: .2, avH: [2], avV: [3], llega: 230,
    sin: { h: ['0,4'], v: [] }, abiertas: { '2,2': 'plaza', '0,3': 'parque' }, salidas: { '3,0': [0, -1], '3,5': [0, 1], '0,2': [-1, 0], '5,2': [1, 0] }, orla: { n: .5, e: .5, s: .5, o: .5 },
    base(u, v) { const x = (u - 2.5) * 114, z = (v - 2.5) * 102; return [this.x + x + 5 * Math.sin(z / 88 + 1.1), this.z + z + 5 * Math.sin(x / 101 + .5)]; },
    alto: (x, z) => 11 + 9 * suave(180, -420, z) + 1.7 * Math.sin(x / 61 + .6) * Math.sin(z / 73) + 6 * Math.exp(-((x - 20) ** 2 + (z + 170) ** 2) / 24000),
  },
  // Puerto alargado: naves, grúas y el mar al sur
  darsena: {
    nombre: 'La Dársena', x: 870, z: 436, nx: 6, nz: 3, calle: 15.6, avenida: 19, comba: .5, avH: [1], avV: [3], muelle: true, llega: 210,
    sin: { h: [], v: ['2,0'] }, abiertas: { '1,0': 'nave', '5,2': 'plaza' }, salidas: { '3,0': [0, -1], '6,1': [1, 0], '0,1': [-1, 0] }, orla: { n: .5, e: .5, s: .28, o: .5 },
    base(u, v) { const x = (u - 3) * 120, z = (v - 3) * 100; return [this.x + x + 9 * Math.sin(z / 70 + .4), this.z + z + 16 * Math.cos(x / 230) - 12 + (1 - v / 3) * 9 * Math.sin(x / 90)]; },
    alto: (x, z) => 5.6 + 6 * suave(330, 110, z) + suave(400, 300, z) * 1.1 * Math.sin(x / 57) * Math.sin(z / 49),
  },
  // Casas de colores por una ladera, con calles que nunca van rectas
  riscos: {
    nombre: 'Los Riscos', x: -1190, z: 60, nx: 5, nz: 4, calle: 12.4, avenida: 15.6, comba: 1.3, avH: [], avV: [2], llega: 240,
    sin: { h: [], v: ['1,3'] }, abiertas: { '4,3': 'plaza' }, salidas: { '2,0': [0, -1], '5,2': [1, 0], '0,2': [-1, 0] }, orla: { n: .5, e: .5, s: .45, o: .5 },
    base(u, v) { const a = (u - 2.5) * 98, b = (v - 2) * 92, [x, z] = gira(a + 19 * Math.sin(T * (v * .92 + u * .34) + .4), b + 17 * Math.sin(T * (u * .86 - v * .3) + 1.1), .16); return [this.x + x, this.z + z]; },
    alto: (x, z) => 10 + 45 * suave(340, -250, z) + 1.1 * Math.sin(z / 27 + x / 90) + 3 * Math.sin(x / 83),
  },
  // Media luna de piedra negra alrededor de un cráter con su cono en medio
  picon: {
    nombre: 'El Picón', x: 440, z: -990, nx: 6, nz: 3, calle: 14, avenida: 18, comba: .3, avH: [2], avV: [3], llega: 230,
    sin: { h: [], v: [] }, abiertas: { '0,1': 'nave', '4,2': 'nave' }, salidas: { '3,3': [0, 1], '0,2': [-.6, 0], '6,2': [.6, 0] }, orla: { n: .15, e: .4, s: .5, o: .4 },
    base(u, v) { const a = 1.53 - (u - 3) * .60, R = 122 + v * 92; return [this.x + Math.cos(a) * R, this.z + Math.sin(a) * R]; },
    alto(x, z) { const r = Math.hypot(x - this.x, z - this.z); return 32 + 13 * suave(140, 440, r) + 52 * Math.max(0, 1 - r / 98) ** 1.25 - 22 * Math.max(0, 1 - r / 24) ** .7; },
  },
  // Pueblo de montaña a lo largo de un valle en S, entre pinos y niebla
  brezal: {
    nombre: 'El Brezal', x: -760, z: -1390, nx: 6, nz: 3, calle: 12.6, avenida: 15.2, comba: 1, avH: [1], avV: [], llega: 260,
    sin: { h: [], v: ['3,0'] }, abiertas: { '2,0': 'plaza', '5,2': 'parque' }, salidas: { '0,1': [-1, 0], '6,1': [1, 0], '3,3': [0, 1] }, orla: { n: .5, e: .45, s: .5, o: .45 },
    base(u, v) { const k = .86, w = u - 3, x = w * 100, z = 42 * Math.sin(w * k), d = 42 * k / 100 * Math.cos(w * k), l = Math.hypot(1, d), n = (v - 1.5) * 88; return [this.x + x - d / l * n, this.z + z + n / l]; },
    alto(x, z) { return 124 + 7 * Math.sin((x - this.x) / 105 + .5) - (z - this.z) * .035 + 2.2 * Math.sin(z / 41 + x / 120); },
  },
  // Hormigón y hangares: manzanas enormes en diagonal, junto a la pista de aterrizaje
  hangares: {
    nombre: 'Los Hangares', x: 1830, z: -350, nx: 4, nz: 4, calle: 16.4, avenida: 21, comba: .15, avH: [2], avV: [2], llega: 230,
    sin: { h: [], v: [] }, abiertas: { '1,2': 'nave', '3,0': 'nave', '2,2': 'plaza' }, salidas: { '0,2': [-1, 0], '2,0': [0, -1], '2,4': [0, 1] }, orla: { n: .4, e: .4, s: .4, o: .4 },
    base(u, v) { const [x, z] = gira((u - 2) * 134 + (v - 2) * 44, (v - 2) * 112, -.2); return [this.x + x, this.z + z]; },
    alto: (x, z) => 17 + 1.5 * Math.sin(x / 90) * Math.sin(z / 77) + 3 * suave(-100, -600, z),
  },
};
export const CIUDADES = Object.entries(FICHAS).map(([id, F], k) => Object.assign(F, { id, k, i0: k * TRAMA }));
export const CIUDAD = FICHAS;
/** Ciudad de un cruce o de una manzana, por su columna global */
export const ciudadDeColumna = i => CIUDADES[Math.floor(i / TRAMA)];
/** Nombre global de un cruce de una ciudad: 'torres:3,0' → '3,0' más lo que suma su sitio */
export const global = n => { const [c, p] = n.split(':'), [i, j] = p.split(',').map(Number); return FICHAS[c].i0 + i + ',' + j; };

// Los atajos de ciudad suben: por un andamio, por una azotea, por un puente… celdas: manzanas que atraviesa, en fila.
// forma: v, de fila a fila; h, de columna a columna. h: metros que sube. salto: el tablero acaba en un canto que hace volar. tipo: de qué está hecho
const P = (ciudad, nombre, tipo, forma, celdas, h, salto = false) => ({ ciudad, nombre, tipo, forma, celdas, h, salto });
export const PASOS = {
  cristal: P('torres', 'Salto de Cristal', 'pasarela', 'v', ['3,1', '3,2'], 6.4, true),
  reloj: P('torres', 'Azotea del Reloj', 'azotea', 'v', ['1,2', '1,3'], 6.6),
  obra: P('torres', 'La Obra Alta', 'obra', 'h', ['1,0', '2,0'], 7),
  espejos: P('torres', 'Andamio de los Espejos', 'andamio', 'v', ['4,2', '4,3'], 6.2),
  estanco: P('torres', 'Salto del Estanco', 'andamio', 'h', ['2,4', '3,4'], 5.6, true),
  contenedores: P('darsena', 'Los Contenedores', 'contenedores', 'h', ['0,1', '1,1'], 5.4, true),
  lonja: P('darsena', 'Azotea de la Lonja', 'azotea', 'v', ['3,1', '3,2'], 6),
  cinta: P('darsena', 'Cinta del Carbón', 'pasarela', 'h', ['4,0', '5,0'], 6.4),
  varadero: P('darsena', 'Salto del Varadero', 'andamio', 'h', ['1,2', '2,2'], 5.4, true),
  flores: P('riscos', 'Tejados de las Flores', 'azotea', 'v', ['1,1', '1,2'], 5.6),
  mirador: P('riscos', 'Andamio del Mirador', 'andamio', 'h', ['2,0', '3,0'], 5.8),
  acueducto: P('riscos', 'El Acueducto', 'piedra', 'v', ['3,1', '3,2'], 6, true),
  tapia: P('riscos', 'Azoteas de la Tapia', 'azotea', 'h', ['2,3', '3,3'], 5.4),
  horno: P('picon', 'Pasarela del Horno', 'pasarela', 'v', ['1,0', '1,1'], 5.4),
  fragua: P('picon', 'Tejado de la Fragua', 'azotea', 'h', ['3,1', '4,1'], 6.6, true),
  ceniza: P('picon', 'Andamio de la Ceniza', 'andamio', 'v', ['4,0'], 5),
  colada: P('picon', 'Puente de la Colada', 'piedra', 'h', ['1,2', '2,2'], 6.6),
  campanario: P('brezal', 'Puente del Campanario', 'madera', 'h', ['0,0', '1,0'], 5.6),
  aserradero: P('brezal', 'Rampa del Aserradero', 'madera', 'v', ['4,0', '4,1'], 5.4, true),
  lagar: P('brezal', 'Tejado del Lagar', 'azotea', 'h', ['1,1', '2,1'], 5.6),
  secadero: P('brezal', 'El Secadero', 'andamio', 'h', ['3,2', '4,2'], 5.4),
  terminal: P('hangares', 'Azotea de la Terminal', 'azotea', 'h', ['1,1', '2,1'], 7),
  hangar: P('hangares', 'Salto del Hangar', 'obra', 'v', ['0,1', '0,2'], 6.6, true),
  radar: P('hangares', 'Pasarela del Radar', 'pasarela', 'v', ['3,1', '3,2'], 6.6),
  carga: P('hangares', 'Muelle de Carga', 'contenedores', 'h', ['1,3', '2,3'], 5.6, true),
};
