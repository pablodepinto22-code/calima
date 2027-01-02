// Por dónde se va: la primera carrera, la primera visita al taller y, desde ahí, las copas de cada semana (liga.js).
// Aquí están también las misiones secundarias y lo que se va abriendo, con su explicación. Solo datos y reglas, sin pantalla.
import { carreraDe, copaDe, COPAS, copasDe, DISTRITOS, empezada, SEMANAS } from './liga.js';
import { etapa, TIPOS } from './torneos.js';
import { ruta } from './rutas.js';

const P = 'polvo', C = 'candelaria', G = 'guaci';
/** Los dos primeros pasos. Solo se hacen una vez */
export const PASOS = [
  { id: 'rival:nieves', tipo: 'carrera', rival: 'nieves', destreza: .8, titulo: 'Tu primera carrera', txt: 'Nieves corre con un coche igual que el tuyo. Durante la carrera aprendes a manejarlo.', voz: [P, 'normal', 'Sigue la línea verde hasta el cuadro pintado en el suelo. Párate dentro y empieza la carrera.'] },
  { id: 'taller', tipo: 'tienda', tienda: 'taller', titulo: 'Mejora el coche en el taller', txt: 'Con lo que has ganado, compra una pieza en «Mejoras». El motor es un buen comienzo.', voz: [C, 'risa', 'Primer premio, primera pieza. Ven al taller: gastar en motor no es gastar.'] },
];
export const pasoDeId = id => PASOS.find(q => q.id === id) || null;

/** Las secundarias. Nunca hay más de una en el mapa. copas: cuántas hay que haber corrido para que salga. Las cinco primeras piezas son del Alisio, un coche legendario que Candelaria quiere resucitar:
 * cada una mejora ya el coche que llevas, y con las cinco el Alisio es tuyo. pasos: cómo se hace, contado antes de empezar. mal: lo que se dice al fallar */
