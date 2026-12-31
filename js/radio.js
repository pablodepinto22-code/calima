// Voces en carrera: rivales y tu banda hablan por la radio con carácter de competición. Solo reglas y texto.
import { MANIAS } from './manias.js';
import { BANDAS } from './conquista.js';
import { PELDANOS } from './escalera.js';

const JEFES = {
  mateo: { mania: ['¡Cuesta arriba no hay frenos!', '¡Mira cómo escupe fuego el turbo!'], salida: ['{n}, aquí no hay comisarios que te salven.', '¡Vamos a ver si todavía te queda pulso!', 'Hoy rozamos los muros o nos vamos a casa.'], pasa: ['¡Demasiado limpio, {n}! ¡Despierta!', '¡Adiós! Aprende a soltar el miedo.'], pasado: ['¡Eso sí me gusta! ¡No aflojes!', '¡Ahora empieza la carrera de verdad!'], golpe: ['¡Chapa contra chapa! ¡Así se corre!', '¿Eso es todo lo que tienes?'], final: ['¡Último tramo! ¡Quien levante pierde!'] },
  doramas: { mania: ['Por ahí no se pasa. Por ningún lado.', 'He hundido cosas más grandes que tú.'], salida: ['Vuelves de lejos, {n}. Demuestra que aguantas.', 'Yo no corro por fama. Yo aguanto hasta el final.', 'En el puerto gana quien no parpadea.'], pasa: ['Fuera de mi puerto.', 'Aparta o te aparto.'], pasado: ['Disfruta. Voy detrás. Y peso.', 'Mala idea ponerte delante.', 'La marea siempre vuelve.'], golpe: ['Eso era una caricia.', '¿Otra? Tengo muchas.'], final: ['Última marea. Aguanta el timón.'] },
  tino: { mania: ['¡Quita, que no freno! ¡Que no freno!', '¡Los frenos son para cobardes!'], salida: ['¡Te voy a doblar el chasis, {n}!', '¡Gas a fondo y hierro caliente!', '¡Hoy probamos si tu motor aguanta el volcán!'], pasa: ['¡Cómete mi ceniza!', '¡Así se pasa! ¡A lo bruto!'], pasado: ['¡Que no! ¡Que ahí iba yo!', '¡Ahora sí que me has calentado la sangre!'], golpe: ['¡JA! ¡Otro! ¡Dame otro!', '¡Ese ruido eran tus costillas!'], final: ['¡Lo último! ¡Que arda el asfalto!'] },
  nira: { mania: ['Cerrado. Para ti, siempre cerrado.', 'Ese hueco no es para gente oxidada.'], salida: ['{n}. Cinco años tarde.', 'Mira mi matrícula. Es lo único que verás.', 'El campeonato no te echaba de menos.'], pasa: ['Frenas dos metros antes de tiempo.', 'Ni me he despeinado.'], pasado: ['Ha sido suerte. No habrá más.', 'Error mío. No tuyo. Mío.'], golpe: ['¡No me toques el coche!', 'Conduces como un aficionado.'], final: ['Hora de recordarte tu sitio.'] },
  ubay: { mania: ['Yo voy por aquí. Tú no llegas.', 'Este camino se traga a los de circuito.'], salida: ['Corre, {n}. Aquí no hay escapatorias.', 'No vas a oírme llegar entre la niebla.', 'La montaña no respeta títulos viejos.'], pasa: ['Ya estaba detrás de ti. Siempre lo estoy.', 'Apaga las luces. No te sirven.'], pasado: ['Bien. Ahora te persigo yo.', 'No mires atrás. Mira el vértice.'], golpe: ['El barranco está justo ahí.', 'Un toque más y vuelas.'], final: ['Aquí se acaba tu camino.'] },
  bruno: { mania: ['¡A fondo sin levantar! ¡Mírame pasar!', '¡Esta recta la diseñé yo!'], salida: ['Vargas me mandó cerrar esta puerta, {n}.', 'Si quieres Ciudad Circuito, pásame antes.', 'Hoy no hay piedad en el crono.'], pasa: ['¡Levantas el pie! ¡Yo nunca!', '¡Demasiado lento para el campeonato!'], pasado: ['¡Eso no te lo consiento!', '¡Vuelve atrás! ¡No estás listo!'], golpe: ['¡Conmigo no se juega!', '¿Queriendo revancha a golpes?'], final: ['¡Últimas curvas! ¡Sin tregua!'] },
  vargas: { mania: ['Trazada perfecta. Aprende.', 'Dos décimas más rápido en cada sector.'], salida: ['Deberías haberte quedado retirado, {n}.', 'Te saqué una vez. Lo haré otra vez.', 'Este campeonato tiene un solo dueño.'], pasa: ['Sigues frenando donde te saqué hace años.', 'No estás a mi altura. Nunca lo estuviste.'], pasado: ['¡No te metas por dentro o nos vamos los dos!', 'Imposible. Nadie frena tan tarde aquí.'], golpe: ['¿Quieres repetir lo del muro?', '¡Quítate de mi trazada!'], final: ['¡La corona no sale de mis manos!'] },
};

