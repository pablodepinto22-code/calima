// Hierba, matorral, helechos y flores del campo: briznas y hojas de verdad, no láminas. Solo existen alrededor de la cámara:
// el terreno se reparte en losetas y, al avanzar, las que quedan atrás se vuelven a llenar por delante. Lo que pisa un coche se tumba.
import { BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Vector2, Vector3, Vector4 } from './three.min.js';
import { material } from './materiales.js';
import { ruido, suave } from './ruido.js';

const PISAN = 4, dado = (a, b, k) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };

// --- Formas. Cada punto lleva la línea central (position), hacia dónde se ensancha (aB.xy), a qué altura va (aB.z, 0 a 1) y qué es (aB.w: 0 brizna, 1 espiga, 2 flor, 3 hoja) ---
const forma = () => ({ p: [], n: [], b: [], i: [] });
const punto = (o, p, n, sx, sz, h, q) => { o.p.push(...p); o.n.push(...n); o.b.push(sx, sz, h, q); return o.p.length / 3 - 1; };
function brizna(o, x, z, g, h, w, cae, tramos, q = 0) {
  const s = Math.sin(g), c = Math.cos(g); let a = -1, b = -1;
  for (let k = 0; k <= tramos; k++) { const f = k / tramos, d = cae * f * f, p = [x + s * d, h * (f - .28 * (cae / h) * f * f), z + c * d], W = w * (1 - f * .55), n = [-s * .8, .6, -c * .8]; if (k === tramos) { const u = punto(o, p, n, 0, 0, f, q); o.i.push(a, b, u); } else { const u = punto(o, p, n, -c * W, s * W, f, q), v = punto(o, p, n, c * W, -s * W, f, q); if (a >= 0) o.i.push(a, b, v, a, v, u); a = u; b = v; } }
}
// Hoja en rombo: cuatro puntos, con la punta hacia (dx, dy, dz)
function hoja(o, x, y, z, d, l, w, alto, q) { const L = Math.hypot(d[0], d[2]) || 1, sx = -d[2] / L * w, sz = d[0] / L * w, n = [d[0] * .8, .55 + d[1] * .4, d[2] * .8], m = [x + d[0] * l * .5, y + d[1] * l * .5, z + d[2] * l * .5], a = punto(o, [x, y, z], n, 0, 0, alto, q), b = punto(o, m, n, sx, sz, alto, q), c = punto(o, m, n, -sx, -sz, alto, q), e = punto(o, [x + d[0] * l, y + d[1] * l - .02, z + d[2] * l], n, 0, 0, alto, q); o.i.push(a, b, c, b, e, c); }
const FORMAS = {
  corta() { const o = forma(); for (let k = 0; k < 26; k++) { const a = k * 2.39996, R = .10 + .78 * Math.sqrt(k / 26); brizna(o, Math.sin(a) * R, Math.cos(a) * R, a * 1.7 + k, .24 + .22 * dado(k, 1, 1), .020, .08 + .16 * dado(k, 2, 1), 1); } return o; },
  alta() {
    const o = forma(); for (let k = 0; k < 16; k++) { const a = k * 2.4, R = .05 + .3 * Math.sqrt(k / 16); brizna(o, Math.sin(a) * R, Math.cos(a) * R, a, .46 + .40 * dado(k, 3, 1), .017, .18 + .28 * dado(k, 4, 1), 2); }
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + .6, x = Math.sin(a) * .08, z = Math.cos(a) * .08, h = .82 + .16 * k, s = Math.sin(a), c = Math.cos(a); brizna(o, x, z, a, h, .006, .16, 2); for (const q of [0, 1.57]) hoja(o, x + s * .15, h * .84, z + c * .15, [s * .42, .9, c * .42], .10, 0, 1, 1), o.b.splice(-16, 16, 0, 0, 1, 1, Math.cos(a + q) * .021, Math.sin(a + q) * .021, 1, 1, -Math.cos(a + q) * .021, -Math.sin(a + q) * .021, 1, 1, 0, 0, 1, 1); }
    return o;
  },
  mata() { const o = forma(); for (let k = 0; k < 120; k++) { const f = (k + .5) / 120, a = k * 2.39996, y = .02 + .90 * f, R = Math.sqrt(Math.max(0, 1 - ((y - .30) / .68) ** 2)) * .66 * (.55 + .52 * dado(k, 5, 1)), s = Math.sin(a), c = Math.cos(a), e = .35 + .9 * f; const d = [s * (1.1 - f * .5), e, c * (1.1 - f * .5)], l = Math.hypot(...d); hoja(o, s * R * .8, y, c * R * .8, d.map(v => v / l), .17 + .09 * dado(k, 6, 1), .046, .25 + .75 * f, 3); } return o; },
  helecho() {
    const o = forma(); for (let k = 0; k < 7; k++) { const a = k * .8976 + .3 * dado(k, 7, 1), s = Math.sin(a), c = Math.cos(a), L = .62 + .28 * dado(k, 8, 1), en = f => [s * L * f, L * (.95 * f - .72 * f * f), c * L * f];
      for (let j = 1; j <= 7; j++) { const f = j / 7.4, [x, y, z] = en(f), l = .20 * Math.sin(Math.PI * (.18 + .8 * f)) + .03, n = [s * .3, .95, c * .3]; for (const q of [-1, 1]) { const dx = c * q * .92 + s * .38, dz = -s * q * .92 + c * .38, A = punto(o, [x - s * .035, y, z - c * .035], n, 0, 0, .3 + .7 * f, 3), B = punto(o, [x + s * .035, y, z + c * .035], n, 0, 0, .3 + .7 * f, 3), C = punto(o, [x + dx * l, y - .05 * l - .02, z + dz * l], n, 0, 0, .3 + .7 * f, 3); o.i.push(A, B, C); } } }
    return o;
  },
};
// lado: metros de loseta. por: plantas que caben en cada una con todo puesto. tira: cuántos sitios se prueban por hueco. radio: hasta dónde, en partes de la distancia de hierba
const CLASES = [
  { id: 'corta', lado: 7, por: 92, tira: 1.2, radio: .5, hunde: .05 },
  { id: 'alta', lado: 12, por: 34, tira: 2, radio: 1, hunde: .06 },
  { id: 'mata', lado: 20, por: 6, tira: 3, radio: 1.35, hunde: .08 },
  { id: 'helecho', lado: 14, por: 10, tira: 2, radio: .85, hunde: .05 },
];