const ENTREGA = ['Recoge la carga: sube sola al coche.', 'Llévala a su destino antes de que se acabe el tiempo.', 'Cada golpe la estropea. Conduce limpio.'];
const FUGA = ['Recoge el paquete.', 'Llévalo a su destino a tiempo, con dos coches detrás de ti.', 'Si te destrozan el coche, te lo quitan. Huye: no hace falta pelear.'];
const CAZA = ['Acércate por detrás al coche marcado: arranca en cuanto te ve.', 'Embístelo tres veces. Cada golpe tiene que ser fuerte: coge carrerilla.', 'Tienes que pararlo antes de que llegue, y sin quedarte a más de 260 metros.'];
export const SECUNDARIAS = [
  { id: 'sec:gomas', copas: 1, tipo: 'desafio', desafio: 'radar10', pieza: 'gomas', icono: 'radares', titulo: 'Las ruedas del Alisio', quien: C, txt: 'Pasa bajo el radar de Costa baja a más de 155 km/h. Quien guarda las ruedas solo las da a quien corre de verdad.', pasos: ['Coge carrerilla por la carretera de la costa.', 'Suelta el turbo unos metros antes del radar.', 'Pasa por debajo a más de 155 km/h.'], mal: 'Necesitas 155 km/h. Da la vuelta, coge más carrerilla y suelta el turbo justo antes.', voz: [C, 'risa', 'Quiero resucitar un Alisio y me faltan cinco piezas. Las ruedas se las regalan a quien pase a más de 155 por el radar de Costa baja.'] },
  { id: 'sec:frenos', copas: 2, tipo: 'encargo', encargo: { clase: 'entrega', de: 'gasolina2', a: 'taller', nombre: 'Los frenos del Alisio', nota: 'Han llegado en barco.', quien: null, detras: [] }, pieza: 'frenos', icono: 'caja', titulo: 'Los frenos del Alisio', quien: C, txt: 'Han llegado en barco. Recógelos en el muelle y tráelos al taller sin golpes y a tiempo.', pasos: ['Recógelos en el muelle: suben solos al coche.', 'Llévalos al taller antes de que se acabe el tiempo.', 'Cada golpe los estropea. Con la carga a cero, hay que volver a por otros.'], mal: 'Los frenos siguen en el muelle. Vuelve a por ellos cuando quieras.', voz: [C, 'normal', 'Los frenos del Alisio han llegado en barco. Tráelos sin golpes, que son de cerámica.'] },
  { id: 'sec:direccion', copas: 4, tipo: 'desafio', desafio: 'derrape2', pieza: 'direccion', icono: 'caza', titulo: 'El volante del Alisio', quien: G, txt: 'Ve a las Eses del pinar y suma 300 puntos derrapando. Así pagan allí el volante del Alisio.', pasos: ['Entra rápido en las Eses del pinar alto.', 'Gira a fondo y toca el freno: el coche se va de lado y suma.', 'Junta 300 puntos en veinte segundos. Un derrape largo puntúa el doble.'], mal: 'Hacen falta 300 puntos. Alarga cada derrape: desde el tercer segundo, puntúa el doble.', voz: [G, 'risa', 'El volante está colgado en un bar del pinar. Lo devuelven si sumas 300 puntos de derrape en las Eses.'] },
  { id: 'sec:turbo', copas: 6, tipo: 'encargo', encargo: { clase: 'fuga', de: 'luces', a: 'taller', nombre: 'El turbo del Alisio', nota: 'Hay más gente que lo quiere.', quien: null, detras: ['echedey', 'sira'] }, pieza: 'turbo', icono: 'caza', titulo: 'El turbo del Alisio', quien: C, txt: 'Está en Las Torres. Recógelo y llévalo al taller: Echedey y Sira también lo quieren e irán detrás de ti.', pasos: ['Recógelo en Las Torres.', 'Llévalo al taller a tiempo, con dos coches detrás de ti.', 'Si te destrozan el coche, te lo quitan. Huye: no hace falta pelear.'], mal: 'El turbo ha vuelto a Las Torres. Puedes ir a por él otra vez.', voz: [C, 'serio', 'El turbo está en Las Torres, y no somos los únicos que lo saben. Recógelo y no pares.'] },
  { id: 'sec:motor', copas: 8, tipo: 'encargo', encargo: { clase: 'caza', de: 'ruedas', a: 'gasolina2', nombre: 'El motor del Alisio', nota: 'Se lo llevan al ferri.', quien: 'yeray', detras: [], brio: .66 }, pieza: 'motor', icono: 'maton', titulo: 'El motor del Alisio', quien: C, txt: 'Yeray lo lleva en su coche, camino del puerto. Embístelo tres veces para que pare.', pasos: CAZA, mal: 'Yeray se ha escapado, pero volverá a pasar. Inténtalo otra vez.', voz: [C, 'furia', '¡Yeray ha vendido el motor del Alisio y lo lleva al puerto! Alcánzale y dale tres golpes: parará.'] },
  { id: 'sec:guaci', copas: 5, tipo: 'carrera', rival: 'ancor', x: 1560, z: -300, modo: 'tropel', circuito: 'jable_r', hora: 'claros', nivel: 77, destreza: .86, bote: 7000, vales: 3, icono: 'tropel', titulo: 'La revancha de Guaci', quien: G, txt: 'Una carrera por parejas contra Kilómetro Cero. Si ganáis, tu banda se lleva tres vales de entrenamiento.', pasos: ['Sales en medio de cinco coches de Kilómetro Cero.', 'Gana tú o gana Guaci: vale cualquiera de los dos.', 'Perder no quita nada. Se puede repetir.'], mal: 'Guaci quiere repetirla. Os espera en el mismo sitio.', voz: [G, 'serio', 'Los de Kilómetro Cero me ganaron el año pasado y no se les olvida. Corre esta conmigo.'] },
];
/** Las cinco de Guayarmina, la mejor mecánica que tuvo la isla: cada una es una pieza legendaria, que vale para todos los coches.
 * Con las cinco, su coche vuelve a andar (premios.js) */
