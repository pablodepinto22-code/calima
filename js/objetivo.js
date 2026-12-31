// Adónde hay que ir en el nuevo mundo abierto: Respeto, Tu Banda, Líderes, 48 secundarias útiles y el Campeonato de 10 rondas.
import { BANDAS, CAMPEONATO, dueloListo, proxima, proximaRonda, prueba, PRUEBAS, rangoDe, REQUISITO_LIDER, retoDe, terminada, tipoSecundaria, ZONAS_MAPA } from './conquista.js';
import { puedeFundarBanda } from './banda.js';
import { MODOS } from './carrera.js';
import { PELDANOS } from './escalera.js';
import { siguiente } from './historia.js';
import { TIENDAS } from './lugares.js';
import { barata } from './primeros.js';

export const OFRECE = {
  taller: 'Mejorar, cambiar de coche y personalizar',
  coches: 'Comprar coches nuevos',
  pintura: 'Color y vinilos',
  ruedas: 'Llantas, altura y pinzas',
  piezas: 'Alerón, capó, escape y matrícula',
  luces: 'Luz del suelo, faros y lunas',
  gasolina: 'Llena el turbo y arregla la chapa',
  equipo: 'Gestionar tu banda y compañero',
  escuela: 'Practicar las maniobras',
  emisora: 'Ajustes y escenas ya vistas',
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
  const P = prueba(e, id), B = BANDAS[P.banda], Z = P.zona && ZONAS_MAPA[P.zona], que = MODOS[P.modo].nombre;
  if (!Z) {
    return {
      id,
      titulo: P.modo === 'duelo' ? `Duelo contra ${B.jefe}` : `Retar a ${B.jefe}`,
      donde: B.nombre,
      que: P.modo === 'duelo' ? 'Uno contra uno por el distrito' : 'Prueba previa del líder',
      quien: B.jefe.toLowerCase(),
      icono: P.modo === 'duelo' ? 'duelo' : 'cara',
      color: B.color,
    };
  }
  const Q = PELDANOS[PRUEBAS[P.id].quien];
  const sec = tipoSecundaria(P.id);
  return {
    id: P.id,
    titulo: sec ? `${sec.corto}: ${Q.nombre}` : `Reta a ${Q.nombre}`,
    donde: `${Z.nombre} (${B.nombre})`,
    que: sec ? `${que} · ${sec.beneficio}` : que,
    quien: Q.id,
    icono: sec?.id === 'fichaje' ? 'mando' : sec?.id === 'taller' ? 'taller' : sec?.id === 'velocidad' ? 'radares' : P.modo,
    color: sec ? sec.color : B.color,
  };
}

export function objetivo(h, e) {
  const S = siguiente(h, e);
  const D = detalle(e, S.id);
  const R = rangoDe(e);
  return {
    ...D,
    sobre: terminada(e) ? 'Campeonato de Calima' : `Rango ${R.nombre} · ${e.respeto || 0} Respeto`,
    txt: S.txt,
  };
}

export function tambien(h, e) {
  const O = objetivo(h, e), L = [];
  if (puedeFundarBanda(e)) {
    L.push({ ...detalle(e, 'equipo'), titulo: 'Funda tu propia banda', sub: 'Elige nombre, color y empieza a fichar pilotos', urge: true });
  }
  if (!O.tienda && e.pruebas && e.bolsa.dinero >= barata(e)) {
    L.push({ ...detalle(e, 'taller'), titulo: 'Mejorar tu coche', sub: 'Tienes dinero para subir piezas en el taller' });
  }
  if (!terminada(e)) {
    // Sugerir secundarias útiles variadas (fichaje, taller, respeto) aún no ganadas
    for (const tipo of ['fichaje', 'respeto', 'taller', 'velocidad']) {
      if (L.length >= 3) break;
      const id = Object.keys(PRUEBAS).find(k => k !== O.id && !e.hechas[k] && tipoSecundaria(k)?.id === tipo);
      if (id) {
        const D = detalle(e, id);
        L.push({ ...D, sub: tipoSecundaria(id).beneficio });
      }
    }
    // O líderes ya listos para retar
    for (const b of Object.keys(BANDAS).sort((a, q) => REQUISITO_LIDER[a] - REQUISITO_LIDER[q])) {
      if (L.length >= 3) break;
      if (dueloListo(e, b) && retoDe(e, b) !== O.id) {
        const id = retoDe(e, b);
        L.push({ ...detalle(e, id), icono: b, titulo: `Desafiar a ${BANDAS[b].jefe}`, sub: `Ya tienes los ${REQUISITO_LIDER[b]} de Respeto` });
      }
    }
  } else {
    const r = proximaRonda(e);
    if (r && r.id !== O.id) L.push({ ...detalle(e, r.id), sub: `Ronda ${r.ronda} de 10 en Ciudad Circuito` });
  }
  return L.slice(0, 3);
}
