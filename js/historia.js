// Historia de Rebufo: el sabotaje en Ciudad Circuito, tu regreso desde fuera del Top 100,
// las 6 pirámides de 4 pisos, tu propia banda y la Temporada Profesional de 10 carreras contra Vargas.
import {
  BANDAS, campeon, categoriaDe, CORREDOR_DE, CORREDORES, nombreRango, polvoListo, proxima,
  puestoJugador, terminada, TOTAL_RANKING,
} from './conquista.js';
import { CAMPEONATO, proximaRonda, rondasHechas, temporadaCompleta } from './banda.js';
import { ESCENAS_CAPITULOS } from './capitulos.js';
import { ESCENAS_LLAVES } from './llaves.js';
import { CUANTOS } from './atajos.js';

export const GENTE = {
  tu: { nombre: 'Tú', oficio: 'Ex aspirante al título', color: '#ffc92e', casa: true },
  polvo: { nombre: 'Polvo', oficio: 'Leyenda retirada', color: '#e0b07a', casa: true },
  vargas: { nombre: 'Vargas', oficio: 'Campeón #1 de Calima', color: '#ff3548' },
  comentarista: { nombre: 'Comentarista', oficio: 'Cabina de Ciudad Circuito', color: '#3fe6d2' },
  candelaria: { nombre: 'Candelaria', oficio: 'Jefa de taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  yaiza: { nombre: 'Yaiza', oficio: 'Risco Vivo', color: '#ff4f93' },
  arminda: { nombre: 'Arminda', oficio: 'Kilómetro Cero', color: '#b592ff' },
  bentor: { nombre: 'Bentor', oficio: 'Veterano', color: '#e0b07a' },
  ...Object.fromEntries(CORREDORES.map(c => [c.id, {
    nombre: c.nombre,
    oficio: c.esVargas ? 'Campeón #1 de Calima' : c.banda ? `${BANDAS[c.banda].nombre} · ${nombreRango(c.piso)}` : 'Piloto sin banda',
    color: c.esVargas ? '#ff3548' : c.banda ? BANDAS[c.banda].color : '#3fe6d2',
    banda: c.banda,
  }])),
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: `Líder · ${B.nombre}`, color: B.color, banda: b }])),
  ines: { nombre: 'Inés', oficio: 'Jefa de carga del ferri', color: '#f2c230' },
  elio: { nombre: 'Elio', oficio: 'Pinta las plazas del puerto', color: '#f2c230' },
};

const X = 'tu', P = 'polvo';

