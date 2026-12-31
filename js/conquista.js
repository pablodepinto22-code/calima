// Nuevo sistema de campaña en mundo abierto: Respeto, Tu Propia Banda, 6 líderes de distrito,
// 48 secundarias con recompensas reales y el Campeonato de Calima (10 carreras en Ciudad Circuito). Solo reglas.
import { BARRIOS, ruta } from './rutas.js';
import { MARCAS } from './marcas.js';
import { hallados } from './atajos.js';
import { ganar, iguales, INICIAL, MEJORAS, mejorar, nivel, NIVELES, nota, nuevaBolsa, PRECIOS, revisarBolsa } from './economia.js';
import { elegir, parrilla, preparar, suelo, techo } from './niveles.js';
import { COCHES } from './fisica.js';
import { barajar, DE_PRUEBA, ESCALERA, PELDANOS } from './escalera.js';
import { apuntar, nuevasManias, revisarManias, sabe } from './manias.js';
import { recuperarTodo } from './apuestas.js';
import {
  bonusBanda, CAMPEONATO, colorBandaDe, nuevaBanda, nuevoCampeonato, proximaRonda, puntuarRonda,
  rangoDe, REQUISITO_LIDER, revisarBanda, revisarCampeonato, rondasHechas, tipoSecundaria,
} from './banda.js';

export {
  bonusBanda, CAMPEONATO, colorBandaDe, proximaRonda, rangoDe, REQUISITO_LIDER, rondasHechas, tipoSecundaria,
};

// Los 6 líderes de distrito (5 hombres + 1 mujer: Nira). Se retan en cualquier orden al alcanzar su Respeto.
export const BANDAS = {
  risco: { nombre: 'Risco Vivo', jefe: 'Mateo', lema: 'El que frena primero, paga', color: '#ff4f6d', coche: 'pardela', pintura: 'tajinaste', barrio: BARRIOS.riscos, duelo: 'mirador', nivel: .84, mano: .990, temple: .02, suelo: 12, bote: 1400, respeto: REQUISITO_LIDER.risco },
  bajamar: { nombre: 'Bajamar', jefe: 'Doramas', lema: 'Aquí se aguanta el golpe sin llorar', color: '#ffd93b', coche: 'malpais', pintura: 'marea', barrio: BARRIOS.darsena, duelo: 'bocana', nivel: .875, mano: 1.010, temple: .02, suelo: 22, bote: 2100, respeto: REQUISITO_LIDER.bajamar },
  brezo: { nombre: 'Brezo', jefe: 'Ubay', lema: 'La niebla no perdona al que duda', color: '#8fdc5a', coche: 'perenquen', pintura: 'laurel', barrio: BARRIOS.brezal, duelo: 'acantilado', nivel: .89, mano: 1.028, temple: .04, suelo: 32, bote: 2600, respeto: REQUISITO_LIDER.brezo },
  picon: { nombre: 'Picón', jefe: 'Tino', lema: 'Hierro caliente y gas a fondo', color: '#ff8a1e', coche: 'cardon', pintura: 'brasa', barrio: BARRIOS.picon, duelo: 'cono', nivel: .905, mano: 1.050, temple: .09, techo: 1.15, suelo: 42, bote: 3100, respeto: REQUISITO_LIDER.picon },
  alisios: { nombre: 'Los Alisios', jefe: 'Nira', plural: true, lema: 'El crono no entiende de excusas', color: '#2fb4ff', coche: 'alisio', pintura: 'salitre', barrio: BARRIOS.torres, duelo: 'nudo', nivel: .93, mano: 1.068, temple: .045, suelo: 54, bote: 3800, respeto: REQUISITO_LIDER.alisios },
  cero: { nombre: 'Kilómetro Cero', jefe: 'Bruno', lema: 'Si vuelves a la parrilla, pásame antes', color: '#b592ff', coche: 'garoe', pintura: 'basalto', barrio: BARRIOS.hangares, duelo: 'llanura', nivel: .945, mano: 1.088, temple: .07, techo: 1.14, suelo: 72, bote: 4500, respeto: REQUISITO_LIDER.cero },
};

const CON_VUELTAS = { circuito: true };
const zona = (nombre, banda, ...L) => ({ nombre, banda, pruebas: L.map(([modo, circuito, hora, n]) => ({ modo, circuito, hora, vueltas: CON_VUELTAS[modo] ? n : undefined, desde: CON_VUELTAS[modo] ? null : n ?? null })) });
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

