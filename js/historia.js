// La historia de Rebufo: el sabotaje en Ciudad Circuito, tu regreso desde cero con Polvo,
// la creación de tu banda, los 6 líderes y el Campeonato de Calima de 10 carreras contra Vargas.
import { BANDAS, campeon, dueloListo, polvoListo, proxima, PRUEBAS, retoDe, terminada, ZONAS_MAPA } from './conquista.js';
import { CAMPEONATO, proximaRonda, rangoDe, REQUISITO_LIDER, rondasHechas } from './banda.js';
import { ESCENAS_CAPITULOS } from './capitulos.js';
import { ESCENAS_LLAVES } from './llaves.js';
import { CUANTOS } from './atajos.js';
import { PELDANOS } from './escalera.js';

export const GENTE = {
  tu: { nombre: 'Tú', oficio: 'Ex aspirante al título', color: '#ffc92e', casa: true },
  polvo: { nombre: 'Polvo', oficio: 'Leyenda retirada', color: '#e0b07a', casa: true },
  vargas: { nombre: 'Vargas', oficio: 'Campeón de Calima', color: '#ff3548' },
  candelaria: { nombre: 'Candelaria', oficio: 'Jefa de taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  yaiza: { nombre: 'Yaiza', oficio: 'Risco Vivo', color: '#ff4f93' },
  arminda: { nombre: 'Arminda', oficio: 'Kilómetro Cero', color: '#b592ff' },
  bentor: { nombre: 'Bentor', oficio: 'Veterano', color: '#e0b07a' },
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: B.nombre, color: B.color, banda: b }])),
  ...Object.fromEntries(Object.values(PELDANOS).map(Q => [Q.id, { nombre: Q.nombre, oficio: Q.apodo, color: BANDAS[ZONAS_MAPA[Q.casa].banda].color, banda: ZONAS_MAPA[Q.casa].banda }])),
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
      [P, 'risa', 'Las manos siguen ahí, {n}. Ahora sal a la calle, gana Respeto y haz ruido.'],
    ],
  },
  victoria: {
    titulo: 'De vuelta al marcador',
    cuando: 'despues',
    si: (e, q) => q.gana,
    lineas: [
      [P, 'risa', 'Primera victoria desde tu vuelta, {n}. El Respeto empieza a subir.'],
      [P, 'serio', 'Las secundarias no son relleno: te dan Respeto, descuentos de taller, vales y pilotos para fichar en tu banda.'],
      [X, 'serio', 'En cuanto junte equipo y motor, voy directo a por los líderes.'],
    ],
  },
  derrota: {
    titulo: 'Ajustar y volver',
    cuando: 'despues',
    si: (e, q) => !q.gana,
    lineas: [
      [X, 'pena', 'Me ha faltado punta al salir de las lentas.'],
      [P, 'normal', 'Pasa por el taller, mete piezas nuevas o entrena a tu banda. En la siguiente los pasas.'],
    ],
  },
  bandaLista: {
    titulo: 'Tu propia banda',
    cuando: 'menu',
    si: e => (e.respeto || 0) >= 80 && !e.banda?.fundada,
    lineas: [
      [P, 'serio', 'Tu nombre ya vuelve a sonar en la calle, {n}. Es hora de montar tu propia banda.'],
      [P, 'normal', 'Abre Mi Banda en el mapa o pasa por el Bar El Rebufo: elige nombre, color y empieza a fichar rivales tras ganarles.'],
      [X, 'risa', 'Si Vargas tiene un equipo entero detrás, nosotros tendremos el nuestro.'],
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
      [P, 'normal', 'Buen coche nuevo. Recuerda que cada coche guarda sus propias mejoras en el taller.'],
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
  tutoriales: [], // avisos contextuales ya mostrados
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
    return L.slice(0, 2);
  }
  if (momento === 'antes' && P) {
    if (P.id === 'vuelta' || P.id === 'camp.10') { pon('vuelta:antes'); return L; }
    const jefazo = /^(cara|duelo):/.test(P.id);
    if (jefazo) {
      pon('banda:' + P.banda);
      pon((P.modo === 'duelo' ? 'tirar:' : 'reto:') + P.banda);
      if (P.modo === 'duelo') pon('modo:duelo');
    } else if (P.modo && P.modo !== 'circuito') {
      pon('modo:' + P.modo);
    }
    return L;
  }
  if (momento === 'despues' && P) {
    if (P.id === 'vuelta' || P.id === 'camp.10') {
      pon(q.gana ? 'vuelta:gana' : 'vuelta:pierde');
      return L;
    }
    if (/^(cara|duelo):/.test(P.id)) {
      if (!q.gana) pon('pierde:' + P.banda);
      else if (P.modo === 'duelo') pon('hilo:' + P.banda);
      return L;
    }
    pon(q.gana ? 'victoria' : 'derrota');
  }
  return L;
}

export const soploDe = () => null;
export function capitulo(e) {
  const n = campeon(e) ? 9 : polvoListo(e) ? 8 : terminada(e) ? 7 : Math.min(6, e.rendidas.length + 1);
  return { n, de: 9, titulo: Object.values(ESCENAS).find(S => S.capitulo === n)?.titulo || 'Tu regreso' };
}
export const vista = (h, k) => { if (!h.vistas.includes(k)) h.vistas.push(k); };

export function siguiente(h, e) {
  if (campeon(e)) return { id: 'camp.10', accion: 'Campeón de Calima', txt: 'Has recuperado el título frente a Vargas. Puedes repetir la Gran Final o empezar una nueva temporada.' };
  if (terminada(e)) {
    const r = proximaRonda(e);
    return { id: r.id, accion: `Ronda ${r.ronda} de ${CAMPEONATO.length}`, txt: `Campeonato de Ciudad Circuito (${rondasHechas(e)}/10). Toca ${r.nombre}: ${r.sub}` };
  }
  const listo = Object.keys(BANDAS).sort((a, b) => BANDAS[a].respeto - BANDAS[b].respeto).find(b => dueloListo(e, b));
  if (listo) {
    const id = retoDe(e, listo), cara = id.startsWith('cara:'), B = BANDAS[listo];
    return { id, accion: cara ? `Retar a ${B.jefe}` : `Duelo contra ${B.jefe}`, txt: cara ? `Ya tienes Respeto suficiente para desafiar a ${B.jefe} (${B.nombre}).` : `Has superado la previa. Vence a ${B.jefe} en el duelo directo.` };
  }
  const proxLider = Object.keys(BANDAS).sort((a, b) => BANDAS[a].respeto - BANDAS[b].respeto).find(b => !e.rendidas.includes(b));
  const falta = proxLider ? Math.max(0, REQUISITO_LIDER[proxLider] - (e.respeto || 0)) : 0;
  const id = proxima(e);
  const R = rangoDe(e);
  return {
    id,
    accion: 'Ganar Respeto',
    txt: `Rango ${R.nombre} (${e.respeto || 0} Respeto). Te faltan ${falta} puntos para desafiar a ${BANDAS[proxLider].jefe}. Corre secundarias por toda la isla.`,
  };
}
