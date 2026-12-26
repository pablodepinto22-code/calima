// La primera noche: seis jefes, Polvo y una carrera que no se puede ganar. Reglas y texto, sin pantalla.
import { BANDAS, POLVO } from './conquista.js';
import { iguales } from './economia.js';
import { recolocar } from './fisica.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
export const RUTA0 = 'central', SALE0 = .06;
/** Polvo sale delante y los seis jefes, contigo. Ellos empujan; quien gana es él */
export const ELENCO0 = [
  { ...POLVO, destreza: 1.06, brio: 1.16, mejoras: iguales(3), implacable: true },
  ...Object.values(BANDAS).map((B, k) => ({ nombre: B.jefe, coche: B.coche, pintura: B.pintura, firma: B.jefe.toLowerCase(), destreza: 1.02 - k * .006, arrojo: .95, brio: 1.08, mejoras: iguales(3) })),
];
// Por la radio, según lo que llevas corrido
export const VOCES0 = [
  [.03, 'yaiza', '¡Quita de ahí, turista!'], [.13, 'tino', '¡Te voy a dejar el coche como un acordeón!'], [.23, 'nira', 'Mira bien el Alisio. Es la última vez que lo conduces.'], [.34, 'guaci', '¡{n}, Polvo está ahí mismo! ¡Se le puede coger!'],
  [.45, 'polvo', '¿Me ves? Es porque te dejo.'], [.56, 'arminda', 'Levanta el pie. Nadie te va a llamar cobarde. Bueno, yo sí.'], [.66, 'polvo', 'Hasta aquí. No eres quien esperaba.'], [.76, 'guaci', 'Pero… ¿cómo puede correr tanto?'], [.88, 'doramas', 'Ve sacando las llaves.'],
];
// Metros que cada jefe quiere sacarte en la salida y en la meta. Entre medias, lo que toque
const SACA = [[14, 190], [8, 150], [2, 115], [-5, 80], [-11, 50], [-18, 22]];
export const EMBISTE = 430; // a estos metros de la meta, si vas por delante de Polvo, te echa de la carretera
/** Lleva a Polvo y a los jefes. Corren más cuanto más les haces falta; a Polvo no se le rompe ni se le deja tirado, y nadie llega a la meta por delante de él */
export function crearNoche(carrera, t) {
  const k = carrera.coches.findIndex(c => c.firma === 'polvo'), polvo = carrera.coches[k], p = carrera.pilotos[k], yo = carrera.jugador, sale = yo.recorrido;
  const suyo = { ...polvo.modelo, masa: polvo.modelo.masa * 6 }; /* a él nadie lo saca de la calle */ let brio = 0, quieto = 0, echa = false; polvo.soloChapa = true;
  const jefes = carrera.coches.map((c, i) => ({ c, p: carrera.pilotos[i], base: c.modelo, brio: 0 })).filter(q => q.p && q.c !== polvo && q.c !== yo); jefes.forEach(q => { q.p.calma = 0; }); p.calma = 0;
  const conBrio = (base, b) => b > .004 ? { ...base, potencia: base.potencia * (1 + b), punta: base.punta * (1 + b * .6), agarre: base.agarre * (1 + b * .8), frenada: base.frenada * (1 + b * .8) } : base;
  const e = {
    polvo, get avance() { return acotar((yo.recorrido - sale) / (carrera.meta - sale), 0, 1); }, get delante() { return polvo.recorrido - yo.recorrido; }, get suelto() { return e.avance > .45; },
    paso(dt) {
      if (carrera.estado !== 'carrera') return; const f = e.avance; let va = e.delante;
      // Atascado o muy atrás, donde no lo ves, vuelve a salir de la calima pisándote los talones
      quieto = polvo.vel < 6 && carrera.tiempo > 5 ? quieto + dt : 0; if (va < -26 && (quieto > .8 || va < -55) && !yo.via) { const v = Math.max(24, yo.vel + 10); recolocar(polvo, t, yo.s - 24, acotar(-yo.d, -t.ancho[yo.i] / 2 + 2, t.ancho[yo.i] / 2 - 2)); Object.assign(polvo, { vx: Math.sin(polvo.rumbo) * v, vz: Math.cos(polvo.rumbo) * v, vel: v, vF: v }); quieto = 0; brio = 1; va = -24; }
      // Al principio se deja ver. Después se va
      const quiere = e.suelto ? 68 + 640 * (f - .45) : 32 + 80 * f, falta = quiere - va, b = va < 12 ? acotar(1.3 - va / 40, 1, 2.4) : acotar((falta - 2) / 26, 0, 1.4); brio += acotar(b - brio, -.35 * dt, 3 * dt);
      p.extra = va < 12 ? acotar(1.26 + brio * .20, 1.26, 1.75) : e.suelto ? acotar(1.14 + falta / 240, 1.10, 1.55) : acotar(1 + falta / 60, .86, 1.45);
      polvo.modelo = conBrio(suyo, brio); if (e.suelto || falta > 0) polvo.nitro = Math.max(polvo.nitro, .4);
      jefes.forEach((q, i) => { const [a, z] = SACA[i % SACA.length], falta = a + (z - a) * f * f - (q.c.recorrido - yo.recorrido); q.brio += acotar(acotar(falta / 60, 0, 1) - q.brio, -.4 * dt, 1.4 * dt); q.p.extra = acotar(1 + falta / 110, .84, 1.34); q.c.modelo = conBrio(q.base, q.brio); });
      if (carrera.meta - yo.recorrido < EMBISTE && va < 0) echa = true;
    },
    /** Cómo ha acabado: 'pierde' si llegas detrás, 'embiste' si ibas delante y te ha echado, null si aún se corre. Ganar no está entre los finales. Si Polvo llega y tú no apareces, también se acaba */
    get resultado() { if (echa || carrera.estado === 'fin' && e.delante < 0 && !polvo.tiempoFin) return 'embiste'; if (carrera.estado === 'fin' || polvo.tiempoFin && carrera.tiempo - polvo.tiempoFin > 30) return 'pierde'; return null; },
  };
  return e;
}
