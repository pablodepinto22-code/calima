// Nuevo sistema de campaña en mundo abierto: Respeto, Rangos, Tu Propia Banda (con fichajes tras ganar),
// 48 secundarias útiles y el Campeonato de Calima de 10 carreras en Ciudad Circuito. Solo reglas y datos.
import { PELDANOS } from './escalera.js';

export const MAX_MIEMBROS = 4;
export const NIVEL_MIEMBRO_MAX = 5;

export const RANGOS = [
  { id: 'retirado', nombre: 'Retirado', min: 0, texto: 'Vuelves desde cero. Corre en la calle para que vuelvan a oír tu nombre.' },
  { id: 'conocido', nombre: 'Conocido', min: 80, texto: 'Ya suenas en la isla. Puedes fundar tu banda, fichar rivales y retar a Mateo.' },
  { id: 'aspirante', nombre: 'Aspirante', min: 240, texto: 'Doramas y Ubay ya te ven en el retrovisor. Tu banda empieza a pesar.' },
  { id: 'rival', nombre: 'Rival', min: 520, texto: 'Tino te espera en el volcán. Cada carrera te acerca a los grandes.' },
  { id: 'leyenda', nombre: 'Leyenda callejera', min: 800, texto: 'Nira y Bruno guardan las puertas de Ciudad Circuito. Derrótalos.' },
  { id: 'clasificado', nombre: 'Clasificado', min: 1100, texto: 'Has derrotado a los seis líderes. Vuelves al Campeonato de Calima.' },
];

/** Respeto mínimo para poder retar a cada líder de distrito (en cualquier orden en cuanto llegas) */
export const REQUISITO_LIDER = {
  risco: 120,
  bajamar: 240,
  brezo: 400,
  picon: 580,
  alisios: 780,
  cero: 980,
};

/** Colores disponibles para tu propia banda y su pintura de coche asociada */
export const COLORES_BANDA = [
  { id: 'brasa', nombre: 'Brasa', hex: '#ff5a2e', pintura: 'brasa' },
  { id: 'marea', nombre: 'Marea', hex: '#3fe6d2', pintura: 'marea' },
  { id: 'oro', nombre: 'Oro', hex: '#ffc92e', pintura: 'retama' },
  { id: 'carmesi', nombre: 'Carmesí', hex: '#ff3b6b', pintura: 'tajinaste' },
  { id: 'laurel', nombre: 'Verde circuito', hex: '#62e86b', pintura: 'laurel' },
  { id: 'violeta', nombre: 'Noche', hex: '#9b7bff', pintura: 'basalto' },
];

export const EMBLEMAS_BANDA = [
  { id: 'tu', nombre: 'Estrella' },
  { id: 'picon', nombre: 'Llama' },
  { id: 'alisios', nombre: 'Viento' },
  { id: 'cero', nombre: 'Asfalto' },
  { id: 'cara', nombre: 'Corona' },
  { id: 'duelo', nombre: 'Rayo' },
];

export const NOMBRES_BANDA = [
  'Línea Negra',
  'Asfalto Rojo',
  'Última Marcha',
  'Viento Seco',
  'Sin Frenos',
  'Parrilla Cero',
];

/** Categorías de carreras secundarias: todas tienen una utilidad real en el progreso */
export const TIPOS_SECUNDARIA = {
  fichaje: {
    id: 'fichaje',
    nombre: 'Prueba de fichaje',
    corto: 'Fichaje',
    color: '#3fe6d2',
    respeto: 55,
    bonoDinero: 1,
    beneficio: 'Al ganar puedes fichar al rival para tu banda.',
  },
  taller: {
    id: 'taller',
    nombre: 'Contrato de taller',
    corto: 'Taller',
    color: '#ff8a1e',
    respeto: 45,
    bonoDinero: 1.35,
    beneficio: '+35 % de paga y -3 % permanente en piezas y coches.',
  },
  respeto: {
    id: 'respeto',
    nombre: 'Pique de respeto',
    corto: 'Respeto',
    color: '#ffc92e',
    respeto: 90,
    bonoDinero: 1.05,
    beneficio: 'Doble Respeto para subir de rango y abrir líderes antes.',
  },
  velocidad: {
    id: 'velocidad',
    nombre: 'Reto de velocidad',
    corto: 'Velocidad',
    color: '#b592ff',
    respeto: 65,
    bonoDinero: 1.15,
    beneficio: 'Regala 1 vale gratis para mejorar el coche de un miembro de tu banda.',
  },
};

