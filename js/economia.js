// La bolsa del jugador: dinero, coches propios, mejoras y piezas compradas. Solo reglas, sin pantalla.
import { COCHES } from './fisica.js';
import { ALAS, BAJOS, CAPOS, ESCAPES, FAROS, GASTADO, LLANTAS, NEONES, SERIE, TALLAS, TECHOS, VINILOS } from './garaje.js';

export const INICIAL = 'cernicalo', SALDO = 600;
export const PRECIOS = { cernicalo: 2500, jameo: 9000, perenquen: 14000, tabaiba: 19000, guirre: 26000, malpais: 34000, mencey: 43000, alisio: 60000, drago: 52000 };
// Los que no se venden: hay que ganárselos
export const NO_SE_VENDE = ['drago'];
// Mejoras mecánicas: tres niveles por coche. El precio sube con el nivel y con el valor del coche
export const MEJORAS = {
  motor: { nombre: 'Motor', texto: 'Más empuje y más punta', precio: 900 }, turbo: { nombre: 'Turbo', texto: 'Empuja más y dura más', precio: 700 },
  frenos: { nombre: 'Frenos', texto: 'Frena más tarde', precio: 600 }, gomas: { nombre: 'Neumáticos', texto: 'Más agarre y mejor salida', precio: 800 },
  direccion: { nombre: 'Dirección', texto: 'Gira más rápido', precio: 650 },
};
export const NIVELES = 3;
// Lo estético se compra una vez y sirve para todos tus coches. Pintar no cuesta
const TIENDA = { vinilo: [VINILOS, 350], llanta: [LLANTAS, 600], neon: [NEONES, 450], capo: [CAPOS, 700], ala: [ALAS, 800], bajos: [BAJOS, 650], talla: [TALLAS, 400], techo: [TECHOS, 500], escape: [ESCAPES, 450], faros: [FAROS, 300] };
const GRATIS = { vinilo: ['liso'], neon: ['no'], capo: ['serie'], ala: ['serie', 'sin'], bajos: ['serie'], talla: ['serie'], techo: ['serie'], escape: ['serie'], faros: ['serie'] };
export const RESTAURAR = 500;

const entero = (v, a, b, d = 0) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : d, tiene = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export const nuevaBolsa = () => ({ dinero: SALDO, ganado: 0, coches: [INICIAL], mejoras: {}, piezas: {}, restaurado: false });
/** Lo guardado puede venir de otra versión: se queda lo que se entiende. `deAntes`: progreso de una partida anterior a la economía */
export function revisarBolsa(g, deAntes = null) {
  const e = nuevaBolsa(); if (!g || typeof g !== 'object') { if (deAntes) { e.coches = [...new Set([INICIAL, ...deAntes.coches])]; e.dinero += deAntes.zonas * 1500; e.restaurado = true; e.antigua = true; } return e; }
  e.dinero = entero(g.dinero, 0, 9999999, SALDO); e.ganado = entero(g.ganado, 0, 1e9); e.restaurado = g.restaurado === true; e.coches = [...new Set([INICIAL, ...(Array.isArray(g.coches) ? g.coches : []).filter(k => tiene(COCHES, k))])];
  for (const id of Object.keys(COCHES)) { const m = g.mejoras?.[id]; if (m && typeof m === 'object') { const q = {}; for (const k in MEJORAS) { const n = entero(m[k], 0, NIVELES); if (n) q[k] = n; } if (Object.keys(q).length) e.mejoras[id] = q; } }
  if (g.fuera && typeof g.fuera === 'object') for (const id of Object.keys(COCHES)) { const F = g.fuera[id]; if (!F || typeof F.zona !== 'string' || e.coches.includes(id)) continue; const q = {}; for (const k in MEJORAS) { const n = entero(F.mejoras?.[k], 0, NIVELES); if (n) q[k] = n; } (e.fuera ||= {})[id] = { zona: F.zona, mejoras: q }; } /* los que se ha quedado alguien en una apuesta */
  for (const k in TIENDA) { const l = Array.isArray(g.piezas?.[k]) ? g.piezas[k].filter(v => tiene(TIENDA[k][0], v)) : []; if (l.length) e.piezas[k] = [...new Set(l)]; } return e;
}
export const nivel = (B, id, k) => B.mejoras[id]?.[k] || 0;
// Cuánto cuesta el siguiente nivel, o null si ya está al máximo
export const precioMejora = (B, id, k) => { const n = nivel(B, id, k); return n >= NIVELES ? null : Math.round(MEJORAS[k].precio * [1, 2.1, 3.8][n] * (.7 + PRECIOS[id] / 26000) / 50) * 50; };
// Lo que cuesta poner una pieza en un coche. 0: ya es tuya, es gratis o viene de serie
export const precioPieza = (B, id, k, v) => !TIENDA[k] || GRATIS[k]?.includes(v) || SERIE[id][k] === v || id === INICIAL && GASTADO[k] === v || B.piezas[k]?.includes(v) ? 0 : TIENDA[k][1];
const cobrar = (B, n) => n !== null && B.dinero >= n && ((B.dinero -= n), true);
export const comprarCoche = (B, id) => !B.coches.includes(id) && !NO_SE_VENDE.includes(id) && cobrar(B, PRECIOS[id]) && (B.coches.push(id), true);
export const comprarMejora = (B, id, k) => B.coches.includes(id) && cobrar(B, precioMejora(B, id, k)) && (((B.mejoras[id] ||= {})[k] = nivel(B, id, k) + 1), true);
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
  if (!q) return m; const n = k => entero(q[k], 0, NIVELES), a = n('motor'), t = n('turbo'), f = n('frenos'), g = n('gomas'), d = n('direccion'); if (!a && !t && !f && !g && !d) return m;
  return { ...m, potencia: m.potencia * (1 + .055 * a), punta: m.punta * (1 + .018 * a), traccion: m.traccion * (1 + .03 * g), agarre: m.agarre * (1 + .026 * g), giro: m.giro * (1 + .02 * g + .055 * d), frenada: m.frenada * (1 + .045 * f), empuje: (m.empuje ?? 1) + .09 * t, gasto: (m.gasto ?? 1) - .06 * t };
}
export const iguales = n => ({ motor: n, turbo: n, frenos: n, gomas: n, direccion: n });
// Nota de un coche, de 0 a 100: sirve para comparar sin leer cifras
export const nota = m => Math.round(Math.max(1, Math.min(100, 100 * ((m.potencia - 170) / 175 * .34 + (m.punta - 61) / 32 * .26 + (m.agarre - 14.6) / 4.6 * .18 + (m.giro - 1.5) / .5 * .06 + (m.frenada - 13) / 6 * .10 + ((m.empuje ?? 1) - 1) / .3 * .06))));

// Premios: por puesto (o medalla) y banda. Lo que ya es tuyo paga menos
const REPARTO = [.10, 1, .55, .30];
export function premio(P, puesto, { gana = puesto === 1, repetida = false } = {}) {
  const parte = P.modo === 'duelo' ? gana ? 2.5 : .2 : REPARTO[puesto] ?? REPARTO[0]; return Math.round(P.bote * parte * (repetida ? .6 : 1) / 10) * 10;
}
