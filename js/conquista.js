// La conquista de la isla: bandas, territorios, pruebas, pulsos y duelos. Solo reglas, sin pantalla.
// Cada territorio tiene cuatro pruebas. Con tres ganadas es tuyo; con los tres territorios de una banda te enfrentas a su jefe:
// primero cara a cara y luego al hilo. Con las seis bandas rendidas se juntan las seis llaves y se abre Ciudad Circuito: los seis jefes otra vez, a tope, y al final Polvo.

import { BARRIOS, ruta } from './rutas.js';
import { MARCAS } from './marcas.js';
import { hallados } from './atajos.js';
import { ganar, iguales, INICIAL, MEJORAS, nivel, NIVELES, nuevaBolsa, PRECIOS, revisarBolsa } from './economia.js';
import { COCHES } from './fisica.js';

// nivel: cómo conducen. taller: mejoras que llevan sus coches. bote: lo que se paga al ganarles
// mano: destreza de la banda en carrera, medida con scripts/barrido.mjs. brio: cuánto más andan sus coches. temple: lo que aprieta de más su jefe cuando va en serio
export const BANDAS = {
  alisios: { nombre: 'Los Alisios', jefe: 'Nira', plural: true, lema: 'El viento no pide paso', color: '#2fb4ff', coche: 'alisio', pintura: 'salitre', barrio: BARRIOS.torres, duelo: 'nudo', nivel: .93, mano: 1.012, temple: .040, brio: 1.075, taller: 2, bote: 3600, gente: [['Echedey', 'jameo', .7], ['Sira', 'guirre', .6], ['Moneiba', 'mencey', .5], ['Beneharo', 'cernicalo', .4]] },
  bajamar: { nombre: 'Bajamar', jefe: 'Doramas', lema: 'Lo que baja, vuelve', color: '#ffd93b', coche: 'malpais', pintura: 'marea', barrio: BARRIOS.darsena, duelo: 'bocana', nivel: .872, mano: .930, temple: .008, brio: 1.005, taller: 0, bote: 1900, gente: [['Chaxi', 'tabaiba', .5], ['Rayco', 'perenquen', .8], ['Idaira', 'guirre', .5], ['Tanausú', 'mencey', .3]] },
  risco: { nombre: 'Risco Vivo', jefe: 'Yaiza', lema: 'Cuesta arriba se ve quién eres', color: '#ff4f93', coche: 'mencey', pintura: 'tajinaste', barrio: BARRIOS.riscos, duelo: 'mirador', nivel: .83, mano: .862, temple: .01, brio: .955, taller: -1, bote: 1200, gente: [['Aday', 'cernicalo', .7], ['Gara', 'perenquen', .6], ['Nauzet', 'jameo', .5], ['Fayna', 'tabaiba', .3]] },
  picon: { nombre: 'Picón', jefe: 'Tino', lema: 'Negro por fuera, fuego por dentro', color: '#ff8a1e', coche: 'jameo', pintura: 'brasa', barrio: BARRIOS.picon, duelo: 'cono', nivel: .90, mano: .975, temple: .02, brio: 1.055, taller: 1, bote: 2700, gente: [['Yeray', 'malpais', .8], ['Ayoze', 'tabaiba', .5], ['Cathaysa', 'alisio', .6], ['Zebenzui', 'perenquen', .4]] },
  brezo: { nombre: 'Brezo', jefe: 'Ubay', lema: 'La niebla no se aparta: se atraviesa', color: '#8fdc5a', coche: 'perenquen', pintura: 'laurel', barrio: BARRIOS.brezal, duelo: 'acantilado', nivel: .885, mano: .985, temple: .01, brio: 1.05, taller: 1, bote: 2400, gente: [['Dácil', 'mencey', .6], ['Airam', 'cernicalo', .7], ['Iballa', 'jameo', .5], ['Guacimara', 'tabaiba', .4]] },
  cero: { nombre: 'Kilómetro Cero', jefe: 'Arminda', lema: 'Aquí se empieza a contar', color: '#b592ff', coche: 'guirre', pintura: 'basalto', barrio: BARRIOS.hangares, duelo: 'llanura', nivel: .94, mano: 1.075, temple: .040, brio: 1.165, taller: 2, bote: 4200, gente: [['Ancor', 'alisio', .8], ['Naira', 'malpais', .6], ['Bentejuí', 'mencey', .6], ['Teguise', 'jameo', .5]] },
};
// Los territorios y sus cuatro pruebas: [modo, ruta, hora y, según el modo, vueltas o la fracción de la ruta en la que se sale]
const CON_VUELTAS = { circuito: true };
const zona = (nombre, banda, ...L) => ({ nombre, banda, pruebas: L.map(([modo, circuito, hora, n]) => ({ modo, circuito, hora, vueltas: CON_VUELTAS[modo] ? n : undefined, desde: CON_VUELTAS[modo] ? null : n ?? null })) });
// Cada banda tiene su ciudad, con dos territorios, y uno más en el campo que la rodea
export const ZONAS_MAPA = {
  cristal: zona('Paseo de Cristal', 'alisios', ['circuito', 'cristal', 'noche', 2], ['radares', 'rascacielos', 'noche'], ['puertas', 'cristal_r', 'lluvia'], ['caza', 'marea', 'noche', .35]),
  obsidiana: zona('Plaza Obsidiana', 'alisios', ['eliminacion', 'obsidiana', 'noche'], ['circuito', 'linea', 'lluvia', 2], ['crono', 'rascacielos_r', 'noche'], ['tropel', 'obsidiana_r', 'noche']),
  nudo: zona('Nudo Norte', 'alisios', ['circuito', 'nudo', 'noche', 1], ['radares', 'marea_r', 'noche'], ['puertas', 'nudo_r', 'lluvia'], ['travesia', 'anillo', 'ocaso', .3]),
  muelle: zona('Muelle Viejo', 'bajamar', ['circuito', 'muelle', 'noche', 2], ['puertas', 'faro', 'noche'], ['eliminacion', 'muelle_r', 'lluvia'], ['crono', 'bocana_r', 'noche']),
  naves: zona('Las Naves', 'bajamar', ['tropel', 'naves', 'noche'], ['radares', 'faro_r', 'noche'], ['circuito', 'bocana', 'lluvia', 2], ['crono', 'naves_r', 'bruma']),
  playa: zona('Playa Larga', 'bajamar', ['circuito', 'playa', 'noche', 1], ['travesia', 'litoral', 'ocaso', .2], ['caza', 'playa_r', 'noche', .1], ['radares', 'litoral_r', 'noche']),
  flores: zona('Cuesta de las Flores', 'risco', ['circuito', 'flores', 'noche', 2], ['puertas', 'flores_r', 'noche'], ['eliminacion', 'escaleras', 'noche'], ['tropel', 'tejados', 'noche']),
  mirador: zona('Mirador Alto', 'risco', ['caza', 'mirador', 'noche', .15], ['circuito', 'tejados_r', 'noche', 2], ['crono', 'mirador_r', 'noche'], ['puertas', 'escaleras_r', 'lluvia']),
  costa: zona('Costa del Viento', 'risco', ['circuito', 'costa', 'noche', 1], ['radares', 'costa_r', 'ocaso'], ['travesia', 'poniente', 'noche', .25], ['caza', 'poniente_r', 'bruma', .2]),
  colada: zona('Colada Negra', 'picon', ['circuito', 'colada', 'noche', 2], ['radares', 'fragua', 'lluvia'], ['eliminacion', 'colada_r', 'lluvia'], ['puertas', 'jable', 'noche']),
  cono: zona('Anillo del Cono', 'picon', ['crono', 'cono', 'noche'], ['tropel', 'fragua_r', 'bruma'], ['circuito', 'cono_r', 'noche', 2], ['radares', 'jable_r', 'noche']),
  volcan: zona('Las Coladas', 'picon', ['circuito', 'volcan', 'noche', 1], ['travesia', 'volcan_r', 'noche', .2], ['caza', 'levante', 'noche', .1], ['puertas', 'levante_r', 'ocaso']),
  campanario: zona('El Campanario', 'brezo', ['circuito', 'campanario', 'bruma', 2], ['eliminacion', 'aserradero', 'noche'], ['puertas', 'secadero', 'bruma'], ['tropel', 'campanario_r', 'noche']),
  lagar: zona('El Lagar', 'brezo', ['crono', 'lagar', 'noche'], ['circuito', 'secadero_r', 'noche', 2], ['radares', 'aserradero_r', 'lluvia'], ['caza', 'lagar_r', 'noche', .1]),
  cumbre: zona('Subida a La Cumbre', 'brezo', ['circuito', 'cumbre', 'noche', 1], ['caza', 'cumbre_r', 'noche', .4], ['travesia', 'interior', 'noche', .45], ['radares', 'travesera', 'bruma']),
  terminal: zona('La Terminal', 'cero', ['circuito', 'terminal', 'noche', 2], ['radares', 'carga', 'noche'], ['puertas', 'terminal_r', 'lluvia'], ['tropel', 'radar_r', 'noche']),
  plataforma: zona('La Plataforma', 'cero', ['eliminacion', 'plataforma', 'noche'], ['crono', 'radar', 'noche'], ['circuito', 'carga_r', 'noche', 2], ['caza', 'plataforma_r', 'lluvia', .02]),
  aero: zona('El Aeródromo', 'cero', ['circuito', 'llanura', 'noche', 1], ['radares', 'aero_r', 'noche'], ['travesia', 'fuego', 'noche', .35], ['puertas', 'aero', 'lluvia']),
};
// La zona final: cada jefe elige su prueba y va con todo. Se corren en el orden que quieras; cuando caen los seis, sale Polvo
const FINAL = { risco: ['caza', 'salitre_r', 'noche', .12], bajamar: ['tropel', 'corto', 'noche'], brezo: ['travesia', 'sur_r', 'bruma', .15], picon: ['eliminacion', 'ovalo', 'lluvia'], cero: ['radares', 'salitre', 'noche'], alisios: ['duelo', 'erizo', 'noche'] };
export const FINALISIMA = { nombre: 'Ciudad Circuito', color: '#ff6a5a', pruebas: Object.entries(FINAL).map(([banda, [modo, circuito, hora, desde = null]]) => ({ id: 'final.' + banda, banda, modo, circuito, hora, desde, nombre: ruta(circuito).nombre })) };
const FINALES = Object.fromEntries(FINALISIMA.pruebas.map(q => [q.id, q]));
// Dónde se corre el cara a cara con cada jefe: [ruta, vueltas, hora]
const CARAS = { risco: ['tejados', 2, 'noche'], bajamar: ['faro', 2, 'noche'], brezo: ['pinar', 1, 'bruma'], picon: ['fragua', 2, 'noche'], alisios: ['linea', 2, 'lluvia'], cero: ['radar', 2, 'noche'] };
export const PIDE = 3; // pruebas que hay que ganar para quedarse un territorio
for (const [z, Z] of Object.entries(ZONAS_MAPA)) Z.pruebas.forEach((q, k) => { q.id = `${z}.${k + 1}`; q.zona = z; q.nombre = ruta(q.circuito).nombre; });
export const PRUEBAS = Object.fromEntries(Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas.map(q => [q.id, q])));
export const zonaDe = id => id.split('.')[0];
export const ALIADOS = {
  guaci: { nombre: 'Guaci', coche: 'cernicalo', otro: 'perenquen', pintura: 'retama', rol: 'baquiano', destreza: .90 },
  yaiza: { nombre: 'Yaiza', coche: 'mencey', otro: 'jameo', pintura: 'tajinaste', rol: 'estela', destreza: .93, de: 'risco' },
  doramas: { nombre: 'Doramas', coche: 'malpais', otro: 'tabaiba', pintura: 'marea', rol: 'cierre', destreza: .94, de: 'bajamar' },
  tino: { nombre: 'Tino', coche: 'jameo', otro: 'malpais', pintura: 'brasa', rol: 'cierre', destreza: .95, de: 'picon' },
  nira: { nombre: 'Nira', coche: 'alisio', otro: 'mencey', pintura: 'salitre', rol: 'estela', destreza: .97, de: 'alisios' },
  ubay: { nombre: 'Ubay', coche: 'perenquen', otro: 'tabaiba', pintura: 'laurel', rol: 'baquiano', destreza: .95, de: 'brezo' },
  arminda: { nombre: 'Arminda', coche: 'guirre', otro: 'alisio', pintura: 'basalto', rol: 'cierre', destreza: .97, de: 'cero' },
};
export const ROLES = {
  estela: { nombre: 'Rompevientos', texto: 'Se te pone delante y te abre el aire' },
  cierre: { nombre: 'Cierrapuertas', texto: 'Frena a los rivales que vienen detrás' },
  baquiano: { nombre: 'Baquiano', texto: 'Conoce los atajos: cogerlos te llena el turbo' },
};
const TODOS = ['perenquen', 'guirre', 'cernicalo', 'tabaiba', 'mencey', 'jameo', 'malpais', 'alisio'];
export const PULSO = { cada: .22, plazo: 3 };

