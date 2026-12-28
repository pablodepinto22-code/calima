// Cómo se ve cada sitio de la calle: la parrilla pintada, la barrera, el semáforo, el arco, el toldo de cada tienda… Un dibujo distinto por maniobra.
// Ejes de cada obra: z hacia donde va la calle, x a la izquierda. El pie derecho siempre cae en la acera, y sobre el carril contrario no hay nada en las tiendas.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, Vector4 } from './three.min.js';
import { crearFaro } from './urbe.js';
import { DIBUJO } from './estilo.js';
import { material } from './materiales.js';
import { lienzo, textura } from './texturas.js';

const NEGRO = [.045, .04, .07], HIERRO = [.16, .15, .22], BLANCO = [.95, .92, .84], ROJO = [1, .16, .2], AMBAR = [1, .62, .1], VERDE = [.12, .9, .7], MADERA = [.42, .25, .13], GOMA = [.07, .07, .09];
const rgb = h => [1, 3, 5].map(k => (parseInt(h.slice(k, k + 2), 16) / 255) ** 2.2), brilla = (c, k = 1.7) => c.map(v => v * k), sombra = (c, k) => c.map(v => v * k);
const obra = () => ({ p: [], c: [], i: [] });
const CARAS = [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], .92], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0], .8], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1], .7], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], .7], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0], 1.1], [[1, 0, 1], [0, 0, 1], [0, 0, 0], [1, 0, 0], .5]];
// Caja centrada en x y z, con la base en y. `vira`: giro sobre su eje vertical
function caja(o, x, y, z, w, h, l, c, vira = 0) {
  const s = Math.sin(vira), k = Math.cos(vira); for (const [a, b, d, e, luz] of CARAS) { const n = o.p.length / 3; for (const q of [a, b, d, e]) { const u = (q[0] - .5) * w, v = (q[2] - .5) * l; o.p.push(x + u * k + v * s, y + q[1] * h, z - u * s + v * k); o.c.push(c[0] * luz, c[1] * luz, c[2] * luz); } o.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
}
const cilindro = (o, x, y, z, r, h, c, n = 10, tapa = c) => { for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832, q = o.p.length / 3, luz = .68 + .3 * Math.cos(a - .6); for (const [g, f] of [[a, 0], [b, 0], [b, 1], [a, 1]]) { o.p.push(x + Math.sin(g) * r, y + f * h, z + Math.cos(g) * r); o.c.push(...sombra(c, luz)); } o.i.push(q, q + 1, q + 2, q, q + 2, q + 3); const t = o.p.length / 3; for (const [u, v] of [[0, 0], [Math.sin(a), Math.cos(a)], [Math.sin(b), Math.cos(b)]]) { o.p.push(x + u * r, y + h, z + v * r); o.c.push(...tapa); } o.i.push(t, t + 1, t + 2); } };
const raya = (o, x, z, w, l, c, vira = 0) => caja(o, x, .012, z, w, .02, l, c, vira);
const cono = (o, x, z) => { caja(o, x, 0, z, .5, .05, .5, NEGRO); caja(o, x, .05, z, .32, .25, .32, AMBAR); caja(o, x, .30, z, .22, .16, .22, BLANCO); caja(o, x, .46, z, .13, .2, .13, AMBAR); };
const bidonFuego = (o, x, z) => { cilindro(o, x, 0, z, .34, .95, HIERRO); caja(o, x, .8, z, .5, .35, .5, [2.6, .9, .12], .4); caja(o, x, 1.05, z, .3, .45, .3, [3, 1.6, .3], 1); };
const flecha = (o, z, c, x = 0) => { for (const l of [-1, 1]) raya(o, x + l * .62, z, 1.6, .34, c, l * .75); };
const bandera = (o, x, z, c) => { cilindro(o, x, 0, z, .07, 4.6, BLANCO, 6); caja(o, x, 3.2, z - .8, .06, 1.3, 1.5, c); caja(o, x, 3.75, z - .8, .08, .25, 1.5, NEGRO); };

