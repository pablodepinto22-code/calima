// Adónde ir en el sistema de Ranking de 100 corredores, pirámides de 4 pisos y Temporada de Ciudad Circuito.
import {
  BANDAS, CAMPEONATO, categoriaDe, CORREDOR_DE, nombreRango, proximaRonda, prueba, puestoJugador,
  rivalesDisponibles, tablaRanking, terminada, TOTAL_RANKING,
} from './conquista.js';
import { puedeFundarBanda } from './banda.js';
import { MODOS } from './carrera.js';
import { siguiente } from './historia.js';
import { TIENDAS } from './lugares.js';
import { barata } from './primeros.js';
import { ruta } from './rutas.js';

export const OFRECE = {
  taller: 'Mejorar, cambiar de coche y personalizar',
  coches: 'Comprar coches de clases superiores',
  pintura: 'Color y vinilos',
  ruedas: 'Llantas, altura y pinzas',
  piezas: 'Alerón, capó, escape y matrícula',
  luces: 'Luz del suelo, faros y lunas',
  gasolina: 'Llena el turbo y arregla la chapa',
  equipo: 'Gestionar tu banda de 4 rangos y compañero',
  escuela: 'Practicar las maniobras paso a paso',
  emisora: 'Ajustes y archivo de escenas vistas',
  ferri: 'Carreras libres en otras islas',
};

export function detalle(e, id) {
  const T = TIENDAS[id];
  if (T) {
    const k = id.replace(/\d$/, '');
    return { id, tienda: k, titulo: T.nombre, donde: '', que: OFRECE[k], quien: null, icono: k, color: T.color };
  }
  const R = CAMPEONATO.find(q => q.id === id) || (id === 'vuelta' ? CAMPEONATO[9] : null);
  if (R) {
    return {
      id: R.id,
      titulo: `Ronda ${R.ronda}/10 · ${R.nombre}`,
      donde: 'Ciudad Circuito',
      que: R.sub,
      quien: R.contraVargas ? 'vargas' : BANDAS[R.banda].jefe.toLowerCase(),
      icono: 'final',
      color: '#ff5a4f',
    };
  }
  const rid = id?.startsWith('rival:') ? id.slice(6) : CORREDOR_DE[id] ? id : null;
  if (rid && CORREDOR_DE[rid]) {
    const tabla = tablaRanking(e);
    const r = tabla.find(f => f.id === rid) || { ...CORREDOR_DE[rid], puesto: CORREDOR_DE[rid].puestoBase };
    const B = r.banda ? BANDAS[r.banda] : null;
    const que = MODOS[r.modo]?.nombre || 'Carrera';
    return {
      id: 'rival:' + r.id,
      titulo: `#${r.puesto} · ${r.nombre}`,
      donde: B ? `${B.nombre} · ${nombreRango(r.piso)} (${ruta(r.circuito).nombre})` : `Sin banda (${ruta(r.circuito).nombre})`,
      que: r.piso === 4 ? `Líder del Top 7 · ${que}` : que,
      quien: r.id,
      icono: r.piso === 4 ? 'cara' : r.modo,
      color: B ? B.color : '#3fe6d2',
    };
  }
  const P = prueba(e, id);
  return {
    id: P.id,
    titulo: P.nombre,
    donde: ruta(P.circuito).nombre,
    que: MODOS[P.modo]?.nombre || 'Carrera',
    quien: P.quien,
    icono: P.modo,
    color: P.banda && BANDAS[P.banda] ? BANDAS[P.banda].color : '#3fe6d2',
  };
}

export function objetivo(h, e) {
  const S = siguiente(h, e);
  const D = detalle(e, S.id);
  const p = puestoJugador(e);
  const cat = categoriaDe(p);
  return {
    ...D,
    sobre: terminada(e)
      ? `Top 10 Profesional (#${p}) · Ciudad Circuito`
      : p > TOTAL_RANKING
        ? `Fuera del Top 100 · ${e.respeto || 0} Respeto`
        : `Puesto #${p} (${cat.nombre}) · ${e.respeto || 0} Respeto`,
    txt: S.txt,
  };
}

export function tambien(h, e) {
  const O = objetivo(h, e), L = [];
  if (puedeFundarBanda(e)) {
    L.push({ ...detalle(e, 'equipo'), titulo: 'Funda tu banda de 4 rangos', sub: 'Elige nombre, color y coloca a tus fichajes', urge: true });
  }
  if (!O.tienda && e.pruebas && e.bolsa.dinero >= barata(e)) {
    L.push({ ...detalle(e, 'taller'), titulo: 'Mejorar tu coche', sub: 'Sube piezas en el taller para aguantar a los de arriba' });
  }
  const disp = rivalesDisponibles(e).filter(r => ('rival:' + r.id) !== O.id && !r.vencido && r.reto.tipo !== 'inferior');
  const salto = disp.find(r => r.reto.tipo === 'piramide');
  if (salto && L.length < 3) {
    L.push({ ...detalle(e, 'rival:' + salto.id), sub: salto.reto.motivo, urge: true });
  }
  if (terminada(e)) {
    const r = proximaRonda(e);
    if (r && r.id !== O.id && L.length < 3) L.push({ ...detalle(e, r.id), sub: `Temporada Profesional · Ronda ${r.ronda}/10` });
  }
  return L.slice(0, 3);
}
