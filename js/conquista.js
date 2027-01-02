// Motor de campaña de Rebufo: Ranking dinámico de 100 corredores por Respeto (sin territorios),
// 6 bandas con pirámides de 4 pisos (3 por piso + jefe), Tu Propia Banda de 4 pisos
// y la Temporada Profesional de 10 carreras por puntos en Ciudad Circuito. Solo reglas.
import { apoyo } from './caso.js';
import { abre, cumplir, esReto, guionReto, HITOS, mover, prima, talonDe } from './puestos.js';
import { abiertas, abierto, ALISIO, alivio, A_MEDIAS, acompana, avanzar, CAP_FINAL, capituloDe, enHistoria, nuevoCamino, oficioGuaci, PASOS, pasoDe, pasoDeId, piezasDe, revisarCamino, secundaria, secundariaDe } from './camino.js';
import { nuevaCalle, revisarCalle } from './calle.js';
import { DESAFIO } from './desafios.js';
import { avanzarMisiones } from './misiones.js';
import { BARRIOS, ruta } from './rutas.js';
import { MARCAS } from './marcas.js';
import { hallados } from './atajos.js';
import { ganar, iguales, INICIAL, ganarLegendaria, MEJORAS, mejorar, montaje, nivel, NIVELES, nota, nuevaBolsa, PRECIOS, revisarBolsa } from './economia.js';
import { elegir, parrilla, preparar, suelo, techo } from './niveles.js';
import { COCHES } from './fisica.js';
import { barajar, DE_PRUEBA, ESCALERA, PELDANOS } from './escalera.js';
import { apuntar, nuevasManias, revisarManias, sabe } from './manias.js';
import { recuperarTodo } from './apuestas.js';
import {
  BANDAS_META, BANDAS_ORDEN, categoriaDe, CORREDOR_DE, CORREDORES, DIVISIONES_ASCENSO, esProfesional,
  estadoAscenso, ganadosEnPiso, JEFES_IDS, nombreRango, nuevoRanking, piramideBanda,
  pisoDesbloqueadoPorPiramide, puedeRetar as puedeRetarLibre, puestoJugador, revisarRanking, rivalesDisponibles,
  siglaRango, siguienteRivalAuto, simularJornadaRanking, tablaRanking, TOP_BLOQUEADO, TOP_PRO,
  TOTAL_RANKING, VARGAS_RANK,
} from './ranking.js';
import {
  bonusBanda, CAMPEONATO, colorBandaDe, esReclutable, ganaTemporada, nuevaBanda, nuevoCampeonato,
  pilotosTemporada, proximaRonda, puntuarRonda, rangoDe, reiniciarTemporada, REQUISITO_LIDER,
  revisarBanda, revisarCampeonato, rondasHechas, temporadaCompleta, tipoSecundaria,
} from './banda.js';

export {
  BANDAS_META, BANDAS_ORDEN, bonusBanda, CAMPEONATO, categoriaDe, colorBandaDe, CORREDOR_DE, CORREDORES,
  DIVISIONES_ASCENSO, esProfesional, esReclutable, estadoAscenso, ganadosEnPiso, ganaTemporada,
  JEFES_IDS, nombreRango, piramideBanda, pisoDesbloqueadoPorPiramide, proximaRonda,
  puestoJugador, rangoDe, reiniciarTemporada, REQUISITO_LIDER, rivalesDisponibles, rondasHechas,
  siglaRango, siguienteRivalAuto, tablaRanking, temporadaCompleta, tipoSecundaria, TOP_BLOQUEADO,
  TOP_PRO, TOTAL_RANKING,
};

// Las 6 bandas de Calima (sin posesión de territorios: cada una es una pirámide de 4 pisos con jefe en el Top 7)
export const BANDAS = {
  risco: { nombre: BANDAS_META.risco.nombre, jefe: 'Mateo', lema: BANDAS_META.risco.lema, color: BANDAS_META.risco.color, coche: BANDAS_META.risco.coche, pintura: BANDAS_META.risco.pintura, barrio: BARRIOS.riscos, duelo: 'mirador', nivel: .88, mano: 1.04, temple: .02, suelo: 76, bote: BANDAS_META.risco.bote, respeto: BANDAS_META.risco.respetoBase },
  bajamar: { nombre: BANDAS_META.bajamar.nombre, jefe: 'Doramas', lema: BANDAS_META.bajamar.lema, color: BANDAS_META.bajamar.color, coche: BANDAS_META.bajamar.coche, pintura: BANDAS_META.bajamar.pintura, barrio: BARRIOS.darsena, duelo: 'bocana', nivel: .90, mano: 1.06, temple: .02, suelo: 80, bote: BANDAS_META.bajamar.bote, respeto: BANDAS_META.bajamar.respetoBase },
  brezo: { nombre: BANDAS_META.brezo.nombre, jefe: 'Ubay', lema: BANDAS_META.brezo.lema, color: BANDAS_META.brezo.color, coche: BANDAS_META.brezo.coche, pintura: BANDAS_META.brezo.pintura, barrio: BARRIOS.brezal, duelo: 'acantilado', nivel: .91, mano: 1.08, temple: .04, suelo: 83, bote: BANDAS_META.brezo.bote, respeto: BANDAS_META.brezo.respetoBase },
  picon: { nombre: BANDAS_META.picon.nombre, jefe: 'Tino', lema: BANDAS_META.picon.lema, color: BANDAS_META.picon.color, coche: BANDAS_META.picon.coche, pintura: BANDAS_META.picon.pintura, barrio: BARRIOS.picon, duelo: 'cono', nivel: .93, mano: 1.10, temple: .09, techo: 1.15, suelo: 89, bote: BANDAS_META.picon.bote, respeto: BANDAS_META.picon.respetoBase },
  alisios: { nombre: BANDAS_META.alisios.nombre, jefe: 'Nira', plural: true, lema: BANDAS_META.alisios.lema, color: BANDAS_META.alisios.color, coche: BANDAS_META.alisios.coche, pintura: BANDAS_META.alisios.pintura, barrio: BARRIOS.torres, duelo: 'nudo', nivel: .92, mano: 1.09, temple: .045, suelo: 86, bote: BANDAS_META.alisios.bote, respeto: BANDAS_META.alisios.respetoBase },
  cero: { nombre: BANDAS_META.cero.nombre, jefe: 'Bruno', lema: BANDAS_META.cero.lema, color: BANDAS_META.cero.color, coche: BANDAS_META.cero.coche, pintura: BANDAS_META.cero.pintura, barrio: BARRIOS.hangares, duelo: 'llanura', nivel: .95, mano: 1.12, temple: .07, techo: 1.15, suelo: 92, bote: BANDAS_META.cero.bote, respeto: BANDAS_META.cero.respetoBase },
};

