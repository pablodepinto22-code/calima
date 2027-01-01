// Calzada, arcenes, taludes y relieve de la isla.
import { BufferAttribute, BufferGeometry, Mesh } from './three.min.js';
import { GLSL_REFLEJO, material } from './materiales.js';
import { GLSL_CHARCO } from './firme.js';
import { ruido, suave } from './ruido.js';
import { MUNDO } from './afueras.js';
import { altoTierra, MURO } from './terreno.js';
import { localizar, ZONAS } from './trazado.js';
import { hipo } from './hipo.js';

const f1 = v => v.toFixed(1);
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


// Suelo mojado: lo que se ve en pantalla sustituye al cielo reflejado
export const REFLEJO_SUELO = 'if (uPrevI.z > .5 && uMojado > .01 && roughness < .42) { vec4 rp = reflejoPantalla(cameraPosition + vCalima, normalize(vec3(R.x, abs(R.y) + .002, R.z)), roughness); C = mix(C, rp.rgb, rp.a * smoothstep(.42, .22, roughness)); }';
// Desplazamiento de la normal al romper una gota sobre el charco. Los dos
// patrones desfasados permanecen pegados al suelo al mover la cámara.
const AGUA = /* glsl */`
  ${GLSL_CHARCO}
  vec2 onda(vec2 p) {
    vec2 k = floor(p);
    float semilla = fract(52.982 * fract(dot(k, vec2(.06711056,.00583715))));
    float fase = fract(semilla * 47. + uTiempo * 2.45);
    vec2 r = fract(p) - .5 + .21 * (fract(vec2(7.5, 37.2) * semilla) - .5);
    float d = length(r), frente = d - .36 * fase;
    return r / max(.01, d) * sin(frente * 86.) * exp(-420. * frente * frente) * (1. - fase);
  }
  vec2 ondas(vec2 q, float agua) {
    float k = uLluvia * agua * (1. - smoothstep(5., 19., length(vCalima)));
    if (k < .01) return vec2(0.);
    return (onda(q * 3.) + onda(q.yx * 4.1 + .21).yx) * .058 * k;
  }`;

// La luz de los pilotos rojos se abre en el asfalto y gana alcance al frenar.
const LUZ_TRASERA = /* glsl */`
  {
    vec3 dp = cameraPosition + vCalima - uYo;
    float z = -dot(dp, uFaroDir) - 1.94;
    if (z > -.3 && z < 9.) {
      // El piloto alumbra hacia atrás: justo debajo casi nada, lo más a un metro, y se abre y se apaga con la distancia
      float x = abs(dot(dp.xz, vec2(-uFaroDir.z, uFaroDir.x))) - .71;
      float fr = uFreno * (.075 + .12 * uMojado) + uFaros * .024;
      float haz = exp(-x*x / (.34 + .26 * abs(z))) * smoothstep(-.3, .8, z) / (1. + z * z * .30);
      totalEmissiveRadiance += vec3(1.,.030,.010) * fr * haz * (.43 + (1. - gRug));
    }
  }`;

/**
 * El asfalto llena media pantalla, así que manda en lo que cuesta cada imagen.
 * temporal: en vez de leer y mezclar dos o cuatro trozos de fotografía, cada píxel sortea uno en cada fotograma y la acumulación temporal los funde.
 */
