// La conquista de la isla: bandas, territorios, pruebas, pulsos y duelos. Solo reglas, sin pantalla.
// En cada territorio manda un teniente, con tres de los suyos debajo (escalera.js). Con dos vencidos, sale él; si le ganas, el territorio es tuyo. Con los tres territorios de una banda te enfrentas a su jefe:
// primero cara a cara y luego al hilo. Con las seis bandas rendidas se juntan las seis llaves y se abre Ciudad Circuito: los seis jefes otra vez, a tope, y al final Polvo.

import { BARRIOS, ruta } from './rutas.js';
import { MARCAS } from './marcas.js';
import { hallados } from './atajos.js';
import { ganar, iguales, INICIAL, MEJORAS, mejorar, nivel, NIVELES, nota, nuevaBolsa, PRECIOS, revisarBolsa } from './economia.js';
import { elegir, parrilla, preparar, suelo, techo } from './niveles.js';
import { COCHES } from './fisica.js';
import { barajar, DE_PRUEBA, ESCALERA, PELDANOS } from './escalera.js';
import { apuntar, nuevasManias, revisarManias, sabe } from './manias.js';
import { recuperarTodo } from './apuestas.js';

// nivel: cómo conducen. bote: lo que se paga al ganarles
// mano: destreza de la banda en carrera, medida con scripts/barrido.mjs. suelo: el nivel de coche más bajo con el que se presentan (de 0 a 100). temple: lo que aprieta de más su jefe cuando va en serio
export const BANDAS = {
  alisios: { nombre: 'Los Alisios', jefe: 'Nira', plural: true, lema: 'El viento no pide paso', color: '#2fb4ff', coche: 'alisio', pintura: 'salitre', barrio: BARRIOS.torres, duelo: 'nudo', nivel: .93, mano: 1.064, temple: .040, suelo: 52, bote: 3600 },
  bajamar: { nombre: 'Bajamar', jefe: 'Doramas', lema: 'Lo que baja, vuelve', color: '#ffd93b', coche: 'malpais', pintura: 'marea', barrio: BARRIOS.darsena, duelo: 'bocana', nivel: .872, mano: 1.004, temple: .008, suelo: 20, bote: 1900 },
  risco: { nombre: 'Risco Vivo', jefe: 'Yaiza', lema: 'Cuesta arriba se ve quién eres', color: '#ff4f93', coche: 'pardela', pintura: 'tajinaste', barrio: BARRIOS.riscos, duelo: 'mirador', nivel: .83, mano: .985, temple: .01, suelo: 10, bote: 1200 },
  picon: { nombre: 'Picón', jefe: 'Tino', lema: 'Negro por fuera, fuego por dentro', color: '#ff8a1e', coche: 'cardon', pintura: 'brasa', barrio: BARRIOS.picon, duelo: 'cono', nivel: .90, mano: 1.046, temple: .10, techo: 1.15, suelo: 40, bote: 2700 },
  brezo: { nombre: 'Brezo', jefe: 'Ubay', lema: 'La niebla no se aparta: se atraviesa', color: '#8fdc5a', coche: 'perenquen', pintura: 'laurel', barrio: BARRIOS.brezal, duelo: 'acantilado', nivel: .885, mano: 1.020, temple: .04, suelo: 30, bote: 2400 },
  cero: { nombre: 'Kilómetro Cero', jefe: 'Arminda', lema: 'Aquí se empieza a contar', color: '#b592ff', coche: 'garoe', pintura: 'basalto', barrio: BARRIOS.hangares, duelo: 'llanura', nivel: .94, mano: 1.084, temple: .07, techo: 1.13, suelo: 72, bote: 4200 },
};
// Los territorios y sus cuatro pruebas: [modo, ruta, hora y, según el modo, vueltas o la fracción de la ruta en la que se sale]
const CON_VUELTAS = { circuito: true };
const zona = (nombre, banda, ...L) => ({ nombre, banda, pruebas: L.map(([modo, circuito, hora, n]) => ({ modo, circuito, hora, vueltas: CON_VUELTAS[modo] ? n : undefined, desde: CON_VUELTAS[modo] ? null : n ?? null })) });
// Cada banda tiene su ciudad, con dos territorios, y uno más en el campo que la rodea
export const ZONAS_MAPA = {
  cristal: zona('Paseo de Cristal', 'alisios', ['circuito', 'cristal', 'noche', 2], ['radares', 'rascacielos', 'noche'], ['puertas', 'cristal_r', 'lluvia'], ['caza', 'marea', 'claros', .35]),
  obsidiana: zona('Plaza Obsidiana', 'alisios', ['eliminacion', 'obsidiana', 'noche'], ['circuito', 'linea', 'lluvia', 2], ['crono', 'rascacielos_r', 'noche'], ['tropel', 'obsidiana_r', 'noche']),
  nudo: zona('Nudo Norte', 'alisios', ['circuito', 'nudo', 'claros', 1], ['radares', 'marea_r', 'claros'], ['puertas', 'nudo_r', 'lluvia'], ['travesia', 'anillo', 'ocaso', .3]),
  muelle: zona('Muelle Viejo', 'bajamar', ['circuito', 'muelle', 'noche', 2], ['puertas', 'faro', 'claros'], ['eliminacion', 'muelle_r', 'lluvia'], ['crono', 'bocana_r', 'noche']),
  naves: zona('Las Naves', 'bajamar', ['tropel', 'naves', 'noche'], ['radares', 'faro_r', 'noche'], ['circuito', 'bocana', 'lluvia', 2], ['crono', 'naves_r', 'bruma']),
  playa: zona('Playa Larga', 'bajamar', ['circuito', 'playa', 'claros', 1], ['travesia', 'litoral', 'ocaso', .2], ['caza', 'playa_r', 'noche', .04], ['radares', 'litoral_r', 'claros']),
  flores: zona('Cuesta de las Flores', 'risco', ['circuito', 'flores', 'claros', 2], ['puertas', 'flores_r', 'noche'], ['eliminacion', 'escaleras', 'noche'], ['tropel', 'tejados', 'claros']),
  mirador: zona('Mirador Alto', 'risco', ['caza', 'mirador', 'noche', .15], ['circuito', 'tejados_r', 'claros', 2], ['crono', 'mirador_r', 'noche'], ['puertas', 'escaleras_r', 'lluvia']),
  costa: zona('Costa del Viento', 'risco', ['circuito', 'costa', 'claros', 1], ['radares', 'costa_r', 'ocaso'], ['travesia', 'poniente', 'claros', .25], ['caza', 'poniente_r', 'bruma', .2]),
  colada: zona('Colada Negra', 'picon', ['circuito', 'colada', 'noche', 2], ['radares', 'fragua', 'lluvia'], ['eliminacion', 'colada_r', 'lluvia'], ['puertas', 'jable', 'noche']),
  cono: zona('Anillo del Cono', 'picon', ['crono', 'cono', 'noche'], ['tropel', 'fragua_r', 'bruma'], ['circuito', 'cono_r', 'noche', 2], ['radares', 'jable_r', 'noche']),
  volcan: zona('Las Coladas', 'picon', ['circuito', 'volcan', 'noche', 1], ['travesia', 'volcan_r', 'claros', .2], ['caza', 'levante', 'claros', .1], ['puertas', 'levante_r', 'ocaso', .06]),
  campanario: zona('El Campanario', 'brezo', ['circuito', 'campanario', 'bruma', 2], ['eliminacion', 'aserradero', 'claros'], ['puertas', 'secadero', 'bruma'], ['tropel', 'campanario_r', 'noche']),
  lagar: zona('El Lagar', 'brezo', ['crono', 'lagar', 'claros'], ['circuito', 'secadero_r', 'noche', 2], ['radares', 'aserradero_r', 'lluvia'], ['caza', 'lagar_r', 'noche', .1]),
  cumbre: zona('Subida a La Cumbre', 'brezo', ['circuito', 'cumbre', 'claros', 1], ['caza', 'cumbre_r', 'claros', .4], ['travesia', 'interior', 'claros', .45], ['radares', 'travesera', 'bruma']),
  terminal: zona('La Terminal', 'cero', ['circuito', 'terminal', 'noche', 2], ['radares', 'carga', 'claros'], ['puertas', 'terminal_r', 'lluvia'], ['tropel', 'radar_r', 'noche']),
  plataforma: zona('La Plataforma', 'cero', ['eliminacion', 'plataforma', 'noche'], ['crono', 'radar', 'noche'], ['circuito', 'carga_r', 'noche', 2], ['caza', 'plataforma_r', 'lluvia', .02]),
  aero: zona('El Aeródromo', 'cero', ['circuito', 'llanura', 'claros', 1], ['radares', 'aero_r', 'noche'], ['travesia', 'fuego', 'claros', .35], ['puertas', 'aero', 'lluvia']),
};
// La zona final: cada jefe elige su prueba y va con todo. Se corren en el orden que quieras; cuando caen los seis, sale Polvo
const FINAL = { risco: ['caza', 'salitre_r', 'noche', .12], bajamar: ['tropel', 'corto', 'noche'], brezo: ['travesia', 'sur_r', 'bruma', .15], picon: ['eliminacion', 'ovalo', 'lluvia'], cero: ['radares', 'salitre', 'noche'], alisios: ['duelo', 'erizo', 'noche'] };
export const FINALISIMA = { nombre: 'Ciudad Circuito', color: '#ff6a5a', pruebas: Object.entries(FINAL).map(([banda, [modo, circuito, hora, desde = null]]) => ({ id: 'final.' + banda, banda, modo, circuito, hora, desde, nombre: ruta(circuito).nombre })) };
const FINALES = Object.fromEntries(FINALISIMA.pruebas.map(q => [q.id, q]));
// Dónde se corre el cara a cara con cada jefe: [ruta, vueltas, hora]
const CARAS = { risco: ['tejados', 2, 'noche'], bajamar: ['faro', 2, 'noche'], brezo: ['pinar', 1, 'bruma'], picon: ['fragua', 2, 'noche'], alisios: ['linea', 2, 'lluvia'], cero: ['radar', 2, 'noche'] };
export const PIDE = 3, SUYOS = 2; // peldaños para quedarse un territorio: dos de los suyos y el teniente
for (const [z, Z] of Object.entries(ZONAS_MAPA)) Z.pruebas.forEach((q, k) => { q.id = `${z}.${k + 1}`; q.zona = z; q.nombre = ruta(q.circuito).nombre; });
export const PRUEBAS = Object.fromEntries(Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas.map(q => [q.id, q])));
export const zonaDe = id => id.split('.')[0], tenienteDe = z => ESCALERA[z].teniente, mandaDe = z => ESCALERA[z].teniente.prueba;
// Quién está en cada sitio depende de la vuelta que le estés dando a la isla
let reparte = 0; export function ponerRonda(n) { if (reparte === n) return; reparte = n; barajar(n); for (const q of Object.values(PRUEBAS)) { q.quien = DE_PRUEBA[q.id].id; q.manda = DE_PRUEBA[q.id].manda; } for (const [b, B] of Object.entries(BANDAS)) B.tenientes = Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b).map(tenienteDe); }
ponerRonda(1); export const RONDAS = 5; // a partir de la quinta ya no se pone más difícil
export const ALIADOS = {
  guaci: { nombre: 'Guaci', coche: 'cernicalo', otro: 'perenquen', pintura: 'retama', rol: 'baquiano', destreza: .90 },
  yaiza: { nombre: 'Yaiza', coche: 'pardela', otro: 'jameo', pintura: 'tajinaste', rol: 'estela', destreza: .93, de: 'risco' },
  doramas: { nombre: 'Doramas', coche: 'malpais', otro: 'tabaiba', pintura: 'marea', rol: 'cierre', destreza: .94, de: 'bajamar' },
  tino: { nombre: 'Tino', coche: 'cardon', otro: 'malpais', pintura: 'brasa', rol: 'cierre', destreza: .95, de: 'picon' },
  nira: { nombre: 'Nira', coche: 'alisio', otro: 'mencey', pintura: 'salitre', rol: 'estela', destreza: .97, de: 'alisios' },
  ubay: { nombre: 'Ubay', coche: 'perenquen', otro: 'tabaiba', pintura: 'laurel', rol: 'baquiano', destreza: .95, de: 'brezo' },
  arminda: { nombre: 'Arminda', coche: 'garoe', otro: 'guirre', pintura: 'basalto', rol: 'cierre', destreza: .97, de: 'cero' },
};
export const ROLES = {
  estela: { nombre: 'Rompevientos', texto: 'Se te pone delante y te abre el aire' },
  cierre: { nombre: 'Cierrapuertas', texto: 'Frena a los rivales que vienen detrás' },
  baquiano: { nombre: 'Baquiano', texto: 'Conoce los atajos: cogerlos te llena el turbo' },
  ariete: { nombre: 'Abrepuertas', texto: 'Se lanza a por quien llevas delante y te abre hueco' },
  manitas: { nombre: 'Manitas', texto: 'Te endereza la chapa en marcha y te pasa turbo' },
};
// Un teniente al que perdonas puede correr contigo, cada cual con lo suyo
const TALENTO = { aday: 'baquiano', gara: 'estela', nauzet: 'estela', rayco: 'cierre', chaxi: 'ariete', idaira: 'manitas', airam: 'baquiano', dacil: 'manitas', iballa: 'estela', yeray: 'ariete', cathaysa: 'cierre', ayoze: 'manitas', echedey: 'cierre', sira: 'estela', moneiba: 'baquiano', naira: 'ariete', ancor: 'cierre', bentejui: 'estela' }, DE_OFICIO = { mecanico: 'manitas', vigia: 'baquiano', maton: 'ariete' };
/** La ficha de quien corre contigo: Guaci, un jefe que se ha rendido o un teniente perdonado */
export function socio(id) { if (ALIADOS[id]) return ALIADOS[id]; const Q = PELDANOS[id]; if (!Q) return ALIADOS.guaci; const B = BANDAS[ZONAS_MAPA[Q.casa].banda]; return { nombre: Q.nombre, apodo: Q.apodo, coche: Q.coche, otro: Q.coche === 'mencey' ? 'jameo' : 'mencey', pintura: B.pintura, rol: TALENTO[id] || DE_OFICIO[Q.oficio] || 'estela', destreza: Math.min(.97, .89 + (B.nivel - .83) * .6), zona: Q.zona, teniente: true }; }
export const PULSO = { cada: .22, plazo: 3 }, VENTAJA = 26; // metros que gana en la salida un teniente con vigía

