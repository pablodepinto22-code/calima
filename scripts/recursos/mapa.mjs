// Dibuja el mapa de la isla, como una foto desde el aire (recursos/mapa.webp) y reparte los territorios (js/territorios.js).
// Uso: node scripts/recursos/mapa.mjs      Necesita Playwright con Chromium, que solo pone el lienzo.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { crearCallejero } from '../../js/callejero.js';
import { VOLCAN } from '../../js/afueras.js';
import { mezclaDeSuelo } from '../../js/monte.js';
import { azar, ruido } from '../../js/ruido.js';
import { ZONAS_MAPA } from '../../js/conquista.js';

const raiz = new URL('../../', import.meta.url), P = crearCallejero(), W = P.mundo, K = .6, NX = Math.round((W.X1 - W.X0) * K), NZ = Math.round((W.Z1 - W.Z0) * K), tierra = (x, z) => P.en(x, z) !== 0;
// Centros de cada territorio: cada trozo de isla es del más cercano. El primero es donde va su chapa
const CENTROS = {
  cristal: [[-40, -240]], obsidiana: [[-20, 60]], nudo: [[-60, -610], [-460, -90], [240, -420], [160, 400]],
  muelle: [[660, 400]], naves: [[1080, 400]], playa: [[1500, 300], [1440, 640], [860, 20], [1240, -60]],
  mirador: [[-1130, -60]], flores: [[-1210, 170]], costa: [[-1700, -330], [-1720, 300], [-1100, -480], [-700, 260]],
  colada: [[230, -900]], cono: [[660, -900]], volcan: [[1270, -1560], [860, -1960], [1040, -1060], [860, -470]],
  campanario: [[-960, -1400]], lagar: [[-560, -1390]], cumbre: [[-980, -1900], [-1560, -1260], [-420, -2060], [-140, -1560], [-880, -960]],
  terminal: [[1900, -220]], plataforma: [[1800, -500]], aero: [[1480, -520], [1760, 160], [1900, -900]],
};
// Ciudad Circuito no es de nadie: tiene su contorno, pero no es un territorio
const ISLOTE = { x: 3240, z: -560 };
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
for (let i = 0; i < gx; i++) for (let j = 0; j < gz; j++) { const [x, z] = centro(i, j); if (!tierra(x, z)) continue; if (P.autodromo && x > P.autodromo.verja.x) { manda[i * gz + j] = 99; continue; } const dx = 60 * (ruido(x / 260, z / 260) - .5), dz = 60 * (ruido(x / 260 + 9, z / 260) - .5); let m = Infinity; ids.forEach((id, q) => { for (const c of CENTROS[id]) { const d = Math.hypot(x + dx - c[0], z + dz - c[1]); if (d < m) { m = d; manda[i * gz + j] = q; } } }); }
const aMundo = (i, j) => [W.X0 + i * G, W.Z0 + j * G], T = {}; ids.forEach((id, q) => { const L = contornos(gx, gz, (i, j) => i >= 0 && j >= 0 && i < gx && j < gz && manda[i * gz + j] === q, aMundo, 2).map(V => aligerar(V, 2.2)); let n = 0; for (const m of manda) if (m === q) n++; T[id] = { x: CENTROS[id][0][0], z: CENTROS[id][0][1], km2: +(n * G * G / 1e6).toFixed(2), d: trazo(L) }; });
const suyo = trazo(contornos(gx, gz, (i, j) => i >= 0 && j >= 0 && i < gx && j < gz && manda[i * gz + j] === 99, aMundo, 2).map(V => aligerar(V, 2.2)));
writeFileSync(new URL('js/territorios.js', raiz), `// Territorios de la conquista: dónde va su chapa y su contorno en metros. Lo escribe scripts/recursos/mapa.mjs\nexport const LAMINA = { x: ${W.X0}, z: ${W.Z0}, w: ${W.X1 - W.X0}, h: ${W.Z1 - W.Z0} };\n/** Ciudad Circuito, detrás de la verja */\nexport const ISLOTE = { x: ${ISLOTE.x}, z: ${ISLOTE.z}, d: '${suyo}' };\nexport const TERRITORIOS = {\n${ids.map(id => `  ${id}: { x: ${T[id].x}, z: ${T[id].z}, d: '${T[id].d}' },`).join('\n')}\n};\n`);
console.log(ids.map(id => `${id} ${T[id].km2}`).join(', '), 'km²');

