// Adónde ir: la ficha de cualquier sitio y lo que toca ahora en la temporada.
import { BANDAS, CORREDOR_DE, prueba, puestoJugador, TOTAL_RANKING } from './conquista.js';
import { MODOS } from './carrera.js';
import { TIENDAS } from './lugares.js';
import { ruta } from './rutas.js';
import { abiertaDe, cuando, pasoDe, secundaria } from './camino.js';

export const OFRECE = {
  taller: 'Mejorar, cambiar de coche y personalizar',
  coches: 'Comprar coches',
  pintura: 'Color y vinilos',
  ruedas: 'Llantas, altura y pinzas',
  piezas: 'Alerón, capó, escape y matrícula',
  luces: 'Luz del suelo, faros y lunas',
  gasolina: 'Llena el turbo y arregla la chapa',
  equipo: 'Tu banda y quién corre contigo',
  escuela: 'Practicar las maniobras paso a paso',
  emisora: 'Ajustes y escenas vistas',
  ferri: 'Carreras libres en otras islas',
};

export function detalle(e, id) {
  const T = TIENDAS[id];
  if (T) { const k = id.replace(/\d$/, ''); return { id, tienda: k, titulo: T.nombre, donde: '', que: OFRECE[k], quien: null, icono: k, color: T.color }; }
  const S = secundaria(id); if (S) return { id, titulo: S.titulo, donde: 'Misión secundaria', que: S.txt, quien: S.quien, icono: S.icono, color: '#62e86b' };
  const q = abiertaDe(e, id);
  if (q?.tipo === 'copa') return { id, titulo: q.copa, donde: `${q.banda ? BANDAS[q.banda].nombre : 'Ciudad Circuito'} · ${ruta(q.circuito).nombre}`, que: q.txt, quien: q.banda ? BANDAS[q.banda].jefe.toLowerCase() : 'vargas', icono: q.banda || 'final', color: q.color };
  if (q) return { id, titulo: q.titulo, donde: q.rival ? ruta(CORREDOR_DE[q.rival].circuito).nombre : TIENDAS[q.tienda].nombre, que: q.txt, quien: q.rival || null, icono: q.tienda || 'circuito', color: '#ffc21a' };
  const P = prueba(e, id); return { id: P.id, titulo: P.nombre, donde: ruta(P.circuito).nombre, que: MODOS[P.modo]?.nombre || 'Carrera', quien: P.quien, icono: P.apuesta ? 'apuesta' : P.modo, color: P.apuesta ? '#ffe14a' : P.banda && BANDAS[P.banda] ? BANDAS[P.banda].color : '#3fe6d2' };
}

export function objetivo(h, e) { const q = pasoDe(e); return { ...detalle(e, q.id), id: q.id, titulo: q.titulo, sobre: `${cuando(e)} · Puesto ${puestoJugador(e)} de ${TOTAL_RANKING}`, txt: q.txt }; }
