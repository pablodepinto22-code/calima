// Escenas de los territorios, de los jefes y de La Caldera. Solo texto: cuándo salen lo decide historia.js.
// Hay alguien que da vueltas por la caldera las noches de calima. Le llaman Polvo, y también estuvo en la última Vuelta.
const X = 'tu', C = 'candelaria', G = 'guaci', Y = 'yaiza', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', A = 'arminda', P = 'polvo', B = 'bentor';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas }), despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });

const junto = (a, b, titulo, ...lineas) => ({ titulo, cuando: 'menu', si: e => e.rendidas.includes(a) && e.rendidas.includes(b), lineas });

export const ESCENAS_NUEVAS = {
  // --- Al quedarte un territorio
  'zona:flores': despues('Geranio con maceta', [Y, 'risa', 'La vecina del quinto te ha tirado un geranio. Con maceta. Aquí eso es un aplauso.'], [G, 'risa', 'La Cuesta es tuya. Me quedo con el geranio.']),
  'zona:mirador': despues('A hombros', [Y, 'normal', 'Desde aquí vi mi primera carrera, a hombros de mi abuela. Iba ganando un Cernícalo.'], [X, 'normal', '¿Este Cernícalo?'], [Y, 'pena', 'Ese. Después dejó de haber carreras, y el mirador se quedó para las parejas.']),
  'zona:escaleras': despues('Lo que dice la abuela', [G, 'risa', '¡Has bajado Las Escaleras en coche! Bueno, por la calle de al lado.'], [Y, 'normal', 'Mi abuela dice que quien baja bien esta cuesta puede bajar La Caldera. Y luego se calla y mira para otro lado.'], [X, 'normal', 'Aquí todo el mundo se calla en la misma parte.']),
  'zona:muelle': despues('La lista de ruedas', [D, 'normal', 'En este muelle se cargaban las ruedas de repuesto de la Vuelta. Mi hermano llevaba la lista.'], [X, 'normal', '¿Y dónde está ahora?'], [D, 'pena', 'Lejos. Decía que aquí ya nadie miraba la carretera. Le voy a escribir.']),
  'zona:naves': despues('Consejo de puerto', [D, 'risa', '¿Las Naves también? Voy a tener que volver a descargar barcos.'], [D, 'serio', 'Un consejo de puerto: lo que no se ve, se oye. Si algún día subes a La Caldera, escucha.']),
  'zona:bocana': despues('Paga en monedas', [G, 'normal', 'Los pescadores cuentan que un coche color arena baja a repostar una vez al mes.'], [D, 'serio', 'Paga en monedas y no habla. No preguntes.']),
  'zona:colada': despues('Trescientos años', [T, 'risa', '¡Colada Negra! Cuidado, que quema. Es broma: lleva fría trescientos años.'], [X, 'normal', '¿«Casi»?'], [T, 'serio', '¡He dicho nadie! ¡Nadie!']),
  'zona:cono': despues('Una rodada', [T, 'risa', 'En el Cono se hacen los amigos y se rompen los bajos.'], [X, 'serio', 'Mira. Una rodada fresca, hacia La Caldera.'], [G, 'serio', 'Es ancha, y no es nuestra. Es la misma que dejó Polvo aquella noche.']),
  'zona:jable': despues('La grúa', [T, 'normal', 'La grúa era de mi padre. Decía que un coche caído no tiene bando.'], [C, 'normal', 'Tu padre me arregló el embrague, Tino. Y no me lo quiso cobrar.']),
  'zona:cumbre': despues('Faros al otro lado', [U, 'normal', 'La Cumbre no se conquista. Te deja pasar. Hoy te ha dejado.'], [U, 'serio', 'Algunas noches, al otro lado, se ven unos faros. Van y vienen. Nunca bajan.']),
  'zona:pinar': despues('Los pinos aplauden', [U, 'risa', 'Te han aplaudido los pinos. Era el viento, pero cuenta.'], [G, 'risa', 'Ubay ha hecho una broma. Apunta la fecha.']),
  'zona:costa': despues('Volante torcido', [U, 'normal', 'En esta costa se corre con el volante torcido y la cabeza recta.'], [U, 'pena', 'Mi madre venía aquí a mirar el viaducto. Decía que aquella noche pasaron dos coches por el mismo sitio. Uno paró.'], [X, 'serio', '¿Y el otro?'], [U, 'normal', 'El otro ganó.']),
  'zona:cristal': despues('Publicidad', [N, 'serio', 'Has dejado marcas de rueda delante de todos mis escaparates. Enhorabuena: ya eres publicidad.'], [G, 'normal', 'Un limpiacristales jura que desde el piso treinta se ve una luz dando vueltas por La Caldera.']),
  'zona:obsidiana': despues('La plaza de su padre', [N, 'normal', 'Esta plaza la mandó hacer mi padre. No ha venido a verla. Ni a verme correr.'], [X, 'normal', '¿Por qué no viene?'], [N, 'pena', 'Dice que sale a pasear. Todas las noches. Con lo que odia andar.']),
  'zona:linea': despues('Limpio y callado', [G, 'risa', '¡Línea Alta es tuya! El maquinista te ha saludado con la bocina.'], [C, 'normal', 'Por aquí entrenaba con Bentor, el padre de Nira. Limpio y callado. Éramos amigos.'], [X, 'normal', '¿Erais?'], [C, 'pena', 'Lleva veinticinco años sin venir a arreglar el coche.']),
  'zona:nudo': despues('A ciento ochenta', [A, 'normal', 'El Nudo. Cuatro carreteras, un semáforo y nadie que lo respete.'], [A, 'pena', 'Candelaria pasaba por aquí a ciento ochenta, saludando con la mano. Yo la odiaba. Quería ser ella.']),
  'zona:volcan': despues('Una línea de salida', [A, 'serio', 'Las Coladas son tuyas. La Caldera, no. Tampoco es mía. No es de nadie.'], [X, 'serio', 'Pues alguien ha pintado allí arriba una línea de salida. Y la pintura está fresca.']),
  'zona:aero': despues('El hangar', [A, 'risa', 'Aquí aprendí a frenar: la pista se acaba y el mar no.'], [A, 'pena', 'Aquella noche trajeron mi coche a ese hangar, colgado de una grúa. No he vuelto a entrar.']),

  // --- Segunda parte de cada jefe: ya le has ganado cara a cara y toca tirar del hilo
  'tirar:risco': antes('Cuesta abajo', [Y, 'furia', '¡Una carrera la gana cualquiera! ¡El hilo hay que arrancármelo!'], [Y, 'serio', 'Cuesta abajo y sin red, {n}. Como te despistes, te como.']),
  'tirar:bajamar': antes('Sin luz', [D, 'serio', 'En el faro me has ganado con la luz encendida.'], [D, 'furia', 'En la bocana no hay luz, ni testigos, ni sitio para los dos.']),
  'tirar:picon': antes('Sin frenos', [T, 'furia', '¡Me has quemado los frenos! ¡Pues ahora bajo sin ellos! ¡Y tú delante!'], [T, 'risa', '¡Ata bien el hilo, que te voy a arrancar el brazo!']),
  'tirar:brezo': antes('El acantilado no te conoce', [U, 'serio', 'El pinar te ha perdonado. El acantilado no perdona a nadie.'], [U, 'furia', 'No mires abajo. Abajo ya te está mirando a ti.']),
  'tirar:alisios': antes('No volverá a pasar', [N, 'furia', '¡Ha sido la lluvia! ¡Y la rueda! ¡Y tú, que no sabes ni lo que has hecho!'], [N, 'serio', 'No volverá a pasar. Coge tu extremo y prepárate para soltarlo.']),
  'tirar:cero': antes('Querer tirar', [A, 'furia', '¿Una carrera y ya te crees alguien? ¡Tira del hilo! ¡Tira, si te atreves!'], [X, 'serio', 'Suéltalo tú. Pesará menos.'], [A, 'pena', 'Llevo media vida sujetándolo. No sé tener la mano abierta.']),
  'pierde:risco': despues('Ni de lejos', [Y, 'risa', '¡Ni de lejos! ¿Te traigo una silla para que veas la próxima desde la acera?']),
  'pierde:bajamar': despues('Al fondo', [D, 'serio', 'Al fondo. Con los demás. Vuelve cuando aprendas a flotar, {n}.']),
  'pierde:picon': despues('Chatarra', [T, 'risa', '¡Chatarra! ¡Más chatarra para mi patio! ¡Trae otro, que este ya lo he roto!']),
  'pierde:brezo': despues('Silencio', [U, 'serio', '¿Oyes eso? Es el monte, tranquilo otra vez.']),
  'pierde:alisios': despues('Qué aburrimiento', [N, 'burla', 'Tercera curva, medio segundo tarde. Qué aburrimiento. Que alguien le llame un taxi.']),
  'pierde:cero': despues('Otra vez en cero', [A, 'furia', '¡Otra vez en cero! ¡Donde te dejé, {n}! ¡Levántate y vuelve, o vete de una vez!']),

  // --- La Caldera
  'final:risco': antes('Mi espalda', [Y, 'burla', 'Que me caigas bien no significa que levante el pie. Te saco ciento cincuenta metros. Si me coges, te cuento el truco de mi abuela.']),
  'fin:risco': despues('El truco', [Y, 'normal', 'El truco es que no hay truco. Frenaba antes que nadie y aceleraba antes que nadie.'], [Y, 'risa', 'Y eso ya lo hacías tú la primera noche. Por eso te quité las ruedas, {n}. Sube y gánale.']),
  'final:bajamar': antes('Nadie sale solo', [D, 'normal', 'Vengo con toda mi gente. Al mar no se sale a solas.']),
  'fin:bajamar': despues('Lo que le falta', [D, 'risa', 'Siete contra ti y nos has mojado a todos.'], [D, 'serio', 'Polvo corre a solas. Lleva la radio apagada desde hace veinticinco años. Eso es lo que le falta.']),
  'final:picon': antes('Lluvia y lava', [T, 'risa', '¡Lluvia y lava! Cada poco echamos a quien vaya en cola. Espero no ser yo, que tengo sancocho en el fuego.']),
  'fin:picon': despues('El cable', [T, 'serio', 'Toma. Es el cable de aquella noche. Llévalo en el maletero.'], [T, 'normal', 'No es para correr. Es por si alguien se cae.'], [X, 'normal', 'Espero no usarlo.'], [T, 'pena', 'Eso mismo dijo ella.']),
  'final:brezo': antes('De lado a lado', [U, 'serio', 'El monte, de lado a lado y con niebla. No me sigas a mí: sigue la carretera.']),
  'fin:brezo': despues('Quien la levanta', [U, 'normal', 'Polvo conoce la calima mejor que yo la niebla.'], [U, 'serio', 'Pero el polvo también ciega a quien lo levanta. Espera su fallo.']),
  'final:cero': antes('No levantar el pie', [A, 'serio', 'No me importa quién llegue antes. Quiero ver quién se atreve a no levantar el pie.']),
  'fin:cero': despues('El otro coche', [A, 'pena', 'Aquella noche, desde el barranco, vi pasar otro coche. Redujo. Vio mis luces. Y siguió.'], [X, 'serio', '¿Viste quién era?'], [A, 'normal', 'Color claro. No quise saber más: bastante tenía con mi parte de la culpa.']),
  'final:alisios': antes('Su manera de frenar', [N, 'serio', 'He visto frenar a Polvo. Frena como me enseñaron a frenar a mí.'], [N, 'pena', 'No me preguntes más. Tira del hilo y gáname.']),
  'fin:alisios': despues('La letra de la nevera', [N, 'pena', '{n}, enséñame esa carta tuya. … Esa letra me dejaba notas en la nevera: «Hay sopa. Vuelvo tarde».'], [X, 'sorpresa', '¿Tu padre?'], [N, 'serio', 'Sale todas las noches de calima. Si es él, gánale. No para hundirlo. Para que pueda parar.']),

  luces: { titulo: 'Pastores', capitulo: 3, cuando: 'menu', si: e => e.rendidas.length >= 2, lineas: [ [G, 'serio', 'Anoche vi unos faros en La Caldera. Arriba del todo, donde ya no sube nadie.'], [C, 'serio', 'Serían pastores.'], [X, 'burla', '¿Pastores a doscientos por hora?'], [C, 'serio', 'Hay cabras muy nerviosas. Come algo, {n}, que te estás quedando en los huesos.'], [G, 'serio', 'Era Polvo. Da vueltas y vueltas y vueltas. Como quien ha perdido algo.'] ] },
  arena: { titulo: 'Color arena', capitulo: 5, cuando: 'menu', si: e => e.rendidas.length >= 4, lineas: [ [G, 'serio', 'Cuatro bandas, y ninguna sabe quién es Polvo. Solo que mandó quitártelo todo. Y que se quedó tu carta.'], [X, 'serio', 'Me la devolvió. La leyó dos veces y le temblaba la mano.'], [C, 'pena', 'A lo mejor no quería echarte, {n}. A lo mejor quería ver si volvías.'], [G, 'serio', '¿Tú sabes quién es?'], [C, 'pena', '… No. Claro que no.'], [G, 'serio', 'Has tardado mucho en decir que no.'] ] },
  caldera: { titulo: 'Una nota en la puerta', cuando: 'menu', si: (e, q) => q.terminada, lineas: [
    [G, 'serio', '{n}, alguien ha tendido otro hilo en La Caldera. Y ha dejado esto en la puerta del taller.'],
    [X, 'serio', '«Has vuelto. Sube». Es la misma letra que la de mi carta.'],
    [N, 'normal', 'Entonces subimos contigo. Cada cual te pondrá la prueba que mejor se le da, y nadie va a levantar el pie.'],
    [Y, 'risa', 'Si puedes con los seis, no quedará en la isla quien te gane. Bueno, quedará Polvo.'] ] },
  calima: { titulo: 'Se levanta la calima', capitulo: 8, cuando: 'menu', si: (e, q) => q.polvo, vinetas: [['polvo', 'En La Caldera, un coche color arena espera con el motor en marcha.']], lineas: [
    [G, 'serio', 'Mira el cielo. Se está levantando la calima, como aquella noche.'],
    [C, 'serio', 'Son dos vueltas a la isla: la que se cortó y la que falta. Guarda algo para la segunda.'],
    [X, 'normal', '¿Y si en el viaducto hay luces?'], [C, 'pena', 'Entonces ya sabes lo que hay que hacer. Por eso te han llamado a ti.'] ] },
  'vuelta:antes': antes('Polvo', [P, 'serio', 'Te lo quité todo, {n}. Coche, dinero y nombre. ¿Qué haces aquí?'], [X, 'serio', 'Me llamaste tú. «Se busca a alguien que corra y que sepa parar».'], [P, 'furia', '¡Escribo esa carta todos los años! ¡Vienen, pierden y se van! ¡Nadie vuelve! ¡Nadie!'], [X, 'normal', 'Pues ya ves.'], [P, 'serio', 'No te voy a regalar ni un metro. Si lo hiciera, no serviría de nada. Arranca.'], [C, 'serio', 'Y si en el viaducto ves luces abajo…'], [X, 'normal', '… paro.']),
  'vuelta:pierde': despues('La calima vuelve', [P, 'pena', 'No basta. … Creí que esta vez sí.'], [G, 'sorpresa', '¿Habéis oído eso? ¡Quería perder!'], [C, 'risa', 'Has llegado a la meta, {n}. Yo no puedo decir lo mismo. Descansa y otra vez.']),
  'vuelta:pierde2': despues('Mira la carretera', [P, 'furia', '¡Miras mi coche y no la carretera! ¡Es lo que hice yo! ¡No hagas lo que hice yo!'], [G, 'normal', 'En la segunda vuelta gasta el turbo antes que tú. Pégate a su rebufo y sal en la última recta.']),
  'vuelta:gana': { vinetas: [['meta', 'Veinticinco años después, alguien rompe el hilo.']], ...despues('El hilo se rompe', [G, 'risa', '¡El hilo! ¡{n} ha roto el hilo!'], [P, 'normal', 'Doscientos metros. Ahí paró Candelaria, y ahí tendría que haber parado yo.'], [N, 'pena', 'Quítate el casco, papá. Hace veinticinco años que lo llevas puesto.'],
    [B, 'pena', 'Vi las luces del barranco. Reduje. Y pensé: «Ya parará alguien». Paró ella. Yo gané.'],
    [X, 'serio', 'Me escribiste para que te ganara. Y la primera noche me lo quitaste todo.'],
    [B, 'pena', 'Quería que alguien contara la verdad, y me moría de miedo de que la contara. Las dos cosas a la vez. Lo siento, {n}.'], [A, 'normal', 'Yo también me callé, Bentor. Ponte a la cola.'],
    [C, 'risa', 'Bentor, qué bobo eres. Veinticinco años dando vueltas, con lo cerca que está mi taller.'],
    [B, 'normal', 'Esta vez lo ha roto quien sabía parar.'],
    [C, 'risa', 'Pues ponle otro nudo, {n}, que el año que viene se corre otra vez. Y el otro, y el otro.']) },
  epilogo: { titulo: 'El año que viene', capitulo: 9, cuando: 'menu', si: (e, q) => q.campeon, lineas: [
    [G, 'risa', 'Ya hay cuarenta coches apuntados para la próxima. Y uno color arena, con acompañante.'],
    [A, 'normal', 'Las luces del viaducto las pongo yo. Todas.'],
    [B, 'risa', 'Este año no he escrito ninguna carta. Y he traído la copa. Candelaria la usa de tiesto.'],
    [C, 'risa', 'Es el geranio más rápido de la isla.'], [X, 'risa', '¿Y mi motor cómo se llama ahora?'], [T, 'risa', '¡Igual! ¡{n}! ¡Pero ahora con cariño!'] ] },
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
