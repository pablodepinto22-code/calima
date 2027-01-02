// Los circuitos de cada distrito, para las copas y las apuestas. Solo datos: los sacan las carreras de siempre (ZONAS_MAPA, en zonas-mapa.js).
import { ruta } from './rutas.js';
import { ZONAS_MAPA } from './zonas-mapa.js';

const ESPECIALES = ['eliminacion', 'travesia', 'radares', 'tropel'];
/** circuito: los tres de vueltas, uno por zona. especial: las carreras con reglas propias que admiten diez coches. cortos y largos: todos los circuitos distintos del distrito, sin repetir por ir al revés */
export const CIRCUITOS_DE = {};
for (const Z of Object.values(ZONAS_MAPA)) { const D = CIRCUITOS_DE[Z.banda] ||= { circuito: [], especial: [], cara: [], cortos: [], largos: [] }; for (const { modo, circuito, hora, vueltas, desde } of Z.pruebas) { const q = { modo, circuito, hora, vueltas: vueltas ?? null, desde: desde ?? null }; if (modo === 'circuito') D.circuito.push(q); else if (modo === 'tropel') D.especial.push({ ...q, modo: 'circuito', vueltas: 1 }); else if (ESPECIALES.includes(modo)) D.especial.push(q); if (['circuito', 'travesia', 'caza'].includes(modo)) D.cara.push(q);
  const id = circuito.replace(/_r$/, ''), L = ruta(id).vueltas > 1 ? D.cortos : D.largos; if (!L.some(c => c.circuito === id)) L.push({ circuito: id, hora }); } }
