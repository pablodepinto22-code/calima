// La temporada: diez semanas de copas y, para los diez primeros, el campeonato de Ciudad Circuito. Funciona como el tenis.
// Cada copa se corre en un distrito y es de una clase: a vueltas, a una vuelta, mixta, contrarreloj o caza (torneos.js). Solo el podio de la copa suma en el Ranking.
// Te invitan según tu puesto, y lo ganado vale una temporada: cuando vuelve la misma semana, lo nuevo sustituye a lo de antes. Las temporadas no se acaban. Solo reglas.
import { azar } from './ruido.js';
import { MODOS } from './carrera.js';
import { BANDAS_META, BANDAS_ORDEN, CORREDOR_DE, CORREDORES, puestoJugador, tablaRanking, TOP_PRO, TOTAL_RANKING } from './ranking.js';
import { ABANDONA, circuitosDe, correrCaza, crearReparto, ordenCaza, parejas, PASAN, porPuntos, porTiempo, rivalCaza, sorteo, tiempoDe, TIPOS } from './torneos.js';

/** Las categorías. El número es lo que se lleva en el Ranking quien la gana. desde: el peor puesto al que invitan. hasta: el mejor de quienes suelen correrla */
export const COPAS = {
  100: { nombre: 'Copa 100', puntos: 100, desde: 200, hasta: 141, bote: 800, premio: 3500, color: '#62e86b', texto: 'Abierta a todo el Ranking. Aquí empieza todo el mundo.' },
  250: { nombre: 'Copa 250', puntos: 250, desde: 140, hasta: 81, bote: 1800, premio: 8000, color: '#3fe6d2', texto: 'Por invitación: hace falta estar entre los 140 primeros.' },
  500: { nombre: 'Copa 500', puntos: 500, desde: 80, hasta: 41, bote: 3200, premio: 14000, color: '#ffc92e', texto: 'Por invitación: hace falta estar entre los 80 primeros.' },
  1000: { nombre: 'Copa 1000', puntos: 1000, desde: 40, hasta: 1, bote: 5000, premio: 22000, color: '#ff8a1e', texto: 'Por invitación: solo para los 40 primeros.' },
  grande: { nombre: 'El Grande', puntos: 2000, desde: 100, hasta: 1, bote: 6000, premio: 32000, color: '#ff4a5f', texto: 'Solo hay cuatro al año. Invitan a los 100 primeros y se corre contra los mejores de la isla.' },
  camp: { nombre: 'Campeonato', puntos: 1500, desde: TOP_PRO, hasta: 1, bote: 7000, premio: 60000, color: '#ff5a4f', texto: 'Diez carreras en Ciudad Circuito entre los diez primeros del Ranking.' },
};
/** Los cuatro Grandes, siempre en su sitio y en su semana */
export const GRANDES = { 2: { banda: 'bajamar', nombre: 'Grande del Puerto', tipo: 'vueltas' }, 4: { banda: 'picon', nombre: 'Grande del Volcán', tipo: 'caza' }, 7: { banda: 'risco', nombre: 'Grande de los Riscos', tipo: 'crono' }, 9: { banda: 'alisios', nombre: 'Grande de Las Torres', tipo: 'mixta' } };
export const SEMANAS = 10, CARRERAS = 4, INSCRITOS = 10, PUNTOS = [3, 2, 1], PODIO = [1, .6, .35];
/** Lo que se lleva en el Ranking cada puesto del podio */
export const reparto = cat => PODIO.map(f => Math.round(COPAS[cat].puntos * f / 5) * 5);

