// Cómo se juega, para leerlo con calma desde la pausa. Lo de conducir sale de las lecciones de la escuela.
import { LECCIONES } from './escuela.js';

const DE_LA_ESCUELA = { gas: 'Acelerar', giro: 'Girar', freno: 'Frenar', derrape: 'Derrapar', turbo: 'Turbo', equipo: 'Llamar a tu compañero', rebufo: 'Ir a rebufo', atajo: 'Atajos', romper: 'Romper cosas' };
const DE_LA_ISLA = [
  { id: 'ranking', nombre: 'Ranking dinámico de 100', nota: 'Empiezas fuera del Top 100. Gana a rivales de tu categoría para subir Respeto; el resto de pilotos también suben y bajan tras cada jornada.' },
  { id: 'piramides', nombre: 'Escalafones de 4 rangos', nota: 'Cada una de las 6 bandas tiene 3 rangos de 3 pilotos + su Líder (Top 7). Vence a 3 del mismo rango para desbloquear el rango superior y escalar más rápido.' },
  { id: 'guia', nombre: 'Modo Automático o Elegir', nota: 'En Mapa → Ranking puedes dejar el Modo Automático para que el juego te guíe, o elegir rival manualmente con Ir en coche o Correr ya.' },
  { id: 'banda', nombre: 'Tu banda de 4 rangos', nota: 'Recluta pilotos sin banda y de otras bandas tras ganarles. Colócalos en Rangos I, II y III (3 por rango) para sumar +Respeto, −Taller y +Dinero.' },
  { id: 'temporada', nombre: 'Temporada Profesional (Top 10)', nota: 'Al entrar en el Top 10 se abre Ciudad Circuito: 10 carreras por puntos. Solo ganando la temporada puedes adelantar a Vargas al puesto #1.' },
  { id: 'perder', nombre: 'Si algo sale mal', nota: 'Si te sales, elige Volver a la pista en la pausa. Si un rival corre demasiado, mejora piezas en el Taller o compra un coche de clase superior en La Explanada.' },
];
/** dedo: se juega tocando la pantalla. Si no, se explican las teclas */
export const comoSeJuega = dedo => [...LECCIONES.filter(l => DE_LA_ESCUELA[l.id]).map(l => ({ id: l.id, nombre: DE_LA_ESCUELA[l.id], nota: [dedo ? l.dedo : l.teclas, l.id === 'turbo' || l.id === 'rebufo' || l.id === 'atajo' || l.id === 'equipo' ? l.txt : ''].filter(Boolean).join(' ') })), ...DE_LA_ISLA];
