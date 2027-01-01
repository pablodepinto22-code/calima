// Fallos que ya pasaron una vez: que no vuelvan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AMBIENTES, mezclar } from '../js/ambientes.js';
import { crearTrato } from '../js/lugares.js';
import { crearTrazado, crearTrazada } from '../js/trazado.js';
import { crearCarrera } from '../js/carrera.js';
import { nueva, prueba } from '../js/conquista.js';
import { crearPiloto, decidir } from '../js/piloto.js';

test('si una prueba es con lluvia, también llueve y moja fuera del centro', () => {
  const m = mezclar(AMBIENTES.lluvia, AMBIENTES.sierra, 1, {});
  assert.equal(m.lluvia, AMBIENTES.lluvia.lluvia); assert.equal(m.mojado, AMBIENTES.lluvia.mojado);
  assert.equal(mezclar(AMBIENTES.noche, AMBIENTES.sierra, 1, {}).lluvia, 0);
});

test('un sitio elegido en el mapa vale aunque ya estés en la puerta', () => {
  const s = { id: 'taller', gesto: 'foso', x: 0, z: 0, rumbo: 0, ancho: 6 }, c = { x: 0, z: 1, vel: 0, rumbo: 0 }, T = crearTrato(), espera = () => { for (let k = 0; k < 120; k++) { const q = T.paso(1 / 60, c, [s], s, {}); if (q) return q; } return null; };
  T.olvidar(c, [s]); assert.equal(espera(), null, 'al salir no se vuelve a entrar solo');
  T.recordar('taller'); assert.equal(espera(), s);
});

test('dentro de un atajo, un rival no gira hacia el siguiente', () => {
  const P = prueba(nueva(5), 'campanario.1'), t = crearTrazado(P.circuito), linea = crearTrazada(t), C = crearCarrera(t, { modo: P.modo, linea, modelo: 'cernicalo', elenco: P.elenco.map(q => ({ ...q, coche: 'cernicalo', mejoras: {}, arrojo: 1 })), vueltas: P.vueltas, desde: P.desde, holgura: P.holgura }), yo = C.jugador, pil = crearPiloto(.93, 0, .4), quieto = new Map(); let dentro = 0;
  for (const p of C.pilotos) if (p) p.siempre = true;
  for (let k = 0; k < 60 * 55 && C.estado !== 'fin'; k++) {
    C.avanzar(1 / 60, C.estado === 'cuenta' ? { gas: 1 } : decidir(pil, yo, C.coches, t, linea, 0, 1 / 60)); C.sucesos.length = 0; if (C.estado !== 'carrera') continue;
    for (const c of C.coches) { if (c === yo || !c.via) { quieto.delete(c); continue; } dentro++; const q = c.vel < 1.5 ? (quieto.get(c) || 0) + 1 / 60 : 0; quieto.set(c, q); assert.ok(q < 1, `${c.nombre} se queda clavado en ${c.via.nombre}`); }
  }
  assert.ok(dentro > 60, 'algún rival coge un atajo');
});

test('quien habla en una escena está en ella: Vargas y Polvo en la Gran Final', async () => {
  const { readFileSync } = await import('node:fs'), txt = readFileSync(new URL('../js/principal.js', import.meta.url), 'utf8'), { ESCENAS } = await import('../js/historia.js');
  const quienes = ESCENAS['vuelta:gana'].lineas.map(l => l[0]);
  assert.ok(quienes.includes('vargas') && quienes.includes('polvo'));
  assert.match(txt, /async function enPie/);
});
