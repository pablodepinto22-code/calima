// La libreta de Guaci. Con los tres de abajo de un territorio vencidos, alguien del barrio le cuenta algo del camino y ella se apunta una indicación.
// Con una nota de una banda se puede reconocer el cara a cara y el duelo contra su jefe; con dos, también su prueba de Ciudad Circuito; con las tres, el barrio graba su saludo para la radio del ferri.
// Las notas se quedan para siempre, aunque la isla cambie de manos. Reglas y textos, sin pantalla.
import { BANDAS, caidos, ZONAS_MAPA, zonasDe } from './conquista.js';

const X = 'tu', G = 'guaci', V = 'acto';
// donde: la parte del jefe a la que se refiere la indicación. Sin él, vale para cualquiera
const nota = (titulo, quien, ve, dice, apunta, donde = null) => ({ titulo, quien, ve, dice, apunta, donde });
export const NOTAS = {
  flores: nota('La silla de cocina', 'nieves', 'Nieves tiene una silla en el balcón, con una pata sobre una baldosa de otro color.', 'Mi marido me movía la silla cada vez que fregaba. Acabé pegando la baldosa para saber dónde volver a ponerla.', 'Los Tejados. Busca la salida antes de girar.', 'cara'),
  mirador: nota('Una curva cada vez', 'maruca', 'Maruca ha escrito catorce puntos en el margen de la hoja. En tres ha puesto una coma.', 'En casa me llaman Punto y Coma por cómo hablo. Es que, si no respiro, me gasto el aire antes del final.', 'Mirador Alto. Deja espacio para la esquina que sigue.', 'duelo'),
  costa: nota('Las sábanas de Yurena', 'yurena', 'Tres sábanas tendidas por tamaños. La tercera siempre se hincha un poco después.', 'Mi hija sabía que su abuelo venía en coche por la ropa. El aire movía la primera antes de oírse el motor.', 'Guarda turbo para la cuesta. Yaiza suele gastarlo ahí.'),
  muelle: nota('Los dieciocho segundos', 'tanausu', 'Tanausú tiene una columna de tiempos y otra de nombres. En una línea pone «amarillo».', 'Los años se me olvidan. Los tiempos, si me los dices con el color del coche, casi nunca.', 'Ronda del Faro. Cuenta las salidas entre las grúas.', 'cara'),
  naves: nota('La puerta que suena', 'saray', 'Una persiana vibra al otro lado del almacén. Dos segundos después aparece la primera furgoneta.', 'Mis hijos me decían que tenía ojos en la nuca. Los dejé creerlo hasta que cumplieron veinte.', 'La Bocana. Frena antes de perder de vista la salida.', 'duelo'),
  playa: nota('Una marca de sal', 'lola', 'Lola ha señalado en la ventanilla hasta dónde llegó el agua un invierno.', 'Cada vez que lavo el coche le repaso la marca con el dedo. Aquí la gente tiene poca memoria para el agua.', 'Llueve en La Bocana. Acaba de frenar antes de girar.', 'duelo'),
  campanario: nota('Ventanas abiertas', 'zoraida', 'Zoraida duerme de día. Al despertar abre las ventanas hasta que oye el primer coche que sube.', 'Si hay niebla, yo bajo hasta la primera casa. Desde allí siempre se ve la siguiente.', 'El Pinar. De una referencia a la siguiente.', 'cara'),
  lagar: nota('Sitio para girar', 'abian', 'Abián echa a rodar un tonel vacío y lo recoge al otro lado de la puerta.', 'Si intento meterlo de golpe, me como el marco. Mi padre puso la puerta ancha por si yo tardaba en aprender.', 'Acantilados del Norte. Deja margen por fuera.', 'duelo'),
  cumbre: nota('La taza fría', 'yone', 'Yone guarda dos tazas idénticas. La primera se le quedó pegada al guante una mañana de helada.', 'Una vez bajé con las llaves de la casa de arriba en el bolsillo y tuve que hacer el viaje dos veces.', 'Donde el suelo cambia, vuelve a buscar agarre.'),
  colada: nota('Los guantes de Toñi', 'toni', 'Dos guantes juntos. Uno es tres números más grande que el otro.', 'Mi hijo aprendió en una tarde a medir el hierro caliente. Para aprender a dejarlo enfriar tardó tres años.', 'La Fragua. Reserva freno para el siguiente anillo.', 'cara'),
  cono: nota('La entrevista más corta', 'romulo', 'Rómulo pregunta a Tino qué hace cuando alguien le gana por dentro. Tino cierra la puerta del taller.', 'He apuntado «Le molesta». Mañana le pregunto si quiere corregir algo de la entrevista.', 'Tino se abre al frenar. Mira el interior del anillo.', 'duelo'),
  volcan: nota('El jueves', 'haridian', 'En el plano de Haridian hay dos caminos al campo de fútbol. El largo tiene una cruz en cada casa.', 'Por el corto llega Ayoze a tiempo. Por el largo recoge a los otros diez.', 'Al salir a la recta, endereza antes de dar turbo.'),
  cristal: nota('Un cristal limpio', 'davinia', 'Davinia enseña dos fotos. En una, la grúa del fondo parece cruzar la carretera.', 'Si ampliaba la primera foto, parecía que Nira se iba a dar una torta. Fue la vuelta más rápida del día.', 'Línea Alta. Mira la calle bajo las grúas.', 'cara'),
  obsidiana: nota('Lo que dura una décima', 'fabio', 'Fabio pone dos cronómetros en marcha y le da uno a Guaci.', 'Cuando creas que has contado diez segundos, para el tuyo. Luego prueba a hacerlo mientras buscas la llave del coche.', 'En Línea Alta, deja el reloj para la meta.', 'cara'),
  nudo: nota('El semáforo de Arístides', 'aristides', 'Una maqueta de cajas de fruta. La autopista cabe en dos. Las Torres, en seis.', 'El coche que traigas de la autopista tiene que caber también aquí.', 'Nudo Norte. Suelta antes de entrar en las torres.', 'duelo'),
  terminal: nota('La última maleta', 'teguise', 'Teguise guarda una etiqueta sin destino. Cada noche la hace pasar una última vez por la cinta.', 'Cuando cierras las puertas ya no oyes los motores. Se oye una rueda pequeña, de maleta, que nunca va derecha.', 'Al rodear la torre, busca la siguiente salida.', 'cara'),
  plataforma: nota('Manual de Tenesor', 'tenesor', 'Entre «salida» y «regreso», en el manual hay un dibujo de dos bicicletas.', 'Una vez nos quedamos sin combustible en las dos puntas de la pista. Desde entonces hay un plan alternativo.', 'En La Llanura, guarda turbo para una recta larga.', 'duelo'),
  aero: nota('El haz de Fátima', 'fatima', 'Fátima apunta un faro contra la pared. Da marcha atrás, y la luz sube por encima de la puerta.', 'Mi padre me decía que para saber si estás mirando bien hay que dar unos cuantos pasos atrás.', 'Del malpaís a la recta, apunta lejos al salir.', 'duelo'),
};
// Lo que dice cada jefe al verte ensayar su prueba de Ciudad Circuito, y lo que apunta Guaci
const ENSAYO = {
  risco: ['burla', '¿Te has estudiado la calle desde un balcón? Eso es trampa. Aparta, que yo miro desde la azotea.', 'Salitre al revés. La ventaja se recorta al salir.'],
  bajamar: ['normal', 'Os he oído desde la mesa de la radio. He puesto un segundo auricular.', 'En Salitre Corto se apelotonan. Entra con margen.'],
  brezo: ['serio', 'Habéis apuntado hasta dónde se levanta la bruma. Eso cambia cada noche. Deja sitio en el margen.', 'Trazado Sur en sentido inverso. Mira las señales.'],
  picon: ['risa', '¿Me dejáis la libreta? ¡Una foto de las cuatro curvas y os la devuelvo!', 'Óvalo mojado. Cuenta a quién llevas detrás.'],
  alisios: ['normal', 'En la página cuatro habéis puesto que pierdo dos décimas. En la segunda vuelta pierdo una. ¿Me prestas el lápiz?', 'El Erizo se retuerce después de la primera curva.'],
  cero: ['normal', 'Me gusta que apuntéis dónde acaba la recta. Casi todo el mundo se limita a apuntar dónde está el radar.', 'Lo que suma es la velocidad al cruzar el control.'],
};
const J = b => BANDAS[b].jefe.toLowerCase(), barrio = (b, titulo, ...L) => ['barrio:' + b, { titulo, cuando: 'menu', sinCoches: true, si: (e, q, h) => notasDe(h, b).length === 3, lineas: L.map(([q, g, txt]) => [q === 0 ? J(b) : q, g, txt]) }];
/** Las indicaciones que ya tiene de una banda, en el orden en que las consiguió */
export const notasDe = (h, b) => h.notas.filter(z => ZONAS_MAPA[z].banda === b);
/** Apunta el territorio si ya han caído los tres de abajo. Verdadero si es una nota nueva */
export function apuntarNota(h, e, z) { if (!NOTAS[z] || h.notas.includes(z) || caidos(e, z) < 3) return false; h.notas.push(z); return true; }
/** ¿Se puede reconocer esta prueba? P: la prueba. Devuelve lo que ha apuntado Guaci, o null */
export function indicacion(h, P) {
  const jefazo = /^(cara|duelo):/.test(P.id) || P.pisoRival === 4, L = notasDe(h, P.banda); if (!jefazo && !P.final || L.length < (P.final ? 2 : 1)) return null; if (P.final) return ENSAYO[P.banda][2];
  const parte = /^(cara|duelo):/.test(P.id) ? P.id.split(':')[0] : 'duelo', z = L.filter(q => !NOTAS[q].donde || NOTAS[q].donde === parte).pop(); return z ? NOTAS[z].apunta : 'De esta no tengo página. Dale una vuelta con calma y la escribimos.';
}
/** Quién se acuerda de su barrio al volver por él en otra temporada. Solo si conserva las tres notas de la banda y ese alguien ha cambiado de sitio */
const RECUERDA = { risco: ['fayna', 'Ahora el pan me sube solo. Lo que no sé es cómo bajar el horno.'], bajamar: ['tanausu', 'Aquí hay cuatro salidas. Me he traído al del puerto para que me ayude a contar.'], brezo: ['belen', 'Me ha dejado Fayna las llaves. ¿Tú sabes a qué hora hay que encender esto?'], picon: ['isora', 'Adivina quién ha encontrado otra arandela junto a la rampa.'], alisios: ['sira', 'Sigo llevando agenda. Ahora, si alguien llega tarde, se le va el barco.'], cero: ['vera', 'Equipaje de mano debajo del asiento. La carretera da unas vueltas tremendas.'] };

