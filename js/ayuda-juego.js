// Cómo se juega, para leerlo con calma desde la pausa. Lo de conducir sale de las lecciones de la escuela.
import { LECCIONES } from './escuela.js';

const DE_LA_ESCUELA = { gas: 'Acelerar', giro: 'Girar', freno: 'Frenar', derrape: 'Derrapar', turbo: 'Turbo', equipo: 'Llamar a tu compañero', rebufo: 'Ir a rebufo', atajo: 'Atajos', romper: 'Romper cosas' };
const DE_LA_ISLA = [
  { id: 'guia', nombre: 'Por dónde ir', nota: 'La línea verde del suelo lleva siempre a lo siguiente de la historia. Si te desvías, toca el cuadro de arriba a la izquierda y vuelve a marcarse.' },
  { id: 'perder', nombre: 'Si pierdes', nota: 'Repite: cada derrota seguida afloja un poco al rival. Y una pieza nueva en el taller se nota siempre.' },
  { id: 'salirse', nombre: 'Si te sales', nota: 'Abre la pausa y elige Volver a la pista.' },
];
/** dedo: se juega tocando la pantalla. Si no, se explican las teclas */
export const comoSeJuega = dedo => [...LECCIONES.filter(l => DE_LA_ESCUELA[l.id]).map(l => ({ id: l.id, nombre: DE_LA_ESCUELA[l.id], nota: [dedo ? l.dedo : l.teclas, l.id === 'turbo' || l.id === 'rebufo' || l.id === 'atajo' || l.id === 'equipo' ? l.txt : ''].filter(Boolean).join(' ') })), ...DE_LA_ISLA];
