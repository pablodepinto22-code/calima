// Lo poco que se cuenta: quién te recibe, cómo es cada líder y qué pasa al ganar. Aquí no hay trama: el hilo del juego es la temporada (liga.js).
// Cada escena sale una vez y dura unos segundos. Nadie da por hecho quién eres ni de dónde vienes.
import { BANDAS, campeon, CORREDORES, nombreRango } from './conquista.js';
import { CUANTOS } from './atajos.js';
import { empezando, pasoDe } from './camino.js';

export const GENTE = {
  tu: { nombre: 'Tú', oficio: 'Acabas de llegar', color: '#ffc92e', casa: true },
  polvo: { nombre: 'Polvo', oficio: 'Lo corrió todo', color: '#e0b07a', casa: true },
  candelaria: { nombre: 'Candelaria', oficio: 'Jefa de taller', color: '#ff6a2b', casa: true },
  guaci: { nombre: 'Guaci', oficio: 'Copiloto', color: '#3fe6d2', casa: true },
  comentarista: { nombre: 'Comentarista', oficio: 'Cabina de Ciudad Circuito', color: '#3fe6d2' },
  yaiza: { nombre: 'Yaiza', oficio: 'Risco Vivo', color: '#ff4f93' },
  arminda: { nombre: 'Arminda', oficio: 'Kilómetro Cero', color: '#b592ff' },
  ...Object.fromEntries(CORREDORES.map(c => [c.id, {
    nombre: c.nombre,
    oficio: c.esVargas ? 'Campeón de Calima' : c.banda ? `${BANDAS[c.banda].nombre} · ${nombreRango(c.piso)}` : 'Corre por libre',
    color: c.esVargas ? '#ff3548' : c.banda ? BANDAS[c.banda].color : '#3fe6d2',
    banda: c.banda,
  }])),
  vargas: { nombre: 'Vargas', oficio: 'Campeón de Calima', color: '#ff3548' },
  ...Object.fromEntries(Object.entries(BANDAS).map(([b, B]) => [B.jefe.toLowerCase(), { nombre: B.jefe, oficio: `Líder · ${B.nombre}`, color: B.color, banda: b }])),
};

const X = 'tu', P = 'polvo', C = 'candelaria', V = 'vargas';
/** La primera vez que corres en casa de cada banda sale a recibirte su líder: cómo es y cómo corre su gente */
const RECIBE = {
  risco: ['Calles de dos metros y medio y ropa tendida.', [['mateo', 'risa', 'Bienvenida sea la competencia. Aquí las calles son estrechas y las abuelas, más rápidas que tú.'], ['mateo', 'serio', 'Mi gente baja de los tejados sin mirar el freno. Si dudas en una esquina, ya te han pasado.']]],
  bajamar: ['Grúas, sal y coches que pesan.', [['doramas', 'serio', 'Esto es La Dársena. Aquí se cargan barcos desde antes de que hubiera carreras.'], ['doramas', 'normal', 'Mis coches pesan y no se apartan. Si buscas un hueco, tendrás que abrirlo.']]],
  brezo: ['Niebla, pinos y ni una luz.', [['ubay', 'normal', 'Baja la voz. En El Brezal primero se escucha y después se corre.'], ['ubay', 'serio', 'Conocemos cada atajo del bosque. Si ves que alguien se mete entre los árboles, no se ha perdido.']]],
  picon: ['Hierro, humo y un volcán al lado.', [['tino', 'risa', '¡Por fin alguien nuevo! Mi madre dice que no asuste a las visitas. Mi madre no está.'], ['tino', 'furia', 'En El Picón se acelera en todas partes. Frenar es para quien llega tarde a cenar.']]],
  alisios: ['Cristal, neón y un cronómetro en cada esquina.', [['nira', 'serio', 'Has frenado cuatro veces para llegar hasta aquí. Sobraban dos.'], ['nira', 'normal', 'Los Alisios no empujamos ni gritamos. Solo pasamos por el sitio exacto.']]],
  cero: ['La recta más larga de la isla.', [['bruno', 'risa', 'Trescientos metros de ancho y ni una curva. ¿A que parece fácil?'], ['bruno', 'serio', 'Kilómetro Cero vive de la velocidad punta. Trae motor o mira cómo nos vamos.']]],
};
const VENCE = {
  risco: [['mateo', 'sorpresa', 'Me has ganado en mi propia cuesta. Delante de mi abuela.'], ['mateo', 'risa', 'Llévate mi coche. Con él, las esquinas se toman solas.']],
  bajamar: [['doramas', 'serio', 'Nadie me había movido del sitio en mi puerto.'], ['doramas', 'risa', 'El coche es tuyo. Cuídalo: lo mío dura.']],
  brezo: [['ubay', 'normal', 'Te oí llegar y aun así pasaste.'], ['ubay', 'risa', 'Quédate con mi coche. El bosque ya te conoce.']],
  picon: [['tino', 'sorpresa', '¡No puede ser! ¡Si iba a fondo!'], ['tino', 'risa', 'Lo justo es lo justo: mi coche es tuyo. ¡Pero lo quiero ver echando fuego!']],
  alisios: [['nira', 'sorpresa', 'He repasado la carrera tres veces. No encuentro mi error.'], ['nira', 'normal', 'Entonces fue cosa tuya. Toma el coche: te lo has ganado a la décima.']],
  cero: [['bruno', 'sorpresa', '¿En recta? ¿A mí?'], ['bruno', 'risa', 'Llévatelo. Y si un día te cansas de las curvas, aquí tienes sitio.']],
};

