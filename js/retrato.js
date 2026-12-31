// El mismo material para las fotos de la radio, el editor y los actores de las cinemáticas.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from './three.min.js';
import { GLSL_PBR, PBR } from './pbr.js';
import { GLSL_PRENDA } from './vestuario.js';
import { GLSL_TEZ } from './tez.js';
import { MECHA } from './mechas.js';
import { BORDADO, VISOR, CALOTA, RIZOS } from './equipo-piloto.js';

// Piel a escala milimétrica. RG es la pendiente de las depresiones, B su profundidad y A el moteado.
// Baldosa periódica compartida por todo el reparto. Los mipmaps filtran los poros a distancia.
let poros;
export function microPiel() {
  if (poros) return poros;
  const n = 256, h = new Float32Array(n * n), mapa = new Uint8ClampedArray(n * n * 4);
  const pos = (x, y) => (y & 255) * n + (x & 255);
  let seed = 975;
  const azar = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) {
    const x = azar() * n, y = azar() * n, r = .55 + azar() * 1.4, s = .3 + azar() * .7;
    for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) {
      const a = Math.floor(x) + u, b = Math.floor(y) + v;
      const t = ((a - x) ** 2 + (b - y) ** 2 * .7) / (r * r);
      h[pos(a, b)] += s * Math.exp(-t) * (1 - .6 * t);
    }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = pos(x, y);
    mapa[i * 4] = 128 + (h[pos(x + 1, y)] - h[pos(x - 1, y)]) * 126;
    mapa[i * 4 + 1] = 128 + (h[pos(x, y + 1)] - h[pos(x, y - 1)]) * 126;
    mapa[i * 4 + 2] = 255 * Math.max(0, h[i]);
    mapa[i * 4 + 3] = 255 * azar();
  }
  poros = new DataTexture(new Uint8Array(mapa.buffer), n, n);
  poros.wrapS = poros.wrapT = RepeatWrapping;
  poros.magFilter = LinearFilter; poros.minFilter = LinearMipmapLinearFilter;
  poros.generateMipmaps = true;
  poros.needsUpdate = true;
  return poros;
}

