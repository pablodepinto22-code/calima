// Hierba, matorral, helechos y flores del campo: briznas y hojas de verdad, no láminas. Solo existen alrededor de la cámara:
// el terreno se reparte en losetas y, al avanzar, las que quedan atrás se vuelven a llenar por delante. Lo que pisa un coche se tumba.
import { BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Vector2, Vector3, Vector4 } from './three.min.js';
import { GLSL_CONTRALUZ, material } from './materiales.js';
import { ruido, suave } from './ruido.js';
import { hipo } from './hipo.js';
import { centrar, GLSL_PISADAS, PISADAS } from './pisadas.js';

/** Hasta dónde hay flores de verdad: centro y radio. De ahí para adentro el bancal baja casi al suelo (campos-malla.js) */
export const CAMPO = { uCampo: { value: new Vector3(0, 0, 0) } };
const PISAN = 4, dado = (a, b, k) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };

// La forma de cerca lleva dentro la de lejos: las mismas briznas, y entre ellas otras que de lejos no tienen ancho. aV es el ancho de cada punto de cerca y de lejos. Así se pasa de una a otra poco a poco, sin que salte la loseta entera
// --- Formas. Cada punto lleva la línea central (position), hacia dónde se ensancha (aB.xy), a qué altura va (aB.z, 0 a 1) y qué es (aB.w: 0 brizna, 1 espiga, 2 flor, 3 hoja) ---
const forma = () => ({ p: [], n: [], b: [], i: [], v: [], an: [1, 1] });
const punto = (o, p, n, sx, sz, h, q) => { o.p.push(...p); o.n.push(...n); o.b.push(sx, sz, h, q); o.v.push(...o.an); return o.p.length / 3 - 1; };
function brizna(o, x, z, g, h, w, cae, tramos, q = 0) {
  const s = Math.sin(g), c = Math.cos(g); let a = -1, b = -1;
  for (let k = 0; k <= tramos; k++) { const f = k / tramos, d = cae * f * f, p = [x + s * d, h * (f - .28 * (cae / h) * f * f), z + c * d], W = w * (1 - f * .55), n = [-s * .8, .6, -c * .8]; if (k === tramos) { const u = punto(o, p, n, 0, 0, f, q); o.i.push(a, b, u); } else { const u = punto(o, p, n, -c * W, s * W, f, q), v = punto(o, p, n, c * W, -s * W, f, q); if (a >= 0) o.i.push(a, b, v, a, v, u); a = u; b = v; } }
}
// Hoja en rombo: cuatro puntos, con la punta hacia (dx, dy, dz)
function hoja(o, x, y, z, d, l, w, alto, q) { const L = hipo(d[0], d[2]) || 1, sx = -d[2] / L * w, sz = d[0] / L * w, n = [d[0] * .8, .55 + d[1] * .4, d[2] * .8], m = [x + d[0] * l * .5, y + d[1] * l * .5, z + d[2] * l * .5], a = punto(o, [x, y, z], n, 0, 0, alto, q), b = punto(o, m, n, sx, sz, alto, q), c = punto(o, m, n, -sx, -sz, alto, q), e = punto(o, [x + d[0] * l, y + d[1] * l - .02, z + d[2] * l], n, 0, 0, alto, q); o.i.push(a, b, c, b, e, c); }
const FORMAS = {
  corta(lejos) { const o = forma(); for (let k = 0; k < (lejos ? 17 : 34); k++) { const mas = k > 16, a = k * 2.39996, R = .10 + .78 * Math.sqrt((mas ? k - 16.5 : k) / 17); o.an = lejos ? [1, 1] : mas ? [1, 0] : [1, 1.62]; brizna(o, Math.sin(a) * R, Math.cos(a) * R, a * 1.7 + k, .16 + .26 * dado(k, 1, 1) ** 1.5, lejos ? .021 : .013, .07 + .17 * dado(k, 2, 1), lejos || mas ? 1 : 2); } return o; },
  alta(lejos) {
    const o = forma(); for (let k = 0; k < (lejos ? 13 : 22); k++) { const mas = k > 12, a = k * 2.4, R = .05 + .3 * Math.sqrt((mas ? (k - 12.5) * 1.3 : k) / 13); o.an = lejos ? [1, 1] : mas ? [1, 0] : [1, 1.5]; brizna(o, Math.sin(a) * R, Math.cos(a) * R, a, .46 + .40 * dado(k, 3, 1), lejos ? .018 : .012, .18 + .28 * dado(k, 4, 1), lejos || mas ? 1 : 2); }
    for (let k = 0; k < (lejos ? 2 : 3); k++) { const a = k * 2.1 + .6, x = Math.sin(a) * .08, z = Math.cos(a) * .08, h = .82 + .16 * k, s = Math.sin(a), c = Math.cos(a); o.an = [1, k > 1 ? 0 : 1]; brizna(o, x, z, a, h, .006, .16, lejos ? 1 : 2); for (const q of lejos ? [0] : [0, 1.57]) o.an = [1, k > 1 || q ? 0 : 1], hoja(o, x + s * .15, h * .84, z + c * .15, [s * .42, .9, c * .42], .10, 0, 1, 1), o.b.splice(-16, 16, 0, 0, 1, 1, Math.cos(a + q) * .021, Math.sin(a + q) * .021, 1, 1, -Math.cos(a + q) * .021, -Math.sin(a + q) * .021, 1, 1, 0, 0, 1, 1); }
    return o;
  },
  mata(lejos) { const o = forma(); for (let j = 0; j < (lejos ? 64 : 180); j++) { const mas = j > 63, n = mas ? 116 : 64, k = mas ? j - 64 : j, t = mas ? .72 : 1.25; o.an = mas ? [1, 0] : lejos ? [1, 1] : [.62, 1]; const f = (k + .5) / n, a = k * 2.39996, y = .02 + .90 * f, R = Math.sqrt(Math.max(0, 1 - ((y - .30) / .68) ** 2)) * .66 * (.55 + .52 * dado(k, 5, 1)), s = Math.sin(a), c = Math.cos(a), e = .35 + .9 * f; const d = [s * (1.1 - f * .5), e, c * (1.1 - f * .5)], l = Math.hypot(...d); hoja(o, s * R * .8, y, c * R * .8, d.map(v => v / l), (.17 + .09 * dado(k, 6, 1)) * t, .050 * t, .12 + .62 * f + .30 * dado(k, 9, 1), 3); } return o; },
  helecho(lejos) {
    const o = forma(); for (let k = 0; k < 7; k++) { const a = k * .8976 + .3 * dado(k, 7, 1), s = Math.sin(a), c = Math.cos(a), L = .62 + .28 * dado(k, 8, 1), en = f => [s * L * f, L * (.95 * f - .72 * f * f), c * L * f];
      for (let j = 1; j <= (lejos ? 4 : 7); j++) { const mas = j > 4, f = (mas ? j - 3.5 : j) / 4.4, [x, y, z] = en(f); o.an = lejos ? [1, 1] : mas ? [1, 0] : [.6, 1]; const l = .20 * Math.sin(Math.PI * (.18 + .8 * f)) + .03, n = [s * .3, .95, c * .3]; for (const q of [-1, 1]) { const dx = c * q * .92 + s * .38, dz = -s * q * .92 + c * .38, A = punto(o, [x, y, z], n, -s * .06, -c * .06, .3 + .7 * f, 3), B = punto(o, [x, y, z], n, s * .06, c * .06, .3 + .7 * f, 3), C = punto(o, [x + dx * l, y - .05 * l - .02, z + dz * l], n, 0, 0, .3 + .7 * f, 3); o.i.push(A, B, C); } } }
    return o;
  },
};
// Mata de flor de los campos: tallos, hojas y cabezuelas abiertas. 4: pétalo, 4,2: copa lejana, que se vuelve hacia la cámara, 5: tallo
FORMAS.flor = lejos => {
  const o = forma(); for (let k = 0; k < (lejos ? 11 : 15); k++) {
    const mas = k > 10, a = k * 2.39996, R = .50 * Math.sqrt((mas ? (k - 10.5) * 2.6 : k + .3) / 11), de = (c, l) => { o.an = lejos ? [1, 1] : [c, mas ? 0 : l]; }, x = Math.sin(a) * R, z = Math.cos(a) * R, h = .34 + .22 * dado(k, 21, 1), g = a * 1.7 + k, s = Math.sin(g), c = Math.cos(g), cae = .05 + .07 * dado(k, 22, 1);
    de(1, 1.5); brizna(o, x, z, g, h, lejos ? .012 : .008, cae, 1, 5); de(1, k % 2 ? 1.46 : 0); if (k % 2 || !lejos) brizna(o, x + s * .03, z + c * .03, g + 2, h * .8, lejos ? .035 : .024, .14, 1, 5);
    const X = x + s * cae, Z = z + c * cae, y = h * .72 + h * .24, l0 = .8 + .5 * dado(k, 23, 1), l = l0 * .085, L = l0 * .115, claro = .75 + .25 * dado(k, 0, 24);
    if (!mas) { de(0, 1); const A = punto(o, [X, y - .03, Z], [0, .9, 0], 0, 0, claro, 4.2), B = punto(o, [X, y + L * .95, Z], [0, .9, 0], L * .47, 0, claro, 4.2), C = punto(o, [X, y + L * .95, Z], [0, .9, 0], -L * .47, 0, claro, 4.2); o.i.push(A, B, C); } // una copa de un triángulo, siempre de cara: a esa distancia mide tres puntos
    de(1, 0); if (!lejos) for (let j = 0; j < 5; j++) { const b = g + j * 1.2566; hoja(o, X, y, Z, [Math.sin(b) * .62, .62, Math.cos(b) * .62], l, l * .40, .75 + .25 * dado(k, j, 24), 4); }
  } return o;
};
// lado: metros de loseta. por: plantas que caben en cada una con todo puesto. tira: cuántos sitios se prueban por hueco. radio: hasta dónde, en partes de la distancia de hierba. corte: a qué metros acaba de parecerse a la de lejos
const CLASES = [
  { id: 'corta', lado: 7, por: 92, tira: 1.2, radio: .5, corte: 8, hunde: .05 },
  { id: 'alta', lado: 12, por: 34, tira: 2, radio: 1, corte: 14, hunde: .06 },
  { id: 'mata', lado: 20, por: 6, tira: 3, radio: 1.35, corte: 17, hunde: .08 },
  { id: 'helecho', lado: 14, por: 10, tira: 2, radio: .85, corte: 14, hunde: .05 },
  { id: 'flor', lado: 8, por: 74, tira: 1.15, radio: .72, tope: 42, corte: 10, hunde: -.13 }, // más allá del tope ya las pinta el propio bancal
];

