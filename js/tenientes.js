// Lo que dice cada teniente antes de jugarse su territorio, y la mesa de los dieciocho antes de la última carrera. Solo texto: cuándo sale lo decide historia.js.
// Crecieron oyendo la misma historia de aquella noche, cada cual en una versión. Ninguno sabe entero lo que pasó.
import { ESCALERA } from './escalera.js';
import { cobrados, perdonados } from './conquista.js';

const X = 'tu', C = 'candelaria', G = 'guaci', D = 'doramas', V = 'acto';
const T = z => ESCALERA[z].teniente.id, antes = (z, titulo, ...L) => ['manda:' + z, { titulo, cuando: 'antes', lineas: L.map(([q, g, txt]) => [q === 0 ? T(z) : q, g, txt]) }];
const mesa = (si, titulo, ...lineas) => ({ titulo, cuando: 'menu', si: (e, q) => q.polvo && si(perdonados(e), cobrados(e)), lineas });

export const ESCENAS_MANDOS = {
  ...Object.fromEntries([
    // --- Risco Vivo
    antes('flores', 'Correo certificado', [0, 'normal', 'Aquel sobre viajó sin sello en la saca del ferri. La arena se me metió hasta en el reloj.'], [X, 'sorpresa', '¿Viste quién lo dejó?'], [0, 'burla', 'Solo reparto. Y esta calle no la entrego sin firma.']),
    antes('mirador', 'La otra nieta', [0, 'normal', 'Soy la otra nieta. En la foto de familia soy el brazo que sujeta a Yaiza para que no se caiga.'], [X, 'normal', '¿Y a ti quién te sujeta?'], [0, 'burla', 'Hoy, nadie. Por eso me hace ilusión.']),
    antes('costa', 'Pintura fresca', [0, 'normal', 'Mi padre pintaba estas rayas. Ponía el pie en la pintura fresca para dejarme una huella al volver.'], [X, 'normal', '¿Queda alguna?'], [0, 'serio', 'Una, después del último molino. Si llegas detrás de mí, la verás de cerca.']),
    // --- Bajamar
    antes('muelle', 'Doble nudo', [0, 'serio', 'Doramas me sacó del agua a los once. A mí sí me oyó pedir ayuda.'], [X, 'normal', 'No vengo a hacerle daño.'], [0, 'normal', 'Ya. Pero el nudo lo aprieto yo. Suéltalo si puedes.']),
    antes('naves', 'El eco', [0, 'normal', 'Escucha. ¿Oyes tu motor dos veces? El segundo es el mío.'], [X, 'burla', 'Pensé que era el eco.'], [0, 'serio', 'Eso piensan todos. Luego llega antes que ellos.']),
    antes('playa', 'Dos costillas', [0, 'normal', 'A la primera persona que saqué del agua le rompí dos costillas. Me manda flores cada año.'], [X, 'normal', '¿Hoy estás de guardia?'], [0, 'burla', 'Hoy he venido a correr. Bandera roja.']),
    // --- Brezo
    antes('campanario', 'A quién tocan', [0, 'pena', 'Mi padre tocó la campana hasta hacerse sangre. Abajo dijeron que aquella noche hizo viento.'], [X, 'serio', '¿Y tú qué dices?'], [0, 'serio', 'Que la cuerda es nueva y que no sopla. A la salida.']),
    antes('lagar', 'El plato de más', [0, 'normal', 'Mi abuela pone un plato de más por quien siguió de largo. Ya se le han roto dos vajillas esperando.'], [X, 'normal', '¿Y si un día viene?'], [0, 'burla', 'Que friegue. Tú, de momento, a sudar.']),
    antes('cumbre', 'Primera nieve', [0, 'normal', 'El primer coche que sube con nieve deja la trazada para todos. Hoy me apetece hacerme esperar.'], [X, 'normal', 'Hoy no hay nieve.'], [0, 'burla', 'Entonces no tienes excusa. De la cumbre al mar.']),
    // --- Picón
    antes('colada', 'Mecha corta', [0, 'furia', '¡Tino me dio este taller porque dijo que sabía hacerme oír!'], [X, 'normal', 'Se te oye.'], [0, 'normal', 'A mi hija la duermo contándole cuentos al oído. Así que esto no lo has oído. ¡ARRANCA!']),
    antes('cono', 'En medio del mar', [0, 'serio', 'Fui yo quien le dijo a Tino que pidiera el motor. Quería saber qué habías arreglado en medio del mar.'], [X, 'normal', 'Una arandela.'], [0, 'burla', 'Eso no lo pone en el despiece. Vamos a ver qué más te callas.']),
    antes('volcan', 'Los guantes', [0, 'normal', 'Si le digo a Tino que tengo partido, se ríe. Si me dejo los guantes, me los trae al campo.'], [X, 'normal', '¿Hoy hay partido?'], [0, 'normal', 'A las ocho. Así que vamos a correr deprisa.']),
    // --- Los Alisios
    antes('cristal', 'De mano', [0, 'pena', 'Con lo que gané haciendo de mano en ese anuncio pagué el coche. Hoy me sudan las dos.'], [G, 'risa', '¿Las dos salían en el anuncio?'], [0, 'furia', '¡La izquierda! ¡La derecha era de otro! ¡Arranca ya!']),
    antes('obsidiana', 'La agenda', [0, 'serio', 'Llevo la agenda de Nira. Cada vez que su padre falta, le invento una reunión distinta. Ya he repetido dentista.'], [X, 'normal', '¿Y ella se lo cree?'], [0, 'pena', 'Me da las gracias. A tu sitio, que vas con dos minutos de retraso.']),
    antes('nudo', 'La cámara de las nubes', [0, 'serio', 'Me pidieron que borrara las pasadas del coche claro. Dije que sí y giré la cámara. Nira no lo sabe.'], [X, 'sorpresa', '¿Quién te lo pidió?'], [0, 'normal', 'Una voz muy educada, por teléfono. Verde en tres, dos…']),
    // --- Kilómetro Cero
    antes('terminal', 'Última llamada', [0, 'normal', 'La primera vez que anuncias que un vuelo no sale te tiembla la voz. La segunda, miras a la gente a la cara.'], [X, 'normal', '¿Y a mí qué me anuncias?'], [0, 'burla', 'Embarque inmediato. Mírame a la cara mientras puedas.']),
    antes('plataforma', 'Veinte vueltas', [0, 'normal', 'Arminda me mandó veinte vueltas por preguntarle si dormía bien. En la sexta se puso a correr conmigo.'], [X, 'normal', '¿Y te contestó?'], [0, 'serio', 'En la catorce. Pero eso no es asunto tuyo. ¡Firmes!']),
    antes('aero', 'Luces de pista', [0, 'pena', 'Me pidieron apagar las luces de pista por el polvo. Todavía recuerdo el ruido de los interruptores, uno detrás de otro.'], [X, 'normal', 'Hoy están todas encendidas.'], [0, 'serio', 'Hoy y siempre. Así veré mejor cómo te quedas atrás.']),
  ]),
  // Antes de la última carrera, según lo que hayas hecho con los dieciocho
  cena: mesa((p, c) => p >= 9 && c < 9, 'Un plato de más', [V, 'normal', 'La cola de coches llega a la esquina. Guaci abre el cajón y reparte linternas.'], [G, 'normal', 'Viene gente de las calles donde dejaste la deuda en nada. Se han repartido las curvas para esta noche.'], [X, 'sorpresa', '¿Y toda esa comida?'], [G, 'risa', 'Para cuando acaben. Han puesto un plato de más.'], [C, 'pena', 'Ese plato lleva veinticinco años puesto.'], [X, 'normal', '¿Lo quito?'], [C, 'normal', 'Ponle un vaso. Siempre se les olvida el vaso.']),
  deudas: mesa((p, c) => c >= 9 && p < 9, 'Las cuentas', [V, 'normal', 'En una mesa del bar hay una bolsa de recibos. Uno está hecho una pelotita.'], [G, 'serio', 'Han venido a verte correr. Y quieren saber cuánto le vas a cobrar a Polvo si ganas.'], [X, 'normal', 'Con lo que cobré pagamos ruedas. Tú estabas allí.'], [G, 'serio', 'Sí. Elegí las caras.'], [D, 'normal', 'La gente quiere saber si después puede sentarse en esta mesa.'], [X, 'normal', 'Claro que puede.'], [D, 'risa', 'Pues quita el casco de la silla.']),
  mesas: mesa((p, c) => p >= 9 && c >= 9, 'Dos mesas', [V, 'normal', 'Dos mesas juntas. En una hay cubiertos. En la otra, recibos y seis barras de pan.'], [G, 'normal', 'Nueve dicen que invitan. Nueve quieren pagar lo suyo.'], [X, 'normal', '¿Dónde me siento?'], [C, 'risa', 'Donde está la pata corta. Sujeta la mesa con la rodilla, que voy a servir.'], [V, 'normal', 'Alguien intenta calzar la pata con la copia azul. Guaci se la quita a tiempo.'], [G, 'serio', 'Esta me la llevo.']),
  sillas: mesa((p, c) => p < 9 && c < 9, 'Dieciocho sillas', [C, 'normal', 'Tenemos cajas de herramientas para hacer dieciocho mesas. A ver de dónde saco ahora dieciocho sillas.']),
};
