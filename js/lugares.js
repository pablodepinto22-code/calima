// Los sitios de la isla y cómo se entra en cada uno: siempre conduciendo, y cada clase con su propia maniobra. Solo reglas, sin pantalla.
import { MODOS } from './carrera.js';
import { abierta, BANDAS, FINALISIMA, dueloListo, dueno, polvoListo, prueba, tenienteDe, retoDe, terminada, ZONAS_MAPA } from './conquista.js';
import { alcance } from './primeros.js';
import { PELDANOS } from './escalera.js';
import { bosquejo } from './trazado.js';
import { hipo } from './hipo.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v)), kmh = c => c.vel * 3.6;
// Qué hay que hacer en cada prueba. pide: lo que se le dice a quien conduce. hecho(c, q, m): cuánto avanza por segundo; Infinity, de golpe.
// q: dónde está el coche respecto al sitio. a: metros a lo largo de la calle; l: metros a un lado; r: distancia; cruza: ha pasado la raya en este paso
export const GESTOS = {
  parrilla: { pide: 'Párate en la parrilla', hecho: (c, q) => Math.abs(q.a) < 6 && Math.abs(q.l) < 7 && c.vel < 2.5 ? 1.3 : -2 },
  semaforo: { pide: 'Frena en la raya y sal a fondo', hecho: (c, q, m) => { const en = Math.abs(q.a) < 8 && Math.abs(q.l) < 8; if (!en) return -2; if (m.f < .6) return c.vel < 2.5 ? 1.2 : -.5; return m.gas > .8 ? Infinity : 0; } },
  radar: { pide: 'Pasa bajo el radar a más de 90 km/h', hecho: (c, q) => q.cruza && kmh(c) >= 90 ? Infinity : 0 },
  arco: { pide: 'Cruza el arco', hecho: (c, q) => q.cruza ? Infinity : 0 },
  derrape: { pide: 'Derrapa delante de la banda', hecho: (c, q) => q.r < 30 && c.derrapando && c.vel > 6 && Math.abs(c.angulo) > .1 ? 2.6 : 0 },
  barrera: { pide: 'Llévate la barrera por delante', hecho: (c, q) => q.cruza && c.vel > 7 ? Infinity : 0 },
  toque: { pide: 'Dale un toque a su coche', hecho: (c, q) => q.suyo < 5.8 && c.vel > .6 ? Infinity : 0 },
  lado: { pide: 'Párate a su lado', hecho: (c, q) => Math.min(q.suyo, q.r) < 8.5 && c.vel < 3 ? 1.3 : -2 },
  hilo: { pide: 'Cruza el hilo', hecho: (c, q) => q.cruza ? Infinity : 0 },
  cruzado: { pide: 'Atraviesa el coche y corta la calle', hecho: (c, q) => q.r < 11 && c.vel < 3 && q.torcido > .55 ? 1.4 : -1 },
  foso: { pide: 'Párate dentro', hecho: (c, q) => Math.abs(q.a) < 5 && Math.abs(q.l) < 5 && c.vel < 2.5 ? 1.8 : -2 },
  tunel: { pide: 'Pasa despacio bajo las luces', hecho: (c, q) => q.cruza && kmh(c) < 50 ? Infinity : 0 },
  corro: { pide: 'Para en la puerta. Con gas y freno a la vez te abren antes', hecho: (c, q, m) => q.r < 10 && c.vel < 9 && m.quema ? 1.6 : q.r < 10 && c.derrapando ? 1.4 : q.r < 10 && c.vel < 2.5 ? .6 : -.6 },
  rampa: { pide: 'Sube al ferri sin frenar', hecho: (c, q) => q.cruza && kmh(c) > 40 ? Infinity : 0 },
  escaparate: { pide: 'Para delante del escaparate', hecho: (c, q) => Math.abs(q.a) < 7 && Math.abs(q.l) < 8 && c.vel < 2.5 ? 1.5 : -2 },
  surtidor: { pide: 'Pasa despacio junto al surtidor', hecho: (c, q) => Math.abs(q.a) < 8 && Math.abs(q.l) < 7 && kmh(c) < 60 ? 2.4 : 0 },
};
const DE_MODO = { circuito: 'parrilla', crono: 'semaforo', radares: 'radar', puertas: 'arco', eliminacion: 'derrape', tropel: 'barrera', caza: 'toque', travesia: 'lado', duelo: 'hilo' };

