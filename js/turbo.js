// Depósito del turbo: se gasta, se vacía y tarda en volver. Todo lo que lo rellena pasa por aquí. Sin gráficos.
export const GASTO = .30;   // depósito por segundo: unos 3,3 s a fondo
export const GOTEO = .017;  // lo que vuelve solo por segundo: cerca de un minuto para llenarlo
export const PAUSA = 1.6, PAUSA_SECO = 3.5; // segundos sin rellenar tras usarlo, y tras vaciarlo
export const VUELVE = .30;  // vacío del todo, no prende hasta tener esto

/** Si puede prender ahora. Vacío, hay que soltar el botón y esperar a que tenga algo */
export function prende(c, pide) {
  if (c.nitroSeco) { if (!pide) c.nitroSuelto = true; if (c.nitroSuelto && c.nitro >= VUELVE) c.nitroSeco = false; else return false; }
  return pide && c.nitro > 0;
}
export function gastar(c, dt) {
  c.nitro = Math.max(0, c.nitro - GASTO * (c.modelo.gasto || 1) * dt); c.nitroEspera = Math.max(c.nitroEspera, PAUSA);
  if (!c.nitro) { c.nitroSeco = true; c.nitroSuelto = false; c.nitroEspera = PAUSA_SECO; }
}
/** Rellena. Mientras se usa, o justo después, no entra nada; `premio` entra siempre, pero es para cosas contadas */
export function rellenar(c, n, premio = false) { if (premio || !c.usandoNitro && c.nitroEspera <= 0) c.nitro = Math.min(1, c.nitro + n); }
