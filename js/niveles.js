// La escala de los coches, de 0 a 100, igual para ti y para los rivales. Un rival lleva un coche de la tienda con mejoras de la tienda: lo que anda en recta es lo que pone en su ficha.
// Sin pantalla.
import { COCHES, MARCHAS } from './fisica.js';
import { iguales, MEJORAS, mejorar, NIVELES, NO_SE_VENDE, nota, PRECIOS } from './economia.js';

export const CLASES = [['D', 0, '#8fa3ad'], ['C', 20, '#6fc36a'], ['B', 40, '#3fa9f5'], ['A', 60, '#ffb02a'], ['S', 80, '#ff4a5e']];
export const clase = n => { let q = CLASES[0]; for (const c of CLASES) if (n >= c[1]) q = c; return { letra: q[0], color: q[2] }; };
export const rotulo = n => `${clase(n).letra} ${n}`;
export const suelo = id => nota(COCHES[id]), techo = id => nota(mejorar(COCHES[id], iguales(NIVELES)));
/** Las mejoras que hacen falta para que un coche llegue a un nivel, repartidas como las compraría cualquiera */
const REPARTO = ['motor', 'gomas', 'frenos', 'turbo', 'direccion'];
export function preparar(id, nivel) {
  const q = {}; for (const k in MEJORAS) q[k] = 0;
  for (let n = 0; n < NIVELES * REPARTO.length && nota(mejorar(COCHES[id], q)) < nivel; n++) q[REPARTO[n % REPARTO.length]]++; return q;
}
/** De qué clase es cada coche, para quien colecciona. La letra dice lo que corre; esto, lo difícil que es tenerlo */
export const CLASES_COCHE = { basico: { nombre: 'Básico', color: '#b9c0c6' }, avanzado: { nombre: 'Avanzado', color: '#4fb4ff' }, mitico: { nombre: 'Mítico', color: '#b592ff' }, legendario: { nombre: 'Legendario', color: '#ffc92e' }, invencible: { nombre: 'Invencible', color: '#ff4a5e' } };
export const claseCoche = id => id === 'tibicena' ? 'invencible' : NO_SE_VENDE.includes(id) || PRECIOS[id] >= 95000 ? 'legendario' : PRECIOS[id] >= 42000 ? 'mitico' : PRECIOS[id] >= 14000 ? 'avanzado' : 'basico';
const azar = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
/** Los coches que ya hay en la parrilla, con cuántos de cada uno. Repetir se puede, pero solo si la alternativa es un coche de otra liga, y nunca más de dos */
export const parrilla = (...ids) => { const m = new Map(); for (const i of ids) m.set(i, 1); return m; };
/** El coche con el que se presenta alguien: el suyo si sirve para ese nivel; si no, el que más se acerque de los que quedan. Pasarse cuenta el doble que quedarse corto */
export function elegir(suyo, nivel, usados = parrilla(), nombre = '') {
  let mejor = null, coste = Infinity; for (const id of Object.keys(PRECIOS)) {
    if (NO_SE_VENDE.includes(id) && id !== suyo) continue; const a = suelo(id), b = techo(id), k = (nivel < a - 1 ? (a - nivel) * 2 : nivel > b ? nivel - b : 0) + (usados.get(id) > 1 ? 500 : (usados.get(id) || 0) * 9) + (id === suyo ? 0 : 1 + azar(nombre + id) * 6); if (k < coste) { coste = k; mejor = id; }
  } usados.set(mejor, (usados.get(mejor) || 0) + 1); return mejor;
}
/** Lo que marca el reloj, sacado de la misma cuenta que mueve el coche: segundos de 0 a 100 y punta en km/h */
export function reloj(m) {
  let v = 0, t = 0, marcha = 1, corte = 0; const r = m.potencia / m.punta ** 3, dt = 1 / 120;
  while (v < 27.78 && t < 30) { if (v > MARCHAS[marcha] * .985 && marcha < 6) { marcha++; corte = .11; } corte = Math.max(0, corte - dt); v += (Math.min(m.traccion, m.potencia / Math.max(v, 5)) * (corte > 0 ? .25 : 1) - r * v * v) * dt; t += dt; }
  return { cien: t, punta: Math.round(m.punta * 3.6) };
}
