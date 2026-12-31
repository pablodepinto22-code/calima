// Materiales del taller. El atlas es común a todo el reparto y no depende del color del equipo.
import { Texture, LinearMipmapLinearFilter } from './three.min.js';
export const muestras = { value: null };
export async function cargarMuestras(bajar, grande) {
  if (!bajar || muestras.value || typeof createImageBitmap !== 'function') return;
  try {
    const blob = await (await bajar('gente/materiales.png')).blob();
    const imagen = await createImageBitmap(blob, {
      premultiplyAlpha:'none', colorSpaceConversion:'none',
      ...(grande ? {} : { resizeWidth:768, resizeHeight:768, resizeQuality:'high' }),
    });
    const textura = new Texture(imagen);
    textura.flipY = false;
    textura.minFilter = LinearMipmapLinearFilter;
    textura.anisotropy = 4;
    textura.needsUpdate = true;
    muestras.value = textura;
  } catch {
    // Una copia antigua o incompleta conserva el color y los pliegues de la ropa original.
  }
}

// En aQ.y la parte entera elige la muestra y la fraccionaria conserva el brillo.
// Las solapas y la camisa pertenecen al mismo grupo de color, pero a islas UV distintas.
export function materialPrenda(prenda, zona, u, v) {
  if (['cazadora','chaleco','abrigo'].includes(prenda)) {
    if (zona === 0) return 1;
    if (zona === 2) return 4;
    const x = u*2048, y = v*2048;
    const camisa = (x>1512 && x<1655 && y<380) || (x>1846 && x<1992 && y>325 && y<698);
    return camisa ? 3 : 2;
  }
  if (prenda === 'bota') return 2;
  if (prenda === 'peto') return zona === 0 ? 3 : 4;
  if (prenda === 'camiseta') return zona === 2 ? 3 : 4;
  if (prenda === 'sudadera') return 4;
  if (prenda === 'mono' || prenda === 'monoF') return 5;
  return 0;
}

// Costuras en los bordes de cada patrón. Un byte por vértice, un paso equivale a medio milímetro.
// Las aristas interiores se cancelan por pares. Tres recorridos bastan para cubrir el dobladillo.
export function* costuras(S, inicio, fin) {
  const B = new Map(), p = S.p, I = S.i, n = S.g.length;
  const canto = new Uint8Array(n).fill(255);
  for (let i=inicio; i<fin; i+=3) {
    if (!((i-inicio)%1536)) yield;
    for (let j=0; j<3; j++) {
      const a=I[i+j], b=I[i+(j+1)%3], k=Math.min(a,b)*n+Math.max(a,b);
      if (B.has(k)) B.delete(k); else B.set(k,true);
    }
  }
  for(const k of B.keys()) { canto[Math.floor(k/n)]=0; canto[k%n]=0; }
  for (let paso=0; paso<3; paso++) {
    for(let i=inicio; i<fin; i+=3) {
      if (!((i-inicio)%3072)) yield;
      for(let j=0; j<3; j++) {
        const a=I[i+j], b=I[i+(j+1)%3];
        if (canto[a]===canto[b] || Math.min(canto[a],canto[b])>48) continue;
        const x=3*a, y=3*b;
        const d=Math.round(2000*Math.hypot(p[x]-p[y],p[x+1]-p[y+1],p[x+2]-p[y+2]));
        canto[a]=Math.min(canto[a],canto[b]+d);
        canto[b]=Math.min(canto[b],canto[a]+d);
      }
    }
  }
  return canto;
}

