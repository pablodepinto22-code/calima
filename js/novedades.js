// Lo que cambia en cada versión, para contarlo al abrir el juego. Regla: cada parche nuevo añade aquí su entrada, la primera de la lista
// (una prueba falla si la versión del juego no tiene la suya). Frases cortas, sin tecnicismos, y cada una con su inglés en ingles.js.
import { DE_ANTES, PASOS } from './camino.js';

export const NOVEDADES = [
  { version: '0.74', titulo: 'Más claro y a la vista', cambios: [
    ['Cuenta atrás', 'El 3, 2, 1 de la salida y de la pausa vuelve a verse.'],
    ['Secundarias', 'Tienen su pestaña en el mapa, salen en grande y se presentan al empezarlas.'],
    ['Desafíos', 'Su propia pestaña en el mapa, con iconos más grandes.'],
    ['Frenadas', 'Se entra a 80 km/h y sale un aviso. Los Frenos de Basalto se ganan en una carrera.'],
    ['Novedades', 'Cada versión nueva te cuenta sus cambios al abrir el juego.'],
  ] },
  { version: '0.73', titulo: 'La historia en abanico', cambios: [
    ['Historia más larga', 'Once capítulos, con hasta tres misiones principales abiertas a la vez.'],
    ['Ranking vivo', 'Ganar te sube y perder te baja. Hay retos y quien te pisa los talones.'],
    ['Misiones explicadas', 'Antes de empezar: qué hacer, qué ganas y qué pasa si fallas.'],
  ] },
];

const num = v => String(v).split('.').reduce((n, x) => n * 1000 + (+x || 0), 0);
/** Las entradas que quien juega aún no ha visto, de la más nueva a la más antigua. vista: la última versión que se le contó */
export const sinVer = vista => NOVEDADES.filter(N => num(N.version) > num(vista || '0.72')).slice(0, 3);
/** Las misiones principales nuevas que una partida empezada dio por hechas sin llegar a verlas */
export const perdidas = (e, historia) => e.camino.libre ? [] : PASOS.filter(q => !DE_ANTES.includes(q.id) && e.camino.hechos.includes(q.id) && !historia.vistas.includes(q.id) && !historia.tutoriales.includes('plan:' + q.id));
