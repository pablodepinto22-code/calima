// La conquista de la isla: bandas, zonas, influencia, pulsos y duelos. Solo reglas, sin pantalla.
// Cada prueba mueve la influencia de su zona. Con 100 la zona es tuya; con las tres de una banda, su jefe te reta al hilo.

import { BARRIOS, RUTAS } from './rutas.js';
import { INICIAL, iguales, PRECIOS, revisarBolsa, nuevaBolsa, ganar } from './economia.js';

// nivel: cómo conducen. taller: mejoras que llevan sus coches. bote: lo que se paga al ganarles
export const BANDAS = {
  alisios: { nombre: 'Los Alisios', jefe: 'Nira', plural: true, lema: 'El viento no pide paso', color: '#2fb4ff', coche: 'alisio', pintura: 'salitre', barrio: BARRIOS.torres, duelo: 'entera', nivel: .93, taller: 2, bote: 3600, gente: [['Echedey', 'jameo', .7], ['Sira', 'guirre', .6], ['Moneiba', 'mencey', .5], ['Beneharo', 'cernicalo', .4]] },
  bajamar: { nombre: 'Bajamar', jefe: 'Doramas', lema: 'Lo que baja, vuelve', color: '#ffd93b', coche: 'malpais', pintura: 'marea', barrio: BARRIOS.darsena, duelo: 'bocana', nivel: .872, taller: 0, bote: 1900, gente: [['Chaxi', 'tabaiba', .5], ['Rayco', 'perenquen', .8], ['Idaira', 'guirre', .5], ['Tanausú', 'mencey', .3]] },
  risco: { nombre: 'Risco Vivo', jefe: 'Yaiza', lema: 'Cuesta arriba se ve quién eres', color: '#ff4f93', coche: 'mencey', pintura: 'tajinaste', barrio: BARRIOS.riscos, duelo: 'mirador', nivel: .83, taller: 0, bote: 1200, gente: [['Aday', 'cernicalo', .7], ['Gara', 'perenquen', .6], ['Nauzet', 'jameo', .5], ['Fayna', 'tabaiba', .3]] },
  picon: { nombre: 'Picón', jefe: 'Tino', lema: 'Negro por fuera, fuego por dentro', color: '#ff8a1e', coche: 'jameo', pintura: 'brasa', barrio: BARRIOS.picon, duelo: 'cono', nivel: .90, taller: 1, bote: 2700, gente: [['Yeray', 'malpais', .8], ['Ayoze', 'tabaiba', .5], ['Cathaysa', 'alisio', .6], ['Zebenzui', 'perenquen', .4]] },
  brezo: { nombre: 'Brezo', jefe: 'Ubay', lema: 'La niebla no se aparta: se atraviesa', color: '#8fdc5a', coche: 'perenquen', pintura: 'laurel', barrio: BARRIOS.cumbre, duelo: 'acantilado', nivel: .885, taller: 1, bote: 2400, gente: [['Dácil', 'mencey', .6], ['Airam', 'cernicalo', .7], ['Iballa', 'jameo', .5], ['Guacimara', 'tabaiba', .4]] },
  cero: { nombre: 'Kilómetro Cero', jefe: 'Arminda', lema: 'Aquí se empieza a contar', color: '#b592ff', coche: 'guirre', pintura: 'basalto', barrio: BARRIOS.autopista, duelo: 'anillo', nivel: .94, taller: 2, bote: 4200, gente: [['Ancor', 'alisio', .8], ['Naira', 'malpais', .6], ['Bentejuí', 'mencey', .6], ['Teguise', 'jameo', .5]] },
};
// marcas: tiempos o puntos de oro, plata y bronce
export const ZONAS_MAPA = {
  cristal: { nombre: 'Paseo de Cristal', banda: 'alisios', circuito: 'cristal', modo: 'circuito', vueltas: 2 },
  obsidiana: { nombre: 'Plaza Obsidiana', banda: 'alisios', circuito: 'obsidiana', modo: 'eliminacion' },
  linea: { nombre: 'Línea Alta', banda: 'alisios', circuito: 'linea', modo: 'crono' },
  muelle: { nombre: 'Muelle Viejo', banda: 'bajamar', circuito: 'muelle', modo: 'circuito', vueltas: 2 },
  naves: { nombre: 'Las Naves', banda: 'bajamar', circuito: 'naves', modo: 'eliminacion' },
  bocana: { nombre: 'La Bocana', banda: 'bajamar', circuito: 'bocana', modo: 'crono' },
  flores: { nombre: 'Cuesta de las Flores', banda: 'risco', circuito: 'flores', modo: 'circuito', vueltas: 2 },
  mirador: { nombre: 'Mirador Alto', banda: 'risco', circuito: 'mirador', modo: 'derrape' },
  escaleras: { nombre: 'Las Escaleras', banda: 'risco', circuito: 'escaleras', modo: 'eliminacion' },
  colada: { nombre: 'Colada Negra', banda: 'picon', circuito: 'colada', modo: 'circuito', vueltas: 2 },
  cono: { nombre: 'Cono Norte', banda: 'picon', circuito: 'cono', modo: 'crono' },
  jable: { nombre: 'El Jable', banda: 'picon', circuito: 'jable', modo: 'eliminacion' },
  cumbre: { nombre: 'Subida a La Cumbre', banda: 'brezo', circuito: 'cumbre', modo: 'circuito', vueltas: 1 },
  pinar: { nombre: 'El Pinar', banda: 'brezo', circuito: 'pinar', modo: 'eliminacion' },
  costa: { nombre: 'Costa del Viento', banda: 'brezo', circuito: 'costa', modo: 'crono' },
  nudo: { nombre: 'Nudo Norte', banda: 'cero', circuito: 'nudo', modo: 'circuito', vueltas: 2 },
  volcan: { nombre: 'Las Coladas', banda: 'cero', circuito: 'volcan', modo: 'eliminacion' },
  aero: { nombre: 'El Aeródromo', banda: 'cero', circuito: 'aero', modo: 'crono' },
};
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
export const PULSO = { cada: .34, plazo: 2 };

