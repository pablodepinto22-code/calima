// La historia de Rebufo: quién habla, qué dice y cuándo toca. Solo datos y reglas, sin pantalla.
// Hace veinticinco años la Vuelta de Calima se cortó en una noche de polvo. El hilo de meta se partió en seis trozos, uno por banda.
// Alguien manda cada año una carta sin firma: «Se busca a alguien que corra y que sepa parar». Este año le llega a quien juega. La escribe Bentor, que ganó la última Vuelta sin parar a ayudar y espera que alguien le gane. Cada año deja su coche en una cuneta con las luces puestas y le escribe a quien se para: eso hizo quien juega, y perdió una carrera por ello.
// La Vuelta sale de Ciudad Circuito y acaba allí. Desde aquella noche la cierra una verja con seis cerrojos: cada jefe guarda una llave, con su trozo de hilo por llavero. Solo se abre una noche al año, para quien trae la carta. Quien ganó la última Vuelta tiene una séptima llave, y nadie se acuerda.
// Esa noche, en la recta de boxes, los seis jefes y Polvo se lo quitan todo a quien juega y cierran. Con el coche viejo de Candelaria toca recuperarlo banda a banda, reunir las seis llaves, abrir la verja y volver a correr contra Polvo donde empezó todo. Las bandas se ganan en cualquier orden, así que cada escena se entiende sin las demás.
import { enGuia, guiando, toca } from './primeros.js';
import { BANDAS, FINALISIMA, campeon, dueloListo, dueno, ganadas, caidos, polvoListo, bandaEnCurso, proxima, PRUEBAS, retoDe, sale, SUYOS, tenienteDe, terminada, vencidos, zonaDe, ZONAS_MAPA, zonasDe } from './conquista.js';
import { ESCENAS_CAPITULOS } from './capitulos.js';
import { ESCENAS_LLAVES } from './llaves.js';
import { ESCENAS_NUEVAS } from './escenas.js';
import { ESCENAS_MANDOS } from './tenientes.js';
import { ESCENAS_LIBRETA } from './libreta.js';
import { ESCENAS_BARCO, nuevoBarco, revisarBarco } from './barco.js';
import { CUANTOS } from './atajos.js';
import { PELDANOS } from './escalera.js';

