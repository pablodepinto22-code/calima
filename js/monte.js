// Dibuja las afueras de la ciudad abierta: monte, arcenes, pistas de tierra, viaducto y lo que se reconoce de lejos (faro, molinos, observatorio, aeródromo y volcán).
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh } from './three.min.js';
import { Malla } from './malla.js';
import { materialAtajo, materialSuelo, pesos } from './carretera.js';
import { colada, espesura, MUNDO, PUENTE, VOLCAN } from './afueras.js';
import { crearCopas, crearManto, FUERA } from './copas.js';
import { esCruce, rellenarContorno } from './cruces.js';
import { FICHA_MONTE, hitosDe } from './obras.js';
import { azar, ruido, suave } from './ruido.js';

const LADO = 320, FINO = 8, MEDIO = 16, CUNETA = [0, .5, 1.5, 3.4, 6.4, 10.6, 15, 15.4];
const HORMIGON = [.36, .35, .33], ACERO = [.42, .43, .45, .7], BLANCO = [.66, .65, .62], NEGRO = [.035, .036, .04, .4], ROJO = [.55, .07, .04];
import { apurado, respiro } from './ceder.js';
import { hipo } from './hipo.js';
const hip = hipo;

// La luna da de lleno fuera de la ciudad
export const solMonte = { edificio() {}, arbol() {}, visible: () => .95, cielo: () => 1, hornear(p, n, { extra = null } = {}) { const nv = p.length / 3, o = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) { o[i * 4] = 242; o[i * 4 + 1] = 250 * (extra ? extra(i) : 1); o[i * 4 + 2] = o[i * 4 + 3] = 255; } return o; } };

