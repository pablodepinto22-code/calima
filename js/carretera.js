// Calzada, arcenes, taludes y relieve de la isla.
import { BufferAttribute, BufferGeometry, Mesh } from './three.min.js';
import { GLSL_FOTO, material } from './materiales.js';
import { GLSL_CHARCO } from './firme.js';
import { ruido, suave } from './ruido.js';
import { localizar, ZONAS } from './trazado.js';

export const libreDe = (v, i) => v.abierta ? Math.max(0, Math.min(v.n - 1, i)) : ((i % v.n) + v.n) % v.n;
const HOJARASCA = [0, .05, 0, .9, .1, .2, 0]; // agujas y hojas en los bordes, por zona
const BORDE = { pinar: 'vec3(.255,.195,.130)', niebla: 'vec3(.085,.075,.050)', malpais: 'vec3(.075,.052,.040)' }; // polvo de la cuneta
export const FAROLAS = 32; // metros entre farolas
export const zonaEn = (t, i) => ZONAS[t.zona[libreDe(t, i)]];

const punto = (t, i, d, h = 0) => {
  const k = libreDe(t, i);
  return [t.x[k] - t.tz[k] * d, t.y[k] - d * Math.tan(t.peralte[k]) + h, t.z[k] + t.tx[k] * d];
};
export { punto };


// La luz de los pilotos rojos se abre en el asfalto y gana alcance al frenar.
const LUZ_TRASERA = /* glsl */`
  {
    vec3 dp = cameraPosition + vCalima - uYo;
    float z = -dot(dp, uFaroDir) - 1.94;
    if (z > -.45 && z < 9.) {
      float x = abs(dot(dp.xz, vec2(-uFaroDir.z, uFaroDir.x))) - .71;
      float fr = uFreno * (.045 + .13 * uMojado) + uFaros * .065;
      float haz = exp(-x*x / (.29 + .095 * abs(z)) - abs(z) * (1.4 - uMojado * .89));
      totalEmissiveRadiance += vec3(1.,.026,.007) * fr * haz * (.43 + (1. - gRug)) * smoothstep(-.45, .05, z);
    }
  }`;

