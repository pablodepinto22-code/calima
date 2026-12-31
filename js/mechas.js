// Mechones sobre guías curvas. Coordenadas en mm con origen entre los ojos.
// Se usa la malla de reposo y las mismas matrices y gestos que la piel.
import { H, lin } from './persona-malla.js';
export const MECHA = 11;
const { sin, cos, PI, hypot } = Math, mezcla = (a,b,t) => a+(b-a)*t;
const tinte = (rgb, f) => rgb.map(c => Math.min(.95,c*f));
const rizo = (a,b,c,d,t) => b + .5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)));
function curva(L, u) {
  const x = u*(L.length-1), i = Math.min(L.length-2,Math.floor(x)), a = L[i-1] || L[i], b = L[i], c = L[i+1], d = L[i+2] || c;
  return [0,1,2].map(j=>rizo(a[j],b[j],c[j],d[j],x-i));
}

// Índice de las superficies frontales para plantar los pelos de la barba y el bigote.
// El vértice más cercano cede su fila de gestos. Una raíz no reserva diez gestos nuevos.
function piel(S, fin, Y, Z) {
  const L = [], filas = new Map();
  for (let i=0; i<fin; i++) L.push([S.p[3*i]*1000, (S.p[3*i+1]-Y)*1000, (S.p[3*i+2]-Z)*1000]);
  for (let k=0; k<S.i.length && S.i[k]<fin; k+=3) {
    const a=L[S.i[k]], b=L[S.i[k+1]], c=L[S.i[k+2]];
    if (Math.max(a[2],b[2],c[2]) < -76) continue;
    const min=Math.floor(Math.min(a[1],b[1],c[1])/4), max=Math.floor(Math.max(a[1],b[1],c[1])/4);
    for(let i=min;i<=max;i++){
      if(!filas.has(i)) filas.set(i,[]);
      filas.get(i).push(k);
    }
  }
  return (x,y) => {
    let z=-80, g=-1;
    for(const k of filas.get(Math.floor(y/4))||[]) {
      const a=L[S.i[k]], b=L[S.i[k+1]], c=L[S.i[k+2]];
      const p=a[0]-c[0], q=a[1]-c[1], r=b[0]-c[0], s=b[1]-c[1], d=p*s-r*q;
      if(Math.abs(d)<1e-6) continue;
      const u=((x-c[0])*s-(y-c[1])*r)/d, v=((y-c[1])*p-(x-c[0])*q)/d, w=1-u-v;
      if(Math.min(u,v,w)<0) continue;
      const t=u*a[2]+v*b[2]+w*c[2];
      if(t>z){ z=t; g=S.g[S.i[k+(u>v && u>w?0:v>w?1:2)]]; }
    }
    return {z,g};
  };
}

// Partición a la derecha y caída de la melena. Las columnas adyacentes definen una familia de guías.
const flequillo = [
  [[33,116,-43],[36,109,-10],[32,86,24],[24,65,41],[-3,45,48],[-34,29,44],[-54,9,36],[-63,-17,26],[-57,-58,20],[-53,-91,24]],
  [[32,118,-48],[17,115,-13],[-4,104,14],[-29,83,34],[-53,61,39],[-71,41,31],[-82,10,19],[-86,-25,7],[-78,-68,12],[-66,-99,19]],
  [[31,120,-58],[4,123,-26],[-23,114,1],[-51,94,18],[-71,69,21],[-86,43,9],[-96,11,-4],[-99,-20,-12],[-89,-69,-7],[-73,-100,9]],
  [[30,121,-80],[-1,124,-67],[-35,116,-47],[-65,93,-27],[-82,67,-29],[-95,39,-36],[-104,8,-40],[-103,-32,-43],[-90,-74,-33],[-73,-103,-14]],
  [[29,118,-91],[-5,125,-93],[-40,113,-87],[-68,91,-78],[-85,65,-73],[-99,38,-80],[-104,8,-87],[-99,-37,-94],[-88,-78,-85],[-68,-99,-60]],
];
const sien = [
  [[32,116,-44],[39,102,-6],[41,85,15],[47,60,24],[54,32,26],[59,6,22],[63,-21,20],[62,-58,19],[52,-86,23]],
  [[31,117,-51],[49,108,-20],[60,91,1],[72,66,8],[82,40,6],[89,10,0],[90,-26,-4],[81,-70,0],[69,-99,8]],
  [[31,121,-74],[54,108,-62],[69,89,-46],[83,66,-38],[93,41,-37],[99,8,-39],[101,-31,-42],[89,-74,-35],[72,-100,-21]],
  [[29,119,-88],[57,106,-99],[69,90,-97],[83,66,-96],[98,39,-99],[102,7,-105],[93,-38,-110],[84,-77,-98],[64,-97,-77]],
];

