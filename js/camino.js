// El camino de la historia: ocho capítulos en línea recta, un objetivo cada vez y una sola secundaria a la vista.
// Aquí está el orden de todo: con quién se corre, con qué nivel, qué se abre después y cómo se explica. Solo datos y reglas, sin pantalla.
// Mientras dura la historia no hay que elegir nada. Al acabarla, la isla queda libre: el Ranking de los 100 y todo lo demás.

/** Cada capítulo: su banda, a qué se va y qué se saca de él */
export const CAPITULOS = [
  { n: 1, titulo: 'El regreso', banda: null, resumen: 'Cinco años fuera. Candelaria te presta un Cernícalo y Polvo te busca la primera carrera.' },
  { n: 2, titulo: 'El primero que habla', banda: 'risco', resumen: 'Mateo, el líder de Risco Vivo, salía detrás de ti la noche del accidente. Si le ganas, hablará.' },
  { n: 3, titulo: 'La voz en la radio', banda: 'bajamar', resumen: 'Doramas escuchaba la radio del equipo de Vargas. Está en el puerto, y no habla con cualquiera.' },
  { n: 4, titulo: 'El papel perdido', banda: 'brezo', resumen: 'Alguien denunció el choque aquella misma noche. El papel sigue en el monte, con Ubay.' },
  { n: 5, titulo: 'Dos décimas', banda: 'alisios', resumen: 'Nira sabe por qué Vargas tenía miedo. Y Vargas ha empezado a fijarse en Guaci.' },
  { n: 6, titulo: 'El hueco de Guaci', banda: 'picon', resumen: 'Guaci corre ahora para Vargas. Sigues con Polvo, camino del volcán de Tino.' },
  { n: 7, titulo: 'Quien apagó la luz', banda: 'cero', resumen: 'Bruno era del equipo de Vargas. Solo él puede decir quién dio la orden.' },
  { n: 8, titulo: 'La misma recta', banda: null, resumen: 'Tres carreras en Ciudad Circuito. La última, contra Vargas, donde empezó todo.' },
];

/** Lo que hay que hacer, en orden. rival: a quién se gana. nivel y destreza: con qué corre. puesto: en qué lugar del Ranking te deja ganar.
 * coche: lo que conduce cada líder, y lo que te llevas. voz: lo que te dicen al salir a la calle. */
