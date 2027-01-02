import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// El aviso de versión nueva: la respuesta de Google Play puede tardar y no debe cruzarse con un archivo a medio elegir
test('lo que dice la tienda va por su lado', async () => {
  const pedidos = []; globalThis.calimaApp = { postMessage: t => pedidos.push(JSON.parse(t).que) };
  const { mirarVersion, guardarArchivo, ponerVersion } = await import('../js/fuera.js?con-app'), di = q => globalThis.calimaApp.onmessage({ data: JSON.stringify(q) });
  const v = mirarVersion(), g = guardarArchivo('a', 'b'); assert.deepEqual(pedidos, ['version', 'guardar']);
  di({ de: 'version', ok: true, codigo: 101 }); assert.equal((await v).ok, true);
  let listo = false; g.then(() => { listo = true; }); await null; assert.equal(listo, false, 'el archivo sigue esperando'); di({ ok: true }); assert.equal((await g).ok, true);
  const p = ponerVersion(); di({ de: 'actualizar', ok: false }); assert.equal((await p).ok, false);
  delete globalThis.calimaApp; const web = await import('../js/fuera.js?sin-app'); assert.equal((await web.mirarVersion()).ok, false, 'en el navegador no hay aviso');
});
test('la aplicación atiende lo que pide el juego', () => {
  const J = readFileSync(new URL('../android/app/src/main/java/juego/calima/app/Principal.java', import.meta.url), 'utf8'), G = readFileSync(new URL('../android/app/build.gradle', import.meta.url), 'utf8');
  for (const q of ['version', 'actualizar', 'guardar', 'abrir', 'compartir']) assert.ok(J.includes(`"${q}"`), q);
  assert.ok(G.includes('com.google.android.play:app-update')); assert.ok(+G.match(/versionCode (\d+)/)[1] >= 100, 'hasta el 78 están usados en Google Play');
});
