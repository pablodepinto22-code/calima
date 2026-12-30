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
  flores: zona(4, alto('Aday', 'El Cartero', 'm', 'cernicalo', .7, 'Yaiza suelta el turbo al subir. Bajando va seca.', 'Te aviso si vuelve a llegar correo sin firma.', 'Esto sí que lo vas a firmar. Aquí abajo.'),
    uno('Fayna', 'La Panadera', 'f', 'tabaiba', .3, M, 'Hoy el pan viene con marca de volante. Se me hizo tarde.', 'Quemada. Como la hornada del martes.'),
    uno('Suso', 'Tres Relojes', 'm', 'perenquen', .5, V, 'Cuatro y diez. Fayna ya me debe dos cafés.', 'Se me han parado los tres. A la vez.'),
    uno('Nieves', 'La del Quinto', 'f', 'jameo', .7, K, 'Si ganamos, tiro flores. Si perdemos… queda el pan.', 'Pues tienes la cabeza más dura que el geranio.')),
  mirador: zona(2, alto('Gara', 'La Prima', 'f', 'perenquen', .6, 'Si le ganas la primera curva, mi prima se enfada y falla.', 'Guarda mi número. A veces hace falta otra mano.', 'Por fin algo que no voy a tener que compartir.'),
    uno('Fefo', 'El Liebre', 'm', 'mencey', .8, V, '¿Ves la silla plegable? Desde ahí se ve todo.', 'Vale. Me ha cogido alguien. No lo cuentes en misa.'),
    uno('Maruca', 'Punto y Coma', 'f', 'guirre', .5, M, 'Le soldé las patas a la silla. Otra vez.', 'Lo tuyo no es motor. Es cabezonería.'),
    uno('Chano', 'Escalón', 'm', 'jameo', .7, K, 'A la abuela de Yaiza le guardo el sitio hasta en misa.', 'Ciento trece. Conmigo, ciento trece.')),
  costa: zona(3, alto('Nauzet', 'Media Vela', 'm', 'jameo', .5, 'Yaiza cierra por dentro. Déjale el hueco y sal por fuera.', 'Cuando el viento tumbe una señal, te aviso.', 'Vale. A ver si a la vuelta reconoces mis huellas.'),
    uno('Yurena', 'Molinillo', 'f', 'mencey', .5, M, 'El viento me ha desmontado el puesto. Me queda el motor.', 'Me has dejado dando vueltas. Como los molinos.'),
    uno('Besay', 'Ojo de Pez', 'm', 'perenquen', .6, V, 'Hay un toldo verde adelantando por la derecha.', 'Venir, sí. Pasar, no te he visto.'),
    uno('Tito', 'El Remolque', 'm', 'malpais', .8, K, 'Si encuentras una sombrilla en el capó, es de Yurena.', 'Anda, tira. Que hoy la grúa me hace falta a mí.')),
  // --- Bajamar
  muelle: zona(3, alto('Rayco', 'Doble Nudo', 'm', 'perenquen', .8, 'Doramas pesa mucho. Frénale delante y tardará en arrancar.', 'Ahora me toca a mí estar pendiente.', 'Con esto acabo de pagarte. A él le sigo debiendo.'),
    uno('Pino', 'La Estibadora', 'f', 'malpais', .6, K, 'El hermano de Doramas me enseñó a atar esa carga.', 'Me has descargado a mí. Eso no lo había visto.'),
    uno('Ithaisa', 'Marea Alta', 'f', 'guirre', .5, V, 'Por si vuelve, miro cada barco que entra.', 'Mal calculado. Habrá sido la luna.'),
    uno('Tanausú', 'El Contable', 'm', 'mencey', .3, M, 'Ocho años pagándole la taquilla. Que venga ya.', 'No me cuadra. Repásalo tú, que a mí me tiembla el lápiz.')),
  naves: zona(3, alto('Chaxi', 'Cero Avisos', 'f', 'tabaiba', .5, 'Doramas nunca mira el lado izquierdo. Cuélate por ahí.', 'Los de la nave cinco ya saben que vas conmigo.', 'Te doy hasta que se apague el eco.'),
    uno('Carmelo', 'La Mole', 'm', 'malpais', .8, K, 'Saray dice que aquí hay eco. Yo oigo a Saray dos veces.', 'Me has hecho cosquillas. Muy fuertes.'),
    uno('Saray', 'Radio Patio', 'f', 'alisio', .6, V, 'Le dije al oído que eras de fiar. Se enteró media nave.', 'Esto no lo voy a contar por la emisora.'),
    uno('Eray', 'Bujías', 'm', 'jameo', .5, M, 'Si hablas en la tres, te oyen en la cinco. Prueba.', 'Tengo que revisar esa junta. Y mi vida.')),
  playa: zona(2, alto('Idaira', 'La Socorrista', 'f', 'guirre', .5, 'Si le pasas en la entrada del puente, Doramas ya no gira.', 'Si te veo en apuros, no me pidas permiso.', 'Fuera de servicio también sé perseguir.'),
    uno('Jonay', 'Aleta', 'm', 'cernicalo', .7, K, 'Tenemos una barca nueva. La manda una cría de doce años.', 'Tiburón, dice mi madre. Más bien, sardina.'),
    uno('Lola', 'Sin Cobertura', 'f', 'alisio', .7, V, 'Entró al puerto con el motor tosiendo. Ni rozó el muro.', 'Vale. Apunta mi número. No, no lo apuntes.'),
    uno('Dailos', 'Gasoil', 'm', 'perenquen', .4, M, 'El padre casi se ahoga. En tierra, del susto.', 'Ese radar está comprado.')),
  // --- Brezo
  campanario: zona(4, alto('Airam', 'El Campanero', 'm', 'cernicalo', .7, 'Ubay entra en todos los atajos. Espérale a la salida.', 'Si oyes tres toques, hay alguien en el camino.', 'Lleva suelto. La próxima vez toco a cobro.'),
    uno('Zoraida', 'La Lechuza', 'f', 'guirre', .6, V, 'Hoy tocó la campana a las cuatro y no hacía viento.', 'He parpadeado. Una vez en veinte años.'),
    uno('Mahey', 'Hacha', 'm', 'malpais', .8, K, 'Airam ha vuelto a subir con la cuerda nueva.', 'Pues no estabas tan verde.'),
    uno('Remedios', 'La Yerbera', 'f', 'tabaiba', .3, M, 'El padre la hacía sonar para guiar a los de la niebla.', 'Te hago una infusión. Para mí, digo.')),
  lagar: zona(2, alto('Dácil', 'La Vendimia', 'f', 'mencey', .6, 'Con niebla, Ubay sigue el murete. Si te pegas a él, se abre.', 'A la mesa cabes. Avisa si traes gente.', 'A ese precio te toca fregar.'),
    uno('Belén', 'Tres Tragos', 'f', 'jameo', .5, M, 'Dácil guarda un sitio en la mesa. Se enfría la sopa.', 'Este tiempo pica. Como el vino malo.'),
    uno('Guacimara', 'La Cabrera', 'f', 'tabaiba', .4, V, 'Yo me senté una vez. Me levantaron con silla y todo.', 'Que no se entere la cabra vieja.'),
    uno('Abián', 'El Tonel', 'm', 'malpais', .7, K, 'La cabra sí se sienta. A ver quién le dice nada.', 'Al final me has parado tú. Gracias, supongo.')),
  cumbre: zona(3, alto('Iballa', 'Primera Nieve', 'f', 'jameo', .5, 'Ubay no frena si oye tu motor. Calla y llega por detrás.', 'La próxima subida te marco yo el camino.', 'La próxima bajada te piso los talones.'),
    uno('Yone', 'Pie de Cabra', 'm', 'cernicalo', .6, M, 'El coche se me heló con el café dentro.', 'He sido yo quien se ha quedado sin aire.'),
    uno('Gazmira', 'La Sombra', 'f', 'alisio', .7, V, 'A Yone lo vi venir andando. Con la taza pegada al guante.', 'Es la primera vez que alguien me ve la cara.'),
    uno('Néstor', 'Pedrusco', 'm', 'malpais', .8, K, 'Si te quedas arriba, hay mantas en el maletero.', 'Me has dejado hecho gravilla.')),
  // --- Picón
  colada: zona(3, alto('Yeray', 'Mecha Corta', 'm', 'malpais', .8, 'Tino se pasa siempre de frenada. Espérale por dentro.', 'Gracias. Bajito, que se acaba de dormir.', 'Cobra y cierra suave. Luego hablamos fuera.'),
    uno('Toñi', 'La Forja', 'f', 'jameo', .6, M, 'Hice un cartel de «Silencio». Pesa quince kilos.', 'Hierro bueno. Quién lo diría, con esa pinta.'),
    uno('Adasat', 'Chispa', 'm', 'guirre', .7, V, 'Yeray lo leyó en voz alta. Así nos va.', 'Se me ha acabado la mecha.'),
    uno('Zebenzui', 'El Yunque', 'm', 'perenquen', .8, K, 'Llevo dos días sujetando el dichoso cartel. Corre.', '¡Ay! Vale. Ahora cobro.')),
  cono: zona(3, alto('Cathaysa', 'La Ceniza', 'f', 'alisio', .6, 'Tino acelera en cuanto te ve. Déjate ver antes de la curva.', 'Te ajusto la mezcla cuando quieras.', 'Guardo el recibo. Y la llave de bujías.'),
    uno('Rómulo', 'El Cronista', 'm', 'mencey', .4, V, 'Estoy escribiendo la historia del taller de Tino.', 'Tráeme la brocha. Y no mires.'),
    uno('Tara', 'La Avalancha', 'f', 'malpais', .8, K, 'Mi versión ocupa tres páginas. Dos son la factura.', 'Oye, que éramos siete. ¿De dónde has salido?'),
    uno('Isora', 'Tornillo Flojo', 'f', 'jameo', .5, M, 'Que ponga que la arandela la encontré yo.', 'Igual una de las tres sí era algo.')),
  volcan: zona(2, alto('Ayoze', 'El Grúa', 'm', 'tabaiba', .5, 'Tino gasta el turbo en la primera recta. Aguanta esa y ya está.', 'Los jueves también contesto. Si es grave.', 'Te lo descuento de la próxima grúa.'),
    uno('Pelinor', 'Tubo de Escape', 'm', 'cernicalo', .6, M, 'Por fin tenemos portero para el jueves.', '¿QUÉ? ¿QUE HE PERDIDO? ¡HABLA MÁS ALTO!'),
    uno('Haridian', 'La Fuga', 'f', 'alisio', .8, V, 'Ayoze se trae los guantes de la grúa. Es trampa.', 'Me has cogido. Al menos no eres mi novio.'),
    uno('Gumersindo', 'Dos Portazos', 'm', 'malpais', .7, K, 'Si llama Tino, el campo se queda sin portero.', 'Portazo. El tuyo.')),
  // --- Los Alisios
  cristal: zona(1, alto('Echedey', 'El Escaparate', 'm', 'jameo', .7, 'Nira copia tu trazada. Cámbiala en la última vuelta.', 'Puedes contar con la mano del anuncio.', 'Esta noche va a salirte cara la manicura.'),
    uno('Davinia', 'Flash', 'f', 'guirre', .6, V, 'A Echedey solo le contrataron las manos para la foto.', 'Borra esa. Salgo perdiendo.'),
    uno('Beneharo', 'El Conserje', 'm', 'cernicalo', .4, M, 'Le cambié la rueda yo. Tenía las uñas recién hechas.', 'Adelante. Límpiate los pies, por favor.'),
    uno('Romén', 'Piso Treinta', 'm', 'malpais', .7, K, '¿Ves esa mano de seis metros? Vive encima de mi casa.', 'Bajo por las escaleras. Necesito pensar.')),
  obsidiana: zona(4, alto('Sira', 'Guante Blanco', 'f', 'guirre', .6, 'A Nira no la empujes. No le dejes tu rebufo: sepárate.', 'Te guardo un hueco. Con tu nombre de verdad.', 'Apunta la fecha. Yo ya la he apuntado.'),
    uno('Aythami', 'Reservado', 'm', 'mencey', .6, V, 'Le reservé a su padre la mesa junto a la ventana.', 'Hay un error en la reserva. Seguro que hay un error.'),
    uno('Tirma', 'Mármol', 'f', 'malpais', .7, K, 'Esa mesa la limpia Sira antes de cada carrera.', 'Bueno. Un autobús y tú.'),
    uno('Fabio', 'Décimas', 'm', 'alisio', .4, M, 'La mesa sigue vacía. El postre me lo como yo.', 'Te devuelvo la colección.')),
  nudo: zona(4, alto('Moneiba', 'La Rotonda', 'f', 'mencey', .5, 'Nira frena siempre en el mismo sitio. Tú, dos metros después.', 'Hoy miro la carretera por ti.', 'Tienes hasta el próximo semáforo.'),
    uno('Arístides', 'Semáforo', 'm', 'perenquen', .5, V, 'Hay una cámara que apunta a las nubes.', 'En ámbar. Me has dejado en ámbar.'),
    uno('Noelia', 'Hora Punta', 'f', 'malpais', .8, K, 'Cada vez que pasa el de color arena, llueve hacia arriba.', 'Circulen. Aquí no hay nada que ver.'),
    uno('Iván', 'El Peaje', 'm', 'jameo', .5, M, 'Por lo que costó esa cámara, más vale que salga el sol.', 'Pasa. Hoy invita la casa.')),
  // --- Kilómetro Cero
  terminal: zona(4, alto('Naira', 'Última Llamada', 'f', 'malpais', .6, 'Arminda no levanta el pie en las rectas. En las curvas, sí.', 'Embarque preferente. No te acostumbres.', 'Te voy a hacer perder el enlace.'),
    uno('Teguise', 'Puerta Doce', 'm', 'jameo', .5, V, 'Naira sigue anunciando vuelos. Cerraron hace años.', 'Pasajeros del segundo puesto: servidor.'),
    uno('Vera', 'Sin Escalas', 'f', 'alisio', .7, M, 'Ayer me cambió de puerta con el motor desmontado.', 'Me he quedado en tierra con turbina y todo.'),
    uno('Otto', 'Exceso de Peso', 'm', 'perenquen', .8, K, 'Me perdió una maleta. ¡Si la tenía en la mano!', 'Me han perdido la maleta. Y la carrera.')),
  plataforma: zona(3, alto('Ancor', 'El Sargento', 'm', 'alisio', .8, 'Arminda aprieta al final. Guarda turbo para ese momento.', 'Si pides refuerzos, voy. Sin dar parte.', 'Queda pagado. La carrera de vuelta es mía.'),
    uno('Hilda', 'Diana Floreada', 'f', 'guirre', .6, V, 'Al sargento le trajeron una bici de dos plazas.', 'Mañana duermo hasta las seis.'),
    uno('Tenesor', 'Manual', 'm', 'mencey', .4, M, 'Le puse dos timbres. Uno para cada orden.', 'Esto no venía en el manual.'),
    uno('Bruno', 'Remache', 'm', 'malpais', .8, K, 'Me ha tocado ir detrás. Puedo imitarlo sin que me vea.', 'He acertado. En el muro.')),
  aero: zona(3, alto('Bentejuí', 'Pista Larga', 'm', 'mencey', .6, 'Arminda no soporta tener a alguien al lado. Quédate ahí.', 'Hoy dejo una luz encendida por ti.', 'Alumbro igual. Luego salgo a buscarte.'),
    uno('Fátima', 'Viento Cruzado', 'f', 'cernicalo', .6, M, 'Bentejuí revisa cada bombilla antes de irse.', 'Turbulencias. Han sido turbulencias.'),
    uno('Guayre', 'Mach Uno', 'm', 'alisio', .7, V, 'Desde arriba las luces parecen una cremallera.', 'Has pasado tú. Y no he oído nada.'),
    uno('Magda', 'Aterriza Como Puedas', 'f', 'malpais', .8, K, 'Cuando llega la niebla, hasta los gatos siguen la pista.', 'Aterrizaje forzoso. No aplaudas.')),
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
