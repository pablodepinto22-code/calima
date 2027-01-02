// La bolsa del jugador: dinero, coches propios, mejoras y piezas compradas. Solo reglas, sin pantalla.
import { ALMA, apuntar, LEGENDARIAS, montadas, montar, PIEZA, revisarMontaje, SISTEMAS_COCHE } from './componentes.js';
import { HITOS } from './rodaje.js';
import { COCHES } from './fisica.js';
import { ALAS, BAJOS, CAPOS, ESCAPES, FAROS, GASTADO, LLANTAS, NEONES, SERIE, TALLAS, TECHOS, VINILOS } from './garaje.js';

export const INICIAL = 'cernicalo', SALDO = 600;
export const PRECIOS = {
  cernicalo: 2500, lapa: 4000, burgao: 5500, jameo: 7000, majorero: 8500, chinijo: 9500, pardela: 10500, orchilla: 12500,
  tabaiba: 14500, falua: 16000, verode: 17500, malpais: 19500, tarajal: 21500, perenquen: 24000, bimbache: 26000, sabina: 29000,
  tenique: 32000, guirre: 35000, guayota: 36500, siroco: 38500, cardon: 42000, chacara: 44000, faycan: 47500, mencey: 50000,
  echeyde: 54000, magec: 57500, hubara: 60000, drago: 65000, atlante: 69000, achaman: 72500, alisio: 76000, tindaya: 82000,
  nacar: 87000, garoe: 98000, sirinoque: 112000, tajogaite: 130000, timanfaya: 160000, bencomo: 210000, tibicena: 400000,
};
// Los que no se venden: hay que ganárselos
export const NO_SE_VENDE = ['drago', 'timanfaya', 'bencomo', 'tibicena'];
// Mejoras mecánicas: cinco niveles por coche. El precio sube con el nivel y con el valor del coche
const PRECIO_SISTEMA = { motor: 900, turbo: 700, frenos: 600, gomas: 800, direccion: 650 };
export const MEJORAS = Object.fromEntries(Object.entries(SISTEMAS_COCHE).map(([k, S]) => [k, { nombre: S.nombre, texto: S.texto, precio: PRECIO_SISTEMA[k] }]));
export const NIVELES = 5;
const DE_ANTES = [0, 2, 3, 5]; // cuando eran tres niveles, el último ya era el tope
// Lo estético se compra una vez y sirve para todos tus coches. Pintar no cuesta
const TIENDA = { vinilo: [VINILOS, 350], llanta: [LLANTAS, 600], neon: [NEONES, 450], capo: [CAPOS, 700], ala: [ALAS, 800], bajos: [BAJOS, 650], talla: [TALLAS, 400], techo: [TECHOS, 500], escape: [ESCAPES, 450], faros: [FAROS, 300] };
const GRATIS = { vinilo: ['liso'], neon: ['no'], capo: ['serie'], ala: ['serie', 'sin'], bajos: ['serie'], talla: ['serie'], techo: ['serie'], escape: ['serie'], faros: ['serie'] };
export const RESTAURAR = 500;

