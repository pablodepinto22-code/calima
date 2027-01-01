const {readFileSync:read,writeFileSync:write}=require('node:fs');
const {join,resolve,dirname}=require('node:path');
const esbuild=require('esbuild');
const three=dirname(dirname(require.resolve('three')));
const script=esbuild.buildSync({entryPoints:[join(__dirname,'escena.js')],nodePaths:[dirname(three)],minify:true,bundle:true,write:false,format:'iife'}).outputFiles[0].text;
const assets=['Siroco_RS','Nacar_R','Bentor','Polvo'].map((name,i)=>'<script id="asset'+i+'" type="application/octet-stream">'+read(join(__dirname,'..',name+'.glb')).toString('base64')+'</script>').join('');
const html=read(join(__dirname,'plantilla.html'),'utf8').replace('<!--ASSETS-->',()=>assets).replace('<!--CODE-->',()=>'<script>'+script.replaceAll('</script','<\\/script')+'</script>').replace('<!--LICENSE-->',()=>'<script type="text/plain">'+read(join(three,'LICENSE'),'utf8')+'</script>');
write(resolve(process.argv[2]||'Rebufo-Visor-III.html'),html);
