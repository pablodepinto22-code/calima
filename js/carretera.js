// Calzada, taludes, barreras, túnel y puente.
import { BufferAttribute, BufferGeometry, Mesh } from './three.min.js';
import { material } from './materiales.js';
import { Malla } from './malla.js';
import { ruido, suave } from './ruido.js';
import { ZONAS } from './trazado.js';

const HUMEDAD = [.8, .66, .4, .3, .06, .55]; // por zona
export const zonaEn = (t, i) => ZONAS[t.zona[((i % t.n) + t.n) % t.n]];

const punto = (t, i, d, h = 0) => {
  const k = ((i % t.n) + t.n) % t.n;
  return [t.x[k] - t.tz[k] * d, t.y[k] - d * Math.tan(t.peralte[k]) + h, t.z[k] + t.tx[k] * d];
};
export { punto };

export function materialCalzada(texRuido, { brillo = true } = {}) {
  return material({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 1 }, {
    clave: 'calzada' + brillo, farolas: brillo ? 'brillo' : false, uniforms: { uRuido: { value: texRuido } },
    parches: {
      vPars: 'attribute vec4 aRuta; varying vec4 vRuta;', vFin: 'vRuta = aRuta;',
      fPars: `varying vec4 vRuta; uniform sampler2D uRuido; float gCharco; float gMojado; vec2 gRelieve;
        float linea(float x, float medio){ float a = fwidth(x); return 1. - smoothstep(medio - a, medio + a, abs(x)); }`,
      albedo: `
        vec2 q = vRuta.xy; float medio = vRuta.z * .5, hum = vRuta.w;
        vec4 r1 = texture2D(uRuido, q * .021), r2 = texture2D(uRuido, q * .11 + .3), r3 = texture2D(uRuido, q * .73);
        float lejos = smoothstep(18., 90., -(-vViewPosition.z) * -1.);
        float grano = mix(r3.b, .5, lejos);
        vec3 alb = vec3(.052,.050,.053) * (.62 + .55 * r2.g + .35 * grano);
        alb *= 1. - .30 * smoothstep(.55,.75, r1.r);
        // rodadas y parches
        float carril = abs(abs(q.x) - medio * .47);
        alb *= .84 + .16 * smoothstep(.2, 1.5, abs(carril - .85));
        float parche = step(.62, texture2D(uRuido, floor(q * vec2(.28,.05)) * .137 + .05).r);
        alb *= 1. - .22 * parche;
        float grieta = (1. - smoothstep(.10,.30, texture2D(uRuido, q * .045 + .6).a)) * (1. - lejos);
        alb *= 1. - .55 * grieta;
        // charcos
        float nCh = texture2D(uRuido, q * vec2(.030,.0125)).r * .62 + r2.r * .38;
        gCharco = smoothstep(.0,.055, nCh - (.80 - hum * .33)) * (1. - .8 * smoothstep(medio - 1., medio, abs(q.x)));
        gMojado = clamp(hum * .8 + gCharco, 0., 1.);
        alb *= mix(1., .50, gMojado);
        // pintura
        float gasto = smoothstep(.22,.55, r2.g * .6 + r3.g * .5) * (1. - gCharco * .55);
        float borde = linea(abs(q.x) - (medio - .62), .085);
        float eje = linea(q.x, .075) * smoothstep(.5,.5 + fwidth(q.y) * .12 + .002, abs(fract(q.y / 12.) - .5) * 2.);
        float meta = (abs(q.y - 60.) < 1.6 && abs(q.x) < medio - .8) ? step(.5, fract((floor(q.x / .8) + floor((q.y - 60.) / .8)) * .5)) : 0.;
        float pintura = max(max(borde, eje) * gasto, meta * .9);
        alb = mix(alb, vec3(.62,.58,.52), pintura);
        diffuseColor.rgb = alb;
        gRelieve = (vec2(texture2D(uRuido, q * .73 + vec2(.004,0.)).g, texture2D(uRuido, q * .73 + vec2(0.,.004)).g) - r3.g) * (1. - lejos)
                 + (vec2(texture2D(uRuido, q * .11 + vec2(.304,.3)).g, texture2D(uRuido, q * .11 + vec2(.3,.304)).g) - r2.g) * .5;`,
      rugosidad: `roughnessFactor = mix(mix(.86, .42, gMojado * .9), .045, gCharco); roughnessFactor = mix(roughnessFactor, .5, pintura * .6);`,
      normal: `{
        float am = mix(3.2, .10, gCharco) * mix(1., .55, gMojado);
        normal = normalize(normal + (viewMatrix * vec4(gRelieve.x * am, 0., gRelieve.y * am, 0.)).xyz);
      }`,
      // El canal alfa lleva la reflectividad para los reflejos en pantalla.
      fin: `gl_FragColor.a = 1. - clamp(gMojado * .42 + gCharco * .58, 0., 1.) * (1. - pintura * .4);`,
    },
  });
}

