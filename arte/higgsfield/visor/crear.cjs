const {readFileSync:read,writeFileSync:write,existsSync}=require('node:fs');
const {join,resolve,dirname}=require('node:path');
const esbuild=require('esbuild');
const three=dirname(dirname(require.resolve('three')));
const script=esbuild.buildSync({entryPoints:[join(__dirname,'escena.js')],nodePaths:[dirname(three)],minify:true,bundle:true,write:false,format:'iife'}).outputFiles[0].text;
const compare=process.argv.includes('--bentor');
const names=compare?[null,null,'Bentor',null,'bentor-v/Bentor-V']:['Siroco_RS','Nacar_R','Bentor','Polvo'];
const assets=names.map((name,i)=>{
  if(!name)return '';
  const path=join(__dirname,'..',name+'.glb');
  if(compare&&!existsSync(path))return '';
  return '<script id="asset'+i+'" type="application/octet-stream">'+read(path).toString('base64')+'</script>';
}).join('');
if(!assets)throw Error('Falta al menos una versión de Bentor');
const layout=read(join(__dirname,'plantilla.html'),'utf8');
const compareNav='<nav aria-label="Versión de Bentor"><button>IV · Blender</button><button>V · Original</button><button>V · Corregido</button></nav><input type="file" accept=".glb" hidden>';
const template=compare?layout.replace('<body>', '<body data-compare>').replace(/<nav .*?<\/nav>/,()=>compareNav):layout;
const html=template.replace('<!--ASSETS-->',()=>assets).replace('<!--CODE-->',()=>'<script>'+script.replaceAll('</script','<\\/script')+'</script>').replace('<!--LICENSE-->',()=>'<script type="text/plain">'+read(join(three,'LICENSE'),'utf8')+'</script>');
write(resolve(process.argv.slice(2).find(a=>a!=='--bentor')||(compare?'Rebufo-Bentor-V.html':'Rebufo-Visor-IV.html')),html);
