// Voces en carrera: rivales y amigos hablan por la radio mientras conduces, sin parar nada. Solo reglas y texto, sin pantalla.
import { BANDAS } from './conquista.js';

// Lo que dice cada jefe cuando corre contra ti. pasa: te adelanta. pasado: lo adelantas tú
const JEFES = {
  yaiza: { mania: ['¡Cuesta arriba no me sigue nadie, y tú menos!', '¿Notas el turbo? ¡Pues llora!'], salida: ['¡{n}, aparta esa chatarra!', '¡Te voy a barrer de mi calle!'], pasa: ['¡Adiós, tortuga!', '¿Te has parado a mirar las vistas?'], pasado: ['¡Eh! ¡Vuelve aquí ahora mismo!', '¡Esa me la pagas!'], golpe: ['¡Te arranco la puerta!', '¿Empujas? ¡Yo empujo mejor!'], final: ['¡Se acaba! ¡Y sigues detrás!'] },
  doramas: { mania: ['Por ahí no se pasa. Por ningún lado.', 'He hundido cosas más grandes que tú.'], salida: ['Te voy a aplastar despacio, {n}.', 'Yo no corro. Yo arrollo.'], pasa: ['Fuera de mi puerto.', 'Aparta o te aparto.'], pasado: ['Disfruta. Voy detrás. Y peso.', 'Mala idea ponerte delante.'], golpe: ['Eso era una caricia.', '¿Otra? Tengo muchas.'], final: ['Última marea. Te ahogas.'] },
  tino: { mania: ['¡Quita, que no freno! ¡Que no freno!', '¡Los frenos son para cobardes!'], salida: ['¡Te voy a hacer chatarra!', '¡Gas! ¡Gas! ¡Y al que estorbe, golpe!'], pasa: ['¡Cómete mi ceniza!', '¡Así se pasa! ¡A lo bruto!'], pasado: ['¡Que no! ¡Que ahí iba yo!', '¡Ahora sí que me has enfadado!'], golpe: ['¡JA! ¡Otro! ¡Dame otro!', '¡Ese ruido eran tus costillas!'], final: ['¡Lo último! ¡Que arda todo!'] },
  nira: { mania: ['Cerrado. Para ti, siempre cerrado.', 'Ese hueco no es para gente como tú.'], salida: ['{n}. Otra vez. Qué pereza.', 'Mira mi matrícula. Es lo único que verás.'], pasa: ['Frenas como si tuvieras miedo. Lo tienes.', 'Ni me he despeinado.'], pasado: ['Ha sido suerte. No habrá más.', 'Eso me lo vas a devolver ahora mismo.'], golpe: ['¡No me toques el coche!', 'Qué vulgaridad. Toma.'], final: ['Hora de recordarte tu sitio.'] },
  ubay: { mania: ['Yo voy por aquí. Tú no llegas.', 'Este camino se traga a la gente.'], salida: ['Corre, {n}. Me gusta que corran.', 'No vas a oírme llegar.'], pasa: ['Ya estaba detrás de ti. Siempre lo estoy.', 'Apaga las luces. No te sirven.'], pasado: ['Bien. Ahora te persigo yo.', 'No mires atrás.'], golpe: ['El barranco está justo ahí.', 'Un toque más y vuelas.'], final: ['Aquí se acaba tu camino.'] },
  arminda: { mania: ['¡Todo el motor! ¡Mírame pasar!', '¡Esta recta tiene mi nombre!'], salida: ['¡Te dejé en cero, {n}, y en cero sigues!', '¡Fuera de mi carretera!'], pasa: ['¡Levantas el pie! ¡Yo nunca!', '¡Demasiado despacio para mi asfalto!'], pasado: ['¡Eso no te lo consiento!', '¡Vuelve a tu sitio! ¡Atrás!'], golpe: ['¡Conmigo no se juega!', '¡He salido de cosas peores que tú!'], final: ['¡Ahora! ¡Y sin piedad!'] },
};
const MIOS = { guaci: { bien: ['¡Eso es! ¡Sigue así!', '¡Qué pasada, qué pasada!'], primero: ['¡Vas primero! No mires atrás.', '¡{n}, delante no hay nadie!'], ultimo: ['Vas en cola. Tranquilidad y buena trazada.', 'Desde atrás se ve todo mejor. Venga.'], roto: ['¿Todo bien? Arranca, que aún llegas.'], final: ['¡Lo último! ¡A fondo!'], caza: ['¡Ya se le ven las luces!'] } };
// Lo que Guaci sabe de cada jefe: cómo corre y por dónde se le gana
const TRUCOS = { yaiza: 'Yaiza guarda el turbo para las cuestas. Gánale bajando.', doramas: 'Doramas cierra la puerta y pesa mucho. No lo empujes.', tino: 'Tino frena tardísimo y se abre. Espéralo por dentro.', nira: 'Nira no falla. Pégate a su rebufo y sal al final.', ubay: 'Ubay coge todos los atajos. Mira por dónde se mete.', arminda: 'Arminda vuela en las rectas. Aprieta en las curvas.' };
// La última carrera lleva su guion: a qué parte del recorrido habla cada cual
const FINAL = [
  [.03, 'guaci', 'Tranquilidad, {n}. Son dos vueltas.'], [.10, 'polvo', '¿Has vuelto para esto? ¡Pues corre!'], [.17, 'doramas', 'Ni caso. Aquí seguimos todos.'], [.25, 'nira', 'Frena tarde y abre la salida. Es él. Es su manera.'], [.34, 'tino', '¿Llevas el cable? ¡Bien! ¡Y que no haga falta!'],
  [.42, 'arminda', 'El viaducto. Fue aquí. Mira abajo… Nada. Sigue.'], [.47, 'polvo', '¿Has mirado? … Has mirado.'], [.52, 'candelaria', 'Una vuelta. Hasta aquí llegué yo.'], [.60, 'polvo', '¿Por qué no te rindes? ¡Se han rendido todos!'], [.68, 'ubay', 'La calima también le ciega a él. Espera su fallo.'],
  [.76, 'yaiza', 'Mi abuela está de pie. ¡De pie!'], [.84, 'nira', 'Papá, sé que me oyes. Corre de verdad. Y luego vuelve a casa.'], [.90, 'polvo', 'Te oigo.'], [.955, 'candelaria', '¡Doscientos metros, {n}! ¡No pares ahora!'],
];
export const FRASES = { JEFES, MIOS, FINAL, TRUCOS };
const CADA = 9, DURA = 3.6;

