// Cadena final: escena HDR -> resplandor -> desenfoque de movimiento, tono natural de tarde y grano.
// La escena se dibuja en una región de un lienzo fijo: cambiar la resolución sobre la marcha no crea ni borra texturas.
import { uniformes } from './materiales.js';
import {
  DepthTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedIntType, Vector2, Vector3, WebGLRenderTarget, AdditiveBlending,
} from './three.min.js';

const VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
// uReg: parte del lienzo que se ha dibujado; uTan: apertura de la cámara
const PROF = `uniform sampler2D tProf; uniform vec2 uCerca, uReg, uTan;
  float lineal(float z){ return uCerca.x * uCerca.y / (uCerca.y - z * (uCerca.y - uCerca.x)); }
  float hondo(vec2 u){ return texture2D(tProf, u * uReg).r; }
  vec3 vistaDe(vec2 u, float z){ float d = lineal(z); return vec3((u * 2. - 1.) * uTan * d, -d); }`;
const R11G11B10 = 35899, RGB = 1022; // la mitad de memoria y de tráfico que RGBA de 16 bits

export function crearPosproceso(renderer) {
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new Scene(), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; esc.add(quad);
  const op = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
  const ligero = renderer.extensions.has('EXT_color_buffer_float') ? { type: R11G11B10, format: RGB } : {};
  const mat = (fragmentShader, uniforms, extra) => new ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending, ...extra });
  let rt, copia, tAO, tRayos, niveles = [], nivel = { movimiento: true, muestras: 4, bloom: 5, reflejo: 0, oclusion: 0 };
  const reg = new Vector2(1, 1), comun = { uCerca: { value: new Vector2() }, uReg: { value: reg }, uTan: { value: new Vector2(1, 1) }, tProf: { value: null } };

  const mBaja = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px, uRe; uniform float corte;
    vec3 m(vec2 o){ vec3 c = min(texture2D(t, clamp(vU + o * px, px * .5, 1. - px * .5) * uRe).rgb, vec3(40.)); if (corte > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(corte * .55, corte * 1.6, l) ; c /= 1. + l * .055; } return c; }
    void main(){ gl_FragColor = vec4(m(vec2(0.)) * .25 + (m(vec2(-1.,-1.)) + m(vec2(1.,-1.)) + m(vec2(-1.,1.)) + m(vec2(1.,1.))) * .125 + (m(vec2(-2.,0.)) + m(vec2(2.,0.)) + m(vec2(0.,-2.)) + m(vec2(0.,2.))) * .0625, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, uRe: { value: new Vector2(1, 1) }, corte: { value: 0 } });
  const mSube = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px; uniform float k;
    void main(){ vec3 c = texture2D(t, vU).rgb * 4.; c += (texture2D(t, vU + px * vec2(1.,0.)).rgb + texture2D(t, vU - px * vec2(1.,0.)).rgb + texture2D(t, vU + px * vec2(0.,1.)).rgb + texture2D(t, vU - px * vec2(0.,1.)).rgb) * 2.;
    c += texture2D(t, vU + px).rgb + texture2D(t, vU - px).rgb + texture2D(t, vU + px * vec2(1.,-1.)).rgb + texture2D(t, vU + px * vec2(-1.,1.)).rgb; gl_FragColor = vec4(c / 16. * k, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, k: { value: 1 } }, { blending: AdditiveBlending, transparent: true });

  // Sombra de contacto: cuánto tapan los alrededores a cada punto, a media resolución
  const mAO = mat(`varying vec2 vU; uniform vec2 px; uniform float uEsc; ${PROF}
    void main(){
      // Se lee siempre en el centro de un píxel de la escena: en la frontera entre dos, el suelo liso sale escalonado y se raya
      vec2 U = (floor(vU / px + .25) + .5) * px; float z = hondo(U); if (z > .9999) { gl_FragColor = vec4(1., 1., 0., 1.); return; } vec3 P = vistaDe(U, z); float d = -P.z;
      vec2 hx = vec2(px.x, 0.), hy = vec2(0., px.y); vec3 a = vistaDe(U + hx, hondo(U + hx)) - P, a2 = P - vistaDe(U - hx, hondo(U - hx)), b = vistaDe(U + hy, hondo(U + hy)) - P, b2 = P - vistaDe(U - hy, hondo(U - hy));
      vec3 N = normalize(cross(abs(a.z) < abs(a2.z) ? a : a2, abs(b.z) < abs(b2.z) ? b : b2)); float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283, s = 0., ra = min(1.1 * uEsc / d, .16);
      for (int i = 0; i < MUESTRAS; i++) { float f = (float(i) + .5) / float(MUESTRAS), an = g + float(i) * 2.39996, r = ra * sqrt(f); vec2 u = vU + vec2(cos(an) * px.x / px.y, sin(an)) * r; u = (floor(clamp(u, px, 1. - px * 2.) / px) + .5) * px; vec3 v = vistaDe(u, hondo(u)) - P; float l = dot(v, v); s += max(dot(v, N) - .02 - d * .0016, 0.) / (l + .06) * smoothstep(2.6, .4, l); }
      gl_FragColor = vec4(clamp(1. - s * 1.7 / float(MUESTRAS) * smoothstep(130., 60., d), 0., 1.), d / 400., 0., 1.);
    }`, { px: { value: new Vector2() }, uEsc: { value: 1 }, ...comun }, { defines: { MUESTRAS: 8 } });

  const mFinal = mat(`varying vec2 vU; uniform sampler2D tEsc, tBlo, tRayos; uniform float uMov, uTiempo, uVel, uNitro, uExp, uFundido, uGolpe, uAspecto, uContraste; uniform vec3 uTono; uniform mat4 uReproy; uniform vec3 uCoche; uniform vec2 uPx; uniform vec3 uRayos; uniform sampler2D tAO; ${PROF}
    float az(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))); }
    vec3 esc(vec2 u){ return min(texture2D(tEsc, clamp(u, uPx * .25, 1. - uPx * .25) * uReg).rgb, vec3(60.)); }
    vec3 aces(vec3 v){
      v = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * v;
      vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; v = a / b;
      return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * v, 0., 1.);
    }
    void main(){
      vec2 u = vU, c = u - .5; float r2 = dot(c * vec2(uAspecto / 1.6, 1.), c * vec2(uAspecto / 1.6, 1.));
      vec3 col = esc(u); float ab = (.0030 * uNitro + .010 * uGolpe) * r2 * 2.2; // solo con turbo o golpe: siempre puesta tiñe de rosa las hojas
      if (uNitro + uGolpe > .01) col = vec3(esc(u + c * ab).r, col.g, esc(u - c * ab).b);
      #ifdef NITIDEZ
      { vec2 h = uPx * .5; vec3 n = esc(u + vec2(0., h.y)), s = esc(u - vec2(0., h.y)), e = esc(u + vec2(h.x, 0.)), o = esc(u - vec2(h.x, 0.)), mn = min(min(n, s), min(e, o)), mx = max(max(n, s), max(e, o)); col = clamp(col + (col - (n + s + e + o) * .25) * NITIDEZ, min(mn, col), max(mx, col)); }
      #endif
      #ifdef MOVIMIENTO
      if (uMov > 0.) {
        float z = hondo(u); vec3 P = vistaDe(u, z);
        // El coche propio viaja con la cámara: no se emborrona
        float propio = 1. - smoothstep(2.0, 3.1, length((P - uCoche) * vec3(1., 1.3, .62)));
        vec4 q = uReproy * vec4(vec3(u, z) * 2. - 1., 1.); vec2 v = (u - (q.xy / q.w * .5 + .5)) * uMov;
        float l = length(v); v *= min(1., .045 / max(l, 1e-5)) * (1. - propio);
        if (l > .0006 && propio < .98) {
          float j = az(gl_FragCoord.xy + uTiempo * 60.) - .5, w = 1.; vec3 s = esc(u);
          for (int i = 0; i < MOVIMIENTO; i++) {
            vec2 p = u + v * ((float(i) + j + .5) / float(MOVIMIENTO) - .5);
            vec3 Pq = vistaDe(p, hondo(p)); float ok = smoothstep(1.9, 3.0, length((Pq - uCoche) * vec3(1., 1.3, .62)));
            s += esc(p) * ok; w += ok;
          }
          col = s / w;
        }
      }
      #endif
      #ifdef OCLUSION
      { float zl = lineal(hondo(u)), ao = 0., w = 0.; for (int i = 0; i < 9; i++) { vec2 q = vec2(float(i % 3) - 1., float(i / 3) - 1.) * uPx * 1.3; vec2 m = texture2D(tAO, clamp(u + q, uPx, 1. - uPx) * uReg).rg; float k = exp(-abs(m.y * 400. - zl) * (6. / (1. + zl * .3))) + 1e-4; ao += m.x * k; w += k; }
        float br = max(col.r, max(col.g, col.b)); col *= mix(ao / w, 1., smoothstep(.9, 3., br)); }
      #endif
      col += texture2D(tBlo, u).rgb * (.036 + .02 * uNitro);
      #ifdef RAYOS
      if (uRayos.z > .003) col += texture2D(tRayos, u).rgb;
      #endif
      col = aces(col * uExp * .86);
      // Etalonaje: sombras frescas, luces de miel y el tono de cada ambiente
      float L = dot(col, vec3(.2126,.7152,.0722)); col = mix(vec3(L), col, 1.045); col *= uTono; col = mix(col, col * col * (3. - 2. * col), clamp((uContraste - 1.) * 2., 0., 1.));
      col += vec3(.002,.003,.005) * (1. - smoothstep(0.,.30,L)); col *= mix(vec3(1.), vec3(1.025,1.,.96), smoothstep(.30,.9,L));
      col *= 1. - smoothstep(.14,.72,r2) * (.22 + .14 * uVel);
      col = mix(col * 12.92, 1.055 * pow(max(col, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, col));
      col += (az(gl_FragCoord.xy + fract(uTiempo * 13.) * 91.) - .5) * .005;
      gl_FragColor = vec4(col * uFundido, 1.);
    }`, {
    tEsc: { value: null }, tBlo: { value: null }, uMov: { value: 0 }, uTiempo: { value: 0 }, uVel: { value: 0 }, uNitro: { value: 0 }, uExp: { value: 1 }, uFundido: { value: 1 },
    uGolpe: { value: 0 }, uTono: { value: new Vector3(1, 1, 1) }, uContraste: { value: 1 }, uAspecto: { value: 1.6 }, uPx: { value: new Vector2() }, uRayos: { value: new Vector3() }, tRayos: { value: null }, tAO: { value: null }, uReproy: { value: new Matrix4() }, uCoche: { value: new Vector3(0, 0, 9999) }, ...comun,
  }, { defines: { MOVIMIENTO: 6 } });
  // Rayos del sol: se extienden en pequeño, que son difusos
  const mRayos = mat(`varying vec2 vU; uniform sampler2D t; uniform vec3 uRayos; uniform float uAspecto;
    void main(){ vec2 d = (uRayos.xy - vU) / 12.; vec3 s = vec3(0.); float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), k = 1.;
      for (int i = 0; i < 12; i++) { s += min(texture2D(t, vU + d * (float(i) + j)).rgb, vec3(3.)) * k; k *= .90; } gl_FragColor = vec4(s * uRayos.z * .012 * smoothstep(1.1, .1, length((uRayos.xy - vU) * vec2(uAspecto, 1.))), 1.); }`,
  { t: { value: null }, uRayos: mFinal.uniforms.uRayos, uAspecto: mFinal.uniforms.uAspecto });
  // Lo dibujado, a media resolución y con la distancia en el cuarto canal: es lo que reflejan los charcos en el fotograma siguiente
  const mCopia = mat(`varying vec2 vU; uniform sampler2D tEsc; ${PROF} void main(){ gl_FragColor = vec4(min(texture2D(tEsc, vU * uReg).rgb, vec3(60.)), lineal(hondo(vU))); }`, { tEsc: { value: null }, ...comun });

  const UNO = new Vector2(1, 1), regPrev = new Vector2(1, 1), pinta = (m, destino) => { quad.material = m; renderer.setRenderTarget(destino); renderer.render(esc, cam); };
  const vp = new Matrix4(), vpPrev = new Matrix4(), inv = new Matrix4(), frente = new Vector3(), solP = new Vector3(); let hayPrev = false, W = 0, H = 0, rw = 0, rh = 0;
  function liberar() { rt?.depthTexture?.dispose(); for (const q of [rt, copia, tAO, tRayos, ...niveles]) q?.dispose(); rt = copia = tAO = tRayos = null; niveles = []; uniformes.uPrevI.value.z = 0; uniformes.uPrevC.value = null; }
  // A tamaño completo la región es exacta; reducida, múltiplo de 4 para que su mitad caiga en píxeles enteros
  function region(f) {
    const lado = L => f > .995 ? L : Math.min(L, Math.max(8, Math.round(L * f / 4) * 4)), w = lado(W), h = lado(H); if (w === rw && h === rh) return; rw = w; rh = h; reg.set(w / W, h / H);
    for (const [q, k] of [[rt, 1], [copia, 2], [tAO, 2]]) if (q) { q.viewport.set(0, 0, Math.ceil(w / k), Math.ceil(h / k)); q.scissor.copy(q.viewport); q.scissorTest = true; }
  }
  function tamano(w, h, opciones = {}, f = 1) { hayPrev = false;
    nivel = { ...nivel, ...opciones }; W = w; H = h; rw = rh = 0; liberar();
    rt = new WebGLRenderTarget(w, h, { ...op, ...ligero, depthBuffer: true, samples: nivel.muestras }); rt.depthTexture = new DepthTexture(w, h, UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = NearestFilter;
    if (nivel.reflejo) copia = new WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), { ...op, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }); if (nivel.oclusion) tAO = new WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), op);
    if (nivel.rayos) tRayos = new WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), { ...op, ...ligero }); region(f);
    let a = Math.ceil(w / 2), b = Math.ceil(h / 2);
    for (let i = 0; i < nivel.bloom && a > 4 && b > 4; i++) { niveles.push(new WebGLRenderTarget(a, b, { ...op, ...ligero })); a = Math.ceil(a / 2); b = Math.ceil(b / 2); }
    comun.tProf.value = rt.depthTexture;
    const def = { ...(nivel.movimiento ? { MOVIMIENTO: nivel.movimiento } : {}), ...(nivel.nitidez ? { NITIDEZ: nivel.nitidez.toFixed(2) } : {}), ...(nivel.oclusion ? { OCLUSION: 1 } : {}), ...(nivel.rayos ? { RAYOS: 1 } : {}) };
    if (JSON.stringify(mFinal.defines) !== JSON.stringify(def)) { mFinal.defines = def; mFinal.needsUpdate = true; } if (nivel.oclusion && mAO.defines.MUESTRAS !== nivel.oclusion) { mAO.defines.MUESTRAS = nivel.oclusion; mAO.needsUpdate = true; }
  }

  return {
    tamano, region, u: mFinal.uniforms, get objetivo() { return rt; }, get medidas() { return [rw, rh]; }, olvidar() { hayPrev = false; },
    dibujar(escena, camara, tiempo, dt) {
      const U = uniformes, moja = copia && (nivel.reflejo >= 16 || U.uMojado.value > .01), E = camara.projectionMatrix.elements;
      U.uPrevC.value = copia?.texture || null; U.uPrevVP.value.copy(vpPrev); U.uPrevV.value.copy(regPrev); U.uPrevI.value.set(camara.near, camara.far, moja && hayPrev ? nivel.reflejo : 0, nivel.reflejo > 16 ? .26 : .42);
      renderer.setRenderTarget(rt); renderer.render(escena, camara);
      comun.uCerca.value.set(camara.near, camara.far); comun.uTan.value.set(1 / E[0], 1 / E[5]);
      if (moja) { mCopia.uniforms.tEsc.value = rt.texture; pinta(mCopia, copia); regPrev.copy(reg); }
      let src = rt.texture, w = rw, h = rh;
      niveles.forEach((n, i) => { mBaja.uniforms.t.value = src; mBaja.uniforms.px.value.set(1 / w, 1 / h); mBaja.uniforms.uRe.value.copy(i ? UNO : reg); mBaja.uniforms.corte.value = i ? 0 : 2.6; pinta(mBaja, n); src = n.texture; w = n.width; h = n.height; });
      renderer.autoClear = false;
      for (let i = niveles.length - 1; i > 0; i--) { mSube.uniforms.t.value = niveles[i].texture; mSube.uniforms.px.value.set(1 / niveles[i].width, 1 / niveles[i].height); mSube.uniforms.k.value = 1.05; pinta(mSube, niveles[i - 1]); }
      renderer.autoClear = true;
      if (tAO) { mAO.uniforms.px.value.set(1 / rw, 1 / rh); mAO.uniforms.uEsc.value = camara.projectionMatrix.elements[5] * .5; pinta(mAO, tAO); mFinal.uniforms.tAO.value = tAO.texture; }
      vp.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); inv.copy(vp).invert();
      const u = mFinal.uniforms;
      u.uReproy.value.multiplyMatrices(vpPrev, inv);
      u.uAspecto.value = W / H; u.uMov.value = hayPrev && nivel.movimiento ? Math.min(1.4, .0125 / Math.max(dt, .004)) : 0;
      vpPrev.copy(vp); hayPrev = true;
      if (nivel.rayos) { solP.copy(U.uSol.value).multiplyScalar(4000).add(camara.position).applyMatrix4(vp); const fr = U.uSol.value.dot(camara.getWorldDirection(frente)); u.uRayos.value.set(solP.x * .5 + .5, solP.y * .5 + .5, U.uDisco.value * Math.max(0, fr - .15) * 1.2 * (1 - U.uTunel.value)); }
      if (tRayos && u.uRayos.value.z > .003) { mRayos.uniforms.t.value = niveles[Math.min(1, niveles.length - 1)].texture; pinta(mRayos, tRayos); u.tRayos.value = tRayos.texture; }
      u.tEsc.value = rt.texture; u.tBlo.value = niveles[0].texture; u.uTiempo.value = tiempo % 10; u.uPx.value.set(2 / rw, 2 / rh);
      pinta(mFinal, null);
    },
  };
}
