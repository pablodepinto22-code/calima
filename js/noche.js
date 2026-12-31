// El prólogo en Ciudad Circuito: peleas por el Campeonato de Calima hasta que Darío Vargas te revienta el coche aposta.
import { BANDAS, VARGAS } from './conquista.js';
import { iguales, NIVELES } from './economia.js';
import { preparar } from './niveles.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
export const RUTA0 = 'salitre', SALE0 = .06;

/** Vargas sale como vigente campeón y los 6 mejores pilotos del distrito contigo en parrilla */
export const ELENCO0 = [
  { ...VARGAS, destreza: 1.15, mejoras: iguales(NIVELES), implacable: true },
  ...Object.values(BANDAS).map((B, k) => ({ nombre: B.jefe, coche: B.coche, pintura: B.pintura, firma: B.jefe.toLowerCase(), destreza: 1.02 - k * .006, arrojo: .95, mejoras: preparar(B.coche, 84) })),
];

// Voces en el prólogo: ritmo tenso de campeonato (estilo Rush)
export const VOCES0 = [
  [.03, 'vargas', 'Media vuelta más y te quedas sin título, {n}.'],
  [.14, 'mateo', '¡Ojo al muro exterior, que Vargas no deja sitio!'],
  [.24, 'nira', 'Están rodando dos segundos por debajo del récord.'],
  [.35, 'polvo', 'Desde boxes: llevas mejor tracción saliendo del ángulo. Ataca ahí.'],
  [.47, 'vargas', 'No vas a pasarme en mi circuito. Ni hoy ni nunca.'],
  [.58, 'bruno', 'Vargas, deja de cerrar la trazada o nos matamos todos.'],
  [.69, 'polvo', '¡Lo tienes a rueda! No levantes el pie ahora.'],
  [.80, 'vargas', 'Si quieres el interior, te vas contra el hormigón.'],
  [.88, 'doramas', '¡Van rueda con rueda a doscientos! ¡No cabe ni un papel!'],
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
    polvo: vargas, // alias de compatibilidad con la cinemática de embestida
    vargas,
    get avance() { return acotar((yo.recorrido - sale) / (carrera.meta - sale), 0, 1); },
    get delante() { return vargas.recorrido - yo.recorrido; },
    get suelto() { return e.avance > .38; },
    paso() {
      if (carrera.estado !== 'carrera') return;
      const f = e.avance, va = e.delante;
      // Mantiene a Vargas visible y tenso delante, y en el último tramo prepara la maniobra de cierre
      p.tope = e.suelto || va < 30 ? Infinity : Math.max(16, yo.vel + 2 + (42 + 56 * f - va) * .35);
      jefes.forEach((q, i) => {
        const [a, z] = SACA[i % SACA.length], falta = a + (z - a) * f * f - (q.c.recorrido - yo.recorrido);
        q.p.empeno = acotar(falta / 40, -1, 1);
        q.p.tope = falta > -25 ? Infinity : Math.max(16, yo.vel + 1 + (falta + 25) * .3);
      });
      // En el tramo final del prólogo, si vas pegado o delante, Vargas te cierra a propósito contra el muro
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
