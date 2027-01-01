// Las piezas del coche, una a una: veinticinco componentes en cinco sistemas, los cuatro ajustes de cada uno, los kits que forman y las piezas legendarias.
// Solo reglas y números: el taller está en opciones.js, y las fotos de las piezas, en recursos/componentes (las hace scripts/recursos/componentes.mjs).

/** Los cinco sistemas. Las piezas de cada uno suman lo mismo que antes sumaban sus cinco niveles */
export const SISTEMAS_COCHE = {
  motor: { nombre: 'Motor', texto: 'Más empuje y más punta', piezas: [
    { id: 'admision', nombre: 'Admisión de carbono', texto: 'Entra más aire: más potencia.', da: { potencia: .045 } },
    { id: 'inyectores', nombre: 'Inyectores', texto: 'Gasolina más fina: más potencia.', da: { potencia: .045 } },
    { id: 'levas', nombre: 'Árbol de levas', texto: 'El motor respira arriba: más velocidad punta.', da: { potencia: .03, punta: .035 } },
    { id: 'pistones', nombre: 'Pistones forjados', texto: 'Aguantan más presión: mucha más potencia.', da: { potencia: .06, punta: .005 } },
    { id: 'colectores', nombre: 'Colectores de escape', texto: 'Los gases salen antes: más punta.', da: { potencia: .04, punta: .03 } },
  ] },
  turbo: { nombre: 'Turbo', texto: 'Empuja más y dura más', piezas: [
    { id: 'turbina', nombre: 'Turbina', texto: 'El turbo empuja más.', da: { empuje: .08, gasto: -.02 } },
    { id: 'intercooler', nombre: 'Intercooler', texto: 'Aire más frío: el turbo dura más.', da: { empuje: .04, gasto: -.06 } },
    { id: 'valvula', nombre: 'Válvula de descarga', texto: 'No se pierde presión: el turbo dura más.', da: { empuje: .04, gasto: -.05 } },
    { id: 'compresor', nombre: 'Compresor', texto: 'Mete más aire: el turbo empuja mucho más.', da: { empuje: .09, gasto: -.02 } },
    { id: 'deposito', nombre: 'Depósito de presión', texto: 'Más reserva de turbo.', da: { empuje: .05, gasto: -.05 } },
  ] },
  frenos: { nombre: 'Frenos', texto: 'Frena más tarde', piezas: [
    { id: 'discos', nombre: 'Discos ventilados', texto: 'Se calientan menos: frena mucho más.', da: { frenada: .04 } },
    { id: 'pinzas', nombre: 'Pinzas de seis pistones', texto: 'Muerden más fuerte.', da: { frenada: .04 } },
    { id: 'pastillas', nombre: 'Pastillas de competición', texto: 'Más roce contra el disco.', da: { frenada: .03 } },
    { id: 'latiguillos', nombre: 'Latiguillos metálicos', texto: 'El pedal responde antes.', da: { frenada: .02 } },
    { id: 'bomba', nombre: 'Bomba de freno', texto: 'Más presión con el mismo pie.', da: { frenada: .02 } },
  ] },
  gomas: { nombre: 'Ruedas y suspensión', texto: 'Más agarre y mejor salida', piezas: [
    { id: 'neumaticos', nombre: 'Neumáticos blandos', texto: 'Más agarre en todas partes.', da: { traccion: .02, agarre: .03, giro: .01 } },
    { id: 'muelles', nombre: 'Muelles cortos', texto: 'El coche se inclina menos en las curvas.', da: { agarre: .015, giro: .015 } },
    { id: 'amortiguadores', nombre: 'Amortiguadores', texto: 'La rueda no se despega del suelo.', da: { traccion: .02, agarre: .015, giro: .015 } },
    { id: 'diferencial', nombre: 'Diferencial', texto: 'Reparte la fuerza: sale mucho mejor de parado.', da: { traccion: .05, giro: .01 } },
    { id: 'estabilizadoras', nombre: 'Barras estabilizadoras', texto: 'Más agarre en curva rápida.', da: { traccion: .01, agarre: .03, giro: .015 } },
  ] },
  direccion: { nombre: 'Dirección', texto: 'Gira más rápido', piezas: [
    { id: 'cremallera', nombre: 'Cremallera rápida', texto: 'Menos volante para la misma curva.', da: { giro: .05 } },
    { id: 'volante', nombre: 'Volante de competición', texto: 'Más pequeño y más directo.', da: { giro: .03 } },
    { id: 'columna', nombre: 'Columna de dirección', texto: 'Sin holguras: gira cuando se lo pides.', da: { giro: .025 } },
    { id: 'rotulas', nombre: 'Rótulas reforzadas', texto: 'Las ruedas no bailan al girar.', da: { giro: .03 } },
    { id: 'servo', nombre: 'Servodirección', texto: 'Gira más deprisa a cualquier velocidad.', da: { giro: .04 } },
  ] },
};
export const PIEZA = Object.fromEntries(Object.entries(SISTEMAS_COCHE).flatMap(([sistema, S]) => S.piezas.map((p, k) => [p.id, { ...p, sistema, k }])));
export const TOTAL_PIEZAS = Object.keys(PIEZA).length;

