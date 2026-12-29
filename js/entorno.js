// Todo lo que rodea la carretera: bordes, pueblo, puerto, túnel, puente, palmeras, mar, cielo y volcán.
import { senasDeAtajo } from './senas.js';
import { BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, LinearFilter, Mesh, PlaneGeometry, RedFormat, ShaderMaterial, SphereGeometry, Vector4 } from './three.min.js';
import { GLSL_CIELO, GLSL_FOTO, GLSL_REFLEJO, material, uniformes } from './materiales.js';
import { GLSL_PBR, PBR } from './pbr.js';
import { Malla } from './malla.js';
import { localizar } from './trazado.js';
import { crearCiudad, crearTranvia, ESTILOS } from './ciudad.js';
import { materialFachada, materialLetreros } from './fachadas.js';
import { azar, cresta, fbm, suave } from './ruido.js';
import { postesDe } from './destruccion.js';
import { REFLEJO_SUELO, extruir, libreDe, punto, zonaEn } from './carretera.js';
import { ROTULOS, texturaMeta, texturaRotulos, texturaVallas, VALLAS } from './texturas.js';

const por = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0];
const HORMIGON = [.40, .385, .355], ACERO = [.50, .51, .52, .85], OSCURO = [.055, .057, .06, .3], BLANCO = [.72, .70, .66], CORAL = [.62, .115, .05], VERDE = [.02, .26, .25];
const CAPAS = ['gen', 'fac', 'tej', 'ace', 'rot', 'val', 'hoja', 'tro', 'edi', 'neo'];

// Semáforo de salida: cada foco lleva su número en el color
export const materialSalida = () => material({ vertexColors: true }, {
  clave: 'salida', parches: {
    fPars: 'uniform float uCuenta;',
    emision: `float rojo = step(vColor.r, 3. + uCuenta) * (1. - step(0., uCuenta));
      float verde = step(0., uCuenta) * (1. - step(4., uCuenta));
      diffuseColor.rgb = vec3(.015);
      totalEmissiveRadiance = vec3(9.,.04,.01) * rojo + vec3(.02,6.,1.4) * verde;`,
  },
});

