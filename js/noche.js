// La primera noche: seis jefes, Polvo y una carrera que no está hecha para ganarse. Reglas y texto, sin pantalla.
import { BANDAS, POLVO } from './conquista.js';
import { iguales } from './economia.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
export const RUTA0 = 'central', SALE0 = .06;
/** Polvo sale delante y los seis jefes, contigo. Ellos empujan; quien gana es él */
export const ELENCO0 = [
  { ...POLVO, destreza: 1.06, brio: 1.16, mejoras: iguales(3), implacable: true },
  ...Object.values(BANDAS).map((B, k) => ({ nombre: B.jefe, coche: B.coche, pintura: B.pintura, firma: B.jefe.toLowerCase(), destreza: .97 - k * .008, arrojo: .9, brio: 1.02, mejoras: iguales(2) })),
];
// Por la radio, según lo que llevas corrido
export const VOCES0 = [
  [.03, 'yaiza', '¡Quita de ahí, turista!'], [.13, 'tino', '¡Te voy a dejar el coche como un acordeón!'], [.23, 'nira', 'Mira bien el Alisio. Es la última vez que lo conduces.'], [.34, 'guaci', '¡{n}, Polvo está ahí mismo! ¡Se le puede coger!'],
  [.45, 'polvo', '¿Me ves? Es porque te dejo.'], [.56, 'arminda', 'Levanta el pie. Nadie te va a llamar cobarde. Bueno, yo sí.'], [.66, 'polvo', 'Hasta aquí. No eres quien esperaba.'], [.76, 'guaci', 'Pero… ¿cómo puede correr tanto?'], [.88, 'doramas', 'Ve sacando las llaves.'],
];
/** Lleva a Polvo: al principio se deja ver unos metros por delante y en el último tercio se va. No hace trampas: solo corre más */
export function crearNoche(carrera) {
  const k = carrera.coches.findIndex(c => c.firma === 'polvo'), polvo = carrera.coches[k], p = carrera.pilotos[k], yo = carrera.jugador, sale = yo.recorrido, base = { ...polvo.modelo, masa: polvo.modelo.masa * 1.7 }; /* a él nadie lo saca de la calle */ let brio = 0;
  carrera.pilotos.forEach((q, i) => { if (q && i !== k) { q.elastico = true; q.calma = 0; } }); p.calma = 0;
  const e = {
    polvo, get avance() { return acotar((yo.recorrido - sale) / (carrera.meta - sale), 0, 1); }, get delante() { return polvo.recorrido - yo.recorrido; }, get suelto() { return e.avance > .62; },
    paso(dt) {
      if (carrera.estado !== 'carrera') return; const va = e.delante, f = e.avance, quiere = e.suelto ? 45 + 330 * (f - .62) : 14 + 26 * f, falta = quiere - va; // metros que le faltan para ir donde quiere
      // Cuanto más atrás lo dejas, más corre. No basta con pasarlo: hay que aguantarlo
      const b = va < 0 ? acotar(.55 - va / 70, .55, 1.7) : e.suelto ? acotar(falta / 60, .22, .9) : acotar((falta - 6) / 40, 0, .34); brio += acotar(b - brio, -.4 * dt, 1.1 * dt);
      p.extra = va < 0 ? acotar(1.14 + brio * .20, 1.14, 1.46) : e.suelto ? acotar(1.10 + falta / 600, 1.08, 1.24) : acotar(1 + falta / 110, .80, 1.12);
      polvo.modelo = brio > .004 ? { ...base, potencia: base.potencia * (1 + brio), punta: base.punta * (1 + brio * .6), agarre: base.agarre * (1 + brio * .8), frenada: base.frenada * (1 + brio * .8) } : base; if (e.suelto || va < 0) polvo.nitro = Math.max(polvo.nitro, .3);
    },
    /** Ha terminado: true si has ganado, false si no, null si aún se corre. Si Polvo llega y tú no apareces, también se acaba */
    get resultado() { if (carrera.estado === 'fin') return carrera.puestoEquipo() === 1; if (polvo.tiempoFin && carrera.tiempo - polvo.tiempoFin > 30) return false; return null; },
  };
  return e;
}
