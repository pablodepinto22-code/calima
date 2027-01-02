// Las carreras de cada zona de la isla: de aquí salen los circuitos de las copas y de las apuestas. Solo datos.
import { ruta } from './rutas.js';

const CON_VUELTAS = { circuito: true };
const zona = (nombre, banda, ...L) => ({ nombre, banda, pruebas: L.map(([modo, circuito, hora, n]) => ({ modo, circuito, hora, vueltas: CON_VUELTAS[modo] ? n : undefined, desde: CON_VUELTAS[modo] ? null : n ?? null })) });
/** Dieciocho zonas, tres por distrito, con cuatro carreras cada una */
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
for (const [z, Q] of Object.entries(ZONAS_MAPA)) Q.pruebas.forEach((q, k) => { q.id = `${z}.${k + 1}`; q.zona = z; q.nombre = ruta(q.circuito).nombre; });
export const PRUEBAS = Object.fromEntries(Object.values(ZONAS_MAPA).flatMap(Q => Q.pruebas.map(q => [q.id, q])));