const MIOS = {
  polvo: {
    bien: ['Eso es. Sangre fría y trazada limpia.', 'Buen golpe de volante. Sigue así.'],
    primero: ['Vas primero. Controla el ritmo y no regales nada.', 'Delante no hay nadie, {n}. Cierra el interior.'],
    ultimo: ['Vas atrás. Cabeza fría, busca el rebufo y remonta.', 'No te pongas nervioso: frena antes y sal más rápido.'],
    roto: ['Chapa rota. Vuelve a la pista y no pierdas el foco.'],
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
  mateo: ['¡Frena tarde y sal cruzado, {n}!', '¡Ese ritmo sí que da miedo!'],
  doramas: ['Aquí el puerto. Aguanta firme. Corto.', 'Te oigo por la radio, {n}. No cedas.'],
  tino: ['¡ESE MOTOR SUENA A GLORIA! ¡Aprieta!', '¡Dales duro en la salida de curva!'],
  ubay: ['Hay hueco por el interior. Tómalo.', 'Respira. La trazada manda.'],
  nira: ['Un metro más tarde en la frenada. Solo uno.', 'Buena vuelta. Así se corre en Ciudad Circuito.'],
  bruno: ['¡No levantes el pie, {n}! ¡A por Vargas!', 'Cabeza arriba. Mira lejos, no al morro.'],
};

const FINAL = [
  [.03, 'polvo', 'Dos vueltas a Calima. Aquí te sacaron. Aquí lo recuperas.'],
  [.12, 'vargas', 'Cinco años esperando para volver a perder contra mí.'],
  [.21, 'doramas', 'Puerto en la radio. No le dejes hueco en el muro.'],
  [.30, 'mateo', '¡Vamos, {n}! ¡Enséñale a Vargas cómo se frena!'],
  [.40, 'nira', 'Está forzando demasiado en el sector dos. Lo tienes.'],
  [.50, 'vargas', 'Nadie me quita este campeonato. ¡Nadie!'],
  [.60, 'bruno', 'Te dejé el coche a punto. No levantes en la bajada.'],
  [.70, 'tino', '¡A fondo hasta que reviente el cuentavueltas!'],
  [.80, 'ubay', 'Entre la calima gana quien conoce cada metro.'],
  [.89, 'vargas', '¡No vas a pasarme en la última curva!'],
  [.955, 'polvo', 'Línea libre, {n}. Llévate el campeonato.'],
];

const GREMIO = {
  mecanico: { pasa: ['Eso es afinar. Toma nota.', '¿Oyes? Ni un tornillo suelto.'], pasado: ['¿Qué lleva ese motor debajo?', 'Me has arrancado las pegatinas.'], golpe: ['¡Que lo acabo de ajustar!', '¡Eso lo pagas en piezas!'], final: ['Y ahora, a fondo hasta que hierva.'] },
  vigia: { pasa: ['Te tenía visto.', 'Mira el retrovisor. Ya no estoy.'], pasado: ['¿De dónde has salido?', 'No vuelvo a parpadear.'], golpe: ['¡Mira por dónde vas!', '¡Eso no lo vi venir!'], final: ['Ya veo la meta. Tú aún no.'] },
  maton: { pasa: ['Con permiso. O sin él.', 'Aparta, que ocupo.'], pasado: ['Pasa, pasa. Ya te cojo.', 'Eso me ha dolido en el orgullo.'], golpe: ['¡Otra! ¡Que me gusta!', '¿Sigues entero? Espera.'], final: ['De aquí no sales con las dos puertas.'] },
  teniente: { salida: ['Mi calle, mis reglas, {n}.', 'Aquí el respeto se gana corriendo.', 'Veamos si es verdad lo que dicen de ti.'], pasa: ['Por eso mando aquí.', 'Aún te falta ritmo, {n}.'], pasado: ['No te acostumbres.', 'Todavía queda carrera.'], golpe: ['¡Eso va a costarte caro!', '¿Así corres en Ciudad Circuito?'], final: ['¡Último tramo! ¡No aflojes!'] },
};

const bancoDe = Q => ({ ...GREMIO[Q.manda ? 'teniente' : Q.oficio], ...(Q.manda ? {} : { salida: [Q.pulla] }) });
export const FRASES = { JEFES, MIOS, AMIGOS, FINAL, TRUCOS, GREMIO };
const CADA = 9, DURA = 3.6;

export function crearRadio(P, carrera, azar = Math.random, amigos = [], soplo = null) {
  const Q = P && PELDANOS[P.quien];
  const jefe = P && P.id !== 'vuelta' && P.id !== 'camp.10' ? (P.contraVargas ? 'vargas' : P.quien || BANDAS[P.banda].jefe.toLowerCase()) : null;
  const BANCO = Q ? { [jefe]: bancoDe(Q) } : JEFES;
  const nombreRival = Q ? Q.nombre : P?.contraVargas ? 'Vargas' : BANDAS[P?.banda]?.jefe;
  const suyo = jefe && carrera.coches.find(c => !c.esJugador && !c.equipo && c.nombre === nombreRival);
  const yo = carrera.jugador, dichas = new Set(), inicio = yo.recorrido;
  const cerca = amigos.filter(q => q !== jefe && q !== BANDAS[P?.banda]?.jefe.toLowerCase() && AMIGOS[q]);
  const quien = cerca[Math.floor(azar() * cerca.length)];
  let calla = 0, k = 0, delante = null, estable = 0, avisado = {}, antesRoto = false;
  const di = (quien, banco, que, espera = CADA) => {
    const L = (banco[quien]?.[que] || []).filter(x => !dichas.has(x));
    if (calla > 0 || !L.length) return null;
    const txt = L[Math.floor(azar() * L.length)];
    dichas.add(txt); calla = espera;
    return { quien, txt, dura: DURA };
  };
  const una = (id, f) => { if (avisado[id]) return null; const q = f(); if (q) avisado[id] = true; return q; };

  return {
    paso(dt, sucesos) {
      if (!P || carrera.estado !== 'carrera') return null;
      calla -= dt;
      const f = (yo.recorrido - inicio) / Math.max(1, carrera.meta - inicio), cabe = carrera.modo !== 'eliminacion';
      if (P.id === 'vuelta' || P.id === 'camp.10') {
        if (k < FINAL.length && f >= FINAL[k][0]) { const [, qu, txt] = FINAL[k++]; return { quien: qu, txt, dura: 4.2 }; }
        return null;
      }
      let q = null;
      if (suyo && !suyo.fuera && carrera.tiempo > 6) {
        const va = suyo.recorrido > yo.recorrido;
        if (delante === null) delante = va;
        if (va !== delante && Math.abs(suyo.recorrido - yo.recorrido) > 5) {
          estable += dt;
          if (estable > .5) { delante = va; estable = 0; q = di(jefe, BANCO, va ? 'pasa' : 'pasado'); }
        } else estable = 0;
      }
      if (!q && suyo && carrera.tiempo > 2) q = una('salida', () => di(jefe, BANCO, 'salida'));
      if (!q && P.aprendido?.length && carrera.tiempo > 6) q = una('sabe', () => { if (calla > 0) return null; calla = CADA; return { quien: 'polvo', txt: MANIAS[P.aprendido[0]].aviso, dura: 4.4 }; });
      if (!q && suyo && carrera.tiempo > 11) q = una('truco', () => { const txt = Q ? null : TRUCOS[jefe]; if (calla > 0 || !txt) return null; calla = CADA; return { quien: 'polvo', txt, dura: 4.4 }; });
      if (!q && soplo && f > .22) q = una('soplo', () => { if (calla > 0) return null; calla = CADA; return { ...soplo, dura: 4.6 }; });
      if (!q) {
        for (const x of sucesos) {
          if ((x.tipo === 'firma' || x.tipo === 'atajo' && jefe === 'ubay') && x.coche === suyo && Math.abs(suyo.recorrido - yo.recorrido) < 40) q ||= di(jefe, BANCO, 'mania', 12);
          if (x.tipo === 'choque' && x.fuerza > 4 && suyo && (x.a === yo && x.b === suyo || x.b === yo && x.a === suyo)) q = di(jefe, BANCO, 'golpe');
          if (x.tipo === 'derrumbe' && x.coche === yo || x.tipo === 'roto' && x.mio) q ||= di('polvo', MIOS, 'bien');
        }
      }
      const roto = yo.dano.roto > 0;
      if (!q && antesRoto && !roto) q = di('polvo', MIOS, 'roto');
      antesRoto = roto;
      if (!q && cabe && f > .84) q = una('final', () => di(suyo ? jefe : 'polvo', suyo ? BANCO : MIOS, 'final'));
      if (!q && quien && f > .5) q = una('amigo', () => { if (calla > 0) return null; const L = AMIGOS[quien]; calla = CADA; return { quien, txt: L[Math.floor(azar() * L.length)], dura: DURA }; });
      if (!q && carrera.modo === 'caza' && carrera.presa < 45) q = una('caza', () => di('polvo', MIOS, 'caza'));
      if (!q && carrera.coches.length > 2 && f > .3 && carrera.tiempo > 15) {
        const vivos = carrera.coches.filter(c => !c.fuera).length;
        if (yo.puesto === 1) q = una('primero', () => di('polvo', MIOS, 'primero', 14));
        else if (yo.puesto === vivos) q = una('ultimo', () => di('polvo', MIOS, 'ultimo', 14));
      }
      return q;
    },
  };
}
