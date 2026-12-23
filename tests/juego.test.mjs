import { readFile, stat } from 'node:fs/promises';
import { botonCercano, crearPalanca, ejeAnalogico, mandosTactiles } from '../js/entrada.js';
import { CIRCUITOS } from '../js/circuitos.js';
import { AMBIENTES } from '../js/ambientes.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alturaEn, crearTrazada, crearTrazado, localizar, posicionEn, ZONAS } from '../js/trazado.js';
import { avanzarCoche, chocar, COCHES, crearCoche } from '../js/fisica.js';
import { crearCarrera, META, PASO, RIVALES } from '../js/carrera.js';
import { crearPiloto, decidir } from '../js/piloto.js';

const t = crearTrazado(), linea = crearTrazada(t);
const largar = e => { while (e.estado === 'cuenta') e.avanzar(PASO * 4, {}); };

test('los cuatro circuitos son cerrados, transitables y con las marcas en su sitio', () => {
  for (const id of Object.keys(CIRCUITOS)) {
    const c = id === 'isla' ? t : crearTrazado(id), F = c.ficha, zona = m => ZONAS[c.zona[Math.round(m / c.paso) % c.n]];
    assert.ok(c.largo > 3800 && c.largo < 6500, id); assert.ok(AMBIENTES[F.ambiente], id);
    for (let i = 0; i < c.n; i++) {
      const j = (i + 1) % c.n;
      assert.ok(Math.hypot(c.x[j] - c.x[i], c.z[j] - c.z[i]) < c.paso * 1.3, id);
      assert.ok(1 / Math.abs(c.curva[i]) > c.ancho[i], id + ': ninguna curva se pliega sobre sí misma');
      assert.ok(Math.abs(c.pend[i]) < .13, id + ': pendiente'); assert.ok(c.holgura[i] > 45, id + ': los tramos no se pisan');
    }
    for (const m of F.cebras) assert.ok(['ciudad', 'puerto'].includes(zona(m)), `${id}: paso de peatones en ${zona(m)}`);
    assert.ok(F.bajada > 1000 && F.bajada < c.largo - 800, id + ': salida de la bajada');
  }
  assert.deepEqual(new Set(Object.values(CIRCUITOS).map(c => c.ambiente)).size, 4);
});

test('localizar deshace posicionEn', () => {
  for (const [s, d] of [[10, 3], [1500, -5], [3100, 4], [5400, 0]]) {
    const p = posicionEn(t, s, d), l = localizar(t, p.x, p.z);
    assert.ok(Math.abs(l.s - s) < .6 && Math.abs(l.d - d) < .2);
    assert.ok(Math.abs(p.y - alturaEn(t, s, d)) < 1e-9);
  }
});

test('la trazada cabe en la calzada y frena en las curvas', () => {
  for (let i = 0; i < t.n; i++) assert.ok(Math.abs(linea.d[i]) < t.ancho[i] / 2 - 1.5);
  assert.ok(Math.min(...linea.v) < 35 && Math.max(...linea.v) > 60);
});

test('cada coche acelera, frena y respeta su punta', () => {
  for (const id of Object.keys(COCHES)) {
    const c = crearCoche(id, t, 40, 0);
    let t100 = 0, T = 0;
    for (; T < 9; T += PASO) { avanzarCoche(c, { gas: 1 }, PASO, t); if (!t100 && c.vF > 27.8) t100 = T; }
    assert.ok(t100 > 2 && t100 < 4.5);
    assert.ok(c.vel < COCHES[id].punta + 1);
    for (T = 0; T < 7; T += PASO) avanzarCoche(c, { freno: c.vF > 1 ? 1 : 0 }, PASO, t);
    assert.ok(c.vel < 1.5);
  }
});