// Asfalto plano con rodadas y manchas de borde limpio, pintura entera y charcos que copian el cielo
export function materialCalzada(T, t) {
  const entre = (Math.round(FAROLAS / t.paso) * t.paso).toFixed(3), ficha = t.ficha;
  const rayas = `float bl = linea(abs(q.x) - (medio - .62), .075), ej = linea(q.x, .065) * step(abs(fract(q.y / 12.) - .5) * 2., .42);
        ${ficha.ciudad ? '' : 'float meta = (abs(q.y - 60.) < 1.6 && abs(q.x) < medio - .8) ? step(.5, fract((floor(q.x / .8) + floor((q.y - 60.) / .8)) * .5)) : 0.;'}
        ${ficha.ciudad ? `float meta = 0., fin = vRuta.w; bl *= step(5.6, fin) * step(abs(q.x), 90.); ej *= step(9., fin); if (medio > 7.5) ej = max(ej, max(linea(abs(q.x) - medio * .5, .055) * step(abs(fract(q.y / 9.) - .5) * 2., .34) * step(9., fin), linea(abs(q.x) - .16, .06) * step(9., fin))); bl = max(bl, step(abs(fin - 5.9), .22) * step(.3, abs(q.x)) * step(abs(q.x), medio - .7));` : ''}
        float ceb = 0.; ${ficha.ciudad ? 'ceb = step(abs(fin - 2.7), 1.6) * step(abs(q.x), medio - .7);' : ''} ${t.ficha.cebras.map(s => `ceb = max(ceb, step(abs(q.y - ${s.toFixed(1)}), 2.) * step(abs(q.x), medio - 1.));`).join(' ')} ceb *= step(.5, fract(q.x / 1.1 + .25));`, bordes = 'float linea(float x, float medio){ float a = fwidth(x) * .75; return 1. - smoothstep(medio - a, medio + a, abs(x)); }';
  return material({ color: 0xffffff }, {
    clave: 'calzada' + t.ficha.nombre, luz: true, uniforms: { tA: { value: T.asfalto.c } },
    parches: {
      vPars: 'attribute vec4 aRuta; attribute vec3 aDir; varying vec4 vRuta; varying vec3 vDir;', vFin: 'vRuta = aRuta; vDir = aDir;',
      fPars: `varying vec4 vRuta; varying vec3 vDir; uniform sampler2D tA, uRuido; float gRug = .9, gAgua = 0.; vec2 gNor = vec2(0.); ${GLSL_FOTO} ${GLSL_CHARCO} ${bordes}`,
      albedo: `vec2 q = vRuta.xy; float medio = vRuta.z * .5; vec4 r1 = texture2D(uRuido, q * .013), r2 = texture2D(uRuido, q * vec2(.09,.05) + .3); vec3 alb = texture2D(tA, q / 7.).rgb * mix(.96, 1.03, smoothstep(.49, .505, r1.g));
        // Parches de obra: rectángulos algo más claros con su junta de alquitrán
        { vec2 ce = vec2(floor(q.x / 3.4 + .5), floor(q.y / 23.)), az = fract(sin(vec2(dot(ce, vec2(12.7, 71.3)), dot(ce, vec2(41.9, 17.1)))) * 4375.85), pp = abs(vec2(q.x - ce.x * 3.4, (fract(q.y / 23.) - .5) * 23. - (az.y - .5) * 9.)) - vec2(1.05 + az.y * .45, 1.6 + az.x * 9.); float dd = max(pp.x, pp.y), an = max(fwidth(q.x), fwidth(q.y)); if (az.x < .20) alb *= mix(1., mix(.72, 1.09, smoothstep(-.05, -.05 - an, dd)), smoothstep(.05 + an, .05, dd)); }
        float carril = abs(abs(q.x) - medio * .47), rod = smoothstep(.46, .36, abs(carril - .82) + (r2.r - .5) * .2); alb *= 1. - .06 * rod;
        float cur = smoothstep(.45, .9, abs(vDir.z)); alb *= 1. - .12 * cur * smoothstep(medio * .42, medio * .36, abs(q.x - sign(vDir.z) * medio * .30) + (r2.g - .5) * 1.6);
        alb = mix(alb, ${BORDE[t.ficha.paisaje]} * 1.7, ${ficha.ciudad ? '.35' : '.8'} * smoothstep(medio - .42, medio - .34, abs(q.x) + (r2.g - .5) * 1.1));
        ${rayas} alb = mix(alb, vec3(.86,.85,.80), max(max(max(bl, ej), ceb), meta));
        float mojado = uMojado * mix(.12, 1., vSol.z); if (mojado > .01) { gAgua = mojado * smoothstep(.50, .55, charco(q, vRuta.z) + (r2.g - .5) * .42 + (r1.g - .5) * .3); alb *= 1. - .16 * mojado - .34 * gAgua; gRug = mix(.62, .10, gAgua) + (1. - mojado) * .25; } diffuseColor.rgb = alb;`,
      emision: LUZ_TRASERA + `if (gAgua > .01) { vec3 V = normalize(vCalima); totalEmissiveRadiance += cieloFoto(vec3(V.x, abs(V.y) + .02, V.z), 3.) * vec3(.9,.8,.72) * gAgua * (.08 + .50 * pow(1. - abs(V.y), 4.)) * (1. - uTunel); } if (uFarolas > .01) { vec3 V = -normalize(vCalima), F = normalize(vec3(vDir.x, 0., vDir.y)), D = vec3(-F.z, 0., F.x), v = vec3(dot(V, D), V.y, dot(V, F)), n = normalize(vec3(gNor.x * .35, 1., gNor.y * .35)); float k0 = floor(vRuta.y / ${entre}), g = mix(26., 420., 1. - smoothstep(.05, .75, gRug)), s = 0.;
      for (int i = 0; i < 3; i++) { float k = k0 + float(i) * sign(v.z + 1e-4) * -1.; vec3 l = vec3((mod(k, 2.) * 2. - 1.) * (vRuta.z * .5 - 1.5) - vRuta.x, 8.9, k * ${entre} - vRuta.y); float d = length(l); s += pow(max(dot(n, normalize(l / d + v)), 0.), g) * g / (d * d + 60.); }
      float re = .05 + .95 * pow(1. - max(V.y, 0.), 5.); totalEmissiveRadiance += vec3(1.,.66,.34) * s * re * 5.5 * clamp(dot(vLuz, vec3(4.)), 0., 1.) * uFarolas; }`,
    },
  });
}