/** Cada pieza montada se puede poner a punto de cinco maneras, gratis. `da` es lo que cambia UNA pieza; en el sistema de la casa cuenta casi el doble.
 * Con muchas piezas iguales se forma un kit, que suma y no quita nada */
export const AJUSTES = {
  calle: { nombre: 'Calle', corto: 'Calle', texto: 'Equilibrado: bueno en todo.', color: '#c9c2b4', da: {} },
  viento: { nombre: 'Kit Viento', corto: 'Viento', texto: 'Más velocidad punta y menos giro. Para rectas largas.', color: '#3fa9f5', casa: 'motor', da: { punta: .0022, potencia: .0006, giro: -.002, agarre: -.0006 }, kit: { punta: .02, potencia: .015 } },
  risco: { nombre: 'Kit Risco', corto: 'Risco', texto: 'Más dirección y agarre y menos punta. Para curvas cerradas.', color: '#62e86b', casa: 'direccion', da: { giro: .0028, agarre: .0015, punta: -.0022 }, kit: { giro: .035, agarre: .02 } },
  volcan: { nombre: 'Kit Volcán', corto: 'Volcán', texto: 'Más salida y más turbo y menos punta. Para arrancar y salir de las curvas.', color: '#ff6a2b', casa: 'turbo', da: { traccion: .003, potencia: .0012, empuje: .002, punta: -.0016, frenada: -.0012 }, kit: { traccion: .035, empuje: .04, potencia: .015 } },
  marea: { nombre: 'Kit Marea', corto: 'Marea', texto: 'Más frenos y más derrape y algo menos de potencia. Para apurar y cruzar el coche.', color: '#b592ff', casa: 'frenos', da: { frenada: .0032, derrape: .008, potencia: -.0008, agarre: -.0005 }, kit: { frenada: .04, derrape: .06 } },
};
/** Cuántas piezas iguales hacen falta para cada escalón del kit, y qué parte del premio da */
export const ESCALONES = [[8, .35], [16, .7], [TOTAL_PIEZAS, 1]];
export const escalon = n => ESCALONES.reduce((f, [pide, da]) => n >= pide ? da : f, 0);

/** Las legendarias valen para todos los coches. Una por sistema a la vez, y cada sistema tiene dos: hay que elegir.
 * de: 'maestra', las cinco que hizo Guayarmina (misiones secundarias), o la clase de desafío que la da */
export const LEGENDARIAS = {
  corazon: { nombre: 'Corazón de Timanfaya', sistema: 'motor', de: 'maestra', texto: 'Mucha más potencia.', da: { potencia: .07, punta: .01 } },
  basalto: { nombre: 'Frenos de Basalto', sistema: 'frenos', de: 'maestra', texto: 'Frena como nada en la isla.', da: { frenada: .10 } },
  timon: { nombre: 'Timón de Achamán', sistema: 'direccion', de: 'maestra', texto: 'El coche va donde miras.', da: { giro: .08 } },
  soplo: { nombre: 'Soplo de Siroco', sistema: 'turbo', de: 'maestra', texto: 'El turbo empuja más y dura más.', da: { empuje: .08, gasto: -.14 } },
  garra: { nombre: 'Garra de Garajonay', sistema: 'gomas', de: 'maestra', texto: 'Agarra hasta en el barro.', da: { agarre: .04, traccion: .05 } },
  rayo: { nombre: 'Rayo de Magec', sistema: 'motor', de: 'radar', texto: 'Mucha más velocidad punta.', da: { punta: .055, potencia: .02 } },
  pulso: { nombre: 'Pulso de Echeyde', sistema: 'turbo', de: 'esprint', texto: 'Sale disparado de parado.', da: { traccion: .07, empuje: .05 } },
  danza: { nombre: 'Danza de Guayota', sistema: 'direccion', de: 'derrape', texto: 'Derrapa más y sin perder el sitio.', da: { derrape: .16, giro: .04 } },
  ancla: { nombre: 'Ancla de Tara', sistema: 'frenos', de: 'frenada', texto: 'Frena más y entra mejor en la curva.', da: { frenada: .065, giro: .03 } },
  paso: { nombre: 'Paso de Tanausú', sistema: 'gomas', de: 'aguante', texto: 'Más agarre en curva rápida.', da: { agarre: .055, traccion: .02 } },
};
export const MAESTRAS = Object.keys(LEGENDARIAS).filter(k => LEGENDARIAS[k].de === 'maestra');
/** La que dan todos los desafíos. No ocupa sitio */
export const ALMA = { id: 'alma', nombre: 'Alma de Calima', texto: 'Un poco de todo, y el coche ya no se rompe ni estalla.', da: { potencia: .03, punta: .015, agarre: .02, giro: .02, frenada: .03, traccion: .03 } };

