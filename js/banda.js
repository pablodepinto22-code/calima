// Tu Propia Banda (pirámide de 4 pisos: Tú como Jefe + 3 por piso = 9 plazas)
// Solo reglas y datos.
import { revisarMision } from './misiones.js';
import { CORREDOR_DE } from './ranking.js';

export const MAX_POR_PISO = 3;
export const PISOS_BANDA = 3; // Pisos 1, 2 y 3 (el Piso 4 eres Tú como Jefe)
export const MAX_MIEMBROS = MAX_POR_PISO * PISOS_BANDA; // 9 pilotos reclutables + Tú = 10, igual que las 6 bandas
export const NIVEL_MIEMBRO_MAX = 5;

export const INFO_PISOS = {
  4: { piso: 4, nombre: 'Líder · Cúpula', corto: 'Líder', bono: 'Tú diriges la banda y eliges al compañero que sale a pista.' },
  3: { piso: 3, nombre: 'Rango III · Élite', corto: 'Rango III', bono: '+7 % dinero por piloto (+25 % al llenar 3/3) y apoyo de élite.' },
  2: { piso: 2, nombre: 'Rango II · Taller', corto: 'Rango II', bono: '−4 % en piezas y coches por piloto (−15 % al llenar 3/3).' },
  1: { piso: 1, nombre: 'Rango I · Base', corto: 'Rango I', bono: '+3 % dinero por piloto (+12 % al llenar 3/3).' },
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

export const nuevaBanda = () => ({
  fundada: false,
  nombre: 'Línea Negra',
  color: 'brasa',
  emblema: 'tu',
  miembros: [], // [{ id, piso: 1|2|3, nivel: 1..5, carreras, victorias }]
  activo: 'guaci',
  vales: 0,
  contratos: 0,
  carrerasBanda: 0,
});

export const esReclutable = id => {
  const c = CORREDOR_DE[id];
  return !!c && c.piso < 4;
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
  b.activo = g.activo === 'polvo' || g.activo === 'guaci' || b.miembros.some(m => m.id === g.activo) ? g.activo : ('guaci');
  b.vales = Math.max(0, Math.min(30, Math.trunc(Number(g.vales) || 0)));
  b.contratos = Math.max(0, Math.min(12, Math.trunc(Number(g.contratos) || 0)));
  b.carrerasBanda = Math.max(0, Math.trunc(Number(g.carrerasBanda) || 0));
  return b;
}

export function puedeFundarBanda(e) {
  return !e.banda?.fundada && (e.victorias || 0) >= 1;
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
    b.activo = b.miembros[0]?.id || 'guaci';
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
 * - Piso 1 (Calle): +3 % dinero por miembro (+12 % al completar 3/3)
 * - Piso 2 (Taller): −4 % descuento en piezas/coches por miembro (−15 % al completar 3/3)
 * - Piso 3 (Élite): +7 % dinero en carreras por miembro (+25 % al completar 3/3) + extra de destreza en pista
 */
export function bonusBanda(e) {
  const b = e?.banda || nuevaBanda();
  const p1 = b.miembros.filter(m => m.piso === 1).length;
  const p2 = b.miembros.filter(m => m.piso === 2).length;
  const p3 = b.miembros.filter(m => m.piso === 3).length;
  const descuentoTaller = Math.min(.28, (p2 >= 3 ? .15 : p2 * .04) + (b.contratos || 0) * .02);
  const multDinero = 1 + (p3 >= 3 ? .25 : p3 * .07) + (p1 >= 3 ? .12 : p1 * .03);
  const miembroActivo = b.miembros.find(m => m.id === e?.aliado) || b.miembros.find(m => m.id === b.activo) || null;
  const destrezaExtra = miembroActivo ? (miembroActivo.nivel - 1) * .016 + (miembroActivo.piso - 1) * .01 : 0;
  return { descuentoTaller, multDinero, miembroActivo, destrezaExtra, pisos: { 1: p1, 2: p2, 3: p3 } };
}
