// Cómo se juega, para leerlo con calma desde la pausa. Lo de conducir sale de las lecciones de la escuela, para no contarlo de dos maneras
import { LECCIONES } from './escuela.js';

const DE_LA_ESCUELA = { gas: 'Acelerar', giro: 'Girar', freno: 'Frenar', derrape: 'Derrapar', turbo: 'Turbo', equipo: 'Llamar a tu compañero', rebufo: 'Ir a rebufo', atajo: 'Atajos', romper: 'Romper cosas' };
const DE_LA_ISLA = [
  { id: 'correr', nombre: 'Empezar una carrera', nota: 'Toda la isla está abierta desde el minuto 1. Abre el mapa, elige cualquier prueba y sigue la línea del suelo.' },
  { id: 'respeto', nombre: 'Respeto, líderes y campeonato', nota: 'Ganar sube tu Respeto y abre tu banda y los 6 líderes en el orden que quieras. Al vencerlos se abre el Campeonato de 10 carreras contra Vargas.' },
  { id: 'banda', nombre: 'Tu banda y fichajes', nota: 'Las 48 secundarias dan fichajes tras ganar, descuentos permanentes de taller, doble Respeto o vales gratis para entrenar a tu equipo.' },
  { id: 'mejorar', nombre: 'Mejorar el coche', nota: 'Con lo que ganas, pasa por el taller o La Explanada. Los contratos de taller rebajan piezas y coches para siempre.' },
  { id: 'rodaje', nombre: 'Rodaje limpio', nota: 'En la calle, rueda a 50 km/h o más sin chocar. Cada coche gana 150, 300 y 600 al recorrer 500, 1.000 y 2.000 m en una salida.' },
  { id: 'perder', nombre: 'Si algo sale mal', nota: 'Si te sales, elige Volver a la pista en la pausa. Si se rompe el coche, en unos segundos vuelves a correr.' },
];
/** dedo: se juega tocando la pantalla. Si no, se explican las teclas */
export const comoSeJuega = dedo => [...LECCIONES.filter(l => DE_LA_ESCUELA[l.id]).map(l => ({ id: l.id, nombre: DE_LA_ESCUELA[l.id], nota: [dedo ? l.dedo : l.teclas, l.id === 'turbo' || l.id === 'rebufo' || l.id === 'atajo' || l.id === 'equipo' ? l.txt : ''].filter(Boolean).join(' ') })), ...DE_LA_ISLA];
