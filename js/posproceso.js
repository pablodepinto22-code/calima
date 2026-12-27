// Cadena final: escena HDR con varias muestras por píxel -> contorno de tinta, resplandor y exposición -> desenfoque de movimiento, líneas de velocidad y curva de color.
// La escena se dibuja en una región de un lienzo fijo: cambiar la resolución sobre la marcha no crea ni borra texturas.
import {
  DepthTexture, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedByteType, UnsignedIntType, RedFormat, Vector2, Vector3, WebGLRenderTarget, AdditiveBlending,
} from './three.min.js';

const VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
// uReg: parte del lienzo que se ha dibujado; uTan: apertura de la cámara
const PROF = `uniform sampler2D tProf; uniform vec2 uCerca, uReg, uTan;
  float lineal(float z){ return uCerca.x * uCerca.y / (uCerca.y - z * (uCerca.y - uCerca.x)); }
  float hondo(vec2 u){ return texture2D(tProf, u * uReg).r; }
  vec3 vistaDe(vec2 u, float z){ float d = lineal(z); return vec3((u * 2. - 1.) * uTan * d, -d); }`;
// Dónde estaba en el fotograma anterior lo que se ve en cada punto. Los coches llevan su propia caja, así que se mueven con ellos y no con el suelo
const CAJAS = 8, VELOCIDAD = `uniform mat4 uReproy, uCajaI[${CAJAS}], uCajaP[${CAJAS}]; uniform vec3 uCajaM[${CAJAS}]; uniform int uCajas;
  // La primera caja es la del coche propio, cuando se ve
  uniform float uYoC; float enYo(vec3 P){ if (uYoC < .5) return 0.; vec3 l = abs((uCajaI[0] * vec4(P, 1.)).xyz - vec3(0., uCajaM[0].y + .05, 0.)) - uCajaM[0]; return step(max(l.x, max(l.y, l.z)), .0); }
  vec2 antesDe(vec2 u, float z, vec3 P){ vec4 q = uReproy * vec4(vec3(u, z) * 2. - 1., 1.);
    if (P.z > -90.) for (int i = 0; i < ${CAJAS}; i++) { if (i >= uCajas) break; vec3 l = (uCajaI[i] * vec4(P, 1.)).xyz; if (all(lessThan(abs(l - vec3(0., uCajaM[i].y + .07, 0.)), uCajaM[i]))) { q = uCajaP[i] * vec4(l, 1.); break; } }
    return q.xy / q.w * .5 + .5; }`;
const R11G11B10 = 35899, RGB = 1022; // la mitad de memoria y de tráfico que RGBA de 16 bits

