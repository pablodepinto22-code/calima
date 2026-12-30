// Fachadas de la ciudad, calculadas en el propio material: huecos, cristal, habitaciones con luz y escaparates.
// Una pared es un solo rectángulo con su medida en metros (uv). El cuarto valor del color guarda el tipo de fachada y la semilla.
import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial } from './three.min.js';
import { GLSL_FOTO, GLSL_PLIEGUE, material, SUMA, uniformes } from './materiales.js';
import { GLSL_PBR, PBR } from './pbr.js';
import { lienzo, textura } from './texturas.js';
import { texturaTiendas } from './tiendas.js';

export const FACHADA = { cristal: 0, bandas: 1, viviendas: 2, tienda: 3, nave: 4, casa: 5, lamas: 6, garaje: 7 };
// tipo y semilla (0 a 1) en un solo número
export const cifrar = (tipo, semilla) => (tipo + .03 + .94 * semilla) / 8;

export const GLSL_CIUDAD = /* glsl */`
  float azC(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  // Ciudad que se ve en un cristal o en la chapa: siluetas con ventanas encendidas y resplandor en el horizonte
  // fil: cuántas ventanas caben en un píxel. Las que no se distinguen se funden en su brillo medio en vez de parpadear
  vec3 ciudadReflejada(vec3 R, float borroso, vec2 fil){
    float a = atan(R.z, R.x) * 9., b = floor(a), junto = smoothstep(2., 8., fil.x), h = .10 + .42 * mix(azC(vec2(b, 3.)) * azC(vec2(b, 9.)), .25, junto), e = R.y; vec2 v = vec2(fract(a) * 9., e * 70.), k = floor(v), f = fract(v), s = min(fil * .5, vec2(.3));
    float on = step(.62, azC(k + b * 17.)) * smoothstep(.2 - s.x, .2 + s.x + .001, f.x) * smoothstep(.35 - s.y, .35 + s.y + .001, f.y) * step(.06, fract(a)) * step(fract(a), .94), w = mix(on, .20, max(clamp(borroso * 3., 0., 1.), smoothstep(.3, 1., max(fil.x, fil.y)))) * smoothstep(h + .02 + borroso, h - borroso, e) * smoothstep(-.02, .03, e);
    return mix(vec3(1., .66, .34), vec3(.62, .82, 1.), mix(step(.6, azC(vec2(b, 5.))), .4, junto)) * w * 1.5 + vec3(.26, .15, .10) * exp(-abs(e) * 6.);
  }`;

