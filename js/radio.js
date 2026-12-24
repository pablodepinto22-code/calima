// Voces en carrera: rivales y amigos hablan por la radio mientras conduces, sin parar nada. Solo reglas y texto, sin pantalla.
import { BANDAS } from './conquista.js';

// Lo que dice cada jefe cuando corre contra ti. pasa: te adelanta. pasado: lo adelantas tú
const JEFES = {
  yaiza: { salida: ['Aquí se sube con pulmón.', '¡Aparta, que voy!'], pasa: ['Con permiso, que voy con prisa.', '¿Te has parado a mirar las vistas?'], pasado: ['¡Eh! Esa curva era mía.', 'Vale, vale. Ahora en serio.'], golpe: ['¡La pintura, por favor!', '¿Tú conduces o empujas?'], final: ['Queda poco. ¡Sin respirar!'] },
  doramas: { salida: ['Con calma. La marea trabaja sola.', 'Yo no empujo. Peso.'], pasa: ['Paso. Sin hacer olas.', 'El puerto es mío, y se nota.'], pasado: ['Buen hueco. No habrá otro.', 'Pasa, pasa. Ya bajará la marea.'], golpe: ['Eso ha sonado a barco.', 'Con cuidado, que esto pesa.'], final: ['Queda poco cabo. Decide.'] },
  tino: { salida: ['¡Huele a goma! ¡Qué maravilla!', '¡Gas, gas, gas!'], pasa: ['¡Adiós! ¡Guárdame sitio!', '¡Que no te vea cenar polvo!'], pasado: ['¡Uy! ¿De dónde has salido?', '¡Muy bonito! ¡Ahora me toca!'], golpe: ['¡Ja! Eso lo arreglo con un martillo.', '¡Ese bollo es de recuerdo!'], final: ['¡Lo último! ¡Que arda!'] },
  nira: { salida: ['Suerte. La vas a necesitar.', 'Mira y aprende.'], pasa: ['Frenas demasiado pronto.', 'Limpio. Así se hace.'], pasado: ['Interesante.', 'Disfruta. Te dura tres curvas.'], golpe: ['Qué vulgaridad.', 'Eso no lo hace quien sabe.'], final: ['Ahora, sin fallos.'] },
  ubay: { salida: ['Baja la voz. Escucha la carretera.', 'La niebla ya sabe que vienes.'], pasa: ['No me has visto. Normal.', 'Sigue mis luces, si puedes.'], pasado: ['Bien leído.', 'Vaya. Conoces el camino.'], golpe: ['Has despertado a medio monte.', 'Despacio. El monte es viejo.'], final: ['Ya se ve la luz.'] },
  arminda: { salida: ['Todo empieza en cero. Tú también.', 'Cuenta los kilómetros. Yo los cuento.'], pasa: ['Kilómetro para mí.', 'No levantes el pie. Yo no lo hago.'], pasado: ['Eso me gusta.', 'Corres como corría alguien que conozco.'], golpe: ['Conmigo, no.', 'He tenido golpes peores.'], final: ['Lo que quede de motor, ahora.'] },
};
const MIOS = { guaci: { bien: ['¡Eso es! ¡Sigue así!', '¡Qué pasada, qué pasada!'], primero: ['¡Vas primero! No mires atrás.', '¡Delante no hay nadie!'], ultimo: ['Vas en cola. Tranquilidad y buena trazada.', 'Desde atrás se ve todo mejor. Venga.'], roto: ['¿Todo bien? Arranca, que aún llegas.'], final: ['¡Lo último! ¡A fondo!'], caza: ['¡Ya se le ven las luces!'] } };
// La última carrera lleva su guion: a qué parte del recorrido habla cada cual
const FINAL = [
  [.03, 'guaci', 'Tranquilidad. Son dos vueltas.'], [.10, 'polvo', 'Apaga la radio. Yo la apagué.'], [.17, 'doramas', 'Ni caso. Aquí seguimos todos.'], [.25, 'nira', 'Fíjate: frena tarde y abre la salida. Es él. Es su manera.'], [.34, 'tino', '¿Llevas el cable? ¡Bien! Y que no haga falta.'],
  [.42, 'arminda', 'El viaducto. Fue aquí.'], [.47, 'polvo', 'Aquí no se levanta el pie.'], [.52, 'candelaria', 'Una vuelta. Hasta aquí llegué yo.'], [.60, 'polvo', 'Nadie había aguantado tanto detrás de mí.'], [.68, 'ubay', 'La calima también le ciega a él. Espera su fallo.'],
  [.76, 'yaiza', 'Mi abuela está de pie. ¡De pie!'], [.84, 'nira', 'Papá, si me oyes… no la sueltes. Corre de verdad.'], [.90, 'polvo', 'Te oigo.'], [.955, 'candelaria', '¡Doscientos metros! ¡No pares ahora!'],
];
export const FRASES = { JEFES, MIOS, FINAL };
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
    if (!q) for (const x of sucesos) { if (x.tipo === 'choque' && x.fuerza > 4 && suyo && (x.a === yo && x.b === suyo || x.b === yo && x.a === suyo)) q = di(jefe, JEFES, 'golpe'); if (x.tipo === 'derrumbe' && x.coche === yo || x.tipo === 'roto' && x.mio) q ||= di('guaci', MIOS, 'bien'); }
    const roto = yo.dano.roto > 0; if (!q && antesRoto && !roto) q = di('guaci', MIOS, 'roto'); antesRoto = roto;
    if (!q && cabe && f > .84) q = una('final', () => di(suyo ? jefe : 'guaci', suyo ? JEFES : MIOS, 'final'));
    if (!q && carrera.modo === 'caza' && carrera.presa < 45) q = una('caza', () => di('guaci', MIOS, 'caza'));
    if (!q && carrera.coches.length > 2 && f > .3 && carrera.tiempo > 15) { const vivos = carrera.coches.filter(c => !c.fuera).length; if (yo.puesto === 1) q = una('primero', () => di('guaci', MIOS, 'primero', 14)); else if (yo.puesto === vivos) q = una('ultimo', () => di('guaci', MIOS, 'ultimo', 14)); }
    return q;
  } };
}
