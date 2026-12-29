import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { crearCallejero } from '../js/callejero.js';
import { BANDAS, nueva, prueba, PRUEBAS, resolver, revisar, tenienteDe, ZONAS_MAPA, zonasDe } from '../js/conquista.js';
import { comprarMejora, precioMejora, premio, ganar } from '../js/economia.js';
import { COMO, CONSEJOS, consejo, estrena, flecha, guiando, paso, PASOS, PRIMERA } from '../js/primeros.js';
import { nuevaHistoria, revisarHistoria, siguiente } from '../js/historia.js';
import { GESTOS, sitiosDe, TIENDAS } from '../js/lugares.js';
import { detalle, objetivo, OFRECE, tambien } from '../js/objetivo.js';

const P0 = crearCallejero(), gana = (e, id, si = true) => { const P = prueba(e, id); ganar(e.bolsa, premio(P, si ? 1 : 4, { gana: si, repetida: false })); return resolver(e, P, { puesto: si ? 1 : 4, gana: si }); };
const visita = (h, e) => { h.taller = true; const k = ['motor', 'gomas', 'frenos', 'direccion', 'turbo'].find(q => (precioMejora(e.bolsa, e.coche, q) ?? Infinity) <= e.bolsa.dinero); if (k) comprarMejora(e.bolsa, e.coche, k); };

