// Coches: carrocería, cristales, interior y ruedas a partir de las mallas de recursos/coches y de lo elegido en el garaje.
// Cada coche se dibuja con muy pocas mallas: chapa, resto de piezas (unidas), cristales y ruedas.
import { BufferAttribute, CanvasTexture, Color, Euler, Group, InstancedMesh, Matrix4, Mesh, Quaternion, SRGBColorSpace, Vector3 } from './three.min.js';
import { GLSL_REFLEJO, GLSL_FOTO, material, uniformes } from './materiales.js';
import { gemelo } from './quieto.js';
import { aGeometria, pieza } from './recursos.js';
import { lienzo, texturaFlanco } from './texturas.js';
import { HAZ, NEON, SOMBRA } from './bajocoche.js';
import { llanta } from './llantas.js';
import { accesorios, planas, PZ, rueda, unir } from './piezas-coche.js';
import { ACABADOS, ALTURAS, CAIDAS, COLORES, deSerie, FAROS, LUNAS, NEONES, PINZAS, SERIE, TALLAS, TINTES } from './garaje.js';
import { COCHES } from './fisica.js';
import { ABOLLADURAS } from './danos.js';
import { BISAGRA, cajaDe, GLSL_PARTES, sacarPiezas } from './desguace.js';
import { GLSL_VINILO, TIPOS } from './vinilos.js';
import { GLSL_CIUDAD } from './fachadas.js';

// --- Abolladuras: la malla es común a todos los coches iguales, así que cada uno la hunde en el sombreador con sus propios golpes.
// uAbo: punto y radio. uHon: hacia dónde y cuánto. La normal se rehace con la chapa ya movida
const ABOLLA = /* glsl */`
  uniform int uGolpes; uniform vec4 uAbo[${ABOLLADURAS}]; uniform vec3 uHon[${ABOLLADURAS}]; varying float vAbo;
  float arruga(vec3 p){ return sin(p.x * 11. + p.y * 7.) * sin(p.y * 13. - p.z * 6.) + .5 * sin(p.z * 19. + p.x * 15. + p.y * 9.); }
  vec3 hundir(vec3 p, out float w){
    vec3 s = vec3(0.); w = 0.;
    for (int i = 0; i < ${ABOLLADURAS}; i++) { if (i >= uGolpes) break; vec3 q = (p - uAbo[i].xyz) * vec3(1., 1.15, 1.); float k = 1. - smoothstep(0., uAbo[i].w, length(q)); s += uHon[i] * k; w = max(w, k * min(1., length(uHon[i]) * 4.)); }
    float l = length(s); s *= min(1., .56 / max(l, .001));
    float bajo = smoothstep(.10, .30, p.y); // los bajos y la batalla casi no ceden: ahí están las ruedas
    return p + (s * (1. + .34 * arruga(p)) + vec3(.35, .55, .25) * l * .16 * arruga(p.yzx * 1.3)) * mix(.45, 1., bajo);
  }
  ${GLSL_PARTES}
  #ifdef COPIA
    attribute vec4 aAbo; /* los aparcados: un solo golpe por copia, dónde (x, z) y hacia dónde y cuánto (x, z) */
  #endif
`;
const HUNDE = /* glsl */`vAbo = 0.;
  #ifndef USE_INSTANCING
  if (uGolpes > 0) {
    float w0, w1; vec3 p0 = hundir(position, w0); vAbo = w0;
    if (w0 > .004) {
      vec3 n0 = normalize(objectNormal), t0 = normalize(abs(n0.y) < .9 ? cross(n0, vec3(0.,1.,0.)) : cross(n0, vec3(1.,0.,0.))), b0 = cross(n0, t0);
      vec3 n1 = cross(hundir(position + t0 * .02, w1) - p0, hundir(position + b0 * .02, w1) - p0); if (dot(n1, n1) > 1e-12) { n1 = normalize(n1); n1 *= sign(dot(n1, n0) + 1e-4); vNormal = normalize(normalMatrix * n1); }
      transformed = p0;
    }
  }
  if (uFalta > 0) { int k = parteDe(position); if (k >= 0 && (uFalta & (1 << k)) != 0) { transformed = vano(k, transformed, position); vAbo = -1.; } }
  #endif
  #ifdef COPIA
  if (dot(aAbo.zw, aAbo.zw) > .0001) { float ca = (1. - smoothstep(.1, 1.45, distance(position.xz, aAbo.xy))) * smoothstep(1.35, .75, position.y); transformed.xz += aAbo.zw * ca * (1. + .45 * arruga(position)); transformed.y += .16 * ca * length(aAbo.zw) * arruga(position.yzx); vAbo = min(1., ca * length(aAbo.zw) * 3.2); }
  #endif
  `;
const OJO = new Vector3(), GIRO = new Quaternion();
export const CAPA_SOMBRA = 3; // las siluetas sencillas que solo se ven desde el sol
const cache = new Map(), hoja = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const LADOS = [[0, 1], [0, -1], [1, 1], [1, -1]]; // eje y lado de cada rueda
const encaje = (I, e, s, k = 1) => { const q = I.radio / .38, m = new Matrix4().makeScale(q * (e ? 1.12 : 1.04) * k, q, q); return s < 0 ? new Matrix4().makeRotationY(Math.PI).multiply(m) : m; };
function geometrias(R, id) {
  return hoja(id, () => {
    const B = R.B[id], I = B.info, saca = k => I.partes[k]?.ni ? pieza(B, I.partes[k], 4) : null, g = { info: I, bin: B, niveles: [], via: I.via.map(x => Math.max(x, I.medio - I.radio / .38 * .266)) };
    // 0 entero; 1 y 2, de lejos; 3 y 4, solo lo que se ve desde atrás, para el coche propio y para los rivales (desdeAtras, en scripts/recursos/oclusion.mjs). Cada uno se abre cuando alguien lo pide
    g.nivel = l => g.niveles[l] ||= (() => {
      const resto = PZ.map((k, pz) => ({ q: saca(k + l), pz })).filter(x => x.q), sin = resto.filter(x => PZ[x.pz] !== 'ala');
      return { chapa: aGeometria(saca('pintura' + l)), cristal: I.partes['cristal' + l]?.ni ? aGeometria(saca('cristal' + l)) : null, resto: unir(resto), sinAla: sin.length < resto.length ? unir(sin) : null };
    })();
    if (I.partes.placa0) { g.placa = aGeometria(saca('placa0')); g.placa.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); }
    // Silueta para la sombra: carrocería sencilla y ruedas, en una sola malla
    const goma = pieza(R.B.rueda, R.B.rueda.info.partes.goma1, 4), W = LADOS.map(([e, s]) => ({ q: goma, m: encaje(I, e, s).setPosition(s * g.via[e], I.radio, I.ejes[e]) }));
    g.sombra = [1, 2].map(l => unir([...['pintura', 'negro', 'carbono', 'ala'].map(k => ({ q: saca(k + l) })).filter(x => x.q), ...W])); return g;
  });
}
/** Prepara lo que se le puede caer a un modelo. Se hace al cargar o con el coche lejos: en pleno choque daría un tirón */
export const prepararPiezas = (R, id) => { const g = R.B[id] && cache.get(id); if (!g || g.piezas) return false; g.piezas = sacarPiezas(g.bin); return true; };
/** Suelta las mallas de un modelo que ya no está en la escena. Si vuelve, se abren otra vez */
export function soltarModelo(R, id) {
  const g = cache.get(id); cache.delete(id); delete R.B[id]; if (!g) return;
  for (const n of g.niveles) if (n) for (const x of Object.values(n)) x?.dispose(); g.placa?.dispose(); for (const x of g.sombra) x?.dispose(); for (const x of g.piezas || []) { x?.chapa.dispose(); x?.resto?.dispose(); }
}
const ruedaDe = (R, dis, talla, l) => hoja(`rueda ${dis} ${talla} ${l}`, () => { const q = k => pieza(R.B.rueda, R.B.rueda.info.partes[k + l], 4); return rueda(q('goma'), planas(llanta(dis, l === 1)), q('disco'), TALLAS[talla].k); });
const pinzaDe = R => hoja('pinza', () => aGeometria(pieza(R.B.rueda, R.B.rueda.info.partes.pinza0, 4)));
const matriculas = new Map();
function matricula(texto, guardar = true) { // las de serie se comparten; la que escribe el jugador se suelta con su coche
  if (matriculas.has(texto)) return matriculas.get(texto);
  const [c, g] = lienzo(512, 128); g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#0c5f66'; g.fillRect(0, 0, 54, 128); g.fillStyle = '#e8a33c'; g.beginPath(); g.moveTo(8, 98); g.lineTo(23, 40); g.lineTo(31, 40); g.lineTo(46, 98); g.fill();
  g.strokeStyle = '#22252a'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 122); g.fillStyle = '#17191d'; g.font = '700 92px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 284, 70, 420);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; if (guardar) matriculas.set(texto, t); return t;
}

