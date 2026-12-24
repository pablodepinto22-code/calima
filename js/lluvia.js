// Lluvia alrededor de la cámara: hilos de agua que se estiran con la velocidad, y salpicaduras en el suelo. Con calima, los mismos hilos son arena que cruza la carretera.
import { AdditiveBlending, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from './three.min.js';
import { azar } from './ruido.js';

export function crearLluvia(n) {
  const r = azar(3), g = new InstancedBufferGeometry(), q = new PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('aS', new InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, r)), 4)); g.instanceCount = n;
  const u = { uT: { value: 0 }, uV: { value: new Vector3() }, uPlano: { value: new Vector3() }, uF: { value: 0 }, uArena: { value: 0 } };
  const m = new Mesh(g, new ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: u,
    vertexShader: `attribute vec4 aS; uniform float uT, uArena; uniform vec3 uV, uPlano; varying vec2 vU; varying float vA, vG; const vec3 C = vec3(34., 17., 34.);
      void main(){ vU = position.xy * 2.; vG = step(.80, aS.w) * (1. - uArena); vec3 v = mix(vec3(1.4, -17. - 5. * aS.w, .6), vec3(15. + 9. * aS.w, sin(aS.x * 40.) * 1.2, 6.), uArena), o = aS.xyz * C + v * uT, p = cameraPosition + mod(o - cameraPosition, C) - C * .5; vec4 q;
        if (vG > .5) {
          float ciclo = uT * 3.2 + aS.y * 7., f = fract(ciclo);
          vec2 z = fract(aS.xz + sin(floor(ciclo) * vec2(12.9, 78.2)) * 43.7) * 26. - 13.;
          // El círculo se expande sobre el plano inclinado de la calzada.
          p.xz = cameraPosition.xz + z + position.xy * (.052 + .24 * f);
          p.y = dot(uPlano, vec3(p.x, 1., p.z)) + .014;
          q = viewMatrix * vec4(p, 1.);
          vA = (1. - f) * .27 * (1. - smoothstep(5., 12., length(z)));
        }
        else { vec3 e = normalize(v - uV * .55) * (.42 + length(uV) * .010), F = normalize(cameraPosition - p), L = normalize(cross(e, F)); p += e * position.y + L * position.x * mix(.011, .030, uArena); q = viewMatrix * vec4(p, 1.); float d = -q.z; vA = smoothstep(.9, 2.6, d) * (1. - smoothstep(8., 18., d)) * .29; }
        gl_Position = projectionMatrix * q; }`,
    fragmentShader: `uniform float uF, uArena; varying vec2 vU; varying float vA, vG;
      void main(){
        vec2 perfil = max(vec2(0.), 1. - vU * vU);
        float corona = 1. - smoothstep(.04, .35, abs(length(vU) - .61));
        float a = vG > .5 ? corona : perfil.x * perfil.y;
        gl_FragColor = vec4(mix(vec3(.60, .66, .78), vec3(.95, .66, .36), uArena) * a * vA * uF, 0.);
      }`,
  })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false;
  return { malla: m, actualizar(tiempo, vel, p, fuerza, arena = 0) {
    m.visible = fuerza > .01; u.uT.value = tiempo % 600; u.uV.value.lerp(vel, .25);
    u.uPlano.value.set(p.gx, p.suelo - p.x * p.gx - p.z * p.gz, p.gz);
    u.uF.value = fuerza; u.uArena.value = arena;
  } };
}