export const ESCENAS = {
  llegada: {
    titulo: 'Un coche prestado', cuando: 'menu', si: e => !e.camino.hechos.length && !e.pruebas,
    lineas: [
      [C, 'normal', 'Así que quieres correr en Calima. Aquí no basta con querer: hay doscientos en la lista y tú no sales ni en los suplentes.'],
      [X, 'serio', 'Pues habrá que salir.'],
      [C, 'risa', 'Me gusta. Te presto este Cernícalo. Nieves te espera unas calles más allá con uno igual: gánale y hablamos.'],
    ],
  },
  victoria: {
    titulo: 'La primera, para ti', cuando: 'despues', si: (e, q) => q.gana,
    lineas: [[C, 'risa', 'Igual sí que sabes conducir.'], [C, 'normal', 'Con ese dinero, ven al taller: una pieza en el motor y te enseño cómo se entra en el Ranking.']],
  },
  derrota: {
    titulo: 'Otra vez', cuando: 'despues', si: (e, q) => !q.gana,
    lineas: [[C, 'normal', 'Todo el mundo pierde la primera. Frena antes de la curva, no dentro, y repítela.']],
  },
  temporada: {
    titulo: 'El calendario', cuando: 'menu', si: e => !empezando(e) && !e.liga.carreras,
    lineas: [
      [P, 'normal', 'Ya tienes coche y ya tienes hambre. Ahora, el calendario: diez semanas, y cada una con sus copas.'],
      [P, 'risa', 'Yo lo gané una vez. Todavía me invitan a cenar por aquello.'],
    ],
  },
  ...Object.fromEntries(Object.entries(RECIBE).map(([b, [sub, L]]) => ['banda:' + b, { titulo: BANDAS[b].nombre, sub, cuando: 'antes', banda: b, lineas: L }])),
  ...Object.fromEntries(Object.entries(VENCE).map(([b, L]) => ['gana:' + b, { titulo: `El coche de ${BANDAS[b].jefe}`, cuando: 'despues', banda: b, lineas: L }])),
  grande: {
    titulo: 'Tu primer Grande', cuando: 'antes',
    lineas: [[V, 'normal', 'Los Grandes son míos. Los cuatro. Lo pone en la vitrina.'], [X, 'serio', 'Habrá que hacer sitio en la vitrina.'], [V, 'risa', 'Disfruta de la salida. Es lo más cerca que vas a estar de mí.']],
  },
  'camp:antes': {
    titulo: 'Ciudad Circuito', cuando: 'antes',
    lineas: [['comentarista', 'risa', '¡Se abre la verja! Los diez mejores de la isla, diez carreras y un solo campeón.'], [V, 'serio', 'Llevo años cerrando esta noche con la misma foto. No pienso cambiarla.'], [C, 'normal', 'Cada punto cuenta. No hace falta ganarlas todas: hace falta sumar más que él.']],
  },
  'camp:gana': {
    titulo: 'La isla es tuya', cuando: 'despues',
    lineas: [['comentarista', 'sorpresa', '¡Hay nombre nuevo en la copa! ¡Y llegó con un coche prestado!'], [V, 'normal', 'Toma las llaves. Te las has ganado, y no se lo digo a cualquiera.'], [V, 'serio', 'La temporada que viene las quiero de vuelta.'], [C, 'risa', 'Y el Cernícalo me lo devuelves lavado.']],
  },
  'camp:pierde': {
    titulo: 'Casi', cuando: 'despues',
    lineas: [[C, 'normal', 'Entre los diez mejores de la isla. Y aún te queda margen.'], [P, 'risa', 'La temporada empieza otra vez mañana, y tú ya no empiezas desde abajo.']],
  },
  atajos: {
    titulo: 'Cada metro de la isla', cuando: 'menu', si: e => e.atajos.length >= CUANTOS,
    lineas: [[P, 'sorpresa', 'Los cuarenta y tres atajos. Conoces esta isla mejor que nadie.'], [P, 'risa', 'El Drago es tuyo. En montaña y tierra no hay quien lo alcance.']],
  },
  restaurado: {
    titulo: 'Sin óxido', cuando: 'menu', si: e => e.bolsa.restaurado && !e.bolsa.antigua,
    lineas: [[C, 'risa', 'Ahora sí parece un coche de carreras. Píntalo como quieras.']],
  },
  'escuela:fin': { titulo: 'Calentamiento listo', cuando: 'escuela', lineas: [[P, 'risa', 'Manos tienes, {n}. Ahora, a la calle.']] },
  'modo:eliminacion': { titulo: 'Último fuera', cuando: 'antes', lineas: [[P, 'serio', 'Último fuera: cada pocos segundos cae quien va en cola. No te quedes atrás.']] },
  'modo:crono': { titulo: 'Contrarreloj', cuando: 'antes', lineas: [[P, 'normal', 'Tú contra el reloj. Clava cada frenada y aprovecha los atajos.']] },
  'modo:travesia': { titulo: 'Travesía', cuando: 'antes', lineas: [[P, 'serio', 'De un punto a otro sin segunda vuelta. Un golpe aquí te saca del podio.']] },
  'modo:radares': { titulo: 'Radares', cuando: 'antes', lineas: [[P, 'risa', 'Gana quien sume más km/h al pasar bajo los radares. Suelta el turbo justo antes.']] },
  'modo:puertas': { titulo: 'Puertas', cuando: 'antes', lineas: [[P, 'normal', 'El tiempo cae sin parar. Cada arco te da segundos extra.']] },
  'modo:caza': { titulo: 'Caza', cuando: 'antes', lineas: [[P, 'serio', 'Tu rival sale con ventaja. Coge su rebufo, pásalo y déjalo atrás.']] },
  'modo:tropel': { titulo: 'Tropel', cuando: 'antes', lineas: [[P, 'serio', 'Todos los coches a la vez y una sola vuelta. Busca huecos limpios en la primera curva.']] },
  'modo:duelo': { titulo: 'El hilo', cuando: 'antes', lineas: [[P, 'serio', 'Uno contra uno. Sales detrás: adelanta y abre hueco hasta ganar.']] },
};
/** Cómo es la casa de cada banda, en una línea */
export const AMBIENTE = Object.fromEntries(Object.entries(RECIBE).map(([b, [sub]]) => [b, sub]));

