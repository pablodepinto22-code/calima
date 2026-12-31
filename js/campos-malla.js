// Dibuja los campos de flores (bancales en relieve), los postes de madera y todos los cables finos de la isla.
import { BufferAttribute, BufferGeometry, DoubleSide, InstancedMesh, Matrix4, Mesh, Quaternion, ShaderMaterial, Vector3 } from './three.min.js';
import { ALTO_BANCAL } from './campos.js';
import { ALTO_PALO } from './obras.js';
import { SUELTA } from './destruccion.js';
import { Malla } from './malla.js';
import { GLSL_CONTRALUZ, GLSL_PLIEGUE, material, uniformes } from './materiales.js';
import { pisoDibujado, pisoVisto } from './monte.js';
import { gemelo } from './quieto.js';
import { azar } from './ruido.js';
import { hipo } from './hipo.js';
import { GLSL_PISADAS, PISADAS } from './pisadas.js';
import { CAMPO } from './pradera.js';

const hip = hipo;

// --- Bancales: una loma baja por color, con su costado de tallos y el surco en medio. Las flores sueltas de cerca son de pradera.js ---
const PERFIL = [[0, -.35, 0], [.16, 1, 1], [-.16, 1, 1], [0, -.35, 0]]; // [cuánto entra desde el borde, altura, flor o tallo]
export function mallaDeCampo(P, campo) {
  const p = [], n = [], t = [], f = [], u = [], k = [], C = campo.columnas, l = campo.lado, G = {};
  for (const b of campo.bandas) {
    let ant = null; for (const o of C) {
      if (b.b > o.fondo) { if (ant) tapar(ant); ant = null; continue; } const fila = [];
      PERFIL.forEach(([e, h, flor], q) => { const d = (q < 2 ? b.a : b.b) + e, D = (campo.w + d) * l, x = o.x - o.tz * D, z = o.z + o.tx * D, y = pisoVisto(P, x, z); P.gradiente(x, z, G); const s = (q < 2 ? -1 : 1) * l * (flor ? .38 : .95), nx = -G.x - o.tz * s, nz = -G.z + o.tx * s, m = hip(nx, 1, nz);
        fila.push(p.length / 3); p.push(x, y + (h > 0 ? ALTO_BANCAL : h), z); n.push(nx / m * 127, 127 / m, nz / m * 127, 0); t.push(...b.tono.map(v => v * 255), flor * 255); f.push(d, o.s); u.push(-o.tz * l * 127, o.tx * l * 127, 0, 0); });
      if (ant) for (let q = 0; q < 3; q++) { const [a, c, d, e] = [ant[q], fila[q], fila[q + 1], ant[q + 1]]; if (l < 0) k.push(a, c, d, a, d, e); else k.push(a, d, c, a, e, d); /* hacia arriba y hacia fuera: del revés no se dibujan */ } else tapar(fila); ant = fila;
    } if (ant) tapar(ant);
  }
  function tapar(q) { k.push(q[0], q[1], q[2], q[0], q[2], q[3], q[0], q[2], q[1], q[0], q[3], q[2]); }
  if (!k.length) return null; const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(n), 4, true)); g.setAttribute('aTono', new BufferAttribute(new Uint8Array(t), 4, true)); g.setAttribute('aF', new BufferAttribute(new Float32Array(f), 2)); g.setAttribute('aO', new BufferAttribute(new Int8Array(u), 4, true)); g.setIndex(k); g.computeBoundingSphere(); return g;
}
const materialBancal = () => material({ color: 0xffffff }, {
  tipo: 'lam', sol: false, trasluz: .30, clave: 'bancal', uniforms: { ...PISADAS, ...CAMPO },
  parches: {
    vPars: `attribute vec4 aTono, aO; attribute vec2 aF; varying vec4 vTono; varying vec2 vF, vO; uniform float uNoche; uniform vec3 uCampo; varying float vHondo; ${GLSL_CONTRALUZ}`,
    // Donde ya hay flores sueltas no hace falta el bulto: baja casi al suelo, y las ruedas dejan de hundirse en un bloque macizo
    vFin: `vHondo = 1. - smoothstep(uCampo.z * .62, uCampo.z * .94, distance(uCampo.xy, position.xz)); transformed.y -= vHondo * aTono.a * ${(ALTO_BANCAL - .11).toFixed(3)};` + ' vTono = vec4(enciende(aTono.rgb, 1.15 * contraluz(position, uNoche)), aTono.a); vF = aF; vO = aO.xy;', fPars: 'varying vec4 vTono; varying vec2 vF, vO; varying float vHondo; uniform sampler2D uRuido; float gFila = 0.; ' + GLSL_PISADAS,
    // Manchas de flor y hoja con el ruido: de lejos sus versiones pequeñas dan la media sin chispear
    // Van en hileras de casi un metro, abombadas, con su surco en sombra: mirando a lo largo se ven los surcos; de través, una hilera tapa el de la siguiente
    albedo: `float lj = length(vCalima); vec4 m1 = texture2D(uRuido, vF * .34 + vTono.a * .12) /* en los costados, que también cambie hacia abajo */, m2 = texture2D(uRuido, vF * vec2(.05, .013)), m3 = texture2D(uRuido, vF * .93 + .4 + vTono.a * .3);
      float grano = (m1.g - .5) * 1.1 + (m3.b - .5) * .9 * smoothstep(60., 12., lj), cubre = mix(.70, smoothstep(-.26, .16, grano + (m2.r - .42) * .6), smoothstep(190., 30., lj)) * smoothstep(.45, .92, vTono.a);
      float fi = vF.x * 1.08, fino = smoothstep(1., .3, fwidth(fi)), cae = clamp(abs(vCalima.y) * 1.3 / (abs(dot(vCalima.xz, vO)) + .05), .10, 1.), surco = mix(.30, smoothstep(.46, .92, abs(fract(fi) - .5) * 2. + (m3.g - .5) * .7), fino) * cae; gFila = (fract(fi) - .5) * fino;
      vec3 hoja = vec3(.046, .080, .020) * (.55 + .9 * m1.r), flor = vTono.rgb * (.42 + .44 * m2.g) * (.86 + .9 * max(grano, -.4)); flor = mix(flor, dot(flor, vec3(.12, .50, .38)) * vec3(.62, .70, .95), .62 * uNoche * smoothstep(14., 50., lj)); /* a oscuras el ojo pierde el color, y antes el rojo que el azul */
      diffuseColor.rgb = mix(mix(hoja, flor, cubre), hoja * vec3(.52, .50, .60), surco); { float pi = pisada(vCalima.xz + cameraPosition.xz).r; float bo = (m3.b - .5) * .35; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.060, .078, .026) * (.6 + .9 * m1.r) + flor * .30 * smoothstep(.52, .70, m3.g), smoothstep(.12, .60, pi + bo)); /* debajo de la panza, tallos tumbados; en las rodadas, tierra */ diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.066, .050, .032) * (.5 + .9 * m1.g), .85 * smoothstep(.74, .97, pi + bo * .4)); } gAO *= mix(.30, .74 + .5 * smoothstep(-.3, .25, grano), vTono.a) * (1. - .45 * surco);`,
    normal: 'normal = normalize(normal + mat3(viewMatrix) * (vec3(m1.r - .5, 0., m1.b - .5) * .9 * smoothstep(70., 10., lj) + vec3(vO.x, 0., vO.y) * gFila * 1.5));',
  },
});

