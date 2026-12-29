import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { crearRodaje, cobrarRodaje } from '../js/rodaje.js';
import { nuevaBolsa, revisarBolsa, ganar } from '../js/economia.js';
import { nivelRival } from '../js/conquista.js';
import { crearRitmo, OCIO, ocioso } from '../js/ritmo.js';
import { angulo } from '../js/tapados.js';
import { crearCoche, avanzarCoche, COCHES } from '../js/fisica.js';
import { crearTrazado } from '../js/trazado.js';
import { deSerie, SERIE } from '../js/garaje.js';

const piloto = () => ({ x: 0, z: 0, enSuelo: true, vF: 20, vel: 20, dano: { roto: 0 } });

test('los hitos del rodaje se miden en metros independientemente de los FPS', () => {
  for (const fps of [20, 40, 60, 120]) {
    const c = piloto(), r = crearRodaje(), hitos = [];
    for (let i = 0; i <= 105 * fps; i++) {
      c.z = i * 20 / fps;
      if (r.paso(c, 1 / fps, [])) hitos.push(r.metros);
    }
    assert.deepEqual(hitos, [500, 1000, 2000]);
  }
});

test('el tráfico no interrumpe un rodaje ajeno y no se suman saltos de posición ni marcha atrás', () => {
  const c = piloto(), r = crearRodaje();
  function paso(s = []) { c.z++; r.paso(c, .05, s); }
  paso(); paso([{ tipo: 'muro', coche: piloto() }]);
  assert.equal(r.metros, 1);
  c.vF = -20; paso(); c.vF = 10; paso(); c.vF = 20;
  assert.equal(r.metros, 1);
  paso([{ tipo: 'choque', a: piloto(), b: c }]);
  assert.equal(r.metros, 0);
  paso(); paso([{ tipo: 'rompe', coche: c }]); assert.equal(r.metros, 0);
  paso(); c.z += 200; paso(); assert.equal(r.metros, 0);
});

test('cada coche cobra una sola vez por tramo, también después de recargar una partida', () => {
  const b = nuevaBolsa(); b.coches.push('siroco');
  const saldo = b.dinero;
  for (const i of [1, 2, 1, 2, 3]) ganar(b, cobrarRodaje(b, 'siroco', i));
  assert.equal(b.dinero, saldo + 1050);
  const vuelta = revisarBolsa(JSON.parse(JSON.stringify(b)));
  assert.equal(cobrarRodaje(vuelta, 'siroco', 3), 0);
  assert.equal(cobrarRodaje(vuelta, 'cernicalo', 1), 150);
  delete b.rodaje;
  assert.deepEqual(revisarBolsa(b).rodaje, {});
  assert.deepEqual(revisarBolsa({ rodaje: { intruso: 7, siroco: 42, nacar: -2 } }).rodaje, { siroco: 3 });
});

test('la tropa se queda por detrás de un coche mejorado; tenientes y jefes, a su altura', () => {
  assert.equal(nivelRival(5, 40, .95, 3), 40); assert.equal(nivelRival(5, 40, 1), 40);
  assert.ok(nivelRival(60, 40, .95, 3) <= 56); assert.equal(nivelRival(60, 40, 1), 60);
  for (let i = 41; i <= 100; i++) assert.ok(nivelRival(i, 40, .95, 3) > nivelRival(i - 1, 40, .95, 3));
});

test('si los fotogramas superan 250 ms de forma sostenida se activa el ahorro incluso en Baja', () => {
  const r = crearRitmo({ fijada: true }), acciones = [];
  assert.equal(r.paso(505), null); r.olvidar();
  for (let i = 0; i < 80; i++) acciones.push(r.paso(380));
  assert.ok(acciones.includes('ahorro') && acciones.includes('lento') && !acciones.includes('baja'));
});

test('el contravolante de teclado cruza antes el centro y el mando conserva todo su recorrido', () => {
  const t = crearTrazado('isla'), c = crearCoche('siroco', t, 40, 0);
  c.volante = 1;
  for (let i = 0; i < 6; i++) avanzarCoche(c, { giro: -1 }, 1 / 120, t);
  assert.ok(c.volante < 0);
  for (let i = 0; i < 40; i++) avanzarCoche(c, { directo: true, giro: 1 }, 1 / 120, t);
  assert.ok(c.volante > .99);
});

test('las medidas del Siroco y del Nácar se corresponden con su carrocería y el garaje acepta su acabado', async () => {
  for (const id of ['siroco', 'nacar']) {
    const bytes = await readFile(new URL('../recursos/coches/' + id + '.bin', import.meta.url));
    const m = JSON.parse(bytes.toString('utf8', 4, 4 + bytes.readUInt32LE(0)));
    const f = COCHES[id];
    assert.deepEqual([m.alto, m.medio, m.largo], [f.alto, f.semi, f.largo]);
    assert.ok(Math.abs(m.ejes[0] - m.ejes[1] - f.batalla) < .001);
    for (const [k,v] of Object.entries(SERIE[id])) assert.equal(deSerie(id)[k], v);
  }
});

