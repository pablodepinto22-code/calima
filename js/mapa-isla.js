// El GPS y centro de mando de Calima: Tu Regreso (Respeto + 6 líderes), 48 Secundarias útiles,
// Mi Banda (personalización y mejoras), Tiendas, Campeonato de 10 rondas y Enciclopedia de Iconos.
import { ATAJOS, CUANTOS, lineaDe, TROFEO } from './atajos.js';
import { crearCallejero } from './callejero.js';
import { objetivo, OFRECE, tambien } from './objetivo.js';
import { bosquejo } from './trazado.js';
import { premio } from './economia.js';
import { clase, rotulo } from './niveles.js';
import { ISLOTE, LAMINA, TERRITORIOS } from './territorios.js';
import {
  ALIADOS, BANDAS, bonusBanda, CAMPEONATO, campeon, colorBandaDe, dueloListo, dueno, FINALISIMA,
  medalla, proxima, proximaRonda, prueba, PRUEBAS, rangoDe, repetida, REQUISITO_LIDER, retoDe,
  ROLES, rondasHechas, socio, terminada, tipoSecundaria, zonaDe, ZONAS_MAPA, zonasDe,
} from './conquista.js';
import {
  COLORES_BANDA, costeMejoraMiembro, despedirPiloto, EMBLEMAS_BANDA, fundarBanda,
  IDS_SECUNDARIAS, MAX_MIEMBROS, mejorarMiembro, NOMBRES_BANDA, tablaCampeonato, TIPOS_SECUNDARIA,
} from './banda.js';
import { GUIA_ICONOS } from './tutoriales.js';
import { PELDANOS } from './escalera.js';
import { COCHES } from './fisica.js';
import { MODOS } from './carrera.js';
import { ruta } from './rutas.js';
import { miles, tiempo } from './marcador.js';
import { iconoDe, svg as icono } from './iconos.js';
import { hipo } from './hipo.js';

const TUYO = '#3fe6d2', nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
const pistas = {};
const rutaDe = id => ruta(id).nombre;
const pista = (id, desde = 0) => pistas[id + desde] ||= (() => { const t = bosquejo(id), k0 = Math.round(((desde || 0) * t.largo + 60) / t.paso) % t.n, n = desde ? t.n - k0 + Math.round(60 / t.paso) : t.n, m = Math.round(60 / t.paso); let d = '', x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let q = 0; q < n; q += 5) { const i = (k0 + q) % t.n; d += `${q ? 'L' : 'M'}${t.x[i].toFixed(0)} ${t.z[i].toFixed(0)}`; x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); z0 = Math.min(z0, t.z[i]); z1 = Math.max(z1, t.z[i]); } return { d: d + (desde ? '' : 'Z'), x: t.x[k0], z: t.z[k0], mx: t.x[m], mz: t.z[m], corta: !!desde, km: (t.largo * (1 - (desde || 0)) / 1000).toFixed(1).replace('.', ','), caja: [x0, z0, x1, z1] }; })();
const colorDe = d => d === 'tu' ? TUYO : BANDAS[d].color;
const HORA = { noche: 'De noche', lluvia: 'Con lluvia', tarde: 'De día', claros: 'Entre nubes y claros', ocaso: 'Al atardecer', bruma: 'Con niebla', calima: 'Con calima' };
const vueltasDe = P => P.vueltas === 1 ? 'Una vuelta' : `${P.vueltas} vueltas`, METAL = ['', 'oro', 'plata', 'bronce'];
const NOMBRE_CAMP = { tu: 'Tú', vargas: 'Vargas', mateo: 'Mateo', doramas: 'Doramas', ubay: 'Ubay', tino: 'Tino', nira: 'Nira', bruno: 'Bruno' };

function como(P) {
  const n = P.elenco.length;
  return {
    circuito: `${vueltasDe(P)} contra ${n} rivales. Queda primero.`,
    travesia: `De un punto a otro contra ${n} rivales. Queda primero.`,
    eliminacion: 'Cada pocos segundos cae quien va en cola. Aguanta hasta el final.',
    radares: 'Suma más velocidad que nadie al pasar por los radares.',
    puertas: 'Pasa por todas las puertas antes de que se acabe el tiempo.',
    crono: 'Una vuelta contra el reloj. Vale con la plata.',
    tropel: P.equipoPuntos ? `Carrera de bandas: tú y tu compañero sumáis puntos juntos.` : `Parrilla masiva contra ${n} rivales. Queda primero.`,
    caza: `${P.elenco[0]?.nombre} sale con 150 m de ventaja. Adelántalo antes de la meta.`,
    duelo: 'Uno contra uno. Quien va delante tira del hilo hasta ganarlo.',
  }[P.modo] || '';
}

const MAR = '#0b2433', TINTA = '#1d1a2b', camino = new Map(), trazo = d => { let q = camino.get(d); if (!q) camino.set(d, q = new Path2D(d)); return q; };
const DE_CERCA = .15;