/** El Campeonato de Calima en Ciudad Circuito: 10 carreras distintas y las más exigentes del juego */
export const FINALISIMA = {
  nombre: 'Campeonato de Calima',
  color: '#ff5a4f',
  pruebas: CAMPEONATO.map(q => ({ ...q, rutaNombre: ruta(q.circuito).nombre })),
};
const FINALES = Object.fromEntries(FINALISIMA.pruebas.map(q => [q.id, q]));
const CARAS = { risco: ['tejados', 2, 'noche'], bajamar: ['faro', 2, 'noche'], brezo: ['pinar', 1, 'bruma'], picon: ['fragua', 2, 'noche'], alisios: ['linea', 2, 'lluvia'], cero: ['radar', 2, 'noche'] };

export const PIDE = 3, SUYOS = 2;
for (const [z, Z] of Object.entries(ZONAS_MAPA)) Z.pruebas.forEach((q, k) => { q.id = `${z}.${k + 1}`; q.zona = z; q.nombre = ruta(q.circuito).nombre; });
export const PRUEBAS = Object.fromEntries(Object.values(ZONAS_MAPA).flatMap(Z => Z.pruebas.map(q => [q.id, q])));
export const zonaDe = id => id.split('.')[0], tenienteDe = z => ESCALERA[z].teniente, mandaDe = z => ESCALERA[z].teniente.prueba;

let reparte = 0;
export function ponerRonda(n) {
  if (reparte === n) return;
  reparte = n;
  barajar(n);
  for (const q of Object.values(PRUEBAS)) { q.quien = DE_PRUEBA[q.id].id; q.manda = DE_PRUEBA[q.id].manda; }
  for (const [b, B] of Object.entries(BANDAS)) B.tenientes = Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b).map(tenienteDe);
}
ponerRonda(1);
export const RONDAS = 5;

export const VARGAS = { nombre: 'Vargas', color: '#ff3548', coche: 'timanfaya', pintura: 'noche', destreza: 1.155, arrojo: 1, firma: 'vargas' };
export const POLVO = { nombre: 'Polvo', color: '#e0b07a', coche: 'timanfaya', pintura: 'jable', destreza: 1.13, arrojo: .9, firma: 'polvo' };

export const ALIADOS = {
  polvo: { nombre: 'Polvo', coche: 'cernicalo', otro: 'perenquen', pintura: 'jable', rol: 'baquiano', destreza: .92 },
  guaci: { nombre: 'Guaci', coche: 'cernicalo', otro: 'perenquen', pintura: 'retama', rol: 'baquiano', destreza: .90 },
  mateo: { nombre: 'Mateo', coche: 'pardela', otro: 'jameo', pintura: 'tajinaste', rol: 'estela', destreza: .94, de: 'risco' },
  doramas: { nombre: 'Doramas', coche: 'malpais', otro: 'tabaiba', pintura: 'marea', rol: 'cierre', destreza: .95, de: 'bajamar' },
  tino: { nombre: 'Tino', coche: 'cardon', otro: 'malpais', pintura: 'brasa', rol: 'cierre', destreza: .96, de: 'picon' },
  nira: { nombre: 'Nira', coche: 'alisio', otro: 'mencey', pintura: 'salitre', rol: 'estela', destreza: .97, de: 'alisios' },
  ubay: { nombre: 'Ubay', coche: 'perenquen', otro: 'tabaiba', pintura: 'laurel', rol: 'baquiano', destreza: .96, de: 'brezo' },
  bruno: { nombre: 'Bruno', coche: 'garoe', otro: 'guirre', pintura: 'basalto', rol: 'cierre', destreza: .98, de: 'cero' },
};

export const ROLES = {
  estela: { nombre: 'Rompevientos', texto: 'Se te pone delante y te abre el aire' },
  cierre: { nombre: 'Cierrapuertas', texto: 'Frena a los rivales que vienen detrás' },
  baquiano: { nombre: 'Baquiano', texto: 'Conoce los atajos: cogerlos te llena el turbo' },
  ariete: { nombre: 'Abrepuertas', texto: 'Se lanza a por quien llevas delante y te abre hueco' },
  manitas: { nombre: 'Manitas', texto: 'Te endereza la chapa en marcha y te pasa turbo' },
};

const TALENTO = { aday: 'baquiano', gara: 'estela', nauzet: 'estela', rayco: 'cierre', chaxi: 'ariete', idaira: 'manitas', airam: 'baquiano', dacil: 'manitas', iballa: 'estela', yeray: 'ariete', cathaysa: 'cierre', ayoze: 'manitas', echedey: 'cierre', sira: 'estela', moneiba: 'baquiano', naira: 'ariete', ancor: 'cierre', bentejui: 'estela' };
const DE_OFICIO = { mecanico: 'manitas', vigia: 'baquiano', maton: 'ariete' };

