// Guía en el suelo: flechas por la trazada que cambian de color según lo pasado que llegas. Solo para el jugador, y solo por delante.
import { GLSL_PLIEGUE } from './materiales.js';
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, ShaderMaterial } from './three.min.js';
import { alturaEn } from './trazado.js';
import { rampaEn } from './cierre.js';

const N = 48, PASO = 2.6, ANCHO = 1.95; // más ancha que el coche: desde atrás, una cinta estrecha queda tapada justo cuando vas bien
export function crearGuia() {
  const g = new BufferGeometry(), at = (k, n) => { const a = new BufferAttribute(new Float32Array(N * 2 * n), n).setUsage(DynamicDrawUsage); g.setAttribute(k, a); return a; }, P = at('position', 3), D = at('aD', 3), ix = [], ra = {};
  for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
  const m = new Mesh(g, new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uV: { value: 0 }, uLuz: { value: 1 } },
    vertexShader: 'attribute vec3 aD; varying vec3 d; void main(){ d = aD; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }', // d: metro, lado y velocidad a la que se puede pasar
    fragmentShader: `${GLSL_PLIEGUE} uniform float uV, uLuz; varying vec3 d;
      void main(){
        float x = fract(d.x * .19 + abs(d.y) * .55), f = fwidth(d.x * .19) + fwidth(d.y) * .55, flecha = smoothstep(.0, .06 + f, x) * smoothstep(.46 + f, .40, x);
        flecha = mix(flecha, .46, smoothstep(.35, 1.1, f)); // a lo lejos, una cinta lisa: nada parpadea
        float p = uV / max(d.z, 1.); vec3 c = mix(vec3(.10,.95,.72), vec3(1.,.62,.05), smoothstep(.97,1.07,p)); c = mix(c, vec3(1.,.07,.05), smoothstep(1.10,1.24,p));
        gl_FragColor = vec4(pliega(c * uLuz), flecha * smoothstep(1.,.86,abs(d.y)) * (.62 + .30 * smoothstep(.98,1.12,p)) * (.55 + .45 * smoothstep(.15,.6,abs(d.y))));
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 2; m.visible = false; const d3 = new Float32Array(N); let tDe = null;
  return {
    malla: m,
    actualizar(c, p, t, linea, alfa, luz, dt) {
      m.visible = !!linea && c.enSuelo && !c.perdido && !t.paseo; if (!m.visible) return; const W = t.plano, L = t.largo, U = m.material.uniforms, k = Math.sqrt((c.modelo.agarre || 15.5) / 15.5) * Math.sqrt(1 + ((c.modelo.giro || 1) - 1) * .45) * Math.sqrt(c.adherencia || 1); U.uV.value = c.vel / k; U.uLuz.value = luz;
      const suave = tDe === t ? 1 - Math.exp(-dt * 7) : 1; tDe = t; const adelanto = c.vel * dt * (1 - alfa); // de dónde arranca: pegado a lo que se ve
      for (let i = 0; i < N; i++) {
        const q = 2 + i * PASO - adelanto; let V = t, s = c.s + q, d, v, metro;
        if (c.via && c.sv + q < c.via.largo) { V = c.via; s = c.sv + q; d = 0; metro = s; } else if (c.via) { const f = c.via; s = f.sm ? f.sm[f.n - 1] + (c.sv + q - f.largo) : s; metro = s; } else metro = s;
        const S = V.abierta ? s : ((s % L) + L) % L, e = S / V.paso, a = Math.min(V.n - 1, Math.floor(e)), b = V.abierta ? Math.min(V.n - 1, a + 1) : (a + 1) % V.n, w = e - Math.floor(e), l = (A, h = 1) => A[a] * (1 - w) + A[b] * w;
        if (V === t) { d = l(linea.d); v = l(linea.v); } else v = V.v ? l(V.v) : 40;
        // Cerca del coche sale de donde está, no de la trazada ideal: así se entiende a dónde ir
        if (V === t && !c.via) { const cerca = Math.max(0, 1 - q / 46); d += (c.d - d) * cerca * cerca * .85; } d3[i] += (d - d3[i]) * suave; d = d3[i];
        const tx = l(V.tx), tz = l(V.tz), x0 = l(V.x), z0 = l(V.z);
        for (const j of [0, 1]) { const o = d + (j ? ANCHO : -ANCHO), x = x0 - tz * o, z = z0 + tx * o, y = W ? V !== t && V.alto && W.altos.en(x, z)?.y || W.altura(x, z) + (rampaEn(t, x, z, ra)?.h || 0) : alturaEn(V, S, o), h = i * 2 + j; P.setXYZ(h, x, y + .035 + i * .0012, z); D.setXYZ(h, metro % 1e4, j ? 1 : -1, v); }
      }
      P.needsUpdate = D.needsUpdate = true;
    },
  };
}
