// Calcula las marcas de oro, plata y bronce de cada contrarreloj y escribe js/marcas.js.
// Uso: node scripts/marcas.mjs            Las corren un piloto automático, un experto y una persona simulada, con el coche con el que se llega a cada banda. Vale el mejor.
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { crearCarrera } from '../js/carrera.js';
import { PRUEBAS, ZONAS_MAPA } from '../js/conquista.js';
import { iguales } from '../js/economia.js';
import { COCHE, corre } from './persona.mjs';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

const ORO = 1, PLATA = 1.035, BRONCE = 1.08; // Se gana con oro o plata. El experto ya corre por la trazada ideal: igualarlo es de oro, y con algo menos se gana
function medir(id) {
  const q = PRUEBAS[id], t = crearTrazado(q.circuito), [modelo, n] = COCHE[ZONAS_MAPA[q.zona].banda], t2 = { ...t, ficha: { ...t.ficha, ambiente: q.hora } }, linea = crearTrazada(t);
  const v = Math.min(...[{}, { pulso: 1.08 }, { experto: 1 }, { experto: .9 }].map(quien => corre(crearCarrera(t2, { linea, modo: 'crono', modelo, mejoras: iguales(n) }), quien))); return [ORO, PLATA, BRONCE].map(k => Math.round(v * k));
}
if (!isMainThread) { for (const id of workerData) parentPort.postMessage([id, medir(id)]); } else {
  const L = Object.keys(PRUEBAS).filter(k => PRUEBAS[k].modo === 'crono'), M = {}, N = 4;
  await Promise.all(Array.from({ length: N }, (_, k) => new Promise((si, no) => { const w = new Worker(new URL(import.meta.url), { workerData: L.filter((_, i) => i % N === k) }); w.on('message', ([id, v]) => { M[id] = v; }); w.on('exit', si); w.on('error', no); })));
  writeFileSync(new URL('../js/marcas.js', import.meta.url), `// Oro, plata y bronce: segundos en las contrarreloj. Lo escribe scripts/marcas.mjs\nexport const MARCAS = {\n${L.map(k => `  '${k}': [${M[k].join(', ')}],`).join('\n')}\n};\n`); console.log(M);
}
