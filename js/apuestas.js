// Las carreras de apuestas. En cada distrito hay alguien de su banda que se juega algo contra ti, uno contra uno: dinero, un componente o el coche, si los dos valen parecido.
// Con cada copa cambian los rivales. Un coche perdido no se va para siempre: lo guarda quien te lo ganó, y vuelve con todo lo suyo el día que le vences. Solo reglas.
import { COCHES } from './fisica.js';
import { apuntar, montadas, PIEZA, SISTEMAS_COCHE } from './componentes.js';
import { ganar, INICIAL, nivel, NIVELES, NO_SE_VENDE, PRECIOS } from './economia.js';
import { CIRCUITOS_DE } from './distritos.js';
import { BANDAS_META, BANDAS_ORDEN, CORREDOR_DE, CORREDORES, puestoJugador } from './ranking.js';
import { destrezaDe, nivelDe } from './liga.js';
import { azar } from './ruido.js';

/** Dos coches son parejos si el más barato vale al menos tres cuartas partes del otro */
export const PAREJO = .75;
export const parejos = (a, b) => Math.min(PRECIOS[a], PRECIOS[b]) / Math.max(PRECIOS[a], PRECIOS[b]) >= PAREJO;
const miles = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'), nombre = k => COCHES[k].nombre;
const SISTEMAS = Object.keys(SISTEMAS_COCHE);
/** El componente que ganarías: el primero que falta del sistema que menos llevas. Y el que perderías: el último del que más llevas */
const falta = (B, id) => { const s = SISTEMAS.filter(k => nivel(B, id, k) < NIVELES).sort((a, b) => nivel(B, id, a) - nivel(B, id, b))[0]; return s && SISTEMAS_COCHE[s].piezas.find(p => !montadas(B.mejoras[id], s).includes(p.id))?.id; };
const sobra = (B, id) => { const s = SISTEMAS.filter(k => nivel(B, id, k)).sort((a, b) => nivel(B, id, b) - nivel(B, id, a))[0]; return s && montadas(B.mejoras[id], s).at(-1); };

/** El coche que trae quien apuesta: uno parecido al tuyo que no tengas. Si los tienes todos, uno de los parecidos */
function suCoche(e, r) { const L = Object.keys(PRECIOS).filter(k => !NO_SE_VENDE.includes(k) && k !== e.coche && k !== INICIAL && !e.bolsa.fuera?.[k]).sort((a, b) => Math.abs(Math.log(PRECIOS[a] / PRECIOS[e.coche])) - Math.abs(Math.log(PRECIOS[b] / PRECIOS[e.coche]))).slice(0, 6), N = L.filter(k => !e.bolsa.coches.includes(k) && parejos(k, e.coche)), M = N.length ? N : L; return M[Math.floor(r() * M.length)]; }
/** La apuesta de un distrito, o null si esta semana ya se ha corrido. { id, banda, quien, coche, modo, circuito, hora, nivel, destreza, bote, revancha } */
export function apuestaDe(e, banda, tuyo) {
  const mio = Object.entries(e.bolsa.fuera || {}).find(([, F]) => F.zona === banda); if (!mio && e.liga.apuestas.includes(banda)) return null;
  const r = azar((e.semilla || 7) * 37 + BANDAS_ORDEN.indexOf(banda) * 5147 + e.liga.copas * 1297 + (e.liga.apuestas.includes(banda) ? 91 : 0)); r(); r(); const yo = puestoJugador(e), gente = CORREDORES.filter(c => c.banda === banda && c.piso < 4 && !e.banda.miembros.some(m => m.id === c.id)).sort((a, b) => Math.abs(a.puestoBase - yo) - Math.abs(b.puestoBase - yo)).slice(0, 5);
  const quien = mio?.[1].quien && CORREDOR_DE[mio[1].quien] ? mio[1].quien : (gente[Math.floor(r() * gente.length)] || CORREDOR_DE[BANDAS_META[banda].jefeId]).id, L = CIRCUITOS_DE[banda].cara, q = L[Math.floor(r() * L.length)], n = nivelDe(yo, tuyo), bote = Math.round((500 + (n / 100) ** 1.6 * 9000) / 100) * 100;
  return { id: 'apuesta:' + banda, banda, quien, coche: suCoche(e, r), modo: q.modo === 'circuito' && r() < .5 ? 'duelo' : q.modo, circuito: q.circuito, hora: q.hora, nivel: Math.max(4, Math.min(100, tuyo + 1)), destreza: Math.min(1.02, destrezaDe(e, yo) + .03), bote, revancha: mio?.[0] || null };
}
export const apuestasDe = (e, tuyo) => BANDAS_ORDEN.map(b => apuestaDe(e, b, tuyo)).filter(Boolean);

