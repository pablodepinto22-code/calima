// El Ranking dentro de la historia. Cada misión ganada sube unos puestos y cada derrota baja otros, pero ninguna misión pide un puesto: la historia siempre se puede seguir.
// Para subir de verdad están los retos: tres rivales por encima de ti, y quien gana se queda con el sitio. Y de vez en cuando alguien te pisa los talones. Solo reglas.
import { abiertaDe, abiertas, avanzar, CAIDAS, CAP_FINAL, enHistoria, hecho, PASOS, pasoDe, SECUNDARIAS } from './camino.js';
import { ganar } from './economia.js';
import { categoriaDe, puestoJugador, tablaRanking, TOTAL_RANKING } from './ranking.js';

/** Puestos que se pierden al perder una misión (la segunda vez, uno solo) y al perder un reto; carreras que aguanta detrás quien te pisa los talones */
export const BAJA = 2, BAJA_RETO = 3, AGUANTE = 4, PLAZA = 10;
/** Un puesto mejor paga más en cada carrera: tanto por ciento de más, según la categoría */
export const PRIMAS = { fuera: 0, callejero: 0, promesa: 10, veterano: 20, elite: 30, pro: 50 };
export const prima = e => PRIMAS[categoriaDe(puestoJugador(e)).id] || 0;
/** Lo que se cobra una sola vez al entrar en cada tramo de la lista */
export const HITOS = [{ puesto: 75, dinero: 2500 }, { puesto: 50, dinero: 6000 }, { puesto: 25, dinero: 14000 }, { puesto: 10, dinero: 35000 }];
/** Quien tiene papel en la historia no sale como reto: ya te lo encontrarás */
const CON_PAPEL = new Set([...PASOS, ...SECUNDARIAS].map(q => q.rival).filter(Boolean));
/** Los retos se abren con la tarjeta que los explica */
export const hayRetos = e => enHistoria(e) && hecho(e, 'rival:suso');
/** Los tres rivales más cercanos por encima de ti, del más fácil al más difícil, y quien te pisa los talones si lo hay */
export function retosDe(e) {
  if (!hayRetos(e)) return []; const tabla = tablaRanking(e), yo = tabla.find(f => f.esJugador).puesto;
  return tabla.filter(f => !f.esJugador && !f.top7 && !CON_PAPEL.has(f.id) && f.puesto < yo).sort((a, b) => b.puesto - a.puesto).slice(0, 3);
}
export const talonDe = e => { const T = hayRetos(e) && e.ranking.talon; return T ? { ...T, ...tablaRanking(e).find(f => f.id === T.id) } : null; };
export const esReto = (e, id) => hayRetos(e) && (e.ranking.talon?.id === id || retosDe(e).some(f => f.id === id));
/** Con qué corre quien retas: un coche a la altura del capítulo y una mano mejor cuanto más arriba está. Subir cuesta */
export function guionReto(e, R) {
  const q = pasoDe(e), nivel = abiertas(e).map(p => p.nivel).find(Boolean) || PASOS.slice(PASOS.indexOf(q)).find(p => p.nivel)?.nivel || 20, puesto = tablaRanking(e).find(f => f.id === R.id)?.puesto || 90, arriba = Math.max(0, Math.min(1, (100 - puesto) / 92));
  return { nivel: Math.round(Math.max(Math.min(R.nivelCoche, nivel + 6), nivel)), destreza: .84 + arriba * .12, bote: Math.round((q?.bote || 1500) * .8 / 50) * 50 };
}

