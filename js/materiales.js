// Luz del ambiente: cielo fotográfico, calima y extensiones comunes de los materiales.
import { DIBUJO } from './estilo.js';
import { Matrix4, MeshLambertMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShaderChunk, Vector2, Vector3, Vector4 } from './three.min.js';

export const SOL = new Vector3(0, 1, 0); // dirección hacia el sol: la cambia `ponerAmbiente`
const v3 = (x = 0, y = 0, z = 0) => ({ value: new Vector3(x, y, z) });
export const uniformes = {
  uArido: { value: null }, uPoro: { value: null }, uFisuras: { value: null }, uLaca: { value: null },
  uDetalle: { value: 0 }, uLluvia: { value: 0 }, uFreno: { value: 0 }, uCuenta: { value: -4 },
  uFase: { value: 0 }, // desplaza el grano en cada fotograma para que la acumulación temporal lo promedie
  uTiempo: { value: 0 }, uTunel: { value: 0 }, uSol: { value: SOL }, uCielo: { value: null }, uRuido: { value: null }, uDens: { value: .00019 },
  uSombra: { value: new Vector4(0, 0, 0, 60) }, // centro y radio de la zona con sombras dibujadas
  uFaroPos: v3(), uFaroDir: v3(0, 0, 1), uBosque: { value: 0 }, uYo: v3(),
  uAz: { value: new Vector2(1, 0) }, uGiro: { value: 0 }, uLejos: v3(), uCerca2: v3(), uSuelo: v3(), uCenit: v3(), uFoto: v3(1, 1, 1), uSat: { value: 1 }, uSolCol: v3(), uDisco: { value: 1 }, uMojado: { value: 0 }, uFarolas: { value: 0 }, uFaros: { value: 0 }, uNoche: { value: 0 }, uUrbe: { value: 0 },
  uPrevC: { value: null }, uPrevV: { value: new Vector2(1, 1) }, uPrevVP: { value: new Matrix4() }, uPrevI: { value: new Vector4(.25, 9000, 0, 0) }, // imagen anterior para los reflejos (distancia en alfa; uPrevV: parte ocupada): cerca, lejos, pasos (0: sin reflejos)
  uDia: { value: 0 }, uLamparas: { value: 1 }, // mundo abierto: 1 de día (el sol llega a todas partes) y cuánto alumbran las farolas
  uFundidas: { value: Array.from({ length: 6 }, () => new Vector4()) }, // farolas tumbadas: su charco de luz se apaga
  uCoches: { value: Array.from({ length: 6 }, () => new Vector4()) }, // coches cercanos: x, y, z y rumbo; en el aspecto dibujado cada uno lleva su mancha de sombra
  uLamp: { value: [new Vector4(0, 1e4, 0, 0), new Vector4(0, 1e4, 0, 0), new Vector4(0, 1e4, 0, 0)] }, // farolas más cercanas al jugador: posición e intensidad
};
export function ponerAmbiente(a, cielo) {
  const e = a.elev * Math.PI / 180, l = Math.hypot(...a.az), [x, z] = a.az.map(v => v / l), u = uniformes;
  SOL.set(x * Math.cos(e), Math.sin(e), z * Math.cos(e)).normalize(); u.uAz.value.set(x, z); u.uGiro.value = a.u - Math.atan2(z, x) / (Math.PI * 2); u.uCielo.value = cielo;
  for (const [k, c] of [['uLejos', a.lejos], ['uCerca2', a.cerca], ['uSuelo', a.suelo], ['uCenit', a.cenit], ['uFoto', a.foto], ['uSolCol', a.color.map(v => v * a.fuerza / Math.PI)]]) u[k].value.set(...c);
  u.uLluvia.value = a.lluvia || 0; u.uSat.value = a.sat; u.uDens.value = a.dens; u.uDisco.value = a.disco; u.uMojado.value = a.mojado; u.uFarolas.value = a.farolas; u.uNoche.value = a.noche;
}

export const GLSL_CIELO = /* glsl */`
  uniform vec2 uAz; uniform vec3 uLejos, uCerca2, uSuelo, uCenit;
  vec3 horizonte(vec2 d){ float a = dot(d, uAz) * .5 + .5; return mix(uLejos, uCerca2, a * a * a); }
  // Irradiancia del cielo y rebote del suelo, ya dividida por pi
  vec3 cieloDifuso(vec3 n){ return mix(uSuelo, uCenit, n.y * .5 + .5); }`;
