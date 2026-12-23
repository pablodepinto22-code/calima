// Cadena final: escena HDR -> resplandor -> desenfoque de movimiento, tono natural de tarde y grano.
import {
  DepthTexture, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedIntType, Vector2, Vector3, WebGLRenderTarget, AdditiveBlending,
} from './three.min.js';

const VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const PROF = `uniform sampler2D tProf; uniform mat4 uProyInv; uniform vec2 uCerca;
  float lineal(float z){ return uCerca.x * uCerca.y / (uCerca.y - z * (uCerca.y - uCerca.x)); }
  vec3 vistaDe(vec2 u, float z){ vec4 p = uProyInv * vec4(vec3(u, z) * 2. - 1., 1.); return p.xyz / p.w; }`;

export function crearPosproceso(renderer) {
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new Scene(), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; esc.add(quad);
  const op = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
  const mat = (fragmentShader, uniforms, extra) => new ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending, ...extra });
  let rt, niveles = [], nivel = { movimiento: true, muestras: 4, bloom: 5 };
  const comun = { uProyInv: { value: new Matrix4() }, uCerca: { value: new Vector2() }, tProf: { value: null } };

  const mBaja = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px; uniform float corte;
    vec3 m(vec2 o){ vec3 c = min(texture2D(t, vU + o * px).rgb, vec3(40.)); if (corte > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(corte * .55, corte * 1.6, l) ; c /= 1. + l * .055; } return c; }
    void main(){ gl_FragColor = vec4(m(vec2(0.)) * .25 + (m(vec2(-1.,-1.)) + m(vec2(1.,-1.)) + m(vec2(-1.,1.)) + m(vec2(1.,1.))) * .125 + (m(vec2(-2.,0.)) + m(vec2(2.,0.)) + m(vec2(0.,-2.)) + m(vec2(0.,2.))) * .0625, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, corte: { value: 0 } });
  const mSube = mat(`varying vec2 vU; uniform sampler2D t; uniform vec2 px; uniform float k;
    void main(){ vec3 c = texture2D(t, vU).rgb * 4.; c += (texture2D(t, vU + px * vec2(1.,0.)).rgb + texture2D(t, vU - px * vec2(1.,0.)).rgb + texture2D(t, vU + px * vec2(0.,1.)).rgb + texture2D(t, vU - px * vec2(0.,1.)).rgb) * 2.;
    c += texture2D(t, vU + px).rgb + texture2D(t, vU - px).rgb + texture2D(t, vU + px * vec2(1.,-1.)).rgb + texture2D(t, vU + px * vec2(-1.,1.)).rgb; gl_FragColor = vec4(c / 16. * k, 1.); }`,
  { t: { value: null }, px: { value: new Vector2() }, k: { value: 1 } }, { blending: AdditiveBlending, transparent: true });

  const mFinal = mat(`varying vec2 vU; uniform sampler2D tEsc, tBlo; uniform float uMov, uTiempo, uVel, uNitro, uExp, uFundido, uGolpe, uAspecto, uContraste; uniform vec3 uTono; uniform mat4 uReproy; uniform vec3 uCoche; uniform vec2 uPx; ${PROF}
    float az(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))); }
    vec3 esc(vec2 u){ return min(texture2D(tEsc, u).rgb, vec3(60.)); }
    vec3 aces(vec3 v){
      v = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * v;
      vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; v = a / b;
      return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * v, 0., 1.);
    }
    void main(){
      vec2 u = vU, c = u - .5; float r2 = dot(c * vec2(uAspecto / 1.6, 1.), c * vec2(uAspecto / 1.6, 1.));
      vec3 col; float ab = (.0030 * uNitro + .010 * uGolpe) * r2 * 2.2; // solo con turbo o golpe: siempre puesta tiñe de rosa las hojas
      col = vec3(esc(u + c * ab).r, esc(u).g, esc(u - c * ab).b);
      #ifdef MOVIMIENTO
      if (uMov > 0.) {
        float z = texture2D(tProf, u).r, zl = lineal(z); vec3 P = vistaDe(u, z);
        // El coche propio viaja con la cámara: no se emborrona
        float propio = 1. - smoothstep(2.0, 3.1, length((P - uCoche) * vec3(1., 1.3, .62)));
        vec4 q = uReproy * vec4(vec3(u, z) * 2. - 1., 1.); vec2 v = (u - (q.xy / q.w * .5 + .5)) * uMov;
        float l = length(v); v *= min(1., .045 / max(l, 1e-5)) * (1. - propio);
        if (l > .0006 && propio < .98) {
          float j = az(gl_FragCoord.xy + uTiempo * 60.) - .5, w = 1.; vec3 s = esc(u);
          for (int i = 0; i < 9; i++) {
            vec2 p = u + v * ((float(i) + j + .5) / 9. - .5) * 1.0;
            vec3 Pq = vistaDe(p, texture2D(tProf, p).r); float ok = smoothstep(1.9, 3.0, length((Pq - uCoche) * vec3(1., 1.3, .62)));
            s += esc(p) * ok; w += ok;
          }
          col = s / w;
        }
      }
      #endif
      col += texture2D(tBlo, u).rgb * (.030 + .02 * uNitro);
      col = aces(col * uExp * .86);
      // Etalonaje: sombras frescas, luces de miel y el tono de cada ambiente
      float L = dot(col, vec3(.2126,.7152,.0722)); col = mix(vec3(L), col, 1.08); col *= uTono; col = mix(col, col * col * (3. - 2. * col), clamp((uContraste - 1.) * 2., 0., 1.));
      col += vec3(-.002,.001,.006) * (1. - smoothstep(0.,.30,L)); col *= mix(vec3(1.), vec3(1.025,1.,.96), smoothstep(.30,.9,L));
      col *= 1. - smoothstep(.14,.72,r2) * (.22 + .14 * uVel);
      col = mix(col * 12.92, 1.055 * pow(max(col, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, col));
      col += (az(gl_FragCoord.xy + fract(uTiempo * 13.) * 91.) - .5) * .010;
      gl_FragColor = vec4(col * uFundido, 1.);
    }`, {
    tEsc: { value: null }, tBlo: { value: null }, uMov: { value: 0 }, uTiempo: { value: 0 }, uVel: { value: 0 }, uNitro: { value: 0 }, uExp: { value: 1 }, uFundido: { value: 1 },
    uGolpe: { value: 0 }, uTono: { value: new Vector3(1, 1, 1) }, uContraste: { value: 1 }, uAspecto: { value: 1.6 }, uPx: { value: new Vector2() }, uReproy: { value: new Matrix4() }, uCoche: { value: new Vector3(0, 0, 9999) }, ...comun,
  }, { defines: { MOVIMIENTO: 1 } });

  const pinta = (m, destino) => { quad.material = m; renderer.setRenderTarget(destino); renderer.render(esc, cam); };
  let W = 0, H = 0;
  function liberar() { rt?.depthTexture?.dispose(); rt?.dispose(); niveles.forEach(n => n.dispose()); niveles = []; }
  function tamano(w, h, opciones = {}) {
    nivel = { ...nivel, ...opciones }; W = w; H = h; liberar();
    rt = new WebGLRenderTarget(w, h, { ...op, depthBuffer: true, samples: nivel.muestras });
    rt.depthTexture = new DepthTexture(w, h, UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = NearestFilter;
    let a = Math.ceil(w / 2), b = Math.ceil(h / 2);
    for (let i = 0; i < nivel.bloom && a > 4 && b > 4; i++) { niveles.push(new WebGLRenderTarget(a, b, op)); a = Math.ceil(a / 2); b = Math.ceil(b / 2); }
    comun.tProf.value = rt.depthTexture;
    const def = nivel.movimiento ? { MOVIMIENTO: 1 } : {};
    if (!!mFinal.defines.MOVIMIENTO !== !!def.MOVIMIENTO) { mFinal.defines = def; mFinal.needsUpdate = true; }
  }
  const vp = new Matrix4(), vpPrev = new Matrix4(), inv = new Matrix4(); let hayPrev = false;

  return {
    tamano, u: mFinal.uniforms, get objetivo() { return rt; }, olvidar() { hayPrev = false; },
    dibujar(escena, camara, tiempo, dt) {
      renderer.setRenderTarget(rt); renderer.render(escena, camara);
      comun.uProyInv.value.copy(camara.projectionMatrixInverse); comun.uCerca.value.set(camara.near, camara.far);
      let src = rt.texture, w = W, h = H;
      niveles.forEach((n, i) => { mBaja.uniforms.t.value = src; mBaja.uniforms.px.value.set(1 / w, 1 / h); mBaja.uniforms.corte.value = i ? 0 : 2.6; pinta(mBaja, n); src = n.texture; w = n.width; h = n.height; });
      renderer.autoClear = false;
      for (let i = niveles.length - 1; i > 0; i--) { mSube.uniforms.t.value = niveles[i].texture; mSube.uniforms.px.value.set(1 / niveles[i].width, 1 / niveles[i].height); mSube.uniforms.k.value = 1.05; pinta(mSube, niveles[i - 1]); }
      renderer.autoClear = true;
      vp.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); inv.copy(vp).invert();
      const u = mFinal.uniforms;
      u.uReproy.value.multiplyMatrices(vpPrev, inv);
      u.uMov.value = hayPrev && nivel.movimiento ? Math.min(1.4, .0125 / Math.max(dt, .004)) : 0;
      vpPrev.copy(vp); hayPrev = true;
      u.tEsc.value = rt.texture; u.tBlo.value = niveles[0].texture; u.uTiempo.value = tiempo % 10; u.uAspecto.value = W / H; u.uPx.value.set(2 / W, 2 / H);
      pinta(mFinal, null);
    },
  };
}