SECUNDARIAS.push(
  { id: 'sec:basalto', copas: 3, tipo: 'carrera', rival: 'dailos', x: -328, z: 90, modo: 'circuito', circuito: 'escaleras', hora: 'ocaso', nivel: 26, destreza: .80, bote: 2500, leyenda: 'basalto', icono: 'circuito', titulo: 'Los Frenos de Basalto', quien: C, txt: 'Dailos tiene los frenos de Guayarmina y se los juega en una carrera de curvas cerradas. Gana y son tuyos.', pasos: ['Es una carrera corriente contra Dailos y los suyos.', 'Hay muchas curvas: frena antes de entrar y acelera al salir.', 'Llega en primer lugar. Si gana quien corre contigo, también vale.'], mal: 'Dailos se queda los frenos, pero acepta la revancha. Frena antes de cada curva.', voz: [C, 'normal', 'Los frenos de Guayarmina los tiene Dailos. Solo los suelta si le ganas en un circuito de curvas.'] },
  { id: 'sec:garra', copas: 7, tipo: 'carrera', rival: 'gara', x: -760, z: -1180, modo: 'circuito', circuito: 'secadero', hora: 'lluvia', nivel: 60, destreza: .86, bote: 4000, leyenda: 'garra', icono: 'circuito', titulo: 'La Garra de Garajonay', quien: C, txt: 'Gara se juega las ruedas de Guayarmina en una carrera con lluvia. Gana y son tuyas.', pasos: ['Una vuelta con lluvia contra Gara y los suyos.', 'El suelo resbala: frena antes y esquiva los charcos.', 'Llega en primer lugar. Si gana quien corre contigo, también vale.'], mal: 'Gara se queda las ruedas, pero acepta la revancha. Con lluvia, frena antes.', voz: [C, 'normal', 'Gara tiene las ruedas de Guayarmina y se las juega contra quien se atreva. Con lluvia, claro.'] },
  { id: 'sec:timon', copas: 9, tipo: 'carrera', rival: 'rayco', x: -1420, z: 210, modo: 'duelo', circuito: 'tejados_r', hora: 'noche', nivel: 66, destreza: .96, bote: 4500, leyenda: 'timon', icono: 'duelo', titulo: 'El Timón de Achamán', quien: C, txt: 'Rayco lleva la dirección de Guayarmina en su coche. Uno contra uno: si ganas, te la da.', pasos: ['Uno contra uno por calles estrechas. Sales justo detrás de Rayco.', 'Os une un hilo: tira de él quien va delante. Adelanta cuanto antes.', 'Cuando vayas delante, abre hueco hasta que el hilo sea todo tuyo.'], mal: 'Rayco conserva el Timón. Si te quedas detrás, el hilo se acaba: pásale al principio.', voz: [C, 'risa', 'Rayco gira que da miedo. No es él: es la dirección de Guayarmina. Quítasela en un duelo.'] },
  { id: 'sec:soplo', copas: 11, tipo: 'encargo', encargo: { clase: 'caza', de: 'gasolina5', a: 'gasolina1', nombre: 'El Soplo de Siroco', nota: 'Ayoze se lo ha llevado.', quien: 'ayoze', detras: [], brio: .7 }, leyenda: 'soplo', icono: 'maton', titulo: 'El Soplo de Siroco', quien: C, txt: 'Ayoze ha robado el turbo de Guayarmina. Embístelo tres veces para que pare.', pasos: CAZA, mal: 'Ayoze se ha escapado con el turbo. Volverá a pasar por el cráter: inténtalo otra vez.', voz: [C, 'furia', 'Ayoze se ha llevado el turbo de Guayarmina de un taller. ¡Alcánzale antes de que lo venda!'] },
  { id: 'sec:corazon', copas: 13, tipo: 'carrera', rival: 'unai', x: 940, z: -830, modo: 'duelo', circuito: 'cono', hora: 'noche', nivel: 84, destreza: 1, bote: 7000, leyenda: 'corazon', icono: 'duelo', titulo: 'El Corazón de Timanfaya', quien: C, txt: 'Unai corre con el motor de Guayarmina. Gánale en el volcán y te lo llevas.', pasos: ['Uno contra uno alrededor del cráter, de noche. Sales justo detrás de Unai.', 'Su coche corre más en las rectas: pásale en las curvas lentas.', 'Cuando vayas delante, abre hueco hasta que el hilo sea todo tuyo.'], mal: 'Unai conserva el motor. Lleva el coche a punto: en el volcán se nota cada pieza.', voz: [C, 'serio', 'Solo falta el motor. Lo tiene Unai, que no corre por dinero: corre por él. Te espera en el volcán.'] },
);
export const DE_GUAYARMINA = SECUNDARIAS.filter(S => S.leyenda);
/** Los pasos de una misión que no es una carrera corriente, o null. Sirve para secundarias y principales */
export const planDe = q => q.pasos || { entrega: ENTREGA, fuga: FUGA, caza: CAZA }[q.encargo?.clase] || null;
const SEC = Object.fromEntries(SECUNDARIAS.map(S => [S.id, S]));
export const secundaria = id => SEC[id] || null;
export const PIEZAS = { gomas: 'Ruedas', frenos: 'Frenos', direccion: 'Volante', turbo: 'Turbo', motor: 'Motor' };
export const ALISIO = 'alisio';

