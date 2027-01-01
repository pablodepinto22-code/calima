// Un solo HTML para jugar sin red ni servidor. Requiere un navegador con WebGL 2 e import maps.
import { readFileSync, readdirSync, writeFileSync, appendFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const destino = process.argv[2] || 'REBUFO.html';
const texto = ruta => readFileSync(ruta, 'utf8');
const datos = ruta => readFileSync('recursos/' + ruta).toString('base64');
const css = texto('css/juego.css').replace(/\.\.\/recursos\/(letra\/[\w-]+\.woff2)/g, (_, ruta) => 'data:font/woff2;base64,' + datos(ruta));
const [inicio, fin] = texto('index.html')
  .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>\s*/g, '')
  .replace('recursos/icono-192.png', 'data:image/png;base64,' + datos('icono-192.png')).replace('recursos/portada.webp', 'data:image/webp;base64,' + datos('portada.webp'))
  .replace('<link rel="stylesheet" href="css/juego.css">', () => '<style>' + css + '</style>')
  .split('<script type="module" src="js/principal.js"></script>');
if (!fin) throw new Error('No se encuentra el módulo principal');
const modulos = {};
for (const nombre of readdirSync('js').filter(n => n.endsWith('.js'))) {
  // Las URL blob: no tienen directorio base. El mapa enlaza también los ciclos de importación.
  modulos['calima/' + nombre] = texto(join('js', nombre)).replace(/((?:from\s*|\bimport\()['"])\.\//g, '$1calima/');
}
writeFileSync(destino, inicio);
for (const ruta of ['CREDITOS.md', 'js/three-LICENSE.txt', 'js/meshopt-LICENSE.txt', 'recursos/letra/LICENSE.txt']) {
  appendFileSync(destino, '<script type="text/plain" id="' + ruta + '">\n' + texto(ruta) + '</script>\n');
}
for (const ruta of ['sonidos.json', 'sonidos.bin', 'musica.json', 'musica.bin', 'mapa.webp']) appendFileSync(destino, '<script type="application/octet-stream" id="' + ruta + '">' + datos(ruta) + '</script>\n');
for (const dir of ['coches', 'componentes', 'detalle', 'gente', 'plantas', 'tex']) {
  for (const archivo of readdirSync('recursos/' + dir)) {
    const ruta = dir + '/' + archivo;
    appendFileSync(destino, '<script type="application/octet-stream" id="' + ruta + '">' + datos(ruta) + '</script>\n');
  }
}

// Se decodifican únicamente las imágenes y mallas que vaya pidiendo la escena.
// El blob comprimido sustituye al texto base64 y se reutiliza al volver al circuito.
function iniciar(modulos) {
  const archivos = new Map(), tipos = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', bin: 'application/octet-stream', json: 'application/json' };
  globalThis.calimaRecurso = ruta => {
    if (!archivos.has(ruta)) {
      const nodo = document.getElementById(ruta);
      if (!nodo) throw new Error('Falta el recurso ' + ruta);
      let bytes;
      if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(nodo.textContent);
      else {
        const s = atob(nodo.textContent);
        bytes = new Uint8Array(s.length);
        for (let i = 0; i < bytes.length; i++) bytes[i] = s.charCodeAt(i);
      }
      archivos.set(ruta, new Blob([bytes], { type: tipos[ruta.split('.').pop()] }));
      nodo.remove();
    }
    return new Response(archivos.get(ruta));
  };
  const imports = {};
  for (const [id, codigo] of Object.entries(modulos)) {
    imports[id] = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }));
  }
  const mapa = document.createElement('script');
  mapa.type = 'importmap'; mapa.textContent = JSON.stringify({ imports }); document.head.append(mapa);
  import('calima/principal.js').catch(error => {
    document.getElementById('cargaTexto').textContent = 'Abre este archivo con un navegador actualizado compatible con WebGL 2.';
    console.error(error);
  });
}
appendFileSync(destino, '<script>(' + iniciar.toString() + ')(' + JSON.stringify(modulos).replaceAll('<', '\\u003c') + ');</script>' + fin);
console.log(destino, (statSync(destino).size / 1e6).toFixed(1), 'MB');