// Mezcla de cuatro suelos con pesos por vértice: hierba, monte, roca (proyectada también en vertical) y grava.
// Tono de cada suelo y cuánta hierba seca aparece, por paisaje
const TINTES = {
  urbe: { h: '.62,.60,.58', b: '.9,.9,.92', r: '.8,.74,.70', g: '.62,.60,.57', seca: '1.,1.,1.' },
  pinar: { h: '1.02,1.06,.88', b: '1.02,.98,.84', r: '1.05,.92,.84', g: '.78,.67,.55', seca: '1.22,1.06,.74' },
  niebla: { h: '.95,1.18,.72', b: '.66,.70,.48', r: '1.,1.05,.92', g: '.85,.85,.75', seca: '.80,1.05,.62' },
  malpais: { h: '.92,.76,.66', b: '.95,.84,.80', r: '1.05,.88,.82', g: '.60,.49,.42', seca: '1.30,.70,.50' },
};
export function materialSuelo(T, t) {
  const C = TINTES[t.ficha.estilo ? 'urbe' : t.ficha.paisaje], u = {}; for (const [k, n] of t.ficha.estilo ? [['H', 'acera'], ['B', 'asfalto2'], ['R', 'roca'], ['G', 'hormigon']] : [['H', 'hierba'], ['B', 'bosque'], ['R', 'roca'], ['G', 'grava']]) u['t' + k] = { value: T[n].c };
  return material({ color: 0xffffff, vertexColors: true }, {
    clave: 'suelo' + (t.ficha.estilo ? 'urbe' : t.ficha.paisaje), luz: true, uniforms: u,
    parches: {
      vPars: 'attribute vec4 aPeso; varying vec4 vPeso; varying vec3 vMundo; varying vec3 vNorM;', vFin: 'vMundo = position; vNorM = normal; vPeso = aPeso;',
      fPars: 'varying vec4 vPeso; varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D tH, tB, tR, tG, uRuido;',
      albedo: `
        vec3 Nm = normalize(vNorM), an = abs(Nm); vec2 p = vMundo.xz; vec4 m1 = texture2D(uRuido, p * .0065), m2 = texture2D(uRuido, p * .047); float lej = smoothstep(25., 160., length(vCalima));
        vec4 w = vPeso; w.x += (m2.g - .5) * .5 * step(.02, w.x); w.y += (m2.r - .5) * .6 * step(.02, w.y); w = max(w, 0.);
        vec3 h = mix(texture2D(tH, p / 4.2).rgb, texture2D(tH, p / 21.).rgb, .15 + .75 * lej), b = mix(texture2D(tB, p / 4.6).rgb, texture2D(tB, p / 23.).rgb, .15 + .75 * lej), g = texture2D(tG, p / 3.1).rgb;
        vec2 ur = (an.y > max(an.x, an.z) * 1.1 ? p : an.x > an.z ? vMundo.zy : vMundo.xy) / 5.2; vec3 r = mix(texture2D(tR, ur).rgb, texture2D(tR, ur * .23).rgb, .15 + .7 * lej);
        // Manda el suelo que más pesa, con la frontera recortada: nada se funde
        vec4 al = w * 1.6 + vec4(m2.b, m2.a, m2.g, m2.r) * .22; al *= step(vec4(.015), w); float mx = max(max(al.x, al.y), max(al.z, al.w)); w = smoothstep(mx - .09, mx - .03, al); w /= w.x + w.y + w.z + w.w + 1e-4;
        vec3 seca = mix(vec3(1.), vec3(${C.seca}), smoothstep(.54, .56, m1.r));
        diffuseColor.rgb *= (h * seca * vec3(${C.h}) * w.x + b * mix(vec3(1.), seca, .5) * vec3(${C.b}) * w.y + r * vec3(${C.r}) * w.z + g * vec3(${C.g}) * w.w) * mix(.88, 1.10, smoothstep(.485, .505, m1.g)) * (1. - .22 * uMojado);`,
    },
  });
}

