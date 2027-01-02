// Lo que se gana por coleccionar: las piezas legendarias, el Alma de Calima y los dos coches que no se venden. Solo reglas: enseñarlo es cosa de cartel.js.
// Las cinco piezas de Guayarmina → el Bencomo. Cada serie de desafíos → su pieza. Todas las series → el Alma. Temporada, secundarias y desafíos → la Tibicena.
import { SECUNDARIAS } from './camino.js';
import { HITOS } from './liga.js';
import { ALMA, LEGENDARIAS, MAESTRAS } from './componentes.js';
import { CLASES_DESAFIO, serie } from './desafios.js';
import { ganarLegendaria, iguales, NIVELES, tieneLegendaria } from './economia.js';

export const COCHE_LEGENDARIO = 'bencomo', COCHE_INVENCIBLE = 'tibicena';
/** Lo que hay que haber hecho alguna vez en las temporadas: entrar en cada tramo del Ranking, ganar una copa de cada clase y el campeonato */
const META_LIGA = ['100', '250', '500', '1000', 'grande', 'camp'];
/** Cuánto falta para el 100 %: las temporadas, las secundarias y las series de desafíos */
export function cien(e) {
  const S = SECUNDARIAS, C = Object.keys(CLASES_DESAFIO).map(k => serie(e, k));
  const partes = [
    { id: 'temporada', nombre: 'Temporada', van: META_LIGA.filter(c => e.liga.titulos[c]).length + e.liga.hitos.length, de: META_LIGA.length + HITOS.length },
    { id: 'secundarias', nombre: 'Secundarias', van: S.filter(q => e.camino.sec.includes(q.id)).length, de: S.length },
    { id: 'desafios', nombre: 'Desafíos', van: C.reduce((n, q) => n + q.van, 0), de: C.reduce((n, q) => n + q.de, 0) },
  ];
  return { partes, pct: Math.floor(partes.reduce((n, q) => n + q.van / q.de, 0) / partes.length * 100), listo: partes.every(q => q.van >= q.de) };
}
const darCoche = (e, id) => { const B = e.bolsa; if (B.coches.includes(id)) return; B.coches.push(id); B.mejoras[id] = { ...B.mejoras[id], ...iguales(NIVELES) }; };
/** Entrega lo que ya toca y devuelve todo lo que tienes de aquí, en el orden en que se cuenta: { tipo: 'pieza' | 'coche', id } */
export function premiosDe(e) {
  const B = e.bolsa, L = [], clases = Object.keys(CLASES_DESAFIO);
  for (const k in LEGENDARIAS) { const de = LEGENDARIAS[k].de; if (de !== 'maestra' && serie(e, de).hecha) ganarLegendaria(B, k); if (tieneLegendaria(B, k)) L.push({ tipo: 'pieza', id: k }); }
  if (MAESTRAS.every(k => tieneLegendaria(B, k))) { darCoche(e, COCHE_LEGENDARIO); L.push({ tipo: 'coche', id: COCHE_LEGENDARIO }); }
  if (clases.every(k => serie(e, k).hecha)) ganarLegendaria(B, ALMA.id); if (tieneLegendaria(B, ALMA.id)) L.push({ tipo: 'pieza', id: ALMA.id });
  if (B.coches.includes(COCHE_INVENCIBLE) || cien(e).listo) { darCoche(e, COCHE_INVENCIBLE); L.push({ tipo: 'coche', id: COCHE_INVENCIBLE }); }
  return L;
}