// --- Cables: cintas que siempre dan la cara. Nunca bajan de medio píxel: lo que les falta de grueso lo pierden de opacidad, y así no se cortan a trozos ---
const matCable = new ShaderMaterial({
  transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uSolCol: uniformes.uSolCol, uCenit: uniformes.uCenit },
  vertexShader: `attribute vec4 aT, aC; uniform vec3 uSolCol, uCenit; varying vec4 vC;
    void main(){ vec3 V = cameraPosition - position; float d = length(V), r = aT.w * .06, medio = d / (projectionMatrix[1][1] * 420.) * .55, w = max(abs(r), medio);
      vec3 l = cross(aT.xyz, V); vec3 p = position + l / max(length(l), 1e-4) * sign(r) * w; vC = vec4(aC.rgb * (uCenit * .55 + uSolCol * .55), min(1., abs(r) / w) * smoothstep(460., 260., d));
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
  fragmentShader: GLSL_PLIEGUE + ' varying vec4 vC; void main(){ gl_FragColor = vec4(pliega(vC.rgb), vC.a); }',
});
matCable.compartido = true; // las rutas van y vienen, y esto se queda
/** L: tramos [a, b, comba, radio, color, partes]. El radio, hasta 6 cm */
export function crearCables(L) {
  const p = [], t = [], c = [], k = [];
  for (const [a, b, comba, radio, color, partes] of L) {
    const i0 = p.length / 3, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; for (let i = 0; i <= partes; i++) {
      const f = i / partes, y = a[1] + dy * f - 4 * comba * f * (1 - f), ty = dy - 4 * comba * (1 - 2 * f), l = hip(dx, ty, dz) || 1;
      for (const s of [-1, 1]) { p.push(a[0] + dx * f, y, a[2] + dz * f); t.push(dx / l * 127, ty / l * 127, dz / l * 127, s * radio / .06 * 127); c.push(color[0] * 255, color[1] * 255, color[2] * 255, 255); } if (i) { const q = i0 + i * 2; k.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); }
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aT', new BufferAttribute(new Int8Array(t), 4, true)); g.setAttribute('aC', new BufferAttribute(new Uint8Array(c), 4, true)); g.setIndex(k); g.computeBoundingSphere();
  const m = new Mesh(g, matCable); m.matrixAutoUpdate = false; m.renderOrder = 4; return m;
}

// --- Postes de la luz: palo, dos crucetas con sus aisladores y, de vez en cuando, un transformador ---
const PALO = [.215, .155, .105], LOZA = [.34, .30, .27, .3], CHAPA = [.36, .37, .38, .6], ALTO = 9.4, ARRIBA = [[-.98, 8.96], [0, 9.62], [.98, 8.96]], ABAJO = [[-.72, 7.98], [.72, 7.98]], GRUESO = [[.2, 6.5], [.2, 6.1]];
function poste(m, caja) {
  m.tubo([0, -1.2, 0], [0, ALTO, 0], .165, .105, 7, PALO); m.tubo([0, ALTO, 0], [0, ALTO + .02, 0], .105, .005, 7, PALO); for (const [y, w] of [[8.66, 1.08], [7.68, .82]]) { m.caja(0, y, .13, w * 2, .14, .11, 0, PALO, { base: true }); for (const l of [-1, 1]) m.tubo([l * w * .62, y + .02, .13], [0, y - .62, .11], .022, .022, 4, CHAPA); }
  for (const [x, y] of [...ARRIBA, ...ABAJO]) { const z = x ? .13 : 0; m.tubo([x, y - .17, z], [x, y - .10, z], .02, .055, 5, CHAPA); m.tubo([x, y - .10, z], [x, y, z], .062, .035, 6, LOZA); } for (const [x, y] of GRUESO) m.caja(x - .06, y - .05, 0, .12, .10, .10, 0, CHAPA, { base: true });
  if (caja) { m.tubo([-.34, 6.75, .05], [-.34, 7.5, .05], .25, .25, 10, CHAPA); m.tubo([-.34, 7.5, .05], [-.34, 7.56, .05], .27, .02, 10, CHAPA); for (const s of [-1, 1]) m.tubo([-.34 + s * .12, 7.52, .05], [-.34 + s * .12, 7.74, .05], .035, .02, 5, LOZA); m.caja(-.13, 6.95, .02, .2, .09, .09, 0, CHAPA); m.caja(-.13, 7.32, .02, .2, .09, .09, 0, CHAPA); }
}

// --- Hoyo de viña: murete de piedra negra en media luna, el cono de picón y una cepa baja. El murete queda hacia -z ---
const NEGRA = [.150, .134, .124, .028], PICON = [.082, .066, .063], PAMPANO = [[.085, .165, .030], [.130, .215, .040], [.060, .120, .024]];
function hoyo(m) {
  const N = 9, R0 = 1.42, R1 = 1.88, q = azar(31), alto = Array.from({ length: N + 1 }, (_, i) => (.36 + q() * .16) * (i && i < N ? 1 : .62)), P = (i, r, y) => { const a = -Math.PI / 2 + (i / N - .5) * 3.75; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) { const a = alto[i], b = alto[i + 1]; m.cara(P(i + 1, R1, -.45), P(i, R1, -.45), P(i, R1 - .07, a), P(i + 1, R1 - .07, b), NEGRA, { pie: .5 }); m.cara(P(i + 1, R1 - .07, b), P(i, R1 - .07, a), P(i, R0 + .05, a), P(i + 1, R0 + .05, b), NEGRA); m.cara(P(i, R0, -.1), P(i + 1, R0, -.1), P(i + 1, R0 + .05, b), P(i, R0 + .05, a), NEGRA, { pie: .35, cima: .8 }); }
  for (const [i, l] of [[0, 1], [N, -1]]) { const L = [P(i, R1, -.45), P(i, R0, -.45), P(i, R0 + .05, alto[i]), P(i, R1 - .07, alto[i])]; if (l < 0) m.cara(...L, NEGRA, { pie: .5 }); else m.cara(L[1], L[0], L[3], L[2], NEGRA, { pie: .5 }); }
  // El cono: por debajo del suelo no se puede dibujar, así que la hondura la fingen las normales
  m.oc = .30; const c = m.vertice(0, .05, 0, 0, 1, 0, 0, 0, PICON); m.oc = .95; const F = [], b = [1.30, 1.52, 1.18, 1.46, 1.36, 1.6, 1.45, 1.45, 1.45, 1.45, 1.45, 1.5]; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.cos(a), z = Math.sin(a); F.push(m.vertice(x * b[i % 12], .01, z * b[i % 12], -x * .5, .86, -z * .5, 0, 0, PICON)); } for (let i = 0; i < 12; i++) m.k.push(c, F[i + 1], F[i]); m.oc = 1;
  // La cepa: hojas tumbadas hacia fuera, que se ven por encima y por el costado
  for (let i = 0; i < 34; i++) { const a = i * 2.4 + q() * .8, e = Math.sqrt((i + .6) / 34), d = e * .92, x = Math.cos(a), z = Math.sin(a), g = a + (q() - .5) * 2.2, u = Math.cos(g), w = Math.sin(g), l = .20 + q() * .11, h = .50 * (1 - e * e) + .10 + q() * .13, cae = .05 + .16 * e, col = PAMPANO[Math.floor(q() * 3)], v = (r, s, y, oc) => { m.oc = oc; return m.vertice(x * d + u * r - w * s, h + y, z * d + w * r + u * s, x * e * .75, .72, z * e * .75, 0, 0, col); }, o = .50 + .5 * e, A = v(-l * .7, 0, 0, o * .7), B = v(0, -l * .75, .02, o), C = v(l, 0, -cae, 1), D = v(0, l * .75, .02, o); m.oc = 1; m.k.push(A, D, C, A, C, B); }
}

/** Devuelve las mallas con el centro y la distancia hasta la que se ven */
export function mallasDeCampos(plano, sol, gen) {
  const L = [], palos = new Map(), mata = materialBancal(), pon = (m, lejos) => { m.matrixAutoUpdate = false; const e = m.boundingSphere || m.geometry.boundingSphere; L.push({ m, x: e.center.x, z: e.center.z, r: e.radius, lejos }); };
  for (const c of plano.campos.lista) { const g = mallaDeCampo(plano, c); if (!g) continue; const m = new Mesh(g, mata); m.receiveShadow = true; m.name = 'campo'; pon(m, 620); }
  if (plano.campos.vinas.lista.length) {
    const m = new Malla(); hoyo(m); const nv = m.p.length, g = m.geometria(sol, { emi: true }), mat = gemelo(gen), Q = new Matrix4(), h = (x, z) => pisoDibujado(plano, x, z); g.setAttribute('aLuz', new BufferAttribute(new Uint8Array(nv).fill(2), 3, true));
    for (const H of plano.campos.vinas.lista) { const I = new InstancedMesh(g, mat, H.length); H.forEach((o, i) => { // apoyado en la ladera, con su misma cuesta
      const y = h(o.x, o.z), a = (h(o.x + 1.6, o.z) - h(o.x - 1.6, o.z)) / 3.2, b = (h(o.x, o.z + 1.6) - h(o.x, o.z - 1.6)) / 3.2, c = Math.cos(o.g), s = Math.sin(o.g), e = o.s;
      Q.set(c * e, 0, s * e, o.x, (a * c - b * s) * e, e, (a * s + b * c) * e, y, -s * e, 0, c * e, o.z, 0, 0, 0, 1); I.setMatrixAt(i, Q); o.dib = { I, i, M: Q.clone() }; }); I.computeBoundingSphere(); I.receiveShadow = true; I.name = 'viña'; pon(I, 380); }
  }
  const formas = [0, 1].map(k => { const m = new Malla(); poste(m, k); const nv = m.p.length, g = m.geometria(sol, { emi: true }); g.setAttribute('aLuz', new BufferAttribute(new Uint8Array(nv).fill(2), 3, true)); return g; }), mat = gemelo(gen), M = new Matrix4(), r = azar(77);
  for (const P of plano.tendido) {
    const cual = [[], []], cables = [], en = (p, g, [x, y]) => { const c = Math.cos(g), s = Math.sin(g), z = x ? .13 : 0; return [p.x + x * c + z * s, p.y + y, p.z - x * s + z * c]; };
    const giros = P.map(p => p.giro);
    P.forEach((p, i) => { cual[r() < .24 ? 1 : 0].push([p, giros[i], i]); if (!i) return; const a = P[i - 1], v = hip(p.x - a.x, p.z - a.z), k = v / 44; for (const [Q, comba, radio, color] of [[ARRIBA, .75, .011, [.05, .05, .052]], [ABAJO, .95, .011, [.05, .05, .052]], [GRUESO, 1.25, .026, [.018, .018, .02]]]) for (const q of Q) cables.push([en(a, giros[i - 1], q), en(p, giros[i], q), comba * k * k * (.9 + .25 * r()), radio, color, 8]); });
    cual.forEach((l, k) => { if (!l.length) return; const I = new InstancedMesh(formas[k], mat, l.length); l.forEach(([p, g, n], i) => { I.setMatrixAt(i, M.makeRotationY(g).setPosition(p.x, p.y, p.z)); palos.set(p.p, { I, i, n, de: P }); }); I.computeBoundingSphere(); I.boundingSphere.radius += 12; I.castShadow = I.receiveShadow = true; I.name = 'poste'; pon(I, 420); }); const c = crearCables(cables); c.name = 'cables'; P.cables = c; pon(c, 440);
  }
  // Al caer un poste se va con él lo que colgaba de sus dos vanos; una cepa pisada se queda a ras
  const caidos = new Map(), pisadas = [], V = new Vector3(), G = new Quaternion(), UNO = new Vector3(1, 1, 1), VANO = 7 * 8 * 6; let ant = null;
  const vano = (P, i, si) => { const g = P.cables?.geometry; if (!g || i < 1 || i >= P.length) return; const ix = g.index; P.entero ||= ix.array.slice(); const a = (i - 1) * VANO; if (si) ix.array.set(P.entero.subarray(a, a + VANO), a); else ix.array.fill(0, a, a + VANO); g.quieta = 0; ix.addUpdateRange(a, VANO); ix.needsUpdate = true; };
  const plantar = (s, p, x, y, z, q) => { M.compose(V.set(x, y, z), G.set(q[0], q[1], q[2], q[3]), UNO); const e = M.elements; for (let k = 0; k < 3; k++) e[12 + k] -= e[4 + k] * ALTO_PALO / 2; s.I.setMatrixAt(s.i, M); s.I.instanceMatrix.needsUpdate = true; };
  L.actualizar = E => {
    if (E !== ant) { for (const [p, s] of caidos) { plantar(s, p, p.x0, p.y0, p.z0, p.q0); vano(s.de, s.n, true); vano(s.de, s.n + 1, true); s.quieta = false; } caidos.clear(); for (const h of pisadas) { h.dib.I.setMatrixAt(h.dib.i, h.dib.M); h.dib.I.instanceMatrix.needsUpdate = true; } pisadas.length = 0; ant = E; } if (!E) return;
    for (const p of E.activas) if (p.tipo === 'palo' && !caidos.has(p)) { const s = palos.get(p); if (s) { caidos.set(p, s); vano(s.de, s.n, false); vano(s.de, s.n + 1, false); } }
    for (const [p, s] of caidos) { const va = p.estado === SUELTA; if (s.quieta && !va) continue; s.quieta = !va; plantar(s, p, p.x, p.y, p.z, p.q); }
    while (pisadas.length < E.hollados.length) { const h = E.hollados[pisadas.length]; pisadas.push(h); if (!h.dib) continue; M.copy(h.dib.M); const e = M.elements; e[4] *= .22; e[5] *= .22; e[6] *= .22; h.dib.I.setMatrixAt(h.dib.i, M); h.dib.I.instanceMatrix.needsUpdate = true; }
  };
  return L;
}
