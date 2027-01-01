// Lo que se hace en la calle entre carreras: desafíos, encargos y misiones de la banda.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { nueva, resolver, prueba, revisar } from '../js/conquista.js';
import { ficharPiloto, revisarBanda } from '../js/banda.js';
import { colocarDesafios, crearDesafios, cuantas, DESAFIO, DESAFIOS, estrellas, HITOS_ESTRELLAS, registrar, TOPE_ESTRELLAS } from '../js/desafios.js';
import { crearEncargos, tablon, TOQUES, trabajo } from '../js/encargos.js';
import { acierto, avanzarMisiones, fuera, mandar, MISIONES, pega } from '../js/misiones.js';
import { sumarRespeto, sueldo } from '../js/calle.js';
import { CORREDORES, estadoAscenso } from '../js/ranking.js';
import { sitiosDe } from '../js/lugares.js';
import { CONDUCE } from '../js/jefes.js';
import { crearPaseo, trazadoPaseo } from '../js/paseo.js';
import { nuevosMandos, perseguir } from '../js/perseguir.js';

/** Una partida con la historia acabada: la isla abierta, con el Ranking entero */
const libre = (...a) => { const e = nueva(...a); e.camino.libre = true; return e; };

const T = trazadoPaseo(), P = T.plano, h = Math.hypot;

test('los desafíos están en la calle, separados y con marcas que van a más', () => {
  const L = colocarDesafios(P); assert.equal(L.length, 42); assert.equal(TOPE_ESTRELLAS, 126);
  for (const s of L) {
    assert.ok([1, 5].includes(P.en(s.x, s.z)), s.id); assert.ok(!s.D.meta || h(s.x - s.fin.x, s.z - s.fin.z) > 250, s.id);
    const [a, b, c] = s.D.marcas; assert.ok(['esprint', 'frenada'].includes(s.D.clase) ? a > b && b > c : a < b && b < c, s.id);
    for (const o of L) assert.ok(o === s || h(s.x - o.x, s.z - o.z) > 60, `${s.id} ${o.id}`);
  }
  for (const s of sitiosDe(P, libre())) for (const o of L) if (s.clase === 'prueba') assert.ok(h(s.x - o.x, s.z - o.z) > 30, `${s.id} ${o.id}`);
});
test('las estrellas se pagan una vez y juntarlas da vales y contratos', () => {
  const e = libre(), D = DESAFIO.radar1, d0 = e.bolsa.dinero; assert.equal(cuantas(D, D.marcas[0] - 1), 0); let r = registrar(e, 'radar1', D.marcas[1]); assert.equal(r.n, 2); assert.equal(e.bolsa.dinero, d0 + 750);
  r = registrar(e, 'radar1', D.marcas[1]); assert.equal(r.dinero, 0); assert.ok(!r.mejora); r = registrar(e, 'esprint1', DESAFIO.esprint1.marcas[2]); assert.equal(r.n, 3);
  for (const q of DESAFIOS) registrar(e, q.id, ['esprint', 'frenada'].includes(q.clase) ? 1 : 9999); assert.equal(estrellas(e), TOPE_ESTRELLAS);
  assert.equal(e.banda.vales, HITOS_ESTRELLAS.reduce((n, q) => n + (q.vales || 0), 0)); assert.equal(e.banda.contratos, HITOS_ESTRELLAS.reduce((n, q) => n + (q.contratos || 0), 0));
  const g = revisar(JSON.parse(JSON.stringify(e))); assert.deepEqual(g.calle, e.calle); assert.equal(estrellas(revisar({ v: 4 })), 0); assert.equal(estrellas(revisar({ v: 4, calle: { estrellas: { radar1: 99, otro: 3 }, tablon: 'x' } })), 3);
});
test('la calle da Respeto, pero no abre la puerta de la siguiente división', () => { const e = libre(); e.respeto = 400; for (let i = 0; i < 90; i++) sumarRespeto(e, 30); const A = estadoAscenso(e); assert.ok(A.ok || e.respeto <= A.techo, `${e.respeto} ${A.techo}`); assert.ok(sumarRespeto(e, 0) === 0 && sueldo(e) >= 500); });