/** El campeonato: diez carreras distintas en Ciudad Circuito */
export const CAMPEONATO = [
  { nombre: 'Apertura', modo: 'circuito', circuito: 'salitre', hora: 'ocaso', vueltas: 1 },
  { nombre: 'Esprint nocturno', modo: 'circuito', circuito: 'corto', hora: 'noche', vueltas: 2 },
  { nombre: 'Tormenta en el anillo', modo: 'circuito', circuito: 'ovalo', hora: 'lluvia', vueltas: 2 },
  { nombre: 'Último fuera', modo: 'eliminacion', circuito: 'salitre_r', hora: 'noche' },
  { nombre: 'Trampa de velocidad', modo: 'radares', circuito: 'salitre', hora: 'noche' },
  { nombre: 'Lluvia corta', modo: 'circuito', circuito: 'corto', hora: 'lluvia', vueltas: 2 },
  { nombre: 'Travesía de la niebla', modo: 'travesia', circuito: 'sur_r', hora: 'bruma', desde: .15 },
  { nombre: 'Resistencia', modo: 'circuito', circuito: 'erizo', hora: 'noche', vueltas: 3 },
  { nombre: 'La penúltima', modo: 'circuito', circuito: 'ovalo', hora: 'ocaso', vueltas: 2 },
  { nombre: 'Gran final', modo: 'circuito', circuito: 'gran', hora: 'calima', vueltas: 2 },
];

const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
const baraja = (L, r) => { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [M[i], M[k]] = [M[k], M[i]]; } return M; };
const dado = n => { const r = azar(n); r(); r(); return r; };

// --- El calendario -------------------------------------------------------------------
/** En qué orden van tocando las clases. Cada semana, las copas que coinciden son de clases distintas, y en una misma categoría van pasando las cinco. La primera de todas es a vueltas, que es lo más fácil de entender */
const RUEDA = ['vueltas', 'caza', 'vuelta', 'mixta', 'crono'], CALENDARIO = new Map();
/** La temporada entera: diez semanas de [{ cat, banda, nombre, tipo, carreras }]. Se hace de una vez porque los circuitos de cada distrito se van turnando. Dos partidas con la misma semilla ven lo mismo */
function calendario(semilla, temporada) {
  const clave = `${semilla}:${temporada}`; if (CALENDARIO.has(clave)) return CALENDARIO.get(clave); const usados = Object.fromEntries(BANDAS_ORDEN.map(b => [b, crearReparto()])), base = temporada === 1 ? 0 : Math.floor(huella(clave) * 5), T = [];
  for (let semana = 0; semana < SEMANAS; semana++) {
    const r = dado(semilla * 131 + temporada * 7919 + semana * 613), G = GRANDES[semana], libres = baraja(BANDAS_ORDEN.filter(b => b !== G?.banda), r), cats = G ? ['100', '250'] : ['100', '250', '500', '1000'];
    const L = cats.map((cat, k) => ({ cat, banda: libres[k], nombre: `${COPAS[cat].nombre} de ${DISTRITOS[libres[k]]}`, tipo: RUEDA[(base + semana * 2 + k) % 5] })); if (G) for (const C of L) if (C.tipo === G.tipo) C.tipo = RUEDA[(base + semana * 2 + 2) % 5]; if (G) L.push({ cat: 'grande', ...G });
    for (const C of L) C.carreras = circuitosDe(C.tipo, C.banda, r, usados[C.banda]); T.push(L);
  } if (CALENDARIO.size > 5) CALENDARIO.clear(); CALENDARIO.set(clave, T); return T;
}
/** Lo que se corre en una semana, de menos a más */
export const semanaDe = (e, semana = e.liga.semana, temporada = e.liga.temporada) => calendario(e.semilla || 7, temporada)[Math.min(SEMANAS - 1, semana)];
export const DISTRITOS = { risco: 'Los Riscos', bajamar: 'La Dársena', brezo: 'El Brezal', alisios: 'Las Torres', picon: 'El Picón', cero: 'Los Hangares' };
export const invitado = (e, cat, puesto = puestoJugador(e)) => puesto <= COPAS[cat].desde;
/** La que conviene si no eliges: la mejor a la que te invitan. Un Grande, solo con sitio entre los 40 primeros: antes se puede correr, pero se pierde casi siempre */
const conviene = (S, puesto) => { const L = S.filter(q => puesto <= COPAS[q.cat].desde); return [...L].reverse().find(q => q.cat !== 'grande' || puesto <= 40) || L.at(-1); };
/** La copa que toca: la empezada, la elegida o, si no, la que conviene */
export function copaDe(e, cat = null) {
  const L = e.liga, C = L.copa; if (C?.cat === 'camp') return { cat: 'camp', tipo: 'mixta', banda: null, nombre: 'Campeonato de Ciudad Circuito', carreras: CAMPEONATO };
  const S = semanaDe(e), q = S.find(q => q.cat === (C?.cat || cat || L.va) && (C || invitado(e, q.cat))) || conviene(S, puestoJugador(e)); if (!C || C.tipo === q.tipo) return q;
  return { ...q, tipo: C.tipo, carreras: circuitosDe(C.tipo, q.banda, dado(e.semilla || 7)) }; // empezada en una versión anterior, cuando todas eran iguales: se acaba como empezó
}
/** Las copas a las que puedes ir ahora: la empezada, o todas las de la semana a las que te invitan. Nunca hay dos de la misma categoría a la vez */
export const copasDe = e => e.liga.copa ? [copaDe(e)] : semanaDe(e).filter(q => invitado(e, q.cat));
/** Cambiar de copa se puede hasta que se corre la primera carrera */
export function elegirCopa(e, cat) { if (e.liga.copa || !semanaDe(e).some(q => q.cat === cat) || !invitado(e, cat)) return false; e.liga.va = cat; return true; }
export const empezada = e => !!e.liga.copa;
/** Cuántas carreras de la copa empezada llevas corridas */
export const corridas = C => !C ? 0 : C.tipo === 'caza' ? C.rondas.length * 2 + (C.ida === null ? 0 : 1) : C.tipo === 'crono' ? C.rondas.length : C.carreras.length;
/** La carrera que toca en una copa: { copa, tipo, k (desde 0), de, id, ...carrera } */
export function carreraDe(e, cat = null) { const copa = copaDe(e, cat), k = corridas(e.liga.copa); return { ...copa.carreras[k], copa, tipo: copa.tipo, k, de: copa.carreras.length, id: 'copa:' + copa.cat }; }

