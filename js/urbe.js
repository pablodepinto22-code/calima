// Dibuja la ciudad abierta entera: calles, cruces, aceras, edificios, parques, muelles y lo que se ve a lo lejos.
// Se monta una vez; cada carrera solo añade encima su salida y las flechas de luz de su ruta.
import { aLinea, rellenarContorno } from './cruces.js';
import { calcasDeAtajos, senasDeAtajo } from './senas.js';
import { BufferAttribute, BufferGeometry, Color, MeshBasicMaterial, DoubleSide, Float32BufferAttribute, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from './three.min.js';
import { GLSL_PLIEGUE, material, SOL, SUMA, uniformes } from './materiales.js';
import { crearRebote } from './rebote.js';
import { Malla } from './malla.js';
import { crearTapados } from './tapados.js';
import { Luces } from './luces.js';
import { FACHADA as F, crearResplandores, materialFachada, uvLetrero } from './fachadas.js';
import { crearObra, ESTILOS } from './ciudad.js';
import { crearKit } from './kit.js';
import { vestir } from './vestido.js';
import { matorral } from './matorral.js';
import { crearVallas } from './vallas.js';
import { colada } from './afueras.js';
import { crearCables, mallasDeCampos } from './campos-malla.js';
import { crearMar, materialesEntorno, materialSalida } from './entorno.js';
import { materialCalzada } from './carretera.js';
import { crearVegetacion } from './vegetacion.js';
import { crearMonte, pisoDibujado, sitioDeHierba, solMonte } from './monte.js';
import { crearPradera } from './pradera.js';
import { arcosDeLuz, farolillos, GRUAS, hiloDeAfueras, noraysDe, portico } from './obras.js';
import { colgar } from './sueltas.js';
import { crearRocas } from './rocas.js';
import { caja, dentroDe, BORDILLO } from './callejero.js';
import { CIUDAD } from './ciudades.js';
import { mallasDeAltos } from './altos-malla.js';
import { dibujarTapias } from './tapias.js';
import { ponerEmblemas } from './emblemas.js';
import { hojaDeVerja, vestirAutodromo } from './autodromo.js';
import { repartirCiudad } from './destruccion.js';
import { crearPostes } from './postes.js';
import { texturaMeta } from './texturas.js';
import { azar, fbm, suave } from './ruido.js';

const elige = (l, r) => { let s = 0; for (const [, p] of l) s += p; let q = r * s; for (const [k, p] of l) if ((q -= p) <= 0) return k; return l[0][0]; };
const lin = c => { const q = new Color(c); return [q.r, q.g, q.b]; }, por = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0];
const NEGRO = [.035, .036, .04, .4], HORMIGON = [.34, .33, .31], GRANITO = [.40, .385, .355], ACERO = [.30, .31, .33, .8], TROZO = 130;
// Hasta dónde se dibuja cada capa: la silueta se ve de lejos, el detalle no hace falta
const LEJOS = { edi: 1000, gen: 380, tej: 460, neo: 620, ace: 700, verde: 520, via: 800, halos: 1e9, lamp: 420 };
export const FICHA_CIUDAD = { nombre: 'ciudad', ciudad: true, estilo: 'torres', paisaje: 'pinar', cebras: [] };
import { apurado, respiro } from './ceder.js';
import { hipo } from './hipo.js';

// Sol y cielo de noche: entre casas la luna apenas llega. Sirve al acumulador de geometría
const MIRA = new Vector3();
let hondos = null; // atajos que bajan: allí dentro no llega el cielo
const bajoTierra = (x, y, z) => { if (hondos) for (const H of hondos.L) if ((x - H.x) ** 2 + (z - H.z) ** 2 < H.r) return y < hondos.altura(x, z) - 1.3; return false; };
let ciudadEn = null; // qué ciudad hay en un punto: fuera, la luna da de lleno
let rebote = null; // cuánto cielo se ve entre las casas (rebote.js)
const cieloEn = (x, y, z, nx, ny, nz) => ny > .7 && rebote.tapado(x, z) ? .98 : (.10 + .90 * rebote.cielo(x + nx * 3, y, z + nz * 3)) * (ny < -.6 ? .6 : 1);
const solNoche = {
  edificio() {}, arbol() {}, visible: () => .3, cielo: () => .8,
  hornear(p, n, { extra = null } = {}) { const nv = p.length / 3, o = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) { const x = p[i * 3], z = p[i * 3 + 2], f = ciudadEn && !ciudadEn(x, z), b = !f && bajoTierra(x, p[i * 3 + 1], z); o[i * 4] = b ? 0 : f ? 235 : 78; o[i * 4 + 1] = (b ? 34 : f ? 248 : 255 * cieloEn(x, p[i * 3 + 1], z, n[i * 3], n[i * 3 + 1], n[i * 3 + 2])) * (extra ? extra(i) : 1); o[i * 4 + 2] = b ? 0 : 255; o[i * 4 + 3] = 255; } return o; },
};

