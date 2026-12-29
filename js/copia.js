// La copia de la partida: un archivo que se guarda fuera del juego y se puede traer a otro móvil. Solo reglas, sin pantalla.
// Al traerla no se confía en nada: aquí se mira que sea una copia entera, y al arrancar el juego repasa cada dato como si fuera de una versión vieja.
import { CUANTOS } from './atajos.js';
import { campeon, revisar, ZONAS_MAPA } from './conquista.js';

export const TOPE = 400000; // letras. Una partida entera ocupa unas diez mil
const SELLO = 'rebufo-partida', suma = txt => { let h = 2166136261; for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };
const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const nombreCopia = f => `rebufo-${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}.json`;
/** El texto del archivo */
export function hacerCopia(op, version, cuando = new Date()) { const partida = JSON.parse(JSON.stringify(op)); return JSON.stringify({ que: SELLO, v: 1, version, cuando: cuando.toISOString(), suma: suma(JSON.stringify(partida)), partida }); }
/** Lo que lleva una partida, en una frase */
export function resumen(op) { const e = revisar(op?.conquista), n = e.mias.length; return `${campeon(e) ? 'La Vuelta ganada, ' : ''}${n} de ${Object.keys(ZONAS_MAPA).length} territorios, ${e.bolsa.coches.length} ${e.bolsa.coches.length === 1 ? 'coche' : 'coches'}, ${e.atajos.length} de ${CUANTOS} atajos y ${miles(e.bolsa.dinero)} de dinero`; }
/** Lee un archivo. Devuelve { partida, cuando, version, resumen } o { mal: por qué no vale } */
export function leerCopia(txt) {
  if (typeof txt !== 'string' || !txt.trim()) return { mal: 'El archivo está vacío.' }; if (txt.length > TOPE) return { mal: 'Ese archivo no es una copia de Rebufo.' };
  let q; try { q = JSON.parse(txt); } catch { return { mal: 'Ese archivo no es una copia de Rebufo.' }; }
  if (!q || q.que !== SELLO || !q.partida || typeof q.partida !== 'object' || Array.isArray(q.partida)) return { mal: 'Ese archivo no es una copia de Rebufo.' };
  if (q.v !== 1) return { mal: 'La copia es de una versión más nueva. Actualiza el juego y prueba otra vez.' };
  if (suma(JSON.stringify(q.partida)) !== q.suma) return { mal: 'La copia está dañada o cambiada. Usa otra.' };
  const d = new Date(q.cuando); return { partida: q.partida, version: String(q.version || '').slice(0, 12), cuando: Number.isNaN(+d) ? null : d, resumen: resumen(q.partida) };
}