/**
 * 48 carreras secundarias útiles repartidas por toda la isla (8 por distrito: 3 fichaje, 2 taller, 2 respeto, 1 velocidad).
 * Se enlazan con los IDs reales de PRUEBAS en conquista.js.
 */
export const MAPA_SECUNDARIAS = {
  // Risco Vivo (8)
  'flores.1': 'respeto', 'flores.2': 'taller', 'flores.3': 'velocidad', 'flores.4': 'fichaje',
  'mirador.1': 'respeto', 'mirador.2': 'fichaje', 'costa.1': 'taller', 'costa.3': 'fichaje',
  // Bajamar (8)
  'muelle.1': 'respeto', 'muelle.2': 'taller', 'muelle.3': 'fichaje', 'muelle.4': 'velocidad',
  'naves.1': 'taller', 'naves.3': 'fichaje', 'playa.1': 'respeto', 'playa.2': 'fichaje',
  // Brezo (8)
  'campanario.1': 'respeto', 'campanario.2': 'taller', 'campanario.4': 'fichaje', 'lagar.1': 'velocidad',
  'lagar.2': 'fichaje', 'lagar.3': 'respeto', 'cumbre.1': 'taller', 'cumbre.3': 'fichaje',
  // Picón (8)
  'colada.1': 'respeto', 'colada.2': 'taller', 'colada.3': 'fichaje', 'cono.1': 'velocidad',
  'cono.2': 'taller', 'cono.3': 'fichaje', 'volcan.1': 'respeto', 'volcan.2': 'fichaje',
  // Los Alisios (8)
  'cristal.1': 'respeto', 'cristal.2': 'velocidad', 'cristal.4': 'fichaje', 'obsidiana.1': 'taller',
  'obsidiana.2': 'respeto', 'obsidiana.4': 'fichaje', 'nudo.1': 'taller', 'nudo.4': 'fichaje',
  // Kilómetro Cero (8)
  'terminal.1': 'respeto', 'terminal.2': 'velocidad', 'terminal.4': 'fichaje', 'plataforma.1': 'taller',
  'plataforma.3': 'fichaje', 'aero.1': 'respeto', 'aero.2': 'taller', 'aero.3': 'fichaje',
};

export const IDS_SECUNDARIAS = Object.keys(MAPA_SECUNDARIAS);

export function tipoSecundaria(id) {
  const k = MAPA_SECUNDARIAS[id];
  return k ? TIPOS_SECUNDARIA[k] : null;
}

/**
 * El Campeonato de Calima en Ciudad Circuito: 10 pruebas distintas y las más difíciles del juego.
 * Se corren en orden o por clasificación de puntos, culminando en el cara a cara contra Vargas y la Gran Final.
 */
