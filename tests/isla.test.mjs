import assert from 'node:assert/strict';
import test from 'node:test';
import { ZONAS_ISLA } from '../js/afueras.js';
import { crearCallejero, dentroDe } from '../js/callejero.js';
import { avanzarCoche, crearCoche } from '../js/fisica.js';
import { monteEn, pisoDibujado } from '../js/monte.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { RUTAS } from '../js/rutas.js';
import { bosquejo, crearTrazado } from '../js/trazado.js';

const plano = crearCallejero(), A = plano.afueras, vias = A.calles.filter(c => !c.tierra), PASO = 1 / 120;

test('la isla es mucho mayor que la ciudad y cada zona tiene carretera', () => {
  const km = l => l.reduce((a, c) => a + c.largo, 0) / 1000; assert.ok(km(A.calles) > 25, `${km(A.calles)} km`); for (const z of Object.keys(ZONAS_ISLA)) assert.ok(A.calles.some(c => c.zona === z), z);
  const W = plano.mundo, de = plano.ciudades.reduce((a, { limites: L }) => a + (L.X1 - L.X0) * (L.Z1 - L.Z0), 0); assert.equal(plano.ciudades.length, 6); assert.ok((W.X1 - W.X0) * (W.Z1 - W.Z0) > 4 * de);
});
test('las carreteras no se cruzan fuera de los nudos ni se meten en el mar', () => {
  const S = []; A.calles.forEach((c, k) => { for (let i = 0; i < c.P.length - 1; i++) S.push([c, i, ...c.P[i], ...c.P[i + 1], k]); });
  const reja = new Map(); for (const s of S) { const k = Math.floor(s[2] / 20) + ',' + Math.floor(s[3] / 20); if (!reja.has(k)) reja.set(k, []); reja.get(k).push(s); }
  const lado = (a, b, c, d, e, f) => Math.sign((c - a) * (f - b) - (d - b) * (e - a)); for (const s of S) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of reja.get(Math.floor(s[2] / 20) + i + ',' + (Math.floor(s[3] / 20) + j)) || []) if (o[6] > s[6] && lado(s[2], s[3], s[4], s[5], o[2], o[3]) * lado(s[2], s[3], s[4], s[5], o[4], o[5]) < 0 && lado(o[2], o[3], o[4], o[5], s[2], s[3]) * lado(o[2], o[3], o[4], o[5], s[4], s[5]) < 0) { const cerca = [...A.nudos.values()].some(p => Math.hypot(p[0] - s[2], p[1] - s[3]) < 34); assert.ok(cerca, `${s[0].id} cruza ${o[0].id} en ${s[2] | 0},${s[3] | 0}`); }
  for (const c of A.calles) for (const [x, z] of c.P) { assert.notEqual(plano.en(x, z), 0, `${c.id} en el agua`); assert.ok(plano.altura(x, z) > 2, `${c.id} a ras de mar`); }
});
test('ninguna carretera es un muro: cuestas y curvas que se pueden conducir', () => {
  for (const c of vias) { let peor = 0; for (let s = 12; s < c.largo - 12; s += 4) { const p = plano.puntoCalle(c, s - 5), q = plano.puntoCalle(c, s + 5); peor = Math.max(peor, Math.abs(plano.altura(q.x, q.z) - plano.altura(p.x, p.z)) / 10); } assert.ok(peor < .19, `${c.id}: ${peor.toFixed(3)}`); }
});
test('se puede ir por carretera de la ciudad a cualquier zona y volver', () => {
  for (const [id, p] of A.nudos) if (id.startsWith('a-')) { const q = plano.camino(0, 0, p[0], p[1]); assert.ok(q.length > 1, id); assert.ok(Math.hypot(q.at(-1)[0] - p[0], q.at(-1)[1] - p[1]) < 30, id); }
});
test('las rutas de la isla pasan por fuera de la ciudad y el dibujo del mapa mide lo mismo que el circuito', () => {
  const R = Object.keys(RUTAS).filter(k => RUTAS[k].isla); assert.ok(R.length >= 10); for (const id of R) { const b = bosquejo(id); let fuera = 0; for (let i = 0; i < b.n; i++) if (!plano.enCiudad(b.x[i], b.z[i])) fuera++; assert.ok(fuera / b.n > .3, `${id}: ${fuera / b.n}`); } for (const id of ['cristal', 'playa']) assert.ok(Math.abs(bosquejo(id).largo - crearTrazado(id).largo) < 2, id);
});
test('por el campo se corre menos que por el asfalto, pero se puede', () => {
  const t = trazadoPaseo(), punta = (x, z, g) => { const c = crearCoche('guirre', t, 0, 0); Object.assign(c, { x, z, y: plano.altura(x, z), rumbo: g }); for (let T = 0; T < 7; T += PASO) avanzarCoche(c, { gas: 1 }, PASO, t); return [c.vel, c.campo]; };
  const c = A.calles.find(o => o.via === 'pista'), p = plano.puntoCalle(c, 60), q = plano.puntoCalle(c, 60, 32), [a] = punta(p.x, p.z, p.rumbo), [b, campo] = punta(q.x, q.z, q.rumbo); assert.ok(campo > .8, `campo ${campo}`); assert.ok(b < a * .85 && b > 15, `${a} y ${b}`);
});
test('quien cae al mar vuelve a la carretera más cercana, también lejos de la ciudad', () => {
  const t = trazadoPaseo(), e = crearPaseo(t, { modelo: 'guirre', trafico: 0 }), c = e.jugador; for (const [x, z] of [[-2600, -400], [300, -2620], [2600, -1500]]) { Object.assign(c, { x, z, y: -3 }); for (let T = 0; T < 3; T += .1) e.avanzar(.1, {}); assert.ok([1, 4, 5].includes(plano.en(c.x, c.z)), `${x},${z} → ${c.x | 0},${c.z | 0} (${plano.en(c.x, c.z)})`); }
});
test('hay tráfico en la carretera, y no se queda parado', () => {
  const t = trazadoPaseo(), c = A.calles.find(o => o.via === 'circ' && o.largo > 300), p = plano.puntoCalle(c, 150, 5), e = crearPaseo(t, { modelo: 'guirre', trafico: 5, semilla: 4, sitio: { x: p.x, z: p.z, rumbo: p.rumbo } }); let vel = 0, n = 0; for (let T = 0; T < 14; T += .1) { e.avanzar(.1, { gas: .45 }); e.sucesos.length = 0; for (const o of e.coches) if (o !== e.jugador && T > 5) { vel += o.vel; n++; } } assert.ok(n > 0); assert.ok(vel / n > 5, `media ${(vel / n).toFixed(1)}`);
});
const enViaducto = (x, z) => Math.abs(x - 700) < 60 && Math.abs(z + 480) < 40;
test('del viaducto no se cae nadie, ni a mucha velocidad', () => {
  const t = crearTrazado(Object.keys(RUTAS).find(k => { const b = bosquejo(k); return RUTAS[k].isla && b.x.some((x, i) => enViaducto(x, b.z[i])); })); let pasa = 0; for (let i = 0; i < t.n; i += Math.round(9 / t.paso)) if (enViaducto(t.x[i], t.z[i]) && ++pasa) for (const l of [-1, 1]) for (const g of [.4, 1.3]) { const c = crearCoche('malpais', t, i * t.paso, 0); c.rumbo += -l * g; c.vx = Math.sin(c.rumbo) * 45; c.vz = Math.cos(c.rumbo) * 45; for (let T = 0; T < 2.5; T += PASO) avanzarCoche(c, { gas: 1 }, PASO, t); let m = 1e9; for (let k = 0; k < t.n; k += 2) m = Math.min(m, Math.hypot(t.x[k] - c.x, t.z[k] - c.z)); assert.ok(m < 17, `sale a ${m.toFixed(0)} m desde ${t.x[i] | 0},${t.z[i] | 0}`); }
  assert.ok(pasa > 3, 'ninguna ruta pasa por el viaducto');
});

