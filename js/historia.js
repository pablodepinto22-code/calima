// La historia de Rebufo: quién habla, qué dice y cuándo toca. Solo datos y reglas, sin pantalla.
// Hace veinticinco años la Vuelta de Calima se cortó en una noche de polvo. El hilo de meta se partió en seis trozos, uno por banda.
// Alguien manda cada año una carta sin firma: «Se busca a alguien que corra y que sepa parar». Este año le llega a quien juega. La escribe Bentor, que ganó la última Vuelta sin parar a ayudar y espera que alguien le gane. Cada año deja su coche en una cuneta con las luces puestas y le escribe a quien se para: eso hizo quien juega, y perdió una carrera por ello.
// La Vuelta sale de Ciudad Circuito y acaba allí. Desde aquella noche la cierra una verja con seis cerrojos: cada jefe guarda una llave, con su trozo de hilo por llavero. Solo se abre una noche al año, para quien trae la carta. Quien ganó la última Vuelta tiene una séptima llave, y nadie se acuerda.
// Esa noche, en la recta de boxes, los seis jefes y Polvo se lo quitan todo a quien juega y cierran. Con el coche viejo de Candelaria toca recuperarlo banda a banda, reunir las seis llaves, abrir la verja y volver a correr contra Polvo donde empezó todo. Las bandas se ganan en cualquier orden, así que cada escena se entiende sin las demás.
import { guiando, toca } from './primeros.js';
import { BANDAS, FINALISIMA, campeon, dueloListo, dueno, ganadas, caidos, polvoListo, porGanar, PRUEBAS, retoDe, sale, SUYOS, tenienteDe, terminada, vencidos, ZONAS_MAPA, zonasDe } from './conquista.js';
import { ESCENAS_NUEVAS } from './escenas.js';
import { ESCENAS_MANDOS } from './tenientes.js';
import { CUANTOS } from './atajos.js';
import { PELDANOS } from './escalera.js';