/** Lo que se va abriendo. Cada cosa sale con una tarjeta que la explica, una sola vez. desde: un paso cumplido, o cuántas carreras o copas hay que llevar corridas */
export const SISTEMAS = [
  { id: 'ruta', desde: {}, icono: 'circuito', color: '#ffc21a', titulo: 'Por dónde ir', que: 'La línea verde del suelo siempre te lleva a tu próxima carrera. El cuadro de arriba a la izquierda dice cuál es y a cuánto está.', como: 'Síguela hasta el cuadro pintado en el suelo y párate dentro: ahí empieza la carrera.' },
  { id: 'taller', desde: { paso: 'rival:nieves' }, tiendas: ['taller'], icono: 'taller', color: '#ff6a2b', titulo: 'Taller', que: 'Aquí se gasta el dinero: cada pieza hace tu coche más rápido. También es donde cambias de coche.', como: 'Entra en la marca naranja y frena del todo. Hay cuatro en la isla.' },
  { id: 'temporada', desde: { paso: 'taller' }, icono: 'podio', color: '#ffc21a', titulo: 'Tu primera copa', que: 'Cada semana hay varias copas, y nunca dos del mismo rango. En el mapa están las que te invitan: ve a la que quieras.', como: 'En Mapa → Temporada tienes el calendario, tus rivales y la clasificación.' },
  { id: 'gasolina', desde: { carreras: 1 }, tiendas: ['gasolina'], icono: 'gasolina', color: '#f0605a', titulo: 'Gasolinera', que: 'Llena el turbo y arregla los golpes. Es gratis.', como: 'Pasa entre los surtidores, sin parar.' },
  { id: 'desafios', desde: { carreras: 2 }, icono: 'radares', color: '#3fe6d2', titulo: 'Desafíos', que: 'Radares, esprints, derrapes, frenadas y aguante. Dan dinero y estrellas. Con dos estrellas en todos los de una serie ganas una pieza legendaria.', como: 'Se hacen de paso, sin parar. Los tienes todos en Mapa → Desafíos.' },
  { id: 'pieza', desde: { copas: 1 }, icono: 'piezas', color: '#62e86b', titulo: 'Misión secundaria', que: 'Candelaria quiere resucitar un Alisio y le faltan cinco piezas. Cada una que consigas mejora también el coche que llevas.', como: 'Solo hay una cada vez y no es obligatoria. Está en Mapa → Secundarias.' },
  { id: 'apuestas', desde: { copas: 2 }, icono: 'apuesta', color: '#ffc92e', titulo: 'Carreras de apuestas', que: 'En cada distrito hay alguien que se juega algo contra ti: dinero, un componente o el coche, si los dos valen parecido.', como: 'Están en el mapa con una ficha amarilla. Con cada copa cambian los rivales.' },
  { id: 'coches', desde: { copas: 1 }, tiendas: ['coches'], icono: 'coches', color: '#ffc21a', titulo: 'La Explanada', que: 'Aquí se compran coches. La letra dice lo rápido que es: D es la más lenta y S la más rápida.', como: 'También se ganan: en apuestas y en las copas más grandes.' },
  { id: 'kits', desde: { copas: 2 }, icono: 'taller', color: '#b592ff', titulo: 'Kits: decide cómo corre', que: 'Cada pieza montada se puede ajustar gratis: más punta, más giro, más salida o más freno. Con 8 iguales formas un kit, que da aún más.', como: 'En el taller, «Mejoras»: abre un sistema y toca una pieza. «Kits» las pone todas de golpe.' },
  { id: 'encargos', desde: { copas: 3 }, icono: 'caja', color: '#62e86b', titulo: 'Encargos', que: 'Trabajos sueltos para ganar dinero: llevar algo frágil, escapar con un paquete o parar a quien huye.', como: 'Se eligen en Mapa → Calle. Siempre hay tres.' },
  { id: 'aspecto', desde: { copas: 3 }, tiendas: ['pintura', 'ruedas', 'luces', 'piezas'], icono: 'pintura', color: '#ff4f93', titulo: 'Pintura, llantas, luces y piezas', que: 'Cuatro tiendas para cambiar cómo se ve tu coche.', como: 'No lo hacen más rápido. Son para que sea tuyo.' },
  { id: 'equipo', desde: { copas: 4 }, tiendas: ['equipo'], icono: 'equipo', color: '#3fe6d2', titulo: 'Tu banda', que: 'Ya puedes fichar a quien hayas ganado. Quien elijas correrá las copas contigo, y el resto te da dinero y descuentos.', como: 'Se gestiona en Mapa → Mi Banda.' },
  { id: 'retos', desde: { copas: 5 }, icono: 'caza', color: '#ff4a5f', titulo: 'Te buscan por la calle', que: 'A veces alguien a quien ganaste querrá la revancha, o te retará hasta un sitio cercano.', como: 'Pulsa el turbo para aceptar un reto. Si no te apetece, sigue a lo tuyo.' },
  { id: 'radio', desde: { copas: 6 }, tiendas: ['emisora', 'escuela', 'ferri'], icono: 'emisora', color: '#b592ff', titulo: 'Radio, Escuela y Ferri', que: 'En la radio están los ajustes, en la escuela practicas las maniobras y el ferri te lleva a correr a otras islas.', como: 'Ninguna hace falta para la temporada.' },
  { id: 'circuito', desde: { camp: true }, icono: 'final', color: '#ff5a4f', titulo: 'Campeonato de Ciudad Circuito', que: 'Has acabado el calendario entre los diez primeros: la verja está abierta. Son diez carreras, y cada una da 3, 2 y 1 puntos.', como: 'Quien más sume se lleva la isla. Después empieza otra temporada.' },
];
const DE_TIENDA = Object.fromEntries(SISTEMAS.flatMap(S => (S.tiendas || []).map(k => [k, S])));