// El color de las farolas de cada ciudad: de noche se sabe en cuál estás por la luz
const SODIO = [1, .656, .352], LUZ = { torres: [.80, .72, .68], darsena: SODIO, riscos: [1.02, .66, .28], picon: [1.12, .58, .22], brezal: [.76, .77, .50], hangares: [.68, .75, .88] };
export async function crearUrbe(plano, P, Q, avance = () => {}) {
  const T = P.T, r = azar(909), grupo = new Group(), luces = new Luces(), halos = [], lamparas = [], trozos = new Map(), partes = [];
  const G = {}, normal = (x, z) => { plano.gradiente(x, z, G); const l = hipo(G.x, 1, G.z); return [-G.x / l, 1 / l, -G.z / l]; }, Y = (x, z, h = 0) => [x, plano.altura(x, z) + h, z];
  hondos = { altura: plano.altura, L: plano.altos.lista.filter(A => A.tapado(A.cruces[0]?.s ?? A.L / 2)).map(A => ({ x: A.x[A.n >> 1], z: A.z[A.n >> 1], r: (A.L / 2 + 12) ** 2 })) };
  rebote = crearRebote(plano); ciudadEn = plano.juntoA; const trozo = (x, z) => { const f = !plano.juntoA(x, z), k = f ? 'f' + Math.floor(x / 260) + ',' + Math.floor(z / 260) : Math.floor(x / TROZO) + ',' + Math.floor(z / TROZO); if (!trozos.has(k)) trozos.set(k, { edi: new Malla(), gen: new Malla(), tej: new Malla(), neo: new Malla(), ace: new Malla(), verde: new Malla(), via: { p: [], n: [], ruta: [], dir: [], k: [] } }); return trozos.get(k); };
  const luzDe = (x, y, z, c, f, alcance = 26) => luces.poner(x, y, z, c[0] * f, c[1] * f, c[2] * f, { alcance }), halo = (x, y, z, rad, c, f, cae = 0) => halos.push([x, y, z, rad, c[0] * f, c[1] * f, c[2] * f, cae]);

  await respiro();
  // --- Farolas: la luz se hornea; el poste es de los que se tumban ----------------
  for (const f of plano.farolas) { const br = f.brazo, x = f.x + f.tz * br * f.lado, z = f.z - f.tx * br * f.lado, y = plano.altura(f.x, f.z) + 8.9, k = f.floja ? .5 : 1, C = LUZ[plano.juntoA(f.x, f.z)?.id] || SODIO; luces.poner(x, y, z, C[0] * 640 * k, C[1] * 640 * k, C[2] * 640 * k, { alcance: 46 }); lamparas.push([x, y, z, false, C]); }

  // --- Calles: tiras con su pintura y sus rodadas, y un parche liso en cada cruce --------
  const vert = (V, x, y, z, ruta, dir) => { V.p.push(x, y, z); V.n.push(...normal(x, z)); V.ruta.push(...ruta); V.dir.push(...dir); return V.p.length / 3 - 1; };
  // Donde un atajo baja al descubierto no hay calle: se ve la zanja
  const abierta = (x, z) => { const q = plano.altos.en(x, z); return !!q && q.y < plano.altura(x, z) - .06 && !q.A.tapado(q.s); };
  for (const [nc, c] of plano.calles.entries()) {
    if (c.tierra) continue; if (apurado()) await respiro(); const pista = c.zona === 'circuito' && c.via !== 'dique' && c.via !== 'boxes';
    const a = c.callejon ? c.corte[0] - 1 : c.corte[0], b = c.largo - (c.callejon ? c.corte[1] - 1 : c.corte[1]), n = Math.max(2, Math.ceil((b - a) / (c.fuera ? 4 : 3))), C = c.w > 30 ? 12 : c.w > 15 ? 8 : 6, w = c.w / 2 + .1, base = 64 * (nc % 40); let ant = null, V = null;
    for (let i = 0; i <= n; i++) {
      const s = a + (b - a) * i / n, p = plano.puntoCalle(c, s), W = trozo(p.x, p.z).via, fila = V2 => Array.from({ length: C + 1 }, (_, k) => { const d = (k / C * 2 - 1) * w, x = p.x - p.tz * d, z = p.z + p.tx * d; return vert(V2, ...Y(x, z), [d, base + s - c.corte[0], c.w, c.callejon ? 99 : pista ? 8 /* sin raya en medio */ : Math.min(c.corte[0] ? s - a : 99, c.corte[1] ? b - s : 99)], [p.tx, p.tz, c.fuera && !pista ? -.3 * colada(x, z) /* cuneta de picón */ : c.callejon || pista ? 0 : .2 /* con bordillo: lleva rigola */]); });
      const f = fila(V || W), zanja = c.callejon && abierta(p.x, p.z); if (ant && !zanja) for (let k = 0; k < C; k++) V.k.push(ant[k], ant[k + 1], f[k + 1], ant[k], f[k + 1], f[k]); ant = f; if (!V || W !== V && i < n) { if (V) ant = fila(W); V = W; }
    }
  }
  for (const N of plano.nodos.values()) {
    if (apurado()) await respiro(); const C = plano.cuadroDe(N); if (!C) continue; const { R, tx, tz } = C, m = 10, V = trozo(N.x, N.z).via, ids = [];
    for (let i = 0; i <= m; i++) for (let k = 0; k <= m; k++) { const e = (i / m * 2 - 1) * R, d = (k / m * 2 - 1) * R, x = N.x + tx * e - tz * d, z = N.z + tz * e + tx * d; ids.push(vert(V, ...Y(x, z, -.035), [d + 90, 500 + e, 1000, 99], [tx, tz, 0])); }
    for (let i = 0; i < m; i++) for (let k = 0; k < m; k++) { const q = i * (m + 1) + k; V.k.push(ids[q], ids[q + 1], ids[q + m + 2], ids[q], ids[q + m + 2], ids[q + m + 1]); }
    // Entre dos calles que se juntan en punta quedaba un triángulo sin suelo más allá del cuadro
    for (let e = -R - 15; e < R + 15; e += 3) for (let d = -R - 15; d < R + 15; d += 3) { if (Math.max(Math.abs(e + 1.5), Math.abs(d + 1.5)) < R - 1.5) continue; const Q = [[0, 0], [0, 3], [3, 3], [3, 0], [1.5, 1.5], [1.5, 0], [0, 1.5], [3, 1.5], [1.5, 3]].map(([a, b]) => [N.x + tx * (e + a) - tz * (d + b), N.z + tz * (e + a) + tx * (d + b)]); if (!Q.every(q => plano.enCiudad(...q) > 0) || !Q.some(q => plano.enCiudad(...q) === 1 && N.vecinos.every(v => aLinea(v.P, ...q, 30) > v.calle.w / 2 + .05))) continue; const v = Q.slice(0, 4).map((q, k) => vert(V, ...Y(...q, -.05), [d + (k === 1 || k === 2 ? 3 : 0) + 90, 500 + e + (k > 1 ? 3 : 0), 1000, 99], [tx, tz, 0])); V.k.push(v[0], v[1], v[2], v[0], v[2], v[3]); }
  }

  // --- Aceras, plazas, parques y muelles ----------------------------------------
  const TIERRA = [1, 1, 1];
  for (const m of plano.manzanas) {
    if (apurado()) await respiro(); const { P: E, solar: S } = m, n = E.length, D = trozo(m.x, m.z), A = D.ace, fuera = m.orla;
    const plaza = m.uso === 'plaza', radio = Math.max(...S.map(p => hipo(p[0] - m.x, p[1] - m.z))), vtx = (M, q, u, v) => M.vertice(q[0], q[1], q[2], ...normal(q[0], q[2]), u, v, TIERRA, null), uv = (x, z) => [x + 4000, z + 4000], tri = (M, a, b, c) => { const i = M.p.length / 3; for (const q of [a, b, c]) vtx(M, q, ...uv(q[0], q[2])); M.k.push(i, i + 1, i + 2); }, cua = (M, a, b, c, d) => { tri(M, a, b, c); tri(M, a, c, d); };
    // Bordillo de piedra y, en los bordes de la ciudad, el muro de contención
    for (let i = 0; i < n; i++) { const p = E[i], q = E[(i + 1) % n], a = Y(...p, BORDILLO), b = Y(...q, BORDILLO), hondo = fuera ? (m.uso === 'muelle' ? 11 : 4) : .3; D.gen.cara([b[0], b[1] - hondo, b[2]], [a[0], a[1] - hondo, a[2]], a, b, GRANITO); }
    const dentro = m.uso === 'muelle' || m.uso === 'casas' ? [.72, .36, 0] : [.86, .72, .58, .44, .30, .15, 0], M2 = m.uso === 'parque' ? D.verde : A; let ant = E.map(p => Y(...p, BORDILLO)), sig = S.map((p, i) => dentroDe(E, ...p) ? Y(...p, BORDILLO) : ant[i]);
    // La acera sigue la calle: las losas van a lo largo del bordillo y saben a qué distancia están de él
    { const L = E.map((p, i) => hipo(E[(i + 1) % n][0] - p[0], E[(i + 1) % n][1] - p[1])), total = L.reduce((q, v) => q + v, 0), k = Math.max(1, Math.round(total / 2.6)) * 2.6 / total; let s = 0;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, s1 = s + L[i] * k, an = q => hipo(ant[q][0] - sig[q][0], ant[q][2] - sig[q][2]), o = A.p.length / 3; vtx(A, ant[j], s1, 0); vtx(A, ant[i], s, 0); vtx(A, sig[i], s, an(i)); vtx(A, sig[j], s1, an(j)); A.k.push(o, o + 1, o + 2, o, o + 2, o + 3); s = s1; } }
    // La plaza se pavimenta en anillos alrededor de su monumento; el resto, en losas del mundo
    const anillo = (M, a, b, c, d, i) => { const o = M.p.length / 3, r = q => 500 + radio - hipo(q[0] - m.x, q[2] - m.z), g = k => k / n * Math.round(radio * 6.2832 / 2.6) * 2.6; vtx(M, a, g(i + 1), r(a)); vtx(M, b, g(i), r(b)); vtx(M, c, g(i), r(c)); vtx(M, d, g(i + 1), r(d)); M.k.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    // Si desde el centro no se ve todo el borde, los anillos se salían de la manzana y tapaban media calzada: se rellena por triángulos
    let giro = 0; for (let i = 0; i < n; i++) { const a = S[i], b = S[(i + 1) % n], k = (a[0] - m.x) * (b[1] - m.z) - (a[1] - m.z) * (b[0] - m.x); giro |= k > .5 ? 1 : k < -.5 ? 2 : 0; }
    if (giro === 3 && !plaza) { let B = E.filter((p, i) => hipo(p[0] - E[(i + 1) % n][0], p[1] - E[(i + 1) % n][1]) > .05), a = 0; B.forEach((p, i) => { const q = B[(i + 1) % B.length]; a += p[0] * q[1] - q[0] * p[1]; }); if (a < 0) B = B.slice().reverse(); const { p, T: F } = rellenarContorno(B, 9), q = p.map(v => Y(...v, BORDILLO - .015)); for (const [a, b, c] of F) tri(M2, q[a], q[c], q[b]); }
    else for (const k of dentro) { ant = sig; sig = ant.map((_, i) => Y(m.x + (S[i][0] - m.x) * k, m.z + (S[i][1] - m.z) * k, BORDILLO)); for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (plaza) anillo(M2, ant[j], ant[i], sig[i], sig[j], i); else if (k) cua(M2, ant[j], ant[i], sig[i], sig[j]); else tri(M2, ant[j], ant[i], sig[0]); } }
  }
  avance(.12); await respiro();
  // Silueta de la ciudad para verla desde el monte: un bloque por edificio, por barrios de cuatro trozos
  const siluetas = new Map(), silueta = (x, z) => { const k = Math.floor(x / 390) + ',' + Math.floor(z / 390); if (!siluetas.has(k)) siluetas.set(k, new Malla()); return siluetas.get(k); }, aparte = { luzDe() {}, halo() {}, tapa: null, anota: null }, macizos = [], tapa = b => macizos.push(b);

  // --- Edificios ------------------------------------------------------------------
  // Las piezas con volumen (balcones, marcos, cornisas, escaparates...) no están en las mallas: se ponen alrededor de la cámara (kit.js) según lo que lleva cada edificio (vestido.js)
  const CREMA = [.62, .57, .47], manzana40 = new Map(), k40 = (x, z) => Math.floor(x / 40) * 4096 + Math.floor(z / 40); for (const b of plano.edificios) { const R = hipo(b.hx, b.hz); for (let i = Math.floor((b.x - R) / 40); i <= Math.floor((b.x + R) / 40); i++) for (let j = Math.floor((b.z - R) / 40); j <= Math.floor((b.z + R) / 40); j++) { const k = i * 4096 + j; if (!manzana40.has(k)) manzana40.set(k, []); manzana40.get(k).push(b); } }
  const ocupado = (x, z, menos) => (manzana40.get(k40(x, z)) || []).some(b => b !== menos && Math.abs((x - b.x) * b.c - (z - b.z) * b.s) < b.hx && Math.abs((x - b.x) * b.s + (z - b.z) * b.c) < b.hz);
  let ligera = Q.ligero; const kit = crearKit({ ligero: Q.ligero, piezas: Q.piezas, luces, cielo: (x, y, z) => .10 + .90 * rebote.cielo(x, y, z) }), enSuelo = (x, z) => plano.altura(x, z) + BORDILLO, anota = D => { const { b } = D; D.barrio = b.barrio; D.suelo = enSuelo; kit.sumar(b.x, b.z, hipo(b.hx, b.hz), pon => vestir(pon, D, n => { const l = n === 1 ? 1 : -1, u = l * (b.hx + 2.6); return [.7, -.2].every(k => !ocupado(b.x + u * b.c + k * b.hz * b.s, b.z - u * b.s + k * b.hz * b.c, b)); })); };
  // Huecos de los árboles de las aceras y lo que hay en plazas, parques y paseos: de veinte en veinte metros
  { const G2 = new Map(), en20 = (x, z, f) => { const k = Math.floor(x / 20) + ',' + Math.floor(z / 20); if (!G2.has(k)) G2.set(k, []); G2.get(k).push(f); }, MIMO = [[.60, .05, .10], [.62, .30, .03], [.55, .10, .35], [.66, .62, .56]];
    for (const m of plano.macizos) if (m.arbol && !m.fuera && plano.manzanas[m.m]?.uso !== 'parque') en20(m.x, m.z, pon => pon('alcorque', m.x, enSuelo(m.x, m.z) + .005, m.z, m.giro || 0));
    for (const j of plano.jardin) { const y = enSuelo(j.x, j.z) - .02, piedra = [.44, .41, .36], t = j.que === 'jardinera' ? MIMO[Math.abs(Math.round(j.x)) % 4] : piedra; en20(j.x, j.z, pon => pon(j.que, j.x, y, j.z, j.giro, 1, 1, 1, t, Math.abs(j.x * 7.1 + j.z * 3.3) % 1)); if (j.que === 'farolin') { luzDe(j.x, y + 3.6, j.z, [1, .70, .40], 150, 17); for (const l of [-1, 1]) halo(j.x + l * .5 * Math.cos(j.giro), y + 3.5, j.z - l * .5 * Math.sin(j.giro), .85, [1, .70, .40], .55); } }
    for (const [k, L] of G2) { const [i, j] = k.split(',').map(Number); kit.sumar(i * 20 + 10, j * 20 + 10, 14, pon => { for (const f of L) f(pon); }); } }
  kit.sembrar(matorral(plano));
  // Tubos de neón que recorren esquinas y azoteas: de noche dibujan la calle entera. Cada barrio, con sus colores
  const rn = azar(909), NEON = { torres: ['#1fd8ff', '#ff3d8a', '#8a5cff'], darsena: ['#ff8a1e', '#1fd8ff'], riscos: ['#ff3d8a', '#ffb52e', '#35e0b0'], picon: ['#ff5a1e', '#ffb52e', '#ff3d3d'], brezal: ['#ffb347', '#8fe06a', '#ff7a3c'], hangares: ['#b592ff', '#35c8ff', '#ff4a5f'] };
  function perfilar(M, b, D, plantas) {
    const L = NEON[b.barrio] || NEON.picon, c = por(lin(L[Math.floor(rn() * L.length)]), 6), q = rn(), alto = D.h - D.y0, h0 = D.y0 + (D.PB ? 4.4 : 1), W = b.hx - .12; if (plantas < 2 || D.vuelos.length || q > (b.barrio === 'torres' ? .34 : .20)) return;
    const caja = (u, y, w, h) => { const v = b.hz + .20, x0 = u - w / 2, x1 = u + w / 2; M.cara(D.P(x0, y, v), D.P(x1, y, v), D.P(x1, y + h, v), D.P(x0, y + h, v), [0, 0, 0], { emi: c }); };
    if (q < .18) for (const l of [-1, 1]) caja(l * W, h0, .16, Math.min(alto - 5, 46)); // esquinas
    if (q < .08 || q > .16) caja(0, D.h - .35, W * 2, .18); // azotea
  }

  const obra = { E: ESTILOS.torres, r, sol: solNoche, luzDe, halo, tapa, noche: 1, anota }, { edificio, rotular } = crearObra(obra); let hechos = 0;
  for (const b of plano.edificios) {
    const E = obra.E = ESTILOS[b.barrio], S = trozo(b.x, b.z); let lo = Infinity, hi = -Infinity; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const y = plano.altura(b.x + u * b.hx * b.c + v * b.hz * b.s, b.z - u * b.hx * b.s + v * b.hz * b.c); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const y0 = hi + BORDILLO, bajo = hi - lo + .8;
    let ultimo; if (b.frente) { const tipo = elige(E.frente, r()), n = E.plantas[0] + Math.floor(r() ** 1.4 * (E.plantas[1] - E.plantas[0] + 1)), pl = tipo === F.nave ? 1 + Math.floor(r() * 1.6) : tipo === F.garaje ? Math.min(5, n) : n, D = edificio(S, b, y0, pl, tipo, { tienda: tipo !== F.nave && tipo !== F.garaje && r() < E.tienda, bajo, ligero: true }); D.y0 = y0; ultimo = [pl, tipo]; rotular(S, b, D, pl, tipo); perfilar(S.gen, b, D, pl); }
    else { const centro = Math.max(0, 1 - hipo(b.x + 40, b.z + 110) / 320), n = E.detras[0] + Math.floor(r() ** (b.barrio === 'torres' ? 1.1 : 2) * (E.detras[1] - E.detras[0]) * (b.barrio === 'torres' ? .45 + .75 * centro : 1)); ultimo = [n, elige(E.fondo, r())]; edificio(S, b, y0, n, ultimo[1], { cerca: 1, bajo }); }
    { const [pl2, ti2] = ultimo; Object.assign(obra, aparte); edificio({ edi: silueta(b.x, b.z) }, b, y0, pl2, ti2, { cerca: 0, bajo: 0 }); Object.assign(obra, { luzDe, halo, tapa, anota }); }
    hechos++; if (apurado()) { avance(.12 + .3 * hechos / plano.edificios.length); await respiro(); }
  }

  // --- Muelle: grúas, cargueros y contenedores al otro lado de la acera; bolardos en el borde -----
  puerto();
  function puerto() {
    const LONA = [[.52, .13, .07], [.06, .24, .34], [.55, .33, .06], [.10, .30, .22], [.44, .43, .40], [.30, .10, .18]].map(c => [...c, .25]), ROJO = [.52, .08, .04, .3], AZUL = [.10, .28, .38, .3], BL = [.60, .59, .56, .2];
    const cont = (S, x, y, z, g, c) => { S.caja(x, y, z, 2.44, 2.55, 12, g, c, { base: true }); const dx = Math.sin(g), dz = Math.cos(g); for (const q of [-5.95, -2, 2, 5.95]) S.caja(x + dx * q, y + .02, z + dz * q, 2.56, 2.58, .16, g, por(c, .55)); };
    // Sitio del muelle: u columna del plano, sale metros desde el eje de la calle hacia el mar
    const D = CIUDAD.darsena, NZ = D.nz, muelle = u => { const a = D.base(u - .02, NZ), b = D.base(u + .02, NZ), l = hipo(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, p = D.base(u, NZ); return { g: Math.atan2(tx, tz), en: (d, v, h) => [p[0] - tz * d + tx * v, h, p[1] + tx * d + tz * v] }; };
    for (const [n, u] of GRUAS.entries()) {
      const { g, en } = muelle(u), c = n % 2 ? ROJO : AZUL, B = 5.4, H = 36, S = trozo(en(18, 0)[0], en(18, 0)[2]).gen, k = (d, v, h) => en(d, v, B + h);
      for (const d of [19, 27]) for (const v of [-8, 8]) { S.tubo(k(d, v, -12), k(d, v * .8, H), .75, .6, 6, c); S.tubo(k(d, v, 9), k(d, -v * .9, 20), .22, .22, 5, c); } for (const d of [19, 27]) for (const h of [9, 20, H]) S.tubo(k(d, -7.6, h), k(d, 7.6, h), .5, .5, 6, c); for (const v of [-6.6, 6.6]) for (const h of [20, H]) S.tubo(k(19, v, h), k(27, v, h), .45, .45, 6, c);
      for (const v of [-2.4, 2.4]) { S.tubo(k(4, v, H), k(72, v, H + 1), .55, .42, 6, c); S.tubo(k(24, v * .5, H + 15), k(66, v, H + 1.4), .14, .14, 4, ACERO); S.tubo(k(24, v * .5, H + 15), k(6, v, H + .5), .14, .14, 4, ACERO); S.tubo(k(27, v, H), k(24, v * .4, H + 15.4), .35, .28, 5, c); } for (let d = 8; d < 68; d += 6) S.tubo(k(d, -2.4, H + .2), k(d + 3, 2.4, H + .2), .12, .12, 4, c);
      S.caja(...k(37, 0, H - 4.2), 3, 2.7, 2.6, g, BL, { base: true }); cont(S, ...k(46, 0, H - 15), g, LONA[n]); for (const v of [-4, 4]) S.tubo(k(46, v, H - 12.4), k(46, v * .4, H), .05, .05, 3, NEGRO); for (const [d, v, h] of [[19, -7, H - 1], [19, 7, H - 1], [40, 0, H - 1]]) { S.caja(...k(d, v, h), .9, .3, .9, g, [0, 0, 0], { emi: [16, 14, 10], base: true }); halo(...k(d, v, h), 5, [1, .86, .62], .8); } luzDe(...k(6, 0, 16), [1, .84, .60], 1400, 46); halo(...k(24, 0, H + 16), 4, [1, .06, .03], 1.3);
    }
    for (const [n, u] of [.4, 1.9, 3.4, 5.2].entries()) { // cargueros
      const { g, en: en0 } = muelle(u), M = 11, L = 150, S = trozo(en0(46, 0)[0], en0(46, 0)[2]), casco = [[.30, .05, .03, .2], [.03, .10, .15, .2], [.05, .13, .09, .2]][n % 3], en = (d, v, h) => en0(46 + d, v, h);
      const perfil = [[-L / 2, M * .82], [-L / 2 + 12, M], [L / 2 - 34, M], [L / 2 - 14, M * .62], [L / 2, .02]], linea = (h, k) => perfil.map(([v, m]) => [v + (v > L / 2 - 20 ? h * .45 : 0), m * k]);
      const banda = (h0, k0, h1, k1, c) => { const A = linea(h0, k0), B = linea(h1, k1); for (let q = 0; q < A.length - 1; q++) for (const l of [-1, 1]) { const Z = [en(l * A[q][1], A[q][0], h0), en(l * A[q + 1][1], A[q + 1][0], h0), en(l * B[q + 1][1], B[q + 1][0], h1), en(l * B[q][1], B[q][0], h1)]; if (l < 0) S.gen.cara(Z[1], Z[0], Z[3], Z[2], c); else S.gen.cara(Z[0], Z[1], Z[2], Z[3], c); } }; banda(-2, .82, 1.4, .94, [.30, .06, .04, .1]); banda(1.4, .94, 10.5, 1, casco); banda(10.5, 1, 11.6, 1, BL);
      for (const [h0, k0, h1, k1, c] of [[-2, .82, 1.4, .94, [.30, .06, .04, .1]], [1.4, .94, 10.5, 1, casco], [10.5, 1, 11.6, 1, BL]]) { const v = -L / 2, m = M * .82; S.gen.cara(en(-m * k0, v, h0), en(m * k0, v, h0), en(m * k1, v, h1), en(-m * k1, v, h1), c); } // el espejo de popa
      const A = linea(10.6, 1); for (let q = 0; q < A.length - 1; q++) S.gen.cara(en(-A[q][1], A[q][0], 10.6), en(A[q][1], A[q][0], 10.6), en(A[q + 1][1], A[q + 1][0], 10.6), en(-A[q + 1][1], A[q + 1][0], 10.6), [.14, .16, .15]);
      for (let v = -L / 2 + 36; v < L / 2 - 30; v += 12.7) for (let d = -M + 2; d < M - 1; d += 2.62) { const nn = 2 + Math.floor(r() * 4); for (let q = 0; q < nn; q++) if (Math.abs(d) > M - 4 || q === nn - 1) cont(S.gen, ...en(d, v, 10.7 + q * 2.6), g, LONA[Math.floor(r() * 6)]); }
      const p = en(0, -L / 2 + 20, 0), b = caja(p[0], p[2], g, M * 1.75, 12); obra.E = ESTILOS.darsena; edificio(S, b, 10.7, 6, F.bandas, { cerca: 0, bajo: 0 }); S.gen.caja(p[0], 32.6, p[2], M * 2.3, 2.8, 5, g, BL, { base: true }); S.gen.caja(p[0], 33.4, p[2], M * 2.32, 1.2, 5.1, g, [0, 0, 0], { emi: [1.6, 2.2, 2.2] });
      for (let v = -L / 2 + 30; v < L / 2 - 16; v += 17) { const q = en(-M + .3, v, 13.4); S.gen.caja(...q, .3, .3, .3, g, [0, 0, 0], { emi: [15, 12, 7], base: true }); halo(...q, 3.4, [1, .80, .50], .75); } luzDe(...en(-M - 8, 0, 16), [1, .78, .5], 1500, 60);
    }
    for (const [x, z] of noraysDe(D, plano.en)) { const p = [x, 0, z], y = plano.altura(x, z) + BORDILLO, S = trozo(x, z).gen; S.tubo([p[0], y, p[2]], [p[0], y + .5, p[2]], .17, .13, 7, NEGRO); S.tubo([p[0], y + .5, p[2]], [p[0], y + .62, p[2]], .22, .2, 7, NEGRO); }
  }

  // --- El monumento de cada plaza, los atajos en alto y los arcos de luz sobre las avenidas -------------
  ponerEmblemas(plano, { trozo, luzDe, halo }); dibujarTapias(plano, trozo); const verja = vestirAutodromo(plano, { trozo, luzDe, halo, letrero: uvLetrero }); { const tonos = azar(77); mallasDeAltos(plano.altos, { trozo, luzDe, halo, letrero: uvLetrero, tono: b => { const L = ESTILOS[b].tonos; return L[Math.floor(tonos() * L.length)]; } }); }
  for (const A of arcosDeLuz(plano)) {
    const { c, w, giro: g, en, grande, viga, n, largo } = A, { gen } = trozo(A.x, A.z), L = NEON[c.barrio] || NEON.picon, col = lin(grande ? Math.round(A.s) % 2 ? '#1fd8ff' : '#ff3d8a' : L[Math.round(c.largo) % L.length]), e = por(col, grande ? 7 : 6.5), oscuro = [0, 0, 0];
    // Un trozo de barra por cada trozo de viga: se parte por donde toca. De -m a m, en metros desde el eje de la calle
    const barra = (m, h, alto, fondo, tono, o) => viga.forEach((p, k) => { const x0 = Math.max(-m, k / n * largo - largo / 2), x1 = Math.min(m, (k + 1) / n * largo - largo / 2); if (x1 > x0) gen.parte(p, () => gen.caja(...en((x0 + x1) / 2, h), x1 - x0, alto, fondo, g, tono, { base: true, tapa: true, ...o })); });
    for (const l of [-1, 1]) { gen.parte(A.postes[l], () => { const pPie = en(l * w, 0), dy = Math.min(0, plano.altura(pPie[0], pPie[2]) - A.y) - .35, hTop = grande ? 7.6 : 7; gen.caja(...en(l * w, dy), grande ? .4 : .3, hTop - dy, grande ? .4 : .3, g, NEGRO); if (grande) gen.caja(...en(l * (w - .23), .5), .05, 6.8, .14, g, oscuro, { emi: e }); }); if (grande) luzDe(...en(l * (w - 1.6), 3.6), col, 190, 24); }
    if (grande) { barra(w + .2, 7.3, .4, .4, NEGRO); barra(w - .3, 7.24, .05, .16, oscuro, { emi: e }); }
    else { for (let k = 0; k < 3; k++) barra(w * (1 - k * .24), 6.2 + k * .55, .1, .16, oscuro, { emi: k === 1 ? por(CREMA, 7) : e }); barra(w, 6.05, .1, .3, NEGRO); luzDe(...en(0, 5.6), col, 230, 26); }
  }
  // Guirnaldas de bombillas de casa a casa en el risco
  for (const c of plano.calles) if (c.barrio === 'riscos' && c.w < 15 && !c.fuera && !c.callejon && !c.medio) for (let s = c.corte[0] + 8; s < c.largo - c.corte[1]; s += 23) {
    const w = c.w / 2 + 4.6, p = plano.puntoCalle(c, s, -w), q = plano.puntoCalle(c, s + 3, w), h = 6.8 + r() * 1.4, A = Y(p.x, p.z, h), B = Y(q.x, q.z, h), S = trozo(p.x, p.z).gen; let u = A;
    for (let j = 1; j <= 12; j++) { const f = j / 12, v = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - Math.sin(f * Math.PI) * 1.3, A[2] + (B[2] - A[2]) * f], k = [[1, .55, .20], [1, .30, .12], [.30, .9, .8], [1, .75, .4]][j % 4]; S.tubo(u, v, .015, .015, 3, NEGRO); if (j < 12) { const e = por(k, 5); S.tubo([v[0], v[1] - .05, v[2]], [v[0], v[1] - .15, v[2]], .035, .085, 6, [0, 0, 0], e); S.tubo([v[0], v[1] - .15, v[2]], [v[0], v[1] - .27, v[2]], .085, .02, 6, [0, 0, 0], e); halo(v[0], v[1] - .16, v[2], .6, k, .38); } u = v; } const m = plano.puntoCalle(c, s); luzDe(...Y(m.x, m.z, 6), [1, .55, .24], 200, 24);
  }

  // --- Lo de fuera: el monte se levanta aparte y, al otro lado del agua, hay más luces ---------
  const lejanos = new Malla(), orilla = new Malla(), hOrilla = (x, z) => -14 + 19 * suave(990, 1040, z) + suave(1040, 1700, z) * (60 + 80 * fbm(x / 420 + 7, z / 420, 4));
  { const n = 48, V = (i, k) => { const x = -2200 + i / n * 4400, z = 960 + k / 12 * 900; return [x, hOrilla(x, z), z]; }; for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) { const q = [V(i, k + 1), V(i + 1, k + 1), V(i + 1, k), V(i, k)]; orilla.cara(...q, [.5, .5, .5], { uv: [q[0][0] / 2, q[0][2] / 2, q[2][0] / 2, q[2][2] / 2] }); } }
  obra.E = ESTILOS.ensanche; for (let k = 0; k < 330; k++) { const x = (r() - .5) * 3600, z = 1050 + r() ** 1.6 * 420, w = 12 + r() * 40; edificio({ edi: lejanos }, caja(x, z, r() * 6.283, w, w * .8), hOrilla(x, z) - 3, 3 + Math.floor(r() ** 2 * 34), elige(ESTILOS.ensanche.fondo, r()), { cerca: 0, bajo: 0 }); }

  // --- Árboles de plazas, parques y avenidas ----------------------------------------
  const arboles = plano.macizos.filter(m => m.arbol && !m.fuera).map(m => { const parque = plano.manzanas[m.m]?.uso === 'parque', sp = parque ? Math.floor(r() * 3) : 1; return { sp, x: m.x, y: plano.altura(m.x, m.z) + .1, z: m.z, s: (parque ? .8 + r() * .4 : .62 + r() * .14), rot: r() * 6.283, tinte: .82 + r() * .36, sec: 0 }; });
  const zonasA = new Map(), sector = a => { const k = Math.floor(a.x / 300) + ',' + Math.floor(a.z / 300); if (!zonasA.has(k)) zonasA.set(k, zonasA.size); return zonasA.get(k); }; for (const a of arboles) a.sec = sector(a); for (const a of plano.arboles) { const d = pisoDibujado(plano, a.x, a.z) - plano.altura(a.x, a.z); arboles.push({ ...a, y: a.y + (a.sp === 4 ? d : Math.min(0, d)), sec: sector(a) }); } // con el suelo que se dibuja
  await rebote.levantar(macizos); avance(.45); await respiro();

  // --- Mallas -------------------------------------------------------------------------
  const M = materialesEntorno(T, Q.ligero), monteM = material({ roughness: 1 }, { clave: 'laderas', luz: false, uniforms: { tA: { value: T.bosque.c }, tAn: { value: T.bosque.n } }, parches: { vPars: 'varying vec2 vU2;', vFin: 'vU2 = uv;', fPars: 'varying vec2 vU2; uniform sampler2D tA, tAn, uRuido; vec3 gTn;', albedo: 'gTn = texture2D(tAn, vU2 / 3.).rgb; diffuseColor.rgb = texture2D(tA, vU2 / 3.).rgb * (.36 + .3 * texture2D(uRuido, vU2 * .02).r);', rugosidad: 'roughnessFactor = gTn.b * (1. - .3 * uMojado);', normal: 'normal = normalize(normal + mat3(viewMatrix) * vec3(gTn.x - .5, 0., gTn.y - .5) * 1.5);' } });
  const verde = material({ roughness: 1 }, { clave: 'cesped', luz: true, uniforms: { tA: { value: T.hierba.c }, tAn: { value: T.hierba.n } }, parches: { vPars: 'varying vec2 vU2;', vFin: 'vU2 = uv;', fPars: 'varying vec2 vU2; uniform sampler2D tA, tAn, uRuido;', albedo: 'diffuseColor.rgb = texture2D(tA, vU2 / 2.4).rgb * vec3(.85,1.,.7) * (.7 + .6 * texture2D(uRuido, vU2 * .031).r);', rugosidad: 'roughnessFactor = .95 - .3 * uMojado;', normal: 'vec2 da = texture2D(tAn, vU2 / 2.4).xy - .5; normal = normalize(normal + mat3(viewMatrix) * vec3(da.x,0.,da.y));' } });
  const campoA = await crearMonte({ plano, P, Q, luces, halos, trozo, luzDe, halo, lamparas, M }); grupo.add(...campoA.mallas); avance(.55); await respiro();
  const poner = (geo, mat, capa, orden) => { const m = colgar(new Mesh(geo, mat)); m.matrixAutoUpdate = false; m.receiveShadow = true; if (orden) m.renderOrder = orden; if (capa === 'gen') m.userData.menuda = true; grupo.add(m); const e = geo.boundingSphere; partes.push({ m, x: e.center.x, z: e.center.z, r: e.radius, capa, lejos: LEJOS[capa], grandes: geo.userData.grandes }); return m; };
  let calzada = materialCalzada(T, Q, { ficha: FICHA_CIUDAD, paso: 1 }), n = 0; const vias = [];
  for (const S of trozos.values()) {
    if (S.via.k.length) { const g = new BufferGeometry(), p = new Float32Array(S.via.p), no = new Float32Array(S.via.n); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(no, 3)); g.setAttribute('aRuta', new Float32BufferAttribute(S.via.ruta, 4)); g.setAttribute('aDir', new Float32BufferAttribute(S.via.dir, 3)); g.setAttribute('aSol', new BufferAttribute(solNoche.hornear(p, no), 4, true)); g.setAttribute('aLuz', new BufferAttribute(luces.hornear(p, no), 3, true)); g.setIndex(S.via.k); g.computeBoundingSphere(); vias.push(poner(g, calzada, 'via')); S.via = null; }
    for (const [k, mat] of [['edi', M.edi], ['gen', M.gen], ['tej', M.tej], ['neo', M.neo], ['ace', M.ace], ['verde', verde]]) if (!S[k].vacia) poner((k === 'gen' ? S[k].ordenar(.45) : S[k]).geometria(solNoche, { luces: k === 'neo' ? null : luces, emi: k === 'gen' }), mat, k, k === 'edi' ? -1 : 0);
    n++; if (apurado()) { avance(.45 + .4 * n / trozos.size); await respiro(); }
  }
  for (const [m, mat, lz] of [[orilla, monteM, null], [lejanos, M.edi, luces]]) { const o = new Mesh(m.geometria(solNoche, { luces: lz }), mat); o.matrixAutoUpdate = false; grupo.add(o); }
  for (const m of siluetas.values()) { const o = poner(m.geometria(solNoche, { luces: null }), M.edi, 'edi', -1); partes.at(-1).silueta = true; o.visible = false; void o; }
  let apagaHalo; { const sod = [1, .62, .30], h = crearResplandores([...halos, ...lamparas.flatMap(([x, y, z, , C = sod]) => [[x, y, z, 2.6, ...C.map(v => v * 1.5), 0], [x, y, z, 4.6, ...C.map(v => v * .30), 8.4]])]); grupo.add(h);
    // Desde lejos, la ciudad y los pueblos son un mar de luces
    const mar = lamparas.map(([x, y, z, , C = sod], k) => [x, y, z, 2.2, ...(k % 7 ? C : [.8, .9, 1]).map(v => v * 1.15), 0]); for (let k = 0; k < 420; k++) { const x = (r() - .5) * 3600, z = 1045 + r() ** 1.6 * 420; mar.push([x, hOrilla(x, z) + 4 + r() ** 3 * 60, z, 2.4, ...(r() < .75 ? sod : [.7, .85, 1]).map(v => v * 1.2), 0]); } const M2 = crearResplandores(mar, 5200, 300); grupo.add(M2, crearResplandores(campoA.lejanas, 6000)); apagaHalo = (k, si) => { h.poner(halos.length + k * 2, si); h.poner(halos.length + k * 2 + 1, si); M2.poner(k, si); }; }
  await respiro(); const campos = mallasDeCampos(plano, solMonte, M.gen); for (const q of campos) { grupo.add(q.m); partes.push({ ...q, capa: q.m.castShadow ? 'gen' : 'campo' }); }
  const mar = { altura: (x, z) => plano.enDarsena(x, z) ? -14 : campoA.dibujada(x, z), caja: { X0: plano.mundo.X0 + 70, X1: plano.mundo.X1 - 70, Z0: plano.mundo.Z0 + 70, Z1: plano.mundo.Z1 - 70 } }; grupo.add(crearMar(mar));
  const hilo = hiloDeAfueras(plano), suelo = { altura: plano.altura, caja: mar.caja };
  arboles.forEach((a, k) => { a.dentro = k % 6 && campoA.copas.dentro(a.x, a.z) ? 1 : 0; }); /* los que la manta de copas esconde de lejos; uno de cada seis asoma siempre */ const veg = crearVegetacion(hilo, suelo, solNoche, P, arboles, { luces, NS: zonasA.size, matas: false, alcance: 1500 }), pradera = crearPradera({ sitio: sitioDeHierba(plano), luces }); grupo.add(...veg.mallas); pradera.calidad(Q.hierba, grupo); await respiro();
  for (const m of crearRocas(hilo, suelo, solNoche, luces, P, null, Q.ligero, 110, plano.rocas.map(q => ({ ...q, y: q.y + Math.min(0, pisoDibujado(plano, q.x, q.z) - q.y) })))) { m.castShadow = false; grupo.add(m); const e = m.geometry.boundingSphere; partes.push({ m, x: e.center.x, z: e.center.z, r: e.radius, capa: 'roca', lejos: 420 }); }

  kit.grupo.userData.menuda = true; grupo.add(kit.grupo);
  // --- Postes de farola: se dibujan por zonas; los tumbados se mueven con su pieza ------------
  const postes = crearPostes(repartirCiudad(plano).piezas.filter(p => p.tipo === 'farola'), lamparas, M.gen, solNoche, { halo: apagaHalo });
  for (const I of postes.mallas) { grupo.add(I); partes.push({ m: I, capa: 'lamp', x: I.boundingSphere.center.x, z: I.boundingSphere.center.z, r: I.boundingSphere.radius, lejos: LEJOS.lamp }); } let ult = [1e9, 0];

  // --- Lo que queda detrás de los edificios no se dibuja. De día, lo cercano que echa sombra se queda: la sombra sí puede verse
  const vio = [0, 0, 0, 9, 0, 0, 0], tapados = crearTapados(macizos); {
    const hay = new Set(), anotar = m => { if (hay.has(m) || !m.geometry) return; hay.add(m); const g = m.geometry, copias = m.isInstancedMesh || g.isInstancedBufferGeometry; let e = copias && (m.boundingSphere || g.boundingSphere); if (copias && !e) return;
      if (!copias && m.position.lengthSq()) { g.computeBoundingSphere(); const b = g.boundingSphere; e = { center: m.position, radius: b.radius + b.center.length() }; } // las aspas de los molinos: su geometría va alrededor del eje y giran
      tapados.sumar({ malla: m, ...(m.userData.trozos ? { trozos: m.userData.trozos } : e ? { esfera: [e.center.x, e.center.y, e.center.z, e.radius] } : { pos: g.attributes.position.array, indice: g.index?.array }), activa: () => m.visible, desdeQue: () => m.castShadow ? 180 : 0, poner: si => { m.layers.mask = si ? 1 : 0; } }); };
    // De los casi tres mil hijos del grupo se ven unos cien: three.js recorre solo esa lista (`vistas`, scripts/three.mjs). `otras`: las que no lleva nadie, que van siempre
    let otras = null; const rehacer = () => { otras = grupo.vistas = null; }; grupo.addEventListener('childadded', rehacer); grupo.addEventListener('childremoved', rehacer); const olvidar = tapados.olvidar; tapados.olvidar = () => { olvidar(); grupo.vistas = null; };
    tapados.listar = () => { if (!otras) { const s = new Set(tapados.mallas.map(m => m.malla)); otras = grupo.children.filter(o => !s.has(o)); } const L = grupo.vistas || otras.slice(); tapados.ver(L, otras.length); grupo.vistas = L; };
    for (const p of partes) { anotar(p.m); if (apurado()) await respiro(); } for (const m of [...campoA.mallas, ...veg.laminas2]) { anotar(m); if (apurado()) await respiro(); }
  }

  // --- La verja de Ciudad Circuito: dos hojas que corren hacia los lados y una luz por cada llave ---
  const hojas = [-1, 1].map(l => { const m = new Malla(); hojaDeVerja(m, verja.w); const o = new Mesh(m.geometria(solMonte, { luces: null, emi: true }), M.gen); o.geometry.setAttribute('aLuz', new BufferAttribute(new Uint8Array(o.geometry.attributes.position.count * 3).fill(46), 3, true)); o.rotation.y = verja.g; o.userData.l = l; grupo.add(o); return o; });
  const llaves = Array.from({ length: 6 }, (_, k) => { const g = new Group(); for (const l of [-1, 1]) { const u = (k - 2.5) * 1.5, c = Math.cos(verja.g), s = Math.sin(verja.g), o = new Mesh(new PlaneGeometry(.62, .62), new MeshBasicMaterial({ color: 0x300804 })); o.position.set(verja.x + u * c + l * .82 * s, plano.altura(verja.x, verja.z) + 7.7, verja.z - u * s + l * .82 * c); o.rotation.y = verja.g + (l > 0 ? 0 : Math.PI); g.add(o); } grupo.add(g); return g; });
  /** puestas: colores de las llaves que ya se tienen, o null en la que falta */
  const ponerVerja = (abierta, puestas = []) => { verja.abrir(abierta); for (const o of hojas) { const u = o.userData.l * verja.w * (abierta ? 1.47 : .5), c = Math.cos(verja.g), s = Math.sin(verja.g), v = abierta ? 1.1 : 0; o.position.set(verja.x + u * c + v * s, plano.altura(verja.x, verja.z), verja.z - u * s + v * c); } llaves.forEach((g, k) => { for (const o of g.children) { o.material.color.set(puestas[k] || (abierta ? '#8affc0' : '#5a0f08')); if (puestas[k]) o.material.color.multiplyScalar(2.2); } }); }; ponerVerja(false);

  // --- Lo propio de cada carrera: salida, meta y flechas de luz en las esquinas --------------
  let ruta = null; const lindes = [], flecha = new ShaderMaterial({ ...SUMA, side: DoubleSide, uniforms: { uTiempo: uniformes.uTiempo }, vertexShader: 'varying vec2 vU; varying float vD; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vD = -p.z; gl_Position = projectionMatrix * p; }',
    fragmentShader: GLSL_PLIEGUE + ' uniform float uTiempo; varying vec2 vU; varying float vD; void main(){ vec2 u = vec2(vU.x * 11. - uTiempo * 1.6, vU.y); float v = abs(u.y - .5), x = fract(u.x + v * .9), a = smoothstep(.0,.05,x) * smoothstep(.46,.40,x), b = smoothstep(.0,.08,vU.y) * smoothstep(1.,.92,vU.y) * smoothstep(0.,.03,vU.x) * smoothstep(1.,.97,vU.x), l = .10 + .05 * step(.5, fract(gl_FragCoord.y * .25)); float k = smoothstep(3., 12., vD); gl_FragColor = suma(mix(vec3(1.,.22,.04), vec3(1.,.62,.12), vU.y) * ((a * 2.6 + l) * b * k * k)); }' });
  const focos = crearFocos(plano); grupo.add(...focos);
  function ponerRuta(t) {
    lindes.length = 0; if (ruta) { grupo.remove(ruta); ruta.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== flecha && o.material !== M.gen && !o.material.compartido) { o.material.map?.dispose(); o.material.dispose(); } }); ruta = null; } if (!t || t.paseo) return;
    ruta = new Group(); const g = new Malla(), s = new Malla(), lona = new Malla(), f = new Malla(), at = (i, d, h = 0) => { const k = ((i % t.n) + t.n) % t.n, x = t.x[k] - t.tz[k] * d, z = t.z[k] + t.tx[k] * d; return Y(x, z, h); };
    // Línea ajedrezada y pórtico con semáforo
    const { w, giro: rb, en, postes, viga, n, largo, grupo: pie } = portico(t), y = pie.y; for (const p of [...pie.piezas, ...farolillos(t).map(f => f.p)]) p.dibujo = null;
    const sobre = (d, v) => { const p = en(d, v, 0); return Y(p[0], p[2], .025); }; for (let a = 0; a < 4; a++) for (let k = 0; k < Math.floor(w * 2 / .8); k++) { const d = -w + k * .8, v = a * .8 - 1.6; g.cara(sobre(d + .8, v), sobre(d, v), sobre(d, v + .8), sobre(d + .8, v + .8), (a + k) % 2 ? [.02, .02, .02] : [.62, .61, .58]); }
    for (const l of [-1, 1]) g.parte(postes[l], () => { for (const v of [-.6, .6]) { const pPie = en(l * (w + .7), v, 0), dy = Math.min(-.4, plano.altura(pPie[0], pPie[2]) - y - .4); g.caja(...en(l * (w + .7), v, dy), .3, 8.0 - dy, .3, rb, NEGRO); for (let k = 0; k < 6; k++) if (v > 0) g.tubo(en(l * (w + .7), k % 2 ? -.6 : .6, k + 1), en(l * (w + .7), k % 2 ? .6 : -.6, k + 2), .06, .06, 5, ACERO); } });
    viga.forEach((p, k) => { // la viga, la lona y las luces, a trozos
      const x0 = k / n * largo - largo / 2, x1 = x0 + largo / n, L0 = Math.max(-w, x0), L1 = Math.min(w, x1), dentro = x => x >= x0 && x < x1; g.parte(p, () => { g.caja(...en((x0 + x1) / 2, 0, 6.1), x1 - x0, 1.84, 1.38, rb, NEGRO, { base: true }); if (dentro(0)) g.caja(...en(0, -.46, 5.19), 3.32, .78, .65, rb, NEGRO, { base: true }); });
      lona.parte(p, () => lona.cara(en(L0, -.72, 6.1), en(L1, -.72, 6.1), en(L1, -.72, 7.94), en(L0, -.72, 7.94), [.72, .70, .66], { uv: [(L0 + w) / (2 * w), 0, (L1 + w) / (2 * w), 1] }));
      if (dentro(0)) s.parte(p, () => { for (let j = 0; j < 3; j++) for (const h of [5.43, 5.75]) s.caja(...en((j - 1) * 1.06, -.82, h - .094), .75, .188, .08, rb, [j, 0, 0], { base: true }); });
    });
    // Flechas de luz: por fuera de cada esquina, miran a quien llega. No son macizas
    for (let i = 0; i < t.n; i++) { let a = 0; for (let q = 0; q < 20; q++) a += t.curva[(i + q) % t.n] * t.paso; if (Math.abs(a) < 1.05) continue; const lado = -Math.sign(a), j = i + 10, c = Math.max(6, Math.round(15 / t.paso)); // lado de fuera
      let ant = null; const N = 10; for (let k = 0; k <= N; k++) { const e = (k / N - .5) * 2, q = j + Math.round(e * c), d = lado * ((t.ancho[((q % t.n) + t.n) % t.n]) / 2 + 3.5), p = at(q, d), fila = [[p[0], p[1] + .9, p[2]], [p[0], p[1] + 2.5, p[2]], k / N]; if (ant) f.cara(ant[0], fila[0], fila[1], ant[1], [1, 1, 1], { uv: [ant[2], 0, fila[2], 1] }); ant = fila; } i += 24; }
    const deCampo = b => !t.ficha.escape && !plano.enCiudad(b.x, b.z) && !plano.enCiudad(b.x - b.nx * 8, b.z - b.nz * 8), vallas = crearVallas(t, t.cierre().barreras.filter(deCampo), Y); kit.deRuta(vallas.sitios); const cierre = cierreDeRuta(t, g, Y, deCampo);
    const enViaAtajo = (v, i, d, h) => { const x = v.x[i] - v.tz[i] * d, z = v.z[i] + v.tx[i] * d, q = v.alto && plano.altos.en(x, z); return [x, (q ? q.y : plano.altura(x, z)) + h, z]; };
    ruta.add(new Mesh(g.geometria(solNoche, { luces, emi: true }), M.gen), new Mesh(s.geometria(solNoche), materialSalida()), new Mesh(lona.geometria(solNoche), material({ map: texturaMeta(t.ficha.nombre), roughness: .68 }, { clave: 'meta', parches: { emision: 'totalEmissiveRadiance += diffuseColor.rgb * (.23 + 1.6 * uNoche);' } })), new Mesh(f.geometria(solNoche), flecha)); ruta.children.forEach(m => colgar(m)); ruta.children[3].renderOrder = 6; for (const v of [...cierre, ...vallas.mallas]) { const m = colgar(new Mesh(v.geometria(solMonte, { luces, emi: true }), M.gen)), e = m.geometry.boundingSphere; ruta.add(m); lindes.push({ m, x: e.center.x, z: e.center.z, r: e.radius }); } ult = [1e9, 0]; if (vallas.cables.length) ruta.add(crearCables(vallas.cables)); if (t.atajos.length) ruta.add(calcasDeAtajos(t, enViaAtajo)); grupo.add(ruta); return ruta;
  }

  return {
    grupo, lamparas, luces, plano, ponerRuta, ponerVerja, tapados, mover(t) { campoA.mover(t); for (const f of focos) f.rotation.set(.42 + Math.sin(t * f.userData.v + f.userData.k) * .22, t * f.userData.v * .8 + f.userData.k, 0); }, aparcados: plano.aparcados.map((a, k) => ({ ...a, y: plano.altura(a.x, a.z) + BORDILLO, k })),
    // De día lo que hay alrededor echa sombra
    kit, solear(si, A) { kit.solear(si); rebote.alumbrar(SOL, si && A.disco > 0, !si ? .3 : A.disco > 0 ? 0 : .75); for (const f of focos) f.visible = !si; for (const p of partes) if (['edi', 'gen', 'tej', 'verde', 'lamp'].includes(p.capa) && !p.silueta) p.m.castShadow = si; for (const m of veg.mallas) if (m.userData.echa ??= m.castShadow) m.castShadow = si; },
    calidad(Q2, regen) { pradera.calidad(Q2.hierba, grupo); kit.calidad(!!Q2.ligero, Q2.piezas); if (!!Q2.ligero !== !!ligera) { ligera = Q2.ligero; const v = M.edi; M.edi = materialFachada(T, ligera); grupo.traverse(o => { if (o.material === v) o.material = M.edi; }); v.dispose(); } if (regen) { const v = calzada; calzada = materialCalzada(T, Q2, { ficha: FICHA_CIUDAD, paso: 1 }); for (const m of vias) m.material = calzada; v.dispose(); campoA.ajustar(Q2); } },
    pradera, actualizar(camara, E, Q2, coches) {
      pradera.actualizar(camara, coches);
      const { x, z } = camara.position; if ((x - ult[0]) ** 2 + (z - ult[1]) ** 2 > 100) { ult[0] = x; ult[1] = z; for (const p of partes) { const d = hipo(p.x - x, p.z - z); p.m.visible = p.silueta ? d + p.r > LEJOS.edi - 60 : d - p.r < p.lejos * (p.capa === 'edi' ? 1 : Q2.lejos); if (p.grandes !== undefined) p.m.geometry.setDrawRange(0, d - p.r > 150 ? p.grandes : Infinity); } /* aros, tornillos: de lejos no llegan a un punto */ for (const p of lindes) p.m.visible = hipo(p.x - x, p.z - z) - p.r < 620 * Q2.lejos; /* muros y barreras del circuito: más allá miden menos de un punto */ campoA.ver(x, z, Q2.lejos); }
      postes.actualizar(E); campos.actualizar(E);
      veg.tumbar(E, plano.arrancados); veg.actualizar(camara, Q2.cerca); veg.visibles(camara);
      camara.getWorldDirection(MIRA); const l = kit.mirar(camara, E); if (l < .5) { tapados.olvidar(); vio[3] = 9; return; }
      // Si la cámara apenas se ha movido desde la última cuenta, vale la misma una imagen más
      const fx = MIRA.x / l, fz = MIRA.z / l, y = camara.position.y; if (!vio[5] && hipo(x - vio[0], y - vio[1], z - vio[2]) < 1.3 && fx * vio[3] + fz * vio[4] > .9998 && camara.fov === vio[6]) { vio[5] = 1; return; }
      vio[0] = x; vio[1] = y; vio[2] = z; vio[3] = fx; vio[4] = fz; vio[5] = 0; vio[6] = camara.fov;
      // Mirando hacia arriba o hacia abajo, el encuadre abarca más en planta
      const alto = Math.tan(camara.fov * .00873), abre = l - alto * Math.abs(MIRA.y); tapados.mirar(x, y, z, fx, fz, abre > .3 ? alto * camara.aspect / abre * 1.06 : 0); tapados.listar();
    },
  };
}