// Reflejo del mundo sobre la chapa: horizonte con siluetas que corren con el coche y copas de árboles en el monte
const REFLEJO = `{
    vec3 M = cameraPosition + vCalima; float ro = roughness, a = atan(R.z, R.x), bajo = smoothstep(.012 + ro * .4, -.020 - ro * .4, R.y);
    float per = texture2D(uRuido, vec2(a * .55 + dot(M.xz, vec2(.004,.0031)), .37)).r * .55 + texture2D(uRuido, vec2(a * 2.1 + dot(M.xz, vec2(.011,-.009)), .71)).g * .45;
    vec3 Rk = normalize(R + vec3(sin(M.z * .021 + M.x * .013), 0., cos(M.x * .019 - M.z * .011)) * .55 * (1. - abs(R.y))), dR = fwidth(Rk), urbe = vec3(0.);
    if (bajo < .99) { // de aquí para abajo solo se ve la calzada: ni cielo, ni árboles, ni ciudad
      #ifdef CIELO_NITIDO
      if (ro < .08 && uNoche < .6 && R.y > 0.) C = mix(C, cieloFoto(R, 0.), smoothstep(26., 14., length(vCalima)) * (1. - uTunel)); // la laca y las lunas ven las nubes de la foto, no su versión emborronada
      #endif
      float alt = .012 + per * mix(.085, .62, uBosque) + uUrbe * (.14 + .34 * per), /* entre edificios el cielo solo se ve arriba: el costado refleja fachadas en sombra y el coche gana volumen */ bor = .010 + ro * .5, sil = smoothstep(alt + bor, alt - bor, R.y) * smoothstep(-.06 - bor, .02, R.y);
      vec3 cs = mix(vec3(.16,.15,.13), vec3(.050,.060,.026), uBosque) * (.6 + per); C = mix(C, cs, sil * .85);
      if (uBosque > .01) { vec2 pc = M.xz * .05 + R.xz / max(R.y, .15) * .22; C = mix(C, cs * 1.3, smoothstep(.40,.60, textureLod(uRuido, pc * .33, 1.).g) * uBosque * smoothstep(.10,.42, R.y) * (1. - ro * .6) * .72); }
      if (uUrbe > .01) { float az = atan(Rk.z, Rk.x), ne = textureLod(uRuido, vec2(az * .8 + dot(M.xz, vec2(.006, .0047)), R.y * .35 + .2), 1.).r; urbe = uUrbe * (1. - uTunel) * (ciudadReflejada(Rk, ro * .35, vec2(length(dR.xz) / max(length(Rk.xz), .15) * 81., dR.y * 70.)) * 1.15 + mix(vec3(1.,.22,.42), vec3(.15,.75,1.), smoothstep(.44,.56, ne)) * smoothstep(.55,.72, textureLod(uRuido, vec2(az * 1.7 - dot(M.xz, vec2(.009, -.007)), .63), 1.).g) * smoothstep(-.04,.06, R.y) * smoothstep(.62,.18, R.y) * 1.5) * 1.5; }
    }
    // La calzada: oscura, más aún justo debajo del coche, y con el corte del horizonte limpio. Sin esa franja la chapa parece un caramelo
    C = mix(C, uSuelo * mix(.52, .11, smoothstep(-.03, -.55, R.y)) * (.75 + .5 * per) + uNoche * vec3(.115,.098,.105) * smoothstep(-1.1, -.05, R.y) * (.6 + .8 * per), bajo * .94); /* de noche la calzada también brilla: mojada y con farolas */ C += uNoche * vec3(.40,.35,.50) * (.10 + 1.1 * per) * (1. - bajo) * smoothstep(.62, .04, R.y); /* resplandor de la ciudad en las nubes bajas */
    C *= 1. - uTunel * .96; if (uTunel > .01) { float av = dot(M.xz, uFaroDir.xz); vec3 lu = vec3(3.4,2.4,1.35) * smoothstep(.86,.97, R.y) * step(.45, fract((av + dot(R.xz, uFaroDir.xz) / max(R.y,.2) * 5.) / 12.)); C += (vec3(.10,.085,.065) * smoothstep(-.2,.6,R.y) + lu * (1. - ro)) * uTunel; }
    C += urbe;
    // Farolas: puntos de luz que recorren la chapa
    if (uFarolas > .01) for (int i = 0; i < 3; i++) { vec3 q = uLamp[i].xyz - M; float dq = length(q); C += vec3(1.,.68,.38) * uLamp[i].w * smoothstep(1. - .10 / (dq + 4.) - ro * ro * .22, 1., dot(R, q / dq)) * (11. - 10. * min(1., ro * 1.6)); }
  }`;
