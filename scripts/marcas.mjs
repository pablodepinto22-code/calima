// Calcula las marcas de oro, plata y bronce de cada contrarreloj y cada bajada, y escribe js/marcas.js.
// Uso: node scripts/marcas.mjs            Las contrarreloj las corre un piloto automático; las bajadas van según lo que gira la carretera.
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { crearCarrera } from '../js/carrera.js';
import { BANDAS, PRUEBAS, ZONAS_MAPA } from '../js/conquista.js';
import { salidaEn } from '../js/formatos.js';
import { crearPiloto } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

const ORO = 1.03, PLATA = 1.11, BRONCE = 1.22; // sobre lo que tarda un Guirre muy bien llevado. Contra las primeras bandas, algo más
function medir(id) {
  const q = PRUEBAS[id], t = crearTrazado(q.circuito);
  if (q.modo === 'crono') { const t2 = { ...t, ficha: { ...t.ficha, ambiente: q.hora } }, e = crearCarrera(t2, { linea: crearTrazada(t), modo: 'crono', modelo: 'guirre', piloto: crearPiloto(.97) }); for (let T = 0; T < 400 && e.estado !== 'fin'; T += .05) e.avanzar(.05, {}); const v = e.jugador.tiempoFin * (1 + Math.max(0, .94 - BANDAS[ZONAS_MAPA[q.zona].banda].nivel) * .8); return [ORO, PLATA, BRONCE].map(k => Math.round(v * k)); }
  let g = 0; for (let i = Math.floor((q.desde ? salidaEn(t, q.desde) : 0) / t.paso); i < t.n; i++) g += Math.abs(t.curva[i]) * t.paso; return [485, 270, 120].map(k => Math.round(g * k / 500) * 500);
}
if (!isMainThread) { for (const id of workerData) parentPort.postMessage([id, medir(id)]); } else {
  const L = Object.keys(PRUEBAS).filter(k => ['crono', 'derrape'].includes(PRUEBAS[k].modo)), M = {}, N = 4;
  await Promise.all(Array.from({ length: N }, (_, k) => new Promise((si, no) => { const w = new Worker(new URL(import.meta.url), { workerData: L.filter((_, i) => i % N === k) }); w.on('message', ([id, v]) => { M[id] = v; }); w.on('exit', si); w.on('error', no); })));
  writeFileSync(new URL('../js/marcas.js', import.meta.url), `// Oro, plata y bronce: segundos en las contrarreloj y puntos en las bajadas. Lo escribe scripts/marcas.mjs\nexport const MARCAS = {\n${L.map(k => `  '${k}': [${M[k].join(', ')}],`).join('\n')}\n};\n`); console.log(M);
}