/** Una calle de verdad con quien conduce solo hasta el destino */
function calle(e, x, z, modelo = 'guirre') {
  const q = P.calleLejos(x, z, {}), L = sitiosDe(P, e), C = crearPaseo(T, { modelo, sitio: { x: q.x, z: q.z, rumbo: Math.atan2(q.tx, q.tz) }, sitios: L, desafios: colocarDesafios(P), trafico: 2 }), avisos = [], g = { mandos: nuevosMandos() };
  const J = { carrera: C, e, plano: P, traer: async (quien, papel, m) => C.aparecer(CONDUCE[quien], papel, m), poner: async (quien, donde) => C.traer(CONDUCE[quien], donde), irse: c => C.echar(c), papel: C.encargar, decir() {}, avisar: t => avisos.push(t), contar() {}, rumbo: s => C.ir(s), destino: () => C.destino, alCambiar() {}, fallo: q => { throw q; } };
  return { C, J, avisos, g, paso(meta, tope, o = {}) { const M = { ...perseguir(P, g, C.jugador, meta, 1 / 60, { tope, ...o }) }; C.avanzar(1 / 60, M); return C.sucesos.splice(0); } };
}
test('un radar cuenta al pasar por debajo', () => {
  const e = libre(), s = colocarDesafios(P).find(q => q.id === 'radar8'), K = calle(e, s.x - Math.sin(s.rumbo) * 300, s.z - Math.cos(s.rumbo) * 300), D = crearDesafios({ ...K.J, e, lista: colocarDesafios(P) }), c = K.C.jugador, fin = { x: s.x + Math.sin(s.rumbo) * 120, z: s.z + Math.cos(s.rumbo) * 120 };
  for (let i = 0; i < 60 * 40 && !K.avisos.length; i++) { K.paso(fin, 60); D.paso(1 / 60, c, true); } assert.match(K.avisos[0] || '', /km\/h/); assert.ok(e.calle.mejor.radar8 > 60);
});
test('un esprint empieza al cruzar el arco y se mide hasta la meta', () => {
  const e = libre(), s = colocarDesafios(P).find(q => q.id === 'esprint5'), K = calle(e, s.x - Math.sin(s.rumbo) * 60, s.z - Math.cos(s.rumbo) * 60), D = crearDesafios({ ...K.J, e, lista: colocarDesafios(P) }), c = K.C.jugador; let hubo = false;
  for (let i = 0; i < 60 * 80 && !K.avisos.length; i++) { K.paso(s.fin, 60); D.paso(1 / 60, c, true); hubo ||= D.ocupado; if (D.ocupado) assert.ok(D.letrero(c).titulo); } assert.ok(hubo); assert.match(K.avisos[0] || '', / s [★☆]{3}/); assert.ok(!D.ocupado && e.calle.mejor.esprint5 > 15);
});
test('el tablón tiene un encargo de cada, siempre los mismos hasta cumplirlos', () => {
  const e = libre(), L = tablon(e); assert.deepEqual(L, tablon(e)); assert.deepEqual(L.map(w => w.clase), ['entrega', 'fuga', 'caza']); for (let n = 0; n < 200; n++) { e.calle.tablon = [n, n, n]; for (const w of tablon(e)) { assert.ok(w.de !== w.a && w.paga > 100, JSON.stringify(w)); if (w.quien) assert.ok(CONDUCE[w.quien]); for (const q of w.detras) assert.ok(CONDUCE[q]); } }
});
/** Hace un encargo entero. Devuelve lo que se ha avisado */
async function hacer(i, n, tope, modelo) {
  const e = libre(); e.pruebas = 3; e.calle.tablon[i] = n; const W = trabajo(e, i), K0 = sitiosDe(P, e).find(s => s.id === W.de), K = calle(e, K0.x + 70, K0.z + 70, modelo), F = crearEncargos(K.J), c = K.C.jugador; assert.ok(F.empezar(W)); assert.ok(!F.empezar(W));
  for (let k = 0; k < 60 * 240 && F.activo; k++) { const A = F.activo, presa = A.fase === 'corre' && A.presa; F.paso(1 / 60, K.paso(presa || K.C.destino, tope, presa ? { embiste: true, agarre: 15 } : {})); if (F.activo) F.letrero(); if (k % 20 === 0) await null; }
  assert.ok(!F.activo, 'no acaba'); return { e, W, c, avisos: K.avisos };
}
test('una entrega se recoge, se lleva y se cobra', async () => { let bien = 0; for (const n of [0, 1, 2]) { const { e, avisos } = await hacer(0, n, 24, 'guirre'); if (e.calle.encargos) { bien++; assert.equal(e.calle.tablon[0], n + 1); assert.match(avisos.at(-1), /^Entrega/); assert.ok(e.bolsa.dinero > 600); } } assert.ok(bien >= 2, `${bien} de 3`); });
test('en una fuga salen a por ti y se puede llegar', async () => { let bien = 0; for (const n of [0, 1, 2]) bien += (await hacer(1, n, 30, 'guirre')).e.calle.encargos; assert.ok(bien >= 2, `${bien} de 3`); });
test('a quien se escapa se le puede parar', async () => { let bien = 0; for (const n of [0, 1, 2, 3]) bien += (await hacer(2, n, 60, 'guirre')).e.calle.encargos; assert.ok(bien >= 2, `${bien} de 4`); assert.equal(TOQUES, 3); });