export const GLSL_FOTO = /* glsl */`
  uniform sampler2D uCielo; uniform float uGiro, uSat; uniform vec3 uFoto;
  vec3 cieloFoto(vec3 d, float nivel){
    float u = atan(d.z, d.x) * .15915494 + uGiro, e = asin(clamp(d.y, -.004, 1.)) * 57.29578;
    vec3 v = min(textureLod(uCielo, vec2(u, 1. - (90. - e) / 90.7), nivel).rgb, vec3(.982));
    vec3 c = v / (1. - v); c = max(mix(vec3(dot(c, vec3(.2126,.7152,.0722))), c, uSat), 0.) * uFoto;
    return mix(horizonte(normalize(d.xz + 1e-5)), c, smoothstep(-.004, .13, d.y));
  }`;

// Sigue el rayo reflejado por la imagen del fotograma anterior. Devuelve color y cuánto fiarse de él.
export const GLSL_REFLEJO = /* glsl */`
  uniform sampler2D uPrevC; uniform mat4 uPrevVP; uniform vec4 uPrevI; uniform vec2 uPrevV;
  vec2 gTiembla = vec2(0.); // la copia es pequeña: se lee con un temblor de un píxel suyo y la acumulación temporal funde los escalones de las siluetas
  float prevDist(vec2 u){ vec2 S = vec2(textureSize(uPrevC, 0)); return texelFetch(uPrevC, ivec2(clamp(u * uPrevV * S + gTiembla, vec2(0.), S - 1.)), 0).a; }
  vec4 reflejoPantalla(vec3 P, vec3 R, float rugoso){
    float az = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFase, vec2(.06711056, .00583715)))), t = .49 + .07 * az, ant = 0., paso = .55; gTiembla = (vec2(az, fract(az * 57.31)) - .5) * 1.4; vec4 q; vec2 u = vec2(0.); bool toca = false;
    for (int i = 0; i < 26; i++) {
      if (float(i) >= uPrevI.z) break; q = uPrevVP * vec4(P + R * t, 1.); if (q.w < uPrevI.x) break; u = q.xy / q.w * .5 + .5; if (u.x < 0. || u.x > 1. || u.y > 1. || u.y < 0.) break;
      float d = q.w - prevDist(u); if (d > 0. && d < paso * 1.6 + .5) { toca = true; break; } ant = t; paso = max(.55, t * uPrevI.w); t += paso;
    }
    if (!toca) return vec4(0.);
    float a = ant, b = t; for (int i = 0; i < 5; i++) { float m = (a + b) * .5; q = uPrevVP * vec4(P + R * m, 1.); u = q.xy / q.w * .5 + .5; if (q.w > prevDist(u)) b = m; else a = m; }
    vec2 o = min(u, 1. - u); return vec4(min(textureLod(uPrevC, u * uPrevV, clamp(log2(1. + rugoso * b * 1.25) - .6, 0., 3.5)).rgb, vec3(14.)), smoothstep(0., .07, o.x) * smoothstep(0., .10, o.y) * smoothstep(170., 90., b));
  }`;

ShaderChunk.common += '\nuniform float uFase;';
ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replace('fract( 52.9829189 * fract( dot( position,', 'fract( 52.9829189 * fract( dot( position + uFase,');
// Los brillos se ensanchan donde el relieve cambia más deprisa que los píxeles: así no chispean a lo lejos
ShaderChunk.lights_physical_fragment = ShaderChunk.lights_physical_fragment.replace('material.roughness += geometryRoughness;', 'material.roughness += geometryRoughness; { vec3 rx = dFdx(normal), ry = dFdy(normal); float r2 = material.roughness * material.roughness; material.roughness = sqrt(sqrt(clamp(r2 * r2 + min(.5 * (dot(rx, rx) + dot(ry, ry)), .16), 0., 1.))); }');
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
    float dist = length(v), y0 = cameraPosition.y, dy = v.y;
    float k = .0045, caida = abs(dy) < .01 ? 1. : (1. - exp(-k * dy)) / (k * dy);
    return pow(dist * fogDensity * exp(-k * max(y0, 0.) * .5) * clamp(caida, 0., 3.), 1.15);
  }
  // Perspectiva aérea: el azul se dispersa antes que el rojo, y mirando al sol el aire se enciende
  vec3 enElAire(vec3 c, vec3 v){
    vec2 h = normalize(v.xz + 1e-5); float e = factorCalima(v), a = max(dot(h, uAz), 0.); a *= a; a *= a; a *= a; a *= a * a;
    vec3 f = 1. - exp(-e * vec3(.84, 1., 1.24)); return mix(c, horizonte(h) * fogColor * (1. + .30 * a * (1. - f)), f);
  }
#endif`;
ShaderChunk.fog_fragment = `
#ifdef USE_FOG
  gl_FragColor.rgb = enElAire(gl_FragColor.rgb, vCalima);
#endif`;

