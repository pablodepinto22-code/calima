// Árboles, matas y hierba de cada paisaje. De lejos cada árbol es una lámina fotografiada desde ocho lados; de cerca, una malla.
import { BufferAttribute, DataTexture, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, ShaderMaterial, Sphere, Vector3, DynamicDrawUsage, FrontSide, NearestFilter, RedFormat } from './three.min.js';
import { GLSL_PBR, PBR } from './pbr.js';
import { material, SOL, uniformes } from './materiales.js';
import { ENTERA } from './copas.js';
import { indiceDe } from './trazado.js';
import { aGeometria, pieza } from './recursos.js';
import { azar, ruido } from './ruido.js';
import { FILAS, SILUETAS, VISTAS } from './siluetas.js';
import { punto, zonaEn } from './carretera.js';
import { hipo } from './hipo.js';

// Con la luz en negativo, el árbol está en flor: así el dato no ocupa sitio aparte
const LUZ = 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.68,.38) * max(vLu, -vLu - 1.) * 1.3;';
const EN_FLOR = 'if (vLu < -.5) { float hf0 = smoothstep(-.004, .012, diffuseColor.g - diffuseColor.r * .92) * smoothstep(.64, .52, diffuseColor.b / (diffuseColor.g + 1e-4)) /* la corteza gris no florece */, lf = dot(diffuseColor.rgb, vec3(.30, .60, .10)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.50, .13, .20), vec3(1.02, .66, .72), smoothstep(.02, .16, lf)) * (.62 + 2.1 * lf), hf0); }';
// Follaje realista: verde menos amarillo, cada árbol con su tono y, visto de canto, la lámina de hojas se deshace en vez de salir como un brochazo
const VERDE = 'diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.30, .60, .10))) * vec3(.92, 1.04, .80), diffuseColor.rgb, .70);', CANTO = '{ vec3 gn = cross(dFdx(vCalima), dFdy(vCalima)); diffuseColor.a *= smoothstep(.10, .42, abs(dot(normalize(gn + 1e-9), normalize(vCalima)))); }';
// Hojas de su tamaño: cada lámina repite su recuadro de la hoja de ramas casi dos veces, y una de cada dos va en espejo para que no se note
const HOJAS = k => 'vec2 cq = vMapUv * 4., cl = floor(cq), hf = (cq - cl) * ' + k.toFixed(2) + ' + fract(cl.x * .37 + vLu) * .3, hi = floor(hf); hf -= hi; if (mod(hi.x + hi.y, 2.) > .5) hf.x = 1. - hf.x; vec2 dx = dFdx(vMapUv), dy = dFdy(vMapUv); diffuseColor = textureLod(map, (cl + clamp(hf, .012, .988)) * .25, max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)) + 1e-12) + log2(float(textureSize(map, 0).x)))); { vec2 fq = cq - cl - .5; diffuseColor.a = diffuseColor.a * 1.12 - 1.9 * max(0., dot(fq, fq) - .12); }'; // las esquinas se quitan: la lámina deja de verse cuadrada
// Contraste entre hojas al sol y huecos; y en la lámina de lejos, el borde se muerde con ruido fino: silueta de hojas y no de mancha
const HUECOS = '{ float lu = dot(diffuseColor.rgb, vec3(.30, .60, .10)); diffuseColor.rgb *= .42 + 1.05 * smoothstep(.015, .17, lu); }';
// El contorno de cada árbol en cada vista: la lámina se recorta a él y no se calcula el aire que rodea a la copa
const contornos = {}; function contorno(paisaje) { if (!contornos[paisaje]) { const b = atob(SILUETAS[paisaje]), d = Uint8Array.from(b, c => c.charCodeAt(0)), t = contornos[paisaje] = new DataTexture(d, FILAS * 2, d.length / FILAS / 2, RedFormat); t.minFilter = t.magFilter = NearestFilter; t.unpackAlignment = 1; t.needsUpdate = true; } return contornos[paisaje]; }
const NS = 22, RUIDO_PANTALLA = 'float tramado(vec2 p){ return fract(52.9829189 * fract(dot(p + uFase, vec2(.06711056,.00583715)))); }';