// De día, en sombra, el cielo alumbra algo más el coche: es lo que más se mira y se quedaba en silueta. De noche una luz suave viene de la cámara y del cielo: sin ella, un coche oscuro es una mancha con pilotos
const LAMP = 'uniform vec4 uLamp[3];' + GLSL_CIUDAD, RELLENO = 'if (uNoche < .99) totalEmissiveRadiance += (1. - uNoche) * (1. - uTunel) * (.35 + .65 * gAO) * diffuseColor.rgb * cieloDifuso(transpose(mat3(viewMatrix)) * normal) * .55; if (uNoche > .01) { float arr = (transpose(mat3(viewMatrix)) * normal).y, fre = max(normal.z, 0.), can = pow(1. - fre, 3.); totalEmissiveRadiance += uNoche * (1. - uTunel * .8) * (.35 + .65 * gAO) * ((diffuseColor.rgb + .008) * vec3(.90,.93,1.) * (.08 + .22 * max(arr, 0.) + .14 * fre * fre) + vec3(.070,.080,.115) * can * (.3 + .7 * max(arr + .3, 0.))); } ', LUZ = RELLENO + 'if (uTunel > .01) { vec3 nt = transpose(mat3(viewMatrix)) * normal; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.72,.42) * uTunel * (.30 + .85 * max(nt.y, 0.) + .25 * abs(nt.x)); } if (uFarolas > .01) { vec3 M = cameraPosition + vCalima, nm = transpose(mat3(viewMatrix)) * normal; for (int i = 0; i < 3; i++) { vec3 q = uLamp[i].xyz - M; float d2 = dot(q, q); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.68,.38) * uLamp[i].w * (.12 + .88 * max(dot(nm, q) / sqrt(d2), 0.)) * 88. / (d2 + 26.); } }';
const faros = { faros: false, sol: false };
const O = { vPars: 'attribute float aO; varying float vO2; varying vec3 vPos;' + ABOLLA, vFin: 'vO2 = aO; vPos = position;' + HUNDE }, OF = 'varying float vO2, vAbo; varying vec3 vPos; uniform sampler2D uRuido; ' + LAMP;
// La laca y las lunas reflejan también el circuito real. Si el rayo sale
// del encuadre se conserva el cielo, el perfil lejano y la iluminación local.
const ESPEJO = REFLEJO + /* glsl */`
  // Dos hileras de luz sobre la calle, a lo largo de la marcha: dibujan el volumen de la chapa con un filo que corre por el costado y el capó
  if (uNoche > .01 && R.y > .06) {
    vec2 ej = normalize(uFaroDir.xz + 1e-4); float lat = dot(R.xz, vec2(-ej.y, ej.x)) / R.y, av2 = dot((cameraPosition + vCalima).xz, ej) + dot(R.xz, ej) / R.y * 7., bo = .10 + roughness * 1.2;
    float tira = smoothstep(.42 - bo, .42 + bo * .3, abs(lat)) * smoothstep(1.05 + bo, 1.05 - bo, abs(lat)), tramo = .45 + .55 * smoothstep(.10, .24, abs(fract(av2 / 21.) - .5)), alto = smoothstep(.06, .30, R.y);
    C += uNoche * (1. - uTunel) * mix(vec3(1.,.80,.60), vec3(.78,.88,1.), step(0., lat)) * (tira * tramo * alto * 3.4 + .10 * smoothstep(.35, .95, R.y));
  }
  if (uPrevI.z >= 8. && roughness < .2 && length(vCalima) < 15. && dot(R, vCalima) > 0.) { // un rayo que vuelve hacia la cámara no puede encontrar nada en la imagen
    vec4 rp = reflejoPantalla(cameraPosition + vCalima + R * .23, R, max(.085, roughness));
    float confianza = rp.a * (1. - smoothstep(.08, .20, roughness));
    C = mix(C, rp.rgb, confianza * .68 * (1. - smoothstep(10., 15., length(vCalima))));
  }
  C *= mix(mix(.72, .36, uNoche), 1., smoothstep(mix(1.0, .15, uNoche), mix(4.5, 1.1, uNoche), max(C.r, max(C.g, C.b)))); // el cielo flojo no lava el color de la pintura; las luces se quedan como están
  C = min(C, vec3(7.)); // un reflejo más fuerte no se ve más claro, pero deja el borde del coche dentado: al juntar las muestras, la que brilla se come a las demás
`;

// La proyección de las gotas usa coordenadas locales. Las pendientes se
// transforman a la vista con la base tangente de la propia carrocería.
const LACA = OF + GLSL_FOTO + '\n#define CIELO_NITIDO\n' + GLSL_REFLEJO + /* glsl */`
  varying vec3 vLocal;
  vec3 capa(){
    vec3 p = vPos * .71, dx = dFdx(p), dy = dFdy(p); float f = uDetalle * (1. - smoothstep(12., 22., length(vCalima)));
    if (f < .01) return vec3(.5);
    vec3 n = pow(abs(vLocal), vec3(4.)), c = vec3(0.); n /= max(dot(n, vec3(1.)), .001); float nl = nivelDe(dot(dx, dx), dot(dy, dy)) + ladoDe(uLaca);
    if (n.x > .03) c += textureLod(uLaca, p.zy, nl).rgb * n.x;
    if (n.y > .03) c += textureLod(uLaca, p.xz, nl).rgb * n.y;
    if (n.z > .03) c += textureLod(uLaca, p.xy, nl).rgb * n.z;
    return mix(vec3(.5), c, f);
  }
  vec3 gotas(vec3 N, vec2 d){
    vec3 T = cross(N, vec3(0.,1.,0.));
    if (dot(T,T) < .02) T = cross(N, vec3(1.,0.,0.));
    T = normalize(T);
    float agua = (.108 * uLluvia + .031 * uMojado) * (1. - smoothstep(5., 16., length(vCalima)));
    return normalize(N + (d.x * T + d.y * cross(N,T)) * agua);
  }`;
