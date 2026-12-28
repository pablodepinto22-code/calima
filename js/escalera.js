// La Escalera: quién manda en cada territorio y quién le sirve. Solo datos, sin pantalla.
// Cada banda es una pirámide. Arriba, el jefe. Debajo, tres tenientes, uno por territorio. Y con cada teniente, tres de los suyos.
// La Ley de la Escalera: nadie reta a quien está arriba sin haber vencido antes a quien está debajo. El teniente sale cuando caen dos de los suyos, y el jefe, cuando le llevas las tres chapas.

/** Lo que aporta cada cual a su teniente mientras siga en pie. Al vencerle, el teniente lo pierde */
export const OFICIOS = {
  mecanico: { nombre: 'Mecánica', corto: 'le prepara el motor', cae: 'Sin mecánica, su coche corre menos.' },
  vigia: { nombre: 'Vigía', corto: 'le regala metros en la salida', cae: 'Sin vigía, saldrá a tu altura.' },
  maton: { nombre: 'Guardaespaldas', corto: 'corre a su lado para embestirte', cae: 'Sin guardaespaldas, nadie irá a por ti.' },
};
const M = 'mecanico', V = 'vigia', K = 'maton';
// manda: el número de la prueba del teniente. suyos: los otros tres, en el orden de las pruebas que quedan
// Cada persona: nombre, apodo, sexo, coche, arrojo. Los de abajo añaden oficio, lo que te sueltan al llegar y lo que dicen al perder
const alto = (nombre, apodo, sexo, coche, arrojo, consejo, perdon, cobro) => ({ nombre, apodo, sexo, coche, arrojo, consejo, perdon, cobro });
const uno = (nombre, apodo, sexo, coche, arrojo, oficio, pulla, cae) => ({ nombre, apodo, sexo, coche, arrojo, oficio, pulla, cae });
const zona = (manda, teniente, ...suyos) => ({ manda, teniente, suyos });
export const ESCALERA = {
  // --- Risco Vivo
  flores: zona(4, alto('Aday', 'El Cartero', 'm', 'cernicalo', .7, 'Yaiza suelta el turbo al subir. Bajando va seca.', 'Me quedo repartiendo, pero para ti. Nadie tocará esta calle.', 'Apunto la dirección. Las devoluciones las llevo en persona.'),
    uno('Fayna', 'La Panadera', 'f', 'tabaiba', .3, M, 'Llevo en pie desde las cuatro. Tú vas a dormir en la cuneta.', 'Quemada. Como la hornada del martes.'),
    uno('Suso', 'Tres Relojes', 'm', 'perenquen', .5, V, 'Tengo tres relojes y los tres dicen que llegas tarde.', 'Se me han parado los tres. A la vez.'),
    uno('Nieves', 'La del Quinto', 'f', 'jameo', .7, K, 'Desde mi balcón ya te he tirado dos macetas. Falta la tercera.', 'Pues tienes la cabeza más dura que el geranio.')),
  mirador: zona(2, alto('Gara', 'La Prima', 'f', 'perenquen', .6, 'Si le ganas la primera curva, mi prima se enfada y falla.', 'Dile a mi prima que hice lo que pude. No le digas que me reí.', '¿También la calderilla? Esto se lo cuento a mi abuela.'),
    uno('Fefo', 'El Liebre', 'm', 'mencey', .8, V, 'A mí no me ha cogido ni la catequista.', 'Vale. Me ha cogido alguien. No lo cuentes en misa.'),
    uno('Maruca', 'Punto y Coma', 'f', 'guirre', .5, M, 'Le puse el motor a Gara con mis manos. Y al tuyo le falta tila.', 'Lo tuyo no es motor. Es cabezonería.'),
    uno('Chano', 'Escalón', 'm', 'jameo', .7, K, 'Aquí hay ciento doce escalones. Te los voy a presentar.', 'Ciento trece. Conmigo, ciento trece.')),
  costa: zona(3, alto('Nauzet', 'Media Vela', 'm', 'jameo', .5, 'Yaiza cierra por dentro. Déjale el hueco y sal por fuera.', 'Con el viento a favor se corre mejor. Desde hoy sopla para ti.', 'El viento cambia. Cuando cambie, vuelvo a por lo mío.'),
    uno('Yurena', 'Molinillo', 'f', 'mencey', .5, M, 'Ese coche suena a cafetera. ¿Lo sacas o lo sirves?', 'Me has dejado dando vueltas. Como los molinos.'),
    uno('Besay', 'Ojo de Pez', 'm', 'perenquen', .6, V, 'Te llevo viendo venir desde ayer.', 'Venir, sí. Pasar, no te he visto.'),
    uno('Tito', 'El Remolque', 'm', 'malpais', .8, K, 'Conmigo nadie se cae solo por el acantilado. Yo ayudo.', 'Anda, tira. Que hoy la grúa me hace falta a mí.')),
  // --- Bajamar
  muelle: zona(3, alto('Rayco', 'Doble Nudo', 'm', 'perenquen', .8, 'Doramas pesa mucho. Frénale delante y tardará en arrancar.', 'Te debo una. En el puerto eso vale más que el dinero.', 'Los nudos se aprietan con el agua. Volveré mojado.'),
    uno('Pino', 'La Estibadora', 'f', 'malpais', .6, K, 'Yo cargo contenedores. Tú, como mucho, disgustos.', 'Me has descargado a mí. Eso no lo había visto.'),
    uno('Ithaisa', 'Marea Alta', 'f', 'guirre', .5, V, 'La marea sube a las tres. Tú te hundes a las dos.', 'Mal calculado. Habrá sido la luna.'),
    uno('Tanausú', 'El Contable', 'm', 'mencey', .3, M, 'He hecho números. Te sobran segundos y te faltan caballos.', 'No me cuadra. Repásalo tú, que a mí me tiembla el lápiz.')),
  naves: zona(3, alto('Chaxi', 'Cero Avisos', 'f', 'tabaiba', .5, 'Doramas nunca mira el lado izquierdo. Cuélate por ahí.', 'Mi gente te abrirá las naves. Llama tres veces.', 'Te aviso una sola vez: esas monedas llevan mi nombre.'),
    uno('Carmelo', 'La Mole', 'm', 'malpais', .8, K, 'Somos ocho en una calle. Siete, cuando acabe contigo.', 'Me has hecho cosquillas. Muy fuertes.'),
    uno('Saray', 'Radio Patio', 'f', 'alisio', .6, V, 'Ya sabe todo el muelle a cuánto vas. Y se están riendo.', 'Esto no lo voy a contar por la emisora.'),
    uno('Eray', 'Bujías', 'm', 'jameo', .5, M, 'Mis motores no se calan ni bajo el agua. ¿Y tú?', 'Tengo que revisar esa junta. Y mi vida.')),
  playa: zona(2, alto('Idaira', 'La Socorrista', 'f', 'guirre', .5, 'Si le pasas en la entrada del puente, Doramas ya no gira.', 'Sacas a la gente del agua. Eso lo reconozco yo a un kilómetro.', 'No te preocupes. Si un día te ahogas, te miraré.'),
    uno('Jonay', 'Aleta', 'm', 'cernicalo', .7, K, 'En esta playa hay un tiburón y conduce de noche.', 'Tiburón, dice mi madre. Más bien, sardina.'),
    uno('Lola', 'Sin Cobertura', 'f', 'alisio', .7, V, 'Si me pierdes de vista, no llames. No hay cobertura.', 'Vale. Apunta mi número. No, no lo apuntes.'),
    uno('Dailos', 'Gasoil', 'm', 'perenquen', .4, M, 'El radar me tiene miedo. A ti te saluda.', 'Ese radar está comprado.')),
  // --- Brezo
  campanario: zona(4, alto('Airam', 'El Campanero', 'm', 'cernicalo', .7, 'Ubay entra en todos los atajos. Espérale a la salida.', 'Tocaré la campana cuando vengan a por ti. Dos veces.', 'La campana toca para todo el mundo. También para ti.'),
    uno('Zoraida', 'La Lechuza', 'f', 'guirre', .6, V, 'De noche veo más que tú con las largas puestas.', 'He parpadeado. Una vez en veinte años.'),
    uno('Mahey', 'Hacha', 'm', 'malpais', .8, K, 'En el aserradero todo entra entero y sale en tablas.', 'Pues no estabas tan verde.'),
    uno('Remedios', 'La Yerbera', 'f', 'tabaiba', .3, M, 'Al motor le pongo aceite y romero. Al tuyo, le pondría un cirio.', 'Te hago una infusión. Para mí, digo.')),
  lagar: zona(2, alto('Dácil', 'La Vendimia', 'f', 'mencey', .6, 'Con niebla, Ubay sigue el murete. Si te pegas a él, se abre.', 'Baja cuando quieras. Siempre hay un plato de más.', 'Pisas la uva antes de tiempo. Eso luego se avinagra.'),
    uno('Belén', 'Tres Tragos', 'f', 'jameo', .5, M, 'Mosto, ¿eh? Al volante, solo mosto. Y tú, solo humo.', 'Este tiempo pica. Como el vino malo.'),
    uno('Guacimara', 'La Cabrera', 'f', 'tabaiba', .4, V, 'Mis cabras pasan ese radar más deprisa que tú.', 'Que no se entere la cabra vieja.'),
    uno('Abián', 'El Tonel', 'm', 'malpais', .7, K, 'Rodando cuesta abajo no me para nadie. Ni yo.', 'Al final me has parado tú. Gracias, supongo.')),
  cumbre: zona(3, alto('Iballa', 'Primera Nieve', 'f', 'jameo', .5, 'Ubay no frena si oye tu motor. Calla y llega por detrás.', 'Aquí arriba se sube en silencio. Tú ya sabes hacerlo.', 'La montaña no cobra. Pero se acuerda.'),
    uno('Yone', 'Pie de Cabra', 'm', 'cernicalo', .6, M, 'Aquí arriba falta aire. A tu motor, más.', 'He sido yo quien se ha quedado sin aire.'),
    uno('Gazmira', 'La Sombra', 'f', 'alisio', .7, V, 'Cuando me veas, ya estaré en la siguiente curva.', 'Es la primera vez que alguien me ve la cara.'),
    uno('Néstor', 'Pedrusco', 'm', 'malpais', .8, K, 'Hay curvas que tienen mi forma. Cuidado con esa.', 'Me has dejado hecho gravilla.')),
  // --- Picón
  colada: zona(3, alto('Yeray', 'Mecha Corta', 'm', 'malpais', .8, 'Tino se pasa siempre de frenada. Espérale por dentro.', '¡Eres buena gente! ¡Me da rabia, pero lo eres!', '¡Me voy a enfadar! ¡Ya me he enfadado! ¡Volveré peor!'),
    uno('Toñi', 'La Forja', 'f', 'jameo', .6, M, '¡Ese coche lo doblo yo con las manos!', 'Hierro bueno. Quién lo diría, con esa pinta.'),
    uno('Adasat', 'Chispa', 'm', 'guirre', .7, V, '¡Rápido! ¡Más rápido! ¡No, tan rápido no!', 'Se me ha acabado la mecha.'),
    uno('Zebenzui', 'El Yunque', 'm', 'perenquen', .8, K, 'Golpéame tú primero. Te lo dejo gratis.', '¡Ay! Vale. Ahora cobro.')),
  cono: zona(3, alto('Cathaysa', 'La Ceniza', 'f', 'alisio', .6, 'Tino acelera en cuanto te ve. Déjate ver antes de la curva.', 'Le diré a Tino que resbalé. Será nuestro secreto.', 'La ceniza se mete en todas partes. Sobre todo en los motores.'),
    uno('Rómulo', 'El Cronista', 'm', 'mencey', .4, V, 'Mi tiempo está pintado en la pared. Con pintura buena.', 'Tráeme la brocha. Y no mires.'),
    uno('Tara', 'La Avalancha', 'f', 'malpais', .8, K, 'No somos muchos. Es que tú eres muy poca cosa.', 'Oye, que éramos siete. ¿De dónde has salido?'),
    uno('Isora', 'Tornillo Flojo', 'f', 'jameo', .5, M, 'Me han sobrado tres piezas del motor. Seguro que no eran nada.', 'Igual una de las tres sí era algo.')),
  volcan: zona(2, alto('Ayoze', 'El Grúa', 'm', 'tabaiba', .5, 'Tino gasta el turbo en la primera recta. Aguanta esa y ya está.', 'Si un día te caes por aquí, subo yo a por ti. Sin factura.', 'Mi padre remolcaba gratis. Yo no soy mi padre.'),
    uno('Pelinor', 'Tubo de Escape', 'm', 'cernicalo', .6, M, 'Si hace ruido, corre. Y el mío no me deja oírte.', '¿QUÉ? ¿QUE HE PERDIDO? ¡HABLA MÁS ALTO!'),
    uno('Haridian', 'La Fuga', 'f', 'alisio', .8, V, 'Me escapo de todo. De ti, de Hacienda y de mi boda.', 'Me has cogido. Al menos no eres mi novio.'),
    uno('Gumersindo', 'Dos Portazos', 'm', 'malpais', .7, K, 'Yo las puertas no las paso. Las cierro. En tu cara.', 'Portazo. El tuyo.')),
  // --- Los Alisios
  cristal: zona(1, alto('Echedey', 'El Escaparate', 'm', 'jameo', .7, 'Nira copia tu trazada. Cámbiala en la última vuelta.', 'Pasa cuando quieras. Te dejo la puerta giratoria abierta.', 'Cobras como un aparcamiento del centro. Lo recordaré.'),
    uno('Davinia', 'Flash', 'f', 'guirre', .6, V, 'Sonríe al radar. Será la única foto buena que te hagan.', 'Borra esa. Salgo perdiendo.'),
    uno('Beneharo', 'El Conserje', 'm', 'cernicalo', .4, M, '¿Tienes invitación? Pues a las puertas de servicio.', 'Adelante. Límpiate los pies, por favor.'),
    uno('Romén', 'Piso Treinta', 'm', 'malpais', .7, K, 'Desde arriba pareces una hormiga. Desde aquí, también.', 'Bajo por las escaleras. Necesito pensar.')),
  obsidiana: zona(4, alto('Sira', 'Guante Blanco', 'f', 'guirre', .6, 'A Nira no la empujes. No le dejes tu rebufo: sepárate.', 'Qué elegante. En esta plaza ya no se lleva.', 'Qué vulgar. Guarda el cambio, te hará falta.'),
    uno('Aythami', 'Reservado', 'm', 'mencey', .6, V, 'La mesa del último está a tu nombre.', 'Hay un error en la reserva. Seguro que hay un error.'),
    uno('Tirma', 'Mármol', 'f', 'malpais', .7, K, 'No me mueve un autobús. Lo ha intentado uno.', 'Bueno. Un autobús y tú.'),
    uno('Fabio', 'Décimas', 'm', 'alisio', .4, M, 'Yo no pierdo segundos. Los colecciono. Tuyos, sobre todo.', 'Te devuelvo la colección.')),
  nudo: zona(4, alto('Moneiba', 'La Rotonda', 'f', 'mencey', .5, 'Nira frena siempre en el mismo sitio. Tú, dos metros después.', 'Me caes bien. En este cruce te daré siempre la preferencia.', 'Todo lo que sale de una rotonda vuelve a entrar.'),
    uno('Arístides', 'Semáforo', 'm', 'perenquen', .5, V, 'Para mí siempre está en verde. Para ti, estropeado.', 'En ámbar. Me has dejado en ámbar.'),
    uno('Noelia', 'Hora Punta', 'f', 'malpais', .8, K, 'Soy el atasco que te va a hacer llegar tarde.', 'Circulen. Aquí no hay nada que ver.'),
    uno('Iván', 'El Peaje', 'm', 'jameo', .5, M, 'Por cada puerta se paga. Contigo, en tuercas.', 'Pasa. Hoy invita la casa.')),
  // --- Kilómetro Cero
  terminal: zona(4, alto('Naira', 'Última Llamada', 'f', 'malpais', .6, 'Arminda no levanta el pie en las rectas. En las curvas, sí.', 'Tienes tarjeta de embarque para siempre. Primera fila.', 'Vuelo cancelado. Y el equipaje me lo quedo yo.'),
    uno('Teguise', 'Puerta Doce', 'm', 'jameo', .5, V, 'Han anunciado tu salida. Llegada, ninguna.', 'Pasajeros del segundo puesto: servidor.'),
    uno('Vera', 'Sin Escalas', 'f', 'alisio', .7, M, 'Turbina nueva. Tú sigues con las hélices, ¿no?', 'Me he quedado en tierra con turbina y todo.'),
    uno('Otto', 'Exceso de Peso', 'm', 'perenquen', .8, K, 'Tu coche no pasa el control. Lo voy a facturar yo.', 'Me han perdido la maleta. Y la carrera.')),
  plataforma: zona(3, alto('Ancor', 'El Sargento', 'm', 'alisio', .8, 'Arminda aprieta al final. Guarda turbo para ese momento.', 'Descanse. Y gracias. No se lo diga a la jefa.', 'Queda anotado. En esta base las deudas se cobran formando.'),
    uno('Hilda', 'Diana Floreada', 'f', 'guirre', .6, V, 'Aquí nos levantamos a las cinco para verte perder.', 'Mañana duermo hasta las seis.'),
    uno('Tenesor', 'Manual', 'm', 'mencey', .4, M, 'Página cuarenta: «Cómo humillar a quien llega de fuera».', 'Esto no venía en el manual.'),
    uno('Bruno', 'Remache', 'm', 'malpais', .8, K, 'Corre lo que quieras. Yo solo necesito acertar una vez.', 'He acertado. En el muro.')),
  aero: zona(3, alto('Bentejuí', 'Pista Larga', 'm', 'mencey', .6, 'Arminda no soporta tener a alguien al lado. Quédate ahí.', 'Las luces de pista, encendidas para ti. Todas las noches.', 'Tomaré altura. Y luego caeré en picado.'),
    uno('Fátima', 'Viento Cruzado', 'f', 'cernicalo', .6, M, 'Mi motor va tan fino que oye lo mal que conduces.', 'Turbulencias. Han sido turbulencias.'),
    uno('Guayre', 'Mach Uno', 'm', 'alisio', .7, V, 'Vas a oírme después de que haya pasado.', 'Has pasado tú. Y no he oído nada.'),
    uno('Magda', 'Aterriza Como Puedas', 'f', 'malpais', .8, K, 'Abróchate el cinturón. Voy a darte un meneo.', 'Aterrizaje forzoso. No aplaudas.')),
};
export const idDe = nombre => nombre.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, '');
/** Todas las personas de la Escalera, por su nombre sin tildes: { ..., id, zona, prueba, manda, casa }. casa: el territorio en el que empezaron, que no cambia */
export const PELDANOS = {};
/** Quién pone cada prueba: 'zona.número' -> persona */
export const DE_PRUEBA = {};
const ZONAS = Object.keys(ESCALERA), OF = [M, V, K]; for (const z of ZONAS) { const E = ESCALERA[z]; for (const Q of [E.teniente, ...E.suyos]) { Q.id = idDe(Q.nombre); Q.casa = z; PELDANOS[Q.id] = Q; } }
const DE_SERIE = Object.fromEntries(ZONAS.map(z => [z, { teniente: ESCALERA[z].teniente, suyos: [...ESCALERA[z].suyos] }])), SUYO = new Map(Object.values(PELDANOS).map(Q => [Q, { ...Q }]));
// Lo que dicen quienes ascienden y quienes bajan un escalón cuando la isla se vuelve a repartir
const ASCIENDE = {
  [M]: { perdon: 'Déjame tu motor una tarde. Te lo devuelvo cantando.', cobro: 'Pago. Pero cada tornillo lleva mi nombre.' }, [V]: { perdon: 'A partir de hoy miro por ti. Y veo lejos.', cobro: 'Te estaré viendo. Siempre. Es lo que hago.' }, [K]: { perdon: 'Pues ahora te guardo yo las espaldas.', cobro: 'Me debes un golpe. Lo cobraré con intereses.' },
};
const BAJA = [['Antes mandaba yo. Ahora solo me queda la mala uva.', 'Dos veces. Me has ganado dos veces.'], ['He bajado un escalón. Tú vas a bajar tres.', 'Otro escalón menos. Me quedo sin escalera.'], ['Aquí me conocen todos. A ti, por perder conmigo.', 'Vale. Ahora te conocen a ti.'], ['Nuevo año, nueva banda, las mismas ganas.', 'Y el mismo final. Qué rabia.'], ['Me perdonaste la vida. No tenías que haberlo hecho.', 'Al menos eres constante.'], ['Esta vez me he traído los apuntes.', 'No venía en los apuntes.']];
/**
 * Reparte a la gente. vuelta 1: cada cual en su sitio. A partir de la segunda, las bandas se mezclan: en cada territorio manda alguien que servía, y quien mandaba sirve en otra parte.
 * Siempre queda un oficio de cada en cada territorio.
 */