/** Quién corre contra ti: los nueve de tu copa, o siete si es de caza. De tu altura, con preferencia por los de casa. En un Grande, de todas las alturas y siempre con el número uno */
export function inscritos(e, C = copaDe(e)) {
  if (e.liga.copa) return e.liga.copa.pilotos.filter(id => id !== 'tu');
  const T = tablaRanking(e).filter(f => !f.esJugador), yo = puestoJugador(e), ocho = TIPOS[C.tipo].gente === 8, sal = `${e.semilla}:${e.liga.temporada}:${e.liga.semana}:`, cerca = (a, b, n, centro = Math.min(b, Math.max(a, yo))) => T.filter(f => f.puesto >= a && f.puesto <= b).map(f => [f.id, Math.abs(f.puesto - centro) + huella(sal + f.id) * 20 - (f.banda === C.banda ? 9 : 0)]).sort((x, y) => x[1] - y[1]).slice(0, n).map(q => q[0]);
  let L; if (C.cat === 'grande') { const P = yo <= 10 ? ocho ? [4, 2, 1] : [5, 3, 1] : yo <= 40 ? ocho ? [3, 3, 1] : [3, 4, 2] : ocho ? [2, 2, 3] : [3, 3, 3]; L = [...new Set([T[0].id, ...cerca(1, 10, P[0] + 1)])].slice(0, P[0]); L.push(...cerca(11, 40, P[1]), ...cerca(41, 100, P[2])); } else L = cerca(COPAS[C.cat].hasta, COPAS[C.cat].desde, TIPOS[C.tipo].gente - 1);
  const A = e.aliado, M = e.banda?.miembros.find(m => m.id === A); if (M && !M.mision && !L.includes(A)) L[L.length - 1] = A; // tu compañero de banda va donde tú vayas
  return L;
}

// --- La clasificación de una copa --------------------------------------------------------
/** Con los mismos puntos manda quien más carreras ha ganado; después, quien mejor ha quedado en todas */
export function tablaCopa(C) {
  const F = Object.fromEntries(C.pilotos.map((id, k) => [id, { id, pts: 0, gana: 0, suma: 0, k }])); for (const O of C.carreras) O.forEach((id, k) => { const f = F[id]; if (!f) return; f.pts += PUNTOS[k] || 0; f.gana += k === 0 ? 1 : 0; f.suma += k; });
  return Object.values(F).sort((a, b) => b.pts - a.pts || b.gana - a.gana || a.suma - b.suma || a.k - b.k).map((f, k) => ({ ...f, puesto: k + 1 }));
}