const P = 'polvo', C = 'candelaria', G = 'guaci';
export const PASOS = [
  { id: 'rival:nieves', cap: 1, rival: 'nieves', destreza: .8, puesto: 100, titulo: 'Gana a Nieves', txt: 'Tu primera carrera en cinco años. Nieves corre con un coche igual que el tuyo.', voz: [P, 'normal', 'Sigue la línea verde hasta el cuadro pintado en el suelo. Párate dentro y empieza la carrera.'] },
  { id: 'taller', cap: 1, tienda: 'taller', titulo: 'Mejora el coche en el taller', txt: 'Con lo que has ganado, compra una pieza en «Mejoras». El motor es un buen comienzo.', voz: [C, 'risa', 'Primer premio, primera pieza. Ven al taller: gastar en motor no es gastar.'] },
  { id: 'rival:chano', cap: 1, rival: 'chano', nivel: 8, destreza: 0.83, bote: 1300, puesto: 92, titulo: 'Gana a Chano', txt: 'Ya estás en la lista, pero en el último puesto. Chano es el 92: gánale y subes ocho de golpe.', voz: [P, 'normal', 'Tu nombre ha vuelto a la lista, {n}. Abajo del todo, pero ha vuelto. Ahora, a por Chano.'] },

  { id: 'rival:suso', cap: 2, rival: 'suso', nivel: 12, destreza: 0.8, bote: 1500, puesto: 85, titulo: 'Gana a Suso', txt: 'Mateo no corre contra desconocidos. Gana antes a dos de los suyos: Suso es el primero.', voz: [G, 'risa', 'Yo leo las curvas y tú las corres. Suso está en la costa: cuenta la velocidad, no el puesto.'] },
  { id: 'rival:besay', cap: 2, rival: 'besay', nivel: 16, destreza: 0.88, bote: 1700, puesto: 77, titulo: 'Gana a Besay', txt: 'El segundo de Risco Vivo. Detrás de él solo queda Mateo.', voz: [G, 'normal', 'Besay corre entre tejados. Yo voy contigo: si entro en los puntos, también es tu victoria.'] },
  { id: 'rival:mateo', cap: 2, rival: 'mateo', nivel: 30, destreza: 0.87, coche: 'falua', bote: 1900, puesto: 66, titulo: 'Reta a Mateo', txt: 'Uno contra uno. Si ganas, te cuenta lo que vio y te llevas su coche.', voz: [P, 'serio', 'Mateo quema el turbo en las subidas. Aguántale y pásale bajando.'] },

  { id: 'rival:ithaisa', cap: 3, rival: 'ithaisa', nivel: 25, destreza: 0.84, bote: 2100, puesto: 59, titulo: 'Gana a Ithaisa', txt: 'La primera del puerto. Es una carrera de un punto a otro: no hay segunda vuelta.', voz: [G, 'normal', 'Ithaisa mira cada barco que entra. Hoy que mire cómo salimos.'] },
  { id: 'rival:jonay', cap: 3, rival: 'jonay', nivel: 33, destreza: 0.86, bote: 2300, puesto: 52, titulo: 'Gana a Jonay', txt: 'El último antes de Doramas. Se corre de noche, entre contenedores.', voz: [C, 'normal', 'Antes de Jonay, pasa por el taller. En el muelle se nota cada pieza.'] },
  { id: 'rival:doramas', cap: 3, rival: 'doramas', nivel: 38, destreza: 0.89, coche: 'tenique', bote: 2500, puesto: 45, titulo: 'Reta a Doramas', txt: 'Uno contra uno, con lluvia. Oyó algo por la radio la noche del accidente.', voz: [P, 'serio', 'Doramas pesa mucho: no le empujes. Espera su error, que con lluvia llega.'] },

  { id: 'rival:guacimara', cap: 4, rival: 'guacimara', nivel: 43, destreza: 1, holgura: 1.07, bote: 2700, puesto: 38, titulo: 'Corre la prueba de Guacimara', txt: 'Aquí no hay rivales: pasa por las puertas antes de que se acabe el tiempo.', voz: [G, 'normal', 'Cada puerta te da segundos. No las busques perfectas: llega.'] },
  { id: 'rival:gazmira', cap: 4, rival: 'gazmira', nivel: 47, destreza: 0.9, bote: 2900, puesto: 32, titulo: 'Atrapa a Gazmira', txt: 'Sale con ventaja. Alcánzala y pásala antes de la meta.', voz: [G, 'risa', 'Gazmira sale antes y tú la cazas. Pégate detrás de su coche: el aire te lleva.'] },
  { id: 'rival:ubay', cap: 4, rival: 'ubay', nivel: 51, destreza: 0.94, coche: 'mencey', bote: 3100, puesto: 27, titulo: 'Reta a Ubay', txt: 'Uno contra uno por el acantilado. Guarda un papel que lleva cinco años escondido.', voz: [P, 'pena', 'Ese papel… Gánale y lo entenderás. Yo te espero arriba.'] },

  { id: 'rival:tirma', cap: 5, rival: 'tirma', nivel: 54, destreza: 0.86, bote: 3300, puesto: 23, titulo: 'Gana a Tirma', txt: 'Cada pocos segundos cae quien va en último lugar. Aguanta hasta el final.', voz: [P, 'normal', 'No hace falta ir en cabeza, {n}. Solo no ser quien va en cola cuando suene el reloj.'] },
  { id: 'rival:aythami', cap: 5, rival: 'aythami', nivel: 56, destreza: 0.9, bote: 3500, puesto: 19, titulo: 'Gana a Aythami', txt: 'Al atardecer, por la costa. Después ya solo queda Nira.', voz: [G, 'serio', 'Me ha escrito alguien del equipo de Vargas. Luego te cuento. Ahora, Aythami.'] },
  { id: 'rival:nira', cap: 5, rival: 'nira', nivel: 62, destreza: 0.95, coche: 'magec', bote: 3800, puesto: 16, titulo: 'Reta a Nira', txt: 'Uno contra uno. Nira no falla nunca: tendrás que correr más.', voz: [P, 'serio', 'Nira clava la línea. Pégate a su rebufo y guárdate el turbo para el final.'] },

  { id: 'rival:adasat', cap: 6, rival: 'adasat', nivel: 71, destreza: 1.05, bote: 4100, puesto: 14, titulo: 'Gana a Adasat', txt: 'La primera sin Guaci. Polvo vuelve a subirse a un coche para correr contigo.', voz: [P, 'serio', 'Hace años que no me ponía el casco. Hoy corro yo contigo.'] },
  { id: 'rival:romulo', cap: 6, rival: 'romulo', nivel: 72, destreza: 0.86, bote: 4400, puesto: 13, titulo: 'Gana a Rómulo', txt: 'Por la lava, de un punto a otro. Detrás está Tino.', voz: [C, 'serio', 'El volcán come neumáticos, {n}. Sal con el coche a punto.'] },
  { id: 'rival:tino', cap: 6, rival: 'tino', nivel: 80, destreza: 1.07, coche: 'tindaya', bote: 4700, puesto: 12, titulo: 'Reta a Tino', txt: 'Uno contra uno en el cono. Fue quien te sacó del coche aquella noche.', voz: [P, 'normal', 'Tino frena tardísimo y se abre. Espérale por dentro.'] },

  { id: 'rival:teguise', cap: 7, rival: 'teguise', nivel: 73, destreza: 0.94, bote: 5000, puesto: 11, titulo: 'Gana a Teguise', txt: 'Kilómetro Cero, los vecinos de Vargas. Se corre con lluvia.', voz: [G, 'serio', 'He vuelto, y no me voy más. Teguise, en la pista larga. Yo cubro detrás.'] },
  { id: 'rival:naira', cap: 7, rival: 'naira', nivel: 77, destreza: 0.99, bote: 5300, puesto: 10, titulo: 'Atrapa a Naira', txt: 'Sale con ventaja. Pásala antes de la meta y Bruno ya no podrá negarse.', voz: [G, 'normal', 'Naira sale con ventaja, pero en las curvas levanta el pie. Ahí la tienes.'] },
  { id: 'rival:bruno', cap: 7, rival: 'bruno', nivel: 87, destreza: 0.94, coche: 'garoe', bote: 5600, puesto: 8, titulo: 'Reta a Bruno', txt: 'El último testimonio. Si ganas, entras entre los 10 mejores y se abre Ciudad Circuito.', voz: [P, 'serio', 'Bruno vuela en las rectas. Apriétale en las curvas lentas.'] },

  { id: 'camp.1', cap: 8, puesto: 7, titulo: 'Clasifícate en Ciudad Circuito', txt: 'Una vuelta contra el reloj. Con la medalla de plata estás dentro.', voz: [C, 'risa', 'Tu Alisio está fuera, con el motor caliente. Ve a clasificarte.'] },
  { id: 'camp.6', cap: 8, nivel: 82, destreza: 0.89, puesto: 2, titulo: 'Gana la semifinal con Guaci', txt: 'Carrera por parejas, con lluvia. Vale que gane cualquiera de los dos.', voz: [G, 'risa', 'Hoy corremos en pareja. Si llegas tú o llego yo, pasamos.'] },
  { id: 'camp.10', cap: 8, nivel: 84, destreza: 0.95, puesto: 1, titulo: 'La final contra Vargas', txt: 'Dos vueltas. La misma recta, el mismo rival. Esta vez con las cámaras encendidas.', voz: [P, 'serio', 'Cinco años, {n}. Ve a por lo tuyo.'] },
];
const INDICE = Object.fromEntries(PASOS.map((q, k) => [q.id, k])), FIN = PASOS.length;
export const pasoDeId = id => PASOS[INDICE[id]] || null;
/** Cuántos pasos hay que tener hechos para que algo aparezca */
const tras = id => INDICE[id] + 1;

