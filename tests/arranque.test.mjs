import { PASOS } from '../js/camino.js';
// Los primeros minutos, la copia de la partida y la opinión.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearCarrera } from '../js/carrera.js';
import { frasesDe, leer } from '../js/charla.js';
import { estreno, nueva, PRIMERA_PRUEBA, prueba, resolver } from '../js/conquista.js';
import { hacerCopia, leerCopia, nombreCopia, resumen, TOPE } from '../js/copia.js';
import { INICIAL, nota } from '../js/economia.js';
import { COCHES } from '../js/fisica.js';
import { ESCENAS } from '../js/historia.js';
import { escribirOpinion, modeloDe, revisarCuenta } from '../js/opinion.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { VERSION } from '../js/version.js';
import { corre } from '../scripts/persona.mjs';

const lee = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('la primera carrera de verdad la corren todos con el mismo coche, y una persona corriente la gana por poco', () => {
  const e0 = nueva(5), P = prueba(e0, PRIMERA_PRUEBA); assert.ok(estreno(e0, PRIMERA_PRUEBA)); assert.equal(P.elenco.length, 5); assert.equal(P.aliado, null); for (const q of P.elenco) { assert.equal(q.coche, INICIAL); assert.ok(Object.values(q.mejoras).every(n => !n)); }
  const t = crearTrazado(P.circuito), linea = crearTrazada(t); let gana = 0; for (const semilla of [980, 1957, 2934, 3911, 4888, 5865]) { const e = crearCarrera(t, { linea, modo: P.modo, elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, avance: P.avance, modelo: INICIAL, mejoras: {} }); corre(e, { semilla, tope: 200 }); const o = Math.max(...e.coches.filter(c => !c.equipo && !c.esJugador).map(c => c.recorrido)); gana += e.jugador.recorrido > o; assert.ok(e.jugador.recorrido - o < 160, `le saca ${Math.round(e.jugador.recorrido - o)} m`); }
  assert.ok(gana >= 4, `gana ${gana} de 6`);
});
test('en cuanto se gana algo, los rivales vuelven a traer sus coches', () => {
  const e = nueva(5); resolver(e, prueba(e, PRIMERA_PRUEBA), { puesto: 1, gana: true }); assert.ok(!estreno(e, PRIMERA_PRUEBA)); e.camino.hechos = PASOS.map(q => q.id);
  const P = prueba(e, 'copa:100'); assert.equal(P.elenco.length, 9); assert.ok(P.elenco.some(q => q.coche !== INICIAL)); assert.ok(new Set(P.elenco.map(q => q.coche)).size <= 5, 'caben en la memoria de un móvil');
});
test('se conduce antes de un minuto y medio, aunque se lea todo sin prisa', () => { const s = ['llegada'].flatMap(k => frasesDe(ESCENAS[k])).reduce((a, q) => a + leer(q.txt), 0); assert.ok(s + 16 < 90, `${s.toFixed(0)} s hablando y 16 de tomas`); });
test('la copia de la partida vuelve entera y no se fía de nada', () => {
  const op = { conquista: nueva(9), historia: { v: 1, vistas: ['prologo'] }, yo: { nombre: 'Ana «Ñ»' }, musica: 'alta' }; op.conquista.bolsa.dinero = 12345; const txt = hacerCopia(op, VERSION, new Date('2026-12-29T10:00:00Z')), q = leerCopia(txt);
  assert.deepEqual(q.partida, JSON.parse(JSON.stringify(op))); assert.equal(q.version, VERSION); assert.match(q.resumen, /puesto 200 de 200, temporada 1, 1 coche, .*12\.345/); assert.equal(q.resumen, resumen(op)); assert.match(nombreCopia(new Date(2026, 0, 5)), /^rebufo-2026-01-05\.json$/); assert.ok(txt.length < TOPE / 10);
  for (const mala of ['', '  ', 'hola', '{}', '[]', 'null', JSON.stringify({ que: 'otra' }), txt.slice(0, -9), txt.replace('12345', '99999'), txt.replace('"v":1,"version"', '"v":7,"version"'), 'x'.repeat(TOPE + 1), undefined]) assert.ok(leerCopia(mala).mal, String(mala).slice(0, 30));
});
test('la opinión dice con qué móvil y hasta dónde se ha llegado, sin el nombre de quien juega', () => {
  assert.equal(modeloDe('Mozilla/5.0 (Linux; Android 15; 2506BPN68G Build/AP3A.240905.015; wv) AppleWebKit/537.36'), '2506BPN68G, Android 15'); assert.equal(modeloDe('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit'), 'K, Android 10'); assert.equal(modeloDe(undefined), 'sin datos');
  const c = revisarCuenta({ minutos: 41.6, dias: 2, ultimo: '2026-12-28' }, '2026-12-29'); assert.deepEqual(c, { minutos: 41.6, dias: 3, ultimo: '2026-12-29' }); assert.equal(revisarCuenta(c, '2026-12-29').dias, 3); assert.equal(revisarCuenta({ minutos: 'x', dias: -4 }, '2026-12-29').dias, 1);
  const x = escribirOpinion({ version: VERSION, agente: 'x (Linux; Android 15; ABC) y', grafica: 'Mali', calidad: 'Media', medidas: [1200, 580], fps: 47.6, pantalla: 90, calor: 2, cuenta: c, donde: 'la calle, Los Riscos', e: nueva() }); for (const q of ['ABC, Android 15', 'Mali', '1200 × 580', '48 FPS', 'calor 2', '42 minutos en 3 días', '200 de 200', 'Los Riscos', 'Lo que cambiaría']) assert.ok(x.includes(q), q);
});
test('la versión es la misma en todas partes', () => { assert.equal(JSON.parse(lee('package.json')).version, VERSION + '.0'); assert.ok(lee('android/app/build.gradle').includes(`versionName '${VERSION}'`)); });
