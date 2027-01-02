// Lo que enseñan las pantallas de cada clase de copa: los tiempos de la contrarreloj, los cruces de la caza y el cuadro. Sin pantalla: devuelve datos, y los pinta js/cartel.js.
import { tiempo } from './marcador.js';
import { ABANDONA, PASAN, RONDAS, TIPOS } from './torneos.js';

export const segundos = s => s.toFixed(2).replace('.', ',');
/** Lo que pasó en cada mitad de un cruce, contado para ti. suyo: los metros de tu rival al atacar. mio: los tuyos */
export const defensa = suyo => suyo >= ABANDONA ? 'Abandonas' : suyo > 0 ? `Te atrapa a ${suyo} m de la meta` : `Llegas con ${-suyo} m de ventaja`;
export const ataque = mio => mio <= -ABANDONA ? 'Abandonas' : mio > 0 ? `Atrapado a ${mio} m de la meta` : `Te quedas a ${-mio} m`;
/** Lo que hace falta en el ataque para pasar de ronda */
export const falta = suyo => suyo > 0 ? `Para pasar tienes que atraparlo a más de ${suyo} m de la meta.` : `Para pasar, atrápalo o llega a menos de ${-suyo} m.`;
const porque = q => q.mio > 0 && q.suyo <= 0 ? 'Ganas las dos.' : q.mio <= 0 && q.suyo > 0 ? 'Pierdes las dos.' : `Uno a uno: deciden los metros, por ${q.dif}.`;

/** Un cruce de caza, a medias o acabado. q: R.duelo. nombre(id) */
export function hojaCruce(R, color, nombre) {
  const q = R.duelo, r = RONDAS[q.ronda], rival = nombre(q.rival), base = { color, cruce: true, rival: q.rival, sobre: `${r}: ${rival}` };
  if (!q.pata) return { ...base, titulo: q.suyo > 0 ? 'Te ha atrapado' : 'Has aguantado', txt: `Ahora se cambian los papeles: sales por detrás. ${falta(q.suyo)}`, filas: [['Defiendes', defensa(q.suyo), q.suyo <= 0], ['Atacas', 'Ahora', null]], boton: 'Atacar', no: 'A la calle' };
  return { ...base, titulo: q.gana ? q.ronda === 2 ? 'Ganas la final' : 'Pasas de ronda' : 'Quedas fuera', txt: q.suyo >= ABANDONA || q.mio <= -ABANDONA ? 'Has abandonado, y eso es perder el cruce.' : porque(q), filas: [['Defiendes', defensa(q.suyo), q.suyo <= 0], ['Atacas', q.suyo >= ABANDONA ? 'Sin correr' : ataque(q.mio), q.mio > 0]], boton: 'Ver el cuadro' };
}
/** El cuadro entero, con lo que aún no se ha corrido en blanco. C: { pilotos, rondas } */
export function hojaCuadro(C, { color, sobre, titulo, txt, boton, no = null, pie = '' }, nombre) {
  const col = [C.pilotos]; for (let k = 0; k < 2; k++) col.push(C.rondas[k] ? C.rondas[k].map(q => q.gana) : Array(4 >> k).fill(null)); const gana = C.rondas[2]?.[0].gana || null;
  return { color, sobre, titulo, txt, boton, no, pie, cuadro: col.map((L, k) => ({ titulo: RONDAS[k], filas: L.map(id => ({ nombre: id ? nombre(id) : '', yo: id === 'tu', cae: !!id && !!C.rondas[k] && !C.rondas[k].some(q => q.gana === id) })) })), campeon: gana && nombre(gana) };
}
/** Las filas de una contrarreloj. T: [[id, segundos]], de menos a más. corte: cuántos pasan */
export const filasCrono = (T, corte, fila) => T.map(([id, s], k) => ({ ...fila({ id, puesto: k + 1 }), pts: s >= ABANDONA ? '—' : tiempo(s), corte: !!corte && k === corte - 1, fuera: !!corte && k >= corte }));
/** Por qué se gana, en una frase, para quien va a correrla */
export const comoSeGana = tipo => TIPOS[tipo].gana;
export const fraseCrono = (R, mejor) => R.corte ? R.pasa ? `Haces el tiempo ${R.puesto} de 10. Pasas a la final.` : `Haces el tiempo ${R.puesto} de 10, y solo pasan ${PASAN}.` : R.puesto === 1 ? 'El mejor tiempo es tuyo. La copa también.' : `Te quedas a ${segundos(R.tiempos.find(q => q[0] === 'tu')[1] - mejor)} s del mejor.`;
