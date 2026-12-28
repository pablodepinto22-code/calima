// El GPS: el mapa de toda la isla con sus territorios y la ficha de cada prueba. Desde aquí solo se pone rumbo; a los sitios se va conduciendo.
import { ATAJOS, CUANTOS, lineaDe, TROFEO } from './atajos.js';
import { VOLCAN } from './afueras.js';
import { crearCallejero } from './callejero.js';
import { DIBUJO } from './estilo.js';
import { guiando, PRIMERA } from './primeros.js';
import { bosquejo } from './trazado.js';
import { premio } from './economia.js';
import { LAMINA, TERRITORIOS } from './territorios.js';
import { ALIADOS, BANDAS, CALDERA, campeon, dueloListo, dueno, ganadas, medalla, PIDE, polvoListo, porGanar, prueba, PRUEBAS, repetida, retoDe, terminada, vencidos, zonaDe, ZONAS_MAPA, zonasDe } from './conquista.js';
import { COCHES } from './fisica.js';
import { MODOS } from './carrera.js';
import { ruta } from './rutas.js';
import { miles, tiempo } from './marcador.js';
import { iconoDe, svg as icono } from './iconos.js';

const TUYO = '#3fe6d2', nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
const pistas = {};
const rutaDe = id => ruta(id).nombre;
// Dibujo de una ruta y sitio donde se sale. En las pruebas que solo corren el final, el principio no se pinta
const pista = (id, desde = 0) => pistas[id + desde] ||= (() => { const t = bosquejo(id), k0 = Math.round(((desde || 0) * t.largo + 60) / t.paso) % t.n, n = desde ? t.n - k0 + Math.round(60 / t.paso) : t.n, m = Math.round(60 / t.paso); let d = '', x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let q = 0; q < n; q += 5) { const i = (k0 + q) % t.n; d += `${q ? 'L' : 'M'}${t.x[i].toFixed(0)} ${t.z[i].toFixed(0)}`; x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); z0 = Math.min(z0, t.z[i]); z1 = Math.max(z1, t.z[i]); } return { d: d + (desde ? '' : 'Z'), x: t.x[k0], z: t.z[k0], mx: t.x[m], mz: t.z[m], corta: !!desde, km: (t.largo * (1 - (desde || 0)) / 1000).toFixed(1).replace('.', ','), caja: [x0, z0, x1, z1] }; })();
const colorDe = d => d === 'tu' ? TUYO : BANDAS[d].color, HORA = { noche: 'De noche', lluvia: 'Con lluvia', tarde: 'De día', ocaso: 'Al atardecer', bruma: 'Con niebla', calima: 'Con calima' };
const vueltasDe = P => P.vueltas === 1 ? 'Una vuelta' : `${P.vueltas} vueltas`, METAL = ['', 'oro', 'plata', 'bronce'];
function como(P) { // cómo se gana, en una frase
  const n = P.elenco.length; return { circuito: `${vueltasDe(P)} contra ${n} rivales. Queda primero.`, travesia: `De un punto a otro contra ${n} rivales. Queda primero.`, eliminacion: 'Cada pocos segundos cae quien va en cola. Aguanta hasta el final.', radares: 'Suma más velocidad que nadie al pasar por los radares.', puertas: 'Pasa por todas las puertas antes de que se acabe el tiempo.', crono: 'Una vuelta contra el reloj. Vale con la plata.', tropel: `Una vuelta con la banda entera: ${n} rivales. Queda primero.`, caza: `${P.elenco[0]?.nombre} sale con 150 m de ventaja. Adelanta y saca unos metros antes de la meta.` }[P.modo];
}

