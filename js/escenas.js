// Escenas de los territorios, de los jefes y de La Caldera. Solo texto: cuándo salen lo decide historia.js.
// Hay alguien que da vueltas por la caldera las noches de calima. Le llaman Polvo, y también estuvo en la última Vuelta.
const C = 'candelaria', G = 'guaci', Y = 'yaiza', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', A = 'arminda', P = 'polvo', B = 'bentor';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas }), despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });

const junto = (a, b, titulo, ...lineas) => ({ titulo, cuando: 'menu', si: e => e.rendidas.includes(a) && e.rendidas.includes(b), lineas });

export const ESCENAS_NUEVAS = {
  // --- Al quedarte un territorio
  'zona:flores': despues('Geranio con maceta', [Y, 'risa', 'La vecina del quinto te ha tirado un geranio. Con maceta. Aquí eso es un aplauso.'], [G, 'risa', 'La Cuesta es tuya. Me quedo con el geranio.']),
  'zona:mirador': despues('A hombros', [Y, 'normal', 'Desde aquí vi mi primera carrera, a hombros de mi abuela. Iba ganando un Cernícalo.'], [Y, 'pena', 'Después dejó de haber carreras y el mirador se quedó para las parejas.']),
  'zona:escaleras': despues('Lo que dice la abuela', [G, 'risa', '¡Has bajado Las Escaleras en coche! Bueno, por la calle de al lado.'], [Y, 'normal', 'Mi abuela dice que quien baja bien esta cuesta puede bajar La Caldera. Y luego se calla y mira para otro lado.']),
  'zona:muelle': despues('La lista de ruedas', [D, 'normal', 'En este muelle se cargaban las ruedas de repuesto de la Vuelta. Mi hermano llevaba la lista.'], [D, 'pena', 'Se fue de la isla. Decía que aquí ya nadie miraba la carretera.']),
  'zona:naves': despues('Consejo de puerto', [D, 'risa', '¿Las Naves también? Voy a tener que volver a descargar barcos.'], [D, 'serio', 'Un consejo de puerto: lo que no se ve, se oye. Si algún día subes a La Caldera, escucha.']),
  'zona:bocana': despues('Paga en monedas', [G, 'normal', 'Los pescadores cuentan que un coche color arena baja a repostar una vez al mes.'], [D, 'serio', 'Paga en monedas y no habla. No preguntes.']),
  'zona:colada': despues('Trescientos años', [T, 'risa', '¡Colada Negra! Cuidado, que quema. Es broma: lleva fría trescientos años.'], [T, 'serio', 'La de arriba es otra cosa. Por allí ya no sube nadie. Casi nadie.']),
  'zona:cono': despues('Una rodada', [T, 'risa', 'En el Cono se hacen los amigos y se rompen los bajos.'], [G, 'serio', 'Mira esto: una rodada fresca que sube hacia La Caldera. Es ancha, y no es nuestra.']),
  'zona:jable': despues('La grúa', [T, 'normal', 'La grúa era de mi padre. Decía que un coche caído no tiene bando.'], [C, 'normal', 'Tu padre me arregló el embrague, Tino. Y no me lo quiso cobrar.']),
  'zona:cumbre': despues('Faros al otro lado', [U, 'normal', 'La Cumbre no se conquista. Te deja pasar. Hoy te ha dejado.'], [U, 'serio', 'Algunas noches, al otro lado, se ven unos faros. Van y vienen. Nunca bajan.']),
  'zona:pinar': despues('Los pinos aplauden', [U, 'risa', 'Te han aplaudido los pinos. Era el viento, pero cuenta.'], [G, 'risa', 'Ubay ha hecho una broma. Apunta la fecha.']),
  'zona:costa': despues('Volante torcido', [U, 'normal', 'En esta costa se corre con el volante torcido y la cabeza recta.'], [U, 'pena', 'Mi madre venía aquí a mirar el viaducto. Decía que aquella noche pasaron dos coches por el mismo sitio. Uno paró.']),
  'zona:cristal': despues('Publicidad', [N, 'serio', 'Has dejado marcas de rueda delante de todos mis escaparates. Enhorabuena: ya eres publicidad.'], [G, 'normal', 'Un limpiacristales jura que desde el piso treinta se ve una luz dando vueltas por La Caldera.']),
  'zona:obsidiana': despues('La plaza de su padre', [N, 'normal', 'Esta plaza la mandó hacer mi padre. No ha venido a verla. Ni a verme correr.'], [G, 'pena', '¿Su padre no es quien ganó la última Vuelta? Qué manera más rara de celebrarlo.']),
  'zona:linea': despues('Limpio y callado', [G, 'risa', '¡Línea Alta es tuya! El maquinista te ha saludado con la bocina.'], [C, 'normal', 'Por aquí pasaba el padre de Nira. Limpio y callado. Bentor, se llamaba. Éramos amigos.']),
  'zona:nudo': despues('A ciento ochenta', [A, 'normal', 'El Nudo. Cuatro carreteras, un semáforo y nadie que lo respete.'], [A, 'pena', 'Candelaria pasaba por aquí a ciento ochenta, saludando. ¿Te lo ha contado?']),
  'zona:volcan': despues('Una línea de salida', [A, 'serio', 'Las Coladas son tuyas. La Caldera, no. Tampoco es mía. No es de nadie.'], [G, 'serio', 'Entonces, ¿quién ha pintado allí una línea de salida?']),
  'zona:aero': despues('El hangar', [A, 'risa', 'Aquí aprendí a frenar: la pista se acaba y el mar no.'], [A, 'pena', 'Aquella noche trajeron mi coche a ese hangar, colgado de una grúa. No he vuelto a entrar.']),

  // --- Segunda parte de cada jefe: ya le has ganado cara a cara y toca tirar del hilo
  'tirar:risco': antes('Cuesta abajo', [Y, 'serio', 'Vale. Corres. Ahora viene lo de verdad: el hilo, cuesta abajo y sin red.'], [Y, 'risa', 'Mi abuela está mirando. No me hagas quedar mal, ni tampoco muy bien.']),
  'tirar:bajamar': antes('Sin luz', [D, 'normal', 'En el faro me has ganado con la luz encendida.'], [D, 'serio', 'En la bocana no hay luz. Solo el hilo, tú y yo.']),
  'tirar:picon': antes('Sin frenos', [T, 'risa', '¡Qué carrera! Me has dejado sin frenos. Mejor: en el Cono no los echo de menos.'], [T, 'serio', 'Ata bien el hilo, que tiro fuerte.']),
  'tirar:brezo': antes('El acantilado no te conoce', [U, 'normal', 'El pinar ya sabe cómo suena tu coche. El acantilado, todavía no.'], [U, 'serio', 'Agárrate al hilo y no mires abajo.']),
  'tirar:alisios': antes('No volverá a pasar', [N, 'serio', 'He repasado la carrera. Has salido mejor de casi todas las curvas.'], [N, 'normal', 'No volverá a pasar. Coge tu extremo del hilo.']),
  'tirar:cero': antes('Querer tirar', [A, 'normal', 'Una carrera la gana cualquiera. Para el hilo hay que querer tirar.'], [A, 'pena', 'Llevo mucho tiempo sujetándolo. A ver si me lo quitas.']),
  'pierde:risco': despues('Casi', [Y, 'risa', '¡Casi! «Casi» se llama la curva donde te he pasado. Vuelve cuando quieras.']),
  'pierde:bajamar': despues('Marea a favor', [D, 'normal', 'Hoy la marea venía conmigo. Mañana, ya veremos.']),
  'pierde:picon': despues('Un bocadillo', [T, 'risa', '¡Ja! Te debo un bocadillo por el susto que me has dado. ¡Otra, otra!']),
  'pierde:brezo': despues('Diez años', [U, 'normal', 'Te ha podido la niebla. A mí también me pudo, los diez primeros años.']),
  'pierde:alisios': despues('Medio segundo', [N, 'normal', 'Tercera curva, medio segundo tarde. De nada.']),
  'pierde:cero': despues('Vuelve', [A, 'normal', 'Vuelve. Necesito que alguien me gane, y no pienso dejarme.']),

  // --- La Caldera
  'final:risco': antes('Mi espalda', [Y, 'risa', 'Te doy la espalda y ciento cincuenta metros. Si me coges, te cuento el truco de mi abuela.']),
  'fin:risco': despues('El truco', [Y, 'normal', 'El truco es que no hay truco. Frenaba antes que nadie y aceleraba antes que nadie.'], [Y, 'risa', 'Y eso ya lo hacías tú. Sube y gánale.']),
  'final:bajamar': antes('Nadie sale solo', [D, 'normal', 'Vengo con toda mi gente. Al mar no se sale a solas.']),
  'fin:bajamar': despues('Lo que le falta', [D, 'risa', 'Siete contra ti y nos has mojado a todos.'], [D, 'serio', 'Polvo corre a solas. Lleva la radio apagada desde hace veinticinco años. Eso es lo que le falta.']),
  'final:picon': antes('Lluvia y lava', [T, 'risa', '¡Lluvia y lava! Cada poco echamos a quien vaya en cola. Espero no ser yo, que tengo sancocho en el fuego.']),
  'fin:picon': despues('El cable', [T, 'serio', 'Toma. Es el cable de aquella noche. Llévalo en el maletero.'], [T, 'normal', 'No es para correr. Es por si alguien se cae.']),
  'final:brezo': antes('De lado a lado', [U, 'serio', 'El monte, de lado a lado y con niebla. No me sigas a mí: sigue la carretera.']),
  'fin:brezo': despues('Quien la levanta', [U, 'normal', 'Polvo conoce la calima mejor que yo la niebla.'], [U, 'serio', 'Pero el polvo también ciega a quien lo levanta. Espera su fallo.']),
  'final:cero': antes('No levantar el pie', [A, 'serio', 'No me importa quién llegue antes. Quiero ver quién se atreve a no levantar el pie.']),
  'fin:cero': despues('El otro coche', [A, 'pena', 'Aquella noche, desde el barranco, vi pasar otro coche. Vio mis luces y siguió.'], [A, 'normal', 'Nunca lo he contado. No quería buscarle un culpable a mi error.']),
  'final:alisios': antes('Su manera de frenar', [N, 'serio', 'He visto frenar a Polvo. Frena como me enseñaron a frenar a mí.'], [N, 'normal', 'Tira del hilo y gáname. Y luego sube a averiguar quién es.']),
  'fin:alisios': despues('Dice que a pasear', [N, 'pena', 'Mi padre sale todas las noches de calima. Dice que a pasear.'], [N, 'serio', 'Si es quien creo, gánale. Hazlo por él.']),

  luces: { titulo: 'Pastores', capitulo: 3, cuando: 'menu', si: e => e.rendidas.length >= 2, lineas: [ [G, 'normal', 'Anoche vi unos faros en La Caldera. Arriba del todo, donde ya no sube nadie.'], [C, 'serio', 'Serían pastores.'], [G, 'risa', '¿Pastores a doscientos por hora?'] ] },
  arena: { titulo: 'Color arena', capitulo: 5, cuando: 'menu', si: e => e.rendidas.length >= 4, lineas: [ [G, 'normal', 'Ya van cuatro bandas que cuentan lo mismo: un coche color arena que corre a solas en La Caldera.'], [C, 'pena', 'Le llaman Polvo. Sale cuando hay calima. Y no, no sé quién es.'], [G, 'serio', 'Has tardado mucho en decir que no.'] ] },
  caldera: { titulo: 'Una nota en la puerta', cuando: 'menu', si: (e, q) => q.terminada, lineas: [
    [G, 'serio', 'Hay un problema. Alguien ha tendido otro hilo en La Caldera, y ha dejado esto en la puerta del taller.'],
    [C, 'serio', '«La Vuelta no se regala. Que lo demuestre». Lo firma Polvo.'],
    [N, 'normal', 'Entonces subimos contigo. Cada cual te pondrá la prueba que mejor se le da, y nadie va a levantar el pie.'],
    [Y, 'risa', 'Si puedes con los seis, no quedará en la isla quien te gane. Bueno, quedará Polvo.'] ] },
  calima: { titulo: 'Se levanta la calima', capitulo: 8, cuando: 'menu', si: (e, q) => q.polvo, vinetas: [['polvo', 'En La Caldera, un coche color arena espera con el motor en marcha.']], lineas: [
    [G, 'serio', 'Mira el cielo. Se está levantando la calima, como aquella noche.'],
    [C, 'serio', 'Son dos vueltas a la isla: la que se cortó y la que falta. Guarda algo para la segunda.'],
    [A, 'normal', 'Estaremos en la radio. Todos.'] ] },
  'vuelta:antes': antes('Polvo', [P, 'serio', 'Has tardado veinticinco años.'], [G, 'serio', '¿Nos conocemos?'], [P, 'normal', 'La isla entera cree que sabe quién ganó aquella noche. Corre, y en la meta te lo cuento.'], [C, 'serio', 'Y si en el viaducto ves luces abajo…'], [G, 'normal', '… paramos.']),
  'vuelta:pierde': despues('La calima vuelve', [P, 'normal', 'No está mal. La calima vuelve siempre. Yo también.'], [C, 'risa', 'Has llegado a la meta. Yo no puedo decir lo mismo. Descansa y otra vez.']),
  'vuelta:pierde2': despues('Mira la carretera', [P, 'serio', 'Ibas mirando mi coche. Mira la carretera.'], [G, 'normal', 'En la segunda vuelta gasta el turbo antes que tú. Pégate a su rebufo y sal en la última recta.']),
  'vuelta:gana': { vinetas: [['meta', 'Veinticinco años después, alguien rompe el hilo.']], ...despues('El hilo se rompe', [G, 'risa', '¡El hilo! ¡Has roto el hilo de meta!'], [P, 'normal', 'Doscientos metros. Ahí paró Candelaria, y ahí tendría que haber parado yo.'], [N, 'pena', 'Quítate el casco, papá.'],
    [B, 'pena', 'Yo también vi las luces del barranco. Las vi antes que nadie, y no levanté el pie.'],
    [B, 'pena', 'Y el golpe de la primera noche fue mío. Si juntabas el hilo, había que contarlo todo. Me dio miedo.'],
    [B, 'pena', 'Gané una Vuelta que no era mía. Por eso partí el hilo. Por eso corro a solas: para que nadie la gane sin merecerla.'],
    [C, 'risa', 'Bentor, qué bobo eres. Veinticinco años dando vueltas, con lo cerca que está mi taller.'],
    [B, 'normal', 'Esta vez lo ha roto quien tenía que romperlo.'],
    [C, 'risa', 'Pues ponle otro nudo, que el año que viene se corre otra vez. Y el otro, y el otro.']) },
  epilogo: { titulo: 'El año que viene', capitulo: 9, cuando: 'menu', si: (e, q) => q.campeon, lineas: [
    [G, 'risa', 'Ya hay cuarenta coches apuntados para la próxima. Y uno color arena, con acompañante.'],
    [A, 'normal', 'Las luces del viaducto las pongo yo. Todas.'],
    [B, 'risa', 'Y yo he traído la copa. La tenía en un armario. Candelaria la usa de tiesto.'],
    [C, 'risa', 'Es el geranio más rápido de la isla. Anda, sal a correr.'] ] },
  // --- Charlas en el taller: quienes te han dado su trozo se van conociendo
  'par:risco-picon': junto('risco', 'picon', 'Sin frenos', [T, 'risa', 'Yaiza, ¿tu abuela corría de verdad o lo cuentas para presumir?'], [Y, 'serio', 'Tres Vueltas. En ninguna gastó las pastillas de freno.'], [T, 'normal', 'Tráela al taller. A ver si me enseña.'], [C, 'risa', 'Ni se os ocurra, que luego quiere conducir ella.']),
  'par:risco-bajamar': junto('risco', 'bajamar', 'La rueda de repuesto', [D, 'normal', 'Ha aparecido la lista de ruedas de mi hermano. El último nombre es el Cernícalo.'], [Y, 'normal', '¿Cuántas se llevó?'], [D, 'serio', 'Cuatro. Y una nota al lado: «La de repuesto no, que pesa».'], [C, 'risa', 'Qué testaruda era. Y qué razón tenía.']),
  'par:bajamar-brezo': junto('bajamar', 'brezo', 'Dos que hablan poco', [D, 'normal', 'Buenas.'], [U, 'normal', 'Buenas.'], [G, 'risa', 'Llevan así media hora. Creo que se han hecho amigos.'], [U, 'risa', 'Desde su puerto se oye mi viento.']),
  'par:risco-alisios': junto('risco', 'alisios', 'El limonero', [Y, 'risa', 'Nira, ¿es verdad que en Las Torres los garajes tienen moqueta?'], [N, 'normal', 'Moqueta no. Suelo radiante.'], [Y, 'risa', 'En el mío hay un limonero. Gano yo.'], [N, 'risa', '… ¿Dentro? Eso tengo que verlo.']),
  'par:picon-cero': junto('picon', 'cero', 'Pagado con un gracias', [A, 'pena', 'Tino, tu padre me subió el coche con la grúa y nunca me pasó la factura.'], [T, 'normal', 'Lo apuntaba todo en una libreta. En lo tuyo pone: «Pagado con un gracias».'], [A, 'pena', 'No se lo llegué a dar.'], [T, 'risa', 'Vive a dos calles y los domingos hace sancocho. Tú verás.']),
  'par:alisios-cero': junto('alisios', 'cero', 'Tu nombre', [N, 'serio', 'Arminda, mi padre nunca pronuncia tu nombre. Si sales en la radio, la apaga.'], [A, 'normal', 'Cada cual tiene su manera de acordarse de aquella noche.'], [N, 'pena', 'Él dice que no se acuerda de nada.'], [A, 'serio', 'Pues mira por la ventana cuando haya calima, a ver si sigue en casa.']),
  bolsillo: { titulo: 'El dinero no frena', cuando: 'menu', si: e => e.bolsa.dinero >= 9000, lineas: [ [C, 'risa', 'Eso que llevas en el bolsillo abulta más que el motor.'], [C, 'normal', 'Gástalo en el coche. El dinero no frena en las curvas.'] ] },
  cuatro: { titulo: 'La llave del doce', cuando: 'menu', si: e => e.bolsa.coches.length >= 4, lineas: [ [G, 'risa', 'Cuatro coches. He tenido que aparcar el mío en casa de mi madre.'], [C, 'normal', 'Y los cuatro con mis herramientas. Alguien tiene mi llave del doce, y no miro a nadie.'], [G, 'pena', '… Mañana te la traigo.'] ] },
  'modo:tropel': antes('Tropel', [G, 'risa', 'Tropel: sale la banda entera, ocho coches en una calle. En la primera curva, cabeza fría; el hueco viene después.']),
  'modo:caza': antes('Caza', [G, 'normal', 'Esto es una caza. Tu rival sale con ventaja: tienes que adelantarlo y dejarlo atrás antes de la meta.']),
};