/** Las secundarias. Las seis primeras son de la historia, una por capítulo. Cinco recuperan una pieza del Alisio, tu coche de antes:
 * cada una mejora ya el coche que llevas y deja el Alisio listo para la final. La sexta es de Guaci. Nunca hay más de una en el mapa. */
export const SECUNDARIAS = [
  { id: 'sec:gomas', tras: tras('rival:suso'), cap: 2, tipo: 'desafio', desafio: 'radar10', pieza: 'gomas', icono: 'radares', titulo: 'Las ruedas del Alisio', quien: C, txt: 'Pasa bajo el radar de Costa baja a más de 155 km/h. Quien tiene tus ruedas solo las da a quien corre de verdad.', voz: [C, 'risa', 'He encontrado las ruedas de tu Alisio. Su dueño las regala a quien pase a más de 155 por el radar de Costa baja.'] },
  { id: 'sec:frenos', tras: tras('rival:ithaisa'), cap: 3, tipo: 'encargo', encargo: { clase: 'entrega', de: 'gasolina2', a: 'taller', nombre: 'Los frenos del Alisio', nota: 'Han llegado en barco.', quien: null, detras: [] }, pieza: 'frenos', icono: 'caja', titulo: 'Los frenos del Alisio', quien: C, txt: 'Han llegado en barco. Recógelos en el muelle y tráelos al taller sin golpes y a tiempo.', voz: [C, 'normal', 'Los frenos de tu Alisio han llegado en barco. Tráelos sin golpes, que son de cerámica.'] },
  { id: 'sec:direccion', tras: tras('rival:guacimara'), cap: 4, tipo: 'desafio', desafio: 'derrape2', pieza: 'direccion', icono: 'caza', titulo: 'El volante del Alisio', quien: G, txt: 'Ve a las Eses del pinar y suma 300 puntos derrapando. Así pagan allí el volante de tu coche.', voz: [G, 'risa', 'Tu volante está colgado en un bar del pinar. Lo devuelven si sumas 300 puntos de derrape en las Eses.'] },
  { id: 'sec:turbo', tras: tras('rival:tirma'), cap: 5, tipo: 'encargo', encargo: { clase: 'fuga', de: 'luces', a: 'taller', nombre: 'El turbo del Alisio', nota: 'Vargas lo quiere.', quien: null, detras: ['echedey', 'sira'] }, pieza: 'turbo', icono: 'caza', titulo: 'El turbo del Alisio', quien: C, txt: 'Está en Las Torres. Recógelo y llévalo al taller: la gente de Vargas irá detrás de ti.', voz: [C, 'serio', 'El turbo está en Las Torres, y no somos los únicos que lo saben. Recógelo y no pares.'] },
  { id: 'sec:motor', tras: tras('rival:adasat'), cap: 6, tipo: 'encargo', encargo: { clase: 'caza', de: 'ruedas', a: 'gasolina2', nombre: 'El motor del Alisio', nota: 'Se lo llevan al ferri.', quien: 'yeray', detras: [] }, pieza: 'motor', icono: 'maton', titulo: 'El motor del Alisio', quien: C, txt: 'Yeray lo lleva en su coche, camino del puerto. Embístelo tres veces para que pare.', voz: [C, 'furia', '¡Yeray ha vendido tu motor y lo lleva al puerto! Alcánzale y dale tres golpes: parará.'] },
  { id: 'sec:guaci', tras: tras('rival:teguise'), cap: 7, tipo: 'carrera', rival: 'ancor', x: 1560, z: -300, modo: 'tropel', circuito: 'jable_r', hora: 'claros', nivel: 73, destreza: 0.86, bote: 7000, pieza: null, icono: 'tropel', titulo: 'La revancha de Guaci', quien: G, txt: 'Una carrera por parejas contra Kilómetro Cero. Si ganáis, Guaci correrá mejor en la semifinal.', voz: [G, 'serio', 'Me fui, y quiero ganarme el sitio. Corre esta conmigo contra los de Kilómetro Cero.'] },
];
/** Las cinco de Guayarmina: cada una es una pieza legendaria, que vale para todos los coches. Esperan a que no quede ninguna del Alisio pendiente,
 * y siguen ahí al acabar la historia. Con las cinco, su coche vuelve a andar (premios.js) */
