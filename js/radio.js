// Voces en carrera: rivales y amigos hablan por la radio mientras conduces, sin parar nada. Solo reglas y texto, sin pantalla.
import { MANIAS } from './manias.js';
import { BANDAS } from './conquista.js';
import { PELDANOS } from './escalera.js';

// Lo que dice cada jefe cuando corre contra ti. pasa: te adelanta. pasado: lo adelantas tú
const JEFES = {
  yaiza: { mania: ['¡Cuesta arriba no me sigue nadie, y tú menos!', '¿Notas el turbo? ¡Pues llora!'], salida: ['¡{n}, aparta esa chatarra!', '¡Te voy a barrer de mi calle!', '¡Hoy cenas polvo, {n}!'], pasa: ['¡Adiós, tortuga!', '¿Te has parado a mirar las vistas?', '¡Ni las macetas te ven llegar!'], pasado: ['¡Eh! ¡Vuelve aquí ahora mismo!', '¡Esa me la pagas!'], golpe: ['¡Te arranco la puerta!', '¿Empujas? ¡Yo empujo mejor!'], final: ['¡Se acaba! ¡Y sigues detrás!'] },
  doramas: { mania: ['Por ahí no se pasa. Por ningún lado.', 'He hundido cosas más grandes que tú.'], salida: ['Te voy a aplastar despacio, {n}.', 'Yo no corro. Yo arrollo.', 'Zarpamos. Tú, sin salvavidas.'], pasa: ['Fuera de mi puerto.', 'Aparta o te aparto.'], pasado: ['Disfruta. Voy detrás. Y peso.', 'Mala idea ponerte delante.', 'La marea siempre vuelve.'], golpe: ['Eso era una caricia.', '¿Otra? Tengo muchas.'], final: ['Última marea. Te ahogas.'] },
  tino: { mania: ['¡Quita, que no freno! ¡Que no freno!', '¡Los frenos son para cobardes!'], salida: ['¡Te voy a hacer chatarra!', '¡Gas! ¡Gas! ¡Y al que estorbe, golpe!', '¡Hoy ceno parachoques!'], pasa: ['¡Cómete mi ceniza!', '¡Así se pasa! ¡A lo bruto!', '¡Eso que vuela era tu espejo!'], pasado: ['¡Que no! ¡Que ahí iba yo!', '¡Ahora sí que me has enfadado!'], golpe: ['¡JA! ¡Otro! ¡Dame otro!', '¡Ese ruido eran tus costillas!'], final: ['¡Lo último! ¡Que arda todo!'] },
  nira: { mania: ['Cerrado. Para ti, siempre cerrado.', 'Ese hueco no es para gente como tú.'], salida: ['{n}. Otra vez. Qué pereza.', 'Mira mi matrícula. Es lo único que verás.', 'Intenta no salir en la foto.'], pasa: ['Frenas como si tuvieras miedo. Lo tienes.', 'Ni me he despeinado.'], pasado: ['Ha sido suerte. No habrá más.', 'Eso me lo vas a devolver ahora mismo.', 'Error mío. No tuyo. Mío.'], golpe: ['¡No me toques el coche!', 'Qué vulgaridad. Toma.'], final: ['Hora de recordarte tu sitio.'] },
  ubay: { mania: ['Yo voy por aquí. Tú no llegas.', 'Este camino se traga a la gente.'], salida: ['Corre, {n}. Me gusta que corran.', 'No vas a oírme llegar.', 'El monte ya sabe quién gana.'], pasa: ['Ya estaba detrás de ti. Siempre lo estoy.', 'Apaga las luces. No te sirven.'], pasado: ['Bien. Ahora te persigo yo.', 'No mires atrás.', 'Los pinos se están riendo de ti.'], golpe: ['El barranco está justo ahí.', 'Un toque más y vuelas.'], final: ['Aquí se acaba tu camino.'] },
  arminda: { mania: ['¡Todo el motor! ¡Mírame pasar!', '¡Esta recta tiene mi nombre!'], salida: ['¡Te dejé en cero, {n}, y en cero sigues!', '¡Fuera de mi carretera!', '¡Hoy no hay clemencia, {n}!'], pasa: ['¡Levantas el pie! ¡Yo nunca!', '¡Demasiado despacio para mi asfalto!'], pasado: ['¡Eso no te lo consiento!', '¡Vuelve a tu sitio! ¡Atrás!', '¡Eso lo hacía ella! ¡Igual que ella!'], golpe: ['¡Conmigo no se juega!', '¡He salido de cosas peores que tú!'], final: ['¡Ahora! ¡Y sin piedad!'] },
};
const MIOS = { guaci: { bien: ['¡Eso es! ¡Sigue así!', '¡Qué pasada, qué pasada!'], primero: ['¡Vas primero! No mires atrás.', '¡{n}, delante no hay nadie!'], ultimo: ['Vas en cola. Tranquilidad y buena trazada.', 'Desde atrás se ve todo mejor. Venga.'], roto: ['¿Todo bien? Arranca, que aún llegas.'], final: ['¡Lo último! ¡A fondo!'], caza: ['¡Ya se le ven las luces!'] } };
// Lo que Guaci sabe de cada jefe: cómo corre y por dónde se le gana
const TRUCOS = { yaiza: 'Yaiza guarda el turbo para las cuestas. Gánale bajando.', doramas: 'Doramas cierra la puerta y pesa mucho. No lo empujes.', tino: 'Tino frena tardísimo y se abre. Espéralo por dentro.', nira: 'Nira no falla. Pégate a su rebufo y sal al final.', ubay: 'Ubay coge todos los atajos. Mira por dónde se mete.', arminda: 'Arminda vuela en las rectas. Aprieta en las curvas.' };
// Quien ya te ha dado su trozo se cuela en la radio cuando corres contra otra banda
const AMIGOS = {
  yaiza: ['¡Mi abuela te está viendo! ¡Frena bonito!', '¡Venga, criatura, que esas ruedas las domé yo!'], doramas: ['Aquí el puerto. Vas bien. Corto.', 'Te oigo por la radio, {n}. Esta vez no cuelgo.'],
  tino: ['¡ESE MOTOR SUENA A GLORIA! Perdón. Suena a gloria.', '¡No lo quemes, que lo monté con cariño!'], ubay: ['Hay un hueco delante. Espéralo.', 'Respira. Las curvas no se van a ir.'],
  nira: ['Un metro más tarde en la frenada. Solo uno.', 'Buena trazada. Lo apunto en la libreta.'], arminda: ['¡No levantes el pie, {n}! ¡Es una orden!', 'Cabeza arriba. Mira lejos, no al morro.'],
};
// La última carrera lleva su guion: a qué parte del recorrido habla cada cual
const FINAL = [
  [.03, 'guaci', 'Tranquilidad, {n}. Son dos vueltas.'], [.10, 'polvo', '¿Has vuelto para esto? ¡Pues corre!'], [.17, 'doramas', 'Ni caso. Aquí seguimos todos.'], [.25, 'nira', 'Frena tarde y abre la salida. Es él. Es su manera.'], [.34, 'tino', '¿Llevas el cable? ¡Bien! ¡Y que no haga falta!'],
  [.42, 'arminda', 'La última curva. Fue aquí. Mira las rocas… Nada. Sigue.'], [.47, 'polvo', '¿Has mirado? … Has mirado.'], [.52, 'candelaria', 'Una vuelta. Hasta aquí llegué yo.'], [.60, 'polvo', '¿Por qué no te rindes? ¡Todos cogieron el ferri!'], [.68, 'ubay', 'La calima también le ciega a él. Espera su fallo.'],
  [.76, 'yaiza', 'Mi abuela está de pie. ¡Encima de la silla!'], [.84, 'nira', 'Papá, sé que me oyes. Corre de verdad. Y luego vuelve a casa.'], [.90, 'polvo', 'Te oigo.'], [.955, 'candelaria', '¡Doscientos metros, {n}! ¡No pares ahora!'],
];
// La gente de la Escalera habla según su oficio, y los tenientes, a su manera. Lo primero que sueltan es lo suyo (escalera.js)
const GREMIO = {
  mecanico: { pasa: ['Eso es afinar. Toma nota.', '¿Oyes? Ni un tornillo suelto.', 'Tu correa pide auxilio.'], pasado: ['¿Qué le has echado a esa gasolina?', 'Te he visto el escape. Qué pena.'], golpe: ['¡Que lo acabo de pintar!', '¡Eso lo pagas en piezas!'], final: ['Y ahora, a fondo hasta que hierva.'] },
  vigia: { pasa: ['Te tenía visto.', 'Mira por el retrovisor. No, ya no estoy.', 'Llegas tarde. Como avisé.'], pasado: ['¿De dónde has salido?', 'No parpadeo más.'], golpe: ['¡Mira por dónde vas!', '¡Eso sí que no lo vi venir!'], final: ['Ya veo la meta. Tú aún no.'] },
  maton: { pasa: ['Con permiso. O sin él.', 'Aparta, que ocupo.', '¿Te aprieto mucho?'], pasado: ['Pasa, pasa. Ya te cojo.', 'Eso me ha dolido en el orgullo.'], golpe: ['¡Otra! ¡Que me gusta!', 'Eso ha sido un saludo.', '¿Sigues entero? Espera.'], final: ['De aquí no sales con las dos puertas.'] },
  teniente: { salida: ['Mi territorio. Mis reglas. Mi cuneta.', 'La chapa no te la vas a llevar, {n}.', 'Por aquí no se sube, {n}. Se cae.'], pasa: ['Por eso mando yo.', 'Vuelve abajo, {n}. A tu escalón.', 'La Escalera se sube despacio.'], pasado: ['No te acostumbres.', 'Todavía queda carrera.', 'Eso no se lo cuentes a nadie.'], golpe: ['¡Eso va a constar!', '¿Así te enseñaron?'], final: ['¡Mi chapa no sale de aquí!'] },
};
const bancoDe = Q => ({ ...GREMIO[Q.manda ? 'teniente' : Q.oficio], ...(Q.manda ? {} : { salida: [Q.pulla] }) });
export const FRASES = { JEFES, MIOS, AMIGOS, FINAL, TRUCOS, GREMIO };
const CADA = 9, DURA = 3.6;