// El sol se multiplica por la sombra horneada (lejos) y por el techo (túnel). Las hojas además dejan pasar luz.
const luces = trasluz => ShaderChunk.lights_fragment_begin
  .replaceAll('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= gSol;')
  .replaceAll('RE_Direct( directLight,', `${trasluz ? `reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3(${DIBUJO ? '1.05,1.2,.55' : '.86,1.04,.42'}) * ${trasluz.toFixed(2)} * (.35 + .65 * max(dot(-geometryNormal, directLight.direction), 0.)) * .3183;` : ''} RE_Direct( directLight,`);
// Aspecto dibujado: la luz directa cae en dos escalones de borde limpio
if (DIBUJO) ShaderChunk.lights_lambert_pars_fragment = ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float nl0 = dot( geometryNormal, directLight.direction ), dotNL = smoothstep( .02, .07, nl0 ) * .58 + smoothstep( .48, .54, nl0 ) * .36;');
// Brillo dibujado para chapa, cristal y metal: cielo arriba, suelo abajo, una franja clara y la lámpara más cercana como una mancha
export const GLSL_BRILLO = /* glsl */`
  vec3 brilloDibujado(vec3 normal, float fuerza, vec4 lamp){
    vec3 N = normalize(transpose(mat3(viewMatrix)) * normal), V = normalize(vCalima), R = reflect(V, N); float f = .12 + .60 * pow(1. - max(-dot(V, N), 0.), 3.);
    vec3 c = mix(uSuelo * .35, mix(horizonte(normalize(R.xz + 1e-4)) * .9, uCenit * 1.5, smoothstep(.12, .75, R.y)), smoothstep(.02, .07, R.y)) + (uCenit * .9 + .10) * smoothstep(.30, .33, R.y) * smoothstep(.47, .44, R.y);
    vec3 q = lamp.xyz - cameraPosition - vCalima; return fuerza * (c * f + uSolCol * uDisco * .8 * smoothstep(.962, .970, dot(R, uSol)) + vec3(1., .80, .52) * lamp.w * 1.5 * smoothstep(.972, .980, dot(R, normalize(q)))); }`;
const CLASES = { std: MeshStandardMaterial, fis: MeshPhysicalMaterial, lam: MeshLambertMaterial };

/**
 * Material del mundo.
 *  tipo: std | fis | lam (lam: vegetación, más barato, con cielo analítico)
 *  sol: lee `aSol` (sol visible, cielo visible, techo) horneado por vértice
 *  luz: lee `aLuz` (lámparas horneadas); emi: lee `aEmi`
 *  parches: vPars, vFin, fPars, albedo, rugosidad, normal, emision, fin, reflejo
 */