// Bloques bajos con una línea de luz donde el circuito se cierra, marcas discretas en la boca de los atajos y rampas de chapa. Coincide con las cajas de cierre.js
const BLOQUE = [[.46, .44, .41], [.05, .20, .24]], AMBAR = [9, 4.6, .8], TURQUESA = [.5, 4.6, 5], CHAPA = [.33, .34, .36, .55];
const enVia = Y => (v, i, d, h) => Y(v.x[i] - v.tz[i] * d, v.z[i] + v.tx[i] * d, h);
function cierreDeRuta(t, g0, Y, deCampo) {
  // Los bloques, en mallas de 180 m: las de detrás de la cámara no se dibujan
  let g = g0; const trozos = new Map(), en = b => { const k = Math.floor(b.x / 180) + ',' + Math.floor(b.z / 180); if (!trozos.has(k)) trozos.set(k, new Malla()); return trozos.get(k); };
  // Cara que mira hacia `n`, se den como se den sus esquinas
  const hacia = (n, p, q, r, s, c, o) => { const a = q.map((v, k) => v - p[k]), b = s.map((v, k) => v - p[k]), w = (a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2]; if (w > 0) g.cara(p, q, r, s, c, o); else g.cara(q, p, s, r, c, o); };
  // En Ciudad Circuito, muro bajo de hormigón a tramos rojos y blancos
  const pretil = (b, k) => { const m = b.largo / 2 + .035, zf = (k & 1) * .004, zh = (k & 1) * .002, P = (v, u, h) => Y(b.x + b.s * v + b.nx * u, b.z + b.c * v + b.nz * u, h), col = Math.floor(k / 2) % 2 ? [.50, .04, .03] : [.62, .61, .58], f = (n, u0, h0, u1, h1, c) => hacia(n, P(-m, u0, h0), P(m, u0, h0), P(m, u1, h1), P(-m, u1, h1), c); f([b.nx, .4, b.nz], .34 + zf, -.3, .24 + zf, .3 + zh, [.22, .215, .21]); f([b.nx, .3, b.nz], .24 + zf, .3 + zh, .15 + zf, .95 + zh, col); f([0, 1, 0], .15 + zf, .95 + zh, -.15 - zf, .95 + zh, col); f([-b.nx, .3, -b.nz], -.15 - zf, .95 + zh, -.3 - zf, -.3, [.30, .295, .29]); };
  t.cierre().barreras.forEach((b, k) => {
    if (deCampo(b)) return; // de eso se encarga vallas.js
    g = en(b); if (t.ficha.escape) { pretil(b, k); return; }
    const m = b.largo / 2 + .035, zf = (k & 1) * .004, zh = (k & 1) * .002, P = (v, u, h) => Y(b.x + b.s * v + b.nx * u, b.z + b.c * v + b.nz * u, h), col = BLOQUE[Math.floor(k / 2) % 2];
    const banda = (u0, h0, u1, h1, c, o) => hacia([b.nx, .5, b.nz], P(-m, u0 + zf, h0 + zh), P(m, u0 + zf, h0 + zh), P(m, u1 + zf, h1 + zh), P(-m, u1 + zf, h1 + zh), c, o);
    banda(.34, -.3, .30, .22, [.10, .10, .10]); banda(.30, .22, .15, .62, col); banda(.15, .62, .15, .74, [0, 0, 0], { emi: TURQUESA }); banda(.15, .74, .13, .96, col); banda(.13, .96, -.13 - zf * 2, .96, col); // la cara de la pista, inclinada para que las ruedas resbalen
    hacia([-b.nx, .4, -b.nz], P(-m, -.30 - zf, -.3), P(m, -.30 - zf, -.3), P(m, -.13 - zf, .96 + zh), P(-m, -.13 - zf, .96 + zh), [.40, .39, .37]); for (const e of [-1, 1]) hacia([b.s * e, 0, b.c * e], P(e * m, .34 + zf, -.3), P(e * m, -.30 - zf, -.3), P(e * m, -.13 - zf, .96 + zh), P(e * m, .13 + zf, .96 + zh), [.44, .43, .41]); // la espalda y los topes: donde la valla se dobla hacia la pared, se ve por detrás
  });
  g = g0; for (const a of t.atajos) senasDeAtajo(g, a, enVia(Y), farolillos(t).filter(f => f.a === a));
  for (const R of t.rampas) {
    const P = (u, v, h) => { const k = u - R.L, x = R.x + R.tx * k - R.tz * v, z = R.z + R.tz * k + R.tx * v; return Y(x, z, h); }, alto = u => { const q = u / R.L; return R.h * (.55 * q + .45 * q * q) + .02; }, N = 8;
    for (let k = 0; k < N; k++) { const a = R.L * k / N, b = R.L * (k + 1) / N, ha = alto(a), hb = alto(b);
      hacia([0, 1, 0], P(a, R.W, ha), P(a, -R.W, ha), P(b, -R.W, hb), P(b, R.W, hb), k === N - 1 ? [.50, .27, .02, .1] : [.085, .088, .095, .35]);
      for (const l of [-1, 1]) { const q = [P(a, l * R.W, -.3), P(b, l * R.W, -.3), P(b, l * R.W, hb), P(a, l * R.W, ha)]; hacia([-R.tz * l, 0, R.tx * l], ...q, [.16, .16, .17, .3]); g.tubo(P(a, l * (R.W - .08), ha + .05), P(b, l * (R.W - .08), hb + .05), .05, .05, 4, [0, 0, 0], AMBAR); }
    }
    // Tres puntas de flecha pintadas que apuntan al salto
    for (let k = 0; k < 3; k++) for (const l of [-1, 1]) for (let j = 0; j < 4; j++) { const w0 = R.W * .82 * j / 4, w1 = R.W * .82 * (j + 1) / 4, u = w => R.L * (.40 + k * .21) - w * .42, q = (w, d) => P(Math.max(0, u(w) + d), l * w, alto(Math.max(0, u(w) + d)) + .015); hacia([0, 1, 0], q(w0, 0), q(w1, 0), q(w1, .62), q(w0, .62), [.52, .28, .02, .05]); }
    hacia([R.tx, 0, R.tz], P(R.L, R.W, -.3), P(R.L, -R.W, -.3), P(R.L, -R.W, R.h), P(R.L, R.W, R.h), [.12, .12, .13, .3]); for (let v = -R.W + .5; v < R.W; v += 1) g.tubo(P(R.L + .02, v, -.2), P(R.L + .02, v, R.h - .1), .05, .05, 4, CHAPA);
  }
  return trozos.values();
}

