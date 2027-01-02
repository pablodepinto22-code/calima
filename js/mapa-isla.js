// El mapa grande y sus pestañas: la temporada, el Ranking, las secundarias y las apuestas, los desafíos, la calle, las bandas, la tuya, las tiendas y la guía.
// Cada distrito se ve con el color y el emblema de la banda que lo lleva.
import { CUANTOS, lineaDe, TROFEO } from './atajos.js';
import { crearCallejero } from './callejero.js';
import { objetivo, OFRECE } from './objetivo.js';
import { bosquejo } from './trazado.js';
import { clase, rotulo } from './niveles.js';
import { ISLOTE, LAMINA, TERRITORIOS } from './territorios.js';
import { ZONAS_MAPA } from './zonas-mapa.js';
import { BANDAS, BANDAS_ORDEN, bonusBanda, categoriaDe, COCHE_DE, colorBandaDe, CORREDOR_DE, nombreRango, prueba, puestoJugador, ROLES, socio, tablaRanking, TOP_PRO, TOTAL_RANKING } from './conquista.js';
import { defensa, falta } from './hojas-copa.js';
import { etapa, parejas, PASAN, porPuntos, porTiempo, RONDAS, TIPOS } from './torneos.js';
import { carreraDe, copaDe, COPAS, copasDe, corridas, defiendes, DISTRITOS, GRANDES, inscritos, invitado, reparto, SEMANAS, semanaDe, tablaCopa } from './liga.js';
import { genteDe } from './ranking.js';
import { CARACTER, emblema, pintarEmblema, trofeo } from './logos.js';
import {
  COLORES_BANDA, costeMejoraMiembro, despedirPiloto, EMBLEMAS_BANDA, fundarBanda, INFO_PISOS,
  MAX_MIEMBROS, MAX_POR_PISO, mejorarMiembro, miembrosPorPiso, moverPisoMiembro, NOMBRES_BANDA,
} from './banda.js';
import { guiaDe } from './tutoriales.js';
import { LEGENDARIAS, MAESTRAS } from './componentes.js';
import { tieneLegendaria } from './economia.js';
import { cien, COCHE_INVENCIBLE, COCHE_LEGENDARIO } from './premios.js';
import { abierto, cuando, empezando, pasoDe, PIEZAS, piezasDe, planDe, secundaria, secundariaDe, SECUNDARIAS } from './camino.js';
import { serie, CLASES_DESAFIO, dibuja, enCifra, estrellas, estrellasDe, HITOS_ESTRELLAS, TOPE_ESTRELLAS } from './desafios.js';
import { CADA_VALE, CLASES_ENCARGO, tablon } from './encargos.js';
import { acierto, fuera, mandar, MAX_FUERA, MISIONES, pega } from './misiones.js';
import { TIENDAS } from './lugares.js';
import { COCHES } from './fisica.js';
import { MODOS } from './carrera.js';
import { fotoPieza } from './mostrador.js';
import { ruta } from './rutas.js';
import { miles, tiempo } from './marcador.js';
import { iconoDe, svg as icono } from './iconos.js';
import { hipo } from './hipo.js';

const TUYO = '#3fe6d2', nodo = (et, txt, clase2) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase2) n.className = clase2; return n; };
const pistas = {};
const pista = (id, desde = 0) => pistas[id + desde] ||= (() => { const t = bosquejo(id), k0 = Math.round(((desde || 0) * t.largo + 60) / t.paso) % t.n, n = desde ? t.n - k0 + Math.round(60 / t.paso) : t.n, m = Math.round(60 / t.paso); let d = '', x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let q = 0; q < n; q += 5) { const i = (k0 + q) % t.n; d += `${q ? 'L' : 'M'}${t.x[i].toFixed(0)} ${t.z[i].toFixed(0)}`; x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); z0 = Math.min(z0, t.z[i]); z1 = Math.max(z1, t.z[i]); } return { d: d + (desde ? '' : 'Z'), x: t.x[k0], z: t.z[k0], mx: t.x[m], mz: t.z[m], corta: !!desde, km: (t.largo * (1 - (desde || 0)) / 1000).toFixed(1).replace('.', ','), caja: [x0, z0, x1, z1] }; })();
const HORA = { noche: 'De noche', lluvia: 'Con lluvia', tarde: 'De día', claros: 'Entre nubes y claros', ocaso: 'Al atardecer', bruma: 'Con niebla', calima: 'Con calima' };
const TIERRAS = Object.entries(ZONAS_MAPA).map(([id, Z]) => ({ id, banda: Z.banda, ...TERRITORIOS[id] }));
/** Una carrera en una línea: qué es, cuánto mide y a qué hora */
const vueltasDe = (v, km) => v === 1 ? `Una vuelta de ${km} km` : v ? `${v} vueltas de ${km} km` : `${km} km`;
const deCarrera = (q, suelta = false) => `${suelta ? '' : MODOS[q.modo].nombre + ' · '}${vueltasDe(q.vueltas, pista(q.circuito, q.desde || 0).km)} · ${(HORA[q.hora] || 'De noche').toLowerCase()}${q.papel === 'ataca' ? ' · al revés' : ''}`;

const MAR = '#0b2433', TINTA = '#1d1a2b', camino = new Map(), trazo = d => { let q = camino.get(d); if (!q) camino.set(d, q = new Path2D(d)); return q; };

