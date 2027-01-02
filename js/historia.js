// Historia de Rebufo: qué se cuenta y cuándo. El orden de los capítulos está en camino.js y lo que se dice, en capitulos.js y llaves.js.
import {
  BANDAS, campeon, categoriaDe, CORREDOR_DE, CORREDORES, nombreRango, polvoListo, proxima,
  puestoJugador, terminada, TOTAL_RANKING,
} from './conquista.js';
import { CAMPEONATO, proximaRonda, rondasHechas, temporadaCompleta } from './banda.js';
import { ESCENAS_CAPITULOS } from './capitulos.js';
import { ESCENAS_LLAVES } from './llaves.js';
import { CUANTOS } from './atajos.js';
import { capituloDe, CAPITULOS, enHistoria, pasoDe } from './camino.js';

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
      [P, 'risa', 'Las manos siguen ahí, {n}. Ahora, a la calle.'],
    ],
  },
  victoria: {
    titulo: 'De vuelta al marcador',
    cuando: 'despues',
    si: (e, q) => q.gana,
    lineas: [
      [P, 'risa', 'Cinco años sin correr y la primera, para ti.'],
      [X, 'risa', 'Se me había olvidado lo que era esto.'],
      [P, 'normal', 'Con ese dinero, al taller. Candelaria te espera.'],
    ],
  },
  derrota: {
    titulo: 'Ajustar y volver',
    cuando: 'despues',
    si: (e, q) => !q.gana,
    lineas: [
      [X, 'pena', 'Se me ha ido.'],
      [P, 'normal', 'Pasa. Mejora una pieza en el taller y repítela: cada vez que lo intentas, ya le conoces un poco más.'],
    ],
  },
  atajos: {
    titulo: 'Cada metro de la isla',
    cuando: 'menu',
    si: e => !enHistoria(e) && e.atajos.length >= CUANTOS,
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
  'modo:eliminacion': { titulo: 'Último fuera', cuando: 'antes', lineas: [[P, 'serio', 'Último fuera: cada pocos segundos cae quien va en cola. No te quedes atrás.']] },
  'modo:crono': { titulo: 'Contrarreloj', cuando: 'antes', lineas: [[P, 'normal', 'Tú solo contra el reloj. Clava cada frenada y aprovecha los atajos.']] },
  'modo:travesia': { titulo: 'Travesía', cuando: 'antes', lineas: [[P, 'serio', 'De un punto a otro sin segunda vuelta. Un golpe aquí te saca del podio.']] },
  'modo:radares': { titulo: 'Radares', cuando: 'antes', lineas: [[P, 'risa', 'Gana quien sume más km/h al pasar bajo los radares. Suelta el turbo justo antes.']] },
  'modo:puertas': { titulo: 'Puertas', cuando: 'antes', lineas: [[P, 'normal', 'El tiempo cae sin parar. Cada arco te da segundos extra.']] },
  'modo:caza': { titulo: 'Caza', cuando: 'antes', lineas: [[P, 'serio', 'Tu rival sale con ventaja. Coge su rebufo, pásalo y déjalo atrás.']] },
  'modo:tropel': { titulo: 'Tropel', cuando: 'antes', lineas: [[P, 'serio', 'Parrilla llena de coches a la vez. Busca huecos limpios en la primera curva.']] },
  'modo:duelo': { titulo: 'El hilo', cuando: 'antes', lineas: [[P, 'serio', 'Uno contra uno. Sales detrás: adelanta y abre hueco hasta ganar.']] },
};

export const lineasDe = (S, e, h) => S.lineas.filter(q => !q[3] || e && h && q[3](e, h));