// --- Terreno: el mismo suelo que se pisa en el juego, con sus campos de flores, visto desde el aire a media tarde ---------------
const N = NX * NZ, pix = Buffer.alloc(N * 4), agua = Buffer.alloc(N * 4), alt = new Float32Array(N), X = i => W.X0 + (i + .5) / K, ZZ = j => W.Z0 + (j + .5) / K, S = (a, b, t) => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); }, mez = (a, b, t) => a.map((o, i) => o + (b[i] - o) * t), srgb = v => 255 * (v <= .0031308 ? 12.92 * Math.max(0, v) : 1.055 * Math.min(1, v) ** (1 / 2.4) - .055);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) alt[j * NX + i] = P.altura(X(i), ZZ(j));
// Manchas sin esquinas: varias capas de ruido giradas
const suelto = (x, z, e) => (ruido((x * .8 + z * .6) / e, (z * .8 - x * .6) / e) + ruido((x * .28 - z * .96) / e / .53 + 7, (z * .28 + x * .96) / e / .53) * .5) / 1.5;
// Sombra de los montes: se barre en diagonal, desde donde viene el sol. Y los hondos, más oscuros que las lomas
const TAN = .62, SOL = [-.62, .54, -.57], tapa = new Float32Array(N), sombra = new Float32Array(N); for (let j = 1; j < NZ; j++) for (let i = 1; i < NX; i++) { const q = j * NX + i, a = q - NX - 1; tapa[q] = Math.max(alt[a], tapa[a]) - Math.SQRT2 / K * TAN; sombra[q] = S(.3, 5, tapa[q] - alt[q]); }
const media = R => { const I = new Float64Array((NX + 1) * (NZ + 1)), o = new Float32Array(N); for (let j = 0; j < NZ; j++) { let f = 0; for (let i = 0; i < NX; i++) { f += alt[j * NX + i]; I[(j + 1) * (NX + 1) + i + 1] = I[j * (NX + 1) + i + 1] + f; } } for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = Math.max(0, i - R), b = Math.min(NX, i + R + 1), c = Math.max(0, j - R), d = Math.min(NZ, j + R + 1); o[j * NX + i] = (I[d * (NX + 1) + b] - I[c * (NX + 1) + b] - I[d * (NX + 1) + a] + I[c * (NX + 1) + a]) / ((b - a) * (d - c)); } return o; }, cerca = media(9), hondo = media(44);
// La media de cada foto de suelo, con lo que le crece encima: hierba, monte, roca y grava
const MEDIA = [[.158, .176, .052], [.112, .122, .044], [.174, .118, .079], [.332, .306, .262]], HOJARASCA = [.040, .070, .020], ARENA = [.62, .50, .32], LOSA = [.150, .140, .128], W4 = [0, 0, 0, 0], C3 = [0, 0, 0];
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = X(i), z = ZZ(j), q = j * NX + i; if (!tierra(x, z)) continue; const h = alt[q], ciudad = P.enCiudad(x, z);
  const gx1 = (alt[q + (i < NX - 1 ? 1 : 0)] - alt[q - (i ? 1 : 0)]) * K / 2, gz1 = (alt[q + (j < NZ - 1 ? NX : 0)] - alt[q - (j ? NX : 0)]) * K / 2, luz = Math.max(0, -gx1 * SOL[0] + SOL[1] - gz1 * SOL[2]) / Math.hypot(gx1, gz1, 1) / SOL[1], f = suelto(x + 900, z, 26), g = suelto(x, z + 900, 6), n = suelto(x, z, 130); let c;
  if (ciudad) c = LOSA.map(v => v * (.86 + .28 * g));
  else {
    const lava = mezclaDeSuelo(x, h, z, Math.hypot(gx1, gz1), P.afueras.orilla(x, z), W4, C3); const t = W4[0] + W4[1] + W4[2] + W4[3] || 1; c = [0, 1, 2].map(k => MEDIA.reduce((a, m, o) => a + m[k] * W4[o], 0) / t * C3[k] * (.80 + .40 * (f * .6 + g * .4)));
    c = mez(c, c.map((v, k) => v * [1.32, 1.06, .74][k]), S(.52, .74, n)); // calvas más secas
    if (lava > 0) c = mez(c, mez([.022, .020, .021], [.074, .064, .060], S(.30, .72, n * .5 + f * .35 + g * .15)).map((v, k) => v * C3[k]), S(.15, .75, lava));
    const b = P.campos.bancal(x, z); if (b) c = mez(HOJARASCA, b.tono, .80 + .16 * g); else if (P.campos.ocupa(x, z)) c = HOJARASCA; else c = mez(c, ARENA, S(7.5, 3.2, h + 2.4 * (f - .5)));
  }
  const ao = Math.max(.52, Math.min(1.22, 1 - .075 * (cerca[q] - h) - .0085 * (hondo[q] - h))), s = luz * (1 - sombra[q]), o = [1.42, 1.28, 1.02], u = [.34, .42, .56];
  for (let e = 0; e < 3; e++) pix[q * 4 + e] = srgb(1.22 * c[e] * ao * (u[e] + o[e] * s)); pix[q * 4 + 3] = 255;
}
// Mar: turquesa en lo bajo, con manchas de fondo y rompiente, y azul hondo lejos. La distancia a tierra se barre en dos pasadas
const lejos = new Float32Array(N).fill(1e6); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (tierra(X(i), ZZ(j))) lejos[j * NX + i] = 0;
for (const v of [1, -1]) for (let j = v > 0 ? 1 : NZ - 2; j > 0 && j < NZ - 1; j += v) for (let i = v > 0 ? 1 : NX - 2; i > 0 && i < NX - 1; i += v) { const q = j * NX + i, a = 1 / K, b = Math.SQRT2 / K; lejos[q] = Math.min(lejos[q], lejos[q - v] + a, lejos[q - v * NX] + a, lejos[q - v * (NX + 1)] + b, lejos[q - v * (NX - 1)] + b); }
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = X(i), z = ZZ(j), q = j * NX + i, d = Math.min(lejos[q], 3000), n = suelto(x, z, 190), f = suelto(x + 300, z, 42), g = ruido((x + z * .35) / 15, (z - x * .35) / 4.5), bajo = Math.exp(-Math.max(0, d - 6) / (34 + 90 * n * n + 24 * f)); let c = mez([.0052, .030, .062], [.0085, .092, .128], Math.exp(-d / (150 + 190 * n)));
  c = mez(c, mez([.060, .330, .318], [.018, .150, .150], S(.50, .66, f) * .8), bajo * .92); c = c.map(v => v * (.90 + .20 * g)); c = mez(c, [.80, .86, .84], S(15 + 9 * (f - .5), 3, d) * (.35 + .65 * S(.35, .62, ruido(x / 9 + 40, z / 9))) * .9 + .30 * S(3.4, 0, Math.abs(d - 27 - 22 * (n - .4))) * S(.45, .7, ruido(x / 24, z / 24 + 8)));
  for (let e = 0; e < 3; e++) agua[q * 4 + e] = srgb(c[e]); agua[q * 4 + 3] = 255;
}
const ALTO = { torres: [34, 110], darsena: [12, 30], riscos: [9, 20], picon: [12, 34], brezal: [7, 14], hangares: [9, 26] }, r = azar(77), datos = {
  NX, NZ, K, x0: W.X0, z0: W.Z0, costa: trazo(contornos(gx * 2, gz * 2, (i, j) => i >= 0 && j >= 0 && tierra(W.X0 + (i + .5) * 8, W.Z0 + (j + .5) * 8), (i, j) => [W.X0 + i * 8, W.Z0 + j * 8], 2)),
  calles: P.calles.filter(c => !c.callejon && !c.tierra).map(c => ({ w: c.w, f: !!c.fuera, t: !!c.tierra, a: c.zona === 'autopista', c: c.zona === 'circuito' && !['dique', 'boxes'].includes(c.via), p: c.zona === 'aero' && c.w > 17, P: c.P.map(q => q.map(Math.round)) })),
  casas: P.edificios.map(b => { const [a, c] = ALTO[b.barrio] || [10, 24]; return [b.x, b.z, b.c, b.s, b.hx, b.hz, (b.fuera ? 8 + r() * 6 : a + (c - a) * r() ** 2) * .55, Math.floor(r() * 5), ['torres', 'darsena', 'riscos', 'picon', 'brezal'].indexOf(b.barrio)].map(v => +v.toFixed(2)); }).sort((a, b) => a[1] - b[1]),
  arboles: P.arboles.map(a => [Math.round(a.x), Math.round(a.z), a.flor ? 5 : a.sp, +a.s.toFixed(2)]).sort((a, b) => a[1] - b[1]), parques: P.manzanas.filter(m => m.uso === 'parque' || m.uso === 'plaza').map(m => ({ p: m.uso === 'parque', P: m.P.map(q => q.map(Math.round)) })), volcan: VOLCAN,
};
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright'), nav = await chromium.launch(), pg = await nav.newPage(); pg.on('pageerror', e => console.error(e));
await pg.route('**/*', q => { const u = q.request().url(); return u.endsWith('/pix') || u.endsWith('/mar') ? q.fulfill({ body: u.endsWith('/pix') ? pix : agua, contentType: 'application/octet-stream' }) : q.fulfill({ body: '<!doctype html>', contentType: 'text/html' }); }); await pg.goto('http://mapa.local/');
const sale = await pg.evaluate(async D => {
  const c = document.createElement('canvas'); c.width = D.NX; c.height = D.NZ; const g = c.getContext('2d'), TINTA = 'rgba(14,14,14,.55)', costa = new Path2D(D.costa); let s = 1; const az = () => (s = s * 16807 % 2147483647) / 2147483647;
  const mundo = () => { g.setTransform(D.K, 0, 0, D.K, -D.x0 * D.K, -D.z0 * D.K); }, foto = async de => { const t = document.createElement('canvas'); t.width = D.NX; t.height = D.NZ; t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(await (await fetch(de)).arrayBuffer()), D.NX, D.NZ), 0, 0); return t; };
  g.drawImage(await foto('/mar'), 0, 0); mundo(); g.lineJoin = g.lineCap = 'round'; g.save(); g.translate(5, 11); g.fillStyle = 'rgba(6,28,44,.45)'; g.fill(costa); g.restore(); g.strokeStyle = 'rgba(236,240,230,.55)'; g.lineWidth = 5; g.stroke(costa);
  const suelo = await foto('/pix'); g.fillStyle = '#c3ad82'; g.fill(costa); g.save(); g.clip(costa); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(suelo, 0, 0); g.restore();
  // Cráter
  const V = D.volcan; for (const [R, col] of [[V.boca, 'rgba(18,12,12,.55)'], [V.boca * .8, 'rgba(18,12,12,.6)'], [V.boca * .5, '#6a1c0c'], [V.boca * .34, '#d2521c'], [V.boca * .18, '#ffb050']]) { g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.2832, q = R * (1 + .07 * Math.sin(a * 5) + .05 * Math.sin(a * 3 + 1)); g.lineTo(V.x + Math.cos(a) * q, V.z + Math.sin(a) * q * .82); } g.fillStyle = col; g.fill(); }
  const linea = (P, w, col) => { g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  for (const m of D.parques) { g.beginPath(); for (const p of m.P) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = (m.p ? '#4c5e34' : '#8f8676'); g.fill(); }
  const tamano = q => q.p ? 34 : q.a ? 32 : q.f ? 24 : q.w > 15 ? 19 : 13; for (const q of D.calles) if (!q.t) linea(q.P, tamano(q) + (q.f ? 14 : 7), q.c ? '#e8e4da' : TINTA); for (const q of D.calles) if (q.t) { g.setLineDash([20, 22]); linea(q.P, 11, '#7a4a2c'); g.setLineDash([]); }
  for (const q of D.calles) if (!q.t) linea(q.P, tamano(q), q.c ? '#3a393b' : q.p ? '#55534f' : q.a ? '#c9a24c' : q.f ? '#b9b2a4' : '#a8a298'); for (const q of D.calles) if (q.a || q.p) { g.setLineDash([26, 26]); linea(q.P, 4, q.p ? '#e8e6e0' : '#6d5520'); g.setLineDash([]); }
  // Árboles y casas, de lejos a cerca
  const COPA = [['#22301a', '#3f5329'], ['#1e2c18', '#384c26'], ['#34481f', '#5f7a35'], ['#33441e', '#5a7032'], ['#3c4824', '#66733a'], ['#a86d80', '#eabccb']], verde = D.parques.filter(m => m.p).flatMap(m => { const cx = m.P.reduce((a, p) => a + p[0], 0) / m.P.length, cz = m.P.reduce((a, p) => a + p[1], 0) / m.P.length; return m.P.filter((_, k) => k % 5 === 0).flatMap(p => [.3, .55, .8].map(f => [cx + (p[0] - cx) * f, cz + (p[1] - cz) * f, 2 + (az() < .5 ? 1 : 0), .9 + az() * .5])); }), cosas = [...[...D.arboles, ...verde].map(a => [a[1], a, 0]), ...D.casas.map(b => [b[1] + b[5], b, 1])].sort((a, b) => a[0] - b[0]);
  // Paredes y cubiertas de cada barrio: Las Torres, Bajamar, Los Riscos, El Picón, El Brezal y los hangares
  const MURO = [['#8b939b', '#727b85', '#a2a6aa', '#5a636e', '#b3b5b6'], ['#7d8a8d', '#a5795a', '#97928b', '#5d7174', '#b09468'], ['#d9896a', '#e2b866', '#6f9da0', '#cfc6b6', '#b86f7e'], ['#6b6460', '#7d726c', '#a47358', '#8d857c', '#b08d62'], ['#c4bba8', '#b5aa97', '#8f8474', '#beb6a6', '#a3997f'], ['#a0a0a3', '#8f939b', '#aeaca6', '#7f8390', '#a398ab']], CUBIERTA = [['#8d9094', '#7b8086', '#a19f9a', '#6b7076'], ['#7f8789', '#8d7f74', '#6f7779', '#988f84'], ['#c9b9a2', '#b9a48c', '#d6cbb8', '#b4836a'], ['#5a5350', '#6d6560', '#7c6a5e', '#4c4744'], ['#a8573a', '#96492f', '#b5684a', '#8c4a34'], ['#9aa1a6', '#868d95', '#aeb2b3', '#7a828c']];
  for (const [, q, casa] of cosas) {
    if (!casa) { const R = 7.4 * q[3] * [1, .95, 1.12, 1.05, .52, 1.05][q[2]], [os, cl] = COPA[q[2]], X = q[0], Y = q[1] - 4 * q[3]; g.fillStyle = 'rgba(8,14,22,.36)'; g.beginPath(); g.ellipse(X + R * .75, Y + R * .85, R * 1.02, R * .86, 0, 0, 7); g.fill(); g.fillStyle = os; g.beginPath(); for (let k = 0, v = az() * 6; k < 3; k++, v += 2.1) { const e = R * .30; g.moveTo(X + Math.cos(v) * e + R * .74, Y + Math.sin(v) * e); g.arc(X + Math.cos(v) * e, Y + Math.sin(v) * e, R * .74, 0, 7); } g.fill(); g.fillStyle = cl; g.globalAlpha = .85; g.beginPath(); g.arc(X - R * .26, Y - R * .28, R * .46, 0, 7); g.fill(); g.globalAlpha = 1; continue; }
    const [x, z, co, si, hx, hz, h, col, ba] = q, B = ba < 0 ? 5 : ba, en = (a, b, y = 0) => [x + a * hx * co + b * hz * si, z - a * hx * si + b * hz * co - y], E = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => en(a, b)), cara = (L, c) => { g.beginPath(); for (const p of L) g.lineTo(p[0], p[1]); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }, color = MURO[B][col], techo = CUBIERTA[B][(col * 3 + Math.round(Math.abs(x))) % 4], arriba = (a, b, y = 0) => en(a, b, h + y);
    g.lineWidth = 1; g.strokeStyle = 'rgba(10,10,14,.5)'; g.fillStyle = 'rgba(8,12,22,.40)'; for (const f of [.5, 1]) { cara(E.map(p => [p[0] + h * .62 * f, p[1] + h * .42 * f])); g.fill(); } cara([E[0], E[1], [E[1][0] + h * .62, E[1][1] + h * .42], [E[2][0] + h * .62, E[2][1] + h * .42], [E[3][0] + h * .62, E[3][1] + h * .42], E[3]]);
    for (let k = 0; k < 4; k++) { const a = E[k], b = E[(k + 1) % 4]; if (b[0] < a[0]) { cara([a, b, [b[0], b[1] - h], [a[0], a[1] - h]], color); g.fillStyle = b[1] > a[1] ? 'rgba(14,14,40,.22)' : 'rgba(14,14,40,.50)'; g.fill(); if (h > 9) { g.strokeStyle = 'rgba(10,14,26,.34)'; for (let y = 4; y < h; y += 4.4) { g.beginPath(); g.moveTo(a[0], a[1] - y); g.lineTo(b[0], b[1] - y); g.stroke(); } } } }
    if (B === 4) { const l = hx > hz, al = Math.min(hx, hz) * .42, c0 = l ? [-1, 0] : [0, -1], c1 = l ? [1, 0] : [0, 1], lados = l ? [[[-1, -1], [1, -1]], [[-1, 1], [1, 1]]] : [[[-1, -1], [-1, 1]], [[1, -1], [1, 1]]]; lados.forEach(([a, b], k) => { cara([arriba(...a), arriba(...b), arriba(...c1, al), arriba(...c0, al)], techo); g.fillStyle = k ? 'rgba(20,8,20,.34)' : 'rgba(255,214,170,.16)'; g.fill(); }); g.strokeStyle = 'rgba(255,220,190,.35)'; g.beginPath(); g.moveTo(...arriba(...c0, al)); g.lineTo(...arriba(...c1, al)); g.stroke(); continue; }
    cara([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => arriba(...p)), color); g.strokeStyle = 'rgba(255,255,255,.30)'; g.stroke(); cara([[-.86, -.86], [.86, -.86], [.86, .86], [-.86, .86]].map(p => arriba(...p)), techo); g.fillStyle = 'rgba(10,10,20,.20)'; g.fill(); cara([[-.76, -.76], [.86, -.76], [.86, .86], [-.76, .86]].map(p => arriba(...p)), techo);
    if (B === 5 || B === 1 && col < 2) { g.strokeStyle = 'rgba(20,24,34,.30)'; g.lineWidth = 2; for (let k = -.6; k < .9; k += .4) { g.beginPath(); g.moveTo(...arriba(k, -.84)); g.lineTo(...arriba(k, .84)); g.stroke(); } } else for (let k = 0; k < 2 + col % 2; k++) { const u = -.5 + az(), v = -.5 + az(), e = .16 + az() * .14; cara([[u - e, v - e], [u + e, v - e], [u + e, v + e], [u - e, v + e]].map(p => { const w = arriba(...p); return [w[0] + 2, w[1] + 2]; }), 'rgba(10,12,22,.35)'); cara([[u - e, v - e], [u + e, v - e], [u + e, v + e], [u - e, v + e]].map(p => arriba(...p, 1.5)), k % 2 ? '#c9ccce' : color); }
  }
  const b = await new Promise(si => c.toBlob(si, 'image/webp', .82)), u = new Uint8Array(await b.arrayBuffer()); let o = ''; for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(o);
}, datos); await nav.close(); const bin = Buffer.from(sale, 'base64'); writeFileSync(new URL('recursos/mapa.webp', raiz), bin); console.log('mapa', NX, NZ, bin.length);