export const nueva = (semilla = 7) => ({ v: 2, hechas: {}, mias: [], caras: [], rendidas: [], pulso: null, tratos: {}, pruebas: 0, victorias: 0, racha: 0, atajos: [], aliado: 'guaci', coche: INICIAL, va: null, semilla, ronda: 1, manias: nuevasManias(), bolsa: nuevaBolsa() });
// Lo guardado puede venir de otra versión o estar a medias: se queda solo lo que se entiende
export function revisar(g) {
  const num = (v, d = 0) => Number.isFinite(v) ? v : d, e = nueva(); e.ronda = g?.v === 2 ? Math.max(1, Math.min(99, Math.trunc(num(g.ronda, 1)))) : 1; ponerRonda(e.ronda); if (!g || g.v !== 2) return e; /* las partidas de antes de las seis ciudades empiezan de cero */ e.manias = revisarManias(g.manias, Object.keys(BANDAS));
  if (g.hechas && typeof g.hechas === 'object') for (const id in PRUEBAS) { const v = num(g.hechas[id]); if (v >= 1 && v <= 3) e.hechas[id] = Math.floor(v); }
  e.rendidas = Object.keys(BANDAS).filter(b => g.rendidas?.includes?.(b)); e.mias = Object.keys(ZONAS_MAPA).filter(z => g.mias?.includes?.(z) || e.rendidas.includes(ZONAS_MAPA[z].banda)); 
  e.caras = Object.keys(BANDAS).filter(b => e.rendidas.includes(b) || g.caras?.includes?.(b)); if (terminada(e) && g.hechas) for (const id of [...Object.keys(FINALES), 'vuelta']) if (g.hechas[id]) e.hechas[id] = 1;
  // Cada territorio tuyo cuenta con su teniente y dos de los suyos. En las partidas de antes de la Escalera, la del teniente pudo ganarse sin los otros: pasa a ser la de uno de ellos
  for (const Z of Object.values(ZONAS_MAPA)) { const z = Z.pruebas[0].zona, T = mandaDe(z), pon = n => Z.pruebas.filter(q => !q.manda && !e.hechas[q.id]).slice(0, Math.max(0, n)).forEach(q => { e.hechas[q.id] = 1; }); if (e.mias.includes(z)) { e.hechas[T] ||= 1; pon(SUYOS - caidos(e, z)); } else if (e.hechas[T]) { if (caidos(e, z) >= SUYOS) e.mias.push(z); else { delete e.hechas[T]; pon(1); } } }
  if (g.tratos && typeof g.tratos === 'object') for (const z of e.mias) if (TRATOS[g.tratos[z]]) e.tratos[z] = g.tratos[z];

  if (g.pulso && e.mias.includes(g.pulso.zona) && !e.rendidas.includes(ZONAS_MAPA[g.pulso.zona].banda)) e.pulso = { zona: g.pulso.zona, queda: Math.max(1, num(g.pulso.queda, 1)) };
  e.atajos = hallados(g.atajos); e.pruebas = num(g.pruebas); e.victorias = num(g.victorias); e.semilla = num(g.semilla, 7); e.racha = Math.max(-9, Math.min(30, Math.trunc(num(g.racha)))); if (aliadosDe(e).includes(g.aliado)) e.aliado = g.aliado; e.bolsa = revisarBolsa(g.bolsa, { zonas: e.mias.length, coches: [...e.rendidas.map(b => BANDAS[b].coche), ...(g.coche === 'guirre' || g.coche === 'perenquen' || g.coche === 'tabaiba' && e.mias.length >= 3 ? [g.coche] : [])] }); if (cochesDe(e).includes(g.coche)) e.coche = g.coche; e.va = PRUEBAS[g.va] || /^(cara|duelo):/.test(g.va) && BANDAS[g.va.split(':')[1]] ? g.va : null; return e;
}
/** Cuántos de los tres de abajo han caído en un territorio */
export const caidos = (e, z) => ZONAS_MAPA[z].pruebas.filter(q => !q.manda && e.hechas[q.id]).length;
/** ¿Sale ya el teniente? */
export const sale = (e, z) => caidos(e, z) >= SUYOS;
/** Peldaños subidos en un territorio, de 0 a PIDE */
export const ganadas = (e, z) => Math.min(SUYOS, caidos(e, z)) + (e.hechas[mandaDe(z)] ? 1 : 0);
/** ¿Se puede correr ya esta prueba? La del teniente, solo cuando han caído dos de los suyos */
export const abierta = (e, id) => !PRUEBAS[id]?.manda || !!e.hechas[id] || sale(e, zonaDe(id));
/** Lo primero que queda por ganar en un territorio: los de abajo y, con dos vencidos, el teniente */
export const porGanar = (e, z) => { const L = ZONAS_MAPA[z].pruebas, T = mandaDe(z); return sale(e, z) && !e.hechas[T] ? T : (L.find(q => !q.manda && !e.hechas[q.id]) || L[0]).id; };
const bandaDe = id => id ? BANDAS[id.split(':')[1]] ? id.split(':')[1] : ZONAS_MAPA[zonaDe(id)].banda : null, ORDEN = Object.keys(BANDAS).sort((a, b) => BANDAS[a].nivel - BANDAS[b].nivel);
/** La banda por la que vas: la de tu última carrera mientras le quede algo. Si no, la que lleves más avanzada, y a igualdad la más floja */
export function bandaEnCurso(e) { const b = bandaDe(e.va), hechas = q => zonasDe(q).reduce((n, z) => n + ganadas(e, z), 0); if (b && !e.rendidas.includes(b)) return b; return ORDEN.filter(q => !e.rendidas.includes(q)).sort((p, q) => hechas(q) - hechas(p))[0] || null; }
/** Lo próximo de esa banda: el jefe si ya toca; si no, el territorio en el que estabas y, cuando es tuyo, el siguiente suyo. Una carrera recién perdida se vuelve a proponer */
export function proxima(e) {
  if (e.pulso && e.pulso.queda <= 1) return e.pulso.zona + '.d'; /* última ocasión de defenderlo */ const b = bandaEnCurso(e); if (!b) return null; if (dueloListo(e, b)) return retoDe(e, b);
  const L = zonasDe(b), z0 = PRUEBAS[e.va] && zonaDe(e.va), z = L.includes(z0) && dueno(e, z0) !== 'tu' ? z0 : L.find(q => dueno(e, q) !== 'tu'); return z === z0 && e.racha < 0 && e.racha > -2 && !e.hechas[e.va] && abierta(e, e.va) ? e.va : porGanar(e, z);
}
/** Los oficios que le quedan al teniente: los de quienes siguen en pie */
export const oficiosEnPie = (e, z) => ESCALERA[z].suyos.filter(q => !e.hechas[q.prueba]).map(q => q.oficio);
// Con un teniente vencido hay que decidir. Si le perdonas, nadie de su territorio vuelve a por ti y te cuenta por dónde flojea su jefe. Si le cobras, tienes dinero ya, y una cuenta pendiente
export const TRATOS = { perdon: { nombre: 'Perdonar' }, cobro: { nombre: 'Cobrar' } };
export const cobro = z => Math.round(BANDAS[ZONAS_MAPA[z].banda].bote * 1.3 / 10) * 10;
/** Decide qué pasa con el teniente de un territorio tuyo. Devuelve el dinero que se cobra */
export function tratar(e, z, que) { if (!e.mias.includes(z) || e.tratos[z] || !TRATOS[que]) return 0; e.tratos[z] = que; return que === 'cobro' ? ganar(e.bolsa, cobro(z)) : 0; }
export const perdonados = (e, b = null) => Object.keys(e.tratos).filter(z => e.tratos[z] === 'perdon' && (!b || ZONAS_MAPA[z].banda === b)).length;
export const cobrados = e => Object.keys(e.tratos).filter(z => e.tratos[z] === 'cobro').length;
export const zonasDe = b => Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b);
export const dueno = (e, z) => e.mias.includes(z) ? 'tu' : ZONAS_MAPA[z].banda;
/** Quienes pueden correr contigo: Guaci, los jefes que se han rendido y los tenientes a los que has perdonado */
export const aliadosDe = e => [...Object.keys(ALIADOS).filter(a => !ALIADOS[a].de || e.rendidas.includes(ALIADOS[a].de)), ...Object.keys(e.tratos).filter(z => e.tratos[z] === 'perdon').map(z => tenienteDe(z).id)];
export const cochesDe = e => Object.keys(PRECIOS).filter(k => e.bolsa.coches.includes(k)); // los que has comprado o ganado
export const dueloListo = (e, b) => !e.rendidas.includes(b) && zonasDe(b).every(z => e.mias.includes(z));
export const retoDe = (e, b) => (e.caras.includes(b) ? 'duelo:' : 'cara:') + b; // la parte que toca del encuentro con un jefe
export const terminada = e => e.rendidas.length === Object.keys(BANDAS).length; // la isla es tuya: se abre la verja de Ciudad Circuito
export const vencidos = e => FINALISIMA.pruebas.filter(q => e.hechas[q.id]).length;
export const polvoListo = e => terminada(e) && vencidos(e) === FINALISIMA.pruebas.length;
export const campeon = e => !!e.hechas.vuelta;
/** ¿Habías ganado ya esta prueba? Repetirla paga menos */
export const repetida = (e, P) => !P.defensa && (P.id.startsWith('cara:') ? e.caras.includes(P.banda) : !!e.hechas[P.id]);

