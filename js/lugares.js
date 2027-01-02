// Los sitios del mundo abierto: tiendas, la carrera que toca, todas las copas de la semana a las que te invitan, las apuestas de cada distrito y la secundaria del momento.
import { MODOS } from './carrera.js';
import { BANDAS, CORREDOR_DE, tuNivel } from './conquista.js';
import { apuestasDe } from './apuestas.js';
import { COPAS } from './liga.js';
import { TIPOS } from './torneos.js';
import { bosquejo } from './trazado.js';
import { abiertas, secundariaDe, abierto } from './camino.js';
import { colocarDesafios } from './desafios.js';
import { hipo } from './hipo.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v)), kmh = c => c.vel * 3.6;

export const GESTOS = {
  parrilla: { pide: 'Párate en la parrilla', hecho: (c, q) => Math.abs(q.a) < 6 && Math.abs(q.l) < 7 && c.vel < 2.5 ? 1.3 : -2 },
  semaforo: { pide: 'Frena en la raya y sal a fondo', hecho: (c, q, m) => { const en = Math.abs(q.a) < 8 && Math.abs(q.l) < 8; if (!en) return -2; if (m.f < .6) return c.vel < 2.5 ? 1.2 : -.5; return m.gas > .8 ? Infinity : 0; } },
  radar: { pide: 'Pasa bajo el radar a más de 90 km/h', hecho: (c, q) => q.cruza && kmh(c) >= 90 ? Infinity : 0 },
  arco: { pide: 'Cruza el arco', hecho: (c, q) => q.cruza ? Infinity : 0 },
  derrape: { pide: 'Derrapa delante del rival', hecho: (c, q) => q.r < 30 && c.derrapando && c.vel > 6 && Math.abs(c.angulo) > .1 ? 2.6 : 0 },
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

export const TIENDAS = {
  taller: { nombre: 'Taller de Calima', corto: 'Taller', x: -1180, z: 40, color: '#ff6a2b', gesto: 'foso', quien: 'polvo', saludo: ['Súbelo al elevador. Vamos a sacar décimas de aquí.', 'Piezas buenas y manos frías. Mira qué montas.'] },
  taller2: { nombre: 'Taller de Las Torres', corto: 'Taller', x: 180, z: -180, color: '#ff6a2b', gesto: 'foso', quien: 'polvo' },
  taller3: { nombre: 'Taller del Brezal', corto: 'Taller', x: -640, z: -1330, color: '#ff6a2b', gesto: 'foso', quien: 'polvo' },
  taller4: { nombre: 'Taller de Los Hangares', corto: 'Taller', x: 1980, z: -480, color: '#ff6a2b', gesto: 'foso', quien: 'polvo' },
  pintura: { nombre: 'Pinturas Buganvilla', corto: 'Pintura', x: -1330, z: 150, color: '#ff4f93', gesto: 'foso', quien: 'mateo', de: 'risco' },
  ruedas: { nombre: 'Llantas Rueda Loca', corto: 'Llantas', x: 600, z: -820, color: '#ff8a1e', gesto: 'foso', quien: 'tino', de: 'picon' },
  luces: { nombre: 'Neones Marina', corto: 'Luces', x: 80, z: -20, color: '#2fb4ff', gesto: 'tunel', quien: 'nira', de: 'alisios' },
  piezas: { nombre: 'Chapa y Viento', corto: 'Piezas', x: 700, z: 420, color: '#8fdc5a', gesto: 'foso', quien: 'ubay' },
  coches: { nombre: 'La Explanada', corto: 'Coches', x: -150, z: 60, color: '#ffc21a', gesto: 'escaparate', quien: 'polvo' },
  equipo: { nombre: 'Base El Rebufo', corto: 'Mi Banda', x: -1060, z: -60, color: '#3fe6d2', gesto: 'corro', quien: 'polvo' },
  emisora: { nombre: 'Radio Rebufo', corto: 'Ajustes', x: 40, z: -260, color: '#b592ff', gesto: 'foso', quien: 'polvo' },
  ferri: { nombre: 'Ferri de Calima', corto: 'Otras islas', x: 1000, z: 540, color: '#e9f2ff', gesto: 'rampa', quien: 'doramas', de: 'bajamar' },
  escuela: { nombre: 'Escuela de Pilotos', corto: 'Escuela', x: -960, z: 60, color: '#f6e58a', gesto: 'arco', quien: 'polvo' },
  gasolina1: { nombre: 'Gasolinera La Última Gota', corto: 'Gasolina', x: -620, z: 20, color: '#f0605a', gesto: 'surtidor' },
  gasolina2: { nombre: 'Gasolinera del Muelle', corto: 'Gasolina', x: 460, z: 330, color: '#f0605a', gesto: 'surtidor' },
  gasolina3: { nombre: 'Gasolinera del Norte', corto: 'Gasolina', x: -1010, z: -1390, color: '#f0605a', gesto: 'surtidor' },
  gasolina5: { nombre: 'Gasolinera del Cráter', corto: 'Gasolina', x: 280, z: -960, color: '#f0605a', gesto: 'surtidor' },
  gasolina4: { nombre: 'Gasolinera del Aeródromo', corto: 'Gasolina', x: 1560, z: -300, color: '#f0605a', gesto: 'surtidor' },
};

export const VERDE = '#62e86b', ORO = '#ffc21a', FICHA = '#ffe14a';
const lejos = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;

/** Todas las tiendas en su calle, aunque aún no se enseñen: los encargos y los retos las usan de referencia */
export function tiendasDe(P) {
  if (P.tiendas) return P.tiendas; const L = P.tiendas = [];
  for (const [id, T] of Object.entries(TIENDAS)) {
    let q = P.calleLejos(T.x, T.z, {});
    for (let n = 1; (q.calle.callejon || q.calle.medio || q.calle.tierra) && n < 9; n++) q = P.calleLejos(T.x + Math.cos(n * 2.4) * n * 16, T.z + Math.sin(n * 2.4) * n * 16, {});
    const c = q.calle;
    let s = acotar(c.acum ? c.acum[Math.floor(q.k)] : c.largo / 2, Math.min(30, c.largo * .4), Math.max(c.largo - 30, c.largo * .6)), p = P.puntoCalle(c, s);
    for (let n = 0; n < 4 && L.some(o => lejos(o, p) < 34 ** 2); n++) { s = (s + 38) % c.largo; p = P.puntoCalle(c, s); }
    const tx = p.tx ?? q.tx, tz = p.tz ?? q.tz, w = c.w / 2 - 3;
    L.push({ id, clase: 'tienda', tienda: id.replace(/\d$/, ''), gesto: T.gesto, nombre: T.nombre, corto: T.corto, color: T.color, x: p.x - tz * w, z: p.z + tx * w, rumbo: Math.atan2(tx, tz), ancho: 6 });
  }
  return L;
}

/** Lo que se ve en la calle: solo lo que ya se ha explicado */
export function sitiosDe(P, e) {
  const L = tiendasDe(P).filter(s => abierto(e, s.tienda));
  const retos = colocarDesafios(P), pon = (id, circuito, corre, q) => {
    const v = bosquejo(circuito);
    let i = Math.round((60 + corre * v.largo) / v.paso) % v.n;
    // ni encima de otro sitio ni en un atajo: al volver de la carrera se sale desde aquí
    const mal = () => { const { calle } = P.calleLejos(v.x[i], v.z[i], {}); return !calle || calle.callejon || calle.medio || [...L, ...retos].some(s => lejos(s, { x: v.x[i], z: v.z[i] }) < 42 ** 2); };
    for (let n = 0; n < 24 && mal(); n++) i = (i + Math.round(44 / v.paso)) % v.n;
    L.push({ id, clase: 'prueba', x: v.x[i], z: v.z[i], rumbo: Math.atan2(v.tx[i], v.tz[i]), ancho: v.ancho?.[i] || 12, ...q });
  };
  const deModo = m => ({ modo: m, gesto: DE_MODO[m] });
  const lejosDe = q => { let c = P.calleLejos(q.x, q.z, {}); for (let n = 1; n < 12 && ([...L, ...retos].some(s => lejos(s, c) < 42 ** 2) || c.calle.callejon || c.calle.tierra); n++) c = P.calleLejos(q.x + Math.cos(n * 2.4) * n * 14, q.z + Math.sin(n * 2.4) * n * 14, {}); return c; };
  // Lo que se puede correr ahora. Una semana puede tener cuatro copas: cada una, del color de su categoría
  for (const q of abiertas(e)) {
    if (q.tipo === 'carrera') { const R = CORREDOR_DE[q.rival]; pon(q.id, R.circuito, 0, { ...deModo('circuito'), rivalId: R.id, quien: R.id, nombre: 'Tu primera carrera', que: `Contra ${R.nombre}`, color: ORO, principal: true }); }
    if (q.tipo === 'copa') pon(q.id, q.circuito, q.cat === 'camp' ? CAMP_DESDE[q.circuito] || 0 : 0, { ...deModo(q.clase === 'caza' ? 'circuito' : q.modo), modo: q.modo, icono: q.cat === 'camp' ? 'final' : TIPOS[q.clase].icono, copa: q.cat, banda: q.banda, quien: q.cat === 'camp' ? 'vargas' : BANDAS[q.banda].jefe.toLowerCase(), nombre: q.copa, que: `${COPAS[q.cat].nombre} · ${q.etapa}`, donde: q.banda ? BANDAS[q.banda].nombre : 'Ciudad Circuito', color: q.color, principal: true });
  }
  if (abierto(e, 'apuestas')) for (const A of apuestasDe(e, tuNivel(e))) pon(A.id, A.circuito, .35, { ...deModo(A.modo), apuesta: true, icono: 'apuesta', banda: A.banda, quien: A.quien, nombre: CORREDOR_DE[A.quien].nombre, que: `Apuesta · ${MODOS[A.modo].nombre}`, color: FICHA });
  const S = secundariaDe(e); if (S && S.tipo !== 'desafio') { const c = lejosDe(S.tipo === 'encargo' ? TIENDAS[S.encargo.de] : S); L.push({ id: S.id, clase: 'prueba', secundaria: true, x: c.x, z: c.z, rumbo: Math.atan2(c.tx, c.tz), ancho: c.calle.w, modo: S.modo || S.icono, gesto: 'parrilla', nombre: S.titulo, que: 'Misión secundaria', color: VERDE, quien: S.rival || null }); }
  return L;
}
const CAMP_DESDE = { sur_r: .15 };

/** Quién espera en el sitio */
export const anfitrion = s => !s || s.clase !== 'prueba' ? null : s.quien || null;

export function plazas(s) {
  if (!s) return [];
  const l = Math.max(2.2, s.ancho / 2 - 1.5);
  const Q = { parrilla: [[9, -2.7], [9, 2.7]], barrera: [[15, -2.6], [19, 2.4], [24, -2.2]], toque: [[0, -Math.min(2.6, l)]], lado: [[0, -l]], hilo: [[9, -l]], derrape: [[13, -l]], radar: [[7, -l]], cruzado: [[17, -2.2], [17, 2.2]] }[s.gesto] || [];
  const n = Math.sin(s.rumbo), c = Math.cos(s.rumbo);
  return Q.map(([a, b]) => ({ x: s.x + a * n + b * c, z: s.z + a * c - b * n, rumbo: s.rumbo + (s.gesto === 'cruzado' || s.gesto === 'derrape' ? .8 : 0) }));
}

export function crearTrato() {
  let s = null, f = 0, antes = null;
  const fuera = new Set(), q = { a: 0, l: 0, r: 0, cruza: false, torcido: 0, suyo: 99 };
  return {
    get sitio() { return s; }, get avance() { return f; }, soltar() { f = 0; antes = null; },
    olvidar(c, sitios, m = 30) { f = 0; antes = null; s = null; for (const o of sitios) if (lejos(o, c) < m * m) fuera.add(o.id); },
    recordar(id) { fuera.delete(id); },
    paso(dt, c, sitios, destino, mandos, coche = null, libre = true) {
      let m = Infinity, n = null;
      for (const o of sitios) {
        const d = lejos(o, c);
        if (fuera.has(o.id)) { if (d > 34 ** 2) fuera.delete(o.id); continue; }
        if (d > 46 ** 2 || !(o === destino || o === s && f > 0 || kmh(c) < 42 || o.gesto === 'surtidor')) continue;
        const v = o === destino ? d * .3 : d;
        if (v < m) { m = v; n = o; }
      }
      if (n !== s) { s = n; f = 0; antes = null; }
      if (!s) return null;
      const dx = c.x - s.x, dz = c.z - s.z, sn = Math.sin(s.rumbo), co = Math.cos(s.rumbo);
      q.a = dx * sn + dz * co; q.l = dx * co - dz * sn; q.r = hipo(dx, dz); q.torcido = Math.abs(Math.sin(c.rumbo - s.rumbo));
      q.cruza = antes !== null && antes * q.a <= 0 && Math.abs(q.l) < s.ancho * .5 + 2 && Math.abs(antes - q.a) < 6;
      antes = q.a; q.suyo = coche ? hipo(coche.x - c.x, coche.z - c.z) : q.r;
      if (!libre) { f = 0; return null; }
      const v = GESTOS[s.gesto].hecho(c, q, { f, quema: !!mandos.quema || mandos.gas > .5 && mandos.freno > .3, gas: mandos.gas || 0, freno: Math.max(mandos.freno || 0, mandos.mano ? 1 : 0) });
      f = v === Infinity ? 1 : acotar(f + v * dt, 0, s.gesto === 'semaforo' ? .62 : 1);
      if (f < 1) return null;
      f = 0; antes = null; return s;
    },
  };
}
