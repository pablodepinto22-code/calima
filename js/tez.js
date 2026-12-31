// Detalle en la superficie de la cara. Las medidas del modelo están en milímetros respecto a los ojos.
// En la lámina se guardan el centro entre pupilas, la semidistancia entre ellas y la altura hasta la boca.
import { Texture, LinearMipmapLinearFilter } from './three.min.js';
const cartas = {
  bentor: [656,582,147,348],
  clara: [323,242,99,218],
  tostada: [949,226,98,221],
  morena: [327,872,103,228],
  madura: [958,872,97,230],
};
const formas = {
  bentor: ['bentor',-2.2,-50,-73,0],
  yaiza: ['clara',-1,-43,-67,1],
  guaci: ['morena',-1,-44,-68,-1],
  candelaria: ['madura',-1.6,-44,-68,0],
  nira: ['clara',-1,-42,-66,2.4],
  arminda: ['clara',-1,-44,-68,0],
  doramas: ['tostada',-2.5,-52,-75,-2],
  tino: ['tostada',-2.5,-51,-75,-1],
  ubay: ['tostada',-2,-51,-74,1],
};
export function medidasCara(G) {
  const { cuerpo, mujer, piel } = G.real;
  const [id, ojo, nariz, boca, arco] = formas[cuerpo] ||
    [mujer ? (piel === 'ella4' ? 'morena' : 'clara') : 'tostada',-1.8,-49,-72,0];
  return { carta: cartas[id], hitos:[ojo,nariz,boca,arco], fichero:id==='bentor'?'bentor.png':'pigmentos.png' };
}
const mapas = new Map();
// Se pide con el primer retrato que lo necesita. Polvo conserva la visera cerrada.
export function cargarTez(G,bajar,grande) {
  if (!bajar || G.gorro?.[0]==='casco' || typeof createImageBitmap !== 'function') return null;
  const { fichero } = medidasCara(G);
  const clave = fichero + grande;
  if (!mapas.has(clave)) {
    const cargar = async () => {
      const datos = await (await bajar('gente/'+fichero)).blob();
      const im = await createImageBitmap(datos, { colorSpaceConversion:'none', premultiplyAlpha:'none',
        ...(grande ? {} : { resizeWidth:852, resizeHeight:852, resizeQuality:'high' }) });
      const tex = new Texture(im);
      tex.flipY=false;
      tex.minFilter=LinearMipmapLinearFilter;
      tex.anisotropy=4;
      tex.needsUpdate=true;
      return tex;
    };
    mapas.set(clave,cargar().catch(()=>{ mapas.delete(clave); return null; }));
  }
  return mapas.get(clave);
}