/**
 * sitio(x, z, o, flor): con `flor`, solo los campos cultivados, y o.c es el color del bancal. Rellena o.y (altura del suelo) y o.c (color medio del suelo ahí) y o.hierba, o.bosque (0 a 1); devuelve false donde no crece nada.
 */
export function crearPradera({ sitio, luces = null }) {
  const U = { uPisa: { value: Array.from({ length: PISAN }, () => new Vector4(0, 0, 0, -1e4)) }, uPisaD: { value: Array.from({ length: PISAN }, () => new Vector2(0, 1)) } }, mallas = [], capas = [], q = { y: 0, c: [0, 0, 0], hierba: 0, bosque: 0 }, MIRA = new Vector3();
  const mat = (radio, centro, corte) => material({ color: 0xffffff, side: DoubleSide }, {
    tipo: 'lam', sol: false, trasluz: .34, clave: 'pradera', uniforms: { ...U, ...PISADAS, uRadio: radio, uCentro: centro, uCorte: { value: corte } },
    parches: {
      vPars: `attribute vec4 aP, aD, aC, aB; attribute vec2 aV; uniform float uRadio, uCorte; uniform vec2 uCentro; uniform vec4 uPisa[${PISAN}]; uniform vec2 uPisaD[${PISAN}]; uniform sampler2D uRuido; uniform float uNoche; varying vec3 vTono, vNor; varying float vAlto, vLu; ${GLSL_CONTRALUZ} ${GLSL_PISADAS}`,
      vFin: `float gz = aD.x * 6.283, fl = aD.w * 3.19, es = aP.w * (1. - smoothstep(uRadio * .72, uRadio, distance(uCentro, aP.xz))), co = cos(gz), se = sin(gz); mat2 gi = mat2(co, -se, se, co); float dm = distance(cameraPosition, aP.xyz);
        vec3 q = position * es; q.xz = gi * q.xz; vec2 an = gi * aB.xy, vi2 = aP.xz - cameraPosition.xz; if (aB.w > 4.1 && aB.w < 4.4) an = vec2(-vi2.y, vi2.x) * (aB.x / max(length(vi2), .1)); q.xz += an * es * mix(aV.x, aV.y, smoothstep(uCorte * .45, uCorte, dm)) * (1. + dm * (aB.w > 2.5 && aB.w < 3.5 ? .012 : aB.w > 3.5 && aB.w < 4.5 ? .024 : .058)); vec2 raiz = aP.xz + q.xz; float pi = 0.; vec2 em = vec2(0.);
        for (int i = 0; i < ${PISAN}; i++) { vec2 r = raiz - uPisa[i].xy; if (abs(aP.y - uPisa[i].w) > 1.6 || dot(r, r) > 150.) continue; float u = dot(r, uPisaD[i]), at = clamp(u, -11., 2.3); vec2 f = r - uPisaD[i] * at; float d = length(f), k = smoothstep(1.7, .85, d) * smoothstep(-11., -2.5, u) * uPisa[i].z; if (k > pi) { pi = k; em = f / max(d, .05); } }
        float al = max(q.y, 0.); vec4 hu = pisada(raiz); float ya = hu.r * (.86 + .14 * fract(gz * 9.7)); vec2 va2 = hu.gb * 2. - 1.; /* lo que ya pisó alguien sigue tumbado, y hacia donde iba */
        if (ya > pi) { em = va2; pi = ya; } q.y *= 1. - (aB.w > 3.5 ? .90 : .84) * pi; q.xz += em * pi * al * .75; if (aB.w > 3.5) q.y -= pi * .10 * min(1., al * 8.);
        float vi = sin(uTiempo * 1.7 + aP.x * .21 + aP.z * .17) * .6 + sin(uTiempo * 3.9 + aP.x * .9 + position.x * 5.) * .3; q.xz += vec2(.8, .6) * vi * al * al * .16 * (1. - pi);
        transformed = aP.xyz + q; vAlto = aB.z; vLu = aD.y * 8.; vNor = vec3(0., 1., 0.); vNor.xz = gi * normal.xz; vNor.y = normal.y; vNor = normalize(mix(vNor, vec3(0., 1., 0.), aB.w > 2.5 && aB.w < 4.5 ? .30 : .62));
        // El mismo manchado del suelo, para que la hierba salga de él y no parezca puesta encima
        vec4 mr = texture2D(uRuido, aP.xz * .0065); float seco = clamp(smoothstep(.42, .68, mr.r) * .6 + aD.z, 0., 1.); vec3 suelo = aC.rgb * .5 * (.72 + .56 * mr.g), punta = suelo * mix(vec3(.62, .96, .46), vec3(1.30, 1.10, .68), seco) * (.85 + .5 * fract(gz * 3.7));
        vTono = aB.w > 2.5 ? suelo * mix(vec3(.44, .66, .34), vec3(.74, .78, .46), seco) * (.16 + 1.10 * aB.z * aB.z) * (.8 + .5 * fract(gz * 5.1)) : mix(suelo * .62, punta, smoothstep(.0, .75, aB.z));
        if (aB.w > 3.5) vTono = aB.w > 4.5 ? vec3(.050, .092, .022) * (.7 + .6 * fract(gz * 3.7)) : aC.rgb * (.66 + .55 * fract(gz * 5.1)) * (.55 + .5 * aB.z);
        if (aB.w > 3.5) vTono = mix(vTono, vec3(.060, .070, .026) + vTono * .30, ya * .8);
        if (aB.w > .5 && aB.w < 1.5) vTono = fl < .5 ? suelo * vec3(2.1, 1.75, 1.1) : fl < 1.5 ? vec3(.62, .40, .03) : fl < 2.5 ? vec3(.52, .30, .74) : vec3(.62, .60, .55);
        if (aB.w < .5 || aB.w > 2.5 && aB.w < 3.5) vTono *= mix(vec3(.66, .74, .62), vec3(1.), uNoche);
        { float cl = contraluz(aP.xyz, uNoche); vTono = aB.w > 3.5 && aB.w < 4.5 ? enciende(vTono, 1.15 * cl) : vTono * (1. + cl * vec3(.95, .85, .25) * aB.z); }`,
      fPars: 'varying vec3 vTono, vNor; varying float vAlto, vLu;',
      albedo: 'diffuseColor.rgb = vTono; gAO *= .30 + .70 * smoothstep(0., .7, vAlto);', emision: 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .68, .38) * vLu * 1.1;',
      normal: 'normal = normalize((viewMatrix * vec4(normalize(vNor), 0.)).xyz);',
    },
  });
  const LEJOS = 1e9; let parte = 0, lejos = 0;
  function armar(C) {
    const R = Math.min(lejos * C.radio, C.tope || 1e3), lado = C.lado, N = Math.ceil(R / lado) * 2 + 1, por = Math.max(1, Math.round(C.por * parte)), n = N * N * por, centro = new Vector2(), M = mat({ value: R }, { value: centro }, C.corte);
    // Los datos de todas las losetas están aquí; a la gráfica solo suben, seguidas, las que se ven: las de cerca con la forma entera y las demás con una más simple
    const vistas = [0, 1].map(cual => {
      const F = FORMAS[C.id](cual), g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(F.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(F.n), 3)); g.setAttribute('aB', new BufferAttribute(new Float32Array(F.b), 4)); g.setAttribute('aV', new BufferAttribute(new Float32Array(F.v), 2)); g.setIndex(F.i);
      const at = { P: new InstancedBufferAttribute(new Float32Array(n * 4), 4), D: new InstancedBufferAttribute(new Uint8Array(n * 4), 4, true), C: new InstancedBufferAttribute(new Uint8Array(n * 4), 4, true) }; for (const k in at) { at[k].setUsage(DynamicDrawUsage); g.setAttribute('a' + k, at[k]); } g.instanceCount = 0;
      const m = new Mesh(g, M); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; m.name = `pradera ${C.id} ${cual ? 'lejos' : 'cerca'}`; return { m, g, at };
    });
    return { C, R, lado, N, por, M, centro, vistas, P: new Float32Array(n * 4), D: new Uint8Array(n * 4), T: new Uint8Array(n * 4), de: new Float64Array(N * N * 2).fill(LEJOS), vivas: new Uint16Array(N * N), sube: new Uint8Array(N * N), i0: LEJOS, j0: LEJOS, faltan: true, total: 0 };
  }
  // Llena una loseta: qué crece en cada punto depende del suelo y de manchas de ruido, siempre igual en el mismo sitio
  function llenar(K, ix, iz, h) {
    const { C, por, lado, P, D, T } = K; let n = 0;
    for (let k = 0; n < por && k < por * C.tira; k++) {
      const x = (ix + dado(ix, iz, k * 5 + 1)) * lado, z = (iz + dado(ix, iz, k * 5 + 2)) * lado; if (!sitio(x, z, q, C.id === 'flor')) continue;
      const a = dado(ix, iz, k * 5 + 3), b = dado(ix, iz, k * 5 + 4), m = ruido(x / 13 + 7, z / 13), v = ruido(x / 60, z / 60 + 11), seco = .5 * suave(.45, .8, v); let s = 0, flor = 0;
      if (C.id === 'flor') s = .74 + .5 * a;
      else if (C.id === 'corta') s = b < q.hierba * 1.5 + q.bosque * .40 ? .75 + .6 * a + .25 * m : 0;
      else if (C.id === 'alta') { s = m > .42 && b < suave(.38, .58, m) * (q.hierba * 1.1 + q.bosque * .35) || b < .10 * q.hierba ? .62 + .55 * a : 0; const f = ruido(x / 24 + 31, z / 24 + 5); flor = f > .66 && a > .35 ? 1 + Math.floor(ruido(x / 90 + 3, z / 90) * 5.99) % 3 : 0; }
      else if (C.id === 'mata') s = ruido(x / 26 + 3, z / 26 + 9) > .47 && b < .75 * Math.max(q.hierba, q.bosque) ? .62 + .95 * a * a + .15 * m : 0;
      else s = q.bosque > .45 && m > .40 && v < .62 && b < .85 * q.bosque ? .75 + .6 * a : 0;
      if (!s) continue; const i = (h * por + n++) * 4;
      P[i] = x; P[i + 1] = q.y - C.hunde * (.6 + s * .4); P[i + 2] = z; P[i + 3] = s; D[i] = a * 255; D[i + 1] = luces ? luces.rojo(x, q.y + .4, z) : 0; D[i + 2] = seco * 255; D[i + 3] = flor * 80; for (let c = 0; c < 3; c++) T[i + c] = Math.min(255, q.c[c] * (C.id === 'flor' ? 255 : 510));
    }
    K.total += n - K.vivas[h]; K.vivas[h] = n; K.sube[h] = 0; // si se ve, hay que volver a subirla
  }
  // ¿Asoma la loseta en pantalla? Con `m` se agranda el encuadre: lo que se sube sobra por los lados y aguanta un giro sin volver a subir nada
  const asoma = (K, i, j, c, fx, fz, tan, m) => { const l = K.lado, dx = (i + .5) * l - c.x, dz = (j + .5) * l - c.z, r = l * .72 + 1, u = dx * fx + dz * fz, v = Math.abs(dx * fz - dz * fx); return u > -r - m * l && v < Math.max(u, 0) * tan * (1 + m * .35) + r * (1 + tan * .5) + m * l * .5 && hipo((i + .5) * l - K.centro.x, (j + .5) * l - K.centro.y) < K.R + r + m * l * .4; };
  const copiar = (A, o, B, a, n) => { for (let i = 0; i < n; i++) A[o + i] = B[a + i]; };
  function subir(K, c, fx, fz, tan) {
    // sube: 1, arriba; 2, arriba con la forma de lejos. Las de cerca se suben con tres metros de adelanto
    const { N, de, vivas, sube, por, P, D, T, vistas } = K, n = [0, 0], cerca = K.C.corte + K.lado * .5 + 3; sube.fill(0);
    for (let h = 0; h < N * N; h++) {
      const v = vivas[h], i = de[h * 2], j = de[h * 2 + 1]; if (!v) { sube[h] = 1; continue; } if (!asoma(K, i, j, c, fx, fz, tan, 1)) continue;
      const cual = hipo((i + .5) * K.lado - c.x, (j + .5) * K.lado - c.z) < cerca ? 0 : 1; sube[h] = 1 + cual; const { at } = vistas[cual], a = h * por * 4, o = n[cual] * 4; copiar(at.P.array, o, P, a, v * 4); copiar(at.D.array, o, D, a, v * 4); copiar(at.C.array, o, T, a, v * 4); n[cual] += v;
    }
    vistas.forEach(({ m, g, at }, k) => { g.instanceCount = n[k]; m.visible = n[k] > 0; if (n[k]) for (const b of [at.P, at.D, at.C]) { b.clearUpdateRanges(); b.addUpdateRange(0, n[k] * 4); b.needsUpdate = true; } });
  }
  const pend = [];
  return {
    mallas,
    /** Cuánta y hasta dónde llega: rehace las mallas dentro del grupo */
    calidad({ hierba, lejos: l }, grupo) {
      if (hierba === parte && l === lejos) return; parte = hierba; lejos = l; for (const K of capas) { for (const { m, g } of K.vistas) { grupo.remove(m); g.dispose(); } K.M.dispose(); } capas.length = mallas.length = 0; if (!parte) return;
      for (const C of CLASES) { const K = armar(C); capas.push(K); for (const { m } of K.vistas) { m.userData.menuda = true; mallas.push(m); grupo.add(m); } }
    },
    /** coches: los que pueden pisar la hierba */
    actualizar(camara, coches = []) {
      const c = camara.position; camara.getWorldDirection(MIRA); const l = hipo(MIRA.x, MIRA.z) || 1, fx = MIRA.x / l, fz = MIRA.z / l, alto = Math.tan(camara.fov * .00873), abre = l - alto * Math.abs(MIRA.y), tan = abre > .3 ? alto * camara.aspect / abre : 9; let hechas = 0, k = 0;
      for (const o of coches) if (k < PISAN && o.enSuelo !== false && Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 90) { U.uPisa.value[k].set(o.x, o.z, 1, o.y); U.uPisaD.value[k++].set(Math.sin(o.rumbo), Math.cos(o.rumbo)); } while (k < PISAN) U.uPisa.value[k++].set(0, 0, 0, -1e4);
      // El centro va por delante de la cámara: lo que queda a la espalda no se ve
      for (const K of capas) {
        const { N, lado, de } = K, a = K.R * .62, X = c.x + fx * a, Z = c.z + fz * a, i0 = Math.floor(X / lado) - (N >> 1), j0 = Math.floor(Z / lado) - (N >> 1); K.centro.set(X, Z); if (K.C.id === 'flor') { CAMPO.uCampo.value.set(X, Z, K.R); centrar(X, Z); }
        if (K.faltan || i0 !== K.i0 || j0 !== K.j0) {
          K.i0 = i0; K.j0 = j0; pend.length = 0; for (let i = i0; i < i0 + N; i++) for (let j = j0; j < j0 + N; j++) { const h = ((i % N) + N) % N * N + ((j % N) + N) % N; if (de[h * 2] !== i || de[h * 2 + 1] !== j) pend.push([(i * lado - X) ** 2 + (j * lado - Z) ** 2, i, j, h]); }
          const todo = pend.length > N * N * .5; pend.sort((p, r) => p[0] - r[0]); K.faltan = false; for (const [, i, j, h] of pend) { if (!todo && hechas >= 4) { K.faltan = true; break; } de[h * 2] = i; de[h * 2 + 1] = j; llenar(K, i, j, h); hechas++; }
        }
        if (!K.total) { for (const { m } of K.vistas) m.visible = false; continue; }
        const toca = (K.C.corte + lado * .5) ** 2; for (let h = 0; h < N * N; h++) if (K.sube[h] === 2 ? ((de[h * 2] + .5) * lado - c.x) ** 2 + ((de[h * 2 + 1] + .5) * lado - c.z) ** 2 < toca && asoma(K, de[h * 2], de[h * 2 + 1], c, fx, fz, tan, 0) : !K.sube[h] && (K.vivas[h] ? asoma(K, de[h * 2], de[h * 2 + 1], c, fx, fz, tan, 0) : (K.sube[h] = 1, false))) { subir(K, c, fx, fz, tan); break; }
      }
    },
    /** Plantas en pie ahora mismo, por clase, y las que se están dibujando */
    get cuenta() { return Object.fromEntries(capas.map(K => [K.C.id, [K.total, ...K.vistas.map(v => v.g.instanceCount)]])); },
  };
}
