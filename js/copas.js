// Manta de copas. De lejos un monte cerrado es una masa de puntas, no árboles sueltos sobre la tierra: una malla de conos a la altura de las copas, sin fotos y opaca.
// Se dibuja antes que el suelo, que así no se pinta debajo, y se deshace al acercarse para dejar paso a los árboles de verdad.
import { BufferAttribute, BufferGeometry, Mesh, Sphere, Vector3 } from './three.min.js';
import { colada, MUNDO } from './afueras.js';
import { apurado, respiro } from './ceder.js';
import { material } from './materiales.js';
import { ruido, suave } from './ruido.js';

const PASO = 7.2, VANO = 40, LADO = 432, hip = Math.hypot;
/** Metros de la cámara a los que ya no queda manta y a los que está entera */
export const FUERA = 85, ENTERA = 240;
const azarDe = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** Dónde hay monte cerrado. `loma(x, z)`, de 0 a 1: lomas y laderas, no llanos; sale de una rejilla de 40 m. `copa(x, z)`: lo mismo sin los claros, las carreteras, los campos, las casas ni los cortados */
export function crearManto(plano) {
  const nx = Math.ceil((MUNDO.X1 - MUNDO.X0) / VANO) + 1, nz = Math.ceil((MUNDO.Z1 - MUNDO.Z0) / VANO) + 1, Y = new Float32Array(nx * nz), C = new Float32Array(nx * nz);
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) Y[k] = plano.altura(MUNDO.X0 + i * VANO, MUNDO.Z0 + j * VANO);
  const en = (i, j) => Y[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    const y = Y[k]; if (y < 12 || y > 240) continue; let m = y; for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]]) m = Math.min(m, en(i + a, j + b));
    C[k] = suave(9, 20, y - m) * suave(12, 24, y) * suave(238, 214, y) * (1 - suave(.08, .35, colada(MUNDO.X0 + i * VANO, MUNDO.Z0 + j * VANO)));
  }
  const loma = (x, z) => { const u = Math.min(nx - 1.001, Math.max(0, (x - MUNDO.X0) / VANO)), v = Math.min(nz - 1.001, Math.max(0, (z - MUNDO.Z0) / VANO)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * nx + i; return (C[k] * (1 - a) + C[k + 1] * a) * (1 - b) + (C[k + nx] * (1 - a) + C[k + nx + 1] * a) * b; };
  // Casillas de 8 m con algo construido. No se pregunta a `plano.cerca`: hace las cajas de los troncos según se pasa, y aquí se harían las veinte mil
  const A = plano.afueras, G = {}, { campos, marcas: M } = plano, casas = new Set(), libre = (x, z, r) => { for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) if (hip(i * 8 + 4 - x, j * 8 + 4 - z) < r + 2) casas.add(i * 4096 + j); };
  for (const b of [...plano.edificios, ...plano.macizos]) if (!b.arbol && loma(b.x, b.z) > 0) libre(b.x, b.z, hip(b.hx, b.hz) + 11);
  for (const [L, r] of [[M.domos, 60], [M.molinos, 27], [M.hangares, 62], [[M.faro], 42], [[M.torre], 37]]) for (const d of L) libre(d.x, d.z, r);
  const copa = (x, z) => {
    let c = loma(x, z); if (c < .05 || casas.has(Math.floor(x / 8) * 4096 + Math.floor(z / 8))) return 0; c *= suave(.15, .30, ruido(x / 95 + 11, z / 95 + 3)); if (c < .05) return 0;
    const e = A.borde(x, z), margen = 20 + 28 * ruido(x / 42 + 5, z / 42); if (e < margen || plano.en(x, z) !== 4 || A.enCaja(x, z, 24) || campos.florece(x, z, 9)) return 0; // en la lava, donde están las viñas, ya no hay loma
    plano.gradiente(x, z, G); return c * (1 - suave(1.1, 1.5, hip(G.x, G.z))) * suave(margen, margen + 16, e);
  };
  return { loma, copa };
}