SECUNDARIAS.push(
  { id: 'sec:basalto', tras: tras('rival:gazmira'), cap: 4, tipo: 'desafio', desafio: 'frenada1', leyenda: 'basalto', icono: 'parada', titulo: 'Los Frenos de Basalto', quien: C, txt: 'Cruza la raya de la avenida a más de 120 y párate en menos de 55 metros. Así los ganas.', voz: [C, 'serio', 'Guayarmina fue la mejor mecánica de la isla. Desmontó su coche en cinco piezas. La primera se gana frenando.'] },
  { id: 'sec:garra', tras: tras('rival:ubay'), cap: 5, tipo: 'carrera', rival: 'gara', x: -760, z: -1180, modo: 'circuito', circuito: 'secadero', hora: 'lluvia', nivel: 59, destreza: 0.86, bote: 4000, leyenda: 'garra', icono: 'circuito', titulo: 'La Garra de Garajonay', quien: C, txt: 'Gara se juega las ruedas de Guayarmina en una carrera con lluvia. Gana y son tuyas.', voz: [C, 'normal', 'Gara tiene las ruedas de Guayarmina y se las juega contra quien se atreva. Con lluvia, claro.'] },
  { id: 'sec:timon', tras: tras('rival:aythami'), cap: 5, tipo: 'carrera', rival: 'rayco', x: -1420, z: 210, modo: 'duelo', circuito: 'tejados_r', hora: 'noche', nivel: 63, destreza: 0.98, bote: 4500, leyenda: 'timon', icono: 'duelo', titulo: 'El Timón de Achamán', quien: C, txt: 'Rayco lleva la dirección de Guayarmina en su coche. Uno contra uno: si ganas, te la da.', voz: [C, 'risa', 'Rayco gira que da miedo. No es él: es la dirección de Guayarmina. Quítasela en un duelo.'] },
  { id: 'sec:soplo', tras: tras('rival:nira'), cap: 6, tipo: 'encargo', encargo: { clase: 'caza', de: 'gasolina5', a: 'gasolina1', nombre: 'El Soplo de Siroco', nota: 'Ayoze se lo ha llevado.', quien: 'ayoze', detras: [] }, leyenda: 'soplo', icono: 'maton', titulo: 'El Soplo de Siroco', quien: C, txt: 'Ayoze ha robado el turbo de Guayarmina. Embístelo tres veces para que pare.', voz: [C, 'furia', 'Ayoze se ha llevado el turbo de Guayarmina de un taller. ¡Alcánzale antes de que lo venda!'] },
  { id: 'sec:corazon', tras: tras('rival:tino'), cap: 7, tipo: 'carrera', rival: 'unai', x: 940, z: -830, modo: 'duelo', circuito: 'cono', hora: 'noche', nivel: 84, destreza: 1.08, bote: 7000, leyenda: 'corazon', icono: 'duelo', titulo: 'El Corazón de Timanfaya', quien: C, txt: 'Unai corre con el motor de Guayarmina. Gánale en el volcán y te lo llevas.', voz: [C, 'serio', 'Solo falta el motor. Lo tiene Unai, que no corre por dinero: corre por él. Te espera en el volcán.'] },
);
export const DE_GUAYARMINA = SECUNDARIAS.filter(S => S.leyenda);
const SEC = Object.fromEntries(SECUNDARIAS.map(S => [S.id, S]));
export const secundaria = id => SEC[id] || null;
export const PIEZAS = { gomas: 'Ruedas', frenos: 'Frenos', direccion: 'Volante', turbo: 'Turbo', motor: 'Motor' };
/** Tu coche de la primera noche. Bruno lo guardó; las piezas que no hayas recuperado van a medias */
export const ALISIO = 'alisio', A_MEDIAS = 2;

