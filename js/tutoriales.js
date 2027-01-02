// La guía del juego. En la historia solo enseña lo que ya te has encontrado, con las mismas palabras que la tarjeta que lo presentó.
import { conocidos, enHistoria } from './camino.js';

/** Los modos de carrera: se explican al correr cada uno por primera vez, y aquí se pueden volver a leer */
export const MODOS_GUIA = [
  { icono: 'circuito', color: '#ff6a2b', nombre: 'Circuito', texto: 'Carrera a vueltas contra varios rivales. Gana quien cruza primero la meta.' },
  { icono: 'radares', color: '#3fe6d2', nombre: 'Radares', texto: 'Gana quien suma más velocidad al pasar bajo los radares, no quien llega primero.' },
  { icono: 'duelo', color: '#ffffff', nombre: 'Duelo', texto: 'Uno contra uno, contra un líder. Quien va delante tira de un hilo hasta ganarlo.' },
  { icono: 'travesia', color: '#ff6a2b', nombre: 'Travesía', texto: 'De un punto a otro de la isla. No hay segunda vuelta para arreglar un error.' },
  { icono: 'puertas', color: '#3fe6d2', nombre: 'Puertas', texto: 'El tiempo baja sin parar. Cada puerta que cruzas te da unos segundos más.' },
  { icono: 'caza', color: '#ff4a5f', nombre: 'Caza', texto: 'Tu rival sale con ventaja. Alcánzalo y pásalo antes de la meta.' },
  { icono: 'eliminacion', color: '#ff4a5f', nombre: 'Último fuera', texto: 'Cada pocos segundos queda fuera el último coche. Aguanta hasta el final.' },
  { icono: 'tropel', color: '#ff8a1e', nombre: 'Por parejas', texto: 'Parrilla llena. Lo que haga tu compañero también cuenta para ti.' },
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
/** Lo que se abre al acabar la historia */
export const LIBRE_GUIA = [
  { icono: 'tu', color: '#ffc92e', nombre: 'Ranking de los 100', texto: 'En Mapa → Ranking eliges a quién retar. Ganar da Respeto y te sube; perder lo quita y te baja.' },
  { icono: 'cara', color: '#ff4f6d', nombre: 'Las seis bandas', texto: 'En Mapa → Bandas ves sus cuatro rangos. Gana a los tres de un rango y se abre el siguiente.' },
  { icono: 'final', color: '#ff5a4f', nombre: 'Temporada de Ciudad Circuito', texto: 'Diez carreras por puntos para los diez mejores. Quien acaba primero es el número uno.' },
  { icono: 'bar', color: '#ff8a1e', nombre: 'Bar El Baifo', texto: 'Aquí están tus rivales y amigos entre carreras. Párate dentro del corro y escucha qué cuentan.' },
  { icono: 'atajo', color: '#ffc21a', nombre: 'Atajos', texto: 'Hay 43 en la isla y se marcan con puntos dorados al descubrirlos. Con todos, el Drago es tuyo.' },
];

/** La guía de quien juega: lo que conoce hasta ahora */
export function guiaDe(e) {
  const L = [{ titulo: enHistoria(e) ? 'Lo que ya conoces' : 'La isla', items: conocidos(e).map(S => ({ icono: S.icono, color: S.color, nombre: S.titulo, texto: S.que, como: S.como })) }];
  if (!enHistoria(e)) L.push({ titulo: 'Con la isla abierta', items: LIBRE_GUIA });
  L.push({ titulo: 'Tipos de carrera', items: MODOS_GUIA }); if (!enHistoria(e) || e.camino.n >= 3) L.push({ titulo: 'Quien corre contigo', items: ROLES_GUIA });
  return L;
}
