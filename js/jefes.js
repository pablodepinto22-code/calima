// Cómo es cada jefe por fuera: su coche vestido a su manera. Cómo conduce está en piloto.js y cómo habla, en radio.js. Solo datos.
import { ALIADOS, BANDAS, POLVO, VARGAS } from './conquista.js';
import { revisarEstilo } from './garaje.js';
import { PELDANOS } from './escalera.js';
import { ZONAS_MAPA } from './conquista.js';

const E = (color, acabado, vinilo, va, vb, llanta, tinte, pinza, neon, placa, mas = {}) => ({ color, acabado, vinilo, va, vb, llanta, tinte, pinza, neon, placa, talla: 'grande', altura: 'baja', ...mas });
export const ESTILO_JEFE = {
  yaiza: E('tunera', 'perla', 'tuneras', 'salitre', 'tajinaste', 'trebol', 'blanco', 'rosa', 'rosa', 'RISCO', { ala: 'alta', capo: 'toma' }),
  mateo: E('tajinaste', 'brillo', 'tuneras', 'picon', 'retama', 'estrella', 'negro', 'rojo', 'fuego', 'NAVAJA', { ala: 'alta', capo: 'toma', lunas: 'ahumadas' }),
  doramas: E('marea', 'mate', 'ondas', 'arena', 'picon', 'campo', 'negro', 'mostaza', 'sol', 'BAJAMAR', { bajos: 'filo', altura: 'serie', capo: 'doble' }),
  tino: E('brasa', 'metal', 'grietas', 'picon', 'retama', 'erizo', 'dorado', 'amarillo', 'fuego', 'PICON', { capo: 'branquias', ala: 'doble' }),
  nira: E('salitre', 'perla', 'viento', 'alisio', 'plata', 'disco', 'plata', 'azul', 'cielo', 'NIRA 1', { lunas: 'espejo', ala: 'media', altura: 'suelo' }),
  ubay: E('laurel', 'satinado', 'bruma', 'basalto', 'verode', 'abanico', 'bronce', 'verde', 'no', 'NIEBLA', { lunas: 'negras', ala: 'labio' }),
  arminda: E('picon', 'brillo', 'isobaras', 'jacaranda', 'plata', 'aspa', 'grafito', 'blanco', 'violeta', 'KM 0', { ala: 'alta', bajos: 'aletines', lunas: 'ahumadas' }),
  bruno: E('basalto', 'mate', 'isobaras', 'salitre', 'plata', 'aspa', 'grafito', 'rojo', 'violeta', 'CRONO', { ala: 'alta', bajos: 'aletines', lunas: 'negras' }),
  polvo: E('arena', 'mate', 'estratos', 'tierra', 'basalto', 'cuenco', 'bronce', 'negro', 'no', 'POLVO', { lunas: 'negras', ala: 'doble', bajos: 'filo', altura: 'suelo' }),
  vargas: E('noche', 'metal', 'estratos', 'salitre', 'brasa', 'estrella', 'plata', 'rojo', 'fuego', 'RELOJ 1', { lunas: 'negras', ala: 'doble', bajos: 'filo', altura: 'suelo' }),
};
/** El estilo de quien se llama así en ese coche, o null si es uno más de la banda */
export const vestirJefe = (nombre, coche) => { const S = ESTILO_JEFE[(nombre || '').toLowerCase()]; return S ? revisarEstilo(coche, S) : null; };

/** Con qué coche aparece cada cual en la calle: { nombre, coche, pintura } */
export const CONDUCE = {
  candelaria: { nombre: 'Candelaria', coche: 'tabaiba', pintura: 'atardecer' }, guaci: { nombre: 'Guaci', coche: ALIADOS.guaci.otro, pintura: 'retama' },
  yaiza: { nombre: 'Yaiza', coche: 'pardela', pintura: 'tajinaste' }, arminda: { nombre: 'Arminda', coche: 'garoe', pintura: 'basalto' },
  ...Object.fromEntries(Object.values(BANDAS).map(B => [B.jefe.toLowerCase(), { nombre: B.jefe, coche: B.coche, pintura: B.pintura }])),
  ...Object.fromEntries(Object.values(PELDANOS).map(Q => [Q.id, { nombre: Q.nombre, coche: Q.coche, pintura: BANDAS[ZONAS_MAPA[Q.casa].banda].pintura }])),
  ines: { nombre: 'Inés', coche: 'cardon', pintura: 'retama' }, elio: { nombre: 'Inés', coche: 'cardon', pintura: 'retama' },
  polvo: { nombre: 'Polvo', coche: POLVO.coche, pintura: POLVO.pintura }, bentor: { nombre: 'Polvo', coche: POLVO.coche, pintura: POLVO.pintura },
  vargas: { nombre: 'Vargas', coche: VARGAS.coche, pintura: VARGAS.pintura },
};