export function materialCalzada(T, { detalle = true, temporal = 0, oclusion = 0, ligero = false } = {}, t) {
  const sorteo = detalle && temporal > 0 && temporal < 1, lamparas = oclusion && !ligero ? 5 : 3;
  const entre = (Math.round(FAROLAS / t.paso) * t.paso).toFixed(3), ficha = t.ficha;
  const rayas = `float bl = linea(abs(q.x) - (medio - .62), .075), wy = fwidth(q.y), ej = linea(q.x, .065) * filo(.42 - abs(fract(q.y / 12.) - .5) * 2., wy / 6.);
        ${ficha.ciudad ? '' : 'float meta = (abs(q.y - 60.) < 1.6 && abs(q.x) < medio - .8) ? step(.5, fract((floor(q.x / .8) + floor((q.y - 60.) / .8)) * .5)) : 0.;'}
        ${ficha.ciudad ? `float meta = 0., fin = vRuta.w; bl *= step(5.6, fin) * step(abs(q.x), 90.); ej *= step(9., fin); if (medio > 7.5) ej = max(ej, max(linea(abs(q.x) - medio * .5, .055) * filo(.34 - abs(fract(q.y / 9.) - .5) * 2., wy / 4.5) * step(9., fin), linea(abs(q.x) - .16, .06) * step(9., fin))); bl = max(bl, filo(.22 - abs(fin - 5.9), fwidth(fin)) * step(.3, abs(q.x)) * step(abs(q.x), medio - .7) * step(.1, vDir.z));` : ''}
        float ceb = 0.; ${ficha.ciudad ? 'ceb = filo(1.6 - abs(fin - 2.7), fwidth(fin)) * step(abs(q.x), medio - .7) * step(.1, vDir.z);' : ''} ${t.ficha.cebras.map(s => `ceb = max(ceb, filo(2. - abs(q.y - ${s.toFixed(1)}), wy) * step(abs(q.x), medio - 1.));`).join(' ')} ceb *= filo(.25 - abs(fract(q.x / 1.1 + .25) - .75), fwidth(q.x) / 1.1);`;
  return material({ color: 0xffffff, roughness: 1, metalness: 0 }, {
    clave: 'calzada' + detalle + sorteo + lamparas + t.ficha.nombre, luz: true,
    uniforms: { tA: { value: T.asfalto.c }, tAn: { value: T.asfalto.n }, tB: { value: T.asfalto2.c }, tBn: { value: T.asfalto2.n } },
    parches: {
      vPars: 'attribute vec4 aRuta; attribute vec3 aDir; varying vec4 vRuta; varying vec3 vDir;', vFin: 'vRuta = aRuta; vDir = aDir;',
      reflejo: REFLEJO_SUELO,
      fPars: `varying vec4 vRuta; varying vec3 vDir; uniform sampler2D tA, tAn, tB, tBn, uRuido; float gRug, gPint, gAgua = 0.; vec2 gNor; ${GLSL_REFLEJO} ${AGUA}
        // Cada zona de la calzada toma un trozo distinto de la fotografía: así las grietas no se repiten
        // Sin sorteo, el trozo a es siempre el de una zona par y el b el de una impar: cada uno salta de sitio justo donde pesa cero, y se puede leer sin derivadas (textureGrad cuesta el doble)
        ${sorteo ? 'float gAzar; vec4 suelto(sampler2D s, vec2 u, vec2 a, vec2 b, float f, vec2 dx, vec2 dy){ return textureGrad(s, u + (f > gAzar ? b : a), dx, dy); }' : 'vec4 suelto(sampler2D s, vec2 u, vec2 a, vec2 b, float f){ vec4 r = vec4(0.); if (f < .996) r = texture2D(s, u + a) * (1. - f); if (f > .004) r += texture2D(s, u + b) * f; return r; }'}
        float filo(float d, float w){ return clamp(d / max(w, 1e-4) + .5, 0., 1.); } // borde de un píxel justo: un escalón a secas sale dentado
        float linea(float x, float medio){ float a = fwidth(x) * .75; return 1. - smoothstep(medio - a, medio + a, abs(x)); }`,
      albedo: `
        vec2 q = vRuta.xy; float medio = vRuta.z * .5;
        vec4 r1 = texture2D(uRuido, q * .013), r2 = texture2D(uRuido, q * vec2(.09,.05) + .3);
        vec2 ua = q / 3.6, ub = vec2(q.y, -q.x) / 5.3 + .37;
        float mez = smoothstep(${detalle ? '.38,.62' : '.44,.56'}, r1.r + (r2.g - .5) * .35), pm = ${detalle ? 'mez * .75' : 'mez * .75 + .25 * smoothstep(.7, .99, mez)'};
        ${detalle ? `float ix = texture2D(uRuido, q * vec2(.031,.017) + .11).r * 9., i0 = floor(ix), fi = smoothstep(.30,.70, ix - i0); vec2 oa = fract(sin(vec2(3.1,7.7) * i0) * 43.7), ob = fract(sin(vec2(3.1,7.7) * (i0 + 1.)) * 43.7);
        ${sorteo ? 'vec2 qx = dFdx(q), qy = dFdy(q), bx = vec2(qx.y, -qx.x) / 5.3, by = vec2(qy.y, -qy.x) / 5.3;' : 'if (mod(i0, 2.) > .5) { vec2 o = oa; oa = ob; ob = o; fi = 1. - fi; }'} bool dos = mez > .01; // la segunda fotografía solo se lee donde se mezcla
        ${sorteo ? `gAzar = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFase, vec2(.06711056, .00583715)))); mez = step(fract(gAzar * 7.13 + .37), mez * .75) / .75; dos = mez > .5;
        vec3 ca, cb, na; if (dos) { ca = cb = suelto(tB, ub, oa, ob, fi, bx, by).rgb; na = suelto(tBn, ub, oa, ob, fi, bx, by).rgb; } else { ca = cb = suelto(tA, ua, oa, ob, fi, qx / 3.6, qy / 3.6).rgb; na = suelto(tAn, ua, oa, ob, fi, qx / 3.6, qy / 3.6).rgb; }` : `vec3 ca = suelto(tA, ua, oa, ob, fi).rgb, na = suelto(tAn, ua, oa, ob, fi).rgb, cb = ca; if (dos) cb = suelto(tB, ub, oa, ob, fi).rgb;`}` : `// En el móvil solo se leen las fotografías que se ven: donde manda una, la otra ni se toca. En el borde pesan cero, así que no importa con qué tamaño se lean
        vec3 ca, cb, na, nb; if (mez < .99) { ca = texture2D(tA, ua).rgb; na = texture2D(tAn, ua).rgb; } if (mez > .01) { cb = texture2D(tB, ub).rgb; nb = texture2D(tBn, ub).rgb; } else { cb = ca; nb = na; } if (mez >= .99) { ca = cb; na = nb; }`}
        // La fotografía trae una raja que se repetía cada pocos metros: se rellena, y solo queda abierta en las zonas viejas
        float raja = (1. - smoothstep(.018, .050, ca.g)) * (1. - smoothstep(.60, .70, r1.b)); ca = mix(ca, vec3(.082,.082,.078) * (.86 + .28 * r2.g), raja * .88);
        vec3 alb = mix(ca, cb * vec3(.92,.95,1.), pm);
        ${sorteo ? 'vec3 nb = na;' : detalle ? 'vec3 nb = na; if (dos) nb = suelto(tBn, ub, oa, ob, fi).rgb;' : ''}
        gNor = mix(na.xy * 2. - 1., vec2(-(nb.y * 2. - 1.), nb.x * 2. - 1.), pm); gNor *= 1. - .8 * raja; gRug = mix(mix(na.z, nb.z, pm), .84, .28);
        alb *= .80 + .42 * r1.g;
        ${detalle ? `float lejos = length(vCalima), fino = uDetalle * (1. - smoothstep(26., 48., lejos)), grietas = uDetalle * (1. - smoothstep(60., 95., lejos));
        if (fino > .01) {
          vec3 piedra = ${sorteo ? 'textureGrad(uArido, q / 1.92, qx / 1.92, qy / 1.92)' : 'texture2D(uArido, q / 1.92)'}.rgb;
          float poro = (piedra.b - .5) * fino;
          alb *= 1. + 1.42 * poro;
          gNor += (piedra.xy * 2. - 1.) * .57 * fino; gRug -= .48 * poro;
        }
        if (grietas > .01) {
          // Cada zona toma un trozo distinto y las grietas se borran en la unión: así no forman cuadrícula.
          ${sorteo ? 'vec3 grieta = textureGrad(uFisuras, q / 12. + (fi < gAzar ? oa : ob), qx / 12., qy / 12.).rgb;' : 'vec3 grieta = mix(vec3(.5), texture2D(uFisuras, q / 12. + (fi < .5 ? oa : ob)).rgb, abs(fi * 2. - 1.));'}
          float rotura = smoothstep(.06, .62, (.5 - grieta.b) * 2.) * grietas;
          alb *= 1. - rotura * .73 * smoothstep(.24, .58, r1.g); gNor += (grieta.xy * 2. - 1.) * .76 * grietas;
          gRug = mix(gRug, .94, rotura);
        }` : ''}
        // Rodadas: el paso de los coches pule y oscurece dos bandas por carril
        float carril = abs(abs(q.x) - medio * .47), rod = smoothstep(.62, .10, abs(carril - .82)) * (.6 + .4 * r2.r);
        vec2 us = q * vec2(.62,.006); float surcos = ${sorteo ? 'rod > .01 ? textureGrad(uRuido, q * vec2(.62,.006), qx * vec2(.62,.006), qy * vec2(.62,.006)).g : 0.' : '0.; if (rod > .02) surcos = texture2D(uRuido, us).g'};
        alb *= 1. - (.17 + .25 * surcos) * rod; gRug -= .19 * rod;
        alb *= 1. - .20 * smoothstep(.9, 0., carril) * smoothstep(.3,.7, r1.b); // goteo de aceite en el centro
        // Goma de los neumáticos: se acumula hacia el interior de las curvas
        float cur = smoothstep(.35, 1.3, abs(vDir.z)); if (cur > .005) { float li = q.x - sign(vDir.z) * medio * .30, gom = cur * smoothstep(medio * .55, 0., abs(li)) * (.35 + .65 * smoothstep(.38,.62, ${sorteo ? 'textureGrad(uRuido, q * vec2(.55,.004), qx * vec2(.55,.004), qy * vec2(.55,.004))' : 'textureLod(uRuido, q * vec2(.55,.004), 1.)'}.g));
        alb *= 1. - .42 * gom; gRug -= .12 * gom; }
        // Reparaciones rectangulares y juntas selladas con brea
        vec2 cel = floor(q * vec2(.25,.045) + vec2(0., .5)); float az = fract(sin(dot(cel, vec2(12.99, 78.23))) * 437.58), par = step(.94, az);
        vec2 fr = fract(q * vec2(.25,.045) + vec2(0., .5)); float bor = par * (1. - smoothstep(0., .02, min(min(fr.x, 1. - fr.x), min(fr.y, 1. - fr.y) * 5.5)));
        alb *= 1. - .26 * par; gNor *= 1. - .35 * par;
        float cr = abs(texture2D(uRuido, q * vec2(.021,.012) + .6).r + (r2.b - .5) * .012 - .5), an = fwidth(cr), brea = (1. - smoothstep(.0009, .0018 + an, cr)) * min(1., .0022 / (an + .0009)) * smoothstep(.55,.68, r1.g); // cordón de brea: estrecho y brillante, no una veta
        brea = max(brea, bor * .8) * .6; alb = mix(alb, vec3(.034), brea * .34); gRug = mix(gRug, .50, brea); gNor *= 1. - brea * .7;
        // Bordes: polvo de calima y agujas de pino
        float borde = smoothstep(medio - 1.5, medio + .45, abs(q.x) + (r2.g - .5) * 1.3);
        alb = mix(alb, ${ficha.ciudad ? `mix(${BORDE[t.ficha.paisaje]}, vec3(.050, .043, .040), clamp(-vDir.z / .3, 0., 1.))` : BORDE[t.ficha.paisaje]}, borde * .55); ${ficha.ciudad ? '' : 'alb = mix(alb, vec3(.16,.085,.040) * (.6 + r2.r), borde * vRuta.w * smoothstep(.35,.7, r2.b) * .9);'}
        alb *= mix(vec3(.80, .755, .715), vec3(1.), uNoche); // asfalto gris cálido de día; de noche necesita devolver la luz de las farolas
        // Pintura gastada, con grosor propio
        float gasto = smoothstep(.22,.58, dot(alb, vec3(2.4)) * .54 + r2.g * .55 + .04) * (1. - .30 * smoothstep(.45, .75, r1.b));
        ${rayas}
        gPint = max(max(bl, ej), ceb) * gasto; gPint = max(gPint, meta * .92 * mix(gasto, 1., .5)) * (1. - brea);
        alb = mix(alb, vec3(.60,.59,.555) * (.86 + .28 * r2.g) * (1. - .18 * rod), gPint * .93); gRug = mix(gRug, .55, gPint * .7); gNor *= 1. - .4 * gPint;
        ${ficha.ciudad ? `if (vDir.z > .1) { // rigola de hormigón junto al bordillo y tapas de registro en el carril
          float w = fwidth(q.x), rg = filo(abs(q.x) - medio + .44, w) * (1. - ceb), jr = smoothstep(.482, .494, abs(fract(q.y * .5) - .5)) * step(wy, .06); alb = mix(alb, vec3(.215, .208, .195) * (.72 + .55 * r2.g) * (1. - .5 * jr), rg * .82); gRug = mix(gRug, .70, rg); gNor *= 1. - .7 * rg;
          float ct = floor(q.y / 37.); vec2 tp = vec2(q.x - medio * (fract(ct * .37) > .5 ? .47 : -.47), mod(q.y, 37.) - 9. - 18. * fract(ct * .618)); float rt = length(tp);
          if (rt < .46) { float an2 = max(w, wy), tapa = filo(.42 - rt, an2), aro = filo(.045 - abs(rt - .37), an2), dib = step(.5, fract(tp.x * 9.)) * .5 + step(.5, fract(tp.y * 9.)) * .5; alb = mix(alb, vec3(.075, .076, .079) * mix(mix(.7, 1.25, dib), .97, smoothstep(.02, .07, an2)) * (1. - .5 * aro), tapa); gRug = mix(gRug, .46, tapa); gNor *= 1. - .8 * tapa; gPint *= 1. - tapa; } }` : ''}
        // Rejillas de fundición y juntas de dilatación junto al bordillo.
        float rejilla = 0.;
        ${t.ficha.estilo && detalle ? `{
          vec2 b = vec2(abs(abs(q.x) - medio + .30), abs(mod(q.y + 6., 24.) - 12.));
          float aa = max(fwidth(q.x), fwidth(q.y));
          rejilla = 1. - smoothstep(-aa, aa, max(b.x - .185, b.y - .39));
          float ranura = step(.41, fract(b.y * 14.)) * step(b.x, .15) * step(b.y, .35);
          float hierro = mix(1. - .92 * ranura, .6, smoothstep(.015,.065,aa));
          alb = mix(alb, vec3(.088,.09,.093) * hierro, rejilla);
          gNor *= 1. - .86 * rejilla; gRug = mix(gRug, .49, rejilla);
        }` : ''}
        // Visto de refilón solo asoma lo alto del árido, que está pulido: a contraluz la carretera brilla, y más en las rodadas
        { float ras = 1. - clamp(-vCalima.y / max(length(vCalima), .01), 0., 1.); ras *= ras; ras *= ras; gRug *= 1. - (.30 + .16 * rod) * ras * (1. - .4 * gPint); }
        // Mojado: asfalto oscuro, con charcos en las rodadas y en los hoyos
        float mojado = uMojado * mix(.12, 1., vSol.z);
        if (mojado > .01) {
          gAgua = (1. - rejilla) * mojado * smoothstep(.06, .94, charco(q, vRuta.z) + (r2.g - .5) * .42 + (r1.g - .5) * .3 - gPint * .09);
          alb *= 1. - mojado * (.34 + .24 * gAgua);
          gRug = mix(gRug, .22 + (r2.g - .5) * .30 + (r1.r - .5) * .16, min(.96, mojado * 1.2)); // la película de agua cubre casi todo; las manchas la rompen
          gRug = mix(gRug, .065, gAgua);
          gNor *= (1. - .63 * mojado) * (1. - .95 * gAgua);
          ${detalle ? 'gNor += ondas(q, gAgua);' : ''}
        }
        diffuseColor.rgb = alb;`,
      rugosidad: 'roughnessFactor = clamp(gRug, .045, 1.);',
      // Brillo alargado de las farolas sobre el suelo
      emision: LUZ_TRASERA + `if (uFarolas > .01 && vLuz.r > .002) { vec3 V = -normalize(vCalima), F = normalize(vec3(vDir.x, 0., vDir.y)), D = vec3(-F.z, 0., F.x), v = vec3(dot(V, D), V.y, dot(V, F)), n = normalize(vec3(gNor.x * .35, 1., gNor.y * .35)); float k0 = floor(vRuta.y / ${entre}), g = mix(26., 420., 1. - smoothstep(.05, .75, gRug)), s = 0.;
        for (int i = ${lamparas > 3 ? -1 : 0}; i < ${lamparas > 3 ? 4 : 3}; i++) { float k = k0 + float(i) * sign(v.z + 1e-4) * -1.; vec3 l = vec3((mod(k, 2.) * 2. - 1.) * (vRuta.z * .5 - 1.5) - vRuta.x, 8.9, k * ${entre} - vRuta.y); float d = length(l); s += pow(max(dot(n, normalize(l / d + v)), 0.), g) * g / (d * d + 60.); }
        float re = .05 + .95 * pow(1. - max(V.y, 0.), 5.); totalEmissiveRadiance += vec3(1.,.66,.34) * s * re * 5.5 * clamp(dot(vLuz, vec3(4.)), 0., 1.) * uFarolas; }`,
      // Sin las capas finas el relieve se apaga a los treinta metros: más allá solo chispearía
      normal: `${detalle ? '' : 'if (length(vCalima) < 30.) '}{ vec3 F = normalize(vec3(vDir.x, 0., vDir.y)), D = vec3(-F.z, 0., F.x); normal = normalize(normal + (viewMatrix * vec4((D * gNor.x + F * gNor.y) * ${detalle ? '.85' : '(.7 - .35 * uMojado) * smoothstep(30., 8., length(vCalima))'}, 0.)).xyz); }`,
    },
  });
}