// Firme de los atajos: pista de tierra con rodadas o losas de cemento. Se recorta donde empieza el asfalto de la pista.
export function materialAtajo(T, t, firme) {
  const C = TINTES[t.ficha.paisaje], tierra = firme === 'tierra';
  return material({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, {
    clave: 'atajo' + firme + t.ficha.paisaje, luz: true, uniforms: { tA: { value: (tierra ? T.grava : T.hormigon).c }, tB: { value: (tierra ? T.bosque : T.asfalto2).c }, tH: { value: T.hierba.c } },
    parches: {
      vPars: 'attribute vec4 aRuta; attribute float aBorde; varying vec4 vRuta; varying float vBorde;', vFin: 'vRuta = aRuta; vBorde = aBorde;',
      fPars: 'varying vec4 vRuta; varying float vBorde; uniform sampler2D tA, tB, tH, uRuido; float gRug = .9;' + GLSL_CHARCO, emision: LUZ_TRASERA,
      albedo: `vec2 q = vRuta.xy; vec4 r1 = texture2D(uRuido, q * .017), r2 = texture2D(uRuido, q * vec2(.11,.06) + .3); float medio = vRuta.z * .5;
        if (vBorde < .12 + ${tierra ? '(r2.g - .5) * 1.1' : '0.'}) discard;
        float carril = abs(abs(q.x) - 1.05), rod = smoothstep(.46, .38, carril + (r2.r - .5) * .35);` + (tierra ? `
        vec3 a = texture2D(tA, q / 3.4).rgb * vec3(${C.g}) * 1.25, b = texture2D(tB, q / 4.4 + .2).rgb * vec3(${C.b}), h = texture2D(tH, q / 4.2).rgb * vec3(${C.h});
        vec3 alb = mix(a, b, smoothstep(.545, .565, r1.r + (r2.b - .5) * .4) * .55); float centro = smoothstep(.40, .34, abs(q.x) + (r2.g - .5) * .5) * step(.5, r1.g), orilla = smoothstep(medio - 1.05, medio - .97, abs(q.x) + (r2.r - .5) * 1.6);
        alb = mix(alb, h, max(centro * .8, orilla)); alb *= 1. - .22 * rod;` : `
        vec3 alb = mix(texture2D(tA, q / 5.).rgb * vec3(.80,.77,.72), texture2D(tB, q / 5.).rgb, smoothstep(.60,.62, r1.r) * .7);
        vec2 lo = abs(fract(q / vec2(3.4, 4.) + vec2(.5, 0.)) - .5) * vec2(3.4, 4.); alb *= 1. - .42 * smoothstep(.055, .045, min(1.7 - lo.x, 2. - lo.y)); alb *= 1. - .12 * rod;`) + `
        if (uMojado > .01) { float ch = uMojado * smoothstep(.5, .55, charco(q, vRuta.z)); alb *= 1. - .18 * uMojado - .28 * ch; gRug = mix(gRug, .15, ch); } diffuseColor.rgb = alb;`,
    },
  });
}

export function crearCalzada(t, sol, luces, mat, pista = null) {
  const mallas = [], TROZO = 98, COLS = 9, aux = {};
  for (let a = 0; a < t.n - (pista ? 1 : 0); a += TROZO) {
    const filas = Math.min(TROZO, t.n - a - (pista ? 1 : 0)) + 1, borde = pista && new Float32Array(filas * COLS), nv = filas * COLS;
    const p = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), ruta = new Float32Array(nv * 4), dir = new Float32Array(nv * 3), idx = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < COLS; c++) {
      const i = (a + f) % t.n, k = f * COLS + c, tot = t.ancho[i] / 2 + .7, d = (c / (COLS - 1) * 2 - 1) * tot, P = punto(t, i, d, pista ? .02 : 0);
      p.set(P, k * 3); if (pista) { localizar(pista, P[0], P[2], -1, aux); borde[k] = Math.abs(aux.d) - pista.ancho[aux.i] / 2; }
      const pe = Math.tan(t.peralte[i]), pd = t.pend[i], nx = -pd * t.tx[i] - pe * t.tz[i], nz = -pd * t.tz[i] + pe * t.tx[i], l = Math.hypot(nx, 1, nz);
      nor.set([nx / l, 1 / l, nz / l], k * 3); dir.set([t.tx[i], t.tz[i], t.curva[i] * 100], k * 3);
      let ho = 0; for (let j = -20; j <= 20; j += 10) ho += HOJARASCA[t.zona[libreDe(t, i + j)]] / 5;
      ruta.set([d, (a + f) * t.paso, t.ancho[i], ho], k * 4);
      if (f && c) idx.push(k - COLS - 1, k - 1, k, k - COLS - 1, k, k - COLS);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(nor, 3)); g.setAttribute('aRuta', new BufferAttribute(ruta, 4)); g.setAttribute('aDir', new BufferAttribute(dir, 3));
    g.setAttribute('aSol', new BufferAttribute(sol.hornear(p, nor), 4, true)); g.setAttribute('aLuz', new BufferAttribute(luces.hornear(p, nor), 3, true)); if (pista) g.setAttribute('aBorde', new BufferAttribute(borde, 1));
    g.setIndex(orientar(idx, p)); g.computeBoundingSphere();
    const m = new Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; mallas.push(m);
  }
  return mallas;
}
// Asegura que los triángulos de un suelo miren hacia arriba
export function orientar(idx, p) {
  for (let k = 0; k < idx.length; k += 3) {
    const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3];
    const ny = (p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]);
    if (ny < 0) { const q = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = q; }
  }
  return idx;
}