export const GENTE = {
  tu: { nombre: 'Tú', oficio: 'Quien conduce', color: '#ffc92e', casa: true }, // el nombre lo pone la hoja de inscripción
  candelaria: { nombre: 'Candelaria', oficio: 'La del taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: B.nombre, color: B.color, banda: b }])),
  ...Object.fromEntries(Object.values(PELDANOS).map(Q => [Q.id, { nombre: Q.nombre, oficio: Q.apodo, color: BANDAS[ZONAS_MAPA[Q.casa].banda].color, banda: ZONAS_MAPA[Q.casa].banda }])),
  polvo: { nombre: 'Polvo', oficio: 'Sin banda', color: '#e0b07a' }, bentor: { nombre: 'Bentor', oficio: 'El padre de Nira', color: '#e0b07a' },
  ines: { nombre: 'Inés', oficio: 'Jefa de carga del ferri', color: '#f2c230' }, elio: { nombre: 'Elio', oficio: 'Pinta las plazas del puerto', color: '#f2c230' },
};
const X = 'tu', C = 'candelaria', G = 'guaci', Y = 'yaiza', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', A = 'arminda', PO = 'polvo';

export const ESCENAS = {
  ...ESCENAS_CAPITULOS, ...ESCENAS_LLAVES,
  // --- Lo que explica cómo se juega
  'escuela:fin': { titulo: 'Se acabó la clase', cuando: 'escuela', lineas: [
    [C, 'risa', 'Pues ya está, {n}. Lo demás lo enseña la carretera, y cobra más caro que yo.'],
    [G, 'normal', 'Te espera Risco Vivo en la Cuesta de las Flores. Es esta misma calle, pero con gente dentro.'] ] },

  // --- Consejos la primera vez que pasa algo
  victoria: { titulo: 'La primera', cuando: 'despues', si: (e, q) => q.gana, lineas: [
    [G, 'risa', '¡Primera victoria! ¡{n}, que has ganado! Uno menos en la Escalera.'],
    [X, 'normal', '¿Qué escalera?'],
    [C, 'serio', 'La Ley de la Escalera. Aquí nadie reta a quien está arriba sin haber vencido antes a quien está debajo.'],
    [C, 'normal', 'En cada territorio manda un teniente. Tumba a dos de los suyos y saldrá. Reúne las tres chapas de los tenientes y saldrá su jefe.'],
    [G, 'serio', 'Y ojo a quién dejas en pie: cada uno le echa una mano a su teniente.'],
    [C, 'risa', 'Y con lo que has cobrado, pásate por mi taller. Quítale el óxido o cómprale frenos. Tú verás.'] ] },
  derrota: { titulo: 'Otra vez', cuando: 'despues', si: (e, q) => !q.gana, lineas: [
    [X, 'pena', 'Casi.'],
    [G, 'normal', 'Acabar también paga. Vamos a ver para qué nos da.'],
    [G, 'risa', 'Aquí nadie regala nada. Sube el motor en el taller, y si te cuesta girar o frenar, pide ayudas en Radio Rebufo.'] ] },
  atajos: { titulo: 'De atajo en atajo', cuando: 'menu', si: e => e.atajos.length >= CUANTOS, lineas: [
    [C, 'sorpresa', '¿Todos? ¿Los cuarenta y tres? ¿También el del andamio de la obra?'],
    [G, 'risa', 'También. Dos veces. La segunda, sin querer.'],
    [C, 'normal', 'Entonces esto es tuyo. Lo monté para quien se supiera la isla de memoria. Llevaba años sin dueño.'],
    [X, 'sorpresa', '¿Cómo se llama?'],
    [C, 'serio', 'Drago. Cuarenta y cuatro, por los atajos. Aterriza como un gato, así que no me lo rayes.'] ] },
  pulso: { titulo: 'Nos la quieren quitar', cuando: 'menu', si: e => !!e.pulso, lineas: [
    [G, 'serio', 'Una banda quiere recuperar lo suyo. Tienes el sitio marcado en rojo: atraviesa el coche y córtales la calle.'],
    [G, 'normal', 'Defiéndelo antes de hacer otras tres pruebas. Si quedas entre los dos primeros, sigue siendo tuyo.'] ] },
  restaurado: { titulo: 'Como aquella noche', cuando: 'menu', si: e => e.bolsa.restaurado && !e.bolsa.antigua, lineas: [
    [C, 'pena', 'Ahí está. Así brillaba en la salida.'],
    [X, 'normal', '¿Quieres dar una vuelta?'],
    [C, 'risa', 'Ya di la mía. Píntalo como quieras. Yo ya lo tuve de mi color.'] ] },
  coche: { titulo: 'Dos coches', cuando: 'menu', si: e => e.bolsa.coches.length > 1, lineas: [
    [G, 'risa', '¿Coche nuevo? El Cernícalo no se ofende. Bueno, un poco.'],
    [G, 'normal', 'Las mejoras se compran para cada coche. Las llantas, los vinilos y los alerones sirven para todos.'] ] },
  'modo:eliminacion': { titulo: 'Último fuera', cuando: 'antes', lineas: [ [G, 'normal', 'Esto es Último fuera: cada pocos segundos cae quien va en cola. Lo urgente no es ir delante, es no ir detrás.'] ] },
  'modo:crono': { titulo: 'Contrarreloj', cuando: 'antes', lineas: [ [G, 'normal', 'Contrarreloj: corres a solas. Gasta el turbo en las rectas, y si hay atajo, úsalo: el reloj no perdona.'] ] },
  'modo:travesia': { titulo: 'Travesía', cuando: 'antes', lineas: [ [G, 'normal', 'Travesía: se sale en un sitio y se acaba en otro. No hay segunda vuelta para arreglar un fallo, así que guarda turbo para el final.'] ] },
  'modo:radares': { titulo: 'Radares', cuando: 'antes', lineas: [ [G, 'risa', 'Hoy los radares los ponemos nosotros. No gana quien llega antes, sino quien suma más velocidad al pasar por ellos. Turbo justo antes de cada uno.'] ] },
  'modo:puertas': { titulo: 'Puertas', cuando: 'antes', lineas: [ [G, 'normal', 'El reloj va hacia atrás. Cada puerta te regala unos segundos, y si llega a cero se acabó. Si hay atajo, cuenta.'] ] },
  'modo:duelo': { titulo: 'El hilo', cuando: 'antes', lineas: [ [C, 'serio', 'El hilo se gana tirando. Tira quien va delante, y más cuanta más ventaja lleve. Tráelo entero a tu lado.'] ] },
  ...ESCENAS_MANDOS, ...ESCENAS_BARCO, ...ESCENAS_LIBRETA, ...ESCENAS_NUEVAS,
};
/** Las líneas de una escena que tocan en esta partida: la cuarta parte de una línea, si la hay, dice cuándo */
export const lineasDe = (S, e, h) => S.lineas.filter(q => !q[3] || e && h && q[3](e, h));


export const nuevaHistoria = () => ({ v: 1, vistas: [], escuela: false, vueltas: 0, taller: false, coche: false, dicho: '', libre: false, echado: false, notas: [], dejadas: [], barco: nuevoBarco() }); // echado: la primera noche iba a ganar y Polvo lo sacó. notas: territorios apuntados en la libreta. dejadas: los que alguna vez le quitaron. taller, coche (ya sabe cambiar de coche), dicho, libre: por dónde va la guía del primer territorio
// Si la partida es de antes de la historia, lo ya vivido se da por visto y solo se cuenta el principio
export function revisarHistoria(g, e) {
  const h = nuevaHistoria(), B = e.bolsa; h.taller = g?.taller === true || B.restaurado || B.coches.length > 1 || Object.values(B.mejoras).some(M => Object.values(M).some(n => n > 0)); h.coche = g?.coche === true; h.libre = typeof g?.libre === 'boolean' ? g.libre : !guiando(e); if (typeof g?.dicho === 'string') h.dicho = g.dicho.slice(0, 20); h.echado = g?.echado === true; h.barco = revisarBarco(g?.barco);
  const Z = Object.keys(ZONAS_MAPA), lista = (L, si) => Array.isArray(L) ? [...new Set(L.filter(z => Z.includes(z)))] : si ? Z.filter(si) : []; h.notas = lista(g?.notas, z => caidos(e, z) === SUYOS); h.dejadas = lista(g?.dejadas);
  if (g && g.v === 1) { h.vistas = Object.keys(ESCENAS).filter(k => Array.isArray(g.vistas) && g.vistas.includes(k)); h.escuela = g.escuela === true; if (h.vistas.includes('prologo') || e.pruebas) for (const k of ['prologo', 'prologo:cae', 'prologo:taller']) vista(h, k); if (h.vistas.includes('prologo')) vista(h, 'prologo:apuesta'); h.vueltas = Number.isFinite(g.vueltas) ? Math.max(0, Math.floor(g.vueltas)) : 0; return h; }
  if (e.pruebas) h.vistas = Object.keys(ESCENAS).filter(k => k !== 'isla' && vivida(e, k, h)); return h;
}
function vivida(e, k, h) {
  const [q, b] = k.split(':'); if (q === 'prologo') return b !== 'embiste'; if (['vuelta', 'verja', 'calima', 'epilogo', 'hoja', 'ultima', 'barco', 'nota', 'barrio', 'ensayo', 'archivo', 'correcciones', 'prenda', 'casa', 'perdida', 'recupera'].includes(q)) return false; if (q === 'zona' || q === 'manda') return e.mias.includes(b); if (q === 'tirar') return e.caras.includes(b); if (q === 'pierde') return e.rendidas.includes(b); if (q === 'final' || q === 'fin') return !!e.hechas['final.' + b]; if (q === 'modo') return b === 'duelo' ? e.rendidas.length > 0 : Object.keys(e.hechas).some(k => PRUEBAS[k]?.modo === b);
  if (q === 'banda') return e.rendidas.includes(b) || zonasDe(b).some(z => ganadas(e, z) > 0); if (q === 'reto' || q === 'hilo') return e.rendidas.includes(b); if (q === 'victoria') return e.victorias > 0; if (q === 'derrota') return e.pruebas > e.victorias; return ESCENAS[k].cuando === 'menu' && !!ESCENAS[k].si(e, vaPor(e), h);
}
const vaPor = e => ({ terminada: terminada(e), polvo: polvoListo(e) && !campeon(e), campeon: campeon(e) });
const Z3 = (h, b) => zonasDe(b).every(z => h.notas.includes(z));
/** Escenas que tocan ahora, en orden. momento: 'menu', 'ferri' o 'bar' (al entrar), 'antes' (P, la prueba) o 'despues' (P y su resultado: gana y nota, si Guaci acaba de apuntar algo) */
export function pendientes(h, e, momento, P = null, q = {}) {
  const L = [], pon = k => { if (ESCENAS[k] && !h.vistas.includes(k)) L.push(k); }, va = vaPor(e), suelta = k => /^(par|barrio):|^correcciones$/.test(k); // las charlas del taller y los saludos de los barrios, de una en una y si no hay nada más que contar
  if (momento === 'ferri' || momento === 'bar') { for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === momento && S.si(e, va, h)) pon(k); return L.slice(0, 1); }
  if (e.ronda > 1) { /* en las temporadas siguientes la gente ha cambiado de sitio: su historia ya se contó. Siguen la libreta y el ferri */
    if (momento === 'menu') { pon('ronda'); for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === 'menu' && /^(barco|barrio|correcciones|perdida|recupera)/.test(k) && S.si(e, va, h)) pon(k); const M = L.filter(k => !suelta(k)); return M.length ? M : L.slice(0, 1); }
    if (momento === 'antes') { if (P.zona && Z3(h, P.banda)) pon('archivo:' + P.banda); pon('modo:' + P.modo); }
    if (momento === 'despues' && !P.final && P.zona && q.nota) pon('nota:' + P.zona); return L;
  }
  if (momento === 'menu') { for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === 'menu' && S.si(e, va, h)) pon(k); const hitos = L.filter(k => /^hilos/.test(k)); const M = L.filter(k => !suelta(k) && (!hitos.includes(k) || (k === hitos[hitos.length - 1] && !L.includes('isla')))), charla = L.find(suelta); return M.length || !charla ? M : [charla]; }
  if (momento === 'antes') { if (P.id === 'vuelta') { pon('vuelta:antes'); return L; } const jefazo = /^(cara|duelo):/.test(P.id); if (P.final) { pon('final:' + P.banda); pon('modo:' + P.modo); } else if (jefazo) { pon((P.modo === 'duelo' ? 'tirar:' : 'reto:') + P.banda); if (P.modo === 'duelo') pon('modo:duelo'); } else { pon('banda:' + P.banda); if (P.manda && !P.defensa) pon('manda:' + P.zona); pon('modo:' + P.modo); } return L; }
  if (P.id === 'vuelta') { if (q.gana) pon('vuelta:gana'); else { pon('vuelta:pierde'); if (!L.length) pon('vuelta:pierde2'); } return L; }
  if (P.final) { if (q.gana) { pon('fin:' + P.banda); if (vencidos(e) === 6) pon('ultima:' + P.banda); } return L; }
  if (/^(cara|duelo):/.test(P.id)) { if (!q.gana) pon('pierde:' + P.banda); else if (P.modo === 'duelo') pon('hilo:' + P.banda); return L; }
  pon(q.gana ? 'victoria' : 'derrota'); if (!q.gana && !L.length && P.zona) pon('casa'); if (q.gana && e.mias.includes(P.zona)) pon('zona:' + P.zona); if (q.nota) pon('nota:' + P.zona); if (q.prenda) pon('prenda:' + q.prenda); return L;
}
/** Lo que te cuenta en plena carrera contra su jefe un teniente al que perdonaste, o null */
export function soploDe(e, P, azar = Math.random) { if (!P || !/^(cara|duelo):/.test(P.id)) return null; const L = zonasDe(P.banda).filter(z => e.tratos[z] === 'perdon').map(tenienteDe); if (!L.length) return null; const Q = L[Math.floor(azar() * L.length)]; return { quien: Q.id, txt: Q.consejo }; }
/** Capítulo en el que va la historia: { n, de, titulo } */
export function capitulo(e) { const n = campeon(e) ? 9 : polvoListo(e) ? 8 : e.rendidas.length + 1; return { n, de: 9, titulo: Object.values(ESCENAS).find(S => S.capitulo === n).titulo }; }
export const vista = (h, k) => { if (!h.vistas.includes(k)) h.vistas.push(k); };

