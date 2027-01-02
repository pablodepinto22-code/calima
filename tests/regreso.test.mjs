// Volver a donde estabas al cerrar el juego
import { PASOS } from '../js/camino.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { dondeSalir, revisarSitio, sitioDeCoche } from '../js/regreso.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { sitiosDe } from '../js/lugares.js';
import { nueva, prueba, ZONAS_MAPA } from '../js/conquista.js';

/** Una partida con los primeros pasos dados y todo abierto */
const libre = (...a) => { const e = nueva(...a); e.camino.hechos = PASOS.map(q => q.id); e.liga.copas = 20; e.liga.carreras = 80; return e; };

const T = trazadoPaseo(), P = T.plano, d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
test('lo guardado se revisa: nada raro pasa', () => { for (const s of [null, 3, {}, { x: 1, z: 2 }, { x: NaN, z: 1, rumbo: 0 }, { x: 1e9, z: 1, rumbo: 0 }, { x: '1', z: 2, rumbo: 0 }]) assert.equal(revisarSitio(s), null); assert.deepEqual(revisarSitio({ x: 1, z: 2, rumbo: 3, id: 'flores.1', otro: 1 }), { x: 1, z: 2, rumbo: 3, id: 'flores.1' }); assert.deepEqual(revisarSitio({ x: 1, z: 2, rumbo: 3, id: 8 }), { x: 1, z: 2, rumbo: 3 }); });
test('el coche vuelve a salir donde estaba, mirando hacia el mismo lado', () => {
  const L = sitiosDe(P, libre()); let n = 0; for (const c of P.calles) { if (c.callejon || c.medio || c.largo < 60) continue; const p = P.puntoCalle(c, c.largo / 2), r = Math.atan2(p.tx, p.tz), s = sitioDeCoche(P, { x: p.x, z: p.z, rumbo: r }); if (!s) continue; if (n++ % 9) continue; const y = crearPaseo(T, { sitio: s, sitios: L, trafico: 0 }).jugador; assert.ok(d(y, p) < 12, `${c.id} ${d(y, p).toFixed(1)}`); assert.ok(Math.cos(y.rumbo - r) > .7, `${c.id} rumbo`); } assert.ok(n > 60, String(n));
});
test('no se guarda un callejón, un atajo ni el mar', () => { for (const c of P.calles) if (c.callejon || c.medio) { const p = P.puntoCalle(c, c.largo / 2); const s = sitioDeCoche(P, { ...p, rumbo: 0 }); if (s) { const q = P.calleLejos(p.x, p.z, {}).calle; assert.ok(!q.callejon && !q.medio); } } assert.equal(sitioDeCoche(P, { x: 9e4, z: 9e4, rumbo: 0 }), null); assert.equal(sitioDeCoche(null, { x: 0, z: 0, rumbo: 0 }), null); });
test('sin nada guardado: la última prueba ganada, y si no hay, el taller', () => {
  const e = libre(), L = sitiosDe(P, e), T0 = L.find(s => s.id === 'taller'); assert.ok(d(dondeSalir(null, L, {}), T0) < .1); const [a, b] = L.filter(q => q.clase === 'prueba'); e.hechas[a.id] = 1; e.hechas[b.id] = 1; const M = sitiosDe(P, e), s = M.find(q => q.id === b.id) || M.find(q => q.id === a.id); assert.ok(d(dondeSalir(null, M, e.hechas), s) < .1); assert.deepEqual(dondeSalir({ x: 5, z: 6, rumbo: 0 }, M, e.hechas), { x: 5, z: 6, rumbo: 0 }); for (const k of ['id', 'en']) assert.ok(d(dondeSalir({ x: 5, z: 6, rumbo: 0, [k]: s.id }, M, e.hechas), s) < .1); assert.equal(dondeSalir({ x: 5, z: 6, rumbo: 0, en: 'ya.no' }, M, e.hechas).x, 5);
});
test('se vuelve a la puerta de la carrera que quedó a medias', () => { const e = libre(), L = sitiosDe(P, e), s = L.find(q => q.clase === 'prueba'), g = sitioDeCoche(P, s, s.id); assert.equal(g.id, s.id); assert.ok(prueba(e, g.id).nombre); const y = crearPaseo(T, { sitio: revisarSitio(JSON.parse(JSON.stringify(g))), sitios: L, trafico: 0 }).jugador; assert.ok(d(y, s) < 14); });
