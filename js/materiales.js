// Luz del ambiente: cielo fotográfico, calima y extensiones comunes de los materiales.
import { AddEquation, CustomBlending, Matrix4, MeshLambertMaterial, MeshPhysicalMaterial, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, ShaderChunk, Vector2, Vector3, Vector4, ZeroFactor } from './three.min.js';

export const SOL = new Vector3(0, 1, 0); // dirección hacia el sol: la cambia `ponerAmbiente`
const v3 = (x = 0, y = 0, z = 0) => ({ value: new Vector3(x, y, z) });
export const uniformes = {
  uArido: { value: null }, uPoro: { value: null }, uFisuras: { value: null }, uLaca: { value: null },
  uDetalle: { value: 0 }, uLluvia: { value: 0 }, uFreno: { value: 0 }, uCuenta: { value: -4 },
  uGrano: { value: 1 }, // 0: nadie promedia el grano, así que no se usa
  uFase: { value: 0 }, // desplaza el grano en cada fotograma para que la acumulación temporal lo promedie
  uPliega: { value: 0 }, // cuánto se comprime la luz al guardarla (GLSL_PLIEGUE). Solo vale algo mientras se dibuja la escena en el móvil
  uTiempo: { value: 0 }, uTunel: { value: 0 }, uSol: { value: SOL }, uCielo: { value: null }, uRuido: { value: null }, uDens: { value: .00019 },
  uSombra: { value: new Vector4(0, 0, 0, 60) }, // centro y radio de la zona con sombras dibujadas
  uSesgo: { value: 0 }, uSesgoG: { value: 1 }, uCurvaFaro: { value: 0 }, uFaroPos: v3(), uFaroDir: v3(0, 0, 1), uBosque: { value: 0 }, uYo: v3(),
  uAz: { value: new Vector2(1, 0) }, uGiro: { value: 0 }, uLejos: v3(), uCerca2: v3(), uSuelo: v3(), uCenit: v3(), uFoto: v3(1, 1, 1), uFotoK: v3(1, 1, 1), uSat: { value: 1 }, uSolCol: v3(), uDisco: { value: 1 }, uMojado: { value: 0 }, uFarolas: { value: 0 }, uFaros: { value: 0 }, uNoche: { value: 0 }, uUrbe: { value: 0 },
  uPrevC: { value: null }, uPrevV: { value: new Vector2(1, 1) }, uPrevVP: { value: new Matrix4() }, uPrevI: { value: new Vector4(.25, 9000, 0, 0) }, // imagen anterior para los reflejos (distancia en alfa; uPrevV: parte ocupada): cerca, lejos, pasos (0: sin reflejos)
  uAmb: { value: Array.from({ length: 6 }, () => new Vector3()) }, // luz que llega de cada lado (+x -x +y -y +z -z), sacada del mapa de reflejos al montar el escenario
  uLamparas: { value: 1 }, // cuánto alumbran las farolas
  uNubes: { value: 0 }, // cuánto tapan el sol las sombras de nube que cruzan el suelo
  uReb: { value: null }, uRebCaja: { value: new Vector4(0, 0, 0, 0) }, uRebK: { value: new Vector3(0, 0, 1) }, // mundo abierto (rebote.js): hasta qué altura llega la sombra y cuánta luz devuelve la calle; dónde está el plano; si se usa, luz que queda en la sombra y si de cerca hay mapa de sombras
  uFundidas: { value: Array.from({ length: 6 }, () => new Vector4()) }, // farolas tumbadas: su charco de luz se apaga
  uCoches: { value: Array.from({ length: 6 }, () => new Vector4()) }, // coches cercanos: x, y, z y rumbo; en el aspecto dibujado cada uno lleva su mancha de sombra
  uLamp: { value: [new Vector4(0, 1e4, 0, 0), new Vector4(0, 1e4, 0, 0), new Vector4(0, 1e4, 0, 0)] }, // farolas más cercanas al jugador: posición e intensidad
};
// Son iguales para todos los materiales mientras se dibuja una imagen: la gráfica los recibe una vez por programa (scripts/three.mjs). Las texturas no entran, que se enchufan cada vez
for (const u of Object.values(uniformes)) if (u.value !== null && !u.value.isTexture) u.comun = true;
export function ponerAmbiente(a, cielo) {
  const e = a.elev * Math.PI / 180, l = Math.hypot(...a.az), [x, z] = a.az.map(v => v / l), u = uniformes;
  SOL.set(x * Math.cos(e), Math.sin(e), z * Math.cos(e)).normalize(); u.uAz.value.set(x, z); u.uGiro.value = a.u - Math.atan2(z, x) / (Math.PI * 2); u.uCielo.value = cielo;
  for (const [k, c] of [['uLejos', a.lejos], ['uCerca2', a.cerca], ['uSuelo', a.suelo], ['uCenit', a.cenit], ['uFoto', a.foto], ['uFotoK', a.espejo || [1, 1, 1]], ['uSolCol', a.color.map(v => v * a.fuerza / Math.PI)]]) u[k].value.set(...c);
  u.uLluvia.value = a.lluvia || 0; u.uSat.value = a.sat; u.uDens.value = a.dens; u.uDisco.value = a.disco; u.uMojado.value = a.mojado; u.uFarolas.value = a.farolas; u.uNoche.value = a.noche; u.uNubes.value = a.nubes || 0;
}