// --- Contrarreloj y caza ------------------------------------------------------------------
/** Con quién empieza una copa. En la caza, el orden es el del cuadro */
function abrir(e, D) {
  const I = inscritos(e, D), C = { cat: D.cat, tipo: D.tipo, pilotos: ['tu', ...I], carreras: [] }; if (porPuntos(D.tipo)) return C; C.rondas = []; if (D.tipo === 'crono') return C;
  const P = puestos(e); C.ida = null; C.pilotos = sorteo([...I].sort((a, b) => P[b] - P[a]), dado((e.semilla || 7) * 53 + e.liga.temporada * 389 + e.liga.semana * 71)); return C;
}
/** La copa empezada o, si aún no lo está, cómo va a empezar: para enseñar el cuadro antes de correr */
export const cuadroDe = (e, D = copaDe(e)) => e.liga.copa || abrir(e, D);
export const rivalDe = (e, D = copaDe(e)) => rivalCaza(cuadroDe(e, D));
/** A solas no hay tráfico y se arriesga todo: los tiempos son algo mejores que los de una carrera. Medido: así, a alguien bueno en su puesto le cuesta pasar y le cuesta más ganar */
const A_SOLAS = .955;
/** Los tiempos de los demás en la contrarreloj que toca: { id: segundos }. tuyo: el nivel de tu coche */
export function tiemposDe(e, D = copaDe(e), tuyo = null, k = corridas(e.liga.copa), ids = null) {
  const C = cuadroDe(e, D), P = puestos(e), q = D.carreras[k], quienes = ids || (k ? porTiempo(C.rondas[k - 1]).slice(0, PASAN).map(f => f[0]) : C.pilotos).filter(id => id !== 'tu');
  return Object.fromEntries(quienes.map(id => { const r = dado(Math.floor(huella(`${e.semilla}:${e.liga.temporada}:${e.liga.semana}:${k}:${id}`) * 1e9)), casa = CORREDOR_DE[id].banda === D.banda ? .008 : 0; return [id, +(tiempoDe(q.circuito, nivelDe(P[id], tuyo), destrezaDe(e, P[id]) + casa + (e.liga.forma[id] || 0) * .12) * (A_SOLAS + campana(r) * .009)).toFixed(2)]; }));
}

// --- Con qué corre cada puesto del Ranking ------------------------------------------------
const TRAMO = [[200, 5, .78], [140, 24, .835], [80, 45, .875], [40, 63, .905], [10, 82, .94], [1, 93, .965]];
const entre = (p, j) => { for (let i = 1; i < TRAMO.length; i++) { const [a] = TRAMO[i - 1], [b] = TRAMO[i]; if (p >= b) return TRAMO[i - 1][j] + (TRAMO[i][j] - TRAMO[i - 1][j]) * (a - Math.min(a, p)) / (a - b); } return TRAMO.at(-1)[j]; };
/** El nivel del coche va con el puesto, y se acerca un poco al tuyo: mejorar el coche siempre se nota, pero nunca sobra del todo */
export const nivelDe = (puesto, tuyo = null) => { const n = entre(puesto, 1); return Math.round(Math.max(4, Math.min(100, tuyo === null ? n : n + Math.max(-5, Math.min(7, (tuyo - n) * .4))))); };
/** Cada título de campeón hace que los demás aprieten un poco más */
export const destrezaDe = (e, puesto) => entre(puesto, 2) + Math.min(6, e.liga?.titulos.camp || 0) * .008;