// Pesos de hierba, monte, roca y grava, y tinte general, según la zona y la pendiente
export const pesos = (zona, info, x, z, h, pe, e, w, c) => {
  const n = ruido(x / 34, z / 34), m = ruido(x / 9 + 9, z / 9), lava = zona === 'lava', monte = lava || info.roca > .25 || zona === 'montana' || zona === 'tunel';
  const roca = Math.min(1, suave(.42, .85, pe) + (monte ? suave(.70, .82, n) * .7 : 0)), playa = suave(3.2, 1.2, h), arcen = suave(2.3, .5, e + (m - .5) * 1.4);
  if (lava) { w[0] = .75 * suave(.52, .74, n); w[1] = 1.05 - .5 * suave(.55, .75, n); w[3] = .25 * suave(.6, .8, m); }
  else if (monte) { w[0] = .22 + .4 * m; w[1] = .95 + .3 * n; w[3] = .02; }
  else if (zona === 'costa') { w[0] = .55 * (.4 + n); w[1] = .15; w[3] = .30 + .35 * m; }
  else { w[0] = .8 + .3 * m; w[1] = .1; w[3] = .06; }
  w[2] = roca * 1.3; for (const k of [0, 1]) w[k] *= (1 - roca) * (1 - playa * .95) * (1 - arcen * .75); w[3] = Math.max(w[3] * (1 - roca), playa, arcen * .9);
  const g = .86 + .28 * n, seco = zona === 'costa' ? 1 : .25; c[0] = g * (1 + .10 * seco); c[1] = g; c[2] = g * (1 - .16 * seco);
};

