// Los seis líderes del Top 7. Solo hablan cuando les plantas cara, y quien pierde cuenta lo que vio la noche del accidente (caso.js).
// A un líder se llega venciendo a los tres de su Rango III o entrando en el Top 10: lo que se dice depende de por dónde has venido.
import { ganadosEnPiso } from './ranking.js';

const X = 'tu', P = 'polvo', M = 'mateo', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', BR = 'bruno';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas });
const despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });
const porRangos = b => e => ganadosEnPiso(e, b, 3) >= 3, porPuesto = b => e => ganadosEnPiso(e, b, 3) < 3;

export const ESCENAS_LLAVES = {
  // --- Risco Vivo: Mateo ---
  'banda:risco': antes('Cima de Risco Vivo',
    [M, 'risa', 'Has barrido a mi gente. Veamos si aguantas a su líder sin frenar.', porRangos('risco')],
    [M, 'risa', 'Llegas por el Ranking, sin pasar por mi gente. Pues empiezas por lo más difícil.', porPuesto('risco')],
    [X, 'serio', 'Quítate del medio, Mateo. Necesito tu sitio en el Top 7.']),
  'pierde:risco': despues('Aprende la bajada', [M, 'risa', 'Te faltó valor en las curvas rápidas, {n}. Cuando controles ese coche, vuelve.']),
  'hilo:risco': despues('El refuerzo',
    [M, 'normal', 'Qué ritmo. El mismo de aquella final: yo salía dos filas detrás de ti.'],
    [M, 'serio', 'En la parrilla me fijé en su coche. Llevaba una barra de acero en el costado. Eso pesa y no da velocidad: solo sirve para dar golpes.'],
    [X, 'serio', '¿Y por qué no lo dijiste?'],
    [M, 'pena', 'Porque nadie me preguntó. Ahora lo firmo donde haga falta.']),

  // --- Bajamar: Doramas ---
  'banda:bajamar': antes('Muelle de hierro',
    [D, 'serio', 'Has pasado por todos los míos, {n}. Ahora aguanta mi ritmo.', porRangos('bajamar')],
    [D, 'serio', 'Traes buen puesto, {n}. En el muelle eso no pesa nada. Aguanta mi ritmo.', porPuesto('bajamar')],
    [X, 'serio', 'No pido respeto gratis. He venido a ganármelo en el asfalto.']),
  'pierde:bajamar': despues('Demasiado peso', [D, 'serio', 'Te has ido largo. En Bajamar hay que tener paciencia. Vuelve cuando controles el coche.']),
  'hilo:bajamar': despues('La frecuencia',
    [D, 'normal', 'Bien corrido. Sigues teniendo lo que tenías, {n}.'],
    [D, 'serio', 'Aquella noche mi radio cogía la de su equipo. Dos curvas antes del golpe, Vargas preguntó si las cámaras de la recta ya estaban apagadas.']),

  // --- Brezo: Ubay ---
  'banda:brezo': antes('Niebla cerrada',
    [U, 'serio', 'Mi Rango III no ha podido contigo. Entra en la niebla conmigo sin levantar el pie.', porRangos('brezo')],
    [U, 'serio', 'No conoces a los míos ni este monte. Entra en la niebla conmigo sin levantar el pie.', porPuesto('brezo')],
    [X, 'normal', 'Te sigo hasta el vértice, Ubay.']),
  'pierde:brezo': despues('La montaña manda', [U, 'normal', 'Has dudado medio segundo. En Brezo medio segundo es perder.']),
  'hilo:brezo': despues('La denuncia',
    [U, 'normal', 'Trazada limpia, sin un solo fallo.'],
    [U, 'serio', 'Polvo denunció el choque aquella misma noche y yo firmé con él. La archivaron antes del amanecer. Guardo una copia.'],
    [P, 'serio', 'Yo tampoco la olvidé, {n}. Por eso te guardé el sitio cinco años: faltaba quien pudiera ganarle en la pista.']),

  // --- Picón: Tino ---
  'banda:picon': antes('Hierro al rojo',
    [T, 'risa', '¡Me has tumbado a los tres del Rango III! ¡Ahora mano a mano hasta que hierva el aceite!', porRangos('picon')],
    [T, 'risa', '¿Vienes directo a por mí? ¡Eso es tener prisa! ¡Mano a mano hasta que hierva el aceite!', porPuesto('picon')],
    [X, 'furia', 'Ponte delante y escucha mi escape, Tino.']),
  'pierde:picon': despues('Falta motor', [T, 'risa', '¡Te he pasado por encima! Vuelve al taller y ponle chispa a eso.']),
  'hilo:picon': despues('El asfalto',
    [T, 'serio', 'Nadie me había frenado tan tarde en el cono.'],
    [T, 'normal', 'Yo paré a sacarte del coche aquella noche, {n}. Miré el suelo: tus marcas de frenada estaban. De las suyas, ni una. Vargas no intentó parar.']),

  // --- Los Alisios: Nira ---
  'banda:alisios': antes('Cuestión de décimas',
    [N, 'burla', 'Mi gente pierde por décimas. Yo no pierdo, {n}.', porRangos('alisios')],
    [N, 'burla', 'Has llegado muy alto en el Ranking, {n}. Pero aquí manda la precisión pura.', porPuesto('alisios')],
    [X, 'serio', 'Pues deja de hablar y mira el crono, Nira.']),
  'pierde:alisios': despues('Insuficiente', [N, 'burla', 'Te falta mucho para el Top 7. Mejora esa trazada y vuelve.']),
  'hilo:alisios': despues('Los tiempos',
    [N, 'serio', 'Impecable. Como tus tiempos de aquella final: Vargas me los pidió la víspera, vuelta a vuelta.'],
    [N, 'serio', 'Le sacabas dos décimas en todas. Sabía que no podía ganarte. Conservo la hoja, y es tuya. Llévate también mi Alisio: te hará falta en Ciudad Circuito.']),

  // --- Kilómetro Cero: Bruno ---
  'banda:cero': antes('La última barrera',
    [BR, 'serio', 'Kilómetro Cero, {n}. Si quieres mirar de frente a Vargas, pásame antes.'],
    [X, 'furia', 'Corrías en su equipo la noche que me sacó. Hoy ajustamos cuentas.']),
  'pierde:cero': despues('Todavía no', [BR, 'serio', 'Si no puedes conmigo, Vargas te destrozará en las diez rondas. Vuelve con más coche.']),
  'hilo:cero': despues('La telemetría',
    [BR, 'pena', 'Éramos del mismo equipo. Me mandó perder la telemetría y le dije que sí. Pero no la perdí: la guardé.'],
    [BR, 'serio', 'El volante de Vargas gira hacia ti medio segundo antes del golpe. Aquí la tienes. Haz con ella lo que yo no me atreví a hacer.']),
};