// --- Lo que corren los demás ----------------------------------------------------------------
const campana = r => (r() + r() + r() + r() - 2) * .87;
const fuerza = (L, id) => 1 - (CORREDOR_DE[id].puestoBase - 1) / (TOTAL_RANKING - 1) + (L.forma[id] || 0) + (CORREDOR_DE[id].piso === 5 ? .17 : CORREDOR_DE[id].piso === 4 ? .09 : 0);
/** Una carrera sin ti, o los puestos que no se han corrido: del primero al último */
export const simular = (L, ids, r, ruido = .09) => ids.map(id => [id, fuerza(L, id) + campana(r) * ruido]).sort((a, b) => b[1] - a[1]).map(q => q[0]);
const apuntar = (L, id, semana, n) => { const P = L.puntos[id] ||= Array(SEMANAS + 1).fill(0); P[semana] = n; };
/** La semana de los demás: cada uno corre una copa de su altura, de diez en diez. fuera: los que han corrido contigo, que ya tienen lo suyo */
function semanaAjena(L, tabla, semana, r, fuera = new Set()) {
  const G = GRANDES[semana], libres = tabla.filter(id => !fuera.has(id) && id !== 'tu'), cat = p => G ? p <= 100 ? '500' : p <= 140 ? '250' : '100' : p <= 40 ? '1000' : p <= 80 ? '500' : p <= 140 ? '250' : '100', grupos = { 1000: [], 500: [], 250: [], 100: [] }; tabla.forEach((id, k) => { if (libres.includes(id)) grupos[cat(k + 1)].push(id); });
  if (G && !fuera.has(tabla.find(id => id !== 'tu'))) { const cien = grupos['500'], van = [...cien.slice(0, 4), ...baraja(cien.slice(4), r).slice(0, 6)]; grupos['500'] = cien.filter(id => !van.includes(id)); van.forEach(id => apuntar(L, id, semana, 0)); simular(L, van, r).slice(0, 3).forEach((id, k) => apuntar(L, id, semana, reparto('grande')[k])); }
  for (const c in grupos) { const g = grupos[c]; for (let i = 0; i < g.length; i += INSCRITOS) { const T = g.slice(i, i + INSCRITOS), O = simular(L, T, r), da = reparto(c); O.forEach((id, k) => apuntar(L, id, semana, T.length > 3 ? da[k] || 0 : 0)); } }
  for (const C of CORREDORES) { const f = (L.forma[C.id] || 0) * .97 + campana(r) * .028; L.forma[C.id] = Math.max(-.15, Math.min(.15, +f.toFixed(3))) + 0; }
}