const CARROCERIA = {
  vPars: O.vPars + ' varying vec3 vLocal;', vFin: O.vFin + ' vLocal = normal;',
  fPars: LACA, reflejo: ESPEJO,
};
// Dibujos de la malla unida. Las derivadas se piden fuera de las ramas para que el filtrado sea estable
const DIBUJOS = /* glsl */`
  vec2 tr = vec2(vPos.x + vPos.z, vPos.y + vPos.z - vPos.x) * 146., dT = fwidth(tr), dR = fwidth(vPos.yz);
  if (vPzD.z > 4.5) { // ópticas y rejillas: el fondo se mueve con la mirada, así que se ve hondo y no pintado
    vec3 Vv = normalize(vVer), Nl = normalize(cross(dFdx(vPos), dFdy(vPos)) + vec3(0., 0., 1e-6)); vec3 q = vPos - Vv * .040 / max(abs(dot(Vv, Nl)), .35);
    if (vPzD.z > 6.5) { // panal en las tomas de aire
      vec2 h = q.xy * vec2(46., 40.); h.x += .5 * mod(floor(h.y), 2.); vec2 c = abs(fract(h) - .5); float an = clamp(max(fwidth(h.x), fwidth(q.y * 40.)), 0., 1.), m = max(c.x, c.y * .86 + c.x * .5);
      float hoyo = (1. - smoothstep(.34 - an * .5, .40 + an * .5, m)) * smoothstep(.55, .75, abs(Nl.z)) * step(vO2, .5); hoyo = mix(hoyo, .6 * step(.55, abs(Nl.z)) * step(vO2, .5), smoothstep(.35, .9, an)); diffuseColor.rgb *= 1. - .92 * hoyo; gAO *= 1. - .8 * hoyo;
    } else if (vPzD.z > 5.5) { // piloto: nervios del plástico y un hilo de luz detrás
      float an = fwidth(q.x * 70.), nervio = mix(.5 + .5 * cos(q.x * 440.), .5, smoothstep(.25, .8, an)), modulo = smoothstep(.0, .10, abs(fract(q.x * 9. + q.y * 3.) - .5) * 2.);
      gOptica = (.45 + .95 * nervio) * (.35 + .65 * modulo) * mix(.55, 1., max(-Vv.z, 0.));
    } else { // faro: ledes redondos en su cazoleta, detrás de una guía de luz. De frente deslumbra; de lado se ve por dentro
      vec2 h = vec2(q.x * 34. + .5 * step(1., mod(q.y * 40., 2.)), q.y * 40.); float an = max(fwidth(q.x * 34.), fwidth(q.y * 40.)), r = length(fract(h) - .5), fr = max(Vv.z, 0.), led = 1. - smoothstep(.16, .24 + an, r), aro = smoothstep(.30, .38, r) * (1. - smoothstep(.40, .50, r)), cerca = 1. - smoothstep(.35, .9, an);
      gOptica = mix(.62, .34 + 1.9 * led + .25 * aro, cerca) * mix(.16, 1., fr * fr * fr); diffuseColor.rgb *= mix(.62, .22 + 1.1 * aro + led, cerca);
    }
  } else if (vPzD.z > 3.5) { luzPropia = diffuseColor.rgb * (.13 + .17 * uNoche); }
  else if (vPzD.z > 2.5) { // disco: orificios y marcas del mecanizado
    float r = length(vPos.yz), fase = atan(vPos.y, vPos.z) * 3.8197; vec2 orificio = fract(vec2(fase + r * 9., r * 39.)) - .5;
    float hueco = (1. - smoothstep(.10,.22, length(orificio))) * smoothstep(.09,.13, r); diffuseColor.rgb *= (1. + .17 * sin(r * 700.)) * (1. - hueco * .94); gAO *= 1. - hueco;
    gOptica = smoothstep(.072,.138,r) * (1. - hueco);
  } else if (vPzD.z > 1.5) { // goma: letras del flanco, canales y tacos
    float rr = length(vPos.yz), giro = atan(vPos.y, vPos.z) * .15915494, flanco = smoothstep(.277,.293,rr) * (1. - smoothstep(.352,.366,rr));
    float letras = textureLod(tFlanco, vec2(giro, (rr - .28) / .084), log2(max(1., 1100. * max(dR.x, dR.y)))).r;
    float lomo = abs(vPos.x), hilo = min(abs(lomo - .032), abs(lomo - .085)), taque = abs(fract(giro * 54. + lomo * 5.) - .5), nitido = 1. - smoothstep(.006, .03, max(dR.x, dR.y));
    float canal = max(1. - smoothstep(.002,.009,hilo), (1. - smoothstep(.035,.135,taque)) * smoothstep(.06,.13,lomo)) * nitido, banda = smoothstep(.352,.38,rr);
    diffuseColor.rgb *= (1. + 2.4 * flanco * letras + banda * (.55 - 1.3 * canal)) * (1. - .32 * uMojado); gAO *= 1. - banda * .48 * canal;
  } else if (vPzD.z > .5) { // fibra de carbono
    float tejido = step(.5, fract((floor(tr.x) + floor(tr.y)) * .5)), hebra = sin(3.14159 * fract(mix(tr.x, tr.y, tejido)));
    diffuseColor.rgb *= mix(1., (.48 + hebra) * (.65 + .7 * tejido), 1. - smoothstep(.35, 1.4, max(dT.x, dT.y)));
  }`;

// Lunas rajadas: telaraña de grietas que crece con el daño
const GRIETAS = /* glsl */` uniform float uRoto;
  float grietas(vec3 p){
    vec2 u = (abs(vLocal.x) > .7 ? p.zy : p.xy) * vec2(9., 13.); u += .22 * sin(u.yx * 1.7); vec2 c = floor(u), f = fract(u); float a = 9., b = 9.;
    for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(float(i), float(j)), h = fract(sin(vec2(dot(c + g, vec2(127.1,311.7)), dot(c + g, vec2(269.5,183.3)))) * 43758.5453); float d = length(g + h - f); if (d < a) { b = a; a = d; } else b = min(b, d); }
    float an = max(fwidth(u.x) + fwidth(u.y), .02), zona = smoothstep(1.05 - uRoto, 1.35 - uRoto, texture2D(uRuido, p.xz * .33 + p.y * .2).r + vAbo * .6 + uRoto * .25);
    return (1. - smoothstep(.0, .035 + an * .55, b - a)) * zona * .5 / (1. + an * 2.6) + zona * .06;
  }`;