// En el móvil cada punto junta cuatro muestras. Juntando luz de verdad los bordes salen en escalones: media hoja y medio cielo dan casi cielo, y un cable fino desaparece.
// Por eso cada material guarda su color plegado y posproceso.js lo estira al leerlo. Quien escriba gl_FragColor por su cuenta en la escena debe pasar por `pliega`, o por `suma` si añade luz (con SUMA)
export const GLSL_PLIEGUE = /* glsl */`
  uniform float uPliega;
  // El cero hace falta: en el canto de un triángulo la gráfica alarga los colores fuera de él, y uno por debajo de cero dejaría la división en nada y un punto blanco en pantalla
  vec3 pliega(vec3 c){ c = clamp(c, 0., 9e3); return c / (1. + uPliega * max(c.r, max(c.g, c.b))); }
  vec4 suma(vec3 c){ c = max(c, 0.); float m = uPliega * max(c.r, max(c.g, c.b)); return vec4(c, m) / (1. + m); } // lo que tapa es justo lo que hace falta para que, al estirar, salgan sumadas
  vec3 estira(vec3 c){ return c / max(1. - uPliega * max(c.r, max(c.g, c.b)), .016); }`;
/** Vértices de flores y hierba: cuánto se mira a contraluz desde `p`, de 0 a 1. El sol atraviesa pétalos y briznas: se encienden y ganan color */
export const GLSL_CONTRALUZ = /* glsl */`
  uniform vec3 uSol; uniform float uDisco;
  float contraluz(vec3 p, float noche){ float a = max(dot(normalize(p - cameraPosition), uSol), 0.); return a * a * a * (1. - noche) * smoothstep(0., .4, uDisco); }
  vec3 enciende(vec3 c, float k){ return max(mix(vec3(dot(c, vec3(.3, .5, .2))), c, 1. + .32 * k), 0.) * (1. + k); }`;
export const SUMA = { transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor };
ShaderChunk.dithering_pars_fragment = GLSL_PLIEGUE; ShaderChunk.dithering_fragment = 'gl_FragColor.rgb = pliega(gl_FragColor.rgb);';
Object.getPrototypeOf(MeshLambertMaterial).prototype.onBeforeCompile = s => { s.uniforms.uPliega = uniformes.uPliega; }; // también a los que no pasan por `material`

