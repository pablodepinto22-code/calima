import { PASOS } from '../js/camino.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { crearCallejero } from '../js/callejero.js';
import { crearCarrera } from '../js/carrera.js';
import { nueva, prueba, tablaRanking } from '../js/conquista.js';
import { avanzarCoche, crearCoche, recolocar } from '../js/fisica.js';
import { sitiosDe } from '../js/lugares.js';
import { CAMPEONATO } from '../js/liga.js';
import { trazadoPaseo } from '../js/paseo.js';
import { crearPiloto } from '../js/piloto.js';
import { ruta, RUTAS } from '../js/rutas.js';
import { crearTrazada, crearTrazado } from '../js/trazado.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const plano = crearCallejero(), V = plano.autodromo.verja, SUYAS = Object.keys(RUTAS).filter(id => RUTAS[id].barrio === 'circuito'), hecho = {}, traza = id => hecho[id] ||= crearTrazado(id);
test('Ciudad Circuito tiene seis circuitos detrás de la verja, sin atajos y todos distintos', () => {
  assert.equal(SUYAS.length, 6); for (const id of SUYAS) { const t = traza(id); assert.equal(t.atajos.length, 0, id); for (let i = 0; i < t.n; i += 3) assert.ok(t.x[i] > V.x + 10, `${id} sale de Ciudad Circuito`); }
  const pisa = (a, b) => { let n = 0; for (let i = 0; i < a.n; i += 4) { let c = false; for (let k = 0; k < b.n && !c; k += 4) c = Math.hypot(a.x[i] - b.x[k], a.z[i] - b.z[k]) < 9; n += c; } return n / Math.ceil(a.n / 4); }; for (const a of SUYAS) for (const b of SUYAS) if (a < b) assert.ok(Math.min(pisa(traza(a), traza(b)), pisa(traza(b), traza(a))) < .72, `${a} y ${b} se parecen demasiado`);
});
test('las diez carreras del campeonato se corren en Ciudad Circuito', () => {
  const alli = id => assert.equal(ruta(id).barrio, 'circuito', id), e = libre();
  assert.equal(CAMPEONATO.length, 10);
  for (const q of CAMPEONATO) alli(q.circuito);
  assert.ok(new Set(CAMPEONATO.map(q => q.circuito.replace('_r', ''))).size >= 6);
  assert.ok(sitiosDe(plano, e).every(s => s.x < V.x));
  e.liga.copa = { cat: 'camp', banda: null, pilotos: ['tu', ...tablaRanking(e).filter(f => !f.esJugador).slice(0, 9).map(f => f.id)], carreras: [] }; e.liga.v++;
  const C = sitiosDe(plano, e).filter(s => s.copa); assert.equal(C.length, 1); assert.ok(C[0].x > V.x, 'la carrera que toca está detrás de la verja'); alli(prueba(e, C[0].id).circuito);
});
test('la verja cierra el paso hasta entrar en el campeonato', () => {
  const t = trazadoPaseo(), lanzar = (lado, v, desvio) => { const c = crearCoche('malpais', t, 0, 0); const x = V.x - V.tx * 60 - V.tz * lado, z = V.z - V.tz * 60 + V.tx * lado; recolocar(c, t, 0, 0); Object.assign(c, { x, z, xa: x, za: z, rumbo: Math.atan2(V.tx, V.tz) + desvio }); c.y = plano.altura(x, z); c.vx = Math.sin(c.rumbo) * v; c.vz = Math.cos(c.rumbo) * v; let lejos = -99; for (let T = 0; T < 5; T += 1 / 60) { avanzarCoche(c, { gas: 1 }, 1 / 60, t); if (c.caido) break; /* del agua se sale en el dique */ lejos = Math.max(lejos, (c.x - V.x) * V.tx + (c.z - V.z) * V.tz); } return lejos; };
  try {
    t.plano.autodromo.verja.abrir(false); for (const v of [10, 40, 85]) for (const l of [-14, -5, 0, 5, 14]) for (const g of [-.3, 0, .3]) { const q = lanzar(l, v, g); assert.ok(q < 1, `a ${v} m/s desde ${l}, girado ${g}: pasa ${q.toFixed(1)} m`); }
    t.plano.autodromo.verja.abrir(true); assert.ok(lanzar(0, 30, 0) > 40, 'abierta, se pasa');
  } finally { t.plano.autodromo.verja.abrir(false); }
});
test('los rivales acaban la vuelta en los seis circuitos', () => {
  for (const id of SUYAS) { const t = traza(id), e = crearCarrera(t, { linea: crearTrazada(t), modo: 'crono', vueltas: 1, modelo: 'alisio', piloto: crearPiloto(.95) }); for (let T = 0; T < 260 && e.estado !== 'fin'; T += 1 / 30) { e.avanzar(1 / 30, {}); e.sucesos.length = 0; } assert.equal(e.estado, 'fin', id); assert.ok(e.jugador.dano.total < .35, `${id}: ${e.jugador.dano.total}`); }
});