// Materiales de la malla unida: color, [rugosidad, metal, dibujo] y luz propia. Dibujo 1: fibra; 2: goma; 3: disco; 4: llanta
const COMUN = {
  carbono: [0x202327, .29, .28, 1], negro: [0x17181a, .55, 0, 7], interior: [0x17181a, .8, 0, 0], cuero: [0x3a2016, .6, 0, 0], piloto: [0x5a0503, .10, 0, 6], ambar: [0xb35408, .25, 0, 0, 0xff7a10, .10], reflex: [0x8c0c08, .14, 0, 0, 0xff1a10, .05], blanco: [0xdcd9d0, .22, 0, 0], faro: [0x70777f, .07, .85, 5, 0xeaf2ff, .55],
  cromo: [0xc9ccd0, .14, 1, 0], ala: [0x202327, .29, .28, 1], goma: [0x141517, .82, 0, 2], llanta: [0x7b8089, .24, .92, 4], disco: [0xaba9a4, .31, .83, 3],
};
// Las listas van en fila (r, g, b, r, g, b...): así llegan a la gráfica sin copiarlas antes una a una
const entero = () => ({ uGolpes: { value: 0 }, uAbo: { value: new Float32Array(ABOLLADURAS * 4) }, uHon: { value: new Float32Array(ABOLLADURAS * 3) }, uRoto: { value: 0 }, uHollin: { value: 0 }, uFalta: { value: 0 }, uCaja: { value: [0, 0, 0, 0] }, uEje: { value: [0, 0, 0, 0] } }), SANO = entero(), enFila = L => { const F = new Float32Array(L.length * 3); L.forEach((q, i) => q.toArray(F, i * 3)); return F; };
const VANO = /* glsl */` if (vAbo < -.05) { float v0 = smoothstep(-.05, -.5, vAbo), v1 = texture2D(uRuido, vPos.xz * 1.9 + vPos.y * 1.3).g, v2 = step(.62, fract(vPos.x * 3.1 + vPos.y * 1.7)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.016), vec3(.075,.074,.072), v1 * v1) + vec3(.05) * v2 * v1, v0); gAO *= mix(1., .55, v0); }`, FACETAS = ' if (vAbo < -.05) { vec3 vf = cross(dFdx(vViewPosition), dFdy(vViewPosition)); normal = normalize(mix(normal, normalize(vf) * sign(dot(vf, vViewPosition)), .8)); }';
function conjunto(cambios = {}, golpes = SANO, copia = false) {
  const T = { ...COMUN, ...cambios }, L = PZ.map(k => T[k]), C = enFila(L.map(q => new Color(q[0]))), D = enFila(L.map(q => new Vector3(q[1], q[2], q[3]))), E = enFila(L.map(q => new Color(q[4] || 0).multiplyScalar(q[5] || 0))), luce = new Color();
  const m = material({ color: 0xffffff, roughness: 1, metalness: 1, envMapIntensity: 1.7 }, {
    ...faros, clave: copia ? 'conjuntoA' : 'conjunto', uniforms: { ...golpes, tFlanco: { value: hoja('flanco', texturaFlanco) }, uPzC: { value: C }, uPzD: { value: D }, uPzE: { value: E } },
    parches: {
      vPars: `${copia ? '#define COPIA\n' : ''}attribute vec4 aDat; uniform vec3 uPzC[${PZ.length}], uPzD[${PZ.length}], uPzE[${PZ.length}]; uniform float uFaros; varying float vO2; varying vec3 vPos, vVer, vPzC, vPzD, vPzE;` + ABOLLA,
      vFin: `int pz = int(aDat.y + .5); vO2 = aDat.x / 255.; vPos = position; vVer = transpose(mat3(modelMatrix)) * (cameraPosition - (modelMatrix * vec4(position, 1.)).xyz); vPzC = uPzC[pz]; vPzD = uPzD[pz]; vPzE = uPzE[pz]; if (pz == ${PZ.indexOf('faro')}) vPzE *= 1. + uFaros * 7.;` + HUNDE + ' if (vAbo > .34) vPzE *= .04;', // una óptica machacada se apaga
      fPars: 'varying float vO2, vAbo; varying vec3 vPos, vVer, vPzC, vPzD, vPzE; vec3 luzPropia = vec3(0.); float gOptica = 1.; uniform float uHollin; uniform sampler2D uRuido, tFlanco; ' + LAMP, reflejo: REFLEJO + ' if (vPzD.z > 3.5 && vPzD.z < 4.5) C *= 1.25;',
      albedo: `diffuseColor.rgb = vPzC * (1. - .80 * uHollin); gAO *= vO2; gSol *= 1. - uTunel;` + DIBUJOS + VANO, normal: FACETAS,
      // El rojo de los pilotos no pasa de lo que se ve rojo: más fuerte se va a naranja
      rugosidad: 'roughnessFactor = vPzD.x;', metal: 'metalnessFactor = vPzD.y; if (vAbo < -.05) { metalnessFactor = .2; roughnessFactor = .6; }', emision: LUZ + ' if (vAbo > -.05) { vec3 lz = vPzE * gOptica; totalEmissiveRadiance += lz / max(1., max(lz.r, max(lz.g, lz.b)) * (vPzD.z > 5.5 ? mix(.72, .46, uNoche) : .30)); } totalEmissiveRadiance += luzPropia * (.65 + .35 * (transpose(mat3(viewMatrix)) * normal).y);',
    },
  });
  m.userData.brillo = (k, color, f) => luce.set(color).multiplyScalar(f).toArray(E, PZ.indexOf(k) * 3); return m;
}
const cristal = ({ color, opaca, metal = 0 }, golpes = SANO) => material({ color, roughness: .03, metalness: metal, transparent: true, opacity: opaca, envMapIntensity: 1.48 }, { ...faros, clave: 'cristal', uniforms: golpes, parches: { ...CARROCERIA, fPars: LACA + GRIETAS, reflejo: REFLEJO, emision: LUZ, albedo: 'gSol *= 1. - uTunel; float gri = uRoto > .01 ? grietas(vPos) : 0.; diffuseColor = mix(mix(diffuseColor, vec4(.05,.055,.06,.05), step(vO2, .03)), vec4(.62,.68,.70,.85), gri); /* oclusión 0: la tapa transparente de faros y pilotos */', normal: 'if (uMojado > .01) normal = gotas(normal, capa().xy * 2. - 1.);', fin: '{ float l = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); gl_FragColor.a = clamp(diffuseColor.a + l * .5, 0., 1.); }'} });
const liso = (op, clave = 'liso') => material(op, { ...faros, clave, uniforms: SANO, parches: { ...O, ...(clave === 'aparcado' ? { vPars: '#define COPIA\n' + O.vPars } : {}), fPars: OF, reflejo: REFLEJO, emision: LUZ, albedo: 'gAO *= vO2; gSol *= 1. - uTunel;' + (clave === 'aparcado' ? ' if (vAbo > .02) { float gm = texture2D(uRuido, vPos.zy * vec2(1.7, 3.1) + vPos.x).g; diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .4 * vAbo), vec3(.17,.165,.16), smoothstep(.62, .42, gm + (1. - vAbo) * .3)); gAO *= 1. - .35 * vAbo; }' : '') } });
// Para los coches aparcados: chapa que toma el color de cada copia, y el resto unido con las ruedas y las lunas. cerca: la versión de los que se rozan al pasar, con su llanta de verdad
export function mallasAparcado(R, id, cerca = false) {
  const { info: I, bin: B, via } = geometrias(R, id), l = cerca ? 5 : 2, saca = k => pieza(B, I.partes[k + l], 4), de = k => PZ.indexOf(k), sitio = ([e, s]) => encaje(I, e, s).setPosition(s * via[e], I.radio, I.ejes[e]), monta = W => ({ chapa: aGeometria(saca('pintura')), resto: unir([...['negro', 'carbono', 'piloto', 'faro', ...cerca ? ['ambar', 'cromo', 'reflex'] : []].filter(k => I.partes[k + l]?.ni).map(k => ({ q: saca(k), pz: de(k) })), { q: saca('cristal'), pz: de('interior') }, ...W]) });
  if (cerca) { const q = k => pieza(R.B.rueda, R.B.rueda.info.partes[k + 1], 4), P = [['goma', q('goma')], ['llanta', planas(llanta(SERIE[id].llanta, true))], ['disco', q('disco')]]; return monta(LADOS.flatMap(L => { const m = sitio(L); return P.map(([k, g]) => ({ q: g, pz: de(k), m })); })); }
  const tapa = { p: [], n: [], o: [], i: [] };
  for (let r = 0; r < 5; r++) { const a = r / 5 * 6.2832, b = tapa.p.length / 3, P = (g, l) => [.100, Math.sin(g) * l, Math.cos(g) * l]; for (const q of [P(a, .02), P(a + .34, .10), P(a + .20, .275), P(a - .20, .275), P(a - .34, .10)]) { tapa.p.push(q[0] + .02, q[1], q[2]); tapa.n.push(1, 0, 0); tapa.o.push(255); } tapa.i.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 3, b + 4); }
  { const b = tapa.p.length / 3; for (let j = 0; j <= 14; j++) for (const l of [.236, .284]) { const a = j / 14 * 6.2832; tapa.p.push(.122, Math.sin(a) * l, Math.cos(a) * l); tapa.n.push(1, 0, 0); tapa.o.push(l > .25 ? 255 : 150); } for (let j = 0; j < 14; j++) { const q = b + j * 2; tapa.i.push(q, q + 2, q + 3, q, q + 3, q + 1); } } // la garganta
  // Neumático de pocos lados: banda de rodadura y flanco
  const aro = { p: [], n: [], o: [], i: [] }, N = 14; for (const [x, r, nx, nr] of [[-.11, .38, 0, 1], [.09, .38, 0, 1], [.09, .38, 1, 0], [.115, .27, 1, 0], [.115, .27, 1, 0], [.04, .0, 1, 0]]) for (let j = 0; j <= N; j++) { const a = j / N * Math.PI * 2; aro.p.push(x, Math.sin(a) * r, Math.cos(a) * r); aro.n.push(nx, Math.sin(a) * nr, Math.cos(a) * nr); aro.o.push(255); }
  for (const b of [0, 2, 4]) for (let j = 0; j < N; j++) { const q = b * (N + 1) + j, w = q + N + 1; aro.i.push(q, w + 1, q + 1, q, w, w + 1); }
  return monta(LADOS.flatMap(L => { const m = sitio(L); return [{ q: aro, pz: de('goma'), m }, { q: tapa, pz: de('llanta'), m }]; }));
}
export const materialesAparcado = () => ({ chapa: liso({ color: 0xffffff, roughness: .11, metalness: .12, envMapIntensity: 2.3 }, 'aparcado'), resto: conjunto({ interior: [0x07090a, .05, 0, 0], piloto: [0x4a0705, .2, 0, 0], ambar: [0xb35408, .25, 0, 0], reflex: [0x8c0c08, .14, 0, 0], faro: [0xc9ccd0, .14, 1, 5], llanta: [0x9a9ea5, .20, .95, 4], goma: [0x141517, .82, 0, 0], disco: [0x6d6c69, .4, .8, 0] }, SANO, true) }); /* los dibujos de la goma y del disco van medidos desde el centro de la rueda, y aquí todo está en una sola pieza */