// Materiales de lo construido: los comparten los circuitos y la ciudad abierta
export function materialesEntorno(T, urbe, ligero = false) {
  const mundo = { vPars: 'varying vec3 vMundo; varying vec3 vNorM;', vFin: 'vMundo = position; vNorM = normal;' };
  const M = {
    // Hormigón, pintura y metal: el mismo material con desgaste en proyección triple
    gen: material({ vertexColors: true, roughness: .8, metalness: 0 }, { clave: 'gen', luz: true, emi: true, parches: {
      // Qué es cada cosa sale de su color y de cuánto metal lleva: chapa pintada, madera, muro pintado u hormigón
      vPars: 'varying vec3 vMundo; varying vec3 vNorM; varying float vCapa;', vFin: `vMundo = position; vNorM = normal; { float mt = 1. - aSol.w, mx = max(color.r, max(color.g, color.b)), sa = (mx - min(color.r, min(color.g, color.b))) / max(mx, .01);
        vCapa = mt > .10 ? ${PBR.pintura} : mt > .034 && mt < .045 ? ${PBR.canto} : mt > .022 && mt < .033 ? ${PBR.volcanica} : sa > .34 && sa < .74 && mx < .56 && color.r > color.g * 1.14 && color.g > color.b * 1.18 ? ${PBR.madera} : sa > .30 ? ${PBR.revoco} : ${PBR.hormigon}; }`,
      fPars: 'varying vec3 vMundo; varying vec3 vNorM; varying float vCapa; uniform sampler2D uRuido; float gMet, gDes; vec3 gHorm;' + GLSL_PBR,
      albedo: `vec3 an = abs(vNorM); float ca = floor(vCapa + .5); vec2 um = pbCara(vMundo, vNorM), ug = um * PB_M[int(ca)]; gMet = 1. - vSol.w; vec4 pc = pbC(ug, ca), pn = pbNcerca(ug, ca, length(vCalima)), ma = texture2D(uRuido, um * .057);
        float roto = step(${PBR.pintura} - .5, ca) * step(ca, ${PBR.pintura} + .5) * smoothstep(.74, .84, ma.g * .7 + (1. - pc.a) * .5 + ma.b * .3); // la pintura salta y sale el óxido
        diffuseColor.rgb *= mix(vec3(1.), pc.rgb * mix(vec3(1.), pc.rgb, .4), gMet > .1 ? .8 : 1.) * (.80 + .42 * ma.r); gAO *= pc.a; gDes = pn.b; vec2 gr = (pn.xy * 2. - 1.) * (1.5 + .3 * step(ca, .5));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.115,.055,.028) * pc.rgb / max(vColor.rgb, vec3(.03)), roto); gMet *= 1. - .9 * roto;
        gHorm = an.y > max(an.x,an.z) ? vec3(gr.x,0.,gr.y) : an.x > an.z ? vec3(0.,gr.y,gr.x) : vec3(gr.x,gr.y,0.);
        float humedo = uMojado * (1. - gMet) * vSol.z; diffuseColor.rgb *= 1. - .25 * humedo; gDes = mix(gDes, .92, roto) - humedo * .27;`,
      rugosidad: 'roughnessFactor = clamp(mix(gDes + .05, .14 + .62 * gDes, smoothstep(.05, .3, gMet)), .16, .97);', metal: 'metalnessFactor = gMet;',
      normal: 'normal = normalize(normal + mat3(viewMatrix) * gHorm);',
    } }),
    // Fachadas: el alfa separa pared y carpintería; donde la textura es cristal se ve una habitación y el cielo reflejado
    fac: material({ vertexColors: true, roughness: .8, map: T.fachadas_c }, { clave: 'fac', luz: true, uniforms: { tN: { value: T.fachadas_n }, } , parches: {
      ...mundo, fPars: `varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D tN, uRuido; ${GLSL_PBR} vec3 gNf; float gVid = 0.; ${GLSL_FOTO}`,
      albedo: `vec4 cf = texture2D(map, vMapUv); vec2 uw = vec2(abs(vNorM.x) > .7 ? vMundo.z : vMundo.x, vMundo.y); vec4 rv4 = pbC(uw / 2.4, ${PBR.revoco}), rn4 = pbNcerca(uw / 2.4, ${PBR.revoco}, length(vCalima)); vec3 rv = rv4.rgb; gAO *= mix(1., rv4.a, cf.a); vec4 ma = texture2D(uRuido, uw * .031);
        float mugre = smoothstep(.45,.75, texture2D(uRuido, uw * vec2(.11,.012)).g); gNf = texture2D(tN, vMapUv).rgb; gNf.xy += (rn4.xy - .5) * 1.3 * cf.a; float luzV = fract(vSol.w * 7.31), azV = fract(vSol.w * 3.77);
        diffuseColor.rgb = mix(cf.rgb, vColor.rgb * mix(rv, vec3(1.), .15) * (.88 + .20 * ma.r) * (1. - .16 * mugre) * (1. - .08 * smoothstep(.55,.7, ma.g)), cf.a);
        vec3 Ng = normalize(vNorM), Tg = normalize(cross(vec3(0.,1.,0.), Ng)), Vg = normalize(vCalima); float jamba = 0.;
        // Fondo de verdad: el cristal va 17 cm metido, así que de lado se ve el canto del muro; y postigos, repisas y balcones dan su sombra en la pared
        { vec2 gx = dFdx(vMapUv), gy = dFdy(vMapUv), K = vec2(.03788, .07813); float nm = max(0., .5 * log2(max(dot(gx, gx), dot(gy, gy)) + 1e-12) + 10.6); vec2 cel = floor(vMapUv * vec2(8.,4.)); float dl = length(vCalima);
          if (dl < 95.) {
            if (cf.a < .5 && gNf.z < .11 && dot(cf.rgb, vec3(.333)) < .11) { vec2 u2 = vMapUv + vec2(dot(Vg, Tg), Vg.y) / max(-dot(Vg, Ng), .16) * .17 * K; if (floor(u2 * vec2(8.,4.)) == cel) jamba = textureLod(map, u2, nm).a * smoothstep(95., 70., dl); }
            float cs = dot(uSol, Ng); if (cf.a > .5 && cs > .06 && uNoche < .9) { vec2 q = vec2(dot(uSol, Tg), uSol.y) / cs; q *= min(1., 2.6 / length(q)) * .15; vec2 u2 = vMapUv + q * K; if (floor(u2 * vec2(8.,4.)) == cel) { vec4 s2 = textureLod(map, u2, nm); gSol *= 1. - .85 * (1. - s2.a) * step(.14, textureLod(tN, u2, nm).z) * smoothstep(95., 70., dl); } }
          }
          if (jamba > .01) { diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb * .62, jamba); gSol *= 1. - .6 * jamba; gNf = mix(gNf, vec3(.5,.5,.85), jamba); }
        }
        float vid = (1. - cf.a) * (1. - smoothstep(.075,.12, gNf.z)) * step(dot(cf.rgb, vec3(.333)), .11) * (1. - jamba), cor = (1. - cf.a) * (1. - smoothstep(.12,.16, gNf.z)) * (1. - step(dot(cf.rgb, vec3(.333)), .11));
        float enc = step(1. - .52 * uNoche, luzV); vec3 calor = mix(vec3(1.,.62,.28), vec3(.85,.90,1.), step(.8, azV));
        if (vid > .01) {
          vec2 c0 = fract(vMapUv * vec2(8.,4.)); vec3 rd = vec3(dot(Vg, Tg) / 3.3, Vg.y / 3.2, max(-dot(Vg, Ng), .04) / 3.6), inv = 1. / (abs(rd) + 1e-4);
          vec3 q3 = vec3((rd.x > 0. ? 1. - c0.x : c0.x), (rd.y > 0. ? 1. - c0.y : c0.y), 1.) * inv; float tm = min(q3.x, min(q3.y, q3.z)); vec3 h = vec3(c0, 0.) + rd * tm;
          vec3 par = mix(vec3(.42,.36,.29), vec3(.30,.34,.36), azV), cuarto = tm == q3.y ? (rd.y > 0. ? vec3(.50) : vec3(.20,.12,.07)) : par * (tm == q3.x ? .75 : 1.);
          if (tm == q3.z) cuarto = mix(cuarto, vec3(.12,.09,.07), step(h.y, .32 + .25 * fract(azV * 9.)) * step(abs(h.x - .3 - .4 * luzV), .24));
          cuarto *= mix(.16 * exp(-h.z * 1.6), 1., 0.);
          float rf = .045 + .955 * pow(1. - max(-dot(Vg, Ng), 0.), 5.); vec3 Rg = reflect(Vg, Ng + (Tg * (ma.b - .5) + vec3(0.,ma.a - .5,0.)) * .012);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.004), vid); vec3 amb = cieloDifuso(Ng) * 1.6;
          totalEmissiveRadiance += vid * (cuarto * amb * (1. - enc) + cuarto * 6. * calor * enc * 1.35 + min(cieloFoto(normalize(vec3(Rg.x, abs(Rg.y) + .03, Rg.z)), 3.), vec3(3.)) * (rf + .07) * vSol.y); gVid = vid;
        }
        totalEmissiveRadiance += cor * enc * calor * cf.rgb * .9 * uNoche;`,
      rugosidad: 'roughnessFactor = mix(clamp(gNf.z, .06, 1.), .9, gVid);', normal: '{ vec3 N = normalize(vNorM), Tt = normalize(cross(vec3(0.,1.,0.), N)); vec2 d = gNf.xy * 2. - 1.; normal = normalize((viewMatrix * vec4(Tt * d.x + vec3(0.,1.,0.) * d.y + N * max(.2, 1. - dot(d,d) * .5), 0.)).xyz); }',
    } }),
    tej: material({ map: T.tejas.c, vertexColors: true, roughness: .85 }, { clave: 'tej', luz: true, uniforms: { tTeja: { value: T.tejas.n } }, parches: { ...mundo, fPars: 'varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D uRuido, tTeja;', normal: 'vec3 nTeja = texture2D(tTeja, vMapUv).rgb; normal = normalize(normal + mat3(viewMatrix) * vec3(nTeja.x - .5, 0., nTeja.y - .5));', rugosidad: 'roughnessFactor = texture2D(tTeja, vMapUv).b * (1. - .42 * uMojado);', albedo: 'diffuseColor.rgb *= vec3(1.05,.92,.84) * (.75 + .5 * texture2D(uRuido, vMundo.xz * .04).g);' } }),
    // Acera. uv: a lo largo y desde el bordillo (menos de 100), en anillos de plaza (500 y pico) o en metros del mundo (más de 1000)
    ace: material({ roughness: .9 }, { clave: 'ace', luz: true, uniforms: { tA: { value: T.acera.c }, tAn: { value: T.acera.n } }, parches: { vPars: 'varying vec2 vU2;', vFin: 'vU2 = uv;', fPars: 'varying vec2 vU2; uniform sampler2D tA, tAn, uRuido; float gLosa, gAgua, gPiedra = 0.;' + GLSL_REFLEJO,
      albedo: `diffuseColor.rgb = texture(tA, vU2 / 2.6, uSesgo - .8).rgb * (.72 + .5 * texture2D(uRuido, vU2 * .05).r);
        { vec2 lo = vU2 / 2.6 * vec2(3., 6.); lo.y = floor(lo.y); lo.x = floor(lo.x + .5 + .5 * mod(lo.y, 2.)); vec4 so = texture2D(uRuido, vU2 * .21 + .4); float pie = fwidth(vU2.x) + fwidth(vU2.y), lejos = smoothstep(.10, .45, pie), e = pie * .5;
        // Cada losa de la fotografía con su tono; chicles, goteos y polvo por encima
        gLosa = mix(fract(sin(dot(lo, vec2(12.99, 78.23))) * 437.58), .5, lejos); float mota = smoothstep(.71, .74, texture2D(uRuido, vU2 * .83).b) * (1. - lejos); diffuseColor.rgb *= (.84 + .32 * gLosa) * (.80 + .36 * smoothstep(.30, .62, so.g)) * (1. - .42 * mota);
        if (vU2.y < .70) { // bordillo de granito en piezas de un metro y cenefa de adoquín de basalto
          float d = vU2.y, tn = fract(sin(floor(vU2.x) * 12.9898) * 437.58), ju = smoothstep(.484 - e, .494, abs(fract(vU2.x) - .5)) * (1. - lejos); gPiedra = 1. - smoothstep(.30 - e, .30 + e, d);
          vec3 gra = vec3(.34, .33, .305) * (.80 + .34 * tn) * (.78 + .42 * so.r) * (1. - .55 * ju) * (1. + .30 * (1. - smoothstep(.0, .05 + e, d))) * (1. - .45 * smoothstep(.27, .30, d) * (1. - lejos));
          vec2 ad = vec2(vU2.x, d) * vec2(8., 9.4); ad.x += .5 * mod(floor(ad.y), 2.); vec2 fa = abs(fract(ad) - .5); float ta = mix(fract(sin(dot(floor(ad), vec2(12.99, 78.23))) * 437.58), .5, lejos), ja = smoothstep(.36, .46, max(fa.x, fa.y)) * (1. - lejos);
          vec3 ado = vec3(.088, .086, .090) * (.65 + .75 * ta) * (1. - .55 * ja); diffuseColor.rgb = mix(mix(ado, diffuseColor.rgb, smoothstep(.62 - e, .62 + e, d)), gra, gPiedra); gLosa = mix(gLosa, .8, 1. - smoothstep(.62 - e, .62 + e, d));
        } else if (vU2.y > 400. && vU2.y < 900.) { // plaza: anillos claros y negros
          float b = (vU2.y - 500.) / 3.9, f = abs(fract(b) - .5), w = e / 3.9, an = smoothstep(.40 - w, .40 + w, f); diffuseColor.rgb *= mix(mod(floor(b), 2.) > .5 ? vec3(1.10, 1.02, .90) : vec3(.88, .90, .96), vec3(.30, .29, .30), an); }
        /* en lo hondo se queda el agua */ gAgua = uMojado * smoothstep(.50, .66, so.r * .45 + texture2D(uRuido, vU2 * .057).g * .55 + (gLosa - .5) * .08) * (1. - gPiedra); }`,
      rugosidad: 'roughnessFactor = mix(texture2D(tAn, vU2 / 2.6).z, .62, gPiedra) * (1. - (.50 + .30 * gLosa) * uMojado); roughnessFactor = mix(roughnessFactor, .085, gAgua); diffuseColor.rgb *= 1. - .42 * uMojado - .16 * gAgua;', reflejo: REFLEJO_SUELO,
      normal: 'vec2 da = texture2D(tAn, vU2 / 2.6).xy - .5; normal = normalize(normal + mat3(viewMatrix) * vec3(da.x,0.,da.y) * (1. - .92 * gAgua) * (1. - .8 * gPiedra));' } }),
    rot: material({ map: texturaRotulos(), roughness: .6 }, { clave: 'rot', luz: true }), val: material({ map: texturaVallas(), roughness: .55 }, { clave: 'val', emi: true, parches: { emision: 'totalEmissiveRadiance *= diffuseColor.rgb;' } }),
    hoja: material({ map: T.hoja, alphaTest: .23, alphaToCoverage: true, side: DoubleSide, vertexColors: true }, { tipo: 'lam', trasluz: .24, clave: 'palma', luz: true, faros: false, parches: { vFin: 'transformed.xz += sin(uTiempo * 1.7 + position.x * .4 + position.z * .3) * .10 * uv.x;', albedo: 'diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, .66) * .88;', normal: 'normal = normalize(vNormal);' } }),
    tro: material({ map: T.palma }, { tipo: 'lam', clave: 'tro', luz: true, faros: false, parches: { fPars: GLSL_PBR, albedo: `vec4 cz = pbN(vMapUv, ${PBR.palmera});`, normal: 'normal = pbNormal(normal, -vViewPosition, vMapUv, (cz.xy * 2. - 1.) * 1.2);' } }), ...(urbe ? { edi: materialFachada(T, ligero), neo: materialLetreros() } : {}),
  };
  return M;
}