// Cada paisaje trae cinco especies: dos altas (0, 1), dos medianas (2, 3) y un arbusto (4).
// veces: plantas por cada 4 m de orilla y zona. lejos: árboles de las laderas. especie: reparto. matas: por metro y zona. dibujo: qué mata sale.
const PLANTAS = {
  pinar: {
    veces: { montana: 3.4, tunel: 1, ciudad: .35, costa: .5, lava: .5 }, lejos: 11000, tinte: ['1.20,1.32,1.02', '1.20,1.32,1.02', '1.12,1.16,1.', '.98,1.02,.86', '1.05,1.05,.92'], talla: [1, 1, 1, 1, 1.05],
    especie: (z, n, q) => z === 'costa' ? (q < .82 ? 4 : 3) : z === 'ciudad' || z === 'puerto' ? (q < .55 ? 2 : q < .8 ? 3 : 4) : n > .60 ? (q < .45 ? 2 : q < .75 ? 3 : 0) : q < .56 ? 0 : q < .90 ? 1 : q < .95 ? 2 : 4,
    matas: { montana: 13, costa: 7, ciudad: 2, lava: 3 }, dibujo: (z, m, q) => z === 'costa' ? (q < .72 ? 2 : q < .85 ? 5 : 7) : m > .56 ? (q < .42 ? 3 : q < .62 ? 6 : q < .8 ? 5 : 0) : (q < .45 ? 0 : q < .80 ? 1 : q < .90 ? 2 : q < .95 ? 7 : 6), mata: '1.45,1.36,1.05',
  },
  niebla: {
    veces: { montana: 4.4, tunel: 1, ciudad: .6, costa: .8, lava: 1 }, lejos: 9000, tinte: ['.92,1.05,.92', '.92,1.05,.92', '.92,1.0,.82', '1.,1.12,.92', '1.,1.12,.85'], talla: [1, 1, 1.15, 1.35, 1],
    especie: (z, n, q) => n > .50 ? (q < .50 ? 2 : q < .80 ? 3 : q < .9 ? 4 : 1) : q < .38 ? 0 : q < .66 ? 1 : q < .84 ? 2 : q < .93 ? 3 : 4,
    matas: { montana: 17, ciudad: 5, puente: 0 }, dibujo: (z, m, q) => m > .46 ? (q < .72 ? 3 : q < .86 ? 4 : q < .94 ? 5 : 0) : (q < .40 ? 0 : q < .62 ? 3 : q < .82 ? 1 : 5), mata: '1.05,1.32,.92',
  },
  malpais: {
    veces: { montana: .34, tunel: .2, ciudad: .30, costa: .30, lava: .24 }, lejos: 900, tinte: ['1.1,1.1,1.05', '1.1,1.1,1.05', '1.05,1.05,.9', '1.25,1.12,.88', '1.15,1.18,1.02'], talla: [1, 1, .9, .9, 1],
    especie: (z, n, q) => q < .14 ? 0 : q < .24 ? 1 : q < .32 ? 2 : q < .55 ? 3 : 4,
    matas: { montana: 1.4, costa: 3, ciudad: 1.2, lava: .9 }, dibujo: (z, m, q) => q < .62 ? 2 : q < .9 ? 5 : 7, mata: '1.65,1.36,1.0',
  },
};