export const marcas = id => MARCAS[id] || null;

// Con qué se presentan: coches de la tienda con mejoras de la tienda, del nivel del territorio o, si el tuyo es mejor, cerca del tuyo. Nunca traen más coche del que dice su ficha
export const tuNivel = e => nota(mejorar(COCHES[e.coche], e.bolsa.mejoras[e.coche]));
// Mejorar el coche se nota contra la tropa, que se queda unos puntos por detrás del tuyo (`deja`). Los tenientes y los jefes vienen a tu altura
export function nivelRival(tuyo, piso, k, deja = 0) {
  const exceso = Math.max(0, tuyo - piso);
  return Math.min(100, piso + exceso * k - Math.min(deja, exceso * .15));
}
const nivelEn = (e, piso, k, deja) => nivelRival(tuNivel(e), piso, k, deja);
// Procura que no se repitan coches en la parrilla
const reparto = e => { const usados = parrilla(e.coche); return (q, nivel, suyo = false) => { if (suyo && !usados.has(q.coche) && techo(q.coche) > nivel - 4) { usados.set(q.coche, 1); nivel = Math.max(nivel, suelo(q.coche)); return { coche: q.coche, mejoras: preparar(q.coche, nivel) }; } const coche = elegir(q.coche, nivel, usados, q.nombre); return { coche, mejoras: preparar(coche, nivel) }; }; };
// Lo que se queda cada cual cuando pierdes. Al rendir a su banda, lo recuperas: { mejora } para el coche que lleves, { dinero } o { coche } con todo lo suyo
export const SE_QUEDA = {
  yaiza: { que: 'tus ruedas', mejora: 'gomas' }, doramas: { que: 'tu dinero', dinero: 5000 }, tino: { que: 'tu motor', mejora: 'motor' },
  ubay: { que: 'tu turbo', mejora: 'turbo' }, nira: { que: 'tu Alisio', coche: 'alisio' }, arminda: { que: 'tu volante', mejora: 'direccion' },
};
/** Devuelve lo que se quedó el jefe de una banda la primera noche: { que, txt } */
function devolver(e, b) {
  const S = SE_QUEDA[BANDAS[b].jefe.toLowerCase()], B = e.bolsa; if (e.ronda > 1) return null; /* eso ya lo recuperaste */ if (S.coche) { B.mejoras[S.coche] = iguales(NIVELES); return { que: S.que, txt: 'está como lo dejaste: con todo al máximo' }; }
  if (S.dinero) { ganar(B, S.dinero); return { que: S.que, dinero: S.dinero }; } const n = nivel(B, e.coche, S.mejora); if (n >= NIVELES) { ganar(B, 3000); return { que: S.que, dinero: 3000 }; }
  (B.mejoras[e.coche] ||= {})[S.mejora] = n + 1; return { que: S.que, txt: `${MEJORAS[S.mejora].nombre} sube un nivel en tu ${COCHES[e.coche].nombre}` };
}
export const POLVO = { nombre: 'Polvo', color: '#e0b07a', coche: 'timanfaya', pintura: 'jable', destreza: 1.14, arrojo: 1, firma: 'polvo' };
// En cada vuelta nueva a la isla todos conducen un poco mejor, y vienen con más coche
const dureza = e => Math.min(RONDAS, e.ronda) * .014 - .014, deMas = e => Math.min(3, e.ronda - 1) * 8;
// La última carrera: dos vueltas a los tres circuitos enlazados, con la calima encima, los dos solos. Lleva su Timanfaya a tope: lo que ves en su ficha es lo que corre
function laVuelta(e) {
  const mejoras = preparar(POLVO.coche, Math.max(88, tuNivel(e) + 2)); return { id: 'vuelta', tuyo: tuNivel(e), rivales: nota(mejorar(COCHES[POLVO.coche], mejoras)), avance: 1, zona: null, hora: 'calima', desde: null, banda: 'cero', modo: 'circuito', defensa: false, circuito: 'gran', vueltas: 2, bote: 25000, elenco: [{ ...POLVO, destreza: 1.14 + dureza(e), mejoras, implacable: true }], aliado: null, marcas: null, nombre: 'La Vuelta de Calima' };
}
/** ¿Es la carrera con la que se empieza? Hasta que se gana algo, con el coche de la lona */
// Lo que conducen de más todas las bandas desde la 0.61
const MANO = 0;
export const PRIMERA_PRUEBA = 'flores.1', BLANDA = .046, estreno = (e, id) => id === PRIMERA_PRUEBA && e.ronda === 1 && e.coche === INICIAL && !Object.keys(e.hechas).length;
/** Cuánta isla es tuya, de 0 a 1. Los rivales conducen mejor según esto. El primer territorio no cuenta: es para aprender */
export const avance = e => Math.max(0, Math.min(1, (e.mias.length - 1) / (Object.keys(ZONAS_MAPA).length - 3))) ** .75;
// Lo que hay que correr: 'zona.número', una zona a secas (la defensa si la hay, o lo primero sin ganar), 'zona.d' para defenderla,
// 'cara:banda' y 'duelo:banda' (las dos partes de cada jefe), 'final.banda' (la zona final) o 'vuelta' (la última carrera, contra Polvo)
export function prueba(e, id) {
  if (id === 'vuelta') return laVuelta(e);
  const [clase, suya] = id.split(':'), jefazo = suya ? clase : null, final = FINALES[id], z = jefazo || final ? null : zonaDe(id), Z = z && ZONAS_MAPA[z], defensa = !!z && e.pulso?.zona === z && (id === z || id.endsWith('.d')); if (z) id = defensa ? z + '.d' : PRUEBAS[id] ? id : porGanar(e, z);
  const b = suya || final?.banda || Z.banda, B = BANDAS[b], [rc, vc, hc] = CARAS[b];
  const Q = jefazo === 'cara' ? { modo: 'circuito', circuito: rc, vueltas: vc, hora: hc } : jefazo ? { modo: 'duelo', circuito: B.duelo, hora: b === 'bajamar' ? 'lluvia' : 'noche' } : final || (defensa ? { ...Z.pruebas.find(q => q.modo === 'circuito') || Z.pruebas[0], modo: 'circuito', vueltas: 1, desde: null, hora: 'lluvia' } : PRUEBAS[id]), modo = Q.modo;
  const racha = apuro(e), pone = z ? defensa ? tenienteDe(z) : DE_PRUEBA[id] : null, mandaEl = !!pone?.manda, a = final ? 1 : avance(e), /* una banda floja visitada al final ya no lo es tanto */ nivel = (final ? 1.118 : Math.min(1.114, B.mano + MANO + Math.max(0, 1.105 - B.mano) * a * .45 + zonasDe(b).filter(q => e.mias.includes(q)).length * .005 - (modo === 'radares' ? .04 : 0) + (defensa ? .012 : 0))) + racha + dureza(e), piso = (final ? 76 : B.suelo + zonasDe(b).indexOf(z) * 2 * !!z) + deMas(e), tropa = nivelEn(e, piso, .98, 2), capaz = Math.min(100, nivelEn(e, piso, 1) + 2), clava = jefazo ? 3 - perdonados(e, b) : 0, /* cada teniente que no has perdonado le cuenta al jefe cómo corres */ jefe = { nombre: B.jefe, coche: B.coche, destreza: (final ? 1.135 : jefazo ? Math.min(1.132, 1.042 + (B.nivel - .83) * .40 + a * .045 + clava * .003 + racha + dureza(e)) : Math.min(1.126, nivel + .012)), arrojo: .85, firma: B.jefe.toLowerCase(), pintura: B.pintura, trae: capaz, suyo: true };
  // Quien pone la prueba va en cabeza. Le acompañan los suyos que siguen en pie y, si faltan manos, los de otros territorios de la banda. El teniente solo corre lo suyo, y contigo dentro de Ciudad Circuito
  const enPie = z ? ESCALERA[z].suyos.filter(q => q !== pone && !e.hechas[q.prueba]) : [], fuera = zonasDe(b).filter(q => q !== z).flatMap(q => ESCALERA[q].suyos), banda = final ? [...B.tenientes, ...fuera] : [...(mandaEl ? enPie.filter(q => q.oficio === 'maton') : enPie), ...fuera];
  const tiene = mandaEl && !defensa ? oficiosEnPie(e, z) : [], ficha = (q, k) => ({ nombre: q.nombre, coche: q.coche, destreza: nivel - .004 - k * .008, arrojo: q.arrojo, trae: tropa - k * .6, ...(tiene.includes('maton') && q.oficio === 'maton' && q.zona === z ? { firma: 'maton', arrojo: 1 } : {}) });
  const gente = banda.slice(0, 5).map(ficha), cabeza = pone && { ...ficha(pone, 0), destreza: Math.min(1.126, nivel + (mandaEl ? .018 : .008)), arrojo: Math.max(.8, pone.arrojo), pintura: B.pintura, trae: Math.min(100, (mandaEl ? capaz : tropa) + (tiene.includes('mecanico') ? 4 : 0)), ...(tiene.includes('vigia') ? { delante: VENTAJA } : {}) }, conAliado = !jefazo && ['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(modo), suya2 = socio(e.aliado), contra = final && (suya2.de === b || suya2.teniente && ZONAS_MAPA[suya2.zona].banda === b) || elegidos(gente, cabeza).includes(suya2.nombre), A = contra ? ALIADOS.guaci : suya2, aprendido = modo === 'duelo' ? [] : sabe(e.manias, b);
  // En un tropel sale la banda entera, con alguien más que han llamado para la ocasión
  const vecina = Object.keys(BANDAS)[(Object.keys(BANDAS).indexOf(b) + 1) % 6], REF = ESCALERA[zonasDe(vecina)[0]].suyos[0], refuerzo = { nombre: REF.nombre, coche: REF.coche, destreza: nivel - .05, arrojo: .5, trae: tropa - 4 };
  // En una caza huye quien la pone; en la zona final, el jefe
  const dar = reparto(e), presa = final ? { ...jefe, destreza: 1.134 } : { ...cabeza, destreza: nivel - .06 }, uno = cabeza || jefe, sale = modo === 'caza' ? [presa] : modo === 'duelo' || jefazo ? [jefe] : modo === 'tropel' ? [uno, ...gente.slice(0, 4), refuerzo] : conAliado ? [uno, ...gente].slice(0, 4) : [];
  // Con el coche de la lona recién sacado, las primeras pruebas perdonan más. Después, nadie espera
  const verde = final || jefazo ? 0 : Math.max(0, 1 - Object.keys(e.hechas).length / 3);
  /* La primera carrera de tu vida en la calle la corren todos con el mismo coche que tú, sin mejoras: solo cuenta conducir */ const parejos = estreno(e, id), de = (q, n, s) => parejos ? { coche: INICIAL, mejoras: preparar(INICIAL, 0) } : dar(q, n, s);
  const elenco = sale.map((q, k) => ({ ...q, ...de(q, q.trae, q.suyo), ...(aprendido.length && k < 3 ? { aprendido } : {}), ...(verde ? { destreza: q.destreza - (parejos ? BLANDA : .06) * verde, calma: 1 - verde * .35 } : {}) })), aliado = conAliado ? { nombre: A.nombre, ...de(A, capaz), pintura: A.pintura, destreza: A.destreza + (final ? .02 : 0), arrojo: .6, rol: A.rol } : null;
  return { id, zona: z, tuyo: tuNivel(e), rivales: Math.max(0, ...elenco.map(q => nota(mejorar(COCHES[q.coche], q.mejoras)))), ronda: e.ronda, avance: a, aprendido, socio: aliado ? contra ? 'guaci' : e.aliado : null, quien: pone?.id || B.jefe.toLowerCase(), manda: mandaEl, cerrada: !defensa && !!z && !abierta(e, id), oficios: tiene, final: !!final, banda: b, modo, defensa, circuito: Q.circuito, hora: Q.hora ?? null, vueltas: Q.vueltas ?? (modo === 'duelo' ? ruta(Q.circuito).largos : null), desde: Q.desde ?? null, holgura: (1.065 + (.94 - B.nivel) * .94) * (1 - .02 - .10 * a), bote: Math.round((final ? 6000 : B.bote * (jefazo ? 1 : .75)) * (1 + (Math.min(RONDAS, e.ronda) - 1) * .35)), elenco, aliado, marcas: z && !defensa ? marcas(id) : null, nombre: jefazo === 'cara' ? `Cara a cara con ${B.jefe}` : jefazo ? `El hilo de ${B.jefe}` : final ? `La prueba de ${B.jefe}` : defensa ? Z.nombre : Q.nombre };
}
// Medalla de una contrarreloj: 1 oro, 2 plata, 3 bronce, 0 nada. La prueba se gana con oro o plata
export const medalla = (P, valor) => { if (!P.marcas) return 0; const i = P.marcas.findIndex(m => valor <= m); return i + 1; };
export const superada = (P, puesto) => P.marcas ? puesto === 1 || puesto === 2 : puesto === 1;

const elegidos = (gente, cabeza) => [cabeza, ...gente].filter(Boolean).map(q => q.nombre);
/** Apunta en la banda cómo has ganado. Devuelve las costumbres que acaba de aprenderse */
export const observar = (e, b, visto) => visto && b ? apuntar(e.manias, b, visto) : [];
/** Otra vuelta a la isla: las bandas se mezclan y todo vuelve a estar por ganar. El dinero, los coches, las piezas y los atajos son tuyos */
export function otraRonda(e) {
  if (!campeon(e)) return false; recuperarTodo(e.bolsa); const { bolsa, atajos, semilla, coche, ronda, pruebas, victorias } = e; Object.assign(e, nueva(semilla), { bolsa, atajos, coche, pruebas, victorias, ronda: ronda + 1 }); ponerRonda(e.ronda); return true;
}

// Encadenar victorias pone nerviosa a la isla: quien te espera sale más fuerte. Perder no la ablanda: la prueba que se resiste sigue igual hasta que la ganas
export const apuro = e => Math.min(.035, Math.max(0, e.racha || 0) * .006);
const suerte = e => { e.semilla = (e.semilla * 16807) % 2147483647; return e.semilla / 2147483647; };
/** Aplica el resultado de una prueba. puesto: 1 a n contando solo rivales (o la medalla). Devuelve lo ocurrido, para contarlo. */
export function resolver(e, P, { puesto, gana = superada(P, puesto) }) {
  if (!P.defensa && P.id !== 'vuelta' && !P.final) e.va = P.id;
  const pasa = [], B = BANDAS[P.banda]; e.pruebas++; if (gana) e.victorias++; e.racha = gana ? Math.min(30, Math.max(0, e.racha || 0) + 1) : Math.max(-9, Math.min(0, e.racha || 0) - 1);
  if (P.id === 'vuelta') { /* su coche no se vende: se gana */ const suyo = gana && !e.bolsa.coches.includes(POLVO.coche) ? POLVO.coche : null; if (gana) e.hechas.vuelta = 1; if (suyo) e.bolsa.coches.push(suyo); pasa.push({ tipo: 'vuelta', gana, coche: suyo }); return pasa; }
  if (P.final) { if (gana) e.hechas[P.id] = 1; pasa.push({ tipo: 'jefe', banda: P.banda, gana, van: vencidos(e) }); if (gana && polvoListo(e) && !campeon(e)) pasa.push({ tipo: 'polvo' }); return pasa; }
  if (P.id.startsWith('cara:')) { if (gana && !e.caras.includes(P.banda)) e.caras.push(P.banda); pasa.push({ tipo: 'cara', banda: P.banda, gana }); }
  else if (P.modo === 'duelo') { if (e.rendidas.includes(P.banda)) return pasa; if (gana) { e.rendidas.push(P.banda); const suyo = B.coche, tenia = e.bolsa.coches.includes(suyo); if (!tenia) e.bolsa.coches.push(suyo); if (e.pulso && ZONAS_MAPA[e.pulso.zona].banda === P.banda) e.pulso = null; pasa.push({ tipo: 'rendida', banda: P.banda, coche: suyo, dinero: tenia ? ganar(e.bolsa, PRECIOS[suyo] / 2) : 0, aliado: Object.keys(ALIADOS).find(a => ALIADOS[a].de === P.banda), devuelve: devolver(e, P.banda) }); if (terminada(e)) pasa.push({ tipo: 'isla' }); } else pasa.push({ tipo: 'dueloPerdido', banda: P.banda }); }
  else if (P.defensa) { e.pulso = null; if (puesto && puesto <= 2) pasa.push({ tipo: 'defendida', zona: P.zona }); else pasa.push(perder(e, P.zona)); }
  else {
    const antes = ganadas(e, P.zona), salia = sale(e, P.zona), Q = DE_PRUEBA[P.id], nuevo = gana && !e.hechas[P.id] && abierta(e, P.id); if (gana && abierta(e, P.id)) e.hechas[P.id] = Math.min(e.hechas[P.id] || 3, puesto); const ahora = ganadas(e, P.zona);
    if (nuevo && !Q.manda) pasa.push({ tipo: 'peldano', quien: Q.id, zona: P.zona, oficio: Q.oficio, tarde: e.mias.includes(P.zona) });
    if (!e.mias.includes(P.zona)) { pasa.push({ tipo: 'avance', zona: P.zona, antes, ahora }); if (!salia && sale(e, P.zona)) pasa.push({ tipo: 'teniente', quien: tenienteDe(P.zona).id, zona: P.zona }); if (ahora >= PIDE) { e.mias.push(P.zona); pasa.push({ tipo: 'tomada', zona: P.zona, quien: Q.id }); if (dueloListo(e, P.banda)) pasa.push({ tipo: 'reto', banda: P.banda }); } }
  }
  if (e.pulso && !P.defensa && --e.pulso.queda <= 0) { const z = e.pulso.zona; e.pulso = null; pasa.push(perder(e, z)); }
  if (!e.pulso && !P.defensa && P.zona && (e.rendidas.length || P.banda !== 'risco')) { /* mientras dura la guía del principio nadie quita nada */ const dis = e.mias.filter(z => z !== P.zona && e.tratos[z] !== 'perdon' && !e.rendidas.includes(ZONAS_MAPA[z].banda)); if (dis.length && suerte(e) < PULSO.cada * (dis.some(z => e.tratos[z] === 'cobro') ? 1.4 : 1)) { const z = dis[Math.floor(suerte(e) * dis.length)]; e.pulso = { zona: z, queda: PULSO.plazo }; pasa.push({ tipo: 'pulso', zona: z, banda: ZONAS_MAPA[z].banda }); } }
  return pasa;
}
// Perder un territorio devuelve a su teniente: para recuperarlo hay que volver a ganarle
function perder(e, z) { e.mias = e.mias.filter(q => q !== z); delete e.hechas[mandaDe(z)]; if (e.aliado === tenienteDe(z).id) e.aliado = 'guaci'; delete e.tratos[z]; return { tipo: 'perdida', zona: z, banda: ZONAS_MAPA[z].banda }; }
