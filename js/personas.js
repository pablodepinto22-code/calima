// Los personajes: quién es quién, sus posturas y sus gestos, y los actores que se mueven por la calle y salen en las tarjetas.
// Cada uno es una sola malla con huesos (la hace persona-malla.js), así que cuesta una llamada de dibujo.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, DepthTexture, Euler, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, NearestFilter, NoColorSpace, PerspectiveCamera, PlaneGeometry, Quaternion, RepeatWrapping, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget } from './three.min.js';
import { material, uniformes as COMUNES } from './materiales.js';
import { GLSL_PBR, PBR } from './pbr.js';
import { CINTURA, CODO, CY, H, hacerMalla, HOMBRO, HUESOS as NOMBRES, lin, NUCA, pieza } from './persona-malla.js';
import { fichaDe, NUEVA } from './aspecto.js';
import { aspectoDe } from './caras.js';
import { hayGente, tejerGente, leerGente, pedirLamina, prepararGente } from './gente.js';

const HUESOS = NOMBRES.length, { bola, tubo, curva, torno, aro, con, osc, METAL, NEGRO } = pieza, TAU = Math.PI * 2;

// --- Quién es quién --------------------------------------------------------------------
const herramienta = (o, q, L) => con(o, H.ANTE_D, [-q.hx, HOMBRO[1] + CODO, 0]) && L();
const GENTE3 = {
  guaci: { real: { cuerpo: 'guaci', piel: 'el2', ojo: 'cafe', pelo: 'afro' }, piel: '#a4653d', ojos: '#4a2a14', cejas: '#241712', labio: '#8a4636', cara: .97, menton: .8, mofletes: .5, ojo: 1.06, marcas: ['pecas'], pelo: ['rizado', '#2a1a14'], gorro: ['cascos', '#3fe6d2', '#17131f'], ropa: ['cazadora', '#ffc21a', '#d9870c'], camiseta: '#fff0d2', canesu: 1, abre: .26, parche: '#3fe6d2', quijada: .3, mandibula: .34, pantalon: '#2b4a6b', zapato: '#2fcfbd', ancho: .96, alto: .95, pose: 'firme' },
  candelaria: { real: { cuerpo: 'candelaria', piel: 'ella3', mujer: 1, ojo: 'cafe', bota: 1, pelo: 'mono', mechas: 0, prenda: 'peto', trae: 'llave' }, piel: '#c98a5e', ojos: '#6b4522', cejas: '#d9d6cf', labio: '#a04f45', cara: 1.0, mandibula: .24, mofletes: .9, menton: .7, nariz: 1.1, rubor: .5, pelo: ['mono', '#e6e2da', '#ff6a2b'], gorro: ['cinta', '#ff6a2b'], gafas: ['redondas', '#2a2233'], ropa: ['camiseta', '#e9dcc3'], pantalon: '#1f8a86', zapato: '#5a3420', gordo: 1.10, cadera: 1.12, pecho: 1, ancho: .92, alto: .92, pose: 'caderas',
    extra(o, q) { con(o, H.PECHO, [0, 0, 0], (x, y) => [H.CADERA, Math.min(1, Math.max(0, (1.04 - y) / .14))]); torno(o, [[.90, .182, .140], [1.0, .178, .142], [1.10, .176, .150, .004], [1.20, .160, .160, .010], [1.245, .112, .154, .012]].map(([y, a, b, z = 0]) => [y, a, b, z]), lin('#1f8a86'), { nu: 36 }); bola(o, [0, 1.13, .158], [.062, .046, .010], lin('#156662'), { e: .5, nu: 16 }); for (const l of [-1, 1]) { tubo(o, curva([[l * .085, 1.23, .135, .020, .008], [l * .108, 1.33, .112, .020, .008], [l * .112, 1.415, .02, .020, .008], [l * .095, 1.36, -.095, .020, .008], [l * .07, 1.20, -.125, .020, .008]], 3), lin('#156662'), { nu: 8 }); bola(o, [l * .085, 1.23, .150], [.012, .012, .008], pieza.ORO); }
      herramienta(o, q, () => { tubo(o, [[0, -.292, -.12, .0105], [0, -.292, .13, .0105]], METAL, { nu: 8 }); aro(o, [0, -.292, .160], .026, .0105, METAL, { gy: 1.57, arco: 4.8, desde: 2.2 }); }); } },
  yaiza: { real: { cuerpo: 'yaiza', piel: 'ella', mujer: 1, ojo: 'verde', pelo: 'coleta' }, piel: '#d8986a', ojos: '#2f9a4a', cejas: '#1c1416', labio: '#d11f5b', labios: 1.25, sombraOjos: '#3a1230', pestanas: 1, cara: .94, mandibula: .50, quijada: .15, pomulos: 1.4, nariz: .85, ojo: 1.08, gordaCeja: 1.05, marcas: ['cicatriz'], pelo: ['coleta', '#1c1416', '#ff2f7d'], pendiente: 'aros', ropa: ['cazadora', '#ff2f7d', '#1d1b26'], camiseta: '#1d1b26', solapa: '#1d1b26', altoCuello: .05, abre: .34, pantalon: '#22202c', zapato: '#fff0d2', suela: '#ff2f7d', guante: '#1d1b26', medioGuante: 1, parche: '#ffc92e', vuelta: '#1d1b26', ancho: .90, talle: .86, cadera: 1.08, pecho: .9, brazo: .9, cuello: .88, alto: .97, pose: 'cruza' },
  doramas: { real: { cuerpo: 'doramas', piel: 'el2', ojo: 'azul', bota: 1 }, piel: '#b0714a', ojos: '#3c6a86', cejas: '#2b2420', cara: 1.08, mandibula: .16, quijada: 1, nariz: 1.3, nariz2: 1.35, menton: 1.4, gordaCeja: 1.5, ojo: .92, marcas: ['cicatriz'], pelo: ['corto', '#2b2420'], gorro: ['marinero', '#ffc21a', '#e09a08'], barba: ['larga', '#2b2420'], lana: 1, ropa: ['abrigo', '#1f4a68', '#12303f'], solapa: '#2b5f80', altoCuello: .055, camiseta: '#d7c39a', abre: .36, botones: 2, pantalon: '#2a2a35', zapato: '#4a2f1c', guante: '#4a2f1c', ancho: 1.34, gordo: 1.20, brazo: 1.30, cuello: 1.35, alto: 1.10, pose: 'cruza' },
  tino: { real: { cuerpo: 'tino', piel: 'el2', ojo: 'miel', bota: 1, prenda: 'peto', trae: 'martillo' }, piel: '#dca07a', ojos: '#8a4a14', cejas: '#5b3420', labio: '#a85a48', cara: 1.08, mandibula: .14, quijada: .9, mofletes: 1, nariz: 1.35, nariz2: 1.4, gordaCeja: 1.6, ojo: .95, rubor: .6, marcas: ['tizne'], pelo: ['calvo'], barba: ['mostacho', '#7a4326'], gafas: ['frente', '#ff7a14'], pendiente: 'bolitas', ropa: ['chaleco', '#e8680c', '#8f3d04'], camiseta: '#33363a', pantalon: '#e8680c', zapato: '#2a211c', cargo: 1, tatuaje: '#22303c', brazo: 1.42, ancho: 1.24, gordo: 1.24, cuello: 1.35, alto: 1.02, pose: 'puno',
    extra(o, q) { herramienta(o, q, () => { tubo(o, [[0, -.292, -.13, .0145], [0, -.292, .16, .0145]], lin('#8a5a34'), { nu: 9 }); bola(o, [0, -.292, .195], [.038, .070, .036], METAL, { e: .45, nu: 16, nv: 10 }); }); } },
  nira: { real: { cuerpo: 'nira', piel: 'ella', mujer: 1, ojo: 'azul', bota: 1, pelo: 'bob' }, piel: '#e6b48e', ojos: '#2fa4ff', cejas: '#a8946a', labio: '#b0233f', labios: 1.2, sombraOjos: '#1b4c78', pestanas: 1, cara: .92, mandibula: .54, quijada: .1, pomulos: 1.6, nariz: .82, ojo: 1.06, gordaCeja: .85, pelo: ['bob', '#f0e3c2', '#d8c698'], pendiente: 'bolitas', ropa: ['mono', '#f2f5f7', '#2fb4ff'], camiseta: '#0f2f4a', solapa: '#2fb4ff', altoCuello: .045, zapato: '#0f2f4a', guante: '#0f2f4a', hebilla: '#2fb4ff', rodillera: '#2fb4ff', parche: '#2fb4ff', charretera: '#0f2f4a', ancho: .92, talle: .84, cadera: 1.06, pecho: .8, brazo: .88, cuello: .86, alto: 1.03, pose: 'caderas' },
  ubay: { real: { cuerpo: 'ubay', piel: 'el', ojo: 'verde', bota: 1 }, piel: '#c48a5f', ojos: '#8fdc3a', cejas: '#1d1a16', cara: .95, mandibula: .40, quijada: .5, pomulos: 1.3, gordaCeja: 1.1, pintura: '#141a12', pelo: ['flequillo', '#2b2018'], barba: ['perilla', '#2b2018'], gorro: ['capucha', '#3f6e2a'], ropa: ['abrigo', '#3f6e2a', '#22391a'], camiseta: '#1c2318', abre: .24, cargo: 1, parche: '#8fdc5a', pantalon: '#3a3724', zapato: '#3a2a1a', guante: '#1c2318', medioGuante: 1, alto: 1.04, pose: 'firme' },
  arminda: { real: { cuerpo: 'arminda', piel: 'ella2', mujer: 1, ojo: 'violeta', bota: 1, pelo: 'bob' }, piel: '#cd9670', ojos: '#8a5cff', cejas: '#6d7178', labio: '#8a2a48', labios: 1.05, sombraOjos: '#3b2560', pestanas: 1, cara: .96, mandibula: .46, quijada: .3, pomulos: 1.4, menton: 1.2, gordaCeja: 1.1, marcas: ['cicatriz'], pelo: ['flequillo', '#cfd4d9', '#8f959e'], pendiente: 'piercings', ropa: ['abrigo', '#4a2f86', '#2a1c44'], solapa: '#6a45bd', altoCuello: .06, camiseta: '#17131f', abre: .34, botones: 2, boton: '#c4ccd4', charretera: '#2a1c44', pantalon: '#1c1826', zapato: '#2a1c44', guante: '#17131f', hebilla: '#c4ccd4', ancho: 1.0, talle: .90, cadera: 1.04, pecho: .7, alto: 1.05, pose: 'caderas' },
  polvo: { real: { cuerpo: 'bentor', piel: 'el3', bota: 1, trae: 'cuello' }, piel: '#8a6a48', gorro: ['casco', '#dba45f', '#fff0d2'], ropa: ['abrigo', '#a8743c', '#5a3c1e'], camiseta: '#3b2a1c', pantalon: '#4a3826', zapato: '#2a1f16', guante: '#2a1f16', hebilla: '#c4ccd4', vuelta: '#5a3c1e', botones: 1, boton: '#5a3c1e', cargo: 1, abre: .30, ancho: 1.14, gordo: 1.06, brazo: 1.10, alto: 1.12, pose: 'firme', extra: o => panuelo(o) },
  bentor: { real: { cuerpo: 'bentor', piel: 'el3', ojo: 'azul', bota: 1, trae: 'cuello' }, piel: '#dca880', ojos: '#2f7fc4', cejas: '#e6e0d2', labio: '#a0604e', cara: 1.02, mandibula: .26, quijada: .7, pomulos: 1.3, nariz: 1.15, gordaCeja: 1.3, ojo: .96, pelo: ['corto', '#ece5d6'], barba: ['larga', '#ece5d6'], ropa: ['abrigo', '#a8743c', '#5a3c1e'], camiseta: '#3b2a1c', pantalon: '#4a3826', zapato: '#2a1f16', guante: '#2a1f16', vuelta: '#5a3c1e', botones: 1, boton: '#5a3c1e', cargo: 1, abre: .30, ancho: 1.14, gordo: 1.06, brazo: 1.10, alto: 1.08, pose: 'firme', extra: o => panuelo(o) },
  tu: fichaDe(NUEVA), // quien juega: su aspecto lo pone el editor
};
const panuelo = o => { const A = lin('#ead2a2'), B = lin('#c79f63'); con(o, H.PECHO, [0, 0, 0]); torno(o, [[1.375, .150, .125, .006], [1.41, .168, .148, .006], [1.45, .160, .142, .002], [1.485, .132, .122, -.004], [1.49, .100, .092, -.006]], Object.assign((x, y, z) => Math.sin(Math.atan2(x, z) * 6 + y * 90) > .55 ? osc(A, .84) : A, { una: A }), { nu: 40, e: 1 }); aro(o, [0, 1.425, .004], .150, .022, B, { gx: 1.40, n: 30 }); con(o, H.TELA, [0, 1.42, -.13]); tubo(o, curva([[0, 0, 0, .045, .022], [.02, -.03, -.12, .060, .022], [.03, -.09, -.26, .066, .020], [.02, -.18, -.40, .054, .014]], 3), A, { nu: 12 }); tubo(o, curva([[.04, -.02, 0, .036, .018], [.09, -.08, -.13, .048, .018], [.11, -.18, -.26, .036, .012]], 3), B, { nu: 12 }); };