export const lineasDe = (S, e, h) => S.lineas.filter(q => !q[3] || e && h && q[3](e, h));

export const nuevaHistoria = () => ({ v: 4, vistas: [], escuela: false, vueltas: 0, taller: false, coche: false, dicho: '', tutoriales: [] });

/** Lo guardado antes de las temporadas (v 1 a 3) no vale: las escenas y las tarjetas son otras. Solo queda que ya se hizo la escuela */
export function revisarHistoria(g, e) {
  const h = nuevaHistoria(), B = e.bolsa; if (g?.escuela === true) h.escuela = true;
  h.taller = B.restaurado || B.coches.length > 1 || Object.values(B.mejoras).some(M => Object.values(M).some(n => n > 0));
  if (g?.v !== 4) return h;
  h.taller ||= g.taller === true; h.coche = g.coche === true; if (typeof g.dicho === 'string') h.dicho = g.dicho.slice(0, 20); if (Number.isFinite(g.vueltas)) h.vueltas = Math.max(0, Math.floor(g.vueltas));
  if (Array.isArray(g.tutoriales)) h.tutoriales = [...new Set(g.tutoriales.filter(q => typeof q === 'string'))].slice(0, 80); if (Array.isArray(g.vistas)) h.vistas = Object.keys(ESCENAS).filter(k => g.vistas.includes(k)); return h;
}

/** Lo que toca contar ahora. momento: 'menu', al volver a la calle; 'antes' de correr P; 'despues', con q: { gana, pasa }. Nunca más de dos cosas seguidas */
export function pendientes(h, e, momento, P = null, q = {}) {
  const L = [], pon = k => { if (ESCENAS[k] && !h.vistas.includes(k)) L.push(k); };
  if (momento === 'menu') { for (const [k, S] of Object.entries(ESCENAS)) if (S.cuando === 'menu' && S.si?.(e)) pon(k); return L.slice(0, 1); }
  if (momento === 'antes' && P) {
    if (P.campeonato) pon('camp:antes'); else if (P.copa?.cat === 'grande') pon('grande'); else if (P.copa && P.bandaReal) pon('banda:' + P.bandaReal);
    if (P.modo !== 'circuito' && !['crono', 'caza'].includes(P.copa?.tipo)) pon('modo:' + P.modo); return L.slice(0, 2);
  }
  if (momento === 'despues' && P) {
    if (P.id === 'rival:nieves') pon(q.gana ? 'victoria' : 'derrota');
    const R = (q.pasa || []).find(x => x.tipo === 'copa' && x.acaba); if (R?.cat === 'camp') pon(campeon(e) ? 'camp:gana' : 'camp:pierde');
    const G = (q.pasa || []).find(x => x.tipo === 'regalo' && x.banda); if (G) pon('gana:' + G.banda);
  }
  return L;
}
export const vista = (h, k) => { if (!h.vistas.includes(k)) h.vistas.push(k); };
export function siguiente(h, e) { const q = pasoDe(e); return { id: q.id, accion: q.titulo, txt: q.txt }; }