export const nueva = (semilla = 7) => ({ v: 1, influencia: {}, mias: [], rendidas: [], pulso: null, pruebas: 0, victorias: 0, aliado: 'guaci', coche: INICIAL, semilla, bolsa: nuevaBolsa() });
// Lo guardado puede venir de otra versión o estar a medias: se queda solo lo que se entiende
export function revisar(g) {
  const e = nueva(); if (!g || g.v !== 1) return e; const num = (v, d = 0) => Number.isFinite(v) ? v : d;
  for (const z of Object.keys(ZONAS_MAPA)) { const v = num(g.influencia?.[z]); if (v > 0) e.influencia[z] = Math.min(100, v); }
  e.rendidas = Object.keys(BANDAS).filter(b => g.rendidas?.includes?.(b)); e.mias = Object.keys(ZONAS_MAPA).filter(z => g.mias?.includes?.(z) || e.rendidas.includes(ZONAS_MAPA[z].banda)); for (const z of e.mias) e.influencia[z] = 100;
  if (g.pulso && e.mias.includes(g.pulso.zona) && !e.rendidas.includes(ZONAS_MAPA[g.pulso.zona].banda)) e.pulso = { zona: g.pulso.zona, queda: Math.max(1, num(g.pulso.queda, 1)) };
  e.pruebas = num(g.pruebas); e.victorias = num(g.victorias); e.semilla = num(g.semilla, 7); if (aliadosDe(e).includes(g.aliado)) e.aliado = g.aliado; e.bolsa = revisarBolsa(g.bolsa, { zonas: e.mias.length, coches: [...e.rendidas.map(b => BANDAS[b].coche), ...(g.coche === 'guirre' || g.coche === 'perenquen' || g.coche === 'tabaiba' && e.mias.length >= 3 ? [g.coche] : [])] }); if (cochesDe(e).includes(g.coche)) e.coche = g.coche; return e;
}
export const zonasDe = b => Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b);
export const dueno = (e, z) => e.mias.includes(z) ? 'tu' : ZONAS_MAPA[z].banda;
export const aliadosDe = e => Object.keys(ALIADOS).filter(a => !ALIADOS[a].de || e.rendidas.includes(ALIADOS[a].de));
export const cochesDe = e => Object.keys(PRECIOS).filter(k => e.bolsa.coches.includes(k)); // los que has comprado o ganado
export const dueloListo = (e, b) => !e.rendidas.includes(b) && zonasDe(b).every(z => e.mias.includes(z));
export const terminada = e => e.rendidas.length === Object.keys(BANDAS).length;