export const nueva = (semilla = 7) => ({ v: 2, hechas: {}, mias: [], caras: [], rendidas: [], pulso: null, pruebas: 0, victorias: 0, racha: 0, atajos: [], aliado: 'guaci', coche: INICIAL, semilla, bolsa: nuevaBolsa() });
// Lo guardado puede venir de otra versión o estar a medias: se queda solo lo que se entiende
export function revisar(g) {
  const e = nueva(); if (!g || g.v !== 2) return e; /* las partidas de antes de las seis ciudades empiezan de cero */ const num = (v, d = 0) => Number.isFinite(v) ? v : d;
  if (g.hechas && typeof g.hechas === 'object') for (const id in PRUEBAS) { const v = num(g.hechas[id]); if (v >= 1 && v <= 3) e.hechas[id] = Math.floor(v); }
  e.rendidas = Object.keys(BANDAS).filter(b => g.rendidas?.includes?.(b)); e.mias = Object.keys(ZONAS_MAPA).filter(z => g.mias?.includes?.(z) || e.rendidas.includes(ZONAS_MAPA[z].banda)); 
  e.caras = Object.keys(BANDAS).filter(b => e.rendidas.includes(b) || g.caras?.includes?.(b)); if (terminada(e) && g.hechas) for (const id of [...Object.keys(FINALES), 'vuelta']) if (g.hechas[id]) e.hechas[id] = 1;
  // Cada territorio tuyo cuenta con sus tres pruebas
  for (const Z of Object.values(ZONAS_MAPA)) { const z = Z.pruebas[0].zona, faltan = e.mias.includes(z) ? PIDE - ganadas(e, z) : 0; Z.pruebas.filter(q => !e.hechas[q.id]).slice(0, Math.max(0, faltan)).forEach(q => { e.hechas[q.id] = 1; }); if (!e.mias.includes(z) && ganadas(e, z) >= PIDE) e.mias.push(z); }

  if (g.pulso && e.mias.includes(g.pulso.zona) && !e.rendidas.includes(ZONAS_MAPA[g.pulso.zona].banda)) e.pulso = { zona: g.pulso.zona, queda: Math.max(1, num(g.pulso.queda, 1)) };
  e.atajos = hallados(g.atajos); e.pruebas = num(g.pruebas); e.victorias = num(g.victorias); e.semilla = num(g.semilla, 7); e.racha = Math.max(-9, Math.min(30, Math.trunc(num(g.racha)))); if (aliadosDe(e).includes(g.aliado)) e.aliado = g.aliado; e.bolsa = revisarBolsa(g.bolsa, { zonas: e.mias.length, coches: [...e.rendidas.map(b => BANDAS[b].coche), ...(g.coche === 'guirre' || g.coche === 'perenquen' || g.coche === 'tabaiba' && e.mias.length >= 3 ? [g.coche] : [])] }); if (cochesDe(e).includes(g.coche)) e.coche = g.coche; return e;
}
export const ganadas = (e, z) => ZONAS_MAPA[z].pruebas.filter(q => e.hechas[q.id]).length;
/** La primera prueba de un territorio que aún no has ganado */
export const porGanar = (e, z) => (ZONAS_MAPA[z].pruebas.find(q => !e.hechas[q.id]) || ZONAS_MAPA[z].pruebas[0]).id;
export const zonasDe = b => Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b);
export const dueno = (e, z) => e.mias.includes(z) ? 'tu' : ZONAS_MAPA[z].banda;
export const aliadosDe = e => Object.keys(ALIADOS).filter(a => !ALIADOS[a].de || e.rendidas.includes(ALIADOS[a].de));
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

