// Dibuja el mapa ilustrado de la isla (recursos/mapa.webp) y reparte los territorios (js/territorios.js).
// Uso: node scripts/recursos/mapa.mjs      Necesita Playwright con Chromium, que solo pone el lienzo.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { crearCallejero } from '../../js/callejero.js';
import { VOLCAN } from '../../js/afueras.js';
import { azar, ruido } from '../../js/ruido.js';
import { ZONAS_MAPA } from '../../js/conquista.js';

const raiz = new URL('../../', import.meta.url), P = crearCallejero(), W = P.mundo, K = .6, NX = Math.round((W.X1 - W.X0) * K), NZ = Math.round((W.Z1 - W.Z0) * K), tierra = (x, z) => P.en(x, z) !== 0;
// Centros de cada territorio: cada trozo de isla es del más cercano. El primero es donde va su chapa
const CENTROS = {
  flores: [[-640, -300]], mirador: [[-560, -640], [-880, -560]], escaleras: [[-640, 130], [-1080, 130]],
  linea: [[-160, -470], [-250, -860]], cristal: [[-60, -170]], obsidiana: [[-90, 150]],
  muelle: [[-190, 420]], naves: [[260, 370]], bocana: [[720, 420], [1160, 420]],
  colada: [[270, -420]], cono: [[660, -520], [700, -840]], jable: [[640, -30], [1060, -80]],
  cumbre: [[-1060, -1320], [-1240, -960]], pinar: [[-240, -1660], [-560, -2120], [-160, -1280]], costa: [[-1830, -480], [-1780, -1400], [-1560, 140]],
  nudo: [[400, -1240], [240, -900]], volcan: [[1270, -1560], [900, -1990], [1240, -1060]], aero: [[1880, -420], [1700, 220], [1330, -520]],
};
if (Object.keys(CENTROS).length !== Object.keys(ZONAS_MAPA).length) throw new Error('falta algún territorio');