test('el freno de mano inicia un derrape controlable y al soltar el volante se recupera', () => {
  const ancho = { ...t, ancho: new Float64Array(t.n).fill(600) };
  const c = crearCoche('guirre', ancho, 100, 0);
  c.vx = Math.sin(c.rumbo) * 36; c.vz = Math.cos(c.rumbo) * 36;
  let max = 0;
  for (let T = 0; T < 2; T += PASO) { avanzarCoche(c, { gas: 1, giro: 1, mano: T < .35 }, PASO, ancho); max = Math.max(max, c.angulo); }
  assert.ok(c.derrapando && max > .35 && max < 1.1);
  for (let T = 0; T < 3; T += PASO) avanzarCoche(c, { gas: 1, giro: -c.angulo * 2 }, PASO, ancho);
  assert.ok(!c.derrapando && Math.abs(c.angulo) < .1);
});

test('el muro no atrapa ni deja escapar al coche', () => {
  const c = crearCoche('malpais', t, 900, 0);
  for (let T = 0; T < 25; T += PASO) {
    avanzarCoche(c, { gas: 1, giro: Math.sin(T) }, PASO, t);
    assert.ok(Math.abs(c.d) <= t.ancho[c.i] / 2);
    assert.ok([c.x, c.y, c.z, c.rumbo, c.vel, c.rpm].every(Number.isFinite));
  }
  assert.ok(c.vel > 5);
});

test('dos coches solapados se separan', () => {
  const a = crearCoche('guirre', t, 200, 0), b = crearCoche('guirre', t, 203, 0);
  a.vx = Math.sin(a.rumbo) * 30; a.vz = Math.cos(a.rumbo) * 30;
  assert.ok(chocar(a, b) > 5);
  assert.ok(b.vx ** 2 + b.vz ** 2 > 100);
});

for (const id of Object.keys(CIRCUITOS)) test(`en ${id} una carrera completa termina con todos clasificados y casi sin rozar muros`, () => {
  const c = id === 'isla' ? t : crearTrazado(id), e = crearCarrera(c, { linea: id === 'isla' ? linea : crearTrazada(c), piloto: crearPiloto(.95) });
  let T = 0, muros = 0;
  for (; e.coches.some(q => !q.tiempoFin) && T < 420; T += PASO * 4) {
    e.avanzar(PASO * 4 + 1e-9, {});
    muros += e.sucesos.filter(q => q.tipo === 'muro').length; e.sucesos.length = 0;
  }
  assert.ok(e.coches.every(q => q.tiempoFin > 150 && q.tiempoFin < 400), e.coches.map(q => q.tiempoFin.toFixed(0)).join());
  assert.ok(muros < 24, `muros: ${muros}`);
  assert.deepEqual(e.orden.map(q => q.puesto), [1, 2, 3, 4, 5, 6]);
  assert.equal(new Set(e.coches.map(q => q.nombre)).size, RIVALES.length + 1);
  const tiempos = e.orden.map(q => q.tiempoFin);
  for (let i = 1; i < tiempos.length; i++) assert.ok(tiempos[i] > tiempos[i - 1], 'cada coche tiene su propio tiempo');
});

test('en la parrilla no hay dos coches iguales', () => {
  for (const id of Object.keys(COCHES)) { const l = crearCarrera(t, { linea, modelo: id }).coches.map(c => c.modelo.id); assert.equal(new Set(l).size, l.length, `${id}: ${l}`); }
});
test('en la salida nadie salta de sitio: ruedas rectas, cada uno por su carril y sin choques en cadena', () => {
  for (const id of Object.keys(CIRCUITOS)) for (const quieto of [false, true]) {
    const t = crearTrazado(id), e = crearCarrera(t, { linea: crearTrazada(t) }), d0 = e.coches.map(c => c.d); let choques = 0;
    while (e.estado === 'cuenta') { e.avanzar(PASO, {}); for (const c of e.coches) assert.ok(Math.abs(c.volante) < .05, `${id}: ${c.nombre} gira parado`); }
    for (let T = 0; T < 6; T += PASO) {
      const antes = e.coches.map(c => [c.x, c.z, c.vel]); e.avanzar(PASO, quieto ? {} : { gas: 1 });
      e.coches.forEach((c, k) => {
        const [x, z, v] = antes[k]; assert.ok(Math.hypot(c.x - x, c.z - z) < (Math.max(v, c.vel) + 6) * PASO * 2 + .02, `${id}: ${c.nombre} salta`);
        if (T < 1.5 && !c.esJugador) assert.ok(Math.abs(c.d - d0[k]) < 1.2, `${id}: ${c.nombre} abandona su carril`);
        if (!c.esJugador) assert.ok(Math.abs(Math.atan2(Math.sin(c.rumbo - Math.atan2(t.tx[c.i], t.tz[c.i])), Math.cos(c.rumbo - Math.atan2(t.tx[c.i], t.tz[c.i])))) < .16, `${id}: ${c.nombre} sale torcido`);
      });
      choques += e.sucesos.filter(s => s.tipo === 'choque').length; e.sucesos.length = 0;
    }
    assert.ok(choques <= 3, `${id}: ${choques} choques en la salida`);
  }
});

