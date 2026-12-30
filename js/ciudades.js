// Las seis ciudades de la isla, una por banda. Cada una tiene su sitio, su trazado y sus calles. Todo es inventado. Solo datos, sin gráficos.
// Los cruces se nombran columna,fila dentro de su ciudad. Fuera de aquí llevan además el sitio de la ciudad: la columna suma TRAMA por cada una.
import { suave } from './ruido.js';
import { hipo } from './hipo.js';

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
    alto(x, z) { const r = hipo(x - this.x, z - this.z); return 32 + 13 * suave(140, 440, r) + 52 * Math.max(0, 1 - r / 98) ** 1.25 - 22 * Math.max(0, 1 - r / 24) ** .7; },
  },
  // Pueblo de montaña a lo largo de un valle en S, entre pinos y niebla
  brezal: {
    nombre: 'El Brezal', x: -760, z: -1390, nx: 6, nz: 3, calle: 12.6, avenida: 15.2, comba: 1, avH: [1], avV: [], llega: 260,
    sin: { h: [], v: ['3,0'] }, abiertas: { '2,0': 'plaza', '5,2': 'parque' }, salidas: { '0,1': [-1, 0], '6,1': [1, 0], '3,3': [0, 1] }, orla: { n: .5, e: .45, s: .5, o: .45 },
    base(u, v) { const k = .86, w = u - 3, x = w * 100, z = 42 * Math.sin(w * k), d = 42 * k / 100 * Math.cos(w * k), l = hipo(1, d), n = (v - 1.5) * 88; return [this.x + x - d / l * n, this.z + z + n / l]; },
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

// Los atajos de ciudad: unos suben por encima de la calle y otros pasan por debajo. No hay dos iguales: cada uno cruza un sitio distinto.
// celdas: manzanas que atraviesa, en fila. forma: v, de fila a fila; h, de columna a columna. sitio: qué es, y cómo se dibuja (altos-malla.js).
// perfil: «dónde:metros» sobre la calle, o por debajo si es negativo. Dónde: % de lo que mide, o x, la calle que cruza, y x-12, doce metros antes.
// salto: alguna de sus bajadas hace volar al coche
const SALTOS = 'cristal obra cinta varadero acueducto fragua colada campanario aserradero'.split(' ');
const P = (ciudad, nombre, sitio, forma, celdas, perfil) => ({ ciudad, nombre, sitio, forma, celdas, perfil });

export const PASOS = {
  cristal: P('torres', 'Tubo de Cristal', 'cristal', 'v', ['3,1', '3,2'], '0:0 26:5.4 x-13:5.6 x:5.8 x+13:6.6 72:7.6 78:6.2 100:0'),
  reloj: P('torres', 'La Maquinaria del Reloj', 'reloj', 'v', ['1,2', '1,3'], '0:0 17:4 25:4.1 x-12:6.2 x+11:7 70:7.6 100:0'),
  obra: P('torres', 'La Obra Alta', 'obra', 'h', ['1,0', '2,0'], '0:0 17:4.2 24:4.2 x-12:6 x+11:6 69:9.4 74:9.4 79:7.6 100:0'),
  espejos: P('torres', 'Estación Espejos', 'metro', 'v', ['4,2', '4,3'], '0:0 32:-6 x:-6.1 66:-5.7 100:0'),
  estanco: P('torres', 'Estación Estanco', 'metroviejo', 'h', ['2,4', '3,4'], '0:0 11:-1.9 17:-2 36:-6 x:-6.2 63:-6 78:-2.9 84:-2.8 100:0'),
  contenedores: P('darsena', 'Los Contenedores', 'contenedores', 'h', ['0,1', '1,1'], '0:0 14:3 21:2.5 34:5.7 x:5.8 64:5.8 74:3 84:4.4 100:0'),
  lonja: P('darsena', 'Mercado de la Lonja', 'mercado', 'v', ['3,1', '3,2'], '0:0 24:4.6 32:4.6 x-11:6 x+11:6 72:4.4 80:4.2 100:0'),
  cinta: P('darsena', 'Cinta del Carbón', 'cinta', 'h', ['4,0', '5,0'], '0:0 x-11:5.8 x+11:6.6 68:9.4 74:9.2 100:0'),
  varadero: P('darsena', 'El Barco del Varadero', 'barco', 'h', ['1,2', '2,2'], '0:0 9:-1.8 16:-1.9 x-11:5.6 x+11:5.8 70:6.8 76:5.6 100:0'),
  flores: P('riscos', 'Patios de las Flores', 'patios', 'v', ['1,1', '1,2'], '0:0 18:3.6 27:2.8 x-10:5.8 x+10:6 70:4.6 78:5 100:0'),
  mirador: P('riscos', 'Aparcamiento del Mirador', 'aparcamiento', 'h', ['2,0', '3,0'], '0:0 13:2.8 19:2.8 x-10:5.8 x+10:6 64:9 76:8.6 100:0'),
  acueducto: P('riscos', 'El Acueducto', 'acueducto', 'v', ['3,1', '3,2'], '0:0 18:4.6 33:7.4 40:7.4 46:6 x-10:5.8 x+10:5.8 100:0'),
  tapia: P('riscos', 'Azoteas de la Tapia', 'azoteas', 'h', ['2,3', '3,3'], '0:0 18:4.4 27:3 38:5.8 x-10:5.7 x+10:5.9 76:5.4 100:0'),
  horno: P('picon', 'El Tubo de Lava', 'lava', 'v', ['1,0', '1,1'], '0:0 32:-6.2 x:-6.3 68:-5.8 100:0'),
  fragua: P('picon', 'La Fragua', 'fragua', 'h', ['3,1', '4,1'], '0:0 13:4.2 22:3 35:7.6 x-10:6.4 x+10:6.6 64:8.4 72:5.2 84:2.6 90:2.4 100:0'),
  ceniza: P('picon', 'Tolva de la Ceniza', 'tolva', 'v', ['4,0'], '0:0 14:.35 47:4 53:4 86:.35 100:0'),
  colada: P('picon', 'Los Tres Puentes', 'puentes', 'h', ['1,2', '2,2'], '0:0 9:4.6 17:2 27:7 36:3.6 x-10:6 x+10:6 62:9.4 72:4 78:3 88:5.4 100:0'),
  campanario: P('brezal', 'Bajo el Campanario', 'campanario', 'h', ['0,0', '1,0'], '0:0 17:4.2 25:3.6 x-10:5.8 x+10:6 70:8.4 76:7.2 100:0'),
  aserradero: P('brezal', 'Canal del Aserradero', 'aserradero', 'v', ['4,0', '4,1'], '0:0 x-10:5.7 x+10:5.9 68:6 100:0'),
  lagar: P('brezal', 'La Bodega del Lagar', 'bodega', 'h', ['1,1', '2,1'], '0:0 32:-6 x:-6.1 66:-5.8 100:0'),
  secadero: P('brezal', 'El Secadero', 'secadero', 'h', ['3,2', '4,2'], '0:0 13:3 20:2 34:5.6 x-10:5.8 x+10:5.9 68:7.8 82:3.4 100:0'),
  terminal: P('hangares', 'La Terminal', 'terminal', 'h', ['1,1', '2,1'], '0:0 22:6.2 x:6.4 60:6.6 71:8.8 77:8.8 100:0'),
  hangar: P('hangares', 'El Avión de Carga', 'avion', 'v', ['0,1', '0,2'], '0:0 18:3.4 24:3.4 x-13:6.2 x+13:6.6 68:7.8 74:6.6 100:0'),
  radar: P('hangares', 'Estación Radar', 'metroalto', 'v', ['3,1', '3,2'], '0:0 24:6.2 x:7.2 76:6.2 100:0'),
  carga: P('hangares', 'Túnel de Equipajes', 'equipajes', 'h', ['1,3', '2,3'], '0:0 13:-2.6 19:-2.5 36:-6.2 x:-6.2 60:-6 72:-4.4 80:-4.2 100:0'),
};
for (const id of SALTOS) PASOS[id].salto = true;