/** Lo que se puede poner encima de la mesa. Cada una: { id, nombre, cuanto, gana, pierde, no }; no: por qué no se puede */
export function opciones(e, A) {
  const B = e.bolsa, id = e.coche, gana = falta(B, id), pierde = sobra(B, id), suyo = A.coche, tenia = B.coches.includes(suyo), dinero = (k, n, cual) => ({ id: k, nombre: cual, cuanto: n, gana: `Ganas ${miles(n)}.`, pierde: `Pierdes ${miles(n)}.`, no: B.dinero < n ? `Te hacen falta ${miles(n)}.` : '' });
  return [
    dinero('poco', A.bote, 'Algo de dinero'), dinero('mucho', A.bote * 3, 'Mucho dinero'),
    { id: 'pieza', nombre: 'Un componente', suya: gana, tuya: pierde, gana: gana ? `Ganas: ${PIEZA[gana].nombre} para tu ${nombre(id)}.` : '', pierde: pierde ? `Pierdes: ${PIEZA[pierde].nombre}.` : '', no: !pierde ? 'Tu coche no lleva ningún componente que apostar.' : !gana ? 'Tu coche ya lo lleva todo.' : '' },
    { id: 'coche', nombre: 'El coche', mio: id, suyo, gana: tenia ? `Ya tienes su ${nombre(suyo)}: te paga ${miles(PRECIOS[suyo] / 2)}.` : `Te quedas con su ${nombre(suyo)}.`, pierde: `Se queda con tu ${nombre(id)} hasta que le ganes.`, no: id === INICIAL ? 'El Cernícalo es de Candelaria. No se apuesta.' : NO_SE_VENDE.includes(id) ? 'Este coche es único. No se apuesta.' : !parejos(id, suyo) ? `Su ${nombre(suyo)} y tu ${nombre(id)} no son parejos.` : '' },
  ];
}
/** Resuelve lo apostado. O: la opción elegida, o null si solo se corría por recuperar un coche. Devuelve { dinero, frases } */
export function pagar(e, A, O, gana) {
  const B = e.bolsa, L = [], di = txt => L.push(gana ? { bien: true, txt } : { mal: true, txt }); let dinero = 0; if (!e.liga.apuestas.includes(A.banda)) e.liga.apuestas.push(A.banda);
  if (O && !O.no) {
    if (O.cuanto) { if (gana) dinero = ganar(B, O.cuanto); else { dinero = -Math.min(B.dinero, O.cuanto); B.dinero += dinero; } di(gana ? `La apuesta es tuya: +${miles(O.cuanto)}.` : `Pierdes la apuesta: ${miles(-dinero)}.`); }
    if (O.id === 'pieza') { const p = PIEZA[gana ? O.suya : O.tuya], M = B.mejoras[e.coche] ||= {}; if (gana) { apuntar(M, p.id); M[p.sistema] = Math.min(NIVELES, (M[p.sistema] || 0) + 1); } else { const q = montadas(M, p.sistema).filter(k => k !== p.id); M[p.sistema] = q.length; if (q.length) (M.orden ||= {})[p.sistema] = q; else { delete M[p.sistema]; if (M.orden) delete M.orden[p.sistema]; } if (M.ajuste) delete M.ajuste[p.id]; } di(gana ? `${p.nombre}: montado en tu ${nombre(e.coche)}.` : `${p.nombre}: ya no está en tu ${nombre(e.coche)}.`); }
    if (O.id === 'coche') {
      if (gana && B.coches.includes(O.suyo)) { dinero = ganar(B, PRECIOS[O.suyo] / 2); di(`Ya tenías su ${nombre(O.suyo)}: te paga ${miles(dinero)}.`); } else if (gana) { B.coches.push(O.suyo); di(`Su ${nombre(O.suyo)} es tuyo. Lo tienes en el taller.`); }
      else { B.coches = B.coches.filter(k => k !== O.mio); (B.fuera ||= {})[O.mio] = { zona: A.banda, quien: A.quien, mejoras: B.mejoras[O.mio] || {} }; delete B.mejoras[O.mio]; e.coche = [...B.coches].sort((a, b) => PRECIOS[b] - PRECIOS[a])[0] || INICIAL; di(`${CORREDOR_DE[A.quien].nombre} se queda con tu ${nombre(O.mio)}. Gánale y te lo devuelve. Sigues con tu ${nombre(e.coche)}.`); }
    }
  }
  if (gana && A.revancha && B.fuera?.[A.revancha]) { const k = A.revancha; recuperar(B, k); di(`Recuperas tu ${nombre(k)}, con todo lo que llevaba.`); }
  return { dinero, frases: L };
}
function recuperar(B, k) { const F = B.fuera[k]; delete B.fuera[k]; if (!B.coches.includes(k)) B.coches.push(k); B.mejoras[k] = { ...F.mejoras, ...B.mejoras[k] }; if (!Object.keys(B.mejoras[k]).length) delete B.mejoras[k]; }
