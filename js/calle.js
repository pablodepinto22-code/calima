// Lo que se hace en la calle fuera de las carreras: lo que guarda la partida, y lo que paga. Solo reglas.
import { categoriaDe, puestoJugador } from './ranking.js';

export const nuevaCalle = () => ({ estrellas: {}, mejor: {}, tablon: [0, 0, 0], encargos: 0, retos: 0 });
const entero = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.trunc(v))) : a;
/** ids: los desafíos que existen */
export function revisarCalle(g, ids) {
  const k = nuevaCalle(); if (!g || typeof g !== 'object') return k;
  for (const id of ids) { const n = entero(g.estrellas?.[id], 0, 3), m = g.mejor?.[id]; if (n) k.estrellas[id] = n; if (Number.isFinite(m) && m > 0) k.mejor[id] = m; }
  if (Array.isArray(g.tablon)) k.tablon = [0, 1, 2].map(i => entero(g.tablon[i], 0, 1e6));
  k.encargos = entero(g.encargos, 0, 1e6); k.retos = entero(g.retos, 0, 1e6); return k;
}

/** Lo que se paga por un trabajo cualquiera: va con la altura a la que corres, como los premios */
const SUELDO = { callejero: 900, promesa: 1700, veterano: 2900, elite: 4600, pro: 6500 };
export const sueldo = e => SUELDO[categoriaDe(puestoJugador(e)).id];
