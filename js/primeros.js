// La guía del principio: lleva de la mano por el primer territorio, un paso detrás de otro, hasta que se rinde el primer jefe.
// Solo reglas y textos, sin pantalla. Con una banda rendida se acaba para siempre y la isla entera queda abierta.
import { abierta, BANDAS, dueloListo, dueno, ganadas, PIDE, retoDe, sale, tenienteDe, ZONAS_MAPA, zonasDe } from './conquista.js';
import { OFICIOS, PELDANOS } from './escalera.js';
import { MEJORAS, precioMejora } from './economia.js';
import { COCHES } from './fisica.js';
import { hipo } from './hipo.js';

export const PRIMERA = 'risco', PASOS = 8;
/** ¿Hay que guiar? Quien ya andaba por la isla de una versión anterior, con pruebas ganadas a otras bandas, sigue por libre */
export const guiando = e => !(e.ronda > 1) && !e.rendidas.length && !e.mias.some(z => ZONAS_MAPA[z].banda !== PRIMERA) && !Object.keys(e.hechas).some(id => ZONAS_MAPA[id.split('.')[0]]?.banda !== PRIMERA);
/** ¿Toca enseñar a cambiar de coche? Justo después de rendirse la primera líder, con su coche recién ganado y antes de meterse con otra banda */
export const estrena = (h, e) => !h.coche && !(e.ronda > 1) && e.rendidas.length === 1 && e.rendidas[0] === PRIMERA && e.bolsa.coches.includes(BANDAS[PRIMERA].coche) && e.coche !== BANDAS[PRIMERA].coche && !e.mias.some(z => ZONAS_MAPA[z].banda !== PRIMERA) && !Object.keys(e.hechas).some(id => { const b = ZONAS_MAPA[id.split('.')[0]]?.banda; return b && b !== PRIMERA; });
/** Los sitios que se enseñan mientras dura la guía: los de la primera banda y las tiendas */
export const alcance = (sitios, e) => guiando(e) ? sitios.filter(s => s.clase === 'tienda' || s.banda === PRIMERA) : sitios;

// Cómo se hace cada maniobra, contado despacio
export const COMO = {
  parrilla: 'Mete el coche en el hueco pintado del suelo y frena del todo.', semaforo: 'Para en la raya. Cuando se ponga verde, acelera a fondo.', radar: 'Coge carrerilla y pasa por debajo a más de 90 km/h.', arco: 'Pasa por debajo del arco, sin parar.',
  derrape: 'Acelera, gira a fondo y toca el freno: el coche tiene que irse de lado.', barrera: 'No frenes: atraviesa la barrera.', toque: 'Acércate despacio a su coche y dale un golpecito.', lado: 'Pon tu coche junto al suyo y frena del todo.', hilo: 'Cruza la calle por donde está el hilo.', foso: 'Entra en la marca naranja y frena del todo.', cruzado: 'Gira el coche hasta cortar la calle y frena.',
};
// Lo que ayuda a ganar cada tipo de prueba. Sale en la tarjeta y al perder
export const CONSEJOS = {
  circuito: ['Frena antes de la curva y acelera al salir, no dentro.', 'Pégate a quien va delante: su rebufo te lleva.', 'Guarda el turbo para salir de las curvas lentas.'], eliminacion: ['No hace falta ir en cabeza: basta con no ir en cola cuando el reloj llegue a cero.', 'Usa el turbo si ves que te quedas atrás.'],
  crono: ['Si el circuito tiene atajo, cógelo: es lo que más segundos quita.', 'Un muro cuesta más que frenar un poco antes.'], puertas: ['Cada puerta da segundos. No las busques perfectas: llega.', 'Guarda el turbo para las rectas, y si ves un atajo, dentro.'], travesia: ['No hay segunda vuelta: mejor limpio que loco.', 'Los atajos van por arriba: busca las flechas gastadas del suelo y la rampa. Los que ya has cogido salen en el mapa.'],
  radares: ['Suelta el turbo justo antes de cada radar, no después.', 'Da igual llegar el último: cuenta la velocidad de cada radar.'], tropel: ['Sal con turbo y quítate del montón antes de la primera curva.', 'Deja que se peguen entre ellos y pasa por fuera.'], caza: ['No lo pierdas de vista: su rebufo te acerca.', 'Guarda turbo para el final, cuando ya lo tengas cerca.'], duelo: ['Tira del hilo quien va delante. Adelanta pronto y aguanta.', 'Si te cierra, frena y sal por el otro lado.'],
};
export const consejo = (modo, n = 0) => { const L = CONSEJOS[modo] || CONSEJOS.circuito; return L[Math.abs(n) % L.length]; };
const QUE = { circuito: 'una carrera a vueltas: gana quien llega primero', puertas: 'contra el reloj: cada puerta te da segundos', travesia: 'una carrera de un sitio a otro, sin vueltas', tropel: 'ocho coches a la vez: gana quien llega primero', caza: 'alcanzar a quien huye', radares: 'pasar por los radares más rápido que nadie', crono: 'a solas contra el reloj: oro o plata', eliminacion: 'cada poco cae quien va en cola' };

