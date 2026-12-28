// Lo que te juegas con un teniente antes de correr contra él: nada, dinero, una mejora o el coche. Solo reglas, sin pantalla.
// Un coche perdido no se va para siempre: lo guarda quien te lo ganó, y vuelve con todo lo suyo el día que le vences.
import { COCHES } from './fisica.js';
import { ganar, INICIAL, MEJORAS, nivel, NIVELES, PRECIOS } from './economia.js';

export const JUSTO = .45; // tu coche tiene que valer al menos esta parte del suyo para que acepte
const miles = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const alta = (B, id) => Object.keys(MEJORAS).filter(k => nivel(B, id, k)).sort((a, b) => nivel(B, id, b) - nivel(B, id, a))[0], baja = (B, id) => Object.keys(MEJORAS).filter(k => nivel(B, id, k) < NIVELES).sort((a, b) => nivel(B, id, a) - nivel(B, id, b))[0];

/** Lo que se puede poner encima de la mesa. suyo: el coche del teniente; bote: lo que paga la prueba. Cada una: { id, nombre, gana, pierde, no }; no: por qué no se puede */
export function apuestas(B, id, suyo, bote) {
  const nombre = k => COCHES[k].nombre, sube = baja(B, id), quita = alta(B, id), tenia = B.coches.includes(suyo), d = Math.round(bote / 100) * 100;
  return [
    { id: 'nada', nombre: 'Nada', gana: 'Corres por la chapa, como siempre.', pierde: 'Si pierdes, no pasa nada.' },
    { id: 'dinero', nombre: 'Dinero', cuanto: d, gana: `Ganas ${miles(d)} más.`, pierde: `Pierdes ${miles(d)}.`, no: B.dinero < d ? `Te hacen falta ${miles(d)}.` : '' },
    { id: 'pieza', nombre: 'Una mejora', sube, quita, gana: sube ? `Tu ${nombre(id)} sube un nivel de ${MEJORAS[sube].nombre.toLowerCase()}.` : '', pierde: quita ? `Se lleva un nivel de ${MEJORAS[quita].nombre.toLowerCase()}.` : '', no: !quita ? 'Tu coche no lleva ninguna mejora que apostar.' : !sube ? 'Tu coche ya lo lleva todo al máximo.' : '' },
    { id: 'coche', nombre: 'Tu coche', mio: id, suyo, gana: tenia ? `Ya tienes su ${nombre(suyo)}: te paga ${miles(Math.round(PRECIOS[suyo] / 200) * 100)}.` : `Te quedas con su ${nombre(suyo)}.`, pierde: `Se queda con tu ${nombre(id)} hasta que le ganes.`, no: id === INICIAL ? 'Este coche es de Candelaria. No se apuesta.' : PRECIOS[id] < PRECIOS[suyo] * JUSTO ? `Su ${nombre(suyo)} vale mucho más que el tuyo. No acepta.` : '' },
  ];
}
/** Resuelve lo apostado y lo que quedara pendiente con ese teniente. zona: su territorio. Devuelve { dinero, frases } */
export function pagar(e, A, zona, gana) {
  const B = e.bolsa, L = [], di = (bien, txt) => L.push(bien ? { bien: true, txt } : { mal: true, txt }); let dinero = 0; const nombre = k => COCHES[k].nombre;
  if (A && A.id !== 'nada' && !A.no) {
    if (A.id === 'dinero') { if (gana) dinero = ganar(B, A.cuanto); else { dinero = -Math.min(B.dinero, A.cuanto); B.dinero += dinero; } di(gana, gana ? `La apuesta es tuya: ${miles(A.cuanto)} más.` : `Pierdes la apuesta: ${miles(-dinero)}.`); }
    if (A.id === 'pieza') { const M = B.mejoras[e.coche] ||= {}, k = gana ? A.sube : A.quita; M[k] = Math.max(0, Math.min(NIVELES, (M[k] || 0) + (gana ? 1 : -1))); if (!M[k]) delete M[k]; di(gana, gana ? `${MEJORAS[k].nombre} sube un nivel en tu ${nombre(e.coche)}.` : `Se lleva un nivel de ${MEJORAS[k].nombre.toLowerCase()} de tu ${nombre(e.coche)}.`); }
    if (A.id === 'coche') {
      if (gana && B.coches.includes(A.suyo)) { dinero = ganar(B, Math.round(PRECIOS[A.suyo] / 200) * 100); di(true, `Ya tenías su ${nombre(A.suyo)}: te paga ${miles(dinero)}.`); } else if (gana) { B.coches.push(A.suyo); di(true, `Su ${nombre(A.suyo)} es tuyo. Lo tienes en La Explanada.`); }
      else { B.coches = B.coches.filter(k => k !== A.mio); (B.fuera ||= {})[A.mio] = { zona, mejoras: B.mejoras[A.mio] || {} }; delete B.mejoras[A.mio]; e.coche = B.coches.filter(k => k !== INICIAL).sort((a, b) => PRECIOS[b] - PRECIOS[a])[0] || INICIAL; di(false, `Se queda con tu ${nombre(A.mio)}. Gánale y te lo devuelve. Sigues con tu ${nombre(e.coche)}.`); }
    }
  }
  if (gana) for (const [k, F] of Object.entries(B.fuera || {})) if (F.zona === zona) { recuperar(B, k); di(true, `Recuperas tu ${nombre(k)}, con todo lo que llevaba.`); }
  return { dinero, frases: L };
}
function recuperar(B, k) { const F = B.fuera[k]; delete B.fuera[k]; if (!B.coches.includes(k)) B.coches.push(k); const M = B.mejoras[k] ||= {}; for (const q in F.mejoras) M[q] = Math.max(M[q] || 0, F.mejoras[q]); if (!Object.keys(M).length) delete B.mejoras[k]; }
/** Al empezar otra vuelta a la isla, todo lo perdido vuelve a casa */
export const recuperarTodo = B => Object.keys(B.fuera || {}).forEach(k => recuperar(B, k));