/** Lo que se va abriendo. tras: cuántos pasos. tiendas: las que aparecen. aviso: la tarjeta que lo explica, una sola vez */
export const SISTEMAS = [
  { id: 'ruta', tras: 0, icono: 'circuito', color: '#ffc21a', titulo: 'Por dónde ir', que: 'La línea verde del suelo siempre te lleva a lo siguiente de la historia. El cuadro de arriba a la izquierda dice qué es y a cuánto está.', como: 'Síguela hasta el cuadro pintado en el suelo y párate dentro: ahí empieza la carrera.' },
  { id: 'taller', tras: tras('rival:nieves'), tiendas: ['taller'], icono: 'taller', color: '#ff6a2b', titulo: 'Taller', que: 'Aquí se gasta el dinero: cada pieza hace tu coche más rápido. También es donde cambias de coche.', como: 'Entra en la marca naranja y frena del todo. Hay cuatro en la isla.' },
  { id: 'mapa', tras: tras('taller'), icono: 'tu', color: '#3fe6d2', titulo: 'El mapa', que: 'Toca el minimapa para ver la isla, en qué capítulo estás y qué toca ahora.', como: '«Ir en coche» te marca el camino. «Correr ya» te lleva directamente a la carrera.' },
  { id: 'gasolina', tras: tras('rival:chano'), tiendas: ['gasolina'], icono: 'gasolina', color: '#f0605a', titulo: 'Gasolinera', que: 'Llena el turbo y arregla los golpes. Es gratis.', como: 'Pasa entre los surtidores, sin parar.' },
  { id: 'pieza', tras: tras('rival:suso'), icono: 'piezas', color: '#62e86b', titulo: 'Misión secundaria', que: 'Las fichas verdes recuperan las piezas del Alisio, tu antiguo coche. Cada pieza mejora también el coche que llevas ahora.', como: 'Solo hay una cada vez y no es obligatoria. Ve cuando quieras: está en Mapa → Historia.' },
  { id: 'desafios', tras: tras('rival:besay'), icono: 'radares', color: '#3fe6d2', titulo: 'Desafíos', que: 'Radares, esprints, derrapes, frenadas y aguante. Dan dinero y estrellas. Con dos estrellas en todos los de una serie ganas una pieza legendaria.', como: 'Se hacen de paso, sin parar. En Mapa → Calle los tienes todos.' },
  { id: 'coches', tras: tras('rival:mateo'), tiendas: ['coches'], icono: 'coches', color: '#ffc21a', titulo: 'La Explanada', que: 'Aquí se compran coches. La letra dice lo rápido que es: D es la más lenta y S la más rápida.', como: 'No hace falta comprar para seguir la historia: cada líder que ganas te da el suyo.' },
  { id: 'kits', tras: tras('rival:ithaisa'), icono: 'taller', color: '#b592ff', titulo: 'Kits: decide cómo corre', que: 'Cada pieza montada se puede ajustar gratis: más punta, más giro, más salida o más freno. Con 8 iguales formas un kit, que da aún más.', como: 'En el taller, «Mejoras»: abre un sistema y toca una pieza. «Kits» las pone todas de golpe.' },
  { id: 'encargos', tras: tras('rival:jonay'), icono: 'caja', color: '#62e86b', titulo: 'Encargos', que: 'Trabajos sueltos para ganar dinero: llevar algo frágil, escapar con un paquete o parar a quien huye.', como: 'Se eligen en Mapa → Calle. Siempre hay tres.' },
  { id: 'aspecto', tras: tras('rival:doramas'), tiendas: ['pintura', 'ruedas', 'luces', 'piezas'], icono: 'pintura', color: '#ff4f93', titulo: 'Pintura, llantas, luces y piezas', que: 'Cuatro tiendas para cambiar cómo se ve tu coche.', como: 'No lo hacen más rápido. Son para que sea tuyo.' },
  { id: 'equipo', tras: tras('rival:ubay'), tiendas: ['equipo'], icono: 'equipo', color: '#3fe6d2', titulo: 'Tu banda', que: 'Desde ahora puedes fichar a quien ganes. Quien elijas correrá contigo, y el resto te da dinero y descuentos.', como: 'Al ganar una carrera te preguntará. Se gestiona en Mapa → Mi Banda.' },
  { id: 'retos', tras: tras('rival:nira'), icono: 'caza', color: '#ff4a5f', titulo: 'Te buscan por la calle', que: 'A veces alguien a quien ganaste querrá la revancha, o te retará hasta un sitio cercano.', como: 'Pulsa el turbo para aceptar un reto. Si no te apetece, sigue a lo tuyo.' },
  { id: 'radio', tras: tras('rival:tino'), tiendas: ['emisora', 'escuela'], icono: 'emisora', color: '#b592ff', titulo: 'Radio Rebufo y Escuela', que: 'En la radio vuelves a oír lo que ya has vivido. En la escuela practicas las maniobras.', como: 'Ninguna hace falta para la historia.' },
  { id: 'circuito', tras: tras('rival:bruno'), icono: 'final', color: '#ff5a4f', titulo: 'Ciudad Circuito', que: 'La verja está abierta. Son tres carreras: clasificación, semifinal y final.', como: 'Tienes tu Alisio en el garaje. Mejora en el taller lo que le falte.' },
  { id: 'ranking', tras: FIN, tiendas: ['ferri'], icono: 'duelo', color: '#ffc92e', titulo: 'La isla es tuya', que: 'Ya puedes retar a cualquiera de los 100 corredores, y el ferri te lleva a otras islas.', como: 'Mapa → Ranking para elegir rival. En Ciudad Circuito puedes empezar otra temporada, más difícil.' },
];
const DE_TIENDA = Object.fromEntries(SISTEMAS.flatMap(S => (S.tiendas || []).map(k => [k, S])));