// --- Lo que guarda la partida ---------------------------------------------------------------
let SERIE = null; // el Ranking con el que se encuentra todo el mundo al llegar: cuatro temporadas corridas sin ti
function deSerie() {
  if (SERIE) return SERIE; const L = { puntos: {}, forma: {} }, r = dado(18), orden = () => CORREDORES.map(c => [c.id, (L.puntos[c.id] || []).reduce((a, b) => a + b, 0), c.puestoBase]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(q => q[0]);
  for (let t = 0; t < 4; t++) { for (let s = 0; s < SEMANAS; s++) semanaAjena(L, orden(), s, r); campeonatoAjeno(L, orden(), r); } return SERIE = L;
}
function campeonatoAjeno(L, orden, r) { for (const id in L.puntos) L.puntos[id][SEMANAS] = 0; const O = simular(L, orden.filter(id => id !== 'tu').slice(0, TOP_PRO), r); O.slice(0, 3).forEach((id, k) => apuntar(L, id, SEMANAS, reparto('camp')[k])); return O[0]; }
/** v: cambia cada vez que cambian los puntos. va: la copa elegida esta semana. copa: la empezada. copas y carreras: cuántas llevas corridas. titulos: cuántas has ganado de cada categoría.
 * apuestas: los distritos en los que ya te has jugado algo esta semana. hitos: los premios por puesto ya cobrados. antes: los puestos de la semana pasada */
export const nuevaLiga = () => { const S = deSerie(); return { v: 1, temporada: 1, semana: 0, va: null, copa: null, copas: 0, carreras: 0, titulos: {}, podios: 0, mejor: TOTAL_RANKING, apuestas: [], hitos: [], historial: [], antes: null, puntos: { ...Object.fromEntries(Object.entries(S.puntos).map(([k, P]) => [k, [...P]])), tu: Array(SEMANAS + 1).fill(0) }, forma: { ...S.forma } }; };
/** Una copa de contrarreloj o de caza guardada a medias. Si algo no cuadra, se queda por donde iba bien */
function rehacer(C, tipo) {
  const N = { cat: C.cat, tipo, pilotos: [...C.pilotos], carreras: [], rondas: [] }, R = Array.isArray(C.rondas) ? C.rondas : [], num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  if (tipo === 'crono') { const T = R[0]; if (T && typeof T === 'object' && N.pilotos.every(id => num(T[id], 1, 1e4)) && porTiempo(T).slice(0, PASAN).some(q => q[0] === 'tu')) N.rondas.push(Object.fromEntries(N.pilotos.map(id => [id, T[id]]))); return N; }
  N.ida = null; for (const D of R.slice(0, 2)) { const P = parejas(N); if (!Array.isArray(D) || D.length !== P.length || !P.every(([a, b], k) => D[k]?.a === a && D[k].b === b && [a, b].includes(D[k].gana) && num(D[k].dif, 0, 1e5)) || !D.some(q => q.gana === 'tu')) break; N.rondas.push(D.map(({ a, b, gana, dif }) => ({ a, b, gana, dif }))); }
  if (N.rondas.length === R.length && num(C.ida, -1e5, 1e5)) N.ida = C.ida; return N;
}
const entero = (v, a, b, d = a) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.trunc(v))) : d;
export function revisarLiga(g) {
  const L = nuevaLiga(); if (!g || typeof g !== 'object') return L;
  L.temporada = entero(g.temporada, 1, 9999); L.semana = entero(g.semana, 0, SEMANAS); L.copas = entero(g.copas, 0, 1e6); L.carreras = entero(g.carreras, 0, 1e6); L.podios = entero(g.podios, 0, 1e6); L.mejor = entero(g.mejor, 1, TOTAL_RANKING, TOTAL_RANKING);
  if (typeof g.va === 'string' && COPAS[g.va]) L.va = g.va; for (const k in COPAS) if (g.titulos?.[k] > 0) L.titulos[k] = entero(g.titulos[k], 0, 1e6);
  if (Array.isArray(g.apuestas)) L.apuestas = BANDAS_ORDEN.filter(b => g.apuestas.includes(b)); if (Array.isArray(g.hitos)) L.hitos = HITOS.map(H => H.puesto).filter(p => g.hitos.includes(p));
  if (Array.isArray(g.historial)) L.historial = g.historial.slice(-20).filter(q => q && Number.isFinite(q.puesto)).map(q => ({ t: entero(q.t, 1, 9999), puesto: entero(q.puesto, 1, TOTAL_RANKING), campeon: q.campeon === 'tu' || CORREDOR_DE[q.campeon] ? q.campeon : 'vargas' }));
  for (const id of [...CORREDORES.map(c => c.id), 'tu']) { const P = g.puntos?.[id]; if (Array.isArray(P)) L.puntos[id] = Array.from({ length: SEMANAS + 1 }, (_, k) => entero(P[k], 0, 5000)); const f = g.forma?.[id]; if (Number.isFinite(f)) L.forma[id] = Math.max(-.15, Math.min(.15, f)); }
  if (g.antes && typeof g.antes === 'object') L.antes = Object.fromEntries(Object.entries(g.antes).filter(([k, v]) => (k === 'tu' || CORREDOR_DE[k]) && Number.isFinite(v)));
  const C = g.copa, tipo = C?.cat !== 'camp' && Object.hasOwn(TIPOS, C?.tipo) ? C.tipo : 'mixta'; if (C && COPAS[C.cat] && Array.isArray(C.pilotos) && C.pilotos.length === TIPOS[tipo].gente && new Set(C.pilotos).size === TIPOS[tipo].gente && C.pilotos.every(id => id === 'tu' || CORREDOR_DE[id]) && C.pilotos.includes('tu')) if (!porPuntos(tipo)) L.copa = rehacer(C, tipo); else { const de = C.cat === 'camp' ? CAMPEONATO.length : CARRERAS, K = (Array.isArray(C.carreras) ? C.carreras : []).filter(O => Array.isArray(O) && O.length === INSCRITOS && C.pilotos.every(id => O.includes(id))).slice(0, de - 1); L.copa = { cat: C.cat, tipo, pilotos: [...C.pilotos], carreras: K.map(O => [...O]) }; }
  if (L.semana === SEMANAS && L.copa?.cat !== 'camp') L.semana = SEMANAS - 1; if (L.semana < SEMANAS && L.copa?.cat === 'camp') L.copa = null; if (L.copa && L.copa.cat !== 'camp' && !(L.copa.cat === 'grande' ? GRANDES[L.semana] : ['100', '250', ...(GRANDES[L.semana] ? [] : ['500', '1000'])].includes(L.copa.cat))) L.copa = null;
  return L;
}

