// Dificultad por trazada y conducción: mismo coche y misma recta, trazada fuera-dentro-fuera y subida progresiva hasta Polvo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCarrera, DUREZA, PASO } from '../js/carrera.js';
import { nueva, prueba, resolver, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { iguales, mejorar } from '../js/economia.js';
import { avanzarCoche, COCHES, crearCoche } from '../js/fisica.js';
import { aprender, crearPiloto, habil } from '../js/piloto.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';
import { corre } from '../scripts/persona.mjs';

test('un rival tiene exactamente el mismo coche que su ficha, sin tocar ni agarre ni motor, y en recta hace los mismos metros', () => {
  const isla = crearTrazado('isla');
  const llano = { ...isla, ancho: new Float64Array(isla.n).fill(600), curva: new Float64Array(isla.n), peralte: new Float64Array(isla.n), pend: new Float64Array(isla.n) };
  const t = crearTrazado('cristal'), linea = crearTrazada(t);
  for (const id of Object.keys(COCHES)) {
    const mejoras = iguales(3), papel = mejorar(COCHES[id], mejoras);
    const e = crearCarrera(t, { linea, modo: 'duelo', modelo: id, mejoras, avance: 1, elenco: [{ nombre: 'R', coche: id, mejoras, destreza: 1.14, arrojo: 1 }] });
    const r = e.coches.find(c => !c.esJugador);
    for (const k of ['potencia', 'punta', 'traccion', 'agarre', 'giro', 'frenada', 'empuje', 'gasto', 'masa']) {
      assert.equal(r.modelo[k], papel[k], `${id}.${k}`);
    }
    const cJ = crearCoche(id, llano, 40, 0), cR = crearCoche(id, llano, 40, 0);
    cJ.modelo = e.jugador.modelo; cR.modelo = r.modelo;
    for (let i = 0; i < 600; i++) {
      avanzarCoche(cJ, { gas: 1, freno: 0, giro: 0, nitro: i > 180, directo: true }, PASO, llano);
      avanzarCoche(cR, { gas: 1, freno: 0, giro: 0, nitro: i > 180, firme: false, directo: true, asistido: true, rival: true }, PASO, llano);
    }
    assert.ok(Math.abs(cJ.vel - cR.vel) < .02, `${id}: vel ${cJ.vel} vs ${cR.vel}`);
    assert.ok(Math.abs(cJ.s - cR.s) < .05, `${id}: metros ${cJ.s} vs ${cR.s}`);
  }
  assert.equal(DUREZA.empuja, 0, 'sin goma al alza');
});

test('la trazada ideal abre por fuera antes de las curvas y reduce la curvatura máxima frente al eje', () => {
  for (const cid of ['cristal', 'campanario', 'muelle', 'gran']) {
    const t = crearTrazado(cid), linea = crearTrazada(t);
    let kmaxEje = 0, kmaxLin = 0, fueraAntes = 0, curvas = 0;
    for (let i = 0; i < t.n; i++) {
      kmaxEje = Math.max(kmaxEje, Math.abs(t.curva[i]));
      kmaxLin = Math.max(kmaxLin, Math.abs(linea.curva[i]));
      if (Math.abs(t.curva[i]) > .025) {
        curvas++;
        const pre = (i - Math.round(28 / t.paso) + t.n) % t.n;
        if (linea.d[pre] * Math.sign(t.curva[i]) < -.4) fueraAntes++;
      }
    }
    assert.ok(kmaxLin < kmaxEje * 1.05, `${cid}: curvatura máxima ${kmaxLin.toFixed(4)} vs eje ${kmaxEje.toFixed(4)}`);
    assert.ok(fueraAntes / Math.max(1, curvas) > .15, `${cid}: apenas abre fuera-dentro-fuera (${fueraAntes}/${curvas})`);
  }
});

test('a mayor nivel, mejor trazada, menos curvatura y vueltas más rápidas con el mismo coche y sin muros', () => {
  for (const [cid, mod, n, vueltas] of [['cristal', 'mencey', 2, 1], ['campanario', 'perenquen', 2, 1]]) {
    const t = crearTrazado(cid), linea = crearTrazada(t);
    const tExp = corre(crearCarrera(t, { linea, elenco: [], vueltas, modelo: mod, mejoras: iguales(n) }), { experto: 1 });
    const destrezas = [.86, .96, 1.04, 1.10, 1.14];
    const resultados = destrezas.map(d => {
      const car = crearCarrera(t, { linea, vueltas, modelo: mod, mejoras: iguales(n), elenco: [{ nombre: 'R', coche: mod, mejoras: iguales(n), destreza: d, arrojo: .6, calma: 0 }] });
      const r = car.coches.find(c => !c.esJugador), p = car.pilotos[car.coches.indexOf(r)];
      let q = 0, muros = 0;
      while (!r.tiempoFin && q < 240) {
        car.avanzar(1 / 30, {}); car.jugador.fuera = true;
        for (const s of car.sucesos) if (s.tipo === 'muro' && s.coche === r && s.fuerza > 2) muros++;
        car.sucesos.length = 0; q += 1 / 30;
      }
      const k2 = p.k.reduce((a, v) => a + v * v * t.paso, 0);
      const uso = p.d.reduce((a, v) => a + Math.abs(v), 0) / t.n;
      return { d, T: r.tiempoFin, k2, uso, muros };
    });
    for (let i = 1; i < resultados.length; i++) {
      assert.ok(resultados[i].uso > resultados[i - 1].uso, `${cid}: el nivel ${resultados[i].d} no aprovecha más trazada`);
      assert.ok(resultados[i].k2 < resultados[i - 1].k2, `${cid}: el nivel ${resultados[i].d} no reduce curvatura (${resultados[i].k2.toFixed(3)} vs ${resultados[i - 1].k2.toFixed(3)})`);
      assert.ok(resultados[i].T < resultados[i - 1].T - .4, `${cid}: ${resultados.map(x => x.T.toFixed(2))}`);
    }
    for (const r of resultados) assert.equal(r.muros, 0, `${cid} d=${r.d}: ${r.muros} muros`);
    assert.ok(resultados[0].T - resultados.at(-1).T > 7, `${cid}: poco salto de novato a maestro`);
    assert.ok(resultados.at(-1).T >= tExp * .96 && resultados.at(-1).T <= tExp * 1.04, `${cid}: maestro ${resultados.at(-1).T.toFixed(2)}s vs experto ${tExp.toFixed(2)}s`);
  }
});

test('la dificultad crece de forma continua a lo largo de las seis bandas, Ciudad Circuito y Polvo', () => {
  const e = nueva(7), orden = ['risco', 'bajamar', 'brezo', 'picon', 'alisios', 'cero'];
  const tropa = [], jefes = [];
  for (const b of orden) {
    const pCirc = zonasDe(b).flatMap(z => ZONAS_MAPA[z].pruebas).find(q => !q.manda && q.modo === 'circuito');
    tropa.push(habil(prueba(e, pCirc.id).elenco[0].destreza));
    for (const z of zonasDe(b)) {
      for (const q of [...ZONAS_MAPA[z].pruebas].sort((a, c) => (a.manda || 0) - (c.manda || 0))) {
        resolver(e, prueba(e, q.id), { puesto: 1, gana: true });
      }
      e.racha = 0;
    }
    jefes.push(habil(prueba(e, 'cara:' + b).elenco[0].destreza));
    resolver(e, prueba(e, 'cara:' + b), { puesto: 1, gana: true });
    resolver(e, prueba(e, 'duelo:' + b), { puesto: 1, gana: true });
    e.racha = 0;
  }
  const hFinal = habil(prueba(e, 'final.alisios').elenco[0].destreza);
  const hPolvo = habil(prueba(e, 'vuelta').elenco[0].destreza);
  for (let i = 1; i < tropa.length; i++) assert.ok(tropa[i] > tropa[i - 1], `tropa no sube: ${tropa.map(v => v.toFixed(2))}`);
  for (let i = 1; i < jefes.length; i++) assert.ok(jefes[i] > jefes[i - 1], `jefes no suben: ${jefes.map(v => v.toFixed(2))}`);
  assert.ok(hFinal > jefes.at(-1), `final ${hFinal.toFixed(3)} vs último jefe ${jefes.at(-1).toFixed(3)}`);
  assert.ok(hPolvo > hFinal && Math.abs(hPolvo - 1) < 1e-9, `Polvo ${hPolvo.toFixed(3)} vs final ${hFinal.toFixed(3)}`);
  assert.ok(tropa[0] < .40 && tropa.at(-1) > .85, `rango tropa ${tropa[0].toFixed(2)}..${tropa.at(-1).toFixed(2)}`);
});