export function material(opciones, { tipo = 'std', sol = true, luz = false, emi = false, faros = true, trasluz = 0, parches = {}, uniforms = {}, clave = '' } = {}) {
  const p = DIBUJO ? { ...parches, rugosidad: '', metal: '', barniz: '', reflejo: '', normal: tipo === 'lam' ? parches.normal : '', ...parches.dibujo } : parches;
  if (DIBUJO) { tipo = 'lam'; opciones = { ...opciones }; for (const k of ['roughness', 'metalness', 'envMapIntensity', 'clearcoat', 'clearcoatRoughness']) delete opciones[k]; }
  const m = new CLASES[tipo](opciones);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniformes, uniforms);
    const tras = (campo, donde, texto) => { if (texto) s[campo] = s[campo].replace(`#include <${donde}>`, `#include <${donde}>\n${texto}`); };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uTiempo; ${sol ? 'attribute vec4 aSol; varying vec4 vSol;' : ''} ${luz ? 'attribute vec3 aLuz; varying vec3 vLuz; uniform vec4 uFundidas[6];' : ''} ${emi ? 'attribute vec3 aEmi; varying vec3 vEmi;' : ''}
      ${p.vPars || ''}`);
    tras('vertexShader', 'begin_vertex', `${sol ? 'vSol = aSol;' : ''} ${luz ? 'vLuz = aLuz * ' + (DIBUJO ? '11.' : '8.') + '; { vec3 pm = (modelMatrix * vec4(position, 1.)).xyz; for (int i = 0; i < 6; i++) if (uFundidas[i].w > 0.) vLuz *= 1. - .82 * smoothstep(19., 5., distance(pm.xz, uFundidas[i].xz)); }' : ''} ${emi ? 'vEmi = aEmi;' : ''}\n${p.vFin || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '').replace('#include <common>', `#include <common>
      #include <fog_pars_fragment>
      uniform float uDia, uLamparas, uDetalle, uLluvia, uFreno, uTiempo, uTunel, uBosque, uMojado, uFarolas, uFaros, uNoche, uUrbe; uniform sampler2D uArido, uPoro, uFisuras, uLaca; uniform vec4 uSombra; uniform vec3 uFaroPos, uFaroDir, uSol, uYo; float gSol = 1., gAO = 1.; ${DIBUJO ? 'uniform vec3 uSolCol; uniform float uDisco; uniform vec4 uCoches[6];' + GLSL_BRILLO : ''}
      ${sol ? 'varying vec4 vSol;' : ''} ${luz ? 'varying vec3 vLuz;' : ''} ${emi ? 'varying vec3 vEmi;' : ''}
      ${p.fPars || ''}`);
    if (p.reflejo) s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', ShaderChunk.envmap_physical_pars_fragment.replace('return envMapColor.rgb * envMapIntensity;', `vec3 R = reflectVec; vec3 C = envMapColor.rgb; ${p.reflejo} return C * envMapIntensity;`));
    tras('fragmentShader', 'map_fragment', p.albedo);
    tras('fragmentShader', 'roughnessmap_fragment', p.rugosidad);
    tras('fragmentShader', 'metalnessmap_fragment', p.metal);
    tras('fragmentShader', 'normal_fragment_maps', p.normal);
    tras('fragmentShader', 'clearcoat_normal_fragment_maps', p.barniz);
    tras('fragmentShader', 'emissivemap_fragment', `${luz ? 'totalEmissiveRadiance += vLuz * diffuseColor.rgb * uLamparas;' : ''} ${emi ? 'totalEmissiveRadiance += vEmi;' : ''}\n${p.emision || ''}
      ${sol ? 'gSol *= mix(1., max(vSol.x, uDia), smoothstep(uSombra.w * .62, uSombra.w, distance(cameraPosition + vCalima, uSombra.xyz))) * vSol.z; gAO *= vSol.y;' : ''}`);
    if (DIBUJO && luz) tras('fragmentShader', 'emissivemap_fragment', `if (length(vCalima) < 70.) { vec3 ps = cameraPosition + vCalima; float so = 0.; for (int i = 0; i < 6; i++) { vec3 e = ps - uCoches[i].xyz; if (abs(e.y) < .7) { float s = sin(uCoches[i].w), c = cos(uCoches[i].w); vec2 l = abs(vec2(e.x * c - e.z * s, e.x * s + e.z * c)) - vec2(.62, 1.85); so = max(so, smoothstep(.42, .18, length(max(l, 0.)))); } } diffuseColor.rgb *= 1. - .72 * so; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', luces(trasluz));
    s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `
      ${tipo === 'lam' ? 'reflectedLight.indirectDiffuse += cieloDifuso(transpose(mat3(viewMatrix)) * normal) * diffuseColor.rgb * gAO;' : `reflectedLight.indirectDiffuse *= gAO; reflectedLight.indirectSpecular *= gAO * gAO;${tipo === 'fis' ? ' clearcoatSpecularIndirect *= .35 + .65 * gAO;' : ''}`}
      ${faros ? `if (uFaros > .01) {
        vec3 q = cameraPosition + vCalima - uFaroPos;
        float z = dot(q, uFaroDir);
        if (z > .5 && z < 94.) {
          // Dos haces con corte superior, apertura horizontal y un núcleo blanco.
          vec3 lado = normalize(vec3(-uFaroDir.z, 0., uFaroDir.x));
          float x = dot(q, lado), y = dot(q, cross(lado, uFaroDir));
          vec2 uv = vec2(abs(x) - .72 - .035 * z, y) / (1. + .26 * z);
          if (uv.y < .42) {
          float foco = (exp(-dot(uv, uv) * 2.4) + .42 * exp(-dot(uv, uv) * .44)) * (1. - smoothstep(.08, .42, uv.y));
          vec3 n = transpose(mat3(viewMatrix)) * normal;
          float luz = uFaros * foco * smoothstep(.5, ${DIBUJO ? '3.8' : '6.'}, z) * (1. - smoothstep(60., 94., z)) * ${DIBUJO ? '132. / (dot(q, q) * .55 + 23.)' : '(150. + 420. * max(n.y, 0.)) / (dot(q, q) * .17 + 46.)'};
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.91,.97,1.) * luz * (.38 + .62 * max(dot(n, -normalize(q)), 0.));
          }
        }
      }` : ''}`);
    tras('fragmentShader', 'dithering_fragment', p.fin);
  };
  m.customProgramCacheKey = () => `${tipo}|${sol}|${luz}|${emi}|${faros}|${trasluz}|${clave}`;
  return m;
}