export const nuevaHistoria = () => ({
  v: 3,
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
  if (Array.isArray(g?.tutoriales)) h.tutoriales = [...new Set(g.tutoriales.filter(q => typeof q === 'string'))].slice(0, 60);
  if (g && [1, 2, 3].includes(g.v)) {
    const V = Array.isArray(g.vistas) ? g.vistas.filter(k => typeof k === 'string') : [], mias = g.v < 3 ? V.map(k => CAP_ANTES[k] || k) : V; h.vistas = Object.keys(ESCENAS).filter(k => mias.includes(k) || g.v < 3 && ESCENAS[k].cuando === 'tras' && e.camino?.hechos.includes(ESCENAS[k].paso));
    h.escuela = g.escuela === true;
    h.vueltas = Number.isFinite(g.vueltas) ? Math.max(0, Math.floor(g.vueltas)) : 0;
    return h;
  }
  return h;
}

/** Las escenas de capítulo de antes de la 0.73, cuando eran ocho */
const CAP_ANTES = { 'cap:3': 'cap:4', 'cap:4': 'cap:5', 'cap:5': 'cap:7', 'cap:6': 'cap:8', 'cap:7': 'cap:9', 'cap:8': 'cap:11' };
/** Lo que se dice por la radio tras cumplir una misión. Solo de las dos últimas: si se dejó pasar, ya no viene a cuento */
const recientes = e => e.camino.hechos.slice(-2).flatMap(id => Object.keys(ESCENAS).filter(k => ESCENAS[k].cuando === 'tras' && ESCENAS[k].paso === id));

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
    if (enHistoria(e)) { recientes(e).forEach(pon); pon('cap:' + pasoDe(e).cap); return L; }
    for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === 'menu' && S.si?.(e, va, h)) pon(k);
    return L.slice(0, 1); // Máximo 1 escena por regreso a calle: cero saturación
  }
  if (momento === 'antes' && P) {
    if (enHistoria(e) && !P.secundaria && !P.reto) pon('cap:' + pasoDe(e).cap); if (P.id === 'contra:guaci') pon('antes:guaci'); // quien no paró ni un momento oye aquí el capítulo antes de correr
    if (P.id === 'vuelta' || P.id === 'camp.10') { pon('vuelta:antes'); return L; }
    if (P.pisoRival === 4 && P.bandaReal && !P.campeonato) {
      pon('banda:' + P.bandaReal);
      if (P.modo === 'duelo') pon('modo:duelo');
    } else if (P.modo && P.modo !== 'circuito') {
      pon('modo:' + P.modo);
    }
    return L;
  }
  if (momento === 'despues' && P) {
    if (P.secundaria || P.reto || q.gana && ESCENAS['tras:' + P.id.split(':').at(-1)]) return L; // lo suyo se cuenta después, por la radio
    if (P.campeonato || P.id === 'vuelta') {
      if (!e.camino.libre && !h.vistas.includes('vuelta:gana') && P.id !== 'camp.10') { if (q.gana) pon(P.id.replace('.', ':')); return L; }
      if (!e.camino.libre && P.id === 'camp.10' && enHistoria(e)) { pon('vuelta:pierde'); return L; }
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
  if (!e.camino?.libre) { const C = capituloDe(e); return { n: C.n, de: CAPITULOS.length, titulo: C.titulo }; }
  const p = puestoJugador(e);
  const n = campeon(e) ? 11 : polvoListo(e) ? 10 : terminada(e) ? 9 : p <= 15 ? 7 : p <= 30 ? 5 : p <= 60 ? 4 : p <= TOTAL_RANKING ? 2 : 1;
  return { n, de: CAPITULOS.length, titulo: Object.values(ESCENAS).find(S => S.capitulo === n)?.titulo || 'Tu regreso' };
}
export const vista = (h, k) => { if (!h.vistas.includes(k)) h.vistas.push(k); };

export function siguiente(h, e) {
  const q = pasoDe(e); if (q) return { id: q.id, accion: q.titulo, txt: q.txt };
  if (campeon(e)) {
    return { id: 'camp.10', accion: 'Número 1 de Calima', txt: 'La historia ha terminado y la isla es tuya: corre contra quien quieras. Si vuelves a la final, puedes empezar otra temporada.' };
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
