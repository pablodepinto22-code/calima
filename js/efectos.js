// Partículas y marcas: humo de goma, chispas, motas de polvo, huellas y llama del nitro.
import {
  AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, ZeroFactor,
} from './three.min.js';
import { GLSL_CIELO, uniformes } from './materiales.js';
import { texturaHumo } from './texturas.js';
import { DIBUJO } from './estilo.js';

const mezclaAlfa = { transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor };
const suma = { ...mezclaAlfa, blendDst: OneFactor };

export function crearEfectos(escena, { humo = 260, chispas = 160, motas = 200, huellas = 900 } = {}) {
  // --- Humo ---
  const H = Array.from({ length: humo }, () => ({ v: 0 })); let hi = 0;
  const gh = new InstancedBufferGeometry(), pl = new PlaneGeometry(1, 1);
  gh.index = pl.index; gh.setAttribute('position', pl.attributes.position); gh.setAttribute('uv', pl.attributes.uv);
  const hp = new InstancedBufferAttribute(new Float32Array(humo * 4), 4).setUsage(DynamicDrawUsage), hc = new InstancedBufferAttribute(new Float32Array(humo * 4), 4).setUsage(DynamicDrawUsage);
  gh.setAttribute('aP', hp); gh.setAttribute('aC', hc);
  const mh = new Mesh(gh, new ShaderMaterial({
    ...mezclaAlfa, uniforms: { ...uniformes, t: { value: texturaHumo() } },
    vertexShader: `attribute vec4 aP; attribute vec4 aC; varying vec2 vU; varying vec4 vC; varying vec3 vV;
      void main(){ vec4 p = viewMatrix * vec4(aP.xyz, 1.); float g = aC.w * 40.; vec2 q = position.xy * aP.w; q = mat2(cos(g),-sin(g),sin(g),cos(g)) * q; p.xy += q; vU = uv; vC = aC; vV = aP.xyz - cameraPosition; gl_Position = projectionMatrix * p; }`,
    fragmentShader: DIBUJO ? `uniform float uTunel; varying vec2 vU; varying vec4 vC; varying vec3 vV; ${GLSL_CIELO}
      // Bola de tebeo: borde con bultos, dos tonos y un filo de tinta
      void main(){ vec2 q = vU * 2. - 1.; float an = atan(q.y, q.x), d = length(q) / (.80 + .10 * sin(an * 5. + vC.a * 40.) + .05 * sin(an * 9.)); float o = clamp(vC.a * 3.2, 0., .92) * smoothstep(.8, 2.6, length(vV)); if (d > 1. || o < .02) discard; vec3 b = vC.rgb * (cieloDifuso(vec3(0.,1.,0.)) + vec3(1.05,.95,.78)) * (1. - .85 * uTunel);
        b *= length(q - vec2(-.16, .20)) < .56 ? 1.12 : .80; gl_FragColor = vec4(mix(b, b * vec3(.30,.28,.36), smoothstep(.86, .92, d)), o); }` : `uniform sampler2D t; uniform float uTunel; varying vec2 vU; varying vec4 vC; varying vec3 vV; ${GLSL_CIELO}
      void main(){ float a = texture2D(t, vU).a * vC.a * smoothstep(.8, 2.6, length(vV)); if (a < .004) discard; gl_FragColor = vec4(vC.rgb * (cieloDifuso(vec3(0.,1.,0.)) + vec3(1.05,.95,.78) * (.55 + .5 * vU.y)) * (1. - .85 * uTunel), a); }`,
  }));
  mh.frustumCulled = false; mh.renderOrder = 8; escena.add(mh);
  const echarHumo = (x, y, z, vx, vy, vz, tam, op, vida, c) => { const p = H[hi = (hi + 1) % humo]; Object.assign(p, { x, y, z, vx, vy, vz, tam, op, vida, v: vida, r: c[0], g: c[1], b: c[2] }); };

  // --- Chispas: tiras estiradas en la dirección de su velocidad ---
  const C = Array.from({ length: chispas }, () => ({ v: 0 })); let ci = 0;
  const gc = new BufferGeometry(), cp = new BufferAttribute(new Float32Array(chispas * 12), 3).setUsage(DynamicDrawUsage), ca = new BufferAttribute(new Float32Array(chispas * 4), 1).setUsage(DynamicDrawUsage), ck = [];
  for (let i = 0; i < chispas; i++) ck.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  gc.setAttribute('position', cp); gc.setAttribute('aV', ca); gc.setIndex(ck);
  const mc = new Mesh(gc, new ShaderMaterial({
    ...suma, side: DoubleSide, vertexShader: 'attribute float aV; varying float v, lado; void main(){ v = aV; int i = gl_VertexID % 4; lado = (i == 0 || i == 3) ? -1. : 1.; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying float v; void main(){ gl_FragColor = vec4(mix(vec3(9.,1.6,.2), vec3(22.,13.,6.), v), min(1., v * 2.)); }',
  }));
  mc.frustumCulled = false; mc.renderOrder = 9; escena.add(mc);
  const echarChispa = (x, y, z, vx, vy, vz) => { const p = C[ci = (ci + 1) % chispas]; Object.assign(p, { x, y, z, vx, vy, vz, v: .35 + Math.random() * .45 }); };

  // --- Estallidos de tebeo: una estrella que se abre de golpe y desaparece ---
  const E = Array.from({ length: 10 }, () => ({ v: 0 })); let ei = 0, me = null, ep = null;
  if (DIBUJO) {
    const g = new InstancedBufferGeometry(); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv); ep = new InstancedBufferAttribute(new Float32Array(40), 4).setUsage(DynamicDrawUsage); g.setAttribute('aP', ep); const ev = new InstancedBufferAttribute(new Float32Array(10).map((_, i) => i * 1.7), 1); g.setAttribute('aG', ev);
    me = new Mesh(g, new ShaderMaterial({ ...mezclaAlfa, depthTest: false, vertexShader: 'attribute vec4 aP; attribute float aG; varying vec2 vU; varying float vG; void main(){ vec4 p = viewMatrix * vec4(aP.xyz, 1.); p.xy += position.xy * aP.w; vU = uv * 2. - 1.; vG = aG; gl_Position = projectionMatrix * p; if (aP.w < .01) gl_Position = vec4(2.,2.,2.,1.); }',
      fragmentShader: 'varying vec2 vU; varying float vG; void main(){ float a = atan(vU.y, vU.x) + vG, k = abs(fract(a * 1.7507) - .5) * 2., r = .46 + .50 * k * (.72 + .28 * sin(a * 3. + vG)), d = length(vU) / r; if (d > 1.) discard; vec3 c = d < .42 ? vec3(1.6,1.55,1.3) : d < .70 ? vec3(1.6,1.05,.12) : d < .90 ? vec3(1.5,.34,.05) : vec3(.02,.015,.04); gl_FragColor = vec4(c, 1.); }' }));
    me.frustumCulled = false; me.renderOrder = 10; escena.add(me);
  }
  const estallar = (x, y, z, tam) => { if (me) Object.assign(E[ei = (ei + 1) % 10], { x, y, z, tam, v: .3 }); };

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
    for (let i = 0; i < humo; i++) {
      const p = H[i];
      if (p.v <= 0) { hp.setW(i, 0); hc.setW(i, 0); continue; }
      p.v -= dt; const f = Math.min(1, 1 - p.v / p.vida), fr = Math.exp(-1.7 * dt); p.vx *= fr; p.vz *= fr; p.vy = p.vy * fr + .35 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      hp.setXYZW(i, p.x, p.y, p.z, p.tam * (.5 + 2.6 * Math.sqrt(f))); hc.setXYZW(i, p.r, p.g, p.b, Math.max(0, p.op * Math.min(1, f * 9) * (1 - f) ** 1.4));
    }
    hp.needsUpdate = hc.needsUpdate = true;
    for (let i = 0; i < chispas; i++) {
      const p = C[i];
      if (p.v <= 0) { for (let q = 0; q < 4; q++) ca.setX(i * 4 + q, 0); continue; }
      p.v -= dt * 1.5; p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const l = .022, a = .013;
      cp.setXYZ(i * 4, p.x - a, p.y, p.z); cp.setXYZ(i * 4 + 1, p.x + a, p.y + a, p.z + a); cp.setXYZ(i * 4 + 2, p.x + p.vx * l + a, p.y + p.vy * l + a, p.z + p.vz * l + a); cp.setXYZ(i * 4 + 3, p.x + p.vx * l - a, p.y + p.vy * l, p.z + p.vz * l);
      for (let q = 0; q < 4; q++) ca.setX(i * 4 + q, Math.max(0, p.v));
    }
    cp.needsUpdate = ca.needsUpdate = true;
    if (me) { E.forEach((p, i) => { if (p.v <= 0) return ep.setW(i, 0); p.v -= dt; const f = 1 - Math.max(0, p.v) / .3; ep.setXYZW(i, p.x, p.y + f * .5, p.z, p.v <= 0 ? 0 : p.tam * (f < .3 ? .5 + f * 2.2 : f > .72 ? (1 - f) * 4 : 1.12)); }); ep.needsUpdate = true; }
  }
  function limpiar() { for (const p of E) p.v = 0; for (const p of H) p.v = 0; for (const p of C) p.v = 0; sa.array.fill(0); sa.needsUpdate = true; }
  return { echarHumo, echarChispa, estallar, huella, actualizar, limpiar };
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
