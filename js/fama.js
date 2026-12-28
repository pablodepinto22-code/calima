// La fama y la Ronda, que es quien vigila las carreteras de Calima. Romper cosas y ganar carreras da fama; con mucha, los premios suben y las patrullas salen a por ti. Solo reglas, sin pantalla.
export const GRADOS = [0, .34, .64, .90]; // a partir de cuánta fama hay una, dos o tres estrellas
export const DA = { romper: .010, tumbar: .022, choque: .016, gana: .07, teniente: .11, jefe: .16, pierde: .02 };
export const OLVIDO = .00075, TOPE_FAMA = 1; // lo que se olvida por segundo conduciendo sin líos
const ac = (v, a, b) => Math.min(b, Math.max(a, v));
export const grado = f => f >= GRADOS[3] ? 3 : f >= GRADOS[2] ? 2 : f >= GRADOS[1] ? 1 : 0;
/** Cuánto lleva llena cada estrella */
export const partes = f => [0, 1, 2].map(i => ac((f - GRADOS[i]) / (GRADOS[i + 1] - GRADOS[i]), 0, 1));
export const revisarFama = v => Number.isFinite(v) ? ac(v, 0, TOPE_FAMA) : 0;
/** Suma o quita fama. Devuelve el grado nuevo si ha cambiado, o null */
export function sonar(e, n) { const a = grado(e.fama); e.fama = ac(e.fama + n, 0, TOPE_FAMA); const b = grado(e.fama); return a === b ? null : b; }
/** Lo que se paga de más por correr contra alguien famoso: un 15 % por estrella */
export const extra = e => 1 + grado(e.fama) * .15;
export const patrullas = g => g >= 2 ? 2 : g; // nunca más de dos: cada coche de más se nota en el móvil
/** Lo que cuesta que te pillen y lo que se gana al escapar */
export const multa = (e, g = grado(e.fama)) => Math.min(e.bolsa.dinero, Math.round(ac(e.bolsa.dinero * .06, 150 * g, 900 * g) / 10) * 10);
export const botin = (g, seg) => Math.round((180 * g + Math.min(120, seg) * 3 * g) / 10) * 10;
export const PILLA = 2.6, PIERDE = 7, CERCA = 9.5, LEJOS = 85; // segundos parado junto a una patrulla, segundos lejos de todas, y a cuántos metros

/** Una persecución en marcha. Devuelve en cada paso 'pillado', 'escapa' o null. ve: si alguna patrulla te tiene a la vista */
export function crearPersecucion(g) {
  const Q = { grado: g, t: 0, pilla: 0, pierde: 0, cerca: 0 };
  Q.paso = (dt, vel, d, ve) => {
    Q.t += dt; Q.cerca = d; const parado = vel < 4.5 && d < CERCA; Q.pilla = ac(Q.pilla + (parado ? dt / PILLA : -dt * .8), 0, 1); const lejos = Q.t > 9 && (d > LEJOS || d > 42 && !ve); /* al principio aún están llegando */ Q.pierde = ac(Q.pierde + (lejos ? dt / PIERDE : -dt * .5), 0, 1);
    return Q.pilla >= 1 ? 'pillado' : Q.pierde >= 1 ? 'escapa' : null;
  };
  return Q;
}
