// Tu Propia Banda (pirámide de 4 pisos: Tú como Jefe + 3 por piso = 9 plazas)
// y la Temporada Profesional de 10 carreras por puntos en Ciudad Circuito. Solo reglas y datos.
import { revisarMision } from './misiones.js';
import { CORREDOR_DE, JEFES_IDS, tablaRanking, TOP_BLOQUEADO, TOTAL_RANKING } from './ranking.js';

export const MAX_POR_PISO = 3;
export const PISOS_BANDA = 3; // Pisos 1, 2 y 3 (el Piso 4 eres Tú como Jefe)
export const MAX_MIEMBROS = MAX_POR_PISO * PISOS_BANDA; // 9 pilotos reclutables + Tú = 10, igual que las 6 bandas
export const NIVEL_MIEMBRO_MAX = 5;

export const INFO_PISOS = {
  4: { piso: 4, nombre: 'Líder · Cúpula', corto: 'Líder', bono: 'Tú diriges la banda y eliges al compañero que sale a pista.' },
  3: { piso: 3, nombre: 'Rango III · Élite', corto: 'Rango III', bono: '+7 % dinero por piloto (+25 % al llenar 3/3) y apoyo de élite.' },
  2: { piso: 2, nombre: 'Rango II · Taller', corto: 'Rango II', bono: '−4 % en piezas y coches por piloto (−15 % al llenar 3/3).' },
  1: { piso: 1, nombre: 'Rango I · Base', corto: 'Rango I', bono: '+4 % Respeto por piloto (+15 % al llenar 3/3).' },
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

/**
 * Temporada Profesional en Ciudad Circuito: 10 carreras distintas por puntos contra Vargas y la élite del Top 10.
 * Destreza muy exigente y coches al límite de S-class.
 */
export const CAMPEONATO = [
  { id: 'camp.1', ronda: 1, nombre: 'Clasificación de Calima', sub: 'Contrarreloj pura para marcar territorio.', modo: 'crono', circuito: 'salitre', hora: 'noche', banda: 'alisios', destreza: 1.125, bote: 5500 },
  { id: 'camp.2', ronda: 2, nombre: 'Sprint Nocturno', sub: 'Dos vueltas al límite bajo los focos.', modo: 'circuito', circuito: 'corto', hora: 'noche', vueltas: 2, banda: 'risco', destreza: 1.130, bote: 6200 },
  { id: 'camp.3', ronda: 3, nombre: 'Tormenta en el Anillo', sub: 'Asfalto empapado: quien frena tarde se va al muro.', modo: 'circuito', circuito: 'ovalo', hora: 'lluvia', vueltas: 2, banda: 'bajamar', destreza: 1.134, bote: 6800 },
  { id: 'camp.4', ronda: 4, nombre: 'Último Fuera de Élite', sub: 'Eliminación implacable entre profesionales.', modo: 'eliminacion', circuito: 'salitre_r', hora: 'noche', banda: 'picon', destreza: 1.138, bote: 7400 },
  { id: 'camp.5', ronda: 5, nombre: 'Trampa de Velocidad', sub: 'Radares encadenados: salida perfecta y turbo medido.', modo: 'radares', circuito: 'salitre', hora: 'noche', banda: 'cero', destreza: 1.142, bote: 8000 },
  { id: 'camp.6', ronda: 6, nombre: 'Copa de Bandas', sub: 'Tu compañero de banda suma contigo en la clasificación.', modo: 'tropel', circuito: 'corto', hora: 'lluvia', banda: 'brezo', equipoPuntos: true, destreza: 1.146, bote: 9000 },
  { id: 'camp.7', ronda: 7, nombre: 'Travesía de la Niebla', sub: 'Salida desde Ciudad Circuito por curvas ciegas.', modo: 'travesia', circuito: 'sur_r', hora: 'bruma', desde: .15, banda: 'brezo', destreza: 1.150, bote: 9800 },
  { id: 'camp.8', ronda: 8, nombre: 'Resistencia Sin Tregua', sub: 'Tres vueltas rápidas donde cada error cuesta el podio.', modo: 'circuito', circuito: 'erizo', hora: 'noche', vueltas: 3, banda: 'alisios', destreza: 1.154, bote: 11200 },
  { id: 'camp.9', ronda: 9, nombre: 'Cara a cara contra Vargas', sub: 'Tú y el campeón actual. Sin excusas ni tráfico.', modo: 'duelo', circuito: 'erizo', hora: 'noche', banda: 'cero', contraVargas: true, destreza: 1.160, bote: 15000 },
  { id: 'camp.10', ronda: 10, nombre: 'Gran Final de Calima', sub: 'Dos vueltas completas bajo la calima por el título.', modo: 'circuito', circuito: 'gran', hora: 'calima', vueltas: 2, banda: 'cero', contraVargas: true, destreza: 1.165, bote: 26000 },
];

/** Sistema de puntos oficial de temporada para los 10 pilotos Profesionales */
export const PUNTOS_CAMP = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
export const PILOTOS_CAMP_BASE = ['tu', 'vargas', 'bruno', 'tino', 'nira', 'ubay', 'doramas', 'mateo', 'unai', 'ramiro'];

/** Devuelve los 10 pilotos inscritos en la temporada (tú, Vargas, los 6 jefes y los 2 mejores del resto del Top 10) */
export function pilotosTemporada(e) {
  if (e?.campeonato?.pilotos?.length === 10) return e.campeonato.pilotos;
  const fijos = ['tu', 'vargas', ...JEFES_IDS];
  const extras = tablaRanking(e)
    .filter(f => !f.esJugador && !f.top7)
    .slice(0, 2)
    .map(f => f.id);
  const lista = [...fijos, ...extras];
  for (const id of PILOTOS_CAMP_BASE) if (lista.length < 10 && !lista.includes(id)) lista.push(id);
  return lista.slice(0, 10);
}

export const nuevaBanda = () => ({
  fundada: false,
  nombre: 'Línea Negra',
  color: 'brasa',
  emblema: 'tu',
  miembros: [], // [{ id, piso: 1|2|3, nivel: 1..5, carreras, victorias }]
  activo: 'polvo',
  vales: 0,
  contratos: 0,
  carrerasBanda: 0,
});

export const nuevoCampeonato = (pilotos = PILOTOS_CAMP_BASE) => ({
  pilotos: [...pilotos],
  puntos: Object.fromEntries(pilotos.map(k => [k, 0])),
  rondas: {}, // { 'camp.1': { puesto, pts, gana } }
  intentos: 0,
});

export const esReclutable = id => {
  const c = CORREDOR_DE[id];
  return !!c && !c.top7 && !c.esVargas;
};

/** Primer piso (1 -> 2 -> 3) con hueco libre (< 3 pilotos), o null si los 9 huecos están llenos */
export function pisoLibreDe(b, preferido = 1) {
  const orden = preferido === 3 ? [3, 2, 1] : preferido === 2 ? [2, 1, 3] : [1, 2, 3];
  for (const p of orden) {
    if ((b.miembros || []).filter(m => m.piso === p).length < MAX_POR_PISO) return p;
  }
  return null;
}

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
      if (!m || typeof m.id !== 'string' || !esReclutable(m.id) || vistos.has(m.id)) continue;
      const pPedido = [1, 2, 3].includes(Math.trunc(Number(m.piso))) ? Math.trunc(Number(m.piso)) : 1;
      const pLibre = pisoLibreDe(b, pPedido);
      if (!pLibre) break;
      vistos.add(m.id);
      b.miembros.push({
        id: m.id,
        piso: pLibre,
        nivel: Math.max(1, Math.min(NIVEL_MIEMBRO_MAX, Math.trunc(Number(m.nivel) || 1))),
        carreras: Math.max(0, Math.trunc(Number(m.carreras) || 0)),
        victorias: Math.max(0, Math.trunc(Number(m.victorias) || 0)),
        ...(revisarMision(m.mision) ? { mision: revisarMision(m.mision) } : {}),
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
  const pilotos = Array.isArray(g?.pilotos) && g.pilotos.length === 10 && g.pilotos.includes('tu') && g.pilotos.includes('vargas')
    ? g.pilotos.filter(id => id === 'tu' || !!CORREDOR_DE[id])
    : PILOTOS_CAMP_BASE;
  const lista = pilotos.length === 10 ? pilotos : PILOTOS_CAMP_BASE;
  const c = nuevoCampeonato(lista);
  if (!g || typeof g !== 'object') return c;
  if (g.puntos && typeof g.puntos === 'object') {
    for (const k of lista) c.puntos[k] = Math.max(0, Math.trunc(Number(g.puntos[k]) || 0));
  }
  if (g.rondas && typeof g.rondas === 'object') {
    for (const r of CAMPEONATO) {
      const d = g.rondas[r.id];
      if (d && typeof d === 'object') {
        c.rondas[r.id] = {
          puesto: Math.max(1, Math.min(10, Math.trunc(Number(d.puesto) || 1))),
          pts: Math.max(0, Math.trunc(Number(d.pts) || 0)),
          gana: !!d.gana,
        };
      }
    }
  }
  c.intentos = Math.max(0, Math.trunc(Number(g.intentos) || 0));
  return c;
}

/** Compatibilidad: devuelve tu categoría actual según el Ranking de 100 */
export function rangoDe(e) {
  const tabla = tablaRanking(e);
  const yo = tabla.find(f => f.esJugador);
  const cat = yo?.categoria || { id: 'fuera', nombre: 'Sin Ranking', minPuesto: TOTAL_RANKING + 1, maxPuesto: 999, color: '#9aa4b2', texto: '' };
  return { ...cat, puesto: yo?.puesto ?? (TOTAL_RANKING + 1) };
}

export function puedeFundarBanda(e) {
  return !e.banda?.fundada && ((e.victorias || 0) >= 1 || (e.respeto || 0) >= 40);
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

/** Coste de entrenar/mejorar a un miembro de tu banda (0 si gastas un vale) */
export const costeMejoraMiembro = nivel => nivel >= NIVEL_MIEMBRO_MAX ? null : 650 + (nivel - 1) * 550;

/** Devuelve los miembros de tu banda organizados por piso (3, 2, 1) */
export function miembrosPorPiso(e) {
  const lista = e?.banda?.miembros || [];
  return {
    3: lista.filter(m => m.piso === 3),
    2: lista.filter(m => m.piso === 2),
    1: lista.filter(m => m.piso === 1),
  };
}

/** Recluta un piloto (sin banda o de pisos 1-3 de otra banda) colocándolo en el piso elegido o primero libre */
export function ficharPiloto(e, id, reemplazarId = null, pisoPreferido = 1) {
  const b = e.banda ||= nuevaBanda();
  if (!esReclutable(id)) return { ok: false, motivo: 'No se puede reclutar a este piloto.' };
  if (b.miembros.some(m => m.id === id)) return { ok: false, motivo: 'Ya corre en tu banda.' };
  if (!b.fundada) b.fundada = true;
  let piso = pisoLibreDe(b, pisoPreferido);
  if (!piso) {
    const idx = b.miembros.findIndex(m => m.id === reemplazarId);
    if (idx < 0) return { ok: false, llena: true, motivo: `Tu banda ya tiene ${MAX_MIEMBROS} pilotos (3 por rango). Elige a quién sustituir.` };
    piso = b.miembros[idx].piso;
    b.miembros.splice(idx, 1);
  }
  b.miembros.push({ id, piso, nivel: 1, carreras: 0, victorias: 0 });
  if (b.activo === 'polvo' || b.activo === 'guaci' || !b.miembros.some(m => m.id === b.activo)) {
    b.activo = id;
    e.aliado = id;
  }
  return { ok: true, miembro: b.miembros.at(-1) };
}

/** Sube o baja un miembro entre los pisos 1, 2 y 3 (si el destino está lleno, intercambia con el último de ese piso) */
export function moverPisoMiembro(e, id, nuevoPiso) {
  const b = e.banda;
  if (!b || ![1, 2, 3].includes(nuevoPiso)) return false;
  const m = b.miembros.find(q => q.id === id);
  if (!m || m.piso === nuevoPiso) return false;
  const destino = b.miembros.filter(q => q.piso === nuevoPiso);
  if (destino.length >= MAX_POR_PISO) destino[destino.length - 1].piso = m.piso;
  m.piso = nuevoPiso;
  return true;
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

/**
 * Bonificaciones reales de tu pirámide de 4 pisos:
 * - Piso 1 (Calle): +4 % Respeto por miembro (+15 % al completar 3/3)
 * - Piso 2 (Taller): −4 % descuento en piezas/coches por miembro (−15 % al completar 3/3)
 * - Piso 3 (Élite): +7 % dinero en carreras por miembro (+25 % al completar 3/3) + extra de destreza en pista
 */
export function bonusBanda(e) {
  const b = e?.banda || nuevaBanda();
  const p1 = b.miembros.filter(m => m.piso === 1).length;
  const p2 = b.miembros.filter(m => m.piso === 2).length;
  const p3 = b.miembros.filter(m => m.piso === 3).length;
  const multRespeto = 1 + (p1 >= 3 ? .15 : p1 * .04);
  const descuentoTaller = Math.min(.28, (p2 >= 3 ? .15 : p2 * .04) + (b.contratos || 0) * .02);
  const multDinero = 1 + (p3 >= 3 ? .25 : p3 * .07);
  const miembroActivo = b.miembros.find(m => m.id === e?.aliado) || b.miembros.find(m => m.id === b.activo) || null;
  const destrezaExtra = miembroActivo ? (miembroActivo.nivel - 1) * .016 + (miembroActivo.piso - 1) * .01 : 0;
  return { descuentoTaller, multRespeto, multDinero, miembroActivo, destrezaExtra, pisos: { 1: p1, 2: p2, 3: p3 } };
}

/**
 * Puntúa una ronda de la Temporada Profesional de 10 carreras (10 pilotos en tabla: PUNTOS_CAMP = [25,18,15,12,10,8,6,4,2,1]).
 * Si la carrera corre con menos de 10 coches en pista, los puestos restantes de la clasificación oficial se simulan con consistencia.
 */
export function puntuarRonda(e, roundId, puesto, gana, puestoAliado = 0, ordenIds = null) {
  const R = CAMPEONATO.find(q => q.id === roundId);
  if (!R) return null;
  if (!e.campeonato || !e.campeonato.pilotos || e.campeonato.pilotos.length !== 10) {
    e.campeonato = nuevoCampeonato(pilotosTemporada(e));
  }
  const c = e.campeonato;
  const pilotos = c.pilotos;
  const pReal = Math.max(1, Math.min(10, Math.trunc(puesto || (gana ? 1 : 6))));
  const ptsBase = PUNTOS_CAMP[pReal - 1] || 0;
  const bonoEquipo = R.equipoPuntos && puestoAliado > 0 && puestoAliado <= 4 ? Math.max(2, 6 - puestoAliado) : 0;
  const pts = ptsBase + bonoEquipo;

  const antes = c.rondas[roundId];
  const mejora = !antes || pts > antes.pts;
  if (mejora) {
    c.puntos.tu = (c.puntos.tu || 0) + (pts - (antes?.pts || 0));
    if (!antes) {
      // Ordenar los otros 9 pilotos profesionales (respetando orden real en pista si se pasó, y con Vargas siempre peleando arriba)
      const otros = pilotos.filter(id => id !== 'tu');
      const enPista = Array.isArray(ordenIds) ? ordenIds.filter(id => id && id !== 'tu' && otros.includes(id)) : [];
      const resto = otros.filter(id => !enPista.includes(id)).sort((a, b) => {
        const pa = a === 'vargas' ? (R.contraVargas && gana ? 2 : -10) : ((a.charCodeAt(0) * 3 + R.ronda * 7) % 13);
        const pb = b === 'vargas' ? (R.contraVargas && gana ? 2 : -10) : ((b.charCodeAt(0) * 3 + R.ronda * 7) % 13);
        return pa - pb;
      });
      const ordenRivales = [...enPista, ...resto];
      let slot = 0;
      for (const id of ordenRivales) {
        if (slot + 1 === pReal) slot++;
        if (slot < PUNTOS_CAMP.length) {
          c.puntos[id] = (c.puntos[id] || 0) + PUNTOS_CAMP[slot];
        }
        slot++;
      }
    }
    c.rondas[roundId] = { puesto: pReal, pts, gana: !!gana };
  }
  return { pts, bonoEquipo, total: c.puntos.tu, tabla: tablaCampeonato(e) };
}

export function tablaCampeonato(e) {
  const c = e?.campeonato || nuevoCampeonato(pilotosTemporada(e));
  const pilotos = c.pilotos?.length === 10 ? c.pilotos : PILOTOS_CAMP_BASE;
  return pilotos
    .map(id => ({ id, pts: c.puntos?.[id] || 0 }))
    .sort((a, b) => b.pts - a.pts || (a.id === 'vargas' ? -1 : b.id === 'vargas' ? 1 : a.id === 'tu' ? -1 : b.id === 'tu' ? 1 : 0));
}

export const rondasHechas = e => CAMPEONATO.filter(r => !!(e?.campeonato?.rondas?.[r.id] || e?.hechas?.[r.id])).length;
export const temporadaCompleta = e => rondasHechas(e) >= CAMPEONATO.length;
export const ganaTemporada = e => temporadaCompleta(e) && tablaCampeonato(e)[0]?.id === 'tu';
export const proximaRonda = e => CAMPEONATO.find(r => !(e?.campeonato?.rondas?.[r.id] || e?.hechas?.[r.id])) || CAMPEONATO.at(-1);

/** Permite reiniciar la Temporada Profesional de 10 rondas (p. ej. si terminaste 2º por puntos detrás de Vargas) */
export function reiniciarTemporada(e) {
  const intentos = (e.campeonato?.intentos || 0) + 1;
  e.campeonato = nuevoCampeonato(pilotosTemporada(e));
  e.campeonato.intentos = intentos;
  for (const r of CAMPEONATO) delete e.hechas[r.id];
  return e.campeonato;
}

// Aliases ligeros de compatibilidad para cualquier módulo/test antiguo que los importe
export const RANGOS = [];
export const REQUISITO_LIDER = Object.fromEntries(JEFES_IDS.map((id, i) => [CORREDOR_DE[id].banda, 1860 + i * 80]));
export const TIPOS_SECUNDARIA = {};
export const MAPA_SECUNDARIAS = {};
export const IDS_SECUNDARIAS = [];
export const tipoSecundaria = () => null;
export const TOP_BLOQUEADO_REF = TOP_BLOQUEADO;