/** La ficha de quien corre contigo: Polvo, un miembro fichado de tu banda o un líder vencido */
export function socio(id, e = null) {
  if (ALIADOS[id]) return ALIADOS[id];
  const Q = PELDANOS[id];
  if (!Q) return ALIADOS.polvo;
  const B = BANDAS[ZONAS_MAPA[Q.casa].banda];
  const miembro = e?.banda?.miembros?.find(m => m.id === id);
  const nivelM = miembro ? miembro.nivel : 1;
  const pintura = miembro && e ? colorBandaDe(e).pintura : B.pintura;
  return {
    nombre: Q.nombre,
    apodo: Q.apodo,
    coche: Q.coche,
    otro: Q.coche === 'mencey' ? 'jameo' : 'mencey',
    pintura,
    rol: TALENTO[id] || DE_OFICIO[Q.oficio] || 'estela',
    destreza: Math.min(.99, .90 + (B.nivel - .84) * .55 + (nivelM - 1) * .016),
    zona: Q.zona,
    nivel: nivelM,
    miembro: !!miembro,
    teniente: true,
  };
}

export const PULSO = { cada: .22, plazo: 3 }, VENTAJA = 26;

export const nueva = (semilla = 7) => ({
  v: 3,
  respeto: 0,
  banda: nuevaBanda(),
  campeonato: nuevoCampeonato(),
  hechas: {},
  mias: [],
  caras: [],
  rendidas: [],
  pulso: null,
  tratos: {},
  pruebas: 0,
  victorias: 0,
  racha: 0,
  atajos: [],
  aliado: 'polvo',
  coche: INICIAL,
  va: null,
  semilla,
  ronda: 1,
  manias: nuevasManias(),
  bolsa: nuevaBolsa(),
});

export function revisar(g) {
  const num = (v, d = 0) => Number.isFinite(v) ? v : d;
  const e = nueva();
  if (!g || (g.v !== 2 && g.v !== 3)) return e;
  e.ronda = Math.max(1, Math.min(99, Math.trunc(num(g.ronda, 1))));
  ponerRonda(e.ronda);
  e.respeto = Math.max(0, Math.trunc(num(g.respeto, 0)));
  e.banda = revisarBanda(g.banda);
  e.campeonato = revisarCampeonato(g.campeonato);
  e.manias = revisarManias(g.manias, Object.keys(BANDAS));
  if (g.hechas && typeof g.hechas === 'object') {
    for (const id in PRUEBAS) {
      const v = num(g.hechas[id]);
      if (v >= 1 && v <= 3) e.hechas[id] = Math.floor(v);
    }
  }
  const rSet = new Set(Array.isArray(g.rendidas) ? g.rendidas.filter(b => BANDAS[b]) : []);
  e.rendidas = [...rSet];
  const mSet = new Set(Array.isArray(g.mias) ? g.mias.filter(z => ZONAS_MAPA[z]) : []);
  for (const b of e.rendidas) for (const z of zonasDe(b)) mSet.add(z);
  e.mias = [...mSet];
  const cSet = new Set([...(Array.isArray(g.caras) ? g.caras.filter(b => BANDAS[b]) : []), ...e.rendidas]);
  e.caras = [...cSet];
  if (terminada(e) && g.hechas) {
    for (const id of [...Object.keys(FINALES), 'vuelta']) if (g.hechas[id]) e.hechas[id] = 1;
  }
  if (g.tratos && typeof g.tratos === 'object') {
    for (const z of e.mias) if (TRATOS[g.tratos[z]]) e.tratos[z] = g.tratos[z];
  }
  // Migración suave de v2 -> v3: convertir progreso anterior en Respeto equivalente
  if (g.v === 2 && !e.respeto) {
    e.respeto = Object.keys(e.hechas).length * 45 + e.rendidas.length * 140;
  }
  e.atajos = hallados(g.atajos);
  e.pruebas = num(g.pruebas);
  e.victorias = num(g.victorias);
  e.semilla = num(g.semilla, 7);
  e.racha = Math.max(-9, Math.min(30, Math.trunc(num(g.racha))));
  const disp = aliadosDe(e);
  e.aliado = disp.includes(g.aliado) ? g.aliado : (e.banda.miembros[0]?.id || 'polvo');
  e.banda.activo = e.aliado;
  e.bolsa = revisarBolsa(g.bolsa, {
    zonas: Math.max(e.mias.length, Math.floor(e.respeto / 80)),
    coches: [...e.rendidas.map(b => BANDAS[b].coche), ...(g.coche === 'guirre' || g.coche === 'perenquen' || g.coche === 'tabaiba' && e.respeto >= 180 ? [g.coche] : [])],
  });
  if (cochesDe(e).includes(g.coche)) e.coche = g.coche;
  e.va = PRUEBAS[g.va] || FINALES[g.va] || /^(cara|duelo):/.test(g.va) && BANDAS[g.va.split(':')[1]] ? g.va : null;
  return e;
}