test('nadie se mueve antes de la salida y el nitro nunca sale de su rango', () => {
  const e = crearCarrera(t, { linea }), x = e.jugador.x;
  while (e.reloj < -.1) e.avanzar(PASO * 4, { gas: 1, nitro: true });
  assert.ok(Math.abs(e.jugador.x - x) < .01);
  largar(e);
  for (let T = 0; T < 12; T += PASO * 4) {
    e.avanzar(PASO * 4, { gas: 1, nitro: true });
    assert.ok(e.jugador.nitro >= 0 && e.jugador.nitro <= 1);
  }
});

test('la bajada empieza en la cumbre y acaba en la meta del puerto', () => {
  const e = crearCarrera(t, { linea, modo: 'derrape', piloto: crearPiloto(.9) });
  assert.ok(Math.abs(e.jugador.s - t.ficha.bajada) < 20);
  let T = 0;
  for (; e.estado !== 'fin' && T < 200; T += PASO * 4) e.avanzar(PASO * 4 + 1e-9, {});
  assert.equal(e.estado, 'fin');
  assert.ok(Math.abs(e.jugador.s - META) < 25);
});

// Conduce como lo haría una persona: tira del freno de mano al entrar y sostiene el ángulo con el volante.
function conducirDerrapando(e, guia, dt) {
  const c = e.jugador, m = { ...decidir(guia, c, e.coches, t, linea, 0, dt), firme: false, nitro: false };
  const k = t.curva[(c.i + Math.round(c.vel * .35 / t.paso)) % t.n];
  if (c.derrapando) {
    const j = (c.i + Math.round((8 + c.vel * .5) / t.paso)) % t.n, x = t.x[j] - t.tz[j] * linea.d[j], z = t.z[j] + t.tx[j] * linea.d[j];
    const falta = Math.atan2(c.vx, c.vz) - Math.atan2(x - c.x, z - c.z), lado = c.ladoDerrape;
    m.giro = lado * Math.max(-1, Math.min(1, .15 + Math.atan2(Math.sin(falta), Math.cos(falta)) * lado * 5)); m.gas = 1; m.freno = 0; m.mano = false;
  } else if (Math.abs(k) > .0075 && c.vel > 18) { m.mano = true; m.giro = Math.sign(k); }
  return m;
}

test('derrapar en las curvas de la bajada suma puntos y recarga nitro', () => {
  const e = crearCarrera(t, { linea, modo: 'derrape' }), guia = crearPiloto(.86), c = e.jugador;
  largar(e); c.nitro = 0;
  let golpes = 0, max = 0;
  for (let T = 0; T < 120 && e.estado === 'carrera'; T += PASO * 4) {
    e.avanzar(PASO * 4 + 1e-9, conducirDerrapando(e, guia, PASO * 4));
    golpes += e.sucesos.filter(s => s.tipo === 'muro' && s.fuerza > 5).length; e.sucesos.length = 0; max = Math.max(max, c.nitro);
  }
  assert.equal(e.estado, 'fin');
  assert.ok(e.derrape.total > 1500, `puntos: ${e.derrape.total}, golpes: ${golpes}`);
  assert.ok(max > .6, `nitro: ${max}`);
});