// --- Correr -----------------------------------------------------------------------------------
/** Lo que se cobra una sola vez al entrar en cada tramo del Ranking, y lo que se cobra al acabar cada temporada según dónde acabes */
export const HITOS = [{ puesto: 140, dinero: 3000 }, { puesto: 80, dinero: 8000 }, { puesto: 40, dinero: 16000 }, { puesto: 10, dinero: 35000 }];
export const SUELDOS = [[10, 30000], [40, 15000], [80, 8000], [140, 4000], [200, 1500]];
export const sueldoFinal = puesto => SUELDOS.find(([p]) => puesto <= p)[1];
/** Lo que paga cada puesto en una carrera de copa */
export const PAGA = [1, .7, .5, .35, .28, .22, .18, .15, .12, .1];
const puestos = e => Object.fromEntries(tablaRanking(e).map(f => [f.id, f.puesto]));

/** Lo que paga una carrera de caza, ganada o perdida, y una contrarreloj, que son solo dos */
const PAGA_CAZA = [.75, .3], PAGA_CRONO = 1.6;
/** Apunta una carrera de copa o de campeonato. cobra(n): para pagar. datos, según la clase de copa:
 *   por puntos: { orden }, del primero al último, con 'tu' entre ellos; quien falte se coloca detrás
 *   contrarreloj: { tiempo, tiempos }, el tuyo y los de los demás (tiemposDe)        caza: { margen } de quien ataca
 * Devuelve { tipo, k, de, puesto, pts, dinero, tabla, acaba, ... } y, si acaba la copa, lo que ha pasado con el Ranking y con la temporada */