test('tu banda sale de misión, vuelve tras unas carreras y se guarda', () => {
  const e = libre(), L = CORREDORES.filter(c => c.piso < 4 && !c.esVargas).slice(-4).map(c => c.id); for (const id of L) ficharPiloto(e, id); const [a, b, c, d] = e.banda.miembros; assert.equal(e.aliado, a.id); assert.ok(pega(e, a, 'vigilar')); assert.ok(mandar(e, b.id, 'vigilar')); assert.ok(!mandar(e, b.id, 'reparto')); assert.ok(pega(e, c, 'patrocinio')); assert.ok(mandar(e, c.id, 'reparto')); assert.ok(mandar(e, d.id, 'reparto')); assert.equal(fuera(e).length, 3);
  assert.deepEqual(revisarBanda(JSON.parse(JSON.stringify(e.banda))).miembros.map(m => m.mision || null), e.banda.miembros.map(m => m.mision || null)); const Q = prueba(e); let pasa = []; for (let i = 0; i < 3; i++) pasa.push(...resolver(e, Q, { puesto: 2 })); pasa = pasa.filter(q => q.tipo === 'mision'); assert.equal(pasa.length, 3); assert.equal(fuera(e).length, 0);
  let bien = 0; for (let n = 0; n < 400; n++) { e.pruebas = n; e.banda.miembros[1].mision = { id: 'vigilar', faltan: 1 }; bien += avanzarMisiones(e)[0].bien; } assert.ok(Math.abs(bien / 400 - acierto(e.banda.miembros[1], 'vigilar')) < .08, bien); assert.ok(Object.values(MISIONES).every(M => M.base > 0 && M.carreras > 1));
});
test('nadie usa algo de otro archivo sin traerlo', () => {
  const D = new URL('../js/', import.meta.url), F = readdirSync(D).filter(f => f.endsWith('.js') && !/three|meshopt|ingles/.test(f)), txt = Object.fromEntries(F.map(f => [f, readFileSync(new URL(f, D), 'utf8')])), limpia = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}])\/\/.*$/gm, '$1'), da = new Set();
  for (const f of F) for (const m of txt[f].matchAll(/export (?:async )?(?:function|const) (\w{5,})/g)) da.add(m[1]); const faltan = [];
  for (const f of F) { const s = limpia(txt[f]); for (const m of new Set([...s.matchAll(/(?<![\w.$'"`#-])([a-zA-Z_]\w{4,})\(/g)].map(q => q[1]))) if (da.has(m) && !new RegExp(`(?:function\\*? |[{,(]\\s*|const |let |as |\\b(?:const|let)\\b[^;]*?[,{\\s])${m}\\b(?!\\()|function ${m}\\b|\\b${m}\\s*(?:=|\\([^)]*\\)\\s*\\{)`).test(s)) faltan.push(`${f}: ${m}`); }
  const GLSL = ['carretera.js: charco', 'coche-malla.js: parteDe', 'tapados.js: sumar']; // mismo nombre dentro de un sombreador o de una función propia
  assert.deepEqual(faltan.filter(q => !GLSL.includes(q)), []);
});
test('el caso Vargas: cada líder que pierde declara, y a Vargas le quitan coche', async () => {
  const { testimonios, TESTIMONIOS } = await import('../js/caso.js'), { ESCENAS } = await import('../js/historia.js'); const nivel = n => { const e = libre(5); e.rendidas = Object.keys(TESTIMONIOS).slice(0, n); assert.equal(testimonios(e).length, n); const V = prueba(e, 'camp.10').elenco.find(q => q.nombre === 'Vargas'); return Object.values(V.mejoras).reduce((a, b) => a + b, 0); };
  assert.ok(nivel(0) > nivel(3) && nivel(3) > nivel(6), `${nivel(0)} ${nivel(3)} ${nivel(6)}`); for (const b in TESTIMONIOS) assert.equal(ESCENAS['hilo:' + b].titulo, TESTIMONIOS[b].titulo);
});
