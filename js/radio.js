// Voces en carrera: rivales del Ranking y tu banda hablan por radio con poca frecuencia para no saturar el HUD.
import { MANIAS } from './manias.js';
import { BANDAS, CORREDOR_DE } from './conquista.js';
import { PELDANOS } from './escalera.js';

const JEFES = {
  mateo: { mania: ['¡Cuesta arriba no hay frenos!', '¡Mira cómo escupe fuego el turbo!'], salida: ['{n}, aquí no hay comisarios que te salven.', 'Hoy rozamos los muros o nos vamos a casa.'], pasa: ['¡Demasiado limpio, {n}! ¡Despierta!'], pasado: ['¡Eso sí me gusta! ¡No aflojes!'], golpe: ['¡Chapa contra chapa! ¡Así se corre!'], final: ['¡Último tramo! ¡Quien levante pierde!'] },
  doramas: { mania: ['Por ahí no se pasa. Por ningún lado.'], salida: ['Vuelves de lejos, {n}. Demuestra que aguantas.', 'En el puerto gana quien no parpadea.'], pasa: ['Fuera de mi puerto.'], pasado: ['Disfruta. Voy detrás. Y peso.'], golpe: ['Eso era una caricia.'], final: ['Última marea. Aguanta el timón.'] },
  tino: { mania: ['¡Quita, que no freno!'], salida: ['¡Gas a fondo y hierro caliente!', '¡Hoy probamos si tu motor aguanta el volcán!'], pasa: ['¡Cómete mi ceniza!'], pasado: ['¡Que no! ¡Que ahí iba yo!'], golpe: ['¡JA! ¡Otro! ¡Dame otro!'], final: ['¡Lo último! ¡Que arda el asfalto!'] },
  nira: { mania: ['Cerrado. Para ti, siempre cerrado.'], salida: ['{n}. Cinco años tarde.', 'El campeonato no te echaba de menos.'], pasa: ['Frenas dos metros antes de tiempo.'], pasado: ['Error mío. No habrá más.'], golpe: ['¡No me toques el coche!'], final: ['Hora de recordarte tu sitio.'] },
  ubay: { mania: ['Este camino se traga a los de circuito.'], salida: ['Corre, {n}. Aquí no hay escapatorias.'], pasa: ['Ya estaba detrás de ti. Siempre lo estoy.'], pasado: ['Bien. Ahora te persigo yo.'], golpe: ['El barranco está justo ahí.'], final: ['Aquí se acaba tu camino.'] },
  bruno: { mania: ['¡Esta recta la diseñé yo!'], salida: ['Si quieres entrar en Ciudad Circuito, pásame antes.', 'Hoy no hay piedad en el crono.'], pasa: ['¡Demasiado lento para el Top 10!'], pasado: ['¡Eso no te lo consiento!'], golpe: ['¿Queriendo revancha a golpes?'], final: ['¡Últimas curvas! ¡Sin tregua!'] },
  vargas: { mania: ['Trazada perfecta. Aprende.'], salida: ['Deberías haberte quedado fuera, {n}.', 'Este número uno tiene un solo dueño.'], pasa: ['Sigues frenando donde te saqué hace años.'], pasado: ['¡No te metas por dentro o nos vamos los dos!'], golpe: ['¿Quieres repetir lo del muro?'], final: ['¡El número uno no sale de mis manos!'] },
};

const MIOS = {
  polvo: {
    bien: ['Sangre fría y trazada limpia.'],
    primero: ['Vas primero. Controla el ritmo y cierra el interior.'],
    ultimo: ['Cabeza fría, busca el rebufo y remonta.'],
    roto: ['Chapa rota. Vuelve a la pista sin perder el foco.'],
    final: ['Último sector. Todo lo que te quede, ahora.'],
    caza: ['Ya lo tienes a tiro. Coge su rebufo y pásalo.'],
  },
};

const TRUCOS = {
  mateo: 'Mateo quema el turbo subiendo. Gánale bajando limpio.',
  doramas: 'Doramas cierra la puerta y pesa mucho. No lo empujes.',
  tino: 'Tino frena tardísimo y se abre. Espéralo por dentro.',
  nira: 'Nira clava la línea. Pégate a su rebufo y sal al final.',
  ubay: 'Ubay coge todos los atajos. Mira por dónde se mete.',
  bruno: 'Bruno vuela en recta. Apriétale en las curvas lentas.',
  vargas: 'Vargas no regala un centímetro. Frena tarde y aguanta.',
};