// Dos materiales: el de lejos es opaco del todo; el de cerca, con huecos entre ramas que se abren al acercarse hasta que no queda nada
const hacer = cerca => material({ color: 0xffffff, ...(cerca ? { alphaTest: .5, alphaToCoverage: true } : {}) }, { tipo: 'lam', sol: false, faros: false, trasluz: .22, clave: cerca ? 'copasC' : 'copas', parches: {
  vPars: 'attribute vec4 aCopa; attribute vec2 aLadera; uniform vec3 uSol; varying vec4 vCopa; varying mediump float vLadera;',
  // La ladera a la espalda del sol está en sombra entera, por mucho que alguna copa le dé la cara
  vFin: 'vCopa = vec4(aCopa.rgb * aCopa.rgb, aCopa.a * 9.); vLadera = smoothstep(-.03, .16, dot(normalize(vec3(aLadera.x * 2., 1., aLadera.y * 2.)), uSol));',
  fPars: 'uniform sampler2D uRuido; varying vec4 vCopa; varying mediump float vLadera; vec2 hc;',
  // Ramas en pisos de dos metros: la punta de cada uno al sol y lo de debajo del siguiente, a oscuras
  albedo: `vec3 pc = cameraPosition + vCalima; float dc = length(vCalima); hc = texture2D(uRuido, vec2(pc.x + pc.z, pc.x - pc.z + pc.y * 1.6) * .13).bg;
    float piso = fract(vCopa.a + hc.x * 2.2); ${cerca ? `diffuseColor.a = clamp(.5 + (mix(-.15, .84, smoothstep(${FUERA}., ${ENTERA}., dc)) - piso) * 3., 0., 1.);` : ''} diffuseColor.rgb = vCopa.rgb * mix(1.42, .36, mix(piso, .45, smoothstep(300., 560., dc))) * (.7 + .6 * hc.y);`,
  // En un triángulo de canto las dos derivadas pueden salir iguales: sin el mínimo, un punto sin número que el desenfoque convierte en un cuadro blanco
  normal: 'vec3 nc = cross(dFdx(vCalima), dFdy(vCalima)); nc *= inversesqrt(max(dot(nc, nc), 1e-12)); if (dot(nc, vCalima) > 0.) nc = -nc; normal = normalize((viewMatrix * vec4(nc + vec3((hc.x - .5) * 1.6, .55, (hc.y - .5) * 1.6), 0.)).xyz);',
  emision: 'gSol *= vLadera;',
} });