const entero = (v, a, b, d = 0) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : d, tiene = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export const nuevaBolsa = () => ({ dinero: SALDO, ganado: 0, rodaje: {}, coches: [INICIAL], mejoras: {}, piezas: {}, restaurado: false, escala: NIVELES, leg: { mias: [], puestas: {} } });
/** Lo guardado puede venir de otra versión: se queda lo que se entiende. `deAntes`: progreso de una partida anterior a la economía */
export function revisarBolsa(g, deAntes = null) {
  const e = nuevaBolsa(), lee = v => g.escala === NIVELES ? entero(v, 0, NIVELES) : DE_ANTES[entero(v, 0, 3)]; if (!g || typeof g !== 'object') { if (deAntes) { e.coches = [...new Set([INICIAL, ...deAntes.coches])]; e.dinero += deAntes.zonas * 1500; e.restaurado = true; e.antigua = true; } return e; }
  e.dinero = entero(g.dinero, 0, 9999999, SALDO); e.ganado = entero(g.ganado, 0, 1e9); e.restaurado = g.restaurado === true; e.coches = [...new Set([INICIAL, ...(Array.isArray(g.coches) ? g.coches : []).filter(k => tiene(COCHES, k))])];
  for (const id of Object.keys(COCHES)) { const logrado = entero(g.rodaje?.[id], 0, HITOS.length);
    if (logrado) e.rodaje[id] = logrado;
    const m = g.mejoras?.[id]; if (m && typeof m === 'object') { const q = {}; for (const k in MEJORAS) { const n = lee(m[k]); if (n) q[k] = n; } if (Object.keys(q).length) e.mejoras[id] = revisarMontaje(m, q); } }
  e.leg = revisarLegendarias(g.leg);
  if (g.fuera && typeof g.fuera === 'object') for (const id of Object.keys(COCHES)) { const F = g.fuera[id]; if (!F || typeof F.zona !== 'string' || e.coches.includes(id)) continue; const q = {}; for (const k in MEJORAS) { const n = lee(F.mejoras?.[k]); if (n) q[k] = n; } (e.fuera ||= {})[id] = { zona: F.zona, ...(typeof F.quien === 'string' ? { quien: F.quien } : {}), mejoras: revisarMontaje(F.mejoras || {}, q) }; } /* los que se ha quedado alguien en una apuesta */
  for (const k in TIENDA) { const l = Array.isArray(g.piezas?.[k]) ? g.piezas[k].filter(v => tiene(TIENDA[k][0], v)) : []; if (l.length) e.piezas[k] = [...new Set(l)]; } return e;
}
export const nivel = (B, id, k) => B.mejoras[id]?.[k] || 0;
// Cuánto cuesta el siguiente nivel, o null si ya está al máximo
export const precioMejora = (B, id, k) => { const n = nivel(B, id, k); return n >= NIVELES ? null : Math.round(MEJORAS[k].precio * [.7, 1.2, 1.8, 2.6, 3.6][n] * (.7 + PRECIOS[id] / 26000) / 50) * 50; };
// Lo que cuesta poner una pieza en un coche. 0: ya es tuya, es gratis o viene de serie
export const precioPieza = (B, id, k, v) => !TIENDA[k] || GRATIS[k]?.includes(v) || SERIE[id][k] === v || id === INICIAL && GASTADO[k] === v || B.piezas[k]?.includes(v) ? 0 : TIENDA[k][1];
// Las legendarias: cuáles tienes y cuál va en cada sistema, en todos los coches
function revisarLegendarias(g) {
  const L = { mias: [], puestas: {} }; if (!g || typeof g !== 'object') return L; if (Array.isArray(g.mias)) L.mias = [...new Set(g.mias.filter(k => k === ALMA.id || tiene(LEGENDARIAS, k)))];
  for (const s in SISTEMAS_COCHE) if (L.mias.includes(g.puestas?.[s]) && LEGENDARIAS[g.puestas[s]]?.sistema === s) L.puestas[s] = g.puestas[s]; return L;
}
export const tieneLegendaria = (B, id) => !!B.leg?.mias.includes(id);
/** Ganar una: se pone sola si su sitio está libre. Devuelve false si ya la tenías */
export function ganarLegendaria(B, id) { const L = B.leg ||= { mias: [], puestas: {} }; if (L.mias.includes(id)) return false; L.mias.push(id); const s = LEGENDARIAS[id]?.sistema; if (s && !L.puestas[s]) L.puestas[s] = id; return true; }
/** Ponerla o quitarla */
export function ponerLegendaria(B, id) { const s = LEGENDARIAS[id]?.sistema; if (!s || !tieneLegendaria(B, id)) return false; if (B.leg.puestas[s] === id) delete B.leg.puestas[s]; else B.leg.puestas[s] = id; return true; }
/** Lo que lleva montado un coche tuyo: sus mejoras y tus legendarias */
export function montaje(B, id) { const leg = [...Object.values(B.leg?.puestas || {}), ...(tieneLegendaria(B, ALMA.id) ? [ALMA.id] : [])], q = B.mejoras[id]; return leg.length ? { ...q, leg } : q; }
const cobrar = (B, n) => n !== null && B.dinero >= n && ((B.dinero -= n), true);
export const comprarCoche = (B, id) => !B.coches.includes(id) && !NO_SE_VENDE.includes(id) && cobrar(B, PRECIOS[id]) && (B.coches.push(id), true);
export const comprarMejora = (B, id, k) => B.coches.includes(id) && cobrar(B, precioMejora(B, id, k)) && (((B.mejoras[id] ||= {})[k] = nivel(B, id, k) + 1), true);
/** Montar una pieza concreta. El precio es el del siguiente nivel de su sistema. precio: lo que se paga de verdad, si hay descuento */
export function comprarComponente(B, id, pieza, precio = precioMejora(B, id, PIEZA[pieza].sistema)) {
  const s = PIEZA[pieza].sistema, q = B.mejoras[id] || {}; if (!B.coches.includes(id) || montadas(q, s).includes(pieza) || !cobrar(B, precio)) return false;
  apuntar(q, pieza); q[s] = (q[s] || 0) + 1; B.mejoras[id] = q; return true;
}
export const comprarPieza = (B, id, k, v) => { const n = precioPieza(B, id, k, v); return !n || cobrar(B, n) && ((B.piezas[k] ||= []).push(v), true); };
export const restaurar = B => !B.restaurado && cobrar(B, RESTAURAR) && (B.restaurado = true);
/** En una partida de antes de la economía, lo que ya llevabas puesto es tuyo */
export function respetar(B, garaje) { if (!B.antigua) return; delete B.antigua; for (const id in garaje) for (const k in TIENDA) { const v = garaje[id][k]; if (precioPieza(B, id, k, v)) (B.piezas[k] ||= []).push(v); } }
export const porPagar = (B, id, e) => Object.keys(TIENDA).map(k => [k, e[k], precioPieza(B, id, k, e[k])]).filter(q => q[2]);
export const ganar = (B, n) => { B.dinero += n; B.ganado += n; return n; };
// Quita de un estilo lo que aún no se ha pagado
export const soloPagado = (B, id, estilo) => { const e = { ...estilo }; for (const k in TIENDA) if (precioPieza(B, id, k, e[k])) e[k] = SERIE[id][k]; return e; };

/** El coche con sus mejoras puestas */
export function mejorar(m, q) {
  return montar(m, q);
}
export const iguales = n => ({ motor: n, turbo: n, frenos: n, gomas: n, direccion: n });
// Nota de un coche, de 0 a 100: sirve para comparar sin leer cifras
export const nota = m => Math.round(Math.max(1, Math.min(100, 100 * ((m.potencia - 170) / 262 * .37 + (m.punta - 61) / 45 * .25 + (m.agarre - 14.9) / 6.1 * .18 + (m.giro - 1.5) / .6 * .04 + (m.frenada - 13.4) / 8.2 * .10 + ((m.empuje ?? 1) - 1) / .3 * .06))));

// Premios: por puesto (o medalla) y banda. Lo que ya es tuyo paga menos
const REPARTO = [.10, 1, .55, .30];
export function premio(P, puesto, { gana = puesto === 1, repetida = false } = {}) {
  const parte = P.modo === 'duelo' ? gana ? 2.5 : .2 : REPARTO[puesto] ?? REPARTO[0]; return Math.round(P.bote * parte * (repetida ? .6 : 1) / 10) * 10;
}