export const GENTE = {
  tu: { nombre: 'Tú', oficio: 'Quien conduce', color: '#ffc92e', casa: true }, // el nombre lo pone la hoja de inscripción
  candelaria: { nombre: 'Candelaria', oficio: 'La del taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: B.nombre, color: B.color, banda: b }])),
  ...Object.fromEntries(Object.values(PELDANOS).map(Q => [Q.id, { nombre: Q.nombre, oficio: Q.apodo, color: BANDAS[ZONAS_MAPA[Q.casa].banda].color, banda: ZONAS_MAPA[Q.casa].banda }])),
  polvo: { nombre: 'Polvo', oficio: 'Sin banda', color: '#e0b07a' }, bentor: { nombre: 'Bentor', oficio: 'El padre de Nira', color: '#e0b07a' },
};
const X = 'tu', C = 'candelaria', G = 'guaci', Y = 'yaiza', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', A = 'arminda', PO = 'polvo';

// La noche de la Vuelta, tal y como la cuenta cada banda al dar su trozo
// La noche de la última Vuelta, contada en orden con el recuerdo de cada banda
const NOCHE = [
  ['brezo', 'Unos faros se salieron en la última curva.'], ['bajamar', 'El Cernícalo avisó por radio.'], ['risco', 'Y paró a doscientos metros de la meta.'],
  ['picon', 'Candelaria bajó con un cable.'], ['cero', 'Sacó a Arminda de entre las rocas.'], ['alisios', 'Ganó otro, y escondió la copa.'],
];
const recuerdo = b => NOCHE.filter(n => n[0] === b).map(n => n[1]);
// recuerdos: lo que se cuenta antes de hablar, con la escena en tono de foto antigua. capitulo: la escena abre capítulo. cuando: en qué momento puede salir. si: además, qué tiene que haber pasado. lineas: quién, con qué gesto y qué dice
export const ESCENAS = {
  // La primera noche. Lo que se quedan aquí es lo que se recupera, banda a banda (SE_QUEDA, en noche.js)
  // {n} es el nombre de quien juega, y {a}, sus apellidos
  prologo: { titulo: 'La noche del hilo', capitulo: 1, cuando: 'cine', lineas: [
    [A, 'serio', 'Ciudad Circuito. Se abre una noche al año, y esta noche cuento siete coches para seis bandas. Quien sobre, que empiece a andar.'],
    [X, 'normal', 'Me llamo {n}. Me ha llegado una carta: «Se busca a alguien que corra y que sepa parar».'],
    [Y, 'risa', '¡Una carta! ¡Con su sellito! ¿Y para volver a casa qué usas, una paloma?'],
    [N, 'burla', 'El Alisio es precioso. Es una pena verlo conducido por alguien que lee el correo.'],
    [T, 'furia', '¡Yo a eso le saco el motor en cuatro minutos! ¡Tres, si no chilla!'],
    [D, 'serio', 'Nadie de aquí manda cartas. En mi puerto, lo que llega sin remite va al agua.'],
    [U, 'serio', 'Que sepa parar… Hace mucho que nadie dice eso en voz alta en esta isla.'],
    [A, 'furia', '¡Ubay, cállate! Y tú, media vuelta. Es lo único gratis que te vas a llevar.'],
    [X, 'serio', 'He cruzado el mar para correr. ¿Dónde me pongo?'] ] },
  'prologo:apuesta': { titulo: 'La apuesta', cuando: 'cine', lineas: [
    [PO, 'serio', 'Enséñame esa carta.'],
    [A, 'sorpresa', '¿Polvo? Tú nunca hablas con quien viene.'],
    [PO, 'normal', '… Has venido. Con cuatro palabras y sin firma, y has venido.'],
    [X, 'serio', '¿Sabes quién la escribió?'],
    [PO, 'furia', 'Sé quién la va a romper. Tu coche, tu dinero y tu nombre contra el hilo entero. Corro yo.'],
    [G, 'serio', '{n}, no. A ese no le ha ganado nadie en veinticinco años. Di que no. Di que te duele la barriga.'],
    [X, 'normal', 'Hecho.'],
    [G, 'pena', 'Hecho, dice. Vale. Pues me pongo el cinturón. Los dos cinturones.'],
    [Y, 'risa', '¡Que ha dicho que sí! ¡Motores!'] ] },
  'prologo:cae': { titulo: 'Quien llega detrás', cuando: 'cine', lineas: [
    [PO, 'serio', 'Cobrad.'],
    [N, 'burla', 'Las llaves del Alisio. Mañana le cambio la tapicería, que huele a perder.'],
    [T, 'furia', '¡El motor de repuesto, a mi taller! ¡Y las herramientas! ¡Y esa llave inglesa, que es muy mona!'],
    [Y, 'risa', 'Tus ruedas me las quedo yo. Tranqui, que las saco a pasear todas las noches.'],
    [D, 'serio', 'El dinero. El del calcetín también. Siempre hay calcetín.'],
    [U, 'serio', 'El turbo se viene al monte. No sigas las huellas.'],
    [A, 'furia', 'Y el volante, a mi pared. ¡Fuera! Ciudad Circuito se cierra: seis cerrojos, seis llaves, una para cada banda. Aquí no vuelves a entrar.'],
    [X, 'furia', 'Volveré a por todo. Pieza a pieza.'],
    [PO, 'normal', 'Eso dicen siempre. Coge el ferri. … Y toma tu carta.'] ] },
  'prologo:embiste': { titulo: 'A doscientos metros', cuando: 'cine', lineas: [
    [G, 'furia', '¡Te ha echado de la carretera! ¡Ibas delante, {n}! ¡Lo he visto!'],
    [PO, 'serio', 'Doscientos metros. Quien no llega a la meta, no gana. Yo no puse esa regla.'],
    [A, 'serio', 'Yo no he visto ningún golpe. ¿Alguien ha visto un golpe?'],
    [Y, 'burla', 'Se me ha metido arena en un ojo. En los dos. Una lástima.'],
    [N, 'burla', 'El Alisio, para mí. Ya le quitaré las abolladuras.'],
    [T, 'furia', '¡El motor, mío! ¡Y si protestas, los asientos también!'],
    [D, 'serio', 'El dinero. Las ruedas. El turbo. Hasta el volante. Todo.'],
    [A, 'furia', '¡Y cerrad la verja! Seis cerrojos, seis llaves, una para cada banda. Aquí no vuelve a entrar.'],
    [X, 'furia', 'Volveré a por todo. Pieza a pieza.'],
    [PO, 'normal', 'Eso dicen siempre. Coge el ferri. … Y toma tu carta.'] ] },
  'prologo:taller': { titulo: 'El coche de la lona', cuando: 'cine', recuerdos: [
    'La última Vuelta de Calima. La isla entera en una noche, con la meta en Ciudad Circuito.', 'Candelaria iba en cabeza, con este mismo coche.', 'Entonces se levantó la calima.',
    'Cerraron la verja con seis llaves. De cada una cuelga un trozo del hilo de la meta.', 'Y el coche, bajo una lona. Hasta hoy.'], lineas: [
    [C, 'serio', 'Siéntate, que tiemblas. ¿Te lo han quitado todo? A mí también, una noche. Me llamo Candelaria.'],
    [X, 'pena', '{n}. Vine por una carta. No sé ni de quién.'],
    [C, 'sorpresa', '«Que corra y que sepa parar»… ¿Quién te ha dado a ti esto?'],
    [X, 'normal', 'Nadie. Llegó a mi casa. ¿Por qué te has puesto así?'],
    [C, 'serio', 'Por nada. El café, que está frío. Enséñame las manos. … Valen para conducir.'],
    [C, 'furia', 'Llévatelo. Tiene más óxido que chapa y la puerta se cae, pero a esos seis les daba pánico. ¡Que se lo vuelva a dar!'],
    [X, 'serio', 'Quiero volver a correr contra Polvo. Allí mismo.'],
    [C, 'serio', 'Pues necesitas abrir la verja. Seis jefes, seis llaves, cada una con su trozo de hilo. Y ninguno la suelta por las buenas.'],
    [G, 'furia', 'Ruedas, dinero, motor, turbo, volante, el Alisio… y seis llaves. ¡Vamos a por todas!'],
    [C, 'normal', 'Empieza por Yaiza, en Los Riscos. Quítale las calles, luego la llave, y que te devuelva lo tuyo.'] ] },

  // --- La primera vez que corres contra cada banda
  'banda:risco': { titulo: 'Risco Vivo', cuando: 'antes', lineas: [
    [Y, 'risa', '¡{n}! ¡Pero si has vuelto! ¡Y en una lata de sardinas! ¿Eso se conduce o se empuja?'],
    [X, 'serio', 'Llevas puestas mis ruedas.'],
    [Y, 'burla', 'Agarran de maravilla. Se nota que las tratabas bien. ¿Las quieres? ¡Quítame las tres calles!'],
    [Y, 'sorpresa', 'Espera. ¿Ese coche es… el de Candelaria? ¿Y arranca?'],
    [G, 'risa', 'Se le ha borrado la sonrisa. Frena antes de la esquina y sal con todo, que está mirando el coche y no la calle.'] ] },
  'banda:bajamar': { titulo: 'Bajamar', cuando: 'antes', lineas: [
    [D, 'serio', 'La salida del puerto está por allí. Te lo dije una vez. No repito.'],
    [X, 'normal', 'Vengo a por mi dinero.'],
    [D, 'furia', 'Pagué con él la pintura de la grúa. Es esa. La que tienes encima.'],
    [X, 'burla', 'Bonito color. Me debes una grúa.'],
    [D, 'serio', '… Hacía años que nadie me contestaba. No te acostumbres.'],
    [G, 'serio', 'Entre contenedores no se ve la salida de la curva. Mira el minimapa y no lo empujes: pesa el doble.'] ] },
  'banda:picon': { titulo: 'Picón', cuando: 'antes', lineas: [
    [T, 'furia', '¡Tu motor está en mi banco, en trocitos! ¡Le he puesto nombre y todo!'],
    [X, 'sorpresa', '¿Qué nombre?'],
    [T, 'risa', '¡{n}! ¡Porque hace mucho ruido y no va a ninguna parte! ¡JA!'],
    [X, 'burla', '¿Y ya sabes volver a montarlo?'],
    [T, 'furia', '¡Pues claro que sé! ¡Me sobran tres piezas, pero eso es normal! ¡ARRANCA!'],
    [G, 'serio', 'Tino te va a embestir. Pásalo por donde no esté mirando.'] ] },
  'banda:brezo': { titulo: 'Brezo', cuando: 'antes', lineas: [
    [U, 'serio', 'Te oí hace una hora. Todo el monte te oyó. Conduces como quien tira una vajilla.'],
    [X, 'normal', 'Tienes mi turbo.'],
    [U, 'normal', 'Lo tengo colgado de un pino. Cuando sopla, canta.'],
    [X, 'serio', 'Dijiste que nadie habla de parar en esta isla. ¿Por qué?'],
    [U, 'furia', 'Dije demasiado. Corre. Y si te pierdes, que sea en silencio.'],
    [G, 'serio', 'Horquillas, barrancos y ni una segunda oportunidad. Frena con tiempo.'] ] },
  'banda:alisios': { titulo: 'Los Alisios', cuando: 'antes', lineas: [
    [N, 'burla', 'Qué detalle. Subir hasta aquí solo para ver tu coche de cerca. Mira, pero no toques.'],
    [X, 'furia', 'Bájate de él.'],
    [N, 'serio', 'Mi padre ganó la última Vuelta. En esta isla hay un apellido arriba y muchos debajo. El tuyo, {a}, ni sale en la lista.'],
    [X, 'normal', '¿Y él qué dice de cómo conduces?'],
    [N, 'furia', '… Eso no es asunto tuyo. A la línea. Ya.'],
    [G, 'furia', 'Está conduciendo TU coche, {n}. Pégate a su rebufo y no la sueltes.'] ] },
  'banda:cero': { titulo: 'Kilómetro Cero', cuando: 'antes', lineas: [
    [A, 'furia', '¡Te quité hasta el nombre! ¿Con qué permiso pisas mi autopista?'],
    [X, 'serio', '{n}. Se escribe como suena.'],
    [A, 'serio', 'Qué boca. Me recuerdas a alguien que tampoco sabía callarse. Conducía ese mismo coche.'],
    [X, 'normal', 'Candelaria habla muy poco.'],
    [A, 'pena', 'Antes no. Antes cantaba. Pregúntale por la última curva, a ver qué cara pone. … ¡Venga, arranca!'],
    [G, 'serio', '¿Qué última curva? Luego lo pienso. Esto es autopista: guarda turbo para las rectas.'] ] },

  // --- El duelo por cada trozo
  'reto:risco': { titulo: 'El trozo del retrovisor', cuando: 'antes', lineas: [
    [Y, 'furia', '¡Mis tres calles! ¡Tres! ¿Sabes lo que me va a decir mi abuela?'],
    [X, 'burla', '¿Que frenes antes?'],
    [Y, 'serio', '… Eso es justo lo que me va a decir. ¿La conoces o qué?'],
    [Y, 'furia', 'Llevo toda la vida oyendo cómo corría ella. Por una noche quiero que hablen de mí. Tú y yo. Ahora.'] ] },
  'reto:bajamar': { titulo: 'La marea baja', cuando: 'antes', lineas: [
    [D, 'furia', 'Has echado a mi gente de mis muelles. A mi gente. De mis muelles.'],
    [X, 'normal', 'Tu gente me ha saludado al salir.'],
    [D, 'serio', 'Lo sé. Les he preguntado por qué. Dicen que tú paras en los pasos de cebra.'],
    [D, 'furia', 'Hay quien grita. Yo hundo. Al faro. Y despídete de tierra firme.'] ] },
  'reto:picon': { titulo: 'La caja de herramientas', cuando: 'antes', lineas: [
    [T, 'furia', '¡Me has dejado sin calles! ¡A mí! ¡Te voy a planchar contra el quitamiedos!'],
    [X, 'normal', 'Tino, aquí no hay quitamiedos.'],
    [T, 'risa', '¡Mejor todavía!'],
    [T, 'serio', 'Mi padre subía a por la gente que se caía. Yo soy quien la tira. Alguien tenía que darle trabajo, ¿no?'],
    [G, 'sorpresa', 'Eso ha sido lo más triste que he oído gritar en mi vida.'] ] },
  'reto:brezo': { titulo: 'Sobre el acantilado', cuando: 'antes', lineas: [
    [U, 'serio', 'Has corrido por todo mi monte y ya no haces ruido. Eso me preocupa.'],
    [X, 'normal', 'He tenido buen maestro. Aunque no quisiera.'],
    [U, 'furia', 'Aquí no hay arcén. Si te sales, no voy a parar a mirar.'],
    [X, 'serio', 'Yo sí pararía.'],
    [U, 'pena', '… Ya. Eso es lo que me da miedo de ti.'] ] },
  'reto:alisios': { titulo: 'El nombre de lo alto', cuando: 'antes', lineas: [
    [N, 'furia', '¡Me has hecho quedar en ridículo delante de toda la ciudad! ¡A mí!'],
    [X, 'normal', 'Nadie se ríe de ti, Nira.'],
    [N, 'serio', 'Mi padre ha encendido la tele, ha visto que perdía y la ha apagado. Sin una palabra. Preferiría que se riera.'],
    [N, 'furia', 'La ciudad entera, bajo la lluvia. Esta vez va a tener que mirar hasta el final.'] ] },
  'reto:cero': { titulo: 'La deuda', cuando: 'antes', lineas: [
    [A, 'furia', 'Veinticinco años sin perder. ¡Veinticinco! ¿Y vas a ser tú?'],
    [X, 'serio', '¿Qué pasó en la última curva, Arminda?'],
    [A, 'serio', 'Que yo iba tercera y quería ir primera. Es lo único que le he contado a nadie, y ya me arrepiento.'],
    [X, 'normal', 'Cuéntame el resto.'],
    [A, 'furia', 'Gáname y hablo. Pero no me vas a ganar. ¡Arranca!'] ] },

  // --- Cada trozo trae un recuerdo de aquella noche
  'hilo:risco': { titulo: 'La foto', cuando: 'despues', recuerdos: recuerdo('risco'), lineas: [
    [Y, 'serio', 'Vale. VALE. Has ganado. Mi llave de la verja, con su trozo de hilo. Y esto, que iba en el llavero: una foto.'],
    [X, 'sorpresa', 'Es el Cernícalo. Parado, con la puerta abierta. ¡A doscientos metros de la meta!'],
    [Y, 'serio', 'La hizo mi abuela. Aquí siempre se dijo que Candelaria se asustó. Pero quien se asusta no deja el motor en marcha.'],
    [X, 'normal', '¿Tu abuela se lo ha dicho a alguien?'],
    [Y, 'pena', 'A mí. Mil veces. Y yo le decía: «Sí, abuela, sí». Tengo que llamarla.'],
    [Y, 'risa', 'Toma tus ruedas, pesadilla. Y me voy contigo. A Polvo le tengo yo más ganas que tú.'] ] },
  'hilo:bajamar': { titulo: 'La radio del puerto', cuando: 'despues', recuerdos: recuerdo('bajamar'), lineas: [
    [D, 'normal', 'Tenía quince años y me dejaban la radio del puerto. Lo último que dijo el Cernícalo fue: «Paro. Hay luces abajo».'],
    [X, 'serio', '¿Y nunca lo contaste?'],
    [D, 'pena', 'Nadie me preguntó. Luego pasó un año. Luego diez. Cuanto más tardas en decir algo, más pesa.'],
    [X, 'normal', 'Acabas de decirlo.'],
    [D, 'risa', 'Y no se ha hundido el muelle. Tu dinero, y mi llave: la grúa la pago yo. Llevo años cerrando puertas. Me apetece ver una abierta.'] ] },
  'hilo:picon': { titulo: 'El cable', cuando: 'despues', recuerdos: recuerdo('picon'), lineas: [
    [T, 'normal', 'Al día siguiente fui con mi padre y la grúa. Entre las rocas de la última curva había un coche blanco con un cable atado.'],
    [T, 'serio', 'El cable era del Cernícalo. Alguien tiró de aquel coche hasta quemar el embrague. A pulso. De noche.'],
    [X, 'normal', '¿Quién te pidió que te callaras?'],
    [T, 'pena', 'Candelaria. Llorando. Yo tenía ocho años y me dio un caramelo. ¡Llevo gritando desde entonces para no contarlo!'],
    [T, 'risa', '¡Pues ya está! ¡Qué a gusto! Toma tu motor y mi llave. El motor va mejor que antes. Ha sido sin querer.'] ] },
  'hilo:brezo': { titulo: 'Lo que se vio desde arriba', cuando: 'despues', recuerdos: recuerdo('brezo'), lineas: [
    [U, 'normal', 'Desde el pinar se ve Ciudad Circuito entera. Mi madre vio unos faros salirse en la última curva y apagarse entre las rocas.'],
    [U, 'serio', 'El coche que iba primero frenó. El segundo pasó por el mismo sitio, aflojó… y siguió.'],
    [X, 'sorpresa', '¿El segundo también lo vio?'],
    [U, 'pena', 'A quien paró lo llamaron cobarde. A quien siguió le dieron la copa. Por eso vivo en el monte. Los pinos no dan copas.'],
    [U, 'normal', 'Ten tu turbo. Cantaba mejor aquí. Y la llave: en el monte no hay puertas, a mí no me sirve.'],
    [U, 'normal', 'Y un secreto: hay atajos tapados. Si una pared deja pasar luz por las rendijas, no frenes.'] ] },
  'hilo:alisios': { titulo: 'La copa del armario', cuando: 'despues', recuerdos: recuerdo('alisios'), lineas: [
    [N, 'normal', 'Ha mirado hasta el final. He perdido, y ha dicho: «Bien frenado». Dos palabras. Es un récord.'],
    [N, 'pena', 'Aquella noche cruzó la meta primero y no celebró nada. Metió la copa en un armario y cerró con llave.'],
    [N, 'normal', 'Decía que esa Vuelta la había ganado otra persona. Yo creía que era modestia.'],
    [X, 'normal', '¿Y ahora qué crees?'],
    [N, 'serio', 'Que nunca le he preguntado. Toma dos llaves: la del Alisio, que siempre fue tuyo, y la de la verja. Y corro contigo, {n}. Si me haces hueco.'] ] },
  'hilo:cero': { titulo: 'Las luces de abajo', cuando: 'despues', recuerdos: recuerdo('cero'), lineas: [
    [A, 'pena', 'Las luces de las rocas eran las mías. Mandaron parar por el polvo, y yo no paré.'],
    [A, 'pena', 'Oí un motor que se iba. Y luego otro que se apagaba. Era ella, bajando con un cable y cantando para que no me durmiera.'],
    [A, 'pena', 'Perdió la Vuelta por mí. Y cuando la isla la llamó cobarde, yo estaba delante. Y me callé.'],
    [X, 'serio', 'Entonces díselo a la isla. No a mí.'],
    [A, 'normal', 'Tu volante. Mi llave. Y tu nombre, {n}, que lo has escrito tú en mi asfalto. La verdad la contaré yo, delante de quien haga falta.'] ] },

  // --- En el taller, según avanzas
  hilos1: { titulo: 'La primera llave', capitulo: 2, cuando: 'menu', si: e => e.rendidas.length >= 1, lineas: [
    [C, 'risa', '¡Una llave! Con su trozo de hilo y todo. Trae, que la cuelgo donde la vea. Quedan cinco cerrojos.'],
    [X, 'normal', 'Candelaria, ¿qué pasó aquella noche?'],
    [C, 'serio', 'Que se levantó polvo. Pásame la llave del doce.'],
    [G, 'serio', 'Eso no es una respuesta. Lo sabes tú, {n}, lo sé yo y lo sabe la llave del doce.'],
    [C, 'normal', 'Ya te sabes el oficio, así que no te llevo más de la mano. La isla entera está en el mapa: tú eliges por dónde.'] ] },
  hilos3: { titulo: 'El coche de la cuneta', capitulo: 4, cuando: 'menu', si: e => e.rendidas.length >= 3, lineas: [
    [G, 'normal', 'He mirado tu carta al trasluz. El papel es de las hojas de tiempos de la Vuelta. Hace veinticinco años que no se imprimen.'],
    [G, 'serio', 'O sea, que la escribió alguien de aquella noche. Pero ¿por qué a ti? ¿Tú has parado alguna vez?'],
    [X, 'serio', 'Una. El año pasado, al otro lado del mar. Iba en cabeza y había un coche en la cuneta con las luces puestas.'],
    [X, 'pena', 'Bajé a ayudar. Me adelantaron todos. Perdí la carrera, el equipo y a la mitad de mis amigos.'],
    [C, 'pena', '¿Y te arrepientes?'],
    [X, 'normal', 'Todas las noches. Y volvería a hacerlo.'],
    [C, 'normal', '… Ven aquí. Que te ajusto el asiento. Que lo llevas fatal.'] ] },
  hilos5: { titulo: 'Falta uno', capitulo: 6, cuando: 'menu', si: e => e.rendidas.length >= 5, lineas: [
    [C, 'normal', 'Cinco. Mira, el nudo me sale solo. Las manos se acuerdan.'],
    [X, 'normal', 'Sé que paraste. Sé que había luces abajo.'],
    [C, 'pena', 'Paré. Y me quedé sin copa, sin carreras y sin nombre. ¿Te suena?'],
    [X, 'serio', 'Me suena.'],
    [C, 'pena', 'Pues te digo lo que a mí no me dijo nadie: hiciste bien. … Lo que me dolió no fue perder. Fue quién no paró.'],
    [G, 'sorpresa', '¿Quién?'],
    [C, 'serio', 'Mi mejor amigo. Y no se hable más, que falta un trozo.'] ] },
  isla: { titulo: 'Seis llaves, un hilo', capitulo: 7, cuando: 'menu', si: e => terminada(e), recuerdos: NOCHE.map(n => n[1]), lineas: [
    [A, 'serio', 'He llamado a la radio, al puerto y al periódico. Que lo oiga todo el mundo: Candelaria no huyó.'],
    [A, 'pena', 'Paró para sacarme de entre las rocas. Me salvó la vida. Y yo la dejé sola veinticinco años.'],
    [C, 'pena', 'Eras una cría con la pierna rota. Y estabas muerta de miedo. No me debías nada.'],
    [A, 'pena', 'Te debía la verdad.'],
    [Y, 'pena', 'Mi abuela está llorando. Dice que es alergia. No tiene alergia a nada.'],
    [X, 'risa', 'Seis llaves para la verja. Y seis trozos. ¿Quién sabe hacer nudos?'],
    [C, 'risa', 'Trae. Y no me lloréis encima, que destiñe. ¡Se abre Ciudad Circuito! ¡Vuelve la Vuelta de Calima!'] ] },

  'escuela:fin': { titulo: 'Se acabó la clase', cuando: 'escuela', lineas: [
    [C, 'risa', 'Pues ya está, {n}. Lo demás lo enseña la carretera, y cobra más caro que yo.'],
    [G, 'normal', 'Te espera Risco Vivo en la Cuesta de las Flores. Es esta misma calle, pero con gente dentro.'] ] },

  // --- Consejos la primera vez que pasa algo
  victoria: { titulo: 'La primera', cuando: 'despues', si: (e, q) => q.gana, lineas: [
    [G, 'risa', '¡Primera victoria! ¡{n}, que has ganado! Uno menos en la Escalera.'],
    [X, 'normal', '¿Qué escalera?'],
    [C, 'serio', 'La Ley de la Escalera. Aquí nadie reta a quien está arriba sin haber vencido antes a quien está debajo.'],
    [C, 'normal', 'En cada territorio manda un teniente. Tumba a dos de los suyos y saldrá. Reúne las tres chapas de los tenientes y saldrá su jefe.'],
    [G, 'serio', 'Y ojo a quién dejas en pie: cada uno le echa una mano a su teniente.'],
    [C, 'risa', 'Y con lo que has cobrado, pásate por mi taller. Quítale el óxido o cómprale frenos. Tú verás.'] ] },
  derrota: { titulo: 'Otra vez', cuando: 'despues', si: (e, q) => !q.gana, lineas: [
    [X, 'pena', 'Casi.'],
    [G, 'normal', '«Casi» es una palabra muy larga. Acabar también paga, y el circuito ya te lo sabes un poco más.'],
    [G, 'risa', 'Aquí nadie regala nada. Sube el motor en el taller, y si te cuesta girar o frenar, pide ayudas en Radio Rebufo.'] ] },
  atajos: { titulo: 'De atajo en atajo', cuando: 'menu', si: e => e.atajos.length >= CUANTOS, lineas: [
    [C, 'sorpresa', '¿Todos? ¿Los cuarenta y cuatro? ¿También el del andamio de la obra?'],
    [G, 'risa', 'También. Dos veces. La segunda, sin querer.'],
    [C, 'normal', 'Entonces esto es tuyo. Lo monté para quien se supiera la isla de memoria. Llevaba años sin dueño.'],
    [X, 'sorpresa', '¿Cómo se llama?'],
    [C, 'serio', 'Drago. Cuarenta y cuatro, por los atajos. Aterriza como un gato, así que no me lo rayes.'] ] },
  pulso: { titulo: 'Nos la quieren quitar', cuando: 'menu', si: e => !!e.pulso, lineas: [
    [G, 'serio', 'Una banda quiere recuperar lo suyo. Tienes el sitio marcado en rojo: atraviesa el coche y córtales la calle.'],
    [G, 'normal', 'Defiéndelo antes de hacer otras tres pruebas. Si quedas entre los dos primeros, sigue siendo tuyo.'] ] },
  restaurado: { titulo: 'Como aquella noche', cuando: 'menu', si: e => e.bolsa.restaurado && !e.bolsa.antigua, lineas: [
    [C, 'pena', 'Ahí está. Así brillaba en la salida.'],
    [X, 'normal', '¿Quieres dar una vuelta?'],
    [C, 'risa', 'Ya di la mía. Píntalo como quieras. Yo ya lo tuve de mi color.'] ] },
  coche: { titulo: 'Dos coches', cuando: 'menu', si: e => e.bolsa.coches.length > 1, lineas: [
    [G, 'risa', '¿Coche nuevo? El Cernícalo no se ofende. Bueno, un poco.'],
    [G, 'normal', 'Las mejoras se compran para cada coche. Las llantas, los vinilos y los alerones sirven para todos.'] ] },
  'modo:eliminacion': { titulo: 'Último fuera', cuando: 'antes', lineas: [ [G, 'normal', 'Esto es Último fuera: cada pocos segundos cae quien va en cola. Lo urgente no es ir delante, es no ir detrás.'] ] },
  'modo:crono': { titulo: 'Contrarreloj', cuando: 'antes', lineas: [ [G, 'normal', 'Contrarreloj: corres a solas. Gasta el turbo en las rectas, y si hay atajo, úsalo: el reloj no perdona.'] ] },
  'modo:travesia': { titulo: 'Travesía', cuando: 'antes', lineas: [ [G, 'normal', 'Travesía: se sale en un sitio y se acaba en otro. No hay segunda vuelta para arreglar un fallo, así que guarda turbo para el final.'] ] },
  'modo:radares': { titulo: 'Radares', cuando: 'antes', lineas: [ [G, 'risa', 'Hoy los radares los ponemos nosotros. No gana quien llega antes, sino quien suma más velocidad al pasar por ellos. Turbo justo antes de cada uno.'] ] },
  'modo:puertas': { titulo: 'Puertas', cuando: 'antes', lineas: [ [G, 'normal', 'El reloj va hacia atrás. Cada puerta te regala unos segundos, y si llega a cero se acabó. Si hay atajo, cuenta.'] ] },
  'modo:duelo': { titulo: 'El hilo', cuando: 'antes', lineas: [ [C, 'serio', 'El hilo se gana tirando. Tira quien va delante, y más cuanta más ventaja lleve. Tráelo entero a tu lado.'] ] },
  ...ESCENAS_MANDOS, ...ESCENAS_NUEVAS,
};


export const nuevaHistoria = () => ({ v: 1, vistas: [], escuela: false, vueltas: 0, taller: false, dicho: '', libre: false }); // taller, dicho, libre: por dónde va la guía del primer territorio
// Si la partida es de antes de la historia, lo ya vivido se da por visto y solo se cuenta el principio
export function revisarHistoria(g, e) {
  const h = nuevaHistoria(), B = e.bolsa; h.taller = g?.taller === true || B.restaurado || B.coches.length > 1 || Object.values(B.mejoras).some(M => Object.values(M).some(n => n > 0)); h.libre = typeof g?.libre === 'boolean' ? g.libre : !guiando(e); if (typeof g?.dicho === 'string') h.dicho = g.dicho.slice(0, 20);
  if (g && g.v === 1) { h.vistas = Object.keys(ESCENAS).filter(k => Array.isArray(g.vistas) && g.vistas.includes(k)); h.escuela = g.escuela === true; if (h.vistas.includes('prologo') || e.pruebas) for (const k of ['prologo', 'prologo:cae', 'prologo:taller']) vista(h, k); if (h.vistas.includes('prologo')) vista(h, 'prologo:apuesta'); h.vueltas = Number.isFinite(g.vueltas) ? Math.max(0, Math.floor(g.vueltas)) : 0; return h; }
  if (e.pruebas) h.vistas = Object.keys(ESCENAS).filter(k => k !== 'isla' && vivida(e, k)); return h;
}
function vivida(e, k) {
  const [q, b] = k.split(':'); if (q === 'prologo') return b !== 'embiste'; if (['vuelta', 'verja', 'calima', 'epilogo'].includes(q)) return false; if (q === 'zona' || q === 'manda') return e.mias.includes(b); if (q === 'tirar') return e.caras.includes(b); if (q === 'pierde') return e.rendidas.includes(b); if (q === 'final' || q === 'fin') return !!e.hechas['final.' + b]; if (q === 'modo') return b === 'duelo' ? e.rendidas.length > 0 : Object.keys(e.hechas).some(k => PRUEBAS[k]?.modo === b);
  if (q === 'banda') return e.rendidas.includes(b) || zonasDe(b).some(z => ganadas(e, z) > 0); if (q === 'reto' || q === 'hilo') return e.rendidas.includes(b); if (q === 'victoria') return e.victorias > 0; if (q === 'derrota') return e.pruebas > e.victorias; return ESCENAS[k].cuando === 'menu' && !!ESCENAS[k].si(e, vaPor(e));
}
const vaPor = e => ({ terminada: terminada(e), polvo: polvoListo(e) && !campeon(e), campeon: campeon(e) });
/** Escenas que tocan ahora, en orden. momento: 'menu', 'antes' (P, la prueba) o 'despues' (P y su resultado) */
export function pendientes(h, e, momento, P = null, q = {}) {
  const L = [], pon = k => { if (ESCENAS[k] && !h.vistas.includes(k)) L.push(k); };
  if (e.ronda > 1) { /* en las vueltas siguientes la gente ha cambiado de sitio: su historia ya se contó */ if (momento === 'menu') pon('ronda'); if (momento === 'antes') pon('modo:' + P.modo); return L; }
  if (momento === 'menu') { const va = vaPor(e); for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === 'menu' && S.si(e, va)) pon(k); const hitos = L.filter(k => /^hilos/.test(k)); const M = L.filter(k => !/^par:/.test(k) && (!hitos.includes(k) || (k === hitos[hitos.length - 1] && !L.includes('isla')))), charla = L.find(k => /^par:/.test(k)); return M.length || !charla ? M : [charla]; } // las charlas del taller, de una en una y si no hay nada más que contar
  if (momento === 'antes') { if (P.id === 'vuelta') { pon('vuelta:antes'); return L; } const jefazo = /^(cara|duelo):/.test(P.id); if (P.final) { pon('final:' + P.banda); pon('modo:' + P.modo); } else if (jefazo) { pon((P.modo === 'duelo' ? 'tirar:' : 'reto:') + P.banda); if (P.modo === 'duelo') pon('modo:duelo'); } else { pon('banda:' + P.banda); if (P.manda && !P.defensa) pon('manda:' + P.zona); pon('modo:' + P.modo); } return L; }
  if (P.id === 'vuelta') { if (q.gana) pon('vuelta:gana'); else { pon('vuelta:pierde'); if (!L.length) pon('vuelta:pierde2'); } return L; }
  if (P.final) { if (q.gana) pon('fin:' + P.banda); return L; }
  if (/^(cara|duelo):/.test(P.id)) { if (!q.gana) pon('pierde:' + P.banda); else if (P.modo === 'duelo') pon('hilo:' + P.banda); return L; }
  pon(q.gana ? 'victoria' : 'derrota'); if (q.gana && e.mias.includes(P.zona)) pon('zona:' + P.zona); return L;
}
/** Lo que te cuenta en plena carrera contra su jefe un teniente al que perdonaste, o null */
export function soploDe(e, P, azar = Math.random) { if (!P || !/^(cara|duelo):/.test(P.id)) return null; const L = zonasDe(P.banda).filter(z => e.tratos[z] === 'perdon').map(tenienteDe); if (!L.length) return null; const Q = L[Math.floor(azar() * L.length)]; return { quien: Q.id, txt: Q.consejo }; }
/** Capítulo en el que va la historia: { n, de, titulo } */
export function capitulo(e) { const n = campeon(e) ? 9 : polvoListo(e) ? 8 : e.rendidas.length + 1; return { n, de: 9, titulo: Object.values(ESCENAS).find(S => S.capitulo === n).titulo }; }
export const vista = (h, k) => { if (!h.vistas.includes(k)) h.vistas.push(k); };