/** Las mallas de la manta, por cuadros de 432 m. `ver(malla, d)`: la que toca a `d` metros de su borde. `dentro(x, z)`: si un árbol queda metido en ella */
export async function crearCopas(plano, { loma, copa }) {
  const lejos = hacer(false), cerca = hacer(true), mallas = [], cuadros = new Map(), G = {}, nq = Math.ceil((MUNDO.X1 - MUNDO.X0) / PASO), nr = Math.ceil((MUNDO.Z1 - MUNDO.Z0) / PASO), W = nq + 3, H = new Float32Array(W * (nr + 3)).fill(-1);
  const tono = (v, s) => Math.round(255 * Math.sqrt(Math.min(1, v * s))), cuesta = v => Math.round(127 * Math.max(-1, Math.min(1, -v / 2)));
  // Puntos a tresbolillo: uno es la punta de una copa y los cuatro de al lado, el hueco que la rodea
  const baile = (i, j) => (i + j) % 2 ? 3.6 : 5.8, xDe = (i, j) => MUNDO.X0 + i * PASO + (azarDe(i, j, 1) - .5) * baile(i, j), zDe = (i, j) => MUNDO.Z0 + j * PASO + (azarDe(i, j, 2) - .5) * baile(i, j), hay = (i, j) => { const k = j * W + i; if (H[k] < 0) { const c = copa(xDe(i, j), zDe(i, j)); H[k] = c > .02 ? c : 0; } return H[k]; };
  const vertice = (Q, i, j) => {
    const k = j * W + i; let n = Q.v.get(k); if (n !== undefined) return n; n = Q.v.size; Q.v.set(k, n); const x = xDe(i, j), z = zDe(i, j), c = hay(i, j), p = (i + j) % 2 === 0, r = azarDe(i, j, 3), q = azarDe(i, j, 4);
    // Mezcla de pino oscuro y frondosa más clara, a manchas; alguna copa sale más alta o falta
    const alto = c <= 0 ? 0 : Math.sqrt(c) * (p ? (r < .14 ? 3.6 : r > .95 ? 11.5 : 6.8) + 5 * q + 3 * ruido(x / 33, z / 33 + 7) : 2.2 + 1.8 * r), m = suave(.36, .62, ruido(x / 58 + 21, z / 58) * .75 + .25 * q), s = (p ? .78 + .44 * q : .20 + .10 * q) * (c <= 0 ? .8 : 1);
    Q.p.push(x, plano.altura(x, z) + (c <= 0 ? -5 : alto), z); Q.c.push(tono(.042 + .040 * m, s), tono(.062 + .038 * m, s), tono(.027 + .006 * m, s), Math.min(255, Math.round(alto / 18 * 255)));
    plano.gradiente(x, z, G); Q.l.push(cuesta(G.x), cuesta(G.z)); return n;
  };
  for (let j = 0; j < nr; j++) {
    if ((j & 7) === 0 && apurado()) await respiro();
    for (let i = 0; i < nq; i++) {
      const x = MUNDO.X0 + i * PASO, z = MUNDO.Z0 + j * PASO; if ((i & 3) === 0 && loma(x + 4, z + 4) < .04 && loma(x + 18, z + 4) < .04 && loma(x + 32, z + 4) < .04) { i += 3; continue; }
      const a = [i, j], b = [i + 1, j], c = [i, j + 1], d = [i + 1, j + 1]; // la diagonal, siempre de hueco a hueco
      for (const T of (i + j) % 2 ? [[a, c, d], [a, d, b]] : [[a, c, b], [b, c, d]]) { if (!T.some(([u, v]) => hay(u, v) > 0)) continue; const k = Math.floor((x - MUNDO.X0) / LADO) * 64 + Math.floor((z - MUNDO.Z0) / LADO); let Q = cuadros.get(k); if (!Q) cuadros.set(k, Q = { v: new Map(), p: [], c: [], l: [], k: [] }); for (const [u, v] of T) Q.k.push(vertice(Q, u, v)); }
    }
  }
  for (const Q of cuadros.values()) {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(Q.p), 3)); g.setAttribute('aCopa', new BufferAttribute(new Uint8Array(Q.c), 4, true)); g.setAttribute('aLadera', new BufferAttribute(new Int8Array(Q.l), 2, true)); g.setIndex(Q.k);
    const a = new Vector3(1e9, 1e9, 1e9), b = new Vector3(-1e9, -1e9, -1e9); for (let k = 0; k < Q.p.length; k += 3) { a.x = Math.min(a.x, Q.p[k]); a.y = Math.min(a.y, Q.p[k + 1]); a.z = Math.min(a.z, Q.p[k + 2]); b.x = Math.max(b.x, Q.p[k]); b.y = Math.max(b.y, Q.p[k + 1]); b.z = Math.max(b.z, Q.p[k + 2]); } g.boundingSphere = new Sphere(a.clone().add(b).multiplyScalar(.5), a.distanceTo(b) / 2 + 1);
    const m = new Mesh(g, lejos); m.matrixAutoUpdate = false; m.renderOrder = 1.9; /* tapa el suelo */ mallas.push(m);
  }
  const dentro = (x, z) => { const i = Math.floor((x - MUNDO.X0) / PASO), j = Math.floor((z - MUNDO.Z0) / PASO); if (i < 0 || j < 0 || i >= nq || j >= nr) return false; const k = j * W + i; return H[k] > .45 && H[k + 1] > .45 && H[k + W] > .45 && H[k + W + 1] > .45; };
  const muestra = new Mesh(mallas[0]?.geometry || new BufferGeometry(), cerca); muestra.visible = muestra.matrixAutoUpdate = false; // no se ve nunca: está para que el material de cerca se prepare al cargar y no en marcha
  return { mallas, muestra, dentro, ver(m, d) { const M = d < ENTERA + 30 ? cerca : lejos; if (m.material !== M) m.material = M; } };
}