// Chapa: escamas, tono perlado, vinilo, polvo y luz del suelo. Lejos se dibuja sin barniz
function chapa(e, I, uNeonC, uNeon, golpes) {
  const P = COLORES[e.color], F = ACABADOS[e.acabado] || { metal: 0, rugosidad: .74, barniz: 0, perla: .05 }, metalness = F.metal ?? P.metal; let uniforms = { uPerla: { value: new Color(P.perla) }, uPerlaF: { value: F.perla }, uVin: { value: TIPOS.indexOf(e.vinilo) }, uAncho: { value: I.medio - .035 }, uV1: { value: new Color(COLORES[e.va].base) }, uV2: { value: new Color(COLORES[e.vb].base) }, uNeonC: { value: uNeonC }, uNeon, ...golpes };
  const hacer = barniz => material({ color: P.base, metalness, roughness: barniz ? F.rugosidad : F.barniz > .5 ? .16 : F.rugosidad, envMapIntensity: barniz ? (F.barniz > .5 ? 2.5 : 1.35) : 1.7, ...(barniz ? { clearcoat: Math.max(F.barniz, 1e-4), clearcoatRoughness: F.barniz > .5 ? .02 : .3, specularIntensity: F.barniz > .5 ? .30 : 1 } : {}) }, {
    tipo: barniz ? 'fis' : 'std', ...faros, clave: 'pintura', uniforms,
    parches: {
      ...(barniz ? CARROCERIA : { ...O, reflejo: REFLEJO }), fPars: (barniz ? LACA : OF + ' vec3 capa(){ return vec3(.5); }') + ' uniform vec3 uPerla, uNeonC; uniform float uNeon, uPerlaF, uHollin;' + GLSL_VINILO, emision: LUZ + ' if (uNeon > .01) totalEmissiveRadiance += uNeonC * uNeon * (.03 + diffuseColor.rgb) * .9 * smoothstep(.42, .12, vPos.y);',
      albedo: `if (uVin > .5) { vec2 vi = vinilo(vPos); diffuseColor.rgb = mix(mix(diffuseColor.rgb, uV1, vi.x), uV2, vi.y); } gAO *= vO2; gSol *= 1. - uTunel; vec3 detalleLaca = capa();
        // Donde ha pegado, la pintura salta: rayas hasta la imprimación y, en lo más hondo, hasta el metal
        float pelado = 0.; if (vAbo > .02) { vec3 q = vPos * vec3(1.1, 2.7, .55); float g = texture2D(uRuido, q.zy + q.x * .37).g * .5 + texture2D(uRuido, q.zy * vec2(3.1, 5.3) + q.x).r * .5; pelado = smoothstep(.66, .46, g + (1. - vAbo) * .34); diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .35 * vAbo), mix(vec3(.17,.165,.16), vec3(.42,.42,.43), smoothstep(.45, .8, vAbo) * smoothstep(.50, .44, g)), pelado); gAO *= 1. - .35 * vAbo; } // El agua escurre por los costados. Las vetas siguen la carrocería al moverse.
        float escurrido = 0.;
        if (uMojado > .01 && uDetalle > .5) {
          vec2 uvAgua = vec2(vPos.z * .89 + vPos.y * .075, vPos.y * .052);
          float agua = texture2D(uRuido, uvAgua).g;
          escurrido = uMojado * smoothstep(.55,.78,agua) * smoothstep(.62,.85,abs(vPos.x) / uAncho)
                    * (1. - smoothstep(.74,1.08,vPos.y)) * (1. - smoothstep(5.,15.,length(vCalima)));
          diffuseColor.rgb *= 1. - .11 * escurrido;
        }
        float polvo = (1. - .73 * uMojado) * smoothstep(.62,.18, vPos.y) * (.35 + .65 * texture2D(uRuido, vPos.zy * .9).g) * smoothstep(-.2,.6, abs(vPos.z));` + VANO,
      rugosidad: 'roughnessFactor = clamp(mix(roughnessFactor + (detalleLaca.b - .5) * .36 * min(1., uPerlaF), .8, polvo * .2), .06, 1.); roughnessFactor = mix(roughnessFactor, .095, .72 * escurrido); roughnessFactor = mix(roughnessFactor, .62, pelado); if (vAbo < -.05) roughnessFactor = .6;', metal: 'if (vAbo < -.05) metalnessFactor = .2;',
// Escamas metálicas y tono perlado de refilón; el acabado decide cuánto se notan
      normal: `float ref2 = clamp(1. - abs(dot(normalize(vViewPosition), normal)), 0., 1.), escamas = smoothstep(.59,.82, detalleLaca.b);
        /* el color de base se hunde de refilón y la perla solo asoma en las escamas y en el canto: es lo que separa una pintura metalizada de un plástico */
        float fuerte = clamp(uPerlaF - 1., 0., 1.); diffuseColor.rgb *= mix(1., .50, ref2 * ref2 * min(1., uPerlaF)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .48 + uPerla * mix(.30, .46, fuerte), min(.92, uPerlaF * (pow(ref2, 3.) * mix(.26, .67, fuerte) + escamas * .42)));
        diffuseColor.rgb *= 1. + (detalleLaca.b - .5) * .34 * min(1., uPerlaF); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.225,.15), polvo * .10); diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.10)) * .78; if (uHollin > 0.) { float qm = uHollin * smoothstep(.12, .50, texture2D(uRuido, vPos.xz * .31 + vPos.y * .23).g + .16 * uHollin); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.011,.010), qm * .96); } /* chapa quemada */` + FACETAS,
      barniz: barniz ? 'if (vAbo > .02) { clearcoatNormal = normal; } clearcoatNormal = gotas(clearcoatNormal, detalleLaca.xy * 2. - 1.);' : '',
    },
  });
  let aparte = null; return { cerca: hacer(true), lejos: hacer(false), get suelta() { if (!aparte) { uniforms = { ...uniforms, uFalta: { value: 0 } }; aparte = hacer(false); } return aparte; }, get hay() { return aparte; } };
}

