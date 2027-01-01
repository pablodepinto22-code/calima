// Encargos que hace tu banda sin ti: mandas a alguien, corres tus carreras y vuelve con lo que haya conseguido. Solo reglas.
import { azar } from './ruido.js';
import { ganar } from './economia.js';
import { sueldo, sumarRespeto } from './calle.js';

// carreras: cuántas corres tú mientras está fuera. base: lo fácil que es. rango: el más bajo que puede ir. paga: en sueldos (calle.js)
export const MISIONES = {
  vigilar: { nombre: 'Vigilar los entrenos', texto: 'Apunta cómo corren los de arriba.', icono: 'vigia', carreras: 2, base: .74, rango: 1, paga: .2, respeto: 12 },
  reparto: { nombre: 'Repartir piezas', texto: 'Lleva recambios a los talleres de la isla.', icono: 'taller', carreras: 3, base: .62, rango: 1, paga: 1.2, respeto: 0 },
  exhibicion: { nombre: 'Carrera de exhibición', texto: 'Corre en otra isla con los colores de tu banda.', icono: 'circuito', carreras: 4, base: .46, rango: 2, paga: 1.5, respeto: 10, vales: 1 },
  patrocinio: { nombre: 'Cerrar un patrocinador', texto: 'Convence a una marca para que os rebaje el material.', icono: 'equipo', carreras: 5, base: .34, rango: 3, paga: .6, respeto: 0, contratos: 1 },
};
export const MAX_FUERA = 3, TOPE_CONTRATOS = 12, TOPE_VALES = 30;
export const fuera = e => (e.banda?.miembros || []).filter(m => m.mision);
/** Lo que tiene de salir bien, de 0 a 1 */
export const acierto = (m, id) => Math.min(.95, MISIONES[id].base + (m.nivel - 1) * .08 + (m.piso - 1) * .05);
/** Por qué no puede ir, o null */
export function pega(e, m, id) {
  const M = MISIONES[id]; if (!M) return 'No existe';
  if (m.mision) return 'Ya está fuera';
  if (e.aliado === m.id) return 'Corre contigo: elige antes a otro';
  if (m.piso < M.rango) return `Pide Rango ${['', 'I', 'II', 'III'][M.rango]}`;
  if (fuera(e).length >= MAX_FUERA) return `Solo pueden estar fuera ${MAX_FUERA} a la vez`;
  return null;
}
export function mandar(e, quien, id) { const m = e.banda?.miembros.find(q => q.id === quien); if (!m || pega(e, m, id)) return false; m.mision = { id, faltan: MISIONES[id].carreras }; return true; }
export const revisarMision = g => g && Object.hasOwn(MISIONES, g.id) ? { id: g.id, faltan: Math.max(1, Math.min(MISIONES[g.id].carreras, Math.trunc(Number(g.faltan)) || 1)) } : null;

/** Has corrido una carrera: quien esté fuera está más cerca de volver. Devuelve lo que han traído, con el formato de resolver() */
export function avanzarMisiones(e) {
  const pasa = [];
  for (const [k, m] of fuera(e).entries()) {
    if (--m.mision.faltan > 0) continue; const id = m.mision.id, M = MISIONES[id], r = azar((e.semilla || 7) * 7919 + e.pruebas * 104729 + k * 1299709); delete m.mision; r(); const bien = r() < acierto(m, id), b = e.banda;
    const q = { tipo: 'mision', quien: m.id, id, bien, dinero: 0, respeto: 0, vales: 0, contratos: 0 };
    if (bien) { q.dinero = ganar(e.bolsa, Math.round(sueldo(e) * M.paga / 10) * 10); q.respeto = sumarRespeto(e, M.respeto); if (M.vales) { q.vales = M.vales; b.vales = Math.min(TOPE_VALES, b.vales + M.vales); } if (M.contratos && b.contratos < TOPE_CONTRATOS) { q.contratos = M.contratos; b.contratos += M.contratos; } } pasa.push(q);
  }
  return pasa;
}