// --- Posturas: hombro (alza, abre, vira), codo, y lo que hacen tronco y cabeza ------------------------
// i: brazo izquierdo, d: el derecho. dedo: señala. t: tronco (inclina, gira). c: cabeza (inclina, gira, ladea)
export const POSES = {
  firme: { i: [.04, .12, .04, -.20], d: [.02, .12, .04, -.26], t: [0, 0], c: [.02, 0, 0] },
  cruza: { i: [-.66, .16, -1.20, -1.56], d: [-.80, .16, -1.20, -1.52], t: [-.04, 0], c: [.08, 0, 0] },
  caderas: { i: [.32, .76, -1.16, -1.46], d: [.32, .76, -1.16, -1.46], t: [-.03, 0], c: [-.03, .10, .05] },
  senala: { i: [.32, .76, -1.16, -1.46], d: [-1.42, .08, -.14, -.14], t: [.16, .26], c: [.12, -.18, .06], dedo: 1 },
  puno: { i: [.10, .34, 0, -.58], d: [-.52, .48, -.16, -1.22], t: [.10, .16], c: [.09, -.10, -.05] },
  abre: { i: [-.55, .62, .55, -.95], d: [-.55, .62, .55, -.95], t: [-.06, 0], c: [-.10, 0, .10] },
  encara: { i: [.25, .34, 0, -.55], d: [.25, .34, 0, -.55], t: [.26, 0], c: [-.10, 0, 0] },
  pena: { i: [.02, .11, 0, -.12], d: [.02, .11, 0, -.12], t: [.12, 0], c: [.34, .12, .05] },
  volante: { i: [-1.05, .02, -.30, -.55], d: [-1.05, .02, -.30, -.55], t: [.02, 0], c: [0, 0, 0] },
};
// Cara de cada gesto: cejas (giro, subida), boca (ancho, curva, abierta), ojos (abiertos). El ceño es lo normal aquí
export const GESTOS3 = {
  normal: { ce: .16, al: -.004, bo: [1, .3, .10], oj: 1 }, risa: { ce: .24, al: .002, bo: [1.22, 3.2, .62], oj: .78 }, serio: { ce: .42, al: -.014, bo: [.92, -1.6, .10], oj: .72 }, pena: { ce: -.34, al: .004, bo: [.82, -2.6, .12], oj: .84 },
  furia: { ce: .56, al: -.018, bo: [1.16, -2.4, .70], oj: .82 }, burla: { ce: .30, al: -.004, bo: [1.12, 2.2, .22], oj: .64 }, sorpresa: { ce: -.10, al: .020, bo: [.62, 0, .85], oj: 1.22 },
};
// Los mismos gestos en una cara de verdad: abre, sonrie, triste, cierra, abiertos, ceno, sube, pena, dientes, redonda
const REALES = { normal: [0, .09, 0, .05, 0, .15], risa: [.14, .92, 0, .20, 0, .04, .24, 0, .16], serio: [0, 0, .26, .14, 0, .70], pena: [0, 0, .66, .18, 0, 0, 0, .95], furia: [.44, 0, .28, 0, .28, 1.05, 0, 0, .16], burla: [.04, .62, 0, .22, 0, .40, 0, 0, .12], sorpresa: [.52, 0, 0, 0, .85, 0, .95] };
const POSTURA = { risa: 'abre', serio: 'cruza', furia: 'senala', burla: 'caderas', pena: 'pena', sorpresa: 'firme' };