test('el suelo que se dibuja junto a la carretera es el que se pisa, y el monte no asoma en el asfalto', () => {
  const D = []; for (const c of vias) for (let s = c.corte[0] + 3; s < c.largo - c.corte[1] - 3; s += 9) {
    for (const f of [-.96, 0, .96]) { const p = plano.puntoCalle(c, s, f * c.w / 2); if (A.enPuente(c, [p.x, p.z])) continue; const m = monteEn(plano, p.x, p.z, 0); assert.ok(!(m > plano.altura(p.x, p.z) - .2), `${c.id}: monte en la calzada a ${s | 0} m`); }
    for (const l of [-1, 1]) for (const e of [9.5, 11, 12.5]) { const p = plano.puntoCalle(c, s, l * (c.w / 2 + e)), o = A.orilla(p.x, p.z); if (plano.en(p.x, p.z) === 4 && Math.abs(o - e) < 1.5) D.push(plano.altura(p.x, p.z) - pisoDibujado(plano, p.x, p.z, o)); }
  }
  D.sort((a, b) => a - b); const q = f => D[Math.floor(D.length * f)]; assert.ok(D.length > 5000, `${D.length} puntos`); assert.ok(Math.abs(q(.5)) < .05, `mediana ${q(.5)}`); assert.ok(q(.05) > -.4 && q(.95) < .3, `del 5 al 95 %: ${q(.05)} a ${q(.95)}`); // con la zanja de antes, la mitad pasaba de medio metro
});
test('ninguna acera tapa una carretera ni deja una aguja en medio de un cruce', () => {
  const C = plano; let malos = 0, agujas = 0;
  for (const c of C.calles) if (c.fuera && !c.tierra) for (let s = 0; s <= c.largo; s += 4) for (const f of [-.8, 0, .8]) { const p = C.puntoCalle(c, s, f * c.w / 2); if (C.manzanas.some(m => Math.hypot(p.x - m.x, p.z - m.z) < m.R && dentroDe(m.P, p.x, p.z))) malos++; }
  // Desde cada vértice, el borde a tres metros a un lado y al otro
  const a3 = (P, i, s) => { let d = 3, a = P[i], k = i; for (;;) { k = (k + s + P.length) % P.length; const b = P[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l >= d) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; a = b; } };
  for (const { P } of C.manzanas) if (P.some((p, i) => { const a = a3(P, i, -1), b = a3(P, i, 1); return Math.hypot(a[0] - b[0], a[1] - b[1]) < 2; })) agujas++; // menos de cuarenta grados
  assert.equal(malos, 0); assert.equal(agujas, 0);
});
