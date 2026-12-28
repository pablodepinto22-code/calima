// Lo que dice cada teniente antes de jugarse su territorio, y lo que pasa al final con a quienes has perdonado o cobrado. Solo texto: cuándo sale lo decide historia.js.
// Los dieciocho crecieron oyendo la misma historia de aquella noche, cada cual en una versión. Ninguno sabe entero lo que pasó.
import { ESCALERA } from './escalera.js';
import { cobrados, perdonados } from './conquista.js';

const X = 'tu', C = 'candelaria', G = 'guaci', A = 'arminda', D = 'doramas';
const T = z => ESCALERA[z].teniente.id, antes = (z, titulo, ...L) => ['manda:' + z, { titulo, cuando: 'antes', lineas: L.map(([q, g, txt]) => [q === 0 ? T(z) : q, g, txt]) }];

export const ESCENAS_MANDOS = {
  ...Object.fromEntries([
    // --- Risco Vivo
    antes('flores', 'Correo certificado', [0, 'burla', 'Reparto el correo de esta calle desde los dieciséis. Tu carta la llevé yo. Sin sello y sin remite.'], [X, 'sorpresa', '¿Viste quién te la dio?'], [0, 'serio', 'Estaba en la saca. Con arena. Y no contesto preguntas de quien viene a quitarme la calle.'], [0, 'furia', 'Dos de los míos en el suelo. Ahora firma aquí, que te entrego una paliza.']),
    antes('mirador', 'La otra nieta', [0, 'risa', 'Soy la prima de Yaiza. La que frena. En las cenas no me lo perdonan.'], [X, 'normal', 'Frenar no es nada malo.'], [0, 'serio', 'Eso dice mi abuela de Candelaria: que no perdió, que eligió.'], [0, 'burla', 'Bonito, ¿eh? Pues hoy no pienso elegir. Hoy solo pienso pasarte.']),
    antes('costa', 'Donde sopla', [0, 'normal', 'Mi padre pintaba las líneas de esta carretera. Las de antes, las de la Vuelta.'], [X, 'normal', 'Están muy gastadas.'], [0, 'pena', 'Nadie las ha repintado en veinticinco años. Decía que para qué.'], [0, 'serio', 'Yaiza me dio este viento para que lo guardara. Si lo quieres, sóplame.']),
    // --- Bajamar
    antes('muelle', 'Dos nudos', [0, 'serio', 'Doramas me sacó del agua con once años. Desde entonces ato mi coche al suyo.'], [X, 'normal', 'No vengo a hacerle daño.'], [0, 'furia', 'Todos dicen eso justo antes de hacerlo.'], [0, 'serio', 'Último fuera, bajo la lluvia. El nudo no se suelta: se corta. Prueba.']),
    antes('naves', 'Un solo aviso', [0, 'serio', 'Me llaman Cero Avisos. Hoy hago una excepción: vete.'], [X, 'normal', 'Gracias por avisar.'], [0, 'burla', 'Era por educación. En las naves no hay testigos, y mi coche ya está en marcha.'], [G, 'serio', '{n}, si ha avisado una vez es que te tiene miedo. O que le caes bien. No sé qué es peor.']),
    antes('playa', 'Bandera roja', [0, 'serio', 'He sacado a cuarenta y tres personas de esta playa. Ninguna me dio las gracias a la primera.'], [X, 'normal', '¿Y por qué sigues?'], [0, 'normal', 'Porque alguien tiene que mirar el agua. Candelaria lo entendería.'], [0, 'furia', 'Pero contigo no estoy de guardia. ¡Bandera roja!']),
    // --- Brezo
    antes('campanario', 'A quién tocan', [0, 'serio', 'La campana tocó sola la noche de la última Vuelta. Eso cuentan.'], [X, 'normal', '¿Y es verdad?'], [0, 'pena', 'La tocó mi padre. Para que quien se hubiera perdido supiera por dónde volver.'], [0, 'serio', 'Yo la heredé. Pero para ti no va a sonar.']),
    antes('lagar', 'El plato de más', [0, 'normal', 'En mi casa siempre se pone un plato de más. Costumbre de mi abuela.'], [X, 'normal', '¿Para quién?'], [0, 'pena', 'Para el otro coche. Decía que alguien que no para una noche tiene que venir a cenar otra.'], [0, 'burla', 'Todavía no ha venido. Tú tampoco cenas hoy: antes vas a sudar.']),
    antes('cumbre', 'Sin ruido', [0, 'serio', 'Los míos dicen que has subido sin hacer ruido.'], [X, 'normal', 'Iba escuchando.'], [0, 'normal', 'Casi nadie escucha. Suben gritando y bajan rodando.'], [0, 'serio', 'De la cumbre al mar, una sola bajada. Si te caes, que sea en silencio.']),
    // --- Picón
    antes('colada', 'Mecha corta', [0, 'furia', '¡Dos de los míos! ¡DOS! ¡Con lo que me cuesta encontrar gente que me aguante!'], [X, 'normal', '¿Has probado a no gritar?'], [0, 'sorpresa', '¿Que si he…? ¿Eso se puede?'], [G, 'burla', 'Se le nota que es de Tino. Tiene la misma vena en la frente.'], [0, 'furia', '¡LA VENA ES MÍA! ¡ARRANCA!']),
    antes('cono', 'Lo que queda', [0, 'serio', 'Cuando el volcán se calla, lo que queda soy yo. La ceniza.'], [X, 'serio', 'Tino grita. Tú no.'], [0, 'burla', 'Alguien tiene que pensar en esta banda. Fui yo quien le dijo que se quedara tu motor.'], [0, 'serio', 'Sonaba a alguien que sabe esperar. Eso aquí es peligroso.']),
    antes('volcan', 'La grúa del padre', [0, 'normal', 'Soy el hermano pequeño de Tino. El de la grúa. Cuando él tira a alguien, subo yo a recogerlo.'], [X, 'normal', '¿Y él lo sabe?'], [0, 'pena', 'Me paga la gasolina y mira para otro lado. En esta familia todo se dice así.'], [0, 'serio', 'No me gusta echar a nadie de la carretera. Pero es su volcán. Y es mi hermano.']),
    // --- Los Alisios
    antes('cristal', 'Tras el cristal', [0, 'burla', 'Dos de los míos fuera. He tenido que bajar en persona. Con lo que pesa este abrigo.'], [X, 'normal', 'Si quieres, te lo aguanto.'], [0, 'serio', 'Nira me eligió porque nunca me despeino. Si hoy pierdo, me devuelve al escaparate.'], [G, 'risa', '¿Trabajabas en un escaparate?'], [0, 'furia', '¡Era modelo! ¡De mano! ¡Arranca de una vez!']),
    antes('obsidiana', 'Guante blanco', [0, 'serio', 'Le llevo la agenda a Nira. Sé a qué hora corre, a qué hora duerme y a qué hora no contesta su padre.'], [X, 'serio', '¿Y a qué hora es eso?'], [0, 'pena', 'A todas. Yo le digo que está reunido.'], [0, 'furia', 'Olvida que lo he dicho. Ocho coches, una plaza. Que recojan los cristales.']),
    antes('nudo', 'Todas las salidas', [0, 'risa', 'Dirijo el tráfico de la isla entera desde aquí. Tú eres la incidencia de la noche.'], [X, 'normal', '¿Y Polvo? ¿También pasa por tus cámaras?'], [0, 'serio', 'Pasa. Un coche claro, las noches de calima. Me ordenaron borrarlo. Nira no lo sabe.'], [X, 'sorpresa', '¿Quién te lo ordenó?'], [0, 'normal', 'Una voz muy educada, por teléfono. Ya he hablado bastante. Verde en tres, dos…']),
    // --- Kilómetro Cero
    antes('terminal', 'Última llamada', [0, 'serio', 'Última llamada para el pasajero sin coche, sin dinero y sin vergüenza.'], [X, 'burla', 'Ese vuelo lo perdí la primera noche.'], [0, 'normal', 'Y volviste a sacar billete. Arminda dice que solo hay dos clases de persona que vuelven: las tontas y las que le preocupan.'], [X, 'normal', '¿Y yo cuál soy?'], [0, 'burla', 'Vengo a averiguarlo. Embarque por la puerta de atrás.']),
    antes('plataforma', 'Firmes', [0, 'serio', 'Quince años a las órdenes de Arminda. Nunca la he visto dormir.'], [X, 'normal', '¿Le has preguntado por qué?'], [0, 'pena', 'Una vez. Me mandó dar veinte vueltas. A la cuarta entendí que era una respuesta.'], [0, 'furia', '¡Ahora, firmes! ¡Las vueltas las vas a dar tú!']),
    antes('aero', 'Luces de pista', [0, 'normal', 'Yo encendía las luces de esta pista. La noche de la Vuelta me pidieron que las apagara.'], [X, 'serio', '¿Quién?'], [0, 'pena', 'No lo sé. Una voz, por radio. Que con calima deslumbraban. Alguien no quería ver lo que tenía delante.'], [0, 'serio', 'Desde entonces no las apago por nadie. Tampoco por ti.']),
  ]),
  // Antes de la última carrera, según lo que hayas hecho con los dieciocho
  cena: { titulo: 'Un plato de más', cuando: 'menu', si: (e, q) => q.polvo && perdonados(e) >= 9, lineas: [
    [G, 'sorpresa', '{n}, asómate. Hay una cola de coches hasta el faro. Son los tenientes. Los que perdonaste.'],
    [T('flores'), 'risa', 'Traemos linternas. Una en cada curva. Con calima no se ve, pero con nosotros sí.'],
    [T('playa'), 'normal', 'Y yo miro el agua. Por si acaso.'],
    [T('lagar'), 'normal', 'Y hay cena. He puesto un plato de más. Este año creo que viene.'],
    [C, 'pena', 'Mira lo que has hecho, {n}. Veinticinco años sin que esta gente se sentara a la misma mesa.'] ] },
  deudas: { titulo: 'Las cuentas', cuando: 'menu', si: (e, q) => q.polvo && cobrados(e) >= 9, lineas: [
    [G, 'serio', '{n}, los tenientes han venido. No traen linternas. Traen la cuenta.'],
    [T('plataforma'), 'serio', 'Nos ganaste y nos cobraste. Es lo justo. Lo mismo que te hicieron a ti la primera noche.'],
    [X, 'pena', '… Lo mismo.'],
    [D, 'normal', 'No venimos a pelear. Venimos a ver si con Polvo haces igual.'],
    [A, 'serio', 'Yo cobré durante veinticinco años. No me sobró nada. Piénsalo mientras corres.'] ] },
};