// --- Moldes: la malla de cada cual se hace una vez -------------------------------------------------
const moldes = new Map(), usan = new Map(); // usan: cuántos actores hay de cada persona
// La gente de la Escalera son muchos y salen de uno en uno: se visten cuando hacen falta y se guardan solo los últimos
const deEscalera = [], GUARDA = 5;
function vestir(quien) {
  if (GENTE3[quien]) { const k = deEscalera.indexOf(quien); if (k >= 0 && k < deEscalera.length - 1) { deEscalera.splice(k, 1); deEscalera.push(quien); } return quien; } const a = aspectoDe(quien); if (!a) return 'tu'; GENTE3[quien] = fichaDe(a); deEscalera.push(quien);
  for (let k = 0; deEscalera.length > GUARDA && k < deEscalera.length - 1;) { const q = deEscalera[k]; if (usan.get(q)) { k++; continue; } for (const id of [q, q + '.']) { const m = moldes.get(id); m?.g.dispose(); m?.gestos?.dispose?.(); moldes.delete(id); telar.delete(id); } delete GENTE3[q]; deEscalera.splice(k, 1); } return quien;
}
const molde = (quien, ligera = false) => { quien = vestir(quien); const id = quien + (ligera ? '.' : ''); let m = moldes.get(id); if (!m) { if (hayGente() && GENTE3[quien].real) { const g = telar.get(id) || tejerGente(GENTE3[quien], ligera); telar.delete(id); let q; do q = g.next(); while (!q.done); m = q.value; } else m = hacerMalla(GENTE3[quien], ligera ? .58 : 1); moldes.set(id, m); } return m; };
// El telar: quien va a hablar se teje a ratos mientras se conduce. Hacerlo de golpe costaba más de una décima
const telar = new Map();
/** Pide a alguien. Devuelve true si ya está hecho */
function encargar(quien) { quien = vestir(quien); if (moldes.has(quien) || !hayGente() || !GENTE3[quien].real) return true; if (!telar.has(quien)) telar.set(quien, tejerGente(GENTE3[quien])); return false; }
function tejer(ms) { if (!telar.size) return; const [id, g] = telar.entries().next().value, fin = performance.now() + ms; let q; do q = g.next(); while (!q.done && performance.now() < fin); if (q.done) { telar.delete(id); moldes.set(id, q.value); } }
const MICRO_PIEL = { value: new DataTexture(new Uint8Array([128, 128, 140, 255]), 1, 1) };
const MICRO_TELA = { value: new DataTexture(new Uint8Array([128, 128, 140, 255]), 1, 1) };
MICRO_PIEL.value.needsUpdate = MICRO_TELA.value.needsUpdate = true;
async function cargarMicro(bajar, archivo, slot) {
  try {
    const bm = await createImageBitmap(await (await bajar('gente/' + archivo)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
    c.getContext('2d').drawImage(bm, 0, 0); bm.close?.();
    const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.colorSpace = NoColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    slot.value = t;
  } catch { /* sin micro-mapa: mantiene el neutro 1x1 */ }
}
/** Trae los cuerpos de verdad. Hasta entonces valen los de siempre. crudo: el archivo ya leído, para las pruebas */
export async function traerGente(bajar, grande = false, crudo = null) {
  if (hayGente()) return;
  prepararGente(bajar, grande);
  const micros = bajar && typeof createImageBitmap === 'function' && typeof document !== 'undefined'
    ? [cargarMicro(bajar, 'micro_piel.webp', MICRO_PIEL), cargarMicro(bajar, 'micro_tela.webp', MICRO_TELA)] : [];
  const [buf] = await Promise.all([crudo ? Promise.resolve(crudo) : bajar('gente/gente.bin').then(r => r.arrayBuffer()), ...micros]);
  await leerGente(buf);
  for (const m of moldes.values()) m.g.dispose(); moldes.clear(); telar.clear(); for (const k of Object.keys(fotos)) delete fotos[k]; version++;
}
export const PERSONAS = Object.keys(GENTE3), triangulos = (quien, ligera = false) => molde(quien, ligera).g.index.count / 3;
/** Cambia el aspecto de quien juega. Las tarjetas y las fotos lo notan solas */
export function vestirYo(aspecto) { GENTE3.tu = fichaDe(aspecto); for (const k of ['tu', 'tu.']) { moldes.get(k)?.g.dispose(); moldes.delete(k); telar.delete(k); } for (const k of Object.keys(fotos)) if (k.startsWith('tu')) delete fotos[k]; version++; }
let version = 0; const fotos = {}, NOCHE = new Color('#1b1a22'); // las tarjetas van sobre un fondo de estudio casi negro

const GLHUESO = `uniform highp sampler2D tGes; uniform float uGe[10]; uniform float uFilas, uReal; attribute float aG; varying vec2 vLa; vec3 conGesto(vec3 p){ if (uReal < .5 || aG < -.5) return p; int i = int(aG + .5); for (int j = 0; j < 10; j++) if (uGe[j] != 0.) p += uGe[j] * texelFetch(tGes, ivec2(i % 1024, j * int(uFilas + .5) + i / 1024), 0).xyz; return p; }
  uniform mat4 uH[${HUESOS}]; uniform vec4 uCurva; attribute vec3 aH; attribute vec2 aQ; varying vec2 vQ; varying vec3 vP; mat4 miH(){ return uH[int(aH.x + .5)] * (1. - aH.z) + uH[int(aH.y + .5)] * aH.z; } vec3 torcer(vec3 p){ float h = aH.x; if (h > ${H.BOCA - .5} && h < ${H.LABIO_I + .5}) p.y += uCurva.w * p.x + p.x * p.x * (h < ${H.BOCA + .5} ? uCurva.x : h < ${H.LABIO_S + .5} ? uCurva.y : uCurva.z); return p; }`;
// Iluminación PBR de personajes: piel con poros y SSS RGB, ojos húmedos con sombra de párpado, pelo Marschner dual-lobe, tela con sarga y brillo textil, metal, laca/visera y cuero
const LUZ = `${GLSL_PBR} uniform sampler2D tLam, tMicroPiel, tMicroTela; uniform float uReal; varying vec2 vLa, vQ; float gLum = 0., gA = 1., gShift = .5;
  // Color de la lámina: en pelo R=claridad de hebra, G=cobertura alfa, B=desplazamiento tangente y profundidad
  vec3 laminado(float q){
    if (uReal < .5 || (q > 3.5 && q < 4.5) || (q > 5.5 && q < 8.5)) return vec3(1.);
    vec3 t = texture2D(tLam, vLa).rgb;
    if (q > 1.5 && q < 2.5) {
      float h = pow(t.g, .4545);
      bool ceja = vQ.y > .02 && vQ.y < .08;
      gA = ceja ? smoothstep(.08, .82, h) * .94 : vQ.y < .015 ? smoothstep(.24, .92, h) * .92 : clamp((h - .38) / max(fwidth(h), .035) + .5, 0., 1.);
      if (gA < .04) discard;
      float l = pow(t.r, .4545); gLum = l; gShift = pow(t.b, .4545);
      return vec3(clamp(ceja ? 1.18 + (l - .5) * 1.45 : .78 + (l - .5) * 2.10 + (gShift - .5) * .26, .14, 1.85));
    }
    gLum = pow(dot(t, vec3(.3, .6, .1)), .5);
    if (q > 2.5 && q < 3.5) t = mix(t, vec3(gLum * gLum), .08); // preservar riqueza real del iris
    return t;
  }
  varying vec3 vP; uniform vec3 uFilo; uniform float uLlave;
  float granoP(vec3 p){ vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); vec4 a = vec4(0., 1., 57., 58.) + i.x + i.y * 57. + i.z * 113.; vec4 b = fract(sin(a) * 43758.5453), c = fract(sin(a + 113.) * 43758.5453); return mix(mix(mix(b.x, b.y, f.x), mix(b.z, b.w, f.x), f.y), mix(mix(c.x, c.y, f.x), mix(c.z, c.w, f.x), f.y), f.z); }
  float dGGX(float nh, float r){ float a = max(.035, r * r), a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.14159 * d * d + 1e-5); }
  vec3 fSchlick(float u, vec3 f0){ return f0 + (1. - f0) * pow(clamp(1. - u, 0., 1.), 5.); }
  // Sonda analítica de estudio/calle para reflejos nítidos en ojos, viseras, gafas, laca de casco y metal
  vec3 envRefl(vec3 r, float ro){
    float up = smoothstep(-.15, .38, r.y);
    vec3 sky = mix(vec3(.09, .085, .105), mix(vec3(.28, .34, .46), vec3(.58, .66, .80), smoothstep(.08, .85, r.y)), up);
    float s1 = smoothstep(.70 - ro * .42, .96, dot(r, normalize(vec3(-.52, .56, .64))));
    float s2 = smoothstep(.75 - ro * .40, .97, dot(r, normalize(vec3(.80, .24, .54))));
    return sky + vec3(1.55, 1.46, 1.32) * s1 + vec3(.42, .58, .86) * s2;
  }
  // Retrato PBR: llave cálida izquierda, relleno frío, hemisferio suave, contraluz y respuesta física por material
  vec3 retrato(vec3 n, vec3 v, vec3 c, vec3 PV){
    float g = vQ.y, q = uReal > .5 ? floor(vQ.x + .5) : -1.;
    vec3 L1 = normalize(vec3(-.54, .50, .68)), L2 = normalize(vec3(.82, .16, .55)), R = normalize(vec3(.68, .36, -.63));
    vec3 C1 = vec3(1.06, .98, .89), C2 = vec3(.36, .46, .64);
    if (dot(n, v) < 0.) n = -n;
    vec3 nGeo = n;
    // Rama ligera para mallas procedurales de respaldo (antes de cargar gente.bin)
    if (uReal < .5) {
      float pelo = step(.7, g), l = dot(c, vec3(.3, .6, .1));
      float piel = smoothstep(1.10, 1.35, c.r / max(c.g, .001)) * smoothstep(2.9, 2.2, c.r / max(c.g, .001)) * step(c.b, c.g) * smoothstep(.10, .20, c.r);
      float gr = granoP(vP * 210.) * .6 + granoP(vP * 90.) * .4;
      c = mix(vec3(l), c, piel > .5 ? .90 : .74) * (.86 + .28 * gr);
      if (pelo > .5) { n = normalize(n + (vec3(granoP(vP * vec3(520., 60., 520.)), granoP(vP * vec3(90., 420., 90.) + 7.), granoP(vP * vec3(480., 90., 480.) + 19.)) - .5) * .9); g = .34; }
      float k = dot(n, L1), w = .10 + .22 * piel, d = max(0., (k + w) / (1. + w)); d *= d; float f = .5 + .5 * n.y, e = pow(1. - max(dot(n, v), 0.), 4.);
      vec3 s = c * (C1 * d * .92 + C2 * (max(dot(n, L2), 0.) * .24 + f * .12) + .035);
      s += c * vec3(.55, .13, .06) * piel * smoothstep(-.25, .10, k) * smoothstep(.50, .08, k) * .35;
      float po = mix(9., 160., min(1., g * 1.2));
      s += (pow(max(dot(n, normalize(L1 + v)), 0.), po) + pow(max(dot(n, normalize(L2 + v)), 0.), po) * .3) * (.02 + .05 * piel + .55 * g) * (.6 + .8 * gr) * mix(vec3(1.), c * 2.4 + .12, pelo);
      return (s + e * vec3(.10, .13, .19) * (.4 + g)) * uLlave + uFilo * pow(max(dot(n, R), 0.), 1.6) * (.10 + c * .75) * (.4 + e);
    }

    // --- Micro-relieve físico por tipo de material (cuerpos reales) ---
    bool sinUv = dot(fwidth(vLa), vec2(1.)) < 1e-5;
    float cerca = 1. - smoothstep(.0010, .0048, length(fwidth(vLa)));
    float cercaP = 1. - smoothstep(.0009, .0042, length(fwidth(vP)));
    float poreCav = .55, leatherRough = .44;
    if (q < 2.5 && !sinUv) {
      // Relieve macro de arrugas, costuras y mechones derivado de la propia textura de alta definición
      vec2 px = vec2(1. / 1536.);
      vec3 W = q > 1.5 ? vec3(1., 0., 0.) : vec3(.3, .6, .1);
      float e = q > 1.5 ? .4545 : .5;
      float da = pow(dot(texture2D(tLam, vLa + vec2(px.x, 0.)).rgb, W), e) - gLum;
      float db = pow(dot(texture2D(tLam, vLa + vec2(0., px.y)).rgb, W), e) - gLum;
      vec2 rn = -vec2(da, db) * (q < .5 ? 2.3 : q < 1.5 ? 3.5 : 3.2);
      if (q < .5) {
        // Poros reales y microsurcos de piel humana (micro_piel.webp, adiós mapa de cuero en la cara)
        vec3 mp = texture2D(tMicroPiel, vLa * 14.).rgb;
        rn += (mp.xy * 2. - 1.) * .75 * cerca;
        poreCav = mix(.55, mp.b, cerca);
        c *= mix(1., .93 + .14 * mp.b, .75 * cerca);
      } else if (q < 1.5) {
        // Sarga 2/2 tejida real (micro_tela.webp, adiós rayas diagonales de cebra)
        vec3 mt = texture2D(tMicroTela, vLa * 26.).rgb;
        rn += (mt.xy * 2. - 1.) * .62 * cerca;
        c *= mix(1., .90 + .20 * mt.b, .70 * cerca);
      }
      n = pbNormal(n, -PV, vLa, clamp(rn, -1.1, 1.1));
    } else if (q == 1. && sinUv) {
      // Tela procedural (capucha, pañuelo, gorras, bolsillos): proyección triplanar de micro_tela.webp
      vec3 nObj = normalize(cross(dFdx(vP), dFdy(vP)) + 1e-6);
      vec2 uP = pbCara(vP, nObj) * 10.;
      vec3 mt = texture2D(tMicroTela, uP).rgb;
      n = pbNormal(n, -PV, uP, (mt.xy * 2. - 1.) * .60 * cercaP);
      c *= mix(1., .91 + .18 * mt.b, .65 * cercaP);
    } else if (q == 6.) {
      // Punto de lana fino y cálido (gorro marinero, beanie, espuma)
      float a = atan(vP.x, vP.z) * 52., s = sin(a), r = sin(vP.y * 1350. + abs(s) * 2.0);
      vec3 t = normalize(cross(vec3(0., 1., 0.), n) + 1e-4);
      n = normalize(n + t * cos(a) * .34 + vec3(0., 1., 0.) * r * .11);
      c *= .74 + .22 * s * s + .06 * r;
    } else if (q == 9.) {
      // Cuero real (botas, guantes, cinturones, almohadillas) usando PBR.cuero donde sí corresponde
      vec2 uL = sinUv ? pbCara(vP, normalize(cross(dFdx(vP), dFdy(vP)) + 1e-6)) * 8. : vLa * 15.;
      float fc = sinUv ? cercaP : cerca;
      vec4 po = pbN(uL, ${PBR.cuero});
      vec2 rn = (po.xy * 2. - 1.) * .85 * fc;
      if (!sinUv) {
        vec2 px = vec2(1. / 1536.);
        float da = pow(dot(texture2D(tLam, vLa + vec2(px.x, 0.)).rgb, vec3(.3, .6, .1)), .5) - gLum;
        float db = pow(dot(texture2D(tLam, vLa + vec2(0., px.y)).rgb, vec3(.3, .6, .1)), .5) - gLum;
        rn -= vec2(da, db) * 2.8;
      }
      n = pbNormal(n, -PV, uL, clamp(rn, -1.1, 1.1));
      leatherRough = mix(.34, .56, po.b);
      c *= mix(1., .90 + .16 * (1. - po.b), .65 * fc);
    }
    float nv0 = dot(n, v); if (nv0 < .06) n = normalize(n + v * (.06 - nv0));

    float nv = max(dot(n, v), .001), k1 = dot(n, L1), k2 = dot(n, L2);
    vec3 H1 = normalize(L1 + v), H2 = normalize(L2 + v);
    float nh1 = max(dot(n, H1), 0.), nh2 = max(dot(n, H2), 0.), vh1 = max(dot(v, H1), 0.), vh2 = max(dot(v, H2), 0.);
    vec3 hemi = mix(vec3(.065, .058, .062), vec3(.145, .165, .215), n.y * .5 + .5);
    float fres4 = pow(1. - nv, 4.);
    vec3 s = vec3(0.);

    if (q == 0.) {
      // --- PIEL HUMANA: dispersión subdérmica RGB (SSS) + doble lóbulo especular GGX aterciopelado + pelusilla ---
      vec3 nd1 = clamp((vec3(k1) + vec3(.30, .17, .09)) / vec3(1.30, 1.17, 1.09), 0., 1.);
      nd1 = nd1 * (nd1 * .55 + .45);
      float nd2 = clamp((k2 + .24) / 1.24, 0., 1.);
      vec3 sss = c * vec3(.62, .15, .06) * smoothstep(-.36, .12, k1) * smoothstep(.46, .02, k1) * .22;
      vec3 diff = c * (C1 * nd1 * .96 + C2 * nd2 * .26 + hemi * 1.05) + sss;
      // Lóbulo graso sutil + lóbulo suave epidérmico (aspecto cine mate-satinado, nunca aceitoso)
      float rBroad = mix(.60, .46, poreCav), rSharp = mix(.36, .26, poreCav);
      vec3 F1 = fSchlick(vh1, vec3(.024)), F2 = fSchlick(vh2, vec3(.024));
      float sp1 = (dGGX(nh1, rBroad) * .76 + dGGX(nh1, rSharp) * .24) * max(k1, 0.) * .135;
      float sp2 = dGGX(nh2, rBroad) * max(k2, 0.) * .09;
      vec3 spec = (F1 * sp1 * C1 + F2 * sp2 * C2) * (.75 + .45 * poreCav);
      vec3 fuzz = pow(1. - nv, 4.2) * (c * .42 + vec3(.08, .07, .07)) * .26;
      s = diff + spec + fuzz;
    } else if (q == 3.) {
      // --- OJOS REALES: sombra de párpado superior natural, profundidad del iris y doble destello húmedo corneal ---
      float lidSh = mix(.38, 1., smoothstep(.46, -.04, nGeo.y));
      float esIris = smoothstep(.44, .16, dot(c, vec3(.3, .6, .1)));
      float irisGlow = mix(max(k1, 0.) * .82 + .12, max(dot(-nGeo, L1) * .34 + .50, .28), esIris);
      vec3 diff = c * (C1 * irisGlow * .88 + C2 * max(k2, 0.) * .24 + hemi * .95) * lidSh;
      // Córnea húmeda sobre la normal esférica limpia (destellos nítidos)
      float cnh1 = max(dot(nGeo, H1), 0.), cnh2 = max(dot(nGeo, H2), 0.), cnv = max(dot(nGeo, v), .001);
      vec3 corn1 = fSchlick(vh1, vec3(.042)) * dGGX(cnh1, .052) * C1 * .22 * smoothstep(-.1, .2, dot(nGeo, L1));
      vec3 corn2 = fSchlick(vh2, vec3(.042)) * dGGX(cnh2, .088) * C2 * .18;
      vec3 refl = fSchlick(cnv, vec3(.028)) * envRefl(reflect(-v, nGeo), .07) * .28 * lidSh;
      s = diff + corn1 + corn2 + refl;
    } else if (q == 2.) {
      // --- PELO, BARBA Y CEJAS: doble lóbulo anisotrópico Marschner realista (Fresnel medido, nunca plateado en pelo negro) ---
      bool esCeja = g < .08;
      float nd1 = clamp((k1 + .24) / 1.24, 0., 1.), nd2 = clamp((k2 + .20) / 1.20, 0., 1.);
      vec3 diff = c * (C1 * nd1 * .92 + C2 * nd2 * .26 + hemi * 1.02);
      vec3 T0 = normalize(vec3(0., -1., .10) - n * dot(vec3(0., -1., .10), n) + 1e-4);
      vec3 T1 = normalize(T0 + n * ((gShift - .5) * .38 - .08));
      vec3 T2 = normalize(T0 + n * ((gShift - .5) * .46 + .14));
      float sin1 = sqrt(max(0., 1. - pow(dot(T1, H1), 2.)));
      float sin2 = sqrt(max(0., 1. - pow(dot(T2, H1), 2.)));
      float sinFill = sqrt(max(0., 1. - pow(dot(T1, H2), 2.)));
      float vis = smoothstep(-.10, .48, k1) * smoothstep(.05, .35, dot(nGeo, L1) + .25);
      float specScale = esCeja ? .08 : (.35 + .65 * clamp(g * 2.2, 0., 1.));
      // Lóbulo primario R (cutícula, ~4-6% energía): banda sedosa fina, suavemente teñida por el color del pelo
      vec3 lobeR = mix(vec3(.96, .93, .88), c * 2.8 + vec3(.14), .50) * pow(sin1, 108.) * .085 * vis;
      // Lóbulo secundario TRT (dispersión interna, color puro del cabello)
      vec3 lobeTRT = (c * 1.45 + vec3(.012)) * pow(sin2, 28.) * .26 * vis;
      vec3 fillLobe = (c * .95 + vec3(.010)) * pow(sinFill, 32.) * .07 * C2;
      vec3 rimScatter = pow(1. - nv, 3.6) * (c * .85 + vec3(.012)) * .16;
      s = diff + (lobeR + lobeTRT + fillLobe) * specScale + rimScatter;
    } else if (q == 7.) {
      // --- METAL CEPILLADO/PULIDO (joyería, monturas, biseles, cremallera, hebillas, herramientas) ---
      float ro = mix(.36, .16, clamp(g, 0., 1.));
      vec3 F0 = mix(vec3(.04), clamp(c * 1.45 + .14, 0., 1.), .90);
      vec3 diff = c * (C1 * max(k1, 0.) + hemi) * .14;
      vec3 spec = fSchlick(vh1, F0) * dGGX(nh1, ro) * max(k1, 0.) * C1 * .32 + fSchlick(vh2, F0) * dGGX(nh2, ro) * max(k2, 0.) * C2 * .22;
      vec3 env = fSchlick(nv, F0) * envRefl(reflect(-v, n), ro) * .85;
      s = diff + spec + env;
    } else if (q == 8.) {
      // --- LACA AUTOMOTRIZ / CRISTAL / VISERA AHUMADA (casco de Polvo, gafas de sol, lentes, orejeras) ---
      float ro = mix(.14, .045, clamp(g, 0., 1.));
      vec3 diff = c * (C1 * max(k1, 0.) * .88 + C2 * max(k2, 0.) * .22 + hemi * .85);
      vec3 F0 = vec3(.055);
      vec3 spec = fSchlick(vh1, F0) * dGGX(nh1, ro) * max(k1, 0.) * C1 * .36 + fSchlick(vh2, F0) * dGGX(nh2, ro * 1.2) * max(k2, 0.) * C2 * .24;
      vec3 env = fSchlick(nv, F0) * envRefl(reflect(-v, n), ro) * .92;
      s = diff + spec + env;
    } else if (q == 9.) {
      // --- CUERO CURTIDO (botas, guantes, cinturones, almohadillas) ---
      float ro = mix(leatherRough, leatherRough * .72, clamp(g, 0., 1.));
      float nd1 = clamp((k1 + .08) / 1.08, 0., 1.), nd2 = max(k2, 0.);
      vec3 diff = c * (C1 * nd1 * .92 + C2 * nd2 * .24 + hemi * .95);
      vec3 spec = fSchlick(vh1, vec3(.042)) * dGGX(nh1, ro) * max(k1, 0.) * C1 * .26 + fSchlick(vh2, vec3(.042)) * dGGX(nh2, ro * 1.2) * nd2 * C2 * .18;
      vec3 env = fSchlick(nv, vec3(.035)) * envRefl(reflect(-v, n), ro) * .20;
      s = diff + spec + env;
    } else if (q == 5.) {
      // --- DIENTES (esmalte húmedo natural) ---
      vec3 diff = c * (C1 * max(k1, 0.) * .82 + C2 * max(k2, 0.) * .20 + hemi * .72);
      vec3 spec = fSchlick(vh1, vec3(.045)) * dGGX(nh1, .22) * max(k1, 0.) * C1 * .18;
      s = diff + spec;
    } else {
      // --- TELA (q=1), PUNTO (q=6) Y ACCESORIOS LISOS (q=4): suavidad textil + brillo rasante Charlie/terciopelo ---
      bool esTela = q == 1. || q == 6.;
      float nd1 = clamp((k1 + (esTela ? .15 : .08)) / (esTela ? 1.15 : 1.08), 0., 1.);
      float nd2 = clamp((k2 + .12) / 1.12, 0., 1.);
      float ro = esTela ? mix(.84, .54, clamp(g * 3.5, 0., 1.)) : mix(.65, .20, clamp(g, 0., 1.));
      vec3 diff = c * (C1 * nd1 * .95 + C2 * nd2 * .26 + hemi * 1.02);
      vec3 spec = fSchlick(vh1, vec3(.032)) * dGGX(nh1, ro) * max(k1, 0.) * C1 * (esTela ? .15 : .26);
      vec3 sheen = esTela ? pow(1. - nv, 3.0) * (c * .60 + vec3(.075)) * (q == 6. ? .42 : .30) : fres4 * vec3(.10, .12, .16) * (.4 + g);
      s = diff + spec + sheen;
      if (q == 4. && g < .3) s *= .88 + .24 * granoP(vP * 900.);
    }
    // Contraluz cinematográfico que separa la silueta del fondo sin quemar los tonos claros
    vec3 rim = uFilo * pow(max(dot(n, R), 0.), 2.0) * (.09 + c * .68) * (.35 + fres4 * 1.2);
    vec3 outCol = s * uLlave + rim;
    return outCol / (1. + max(max(outCol.r, outCol.g), outCol.b) * .10);
  }`;
const UNO1 = new DataTexture(new Uint8Array([150, 150, 150, 255]), 1, 1), CERO1 = new DataTexture(new Uint8Array(4), 1, 1); UNO1.needsUpdate = CERO1.needsUpdate = true;
const uniformes = filo => ({ uPbrC: COMUNES.uPbrC, uPbrN: COMUNES.uPbrN, tLam: { value: UNO1 }, tMicroPiel: MICRO_PIEL, tMicroTela: MICRO_TELA, tGes: { value: CERO1 }, uGe: { value: new Float32Array(10) }, uFilas: { value: 1 }, uReal: { value: 0 }, uH: { value: Array.from({ length: HUESOS }, () => new Matrix4()) }, uCurva: { value: new Vector4() }, uFilo: { value: new Color(...filo) }, uLlave: { value: 1 } });
function tejido(filo) {
  const u = uniformes(filo), m = material({ vertexColors: true }, { sol: false, faros: false, clave: 'persona', uniforms: u, parches: { vPars: GLHUESO, vFin: 'vQ = aQ; vP = position; vLa = uv; transformed = (miH() * vec4(torcer(conGesto(transformed)), 1.)).xyz;', fPars: LUZ, albedo: 'diffuseColor.rgb *= laminado(vQ.x); if (gA < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * .9 + .05) discard;', emision: 'totalEmissiveRadiance += retrato(normalize(normal), normalize(vViewPosition), diffuseColor.rgb, -vViewPosition) * .85;' } }), antes = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { antes(s, r); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(mat3(miH()) * objectNormal);'); }; m.u = u; return m;
}
// Para las tarjetas: se pinta aparte, sin pasar por la cadena final
const VS = `${GLHUESO} varying vec3 vN, vC; varying vec3 vV; void main(){ mat4 h = miH(); vC = color; vLa = uv; vQ = aQ; vP = position; vN = normalize(normalMatrix * mat3(h) * normal); vec4 q = modelViewMatrix * h * vec4(torcer(conGesto(position)), 1.); vV = -q.xyz; gl_Position = projectionMatrix * q; }`;
const FS = `uniform float uDetalle; varying vec3 vN, vC; varying vec3 vV; ${LUZ} void main(){ vec3 c = retrato(normalize(vN), normalize(vV), vC * laminado(vQ.x), -vV) * 1.24; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)), gA); }`; // en el alfa, cuánto tapa el pelo

const E = new Euler(), Q = new Quaternion(), UNO = new Vector3(1, 1, 1), V = new Vector3(), W = new Vector3(), A = new Matrix4(), B = new Matrix4(), acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const poner = (m, x, y, z, a = 0, b = 0, c = 0, orden = 'XYZ', s = UNO) => m.compose(V.set(x, y, z), Q.setFromEuler(E.set(a, b, c, orden)), s);

/** Un actor: la malla de alguien con sus huesos. Se le dice qué postura y qué gesto tiene, y si está hablando */
export function crearPersona(quien, { directo = false, filo = '#4fd8ff' } = {}) {
  usan.set(quien, (usan.get(quien) || 0) + 1); let K = molde(quien), hecha = version, lig = false, viva = true; const raiz = new Group(), F = lin(filo), m = directo ? new ShaderMaterial({ vertexShader: VS, fragmentShader: FS, vertexColors: true, alphaToCoverage: true, uniforms: uniformes(F) }) : tejido(F), u = directo ? m.uniforms : m.u, malla = new Mesh(K.g, m); raiz.add(malla); malla.frustumCulled = malla.castShadow = malla.receiveShadow = false; raiz.scale.setScalar(K.G.alto || 1);
  // Lo que depende de si es un cuerpo de verdad: la lámina y la textura de gestos
  let suelta = null; const vestida = () => { const s = suelta; suelta = null; if (K.real) { u.uReal.value = 1; e.lista = false; const id = quien === 'tu' ? 'tu' + version : quien; malla.visible = u.tLam.value !== UNO1; suelta = pedirLamina(id, K.G, t => { u.tLam.value = t; malla.visible = true; e.lista = true; for (const f of e.avisos.splice(0)) f(); }); gestual(); } else { u.uReal.value = 0; malla.visible = e.lista = true; } s?.(); }, gestual = () => { const m = molde(quien, lig); if (m.real) { u.tGes.value = m.gestos; u.uFilas.value = m.filas; } };
  const base = () => POSES[K.G.pose || 'firme'], copia = P => ({ i: [...P.i], d: [...P.d], t: [...P.t], c: [...P.c], dedo: P.dedo || 0 }), REL = Array.from({ length: HUESOS }, () => new Matrix4()); let fase = quien.length * 1.7 + quien.charCodeAt(0), pestaneo = 1 + fase % 3, abre = 0, salto = 0, sx = 0, sy = 0, vx = 0, vy = 0, pos = copia(base()); const cara = { ce: .16, al: 0, an: 1, cu: .3, la: 0, oj: .92 };
  const e = {
    quien, raiz, u, lista: false, avisos: [], get K() { return K; }, gesto: 'normal', pose: null, habla: false, mira: 0,
    /** De lejos basta con una malla más ligera */
    set ligera(v) { if (lig !== v) { lig = v; malla.geometry = molde(quien, v).g; gestual(); } }, get ligera() { return lig; },
    /** Cambia de gesto y, si no se dice otra cosa, de postura */
    actua(gesto = 'normal', pose = null) { e.gesto = GESTOS3[gesto] ? gesto : 'normal'; e.pose = pose || POSTURA[e.gesto] || null; },
    paso(dt, seco = false) {
      if (hecha !== version && (quien === 'tu' || K !== molde(quien))) { K = molde(quien); malla.geometry = molde(quien, lig).g; raiz.scale.setScalar(K.G.alto || 1); vestida(); } hecha = version;
      fase += dt; const k = seco ? 1 : 1 - Math.exp(-dt * 7), N = POSES[e.pose] || base(), g = GESTOS3[e.gesto], va = (o, i, v) => { o[i] += (v - o[i]) * k; }, S = K.sitios;
      for (const q of ['i', 'd', 't', 'c']) for (let j = 0; j < pos[q].length; j++) va(pos[q], j, N[q][j]); va(pos, 'dedo', N.dedo || 0); va(cara, 'ce', g.ce); va(cara, 'al', g.al); va(cara, 'an', g.bo[0]); va(cara, 'cu', g.bo[1]); va(cara, 'la', g.la || 0);
      // Al hablar la boca va a golpes de sílaba y el cuerpo acompaña
      const s = Math.sin, sil = e.habla ? acotar(.42 + .42 * s(fase * 17) * s(fase * 6.3 + 1) + .20 * s(fase * 29), .06, .95) : g.bo[2]; abre += (sil - abre) * (seco ? 1 : 1 - Math.exp(-dt * 26)); const enf = e.habla ? 1 : .25, res = s(fase * 1.9) * .012;
      if ((pestaneo -= dt) < -.13) pestaneo = 1.6 + (fase * 7.3 % 3); const ojo = pestaneo < 0 ? 0 : g.oj; cara.oj += (ojo - cara.oj) * (seco ? 1 : 1 - Math.exp(-dt * 40)); if (seco) cara.oj = g.oj;
      // La mirada va a saltos, como la de cualquiera
      if ((salto -= dt) <= 0) { salto = .5 + (fase * 3.7 % 1.9); sx = seco ? 0 : s(fase * 12.9) * .0030; sy = seco ? 0 : s(fase * 7.7) * .0016; } vx += (sx + acotar(e.mira, -1, 1) * .0055 - vx) * (seco ? 1 : 1 - Math.exp(-dt * 30)); vy += (sy - vy) * (seco ? 1 : 1 - Math.exp(-dt * 30));
      const R = REL, U = u.uH.value, m = e.mira, D = (a, b) => [S[a][0] - S[b][0], S[a][1] - S[b][1], S[a][2] - S[b][2]], cab = q => D(q, H.CABEZA);
      R[H.CADERA].identity(); poner(R[H.PECHO], S[H.PECHO][0], S[H.PECHO][1] + res * .25, S[H.PECHO][2], pos.t[0] + res + enf * .025 * s(fase * 3.1), pos.t[1] + m * .35, enf * .02 * s(fase * 1.7));
      { const q = D(H.CABEZA, H.PECHO); poner(A, ...q, pos.c[0] + enf * (.05 * s(fase * 5.3) + .03 * s(fase * 2.1)), pos.c[1] + m * .60 + enf * .05 * s(fase * 1.3), pos.c[2] + enf * .03 * s(fase * 2.7), 'YXZ'); R[H.CABEZA].multiplyMatrices(R[H.PECHO], A); }
      [[1, H.BRAZO_I, H.ANTE_I, pos.i], [-1, H.BRAZO_D, H.ANTE_D, pos.d]].forEach(([l, b, a, q], j) => { const v = enf * (j ? .09 : .05), d = D(b, H.PECHO), c = D(a, b); A.makeRotationFromEuler(E.set(q[0] + v * s(fase * 4.1 + j), q[2] * l, q[1] * l + res, 'ZXY')); A.setPosition(d[0], d[1] + res * .4, d[2]); R[b].multiplyMatrices(R[H.PECHO], A); poner(B, ...c, q[3] - v * (1 + s(fase * 5.7 + j * 2))); R[a].multiplyMatrices(R[b], B); });
      const recoge = 1 - acotar(pos.dedo, 0, 1); poner(A, ...D(H.DEDO, H.ANTE_D), 0, 0, recoge * .55); R[H.DEDO].multiplyMatrices(R[H.ANTE_D], A); poner(A, ...D(H.YEMA, H.DEDO), 0, 0, recoge * 2.0); R[H.YEMA].multiplyMatrices(R[H.DEDO], A);
      if (K.real) { const w = u.uGe.value, q = REALES[e.gesto], va2 = (j, v, r) => { w[j] += (v - w[j]) * (seco ? 1 : 1 - Math.exp(-dt * r)); }, son = e.habla ? .5 + .5 * s(fase * 7.9) : 0; for (let j = 0; j < 10; j++) if (j !== 0 && j !== 3) va2(j, (q[j] || 0) * (e.habla && j !== 5 && j !== 6 && j !== 7 ? .55 : 1) + (j === 9 ? son * .45 * abre : j === 5 && e.habla ? .12 * s(fase * 3.3) : 0), 9); w[0] = e.habla ? abre * .52 : seco ? q[0] || 0 : w[0] + ((q[0] || 0) - w[0]) * (1 - Math.exp(-dt * 12)); const ci = pestaneo < 0 ? 1 : q[3] || 0; va2(3, ci, 42);
        for (const b of [H.CEJA_I, H.CEJA_D]) { poner(A, ...cab(b), -vy * 40 + .02, vx * 40, 0); R[b].multiplyMatrices(R[H.CABEZA], A); } }
      poner(A, ...cab(H.OJOS)); A.elements[12] += vx; A.elements[13] += vy; R[H.OJOS].multiplyMatrices(R[H.CABEZA], A); poner(A, ...cab(H.PARPADO), acotar((1 - cara.oj) * .92, -.24, .92)); R[H.PARPADO].multiplyMatrices(R[H.CABEZA], A);
      if (!K.real) for (const [l, b] of [[1, H.CEJA_I], [-1, H.CEJA_D]]) { const c = cab(b); poner(A, c[0], c[1] + cara.al + (l > 0 ? cara.la * .4 : 0) + (e.habla ? .003 * s(fase * 4.4) : 0), c[2], 0, 0, l * cara.ce); R[b].multiplyMatrices(R[H.CABEZA], A); }
      // Cada labio sube o baja con la boca; entre los dos queda el hueco
      const q = cab(H.BOCA), an = cara.an * (1 - .14 * abre * (e.habla ? 1 : 0)), ab = Math.max(.03, abre), hu = .0225 * ab, w2 = .0382 ** 2, cu = cara.cu * 1.9; W.set(an, ab, 1); poner(A, ...q, 0, 0, 0, 'XYZ', W); R[H.BOCA].multiplyMatrices(R[H.CABEZA], A); W.set(an, 1, 1);
      poner(A, q[0], q[1] + hu + .0016, q[2], 0, 0, 0, 'XYZ', W); R[H.LABIO_S].multiplyMatrices(R[H.CABEZA], A); poner(A, q[0], q[1] - hu - .0016, q[2], 0, 0, 0, 'XYZ', W); R[H.LABIO_I].multiplyMatrices(R[H.CABEZA], A); u.uCurva.value.set(cu / ab, cu - hu / w2, cu + hu / w2, cara.la * 4 / 1); const sesgo = cara.la * 4;
      poner(A, ...D(H.TELA, H.PECHO), .30 + .22 * s(fase * 3.7), .35 * s(fase * 1.3), .1 * s(fase * 5)); R[H.TELA].multiplyMatrices(R[H.PECHO], A); u.uCurva.value.w = sesgo;
      for (let h = 0; h < HUESOS; h++) { const a = U[h].copy(R[h]).elements, [x, y, z] = S[h]; a[12] -= a[0] * x + a[4] * y + a[8] * z; a[13] -= a[1] * x + a[5] * y + a[9] * z; a[14] -= a[2] * x + a[6] * y + a[10] * z; } // la malla está entera en su sitio: cada hueso gira sobre el suyo
    },
    /** Dónde tiene los ojos, en el mundo */
    ojos(v) { return v.set(0, K.ojosY || 1.67, 0).multiplyScalar(raiz.scale.x).applyAxisAngle(ARRIBA, raiz.rotation.y).add(raiz.position); },
    soltar() { if (viva) { viva = false; usan.set(quien, usan.get(quien) - 1); } raiz.removeFromParent(); suelta?.(); suelta = null; m.dispose(); },
  };
  vestida(); e.paso(0, true); return e;
}
const ARRIBA = new Vector3(0, 1, 0);

// --- Los que están en la calle -------------------------------------------------------------------
/** Actores de pie en el mundo, con su mancha de sombra */
export function crearReparto(escena) {
  const L = [], N = 20, p = [0, 0, 0], c = [0, 0, 0, .55], i = []; for (let k = 0; k <= N; k++) { const a = k / N * 6.28318; p.push(Math.sin(a) * .46, 0, Math.cos(a) * .40); c.push(0, 0, 0, 0); if (k) i.push(0, k, k + 1); } const gs = new BufferGeometry(); gs.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); gs.setAttribute('color', new BufferAttribute(new Float32Array(c), 4)); gs.setIndex(i); const ms = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return {
    get lista() { return L; }, de: quien => L.find(a => a.quien === quien) || null,
    /** donde: { x, y, z, rumbo }. filo: color de la luz de atrás */
    traer(quien, donde, { filo = '#4fd8ff', gesto = 'serio', pose = null } = {}) { this.echar(quien); /* cada cual, una vez */ const a = crearPersona(quien, { filo }), s = new Mesh(gs, ms); s.position.y = .025; a.raiz.add(s); a.raiz.position.set(donde.x, donde.y, donde.z); a.raiz.rotation.y = donde.rumbo; a.actua(gesto, pose); a.paso(0, true); escena.add(a.raiz); L.push(a); return a; },
    /** Alguien escondido, para que sus sombreadores se preparen con los del mundo y no en mitad de una escena */
    molde() { const a = crearPersona('guaci', {}), s = new Mesh(gs, ms); a.raiz.add(s); a.raiz.visible = false; escena.add(a.raiz); },
    echar(quien) { for (let k = L.length; k--;) if (quien === undefined || L[k].quien === quien) L.splice(k, 1)[0].soltar(); },
    paso(dt) { for (const a of L) a.paso(dt); },
  };
}

// --- Las tarjetas: el busto de quien habla se pinta en vivo en su hueco de la pantalla ----------------------
const COPIA = `uniform sampler2D t; uniform vec2 px; varying vec2 vU; void main(){ vec2 e = px * .5; vec4 a = texture2D(t, vU + e), b = texture2D(t, vU - e), c = texture2D(t, vU + vec2(e.x, -e.y)), g = texture2D(t, vU + vec2(-e.x, e.y)); gl_FragColor = vec4((a.rgb + b.rgb + c.rgb + g.rgb) * .25, dot(step(.01, vec4(a.a, b.a, c.a, g.a)), vec4(.25))); }`;
export function crearBustos(renderer) {
  const esc = new Scene(), cam = new PerspectiveCamera(24, 1, .5, 7), actores = new Map(), pedidos = new Set(), M = [], ant = new Color(), fondo = new Color();
  const actor = quien => { let a = actores.get(quien); if (a) { actores.delete(quien); actores.set(quien, a); } else { let n = 0; for (const [q, o] of [...actores].reverse()) if (aspectoDe(q) && !M.some(m => m.a === o) && ++n > 2) { o.soltar(); actores.delete(q); } } if (!a) actores.set(quien, a = crearPersona(quien, { directo: true, filo: '#ffffff' })); return a; };
  // plano: 'cara' para las tarjetas, 'busto' y 'cuerpo' para el editor. vira: cuánto se gira
  const PLANOS = { cara: [-.36, 1.68, 1.625, 1.72, 1, 1.05], busto: [-.2, 1.52, 1.50, 2.9, 1, 1.05], cuerpo: [-.35, 1.25, .95, 5.0, .75, 2.1] }; // x, altura, a qué altura mira, distancia, cuánto le cuenta la estatura y ancho mínimo
  const encuadrar = (a, asp, v) => { let [x, y, m, d, w, an] = v; const k = 1 + (a.raiz.scale.x - 1) * w; if (a.K.real && w === 1) { /* la cabeza de verdad es menor y está a su altura */ const s = (a.K.ojosY - 1.665) * a.raiz.scale.x; d *= .80; y += s + .02; m += s + (m > 1.6 ? .010 : .03); } const le = d * k / Math.min(1, asp * an); cam.aspect = asp; cam.near = Math.max(.3, le - 2); cam.far = le + 3; cam.updateProjectionMatrix(); cam.position.set(x, y * k, le); cam.lookAt(0, m * k, 0); cam.updateMatrixWorld(); };
  // Se dibuja aparte, con antialiasing y profundidad propios, y se copia entintado a su hueco: el lienzo del juego no tiene ni una cosa ni la otra
  const copia = new ShaderMaterial({ uniforms: { t: { value: null }, d: { value: null }, px: { value: new Vector2() }, grueso: { value: 1 }, fino: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: COPIA, depthTest: false, depthWrite: false }), marco = new Scene(), VP = new Vector4(); let RT = null, escala = 1;
  { const m = new Mesh(new PlaneGeometry(2, 2), copia); m.frustumCulled = false; marco.add(m); }
  function revelar(a, W, H, color, alfa, plano = PLANOS.cara) { // la persona, en RT, al doble de tamaño si cabe: así salen limpios los bordes y cada punto es de una sola pieza
    { const denso = escala > 1.4 && Math.max(W, H) > 260, s = Math.min(denso ? 1.25 : 1.7, 1500 / Math.max(W, H)); copia.uniforms.fino.value = denso ? 0 : 1; W = Math.round(W * s); H = Math.round(H * s); }
    if (!RT) RT = new WebGLRenderTarget(W, H, { minFilter: NearestFilter, magFilter: NearestFilter, samples: 4, depthTexture: new DepthTexture(W, H) }); if (RT.width !== W || RT.height !== H) RT.setSize(W, H);
    esc.clear(); esc.add(a.raiz); encuadrar(a, W / H, plano); renderer.getClearColor(ant); const era = renderer.getClearAlpha(); fondo.set(color).multiplyScalar(.22).lerp(NOCHE, .5).convertLinearToSRGB(); renderer.setRenderTarget(RT); renderer.setClearColor(fondo, alfa); renderer.clear(true, true, false); renderer.render(esc, cam); renderer.setClearColor(ant, era);
    copia.uniforms.t.value = RT.texture; copia.uniforms.d.value = RT.depthTexture; copia.uniforms.px.value.set(1 / W, 1 / H); copia.uniforms.grueso.value = Math.max(1, Math.min(W, H) / 200);
  }
  function retratar(a, x, y, w, h, color, plano = PLANOS.cara, grande = false) { // en píxeles de CSS y con la y desde abajo
    const k = Math.min(grande ? 2 : 3, escala), tope = grande ? 1024 : 512, f = Math.min(k, tope / Math.max(w, h)); revelar(a, Math.max(2, Math.round(w * f)), Math.max(2, Math.round(h * f)), color, 1, plano);
    renderer.setRenderTarget(null); renderer.getViewport(VP); const e = escala; /* el lienzo no siempre mide lo que la página */ renderer.setViewport(x * e, y * e, w * e, h * e); renderer.setScissor(x * e, y * e, w * e, h * e); renderer.setScissorTest(true); renderer.render(marco, cam); renderer.setScissorTest(false); renderer.setViewport(VP);
  }
  return {
    /** Pone a alguien en un hueco. sitio: elemento de la página. null lo quita */
    poner(sitio, quien, gesto = 'normal', color = '#ffc92e', habla = true, plano = 'cara', grande = false) { let q = M.find(m => m.sitio === sitio); if (!quien) { if (q) M.splice(M.indexOf(q), 1); if (sitio?.style) sitio.style.background = ''; return null; } if (!q) M.push(q = { sitio }); sitio.style.background = ''; if (!grande && !actores.has(quien) && !encargar(quien)) { q.a = null; q.espera = [quien, gesto, color, habla, plano]; sitio.style.background = '#' + fondo.set(color).multiplyScalar(.22).lerp(NOCHE, .5).getHexString(); /* mientras se teje, el fondo de su tarjeta y no un hueco */ return null; } q.espera = null; const a = actor(quien); a.actua(gesto); if (q.a !== a) { a.raiz.rotation.y = 0; a.paso(0, true); } a.habla = habla; Object.assign(q, { a, color, plano: PLANOS[plano], v: q.v || [...PLANOS[plano]], grande: grande || plano !== 'cara', mide: 0, t: 0 }); return a; },
    callar(sitio) { const q = M.find(m => m.sitio === sitio); if (q?.a) q.a.habla = false; else if (q) q.espera[3] = false; },
    /** Que vayan preparándose quienes van a hablar enseguida */
    pedir(...L) { for (const q of L) if (q && !actores.has(q)) pedidos.add(q); },
    dibujar(dt, alto) {
      for (const q of M) if (q.espera && encargar(q.espera[0])) { this.poner(q.sitio, ...q.espera); break; } if (dt) { for (const q of pedidos) if (actores.has(q) || encargar(q)) { pedidos.delete(q); actor(q); break; } tejer(M.some(q => q.espera) ? 4 : 2); }
      if (!M.length) return; escala = renderer.domElement.height / renderer.getPixelRatio() / alto; const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null);
      for (const q of M) { if (!q.a) continue; q.t += dt; if ((q.mide -= dt) <= 0 || !dt) { /* en pausa la página cambia de sitio las tarjetas */ const r = q.sitio.getBoundingClientRect(); q.r = r; q.mide = !dt || q.t < .6 ? 0 : .3; q.ve = r.width > 8 && r.bottom > 0 && r.top < alto && getComputedStyle(q.sitio).visibility !== 'hidden'; } if (!q.ve) continue; q.a.paso(Math.min(dt, .05)); for (let i = 0; i < 6; i++) q.v[i] += (q.plano[i] - q.v[i]) * (dt ? 1 - Math.exp(-dt * 6) : 1); retratar(q.a, q.r.left, alto - q.r.bottom, q.r.width, q.r.height, q.color, q.v, q.grande); }
      renderer.autoClear = auto;
    },
    get hay() { return M.length > 0; },
    preparar(quien = 'guaci') { const a = actor(quien), m = a.raiz.children[0], v = m.visible; a.paso(0, true); m.visible = true; /* aunque aún no tenga su lámina: así su sombreador queda hecho */ retratar(a, 0, 0, 2, 2, '#17131f'); m.visible = v; },
    /** Foto fija para las listas de las tiendas, con el fondo transparente */
    foto(quien, gesto = 'normal') {
      const id = quien + gesto; if (fotos[id]) return fotos[id]; const a = crearPersona(quien, { directo: true, filo: '#ffffff' }); if (a.lista) return revela(a, id, gesto);
      // Aún no está vestido: un hueco transparente, y la foto cuando lo esté
      const hueco = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168"><title>${id}</title></svg>`)}`; fotos[id] = hueco; a.avisos.push(() => { const f = revela(a, id, gesto); for (const i of document.images) if (i.src === hueco) i.src = f; }); return hueco;
    },
  };
  function revela(a, id, gesto) {
      const n = 168, F = new WebGLRenderTarget(n, n), antes = renderer.getRenderTarget(); a.actua(gesto); a.paso(0, true); revelar(a, n, n, '#000000', 0);
      const px = new Uint8Array(n * n * 4), auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(F); renderer.render(marco, cam); renderer.readRenderTargetPixels(F, 0, 0, n, n, px); renderer.autoClear = auto; renderer.setRenderTarget(antes); F.dispose(); a.soltar();
      const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) im.data.set(px.subarray((n - 1 - j) * n * 4, (n - j) * n * 4), j * n * 4); x.putImageData(im, 0, 0); return fotos[id] = c.toDataURL('image/png');
  }
}
