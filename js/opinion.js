// Lo que se manda al pulsar «Enviar opinión»: tres huecos para escribir y los datos que ayudan a arreglar algo. Lo envía quien juega, con la aplicación que elija, y antes lo ve entero.
// No lleva ni el nombre de quien juega ni su cara. Solo texto, sin pantalla.
import { ZONAS_MAPA } from './conquista.js';

/** El modelo de móvil, sacado de lo que el navegador ya dice de sí mismo */
export const modeloDe = agente => { const q = /Android ([\d.]+); ([^;)]+?)(?: Build\/[^;)]*)?(?:; wv)?\)/.exec(agente || ''); return q ? `${q[2].trim()}, Android ${q[1]}` : /iPhone|iPad|Windows|Mac OS X|Linux/.exec(agente || '')?.[0] || 'sin datos'; };
/** Lo que se ha jugado en este dispositivo. `hoy`: 'aaaa-mm-dd' */
export function revisarCuenta(g, hoy) { const n = v => Number.isFinite(v) ? Math.max(0, Math.min(1e6, v)) : 0, q = { minutos: n(g?.minutos), dias: Math.floor(n(g?.dias)), ultimo: typeof g?.ultimo === 'string' ? g.ultimo.slice(0, 10) : '' }; if (q.ultimo !== hoy) { q.dias++; q.ultimo = hoy; } return q; }
/** D: { version, agente, grafica, calidad, medidas, fps, pantalla, calor, cuenta, donde, e } */
export function escribirOpinion(D) {
  const e = D.e, L = [`Mi opinión de Rebufo ${D.version}`, '', 'Lo que más me ha gustado: ', 'Lo que cambiaría: ', 'Dónde me he atascado o lo he dejado: ', '', 'Datos para arreglar fallos:',
    `Móvil: ${modeloDe(D.agente)}`, `Gráfica: ${D.grafica || 'sin datos'}`, `Gráficos: ${D.calidad}${D.medidas ? `, ${D.medidas.join(' × ')}` : ''}${D.fps ? `, ${Math.round(D.fps)} FPS` : ''}${D.pantalla ? `, pantalla ${Math.round(D.pantalla)} Hz` : ''}${D.calor ? `, calor ${D.calor}` : ''}`,
    `He jugado ${Math.round(D.cuenta.minutos)} minutos en ${D.cuenta.dias} ${D.cuenta.dias === 1 ? 'día' : 'días'}`, `Carreras: ${e.pruebas} corridas y ${e.victorias} ganadas. Territorios: ${e.mias.length} de ${Object.keys(ZONAS_MAPA).length}. Jefes: ${e.rendidas.length} de 6`, `Estaba en: ${D.donde}`];
  return L.join('\n');
}
