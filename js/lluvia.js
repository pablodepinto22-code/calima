// Lluvia alrededor de la cámara: hilos de agua que se estiran con la velocidad, y salpicaduras en el suelo.
import { AdditiveBlending, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from './three.min.js';
import { azar } from './ruido.js';

export function crearLluvia(n) {
  const r = azar(3), g = new InstancedBufferGeometry(), q = new PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('aS', new InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, r)), 4)); g.instanceCount = n;
  const u = { uT: { value: 0 }, uV: { value: new Vector3() }, uSuelo: { value: 0 }, uF: { value: 0 } };
  const m = new Mesh(g, new ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: u,
    vertexShader: `attribute vec4 aS; uniform float uT, uSuelo; uniform vec3 uV; varying vec2 vU; varying float vA, vG; const vec3 C = vec3(34., 17., 34.);
      void main(){ vU = position.xy * 2.; vG = step(.80, aS.w); vec3 v = vec3(1.4, -17. - 5. * aS.w, .6), o = aS.xyz * C + v * uT, p = cameraPosition + mod(o - cameraPosition, C) - C * .5; vec4 q;
        if (vG > .5) { float f = fract(uT * 3.2 + aS.y * 7.); p.y = uSuelo + .03; float k = floor(uT * 3.2 + aS.y * 7.); vec2 z = fract(aS.xz + sin(k * vec2(12.9, 78.2)) * 43.7) * 26. - 13.; p.xz = cameraPosition.xz + z; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); p += R * position.x * (.05 + .16 * f) + vec3(0., (position.y + .5) * .10 * (1. - f), 0.); q = viewMatrix * vec4(p, 1.); vA = (1. - f) * .5; }
        else { vec3 e = normalize(v - uV * .55) * (.42 + length(uV) * .010), F = normalize(cameraPosition - p), L = normalize(cross(e, F)); p += e * position.y + L * position.x * .011; q = viewMatrix * vec4(p, 1.); float d = -q.z; vA = smoothstep(.9, 2.6, d) * smoothstep(18., 8., d) * .34; }
        gl_Position = projectionMatrix * q; }`,
    fragmentShader: 'uniform float uF; varying vec2 vU; varying float vA, vG; void main(){ float a = vG > .5 ? smoothstep(1., .2, length(vU)) : (1. - vU.x * vU.x) * (1. - vU.y * vU.y); gl_FragColor = vec4(vec3(.60, .66, .78) * a * vA * uF, 0.); }',
  })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false;
  return { malla: m, actualizar(tiempo, vel, suelo, fuerza) { m.visible = fuerza > .01; u.uT.value = tiempo % 600; u.uV.value.lerp(vel, .25); u.uSuelo.value = suelo; u.uF.value = fuerza; } };
}