export function correrCopa(e, { orden = [], tiempo = null, tiempos = null, margen = 0 }, cobra = n => n, cat = null) {
  const L = e.liga, D = copaDe(e, cat), r = dado((e.semilla || 7) * 17 + L.temporada * 977 + L.semana * 131 + L.carreras * 7); if (D.tipo === 'crono') tiempos ||= tiemposDe(e, D); L.copa ||= abrir(e, D); const C = L.copa, K = COPAS[C.cat], R = { cat: C.cat, clase: D.tipo, banda: D.banda, nombre: D.nombre, k: 0, de: D.carreras.length, pts: 0, mas: {} }, paga = f => cobra(Math.round(K.bote * f / 10) * 10); let final = null; L.carreras++;
  if (D.tipo === 'crono') {
    const T = { ...tiempos, tu: Math.min(ABANDONA, tiempo ?? ABANDONA) }, O = porTiempo(T), cae = C.rondas.length ? [] : O.slice(PASAN).map(q => q[0]); C.rondas.push(T); R.puesto = O.findIndex(q => q[0] === 'tu') + 1; R.tiempos = O; R.pasa = !!cae.length && !cae.includes('tu'); R.corte = cae.length ? PASAN : 0; R.dinero = paga(PAGA_CRONO * PAGA[R.puesto - 1]); R.acaba = !R.pasa;
    if (R.acaba) { const F = cae.length ? porTiempo(tiemposDe(e, D, null, 1, O.slice(0, PASAN).map(q => q[0]))) : O, caidos = porTiempo(C.rondas[0]).slice(PASAN).map(q => q[0]); final = [...F.map(q => q[0]), ...caidos]; }
  } else if (D.tipo === 'caza') {
    const q = correrCaza(C, Math.max(-ABANDONA, Math.min(ABANDONA, Math.round(margen))), (a, b) => simular(L, [a, b], r, .13)[0], r); R.duelo = q; R.gana = q.pata ? margen > 0 : margen < 0; R.puesto = R.gana ? 1 : 2; R.dinero = paga(PAGA_CAZA[R.gana ? 0 : 1]); R.acaba = !q.sigue; R.cuadro = { pilotos: [...C.pilotos], rondas: C.rondas.map(L => L.map(d => ({ ...d }))) }; if (R.acaba) final = ordenCaza(C);
  } else {
    const estan = orden.filter((id, k) => C.pilotos.includes(id) && orden.indexOf(id) === k), faltan = C.pilotos.filter(id => !estan.includes(id)), O = [...estan, ...simular(L, faltan.filter(id => id !== 'tu'), r), ...(faltan.includes('tu') ? ['tu'] : [])]; C.carreras.push(O);
    R.puesto = O.indexOf('tu') + 1; R.pts = PUNTOS[R.puesto - 1] || 0; R.dinero = paga(PAGA[R.puesto - 1]); R.tabla = tablaCopa(C); R.mas = Object.fromEntries(O.slice(0, 3).map((id, k) => [id, PUNTOS[k]])); R.acaba = C.carreras.length === R.de;
  }
  R.k = corridas(C); if (R.acaba) R.k = Math.min(R.k, R.de); if (!R.acaba) return R; if (final) R.tabla = final.map((id, k) => ({ id, puesto: k + 1 })); final = R.tabla;
  // Acaba la copa: el podio suma en el Ranking y los demás corren lo suyo
  const mio = final.find(f => f.id === 'tu').puesto, da = reparto(C.cat), sem = L.semana, antes = puestoJugador(e); L.antes = puestos(e); R.final = mio; R.suma = da[mio - 1] || 0; R.antes = antes; R.defendia = L.puntos.tu[sem]; if (mio <= 3) L.podios++;
  for (const f of final) { if (f.id === 'tu') continue; const M = f.puesto > mio ? e.ranking.vencidos : e.ranking.derrotas; M[f.id] = (M[f.id] || 0) + 1; }
  if (mio === 1) { R.primera = !L.titulos[C.cat]; L.titulos[C.cat] = (L.titulos[C.cat] || 0) + 1; } R.premio = mio <= 3 ? cobra(Math.round(K.premio * PODIO[mio - 1] / 100) * 100) : 0;
  if (C.cat === 'camp') { for (const id in L.puntos) L.puntos[id][SEMANAS] = 0; final.slice(0, 3).forEach(f => apuntar(L, f.id, SEMANAS, da[f.puesto - 1])); L.copa = null; L.v++; R.temporada = cerrar(e, final[0].id, cobra); } else {
    semanaAjena(L, tablaRanking(e).map(f => f.id), sem, r, new Set(C.pilotos)); final.forEach(f => apuntar(L, f.id, sem, da[f.puesto - 1] || 0)); L.copa = null; L.va = null; L.copas++; L.apuestas = []; L.semana++; L.v++;
    if (L.semana === SEMANAS) { if (puestoJugador(e) <= TOP_PRO) { L.copa = { cat: 'camp', tipo: 'mixta', pilotos: ['tu', ...tablaRanking(e).slice(0, TOP_PRO).filter(f => !f.esJugador).map(f => f.id)], carreras: [] }; R.clasifica = true; } else { const gana = campeonatoAjeno(L, tablaRanking(e).map(f => f.id), r); L.v++; R.temporada = cerrar(e, gana, cobra); } }
  }
  R.ahora = puestoJugador(e); L.mejor = Math.min(L.mejor, R.ahora); const H = HITOS.filter(h => R.ahora <= h.puesto && !L.hitos.includes(h.puesto)); if (H.length) { L.hitos.push(...H.map(h => h.puesto)); R.hito = { puesto: H.at(-1).puesto, dinero: cobra(H.reduce((n, h) => n + h.dinero, 0)) }; }
  return R;
}
/** Se acaba la temporada y empieza otra. El puesto y los puntos se quedan: se van cambiando semana a semana */
function cerrar(e, campeon, cobra) { const L = e.liga, puesto = puestoJugador(e), dinero = cobra(sueldoFinal(puesto)), T = { t: L.temporada, puesto, campeon }; L.historial.push(T); if (L.historial.length > 20) L.historial.shift(); L.temporada++; L.semana = 0; return { ...T, dinero }; }
/** Lo que pones en juego esta semana: lo que sumaste en la misma semana de la temporada pasada */
export const defiendes = e => e.liga.puntos.tu[Math.min(SEMANAS, e.liga.semana)] || 0;
export const campeon = e => (e.liga.titulos.camp || 0) > 0;
export const nombreModo = m => MODOS[m].nombre;
export const LIDER_DE = Object.fromEntries(BANDAS_ORDEN.map(b => [b, BANDAS_META[b].jefeId]));
