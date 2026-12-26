// La historia de Rebufo: quién habla, qué dice y cuándo toca. Solo datos y reglas, sin pantalla.
// Hace veinticinco años la Vuelta de Calima se cortó en una noche de polvo. El hilo de meta se partió en seis trozos, uno por banda.
// Alguien manda cada año una carta sin firma: «Se busca a alguien que corra y que sepa parar». Este año le llega a quien juega. La escribe Bentor, que ganó la última Vuelta sin parar a ayudar y espera que alguien le gane.
// La primera noche, los seis jefes y Polvo se lo quitan todo a quien juega. Con el coche viejo de Candelaria toca recuperarlo banda a banda, reunir el hilo y volver a correr contra Polvo. Las bandas se ganan en cualquier orden, así que cada escena se entiende sin las demás.
import { guiando, toca } from './primeros.js';
import { BANDAS, CALDERA, campeon, dueloListo, dueno, ganadas, PIDE, polvoListo, porGanar, PRUEBAS, retoDe, terminada, vencidos, ZONAS_MAPA, zonasDe } from './conquista.js';
import { ESCENAS_NUEVAS } from './escenas.js';
import { NOCHE } from './vinetas.js';

export const GENTE = {
  tu: { nombre: 'Tú', oficio: 'Quien conduce', color: '#ffc92e', casa: true }, // el nombre lo pone la hoja de inscripción
  candelaria: { nombre: 'Candelaria', oficio: 'La del taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: B.nombre, color: B.color, banda: b }])),
  polvo: { nombre: 'Polvo', oficio: 'Sin banda', color: '#e0b07a' }, bentor: { nombre: 'Bentor', oficio: 'El padre de Nira', color: '#e0b07a' },
};
const X = 'tu', C = 'candelaria', G = 'guaci', Y = 'yaiza', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', A = 'arminda', PO = 'polvo';

// La noche de la Vuelta, tal y como la cuenta cada banda al dar su trozo
const recuerdo = b => NOCHE.filter(n => n[0] === b);
// vinetas: página dibujada que se ve antes de hablar. capitulo: la escena abre capítulo. cuando: en qué momento puede salir. si: además, qué tiene que haber pasado. lineas: quién, con qué gesto y qué dice
export const ESCENAS = {
  // La primera noche. Lo que se quedan aquí es lo que se recupera, banda a banda (SE_QUEDA, en noche.js)
  // {n} es el nombre de quien juega, y {a}, sus apellidos
  prologo: { titulo: 'La noche del hilo', capitulo: 1, cuando: 'cine', lineas: [
    [A, 'serio', 'Esta noche corren seis. Yo cuento siete coches. ¿Quién sobra?'],
    [X, 'normal', 'Me llamo {n}. Me mandaron una carta: «Se busca a alguien que corra y que sepa parar».'],
    [Y, 'risa', '¡Una carta! ¡Con su sello y todo! ¿Y la abuela qué, viene detrás en taxi?'],
    [N, 'burla', 'El Alisio es bonito. Lo que lleva dentro, no tanto. Hablo de quien va sentado.'],
    [T, 'furia', '¡Yo a eso le saco el motor en cuatro minutos! ¡Tres, si no chilla!'],
    [D, 'serio', 'Aquí nadie manda cartas. Y en mi puerto, lo que llega sin remite va al agua.'],
    [U, 'serio', 'Da la vuelta. Es lo único gratis que vas a oír esta noche.'],
    [X, 'serio', 'He venido a correr. ¿Dónde me pongo?'] ] },
  'prologo:apuesta': { titulo: 'La apuesta', cuando: 'cine', lineas: [
    [PO, 'serio', 'Enséñame esa carta.'],
    [A, 'sorpresa', '¿Polvo? Tú nunca bajas a la ciudad.'],
    [PO, 'normal', '… ¿Y has venido? ¿Solo por esto?'],
    [PO, 'furia', 'Corro yo. Tu coche, tu dinero y tu nombre contra el hilo entero.'],
    [G, 'serio', '{n}, no. A ese no le ha ganado nadie en veinticinco años. Di que no. Di que te duele la barriga.'],
    [X, 'normal', 'Hecho.'],
    [Y, 'risa', '¡Que ha dicho que sí! ¡Motores!'] ] },
  'prologo:cae': { titulo: 'Quien llega detrás', cuando: 'cine', lineas: [
    [PO, 'serio', 'Cobrad.'],
    [N, 'burla', 'Las llaves del Alisio. Mañana le cambio la tapicería, que huele a perder.'],
    [T, 'furia', '¡El motor de repuesto, a mi taller! ¡Y las herramientas! ¡Y esa llave inglesa, que es muy mona!'],
    [Y, 'risa', 'Tus ruedas me las quedo yo. Tranqui, que las voy a sacar a pasear todas las noches.'],
    [D, 'serio', 'El dinero. El del calcetín también. Siempre hay calcetín.'],
    [U, 'serio', 'El turbo se viene al monte. No sigas las huellas.'],
    [A, 'furia', 'Y el volante, a mi pared. ¿{n}, era? Pues aquí ya no eres nadie. ¡Fuera de mi carretera!'],
    [X, 'furia', 'Volveré a por todo.'],
    [PO, 'normal', 'No vuelvas. Te lo digo por tu bien.'] ] },
  'prologo:embiste': { titulo: 'A doscientos metros', cuando: 'cine', lineas: [
    [G, 'furia', '¡Te ha echado de la carretera! ¡Ibas delante, {n}! ¡Lo he visto!'],
    [PO, 'serio', 'Doscientos metros. Quien no llega a la meta, no gana.'],
    [A, 'serio', 'Yo no he visto ningún golpe. ¿Alguien ha visto un golpe?'],
    [Y, 'burla', 'Se me ha metido arena en un ojo. En los dos. Una lástima.'],
    [N, 'burla', 'El Alisio, para mí. Ya le quitaré las abolladuras.'],
    [T, 'furia', '¡El motor, mío! ¡Y si protestas, los asientos también!'],
    [D, 'serio', 'El dinero. Las ruedas. El turbo. Hasta el volante. Todo.'],
    [X, 'furia', 'Volveré a por todo.'],
    [PO, 'normal', 'No vuelvas. Te lo digo por tu bien.'] ] },
  'prologo:taller': { titulo: 'El coche de la lona', cuando: 'cine', vinetas: [
    ['salida', 'La última Vuelta de Calima. La isla entera en una noche.'], ['primero', 'Candelaria iba en cabeza, con este mismo coche.'], ['calima', 'Entonces se levantó la calima.'],
    ['roto', 'Nadie vio la llegada. El hilo de la meta acabó en seis trozos, uno por banda.'], ['lona', 'Y el coche, bajo una lona. Hasta hoy.']], lineas: [
    [C, 'serio', 'Siéntate, que tiemblas. ¿Te lo han quitado todo? A mí también, una noche. Me llamo Candelaria.'],
    [X, 'pena', '{n}. Vine por una carta. No sé ni de quién.'],
    [C, 'sorpresa', '¿Una carta? ¿«Que sepa parar»? … Enséñame las manos. Vale. Valen para conducir.'],
    [C, 'furia', 'Llévatelo. Tiene más óxido que chapa y la puerta se cae, pero a esos seis les daba pánico. ¡Que se lo vuelva a dar!'],
    [G, 'furia', 'Las ruedas, el dinero, el motor, el turbo, el Alisio y el volante. Seis cosas, seis bandas. Vamos a por todas.'],
    [C, 'normal', 'Empieza por Yaiza, en la Cuesta de las Flores. Quítale las calles, luego el hilo, y que te devuelva lo tuyo.'] ] },

  // --- La primera vez que corres contra cada banda
  'banda:risco': { titulo: 'Risco Vivo', cuando: 'antes', lineas: [
    [Y, 'risa', '¡{n}! ¡Has vuelto! ¡Y en una lata de sardinas! ¿Eso se conduce o se empuja?'],
    [X, 'serio', 'Llevas puestas mis ruedas.'],
    [Y, 'burla', 'Agarran de maravilla. Se nota que las tratabas bien. ¡Quítame las tres calles y hablamos!'],
    [G, 'serio', 'Se ríe porque está nerviosa. Conozco a Yaiza. Frena antes de la esquina y sal con todo.'] ] },
  'banda:bajamar': { titulo: 'Bajamar', cuando: 'antes', lineas: [
    [D, 'serio', 'La salida del puerto está por allí. Te lo dije una vez. No repito.'],
    [X, 'normal', 'Vengo a por mi dinero.'],
    [D, 'furia', '¿Tu dinero? Pagué con él la pintura de la grúa. Es esa. La que te va a caer encima.'],
    [G, 'serio', 'Entre contenedores no se ve la salida de la curva. Mira el minimapa y no lo empujes: pesa el doble.'] ] },
  'banda:picon': { titulo: 'Picón', cuando: 'antes', lineas: [
    [T, 'furia', '¡Tu motor está en mi banco, en trocitos! ¡Le he puesto nombre y todo!'],
    [X, 'sorpresa', '¿Qué nombre?'],
    [T, 'risa', '¡{n}! ¡Porque hace mucho ruido y no va a ninguna parte! ¡JA! ¡Arranca!'],
    [G, 'serio', 'Tino te va a embestir. Pásalo por donde no esté mirando.'] ] },
  'banda:brezo': { titulo: 'Brezo', cuando: 'antes', lineas: [
    [U, 'serio', 'Te oí hace una hora. Todo el monte te oyó. Conduces como quien tira una vajilla.'],
    [X, 'normal', 'Tienes mi turbo.'],
    [U, 'furia', 'Suena bien. Lo vas a oír alejarse. Y después, nada.'],
    [G, 'serio', 'Horquillas, barrancos y ni una segunda oportunidad. Frena con tiempo.'] ] },
  'banda:alisios': { titulo: 'Los Alisios', cuando: 'antes', lineas: [
    [N, 'burla', 'Qué detalle. Subir hasta aquí solo para ver tu coche de cerca. Mira, pero no toques.'],
    [X, 'furia', 'Bájate de él.'],
    [N, 'serio', 'Mi padre ganó la última Vuelta. En esta isla hay un apellido arriba y otros muchos debajo. Adivina el tuyo.'],
    [G, 'furia', 'Está conduciendo TU coche, {n}. Pégate a su rebufo y no la sueltes.'] ] },
  'banda:cero': { titulo: 'Kilómetro Cero', cuando: 'antes', lineas: [
    [A, 'furia', '¡Te quité hasta el nombre! ¿Con qué permiso pisas mi autopista?'],
    [X, 'serio', '{n}. Se escribe como suena.'],
    [A, 'serio', 'Qué boca. Me recuerdas a alguien que tampoco sabía callarse. Pregúntale a Candelaria por el viaducto. A ver qué cara pone.'],
    [G, 'serio', '¿El viaducto? Luego lo pienso. Esto es autopista: guarda turbo para las rectas.'] ] },

  // --- El duelo por cada trozo
  'reto:risco': { titulo: 'El trozo del retrovisor', cuando: 'antes', lineas: [
    [Y, 'furia', '¡Mis tres calles! ¡Tres! ¿Sabes lo que me va a decir mi abuela?'],
    [X, 'burla', '¿Que frenes antes?'],
    [Y, 'serio', '… Eso es justo lo que me va a decir. Se acabó la broma. Tú y yo.'] ] },
  'reto:bajamar': { titulo: 'La marea baja', cuando: 'antes', lineas: [
    [D, 'furia', 'Has echado a mi gente de mis muelles. A mi gente. De mis muelles.'],
    [D, 'serio', 'Hay quien grita. Yo hundo. Al faro. Y ven sin prisa, que de allí no vas a volver.'] ] },
  'reto:picon': { titulo: 'La caja de herramientas', cuando: 'antes', lineas: [
    [T, 'furia', '¡Me has dejado sin calles! ¡A mí! ¡Te voy a planchar contra el quitamiedos!'],
    [X, 'normal', 'Tino, aquí no hay quitamiedos.'],
    [T, 'risa', '¡Mejor todavía!'] ] },
  'reto:brezo': { titulo: 'Sobre el acantilado', cuando: 'antes', lineas: [
    [U, 'serio', 'Has corrido por todo mi monte. Has aprendido a no hacer ruido. Eso me preocupa.'],
    [U, 'furia', 'Aquí no hay arcén. Si te sales, no voy a parar a mirar.'],
    [X, 'serio', 'Yo sí pararía.'] ] },
  'reto:alisios': { titulo: 'El nombre de lo alto', cuando: 'antes', lineas: [
    [N, 'furia', '¡Me has hecho quedar en ridículo delante de toda la ciudad! ¡A mí!'],
    [N, 'serio', 'La ciudad entera, bajo la lluvia. Cuando acabe contigo venderé tu coche por piezas. El de antes y el de ahora.'] ] },
  'reto:cero': { titulo: 'La deuda', cuando: 'antes', lineas: [
    [A, 'furia', 'Veinticinco años sin perder. ¡Veinticinco! ¿Y vas a ser tú?'],
    [X, 'serio', '¿Qué pasó en el viaducto, Arminda?'],
    [A, 'serio', 'Gáname y hablo. Pero no me vas a ganar. Arranca.'] ] },

  // --- Cada trozo trae un recuerdo de aquella noche
  'hilo:risco': { titulo: 'La foto', cuando: 'despues', vinetas: recuerdo('risco'), lineas: [
    [Y, 'serio', 'Vale. VALE. Has ganado. Tu trozo de hilo, y esto, que venía con él: una foto.'],
    [X, 'sorpresa', 'Es el Cernícalo. Parado, con la puerta abierta. ¡A doscientos metros de la meta!'],
    [Y, 'serio', 'Aquí siempre se dijo que Candelaria se asustó. Pero quien se asusta no deja el motor en marcha.'],
    [Y, 'risa', 'Toma tus ruedas, pesadilla. Y me voy contigo. A Polvo le tengo yo más ganas que tú.'] ] },
  'hilo:bajamar': { titulo: 'La radio del puerto', cuando: 'despues', vinetas: recuerdo('bajamar'), lineas: [
    [D, 'normal', 'Aquella noche yo llevaba la radio del puerto. Lo último que dijo el Cernícalo fue: «Paro. Hay luces abajo».'],
    [X, 'serio', '¿Y nunca lo contaste?'],
    [D, 'pena', 'Nadie me preguntó. Ya ves qué orgullo más tonto. Veinticinco años me ha durado.'],
    [D, 'normal', 'Tu dinero. La grúa la pago yo. Y cuenta conmigo: se me da bien cerrar puertas.'] ] },
  'hilo:picon': { titulo: 'El cable', cuando: 'despues', vinetas: recuerdo('picon'), lineas: [
    [T, 'normal', 'Al día siguiente subí con la grúa de mi padre. En el barranco había un coche blanco con un cable atado.'],
    [T, 'serio', 'El cable era del Cernícalo. Alguien tiró de aquel coche hasta quemar el embrague.'],
    [X, 'normal', '¿Quién te pidió que te callaras?'],
    [T, 'pena', 'Candelaria. Llorando. ¡Pues ya no me callo! Toma tu motor. Lo he dejado mejor que antes. Ha sido sin querer.'] ] },
  'hilo:brezo': { titulo: 'Lo que se vio desde arriba', cuando: 'despues', vinetas: recuerdo('brezo'), lineas: [
    [U, 'normal', 'Mi madre lo vio desde el pinar. Unos faros se salieron en el viaducto y se apagaron abajo.'],
    [U, 'serio', 'El coche que iba primero frenó. El segundo pasó por el mismo sitio y siguió.'],
    [X, 'sorpresa', '¿El segundo también lo vio?'],
    [U, 'pena', 'A quien paró lo llamaron cobarde. A quien siguió le dieron la copa. Ten tu turbo. Te enseñaré los atajos.'] ] },
  'hilo:alisios': { titulo: 'La copa del armario', cuando: 'despues', vinetas: recuerdo('alisios'), lineas: [
    [N, 'normal', 'Mi padre cruzó la meta primero y no celebró nada. Metió la copa en un armario y cerró con llave.'],
    [N, 'pena', 'Decía que esa Vuelta la había ganado otra persona. Yo creía que era modestia.'],
    [X, 'normal', '¿Y ahora qué crees?'],
    [N, 'serio', 'Que nunca le he preguntado. Las llaves del Alisio. Siempre fue tuyo. Y corro contigo, {n}.'] ] },
  'hilo:cero': { titulo: 'Las luces de abajo', cuando: 'despues', vinetas: recuerdo('cero'), lineas: [
    [A, 'pena', 'Las luces de abajo eran las mías. Mandaron parar por el polvo, y yo no paré.'],
    [A, 'pena', 'Candelaria bajó con un cable y me sacó. Perdió la Vuelta por mí. Y dejé que la isla la llamara cobarde.'],
    [X, 'serio', 'Entonces díselo a la isla. No a mí.'],
    [A, 'normal', 'Tu volante. Y tu nombre, {n}, que lo has escrito tú en mi asfalto. La verdad la contaré yo, delante de quien haga falta.'] ] },

  // --- En el taller, según avanzas
  hilos1: { titulo: 'El primer trozo', capitulo: 2, cuando: 'menu', si: e => e.rendidas.length >= 1, lineas: [
    [C, 'risa', '¡Un trozo! Esta noche hay seis jefes durmiendo mal. Bueno, cinco: Yaiza duerme como un tronco.'],
    [X, 'normal', 'Candelaria, ¿qué pasó aquella noche?'],
    [C, 'serio', 'Que se levantó polvo. Pásame la llave del doce.'],
    [G, 'serio', 'Eso no es una respuesta, {n}. Lo sabes tú, lo sé yo y lo sabe la llave del doce.'],
    [C, 'normal', 'Ya te sabes el oficio, así que no te llevo más de la mano. La isla entera está en el mapa: tú eliges por dónde.'] ] },
  hilos3: { titulo: 'Medio hilo', capitulo: 4, cuando: 'menu', si: e => e.rendidas.length >= 3, lineas: [
    [G, 'risa', 'Tres trozos. En los pueblos ya barren las cunetas, por si acaso.'],
    [G, 'normal', 'He mirado tu carta al trasluz. El papel es de las hojas de tiempos de la Vuelta. Hace veinticinco años que no se imprimen.'],
    [X, 'sorpresa', 'Entonces la escribió alguien que estuvo allí.'],
    [C, 'pena', 'Allí estuvimos muchos, {n}. No todos volvimos del todo.'] ] },
  hilos5: { titulo: 'Falta uno', capitulo: 6, cuando: 'menu', si: e => e.rendidas.length >= 5, lineas: [
    [C, 'normal', 'Cinco. Mira, el nudo me sale solo. Las manos se acuerdan.'],
    [X, 'normal', 'Sé que paraste. Sé que había luces abajo.'],
    [C, 'pena', 'Paré. Y lo volvería a hacer. Lo que me dolió no fue perder: fue quién no paró.'],
    [G, 'sorpresa', '¿Quién?'],
    [C, 'serio', 'Un amigo. Y no se hable más, que falta un trozo.'] ] },
  isla: { titulo: 'Seis trozos, un hilo', capitulo: 7, cuando: 'menu', si: e => terminada(e), vinetas: NOCHE, lineas: [
    [A, 'serio', 'Lo digo delante de toda la isla: Candelaria no huyó. Paró para sacarme del barranco. Y yo me callé.'],
    [C, 'pena', 'No lo conté porque no me tocaba a mí contarlo.'],
    [X, 'risa', 'Seis trozos. ¿Quién sabe hacer nudos?'],
    [C, 'risa', 'Trae. Y no me lloréis encima, que destiñe. ¡Vuelve la Vuelta de Calima!'] ] },

  'escuela:fin': { titulo: 'Se acabó la clase', cuando: 'escuela', lineas: [
    [C, 'risa', 'Pues ya está, {n}. Lo demás lo enseña la carretera, y cobra más caro que yo.'],
    [G, 'normal', 'Te espera Risco Vivo en la Cuesta de las Flores. Es esta misma calle, pero con gente dentro.'] ] },

  // --- Consejos la primera vez que pasa algo
  victoria: { titulo: 'La primera', cuando: 'despues', si: (e, q) => q.gana, lineas: [
    [G, 'risa', '¡Primera victoria! ¡{n}, que has ganado! Cada territorio tiene cuatro pruebas. Con tres, es tuyo.'],
    [C, 'normal', 'Con lo que has ganado, pásate por mi taller: quítale el óxido o cómprale frenos. Tú verás.'] ] },
  derrota: { titulo: 'Otra vez', cuando: 'despues', si: (e, q) => !q.gana, lineas: [
    [X, 'pena', 'Casi.'],
    [G, 'normal', '«Casi» es una palabra muy larga. Acabar también paga, y el circuito ya te lo sabes un poco más.'],
    [G, 'risa', 'Aquí nadie regala nada. Sube el motor en el taller, y si te cuesta girar o frenar, pide ayudas en Radio Rebufo.'] ] },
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
  'modo:crono': { titulo: 'Contrarreloj', cuando: 'antes', lineas: [ [G, 'normal', 'Contrarreloj: corres a solas. Gasta el turbo en las rectas y usa los atajos, que el reloj no perdona.'] ] },
  'modo:travesia': { titulo: 'Travesía', cuando: 'antes', lineas: [ [G, 'normal', 'Travesía: se sale en un sitio y se acaba en otro. No hay segunda vuelta para arreglar un fallo, así que guarda turbo para el final.'] ] },
  'modo:radares': { titulo: 'Radares', cuando: 'antes', lineas: [ [G, 'risa', 'Hoy los radares los ponemos nosotros. No gana quien llega antes, sino quien suma más velocidad al pasar por ellos. Turbo justo antes de cada uno.'] ] },
  'modo:puertas': { titulo: 'Puertas', cuando: 'antes', lineas: [ [G, 'normal', 'El reloj va hacia atrás. Cada puerta te regala unos segundos, y si llega a cero se acabó. Los atajos cuentan.'] ] },
  'modo:duelo': { titulo: 'El hilo', cuando: 'antes', lineas: [ [C, 'serio', 'El hilo se gana tirando. Tira quien va delante, y más cuanta más ventaja lleve. Tráelo entero a tu lado.'] ] },
  ...ESCENAS_NUEVAS,
};


export const nuevaHistoria = () => ({ v: 1, vistas: [], escuela: false, vueltas: 0, taller: false, dicho: '', libre: false }); // taller, dicho, libre: por dónde va la guía del primer territorio
// Si la partida es de antes de la historia, lo ya vivido se da por visto y solo se cuenta el principio
export function revisarHistoria(g, e) {
  const h = nuevaHistoria(), B = e.bolsa; h.taller = g?.taller === true || B.restaurado || B.coches.length > 1 || Object.values(B.mejoras).some(M => Object.values(M).some(n => n > 0)); h.libre = typeof g?.libre === 'boolean' ? g.libre : !guiando(e); if (typeof g?.dicho === 'string') h.dicho = g.dicho.slice(0, 20);
  if (g && g.v === 1) { h.vistas = Object.keys(ESCENAS).filter(k => Array.isArray(g.vistas) && g.vistas.includes(k)); h.escuela = g.escuela === true; if (h.vistas.includes('prologo') || e.pruebas) for (const k of ['prologo', 'prologo:cae', 'prologo:taller']) vista(h, k); if (h.vistas.includes('prologo')) vista(h, 'prologo:apuesta'); h.vueltas = Number.isFinite(g.vueltas) ? Math.max(0, Math.floor(g.vueltas)) : 0; return h; }
  if (e.pruebas) h.vistas = Object.keys(ESCENAS).filter(k => k !== 'isla' && vivida(e, k)); return h;
}
function vivida(e, k) {
  const [q, b] = k.split(':'); if (q === 'prologo') return b !== 'embiste'; if (['vuelta', 'caldera', 'calima', 'epilogo'].includes(q)) return false; if (q === 'zona') return e.mias.includes(b); if (q === 'tirar') return e.caras.includes(b); if (q === 'pierde') return e.rendidas.includes(b); if (q === 'final' || q === 'fin') return !!e.hechas['final.' + b]; if (q === 'modo') return b === 'duelo' ? e.rendidas.length > 0 : Object.keys(e.hechas).some(k => PRUEBAS[k]?.modo === b);
  if (q === 'banda') return e.rendidas.includes(b) || zonasDe(b).some(z => ganadas(e, z) > 0); if (q === 'reto' || q === 'hilo') return e.rendidas.includes(b); if (q === 'victoria') return e.victorias > 0; if (q === 'derrota') return e.pruebas > e.victorias; return ESCENAS[k].cuando === 'menu' && !!ESCENAS[k].si(e, vaPor(e));
}
const vaPor = e => ({ terminada: terminada(e), polvo: polvoListo(e) && !campeon(e), campeon: campeon(e) });
/** Escenas que tocan ahora, en orden. momento: 'menu', 'antes' (P, la prueba) o 'despues' (P y su resultado) */
export function pendientes(h, e, momento, P = null, q = {}) {
  const L = [], pon = k => { if (ESCENAS[k] && !h.vistas.includes(k)) L.push(k); };
  if (momento === 'menu') { const va = vaPor(e); for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === 'menu' && S.si(e, va)) pon(k); const hitos = L.filter(k => /^hilos/.test(k)); const M = L.filter(k => !/^par:/.test(k) && (!hitos.includes(k) || (k === hitos[hitos.length - 1] && !L.includes('isla')))), charla = L.find(k => /^par:/.test(k)); return M.length || !charla ? M : [charla]; } // las charlas del taller, de una en una y si no hay nada más que contar
  if (momento === 'antes') { if (P.id === 'vuelta') { pon('vuelta:antes'); return L; } const jefazo = /^(cara|duelo):/.test(P.id); if (P.final) { pon('final:' + P.banda); pon('modo:' + P.modo); } else if (jefazo) { pon((P.modo === 'duelo' ? 'tirar:' : 'reto:') + P.banda); if (P.modo === 'duelo') pon('modo:duelo'); } else { pon('banda:' + P.banda); pon('modo:' + P.modo); } return L; }
  if (P.id === 'vuelta') { if (q.gana) pon('vuelta:gana'); else { pon('vuelta:pierde'); if (!L.length) pon('vuelta:pierde2'); } return L; }
  if (P.final) { if (q.gana) pon('fin:' + P.banda); return L; }
  if (/^(cara|duelo):/.test(P.id)) { if (!q.gana) pon('pierde:' + P.banda); else if (P.modo === 'duelo') pon('hilo:' + P.banda); return L; }
  pon(q.gana ? 'victoria' : 'derrota'); if (q.gana && e.mias.includes(P.zona)) pon('zona:' + P.zona); return L;
}
/** Capítulo en el que va la historia: { n, de, titulo } */
export function capitulo(e) { const n = campeon(e) ? 9 : polvoListo(e) ? 8 : e.rendidas.length + 1; return { n, de: 9, titulo: Object.values(ESCENAS).find(S => S.capitulo === n).titulo }; }
export const vista = (h, k) => { if (!h.vistas.includes(k)) h.vistas.push(k); };