// --- Contornos: se recorre el borde de cada mancha de una rejilla y se redondea --------------------------------------
function contornos(nx, nz, dentro, aMundo, vueltas = 3) {
  const S = new Map(), k = (i, j) => i * 100000 + j, une = (a, b, c, d) => { const q = k(a, b); if (!S.has(q)) S.set(q, []); S.get(q).push([c, d]); };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (dentro(i, j)) { if (!dentro(i, j - 1)) une(i, j, i + 1, j); if (!dentro(i + 1, j)) une(i + 1, j, i + 1, j + 1); if (!dentro(i, j + 1)) une(i + 1, j + 1, i, j + 1); if (!dentro(i - 1, j)) une(i, j + 1, i, j); }
  const L = []; for (const [q0] of S) while (S.get(q0)?.length) { const R = []; let c = [Math.floor(q0 / 100000), q0 % 100000]; for (;;) { const s = S.get(k(...c)); if (!s?.length) break; R.push(c); c = s.pop(); } if (R.length < 12) continue; let V = R.map(([i, j]) => aMundo(i, j)); V = V.filter((_, i) => i % 2 === 0); for (let v = 0; v < vueltas; v++) { const N = []; V.forEach((a, i) => { const b = V[(i + 1) % V.length]; N.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }); V = N; } L.push(V); }
  return L;
}
// Quita los puntos que apenas cambian el dibujo
function aligerar(V, tol) { const S = [V[0]]; for (let i = 1; i < V.length - 1; i++) { const a = S.at(-1), b = V[i], c = V[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; if (Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l > tol || Math.hypot(b[0] - a[0], b[1] - a[1]) > 70) S.push(b); } S.push(V.at(-1)); return S; }
const trazo = L => L.map(V => V.map((p, i) => `${i ? 'L' : 'M'}${Math.round(p[0])} ${Math.round(p[1])}`).join('') + 'Z').join('');
const G = 16, gx = Math.ceil((W.X1 - W.X0) / G), gz = Math.ceil((W.Z1 - W.Z0) / G), ids = Object.keys(CENTROS), manda = new Int8Array(gx * gz).fill(-1), centro = (i, j) => [W.X0 + (i + .5) * G, W.Z0 + (j + .5) * G];
for (let i = 0; i < gx; i++) for (let j = 0; j < gz; j++) { const [x, z] = centro(i, j); if (!tierra(x, z)) continue; const dx = 60 * (ruido(x / 260, z / 260) - .5), dz = 60 * (ruido(x / 260 + 9, z / 260) - .5); let m = Infinity; ids.forEach((id, q) => { for (const c of CENTROS[id]) { const d = Math.hypot(x + dx - c[0], z + dz - c[1]); if (d < m) { m = d; manda[i * gz + j] = q; } } }); }
const aMundo = (i, j) => [W.X0 + i * G, W.Z0 + j * G], T = {}; ids.forEach((id, q) => { const L = contornos(gx, gz, (i, j) => i >= 0 && j >= 0 && i < gx && j < gz && manda[i * gz + j] === q, aMundo, 2).map(V => aligerar(V, 2.2)); let n = 0; for (const m of manda) if (m === q) n++; T[id] = { x: CENTROS[id][0][0], z: CENTROS[id][0][1], km2: +(n * G * G / 1e6).toFixed(2), d: trazo(L) }; });
writeFileSync(new URL('js/territorios.js', raiz), `// Territorios de la conquista: dónde va su chapa y su contorno en metros. Lo escribe scripts/recursos/mapa.mjs\nexport const LAMINA = { x: ${W.X0}, z: ${W.Z0}, w: ${W.X1 - W.X0}, h: ${W.Z1 - W.Z0} };\nexport const TERRITORIOS = {\n${ids.map(id => `  ${id}: { x: ${T[id].x}, z: ${T[id].z}, d: '${T[id].d}' },`).join('\n')}\n};\n`);
console.log(ids.map(id => `${id} ${T[id].km2}`).join(', '), 'km²');

// --- Terreno: un color por punto, con la sombra en tres tonos -----------------------------------------------------------
const pix = Buffer.alloc(NX * NZ * 4), alt = new Float32Array(NX * NZ), X = i => W.X0 + (i + .5) / K, ZZ = j => W.Z0 + (j + .5) / K;
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) alt[j * NX + i] = P.altura(X(i), ZZ(j));
// Manchas sin esquinas: varias capas de ruido giradas
const suelto = (x, z, e) => (ruido((x * .8 + z * .6) / e, (z * .8 - x * .6) / e) + ruido((x * .28 - z * .96) / e / .53 + 7, (z * .28 + x * .96) / e / .53) * .5) / 1.5;
const PRADO = [150, 186, 84], BOSQUE = [92, 150, 74], SECO = [222, 184, 104], ROCA = [186, 132, 100], CUMBRE = [226, 206, 178], LAVA = [84, 72, 96], CIUDAD = [196, 184, 176], ARENA = [246, 220, 150];
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = X(i), z = ZZ(j), q = j * NX + i; if (!tierra(x, z)) continue; const h = alt[q], n = suelto(x, z, 120), u = suelto(x + 4000, z, 300) - .5, w = suelto(x, z + 4000, 300) - .5, v = Math.hypot(x - VOLCAN.x, z - VOLCAN.z) + 420 * u + 160 * (n - .5), ox = x + 520 * u, oz = z + 480 * w;
  let c = ox < -1420 ? (n > .5 ? SECO : [204, 176, 96]) : oz < -1080 ? (n > .42 ? BOSQUE : [112, 166, 80]) : ox > 1250 || oz > 330 ? (n > .5 ? SECO : [208, 186, 106]) : n > .5 ? PRADO : [166, 194, 92];
  if (v < 1010) c = n > .5 ? LAVA : [98, 82, 106]; else if (v < 1080) c = [140, 112, 104]; else if (h > 235) c = CUMBRE; else if (h > 165) c = ROCA; if (P.enCiudad(x, z)) c = CIUDAD; if (h < 5 && !P.enCiudad(x, z)) c = ARENA;
  const gxx = (alt[q + (i < NX - 1 ? 1 : 0)] - alt[q - (i ? 1 : 0)]) * K / 2, gzz = (alt[q + (j < NZ - 1 ? NX : 0)] - alt[q - (j ? NX : 0)]) * K / 2, l = (gxx * .7 + gzz * .7 + .55) / Math.hypot(gxx, gzz, 1) / .55, k = l > 1.35 ? 1.13 : l > .72 ? 1 : l > .30 ? .84 : .70, cota = i && j && !P.enCiudad(x, z) && (Math.floor(h / 38) !== Math.floor(alt[q - 1] / 38) || Math.floor(h / 38) !== Math.floor(alt[q - NX] / 38)) ? .80 : 1;
  for (let e = 0; e < 3; e++) pix[q * 4 + e] = Math.min(255, c[e] * k * cota); pix[q * 4 + 3] = 255;
}
const ALTO = { torres: [34, 110], darsena: [12, 30], riscos: [9, 20], picon: [12, 34], ensanche: [14, 40] }, r = azar(77), datos = {
  NX, NZ, K, x0: W.X0, z0: W.Z0, costa: trazo(contornos(gx * 2, gz * 2, (i, j) => i >= 0 && j >= 0 && tierra(W.X0 + (i + .5) * 8, W.Z0 + (j + .5) * 8), (i, j) => [W.X0 + i * 8, W.Z0 + j * 8], 2)),
  calles: P.calles.filter(c => !c.callejon).map(c => ({ w: c.w, f: !!c.fuera, t: !!c.tierra, a: c.zona === 'autopista', p: c.zona === 'aero' && c.w > 17, P: c.P.map(q => q.map(Math.round)) })),
  casas: P.edificios.map(b => { const [a, c] = ALTO[b.barrio] || [10, 24]; return [b.x, b.z, b.c, b.s, b.hx, b.hz, (b.fuera ? 8 + r() * 6 : a + (c - a) * r() ** 2) * .55, Math.floor(r() * 5), ['torres', 'darsena', 'riscos', 'picon', 'ensanche'].indexOf(b.barrio)].map(v => +v.toFixed(2)); }).sort((a, b) => a[1] - b[1]),
  arboles: P.arboles.filter((a, i) => a.sp < 4 && i % 2 === 0).map(a => [Math.round(a.x), Math.round(a.z), a.sp, +a.s.toFixed(2)]).sort((a, b) => a[1] - b[1]), parques: P.manzanas.filter(m => m.uso === 'parque' || m.uso === 'plaza').map(m => ({ p: m.uso === 'parque', P: m.P.map(q => q.map(Math.round)) })), volcan: VOLCAN,
};
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright'), nav = await chromium.launch(), pg = await nav.newPage(); pg.on('pageerror', e => console.error(e));
await pg.route('**/*', q => { const u = q.request().url(); return u.endsWith('/pix') ? q.fulfill({ body: pix, contentType: 'application/octet-stream' }) : q.fulfill({ body: '<!doctype html>', contentType: 'text/html' }); }); await pg.goto('http://mapa.local/');
const sale = await pg.evaluate(async D => {
  const c = document.createElement('canvas'); c.width = D.NX; c.height = D.NZ; const g = c.getContext('2d'), TINTA = '#1d1a2b', costa = new Path2D(D.costa); let s = 1; const az = () => (s = s * 16807 % 2147483647) / 2147483647;
  g.fillStyle = '#1f93ad'; g.fillRect(0, 0, D.NX, D.NZ); const mundo = () => { g.setTransform(D.K, 0, 0, D.K, -D.x0 * D.K, -D.z0 * D.K); }; mundo(); g.lineJoin = g.lineCap = 'round';
  for (const [w, col] of [[330, '#269fb6'], [190, '#36b3c0'], [84, '#66cfca']]) { g.strokeStyle = col; g.lineWidth = w; g.stroke(costa); }
  g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 6; for (let k = 0; k < 420; k++) { const x = D.x0 + az() * D.NX / D.K, z = D.z0 + az() * D.NZ / D.K, w = 14 + az() * 20; g.beginPath(); g.moveTo(x - w, z); g.quadraticCurveTo(x - w / 2, z - 12, x, z); g.quadraticCurveTo(x + w / 2, z - 12, x + w, z); g.stroke(); }
  g.save(); g.translate(0, 13); g.fillStyle = 'rgba(16,40,66,.42)'; g.fill(costa); g.restore(); g.strokeStyle = TINTA; g.lineWidth = 17; g.stroke(costa);
  const px = new ImageData(new Uint8ClampedArray(await (await fetch('/pix')).arrayBuffer()), D.NX, D.NZ), t = document.createElement('canvas'); t.width = D.NX; t.height = D.NZ; t.getContext('2d').putImageData(px, 0, 0); g.fillStyle = '#f0d690'; g.fill(costa); g.save(); g.clip(costa); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0); g.restore();
  // Cráter
  const V = D.volcan; for (const [R, col] of [[V.boca * 1.5, '#4a3f58'], [V.boca * 1.15, '#2b2338'], [V.boca * .85, '#f2502a'], [V.boca * .5, '#ffc23a']]) { g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.2832, q = R * (1 + .07 * Math.sin(a * 5) + .05 * Math.sin(a * 3 + 1)); g.lineTo(V.x + Math.cos(a) * q, V.z + Math.sin(a) * q * .82); } g.fillStyle = col; g.fill(); }
  const linea = (P, w, col) => { g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  for (const m of D.parques) { g.beginPath(); for (const p of m.P) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = m.p ? '#79b956' : '#f2dcae'; g.fill(); }
  const tamano = q => q.p ? 34 : q.a ? 32 : q.f ? 24 : q.w > 15 ? 19 : 13; for (const q of D.calles) if (!q.t) linea(q.P, tamano(q) + (q.f ? 14 : 7), TINTA); for (const q of D.calles) if (q.t) { g.setLineDash([20, 22]); linea(q.P, 11, '#7a4a2c'); g.setLineDash([]); }
  for (const q of D.calles) if (!q.t) linea(q.P, tamano(q), q.p ? '#6e6a7c' : q.a ? '#ffd35c' : '#fff3da'); for (const q of D.calles) if (q.a || q.p) { g.setLineDash([26, 26]); linea(q.P, 4, q.p ? '#fff' : '#c98a1e'); g.setLineDash([]); }
  // Árboles y casas, de lejos a cerca
  const HOJA = ['#3f8a45', '#4c9a4a', '#5fae4c', '#6bb552'], verde = D.parques.filter(m => m.p).flatMap(m => { const cx = m.P.reduce((a, p) => a + p[0], 0) / m.P.length, cz = m.P.reduce((a, p) => a + p[1], 0) / m.P.length; return m.P.filter((_, k) => k % 6 === 0).flatMap(p => [.35, .72].map(f => [cx + (p[0] - cx) * f, cz + (p[1] - cz) * f, 2 + (az() < .5 ? 1 : 0), .8 + az() * .4])); }), cosas = [...[...D.arboles, ...verde].map(a => [a[1], a, 0]), ...D.casas.map(b => [b[1] + b[5], b, 1])].sort((a, b) => a[0] - b[0]), MURO = [['#c8d2e6', '#aebcd8', '#d8cfe0', '#9fb0cc', '#e0dce8'], ['#d8a07a', '#c88a68', '#b8b0a8', '#e0b088', '#a8a4a8'], ['#ff9a7a', '#ffd070', '#8fd0c8', '#f2a0b8', '#f6e2b0'], ['#b89a8a', '#a08478', '#d0b090', '#c0705a', '#8a7a80'], ['#e8d0b0', '#d8b898', '#c8c0b0', '#e0a888', '#f0e0c0']];
  for (const [, q, casa] of cosas) {
    if (!casa) { const R = 9.5 * q[3] * (q[2] < 2 ? .9 : 1.1), y = q[1] - 6; g.fillStyle = 'rgba(20,24,44,.28)'; g.beginPath(); g.ellipse(q[0] + 4, q[1] + 2, R, R * .55, 0, 0, 7); g.fill(); g.beginPath(); if (q[2] < 2) { g.moveTo(q[0], y - R * 1.9); g.lineTo(q[0] + R, y + R * .7); g.lineTo(q[0] - R, y + R * .7); g.closePath(); } else g.arc(q[0], y, R, 0, 7); g.fillStyle = HOJA[q[2]]; g.strokeStyle = TINTA; g.lineWidth = 3; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,190,.28)'; g.beginPath(); g.arc(q[0] - R * .28, y - R * .22, R * .38, 0, 7); g.fill(); continue; }
    const [x, z, co, si, hx, hz, h, col, ba] = q, E = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * hx * co + b * hz * si, z - a * hx * si + b * hz * co]), cara = L => { g.beginPath(); for (const p of L) g.lineTo(p[0], p[1]); g.closePath(); }, color = MURO[Math.max(0, ba)][col];
    g.lineWidth = 3.4; g.strokeStyle = TINTA; for (let k = 0; k < 4; k++) { const a = E[k], b = E[(k + 1) % 4]; if (b[0] < a[0] ? true : false) { cara([a, b, [b[0], b[1] - h], [a[0], a[1] - h]]); g.stroke(); g.fillStyle = color; g.fill(); g.fillStyle = 'rgba(30,20,60,.42)'; g.fill(); } }
    cara(E.map(p => [p[0], p[1] - h])); g.stroke(); g.fillStyle = color; g.fill();
  }
  const b = await new Promise(si => c.toBlob(si, 'image/webp', .82)), u = new Uint8Array(await b.arrayBuffer()); let o = ''; for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(o);
}, datos); await nav.close(); const bin = Buffer.from(sale, 'base64'); writeFileSync(new URL('recursos/mapa.webp', raiz), bin); console.log('mapa', NX, NZ, bin.length);