const CON_VUELTAS = { circuito: true };
const zona = (nombre, banda, ...L) => ({ nombre, banda, pruebas: L.map(([modo, circuito, hora, n]) => ({ modo, circuito, hora, vueltas: CON_VUELTAS[modo] ? n : undefined, desde: CON_VUELTAS[modo] ? null : n ?? null })) });
// Catálogo de tramos/circuitos por sector de la isla (solo trazados y compatibilidad, ya no hay conquista de territorios)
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

/** Temporada Profesional de Ciudad Circuito: 10 carreras distintas por puntos */
export const FINALISIMA = {
  nombre: 'Temporada Ciudad Circuito',
  color: '#ff5a4f',
  pruebas: CAMPEONATO.map(q => ({ ...q, rutaNombre: ruta(q.circuito).nombre })),
};
const FINALES = Object.fromEntries(FINALISIMA.pruebas.map(q => [q.id, q]));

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

export const VARGAS = { nombre: 'Vargas', color: '#ff3548', coche: VARGAS_RANK.coche, pintura: VARGAS_RANK.pintura, destreza: VARGAS_RANK.destreza, arrojo: 1, firma: 'vargas', corredorId: 'vargas' };
export const POLVO = { nombre: 'Polvo', color: '#e0b07a', coche: 'timanfaya', pintura: 'jable', destreza: 1.13, arrojo: .9, firma: 'polvo' };

export const ALIADOS = {
  polvo: { nombre: 'Polvo', coche: 'cernicalo', otro: 'perenquen', pintura: 'jable', rol: 'baquiano', destreza: .93 },
  guaci: { nombre: 'Guaci', coche: 'cernicalo', otro: 'perenquen', pintura: 'retama', rol: 'baquiano', destreza: .91 },
  mateo: { nombre: 'Mateo', coche: BANDAS_META.risco.coche, otro: 'jameo', pintura: BANDAS_META.risco.pintura, rol: 'estela', destreza: 1.02, de: 'risco' },
  doramas: { nombre: 'Doramas', coche: BANDAS_META.bajamar.coche, otro: 'tabaiba', pintura: BANDAS_META.bajamar.pintura, rol: 'cierre', destreza: 1.03, de: 'bajamar' },
  tino: { nombre: 'Tino', coche: BANDAS_META.picon.coche, otro: 'malpais', pintura: BANDAS_META.picon.pintura, rol: 'cierre', destreza: 1.05, de: 'picon' },
  nira: { nombre: 'Nira', coche: BANDAS_META.alisios.coche, otro: 'mencey', pintura: BANDAS_META.alisios.pintura, rol: 'estela', destreza: 1.04, de: 'alisios' },
  ubay: { nombre: 'Ubay', coche: BANDAS_META.brezo.coche, otro: 'tabaiba', pintura: BANDAS_META.brezo.pintura, rol: 'baquiano', destreza: 1.04, de: 'brezo' },
  bruno: { nombre: 'Bruno', coche: BANDAS_META.cero.coche, otro: 'guirre', pintura: BANDAS_META.cero.pintura, rol: 'cierre', destreza: 1.06, de: 'cero' },
};

export const ROLES = {
  estela: { nombre: 'Rompevientos', texto: 'Se te pone delante y te abre el aire' },
  cierre: { nombre: 'Cierrapuertas', texto: 'Frena a los rivales que vienen detrás' },
  baquiano: { nombre: 'Baquiano', texto: 'Conoce los atajos: cogerlos te llena el turbo' },
  ariete: { nombre: 'Abrepuertas', texto: 'Se lanza a por quien llevas delante y te abre hueco' },
  manitas: { nombre: 'Manitas', texto: 'Te endereza la chapa en marcha y te pasa turbo' },
};

/** Ficha del compañero que corre contigo: Polvo o cualquiera de los 100 corredores del Ranking fichado en tu banda */
export function socio(id, e = null) {
  if (ALIADOS[id]) return ALIADOS[id];
  const C = CORREDOR_DE[id];
  if (C) {
    const miembro = e?.banda?.miembros?.find(m => m.id === id);
    const nivelM = miembro ? miembro.nivel : 1;
    const pisoM = miembro ? miembro.piso : 1;
    const pintura = miembro && e ? colorBandaDe(e).pintura : C.pintura;
    return {
      nombre: C.nombre,
      apodo: C.apodo,
      coche: C.coche,
      otro: C.coche === 'mencey' ? 'jameo' : 'mencey',
      pintura,
      rol: C.rol || 'estela',
      destreza: Math.min(1.09, Math.max(.90, C.destreza - .02) + (nivelM - 1) * .016 + (pisoM - 1) * .01),
      nivel: nivelM,
      piso: pisoM,
      miembro: !!miembro,
    };
  }
  const Q = PELDANOS[id];
  if (!Q) return ALIADOS.polvo;
  const B = BANDAS[ZONAS_MAPA[Q.casa].banda];
  return {
    nombre: Q.nombre,
    apodo: Q.apodo,
    coche: Q.coche,
    otro: Q.coche === 'mencey' ? 'jameo' : 'mencey',
    pintura: B.pintura,
    rol: 'estela',
    destreza: .92,
    nivel: 1,
    miembro: false,
  };
}