let tiendas = null; // se dibuja una sola vez
// ligero: en Baja y Media la pared no lleva brillos; los del cristal los calcula el propio dibujo
export function materialFachada(T, ligero = false) {
  return material(ligero ? { vertexColors: true } : { vertexColors: true, roughness: .8 }, {
    tipo: ligero ? 'lam' : 'std', clave: 'ciudad', luz: true, uniforms: { tTi: { value: tiendas ||= texturaTiendas() } },
    parches: {
      vPars: 'varying vec2 vMe; varying vec3 vNorM;', vFin: 'vMe = uv; vNorM = normal;',
      fPars: `varying vec2 vMe; varying vec3 vNorM; uniform sampler2D tTi, uRuido; ${GLSL_PBR} float gVid = 0., gRu = .85, gMe = 0.; vec3 gNo = vec3(0.); ${GLSL_FOTO} ${GLSL_CIUDAD}
        float franja(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }`,
      albedo: `
        vec3 Ng = normalize(vNorM), Vg = normalize(vCalima), Tg = normalize(cross(vec3(0.,1.,0.), Ng) + 1e-5);
        float cod = (1. - vSol.w) * 8., tipo = floor(cod), sem = fract(cod), S = floor((1. - vSol.w) * 255. + .5);
        vec2 M = tipo < .5 ? vec2(1.5, 3.7) : tipo < 1.5 ? vec2(3., 3.5) : tipo < 2.5 ? vec2(3.2, 3.1) : tipo < 3.5 ? vec2(5., 5.) : tipo < 4.5 ? vec2(5., 7.) : tipo < 5.5 ? vec2(2.9, 3.) : tipo < 6.5 ? vec2(1.8, 3.6) : vec2(8., 3.);
        vec4 Hu = tipo < .5 ? vec4(.035, .965, .20, .985) : tipo < 1.5 ? vec4(.012, .988, .34, .90) : tipo < 2.5 ? vec4(.20, .80, .30, .84) : tipo < 3.5 ? vec4(.05, .95, .07, .76) : tipo < 4.5 ? vec4(.14, .86, .70, .86) : tipo < 5.5 ? vec4(.27, .73, .28, .80) : tipo < 6.5 ? vec4(.30, .92, .06, .94) : vec4(.02, .98, .42, .88);
        vec2 c = vMe / M, id = floor(c), f = fract(c), w = min(fwidth(c) * .75, .5); float lej = clamp(max(fwidth(c).x, fwidth(c).y) * 1.7 - .45, 0., 1.);
        // Balcones y paños ciegos por columnas: la misma cuenta está en vestido.js, que pone ahí las piezas con volumen
        float co = mod(id.x, 64.), arriba = 0., pt = tipo > 1.5 && tipo < 2.5 ? floor(mod(S, 6.) + .5) : tipo > 4.5 && tipo < 5.5 ? 10. + floor(mod(S, 5.) + .5) : -1.;
        float bal = pt < 0. ? 0. : pt < .5 ? 1. - mod(co, 2.) : pt < 1.5 ? step(abs(mod(co, 3.) - 1.), .5) : pt < 2.5 ? 1. : pt < 4.5 ? 0. : pt < 5.5 ? step(mod(co, 4.), 1.5) : pt < 10.5 ? step(mod(co + S, 3.), .5) : pt < 11.5 ? 0. : pt < 12.5 ? 1. - mod(co, 2.) : pt < 13.5 ? step(abs(mod(co + S, 4.) - 1.), .5) : 0.;
        if (bal > .5) { arriba = step(-.5, id.y); if (id.y > .5) Hu = tipo < 3. ? vec4(.17, .83, .02, .84) : vec4(.24, .76, .02, .80); }
        float hueco = mix(franja(f.x, Hu.x, Hu.y, w.x) * franja(f.y, Hu.z, Hu.w, w.y), (Hu.y - Hu.x) * (Hu.w - Hu.z), lej);
        if (abs(Ng.y) > .5 || pt > 3.5 && pt < 4.5 && abs(mod(co, 4.) - 2.) < .5) hueco = 0.;
        // Pared: revoco u hormigón, con chorretones y juntas
        vec2 ur = abs(Ng.y) > .5 ? vMe * .3 : vMe;
        // De qué está hecha: cada edificio tiene lo suyo, siempre entre lo que le va a su clase
        float hm = azC(vec2(S * 3.1, 17.)), zo = tipo > 4.5 && tipo < 5.5 ? step(vMe.y, .55 + .5 * hm) : 0.; // las casas, con zócalo de piedra del volcán
        float ca = tipo < .5 ? ${PBR.pintura} : tipo < 1.5 ? (hm < .45 ? ${PBR.losa} : ${PBR.hormigon}) : tipo < 2.5 ? (hm < .36 ? ${PBR.ladrillo} : hm < .54 ? ${PBR.azulejo} : hm < .72 ? ${PBR.canto} : ${PBR.revoco}) : tipo < 3.5 ? (hm < .34 ? ${PBR.volcanica} : hm < .62 ? ${PBR.losa} : ${PBR.azulejo}) : tipo < 4.5 ? (hm < .30 ? ${PBR.ladrillo} : ${PBR.ondulada}) : tipo < 5.5 ? (zo > .5 ? ${PBR.volcanica} : hm < .20 ? ${PBR.canto} : hm > .84 ? ${PBR.ladrillo} : ${PBR.revoco}) : tipo < 6.5 ? ${PBR.losa} : ${PBR.hormigon};
        vec2 up = ur * PB_M[int(ca + .5)]; vec4 pc = pbC(up, ca), pn = tipo < .5 ? vec4(.5, .5, .5, 0.) : pbNcerca(up, ca, length(vCalima)), ma = texture2D(uRuido, ur * .027 + sem);
        float mug = smoothstep(.46, .76, texture2D(uRuido, ur * vec2(.13, .012) + sem).g), pint = tipo > 4.5 && tipo < 5.5 || tipo > 1.5 && tipo < 2.5 ? 1. : 0.;
        float obra = step(${PBR.ladrillo} - .5, ca) * step(ca, ${PBR.canto} + .5) + zo; vec3 pared = mix(ca > ${PBR.revoco} - .5 && ca < ${PBR.revoco} + .5 ? mix(vec3(1.), pc.rgb, .6) : mix(pc.rgb, vec3(dot(pc.rgb, vec3(.333))), .22 * min(obra, 1.)), pc.rgb * pc.rgb, .24 * min(obra, 1.) * (1. - lej)) * (.82 + .32 * ma.r) * (1. - .26 * mug); gRu = clamp(pn.b * .8 + .16, .2, .96); gAO *= pc.a; vec2 re2 = pn.xy * 2. - 1.; gNo = (Tg * re2.x + vec3(0., re2.y, 0.)) * (1.5 + .5 * min(obra, 1.)) * (1. - .55 * lej);
        if (tipo < .5) { pared = .55 * mix(vec3(1.), pc.rgb, .5); gRu = .20 + .3 * pn.b; gMe = .8; }
        if (tipo > .5 && tipo < 1.5) pared *= 1. - .35 * smoothstep(.03, .0, abs(f.y - .97)) ;
        if (ca > ${PBR.ondulada} - .5 && ca < ${PBR.ondulada} + .5) { float ox = smoothstep(.58,.76, ma.g + mug * .2 + (1. - pc.a) * .12); gMe = .45 * (1. - ox); gRu = mix(.26 + .4 * pn.b, .9, ox); pared = mix(pared, vec3(.55,.22,.09) * pc.rgb, ox * .8); }
        if (tipo > 5.5 && tipo < 6.5) { pared *= f.x < .30 ? 1.08 : .6; gNo += Tg * (franja(f.x, -.02, .05, .02) - franja(f.x, .25, .31, .02)) * -.7 * (1. - lej); }
        pared *= 1. - .45 * smoothstep(.10, 0., f.y - Hu.w) * step(Hu.w, f.y) * step(Hu.x, f.x) * step(f.x, Hu.y) * (1. - lej); // sombra del dintel
        gAO *= 1. - arriba * .42 * smoothstep(.70, 1., f.y) * (1. - lej); // bajo la losa del balcón
        { float moja = uMojado * smoothstep(.34,.7,mug + ma.g * .45); pared *= 1. - .24 * moja; gRu = max(.2, gRu - .33 * moja); }
        { vec3 t = max(vColor.rgb, vec3(.02)); float lt = dot(t, vec3(.35, .5, .15)); pared *= mix(vec3(mix(lt, .34, min(obra, 1.) * .8)), t, .52 - .46 * min(obra, 1.)) / t * .9; } // pintura de calle, comida por el sol
        pared *= 1. - .72 * uNoche * smoothstep(320., 900., length(vCalima)); // la ciudad de enfrente, de noche, son sobre todo sus ventanas
        if (tipo > .5 && (tipo < 2.5 || tipo > 4.5 && tipo < 5.5) && lej < .7) { // repisa y su sombra; y el canto del muro, que se ve de lado porque el cristal va metido
          float rep = franja(f.x, Hu.x - .035, Hu.y + .035, w.x) * step(.05, Hu.z) * (1. - lej); if (tipo > 1.5 && Ng.y < .5 && !(pt > 3.5 && pt < 4.5 && abs(mod(co, 4.) - 2.) < .5)) { pared *= 1. + .30 * rep * franja(f.y, Hu.z - .045, Hu.z, w.y); pared *= 1. - .38 * rep * franja(f.y, Hu.z - .13, Hu.z - .045, w.y); }
          vec2 can = f + vec2(dot(Vg, Tg), Vg.y) / max(-dot(Vg, Ng), .16) * .18 / M; float jam = hueco * (1. - franja(can.x, Hu.x, Hu.y, w.x) * franja(can.y, Hu.z, Hu.w, w.y)) * smoothstep(.7, .4, lej); hueco *= 1. - jam; pared *= 1. - .42 * jam;
        }
        if (tipo > 2.5 && tipo < 3.5) pared = pared * 1.45 + .016; // los bajos oscuros conservan su dibujo en la sombra
        diffuseColor.rgb = pared;
        if (hueco > .004) {
          // Habitación: se cruza el rayo con una caja detrás del cristal
          float an = tipo < .5 ? 6. : tipo > 6.5 ? 4. : tipo > 5.5 ? 3. : 1., fo = tipo > 2.5 && tipo < 3.5 ? 6. : tipo > 6.5 ? 14. : 4.6; vec2 cr = vec2(c.x / an, c.y), ir = floor(cr), fr = fract(cr);
          vec3 rd = vec3(dot(Vg, Tg) / (M.x * an), Vg.y / M.y, max(-dot(Vg, Ng), .05) / fo), inv = 1. / (abs(rd) + 1e-4), qr = vec3(rd.x > 0. ? 1. - fr.x : fr.x, rd.y > 0. ? 1. - fr.y : fr.y, 1.) * inv;
          float tm = min(qr.x, min(qr.y, qr.z)), h1 = azC(ir + S * 1.7), h2 = azC(ir * 1.9 + S + 7.), h3 = azC(ir + S * .37 + 31.); vec3 p3 = vec3(fr, 0.) + rd * tm;
          bool techo = tm == qr.y && rd.y > 0., fondo = tm == qr.z;
          float ofi = tipo < 1.5 || tipo > 5.5 ? 1. : 0., pl = azC(vec2(ir.y, S)); // en oficinas se enciende casi toda la planta
          float en = ofi > .5 ? step(.52, pl * .62 + h1 * .5) : step(.50, h1); if (tipo > 2.5 && tipo < 3.5) en = step(.24, h1); if (tipo > 6.5) en = 1.; if (tipo > 3.5 && tipo < 4.5) en = step(.45, h1);
          vec3 lz = ofi > .5 ? mix(vec3(1., .80, .54), vec3(.68, .88, 1.), step(.55, azC(vec2(S, ir.y)))) : h2 < .72 ? vec3(1., .64, .30) : h2 < .88 ? vec3(1., .84, .62) : vec3(.42, .62, 1.); if (tipo > 6.5) lz = vec3(.52, .66, .59); if (tipo > 3.5 && tipo < 4.5) lz = vec3(1., .60, .24);
          vec3 par = mix(vec3(.50, .44, .37), vec3(.34, .40, .44), h3), cu = techo ? vec3(.72) : tm == qr.y ? vec3(.17, .12, .09) : par * (fondo ? 1. : .72);
          float caida = exp(-p3.z * (fo > 5. ? .7 : 1.1));
          if (tipo > 6.5) { // aparcamiento: forjado de vigas con tubos finos, pilares y una banda de color al fondo
            if (techo) cu = vec3(.30) * (.40 + .60 * smoothstep(.10, .17, abs(fract(p3.z * 5.) - .5))) + 10. * franja(fract(p3.x * an * 2.), .44, .56, .03) * franja(fract(p3.z * 3.), .2, .8, .04);
            else if (tm != qr.y) cu = mix(vec3(.27), azC(vec2(S, 2.)) < .5 ? vec3(.66, .40, .03) : vec3(.03, .20, .42), franja(p3.y, .34, .52, .015)) * (fondo ? 1. : .7);
            float t2 = .32 / rd.z; vec3 p2 = vec3(fr, 0.) + rd * t2; if (t2 < tm) cu = mix(cu, mix(vec3(.24), vec3(.60, .38, .02), step(p2.y, .36)), step(abs(fract(p2.x * an) - .5), .035));
          } else if (techo) cu += (ofi > .5 ? 5. * franja(fract(p3.x * an * .5), .36, .64, .04) * franja(fract(p3.z * 3.), .18, .82, .04) : 5. * smoothstep(.16, .05, length((p3.xz - .5) * vec2(1., .9))));
          if (fondo && tipo < 6.5) { float mu = step(p3.y, .24 + .30 * azC(vec2(floor(p3.x * 5.), S + ir.x))); cu = mix(cu, vec3(.07, .055, .05), mu * .85); cu = mix(cu, vec3(azC(ir + 3.), azC(ir + 5.), azC(ir + 8.)) * .8, step(abs(p3.x - .3 - .4 * h2), .10) * step(abs(p3.y - .62), .10) * (1. - ofi)); }
          if (lej < .6 && (tipo < 2.5 || tipo > 4.5 && tipo < 6.5)) { // la pared del costado también cuenta algo: puerta, cuadros, un zócalo y la mancha de luz de arriba
            float u = fondo ? p3.x * an * 1.3 : p3.z * 2.4, ku = floor(u) + (fondo ? 40. : 0.), fu = fract(u), hu = azC(vec2(ku, S + ir.x * 5. + ir.y * 11.)); float pd = step(abs(fu - .5), .34);
            if (!techo && tm != qr.y) { cu *= mix(vec3(.50, .46, .42), vec3(1.05), smoothstep(.15, .95, p3.y)) * (.55 + .75 * exp(-abs(fu - .5) * 2.2) * smoothstep(.2, 1., p3.y)); if (hu < .30) cu = mix(cu, vec3(.13, .085, .055), pd * step(p3.y, .80)); else if (hu < .62) cu = mix(cu, vec3(azC(vec2(ku, 3.)), azC(vec2(ku, 5.)), azC(vec2(ku, 8.))) * .45 + .04, step(abs(fu - .5), .26) * step(abs(p3.y - .66), .13)); else if (hu < .86) cu = mix(cu, vec3(.20, .16, .13) * (.4 + .9 * azC(vec2(floor(fu * 14.) + ku * 3., floor(p3.y * 7.)))), pd * step(p3.y, .88) * step(.16, fract(p3.y * 7.))); cu *= .82 + .18 * smoothstep(.0, .05, min(p3.y, 1. - p3.y)); }
          }
          if (lej < .6 && ofi > .5 && tipo < 6.5) { // oficina: puestos con pantallas, armarios al fondo y luz a charcos
            float md = azC(ir + S * .7), px = p3.x * an * 2.; if (fondo) { float arm = floor(px * 1.5 + md * 7.), alt = .22 + .42 * azC(vec2(arm, S + ir.y)); cu = mix(cu * (.62 + .38 * smoothstep(.0, .7, p3.y)), vec3(.16, .13, .11) * (.7 + .7 * azC(vec2(arm, 4.))), step(p3.y, alt) * step(.35, azC(vec2(arm, ir.x + 9.)))); cu *= .75 + .5 * smoothstep(.5, .1, abs(fract(px) - .5)); }
            float tp = (.30 + .25 * md) / rd.z; vec3 pp = vec3(fr, 0.) + rd * tp; if (tp < tm && pp.y > 0.) { float pu = floor(pp.x * an * 2.4), fx = fract(pp.x * an * 2.4), hay = step(.30, azC(vec2(pu, S + ir.y * 3.))); float mesa = step(pp.y, .235) * hay, pan = step(abs(fx - .5), .20) * step(.27, pp.y) * step(pp.y, .40) * hay * step(.45, azC(vec2(pu, 21.))), gente = step(length((vec2(fx, pp.y) - vec2(.82, .43)) * vec2(1., 1.5)), .085) + step(abs(fx - .82), .13 - .10 * smoothstep(.34, .40, pp.y)) * step(pp.y, .39); cu = mix(cu, vec3(.055, .05, .048), max(mesa, min(1., gente) * step(.72, azC(vec2(pu, 33.))) * hay) * .9); cu = mix(cu, vec3(.35, .75, 1.15), pan * .8); }
          }
          float cor = 0.; // cortina, estor o persiana
          if (tipo < 6.5 && !(tipo > 2.5 && tipo < 3.5)) { float ba = ofi > .5 ? step(.62, azC(id + S)) * .46 * azC(id * 1.3 + S) : h3 > .55 ? h2 * .95 : 0.; float fy = (f.y - Hu.z) / (Hu.w - Hu.z); cor = step(1. - ba, fy); if (ofi < .5 && h3 < .35) cor = max(cor, step(.62 - .3 * h2, abs(f.x - .5) / (Hu.y - Hu.x) * 2.)); }
          vec3 col = cu * caida * lz * (ofi > .5 ? .72 + .62 * h3 : 1.45); col = mix(col, lz * (.40 + .25 * sin(f.y * 60.) * (1. - lej)) * (ofi > .5 ? .34 : .62) * (.65 + .5 * p3.y), cor);
          if (tipo > 2.5 && tipo < 3.5) { // escaparate: estantes, color propio y cierre metálico
            float cual = floor(azC(vec2(floor(id.x * .5), S)) * 8.); vec2 cel = vec2(mod(cual, 4.), floor(cual / 4.)), gx = dFdx(c) * .25, gy = dFdy(c) * .25; float nt = nivelDe(dot(gx, gx), dot(gy, gy)) + ladoDe(tTi); vec3 to = cual < .5 || cual > 5.5 && cual < 6.5 ? vec3(1., .80, .56) : cual > 1.5 && cual < 2.5 ? vec3(.70, .88, 1.) : cual > 3.5 && cual < 5.5 ? vec3(.92, .97, 1.) : vec3(1., .90, .72);
            vec2 q3 = clamp(p3.xy, .012, .988); if (!fondo && tm == qr.x) q3 = vec2(p3.z, p3.y); // la pared del costado repite el fondo, en penumbra
            vec3 fo3 = techo ? vec3(.60) : tm == qr.y ? vec3(.30, .23, .17) * (.8 + .3 * step(.5, fract((floor(p3.x * 6.) + floor(p3.z * 6.)) * .5))) : textureLod(tTi, vec2((cel.x + q3.x) * .25, 1. - (cel.y + 1. - q3.y) * .25), nt).rgb * (fondo ? 1. : .55);
            float t1 = .34 / rd.z; vec3 p1 = vec3(fr, 0.) + rd * t1; if (t1 < tm && p1.x > .01 && p1.x < .99 && p1.y > .005 && p1.y < .99) { vec4 pr = textureLod(tTi, vec2((cel.x + p1.x) * .25, 1. - (cel.y + 3. - p1.y) * .25), nt); fo3 = mix(fo3, pr.rgb / max(pr.a, .01) * 1.15, pr.a); }
            col = fo3 * to * (.62 + .5 * p3.y) * 1.25 * (.75 + .5 * h3); col += to * .35 * smoothstep(.70, .755, f.y); cu = fo3 * 1.25 + col * .18 * en; caida = max(caida, .85); // de día también se ve lo que vende, con las luces de dentro
          }
          float ci = tipo > 2.5 && tipo < 3.5 && en < .5 ? 1. : 0.; col = mix(col, lz * vec3(.34, .27, .22) * 1.2, lej * (tipo > 2.5 && tipo < 3.5 ? 0. : .9)); en = mix(en, ofi > .5 ? .46 : .5, lej * .92);
          float co = max(-dot(Vg, Ng), 0.), rf = .04 + .96 * pow(1. - co, 5.); vec3 Rg = reflect(Vg, normalize(Ng + (Tg * (azC(id + S) - .5) + vec3(0., azC(id * 2.1 + S) - .5, 0.)) * .022)); Rg.y = abs(Rg.y) + .004;
          vec3 cie = min(cieloFoto(Rg, 2.), vec3(4.)) * (1. - uNoche * .4); if (uNoche > .01) cie += uNoche * ciudadReflejada(Rg, max(ma.b * .02, lej * .3), vec2(.62));
          vec3 dia = cu * (caida * .5 + .04) * cieloDifuso(Ng) * (1. - .7 * cor) + cor * vec3(.5, .47, .42) * cieloDifuso(Ng) * .7; if (tipo > 2.5 && tipo < 3.5) dia += col * en * .62; // de día las tiendas también tienen la luz puesta: en la acera en sombra eran agujeros negros
          float marco = tipo < .5 ? 0. : (1. - franja(f.x, Hu.x + .022, Hu.y - .022, w.x) * franja(f.y, Hu.z + .02, Hu.w - .02, w.y)) * (1. - lej);
          if (tipo > 1.5 && tipo < 2.5 || tipo > 4.5 && tipo < 5.5) marco = max(marco, franja(f.x, .488, .512, w.x) * (1. - lej));
          if (tipo > 6.5) { cie *= 0.; rf = 0.; marco = 0.; }
          vec2 mx = dFdx(vMe) * .5, my = dFdy(vMe) * .5; vec3 chapa = vec3(.035, .034, .033); if (ci > .5) chapa = vec3(.22, .23, .24) * textureLod(uPbrC, vec3(vMe * .5, ${PBR.persiana}), nivelDe(dot(mx, mx), dot(my, my)) + ladoDe(uPbrC)).rgb * 2.857;
          vec3 em = (col * en * uNoche * 1.25 + dia * (1. - uNoche * .96)) * (1. - rf) + cie * (rf + (tipo < .5 ? .16 : .05)) * vSol.y;
          diffuseColor.rgb = mix(pared, mix(vec3(.006), chapa, max(marco, ci)), hueco);
          totalEmissiveRadiance += em * hueco * (1. - marco) * (1. - ci); gVid = hueco * (1. - ci); gNo *= 1. - hueco;
          // Biseles del hueco y perfil metálico visto de canto.
          vec2 bisel = exp(-abs(f - Hu.xz) * 62.) - exp(-abs(f - Hu.yw) * 62.);
          gNo += (Tg * bisel.x + vec3(0.,bisel.y,0.)) * .72 * (1. - lej);
        }`,
      rugosidad: 'roughnessFactor = mix(gRu, .5, gVid);', metal: 'metalnessFactor = gMe * (1. - gVid);',
      normal: 'normal = normalize(normal + (viewMatrix * vec4(gNo, 0.)).xyz);',
    },
  });
}