export function crearEntorno(t, suelo, relieve, luces, sol, ligero = false, piezas = 1) {
  const NS = 22, r = azar(77), mallas = [], F = t.ficha, noche = uniformes.uFarolas.value, blanco = F.paisaje === 'malpais', lamparas = [], urbe = ESTILOS[F.estilo]; let ciudad = null, tranvia = null, apagaHalo = null, matPoste = null;
  const sectores = Array.from({ length: NS }, () => Object.fromEntries(CAPAS.map(k => [k, new Malla()])));
  const sec = i => sectores[Math.floor((((i % t.n) + t.n) % t.n) / t.n * NS)];
  const cada = (metros, fn) => { const p = Math.round(metros / t.paso); for (let i = 0, k = 0; i < t.n - p * .5; i += p, k++) fn(i, k); };
  const rumbo = (i, v = t) => { const k = libreDe(v, i); return Math.atan2(v.tx[k], v.tz[k]); };
  const secDe = (v, i) => v === t ? sec(i) : sec(Math.round(v.sm[libreDe(v, i)] / t.paso)); // un atajo reparte sus piezas entre los sectores de la pista
  const enAtajo = (P, margen) => !!t.junto(P[0], P[2], margen);
  // Tramos de borde sin desvíos entre dos índices
  const cerrados = (v, lado, a, b, que = 'barrera') => { const O = v.abierto[que][lado], sal = []; let ini = -1; for (let i = a; i <= b; i++) { const abre = O[libreDe(v, i)]; if (!abre && ini < 0) ini = i; if ((abre || i === b) && ini >= 0) { const f = abre ? i - 1 : i; if (f > ini) sal.push([ini, f]); ini = -1; } } return sal; };
  const huella = []; // discos ocupados
  const cabe = (x, z, rad, margen = 2.5) => {
    for (const j of t.cercanos(x, z, rad + 22)) if (Math.hypot(t.x[j] - x, t.z[j] - z) < rad + t.ancho[j] / 2 + margen) return false;
    if (t.junto(x, z, rad + Math.min(margen, 1.6))) return false;
    for (const h of huella) if (Math.hypot(h[0] - x, h[1] - z) < rad + h[2]) return false;
    return true;
  };

  const lz = {}, enPista = P => { localizar(t, P[0], P[2], -1, lz); return Math.abs(lz.d) < t.ancho[lz.i] / 2 + 1.1; };

  // --- Farolas y postes de la luz ---------------------------------------
  // Los postes son piezas que se tumban (postes.js); aquí solo se ponen sus luces
  if (noche) for (const f of postesDe(t)) { const c = Math.cos(f.rumbo), n = Math.sin(f.rumbo), x = f.x + c * f.lado * 2, y = f.y + 8.95, z = f.z - n * f.lado * 2; luces.poner(x, y, z, 620 * noche * f.fuerza, 410 * noche * f.fuerza, 220 * noche * f.fuerza, { alcance: 46 }); lamparas.push([x, y, z]); }
  let ultimo = null;
  cada(44, i => { // tendido de madera por el monte
    const z = zonaEn(t, i), w = t.ancho[i] / 2;
    if (z !== 'montana' && z !== 'costa') { ultimo = null; return; }
    const P = punto(t, i, -(w + 5.5)); if (enAtajo(P, 1)) return; P[1] = suelo.altura(P[0], P[2]) - .3; const m = sec(i).gen, a = rumbo(i), C = [P[0], P[1] + 8.4, P[2]], M = [.20, .145, .10];
    m.tubo(P, C, .15, .11, 7, M); m.caja(C[0], C[1] - .7, C[2], 1.7, .12, .12, a, M, { base: true });
    const pu = [-.75, 0, .75].map(d => [C[0] + Math.cos(a) * d, C[1] - .42, C[2] - Math.sin(a) * d]);
    for (const p of pu) m.tubo([p[0], p[1] - .16, p[2]], p, .045, .06, 5, [.55, .57, .55]);
    if (ultimo) pu.forEach((p, q) => { const o = ultimo[q]; let an = o; for (let k = 1; k <= 5; k++) { const f = k / 5, s = [o[0] + (p[0] - o[0]) * f, o[1] + (p[1] - o[1]) * f - Math.sin(f * Math.PI) * .9, o[2] + (p[2] - o[2]) * f]; m.tubo(an, s, .014, .014, 3, [.03, .03, .03]); an = s; } });
    ultimo = pu; huella.push([P[0], P[2], .5]);
  });

  // --- Barreras ----------------------------------------------------------
  const tramos = [];
  for (let i = 0, ini = 0; i <= t.n; i++) if (i === t.n || t.zona[i] !== t.zona[ini]) { tramos.push([ini, i, zonaEn(t, ini)]); ini = i; }
  // Sin guardarraíles: bordillo en los pueblos, pretil de obra en el puente y una mota baja de tierra o de piedra en el monte
  const bordillo = [[.02, 0], [.05, .15], [.50, .16]], mota = [[0, -.35], [.20, .10], [.55, .25], [.95, .27], [1.5, .12], [2.1, -.6]], TIERRA = blanco ? [.085, .074, .070] : F.paisaje === 'niebla' ? [.085, .075, .045] : [.20, .145, .085];
  const deTierra = i => por(TIERRA, .72 + .6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53)));
  const LINEA = urbe && new Color(urbe.linea), JERSEY = urbe ? [.13, .13, .14] : i => Math.floor(i * t.paso / 3) % 2 ? por(HORMIGON, 1.15) : por(HORMIGON, .8);
  for (const [a, b, z] of tramos) for (const lado of [-1, 1]) for (let q0 = a; q0 < b; q0 += 60) if (z === 'puerto' || z === 'ciudad') for (const [q, f] of cerrados(t, lado, q0, Math.min(b, q0 + 60))) { extruir(sec(q0).gen, t, q, f, lado, bordillo, JERSEY); if (urbe) extruir(sec(q0).gen, t, q, f, lado, [[.07, .164], [.15, .166]], [0, 0, 0], { emi: [LINEA.r * 3.4, LINEA.g * 3.4, LINEA.b * 3.4] }); }
  for (const [a, b, z] of tramos) for (const lado of [-1, 1]) for (let q0 = a; q0 < b; q0 += 60) for (const [q, f] of cerrados(t, lado, q0, Math.min(b, q0 + 60), z === 'puerto' || z === 'ciudad' ? 'acera' : 'barrera')) {
    const S = sec(q0), m = S.gen;
    if (z === 'puerto' || z === 'ciudad') {
      extruir(S.ace, t, q, f, lado, [[.5, .13], [z === 'puerto' && lado > 0 ? 12.6 : urbe ? 9.4 : 7.6, .16]], [1, 1, 1]);
      if (z === 'puerto' && lado > 0) { extruir(m, t, q, f, lado, [[12.6, .16], [12.6, .34], [13.5, .34], [13.5, -5]], por(HORMIGON, 1.1)); extruir(m, t, q, f, -lado, [[-t.ancho[q] - 13.5, .34], [-t.ancho[q] - 13.5, -5]], por(HORMIGON, .8)); }
      else if (!urbe) extruir(m, t, q, f, lado, [[7.6, .16], [7.6, -.5]], HORMIGON);
    } else if (z === 'puente') {
      extruir(m, t, q, f, lado, [[.02, 0], [.04, .7], [.36, .7], [.4, -1.3]], HORMIGON);
      for (const h of [.98, 1.26]) extruir(m, t, q, f, lado, [[.14, h], [.12, h + .05], [.2, h + .09], [.26, h + .02], [.14, h]], ACERO);
    } else if (z === 'lava') { // cordón de picón con mojones encalados
      extruir(m, t, q, f, lado, mota, deTierra, { paso: 1 });
    } else if (z !== 'tunel') {
      extruir(m, t, q, f, lado, mota, deTierra, { paso: 1 });
    }
  }
  cada(4, (i, k) => {
    const z = zonaEn(t, i);
    for (const lado of [-1, 1]) {
      if (t.abierto.barrera[lado][i]) continue; const w = t.ancho[i] / 2, m = sec(i).gen;
      if ((z === 'montana' || z === 'costa') && k % 5 === 0) m.caja(...punto(t, i, lado * (w + .8), -.3), .12, 1.15, .10, rumbo(i), [.80, .79, .74]); // hitos
      if (z === 'lava' && k % 3 === 0) m.caja(...punto(t, i, lado * (w + .75), .0), .42, .56, .52, rumbo(i) + Math.sin(i) * .1, [.74, .72, .67]);
      if (z === 'puente') m.caja(...punto(t, i, lado * (w + .2), .7), .08, .62, .1, rumbo(i), ACERO);
      if (k % 5 === 0 && (z === 'montana' || z === 'costa')) m.caja(...punto(t, i, lado * (w + .73), .62), .05, .13, .11, rumbo(i), lado < 0 ? [.75, .30, .02] : [.65, .06, .03]);
    }
  });

  // Paneles de curva: verde azulado si es rápida, coral si hay que frenar
  cada(11, i => {
    const c = t.curva[i], z = zonaEn(t, i); if (Math.abs(c) < 1 / 175 || z === 'tunel') return;
    const lado = c > 0 ? -1 : 1, col = Math.abs(c) > 1 / 95 ? CORAL : VERDE, m = sec(i).gen, w = t.ancho[i] / 2, a = rumbo(i), P = punto(t, i, lado * (w + .85), 1.0), g = a + lado * -.35; if (enAtajo(P, 1.2)) return;
    m.caja(P[0], P[1] - .1, P[2], 1.5, 1.15, .05, g, BLANCO, { base: true });
    for (const o of [-.5, .5]) { const q = [P[0] + Math.cos(g) * o, 0, P[2] - Math.sin(g) * o]; m.tubo([q[0], P[1] - 1.8, q[2]], [q[0], P[1] + .8, q[2]], .035, .035, 6, ACERO); }
    const cp = Math.cos(g), sp = Math.sin(g), dir = c > 0 ? -1 : 1, en = (u, v) => [P[0] + cp * u - sp * .034, P[1] + v, P[2] - sp * u - cp * .034];
    for (const o of [-.42, .02]) for (const [v0, v1, u0, u1] of [[.02, .47, 0, .34], [.47, .92, .34, 0]]) { const x0 = o + u0, x1 = o + u1, gr = .24, pts = [en(dir * x0, v0), en(dir * (x0 + gr), v0), en(dir * (x1 + gr), v1), en(dir * x1, v1)]; m.cara(...(dir > 0 ? pts.reverse() : pts), col); }
  });

  // --- Atajos: barreras propias, remates en las bocas y marcas discretas ---
  const MADERA = [.30, .20, .12], AMBAR = [.86, .47, .05];
  for (const A of t.atajos) {
    const urbano = !A.tierra, lava = F.paisaje === 'malpais';
    for (const lado of [-1, 1]) for (const [q, f] of cerrados(A, lado, 0, A.n - 1)) {
      const m = secDe(A, q).gen;
      if (urbano) { extruir(m, A, q, f, lado, [[.03, -.3], [.05, .17], [.42, .18], [.44, -.3]], i => Math.floor(i * A.paso / 3) % 2 ? AMBAR : por(HORMIGON, .9), { paso: 2 }); }
      else extruir(m, A, q, f, lado, mota.map(([a, b]) => [a * .7, b * 1.1]), deTierra, { paso: 1 });
      for (const i of [q, f]) { const P = punto(A, i, lado * (A.ancho[i] / 2 + .3), -.4); if (i > 3 && i < A.n - 4) { m.caja(...P, .42, 1.15, .42, rumbo(i, A), urbano ? AMBAR : lava ? [.70, .68, .63] : por(MADERA, 1.2)); } }
    }
    for (const lado of [-1, 1]) for (const [q, f] of cerrados(t, lado, 0, t.n - 1)) for (const [i, d] of [[q, -1], [f, 1]]) if (i > 1 && i < t.n - 2) { const P = punto(t, i, lado * (t.ancho[i] / 2 + .3), -.3); if (enAtajo(P, 5)) sec(i).gen.caja(...P, .42, 1.05, .42, rumbo(i), AMBAR); }
    senasDeAtajo(secDe(A, A.entra).gen, A, punto);
  }

  // --- Pueblo y puerto ---------------------------------------------------
  const PINTURA = blanco ? [[.80, .79, .76], [.84, .82, .78], [.78, .76, .71], [.82, .78, .70]] : [[.80, .74, .62], [.74, .42, .24], [.80, .60, .27], [.42, .56, .60], [.74, .46, .38], [.82, .80, .75], [.55, .62, .48], [.68, .28, .18], [.85, .78, .66]];
  for (const c of PINTURA) { const l = c[0] * .3 + c[1] * .6 + c[2] * .1; for (let k = 0; k < 3; k++) c[k] = c[k] * .70 + l * .30; } // al sol, la cal y la pintura pierden color
  const VANO = 3.3, PLANTA = 3.2, MODULOS = [[0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 7], [0, 1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7]];
  function edificio(i, x, z, giro, nx, nz, plantas, est, { tienda = false, base: b0 = null } = {}) {
    const S = sec(i), sx = nx * VANO, sz = nz * VANO, col = est === 2 ? [.62, .63, .62] : PINTURA[Math.floor(r() * PINTURA.length)], y = (b0 ?? suelo.altura(x, z)) - .1, co = Math.cos(giro), se = Math.sin(giro);
    const P = (a, h, c) => [x + a * co + c * se, h, z - a * se + c * co];
    S.gen.caja(x, y - 7, z, sx + .12, 7.35, sz + .12, giro, por(HORMIGON, .7));
    const pal = Array.from({ length: est === 2 ? 1 : 3 }, () => MODULOS[est][Math.floor(r() * MODULOS[est].length)]);
    let ax = sx, az = sz, yb = y, alto = y;
    const cuerpo = (n0, n1) => {
      const cx = Math.round(ax / VANO), cz = Math.round(az / VANO), hx = ax / 2, hz = az / 2;
      [[-hx, hz, 1, 0, cx], [hx, hz, 0, -1, cz], [hx, -hz, -1, 0, cx], [-hx, -hz, 0, 1, cz]].forEach(([u, v, du, dv, n], cara) => {
        for (let c = 0; c < n; c++) {
          const mod = pal[(c * 7 + cara * 3) % pal.length];
          for (let p = n0; p < n1; p++) {
            const h0 = yb + (p - n0) * PLANTA, baj = p === 0 && tienda && (cara === 0 || cara === 1), fila = baj ? 3 : est, k = baj ? MODULOS[3][(c * 5 + i + cara) % 7] : mod, e = .004;
            S.fac.cara(P(u + du * c * VANO, h0, v + dv * c * VANO), P(u + du * (c + 1) * VANO, h0, v + dv * (c + 1) * VANO), P(u + du * (c + 1) * VANO, h0 + PLANTA, v + dv * (c + 1) * VANO), P(u + du * c * VANO, h0 + PLANTA, v + dv * c * VANO), [col[0], col[1], col[2], r()], { uv: [k / 8 + e, 1 - (fila + 1) / 4 + e, (k + 1) / 8 - e, 1 - fila / 4 - e], pie: p === 0 ? .6 : 1, cima: p === n1 - 1 ? .62 : 1 });
          }
        }
      });
      alto = yb + (n1 - n0) * PLANTA;
    };
    if (est < 2 && plantas > 2) for (const [cx, cz, w, d] of [[0, az / 2, ax + .14, .14], [0, -az / 2, ax + .14, .14], [ax / 2, 0, .14, az], [-ax / 2, 0, .14, az]]) { const q = P(cx, 0, cz); S.gen.caja(q[0], y + PLANTA - .12, q[2], w, .20, d, giro, por(col, 1.06), { base: true }); } // imposta: separa el bajo de las viviendas
    const parte = plantas > 7 ? Math.ceil(plantas * .65) : plantas; cuerpo(0, parte);
    const cornisa = () => { for (const [cx, cz, w, d] of [[0, az / 2, ax + .5, .28], [0, -az / 2, ax + .5, .28], [ax / 2, 0, .28, az + .5], [-ax / 2, 0, .28, az + .5]]) { const q = P(cx, 0, cz); S.gen.caja(q[0], alto - .18, q[2], w, .95, d, giro, por(col, .9), { base: true }); } S.gen.cara(P(-ax / 2, alto, az / 2), P(ax / 2, alto, az / 2), P(ax / 2, alto, -az / 2), P(-ax / 2, alto, -az / 2), [.42, .30, .23]); };
    if (est === 0 && plantas < 4 && r() < .75) { // tejado a cuatro aguas
      const v = .55, hx = ax / 2 + v, hz = az / 2 + v, sub = Math.min(hx, hz) * .46, cr = Math.max(0, Math.max(hx, hz) - Math.min(hx, hz)), h0 = alto + .02, R = hx > hz ? [[-cr, 0], [cr, 0]] : [[0, cr], [0, -cr]], T = S.tej, L = Math.hypot(Math.min(hx, hz), sub);
      const agua = (A, B, C, D) => { const an = Math.hypot(B[0] - A[0], B[2] - A[2]); T.cara(A, B, C, D, [1, 1, 1], { uv: [0, 0, an / 2.6, L / 2.6] }); };
      const e = [P(-hx, h0, hz), P(hx, h0, hz), P(hx, h0, -hz), P(-hx, h0, -hz)], c0 = P(R[0][0], h0 + sub, R[0][1]), c1 = P(R[1][0], h0 + sub, R[1][1]);
      if (hx > hz) { agua(e[0], e[1], c1, c0); agua(e[1], e[2], c1, c1); agua(e[2], e[3], c0, c1); agua(e[3], e[0], c0, c0); } else { agua(e[0], e[1], c0, c0); agua(e[1], e[2], c1, c0); agua(e[2], e[3], c1, c1); agua(e[3], e[0], c0, c1); }
      S.gen.caja(x, h0 - .16, z, hx * 2, .17, hz * 2, giro, por(BLANCO, .8), { base: true }); alto += sub * .6;
    } else {
      cornisa();
      if (parte < plantas) { yb = alto; ax = Math.max(VANO * 2, ax - VANO * 2); az = Math.max(VANO * 2, az - VANO * 2); cuerpo(parte, plantas); cornisa(); }
      for (let k = 0; k < 2; k++) { const q = P((r() - .5) * ax * .5, 0, (r() - .5) * az * .5); if (r() < .5) S.gen.caja(q[0], alto, q[2], 2.4, 1.5 + r(), 2, giro, por(col, .85)); else S.gen.tubo([q[0], alto, q[2]], [q[0], alto + 1.5, q[2]], .7, .7, 10, [.6, .6, .58]); }
      if (plantas > 5) { const q = P(ax * .3, 0, 0); S.gen.tubo([q[0], alto, q[2]], [q[0], alto + 4.5, q[2]], .035, .02, 4, ACERO); }
    }
    sol.edificio(x, z, giro, sx, sz, y + parte * PLANTA + .5); if (parte < plantas) sol.edificio(x, z, giro, ax, az, alto);
    huella.push([x, z, Math.hypot(sx, sz) / 2]);
  }
  const enFila = (i, lado, sep, plantas, est) => {
    const P = punto(t, i, lado * (t.ancho[i] / 2 + sep)), nx = 3 + Math.floor(r() * 4), nz = 3 + Math.floor(r() * 2); if (!cabe(P[0], P[2], Math.max(nx, nz) * VANO * .52)) return false;
    const giro = rumbo(i) + (lado > 0 ? -Math.PI / 2 : Math.PI / 2), cerca = sep < 24, base = cerca ? t.y[i] + .16 : null; edificio(i, P[0], P[2], giro, nx, nz, plantas, est, { tienda: cerca, base });
    if (cerca && r() < .7) { // rótulo y toldo sobre el bajo, de cara a la carretera
      const q = Math.floor(r() * ROTULOS.length), Q = punto(t, i, lado * (t.ancho[i] / 2 + sep - nz * VANO / 2 - .16), 0), y = base + PLANTA - .12, an = Math.min(nx * VANO * .8, 7.2), al = an / 8, c = Math.sin(rumbo(i)) * an / 2, s = Math.cos(rumbo(i)) * an / 2, A = [Q[0] + c * lado, y, Q[2] + s * lado], B = [Q[0] - c * lado, y, Q[2] - s * lado];
      sec(i).rot.cara(A, B, [B[0], y + al, B[2]], [A[0], y + al, A[2]], [1, 1, 1], { uv: [0, 1 - (q + 1) / ROTULOS.length, 1, 1 - q / ROTULOS.length] });
      const F = punto(t, i, lado * (t.ancho[i] / 2 + sep - nz * VANO / 2 - 1.35), 0), dx = F[0] - Q[0], dz = F[2] - Q[2], tc = [CORAL, VERDE, BLANCO, [.70, .45, .10]][Math.floor(r() * 4)], y2 = y - .75, G = sec(i).gen, a = [A[0] + dx, y2, A[2] + dz], b = [B[0] + dx, y2, B[2] + dz], al2 = [A[0], y - .05, A[2]], bl = [B[0], y - .05, B[2]];
      G.cara(a, b, bl, al2, tc); G.cara(b, a, al2, bl, por(tc, .5)); G.cara([a[0], y2 - .22, a[2]], [b[0], y2 - .22, b[2]], b, a, tc);
    }
    return true;
  };
  if (!urbe) cada(17, i => {
    const z = zonaEn(t, i); if (z !== 'puerto' && z !== 'ciudad') return;
    const s = i * t.paso, centro = F.centro ? s >= F.centro[0] && s < F.centro[1] : z === 'puerto' && s < 700, bajos = () => blanco ? 0 : [0, 0, 1][Math.floor(r() * 3)];
    if (blanco) { for (const l of [-1, 1]) { if (r() < .7) enFila(i, l, 14 + r() * 3, 1 + Math.floor(r() * 2), 0); if (r() < .4) enFila(i, l, 38 + r() * 20, 1 + Math.floor(r() * 2), 0); } return; }
    enFila(i, -1, 14 + r() * 2.5, 2 + Math.floor(r() * (centro ? 4 : 3)), bajos()); enFila(i, -1, 40 + r() * 10, 3 + Math.floor(r() * (centro ? 6 : 4)), Math.floor(r() * 2));
    if (r() < .75) enFila(i, -1, 76 + r() * 26, 4 + Math.floor(r() * (centro ? 9 : 5)), r() < .35 ? 2 : 1);
    if (z === 'ciudad') { enFila(i, 1, 14 + r() * 2.5, 2 + Math.floor(r() * 3), bajos()); if (r() < .7) enFila(i, 1, 42 + r() * 14, 2 + Math.floor(r() * 4), Math.floor(r() * 2)); }
  });
  if (urbe) ciudad = crearCiudad({ t, suelo, luces, sol, sec, rumbo, zonaEn, noche, ligero, piezas });
  for (const A of t.atajos) if (!A.tierra && !urbe) for (let i = A.entra; i < A.sale; i += Math.round(15 / A.paso)) for (const lado of [-1, 1]) {
    const nx = 3 + Math.floor(r() * 2), nz = 3, P = punto(A, i, lado * (A.ancho[i] / 2 + 1.2 + nz * VANO / 2 + r() * 1.5)); if (!cabe(P[0], P[2], nz * VANO * .5 - 1.2, 1)) continue;
    edificio(Math.round(A.sm[i] / t.paso) % t.n, P[0], P[2], rumbo(i, A) + (lado > 0 ? -Math.PI / 2 : Math.PI / 2), nx, nz, 2 + Math.floor(r() * 3), Math.floor(r() * 2), { base: A.y[i] + .1 });
  }
  for (let k = 0; k < (F.caserio ?? 170); k++) { // caserío disperso en las laderas
    const i = Math.floor(r() * t.n), z = zonaEn(t, i); if (z === 'puerto' || z === 'ciudad') continue;
    const P = punto(t, i, -(50 + r() * 250)), h = suelo.altura(P[0], P[2]); if (h < 3 || !cabe(P[0], P[2], 9)) continue;
    edificio(i, P[0], P[2], r() * 6, 2 + Math.floor(r() * 2), 2 + Math.floor(r() * 2), 1 + Math.floor(r() * 2), 0, { base: h + .2 });
  }
  if (!urbe) for (const [s, lado] of F.vallas) { // vallas
    const i = Math.round(s / t.paso), P = punto(t, i, lado * (t.ancho[i] / 2 + 8)), y = Math.max(suelo.altura(P[0], P[2]), t.y[i] - 1), g = rumbo(i) + Math.PI + lado * .28, q = (s / 10 | 0) % VALLAS, S = sec(i), c = Math.cos(g), e = Math.sin(g), en = (u, v, w) => [P[0] + c * u + e * w, y + v, P[2] - e * u + c * w];
    for (const u of [-3.4, 0, 3.4]) S.gen.tubo([...en(u, -3, -.2)], en(u, 5.6, -.2), .12, .12, 6, ACERO); S.gen.caja(P[0], y + 2.6, P[2], 10.3, 2.75, .16, g, por(ACERO, .6), { base: true });
    S.val.cara(en(-5.05, 2.7, .1), en(5.05, 2.7, .1), en(5.05, 5.25, .1), en(-5.05, 5.25, .1), [1, 1, 1], { emi: noche ? [.5 * noche, .5 * noche, .5 * noche] : null, uv: [0, 1 - (q + 1) / VALLAS, 1, 1 - q / VALLAS] }); huella.push([P[0], P[2], 6]);
  }

  // Muelle: contenedores, grúas y barcas
  const CONT = [[.50, .13, .07], [.07, .28, .36], [.60, .38, .07], [.45, .45, .45], [.12, .32, .20], [.45, .20, .28]];
  if (F.muelle) for (let i = Math.round(F.muelle[0] / t.paso); i < F.muelle[1] / t.paso; i += 8) {
    const m = sec(i).gen, a = rumbo(i); m.caja(...punto(t, i, t.ancho[i] / 2 + 62, -5), 17, 4.4, 70, a, por(HORMIGON, .9));
    if (i % 24 === 0) for (let f = 0; f < 3; f++) for (let n = 0; n < 1 + Math.floor(r() * 4); n++) { const q = punto(t, i, t.ancho[i] / 2 + 58 + f * 3.2, -.6 + n * 2.6), c = CONT[Math.floor(r() * CONT.length)]; m.caja(...q, 2.44, 2.58, 12.2, a, c); for (let v = -5.7; v <= 5.7; v += .95) m.caja(q[0] + Math.sin(a) * v, q[1] + .12, q[2] + Math.cos(a) * v, 2.52, 2.3, .16, a, por(c, .8), { tapa: false }); }
  }
  for (const s of F.gruas || []) {
    const i = Math.round(s / t.paso), a = rumbo(i), m = sec(i).gen, C = [.66, .27, .07], P = (d, av, h) => { const q = punto(t, i + Math.round(av / t.paso), t.ancho[i] / 2 + d); q[1] = 3.4 + h; return q; };
    for (const d of [54, 72]) for (const v of [-9, 9]) m.tubo(P(d, v, 0), P(d, v * .8, 34), .75, .6, 4, C);
    for (const v of [-7, 7]) { m.tubo(P(54, v, 33), P(72, v, 33), .6, .6, 4, C); m.tubo(P(36, v * .5, 35), P(116, v * .5, 35), .7, .7, 4, C); m.tubo(P(62, 0, 52), P(110, v * .5, 35.5), .16, .16, 4, C); m.tubo(P(62, 0, 52), P(38, v * .5, 35.5), .16, .16, 4, C); }
    m.tubo(P(63, 0, 34), P(62, 0, 53), .7, .4, 4, C); m.caja(...P(66, 0, 35.5), 5, 4, 8, a, BLANCO);
  }
  const barca = (i, d, giro, L, col, vela) => {
    const m = sec(i).gen, C = punto(t, i, d), c = Math.cos(giro), s = Math.sin(giro), P = (a, h, l) => [C[0] + a * c + l * s, h, C[2] - a * s + l * c], N = 7, W = L * .17, F = [];
    for (let k = 0; k <= N; k++) { const f = k / N, w = W * (f < .5 ? .82 + .36 * f : Math.cos((f - .5) * 3.1) ** .7), h = L * (.10 + .06 * f * f), l = (f - .5) * L; F.push([P(-w, h, l), P(-w * .6, -.3, l * .94), P(w * .6, -.3, l * .94), P(w, h, l)]); }
    for (let k = 0; k < N; k++) { const [a, b, e, g] = F[k], [a2, b2, e2, g2] = F[k + 1]; m.cara(b, b2, a2, a, col); m.cara(e2, e, g, g2, col); m.cara(a, a2, g2, g, [.62, .52, .38]); } m.cara(F[0][2], F[0][1], F[0][0], F[0][3], col);
    const q = P(0, 0, -L * .05); m.caja(q[0], L * .1, q[2], W * 1.1, L * .11, L * .3, giro, BLANCO); if (vela) m.tubo([q[0], L * .1, q[2]], [q[0], L * 1.15, q[2]], .07, .04, 5, [.7, .7, .7, .5]);
  };
  for (const [a, b, z] of tramos) if (z === 'puerto') for (let i = a + 12; i < b - 8; i += 11) { const s = i * t.paso; if (F.muelle && s > F.muelle[0] - 30 && s < F.muelle[1] + 50) continue; if (r() < .8) barca(i, t.ancho[i] / 2 + 21 + r() * 16, rumbo(i) + (r() < .5 ? 1.57 : -1.57) + r() * .3, 6 + r() * 7, [BLANCO, BLANCO, [.10, .22, .34], CORAL, [.12, .35, .33]][Math.floor(r() * 5)], r() < .6); }

  // Palmeras en el paseo y la costa
  function palmera(i, lado, sep) {
    const S = sec(i), P = punto(t, i, lado * (t.ancho[i] / 2 + sep)), y0 = suelo.altura(P[0], P[2]) - .3, alto = 6.5 + r() * 3.5, ix = (r() - .5) * 1.8, iz = (r() - .5) * 1.8; if (y0 < .3 || enAtajo(P, 1)) return; let q = [P[0], y0, P[2]];
    const uv0 = S.tro.uv.length, brote = azar(i * 181 + lado * 41);
    const radio = f => .215 - f * .062 + .09 * Math.exp(-f * 14) + .11 * Math.exp((f - 1) * 12);
    for (let k = 1; k <= 9; k++) {
      const f = k / 9, p = [P[0] + ix * f * f, y0 + alto * f, P[2] + iz * f * f];
      S.tro.tubo(q, p, radio(f - 1 / 9), radio(f), 10, [.79, .71, .59]); q = p;
    }
    for (let v = uv0 + 1; v < S.tro.uv.length; v += 2) S.tro.uv[v] = (S.tro.p[(v - 1) / 2 * 3 + 1] - y0) / 1.7;
    // Tres coronas de hojas, desde las nuevas erguidas hasta las secas junto al tronco.
    const orientacion = brote() * 6.283;
    for (let k = 0; k < 32; k++) {
      const rnd = k < 17 ? r : brote, capa = k < 11 ? 0 : k < 21 ? 1 : 2;
      const a = orientacion + k * 2.39996 + rnd() * .28, largo = [3.15, 2.45, 1.62][capa] + rnd() * 1.12;
      const sube = [.78, 1.64, .29][capa] + rnd() * .86, cae = [1.32, .33, 1.85][capa] + rnd() * 1.27;
      const dx = Math.cos(a), dz = Math.sin(a), m = S.hoja; let prev = -1;
      const ti = .62 + rnd() * .34, col = capa === 2 ? [ti * .92, ti * .63, ti * .40] : [ti * .75, ti, ti * .78];
      for (let j = 0; j <= 8; j++) {
        const f = j / 8, R = largo * f, y = q[1] + sube * Math.sin(f * 2.2) * 1.15 - cae * f * f * 1.20, w = .93;
        m.oc = .32 + .68 * f;
        const v = m.vertice(q[0] + dx * R - dz * w, y - .20, q[2] + dz * R + dx * w, -dz * .5, .8, dx * .5, .01 + f * .98, .99, col); m.vertice(q[0] + dx * R, y + .06, q[2] + dz * R, 0, 1, 0, .01 + f * .98, .5, col); m.vertice(q[0] + dx * R + dz * w, y - .20, q[2] + dz * R - dx * w, dz * .5, .8, -dx * .5, .01 + f * .98, .01, col);
        if (prev >= 0) for (const o of [0, 1]) m.k.push(prev + o, v + o, v + o + 1, prev + o, v + o + 1, prev + o + 1); prev = v;
      }
      m.oc = 1;
    }
    huella.push([P[0], P[2], .6]); sol.arbol(q[0], y0, q[2], 2.6, alto);
  }
  cada(13, i => {
    const z = zonaEn(t, i);
    if (z === 'puerto') palmera(i, 1, 4 + r() * 3); if (z === 'puerto' && r() < .4) palmera(i, -1, 4.5); if (z === 'costa' && r() < (blanco ? .22 : .5)) palmera(i, r() < .5 ? 1 : -1, 5 + r() * 12); if (z === 'ciudad' && r() < (urbe ? .5 : .35)) palmera(i, r() < .5 ? 1 : -1, urbe ? 5.4 : 4.6);
  });

  // Salinas en la costa
  const agua = new Malla();
  for (const [a, b, z] of tramos) if (z === 'costa') for (let i = a + 60; i < b - 50; i += 11) for (let f = 0; f < 4; f++) {
    const d = t.ancho[i] / 2 + 16 + f * 17, q = punto(t, i, d), m = sec(i).gen, g = rumbo(i), y = Math.max(.6, suelo.altura(q[0], q[2])) + .25; if (t.y[i] > 13 || enAtajo(q, 14)) continue;
    m.caja(q[0], y - 3, q[2], 16.6, 3.1, 21.6, g, [.55, .49, .44]); agua.caja(q[0], y - 2, q[2], 14.6, 2.16, 19.6, g, [1, .8, .8]); huella.push([q[0], q[2], 12]);
    if (r() < .5) for (let k = 0; k < 3; k++) { const e = punto(t, i + Math.round((r() - .5) * 8), d + 7.9); m.tubo([e[0], y, e[2]], [e[0], y + 1, e[2]], .9, .05, 9, [.88, .87, .86]); }
  }

  // --- Túnel -------------------------------------------------------------
  for (const [a, b, z] of tramos) if (z === 'tunel') {
    const w0 = t.ancho[a] / 2, bov = [[0, 0], [.1, 1.05], [.1, 1.2], [.35, 3.2], [-.3, 4.7], [-1.9, 6.1], [-4.2, 7], [-w0, 7.35]];
    for (const lado of [-1, 1]) for (let q = a; q < b; q += 40) { const f = Math.min(b, q + 40), m = sec(q).gen; extruir(m, t, q, f, lado, bov, (i, k) => k === 0 ? [.66, .60, .42] : k < 3 ? [.62, .60, .55] : [.30, .29, .27]); }
    for (let i = a + 3; i < b - 2; i += 6) for (const lado of [-1, 1]) {
      const p = punto(t, i, lado * (w0 - 2.9), 6.42), m = sec(i).gen; m.caja(p[0], p[1], p[2], .34, .1, 3.4, rumbo(i), [0, 0, 0], { emi: [13, 9.2, 5.2], base: true });
      if (lado > 0) { const c = punto(t, i, 0, 6.1); luces.poner(c[0], c[1], c[2], 250, 178, 100, { alcance: 26 }); }
    }
    for (const [i, dir] of [[a, -1], [b, 1]]) { // frontales de hormigón con arco
      const m = sec(i).gen, N = 14, arco = [], W = w0 + 1.1; for (let k = 0; k <= N; k++) { const g = k / N * Math.PI; arco.push([Math.cos(g) * W, Math.sin(g) ** .7 * 7.7]); }
      const P = (d, h, av = 0) => { const q = punto(t, i, d), y = t.y[((i % t.n) + t.n) % t.n]; return [q[0] + t.tx[i] * av * dir, y + h, q[2] + t.tz[i] * av * dir]; }, quad = (A, B, C, D, c, o) => dir < 0 ? m.cara(A, B, C, D, c, o) : m.cara(D, C, B, A, c, o), F = [.50, .475, .43];
      for (let k = 0; k < N; k++) {
        const [x0, y0] = arco[k], [x1, y1] = arco[k + 1], ex = x => x * 3.6, T = 17, o0 = [Math.max(-34, Math.min(34, ex(x0))), k === 0 ? -6 : T], o1 = [Math.max(-34, Math.min(34, ex(x1))), k === N - 1 ? -6 : T];
        quad(P(x0, y0, 1), P(o0[0], o0[1], 1), P(o1[0], o1[1], 1), P(x1, y1, 1), F); quad(P(x0, y0, 1), P(x1, y1, 1), P(x1, y1, -2), P(x0, y0, -2), por(F, .7)); quad(P(x0, y0, 1.05), P(x0 * 1.07, y0 * 1.07, 1.05), P(x1 * 1.07, y1 * 1.07, 1.05), P(x1, y1, 1.05), CORAL);
      }
      for (const s of [-1, 1]) quad(P(s * W, -1, 1), P(s * 34, -6, 1), P(s * 34, 17, 1), P(s * W, 1, 1), F);
    }
  }

  // --- Puente ------------------------------------------------------------
  for (const [a, b, z] of tramos) if (z === 'puente') {
    const H = [.46, .44, .41];
    for (const lado of [-1, 1]) for (let q = a; q < b; q += 40) extruir(sec(q).gen, t, q, Math.min(b, q + 40), lado, [[.4, -1.2], [-1.6, -2.6], [-t.ancho[a] / 2, -2.8]], por(H, .8));
    for (let i = a + 14; i < b - 8; i += 26) { const m = sec(i).gen, p = punto(t, i, 0); for (const d of [-4.6, 4.6]) { const q = punto(t, i, d); m.tubo([q[0], Math.max(-16, suelo.altura(q[0], q[2]) - 4), q[2]], [q[0], p[1] - 2.4, q[2]], 1.5, 1.1, 12, H); } m.caja(p[0], p[1] - 3.9, p[2], 13, 1.5, 3, rumbo(i), H, { base: true }); }
    const c = Math.round((a + b) / 2), m = sec(c).gen, B = [.74, .71, .66];
    for (const lado of [-1, 1]) {
      const pie = punto(t, c, lado * (t.ancho[c] / 2 + 2.2)), cima = punto(t, c, lado * 2.2); pie[1] = Math.max(-16, suelo.altura(pie[0], pie[2]) - 4); const yc = t.y[c] + 48; cima[1] = yc;
      m.tubo(pie, [pie[0], t.y[c] + 4, pie[2]], 2, 1.5, 8, B); m.tubo([pie[0], t.y[c] + 4, pie[2]], cima, 1.5, .8, 8, B);
      for (let k = 1; k <= 8; k++) for (const s of [-1, 1]) m.tubo(punto(t, c + s * k * 9, lado * (t.ancho[c] / 2 + .45), .6), [cima[0], yc - 2 - (8 - k) * 2.6, cima[2]], .07, .07, 5, [.75, .75, .74]);
    }
    const q = punto(t, c, 0); m.caja(q[0], t.y[c] + 47, q[2], 5.6, 2, 2, rumbo(c), B, { base: true });
  }

  // Puente de cronometraje: cercha metálica, lona y tres pares de luces de salida.
  const lona = new Malla(), semaforos = new Malla();
  {
    const i = Math.round(60 / t.paso), m = sec(i).gen, w = t.ancho[i] * .5 + 1.2, a = rumbo(i);
    const P = (d, h, z) => {
      const q = punto(t, i, d, h); q[0] += t.tx[i] * z; q[2] += t.tz[i] * z; return q;
    };
    for (const lado of [-1, 1]) {
      const x = w * lado;
      m.caja(...P(x, -.4, 0), 1.13, 1.7, 1.9, a, HORMIGON);
      for (const z of [-.61, .61]) {
        m.caja(...P(x, 1.3, z), .32, 6.9, .32, a, OSCURO);
        m.tubo(P(x, 4.65, z), P(x - lado * 1.6, 6.1, z), .085, .085, 8, ACERO);
        m.caja(...P(0, z < 0 ? 5.94 : 7.94, z), 2 * w + .52, .16, .15, a, OSCURO);
      }
      for (let j = 0; j < 6; j++) {
        const z = j % 2 ? -.6 : .6;
        m.tubo(P(x, j + 1.25, z), P(x, j + 2.25, -z), .07, .07, 6, ACERO);
      }
    }
    m.caja(...P(0, 6.1, 0), 2 * w + .36, 1.84, 1.38, a, OSCURO, { base: true });
    lona.cara(P(-w, 6.1, -.72), P(w, 6.1, -.72), P(w, 7.94, -.72), P(-w, 7.94, -.72), BLANCO);
    m.caja(...P(0, 5.19, -.46), 3.32, .78, .65, a, OSCURO, { base: true });
    for (let j = 0; j < 3; j++) for (const h of [5.43, 5.75]) {
      const d = (j - 1) * 1.06;
      semaforos.caja(...P(d, h - .094, -.82), .75, .188, .08, a, [j, 0, 0], { base: true });
    }
  }
  if (F.faro) { // Faro
    const i = Math.round(t.ficha.faro / t.paso), F = punto(t, i, 74), m = sec(i).gen; m.caja(F[0], -7, F[2], 26, 9.6, 26, .4, por(HORMIGON, .7));
    for (let k = 0; k < 6; k++) m.tubo([F[0], 2 + k * 5, F[2]], [F[0], 7 + k * 5, F[2]], 3.2 - k * .27, 3.2 - (k + 1) * .27, 18, k % 2 ? CORAL : [.80, .78, .74]);
    m.tubo([F[0], 32, F[2]], [F[0], 32.8, F[2]], 2.6, 2.6, 18, OSCURO); m.tubo([F[0], 32.8, F[2]], [F[0], 35, F[2]], 1.1, 1.1, 12, [.2, .25, .27, .6], noche ? [22 * noche, 17 * noche, 10 * noche] : null); m.tubo([F[0], 35, F[2]], [F[0], 36.6, F[2]], 1.7, .1, 12, CORAL);
  }

  return {
    cabe, lamparas, get matPoste() { return matPoste; }, halo: (k, si) => apagaHalo?.(k, si), get ciudad() { return ciudad; }, actualizar(tiempo) { tranvia?.actualizar(tiempo); },
    construir(R) {
      const T = R.T, M = materialesEntorno(T, !!urbe, ligero); matPoste = M.gen;
      const agregar = (malla, mat, sombra, op) => { if (malla.vacia) return; const m = new Mesh(malla.geometria(sol, op), mat); m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = sombra; if (mat === M.edi) m.renderOrder = -1; mallas.push(m); };
      for (const s of sectores) for (const k of CAPAS) agregar(s[k], M[k], k !== 'ace' && k !== 'rot' && k !== 'neo', { luces: k === 'val' || k === 'neo' ? null : luces, emi: k === 'gen' || k === 'val', arboles: k !== 'hoja' && k !== 'tro' });
      agregar(lona, material({ map: texturaMeta(F.nombre), roughness: .68 }, {
        clave: 'meta', parches: { emision: 'totalEmissiveRadiance += diffuseColor.rgb * (.23 + 1.6 * uNoche);' },
      }), false, {});
      agregar(semaforos, materialSalida(), false, {});
      agregar(agua, materialAgua({ rosa: true }), false, {});
      if (ciudad) {
        ciudad.kit.solear(!noche); ciudad.kit.preparar(t.x[0], t.z[0]); mallas.push(ciudad.kit.grupo);
        for (const m of ciudad.lejanos) agregar(m, M.edi, false, { luces });
        const sod = [1, .62, .30], h = ciudad.crearHalos(noche ? lamparas.flatMap(([x, y, z]) => [[x, y, z, 2.6, ...sod.map(v => v * 1.5 * noche), 0], [x, y, z, 4.6, ...sod.map(v => v * .30 * noche), 8.4]]) : []); if (h) { mallas.push(h); if (noche) apagaHalo = (k, si) => { const n = h.geometry.instanceCount - lamparas.length * 2 + k * 2; h.poner(n, si); h.poner(n + 1, si); }; }
        if (ciudad.tren) { tranvia = crearTranvia(t, ciudad.tren, M.gen, sol, luces, ciudad.linea); mallas.push(tranvia.grupo); }
      }
      return mallas;
    },
  };
}