export const PULSO = { cada: .22, plazo: 3 }, VENTAJA = 26;

export const nueva = (semilla = 7) => ({
  v: 4,
  respeto: 0,
  ranking: nuevoRanking(),
  modoGuia: 'auto', // 'auto' (guía automática) | 'manual' (elegir rival desde el menú)
  objetivoManual: null, // 'rival:<id>' o 'camp.<n>' elegido manualmente
  campeonTemporada: false,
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
  calle: nuevaCalle(),
  camino: nuevoCamino(),
});

export function revisar(g) {
  const num = (v, d = 0) => Number.isFinite(v) ? v : d;
  const e = nueva();
  if (!g || ![2, 3, 4].includes(g.v)) return e;
  e.ronda = Math.max(1, Math.min(99, Math.trunc(num(g.ronda, 1))));
  ponerRonda(e.ronda);
  e.respeto = Math.max(0, Math.trunc(num(g.respeto, 0)));
  e.ranking = revisarRanking(g.ranking); const sinHitos = !Array.isArray(g.ranking?.hitos); // partidas de antes de los premios por puesto: los tramos ya pasados no se cobran ahora de golpe
  e.modoGuia = g.modoGuia === 'manual' ? 'manual' : 'auto';
  e.campeonTemporada = g.campeonTemporada === true || !!g.hechas?.vuelta;
  e.banda = revisarBanda(g.banda);
  e.campeonato = revisarCampeonato(g.campeonato);
  e.manias = revisarManias(g.manias, Object.keys(BANDAS));
  if (g.hechas && typeof g.hechas === 'object') {
    for (const id in PRUEBAS) {
      const v = num(g.hechas[id]);
      if (v >= 1 && v <= 3) e.hechas[id] = Math.floor(v);
    }
    for (const id of [...Object.keys(FINALES), 'vuelta']) {
      if (g.hechas[id]) e.hechas[id] = 1;
    }
  }
  const rSet = new Set(Array.isArray(g.rendidas) ? g.rendidas.filter(b => BANDAS[b]) : []);
  e.rendidas = [...rSet];
  const mSet = new Set(Array.isArray(g.mias) ? g.mias.filter(z => ZONAS_MAPA[z]) : []);
  e.mias = [...mSet];
  const cSet = new Set([...(Array.isArray(g.caras) ? g.caras.filter(b => BANDAS[b]) : []), ...e.rendidas]);
  e.caras = [...cSet];
  if (g.tratos && typeof g.tratos === 'object') {
    for (const z of e.mias) if (TRATOS[g.tratos[z]]) e.tratos[z] = g.tratos[z];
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
    zonas: Math.max(e.mias.length, Math.floor(e.respeto / 100)),
    coches: [...e.rendidas.flatMap(b => [BANDAS[b].coche, pasoDeId(retoDe(e, b))?.coche]), ...(e.rendidas.includes('cero') ? [ALISIO] : []), ...(e.campeonTemporada ? [VARGAS.coche] : [])],
  });
  e.calle = revisarCalle(g.calle, Object.keys(DESAFIO));
  e.camino = revisarCamino(g.camino, e.pruebas > 0);
  if (cochesDe(e).includes(g.coche)) e.coche = g.coche;
  const esValida = id => typeof id === 'string' && (
    (id.startsWith('rival:') && !!CORREDOR_DE[id.slice(6)])
    || !!FINALES[id]
    || !!pasoDeId(id)
    || !!PRUEBAS[id]
    || (/^(cara|duelo):/.test(id) && !!BANDAS[id.split(':')[1]])
  );
  e.objetivoManual = esValida(g.objetivoManual) ? g.objetivoManual : null;
  e.va = esValida(g.va) ? g.va : null;
  if (sinHitos) e.ranking.hitos = HITOS.filter(H => puestoJugador(e) <= H.puesto).map(H => H.puesto);
  return e;
}

export const caidos = (e, z) => ZONAS_MAPA[z].pruebas.filter(q => !q.manda && e.hechas[q.id]).length;
export const sale = (e, z) => caidos(e, z) >= SUYOS;
export const ganadas = (e, z) => Math.min(SUYOS, caidos(e, z)) + (e.hechas[mandaDe(z)] ? 1 : 0);
export const abierta = () => true;
export const porGanar = (e, z) => {
  const L = ZONAS_MAPA[z].pruebas;
  return (L.find(q => !e.hechas[q.id]) || L[0]).id;
};

/** Jefe de banda disponible por pirámide (3/3 del Piso 3) o por ser Top 10 Profesional */
export const dueloListo = (e, b) => {
  const B = BANDAS_META[b];
  if (!B || e.rendidas.includes(b)) return false;
  return puedeRetar(e, B.jefeId).ok;
};
export const retoDe = (e, b) => 'rival:' + BANDAS_META[b].jefeId;
/** Ciudad Circuito se abre en el último capítulo. Sin historia, en cuanto entras en el Top 10 del Ranking */
export const terminada = e => enHistoria(e) ? pasoDe(e).cap === CAP_FINAL : e.camino?.n === PASOS.length && e.ronda === 1 || esProfesional(e);
/** A quién se puede retar: en la historia, a quien toca, a los tres de encima de ti y a quien ya has ganado */
export function puedeRetar(e, id, tabla = null) {
  if (!enHistoria(e)) return puedeRetarLibre(e, id, tabla);
  const q = abiertas(e).find(p => p.id === 'rival:' + id); if (q) return { ok: true, tipo: 'igual', motivo: q.txt, bonoRespeto: 1 };
  if (esReto(e, id)) return { ok: true, tipo: 'igual', motivo: talonDe(e)?.id === id ? 'Si ganas, deja de perseguirte y cobras un premio. Si pierdes, bajas 3 puestos.' : 'Si ganas, te quedas con su puesto. Si pierdes, bajas 3.', bonoRespeto: 1 };
  if (e.ranking.vencidos[id]) return { ok: true, tipo: 'inferior', motivo: 'Ya le has ganado. Puedes repetir por dinero.', bonoRespeto: 0 };
  return { ok: false, tipo: 'bloqueado', motivo: 'Todavía no. Gana antes a los tres que tienes justo encima.', bonoRespeto: 0 };
}
export const vencidos = e => rondasHechas(e);
export const polvoListo = e => terminada(e) && rondasHechas(e) >= CAMPEONATO.length - 1;
/** Solo eres campeón al terminar la Temporada Profesional de 10 rondas por delante de Vargas */
export const campeon = e => !!(e.campeonTemporada || ganaTemporada(e));

