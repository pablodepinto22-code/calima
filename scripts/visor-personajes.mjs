// node scripts/visor-personajes.mjs /tmp/visor.html f6c8349
// Un banco de pruebas separado del juego. Compara los dos módulos de personajes con la misma cámara.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const [destino = '/tmp/visor-rebufo.html', base = 'f6c8349'] = process.argv.slice(2);
if (!/^[a-f0-9]{7,40}$/.test(base)) throw Error('Se necesita el identificador de un commit de referencia.');
const texto = ruta => readFileSync(ruta, 'utf8');
const datos = ruta => readFileSync('recursos/' + ruta).toString('base64');
const modulos = {};
function incluir(nombre, anterior = false) {
  const id = (anterior ? 'base/' : 'actual/') + nombre;
  if (id in modulos) return id;
  modulos[id] = '';
  const src = anterior ? execFileSync('git', ['show', base + ':js/' + nombre], { encoding: 'utf8' }) : texto('js/' + nombre);
  modulos[id] = src.replace(/((?:from\s*|\bimport\()['"])\.\/([\w.-]+\.js)/g, (_, inicio, ruta) =>
    inicio + incluir(ruta, anterior && ['gente.js','retrato.js','equipo-piloto.js','rostro.js','mechas.js','vestuario.js','tez.js'].includes(ruta)));
  return id;
}
incluir('personas.js');
incluir('diccion.js');
incluir('personas.js', true);
const archivos = {};
// La revisión 0.54, anterior al primer visor, aún no traía la tabla de oclusión.
const sombra = 'recursos/gente/sombra.bin';
if (execFileSync('git',['ls-tree','--name-only',base,sombra]).length) {
  archivos['base/sombra.bin'] = execFileSync('git',['show',base+':'+sombra]).toString('base64');
}
for (const nombre of readdirSync('recursos/gente')) archivos['gente/' + nombre] = datos('gente/' + nombre);
for (const letra of ['c', 'm', 'n']) archivos['tex/pbr_' + letra + '.jpg'] = datos('tex/pbr_' + letra + '.jpg');
const incrustar = obj => JSON.stringify(obj).replaceAll('<', '\\u003c');
const fuentes = ['CREDITOS.md', 'js/three-LICENSE.txt', 'recursos/letra/LICENSE.txt'].map(texto).join('\n');
const html = texto('scripts/visor-personajes.html')
  .replace('FUENTE_WOFF', () => datos('letra/saira-700.woff2'))
  .replace('LICENCIAS', () => fuentes)
  .replace('DATOS_DEL_VISOR', () => incrustar({ base, modulos, archivos }));
writeFileSync(destino, html);
console.log(destino, (Buffer.byteLength(html) / 1e6).toFixed(1), 'MB');