// Cañones de luz que barren el cielo desde las azoteas del centro
function crearFocos(plano) {
  const L = plano.edificios.filter(b => b.barrio === 'torres' && !b.frente).filter((b, k) => k % 9 === 3).slice(0, 5), n = 14, po = [], co = [], ix = []; for (let i = 0; i <= n; i++) for (const h of [0, 1]) { const a = i / n * Math.PI * 2, R = 2 + h * 19; po.push(Math.cos(a) * R, h * 330, Math.sin(a) * R); const v = h ? 0 : .13; co.push(v * .75, v * .9, v); if (i && h) ix.push(i * 2 - 2, i * 2, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2 - 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(po, 3)); g.setAttribute('color', new Float32BufferAttribute(co, 3)); g.setIndex(ix); const m = new ShaderMaterial({ ...SUMA, side: DoubleSide, // haz difuso: se apaga hacia los bordes y hacia arriba
    vertexShader: 'varying float vH; varying vec3 vN, vV; void main(){ vH = position.y / 330.; vN = normalMatrix * normalize(vec3(position.x, 0., position.z)); vec4 q = modelViewMatrix * vec4(position, 1.); vV = -q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: GLSL_PLIEGUE + ' varying float vH; varying vec3 vN, vV; void main(){ float c = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = suma(vec3(.75, .9, 1.) * .055 * c * c * c * pow(1. - vH, 1.6)); }' });
  return L.map((b, k) => { const f = new Mesh(g, m); f.position.set(b.x, plano.altura(b.x, b.z) + 34, b.z); f.userData = { v: .11 + k * .017, k: k * 1.7 }; f.renderOrder = 5; return f; });
}

// Columna de luz que marca un sitio: carreras, taller, concesionario
export function crearFaro(color, { alto = 60, radio = 5 } = {}) {
  const g = new BufferGeometry(), n = 28, po = [], uv = [], ix = [], c = new Color(color); c.multiplyScalar(Math.min(1, .42 / (c.r * .3 + c.g * .59 + c.b * .11))); /* los colores claros no pueden brillar más que los vivos */ for (let i = 0; i <= n; i++) for (const h of [0, 1]) { const a = i / n * Math.PI * 2; po.push(Math.cos(a) * radio, h * alto, Math.sin(a) * radio); uv.push(i / n, h); if (i && h) ix.push(i * 2 - 2, i * 2, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2 - 1); }
  g.setAttribute('position', new Float32BufferAttribute(po, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new Mesh(g, new ShaderMaterial({ ...SUMA, side: DoubleSide, uniforms: { uTiempo: uniformes.uTiempo, uC: { value: new Vector3(c.r, c.g, c.b) } },
    vertexShader: 'varying vec2 vU; varying float vD; varying float vJ; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(position,1.); vD = length(p.xyz); vJ = smoothstep(9., 30., distance(cameraPosition.xz, modelMatrix[3].xz)); /* de cerca se apaga entera: dentro teñiría el cielo */ gl_Position = projectionMatrix * p; }', fragmentShader: GLSL_PLIEGUE + ' uniform float uTiempo; uniform vec3 uC; varying vec2 vU; varying float vD; varying float vJ; void main(){ float h = vU.y, a = pow(1. - h, 3.) * .20 + smoothstep(.02,.0,abs(h - .012)) * 1.4 + smoothstep(.006,.0,abs(fract(h * 14. - uTiempo * .5) - .5) - .47) * pow(1. - h, 6.) * .5; gl_FragColor = suma(uC * a * 1.1 * smoothstep(900., 400., vD) * smoothstep(7., 26., vD) * vJ); }' }));
  m.renderOrder = 6; return m;
}
