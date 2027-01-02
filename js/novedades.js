// Lo que cambia en cada versión, para contarlo al abrir el juego. Regla: cada parche nuevo añade aquí su entrada, la primera de la lista
// (una prueba falla si la versión del juego no tiene la suya). Frases cortas, sin tecnicismos, y cada una con su inglés en ingles.js.

export const NOVEDADES = [
  { version: '0.77', titulo: 'Cinco clases de copa', cambios: [
    ['Copas distintas', 'A vueltas, a una vuelta, mixta, contrarreloj y caza. Cada semana cambian, y los circuitos también.'],
    ['Contrarreloj', 'Diez a solas contra el reloj. Pasan los cinco mejores y hay una final.'],
    ['Caza', 'Ocho, uno contra uno. En cada ronda defiendes y atacas. Si quedáis uno a uno, deciden los metros.'],
    ['Presentación nueva', 'Cada copa tiene su trofeo, su entrada y su podio. La clasificación se mueve tras cada carrera.'],
    ['Aprende corriendo', 'Vuelve el tutorial de la primera carrera. Después, una cosa nueva en cada carrera.'],
  ] },
  { version: '0.76', titulo: 'Siempre al día', cambios: [
    ['Aviso de versión nueva', 'Cuando salga una actualización, el juego te avisa al abrirlo.'],
    ['Botón para actualizar', 'La instalas desde el propio aviso o desde la pausa, y tu partida se conserva.'],
  ] },
  { version: '0.75', titulo: 'Empieza la temporada', reinicio: true, cambios: [ // reinicio: todo el mundo empieza de cero, así que lo de antes ya no se cuenta
    ['Todo empieza de cero', 'El juego es otro: diez semanas de copas y, al acabar, otra temporada.'],
    ['Copas por invitación', 'Diez coches y cuatro carreras. Cada semana eliges cuál correr yendo hasta ella.'],
    ['Ranking de 200', 'Solo suma el podio de cada copa. Cuanto más subes, mejores copas te invitan.'],
    ['Apuestas', 'En cada distrito puedes jugarte dinero, un componente o el coche.'],
    ['Seis bandas', 'Cada una con su emblema, su distrito en el mapa y su forma de correr.'],
  ] },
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
export const sinVer = vista => { const L = NOVEDADES.filter(N => num(N.version) > num(vista || '0.72')), k = L.findIndex(N => N.reinicio); return L.slice(0, k < 0 ? 3 : Math.min(3, k + 1)); };
