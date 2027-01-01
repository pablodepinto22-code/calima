// Lo que se manda al pulsar «Enviar opinión»: tres huecos para escribir y datos del dispositivo y Ranking.
import { puestoJugador, TOTAL_RANKING } from './conquista.js';

export const modeloDe = agente => { const q = /Android ([\d.]+); ([^;)]+?)(?: Build\/[^;)]*)?(?:; wv)?\)/.exec(agente || ''); return q ? `${q[2].trim()}, Android ${q[1]}` : /iPhone|iPad|Windows|Mac OS X|Linux/.exec(agente || '')?.[0] || 'sin datos'; };
export function revisarCuenta(g, hoy) { const n = v => Number.isFinite(v) ? Math.max(0, Math.min(1e6, v)) : 0, q = { minutos: n(g?.minutos), dias: Math.floor(n(g?.dias)), ultimo: typeof g?.ultimo === 'string' ? g.ultimo.slice(0, 10) : '' }; if (q.ultimo !== hoy) { q.dias++; q.ultimo = hoy; } return q; }
export function escribirOpinion(D) {
  const e = D.e, p = puestoJugador(e);
  const rank = p > TOTAL_RANKING ? 'Fuera del Top 100' : `#${p} de ${TOTAL_RANKING}`;
  const L = [`Mi opinión de Rebufo ${D.version}`, '', 'Lo que más me ha gustado: ', 'Lo que cambiaría: ', 'Dónde me he atascado o lo he dejado: ', '', 'Datos para arreglar fallos:',
    `Móvil: ${modeloDe(D.agente)}`, `Gráfica: ${D.grafica || 'sin datos'}`, `Gráficos: ${D.calidad}${D.medidas ? `, ${D.medidas.join(' × ')}` : ''}${D.fps ? `, ${Math.round(D.fps)} FPS` : ''}${D.pantalla ? `, pantalla ${Math.round(D.pantalla)} Hz` : ''}${D.calor ? `, calor ${D.calor}` : ''}`,
    `He jugado ${Math.round(D.cuenta.minutos)} minutos en ${D.cuenta.dias} ${D.cuenta.dias === 1 ? 'día' : 'días'}`, `Carreras: ${e.pruebas} corridas y ${e.victorias} ganadas. Ranking: ${rank} (${e.respeto || 0} Respeto). Mi banda: ${e.banda?.miembros?.length || 0}/9`, `Estaba en: ${D.donde}`];
  return L.join('\n');
}
