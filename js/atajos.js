// Los atajos de la isla y cuáles ha encontrado quien juega. No salen en ningún mapa hasta que se pasa por ellos. Solo reglas, sin pantalla.
import { CIUDAD, PASOS } from './ciudades.js';
import { NOMBRES_PISTA, ZONAS_ISLA } from './afueras.js';

/** Todos: { id: { id, nombre, alto, donde } }. alto: sube por encima de la calle; si no, es una pista de tierra */
export const ATAJOS = Object.fromEntries([...Object.entries(PASOS).map(([id, p]) => [id, { id, nombre: p.nombre, alto: true, donde: CIUDAD[p.ciudad].nombre }]), ...Object.values(NOMBRES_PISTA).map(p => [p.id, { id: p.id, nombre: p.nombre, alto: false, donde: ZONAS_ISLA[p.zona] || 'El campo' }])]);
export const CUANTOS = Object.keys(ATAJOS).length;
/** Lo que se gana al encontrarlos todos */
export const TROFEO = { coche: 'drago', nombre: 'Drago', logro: 'De atajo en atajo' };

export const hallados = l => [...new Set(Array.isArray(l) ? l : [])].filter(id => typeof id === 'string' && Object.hasOwn(ATAJOS, id));
/**
 * Apunta un atajo en la partida `e`. Devuelve null si ya se conocía, o { atajo, n, faltan, trofeo }.
 * Con el último llega el coche, ya en el garaje.
 */
export function descubrir(e, id) {
  if (!Object.hasOwn(ATAJOS, id) || e.atajos.includes(id)) return null; e.atajos.push(id); const n = e.atajos.length, todos = n === CUANTOS;
  if (todos && !e.bolsa.coches.includes(TROFEO.coche)) e.bolsa.coches.push(TROFEO.coche); return { atajo: ATAJOS[id], n, faltan: CUANTOS - n, trofeo: todos };
}

const Q = {};
/** El atajo por el que va un coche que anda suelto, o null. Hay que ir por la mitad: asomarse a la boca no cuenta */
export function pisando(P, c) {
  if (c.tabla) { const q = P.altos.en(c.x, c.z); return q && q.s > q.A.L * .4 && q.s < q.A.L * .6 ? q.A.id : null; }
  const f = P.en(c.x, c.z); if (f !== 5 && f !== 1) return null; const q = P.calleEn(c.x, c.z, Q); return q?.calle.tierra && (f === 5 || q.calle.losa) && q.k > q.calle.P.length * .4 && q.k < q.calle.P.length * .6 ? q.calle.via : null;
}

/** Por dónde va cada uno: lista de puntos para pintarlo en un mapa */
export const lineaDe = (P, id) => { const A = P.altos.porId[id]; if (A) return Array.from({ length: Math.ceil(A.n / 4) + 1 }, (_, k) => { const i = Math.min(A.n - 1, k * 4); return [A.x[i], A.z[i]]; }); const c = P.calles.find(q => q.tierra && q.via === id); return c ? c.P : []; };