const ORDEN = Object.keys(BANDAS).sort((a, b) => BANDAS[a].nivel - BANDAS[b].nivel);
/** Lo próximo que conviene hacer: { id, txt, accion } */
export function siguiente(h, e) {
  if (campeon(e)) return { id: 'vuelta', accion: 'Correr la Vuelta', txt: 'La Vuelta se corre cuando quieras. Bentor siempre quiere la revancha.' };
  if (polvoListo(e)) return { id: 'vuelta', accion: 'Correr contra Polvo', txt: 'Has podido con los seis jefes. Solo queda Polvo: dos vueltas a la isla, con la calima encima.' };
  if (terminada(e)) { const q = CALDERA.pruebas.find(x => !e.hechas[x.id]), n = vencidos(e); return { id: q.id, accion: 'Subir a La Caldera', txt: `${n ? `Llevas ${n} de los 6 jefes.` : 'En La Caldera te esperan otra vez los seis jefes, y van con todo.'} Toca la prueba de ${BANDAS[q.banda].jefe}.` }; }
  if (e.pulso) return { id: e.pulso.zona + '.d', accion: 'Defender', txt: `${BANDAS[ZONAS_MAPA[e.pulso.zona].banda].nombre} va a por ${ZONAS_MAPA[e.pulso.zona].nombre}. Defiéndelo.` };
  const b = ORDEN.find(q => dueloListo(e, q)); if (b) { const id = retoDe(e, b), cara = id.startsWith('cara:'); return { id, accion: cara ? 'Cara a cara' : 'Tirar del hilo', txt: cara ? `Sus tres territorios son tuyos. ${BANDAS[b].jefe} te espera, cara a cara.` : `${BANDAS[b].jefe} se juega su trozo de hilo contigo.` }; }
  const f = ORDEN.find(q => !e.rendidas.includes(q)), L = zonasDe(f), z = L.find(q => dueno(e, q) !== 'tu'), n = L.filter(q => dueno(e, q) === 'tu').length; const k = ganadas(e, z), id = guiando(e) ? toca(e, z).id : porGanar(e, z); return { id, accion: 'Correr', txt: `${n ? `Llevas ${n} de los 3 territorios de` : 'Quítale sus 3 territorios a'} ${BANDAS[f].nombre}. Toca ${ZONAS_MAPA[z].nombre}: ${k ? `te ${PIDE - k === 1 ? 'falta una prueba' : `faltan ${PIDE - k} pruebas`}` : `gana ${PIDE} de sus 4 pruebas`}.` };
}