test('la guía lleva de la primera carrera al hilo de Yaiza, paso a paso, y ahí te suelta', () => {
  for (const falla of [0, 2, 3]) { // ganando siempre, perdiendo una de cada dos y una de cada tres
    const e = nueva(5), h = nuevaHistoria(), pasos = []; let n = 0, ant = 0;
    for (;;) {
      const G = paso(h, e); if (!G) break; assert.ok(++n < 90, 'no se acaba'); if (pasos.at(-1) !== G.id) pasos.push(G.id);
      assert.ok(G.n >= ant && G.n <= PASOS && G.de === PASOS, `${G.id}: paso ${G.n} después del ${ant}`); ant = G.n; assert.ok(G.titulo.length <= 26 && G.txt.length <= 95, `${G.id}: ${G.txt}`); assert.ok(!G.voz || G.voz[2].length <= 130);
      const s = sitiosDe(P0, e).find(q => q.id === G.sitio); assert.ok(s, `${G.id}: no hay adónde ir (${G.sitio})`); assert.ok(COMO[s.gesto], `no se explica ${s.gesto}`);
      if (G.id === 'coche') { assert.ok(e.bolsa.coches.includes(BANDAS[PRIMERA].coche)); assert.equal(s.tienda, 'taller'); h.coche = true; } else if (s.clase === 'tienda') { const d = e.bolsa.dinero; visita(h, e); if (G.id === 'mejora') assert.ok(e.bolsa.dinero < d, 'manda al taller sin dinero'); } else gana(e, G.sitio, !falla || n % falla !== 0);
      assert.equal(e.pulso, null, 'mientras dura la guía nadie te quita nada');
    }
    assert.ok(e.rendidas.includes(PRIMERA)); assert.equal(pasos.at(-1), 'coche', 'nada más rendirse Yaiza se enseña a cambiar de coche'); assert.equal(paso(h, e), null); for (const k of ['estreno', 'taller', 'flores', 'mirador', 'costa', 'cara', 'hilo', 'coche']) assert.ok(pasos.includes(k), `falta el paso ${k}`);
  }
});
test('mientras dura solo salen los sitios de la primera banda y las tiendas; después, todos', () => {
  const e = nueva(5), S = sitiosDe(P0, e); assert.ok(S.every(s => s.clase === 'tienda' || s.banda === PRIMERA)); assert.equal(S.filter(s => s.clase === 'prueba').length, 9, 'los tenientes no salen hasta que caen dos de los suyos'); gana(e, 'flores.1'); gana(e, 'flores.2'); assert.ok(sitiosDe(P0, e).some(s => s.manda && s.id === tenienteDe('flores').prueba), 'y entonces, sí');
  for (const z of zonasDe(PRIMERA)) for (const q of [...ZONAS_MAPA[z].pruebas].sort((a, b) => (a.manda || 0) - (b.manda || 0))) gana(e, q.id); gana(e, 'cara:risco'); gana(e, 'duelo:risco'); for (const q of Object.values(PRUEBAS)) if (!q.manda) gana(e, q.id); assert.equal(new Set(sitiosDe(P0, e).map(s => s.id)).size >= Object.keys(PRUEBAS).length, true);
});
test('si una prueba se atraganta se propone otra, y perder no te deja sin salida', () => {
  const e = nueva(5), h = nuevaHistoria(); gana(e, 'flores.1'); h.taller = true; e.bolsa.dinero = 0; const a = paso(h, e).sitio; e.racha = -2; const b = paso(h, e).sitio; assert.notEqual(a, b); e.racha = -4; assert.notEqual(paso(h, e).sitio, b); assert.equal(siguiente(h, e).id, paso(h, e).sitio);
});
test('una partida que ya andaba por la isla no vuelve al principio', () => {
  const e = nueva(5); gana(e, 'muelle.1'); assert.ok(!guiando(e)); assert.equal(paso(nuevaHistoria(), e), null); assert.ok(revisarHistoria({ v: 1, vistas: ['prologo'] }, revisar(JSON.parse(JSON.stringify(e)))).libre);
  const f = nueva(5); f.bolsa.dinero = 5000; gana(f, 'flores.1'); comprarMejora(f.bolsa, f.coche, 'motor'); const h = revisarHistoria({ v: 1, vistas: ['prologo'] }, f); assert.ok(h.taller && !h.libre, 'quien ya pasó por el taller no repite ese paso'); const o = q => ({ ...q, vistas: [...q.vistas].sort() }); assert.deepEqual(o(revisarHistoria(JSON.parse(JSON.stringify(h)), f)), o(h));
});
test('hay consejos para cada tipo de prueba, y la flecha señala por dónde se va', async () => {
  for (const q of Object.values(PRUEBAS)) assert.ok(CONSEJOS[q.modo], q.modo); assert.equal(consejo('caza', 2), consejo('caza', 0)); for (const k in COMO) assert.ok(GESTOS[k], k); assert.ok(BANDAS[PRIMERA]);
  const c = { x: 0, z: 0, rumbo: 0 }; assert.ok(Math.abs(flecha([[0, 0], [0, 100]], c)) < .01); assert.ok(Math.abs(flecha([[0, 0], [-100, 0]], c) - Math.PI / 2) < .01, 'a la derecha, positivo'); assert.ok(Math.abs(Math.abs(flecha([[0, 0], [0, -100]], c)) - Math.PI) < .01); assert.equal(flecha([], c), null);
  assert.match(await readFile(new URL('../index.html', import.meta.url), 'utf8'), /id="guia"/);
});
const rendir = e => { for (const z of zonasDe(PRIMERA)) for (const q of [...ZONAS_MAPA[z].pruebas].sort((a, b) => (a.manda || 0) - (b.manda || 0))) gana(e, q.id); gana(e, 'cara:risco'); gana(e, 'duelo:risco'); };
test('la lección del coche no molesta a quien ya sabe o va por otra parte', () => {
  const e = nueva(5), h = nuevaHistoria(); h.taller = true; assert.ok(!estrena(h, e)); rendir(e); assert.ok(estrena(h, e)); assert.ok(!estrena({ ...h, coche: true }, e)); assert.ok(revisarHistoria(JSON.parse(JSON.stringify({ ...h, coche: true })), e).coche, 'se guarda');
  const c = e.coche; e.coche = BANDAS[PRIMERA].coche; assert.ok(!estrena(h, e), 'ya lo lleva'); e.coche = c; gana(e, 'muelle.1'); assert.ok(!estrena(h, e), 'ya corre contra otra banda');
});
test('el mapa siempre sabe decir adónde ir, y es un sitio al que se puede ir', () => {
  const e = nueva(5), h = nuevaHistoria(), mira = cuando => { const S = sitiosDe(P0, e), O = objetivo(h, e); assert.ok(S.some(s => s.id === O.id), `${cuando}: ${O.id}`); assert.ok(O.titulo && O.txt && O.sobre && !/undefined|null/.test(Object.values(O).join(' ')), JSON.stringify(O)); const L = tambien(h, e); assert.ok(L.length <= 3); for (const q of L) { assert.ok(S.some(s => s.id === q.id), `${cuando}: ${q.id}`); assert.notEqual(q.id, O.id); assert.ok(!/undefined|null/.test([q.titulo, q.sub].join(' ')), JSON.stringify(q)); } for (const s of S) assert.ok(detalle(e, s.id).titulo, s.id); return O; };
  assert.equal(mira('al empezar').sobre, 'Paso 1 de 8'); h.taller = true; rendir(e); assert.equal(mira('el coche').id, 'taller'); h.coche = true; assert.equal(mira('libre').sobre, 'Ahora toca'); assert.ok(tambien(h, e).some(q => /^Ir a por/.test(q.titulo)), 'se ofrecen otras bandas');
  gana(e, 'colada.1'); assert.match(mira('contra Picón').donde, /Picón/); e.pulso = { zona: 'flores', queda: 3 }; assert.ok(mira('alarma').id === 'flores.d' || tambien(h, e)[0].urge); e.pulso = null;
  for (const b in BANDAS) { for (const z of zonasDe(b)) for (const q of [...ZONAS_MAPA[z].pruebas].sort((x, y) => (x.manda || 0) - (y.manda || 0))) gana(e, q.id); e.pulso = null; mira(b); gana(e, 'cara:' + b); mira(b); gana(e, 'duelo:' + b); mira(b); }
  for (const id in TIENDAS) assert.ok(OFRECE[id.replace(/\d$/, '')], `${id}: no se dice qué ofrece`);
});
