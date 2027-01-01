// Guía en el suelo: flechas por la trazada que cambian de color según lo pasado que llegas. Solo para el jugador, y solo por delante.
import { GLSL_PLIEGUE } from './materiales.js';
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, ShaderMaterial } from './three.min.js';
import { alturaEn } from './trazado.js';
import { rampaEn } from './cierre.js';

const CADA = 2.9; // en la calle, metros entre punto y punto de la ruta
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
  // En la calle: la misma cinta sobre el camino hasta donde toca ir. Se rehace al avanzar un metro, no en cada imagen
  let ruta = null, resta = null, ax = 1e9, az = 1e9; const Q = { x: 0, z: 0 };
  const enRuta = (L, k, q) => { while (k < L.length - 2 && resta[0] - resta[k + 1] < q) k++; const l = resta[k] - resta[k + 1] || 1, f = Math.max(0, Math.min(1, (q - resta[0] + resta[k]) / l)); Q.x = L[k][0] + (L[k + 1][0] - L[k][0]) * f; Q.z = L[k][1] + (L[k + 1][1] - L[k][1]) * f; return k; };
  function porLaCalle(c, t, L, luz) {
    m.visible = !!L && L.length > 1 && c.enSuelo; if (!m.visible) return; const W = t.plano, U = m.material.uniforms; U.uV.value = 0; U.uLuz.value = luz * .8;
    if (ruta !== L) { ruta = L; ax = 1e9; if (!resta || resta.length < L.length) resta = new Float32Array(L.length + 64); resta[L.length - 1] = 0; for (let i = L.length - 1; i--;) resta[i] = resta[i + 1] + Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]); }
    if (Math.abs(c.x - ax) + Math.abs(c.z - az) < 1) return; ax = c.x; az = c.z;
    let q0 = 0, mejor = 1e9; for (let i = 0; i < L.length - 1 && resta[0] - resta[i] < 70; i++) { const ux = L[i + 1][0] - L[i][0], uz = L[i + 1][1] - L[i][1], l2 = ux * ux + uz * uz || 1, f = Math.max(0, Math.min(1, ((c.x - L[i][0]) * ux + (c.z - L[i][1]) * uz) / l2)), d = (L[i][0] + ux * f - c.x) ** 2 + (L[i][1] + uz * f - c.z) ** 2; if (d < mejor) { mejor = d; q0 = resta[0] - resta[i] + Math.sqrt(l2) * f; } }
    let k = 0, j = 0; for (let i = 0; i < N; i++) { // cada punto promedia un tramo: las esquinas salen redondas
      const q = Math.min(resta[0], q0 + 5 + i * CADA); k = enRuta(L, k, q - 5); const x0 = Q.x, z0 = Q.z; j = enRuta(L, Math.max(j, k), q); const x1 = Q.x, z1 = Q.z; enRuta(L, j, q + 5); const x2 = Q.x, z2 = Q.z, l = Math.hypot(x2 - x0, z2 - z0) || 1, tx = (x2 - x0) / l, tz = (z2 - z0) / l, x = (x0 + x1 * 2 + x2) / 4, z = (z0 + z1 * 2 + z2) / 4, metro = 9000 - (resta[0] - q) % 9000;
      for (const u of [0, 1]) { const o = u ? ANCHO * .8 : -ANCHO * .8, px = x - tz * o, pz = z + tx * o, h = i * 2 + u; P.setXYZ(h, px, W.altura(px, pz) + .05 + i * .0012, pz); D.setXYZ(h, metro, u ? 1 : -1, 1e4); }
    }
    P.needsUpdate = D.needsUpdate = true;
  }
  return {
    malla: m,
    actualizar(c, p, t, linea, alfa, luz, dt) {
      if (t.paseo) return porLaCalle(c, t, linea, luz); ruta = null;
      m.visible = !!linea && c.enSuelo && !c.perdido; if (!m.visible) return; const W = t.plano, L = t.largo, U = m.material.uniforms, k = Math.sqrt((c.modelo.agarre || 15.5) / 15.5) * Math.sqrt(1 + ((c.modelo.giro || 1) - 1) * .45) * Math.sqrt(c.adherencia || 1); U.uV.value = c.vel / k; U.uLuz.value = luz;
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