export const CAMPEONATO = [
  { id: 'camp.1', ronda: 1, nombre: 'Clasificación de Calima', sub: 'Contrarreloj pura para marcar territorio.', modo: 'crono', circuito: 'salitre', hora: 'noche', banda: 'alisios', destreza: 1.118, bote: 5000 },
  { id: 'camp.2', ronda: 2, nombre: 'Sprint Nocturno', sub: 'Dos vueltas al límite bajo los focos.', modo: 'circuito', circuito: 'corto', hora: 'noche', vueltas: 2, banda: 'risco', destreza: 1.124, bote: 5800 },
  { id: 'camp.3', ronda: 3, nombre: 'Tormenta en el Anillo', sub: 'Asfalto empapado: quien frena tarde se va al muro.', modo: 'circuito', circuito: 'ovalo', hora: 'lluvia', vueltas: 2, banda: 'bajamar', destreza: 1.128, bote: 6400 },
  { id: 'camp.4', ronda: 4, nombre: 'Último Fuera de Élite', sub: 'Eliminación implacable entre los mejores.', modo: 'eliminacion', circuito: 'salitre_r', hora: 'noche', banda: 'picon', destreza: 1.132, bote: 7000 },
  { id: 'camp.5', ronda: 5, nombre: 'Trampa de Velocidad', sub: 'Radares encadenados: salida perfecta y turbo medido.', modo: 'radares', circuito: 'salitre', hora: 'noche', banda: 'cero', destreza: 1.136, bote: 7600 },
  { id: 'camp.6', ronda: 6, nombre: 'Copa de Bandas', sub: 'Tu compañero suma contigo en la clasificación.', modo: 'tropel', circuito: 'corto', hora: 'lluvia', banda: 'brezo', equipoPuntos: true, destreza: 1.140, bote: 8500 },
  { id: 'camp.7', ronda: 7, nombre: 'Travesía de la Niebla', sub: 'Salida desde Ciudad Circuito por curvas ciegas.', modo: 'travesia', circuito: 'sur_r', hora: 'bruma', desde: .15, banda: 'brezo', destreza: 1.144, bote: 9200 },
  { id: 'camp.8', ronda: 8, nombre: 'Resistencia Sin Tregua', sub: 'Tres vueltas rápidas donde cada error cuesta el podio.', modo: 'circuito', circuito: 'erizo', hora: 'noche', vueltas: 3, banda: 'alisios', destreza: 1.148, bote: 10500 },
  { id: 'camp.9', ronda: 9, nombre: 'Cara a cara contra Vargas', sub: 'Tú y el campeón actual. Sin excusas ni tráfico.', modo: 'duelo', circuito: 'erizo', hora: 'noche', banda: 'cero', contraVargas: true, destreza: 1.154, bote: 14000 },
  { id: 'camp.10', ronda: 10, nombre: 'Gran Final de Calima', sub: 'Dos vueltas completas bajo la calima por el título.', modo: 'circuito', circuito: 'gran', hora: 'calima', vueltas: 2, banda: 'cero', contraVargas: true, destreza: 1.160, bote: 25000 },
];

export const PUNTOS_CAMP = [10, 8, 6, 4, 2, 1];
export const PILOTOS_CAMP = ['tu', 'vargas', 'bruno', 'nira', 'tino', 'ubay', 'doramas', 'mateo'];

export const nuevaBanda = () => ({
  fundada: false,
  nombre: 'Línea Negra',
  color: 'brasa',
  emblema: 'tu',
  miembros: [], // [{ id, nivel, carreras, victorias }]
  activo: 'polvo',
  vales: 0,
  contratos: 0, // secundarias de taller completadas (descuento permanente)
  carrerasBanda: 0,
});

export const nuevoCampeonato = () => ({
  puntos: Object.fromEntries(PILOTOS_CAMP.map(k => [k, 0])),
  rondas: {}, // { 'camp.1': { puesto, pts, gana } }
});

export function revisarBanda(g) {
  const b = nuevaBanda();
  if (!g || typeof g !== 'object') return b;
  b.fundada = g.fundada === true;
  if (typeof g.nombre === 'string' && g.nombre.trim()) b.nombre = g.nombre.trim().slice(0, 22);
  if (COLORES_BANDA.some(c => c.id === g.color)) b.color = g.color;
  if (EMBLEMAS_BANDA.some(e => e.id === g.emblema)) b.emblema = g.emblema;
  if (Array.isArray(g.miembros)) {
    const vistos = new Set();
    for (const m of g.miembros) {
      if (!m || typeof m.id !== 'string' || !PELDANOS[m.id] || vistos.has(m.id)) continue;
      vistos.add(m.id);
      b.miembros.push({
        id: m.id,
        nivel: Math.max(1, Math.min(NIVEL_MIEMBRO_MAX, Math.trunc(Number(m.nivel) || 1))),
        carreras: Math.max(0, Math.trunc(Number(m.carreras) || 0)),
        victorias: Math.max(0, Math.trunc(Number(m.victorias) || 0)),
      });
      if (b.miembros.length >= MAX_MIEMBROS) break;
    }
  }
  b.activo = g.activo === 'polvo' || g.activo === 'guaci' || b.miembros.some(m => m.id === g.activo) ? g.activo : (b.miembros[0]?.id || 'polvo');
  b.vales = Math.max(0, Math.min(30, Math.trunc(Number(g.vales) || 0)));
  b.contratos = Math.max(0, Math.min(12, Math.trunc(Number(g.contratos) || 0)));
  b.carrerasBanda = Math.max(0, Math.trunc(Number(g.carrerasBanda) || 0));
  return b;
}

