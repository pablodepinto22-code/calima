// Piezas que se sueltan de la carrocería. No hacen falta mallas nuevas: el capó, los paragolpes, las puertas y el portón de cada coche
// son los trozos de su propia chapa que caen en su zona. Donde falta uno, el sombreador hunde la chapa y la pinta de vano oscuro.
import { BufferAttribute, BufferGeometry } from './three.min.js';
import { pieza } from './recursos.js';
import { PZ } from './piezas-coche.js';
import { PARTES } from './danos.js';

const NEGRO = PZ.indexOf('negro'), DENTRO = new Set(['ala', 'interior', 'cuero', 'goma', 'llanta', 'disco']); // lo que no va en ninguna pieza

// Zonas, en el orden de PARTES (danos.js). Las mismas cuentas, en los dos idiomas: si cambia una, cambia la otra
/** Qué pieza hay en un punto de la carrocería: -1 si ninguna. C: { zMin, zMax, medio, alto, ejes, radio } */
export function parteDe(C, x, y, z) {
  const a = Math.abs(x), W = C.medio, r = C.radio, [f, t] = C.ejes, H = C.alto;
  if (z > f + r + .07 && y < .58) return 1; if (z < t - r - .07 && y < .60) return 2;
  if (z > f - .46 && z < C.zMax - .20 && a < W * .70 && y > .50 && y < H * .84) return 0;
  if (z < t + .10 && z > C.zMin + .08 && a < W * .70 && y > .62 && y < H * .82) return 5;
  if (a > W * .66 && z > t + r + .16 && z < f - r - .08 && y > .26 && y < H * .68) return x > 0 ? 3 : 4; return -1;
}
export const GLSL_PARTES = /* glsl */`uniform int uFalta; uniform vec4 uCaja; uniform vec4 uEje;
  int parteDe(vec3 p){ float a = abs(p.x), W = uCaja.z, r = uEje.z, f = uEje.x, t = uEje.y, H = uCaja.w;
    if (p.z > f + r + .07 && p.y < .58) return 1; if (p.z < t - r - .07 && p.y < .60) return 2;
    if (p.z > f - .46 && p.z < uCaja.y - .20 && a < W * .70 && p.y > .50 && p.y < H * .84) return 0;
    if (p.z < t + .10 && p.z > uCaja.x + .08 && a < W * .70 && p.y > .62 && p.y < H * .82) return 5;
    if (a > W * .66 && p.z > t + r + .16 && p.z < f - r - .08 && p.y > .26 && p.y < H * .68) return p.x > 0. ? 3 : 4; return -1; }
  /* el vano: la chapa se mete hacia dentro, más o menos según el bulto que le toque */
  vec3 vano(int k, vec3 q, vec3 p){ float b = fract(sin(dot(floor(p * vec3(6., 5., 5.)), vec3(12.9, 78.2, 37.7))) * 43758.5), h = .10 + .13 * b; if (k == 0) q.y -= h + .02; else if (k == 1) q.z -= h * .95; else if (k == 2) q.z += h * .95; else if (k == 5) { q.y -= h * .8; q.z += h * .5; } else q.x -= sign(p.x) * (.07 + .07 * b); return q; }`;
export const cajaDe = I => ({ uFalta: { value: 0 }, uCaja: { value: [I.zMin, I.zMax, I.medio, I.alto] }, uEje: { value: [I.ejes[0], I.ejes[1], I.radio, 0] } });

// Por dónde gira cada pieza cuando se queda colgando: [eje, borde de la caja al que va sujeta]. x, y, z: -1, 0 o 1
export const BISAGRA = [['x', [0, 1, -1]], ['z', [1, 0, 0]], ['z', [-1, 0, 0]], ['y', [0, 0, 1]], ['y', [0, 0, 1]], ['x', [0, 1, 1]]];

/** Las mallas de las seis piezas, sacadas del coche de una pasada: por cada una { chapa, resto, centro, medidas } en ejes del coche, o null si ahí no hay nada */
export function sacarPiezas(bin) {
  const I = bin.info, S = PARTES.map(() => ({ caja: [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]], chapa: null, resto: null })), lista = () => ({ P: [], N: [], D: [], X: [] });
  const abrir = (nombre, pz, cual) => {
    const d = I.partes[nombre]; if (!d?.ni) return; const q = pieza(bin, d, 4), { p, n, o, i: X } = q, nv = p.length / 3, de = new Int8Array(nv), nuevo = new Int32Array(nv * 2).fill(-1); for (let j = 0; j < nv; j++) de[j] = parteDe(I, p[j * 3], p[j * 3 + 1], p[j * 3 + 2]);
    for (let i = 0; i < X.length; i += 3) {
      const k = de[X[i]]; if (k < 0 || de[X[i + 1]] !== k || de[X[i + 2]] !== k) continue; const Z = S[k], L = Z[cual] ||= lista(), [a, b] = Z.caja;
      // Dos caras: la chapa y, un dedo por dentro, su revés negro
      for (let cara = 0; cara < 2; cara++) for (let v = 0; v < 3; v++) { const j = X[i + (cara ? 2 - v : v)], c = j * 2 + cara; let m = nuevo[c]; if (m < 0) { m = nuevo[c] = L.P.length / 3; for (let e = 0; e < 3; e++) { const x = p[j * 3 + e], u = n[j * 3 + e]; L.P.push(cara ? x - u * .012 : x); L.N.push(cara ? -u : u); if (x < a[e]) a[e] = x; if (x > b[e]) b[e] = x; } L.D.push(cara ? o[j] * .5 : o[j], cara ? NEGRO : pz, 0, 0); } L.X.push(m); }
    }
  };
  abrir('pintura1', 0, 'chapa'); PZ.forEach((n, i) => { if (!DENTRO.has(n)) abrir(n + '1', i, 'resto'); });
  const G = (q, dat) => { if (!q) return null; const g = new BufferGeometry(), nv = q.P.length / 3; g.setAttribute('position', new BufferAttribute(new Float32Array(q.P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(q.N), 3)); if (dat) g.setAttribute('aDat', new BufferAttribute(new Uint8Array(q.D), 4)); else g.setAttribute('aO', new BufferAttribute(Uint8Array.from({ length: nv }, (_, i) => q.D[i * 4]), 1, true)); g.setIndex(new BufferAttribute(nv > 65535 ? new Uint32Array(q.X) : new Uint16Array(q.X), 1)); g.computeBoundingSphere(); g.quieta = 1; return g; };
  return S.map(({ caja: [a, b], chapa, resto }) => chapa ? { chapa: G(chapa, false), resto: G(resto, true), centro: a.map((v, e) => (v + b[e]) / 2), medidas: a.map((v, e) => b[e] - v) } : null);
}