export function crearPosproceso(renderer) {
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new Scene(), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; esc.add(quad);
  const op = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
  const ligero = renderer.extensions.has('EXT_color_buffer_float') ? { type: R11G11B10, format: RGB } : {};
  const mat = (fragmentShader, uniforms, extra) => new ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending, ...extra });
  let rt, tTinta, niveles = [], nivel = { movimiento: 0, muestras: 4, bloom: 5 };
  const reg = new Vector2(1, 1), comun = { uCerca: { value: new Vector2() }, uReg: { value: reg }, uTan: { value: new Vector2(1, 1) }, tProf: { value: null } }, movil = { uReproy: { value: new Matrix4() }, uCajaI: { value: Array.from({ length: CAJAS }, () => new Matrix4()) }, uCajaP: { value: Array.from({ length: CAJAS }, () => new Matrix4()) }, uCajaM: { value: Array.from({ length: CAJAS }, () => new Vector3()) }, uCajas: { value: 0 }, uYoC: { value: 0 } };

  const mBaja = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px, uRe; uniform float corte;
    vec3 m(vec2 o){ vec3 c = min(texture2D(t, clamp(vU + o * px, px * .5, 1. - px * .5) * uRe).rgb, vec3(40.)); return corte > 0. ? c / (1. + max(c.r, max(c.g, c.b)) * corte) : c; }
    void main(){ gl_FragColor = vec4(m(vec2(0.)) * .25 + (m(vec2(-1.,-1.)) + m(vec2(1.,-1.)) + m(vec2(-1.,1.)) + m(vec2(1.,1.))) * .125 + (m(vec2(-2.,0.)) + m(vec2(2.,0.)) + m(vec2(0.,-2.)) + m(vec2(0.,2.))) * .0625, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, uRe: { value: new Vector2(1, 1) }, corte: { value: 0 } });
  const mSube = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px; uniform float k;
    void main(){ vec3 c = texture2D(t, vU).rgb * 4.; c += (texture2D(t, vU + px * vec2(1.,0.)).rgb + texture2D(t, vU - px * vec2(1.,0.)).rgb + texture2D(t, vU + px * vec2(0.,1.)).rgb + texture2D(t, vU - px * vec2(0.,1.)).rgb) * 2.;
    c += texture2D(t, vU + px).rgb + texture2D(t, vU - px).rgb + texture2D(t, vU + px * vec2(1.,-1.)).rgb + texture2D(t, vU + px * vec2(-1.,1.)).rgb; gl_FragColor = vec4(c / 16. * k, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, k: { value: 1 } }, { blending: AdditiveBlending, transparent: true });

  // Exposición: la pupila se abre y se cierra según lo que hay delante, comparado con lo que venía viendo
  const mPupila = mat(`uniform sampler2D t, tAntes; uniform float uPaso; void main(){ float s = 0., w = 0.; for (int i = 0; i < 24; i++) { vec2 u = vec2(float(i % 6) + .5, float(i / 6) + .5) / vec2(6., 4.); float k = 1. - .6 * length(u - vec2(.5, .45)); s += log(clamp(dot(texture2D(t, u).rgb, vec3(.2126, .7152, .0722)), .004, 6.)) * k; w += k; }
    float l = s / w; vec2 a = texelFetch(tAntes, ivec2(0), 0).rg; gl_FragColor = uPaso < 0. ? vec4(l, l, 0., 1.) : vec4(mix(a.x, l, 1. - exp(-uPaso * 1.6)), mix(a.y, l, 1. - exp(-uPaso * .05)), 0., 1.); }`, { t: { value: null }, tAntes: { value: null }, uPaso: { value: -1 } });
  const pupila = [0, 1].map(() => new WebGLRenderTarget(1, 1, { ...op, minFilter: NearestFilter, magFilter: NearestFilter })); let pu = 0;

  const mFinal = mat(`varying vec2 vU; uniform sampler2D tEsc, tBlo, tTinta; uniform float uMov, uTiempo, uVel, uRafaga, uNitro, uExp, uFundido, uGolpe, uAspecto, uContraste; uniform vec3 uTono; uniform vec2 uPx, uRegC; uniform sampler2D tPupila; ${PROF} ${VELOCIDAD}
    float az(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))); }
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
    vec3 aces(vec3 v){
      v = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * v;
      vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; v = a / b;
      return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * v, 0., 1.);
    }
    void main(){
      vec2 u = vU, c = u - .5; float r2 = dot(c * vec2(uAspecto / 1.6, 1.), c * vec2(uAspecto / 1.6, 1.));
      vec3 col = lisa(u); float ab = (.0030 * uNitro + .010 * uGolpe) * r2 * 2.2; // solo con turbo o golpe: siempre puesta tiñe de rosa las hojas
      if (uNitro + uGolpe > .01) col = vec3(esc(u + c * ab).r, col.g, esc(u - c * ab).b);
      #ifdef MOVIMIENTO
      if (uMov > 0.) {
        float z = hondo(u); vec3 P = vistaDe(u, z);
        // El coche propio viaja con la cámara: no se emborrona
        float propio = enYo(P);
        vec2 v = (u - antesDe(u, z, P)) * uMov;
        float l = length(v); v *= min(1., .045 / max(l, 1e-5)) * (1. - propio);
        if (l > .0006 && propio < .98) {
          float j = az(gl_FragCoord.xy + uTiempo * 60.) - .5, w = 1.; vec3 s = esc(u);
          for (int i = 0; i < MOVIMIENTO; i++) {
            vec2 p = u + v * ((float(i) + j + .5) / float(MOVIMIENTO) - .5);
            vec3 Pq = vistaDe(p, hondo(p)); float ok = 1. - enYo(Pq);
            s += esc(p) * ok; w += ok;
          }
          col = s / w;
        }
      }
      #endif
      { float t = texture2D(tTinta, (u + uPx * .25) * uRegC).r; // entre cuatro puntos: una lectura los promedia
        col = mix(col, min(col * .06, vec3(.020, .016, .036)), smoothstep(.08, .70, t)); }
      col = mix(col, texture2D(tBlo, u).rgb * BLO, .055 + .03 * uNitro); // la luz que esparce la lente sale de la propia imagen: no añade energía
      vec2 pp = texelFetch(tPupila, ivec2(0), 0).rg; col = aces(col * uExp * .86 * clamp(exp((pp.y - pp.x) * .42), .74, 1.42));
      // Líneas de velocidad, sombras frescas, luces de miel y el tono de cada ambiente
      if (uRafaga > .02) { vec2 w = c * vec2(uAspecto, 1.); float an = atan(w.y, w.x) * 28., tic = floor(uTiempo * 14.), ce = floor(an), q = fract(sin(ce * 91.7 + tic * 37.3) * 4375.5), ra = length(w), ini = .52 + .30 * fract(q * 7.3) + .28 * (1. - uRafaga);
        col = mix(col, vec3(1.), step(.66, q) * smoothstep(ini, ini + .30, ra) * smoothstep(.5, .5 - .34 * smoothstep(ini, 1.1, ra) - .04, abs(fract(an) - .5) + .30) * .55 * uRafaga); }
      float L = dot(col, vec3(.2126,.7152,.0722)); col = mix(vec3(L), col, 1.20); col *= uTono; col = mix(col, col * col * (3. - 2. * col), clamp((uContraste - 1.) * 2., 0., 1.));
      col += vec3(.002,.003,.005) * (1. - smoothstep(0.,.30,L)); col *= mix(vec3(1.), vec3(1.025,1.,.96), smoothstep(.30,.9,L));
      col *= 1. - smoothstep(.14,.72,r2) * (.08 + .14 * uVel);
      col = mix(col * 12.92, 1.055 * pow(max(col, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, col));
      col += (az(gl_FragCoord.xy + fract(uTiempo * 13.) * 91.) - .5) * .002;
      gl_FragColor = vec4(col * uFundido, 1.);
    }`, {
    tEsc: { value: null }, tBlo: { value: null }, uMov: { value: 0 }, uTiempo: { value: 0 }, uRafaga: { value: 0 }, uVel: { value: 0 }, uNitro: { value: 0 }, uExp: { value: 1 }, uFundido: { value: 1 },
    uGolpe: { value: 0 }, uTono: { value: new Vector3(1, 1, 1) }, uContraste: { value: 1 }, uAspecto: { value: 1.6 }, uPx: { value: new Vector2() }, uRegC: { value: new Vector2(1, 1) }, tPupila: { value: null }, tTinta: { value: null }, ...comun, ...movil,
  }, { defines: { MOVIMIENTO: 6 } });
  // Contorno de tinta donde salta la distancia. La profundidad es lineal en pantalla sobre cualquier plano, así que un suelo de refilón no se raya
  const mTinta = mat(`varying vec2 vU; uniform vec2 px; uniform float uGrosor; ${PROF}
    void main(){ float z = hondo(vU); if (z > .99995) z = 1.; vec2 e = px * uGrosor * mix(1.7, 1., smoothstep(5., 26., lineal(min(z, .99995)))); // de cerca, trazo más grueso
      vec4 a = vec4(hondo(vU + vec2(e.x, 0.)), hondo(vU - vec2(e.x, 0.)), hondo(vU + vec2(0., e.y)), hondo(vU - vec2(0., e.y))), b = vec4(hondo(vU + e * .7), hondo(vU - e * .7), hondo(vU + vec2(e.x, -e.y) * .7), hondo(vU - vec2(e.x, -e.y) * .7));
      // Lo más fino que el trazo (briznas, cables) conserva su color: si los dos lados quedan más lejos, no hay borde que repasar
      vec4 p = vec4(a.x, a.z, b.x, b.z) - z, q = vec4(a.y, a.w, b.y, b.w) - z, s = abs(p + q) * (1. - .82 * step(0., p * q) * min(abs(p), abs(q)) / max(max(abs(p), abs(q)), 1e-9)); float mi = min(z, min(min(a.x, a.y), min(a.z, a.w))), d = lineal(min(mi, .99995)), k = max(max(s.x, s.y), max(s.z, s.w)) / max(1. - mi, 1e-6);
      gl_FragColor = vec4(smoothstep(.05, .13, k / (1. + d * .014)) * (1. - .5 * smoothstep(24., 130., d)) * (1. - smoothstep(130., 380., d)) * .9); }`, { px: { value: new Vector2() }, uGrosor: { value: 1 }, ...comun });
  const UNO = new Vector2(1, 1), pinta = (m, destino) => { quad.material = m; renderer.setRenderTarget(destino); renderer.render(esc, cam); };
  const vp = new Matrix4(), vpPrev = new Matrix4(), inv = new Matrix4(); let hayPrev = false, W = 0, H = 0, rw = 0, rh = 0;
  function liberar() { rt?.depthTexture?.dispose(); for (const q of [rt, tTinta, ...niveles]) q?.dispose(); rt = tTinta = null; niveles = []; }
  // A tamaño completo la región es exacta; reducida, múltiplo de 4
  function region(f) {
    const lado = L => f > .995 ? L : Math.min(L, Math.max(8, Math.round(L * f / 4) * 4)), w = lado(W), h = lado(H); if (w === rw && h === rh) return; rw = w; rh = h; reg.set(w / W, h / H);
    for (const q of [rt, tTinta]) { q.viewport.set(0, 0, w, h); q.scissor.copy(q.viewport); q.scissorTest = true; }
  }
  function tamano(w, h, opciones = {}, f = 1) {
    hayPrev = false; nivel = { ...nivel, ...opciones }; W = w; H = h; rw = rh = 0; liberar();
    rt = new WebGLRenderTarget(w, h, { ...op, ...ligero, depthBuffer: true, samples: nivel.muestras }); rt.depthTexture = new DepthTexture(w, h, UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = NearestFilter;
    tTinta = new WebGLRenderTarget(w, h, { ...op, type: UnsignedByteType, format: RedFormat }); region(f);
    const pr = nivel.ligero ? 4 : 2; let a = Math.ceil(w / pr), b = Math.ceil(h / pr);
    for (let i = 0; i < nivel.bloom && a > 4 && b > 4; i++) { niveles.push(new WebGLRenderTarget(a, b, { ...op, ...ligero })); a = Math.ceil(a / 2); b = Math.ceil(b / 2); }
    comun.tProf.value = rt.depthTexture;
    const def = { ...(nivel.muestras ? {} : { SUAVE: 1 }), ...(nivel.movimiento ? { MOVIMIENTO: nivel.movimiento } : {}), BLO: (1 / Math.max(1, niveles.length)).toFixed(4) };
    if (JSON.stringify(mFinal.defines) !== JSON.stringify(def)) { mFinal.defines = def; mFinal.needsUpdate = true; }
  }

  return {
    tamano, region, u: mFinal.uniforms, get objetivo() { return rt; }, get medidas() { return [rw, rh]; }, olvidar() { hayPrev = false; },
    dibujar(escena, camara, tiempo, dt, moviles = []) {
      const E = camara.projectionMatrix.elements, f = mFinal.uniforms;
      renderer.setRenderTarget(rt); renderer.render(escena, camara);
      comun.uCerca.value.set(camara.near, camara.far); comun.uTan.value.set(1 / E[0], 1 / E[5]);
      vp.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); inv.copy(vp).invert(); movil.uReproy.value.multiplyMatrices(vpPrev, inv);
      let n = 0; for (const k of moviles) { if (n < CAJAS && k.antes && hayPrev) { movil.uCajaI.value[n].multiplyMatrices(camara.matrixWorldInverse, k.raiz.matrixWorld).invert(); movil.uCajaP.value[n].multiplyMatrices(vpPrev, k.antes); movil.uCajaM.value[n].copy(k.medio); n++; } } movil.uCajas.value = n; movil.uYoC.value = n && moviles[0].yo ? 1 : 0;
      f.uRegC.value.copy(reg); mTinta.uniforms.px.value.set(1 / rw, 1 / rh); mTinta.uniforms.uGrosor.value = Math.max(1, Math.min(2, rh / 700)); pinta(mTinta, tTinta); f.tTinta.value = tTinta.texture;
      let src = rt.texture, w = rw, h = rh;
      niveles.forEach((n, i) => { mBaja.uniforms.t.value = src; mBaja.uniforms.px.value.set(1 / w, 1 / h); mBaja.uniforms.uRe.value.copy(i ? UNO : reg); mBaja.uniforms.corte.value = i ? 0 : .03; pinta(mBaja, n); src = n.texture; w = n.width; h = n.height; });
      { const u = mPupila.uniforms; u.t.value = niveles[Math.min(2, niveles.length - 1)].texture; u.tAntes.value = pupila[pu].texture; u.uPaso.value = hayPrev ? Math.max(0, dt) : -1; pu ^= 1; pinta(mPupila, pupila[pu]); f.tPupila.value = pupila[pu].texture; }
      renderer.autoClear = false;
      for (let i = niveles.length - 1; i > 0; i--) { mSube.uniforms.t.value = niveles[i].texture; mSube.uniforms.px.value.set(1 / niveles[i].width, 1 / niveles[i].height); mSube.uniforms.k.value = 1; pinta(mSube, niveles[i - 1]); }
      renderer.autoClear = true;
      f.uAspecto.value = W / H; f.uMov.value = hayPrev && nivel.movimiento ? Math.min(1, .0056 / Math.max(dt, .004)) : 0;
      vpPrev.copy(vp); for (const k of moviles) (k.antes ||= new Matrix4()).copy(k.raiz.matrixWorld);
      hayPrev = true; f.tEsc.value = rt.texture; f.tBlo.value = niveles[0].texture; f.uTiempo.value = tiempo % 10; f.uPx.value.set(2 / rw, 2 / rh);
      pinta(mFinal, null);
    },
  };
}