let serie = 0;
/** estilo: lo elegido en el garaje. yo: el coche del jugador lleva siempre el modelo completo. calidad: 0 sin barniz */
export function crearCocheMalla(R, id, estilo, { calidad = 2, yo = false } = {}) {
  const e = { ...deSerie(id), ...estilo }, G = geometrias(R, id), I = G.info, raiz = new Group(), chasis = new Group(), neonC = new Color(NEONES[e.neon] || '#000000'), uNeon = { value: 0 }, conNeon = !!NEONES[e.neon];
  const golpes = Object.assign(entero(), cajaDe(I));
  const pint = chapa(e, I, neonC, uNeon, golpes), Ti = TINTES[e.tinte], resto = conjunto({ llanta: [Ti.color, ...Ti.mat, 4], ...(e.faros !== 'serie' ? { faro: [0x9aa1a8, .08, .45, 5, FAROS[e.faros].color, .75] } : {}) }, golpes), luna = cristal(LUNAS[e.lunas], golpes), mPinza = liso({ color: PINZAS[e.pinza], roughness: .4 }), propios = [pint.cerca, pint.lejos, resto, luna, mPinza], tirar = [];
  const kit = accesorios(G.bin, e), malla = (g, m, donde, sombra = false) => { const o = new Mesh(g, m); o.receiveShadow = sombra; donde.add(o); return o; };
  const usa = [0, 1, 2, yo ? 3 : 4], niveles = usa.map(l => {
    const n = G.nivel(l), g = new Group(), mc = calidad && l !== 2 ? pint.cerca : pint.lejos, sol = l === 0 || l === 3 || l === 4 && calidad > 1; malla(n.chapa, mc, g, sol); malla(e.ala !== 'serie' && n.sinAla || n.resto, resto, g, sol); if (n.cristal) malla(n.cristal, luna, g).renderOrder = 4;
    if (kit.chapa && l !== 2) malla(kit.chapa, mc, g, sol); if (kit.resto) malla(kit.resto, resto, g, sol); g.visible = l === 0; chasis.add(g); return g;
  });
  for (const g of [kit.chapa, kit.resto]) if (g) tirar.push(g);
  let placa = null; if (G.placa) { const q = serie++ % 12, rotulo = e.placa ? matricula(e.placa, false) : matricula(`${1200 + (q * 737) % 8000} ${['CLM', 'JBL', 'TGS'][q % 3]}`), mt = material({ map: rotulo, color: 0x989898, roughness: .5 }, { ...faros, clave: 'placa', uniforms: golpes, parches: { vPars: ABOLLA, vFin: HUNDE, fPars: LAMP, emision: LUZ, albedo: 'gSol *= 1. - uTunel;' } }); propios.push(mt); if (e.placa) propios.push(rotulo); placa = malla(G.placa, mt, chasis); }
  const sombra = new Mesh(G.sombra[yo ? 0 : 1], resto); sombra.castShadow = true; sombra.layers.set(CAPA_SOMBRA); chasis.add(sombra); raiz.add(chasis);
  // Las cuatro ruedas son copias de una malla; la pinza va aparte porque no gira
  const deRueda = [0, 1].map(l => ruedaDe(R, e.llanta, e.talla, l)), mGoma = gemelo(resto), gomas = new InstancedMesh(deRueda[0], mGoma, 4), pinzas = new InstancedMesh(pinzaDe(R), mPinza, 4), K = LADOS.map(([q, s]) => encaje(I, q, s)), abre = e.caida === 'abierta' ? .012 : 0, caida = CAIDAS[e.caida].k;
  propios.push(mGoma); for (const o of [gomas, pinzas]) { o.frustumCulled = false; o.receiveShadow = true; raiz.add(o); }
  const M = new Matrix4(), M2 = new Matrix4(), eu = new Euler(), giros = [0, 0, 0, 0], tuerce = [0, 0, 0, 0]; /* ruedas dobladas por un golpe */ let apoya = true;
  // Cada rueda gira a su ritmo: la de fuera de la curva recorre más y la que patina se adelanta. Las de delante, con dirección Ackermann
  function rodar(c, angulo, dt) {
    const tg = Math.tan(angulo), mo = c.modelo, sube = c.ruedas?.sube; // cada rueda sigue su suelo, aunque la carrocería vaya a lo suyo
    LADOS.forEach(([q, s], i) => {
      const x = s * (G.via[q] + abre), par = q ? 1 - mo.parDel : mo.parDel; if (!q || !c.mano) giros[i] = (giros[i] + (c.vF + c.giroVel * x + 7 * c.gas * c.patina * par) * dt / I.radio) % (Math.PI * 2);
      M.makeRotationFromEuler(eu.set(0, (q ? 0 : -Math.atan2(tg, 1 + x * tg / mo.batalla)) + s * tuerce[i] * (q ? .3 : .6), s * ((q ? .030 : .018) * caida - tuerce[i]))).setPosition(x, I.radio + (sube ? sube[i] : 0), I.ejes[q]);
      if (pinzas.visible) pinzas.setMatrixAt(i, M2.multiplyMatrices(M, K[i])); M.multiply(M2.makeRotationX(giros[i])); gomas.setMatrixAt(i, M2.multiplyMatrices(M, K[i]));
    });
    gomas.instanceMatrix.needsUpdate = pinzas.instanceMatrix.needsUpdate = true; if (apoya !== c.enSuelo) { apoya = c.enSuelo; poner(); }
  }
  raiz.traverse(o => { if (o.isMesh && !o.isInstancedMesh) o.geometry.quieta ??= 1; }); // sus puntos no cambian nunca: se suben una vez (quieto.js). Las copias no: varios coches comparten la rueda
  // --- Lo que se suelta: cada pieza sale de la chapa del propio coche la primera vez que hace falta
  let restoS = null; const cuelga = [], LIBRE = { uFalta: { value: 0 } }, mallaDe = k => { const Z = (G.piezas ||= sacarPiezas(G.bin))[k]; if (!Z) return null; restoS ||= conjunto({ llanta: [Ti.color, ...Ti.mat, 4] }, { ...golpes, ...LIBRE }); const g = new Group(); g.add(new Mesh(Z.chapa, pint.suelta)); if (Z.resto) g.add(new Mesh(Z.resto, restoS)); for (const o of g.children) { o.receiveShadow = true; o.castShadow = true; } g.userData = Z; return g; };
  function colgar(k) { if (cuelga[k]) return cuelga[k]; const g = mallaDe(k); if (!g) return null; const { centro: C, medidas: T } = g.userData, [eje, b] = BISAGRA[k], pie = new Group(), p = [0, 1, 2].map(e => C[e] + b[e] * T[e] / 2); pie.position.set(...p); g.position.set(-p[0], -p[1], -p[2]); pie.add(g); chasis.add(pie); return cuelga[k] = { pie, eje, a: 0, v: 0, k }; }
  let bate = 0, nivel = 0, visto = true, luz = 0, noche = 0;
  const fina = n => n === 0 || n > 2 && calidad > 1; // rueda y pinza completas
  // La cámara está donde se calcularon los niveles 3 y 4: detrás, sin asomarse mucho ni a los lados ni por arriba
  const detras = ojo => { OJO.copy(ojo).sub(raiz.position).applyQuaternion(GIRO.copy(raiz.quaternion).conjugate()); return OJO.z < -3.2 && Math.abs(OJO.x) < OJO.z * -.84 && OJO.y > .3 && OJO.y < .4 - OJO.z * .5; };
  const poner = () => { niveles.forEach((g, i) => { g.visible = visto && usa[i] === nivel; }); if (placa) placa.visible = visto && nivel !== 2; gomas.visible = visto; pinzas.visible = visto && fina(nivel); };
  const cortes = yo ? [calidad ? 24 : 0, 60] : calidad > 1 ? [6.5, 40] : calidad ? [4, 42] : [0, 40];
  poner(); rodar({ modelo: COCHES[id], vF: 0, giroVel: 0, gas: 0, patina: 0, mano: false, enSuelo: true }, 0, 0);
  return {
    raiz, chasis, spec: I, radio: I.radio, escapes: kit.llamas, altura: ALTURAS[e.altura].y, via: G.via, rodar,
    discos(calor) { resto.userData.brillo('disco', 0xff400e, calor * 2.6); },
    alumbrar(f, n = 0) { noche = n; luz = conNeon ? f : 0; uNeon.value = luz; },
    // Lo que deja en el suelo (bajocoche.js): su sombra, la luz de debajo con poca luz y, si no es el del jugador, el charco de los faros. Los del jugador alumbran de verdad cada material
    suelo(pon, luces) {
      if (!visto) return; const L = I.largo * 1.26, px = 128 / 2.9, pz = 256 / L; if (!luces) { if (apoya) pon(raiz.matrix, SOMBRA, 2.9, L, .02, 0, .0015, .0018, .003, G.via[0] * px, I.ejes[0] * pz, G.via[1] * px, I.ejes[1] * pz); return; }
      if (luz > .01) pon(raiz.matrix, NEON, 4.3, I.largo * 1.52, .03, (I.zMin + I.zMax) / 2, neonC.r * luz, neonC.g * luz, neonC.b * luz); if (!yo && apoya && noche > .05 && nivel !== 2) pon(raiz.matrix, HAZ, 7.5, 17, .03, I.zMax + 8.6, .624 * noche * .34, .745 * noche * .34, noche * .34);
    },
    frenar(f) { resto.userData.brillo('piloto', 0xff0a2c, f); },
    /** Lo que cuelga se mueve con la marcha: el capó aletea, las puertas se abren en las curvas y el paragolpes arrastra */
    colear(c, dt) {
      const P = c.dano.piezas; let algo = false; for (let k = 0; k < 6; k++) {
        if (P[k] !== 1) { if (cuelga[k]) cuelga[k].pie.visible = false; continue; } const q = colgar(k); if (!q) continue; algo = true; q.pie.visible = visto && nivel !== 2; if (dt <= 0) continue; const v = Math.min(1, c.vel / 32), f = Math.sin((bate += dt * (9 + 14 * v)) + k * 2);
        const meta = k === 0 ? -(.16 + .95 * v * (c.vF > 0 ? 1 : .2) + .10 * f * v) : k === 1 ? .055 + .035 * f * v : k === 2 ? -.055 - .035 * f * v : k === 3 ? -Math.max(.05, Math.min(1.1, .34 - c.aLat * .06 - .25 * v + .06 * f * v)) : k === 4 ? Math.max(.05, Math.min(1.1, .34 + c.aLat * .06 - .25 * v + .06 * f * v)) : .20 + .42 * v + .12 * f * v;
        q.v += ((meta - q.a) * 90 - q.v * 7) * dt; q.a += q.v * dt; q.pie.rotation[q.eje] = q.a;
      } return algo;
    },
    /** Una pieza que sale volando: se dibuja donde diga la física (destruccion.js). Devuelve la malla, centrada en la pieza, o nada */
    soltar(k) { if (cuelga[k]) cuelga[k].pie.visible = false; const g = mallaDe(k); if (!g) return null; const C = g.userData.centro, o = new Group(); g.position.set(-C[0], -C[1], -C[2]); o.add(g); o.matrixAutoUpdate = false; o.userData = { centro: C, medidas: g.userData.medidas }; return o; },
    // Copia los golpes al sombreador
    abollar(D) { LADOS.forEach(([q, s], i) => { let f = 0; for (const g of D.golpes) { const d = Math.hypot(g.x - s * G.via[q], g.z - I.ejes[q]); if (d < 1.25 && g.y < 1) f += g.f * (1.25 - d); } tuerce[i] = Math.min(.24, Math.max(0, f - .06) * .9); }); let F = 0; D.piezas.forEach((v, k) => { if (v) F |= 1 << k; }); golpes.uFalta.value = F; const L = D.golpes; golpes.uGolpes.value = L.length; L.forEach((q, i) => { golpes.uAbo.value.set([q.x, q.y, q.z, q.r], i * 4); golpes.uHon.value.set([q.dx, q.dy || 0, q.dz], i * 3); }); golpes.uHollin.value = D.reventado ? 1 : 0; golpes.uRoto.value = Math.max(0, Math.min(1, (D.total - .3) / .6)); },
    // d: metros a la cámara; v: si entra en pantalla; ojo: dónde está la cámara. La sombra se sigue echando aunque el coche no se vea
    detalle(d, v = true, ojo = null) { let n = d < cortes[0] ? 0 : d < cortes[1] ? 1 : 2; if (ojo && (yo ? n < 2 : n === 1) && detras(ojo)) n = usa[3]; if (n !== nivel) { nivel = n; gomas.geometry = deRueda[fina(n) ? 0 : 1]; } visto = v; poner(); },
    liberar() { for (const m of propios) m.dispose(); pint.hay?.dispose(); restoS?.dispose(); for (const g of tirar) g.dispose(); gomas.dispose(); pinzas.dispose(); },
  };
}