test('la gráfica medida evita perder imágenes y no se emborrona si frena el procesador', () => {
  const meta = 1000 / 48, corre = (r, f, n) => { const q = []; for (let i = 0; i < n; i++) { const [ms, g] = f(r, i), a = r.paso(ms, g); if (a) q.push(a); } return q; };
  // Al límite, pero todavía sin perder ninguna: baja antes de que se note y ahí se queda
  const a = crearRitmo({ meta, escala: .9 }); corre(a, r => [meta, 26 * r.escala ** 2], 2000); assert.ok(a.escala < .86 && a.escala >= .66 && 26 * a.escala ** 2 < meta * .95, a.escala); assert.equal(a.ahorro, 0);
  const antes = a.escala, vuelve = corre(a, r => [meta, 26 * r.escala ** 2], 6000); assert.ok(vuelve.length <= 1 && Math.abs(a.escala - antes) < .05, 'no anda subiendo y bajando');
  // Gráfica sobrada: sube hasta arriba. Procesador lento: la definición no se toca
  const b = crearRitmo({ meta, escala: .7 }); corre(b, r => [meta, 8 * r.escala ** 2], 2000); assert.equal(b.escala, 1);
  const c = crearRitmo({ meta, escala: .8, fijada: true }); const q = corre(c, () => [meta * 1.25, 6], 3000); assert.equal(c.escala, .8); assert.ok(q.includes('ahorro'));
  // Sin cronómetro, una imagen perdida una y otra vez también cuenta
  const d = crearRitmo({ meta, escala: .66, fijada: true }); corre(d, (r, i) => [i % 18 ? meta : meta * 1.5, 0], 2500); assert.equal(d.ahorro, 1);
  // Antes de emborronar de verdad se quitan efectos
  const e = crearRitmo({ meta, escala: 1 }); let minimo = 1; for (let i = 0; i < 4000 && !e.ahorro; i++) { e.paso(Math.max(meta, 80 * e.escala ** 2), 80 * e.escala ** 2); minimo = Math.min(minimo, e.escala); } assert.equal(e.ahorro, 1); assert.ok(minimo >= .66, minimo);
});

test('el móvil no se calienta por llenar la gráfica: solo se sube si sobra de verdad, y con tope', () => {
  const meta = 1000 / 48, corre = (r, f, n) => { for (let i = 0; i < n; i++) { const [ms, g] = f(r); r.paso(ms, g); } return r; };
  // A dos tercios de su capacidad va bien: ni sube ni baja
  assert.equal(corre(crearRitmo({ meta, escala: .7, techo: .92, ciego: .84 }), () => [meta, meta * .7], 4000).escala, .7);
  // Muy sobrada, llega a su tope y no más; sin poder medirla, a uno más bajo, porque no hay forma de saber si se está ahogando
  assert.equal(corre(crearRitmo({ meta, escala: .7, techo: .92, ciego: .84 }), r => [meta, 6 * r.escala ** 2], 4000).escala, .92);
  assert.equal(corre(crearRitmo({ meta, escala: .7, techo: .92, ciego: .84 }), () => [meta, 0], 9000).escala, .84);
  assert.equal(corre(crearRitmo({ meta, escala: .7, techo: .8, ciego: .84 }), () => [meta, 0], 9000).escala, .8, 'con calor manda el tope del calor');
});

test('aparcado y sin tocar nada se dibuja menos, y al primer toque vuelve', () => {
  const nada = { gas: 0, freno: 0, giro: 0, nitro: false }; let o = 0; for (let i = 0; i < 300; i++) o = ocioso(o, .02, nada, 0); assert.ok(o > OCIO);
  for (const m of [{ ...nada, gas: 1 }, { ...nada, freno: 1 }, { ...nada, giro: -.2 }, { ...nada, nitro: true }]) assert.equal(ocioso(o, .02, m, 0), 0);
  assert.equal(ocioso(o, .02, nada, 3), 0, 'rodando no se ahorra');
});

test('el ángulo rápido de los edificios se equivoca menos de lo que se deja de margen', () => {
  let peor = 0; for (let i = 0; i < 20000; i++) { const a = i * .00031416 - Math.PI + 1e-6, r = 1 + i % 700; peor = Math.max(peor, Math.abs(angulo(Math.sin(a) * r, Math.cos(a) * r) - Math.atan2(Math.sin(a), Math.cos(a)))); }
  assert.ok(peor < .02 * Math.PI * 2 / 1024, peor);
});