export const ESCENAS_LIBRETA = {
  ...Object.fromEntries(Object.entries(NOTAS).map(([z, N]) => ['nota:' + z, { titulo: N.titulo, cuando: 'despues', lineas: [[V, 'normal', N.ve], [N.quien, 'normal', N.dice], [G, 'normal', N.apunta]] }])),
  ...Object.fromEntries(Object.entries(ENSAYO).map(([b, [g, dice]]) => ['ensayo:' + b, { titulo: 'Un ensayo', cuando: 'antes', lineas: [[J(b), g, dice]] }])),
  ...Object.fromEntries([
    barrio('risco', 'Radio Rebufo: Los Riscos', [V, 'normal', 'Yaiza acerca el micro al teléfono. Se oye a su abuela, y la tele.'], [0, 'risa', 'Dice que a quien baje del barco con miedo le guarda sitio al lado de ella.'], [G, 'normal', '¿Y qué más?'], [0, 'risa', 'Que la silla buena es para ella.']),
    barrio('bajamar', 'Radio Rebufo: La Dársena', [0, 'normal', 'Puerto a cubierta. Hay sitio para dos vehículos más.'], [G, 'sorpresa', '¿Quién ha dicho tres?'], [0, 'normal', 'Mi hermano. … Tres, entonces.']),
    barrio('brezo', 'Radio Rebufo: El Brezal', [V, 'normal', 'La cabina está en silencio. Una cucharilla vibra contra un vaso.'], [0, 'normal', 'A quienes llegáis en el primer barco, os esperamos en el lagar. Hay sopa.'], [G, 'normal', '¿Algo más?'], [0, 'serio', 'Sí. Bajad la voz al pasar por el Campanario. Zoraida duerme.']),
    barrio('picon', 'Radio Rebufo: El Picón', [V, 'normal', 'Se oye un silbato, y a mucha gente gritando.'], [0, 'risa', '¡Mi hermano ha parado un penalti!'], [G, 'sorpresa', '¿Y tú estás en el campo?'], [0, 'risa', '¿Dónde quieres que esté? Hoy he cerrado el taller.']),
    barrio('alisios', 'Radio Rebufo: Las Torres', [V, 'normal', 'Nira ha grabado su saludo tres veces. La última le ha salido perfecta. Pide oír la primera.'], [0, 'risa', 'Para quienes bajáis del barco… perdón, me está haciendo cosquillas un perro en la rodilla.'], [G, 'risa', 'Esta es la que quieres, ¿verdad?'], [0, 'normal', 'Esta.']),
    barrio('cero', 'Radio Rebufo: Los Hangares', [0, 'serio', 'Atención a los vehículos de la cubierta baja. La salida se hará por orden de llegada.'], [G, 'risa', 'Arminda, eso lo dice ya el barco.'], [0, 'normal', 'Ya. Pues que tengan buen viaje.']),
  ]),
  correcciones: { titulo: 'Correcciones', cuando: 'menu', si: (e, q, h) => h.notas.length === 18 && Object.keys(BANDAS).every(b => h.vistas.includes('barrio:' + b)), lineas: [
    [X, 'normal', '«Correcciones».'], [G, 'normal', 'La primera es tuya. En la Cuesta de las Flores pusiste que la salida se veía desde la tercera ventana.'], [X, 'normal', '¿Y desde cuál se ve?'], [G, 'burla', 'Desde la tercera, si mides lo que mides tú. Nieves necesita subir un cojín a la silla.'], [X, 'sorpresa', '¿Has llamado a las dieciocho calles para comprobarlo todo?'],
    [G, 'risa', 'No. Llamé a dos. Las otras dieciséis llamaron en cuanto se enteraron de que podían corregirme.'], [V, 'normal', 'Al abrir la hoja se despliega un papel tres veces mayor que la libreta. Debajo de cada enmienda hay una firma.'], [G, 'pena', 'Con lo fácil que me parecía dejarle sitio a todo el mundo.'], [X, 'normal', 'Dale la vuelta.']] },
  ...Object.fromEntries(Object.entries(RECUERDA).map(([b, [q, dice]]) => ['archivo:' + b, { titulo: 'Del primer año', cuando: 'antes', lineas: [[q, 'normal', dice], [G, 'normal', 'Esta nota es del primer año. Veamos qué parte de la carretera sigue donde la dejamos.']] }])),
};
export const zonasConNota = (h, b) => zonasDe(b).filter(z => h.notas.includes(z)).length;