export const ESCENAS = {
  ...ESCENAS_CAPITULOS,
  ...ESCENAS_LLAVES,
  'escuela:fin': {
    titulo: 'Calentamiento listo',
    cuando: 'escuela',
    lineas: [
      [P, 'risa', 'Las manos siguen ahí, {n}. Ahora sal a por los corredores sin banda y entra en el Top 100.'],
    ],
  },
  victoria: {
    titulo: 'De vuelta al marcador',
    cuando: 'despues',
    si: (e, q) => q.gana,
    lineas: [
      [P, 'risa', 'Primera victoria desde tu vuelta, {n}. Tu Respeto empieza a subir en el Ranking.'],
      [X, 'serio', 'A por el Top 100 primero, luego a por el Top 10.'],
    ],
  },
  derrota: {
    titulo: 'Ajustar y volver',
    cuando: 'despues',
    si: (e, q) => !q.gana,
    lineas: [
      [X, 'pena', 'Me ha faltado tracción y punta al salir de las curvas.'],
      [P, 'normal', 'Los rivales de arriba traen mejores coches y trazan más fino. Pasa por el taller o compra un coche superior antes de volver a retarlo.'],
    ],
  },
  bandaLista: {
    titulo: 'Monta tu propia banda',
    cuando: 'menu',
    si: e => (e.victorias || 0) >= 1,
    lineas: [
      [P, 'serio', 'A quien ganas le puedes ofrecer un sitio, {n}. Así se monta una banda, y la tuya tendrá 4 rangos, como las grandes.'],
      [P, 'normal', 'Abre Mapa → Mi Banda: eres el Líder y tienes 3 plazas en cada uno de los otros 3 rangos para los pilotos que reclutes.'],
    ],
  },
  calle: {
    titulo: 'Trabajo en la calle',
    cuando: 'menu',
    si: e => e.pruebas >= 2,
    lineas: [
      [P, 'normal', 'No todo son carreras, {n}. En Mapa → Calle tienes un tablón de encargos: entregas, fugas y gente a la que hay que parar.'],
      [P, 'risa', 'Y por toda la isla hay radares, esprints y zonas de derrape. Dan estrellas, y las estrellas mejoran a tu banda.'],
    ],
  },
  misiones: {
    titulo: 'Que trabajen ellos',
    cuando: 'menu',
    si: e => (e.banda?.miembros.length || 0) >= 2,
    lineas: [
      [P, 'normal', 'Ya sois unos cuantos. Quien no corra contigo puede salir de misión: Mapa → Mi Banda → Mandar.'],
      [P, 'serio', 'Vuelve al cabo de unas carreras, con dinero o con las manos vacías. Cuanto más nivel tenga, mejor le irá.'],
    ],
  },
  atajos: {
    titulo: 'Cada metro de la isla',
    cuando: 'menu',
    si: e => e.atajos.length >= CUANTOS,
    lineas: [
      [P, 'sorpresa', 'Los cuarenta y tres atajos. Conoces esta isla mejor que nadie.'],
      [P, 'risa', 'El Drago es tuyo. En montaña y tierra no hay quien lo alcance.'],
    ],
  },
  restaurado: {
    titulo: 'Sin óxido',
    cuando: 'menu',
    si: e => e.bolsa.restaurado && !e.bolsa.antigua,
    lineas: [
      [P, 'risa', 'Ahora sí parece un coche de carreras. Píntalo con los colores de tu banda.'],
    ],
  },
  coche: {
    titulo: 'Garaje en marcha',
    cuando: 'menu',
    si: e => e.bolsa.coches.length > 1,
    lineas: [
      [P, 'normal', 'Buen coche nuevo. Conforme subas en el Ranking necesitarás clases superiores para aguantar el ritmo en recta y curva.'],
    ],
  },
  'modo:eliminacion': { titulo: 'Último fuera', cuando: 'antes', lineas: [[P, 'serio', 'Último fuera: cada pocos segundos cae quien va en cola. No te quedes atrás.']] },
  'modo:crono': { titulo: 'Contrarreloj', cuando: 'antes', lineas: [[P, 'normal', 'Tú solo contra el reloj. Clava cada frenada y aprovecha los atajos.']] },
  'modo:travesia': { titulo: 'Travesía', cuando: 'antes', lineas: [[P, 'serio', 'De un punto a otro sin segunda vuelta. Un golpe aquí te saca del podio.']] },
  'modo:radares': { titulo: 'Radares', cuando: 'antes', lineas: [[P, 'risa', 'Gana quien sume más km/h al pasar bajo los radares. Suelta el turbo justo antes.']] },
  'modo:puertas': { titulo: 'Puertas', cuando: 'antes', lineas: [[P, 'normal', 'El tiempo cae sin parar. Cada arco te da segundos extra.']] },
  'modo:caza': { titulo: 'Caza', cuando: 'antes', lineas: [[P, 'serio', 'Tu rival sale con ventaja. Coge su rebufo, pásalo y déjalo atrás.']] },
  'modo:tropel': { titulo: 'Tropel', cuando: 'antes', lineas: [[P, 'serio', 'Parrilla llena de coches a la vez. Busca huecos limpios en la primera curva.']] },
  'modo:duelo': { titulo: 'El hilo', cuando: 'antes', lineas: [[P, 'serio', 'Uno contra uno. Quien va delante tira del hilo hasta ganarlo.']] },
};

export const lineasDe = (S, e, h) => S.lineas.filter(q => !q[3] || e && h && q[3](e, h));

export const nuevaHistoria = () => ({
  v: 2,
  vistas: [],
  escuela: false,
  vueltas: 0,
  taller: false,
  coche: false,
  dicho: '',
  libre: true,
  echado: false,
  notas: [],
  dejadas: [],
  tutoriales: [],
  barco: { opcion: null, muestra: null, estreno: null, veces: 0, mejor: 0 },
});