const AMIGOS = {
  mateo: ['¡Frena tarde y sal cruzado, {n}!'],
  doramas: ['Aquí el puerto. Aguanta firme.'],
  tino: ['¡Aprieta en la salida de curva!'],
  ubay: ['Hay hueco por el interior. Tómalo.'],
  nira: ['Un metro más tarde en la frenada. Solo uno.'],
  bruno: ['¡No levantes el pie, {n}! ¡A por Vargas!'],
};

const FINAL = [
  [.04, 'comentarista', '¡Dos vueltas bajo la calima! El título y el número uno están en juego.'],
  [.18, 'vargas', 'Cinco años para volver a acabar contra el mismo muro.'],
  [.36, 'comentarista', '¡Qué ritmo endiablado! {n} y Vargas vuelan en cabeza por Ciudad Circuito.'],
  [.54, 'vargas', 'Nadie me quita el número uno. ¡Nadie!'],
  [.74, 'polvo', 'Queda poco, {n}. Clava el último sector sin errores.'],
  [.92, 'comentarista', '¡Últimas curvas de la temporada! ¡La grada entera está en pie!'],
];

const GREMIO = {
  mecanico: { pasa: ['Eso es afinar. Toma nota.'], pasado: ['¿Qué lleva ese motor debajo?'], golpe: ['¡Eso lo pagas en piezas!'], final: ['Y ahora, a fondo.'] },
  vigia: { pasa: ['Mira el retrovisor. Ya no estoy.'], pasado: ['¿De dónde has salido?'], golpe: ['¡Mira por dónde vas!'], final: ['Ya veo la meta. Tú aún no.'] },
  maton: { pasa: ['Aparta, que ocupo.'], pasado: ['Eso me ha dolido en el orgullo.'], golpe: ['¡Otra! ¡Que me gusta!'], final: ['De aquí no sales limpio.'] },
  teniente: { salida: ['Aquí el respeto se gana corriendo, {n}.'], pasa: ['Aún te falta ritmo, {n}.'], pasado: ['No te acostumbres.'], golpe: ['¡Eso va a costarte caro!'], final: ['¡Último tramo! ¡No aflojes!'] },
  libre: { salida: ['Sin banda y sin excusas. A correr.'], pasa: ['El puesto se defiende en la pista.'], pasado: ['Buen paso. Todavía queda carrera.'], golpe: ['¡Cuidado con la chapa!'], final: ['¡Último tramo!'] },
};

const bancoDe = (id) => {
  const C = CORREDOR_DE[id], Q = PELDANOS[id];
  const base = Q ? GREMIO[Q.manda ? 'teniente' : Q.oficio] : GREMIO.libre;
  const pulla = C?.pulla || Q?.pulla;
  return { ...base, ...(pulla ? { salida: [pulla] } : {}) };
};

export const FRASES = { JEFES, MIOS, AMIGOS, FINAL, TRUCOS, GREMIO };
// Espaciado amplio (24 s) para mantener el HUD limpio sin mensajes constantes
const CADA = 24, DURA = 3.2;

const jefeDe = P => P && P.id !== 'vuelta' && P.id !== 'camp.10' ? (P.contraVargas ? 'vargas' : P.rivalId || P.quien || (P.banda && BANDAS[P.banda]?.jefe.toLowerCase()) || null) : null;
/** Quiénes pueden hablar en esa prueba, para tener hecha su cara antes de salir. De los amigos elige uno, que es el que se le pasa luego a crearRadio */
export function vocesDe(P, amigos = [], azar = Math.random) {
  const jefe = jefeDe(P), L = amigos.filter(q => q !== jefe && AMIGOS[q]), amigo = L[Math.floor(azar() * L.length)], final = P && (P.id === 'vuelta' || P.id === 'camp.10');
  return { amigo: amigo || null, lista: [...new Set(final ? FINAL.map(q => q[1]) : ['polvo', jefe, amigo])].filter(Boolean) };
}