// Las tiendas y demás. x, z: por dónde cae; se coloca en la calle más cercana. vende: qué se cambia dentro
export const TIENDAS = {
  taller: { nombre: 'Taller de Candelaria', corto: 'Taller', x: -1180, z: 40, color: '#ff6a2b', gesto: 'foso', quien: 'candelaria', saludo: ['Súbelo al elevador, a ver qué tripas trae.', 'Pasa. Y no toques esa llave del doce.'] },
  taller2: { nombre: 'Taller de Las Torres', corto: 'Taller', x: 180, z: -180, color: '#ff6a2b', gesto: 'foso', quien: 'candelaria' },
  taller3: { nombre: 'Taller del Brezal', corto: 'Taller', x: -640, z: -1330, color: '#ff6a2b', gesto: 'foso', quien: 'candelaria' },
  taller4: { nombre: 'Taller de Los Hangares', corto: 'Taller', x: 1980, z: -480, color: '#ff6a2b', gesto: 'foso', quien: 'candelaria' },
  pintura: { nombre: 'Pinturas Buganvilla', corto: 'Pintura', x: -1330, z: 150, color: '#ff4f93', gesto: 'foso', quien: 'yaiza', de: 'risco' },
  ruedas: { nombre: 'Llantas Rueda Loca', corto: 'Llantas', x: 600, z: -820, color: '#ff8a1e', gesto: 'foso', quien: 'tino', de: 'picon' },
  luces: { nombre: 'Neones Marina', corto: 'Luces', x: 80, z: -20, color: '#2fb4ff', gesto: 'tunel', quien: 'nira', de: 'alisios' },
  piezas: { nombre: 'Chapa y Viento', corto: 'Piezas', x: 700, z: 420, color: '#8fdc5a', gesto: 'foso', quien: 'guaci' },
  coches: { nombre: 'La Explanada', corto: 'Coches', x: -150, z: 60, color: '#ffc21a', gesto: 'escaparate', quien: 'guaci' },
  equipo: { nombre: 'Bar El Rebufo', corto: 'Equipo', x: -1060, z: -60, color: '#3fe6d2', gesto: 'corro', quien: 'guaci' },
  emisora: { nombre: 'Radio Rebufo', corto: 'Ajustes', x: 40, z: -260, color: '#b592ff', gesto: 'foso', quien: 'guaci' },
  ferri: { nombre: 'Ferri de Calima', corto: 'Otras islas', x: 1000, z: 540, color: '#e9f2ff', gesto: 'rampa', quien: 'doramas', de: 'bajamar' },
  escuela: { nombre: 'Escuela de Candelaria', corto: 'Escuela', x: -960, z: 60, color: '#f6e58a', gesto: 'arco', quien: 'candelaria' },
  gasolina1: { nombre: 'Gasolinera La Última Gota', corto: 'Gasolina', x: -620, z: 20, color: '#f0605a', gesto: 'surtidor' },
  gasolina2: { nombre: 'Gasolinera del Muelle', corto: 'Gasolina', x: 460, z: 330, color: '#f0605a', gesto: 'surtidor' },
  gasolina3: { nombre: 'Gasolinera del Norte', corto: 'Gasolina', x: -1010, z: -1390, color: '#f0605a', gesto: 'surtidor' },
  gasolina5: { nombre: 'Gasolinera del Cráter', corto: 'Gasolina', x: 280, z: -960, color: '#f0605a', gesto: 'surtidor' },
  gasolina4: { nombre: 'Gasolinera del Aeródromo', corto: 'Gasolina', x: 1560, z: -300, color: '#f0605a', gesto: 'surtidor' },
};
export const HECHA = '#3fe6d2', ALARMA = '#ff4a5f', CUMBRE = '#ff6a5a';
const lejos = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;