test('el joystick tiene zona muerta, es simétrico y llega a tope', () => {
  assert.equal(ejeAnalogico(.05), 0); assert.equal(ejeAnalogico(1), 1); assert.equal(ejeAnalogico(-3), -1);
  assert.equal(ejeAnalogico(-.6), -ejeAnalogico(.6)); assert.ok(ejeAnalogico(.5) > .1 && ejeAnalogico(.5) < .5);
});

test('botones táctiles: el turbo acelera y el freno manda', () => {
  assert.deepEqual(mandosTactiles({}), { giro: 0, gas: 0, freno: 0, nitro: false });
  assert.deepEqual(mandosTactiles({ gas: 1 }), { giro: 0, gas: 1, freno: 0, nitro: false });
  assert.deepEqual(mandosTactiles({ nitro: 1, giro: 1 }), { giro: 1, gas: 1, freno: 0, nitro: true });
  assert.deepEqual(mandosTactiles({ gas: 1, nitro: 1, freno: 1 }), { giro: 0, gas: 0, freno: 1, nitro: false });
});

test('el joystick nace bajo el dedo: apoyar el pulgar nunca gira', () => {
  for (const x of [3, 40, 200, 410]) { const p = crearPalanca(x, 300, 60, 844); assert.equal(p.giro, 0); p.mover(x + 2, 302); assert.equal(ejeAnalogico(p.giro), 0); }
  const p = crearPalanca(200, 300, 60, 844); p.mover(260, 300); assert.ok(p.giro > .95); p.mover(140, 300); assert.ok(p.giro < -.95);
});

test('los botones aceptan toques cercanos y eligen siempre el más próximo', () => {
  const B = [{ id: 'gas', x: 760, y: 300, r: 48 }, { id: 'freno', x: 640, y: 330, r: 40 }];
  assert.ok(botonCercano(760, 300, B, null)); assert.equal(botonCercano(720, 300, B, null), botonCercano(760, 300, B, null));
  assert.equal(botonCercano(660, 330, B, null), botonCercano(640, 330, B, null)); assert.ok(!botonCercano(500, 100, B, null));
});

test('los recursos que carga el juego están en el repositorio y tienen créditos', async () => {
  const raiz = new URL('../', import.meta.url), codigo = await readFile(new URL('js/recursos.js', raiz), 'utf8'), creditos = await readFile(new URL('CREDITOS.md', raiz), 'utf8');
  const rutas = [...codigo.matchAll(/'((?:tex|coches|plantas)\/[\w./]+)'/g)].map(m => m[1]), lista = n => codigo.match(new RegExp(n + ' = \\[([^\\]]+)\\]'))[1].match(/\w+/g);
  const pares = [...lista('COMUNES')]; for (const p of ['', 'niebla_', 'malpais_']) for (const k of lista('SUELO')) pares.push(p + k);
  for (const p of pares) rutas.push(`tex/${p}_c.jpg`, `tex/${p}_n.jpg`);
  for (const c of Object.values(CIRCUITOS)) rutas.push(`tex/${AMBIENTES[c.ambiente].cielo}.jpg`, ...['.bin', '_laminas.webp', '_ramas.webp'].map(e => `plantas/${c.paisaje}${e}`));
  for (const id of Object.keys(COCHES)) rutas.push(`coches/${id}.bin`);
  assert.ok(rutas.length > 55); for (const r of rutas) assert.ok((await stat(new URL('recursos/' + r, raiz))).size > 1000, r);
  for (const n of ['Poly Haven', 'CarConcept', 'Three.js', 'Saira', 'pine_tree_01', 'quiver_tree_01', 'boulder_01', 'qwantani_night']) assert.ok(creditos.includes(n), n);
});