// --- Letreros y pantallas ---------------------------------------------------
// Nombres y anuncios inventados para esta isla.
const HOR = [['Salitre', '#ff5a3c'], ['Bar La Marea', '#38e6d0'], ['Timple Club', '#ff3f8e'], ['Gofio 24 h', '#ffc23a'], ['Hotel Médano', '#6fb8ff'], ['Neumáticos Picón', '#ff8a2a'], ['Ciudad Circuito', '#ff4a2a'], ['Papas y Mojo', '#8dff6a'], ['Alisio Audio', '#5ad8ff'], ['Faro Rojo', '#ff3030'], ['Sala Obsidiana', '#c08aff'], ['Churros del Muelle', '#ffd98a']];
const VER = [['HOTEL', '#ff5a3c'], ['CLUB', '#ff3f8e'], ['CINE', '#ffd24a'], ['MOJO', '#6dff8a'], ['RADIO', '#48dcff'], ['BILLAR', '#b48aff'], ['TALLER', '#ff9430'], ['PULPO', '#38e6d0']];
const CARTEL = [['Vino de ceniza', 'Bodega Malpaís Alto', '#3a0c14', '#ff6a3a'], ['Radio Calima', 'Toda la isla en el 98.7', '#04303a', '#48f0dc'], ['Sal de las Eras', 'Recogida a mano', '#0d2a52', '#ff8fb0'], ['Esta noche se corre', 'Barrio contra barrio', '#120a22', '#ff3d6e'], ['Queso Tabaiba', 'De cabra y de aquí', '#40280a', '#ffd257'], ['Refresco Tuno', 'Pica un poco', '#2c0634', '#ff4fd0'], ['Timple en directo', 'Sala Obsidiana', '#0a1a3e', '#7aa8ff'], ['Llantas Basalto', 'Negras como la isla', '#17181c', '#ffb02e']];
export const COLORES = { h: HOR.map(q => q[1]), v: VER.map(q => q[1]), c: CARTEL.map(q => q[3]) };
// Rótulos de los atajos y de los circuitos: van en el hueco que dejan los locales
const SITIO = [['ESTACIÓN ESPEJOS', '#e8f4ff', '#0a4a7a'], ['ESTANCO · LÍNEA 2', '#f3e2b8', '#123a2c'], ['RADAR · MONORRAÍL', '#ffffff', '#0b3f78'], ['MERCADO DE LA LONJA', '#ffe9c4', '#7a1f14'], ['BODEGA DEL LAGAR', '#ffd9a0', '#3a1408'], ['EQUIPAJES', '#14120c', '#e8b010'], ['TUBO DE LAVA', '#ffb45a', '#1a0d08'], ['SALIDA', '#ffffff', '#0d6a3a']];
const N = 2048, uvDe = (x, y, w, h) => [(x + 2) / N, 1 - (y + h - 2) / N, (x + w - 2) / N, 1 - (y + 2) / N];
export const uvLetrero = { e: k => uvDe((k % 2) * 512, 1536 + Math.floor(k % 8 / 2) * 128, 512, 128), h: k => uvDe(0, (k % 12) * 128, 1024, 128), v: k => uvDe(1024 + (k % 8) * 128, 0, 128, 1024), c: k => uvDe(1024 + (k % 2) * 512, 1024 + Math.floor(k % 8 / 2) * 256, 512, 256) };