export function revisarCampeonato(g) {
  const c = nuevoCampeonato();
  if (!g || typeof g !== 'object') return c;
  if (g.puntos && typeof g.puntos === 'object') {
    for (const k of PILOTOS_CAMP) c.puntos[k] = Math.max(0, Math.trunc(Number(g.puntos[k]) || 0));
  }
  if (g.rondas && typeof g.rondas === 'object') {
    for (const r of CAMPEONATO) {
      const d = g.rondas[r.id];
      if (d && typeof d === 'object') {
        c.rondas[r.id] = {
          puesto: Math.max(1, Math.min(8, Math.trunc(Number(d.puesto) || 1))),
          pts: Math.max(0, Math.trunc(Number(d.pts) || 0)),
          gana: !!d.gana,
        };
      }
    }
  }
  return c;
}

export function rangoDe(e) {
  const r = e.respeto || 0;
  const seis = (e.rendidas?.length || 0) >= 6;
  let actual = RANGOS[0];
  for (const q of RANGOS) {
    if (q.id === 'clasificado') {
      if (seis) actual = q;
    } else if (r >= q.min) actual = q;
  }
  const idx = RANGOS.indexOf(actual);
  const sig = RANGOS[idx + 1] || null;
  return { ...actual, indice: idx + 1, total: RANGOS.length, siguiente: sig, falta: sig ? Math.max(0, sig.min - r) : 0 };
}

export function puedeFundarBanda(e) {
  return !e.banda?.fundada && ((e.respeto || 0) >= 80 || (e.victorias || 0) >= 2);
}

export function fundarBanda(e, { nombre, color, emblema } = {}) {
  const b = e.banda ||= nuevaBanda();
  b.fundada = true;
  if (typeof nombre === 'string' && nombre.trim()) b.nombre = nombre.trim().slice(0, 22);
  if (COLORES_BANDA.some(c => c.id === color)) b.color = color;
  if (EMBLEMAS_BANDA.some(em => em.id === emblema)) b.emblema = emblema;
  return b;
}

export const colorBandaDe = e => COLORES_BANDA.find(c => c.id === e.banda?.color) || COLORES_BANDA[0];

/** Coste de entrenar/mejorar a un miembro de tu banda (0 si gastas un vale de velocidad) */
export const costeMejoraMiembro = nivel => nivel >= NIVEL_MIEMBRO_MAX ? null : 650 + (nivel - 1) * 550;

export function ficharPiloto(e, id, reemplazarId = null) {
  const b = e.banda ||= nuevaBanda();
  if (!PELDANOS[id]) return { ok: false, motivo: 'Piloto no encontrado.' };
  if (b.miembros.some(m => m.id === id)) return { ok: false, motivo: 'Ya corre en tu banda.' };
  if (!b.fundada) b.fundada = true;
  if (b.miembros.length >= MAX_MIEMBROS) {
    const idx = b.miembros.findIndex(m => m.id === reemplazarId);
    if (idx < 0) return { ok: false, llena: true, motivo: 'Tu banda tiene 4 pilotos. Elige a quién sustituir.' };
    b.miembros.splice(idx, 1);
  }
  b.miembros.push({ id, nivel: 1, carreras: 0, victorias: 0 });
  if (b.activo === 'polvo' || b.activo === 'guaci' || !b.miembros.some(m => m.id === b.activo)) {
    b.activo = id;
    e.aliado = id;
  }
  return { ok: true, miembro: b.miembros.at(-1) };
}

export function despedirPiloto(e, id) {
  const b = e.banda;
  if (!b) return false;
  const idx = b.miembros.findIndex(m => m.id === id);
  if (idx < 0) return false;
  b.miembros.splice(idx, 1);
  if (b.activo === id) {
    b.activo = b.miembros[0]?.id || 'polvo';
    e.aliado = b.activo;
  }
  return true;
}