// Qué suelo hay en un punto: pesos de hierba, monte, roca y grava, y tinte. Devuelve cuánto tiene de lava
let manto = null; const info = { roca: 0, isla: true, verde: 0 }, cima = [VOLCAN.x, VOLCAN.z], WB = [0, 0, 0, 0], CB = [0, 0, 0], funde = (t, w4, c3) => { for (let k = 0; k < 4; k++) w4[k] += (WB[k] - w4[k]) * t; for (let k = 0; k < 3; k++) c3[k] += (CB[k] - c3[k]) * t; };
export function mezclaDeSuelo(x, y, z, pe, e, w4, c3) {
  const lava = colada(x, z), v = hip(x - cima[0], z - cima[1]); info.roca = suave(.35, .8, pe);
  // De la costa al monte se pasa poco a poco, y a la lava también: un cambio de golpe dibujaba una curva de nivel en las laderas
  info.verde = (1 - suave(.05, .4, lava)) * suave(12, 34, y) * (1 - suave(200, 270, y)); // tierra adentro el monte cubre las laderas y la roca solo asoma en lo más empinado
  const f = suave(10, 44, y + 26 * (ruido(x / 60, z / 60 + 2) - .5)); pesos(f < 1 ? 'costa' : 'montana', info, x, z, y, pe, e, w4, c3); if (f > 0 && f < 1) { pesos('montana', info, x, z, y, pe, e, WB, CB); funde(f, w4, c3); }
  const alto = suave(215, 290, y); if (alto > 0) { w4[0] *= 1 - alto * .6; w4[2] += alto * .4; }
  const sombra = e > 9 ? Math.max(espesura(x, z), manto ? .8 * manto.loma(x, z) : 0) * suave(9, 40, e) * (1 - lava) : 0; if (sombra > 0) { const b = .7 * sombra * (1 - w4[2]); w4[0] *= 1 - b; w4[1] += b; }
  const k = 1 - .52 * sombra, q = 1 - .12 * alto; c3[0] *= k * q; c3[1] *= k * q; c3[2] *= k * q;
  if (lava > 0) { // malpaís: escoria a bancos y picón suelto entre medias; hacia el cráter, óxido. El negro lo pone el sombreador
    const n = ruido(x / 30 + 3, z / 30), banco = Math.max(suave(.40, .62, n * .7 + ruido(x / 11, z / 11 + 6) * .3), suave(.30, .55, pe)) * suave(.2, 1.6, e), oxido = suave(470, 90, v + 190 * (ruido(x / 44 + 7, z / 44) - .5)) * .85 + .22 * suave(.60, .80, ruido(x / 120 + 1, z / 120)), g = .84 + .32 * n;
    WB[0] = 0; WB[1] = .10; WB[2] = 1.05 * banco; WB[3] = 1 - .85 * banco; CB[0] = g * (1 + 1.05 * oxido); CB[1] = g * (1 - .04 * oxido); CB[2] = g * (1 - .34 * oxido); funde(suave(.15, .75, lava), w4, c3);
  }
  return lava;
}
// Junto a la carretera el monte se hunde para no asomar en el asfalto: ahí manda el arcén, que sigue exacto hasta los 10,6 m y acaba apoyado en el monte.
// Cuando los dos se hundían a la vez quedaba una zanja a diez metros de la carretera, con las matas y los coches en el aire
const hundido = e => 1.6 * suave(9, 4, e), alturaDe = (plano, x, z) => plano.altura(x, z);
const TRAMAS = new WeakMap(), trama = (plano, x, z) => { // metros entre puntos en la loseta de ese sitio: van finas las que tocan una carretera
  let M = TRAMAS.get(plano); if (!M) TRAMAS.set(plano, M = new Map()); const i = Math.floor((x - MUNDO.X0) / LADO), j = Math.floor((z - MUNDO.Z0) / LADO), k = i * 256 + j; let p = M.get(k);
  if (!p) { p = MEDIO; for (let a = 0; a <= LADO && p !== FINO; a += 20) for (let b = 0; b <= LADO; b += 20) if (plano.afueras.borde(MUNDO.X0 + i * LADO + a, MUNDO.Z0 + j * LADO + b) < 40) { p = FINO; break; } M.set(k, p); } return p;
};
// La malla del monte en un punto, con los mismos triángulos que dibuja `loseta`. NaN donde toca la ciudad
export const monteEn = (plano, x, z, e) => {
  const p = trama(plano, x, z), i = MUNDO.X0 + Math.floor((x - MUNDO.X0) / p) * p, j = MUNDO.Z0 + Math.floor((z - MUNDO.Z0) / p) * p, u = (x - i) / p, v = (z - j) / p;
  const h = (a, b) => { const X = i + a * p, Z = j + b * p; return plano.enCiudad(X, Z) > 0 ? NaN : alturaDe(plano, X, Z) - (e < 12 + p * 1.42 ? hundido(plano.afueras.orilla(X, Z)) : 0); }, o = h(0, 0), d = h(1, 1), m = v > u ? h(0, 1) : h(1, 0); return v > u ? o + (m - o) * v + (d - m) * u : o + (m - o) * u + (d - m) * v;
};
/** Altura del suelo tal como se dibuja, para apoyar lo que crece en él. En las lomas la malla queda por debajo de la altura de verdad */
export const pisoDibujado = (plano, x, z, e = plano.afueras.borde(x, z)) => {
  const y = alturaDe(plano, x, z); if (e < 2.5) return y; const m = monteEn(plano, x, z, e); if (!(m > -99)) return y; return e < 10.6 ? Math.max(y, m) : e < 15 ? Math.max(m, y + (m - y) * (e - 10.6) / 4.4) : m;
};
/** Altura de lo que se ve: el monte se dibuja de ocho en ocho metros y en las lomas queda algo por encima o por debajo */
export const pisoVisto = (plano, x, z) => { const i = Math.floor(x / 8) * 8, j = Math.floor(z / 8) * 8, u = (x - i) / 8, v = (z - j) / 8, h = (a, b) => plano.altura(i + a * 8, j + b * 8); return Math.max(plano.altura(x, z), (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v); };
// Dónde crece la hierba del campo y de qué color es el suelo que la rodea: la media de sus fotos, con su tinte
const W4 = [0, 0, 0, 0], C3 = [0, 0, 0], GR = {}, HIERBA = [.210, .191, .094], MONTE = [.188, .158, .076];
export const sitioDeHierba = plano => (x, z, o, flor = false) => {
  if (flor || plano.campos.ocupa(x, z, .3)) { const b = flor && plano.campos.bancal(x, z); if (!b) return false; o.y = pisoVisto(plano, x, z); o.hierba = 1; o.bosque = 0; for (let k = 0; k < 3; k++) o.c[k] = b.tono[k]; return true; }
  if (plano.en(x, z) !== 4) return false; const e = plano.afueras.orilla(x, z); if (e < 1.15) return false; /* una mata abre casi un metro: más cerca, sus briznas nacían en el asfalto */ const y = plano.altura(x, z); if (y < 2.2) return false; plano.gradiente(x, z, GR); const pe = hip(GR.x, GR.z); if (pe > .85) return false;
  const lava = mezclaDeSuelo(x, y, z, pe, e, W4, C3), t = W4[0] + W4[1] || 1; o.y = pisoDibujado(plano, x, z, e); o.hierba = Math.min(1, W4[0]) * (1 - .96 * lava); o.bosque = Math.min(1, W4[1]) * (1 - .96 * lava); if (o.hierba + o.bosque < .06) return false;
  for (let k = 0; k < 3; k++) o.c[k] = (HIERBA[k] * W4[0] + MONTE[k] * W4[1]) / t * C3[k]; return true;
};

/** Devuelve las mallas de suelo con su distancia y lo que se mueve. `S`: acumuladores de la ciudad. */
export async function crearMonte({ plano, P, Q, luces, halos, trozo, luzDe, halo, lamparas, M }) {
  const A = plano.afueras, T = P.T, partes = [], mats = {}, G = {}, w4 = [0, 0, 0, 0], c3 = [0, 0, 0], r = azar(606);
  manto = crearManto(plano); const normal = (x, z) => { plano.gradiente(x, z, G); const l = hip(G.x, 1, G.z); return [-G.x / l, 1 / l, -G.z / l]; };
  const dibujada = (x, z) => alturaDe(plano, x, z);
  // Tierra: posición, mezcla de suelos y tinte de cada punto
  const vestir = (V, x, y, z, pe, e) => { const lava = mezclaDeSuelo(x, y, z, pe, e, w4, c3); V.peso.push(...w4); V.color.push(...c3, suave(.15, .75, lava)); }; // el cuarto dato del color es cuánta lava hay
  // Lo que se reconoce de lejos va en mallas propias que no se apagan
  const grandes = [], lejanas = [], marca = () => { const m = new Malla(); grandes.push(m); return m; }, brillo = (x, y, z, rad, c, f) => lejanas.push([x, y, z, rad, c[0] * f, c[1] * f, c[2] * f, 0]);
  const nueva = () => ({ p: [], n: [], peso: [], color: [], k: [], brasa: [] });
  const brasa = (x, y, z) => { const v = hip(x - cima[0], z - cima[1]); return v < VOLCAN.boca * 1.3 ? .75 * suave(VOLCAN.boca * 1.25, VOLCAN.boca * .3, v) : 0; };
  const cuajar = V => {
    const g = new BufferGeometry(), p = new Float32Array(V.p), n = new Float32Array(V.n), lu = luces.hornear(p, n); for (let i = 0; i < p.length; i += 3) { const b = brasa(p[i], p[i + 1], p[i + 2]); if (b > 0) { lu[i] = Math.min(255, lu[i] + b * 230); lu[i + 1] = Math.min(255, lu[i + 1] + b * 62); lu[i + 2] = Math.min(255, lu[i + 2] + b * 10); } }
    g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(n, 3)); g.setAttribute('aPeso', new BufferAttribute(new Float32Array(V.peso), 4)); g.setAttribute('color', new BufferAttribute(new Float32Array(V.color), 4)); g.setAttribute('aSol', new BufferAttribute(solMonte.hornear(p, n), 4, true)); g.setAttribute('aLuz', new BufferAttribute(lu, 3, true)); g.setIndex(V.k); g.computeBoundingSphere(); for (const k in V) V[k] = null; return g;
  };
  mats.suelo = materialSuelo(T, Q, { ficha: FICHA_MONTE }); mats.arcen = materialSuelo(T, Q, { ficha: FICHA_MONTE }); mats.arcen.side = DoubleSide; /* en los finales de tira se le ve la cara de abajo */ mats.tierra = materialAtajo(T, Q, { ficha: FICHA_MONTE }, 'tierra'); mats.losa = materialAtajo(T, Q, { ficha: FICHA_MONTE }, 'cemento');
  const poner = (g, mat, dato) => { const m = new Mesh(g, mat); m.matrixAutoUpdate = false; m.receiveShadow = true; if (mat === mats.suelo || mat === mats.arcen) m.renderOrder = 2; /* la tierra, después de lo que la tapa: así no se pinta dos veces */ const e = g.boundingSphere; partes.push({ m, x: e.center.x, z: e.center.z, r: e.radius, ...dato }); return m; };

  // --- El monte, por losetas. De cerca van finas; de lejos, gruesas y con faldón para que no se vea la junta ---
  // Lo que se hunde el monte al meterse bajo la ciudad: lo justo para no asomar por la acera ni por la calzada. Hundirlo de más dejaba un foso junto a las casas, y el coche pasaba por encima como si hubiera suelo
  const bajoAcera = (x, z, paso) => {
    const y0 = dibujada(x, z); let hunde = .1; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) { const y1 = dibujada(x + u * paso, z + v * paso); if (plano.enCiudad(x + u * paso, z + v * paso) > 0) continue; for (let k = 1; k < 6; k++) { const f = k / 6, X = x + u * paso * f, Z = z + v * paso * f, U = plano.enCiudad(X, Z); if (U) hunde = Math.max(hunde, (y0 * (1 - f) + y1 * f - plano.altura(X, Z) + (U > 1 ? -.03 : .12)) / (1 - f)); } }
    return Math.min(3.2, hunde + .06);
  };
  const loseta = (x0, z0, paso, falda, lejos = false) => {
    const n = Math.round(LADO / paso), V = nueva(), Y = new Float32Array((n + 1) ** 2), D = new Uint8Array((n + 1) ** 2); let alguna = false;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const x = x0 + i * paso, z = z0 + j * paso, k = j * (n + 1) + i, dentro = plano.enCiudad(x, z) > 0, e = A.borde(x, z); let y = dibujada(x, z); if (dentro) { y -= lejos ? 3.2 : bajoAcera(x, z, paso); D[k] = 1; } else y -= lejos ? .3 + paso * (.0094 + .07 * suave(60, 20, e)) : hundido(A.orilla(x, z)); if (!dentro && plano.enDarsena(x, z)) y = -14; Y[k] = y; if (y > -2.5) alguna = true;
      const no = normal(x, z), pe = hip(G.x, G.z); V.p.push(x, y, z); V.n.push(...no); vestir(V, x, y, z, pe, Math.max(0, e));
    }
    if (!alguna) return null;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i, q = [k, k + 1, k + n + 2, k + n + 1]; if (q.every(v => D[v]) || q.every(v => Y[v] < -4)) continue; V.k.push(q[0], q[3], q[2], q[0], q[2], q[1]); }
    const borde = (a, b) => { const o = V.p.length / 3; for (const v of [a, b]) { V.p.push(V.p[v * 3], V.p[v * 3 + 1] - falda, V.p[v * 3 + 2]); V.n.push(V.n[v * 3], V.n[v * 3 + 1], V.n[v * 3 + 2]); V.peso.push(...V.peso.slice(v * 4, v * 4 + 4)); V.color.push(...V.color.slice(v * 4, v * 4 + 4)); } V.k.push(a, b, o + 1, a, o + 1, o); };
    for (let i = 0; i < n; i++) { borde(i, i + 1); borde((n + 1) * n + i + 1, (n + 1) * n + i); borde((i + 1) * (n + 1), i * (n + 1)); borde(i * (n + 1) + n, (i + 1) * (n + 1) + n); }
    return V.k.length ? V : null;
  };
  // La de lejos, tan gruesa como se pueda sin comerse las lomas: si no, los árboles de la cresta quedan en el aire
  const grueso = (x0, z0) => { for (const n of [6, 10]) { const p = LADO / n; let malos = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + i * p, z = z0 + j * p; if (Math.abs(dibujada(x + p / 2, z + p / 2) - (dibujada(x, z) + dibujada(x + p, z + p)) / 2) > 3) malos++; } if (malos <= n * n * .04) return p; } return LADO / 16; };
  const mallas = []; for (let z = MUNDO.Z0; z < MUNDO.Z1 - 20; z += LADO) {
    for (let x = MUNDO.X0; x < MUNDO.X1 - 20; x += LADO) {
      if (apurado()) await respiro();       const f = loseta(x, z, trama(plano, x + 1, z + 1), 7); if (!f) continue; const g = loseta(x, z, grueso(x, z), 14, true), cx = x + LADO / 2, cz = z + LADO / 2; const a = poner(cuajar(f), mats.suelo, { losa: true }); mallas.push(a); if (g) { const b = poner(cuajar(g), mats.suelo, { losa: true }); mallas.push(b); partes.at(-1).lejana = partes.at(-2); partes.at(-2).fina = true; for (const p of partes.slice(-2)) { p.x = cx; p.z = cz; } }
    }
    await respiro();
  }

  const copas = await crearCopas(plano, manto); for (const m of copas.mallas) { const { center: c, radius: r } = m.geometry.boundingSphere; partes.push({ m, x: c.x, z: c.z, r, copas: true }); mallas.push(m); }
  // --- Arcenes: tierra a la altura justa entre el asfalto y el monte ----------------------------
  const cunetas = new Map(), deTrozo = (x, z) => { const k = Math.floor(x / 260) + ',' + Math.floor(z / 260); if (!cunetas.has(k)) cunetas.set(k, nueva()); return cunetas.get(k); };
  const fila = (V, x, z, nx, nz, sale = 1) => CUNETA.map((e, k) => { const X = x + nx * e, Z = z + nz * e; let y = dibujada(X, Z) - (k ? .02 : .05); const pisa = plano.en(X, Z), otra = A.borde(X, Z); if (k > 1 && (pisa === 1 || otra < e - 1.4)) y -= .5; if (k > CUNETA.length - 3) { const m = monteEn(plano, X, Z, e); y = (m > -99 ? m : y) - (k === CUNETA.length - 1 ? 3 : .05); } /* acaba en el monte, y un faldón tapa el hueco cuando de lejos se dibuja el grueso */ const U = k > 0 ? plano.enCiudad(X, Z) : 0; if (U) y -= U > 1 ? .12 : .5; /* bajo la acera basta un poco: más, y se abría una zanja a su lado */ V.p.push(X, y, Z); V.n.push(...normal(X, Z)); vestir(V, X, y, Z, hip(G.x, G.z), e); void sale; return V.p.length / 3 - 1; });
  // Un triángulo siempre mirando arriba. En las esquinas de los cruces la tira da la vuelta, y del revés no se pinta: se veía lo de debajo del mapa
  const mete = (V, a, b, c) => { const p = V.p, ny = (p[b * 3 + 2] - p[a * 3 + 2]) * (p[c * 3] - p[a * 3]) - (p[b * 3] - p[a * 3]) * (p[c * 3 + 2] - p[a * 3 + 2]); if (ny < 0) V.k.push(a, c, b); else V.k.push(a, b, c); };
  // Tira de tierra a lo largo de un borde: lista de [x, z, nx, nz] con la normal hacia fuera
  const tira = L => { let ant = null, V = null; for (let i = 0; i < L.length; i++) { const [x, z, nx, nz] = L[i], W = deTrozo(x, z); let f = fila(V || W, x, z, nx, nz); if (ant) for (let k = 0; k < f.length - 1; k++) { mete(V, ant[k], ant[k + 1], f[k + 1]); mete(V, ant[k], f[k + 1], f[k]); } if (!V || W !== V && i < L.length - 1) { if (V) f = fila(W, x, z, nx, nz); V = W; } ant = f; } };
  for (const c of A.calles) {
    if (apurado()) await respiro(); const a = c.corte[0], b = c.largo - c.corte[1], n = Math.max(2, Math.ceil((b - a) / 5));
    for (const l of [-1, 1]) { let L = []; const echa = () => { if (L.length > 1) tira(L); L = []; }; for (let i = 0; i <= n; i++) { const p = plano.puntoCalle(c, a + (b - a) * i / n, l * (c.w / 2 + (c.tierra ? .5 : 0))); if (A.enPuente(c, [p.x, p.z])) { echa(); continue; } L.push([p.x, p.z, -p.tz * l, p.tx * l]); } echa(); }
  }
  await respiro();

  // --- Cruces: una sola pieza con las esquinas redondeadas ----------------------------------------
  const vert = (V, x, z, h, ruta, dir) => { V.p.push(x, plano.altura(x, z) + h, z); V.n.push(...normal(x, z)); V.ruta.push(...ruta); V.dir.push(...dir); return V.p.length / 3 - 1; };
  for (const N of plano.nodos.values()) {
    if (!esCruce(N)) continue; if (apurado()) await respiro(); const { B, lados, eje: t0 } = N.contorno, V = trozo(N.x, N.z).via, ruta = (x, z) => { const dx = x - N.x, dz = z - N.z; return [-dx * t0.tz + dz * t0.tx + 90, 500 + dx * t0.tx + dz * t0.tz, 1000, 99]; }, negro = -.3 * colada(N.x, N.z);
    lados.forEach(tira); const { p, T } = rellenarContorno(B), ids = p.map(([x, z]) => vert(V, x, z, -.02, ruta(x, z), [t0.tx, t0.tz, negro])); for (const [a, b, c] of T) mete(V, ids[a], ids[b], ids[c]);
  }
  viaducto();
  for (const V of cunetas.values()) if (V.k.length) { if (apurado()) await respiro(); mallas.push(poner(cuajar(V), mats.arcen, { lejos: 620 })); }

  // --- Pistas de tierra ----------------------------------------------------------------------------
  for (const c of A.calles) if (c.tierra) {
    if (apurado()) await respiro();
    // Llega hasta el centro del cruce y se borra donde empieza el asfalto: cortada de través, acababa en mitad del carril
    const vias = [c.a, c.b].flatMap(id => plano.nodos.get(id).vecinos.filter(v => !v.calle.tierra).map(v => [v.P.slice(0, 14), v.calle.w / 2])), fuera = (x, z) => { let m = 99; for (const [P, w] of vias) for (let k = 1; k < P.length; k++) { const [ax, az] = P[k - 1], dx = P[k][0] - ax, dz = P[k][1] - az, f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, hip(x - ax - dx * f, z - az - dz * f) - w); } return m; };
    const n = Math.ceil(c.largo / 3), C = 6, p = [], no = [], ru = [], di = [], bo = [], ix = [];
    for (let i = 0; i <= n; i++) { const s = c.largo * i / n; for (let k = 0; k <= C; k++) { const d = (k / C * 2 - 1) * (c.w / 2 + .9), q = plano.puntoCalle(c, s, d); p.push(q.x, plano.altura(q.x, q.z) + .02, q.z); no.push(...normal(q.x, q.z)); ru.push(d, s, c.w, 0); di.push(q.tx, q.tz, colada(q.x, q.z)); /* en el malpaís la pista es de picón */ bo.push(Math.min((fuera(q.x, q.z) + .6) * .6, c.losa ? 9 : (c.w / 2 + .9 - Math.abs(d)) * .9)); /* los lados también se deshacen en el campo, no se cortan a regla */ if (i && k) { const v = i * (C + 1) + k; ix.push(v - C - 2, v - 1, v, v - C - 2, v, v - C - 1); } } }
    for (let k = 0; k < ix.length; k += 3) { const [q, u, v] = [ix[k] * 3, ix[k + 1] * 3, ix[k + 2] * 3]; if ((p[u + 2] - p[q + 2]) * (p[v] - p[q]) - (p[u] - p[q]) * (p[v + 2] - p[q + 2]) < 0) [ix[k + 1], ix[k + 2]] = [ix[k + 2], ix[k + 1]]; }
    const g = new BufferGeometry(), P3 = new Float32Array(p), N3 = new Float32Array(no); g.setAttribute('position', new BufferAttribute(P3, 3)); g.setAttribute('normal', new BufferAttribute(N3, 3)); g.setAttribute('aRuta', new BufferAttribute(new Float32Array(ru), 4)); g.setAttribute('aDir', new BufferAttribute(new Float32Array(di), 3)); g.setAttribute('aBorde', new BufferAttribute(new Float32Array(bo), 1)); g.setAttribute('aSol', new BufferAttribute(solMonte.hornear(P3, N3), 4, true)); g.setAttribute('aLuz', new BufferAttribute(luces.hornear(P3, N3), 3, true)); g.setIndex(ix); g.computeBoundingSphere(); mallas.push(poner(g, c.losa ? mats.losa : mats.tierra, { lejos: 520 }));
  }

  // --- Hitos de los arcenes: palos blancos que devuelven la luz ---------------------------------------
  for (const h of hitosDe(plano)) { const { gen } = trozo(h.x, h.z); gen.parte(h.p, () => { gen.caja(h.x, h.y - .2, h.z, .11, 1.1, .11, h.rumbo, BLANCO); gen.caja(h.x, h.y + .62, h.z, .13, .15, .13, h.rumbo, [.02, .02, .02], { emi: h.lado > 0 ? [2.1, .9, .15] : [1.5, 1.5, 1.4] }); }); }

  faro(); observatorio(); aerodromo(); const giros = aspas(); volcan();
  function viaducto() {
    const c = A.calles.find(o => o.via === 'circ' && o.P.some(p => A.enPuente(o, p))), F = []; for (let k = 0; k < c.P.length; k++) if (A.enPuente(c, c.P[k]) || c.P[k + 1] && A.enPuente(c, c.P[k + 1])) F.push(c.acum[k]); const a = F[0] - 3, b = F.at(-1) + 3, n = Math.ceil((b - a) / 6), en = (s, d, h) => { const p = plano.puntoCalle(c, s, d), m = plano.puntoCalle(c, s); return [p.x, plano.altura(m.x, m.z) + h, p.z]; }, w = c.w / 2 + 1.5;
    for (let i = 0; i < n; i++) { const s = a + (b - a) * i / n, e = a + (b - a) * (i + 1) / n, S = trozo(...[0, 2].map(k => en(s, 0, 0)[k])).gen; for (const l of [-1, 1]) { const q = (d0, h0, d1, h1, col, o) => { const p = [en(s, l * d0, h0), en(e, l * d0, h0), en(e, l * d1, h1), en(s, l * d1, h1)]; if (l > 0) S.cara(p[0], p[1], p[2], p[3], col, o); else S.cara(p[1], p[0], p[3], p[2], col, o); };
      q(w, -2.2, w, .95, HORMIGON); q(w, .95, w - .5, .95, HORMIGON); q(w - .5, .95, w - .7, -.1, HORMIGON); q(w - .7, .0, c.w / 2, 0, HORMIGON); S.tubo(en(s, l * (w - .25), 1.35), en(e, l * (w - .25), 1.35), .07, .07, 5, ACERO); S.tubo(en(s, l * (w - .25), .9), en(s, l * (w - .25), 1.4), .05, .05, 4, ACERO); q(w - .58, .58, w - .595, .5, [0, 0, 0], { emi: [2.4, 1.2, .3] }); } S.cara(en(s, w, -2.2), en(s, -w, -2.2), en(e, -w, -2.2), en(e, w, -2.2), HORMIGON); }
    // El terraplén baja casi a plomo y la malla del monte, de ocho en ocho metros, no lo seguía: se subía por donde no se veía nada
    for (const l of [-1, 1]) { let ant = null, V = null; const D = [w - .3, w + 2, 15.5, 16.5, 17.5, 18.5, 19.5, 21, 23, 26]; for (let i = 0; i <= n * 2; i++) { const s = a + (b - a) * i / n / 2, m = plano.puntoCalle(c, s), W = V || deTrozo(m.x, m.z), f = D.map((d, k) => { const p = plano.puntoCalle(c, s, l * d), y = plano.altura(p.x, p.z) - (k ? .02 : .3); W.p.push(p.x, k === D.length - 1 ? y - 1 : y, p.z); W.n.push(...normal(p.x, p.z)); vestir(W, p.x, y, p.z, hip(G.x, G.z), d - c.w / 2); return W.p.length / 3 - 1; }); V = W; if (ant) for (let k = 0; k < D.length - 1; k++) { mete(V, ant[k], ant[k + 1], f[k + 1]); mete(V, ant[k], f[k + 1], f[k]); } ant = f; } }
    for (let s = a + 17; s < b - 8; s += 25) { const p = en(s, 0, 0), g = plano.puntoCalle(c, s).rumbo, y = A.vista(p[0], p[2]); if (p[1] - y < 5) continue; const S = trozo(p[0], p[2]).gen; S.caja(p[0], p[1] - 3.6, p[2], c.w + 1, 1.5, 2.4, g, HORMIGON, { base: true }); for (const l of [-1, 1]) { const q = en(s, l * 5.4, 0); S.caja(q[0], y - 3, q[2], 2.2, p[1] - 3.6 - y + 3, 1.9, g, HORMIGON); } }
  }
  function faro() { const { x, z } = plano.marcas.faro, y = plano.altura(x, z), S = marca(); for (let k = 0; k < 6; k++) S.tubo([x, y - 2 + k * 5, z], [x, y + 3 + k * 5, z], 4.2 - k * .32, 4.2 - (k + 1) * .32, 18, k % 2 ? ROJO : BLANCO); S.tubo([x, y + 28, z], [x, y + 28.7, z], 3.4, 3.4, 18, HORMIGON); S.tubo([x, y + 28.7, z], [x, y + 31.6, z], 1.6, 1.6, 12, [0, 0, 0], [13, 11, 7]); S.tubo([x, y + 31.6, z], [x, y + 33.6, z], 2.1, .1, 14, ROJO); S.caja(x + 9, y - 1, z, 9, 4.6, 7, .3, BLANCO); brillo(x, y + 30, z, 16, [1, .88, .6], 1.6); luzDe(x + 5, y + 7, z + 6, [1, .82, .55], 600, 40); }
  function observatorio() { for (const { x, z, R } of plano.marcas.domos) { const y = plano.altura(x, z), S = marca(); S.tubo([x, y - 9, z], [x, y + .5, z], R * 1.25, R * 1.2, 24, HORMIGON); S.tubo([x, y + .5, z], [x, y + .55, z], R * 1.2, .1, 24, HORMIGON); S.tubo([x, y, z], [x, y + R * .7, z], R, R, 24, BLANCO); let u = R, h = y + R * .7; for (let k = 1; k <= 7; k++) { const a = k / 7 * Math.PI / 2, v = R * Math.cos(a), hh = y + R * .7 + R * Math.sin(a); S.tubo([x, h, z], [x, hh, z], u, Math.max(.05, v), 24, [.62, .64, .68, .5]); u = v; h = hh; } S.caja(x, y + R * .75, z + R * .35, R * .22, R * .95, R * 1.36, 0, NEGRO); brillo(x, y + R * 1.8, z, 3, [1, .1, .05], 1.2); luzDe(x + R + 4, y + 4, z, [1, .55, .3], 260, 30); } }
  function aspas() { // Molinos de viento de la costa: torre fija y aspas que giran
    const L = []; for (const { x, z } of plano.marcas.molinos) { const y = plano.altura(x, z), H = 58, S = marca(), g = 1.15 + ruido(x, z) * .3; S.tubo([x, y - 3, z], [x, y + H, z], 2.1, 1.1, 14, BLANCO); const s = Math.sin(g), c = Math.cos(g); S.caja(x - s * .6, y + H - .2, z - c * .6, 2.6, 2.7, 6.6, g, BLANCO, { base: true }); brillo(x, y + H + 3.2, z, 4, [1, .06, .03], 1.5);
      const m = new Malla(); m.tubo([0, 0, -.4], [0, 0, 1.4], 1.2, .5, 12, BLANCO); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), P = (u, v, w) => [ca * v - sa * u, sa * v + ca * u, w]; let an = null; for (let j = 0; j <= 6; j++) { const u = .8 + j * 4.7, an2 = j ? 2.1 - j * .29 : 1, f = [P(u, -an2 * .3, .25 * (1 - j / 7)), P(u, an2 * .7, -.25 * (1 - j / 7))]; if (an) { m.cara(an[0], an[1], f[1], f[0], BLANCO); m.cara(an[1], an[0], f[0], f[1], BLANCO); } an = f; } }
      const o = new Mesh(m.geometria(solMonte, { luces, emi: true }), M.gen); o.position.set(x + s * 3.2, y + H + 1.1, z + c * 3.2); o.rotation.set(0, g, r() * 6); o.rotation.order = 'YXZ'; mallas.push(o); partes.push({ m: o, x, z, r: 30, lejos: 2200 }); L.push(o); } return L;
  }
  function aerodromo() {
    const c = A.calles.find(o => o.via === 'pista'), y = (x, z) => plano.altura(x, z), en = (s, d) => plano.puntoCalle(c, s, d);
    for (let s = 14; s < c.largo - 10; s += 26) for (const l of [-1, 1]) { const p = en(s, l * (c.w / 2 + 1.2)), S = trozo(p.x, p.z).gen, Y = y(p.x, p.z), rojo = s < 60 || s > c.largo - 60, col = rojo ? [1, .12, .06] : [1, .86, .55]; S.caja(p.x, Y - .1, p.z, .28, .34, .28, 0, [0, 0, 0], { emi: col.map(v => v * 9) }); halo(p.x, Y + .3, p.z, 2.2, col, .9); }
    for (const [k, p] of plano.marcas.hangares.entries()) { const S = trozo(p.x, p.z).gen, Y = y(p.x, p.z), g = p.g, co = Math.cos(g), se = Math.sin(g), W = 17, D = 15, R = (u, h, v) => [p.x + u * co + v * se, Y + h, p.z - u * se + v * co]; let ant = null; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, u = -Math.cos(a) * W, h = 2.5 + Math.sin(a) * 8.5, f = [R(u, h, D), R(u, h, -D)], pie = [R(u, -1, D), R(u, -1, -D)]; if (ant) { S.cara(ant.f[1], ant.f[0], f[0], f[1], [.40, .43, .45, .6]); S.cara(f[0], ant.f[0], ant.f[1], f[1], [.2, .2, .2]); S.cara(pie[1], ant.pie[1], ant.f[1], f[1], [.33, .35, .36, .4]); S.cara(ant.pie[1], pie[1], f[1], ant.f[1], [.19, .195, .2], { pie: .35, cima: .45 }); /* el fondo, visto desde la puerta */ if (Math.abs(u) > 11.5) S.cara(ant.pie[0], pie[0], f[0], ant.f[0], [.33, .35, .36, .4]); else S.cara([ant.f[0][0], Y + 8, ant.f[0][2]], [f[0][0], Y + 8, f[0][2]], f[0], ant.f[0], [.33, .35, .36, .4]); } ant = { f, pie }; }
      for (const l of [-1, 1]) { const q = [R(l * W, -1, l * D), R(l * W, -1, -l * D), R(l * W, 2.5, -l * D), R(l * W, 2.5, l * D)]; S.cara(...q, [.33, .35, .36]); S.cara(q[1], q[0], q[3], q[2], [.2, .2, .2], { pie: .5, cima: .5 }); } luzDe(...R(0, 7, 4), [1, .82, .55], 900, 40); S.caja(...R(0, 8.4, D + .1), 9, .2, .2, g, [0, 0, 0], { emi: [9, 7, 4.4], base: true }); halo(...R(0, 8.2, D + .6), 5, [1, .84, .55], .7); avioneta(R(k % 2 ? 2 : -3, 0, D + 3.4), g + .5 - k * .4, k); }
    const p = plano.marcas.torre, S = trozo(p.x, p.z).gen, Y = y(p.x, p.z); S.tubo([p.x, Y - 1, p.z], [p.x, Y + 17, p.z], 2.6, 2.3, 16, BLANCO); S.tubo([p.x, Y + 17, p.z], [p.x, Y + 18, p.z], 2.4, 4.6, 12, HORMIGON); S.tubo([p.x, Y + 18, p.z], [p.x, Y + 20.6, p.z], 4.2, 4.9, 12, [0, 0, 0], [.9, 1.5, 1.6]); S.tubo([p.x, Y + 20.6, p.z], [p.x, Y + 21.4, p.z], 5.2, 4.8, 12, HORMIGON); S.tubo([p.x, Y + 21.4, p.z], [p.x, Y + 21.5, p.z], 4.8, .1, 12, HORMIGON); S.tubo([p.x, Y + 21, p.z], [p.x, Y + 26, p.z], .12, .05, 5, ACERO); halo(p.x, Y + 26, p.z, 4, [1, .08, .04], 1.4);
  }
  // Avioneta de ala alta, inventada
  function avioneta([x, y, z], g, k) { const S = trozo(x, z).gen, co = Math.cos(g), se = Math.sin(g), R = (u, h, v) => [x + u * co + v * se, y + h, z - u * se + v * co], C = [[.60, .58, .54, .2], [.62, .30, .05, .2], [.10, .34, .40, .2]][k % 3]; S.tubo(R(0, 1.55, 3), R(0, 1.65, .6), .42, .72, 10, C); S.tubo(R(0, 1.65, .6), R(0, 1.7, -1.4), .72, .62, 10, C); S.tubo(R(0, 1.7, -1.4), R(0, 1.95, -5.2), .62, .16, 10, BLANCO); S.caja(...R(0, 2.36, .5), 11, .16, 1.55, g, C, { base: true }); S.caja(...R(0, 2, -4.9), 3.5, .1, .95, g, C, { base: true }); S.caja(...R(0, 1.95, -5), .1, 1.6, 1.1, g, C); S.caja(...R(0, 1.86, .7), 1.24, .5, 1.3, g, [.03, .05, .06, .3]); for (const l of [-1, 1]) { S.tubo(R(l * .4, 1.2, .2), R(l * 1.1, .34, .3), .05, .05, 5, ACERO); S.tubo(R(l * 1.0, .3, .3), R(l * 1.2, .3, .3), .3, .3, 10, NEGRO); S.tubo(R(l * .7, 1.3, .5), R(l * 3.2, 2.36, .5), .04, .04, 4, ACERO); } S.tubo(R(-.1, .26, 2.5), R(.1, .26, 2.5), .25, .25, 10, NEGRO); S.tubo(R(0, .4, 2.5), R(0, 1.3, 2.4), .05, .05, 5, ACERO); S.caja(...R(0, .6, 3.08), .12, 1.9, .05, g, NEGRO, { base: true }); }
  function volcan() {
    const [x, z] = cima, V = marca(), y = plano.altura(x, z) + 9; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, b = (k + 1) / 24 * 6.2832, R = VOLCAN.boca * .52; V.cara([x, y, z], [x + Math.sin(a) * R, y - .5, z + Math.cos(a) * R], [x + Math.sin(b) * R, y - .5, z + Math.cos(b) * R], [x, y, z], [0, 0, 0], { emi: [11, 2.6, .35] }); }
    brillo(x, y + 60, z, 170, [1, .26, .06], .30); brillo(x, y + 16, z, 70, [1, .34, .08], .5);
    // Dos lenguas de lava que bajan por la ladera, siempre lejos de la carretera
    for (const a0 of [2.6, 4.4]) { let px = x + Math.sin(a0) * VOLCAN.boca * 1.45, pz = z + Math.cos(a0) * VOLCAN.boca * 1.45, /* más arriba, el filo del cráter que se dibuja de lejos queda metros por debajo del de verdad y la lengua volaba */ ant = null, dir = [Math.sin(a0), Math.cos(a0)]; for (let k = 0; k < 90; k++) { plano.gradiente(px, pz, G); const l = hip(G.x, G.z) || 1; dir = [dir[0] * .82 - G.x / l * .18, dir[1] * .82 - G.z / l * .18]; const q = hip(...dir); dir = dir.map(v => v / q); const w = (3.4 + 3 * ruido(k / 5, a0)) * suave(90, 60, k) * suave(-1, 6, k), f = [-1, -.62, 0, .62, 1].map((s, j) => { const X = px - dir[1] * w * s, Z = pz + dir[0] * w * s; return [X, plano.altura(X, Z) + [.05, .85, .40, .85, .05][j], Z]; }); if (A.borde(px, pz) < 55) break;
      // Costra de basalto con el fuego asomando por las grietas; los bordes ya se han enfriado
      if (ant) for (let j = 0; j < 4; j++) { const dentro = j === 1 || j === 2, viva = dentro ? suave(.34, .62, ruido(k / 2.1 + j * 7, a0 * 3 + j)) : 0, c = .10 + 7.5 * viva * viva; V.cara(ant[j], ant[j + 1], f[j + 1], f[j], [.034, .031, .030], { emi: [c, c * .20 * (.6 + .4 * viva), c * .02] }); } ant = f; if (k % 5 === 0) luzDe(px, plano.altura(px, pz) + 5, pz, [1, .28, .06], 500, 34); px += dir[0] * 5; pz += dir[1] * 5; } }
  }
  for (const m of grandes) mallas.push(poner(m.geometria(solMonte, { luces, emi: true }), M.gen, { lejos: 4200 }));
  return {
    mallas, partes, lejanas, mats, copas, dibujada, ajustar(Q2) { for (const k of ['suelo', 'tierra', 'losa']) { const v = mats[k], n = k === 'suelo' ? materialSuelo(T, Q2, { ficha: FICHA_MONTE }) : materialAtajo(T, Q2, { ficha: FICHA_MONTE }, k === 'losa' ? 'cemento' : k); for (const m of mallas) if (m.material === v) m.material = n; mats[k] = n; v.dispose(); } },
    // Losetas finas alrededor de la cámara y gruesas más allá
    ver(x, z, lejos) { for (const p of partes) { if (p.copas) { const d = hip(p.x - x, p.z - z); p.m.visible = d - p.r < 1700 * lejos && d + p.r > FUERA; continue; } const d = p.losa ? Math.max(Math.abs(p.x - x), Math.abs(p.z - z)) - LADO / 2 : hip(p.x - x, p.z - z) - p.r; if (!p.losa) p.m.visible = d < p.lejos * (p.lejos > 2000 ? 1 : lejos); else { const cerca = d < 330 * Math.max(.7, lejos); p.m.visible = p.fina ? cerca : !cerca; } } },
    mover(tiempo) { for (const o of giros) if (o.visible) o.rotation.z = tiempo * .9 + o.position.x; for (const o of giros) if (o.visible) o.updateMatrix(); },
  };
}
