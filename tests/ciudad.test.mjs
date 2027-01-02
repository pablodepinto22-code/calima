import { PASOS } from '../js/camino.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { crearCallejero } from '../js/callejero.js';
import { crearCarrera } from '../js/carrera.js';
import { CIRCUITOS } from '../js/circuitos.js';
import { avanzarCoche, COCHES, crearCoche } from '../js/fisica.js';
import { nueva } from '../js/conquista.js';
import { sitiosDe } from '../js/lugares.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { crearPiloto } from '../js/piloto.js';
import { RUTAS } from '../js/rutas.js';
import { crearTrazada, crearTrazado, ZONAS } from '../js/trazado.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const plano = crearCallejero(), hecho = {}, ruta = id => hecho[id] ||= (() => { const t = crearTrazado(id); return { t, linea: crearTrazada(t) }; })();
// Curvas de verdad: tramos seguidos que giran más de 25 grados
const curvas = t => { let n = 0, giro = 0; for (let i = 0; i < t.n; i++) { const j = (i + 1) % t.n, g = Math.atan2(t.tx[i] * t.tz[j] - t.tz[i] * t.tx[j], t.tx[i] * t.tx[j] + t.tz[i] * t.tz[j]), k = g / t.paso; if (Math.abs(k) > .008 && Math.sign(g) === Math.sign(giro || g)) giro += g; else { if (Math.abs(giro) > .43) n++; giro = 0; } } return n; };