// Mezcla de cuatro suelos con pesos por vértice: hierba, monte, roca (proyectada también en vertical) y grava.
// Tono de cada suelo y cuánta hierba seca aparece, por paisaje
const TINTES = {
  urbe: { h: '.62,.60,.58', b: '.9,.9,.92', r: '.8,.74,.70', g: '.62,.60,.57', seca: '1.,1.,1.' },
  pinar: { h: '.80,1.0,1.18', b: '1.0,.98,1.0', r: '.86,1.0,1.18', g: '.76,.68,.60', seca: '1.18,1.05,.95' },
  niebla: { h: '.95,1.18,.72', b: '.66,.70,.48', r: '1.,1.05,.92', g: '.85,.85,.75', seca: '.80,1.05,.62' },
  malpais: { h: '.92,.76,.66', b: '.95,.84,.80', r: '1.05,.88,.82', g: '.60,.49,.42', seca: '1.30,.70,.50' },
};
// En la isla abierta, `isla_n` da los barrancos y las crestas que la malla no tiene (scripts/recursos/isla.mjs)
export function materialSuelo(T, { detalle = true, temporal = 0, ligero = false } = {}, t) {
  const isla = !!(t.ficha.ciudad && T.isla);
  const mate = ligero && t.ficha.mate; // la tierra seca no refleja nada: en calidades bajas se ahorra el brillo
  const sorteo = detalle && temporal > 0 && temporal < 1; // como en la calzada: una lectura al azar por capa en vez de fundirlas todas
  const C = TINTES[t.ficha.estilo ? 'urbe' : t.ficha.paisaje];
  const u = {}; for (const [k, n] of t.ficha.estilo ? [['H', 'acera'], ['B', 'asfalto2'], ['R', 'roca'], ['G', 'hormigon']] : [['H', 'hierba'], ['B', 'bosque'], ['R', 'roca'], ['G', 'grava']]) { u['t' + k] = { value: T[n].c }; u['t' + k + 'n'] = { value: T[n].n }; }
  return material(mate ? { color: 0xffffff, vertexColors: true } : { color: 0xffffff, vertexColors: true, roughness: .95, metalness: 0 }, {
    tipo: mate ? 'lam' : 'std', clave: 'suelo' + mate + detalle + sorteo + isla + (t.ficha.estilo ? 'urbe' : t.ficha.paisaje), luz: true, uniforms: isla ? { ...u, tIsla: { value: T.isla } } : u,
    parches: {
      vPars: 'attribute vec4 aPeso; varying vec4 vPeso; varying vec3 vMundo; varying vec3 vNorM;', vFin: 'vMundo = position; vNorM = normal; vPeso = aPeso;',
      fPars: `varying vec4 vPeso; varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D tH, tHn, tB, tBn, tR, tRn, tG, tGn, uRuido${isla ? ', tIsla' : ''}; vec3 gN; float gRug;`,
      albedo: `
        vec3 Nm = normalize(vNorM); vec2 p = vMundo.xz; vec4 m1 = texture2D(uRuido, p * .0065), m2 = texture2D(uRuido, p * .047);
        float dv = length(vCalima), lej = smoothstep(25., 160., dv);
        vec4 w = vPeso; w.x += (m2.g - .5) * .5 * step(.02, w.x); w.y += (m2.r - .5) * .6 * step(.02, w.y); w = max(w, 0.);
        ${isla ? `vec3 mi = texture2D(tIsla, vec2((p.x - ${f1(MUNDO.X0)}) / ${f1(MUNDO.X1 - MUNDO.X0)}, (${f1(MUNDO.Z1)} - p.y) / ${f1(MUNDO.Z1 - MUNDO.Z0)})).rgb - .5; float pico = smoothstep(.03, .19, mi.b + (m2.r - .5) * .11), hondo = smoothstep(.01, .15, -mi.b); w.z += pico; w.xy *= 1. - .9 * pico; w.y += hondo * .5;` : ''}
        vec2 uh = p / 2.3, uv2 = p / 3.1, ug = p / 1.7;
        // El nivel de textura se calcula una vez y vale para todas
        ${sorteo ? '' : 'vec3 dA = dFdx(vMundo), dB = dFdy(vMundo); float nm = nivelDe(dot(dA, dA), dot(dB, dB)), nv = nm + ladoDe(tH);'}
        ${sorteo ? `float az = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFase, vec2(.06711056, .00583715)))); vec2 gx = dFdx(p), gy = dFdy(p); bool amplio = az < .25 + .45 * lej; float eh = amplio ? 1. / 13.7 : 1. / 2.3, eb = amplio ? 1. / 17.3 : 1. / 3.1;
        vec3 h = vec3(.2), b = h, g = h; if (w.x > .015) h = textureGrad(tH, p * eh, gx * eh, gy * eh).rgb; if (w.y > .015) b = textureGrad(tB, p * eb, gx * eb, gy * eb).rgb; if (w.w > .004) g = textureGrad(tG, ug, gx / 1.7, gy / 1.7).rgb;` : !detalle ? `float lj2 = .25 + .75 * smoothstep(18., 74., dv); bool cerca = lj2 < .985; // el grano fino solo se distingue cerca: más allá basta con la lectura amplia
        vec3 h = vec3(.2), b = h, g = h;
        if (w.x > .015) { h = textureLod(tH, p / 13.7, nv - 3.776).rgb; if (cerca) h = mix(textureLod(tH, uh, nv - 1.202).rgb, h, lj2); }
        if (w.y > .015) { b = textureLod(tB, p / 17.3, nv - 4.113).rgb; if (cerca) b = mix(textureLod(tB, uv2, nv - 1.632).rgb, b, lj2); } if (w.w > .004) g = textureLod(tG, ug, nv - .766).rgb;` : `vec3 h = texture2D(tH, uh).rgb, b = texture2D(tB, uv2).rgb, g = vec3(.2); float lj3 = .25 + .45 * lej;
        if (w.x > .015) h = mix(h, textureLod(tH, p / 13.7, nv - 3.776).rgb, lj3); if (w.y > .015) b = mix(b, textureLod(tB, p / 17.3, nv - 4.113).rgb, lj3); if (w.w > .004) g = textureLod(tG, ug, nv - 1.1).rgb;`}
        // Roca: mezcla de proyecciones en los tres planos para disimular las uniones.
        vec3 an = abs(Nm);
        ${detalle ? `vec3 peso = pow(an, vec3(6.)); peso /= max(dot(peso, vec3(1.)), .001); peso = max(peso - .10, 0.); peso /= dot(peso, vec3(1.)); // lo que apenas asoma no se lee: casi todo el campo se queda en un solo plano
        ${sorteo ? 'float eje = fract(az * 7.13 + .37); peso = eje < peso.x ? vec3(1., 0., 0.) : eje < peso.x + peso.y ? vec3(0., 1., 0.) : vec3(0., 0., 1.);' : ''}
        // Los tres planos solo se leen donde asoma la roca
        vec3 pr = vMundo / 5.2, r = vec3(.2); bool pena = w.z > .004; ${sorteo ? 'vec3 dX = dFdx(pr), dY = dFdy(pr);' : 'float nr = nv - 2.65;'}
        ${sorteo ? `if (pena) { vec2 ur = peso.x > .5 ? pr.zy : peso.y > .5 ? pr.xz : pr.xy, ux = peso.x > .5 ? dX.zy : peso.y > .5 ? dX.xz : dX.xy, uy = peso.x > .5 ? dY.zy : peso.y > .5 ? dY.xz : dY.xy; float er = fract(az * 3.7 + .11) < .24 + .38 * lej ? .23 : 1.; r = textureGrad(tR, ur * er, ux * er, uy * er).rgb; }` : `if (pena) {
          vec3 roca = vec3(0.), veta = vec3(0.);
          if (peso.x > .02) { roca += textureLod(tR, pr.zy, nr).rgb * peso.x; veta += textureLod(tR, pr.zy * .23, nr - 2.12).rgb * peso.x; }
          if (peso.y > .02) { roca += textureLod(tR, pr.xz, nr).rgb * peso.y; veta += textureLod(tR, pr.xz * .23, nr - 2.12).rgb * peso.y; }
          if (peso.z > .02) { roca += textureLod(tR, pr.xy, nr).rgb * peso.z; veta += textureLod(tR, pr.xy * .23, nr - 2.12).rgb * peso.z; }
          r = mix(roca, veta, .24 + .38 * lej);
        }`}` : `vec2 ur = (an.y > max(an.x, an.z) * 1.1 ? p : an.x > an.z ? vMundo.zy : vMundo.xy) / 5.2;
        vec3 r = vec3(.2); if (w.z > .004) { r = textureLod(tR, ur * .23, nv - 4.499).rgb; if (lej < .98) r = mix(textureLod(tR, ur, nv - 2.379).rgb, r, .35 + .65 * lej); }` }
        // Mezcla por altura aparente: la hierba asoma entre las piedras
        vec4 al = vec4(dot(h, vec3(1.4)), dot(b, vec3(1.3)), dot(r, vec3(2.2)), dot(g, vec3(.9))) * .55 + w * 1.6; al *= step(vec4(.015), w);
        float mx = max(max(al.x, al.y), max(al.z, al.w)) - .32; w = max(al - mx, 0.); w /= w.x + w.y + w.z + w.w + 1e-4;
        vec3 seca = mix(vec3(1.), vec3(${C.seca}), smoothstep(.42,.68, m1.r));
        vec3 alb = h * seca * vec3(${C.h}) * w.x + b * mix(vec3(1.), seca, .5) * vec3(${C.b}) * w.y + r * vec3(${C.r}) * w.z + g * vec3(${C.g}) * w.w;
        // Corros de hierba más seca y más verde: sin ellos, de lejos el prado es un color plano
        alb *= mix(vec3(1.), mix(vec3(.50,.62,.46), vec3(1.22,1.10,.98), smoothstep(.30,.68, m2.g * .7 + m2.b * .3)), .75 * w.x);
        ${isla ? '{ float mon = smoothstep(.40, .54, m1.r * .55 + m2.r * .16 + m1.b * .10 + .10 + hondo * .13 - pico * .16) * smoothstep(45., 190., dv) * (w.x + w.y + w.z * .35) * (1. - vColor.a), copa = smoothstep(.36, .64, m1.g); alb = mix(alb, mix(vec3(.010, .017, .009), vec3(.050, .074, .026), copa * copa), mon * .90); gAO *= 1. - .45 * mon * (1. - copa); } if (vColor.a > .01) { float lu = dot(alb, vec3(.30,.55,.15)) / max(dot(w, vec4(.150,.135,.112,.250)), .02), cs = smoothstep(.30, 1.75, lu + (m2.r - .5) * .7); vec3 ne = mix(vec3(.0165,.0150,.0158), vec3(.104,.092,.086), cs * cs * .8 + .2 * cs) * (.74 + .52 * m2.g); alb = mix(alb, ne, vColor.a); gAO *= 1. - .40 * vColor.a * (1. - cs); }'
          : '{ float mon = smoothstep(.56, .70, m2.g * .62 + m1.b * .38) * smoothstep(18., 80., dv) * (w.x + w.y * .6); alb = mix(alb, vec3(.055, .064, .026), mon * .55); }'} // monte bajo lejano: manchas oscuras de matorral donde ya no llegan las matas de verdad
        alb *= .72 + .56 * m1.g; alb *= 1. - .30 * uMojado; ${isla ? 'alb *= mix(vec3(1.), vec3(.62, .70, .60), (w.x + w.y) * (1. - uNoche)); /* un prado se hace sombra a sí mismo: de día es más oscuro que el asfalto */ alb = mix(alb, alb * vec3(.50, .56, .50), hondo * .85); alb *= 1. + .16 * pico; gAO *= 1. - .40 * hondo;' : ''} diffuseColor.rgb *= alb;
        ${detalle ? `${sorteo ? 'float qu = fract(az * 5.3 + .71) * (w.x + w.y + w.w), sm = w.x + w.y + w.w; vec3 nh = vec3(.5, .5, .95) * sm; if (sm > .02 && lej < .9) nh = (qu < w.x ? textureGrad(tHn, uh, gx / 2.3, gy / 2.3) : qu < w.x + w.y ? textureGrad(tBn, uv2, gx / 3.1, gy / 3.1) : textureGrad(tGn, ug, gx / 1.7, gy / 1.7)).rgb * sm;' : 'vec3 nh = vec3(.5, .5, .95) * (w.x + w.y + w.w); if (dv < 90.) { if (w.x > .02) nh += (textureLod(tHn, uh, nv - 1.5).rgb - vec3(.5, .5, .95)) * w.x; if (w.y > .02) nh += (textureLod(tBn, uv2, nv - 1.95).rgb - vec3(.5, .5, .95)) * w.y; if (w.w > .02) nh += (textureLod(tGn, ug, nv - 1.1).rgb - vec3(.5, .5, .95)) * w.w; }'}
        vec3 nx = vec3(.5), ny = nx, nz = nx;
        ${sorteo ? 'if (pena && lej < .98) { if (peso.x > .02) nx = textureGrad(tRn, pr.zy, dX.zy, dY.zy).rgb; if (peso.y > .02) ny = textureGrad(tRn, pr.xz, dX.xz, dY.xz).rgb; if (peso.z > .02) nz = textureGrad(tRn, pr.xy, dX.xy, dY.xy).rgb; }'
          : 'if (w.z > .02 && dv < 110.) { if (peso.x > .02) nx = textureLod(tRn, pr.zy, nr).rgb; if (peso.y > .02) ny = textureLod(tRn, pr.xz, nr).rgb; if (peso.z > .02) nz = textureLod(tRn, pr.xy, nr).rgb; }'}
        gRug = mix(nh.z + dot(peso, vec3(nx.z, ny.z, nz.z)) * w.z, .95, .5);
        vec2 d = nh.xy * 2. - (w.x + w.y + w.w);
        vec3 relieve = vec3(0., nx.y - .5, nx.x - .5) * peso.x + vec3(ny.x - .5, 0., ny.y - .5) * peso.y
                     + vec3(nz.x - .5, nz.y - .5, 0.) * peso.z;
        float fino = uDetalle * (1. - smoothstep(24., 44., dv));
        if (fino > .01) {
          vec3 polvo = ${sorteo ? 'textureGrad(uArido, p * .79, dX.xz * 4.108, dY.xz * 4.108)' : 'textureLod(uArido, p * .79, nm - .34 + ladoDe(uArido))'}.rgb;
          float expuesto = fino * (w.w + .35 * (w.x + w.y));
          diffuseColor.rgb *= 1. + (polvo.b - .5) * expuesto * 1.3;
          d += (polvo.xy * 2. - 1.) * expuesto * .55;
        }
        gN = (vec3(d.x, 0., d.y) + 2. * w.z * relieve) * (1.1 - .6 * lej);
        gN -= Nm * dot(Nm, gN);` : 'gRug = .95; gN = vec3(0.);'} ${isla ? 'gN -= vec3(mi.x, 0., mi.y) * 3.4;' : ''} gRug = mix(gRug, .5, uMojado * .45);`,
      rugosidad: 'roughnessFactor = gRug;',
      normal: detalle || isla ? 'normal = normalize(normal + (viewMatrix * vec4(gN, 0.)).xyz);' : '',
    },
  });
}