/** Todos los sitios a los que se puede ir ahora: { id, clase, gesto, x, z, rumbo, nombre, color, lado } */
export function sitiosDe(P, e) {
  const L = [];
  for (const [id, T] of Object.entries(TIENDAS)) { // en el carril derecho de su calle, y nunca en un cruce ni pegada a otra
    let q = P.calleLejos(T.x, T.z, {}); for (let n = 1; (q.calle.callejon || q.calle.medio || q.calle.tierra) && n < 9; n++) q = P.calleLejos(T.x + Math.cos(n * 2.4) * n * 16, T.z + Math.sin(n * 2.4) * n * 16, {}); /* en un callejón, bajo un atajo o en la tierra no cabe */ const c = q.calle; let s = acotar(c.acum ? c.acum[Math.floor(q.k)] : c.largo / 2, Math.min(30, c.largo * .4), Math.max(c.largo - 30, c.largo * .6)), p = P.puntoCalle(c, s);
    for (let n = 0; n < 4 && L.some(o => lejos(o, p) < 34 ** 2); n++) { s = (s + 38) % c.largo; p = P.puntoCalle(c, s); }
    const tx = p.tx ?? q.tx, tz = p.tz ?? q.tz, w = c.w / 2 - 3; L.push({ id, clase: 'tienda', tienda: id.replace(/\d$/, ''), gesto: T.gesto, nombre: T.nombre, corto: T.corto, color: T.color, x: p.x - tz * w, z: p.z + tx * w, rumbo: Math.atan2(tx, tz), ancho: 6 });
  }
  const pon = (id, ruta, corre, q) => { // cada prueba, donde se sale
    const v = bosquejo(ruta); let i = Math.round((60 + corre * v.largo) / v.paso) % v.n; for (let n = 0; n < 16 && L.some(s => lejos(s, { x: v.x[i], z: v.z[i] }) < 42 ** 2); n++) i = (i + Math.round(44 / v.paso)) % v.n;
    L.push({ id, clase: 'prueba', x: v.x[i], z: v.z[i], rumbo: Math.atan2(v.tx[i], v.tz[i]), ancho: v.ancho?.[i] || 12, ...q });
  };
  const deModo = m => ({ modo: m, gesto: DE_MODO[m] });
  for (const [z, Z] of Object.entries(ZONAS_MAPA)) {
    const d = dueno(e, z); for (const q of Z.pruebas) if (abierta(e, q.id)) pon(q.id, q.circuito, q.desde || 0, { ...deModo(q.modo), zona: z, banda: Z.banda, nombre: PELDANOS[q.quien].nombre, donde: Z.nombre, quien: q.quien, manda: q.manda, que: MODOS[q.modo].nombre, hecha: !!e.hechas[q.id], color: e.hechas[q.id] ? HECHA : BANDAS[Z.banda].color, dueno: d });
    if (e.pulso?.zona === z) { const p = prueba(e, z); pon(p.id, p.circuito, .02, { modo: 'circuito', gesto: 'cruzado', zona: z, banda: Z.banda, nombre: Z.nombre, quien: tenienteDe(z).id, que: 'Defensa', color: ALARMA, urge: true }); }
  }
  for (const b in BANDAS) if (dueloListo(e, b)) { const p = prueba(e, retoDe(e, b)), hilo = p.modo === 'duelo'; pon(p.id, p.circuito, .5, { modo: p.modo, gesto: hilo ? 'hilo' : 'lado', banda: b, nombre: BANDAS[b].jefe, que: hilo ? 'El hilo' : 'Cara a cara', color: '#ffffff', jefe: true }); }
  if (terminada(e)) {
    for (const q of FINALISIMA.pruebas) pon(q.id, q.circuito, q.desde || 0, { ...deModo(q.modo), banda: q.banda, nombre: BANDAS[q.banda].jefe, que: FINALISIMA.nombre, hecha: !!e.hechas[q.id], color: e.hechas[q.id] ? HECHA : CUMBRE, jefe: true });
    if (polvoListo(e)) pon('vuelta', 'gran', 0, { modo: 'circuito', gesto: 'parrilla', nombre: 'Polvo', que: 'La Vuelta de Calima', color: '#ffffff', jefe: true });
  }
  return alcance(L, e);
}
/** Quién espera en un sitio con su coche, o null si está vacío. A quien ya has vencido no le quedan ganas de esperarte, salvo donde hay que tocarle el coche para empezar */
export const anfitrion = (s, e) => { if (!s || s.clase !== 'prueba') return null; if (s.id === 'vuelta') return 'polvo'; if (s.jefe) return BANDAS[s.banda].jefe.toLowerCase(); return s.urge || s.gesto === 'toque' ? s.quien : s.hecha || e.rendidas.includes(s.banda) ? null : s.quien; };