function crearLamina(raiz, { alTocar, alYo }) {
  const L = LAMINA, marco = nodo('div', undefined, 'isla'), lienzo = nodo('canvas'), chapas = nodo('div', undefined, 'chapas'), mandos = nodo('div', undefined, 'zoom'), g = lienzo.getContext('2d', { alpha: false }), fondo = new Image(), laminas = [];
  fondo.onload = () => { laminas.push(fondo); for (let q = 0; q < 2; q++) { const de = laminas[q], c = nodo('canvas'); c.width = Math.round((de.naturalWidth || de.width) / 2); c.height = Math.round((de.naturalHeight || de.height) / 2); const h = c.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(de, 0, 0, c.width, c.height); laminas.push(c); } pintar(); };
  if (globalThis.calimaRecurso) globalThis.calimaRecurso('mapa.webp').blob().then(b => { fondo.src = URL.createObjectURL(b); }); else fondo.src = 'recursos/mapa.webp';
  marco.append(lienzo, chapas, mandos); raiz.append(marco);
  let k = 0, x = 0, z = 0, marcas = [], dibujo = { tierras: [] }, meta = null, cuadro = 0, reloj = 0, anchoV = 0, altoV = 0;
  const LADOS = [[0, 0], [2.1, 0], [-2.1, 0], [0, -2.1], [0, 2.1], [2.1, -2.1], [-2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]], HUECOS = [[0, 0], [0, 26], [0, -26], [.6, 14], [-.6, 14], [.6, -18], [-.6, -18], [0, 46], [0, -46], [1, 0], [-1, 0], [.7, -44], [-.7, -44], [.7, 44], [-.7, 44], [0, 66], [0, -66], [1.3, 24], [-1.3, 24], [1.3, -30], [-1.3, -30]], BORDE = [[0, 0], [0, -52], [-.3, -58], [-.6, -58], [-.9, -64], [-.6, -78], [0, 60], [-.5, 64], [-1.3, 0]], LEJOS = [...LADOS, ...[3.4, 4.6, 6].flatMap(r => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .7854) * r, Math.sin(i * .7854) * r]))], calma = matchMedia('(prefers-reduced-motion: reduce)').matches, minimo = () => Math.min(anchoV / (L.w - 260), altoV / (L.h - 260)), MAX = 1.2;
  const cabe = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)), pisa = (o, c) => o[0] < c[2] && o[2] > c[0] && o[1] < c[3] && o[3] > c[1];

  function pintarLienzo() {
    const D = Math.min(2, globalThis.devicePixelRatio || 1), W = Math.round(anchoV * D), A = Math.round(altoV * D); if (lienzo.width !== W || lienzo.height !== A) { lienzo.width = W; lienzo.height = A; } const e = k * D, u = 1 / k, cerca = k > .30;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = MAR; g.fillRect(0, 0, W, A); const x0 = Math.max(L.x, x - W / 2 / e), z0 = Math.max(L.z, z - A / 2 / e), x1 = Math.min(L.x + L.w, x + W / 2 / e), z1 = Math.min(L.z + L.h, z + A / 2 / e);
    g.setTransform(e, 0, 0, e, W / 2 - x * e, A / 2 - z * e); g.imageSmoothingQuality = 'high'; g.lineJoin = 'round'; g.lineCap = 'butt';
    if (laminas.length) { let q = 0; while (q < laminas.length - 1 && (laminas[q + 1].width) / L.w >= e * .8) q++; const im = laminas[q], n = (im.naturalWidth || im.width) / L.w, m = (im.naturalHeight || im.height) / L.h; if (x1 > x0 && z1 > z0) g.drawImage(im, (x0 - L.x) * n, (z0 - L.z) * m, (x1 - x0) * n, (z1 - z0) * m, x0, z0, x1 - x0, z1 - z0); }
    const tierra = T => { const p = trazo(T.d); if (!laminas.length) { g.fillStyle = '#8fae62'; g.fill(p); } g.globalAlpha = T.puesta ? cerca ? .04 : .12 : cerca ? .14 : .26; g.fillStyle = T.color; g.fill(p); g.globalAlpha = 1; };
    for (const T of dibujo.tierras) tierra(T); for (const T of [...dibujo.tierras].sort((a, b) => !!a.puesta - !!b.puesta)) { g.setLineDash(T.cerrada ? [10 * u, 7 * u] : []); if (T.puesta) { g.strokeStyle = TINTA; g.lineWidth = 9 * u; g.stroke(trazo(T.d)); } g.strokeStyle = T.puesta ? '#fff' : TINTA; g.lineWidth = (T.puesta ? 5 : 2.5) * u; g.stroke(trazo(T.d)); } g.setLineDash([]);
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
      const a = (m.x - x) * k + anchoV / 2, b = (m.z - z) * k + altoV / 2; m.n.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px)`; if (m.s) { ocupa.push([a - 22, b - 22, a + 22, b + 22]); continue; }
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
  ['hacer', 'Tu Regreso', 'tu'],
  ['secundarias', 'Secundarias', 'circuito'],
  ['mibanda', 'Mi Banda', 'equipo'],
  ['tiendas', 'Tiendas', 'taller'],
  ['guia', 'Iconos', 'mando'],
];
const metros = d => d < 950 ? `${Math.max(10, Math.round(d / 10) * 10)} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
const largoDe = L => { let l = 0; for (let i = 1; i < L.length; i++) l += hipo(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return l; };

export function crearMapaIsla(raiz, { alIr, cara = null, pestanas = null, alCambiar = null }) {
  let aqui = null, sitios = [], tiendas = [], destino = null, h = null, e = null, sel = null, visto = null, apartado = 'hacer', filtroSec = 'todas', camino = () => [], caminos = new Map(), meta = null;
  const lam = crearLamina(raiz, { alYo: () => aqui && lam.encuadrar([aqui.x - 260, aqui.z - 260, aqui.x + 260, aqui.z + 260]), alTocar: z => { if (z === 'circuito') { if (terminada(e)) subir(); } else entrar(z); } });
  const lado = nodo('div', undefined, 'ficha'); raiz.append(lado);

  const esZona = s => !!ZONAS_MAPA[s];
  const enFinal = () => sel === 'vuelta' || !!sel?.startsWith('camp.');
  const jefeDe = () => /^(cara|duelo):/.test(sel || '') ? sel.split(':')[1] : null;
  const zonaSel = () => !sel || enFinal() || jefeDe() ? null : zonaDe(sel);
  const elegir = s => { sel = s; pintar(); };
  const sitioDe = id => sitios.find(q => q.id === id) || null;
  const viaA = s => { if (!s || !aqui) return []; let q = caminos.get(s.id); if (!q) caminos.set(s.id, q = camino(s)); return q; };
  const alLado = s => !!s && !!aqui && hipo(s.x - aqui.x, s.z - aqui.z) < 45;
  const faltan = s => s ? metros(largoDe(viaA(s)) || hipo(s.x - aqui.x, s.z - aqui.z)) : '';

  const botones = APARTADOS.map(([id, txt, ico]) => {
    const b = nodo('button', txt); b.type = 'button'; b.insertAdjacentHTML('afterbegin', icono(ico));
    b.onclick = () => { apartado = id; sel = null; pintar(); };
    return [id, b];
  });
  pestanas?.replaceChildren(...botones.map(q => q[1]));

  const entrar = z => {
    const sec = ZONAS_MAPA[z].pruebas.find(q => tipoSecundaria(q.id) && !e.hechas[q.id]) || ZONAS_MAPA[z].pruebas.find(q => tipoSecundaria(q.id)) || ZONAS_MAPA[z].pruebas[0];
    elegir(sec.id);
  };
  const subir = () => elegir(proximaRonda(e).id);
  const irABanda = b => dueloListo(e, b) ? elegir(retoDe(e, b)) : entrar(zonasDe(b)[0]);

  function pintarMapa() {
    const umbral = !sel && apartado === 'hacer' ? .5 : DE_CERCA;
    const O = objetivo(h, e), comprar = apartado === 'tiendas' && !sel;
    meta = sitioDe(sel ? jefeDe() ? sel : enFinal() ? sel : prueba(e, sel).id : comprar && destino ? destino.id : destino?.id || O.id) || (sel ? null : sitioDe(O.id));
    for (const [id, b] of botones) b.setAttribute('aria-pressed', !sel && id === apartado);
    const z0 = zonaSel(), P = sel && prueba(e, sel), R = P && pista(P.circuito, P.desde || 0);
    const dibujo = {
      tierras: [
        ...Object.entries(TERRITORIOS).map(([z, T]) => ({ id: z, d: T.d, color: colorDe(dueno(e, z)), puesta: z === z0 })),
        { id: 'circuito', d: ISLOTE.d, color: campeon(e) ? TUYO : FINALISIMA.color, puesta: enFinal(), cerrada: !terminada(e) },
      ],
      atajos: e.atajos.map(sendaDe),
      pista: R || null,
      via: comprar && !destino?.tienda ? null : viaA(meta),
    };

    const L = [];
    if (!sel) {
      for (const [b, B] of Object.entries(BANDAS)) {
        const zs = zonasDe(b), suya = e.rendidas.includes(b), listo = dueloListo(e, b);
        const c = nodo('button', undefined, `chapa${listo ? ' pulso' : ''}`);
        const t = nodo('b', `${B.jefe} · ${B.nombre}`), p = nodo('span');
        c.type = 'button';
        c.style.setProperty('--c', suya ? TUYO : listo ? '#ffffff' : B.color);
        t.insertAdjacentHTML('afterbegin', icono(suya ? 'tu' : listo ? 'cara' : b));
        p.append(nodo('em', suya ? 'Derrotado' : listo ? '¡Listo para retar!' : `${REQUISITO_LIDER[b]} Respeto`));
        c.append(t, p);
        c.onclick = () => irABanda(b);
        L.push({ n: c, x: zs.reduce((a, q) => a + TERRITORIOS[q].x, 0) / 3, z: zs.reduce((a, q) => a + TERRITORIOS[q].z, 0) / 3, ver: k => k < umbral });
      }
    }
    for (const [z, Z] of Object.entries(ZONAS_MAPA)) {
      const T = TERRITORIOS[z], d = dueno(e, z);
      const b = nodo('button', undefined, `chapa${z === z0 ? ' puesta' : ''}`);
      b.type = 'button'; b.style.setProperty('--c', colorDe(d));
      const r = nodo('b', Z.nombre); r.insertAdjacentHTML('afterbegin', icono(d)); b.append(r);
      b.onclick = () => entrar(z);
      L.push({ n: b, x: T.x, z: T.z, puesta: z === z0, ver: z === z0 ? null : k => k >= umbral });
      if (z !== z0) continue;
      Z.pruebas.filter(q => tipoSecundaria(q.id)).forEach(q => {
        const S = pista(q.circuito, q.desde || 0), sec = tipoSecundaria(q.id);
        const a = nodo('button', undefined, `cita${q.id === P?.id ? ' puesta' : ''}${e.hechas[q.id] ? ' hecha' : ''}`);
        a.type = 'button'; a.style.setProperty('--c', e.hechas[q.id] ? TUYO : sec.color);
        a.innerHTML = icono(q.modo);
        a.setAttribute('aria-label', `${sec.nombre}: ${q.nombre}`);
        a.setAttribute('aria-pressed', q.id === P?.id);
        a.onclick = () => elegir(q.id);
        const cerca = L.filter(m => m.s && hipo(m.x - S.x, m.z - S.z) < 70).length;
        L.push({ n: a, s: true, x: S.x + cerca * 62, z: S.z - cerca * 40 });
      });
    }
    {
      const abierta = terminada(e), b = nodo('button', undefined, `chapa cima${enFinal() ? ' puesta' : ''}${abierta ? '' : ' cerrada'}`), p = nodo('span');
      b.type = 'button'; b.style.setProperty('--c', campeon(e) ? TUYO : FINALISIMA.color);
      const r = nodo('b', FINALISIMA.nombre); r.insertAdjacentHTML('afterbegin', icono('final')); b.append(r);
      p.append(nodo('em', abierta ? `${rondasHechas(e)}/10 rondas` : `${e.rendidas.length}/6 líderes`));
      b.append(p); b.disabled = !abierta; b.onclick = subir;
      L.push({ n: b, x: ISLOTE.x, z: ISLOTE.z, puesta: true, borde: true });
    }
    if (enFinal()) {
      for (const q of FINALISIMA.pruebas) {
        const S = pista(q.circuito, q.desde || 0), hecha = !!(q.contraVargas ? (e.campeonato?.rondas?.[q.id]?.gana || e.hechas[q.id]) : (e.campeonato?.rondas?.[q.id] || e.hechas[q.id]));
        const a = nodo('button', undefined, `cita${q.id === sel ? ' puesta' : ''}${hecha ? ' hecha' : ''}`);
        a.type = 'button'; a.style.setProperty('--c', hecha ? TUYO : FINALISIMA.color);
        a.innerHTML = icono(q.modo); a.setAttribute('aria-label', q.nombre); a.setAttribute('aria-pressed', q.id === sel);
        a.onclick = () => elegir(q.id);
        const cerca = L.filter(m => m.s && hipo(m.x - S.x, m.z - S.z) < 70).length;
        L.push({ n: a, s: true, x: S.x + cerca * 62, z: S.z - cerca * 40 });
      }
    }
    if (!sel) {
      for (const s of [...tiendas].sort((a, b) => (b.tienda === 'taller') - (a.tienda === 'taller') || (a.tienda === 'gasolina') - (b.tienda === 'gasolina'))) {
        const a = nodo('button', undefined, 'puesto-t'), m = { n: a, t: true, ver: comprar ? null : k => k > .5, taller: s.tienda === 'taller', x: s.x, z: s.z };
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
    const primera = visto === null, T = z0 && TERRITORIOS[z0], P0 = aqui ? [[aqui.x, aqui.z]] : [], caja = L2 => [Math.min(...L2.map(q => q[0])), Math.min(...L2.map(q => q[1])), Math.max(...L2.map(q => q[0])), Math.max(...L2.map(q => q[1]))];
    visto = ahora;
    const ver = ya => sel ? lam.encuadrar(T ? caja([[R.caja[0], R.caja[1]], [R.caja[2], R.caja[3]], [T.x, T.z]]) : R.caja, ya) : apartado === 'hacer' && meta && aqui ? lam.encuadrar(caja([...P0, [meta.x, meta.z], ...viaA(meta)]), ya) : apartado === 'tiendas' && aqui ? lam.encuadrar([aqui.x - 900, aqui.z - 700, aqui.x + 900, aqui.z + 700], ya) : lam.todo(ya);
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

  const fila = (ico, color, titulo, sub, dato, f, clase = '') => {
    const b = nodo('button', undefined, 'prueba fila ' + clase), t = nodo('span');
    b.type = 'button'; b.style.setProperty('--c', color); b.innerHTML = icono(ico);
    t.append(nodo('b', titulo), nodo('small', sub)); b.append(t);
    if (dato) b.append(nodo('em', dato)); b.onclick = f; return b;
  };
  const deTipo = k => tiendas.filter(q => q.tienda === k).sort((a, b) => hipo(a.x - aqui.x, a.z - aqui.z) - hipo(b.x - aqui.x, b.z - aqui.z))[0] || null;
  function niveles(P) {
    const f = nodo('p', undefined, 'niveles');
    for (const [n, v] of [['Tu coche', P.tuyo], ...(P.rivales ? [[P.elenco.length > 1 ? 'El mejor de ellos' : 'El suyo', P.rivales]] : [])]) {
      const b = nodo('b', rotulo(v)); b.style.background = clase(v).color; const s = nodo('span', n); s.append(b); f.append(s);
    }
    return f;
  }

  function pintarResumen() {
    lado.style.setProperty('--c', TUYO);
    if (apartado === 'hacer') return pintarHacer();
    if (apartado === 'secundarias') return pintarSecundarias();
    if (apartado === 'mibanda') return pintarMiBanda();
    if (apartado === 'tiendas') return pintarTiendas();
    return pintarGuia();
  }

  function pintarHacer() {
    const O = objetivo(h, e), s = sitioDe(O.id), va = destino && destino.id === O.id, R = rangoDe(e);
    lado.style.setProperty('--c', O.color);
    const barraR = nodo('div', undefined, 'rango-caja');
    const pct = R.siguiente ? Math.min(100, Math.round(((e.respeto || 0) - R.min) / Math.max(1, R.siguiente.min - R.min) * 100)) : 100;
    barraR.append(
      nodo('div', `${R.nombre} · ${e.respeto || 0} Respeto`, 'rango-tit'),
      nodo('small', R.siguiente ? `Faltan ${R.falta} de Respeto para ${R.siguiente.nombre}` : 'Rango máximo alcanzado · Ciudad Circuito abierto'),
    );
    const trk = nodo('i', undefined, 'rango-bar'), fill = nodo('u'); fill.style.width = pct + '%'; trk.append(fill); barraR.append(trk);

    const cab = nodo('div', undefined, 'toca-ya'), t = nodo('div');
    if (O.quien && cara) { const f = nodo('img', undefined, 'cara-p'); f.alt = ''; cab.append(f); retrato(f, O.quien); }
    else { const f = nodo('i', undefined, 'cara-p'); f.innerHTML = icono(O.icono); cab.append(f); }
    t.append(nodo('p', O.sobre, 'sobre'), nodo('h2', O.titulo), nodo('p', [O.donde, s && (alLado(s) ? 'justo aquí' : `a ${faltan(s)}`)].filter(Boolean).join(', '), 'lugar'));
    cab.append(t);

    lado.replaceChildren(barraR, cab, nodo('p', O.txt, 'como'));
    if (!O.tienda) lado.append(niveles(prueba(e, O.id)));
    const ir = nodo('button', alLado(s) ? 'Estás al lado' : va ? 'Seguir la línea' : 'Ir allí', 'correr'), sal = nodo('div', undefined, 'sal');
    ir.type = 'button'; ir.onclick = () => alIr(O.id); sal.append(ir); lado.append(sal);

    // 6 Líderes de distrito en 1 vistazo
    lado.append(nodo('p', `Los 6 líderes de distrito (${e.rendidas.length}/6)`, 'rotulo'));
    const bs = nodo('div', undefined, 'bandas');
    for (const [b, D] of Object.entries(BANDAS)) {
      const suya = e.rendidas.includes(b), listo = dueloListo(e, b);
      const x = nodo('button', undefined, `banda${listo ? ' lista' : ''}`);
      x.type = 'button'; x.style.setProperty('--c', suya ? TUYO : D.color);
      x.insertAdjacentHTML('afterbegin', icono(suya ? 'tu' : listo ? 'cara' : b));
      x.append(nodo('b', `${D.jefe} (${D.nombre})`), nodo('span', suya ? 'Derrotado' : listo ? '¡Retar ahora!' : `Pide ${REQUISITO_LIDER[b]} Respeto`));
      x.onclick = () => irABanda(b);
      bs.append(x);
    }
    lado.append(bs);
    if (terminada(e)) {
      const v = nodo('button', `Campeonato de Calima (${rondasHechas(e)}/10)`, 'correr');
      v.type = 'button'; v.onclick = subir; lado.append(v);
    }

    const L = tambien(h, e);
    if (L.length) {
      const l = nodo('div', undefined, 'pruebas');
      for (const q of L) {
        const c = q.tienda ? deTipo(q.tienda) : null;
        l.append(fila(q.icono, q.color, q.titulo, q.sub, c ? faltan(c) : '', () => c ? alIr(c.id) : elegir(q.id), q.urge ? 'pulso' : ''));
      }
      lado.append(nodo('p', 'También puedes', 'rotulo'), l);
    }
    lado.append(atajos());
  }

  function pintarSecundarias() {
    const hechas = IDS_SECUNDARIAS.filter(id => e.hechas[id]).length;
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', `${hechas} de ${IDS_SECUNDARIAS.length} completadas · Todas útiles`, 'sobre'), nodo('h2', 'Secundarias'));
    const filtros = nodo('div', undefined, 'sec-filtros');
    for (const [id, nom] of [['todas', 'Todas'], ['fichaje', 'Fichaje'], ['respeto', 'Respeto'], ['taller', 'Taller'], ['velocidad', 'Velocidad']]) {
      const b = nodo('button', nom, 'sec-pill'); b.type = 'button';
      b.setAttribute('aria-pressed', String(filtroSec === id));
      b.onclick = () => { filtroSec = id; pintarSecundarias(); };
      filtros.append(b);
    }
    const lista = nodo('div', undefined, 'pruebas');
    const ids = IDS_SECUNDARIAS.filter(id => filtroSec === 'todas' || tipoSecundaria(id).id === filtroSec)
      .sort((a, b) => (!!e.hechas[a]) - (!!e.hechas[b]));
    for (const id of ids) {
      const q = PRUEBAS[id], sec = tipoSecundaria(id), Q = PELDANOS[q.quien], s = sitioDe(id), hecha = !!e.hechas[id];
      const b = fila(sec.id === 'fichaje' ? 'mando' : sec.id === 'taller' ? 'taller' : sec.id === 'velocidad' ? 'radares' : q.modo, hecha ? TUYO : sec.color, `${sec.corto}: ${Q.nombre}`, `${ZONAS_MAPA[q.zona].nombre} · ${MODOS[q.modo].nombre} · ${sec.beneficio}`, hecha ? 'Hecha' : faltan(s), () => elegir(id), hecha ? 'hecha' : '');
      lista.append(b);
    }
    lado.replaceChildren(cab, filtros, lista);
  }

  function pintarMiBanda() {
    const b = e.banda, col = colorBandaDe(e), B2 = bonusBanda(e), puede = (e.respeto || 0) >= 80 || b.fundada || b.miembros.length > 0;
    lado.style.setProperty('--c', col.hex);
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', b.fundada ? `Tu propia banda · ${b.miembros.length}/${MAX_MIEMBROS} pilotos` : 'Se abre al llegar a 80 de Respeto', 'sobre'), nodo('h2', b.fundada ? b.nombre : 'Funda tu banda'));
    lado.replaceChildren(cab);

    if (!puede) {
      lado.append(nodo('p', `Aún necesitas ${Math.max(0, 80 - (e.respeto || 0))} puntos de Respeto para fundar tu propia banda y fichar pilotos. Corre un par de secundarias y vuelve aquí.`, 'como'));
      return;
    }

    // Ventajas activas de la banda
    const stats = nodo('div', undefined, 'banda-stats');
    stats.append(
      nodo('span', `Respeto +${Math.round((B2.multRespeto - 1) * 100)} %`),
      nodo('span', `Taller −${Math.round(B2.descuentoTaller * 100)} %`),
      nodo('span', `Vales mejora: ${b.vales || 0}`),
    );
    lado.append(stats);

    // Personalización rápida: nombre, color y emblema
    lado.append(nodo('p', 'Identidad de tu banda', 'rotulo'));
    const filaNom = nodo('div', undefined, 'sec-filtros');
    for (const nom of NOMBRES_BANDA) {
      const btn = nodo('button', nom, 'sec-pill'); btn.type = 'button';
      btn.setAttribute('aria-pressed', String(b.fundada && b.nombre === nom));
      btn.onclick = () => { fundarBanda(e, { nombre: nom }); alCambiar?.(); pintarMiBanda(); };
      filaNom.append(btn);
    }
    lado.append(filaNom);

    const filaCol = nodo('div', undefined, 'sec-filtros');
    for (const c of COLORES_BANDA) {
      const btn = nodo('button', c.nombre, 'sec-pill'); btn.type = 'button';
      btn.style.borderLeft = `6px solid ${c.hex}`;
      btn.setAttribute('aria-pressed', String(b.color === c.id));
      btn.onclick = () => { fundarBanda(e, { color: c.id }); alCambiar?.(); pintarMiBanda(); };
      filaCol.append(btn);
    }
    lado.append(filaCol);

    const filaEmb = nodo('div', undefined, 'sec-filtros');
    for (const em of EMBLEMAS_BANDA) {
      const btn = nodo('button', em.nombre, 'sec-pill'); btn.type = 'button';
      btn.setAttribute('aria-pressed', String(b.emblema === em.id));
      btn.onclick = () => { fundarBanda(e, { emblema: em.id }); alCambiar?.(); pintarMiBanda(); };
      filaEmb.append(btn);
    }
    lado.append(filaEmb);

    // Plantilla de miembros fichados tras ganar carreras
    lado.append(nodo('p', `Pilotos fichados (${b.miembros.length}/${MAX_MIEMBROS})`, 'rotulo'));
    if (!b.miembros.length) {
      lado.append(nodo('p', 'Todavía no has fichado a ningún rival. Gana una carrera callejera (especialmente las de Fichaje) y podrás elegir añadir al rival vencido en la pantalla final.', 'como'));
    } else {
      const lista = nodo('div', undefined, 'banda-lista');
      for (const m of b.miembros) {
        const A = socio(m.id, e), R = ROLES[A.rol], activo = e.aliado === m.id, coste = costeMejoraMiembro(m.nivel);
        const card = nodo('div', undefined, `banda-card${activo ? ' activo' : ''}`);
        const top = nodo('div', undefined, 'banda-top');
        if (cara) { const f = nodo('img', undefined, 'cara-p'); f.alt = ''; top.append(f); retrato(f, m.id); }
        const inf = nodo('div');
        inf.append(nodo('b', `${A.nombre} · Nv. ${m.nivel}`), nodo('small', `${R.nombre}: ${R.texto}. (${COCHES[A.coche].nombre})`));
        top.append(inf);
        const acc = nodo('div', undefined, 'banda-acc');
        const btnAct = nodo('button', activo ? 'En pista' : 'Elegir', 'sec-pill'); btnAct.type = 'button'; btnAct.disabled = activo;
        btnAct.onclick = () => { e.aliado = m.id; b.activo = m.id; alCambiar?.(); pintarMiBanda(); };
        const btnUp = nodo('button', coste === null ? 'Máx.' : b.vales ? 'Subir (vale)' : `Subir (${miles(coste)})`, 'sec-pill'); btnUp.type = 'button';
        btnUp.disabled = coste === null || (!b.vales && e.bolsa.dinero < coste);
        btnUp.onclick = () => { if (mejorarMiembro(e, m.id, e.bolsa).ok) { alCambiar?.(); pintarMiBanda(); } };
        const btnOut = nodo('button', 'Soltar', 'sec-pill peligro'); btnOut.type = 'button';
        btnOut.onclick = () => { despedirPiloto(e, m.id); alCambiar?.(); pintarMiBanda(); };
        acc.append(btnAct, btnUp, btnOut);
        card.append(top, acc);
        lista.append(card);
      }
      lado.append(lista);
    }
  }

  function pintarTiendas() {
    const desc = Math.round(bonusBanda(e).descuentoTaller * 100);
    const l = nodo('div', undefined, 'pruebas'), cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', desc ? `Tienes −${desc} % permanente en taller y coches` : 'Toca una tienda y te marcamos la ruta', 'sobre'), nodo('h2', 'Tiendas'));
    for (const k of Object.keys(OFRECE)) {
      const s = deTipo(k);
      if (s) l.append(fila(k, s.color, s.corto, OFRECE[k], faltan(s), () => alIr(s.id), destino?.id === s.id ? 'va' : ''));
    }
    lado.replaceChildren(cab, l);
  }

  function pintarGuia() {
    const cab = nodo('div', undefined, 'cab');
    cab.append(nodo('p', 'Qué significa cada icono del mapa y de las carreras', 'sobre'), nodo('h2', 'Guía e Iconos'));
    lado.replaceChildren(cab);
    for (const sec of GUIA_ICONOS) {
      lado.append(nodo('p', sec.titulo, 'rotulo'));
      const grid = nodo('div', undefined, 'guia-lista');
      for (const it of sec.items) {
        const row = nodo('div', undefined, 'guia-item');
        const ic = nodo('i', undefined, 'guia-ico'); ic.style.setProperty('--c', it.color); ic.innerHTML = icono(it.icono);
        const tx = nodo('div'); tx.append(nodo('b', it.nombre), nodo('small', it.texto));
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
    const arriba = enFinal(), jefe = jefeDe(), duelo = arriba || !!jefe, P = prueba(e, sel), B = BANDAS[P.banda], z = P.zona, Z = z && ZONAS_MAPA[z];
    lado.replaceChildren();
    lado.style.setProperty('--c', arriba ? campeon(e) ? TUYO : FINALISIMA.color : P.secundaria ? P.secundaria.color : B.color);
    const cab = nodo('div', undefined, 'cab');
    cab.append(
      nodo('p', arriba ? `Campeonato de Calima · ${rondasHechas(e)}/10 rondas` : duelo ? `Líder de ${B.nombre}` : P.secundaria ? `${P.secundaria.nombre} · ${Z.nombre}` : Z.nombre, 'sobre'),
      nodo('h2', arriba ? P.nombre : duelo ? `Contra ${B.jefe}` : `${PELDANOS[P.quien]?.nombre || Z.nombre}`),
    );
    const atras = nodo('button', '‹ Volver', 'atras'); atras.type = 'button'; atras.onclick = () => elegir(null);
    lado.append(atras, cab);

    const apunta = (l, q, id, nombre, sub, clase2, cerrada) => {
      const b = nodo('button', undefined, 'prueba ' + clase2); b.type = 'button'; b.disabled = !!cerrada; b.setAttribute('aria-pressed', id === P.id);
      b.innerHTML = icono(cerrada ? 'cierre' : q);
      const t = nodo('span'); t.append(nodo('b', nombre), nodo('small', sub)); b.append(t);
      const m = id.startsWith('cara:') ? +e.caras.includes(id.slice(5)) : (PRUEBAS[id]?.contraVargas ? (e.campeonato?.rondas?.[id]?.gana ? 1 : e.hechas[id]) : (e.campeonato?.rondas?.[id] ? 1 : e.hechas[id]));
      if (m) b.append(nodo('em', METAL[PRUEBAS[id]?.modo === 'crono' ? m : 0] || 'hecha', METAL[m] || ''));
      b.onclick = () => elegir(id); l.append(b);
    };
    const largo = q => `${pista(q.circuito, q.desde || 0).km} km`;

    if (arriba) {
      // Tabla de clasificación del Campeonato de 10 rondas
      const tabla = tablaCampeonato(e), ol = nodo('ol', undefined, 'camp-tabla');
      tabla.slice(0, 6).forEach((row, idx) => {
        const li = nodo('li', undefined, row.id === 'tu' ? 'yo' : row.id === 'vargas' ? 'rival' : '');
        li.append(nodo('b', `${idx + 1}.`), nodo('span', NOMBRE_CAMP[row.id] || row.id), nodo('em', `${row.pts} pts`));
        ol.append(li);
      });
      lado.append(nodo('p', 'Clasificación del Campeonato', 'rotulo'), ol);

      const l = nodo('div', undefined, 'pruebas');
      for (const q of FINALISIMA.pruebas) {
        const hecha = !!(q.contraVargas ? (e.campeonato?.rondas?.[q.id]?.gana || e.hechas[q.id]) : (e.campeonato?.rondas?.[q.id] || e.hechas[q.id]));
        apunta(l, q.modo, q.id, `${q.ronda}. ${q.nombre}`, `${MODOS[q.modo].nombre} · ${largo(q)}`, hecha ? 'hecha' : q.ronda === 10 ? 'cumbre' : '', false);
      }
      lado.append(l);
    } else if (jefe) {
      const l = nodo('div', undefined, 'pruebas'), a = prueba(e, 'cara:' + jefe), b = prueba(e, 'duelo:' + jefe), ya = e.caras.includes(jefe);
      apunta(l, 'cara', a.id, '1. Prueba previa', `${rutaDe(a.circuito)}, ${largo(a)}`, ya ? 'hecha' : '');
      apunta(l, 'duelo', b.id, '2. Duelo final', ya ? `${rutaDe(b.circuito)}, ${largo(b)}` : 'Gana antes la previa', '', !ya);
      lado.append(l);
    } else if (Z) {
      const l = nodo('div', undefined, 'pruebas');
      for (const q of Z.pruebas.filter(x => tipoSecundaria(x.id))) {
        const sec = tipoSecundaria(q.id), Q = PELDANOS[q.quien];
        apunta(l, q.modo, q.id, `${sec.corto}: ${Q.nombre}`, `${MODOS[q.modo].nombre} · ${largo(q)}`, e.hechas[q.id] ? 'hecha' : '');
      }
      lado.append(l);
    }

    if (P.secundaria) lado.append(nodo('p', `Recompensa: ${P.secundaria.beneficio} (+${P.secundaria.respeto} Respeto)`, 'como'));
    lado.append(nodo('p', `${HORA[P.hora] || 'De noche'}. ${como(P)}`, 'como'));
    lado.append(niveles(P));
    if (P.rivales - P.tuyo > 14) lado.append(nodo('p', 'Traen más coche que tú. Mejora el tuyo en el taller o corre antes otra secundaria.', 'como'));
    if (P.marcas) {
      const m = nodo('dl', undefined, 'marcas');
      ['Oro', 'Plata', 'Bronce'].forEach((q, i) => { const d = nodo('div'); d.append(nodo('dt', q), nodo('dd', tiempo(P.marcas[i]))); m.append(d); });
      lado.append(m);
    }
    const paga = premio(P, 1, { gana: true, repetida: repetida(e, P) }), pg = nodo('p', undefined, 'paga');
    pg.append(nodo('span', 'Premio al ganar'), nodo('b', miles(paga))); lado.append(pg);
    const ir = nodo('button', meta && !alLado(meta) ? `Ir allí, a ${faltan(meta)}` : 'Ir allí', 'correr'), sal = nodo('div', undefined, 'sal');
    ir.type = 'button'; ir.onclick = () => alIr(P.id); sal.append(ir); lado.append(sal);
  }

  function pintar() {
    if (sel === null) { const y = visto === 'isla:' + apartado ? lado.scrollTop : 0; pintarMapa(); pintarFicha(); lado.scrollTop = y; return; }
    if (sel && esZona(sel)) sel = ZONAS_MAPA[sel].pruebas.find(q => tipoSecundaria(q.id))?.id || ZONAS_MAPA[sel].pruebas[0].id;
    if ((jefeDe() && !dueloListo(e, jefeDe())) || (enFinal() && !terminada(e))) sel = proxima(e);
    if (sel.startsWith('duelo:') && !e.caras.includes(jefeDe())) sel = 'cara:' + jefeDe();
    const antes = visto, y = lado.scrollTop; pintarMapa(); pintarFicha(); lado.scrollTop = antes === sel ? y : 0;
  }

  return {
    mostrar(estado, pruebaId = null, info = {}) {
      e = estado; sel = pruebaId; visto = null; aqui = info.yo || null; destino = info.destino || null;
      h = info.h; sitios = info.sitios || []; tiendas = sitios.filter(s => s.clase === 'tienda');
      camino = info.camino; caminos = new Map();
      if (!pruebaId) apartado = info.tab || 'hacer';
      pintar();
    },
    get elegida() { return sel; },
  };
}

export function contar(e, pasa) {
  const L = [];
  for (const q of pasa) {
    if (q.tipo === 'respeto' && q.gana > 0) L.push({ bien: true, txt: `+${q.gana} de Respeto (Total: ${e.respeto || 0})` });
    if (q.tipo === 'rango') L.push({ bien: true, txt: `Subes a rango ${q.rango.nombre}: ${q.rango.texto}` });
    if (q.tipo === 'liderAbierto') L.push({ bien: true, txt: `¡Ya puedes desafiar a ${BANDAS[q.banda].jefe} (${BANDAS[q.banda].nombre})!` });
    if (q.tipo === 'contrato') L.push({ bien: true, txt: `Contrato cumplido: ahora tienes −${q.descuento} % permanente en taller y coches.` });
    if (q.tipo === 'vale') L.push({ bien: true, txt: `¡Vale de velocidad conseguido! Tienes ${q.vales} mejora gratis para tu banda.` });
    if (q.tipo === 'fichable' && PELDANOS[q.quien]) L.push({ bien: true, txt: `${PELDANOS[q.quien].nombre} acepta fichar por tu banda si quieres.` });
    if (q.tipo === 'cara') L.push(q.gana ? { bien: true, txt: `Previa superada contra ${BANDAS[q.banda].jefe}. Ahora toca el duelo final.` } : { mal: true, txt: `${BANDAS[q.banda].jefe} aguanta. Vuelve a intentarlo cuando quieras.` });
    if (q.tipo === 'rendida') L.push({ bien: true, txt: `Has derrotado a ${BANDAS[q.banda].jefe} (${BANDAS[q.banda].nombre}). ${q.dinero ? `Te paga ${miles(q.dinero)}` : `Su ${COCHES[q.coche].nombre} entra en tu garaje`}.` }, ...(q.devuelve ? [{ bien: true, txt: `Recompensa: ${q.devuelve.que} (${q.devuelve.dinero ? `+${miles(q.devuelve.dinero)}` : q.devuelve.txt}).` }] : []));
    if (q.tipo === 'dueloPerdido') L.push({ mal: true, txt: `${BANDAS[q.banda].jefe} se queda con el duelo. Puedes volver a retarlo.` });
    if (q.tipo === 'isla') L.push({ bien: true, txt: '¡Los 6 líderes han caído! Se abre el Campeonato de Calima (10 carreras) en Ciudad Circuito.' });
    if (q.tipo === 'campeonato') L.push({ bien: q.gana, txt: `Campeonato Ronda ${q.ronda}/10: +${q.pts} pts (Total: ${q.total} pts · ${q.van}/10 rondas).` });
    if (q.tipo === 'vuelta') L.push(q.gana ? { bien: true, txt: `¡Campeón de Calima! Has derrotado a Darío Vargas.${q.coche ? ` Su ${COCHES[q.coche].nombre} es tuyo.` : ''}` } : { mal: true, txt: 'Vargas sigue en cabeza. Vuelve a salir a por el título.' });
  }
  return L;
}
