// El prólogo en Ciudad Circuito: final del campeonato retransmitida en directo hasta que Vargas te saca aposta.
import { BANDAS, VARGAS } from './conquista.js';
import { iguales, NIVELES } from './economia.js';
import { preparar } from './niveles.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
export const RUTA0 = 'salitre', SALE0 = .06;

/** Vargas sale como vigente campeón y los 6 jefes del Top 7 contigo en la parrilla de Ciudad Circuito */
export const ELENCO0 = [
  { ...VARGAS, destreza: 1.15, mejoras: iguales(NIVELES), implacable: true },
  ...Object.values(BANDAS).map((B, k) => ({ nombre: B.jefe, coche: B.coche, pintura: B.pintura, firma: B.jefe.toLowerCase(), destreza: 1.04 - k * .006, arrojo: .95, mejoras: preparar(B.coche, 86) })),
];

// Narración en directo del comentarista + tensión en radio durante la vuelta del prólogo
export const VOCES0 = [
  [.03, 'comentarista', '¡Salida limpia! Vargas defiende el interior y {n} se pega a su rebufo.'],
  [.16, 'vargas', 'Media vuelta más y te quedas sin título, {n}.'],
  [.28, 'comentarista', '¡Qué apurada de frenada! Ruedan dos segundos bajo el récord del circuito.'],
  [.40, 'polvo', 'Desde boxes: sales mejor de la chicane. Ataca por dentro en la recta.'],
  [.54, 'comentarista', '¡{n} se empareja con el campeón! ¡Los seis líderes vienen pegados detrás!'],
  [.68, 'vargas', 'Si metes el coche por mi interior, te vas contra el hormigón.'],
  [.80, 'comentarista', '¡Rueda con rueda a doscientos hacia meta! ¡No cabe ni un papel!'],
];

const SACA = [[14, 190], [8, 150], [2, 115], [-5, 80], [-11, 50], [-18, 22]];
export const EMBISTE = 480;

/** Lleva a Darío Vargas y al pelotón en el prólogo del campeonato: si peleas el título, Vargas te saca a propósito */
export function crearNoche(carrera, t) {
  const k = carrera.coches.findIndex(c => c.firma === 'vargas'), vargas = carrera.coches[k], p = carrera.pilotos[k], yo = carrera.jugador, sale = yo.recorrido; void t;
  vargas.modelo = { ...vargas.modelo, masa: vargas.modelo.masa * 6 };
  let echa = false; vargas.soloChapa = true; p.calma = 0; p.empeno = 1;
  const jefes = carrera.coches.map((c, i) => ({ c, p: carrera.pilotos[i] })).filter(q => q.p && q.c !== vargas && q.c !== yo);
  jefes.forEach(q => { q.p.calma = 0; });
  const e = {
    polvo: vargas,
    vargas,
    get avance() { return acotar((yo.recorrido - sale) / (carrera.meta - sale), 0, 1); },
    get delante() { return vargas.recorrido - yo.recorrido; },
    get suelto() { return e.avance > .38; },
    paso() {
      if (carrera.estado !== 'carrera') return;
      const f = e.avance, va = e.delante;
      p.tope = e.suelto || va < 30 ? Infinity : Math.max(16, yo.vel + 2 + (42 + 56 * f - va) * .35);
      jefes.forEach((q, i) => {
        const [a, z] = SACA[i % SACA.length], falta = a + (z - a) * f * f - (q.c.recorrido - yo.recorrido);
        q.p.empeno = acotar(falta / 40, -1, 1);
        q.p.tope = falta > -25 ? Infinity : Math.max(16, yo.vel + 1 + (falta + 25) * .3);
      });
      if (carrera.meta - yo.recorrido < EMBISTE && va < 24) echa = true;
    },
    get resultado() {
      if (echa || carrera.estado === 'fin' && e.delante < 24 && !vargas.tiempoFin) return 'embiste';
      if (carrera.estado === 'fin' || vargas.tiempoFin && carrera.tiempo - vargas.tiempoFin > 30) return 'pierde';
      return null;
    },
  };
  return e;
}