export function barajar(vuelta = 1) {
  for (const [Q, o] of SUYO) { for (const k in Q) if (!(k in o)) delete Q[k]; Object.assign(Q, o); } const n = ZONAS.length, r = vuelta - 1, sube = OF[(r + 2) % 3];
  ZONAS.forEach((z, i) => {
    const E = ESCALERA[z], de = (o, salto) => DE_SERIE[ZONAS[(i + salto) % n]].suyos.find(q => SUYO.get(q).oficio === o); if (!r) { E.teniente = DE_SERIE[z].teniente; E.suyos = [...DE_SERIE[z].suyos]; return; }
    // Asciende alguien de otra banda, el teniente de otro sitio ocupa su hueco y los otros dos llegan de más lejos
    const T = de(sube, 4 + r * 3), viejo = DE_SERIE[ZONAS[(i + 7 + r * 3) % n]].teniente, L = OF.map((o, k) => o === sube ? viejo : de(o, 3 + k * 5 + r)), [pulla, cae] = BAJA[(i + r) % BAJA.length];
    Object.assign(T, ASCIENDE[sube], { consejo: SUYO.get(DE_SERIE[z].teniente).consejo, arrojo: Math.max(.6, SUYO.get(T).arrojo) }); Object.assign(viejo, { oficio: sube, pulla, cae }); E.teniente = T; E.suyos = L;
  });
  for (const z of ZONAS) { const E = ESCALERA[z], libres = [1, 2, 3, 4].filter(k => k !== E.manda), pon = (Q, k, manda) => { Object.assign(Q, { zona: z, prueba: `${z}.${k}`, manda }); DE_PRUEBA[Q.prueba] = Q; }; pon(E.teniente, E.manda, true); E.suyos.forEach((Q, k) => pon(Q, libres[k], false)); }
}
barajar(1);
