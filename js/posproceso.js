// Cadena final: escena HDR a menos píxeles -> oclusión y sombra de contacto -> acumulación temporal a tamaño completo ->
// reflejos, resplandor y exposición -> desenfoque de movimiento, curva de cine, nitidez y grano.
// La escena se dibuja en una región de un lienzo fijo: cambiar la resolución sobre la marcha no crea ni borra texturas.
import { GLSL_PLIEGUE, uniformes } from './materiales.js';
import {
  Quaternion,
  DepthTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedIntType, Vector2, Vector3, Vector4, WebGL3DRenderTarget, WebGLRenderTarget, AdditiveBlending,
} from './three.min.js';

const VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
// uReg: parte de las imágenes auxiliares que se ha dibujado; uRegE: parte de la escena; uTan: apertura de la cámara
const PROF = `uniform sampler2D tProf; uniform vec2 uCerca, uReg, uRegE, uTan;
  float lineal(float z){ return uCerca.x * uCerca.y / (uCerca.y - z * (uCerca.y - uCerca.x)); }
  float hondo(vec2 u){ return texture2D(tProf, u * uRegE).r; }
  vec3 vistaDe(vec2 u, float z){ float d = lineal(z); return vec3((u * 2. - 1.) * uTan * d, -d); }`;
// Dónde estaba en el fotograma anterior lo que se ve en cada punto. Los coches llevan su propia caja, así que se mueven con ellos y no con el suelo
const CAJAS = 8, VELOCIDAD = `uniform mat4 uReproy, uCajaI[${CAJAS}], uCajaP[${CAJAS}]; uniform vec3 uCajaM[${CAJAS}]; uniform vec4 uCajaC[${CAJAS}]; uniform int uCajas; uniform float uCajaZ;
  // La primera caja es la del coche propio, cuando se ve
  uniform float uYoC; float enYo(vec3 P){ if (uYoC < .5) return 0.; vec3 l = abs((uCajaI[0] * vec4(P, 1.)).xyz - vec3(0., uCajaM[0].y + .05, 0.)) - uCajaM[0]; return step(max(l.x, max(l.y, l.z)), .0); }
  vec2 antesDe(vec2 u, float z, vec3 P){ vec4 q = uReproy * vec4(vec3(u, z) * 2. - 1., 1.);
    if (P.z > uCajaZ) for (int i = 0; i < ${CAJAS}; i++) { if (i >= uCajas) break; vec3 dc = P - uCajaC[i].xyz; if (dot(dc, dc) > uCajaC[i].w) continue; /* casi ningún punto está cerca de un coche: se sabe con una resta */ vec3 l = (uCajaI[i] * vec4(P, 1.)).xyz; if (all(lessThan(abs(l - vec3(0., uCajaM[i].y + .07, 0.)), uCajaM[i]))) { q = uCajaP[i] * vec4(l, 1.); break; } }
    return q.xy / q.w * .5 + .5; }`;
const halton = (i, b) => { let f = 1, v = 0; while (i > 0) { f /= b; v += f * (i % b); i = Math.floor(i / b); } return v; }, FASES = 16, TEMBLOR = Array.from({ length: FASES }, (_, i) => [halton(i + 1, 2) - .5, halton(i + 1, 3) - .5]);
const R11G11B10 = 35899, RGB = 1022; // la mitad de memoria y de tráfico que RGBA de 16 bits

