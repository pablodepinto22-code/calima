// Busca caras del revés que se vean desde la carretera. La gráfica las descarta sin avisar, y donde falta una se ve lo de detrás.
// Necesita Playwright y un Chromium. Uso: node scripts/reves.cjs <salida> <calidad> <metros entre miradas> circuito:hora ...
// En cada punto mira al frente y a los dos lados, y pinta de magenta la cara trasera que se vería primero. Por cada clase de objeto da sus píxeles y dónde
// se ve más (punto:giro). FOTOS=6 guarda los peores, sin marcar y marcados. SOLO=a,b y SIN=a,b filtran por nombre; MIN=90, píxeles que hacen falta.
// Los pilotos sueltos de menos de un 0,1 % de la imagen y los dibujos por las dos caras a la vez (hojas, llantas) no son fallos.
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs');
const raiz = require('path').resolve(__dirname, '..'), [sal, cal = 'media', PASO = '90', ...rutas] = process.argv.slice(2), PORT = 9000 + Math.floor(Math.random() * 900), W = 640, H = 300;
(async () => {
  const srv = spawn('node', [raiz + '/scripts/servidor.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 700));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })).newPage();
  p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/Canvas2D|GPU stall|Failed to load resource|KHR_parallel/.test(m.text())) console.log(m.type(), m.text().slice(0, 900)); });
  await p.route('**/js/kit.js', async r => { const q = await r.fetch(); let s = await q.text(); const a = 'I.count = 0; I.visible = false;'; if (!s.includes(a)) console.log('kit sin nombre'); s = s.replace(a, "I.name = 'kit:' + k; " + a); await r.fulfill({ response: q, body: s }); });
  await p.addInitScript(cal => {
    let z = 12345; Math.random = () => (z = z * 16807 % 2147483647) / 2147483647; globalThis.siembra = () => { z = 777; };
    localStorage.setItem('calima', JSON.stringify({ calidad: cal, fijada: true, puesta52: true, sinAyudas: true, noche: 1, lona: 1, contador: 'no', musica: 'no', voces: 'no', guia: 'no', yo: { nombre: 'X' }, historia: { v: 1, vistas: ['prologo'], escuela: true, coche: true, taller: true, libre: true }, conquista: { v: 2, coche: 'guirre', pruebas: 3, bolsa: { v: 1, dinero: 1e5, coches: ['cernicalo', 'guirre'], mejoras: {}, restaurado: true } } }));
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(t => { if (window.quieto && f.name === 'bucle') return; f(t); });
    // La gráfica, vigilada: en modo marca solo queda el número de objeto en las caras del revés
    const G = WebGL2RenderingContext.prototype, M = window.MARCA = { on: false, id: 0, cull: false, blend: false }, fuente = G.shaderSource, en = G.enable, di = G.disable, usa = G.useProgram;
    G.shaderSource = function (s, t) { if (/out highp vec4 pc_fragColor/.test(t) && /void main/.test(t)) { const i = t.lastIndexOf('}'); t = t.slice(0, i) + '\n gl_FragDepth = gl_FragCoord.z + (uMarca > .5 && !gl_FrontFacing ? 4e-6 : 0.);\n if (uMarca > .5) { float iM = uMarca - 1.; pc_fragColor = gl_FrontFacing || uMarca > 60000. ? vec4(0., 0., 0., 1.) : vec4(mod(iM, 256.) / 255., floor(iM / 256.) / 255., 1., 1.); }\n}' + t.slice(i + 1); const j = t.indexOf('out highp vec4 pc_fragColor;') + 'out highp vec4 pc_fragColor;'.length; t = t.slice(0, j) + '\nuniform highp float uMarca;\n' + t.slice(j); } return fuente.call(this, s, t); };
    G.enable = function (c) { if (c === this.CULL_FACE) this.zC = true; if (c === this.BLEND) this.zB = true; return en.call(this, c); };
    G.disable = function (c) { if (c === this.CULL_FACE) this.zC = false; if (c === this.BLEND) this.zB = false; return di.call(this, c); };
    G.useProgram = function (q) { this.zP = q; return usa.call(this, q); };
    for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) { const o = G[n]; G[n] = function (...a) {
      const q = this.zP; if (q && q.lM === undefined) q.lM = this.getUniformLocation(q, 'uMarca');
      if (!M.on) { if (q?.lM && q.vM) { this.uniform1f(q.lM, 0); q.vM = 0; } return o.apply(this, a); }
      M.n = (M.n || 0) + 1; if (this.zB || !q?.lM) { M.fuera = (M.fuera || 0) + 1; return; } const v = this.zC ? M.id + 1 : 65000; this.uniform1f(q.lM, v); q.vM = v; if (this.zC) { M.una = (M.una || 0) + 1; di.call(this, this.CULL_FACE); } const r = o.apply(this, a); if (this.zC) en.call(this, this.CULL_FACE); return r; }; }
  }, cal);
  await p.goto(`http://127.0.0.1:${PORT}/`); await p.waitForFunction(() => globalThis.calima?.listo, null, { timeout: 400000, polling: 500 }); await p.evaluate(() => { window.quieto = true; });
  for (const R of rutas) {
    const [id, hora = '-'] = R.split(':'), t1 = Date.now();
    const n = await p.evaluate(async ({ id, hora, PASO }) => {
      const C = calima, E = C.escena, { crearTrazado, crearTrazada } = await import('/js/trazado.js'), { crearCarrera } = await import('/js/carrera.js');
      siembra(); const base = crearTrazado(id), t = { ...base, ficha: { ...base.ficha, ambiente: hora === '-' ? base.ficha.ambiente : hora } }, l = crearTrazada(base);
      window.T3 ||= await import('/js/three.min.js'); window.DEST ||= new window.T3.WebGLRenderTarget(640, 300, { depthBuffer: true }); await E.montar(t, () => {}, l); const e = crearCarrera(t, { linea: l, modo: 'circuito', modelo: 'guirre', mejoras: {} }); await E.traerCoches(e.coches.map(c => c.modelo.id)); E.ponerCoches(e, e.coches.map(() => ({})));
      const O = window.__ids = new Map(), L = window.__lista = [], rb = E.renderer.renderBufferDirect.bind(E.renderer); if (!window.__envuelto) { window.__envuelto = true; const o0 = E.renderer.renderBufferDirect; E.renderer.renderBufferDirect = function (c, s, g, m, o, r) { const M = window.MARCA; if (M.on) { let k = window.__ids.get(o); if (k === undefined) { k = window.__lista.length; window.__ids.set(o, k); window.__lista.push(o); } M.id = k; } return o0.call(this, c, s, g, m, o, r); }; }
      window.EE = e; window.TT = t; E.camaraJuego.vista = 0; E.camaraJuego.saltar(e.jugador); E.dibujar(e, 1 / 60, {}); return Math.floor(t.largo / PASO);
    }, { id, hora, PASO: +PASO });
    const T = {}, peores = [];
    for (let k = 0; k < n; k++) for (const yaw of [0, 75, -75]) {
      if (process.env.VISTAS && !process.env.VISTAS.split(',').includes(id + '/' + k + ':' + yaw)) continue;
      const r = await p.evaluate(({ k, yaw, PASO }) => {
        const E = calima.escena, e = window.EE, t = window.TT, i = Math.round(k * PASO / t.paso) % t.n, j = (i + 2) % t.n, q = e.jugador, x = t.x[i], z = t.z[i], y = t.y[i], a = Math.atan2(t.x[j] - x, t.z[j] - z), A = a - yaw * Math.PI / 180;
        if (yaw === 0) for (const c of e.coches) if (c !== q) { c.x = 1e5; c.z = 1e5; } q.x = x; q.y = y; q.z = z; q.rumbo = a;
        E.despeja = 30; E.camaraLibre = cam => { cam.position.set(x, y + 1.7, z); cam.lookAt(x + Math.sin(A), y + 1.72, z + Math.cos(A)); cam.fov = 58; cam.updateProjectionMatrix(); };
        const M = window.MARCA, R = E.renderer, rr = R.render; R.render = () => {}; for (let v = 0; v < 24; v++) E.dibujar(e, 0, {}); R.render = rr; let cam = null; R.render = function (s, c) { if (s === E.escena) cam = c; return rr.call(this, s, c); }; E.dibujar(e, 0, {}); R.render = rr; if (!cam) return { err: 'sin camara' };
        const w = R.domElement, WW = w.width, HH = w.height, sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; M.on = true; R.setRenderTarget(window.DEST); R.clear(); R.render(E.escena, cam); M.on = false; R.shadowMap.autoUpdate = sm;
        const D = new Uint8Array(WW * HH * 4), N = {}, caja = {}; R.readRenderTargetPixels(window.DEST, 0, 0, WW, HH, D); R.setRenderTarget(null); let tot = 0;
        for (let u = 0; u < D.length; u += 4) if (D[u + 2] > 250) { const id = D[u] + D[u + 1] * 256; N[id] = (N[id] || 0) + 1; tot++; const X = u / 4 % WW, Y = HH - 1 - Math.floor(u / 4 / WW), B = caja[id] ||= [X, Y, X, Y]; if (X < B[0]) B[0] = X; if (X > B[2]) B[2] = X; if (Y < B[1]) B[1] = Y; if (Y > B[3]) B[3] = Y; }
        const L = window.__lista, dime = o => { if (!o) return '?'; let s = o.name || ''; for (let q = o; q && !s; q = q.parent) s = q.name || ''; const m = [o.material].flat()[0]; return `${s || o.type}|${m?.name || m?.type || ''}|${o.geometry?.attributes.position.count}|${o.isInstancedMesh ? 'i' : ''}`; };
        return { tot, area: WW * HH, N: Object.entries(N).map(([id, v]) => [dime(L[+id]), v, caja[id]]).sort((a, b) => b[1] - a[1]).slice(0, 6), x: Math.round(x), z: Math.round(z) };
      }, { k, yaw, PASO: +PASO });
      if (r.err) { console.log(r.err); continue; }
      for (const [q, v, B] of r.N) { const o = T[q] ||= { px: 0, tomas: 0, max: 0 }; o.px += v; if (v > 60) o.tomas++; if (v > o.max) { o.max = v; o.donde = `${k}:${yaw} [${B}]`; } }
      const f = r.tot / r.area; if (f > .0012) peores.push({ f, k, yaw, N: r.N });
    }
    peores.sort((a, b) => b.f - a.f); if (process.env.MIRA) console.log(JSON.stringify(await p.evaluate(() => [window.MARCA, window.__lista.length, window.__ids.size, !!window.__envuelto, calima.escena.renderer.renderBufferDirect.toString().slice(0, 90)]))); console.log(`== ${id} ${hora}: ${n} puntos, ${peores.length} vistas con algo, ${(Date.now() - t1) / 1000 | 0} s`);
    for (const [q, o] of Object.entries(T).sort((a, b) => b[1].px - a[1].px).slice(0, 14)) console.log(`   ${q}  px ${o.px} tomas ${o.tomas} max ${o.max} en ${o.donde}`);
    const piezas = Object.entries(T).filter(([q, o]) => o.max > (+process.env.MIN || 90) && (!process.env.SOLO || process.env.SOLO.split(',').some(x => q.includes(x))) && !(process.env.SIN || '').split(',').some(x => x && q.includes(x))).sort((a, b) => b[1].px - a[1].px).slice(0, +process.env.FOTOS || 5).map(([q, o]) => { const [d, B] = o.donde.split(' '), [k, yaw] = d.split(':').map(Number); return { k, yaw, f: o.max / 192000, q, B: B.slice(1, -1).split(',').map(Number), N: [[q, o.max]] }; });
    for (const [m, P] of piezas.entries()) {
      const r = await p.evaluate(({ k, yaw, PASO, B, ZOOM }) => {
        const E = calima.escena, e = window.EE, t = window.TT, i = Math.round(k * PASO / t.paso) % t.n, j = (i + 2) % t.n, q = e.jugador, x = t.x[i], z = t.z[i], y = t.y[i], a = Math.atan2(t.x[j] - x, t.z[j] - z), A = a - yaw * Math.PI / 180; q.x = x; q.y = y; q.z = z; q.rumbo = a;
        const T9 = Math.tan(29 * Math.PI / 180), ux = ((B[0] + B[2]) / 640 - 1) * T9 * 640 / 300, uy = (1 - (B[1] + B[3]) / 300) * T9, f9 = Math.max(5, Math.min(58, 58 * ZOOM * Math.max((B[3] - B[1]) / 300, (B[2] - B[0]) / 640, .06)));
        E.camaraLibre = cam => { cam.position.set(x, y + 1.7, z); cam.lookAt(x + Math.sin(A) - Math.cos(A) * ux, y + 1.7 + uy, z + Math.cos(A) + Math.sin(A) * ux); cam.fov = f9; cam.updateProjectionMatrix(); };
        const M = window.MARCA, R = E.renderer, rr = R.render, w = R.domElement, WW = w.width, HH = w.height; R.render = () => {}; for (let v = 0; v < 24; v++) E.dibujar(e, 0, {}); R.render = rr; let cam = null; R.render = function (s, c) { if (s === E.escena) cam = c; return rr.call(this, s, c); }; E.pos.olvidar(); E.dibujar(e, 0, {}); E.dibujar(e, 0, {}); R.render = rr;
        const cv = document.createElement('canvas'); cv.width = WW; cv.height = HH; const g = cv.getContext('2d'); g.drawImage(w, 0, 0); const n = cv.toDataURL('image/jpeg', .9), A0 = g.getImageData(0, 0, WW, HH);
        const sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; M.on = true; R.setRenderTarget(window.DEST); R.clear(); R.render(E.escena, cam); M.on = false; R.shadowMap.autoUpdate = sm; const Z = new Uint8Array(WW * HH * 4); R.readRenderTargetPixels(window.DEST, 0, 0, WW, HH, Z); R.setRenderTarget(null); const D = g.getImageData(0, 0, WW, HH); for (let u = 0; u < D.data.length; u += 4) if (Z[((HH - 1 - Math.floor(u / 4 / WW)) * WW + u / 4 % WW) * 4 + 2] > 250) { D.data[u] = 255; D.data[u + 1] = 0; D.data[u + 2] = 255; } else for (let c = 0; c < 3; c++) D.data[u + c] = A0.data[u + c] * .5; g.putImageData(D, 0, 0); return { n, m: cv.toDataURL('image/jpeg', .9) };
      }, { k: P.k, yaw: P.yaw, PASO: +PASO, B: P.B, ZOOM: +process.env.ZOOM || 1.5 });
      const nom = P.q.replace(/Mesh(Standard|Lambert)Material/, '').replace(/[^\w-]+/g, '_'); fs.appendFileSync(sal + '_recortes.txt', [`${sal}_${id}_${m}_${(P.f * 100).toFixed(1)}`, id, `${P.k}:${P.yaw}`, nom, '0,0,640,300'].join(' ') + '\n');
      const f = `${sal}_${id}_${m}_${(P.f * 100).toFixed(1)}`; fs.writeFileSync(f + '_a.jpg', Buffer.from(r.n.split(',')[1], 'base64')); fs.writeFileSync(f + '_b.jpg', Buffer.from(r.m.split(',')[1], 'base64')); console.log(`   foto ${m}: ${P.k}:${P.yaw} ${(P.f * 100).toFixed(2)} % ${P.N.slice(0, 3).map(q => q[0] + ' ' + q[1]).join(' / ')}`);
    }
  }
  await b.close(); srv.kill(); process.exit(0);
})().catch(e => { console.log(e); process.exit(1); });
