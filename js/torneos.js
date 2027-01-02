// Las clases de copa: cómo se reparten sus circuitos y cómo se gana cada una. Solo reglas, sin saber nada del Ranking: eso está en liga.js.
//   vueltas  diez coches, cuatro carreras de dos o tres vueltas         vuelta   diez coches, cuatro carreras de una sola vuelta
//   mixta    diez coches, cuatro carreras y una de ellas con reglas propias
//   crono    diez participantes, cada uno a solas contra el reloj: los cinco mejores tiempos pasan a la final
//   caza     ocho participantes, uno contra uno: cuartos, semifinal y final. Cada ronda se corre dos veces, una defendiendo la posición y otra atacando
import { CIRCUITOS_DE } from './distritos.js';
import { ruta } from './rutas.js';
import { TIEMPOS } from './tiempos.js';

export const TIPOS = {
  vueltas: { nombre: 'Carreras a vueltas', icono: 'circuito', gente: 10, de: 4, corto: 'Diez coches y cuatro carreras a varias vueltas.', gana: 'Cada carrera da 3, 2 y 1 puntos. Gana la copa quien más sume.' },
  vuelta: { nombre: 'A una vuelta', icono: 'travesia', gente: 10, de: 4, corto: 'Diez coches y cuatro carreras de una sola vuelta.', gana: 'Cada carrera da 3, 2 y 1 puntos. Con una vuelta no hay tiempo de arreglar un fallo.' },
  mixta: { nombre: 'Mixta', icono: 'mixta', gente: 10, de: 4, corto: 'Diez coches y cuatro carreras. Una tiene reglas propias.', gana: 'Cada carrera da 3, 2 y 1 puntos. Gana la copa quien más sume.' },
  crono: { nombre: 'Contrarreloj', icono: 'crono', gente: 10, de: 2, corto: 'Diez participantes, cada uno a solas contra el reloj.', gana: 'En la semifinal pasan los cinco mejores tiempos. En la final gana el mejor.' },
  caza: { nombre: 'Caza', icono: 'caza', gente: 8, de: 6, corto: 'Ocho participantes, uno contra uno: cuartos, semifinal y final.', gana: 'Cada ronda se corre dos veces: una defiendes y otra atacas. Si quedáis uno a uno, deciden los metros.' },
};
export const RONDAS = ['Cuartos', 'Semifinal', 'Final'], PASAN = 5, ABANDONA = 9999;
export const porPuntos = tipo => tipo !== 'crono' && tipo !== 'caza';
/** Cómo se llama la carrera que toca: «Carrera 2 de 4», «Semifinal» o «Cuartos · Defiendes» */
export const etapa = q => q.tipo === 'crono' ? RONDAS[q.k + 1] : q.tipo === 'caza' ? `${RONDAS[q.k >> 1]} · ${q.k % 2 ? 'Atacas' : 'Defiendes'}` : `Carrera ${q.k + 1} de ${q.de}`;

// --- Los circuitos -----------------------------------------------------------------------
const raiz = id => id.replace(/_r$/, ''), CIELOS = ['claros', 'ocaso', 'noche', 'lluvia', 'bruma'];
export const vueltasDe = id => ruta(id).vueltas > 1 ? 2 : 1;
/** Reparte circuitos sin repetir: primero los que menos se han corrido esta temporada, y cada vez que uno vuelve va al revés que la anterior */
export const crearReparto = () => ({ uso: {}, gira: {} });
function saca(D, grupo, n, r, usados, no = []) {
  const L = D[grupo].filter(q => !no.includes(q.circuito)).map(q => [q, (usados.uso[q.circuito] || 0) + r() * .9]).sort((a, b) => a[1] - b[1]).slice(0, n).map(q => q[0]);
  return L.map(q => { usados.uso[q.circuito] = (usados.uso[q.circuito] || 0) + 1; const al = usados.gira[q.circuito] = !(usados.gira[q.circuito] ?? r() < .5); return { modo: 'circuito', circuito: q.circuito + (al && ruta(q.circuito + '_r') ? '_r' : ''), hora: r() < .5 ? q.hora : CIELOS[Math.floor(r() * 5)], vueltas: null, desde: null }; });
}
/** Las carreras de una copa. Dentro de una copa no se repite ningún circuito; en la caza, la segunda carrera de cada ronda es el mismo circuito al revés, para que los metros se puedan comparar */
export function circuitosDe(tipo, banda, r, usados = crearReparto()) {
  const D = CIRCUITOS_DE[banda]; let L;
  if (tipo === 'vueltas') L = saca(D, 'cortos', 4, r, usados).map((q, k) => ({ ...q, vueltas: k === 3 ? 3 : 2 }));
  else if (tipo === 'vuelta') { const b = saca(D, 'largos', 2, r, usados), a = saca(D, 'cortos', 4 - b.length, r, usados), c = [a[0], b[0], a[1], b[1] || a[2]]; L = c.map(q => ({ ...q, vueltas: 1 })); }
  else if (tipo === 'crono') L = [...saca(D, 'cortos', 1, r, usados), ...saca(D, 'largos', 1, r, usados)].map(q => ({ ...q, modo: 'crono', vueltas: vueltasDe(q.circuito) }));
  else if (tipo === 'caza') L = saca(D, 'cortos', 3, r, usados).flatMap(q => [{ ...q, papel: 'defiende' }, { ...q, papel: 'ataca', circuito: q.circuito.endsWith('_r') ? raiz(q.circuito) : q.circuito + '_r' }]).map(q => ({ ...q, modo: 'caza', vueltas: 1 }));
  else { const e = D.especial[Math.floor(r() * D.especial.length)], [a, b, c] = saca(D, 'cortos', 3, r, usados, [raiz(e.circuito)]).map(q => ({ ...q, vueltas: 2 })); L = [a, e, b, c]; }
  return L.map(q => ({ ...q, nombre: ruta(q.circuito).nombre }));
}