export const barata = (e, B = e.bolsa) => Math.min(...Object.keys(MEJORAS).map(k => precioMejora(B, e.coche, k) ?? Infinity));
/** El territorio por el que vas durante la guía: en el que has corrido, mientras no sea tuyo */
export const enGuia = e => { const L = zonasDe(PRIMERA).filter(q => dueno(e, q) !== 'tu'), z = e.va && !e.va.includes(':') ? e.va.split('.')[0] : null; return L.includes(z) ? z : L[0]; };
/** La prueba que toca en un territorio: los de abajo y, en cuanto sale, el teniente. Tras dos derrotas seguidas se propone otra */
export function toca(e, z) { const L = ZONAS_MAPA[z].pruebas.filter(q => !e.hechas[q.id] && abierta(e, q.id)); if (sale(e, z)) L.sort((a, b) => (b.manda || 0) - (a.manda || 0)); return L.length ? L[Math.floor(Math.max(0, -(e.racha || 0)) / 2) % L.length] : ZONAS_MAPA[z].pruebas[0]; }

/**
 * El paso en el que va la partida, o null si ya vas por libre.
 * { id, n, de, titulo, txt, sitio, modo?, llevas?, pide?, voz: [quien, gesto, txt] }. sitio: adónde hay que ir
 */