/** Escucha la carrera y devuelve de vez en cuando { quien, txt, dura } */
export function crearRadio(P, carrera, azar = Math.random) {
  const jefe = P && P.id !== 'vuelta' ? BANDAS[P.banda].jefe.toLowerCase() : null, suyo = jefe && carrera.coches.find(c => !c.esJugador && !c.equipo && c.nombre === BANDAS[P.banda].jefe), yo = carrera.jugador, dichas = new Set(), inicio = yo.recorrido;
  let calla = 0, k = 0, delante = null, estable = 0, avisado = {}, antesRoto = false;
  const di = (quien, banco, que, espera = CADA) => { const L = (banco[quien]?.[que] || []).filter(x => !dichas.has(x)); if (calla > 0 || !L.length) return null; const txt = L[Math.floor(azar() * L.length)]; dichas.add(txt); calla = espera; return { quien, txt, dura: DURA }; }, una = (id, f) => { if (avisado[id]) return null; const q = f(); if (q) avisado[id] = true; return q; };
  return { paso(dt, sucesos) {
    if (!P || carrera.estado !== 'carrera') return null; calla -= dt; const f = (yo.recorrido - inicio) / Math.max(1, carrera.meta - inicio), cabe = carrera.modo !== 'eliminacion';
    if (P.id === 'vuelta') { if (k < FINAL.length && f >= FINAL[k][0]) { const [, quien, txt] = FINAL[k++]; return { quien, txt, dura: 4.2 }; } return null; }
    // Un puesto cuenta cuando se mantiene: en un codo a codo no habla nadie
    let q = null; if (suyo && !suyo.fuera && carrera.tiempo > 6) { const va = suyo.recorrido > yo.recorrido; if (delante === null) delante = va; if (va !== delante && Math.abs(suyo.recorrido - yo.recorrido) > 5) { estable += dt; if (estable > .5) { delante = va; estable = 0; q = di(jefe, JEFES, va ? 'pasa' : 'pasado'); } } else estable = 0; }
    if (!q && suyo && carrera.tiempo > 2) q = una('salida', () => di(jefe, JEFES, 'salida'));
    if (!q && suyo && carrera.tiempo > 11) q = una('truco', () => { if (calla > 0) return null; calla = CADA; return { quien: 'guaci', txt: TRUCOS[jefe], dura: 4.4 }; });
    if (!q) for (const x of sucesos) { if ((x.tipo === 'firma' || x.tipo === 'atajo' && jefe === 'ubay') && x.coche === suyo && Math.abs(suyo.recorrido - yo.recorrido) < 40) q ||= di(jefe, JEFES, 'mania', 12); if (x.tipo === 'choque' && x.fuerza > 4 && suyo && (x.a === yo && x.b === suyo || x.b === yo && x.a === suyo)) q = di(jefe, JEFES, 'golpe'); if (x.tipo === 'derrumbe' && x.coche === yo || x.tipo === 'roto' && x.mio) q ||= di('guaci', MIOS, 'bien'); }
    const roto = yo.dano.roto > 0; if (!q && antesRoto && !roto) q = di('guaci', MIOS, 'roto'); antesRoto = roto;
    if (!q && cabe && f > .84) q = una('final', () => di(suyo ? jefe : 'guaci', suyo ? JEFES : MIOS, 'final'));
    if (!q && carrera.modo === 'caza' && carrera.presa < 45) q = una('caza', () => di('guaci', MIOS, 'caza'));
    if (!q && carrera.coches.length > 2 && f > .3 && carrera.tiempo > 15) { const vivos = carrera.coches.filter(c => !c.fuera).length; if (yo.puesto === 1) q = una('primero', () => di('guaci', MIOS, 'primero', 14)); else if (yo.puesto === vivos) q = una('ultimo', () => di('guaci', MIOS, 'ultimo', 14)); }
    return q;
  } };
}
