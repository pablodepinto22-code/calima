// Cielo, calima (niebla direccional) y extensiones de los materiales PBR.
import { Color, MeshPhysicalMaterial, MeshStandardMaterial, ShaderChunk, Vector3, Vector4 } from './three.min.js';

export const N_FAROLAS = 6;
export const uniformes = {
  uTiempo: { value: 0 },
  uFarolas: { value: Array.from({ length: N_FAROLAS }, () => new Vector3(0, -999, 0)) },
  uFarolasColor: { value: Array.from({ length: N_FAROLAS }, () => new Vector3()) },
  uTunel: { value: 0 },
};

// Cielo compartido por la cúpula, la calima, el mar y los reflejos. Poniente al oeste-suroeste.
export const GLSL_CIELO = /* glsl */`
  float azimutSol(vec2 d){ return dot(d, vec2(-.94,.34)) * .5 + .5; }
  vec3 horizonte(vec2 d){
    float a = azimutSol(d);
    vec3 c = mix(vec3(.050,.040,.085), vec3(.155,.066,.110), smoothstep(.15,.72,a));
    c = mix(c, vec3(.62,.185,.085), smoothstep(.62,.93,a));
    return mix(c, vec3(1.35,.46,.13), pow(smoothstep(.84,1.,a),2.2));
  }
  vec3 cieloBase(vec3 d){
    float h = max(d.y, 0.);
    vec2 p = normalize(d.xz + 1e-5);
    float a = azimutSol(p);
    vec3 c = mix(horizonte(p), mix(vec3(.030,.030,.075), vec3(.150,.060,.125), a*a), smoothstep(0.,.20,h));
    return mix(c, vec3(.008,.012,.036), smoothstep(.10,.62,h));
  }`;

// La niebla estándar pasa a tomar el color del horizonte en esa dirección y a ser más densa a ras de mar.
ShaderChunk.fog_pars_vertex = `
#ifdef USE_FOG
  varying vec3 vCalima;
#endif`;
ShaderChunk.fog_vertex = `
#ifdef USE_FOG
  vCalima = transpose(mat3(viewMatrix)) * mvPosition.xyz;
#endif`;
ShaderChunk.fog_pars_fragment = `
#ifdef USE_FOG
  uniform vec3 fogColor;
  uniform float fogDensity;
  varying vec3 vCalima;
  ${GLSL_CIELO}
  float factorCalima(vec3 v){
    float dist = length(v);
    float y0 = cameraPosition.y, dy = v.y;
    float k = .0085, caida = abs(dy) < .01 ? 1. : (1. - exp(-k * dy)) / (k * dy);
    return 1. - exp(-pow(dist * fogDensity * exp(-k * max(y0, 0.) * .55) * clamp(caida, .0, 3.), 1.25));
  }
#endif`;
ShaderChunk.fog_fragment = `
#ifdef USE_FOG
  gl_FragColor.rgb = mix(gl_FragColor.rgb, horizonte(normalize(vCalima.xz + 1e-5)) * fogColor, factorCalima(vCalima));
#endif`;

const parsFarolas = `
  uniform vec3 uFarolas[${N_FAROLAS}];
  uniform vec3 uFarolasColor[${N_FAROLAS}];`;
// Farolas cercanas evaluadas con el mismo BRDF que las luces de three. `solo` limita a brillo especular.
const bucleFarolas = solo => `
  {
    vec3 difusoPrevio = reflectedLight.directDiffuse;
    for (int i = 0; i < ${N_FAROLAS}; i++) {
      vec3 haciaLuz = (viewMatrix * vec4(uFarolas[i], 1.)).xyz - geometryPosition;
      float d2 = dot(haciaLuz, haciaLuz);
      if (d2 < 3600.) {
        directLight.direction = haciaLuz * inversesqrt(d2);
        float corte = 1. - d2 / 3600.;
        directLight.color = uFarolasColor[i] * corte * corte / (d2 + 6.);
        directLight.visible = true;
        RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
      }
    }
    ${solo ? 'reflectedLight.directDiffuse = difusoPrevio;' : ''}
  }`;

/**
 * Material PBR del mundo.
 *  luz: lee `aLuz` (iluminación horneada por vértice) y `aEmi` (emisión propia)
 *  farolas: false | 'todo' | 'brillo'
 *  parches: { vPars, vFin, fPars, albedo, rugosidad, normal, emision, fin }
 */
export function material(opciones, { luz = true, farolas = false, fisico = false, parches = {}, uniforms = {}, clave = '' } = {}) {
  const m = new (fisico ? MeshPhysicalMaterial : MeshStandardMaterial)(opciones);
  const p = parches;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniformes, uniforms);
    const meter = (campo, donde, texto) => { if (texto) s[campo] = s[campo].replace(`#include <${donde}>`, `#include <${donde}>\n${texto}`); };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uTiempo;
      ${luz ? 'attribute vec3 aLuz; attribute vec3 aEmi; varying vec3 vLuz; varying vec3 vEmi;' : ''}
      ${p.vPars || ''}`);
    meter('vertexShader', 'begin_vertex', `${luz ? 'vLuz = aLuz; vEmi = aEmi;' : ''}\n${p.vFin || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uTiempo;
      ${luz ? 'varying vec3 vLuz; varying vec3 vEmi;' : ''}
      ${farolas ? parsFarolas : ''}
      ${p.fPars || ''}`);
    meter('fragmentShader', 'map_fragment', p.albedo);
    meter('fragmentShader', 'roughnessmap_fragment', p.rugosidad);
    meter('fragmentShader', 'normal_fragment_maps', p.normal);
    meter('fragmentShader', 'emissivemap_fragment', `${luz ? 'totalEmissiveRadiance += vLuz * diffuseColor.rgb + vEmi;' : ''}\n${p.emision || ''}`);
    if (farolas) meter('fragmentShader', 'lights_fragment_begin', bucleFarolas(farolas === 'brillo'));
    meter('fragmentShader', 'dithering_fragment', p.fin);
  };
  m.customProgramCacheKey = () => `${luz}|${farolas}|${fisico}|${clave}`;
  return m;
}

export const color = (hex, mult = 1) => new Color(hex).multiplyScalar(mult);
export { Vector4 };
