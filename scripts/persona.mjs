// Una persona simulada: ve la curva con 170 ms de retraso, mueve el pulgar a una velocidad creíble y le tiembla un poco. Sirve para medir lo difícil que es cada prueba.
import { crearPalanca, mandosTactiles } from '../js/entrada.js';
import { apuro } from '../js/ayudas.js';
import { aprender, crearPiloto, decidir } from '../js/piloto.js';

const env = a => Math.atan2(Math.sin(a), Math.cos(a)), acotar = (v, a, b) => Math.min(b, Math.max(a, v));
// Con qué coche y qué nivel de mejoras se llega a cada banda
export const COCHE = { risco: ['cernicalo', 1], bajamar: ['cernicalo', 4], brezo: ['pardela', 3], picon: ['perenquen', 2], alisios: ['mencey', 1], cero: ['mencey', 4] };
/** Un coche que anda más de lo que debería. Solo para probar: en el juego no lo lleva nadie */
export const conBrio = (m, b) => ({ ...m, potencia: m.potencia * (1 + b), punta: m.punta * (1 + b * .6), agarre: m.agarre * (1 + b * .8), frenada: m.frenada * (1 + b * .8) });

/** Corre una carrera ya creada hasta el final. pulso: null, la persona; un número, un piloto automático con esa destreza y los atajos cogidos. experto: de 0 a 1, alguien que lleva muchas horas: conoce el circuito, frena donde toca con los frenos y el giro de tu coche, coge los atajos y no se guarda el turbo. Devuelve los segundos */
export function corre(e, { pulso = null, experto = null, tope = 420, semilla = 7 } = {}) {
  const { t, linea: l, jugador: c } = e; while (e.estado === 'cuenta') e.avanzar(1 / 60, {});
  const yo = pulso || experto !== null ? crearPiloto(pulso || .84 + .30 * experto, 0, .9) : null; if (experto !== null) { aprender(yo, c.modelo, l, t); yo.nervios = 0; } if (yo) { yo.siempre = true; yo.grandes = e.destrozos.grandes; }
  let z = semilla, q = 0, dedo = 0, turbo = false; const r = () => (z = z * 16807 % 2147483647) / 2147483647 - .5, cola = [], P = crearPalanca(200, 300, 57, 844);
  while (q < tope && !c.tiempoFin && e.estado !== 'fin') {
    let m; if (yo) { m = { ...decidir(yo, c, e.coches, t, l, 0, 1 / 30), firme: false, rival: false }; if (yo.atasco > 2) { e.reponer(); yo.atasco = 0; } } else {
      const V = c.via, i = Math.floor(((c.s + 7 + c.vel * .55) % t.largo) / t.paso) % t.n, j = V && Math.min(V.n - 1, c.iv + Math.round((7 + c.vel * .5) / V.paso)), d = l.d[i] * .75;
      cola.push([env(Math.atan2((V ? V.x[j] : t.x[i] - t.tz[i] * d) - c.x, (V ? V.z[j] : t.z[i] + t.tx[i] * d) - c.z) - c.rumbo), apuro(c, t, l, 1.12)]); const [a, ap] = cola[Math.max(0, cola.length - 6)];
      dedo += acotar(acotar(-a * 5, -1.1, 1.1) - dedo, -.3, .3); P.mover(200 + dedo * 57 + r() * 3, 300); m = { ...mandosTactiles({ giro: P.giro, gas: ap > .12 ? 0 : 1, freno: ap > .35 ? 1 : 0 }), mano: false, ayuda: 0 }; m.directo = m.giro !== 0;
      const k = (c.i + Math.round(c.vel * 1.6 / t.paso)) % t.n; if (c.nitro > .25 && !V && Math.abs(a) < .12 && l.v[k] > c.vel * 1.02 && c.vel > 14) turbo = true; if (c.nitro < .05 || Math.abs(a) > .3 || ap > .25) turbo = false; m.nitro = turbo;
    }
    e.avanzar(1 / 30, m); q += 1 / 30; e.sucesos.length = 0;
  }
  return c.tiempoFin || q;
}