export function* peinar(S, G, extra, { ojoY:Y, ojoZ:Z, fin, contorno, nivel }) {
  let semilla = 9209;
  const azar = () => (semilla=semilla*16807%2147483647)/2147483647, ruido = () => azar()*2-1;
  const p = G.real.pelo ?? G.pelo?.[0], gorro = G.gorro?.[0], id = G.real.cuerpo;
  const claro = lin(G.pelo?.[1] || '#231a17'), pelo = tinte(claro, Math.min(.62,.24/Math.max(...claro)));
  const cantidad = n => nivel===2 ? n : Math.ceil(n*.38);
  const linea = (n, f, anchura, color, gesto=-1, modo=0) => {
    const base = S.g.length, brillo = azar();
    let a=f(0), b=f(1/n), anterior=a;
    for(let i=0;i<=n;i++) {
      const u=i/n, [x,y,z]=a;
      const dx=b[0]-anterior[0], dy=b[1]-anterior[1], dz=b[2]-anterior[2];
      // La cinta mira hacia fuera de la cabeza y se afina hacia la punta.
      const ax=modo===1?x*.002:x*.010, ay=modo===1?0:y*.006, az=modo===1?1:(z+85)*.011;
      let vx=dy*az-dz*ay, vy=dz*ax-dx*az, vz=dx*ay-dy*ax;
      const l=hypot(vx,vy,vz)||1;
      vx/=l; vy/=l; vz/=l;
      const r=anchura*.5*(.24+.76*Math.min(1, u*7+.25, (1-u)*3.1));
      const nx=vy*dz-vz*dy, ny=vz*dx-vx*dz, nz=vx*dy-vy*dx, m=hypot(nx,ny,nz)||1;
      for(const s of [-1,1]) {
        S.p.push((x+s*r*vx)*.001,Y+(y+s*r*vy)*.001,Z+(z+s*r*vz)*.001);
        S.h.push(H.CABEZA,H.CABEZA,0); S.q.push(MECHA,brillo,0);
        S.uv.push((s+1)*.5,u); S.g.push(gesto);
        const t=.57+.43*Math.min(1,u*3);
        S.c.push(color[0]*t,color[1]*t,color[2]*t);
        extra.push(nx/m,ny/m,nz/m);
      }
      if(i){ const j=base+(i-1)*2; S.i.push(j,j+1,j+2,j+2,j+1,j+3); }
      anterior=a; a=b; if(i<n-1)b=f((i+2)/n);
    }
  };
  if(!gorro && p==='bob') {
    for(const familias of [flequillo,sien]) {
      const n=cantidad(familias===sien?174:255);
      for(let k=0;k<n;k++) {
        if(!(k%18))yield;
        const pos=(k+azar())/n*(familias.length-1), j=Math.floor(pos), m=pos-j;
        const libre=azar()<.19, alza=libre?azar()*6:ruido()*1.7, fase=azar()*6.28, caida=ruido()*11;
        const Q=familias[j].map((p,i)=>p.map((x,h)=>mezcla(x,familias[j+1][i][h],m)+ruido()*.91));
        const onda = (id==='arminda' ? 3.1:1.55) + (libre?2.55:0);
        linea(nivel===2?24:16,t=>{
          const [x,y,z]=curva(Q,t);
          return [x+sin(t*12+fase)*onda*t+x*.008*alza-Math.sign(x)*Math.max(0,t-.65)*13,y+caida*t**4+alza*(1-t),z+alza+sin(t*15+fase)*t*1.6+7*sin(PI*t)];
        },libre?.54:2.1+azar()*3.2,tinte(pelo,.44+azar()**1.5*.82));
      }
    }
  }
  // Peinados recogidos. Las raíces siguen el nacimiento del pelo y convergen hacia la nuca.
  if((p==='coleta'||p==='corto'||p==='mono') && !gorro){
    const corto=p==='corto', n=cantidad(corto?370:440);
    for(let i=0;i<n;i++) {
      if(!(i%16))yield;
      const a=ruido()*1.63, libre=azar()<.23, fase=azar()*6.28;
      const inicio=(corto?.60:.72)-.39*(a/1.63)**2+.032*cos(9*a)+ruido()*.051;
      const fin=corto?.48+azar()*.45:1.18+azar()*.54, alza=(libre?azar()*5.4:azar()*1.8);
      const D=Math.sin(a)*Math.cos(inicio), E=Math.sin(inicio), F=Math.cos(a)*Math.cos(inicio);
      linea(corto?10:17,t=>{
        const s=t*fin, k=Math.sin(t*PI), x=D*cos(s*.65)-(corto?.32:.08)*sin(s*2.7), y=E*cos(s)+F*sin(s), z=F*cos(s)-E*sin(s);
        const l=hypot(x,y,z), r=(contorno(x,y,z)*1000+alza*k+sin(fase+t*10)*.6-10+10.3*Math.min(1,t*5))/l;
        return [r*x,r*y-8,r*z-85];
      }, libre?.38:.56+azar()*.67,tinte(pelo,.55+.99*azar()**2));
    }
  }
  if(p==='afro' && (!gorro||gorro==='cascos')) {
    for(let k=0;k<cantidad(560);k++) {
      if(!(k%24))yield;
      const a=ruido()*PI, b=.08+.51*cos(a)+azar()*1.33, r=2.3+azar()*3.8, giro=azar()*6;
      const x=sin(a)*cos(b), y=sin(b), z=cos(a)*cos(b), m=contorno(x,y,z)*1000;
      linea(10,t=>{
        const u=t*10+giro, d=m-4+sin(t*PI)*10, e=r*cos(u), f=r*sin(u);
        return [d*x+e*cos(a)-f*sin(a)*sin(b),d*y+f*cos(b)-8,d*z-e*sin(a)-f*cos(a)*sin(b)-85];
      },.84+azar()*1.5,tinte(pelo,.52+1.4*azar()));
    }
  }
  yield;
  if(!G.barba || !['mostacho','bigote','larga','barba','perilla'].includes(G.barba[0]))return;
  const frente=piel(S,fin,Y,Z);
  const barba = tinte(lin(G.barba[1]),.50), bigote=['mostacho','bigote'].includes(G.barba[0]);
  const volumen=G.barba[0]==='larga'?1:G.barba[0]==='barba'?.42:.20;
  for(let i=0;i<cantidad(bigote?260:1020);i++){
    if(!(i%40))yield;
    const labio=bigote||azar()<.23;
    const s=ruido()<0?-1:1, u=azar(), x=s*(labio?u*28:64*u);
    if(!labio && G.barba[0]==='perilla' && Math.abs(x)>23)continue;
    const y=labio?-56-10*u-azar()*8:-83+49*u**3-azar()*(22+16*u);
    const a=frente(x,y);
    if(a.g<0 || a.z < -45)continue;
    const d=labio?6+azar()*5:volumen*(36+27*azar()-28*u);
    const onda=ruido(), sal=azar()<.08, tono=sal?tinte(barba,1.58):tinte(barba,.34+azar()*.78);
    linea(labio?4:6,t=>{
      const r=sin(t*PI);
      return [x+s*t*(labio?5+4*u:3-10*u)+onda*r*2,y-d*t,a.z+1+Math.min(1,4*t)*(labio?4:5)+r*(labio?1.7:5)-t*t*(labio?1:8)+onda*sin(t*8)];
    },labio?.62+azar():.8+azar()*1.8,tono,a.g,1);
  }
}