// Nadie repite coche en la parrilla: si el suyo está cogido, sale con otro
const reparto = e => { const usados = new Set([e.coche]); return (...l) => { const k = [...l, ...TODOS].find(q => !usados.has(q)); usados.add(k); return k; }; };
// La última carrera: dos vueltas a los tres circuitos enlazados, con la calima encima, los dos solos. brio: cuánto más anda su coche que uno mejorado al máximo
// Lo que se queda cada cual cuando pierdes. Al rendir a su banda, lo recuperas: { mejora } para el coche que lleves, { dinero } o { coche } con todo lo suyo
export const SE_QUEDA = {
  yaiza: { que: 'tus ruedas', mejora: 'gomas' }, doramas: { que: 'tu dinero', dinero: 5000 }, tino: { que: 'tu motor', mejora: 'motor' },
  ubay: { que: 'tu turbo', mejora: 'turbo' }, nira: { que: 'tu Alisio', coche: 'alisio' }, arminda: { que: 'tu volante', mejora: 'direccion' },
};
/** Devuelve lo que se quedó el jefe de una banda la primera noche: { que, txt } */
function devolver(e, b) {
  const S = SE_QUEDA[BANDAS[b].jefe.toLowerCase()], B = e.bolsa; if (S.coche) { B.mejoras[S.coche] = iguales(3); return { que: S.que, txt: 'está como lo dejaste: con todo al máximo' }; }
  if (S.dinero) { ganar(B, S.dinero); return { que: S.que, dinero: S.dinero }; } const n = nivel(B, e.coche, S.mejora); if (n >= NIVELES) { ganar(B, 3000); return { que: S.que, dinero: 3000 }; }
  (B.mejoras[e.coche] ||= {})[S.mejora] = n + 1; return { que: S.que, txt: `${MEJORAS[S.mejora].nombre} sube un nivel en tu ${COCHES[e.coche].nombre}` };
}
export const POLVO = { nombre: 'Polvo', color: '#e0b07a', coche: 'malpais', otro: 'alisio', pintura: 'jable', destreza: 1.10, brio: 1.12, arrojo: 1, firma: 'polvo' };
function laVuelta(e) {
  return { id: 'vuelta', zona: null, hora: 'calima', desde: null, banda: 'cero', modo: 'circuito', defensa: false, circuito: 'gran', vueltas: 2, bote: 25000, elenco: [{ ...POLVO, coche: reparto(e)(POLVO.coche, POLVO.otro), mejoras: iguales(3), implacable: true }], aliado: null, marcas: null, nombre: 'La Vuelta de Calima' };
}
// Lo que hay que correr: 'zona.número', una zona a secas (la defensa si la hay, o lo primero sin ganar), 'zona.d' para defenderla,
// 'cara:banda' y 'duelo:banda' (las dos partes de cada jefe), 'final.banda' (la zona final) o 'vuelta' (la última carrera, contra Polvo)
export function prueba(e, id) {
  if (id === 'vuelta') return laVuelta(e);
  const [clase, suya] = id.split(':'), jefazo = suya ? clase : null, final = FINALES[id], z = jefazo || final ? null : zonaDe(id), Z = z && ZONAS_MAPA[z], defensa = !!z && e.pulso?.zona === z && (id === z || id.endsWith('.d')); if (z) id = defensa ? z + '.d' : PRUEBAS[id] ? id : porGanar(e, z);
  const b = suya || final?.banda || Z.banda, B = BANDAS[b], [rc, vc, hc] = CARAS[b];
  const Q = jefazo === 'cara' ? { modo: 'circuito', circuito: rc, vueltas: vc, hora: hc } : jefazo ? { modo: 'duelo', circuito: B.duelo, hora: b === 'bajamar' ? 'lluvia' : 'noche' } : final || (defensa ? { ...Z.pruebas.find(q => q.modo === 'circuito') || Z.pruebas[0], modo: 'circuito', vueltas: 1, desde: null, hora: 'lluvia' } : PRUEBAS[id]), modo = Q.modo;
  const racha = apuro(e), nivel = (final ? 1.08 : Math.min(1.09, B.mano + zonasDe(b).filter(q => e.mias.includes(q)).length * .006 - (modo === 'radares' ? .14 : 0) + (defensa ? .012 : 0))) + racha, taller = final ? 3 : Math.min(3, B.taller + 1), brio = final ? 1.18 : B.brio, jefe = { nombre: B.jefe, coche: B.coche, destreza: Math.min(1.13, nivel + (jefazo || final ? B.temple : .008)), arrojo: .85, brio: brio + (jefazo ? .03 : 0), firma: B.jefe.toLowerCase(), pintura: B.pintura, mejoras: iguales(Math.min(3, taller + (jefazo ? 1 : 0))) };
  const gente = B.gente.map(([nombre, coche, arrojo], k) => ({ nombre, coche, destreza: nivel - .004 - k * .010, arrojo, brio, mejoras: iguales(final ? 3 : taller) })), conAliado = !jefazo && ['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(modo), A = ALIADOS[ALIADOS[e.aliado].de === b && final ? 'guaci' : e.aliado];
  // En un tropel sale la banda entera, con alguien más que han llamado para la ocasión
  const vecina = Object.keys(BANDAS)[(Object.keys(BANDAS).indexOf(b) + 1) % 6], refuerzo = { nombre: BANDAS[vecina].gente[0][0], coche: BANDAS[vecina].gente[0][1], destreza: nivel - .05, arrojo: .5, mejoras: iguales(taller ? taller - 1 : 0) };
  // En una caza huye la mejor mano de la banda; en la zona final, su jefe
  const dar = reparto(e), presa = final ? { ...jefe, destreza: 1.05, mejoras: iguales(3) } : { ...gente[0], destreza: nivel }, sale = modo === 'caza' ? [presa] : modo === 'duelo' || jefazo ? [jefe] : modo === 'tropel' ? [jefe, ...gente, refuerzo] : conAliado ? [jefe, ...gente].slice(0, 4) : [];
  // Con el coche de la lona recién sacado, las primeras pruebas perdonan más. Después, nadie espera
  const verde = final || jefazo ? 0 : Math.max(0, 1 - Object.keys(e.hechas).length / 2);
  const rendija = Math.max(0, Math.min(.35, (-(e.racha || 0) - 2) * .09)); /* a la tercera derrota seguida aprietan un poco menos, para que nadie se quede atascado */ const elenco = sale.map(q => ({ ...q, coche: dar(q.coche), calma: 1 - rendija, ...(verde ? { destreza: q.destreza - .02 * verde, calma: 1 - verde * .35 } : {}) })), aliado = conAliado ? { nombre: A.nombre, coche: dar(A.coche, A.otro), pintura: A.pintura, destreza: A.destreza + (final ? .02 : 0), arrojo: .6, rol: A.rol, mejoras: iguales(taller) } : null;
  return { id, zona: z, final: !!final, banda: b, modo, defensa, circuito: Q.circuito, hora: Q.hora ?? null, vueltas: Q.vueltas ?? (modo === 'duelo' ? ruta(Q.circuito).largos : null), desde: Q.desde ?? null, holgura: 1.065 + (.94 - B.nivel) * .94, bote: final ? 6000 : Math.round(B.bote * (jefazo ? 1 : .75)), elenco, aliado, marcas: z && !defensa ? marcas(id) : null, nombre: jefazo === 'cara' ? `Cara a cara con ${B.jefe}` : jefazo ? `El hilo de ${B.jefe}` : final ? `La prueba de ${B.jefe}` : defensa ? Z.nombre : Q.nombre };
}
// Medalla de una contrarreloj: 1 oro, 2 plata, 3 bronce, 0 nada. La prueba se gana con oro o plata
export const medalla = (P, valor) => { if (!P.marcas) return 0; const i = P.marcas.findIndex(m => valor <= m); return i + 1; };
export const superada = (P, puesto) => P.marcas ? puesto === 1 || puesto === 2 : puesto === 1;

// Encadenar victorias pone nerviosa a la isla: quien te espera sale más fuerte. Si pierdes varias seguidas, aflojan un poco
export const apuro = e => { const r = e.racha || 0; return r > 0 ? Math.min(.055, r * .009) : Math.max(-.02, r * .006); };
const suerte = e => { e.semilla = (e.semilla * 16807) % 2147483647; return e.semilla / 2147483647; };
/** Aplica el resultado de una prueba. puesto: 1 a n contando solo rivales (o la medalla). Devuelve lo ocurrido, para contarlo. */
export function resolver(e, P, { puesto, gana = superada(P, puesto) }) {
  const pasa = [], B = BANDAS[P.banda]; e.pruebas++; if (gana) e.victorias++; e.racha = gana ? Math.min(30, Math.max(0, e.racha || 0) + 1) : Math.max(-9, Math.min(0, e.racha || 0) - 1);
  if (P.id === 'vuelta') { if (gana) e.hechas.vuelta = 1; pasa.push({ tipo: 'vuelta', gana }); return pasa; }
  if (P.final) { if (gana) e.hechas[P.id] = 1; pasa.push({ tipo: 'jefe', banda: P.banda, gana, van: vencidos(e) }); if (gana && polvoListo(e) && !campeon(e)) pasa.push({ tipo: 'polvo' }); return pasa; }
  if (P.id.startsWith('cara:')) { if (gana && !e.caras.includes(P.banda)) e.caras.push(P.banda); pasa.push({ tipo: 'cara', banda: P.banda, gana }); }
  else if (P.modo === 'duelo') { if (e.rendidas.includes(P.banda)) return pasa; if (gana) { e.rendidas.push(P.banda); const suyo = B.coche, tenia = e.bolsa.coches.includes(suyo); if (!tenia) e.bolsa.coches.push(suyo); if (e.pulso && ZONAS_MAPA[e.pulso.zona].banda === P.banda) e.pulso = null; pasa.push({ tipo: 'rendida', banda: P.banda, coche: suyo, dinero: tenia ? ganar(e.bolsa, PRECIOS[suyo] / 2) : 0, aliado: Object.keys(ALIADOS).find(a => ALIADOS[a].de === P.banda), devuelve: devolver(e, P.banda) }); if (terminada(e)) pasa.push({ tipo: 'isla' }); } else pasa.push({ tipo: 'dueloPerdido', banda: P.banda }); }
  else if (P.defensa) { e.pulso = null; if (puesto && puesto <= 2) pasa.push({ tipo: 'defendida', zona: P.zona }); else pasa.push(perder(e, P.zona)); }
  else {
    const antes = ganadas(e, P.zona); if (gana) e.hechas[P.id] = Math.min(e.hechas[P.id] || 3, puesto); const ahora = ganadas(e, P.zona);
    if (!e.mias.includes(P.zona)) { pasa.push({ tipo: 'avance', zona: P.zona, antes, ahora }); if (ahora >= PIDE) { e.mias.push(P.zona); pasa.push({ tipo: 'tomada', zona: P.zona }); if (dueloListo(e, P.banda)) pasa.push({ tipo: 'reto', banda: P.banda }); } }
  }
  if (e.pulso && !P.defensa && --e.pulso.queda <= 0) { const z = e.pulso.zona; e.pulso = null; pasa.push(perder(e, z)); }
  if (!e.pulso && !P.defensa && P.zona && (e.rendidas.length || P.banda !== 'risco')) { /* mientras dura la guía del principio nadie quita nada */ const dis = e.mias.filter(z => z !== P.zona && !e.rendidas.includes(ZONAS_MAPA[z].banda)); if (dis.length && suerte(e) < PULSO.cada) { const z = dis[Math.floor(suerte(e) * dis.length)]; e.pulso = { zona: z, queda: PULSO.plazo }; pasa.push({ tipo: 'pulso', zona: z, banda: ZONAS_MAPA[z].banda }); } }
  return pasa;
}
// Perder un territorio borra pruebas ganadas hasta quedarse a una de recuperarlo
function perder(e, z) { e.mias = e.mias.filter(q => q !== z); for (const q of ZONAS_MAPA[z].pruebas) if (ganadas(e, z) >= PIDE) delete e.hechas[q.id]; return { tipo: 'perdida', zona: z, banda: ZONAS_MAPA[z].banda }; }
