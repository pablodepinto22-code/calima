import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { crearCallejero } from '../js/callejero.js';
import { BANDAS, dueloListo, nueva, prueba, PRUEBAS, resolver } from '../js/conquista.js';
import { IDS_SECUNDARIAS, REQUISITO_LIDER } from '../js/banda.js';
import { premio, ganar } from '../js/economia.js';
import { COMO, CONSEJOS, consejo, flecha, guiando, paso, PRIMERA } from '../js/primeros.js';
import { nuevaHistoria, revisarHistoria } from '../js/historia.js';
import { GESTOS, sitiosDe, TIENDAS } from '../js/lugares.js';
import { detalle, objetivo, OFRECE, tambien } from '../js/objetivo.js';

const P0 = crearCallejero();
const gana = (e, id, si = true) => {
  const P = prueba(e, id);
  ganar(e.bolsa, premio(P, si ? 1 : 4, { gana: si, repetida: false }));
  return resolver(e, P, { puesto: si ? 1 : 4, gana: si });
};

test('el mundo abierto empieza sin bloqueos: toda la isla y las 48 secundarias salen desde el minuto 1', () => {
  const e = nueva(5), h = nuevaHistoria(), S = sitiosDe(P0, e);
  assert.equal(guiando(e), false);
  assert.equal(paso(h, e), null);
  assert.equal(S.filter(s => s.clase === 'prueba' && s.secundaria).length, 48);
  for (const id of IDS_SECUNDARIAS) assert.ok(S.some(s => s.id === id), `falta ${id}`);
  for (const id of Object.keys(TIENDAS)) assert.ok(S.some(s => s.id === id), `falta tienda ${id}`);
});

test('los 6 líderes se desbloquean en el mapa al alcanzar su Respeto, en cualquier orden', () => {
  const e = nueva(5);
  assert.ok(!Object.keys(BANDAS).some(b => dueloListo(e, b)));
  e.respeto = REQUISITO_LIDER.risco;
  assert.ok(dueloListo(e, 'risco'));
  assert.ok(sitiosDe(P0, e).some(s => s.id === 'cara:risco'));
  e.respeto = REQUISITO_LIDER.cero;
  for (const b of Object.keys(BANDAS)) assert.ok(dueloListo(e, b), b);
});

test('revisarHistoria conserva tutoriales vistos y escenas de forma limpia', () => {
  const e = nueva(5), h = nuevaHistoria();
  h.tutoriales.push('bienvenida', 'mapa_gps');
  h.vistas.push('prologo');
  const g = revisarHistoria(JSON.parse(JSON.stringify(h)), e);
  assert.deepEqual(g.tutoriales, ['bienvenida', 'mapa_gps']);
  assert.ok(g.vistas.includes('prologo'));
  assert.equal(g.libre, true);
});

test('hay consejos para cada tipo de prueba, y la flecha señala por dónde se va', async () => {
  for (const q of Object.values(PRUEBAS)) assert.ok(CONSEJOS[q.modo], q.modo);
  assert.equal(consejo('caza', 2), consejo('caza', 0));
  for (const k in COMO) assert.ok(GESTOS[k], k);
  assert.ok(BANDAS[PRIMERA]);
  const c = { x: 0, z: 0, rumbo: 0 };
  assert.ok(Math.abs(flecha([[0, 0], [0, 100]], c)) < .01);
  assert.ok(Math.abs(flecha([[0, 0], [-100, 0]], c) - Math.PI / 2) < .01, 'a la derecha, positivo');
  assert.ok(Math.abs(Math.abs(flecha([[0, 0], [0, -100]], c)) - Math.PI) < .01);
  assert.equal(flecha([], c), null);
  assert.match(await readFile(new URL('../index.html', import.meta.url), 'utf8'), /id="guia"/);
});

test('el mapa siempre sabe decir adónde ir, y es un sitio abierto al que se puede llegar', () => {
  const e = nueva(5), h = nuevaHistoria();
  const mira = cuando => {
    const S = sitiosDe(P0, e), O = objetivo(h, e);
    assert.ok(S.some(s => s.id === O.id), `${cuando}: ${O.id}`);
    assert.ok(O.titulo && O.txt && O.sobre && !/undefined|null/.test(Object.values(O).join(' ')), JSON.stringify(O));
    const L = tambien(h, e);
    assert.ok(L.length <= 3);
    for (const q of L) {
      assert.ok(S.some(s => s.id === q.id), `${cuando}: ${q.id}`);
      assert.notEqual(q.id, O.id);
      assert.ok(!/undefined|null/.test([q.titulo, q.sub].join(' ')), JSON.stringify(q));
    }
    for (const s of S) assert.ok(detalle(e, s.id).titulo, s.id);
    return O;
  };
  mira('al empezar');
  e.respeto = REQUISITO_LIDER.risco;
  assert.equal(mira('líder abierto').id, 'cara:risco');
  gana(e, 'cara:risco');
  assert.equal(mira('duelo líder').id, 'duelo:risco');
  gana(e, 'duelo:risco');
  mira('tras primer líder');
  e.respeto = 2200;
  for (const b of Object.keys(BANDAS)) {
    if (e.rendidas.includes(b)) continue;
    gana(e, 'cara:' + b);
    gana(e, 'duelo:' + b);
  }
  assert.equal(mira('campeonato ronda 1').id, 'camp.1');
  for (let i = 1; i <= 10; i++) gana(e, 'camp.' + i);
  assert.equal(mira('campeón').id, 'camp.10');
  for (const id in TIENDAS) assert.ok(OFRECE[id.replace(/\d$/, '')], `${id}: no se dice qué ofrece`);
});
