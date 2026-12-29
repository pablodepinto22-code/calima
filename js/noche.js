// La primera noche: seis jefes, Polvo y una carrera que no se puede ganar. Reglas y texto, sin pantalla.
import { BANDAS, POLVO } from './conquista.js';
import { iguales, NIVELES } from './economia.js';
import { preparar } from './niveles.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
// Se corre en Ciudad Circuito, la única noche del año en que se abre la verja
export const RUTA0 = 'salitre', SALE0 = .06;
/** Polvo sale delante y los seis jefes, contigo. Ellos empujan; quien gana es él. Su Timanfaya está por encima del Alisio que llevas, y lo dice su ficha: no hace falta más trampa */
export const ELENCO0 = [
  { ...POLVO, destreza: 1.14, mejoras: iguales(NIVELES), implacable: true },
  ...Object.values(BANDAS).map((B, k) => ({ nombre: B.jefe, coche: B.coche, pintura: B.pintura, firma: B.jefe.toLowerCase(), destreza: 1.02 - k * .006, arrojo: .95, mejoras: preparar(B.coche, 84) })),
];
// Por la radio, según lo que llevas corrido
export const VOCES0 = [
  [.03, 'yaiza', '¡Quita de ahí, turista!'], [.13, 'tino', '¡Te voy a dejar el coche como un acordeón!'], [.23, 'nira', 'Mira bien el Alisio. Es la última vez que lo conduces.'], [.34, 'guaci', '¡{n}, Polvo está ahí mismo! ¡Se le puede coger!'],
  [.45, 'polvo', '¿Me ves? Es porque te dejo.'], [.56, 'arminda', 'Levanta el pie. Nadie te va a llamar cobarde. Bueno, yo sí.'], [.66, 'polvo', 'Hasta aquí. No eres quien esperaba.'], [.76, 'guaci', 'Pero… ¿cómo puede correr tanto?'], [.88, 'doramas', 'Ve sacando las llaves.'],
];
// Metros que cada jefe quiere sacarte en la salida y en la meta. Entre medias, lo que toque
const SACA = [[14, 190], [8, 150], [2, 115], [-5, 80], [-11, 50], [-18, 22]];
export const EMBISTE = 430; // a estos metros de la meta, si vas por delante de Polvo, te echa de la carretera
/** Lleva a Polvo y a los jefes. Nadie corre más de lo que da su coche: al principio Polvo levanta el pie para que lo veas, y después deja de hacerlo */
export function crearNoche(carrera, t) {
  const k = carrera.coches.findIndex(c => c.firma === 'polvo'), polvo = carrera.coches[k], p = carrera.pilotos[k], yo = carrera.jugador, sale = yo.recorrido; void t;
  polvo.modelo = { ...polvo.modelo, masa: polvo.modelo.masa * 6 }; /* a él nadie lo saca de la calle */ let echa = false; polvo.soloChapa = true; p.calma = 0; p.empeno = 1;
  const jefes = carrera.coches.map((c, i) => ({ c, p: carrera.pilotos[i] })).filter(q => q.p && q.c !== polvo && q.c !== yo); jefes.forEach(q => { q.p.calma = 0; });
  const e = {
    polvo, get avance() { return acotar((yo.recorrido - sale) / (carrera.meta - sale), 0, 1); }, get delante() { return polvo.recorrido - yo.recorrido; }, get suelto() { return e.avance > .40; },
    paso() {
      if (carrera.estado !== 'carrera') return; const f = e.avance, va = e.delante;
      p.tope = e.suelto || va < 30 ? Infinity : Math.max(16, yo.vel + 2 + (45 + 60 * f - va) * .35);
      jefes.forEach((q, i) => { const [a, z] = SACA[i % SACA.length], falta = a + (z - a) * f * f - (q.c.recorrido - yo.recorrido); q.p.empeno = acotar(falta / 40, -1, 1); q.p.tope = falta > -25 ? Infinity : Math.max(16, yo.vel + 1 + (falta + 25) * .3); });
      if (carrera.meta - yo.recorrido < EMBISTE && va < 0) echa = true;
    },
    /** Cómo ha acabado: 'pierde' si llegas detrás, 'embiste' si ibas delante y te ha echado, null si aún se corre. Ganar no está entre los finales. Si Polvo llega y tú no apareces, también se acaba */
    get resultado() { if (echa || carrera.estado === 'fin' && e.delante < 0 && !polvo.tiempoFin) return 'embiste'; if (carrera.estado === 'fin' || polvo.tiempoFin && carrera.tiempo - polvo.tiempoFin > 30) return 'pierde'; return null; },
  };
  return e;
}
