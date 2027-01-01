import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const $ = s=>document.querySelector(s);
const viewport = $('main');
const renderer = new T.WebGLRenderer({antialias:true, alpha:true});
viewport.prepend(renderer.domElement);
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.09;
renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.012,70);
const controls=new OrbitControls(camera,renderer.domElement);
controls.maxPolarAngle=Math.PI*.509;
controls.enablePan=false;
const pmrem=new T.PMREMGenerator(renderer);
const room=new RoomEnvironment();
scene.environment=pmrem.fromScene(room,.05).texture;
room.dispose();pmrem.dispose();
scene.environmentIntensity=.58;
function light(c,i,x,y,z) {
  const d=new T.DirectionalLight(c,i);
  d.position.set(x,y,z);
  scene.add(d);
}
light(0xffefda,1.58,-4,6,3);
light(0xd0e3ff,1.88,2,4,-3);
light(0xfff7f2,.37,4,1,3);
const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.008,.009,.012,.88*exp(-3.8*dot(p,p)));}'
});
const shade=new T.Mesh(new T.PlaneGeometry(1,1),mat);
shade.rotation.x=-Math.PI*.5;
scene.add(shade);
// Sombra de contacto en cada rueda a partir de los pivotes del GLB.
const patches=Array.from({length:4},()=>{
  const patch=shade.clone();
  patch.scale.set(.84,1.08,1);
  scene.add(patch);
  return patch;
});
const loader=new GLTFLoader();
const subjects=[
  ['Siroco RS','Cupé · Azul petróleo',.54,5.72,3.12],
  ['Nácar R','Gran turismo · Plata',.52,6.04,3.15],
  ['Bentor','Piloto · Tierra',.91,.956,2.01],
  ['Polvo','Piloto · Circuito',.91,.956,2.01]
];
const compare=document.body.hasAttribute('data-compare');
if(compare)subjects.push(['Bentor','V · Higgsfield',.915,1.08,2.025]);
const buttons=[...document.querySelectorAll('nav button')];
const views=[...document.querySelectorAll('footer button')];
let index=0,mode=0,current=null,ticket=0;
let pending=false;
function requestDraw(){
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{pending=false;renderer.render(scene,camera)});
}
function frame(next){
  mode=next;
  const car=index<2, [, ,cy,w,h]=subjects[index];
  views[1].textContent=car?'Habitáculo':index===3?'Casco':'Rostro';
  views.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===mode)));
  const d=Math.max(h,w/camera.aspect)*.5/Math.tan(camera.fov*Math.PI/360);
  const close=car?2.54:.84;
  const target=mode===1?new T.Vector3(index===2&&!compare?.04:0,car?.885:1.618,car?-.14:(compare?.08:.041)):new T.Vector3(0,cy,0);
  const front=car?[.724,.242,.844]:[.36,.06,1];
  const direction=mode===1?(car?[-.86,.13,.43]:[.46,.015,1]):mode===2?[1,.037,0]:mode===3?[-.59,.195,-1]:front;
  controls.target.copy(target);
  camera.position.copy(target).addScaledVector(new T.Vector3(...direction).normalize(),mode===1?close*Math.max(1,1/camera.aspect):d*(car?1.09:1));
  controls.minDistance=car?1.46:.32;
  controls.maxDistance=Math.max(2*d,6);
  controls.update();requestDraw();
}
function resize(){
  const {clientWidth:w,clientHeight:h}=viewport;
  renderer.setSize(w,h);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();frame(mode);
}
function release(model) {
  const used=new Set();
  model.traverse(o=>{
    if(!o.isMesh)return;
    used.add(o.geometry);
    for(const m of [].concat(o.material)){
      used.add(m);
      Object.values(m).forEach(t=>{if(t?.isTexture)used.add(t)});
    }
  });
  used.forEach(o=>o.dispose());
}
const extra=new Map();
let corrected=true;
function labels(){
  const state=compare?[2,4,4]:[0,1,2,3];
  buttons.forEach((b,j)=>{
    const i=state[j];
    if(compare)b.textContent=($('#asset'+i)||extra.has(i))?['IV · Blender','V · Original','V · Corregido'][j]:['Abrir IV','Abrir V','Abrir V corregido'][j];
    b.setAttribute('aria-pressed',String(index===i&&(!compare||i===2||j===(corrected?2:1))));
  });
}
function toggleEyes(){
  if(!compare||index!==4)return;
  const eyes=current.getObjectByName('Ojos');
  if(eyes)eyes.visible=corrected;
  $('#kind').textContent=corrected?'V · Mirada corregida':'V · Original de Higgsfield';
}
async function select(i,fix=true) {
  if(compare&&!$('#asset'+i)&&!extra.has(i)){
    const input=$('input');
    input.onchange=async()=>{
      if(!input.files.length)return;
      extra.set(i,await input.files[0].arrayBuffer());
      input.value='';
      select(i,fix);
    };
    input.click();return;
  }
  const id=++ticket;
  if(compare&&current&&index===i){
    corrected=fix;toggleEyes();labels();requestDraw();return;
  }
  $('output').textContent='Cargando modelo…';
  try {
    const data=$('#asset'+i)?.textContent.trim();
    const arr=extra.has(i)?new Uint8Array(extra.get(i)):Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0));
    const {scene:model}=await loader.parseAsync(arr.buffer,'');
    if(ticket!==id){release(model);return}
    if(compare&&i===4&&!model.getObjectByName('Ojos')){
      release(model);throw Error('Usa Bentor-V.glb de la carpeta del ZIP');
    }
    const preserve=compare&&current;
    if(current){scene.remove(current);release(current)}
    index=i;current=model;
    scene.add(current);
    shade.scale.set(i<2?5.1:1.63,i<2?9.27:1.16,1);
    const wheels=model.children[0].children.filter(o=>/(FL|FR|RL|RR)$/.test(o.name));
    patches.forEach((patch,j)=>{
      patch.visible=i<2 && Boolean(wheels[j]);
      if(patch.visible)patch.position.set(wheels[j].position.x,.001,wheels[j].position.z);
    });
    $('h1').textContent=subjects[i][0];
    $('#kind').textContent=subjects[i][1];
    corrected=fix;toggleEyes();labels();
    if(preserve)requestDraw();else frame(0);
    $('output').textContent='';
    viewport.dataset.model=String(i);
  }catch(e){extra.delete(i);if(id===ticket)$('output').textContent='Revisa el archivo GLB. Para la versión V usa Bentor-V.glb del ZIP.';console.error(e)}
}
controls.addEventListener('change',requestDraw);
buttons.forEach((b,i)=>b.onclick=()=>compare?select(i?4:2,i===2):select(i));
views.forEach((b,i)=>b.onclick=()=>frame(i));
window.addEventListener('resize',resize);
resize();labels();select(compare&&$('#asset4')?4:2);
