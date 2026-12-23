// Pilotos rivales: siguen la trazada con los mismos mandos y la misma física que el jugador.
import { indiceDe, valor } from './trazado.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

export const crearPiloto = (destreza, carril = 0, arrojo = .5) =>
  ({ destreza, carril, arrojo, desvio: carril, atasco: 0, nitro: false, mandos: { gas: 0, freno: 0, giro: 0, mano: false, nitro: false, firme: true } });

// ventaja: metros que lleva sobre el jugador (negativo si va por detrás)
export function decidir(p, c, coches, t, linea, ventaja, dt) {
  const n = t.n, vel = Math.max(c.vel, 1), i = indiceDe(t, c.s);

  // Adelantamientos: si hay un coche lento delante, cambia de lado.
  let meta = 0;
  for (const o of coches) {
    if (o === c) continue;
    let ds = o.s - c.s;
    if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo;
    const dd = o.d - c.d;
    if (ds > -3.5 && ds < 7 + vel * .45 && Math.abs(dd) < 2.7 && (o.vel < c.vel + 1.5 || ds < 6)) {
      const lim = t.ancho[i] / 2 - 2, derecha = lim - o.d, izquierda = o.d + lim;
      const lado = Math.abs(dd) > .5 ? -Math.sign(dd) : derecha > izquierda ? 1 : -1;
      const cabe = lado > 0 ? derecha > 2.4 : izquierda > 2.4;
      meta += (cabe ? lado : -lado) * 2.9 * (1 - Math.max(0, ds) / (9 + vel * .5));
    }
  }
  p.desvio += (meta + p.carril * .5 - p.desvio) * Math.min(1, 2.6 * dt);

  // Punto de persecución sobre la trazada
  const mira = 7 + vel * .42, j = indiceDe(t, c.s + mira), lim = t.ancho[j] / 2 - 1.7;
  const d = acotar(linea.d[j] + p.desvio, -lim, lim);
  const x = t.x[j] - t.tz[j] * d, z = t.z[j] + t.tx[j] * d;
  const error = -envolver(Math.atan2(x - c.x, z - c.z) - c.rumbo);
  const giro = acotar(error * (2.2 + vel * .035), -1, 1);

  // Ritmo: destreza propia más una goma suave respecto al jugador
  const goma = acotar(1 - ventaja / 1500, .93, 1.07);
  const ritmo = p.destreza * goma;
  const adelante = Math.round((vel * .12) / t.paso);
  let vMeta = linea.v[(i + adelante) % n] * ritmo;
  if (Math.abs(c.d - linea.d[i]) > 3.5) vMeta *= .97;
  const exceso = c.vel - vMeta;
  const m = p.mandos;
  m.giro = giro; m.gas = exceso > .8 ? 0 : 1; m.freno = exceso > 1.5 ? acotar(exceso / 5, .15, 1) : 0; m.mano = false;

  // Nitro solo en zonas rápidas y con el coche recto
  const recta = linea.v[(i + Math.round(vel * 2.2 / t.paso)) % n] > vel * 1.05;
  if (!p.nitro && c.nitro > .75 - p.arrojo * .4 && recta && vel > 25 && Math.abs(giro) < .25) p.nitro = true;
  if (p.nitro && (c.nitro < .06 || !recta)) p.nitro = false;
  m.nitro = p.nitro;

  p.atasco = c.vel < 3 ? p.atasco + dt : 0;
  return m;
}