// --- Mar y salinas -------------------------------------------------------
function mapaFondo(suelo) { // altura del terreno alrededor de la isla: da la orilla, los bajos y la espuma
  const N = 384, C = suelo.caja, X0 = C.X0 - 60, Z0 = C.Z0 - 60, L = Math.max(C.X1 - X0, C.Z1 - Z0) + 60, d = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = X0 + (i + .5) / N * L, z = Z0 + (j + .5) / N * L; d[j * N + i] = x > C.X1 - 10 || z > C.Z1 - 10 || x < C.X0 + 10 || z < C.Z0 + 10 ? 0 : Math.max(0, Math.min(255, (suelo.altura(x, z) + 14) / 18 * 255)); }
  const t = new DataTexture(d, N, N, RedFormat); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return { t, caja: new Vector4(X0, Z0, L, L) };
}
function materialAgua({ rosa = false, fondo = null }) {
  return new ShaderMaterial({
    uniforms: { ...uniformes, tFondo: { value: fondo?.t || null }, uCaja: { value: fondo?.caja || new Vector4(0, 0, 1, 1) } },
    vertexShader: 'varying vec3 vM; void main(){ vec4 m = modelMatrix * vec4(position,1.); vM = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: `uniform sampler2D uRuido, tFondo; uniform vec4 uCaja; uniform float uTiempo, uDens; uniform vec3 uSol, uSolCol; varying vec3 vM; ${GLSL_CIELO} ${GLSL_FOTO}
      vec2 ola(vec2 p, float e){ float h = texture2D(uRuido,p).g; return vec2(texture2D(uRuido,p+vec2(e,0.)).g - h, texture2D(uRuido,p+vec2(0.,e)).g - h); }
      void main(){
        vec3 v = vM - cameraPosition; float dist = length(v); v /= dist; float q = 1. / (1. + dist * .004);
        vec2 n = ola(vM.xz * .011 + vec2(uTiempo * .004, uTiempo * .006), .004) * 5. + ola(vM.xz * .043 - vec2(uTiempo * .011, uTiempo * .004), .004) * 3.4 * q + ola(vM.xz * .19 + uTiempo * .02, .004) * 1.6 * q * q;
        // Mar de fondo en dos direcciones y olas cortas frenadas en la orilla.
        vec2 mar = vM.xz + (texture2D(uRuido, vM.xz * .012 + uTiempo * .001).rg - .5) * 6.;
        // A lo lejos una ola cabe en menos de un píxel: sin apagarla, el horizonte sale a cuadritos
        float hue = dist * dist / (max(cameraPosition.y - vM.y, 1.) * 620.);
        n += smoothstep(7., 1.5, hue) * vec2(.041,.026) * cos(dot(mar,vec2(.31,.18)) - uTiempo * 1.83)
           + smoothstep(2.6, .6, hue) * vec2(-.017,.036) * cos(dot(mar,vec2(-.48,.93)) - uTiempo * 3.1) * q;
        n *= mix(.18, 1., q) * ${rosa ? '.10' : '1.'}; vec3 N = normalize(vec3(n.x, 1., n.y)), R = reflect(v, N); R.y = abs(R.y) + .012; R = normalize(R); float f = .02 + .98 * pow(1. - max(dot(-v, N), 0.), 5.);
        ${rosa ? 'vec3 c = vec3(.42,.20,.17); float es = 0.;' : `float h = texture2D(tFondo, (vM.xz - uCaja.xy) / uCaja.zw).r * 18. - 14., pr = clamp(-h / 11., 0., 1.);
        vec3 c = mix(vec3(.10,.27,.25), vec3(.006,.052,.085), smoothstep(0., .8, pr)); c = mix(c, vec3(.30,.33,.25), smoothstep(-1.6, .2, h) * .6);
        float on = sin(h * 3.4 + uTiempo * .9 + texture2D(uRuido, vM.xz * .012).r * 9.), es = smoothstep(-2.4, -.1, h) * smoothstep(.35, .95, on * .5 + .5) * smoothstep(.40,.62, texture2D(uRuido, vM.xz * .09 + uTiempo * .01).g + .10) + smoothstep(-.5, .1, h) * .5;`}
        c = mix(c, cieloFoto(R, 4.5 - 3. * q), clamp(f * ${rosa ? '1.' : '.92'}, 0., 1.)); c *= mix(1., .06, smoothstep(.12, .02, uCenit.y)); c = mix(c, (uCenit + uSolCol * .28) * .62, clamp(es, 0., .85));
        float br = clamp(dot(R, uSol), 0., 1.); c += uSolCol * (pow(br, 1400.) * 29. + pow(br, 160.) * .25) * step(dist, 6000.);
        c = mix(c, horizonte(normalize(v.xz)), 1. - exp(-pow(dist * uDens * 1.1, 1.2))); gl_FragColor = vec4(c, 1.);
      }`,
  });
}
export function crearMar(suelo) { const m = new Mesh(new PlaneGeometry(15000, 15000).rotateX(-Math.PI / 2), materialAgua({ fondo: mapaFondo(suelo) })); m.renderOrder = 1; return m; }

// --- Cielo y volcán ------------------------------------------------------
export function crearCielo() {
  const m = new Mesh(new SphereGeometry(10, 72, 36), new ShaderMaterial({
    side: DoubleSide, depthWrite: false, uniforms: uniformes, vertexShader: 'varying vec3 vD; varying vec2 vUE; void main(){ vD = position * .1; vUE = vec2(.5 - uv.x, uv.y * 180. - 90.); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 uSol, uSolCol; uniform float uDisco, uUrbe, uTiempo, uNubes; uniform sampler2D uRuido; varying vec3 vD; varying vec2 vUE; ${GLSL_CIELO} ${GLSL_FOTO} void main(){ vec3 d = vD; /* con caras de cinco grados ya mide uno */ float s = max(dot(d, uSol), 0.); vec3 c = min(cieloFotoEn(d, vUE, 0.), vec3(9.)); if (uNubes > .01) c *= mix(1., sqrt(clamp(dot(c, vec3(.286,.562,.105)), .22, 2.)), uNubes * smoothstep(.02, .20, d.y)); /* nubes con cuerpo: la panza más oscura y el borde más claro */ if (uUrbe > .01 && d.y > -.02) { // nubes bajas teñidas por las luces de la ciudad
      vec2 q = d.xz / (d.y + .16); float n = texture2D(uRuido, q * .045 + uTiempo * .0006).r * .6 + texture2D(uRuido, q * .13 - uTiempo * .0011).g * .4, nu = smoothstep(.40, .72, n), h = exp(-max(d.y, 0.) * 3.4);
      c = mix(c, vec3(.030, .026, .036), nu * .6 * uUrbe); c += uUrbe * (mix(vec3(.30, .135, .085), vec3(.17, .075, .17), smoothstep(.25, .75, texture2D(uRuido, d.xz * .22 + .3).r)) * h * (.30 + 1.0 * nu)); }
      { float s2 = s * s, s6 = s2 * s2 * s2; c += uDisco * uSolCol * (s6 * .05 + (s > .9 ? pow(s, 60.) * .17 + 18. * smoothstep(.99985,.99994, s / length(d)) : 0.)); } gl_FragColor = vec4(c, 1.); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 3; return m; // al final de lo opaco: solo se pinta el cielo que queda a la vista
}
export function crearVolcan(T, { x: X, z: Z, radio: R, alto: H, humo }) {
  const N = 96, A = 40, p = [], uv = [], idx = [];
  for (let i = 0; i <= A; i++) for (let j = 0; j <= N; j++) {
    const f = i / A, a = j / N * Math.PI * 2, rad = 75 + (R - 75) * f, x = Math.cos(a) * rad, z = Math.sin(a) * rad, cuenca = f < .03 ? -60 * (1 - f / .03) : 0;
    const perfil = Math.pow(1 - f, 2.1) * H, rug = (cresta(x / 330 + 9, z / 330) - .5) * 230 * suave(.02, .3, f) * suave(1, .5, f) + (fbm(a * 5 + 40, f * 3, 3) - .5) * 46 * suave(0, .1, f);
    p.push(X + x, perfil + rug + cuenca - 26, Z + z); uv.push(j / N, f); if (i && j) { const k = i * (N + 1) + j; idx.push(k - N - 2, k, k - 1, k - N - 2, k - N - 1, k); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.computeVertexNormals();
  const cono = new Mesh(g, new ShaderMaterial({
    side: DoubleSide, uniforms: { ...uniformes, tR: { value: T.roca.c }, tB: { value: T.bosque.c } },
    vertexShader: 'varying vec2 vU; varying vec3 vM; varying vec3 vN; void main(){ vU = uv; vM = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D uRuido, tR, tB; uniform float uDens; uniform vec3 uSol, uSolCol; ${GLSL_CIELO} varying vec2 vU; varying vec3 vM; varying vec3 vN;
      void main(){
        vec3 v = vM - cameraPosition; float dist = length(v); vec3 n = normalize(vN); vec4 r = texture2D(uRuido, vM.xz * .0016), r2 = texture2D(uRuido, vM.xz * .009);
        vec3 roca = texture2D(tR, vec2(vU.x * 60., vM.y / 90.)).rgb * mix(vec3(1.25,.95,.80), vec3(.75,.70,.72), r.g), monte = vec3(.040,.058,.026) * (.6 + r2.g * .9);
        vec3 a = mix(roca, monte, smoothstep(.52,.80, vU.y + (r.r - .5) * .45 + (r2.r - .5) * .25)); a *= .7 + .6 * r2.g;
        vec3 c = a * (uSolCol * max(dot(n, uSol), 0.) + cieloDifuso(n)); c = mix(c, horizonte(normalize(v.xz)), 1. - exp(-pow(dist * uDens * 1.15, 1.15))); gl_FragColor = vec4(c, 1.);
      }`,
  }));
  const penacho = new Mesh(new PlaneGeometry(1900, 1500), new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: uniformes, vertexShader: 'varying vec2 vU; varying vec3 vM; void main(){ vU = uv; vec4 m = modelMatrix * vec4(position,1.); vM = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }',
    // Penacho: ceniza en ruido que sube, se abre con el viento y se deshace, más clara del lado del sol
    fragmentShader: `uniform float uTiempo; uniform sampler2D uRuido; uniform vec3 uSolCol; ${GLSL_CIELO} varying vec2 vU; varying vec3 vM;
      float hum(vec2 q){ q.y -= uTiempo * .004; return texture2D(uRuido, q * .55).r * .5 + texture2D(uRuido, q * 1.3 + .3).g * .3 + texture2D(uRuido, q * 3.1 + .7).r * .2; }
      void main(){
        float f = vU.y; vec2 q = vec2(vU.x * 1.267, f); float eje = .456 + f * f * .36, an = .030 + .20 * f, x = (q.x - eje) / an, n = hum(q), d = smoothstep(1., .15, abs(x) + (n - .5) * 2.2) * smoothstep(.36, .58, n + .16 * (1. - f)) * smoothstep(1., .45, f) * smoothstep(.0, .05, f);
        float luz = clamp((n - hum(q + vec2(-.018, .024))) * 5. + .5, 0., 1.); vec3 c = mix(uCenit * .42, uCenit * .75 + uSolCol * .10 + uCerca2 * .12, luz); c = mix(c, horizonte(normalize((vM - cameraPosition).xz)), .30 + .25 * f);
        gl_FragColor = vec4(c, d * .82);
      }`,
  }));
  penacho.position.set(X + 270, H - 40 + 750, Z + 40); penacho.renderOrder = -4; cono.renderOrder = 2; cono.frustumCulled = false; return humo ? [cono, penacho] : [cono];
}
