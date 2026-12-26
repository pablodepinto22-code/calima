// La historia de Rebufo: quién habla, qué dice y cuándo toca. Solo datos y reglas, sin pantalla.
// Hace veinticinco años la Vuelta de Calima se cortó en una noche de polvo. El hilo de meta se partió en seis trozos, uno por banda.
// Quien los reúna puede volver a tenderlo, si antes puede con Polvo en La Caldera. Las bandas se ganan en cualquier orden, así que cada escena se entiende sin las demás.
import { BANDAS, CALDERA, campeon, dueloListo, dueno, ganadas, PIDE, polvoListo, porGanar, PRUEBAS, retoDe, terminada, vencidos, ZONAS_MAPA, zonasDe } from './conquista.js';
import { ESCENAS_NUEVAS } from './escenas.js';
import { NOCHE } from './vinetas.js';

export const GENTE = {
  candelaria: { nombre: 'Candelaria', oficio: 'La del taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: B.nombre, color: B.color, banda: b }])),
  polvo: { nombre: 'Polvo', oficio: 'Sin banda', color: '#e0b07a' }, bentor: { nombre: 'Bentor', oficio: 'El padre de Nira', color: '#e0b07a' },
};
const C = 'candelaria', G = 'guaci', Y = 'yaiza', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', A = 'arminda';

// La noche de la Vuelta, tal y como la cuenta cada banda al dar su trozo
const recuerdo = b => NOCHE.filter(n => n[0] === b);
// vinetas: página dibujada que se ve antes de hablar. capitulo: la escena abre capítulo. cuando: en qué momento puede salir. si: además, qué tiene que haber pasado. lineas: quién, con qué gesto y qué dice
export const ESCENAS = {
  prologo: { titulo: 'La noche del hilo', capitulo: 1, cuando: 'cine', lineas: [
    [N, 'normal', 'Seis jefes, seis trozos de hilo. Y alguien sin banda que cree que puede llevárselos todos de una vez.'],
    [T, 'risa', '¡Con ese Alisio yo también lo creería! ¡Vaya bicho!'],
    [A, 'serio', 'La norma es la de siempre: quien gana se lleva el hilo. Quien no llega a la meta lo pierde todo.'],
    [G, 'risa', 'Tú ni caso. Años ahorrando para este coche. Son cuatro calles: gas a fondo y yo te voy cantando.'] ] },
  'prologo:cae': { titulo: 'Quien no llega', cuando: 'cine', lineas: [
    [Y, 'pena', '¡Para, para! ¿Alguien ha visto de dónde salió ese coche?'],
    [U, 'serio', 'Venía con las luces apagadas. Color arena. Ya no está.'],
    [N, 'serio', 'La norma no pregunta. Quien no llega a la meta lo pierde todo. El Alisio se viene a Las Torres.'],
    [D, 'normal', 'El dinero de la apuesta se queda en el puerto. No es nada personal.'],
    [A, 'serio', 'Y las calles, cada una a su banda. Mañana, en esta isla, no serás nadie.'],
    [G, 'pena', 'Se lo han llevado todo. Espera. Conozco a una mujer que tiene un coche debajo de una lona.'] ] },
  'prologo:taller': { titulo: 'El coche de la lona', cuando: 'cine', vinetas: [
    ['salida', 'La última Vuelta de Calima. La isla entera en una noche.'], ['primero', 'Candelaria iba en cabeza, con este mismo coche.'], ['calima', 'Entonces se levantó la calima.'],
    ['roto', 'Nadie vio la llegada. El hilo de la meta acabó en seis trozos, uno por banda.'], ['lona', 'Y el coche, bajo una lona. Hasta hoy.']], lineas: [
    [C, 'risa', 'Cuidado con esa puerta, que se queda en la mano. Soy Candelaria. Un coche color arena, dices. Ya.'],
    [C, 'serio', 'Te lo dejo. Está viejo y tiene más óxido que chapa, pero una noche fue el más rápido de Calima.'],
    [G, 'normal', 'Las bandas corren cada noche en sus calles. Se las quitas una a una, y cada jefe acabará jugándose su trozo de hilo.'],
    [C, 'normal', 'Para retar a una banda, busca su sitio y párate en la parrilla. Tienes la Cuesta de las Flores marcada. Y frena antes.'] ] },

  // --- La primera vez que corres contra cada banda
  'banda:risco': { titulo: 'Risco Vivo', cuando: 'antes', lineas: [
    [Y, 'risa', '¿Ese coche sale del taller de Candelaria? Creía que allí ya solo vivían las gallinas.'],
    [Y, 'serio', 'En Los Riscos se sube con pulmón, no con motor. Quítame las tres calles y hablamos del hilo.'],
    [G, 'normal', 'Frena antes de cada esquina y sal con el gas a fondo. Aquí las rectas duran un suspiro.'] ] },
  'banda:bajamar': { titulo: 'Bajamar', cuando: 'antes', lineas: [
    [D, 'serio', 'Este puerto no se abre por las buenas. O entras con la marea, o te quedas fuera.'],
    [D, 'normal', 'Mi hermano guardó un trozo de ese hilo. Si lo quieres, llévate mis muelles, uno a uno.'],
    [G, 'normal', 'Entre contenedores no se ve la salida de la curva. Mira el minimapa y no te fíes.'] ] },
  'banda:picon': { titulo: 'Picón', cuando: 'antes', lineas: [
    [T, 'risa', '¡Por fin alguien que viene a mancharse! Aquí se corre con ceniza en el pelo y fuego en el escape.'],
    [T, 'normal', '¿Buscas el hilo? Con mi trozo ato la caja de herramientas. Ven a por él, si puedes.'],
    [G, 'normal', 'Tino cierra todos los huecos. Pásalo por donde no esté mirando.'] ] },
  'banda:brezo': { titulo: 'Brezo', cuando: 'antes', lineas: [
    [U, 'serio', 'Habla bajo. Aquí arriba la niebla escucha.'],
    [U, 'normal', 'Mi madre vio la última Vuelta desde este mirador. Te contaré lo que vio si llegas antes que yo.'],
    [G, 'serio', 'Montaña: horquillas, barrancos y pocas segundas oportunidades. Frena con tiempo.'] ] },
  'banda:alisios': { titulo: 'Los Alisios', cuando: 'antes', lineas: [
    [N, 'normal', 'Las Torres tienen ascensor. Tú has subido por la escalera, y se te nota.'],
    [N, 'serio', 'Mi padre ganó la última Vuelta. El nombre que hay en lo alto de esta isla es el nuestro.'],
    [N, 'risa', 'Tu Alisio está bien, por cierto. Le he cambiado la tapicería.'],
    [G, 'normal', 'Nira corre limpio y muy deprisa. Pégate a su rebufo y no lo sueltes.'] ] },
  'banda:cero': { titulo: 'Kilómetro Cero', cuando: 'antes', lineas: [
    [A, 'normal', 'Kilómetro Cero. Todas las carreteras de la isla salen de aquí, y todas acaban debiéndome algo.'],
    [A, 'serio', '¿Te ha contado Candelaria lo de aquella noche? No. Claro que no.'],
    [G, 'serio', '¿Qué ha querido decir? Luego lo pienso. Esto es autopista: guarda turbo para las rectas.'] ] },

  // --- El duelo por cada trozo
  'reto:risco': { titulo: 'El trozo del retrovisor', cuando: 'antes', lineas: [
    [Y, 'serio', 'Mis tres calles. No me las quitaba nadie desde que aprendí a conducir.'],
    [Y, 'risa', 'El trozo cuelga de mi retrovisor. Tú y yo, sin nadie más. ¡Tira!'] ] },
  'reto:bajamar': { titulo: 'La marea baja', cuando: 'antes', lineas: [
    [D, 'normal', 'Te has llevado mis muelles y no se ha quejado ni un vecino. Eso es correr bien.'],
    [D, 'serio', 'Queda el hilo, y ese no lo regalo. A la bocana.'] ] },
  'reto:picon': { titulo: 'La caja de herramientas', cuando: 'antes', lineas: [
    [T, 'risa', '¡Me has dejado sin calles! Tendré que aparcar en casa de mi suegra.'],
    [T, 'serio', 'El último nudo se deshace en el Cono. Aviso: por allí yo no freno.'] ] },
  'reto:brezo': { titulo: 'Sobre el acantilado', cuando: 'antes', lineas: [
    [U, 'normal', 'Has pasado por mi niebla sin tocar el claxon ni una vez. Bien.'],
    [U, 'serio', 'Queda el acantilado. Quien va delante manda; quien va detrás, mira el mar.'] ] },
  'reto:alisios': { titulo: 'El nombre de lo alto', cuando: 'antes', lineas: [
    [N, 'serio', 'Mi gente dice que has tenido suerte. Yo cuento las curvas, y suerte no es.'],
    [N, 'normal', 'La ciudad entera, de punta a punta. Si pierdo, el hilo es tuyo. Si ganas, no me des las gracias.'] ] },
  'reto:cero': { titulo: 'La deuda', cuando: 'antes', lineas: [
    [A, 'serio', 'Llevo veinticinco años ganando para no tener que hablar.'],
    [A, 'pena', 'Si me ganas, hablo. Venga, arranca antes de que me arrepienta.'] ] },

  // --- Cada trozo trae un recuerdo de aquella noche
  'hilo:risco': { titulo: 'La foto', cuando: 'despues', vinetas: recuerdo('risco'), lineas: [
    [Y, 'normal', 'Toma. Venía con esta foto: el Cernícalo parado a doscientos metros de la meta, con la puerta abierta.'],
    [Y, 'serio', 'Aquí siempre se dijo que Candelaria se asustó. Pero quien se asusta no deja el motor en marcha.'],
    [Y, 'risa', 'Me voy contigo. Quiero saber cómo acaba esto.'] ] },
  'hilo:bajamar': { titulo: 'La radio del puerto', cuando: 'despues', vinetas: recuerdo('bajamar'), lineas: [
    [D, 'normal', 'Aquella noche yo llevaba la radio del puerto. Lo último que dijo el Cernícalo fue: «Paro. Hay luces abajo».'],
    [D, 'pena', 'Nadie me preguntó, así que no lo conté. Ya ves qué orgullo más tonto.'],
    [D, 'risa', 'Cuenta conmigo. Se me da bien cerrar puertas.'] ] },
  'hilo:picon': { titulo: 'El cable', cuando: 'despues', vinetas: recuerdo('picon'), lineas: [
    [T, 'normal', 'Al día siguiente subí con la grúa. En el barranco del viaducto había un coche blanco con un cable atado.'],
    [T, 'serio', 'El cable era del Cernícalo. Alguien tiró de aquel coche hasta quemar el embrague.'],
    [T, 'risa', 'No dije nada porque me lo pidieron con un bocadillo. ¡Era un buen bocadillo! Voy contigo.'] ] },
  'hilo:brezo': { titulo: 'Lo que se vio desde arriba', cuando: 'despues', vinetas: recuerdo('brezo'), lineas: [
    [U, 'normal', 'Mi madre lo contaba así: unos faros se salieron en el viaducto y se apagaron en el barranco.'],
    [U, 'serio', 'El coche que iba primero frenó. A doscientos metros de ganar, frenó.'],
    [U, 'pena', 'La isla entera lo llamó cobardía. Te llevaré por los atajos: es lo menos que puedo hacer.'] ] },
  'hilo:alisios': { titulo: 'La copa del armario', cuando: 'despues', vinetas: recuerdo('alisios'), lineas: [
    [N, 'normal', 'Mi padre cruzó la meta primero y no celebró nada. Metió la copa en un armario.'],
    [N, 'pena', 'Decía que esa Vuelta la había ganado otra persona. Por eso partió el hilo: para que nadie presumiera de él.'],
    [N, 'risa', 'Yo sí presumía. Se acabó. Toma las llaves del Alisio: siempre fue tuyo. Corro contigo.'] ] },
  'hilo:cero': { titulo: 'Las luces de abajo', cuando: 'despues', vinetas: recuerdo('cero'), lineas: [
    [A, 'pena', 'Las luces de abajo eran las mías. Mandaron parar por el polvo, y yo no paré.'],
    [A, 'pena', 'Candelaria bajó con un cable y me sacó. Perdió la Vuelta por mí, y dejé que la isla la llamara cobarde.'],
    [A, 'normal', 'El hilo es tuyo. La verdad la contaré yo, delante de quien haga falta.'] ] },

  // --- En el taller, según avanzas
  hilos1: { titulo: 'El primer trozo', capitulo: 2, cuando: 'menu', si: e => e.rendidas.length >= 1, lineas: [
    [C, 'risa', '¡Un trozo! Huele igual que entonces: a gasolina y a salitre.'],
    [G, 'normal', '¿Qué pasó de verdad aquella noche?'],
    [C, 'serio', 'Que se levantó polvo. Anda, que quedan cinco.'] ] },
  hilos3: { titulo: 'Medio hilo', capitulo: 4, cuando: 'menu', si: e => e.rendidas.length >= 3, lineas: [
    [G, 'risa', 'Tres trozos. En los pueblos ya barren las cunetas, por si acaso.'],
    [C, 'pena', 'No corras por mí. Corre porque la carretera es de quien la usa.'],
    [G, 'serio', 'Sigue sin contarme lo de aquella noche. ¿Te has fijado?'] ] },
  hilos5: { titulo: 'Falta uno', capitulo: 6, cuando: 'menu', si: e => e.rendidas.length >= 5, lineas: [
    [C, 'normal', 'Cinco. Mira, el nudo me sale solo. Las manos se acuerdan.'],
    [G, 'risa', 'Falta uno. Uno solo.'],
    [C, 'serio', 'A quien quede, gánale sin humillar. Aquella noche ya hubo bastante.'] ] },
  isla: { titulo: 'Seis trozos, un hilo', capitulo: 7, cuando: 'menu', si: e => terminada(e), vinetas: NOCHE, lineas: [
    [A, 'serio', 'Vengo a decirlo delante de todos: Candelaria no huyó. Paró para sacarme del barranco.'],
    [C, 'pena', 'No lo conté porque no me tocaba a mí contarlo.'],
    [C, 'risa', 'Y ahora no me lloréis encima del hilo, que destiñe.'],
    [G, 'risa', 'Seis trozos, un hilo. ¡Vuelve la Vuelta de Calima!'] ] },

  'escuela:fin': { titulo: 'Se acabó la clase', cuando: 'escuela', lineas: [
    [C, 'risa', 'Pues ya está. Lo demás lo enseña la carretera, y cobra más caro que yo.'],
    [G, 'normal', 'Te espera Risco Vivo en la Cuesta de las Flores. Es esta misma calle, pero con gente dentro.'] ] },

  // --- Consejos la primera vez que pasa algo
  victoria: { titulo: 'La primera', cuando: 'despues', si: (e, q) => q.gana, lineas: [
    [G, 'risa', '¡Primera victoria! Cada territorio tiene cuatro pruebas. Con tres ganadas, es tuyo.'],
    [C, 'normal', 'Con lo que has ganado, pásate por mi taller: quítale el óxido o cómprale frenos. Tú verás.'] ] },
  derrota: { titulo: 'Otra vez', cuando: 'despues', si: (e, q) => !q.gana, lineas: [
    [G, 'normal', 'Hoy no. Acabar también paga, y el circuito ya te lo sabes un poco más.'],
    [G, 'risa', 'En Radio Rebufo puedes pedir ayudas para girar y frenar, o rivales que aprieten menos. No se lo cuento a nadie.'] ] },
  pulso: { titulo: 'Nos la quieren quitar', cuando: 'menu', si: e => !!e.pulso, lineas: [
    [G, 'serio', 'Una banda quiere recuperar lo suyo. Tienes el sitio marcado en rojo: atraviesa el coche y córtales la calle.'],
    [G, 'normal', 'Defiéndelo antes de hacer otras tres pruebas. Si quedas entre los dos primeros, sigue siendo tuyo.'] ] },
  restaurado: { titulo: 'Como aquella noche', cuando: 'menu', si: e => e.bolsa.restaurado && !e.bolsa.antigua, lineas: [
    [C, 'pena', 'Ahí está. Así brillaba en la salida.'],
    [C, 'risa', 'Ahora píntalo como quieras. Yo ya lo tuve mi color.'] ] },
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


export const nuevaHistoria = () => ({ v: 1, vistas: [], escuela: false, vueltas: 0 });
// Si la partida es de antes de la historia, lo ya vivido se da por visto y solo se cuenta el principio
export function revisarHistoria(g, e) {
  const h = nuevaHistoria();
  if (g && g.v === 1) { h.vistas = Object.keys(ESCENAS).filter(k => Array.isArray(g.vistas) && g.vistas.includes(k)); h.escuela = g.escuela === true; if (h.vistas.includes('prologo') || e.pruebas) for (const k of ['prologo', 'prologo:cae', 'prologo:taller']) vista(h, k); h.vueltas = Number.isFinite(g.vueltas) ? Math.max(0, Math.floor(g.vueltas)) : 0; return h; }
  if (e.pruebas) h.vistas = Object.keys(ESCENAS).filter(k => k !== 'isla' && vivida(e, k)); return h;
}
function vivida(e, k) {
  const [q, b] = k.split(':'); if (q === 'prologo') return true; if (['vuelta', 'caldera', 'calima', 'epilogo'].includes(q)) return false; if (q === 'zona') return e.mias.includes(b); if (q === 'tirar') return e.caras.includes(b); if (q === 'pierde') return e.rendidas.includes(b); if (q === 'final' || q === 'fin') return !!e.hechas['final.' + b]; if (q === 'modo') return b === 'duelo' ? e.rendidas.length > 0 : Object.keys(e.hechas).some(k => PRUEBAS[k]?.modo === b);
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
  const f = ORDEN.find(q => !e.rendidas.includes(q)), L = zonasDe(f), z = L.find(q => dueno(e, q) !== 'tu'), n = L.filter(q => dueno(e, q) === 'tu').length; const k = ganadas(e, z), id = porGanar(e, z); return { id, accion: 'Correr', txt: `${n ? `Llevas ${n} de los 3 territorios de` : 'Quítale sus 3 territorios a'} ${BANDAS[f].nombre}. Toca ${ZONAS_MAPA[z].nombre}: ${k ? `te ${PIDE - k === 1 ? 'falta una prueba' : `faltan ${PIDE - k} pruebas`}` : `gana ${PIDE} de sus 4 pruebas`}.` };
}