function texturaLetreros() {
  const [c, g] = lienzo(N, N); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.textAlign = 'center'; g.textBaseline = 'middle';
  const tubo = (txt, x, y, font, col, max) => { // tubo de neón: halo, color y núcleo claro
    g.font = font; g.lineJoin = 'round'; for (const [bl, lw, a, k] of [[26, 9, .55, col], [10, 6, .9, col], [0, 2.4, 1, '#fff4ea']]) { g.save(); g.globalAlpha = a; g.shadowColor = col; g.shadowBlur = bl; g.strokeStyle = k; g.lineWidth = lw; g.strokeText(txt, x, y, max); g.restore(); }
  };
  HOR.forEach(([txt, col], i) => {
    const y = i * 128; g.save(); g.beginPath(); g.rect(0, y, 1024, 128); g.clip();
    if (i % 3 === 2) { g.fillStyle = col; g.fillRect(10, y + 12, 1004, 104); g.fillStyle = '#0c0a0c'; g.font = '800 84px "Saira", "Arial Narrow", sans-serif'; g.fillText(txt, 512, y + 68, 940); } else { tubo(txt, 512, y + 68, `${i % 2 ? '700' : 'italic 800'} 86px "Saira", "Arial Narrow", sans-serif`, col, 920); if (i % 2) { g.shadowColor = col; g.shadowBlur = 14; g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(18, y + 14, 988, 100); } }
    g.restore();
  });
  SITIO.forEach(([txt, col, f], i) => { const x = (i % 2) * 512, y = 1536 + Math.floor(i / 2) * 128; g.save(); g.shadowBlur = 0; g.fillStyle = f; g.fillRect(x, y, 512, 128); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(x + 9, y + 9, 494, 110); g.fillStyle = col; g.font = '700 62px "Saira", "Arial Narrow", sans-serif'; g.fillText(txt, x + 256, y + 68, 460); g.restore(); });
  VER.forEach(([txt, col], i) => {
    const x = 1024 + i * 128, paso = 1024 / (txt.length + .6); g.save(); g.beginPath(); g.rect(x, 0, 128, 1024); g.clip(); if (i % 2) { g.fillStyle = col; g.globalAlpha = .16; g.fillRect(x + 6, 6, 116, 1012); g.globalAlpha = 1; } g.shadowColor = col; g.shadowBlur = 12; g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(x + 10, 10, 108, 1004); g.shadowBlur = 0;
    [...txt].forEach((l, k) => tubo(l, x + 64, paso * (k + .82), '800 118px "Saira", "Arial Narrow", sans-serif', col, 92)); g.restore();
  });
  CARTEL.forEach(([a, b, f, col], i) => {
    const x = 1024 + (i % 2) * 512, y = 1024 + Math.floor(i / 2) * 256; g.save(); g.beginPath(); g.rect(x, y, 512, 256); g.clip(); const gr = g.createLinearGradient(x, y, x + 512, y + 256); gr.addColorStop(0, f); gr.addColorStop(1, col); g.fillStyle = gr; g.fillRect(x, y, 512, 256); g.globalAlpha = .5; g.fillStyle = f; g.strokeStyle = '#fff';
    if (i % 4 === 0) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + 220 + k * 70, y + 256); g.lineTo(x + 330 + k * 60, y + 70 + k * 22); g.lineTo(x + 470 + k * 60, y + 256); g.fill(); }
    else if (i % 4 === 1) { g.lineWidth = 7; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + 440, y + 140, 22 + k * 26, -2.5, -.6); g.stroke(); } }
    else if (i % 4 === 2) { g.lineWidth = 6; for (let k = 0; k < 7; k++) { g.beginPath(); for (let u = 0; u <= 32; u++) g.lineTo(x + u * 16, y + 130 + k * 20 + Math.sin(u * .5 + k * .8) * 12); g.stroke(); } }
    else for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(x + 250 + k * 40, y + 256); g.lineTo(x + 350 + k * 40, y); g.lineTo(x + 366 + k * 40, y); g.lineTo(x + 266 + k * 40, y + 256); g.fill(); }
    g.globalAlpha = 1; g.textAlign = 'left'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 12; g.font = '800 60px "Saira", "Arial Narrow", sans-serif'; g.fillText(a, x + 26, y + 104, 460); g.font = '500 30px "Saira", "Arial Narrow", sans-serif'; g.fillText(b, x + 28, y + 158, 440); g.restore();
  });
  return textura(c, { aniso: 8 });
}
// Color del vértice: r fuerza, g parpadeo (0 o 1), b semilla. Las pantallas (g = .5) llevan puntos de luz y barrido.
export function materialLetreros() {
  return material({ map: texturaLetreros(), vertexColors: true, roughness: .4 }, { clave: 'letreros', parches: {
    vPars: 'varying vec2 vPx;', vFin: 'vPx = uv;', fPars: 'varying vec2 vPx;',
    albedo: `vec3 le = texture2D(map, vMapUv).rgb; float fu = vColor.r * 8., tipoL = vColor.g, se = vColor.b, on = 1.;
      if (tipoL > .8) on = .35 + .65 * step(.12, fract(sin(floor(uTiempo * 9. + se * 40.)) * 43.7)) * step(.05, fract(uTiempo * .23 + se)); else if (tipoL > .3) { vec2 px = vPx * 2048. / 4.; float ve = clamp(1.4 - max(fwidth(px).x, fwidth(px).y) * 1.6, 0., 1.); vec2 q = fract(px) - .5; le *= mix(1., 1.9 * smoothstep(.5, .22, length(q)), ve); le *= .86 + .20 * smoothstep(.0, .06, abs(fract(vPx.y * 4. - uTiempo * .22 + se) - .5)) ; }
      diffuseColor.rgb = vec3(.012); { vec3 lz = le * le * fu * on * (.18 + .82 * uNoche); totalEmissiveRadiance += lz / (1. + .10 * max(lz.r, max(lz.g, lz.b))); } // los rótulos de fondo claro se quemaban a blanco y perdían su color`,
  } });
}