export const GLSL_CIELO = /* glsl */`
  uniform vec2 uAz; uniform vec3 uLejos, uCerca2, uSuelo, uCenit;
  vec3 horizonte(vec2 d){ float a = dot(d, uAz) * .5 + .5; return mix(uLejos, uCerca2, a * a * a); }
  // Irradiancia del cielo y rebote del suelo, ya dividida por pi
  vec3 cieloDifuso(vec3 n){ return mix(uSuelo, uCenit, n.y * .5 + .5); }`;
export const GLSL_FOTO = /* glsl */`
  uniform sampler2D uCielo; uniform float uGiro, uSat; uniform vec3 uFoto, uFotoK;
  // ue: rumbo (de 0 a 1) y altura en grados. La cúpula los trae ya hechos de sus vértices
  vec3 cieloFotoEn(vec3 d, vec2 ue, float nivel){
    vec3 v = min(textureLod(uCielo, vec2(ue.x + uGiro, 1. - (90. - max(ue.y, -.23)) / 90.7), nivel).rgb, vec3(.982));
    vec3 c = v / (1. - v); c = max(mix(vec3(dot(c, vec3(.2126,.7152,.0722))), c, uSat), 0.) * uFoto;
    vec3 h = horizonte(normalize(d.xz + 1e-5)); c *= mix(vec3(1.), h / max(dot(h, vec3(.2126,.7152,.0722)), .001), .62 * exp(-max(d.y, 0.) * 4.2)); // lo bajo del cielo se tiñe con la luz del horizonte: oro hacia el sol, azul a la espalda
    return mix(h, c, smoothstep(-.004, .13, d.y));
  }
  // Lo mismo, visto en un reflejo. uFotoK: con el cielo cubierto se ve más claro de lo que alumbra, como en una foto expuesta para las nubes
  vec3 cieloFoto(vec3 d, float nivel){ return cieloFotoEn(d, vec2(atan(d.z, d.x) * .15915494, asin(clamp(d.y, -.004, 1.)) * 57.29578), nivel) * uFotoK; }`;