// --- Contrarreloj ------------------------------------------------------------------------
export const MANOS = [.8, .96], NIVELES_T = [5, 45, 93];
/** Lo que tarda un rival a solas en un circuito, según el nivel de su coche y su destreza */
export function tiempoDe(circuito, nivel, destreza) {
  const T = TIEMPOS[circuito]; if (!T) return 100; const [a, b, c] = NIVELES_T, n = Math.max(a, Math.min(c, nivel)), de = k => n <= b ? T[k] + (T[k + 1] - T[k]) * (n - a) / (b - a) : T[k + 1] + (T[k + 2] - T[k + 1]) * (n - b) / (c - b), x = (Math.max(.74, Math.min(1.02, destreza)) - MANOS[0]) / (MANOS[1] - MANOS[0]); return de(0) + (de(3) - de(0)) * x;
}
/** De menos a más tiempo: [[id, segundos], …] */
export const porTiempo = T => Object.entries(T).sort((a, b) => a[1] - b[1]);

// --- Caza --------------------------------------------------------------------------------
// margen: lo que consigue quien ataca. Si caza a quien huye, los metros que le quedaban hasta la meta; si no, los que le faltaron, en negativo.
/** El sorteo: tú, y los demás de peor a mejor. El mejor del cuadro va por el otro lado, y el primer rival sale de los tres más flojos */
export function sorteo(otros, r) {
  const L = [...otros], uno = L.splice(Math.floor(r() * 3), 1)[0], as = L.pop(); for (let i = L.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [L[i], L[k]] = [L[k], L[i]]; } return ['tu', uno, L[0], L[1], as, L[2], L[3], L[4]];
}
const vivos = C => C.rondas.length ? C.rondas.at(-1).map(q => q.gana) : C.pilotos;
/** Las parejas de la ronda que se corre ahora: [[a, b], …] */
export const parejas = C => { const V = vivos(C); return V.flatMap((id, k) => k % 2 || V.length < 2 ? [] : [[id, V[k + 1]]]); };
export const rivalCaza = C => { const P = parejas(C).find(p => p.includes('tu')); return P ? P[0] === 'tu' ? P[1] : P[0] : null; };
/** Apunta una carrera de caza. La primera de la ronda la ataca tu rival; la segunda, tú. azar(a, b): quién gana un cruce en el que no estás. Devuelve { ronda, pata, rival, mio, suyo, gana, sigue } */
export function correrCaza(C, margen, azar, r) {
  const ronda = C.rondas.length, rival = rivalCaza(C); if (C.ida === null && margen >= ABANDONA) { C.ida = margen; margen = -ABANDONA; } else if (C.ida === null) { C.ida = margen; return { ronda, pata: 0, rival, suyo: margen, sigue: true }; }
  const suyo = C.ida, gana = margen >= suyo, dif = Math.abs(margen - suyo); C.ida = null; const corre = () => parejas(C).map(([a, b]) => a === 'tu' || b === 'tu' ? { a, b, gana: gana ? 'tu' : rival, dif } : { a, b, gana: azar(a, b), dif: 4 + Math.floor(r() * 90) });
  C.rondas.push(corre()); const sigue = gana && C.rondas.length < 3; if (!sigue) while (C.rondas.length < 3) C.rondas.push(corre()); return { ronda, pata: 1, rival, mio: margen, suyo, gana, dif, sigue };
}
/** Cómo queda el cuadro: quien gana la final, quien la pierde y, después, quien cayó más tarde y por menos metros */
export function ordenCaza(C) {
  const cae = C.rondas.flatMap((R, n) => R.map(q => ({ id: q.gana === q.a ? q.b : q.a, n, dif: q.dif }))).sort((a, b) => b.n - a.n || a.dif - b.dif).map(q => q.id); return C.rondas.length === 3 ? [C.rondas[2][0].gana, ...cae] : cae;
}