/** Próximo objetivo activo según Modo Automático o selección Manual del jugador */
export function proxima(e) {
  if (enHistoria(e)) { const q = pasoDe(e), corre = p => p.tipo === 'carrera' || p.tipo === 'final'; return (corre(q) ? q : abiertas(e).find(corre) || PASOS.slice(PASOS.indexOf(q)).find(corre)).id; }
  if (e.modoGuia === 'manual' && e.objetivoManual) {
    const id = e.objetivoManual;
    if (id.startsWith('camp.') && terminada(e)) return id;
    if (id.startsWith('rival:') && puedeRetar(e, id.slice(6)).ok) return id;
  }
  if (terminada(e) && !campeon(e)) return proximaRonda(e).id;
  return 'rival:' + siguienteRivalAuto(e, tuNivel(e));
}

export const oficiosEnPie = () => [];
export const TRATOS = { perdon: { nombre: 'Perdonar' }, cobro: { nombre: 'Cobrar' } };
export const cobro = z => Math.round(BANDAS[ZONAS_MAPA[z].banda].bote * 1.3 / 10) * 10;
export function tratar(e, z, que) { if (!e.mias.includes(z) || e.tratos[z] || !TRATOS[que]) return 0; e.tratos[z] = que; return que === 'cobro' ? ganar(e.bolsa, cobro(z)) : 0; }
export const perdonados = (e, b = null) => Object.keys(e.tratos).filter(z => e.tratos[z] === 'perdon' && (!b || ZONAS_MAPA[z].banda === b)).length;
export const cobrados = e => Object.keys(e.tratos).filter(z => e.tratos[z] === 'cobro').length;
export const zonasDe = b => Object.keys(ZONAS_MAPA).filter(z => ZONAS_MAPA[z].banda === b);
export const dueno = () => 'tu';

/** Compañeros disponibles: Polvo + todos los pilotos fichados en tu banda de 4 pisos */
export const aliadosDe = e => [
  'polvo', 'guaci',
  ...(e.banda?.miembros?.map(m => m.id) || []),
];
export const cochesDe = e => Object.keys(PRECIOS).filter(k => e.bolsa.coches.includes(k));
export const repetida = (e, P) => {
  if (P.defensa) return false;
  if (P.rivalId) return (e.ranking?.vencidos?.[P.rivalId] || 0) > 0;
  return !!(e.hechas[P.id] || e.campeonato?.rondas?.[P.id]);
};
export const marcas = id => MARCAS[id] || null;

export const tuNivel = e => nota(mejorar(COCHES[e.coche], montaje(e.bolsa, e.coche)));
export function nivelRival(tuyo, piso, k, deja = 0) {
  const exceso = Math.max(0, tuyo - piso);
  return Math.min(100, piso + exceso * k - Math.min(deja, exceso * .15));
}
const reparto = e => {
  const usados = parrilla(e.coche);
  return (q, nivel, suyo = false) => {
    if (suyo && !usados.has(q.coche) && techo(q.coche) >= nivel - 4) {
      usados.set(q.coche, 1);
      const nReal = Math.max(suelo(q.coche), Math.min(techo(q.coche), nivel));
      return { coche: q.coche, mejoras: preparar(q.coche, nReal) };
    }
    const coche = elegir(q.coche, nivel, usados, q.nombre);
    return { coche, mejoras: preparar(coche, nivel) };
  };
};

// Recompensas materiales al vencer a cada uno de los 6 jefes del Top 7
export const SE_QUEDA = {
  mateo: { que: 'neumáticos de competición', mejora: 'gomas' },
  doramas: { que: 'el fondo del puerto', dinero: 6000 },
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
  if (n >= NIVELES) { ganar(B, 3500); return { que: S.que, dinero: 3500 }; }
  (B.mejoras[e.coche] ||= {})[S.mejora] = n + 1;
  return { que: S.que, txt: `${MEJORAS[S.mejora].nombre} sube un nivel en tu ${COCHES[e.coche].nombre}` };
}

const dureza = e => Math.min(RONDAS, e.ronda) * .014 - .014;
const deMas = e => Math.min(3, e.ronda - 1) * 6;
export const apuro = e => Math.min(.032, Math.max(0, e.racha || 0) * .005);

export const avance = e => {
  const p = puestoJugador(e);
  return Math.max(0, Math.min(1, (TOTAL_RANKING + 1 - p) / (TOTAL_RANKING - 5))) ** .85;
};