// Sigue el rayo reflejado por la imagen del fotograma anterior. Devuelve color y cuánto fiarse de él.
export const GLSL_REFLEJO = /* glsl */`
  uniform sampler2D uPrevC; uniform mat4 uPrevVP; uniform vec4 uPrevI; uniform vec2 uPrevV; uniform float uGrano;
  vec2 gTiembla = vec2(0.); // la copia es pequeña: se lee con un temblor de un píxel suyo y la acumulación temporal funde los escalones de las siluetas
  float prevDist(vec2 u){ return textureLod(uPrevC, u * uPrevV + gTiembla, 0.).a; } // interpolada: el contorno de lo que se refleja sale curvo y no en escalera
  vec4 reflejoPantalla(vec3 P, vec3 R, float rugoso){
    // Con pocos pasos (móvil) el rayo empieza más largo cuanto más lejos está el suelo: si no, no llega a los neones del fondo de la calle
    vec4 qP = uPrevVP * vec4(P, 1.), qR = uPrevVP * vec4(R, 0.); // el rayo ya proyectado: cada paso es una suma, no una matriz
    float az = mix(.5, fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFase, vec2(.06711056, .00583715)))), uGrano), t = .49 + .07 * az + (uPrevI.z < 9. ? .08 * min(distance(P, cameraPosition), 40.) : 0.), ant = 0., paso = .55, da = -1e4, db = 1.; vec2 S = vec2(textureSize(uPrevC, 0)); gTiembla = (vec2(az, fract(az * 57.31)) - .5) * 1.4 * uGrano / S; vec4 q; vec2 u = vec2(0.); bool toca = false; float fin = 0., roza = 1.;
    for (int i = 0; i < 26; i++) {
      if (float(i) >= uPrevI.z) break; q = qP + qR * t; if (q.w < uPrevI.x) break; u = q.xy / q.w * .5 + .5; if (u.x < 0. || u.x > 1. || u.y > 1. || u.y < 0.) break;
      float d = q.w - prevDist(u), gr = paso * 1.6 + .5; if (d > 0. && d < gr) { toca = true; db = d; roza = smoothstep(1., .62, d / gr); /* a punto de pasar por detrás: se apaga, no se corta */ fin = max(t, 1.2) * pow(1. + uPrevI.w, uPrevI.z - float(i) - 1.); break; } ant = t; da = d < 0. ? d : -1e4; paso = max(.55, t * uPrevI.w); t += paso;
    }
    if (!toca) return vec4(0.);
    float a = ant, b = t; for (int i = 0; i < 2; i++) { float m = (a + b) * .5; q = qP + qR * m; u = q.xy / q.w * .5 + .5; float e = q.w - prevDist(u); if (e > 0.) { b = m; db = e; } else { a = m; da = e; } }
    b = mix(a, b, da / (da - db)); // y el resto, en línea recta entre lo que faltaba y lo que sobra: a medias se quedaba, y una pared se reflejaba en terrazas
    q = qP + qR * b; u = q.xy / q.w * .5 + .5;
    // En el contorno de algo cercano la distancia interpolada queda entre las dos caras: comparada con la del píxel entero, dice si el rayo tocó de verdad o pasó por detrás
    float cubre = smoothstep(.6 + b * .07, .15 + b * .025, abs(q.w - texelFetch(uPrevC, ivec2(clamp(u * uPrevV * S, vec2(0.), S - 1.)), 0).a));
    // El agua sobre el árido alarga lo que refleja hacia quien mira: dos lecturas en vertical, borrosas a la medida del salto para que no se vean dos copias
    float nv = clamp(log2(1. + rugoso * b * 1.25) - .6, 0., 3.5), al = min(rugoso, .3) * .11 * smoothstep(.07, .16, rugoso); vec2 uv = u * uPrevV; vec3 co;
    if (al > .002) { float n2 = clamp(log2(al * S.y) + .3, nv, 4.); co = (min(textureLod(uPrevC, uv + vec2(0., al * .5), n2).rgb, vec3(14.)) + min(textureLod(uPrevC, uv - vec2(0., al * .5), n2).rgb, vec3(14.))) * .5; } else co = min(textureLod(uPrevC, uv, nv).rgb, vec3(14.));
    vec2 o = min(u, 1. - u); return vec4(co, smoothstep(0., .07, o.x) * smoothstep(0., .10, o.y) * smoothstep(170., 90., b) * smoothstep(1., .55, b / fin) * cubre * roza);
  }`;

ShaderChunk.common += '\nuniform float uFase;';
// Sin acumulación (móvil, donde uFase vale 0) nadie promedia el giro al azar de las muestras y la sombra sale con trama de tela: se deja fijo, con los cinco sitios ya calculados (eran diez senos y cosenos por punto)
{ const LEE = (x, y) => `texture( shadowMap, vec3( shadowCoord.xy + vec2( ${x}, ${y} ) * radius, shadowCoord.z ) )`, FIJAS = [[.3289, .2721], [-.7385, .0373], [.6705, -.6795], [-.0418, 1.1287], [-.8295, -.9758]].map(p => LEE(...p.map(v => v.toFixed(4)))).join(' + ');
  ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replace('fract( 52.9829189 * fract( dot( position,', 'fract( 52.9829189 * fract( dot( position + uFase,').replace('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', `if ( uFase < .5 ) return mix( 1.0, ( ${FIJAS} ) * .2, shadowIntensity );\nfloat phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;`); }
// Los brillos se ensanchan donde el relieve cambia más deprisa que los píxeles: así no chispean a lo lejos
ShaderChunk.lights_physical_fragment = ShaderChunk.lights_physical_fragment.replace('material.roughness += geometryRoughness;', 'material.roughness += geometryRoughness; { vec3 rx = dFdx(normal), ry = dFdy(normal); float r2 = material.roughness * material.roughness; material.roughness = sqrt(sqrt(clamp(r2 * r2 + min(.5 * (dot(rx, rx) + dot(ry, ry)), .16), 0., 1.))); }');
// Laca con algo más de brillo que un barniz corriente: el volumen del coche lo dibuja lo que refleja, no la luz de relleno
ShaderChunk.lights_physical_fragment = ShaderChunk.lights_physical_fragment.replace('material.clearcoatF0 = vec3( 0.04 );', 'material.clearcoatF0 = vec3( .070 );');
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
  .replaceAll('RE_Direct( directLight,', `${trasluz ? `reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3(.86,1.04,.42) * ${trasluz.toFixed(2)} * (.35 + .65 * max(dot(-geometryNormal, directLight.direction), 0.)) * .3183;` : ''} RE_Direct( directLight,`);