const CRONO = { linea: [68, 73, 80], bocana: [85, 91, 100], cono: [96, 102, 112], costa: [147, 156, 170], aero: [106, 113, 124] }, DERRAPE = [16000, 9000, 4000];
export const marcas = z => { const Z = ZONAS_MAPA[z]; return Z.modo === 'crono' ? CRONO[Z.circuito] : Z.modo === 'derrape' ? DERRAPE : null; };

// La última carrera: la isla entera contra cuatro de los jefes, con tu compañero al lado
const FINAL = ['cero', 'alisios', 'picon', 'brezo', 'bajamar', 'risco'];
function laVuelta(e) {
  const A = ALIADOS[e.aliado], usados = new Set([e.coche]), dar = (...l) => { const k = [...l, ...TODOS].find(q => !usados.has(q)); usados.add(k); return k; };
  const elenco = FINAL.filter(b => BANDAS[b].jefe !== A.nombre).slice(0, 4).map((b, k) => ({ nombre: BANDAS[b].jefe, coche: dar(BANDAS[b].coche), destreza: .965 - k * .012, arrojo: .8, pintura: BANDAS[b].pintura, mejoras: iguales(2) }));
  return { id: 'vuelta', banda: 'cero', modo: 'circuito', defensa: false, circuito: 'anillo', vueltas: 1, bote: 9000, elenco, aliado: { nombre: A.nombre, coche: dar(A.coche, A.otro), pintura: A.pintura, destreza: A.destreza, arrojo: .6, rol: A.rol, mejoras: iguales(3) }, marcas: null, nombre: 'La Vuelta de Calima' };
}
// Lo que hay que correr: id de zona, 'duelo:banda' o 'vuelta'
export function prueba(e, id) {
  if (id === 'vuelta') return laVuelta(e);
  const duelo = id.startsWith('duelo:'), b = duelo ? id.slice(6) : ZONAS_MAPA[id].banda, B = BANDAS[b], Z = ZONAS_MAPA[id], defensa = !duelo && e.pulso?.zona === id, modo = duelo ? 'duelo' : defensa && (Z.modo === 'crono' || Z.modo === 'derrape') ? 'circuito' : Z.modo;
  const nivel = Math.min(1.01, B.nivel + e.mias.length * .004 + (defensa ? .012 : 0)), jefe = { nombre: B.jefe, coche: B.coche, destreza: Math.min(1.02, nivel + (duelo ? .015 : .01)), arrojo: .85, pintura: B.pintura, mejoras: iguales(Math.min(3, B.taller + (duelo ? 1 : 0))) };
  const gente = B.gente.map(([nombre, coche, arrojo], k) => ({ nombre, coche, destreza: nivel - .006 - k * .013, arrojo, mejoras: iguales(B.taller) })), A = ALIADOS[e.aliado], conAliado = modo === 'circuito' || modo === 'eliminacion';
  // Nadie repite coche en la parrilla: si el suyo está cogido, sale con otro
  const usados = new Set([e.coche]), dar = (...l) => { const k = [...l, ...TODOS].find(q => !usados.has(q)); usados.add(k); return k; };
  const elenco = (modo === 'duelo' ? [jefe] : conAliado ? [jefe, ...gente].slice(0, 4) : []).map(q => ({ ...q, coche: dar(q.coche) }));
  const aliado = conAliado ? { nombre: A.nombre, coche: dar(A.coche, A.otro), pintura: A.pintura, destreza: A.destreza, arrojo: .6, rol: A.rol, mejoras: iguales(B.taller) } : null;
  return { id, banda: b, modo, defensa, circuito: duelo ? B.duelo : Z.circuito, vueltas: duelo ? RUTAS[B.duelo].largos : defensa ? 1 : Z.vueltas, bote: B.bote, elenco, aliado, marcas: modo === 'crono' || modo === 'derrape' ? marcas(id) : null, nombre: duelo ? `El hilo de ${B.jefe}` : Z.nombre };
}
// Medalla de una contrarreloj o de una bajada: 1 oro, 2 plata, 3 bronce, 0 nada
export const medalla = (P, valor) => { if (!P.marcas) return 0; const i = P.marcas.findIndex(m => P.modo === 'crono' ? valor <= m : valor >= m); return i + 1; };

