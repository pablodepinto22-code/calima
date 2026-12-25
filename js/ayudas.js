// Ayudas del jugador: qué velocidad pide lo que viene, y el freno que se pone solo si llega pasado. Sin gráficos.
const acotar = (v, a, b) => Math.min(b, Math.max(a, v)), suave = (a, b, x) => { const q = acotar((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
const FRENA = 13; // m/s² con los que se cuenta para frenar: menos de lo que da el coche, para que quede margen
export const FRENADAS = { no: { nombre: 'No', k: 0, margen: 1, texto: 'Frenas solo tú.' }, suave: { nombre: 'Suave', k: 1, margen: 1, texto: 'Te echa una mano si llegas pasado, pero tienes que frenar tú.' }, alta: { nombre: 'Completa', k: 2, margen: .94, texto: 'Frena sola en todas las curvas. Puedes ir siempre a fondo.' } };

/** Velocidad a la que se puede ir en un punto que está `q` metros por delante. En un atajo manda el atajo; al salir de él, la pista */
function permitida(c, t, linea, q) {
  if (c.via) { const a = c.via, s = c.sv + q; if (s < a.largo) return a.v[Math.min(a.n - 1, Math.max(0, Math.floor(s / a.paso)))]; }
  return linea.v[Math.floor(((c.s + q) % t.largo + t.largo) % t.largo / t.paso) % t.n];
}
/**
 * Cuánto sobra ahora mismo, de 0 (se puede seguir a fondo) a 1 (hay que clavar los frenos).
 * Mira hasta donde el coche tardaría en parar
 */
export function apuro(c, t, linea, margen = 1.03) {
  if (!linea || c.perdido || !c.enSuelo || c.vF < 12) return 0;
  const agarre = Math.sqrt((c.modelo.agarre || 15.5) / 15.5) * Math.sqrt(1 + ((c.modelo.giro || 1) - 1) * .45) * Math.sqrt(c.adherencia || 1), v = c.vF, lejos = v * v / (2 * FRENA) + 12; let peor = 0;
  for (let q = 3; q < lejos; q += 4) { const vq = permitida(c, t, linea, q) * agarre * margen; if (vq >= v) continue; const hace = (v * v - vq * vq) / (2 * q); if (hace > peor) peor = hace; }
  return suave(FRENA * .62, FRENA * 1.12, peor / Math.max(.5, c.adherencia || 1));
}
/** Pone el freno que falta. Nunca quita el que pide el jugador, y con el derrape en marcha no se mete */
export function asistir(m, c, prisa, nivel) {
  if (!nivel || !prisa || c.derrapando || m.mano || m.freno) return m;
  const k = nivel > 1 ? prisa : Math.max(0, prisa - .25) / .75 * .7; if (k < .02) return m;
  // Primero se levanta el pie; si no basta, frena
  return { ...m, gas: m.gas * (1 - Math.min(1, k * 1.7)), nitro: m.nitro && k < .15, freno: Math.max(0, k * 1.15 - .3), asistido: true };
}
