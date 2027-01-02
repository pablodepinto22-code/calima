// GPS y Centro de Mando de Calima (sin territorios):
// Ranking dinámico de 100 corredores, 6 Bandas en pirámide de 4 pisos, Mi Banda de 4 pisos,
// Temporada Profesional de Ciudad Circuito (10 carreras por puntos), Tiendas y Guía Exhaustiva de Menús.
import { CUANTOS, lineaDe, TROFEO } from './atajos.js';
import { crearCallejero } from './callejero.js';
import { detalle, objetivo, OFRECE } from './objetivo.js';
import { bosquejo } from './trazado.js';
import { premio } from './economia.js';
import { clase, rotulo } from './niveles.js';
import { ISLOTE, LAMINA } from './territorios.js';
import {
  BANDAS, BANDAS_ORDEN, bonusBanda, campeon, colorBandaDe, CORREDOR_DE, estadoAscenso, FINALISIMA,
  nombreRango, piramideBanda, proxima, proximaRonda, prueba, puedeRetar, puestoJugador,
  reiniciarTemporada, repetida, rivalesDisponibles, ROLES, rondasHechas, socio, tablaRanking,
  temporadaCompleta, terminada, TOP_PRO, TOTAL_RANKING,
} from './conquista.js';
import {
  COLORES_BANDA, costeMejoraMiembro, despedirPiloto, EMBLEMAS_BANDA, fundarBanda, INFO_PISOS,
  MAX_MIEMBROS, MAX_POR_PISO, mejorarMiembro, miembrosPorPiso, moverPisoMiembro, NOMBRES_BANDA,
  tablaCampeonato,
} from './banda.js';
import { guiaDe } from './tutoriales.js';
import { LEGENDARIAS, MAESTRAS } from './componentes.js';
import { tieneLegendaria } from './economia.js';
import { cien, COCHE_INVENCIBLE, COCHE_LEGENDARIO } from './premios.js';
import { abiertas, abierto, CAPITULOS, enHistoria, lasSecundarias, pasoDe, PASOS, PIEZAS, planDe, secundaria, secundariaDe, seguirPaso } from './camino.js';
import { AGUANTE, BAJA, BAJA_RETO, hayRetos, HITOS, PLAZA, prima, retosDe, talonDe } from './puestos.js';
import { serie, CLASES_DESAFIO, dibuja, enCifra, estrellas, estrellasDe, HITOS_ESTRELLAS, TOPE_ESTRELLAS } from './desafios.js';
import { CADA_VALE, CLASES_ENCARGO, tablon } from './encargos.js';
import { acierto, fuera, mandar, MAX_FUERA, MISIONES, pega } from './misiones.js';
import { TIENDAS } from './lugares.js';
import { TESTIMONIOS, testimonios } from './caso.js';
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
const vueltasDe = P => P.vueltas === 1 ? 'Una vuelta' : `${P.vueltas} vueltas`;

function como(P) {
  const n = P.elenco.length;
  return {
    circuito: `${vueltasDe(P)} contra ${n} rivales. Queda primero.`,
    travesia: `De un punto a otro contra ${n} rivales. Queda primero.`,
    eliminacion: 'Cada pocos segundos cae quien va en cola. Aguanta hasta el final.',
    radares: 'Suma más velocidad que nadie al pasar por los radares.',
    puertas: 'Pasa por todas las puertas antes de que se acabe el tiempo.',
    crono: 'Una vuelta contra el reloj. Vale con la plata.',
    tropel: P.equipoPuntos ? 'Carrera de bandas: tú y tu compañero sumáis puntos juntos.' : `Parrilla llena contra ${n} rivales. Queda primero.`,
    caza: `${P.elenco[0]?.nombre || 'Tu rival'} sale con ventaja. Adelántalo antes de la meta.`,
    duelo: 'Uno contra uno. Sales detrás: adelanta y abre hueco hasta ganar.',
  }[P.modo] || '';
}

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
    // Sin territorios coloreados sobre la isla principal: solo destaca el circuito de Ciudad Circuito
    for (const T of dibujo.tierras) {
      const p = trazo(T.d);
      if (!laminas.length) { g.fillStyle = '#8fae62'; g.fill(p); }
      g.globalAlpha = T.puesta ? .22 : cerca ? .12 : .20;
      g.fillStyle = T.color; g.fill(p); g.globalAlpha = 1;
      g.setLineDash(T.cerrada ? [10 * u, 7 * u] : []);
      g.strokeStyle = T.puesta ? '#fff' : TINTA;
      g.lineWidth = (T.puesta ? 5 : 2.5) * u;
      g.stroke(p);
    }
    g.setLineDash([]);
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
  ['historia', 'Historia', 'tu'],
  ['hacer', 'Ranking', 'duelo'],
  ['secundarias', 'Secundarias', 'caja'],
  ['desafios', 'Desafíos', 'radares'],
  ['calle', 'Calle', 'atajo'],
  ['bandas', 'Bandas', 'cara'],
  ['mibanda', 'Mi Banda', 'equipo'],
  ['tiendas', 'Tiendas', 'taller'],
  ['guia', 'Guía', 'mando'],
];