const PREMIO = [-10, 50, 30, 15];
const suerte = e => { e.semilla = (e.semilla * 16807) % 2147483647; return e.semilla / 2147483647; };
/** Aplica el resultado de una prueba. puesto: 1 a n contando solo rivales (o la medalla). Devuelve lo ocurrido, para contarlo. */
export function resolver(e, P, { puesto, gana = puesto === 1 }) {
  const pasa = [], B = BANDAS[P.banda]; e.pruebas++; if (gana) e.victorias++;
  if (P.id === 'vuelta') { pasa.push({ tipo: 'vuelta', gana }); return pasa; }
  if (P.modo === 'duelo') { if (e.rendidas.includes(P.banda)) return pasa; if (gana) { e.rendidas.push(P.banda); const suyo = B.coche, tenia = e.bolsa.coches.includes(suyo); if (!tenia) e.bolsa.coches.push(suyo); if (e.pulso && ZONAS_MAPA[e.pulso.zona].banda === P.banda) e.pulso = null; pasa.push({ tipo: 'rendida', banda: P.banda, coche: suyo, dinero: tenia ? ganar(e.bolsa, PRECIOS[suyo] / 2) : 0, aliado: Object.keys(ALIADOS).find(a => ALIADOS[a].de === P.banda) }); if (terminada(e)) pasa.push({ tipo: 'isla' }); } else pasa.push({ tipo: 'dueloPerdido', banda: P.banda }); }
  else if (P.defensa) { e.pulso = null; if (puesto && puesto <= 2) pasa.push({ tipo: 'defendida', zona: P.id }); else pasa.push(perder(e, P.id)); }
  else {
    const antes = e.influencia[P.id] || 0, d = PREMIO[puesto] ?? PREMIO[0];
    if (!e.mias.includes(P.id)) { const q = Math.max(0, Math.min(100, antes + d)); e.influencia[P.id] = q; pasa.push({ tipo: 'influencia', zona: P.id, antes, ahora: q }); if (q >= 100) { e.mias.push(P.id); pasa.push({ tipo: 'tomada', zona: P.id }); if (dueloListo(e, P.banda)) pasa.push({ tipo: 'reto', banda: P.banda }); } }
  }
  if (e.pulso && !P.defensa && --e.pulso.queda <= 0) { const z = e.pulso.zona; e.pulso = null; pasa.push(perder(e, z)); }
  if (!e.pulso && !P.defensa && P.modo !== 'duelo') { const dis = e.mias.filter(z => z !== P.id && !e.rendidas.includes(ZONAS_MAPA[z].banda)); if (dis.length && suerte(e) < PULSO.cada) { const z = dis[Math.floor(suerte(e) * dis.length)]; e.pulso = { zona: z, queda: PULSO.plazo }; pasa.push({ tipo: 'pulso', zona: z, banda: ZONAS_MAPA[z].banda }); } }
  return pasa;
}
function perder(e, z) { e.mias = e.mias.filter(q => q !== z); e.influencia[z] = 50; return { tipo: 'perdida', zona: z, banda: ZONAS_MAPA[z].banda }; }