/** Coloca a quien juega en un puesto. Separa a los de alrededor para que no haya empates. Quien pisa los talones se aparta: talones() lo vuelve a poner */
export function ponerEn(e, puesto) {
  if (e.ranking.talon) e.ranking.respeto[e.ranking.talon.id] = 25;
  const L = tablaRanking(e).filter(f => !f.esJugador), r = e.ranking.respeto; if (puesto > TOTAL_RANKING) { e.respeto = 0; return; }
  e.respeto = Math.max(1, (L[puesto - 1]?.respeto || 0) + 1); for (let i = puesto - 2, pide = e.respeto + 2; i >= 0 && !L[i].top7 && L[i].respeto < pide; i--, pide++) r[L[i].id] = pide;
}
/** Después de cada carrera: quien te pisa los talones se acerca, o te pasa */
function talones(e, rid, gana, pasa) {
  const r = e.ranking; if (!hayRetos(e) || pasoDe(e).cap >= CAP_FINAL - 1) { r.talon = null; return; } const T = r.talon;
  if (T && rid === T.id && gana) { r.talon = null; r.calma = 2; r.respeto[T.id] = Math.max(25, e.respeto - 1); pasa.push({ tipo: 'talon', que: 'fuera', quien: T.id, dinero: ganar(e.bolsa, 1200) }); return; }
  if (!T) {
    if (r.calma > 0) { r.calma--; return; } const yo = puestoJugador(e), R = tablaRanking(e).filter(f => !f.esJugador && f.puesto > yo && !CON_PAPEL.has(f.id)).sort((a, b) => a.puesto - b.puesto)[0]; if (!R || yo > 97) return;
    r.talon = { id: R.id, quedan: AGUANTE }; r.respeto[R.id] = Math.max(25, e.respeto - 1); pasa.push({ tipo: 'talon', que: 'llega', quien: R.id, quedan: AGUANTE }); return;
  }
  T.quedan--; if (T.quedan > 0) { r.respeto[T.id] = Math.max(25, e.respeto - 1); pasa.push({ tipo: 'talon', que: 'cerca', quien: T.id, quedan: T.quedan }); return; }
  r.respeto[T.id] = e.respeto + 1; r.talon = null; r.calma = 1; pasa.push({ tipo: 'talon', que: 'pasa', quien: T.id });
}
/** Lo que pasa con tu puesto cuando acaba algo de la historia. antes: el puesto de partida; q: la misión cumplida; reto: el puesto de quien retabas */
export function mover(e, { antes, q = null, perdida = null, reto = 0, rid = null, gana = false }) {
  const pasa = [], c = e.camino, dentro = antes <= TOTAL_RANKING; let p = antes;
  if (q) { p = antes - (dentro ? q.sube || 0 : 0); if (q.puesto) p = Math.min(p, q.puesto); if (q.cap < CAP_FINAL) p = Math.max(p, Math.min(8, antes)); }
  else if (reto) p = gana ? Math.min(antes, reto) : Math.min(TOTAL_RANKING, antes + BAJA_RETO);
  else if (perdida && dentro && perdida.cap < CAP_FINAL && (c.caidas[perdida.id] || 0) < CAIDAS) { c.caidas[perdida.id] = (c.caidas[perdida.id] || 0) + 1; p = Math.min(TOTAL_RANKING, antes + (c.caidas[perdida.id] > 1 ? 1 : BAJA)); }
  if (hecho(e, 'plaza') && dentro) p = Math.min(p, PLAZA); ponerEn(e, p); talones(e, rid, gana, pasa);
  const r = e.ranking, ahora = puestoJugador(e), nuevos = HITOS.filter(H => ahora <= H.puesto && !r.hitos.includes(H.puesto)); r.hitos.push(...nuevos.map(H => H.puesto)); if (nuevos.length && q?.id !== 'plaza') { /* la repesca te coloca, pero no has subido tú: sin premios */ pasa.push({ tipo: 'hito', puesto: nuevos.at(-1).puesto, dinero: ganar(e.bolsa, nuevos.reduce((n, H) => n + H.dinero, 0)) }); }
  if (ahora <= PLAZA && abiertaDe(e, 'plaza')) { avanzar(e, 'plaza'); pasa.push({ tipo: 'plaza', puesto: ahora }); }
  if (dentro || q) pasa.unshift({ tipo: 'puesto', antes, puesto: ahora, reto: !!reto, gana, gratis: !!perdida && ahora === antes }); return pasa;
}
/** Las misiones que se acaban de abrir al cumplir una */
export const abre = (e, id) => abiertas(e).filter(p => p.tras.includes(id));
/** Cumplir una misión que no es una carrera: un recado, una cita o una visita al taller */
export function cumplir(e, id) {
  const antes = puestoJugador(e), q = avanzar(e, id); if (!q) return null; const dinero = q.bote ? ganar(e.bolsa, Math.round(q.bote * (1 + prima(e) / 100) / 10) * 10) : 0, pasa = q.sube ? mover(e, { antes, q, gana: true }) : [];
  if (abiertaDe(e, 'plaza') && puestoJugador(e) <= PLAZA) { avanzar(e, 'plaza'); pasa.push({ tipo: 'plaza', puesto: puestoJugador(e) }); } return { q, dinero, pasa, acaba: pasoDe(e)?.cap !== q.cap, abre: abre(e, q.id) };
}