export function paso(h, e) {
  if (estrena(h, e)) return { id: 'coche', n: PASOS, de: PASOS, titulo: 'Cambia de coche', txt: `El coche de Yaiza, el ${COCHES[BANDAS[PRIMERA].coche].nombre}, ya es tuyo. Ve al taller y póntelo.`, sitio: 'taller', voz: ['guaci', 'risa', '¡Que Yaiza te ha dejado su coche! Vamos al taller de Candelaria y te lo llevas puesto.'] };
  if (!guiando(e)) return null; const B = BANDAS[PRIMERA], Z = zonasDe(PRIMERA), mias = Z.filter(z => dueno(e, z) === 'tu').length, pon = (id, n, titulo, txt, sitio, voz, mas = {}) => ({ id, n, de: PASOS, titulo, txt, sitio, voz, ...mas });
  if (!e.pruebas) return pon('estreno', 1, 'Tu primera carrera', 'Sigue la flecha hasta la salida. Todos lleváis el mismo coche: gana quien mejor conduzca.', 'flores.1', ['guaci', 'risa', 'Sigue la flecha hasta la parrilla. Yo corro contigo.'], { modo: 'circuito' });
  if (!h.taller) return pon('taller', 2, 'Pon a punto el coche', 'Entra en el taller de Candelaria: compra una mejora y déjalo a tu gusto.', 'taller', ['candelaria', 'normal', 'Con lo que has cobrado te monto algo. Pásate por el taller.']);
  if (dueloListo(e, PRIMERA)) {
    const id = retoDe(e, PRIMERA); return id.startsWith('cara:') ? pon('cara', 6, 'Cara a cara con Yaiza', 'Tienes las chapas de sus tres tenientes. Gánale a solas y se jugará su trozo del hilo.', id, ['guaci', 'serio', 'Yaiza te espera. A solas, sin nadie más. Lleva el coche a tope.'], { modo: 'circuito' })
      : pon('hilo', 7, 'El duelo del hilo', 'Quien va delante tira del hilo. Llévatelo entero y Yaiza se rinde.', id, ['candelaria', 'serio', 'Ahora, el hilo. Ponte delante pronto y no la dejes volver.'], { modo: 'duelo' });
  }
  const z = enGuia(e), q = toca(e, z), k = ganadas(e, z), N = ZONAS_MAPA[z].nombre, n = 3 + mias;
  if ((e.racha || 0) <= -2 && e.bolsa.dinero >= barata(e)) return pon('mejora', n, 'Vuelve al taller', 'Tienes dinero para otra mejora. Con el coche mejor, esa carrera cambia.', 'taller', ['candelaria', 'normal', 'Se te resiste, ¿eh? Tráeme el coche, que tienes para otra mejora.'], { llevas: k, pide: PIDE, zona: z });
  const jefa = tenienteDe(z), Q = PELDANOS[q.quien]; if (q.manda) return pon(z, n, `A por ${jefa.nombre}`, `Gánale y el territorio es tuyo. Toca ${QUE[q.modo]}.`, q.id, ['guaci', 'serio', `Ya sale ${jefa.nombre}. ${ayudan(e, z)}`], { modo: q.modo, llevas: k, pide: PIDE, zona: z });
  return pon(z, n, N, [`Reta a ${Q.nombre}. A ${jefa.nombre} ${OFICIOS[Q.oficio].corto}. Toca ${QUE[q.modo]}.`, `Reta a ${Q.nombre}, de la gente de ${jefa.nombre}. Toca ${QUE[q.modo]}.`].find((x, i) => i || x.length <= 95), q.id, VOZ[z], { modo: q.modo, llevas: k, pide: PIDE, zona: z });
}
/** Con qué ayuda sale el teniente, dicho por la radio */
export const ayudan = (e, z) => { const L = ZONAS_MAPA[z].pruebas.filter(q => !q.manda && !e.hechas[q.id]).map(q => PELDANOS[q.quien]); return L.length ? `Le queda ${L.map(q => `${q.nombre}, que ${OFICIOS[q.oficio].corto}`).join('; y ')}.` : 'No le queda nadie: va a cuerpo limpio.'; };
const VOZ = {
  flores: ['guaci', 'normal', 'En la Cuesta manda Aday. Vence a dos de los suyos y tendrá que salir a dar la cara.'], mirador: ['guaci', 'risa', '¡Una chapa! Ahora, el Mirador Alto: lo lleva Gara, la prima de Yaiza. Primero, los suyos.'], costa: ['guaci', 'serio', 'La última chapa la tiene Nauzet, en la Costa del Viento. Sal por la carretera de los molinos.'],
};
/** Lo que pasa al volver a la calle justo después de vencer al primer jefe */
export const LIBRE = { titulo: 'Vas por libre', txt: 'Se acabó la guía. Abre el mapa: te dice qué toca y qué otras bandas puedes buscar.' };

/** Hacia dónde queda el siguiente tramo del camino: ángulo en radianes desde el morro, positivo a la derecha */
export function flecha(camino, c, lejos = 32) {
  if (!camino?.length) return null; let x = c.x, z = c.z, queda = lejos, k = 0, d = Infinity; camino.forEach((p, i) => { const q = hipo(p[0] - c.x, p[1] - c.z); if (q < d) { d = q; k = i; } });
  for (let i = k; i < camino.length; i++) { const [a, b] = camino[i], l = hipo(a - x, b - z); if (l >= queda) { x += (a - x) * queda / l; z += (b - z) * queda / l; queda = 0; break; } queda -= l; x = a; z = b; }
  const dx = x - c.x, dz = z - c.z; if (hipo(dx, dz) < 3) return 0; const s = Math.sin(c.rumbo), k2 = Math.cos(c.rumbo); return Math.atan2(-dx * k2 + dz * s, dx * s + dz * k2);
}
