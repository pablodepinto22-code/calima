// Arranque abierto en Calima: sin encierros ni territorios. Empiezas fuera del Top 100 y toda la isla está libre.
import { proxima, ZONAS_MAPA } from './conquista.js';
import { abiertas, CAPITULOS, pasoDe, tramo } from './camino.js';
import { MEJORAS, precioMejora } from './economia.js';
import { hipo } from './hipo.js';

export const PRIMERA = 'risco', PASOS = 5;
export const guiando = () => false;
export const estrena = () => false;
export const alcance = sitios => sitios;

export const COMO = {
  parrilla: 'Mete el coche en el hueco pintado del suelo y frena del todo.',
  semaforo: 'Para en la raya. Cuando se ponga verde, acelera a fondo.',
  radar: 'Coge carrerilla y pasa por debajo a más de 90 km/h.',
  arco: 'Pasa por debajo del arco, sin parar.',
  derrape: 'Acelera, gira a fondo y toca el freno: el coche tiene que irse de lado.',
  barrera: 'No frenes: atraviesa la barrera.',
  toque: 'Acércate despacio a su coche y dale un golpecito.',
  lado: 'Pon tu coche junto al suyo y frena del todo.',
  hilo: 'Cruza la calle por donde está el hilo.',
  foso: 'Entra en la marca naranja y frena del todo.',
  cruzado: 'Gira el coche hasta cortar la calle y frena.',
};

export const CONSEJOS = {
  circuito: ['Frena antes de la curva y acelera al salir, no dentro.', 'Pégate a quien va delante: su rebufo te lleva.', 'Guarda el turbo para salir de las curvas lentas.'],
  eliminacion: ['No hace falta ir en cabeza: basta con no ir en cola cuando el reloj llegue a cero.', 'Usa el turbo si ves que te quedas atrás.'],
  crono: ['Si el circuito tiene atajo, cógelo: es lo que más segundos quita.', 'Un muro cuesta más que frenar un poco antes.'],
  puertas: ['Cada puerta da segundos. No las busques perfectas: llega.', 'Guarda el turbo para las rectas, y si ves un atajo, dentro.'],
  travesia: ['No hay segunda vuelta: mejor limpio que loco.', 'Los atajos van por arriba: busca las flechas gastadas del suelo y la rampa.'],
  radares: ['Suelta el turbo justo antes de cada radar, no después.', 'Da igual llegar el último: cuenta la velocidad de cada radar.'],
  tropel: ['Sal con turbo y quítate del montón antes de la primera curva.', 'Deja que se peguen entre ellos y pasa por fuera.'],
  caza: ['No lo pierdas de vista: su rebufo te acerca.', 'Guarda turbo para el final, cuando ya lo tengas cerca.'],
  duelo: ['Tira del hilo quien va delante. Adelanta pronto y aguanta.', 'Si te cierra, frena y sal por el otro lado.'],
};
export const consejo = (modo, n = 0) => { const L = CONSEJOS[modo] || CONSEJOS.circuito; return L[Math.abs(n) % L.length]; };
export const barata = (e, B = e.bolsa) => Math.min(...Object.keys(MEJORAS).map(k => precioMejora(B, e.coche, k) ?? Infinity));
export const enGuia = () => 'flores';
export const toca = (e, z) => ZONAS_MAPA[z]?.pruebas.find(q => !e.hechas[q.id]) || ZONAS_MAPA.flores.pruebas[0];
export const ayudan = () => '';
/** Lo que toca ahora en la historia, listo para el cuadro de la calle. Null si ya no hay guion */
export function paso(h, e) {
  const q = pasoDe(e); if (!q) return null; const T = tramo(e, q.cap), C = CAPITULOS[q.cap - 1], n = abiertas(e).length;
  return { id: q.id, sitio: q.desafio || q.id, cual: n > 1 ? `Capítulo ${q.cap} · ${n} misiones abiertas` : `Capítulo ${q.cap} · ${C.titulo} · ${T.van + 1} de ${T.total}`, titulo: q.titulo, txt: q.txt, voz: q.voz, pide: 0, llevas: 0 };
}
export const LIBRE = { titulo: 'Ranking de 100 abierto', txt: 'Abre el mapa: sigue el Modo Automático o elige rival y pirámide de banda.' };

export function flecha(camino, c, lejos = 32) {
  if (!camino?.length) return null;
  let x = c.x, z = c.z, queda = lejos, k = 0, d = Infinity;
  camino.forEach((p, i) => { const q = hipo(p[0] - c.x, p[1] - c.z); if (q < d) { d = q; k = i; } });
  for (let i = k; i < camino.length; i++) {
    const [a, b] = camino[i], l = hipo(a - x, b - z);
    if (l >= queda) { x += (a - x) * queda / l; z += (b - z) * queda / l; queda = 0; break; }
    queda -= l; x = a; z = b;
  }
  const dx = x - c.x, dz = z - c.z;
  if (hipo(dx, dz) < 3) return 0;
  const s = Math.sin(c.rumbo), k2 = Math.cos(c.rumbo);
  return Math.atan2(-dx * k2 + dz * s, dx * s + dz * k2);
}

export const siguienteAbierto = e => proxima(e);