const PRUEBAS = {
  parrilla(o, a, c) { for (const [x, z] of [[-2.7, 0], [2.7, 0], [-2.7, 9], [2.7, 9]]) { raya(o, x, z + 2.5, 2.3, .22, BLANCO); for (const l of [-1, 1]) raya(o, x + l * 1.1, z + 1.7, .16, 1.6, BLANCO); } for (const l of [-1, 1]) { caja(o, l * a, 0, 13, .4, 5.9, .4, NEGRO); caja(o, l * a, .4, 13, .5, .9, .5, c); } caja(o, 0, 5.9, 13, a * 2 + .5, .45, .5, NEGRO); for (let k = -2; k <= 2; k++) { caja(o, k * .9, 5.1, 13, .7, .8, .4, NEGRO); caja(o, k * .9, 5.25, 12.75, .5, .5, .12, brilla(ROJO, 2)); } },
  semaforo(o, a) { for (let k = 0; k < Math.floor(a * 2 / .8); k++) for (const f of [0, 1]) raya(o, -a + .4 + k * .8, 3.6 + f * .8, .78, .78, (k + f) % 2 ? BLANCO : NEGRO); caja(o, -a - .4, 0, 5, .32, 5.6, .32, NEGRO); caja(o, -a / 2 - .2, 5.4, 5, a + .6, .24, .24, NEGRO); caja(o, 0, 3.7, 5, 1.0, 2.0, .5, NEGRO); },
  radar(o, a) { for (let k = 0; k < 6; k++) raya(o, 0, -14 + k * 2.6, a * 1.7, .3 + k * .1, k % 2 ? AMBAR : BLANCO); caja(o, -a - .4, 0, 0, .34, 5.8, .34, NEGRO); caja(o, -a * .55, 5.6, 0, a * .95, .26, .26, NEGRO); caja(o, -a * .2, 4.5, 0, 1.7, 1.1, .8, HIERRO); caja(o, -a * .2, 4.75, -.45, .7, .6, .14, brilla(AMBAR, 2.2)); for (let k = 0; k < 3; k++) caja(o, -a - .4, .5 + k * 1.3, 0, .42, .65, .42, k % 2 ? BLANCO : ROJO); },
  arco(o, a) { for (const l of [-1, 1]) { caja(o, l * a, 0, 0, .5, 6.4, .5, NEGRO); for (let k = 0; k < 4; k++) caja(o, l * a, .5 + k * 1.45, 0, .62, .7, .62, k % 2 ? BLANCO : brilla(VERDE, 1.4)); } caja(o, 0, 6.4, 0, a * 2 + .5, .5, .5, NEGRO); for (let k = 0; k < 3; k++) flecha(o, -9 + k * 2.6, brilla(VERDE, 1.2)); },
  derrape(o, a, c) { const n = 14; for (let k = 0; k < n; k++) { const g = k / n * 6.2832; raya(o, Math.sin(g) * 3.7, Math.cos(g) * 3.7, .34, 1.25, k % 2 ? brilla(c, 1.3) : BLANCO, g + 1.5708); } for (const l of [-1, 1]) for (const z of [-7, 7]) bidonFuego(o, l * (a + .4), z); for (const l of [-1, 1]) for (let k = 0; k < 4; k++) { cilindro(o, l * (a + .5), 0, -3.6 + k * 2.4, .42, .34, GOMA, 9, HIERRO); cilindro(o, l * (a + .5), .36, -3.6 + k * 2.4, .42, .34, k % 2 ? BLANCO : GOMA, 9, HIERRO); } },
  barrera(o, a, c) { for (const l of [-1, 1]) { caja(o, l * a, 0, 6, .5, 1.5, .5, NEGRO); caja(o, l * a, 1.5, 6, .34, .3, .34, brilla(ROJO, 2.4)); bidonFuego(o, l * (a + .7), 10); } for (let k = 0; k < 2; k++) flecha(o, -6 + k * 3, c); },
  toque(o, a, c) { const x = -Math.min(2.6, Math.max(2.2, a - 1.5)); for (const l of [-1, 1]) { raya(o, x + l * 1.35, 0, .18, 5.6, c); raya(o, x, l * 2.8, 2.9, .18, c); } for (let k = 0; k < 2; k++) flecha(o, -9 + k * 2.6, brilla(c, 1.3), x); bandera(o, -a - .5, 1, c); },
  lado(o, a, c) { const x = -Math.max(2.2, a - 1.5) + 2.9; for (const z of [-2.7, 2.7]) raya(o, x, z, 2.4, .2, BLANCO); for (const l of [-1, 1]) raya(o, x + l * 1.2, 0, .2, 5.4, BLANCO); for (const z of [-4, 4]) bandera(o, -a - .5, z, c); },
  hilo(o, a) { for (const l of [-1, 1]) { cilindro(o, l * a, 0, 0, .16, 2.6, BLANCO, 8); caja(o, l * a, 2.6, 0, .42, .42, .42, brilla([1, .8, .3], 2), .78); } for (let k = 0; k < Math.floor(a * 2 / .8); k++) for (const f of [0, 1]) raya(o, -a + .4 + k * .8, f * .8 - .4, .78, .78, (k + f) % 2 ? BLANCO : NEGRO); },
  cruzado(o, a) { for (let k = 0; k < 7; k++) { const x = (k / 6 * 2 - 1) * a * .9; caja(o, x, .02, 8, .5, .1, .12, ROJO, k); caja(o, x, .1, 8, .22, .26, .22, brilla(ROJO, 3), k); } for (const l of [-1, 1]) { raya(o, 0, 0, .5, 7, AMBAR, l * .7); caja(o, l * a, 0, 8, .4, 1.1, .4, NEGRO); } },
};
// Toldo en voladizo sobre el carril, con el color de la tienda. Lo de dentro cuenta de qué es
function toldo(o, c) { for (const z of [-3.6, 3.6]) caja(o, -3.8, 0, z, .3, 4.5, .3, NEGRO); caja(o, -.9, 4.4, 0, 6.2, .3, 8, sombra(c, .55)); for (const z of [-4, 4]) caja(o, -.9, 4.36, z, 6.3, .16, .16, brilla(c, 2)); caja(o, 2.2, 4.36, 0, .16, .16, 8, brilla(c, 2)); for (const z of [-2.8, 2.8]) for (const l of [-1, 1]) raya(o, l * 1.7, z, .5, .5, c); for (const z of [-3.2, 3.2]) raya(o, 0, z, 4, .16, c); }
const TIENDA = {
  taller(o, c) { for (const z of [-1.5, 1.5]) { caja(o, -2.0, 0, z, .34, 3.2, .4, c); caja(o, -1.2, .02, z, 1.6, .12, .2, HIERRO); } caja(o, -4.7, 0, -1.6, .8, 1.3, 1.8, ROJO); for (let k = 0; k < 4; k++) caja(o, -4.28, .2 + k * .28, -1.6, .06, .05, 1.5, BLANCO); for (let k = 0; k < 4; k++) cilindro(o, -4.7, k * .3, 1.8, .44, .28, GOMA, 10, HIERRO); },
  pintura(o, c) { const T = [c, [.1, .5, 1], [1, .75, .1], [.2, .85, .3], [.6, .2, 1], [1, .3, .1]]; T.forEach((q, k) => { cilindro(o, -4.4 - (k % 2) * .5, 0, -3 + k * 1.2, .3, .9, HIERRO, 9, brilla(q, 1.3)); caja(o, -4.4 - (k % 2) * .5, .3, -3 + k * 1.2, .64, .28, .64, q); }); for (let k = 0; k < 9; k++) caja(o, -3.7, 1.3, -3.2 + k * .8, .05, 3.1, .5, sombra(T[k % 6], .8)); },
  ruedas(o) { for (let k = 0; k < 3; k++) for (let j = 0; j < 4 - k; j++) cilindro(o, -4.6, j * .32, -2.8 + k * 1.1, .48, .3, GOMA, 12, [.6, .6, .66]); for (let k = 0; k < 10; k++) { const g = k / 10 * 6.2832; caja(o, -4.6, 1.9 + Math.sin(g) * 1.3, 2.2 + Math.cos(g) * 1.3, .5, .5, .5, GOMA); if (k % 2) caja(o, -4.6, 2.05 + Math.sin(g) * .6, 2.2 + Math.cos(g) * .6, .2, .25, .25, brilla([1, .5, .1], 1.4)); } },
  luces(o) { const T = ['#ff2f78', '#2aa8ff', '#a8ff2a', '#ffc21a', '#a54aff', '#19e0c4', '#ff5a1a']; for (let k = 0; k < 6; k++) { const q = brilla(rgb(T[k]), 2.2), z = 6 + k * 2; for (const l of [-3.4, 3]) caja(o, l, 0, z, .14, 3.9, .14, q); caja(o, -.2, 3.8, z, 6.5, .14, .14, q); } /* el túnel */ T.forEach((h, k) => caja(o, -4.1, .2, -3 + k, .12, 3.6 - (k % 3) * .6, .12, brilla(rgb(h), 2.6))); },
  piezas(o, c) { caja(o, -4.6, 0, 0, .7, .9, 5, HIERRO); for (const z of [-1.7, 1.7]) caja(o, -4.6, .9, z, .1, .7, .1, NEGRO); caja(o, -4.6, 1.6, 0, .75, .1, 4.4, c); for (const z of [-2.2, 2.2]) caja(o, -4.6, 1.35, z, .85, .6, .08, NEGRO); caja(o, -4.6, 2.3, 0, 1, .16, 1.5, brilla(c, 1.2)); },
  coches(o, c) { for (let k = 0; k < 5; k++) { cilindro(o, -4.4, 0, -4 + k * 2, .05, 3.2, BLANCO, 6); caja(o, -4.4, 2.3, -4.4 + k * 2, .05, .8, .8, k % 2 ? c : ROJO); } caja(o, -4.9, 0, 0, .3, 2.2, 1.6, NEGRO); caja(o, -4.72, .9, 0, .05, 1, 1.3, brilla(c, 1.6)); },
  equipo(o, c) { for (let k = 0; k < 22; k++) { const g = k / 22 * 6.2832; raya(o, Math.sin(g) * 2.6, Math.cos(g) * 2.6, .4, .8, NEGRO, g + 1.5708); } /* de quien ya quemó rueda aquí */ caja(o, -4.6, 0, 0, .9, 1.1, 5, MADERA); caja(o, -4.6, 1.1, 0, 1.1, .1, 5.2, [.7, .45, .25]); for (let k = 0; k < 4; k++) { cilindro(o, -3.7, 0, -1.8 + k * 1.2, .06, .7, HIERRO, 6); cilindro(o, -3.7, .7, -1.8 + k * 1.2, .25, .1, c, 9); } for (let k = 0; k < 8; k++) caja(o, -4.8, 1.2, -2.2 + k * .6, .14, .42, .14, brilla([[1, .4, .1], [.1, .9, .5], [.9, .8, .2]][k % 3], 1.2)); for (let k = 0; k < 9; k++) caja(o, -1, 4.0 + (k % 2) * .12, -3.6 + k * .9, .16, .2, .16, brilla([1, .75, .35], 2.4)); },
  emisora(o, c) { for (const [x, z] of [[-5.2, -.6], [-4.2, -.6], [-5.2, .6], [-4.2, .6]]) caja(o, x, 0, z, .1, 10, .1, HIERRO); for (let k = 0; k < 9; k++) { caja(o, -4.7, 1 + k * 1.05, -.6, 1.05, .08, .08, k % 2 ? ROJO : BLANCO); caja(o, -4.7, 1 + k * 1.05, .6, 1.05, .08, .08, k % 2 ? ROJO : BLANCO); } caja(o, -4.7, 10, 0, .4, .5, .4, brilla(ROJO, 3.5)); for (const z of [-2.6, 2.6]) { caja(o, -4.6, 0, z, .9, 2, 1, NEGRO); for (const y of [.25, 1.1]) caja(o, -4.12, y, z, .06, .62, .62, c); } },
  ferri(o, c) { for (let k = 0; k < 7; k++) raya(o, 0, -4 + k * 1.35, 4.4, .55, k % 2 ? AMBAR : NEGRO); for (const z of [-3, 0, 3]) { cilindro(o, -4.4, 0, z, .3, .7, NEGRO, 9); cilindro(o, -4.4, .7, z, .42, .16, NEGRO, 9); } cilindro(o, -5.2, 0, 1.4, .09, 7, BLANCO, 6); caja(o, -5.2, 6.4, .7, .06, .9, 1.5, brilla([.1, .5, 1], 1.2)); for (let k = 0; k < 3; k++) { cilindro(o, -4.2, 1.8 + k * .9, -1.6, .1, .7, [1, .4, .1], 6); } },
  escuela(o, c) { for (let k = 0; k < 6; k++) for (const l of [-1, 1]) cono(o, l * 2.1, -10 + k * 2.2); caja(o, -4.6, 0, 1, .16, 2.6, 2.6, [.05, .22, .16]); caja(o, -4.6, 2.6, 1, .24, .14, 2.8, MADERA); for (let k = 0; k < 4; k++) caja(o, -4.5, .7 + k * .45, 1, .05, .08, 1.9 - k * .3, BLANCO); },
  gasolina(o, c) { for (const z of [-2.2, 2.2]) { caja(o, -3.6, 0, z, .8, 1.9, 1.1, BLANCO); caja(o, -3.16, 1.05, z, .06, .55, .8, brilla(c, 1.6)); caja(o, -3.6, 1.9, z, .9, .2, 1.2, c); caja(o, -3.12, .3, z + .4, .1, .8, .12, NEGRO); } caja(o, -5, 0, -5, .3, 5.6, 1.4, NEGRO); for (let k = 0; k < 3; k++) caja(o, -4.82, 2.4 + k, -5, .05, .6, 1.1, brilla(k ? BLANCO : c, 1.2)); },
};