// Lo mate no refleja nada que se distinga: en vez de leer el mapa de reflejos dos veces por punto, mezcla seis colores ya promediados
const GLSL_AMBIENTE = /* glsl */`
  uniform vec3 uAmb[6];
  vec3 ambiente(vec3 n){ vec3 k = n * n; return k.x * (n.x > 0. ? uAmb[0] : uAmb[1]) + k.y * (n.y > 0. ? uAmb[2] : uAmb[3]) + k.z * (n.z > 0. ? uAmb[4] : uAmb[5]); }`;
const REFLEJOS = GLSL_AMBIENTE + '\n' + ShaderChunk.envmap_physical_pars_fragment
  .replace('vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );', 'vec4 envMapColor = vec4(ambiente(worldNormal), 1.);')
  .replace('vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );', 'vec4 envMapColor; if (roughness > .78) envMapColor = vec4(ambiente(reflectVec), 1.); else envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );');
const CLASES = { std: MeshStandardMaterial, fis: MeshPhysicalMaterial, lam: MeshLambertMaterial };

/**
 * Material del mundo.
 *  tipo: std | fis | lam (lam: vegetación, más barato, con cielo analítico)
 *  sol: lee `aSol` (sol visible, cielo visible, techo) horneado por vértice
 *  luz: lee `aLuz` (lámparas horneadas); emi: lee `aEmi`
 *  parches: vPars, vFin, vSombra, fPars, albedo, rugosidad, normal, emision, fin, reflejo
 */
