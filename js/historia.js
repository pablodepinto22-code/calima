// La historia de Rebufo: quién habla, qué dice y cuándo toca. Solo datos y reglas, sin pantalla.
// Hace veinticinco años la Vuelta de Calima se cortó en una noche de polvo. El hilo de meta se partió en seis trozos, uno por banda.
// La primera noche, los seis jefes y Polvo se lo quitan todo a quien juega. Con el coche viejo de Candelaria toca recuperarlo banda a banda, reunir el hilo y volver a correr contra Polvo. Las bandas se ganan en cualquier orden, así que cada escena se entiende sin las demás.
import { BANDAS, CALDERA, campeon, dueloListo, dueno, ganadas, PIDE, polvoListo, porGanar, PRUEBAS, retoDe, terminada, vencidos, ZONAS_MAPA, zonasDe } from './conquista.js';
import { ESCENAS_NUEVAS } from './escenas.js';
import { NOCHE } from './vinetas.js';

export const GENTE = {
  candelaria: { nombre: 'Candelaria', oficio: 'La del taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: B.nombre, color: B.color, banda: b }])),
  polvo: { nombre: 'Polvo', oficio: 'Sin banda', color: '#e0b07a' }, bentor: { nombre: 'Bentor', oficio: 'El padre de Nira', color: '#e0b07a' },
};
const C = 'candelaria', G = 'guaci', Y = 'yaiza', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', A = 'arminda', PO = 'polvo';

// La noche de la Vuelta, tal y como la cuenta cada banda al dar su trozo
const recuerdo = b => NOCHE.filter(n => n[0] === b);
// vinetas: página dibujada que se ve antes de hablar. capitulo: la escena abre capítulo. cuando: en qué momento puede salir. si: además, qué tiene que haber pasado. lineas: quién, con qué gesto y qué dice
export const ESCENAS = {
  // La primera noche. Lo que se quedan aquí es lo que se recupera, banda a banda (SE_QUEDA, en noche.js)
  prologo: { titulo: 'La noche del hilo', capitulo: 1, cuando: 'cine', lineas: [
    [Y, 'burla', 'Mirad qué cochecito. ¿Te lo ha comprado tu abuela o lo has robado?'],
    [T, 'furia', '¡Yo a esto le quito el motor en cuatro minutos! ¡Tres, si no chilla!'],
    [D, 'serio', 'Esta calle tiene dueño. Seis, para ser exactos. Y a ti no te hemos invitado.'],
    [N, 'burla', 'Un Alisio en manos de alguien que no sabe conducirlo. Me da hasta pena. El coche, digo.'],
    [U, 'serio', 'Todavía puedes dar la vuelta. Es lo único gratis que vas a oír esta noche.'],
    [A, 'furia', '¿Quieres el hilo? ¡Pues gánatelo! Aquí a quien pierde se le deja sin nada. Sin nada, ¿me oyes?'] ] },
  'prologo:apuesta': { titulo: 'La apuesta', cuando: 'cine', lineas: [
    [PO, 'serio', 'Callaos. Con este corro yo.'],
    [A, 'sorpresa', '¿Polvo? Tú nunca bajas a la ciudad.'],
    [PO, 'furia', 'Tu coche, tu dinero y tu nombre contra el hilo entero. Si llegas detrás de mí, no te quedará ni la sombra.'],
    [G, 'serio', 'Ni se te ocurra. A ese no le ha ganado nadie. Nadie. ¿Me estás escuchando?'],
    [Y, 'risa', '¡Que ha dicho que sí! ¡Motores!'] ] },
  'prologo:cae': { titulo: 'Quien llega detrás', cuando: 'cine', lineas: [
    [PO, 'serio', 'Te lo dije. Cobrad.'],
    [N, 'burla', 'Las llaves del Alisio. Gracias. Mañana le cambio la tapicería, que huele a perder.'],
    [T, 'furia', '¡Y tu motor de repuesto, a mi taller! ¡Y las herramientas! ¡Todo!'],
    [Y, 'risa', 'Yo me quedo con tus ruedas. A ti ya no te van a hacer falta.'],
    [D, 'serio', 'El dinero. Todo. El del calcetín también.'],
    [U, 'serio', 'Tu turbo se viene al monte. No preguntes.'],
    [A, 'furia', 'Y este volante, para mi pared. Desde hoy no tienes nombre en esta isla. ¡Fuera de mi carretera!'],
    [PO, 'normal', 'Vete de Calima. Es el único consejo que te voy a dar.'] ] },
  'prologo:milagro': { titulo: 'Lo que no pudo ser', cuando: 'cine', lineas: [
    [G, 'sorpresa', '¡Has ganado! ¡Le has ganado a Polvo! ¡Lo he visto! ¡Lo he visto!'],
    [PO, 'furia', 'Aquí no ha ganado nadie. Entre el polvo no se ve la meta.'],
    [A, 'serio', 'Yo no he visto nada. ¿Alguien ha visto algo?'],
    [Y, 'burla', 'Nada de nada. Una lástima. Cobrad.'],
    [N, 'burla', 'El Alisio, para mí.'],
    [T, 'furia', '¡El motor, mío! ¡Y si protestas, el resto también!'],
    [D, 'serio', 'El dinero. Las ruedas. El turbo. Hasta el volante. Todo.'],
    [G, 'furia', 'Saben que has ganado. Por eso te lo quitan. Tranqui: he escondido parte del dinero.'] ] },
  'prologo:taller': { titulo: 'El coche de la lona', cuando: 'cine', vinetas: [
    ['salida', 'La última Vuelta de Calima. La isla entera en una noche.'], ['primero', 'Candelaria iba en cabeza, con este mismo coche.'], ['calima', 'Entonces se levantó la calima.'],
    ['roto', 'Nadie vio la llegada. El hilo de la meta acabó en seis trozos, uno por banda.'], ['lona', 'Y el coche, bajo una lona. Hasta hoy.']], lineas: [
    [C, 'serio', 'Así que te lo han quitado todo. A mí también, una noche. Me llamo Candelaria. Deja de temblar.'],
    [C, 'furia', 'Llévatelo. Tiene más óxido que chapa y la puerta se cae, pero ese coche les daba miedo. ¡Que se lo vuelva a dar!'],
    [G, 'furia', 'Las ruedas, el motor, el turbo, el volante, el dinero y el Alisio. Vamos a ir a por todo, uno a uno.'],
    [C, 'normal', 'Empieza por Yaiza, en la Cuesta de las Flores. Quítale las calles, luego el hilo, y que te devuelva lo tuyo.'] ] },

  // --- La primera vez que corres contra cada banda
  'banda:risco': { titulo: 'Risco Vivo', cuando: 'antes', lineas: [
    [Y, 'risa', '¡No me lo creo! ¡Has vuelto! ¡Y en una lata! ¿Eso se conduce o se empuja?'],
    [Y, 'furia', 'Llevo puestas tus ruedas. Agarran de maravilla. Si las quieres, ¡quítame las tres calles, valiente!'],
    [G, 'serio', 'Se ríe porque aún no te ha visto de cerca. Frena antes de la esquina y sal con todo.'] ] },
  'banda:bajamar': { titulo: 'Bajamar', cuando: 'antes', lineas: [
    [D, 'serio', 'Tú. Creí que te había dejado claro dónde está la salida del puerto.'],
    [D, 'furia', 'Tu dinero ya es mío, y este muelle también. Da un paso más y sales de aquí en un contenedor.'],
    [G, 'serio', 'Entre contenedores no se ve la salida de la curva. Mira el minimapa y no lo empujes: pesa el doble.'] ] },
  'banda:picon': { titulo: 'Picón', cuando: 'antes', lineas: [
    [T, 'furia', '¡Tu motor está en mi banco de trabajo, en trocitos! ¡Y le estoy cogiendo cariño!'],
    [T, 'risa', '¿Vienes a por él? ¡Ja! ¡Te voy a cerrar contra la lava hasta que se te derritan los pedales!'],
    [G, 'serio', 'Tino te va a embestir. Pásalo por donde no esté mirando.'] ] },
  'banda:brezo': { titulo: 'Brezo', cuando: 'antes', lineas: [
    [U, 'serio', 'Te dije que dieras la vuelta. No escuchas. Eso, en el monte, se paga.'],
    [U, 'furia', 'Tu turbo suena bien en mi coche. Lo vas a oír alejarse. Y después no vas a oír nada.'],
    [G, 'serio', 'Horquillas, barrancos y ni una segunda oportunidad. Frena con tiempo.'] ] },
  'banda:alisios': { titulo: 'Los Alisios', cuando: 'antes', lineas: [
    [N, 'burla', 'Qué monada. Has subido hasta aquí para ver tu coche de cerca. Mira, pero no toques.'],
    [N, 'serio', 'Mi padre ganó la última Vuelta. En esta isla hay un apellido arriba y otros muchos debajo. Adivina el tuyo.'],
    [N, 'furia', 'Te lo quité una vez y me aburrí. Esta vez voy a disfrutarlo.'],
    [G, 'furia', 'Está conduciendo TU coche. Pégate a su rebufo y no la sueltes.'] ] },
  'banda:cero': { titulo: 'Kilómetro Cero', cuando: 'antes', lineas: [
    [A, 'furia', '¡Te quité hasta el nombre! ¿Y todavía tienes valor para pisar mi autopista?'],
    [A, 'serio', 'Tu volante cuelga en mi pared. Hay sitio para otro. ¿Te ha contado Candelaria lo de aquella noche? No. Claro que no.'],
    [G, 'serio', '¿Qué ha querido decir? Luego lo pienso. Esto es autopista: guarda turbo para las rectas.'] ] },

  // --- El duelo por cada trozo
  'reto:risco': { titulo: 'El trozo del retrovisor', cuando: 'antes', lineas: [
    [Y, 'furia', '¡Mis tres calles! ¡Tres! ¿Sabes lo que me va a decir mi abuela?'],
    [Y, 'serio', 'Se acabó la broma. Tú y yo. Y esta vez no te dejo ni las puertas.'] ] },
  'reto:bajamar': { titulo: 'La marea baja', cuando: 'antes', lineas: [
    [D, 'furia', 'Has echado a mi gente de mis muelles. A mi gente. De mis muelles.'],
    [D, 'serio', 'Yo no grito. Yo hundo. Al faro.'] ] },
  'reto:picon': { titulo: 'La caja de herramientas', cuando: 'antes', lineas: [
    [T, 'furia', '¡Me has dejado sin calles! ¡A mí! ¡Te voy a planchar contra el quitamiedos!'],
    [T, 'risa', 'Ah, no, que no hay quitamiedos. ¡Mejor todavía!'] ] },
  'reto:brezo': { titulo: 'Sobre el acantilado', cuando: 'antes', lineas: [
    [U, 'serio', 'Has corrido por todo mi monte. Has hecho ruido. Has despertado cosas.'],
    [U, 'furia', 'Aquí no hay arcén. Si te sales, no voy a parar a mirar.'] ] },
  'reto:alisios': { titulo: 'El nombre de lo alto', cuando: 'antes', lineas: [
    [N, 'furia', '¡Me has hecho quedar en ridículo delante de toda la ciudad!'],
    [N, 'serio', 'La ciudad entera, bajo la lluvia. Y cuando acabe contigo, venderé tu coche por piezas. El de antes y el de ahora.'] ] },
  'reto:cero': { titulo: 'La deuda', cuando: 'antes', lineas: [
    [A, 'furia', 'Veinticinco años sin perder. ¡Veinticinco! ¿Y vas a ser tú? ¿Tú?'],
    [A, 'serio', 'Si me ganas, hablo. Pero no me vas a ganar. Arranca.'] ] },

  // --- Cada trozo trae un recuerdo de aquella noche
  'hilo:risco': { titulo: 'La foto', cuando: 'despues', vinetas: recuerdo('risco'), lineas: [
    [Y, 'serio', 'Vale. VALE. Has ganado. El trozo venía con esta foto: el Cernícalo parado a doscientos metros de la meta, con la puerta abierta.'],
    [Y, 'serio', 'Aquí siempre se dijo que Candelaria se asustó. Pero quien se asusta no deja el motor en marcha.'],
    [Y, 'risa', 'Y toma tus ruedas, pesadilla. Me voy contigo: a Polvo le tengo yo más ganas que tú.'] ] },
  'hilo:bajamar': { titulo: 'La radio del puerto', cuando: 'despues', vinetas: recuerdo('bajamar'), lineas: [
    [D, 'normal', 'Aquella noche yo llevaba la radio del puerto. Lo último que dijo el Cernícalo fue: «Paro. Hay luces abajo».'],
    [D, 'pena', 'Nadie me preguntó, así que no lo conté. Ya ves qué orgullo más tonto.'],
    [D, 'normal', 'Tu dinero. Está todo, puedes contarlo. Y cuenta conmigo: se me da bien cerrar puertas.'] ] },
  'hilo:picon': { titulo: 'El cable', cuando: 'despues', vinetas: recuerdo('picon'), lineas: [
    [T, 'normal', 'Al día siguiente subí con la grúa. En el barranco del viaducto había un coche blanco con un cable atado.'],
    [T, 'serio', 'El cable era del Cernícalo. Alguien tiró de aquel coche hasta quemar el embrague.'],
    [T, 'risa', 'Me pidieron que me callara. ¡Pues ya no me callo! Toma tu motor: lo he dejado mejor de como estaba.'] ] },
  'hilo:brezo': { titulo: 'Lo que se vio desde arriba', cuando: 'despues', vinetas: recuerdo('brezo'), lineas: [
    [U, 'normal', 'Mi madre lo contaba así: unos faros se salieron en el viaducto y se apagaron en el barranco.'],
    [U, 'serio', 'El coche que iba primero frenó. A doscientos metros de ganar, frenó.'],
    [U, 'pena', 'La isla entera lo llamó cobardía. Ten tu turbo. Y te enseñaré los atajos: es lo menos que puedo hacer.'] ] },
  'hilo:alisios': { titulo: 'La copa del armario', cuando: 'despues', vinetas: recuerdo('alisios'), lineas: [
    [N, 'normal', 'Mi padre cruzó la meta primero y no celebró nada. Metió la copa en un armario.'],
    [N, 'pena', 'Decía que esa Vuelta la había ganado otra persona. Por eso partió el hilo: para que nadie presumiera de él.'],
    [N, 'risa', 'Yo sí presumía. Se acabó. Las llaves del Alisio. Siempre fue tuyo. Y corro contigo.'] ] },
  'hilo:cero': { titulo: 'Las luces de abajo', cuando: 'despues', vinetas: recuerdo('cero'), lineas: [
    [A, 'pena', 'Las luces de abajo eran las mías. Mandaron parar por el polvo, y yo no paré.'],
    [A, 'pena', 'Candelaria bajó con un cable y me sacó. Perdió la Vuelta por mí, y dejé que la isla la llamara cobarde.'],
    [A, 'normal', 'Tu volante, tu nombre y el hilo. La verdad la contaré yo, delante de quien haga falta.'] ] },

  // --- En el taller, según avanzas
  hilos1: { titulo: 'El primer trozo', capitulo: 2, cuando: 'menu', si: e => e.rendidas.length >= 1, lineas: [
    [C, 'risa', '¡Un trozo! Y de propina, lo que te habían quitado. Esta noche hay seis jefes durmiendo mal.'],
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
  if (g && g.v === 1) { h.vistas = Object.keys(ESCENAS).filter(k => Array.isArray(g.vistas) && g.vistas.includes(k)); h.escuela = g.escuela === true; if (h.vistas.includes('prologo') || e.pruebas) for (const k of ['prologo', 'prologo:cae', 'prologo:taller']) vista(h, k); if (h.vistas.includes('prologo')) vista(h, 'prologo:apuesta'); h.vueltas = Number.isFinite(g.vueltas) ? Math.max(0, Math.floor(g.vueltas)) : 0; return h; }
  if (e.pruebas) h.vistas = Object.keys(ESCENAS).filter(k => k !== 'isla' && vivida(e, k)); return h;
}
function vivida(e, k) {
  const [q, b] = k.split(':'); if (q === 'prologo') return b !== 'milagro'; if (['vuelta', 'caldera', 'calima', 'epilogo'].includes(q)) return false; if (q === 'zona') return e.mias.includes(b); if (q === 'tirar') return e.caras.includes(b); if (q === 'pierde') return e.rendidas.includes(b); if (q === 'final' || q === 'fin') return !!e.hechas['final.' + b]; if (q === 'modo') return b === 'duelo' ? e.rendidas.length > 0 : Object.keys(e.hechas).some(k => PRUEBAS[k]?.modo === b);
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