// --- Lo que guarda la partida ------------------------------------------------------
/** hechos: los dos primeros pasos, si están cumplidos. sec: las secundarias hechas. camp: ya se ha corrido alguna vez en Ciudad Circuito */
export const nuevoCamino = () => ({ hechos: [], sec: [], camp: false });
export function revisarCamino(g) {
  const c = nuevoCamino(); if (!g || typeof g !== 'object') return c; for (const q of PASOS) { if (!g.hechos?.includes?.(q.id)) break; c.hechos.push(q.id); }
  if (Array.isArray(g.sec)) c.sec = SECUNDARIAS.filter(S => g.sec.includes(S.id)).map(S => S.id); c.camp = g.camp === true; return c;
}
/** Aún no se ha acabado de llegar: antes de la primera copa */
export const empezando = e => e.camino.hechos.length < PASOS.length;
const AHORA = { crono: () => 'Gana el mejor de los cinco tiempos.', caza: R => R.papel === 'ataca' ? 'Sales por detrás: atrapa a tu rival.' : 'Sales por delante: que no te pasen.' };
/** La copa contada como un paso más: así la línea verde, las tarjetas y el mapa la tratan igual que a lo demás */
function pasoCopa(e, cat) {
  const R = carreraDe(e, cat), { copa, k, de } = R, K = COPAS[copa.cat], donde = ruta(R.circuito).nombre;
  return { id: R.id, tipo: 'copa', cat: copa.cat, banda: copa.banda, circuito: R.circuito, modo: R.modo, hora: R.hora, k, de, color: K.color, copa: copa.nombre, clase: R.tipo, etapa: etapa(R), titulo: copa.nombre, txt: k ? `${etapa(R)}: ${donde}. ${AHORA[R.tipo]?.(R) || 'Cada carrera da 3, 2 y 1 puntos.'}` : copa.cat === 'camp' ? `Diez coches y ${de} carreras. Quien más puntos sume gana el campeonato.` : `${TIPOS[R.tipo].corto} El podio suma ${K.puntos}, ${K.puntos * .6} y ${K.puntos * .35} en el Ranking.` };
}
/** Lo que se puede correr ahora: el paso que toca o todas las copas de la semana a las que te invitan. La primera es la que marca la línea verde */
export function abiertas(e) {
  const q = PASOS[e.camino.hechos.length]; if (q) return [q]; const L = copasDe(e).map(C => pasoCopa(e, C.cat)); if (L.length < 2) return L; const toca = copaDe(e).cat, va = L.find(p => p.cat === toca) || L.at(-1); return [va, ...L.filter(p => p !== va)];
}
export const pasoDe = e => abiertas(e)[0];
export const abiertaDe = (e, id) => abiertas(e).find(q => q.id === id) || null;
export function avanzar(e, id) { const q = PASOS[e.camino.hechos.length]; if (!q || q.id !== id) return null; e.camino.hechos.push(id); return q; }
const llega = (e, d) => d.paso ? e.camino.hechos.includes(d.paso) : d.camp ? e.camino.camp || e.liga.copa?.cat === 'camp' : d.carreras ? e.liga.carreras >= d.carreras : d.copas ? e.liga.copas >= d.copas : true;
/** Ya se ha enseñado: una tienda, una pestaña o una mecánica */
export const abierto = (e, id) => { const S = DE_TIENDA[id] || SISTEMAS.find(q => q.id === id); return !S || llega(e, S.desde); };
/** Lo que ya se conoce, para la guía */
export const conocidos = e => SISTEMAS.filter(S => llega(e, S.desde));
/** Lo que está recién abierto y aún no se ha explicado */
export const porExplicar = (e, vistos) => conocidos(e).filter(S => !vistos.includes(S.id));
/** La secundaria que toca, o null. Si se dejan para luego, esperan su turno: en el mapa solo sale la más antigua */
export const secundariaDe = e => SECUNDARIAS.filter(S => e.liga.copas >= S.copas && !e.camino.sec.includes(S.id)).sort((a, b) => a.copas - b.copas)[0] || null;
export const piezasDe = e => SECUNDARIAS.filter(S => S.pieza && e.camino.sec.includes(S.id)).map(S => S.pieza);
/** Dónde estás de la temporada, en una línea */
export const cuando = e => empezando(e) ? 'Primeros pasos' : e.liga.copa?.cat === 'camp' ? `Temporada ${e.liga.temporada} · Campeonato` : `Temporada ${e.liga.temporada} · Semana ${e.liga.semana + 1} de ${SEMANAS}`;
export { DISTRITOS, empezada };