export function materialRoca(texRuido) {
  return material({ color: 0xffffff, vertexColors: true, roughness: .95, metalness: 0 }, {
    clave: 'roca', uniforms: { uRuido: { value: texRuido } },
    parches: {
      vPars: 'varying vec3 vMundo; varying vec3 vNorM;', vFin: 'vMundo = (modelMatrix * vec4(position,1.)).xyz; vNorM = normal;',
      fPars: 'varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D uRuido; vec3 gRoca;',
      albedo: `
        vec3 pn = abs(normalize(vNorM)); pn = pow(pn, vec3(3.)); pn /= pn.x + pn.y + pn.z;
        #define TRI(e) (texture2D(uRuido, vMundo.zy * e) * pn.x + texture2D(uRuido, vMundo.xz * e) * pn.y + texture2D(uRuido, vMundo.xy * e) * pn.z)
        vec4 a1 = TRI(.043), a2 = TRI(.21);
        float estrato = texture2D(uRuido, vec2(vMundo.y * .055 + a1.r * .12, .37)).r;
        diffuseColor.rgb *= .45 + .75 * a1.g + .55 * a2.r;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.9,.95,.62), smoothstep(.52,.68, estrato) * (1. - pn.y) * .8);
        diffuseColor.rgb *= 1. - .6 * (1. - smoothstep(.06,.4, a1.a)) * (1. - pn.y * .5);
        gRoca = vec3(a1.g - .5, a2.g - .5, a2.r - .5) * vec3(1.5,1.,1.3);`,
      normal: 'normal = normalize(normal + (viewMatrix * vec4(gRoca, 0.)).xyz * .85);',
    },
  });
}

export function crearCalzada(t, luces, mat) {
  const mallas = [], TROZO = 98, COLS = 9;
  for (let a = 0; a < t.n; a += TROZO) {
    const filas = Math.min(TROZO, t.n - a) + 1, nv = filas * COLS;
    const p = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), ruta = new Float32Array(nv * 4), idx = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < COLS; c++) {
      const i = (a + f) % t.n, k = f * COLS + c, tot = t.ancho[i] / 2 + .7, d = (c / (COLS - 1) * 2 - 1) * tot;
      const [x, y, z] = punto(t, i, d), pe = Math.tan(t.peralte[i]), pd = t.pend[i];
      p.set([x, y, z], k * 3);
      // normal = -pendiente a lo largo y hacia el lado
      const nx = -pd * t.tx[i] - pe * t.tz[i], nz = -pd * t.tz[i] + pe * t.tx[i], l = Math.hypot(nx, 1, nz);
      nor.set([nx / l, 1 / l, nz / l], k * 3);
      let hum = 0, w = 0;
      for (let j = -40; j <= 40; j += 10) { hum += HUMEDAD[t.zona[(i + j + t.n) % t.n]]; w++; }
      ruta.set([d, (a + f) * t.paso, t.ancho[i], hum / w], k * 4);
      if (f && c) idx.push(k - COLS - 1, k - 1, k, k - COLS - 1, k, k - COLS);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('aRuta', new BufferAttribute(ruta, 4));
    g.setAttribute('aLuz', new BufferAttribute(luces.hornear(p, nor), 3)); g.setAttribute('aEmi', new BufferAttribute(new Float32Array(nv * 3), 3));
    g.setIndex(orientar(idx, p)); g.computeBoundingSphere();
    const m = new Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false;
    mallas.push(m);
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

const colorSuelo = (zona, info, x, z, h, pendiente, salida) => {
  const n = ruido(x / 45, z / 45), m = ruido(x / 11 + 9, z / 11);
  let c;
  if (info.roca > .25) c = pendiente > .55 ? [.115, .085, .080] : [.105 + n * .06, .070 + n * .022, .060];
  else if (zona === 'costa') c = [.20 + m * .05, .155 + m * .03, .125];
  else c = [.135, .125, .12];
  const s = suave(3, .5, h);
  salida[0] = c[0] * (1 - s) + .17 * s; salida[1] = c[1] * (1 - s) + .13 * s; salida[2] = c[2] * (1 - s) + .105 * s;
};

export function crearSuelo(t, relieve, luces, mat) {
  const mallas = [], info = {}, col = [0, 0, 0];
  // Taludes pegados a la calzada, con más detalle que el relieve general
  const E = [.0, .5, 1.4, 2.6, 4.2, 6.2, 8.6, 11.5, 15, 19.5, 26], TROZO = 98;
  for (const lado of [-1, 1]) for (let a = 0; a < t.n; a += TROZO) {
    const p = [], n = [], c = [], idx = [], filas = Math.min(TROZO, t.n - a) / 2 + 1;
    for (let f = 0; f < filas; f++) for (let k = 0; k < E.length; k++) {
      const i = (a + f * 2) % t.n, d = lado * (t.ancho[i] / 2 + .55 + E[k]), q = punto(t, i, d);
      let y = q[1] - .06;
      if (k > 0) y = relieve.altura(q[0], q[2], info); else info.roca = 0;
      if (k === E.length - 1) y -= 1.8;
      if (k === 1) y = Math.min(y, q[1] - .05);
      p.push(q[0], y, q[2]);
      const pe = k ? Math.abs(y - p[p.length - 5]) / (E[k] - E[k - 1]) : 0;
      colorSuelo(zonaEn(t, i), info, q[0], q[2], y, pe, col); c.push(...col);
      if (f && k) {
        const z0 = zonaEn(t, i), z1 = zonaEn(t, i - 2);
        if (![z0, z1].some(z => z === 'puente' || z === 'tunel')) {
          const v = f * E.length + k;
          idx.push(v - E.length - 1, v - 1, v, v - E.length - 1, v, v - E.length);
        }
      }
    }
    if (idx.length) mallas.push(mallaSuelo(p, c, orientar(idx, p), luces, mat));
  }
  // Relieve general
  const X0 = -1420, X1 = 1300, Z0 = -1420, Z1 = 460, P = 11, nx = Math.round((X1 - X0) / P), nz = Math.round((Z1 - Z0) / P);
  const H = new Float32Array((nx + 1) * (nz + 1)), C = new Float32Array(H.length * 3), hueco = new Uint8Array(H.length);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = X0 + i * P, z = Z0 + j * P, k = j * (nx + 1) + i;
    let h = relieve.altura(x, z, info);
    const zona = info.zona;
    if (info.cerca && info.cerca.dist < 24) hueco[k] = zona === 'tunel' ? 2 : 1;
    if (zona && zona !== 'puente' && zona !== 'tunel') h -= 2.8 * (1 - suave(17, 29, info.e));
    H[k] = h;
    const pe = Math.abs(relieve.altura(x + 5, z) - relieve.altura(x, z)) / 5;
    colorSuelo(zona, info, x, z, h, pe, col); C.set(col, k * 3);
  }
  const TX = 31, TZ = 29;
  for (let bj = 0; bj < nz; bj += TZ) for (let bi = 0; bi < nx; bi += TX) {
    const p = [], c = [], idx = [], w = Math.min(TX, nx - bi) + 1, alto = Math.min(TZ, nz - bj) + 1;
    for (let j = 0; j < alto; j++) for (let i = 0; i < w; i++) {
      const k = (bj + j) * (nx + 1) + bi + i;
      p.push(X0 + (bi + i) * P, H[k], Z0 + (bj + j) * P); c.push(C[k * 3], C[k * 3 + 1], C[k * 3 + 2]);
      if (i && j) {
        const kk = [k - nx - 2, k - 1, k, k - nx - 1], v = j * w + i, vv = [v - w - 1, v - 1, v, v - w];
        for (const [a, b, q] of [[0, 1, 2], [0, 2, 3]]) {
          const g = [kk[a], kk[b], kk[q]];
          if (g.every(u => H[u] < -5)) continue;
          // Boca del túnel: se abre el terreno y lo tapa el frontal de hormigón
          const hs = g.map(u => hueco[u]);
          if (hs.includes(2) && hs.includes(1)) continue;
          idx.push(vv[a], vv[b], vv[q]);
        }
      }
    }
    if (idx.length) mallas.push(mallaSuelo(p, c, orientar(idx, p), luces, mat));
  }
  return mallas;
}