export function crearRadio(P, carrera, azar = Math.random, amigos = [], soplo = null) {
  const jefe = jefeDe(P);
  const esJefe = jefe && !!JEFES[jefe];
  const BANCO = esJefe ? JEFES : (jefe ? { [jefe]: bancoDe(jefe) } : JEFES);
  const nombreRival = P?.contraVargas ? 'Vargas' : CORREDOR_DE[jefe]?.nombre || PELDANOS[jefe]?.nombre || (P?.banda && BANDAS[P.banda]?.jefe);
  const suyo = jefe && carrera.coches.find(c => !c.esJugador && !c.equipo && c.nombre === nombreRival);
  const yo = carrera.jugador, dichas = new Set(), inicio = yo.recorrido;
  const cerca = amigos.filter(q => q !== jefe && AMIGOS[q]);
  const quien = cerca[Math.floor(azar() * cerca.length)];
  let calla = 4, k = 0, delante = null, estable = 0, avisado = {}, antesRoto = false;
  const di = (qId, banco, que, espera = CADA) => {
    const L = (banco[qId]?.[que] || []).filter(x => !dichas.has(x));
    if (calla > 0 || !L.length) return null;
    const txt = L[Math.floor(azar() * L.length)];
    dichas.add(txt); calla = espera;
    return { quien: qId, txt, dura: DURA };
  };
  const una = (id, f) => { if (avisado[id]) return null; const q = f(); if (q) avisado[id] = true; return q; };

  return {
    paso(dt, sucesos) {
      if (!P || carrera.estado !== 'carrera') return null;
      calla -= dt;
      const f = (yo.recorrido - inicio) / Math.max(1, carrera.meta - inicio), cabe = carrera.modo !== 'eliminacion';
      if (P.id === 'vuelta' || P.id === 'camp.10') {
        if (k < FINAL.length && f >= FINAL[k][0]) { const [, qu, txt] = FINAL[k++]; return { quien: qu, txt, dura: 3.6 }; }
        return null;
      }
      let q = null;
      if (suyo && !suyo.fuera && carrera.tiempo > 10) {
        const va = suyo.recorrido > yo.recorrido;
        if (delante === null) delante = va;
        if (va !== delante && Math.abs(suyo.recorrido - yo.recorrido) > 7) {
          estable += dt;
          if (estable > .7) { delante = va; estable = 0; q = di(jefe, BANCO, va ? 'pasa' : 'pasado'); }
        } else estable = 0;
      }
      if (!q && suyo && carrera.tiempo > 3) q = una('salida', () => di(jefe, BANCO, 'salida'));
      if (!q && P.aprendido?.length && carrera.tiempo > 14) q = una('sabe', () => { if (calla > 0) return null; calla = CADA; return { quien: 'polvo', txt: MANIAS[P.aprendido[0]].aviso, dura: 3.6 }; });
      if (!q && suyo && esJefe && carrera.tiempo > 22) q = una('truco', () => { const txt = TRUCOS[jefe]; if (calla > 0 || !txt) return null; calla = CADA; return { quien: 'polvo', txt, dura: 3.6 }; });
      if (!q && soplo && f > .28) q = una('soplo', () => { if (calla > 0) return null; calla = CADA; return { ...soplo, dura: 3.6 }; });
      if (!q) {
        for (const x of sucesos) {
          if (x.tipo === 'choque' && x.fuerza > 6 && suyo && (x.a === yo && x.b === suyo || x.b === yo && x.a === suyo)) q = di(jefe, BANCO, 'golpe');
        }
      }
      const roto = yo.dano.roto > 0;
      if (!q && antesRoto && !roto) q = di('polvo', MIOS, 'roto');
      antesRoto = roto;
      if (!q && cabe && f > .86) q = una('final', () => di(suyo ? jefe : 'polvo', suyo ? BANCO : MIOS, 'final'));
      if (!q && quien && f > .55) q = una('amigo', () => { if (calla > 0) return null; const L = AMIGOS[quien]; calla = CADA; return { quien, txt: L[Math.floor(azar() * L.length)], dura: DURA }; });
      if (!q && carrera.modo === 'caza' && carrera.presa < 45) q = una('caza', () => di('polvo', MIOS, 'caza'));
      return q;
    },
  };
}