function crearLamina(raiz, { alTocar, alYo }) {
  const L = LAMINA, marco = nodo('div', undefined, 'isla'), lienzo = nodo('canvas'), chapas = nodo('div', undefined, 'chapas'), mandos = nodo('div', undefined, 'zoom'), g = lienzo.getContext('2d', { alpha: false }), fondo = new Image(), laminas = [];
  fondo.onload = () => { laminas.push(fondo); for (let q = 0; q < 2; q++) { const de = laminas[q], c = nodo('canvas'); c.width = Math.round((de.naturalWidth || de.width) / 2); c.height = Math.round((de.naturalHeight || de.height) / 2); const h = c.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(de, 0, 0, c.width, c.height); laminas.push(c); } pintar(); };
  if (globalThis.calimaRecurso) globalThis.calimaRecurso('mapa.webp').blob().then(b => { fondo.src = URL.createObjectURL(b); }); else fondo.src = 'recursos/mapa.webp';
  marco.append(lienzo, chapas, mandos); raiz.append(marco);
  let k = 0, x = 0, z = 0, marcas = [], dibujo = { tierras: [] }, meta = null, cuadro = 0, reloj = 0, anchoV = 0, altoV = 0;
  const LADOS = [[0, 0], [2.1, 0], [-2.1, 0], [0, -2.1], [0, 2.1], [2.1, -2.1], [-2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]], HUECOS = [[0, 0], [0, 26], [0, -26], [.6, 14], [-.6, 14], [.6, -18], [-.6, -18], [0, 46], [0, -46], [1, 0], [-1, 0], [.7, -44], [-.7, -44], [.7, 44], [-.7, 44]], BORDE = [[0, 0], [0, -52], [-.3, -58], [-.6, -58], [-.9, -64], [-.6, -78], [0, 60], [-.5, 64], [-1.3, 0]], LEJOS = [...LADOS, ...[3.4, 4.6, 6].flatMap(r => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .7854) * r, Math.sin(i * .7854) * r]))], calma = matchMedia('(prefers-reduced-motion: reduce)').matches, minimo = () => Math.min(anchoV / (L.w - 260), altoV / (L.h - 260)), MAX = 1.2;
  const cabe = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)), pisa = (o, c) => o[0] < c[2] && o[2] > c[0] && o[1] < c[3] && o[3] > c[1];

  function pintarLienzo() {
    const D = Math.min(2, globalThis.devicePixelRatio || 1), W = Math.round(anchoV * D), A = Math.round(altoV * D); if (lienzo.width !== W || lienzo.height !== A) { lienzo.width = W; lienzo.height = A; } const e = k * D, u = 1 / k, cerca = k > .30;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = MAR; g.fillRect(0, 0, W, A); const x0 = Math.max(L.x, x - W / 2 / e), z0 = Math.max(L.z, z - A / 2 / e), x1 = Math.min(L.x + L.w, x + W / 2 / e), z1 = Math.min(L.z + L.h, z + A / 2 / e);
    g.setTransform(e, 0, 0, e, W / 2 - x * e, A / 2 - z * e); g.imageSmoothingQuality = 'high'; g.lineJoin = 'round'; g.lineCap = 'butt';
    if (laminas.length) { let q = 0; while (q < laminas.length - 1 && (laminas[q + 1].width) / L.w >= e * .8) q++; const im = laminas[q], n = (im.naturalWidth || im.width) / L.w, m = (im.naturalHeight || im.height) / L.h; if (x1 > x0 && z1 > z0) g.drawImage(im, (x0 - L.x) * n, (z0 - L.z) * m, (x1 - x0) * n, (z1 - z0) * m, x0, z0, x1 - x0, z1 - z0); }
    // Cada distrito, con el color de su banda. Ciudad Circuito, aparte y cerrada hasta el campeonato
    for (const T of dibujo.tierras) {
      const p = trazo(T.d);
      if (!laminas.length) { g.fillStyle = '#8fae62'; g.fill(p); }
      g.globalAlpha = T.puesta ? .42 : T.banda ? cerca ? .14 : .26 : cerca ? .12 : .20;
      g.fillStyle = T.color; g.fill(p); g.globalAlpha = 1;
      g.setLineDash(T.cerrada ? [10 * u, 7 * u] : []);
      g.strokeStyle = T.puesta ? '#fff' : T.banda ? T.color : TINTA;
      g.lineWidth = (T.puesta ? 4 : 2.5) * u;
      g.stroke(p);
    }
    g.setLineDash([]); for (const T of dibujo.tierras) if (T.banda) { const l = (T.puesta ? 46 : 30) * u; g.globalAlpha = T.puesta ? 1 : .85; pintarEmblema(g, T.banda, T.x, T.z, l); } g.globalAlpha = 1;
    if (dibujo.atajos) { g.lineCap = 'round'; const w = Math.max(5 * u, 7); for (const d of dibujo.atajos) { const p = trazo(d); g.setLineDash([]); g.strokeStyle = TINTA; g.lineWidth = w * 1.7; g.stroke(p); g.setLineDash([.1, w * 1.6]); g.strokeStyle = '#ffc21a'; g.lineWidth = w; g.stroke(p); } g.setLineDash([]); }
    if (dibujo.pista) { const p = trazo(dibujo.pista.d); g.lineCap = 'round'; for (const [c, w] of [[TINTA, 14], ['#fff', 11], ['#ff5a2e', 6]]) { g.strokeStyle = c; g.lineWidth = w * u; g.stroke(p); } g.beginPath(); g.arc(dibujo.pista.mx, dibujo.pista.mz, 8 * u, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 4 * u; g.stroke(); }
    if (dibujo.via) { g.lineCap = 'round'; g.beginPath(); for (const [a, b] of dibujo.via) g.lineTo(a, b); for (const [q, w] of [[TINTA, 11], ['#fff', 8], ['#12b9a6', 5]]) { g.strokeStyle = q; g.lineWidth = w * u; g.stroke(); } }
  }

  function pintar() {
    if (!anchoV || !altoV) return; if (!Number.isFinite(k + x + z)) { k = 0; x = L.x + L.w / 2; z = L.z + L.h / 2; meta = null; }
    k = Math.min(MAX, Math.max(minimo(), k)); const mx = anchoV / 2 / k, mz = altoV / 2 / k; x = cabe(x, L.x + mx, L.x + L.w - mx); z = cabe(z, L.z + mz, L.z + L.h - mz); pintarLienzo(); marco.classList.toggle('cerca', k > .30);
    const L0 = [[anchoV - 58, altoV - 196, anchoV, altoV]], ocupa = [...L0], tiendas = [], R = k > .30 ? 20 : 15;
    for (const m of marcas) {
      if (m.ver) { const si = m.ver(k); m.n.style.visibility = si ? '' : 'hidden'; if (!si) continue; }
      const a = (m.x - x) * k + anchoV / 2, b = (m.z - z) * k + altoV / 2; m.n.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px)`; if (m.s) { ocupa.push([a - 20, b - 20, a + 20, b + 20]); continue; }
      if (m.t) { const caja = (u, v) => [u - R, v - R, u + R, v + R]; if (m.fijo) { ocupa.push(m.yo || m.meta ? [a - 24, b - 24, a + 24, b + 44] : caja(a, b)); continue; } m.junta = 0; let c = null; if (!tiendas.some(t => pisa(t.c, caja(a, b)))) for (const [px, pz] of m.taller ? LEJOS : LADOS) { const q = caja(a + px * R, b + pz * R); if (!ocupa.some(o => pisa(o, q))) { c = q; break; } } m.n.style.visibility = c ? '' : 'hidden'; if (!c) { let o = null, d = 1e9; for (const t of tiendas) { const e = hipo(t.c[0] + R - a, t.c[1] + R - b); if (e < d) { d = e; o = t; } } if (o) o.m.junta++; continue; } m.n.style.transform = `translate(${(c[0] + R).toFixed(1)}px, ${(c[1] + R).toFixed(1)}px)`; tiendas.push({ m, c }); ocupa.push(c); continue; }
      m.w ||= (m.n.firstChild.offsetWidth || 90) / 2 + 3; let c, choca = true; for (const [px, pz] of m.borde ? BORDE : HUECOS) { const u = a + px * m.w, v = b + pz; c = [u - m.w, v - 21, u + m.w, v + 17]; choca = c[0] < 2 || c[2] > anchoV - 2 || c[1] < 2 || c[3] > altoV - 2 || ocupa.some(o => pisa(o, c)); if (!choca) { m.n.style.transform = `translate(${u.toFixed(1)}px, ${v.toFixed(1)}px)`; break; } } m.n.classList.toggle('mini', choca); ocupa.push(choca ? [a - 13, b - 13, a + 13, b + 13] : c);
    }
    for (const { m } of tiendas) { m.n.dataset.mas = m.junta ? '+' + m.junta : ''; m.n.classList.toggle('junta', m.junta > 0); }
  }
  const medir = () => { const a = marco.clientWidth, b = marco.clientHeight; if (!a || !b) return false; const nuevo = a !== anchoV || b !== altoV; anchoV = a; altoV = b; return nuevo; };
  function mover(ya) { cuadro = 0; if (!meta) return; const f = 1 - Math.exp(-Math.min(.25, Math.max(.008, (ya - reloj) / 1000)) * 13); reloj = ya; k += (meta.k - k) * f; x += (meta.x - x) * f; z += (meta.z - z) * f; if (Math.abs(meta.k - k) < .002 && hipo(meta.x - x, meta.z - z) < 4) { ({ k, x, z } = meta); meta = null; } pintar(); if (meta) cuadro = requestAnimationFrame(mover); }
  let espera = 0; const luego = () => { espera ||= requestAnimationFrame(() => { espera = 0; pintar(); }); };
  function ir(nx, nz, nk, ya = false) { medir(); nk = Math.min(MAX, Math.max(minimo(), nk)); if (ya || calma || !k) { x = nx; z = nz; k = nk; meta = null; return pintar(); } meta = { x: nx, z: nz, k: nk }; if (!cuadro) { reloj = performance.now(); cuadro = requestAnimationFrame(mover); } }
  const encuadrar = ([x0, z0, x1, z1], ya) => { medir(); const q = Math.max(minimo(), Math.min((anchoV - 170) / (x1 - x0 + 120), (altoV - 120) / (z1 - z0 + 120), .8)); ir((x0 + x1) / 2 + 28 / q, (z0 + z1) / 2 + 8 / q, q, ya); }, todo = ya => ir(L.x + L.w / 2, L.z + L.h / 2, 0, ya);
  const acercar = (f, px = anchoV / 2, pz = altoV / 2) => { meta = null; if (!(f > 0) || !k) return; const a = x + (px - anchoV / 2) / k, b = z + (pz - altoV / 2) / k; k = Math.min(MAX, Math.max(minimo(), k * f)); x = a - (px - anchoV / 2) / k; z = b - (pz - altoV / 2) / k; luego(); };
  marco.addEventListener('wheel', e => { e.preventDefault(); const r = marco.getBoundingClientRect(); acercar(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const dedos = new Map(); let movido = 0;
  marco.addEventListener('pointerdown', e => { if (e.target.closest('.zoom')) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) movido = 0; meta = null; });
  addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d || !k) return; const o = [...dedos].find(([id]) => id !== e.pointerId)?.[1], dx = e.clientX - d[0], dy = e.clientY - d[1]; movido += hipo(dx, dy); if (o) { const r = marco.getBoundingClientRect(), a = hipo(d[0] - o[0], d[1] - o[1]), b = hipo(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) acercar(b / a, (o[0] + e.clientX) / 2 - r.left, (o[1] + e.clientY) / 2 - r.top); x -= dx / 2 / k; z -= dy / 2 / k; } else { x -= dx / k; z -= dy / k; } d[0] = e.clientX; d[1] = e.clientY; luego(); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => dedos.delete(e.pointerId)); marco.addEventListener('click', e => { if (movido > 9) { e.stopPropagation(); e.preventDefault(); } }, true);
  lienzo.addEventListener('click', e => { const r = lienzo.getBoundingClientRect(), a = x + (e.clientX - r.left - anchoV / 2) / k, b = z + (e.clientY - r.top - altoV / 2) / k; g.setTransform(1, 0, 0, 1, 0, 0); const T = [...dibujo.tierras].reverse().find(q => g.isPointInPath(trazo(q.d), a, b)); if (T) alTocar(T.id); });
  lienzo.addEventListener('contextrestored', pintar);
  for (const [t, n, f] of [['Isla', 'Ver toda la isla', () => todo()], ['Tú', 'Ver dónde estás', () => alYo()], ['+', 'Acercar', () => acercar(1.5)], ['−', 'Alejar', () => acercar(1 / 1.5)]]) { const b = nodo('button', t); b.type = 'button'; b.setAttribute('aria-label', n); if (t.length > 1) b.className = 'letra'; b.onclick = f; mandos.append(b); }
  new ResizeObserver(() => { if (medir()) { if (api.alCaber) { const f = api.alCaber; api.alCaber = null; f(); } else pintar(); } }).observe(marco);
  const api = { marco, encuadrar, todo, alCaber: null, visible: () => { medir(); return anchoV > 0; }, aqui: m => ir(m.x, m.z, Math.min(MAX, Math.max(k * 2.2, .34))), poner(l, d) { dibujo = d; const van = m => m.fijo ? m.yo ? 6 : 5 : m.s ? 4 : m.puesta ? 3 : m.t ? 2 : 1; marcas = l.sort((a, b) => van(b) - van(a)); chapas.replaceChildren(...l.map(m => m.n)); if (k) pintar(); } };
  return api;
}

const plano = () => crearCallejero(), sendaDe = id => hilos[id] ||= lineaDe(plano(), id).map(([x, z], k) => `${k ? 'L' : 'M'}${x.toFixed(0)} ${z.toFixed(0)}`).join(''), hilos = {};

const APARTADOS = [
  ['temporada', 'Temporada', 'podio'],
  ['ranking', 'Ranking', 'duelo'],
  ['secundarias', 'Secundarias', 'caja'],
  ['desafios', 'Desafíos', 'radares'],
  ['calle', 'Calle', 'atajo'],
  ['bandas', 'Bandas', 'cara'],
  ['mibanda', 'Mi Banda', 'equipo'],
  ['tiendas', 'Tiendas', 'taller'],
  ['guia', 'Guía', 'mando'],
];

/** Las pestañas salen cuando se explica lo que llevan dentro */
const SE_ABRE = { temporada: () => true, ranking: e => !empezando(e), secundarias: e => abierto(e, 'pieza'), desafios: e => abierto(e, 'desafios'), calle: e => abierto(e, 'encargos'), bandas: e => !empezando(e), mibanda: e => abierto(e, 'equipo'), tiendas: e => abierto(e, 'taller'), guia: () => true };
/** Las hojas que explican cada pestaña */
const SE_EXPLICA = { temporada: ['calendario', 'clases', 'grandes'], ranking: ['ranking', 'grandes'], secundarias: ['secundarias', 'apuestas'], desafios: ['desafios'], bandas: ['bandas'] };
const metros = d => d < 950 ? `${Math.max(10, Math.round(d / 10) * 10)} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
const largoDe = L => { let l = 0; for (let i = 1; i < L.length; i++) l += hipo(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return l; };
const nombreDe = id => id === 'tu' ? 'Tú' : CORREDOR_DE[id]?.nombre || id, icoFinal = () => { const i = nodo('i', undefined, 'logo final'); i.innerHTML = icono('final'); return i; }, logo = (id, color) => { const i = nodo('i', undefined, 'logo'); i.innerHTML = emblema(id, color); return i; };

export function crearMapaIsla(raiz, { alIr, alExplicar = null, cara = null, pestanas = null, alCambiar = null, alEncargo = null, alDejar = null }) {
  let aqui = null, sitios = [], tiendas = [], retos = [], faena = null, quien = null, destino = null, h = null, e = null, sel = null, visto = null;
  let apartado = 'temporada', filtroRank = 'cerca', bandaSel = 'risco', camino = () => [], caminos = new Map(), meta = null;
  const lam = crearLamina(raiz, {
    alYo: () => aqui && lam.encuadrar([aqui.x - 260, aqui.z - 260, aqui.x + 260, aqui.z + 260]),
    alTocar: z => { const T = TIERRAS.find(q => q.id === z); if (T && SE_ABRE.bandas(e)) { bandaSel = T.banda; apartado = 'bandas'; sel = null; lado.scrollTop = 0; pintar(); } else if (z === 'circuito' && verja()) elegir('copa:camp'); },
  });
  const lado = nodo('div', undefined, 'ficha'); raiz.append(lado);

  const verja = () => e.liga.copa?.cat === 'camp', cat = () => sel?.startsWith('copa:') ? sel.slice(5) : null;
  const elegir = s => { sel = s; pintar(); };
  const sitioSec = () => { const S = secundariaDe(e); return S ? sitioDe(S.desafio || S.id) : null; };
  const sitioDe = id => id && (sitios.find(q => q.id === id) || retos.find(q => q.id === id) || (destino?.id === id ? destino : null)) || null;
  const viaA = s => { if (!s || !aqui) return []; let q = caminos.get(s.id); if (!q) caminos.set(s.id, q = camino(s)); return q; };
  const alLado = s => !!s && !!aqui && hipo(s.x - aqui.x, s.z - aqui.z) < 45;
  const faltan = s => s && aqui ? metros(largoDe(viaA(s)) || hipo(s.x - aqui.x, s.z - aqui.z)) : '';

  const botones = APARTADOS.map(([id, txt, ico]) => {
    const b = nodo('button', txt); b.type = 'button'; b.insertAdjacentHTML('afterbegin', icono(ico));
    b.onclick = () => { apartado = id; sel = null; pintar(); };
    return [id, b];
  });
  pestanas?.replaceChildren(...botones.map(q => q[1]));

  function pintarMapa() {
    const O = objetivo(h, e), comprar = apartado === 'tiendas' && !sel, C = cat(), q = C && copaDe(e, C)?.cat === C ? carreraDe(e, C) : null, R = q ? pista(q.circuito, q.desde || 0) : null;
    meta = sitioDe(sel || destino?.id || O.id) || (sel ? null : sitioDe(O.id));
    for (const [id, b] of botones) { b.hidden = !SE_ABRE[id](e); b.setAttribute('aria-pressed', !sel && id === apartado); }

    // En la pestaña de bandas, la que miras; con una copa delante, su distrito
    const suya = apartado === 'bandas' && !sel ? bandaSel : q?.copa.banda;
    const dibujo = {
      tierras: [...TIERRAS.map(T => ({ ...T, color: BANDAS[T.banda].color, puesta: T.banda === suya })), { id: 'circuito', d: ISLOTE.d, color: COPAS.camp.color, puesta: C === 'camp', cerrada: !verja() }],
      atajos: e.atajos.map(sendaDe),
      pista: R || null,
      via: comprar && !destino?.tienda || apartado === 'bandas' && !sel ? null : viaA(meta),
    };

    const L = [], pin = (s, clase2, color, ico, txt, f) => { const a = nodo('button', undefined, 'cita ' + clase2); a.type = 'button'; a.style.setProperty('--c', color); a.innerHTML = icono(ico); if (txt) a.append(nodo('b', txt)); a.setAttribute('aria-label', s.nombre); a.onclick = f; L.push({ n: a, s: true, x: s.x, z: s.z }); return a; };
    { // Ciudad Circuito: dónde está y cuándo se abre
      const b = nodo('button', undefined, `chapa cima${C === 'camp' ? ' puesta' : ''}${verja() ? '' : ' cerrada'}`), p = nodo('span'); b.type = 'button'; b.style.setProperty('--c', COPAS.camp.color);
      const r = nodo('b', 'Ciudad Circuito'); r.insertAdjacentHTML('afterbegin', icono('final')); b.append(r); p.append(nodo('em', verja() ? etapa(carreraDe(e)) : `Para los ${TOP_PRO} primeros del año`)); b.append(p); b.disabled = !verja(); b.onclick = () => elegir('copa:camp');
      L.push({ n: b, x: ISLOTE.x, z: ISLOTE.z, puesta: true, borde: true });
    }

    // En la pestaña de desafíos, una serie cada vez: las 42 juntas no se entienden
    if (apartado === 'desafios' && !sel) for (const s of retos) if (s.D.clase === enSerie()) { const n = estrellasDe(e, s.id); pin(s, `reto${n === 3 ? ' hecha' : ''}`, n === 3 ? TUYO : s.color, s.modo, '', () => irA(s)).setAttribute('aria-label', `${s.nombre} · ${n} de 3`); }
    // Las copas a las que puedes ir, grandes y con su nombre
    if (sel || ['temporada', 'ranking'].includes(apartado)) for (const s of sitios) if (s.copa && s !== meta && (!sel || s.id === sel)) pin(s, 'copa', s.color, s.icono, COPAS[s.copa].nombre, () => elegir(s.id));
    if (empezando(e)) for (const s of sitios) if (s.clase === 'prueba' && s !== meta) pin(s, '', s.color, s.modo, '', () => irA(s));
    // Las apuestas, solo en su pestaña. La secundaria del momento, una y en verde
    if (apartado === 'secundarias' && !sel) for (const s of sitios) if (s.apuesta && s !== meta) pin(s, '', s.color, 'apuesta', '', () => irA(s));
    const S = secundariaDe(e), s2 = S && sitioSec(); if (s2 && s2 !== meta && !sel && (apartado === 'temporada' || apartado === 'secundarias')) pin(s2, 'sec', '#62e86b', S.icono, 'Secundaria', () => irA(S));

    // Tiendas
    if (!sel) {
      for (const s of [...tiendas].sort((a, b) => (b.tienda === 'taller') - (a.tienda === 'taller') || (a.tienda === 'gasolina') - (b.tienda === 'gasolina'))) {
        const a = nodo('button', undefined, 'puesto-t'), m = { n: a, t: true, ver: comprar ? null : k => k > .42, taller: s.tienda === 'taller', x: s.x, z: s.z };
        a.type = 'button'; a.style.setProperty('--c', s.color); a.title = s.nombre; a.setAttribute('aria-label', `Ir a ${s.nombre}`);
        a.innerHTML = icono(s.tienda); a.onclick = () => m.junta ? lam.aqui(m) : alIr(s.id);
        L.push(m);
      }
    }

    if (meta && !(comprar && !destino?.tienda) && !(apartado === 'bandas' && !sel)) {
      const n = nodo('i', undefined, `bandera${sel ? '' : ' late'}`);
      n.style.setProperty('--c', meta.clase === 'tienda' || meta.copa ? meta.color : '#ffc21a');
      n.innerHTML = icono(iconoDe(meta));
      if (!alLado(meta)) n.append(nodo('b', meta.copa || meta.clase === 'prueba' ? meta.nombre : sel && meta !== destino ? 'Aquí' : 'Ve aquí'));
      L.push({ n, t: true, fijo: true, meta: true, x: meta.x, z: meta.z });
    }
    if (aqui) {
      const a = nodo('i', undefined, 'aqui');
      a.style.setProperty('--g', `${(180 - aqui.rumbo * 180 / Math.PI).toFixed(0)}deg`);
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 19-8-5-8 5z"/></svg><b>Tú</b>';
      L.push({ n: a, t: true, fijo: true, yo: true, x: aqui.x, z: aqui.z });
    }

    lam.poner(L, dibujo);
    const ahora = sel || 'isla:' + apartado + (apartado === 'bandas' ? bandaSel : '');
    if (visto === ahora) return;
    const primera = visto === null, P0 = aqui ? [[aqui.x, aqui.z]] : [], caja = L2 => [Math.min(...L2.map(q => q[0])), Math.min(...L2.map(q => q[1])), Math.max(...L2.map(q => q[0])), Math.max(...L2.map(q => q[1]))];
    visto = ahora;
    const suyas = b => { const Z = TIERRAS.filter(T => T.banda === b); return [Math.min(...Z.map(T => T.x)) - 420, Math.min(...Z.map(T => T.z)) - 420, Math.max(...Z.map(T => T.x)) + 420, Math.max(...Z.map(T => T.z)) + 420]; };
    const ver = ya => sel && R ? lam.encuadrar(R.caja, ya) : apartado === 'bandas' ? lam.encuadrar(suyas(bandaSel), ya) : apartado === 'temporada' && meta && aqui && empezando(e) ? lam.encuadrar(caja([...P0, [meta.x, meta.z], ...viaA(meta)]), ya) : apartado === 'temporada' && aqui ? lam.encuadrar(caja([...P0, ...sitios.filter(s => s.copa).map(s => [s.x, s.z])]), ya) : apartado === 'tiendas' && aqui ? lam.encuadrar([aqui.x - 900, aqui.z - 700, aqui.x + 900, aqui.z + 700], ya) : lam.todo(ya);
    if (lam.visible()) ver(primera); else lam.alCaber = () => ver(true);
  }

  let cola = [], tanda = 0;
  function retrato(img, quien) {
    if (!cara) return;
    cola.push([img, quien]);
    if (tanda) return;
    const una = () => { const q = cola.shift(); if (!q) { tanda = 0; return; } if (q[0].isConnected) q[0].src = cara(q[1]); tanda = setTimeout(una, 40); };
    tanda = setTimeout(una, 60);
  }

  const fila = (ico, color, titulo, sub, dato, f, clase2 = '') => {
    const b = nodo('button', undefined, 'prueba fila ' + clase2), t = nodo('span');
    b.type = 'button'; b.style.setProperty('--c', color); b.innerHTML = icono(ico);
    t.append(nodo('b', titulo), nodo('small', sub)); b.append(t);
    if (dato) b.append(nodo('em', dato)); b.onclick = f; return b;
  };
  const deTipo = k => tiendas.filter(q => q.tienda === k).sort((a, b) => aqui ? hipo(a.x - aqui.x, a.z - aqui.z) - hipo(b.x - aqui.x, b.z - aqui.z) : 0)[0] || null;
  function niveles(P) {
    const f = nodo('p', undefined, 'niveles');
    for (const [n, v] of [['Tu coche', P.tuyo], ...(P.rivales ? [[P.elenco.length > 1 ? 'El mejor rival' : 'Su coche', P.rivales]] : [])]) {
      const b = nodo('b', rotulo(v)); b.style.background = clase(v).color; const s = nodo('span', n); s.append(b); f.append(s);
    }
    return f;
  }

  function pintarResumen() {
    lado.style.setProperty('--c', TUYO);
    if (apartado === 'temporada') return pintarTemporada();
    if (apartado === 'ranking') return pintarRanking();
    if (apartado === 'secundarias') return pintarSecundarias();
    if (apartado === 'desafios') return pintarDesafios();
    if (apartado === 'calle') return pintarCalle();
    if (apartado === 'bandas') return pintarBandas();
    if (apartado === 'mibanda') return pintarMiBanda();
    if (apartado === 'tiendas') return pintarTiendas();
    return pintarGuia();
  }

  /** Las hojas grandes que explican esta pestaña */
  const explica = () => { const b = nodo('button', '¿Cómo funciona?', 'explica'); b.type = 'button'; b.onclick = () => alExplicar?.(SE_EXPLICA[apartado]); return b; };
  const cabeza = (sobre, titulo, color) => { lado.style.setProperty('--c', color); const cab = nodo('div', undefined, 'cab'); cab.append(nodo('p', sobre, 'sobre'), nodo('h2', titulo)); if (SE_EXPLICA[apartado] && alExplicar && !empezando(e)) cab.append(explica()); lado.replaceChildren(cab); };
  const irEnCoche = (id, s = sitioDe(id)) => { const que = s?.copa ? 'Ir a la copa' : 'Ir en coche', b = nodo('button', s && !alLado(s) ? `${que} (${faltan(s)})` : que, 'correr'); b.type = 'button'; b.onclick = () => alIr(id); return b; };
  /** Lo que da el podio de una copa en el Ranking */
  const podio = c => { const p = nodo('p', undefined, 'da-podio'); reparto(c).forEach((n, k) => { const i = nodo('span'); i.append(nodo('b', `${k + 1}.º`), nodo('em', `+${n}`)); p.append(i); }); return p; };

  const claseDe = C => { const s = nodo('span', TIPOS[C.tipo].nombre, 'clase'); s.insertAdjacentHTML('afterbegin', icono(TIPOS[C.tipo].icono)); return s; };

  /** La temporada: qué copa toca, cuáles puedes elegir esta semana y el calendario entero */
  function pintarTemporada() {
    const L = e.liga, yo = puestoJugador(e);
    if (empezando(e)) { const q = pasoDe(e); cabeza(`Primeros pasos: ${e.camino.hechos.length + 1} de 2`, q.titulo, '#ffc21a'); lado.append(nodo('p', q.txt, 'como'), irEnCoche(q.id, sitioDe(q.id)), nodo('p', 'Después empieza la temporada: diez semanas de copas por toda la isla.', 'como')); return; }
    if (L.copa) { const C = copaDe(e); cabeza(cuando(e), C.nombre, COPAS[C.cat].color); cartaEnMarcha(C); } else {
      cabeza(`${cuando(e)} · Puesto ${yo}`, 'Elige tu copa', '#ffc21a');
      lado.append(nodo('p', copasDe(e).length > 1 ? 'Solo puedes correr una por semana. Ve en coche a la que quieras: las mejores dan más puntos, pero son más difíciles.' : 'Ve en coche hasta ella. Cuando subas en el Ranking te invitarán a copas mejores.', 'como'));
      const l = nodo('div', undefined, 'copas'); for (const C of [...semanaDe(e)].reverse().sort((a, b) => invitado(e, b.cat) - invitado(e, a.cat) || (invitado(e, a.cat) ? 0 : COPAS[a.cat].puntos - COPAS[b.cat].puntos))) { const K = COPAS[C.cat], si = invitado(e, C.cat), b = nodo('button', undefined, `copa-carta${si ? '' : ' cerrada'}${si && copaDe(e).cat === C.cat ? ' va' : ''}`), t = nodo('span'); b.type = 'button'; b.style.setProperty('--c', K.color); const s = sitioDe('copa:' + C.cat); t.append(nodo('b', C.nombre), nodo('small', si ? `Organiza ${BANDAS[C.banda].nombre}` : `Para los ${K.desde} primeros`), claseDe(C)); b.append(logo(C.banda), t, nodo('em', si ? s ? faltan(s) : '' : `+${K.puntos}`)); if (si) { b.append(podio(C.cat)); b.onclick = () => elegir('copa:' + C.cat); } else b.disabled = true; l.append(b); } lado.append(l);
      const d = defiendes(e); if (d) lado.append(nodo('p', `El año pasado ganaste ${d} puntos en esta semana. Caducan ahora: los de esta copa los sustituyen.`, 'como'));
    }
    lado.append(nodo('p', `Calendario de la temporada ${L.temporada}`, 'rotulo'), calendario());
    const S = secundariaDe(e); if (S) { const l = nodo('div', undefined, 'pruebas'); l.append(fila(S.icono, '#62e86b', S.titulo, 'Misión secundaria. Míralo en la pestaña Secundarias.', '', () => { apartado = 'secundarias'; lado.scrollTop = 0; pintar(); })); lado.append(nodo('p', 'Además', 'rotulo'), l); }
    if (abierto(e, 'desafios')) lado.append(camino100());
  }
  /** La copa empezada: la clasificación y lo que queda por correr */
  function cartaEnMarcha(C) {
    const q = carreraDe(e), s = sitioDe(q.id), c = nodo('div', undefined, 'sec-carta'); c.append(nodo('p', etapa(q), 'sobre'), C.banda ? logo(C.banda) : icoFinal(), nodo('h2', ruta(q.circuito).nombre), nodo('p', deCarrera(q), 'lugar'), irEnCoche(q.id, s)); lado.append(c);
    comoVa(C); lado.append(nodo('p', 'Las carreras', 'rotulo'), carrerasDe(C));
  }
  /** Cómo va la copa empezada, según su clase: los puntos, los tiempos de la semifinal o el cuadro */
  function comoVa(C) {
    const K = e.liga.copa; if (porPuntos(C.tipo)) return void lado.append(nodo('p', 'Clasificación', 'rotulo'), clasificacion(tablaCopa(K)));
    if (C.tipo === 'crono') { const ol = nodo('ol', undefined, 'camp-tabla'); for (const [k, [id, s]] of porTiempo(K.rondas[0] || {}).entries()) { const li = nodo('li', undefined, `${id === 'tu' ? 'yo' : ''}${k >= PASAN ? ' fuera' : ''}`); li.append(nodo('b', `${k + 1}.`), nodo('span', nombreDe(id)), nodo('em', tiempo(s))); ol.append(li); } return void lado.append(nodo('p', 'Semifinal: pasan cinco', 'rotulo'), ol); }
    if (K.ida !== null) lado.append(nodo('p', `${defensa(K.ida)}. ${falta(K.ida)}`, 'como')); lado.append(nodo('p', RONDAS[K.rondas.length], 'rotulo'), cruces(K));
  }
  function cruces(K) { const ol = nodo('ul', undefined, 'cuadro-mapa'); for (const [a, b] of parejas(K)) { const li = nodo('li', undefined, a === 'tu' || b === 'tu' ? 'yo' : ''); li.append(nodo('span', nombreDe(a)), nodo('em', nombreDe(b))); ol.append(li); } return ol; }
  function clasificacion(T) { const ol = nodo('ol', undefined, 'camp-tabla'); for (const f of T) { const li = nodo('li', undefined, f.id === 'tu' ? 'yo' : f.id === 'vargas' ? 'rival' : ''); li.append(nodo('b', `${f.puesto}.`), nodo('span', nombreDe(f.id)), nodo('em', f.pts === 1 ? '1 punto' : `${f.pts} puntos`)); ol.append(li); } return ol; }
  function carrerasDe(C) {
    const K = e.liga.copa?.cat === C.cat ? e.liga.copa : null, van = corridas(K), ya = K?.carreras || [], suelta = !porPuntos(C.tipo), l = nodo('ol', undefined, 'pasos-cap'); C.carreras.forEach((q, k) => { const p = ya[k] ? ya[k].indexOf('tu') + 1 : 0, li = nodo('li', undefined, k < van ? 'hecho' : k === van ? 'ahora' : ''); if (suelta) li.append(nodo('small', etapa({ tipo: C.tipo, k }))); li.append(nodo('span', `${ruta(q.circuito).nombre}. ${deCarrera(q, suelta)}`)); if (p) li.append(nodo('em', `${p}.º${p < 4 ? ` · +${4 - p}` : ''}`)); l.append(li); }); return l;
  }
  /** Las diez semanas y el campeonato: las pasadas con lo que sumaste, y los Grandes señalados */
  function calendario() {
    const L = e.liga, c = nodo('div', undefined, 'semanas'); for (let k = 0; k <= SEMANAS; k++) {
      const G = GRANDES[k], fin = k === SEMANAS, va = k === L.semana, pasada = k < L.semana, d = nodo('div', undefined, `${va ? 'hoy' : pasada ? 'pasada' : ''}${G ? ' grande' : ''}${fin ? ' fin' : ''}`); d.append(nodo('b', fin ? '★' : String(k + 1)), nodo('span', fin ? 'Campeonato' : G ? G.nombre : 'Copas'), nodo('em', pasada ? L.puntos.tu[k] ? `+${L.puntos.tu[k]}` : '—' : va ? 'Ahora' : G ? '+2000' : '')); if (G) d.prepend(logo(G.banda)); c.append(d);
    } return c;
  }

  /** El Ranking: dónde estás, a qué te invita, qué te falta para el tramo siguiente y la lista */
  function pintarRanking() {
    const T = tablaRanking(e), yo = T.find(f => f.esJugador), K = categoriaDe(yo.puesto), sig = ['250', '500', '1000', 'camp'].find(c => !invitado(e, c, yo.puesto)); cabeza(`${yo.puntos} puntos · ${K.nombre}`, `Puesto ${yo.puesto} de ${TOTAL_RANKING}`, K.color);
    if (sig) { const meta2 = T[COPAS[sig].desde - 1], c = nodo('div', undefined, 'atajos'), av = nodo('span', undefined, 'barra'), i = nodo('i'); i.style.width = `${Math.min(100, yo.puntos / Math.max(1, meta2.puntos) * 100)}%`; av.append(i); c.append(nodo('b', sig === 'camp' ? `El campeonato es para los ${TOP_PRO} primeros` : `A la ${COPAS[sig].nombre} van los ${COPAS[sig].desde} primeros`), av, nodo('p', `Ahora mismo hacen falta ${meta2.puntos} puntos. Tienes ${yo.puntos}.`)); lado.append(c); }
    const d = defiendes(e); if (d) lado.append(nodo('p', `Esta semana caducan los ${d} puntos que ganaste aquí el año pasado.`, 'como'));
    const F = nodo('div', undefined, 'sec-filtros'); for (const [id, n] of [['cerca', 'Cerca de ti'], ['pro', 'Los 10 primeros'], ['todos', 'Los 200']]) { const b = nodo('button', n, 'sec-pill'); b.type = 'button'; b.setAttribute('aria-pressed', String(filtroRank === id)); b.onclick = () => { filtroRank = id; const y = lado.scrollTop; pintarRanking(); lado.scrollTop = y; }; F.append(b); } lado.append(F);
    const i = T.indexOf(yo), filas = filtroRank === 'pro' ? T.slice(0, TOP_PRO) : filtroRank === 'todos' ? T : T.slice(Math.max(0, Math.min(T.length - 12, i - 7)), Math.max(12, i + 5)), l = nodo('div', undefined, 'rank-lista');
    for (const f of filas) { const r = nodo('div', undefined, `rank-row${f.esJugador ? ' yo' : ''}${f.id === 'vargas' ? ' vargas' : ''}`), n = nodo('span', undefined, 'rank-info'), m = f.sube; n.append(nodo('strong', f.nombre), nodo('small', `${f.esJugador ? e.banda.fundada ? e.banda.nombre : 'Sin banda' : f.banda && BANDAS[f.banda] ? `${BANDAS[f.banda].nombre}${f.piso === 4 ? ' · Líder' : ''}` : 'Sin banda'} · ${COCHES[f.coche]?.nombre || ''}`)); r.append(nodo('b', `#${f.puesto}`, 'rank-pos'), nodo('i', m > 0 ? `▲${m}` : m < 0 ? `▼${-m}` : '·', `rank-mov${m > 0 ? ' up' : m < 0 ? ' dn' : ''}`)); if (BANDAS[f.banda]) r.append(logo(f.banda)); r.append(n, nodo('em', miles(f.puntos).replace(/\D+$/, ''))); l.append(r); } lado.append(l);
    const H = e.liga.historial; if (H.length) { const ol = nodo('ol', undefined, 'camp-tabla'); for (const q of [...H].reverse()) { const li = nodo('li', undefined, q.campeon === 'tu' ? 'yo' : ''); li.append(nodo('b', `T${q.t}`), nodo('span', `Acabaste en el puesto ${q.puesto}`), nodo('em', q.campeon === 'tu' ? 'Campeonato ganado' : `Campeonato: ${nombreDe(q.campeon)}`)); ol.append(li); } lado.append(nodo('p', 'Temporadas anteriores', 'rotulo'), ol); }
    lado.append(atajos());
  }

  /** Las seis bandas: quiénes son, cómo corren, cómo se les gana y quién manda en cada distrito */
  function pintarBandas() {
    const B = BANDAS[bandaSel], K = CARACTER[bandaSel], G = genteDe(e, bandaSel), jefe = G.find(f => f.piso === 4); cabeza(DISTRITOS[bandaSel], B.nombre, B.color);
    const P = nodo('div', undefined, 'bandas-tira'); for (const id of BANDAS_ORDEN) { const b = nodo('button'); b.type = 'button'; b.style.setProperty('--b', BANDAS[id].color); b.innerHTML = emblema(id); b.setAttribute('aria-label', BANDAS[id].nombre); b.setAttribute('aria-pressed', String(id === bandaSel)); b.onclick = () => { bandaSel = id; lado.scrollTop = 0; pintar(); }; P.append(b); }
    const c = nodo('div', undefined, 'banda-ficha'), t = nodo('div'), f = nodo('img', undefined, 'cara-p'); f.alt = ''; retrato(f, B.jefe.toLowerCase()); t.append(nodo('p', `«${K.grito}»`, 'grito'), nodo('small', `${B.jefe}, puesto ${jefe?.puesto || '—'}`)); c.append(logo(bandaSel), t, f); lado.append(P, c);
    const d = nodo('dl', undefined, 'caracter'); for (const [n, x] of [['Quiénes son', K.son], ['Cómo corren', K.corren], ['Cómo se les gana', K.gana]]) d.append(nodo('dt', n), nodo('dd', x)); lado.append(d);
    lado.append(nodo('p', e.rendidas.includes(bandaSel) ? `El coche de ${B.jefe}, el ${COCHES[COCHE_DE[bandaSel]].nombre}, ya es tuyo.` : `Gana en su distrito una Copa 1000 o un Grande y ${B.jefe} te dará su ${COCHES[COCHE_DE[bandaSel]].nombre}.`, 'como leg'));
    const l = nodo('div', undefined, 'rank-lista'); for (const q of [...G].sort((a, b) => a.puesto - b.puesto)) { const r = nodo('div', undefined, 'rank-row'), n = nodo('span', undefined, 'rank-info'); n.append(nodo('strong', `${q.nombre}${q.vencido ? ' ✓' : ''}`), nodo('small', `${nombreRango(q.piso)} · ${COCHES[q.coche]?.nombre || ''}`)); r.append(nodo('b', `#${q.puesto}`, 'rank-pos'), n); l.append(r); } lado.append(nodo('p', 'Su gente. Con ✓, a quien ya has ganado', 'rotulo'), l);
  }

  /** Tu Propia Banda con escalafón de 4 rangos (Tú = Líder + 3 por rango = 9 plazas) */
  function pintarMiBanda() {
    const b = e.banda, col = colorBandaDe(e), B2 = bonusBanda(e), porPiso = miembrosPorPiso(e);
    lado.style.setProperty('--c', col.hex);
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', `Escalafón de 4 rangos · Tú (Líder) + ${b.miembros.length}/${MAX_MIEMBROS} pilotos`, 'sobre'), nodo('h2', b.fundada ? b.nombre : 'Tu Banda'));
    lado.replaceChildren(cab);

    // Bonos activos en directo
    const stats = nodo('div', undefined, 'banda-stats');
    stats.append(
      nodo('span', `Taller −${Math.round(B2.descuentoTaller * 100)} %`),
      nodo('span', `Dinero +${Math.round((B2.multDinero - 1) * 100)} %`),
    );
    lado.append(stats);

    // Personalización de tu banda
    lado.append(nodo('p', 'Identidad de tu banda', 'rotulo'));
    const filaNom = nodo('div', undefined, 'sec-filtros');
    for (const nom of NOMBRES_BANDA) {
      const btn = nodo('button', nom, 'sec-pill'); btn.type = 'button';
      btn.setAttribute('aria-pressed', String(b.fundada && b.nombre === nom));
      btn.onclick = () => { fundarBanda(e, { nombre: nom }); alCambiar?.(); pintarMiBanda(); };
      filaNom.append(btn);
    }
    const filaCol = nodo('div', undefined, 'sec-filtros');
    for (const c of COLORES_BANDA) {
      const btn = nodo('button', c.nombre, 'sec-pill'); btn.type = 'button';
      btn.style.borderLeft = `6px solid ${c.hex}`;
      btn.setAttribute('aria-pressed', String(b.color === c.id));
      btn.onclick = () => { fundarBanda(e, { color: c.id }); alCambiar?.(); pintarMiBanda(); };
      filaCol.append(btn);
    }
    const filaEmb = nodo('div', undefined, 'sec-filtros');
    for (const em of EMBLEMAS_BANDA) {
      const btn = nodo('button', em.nombre, 'sec-pill'); btn.type = 'button';
      btn.setAttribute('aria-pressed', String(b.emblema === em.id));
      btn.onclick = () => { fundarBanda(e, { emblema: em.id }); alCambiar?.(); pintarMiBanda(); };
      filaEmb.append(btn);
    }
    lado.append(filaNom, filaCol, filaEmb);

    // Escalafón de 4 rangos de Tu Banda
    const pir = nodo('div', undefined, 'piramide');
    // Cúpula: Líder (Tú)
    const p4 = nodo('div', undefined, 'pir-piso p4 abierto');
    p4.append(nodo('div', `Líder · Tú (${COCHES[e.coche]?.nombre || e.coche})`, 'pir-tit'));
    p4.append(nodo('small', INFO_PISOS[4].bono));
    pir.append(p4);

    for (const p of [3, 2, 1]) {
      const ms = porPiso[p];
      const sec = nodo('div', undefined, `pir-piso p${p}`);
      sec.append(nodo('div', `${INFO_PISOS[p].nombre} (${ms.length}/${MAX_POR_PISO})`, 'pir-tit'), nodo('small', INFO_PISOS[p].bono));
      const lista = nodo('div', undefined, 'banda-lista');
      for (const m of ms) {
        const A = socio(m.id, e), R = ROLES[A.rol], activo = e.aliado === m.id, coste = costeMejoraMiembro(m.nivel);
        const card = nodo('div', undefined, `banda-card${activo ? ' activo' : ''}`);
        const top = nodo('div', undefined, 'banda-top');
        if (cara) { const f = nodo('img', undefined, 'cara-p'); f.alt = ''; top.append(f); retrato(f, m.id); }
        const inf = nodo('div');
        inf.append(nodo('b', `${A.nombre} · Nv. ${m.nivel}`), nodo('small', m.mision ? `${MISIONES[m.mision.id].nombre}: vuelve en ${m.mision.faltan} ${m.mision.faltan === 1 ? 'carrera' : 'carreras'}` : `${R.nombre} · ${COCHES[A.coche]?.nombre || A.coche}`));
        top.append(inf);
        const acc = nodo('div', undefined, 'banda-acc');
        const btnAct = nodo('button', activo ? 'En pista' : m.mision ? 'Fuera' : 'Elegir', 'sec-pill'); btnAct.type = 'button'; btnAct.disabled = activo || !!m.mision;
        btnAct.onclick = () => { e.aliado = m.id; b.activo = m.id; alCambiar?.(); pintarMiBanda(); };
        if (p < 3) {
          const btnUpP = nodo('button', `▲ R${p + 1}`, 'sec-pill'); btnUpP.type = 'button';
          btnUpP.onclick = () => { moverPisoMiembro(e, m.id, p + 1); alCambiar?.(); pintarMiBanda(); };
          acc.append(btnUpP);
        }
        if (p > 1) {
          const btnDnP = nodo('button', `▼ R${p - 1}`, 'sec-pill'); btnDnP.type = 'button';
          btnDnP.onclick = () => { moverPisoMiembro(e, m.id, p - 1); alCambiar?.(); pintarMiBanda(); };
          acc.append(btnDnP);
        }
        const btnUp = nodo('button', coste === null ? 'Máx.' : b.vales ? 'Subir (vale)' : `Subir (${miles(coste)})`, 'sec-pill'); btnUp.type = 'button';
        btnUp.disabled = coste === null || (!b.vales && e.bolsa.dinero < coste);
        btnUp.onclick = () => { if (mejorarMiembro(e, m.id, e.bolsa).ok) { alCambiar?.(); pintarMiBanda(); } };
        const btnOut = nodo('button', 'Soltar', 'sec-pill peligro'); btnOut.type = 'button';
        btnOut.onclick = () => { despedirPiloto(e, m.id); alCambiar?.(); pintarMiBanda(); };
        const btnMis = nodo('button', 'Mandar', 'sec-pill'); btnMis.type = 'button'; btnMis.disabled = activo || !!m.mision || fuera(e).length >= MAX_FUERA; btnMis.setAttribute('aria-expanded', String(quien === m.id));
        btnMis.onclick = () => { quien = quien === m.id ? null : m.id; pintar(); };
        acc.append(btnAct, btnMis, btnUp, btnOut);
        card.append(top, acc);
        if (quien === m.id && !m.mision) card.append(misionesDe(m));
        lista.append(card);
      }
      for (let huecos = ms.length; huecos < MAX_POR_PISO; huecos++) {
        lista.append(nodo('div', 'Plaza libre: gana una apuesta y podrás fichar a tu rival', 'pir-vacio'));
      }
      sec.append(lista);
      pir.append(sec);
    }
    lado.append(pir);
  }

  /** A dónde se puede mandar a alguien de tu banda mientras tú corres */
  function misionesDe(m) {
    const l = nodo('div', undefined, 'pruebas');
    for (const [id, M] of Object.entries(MISIONES)) {
      const no = pega(e, m, id), b = fila(M.icono, no ? '#9aa4b2' : TUYO, M.nombre, no || `${M.texto} Vuelve en ${M.carreras} carreras. ${premioDe(M)}`, `${Math.round(acierto(m, id) * 100)} %`, () => { if (!mandar(e, m.id, id)) return; quien = null; alCambiar?.(); pintar(); });
      b.disabled = !!no; l.append(b);
    }
    return l;
  }
  const premioDe = M => ['Trae dinero', M.vales && 'un vale', M.contratos && 'un contrato'].filter(Boolean).join(', ') + '.';
  const irA = s => alIr(s.id);

  /** Lo que falta para tenerlo todo, y qué se gana */
  function camino100() {
    const Q = cien(e), c = nodo('div', undefined, 'atajos cien'), av = nodo('span', undefined, 'barra'), i = nodo('i'), L = nodo('p', undefined, 'huecos'); i.style.width = `${Q.pct}%`; av.append(i); for (const p of Q.partes) L.append(nodo('i', `${p.nombre}: ${p.van} de ${p.de}`, p.van >= p.de ? 'si' : ''));
    c.append(nodo('b', `Camino al 100 %: llevas el ${Q.pct} %`), av, L, nodo('p', e.bolsa.coches.includes(COCHE_INVENCIBLE) ? `El ${COCHES[COCHE_INVENCIBLE].nombre} ya es tuyo.` : `Al completarlo todo ganas el ${COCHES[COCHE_INVENCIBLE].nombre}, el único coche invencible.`)); return c;
  }
  /** Las cinco piezas que Guayarmina sacó de su coche */
  function piezasGuayarmina() {
    const mias = MAESTRAS.filter(k => tieneLegendaria(e.bolsa, k)), c = nodo('div', undefined, 'atajos'), L = nodo('p', undefined, 'huecos'); for (const k of MAESTRAS) L.append(nodo('i', mias.includes(k) ? LEGENDARIAS[k].nombre : '?', mias.includes(k) ? 'si' : ''));
    c.append(nodo('b', `Piezas de Guayarmina: ${mias.length} de ${MAESTRAS.length}`), L, nodo('p', mias.length === MAESTRAS.length ? `Su coche, el ${COCHES[COCHE_LEGENDARIO].nombre}, es tuyo.` : `Son legendarias y valen para todos tus coches. Con las cinco ganas su coche, el ${COCHES[COCHE_LEGENDARIO].nombre}.`)); return c;
  }
  /** Los pasos de una misión, numerados */
  function comoSeHace(q) { const c = nodo('div', undefined, 'atajos'), l = nodo('ol', undefined, 'como-pasos'); for (const p of planDe(q)) l.append(nodo('li', p)); c.append(nodo('b', 'Cómo se hace'), l); return c; }
  /** La serie de desafíos que se mira: la elegida, o la primera que falta por completar */
  let serieVista = null; const enSerie = () => serieVista || Object.keys(CLASES_DESAFIO).find(k => !serie(e, k).hecha) || 'radar';
  function pintarCalle() {
    const conEncargos = abierto(e, 'encargos'), cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', 'Para hacer entre carrera y carrera', 'sobre'), nodo('h2', 'En la calle')); lado.replaceChildren(cab, camino100());
    if (conEncargos) lado.append(nodo('p', 'Tablón de encargos', 'rotulo')); const T = nodo('div', undefined, 'pruebas');
    for (const W of conEncargos ? tablon(e) : []) {
      const C = CLASES_ENCARGO[W.clase], suyo = faena?.i === W.i, b = fila(C.icono, C.color, `${C.nombre}: ${W.nombre}`, `${W.nota} De ${TIENDAS[W.de].nombre} a ${TIENDAS[W.a].nombre}. ${C.como}`, suyo ? 'En marcha' : `+${miles(W.paga)}`, () => suyo ? alDejar?.() : alEncargo?.(W), suyo ? 'va' : ''); T.append(b);
    }
    if (conEncargos) lado.append(T, nodo('p', faena ? 'Toca el que está en marcha para dejarlo.' : `Cada ${CADA_VALE} encargos, un vale para mejorar a alguien de tu banda. Llevas ${e.calle.encargos}.`, 'como'));
  }
  function pintarDesafios() {
    const n = estrellas(e), sigue = HITOS_ESTRELLAS.find(H => H.pide > n); cabeza('Se hacen de paso, sin parar', 'Desafíos', TUYO); lado.append(camino100());
    const c = nodo('div', undefined, 'atajos'), av = nodo('span', undefined, 'barra'), i = nodo('i'); i.style.width = `${n / TOPE_ESTRELLAS * 100}%`; av.append(i);
    c.append(nodo('b', `Desafíos: ${n} de ${TOPE_ESTRELLAS} ★`), av, nodo('p', sigue ? abierto(e, 'equipo') ? `Con ${sigue.pide} ★: ${sigue.txt}.` : 'Las estrellas traerán premios cuando tengas tu propia banda.' : 'Los tienes todos.')); lado.append(c);
    const S = nodo('div', undefined, 'series'); S.setAttribute('role', 'group'); S.setAttribute('aria-label', 'Serie de desafíos'); for (const [k, C] of Object.entries(CLASES_DESAFIO)) { const Z = serie(e, k), b = nodo('button', undefined, Z.hecha ? 'hecha' : ''); b.type = 'button'; b.style.setProperty('--c', C.color); b.innerHTML = icono(C.modo); b.append(nodo('b', C.nombre), nodo('em', `${Z.van}/${Z.de}`)); b.setAttribute('aria-pressed', k === enSerie()); b.onclick = () => { serieVista = k; const y = lado.scrollTop; pintar(); lado.scrollTop = y; }; S.append(b); } lado.append(S);
    for (const [k, C] of Object.entries(CLASES_DESAFIO)) { if (k !== enSerie()) continue;
      const l = nodo('div', undefined, 'pruebas'), suyos = retos.filter(s => s.D.clase === k), Z = serie(e, k), L = Object.values(LEGENDARIAS).find(x => x.de === k), da = nodo('p', Z.hecha ? `Serie completa: ya tienes ${L.nombre}.` : `Con dos estrellas en todos ganas una pieza legendaria: ${L.nombre}. Llevas ${Z.van} de ${Z.de}.`, 'como leg'); lado.append(nodo('p', C.texto, 'como'), da);
      for (const s of suyos) { const q = estrellasDe(e, s.id), m = e.calle.mejor[s.id]; l.append(fila(s.modo, q === 3 ? TUYO : s.color, `${s.nombre} ${dibuja(q)}`, `${m === undefined ? 'Sin marca' : `Tu marca: ${enCifra(s.D, m)}`}${q < 3 ? ` · Siguiente: ${enCifra(s.D, s.D.marcas[q])}` : ''}`, faltan(s), () => irA(s), destino?.id === s.id ? 'va' : '')); }
      lado.append(l);
    }
  }

  /** La secundaria de ahora, en grande, con cómo se hace; las apuestas de cada distrito, y las secundarias hechas y por venir, sin destripar de qué van */
  function pintarSecundarias() {
    const S = secundariaDe(e), hechas = SECUNDARIAS.filter(q => e.camino.sec.includes(q.id)), quedan = SECUNDARIAS.length - hechas.length - (S ? 1 : 0), A = sitios.filter(s => s.apuesta); cabeza(`${hechas.length} de ${SECUNDARIAS.length} conseguidas`, 'Secundarias y apuestas', '#62e86b');
    if (S) { const c = nodo('div', undefined, 'sec-carta'), f = nodo('i', undefined, 'sec-foto'); if (S.leyenda) f.append(fotoPieza(S.leyenda)); else f.innerHTML = icono(S.icono); c.append(nodo('p', 'Misión secundaria', 'sobre'), f, nodo('h2', S.titulo), nodo('p', S.txt, 'lugar'), irEnCoche(S.id, sitioSec())); lado.append(c, comoSeHace(S)); } else if (quedan) lado.append(nodo('p', 'Ahora no hay ninguna misión secundaria. Saldrá otra cuando corras más copas.', 'como'));
    lado.append(nodo('p', 'Carreras de apuestas', 'rotulo'), nodo('p', A.length ? 'Uno contra uno. Tú eliges cuánto te juegas al llegar. Con cada copa cambian los rivales.' : 'Ya has corrido todas las de esta semana. Habrá más cuando acabes la copa.', 'como'));
    const l = nodo('div', undefined, 'pruebas'); for (const s of A) { const Q = prueba(e, s.id), R = Q.apuesta.revancha, C = CORREDOR_DE[s.quien], b = fila('apuesta', BANDAS[s.banda].color, `${C.nombre} · ${DISTRITOS[s.banda]}`, R ? `Tiene tu ${COCHES[R].nombre}. Gánale y lo recuperas.` : `${MODOS[Q.modo].nombre} en ${ruta(Q.circuito).nombre}. Lleva un ${COCHES[Q.elenco[0].coche].nombre}.`, faltan(s), () => irA(s), destino?.id === s.id ? 'va' : ''); b.prepend(logo(s.banda)); l.append(b); } lado.append(l);
    if (hechas.length) { const H = nodo('div', undefined, 'pruebas'); for (const q of hechas) H.append(fila(q.icono, TUYO, q.titulo, q.leyenda ? 'Pieza legendaria: vale para todos tus coches.' : q.pieza ? 'Pieza del Alisio conseguida.' : 'Hecha.', '', () => {}, 'hecha')); lado.append(nodo('p', 'Conseguidas', 'rotulo'), H); }
    if (quedan) lado.append(nodo('p', quedan === 1 ? 'Queda una por descubrir. Saldrá cuando corras más copas.' : `Quedan ${quedan} por descubrir. Salen de una en una, según corres copas.`, 'como'));
    const van = piezasDe(e), al = nodo('div', undefined, 'atajos'), fichas = nodo('p', undefined, 'huecos'); for (const [k, n] of Object.entries(PIEZAS)) fichas.append(nodo('i', n, van.includes(k) ? 'si' : '')); al.append(nodo('b', `El Alisio: ${van.length} de 5 piezas`), fichas, nodo('p', van.length === 5 ? 'Anda otra vez, y es tuyo.' : 'Cada una mejora ya el coche que llevas. Con las cinco, el Alisio es tuyo.')); lado.append(al, piezasGuayarmina());
  }

  function pintarTiendas() {
    const desc = Math.round(bonusBanda(e).descuentoTaller * 100);
    const l = nodo('div', undefined, 'pruebas'), cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', desc ? `Tu banda te da −${desc} % en taller y coches` : 'Toca cualquier tienda para marcar la ruta GPS', 'sobre'), nodo('h2', 'Tiendas y Servicios'));
    for (const k of Object.keys(OFRECE)) {
      const s = deTipo(k);
      if (s) l.append(fila(k, s.color, s.corto, OFRECE[k], faltan(s), () => alIr(s.id), destino?.id === s.id ? 'va' : ''));
    }
    lado.replaceChildren(cab, l);
  }

  /** Todo lo que se ha abierto, explicado. Arriba, las hojas grandes de la temporada */
  function pintarGuia() {
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', 'Lo que has descubierto hasta ahora. Irá creciendo contigo.', 'sobre'), nodo('h2', 'Guía'));
    lado.replaceChildren(cab); if (alExplicar && !empezando(e)) { const b = nodo('button', 'Ver cómo funciona la temporada', 'correr'); b.type = 'button'; b.onclick = () => alExplicar(['calendario', 'clases', 'crono', 'caza', 'ranking', 'grandes', 'bandas', ...(abierto(e, 'apuestas') ? ['apuestas', 'secundarias'] : []), ...(abierto(e, 'desafios') ? ['desafios'] : [])]); lado.append(b); }
    for (const sec of guiaDe(e)) {
      lado.append(nodo('p', sec.titulo, 'rotulo'));
      const grid = nodo('div', undefined, 'guia-lista');
      for (const it of sec.items) {
        const row = nodo('div', undefined, 'guia-item');
        const ic = nodo('i', undefined, 'guia-ico'); ic.style.setProperty('--c', it.color); ic.innerHTML = icono(it.icono);
        const tx = nodo('div'); tx.append(nodo('b', it.nombre), nodo('small', it.texto)); if (it.como) tx.append(nodo('small', it.como, 'como-se'));
        row.append(ic, tx);
        grid.append(row);
      }
      lado.append(grid);
    }
  }

  function atajos() {
    const n = e.atajos.length, c = nodo('div', undefined, 'atajos'), b = nodo('b', `Atajos: ${n} de ${CUANTOS}`), av = nodo('span', undefined, 'barra'), i = nodo('i');
    i.style.width = `${n / CUANTOS * 100}%`; av.append(i); b.insertAdjacentHTML('afterbegin', icono('atajo')); c.append(b, av);
    c.append(nodo('p', n === CUANTOS ? `${TROFEO.logro}: el ${TROFEO.nombre} es tuyo.` : 'Los atajos descubiertos salen con puntos dorados. Encuéntralos todos para ganar el Drago.'));
    return c;
  }

  /** Una copa por dentro, antes de elegirla: quién la organiza, qué da, sus carreras y quién la corre */
  function pintarFicha() {
    if (!sel) return pintarResumen();
    const C = copaDe(e, cat()), K = COPAS[C.cat], B = BANDAS[C.banda], atras = nodo('button', '‹ Volver', 'atras'); atras.type = 'button'; atras.onclick = () => elegir(null); lado.style.setProperty('--c', K.color);
    const cab = nodo('div', undefined, 'cab copa-cab'), tr = nodo('i', undefined, 'cab-trofeo'), cl = nodo('p', TIPOS[C.tipo].nombre, 'cab-clase'); tr.innerHTML = trofeo(K.color, C.banda); cl.insertAdjacentHTML('afterbegin', icono(TIPOS[C.tipo].icono)); cab.append(tr, nodo('p', B ? `Organiza ${B.nombre}` : 'Ciudad Circuito', 'sobre'), nodo('h2', C.nombre), cl); lado.replaceChildren(atras, cab);
    const T = TIPOS[C.tipo], como = nodo('p', `${T.corto} ${T.gana}`, 'como'), ver = nodo('button', '¿Cómo funciona?', 'explica'); ver.type = 'button'; ver.onclick = () => alExplicar?.([C.tipo]);
    lado.append(irEnCoche('copa:' + C.cat), como, ...(alExplicar && C.cat !== 'camp' ? [ver] : []), nodo('p', 'Quién puede correrla', 'rotulo'), nodo('p', K.texto, 'como'), nodo('p', 'Puntos en el Ranking para el podio', 'rotulo'), podio(C.cat), nodo('p', `Ganarla paga ${miles(K.premio)}, y cada carrera paga aparte.`, 'como'));
    if (B && ['1000', 'grande'].includes(C.cat) && !e.rendidas.includes(C.banda)) lado.append(nodo('p', `Si la ganas, ${B.jefe} te da su coche: el ${COCHES[COCHE_DE[C.banda]].nombre}.`, 'como leg'));
    lado.append(nodo('p', `Las ${C.carreras.length} carreras`, 'rotulo'), carrerasDe(C)); if (B) lado.append(nodo('p', `${B.nombre}: ${CARACTER[C.banda].corren}`, 'como'));
    if (e.liga.copa) comoVa(C); else { const P = prueba(e, 'copa:' + C.cat), T = tablaRanking(e), l = nodo('div', undefined, 'rank-lista'), I = inscritos(e, C).map(id => T.find(f => f.id === id)).sort((a, b) => a.puesto - b.puesto); for (const f of I) { const r = nodo('div', undefined, 'rank-row'), n = nodo('span', undefined, 'rank-info'); n.append(nodo('strong', f.nombre), nodo('small', `${BANDAS[f.banda]?.nombre || 'Sin banda'}`)); r.append(nodo('b', `#${f.puesto}`, 'rank-pos')); if (BANDAS[f.banda]) r.append(logo(f.banda)); r.append(n); l.append(r); } lado.append(niveles(P), nodo('p', 'Inscritos', 'rotulo'), l); }
  }

  function pintar() {
    if (sel && copaDe(e, cat())?.cat !== cat()) sel = null; const antes = visto, y = lado.scrollTop; pintarMapa(); pintarFicha(); lado.scrollTop = antes === visto ? y : 0;
  }

  return {
    mostrar(estado, pruebaId = null, info = {}) {
      e = estado; sel = pruebaId; visto = null; aqui = info.yo || null; destino = info.destino || null;
      h = info.h; retos = info.desafios || []; faena = info.encargo || null; quien = null; sitios = info.sitios || []; tiendas = sitios.filter(s => s.clase === 'tienda');
      camino = info.camino; caminos = new Map();
      if (!pruebaId) apartado = info.tab && SE_ABRE[info.tab]?.(e) ? info.tab : 'temporada';
      pintar();
    },
    get elegida() { return sel; }, get pestana() { return apartado; },
  };
}

/** Lo que ha pasado tras una prueba, en frases cortas para la hoja de resultados */
export function contar(e, pasa) {
  const L = [], bien = txt => L.push({ bien: true, txt }), mal = txt => L.push({ mal: true, txt });
  for (const q of pasa) {
    if (q.tipo === 'copa' && q.clase === 'crono') L.push({ bien: q.pasa || q.puesto <= 3 && !q.corte, mal: !q.pasa && !!q.corte, txt: q.pasa ? 'Pasas a la final.' : q.corte ? 'No pasas a la final.' : `Acabas la final en el puesto ${q.puesto}.` });
    else if (q.tipo === 'copa' && q.clase === 'caza') { if (!q.duelo.pata) L.push({ bien: q.gana, txt: 'Falta la otra mitad: ahora atacas.' }); else L.push({ bien: q.duelo.gana, mal: !q.duelo.gana, txt: q.duelo.gana ? 'Ganas el cruce.' : 'Pierdes el cruce.' }); } else if (q.tipo === 'copa') L.push({ bien: q.pts > 0, txt: q.pts ? `Sumas ${q.pts} ${q.pts === 1 ? 'punto' : 'puntos'} para la copa.` : 'Esta carrera no suma puntos: solo puntúan los tres primeros.' });
    if (q.tipo === 'apuesta') L.push(...q.frases);
    if (q.tipo === 'secundaria') { const S = secundaria(q.id); bien(q.leyenda ? `${S.titulo}: conseguido. Vale para todos tus coches.` : q.vales ? `Tu banda gana ${q.vales} vales de entrenamiento.` : `${S.titulo}: conseguido.`); }
    if (q.tipo === 'paso' && q.id === 'rival:nieves') bien('Has ganado tu primera carrera. Ahora, al taller.');
    if (q.tipo === 'mision' && CORREDOR_DE[q.quien]) { const que = [q.dinero && `+${miles(q.dinero)}`, q.vales && 'un vale', q.contratos && 'un contrato'].filter(Boolean).join(' · '); if (q.bien) bien(`${CORREDOR_DE[q.quien].nombre} vuelve de «${MISIONES[q.id].nombre}»: ${que}.`); else mal(`${CORREDOR_DE[q.quien].nombre} vuelve de «${MISIONES[q.id].nombre}» con las manos vacías.`); }
    if (q.tipo === 'fichable' && CORREDOR_DE[q.quien]) bien(`${CORREDOR_DE[q.quien].nombre} acepta unirse a tu banda.`);
  }
  return L;
}