export const caidos = (e, z) => ZONAS_MAPA[z].pruebas.filter(q => !q.manda && e.hechas[q.id]).length;
export const sale = (e, z) => caidos(e, z) >= SUYOS;
export const ganadas = (e, z) => Math.min(SUYOS, caidos(e, z)) + (e.hechas[mandaDe(z)] ? 1 : 0);
/** En el nuevo mundo abierto todas las carreras callejeras están disponibles desde el minuto 1 */
export const abierta = () => true;
export const porGanar = (e, z) => {
  const L = ZONAS_MAPA[z].pruebas;
  return (L.find(q => !e.hechas[q.id]) || L[0]).id;
};

const ORDEN = Object.keys(BANDAS).sort((a, b) => BANDAS[a].respeto - BANDAS[b].respeto);
export const liderListo = (e, b) => !e.rendidas.includes(b) && ((e.respeto || 0) >= BANDAS[b].respeto || zonasDe(b).every(z => e.mias.includes(z)));
export const dueloListo = (e, b) => liderListo(e, b);
export const retoDe = (e, b) => (e.caras.includes(b) ? 'duelo:' : 'cara:') + b;
export const terminada = e => e.rendidas.length === Object.keys(BANDAS).length;
export const vencidos = e => rondasHechas(e);
export const polvoListo = e => terminada(e) && rondasHechas(e) >= CAMPEONATO.length - 1;
export const campeon = e => !!(e.hechas['camp.10'] || e.campeonato?.rondas?.['camp.10']?.gana || e.hechas.vuelta);

export function bandaEnCurso(e) {
  return ORDEN.find(b => !e.rendidas.includes(b)) || null;
}

/** Siguiente objetivo principal recomendado según tu Respeto y los líderes pendientes */
export function proxima(e) {
  if (terminada(e)) return proximaRonda(e).id;
  // Si algún líder ya acepta tu desafío por Respeto, proponlo primero
  const listo = ORDEN.find(b => dueloListo(e, b));
  if (listo) return retoDe(e, listo);
  // Si aún falta Respeto, propone la siguiente secundaria sin ganar (priorizando piques de respeto / fichaje)
  const pendientesSec = Object.keys(PRUEBAS).filter(id => tipoSecundaria(id) && !e.hechas[id]);
  if (pendientesSec.length) {
    const sigBanda = bandaEnCurso(e);
    const misma = pendientesSec.find(id => ZONAS_MAPA[zonaDe(id)].banda === sigBanda);
    return misma || pendientesSec[0];
  }
  return 'flores.1';
}

export const oficiosEnPie = () => [];
export const TRATOS = { perdon: { nombre: 'Perdonar' }, cobro: { nombre: 'Cobrar' } };
export const cobro = z => Math.round(BANDAS[ZONAS_MAPA[z].banda].bote * 1.3 / 10) * 10;
export function tratar(e, z, que) { if (!e.mias.includes(z) || e.tratos[z] || !TRATOS[que]) return 0; e.tratos[z] = que; return que === 'cobro' ? ganar(e.bolsa, cobro(z)) : 0; }
export const perdonados = (e, b = null) => Object.keys(e.tratos).filter(z => e.tratos[z] === 'perdon' && (!b || ZONAS_MAPA[z].banda === b)).length;
export const cobrados = e => Object.keys(e.tratos).filter(z => e.tratos[z] === 'cobro').length;
export const zonasDe = b => Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b);
export const dueno = (e, z) => e.rendidas.includes(ZONAS_MAPA[z].banda) || e.mias.includes(z) ? 'tu' : ZONAS_MAPA[z].banda;

/** Quienes pueden correr contigo: Polvo, todos los pilotos fichados en tu banda y los líderes que has derrotado */
export const aliadosDe = e => [
  'polvo',
  ...(e.banda?.miembros?.map(m => m.id) || []),
  ...Object.keys(ALIADOS).filter(a => ALIADOS[a].de && e.rendidas.includes(ALIADOS[a].de)),
];
export const cochesDe = e => Object.keys(PRECIOS).filter(k => e.bolsa.coches.includes(k));
export const repetida = (e, P) => !P.defensa && (P.id.startsWith('cara:') ? e.caras.includes(P.banda) : !!(e.hechas[P.id] || e.campeonato?.rondas?.[P.id]));
export const marcas = id => MARCAS[id] || null;

