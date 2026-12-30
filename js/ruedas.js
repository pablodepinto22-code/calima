// Las cuatro ruedas: cada una con su muelle, su amortiguador y el trozo de suelo que pisa. De aquí salen el movimiento de la carrocería
// y cuánto peso lleva cada neumático, que es lo que decide cuánto agarra. Sin gráficos.
// Orden: delantera izquierda, delantera derecha, trasera izquierda, trasera derecha. x hacia la izquierda, z hacia el morro.
import { hipo } from './hipo.js';
const G = 9.81, acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const DELANTE = .51;        // parte del peso en el eje delantero, en reposo
const MUELLE = 13.5;        // 1/m: con el coche quieto, el muelle va 1 / MUELLE metros hundido
const FRENO_MUELLE = 1.25;  // s/m: lo que frena el amortiguador
const BARRA = 92;           // barra estabilizadora, en m/s² por radián de balanceo
const TOPE = .062;          // m de recorrido antes del tope de goma
export const CUELGA = .085; // m que baja la rueda cuando el coche se levanta
const CEDE = .10;           // un neumático con el doble de peso no agarra el doble
export const LADO = [1, -1, 1, -1], EJE = [1, 1, -1, -1];

export const crearRuedas = () => ({ carga: [1, 1, 1, 1], piso: [0, 0, 0, 0], sube: [0, 0, 0, 0], hundida: [0, 0, 0, 0], agarre: 1, brazos: DELANTE, turno: 0 });

/** Un paso. piso(x, z): cuánto sobresale el suelo, en metros, del plano sobre el que está el coche. todas: mirar las cuatro ruedas en cada paso; si no, una por paso */
export function pasarRuedas(c, dt, piso, todas) {
  const m = c.modelo, R = c.ruedas, tr = m.semi - .16, zr = m.batalla / 2, h = m.cdg, aire = !c.enSuelo;
  R.turno = (R.turno + 1) % 4;
  // La goma envuelve los cantos: el escalón de un bordillo llega redondeado
  if (!aire) for (let i = 0; i < 4; i++) if (todas || i === R.turno) R.piso[i] += (acotar(piso(LADO[i] * tr, EJE[i] * zr), -.10, .10) - R.piso[i]) * Math.min(1, dt * (todas ? 30 : 90));
  if (c.aterriza > 0) c.vh -= Math.min(1.5, c.aterriza * .34);
  let fuerza = 0, morro = 0, tumba = 0, delante = 0, suma = 0, cede = 0;
  for (let i = 0; i < 4; i++) {
    const x = LADO[i] * tr, z = EJE[i] * zr, peso = (z > 0 ? DELANTE : 1 - DELANTE) / 2, casa = c.hunde - z * c.cabeceo + x * c.balanceo; let f = 0;
    if (aire) { R.sube[i] = casa - CUELGA; R.hundida[i] = -CUELGA; }
    else {
      const baja = R.piso[i] - casa, ritmo = acotar((baja - R.hundida[i]) / dt, -1.3, 1.3); R.hundida[i] = baja;
      f = Math.max(0, 1 + MUELLE * baja + FRENO_MUELLE * ritmo + (baja > TOPE ? (baja - TOPE) * 60 : 0));
      if (baja < -CUELGA) { f = 0; R.sube[i] = casa - CUELGA; } else R.sube[i] = Math.min(R.piso[i], casa + .055); // no se mete en la aleta
      // La barra pasa peso de una rueda a la otra del mismo eje
      f = Math.max(0, f - LADO[i] * c.balanceo * BARRA / (G * 2 * peso) * .25 / tr);
    }
    R.carga[i] += (Math.min(2.6, f) - R.carga[i]) * Math.min(1, dt * 40);
    const n = f * peso; fuerza += n; morro -= z * (n - (aire ? 0 : peso)); tumba += x * (n - (aire ? 0 : peso));
    const q = R.carga[i]; suma += q * peso; if (z > 0) delante += q * peso; cede += peso * q * (1 - CEDE * (q - 1));
  }
  // Carrocería: sube y baja, cabecea y se tumba
  const ky = zr * zr * .92, kx = tr * tr * .80, aL = acotar(c.aLong, -21, 21), aT = acotar(c.aLat, -24, 24);
  if (aire) { c.vh += ((.03 - c.hunde) * 60 - c.vh * 9) * dt; c.vc += (-c.cabeceo * 14 - c.vc * 3) * dt; c.vb += (-c.balanceo * 14 - c.vb * 3) * dt; }
  else { c.vh += G * (fuerza - c.apoyo) * dt; c.vc += (G * morro - aL * h) / ky * dt; c.vb += (G * tumba - aT * h) / kx * dt; }
  c.hunde += c.vh * dt; c.cabeceo += c.vc * dt; c.balanceo += c.vb * dt;
  for (const [k, v, a, b] of LIMITES) { if (c[k] < a) { c[k] = a; c[v] = Math.max(0, c[v]); } else if (c[k] > b) { c[k] = b; c[v] = Math.min(0, c[v]); } }
  // Al frenar, parte del peso pasa a las ruedas de delante por los brazos, sin esperar a que el morro baje
  R.brazos += (acotar(DELANTE - c.aLong * h / (G * m.batalla), .25, .79) - R.brazos) * Math.min(1, dt * 13);
  if (!aire) { const q = suma > .05 ? acotar(delante / suma, .22, .80) : DELANTE; c.cargaDel = c.aLong < -3 ? Math.max(q, R.brazos) : q; }
  // Agarre del conjunto: con el peso muy repartido de más hacia un lado se pierde algo. 1 es lo que da en una curva a fondo
  R.agarre = aire ? 1 : acotar((suma > .05 ? cede / suma : 1) / .977, .90, 1.03);
}
/** Un golpe que cambia la velocidad del coche (dvx, dvz) también sacude la carrocería: cabecea contra lo que ha dado y se va hacia el otro lado */
export function sacudir(c, dvx, dvz) {
  const sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo), largo = acotar(dvx * sn + dvz * co, -14, 14), lado = acotar(dvx * co - dvz * sn, -14, 14);
  c.vc = acotar(c.vc - largo * .085, -1.4, 1.4); c.vb = acotar(c.vb - lado * .095, -1.5, 1.5); c.vh = acotar(c.vh + Math.min(.5, hipo(largo, lado) * .045), -1.6, 1.6);
}
const LIMITES = [['hunde', 'vh', -.085, .06], ['cabeceo', 'vc', -.062, .068], ['balanceo', 'vb', -.095, .095]];