/** Genera una carrera contra cualquier corredor del Ranking de 100 (con su coche real y nivel exacto de categoría) */
export function pruebaRival(e, rivalId, extra = null) {
  const R = CORREDOR_DE[rivalId];
  if (!R || R.esVargas) return rondaCampeonato(e, CAMPEONATO[9]);
  const tabla = tablaRanking(e);
  const fila = tabla.find(f => f.id === rivalId) || { ...R, puesto: R.puestoBase };
  const abre = !extra && abiertas(e).some(p => p.id === 'rival:' + R.id), reto = !extra && !abre && esReto(e, R.id);
  // En la historia manda el guion: el nivel, la destreza y el premio de cada paso están en camino.js, y el pelotón va con ellos
  const H = e.ronda === 1 && !e.camino?.libre && (extra?.guion || !extra && (reto ? guionReto(e, R) : pasoDeId('rival:' + R.id))) || null, guion = H?.nivel ? H : null;
  const dar = reparto(e), tuyo = tuNivel(e), d = dureza(e), racha = apuro(e), a = avance(e);
  const B2 = bonusBanda(e);
  const pid = extra?.id || ('rival:' + R.id);
  const modo = extra?.modo || R.modo;
  const circuito = extra?.circuito || R.circuito;
  const hora = extra?.hora || R.hora || 'noche';
  const vueltas = extra ? (extra.vueltas ?? (modo === 'duelo' ? ruta(circuito).largos : null)) : (R.vueltas ?? (modo === 'duelo' ? ruta(circuito).largos : null));
  const desde = extra ? (extra.desde ?? null) : (R.desde ?? null);
  const bandaMeta = R.banda ? BANDAS[R.banda] : null;
  const nivelObjetivo = guion ? guion.nivel : Math.min(100, R.nivelCoche + deMas(e));
  const primero = !extra && (enHistoria(e) ? !e.camino.n && pid === PASOS[0].id : estreno(e, pid));

  const cocheDe = (q, lvl, suyo = true) => primero
    ? { coche: INICIAL, mejoras: iguales(0) }
    : dar(q, lvl, suyo);

  const baseDestreza = Math.min(1.16, (guion ? guion.destreza + d - alivio(e) : R.destreza + d + racha)) - (modo === 'caza' ? .07 : 0);
  const principal = {
    nombre: R.nombre,
    corredorId: R.id,
    ...cocheDe({ nombre: R.nombre, coche: guion?.coche || R.coche }, nivelObjetivo, !guion || !!guion.coche),
    pintura: R.pintura,
    ...(guion?.doble ? { nombre: guion.doble.nombre, corredorId: guion.doble.id, pintura: guion.doble.pintura, ...cocheDe({ nombre: guion.doble.nombre, coche: guion.doble.coche }, nivelObjetivo, true) } : {}),
    destreza: primero ? (H?.destreza ?? R.destreza) - alivio(e) : baseDestreza,
    arrojo: R.arrojo,
    ...(R.piso === 4 ? { firma: R.id, implacable: true } : {}),
  };

  // Compañero del jugador (nunca duplicar al rival retado)
  const conAliado = !extra?.sinAliado && R.piso < 4 && ['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(modo);
  const idSocio = e.aliado === R.id || (e.aliado === 'guaci' || e.aliado === 'polvo') && enHistoria(e) ? acompana(e) || 'polvo' : e.aliado;
  const A = socio(idSocio, e);

  // Pelotón: corredores reales cercanos en el Ranking (preferiblemente de su misma banda y piso si pertenece a una)
  const candidatos = tabla
    .filter(f => !f.esJugador && !f.esVargas && f.id !== R.id && f.id !== idSocio && (R.piso === 4 ? f.top7 || f.puesto <= 14 : !f.top7))
    .sort((x, y) => {
      const mX = (R.banda && x.banda === R.banda && x.piso === R.piso) ? -25 : 0;
      const mY = (R.banda && y.banda === R.banda && y.piso === R.piso) ? -25 : 0;
      return (Math.abs(x.puesto - fila.puesto) + mX) - (Math.abs(y.puesto - fila.puesto) + mY);
    });

  const cuantos = modo === 'duelo' || modo === 'caza' ? 0 : modo === 'crono' || modo === 'puertas' ? -1 : modo === 'tropel' ? 5 : conAliado ? 3 : 4;
  const pack = cuantos > 0 ? candidatos.slice(0, cuantos).map((c, k) => ({
    nombre: c.nombre,
    corredorId: c.id,
    ...(guion ? cocheDe({ nombre: c.nombre, coche: c.coche }, Math.max(4, nivelObjetivo - 1 - k), false) : cocheDe({ nombre: c.nombre, coche: c.coche }, Math.min(100, c.nivelCoche + deMas(e)), true)),
    pintura: c.pintura,
    destreza: primero ? Math.min(H?.destreza ?? R.destreza, c.destreza) - alivio(e) - k * .004 : guion ? baseDestreza - .006 - k * .005 : Math.min(1.15, c.destreza + d - k * .004),
    arrojo: c.arrojo,
  })) : [];

  const elenco = cuantos < 0 ? [] : [principal, ...pack];
  const aliado = conAliado ? {
    nombre: A.nombre,
    corredorId: idSocio,
    ...cocheDe(A, Math.min(100, Math.max(tuyo, nivelObjetivo - 2)), false),
    pintura: A.pintura,
    destreza: Math.min(1.09, A.destreza + B2.destrezaExtra + (idSocio === 'guaci' ? oficioGuaci(e) : 0)),
    arrojo: .68,
    rol: A.rol,
  } : null;

  const aprendido = modo === 'duelo' || !R.banda ? [] : sabe(e.manias, R.banda);
  if (aprendido.length) elenco.forEach((q, k) => { if (k < 3) q.aprendido = aprendido; });

  const bote = Math.round((guion?.bote || R.bote) * (1 + prima(e) / 100) * B2.multDinero * (1 + (Math.min(RONDAS, e.ronda) - 1) * .35) / 10) * 10;
  const bandaHolg = R.banda || (extra?.zona ? ZONAS_MAPA[extra.zona]?.banda : null);
  const idxBanda = bandaHolg ? BANDAS_ORDEN.indexOf(bandaHolg) : -1;
  const factorHolg = idxBanda >= 0 ? idxBanda / 5 : Math.min(1, Math.max(0, nivelObjetivo / 90));

  return {
    id: pid,
    rivalId: R.id,
    puestoRival: fila.puesto,
    pisoRival: R.piso,
    zona: extra?.zona ?? null,
    tuyo,
    rivales: elenco.length ? Math.max(0, ...elenco.map(q => nota(mejorar(COCHES[q.coche], q.mejoras)))) : nivelObjetivo,
    ronda: e.ronda,
    avance: a,
    aprendido,
    socio: aliado ? idSocio : null,
    quien: guion?.doble?.id || R.id,
    reto: reto ? fila.puesto : 0,
    manda: R.piso === 4,
    cerrada: false,
    oficios: [],
    final: false,
    campeonato: false,
    principal: R.piso === 4,
    banda: R.banda || 'risco',
    bandaReal: R.banda,
    modo,
    defensa: false,
    circuito,
    hora,
    vueltas,
    desde,
    holgura: guion?.holgura || Math.max(.96, (1.115 - factorHolg * .115) * (1 - .07 * a)),
    bote,
    elenco,
    aliado,
    marcas: modo === 'crono' ? (marcas(pid) || [106, 114, 124]) : null,
    nombre: extra?.nombre || (enHistoria(e) ? R.piso === 4 ? `${R.nombre}, líder de ${bandaMeta.nombre}` : R.nombre : R.piso === 4 ? `Líder ${bandaMeta.nombre} · ${R.nombre}` : `#${fila.puesto} · ${R.nombre}`),
  };
}

/** Genera cualquiera de las 10 pruebas de la Temporada Profesional en Ciudad Circuito (muy exigente) */
function rondaCampeonato(e, R) {
  const H = enHistoria(e) && pasoDeId(R.id), dar = reparto(e), tuyo = tuNivel(e), piso = H ? H.nivel || 82 : Math.max(88, tuyo + 2), d = dureza(e) - (H ? alivio(e) : 0);
  const B2 = bonusBanda(e);
  const vargas = { ...VARGAS, destreza: (H ? H.destreza + .03 : R.destreza) + d, mejoras: preparar(VARGAS.coche, H ? e.camino.verdad === 'ahora' ? 84 : 89 : Math.min(100, Math.max(94, piso)) + apoyo(e)), implacable: true };
  const pros = pilotosTemporada(e).filter(id => id !== 'tu' && id !== 'vargas').map((id, k) => {
    const C = CORREDOR_DE[id];
    const lvl = H ? piso - k : Math.min(100, Math.max(C?.nivelCoche || 82, piso - k));
    return {
      nombre: C?.nombre || id,
      corredorId: id,
      ...dar({ nombre: C?.nombre || id, coche: C?.coche || 'garoe' }, lvl, true),
      pintura: C?.pintura || 'basalto',
      destreza: (H?.destreza || Math.max(1.115, R.destreza - .005)) - k * (H ? .008 : .004) + d,
      arrojo: .94,
      ...(C?.piso === 4 ? { firma: id, implacable: true } : {}),
    };
  });

  const suyo = H ? 'guaci' : e.aliado, A = socio(suyo, e);
  const conAliado = ['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(R.modo) && !R.contraVargas;
  const aliado = conAliado || R.equipoPuntos ? {
    nombre: A.nombre,
    corredorId: suyo,
    ...dar(A, Math.min(100, piso)),
    pintura: A.pintura,
    destreza: Math.min(1.09, A.destreza + B2.destrezaExtra + .03 + (suyo === 'guaci' ? oficioGuaci(e) : 0)),
    arrojo: .74,
    rol: A.rol,
  } : null;

  let elenco = [];
  if (R.modo === 'crono') elenco = [];
  else if (R.modo === 'duelo') elenco = [vargas];
  else if (R.id === 'camp.10') elenco = [vargas, ...pros.slice(0, 5)];
  else if (R.modo === 'tropel' && H) elenco = pros.slice(0, 6); // en la historia, Vargas ya espera en la final
  else if (R.modo === 'tropel') elenco = [vargas, ...pros.slice(0, 5)];
  else elenco = [vargas, ...pros.slice(0, aliado ? 4 : 5)];

  return {
    id: R.id,
    zona: null,
    tuyo,
    rivales: elenco.length ? Math.max(0, ...elenco.map(q => nota(mejorar(COCHES[q.coche], q.mejoras)))) : piso,
    ronda: e.ronda,
    rondaCamp: R.ronda,
    avance: 1,
    aprendido: [],
    socio: aliado ? suyo : null,
    quien: R.contraVargas ? 'vargas' : BANDAS[R.banda].jefe.toLowerCase(),
    manda: false,
    cerrada: false,
    oficios: [],
    final: true,
    campeonato: true,
    equipoPuntos: !!R.equipoPuntos,
    contraVargas: !!R.contraVargas,
    banda: R.banda,
    bandaReal: R.banda,
    modo: R.modo,
    defensa: false,
    circuito: R.circuito,
    hora: R.hora,
    vueltas: R.vueltas ?? (R.modo === 'duelo' ? ruta(R.circuito).largos : null),
    desde: R.desde ?? null,
    holgura: .98,
    bote: Math.round(R.bote * (H && e.camino.verdad === 'luego' ? 2 : 1) * B2.multDinero * (1 + (Math.min(RONDAS, e.ronda) - 1) * .35) / 10) * 10,
    elenco,
    aliado,
    marcas: R.modo === 'crono' ? (marcas('salitre') || [104, 111, 120]) : null,
    nombre: H ? { 'camp.1': 'Clasificación', 'camp.6': 'Semifinal por parejas', 'camp.10': 'La final' }[R.id] || R.nombre : `Ronda ${R.ronda}/10 · ${R.nombre}`,
  };
}

/** La carrera de una secundaria */
function pruebaSecundaria(e, S) {
  return { ...pruebaRival(e, S.rival, { id: S.id, modo: S.modo, circuito: S.circuito, hora: S.hora, nombre: S.titulo, guion: S }), secundaria: S.id, ...(S.leyenda ? {} : { socio: 'guaci' }) };
}

/** Una misión principal que no es un reto corriente: lleva su propio circuito y su propio nombre */
function pruebaDePaso(e, q) { return pruebaRival(e, q.rival, { id: q.id, modo: q.modo, circuito: q.circuito, hora: q.hora, nombre: q.titulo, guion: q, sinAliado: !!q.doble }); }

function laVuelta(e) { return rondaCampeonato(e, CAMPEONATO[9]); }

export const PRIMERA_PRUEBA = 'rival:' + CORREDORES[CORREDORES.length - 1].id, BLANDA = .02;
export const estreno = (e, id) => id === PRIMERA_PRUEBA && e.ronda === 1 && e.coche === INICIAL && e.pruebas === 0;

export function prueba(e, id) {
  if (!id) return pruebaRival(e, siguienteRivalAuto(e, tuNivel(e)));
  if (id === 'vuelta') return laVuelta(e);
  if (secundaria(id)?.tipo === 'carrera') return pruebaSecundaria(e, secundaria(id));
  if (FINALES[id]) return rondaCampeonato(e, FINALES[id]);
  if (pasoDeId(id)?.modo) return pruebaDePaso(e, pasoDeId(id));
  if (id.startsWith('rival:')) return pruebaRival(e, id.slice(6));
  if (CORREDOR_DE[id]) return pruebaRival(e, id);
  if (/^(cara|duelo):/.test(id)) {
    const b = id.split(':')[1];
    if (BANDAS_META[b]) return pruebaRival(e, BANDAS_META[b].jefeId);
  }
  // Compatibilidad con IDs legacy de circuitos/modos (tests de física, modos y trazado)
  const z = zonaDe(id), Z = ZONAS_MAPA[z];
  if (Z) {
    const q = PRUEBAS[id] || Z.pruebas[0];
    const rid = CORREDOR_DE[q.quien] ? q.quien : siguienteRivalAuto(e, tuNivel(e));
    return pruebaRival(e, rid, {
      id: q.id,
      zona: z,
      circuito: q.circuito,
      modo: q.modo,
      hora: q.hora,
      vueltas: q.vueltas,
      desde: q.desde,
    });
  }
  return pruebaRival(e, siguienteRivalAuto(e, tuNivel(e)));
}

export const medalla = (P, valor) => { if (!P.marcas) return 0; const i = P.marcas.findIndex(m => valor <= m); return i + 1; };
export const superada = (P, puesto) => P.marcas ? puesto === 1 || puesto === 2 : puesto === 1;
export const observar = (e, b, visto) => visto && b ? apuntar(e.manias, b, visto) : [];

export function otraRonda(e) {
  if (!campeon(e)) return false;
  recuperarTodo(e.bolsa);
  const { bolsa, atajos, semilla, coche, ronda, pruebas, victorias, banda, calle } = e, sec = e.camino.sec;
  Object.assign(e, nueva(semilla), { bolsa, atajos, coche, pruebas, victorias, banda, calle, ronda: ronda + 1 }); e.camino.sec = sec;
  ponerRonda(e.ronda);
  return true;
}

/** Un coche nuevo entra en el garaje ya preparado. Si es mejor que el tuyo, te lo pones */
function regalar(e, coche, mejoras) {
  const B = e.bolsa, tenia = B.coches.includes(coche); if (!tenia) B.coches.push(coche);
  const M = B.mejoras[coche] ||= {}; for (const k in mejoras) M[k] = Math.max(M[k] || 0, mejoras[k]);
  const mejor = coche !== e.coche && nota(mejorar(COCHES[coche], M)) >= tuNivel(e); if (mejor) e.coche = coche; return { tenia, puesto: mejor };
}
function resolverHistoria(e, P, gana, puesto) {
  const pasa = [], r = e.ranking, rid = P.quien === 'guaci' ? null : P.rivalId, antes = puestoJugador(e), toca = abiertas(e).find(p => p.id === P.id) || null, q = gana && toca ? avanzar(e, P.id) : null, sube = !!q;
  if (rid) { const M = gana ? r.vencidos : r.derrotas; M[rid] = (M[rid] || 0) + 1; }
  if (gana) e.hechas[P.id] = 1;
  simularJornadaRanking(e, null, gana, 1); const M = mover(e, { antes, q, perdida: gana ? null : toca, reto: P.reto || 0, rid, gana });
  if (sube) pasa.push({ tipo: 'paso', id: q.id, cap: q.cap, puesto: puestoJugador(e), antes, acaba: pasoDe(e)?.cap !== q.cap, abre: abre(e, q.id).map(p => p.titulo) }); pasa.push(...M);
  if (sube && P.manda) {
    const b = P.bandaReal; e.rendidas.push(b); e.aliado = acompana(e) || e.aliado;
    const S = P.elenco[0], R = regalar(e, S.coche, S.mejoras), dinero = R.tenia ? ganar(e.bolsa, PRECIOS[S.coche] / 2) : 0; pasa.push({ tipo: 'rendida', banda: b, coche: S.coche, dinero, puesto: R.puesto, devuelve: null });
    if (b === 'cero') { const M = Object.fromEntries(Object.keys(MEJORAS).map(k => [k, piezasDe(e).includes(k) ? NIVELES : A_MEDIAS])), A = regalar(e, ALISIO, M); pasa.push({ tipo: 'alisio', piezas: piezasDe(e).length, puesto: A.puesto }); }
  }
  if (sube && q.cap !== pasoDe(e)?.cap) e.aliado = ['polvo', 'guaci'].includes(e.aliado) ? acompana(e) || 'guaci' : e.aliado;
  if (gana && rid && abierto(e, 'equipo') && esReclutable(rid) && !e.banda.miembros.some(m => m.id === rid)) pasa.push({ tipo: 'fichable', quien: rid });
  if (sube && q.id === 'camp.10') {
    e.campeonTemporada = true; e.hechas.vuelta = 1; const suyo = e.bolsa.coches.includes(VARGAS.coche) ? null : VARGAS.coche; if (suyo) e.bolsa.coches.push(suyo); pasa.push({ tipo: 'vuelta', gana: true, coche: suyo });
  }
  return pasa;
}
/** Una secundaria cumplida: la pieza se guarda para el Alisio y mejora ya el coche que llevas */
export function completarSecundaria(e, id) {
  const S = secundaria(id), B = e.bolsa; if (!S || e.camino.sec.includes(id)) return null; e.camino.sec.push(id);
  if (S.leyenda) { ganarLegendaria(B, S.leyenda); return { id, leyenda: S.leyenda, dinero: 0 }; }
  if (!S.pieza) return { id, dinero: 0 };
  if (B.coches.includes(ALISIO) && e.rendidas.includes('cero')) (B.mejoras[ALISIO] ||= {})[S.pieza] = NIVELES;
  const M = B.mejoras[e.coche] ||= {}, n = M[S.pieza] || 0; if (n < NIVELES) { M[S.pieza] = n + 1; return { id, pieza: S.pieza, coche: e.coche, dinero: 0 }; }
  return { id, pieza: S.pieza, dinero: e.coche === ALISIO ? 0 : ganar(B, 2500) };
}
/** Pasar por una tienda puede ser lo que tocaba */
export const visitar = (e, tienda) => { const q = abiertas(e).find(p => p.tienda === tienda); return q ? cumplir(e, q.id) : null; };
export { abiertas, abierto, capituloDe, enHistoria, pasoDe, secundariaDe };

export function resolver(e, P, { puesto, gana = superada(P, puesto), puestoAliado = 0, ordenIds = null }) {
  if (!P.defensa && P.id !== 'vuelta' && !P.final) e.va = P.id;
  const pasa = [], B2 = bonusBanda(e);
  e.pruebas++;
  if (gana) e.victorias++;
  e.racha = gana ? Math.min(30, Math.max(0, e.racha || 0) + 1) : Math.max(-9, Math.min(0, e.racha || 0) - 1);

  if (P.socio && e.banda?.miembros?.length) {
    const m = e.banda.miembros.find(q => q.id === P.socio);
    if (m) { m.carreras++; if (gana) m.victorias++; e.banda.carrerasBanda++; }
  }
  const vuelven = avanzarMisiones(e);
  if (P.secundaria) return [...(gana ? [{ tipo: 'secundaria', ...completarSecundaria(e, P.secundaria) }] : []), ...vuelven];
  if (enHistoria(e)) return [...resolverHistoria(e, P, gana, puesto), ...vuelven];

  // 1) Temporada Profesional de 10 carreras en Ciudad Circuito
  if (P.campeonato || P.id === 'vuelta') {
    const rid = P.id === 'vuelta' ? 'camp.10' : P.id;
    const pts = puntuarRonda(e, rid, puesto || (gana ? 1 : 6), gana, puestoAliado, ordenIds);
    if (gana) e.hechas[rid] = 1;
    const sumaRespeto = Math.round((gana ? 110 : 25) * B2.multRespeto);
    e.respeto = (e.respeto || 0) + sumaRespeto;
    simularJornadaRanking(e, null, gana, B2.multRespeto);
    const tabla = pts?.tabla || [];
    const posTabla = tabla.findIndex(r => r.id === 'tu') + 1;
    pasa.push({ tipo: 'campeonato', ronda: P.rondaCamp || 10, gana, pts: pts?.pts || 0, total: pts?.total || 0, van: rondasHechas(e), posTabla, respeto: sumaRespeto });

    if (temporadaCompleta(e)) {
      if (ganaTemporada(e)) {
        e.campeonTemporada = true;
        e.hechas.vuelta = 1;
        const suyo = !e.bolsa.coches.includes(VARGAS.coche) ? VARGAS.coche : null;
        if (suyo) e.bolsa.coches.push(suyo);
        pasa.push({ tipo: 'vuelta', gana: true, coche: suyo });
      } else {
        const ptsVargas = tabla.find(r => r.id === 'vargas')?.pts || 0;
        pasa.push({ tipo: 'temporadaPerdida', posTabla, pts: pts?.total || 0, ptsVargas });
      }
    }
    return [...pasa, ...vuelven];
  }

  // 2) Carrera oficial del Ranking de 100 corredores
  const rivalId = P.rivalId || (CORREDOR_DE[P.quien] ? P.quien : null);
  const R = rivalId ? CORREDOR_DE[rivalId] : null;
  const rk = simularJornadaRanking(e, rivalId, gana, B2.multRespeto);
  pasa.push({ tipo: 'ranking', ...rk, rival: rivalId, gana });
  if (rk.respetoDelta) pasa.push({ tipo: 'respeto', gana: rk.respetoDelta });

  if (rk.pisoAbierto) {
    pasa.push({ tipo: 'pisoAbierto', banda: rk.pisoAbierto.banda, piso: rk.pisoAbierto.piso });
  }
  if (rk.revanchaCumplida) {
    pasa.push({ tipo: 'revancha', quien: rivalId });
  }
  if (rk.ascensoDivision) {
    pasa.push({ tipo: 'ascenso', ...rk.ascensoDivision });
  }
  if (rk.ascensoBloqueado) {
    pasa.push({ tipo: 'ascensoFreno', motivo: rk.motivoAscenso });
  }
  if (rk.entroTop100) {
    pasa.push({ tipo: 'top100', puesto: rk.puestoAhora });
  }
  if (rk.entroTop10) {
    pasa.push({ tipo: 'isla', puesto: rk.puestoAhora });
  }

  // Si vences a un Jefe de Banda (Piso 4, Top 7): recibes su coche y su pieza
  if (gana && R && R.piso === 4 && R.banda && !e.rendidas.includes(R.banda)) {
    const B = BANDAS[R.banda];
    e.rendidas.push(R.banda);
    const suyo = B.coche, tenia = e.bolsa.coches.includes(suyo);
    if (!tenia) e.bolsa.coches.push(suyo);
    pasa.push({
      tipo: 'rendida',
      banda: R.banda,
      coche: suyo,
      dinero: tenia ? ganar(e.bolsa, PRECIOS[suyo] / 2) : 0,
      devuelve: devolver(e, R.banda),
    });
  }

  // Si vences a cualquier corredor reclutable (Sin Banda o Pisos 1-3) que aún no esté en tu banda -> fichable!
  if (gana && rivalId && esReclutable(rivalId) && !e.banda?.miembros?.some(m => m.id === rivalId)) {
    pasa.push({ tipo: 'fichable', quien: rivalId });
  }

  // Si estabas siguiendo a este rival en modo manual y le ganaste, limpiar el objetivo manual
  if (gana && e.objetivoManual === P.id) e.objetivoManual = null;

  return [...pasa, ...vuelven];
}