export const tuNivel = e => nota(mejorar(COCHES[e.coche], e.bolsa.mejoras[e.coche]));
export function nivelRival(tuyo, piso, k, deja = 0) {
  const exceso = Math.max(0, tuyo - piso);
  return Math.min(100, piso + exceso * k - Math.min(deja, exceso * .15));
}
const nivelEn = (e, piso, k, deja) => nivelRival(tuNivel(e), piso, k, deja);
const reparto = e => {
  const usados = parrilla(e.coche);
  return (q, nivel, suyo = false) => {
    if (suyo && !usados.has(q.coche) && techo(q.coche) > nivel - 4) {
      usados.set(q.coche, 1);
      nivel = Math.max(nivel, suelo(q.coche));
      return { coche: q.coche, mejoras: preparar(q.coche, nivel) };
    }
    const coche = elegir(q.coche, nivel, usados, q.nombre);
    return { coche, mejoras: preparar(coche, nivel) };
  };
};

// Recompensas materiales al vencer a cada uno de los 6 líderes
export const SE_QUEDA = {
  mateo: { que: 'neumáticos de competición', mejora: 'gomas' },
  doramas: { que: 'el fondo del puerto', dinero: 5000 },
  tino: { que: 'un bloque preparado', mejora: 'motor' },
  ubay: { que: 'su turbocompresor de montaña', mejora: 'turbo' },
  nira: { que: 'su Alisio preparado', coche: 'alisio' },
  bruno: { que: 'telemetría de Ciudad Circuito', mejora: 'direccion' },
};

function devolver(e, b) {
  const S = SE_QUEDA[BANDAS[b].jefe.toLowerCase()], B = e.bolsa;
  if (!S || e.ronda > 1) return null;
  if (S.coche) { B.mejoras[S.coche] = iguales(NIVELES); return { que: S.que, txt: 'pasa a tu garaje preparado al máximo' }; }
  if (S.dinero) { ganar(B, S.dinero); return { que: S.que, dinero: S.dinero }; }
  const n = nivel(B, e.coche, S.mejora);
  if (n >= NIVELES) { ganar(B, 3000); return { que: S.que, dinero: 3000 }; }
  (B.mejoras[e.coche] ||= {})[S.mejora] = n + 1;
  return { que: S.que, txt: `${MEJORAS[S.mejora].nombre} sube un nivel en tu ${COCHES[e.coche].nombre}` };
}

const dureza = e => Math.min(RONDAS, e.ronda) * .014 - .014;
const deMas = e => Math.min(3, e.ronda - 1) * 8;