/** Escucha la carrera y devuelve de vez en cuando { quien, txt, dura }. amigos: los jefes que ya van contigo. soplo: { quien, txt }, lo que te cuenta un teniente al que perdonaste */
export function crearRadio(P, carrera, azar = Math.random, amigos = [], soplo = null) {
  const Q = P && PELDANOS[P.quien], jefe = P && P.id !== 'vuelta' ? P.quien || BANDAS[P.banda].jefe.toLowerCase() : null, BANCO = Q ? { [jefe]: bancoDe(Q) } : JEFES, suyo = jefe && carrera.coches.find(c => !c.esJugador && !c.equipo && c.nombre === (Q ? Q.nombre : BANDAS[P.banda].jefe)), maton = carrera.coches.find(c => c.firma === 'maton'), yo = carrera.jugador, dichas = new Set(), inicio = yo.recorrido;
  const cerca = amigos.filter(q => q !== jefe && q !== BANDAS[P?.banda]?.jefe.toLowerCase() && AMIGOS[q]), quien = cerca[Math.floor(azar() * cerca.length)]; let calla = 0, k = 0, delante = null, estable = 0, avisado = {}, antesRoto = false;
  const di = (quien, banco, que, espera = CADA) => { const L = (banco[quien]?.[que] || []).filter(x => !dichas.has(x)); if (calla > 0 || !L.length) return null; const txt = L[Math.floor(azar() * L.length)]; dichas.add(txt); calla = espera; return { quien, txt, dura: DURA }; }, una = (id, f) => { if (avisado[id]) return null; const q = f(); if (q) avisado[id] = true; return q; };
  return { paso(dt, sucesos) {
    if (!P || carrera.estado !== 'carrera') return null; calla -= dt; const f = (yo.recorrido - inicio) / Math.max(1, carrera.meta - inicio), cabe = carrera.modo !== 'eliminacion';
    if (P.id === 'vuelta') { if (k < FINAL.length && f >= FINAL[k][0]) { const [, quien, txt] = FINAL[k++]; return { quien, txt, dura: 4.2 }; } return null; }
    // Un puesto cuenta cuando se mantiene: en un codo a codo no habla nadie
    let q = null; if (suyo && !suyo.fuera && carrera.tiempo > 6) { const va = suyo.recorrido > yo.recorrido; if (delante === null) delante = va; if (va !== delante && Math.abs(suyo.recorrido - yo.recorrido) > 5) { estable += dt; if (estable > .5) { delante = va; estable = 0; q = di(jefe, BANCO, va ? 'pasa' : 'pasado'); } } else estable = 0; }
    if (!q && suyo && carrera.tiempo > 2) q = una('salida', () => di(jefe, BANCO, 'salida'));
    if (!q && P.aprendido?.length && carrera.tiempo > 6) q = una('sabe', () => { if (calla > 0) return null; calla = CADA; return { quien: 'guaci', txt: MANIAS[P.aprendido[0]].aviso, dura: 4.4 }; });
    if (!q && suyo && carrera.tiempo > 11) q = una('truco', () => { const txt = Q ? maton ? `${maton.nombre} viene a por ti. Que no se te ponga al lado.` : P.oficios?.includes('vigia') ? `${Q.nombre} ha salido por delante. A por la estela.` : null : TRUCOS[jefe]; if (calla > 0 || !txt) return null; calla = CADA; return { quien: 'guaci', txt, dura: 4.4 }; });
    if (!q && soplo && f > .22) q = una('soplo', () => { if (calla > 0) return null; calla = CADA; return { ...soplo, dura: 4.6 }; });
    if (!q) for (const x of sucesos) { if ((x.tipo === 'firma' || x.tipo === 'atajo' && jefe === 'ubay') && x.coche === suyo && Math.abs(suyo.recorrido - yo.recorrido) < 40) q ||= di(jefe, BANCO, 'mania', 12); if (x.tipo === 'choque' && x.fuerza > 4 && suyo && (x.a === yo && x.b === suyo || x.b === yo && x.a === suyo)) q = di(jefe, BANCO, 'golpe'); if (x.tipo === 'derrumbe' && x.coche === yo || x.tipo === 'roto' && x.mio) q ||= di('guaci', MIOS, 'bien'); }
    const roto = yo.dano.roto > 0; if (!q && antesRoto && !roto) q = di('guaci', MIOS, 'roto'); antesRoto = roto;
    if (!q && cabe && f > .84) q = una('final', () => di(suyo ? jefe : 'guaci', suyo ? BANCO : MIOS, 'final'));
    if (!q && quien && f > .5) q = una('amigo', () => { if (calla > 0) return null; const L = AMIGOS[quien]; calla = CADA; return { quien, txt: L[Math.floor(azar() * L.length)], dura: DURA }; });
    if (!q && carrera.modo === 'caza' && carrera.presa < 45) q = una('caza', () => di('guaci', MIOS, 'caza'));
    if (!q && carrera.coches.length > 2 && f > .3 && carrera.tiempo > 15) { const vivos = carrera.coches.filter(c => !c.fuera).length; if (yo.puesto === 1) q = una('primero', () => di('guaci', MIOS, 'primero', 14)); else if (yo.puesto === vivos) q = una('ultimo', () => di('guaci', MIOS, 'ultimo', 14)); }
    return q;
  } };
}
