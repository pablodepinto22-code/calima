// Fotografía de la portada, hecha con el propio juego en calidad Máxima. Necesita Playwright.
//   node scripts/recursos/portada.cjs salida.png [circuito:hora:segundos:coche] [x,y,z,a,b,c,campo] [ancho] [alto]
// x, y, z: la cámara respecto al coche (derecha, arriba, delante). a, b, c: el punto al que mira, en los mismos ejes
const { chromium } = require('playwright'), { spawn } = require('node:child_process'), { join } = require('node:path');
const [sale, toma = 'costa:ocaso:34:guirre', vista = '-2.2,.72,5.4,1.35,.62,0,40', W = 1600, H = 740] = process.argv.slice(2), PUERTO = 9000 + Math.floor(Math.random() * 900), estilo = process.env.ESTILO ? JSON.parse(process.env.ESTILO) : null;
(async () => {
  const servidor = spawn('node', [join(__dirname, '..', 'servidor.mjs')], { env: { ...process.env, PORT: PUERTO }, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1.5 })).newPage();
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.addInitScript(() => { let z = 12345; Math.random = () => (z = z * 16807 % 2147483647) / 2147483647; localStorage.setItem('calima', JSON.stringify({ calidad: 'maxima', fijada: true, puesta52: true, noche: 1, lona: 1, musica: 'no', voces: 'no', guia: 'no', yo: { nombre: 'X' }, historia: { v: 1, vistas: ['prologo'], escuela: true, coche: true, taller: true, libre: true } })); const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(t => { if (window.quieto && f.name === 'bucle') return; f(t); }); });
  await p.goto(`http://127.0.0.1:${PUERTO}/`); await p.waitForFunction(() => globalThis.calima?.listo, null, { timeout: 400000, polling: 500 }); await p.evaluate(() => { window.quieto = true; });
  const [id, hora, seg, coche] = toma.split(':'), foto = await p.evaluate(async ({ id, hora, seg, coche, V, estilo }) => {
    const E = calima.escena, { crearTrazado, crearTrazada } = await import('/js/trazado.js'), { crearCarrera } = await import('/js/carrera.js'), { crearPiloto, decidir } = await import('/js/piloto.js'), { SERIE } = await import('/js/garaje.js');
    const base = crearTrazado(id), t = { ...base, ficha: { ...base.ficha, ambiente: hora } }, l = crearTrazada(base); await E.montar(t, () => {}, l); const e = crearCarrera(t, { linea: l, modo: 'circuito', modelo: coche, mejoras: {} }); await E.traerCoches(e.coches.map(c => c.modelo.id)); E.ponerCoches(e, e.coches.map(c => c === e.jugador ? { ...SERIE[c.modelo.id], ...estilo } : { color: SERIE[c.modelo.id]?.color }));
    const yo = crearPiloto(.98, 0, .5), paso = () => { e.avanzar(1 / 60, { ...decidir(yo, e.jugador, e.coches, t, l, 0, 1 / 60), firme: false }); e.sucesos.length = 0; }; yo.grandes = e.destrozos?.grandes || []; while (e.estado === 'cuenta') e.avanzar(1 / 60, {}); for (let q = 0; q < seg; q += 1 / 60) paso();
    const [x, y, z, a, b2, c, campo] = V; E.despeja = 0; E.camaraLibre = (cam, q) => { const s = Math.sin(q.rumbo), k = Math.cos(q.rumbo), en = (dx, dy, dz) => [q.x + s * dz - k * dx, q.y + dy, q.z + k * dz + s * dx]; cam.position.set(...en(x, y, z)); cam.lookAt(...en(a, b2, c)); cam.fov = campo; cam.updateProjectionMatrix(); };
    E.pos.olvidar(); for (let i = 0; i < 40; i++) E.dibujar(e, i < 2 ? 1 / 60 : 0, {}); return E.renderer.domElement.toDataURL('image/png'); // quieta: la acumulación afina la imagen
  }, { id, hora, seg: +seg, coche, V: vista.split(',').map(Number), estilo });
  require('node:fs').writeFileSync(sale, Buffer.from(foto.split(',')[1], 'base64')); await b.close(); servidor.kill(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
