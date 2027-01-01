// Lo que se hace en la calle fuera de las carreras: lo que guarda la partida, lo que paga y cuánto Respeto da. Solo reglas.
import { CORREDOR_DE, estadoAscenso, siguienteRivalAuto } from './ranking.js';
import { enHistoria, pasoDe } from './camino.js';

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
export const sueldo = e => { const R = pasoDe(e)?.bote ? pasoDe(e) : CORREDOR_DE[siguienteRivalAuto(e)]; return Math.round((R?.bote || 850) / 10) * 10; };
/** La calle también da Respeto, pero no salta las puertas de división: esas se abren corriendo. Devuelve lo que ha sumado */
export function sumarRespeto(e, n) {
  if (!(n > 0) || enHistoria(e)) return 0; const A = estadoAscenso(e), antes = e.respeto || 0, techo = A.siguiente && !A.ok ? Math.max(antes, A.techo) : Infinity;
  e.respeto = Math.min(techo, antes + Math.round(n)); return e.respeto - antes;
}