// Rótulos: todos los nombres en una hoja. Celdas de 512 x 64
const ROTULOS = new Map(); let hoja = null, pincel = null;
function celda(txt, color) {
  if (!hoja) { const [c, g] = lienzo(1024, 1024); hoja = textura(c, { aniso: 4 }); pincel = g; }
  const k = txt + color; let n = ROTULOS.get(k); if (n !== undefined) return n; n = ROTULOS.size % 32; ROTULOS.set(k, n); const x = n % 2 * 512, y = Math.floor(n / 2) * 64, g = pincel;
  g.fillStyle = '#17131f'; g.fillRect(x, y, 512, 64); g.fillStyle = color; g.fillRect(x, y + 56, 512, 8); g.fillStyle = '#fff4e2'; g.font = 'italic 800 50px "Saira Extra Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt.toUpperCase(), x + 256, y + 30, 490); hoja.needsUpdate = true; return n;
}
function rotulo(n, w, x, y, z) {
  const h = w / 8, u0 = n % 2 * .5 + .002, u1 = u0 + .496, v1 = 1 - Math.floor(n / 2) / 16 - .001, v0 = v1 - .0605, g = new BufferGeometry(), p = [], uv = [], ix = [];
  for (const l of [-1, 1]) { const b = p.length / 3; for (const [a, c] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(x + a * l * w / 2, y + c * h, z + l * .06); uv.push(a < 0 ? u0 : u1, c ? v1 : v0); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g;
}
const cerrar = o => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(o.p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(o.c), 3)); g.setIndex(o.i); if (!DIBUJO) g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
const VISTA = 260; // metros a los que se levantan

const VISTO = { value: new Vector4() };
export function crearSitios(escena) {
  const pinta = DIBUJO ? new MeshBasicMaterial({ vertexColors: true }) : material({ vertexColors: true, roughness: .55, metalness: .15 }, { sol: false, clave: 'sitios', uniforms: { uVista: VISTO }, parches: { // chapa pintada con roña abajo; lo que pasa de blanco es luz
    vPars: 'varying vec3 vP, vO;', vFin: 'vP = (modelMatrix * vec4(position, 1.)).xyz; vO = position;', fPars: 'varying vec3 vP, vO; uniform sampler2D uRuido; uniform vec4 uVista; float gLuz = 0., gRo;',
    albedo: 'if (uVista.w > 0. && vO.y > .2 && dot(vP - cameraPosition, normalize(uVista.xyz - cameraPosition)) < distance(uVista.xyz, cameraPosition) - 2.3) discard; /* en la tienda, lo que queda delante del coche no se dibuja */ float mx = max(vColor.r, max(vColor.g, vColor.b)); gLuz = step(1.12, mx); vec3 r1 = texture2D(uRuido, vec2(vP.x + vP.z, vP.y) * .23).rgb, r2 = texture2D(uRuido, vec2(vP.x + vP.z, vP.y * .35) * .9).rgb; gRo = smoothstep(.50, .74, r1.r * .6 + r2.g * .5 + .14 * smoothstep(1.2, 0., vO.y)); vec3 pin = mix(vec3(dot(vColor.rgb, vec3(.333))), vColor.rgb, .82) * .60 * (.80 + .4 * r2.r); diffuseColor.rgb = mix(mix(pin, vec3(.060, .040, .028), gRo * .72), vec3(.02), gLuz);',
    rugosidad: 'roughnessFactor = mix(.46, .92, gRo);', metal: 'metalnessFactor = .18 * (1. - gRo);', emision: 'totalEmissiveRadiance += vColor.rgb * gLuz * 1.5 + diffuseColor.rgb * uFarolas * .16 * smoothstep(-.5, 4., vO.y);' } }); let letra = null, grupo = null, L = [], faro = null, meta = null;
  // La obra se levanta la primera vez que te acercas: casi todas quedan lejos
  function levantar(q) {
    const s = q.s, o = obra(), c = rgb(s.color), tienda = s.clase === 'tienda', a = tienda ? 3.2 : s.ancho / 2 + .8, g = q.g; if (tienda) { if (s.tienda !== 'escuela') toldo(o, c); TIENDA[s.tienda](o, c); } else PRUEBAS[s.gesto](o, a, c);
    letra ||= new MeshBasicMaterial({ color: 0xffffff }); const n = celda(tienda ? s.nombre : s.que, s.color); letra.map = hoja; const cuerpo = new Mesh(cerrar(o), pinta);
    const W = tienda ? 5.6 : 4.4, [x, y, z] = tienda ? s.tienda === 'escuela' ? [-3.4, 3, 1] : [-.9, 4.8, -4] : { parrilla: [0, 6.4, 13], arco: [0, 6.95, 0], semaforo: [-a / 2, 5.7, 5], radar: [-a * .5, 5.95, 0] }[s.gesto] || [-a - .4, 3.4, s.gesto === 'barrera' ? 6 : 0];
    if (!['parrilla', 'arco', 'semaforo', 'radar'].includes(s.gesto) && !tienda) { const p = obra(); caja(p, x, 0, z, .22, y, .22, NEGRO); g.add(new Mesh(cerrar(p), pinta)); } g.add(cuerpo, new Mesh(rotulo(n, W, x, y, z), letra));
    if (s.gesto === 'barrera') { const m = obra(), k = Math.floor(a * 2 / .9); for (let i = 0; i < k; i++) caja(m, (i - (k - 1) / 2) * .9, -.14, 0, .9, .28, .12, i % 2 ? BLANCO : ROJO); q.movil = new Mesh(cerrar(m), pinta); q.movil.position.set(0, 1.0, 6); }
    if (s.gesto === 'hilo') { const m = obra(); caja(m, 0, -.05, 0, a * 2, .1, .03, brilla(BLANCO, 1.6)); q.movil = new Mesh(cerrar(m), pinta); q.movil.position.y = 1.15; }
    if (s.gesto === 'semaforo') { q.luces = [ROJO, VERDE].map((r, i) => { const m = obra(); caja(m, 0, 4.95 - i * .95, 4.72, .62, .62, .12, brilla(r, 3)); const n = new Mesh(cerrar(m), pinta); n.visible = !i; g.add(n); return n; }); }
    if (q.movil) g.add(q.movil); q.hecho = true;
  }
  const quitar = () => { if (grupo) { escena.remove(grupo); grupo.traverse(o => o.geometry?.dispose()); } if (faro) { escena.remove(faro); faro.geometry.dispose(); faro.material.dispose(); } grupo = faro = meta = null; L = []; };
  return {
    poner(lista, P) {
      quitar(); if (!lista?.length) return; grupo = new Group(); L = lista.map(s => { const g = new Group(), y = P.altura(s.x, s.z), sn = Math.sin(s.rumbo) * 5, c = Math.cos(s.rumbo) * 5; g.position.set(s.x, y, s.z); g.rotation.set(-Math.atan((P.altura(s.x + sn, s.z + c) - P.altura(s.x - sn, s.z - c)) / 10), s.rumbo, 0, 'YXZ'); g.visible = false; grupo.add(g); return { s, g, hecho: false, movil: null, vuela: 0 }; }); escena.add(grupo);
    },
    /** Lo que se rompe al pasar: la barrera sale volando y el hilo se suelta */
    romper(id) { const q = L.find(o => o.s.id === id); if (q?.movil) q.vuela = .001; },
    /** El coche que se está enseñando, o null */
    enseñar(p) { if (p) VISTO.value.set(p.x, p.y + .6, p.z, 1); else VISTO.value.w = 0; },
    actualizar(e, camara, dt) {
      if (!grupo) return; const { x, z } = camara.position, d = e.destino || null; let nuevas = 0;
      for (const q of L) { const l = (q.s.x - x) ** 2 + (q.s.z - z) ** 2, ve = l < VISTA * VISTA; if (ve && !q.hecho && nuevas < 1) { nuevas++; levantar(q); } q.g.visible = ve && q.hecho; if (q.vuela) { q.vuela += dt; const v = q.vuela, m = q.movil; if (q.s.gesto === 'barrera') { m.position.set(0, 1 + 7 * v - 5 * v * v, 6 + 16 * v); m.rotation.set(v * 9, v * 2, v * 3); } else m.scale.x = Math.max(.02, 1 - v * 4); if (v > 1.6) m.visible = false; } }
      const s = e.trato?.sitio; if (s?.gesto === 'semaforo') { const q = L.find(o => o.s === s); if (q?.luces) { const v = e.trato.avance >= .6; q.luces[0].visible = !v; q.luces[1].visible = v; } }
      if (d !== meta) { if (faro) { escena.remove(faro); faro.geometry.dispose(); faro.material.dispose(); faro = null; } meta = d; if (d) { faro = crearFaro(d.color, { alto: 90, radio: 2.2 }); faro.position.set(d.x, L.find(q => q.s === d)?.g.position.y || 0, d.z); escena.add(faro); } } if (faro) faro.visible = e.abierto !== false; // ya has llegado: no hace falta. El haz solo señala adónde vas
    },
  };
}
