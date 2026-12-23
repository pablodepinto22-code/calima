// Lanza la página del horno en Chromium y guarda lo que produce.
//   node horno.mjs <descargas> <salida> [palma|matas|fachadas ...]     (NODE_PATH con three, esbuild, sharp y playwright)
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { build } from 'esbuild';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , DES, SAL, ...QUE] = process.argv, AQUI = import.meta.dirname;
await build({ entryPoints: [join(AQUI, 'horno-pagina.js'), join(AQUI, 'horno-fachadas.js')], bundle: true, format: 'esm', outdir: join(DES, 'horno'), logLevel: 'error', loader: { '.jpg': 'dataurl', '.png': 'dataurl' } });
const srv = createServer((q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!DOCTYPE html><script type="module" src="/horno/horno-pagina.js"></script>'); } if (p.includes('..')) throw 0; r.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.gltf') ? 'application/json' : 'application/octet-stream'); r.end(readFileSync(join(DES, p))); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pag = await nav.newPage();
pag.on('pageerror', e => console.log('ERROR', e.message)); pag.on('console', m => { if (m.type() === 'error' || m.type() === 'log') console.log(m.text().slice(0, 900)); });
await pag.goto(`http://127.0.0.1:${srv.address().port}/`); await pag.waitForFunction(() => globalThis.listo, null, { timeout: 30000 });
const bin = s => Buffer.from(s, 'base64'), webp = (b, w, h, f, q = 84) => sharp(bin(b), { raw: { width: w, height: h, channels: 4 } }).webp({ quality: q, alphaQuality: 90, exact: true, effort: 5 }).toFile(join(SAL, f));

if (QUE.includes('palma')) await webp(await pag.evaluate(() => palma()), 512, 512, 'plantas/palma_hoja.webp');
if (QUE.includes('matas')) {
  const M = id => `/mod/${id}/m.gltf`, o = await pag.evaluate(l => matas(l), [
    { url: M('grass_medium_01'), cual: [0, 1, 2, 6, 7, 8], alfa: .03, tono: '1.25,1.3,.95', rep: 20 }, { url: M('grass_medium_01'), cual: [0, 3, 4, 5, 9, 10, 11], alfa: .03, tono: '1.2,1.25,.95', rep: 24 }, { url: M('grass_medium_02'), cual: [0, 1, 2, 3, 4], alfa: .03, tono: '1.5,1.35,.95', rep: 18 }, { url: M('fern_02'), cual: [0], alfa: 0, tono: '1.35,1.35,1.1' },
    { url: M('fern_02'), cual: [2], alfa: 0, tono: '1.35,1.35,1.1' }, { url: M('shrub_04'), cual: [0], alfa: 0, tono: '1.2,1.25,1.', rep: 2, ancho: .3 }, { url: M('weed_plant_02'), cual: [0, 1, 2, 3, 4], alfa: .03, tono: '1.7,1.8,1.3', rep: 7, ancho: .7 }, { url: M('flower_gazania'), cual: null, alfa: .03, tono: '1.4,1.4,1.2', rep: 14 },
  ]);
  await webp(o.px, ...o.tam, 'plantas/matas.webp'); console.log('matas', JSON.stringify(o.info));
}
if (QUE.includes('fachadas')) {
  await pag.addScriptTag({ type: 'module', url: '/horno/horno-fachadas.js' }); await pag.waitForFunction(() => globalThis.fachadas, null, { timeout: 20000 });
  const o = await pag.evaluate(() => fachadas()); await webp(o.color, ...o.tam, 'tex/fachadas_c.webp', 86);
  await sharp(bin(o.normal), { raw: { width: o.tam[0], height: o.tam[1], channels: 4 } }).removeAlpha().jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toFile(join(SAL, 'tex/fachadas_n.jpg'));
}
await nav.close(); srv.close();