/** Genera cualquiera de las 10 pruebas del Campeonato de Calima en Ciudad Circuito */
function rondaCampeonato(e, R) {
  const dar = reparto(e), tuyo = tuNivel(e), piso = Math.max(82, tuyo + 2), d = dureza(e);
  const vargas = { ...VARGAS, destreza: R.destreza + d, mejoras: preparar(VARGAS.coche, Math.max(88, piso)), implacable: true };
  const jefes = Object.values(BANDAS).map((B, k) => ({
    nombre: B.jefe,
    ...dar({ nombre: B.jefe, coche: B.coche }, Math.min(100, piso - k), true),
    pintura: B.pintura,
    destreza: Math.max(1.11, R.destreza - .006 - k * .004) + d,
    arrojo: .92,
    firma: B.jefe.toLowerCase(),
  }));
  const A = socio(e.aliado, e), B2 = bonusBanda(e);
  const conAliado = ['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(R.modo) && !R.contraVargas;
  const aliado = conAliado || R.equipoPuntos ? {
    nombre: A.nombre,
    ...dar(A, Math.min(100, piso)),
    pintura: A.pintura,
    destreza: Math.min(1.06, A.destreza + B2.destrezaExtra + .03),
    arrojo: .72,
    rol: A.rol,
  } : null;

  let elenco = [];
  if (R.modo === 'crono') elenco = [];
  else if (R.modo === 'duelo') elenco = [vargas];
  else if (R.id === 'camp.10') elenco = [vargas, ...jefes.slice(0, 4)];
  else if (R.modo === 'tropel') elenco = [vargas, ...jefes.slice(0, 5)];
  else elenco = [vargas, ...jefes.slice(0, aliado ? 3 : 4)];

  return {
    id: R.id,
    zona: null,
    tuyo,
    rivales: elenco.length ? Math.max(0, ...elenco.map(q => nota(mejorar(COCHES[q.coche], q.mejoras)))) : tuyo,
    ronda: e.ronda,
    rondaCamp: R.ronda,
    avance: 1,
    aprendido: [],
    socio: aliado ? e.aliado : null,
    quien: R.contraVargas ? 'vargas' : BANDAS[R.banda].jefe.toLowerCase(),
    manda: false,
    cerrada: false,
    oficios: [],
    final: true,
    campeonato: true,
    equipoPuntos: !!R.equipoPuntos,
    contraVargas: !!R.contraVargas,
    banda: R.banda,
    modo: R.modo,
    defensa: false,
    circuito: R.circuito,
    hora: R.hora,
    vueltas: R.vueltas ?? (R.modo === 'duelo' ? ruta(R.circuito).largos : null),
    desde: R.desde ?? null,
    holgura: 1.02,
    bote: Math.round(R.bote * (1 + (Math.min(RONDAS, e.ronda) - 1) * .35)),
    elenco,
    aliado,
    marcas: R.modo === 'crono' ? (marcas('salitre') || [106, 114, 124]) : null,
    nombre: `Ronda ${R.ronda}/10 · ${R.nombre}`,
  };
}

function laVuelta(e) { return rondaCampeonato(e, CAMPEONATO[9]); }

export const PRIMERA_PRUEBA = 'flores.1', BLANDA = .046;
export const estreno = (e, id) => id === PRIMERA_PRUEBA && e.ronda === 1 && e.coche === INICIAL && !Object.keys(e.hechas).length;
export const avance = e => {
  const porRespeto = Math.max(0, ((e.respeto || 0) - 40) / 1460);
  const porLideres = (e.rendidas?.length || 0) / Object.keys(BANDAS).length;
  const porZonas = Math.max(0, (e.mias?.length || 0) - 1) / (Object.keys(ZONAS_MAPA).length - 1);
  return Math.max(0, Math.min(1, Math.max(porRespeto, porLideres, porZonas))) ** .8;
};

export function prueba(e, id) {
  if (id === 'vuelta') return laVuelta(e);
  if (FINALES[id]) return rondaCampeonato(e, FINALES[id]);
  const [clase, suya] = id.split(':'), jefazo = suya ? clase : null;
  const z = jefazo ? null : zonaDe(id), Z = z && ZONAS_MAPA[z];
  if (z) id = PRUEBAS[id] ? id : porGanar(e, z);
  const b = suya || Z.banda, B = BANDAS[b], [rc, vc, hc] = CARAS[b];
  const Q = jefazo === 'cara' ? { modo: 'circuito', circuito: rc, vueltas: vc, hora: hc } : jefazo ? { modo: 'duelo', circuito: B.duelo, hora: b === 'bajamar' ? 'lluvia' : 'noche' } : PRUEBAS[id];
  const modo = Q.modo;
  const sec = z ? tipoSecundaria(id) : null;
  const racha = apuro(e), pone = z ? DE_PRUEBA[id] : null;
  const a = avance(e);
  const nivel = Math.min(1.12, B.mano + Math.max(0, 1.11 - B.mano) * a * .45 - (modo === 'radares' ? .035 : 0)) + racha + dureza(e);
  const piso = B.suelo + deMas(e), tropa = nivelEn(e, piso, .96, 2), capaz = Math.min(100, nivelEn(e, piso, 1) + 2);
  const jefe = { nombre: B.jefe, coche: B.coche, destreza: jefazo ? Math.min(1.133, 1.048 + (B.nivel - .84) * .42 + a * .045 + racha + dureza(e)) : Math.min(1.126, nivel + .012), arrojo: .88, firma: B.jefe.toLowerCase(), pintura: B.pintura, trae: capaz, suyo: true };

  const enPie = z ? ESCALERA[z].suyos.filter(q => q !== pone) : [];
  const fuera = zonasDe(b).filter(q => q !== z).flatMap(q => ESCALERA[q].suyos);
  const banda = [...enPie, ...fuera];
  const ficha = (q, k) => ({ nombre: q.nombre, coche: q.coche, destreza: nivel - .004 - k * .008, arrojo: q.arrojo, trae: tropa - k * .6 });
  const gente = banda.slice(0, 5).map(ficha);
  const cabeza = pone && { ...ficha(pone, 0), destreza: Math.min(1.126, nivel + .014), arrojo: Math.max(.75, pone.arrojo), pintura: B.pintura, trae: tropa };
  const conAliado = !jefazo && ['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(modo);
  const suya2 = socio(e.aliado, e), B2 = bonusBanda(e);
  const contra = elegidos(gente, cabeza).includes(suya2.nombre);
  const A = contra ? ALIADOS.polvo : suya2;
  const aprendido = modo === 'duelo' ? [] : sabe(e.manias, b);
  const vecina = Object.keys(BANDAS)[(Object.keys(BANDAS).indexOf(b) + 1) % 6];
  const REF = ESCALERA[zonasDe(vecina)[0]].suyos[0];
  const refuerzo = { nombre: REF.nombre, coche: REF.coche, destreza: nivel - .04, arrojo: .5, trae: tropa - 4 };
  const dar = reparto(e), presa = { ...cabeza, destreza: nivel - .05 }, uno = cabeza || jefe;
  const sale = modo === 'caza' ? [presa] : modo === 'duelo' || jefazo ? [jefe] : modo === 'tropel' ? [uno, ...gente.slice(0, 4), refuerzo] : conAliado ? [uno, ...gente].slice(0, 4) : [];
  const verde = jefazo ? 0 : Math.max(0, 1 - Object.keys(e.hechas).length / 3);
  const parejos = estreno(e, id), de = (q, n, s) => parejos ? { coche: INICIAL, mejoras: preparar(INICIAL, 0) } : dar(q, n, s);
  const elenco = sale.map((q, k) => ({
    ...q,
    ...de(q, q.trae, q.suyo),
    ...(aprendido.length && k < 3 ? { aprendido } : {}),
    ...(verde ? { destreza: q.destreza - (parejos ? BLANDA : .06) * verde, calma: 1 - verde * .35 } : {}),
  }));
  const aliado = conAliado ? { nombre: A.nombre, ...de(A, capaz), pintura: A.pintura, destreza: Math.min(1.06, A.destreza + B2.destrezaExtra), arrojo: .65, rol: A.rol } : null;
  const multBote = sec ? sec.bonoDinero : 1;

  return {
    id,
    zona: z,
    tuyo: tuNivel(e),
    rivales: Math.max(0, ...elenco.map(q => nota(mejorar(COCHES[q.coche], q.mejoras)))),
    ronda: e.ronda,
    avance: a,
    aprendido,
    socio: aliado ? (contra ? 'polvo' : e.aliado) : null,
    quien: pone?.id || B.jefe.toLowerCase(),
    manda: !!pone?.manda,
    cerrada: false,
    oficios: [],
    final: false,
    secundaria: sec,
    principal: !!jefazo,
    banda: b,
    modo,
    defensa: false,
    circuito: Q.circuito,
    hora: Q.hora ?? null,
    vueltas: Q.vueltas ?? (modo === 'duelo' ? ruta(Q.circuito).largos : null),
    desde: Q.desde ?? null,
    holgura: (1.065 + (.94 - B.nivel) * .94) * (1 - .02 - .10 * a),
    bote: Math.round(B.bote * (jefazo ? 1.15 : .80) * multBote * (1 + (Math.min(RONDAS, e.ronda) - 1) * .35)),
    elenco,
    aliado,
    marcas: z ? marcas(id) : null,
    nombre: jefazo === 'cara' ? `Prueba de ${B.jefe}` : jefazo ? `Duelo contra ${B.jefe}` : Q.nombre,
  };
}

export const medalla = (P, valor) => { if (!P.marcas) return 0; const i = P.marcas.findIndex(m => valor <= m); return i + 1; };
export const superada = (P, puesto) => P.marcas ? puesto === 1 || puesto === 2 : puesto === 1;
const elegidos = (gente, cabeza) => [cabeza, ...gente].filter(Boolean).map(q => q.nombre);
export const observar = (e, b, visto) => visto && b ? apuntar(e.manias, b, visto) : [];

export function otraRonda(e) {
  if (!campeon(e)) return false;
  recuperarTodo(e.bolsa);
  const { bolsa, atajos, semilla, coche, ronda, pruebas, victorias, banda } = e;
  Object.assign(e, nueva(semilla), { bolsa, atajos, coche, pruebas, victorias, banda, ronda: ronda + 1 });
  ponerRonda(e.ronda);
  return true;
}

export const apuro = e => Math.min(.035, Math.max(0, e.racha || 0) * .006);

export function resolver(e, P, { puesto, gana = superada(P, puesto), puestoAliado = 0 }) {
  if (!P.defensa && P.id !== 'vuelta' && !P.final) e.va = P.id;
  const pasa = [], B = BANDAS[P.banda], B2 = bonusBanda(e);
  const rangoAntes = rangoDe(e);
  e.pruebas++;
  if (gana) e.victorias++;
  e.racha = gana ? Math.min(30, Math.max(0, e.racha || 0) + 1) : Math.max(-9, Math.min(0, e.racha || 0) - 1);

  // Actualizar estadísticas del miembro activo de tu banda
  if (P.socio && e.banda?.miembros?.length) {
    const m = e.banda.miembros.find(q => q.id === P.socio);
    if (m) { m.carreras++; if (gana) m.victorias++; e.banda.carrerasBanda++; }
  }

  // Campeonato de 10 carreras en Ciudad Circuito
  if (P.campeonato || P.id === 'vuelta') {
    const rid = P.id === 'vuelta' ? 'camp.10' : P.id;
    const pts = puntuarRonda(e, rid, puesto || (gana ? 1 : 4), gana, puestoAliado);
    if (gana) e.hechas[rid] = 1;
    if (rid === 'camp.10' && gana) e.hechas.vuelta = 1;
    const sumaRespeto = Math.round((gana ? 120 : 40) * B2.multRespeto);
    e.respeto = (e.respeto || 0) + sumaRespeto;
    pasa.push({ tipo: 'campeonato', ronda: P.rondaCamp || 10, gana, pts: pts?.pts || 0, total: pts?.total || 0, van: rondasHechas(e), respeto: sumaRespeto });
    if (rid === 'camp.10' && gana) {
      const suyo = !e.bolsa.coches.includes(VARGAS.coche) ? VARGAS.coche : null;
      if (suyo) e.bolsa.coches.push(suyo);
      pasa.push({ tipo: 'vuelta', gana: true, coche: suyo });
    }
    return pasa;
  }

  // Prueba previa y duelo contra líder de distrito
  if (P.id.startsWith('cara:')) {
    if (gana) {
      if (!e.caras.includes(P.banda)) e.caras.push(P.banda);
      const r = Math.round(95 * B2.multRespeto);
      e.respeto = (e.respeto || 0) + r;
      pasa.push({ tipo: 'respeto', gana: r });
    }
    pasa.push({ tipo: 'cara', banda: P.banda, gana });
  } else if (P.modo === 'duelo') {
    if (e.rendidas.includes(P.banda)) return pasa;
    if (gana) {
      e.rendidas.push(P.banda);
      for (const z of zonasDe(P.banda)) if (!e.mias.includes(z)) e.mias.push(z);
      const r = Math.round(160 * B2.multRespeto);
      e.respeto = (e.respeto || 0) + r;
      const suyo = B.coche, tenia = e.bolsa.coches.includes(suyo);
      if (!tenia) e.bolsa.coches.push(suyo);
      pasa.push({ tipo: 'respeto', gana: r });
      pasa.push({
        tipo: 'rendida',
        banda: P.banda,
        coche: suyo,
        dinero: tenia ? ganar(e.bolsa, PRECIOS[suyo] / 2) : 0,
        aliado: Object.keys(ALIADOS).find(a => ALIADOS[a].de === P.banda),
        devuelve: devolver(e, P.banda),
      });
      if (terminada(e)) pasa.push({ tipo: 'isla' });
    } else {
      pasa.push({ tipo: 'dueloPerdido', banda: P.banda });
    }
  } else {
    // Carrera secundaria abierta en la isla
    const primeraVez = !e.hechas[P.id];
    const sec = tipoSecundaria(P.id);
    if (gana) e.hechas[P.id] = Math.min(e.hechas[P.id] || 3, puesto || 1);
    const baseR = gana ? (sec ? sec.respeto : 45) : 12;
    const ganR = Math.round((primeraVez ? baseR : Math.round(baseR * .35)) * B2.multRespeto);
    e.respeto = (e.respeto || 0) + ganR;
    pasa.push({ tipo: 'respeto', gana: ganR });

    if (gana && primeraVez && sec?.id === 'taller') {
      e.banda.contratos = Math.min(12, (e.banda.contratos || 0) + 1);
      pasa.push({ tipo: 'contrato', descuento: Math.round(bonusBanda(e).descuentoTaller * 100) });
    }
    if (gana && primeraVez && sec?.id === 'velocidad') {
      e.banda.vales = (e.banda.vales || 0) + 1;
      pasa.push({ tipo: 'vale', vales: e.banda.vales });
    }
    // Al ganar una prueba de fichaje (o la primera vez contra cualquier piloto callejero), puedes ficharlo
    if (gana && P.quien && PELDANOS[P.quien] && !e.banda?.miembros?.some(m => m.id === P.quien) && (sec?.id === 'fichaje' || primeraVez)) {
      pasa.push({ tipo: 'fichable', quien: P.quien });
    }
  }

  // Avisar si subiste de Rango de Respeto o si se acaba de abrir algún líder nuevo
  const rangoAhora = rangoDe(e);
  if (rangoAhora.id !== rangoAntes.id) {
    pasa.push({ tipo: 'rango', rango: rangoAhora });
  }
  const nuevosLideres = ORDEN.filter(b => liderListo(e, b) && !e.caras.includes(b) && (e.respeto - (pasa.find(x => x.tipo === 'respeto')?.gana || 0)) < BANDAS[b].respeto);
  for (const b of nuevosLideres) pasa.push({ tipo: 'liderAbierto', banda: b });

  return pasa;
}
