// Cuánto tarda un rival en cada circuito, a solas y desde parado: de aquí salen los tiempos de las contrarreloj de copa. Escribe js/tiempos.js.
// Uso: node scripts/tiempos.mjs   Repítelo si cambian las rutas, el agarre, el piloto o js/maestria.js.
// Lo corre el mismo piloto que llevan los rivales en las carreras, con tres coches y dos manos distintas.
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { crearCarrera } from '../js/carrera.js';
import { CIRCUITOS_DE } from '../js/distritos.js';
import { elegir, preparar } from '../js/niveles.js';
import { aprender, crearPiloto, decidir } from '../js/piloto.js';
import { MANOS, NIVELES_T, vueltasDe } from '../js/torneos.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

const DT = 1 / 60;
function solo(id, t, linea, nivel, destreza) {
  const coche = elegir('', nivel), e = crearCarrera(t, { linea, modo: 'crono', modelo: coche, mejoras: preparar(coche, nivel), vueltas: vueltasDe(id), elenco: [] }), c = e.jugador, p = crearPiloto(destreza, 0, .5); p.nervios = 0; p.grandes = e.destrozos.grandes; aprender(p, c.modelo, linea, t);
  while (e.estado === 'cuenta') e.avanzar(DT, {}); for (let q = 0; !c.tiempoFin && q < 600; q += DT) { const m = decidir(p, c, e.coches, t, linea, 0, DT); if (p.atasco > 2) { e.reponer(); p.atasco = 0; } e.avanzar(DT, m); e.sucesos.length = 0; } return c.tiempoFin;
}
if (!isMainThread) { for (const id of workerData) { const t = crearTrazado(id), l = crearTrazada(t); parentPort.postMessage([id, MANOS.flatMap(d => NIVELES_T.map(n => +solo(id, t, l, n, d).toFixed(1)))]); } } else {
  const L = [...new Set(Object.values(CIRCUITOS_DE).flatMap(D => [...D.cortos, ...D.largos]).flatMap(q => [q.circuito, q.circuito + '_r']))], M = {}, N = 4;
  await Promise.all(Array.from({ length: N }, (_, k) => new Promise((si, no) => { const w = new Worker(new URL(import.meta.url), { workerData: L.filter((_, i) => i % N === k) }); w.on('message', ([id, v]) => { M[id] = v; }); w.on('exit', si); w.on('error', no); })));
  writeFileSync(new URL('../js/tiempos.js', import.meta.url), `// Segundos de un rival a solas en cada circuito: primero la mano floja y después la buena, con tres niveles de coche cada una (MANOS y NIVELES_T, en js/torneos.js). Lo escribe scripts/tiempos.mjs\nexport const TIEMPOS = {\n${L.map(k => `  ${k}: [${M[k].join(', ')}],`).join('\n')}\n};\n`); for (const k of L) console.log(k, M[k].join(' '));
}