// Firme de los atajos: pista de tierra con rodadas o losas de cemento. Se recorta donde empieza el asfalto de la pista.
export function materialAtajo(T, { detalle = true } = {}, t, firme) {
  const C = TINTES[t.ficha.paisaje], tierra = firme === 'tierra', A = tierra ? T.grava : T.hormigon, B = tierra ? T.bosque : T.asfalto2;
  return material({ color: 0xffffff, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, {
    clave: 'atajo' + firme + detalle + t.ficha.paisaje, luz: true, uniforms: { tA: { value: A.c }, tAn: { value: A.n }, tB: { value: B.c }, tH: { value: T.hierba.c } },
    parches: {
      vPars: 'attribute vec4 aRuta; attribute vec3 aDir; attribute float aBorde; varying vec4 vRuta; varying vec3 vDir; varying float vBorde;', vFin: 'vRuta = aRuta; vDir = aDir; vBorde = aBorde;',
      reflejo: REFLEJO_SUELO, fPars: 'varying vec4 vRuta; varying vec3 vDir; varying float vBorde; uniform sampler2D tA, tAn, tB, tH, uRuido; float gRug; vec2 gNor;' + GLSL_REFLEJO + AGUA, emision: LUZ_TRASERA,
      albedo: `vec2 q = vRuta.xy; vec4 r1 = texture2D(uRuido, q * .017), r2 = texture2D(uRuido, q * vec2(.11,.06) + .3); float medio = vRuta.z * .5;
        if (vBorde < .12 + ${tierra ? '(r2.g - .5) * 1.1' : '0.'}) discard;
        float carril = abs(abs(q.x) - 1.05), rod = smoothstep(.75, .15, carril + (r2.r - .5) * .35);` + (tierra ? `
        vec3 a = texture2D(tA, q / 2.1).rgb * vec3(${C.g}), b = texture2D(tB, q / 3.3 + .2).rgb * vec3(${C.b}), h = texture2D(tH, q / 2.6).rgb * vec3(${C.h});
        vec3 alb = mix(a, b, smoothstep(.40,.70, r1.r + (r2.b - .5) * .5) * .55); float centro = smoothstep(.62, .18, abs(q.x) + (r2.g - .5) * .5), orilla = smoothstep(medio - 1.9, medio - .3, abs(q.x) + (r2.r - .5) * 1.6);
        alb = mix(alb, h, max(centro * .55 * smoothstep(.42,.6, r1.g), orilla * .8)); ${t.ficha.mate ? 'alb = mix(alb, dot(a, vec3(.5)) * vec3(.34, .29, .27) * (1. + .5 * rod), clamp(vDir.z, 0., 1.)); ' : ''}alb *= 1. - .34 * rod; alb *= (.80 + .42 * r1.g) * vec3(.82,.76,.70);
        vec3 n = texture2D(tAn, q / 2.1).rgb; gNor = (n.xy * 2. - 1.) * (1.2 - .5 * rod); gRug = mix(n.z, .95, .6);
        if (uMojado > .01) { float ch = uMojado * charco(q, vRuta.z); alb *= 1. - .40 * uMojado * (.5 + .5 * ch); gRug = mix(gRug, .06, ch); gNor *= 1. - .94 * ch; }` : `
        vec3 a = texture2D(tA, q / 2.9).rgb, b = texture2D(tB, q / 3.7).rgb; vec3 alb = mix(a * vec3(.80,.77,.72), b, smoothstep(.52,.70, r1.r) * .8);
        vec2 lo = abs(fract(q / vec2(3.4, 4.) + vec2(.5, 0.)) - .5) * vec2(3.4, 4.); float junta = smoothstep(.045, .02, min(1.7 - lo.x, 2. - lo.y)); alb *= 1. - .55 * junta; alb *= 1. - .22 * rod; alb *= .74 + .5 * r1.g;
        alb *= 1. - .16 * smoothstep(.45,.75, r2.g) * smoothstep(.45,.6, r1.b); alb = mix(alb, alb * vec3(.55,.52,.46), smoothstep(medio - 1.1, medio, abs(q.x) + (r2.g - .5)) * .8);
        vec3 n = texture2D(tAn, q / 2.9).rgb; gNor = n.xy * 2. - 1.; gRug = mix(n.z, .85, .4) - .1 * rod;
        if (uMojado > .01) { float ch = uMojado * charco(q, vRuta.z); alb *= 1. - .35 * uMojado; gRug = mix(gRug, .06, ch); gNor *= 1. - .9 * ch; }`) + (detalle ? `
        if (uDetalle > .5) {
          vec3 grano = texture2D(${tierra ? 'uArido' : 'uPoro'}, q / 1.76).rgb;
          alb *= 1. + (grano.b - .5) * 1.45;
          gNor += (grano.xy * 2. - 1.) * gRug * .83 + ondas(q, uMojado * charco(q, vRuta.z));
        }` : '') + ' diffuseColor.rgb = alb;',
      rugosidad: 'roughnessFactor = clamp(gRug, .05, 1.);',
      normal: detalle ? '{ vec3 F = normalize(vec3(vDir.x, 0., vDir.y)), D = vec3(-F.z, 0., F.x); normal = normalize(normal + (viewMatrix * vec4((D * gNor.x + F * gNor.y) * .9, 0.)).xyz); }' : '',
    },
  });
}

export function crearCalzada(t, sol, luces, mat, pista = null) {
  const mallas = [], TROZO = 196, COLS = 9, aux = {}; // trozos largos: en el móvil pesan más las órdenes de dibujo que los vértices que se salen de la imagen
  for (let a = 0; a < t.n - (pista ? 1 : 0); a += TROZO) {
    const filas = Math.min(TROZO, t.n - a - (pista ? 1 : 0)) + 1, borde = pista && new Float32Array(filas * COLS), nv = filas * COLS;
    const p = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), ruta = new Float32Array(nv * 4), dir = new Float32Array(nv * 3), idx = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < COLS; c++) {
      const i = (a + f) % t.n, k = f * COLS + c, tot = t.ancho[i] / 2 + .7, d = (c / (COLS - 1) * 2 - 1) * tot, P = punto(t, i, d, pista ? .02 : 0);
      p.set(P, k * 3); if (pista) { localizar(pista, P[0], P[2], -1, aux); borde[k] = Math.abs(aux.d) - pista.ancho[aux.i] / 2; }
      const pe = Math.tan(t.peralte[i]), pd = t.pend[i], nx = -pd * t.tx[i] - pe * t.tz[i], nz = -pd * t.tz[i] + pe * t.tx[i], l = hipo(nx, 1, nz);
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
  const ve = info.verde || 0, roca = Math.min(1, suave(info.isla ? .36 + .24 * ve : .42, info.isla ? .74 + .52 * ve : .85, pe * (1 + ve * (m * .5 + n * .5 - .5))) + (monte && !info.isla ? suave(.70, .82, n) * .7 : 0)), playa = suave(3.2, 1.2, h), arcen = info.isla ? .8 * suave(1.1, .1, e + (m - .5) * .9) : suave(2.3, .5, e + (m - .5) * 1.4); // en la isla la hierba llega casi hasta el asfalto
  if (lava) { w[0] = .75 * suave(.52, .74, n); w[1] = 1.05 - .5 * suave(.55, .75, n); w[3] = .25 * suave(.6, .8, m); }
  else if (monte) { w[0] = .22 + .4 * m; w[1] = .95 + .3 * n; w[3] = .02; }
  else if (zona === 'costa') { w[0] = info.isla ? .80 * (.5 + n) : .55 * (.4 + n); w[1] = .15; w[3] = info.isla ? .10 + .22 * m : .30 + .35 * m; }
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
    if (q && q.zona === 'tunel' && q.dist < MURO && relieve.hastaBoca(q.i) < 24) return relieve.altura(x, z); // aquí se dibuja la tierra cosida a la boca, más fina que la cuadrícula
    if (q || b) {
      let e = q ? q.dist - t.ancho[q.i] / 2 - .55 : 99, zo = q?.zona, i = q?.i, d = q?.d, V = vias[0]; if (b && b.e - .55 < e) { e = b.e - .55; zo = zonaEn(b.a, b.i); i = b.i; d = b.d; V = vias[1 + b.a.indice]; if (zo === 'puente' || zo === 'tunel') zo = 'montana'; }
      if (e < 24 && zo !== 'puente' && zo !== 'tunel') { const T = V.TAL[d < 0 ? -1 : 1].P, f = Math.floor(i / 2) % V.F, g = Math.max(0, e); let k = 0; while (k < NE - 2 && E[k + 1] < g) k++; const a = (g - E[k]) / (E[k + 1] - E[k]), v = (f * NE + k) * 3 + 1; return T[v] + (T[v + 3] - T[v]) * a; }
    }
    const gx = Math.max(0, Math.min(nx - 1.001, (x - X0) / P)), gz = Math.max(0, Math.min(nz - 1.001, (z - Z0) / P)), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * (nx + 1) + i;
    return u > v ? H[k] + (H[k + 1] - H[k]) * u + (H[k + nx + 2] - H[k + 1]) * v : H[k] + (H[k + nx + 1] - H[k]) * v + (H[k + nx + 2] - H[k + nx + 1]) * u;
  }
  function construir(sol, luces, mat) {
    const mallas = [], TROZO = 98;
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
    for (const { i, dir } of relieve.bocas) {
      // La orilla llega hasta el pie del muro
      const f = dir < 0 ? Math.floor((i - 1) / 2) : Math.ceil(i / 2) % vias[0].F;
      for (const lado of [-1, 1]) { const T = vias[0].TAL[lado], p = [], wv = [], cv = [], idx = []; for (let r = 0; r < 2; r++) for (let k = 0; k < NE; k++) { const v = f * NE + k, q = r ? punto(t, i, lado * (t.ancho[libreDe(t, i)] / 2 + .55 + E[k])) : null; p.push(q ? q[0] : T.P[v * 3], T.P[v * 3 + 1], q ? q[2] : T.P[v * 3 + 2]); wv.push(...T.W.subarray(v * 4, v * 4 + 4)); cv.push(...T.C.subarray(v * 3, v * 3 + 3)); if (r && k) idx.push(k - 1, NE + k - 1, NE + k, k - 1, NE + k, k); } malla(p, wv, cv, idx, true); }
      // Y la tierra de encima se apoya detrás: tapa el hueco que la cuadrícula deja a la calzada
      const S = [0, 2, 4, 8, 12, 16, 20, 24], NU = 25, p = [], wv = [], cv = [], idx = [];
      S.forEach((s, r) => { for (let u = 0; u < NU; u++) { const d = -MURO + 2 * MURO * u / (NU - 1), j = i - dir * Math.round(s / t.paso), q = punto(t, j, d), k = libreDe(t, i), y = s ? relieve.altura(q[0], q[2], info) : t.y[k] + altoTierra(t.ancho[k], d); p.push(q[0], y, q[2]); const n = r * NU + u, a = Math.max(0, n - NU), pe = r ? Math.abs(y - p[a * 3 + 1]) / Math.max(1, s - S[r - 1]) : .2; info.roca = Math.min(info.roca, .3); pesos('montana', info, q[0], q[2], y, pe, 30, w, c); wv.push(...w); cv.push(...c); if (r && u) idx.push(n - NU - 1, n - 1, n, n - NU - 1, n, n - NU); } });
      malla(p, wv, cv, idx, true);
    }
    const TX = 50, TZ = 46;
    for (let bj = 0; bj < nz; bj += TZ) for (let bi = 0; bi < nx; bi += TX) {
      const p = [], wv = [], cv = [], idx = [], an = Math.min(TX, nx - bi) + 1, alto = Math.min(TZ, nz - bj) + 1;
      for (let j = 0; j < alto; j++) for (let i = 0; i < an; i++) {
        const gi = bi + i, gj = bj + j, k = gj * (nx + 1) + gi, x = X0 + gi * P, z = Z0 + gj * P; p.push(x, H[k], z);
        const pe = hipo(HV[Math.min(N - 1, k + (gi < nx ? 1 : -1))] - HV[k], HV[k + (gj < nz ? nx + 1 : -nx - 1)] - HV[k]) / P; info.roca = RO[k]; pesos(zonas[k], info, x, z, HV[k], pe, ES[k], w, c); wv.push(...w); cv.push(...c);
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
    const [e0, h0] = perfil[q], [e1, h1] = perfil[q + 1], de = e1 - e0, dh = h1 - h0, l = hipo(de, dh) || 1, v0 = dist, v1 = dist += l;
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
