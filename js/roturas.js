// En qué se deshace cada cosa. Los restos (astillas, cristales, papeles…) salen de una reserva fija que se reutiliza. Sin gráficos.
// Medidas en metros; aire: cuánto los frena, así que planean. mota: no estorba a los coches
const M = (x, y, z, clase, aire = 0) => ({ cil: false, r: 0, medio: 0, hx: x / 2, hy: y / 2, hz: z / 2, masa: 0, clase, aire, mota: true, rueda: false, poste: false });
export const RESTOS = {
  astilla: M(.52, .05, .10, 'madera'), casco: M(.22, .13, .17, 'piedra'), vidrio: M(.20, .02, .15, 'cristal'), chapa: M(.52, .05, .30, 'metal'), pulpa: M(.17, .11, .13, 'fruta'),
  papel: M(.24, .012, .17, 'tela', 2.6), hoja: M(.30, .03, .22, 'paja', 2.2), tapacubos: { cil: true, r: .21, medio: .03, hx: .21, hy: .03, hz: .21, masa: 0, clase: 'metal', aire: 0, mota: true, rueda: true, poste: false },
  // Piezas de carrocería: su dibujo es el del coche que las pierde (desguace.js)
  capo: M(1.25, .10, 1.15, 'metal'), paragolpes: M(1.75, .42, .45, 'metal'), puerta: M(.14, .62, 1.15, 'metal'),
};
export const RESERVA = { astilla: 64, casco: 44, vidrio: 48, chapa: 18, pulpa: 24, papel: 40, hoja: 36, tapacubos: 6, capo: 4, paragolpes: 6, puerta: 4 };
export const DE_CARROCERIA = ['capo', 'paragolpes', 'paragolpes', 'puerta', 'puerta', 'capo']; // en el orden de PARTES (danos.js)
// Color de cada resto: puesto en su lista de tintes (destrozos-malla.js). -1: el de la pieza que se rompe
export const TONO = { pino: 0, vieja: 1, teja: 0, gris: 1, azul: 2, yeso: 3, lava: 4, verde: 0, oscura: 1, paja: 2, flor: 3, mata: 4, negra: 0, plata: 1, naranja: 2 };
// v: velocidad (m/s) a la que se parte. en: [resto, cuántos, color]
export const PARTE = {
  caja: { v: 6, en: [['astilla', 7, TONO.pino]] }, cesta: { v: 9, en: [['astilla', 2, TONO.pino]] }, tablon: { v: 11, en: [['astilla', 4, TONO.pino]] }, viejo: { v: 8, en: [['astilla', 5, TONO.vieja]] }, pale: { v: 13, en: [['astilla', 5, TONO.vieja]] },
  mostrador: { v: 9, en: [['astilla', 6, TONO.pino]] }, panel: { v: 7, en: [['astilla', 4, TONO.pino], ['papel', 5, -1]] }, banco: { v: 9, en: [['astilla', 6, TONO.pino]] }, cartel: { v: 14, en: [['astilla', 3, TONO.pino]] },
  maceton: { v: 10, en: [['casco', 7, TONO.gris], ['hoja', 6, TONO.verde], ['hoja', 2, TONO.flor]] }, jardinera: { v: 13, en: [['casco', 14, TONO.gris], ['hoja', 9, TONO.verde], ['hoja', 3, TONO.flor]] }, cajas: { v: 7, en: [['astilla', 9, TONO.pino], ['pulpa', 4, 0]] }, pizarra: { v: 12, en: [['astilla', 4, TONO.vieja]] },
  macetero: { v: 10, en: [['casco', 8, -1], ['hoja', 5, TONO.verde], ['hoja', 2, TONO.flor]] }, fardo: { v: 15, en: [['hoja', 9, TONO.paja]] }, sandia: { v: 4, en: [['pulpa', 4, 0]] }, luna: { v: 2, en: [['vidrio', 9, 0]] }, valla: { v: 9, en: [['astilla', 6, TONO.pino], ['papel', 5, 2]] },
};
// Lo que sueltan al primer golpe sin llegar a romperse
export const ESCUPE = {
  seto: [['hoja', 10, TONO.oscura]], maceton: [['hoja', 4, TONO.verde]], jardinera: [['hoja', 6, TONO.verde], ['casco', 3, TONO.gris]], cubos: [['papel', 6, 1], ['casco', 1, TONO.gris]], veladores: [['vidrio', 2, 0]], farolin: [['vidrio', 7, 0]], armario: [['chapa', 1, TONO.plata]], palo: [['astilla', 7, TONO.vieja], ['vidrio', 3, 0]],
  tabaiba: [['hoja', 5, TONO.mata]], cardon: [['hoja', 4, TONO.mata], ['pulpa', 3, 0]], aulaga: [['hoja', 5, TONO.paja]], retama: [['hoja', 6, TONO.mata]], pitera: [['hoja', 5, TONO.mata]], tunera: [['hoja', 4, TONO.mata], ['pulpa', 4, 0]], helecho: [['hoja', 6, TONO.mata]],
  buzon: [['papel', 9, 0]], papelera: [['papel', 5, 1]], cubo: [['papel', 5, 1], ['casco', 2, TONO.gris]], arbol: [['hoja', 12, TONO.verde], ['hoja', 6, TONO.oscura], ['astilla', 5, TONO.vieja]], moto: [['chapa', 1, TONO.plata], ['vidrio', 2, 0]], coche: [['tapacubos', 1, 0], ['vidrio', 5, 0]] };
export const EXPLOTA = { radio: 10, coches: 7.5, mecha: .09 };
export const DURA_CHORRO = 15; // segundos que mana una boca de riego
