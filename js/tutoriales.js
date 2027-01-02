// La guía del juego: cómo funciona la temporada y lo que ya te has encontrado, con las mismas palabras que la tarjeta que lo presentó.
import { abierto, conocidos } from './camino.js';
import { TIPOS } from './torneos.js';

/** Los modos de carrera: se explican al correr cada uno por primera vez, y aquí se pueden volver a leer */
export const MODOS_GUIA = [
  { icono: 'circuito', color: '#ff6a2b', nombre: 'Circuito', texto: 'Carrera a vueltas contra varios rivales. Gana quien cruza primero la meta.' },
  { icono: 'radares', color: '#3fe6d2', nombre: 'Radares', texto: 'Gana quien suma más velocidad al pasar bajo los radares, no quien llega primero.' },
  { icono: 'duelo', color: '#ffffff', nombre: 'Duelo', texto: 'Uno contra uno. Quien va delante tira de un hilo hasta ganarlo.' },
  { icono: 'travesia', color: '#ff6a2b', nombre: 'Travesía', texto: 'De un punto a otro de la isla. No hay segunda vuelta para arreglar un error.' },
  { icono: 'puertas', color: '#3fe6d2', nombre: 'Puertas', texto: 'El tiempo baja sin parar. Cada puerta que cruzas te da unos segundos más.' },
  { icono: 'caza', color: '#ff4a5f', nombre: 'Caza', texto: 'Tu rival sale con ventaja. Alcánzalo y pásalo antes de la meta.' },
  { icono: 'eliminacion', color: '#ff4a5f', nombre: 'Último fuera', texto: 'Cada pocos segundos queda fuera el último coche. Aguanta hasta el final.' },
  { icono: 'tropel', color: '#ff8a1e', nombre: 'Tropel', texto: 'Parrilla llena y una sola vuelta. Busca un hueco limpio en la primera curva.' },
  { icono: 'crono', color: '#ffc92e', nombre: 'Contrarreloj', texto: 'Sin rivales, contra el reloj. Con la medalla de plata basta.' },
];
/** Lo que puede hacer quien corre contigo */
export const ROLES_GUIA = [
  { icono: 'atajo', color: '#ffc92e', nombre: 'Baquiano', texto: 'Conoce la isla: cada atajo que tomas te llena más el turbo. Así corre Guaci.' },
  { icono: 'alisios', color: '#3fe6d2', nombre: 'Rompevientos', texto: 'Se pone delante de ti para darte rebufo y que corras más.' },
  { icono: 'defensa', color: '#ff4a5f', nombre: 'Cierrapuertas', texto: 'Frena a quien intenta adelantarte por detrás.' },
  { icono: 'picon', color: '#ff8a1e', nombre: 'Abrepuertas', texto: 'Ataca a quien llevas delante para abrirte hueco.' },
  { icono: 'taller', color: '#62e86b', nombre: 'Manitas', texto: 'Endereza tu chapa en plena carrera y te pasa algo de turbo.' },
];
/** Cómo funciona la temporada. Lo mismo que cuentan las pantallas grandes, en corto */
export const TEMPORADA_GUIA = [
  { icono: 'circuito', color: '#ffc21a', nombre: 'El calendario', texto: 'Una temporada son diez semanas. En cada semana corres una copa, la que tú elijas.' },
  { icono: 'podio', color: '#ffc92e', nombre: 'Las copas', texto: 'Cada una se corre en un distrito y es de una clase, siempre en circuitos distintos. Solo el podio suma en el Ranking.' },
  ...Object.values(TIPOS).map(T => ({ icono: T.icono, color: '#ffc92e', nombre: `Copa: ${T.nombre}`, texto: `${T.corto} ${T.gana}` })),
  { icono: 'tu', color: '#3fe6d2', nombre: 'El Ranking', texto: 'Solo suma el podio de cada copa. Los puntos valen una temporada: cuando vuelve esa semana, lo nuevo sustituye a lo de antes.' },
  { icono: 'cara', color: '#62e86b', nombre: 'Las invitaciones', texto: 'La Copa 100 es para todo el mundo. La 250 pide estar entre los 140 primeros, la 500 entre los 80 y la 1000 entre los 40.' },
  { icono: 'caza', color: '#ff4a5f', nombre: 'Los Grandes', texto: 'Hay cuatro al año, para los 100 primeros. Son los que más puntos dan, y en todos corre quien va número uno.' },
  { icono: 'final', color: '#ff5a4f', nombre: 'El campeonato', texto: 'Si acabas el calendario entre los diez primeros, corres diez carreras en Ciudad Circuito. Después empieza otra temporada y conservas tu puesto.' },
  { icono: 'apuesta', color: '#ffe14a', nombre: 'Las apuestas', texto: 'Una por distrito. Te juegas dinero, un componente o el coche. Un coche perdido vuelve cuando le ganas a quien lo tiene.' },
  { icono: 'atajo', color: '#ffc21a', nombre: 'Atajos', texto: 'Hay 43 en la isla y se marcan con puntos dorados al descubrirlos. Con todos, el Drago es tuyo.' },
];

/** La guía de quien juega: la temporada, lo que conoce hasta ahora y los tipos de carrera */
export function guiaDe(e) {
  const L = [{ titulo: 'Cómo funciona la temporada', items: TEMPORADA_GUIA }, { titulo: 'Lo que ya conoces', items: conocidos(e).map(S => ({ icono: S.icono, color: S.color, nombre: S.titulo, texto: S.que, como: S.como })) }, { titulo: 'Tipos de carrera', items: MODOS_GUIA }];
  if (abierto(e, 'equipo')) L.push({ titulo: 'Quien corre contigo', items: ROLES_GUIA }); return L;
}