// --- Lo que guarda la partida ------------------------------------------------------
/** n: pasos hechos. sec: secundarias hechas. verdad: qué hiciste con los testimonios ('ahora' | 'luego'). libre: partida sin historia */
export const nuevoCamino = () => ({ n: 0, sec: [], verdad: null, libre: false });
export function revisarCamino(g, empezada = false) {
  const c = nuevoCamino(); if (!g || typeof g !== 'object') { c.libre = empezada; return c; }
  c.n = Number.isFinite(g.n) ? Math.max(0, Math.min(FIN, Math.trunc(g.n))) : 0; c.libre = g.libre === true; c.verdad = ['ahora', 'luego'].includes(g.verdad) ? g.verdad : null;
  if (Array.isArray(g.sec)) c.sec = SECUNDARIAS.filter(S => g.sec.includes(S.id)).map(S => S.id); return c;
}
/** La historia está en marcha */
export const enHistoria = e => !!e?.camino && !e.camino.libre && e.ronda === 1 && e.camino.n < FIN;
export const pasoDe = e => enHistoria(e) ? PASOS[e.camino.n] : null;
export const capituloDe = e => CAPITULOS[(pasoDe(e)?.cap || CAPITULOS.length) - 1];
export const hecho = (e, id) => !enHistoria(e) || e.camino.n > INDICE[id];
/** Los pasos de un capítulo, con los que llevas */
export const tramo = (e, cap) => { const L = PASOS.filter(q => q.cap === cap); return { total: L.length, van: L.filter(q => INDICE[q.id] < e.camino.n).length }; };
/** Ya se ha enseñado: una tienda, una pestaña o una mecánica */
export const abierto = (e, id) => { const S = DE_TIENDA[id] || SISTEMAS.find(q => q.id === id); return !S || !enHistoria(e) || e.camino.n >= S.tras; };
/** Lo que ya se conoce, para la guía */
export const conocidos = e => SISTEMAS.filter(S => abierto(e, S.id));
/** Lo que está recién abierto y aún no se ha explicado. Solo lo de ahora: a quien viene de otra partida no se le explica de golpe */
export const porExplicar = (e, vistos) => e.camino.libre || e.ronda > 1 ? [] : SISTEMAS.filter(S => e.camino.n >= S.tras && !vistos.includes(S.id));
/** La secundaria que toca, o null. Si se dejan para luego, esperan su turno: en el mapa solo sale la más antigua */
export const secundariaDe = e => {
  if (!e?.camino) return null; const { n, sec, libre } = e.camino, toca = S => (libre ? !!S.leyenda : e.ronda > 1 || n >= S.tras) && !sec.includes(S.id);
  return SECUNDARIAS.find(S => !S.leyenda && toca(S)) || SECUNDARIAS.find(toca) || null;
};
/** Las secundarias que cuentan para el 100 %: quien no juega la historia solo tiene las de Guayarmina */
export const lasSecundarias = e => e.camino.libre ? DE_GUAYARMINA : SECUNDARIAS;
export const piezasDe = e => SECUNDARIAS.filter(S => S.pieza && e.camino.sec.includes(S.id)).map(S => S.pieza);
/** Quién corre contigo: en el sexto capítulo Guaci no está */
export const acompana = e => { const q = pasoDe(e); return !q ? null : q.cap === 1 || q.cap === 6 ? 'polvo' : 'guaci'; };
/** Guaci aprende contigo: corre mejor con cada capítulo, y más si ganáis su revancha */
export const oficioGuaci = e => !e?.camino ? 0 : Math.min(8, Math.floor(e.camino.n / 3)) * .016 + (e.camino.sec.includes('sec:guaci') ? .03 : 0);
/** Cada derrota seguida afloja un poco al rival: la historia no se atasca */
export const alivio = e => Math.min(.12, Math.max(0, -(e.racha || 0)) * .02);
/** Ganar lo que toca lleva a lo siguiente. Devuelve el paso que se acaba de cumplir, o null */
export function avanzar(e, id) { const q = pasoDe(e); if (!q || q.id !== id) return null; e.camino.n++; return q; }