export const LUZ = /* glsl */ `
  ${GLSL_PBR}
  uniform sampler2D tLam, tPiel;
  uniform float uReal, uEdad, uTez;
  uniform vec3 uFilo, uOjo, uManga, uBanda;
  varying vec2 vLa;
  varying vec3 vP, vQ, vLuzLocal;
  float gLum = 0., gA = 1.;
  float luzP(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
  ${GLSL_PRENDA}
  // Las mechas llevan intensidad y cobertura en los canales rojo y verde.
  vec3 laminado(float tipo) {
    float q = floor(tipo + .5);
    if (q == ${MECHA}.) {
      float hebra = vLa.x + .042 * sin(vLa.y * 11. + vQ.y*52.);
      float peso = 1. - smoothstep(.16,.57,abs(hebra-.5));
      gA = peso * (.99 - .7 * smoothstep(.82,1.,vLa.y)) * (.16+.84*smoothstep(.0,.17,vLa.y));
      float fino = sin(hebra*17. + vQ.y*11.) * (1.-smoothstep(.06,.22,fwidth(hebra)));
      if (gA < .06) discard;
      return vec3(.96 + fino*.45);
    }
    if (uReal < .5 || q == 4. || q == 6. || q > ${BORDADO}.) return vec3(1.);
    vec3 t = texture2D(tLam, vLa).rgb;
    if (q == 2.) {
      float h = pow(t.g, .4545);
      bool fino = vQ.y < .08;
      if(uTez>.5 && fino && vQ.y>.015)discard;
      gA = vQ.y < .015 ? .60 * smoothstep(.34, .94, h) : fino ? smoothstep(.05, .92, h) : smoothstep(.41, .83, h);
      if (gA < .025) discard;
      gLum = pow(t.r, .4545);
      return vec3(clamp((fino ? .94 : .62) + (gLum - .5) * 1.88, .085, 1.7));
    }
    gLum = sqrt(luzP(t));
    return t;
  }
  float manchaP(vec2 v) { return exp(-dot(v, v)); }
  ${GLSL_TEZ}
  float brilloP(vec3 n, vec3 h, float p) { return pow(max(0., dot(n,h)), p); }
  // Rectángulos suaves del box reflejados en la pantalla curva.
  float panelP(vec2 d, vec2 r) {
    vec2 a = abs(d) - r;
    return 1. - smoothstep(-.012, .023, max(a.x, a.y));
  }
  vec3 reflejoP(vec3 n, vec3 v, float metal) {
    vec3 r = reflect(-v, n);
    float borde = pow(1. - clamp(dot(n, v), 0., 1.), 4.);
    vec2 p = vec2(r.x, r.y + r.x * r.x * .13);
    float risco = .045 * sin(r.x*11.) + .013 * sin(r.x*36.) + .009 * sin(r.x*74.);
    vec3 asfalto = mix(vec3(.016,.022,.03), vec3(.092,.082,.08), smoothstep(-.27,-.11,p.y));
    vec3 aire = mix(vec3(.67,.34,.15), vec3(.095,.244,.44), smoothstep(.02,.42,p.y));
    vec3 cielo = mix(asfalto,vec3(.014,.019,.026),smoothstep(-.13,-.07,p.y));
    cielo = mix(cielo,aire,smoothstep(-.015,.009,p.y-risco));
    cielo += vec3(.45,.295,.144) * exp(-abs(p.y - .074) * 16.);
    #ifdef CON_SESGO
      vec3 mundo = transpose(mat3(viewMatrix)) * r;
      cielo = mix(cielo, cieloFoto(mundo, 2.), smoothstep(.01,.25,mundo.y) * .85);
    #endif
    float techo = panelP(p - vec2(-.37,.38), vec2(.37,.04)) + panelP(p - vec2(-.37,.52), vec2(.37,.022));
    float linea = panelP(p - vec2(.65,.24), vec2(.013,.18));
    return cielo * (.29 + borde * .55) + (.21 + .43 * metal) * (vec3(.69,.86,1.) * techo + vec3(1.,.51,.24) * linea);
  }
  vec3 corneaP(vec3 n, vec3 v, vec3 c, vec3 L) {
    vec2 d = vec2(abs(vP.x) - uOjo.x, vP.y - uOjo.y) * 1000.;
    float lado = smoothstep(6.5, 14., abs(d.x));
    float sombra = smoothstep(-4., 5., d.y-uHitos.x) * .69;
    // La textura aporta el tono del iris. Profundidad, limbo, fibras y pupila se evalúan en milímetros.
    vec2 iris = vec2(sign(vP.x)*d.x,d.y-uHitos.x*.48) + .57*v.xy;
    float r = length(iris), aa = clamp(fwidth(r)*.62,.16,1.3);
    float ang = atan(iris.y,iris.x);
    float ruido = sin(ang*32.+r*.86) * sin(ang*17.-r*.29) + .65*sin(ang*73.+r*.57);
    float pupila = 1.-smoothstep(2.56-aa,2.56+aa,r);
    float anillo = 1.-smoothstep(5.65-aa,5.65+aa,r);
    float luz = max(0.,dot(n,L));
    vec3 color = mix(vec3(luzP(c)),c,.37);
    if(uBentor>.5)color=mix(color,vec3(.045,.037,.023),anillo*.87);
    vec3 fibras = color*(.42+.94*(1.-smoothstep(-2.8,1.7,iris.y))) + vec3(.024,.012,.003)*exp(-abs(r-2.9)*2.);
    fibras *= (1. + ruido*.19*(1.-smoothstep(.2,.8,aa))) * (.32+.68*smoothstep(.0,.92,5.4-r));
    color = mix(color * mix(vec3(.47,.49,.48),vec3(.55,.29,.26),lado),fibras,anillo);
    color = mix(color,vec3(.003,.002,.001),pupila) * (1.-sombra)*(.44+.58*luz);
    vec2 p = vec2(sign(vP.x)*d.x, d.y) - v.xy * 4. - vec2(.0,uHitos.x*.89);
    float radio = clamp(length(fwidth(p))*.34, .71, 1.65);
    float destello = manchaP((p - vec2(-1.72,.38)) / radio);
    float reflejo = manchaP((p - vec2(2.4,.36)) / (radio * .58));
    float cielo = smoothstep(-1.,3.,p.y) * manchaP(p/vec2(6.,4.));
    float ventana = manchaP((p-vec2(-1.,1.4))/vec2(3.2,.73));
    return color + vec3(.79,.90,1.) * (.065*cielo + 1.65*destello + .23*reflejo + .054*ventana) * (1.-lado);
  }
  // Sombra blanda de la punta y el puente de la nariz. El vector de la luz gira en el espacio de la cabeza.
  float sombraRasgo(vec3 delta, vec3 eje, float radio) {
    float t = dot(delta,eje);
    float borde = .0019 + .32*max(t,0.);
    return smoothstep(.001,.010,t)*(1.-smoothstep(radio-borde,radio+borde,length(delta-eje*t)));
  }
  vec3 retrato(vec3 n, vec3 v, inout vec3 base, vec3 PV) {
    vec3 c = base;
    float q = uReal > .5 ? floor(vQ.x + .5) : 4.;
    float pieza = q == 1. ? floor(vQ.y) : 0.;
    float brillo = q == 1. ? fract(vQ.y) : vQ.y;
    float ao = clamp(1. - .82 * vQ.z, .18, 1.);
    vec3 L = normalize(vec3(-.72,.57,.60)), F = normalize(vec3(.81,.17,.57));
    vec3 H = normalize(L + v), R = normalize(vec3(.76,.39,-.56));
    if (dot(n,v) < 0.) n = -n;
    if (q == 3.) return corneaP(n,v,c,L);
    if (q == ${VISOR}.) return c + reflejoP(n,v,1.) * vec3(.84,.88,.94);
    vec3 N = n;
    vec3 sol = vec3(1.13,.955,.79), cielo = vec3(.54,.74,1.);
    float gr = texture2D(tPiel,vP.xy * 2.8 + vP.z * .58).a - .5;
    float distancia = length(fwidth(vP));
    float cerca = 1. - smoothstep(.0012,.0045,distancia);
    bool piel = q == 0., tela = q == 1. || q == ${BORDADO}., pelo = q == 2. || q == ${RIZOS}.;
    if (q == 6.) {
      float a = atan(vP.x, vP.z) * 64.;
      n = normalize(n + vec3(cos(a), sin(vP.y*1280. + sin(a)), 0.) * .105 * cerca);
      c *= .72 + .11 * sin(a) + .14 * gr;
    }
    if (q < 2.5) {
      // Derivadas del albedo en el texel real del atlas (1K o 2K).
      vec2 px = 1. / vec2(textureSize(tLam,0));
      vec3 W = pelo ? vec3(1.,0.,0.) : vec3(.299,.587,.114);
      float e = pelo ? .4545 : .5;
      vec2 grad = gLum - pow(max(vec2(0.), vec2(dot(texture2D(tLam,vLa + vec2(px.x,0.)).rgb,W),
          dot(texture2D(tLam,vLa + vec2(0.,px.y)).rgb,W))), vec2(e));
      grad *= piel ? 1.65 : pelo ? 2.8 : 1.55;
      if (piel) {
        vec4 poro = texture2D(tPiel, vLa * 6.7);
        grad += (poro.xy - .502) * .51 * cerca;
        gr = poro.a - .5;
        c *= 1. - .18 * poro.b * cerca;
      } else if (tela && vLa.x > .75 && vLa.y > .625) {
        grad += (pbN(vLa * 16., ${PBR.cuero}).xy - .5) * cerca;
      }
      n = pbNormal(n, -PV, vLa, clamp(grad,-.65,.65));
    }
    if (pieza > .5 && uMuestras > .5) n = prendaP(c,vLa,vP,pieza,cerca,n,PV);
    if (q == ${RIZOS}.) {
      vec3 bucle = texture2D(tPiel, vP.xy * 1.5 + vP.z * .8).xyz;
      n = normalize(n + (bucle - vec3(.5,.5,.08)) * 1.55);
      c *= .64 + .56 * gr;
    }
    float fr = pow(1. - clamp(dot(N,v),0.,1.), 3.);
    float k = dot(n,L), suave = dot(N,L);
    float rebote = clamp(.5 + .5 * N.y,0.,1.);
    vec3 relleno = cielo * (.046 + .106 * rebote + .16 * max(0.,dot(n,F))) + vec3(.049,.030,.023) * (1. - rebote);
    float filo = pow(max(dot(N,R),0.),1.8);
    vec3 borde = mix(vec3(.72,.86,1.),uFilo,.22) * filo;
    if (piel) {
      // La luz roja penetra más. La normal gruesa gobierna la penumbra, el poro solo rompe el brillo.
      vec3 cara = vec3(abs(vP.x), vP.yz) - uOjo;
      // Solapar los tonos a ambos lados de la unión del cuello, bajo la oreja.
      float cuello=smoothstep(.058,.093,-cara.y)*(1.-smoothstep(.119,.165,-cara.y))*smoothstep(.031,.071,-cara.z);
      c=mix(c,uTono*vec3(.74,.79,.92)*(.96+.15*gr),cuello*.87);
      float vello = 0.;
      if (uTez > .5 && brillo > .32 && brillo < .36) {
        vello=tezP(c,n,PV,vec3(vP.x,cara.y,cara.z)*1000.,cerca);
        k=dot(n,L);
      }
      float frente = smoothstep(-.045,.0, cara.z);
      float orbita = manchaP(cara.xy / vec2(.023,.013)) * frente;
      float mejilla = manchaP((cara.xy - vec2(.009,-.026)) / vec2(.027,.018)) * frente;
      float zonaT = manchaP(vec2(vP.x / .019, cara.y / .057)) * frente;
      vec3 local = vec3(vP.x,cara.y,cara.z);
      float nariz = sombraRasgo(vec3(0.,-.034,.039)-local,vLuzLocal,.010);
      float puente = sombraRasgo(vec3(0.,-.017,.031)-local,vLuzLocal,.007);
      float sombra = max(nariz,puente)*smoothstep(-.018,.009,local.z);
      float labio = manchaP(vec2(vP.x/.019,(cara.y-uHitos.z*.001)/.011)) * smoothstep(.015,.031,cara.z);
      float labios = labio * smoothstep(.12,.28,(c.r-c.g)/max(.05,c.r));
      float humedo = manchaP(vec2(cara.x/.012,(cara.y+.0042-19.*cara.x*cara.x)/.0011))*frente;
      float ojeras = manchaP(vec2(cara.x/.018,(cara.y+.008-14.*cara.x*cara.x)/.006))*frente;
      float raiz = manchaP((cara.xy-vec2(.0,.009))/vec2(.023,.007))*frente;
      float pecas = texture2D(tPiel, vLa * .56).a;
      vec2 marca = texture2D(tPiel,vLa*.18).ba;
      float moteado = (marca.y-.5)*.064 + (pecas-.5)*.052;
      c *= vec3(1.+moteado,1.+moteado*.71,1.+moteado*.48) * (1.-.19*marca.x*mejilla);
      c *= mix(vec3(1.),vec3(.76,.67,.67),ojeras);
      c *= 1.-.22*raiz;
      c *= 1.-.055*labios*sin(2400.*vP.x+gr*4.+cos(cara.y*500.))*cerca;
      c = mix(c,vec3(luzP(c)),.093) * (1. - .12 * orbita) * (1. - .13 * smoothstep(.71,.96,pecas) * mejilla);
      c *= mix(vec3(1.),vec3(1.035,.85,.82),mejilla);
      // Pliegues finos del párpado y el surco de la sonrisa. Se filtran al alejar la cámara.
      if (uEdad > .0 && cerca > .0) {
        float ojo = cara.y + .010 - cara.x*abs(cara.x)*10.;
        float patas = manchaP(vec2((cara.x-.017)/.009,(cara.y+.005)/.008));
        float pliegue = manchaP(vec2(cara.x/.016, ojo/.0011));
        pliegue += patas * (.5+.5*sin(cara.y*1520. + cara.x*410. + gr*.5));
        float boca = abs(vP.x) - .021 + .45 * (cara.y+.05) + 10.*pow(abs(cara.y+.05),2.);
        pliegue += manchaP(vec2(boca/.0021, (cara.y+.05)/.018));
        c *= 1. - .25 * pliegue * frente * uEdad * cerca;
      }
      // La luz ambiente del circuito recibe los mismos tonos y marcas de la cara.
      base = c;
      vec3 sss = clamp((mix(suave,k,.28) + vec3(.51,.37,.31)) / vec3(1.51,1.37,1.31),0.,1.);
      vec3 luz = sss * sss * sol * .84 * (1.-vec3(.67,.80,.85)*sombra) + relleno + vec3(.047,.017,.011) * (1. - rebote);
      luz += cielo * .081 * max(0.,dot(n,F)) + vec3(.007,.009,.014);
      float gras = .69 + .44 * zonaT + .23 * mejilla - .18 * orbita + .38 * labios;
      float brilloPiel = (brilloP(n,H,31.) * .065 + brilloP(n,H,112.) * .093 * gras + brilloP(n,normalize(v+F),58.) * .016);
      vec3 s = c * luz * (.98 + .10 * gr) * pow(vec3(ao),vec3(1.36,1.47,1.56));
      s += (1.-.85*vello)*brilloPiel * gras * (.93 + gr * .76) * ao * ao * (1.-.91*sombra);
      s += vec3(.84,.94,1.) * (humedo*(.034+.08*brilloP(n,H,8.)) + labios*.085*brilloP(n,H,62.));
      s += borde * (.083 + .54*c) * (.40+fr) * ao;
      s += (borde * (.15 + c * .74) + vec3(1.,.41,.2) * max(0.,-suave) * c * .18) * fr * ao;
      return s * (.85+.15*rebote);
    }
    if (q == ${MECHA}.) {
      // La dirección del brillo sigue cada cinta, aun al girar la cabeza.
      vec3 eje = dFdy(PV) * dFdx(vLa.x) - dFdx(PV) * dFdy(vLa.x);
      vec3 T = eje * inversesqrt(max(dot(eje,eje),1.e-16));
      float t = abs(dot(H,T));
      float a = exp(-48.*t*t) * max(.0,k);
      float b = exp(-19.*t*t) * max(.0,k);
      return c * (sol * (.08+.66 * max(.0,k)) + relleno + .22*b) +
        (.014*a + borde*(.018 + .25*c) * (.5+fr)) * (.34+.86*brillo);
    }
    if (pelo) {
      vec3 T = normalize(vec3(0.,-1.,.06) + n * (n.y + (gLum-.5)*.24));
      float a = dot(T,H);
      float hebra = pow(max(0.,1. - a*a),48.) * smoothstep(.08,.76,k);
      if(uTez>.5 && uBentor>.5 && brillo>.2){
        c=peloCortoP((vP-vec3(0.,uOjo.yz))*1000.,c);
        base=c;
      }
      float fibra = q == 2. && brillo < .08 ? .18 : 1.;
      if (q == ${RIZOS}.) {
        vec3 bucle = texture2D(tPiel,vP.xy * 5.2 + vP.z * 1.9).rgb;
        float rizo = max(.0, dot(n,H) + .47 * (bucle.g - .54));
        return c * (.14 + max(0.,k)) + vec3(.022,.019,.018) * rizo*rizo * (.53 + gr)
            + borde * (.015 + .058 * fr) + vec3(.003,.003,.004);
      }
      return c * (sol * (.052 + .62 * max(0.,k)) + relleno) * (.88 + gr*.22)
          + fibra * (hebra * (.025 + c * .34) + vec3(.006,.009,.014) * (.37+fr) + borde * (.06 + c*.31) * (.53 + fr));
    }
    if (tela) {
      // Paneles de las mangas en la pose de reposo. Al doblar el codo la costura no se desliza.
      if (uManga.z > .5 && q == 1.) {
        float x = abs(vP.x) - uManga.x;
        float y = uManga.y - vP.y;
        float d = y - .088 + x*.32;
        float aa = clamp(fwidth(d), .0005, .012);
        float brazo = smoothstep(-.041,-.015, x - .12*y);
        float panel = 1. - smoothstep(.022-aa,.022+aa,abs(d));
        float vivo = 1. - smoothstep(.004-aa,.004+aa,abs(d+.010));
        float costura = 1. - smoothstep(.001-aa,.001+aa,abs(abs(d)-.027));
        float hilo = smoothstep(.14,.66,sin((vP.x + vP.z)*1200.)) * cerca;
        float telaBase = clamp(.43 + gLum, .43, 1.27);
        vec3 franja = mix(vec3(.017,.021,.029),uBanda,vivo) * telaBase;
        c = mix(c, franja, panel * brazo);
        c = mix(c,vec3(.55,.53,.49),costura * hilo * brazo * .73);
        if (uManga.z > 1.5) {
          float lateral = smoothstep(.018-aa,.018+aa,x - y*.123);
          float codo = y - .212 + x*.33;
          float canesu = 1. - smoothstep(-aa,aa,codo);
          c = mix(c, uBanda * .70 * telaBase, lateral * (1.-panel) * canesu);
          float perfil = 1. - smoothstep(.004-aa,.004+aa,abs(codo));
          c = mix(c,vec3(.023,.026,.032),perfil*brazo);
          // El dibujo se imprime en la prenda. No hay cintas rígidas que atraviesen los pliegues.
          float alturaBanda = y + abs(vP.x)*.22;
          float pecho = 1. - smoothstep(.127-aa,.127+aa,abs(vP.x));
          float banda = 1. - smoothstep(.016-aa,.016+aa,abs(alturaBanda-.062));
          float sub = 1. - smoothstep(.005-aa,.005+aa,abs(alturaBanda-.090));
          c = mix(c,uBanda * telaBase,pecho * banda);
          c = mix(c,vec3(.018,.021,.029) * telaBase,pecho * sub);
          float cremallera = 1. - smoothstep(.006-aa,.006+aa,abs(vP.x));
          float dientes = .065 + .035*sin(y*1900.)*cerca;
          c = mix(c,vec3(dientes),cremallera * smoothstep(.025,.058,vP.z) * smoothstep(-.072,-.063,y));
        }
      }
      // Sarga más fina que los pliegues. El desgaste se concentra en las crestas de la prenda.
      vec2 trama = vP.xy * vec2(2600.,3500.) + vP.z * 846.;
      float t = sin(trama.x + trama.y) * (1. - smoothstep(1.,3.,fwidth(trama.x + trama.y)));
      c *= (.92 + .16 * gr + .065 * t) * mix(.91,1.02,ao);
      c = mix(c,vec3(luzP(c)),.18) + .008;
      // En la pista, el sol y las farolas también deben iluminar el tejido y sus costuras.
      if (pieza > .5 && uMuestras > .5) base = c;
    }
    if (q == 5.) c *= .31;
    float d = max(0., (k+.12)/1.12);
    vec3 s = c * (sol * d * d * 1.08 + relleno) * ao;
    if (tela) {
      float pielCurtida = step(.5,pieza)*(1.-step(2.5,pieza))*uMuestras;
      s += (.006 + .024 * brillo + pielCurtida*.038) * brilloP(n,H,26.) * ao;
      s += (.013+.043*fr) * pielCurtida * brilloP(n,normalize(v+F),15.) * ao;
      s += fr * (.022 + .13 * c) * (.4 + rebote) * ao;
    } else {
      float laca = q == ${CALOTA}. ? 1. : 0.;
      float metal = smoothstep(.42,.85,brillo);
      s += brilloP(n,H, mix(13.,158.,brillo)) * (.012 + .22 * brillo) * ao;
      if (metal > .01) s += reflejoP(n,v,metal) * (.18 * metal + .22 * laca);
      s *= .97 + .13 * gr;
    }
    return s + borde * (.032 + c * .48) * (.52 + fr) * ao;
  }
`;
