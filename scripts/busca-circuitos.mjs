// Busca cuatro circuitos para una ciudad que compartan las menos calles posibles y pasen por la boca de dos atajos o más.
// Uso: node scripts/busca-circuitos.mjs riscos 4 950 2100 10   (ciudad, cuántos, metros mínimos y máximos, esquinas mínimas)
import { crearCallejero } from '../js/callejero.js';
const P=crearCallejero(), id=process.argv[2], quiere=+process.argv[3]||4, U=P.ciudades.find(c=>c.id===id); const V=P.altos.lista.filter(a=>a.ciudad===id);
let sem=7; const rnd=()=>{sem=(sem*1664525+1013904223)>>>0;return sem/2**32};
const cel=(i,j)=>i>=0&&j>=0&&i<U.nx&&j<U.nz; const vistos=new Map();
for(let q=0;q<60000;q++){ const S=new Set(); let i=rnd()*U.nx|0,j=rnd()*U.nz|0; S.add(i+','+j); const N=2+rnd()*Math.min(9,U.nx*U.nz*.55)|0; for(let k=0;k<N*3&&S.size<N;k++){ const L=[...S],[a,b]=L[Math.max(0,L.length-1-(rnd()*3|0))].split(',').map(Number),d=[[1,0],[-1,0],[0,1],[0,-1]][rnd()*4|0]; if(cel(a+d[0],b+d[1]))S.add((a+d[0])+','+(b+d[1])); }
 // contorno
 const E=new Map(); let mal=0; const h=(a,b)=>S.has(a+','+b); const pon=(a,b,c,d)=>{const k=a+','+b; if(E.has(k))mal=1; E.set(k,[c,d]);}; for(const s of S){const[a,b]=s.split(',').map(Number); if(!h(a,b-1))pon(a,b,a+1,b); if(!h(a+1,b))pon(a+1,b,a+1,b+1); if(!h(a,b+1))pon(a+1,b+1,a,b+1); if(!h(a-1,b))pon(a,b+1,a,b);} if(mal)continue;
 const k0=[...E.keys()][0]; let k=k0; const N2=[]; do{N2.push(k.split(',').map(Number)); k=E.get(k).join(',');}while(k!==k0); if(N2.length!==E.size)continue;
 let ok=1; const seg=new Set(); let largo=0; for(let u=0;u<N2.length;u++){const a=N2[u],b=N2[(u+1)%N2.length],hor=a[1]===b[1],x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),c=P.calles.find(c=>c.id===(hor?'h':'v')+(U.i0+x)+','+y); if(!c){ok=0;break;} seg.add(c.id); largo+=c.largo;} if(!ok)continue;
 const C=N2.filter((p,u)=>{const a=N2.at(u-1),b=N2[(u+1)%N2.length];return (a[0]-b[0])*(a[1]-b[1])!==0||!(a[0]===b[0]||a[1]===b[1])}); const key=[...seg].sort().join(); if(vistos.has(key))continue; if(largo<+process.argv[4]||largo>+process.argv[5]||C.length<+process.argv[6])continue;
 // metros de ruta entre las puntas de cada atajo
 const orden=[],pos=new Map(); let s=0; for(let u=0;u<N2.length;u++){const a=N2[u],b=N2[(u+1)%N2.length],hor=a[1]===b[1],x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),c=(hor?'h':'v')+(U.i0+x)+','+y,l=P.calles.find(q=>q.id===c).largo; pos.set(c,s+l/2); s+=l;}
 const usa=[]; for(const A of V){ const c0=A.C[0],cn=A.C.at(-1),fin=[c0.a,c0.b,cn.a,cn.b].map(x=>x.slice(1)); const cuenta={}; for(const x of fin)cuenta[x]=(cuenta[x]||0)+1; const p=A.C.length===1?fin.slice(0,2):fin.filter(x=>cuenta[x]===1); if(!p.every(x=>pos.has(x)))continue; let d=Math.abs(pos.get(p[0])-pos.get(p[1])); d=Math.min(d,largo-d); const g=d-A.L; if(g<45||g>190||d>largo*.4)continue; const s0=Math.min(pos.get(p[0]),pos.get(p[1])); usa.push([A.id,g|0,d]); }
 if(usa.length<2)continue; vistos.set(key,{C,seg,largo,usa,gir:C.length});
}
const L=[...vistos.values()],sol=(a,b)=>{let c=0;for(const s of a.seg)if(b.seg.has(s))c++;return c/Math.min(a.seg.size,b.seg.size)};
const nota=G=>{let m=0,q=0;for(let i=0;i<4;i++)for(let j=0;j<i;j++){const v=sol(G[i],G[j]);m=Math.max(m,v);q+=v*v;}const u=new Set(G.flatMap(g=>g.usa.map(x=>x[0])));return -m*6-q*1.2+u.size*.55+G.reduce((a,g)=>a+Math.min(g.gir,14)*.035,0)};
let mejor=null,mm=-1e9;const t0=Date.now();while(Date.now()-t0<25000){let G=Array.from({length:4},()=>L[rnd()*L.length|0]),v=nota(G);for(let k=0;k<4000;k++){const i=k%4,H=[...G];H[i]=L[rnd()*L.length|0];const w=nota(H);if(w>v){v=w;G=H;}}if(v>mm){mm=v;mejor=G;}}
console.log(id,'candidatos',L.length,'nota',mm.toFixed(2),'solapes',mejor.flatMap((a,i)=>mejor.slice(0,i).map(b=>sol(a,b).toFixed(2))).join(' '));for(const e of mejor)console.log(' ',e.largo|0,'m',e.gir,'giros',JSON.stringify(e.C),e.usa.map(u=>u[0]).join(' '));