export function mejorarMiembro(e, id, bolsa = e.bolsa) {
  const b = e.banda;
  const m = b?.miembros.find(q => q.id === id);
  if (!m || m.nivel >= NIVEL_MIEMBRO_MAX) return { ok: false };
  if (b.vales > 0) {
    b.vales--;
    m.nivel++;
    return { ok: true, gratis: true, nivel: m.nivel };
  }
  const precio = costeMejoraMiembro(m.nivel);
  if (!bolsa || bolsa.dinero < precio) return { ok: false, falta: precio - (bolsa?.dinero || 0) };
  bolsa.dinero -= precio;
  m.nivel++;
  return { ok: true, precio, nivel: m.nivel };
}

/** Ventajas reales de tu banda y de las secundarias de taller completadas */
export function bonusBanda(e) {
  const b = e.banda || nuevaBanda();
  const niveles = b.miembros.reduce((s, m) => s + m.nivel, 0);
  const descuentoTaller = Math.min(.36, b.contratos * .03 + (b.fundada ? b.miembros.length * .015 : 0));
  const multRespeto = 1 + (b.fundada ? b.miembros.length * .05 + Math.min(.15, niveles * .01) : 0);
  const miembroActivo = b.miembros.find(m => m.id === e.aliado) || b.miembros.find(m => m.id === b.activo) || null;
  const destrezaExtra = miembroActivo ? (miembroActivo.nivel - 1) * .016 : 0;
  return { descuentoTaller, multRespeto, miembroActivo, destrezaExtra };
}

/** Calcula los puntos de una ronda del campeonato (tú + los 7 rivales de élite) */
export function puntuarRonda(e, roundId, puesto, gana, puestoAliado = 0) {
  const c = e.campeonato ||= nuevoCampeonato();
  const R = CAMPEONATO.find(q => q.id === roundId);
  if (!R) return null;
  const ptsBase = PUNTOS_CAMP[Math.max(0, Math.min(PUNTOS_CAMP.length - 1, (puesto || 6) - 1))] || 0;
  const bonoEquipo = R.equipoPuntos && puestoAliado > 0 && puestoAliado <= 4 ? Math.max(2, 6 - puestoAliado) : 0;
  const pts = ptsBase + bonoEquipo;
  const antes = c.rondas[roundId];
  const nuevo = !antes || pts > antes.pts;
  if (nuevo) {
    c.puntos.tu += pts - (antes?.pts || 0);
    // Los rivales de élite puntúan la primera vez que se corre la ronda para dar una tabla viva y creíble
    if (!antes) {
      const rivales = PILOTOS_CAMP.filter(k => k !== 'tu');
      // Vargas siempre pelea arriba salvo si tú le ganas directamente
      const orden = [...rivales].sort((a, b) => {
        const pa = a === 'vargas' ? (R.contraVargas && gana ? 2 : 0) : ((a.charCodeAt(0) + R.ronda * 7) % 11);
        const pb = b === 'vargas' ? (R.contraVargas && gana ? 2 : 0) : ((b.charCodeAt(0) + R.ronda * 7) % 11);
        return pa - pb;
      });
      let slot = 0;
      for (const k of orden) {
        if (slot + 1 === puesto) slot++;
        c.puntos[k] = (c.puntos[k] || 0) + (PUNTOS_CAMP[slot] || 0);
        slot++;
      }
    }
    c.rondas[roundId] = { puesto, pts, gana: !!gana };
  }
  return { pts, bonoEquipo, total: c.puntos.tu, tabla: tablaCampeonato(e) };
}

export function tablaCampeonato(e) {
  const c = e.campeonato || nuevoCampeonato();
  return PILOTOS_CAMP
    .map(id => ({ id, pts: c.puntos[id] || 0 }))
    .sort((a, b) => b.pts - a.pts || (a.id === 'tu' ? -1 : b.id === 'tu' ? 1 : 0));
}

const rondaSuperada = (e, r) => r.contraVargas ? !!(e.campeonato?.rondas?.[r.id]?.gana || e.hechas?.[r.id]) : !!(e.campeonato?.rondas?.[r.id] || e.hechas?.[r.id]);
export const rondasHechas = e => CAMPEONATO.filter(r => rondaSuperada(e, r)).length;
export const proximaRonda = e => CAMPEONATO.find(r => !rondaSuperada(e, r)) || CAMPEONATO.at(-1);
