// Cada modelo tiene tres hitos. La distancia de una salida vive en el paseo,
// y únicamente el mejor hito cobrado se guarda en la bolsa.
import { hipo } from './hipo.js';
export const HITOS = [500, 1000, 2000];
const PRIMAS = [150, 300, 600];

export function crearRodaje() {
  let x, z, metros = 0, tramo = 0;
  return {
    get metros() { return Math.floor(metros); },
    get meta() { return HITOS[tramo]; },
    paso(c, dt, sucesos) {
      const d = hipo(c.x - x, c.z - z);
      x = c.x; z = c.z;
      const golpe = sucesos.some(s => s.tipo === 'choque' ? s.a === c || s.b === c :
        s.coche === c && ['muro', 'rompe', 'repuesto', 'agua', 'roto'].includes(s.tipo));
      // Descartar teletransportes, incluso al pulsar Volver a la pista.
      if (golpe || c.dano.roto || !(d <= c.vel * (dt * 1.5 + 1 / 120) + .7)) {
        metros = tramo = 0;
        return 0;
      }
      if (c.vF < 50 / 3.6 || !c.enSuelo || c.campo > .5 || tramo === HITOS.length) return 0;
      metros += d;
      if (metros < HITOS[tramo]) return 0;
      return ++tramo;
    },
  };
}

export function cobrarRodaje(bolsa, id, tramo) {
  if (!Number.isInteger(tramo) || tramo < 1 || tramo > HITOS.length) return 0;
  const anterior = bolsa.rodaje[id] || 0;
  if (tramo <= anterior) return 0;
  bolsa.rodaje[id] = tramo;
  return PRIMAS.slice(anterior, tramo).reduce((a, b) => a + b, 0);
}