// Primero calcula alturas (sirven para plantar); `construir` crea las mallas cuando ya se conocen las sombras.
export function prepararSuelo(t, relieve) {
  const info = {}, w = [0, 0, 0, 0], c = [0, 0, 0], E = [.0, .5, 1.4, 2.6, 4.2, 6.2, 8.6, 11.5, 15, 19.5, 26], NE = E.length;
  // Dos franjas de tierra por vía. Cada una se hunde al acercarse más a otra vía que a la suya, para no taparla
  const vias = [t, ...t.atajos].map(v => {
    const F = Math.ceil(v.n / 2), TAL = {};
    for (const lado of [-1, 1]) {
      const P = new Float32Array(F * NE * 3), W = new Float32Array(F * NE * 4), C = new Float32Array(F * NE * 3);
      for (let f = 0; f < F; f++) for (let k = 0; k < NE; k++) {
        const i = v.abierta ? Math.min(v.n - 1, f * 2) : f * 2 % v.n, q = punto(v, i, lado * (v.ancho[i] / 2 + .55 + E[k])), p = f * NE + k, h = relieve.altura(q[0], q[2], info); let y = q[1] - .06;
        if (k > 0) y = h; const otra = v === t ? info.eb : info.e, propia = E[k] + .55;
        if (k === NE - 1) y -= 1.8; if (k === 1 && otra > propia) y = Math.min(y, q[1] - .05); if (otra < propia) y -= Math.min(4, .06 + (propia - otra) * .9);
        P.set([q[0], y, q[2]], p * 3); const pe = k ? Math.abs(y - P[p * 3 - 2]) / (E[k] - E[k - 1]) : 0, roca = info.roca; if (!k) info.roca = 0;
        pesos(zonaEn(v, i), info, q[0], q[2], y, otra < propia ? 0 : pe, Math.min(E[k], Math.max(0, otra)), w, c); info.roca = roca; W.set(w, p * 4); C.set(c, p * 3);
      }
      TAL[lado] = { P, W, C };
    }
    return { v, F, TAL };
  });
  const { X0, X1, Z0, Z1 } = relieve.caja, P = 11, nx = Math.round((X1 - X0) / P), nz = Math.round((Z1 - Z0) / P), N = (nx + 1) * (nz + 1);
  const H = new Float32Array(N), HV = new Float32Array(N), zonas = [], ES = new Float32Array(N), hueco = new Uint8Array(N), RO = new Float32Array(N);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = X0 + i * P, z = Z0 + j * P, k = j * (nx + 1) + i, h = relieve.altura(x, z, info), zona = info.zona;
    if (info.cerca && info.cerca.dist < 24) hueco[k] = zona === 'tunel' ? 2 : 1;
    HV[k] = h; ES[k] = Math.min(info.e, Math.max(0, info.eb)); RO[k] = info.roca; zonas[k] = zona; H[k] = zona && zona !== 'puente' && zona !== 'tunel' ? h - 2.8 * (1 - suave(17, 29, Math.min(info.e, info.eb))) : info.eb < 29 ? h - 2.8 * (1 - suave(17, 29, info.eb)) : h;
  }
  // Altura rápida: la misma superficie que se dibuja
  function altura(x, z) {
    const q = relieve.cercano(x, z, 48);
    const b = t.junto(x, z, 24);
    if (q || b) {
      let e = q ? q.dist - t.ancho[q.i] / 2 - .55 : 99, zo = q?.zona, i = q?.i, d = q?.d, V = vias[0]; if (b && b.e - .55 < e) { e = b.e - .55; zo = zonaEn(b.a, b.i); i = b.i; d = b.d; V = vias[1 + b.a.indice]; if (zo === 'puente' || zo === 'tunel') zo = 'montana'; }
      if (e < 24 && zo !== 'puente' && zo !== 'tunel') { const T = V.TAL[d < 0 ? -1 : 1].P, f = Math.floor(i / 2) % V.F, g = Math.max(0, e); let k = 0; while (k < NE - 2 && E[k + 1] < g) k++; const a = (g - E[k]) / (E[k + 1] - E[k]), v = (f * NE + k) * 3 + 1; return T[v] + (T[v + 3] - T[v]) * a; }
    }
    const gx = Math.max(0, Math.min(nx - 1.001, (x - X0) / P)), gz = Math.max(0, Math.min(nz - 1.001, (z - Z0) / P)), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * (nx + 1) + i;
    return u > v ? H[k] + (H[k + 1] - H[k]) * u + (H[k + nx + 2] - H[k + 1]) * v : H[k] + (H[k + nx + 1] - H[k]) * v + (H[k + nx + 2] - H[k + nx + 1]) * u;
  }
  function construir(sol, luces, mat) {
    const mallas = [], TROZO = 49;
    const malla = (p, wv, cv, idx, arboles) => {
      const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(cv), 3)); g.setAttribute('aPeso', new BufferAttribute(new Float32Array(wv), 4)); g.setIndex(orientar(idx, p)); g.computeVertexNormals(); g.computeBoundingSphere();
      const n = g.attributes.normal.array; g.setAttribute('aSol', new BufferAttribute(sol.hornear(p, n, { arboles }), 4, true)); g.setAttribute('aLuz', new BufferAttribute(luces.hornear(p, n), 3, true));
      const m = new Mesh(g, mat); m.matrixAutoUpdate = false; m.receiveShadow = true; mallas.push(m);
    };
    for (const { v: via, F, TAL } of vias) for (const lado of [-1, 1]) for (let a = 0; a < F; a += TROZO) {
      const T = TAL[lado], p = [], wv = [], cv = [], idx = [], filas = Math.min(TROZO, F - a) + (via.abierta && a + TROZO >= F ? 0 : 1);
      for (let f = 0; f < filas; f++) for (let k = 0; k < NE; k++) {
        const v = ((a + f) % F) * NE + k; p.push(T.P[v * 3], T.P[v * 3 + 1], T.P[v * 3 + 2]); wv.push(T.W[v * 4], T.W[v * 4 + 1], T.W[v * 4 + 2], T.W[v * 4 + 3]); cv.push(T.C[v * 3], T.C[v * 3 + 1], T.C[v * 3 + 2]);
        if (f && k) { const i = via.abierta ? (a + f) * 2 : (a + f) * 2 % via.n; if (via.abierta || ![zonaEn(via, i), zonaEn(via, i - 2)].some(z => z === 'puente' || z === 'tunel')) { const q = f * NE + k; idx.push(q - NE - 1, q - 1, q, q - NE - 1, q, q - NE); } }
      }
      if (idx.length) malla(p, wv, cv, idx, true);
    }
    const TX = 31, TZ = 29;
    for (let bj = 0; bj < nz; bj += TZ) for (let bi = 0; bi < nx; bi += TX) {
      const p = [], wv = [], cv = [], idx = [], an = Math.min(TX, nx - bi) + 1, alto = Math.min(TZ, nz - bj) + 1;
      for (let j = 0; j < alto; j++) for (let i = 0; i < an; i++) {
        const gi = bi + i, gj = bj + j, k = gj * (nx + 1) + gi, x = X0 + gi * P, z = Z0 + gj * P; p.push(x, H[k], z);
        const pe = Math.hypot(HV[Math.min(N - 1, k + (gi < nx ? 1 : -1))] - HV[k], HV[k + (gj < nz ? nx + 1 : -nx - 1)] - HV[k]) / P; info.roca = RO[k]; pesos(zonas[k], info, x, z, HV[k], pe, ES[k], w, c); wv.push(...w); cv.push(...c);
        if (i && j) {
          const kk = [k - nx - 2, k - 1, k, k - nx - 1], v = j * an + i, vv = [v - an - 1, v - 1, v, v - an];
          for (const [a, b, q] of [[0, 1, 2], [0, 2, 3]]) { const g = [kk[a], kk[b], kk[q]]; if (g.every(u => H[u] < -5)) continue; const hs = g.map(u => hueco[u]); if (hs.includes(2) && hs.includes(1)) continue; idx.push(vv[a], vv[b], vv[q]); }
        }
      }
      if (idx.length) malla(p, wv, cv, idx, true);
    }
    return mallas;
  }
  return { altura, construir, caja: relieve.caja };
}