const ORDEN = Object.keys(BANDAS).sort((a, b) => BANDAS[a].nivel - BANDAS[b].nivel);
/** Lo próximo que conviene hacer: { id, txt, accion } */
export function siguiente(h, e) {
  if (campeon(e)) return { id: 'vuelta', accion: 'Correr la Vuelta', txt: 'La isla es tuya. En la parrilla de La Vuelta puedes correrla otra vez o empezar otra calima, con las bandas mezcladas.' };
  if (polvoListo(e)) return { id: 'vuelta', accion: 'Correr contra Polvo', txt: 'Has podido con los seis jefes. Solo queda Polvo: dos vueltas a La Gran Vuelta, con la calima encima.' };
  if (terminada(e)) { const q = FINALISIMA.pruebas.find(x => !e.hechas[x.id]), n = vencidos(e); return { id: q.id, accion: 'Ir a Ciudad Circuito', txt: `${n ? `Llevas ${n} de los 6 jefes.` : 'Tienes las seis llaves: la verja está abierta. En Ciudad Circuito te esperan otra vez los seis jefes, y van con todo.'} Toca la prueba de ${BANDAS[q.banda].jefe}.` }; }
  if (e.pulso) return { id: e.pulso.zona + '.d', accion: 'Defender', txt: `${BANDAS[ZONAS_MAPA[e.pulso.zona].banda].nombre} va a por ${ZONAS_MAPA[e.pulso.zona].nombre}. Defiéndelo.` };
  const b = ORDEN.find(q => dueloListo(e, q)); if (b) { const id = retoDe(e, b), cara = id.startsWith('cara:'); return { id, accion: cara ? 'Cara a cara' : 'Tirar del hilo', txt: cara ? `Sus tres territorios son tuyos. ${BANDAS[b].jefe} te espera, cara a cara.` : `${BANDAS[b].jefe} se juega su llave y su trozo de hilo contigo.` }; }
  const f = ORDEN.find(q => !e.rendidas.includes(q)), L = zonasDe(f), z = L.find(q => dueno(e, q) !== 'tu'), n = L.filter(q => dueno(e, q) === 'tu').length; const T = tenienteDe(z), id = guiando(e) ? toca(e, z).id : porGanar(e, z); return { id, accion: 'Correr', txt: `${n ? `Llevas ${n} de los 3 territorios de` : 'Quítale sus 3 territorios a'} ${BANDAS[f].nombre}. Toca ${ZONAS_MAPA[z].nombre}: ${sale(e, z) ? `${T.nombre} acepta el reto` : `vence a ${SUYOS - caidos(e, z)} de los de ${T.nombre}`}.` };
}