export const GLSL_TEZ = /* glsl */ `
  uniform sampler2D tTez;
  uniform float uBarba;
  uniform vec3 uTono;
  uniform vec4 uCeja;
  uniform float uBentor;
  uniform vec4 uCarta, uHitos;
  // Coordenadas en reposo. La boca, las pestañas y el globo ocular conservan sus propios materiales.
  vec2 mapaTez(vec3 p) {
    float x=abs(p.x), y=p.y-uHitos.x;
    float altura = uHitos.x - uHitos.z;
    float escalaX = uCarta.z/(uOjo.x*1000.);
    float lado = smoothstep(41.,71.,x);
    float sien = smoothstep(-39.,-4.,y);
    float cx = p.x*escalaX*(1.-lado*(.063+.069*sien));
    // Al descender hacia la mandíbula se ajusta la distancia hasta la comisura.
    float fondo = smoothstep(-8.,21.,-y);
    float escalaY = mix(escalaX,uCarta.w/altura,fondo);
    float bajo = max(0.,-y-altura);
    float arco = uHitos.w*smoothstep(0.,10.,y)*(1.-smoothstep(18.,36.,y));
    float linea = 14.+uHitos.w;
    float espesor = (y-linea)*(1.-1./uCeja.w)*manchaP(vec2((x-32.)/25.,(y-linea)/7.));
    float cy = (-y+arco+espesor)*escalaY + bajo*(uBentor*.78-.20);
    float ala = manchaP(vec2(p.x/19.,(p.y-uHitos.y)/14.));
    float vertical = uCarta.w*(uBentor>.5 ? .61 : .60);
    cy += ala*(vertical-(uHitos.x-uHitos.y)*uCarta.w/altura);
    float centro = uBentor>.5 ? 7. : 3.8;
    return (uCarta.xy + vec2(cx+centro*fondo,cy))/1254.;
  }
  float patillaP(vec3 p) {
    float x=abs(p.x), y=p.y;
    float menton=1.-smoothstep(-104.,-91.,y);
    float carrillo=smoothstep(21.,35.,x)*(1.-smoothstep(-89.,-59.,y-.90*(x-26.)));
    float patilla=smoothstep(48.,65.,x)*(1.-smoothstep(-49.,-11.,y-1.6*(x-57.)));
    patilla=max(patilla,smoothstep(52.,70.,x)*smoothstep(-31.,-19.,p.z)*(1.-smoothstep(-20.,1.,y)));
    float bozo=(1.-smoothstep(24.,31.,x))*(1.-smoothstep(4.,8.,abs(y+62.+x*x*.012)));
    if (uBarba>2.5) return max(bozo, (1.-smoothstep(12.,20.,x))*smoothstep(-117.,-101.,y)*(1.-smoothstep(-93.,-84.,y)));
    if (uBarba>1.5) return (1.-smoothstep(26.,33.,x))*(1.-smoothstep(5.,10.,abs(y+64.+x*x*.011)));
    float barba=max(max(menton,carrillo),max(patilla,bozo));
    return barba*smoothstep(-65.,-29.,p.z)*smoothstep(-129.,-106.,y);
  }
  // En las sienes varía más la profundidad que el ancho. Desplegar ambas
  // dimensiones para que también se lean las canas cuando el actor gira.
  // Para sesgos explícitos de nivel de detalle usamos texture() de WebGL 2.
  // El material de pista redefine texture2D solo para muestras de dos argumentos.
  vec3 peloCortoP(vec3 p, vec3 c) {
    float x=abs(p.x), y=p.y;
    float perfil=smoothstep(42.,71.,x)*smoothstep(-2.,43.,x-p.z);
    float h=max(0.,-p.z-3.);
    // Dos proyecciones solapadas evitan estirar una columna del atlas sobre la nuca.
    float a=p.x*4.44+.25*h;
    float b=389.-2.79*y+min(h,112.)*.39;
    vec2 frontal=vec2(613.+a, b+12.*sin(a*.024))/1254.;
    vec2 sien=vec2(310.-.47*h+.39*(x-70.)+y*.25,450.-2.30*y-.63*h)/1254.;
    vec3 pelo=mix(texture2D(tTez,frontal).rgb,texture2D(tTez,sien).rgb,perfil);
    float l=luzP(pelo);
    float grano=l-luzP(mix(texture(tTez,frontal,2.).rgb,texture(tTez,sien,2.).rgb,perfil));
    vec3 matiz=mix(vec3(.045,.033,.026),vec3(.075,.066,.059),perfil);
    matiz*=clamp(.17+min(l,.45)*2.1+grano*3.1,.17,2.4);
    return mix(c,matiz,.85*smoothstep(-175.,-58.,p.z));
  }
  float tezP(inout vec3 c, inout vec3 n, vec3 PV, vec3 p, float cerca) {
    vec2 uv=mapaTez(p);
    vec3 muestra=texture2D(tTez,uv).rgb;
    float l=luzP(muestra);
    vec2 pixel=1./vec2(textureSize(tTez,0));
    vec2 grad=l-vec2(luzP(texture2D(tTez,uv+vec2(pixel.x,0.)).rgb),luzP(texture2D(tTez,uv+vec2(0.,pixel.y)).rgb));
    float base=luzP(texture(tTez,uv,3.).rgb);
    float detalle=clamp((l-base)*2.8,-.52,.62);
    float x=abs(p.x), y=p.y;
    vec2 ojo=vec2(x-uOjo.x*1000.,y-uHitos.x);
    float arco=manchaP(vec2(ojo.x/29.,(ojo.y-14.-uHitos.w)/10.));
    vec2 fuera=vec2(ojo.x, ojo.y-uHitos.w*smoothstep(.0,10.,ojo.y));
    float evitaOjo=smoothstep(.98,1.40,length(fuera/vec2(17.2,7.5)));
    float nariz=smoothstep(.78,1.18,length(vec2(p.x/18.,(y-uHitos.y)/7.8)));
    float boca=smoothstep(.77,1.13,length(vec2(p.x/25.,(y-uHitos.z)/(9.3-3.1*uBentor))));
    float mascara=evitaOjo*nariz*boca;
    float frente=1.-smoothstep(48.,65.,y+max(0.,x-31.)*.62);
    float lateral=(1.-smoothstep(54.,69.,x))*smoothstep(-50.,-5.,p.z);
    float barbilla=smoothstep(-120.,-103.,y);
    float w=frente*lateral*barbilla;
    float vello=uBarba>.5 ? patillaP(p) : 0.;
    vec3 pigmento=pow(max(muestra,.0),vec3(2.2));
    // Para el resto del reparto se usa el detalle local sobre el color propio de cada piloto.
    float factor = mix(.70,.40,uBentor);
    vec3 tono=c*clamp(1.+detalle*factor,.48,1.42);
    float ceja=smoothstep(.10,.48,arco)*(1.-smoothstep(.20,.52,l));
    float tinta=max(uBentor*.78,ceja*.85);
    float calor = clamp(.075+uEdad*.08,.0,.25);
    vec3 matiz = pigmento*clamp(luzP(c)/max(.001,luzP(pigmento)),.3,2.);
    tono = mix(tono,matiz,calor);
    tono *= clamp(1.+(base-.565)*.68,.67,1.13);
    tono = mix(tono,pigmento*vec3(.79,.81,.82)*(1.+detalle*.27),tinta);
    // Se conserva el tinte de las cejas del editor a través de las fibras.
    tono+=min(uCeja.rgb,vec3(.32))*.19*ceja;
    c=mix(c,tono,w*mascara);
    vec3 barba=mix(vec3(.016,.011,.008),vec3(.044,.036,.031),uBentor);
    if (uBarba==2.) barba=vec3(.075,.028,.011);
    float veta=sin(480.*uv.x+11.*sin(uv.y*33.)+50.*uv.y);
    float fibra=1.+detalle*.64+.17*veta*(1.-smoothstep(.2,2.,fwidth(uv.x)*480.));
    c=mix(c,barba*fibra,vello*(1.-w*mascara*.78*uBentor)*.97);
    n=pbNormal(n,-PV,uv,grad*1.83*cerca*w*mascara);
    return max(ceja*w,vello);
  }
`;