// Extruye un perfil [[separación, altura], ...] a lo largo del borde, entre los índices a y b.
export function extruir(malla, t, a, b, lado, perfil, col, { paso = 3, emi = null, base = 0 } = {}) {
  let dist = 0;
  for (let q = 0; q < perfil.length - 1; q++) {
    const [e0, h0] = perfil[q], [e1, h1] = perfil[q + 1], de = e1 - e0, dh = h1 - h0, l = Math.hypot(de, dh) || 1, v0 = dist, v1 = dist += l;
    // normal del perfil: mira hacia la calzada (e decreciente) cuando sube
    const nE = -dh / l, nH = de / l;
    let prev = -1;
    for (let i = a; ; i = Math.min(b, i + paso)) {
      const k = libreDe(t, i), w = t.ancho[k] / 2 + base;
      const P0 = punto(t, i, lado * (w + e0), h0), P1 = punto(t, i, lado * (w + e1), h1);
      const nx = -t.tz[k] * lado * nE, nz = t.tx[k] * lado * nE;
      const c = typeof col === 'function' ? col(i, q) : col, m = typeof emi === 'function' ? emi(i, q) : emi;
      const v = malla.vertice(...P0, nx, nH, nz, i * t.paso, v0, c, m); malla.vertice(...P1, nx, nH, nz, i * t.paso, v1, c, m);
      if (prev >= 0) lado > 0 ? malla.k.push(prev, prev + 1, v + 1, prev, v + 1, v) : malla.k.push(prev, v, v + 1, prev, v + 1, prev + 1);
      prev = v;
      if (i >= b) break;
    }
  }
}
