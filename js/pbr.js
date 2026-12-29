// Biblioteca de materiales PBR: quince superficies escaneadas (color, relieve, rugosidad, metal y oclusión) en dos texturas por capas.
// Cada objeto elige su capa y la tiñe con su color. La prepara scripts/recursos/pbr.py.
import { CompressedArrayTexture, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, RGBA_ASTC_6x6_Format, SRGBColorSpace } from './three.min.js';
import { uniformes } from './materiales.js';
import { filtrar } from './filtro.js';

/** Capas, en el orden del archivo, y cuántos metros abarca cada una */
const METROS = { hormigon: 2.7, pintura: 1.3, oxido: 2.2, madera: 1.3, ladrillo: 1.9, canto: 2.4, azulejo: 1.8, ondulada: 2, revoco: 2.4, volcanica: 2.4, losa: 2.6, persiana: 2, pino: 1, palmera: 1, cuero: .5 };
export const CAPAS = Object.keys(METROS), PBR = Object.fromEntries(CAPAS.map((k, i) => [k, i + '.']));
const f = v => v.toFixed(3);
// pbC: color con claridad media 1 y oclusión; pbN: relieve, rugosidad y metal; pbNormal: tuerce la normal con ese relieve en cualquier malla
export const GLSL_PBR = /* glsl */`
  uniform sampler2DArray uPbrC, uPbrN; const float PB_M[${CAPAS.length}] = float[${CAPAS.length}](${Object.values(METROS).map(v => f(1 / v)).join()});
#ifdef CON_SESGO
  vec4 pbC(vec2 u, float k){ return texture(uPbrC, vec3(u, k), uSesgo) * vec4(2.857, 2.857, 2.857, 1.); }
  vec4 pbN(vec2 u, float k){ return texture(uPbrN, vec3(u, k), uSesgo); }
#else
  vec4 pbC(vec2 u, float k){ return texture(uPbrC, vec3(u, k)) * vec4(2.857, 2.857, 2.857, 1.); }
  vec4 pbN(vec2 u, float k){ return texture(uPbrN, vec3(u, k)); }
#endif
  // En las paredes, solo de cerca (24 m; 42 en Alta y Máxima): más allá el relieve no se distingue y leerlo es lo que más cuesta. El nivel sale de la distancia, sin derivadas
  vec4 pbNcerca(vec2 u, float k, float d){ vec4 q = vec4(.5, .5, .6, 0.); float m = uDetalle > .5 ? 42. : 24.; if (d < m) q = mix(textureLod(uPbrN, vec3(u, k), max(0., log2(d * PB_M[int(k + .5)] * 1.1) - .3)), q, smoothstep(m * .6, m, d)); return q; }
  vec3 pbNormal(vec3 n, vec3 P, vec2 u, vec2 d){
    vec3 a = cross(dFdy(P), n), b = cross(n, dFdx(P)); vec2 x = dFdx(u), y = dFdy(u); vec3 T = a * x.x + b * y.x, B = a * x.y + b * y.y;
    return normalize(n + (T * d.x + B * d.y) * inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-14)));
  }
  // Cara de la caja a la que mira la normal: en qué plano se lee la textura
  vec2 pbCara(vec3 p, vec3 n){ n = abs(n); return n.y > max(n.x, n.z) ? p.xz : n.x > n.z ? p.zy : p.xy; }`;
// Mientras no llegan, una superficie lisa: así nadie sale torcido
const lisa = v => { const t = new DataArrayTexture(new Uint8Array(v), 1, 1, 1); t.needsUpdate = true; return { value: t }; };
uniformes.uPbrC = lisa([89, 89, 89, 255]); uniformes.uPbrN = lisa([128, 128, 150, 0]);

/** Sin ASTC (casi todos los ordenadores): se abren las tiras y se juntan color y oclusión, relieve y metal */
async function abiertas(bajar) {
  const [c, n, m] = await Promise.all(['c', 'n', 'm'].map(async k => { const b = await createImageBitmap(await (await bajar(`tex/pbr_${k}.jpg`)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), l = document.createElement('canvas'); l.width = b.width; l.height = b.height; const g = l.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); b.close(); return { d: g.getImageData(0, 0, l.width, l.height).data, w: l.width, h: l.height }; }));
  for (let i = 0; i < c.d.length; i += 4) { c.d[i + 3] = m.d[i]; n.d[i + 3] = m.d[i + 1]; }
  return [c, n].map(q => { const t = new DataArrayTexture(new Uint8Array(q.d.buffer), q.w, q.w, q.h / q.w); t.generateMipmaps = true; return t; });
}
export async function cargarPbr(bajar, leer, comprimidas) {
  let T = null;
  if (comprimidas) try { T = await Promise.all(['c', 'n'].map(async k => { const { info, b, base } = leer(await (await bajar(`astc/tex/pbr_${k}.astc`)).arrayBuffer()); return new CompressedArrayTexture(info.niveles.map(([width, height, d, n]) => ({ width, height, data: new Uint8Array(b, base + d, n) })), info.niveles[0][0], info.niveles[0][1], info.capas, RGBA_ASTC_6x6_Format); })); } catch { /* falta esa versión: se usan las tiras */ }
  T ||= await abiertas(bajar);
  T.forEach((t, i) => { t.colorSpace = i ? NoColorSpace : SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; filtrar(t, i ? 1 : 2); }); [uniformes.uPbrC.value, uniformes.uPbrN.value] = T;
}