/** Dónde aparca quien espera, en metros desde el sitio: [a lo largo, a la izquierda]. Junto a la acera, salvo si hay que tocarle */
export function plazas(s) {
  const l = Math.max(2.2, s.ancho / 2 - 1.5), Q = { parrilla: [[9, -2.7], [9, 2.7]], barrera: [[15, -2.6], [19, 2.4], [24, -2.2]], toque: [[0, -Math.min(2.6, l)]], lado: [[0, -l]], hilo: [[9, -l]], derrape: [[13, -l]], radar: [[7, -l]], cruzado: [[17, -2.2], [17, 2.2]] }[s.gesto] || [];
  const n = Math.sin(s.rumbo), c = Math.cos(s.rumbo); return Q.map(([a, b]) => ({ x: s.x + a * n + b * c, z: s.z + a * c - b * n, rumbo: s.rumbo + (s.gesto === 'cruzado' || s.gesto === 'derrape' ? .8 : 0) }));
}
/** Vigila si haces la maniobra del sitio. Se atiende al sitio al que vas o, si vas despacio, al más cercano */
export function crearTrato() {
  let s = null, f = 0, antes = null; const fuera = new Set(), q = { a: 0, l: 0, r: 0, cruza: false, torcido: 0, suyo: 99 };
  return {
    get sitio() { return s; }, get avance() { return f; }, soltar() { f = 0; antes = null; },
    /** Los sitios en los que ya estás no cuentan hasta que te alejes: así no vuelves a entrar nada más salir */
    olvidar(c, sitios, m = 30) { f = 0; antes = null; s = null; for (const o of sitios) if (lejos(o, c) < m * m) fuera.add(o.id); },
    /** Este sí cuenta aunque ya estés dentro */
    recordar(id) { fuera.delete(id); },
    /** Devuelve el sitio cuando se acaba la maniobra. libre: false mientras no se pueda entrar en nada */
    paso(dt, c, sitios, destino, mandos, coche = null, libre = true) {
      let m = Infinity, n = null; for (const o of sitios) { const d = lejos(o, c); if (fuera.has(o.id)) { if (d > 34 ** 2) fuera.delete(o.id); continue; } if (d > 46 ** 2 || !(o === destino || o === s && f > 0 || kmh(c) < 42 || o.gesto === 'surtidor')) continue; const v = o === destino ? d * .3 : d; if (v < m) { m = v; n = o; } }
      if (n !== s) { s = n; f = 0; antes = null; } if (!s) return null;
      const dx = c.x - s.x, dz = c.z - s.z, sn = Math.sin(s.rumbo), co = Math.cos(s.rumbo); q.a = dx * sn + dz * co; q.l = dx * co - dz * sn; q.r = hipo(dx, dz); q.torcido = Math.abs(Math.sin(c.rumbo - s.rumbo));
      q.cruza = antes !== null && antes * q.a <= 0 && Math.abs(q.l) < s.ancho * .5 + 2 && Math.abs(antes - q.a) < 6; antes = q.a; q.suyo = coche ? hipo(coche.x - c.x, coche.z - c.z) : q.r;
      if (!libre) { f = 0; return null; } const v = GESTOS[s.gesto].hecho(c, q, { f, quema: !!mandos.quema || mandos.gas > .5 && mandos.freno > .3, gas: mandos.gas || 0, freno: Math.max(mandos.freno || 0, mandos.mano ? 1 : 0) }); f = v === Infinity ? 1 : acotar(f + v * dt, 0, s.gesto === 'semaforo' ? .62 : 1); if (f < 1) return null; f = 0; antes = null; return s;
    },
  };
}
