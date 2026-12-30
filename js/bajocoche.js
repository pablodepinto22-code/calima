// Lo que los coches dejan en el suelo: la sombra de los bajos, la luz de debajo y el charco de los faros. Sale todo en una orden de dibujo.
// Con un material por cuadrado eran dos o tres órdenes por coche, y cambiar de material es lo que más procesador gasta. Las formas se calculan: no hay texturas.
import { AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, ZeroFactor } from './three.min.js';

export const SOMBRA = 0, NEON = 1, HAZ = 2;
const CABEN = 64; // tres por coche

const VERTICE = `attribute vec4 iTono, iRueda; varying vec2 vP; varying vec4 vTono, vRueda;
void main() { vP = position.xz; vTono = iTono; vRueda = iRueda; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  // La calzada no es un plano: estas capas se adelantan hacia la cámara sin moverse en pantalla, para que el asfalto no las corte
  mv.xyz *= 1. - min(.5, (iTono.w < .5 ? .05 : .09) / length(mv.xyz)); vec4 pq = projectionMatrix * mv; gl_Position.z = pq.z / pq.w * gl_Position.w; }`;
const FRAGMENTO = `varying vec2 vP; varying vec4 vTono, vRueda;
float borde(float x, float h, float s) { return 1. - smoothstep(h - 1.9 * s, h + 1.9 * s, abs(x)); } // media caja de ancho h con el filo difuminado
void main() {
  if (vTono.w < .5) { // penumbra ancha, el negro de los bajos dentro y las cuatro huellas. En pasos de dos centímetros
    vec2 p = vP * vec2(128., 256.), e = p.y > 0. ? vRueda.xy : vRueda.zw, d = vec2(abs(p.x) - e.x, p.y - e.y);
    float a = (1. - .80 * borde(p.x, 36., 17.) * borde(p.y, 89., 17.)) * (1. - .85 * borde(p.x, 33., 7.) * borde(p.y, 86., 7.)) * (1. - .94 * borde(d.x, 9., 4.5) * borde(d.y, 11., 4.5)) * (1. - borde(d.x, 6.5, 1.5) * borde(d.y, 7.5, 1.5));
    gl_FragColor = vec4(vTono.rgb, 1.) * (1. - a) * .92;
  } else if (vTono.w < 1.5) { vec2 u = max(vec2(0.), (abs(vP) * vec2(4.3, 3.04) - vec2(.80, .92)) * vec2(1., 2.25)); float d = length(u); gl_FragColor = vec4(vTono.rgb * (d > 0. ? exp(-d * 2.6) : .55) * pow(max(0., 1. - d / 1.33), 1.2) * .92, 0.); }
  else { float l = (vP.y + .5) * 17., u = vP.x * 7.5, g = .34 + l * .115, a = (u - .68) / g, b = (u + .68) / g; gl_FragColor = vec4(vTono.rgb * min(1., (exp(-a * a) + exp(-b * b)) * min(1., l / 1.6) * exp(-l * .13) * max(0., 1. - l / 17.) * min(1., (3.75 - abs(u)) / .8) * .745), 0.); }
}`;

export function crearBajocoche() {
  const g = new BufferGeometry(), dato = () => { const a = new InstancedBufferAttribute(new Float32Array(CABEN * 4), 4); a.setUsage(DynamicDrawUsage); return a; }, tono = dato(), rueda = dato(), M = new Matrix4(), L = new Matrix4(); let n = 0;
  g.setAttribute('position', new BufferAttribute(new Float32Array([-.5, 0, .5, .5, 0, .5, .5, 0, -.5, -.5, 0, -.5]), 3)); g.setAttribute('iTono', tono); g.setAttribute('iRueda', rueda); g.setIndex([0, 1, 2, 0, 2, 3]);
  // El color ya va multiplicado: la sombra tapa lo de debajo (alfa) y las luces se suman (sin alfa)
  const malla = new InstancedMesh(g, new ShaderMaterial({ vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), CABEN);
  malla.instanceMatrix.setUsage(DynamicDrawUsage); malla.frustumCulled = false; malla.matrixAutoUpdate = false; malla.renderOrder = 2; malla.count = 0; malla.name = 'bajocoche';
  /** Un cuadrado de ancho x largo en ejes del coche, con el centro en (0, y, z) */
  const pon = (base, que, ancho, largo, y, z, r, v, a, r0 = 0, r1 = 0, r2 = 0, r3 = 0) => {
    if (n === CABEN) return; malla.setMatrixAt(n, M.multiplyMatrices(base, L.makeScale(ancho, 1, largo).setPosition(0, y, z))); const i = n++ * 4, T = tono.array, R = rueda.array;
    T[i] = r; T[i + 1] = v; T[i + 2] = a; T[i + 3] = que; R[i] = r0; R[i + 1] = r1; R[i + 2] = r2; R[i + 3] = r3;
  };
  return {
    malla,
    /** Las luces, antes que las sombras: el hueco de los bajos queda oscuro aunque haya neón */
    actualizar(coches) {
      n = 0; for (const luces of [true, false]) for (const { m } of coches) if (m.raiz.visible) { if (luces) m.raiz.updateMatrix(); m.suelo(pon, luces); }
      malla.count = n; malla.visible = n > 0; if (!n) return; for (const [a, k] of [[malla.instanceMatrix, 16], [tono, 4], [rueda, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; }
    },
  };
}
