// Volver a donde estabas: dónde se dejó el coche y si quedó una carrera a medias. Sin gráficos
import { hipo } from './hipo.js';

const vale = k => typeof k === 'string' && k.length > 0 && k.length < 40;
/** Lo que se guarda: { x, z, rumbo } y la última carrera, si aún no has vuelto a rodar por la calle. id: quedó a medias. en: acabó */
export function revisarSitio(s) {
  if (!s || typeof s !== 'object' || ![s.x, s.z, s.rumbo].every(Number.isFinite) || hipo(s.x, s.z) > 1e5) return null;
  return { x: s.x, z: s.z, rumbo: s.rumbo, ...(vale(s.id) ? { id: s.id } : vale(s.en) ? { en: s.en } : {}) };
}
const redondo = v => Math.round(v * 100) / 100;
/** Dónde está un coche, si es un buen sitio para volver a salir: en la calle, y no dentro de un callejón, un atajo o el campo. Si no, null */
export function sitioDeCoche(P, c, id = null) {
  if (!P || !c || !P.en(c.x, c.z)) return null; const { calle } = P.calleLejos(c.x, c.z, {}); if (!calle || calle.callejon || calle.medio) return null;
  return revisarSitio({ x: redondo(c.x), z: redondo(c.z), rumbo: redondo(c.rumbo), id });
}
/** Dónde sale el coche al abrir la calle: en la puerta de la carrera que se estaba corriendo; donde se dejó; si no se sabe, en la última prueba ganada; y si no hay ninguna, en el taller */
export function dondeSalir(guardado, sitios, hechas = {}) {
  const suya = guardado && sitios.find(q => q.id === (guardado.id || guardado.en)); if (suya) return { x: suya.x, z: suya.z, rumbo: suya.rumbo }; if (guardado) return guardado; const L = Object.keys(hechas); for (let i = L.length; i--;) { const s = sitios.find(q => q.id === L[i]); if (s) return { x: s.x, z: s.z, rumbo: s.rumbo }; }
  const T = sitios.find(s => s.id === 'taller'); return { x: T.x, z: T.z, rumbo: T.rumbo, exacto: true };
}