// La escena se dibuja con menos píxeles que la pantalla, y la gráfica elegiría para ese tamaño unas texturas más pequeñas y lavadas.
// Se le piden las que tocan para el tamaño final: la acumulación temporal junta el detalle de varias imágenes
const NITIDAS = `uniform mediump float uSesgo, uSesgoG;
#define CON_SESGO
#undef texture2D
#define texture2D(s, u) texture(s, u, uSesgo)
#define textureGrad(s, u, x, y) textureGrad(s, u, (x) * uSesgoG, (y) * uSesgoG)
// Nivel de textura para textureLod, a falta de sumarle log2 del lado de la imagen. a y b: cuánto avanza la textura por píxel a lo ancho y a lo alto, al cuadrado.
// Va a medio camino entre lo que pide el lado largo del píxel y el corto. Dentro de una rama cuesta la mitad que textureGrad
float nivelDe(float a, float b){ return .5 * log2(max(sqrt(a * b), max(a, b) * .10) + 1e-12) + uSesgo; }
#define ladoDe(s) log2(float(textureSize(s, 0).x))
`;
/** alto: píxeles de alto que se dibujan; final: los de la imagen que se ve; k: cuánto se pide. Sin acumulación, poco: lo que sobra chispea */
export function afinarTexturas(alto, final, k = .8) { const b = Math.max(-1, Math.min(0, Math.log2(alto / final))) * k; uniformes.uSesgo.value = b; uniformes.uSesgoG.value = 2 ** b; }
export function material(opciones, { tipo = 'std', sol = true, luz = false, emi = false, faros = true, trasluz = 0, parches = {}, uniforms = {}, clave = '' } = {}) {
  const p = parches;
  const m = new CLASES[tipo](opciones);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniformes, uniforms); s.uniforms.uEspejo = { value: opciones.envMapIntensity ?? 1 }; // con el mapa puesto en la escena, three.js no hace caso de envMapIntensity
    const tras = (campo, donde, texto) => { if (texto) s[campo] = s[campo].replace(`#include <${donde}>`, `#include <${donde}>\n${texto}`); };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uTiempo, uNubes; uniform sampler2D uReb${/sampler2D[^;]*uRuido/.test(p.vPars || '') ? '' : ', uRuido'}; uniform vec4 uRebCaja; uniform vec3 uRebK; varying mediump vec3 vReb; ${sol ? 'attribute vec4 aSol; varying vec4 vSol;' : ''} ${luz ? 'attribute vec3 aLuz; varying vec3 vLuz; uniform vec4 uFundidas[6];' : ''} ${emi ? 'attribute vec3 aEmi; varying vec3 vEmi;' : ''}
      ${p.vPars || ''}`);
    tras('vertexShader', 'begin_vertex', `${sol ? 'vSol = aSol;' : ''} ${luz ? 'vLuz = aLuz * 8.; { vec3 pm = (modelMatrix * vec4(position, 1.)).xyz; for (int i = 0; i < 6; i++) if (uFundidas[i].w > 0.) vLuz *= 1. - .82 * smoothstep(19., 5., distance(pm.xz, uFundidas[i].xz)); }' : ''} ${emi ? 'vEmi = aEmi;' : ''}\n${p.vFin || ''}`);
    // La sombra lejana y el rebote se leen a tres metros de la pared, ya en la calle. Las nubes, manchas de cien metros que corren con el viento, dejan pasar parte del sol
    if (p.vSombra) s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', `#ifdef USE_SHADOWMAP\n${p.vSombra}\n#endif\n#include <shadowmap_vertex>`); // desde dónde se mira si algo le tapa el sol
    tras('vertexShader', 'fog_vertex', `vReb = vec3(-100., 0., 1.); if (uRebK.x + uNubes > .01) { vec2 rp = (vec4(mvPosition.xyz - viewMatrix[3].xyz, 0.) * viewMatrix).xz;
      if (uRebK.x > .5) vReb.xy = textureLod(uReb, (rp + (vec4(transformedNormal, 0.) * viewMatrix).xz * 3. - uRebCaja.xy) * uRebCaja.zw, 0.).rg - vec2(100., 0.);
      if (uNubes > .01) { vReb.z = 1. - uNubes * smoothstep(.45, .56, textureLod(uRuido, rp / 540. + uTiempo * vec2(.011, .006), 2.).r); vReb.y *= vReb.z; } }`);
    s.fragmentShader = NITIDAS + s.fragmentShader.replace('#include <fog_pars_fragment>', '').replace('#include <common>', `#include <common>
      #include <fog_pars_fragment>
      uniform float uCurvaFaro, uLamparas, uDetalle, uLluvia, uFreno, uTiempo, uTunel, uBosque, uMojado, uFarolas, uFaros, uNoche, uUrbe; uniform sampler2D uArido, uPoro, uFisuras, uLaca; uniform vec4 uSombra; uniform vec3 uFaroPos, uFaroDir, uSol, uSolCol, uYo, uRebK; varying mediump vec3 vReb; float gSol = 1., gAO = 1.;
      ${sol ? 'varying vec4 vSol;' : ''} ${luz ? 'varying vec3 vLuz;' : ''} ${emi ? 'varying vec3 vEmi;' : ''}
      ${p.fPars || ''}`);
    // Con barniz se pregunta dos veces por punto: el mundo entero solo se dibuja en la laca, que es la que hace de espejo; la capa de color se conforma con el mapa y la sombra de la calzada
    if (tipo !== 'lam') s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', !p.reflejo ? REFLEJOS : REFLEJOS.replace('return envMapColor.rgb * envMapIntensity;', `vec3 R = reflectVec; vec3 C = envMapColor.rgb; ${tipo === 'fis' ? `if (roughness > .2) C *= mix(.30, 1., smoothstep(-.20, .10, R.y)) * (1. - uTunel * .9); else {${p.reflejo} C *= mix(uEspejo, min(uEspejo, 1.35), uNoche);}` : p.reflejo + ' C *= mix(uEspejo, min(uEspejo, 1.35), uNoche);'} return C;`)).replace('#include <common>', '#include <common>\nuniform float uEspejo;');
    tras('fragmentShader', 'map_fragment', p.albedo);
    tras('fragmentShader', 'roughnessmap_fragment', p.rugosidad);
    tras('fragmentShader', 'metalnessmap_fragment', p.metal);
    tras('fragmentShader', 'normal_fragment_maps', p.normal);
    tras('fragmentShader', 'clearcoat_normal_fragment_maps', p.barniz);
    tras('fragmentShader', 'emissivemap_fragment', `${luz ? 'totalEmissiveRadiance += vLuz * diffuseColor.rgb * uLamparas;' : ''} ${emi ? 'totalEmissiveRadiance += vEmi * mix(.10, 1., max(uNoche, uTunel)) / (1. + .10 * max(vEmi.r, max(vEmi.g, vEmi.b)));' : ''}\n${p.emision || ''}
      ${sol ? `{ float lj = uRebK.x > .5 ? max(uRebK.y, smoothstep(-.9, .9, cameraPosition.y + vCalima.y - vReb.x)) : vSol.x; gSol *= mix(mix(lj, 1., uRebK.z), lj, smoothstep(uSombra.w * .62, uSombra.w, distance(cameraPosition + vCalima, uSombra.xyz))) * vSol.z; } gAO *= vSol.y;` : ''} gSol *= vReb.z;`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', luces(trasluz));
    s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `
      if (uRebK.x > .5) { reflectedLight.indirectDiffuse += diffuseColor.rgb * uSolCol * vec3(1.06, 1., .90) * (vReb.y * uRebK.z * (.115 - .085 * dot(normal, viewMatrix[1].xyz))); } // el suelo y las fachadas al sol alumbran lo que está en sombra
      ${tipo === 'lam' ? 'reflectedLight.indirectDiffuse += cieloDifuso(transpose(mat3(viewMatrix)) * normal) * diffuseColor.rgb * gAO;' : `reflectedLight.indirectDiffuse *= gAO; reflectedLight.indirectSpecular *= gAO * gAO;${tipo === 'fis' ? ' clearcoatSpecularIndirect *= .35 + .65 * gAO;' : ''}`}
      ${faros ? `if (uFaros > .01) {
        vec3 q = cameraPosition + vCalima - uFaroPos;
        float z = dot(q, uFaroDir);
        if (z > .5 && z < 94.) {
          // Dos haces con corte superior, apertura horizontal y un núcleo blanco.
          vec3 lado = normalize(vec3(-uFaroDir.z, 0., uFaroDir.x));
          float x = dot(q, lado) - uCurvaFaro * z * smoothstep(1., 12., z), y = dot(q, cross(lado, uFaroDir));
          vec2 uv = vec2(abs(x) - .72 - .035 * z, y) / (1. + .26 * z);
          if (uv.y < .42) {
          float foco = (exp(-dot(uv, uv) * 2.4) + .42 * exp(-dot(uv, uv) * .44)) * (1. - smoothstep(.08, .42, uv.y));
          vec3 n = transpose(mat3(viewMatrix)) * normal;
          float luz = uFaros * foco * smoothstep(.5, 6., z) * (1. - smoothstep(60., 94., z)) * (150. + 420. * max(n.y, 0.)) / (dot(q, q) * .17 + 46.);
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.91,.97,1.) * luz * (.38 + .62 * max(dot(n, -normalize(q)), 0.));
          }
        }
      }` : ''}`);
    if (p.fin) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `${p.fin}\n#include <dithering_fragment>`); // antes de plegar
  };
  m.customProgramCacheKey = () => `${tipo}|${sol}|${luz}|${emi}|${faros}|${trasluz}|${clave}`;
  return m;
}