/** Las pestañas se abren con la historia: cada una sale cuando se explica lo que lleva dentro */
const SE_ABRE = { historia: e => !e.camino.libre && e.ronda === 1, hacer: e => !enHistoria(e) || hayRetos(e), secundarias: e => !!secundariaDe(e) || e.camino.sec.length > 0, desafios: e => abierto(e, 'desafios'), calle: e => abierto(e, 'encargos'), bandas: e => !enHistoria(e), mibanda: e => abierto(e, 'equipo'), tiendas: e => abierto(e, 'taller'), guia: () => true };
const metros = d => d < 950 ? `${Math.max(10, Math.round(d / 10) * 10)} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
const largoDe = L => { let l = 0; for (let i = 1; i < L.length; i++) l += hipo(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return l; };
const nombrePilotoCamp = id => id === 'tu' ? 'Tú' : CORREDOR_DE[id]?.nombre || id;

export function crearMapaIsla(raiz, { alIr, alCorrer = null, cara = null, pestanas = null, alCambiar = null, alEncargo = null, alDejar = null }) {
  let aqui = null, sitios = [], tiendas = [], retos = [], faena = null, quien = null, destino = null, h = null, e = null, sel = null, visto = null;
  let apartado = 'historia', filtroRank = 'disp', bandaSel = 'risco', camino = () => [], caminos = new Map(), meta = null;
  const lam = crearLamina(raiz, {
    alYo: () => aqui && lam.encuadrar([aqui.x - 260, aqui.z - 260, aqui.x + 260, aqui.z + 260]),
    alTocar: z => { if (z === 'circuito' && terminada(e)) subir(); },
  });
  const lado = nodo('div', undefined, 'ficha'); raiz.append(lado);

  const enFinal = () => sel === 'vuelta' || !!sel?.startsWith('camp.');
  const rivalSelId = () => sel?.startsWith('rival:') ? sel.slice(6) : null;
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

  const subir = () => elegir(proximaRonda(e).id);

  function pintarMapa() {
    const O = objetivo(h, e), comprar = apartado === 'tiendas' && !sel;
    const rid = rivalSelId();
    const P = sel ? prueba(e, sel) : null, guion = enHistoria(e);
    const R = P ? pista(P.circuito, P.desde || 0) : null;
    meta = sitioDe(sel || (comprar && destino ? destino.id : destino?.id || O.id)) || (sel ? null : sitioDe(O.id));
    for (const [id, b] of botones) { b.hidden = !SE_ABRE[id](e); b.setAttribute('aria-pressed', !sel && id === apartado); }

    // SIN territorios sobre la isla: únicamente el recinto de Ciudad Circuito
    const dibujo = {
      tierras: [
        { id: 'circuito', d: ISLOTE.d, color: campeon(e) ? TUYO : FINALISIMA.color, puesta: enFinal(), cerrada: !terminada(e) },
      ],
      atajos: e.atajos.map(sendaDe),
      pista: R || null,
      via: comprar && !destino?.tienda ? null : viaA(meta),
    };

    const L = [];
    // Marcador de Ciudad Circuito (Temporada Pro al entrar en el Top 10)
    {
      const abierta = terminada(e), pYo = puestoJugador(e);
      const b = nodo('button', undefined, `chapa cima${enFinal() ? ' puesta' : ''}${abierta ? '' : ' cerrada'}`), p = nodo('span');
      b.type = 'button'; b.style.setProperty('--c', campeon(e) ? TUYO : FINALISIMA.color);
      const r = nodo('b', FINALISIMA.nombre); r.insertAdjacentHTML('afterbegin', icono('final')); b.append(r);
      p.append(nodo('em', guion ? abierta ? 'Capítulo 8' : 'Se abre en el capítulo 8' : abierta ? `${rondasHechas(e)}/10 rondas` : pYo > TOTAL_RANKING ? 'Entra en Top 10' : `Eres #${pYo} · Top 10`));
      b.append(p); b.disabled = !abierta || guion; b.onclick = subir;
      L.push({ n: b, x: ISLOTE.x, z: ISLOTE.z, puesta: true, borde: true });
    }

    // En la pestaña de desafíos, sus pruebas en vez de los rivales; en la de secundarias, solo la suya
    const enCalle = apartado === 'desafios' && !sel, enSec = apartado === 'secundarias' && !sel;
    if (enCalle) for (const s of retos) { if (s.D.clase !== enSerie()) continue; // una serie cada vez: las 42 juntas no se entienden
      const n = estrellasDe(e, s.id), a = nodo('button', undefined, `cita reto${n === 3 ? ' hecha' : ''}`);
      a.type = 'button'; a.style.setProperty('--c', n === 3 ? TUYO : s.color); a.innerHTML = icono(s.modo);
      a.setAttribute('aria-label', `${s.nombre} · ${n} de 3`); a.onclick = () => irA(s);
      L.push({ n: a, s: true, x: s.x, z: s.z });
    }

    // Pines de rivales activos sobre el mapa (disponibles ahora mismo)
    if (!enFinal() && !enCalle) {
      if (!enSec)
      for (const s of sitios.filter(q => q.clase === 'prueba' && (q.rivalId || q.historia))) {
        if (guion && s === meta) continue; // ya lleva la bandera
        const a = nodo('button', undefined, `cita${s.id === sel ? ' puesta' : ''}${s.hecha ? ' hecha' : ''}`);
        a.type = 'button';
        a.style.setProperty('--c', s.color);
        a.innerHTML = icono(s.jefe ? 'cara' : s.modo);
        a.setAttribute('aria-label', `${s.nombre} · ${s.donde}`);
        a.setAttribute('aria-pressed', s.id === sel);
        a.onclick = () => guion && s.historia ? (seguirPaso(e, s.id), irA(s)) : elegir(s.id);
        L.push({ n: a, s: true, x: s.x, z: s.z });
      }
      // La secundaria del momento: como mucho una, y siempre en verde, más grande que lo demás y con su nombre
      const S = secundariaDe(e), s = S && sitioDe(S.desafio || S.id);
      if (s && s !== meta && (apartado === 'historia' || apartado === 'secundarias')) {
        const a = nodo('button', undefined, 'cita sec'); a.type = 'button'; a.style.setProperty('--c', '#62e86b'); a.innerHTML = icono(S.icono);
        a.append(nodo('b', 'Secundaria')); a.setAttribute('aria-label', S.titulo); a.onclick = () => alIr(S.id); L.push({ n: a, s: true, x: s.x, z: s.z });
      }
      // Si el jugador seleccionó un rival desde la lista que no estaba en los 20 pines de la calle, mostrar su salida en el mapa
      if (rid && !sitioDe(sel) && R) {
        const C = CORREDOR_DE[rid];
        const a = nodo('button', undefined, 'cita puesta');
        a.type = 'button'; a.style.setProperty('--c', C?.banda ? BANDAS[C.banda].color : TUYO);
        a.innerHTML = icono(C?.piso === 4 ? 'cara' : C?.modo || 'circuito');
        a.onclick = () => elegir(sel);
        L.push({ n: a, s: true, x: R.x, z: R.z });
      }
    }

    // Pines de las 10 rondas de Ciudad Circuito cuando estás mirando la Temporada
    if (enFinal()) {
      for (const q of FINALISIMA.pruebas) {
        const S = pista(q.circuito, q.desde || 0), hecha = !!(e.campeonato?.rondas?.[q.id] || e.hechas[q.id]);
        const a = nodo('button', undefined, `cita${q.id === sel ? ' puesta' : ''}${hecha ? ' hecha' : ''}`);
        a.type = 'button'; a.style.setProperty('--c', hecha ? TUYO : FINALISIMA.color);
        a.innerHTML = icono(q.modo); a.setAttribute('aria-label', q.nombre); a.setAttribute('aria-pressed', q.id === sel);
        a.onclick = () => elegir(q.id);
        const cerca = L.filter(m => m.s && hipo(m.x - S.x, m.z - S.z) < 70).length;
        L.push({ n: a, s: true, x: S.x + cerca * 62, z: S.z - cerca * 40 });
      }
    }

    // Tiendas
    if (!sel) {
      for (const s of [...tiendas].sort((a, b) => (b.tienda === 'taller') - (a.tienda === 'taller') || (a.tienda === 'gasolina') - (b.tienda === 'gasolina'))) {
        const a = nodo('button', undefined, 'puesto-t'), m = { n: a, t: true, ver: comprar ? null : k => k > .42, taller: s.tienda === 'taller', x: s.x, z: s.z };
        a.type = 'button'; a.style.setProperty('--c', s.color); a.title = s.nombre; a.setAttribute('aria-label', `Ir a ${s.nombre}`);
        a.innerHTML = icono(s.tienda); a.onclick = () => m.junta ? lam.aqui(m) : alIr(s.id);
        L.push(m);
      }
    }

    if (meta && !(comprar && !destino?.tienda)) {
      const n = nodo('i', undefined, `bandera${sel ? '' : ' late'}`);
      n.style.setProperty('--c', meta.clase === 'tienda' ? meta.color : '#ffc21a');
      n.innerHTML = icono(iconoDe(meta));
      if (!alLado(meta)) n.append(nodo('b', sel && meta !== destino ? 'Aquí' : 'Ve aquí'));
      L.push({ n, t: true, fijo: true, meta: true, x: meta.x, z: meta.z });
    }
    if (aqui) {
      const a = nodo('i', undefined, 'aqui');
      a.style.setProperty('--g', `${(180 - aqui.rumbo * 180 / Math.PI).toFixed(0)}deg`);
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 19-8-5-8 5z"/></svg><b>Tú</b>';
      L.push({ n: a, t: true, fijo: true, yo: true, x: aqui.x, z: aqui.z });
    }

    lam.poner(L, dibujo);
    const ahora = sel || 'isla:' + apartado;
    if (visto === ahora) return;
    const primera = visto === null, P0 = aqui ? [[aqui.x, aqui.z]] : [], caja = L2 => [Math.min(...L2.map(q => q[0])), Math.min(...L2.map(q => q[1])), Math.max(...L2.map(q => q[0])), Math.max(...L2.map(q => q[1]))];
    visto = ahora;
    const ver = ya => sel && R ? lam.encuadrar(R.caja, ya) : apartado === 'secundarias' && aqui && sitioSec() ? lam.encuadrar(caja([...P0, [sitioSec().x, sitioSec().z], ...viaA(sitioSec())]), ya) : (apartado === 'hacer' || apartado === 'historia') && meta && aqui ? lam.encuadrar(caja([...P0, [meta.x, meta.z], ...viaA(meta)]), ya) : apartado === 'tiendas' && aqui ? lam.encuadrar([aqui.x - 900, aqui.z - 700, aqui.x + 900, aqui.z + 700], ya) : lam.todo(ya);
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
    if (apartado === 'historia') return pintarHistoria();
    if (apartado === 'hacer') return pintarRanking();
    if (apartado === 'secundarias') return pintarSecundarias();
    if (apartado === 'desafios') return pintarDesafios();
    if (apartado === 'calle') return pintarCalle();
    if (apartado === 'bandas') return pintarBandas();
    if (apartado === 'mibanda') return pintarMiBanda();
    if (apartado === 'tiendas') return pintarTiendas();
    return pintarGuia();
  }

  /** La historia: qué toca ahora, la única secundaria del momento y lo que llevas reunido */
  function pintarHistoria() {
    const q = pasoDe(e), S = secundariaDe(e), C = CAPITULOS[(q?.cap || CAPITULOS.length) - 1], O = objetivo(h, e);
    lado.style.setProperty('--c', C.banda ? BANDAS[C.banda].color : '#ffc21a'); lado.replaceChildren();
    const cab = nodo('div', undefined, 'cab'); cab.append(nodo('p', q ? `Capítulo ${C.n} de ${CAPITULOS.length}` : 'Historia completa', 'sobre'), nodo('h2', q ? C.titulo : 'La isla es tuya')); lado.append(cab, nodo('p', q ? C.resumen : 'Has contado toda la verdad. Ahora, corre contra quien quieras.', 'como'));
    if (q) {
      const t = nodo('div', undefined, 'toca-ya'), d = nodo('div'), corre = q.tipo === 'carrera' || q.tipo === 'final', P = corre ? prueba(e, q.id) : null, otras = abiertas(e).filter(x => x !== q);
      if (O.quien && cara) { const f = nodo('img', undefined, 'cara-p'); f.alt = ''; t.append(f); retrato(f, O.quien); } else { const f = nodo('i', undefined, 'cara-p'); f.innerHTML = icono(O.icono); t.append(f); }
      d.append(nodo('p', 'Ahora', 'sobre'), nodo('h2', q.titulo), nodo('p', q.txt, 'lugar')); t.append(d); lado.append(t);
      if (P) { lado.append(nodo('p', `${MODOS[P.modo].nombre}. ${como(P)}`, 'como')); if (!P.marcas) lado.append(niveles(P)); if (P.rivales - P.tuyo > 12) lado.append(nodo('p', 'Su coche corre bastante más que el tuyo. Una pieza nueva en el taller ayuda.', 'como mal')); }
      const acc = nodo('div', undefined, 'rank-acc'), s = sitioDe(q.desafio || q.id), ir = nodo('button', s && !alLado(s) ? `Ir en coche (${faltan(s)})` : 'Ir en coche', 'sec-pill'); ir.type = 'button'; ir.onclick = () => alIr(q.id); acc.append(ir);
      if (P) { const ya = nodo('button', 'Correr ya', 'correr'); ya.type = 'button'; ya.onclick = () => (alCorrer || alIr)(q.id); acc.append(ya); } lado.append(acc);
      if (!corre && planDe(q)) lado.append(comoSeHace(q));
      if (otras.length) { const l = nodo('div', undefined, 'pruebas'); for (const x of otras) { const O2 = detalle(e, x.id); l.append(fila(O2.icono, '#ffc21a', x.titulo, x.txt, faltan(sitioDe(x.desafio || x.id)), () => { seguirPaso(e, x.id); alCambiar?.(); lado.scrollTop = 0; pintar(); })); } lado.append(nodo('p', otras.length > 1 ? 'También puedes hacer ya estas misiones. Toca una para seguirla' : 'También puedes hacer ya esta misión. Tócala para seguirla', 'rotulo'), l); }
      const T = PASOS.filter(x => x.cap === q.cap), l = nodo('ol', undefined, 'pasos-cap'), ya = abiertas(e); for (const x of T) l.append(nodo('li', x.titulo, e.camino.hechos.includes(x.id) ? 'hecho' : ya.includes(x) ? 'ahora' : '')); lado.append(nodo('p', 'Este capítulo', 'rotulo'), l);
    }
    if (S) { const l = nodo('div', undefined, 'pruebas'); l.append(fila(S.icono, '#62e86b', S.titulo, 'Misión secundaria. Míralo en la pestaña Secundarias.', '', () => { apartado = 'secundarias'; lado.scrollTop = 0; pintar(); })); lado.append(nodo('p', 'Secundaria', 'rotulo'), l); }
    const dicen = testimonios(e), sec = e.camino.sec;
    if (dicen.length || C.n > 1) {
      const caso = nodo('div', undefined, 'atajos'), fichas = nodo('p', undefined, 'huecos'); for (const c of CAPITULOS) if (c.banda) fichas.append(nodo('i', dicen.includes(c.banda) ? TESTIMONIOS[c.banda].titulo : '?', dicen.includes(c.banda) ? 'si' : ''));
      const ultimo = [...CAPITULOS].reverse().find(c => dicen.includes(c.banda)); caso.append(nodo('b', `Testimonios: ${dicen.length} de 6`), fichas, nodo('p', ultimo ? TESTIMONIOS[ultimo.banda].texto : 'Cada líder vio una parte de lo que pasó. Con los seis testimonios, toda la isla sabrá la verdad.')); lado.append(caso);
    }
    if (MAESTRAS.some(k => tieneLegendaria(e.bolsa, k)) || S?.leyenda) lado.append(piezasGuayarmina()); if (abierto(e, 'desafios')) lado.append(camino100());
    if (!e.camino.libre && (sec.length || S)) {
      const al = nodo('div', undefined, 'atajos'), fichas = nodo('p', undefined, 'huecos'), van = Object.entries(PIEZAS).filter(([k]) => sec.some(id => secundaria(id).pieza === k)).length; for (const [k, n] of Object.entries(PIEZAS)) { const si = sec.some(id => secundaria(id).pieza === k); fichas.append(nodo('i', n, si ? 'si' : '')); }
      al.append(nodo('b', `Tu Alisio: ${van} de 5 piezas`), fichas, nodo('p', 'Cada una la recuperas en una secundaria. Mejora ya el coche que llevas y deja tu Alisio listo para la final.')); lado.append(al);
    }
  }

  /** El Ranking durante la historia: dónde estás, qué te da subir, a quién puedes quitarle el sitio y quién quiere quitarte el tuyo */
  function pintarRetos() {
    const tabla = tablaRanking(e), yo = tabla.find(f => f.esJugador), cat = yo.categoria, T = talonDe(e), L = retosDe(e), H = HITOS.find(x => x.puesto < yo.puesto && !e.ranking.hitos.includes(x.puesto)); lado.style.setProperty('--c', cat.color);
    const c = nodo('div', undefined, 'rango-caja'); c.append(nodo('div', `Puesto ${yo.puesto} de ${TOTAL_RANKING} · ${cat.nombre}`, 'rango-tit'), nodo('small', prima(e) ? `Por tu puesto cobras un ${prima(e)} % más en cada carrera.` : 'Entre los 76 primeros cobras un 10 % más en cada carrera.')); if (H) c.append(nodo('small', `Al llegar al puesto ${H.puesto}: premio de ${miles(H.dinero)}.`)); lado.replaceChildren(c);
    lado.append(nodo('p', `Ganar una misión te sube y perderla te baja ${BAJA} puestos. La historia sigue igual: no pide ningún puesto. Solo la final guarda plaza a los ${PLAZA} primeros, y quien no esté corre una repesca.`, 'como'));
    const reto = (f, txt, va) => fila(f.modo, va ? '#ff6a5a' : '#ffc92e', `${f.puesto}. ${f.nombre}`, txt, va ? T.quedan === 1 ? 'Una carrera' : `Quedan ${T.quedan} carreras` : `+${yo.puesto - f.puesto}`, () => elegir('rival:' + f.id));
    if (T) { const l = nodo('div', undefined, 'pruebas'); l.append(reto(T, `Si no le ganas antes, te quita el puesto. ${MODOS[T.modo].nombre}.`, true)); lado.append(nodo('p', 'Te pisa los talones', 'rotulo'), l); }
    const l = nodo('div', undefined, 'pruebas'); for (const f of L) l.append(reto(f, `${MODOS[f.modo].nombre} en ${ruta(f.circuito).nombre}. Si ganas, te quedas con su puesto.`)); lado.append(nodo('p', `Retos: si pierdes, bajas ${BAJA_RETO} puestos`, 'rotulo'), L.length ? l : nodo('p', 'Por encima solo quedan los líderes y Vargas. Eso es cosa de la historia.', 'como'));
    const t = nodo('div', undefined, 'rank-lista'), i = tabla.indexOf(yo); for (const f of tabla.slice(Math.max(0, i - 5), i + 5)) { const r = nodo('div', undefined, `rank-row${f.esJugador ? ' yo' : ''}`), m = f.delta; r.append(nodo('b', `#${f.puesto}`, 'rank-pos'), nodo('i', m > 0 ? `▲${m}` : m < 0 ? `▼${-m}` : '·', `rank-mov${m > 0 ? ' up' : m < 0 ? ' dn' : ''}`)); const s = nodo('span', undefined, 'rank-info'); s.append(nodo('strong', f.nombre), nodo('small', f.esJugador ? COCHES[e.coche].nombre : f.banda ? BANDAS[f.banda].nombre : 'Sin banda')); r.append(s); t.append(r); } lado.append(nodo('p', 'La lista a tu alrededor', 'rotulo'), t);
  }

  /** Pestaña 1: Ranking dinámico de 100 corredores + Licencias de División + Revanchas + Modo Automático / Elegir rival */
  function pintarRanking() {
    if (enHistoria(e)) return pintarRetos();
    const tabla = tablaRanking(e);
    const yo = tabla.find(f => f.esJugador);
    const cat = yo.categoria;
    const asc = estadoAscenso(e);
    const O = objetivo(h, e);
    lado.style.setProperty('--c', cat.color);

    // Cabecera de tu puesto en el Ranking + requisitos de ascenso a la siguiente división
    const cajaRank = nodo('div', undefined, `rango-caja${asc.bloqueado ? ' frenado' : ''}`);
    const puestoTxt = yo.puesto > TOTAL_RANKING ? 'Fuera del Top 100' : `Puesto #${yo.puesto} de ${TOTAL_RANKING}`;
    const deltaTxt = yo.delta > 0 ? ` ▲${yo.delta}` : yo.delta < 0 ? ` ▼${Math.abs(yo.delta)}` : '';
    const rachaTxt = (e.racha || 0) >= 2 ? ` · 🔥 Racha ×${e.racha} (+${Math.min(25, e.racha * 5)} % R)` : '';
    cajaRank.append(
      nodo('div', `${puestoTxt}${deltaTxt} · ${cat.nombre}`, 'rango-tit'),
      nodo('small', `${miles(yo.respeto)} Respeto${rachaTxt}`),
    );
    if (asc.siguiente) {
      cajaRank.append(nodo('small', `Ascenso a ${asc.siguiente.nombre}: ${miles(asc.umbral)} R${asc.bloqueado ? ' · ¡Tope alcanzado!' : ''}`, 'rango-sub'));
      const trk = nodo('i', undefined, 'rango-bar'), fill = nodo('u'); fill.style.width = asc.pct + '%'; trk.append(fill); cajaRank.append(trk);
      const reqs = nodo('div', undefined, 'rank-reqs');
      for (const it of asc.items) {
        reqs.append(nodo('span', `${it.ok ? '✓' : '·'} ${it.lbl}: ${it.van}/${it.pide}`, it.ok ? 'ok' : ''));
      }
      cajaRank.append(reqs);
    } else {
      cajaRank.append(nodo('small', cat.texto));
      const trk = nodo('i', undefined, 'rango-bar'), fill = nodo('u'); fill.style.width = '100%'; trk.append(fill); cajaRank.append(trk);
    }

    // Selector Modo Automático vs Elegir rival manualmente
    const modoBar = nodo('div', undefined, 'modo-guia');
    const btnAuto = nodo('button', 'Modo: Automático', 'sec-pill'); btnAuto.type = 'button';
    btnAuto.setAttribute('aria-pressed', String(e.modoGuia !== 'manual'));
    btnAuto.onclick = () => { e.modoGuia = 'auto'; e.objetivoManual = null; alCambiar?.(); pintarRanking(); };
    const btnMan = nodo('button', 'Modo: Elegir rival', 'sec-pill'); btnMan.type = 'button';
    btnMan.setAttribute('aria-pressed', String(e.modoGuia === 'manual'));
    btnMan.onclick = () => { e.modoGuia = 'manual'; alCambiar?.(); pintarRanking(); };
    modoBar.append(btnAuto, btnMan);

    lado.replaceChildren(cajaRank, modoBar);

    // Revancha activa si un rival te derrotó recientemente
    const revFila = e.ranking?.revancha ? tabla.find(f => f.id === e.ranking.revancha) : null;
    if (revFila) {
      const bRev = nodo('button', undefined, 'rank-revancha'); bRev.type = 'button';
      bRev.append(
        nodo('b', `⚔ Revancha pendiente: #${revFila.puesto} ${revFila.nombre}`),
        nodo('small', 'Vencerlo limpia la derrota y paga +35 % de Respeto extra.'),
      );
      bRev.onclick = () => elegir('rival:' + revFila.id);
      lado.append(bRev);
    }

    // Si ya eres Top 10 Profesional: botón directo a la Temporada de 10 carreras de Ciudad Circuito
    if (terminada(e)) {
      const btnPro = nodo('button', campeon(e) ? `Temporada Pro · Campeón (${rondasHechas(e)}/10)` : `Temporada Ciudad Circuito (${rondasHechas(e)}/10)`, 'correr');
      btnPro.type = 'button'; btnPro.onclick = subir;
      lado.append(btnPro);
    }

    // Tarjeta del objetivo actual (Modo Automático o rival elegido manualmente)
    const cab = nodo('div', undefined, 'toca-ya'), t = nodo('div');
    if (O.quien && cara) { const f = nodo('img', undefined, 'cara-p'); f.alt = ''; cab.append(f); retrato(f, O.quien); }
    else { const f = nodo('i', undefined, 'cara-p'); f.innerHTML = icono(O.icono); cab.append(f); }
    t.append(nodo('p', e.modoGuia === 'manual' ? 'Rival elegido' : 'Siguiente recomendado', 'sobre'), nodo('h2', O.titulo), nodo('p', O.donde || O.que, 'lugar'));
    cab.append(t);
    const acc = nodo('div', undefined, 'rank-acc');
    const bIr = nodo('button', 'Ir en coche', 'sec-pill'); bIr.type = 'button'; bIr.onclick = () => alIr(O.id);
    const bYa = nodo('button', 'Correr ya', 'correr'); bYa.type = 'button'; bYa.onclick = () => (alCorrer || alIr)(O.id);
    acc.append(bIr, bYa);
    lado.append(cab, acc);

    // Filtros del Ranking de 100
    const filtros = nodo('div', undefined, 'sec-filtros');
    for (const [id, nom] of [['disp', 'Disponibles'], ['saltos', 'Ascenso / Saltos'], ['pro', 'Top 10 Pro'], ['libres', 'Sin banda'], ['todos', 'Top 100']]) {
      const b = nodo('button', nom, 'sec-pill'); b.type = 'button';
      b.setAttribute('aria-pressed', String(filtroRank === id));
      b.onclick = () => { filtroRank = id; pintarRanking(); };
      filtros.append(b);
    }
    lado.append(nodo('p', 'Clasificación viva (100 corredores)', 'rotulo'), filtros);

    // Lista filtrada
    let filas = [];
    if (filtroRank === 'disp') {
      filas = rivalesDisponibles(e, tabla)
        .filter(r => r.reto.tipo !== 'inferior')
        .sort((a, b) => (b.esRevancha - a.esRevancha) || ((b.reto.tipo === 'piramide') - (a.reto.tipo === 'piramide')) || a.puesto - b.puesto);
    } else if (filtroRank === 'saltos') {
      filas = rivalesDisponibles(e, tabla)
        .filter(r => r.reto.tipo === 'piramide' || r.esRevancha || r.forma === 'fuego' || (r.banda && !r.vencido && r.piso >= 1 && r.piso <= 4))
        .sort((a, b) => (b.esRevancha - a.esRevancha) || ((b.reto.tipo === 'piramide') - (a.reto.tipo === 'piramide')) || (b.piso - a.piso) || a.puesto - b.puesto);
    } else if (filtroRank === 'pro') {
      filas = tabla.slice(0, TOP_PRO);
    } else if (filtroRank === 'libres') {
      filas = tabla.filter(f => !f.esJugador && !f.banda && !f.esVargas);
    } else {
      filas = tabla;
    }

    const lista = nodo('div', undefined, 'rank-lista');
    for (const f of filas) {
      const reto = f.esJugador ? null : puedeRetar(e, f.id, tabla);
      const row = nodo('button', undefined, `rank-row${f.esJugador ? ' yo' : ''}${f.esVargas ? ' vargas' : ''}${f.top7 ? ' top7' : ''}${reto?.tipo === 'piramide' ? ' salto' : ''}${f.esRevancha ? ' revancha' : ''}${!f.esJugador && !reto?.ok ? ' bloqueado' : ''}`);
      row.type = 'button';
      const num = nodo('b', f.puesto > TOTAL_RANKING ? 'S/R' : `#${f.puesto}`, 'rank-pos');
      const mov = nodo('i', f.delta > 0 ? `▲${f.delta}` : f.delta < 0 ? `▼${Math.abs(f.delta)}` : '·', `rank-mov${f.delta > 0 ? ' up' : f.delta < 0 ? ' dn' : ''}`);
      const info = nodo('span', undefined, 'rank-info');
      const subBanda = f.esJugador
        ? (e.banda?.fundada ? `${e.banda.nombre} (Líder)` : 'Sin banda')
        : f.esVargas
          ? 'Campeón #1 · Ciudad Circuito'
          : f.enMiBanda
            ? `${e.banda.nombre} (Tuyo)`
            : f.banda
              ? `${BANDAS[f.banda].nombre} · ${nombreRango(f.piso)}`
              : 'Sin banda';
      const cocheTxt = f.esJugador ? COCHES[e.coche]?.nombre : `${COCHES[f.coche]?.nombre || f.coche} (${rotulo(f.nivelCoche)})`;
      const h2h = !f.esJugador && (f.vecesVencido || f.derrotas) ? ` · H2H ${f.vecesVencido}-${f.derrotas}` : '';
      const marcasTxt = `${f.esRevancha ? ' ⚔' : ''}${f.forma === 'fuego' ? ' 🔥' : f.forma === 'baja' ? ' ❄' : ''}${f.vencido ? ' ✓' : ''}`;
      info.append(nodo('strong', `${f.nombre}${marcasTxt}`), nodo('small', `${subBanda} · ${cocheTxt}${h2h}`));
      const der = nodo('em', `${miles(f.respeto)} R`);
      row.append(num, mov, info, der);
      if (f.esJugador) {
        row.disabled = true;
      } else if (f.esVargas) {
        row.onclick = () => { if (terminada(e)) subir(); };
      } else {
        row.onclick = () => elegir('rival:' + f.id);
      }
      lista.append(row);
    }
    lado.append(lista, atajos());
  }

  /** Pestaña 2: Escalafones de 4 rangos de las 6 Bandas */
  function pintarBandas() {
    const B = BANDAS[bandaSel] || BANDAS.risco;
    lado.style.setProperty('--c', B.color);
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', 'Vence a 3 del mismo rango (3/3) para abrir el rango superior y saltar puestos', 'sobre'), nodo('h2', 'Escalafón de Bandas'));

    const pills = nodo('div', undefined, 'sec-filtros');
    for (const id of BANDAS_ORDEN) {
      const bm = BANDAS[id];
      const b = nodo('button', bm.nombre, 'sec-pill'); b.type = 'button';
      b.style.borderLeft = `5px solid ${bm.color}`;
      b.setAttribute('aria-pressed', String(bandaSel === id));
      b.onclick = () => { bandaSel = id; pintarBandas(); };
      pills.append(b);
    }

    const pir = piramideBanda(e, bandaSel);
    const wrap = nodo('div', undefined, 'piramide');
    for (const p of [4, 3, 2, 1]) {
      const P = pir[p];
      const sec = nodo('div', undefined, `pir-piso p${p}${P.abiertoPorPiramide ? ' abierto' : ''}`);
      const tit = p === 4
        ? `Líder (${B.jefe} · Top 7)`
        : `${nombreRango(p)} · ${P.ganados}/${P.total} vencidos${P.abiertoPorPiramide ? ' · ¡Escalafón abierto!' : ''}`;
      sec.append(nodo('div', tit, 'pir-tit'));
      const filaM = nodo('div', undefined, 'pir-grid');
      for (const m of P.miembros) {
        const ok = m.reto?.ok;
        const btn = nodo('button', undefined, `pir-card${m.vencido ? ' vencido' : ''}${ok ? '' : ' cerrada'}${m.reto?.tipo === 'piramide' ? ' salto' : ''}`);
        btn.type = 'button';
        btn.append(
          nodo('b', `#${m.puesto} ${m.nombre}${m.forma === 'fuego' ? ' 🔥' : ''}${m.vencido ? ' ✓' : ''}`),
          nodo('small', `${COCHES[m.coche]?.nombre || m.coche} · ${rotulo(m.nivelCoche)}`),
          nodo('em', ok ? (m.reto.tipo === 'piramide' ? '¡Salto +Respeto!' : 'Retar') : 'Bloqueado'),
        );
        btn.onclick = () => elegir('rival:' + m.id);
        filaM.append(btn);
      }
      sec.append(filaM);
      wrap.append(sec);
    }

    const dicen = testimonios(e), caso = nodo('div', undefined, 'atajos'), av = nodo('span', undefined, 'barra'), i = nodo('i'); i.style.width = `${dicen.length / 6 * 100}%`; av.append(i);
    caso.append(nodo('b', `El caso Vargas: ${dicen.length} de 6`), av, nodo('p', dicen.includes(bandaSel) ? `${TESTIMONIOS[bandaSel].titulo}. ${TESTIMONIOS[bandaSel].texto}` : `${B.jefe} corría detrás de ti la noche del accidente. Gana y te contará lo que vio. Con cada testimonio, Vargas corre peor en la temporada.`));
    lado.replaceChildren(cab, pills, nodo('p', `${B.nombre}: «${B.lema}»`, 'como'), caso, wrap);
  }

  /** Pestaña 3: Tu Propia Banda con escalafón de 4 rangos (Tú = Líder + 3 por rango = 9 plazas) */
  function pintarMiBanda() {
    const b = e.banda, col = colorBandaDe(e), B2 = bonusBanda(e), porPiso = miembrosPorPiso(e);
    lado.style.setProperty('--c', col.hex);
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', `Escalafón de 4 rangos · Tú (Líder) + ${b.miembros.length}/${MAX_MIEMBROS} pilotos`, 'sobre'), nodo('h2', b.fundada ? b.nombre : 'Tu Banda'));
    lado.replaceChildren(cab);

    // Bonos activos en directo
    const stats = nodo('div', undefined, 'banda-stats');
    stats.append(
      nodo('span', `R1 Respeto +${Math.round((B2.multRespeto - 1) * 100)} %`),
      nodo('span', `R2 Taller −${Math.round(B2.descuentoTaller * 100)} %`),
      nodo('span', `R3 Dinero +${Math.round((B2.multDinero - 1) * 100)} %`),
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
        lista.append(nodo('div', 'Plaza libre · Gana a un rival para reclutarlo', 'pir-vacio'));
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
  const premioDe = M => ['Trae dinero', M.respeto && 'Respeto', M.vales && 'un vale', M.contratos && 'un contrato'].filter(Boolean).join(', ') + '.';
  const irA = s => alIr(s.id);

  /** Pestaña 2: lo que hay para hacer en la calle entre carrera y carrera */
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
    const n = estrellas(e), cab = nodo('div', undefined, 'cab'), sigue = HITOS_ESTRELLAS.find(H => H.pide > n);
    cab.append(nodo('p', 'Se hacen de paso, sin parar', 'sobre'), nodo('h2', 'Desafíos')); lado.replaceChildren(cab, camino100());
    const c = nodo('div', undefined, 'atajos'), av = nodo('span', undefined, 'barra'), i = nodo('i'); i.style.width = `${n / TOPE_ESTRELLAS * 100}%`; av.append(i);
    c.append(nodo('b', `Desafíos: ${n} de ${TOPE_ESTRELLAS} ★`), av, nodo('p', sigue ? abierto(e, 'equipo') ? `Con ${sigue.pide} ★: ${sigue.txt}.` : 'Las estrellas traerán premios cuando tengas tu propia banda.' : 'Los tienes todos.')); lado.append(c);
    const S = nodo('div', undefined, 'series'); S.setAttribute('role', 'group'); S.setAttribute('aria-label', 'Serie de desafíos'); for (const [k, C] of Object.entries(CLASES_DESAFIO)) { const Z = serie(e, k), b = nodo('button', undefined, Z.hecha ? 'hecha' : ''); b.type = 'button'; b.style.setProperty('--c', C.color); b.innerHTML = icono(C.modo); b.append(nodo('b', C.nombre), nodo('em', `${Z.van}/${Z.de}`)); b.setAttribute('aria-pressed', k === enSerie()); b.onclick = () => { serieVista = k; const y = lado.scrollTop; pintar(); lado.scrollTop = y; }; S.append(b); } lado.append(S);
    for (const [k, C] of Object.entries(CLASES_DESAFIO)) { if (k !== enSerie()) continue;
      const l = nodo('div', undefined, 'pruebas'), suyos = retos.filter(s => s.D.clase === k), Z = serie(e, k), L = Object.values(LEGENDARIAS).find(x => x.de === k), da = nodo('p', Z.hecha ? `Serie completa: ya tienes ${L.nombre}.` : `Con dos estrellas en todos ganas una pieza legendaria: ${L.nombre}. Llevas ${Z.van} de ${Z.de}.`, 'como leg'); lado.append(nodo('p', C.texto, 'como'), da);
      for (const s of suyos) { const q = estrellasDe(e, s.id), m = e.calle.mejor[s.id]; l.append(fila(s.modo, q === 3 ? TUYO : s.color, `${s.nombre} ${dibuja(q)}`, `${m === undefined ? 'Sin marca' : `Tu marca: ${enCifra(s.D, m)}`}${q < 3 ? ` · Siguiente: ${enCifra(s.D, s.D.marcas[q])}` : ''}`, faltan(s), () => irA(s), destino?.id === s.id ? 'va' : '')); }
      lado.append(l);
    }
  }

  /** Todas las secundarias: la de ahora en grande, las hechas y las que quedan, sin destripar de qué van */
  function pintarSecundarias() {
    const S = secundariaDe(e), todas = lasSecundarias(e), hechas = todas.filter(q => e.camino.sec.includes(q.id)), quedan = todas.filter(q => q !== S && !e.camino.sec.includes(q.id));
    const cab = nodo('div', undefined, 'cab'); cab.append(nodo('p', `${hechas.length} de ${todas.length} conseguidas`, 'sobre'), nodo('h2', 'Secundarias')); lado.style.setProperty('--c', '#62e86b');
    lado.replaceChildren(cab, nodo('p', 'Misiones aparte de la historia. Salen de una en una y dan piezas para tus coches.', 'como'));
    if (S) { const c = nodo('div', undefined, 'sec-carta'), f = nodo('i', undefined, 'sec-foto'); if (S.leyenda) f.append(fotoPieza(S.leyenda)); else f.innerHTML = icono(S.icono); const s = sitioSec(), ir = nodo('button', s && !alLado(s) ? `Ir en coche (${faltan(s)})` : 'Ir en coche', 'correr'); ir.type = 'button'; ir.onclick = () => alIr(S.id); c.append(nodo('p', 'Disponible ahora', 'sobre'), f, nodo('h2', S.titulo), nodo('p', S.txt, 'lugar'), ir); lado.append(c, comoSeHace(S)); }
    const lista = (titulo, L, txt, clase) => { if (!L.length) return; const l = nodo('div', undefined, 'pruebas'); for (const q of L) l.append(fila(q.icono, clase === 'hecha' ? TUYO : '#8d8797', clase === 'hecha' ? q.titulo : 'Por descubrir', txt(q), '', () => {}, clase)); lado.append(nodo('p', titulo, 'rotulo'), l); };
    lista('Conseguidas', hechas, q => q.leyenda ? 'Pieza legendaria: vale para todos tus coches.' : q.pieza ? 'Pieza de tu Alisio recuperada.' : 'Hecha.', 'hecha');
    lista('Más adelante', quedan, () => 'Se abre según avances en la historia.', 'cerrada');
    if (todas.some(q => q.leyenda)) lado.append(piezasGuayarmina());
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

  /** Pestaña 5: Explicación EXHAUSTIVA de todos los menús, cómo ir a cada sitio y todos los iconos */
  function pintarGuia() {
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', enHistoria(e) ? 'Lo que has descubierto hasta ahora. Irá creciendo contigo.' : 'Todo lo que hay en la isla', 'sobre'), nodo('h2', 'Guía'));
    lado.replaceChildren(cab);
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

  function pintarFicha() {
    if (!sel) return pintarResumen();
    const arriba = enFinal(), rid = rivalSelId(), P = prueba(e, sel);
    const tabla = tablaRanking(e);
    const rFila = rid ? tabla.find(f => f.id === rid) : null;
    const reto = rid ? puedeRetar(e, rid, tabla) : { ok: true, motivo: '' };
    const B = P.bandaReal ? BANDAS[P.bandaReal] : null;

    lado.replaceChildren();
    lado.style.setProperty('--c', arriba ? (campeon(e) ? TUYO : FINALISIMA.color) : B ? B.color : TUYO);

    const cab = nodo('div', undefined, 'cab');
    if (arriba) {
      cab.append(nodo('p', `Temporada Profesional · ${rondasHechas(e)}/10 rondas`, 'sobre'), nodo('h2', P.nombre));
    } else if (rFila) {
      const sub = B ? `${B.nombre} · ${nombreRango(rFila.piso)}${rFila.piso === 4 ? ' (Top 7)' : ''}` : 'Piloto Sin Banda';
      const h2h = rFila.vecesVencido || rFila.derrotas ? ` · H2H ${rFila.vecesVencido}-${rFila.derrotas}` : '';
      cab.append(nodo('p', `Puesto #${rFila.puesto} · ${sub} · ${miles(rFila.respeto)} Respeto${h2h}`, 'sobre'), nodo('h2', `${rFila.nombre}${rFila.esRevancha ? ' ⚔' : ''}${rFila.forma === 'fuego' ? ' 🔥' : ''}`));
    } else {
      cab.append(nodo('p', ruta(P.circuito).nombre, 'sobre'), nodo('h2', P.nombre));
    }
    const atras = nodo('button', '‹ Volver', 'atras'); atras.type = 'button'; atras.onclick = () => elegir(null);
    lado.append(atras, cab);

    const largo = q => `${pista(q.circuito, q.desde || 0).km} km`;

    if (arriba) {
      // Clasificación por puntos de los 10 Profesionales
      const tablaC = tablaCampeonato(e), ol = nodo('ol', undefined, 'camp-tabla');
      tablaC.forEach((row, idx) => {
        const li = nodo('li', undefined, row.id === 'tu' ? 'yo' : row.id === 'vargas' ? 'rival' : '');
        li.append(nodo('b', `${idx + 1}.`), nodo('span', nombrePilotoCamp(row.id)), nodo('em', `${row.pts} pts`));
        ol.append(li);
      });
      lado.append(nodo('p', 'Clasificación de la Temporada (puntos)', 'rotulo'), ol);

      if (temporadaCompleta(e) && !campeon(e)) {
        const btnRe = nodo('button', 'Reiniciar Temporada para superar a Vargas', 'sec-pill peligro');
        btnRe.type = 'button';
        btnRe.onclick = () => { reiniciarTemporada(e); alCambiar?.(); elegir('camp.1'); };
        lado.append(btnRe);
      }

      const l = nodo('div', undefined, 'pruebas');
      for (const q of FINALISIMA.pruebas) {
        const res = e.campeonato?.rondas?.[q.id];
        const b = nodo('button', undefined, `prueba${res ? ' hecha' : q.ronda === 10 ? ' cumbre' : ''}`);
        b.type = 'button'; b.setAttribute('aria-pressed', q.id === P.id);
        b.innerHTML = icono(q.modo);
        const t = nodo('span'); t.append(nodo('b', `${q.ronda}. ${q.nombre}`), nodo('small', `${MODOS[q.modo].nombre} · ${largo(q)}`)); b.append(t);
        if (res) b.append(nodo('em', `#${res.puesto} (+${res.pts})`));
        b.onclick = () => elegir(q.id);
        l.append(b);
      }
      lado.append(l);
    } else if (rFila) {
      const ficha = nodo('div', undefined, 'toca-ya');
      if (cara) { const f = nodo('img', undefined, 'cara-p'); f.alt = ''; ficha.append(f); retrato(f, rFila.id); }
      const inf = nodo('div');
      inf.append(
        nodo('p', `«${rFila.pulla || 'Demuéstralo en la pista.'}»`, 'como'),
        nodo('small', `${ruta(P.circuito).nombre} · ${MODOS[P.modo].nombre} · ${largo(P)}`),
      );
      ficha.append(inf);
      lado.append(ficha);
      lado.append(nodo('p', reto.motivo, `como${reto.ok ? '' : ' mal'}`));
    }

    lado.append(nodo('p', `${HORA[P.hora] || 'De noche'}. ${como(P)}`, 'como'));
    lado.append(niveles(P));
    if (P.rivales - P.tuyo > 12) lado.append(nodo('p', 'Lleva un coche claramente superior al tuyo. Mejora piezas en el Taller o compra un deportivo de clase más alta en La Explanada.', 'como'));
    if (P.marcas) {
      const m = nodo('dl', undefined, 'marcas');
      ['Oro', 'Plata', 'Bronce'].forEach((q, i) => { const d = nodo('div'); d.append(nodo('dt', q), nodo('dd', tiempo(P.marcas[i]))); m.append(d); });
      lado.append(m);
    }
    const paga = premio(P, 1, { gana: true, repetida: repetida(e, P) }), pg = nodo('p', undefined, 'paga');
    pg.append(nodo('span', 'Premio al ganar'), nodo('b', miles(paga))); lado.append(pg);

    const sal = nodo('div', undefined, 'sal rank-acc');
    if (reto.ok) {
      const ir = nodo('button', meta && !alLado(meta) ? `Ir en coche (${faltan(meta)})` : 'Ir en coche', 'sec-pill');
      ir.type = 'button';
      ir.onclick = () => { e.modoGuia = 'manual'; e.objetivoManual = P.id; alCambiar?.(); alIr(P.id); };
      const ya = nodo('button', 'Correr ya', 'correr');
      ya.type = 'button';
      ya.onclick = () => { (alCorrer || alIr)(P.id); };
      sal.append(ir, ya);
    } else {
      const bl = nodo('button', 'Rival bloqueado', 'sec-pill'); bl.type = 'button'; bl.disabled = true;
      sal.append(bl);
    }
    lado.append(sal);
  }

  function pintar() {
    if (sel === null) { const y = visto === 'isla:' + apartado ? lado.scrollTop : 0; pintarMapa(); pintarFicha(); lado.scrollTop = y; return; }
    if (enFinal() && !terminada(e)) sel = proxima(e); if (enFinal() && enHistoria(e)) return elegir(null);
    const antes = visto, y = lado.scrollTop; pintarMapa(); pintarFicha(); lado.scrollTop = antes === sel ? y : 0;
  }

  return {
    mostrar(estado, pruebaId = null, info = {}) {
      e = estado; sel = pruebaId; visto = null; aqui = info.yo || null; destino = info.destino || null;
      h = info.h; retos = info.desafios || []; faena = info.encargo || null; quien = null; sitios = info.sitios || []; tiendas = sitios.filter(s => s.clase === 'tienda');
      camino = info.camino; caminos = new Map();
      if (!pruebaId) apartado = info.tab && SE_ABRE[info.tab](e) ? info.tab : SE_ABRE.historia(e) ? 'historia' : 'hacer'; if (!SE_ABRE[apartado](e)) apartado = 'hacer';
      pintar();
    },
    get elegida() { return sel; },
  };
}

export function contar(e, pasa) {
  const L = [];
  for (const q of pasa) {
    if (q.tipo === 'paso' && q.abre?.length) L.push({ bien: true, txt: `Se abre: ${q.abre.join(' · ')}.` });
    if (q.tipo === 'puesto' && !(q.puesto === 1)) { /* la final ya lo cuenta 'vuelta' */
      if (q.antes > TOTAL_RANKING) L.push({ bien: true, txt: `Entras en la lista de los 100: puesto ${q.puesto}.` });
      else if (q.puesto < q.antes) L.push({ bien: true, txt: q.antes - q.puesto === 1 ? `Ahora vas el ${q.puesto} del Ranking, un puesto más arriba.` : `Ahora vas el ${q.puesto} del Ranking, ${q.antes - q.puesto} puestos más arriba.` });
      else if (q.puesto > q.antes) L.push({ mal: true, txt: q.puesto - q.antes === 1 ? `Ahora vas el ${q.puesto} del Ranking, un puesto más abajo.` : `Ahora vas el ${q.puesto} del Ranking, ${q.puesto - q.antes} puestos más abajo.` });
      else if (q.gratis) L.push({ txt: `Sigues en el puesto ${q.puesto}. Repetir esta misión ya no te baja.` });
    }
    if (q.tipo === 'talon') { const n = CORREDOR_DE[q.quien].nombre; if (q.que === 'llega') L.push({ mal: true, txt: `${n} te pisa los talones. Gánale en Mapa → Ranking antes de ${AGUANTE} carreras.` }); if (q.que === 'cerca' && q.quedan === 1) L.push({ mal: true, txt: `${n} está a una carrera de quitarte el puesto.` }); if (q.que === 'pasa') L.push({ mal: true, txt: `${n} te adelanta en el Ranking.` }); if (q.que === 'fuera') L.push({ bien: true, txt: `${n} ya no te pisa los talones: +${miles(q.dinero)}.` }); }
    if (q.tipo === 'hito') L.push({ bien: true, txt: `Premio de ${miles(q.dinero)} por entrar entre los ${q.puesto} mejores.` });
    if (q.tipo === 'plaza') L.push({ bien: true, txt: 'Estás entre los diez mejores: plaza directa en la final.' });
    if (q.tipo === 'alisio') L.push({ bien: true, txt: `Recuperas tu Alisio con ${q.piezas} de sus 5 piezas.` });
    if (q.tipo === 'secundaria' && secundaria(q.id)) L.push({ bien: true, txt: q.leyenda ? `${secundaria(q.id).titulo}: conseguido. Vale para todos tus coches.` : q.pieza ? `${secundaria(q.id).titulo}: recuperado.` : 'Guaci correrá mejor en la semifinal.' });
    if (q.tipo === 'ranking') {
      const pTxt = q.puestoAhora > TOTAL_RANKING ? 'Fuera del Top 100' : `#${q.puestoAhora}`;
      const mov = q.puestoDelta > 0 ? ` (▲${q.puestoDelta})` : q.puestoDelta < 0 ? ` (▼${Math.abs(q.puestoDelta)})` : '';
      const rTxt = q.respetoDelta > 0 ? `+${q.respetoDelta} Respeto` : q.respetoDelta < 0 ? `${q.respetoDelta} Respeto` : '0 Respeto';
      L.push({ bien: q.gana, mal: !q.gana && q.respetoDelta < 0, txt: `Ranking: ${pTxt}${mov} · ${rTxt} (Total: ${miles(e.respeto || 0)})` });
    }
    if (q.tipo === 'revancha' && CORREDOR_DE[q.quien]) {
      L.push({ bien: true, txt: `¡Revancha cobrada ante ${CORREDOR_DE[q.quien].nombre}! (+35 % de Respeto extra).` });
    }
    if (q.tipo === 'ascenso') {
      L.push({ bien: true, txt: `¡Ascenso de división a ${q.nombre}! (+90 Respeto de licencia).` });
    }
    if (q.tipo === 'ascensoFreno') {
      L.push({ mal: true, txt: `Tope de división: ${q.motivo}` });
    }
    if (q.tipo === 'top100') L.push({ bien: true, txt: `¡Has entrado en el Ranking de los 100 mejores (#${q.puesto})!` });
    if (q.tipo === 'pisoAbierto') {
      const B = BANDAS[q.banda];
      L.push({ bien: true, txt: q.piso === 4 ? `¡Escalafón 3/3 en ${B.nombre}! Ya puedes retar al Líder ${B.jefe} (Top 7).` : `¡Escalafón 3/3 en ${B.nombre}! Desbloqueado ${nombreRango(q.piso)} para subir más rápido.` });
    }
    if (q.tipo === 'isla') L.push({ bien: true, txt: '¡Has entrado en el Top 10 Profesional! Ciudad Circuito abre su Temporada de 10 carreras.' });
    if (q.tipo === 'mision' && CORREDOR_DE[q.quien]) {
      const que = [q.dinero && `+${miles(q.dinero)}`, q.respeto && `+${q.respeto} Respeto`, q.vales && 'un vale', q.contratos && 'un contrato'].filter(Boolean).join(' · ');
      L.push(q.bien ? { bien: true, txt: `${CORREDOR_DE[q.quien].nombre} vuelve de «${MISIONES[q.id].nombre}»: ${que}.` } : { mal: true, txt: `${CORREDOR_DE[q.quien].nombre} vuelve de «${MISIONES[q.id].nombre}» con las manos vacías.` });
    }
    if (q.tipo === 'fichable' && CORREDOR_DE[q.quien]) L.push({ bien: true, txt: `${CORREDOR_DE[q.quien].nombre} acepta unirse a tu banda de 4 rangos.` });
    if (q.tipo === 'rendida') {
      const B = BANDAS[q.banda];
      L.push({ bien: true, txt: q.devuelve === null ? `${B.jefe} ha hablado. ${q.dinero ? `Te paga ${miles(q.dinero)}` : `Su ${COCHES[q.coche].nombre} es tuyo${q.puesto ? ', y ya lo llevas' : ''}`}.` : `Líder derrotado: ${B.jefe} (${B.nombre}). ${q.dinero ? `Te paga ${miles(q.dinero)}` : `Su ${COCHES[q.coche].nombre} entra en tu garaje`}.` }, ...(q.devuelve ? [{ bien: true, txt: `Recompensa: ${q.devuelve.que} (${q.devuelve.dinero ? `+${miles(q.devuelve.dinero)}` : q.devuelve.txt}).` }] : []));
    }
    if (q.tipo === 'campeonato') L.push({ bien: q.gana, txt: `Temporada Ronda ${q.ronda}/10: +${q.pts} pts (Total: ${q.total} pts · ${q.posTabla}º en tabla · ${q.van}/10).` });
    if (q.tipo === 'temporadaPerdida') L.push({ mal: true, txt: `Fin de temporada en puesto ${q.posTabla}º (${q.pts} pts vs Vargas ${q.ptsVargas} pts). Vargas retiene el #1: reinicia la temporada en Ciudad Circuito.` });
    if (q.tipo === 'vuelta' && q.gana) L.push({ bien: true, txt: `¡Campeón de Calima! Adelantas a Darío Vargas al puesto #1.${q.coche ? ` Su ${COCHES[q.coche].nombre} es tuyo.` : ''}` });
  }
  return L;
}