/** Lo estrecha que es la campana con que se juntan los píxeles. r: píxeles de pantalla por cada uno dibujado. Con tope: si no, a mucha distancia ningún vecino contaba y la imagen se llenaba de puntos blancos */
export const afilado = r => Math.min(6.5, 1.9 * r * r);
/** Lo que tarda la gráfica en cada imagen, donde el navegador deja medirlo. 0: no se sabe. Se lee con retraso y sin esperar, que esperar es un tirón */
export function crearCrono(gl) {
  let ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), libres = [], cola = [], activa = null, ms = 0, n = 0;
  gl.canvas?.addEventListener?.('webglcontextrestored', () => { ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); libres = []; cola = []; activa = null; ms = 0; });
  return {
    get ms() { return ms; },
    empieza() {
      if (!ext || gl.isContextLost()) return;
      while (cola.length && gl.getQueryParameter(cola[0], gl.QUERY_RESULT_AVAILABLE)) { const q = cola.shift(), v = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; libres.push(q); if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && v > .3 && v < 250) ms = ms ? ms + (v - ms) * .2 : v; }
      if (cola.length > 3 || ++n % 4) return; activa = libres.pop() || gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, activa);
    },
    acaba() { if (!activa) return; gl.endQuery(ext.TIME_ELAPSED_EXT); cola.push(activa); activa = null; },
  };
}
export function crearPosproceso(renderer) {
  const crono = crearCrono(renderer.getContext());
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new Scene(), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; esc.add(quad);
  const op = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
  const ligero = renderer.extensions.has('EXT_color_buffer_float') ? { type: R11G11B10, format: RGB } : {};
  const mat = (fragmentShader, uniforms, { vs = VS, ...extra } = {}) => new ShaderMaterial({ vertexShader: vs, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending, ...extra });
  let rt, copia, tAO, tRayos, tBorra, niveles = [], historia = [], nivel = { movimiento: true, muestras: 4, bloom: 5, reflejo: 0, oclusion: 0, temporal: 0 };
  const reg = new Vector2(1, 1), regE = new Vector2(1, 1), comun = { uCerca: { value: new Vector2() }, uReg: { value: reg }, uRegE: { value: regE }, uTan: { value: new Vector2(1, 1) }, tProf: { value: null } }, movil = { uReproy: { value: new Matrix4() }, uCajaI: { value: Array.from({ length: CAJAS }, () => new Matrix4()) }, uCajaP: { value: Array.from({ length: CAJAS }, () => new Matrix4()) }, uCajaM: { value: Array.from({ length: CAJAS }, () => new Vector3()) }, uCajaC: { value: Array.from({ length: CAJAS }, () => new Vector4()) }, uCajas: { value: 0 }, uCajaZ: { value: 0 }, uYoC: { value: 0 } }, fase = { uFase: uniformes.uFase };

  const mBaja = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px, uRe; uniform float corte;
    vec3 m(vec2 o){ vec3 c = min(texture2D(t, clamp(vU + o * px, px * .5, 1. - px * .5) * uRe).rgb, vec3(40.)); return corte != 0. ? c / (1. + max(c.r, max(c.g, c.b)) * corte) : c; } // la primera vez estira y recorta en la misma cuenta
    void main(){ gl_FragColor = vec4(m(vec2(0.)) * .25 + (m(vec2(-1.,-1.)) + m(vec2(1.,-1.)) + m(vec2(-1.,1.)) + m(vec2(1.,1.))) * .125 + (m(vec2(-2.,0.)) + m(vec2(2.,0.)) + m(vec2(0.,-2.)) + m(vec2(0.,2.))) * .0625, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, uRe: { value: new Vector2(1, 1) }, corte: { value: 0 } });
  const mSube = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px; uniform float k;
    void main(){ vec3 c = texture2D(t, vU).rgb * 4.; c += (texture2D(t, vU + px * vec2(1.,0.)).rgb + texture2D(t, vU - px * vec2(1.,0.)).rgb + texture2D(t, vU + px * vec2(0.,1.)).rgb + texture2D(t, vU - px * vec2(0.,1.)).rgb) * 2.;
    c += texture2D(t, vU + px).rgb + texture2D(t, vU - px).rgb + texture2D(t, vU + px * vec2(1.,-1.)).rgb + texture2D(t, vU + px * vec2(-1.,1.)).rgb; gl_FragColor = vec4(c / 16. * k, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, k: { value: 1 } }, { blending: AdditiveBlending, transparent: true });

  // Sombra de contacto: cuánto tapan los alrededores a cada punto, a media resolución
  const mAO = mat(`varying vec2 vU; uniform vec2 px; uniform float uEsc, uFase; uniform vec4 uLuzV; uniform float uContacto, uYoC; uniform mat4 uCajaI[1]; uniform vec3 uCajaM[1]; ${PROF}
    void main(){
      // Se lee siempre en el centro de un píxel de la escena: en la frontera entre dos, el suelo liso sale escalonado y se raya
      vec2 U = (floor(vU / px + .25) + .5) * px; float z = hondo(U); if (z > .9999) { gl_FragColor = vec4(1., 1., 0., 1.); return; } vec3 P = vistaDe(U, z); float d = -P.z; if (PASOS < 10 && d > 36.) { gl_FragColor = vec4(1., d / 400., 0., 1.); return; } // en el móvil, solo lo cercano
      if (uYoC > .5) { vec3 l = abs((uCajaI[0] * vec4(P, 1.)).xyz - vec3(0., uCajaM[0].y + .05, 0.)) - uCajaM[0]; if (max(l.x, max(l.y, l.z)) < 0.) { gl_FragColor = vec4(1., d / 400., 0., 1.); return; } } // el coche propio ya trae su sombra hecha, más fina; esta le dejaba rayas en la chapa
      vec2 hx = vec2(px.x, 0.), hy = vec2(0., px.y); vec3 a = vistaDe(U + hx, hondo(U + hx)) - P, a2 = P - vistaDe(U - hx, hondo(U - hx)), b = vistaDe(U + hy, hondo(U + hy)) - P, b2 = P - vistaDe(U - hy, hondo(U - hy));
      vec3 N = normalize(cross(abs(a.z) < abs(a2.z) ? a : a2, abs(b.z) < abs(b2.z) ? b : b2)); vec2 cu = mod(floor(gl_FragCoord.xy), 2.);
      // En el móvil el ruido se repite cada 2×2: el suavizado, que lee a medio píxel, lo cancela entero
      float gr = PASOS < 10 ? fract((cu.x * 2. + cu.y * 3. - 4. * cu.x * cu.y + .5) * .25 + uFase * .11059) : fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFase, vec2(.06711056, .00583715)))), g = gr * 6.283, s = 0., ra = min(1.1 * uEsc / d, .16);
      for (int i = 0; i < MUESTRAS; i++) { float f = (float(i) + .5) / float(MUESTRAS), an = g + float(i) * 2.39996, r = ra * sqrt(f); vec2 u = vU + vec2(cos(an) * px.x / px.y, sin(an)) * r; u = (floor(clamp(u, px, 1. - px * 2.) / px) + .5) * px; vec3 v = vistaDe(u, hondo(u)) - P; float l = dot(v, v); s += max(dot(v, N) - .02 - d * .0016, 0.) / (l + .06) * smoothstep(2.6, .4, l); }
      // Sombra de contacto: un paseo corto hacia la luz por lo que ya está dibujado. Cierra el hueco bajo ruedas, bordillos y cajas que el mapa de sombras no ve
      float k = 0.; vec3 L = normalize(uLuzV.xyz - P * uLuzV.w); float nl = dot(N, L);
      if (uContacto > .01 && d < (PASOS < 10 ? 32. : 80.) && nl > .02) { float largo = .38 + d * .022, paso = largo / float(PASOS); vec3 q = P + N * (.012 + d * .0022);
        for (int i = 0; i < PASOS; i++) { vec3 a3 = q + L * paso * (float(i) + gr); vec2 u = a3.xy / (-a3.z * uTan) * .5 + .5; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) break; float h = -a3.z - lineal(hondo(u)); if (h > .008 + d * .0016 && h < .22 + d * .012) { k = 1. - float(i) * .55 / float(PASOS); break; } }
        k *= (PASOS < 10 ? smoothstep(32., 20., d) : smoothstep(80., 45., d)) * smoothstep(.02, .16, nl) * uContacto; }
      gl_FragColor = vec4(clamp(1. - s * 1.7 / float(MUESTRAS) * (PASOS < 10 ? smoothstep(36., 22., d) : smoothstep(130., 60., d)), 0., 1.), d / 400., k, 1.);
    }`, { ...fase, uLuzV: { value: new Vector4(0, 1, 0, 0) }, uContacto: { value: 0 }, px: { value: new Vector2() }, uEsc: { value: 1 }, uYoC: movil.uYoC, uCajaI: movil.uCajaI, uCajaM: movil.uCajaM, ...comun }, { defines: { MUESTRAS: 8, PASOS: 10 } });

  // Acumulación temporal: cada fotograma se dibuja con un temblor de menos de un píxel y se suma a los anteriores, llevados a su sitio.
  // Suaviza bordes, brillos y ruido, y reconstruye el tamaño completo desde menos píxeles
  const mTiempo = mat(`varying vec2 vU; uniform sampler2D tEsc, tHist, tAO; uniform vec2 px, uJit, uSal; uniform float uAlfa, uAfila; ${PROF} ${VELOCIDAD}
    vec3 aY(vec3 c){ return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); } vec3 deY(vec3 c){ float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
    float pow2(float x){ return x * x; } float pow4(float x){ x *= x; return x * x; } vec3 baja(vec3 c){ return c / (1. + max(c.r, max(c.g, c.b))); } vec3 alza(vec3 c){ return c / max(1. - max(c.r, max(c.g, c.b)), .012); }
    vec3 hist(vec2 u){ // Catmull-Rom en cinco lecturas: no emborrona al releerse
      vec2 p = u * uSal, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, a = (c - 1.) / uSal, b = (c + w2 / w12) / uSal, d = (c + 2.) / uSal;
      vec4 r = vec4(baja(texture2D(tHist, vec2(b.x, a.y)).rgb), 1.) * w12.x * w0.y + vec4(baja(texture2D(tHist, vec2(a.x, b.y)).rgb), 1.) * w0.x * w12.y + vec4(baja(texture2D(tHist, b).rgb), 1.) * w12.x * w12.y + vec4(baja(texture2D(tHist, vec2(d.x, b.y)).rgb), 1.) * w3.x * w12.y + vec4(baja(texture2D(tHist, vec2(b.x, d.y)).rgb), 1.) * w12.x * w3.y;
      return max(r.rgb / r.a, 0.); }
    void main(){
      vec2 S = 1. / px, p = vU * S + uJit; ivec2 M = ivec2(S + .5) - 1, c = clamp(ivec2(floor(p)), ivec2(0), M);
      vec3 m1 = vec3(0.), m2 = vec3(0.), su = vec3(0.), sb = vec3(0.); float ws = 0., wb = 0., wm = 0., zc = 1.; ivec2 cc = c;
      // LIGERO: solo la cruz de cinco vecinos, para móviles
      #ifdef LIGERO
      #define RADIO 1.5
      #define TOMAS 4
      const int N = 5; ivec2 cruz[5] = ivec2[5](ivec2(0), ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
      #define VECINO(i) cruz[i]
      #define HONDURA(i) true
      // Dos campanas sin exponenciales: en el móvil se piden cinco por píxel de pantalla
      #define PESO(x) pow4(max(0., 1. - (x) * .25))
      #define ANCHO(x) pow2(max(0., 1. - (x) * .5))
      #else
      #define RADIO 1.4
      #define TOMAS 5
      const int N = 9;
      #define VECINO(i) ivec2(i % 3 - 1, i / 3 - 1)
      #define HONDURA(i) (i % 2 == 0)
      #define PESO(x) exp(-(x))
      #define ANCHO(x) exp(-(x) * 1.15)
      #endif
      for (int i = 0; i < N; i++) { ivec2 q = clamp(c + VECINO(i), ivec2(0), M); vec3 v = aY(baja(clamp(texelFetch(tEsc, q, 0).rgb, 0., 60.))); vec2 d = vec2(q) + .5 - p; float d2 = dot(d, d), w = PESO(d2 * uAfila); su += v * w; ws += w; wm = max(wm, w); w = ANCHO(d2); sb += v * w; wb += w; m1 += v; m2 += v * v; if (HONDURA(i)) { float z = texelFetch(tProf, q, 0).r; if (z < zc) { zc = z; cc = q; } } }
      m1 /= float(N); vec3 sg = sqrt(max(m2 / float(N) - m1 * m1, 0.)), cur = ws > 1e-4 ? su / ws : sb / wb; float f = 1.;
      #ifdef OCLUSION
      { float zl = lineal(hondo(vU)), ao = 0., co = 0., w = 0.;
        #ifdef LIGERO
        // Una lectura en la esquina de cuatro puntos los promedia, y con eso se va el grano, que se repite cada 2×2. Donde hay un borde no se fía
        ao = w = 1.; if (zl < 48.) { vec2 ta = vec2(textureSize(tAO, 0)); vec3 m = texture2D(tAO, clamp(floor(vU * uReg * ta + .5) / ta, vec2(0.), uReg - 1. / ta)).rgb; float k = smoothstep(.22, .06, abs(m.y * 400. - zl) / (1. + zl * .25)); ao = mix(1., m.x, k); co = m.z * k; }
        #else
        for (int i = 0; i < TOMAS; i++) { vec2 q = i == 4 ? vec2(0.) : vec2(float(i % 2) * 2. - 1., float(i / 2) * 2. - 1.) * RADIO; vec3 m = texture2D(tAO, clamp(vU + q * px, px * 2., 1. - px * 2.) * uReg).rgb; float k = exp(-abs(m.y * 400. - zl) * (6. / (1. + zl * .3))) + 1e-4; ao += m.x * k; co += m.z * k; w += k; }
        #endif
        f = ao / w * (1. - co / w); }
      #endif
      vec2 uc = (vec2(cc) + .5) * px, a = vU + antesDe(uc, zc, vistaDe(uc, zc)) - uc; float ve = length((a - vU) * uSal), al = 1.; bool hay = uAlfa > .5 && a.x > 0. && a.x < 1. && a.y > 0. && a.y < 1.;
      cur = mix(cur, sb / wb, hay ? smoothstep(12., 60., ve) * .45 : 1.); // sin historia o muy deprisa, mejor suave que dentado
      // Lo oscurecido por la oclusión se aplica antes de acumular, para que su grano también se limpie
      vec3 nu = alza(deY(cur)); float br = max(nu.r, max(nu.g, nu.b)), ff = mix(f, 1., smoothstep(.9, 3., br)); nu *= ff;
      if (hay) {
        vec3 h = aY(baja(alza(hist(a)) / max(ff, .05))); if (any(isnan(h)) || any(isinf(h))) h = m1; vec3 e = sg * mix(1.6, 1.05, smoothstep(2., 24., ve)) + .0015, q = h - m1, t = abs(q / e); float k = max(t.x, max(t.y, t.z)); h = k > 1. ? m1 + q / k : h; cur = mix(cur, sb / wb, smoothstep(1.4, 6., k) * .55);
        al = clamp(mix(.055, .13, smoothstep(1., 30., ve)) * mix(.25, 1., wm), .018, 1.); nu = alza(mix(max(deY(h), 0.), baja(alza(deY(cur))), al)) * ff;
      }
      gl_FragColor = vec4(min(nu, vec3(60.)), 1.);
    }`, { tEsc: { value: null }, tHist: { value: null }, tAO: { value: null }, px: { value: new Vector2() }, uJit: { value: new Vector2() }, uSal: { value: new Vector2() }, uAlfa: { value: 0 }, uAfila: { value: 2.3 }, ...comun, ...movil });
  // Exposición: la pupila se abre y se cierra según lo que hay delante, comparado con lo que venía viendo
  const mPupila = mat(`uniform sampler2D t, tAntes; uniform float uPaso; void main(){ float s = 0., w = 0.; for (int i = 0; i < 24; i++) { vec2 u = vec2(float(i % 6) + .5, float(i / 6) + .5) / vec2(6., 4.); float k = 1. - .6 * length(u - vec2(.5, .45)); s += log(clamp(dot(texture2D(t, u).rgb, vec3(.2126, .7152, .0722)), .004, 6.)) * k; w += k; }
    float l = s / w; vec2 a = texelFetch(tAntes, ivec2(0), 0).rg; gl_FragColor = uPaso < 0. ? vec4(l, l, 0., 1.) : vec4(mix(a.x, l, 1. - exp(-uPaso * 1.6)), mix(a.y, l, 1. - exp(-uPaso * .05)), 0., 1.); }`, { t: { value: null }, tAntes: { value: null }, uPaso: { value: -1 } });
  const pupila = [0, 1].map(() => new WebGLRenderTarget(1, 1, { ...op, minFilter: NearestFilter, magFilter: NearestFilter })); let pu = 0;

  // El color de cine (curva, tono de cada ambiente y etalonaje) es el mismo para cada valor de entrada: se calcula una vez en una tabla de 32 x 32 x 32 y cada píxel solo la lee
  const tabla = new WebGL3DRenderTarget(32, 32, 32, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }), puesta = [NaN, 0, 0, 0, 0, 0];
  const mTabla = mat(`varying vec2 vU; uniform float uZ, uNoche, uContraste, uCine; uniform vec3 uTono;
    // Curva por tramos (pie, recta y hombro largo): los rojos y los neones siguen siendo de su color aunque brillen
    vec3 foto(vec3 x){ const float m = .22, a = 1.06, l = .42, L0 = (1. - m) * l / a, S0 = m + L0, S1 = m + a * L0, C2 = a / (1. - S1);
      vec3 w0 = 1. - smoothstep(0., m, x), w2 = step(m + L0, x), T = m * pow(max(x, 1e-5) / m, vec3(1.28)), H = 1. - (1. - S1) * exp(-C2 * (x - S0)); return T * w0 + (m + a * (x - m)) * (1. - w0 - w2) + H * w2; }
    vec3 aces(vec3 v){
      v = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * v;
      vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; v = a / b;
      return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * v, 0., 1.);
    }
    void main(){
      vec3 e = vec3((gl_FragCoord.xy - .5) / 31., uZ), col = (exp2(e * 9.) - 1.) / 32.;
      col *= .80; { float m = max(col.r, max(col.g, col.b)); col = mix(col, vec3(m), smoothstep(1.6, 14., m) * .55); } col = mix(foto(col), aces(col * mix(1.14, 1.3, uNoche)), mix(.9, .5, uNoche)); // solo lo que deslumbra de verdad se va a blanco
      // Etalonaje: sombras frescas, luces de miel y el tono de cada ambiente
      float L = dot(col, vec3(.2126,.7152,.0722)); col = mix(vec3(L), col, 1.13); col *= uTono * mix(vec3(.93, 1.0, 1.07), vec3(1.035, 1.0, .955), smoothstep(.02, .55, L)); col = mix(col, col * col * (3. - 2. * col), clamp((uContraste - 1.) * 2. + .16, 0., 1.));
      col += vec3(.002,.003,.005) * mix(.25, 1., uNoche) * (1. - smoothstep(0.,.30,L)); // de día el negro es negro
      // Luz de cielo cubierto: lo verde se apaga y se oscurece, los demás colores aflojan algo y la sombra tira a azul. Lo claro no se toca
      { L = dot(col, vec3(.2126,.7152,.0722)); float m = max(max(col.r, max(col.g, col.b)), 1e-4), v = min(1., 1.6 * clamp((min(col.g, col.r * 1.35) - col.b) / m, 0., 1.) * (1. - smoothstep(1.2, 1.9, col.r / max(col.g, 1e-4))));
        col = mix(vec3(L), col, mix(1., mix(mix(.80, .55, v), 1., smoothstep(.25, .7, L)), uCine)) * (1. - .16 * v * uCine); col *= mix(vec3(1.), mix(vec3(.85,.97,1.18), vec3(1.), smoothstep(.01, .22, L)), uCine); col = max(col, 0.); }
      col = mix(col * 12.92, 1.055 * pow(max(col, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, col));
      gl_FragColor = vec4(col, 1.);
    }`, { uZ: { value: 0 }, uNoche: uniformes.uNoche, uContraste: { value: 1 }, uCine: { value: 0 }, uTono: { value: new Vector3() } });
  function tintar({ uTono: { value: t }, uContraste: { value: c }, uCine: { value: z } }) {
    const n = uniformes.uNoche.value, v = [n, c, t.x, t.y, t.z, z]; if (v.every((q, i) => Math.abs(q - puesta[i]) < .002)) return; v.forEach((q, i) => { puesta[i] = q; }); const u = mTabla.uniforms; u.uContraste.value = c; u.uCine.value = z; u.uTono.value.copy(t);
    quad.material = mTabla; for (let k = 0; k < 32; k++) { u.uZ.value = k / 31; renderer.setRenderTarget(tabla, k); renderer.render(esc, cam); }
  }

  const mFinal = mat(`${GLSL_PLIEGUE} varying vec2 vU; uniform sampler2D tEsc, tBlo, tRayos; uniform float uFocoActor, uNoche, uMov, uTiempo, uVel, uRafaga, uNitro, uExp, uFundido, uGolpe, uAspecto; uniform highp sampler3D tLut; uniform vec2 uPx, uRegC; uniform vec3 uRayos; flat varying float vPup, vSolV; uniform sampler2D tAO, tBorra; uniform float uOclu; ${PROF} ${VELOCIDAD}
    float az(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))); }
    // Tal como está guardado: en el móvil, plegado. La nitidez se da así, que en luz de verdad volvía a morder los bordes
    vec3 esc(vec2 u){ return min(texture2D(tEsc, clamp(u, uPx * .25, 1. - uPx * .25) * uRegC).rgb, vec3(60.)); }
    #ifdef SUAVE
    // Bordes suaves sin dibujar varias muestras por píxel: busca la dirección del borde y mezcla a lo largo de él
    vec3 kk(vec2 u){ vec3 c = esc(u); return c / (1. + max(c.r, max(c.g, c.b))); }
    float lu(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
    vec3 lisa(vec2 u){ vec2 p = uPx * .5; vec3 M = kk(u), A = kk(u - p), D = kk(u + p); float a = lu(A), d = lu(D), m = lu(M);
      // Dos esquinas dicen si hay borde. Donde no lo hay, que es casi toda la imagen, basta con dar nitidez
      if (max(max(a, d), m) - min(min(a, d), m) < .02) { M = clamp(M + (M - (A + D) * .5) * .6, 0., .99); return M / max(1. - max(M.r, max(M.g, M.b)), .016); }
      float b = lu(kk(u + p * vec2(1., -1.))), c = lu(kk(u + p * vec2(-1., 1.))), mi = min(m, min(min(a, b), min(c, d))), ma = max(m, max(max(a, b), max(c, d)));
      if (ma - mi > max(.018, ma * .08)) { vec2 v = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); float k = 1. / (min(abs(v.x), abs(v.y)) + max((a + b + c + d) * .03, .004)); v = clamp(v * k, -6., 6.) * p;
        vec3 q = .5 * (kk(u - v * .1667) + kk(u + v * .1667)), w = q * .5 + .25 * (kk(u - v * .5) + kk(u + v * .5)); float l = lu(w); M = l < mi || l > ma ? q : w; }
      return M / max(1. - max(M.r, max(M.g, M.b)), .016); }
    #else
    #define lisa esc
    #endif
    void main(){
      vec2 u = vU, c = u - .5; float r2 = dot(c * vec2(uAspecto / 1.6, 1.), c * vec2(uAspecto / 1.6, 1.));
      vec4 bm = vec4(0.); // lo que pasa deprisa ya viene borroso: ni se enfoca ni se vuelve a leer
      #ifdef BORRA
      if (uMov > 0.) bm = texture2D(tBorra, u);
      #endif
      vec3 col = bm.rgb; if (bm.a < .985) { col = lisa(u); float ab = (.0030 * uNitro + .010 * uGolpe) * r2 * 2.2; // solo con turbo o golpe: siempre puesta tiñe de rosa las hojas
      if (uNitro + uGolpe > .01) col = vec3(esc(u + c * ab).r, col.g, esc(u - c * ab).b);
      #ifdef NITIDEZ
      { vec2 h = uPx * .5; vec3 n = esc(u + vec2(0., h.y)), s = esc(u - vec2(0., h.y)), e = esc(u + vec2(h.x, 0.)), o = esc(u - vec2(h.x, 0.)), mn = min(min(n, s), min(e, o)), mx = max(max(n, s), max(e, o)); col = clamp(col + (col - (n + s + e + o) * .25) * NITIDEZ, min(mn, col), max(mx, col)); }
      #endif
      col = estira(col);
      #ifdef MOVIMIENTO
      if (uMov > 0.) {
        float z = hondo(u); vec3 P = vistaDe(u, z);
        // El coche propio viaja con la cámara: no se emborrona
        float propio = enYo(P);
        vec2 v = (u - antesDe(u, z, P)) * uMov;
        float l = length(v); v *= min(1., .045 / max(l, 1e-5)) * (1. - propio);
        if (l > .0006 && propio < .98) {
          float j = az(gl_FragCoord.xy + uTiempo * 60.) - .5, w = 1.; vec3 s = col;
          for (int i = 0; i < MOVIMIENTO; i++) {
            vec2 p = u + v * ((float(i) + j + .5) / float(MOVIMIENTO) - .5);
            vec3 Pq = vistaDe(p, hondo(p)); float ok = 1. - enYo(Pq);
            s += estira(esc(p)) * ok; w += ok;
          }
          col = s / w;
        }
      }
      #endif
      #ifdef OCLUYE
      // Sin acumulación, la sombra de contacto se aplica aquí. Cuatro lecturas a medio punto cancelan el grano, que se repite cada dos
      if (uOclu > .5) { float zl = lineal(hondo(u)); if (zl < 36.) { vec2 ta = vec2(textureSize(tAO, 0)); vec2 e = .5 / ta, c = u * uReg, hasta = uReg - e; vec3 m = (texture2D(tAO, min(c + e, hasta)).rgb + texture2D(tAO, clamp(c - e, e, hasta)).rgb + texture2D(tAO, clamp(c + vec2(e.x, -e.y), e, hasta)).rgb + texture2D(tAO, clamp(c + vec2(-e.x, e.y), e, hasta)).rgb) * .25; float k = smoothstep(.22, .06, abs(m.y * 400. - zl) / (1. + zl * .25)); col *= mix(mix(1., m.x, k) * (1. - m.z * k), 1., smoothstep(.9, 3., max(col.r, max(col.g, col.b)))); } }
      #endif
      col = mix(col, bm.rgb, bm.a); }
      #ifdef ENFOCAR
      // Durante un diálogo la cara y el cuerpo quedan enfocados. No arrastrar su color al fondo.
      if (uFocoActor > 0.) {
        float z = lineal(hondo(u));
        float radio = clamp(1. - (uFocoActor + .37) / z, 0., 1.);
        if (radio > .06) {
          vec2 disco = vec2(1./uAspecto,1.) * (.0065 * radio / max(1.,uFocoActor*.62));
          vec2 dir = vec2(.94,.341);
          vec3 suma = col;
          float peso = 1.;
          for (int i = 0; i < 12; i++) {
            dir = mat2(-.73737,.67549,-.67549,-.73737) * dir;
            vec2 q = clamp(u + disco * dir * sqrt((float(i)+.5)/12.), uPx, 1.-uPx);
            float w = smoothstep(.32,.55,lineal(hondo(q)) - uFocoActor);
            suma += estira(esc(q)) * w;
            peso += w;
          }
          col = suma / peso;
        }
      }
      #endif
      col = mix(col, texture2D(tBlo, u).rgb * BLO, .034 + .043 * uNoche + .03 * uNitro); // la luz que esparce la lente sale de la propia imagen: no añade energía
      #ifdef RAYOS
      if (uRayos.z > .003) col += texture2D(tRayos, u).rgb;
      #endif
      // Deslumbre del sol: halo y raya horizontal. Cuánto asoma el sol se mira una vez por imagen, en el vértice
      if (vSolV > .002) { vec2 ds = (u - uRayos.xy) * vec2(uAspecto, 1.); float r = length(ds); col += vec3(1., .80, .56) * vSolV * (.55 * exp(-r * 5.5) + .9 * exp(-r * 22.) + .22 * exp(-abs(ds.y) * 70. - abs(ds.x) * 2.2)); }
      col *= uExp * vPup * (1. - smoothstep(.14,.72,r2) * (.26 + .16 * uVel)); // las esquinas caen antes de la curva, como en un objetivo
      col = textureLod(tLut, log2(max(col, 0.) * 32. + 1.) * ${(31 / 32 / 9).toFixed(6)} + ${(.5 / 32).toFixed(6)}, 0.).rgb;
      col += (az(gl_FragCoord.xy + fract(uTiempo * 13.) * 91.) - .5) * .005;
      gl_FragColor = vec4(col * uFundido, 1.);
    }`, {
    uFocoActor: { value: 0 }, uNoche: uniformes.uNoche, tEsc: { value: null }, tBlo: { value: null }, uMov: { value: 0 }, uTiempo: { value: 0 }, uRafaga: { value: 0 }, uVel: { value: 0 }, uNitro: { value: 0 }, uExp: { value: 1 }, uClave: { value: new Vector2() } /* de día, la luz de un sitio abierto: donde llega menos (calles hondas, lava), la pupila se queda algo más abierta */, uFundido: { value: 1 },
    uGolpe: { value: 0 }, uTono: { value: new Vector3(1, 1, 1) }, uContraste: { value: 1 }, uCine: { value: 0 }, tLut: { value: tabla.texture }, uAspecto: { value: 1.6 }, uPx: { value: new Vector2() }, uRayos: { value: new Vector3() }, tRayos: { value: null }, uRegC: { value: new Vector2(1, 1) }, tPupila: { value: null }, tAO: { value: null }, tBorra: { value: null }, uOclu: { value: 0 }, ...comun, ...movil,
  }, { defines: { MOVIMIENTO: 6 }, vs: 'uniform sampler2D tPupila, tBlo; uniform vec3 uRayos; uniform vec2 uClave; flat varying float vPup, vSolV; varying vec2 vU; void main(){ vU = uv; vec2 pp = texelFetch(tPupila, ivec2(0), 0).rg; vPup = clamp(exp((pp.y - pp.x) * .42 + max(uClave.x - pp.y, 0.) * uClave.y), .74, 1.42 + uClave.y * .35); vSolV = 0.; if (uRayos.z > .003) { vec3 s = vec3(0.); for (int i = 0; i < 5; i++) s += textureLod(tBlo, clamp(uRayos.xy + vec2(float(i % 3) - 1., float(i / 2) - 1.) * .008, .002, .998), 0.).rgb; vec2 f = smoothstep(vec2(.62), vec2(.42), abs(uRayos.xy - .5)); vSolV = smoothstep(1.2, 5., max(s.r, max(s.g, s.b)) * .2) * min(uRayos.z, 1.) * f.x * f.y; } gl_Position = vec4(position.xy, 0., 1.); }' });
  // Desenfoque de movimiento del móvil: se hace a media resolución, que borroso no se nota, y la imagen final solo lee el resultado. En el cuarto canal, cuánto pesa
  const mBorra = mat(`${GLSL_PLIEGUE} varying vec2 vU; uniform sampler2D tEsc, tChica; uniform vec2 uPx, uRegC; uniform float uMov, uTiempo; uniform vec4 uYoR; ${PROF} ${VELOCIDAD}
    bool cabe(vec2 u){ return all(greaterThan(u, uYoR.xy)) && all(lessThan(u, uYoR.zw)); }
    void main(){
      vec2 u = vU; float z = hondo(u); vec3 P = vistaDe(u, z); gl_FragColor = vec4(0.); if (cabe(u) && enYo(P) > .5) return; // el coche propio viaja con la cámara
      vec2 v = (u - antesDe(u, z, P)) * uMov; float l = length(v); if (l < .0011) return; v *= min(1., .055 / l);
      // Deprisa se lee la copia pequeña, que ya viene suavizada: sale liso, sin trama, y la gráfica no va saltando por la imagen grande
      float g = smoothstep(.008, .016, l), j = (fract(52.9829189 * fract(dot(gl_FragCoord.xy + uTiempo * 60., vec2(.06711056, .00583715)))) - .5) * .7 * (1. - g); vec2 dm = v * (.25 / float(TOMAS)); vec4 s = vec4(0.);
      for (int i = 0; i < TOMAS; i++) { vec2 p = u + v * ((float(i) + .5 + j) / float(TOMAS) - .5); if (cabe(p) && enYo(vistaDe(p, hondo(p))) > .5) continue; p = clamp(p, uPx, 1. - uPx); vec3 c = vec3(0.); if (g < 1.) c = min(estira(texture2D(tEsc, p * uRegC).rgb), vec3(60.)); if (g > 0.) { vec3 q = (texture2D(tChica, p + dm).rgb + texture2D(tChica, p - dm).rgb) * .5; c = mix(c, q / (1. - min(.9, max(q.r, max(q.g, q.b)) * .03)), g); } s += vec4(c, 1.); }
      if (s.a < .5) return; s.rgb /= s.a; // sin sombra de contacto: con tanta velocidad solo se verían sus cuadros, y bajo cada coche ya hay una mancha dibujada
      gl_FragColor = vec4(s.rgb, smoothstep(.0011, .0042, l));
    }`, { tEsc: { value: null }, tChica: { value: null }, uPx: { value: new Vector2() }, uRegC: mFinal.uniforms.uRegC, uMov: mFinal.uniforms.uMov, uTiempo: mFinal.uniforms.uTiempo, uYoR: { value: new Vector4(0, 0, 0, 0) }, ...comun, ...movil }, { defines: { TOMAS: 7 } });
  // Rayos del sol: se extienden en pequeño, que son difusos
  const mRayos = mat(`varying vec2 vU; uniform sampler2D t; uniform vec3 uRayos; uniform float uAspecto;
    void main(){ vec2 d = (uRayos.xy - vU) / 12.; vec3 s = vec3(0.); float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), k = 1.;
      for (int i = 0; i < 12; i++) { vec3 q = texture2D(t, vU + d * (float(i) + j)).rgb; s += min(q, vec3(3.)) * smoothstep(1.5, 4.5, max(q.r, max(q.g, q.b))) * k; k *= .90; } gl_FragColor = vec4(s * uRayos.z * .012 * smoothstep(1.1, .1, length((uRayos.xy - vU) * vec2(uAspecto, 1.))), 1.); }`,
  { t: { value: null }, uRayos: mFinal.uniforms.uRayos, uAspecto: mFinal.uniforms.uAspecto });
  // Lo dibujado, a media resolución y con la distancia en el cuarto canal: es lo que reflejan los charcos en el fotograma siguiente
  const mCopia = mat(`${GLSL_PLIEGUE} varying vec2 vU; uniform sampler2D tEsc; uniform vec2 uRegC; ${PROF} void main(){ gl_FragColor = vec4(min(estira(texture2D(tEsc, vU * uRegC).rgb), vec3(60.)), lineal(hondo(vU))); }`, { tEsc: { value: null }, uRegC: mFinal.uniforms.uRegC, ...comun });

  const UNO = new Vector2(1, 1), regPrev = new Vector2(1, 1), pinta = (m, destino) => { quad.material = m; renderer.setRenderTarget(destino); renderer.render(esc, cam); };
  const camA = new Matrix4(), proyA = new Matrix4(), vpMov = new Matrix4(), giroA = new Quaternion(), giroB = new Quaternion(), sitioA = new Vector3(), escalaA = new Vector3();
  const vp = new Matrix4(), vpPrev = new Matrix4(), inv = new Matrix4(), frente = new Vector3(), solP = new Vector3(), luzV = new Vector3(); let hayPrev = false, cuadro = 0, W = 0, H = 0, rw = 0, rh = 0, kc = 2, ka = 2;
  function liberar() { rt?.depthTexture?.dispose(); for (const q of [rt, copia, tAO, tRayos, tBorra, ...niveles, ...historia]) q?.dispose(); rt = copia = tAO = tRayos = tBorra = null; niveles = []; historia = []; uniformes.uPrevI.value.z = 0; uniformes.uPrevC.value = null; }
  function lienzo(w, h) {
    rt?.depthTexture?.dispose(); rt?.dispose(); rt = new WebGLRenderTarget(w, h, { ...op, ...ligero, depthBuffer: true, samples: nivel.muestras });
    // La profundidad solo se conserva si algún paso la lee: guardarla cuesta tanto como el color
    if (nivel.temporal || nivel.oclusion || nivel.reflejo || nivel.movimiento || nivel.borra) { rt.depthTexture = new DepthTexture(w, h, UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = NearestFilter; } else rt.resolveDepthBuffer = false;
    comun.tProf.value = rt.depthTexture || null;
  }
  // A tamaño completo la región es exacta; reducida, múltiplo de 4 para que su mitad caiga en píxeles enteros
  function region(f) {
    const lado = L => f > .995 ? L : Math.min(L, Math.max(8, Math.round(L * f / 4) * 4)), w = lado(W), h = lado(H); if (w === rw && h === rh) return; rw = w; rh = h; reg.set(w / W, h / H);
    // Con varias muestras por punto la gráfica guarda y junta la imagen entera, se haya dibujado o no: la de la escena va al tamaño justo
    const justa = !nivel.temporal; regE.copy(justa ? UNO : reg); if (!rt || justa && (rt.width !== w || rt.height !== h)) lienzo(justa ? w : W, justa ? h : H);
    for (const [q, k] of [[justa ? null : rt, 1], [copia, kc], [tAO, ka]]) if (q) { q.viewport.set(0, 0, Math.ceil(w / k), Math.ceil(h / k)); q.scissor.copy(q.viewport); q.scissorTest = true; }
  }
  function tamano(w, h, opciones = {}, f = 1) { hayPrev = false;
    nivel = { ...nivel, ...opciones }; W = w; H = h; rw = rh = 0; liberar();
    kc = nivel.ligero ? 4 : 2; ka = nivel.ligero ? 3 : 2; if (nivel.reflejo) copia = new WebGLRenderTarget(Math.ceil(w / kc), Math.ceil(h / kc), { ...op, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }); if (nivel.temporal) historia = [0, 1].map(() => new WebGLRenderTarget(w, h, op)); if (nivel.oclusion) tAO = new WebGLRenderTarget(Math.ceil(w / ka), Math.ceil(h / ka), op);
    if (nivel.borra) tBorra = new WebGLRenderTarget(Math.ceil(w / 2.4), Math.ceil(h / 2.4), op); if (nivel.rayos) tRayos = new WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), { ...op, ...ligero }); region(f);
    const pr = nivel.ligero ? 4 : 2; let a = Math.ceil(w / pr), b = Math.ceil(h / pr);
    for (let i = 0; i < nivel.bloom && a > 4 && b > 4; i++) { niveles.push(new WebGLRenderTarget(a, b, { ...op, ...ligero })); a = Math.ceil(a / 2); b = Math.ceil(b / 2); }
    const def = { ...(nivel.ligero ? {} : { ENFOCAR: 1 }), ...(nivel.movimiento ? { MOVIMIENTO: nivel.movimiento } : {}), ...(nivel.nitidez ? { NITIDEZ: nivel.nitidez.toFixed(2) } : {}), BLO: (1 / Math.max(1, niveles.length)).toFixed(4), ...(nivel.rayos ? { RAYOS: 1 } : {}), ...(!nivel.temporal && !nivel.muestras ? { SUAVE: 1 } : {}), ...(nivel.temporal ? {} : { OCLUYE: 1 }), ...(nivel.borra ? { BORRA: 1 } : {}) };
    if (nivel.borra && mBorra.defines.TOMAS !== nivel.borra) { mBorra.defines.TOMAS = nivel.borra; mBorra.needsUpdate = true; }
    if (JSON.stringify(mFinal.defines) !== JSON.stringify(def)) { mFinal.defines = def; mFinal.needsUpdate = true; } const dt = { ...(nivel.oclusion ? { OCLUSION: 1 } : {}), ...(nivel.ligero ? { LIGERO: 1 } : {}) }; if (JSON.stringify(mTiempo.defines) !== JSON.stringify(dt)) { mTiempo.defines = dt; mTiempo.needsUpdate = true; } if (nivel.oclusion && mAO.defines.MUESTRAS !== nivel.oclusion) { mAO.defines.MUESTRAS = nivel.oclusion; mAO.defines.PASOS = nivel.oclusion < 8 ? 5 : 10; mAO.needsUpdate = true; }
  }

  // Trozo de pantalla que ocupa el coche propio: fuera de él nadie pregunta si un punto es suyo
  const esquina = new Vector3(), aVista = new Matrix4();
  function recuadro(camara, r) {
    if (!movil.uYoC.value) { r.set(2, 2, 2, 2); return; } const m = movil.uCajaM.value[0]; aVista.copy(movil.uCajaI.value[0]).invert().premultiply(camara.projectionMatrix); let a = 1, b = 1, c = 0, d = 0;
    for (let i = 0; i < 8; i++) { esquina.set(i & 1 ? m.x : -m.x, i & 2 ? m.y * 2 + .05 : .05, i & 4 ? m.z : -m.z); const e = aVista.elements, w = e[3] * esquina.x + e[7] * esquina.y + e[11] * esquina.z + e[15]; if (w < .2) { r.set(0, 0, 1, 1); return; } esquina.applyMatrix4(aVista); const x = esquina.x * .5 + .5, y = esquina.y * .5 + .5; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } r.set(a - .01, b - .01, c + .01, d + .01);
  }

  return {
    tamano, region, u: mFinal.uniforms, get objetivo() { return rt; }, get medidas() { return [rw, rh]; }, get gpu() { return crono.ms; }, olvidar() { hayPrev = false; }, /** La gráfica ha perdido lo dibujado: la tabla de color se calcula otra vez */ rehacer() { hayPrev = false; puesta[0] = NaN; },
    /** Compila los pasos que se estrenan ya en marcha, como el que junta varias imágenes */
    preparar() { const m = quad.material, L = [mTiempo, mAO, mCopia, mRayos, mBorra, mFinal, mBaja, mSube, mPupila, mTabla]; const ant = renderer.getRenderTarget(); for (const q of L) { quad.material = q; renderer.setRenderTarget(q === mFinal ? null : rt); /* el color de salida cambia el programa */ renderer.compile(esc, cam); } renderer.setRenderTarget(ant); quad.material = m; },
    dibujar(escena, camara, tiempo, dt, moviles = []) {
      crono.empieza();
      const U = uniformes, moja = copia && (nivel.reflejo >= 16 || U.uMojado.value > .01), E = camara.projectionMatrix.elements, tem = historia.length > 0, f = mFinal.uniforms, [jx, jy] = tem ? TEMBLOR[cuadro % FASES] : [0, 0];
      U.uPrevC.value = copia?.texture || null; U.uPrevVP.value.copy(vpPrev); U.uPrevV.value.copy(regPrev); U.uPrevI.value.set(camara.near, camara.far, moja && hayPrev ? nivel.reflejo : 0, nivel.reflejo > 16 ? .26 : nivel.reflejo > 12 ? .42 : .8);
      U.uGrano.value = tem ? 1 : 0; U.uFase.value = tem ? 5.588238 * (cuadro % 64) : 0; cuadro++;
      const pl = U.uPliega.value = !tem && nivel.muestras ? 1 - .7 * Math.min(1, U.uNoche.value) : 0; // de noche, menos: una luz lejana, más pequeña que un punto, perdería su brillo
      E[8] -= jx * 2 / rw; E[9] -= jy * 2 / rh; renderer.setRenderTarget(rt); renderer.render(escena, camara); E[8] += jx * 2 / rw; E[9] += jy * 2 / rh;
      comun.uCerca.value.set(camara.near, camara.far); comun.uTan.value.set(1 / E[0], 1 / E[5]);
      vp.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); inv.copy(vp).invert();
      // En el móvil esto solo sirve para el desenfoque. Al girar corre de lado todo el fondo a la vez y no se veía la salida de la curva: del giro de la cámara cuenta una parte, y lo que pasa cerca se borra igual
      vpMov.copy(vpPrev); if (!tem && hayPrev) { camara.matrixWorld.decompose(sitioA, giroB, escalaA); camA.decompose(sitioA, giroA, escalaA); giroA.slerp(giroB, .62); vpMov.compose(sitioA, giroA, escalaA).invert().premultiply(proyA); } camA.copy(camara.matrixWorld); proyA.copy(camara.projectionMatrix);
      movil.uReproy.value.multiplyMatrices(vpMov, inv);
      let n = 0, hondas = 0; for (const k of moviles) { if (n < CAJAS && k.antes && hayPrev && (!nivel.ligero || k.raiz.position.distanceToSquared(camara.position) < 48 * 48)) { /* en el móvil, a un coche lejano le basta el movimiento del suelo */ movil.uCajaI.value[n].multiplyMatrices(camara.matrixWorldInverse, k.raiz.matrixWorld).invert(); movil.uCajaP.value[n].multiplyMatrices(vpMov, k.antes); movil.uCajaM.value[n].copy(k.medio); { const m = k.medio; solP.set(0, m.y + .07, 0).applyMatrix4(k.raiz.matrixWorld).applyMatrix4(camara.matrixWorldInverse); movil.uCajaC.value[n].set(solP.x, solP.y, solP.z, (m.x * m.x + m.y * m.y + m.z * m.z) * 1.02 + .02); hondas = Math.min(hondas, solP.z - 3.5); } n++; } } movil.uCajas.value = n; movil.uCajaZ.value = hondas; movil.uYoC.value = n && moviles[0].yo ? 1 : 0;
      if (tAO) { const a = mAO.uniforms, l = U.uLamp.value[0], sol = U.uNoche.value < 1; a.px.value.set(1 / rw, 1 / rh); a.uEsc.value = E[5] * .5;
        // De día la luz que manda es el sol; de noche, la farola más cercana
        if (sol) { luzV.copy(U.uSol.value).transformDirection(camara.matrixWorldInverse); a.uLuzV.value.set(luzV.x, luzV.y, luzV.z, 0); a.uContacto.value = (.18 + .37 * U.uDisco.value) * (1 - U.uTunel.value); } else { luzV.set(l.x, l.y, l.z).applyMatrix4(camara.matrixWorldInverse); a.uLuzV.value.set(luzV.x, luzV.y, luzV.z, 1); a.uContacto.value = Math.min(.42, l.w * .5); }
        pinta(mAO, tAO); }
      let src = rt.texture, w = rw, h = rh; f.uRegC.value.copy(regE); f.tAO.value = tAO?.texture || null; f.uOclu.value = tAO && !tem ? 1 : 0;
      if (tem) { const u = mTiempo.uniforms, r = W / rw; u.tEsc.value = rt.texture; u.tHist.value = historia[1].texture; u.tAO.value = tAO?.texture || null; u.px.value.set(1 / rw, 1 / rh); u.uJit.value.set(jx, jy); u.uSal.value.set(W, H); u.uAlfa.value = hayPrev ? 1 : 0; u.uAfila.value = hayPrev ? afilado(r) : 1.4; pinta(mTiempo, historia[0]); src = historia[0].texture; historia.reverse(); w = W; h = H; f.uRegC.value.copy(UNO); }
      const color = src, cw = w, ch = h;
      if (moja) { mCopia.uniforms.tEsc.value = color; pinta(mCopia, copia); regPrev.copy(reg); }
      niveles.forEach((n, i) => { mBaja.uniforms.t.value = src; mBaja.uniforms.px.value.set(1 / w, 1 / h); mBaja.uniforms.uRe.value.copy(i ? UNO : f.uRegC.value); mBaja.uniforms.corte.value = i ? 0 : .03 - pl; pinta(mBaja, n); src = n.texture; w = n.width; h = n.height; });
      { const u = mPupila.uniforms; u.t.value = niveles[Math.min(2, niveles.length - 1)].texture; u.tAntes.value = pupila[pu].texture; u.uPaso.value = hayPrev ? Math.max(0, dt) : -1; pu ^= 1; pinta(mPupila, pupila[pu]); f.tPupila.value = pupila[pu].texture; }
      f.uAspecto.value = W / H; f.uTiempo.value = tiempo % 10; f.uMov.value = !hayPrev ? 0 : nivel.movimiento ? Math.min(1, .0056 / Math.max(dt, .004)) : nivel.borra ? Math.min(1, .0105 / Math.max(dt, .004)) : 0;
      // Antes de sumar los halos: ahora el primer nivel es todavía la imagen, en pequeño
      if (tBorra && f.uMov.value > 0) { const b = mBorra.uniforms; b.tEsc.value = color; b.tChica.value = niveles[0].texture; b.uPx.value.set(1 / cw, 1 / ch); recuadro(camara, b.uYoR.value); pinta(mBorra, tBorra); f.tBorra.value = tBorra.texture; }
      renderer.autoClear = false;
      for (let i = niveles.length - 1; i > 0; i--) { mSube.uniforms.t.value = niveles[i].texture; mSube.uniforms.px.value.set(1 / niveles[i].width, 1 / niveles[i].height); mSube.uniforms.k.value = 1; pinta(mSube, niveles[i - 1]); }
      renderer.autoClear = true;
      f.uFocoActor.value = nivel.ligero ? 0 : camara.userData.focoActor || 0;
      vpPrev.copy(vp); for (const k of moviles) (k.antes ||= new Matrix4()).copy(k.raiz.matrixWorld);
      { solP.copy(U.uSol.value).multiplyScalar(4000).add(camara.position).applyMatrix4(vp); const fr = U.uSol.value.dot(camara.getWorldDirection(frente)); f.uRayos.value.set(solP.x * .5 + .5, solP.y * .5 + .5, U.uDisco.value * Math.max(0, fr - .15) * 1.2 * (1 - U.uTunel.value)); }
      if (tRayos && f.uRayos.value.z > .003) { mRayos.uniforms.t.value = niveles[Math.min(1, niveles.length - 1)].texture; pinta(mRayos, tRayos); f.tRayos.value = tRayos.texture; }
      hayPrev = true; f.tEsc.value = color; f.tBlo.value = niveles[0].texture; f.uPx.value.set(2 / cw, 2 / ch);
      tintar(f); pinta(mFinal, null); U.uPliega.value = 0; crono.acaba();
    },
  };
}