test('las rutas de la ciudad van siempre por la calle, sin cruzar casas, y tienen curvas', () => {
  assert.ok(Object.keys(RUTAS).length >= 12);
  for (const id of Object.keys(RUTAS)) {
    const { t } = ruta(id); assert.ok(t.largo > 1200, `${id}: ${t.largo}`); assert.ok(curvas(t) >= (id === 'anillo' ? 2 : id === 'ovalo' ? 3 : 6), `${id}: ${curvas(t)} curvas`); // la autopista y el óvalo son para correr
    for (let i = 0; i < t.n; i += 2) assert.ok(plano.en(t.x[i], t.z[i]), `${id} se sale en ${i * t.paso | 0} m`);
  }
});
// En la 0.8 eran 13, 0, 19, 10, 5 y 10
test('los seis circuitos primeros tienen más curvas que antes', () => { for (const [id, min] of [['isla', 16], ['lava', 8], ['niebla', 20], ['noche', 16], ['torres', 10], ['riscos', 12]]) { assert.ok(CIRCUITOS[id]); const n = curvas(ruta(id).t); assert.ok(n >= min, `${id}: ${n}`); } });
test('desde cualquier cruce se llega a cualquier otro', () => {
  const N = [...plano.nodos.values()].filter((n, i) => i % 7 === 0); for (const a of N.slice(0, 6)) for (const b of N) { if (a === b) continue; const P = plano.camino(a.x, a.z, b.x, b.z); assert.ok(P.length > 1); const f = P.at(-1); assert.ok(Math.hypot(f[0] - b.x, f[1] - b.z) < 30, `${a.id} → ${b.id}`); }
});
test('las casas paran al coche y no lo tragan', () => {
  const t = trazadoPaseo(); let n = 0;
  for (const E of plano.edificios.filter((_, i) => i % 9 === 0).slice(0, 14)) {
    const c = crearCoche('guirre', t, 0, 0), q = plano.calleEn(E.x, E.z, {}); if (!q) continue; const dx = E.x - q.x, dz = E.z - q.z; Object.assign(c, { x: q.x, z: q.z, y: plano.altura(q.x, q.z), rumbo: Math.atan2(dx, dz) }); c.vx = Math.sin(c.rumbo) * 25; c.vz = Math.cos(c.rumbo) * 25;
    for (let k = 0; k < 360; k++) { avanzarCoche(c, { gas: 1 }, 1 / 120, t, false); assert.ok(Number.isFinite(c.x + c.z + c.y)); } const ox = c.x - E.x, oz = c.z - E.z, lx = Math.abs(ox * E.c - oz * E.s), lz = Math.abs(ox * E.s + oz * E.c); assert.ok(lx > E.hx - .4 || lz > E.hz - .4, `dentro de un edificio en ${E.x | 0},${E.z | 0}`); n++;
  }
  assert.ok(n > 8);
});
test('todas las rutas se corren enteras sin atascos', () => {
  for (const id of ['cristal', 'flores', 'muelle', 'mirador']) { const { t, linea } = ruta(id), e = crearCarrera(t, { linea, vueltas: 1, modelo: 'guirre', piloto: crearPiloto(.95) }); let T = 0, muros = 0; for (; e.estado !== 'fin' && T < 190; T += .1) { e.avanzar(.1, {}); muros += e.sucesos.filter(s => s.tipo === 'muro' && s.coche === e.jugador && s.fuerza > 5).length; e.sucesos.length = 0; } assert.equal(e.estado, 'fin', id); assert.ok(muros < 6, `${id}: ${muros} golpes`); }
});
test('no hay niveles que elegir: quien va peor de lo que quiere aprieta, y quien va muy por delante levanta', () => {
  const { t, linea } = ruta('cristal'), e = crearCarrera(t, { linea, vueltas: 2, modelo: 'guirre' }), y = e.jugador; while (e.estado === 'cuenta') e.avanzar(.1, {}); const L = e.pilotos.filter(p => p), motores = e.coches.map(c => c.modelo.potencia), pasa = s => { for (let T = 0; T < s; T += .1) e.avanzar(.1, {}); };
  y.recorrido += 300; pasa(1.5); assert.ok(Math.max(...L.map(p => p.empeno)) > .9, 'nadie aprieta'); y.recorrido -= 900; pasa(3); assert.ok(L.every(p => p.empeno < 0), 'nadie levanta'); assert.deepEqual(e.coches.map(c => c.modelo.potencia), motores, 'solo cambia cómo conduce');
});
test('al pasear hay tráfico que circula, y el guiado lleva hasta la siguiente carrera', () => {
  const t = trazadoPaseo(), D = plano.nodos.values().next().value, s = sitiosDe(plano, libre()).find(q => q.gesto === 'parrilla'), e = crearPaseo(t, { sitios: [s] }), y = e.jugador, x0 = y.x, z0 = y.z; e.ir(s); let choques = 0, movido = 0; const antes = e.coches.map(c => [c.x, c.z]);
  for (let T = 0; T < 25; T += .1) { e.avanzar(.1, {}); choques += e.sucesos.filter(q => q.tipo === 'agua' || q.tipo === 'choque').length; e.sucesos.length = 0; } e.coches.forEach((c, i) => { if (c !== y && Math.hypot(c.x - antes[i][0], c.z - antes[i][1]) > 30) movido++; });
  assert.ok(Math.hypot(y.x - x0, y.z - z0) < 1, 'nadie empuja al jugador parado'); assert.ok(movido >= 3, `${movido} coches en marcha`); assert.ok(choques < 3); assert.ok(e.guia.length > 1 && e.falta > 0); Object.assign(y, { x: s.x, z: s.z, rumbo: s.rumbo, vx: 0, vz: 0 }); let entra = null; for (let i = 0; i < 40 && !entra; i++) { e.avanzar(.1, { gas: 1, freno: 1 }); entra = e.sucesos.find(q => q.tipo === 'entra'); } assert.equal(e.trato.sitio, s);
});
test('en ningún sitio quedan vallas: ni quitamiedos ni cercas', async () => {
  const { crearDestrozos } = await import('../js/destruccion.js'); for (const id of ['isla', 'niebla']) { const { t, linea } = ruta(id), D = crearDestrozos(t, linea); assert.ok(!JSON.stringify(D.objetos?.map(o => o.tipo) ?? []).includes('valla'), id); } assert.ok(ZONAS.length);
});
test('cada barrio corre por lo suyo: dos rutas de la ciudad de una misma ciudad comparten como mucho seis de cada diez tramos', () => {
  const E = {}; for (const [k, R] of Object.entries(RUTAS)) if (!R.isla) { const S = E[k] = new Set(), L = R.esquinas; L.forEach((p, i) => { const q = L[(i + 1) % L.length], n = Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])), a = Math.sign(q[0] - p[0]), b = Math.sign(q[1] - p[1]); for (let s = 0; s < n; s++) S.add([[p[0] + a * s, p[1] + b * s], [p[0] + a * (s + 1), p[1] + b * (s + 1)]].map(q => R.ciudad + q).sort().join('|')); }); }
  const K = Object.keys(E); assert.ok(K.length >= 16); for (const a of K) for (const b of K) if (a < b) { let n = 0; for (const e of E[a]) if (E[b].has(e)) n++; assert.ok(n / Math.min(E[a].size, E[b].size) < .6, `${a} y ${b} comparten ${n} tramos`); }
});