const LISTA = Object.keys(SISTEMAS_COCHE), entero = v => Number.isFinite(v) ? Math.max(0, Math.min(5, Math.floor(v))) : 0;
/** Las piezas puestas de un sistema. Lo que manda es el nivel; `orden` solo dice por cuáles se empezó */
export function montadas(q, sistema) {
  const n = entero(q?.[sistema]), T = SISTEMAS_COCHE[sistema].piezas; if (!n) return []; const o = q.orden?.[sistema]; if (!o?.length || n === T.length) return T.slice(0, n).map(p => p.id);
  const L = o.slice(0, n); for (const p of T) if (L.length < n && !L.includes(p.id)) L.push(p.id); return L;
}
export const todasMontadas = q => LISTA.flatMap(s => montadas(q, s));
export const ajusteDe = (q, id) => q?.ajuste?.[id] || 'calle';
/** Cuántas piezas montadas lleva cada ajuste */
export function cuentaKits(q) { const n = { calle: 0, viento: 0, risco: 0, volcan: 0, marea: 0 }; for (const id of todasMontadas(q)) n[ajusteDe(q, id)]++; return n; }
/** El kit que manda, con su escalón: { id, n, f }, o null */
export function kitDe(q) { const n = cuentaKits(q); let m = null; for (const id in n) if (id !== 'calle' && n[id] >= ESCALONES[0][0] && (!m || n[id] > m.n)) m = { id, n: n[id], f: escalon(n[id]) }; return m; }
/** Todas las piezas montadas a un mismo ajuste */
export const montarKit = (q, ajuste) => { if (ajuste === 'calle') delete q.ajuste; else q.ajuste = Object.fromEntries(todasMontadas(q).map(id => [id, ajuste])); return q; };
export const ajustar = (q, id, ajuste) => { if (!AJUSTES[ajuste] || !PIEZA[id]) return q; const a = { ...q.ajuste }; if (ajuste === 'calle') delete a[id]; else a[id] = ajuste; if (Object.keys(a).length) q.ajuste = a; else delete q.ajuste; return q; };
/** Apunta que la siguiente pieza del sistema es esta */
export function apuntar(q, id) { const s = PIEZA[id].sistema, L = montadas(q, s); if (L.includes(id)) return q; (q.orden ||= {})[s] = [...L, id]; return q; }

// Lo que se entiende de una partida guardada
export function revisarMontaje(g, q) {
  const a = {}, o = {}; if (g.ajuste && typeof g.ajuste === 'object') for (const id in PIEZA) if (typeof g.ajuste[id] === 'string' && Object.hasOwn(AJUSTES, g.ajuste[id]) && g.ajuste[id] !== 'calle') a[id] = g.ajuste[id];
  for (const s of LISTA) { const L = Array.isArray(g.orden?.[s]) ? [...new Set(g.orden[s].filter(id => PIEZA[id]?.sistema === s))] : []; if (L.length) o[s] = L; }
  if (Object.keys(a).length) q.ajuste = a; if (Object.keys(o).length) q.orden = o; return q;
}

const SUMAN = ['empuje', 'gasto'], poner = (T, da, f = 1) => { for (const k in da) T[k] = (T[k] || 0) + da[k] * f; };
/** El coche con lo que lleva montado. q: { motor, turbo… (niveles), orden, ajuste, leg: [legendarias puestas] } */
export function montar(m, q) {
  if (!q) return m; const T = {}, n = cuentaKits(q); let algo = false;
  for (const s of LISTA) for (const id of montadas(q, s)) { algo = true; poner(T, PIEZA[id].da); const A = AJUSTES[ajusteDe(q, id)]; if (A.casa) poner(T, A.da, A.casa === s ? 1.6 : .85); }
  for (const k in n) { const f = k !== 'calle' && escalon(n[k]); if (f) poner(T, AJUSTES[k].kit, f); }
  for (const id of q.leg || []) { const L = id === ALMA.id ? ALMA : LEGENDARIAS[id]; if (L) { algo = true; poner(T, L.da); } }
  if (!algo) return m; const r = { ...m }; for (const k in T) r[k] = SUMAN.includes(k) ? (m[k] ?? 1) + T[k] : m[k] * (1 + T[k]); if (q.leg?.includes(ALMA.id)) r.entero = true; return r;
}