function mallaSuelo(p, c, idx, luces, mat) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  g.setAttribute('aLuz', new BufferAttribute(luces.hornear(p, g.attributes.normal.array), 3));
  g.setAttribute('aEmi', new BufferAttribute(new Float32Array(p.length), 3));
  const m = new Mesh(g, mat); m.matrixAutoUpdate = false; m.receiveShadow = true;
  return m;
}

// Extruye un perfil [[separación, altura], ...] a lo largo del borde, entre los índices a y b.
export function extruir(malla, t, a, b, lado, perfil, col, { paso = 3, emi = null, base = 0 } = {}) {
  for (let q = 0; q < perfil.length - 1; q++) {
    const [e0, h0] = perfil[q], [e1, h1] = perfil[q + 1], de = e1 - e0, dh = h1 - h0, l = Math.hypot(de, dh) || 1;
    // normal del perfil: mira hacia la calzada (e decreciente) cuando sube
    const nE = -dh / l, nH = de / l;
    let prev = -1;
    for (let i = a; ; i = Math.min(b, i + paso)) {
      const k = ((i % t.n) + t.n) % t.n, w = t.ancho[k] / 2 + base;
      const P0 = punto(t, i, lado * (w + e0), h0), P1 = punto(t, i, lado * (w + e1), h1);
      const nx = -t.tz[k] * lado * nE, nz = t.tx[k] * lado * nE;
      const c = typeof col === 'function' ? col(i, q) : col, m = typeof emi === 'function' ? emi(i, q) : emi;
      const v = malla.vertice(...P0, nx, nH, nz, i * t.paso / 4, q, c, m); malla.vertice(...P1, nx, nH, nz, i * t.paso / 4, q + 1, c, m);
      if (prev >= 0) lado > 0 ? malla.k.push(prev, prev + 1, v + 1, prev, v + 1, v) : malla.k.push(prev, v, v + 1, prev, v + 1, prev + 1);
      prev = v;
      if (i >= b) break;
    }
  }
}
