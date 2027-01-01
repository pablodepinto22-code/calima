// Enseña los circuitos a los rivales y escribe js/maestria.js: por cada tramo de 24 m, cuánto más (o menos) se puede correr de lo que dice la fórmula de js/piloto.js.
// Uso: node scripts/maestria.mjs [segundos por circuito] [circuito...]   Parte de lo ya aprendido. Repítelo si cambian las rutas, el agarre o el piloto.
// Cada prueba es una vuelta entera con dos coches muy distintos. Solo se queda lo que gana tiempo sin tocar una pared.
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { crearCarrera } from '../js/carrera.js';
import { iguales } from '../js/economia.js';
import { MAESTRIA } from '../js/maestria.js';
import { aprender, crearPiloto, decidir, TRAMO } from '../js/piloto.js';
import { RUTAS } from '../js/rutas.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

const COCHES = [['cernicalo', 3], ['mencey', 3]], DT = 1 / 60;
/** Una vuelta a solas: segundos, más una multa por cada golpe */
export function vuelta(t, linea, S, [modelo, n], tope = 420, destreza = 1.14) {
  const e = crearCarrera(t, { linea, modo: 'crono', modelo, mejoras: iguales(n), vueltas: 1 }), c = e.jugador, p = crearPiloto(destreza, 0, .5); p.saber = S; aprender(p, c.modelo, linea, t); p.nervios = 0; p.siempre = false; p.grandes = e.destrozos.grandes; p.escarmienta = 1e9;
  let q = 0, multa = 0, pausa = 0; while (e.estado === 'cuenta') e.avanzar(DT, {});
  while (!c.tiempoFin) { const m = decidir(p, c, e.coches, t, linea, 0, DT); if (p.atasco > 2) { e.reponer(); p.atasco = 0; multa += 6; } e.avanzar(DT, m); q += DT; if (c.golpe > 1.2 && !pausa) { multa += 1.5; pausa = 30; } if (pausa) pausa--; e.sucesos.length = 0; if (q + multa > tope) return Infinity; }
  return c.tiempoFin + multa;
}
function aprende(id, segundos) {
  const t = crearTrazado(id), linea = crearTrazada(t), n = Math.ceil(t.largo / TRAMO), fin = Date.now() + segundos * 1000 * Math.max(.6, Math.min(2.4, t.largo / 2500)); let S = MAESTRIA[id]?.length === n ? [...MAESTRIA[id]] : Array(n).fill(104), z = 97 + n;
  const r = () => (z = z * 16807 % 2147483647) / 2147483647, mide = (S, base) => { const L = []; for (let k = 0; k < COCHES.length; k++) { const v = vuelta(t, linea, S, COCHES[k], base ? base[k] + 1 : 600); if (v === Infinity) return null; L.push(v); } return L; };
  let T = mide(S); if (!T) { T = [600, 600]; } const T0 = [...T], ref = T.map(v => 1 / v), coste = L => L.reduce((a, v, k) => a + v * ref[k], 0); let mejor = coste(T), pruebas = 0, buenas = 0;
  while (Date.now() < fin) { const N = [...S], l = 1 + Math.floor(r() * 5), i = Math.floor(r() * n), d = [12, 8, 5, 3, -3, -6, -10][Math.floor(r() * 7)]; for (let k = 0; k < l; k++) { const j = (i + k) % n; N[j] = Math.max(70, Math.min(170, N[j] + d)); } pruebas++; const q = mide(N, T); if (q && coste(q) < mejor - 2e-4) { S = N; T = q; mejor = coste(q); buenas++; } }
  return { id, S, de: T0, a: T, pruebas, buenas };
}
if (!isMainThread) { for (const id of workerData.L) parentPort.postMessage(aprende(id, workerData.s)); } else if (process.argv[1].endsWith('maestria.mjs')) {
  const s = +(process.argv[2] || 20), L = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(RUTAS).flatMap(k => [k, k + '_r']), M = { ...MAESTRIA }, N = 4;
  const donde = new URL('../js/maestria.js', import.meta.url), escribe = () => writeFileSync(donde, `// Lo que los rivales saben de cada circuito, en tramos de 24 m: 100 es lo que dice la fórmula de piloto.js; 110, un 10 % más deprisa. Lo escribe scripts/maestria.mjs\nexport const MAESTRIA = {\n${Object.keys(M).sort().map(k => `  ${k}: [${M[k].join(',')}],`).join('\n')}\n};\n`);
  await Promise.all(Array.from({ length: N }, (_, k) => new Promise(si => { const w = new Worker(new URL(import.meta.url), { workerData: { s, L: L.filter((_, i) => i % N === k) } }); w.on('message', q => { M[q.id] = q.S; console.log(q.id.padEnd(14), q.de.map(v => v.toFixed(1)).join(' / '), '->', q.a.map(v => v.toFixed(1)).join(' / '), `${q.buenas} de ${q.pruebas}`); }); w.on('exit', si); w.on('error', e => { console.log('FALLO', e.message); si(); }); })));
  escribe();
}