// La Caldera es la cima del volcán: se pinta encima del mapa y se abre al rendir a las seis bandas
const CIMA = (() => { const { x, z } = VOLCAN, n = 26; let d = ''; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, r = 300 + 46 * Math.sin(a * 3 + 1) + 30 * Math.sin(a * 7) + (k % 2 ? 26 : 0); d += `${k ? 'L' : 'M'}${(x + Math.cos(a) * r * 1.25).toFixed(0)} ${(z + Math.sin(a) * r).toFixed(0)}`; } return { x, z, d: d + 'Z' }; })();
// Un solo mapa para toda la isla: se acerca con la rueda o pellizcando y se mueve arrastrando.
// Se pinta en un lienzo del tamaño del hueco y solo lo que se ve: ampliar no gasta más memoria, así que la gráfica del móvil nunca lo tira
const MAR = DIBUJO ? '#1f93ad' : '#0b2433', TINTA = '#1d1a2b', camino = new Map(), trazo = d => { let q = camino.get(d); if (!q) camino.set(d, q = new Path2D(d)); return q; };
function crearLamina(raiz, { alTocar }) {
  const L = LAMINA, marco = nodo('div', undefined, 'isla'), lienzo = nodo('canvas'), chapas = nodo('div', undefined, 'chapas'), mandos = nodo('div', undefined, 'zoom'), g = lienzo.getContext('2d', { alpha: false }), fondo = new Image(), laminas = [];
  // El dibujo de la isla y dos copias más pequeñas: de lejos se usa la que toca, que sale más limpia y cuesta menos
  fondo.onload = () => { laminas.push(fondo); for (let q = 0; q < 2; q++) { const de = laminas[q], c = nodo('canvas'); c.width = Math.round((de.naturalWidth || de.width) / 2); c.height = Math.round((de.naturalHeight || de.height) / 2); const h = c.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(de, 0, 0, c.width, c.height); laminas.push(c); } pintar(); };
  if (globalThis.calimaRecurso) globalThis.calimaRecurso('mapa.webp').blob().then(b => { fondo.src = URL.createObjectURL(b); }); else fondo.src = 'recursos/mapa.webp';
  marco.append(lienzo, chapas, mandos); raiz.append(marco);
  let k = 0, x = 0, z = 0, marcas = [], dibujo = { tierras: [] }, meta = null, cuadro = 0, reloj = 0, anchoV = 0, altoV = 0; const LADOS = [[0, 0], [2.1, 0], [-2.1, 0], [0, -2.1], [0, 2.1], [2.1, -2.1], [-2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]], HUECOS = [[0, 0], [0, 26], [0, -26], [.6, 14], [-.6, 14], [.6, -18], [-.6, -18], [0, 46], [0, -46], [1, 0], [-1, 0]], LEJOS = [...LADOS, ...[3.4, 4.6, 6].flatMap(r => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .7854) * r, Math.sin(i * .7854) * r]))] /* el taller se ve siempre, aunque haya que apartarlo más */, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, minimo = () => Math.min(anchoV / (L.w - 260), altoV / (L.h - 260)), MAX = 1.2;
  const cabe = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)), pisa = (o, c) => o[0] < c[2] && o[2] > c[0] && o[1] < c[3] && o[3] > c[1];
  function pintarLienzo() {
    const D = Math.min(2, globalThis.devicePixelRatio || 1), W = Math.round(anchoV * D), A = Math.round(altoV * D); if (lienzo.width !== W || lienzo.height !== A) { lienzo.width = W; lienzo.height = A; } const e = k * D, u = 1 / k, cerca = k > .30;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = MAR; g.fillRect(0, 0, W, A); const x0 = Math.max(L.x, x - W / 2 / e), z0 = Math.max(L.z, z - A / 2 / e), x1 = Math.min(L.x + L.w, x + W / 2 / e), z1 = Math.min(L.z + L.h, z + A / 2 / e);
    g.setTransform(e, 0, 0, e, W / 2 - x * e, A / 2 - z * e); g.imageSmoothingQuality = 'high'; g.lineJoin = 'round'; g.lineCap = 'butt';
    if (laminas.length) { let q = 0; while (q < laminas.length - 1 && (laminas[q + 1].width) / L.w >= e * .8) q++; const im = laminas[q], n = (im.naturalWidth || im.width) / L.w, m = (im.naturalHeight || im.height) / L.h; if (x1 > x0 && z1 > z0) g.drawImage(im, (x0 - L.x) * n, (z0 - L.z) * m, (x1 - x0) * n, (z1 - z0) * m, x0, z0, x1 - x0, z1 - z0); }
    const tierra = T => { const p = trazo(T.d); if (!laminas.length) { g.fillStyle = '#8fae62'; g.fill(p); } g.globalAlpha = T.urge ? .5 : T.puesta ? cerca ? .04 : .12 : cerca ? .16 : .30; g.fillStyle = T.urge ? '#ff4a5f' : T.color; g.fill(p); g.globalAlpha = 1; };
    for (const T of dibujo.tierras) tierra(T); for (const T of [...dibujo.tierras].sort((a, b) => !!a.puesta - !!b.puesta)) { g.setLineDash(T.cerrada ? [10 * u, 7 * u] : []); if (T.puesta) { g.strokeStyle = TINTA; g.lineWidth = 9 * u; g.stroke(trazo(T.d)); } g.strokeStyle = T.puesta ? '#fff' : TINTA; g.lineWidth = (T.puesta ? 5 : 2.5) * u; g.stroke(trazo(T.d)); } g.setLineDash([]);
    if (dibujo.atajos) { g.lineCap = 'round'; const w = Math.max(5 * u, 7); for (const d of dibujo.atajos) { const p = trazo(d); g.setLineDash([]); g.strokeStyle = TINTA; g.lineWidth = w * 1.7; g.stroke(p); g.setLineDash([.1, w * 1.6]); g.strokeStyle = '#ffc21a'; g.lineWidth = w; g.stroke(p); } g.setLineDash([]); }
    if (dibujo.pista) { const p = trazo(dibujo.pista.d); g.lineCap = 'round'; for (const [c, w] of [[TINTA, 14], ['#fff', 11], ['#ff5a2e', 6]]) { g.strokeStyle = c; g.lineWidth = w * u; g.stroke(p); } g.beginPath(); g.arc(dibujo.pista.mx, dibujo.pista.mz, 8 * u, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 4 * u; g.stroke(); }
    if (dibujo.rumbo) { const [a, b, c, d] = dibujo.rumbo; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); for (const [q, w] of [['#fff', 7], [TINTA, 4]]) { g.setLineDash([12 * u, 9 * u]); g.strokeStyle = q; g.lineWidth = w * u; g.stroke(); } g.setLineDash([]); }
  }
  function pintar() {
    if (!anchoV || !altoV) return; if (!Number.isFinite(k + x + z)) { k = 0; x = L.x + L.w / 2; z = L.z + L.h / 2; meta = null; }
    k = Math.min(MAX, Math.max(minimo(), k)); const mx = anchoV / 2 / k, mz = altoV / 2 / k; x = cabe(x, L.x + mx, L.x + L.w - mx); z = cabe(z, L.z + mz, L.z + L.h - mz); pintarLienzo(); marco.classList.toggle('cerca', k > .30);
    // Quien pisa a otro se aparta: mandan las salidas, luego el territorio elegido, las tiendas y los rótulos. Las tiendas que no caben se juntan en la primera, que dice cuántas son
    const ocupa = [], tiendas = [], R = k > .30 ? 20 : 15; for (const m of marcas) {
      const a = (m.x - x) * k + anchoV / 2, b = (m.z - z) * k + altoV / 2; m.n.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px)`; if (m.s) { ocupa.push([a - 22, b - 22, a + 22, b + 22]); continue; }
      if (m.t) { const caja = (u, v) => [u - R, v - R, u + R, v + R]; if (m.fijo) { ocupa.push(m.yo ? [a - 21, b - 21, a + 21, b + 44] : caja(a, b)); continue; } m.junta = 0; let c = null; if (!tiendas.some(t => pisa(t.c, caja(a, b)))) for (const [px, pz] of m.taller ? LEJOS : LADOS) { const q = caja(a + px * R, b + pz * R); if (!ocupa.some(o => pisa(o, q))) { c = q; break; } } m.n.style.visibility = c ? '' : 'hidden'; if (!c) { let o = null, d = 1e9; for (const t of tiendas) { const e = Math.hypot(t.c[0] + R - a, t.c[1] + R - b); if (e < d) { d = e; o = t; } } if (o) o.m.junta++; continue; } m.n.style.transform = `translate(${(c[0] + R).toFixed(1)}px, ${(c[1] + R).toFixed(1)}px)`; tiendas.push({ m, c }); ocupa.push(c); continue; }
      m.w ||= (m.n.firstChild.offsetWidth || 90) / 2 + 3; let c, choca = true; for (const [px, pz] of HUECOS) { const u = a + px * m.w, v = b + pz; c = [u - m.w, v - 21, u + m.w, v + 17]; choca = c[0] < 2 || c[2] > anchoV - 2 || c[1] < 2 || c[3] > altoV - 2 || ocupa.some(o => pisa(o, c)); if (!choca) { m.n.style.transform = `translate(${u.toFixed(1)}px, ${v.toFixed(1)}px)`; break; } } m.n.classList.toggle('mini', choca); ocupa.push(choca ? [a - 13, b - 13, a + 13, b + 13] : c);
    }
    for (const { m } of tiendas) { m.n.dataset.mas = m.junta ? '+' + m.junta : ''; m.n.classList.toggle('junta', m.junta > 0); }
  }
  const medir = () => { const a = marco.clientWidth, b = marco.clientHeight; if (!a || !b) return false; const nuevo = a !== anchoV || b !== altoV; anchoV = a; altoV = b; return nuevo; };
  function mover(ya) { cuadro = 0; if (!meta) return; const f = 1 - Math.exp(-Math.min(.25, Math.max(.008, (ya - reloj) / 1000)) * 13); reloj = ya; k += (meta.k - k) * f; x += (meta.x - x) * f; z += (meta.z - z) * f; if (Math.abs(meta.k - k) < .002 && Math.hypot(meta.x - x, meta.z - z) < 4) { ({ k, x, z } = meta); meta = null; } pintar(); if (meta) cuadro = requestAnimationFrame(mover); }
  // Los dedos avisan más veces de las que se dibuja: se pinta una vez por imagen
  let espera = 0; const luego = () => { espera ||= requestAnimationFrame(() => { espera = 0; pintar(); }); };
  function ir(nx, nz, nk, ya = false) { medir(); nk = Math.min(MAX, Math.max(minimo(), nk)); if (ya || calma || !k) { x = nx; z = nz; k = nk; meta = null; return pintar(); } meta = { x: nx, z: nz, k: nk }; if (!cuadro) { reloj = performance.now(); cuadro = requestAnimationFrame(mover); } }
  const encuadrar = ([x0, z0, x1, z1], ya) => { medir(); ir((x0 + x1) / 2, (z0 + z1) / 2, Math.min(anchoV / (x1 - x0 + 260), altoV / (z1 - z0 + 260), .8), ya); }, todo = ya => ir(L.x + L.w / 2, L.z + L.h / 2, 0, ya);
  const acercar = (f, px = anchoV / 2, pz = altoV / 2) => { meta = null; if (!(f > 0) || !k) return; const a = x + (px - anchoV / 2) / k, b = z + (pz - altoV / 2) / k; k = Math.min(MAX, Math.max(minimo(), k * f)); x = a - (px - anchoV / 2) / k; z = b - (pz - altoV / 2) / k; luego(); };
  marco.addEventListener('wheel', e => { e.preventDefault(); const r = marco.getBoundingClientRect(); acercar(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  // Arrastrar y pellizcar. Un toque sin mover elige; si se ha movido, no
  const dedos = new Map(); let movido = 0;
  marco.addEventListener('pointerdown', e => { if (e.target.closest('.zoom')) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) movido = 0; meta = null; });
  addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d || !k) return; const o = [...dedos].find(([id]) => id !== e.pointerId)?.[1], dx = e.clientX - d[0], dy = e.clientY - d[1]; movido += Math.hypot(dx, dy); if (o) { const r = marco.getBoundingClientRect(), a = Math.hypot(d[0] - o[0], d[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) acercar(b / a, (o[0] + e.clientX) / 2 - r.left, (o[1] + e.clientY) / 2 - r.top); x -= dx / 2 / k; z -= dy / 2 / k; } else { x -= dx / k; z -= dy / k; } d[0] = e.clientX; d[1] = e.clientY; luego(); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => dedos.delete(e.pointerId)); marco.addEventListener('click', e => { if (movido > 9) { e.stopPropagation(); e.preventDefault(); } }, true);
  lienzo.addEventListener('click', e => { const r = lienzo.getBoundingClientRect(), a = x + (e.clientX - r.left - anchoV / 2) / k, b = z + (e.clientY - r.top - altoV / 2) / k; g.setTransform(1, 0, 0, 1, 0, 0); const T = [...dibujo.tierras].reverse().find(q => g.isPointInPath(trazo(q.d), a, b)); if (T) alTocar(T.id); });
  lienzo.addEventListener('contextrestored', pintar);
  for (const [t, n, f] of [['+', 'Acercar', () => acercar(1.5)], ['−', 'Alejar', () => acercar(1 / 1.5)]]) { const b = nodo('button', t); b.type = 'button'; b.setAttribute('aria-label', n); b.onclick = f; mandos.append(b); }
  new ResizeObserver(() => { if (medir()) { if (api.alCaber) { const f = api.alCaber; api.alCaber = null; f(); } else pintar(); } }).observe(marco);
  const api = { marco, encuadrar, todo, alCaber: null, visible: () => { medir(); return anchoV > 0; }, /** Acercarse a un punto */ aqui: m => ir(m.x, m.z, Math.min(MAX, Math.max(k * 2.2, .34))), poner(l, d) { dibujo = d; const van = m => m.fijo ? 5 : m.s ? 4 : m.puesta ? 3 : m.t ? 2 : 1; marcas = l.sort((a, b) => van(b) - van(a)); chapas.replaceChildren(...l.map(m => m.n)); if (k) pintar(); } }; return api;
}

const plano = () => crearCallejero(), sendaDe = id => hilos[id] ||= lineaDe(plano(), id).map(([x, z], k) => `${k ? 'L' : 'M'}${x.toFixed(0)} ${z.toFixed(0)}`).join(''), hilos = {};
export function crearMapaIsla(raiz, { alIr }) {
  let aqui = null, tiendas = [], destino = null, e = null, sel = null, visto = null; const lam = crearLamina(raiz, { alTocar: z => { if (z === 'caldera') { if (terminada(e)) subir(); } else entrar(z); } }), lado = nodo('div', undefined, 'ficha'); raiz.append(lado);
  const esZona = s => !!ZONAS_MAPA[s], enCaldera = () => sel === 'vuelta' || !!sel?.startsWith('final.'), jefeDe = () => /^(cara|duelo):/.test(sel || '') ? sel.split(':')[1] : null, zonaSel = () => !sel || enCaldera() || jefeDe() ? null : zonaDe(sel), elegir = s => { sel = s; pintar(); };
  // Cada territorio recuerda por qué prueba vas
  const entrar = z => elegir(e.pulso?.zona === z ? z + '.d' : porGanar(e, z));
  const subir = () => elegir(CALDERA.pruebas.find(q => !e.hechas[q.id])?.id || 'vuelta');
  function pintarMapa() {
    const z0 = zonaSel(), P = sel && prueba(e, sel), R = P && pista(P.circuito, P.desde || 0);
    const dibujo = { tierras: [...Object.entries(TERRITORIOS).map(([z, T]) => ({ id: z, d: T.d, color: colorDe(dueno(e, z)), puesta: z === z0, urge: e.pulso?.zona === z })), { id: 'caldera', d: CIMA.d, color: campeon(e) ? TUYO : CALDERA.color, puesta: enCaldera(), cerrada: !terminada(e) }], atajos: e.atajos.map(sendaDe), pista: R || null, rumbo: destino && aqui ? [aqui.x, aqui.z, destino.x, destino.z] : null };
    const L = []; for (const [z, Z] of Object.entries(ZONAS_MAPA)) {
      const T = TERRITORIOS[z], d = dueno(e, z), n = ganadas(e, z), b = nodo('button', undefined, `chapa${z === z0 ? ' puesta' : ''}${e.pulso?.zona === z ? ' pulso' : ''}`); b.type = 'button'; b.style.setProperty('--c', colorDe(d)); { const r = nodo('b', Z.nombre); r.insertAdjacentHTML('afterbegin', icono(d)); b.append(r); } const p = nodo('span'); for (let q = 0; q < PIDE; q++) p.append(nodo('i', undefined, q < n ? 'si' : '')); b.append(p); b.setAttribute('aria-label', `${Z.nombre}, ${d === 'tu' ? 'tuyo' : 'de ' + BANDAS[d].nombre}, ${n} de ${PIDE} pruebas ganadas`); b.setAttribute('aria-pressed', z === z0); b.onclick = () => entrar(z); L.push({ n: b, x: T.x, z: T.z, puesta: z === z0 });
      if (z !== z0) continue; const suyas = Z.pruebas.map(q => ({ ...q })); if (e.pulso?.zona === z) suyas.push({ ...prueba(e, z), modo: 'circuito', pulso: true }); suyas.forEach(q => { const S = pista(q.circuito, q.desde || 0), a = nodo('button', undefined, `cita${q.id === P?.id ? ' puesta' : ''}${e.hechas[q.id] ? ' hecha' : ''}${q.pulso ? ' pulso' : ''}`); a.type = 'button'; a.style.setProperty('--c', q.pulso ? '#ff4a5f' : e.hechas[q.id] ? TUYO : BANDAS[Z.banda].color); a.innerHTML = icono(q.pulso ? 'defensa' : q.modo); a.setAttribute('aria-label', `${MODOS[q.modo].nombre}: ${q.nombre}`); a.setAttribute('aria-pressed', q.id === P?.id); a.onclick = () => elegir(q.id); const cerca = L.filter(m => m.s && Math.hypot(m.x - S.x, m.z - S.z) < 70).length; L.push({ n: a, s: true, x: S.x + cerca * 62, z: S.z - cerca * 40 }); });
    }
    { const abierta = terminada(e), b = nodo('button', undefined, `chapa cima${enCaldera() ? ' puesta' : ''}${abierta ? '' : ' cerrada'}`), p = nodo('span'); b.type = 'button'; b.style.setProperty('--c', campeon(e) ? TUYO : CALDERA.color); { const r = nodo('b', CALDERA.nombre); r.insertAdjacentHTML('afterbegin', icono('final')); b.append(r); } if (abierta) for (const q of CALDERA.pruebas) p.append(nodo('i', undefined, e.hechas[q.id] ? 'si' : '')); else p.append(nodo('em', 'Cerrada')); b.append(p); b.setAttribute('aria-label', abierta ? `${CALDERA.nombre}, ${vencidos(e)} de 6 jefes vencidos` : `${CALDERA.nombre}, cerrada hasta que se rindan las seis bandas`); b.disabled = !abierta; b.onclick = subir; L.push({ n: b, x: CIMA.x, z: CIMA.z, puesta: enCaldera() || abierta }); }
    if (enCaldera()) for (const q of [...CALDERA.pruebas, ...(polvoListo(e) ? [{ id: 'vuelta', circuito: 'anillo', modo: 'circuito', nombre: 'La Vuelta de Calima' }] : [])]) { const S = pista(q.circuito, q.desde || 0), a = nodo('button', undefined, `cita${q.id === sel ? ' puesta' : ''}${e.hechas[q.id] ? ' hecha' : ''}`); a.type = 'button'; a.style.setProperty('--c', e.hechas[q.id] ? TUYO : q.banda ? BANDAS[q.banda].color : CALDERA.color); a.innerHTML = icono(q.modo); a.setAttribute('aria-label', q.nombre); a.setAttribute('aria-pressed', q.id === sel); a.onclick = () => elegir(q.id); const cerca = L.filter(m => m.s && Math.hypot(m.x - S.x, m.z - S.z) < 70).length; L.push({ n: a, s: true, x: S.x + cerca * 62, z: S.z - cerca * 40 }); }
    for (const s of [...tiendas].sort((a, b) => (b.tienda === 'taller') - (a.tienda === 'taller') || (a.tienda === 'gasolina') - (b.tienda === 'gasolina'))) { const a = nodo('button', undefined, 'puesto-t'), m = { n: a, t: true, taller: s.tienda === 'taller', x: s.x, z: s.z }; a.type = 'button'; a.style.setProperty('--c', s.color); a.title = s.nombre; a.setAttribute('aria-label', `Ir a ${s.nombre}`); a.innerHTML = icono(s.tienda); a.onclick = () => m.junta ? lam.aqui(m) : alIr(s.id); L.push(m); }
    if (destino) { const n = nodo('i', undefined, 'bandera'); n.style.setProperty('--c', destino.color || '#ffc21a'); n.innerHTML = icono(iconoDe(destino)); L.push({ n, t: true, fijo: true, x: destino.x, z: destino.z }); }
    if (aqui) { const a = nodo('i', undefined, 'aqui'); a.style.setProperty('--g', `${(180 - aqui.rumbo * 180 / Math.PI).toFixed(0)}deg`); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 19-8-5-8 5z"/></svg><b>Tú</b>'; L.push({ n: a, t: true, fijo: true, yo: true, x: aqui.x, z: aqui.z }); }
    lam.poner(L, dibujo);
    if (!sel) { if (visto !== 'isla') { const ya = visto === null; visto = 'isla'; if (lam.visible()) lam.todo(ya); else lam.alCaber = () => lam.todo(true); } } else if (visto !== sel) { const caja = R.caja, T = z0 && TERRITORIOS[z0], ver = ya => lam.encuadrar(T ? [Math.min(caja[0], T.x), Math.min(caja[1], T.z), Math.max(caja[2], T.x), Math.max(caja[3], T.z)] : caja, ya), primera = visto === null; visto = sel; if (lam.visible()) ver(primera); else lam.alCaber = () => ver(true); }
  }
  // Sin nada elegido: cómo va el reparto de la isla
  function pintarResumen() {
    const mias = Object.keys(ZONAS_MAPA).filter(z => dueno(e, z) === 'tu').length, todas = Object.keys(ZONAS_MAPA).length, cab = nodo('div', undefined, 'cab'), av = nodo('div', undefined, 'reparto'); lado.replaceChildren(); lado.style.setProperty('--c', TUYO); cab.append(nodo('p', 'Quién manda en Calima', 'sobre'), nodo('h2', `${mias} de ${todas} territorios`)); lado.append(cab);
    const cuantos = {}; for (const z in ZONAS_MAPA) { const d = dueno(e, z); cuantos[d] = (cuantos[d] || 0) + 1; } for (const [d, n] of Object.entries(cuantos).sort((a, b) => (b[0] === 'tu') - (a[0] === 'tu'))) { const u = nodo('i'); u.style.background = colorDe(d); u.style.flexGrow = n; av.append(u); } lado.append(av, nodo('p', guiando(e) ? `Primero, ${BANDAS[PRIMERA].nombre}. Las demás bandas se abren cuando se rinda ${BANDAS[PRIMERA].jefe}.` : 'Toca un territorio para ver sus pruebas, o una banda para ir a por ella.', 'como'));
    if (e.pulso) { const b = nodo('button', `Defender ${ZONAS_MAPA[e.pulso.zona].nombre}`, 'correr alarma'); b.type = 'button'; b.onclick = () => entrar(e.pulso.zona); lado.append(b); }
    lado.append(bandas(), atajos()); if (terminada(e)) { const v = nodo('button', CALDERA.nombre, 'ir vuelta'); v.type = 'button'; v.onclick = subir; lado.append(v); }
    const ir = nodo('button', 'Lo siguiente de la historia', 'correr'); ir.type = 'button'; ir.onclick = () => elegir(sugerir()); lado.append(ir);
  }
  // Atajos: cuántos llevas, en qué ciudad te faltan y qué hay al final
  function atajos() {
    const n = e.atajos.length, c = nodo('div', undefined, 'atajos'), b = nodo('b', `Atajos: ${n} de ${CUANTOS}`), av = nodo('span', undefined, 'barra'), i = nodo('i'); i.style.width = `${n / CUANTOS * 100}%`; av.append(i); b.insertAdjacentHTML('afterbegin', icono('atajo')); c.append(b, av);
    const por = {}; for (const id in ATAJOS) { const q = por[ATAJOS[id].donde] ||= [0, 0]; q[1]++; if (e.atajos.includes(id)) q[0]++; }
    if (n < CUANTOS) { const l = nodo('ul'); for (const [d, [a, t]] of Object.entries(por)) { const li = nodo('li', undefined, a === t ? 'si' : ''); li.append(nodo('span', d), nodo('em', `${a}/${t}`)); l.append(li); } c.append(l); }
    c.append(nodo('p', n === CUANTOS ? `${TROFEO.logro}: el ${TROFEO.nombre} es tuyo.` : n ? `Los que has cogido salen con puntos. Encuéntralos todos y te llevas un coche que no se vende.` : 'Aún no has cogido ninguno. Cuando pases por uno, quedará marcado aquí.')); return c;
  }
  // Bandas: cuántos territorios les has quitado y si su jefe ya acepta el duelo. Tocar una lleva a su primer territorio pendiente
  function bandas() { const jefe = jefeDe(), bs = nodo('div', undefined, 'bandas'); for (const [b, D] of Object.entries(BANDAS)) { const m = zonasDe(b).filter(q => dueno(e, q) === 'tu').length, listo = dueloListo(e, b), x = nodo('button', undefined, `banda${listo ? ' lista' : ''}${jefe === b ? ' puesta' : ''}`); x.type = 'button'; x.style.setProperty('--c', e.rendidas.includes(b) ? TUYO : D.color); x.insertAdjacentHTML('afterbegin', icono(b)); x.append(nodo('b', D.nombre), nodo('span', e.rendidas.includes(b) ? 'Rendida' : listo ? `Retar a ${D.jefe}` : `${m} de 3 territorios`)); x.onclick = () => listo ? elegir(retoDe(e, b)) : entrar(zonasDe(b).find(q => dueno(e, q) !== 'tu') || zonasDe(b)[0]); bs.append(x); } return bs; }
  function pintarFicha() {
    if (!sel) return pintarResumen();
    const final = sel === 'vuelta', arriba = enCaldera(), jefe = jefeDe(), duelo = arriba || !!jefe, P = prueba(e, sel), B = BANDAS[P.banda], z = P.zona, Z = z && ZONAS_MAPA[z], mia = !duelo && dueno(e, z) === 'tu', n = z ? ganadas(e, z) : 0; lado.replaceChildren(); lado.style.setProperty('--c', arriba ? campeon(e) ? TUYO : CALDERA.color : mia ? TUYO : B.color);
    const cab = nodo('div', undefined, 'cab'); cab.append(nodo('p', arriba ? campeon(e) ? 'La isla entera es tuya' : `La zona final: ${vencidos(e)} de 6 jefes vencidos` : duelo ? `${B.nombre} se ${B.plural ? 'juegan' : 'juega'} su trozo` : mia ? e.pulso?.zona === z ? `${B.nombre} ${B.plural ? 'quieren' : 'quiere'} recuperarlo` : `Tuyo. Antes, de ${B.nombre}` : `Territorio de ${B.nombre}`, 'sobre'), nodo('h2', Z ? Z.nombre : arriba ? CALDERA.nombre : `Contra ${B.jefe}`)); const atras = nodo('button', '‹ Toda la isla', 'atras'); atras.type = 'button'; atras.onclick = () => elegir(null); lado.append(atras, cab);
    const apunta = (l, q, id, nombre, sub, clase, cerrada) => { const b = nodo('button', undefined, 'prueba ' + clase); b.type = 'button'; b.disabled = !!cerrada; b.setAttribute('aria-pressed', id === P.id); b.innerHTML = icono(cerrada ? 'cierre' : q); const t = nodo('span'); t.append(nodo('b', nombre), nodo('small', sub)); b.append(t); const m = id.startsWith('cara:') ? +e.caras.includes(id.slice(5)) : e.hechas[id]; if (m) b.append(nodo('em', METAL[PRUEBAS[id]?.modo === 'crono' ? m : 0] || 'ganada', METAL[m] || '')); b.onclick = () => elegir(id); l.append(b); }, largo = q => `${pista(q.circuito, q.desde || 0).km} km`;
    if (arriba) {
      const l = nodo('div', undefined, 'pruebas'); for (const q of CALDERA.pruebas) apunta(l, q.modo, q.id, `${BANDAS[q.banda].jefe}: ${MODOS[q.modo].nombre}`, `${q.nombre}, ${largo(q)}`, e.hechas[q.id] ? 'hecha' : ''); apunta(l, 'final', 'vuelta', 'La Vuelta de Calima', polvoListo(e) ? 'Dos vueltas contra Polvo' : 'Gana antes a los seis jefes', e.hechas.vuelta ? 'hecha' : 'cumbre', !polvoListo(e)); if (polvoListo(e)) l.prepend(l.lastChild); lado.append(l);
    } else if (jefe) {
      const l = nodo('div', undefined, 'pruebas'), a = prueba(e, 'cara:' + jefe), b = prueba(e, 'duelo:' + jefe), ya = e.caras.includes(jefe); apunta(l, 'cara', a.id, 'Primero, cara a cara', `${rutaDe(a.circuito)}, ${largo(a)}`, ya ? 'hecha' : ''); apunta(l, 'duelo', b.id, 'Después, el hilo', ya ? `${rutaDe(b.circuito)}, ${largo(b)}` : 'Gana antes el cara a cara', '', !ya); lado.append(l);
    }
    if (Z) {
      const av = nodo('div', undefined, 'avance'); for (let q = 0; q < PIDE; q++) av.append(nodo('i', undefined, q < n ? 'si' : '')); av.append(nodo('span', mia ? 'Ya es tuyo' : n ? `Te ${PIDE - n === 1 ? 'falta una' : `faltan ${PIDE - n}`} para quedártelo` : `Gana ${PIDE} de las 4 para quedártelo`)); lado.append(av);
      const l = nodo('div', undefined, 'pruebas');
      if (e.pulso?.zona === z) apunta(l, 'defensa', z + '.d', 'Defiéndelo', 'Queda entre los dos primeros', 'pulso'); for (const q of Z.pruebas) apunta(l, q.modo, q.id, MODOS[q.modo].nombre, `${q.nombre}, ${largo(q)}`, e.hechas[q.id] ? 'hecha' : ''); lado.append(l);
    }
    lado.append(nodo('p', P.modo === 'duelo' ? 'Corréis los dos solos. Quien va delante tira del hilo: llévatelo entero o llega a la meta con más de tu lado.' : final ? `Dos vueltas de ${pista(P.circuito).km} km a la isla, a solas contra Polvo y con la calima encima. Es la carrera más difícil del juego.` : jefe ? `${vueltasDe(P)}, los dos a solas. Si ganas, el jefe se juega su trozo de hilo.` : `${P.defensa ? 'Una vuelta con lluvia. Queda entre los dos primeros y lo conservas.' : `${HORA[P.hora]}. ${como(P)}`}`, 'como'));
    if (P.marcas) { const m = nodo('dl', undefined, 'marcas'); ['Oro', 'Plata', 'Bronce'].forEach((q, i) => { const d = nodo('div'); d.append(nodo('dt', q), nodo('dd', tiempo(P.marcas[i]))); m.append(d); }); lado.append(m); }
    const paga = premio(P, 1, { gana: true, repetida: repetida(e, P) }), pg = nodo('p', undefined, 'paga'); pg.append(nodo('span', 'Premio al ganar'), nodo('b', miles(paga))); lado.append(pg);
    const antes = guiando(e) && P.banda !== PRIMERA, ir = nodo('button', antes ? `Primero, ${BANDAS[PRIMERA].nombre}` : 'Poner rumbo', 'correr'); ir.type = 'button'; ir.disabled = antes; ir.onclick = () => alIr(P.id); const sal = nodo('div', undefined, 'sal'); sal.append(ir); lado.append(sal);
    if (terminada(e) && !arriba) { const v = nodo('button', CALDERA.nombre, 'ir vuelta'); v.type = 'button'; v.onclick = subir; lado.append(v); }
    lado.append(bandas());
  }
  function pintar() {
    if (sel === null) { const y = visto === 'isla' ? lado.scrollTop : 0; pintarMapa(); pintarFicha(); lado.scrollTop = y; return; }
    if (sel && esZona(sel)) sel = e.pulso?.zona === sel ? sel + '.d' : porGanar(e, sel); if (sel?.endsWith('.d') && e.pulso?.zona !== zonaDe(sel)) sel = porGanar(e, zonaDe(sel));
    if ((jefeDe() && !dueloListo(e, jefeDe())) || (sel === 'vuelta' && !polvoListo(e)) || (sel.startsWith('final.') && !terminada(e))) sel = sugerir();
    if (sel.startsWith('duelo:') && !e.caras.includes(jefeDe())) sel = 'cara:' + jefeDe();
    const antes = visto, y = lado.scrollTop; pintarMapa(); pintarFicha(); lado.scrollTop = antes === sel ? y : 0;
  }
  const sugerir = () => { const z = e.pulso?.zona; return (z && z + '.d') || (terminada(e) ? CALDERA.pruebas.find(q => !e.hechas[q.id])?.id || 'vuelta' : null) || Object.keys(BANDAS).filter(b => dueloListo(e, b)).map(b => retoDe(e, b))[0] || porGanar(e, ['flores', 'mirador', 'costa', ...Object.keys(ZONAS_MAPA)].find(q => dueno(e, q) !== 'tu') || 'flores'); };
  /** info: { yo: { x, z, rumbo }, destino, tiendas } */
  return { mostrar(estado, prueba = null, info = {}) { e = estado; sel = prueba; visto = null; aqui = info.yo || null; destino = info.destino || null; tiendas = info.tiendas || []; if (sel) { const z = zonaSel(); if (z && e.hechas[sel] && dueno(e, z) !== 'tu') sel = porGanar(e, z); if (enCaldera() && e.hechas[sel] && !campeon(e)) sel = CALDERA.pruebas.find(q => !e.hechas[q.id])?.id || 'vuelta'; if (sel.startsWith('cara:') && e.caras.includes(jefeDe())) sel = 'duelo:' + jefeDe(); } pintar(); }, get elegida() { return sel; } };
}

// Lo ocurrido tras una prueba, contado en frases
export function contar(e, pasa) {
  const Z = z => ZONAS_MAPA[z].nombre, L = [];
  for (const q of pasa) {
    if (q.tipo === 'avance') L.push({ barra: [q.antes / PIDE * 100, q.ahora / PIDE * 100], txt: q.ahora ? `${Z(q.zona)}: ${q.ahora} de ${PIDE} pruebas ganadas.` : `${Z(q.zona)}: aún no has ganado ninguna prueba.` }); if (q.tipo === 'tomada') L.push({ bien: true, txt: `${Z(q.zona)} ya es tu territorio.` }); if (q.tipo === 'defendida') L.push({ bien: true, txt: `Has defendido ${Z(q.zona)}.` });
    if (q.tipo === 'perdida') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'han' : 'ha'} recuperado ${Z(q.zona)}.` }); if (q.tipo === 'pulso') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'quieren' : 'quiere'} recuperar ${Z(q.zona)}. Defiende el territorio antes de tres pruebas.` }); if (q.tipo === 'reto') L.push({ bien: true, txt: `${BANDAS[q.banda].jefe} te espera: primero cara a cara y después al hilo.` });
    if (q.tipo === 'cara') L.push(q.gana ? { bien: true, txt: `Le has ganado cara a cara a ${BANDAS[q.banda].jefe}. Ahora toca el hilo.` } : { mal: true, txt: `${BANDAS[q.banda].jefe} aún no se juega el hilo. Puedes volver a intentarlo.` });
    if (q.tipo === 'jefe') L.push({ barra: [(q.van - (q.gana ? 1 : 0)) / 6 * 100, q.van / 6 * 100], txt: q.gana ? `${BANDAS[q.banda].jefe} ya no puede contigo. La Caldera: ${q.van} de 6 jefes.` : `${BANDAS[q.banda].jefe} aguanta. La Caldera: ${q.van} de 6 jefes.` }); if (q.tipo === 'polvo') L.push({ bien: true, txt: 'Ya no queda nadie más. Polvo te espera en La Vuelta de Calima.' });
    if (q.tipo === 'rendida') L.push({ bien: true, txt: `${BANDAS[q.banda].nombre} se ${BANDAS[q.banda].plural ? 'rinden' : 'rinde'}. ${ALIADOS[q.aliado].nombre} corre contigo y ${q.dinero ? `te paga ${miles(q.dinero)}, porque ya tienes su coche` : `te deja su ${COCHES[q.coche].nombre}`}.` }, { bien: true, txt: `Recuperas ${q.devuelve.que}: ${q.devuelve.dinero ? `${miles(q.devuelve.dinero)} para ti` : q.devuelve.txt}.` }); if (q.tipo === 'dueloPerdido') L.push({ mal: true, txt: `${BANDAS[q.banda].jefe} se queda con el hilo. Puedes volver a retarle.` }); if (q.tipo === 'vuelta') L.push(q.gana ? { bien: true, txt: 'Has ganado a Polvo y la Vuelta de Calima.' } : { mal: true, txt: 'Polvo sigue por delante. Puedes correr la Vuelta otra vez.' }); if (q.tipo === 'isla') L.push({ bien: true, txt: 'Las seis bandas se han rendido. Se abre La Caldera.' });
  }
  return L;
}
export { medalla, terminada };