// --- Resplandores: discos y conos de luz que miran a la cámara ----------------
// lista: [x, y, z, radio, r, g, b, caída]. Caída > 0: cono hacia abajo de esa altura.
// lejos: metros a los que se apagan. desde: si se da, solo se ven a partir de ahí y crecen con la distancia, para que la ciudad brille desde el monte
export function crearResplandores(lista, lejos = 420, desde = 0) {
  if (!lista.length) return null;
  const g = new InstancedBufferGeometry(), q = new PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = lista.length;
  g.setAttribute('aP', new InstancedBufferAttribute(new Float32Array(lista.flatMap(l => l.slice(0, 4))), 4)); g.setAttribute('aC', new InstancedBufferAttribute(new Float32Array(lista.flatMap(l => l.slice(4, 8))), 4));
  const m = new Mesh(g, new ShaderMaterial({ ...SUMA, side: DoubleSide, uniforms: { uLamparas: uniformes.uLamparas },
    vertexShader: `attribute vec4 aP, aC; varying vec2 vU; varying vec4 vC; varying float vL;
      void main(){ vU = position.xy; vC = aC; vec3 c = aP.xyz, F = cameraPosition - c; float d = length(F); vL = smoothstep(${lejos.toFixed(1)}, ${(lejos * .38).toFixed(1)}, d) * smoothstep(${desde ? `${desde.toFixed(1)}, ${(desde * 1.7).toFixed(1)}` : '1.5, 7.'}, d); float tam = aP.w${desde ? ' * (1. + d * .0022)' : ''}; F /= d; vec3 R = normalize(cross(vec3(0.,1.,0.), F)), U = aC.w > 0. ? vec3(0.,1.,0.) : cross(F, R);
        vec3 p = aC.w > 0. ? c + R * position.x * tam - vec3(0., (.5 - position.y * .5) * aC.w, 0.) : c + (R * position.x + U * position.y) * tam + F * .3; if (vL <= 0.) p = vec3(0., -1e4, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `${GLSL_PLIEGUE} uniform float uLamparas; varying vec2 vU; varying vec4 vC; varying float vL; void main(){ float a; if (vC.w > 0.) { float y = .5 - vU.y * .5, an = .06 + .94 * y; a = exp(-pow(vU.x / an, 2.) * 3.6) * (1. - y) * (1. - y) * .55 * smoothstep(0., .04, y); } else { float d = length(vU); a = max(0., 1. - d); a = a * a * (.35 + .65 * a * a); } gl_FragColor = suma(vC.rgb * a * vL * uLamparas); }`,
  })); m.frustumCulled = false; m.renderOrder = 5;
  const aP = g.getAttribute('aP'); m.poner = (k, si) => { aP.array[k * 4 + 3] = si ? lista[k][3] : 0; aP.needsUpdate = true; }; return m; // apaga o enciende uno
}