export function plantar(t, suelo, relieve, cabe, { densidad = 1, orilla = [], especies = null } = {}) {
  const K = PLANTAS[t.ficha.paisaje], r = azar(2024), arboles = [], celdas = new Map(), info = {};
  const libre = (x, z, d) => { const a = Math.floor(x / 6), b = Math.floor(z / 6); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const q of celdas.get(i * 4096 + j) || []) if (hipo(q.x - x, q.z - z) < d) return false; return true; };
  const poner = (sp, x, z, i, esc) => { const y = suelo.altura(x, z); if (y < 1.6) return false; const a = { sp, x, y: y - .15, z, s: esc * K.talla[sp], rot: r() * 6.283, tinte: .82 + r() * .36, sec: Math.floor(i / t.n * NS) }; arboles.push(a); const k = Math.floor(x / 6) * 4096 + Math.floor(z / 6); if (celdas.has(k)) celdas.get(k).push(a); else celdas.set(k, [a]); return true; };
  // Los que se pueden tumbar van primero, y el resto les deja sitio
  for (const o of orilla) { o.fuera = !cabe(o.x, o.z, .8, .4); if (o.fuera) continue; const e = especies[o.sp], a = { sp: o.sp, x: o.x, y: suelo.altura(o.x, o.z) - .15, z: o.z, s: Math.min(8.2 / e.alto, 2.5 / e.medio, 1.5) * o.talla, rot: o.rot, tinte: o.tinte, sec: Math.floor(indiceDe(t, o.s) / t.n * NS), cae: true }; arboles.push(a); const k = Math.floor(a.x / 6) * 4096 + Math.floor(a.z / 6); if (celdas.has(k)) celdas.get(k).push(a); else celdas.set(k, [a]); }
  for (let i = 0; i < t.n; i += 2) for (const lado of [-1, 1]) {
    const z = zonaEn(t, i); if (z === 'puente' || z === 'puerto') continue;
    const veces = K.veces[z] || 0;
    for (let k = 0; k < veces * densidad; k++) {
      if (veces < 1 && r() > veces) continue;
      const cerca = r() < .55, e = cerca ? 2.7 + r() ** 1.5 * 16 : 16 + r() ** 1.5 * 150, d = z === 'tunel' ? lado * (14 + r() * 90) : lado * (t.ancho[i] / 2 + e), P = punto(t, i, d), n = ruido(P[0] / 70 + 3, P[2] / 70);
      let sp = K.especie(z, n, r()); if (sp !== 4 && e < 3.6 && z !== 'tunel') sp = 4; const med = sp === 4 ? 2.1 : sp < 2 ? 3.4 : 4.4;
      if (!libre(P[0], P[2], med) || !cabe(P[0], P[2], sp === 4 ? .4 : 1.0, z === 'tunel' ? 0 : 2.2)) continue;
      const c = relieve.cercano(P[0], P[2], 40); if (c && c.zona === 'tunel' && c.dist < 9) { /* encima del túnel: vale */ } else if (c && c.dist < t.ancho[c.i] / 2 + 2.2) continue;
      // En pared de roca solo se agarran matas
      const y = suelo.altura(P[0], P[2]), pe = Math.max(Math.abs(suelo.altura(P[0] + 2, P[2]) - y), Math.abs(suelo.altura(P[0], P[2] + 2) - y)) / 2; if (pe > .95 && r() < .8) continue; if (pe > .8) sp = 4;
      poner(sp, P[0], P[2], i, (sp === 4 ? .55 + r() * .75 : .72 + r() * .5) * (z === 'costa' ? .75 : 1));
    }
  }
  // Matas asomadas a los muros de las bocas de los túneles
  { const q = azar(77); for (const { i, dir } of relieve.bocas) for (let k = 0; k < 46 * densidad; k++) { const d = (q() < .5 ? -1 : 1) * q() * 34, s = 2.5 + q() ** 1.6 * 22, P = punto(t, i - dir * Math.round(s / t.paso), d); if (libre(P[0], P[2], 2.2)) poner(4, P[0], P[2], ((i % t.n) + t.n) % t.n, .5 + q() * .8); } }
  // Monte lejano: cubre las laderas
  const C = suelo.caja;
  for (let k = 0; k < (t.ficha.lejos ?? K.lejos) * densidad; k++) {
    const x = C.X0 + 250 + r() * (C.X1 - C.X0 - 500), z = C.Z0 + 250 + r() * (C.Z1 - C.Z0 - 400), n = ruido(x / 150, z / 150); if (n < .36) continue;
    const y = suelo.altura(x, z); if (y < 9 || !libre(x, z, 4) || !cabe(x, z, 1, 10)) continue; relieve.altura(x, z, info); if (info.roca < .3 && r() < .6) continue;
    let i = 0, m = 1e9; for (let q = 0; q < t.n; q += 24) { const d = (t.x[q] - x) ** 2 + (t.z[q] - z) ** 2; if (d < m) { m = d; i = q; } } poner(K.especie('montana', n, r()), x, z, i, .8 + r() * .5);
  }
  return arboles;
}

/** Para saber si los edificios los tapan: los árboles de un sector, por cuadros de 60 m con su altura de verdad */
function trozosDe(l, E) {
  const C = new Map(); for (const a of l) { const k = Math.floor(a.x / 60) + ',' + Math.floor(a.z / 60), e = E[a.sp], m = e.medio * a.s, h = a.y + e.alto * a.s; let q = C.get(k); if (!q) C.set(k, q = [Infinity, -Infinity, Infinity, -Infinity, -Infinity]); q[0] = Math.min(q[0], a.x - m); q[1] = Math.max(q[1], a.x + m); q[2] = Math.min(q[2], a.z - m); q[3] = Math.max(q[3], a.z + m); q[4] = Math.max(q[4], h); }
  return [...C.values()].map(q => [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2, hipo(q[1] - q[0], q[3] - q[2]) / 2, q[4]]);
}

