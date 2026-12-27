// Partículas y marcas: humo de goma, chispas, motas de polvo, huellas y llama del nitro.
import {
  AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor,
} from './three.min.js';
import { GLSL_CIELO, uniformes } from './materiales.js';
import { texturaHumo } from './texturas.js';
import { DIBUJO } from './estilo.js';

const mezclaAlfa = { transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor };
const suma = { ...mezclaAlfa, blendDst: OneFactor };

export function crearEfectos(escena, { humo = 260, chispas = 160, motas = 200, huellas = 900 } = {}) {
  // --- Humo ---
  const H = Array.from({ length: humo }, () => ({ v: 0 })); let hi = 0, vivas = 0;
  const gh = new InstancedBufferGeometry(), pl = new PlaneGeometry(1, 1);
  gh.index = pl.index; gh.setAttribute('position', pl.attributes.position); gh.setAttribute('uv', pl.attributes.uv);
  const hp = new InstancedBufferAttribute(new Float32Array(humo * 4), 4).setUsage(DynamicDrawUsage), hc = new InstancedBufferAttribute(new Float32Array(humo * 4), 4).setUsage(DynamicDrawUsage);
  gh.setAttribute('aP', hp); gh.setAttribute('aC', hc);
  const mh = new Mesh(gh, new ShaderMaterial({
    ...mezclaAlfa, uniforms: { ...uniformes, t: { value: texturaHumo() } },
    vertexShader: `attribute vec4 aP; attribute vec4 aC; varying vec2 vU, vG; varying vec4 vC; varying float vL, vA;
      void main(){ vec4 p = viewMatrix * vec4(aP.xyz, 1.); vA = floor(aC.w) / 100.; float g = fract(aC.w) * 40.; bool fu = aC.z < 0.; vec2 q = position.xy * aP.w * (fu ? vec2(1.15, 1.7) : vec2(1.7)); if (!fu) q = mat2(cos(g), -sin(g), sin(g), cos(g)) * q; p.xy += q; vG = vec2(g, aC.x); vU = uv; vC = aC; vL = -p.z; gl_Position = projectionMatrix * p; if (aP.w < .01) gl_Position = vec4(2.,2.,2.,1.); }`,
    fragmentShader: `uniform sampler2D t, uRuido; uniform float uTunel, uTiempo; varying vec2 vU, vG; varying vec4 vC; varying float vL, vA; ${GLSL_CIELO}
      // Llama: lengua que se deshace hacia arriba, con el centro casi blanco
      vec4 llama(){ vec2 q = vU * 2. - 1.; float y = vU.y, r = texture2D(uRuido, vec2(vU.x * .35 + vG.x, y * .30 - uTiempo * .9 + vG.x)).r - .5, r2 = texture2D(uRuido, vec2(vU.x * 1.1 + vG.x * 3., y * .8 - uTiempo * 1.7)).g; q.x += r * 1.7 * y + (r2 - .5) * .5; float a = max(0., 1. - abs(q.x) / max(.02, .75 * (1. - y) * sqrt(max(y, 0.) * 3.2))); a = smoothstep(0., .62, a - .25 * y - (1. - r2) * .55 * y) * (1. - vC.r); if (a < .01) discard;
        return vec4(mix(vec3(1.6,.22,.03), vec3(4.6,2.7,.95), a * (1.10 - y)), a * mix(.80, .35, y)); }
      void main(){ float cerca = smoothstep(.8, 3.2, vL); if (vC.b < 0.) { gl_FragColor = llama() * vec4(1.,1.,1.,cerca); return; }
        float a = texture2D(t, vU).a * vA * cerca; ${DIBUJO ? '' : 'float r = texture2D(uRuido, vU * .55 + vG.x + uTiempo * .03).g; a *= smoothstep(.18, .62, r + a * .9); /* se deshilacha */'} if (a < .004) discard; gl_FragColor = vec4(vC.rgb * (cieloDifuso(vec3(0.,1.,0.)) + vec3(1.05,.95,.78) * (.45 + .5 * vU.y) * .6) * (1. - .85 * uTunel), a); }`,
  }));
  mh.frustumCulled = false; mh.renderOrder = 8; escena.add(mh);
  // tam: diámetro en metros. suelo: altura que no debe atravesar
  const bolita = (x, y, z, vx, vy, vz, tam, vida, c, { peso = -.5, suelo = -1e4 } = {}) => { const p = H[hi = (hi + 1) % humo]; if (p.v <= 0) vivas++; Object.assign(p, { x, y, z, vx, vy, vz, tam, vida, peso, suelo, v: vida, g: Math.random(), r: c[0], v2: c[1], b: c[2] }); };
  // Una lengua de fuego: sube, tiembla y se apaga del amarillo al rojo. Va en la misma tanda que las bolitas (azul negativo)
  const llama = (x, y, z, vx, vy, vz, tam, vida) => bolita(x, y, z, vx, vy, vz, tam, vida, [1, 0, -1], { peso: -2.2 });

  // --- Chispas: tiras estiradas en la dirección de su velocidad ---
  const C = Array.from({ length: chispas }, () => ({ v: 0 })); let ci = 0, brasas = 0, estrellas = 0;
  const gc = new BufferGeometry(), cp = new BufferAttribute(new Float32Array(chispas * 12), 3).setUsage(DynamicDrawUsage), ca = new BufferAttribute(new Float32Array(chispas * 4), 1).setUsage(DynamicDrawUsage), ck = [];
  for (let i = 0; i < chispas; i++) ck.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  gc.setAttribute('position', cp); gc.setAttribute('aV', ca); gc.setIndex(ck);
  const mc = new Mesh(gc, new ShaderMaterial({
    ...suma, side: DoubleSide, vertexShader: 'attribute float aV; varying float v, lado; void main(){ v = aV; int i = gl_VertexID % 4; lado = (i == 0 || i == 3) ? -1. : 1.; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying float v; void main(){ gl_FragColor = vec4(mix(vec3(9.,1.6,.2), vec3(22.,13.,6.), v), min(1., v * 2.)); }',
  }));
  mc.frustumCulled = false; mc.renderOrder = 9; escena.add(mc);
  const echarChispa = (x, y, z, vx, vy, vz) => { const p = C[ci = (ci + 1) % chispas]; Object.assign(p, { x, y, z, vx, vy, vz, v: .35 + Math.random() * .45 }); brasas = 2; };

  // --- Estallidos de tebeo: una estrella que se abre de golpe y desaparece ---
  const E = Array.from({ length: 10 }, () => ({ v: 0 })); let ei = 0, me = null, ep = null;
  if (DIBUJO) {
    const g = new InstancedBufferGeometry(); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv); ep = new InstancedBufferAttribute(new Float32Array(40), 4).setUsage(DynamicDrawUsage); g.setAttribute('aP', ep); const ev = new InstancedBufferAttribute(new Float32Array(10).map((_, i) => i * 1.7), 1); g.setAttribute('aG', ev);
    me = new Mesh(g, new ShaderMaterial({ ...mezclaAlfa, depthTest: false, vertexShader: 'attribute vec4 aP; attribute float aG; varying vec2 vU; varying float vG; void main(){ vec4 p = viewMatrix * vec4(aP.xyz, 1.); p.xy += position.xy * aP.w; vU = uv * 2. - 1.; vG = aG; gl_Position = projectionMatrix * p; if (aP.w < .01) gl_Position = vec4(2.,2.,2.,1.); }',
      fragmentShader: 'varying vec2 vU; varying float vG; void main(){ float a = atan(vU.y, vU.x) + vG, k = abs(fract(a * 1.7507) - .5) * 2., r = .46 + .50 * k * (.72 + .28 * sin(a * 3. + vG)), d = length(vU) / r; if (d > 1.) discard; vec3 c = d < .42 ? vec3(1.6,1.55,1.3) : d < .70 ? vec3(1.6,1.05,.12) : d < .90 ? vec3(1.5,.34,.05) : vec3(.02,.015,.04); gl_FragColor = vec4(c, 1.); }' }));
    me.frustumCulled = false; me.renderOrder = 10; escena.add(me);
  }
  const estallar = (x, y, z, tam) => { Object.assign(E[ei = (ei + 1) % 10], { x, y, z, tam, v: .3 }); estrellas = 2; };

  // --- Calcomanías: grietas donde se golpea una pared y tiznajo donde revienta una bombona ---
  const NC = 20, mk = new InstancedMesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    ...mezclaAlfa, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: 'attribute vec2 aK; varying vec2 vU, vK; void main(){ vU = uv * 2. - 1.; vK = aK; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU, vK; float az(float n){ return fract(sin(n * 12.9898 + vK.y * 7.31) * 43758.5453); }
      void main(){ float r = length(vU), a = atan(vU.y, vU.x) / 6.2831853 + .5;
        if (vK.x > .5) { float b = .62 + .26 * abs(fract(a * 9.) - .5) * 2. * (.6 + .4 * az(floor(a * 9.))); if (r > b) discard; gl_FragColor = vec4(r < b * .55 ? vec3(.012,.010,.014) : vec3(.035,.028,.030), .88); return; }
        float n = 9., k = floor(a * n), m = abs(fract(a * n + (az(k + 30.) - .5) * .5 * sin(r * 9. + k)) - .5), largo = .5 + .5 * az(k), raya = m * r * 6.2831853 / n, hueco = .17 + .07 * abs(fract(a * 7.) - .5);
        float h = r < hueco ? 1. : raya < .030 * (1. - r / largo) && r < largo ? 1. : 0.; float c2 = abs(r - .36 - .05 * az(k + 9.)) < .012 && az(k + 50.) > .45 ? 1. : 0.; if (max(h, c2) < .5) discard;
        gl_FragColor = vec4(r < hueco * .8 ? vec3(.05,.035,.04) : vec3(.02,.015,.025), 1.); }`,
  }), NC), kk = new InstancedBufferAttribute(new Float32Array(NC * 2), 2), mC = new Matrix4(), vN = new Vector3(), vX = new Vector3(), vY = new Vector3(); let ki = 0; mk.geometry.setAttribute('aK', kk); mk.count = 0; mk.frustumCulled = false; mk.renderOrder = 2; escena.add(mk);
  const marcar = (x, y, z, nx, ny, nz, tam, tipo = 0) => { const i = ki++ % NC; vN.set(nx, ny, nz); vX.set(Math.abs(ny) > .8 ? 1 : 0, Math.abs(ny) > .8 ? 0 : 1, 0).cross(vN).normalize(); vY.crossVectors(vN, vX); mC.makeBasis(vX.multiplyScalar(tam), vY.multiplyScalar(tam), vN).setPosition(x, y, z); mk.setMatrixAt(i, mC); kk.setXY(i, tipo, i * 1.37); mk.count = Math.min(NC, ki); mk.instanceMatrix.needsUpdate = kk.needsUpdate = true; };
  const borrar = () => { ki = 0; mk.count = 0; };

  // --- Motas de polvo a contraluz: una caja que se repite alrededor de la cámara ---
  const ga = new InstancedBufferGeometry(); ga.index = pl.index; ga.setAttribute('position', pl.attributes.position);
  const az = new Float32Array(motas * 4); for (let i = 0; i < az.length; i++) az[i] = Math.random();
  ga.setAttribute('aA', new InstancedBufferAttribute(az, 4));
  const uA = { ...uniformes, uVel: { value: [0, 0, 0] } };
  const ma = new Mesh(ga, new ShaderMaterial({
    ...suma, uniforms: uA,
    vertexShader: `attribute vec4 aA; uniform float uTiempo; uniform vec3 uVel; varying float vA; varying vec2 vU;
      void main(){
        vec3 caja = vec3(56., 17., 56.); vec3 p = aA.xyz * caja + vec3(uTiempo * .8, -uTiempo * .35, uTiempo * .3) + sin(uTiempo * .7 + aA.wzx * 30.) * .6;
        p = mod(p - cameraPosition + caja * .5, caja) - caja * .5; vec3 m = p + cameraPosition;
        vec4 a = viewMatrix * vec4(m, 1.), b = viewMatrix * vec4(m + uVel * .016, 1.);
        vec2 d = b.xy / -b.z - a.xy / -a.z; float l = length(d); vec2 e = l > 1e-5 ? d / l : vec2(0.,1.); float t = .010 + .016 * aA.w;
        vec2 q = position.xy * 2.; a.xy += e * q.y * (t + l * -a.z * .5) + vec2(-e.y, e.x) * q.x * t;
        vA = smoothstep(27., 12., length(p)) * smoothstep(1.2, 3.5, length(p)) * (.35 + .65 * aA.w) / (1. + l * 26.); vU = q; gl_Position = projectionMatrix * a; if (a.z > -.6) gl_Position = vec4(2.,2.,2.,1.);
      }`,
    fragmentShader: 'varying float vA; varying vec2 vU; void main(){ gl_FragColor = vec4(vec3(1.2,1.02,.74), vA * smoothstep(1.,.2,length(vU)) * .34); }',
  }));
  ma.frustumCulled = false; ma.renderOrder = 7; escena.add(ma);

  // --- Huellas de neumático ---
  const gs = new BufferGeometry(), sp = new BufferAttribute(new Float32Array(huellas * 12), 3).setUsage(DynamicDrawUsage), sa = new BufferAttribute(new Float32Array(huellas * 4), 1).setUsage(DynamicDrawUsage), sk = [];
  for (let i = 0; i < huellas; i++) sk.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  gs.setAttribute('position', sp); gs.setAttribute('aV', sa); gs.setIndex(sk); let si = 0;
  const ms = new Mesh(gs, new ShaderMaterial({
    ...mezclaAlfa, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'attribute float aV; varying float v, lado; void main(){ v = aV; int i = gl_VertexID % 4; lado = (i == 0 || i == 3) ? -1. : 1.; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }',
    fragmentShader: `varying float v, lado;
      void main(){
        float x = abs(lado), cerca = 1. - smoothstep(.08, .35, fwidth(lado));
        float surcos = 1. - .54 * cerca * (1. - smoothstep(.025,.11,abs(x - .42)));
        gl_FragColor = vec4(.004,.004,.005, v * surcos * (1. - smoothstep(.81,1.,x)));
      }`,
  }));
  ms.frustumCulled = false; ms.renderOrder = 1; escena.add(ms);
  const huella = (a, b, op) => { // a y b: { x, y, z, lx, lz }
    const k = si = (si + 1) % huellas, w = .11;
    [[a, -1], [a, 1], [b, 1], [b, -1]].forEach(([p, s], q) => { sp.setXYZ(k * 4 + q, p.x + p.lx * w * s, p.y + .022, p.z + p.lz * w * s); sa.setX(k * 4 + q, q < 2 ? op[0] : op[1]); });
    sp.needsUpdate = sa.needsUpdate = true;
  };

  function actualizar(dt, vel) {
    uA.uVel.value = vel;
    if (vivas || gh.instanceCount) {
      let n = 0; vivas = 0; const fr = Math.exp(-2.4 * dt);
      for (const p of H) {
        if (p.v <= 0) continue; p.v -= dt; if (p.v <= 0) continue; vivas++; const f = 1 - p.v / p.vida; p.vx *= fr; p.vz *= fr; p.vy -= p.peso * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        const fu = p.b < 0, t = p.tam * (fu ? .7 + .5 * f : .7 + 1.7 * Math.sqrt(f)); hp.setXYZW(n, p.x, Math.max(p.y, p.suelo + t * .42), p.z, t); hc.setXYZW(n, fu ? f * f : p.r, p.v2, p.b, p.g * .98 + Math.floor(100 * .34 * Math.min(1, f * 8) * (1 - f) ** 1.3)); n++;
      }
      gh.instanceCount = n; mh.visible = n > 0; if (n) for (const a of [hp, hc]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
    }
    // Sin chispas ni estallidos no se dibuja ni se sube nada
    mc.visible = brasas > 0; if (brasas) { brasas--; for (let i = 0; i < chispas; i++) {
      const p = C[i];
      if (p.v <= 0) { for (let q = 0; q < 4; q++) ca.setX(i * 4 + q, 0); continue; }
      brasas = 2; p.v -= dt * 1.5; p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const l = .022, a = .013;
      cp.setXYZ(i * 4, p.x - a, p.y, p.z); cp.setXYZ(i * 4 + 1, p.x + a, p.y + a, p.z + a); cp.setXYZ(i * 4 + 2, p.x + p.vx * l + a, p.y + p.vy * l + a, p.z + p.vz * l + a); cp.setXYZ(i * 4 + 3, p.x + p.vx * l - a, p.y + p.vy * l, p.z + p.vz * l);
      for (let q = 0; q < 4; q++) ca.setX(i * 4 + q, Math.max(0, p.v));
    }
    cp.needsUpdate = ca.needsUpdate = true; }
    if (me) me.visible = estrellas > 0; if (me && estrellas) { estrellas--; E.forEach((p, i) => { if (p.v <= 0) return ep.setW(i, 0); estrellas = 2; p.v -= dt; const f = 1 - Math.max(0, p.v) / .3; ep.setXYZW(i, p.x, p.y + f * .5, p.z, p.v <= 0 ? 0 : p.tam * (f < .3 ? .5 + f * 2.2 : f > .72 ? (1 - f) * 4 : 1.12)); }); ep.needsUpdate = true; }
  }
  function limpiar() { borrar(); for (const p of E) p.v = 0; for (const p of H) p.v = 0; vivas = gh.instanceCount = 0; for (const p of C) p.v = 0; brasas = estrellas = 2; sa.array.fill(0); sa.needsUpdate = true; }
  return { bolita, llama, echarChispa, estallar, marcar, borrar, huella, actualizar, limpiar };
}

export function crearLlama() {
  const g = new BufferGeometry(), p = [], uv = [], k = [], N = 10;
  for (let i = 0; i <= N; i++) { const a = i / N * 6.28319; p.push(Math.cos(a) * .05, Math.sin(a) * .05, 0, Math.cos(a) * .012, Math.sin(a) * .012, -1); uv.push(i / N, 0, i / N, 1); if (i) k.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(k);
  const m = new Mesh(g, new ShaderMaterial({
    ...suma, side: DoubleSide, uniforms: { ...uniformes, uF: { value: 0 } },
    vertexShader: 'uniform float uTiempo, uF; varying float v; void main(){ v = uv.y; vec3 q = position; float n = sin(uTiempo * 91. + uv.x * 12.) * .5 + sin(uTiempo * 57.) * .5; q.xy *= 1. + sin(v * 3.14159) * 1.1; q.z *= (.55 + .20 * n) * uF; gl_Position = projectionMatrix * modelViewMatrix * vec4(q,1.); }',
    fragmentShader: 'uniform float uF; varying float v; void main(){ vec3 c = mix(vec3(5.,9.,14.), vec3(12.,3.2,.5), smoothstep(.05,.55,v)); gl_FragColor = vec4(c, pow(1. - v, 1.5) * uF); }',
  }));
  m.renderOrder = 6; m.visible = false;
  return m;
}

// Estelas de los pilotos: dos cintas rojas que se afinan detrás del coche con el turbo puesto
export function crearEstela(escena) {
  const N = 16, g = new BufferGeometry(), pos = new BufferAttribute(new Float32Array(N * 4 * 3), 3).setUsage(DynamicDrawUsage), t = new Float32Array(N * 4), k = []; let l = [], f = 0;
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) { const q = (c * N + i) * 2; t[q] = t[q + 1] = i / (N - 1); if (i) k.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); }
  g.setAttribute('position', pos); g.setAttribute('aT', new BufferAttribute(t, 1)); g.setIndex(k);
  const m = new Mesh(g, new ShaderMaterial({ ...suma, side: DoubleSide, uniforms: { uF: { value: 0 } }, vertexShader: 'attribute float aT; varying float v; void main(){ v = aT; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uF; varying float v; void main(){ gl_FragColor = vec4(mix(vec3(2.4,.30,.12), vec3(1.5,.05,.25), step(.45, v)), uF * (v < .45 ? .6 : .35)); }' })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; escena.add(m);
  return {
    // A y B: posición de cada piloto
    seguir(si, A, B, dt) {
      f = Math.max(0, Math.min(1, f + (si ? 5 : -3.2) * dt)); if (f <= 0) { l.length = 0; m.visible = false; return; }
      const u = l[0]; if (!u || Math.hypot(A[0] - u[0][0], A[2] - u[0][2]) > .32) { l.unshift([A, B]); if (l.length > N) l.pop(); } else { u[0] = A; u[1] = B; }
      for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) { const p = l[Math.min(i, l.length - 1)][c], h = .042 * (1 - i / N), q = (c * N + i) * 2; pos.setXYZ(q, p[0], p[1] - h, p[2]); pos.setXYZ(q + 1, p[0], p[1] + h, p[2]); }
      pos.needsUpdate = true; m.visible = true; m.material.uniforms.uF.value = f;
    },
    olvidar() { l.length = 0; f = 0; m.visible = false; }, quitar() { escena.remove(m); g.dispose(); m.material.dispose(); },
  };
}