/** Lo próximo que conviene hacer: { id, txt, accion } */
export function siguiente(h, e) {
  if (campeon(e)) return { id: 'vuelta', accion: 'Correr la Vuelta', txt: 'La isla es tuya. En la parrilla de La Vuelta puedes correrla otra vez o empezar otra calima, con las bandas mezcladas.' };
  if (polvoListo(e)) return { id: 'vuelta', accion: 'Correr contra Polvo', txt: 'Has podido con los seis jefes. Solo queda Polvo: dos vueltas a La Gran Vuelta, con la calima encima.' };
  if (terminada(e)) { const q = FINALISIMA.pruebas.find(x => !e.hechas[x.id]), n = vencidos(e); return { id: q.id, accion: 'Ir a Ciudad Circuito', txt: `${n ? `Llevas ${n} de los 6 jefes.` : 'Tienes las seis llaves: la verja está abierta. En Ciudad Circuito te esperan otra vez los seis jefes, y van con todo.'} Toca la prueba de ${BANDAS[q.banda].jefe}.` }; }
  const id = guiando(e) && !dueloListo(e, 'risco') ? toca(e, enGuia(e)).id : proxima(e), b = bandaEnCurso(e);
  if (id.endsWith('.d')) return { id, accion: 'Defender', txt: `${BANDAS[ZONAS_MAPA[e.pulso.zona].banda].nombre} va a por ${ZONAS_MAPA[e.pulso.zona].nombre}. Defiéndelo ya o lo pierdes.` };
  if (id.includes(':')) { const cara = id.startsWith('cara:'); return { id, accion: cara ? 'Cara a cara' : 'Tirar del hilo', txt: cara ? `Sus tres territorios son tuyos. ${BANDAS[b].jefe} te espera, cara a cara.` : `${BANDAS[b].jefe} se juega su llave y su trozo de hilo contigo.` }; }
  const z = zonaDe(id), f = ZONAS_MAPA[z].banda, n = zonasDe(f).filter(q => dueno(e, q) === 'tu').length, T = tenienteDe(z); return { id, accion: 'Correr', txt: `${n ? `Llevas ${n} de los 3 territorios de` : 'Quítale sus 3 territorios a'} ${BANDAS[f].nombre}. Toca ${ZONAS_MAPA[z].nombre}: ${sale(e, z) ? `${T.nombre} acepta el reto` : `vence a ${SUYOS - caidos(e, z)} de los de ${T.nombre}`}.` };
}
