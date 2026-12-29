// Adónde hay que ir: lo que toca ahora y lo que también puedes hacer, dicho en una frase. Lo usan el mapa y la tarjeta de la calle. Sin pantalla.
import { BANDAS, dueloListo, dueno, porGanar, prueba, PRUEBAS, retoDe, terminada, ZONAS_MAPA, zonasDe } from './conquista.js';
import { MODOS } from './carrera.js';
import { PELDANOS } from './escalera.js';
import { siguiente } from './historia.js';
import { TIENDAS } from './lugares.js';
import { barata, guiando, paso } from './primeros.js';

/** Qué se va a buscar a cada tienda */
export const OFRECE = {
  taller: 'Mejorar, cambiar de coche y personalizar', coches: 'Comprar coches nuevos', pintura: 'Color y vinilos', ruedas: 'Llantas, altura y pinzas', piezas: 'Alerón, capó, escape y matrícula', luces: 'Luz del suelo, faros y lunas',
  gasolina: 'Llena el turbo y arregla la chapa', equipo: 'Elegir quién corre contigo', escuela: 'Practicar las maniobras', emisora: 'Ajustes y escenas ya vistas', ferri: 'Carreras en otras islas',
};
/** Lo que se cuenta de un sitio: { id, titulo, donde, que, quien, icono, color } */
export function detalle(e, id) {
  const T = TIENDAS[id]; if (T) { const k = id.replace(/\d$/, ''); return { id, tienda: k, titulo: T.nombre, donde: '', que: OFRECE[k], quien: null, icono: k, color: T.color }; }
  if (id === 'vuelta') return { id, titulo: 'La Vuelta de Calima', donde: 'Ciudad Circuito', que: 'Dos vueltas contra Polvo', quien: 'polvo', icono: 'final', color: '#ff6a5a' };
  const P = prueba(e, id), B = BANDAS[P.banda], Z = P.zona && ZONAS_MAPA[P.zona], que = MODOS[P.modo].nombre;
  if (P.final) return { id, titulo: `Contra ${B.jefe}`, donde: 'Ciudad Circuito', que, quien: null, icono: P.modo, color: B.color };
  if (!Z) return { id, titulo: P.modo === 'duelo' ? `El hilo de ${B.jefe}` : `Cara a cara con ${B.jefe}`, donde: B.nombre, que: P.modo === 'duelo' ? 'Tira del hilo' : 'Los dos a solas', quien: B.jefe.toLowerCase(), icono: P.modo === 'duelo' ? 'duelo' : 'cara', color: B.color };
  if (P.defensa) return { id, titulo: `Defiende ${Z.nombre}`, donde: B.nombre, que: 'Queda entre los dos primeros', quien: null, icono: 'defensa', color: '#ff4a5f' };
  const Q = PELDANOS[PRUEBAS[P.id].quien]; return { id: P.id, titulo: `Reta a ${Q.nombre}`, donde: `${Z.nombre}, de ${B.nombre}`, que, quien: Q.id, icono: Q.manda ? 'mando' : P.modo, color: B.color };
}
/** Lo que toca ahora. sobre: la línea de encima; txt: por qué */
export function objetivo(h, e) { const G = paso(h, e), S = G ? null : siguiente(h, e), D = detalle(e, G?.sitio || S.id); return { ...D, ...(G && D.tienda ? { titulo: G.titulo } : {}), sobre: G ? `Paso ${G.n} de ${G.de}` : 'Ahora toca', txt: G?.txt || S.txt }; }
/** Otras cosas que merecen la pena, tres como mucho */
export function tambien(h, e) {
  const O = objetivo(h, e), L = []; if (e.pulso && O.id !== e.pulso.zona + '.d') { const D = detalle(e, e.pulso.zona + '.d'); L.push({ ...D, sub: `${D.donde} quiere quitártelo`, urge: true }); }
  if (!O.tienda && e.pruebas && e.bolsa.dinero >= barata(e)) L.push({ ...detalle(e, 'taller'), titulo: 'Mejorar tu coche', sub: 'Tienes dinero para otra pieza' });
  if (!guiando(e) && !terminada(e)) for (const b of Object.keys(BANDAS).filter(q => !e.rendidas.includes(q) && (O.tienda || q !== prueba(e, O.id).banda)).sort((p, q) => BANDAS[p].suelo - BANDAS[q].suelo)) {
    if (L.length > 2) break; const listo = dueloListo(e, b), n = zonasDe(b).filter(z => dueno(e, z) === 'tu').length, id = listo ? retoDe(e, b) : porGanar(e, zonasDe(b).find(z => dueno(e, z) !== 'tu')); L.push({ ...detalle(e, id), icono: b, titulo: listo ? `Retar a ${BANDAS[b].jefe}` : `Ir a por ${BANDAS[b].nombre}`, sub: listo ? 'Ya acepta el cara a cara' : n ? `Llevas ${n} de sus 3 territorios` : `Empieza por ${ZONAS_MAPA[id.split('.')[0]].nombre}` });
  }
  return L.slice(0, 3);
}
