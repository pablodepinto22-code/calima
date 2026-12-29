// Cómo se juega, para leerlo con calma desde la pausa. Lo de conducir sale de las lecciones de la escuela, para no contarlo de dos maneras
import { LECCIONES } from './escuela.js';

const DE_LA_ESCUELA = { gas: 'Acelerar', giro: 'Girar', freno: 'Frenar', derrape: 'Derrapar', turbo: 'Turbo', equipo: 'Llamar a tu compañero', rebufo: 'Ir a rebufo', atajo: 'Atajos', romper: 'Romper cosas' };
const DE_LA_ISLA = [
  { id: 'correr', nombre: 'Empezar una carrera', nota: 'Abre el mapa y elige una: la guía del suelo te lleva. Al llegar, haz lo que pide el cartel, como parar en la parrilla o pasar deprisa.' },
  { id: 'conquistar', nombre: 'Conquistar territorios', nota: 'Vence a dos de los tres de abajo y saldrá el teniente. Gánale y el territorio es tuyo. Con los tres de una banda, corres contra su jefe.' },
  { id: 'mejorar', nombre: 'Mejorar el coche', nota: 'Con lo que ganas, ve al taller. Los rivales también preparan sus coches según avanzas: si te quedas atrás, mejora antes de seguir.' },
  { id: 'rodaje', nombre: 'Rodaje limpio', nota: 'En la calle, rueda a 50 km/h o más sin chocar. Al ir más despacio se pausa. Cada coche gana 150, 300 y 600 al recorrer 500, 1.000 y 2.000 m en una salida.' },
  { id: 'perder', nombre: 'Si algo sale mal', nota: 'Si te sales, elige Volver a la pista en la pausa. Si se rompe el coche, en unos segundos vuelves a correr.' },
];
/** dedo: se juega tocando la pantalla. Si no, se explican las teclas */
export const comoSeJuega = dedo => [...LECCIONES.filter(l => DE_LA_ESCUELA[l.id]).map(l => ({ id: l.id, nombre: DE_LA_ESCUELA[l.id], nota: [dedo ? l.dedo : l.teclas, l.id === 'turbo' || l.id === 'rebufo' || l.id === 'atajo' || l.id === 'equipo' ? l.txt : ''].filter(Boolean).join(' ') })), ...DE_LA_ISLA];
