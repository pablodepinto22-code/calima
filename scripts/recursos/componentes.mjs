// Fotos de los componentes del taller: los monta en tres dimensiones (componentes-pagina.js), los fotografía con fondo transparente y los guarda en recursos/componentes.
//   node scripts/recursos/componentes.mjs <carpeta con node_modules de three y esbuild> [pieza...]     (hace falta ImageMagick)
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const [, , carpeta, ...QUE] = process.argv, AQUI = import.meta.dirname, pide = createRequire(join(resolve(carpeta), 'package.json')), { chromium } = createRequire(import.meta.url)('playwright'), SAL = join(AQUI, '../../recursos/componentes');
const b = await pide('esbuild').build({ entryPoints: [join(AQUI, 'componentes-pagina.js')], bundle: true, format: 'esm', write: false, logLevel: 'error', nodePaths: [join(resolve(carpeta), 'node_modules')] });
const srv = createServer((q, r) => { r.setHeader('content-type', q.url === '/a.js' ? 'text/javascript' : 'text/html'); r.end(q.url === '/a.js' ? b.outputFiles[0].text : '<!DOCTYPE html><script type="module" src="/a.js"></script>'); }).listen(0); await new Promise(r => srv.once('listening', r));
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pag = await nav.newPage(); pag.on('pageerror', e => console.log('ERROR', e.message)); await pag.goto(`http://127.0.0.1:${srv.address().port}/`); await pag.waitForFunction(() => globalThis.listo, null, { timeout: 60000 }); mkdirSync(SAL, { recursive: true });
for (const id of QUE.length ? QUE : await pag.evaluate(() => ids)) { const t = join(tmpdir(), `comp_${id}_${process.pid}.png`); writeFileSync(t, Buffer.from(await pag.evaluate(id => foto(id), id), 'base64')); execFileSync('convert', [t, '-filter', 'Lanczos', '-resize', '360x240', '-quality', '84', '-define', 'webp:alpha-quality=90', join(SAL, id + '.webp')]); rmSync(t); }
await nav.close(); srv.close();