export const GLSL_PRENDA = /* glsl */ `
  uniform sampler2D tMuestras;
  uniform float uMuestras, uTabaco;
  varying float vCanto;

  // Reflejar dentro de cada cuadrante evita el salto al repetir la tela, incluso en los puños.
  vec2 mapaTela(vec2 t, float pieza) {
    vec2 origen = vec2(mod(pieza-1.,2.),step(2.5,pieza))*.5;
    return origen + .013 + .474*abs(fract(.5*t+.5)*2.-1.);
  }
  float intensidadTela(vec3 rgb) { return dot(rgb,vec3(.30,.59,.11)); }
  // Sombra y brillo de los pliegues a escala de la prenda, en su posición antes de animar los brazos.
  float plieguesTela(vec3 p) {
    float x = abs(p.x)-uManga.x, y = uManga.y-p.y;
    float brazo = smoothstep(-.046,-.013,x-y*.115);
    float codo = exp(-abs(y-.248)*10.5);
    float hombro = exp(-abs(y-.065)*18.);
    float onda = sin(x*49.+p.z*13.+y*6.)*.006;
    float A = (y+x*.32+p.z*.21+onda)*158.;
    float B = (y*.74-x*.8+p.z*.45-onda)*129.;
    float pliegue = sin(A+.86*sin(B))*.57+sin(B-.21*A)*.43;
    float pecho = sin((x+.036)*84.+sin(y*14.)*1.6+p.z*31.)*.62 + .38*sin(y*44.+x*83.);
    return mix(pecho*exp(-abs(y-.26)*5.5),pliegue*(.22+codo+.47*hombro),brazo);
  }
  // El relieve procede del propio curtido. Misma posición para el color, el grano y las marcas de uso.
  vec3 prendaP(inout vec3 c, vec2 uv, vec3 p, float pieza, float cerca, vec3 normal, vec3 vista) {
    float mono = step(4.5,pieza);
    float tejido = min(4.,pieza);
    float cuero = 1.-step(2.5,pieza);
    vec2 t = mat2(.96,-.28,.28,.96)*(uv*vec2(16.8,16.3));
    vec2 coord = mapaTela(t,tejido);
    vec3 muestra = texture2D(tMuestras,coord).rgb;
    float gris = intensidadTela(muestra);
    float medio = tejido==1. ? .366 : tejido==2. ? .145 : tejido==3. ? .354 : .113;
    float grano = clamp((gris-medio)/medio,-.76,1.8);
    float veta = intensidadTela(texture2D(tMuestras,mapaTela(t*.39+vec2(.17,.61),1.)).rgb)-.366;
    float borde = vCanto*.0005;
    float aa = clamp(fwidth(borde),.0004,.005);
    float ribete = (1.-smoothstep(.0,.012,borde));
    float puntada = (1.-smoothstep(.00045,.0011+aa,abs(borde-.0055))) * (1.-smoothstep(.0012,.004,aa));
    float tramo = smoothstep(-.54,.02,sin(dot(p,vec3(943.,973.,1229.))));
    float pliegue = plieguesTela(p);
    float altura = (.10+.12*cuero)*grano + .69*veta + pliegue*(.84+.60*cuero) + ribete*.62-puntada*.18;
    vec2 px = 1. / vec2(textureSize(tMuestras,0));
    vec2 grad = gris - vec2(intensidadTela(texture2D(tMuestras,coord+vec2(px.x,0.)).rgb),
                            intensidadTela(texture2D(tMuestras,coord+vec2(0.,px.y)).rgb));
    normal = pbNormal(normal,-vista,coord,grad*(.45+.81*cuero)*cerca);
    vec3 a = cross(dFdy(vista), normal), b = cross(normal,dFdx(vista));
    float det = dot(dFdx(vista),a);
    vec3 relieve = (a*dFdx(altura)+b*dFdy(altura))*sign(det)/max(1.e-10,abs(det));
    normal = normalize(normal-clamp(relieve*.0018,-.25,.25)*(.5+.5*cerca));
    vec3 pigmento = pow(muestra,vec3(2.2));
    float original = clamp(.36+gLum*1.21,.38,1.42);
    vec3 lavado = mix(c,vec3(luzP(c)),.24);
    if(tejido==1.) {
      // Polvo y Bentor conservan el color de la piel curtida. Los demás tiñen el cuero con el de la banda.
      c = mix(lavado*.76+vec3(.026,.015,.008), pigmento*1.22*original, uTabaco);
    } else if(tejido==2.) {
      c = mix(lavado*.6,pigmento*1.36*original, .45+.5*uTabaco);
    } else if(tejido==3.) {
      c = mix(lavado,pigmento*original, uTabaco>.5 ? .96 : .16);
    } else {
      c = mix(lavado, pigmento*1.15*original, .07+.52*uTabaco);
    }
    float roce = clamp(.08+veta*.88+grano*.19+ribete*.63+max(pliegue,0.)*.29,0.,1.);
    c *= clamp(1.+grano*mix(.45,.18,uTabaco)+veta*.89+pliegue*.20,.33,1.7);
    c += vec3(.145,.097,.060)*cuero*roce*roce;
    c *= 1.-.38*(1.-smoothstep(.0,.002,abs(borde-.0032)));
    c = mix(c, mix(vec3(.48,.33,.18),vec3(.61,.57,.49),mono), puntada*tramo*.68);
    return normal;
  }
`;