export function revisarHistoria(g, e) {
  const h = nuevaHistoria(), B = e.bolsa;
  h.taller = g?.taller === true || B.restaurado || B.coches.length > 1 || Object.values(B.mejoras).some(M => Object.values(M).some(n => n > 0));
  h.coche = g?.coche === true;
  h.libre = true;
  if (typeof g?.dicho === 'string') h.dicho = g.dicho.slice(0, 20);
  h.echado = g?.echado === true;
  if (Array.isArray(g?.tutoriales)) h.tutoriales = [...new Set(g.tutoriales.filter(q => typeof q === 'string'))].slice(0, 40);
  if (g && (g.v === 1 || g.v === 2)) {
    h.vistas = Object.keys(ESCENAS).filter(k => Array.isArray(g.vistas) && g.vistas.includes(k));
    h.escuela = g.escuela === true;
    h.vueltas = Number.isFinite(g.vueltas) ? Math.max(0, Math.floor(g.vueltas)) : 0;
    return h;
  }
  return h;
}

const vaPor = e => ({ terminada: terminada(e), polvo: polvoListo(e) && !campeon(e), campeon: campeon(e) });

export function pendientes(h, e, momento, P = null, q = {}) {
  const L = [], pon = k => { if (ESCENAS[k] && !h.vistas.includes(k)) L.push(k); }, va = vaPor(e);
  if (momento === 'ferri' || momento === 'bar') return L;
  if (e.ronda > 1) {
    if (momento === 'menu') pon('ronda');
    if (momento === 'antes' && P) pon('modo:' + P.modo);
    return L;
  }
  if (momento === 'menu') {
    for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === 'menu' && S.si?.(e, va, h)) pon(k);
    return L.slice(0, 1); // Máximo 1 escena por regreso a calle: cero saturación
  }
  if (momento === 'antes' && P) {
    if (P.id === 'vuelta' || P.id === 'camp.10') { pon('vuelta:antes'); return L; }
    if (P.pisoRival === 4 && P.bandaReal) {
      pon('banda:' + P.bandaReal);
      if (P.modo === 'duelo') pon('modo:duelo');
    } else if (P.modo && P.modo !== 'circuito') {
      pon('modo:' + P.modo);
    }
    return L;
  }
  if (momento === 'despues' && P) {
    if (P.campeonato || P.id === 'vuelta') {
      if (campeon(e)) pon('vuelta:gana');
      else if (temporadaCompleta(e)) pon('vuelta:pierde');
      return L;
    }
    if (P.pisoRival === 4 && P.bandaReal) {
      pon((q.gana ? 'hilo:' : 'pierde:') + P.bandaReal);
      return L;
    }
    pon(q.gana ? 'victoria' : 'derrota');
  }
  return L;
}

export const soploDe = () => null;
export function capitulo(e) {
  const p = puestoJugador(e);
  const n = campeon(e) ? 8 : polvoListo(e) ? 7 : terminada(e) ? 6 : p <= 15 ? 5 : p <= 30 ? 4 : p <= 60 ? 3 : p <= TOTAL_RANKING ? 2 : 1;
  return { n, de: 8, titulo: Object.values(ESCENAS).find(S => S.capitulo === n)?.titulo || 'Tu regreso' };
}
export const vista = (h, k) => { if (!h.vistas.includes(k)) h.vistas.push(k); };

export function siguiente(h, e) {
  if (campeon(e)) {
    return { id: 'camp.10', accion: 'Número 1 de Calima', txt: 'Has ganado la Temporada Profesional y superado a Vargas en el Ranking.' };
  }
  if (terminada(e)) {
    const r = proximaRonda(e);
    return { id: r.id, accion: `Temporada · Ronda ${r.ronda}/10`, txt: `Ciudad Circuito (${rondasHechas(e)}/10). ${r.nombre}: ${r.sub}` };
  }
  const id = proxima(e);
  const p = puestoJugador(e);
  const cat = categoriaDe(p);
  const rid = id.startsWith('rival:') ? id.slice(6) : null;
  const R = rid ? CORREDOR_DE[rid] : null;
  if (R) {
    const donde = R.banda ? `${BANDAS[R.banda].nombre} · ${nombreRango(R.piso)}` : 'Piloto sin banda';
    const estadoRank = p > TOTAL_RANKING ? 'Fuera del Top 100' : `Puesto #${p} (${cat.nombre})`;
    return {
      id,
      accion: e.modoGuia === 'manual' ? `Objetivo elegido: ${R.nombre}` : `Retar a ${R.nombre}`,
      txt: `${estadoRank} · ${e.respeto || 0} Respeto. Siguiente rival: ${R.nombre} (${donde}).`,
    };
  }
  return { id, accion: 'Subir en el Ranking', txt: `Puesto #${p} · ${e.respeto || 0} Respeto.` };
}