export function crearVegetacion(t, suelo, sol, R, arboles, { copias = 36, luces = null, NS: sectoresN = NS, NSH = 66, alcance = 0, matas = true } = {}) {
  const K = PLANTAS[t.ficha.paisaje], TI = K.tinte.map(c => c.split(',').map(Number)), B = R.B.arboles, E = B.info.arboles, NE = E.length, mallas = [], sectores = Array.from({ length: sectoresN }, () => []);
  for (const a of arboles) { sectores[a.sec].push(a); } if (alcance) for (const l of sectores) l.sort((a, b) => (a.dentro || 0) - (b.dentro || 0)); // los de dentro de la manta (copas.js), al final: de lejos no se dibujan
  // --- Láminas ---
  const uL = { uCerca: { value: 40 }, tSil: { value: contorno(t.ficha.paisaje) }, tImp: { value: R.T.laminas }, uEsp: { value: E.map(e => [e.medio, e.alto]).flat() }, uTinte: { value: TI.map(c => new Vector3(...c)) } };
  // Luz de las farolas en cada árbol
  for (const a of arboles) { a.lu = 0; if (luces) { const q = luces.hornear([a.x, a.y + 3, a.z], [0, 1, 0]); a.lu = q[0] / 255 * 8; } if (a.flor) a.lu = -1 - a.lu; }
  const VERT = `attribute vec4 aP; attribute vec4 aD; uniform highp sampler2D tSil; uniform float uEsp[${NE * 2}]; varying vec2 vI; varying vec3 vNI; varying float vQ; varying vec3 vTin; varying float vLu; uniform vec3 uTinte[${NE}];
    float gX; // dónde cae el punto a lo ancho de la lámina, de -0,5 a 0,5
    vec3 lamina(vec3 hacia, out vec2 uvI, out vec3 der){
      int e = int(aD.x + .5); float a = atan(hacia.x, hacia.z), k = mod(floor((a - aD.y) / 6.2831853 * ${VISTAS}. + .5), ${VISTAS}.);
      gX = position.z > .5 ? position.x : (texelFetch(tSil, ivec2(int(position.y * ${FILAS - 1}. + .5) * 2 + int(position.x > 0.), e * ${VISTAS} + int(k + .5)), 0).r - ${(127.5 / 255).toFixed(4)}) * sign(position.x);
      der = vec3(cos(a), 0., -sin(a)); vec2 q = vec2(gX * 2. * uEsp[e * 2], position.y * uEsp[e * 2 + 1]) * aP.w;
      uvI = vec2((k + gX + .5) / ${VISTAS}., 1. - (aD.x + 1. - position.y * .988) / ${NE}.); /* sin llegar al borde del recuadro: ahí empieza el pie del árbol de encima y salía una raya flotando sobre la copa */ return aP.xyz + der * q.x + vec3(0., q.y, 0.); }`;
  const matL = material({ color: 0xffffff, side: DoubleSide, alphaToCoverage: true }, {
    tipo: 'lam', sol: false, trasluz: .52, clave: 'lamina' + t.ficha.paisaje + (alcance ? 'L' : ''), faros: false, uniforms: uL,
    parches: {
      vPars: 'uniform vec3 uSol; ' + VERT, vFin: 'vec2 uvI; vec3 der, hac = cameraPosition - aP.xyz; transformed = lamina(hac, uvI, der); vI = uvI; vNI = normalize(der * gX * 1.7 + vec3(0., position.y * 1.3 - .45, 0.) + normalize(vec3(hac.x, 0., hac.z)) * .65); vQ = length(hac); ' + (alcance ? '/* de lejos el tronco es más fino que un punto y no se ve: la copa se acerca al suelo para no flotar */ transformed.y -= uEsp[int(aD.x + .5) * 2 + 1] * aP.w * .27 * smoothstep(110., 280., vQ);' : '') + ' vTin = uTinte[int(aD.x + .5)] * aD.z; vLu = aD.w;',
      // La lámina mira a la cámara y su sombra, al sol: se cruzan en el tronco y media copa quedaba a oscuras con un corte recto. Se pregunta por la sombra desde fuera de la copa
      vSombra: 'worldPosition.xyz += uSol * (uEsp[int(aD.x + .5) * 2] * aP.w * 1.15);',
      fPars: `uniform sampler2D tImp, uRuido; uniform float uCerca; varying vec2 vI; varying vec3 vNI; varying float vQ; varying vec3 vTin; varying float vLu; ${RUIDO_PANTALLA}`,
      albedo: `if (vQ < uCerca + 3. && tramado(gl_FragCoord.xy) > smoothstep(uCerca - 2., uCerca + 2., vQ)) discard;
        vec4 ci = texture2D(tImp, vI); vec2 uh = vI * vec2(8., ${NE}.) * 3.1; if (vQ < 140.) { float ver = smoothstep(-.004, .012, ci.g - ci.r * .92) * smoothstep(140., 60., vQ), hn = clamp((dot(texture2D(uRuido, uh).gb, vec2(.5)) - .5) * 2.4, -1., 1.) * ver; ci.rgb *= 1. + .85 * hn; } { float le = smoothstep(150., 420., vQ), pie = smoothstep(90., 200., vQ) * smoothstep(.42, .26, fract(vI.y * ${NE}.)); diffuseColor.a = mix(clamp((ci.a - .04) * 1.45, 0., 1.), min(1., ci.a * (1.7 + 2.6 * pie)), max(le, pie)); if (diffuseColor.a < .10) discard; ci.rgb *= (1. - .55 * pie) * ${alcance ? '(1. - .30 * le)' : '1.'}; } /* en la isla, a juego con la manta de copas (copas.js). Lejos, hojas y tronco son más finos que un punto: cada uno cubre su parte. Sin esto la copa quedaba en manchas sueltas, flotando sin tronco */ diffuseColor.rgb = ci.rgb * vTin; ${VERDE} ${EN_FLOR}`, emision: LUZ,
      normal: 'normal = normalize((viewMatrix * vec4(vNI, 0.)).xyz);',
    },
  });
  const matSombra = new ShaderMaterial({
    side: DoubleSide, uniforms: { ...uL, uSol: { value: SOL } }, vertexShader: `uniform vec3 uSol; ${VERT} void main(){ vec4 c = projectionMatrix * viewMatrix * vec4(aP.xyz, 1.); if (max(abs(c.x), abs(c.y)) > 1.6) { vI = vec2(0.); gl_Position = vec4(2., 2., 2., 1.); return; } /* el sector es mucho mayor que la zona con sombra: los que caen fuera, sin más cuentas */ vec2 u; vec3 d; vec3 p = lamina(vec3(uSol.x, 0., uSol.z), u, d); vI = u; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'uniform sampler2D tImp; varying vec2 vI; void main(){ if (textureLod(tImp, vI, 0.).a < .45) discard; gl_FragColor = vec4(1.); }',
  });
  const base = new Float32Array(FILAS * 6 + 12), normal = new Float32Array(FILAS * 6 + 12), caras = []; base.set([-.5, 0, 1, .5, 0, 1, .5, 1, 1, -.5, 1, 1], FILAS * 6); normal.set([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], FILAS * 6); for (let k = 0; k < FILAS; k++) { base.set([-.5, k / (FILAS - 1), 0, .5, k / (FILAS - 1), 0], k * 6); normal.set([0, 0, 1, 0, 0, 1], k * 6); if (k) { const b = k * 2; caras.push(b - 2, b - 1, b + 1, b - 2, b + 1, b); } }
  // De cerca, recortada al contorno; más allá de RECORTE metros el árbol ocupa pocos puntos y basta el rectángulo entero, que son dos triángulos
  const RECORTE = 130, CON = caras.length, B4 = FILAS * 2; caras.push(B4, B4 + 1, B4 + 2, B4, B4 + 2, B4 + 3);
  const lamina = (nv, pos, nor, idx, l, datos) => {
    const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 3)); g.setIndex(idx); const c = new Vector3(); let rad = 0; for (const a of l) c.add(new Vector3(a.x, a.y, a.z)); c.multiplyScalar(1 / l.length); for (const a of l) rad = Math.max(rad, hipo(a.x - c.x, a.y - c.y, a.z - c.z));
    g.boundingSphere = new Sphere(c, rad + 20); const P = new Float32Array(l.length * 4), D = new Float32Array(l.length * 4); l.forEach((a, i) => { P.set([a.x, a.y, a.z, a.s], i * 4); D.set(datos(a), i * 4); }); g.setAttribute('aP', new InstancedBufferAttribute(P, 4)); g.setAttribute('aD', new InstancedBufferAttribute(D, 4)); g.instanceCount = l.length; g.quieta = 1; /* quieto.js: se sube una vez, y otra cada vez que cae un árbol */ return g;
  };
  const laminas = []; for (const l of sectores) if (l.length) { const m = new Mesh(lamina(FILAS * 2 + 4, base, normal, caras, l, a => [a.sp, a.rot, a.tinte, a.lu]), matL); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = matSombra; m.renderOrder = 2.5 /* después del monte, que tapa muchas, y antes del cielo */; m.matrixAutoUpdate = false; mallas.push(m); laminas.push(m); m.userData.trozos = trozosDe(l, E); m.userData.todas = l.length; m.userData.sueltas = l.filter(a => !a.dentro).length; }

  // --- Árboles cercanos ---
  const MEC = 'float mec = sin(uTiempo * 1.3 + instanceMatrix[3].x * .3) * .5 + sin(uTiempo * 2.9 + position.x * .8 + instanceMatrix[3].z) * .5; transformed.xz += mec * position.y * position.y * .00022;';
  const cerca = (tope, mas = '', antes = '') => ({ vPars: 'attribute float aO, aLu; varying float vO2; varying float vQ; varying float vLu;', emision: LUZ, vFin: `vO2 = aO; vLu = aLu; vQ = distance(cameraPosition, instanceMatrix[3].xyz); ${MEC}`, fPars: `uniform float uCerca; uniform vec3 uT; varying float vO2; varying float vQ; varying float vLu; ${RUIDO_PANTALLA}`, albedo: `if (tramado(gl_FragCoord.xy) <= smoothstep(uCerca - 2., uCerca + 2., vQ)) discard; ${antes} diffuseColor.rgb *= ${tope}; gAO *= .62 + .55 * vO2; ${mas}` });
  // Las ramas son fotografías; los dragos llevan la malla entera, sin huecos
  const matC = E.map((e, sp) => material({ map: R.T.ramas, alphaTest: e.entero ? .2 : .34, alphaToCoverage: true, side: DoubleSide }, { tipo: 'lam', sol: false, trasluz: e.entero ? .08 : .62, clave: 'copa' + (e.entero ? 'E' : sp === 4 ? 'A' : sp === 2 ? 'F' : ''), faros: false, uniforms: { ...uL, uT: { value: new Vector3(...TI[sp]) } }, parches: { ...cerca('uT * (.26 + .86 * vO2)', e.entero ? VERDE : CANTO + VERDE + (sp === 2 ? EN_FLOR : ''), e.entero ? '' : HOJAS(sp === 4 ? .85 : 1.9) + HUECOS), normal: 'normal = normalize(vNormal);' } }));
  const matT = [[R.T.pino, PBR.pino], [R.T.palma, PBR.palmera]].map(([m, ca]) => material({ map: m, side: FrontSide }, { tipo: 'lam', sol: false, clave: 'tronco' + ca, faros: false, uniforms: { ...uL, uT: { value: new Vector3(.62, .64, .66) } }, parches: (c => ({ ...c, fPars: c.fPars + GLSL_PBR, normal: `if (vQ < 45.) normal = pbNormal(normal, -vViewPosition, vMapUv, (pbN(vMapUv, ${ca}).xy * 2. - 1.) * 1.3);` }))(cerca('uT')) }));
  const cercanos = E.map((e, sp) => {
    const lu = new InstancedBufferAttribute(new Float32Array(copias), 1), pone = (d, m) => { if (!d.ni) return null; const g = aGeometria(pieza(B, d, 24, 8)); g.setAttribute('aLu', lu); const q = new InstancedMesh(g, m, copias); q.frustumCulled = false; q.receiveShadow = true; q.instanceMatrix.setUsage(DynamicDrawUsage); q.count = 0; mallas.push(q); return q; };
    const b = pone(e.copa, matC[sp]), a = pone(e.tronco, matT[e.corteza]); if (a) a.instanceMatrix = b.instanceMatrix; return { a, b, lu };
  });
  // Los árboles se guardan en listas de números, por casillas de 24 m, y no como objetos: son decenas de miles, y el navegador los recorría todos cada vez que limpiaba la memoria a media carrera
  const NA = arboles.length, AP = new Float32Array(NA * 6), AS = new Uint8Array(NA), AC = new Uint8Array(NA), AL = new Int16Array(NA).fill(-1), AI = new Int32Array(NA), rej = new Map(); // AP: x, y, z, talla, giro, luz. AS: especie. AC: 1 si se lo ha llevado un coche. AL y AI: su lámina y su puesto en ella
  const ciudad = sectoresN !== NS, hayCaidos = ciudad || arboles.some(a => a.cae); {
    const C = new Map(); for (const a of arboles) { const k = Math.floor(a.x / 24) * 4096 + Math.floor(a.z / 24), l = C.get(k); if (l) l.push(a); else C.set(k, [a]); }
    let n = 0; const num = new Map(); for (const [k, l] of C) { rej.set(k, n * 1024 + l.length); /* dónde empieza y cuántos hay */ for (const a of l) { num.set(a, n); AP.set([a.x, a.y, a.z, a.s, a.rot, a.lu], n * 6); AS[n++] = a.sp; } }
    if (hayCaidos) sectores.filter(l => l.length).forEach((l, k) => l.forEach((a, i) => { if (ciudad ? a.sp !== 4 : a.cae) { const q = num.get(a); AL[q] = k; AI[q] = i; } }));
    for (const l of sectores) l.length = 0; // ya está todo en las listas
  }
  const M4 = new Matrix4(), ult = new Vector3(1e9, 0, 0);
  // --- Los que se lleva un coche: desaparecen de su sitio y se dibujan caídos, siguiendo a su pieza ---
  const CAIDOS = 14, quita = new Set(), Q1 = new Quaternion(), Q2 = new Quaternion(), V1 = new Vector3(), V2 = new Vector3(), EJE = new Vector3(0, 1, 0);
  /** El árbol que estaba en ese sitio, o -1 */
  const cual = (x, z) => { const a = Math.floor(x / 24), b = Math.floor(z / 24); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const h = rej.get(i * 4096 + j) || 0, de = Math.floor(h / 1024); for (let q = de + h % 1024; q-- > de;) if (AL[q] >= 0 && Math.abs(AP[q * 6] - x) < .06 && Math.abs(AP[q * 6 + 2] - z) < .06) return q; } return -1; }; let caidos = null, previos = null, cuantos = 0;
  if (hayCaidos) {
    // Copa y tronco van juntos: comparten sitio y luz. Sin trama de distancia, que es para dar paso a la lámina
    const echado = (sp, copa) => { const T = R.T, quieto = { ...cerca(copa ? 'uT * (.26 + .86 * vO2)' : 'uT', copa ? VERDE + EN_FLOR : ''), vFin: 'vO2 = aO; vLu = aLu; vQ = -1000.;' }; return copa ? material({ map: T.ramas, alphaTest: E[sp].entero ? .2 : .34, alphaToCoverage: true, side: DoubleSide }, { tipo: 'lam', sol: false, trasluz: .3, clave: 'copaCaida', faros: false, uniforms: { ...uL, uT: { value: new Vector3(...TI[sp]) } }, parches: { ...quieto, normal: 'normal = normalize(vNormal);' } }) : material({ map: [T.pino, T.palma][E[sp].corteza], side: FrontSide }, { tipo: 'lam', sol: false, clave: 'troncoCaido', faros: false, uniforms: { ...uL, uT: { value: new Vector3(.62, .64, .66) } }, parches: quieto }); };
    caidos = cercanos.map(({ a, b }, sp) => { const lu = new InstancedBufferAttribute(new Float32Array(CAIDOS), 1); let im = null; return [[b, 1], [a, 0]].filter(q => q[0]).map(([o, copa]) => { const g = o.geometry.clone(); g.setAttribute('aLu', lu); const m = new InstancedMesh(g, echado(sp, copa), CAIDOS); if (im) m.instanceMatrix = im; else im = m.instanceMatrix; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.visible = false; mallas.push(m); return m; }); }); }
  const ver = (q, si) => { const m = laminas[AL[q]], i = AI[q]; AC[q] = si ? 0 : 1; m.geometry.attributes.aP.setW(i, si ? AP[q * 6 + 3] : 0); m.geometry.attributes.aP.needsUpdate = true; m.geometry.quieta = 1; ult.x = 1e9; };
  function tumbar(E, lista) {
    if (!caidos || !lista) return; if (lista !== previos || lista.length < cuantos) { for (const q of quita) ver(q, true); quita.clear(); previos = lista; cuantos = 0; }
    for (; cuantos < lista.length; cuantos++) { const q = cual(lista[cuantos].x, lista[cuantos].z); if (q >= 0) { quita.add(q); ver(q, false); } }
    for (const l of caidos) for (const m of l) m.count = 0; if (lista.length) for (const p of E.restos) if (p.tipo === 'arbol' && p.estado !== 2) { const q = cual(p.caja.x, p.caja.z); if (q < 0) continue; const s = AP[q * 6 + 3], sp = AS[q], m = caidos[sp][0], i = m.count; for (const o of caidos[sp]) o.count = i + 1; Q1.set(p.q[0], p.q[1], p.q[2], p.q[3]); V1.set(0, -p.T.hy, 0).applyQuaternion(Q1); M4.compose(V1.set(p.x + V1.x, p.y + V1.y, p.z + V1.z), Q1.multiply(Q2.setFromAxisAngle(EJE, AP[q * 6 + 4])), V2.set(s, s, s)); m.setMatrixAt(i, M4); m.geometry.attributes.aLu.array[i] = AP[q * 6 + 5]; m.geometry.attributes.aLu.needsUpdate = m.instanceMatrix.needsUpdate = true; }
    for (const l of caidos) for (const m of l) m.visible = m.count > 0;
  }
  function actualizar(cam, radio) {
    if (ult.distanceToSquared(cam.position) < 9) return; ult.copy(cam.position);
    const R1 = radio + 8, n = Math.ceil(R1 / 24), a = Math.floor(cam.position.x / 24), b = Math.floor(cam.position.z / 24), sel = E.map(() => []);
    if (radio > 0) for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) { const h = rej.get(i * 4096 + j) || 0, de = Math.floor(h / 1024), fin = de + h % 1024; for (let q = de; q < fin; q++) { const d = (AP[q * 6] - cam.position.x) ** 2 + (AP[q * 6 + 1] - cam.position.y) ** 2 + (AP[q * 6 + 2] - cam.position.z) ** 2; if (d < R1 * R1 && !AC[q]) sel[AS[q]].push([d, q]); } }
    // Si hay más árboles que copias, se acorta la distancia: la lámina solo se retira donde hay malla
    let tope = radio; for (const l of sel) { l.sort((x, y) => x[0] - y[0]); if (l.length > copias) tope = Math.min(tope, Math.sqrt(l[copias][0]) - 8); } uL.uCerca.value = tope;
    cercanos.forEach((c, sp) => { const l = sel[sp].slice(0, copias); l.forEach(([, q], i) => { q *= 6; M4.makeRotationY(AP[q + 4]); const s = AP[q + 3]; M4.scale(V2.set(s, s, s)); M4.setPosition(AP[q], AP[q + 1], AP[q + 2]); c.b.setMatrixAt(i, M4); c.lu.array[i] = AP[q + 5]; }); for (const m of [c.a, c.b]) if (m) { m.count = l.length; m.visible = l.length > 0; } c.b.instanceMatrix.needsUpdate = c.lu.needsUpdate = true; });
  }

  // --- Hierba y matas junto a la carretera ---
  const trozos = Array.from({ length: NSH }, () => []), r = azar(91);
  if (matas) for (let i = 0; i < t.n; i++) for (const lado of [-1, 1]) {
    const z = zonaEn(t, i), n = K.matas[z] || 0;
    for (let k = 0; k < n; k++) {
      if (n - k < 1 && r() > n - k) continue;
      const e = 1.6 + r() ** 1.7 * 13, P = punto(t, i, lado * (t.ancho[i] / 2 + e)); P[0] += (r() - .5) * 2; P[2] += (r() - .5) * 2; if (z === 'ciudad' && e < 6 || t.junto(P[0], P[2], .4)) continue; const y = suelo.altura(P[0], P[2]); if (y < 1.5) continue;
      const m = ruido(P[0] / 12, P[2] / 12), c = K.dibujo(z, m, r()), s = [1.35, 1.6, 1.25, 1.25, .9, 1.1, 1.0, .95][c] * (.42 + r() ** 1.6 * .78); // muchas bajas y alguna alta: todas igual de grandes parecían triángulos clavados
      trozos[Math.floor(i / t.n * NSH)].push({ x: P[0], y: y - .04, z: P[2], s, c, rot: r() * 3.14, tin: .8 + r() * .45, o: r(), lu: luces ? luces.hornear([P[0], y + .5, P[2]], [0, 1, 0])[0] / 255 * 8 : 0 });
    }
  }
  const uM = { tM: { value: R.T.matas }, uLejosM: { value: 60 } };
  const matM = material({ color: 0xffffff, side: DoubleSide }, {
    tipo: 'lam', sol: false, trasluz: .4, clave: 'matas' + t.ficha.paisaje, faros: false, uniforms: uM,
    parches: {
      vPars: 'attribute vec4 aP; attribute vec4 aD; uniform float uLejosM; varying vec2 vI; varying float vA; varying float vTin; varying float vLu;',
      vFin: `float dm = distance(cameraPosition.xz, aP.xz), es = aP.w * (1. - smoothstep(uLejosM * .7, uLejosM, dm)); float co = cos(aD.y), se = sin(aD.y); vec3 q = position * es; q.xz = mat2(co, se, -se, co) * q.xz; q.xz += sin(uTiempo * 2.1 + aP.x * .7 + aP.z * .5) * .05 * position.y * position.y; transformed = aP.xyz + q;
        vI = vec2((mod(aD.x, 4.) + uv.x * .98 + .01) / 4., 1. - (floor(aD.x / 4.) + 1. - uv.y * .985) / 2.); vA = position.y; vTin = aD.z; vLu = aD.w;`,
      fPars: 'uniform sampler2D tM; varying vec2 vI; varying float vA; varying float vTin; varying float vLu;',
      albedo: `vec4 cm = texture2D(tM, vI); diffuseColor.a = smoothstep(.32, .38 + max(fwidth(cm.a), .02), cm.a); if (diffuseColor.a < .02) discard; diffuseColor.rgb = max(cm.rgb, vec3(.012)) * vTin * vec3(${K.mata}); gAO *= .55 + .45 * smoothstep(0., .5, vA); { float lu = dot(diffuseColor.rgb, vec3(.30, .60, .10)); diffuseColor.rgb = mix(diffuseColor.rgb, ${t.ficha.paisaje === 'niebla' ? 'vec3(.12, .15, .05)' : 'vec3(.27, .215, .105)'} * (.45 + 3.2 * lu), .74 * (1. - smoothstep(.02, .42, vA))); gAO = mix(gAO, 1., .6); }`, emision: LUZ,
      normal: 'normal = normalize((viewMatrix * vec4(normalize(vec3(0.,1.,0.) + normalize(vCalima) * -.25), 0.)).xyz);',
    },
  });
  const cp = new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0, 0, 0, -.5, 0, 0, .5, 0, 1, .5, 0, 1, -.5]), cu = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]), cn = new Float32Array(24).map((_, i) => i % 3 === 1 ? 1 : 0), hierba = [];
  for (const l of trozos) if (l.length) { l.sort((a, b) => a.o - b.o); const g = lamina(8, cp, cn, [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7], l, a => [a.c, a.rot, a.tin, a.lu]); g.setAttribute('uv', new BufferAttribute(cu, 2)); const m = new Mesh(g, matM); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.total = l.length; m.userData.menuda = true; hierba.push(m); mallas.push(m); }
  return {
    mallas, actualizar, tumbar, laminas: matL, laminas2: [...laminas, ...hierba],
    calidad({ hierba: f, lejos }) { uM.uLejosM.value = lejos; for (const m of hierba) { m.geometry.instanceCount = Math.round(m.userData.total * f); m.visible = f > 0; } },
    visibles(cam) { for (const m of laminas) { const b = m.geometry.boundingSphere, d = hipo(b.center.x - cam.position.x, b.center.z - cam.position.z) - b.radius, cerca = d < RECORTE; if (alcance) { m.visible = d < alcance; m.geometry.instanceCount = d < ENTERA + 30 ? m.userData.todas : m.userData.sueltas; } if (m.userData.cerca !== cerca) { m.userData.cerca = cerca; m.geometry.setDrawRange(cerca ? 0 : CON, cerca ? CON : 6); } } for (const m of hierba) if (m.geometry.instanceCount) { const b = m.geometry.boundingSphere; m.visible = b.center.distanceTo(cam.position) < b.radius + uM.uLejosM.value; } },
  };
}