/**
 * sitio(x, z, o): rellena o.y (altura del suelo) y o.c (color medio del suelo ahí) y o.hierba, o.bosque (0 a 1); devuelve false donde no crece nada.
 */
export function crearPradera({ sitio, luces = null }) {
  const U = { uPisa: { value: Array.from({ length: PISAN }, () => new Vector4(0, 0, 0, -1e4)) }, uPisaD: { value: Array.from({ length: PISAN }, () => new Vector2(0, 1)) } }, mallas = [], capas = [], q = { y: 0, c: [0, 0, 0], hierba: 0, bosque: 0 }, MIRA = new Vector3();
  const mat = (radio, centro) => material({ color: 0xffffff, side: DoubleSide }, {
    tipo: 'lam', sol: false, trasluz: .34, clave: 'pradera', uniforms: { ...U, uRadio: radio, uCentro: centro },
    parches: {
      vPars: `attribute vec4 aP, aD, aB; attribute vec3 aC; uniform float uRadio; uniform vec2 uCentro; uniform vec4 uPisa[${PISAN}]; uniform vec2 uPisaD[${PISAN}]; uniform sampler2D uRuido; varying vec3 vTono, vNor; varying float vAlto, vLu;`,
      vFin: `float es = aP.w * (1. - smoothstep(uRadio * .72, uRadio, distance(uCentro, aP.xz))), co = cos(aD.x), se = sin(aD.x); mat2 gi = mat2(co, -se, se, co); float dm = distance(cameraPosition, aP.xyz);
        vec3 q = position * es; q.xz = gi * q.xz; vec2 an = gi * aB.xy; q.xz += an * es * (1. + dm * (aB.w > 2.5 ? .012 : .075)); vec2 raiz = aP.xz + q.xz; float pi = 0.; vec2 em = vec2(0.);
        for (int i = 0; i < ${PISAN}; i++) { vec2 r = raiz - uPisa[i].xy; if (abs(aP.y - uPisa[i].w) > 1.6 || dot(r, r) > 150.) continue; float u = dot(r, uPisaD[i]), at = clamp(u, -11., 2.3); vec2 f = r - uPisaD[i] * at; float d = length(f), k = smoothstep(1.7, .85, d) * smoothstep(-11., -2.5, u) * uPisa[i].z; if (k > pi) { pi = k; em = f / max(d, .05); } }
        float al = max(q.y, 0.); q.y *= 1. - .84 * pi; q.xz += em * pi * al * .75;
        float vi = sin(uTiempo * 1.7 + aP.x * .21 + aP.z * .17) * .6 + sin(uTiempo * 3.9 + aP.x * .9 + position.x * 5.) * .3; q.xz += vec2(.8, .6) * vi * al * al * .16 * (1. - pi);
        transformed = aP.xyz + q; vAlto = aB.z; vLu = aD.y; vNor = vec3(0., 1., 0.); vNor.xz = gi * normal.xz; vNor.y = normal.y; vNor = normalize(mix(vNor, vec3(0., 1., 0.), aB.w > 2.5 ? .30 : .62));
        // El mismo manchado del suelo, para que la hierba salga de él y no parezca puesta encima
        vec4 mr = texture2D(uRuido, aP.xz * .0065); float seco = clamp(smoothstep(.42, .68, mr.r) * .6 + aD.z, 0., 1.); vec3 suelo = aC * (.72 + .56 * mr.g), punta = suelo * mix(vec3(.62, .96, .46), vec3(1.30, 1.10, .68), seco) * (.85 + .5 * fract(aD.x * 3.7));
        vTono = aB.w > 2.5 ? suelo * mix(vec3(.42, .80, .34), vec3(.74, .86, .46), seco) * (.42 + .85 * aB.z) * (.8 + .5 * fract(aD.x * 5.1)) : mix(suelo * .62, punta, smoothstep(.0, .75, aB.z));
        if (aB.w > .5 && aB.w < 1.5) vTono = aD.w < .5 ? suelo * vec3(2.1, 1.75, 1.1) : aD.w < 1.5 ? vec3(.62, .40, .03) : aD.w < 2.5 ? vec3(.30, .13, .46) : vec3(.62, .60, .55);`,
      fPars: 'varying vec3 vTono, vNor; varying float vAlto, vLu;',
      albedo: 'diffuseColor.rgb = vTono; gAO *= .30 + .70 * smoothstep(0., .7, vAlto);', emision: 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .68, .38) * vLu * 1.1;',
      normal: 'normal = normalize((viewMatrix * vec4(normalize(vNor), 0.)).xyz);',
    },
  });
  const LEJOS = 1e9; let parte = 0, lejos = 0;
  function armar(C) {
    const R = lejos * C.radio, lado = C.lado, N = Math.ceil(R / lado) * 2 + 1, por = Math.max(1, Math.round(C.por * parte)), n = N * N * por, F = FORMAS[C.id](), g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(F.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(F.n), 3)); g.setAttribute('aB', new BufferAttribute(new Float32Array(F.b), 4)); g.setIndex(F.i);
    const at = {}; for (const [k, t] of [['aP', 4], ['aD', 4], ['aC', 3]]) { at[k] = new InstancedBufferAttribute(new Float32Array(n * t), t); at[k].setUsage(DynamicDrawUsage); g.setAttribute(k, at[k]); } g.instanceCount = n;
    const centro = new Vector2(), m = new Mesh(g, mat({ value: R }, { value: centro })); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; m.name = 'pradera ' + C.id;
    return { C, R, lado, N, por, m, at, centro, de: new Float64Array(N * N * 2).fill(LEJOS), vivas: new Uint16Array(N * N), total: 0 };
  }
  // Llena una loseta: qué crece en cada punto depende del suelo y de manchas de ruido, siempre igual en el mismo sitio
  function llenar(K, ix, iz, h) {
    const { C, por, lado, at } = K, P = at.aP.array, D = at.aD.array, Q = at.aC.array; let n = 0;
    for (let k = 0; n < por && k < por * C.tira; k++) {
      const x = (ix + dado(ix, iz, k * 5 + 1)) * lado, z = (iz + dado(ix, iz, k * 5 + 2)) * lado, a = dado(ix, iz, k * 5 + 3), b = dado(ix, iz, k * 5 + 4); let s = 0, flor = 0, seco = 0;
      if (sitio(x, z, q)) {
        const m = ruido(x / 13 + 7, z / 13), v = ruido(x / 60, z / 60 + 11); seco = .5 * suave(.45, .8, v);
        if (C.id === 'corta') s = b < q.hierba * 1.5 + q.bosque * .40 ? .75 + .6 * a + .25 * m : 0;
        else if (C.id === 'alta') { s = m > .42 && b < suave(.38, .58, m) * (q.hierba * 1.1 + q.bosque * .35) || b < .10 * q.hierba ? .62 + .55 * a : 0; const f = ruido(x / 24 + 31, z / 24 + 5); flor = f > .66 && a > .35 ? 1 + Math.floor(ruido(x / 90 + 3, z / 90) * 5.99) % 3 : 0; }
        else if (C.id === 'mata') s = ruido(x / 26 + 3, z / 26 + 9) > .47 && b < .75 * Math.max(q.hierba, q.bosque) ? .62 + .95 * a * a + .15 * m : 0;
        else s = q.bosque > .45 && m > .40 && v < .62 && b < .85 * q.bosque ? .75 + .6 * a : 0;
      }
      if (!s) continue; const i = h * por + n++; P[i * 4 + 3] = s;
      P[i * 4] = x; P[i * 4 + 1] = q.y - C.hunde * (.6 + s * .4); P[i * 4 + 2] = z; D[i * 4] = a * 6.283; D[i * 4 + 1] = luces ? luces.hornear([x, q.y + .4, z], [0, 1, 0])[0] / 255 * 8 : 0; D[i * 4 + 2] = seco; D[i * 4 + 3] = flor; Q[i * 3] = q.c[0]; Q[i * 3 + 1] = q.c[1]; Q[i * 3 + 2] = q.c[2];
    }
    for (let k = n; k < por; k++) P[(h * por + k) * 4 + 3] = 0;
    K.total += n - K.vivas[h]; K.vivas[h] = n; for (const [k, t] of [['aP', 4], ['aD', 4], ['aC', 3]]) at[k].addUpdateRange(h * por * t, por * t);
  }
  const pend = [];
  return {
    mallas,
    /** Cuánta y hasta dónde. Devuelve true si hay mallas nuevas que añadir a la escena */
    calidad({ hierba, lejos: l }, grupo) {
      if (hierba === parte && l === lejos) return; parte = hierba; lejos = l; for (const K of capas) { grupo.remove(K.m); K.m.geometry.dispose(); K.m.material.dispose(); } capas.length = mallas.length = 0; if (!parte) return;
      for (const C of CLASES) { const K = armar(C); capas.push(K); mallas.push(K.m); grupo.add(K.m); }
    },
    /** coches: los que pueden pisar la hierba, el primero el del jugador */
    actualizar(camara, coches = []) {
      const c = camara.position; camara.getWorldDirection(MIRA); const l = Math.hypot(MIRA.x, MIRA.z) || 1, fx = MIRA.x / l, fz = MIRA.z / l; let hechas = 0;
      const cerca = coches.filter(o => o.enSuelo !== false && Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 90).slice(0, PISAN);
      for (let i = 0; i < PISAN; i++) { const o = cerca[i]; if (o) { U.uPisa.value[i].set(o.x, o.z, 1, o.y); U.uPisaD.value[i].set(Math.sin(o.rumbo), Math.cos(o.rumbo)); } else U.uPisa.value[i].set(0, 0, 0, -1e4); }
      // El centro va por delante de la cámara: lo que queda a la espalda no se ve
      for (const K of capas) {
        const { N, lado, de, m, at, centro } = K, a = K.R * .62, X = c.x + fx * a, Z = c.z + fz * a, i0 = Math.floor(X / lado) - (N >> 1), j0 = Math.floor(Z / lado) - (N >> 1); centro.set(X, Z); pend.length = 0;
        for (let i = i0; i < i0 + N; i++) for (let j = j0; j < j0 + N; j++) { const h = ((i % N) + N) % N * N + ((j % N) + N) % N; if (de[h * 2] !== i || de[h * 2 + 1] !== j) pend.push([(i * lado - X) ** 2 + (j * lado - Z) ** 2, i, j, h]); }
        if (pend.length) { const todo = pend.length > N * N * .5; pend.sort((p, r) => p[0] - r[0]); let hay = 0; for (const [, i, j, h] of pend) { if (!todo && hechas >= 7) break; de[h * 2] = i; de[h * 2 + 1] = j; llenar(K, i, j, h); hechas++; hay++; } if (hay) for (const k in at) { const b = at[k]; /* Three.js borra los tramos al subirlos; si se acumulan sin dibujarse, se sube todo */ if (todo || b.updateRanges.length > N * N) { b.clearUpdateRanges(); b.addUpdateRange(0, b.array.length); } b.needsUpdate = true; } }
        m.visible = K.total > 0;
      }
    },
    /** Plantas en pie ahora mismo, por clase */
    get cuenta() { return Object.fromEntries(capas.map(K => [K.C.id, K.total])); },
  };
}
