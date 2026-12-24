// Pantalla de la conquista: el mapa de toda la isla con sus territorios, la ficha de cada prueba, el compañero y el coche.
import { bosquejo } from './trazado.js';
import { DUREZAS } from './carrera.js';
import { premio } from './economia.js';
import { LAMINA, TERRITORIOS } from './territorios.js';
import { ALIADOS, aliadosDe, BANDAS, CALDERA, campeon, cochesDe, dueloListo, dueno, ganadas, medalla, PIDE, polvoListo, porGanar, prueba, PRUEBAS, repetida, retoDe, ROLES, terminada, vencidos, zonaDe, ZONAS_MAPA, zonasDe } from './conquista.js';
import { COCHES } from './fisica.js';
import { MODOS } from './carrera.js';
import { ruta } from './rutas.js';
import { miles, tiempo } from './marcador.js';

const TUYO = '#3fe6d2', nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
const pistas = {};
const rutaDe = id => ruta(id).nombre;
// Dibujo de una ruta y sitio donde se sale. En las pruebas que solo corren el final, el principio no se pinta
const pista = (id, desde = 0) => pistas[id + desde] ||= (() => { const t = bosquejo(id), k0 = Math.round(((desde || 0) * t.largo + 60) / t.paso) % t.n, n = desde ? t.n - k0 + Math.round(60 / t.paso) : t.n, m = Math.round(60 / t.paso); let d = '', x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let q = 0; q < n; q += 5) { const i = (k0 + q) % t.n; d += `${q ? 'L' : 'M'}${t.x[i].toFixed(0)} ${t.z[i].toFixed(0)}`; x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); z0 = Math.min(z0, t.z[i]); z1 = Math.max(z1, t.z[i]); } return { d: d + (desde ? '' : 'Z'), x: t.x[k0], z: t.z[k0], mx: t.x[m], mz: t.z[m], corta: !!desde, km: (t.largo * (1 - (desde || 0)) / 1000).toFixed(1).replace('.', ','), caja: [x0, z0, x1, z1] }; })();
const ICONO = { circuito: 'M4 12a8 5 0 1 0 16 0a8 5 0 1 0-16 0', eliminacion: 'M6 6l12 12M18 6L6 18', crono: 'M12 7v5l4 3M12 3a9 9 0 1 0 .01 0', tropel: 'M5 9l3-4 3 4M13 9l3-4 3 4M9 19l3-4 3 4M3 19l2-3M21 19l-2-3', caza: 'M4 12h9M10 8l4 4-4 4M19 5v14', cierre: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z', duelo: 'M7 3l5 7 5-7M7 21l5-7 5 7', travesia: 'M4 19c6 0 2-9 8-9s2-5 8-5M16 2l4 3-3 4', radares: 'M4 16a8 8 0 0 1 16 0M12 16l5-6', puertas: 'M5 20V6h14v14M5 10h14M12 13v4' };
const icono = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONO[k]}"/></svg>`;
const colorDe = d => d === 'tu' ? TUYO : BANDAS[d].color, HORA = { noche: 'De noche', lluvia: 'Con lluvia', tarde: 'De día', ocaso: 'Al atardecer', bruma: 'Con niebla', calima: 'Con calima' };
const vueltasDe = P => P.vueltas === 1 ? 'Una vuelta' : `${P.vueltas} vueltas`, METAL = ['', 'oro', 'plata', 'bronce'];
function como(P) { // cómo se gana, en una frase
  const n = P.elenco.length; return { circuito: `${vueltasDe(P)} contra ${n} rivales. Queda primero.`, travesia: `De un punto a otro contra ${n} rivales. Queda primero.`, eliminacion: 'Cada pocos segundos cae quien va en cola. Aguanta hasta el final.', radares: 'Suma más velocidad que nadie al pasar por los radares.', puertas: 'Pasa por todas las puertas antes de que se acabe el tiempo.', crono: 'Una vuelta contra el reloj. Vale con la plata.', tropel: `Una vuelta con la banda entera: ${n} rivales. Queda primero.`, caza: `${P.elenco[0]?.nombre} sale con 150 m de ventaja. Adelanta y saca unos metros antes de la meta.` }[P.modo];
}

// La Caldera es la cima del volcán: se pinta encima del mapa y se abre al rendir a las seis bandas
const CIMA = (() => { const T = TERRITORIOS.volcan, x = T.x + 40, z = T.z - 40, n = 26; let d = ''; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, r = 300 + 46 * Math.sin(a * 3 + 1) + 30 * Math.sin(a * 7) + (k % 2 ? 26 : 0); d += `${k ? 'L' : 'M'}${(x + Math.cos(a) * r * 1.25).toFixed(0)} ${(z + Math.sin(a) * r).toFixed(0)}`; } return { x, z, d: d + 'Z' }; })();
// Un solo mapa para toda la isla: se acerca con la rueda o pellizcando y se mueve arrastrando
function crearLamina(raiz) {
  const L = LAMINA, marco = nodo('div', undefined, 'isla'), hoja = nodo('div', undefined, 'hoja'), fondo = new Image(), chapas = nodo('div', undefined, 'chapas'), mandos = nodo('div', undefined, 'zoom'); if (globalThis.calimaRecurso) globalThis.calimaRecurso('mapa.webp').blob().then(b => { fondo.src = URL.createObjectURL(b); }); else fondo.src = 'recursos/mapa.webp'; fondo.alt = ''; fondo.draggable = false; fondo.decoding = 'async';
  hoja.append(fondo); hoja.insertAdjacentHTML('beforeend', `<svg viewBox="${L.x} ${L.z} ${L.w} ${L.h}" aria-hidden="true"></svg>`); const svg = hoja.lastChild; marco.append(hoja, chapas, mandos); raiz.append(marco);
  let k = 0, x = 0, z = 0, marcas = [], meta = null, cuadro = 0, reloj = 0, anchoV = 0, altoV = 0; const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, minimo = () => Math.min(anchoV / (L.w - 260), altoV / (L.h - 260)), MAX = 1.5;
  function pintar() {
    k = Math.min(MAX, Math.max(minimo(), k)); const mx = anchoV / 2 / k, mz = altoV / 2 / k, lim = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)); x = lim(x, L.x + mx, L.x + L.w - mx); z = lim(z, L.z + mz, L.z + L.h - mz);
    hoja.style.transform = `translate(${anchoV / 2 - (x - L.x) * k}px, ${altoV / 2 - (z - L.z) * k}px) scale(${k})`; svg.style.setProperty('--u', (1 / k).toFixed(3)); marco.classList.toggle('cerca', k > .30);
    // Los rótulos que se pisarían se quedan en un punto: mandan las salidas, luego el territorio elegido y luego por orden
    const ocupa = []; for (const m of marcas) {
      const a = (m.x - x) * k + anchoV / 2, b = (m.z - z) * k + altoV / 2; m.n.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px)`; if (m.s) { ocupa.push([a - 22, b - 22, a + 22, b + 22]); continue; }
      m.w ||= (m.n.firstChild.offsetWidth || 90) / 2 + 3; const c = [a - m.w, b - 21, a + m.w, b + 17], choca = ocupa.some(o => o[0] < c[2] && o[2] > c[0] && o[1] < c[3] && o[3] > c[1]); m.n.classList.toggle('mini', choca); ocupa.push(choca ? [a - 9, b - 11, a + 9, b + 11] : c);
    }
  }
  const medir = () => { const a = marco.clientWidth, b = marco.clientHeight; if (!a || !b) return false; const nuevo = a !== anchoV || b !== altoV; anchoV = a; altoV = b; return nuevo; };
  function mover(ya) { cuadro = 0; if (!meta) return; const f = 1 - Math.exp(-Math.min(.25, Math.max(.008, (ya - reloj) / 1000)) * 13); reloj = ya; k += (meta.k - k) * f; x += (meta.x - x) * f; z += (meta.z - z) * f; if (Math.abs(meta.k - k) < .002 && Math.hypot(meta.x - x, meta.z - z) < 4) { ({ k, x, z } = meta); meta = null; } pintar(); if (meta) cuadro = requestAnimationFrame(mover); }
  function ir(nx, nz, nk, ya = false) { medir(); nk = Math.min(MAX, Math.max(minimo(), nk)); if (ya || calma || !k) { x = nx; z = nz; k = nk; meta = null; return pintar(); } meta = { x: nx, z: nz, k: nk }; if (!cuadro) { reloj = performance.now(); cuadro = requestAnimationFrame(mover); } }
  const encuadrar = ([x0, z0, x1, z1], ya) => { medir(); ir((x0 + x1) / 2, (z0 + z1) / 2, Math.min(anchoV / (x1 - x0 + 260), altoV / (z1 - z0 + 260), .8), ya); }, todo = ya => ir(L.x + L.w / 2, L.z + L.h / 2, 0, ya);
  const acercar = (f, px = anchoV / 2, pz = altoV / 2) => { meta = null; const a = x + (px - anchoV / 2) / k, b = z + (pz - altoV / 2) / k; k = Math.min(MAX, Math.max(minimo(), k * f)); x = a - (px - anchoV / 2) / k; z = b - (pz - altoV / 2) / k; pintar(); };
  marco.addEventListener('wheel', e => { e.preventDefault(); const r = marco.getBoundingClientRect(); acercar(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  // Arrastrar y pellizcar. Un toque sin mover elige; si se ha movido, no
  const dedos = new Map(); let movido = 0;
  marco.addEventListener('pointerdown', e => { if (e.target.closest('.zoom')) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) movido = 0; meta = null; });
  addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d) return; const o = [...dedos].find(([id]) => id !== e.pointerId)?.[1], dx = e.clientX - d[0], dy = e.clientY - d[1]; movido += Math.hypot(dx, dy); if (o) { const r = marco.getBoundingClientRect(), a = Math.hypot(d[0] - o[0], d[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10) acercar(b / a, (o[0] + e.clientX) / 2 - r.left, (o[1] + e.clientY) / 2 - r.top); x -= dx / 2 / k; z -= dy / 2 / k; } else { x -= dx / k; z -= dy / k; } d[0] = e.clientX; d[1] = e.clientY; pintar(); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => dedos.delete(e.pointerId)); marco.addEventListener('click', e => { if (movido > 9) { e.stopPropagation(); e.preventDefault(); } }, true);
  for (const [t, n, f] of [['+', 'Acercar', () => acercar(1.5)], ['−', 'Alejar', () => acercar(1 / 1.5)], ['Toda la isla', '', () => todo()]]) { const b = nodo('button', t); b.type = 'button'; if (n) b.setAttribute('aria-label', n); b.onclick = f; mandos.append(b); }
  new ResizeObserver(() => { if (medir()) { if (api.alCaber) { const f = api.alCaber; api.alCaber = null; f(); } else pintar(); } }).observe(marco);
  const api = { marco, svg, encuadrar, todo, alCaber: null, visible: () => { medir(); return anchoV > 0; }, poner(l) { marcas = l.sort((a, b) => (b.s ? 2 : b.puesta ? 1 : 0) - (a.s ? 2 : a.puesta ? 1 : 0)); chapas.replaceChildren(...l.map(m => m.n)); if (k) pintar(); } }; return api;
}

export function crearMapaIsla(raiz, { alCorrer, alIr, alCambiar, dureza }) {
  let e = null, sel = null, visto = null; const lam = crearLamina(raiz), lado = nodo('div', undefined, 'ficha'); raiz.append(lado);
  const esZona = s => !!ZONAS_MAPA[s], enCaldera = () => sel === 'vuelta' || sel.startsWith('final.'), jefeDe = () => /^(cara|duelo):/.test(sel) ? sel.split(':')[1] : null, zonaSel = () => enCaldera() || jefeDe() ? null : zonaDe(sel), elegir = s => { sel = s; pintar(); };
  // Cada territorio recuerda por qué prueba vas
  const entrar = z => elegir(e.pulso?.zona === z ? z + '.d' : porGanar(e, z));
  const subir = () => elegir(CALDERA.pruebas.find(q => !e.hechas[q.id])?.id || 'vuelta');
  function pintarMapa() {
    const z0 = zonaSel(), P = prueba(e, sel), R = pista(P.circuito, P.desde || 0);
    lam.svg.innerHTML = Object.entries(TERRITORIOS).map(([z, T]) => `<path d="${T.d}" class="tierra${z === z0 ? ' puesta' : ''}${e.pulso?.zona === z ? ' pulso' : ''}" style="--c:${colorDe(dueno(e, z))}" data-z="${z}"/>`).join('') + `<path d="${CIMA.d}" class="tierra cima${terminada(e) ? '' : ' cerrada'}${enCaldera() ? ' puesta' : ''}" style="--c:${campeon(e) ? TUYO : CALDERA.color}" data-z="caldera"/><path d="${R.d}" class="pista sombra"/><path d="${R.d}" class="pista"/><circle cx="${R.mx}" cy="${R.mz}" class="meta"/>`;
    const L = []; for (const [z, Z] of Object.entries(ZONAS_MAPA)) {
      const T = TERRITORIOS[z], d = dueno(e, z), n = ganadas(e, z), b = nodo('button', undefined, `chapa${z === z0 ? ' puesta' : ''}${e.pulso?.zona === z ? ' pulso' : ''}`); b.type = 'button'; b.style.setProperty('--c', colorDe(d)); b.append(nodo('b', Z.nombre)); const p = nodo('span'); for (let q = 0; q < PIDE; q++) p.append(nodo('i', undefined, q < n ? 'si' : '')); b.append(p); b.setAttribute('aria-label', `${Z.nombre}, ${d === 'tu' ? 'tuyo' : 'de ' + BANDAS[d].nombre}, ${n} de ${PIDE} pruebas ganadas`); b.setAttribute('aria-pressed', z === z0); b.onclick = () => entrar(z); L.push({ n: b, x: T.x, z: T.z, puesta: z === z0 });
      if (z !== z0) continue; const suyas = Z.pruebas.map(q => ({ ...q })); if (e.pulso?.zona === z) suyas.push({ ...prueba(e, z), modo: 'circuito', pulso: true }); suyas.forEach(q => { const S = pista(q.circuito, q.desde || 0), a = nodo('button', undefined, `cita${q.id === P.id ? ' puesta' : ''}${e.hechas[q.id] ? ' hecha' : ''}${q.pulso ? ' pulso' : ''}`); a.type = 'button'; a.style.setProperty('--c', q.pulso ? '#ff4a5f' : e.hechas[q.id] ? TUYO : BANDAS[Z.banda].color); a.innerHTML = icono(q.modo); a.setAttribute('aria-label', `${MODOS[q.modo].nombre}: ${q.nombre}`); a.setAttribute('aria-pressed', q.id === P.id); a.onclick = () => elegir(q.id); const cerca = L.filter(m => m.s && Math.hypot(m.x - S.x, m.z - S.z) < 70).length; L.push({ n: a, s: true, x: S.x + cerca * 62, z: S.z - cerca * 40 }); });
    }
    { const abierta = terminada(e), b = nodo('button', undefined, `chapa cima${enCaldera() ? ' puesta' : ''}${abierta ? '' : ' cerrada'}`), p = nodo('span'); b.type = 'button'; b.style.setProperty('--c', campeon(e) ? TUYO : CALDERA.color); b.append(nodo('b', CALDERA.nombre)); if (abierta) for (const q of CALDERA.pruebas) p.append(nodo('i', undefined, e.hechas[q.id] ? 'si' : '')); else p.append(nodo('em', 'Cerrada')); b.append(p); b.setAttribute('aria-label', abierta ? `${CALDERA.nombre}, ${vencidos(e)} de 6 jefes vencidos` : `${CALDERA.nombre}, cerrada hasta que se rindan las seis bandas`); b.disabled = !abierta; b.onclick = subir; L.push({ n: b, x: CIMA.x, z: CIMA.z, puesta: enCaldera() || abierta }); }
    if (enCaldera()) for (const q of [...CALDERA.pruebas, ...(polvoListo(e) ? [{ id: 'vuelta', circuito: 'anillo', modo: 'circuito', nombre: 'La Vuelta de Calima' }] : [])]) { const S = pista(q.circuito, q.desde || 0), a = nodo('button', undefined, `cita${q.id === sel ? ' puesta' : ''}${e.hechas[q.id] ? ' hecha' : ''}`); a.type = 'button'; a.style.setProperty('--c', e.hechas[q.id] ? TUYO : q.banda ? BANDAS[q.banda].color : CALDERA.color); a.innerHTML = icono(q.modo); a.setAttribute('aria-label', q.nombre); a.setAttribute('aria-pressed', q.id === sel); a.onclick = () => elegir(q.id); const cerca = L.filter(m => m.s && Math.hypot(m.x - S.x, m.z - S.z) < 70).length; L.push({ n: a, s: true, x: S.x + cerca * 62, z: S.z - cerca * 40 }); }
    lam.poner(L);
    if (visto !== sel) { const caja = R.caja, T = z0 && TERRITORIOS[z0], ver = ya => lam.encuadrar(T ? [Math.min(caja[0], T.x), Math.min(caja[1], T.z), Math.max(caja[2], T.x), Math.max(caja[3], T.z)] : caja, ya), primera = visto === null; visto = sel; if (lam.visible()) ver(primera); else lam.alCaber = () => ver(true); }
  }
  lam.svg.addEventListener('click', q => { const z = q.target.dataset?.z; if (z === 'caldera') { if (terminada(e)) subir(); } else if (z) entrar(z); });
  function pintarFicha() {
    const final = sel === 'vuelta', arriba = enCaldera(), jefe = jefeDe(), duelo = arriba || !!jefe, P = prueba(e, sel), B = BANDAS[P.banda], z = P.zona, Z = z && ZONAS_MAPA[z], mia = !duelo && dueno(e, z) === 'tu', n = z ? ganadas(e, z) : 0; lado.replaceChildren(); lado.style.setProperty('--c', arriba ? campeon(e) ? TUYO : CALDERA.color : mia ? TUYO : B.color);
    const cab = nodo('div', undefined, 'cab'); cab.append(nodo('p', arriba ? campeon(e) ? 'La isla entera es tuya' : `La zona final: ${vencidos(e)} de 6 jefes vencidos` : duelo ? `${B.nombre} se ${B.plural ? 'juegan' : 'juega'} su trozo` : mia ? e.pulso?.zona === z ? `${B.nombre} ${B.plural ? 'quieren' : 'quiere'} recuperarlo` : `Tuyo. Antes, de ${B.nombre}` : `Territorio de ${B.nombre}`, 'sobre'), nodo('h2', Z ? Z.nombre : arriba ? CALDERA.nombre : `Contra ${B.jefe}`)); lado.append(cab);
    const apunta = (l, q, id, nombre, sub, clase, cerrada) => { const b = nodo('button', undefined, 'prueba ' + clase); b.type = 'button'; b.disabled = !!cerrada; b.setAttribute('aria-pressed', id === P.id); b.innerHTML = icono(cerrada ? 'cierre' : q); const t = nodo('span'); t.append(nodo('b', nombre), nodo('small', sub)); b.append(t); const m = id.startsWith('cara:') ? +e.caras.includes(id.slice(5)) : e.hechas[id]; if (m) b.append(nodo('em', METAL[PRUEBAS[id]?.modo === 'crono' ? m : 0] || 'ganada', METAL[m] || '')); b.onclick = () => elegir(id); l.append(b); }, largo = q => `${pista(q.circuito, q.desde || 0).km} km`;
    if (arriba) {
      const l = nodo('div', undefined, 'pruebas'); for (const q of CALDERA.pruebas) apunta(l, q.modo, q.id, `${BANDAS[q.banda].jefe}: ${MODOS[q.modo].nombre}`, `${q.nombre}, ${largo(q)}`, e.hechas[q.id] ? 'hecha' : ''); apunta(l, 'circuito', 'vuelta', 'La Vuelta de Calima', polvoListo(e) ? 'Dos vueltas contra Polvo' : 'Gana antes a los seis jefes', e.hechas.vuelta ? 'hecha' : 'cumbre', !polvoListo(e)); if (polvoListo(e)) l.prepend(l.lastChild); lado.append(l);
    } else if (jefe) {
      const l = nodo('div', undefined, 'pruebas'), a = prueba(e, 'cara:' + jefe), b = prueba(e, 'duelo:' + jefe), ya = e.caras.includes(jefe); apunta(l, 'circuito', a.id, 'Primero, cara a cara', `${rutaDe(a.circuito)}, ${largo(a)}`, ya ? 'hecha' : ''); apunta(l, 'duelo', b.id, 'Después, el hilo', ya ? `${rutaDe(b.circuito)}, ${largo(b)}` : 'Gana antes el cara a cara', '', !ya); lado.append(l);
    }
    if (Z) {
      const av = nodo('div', undefined, 'avance'); for (let q = 0; q < PIDE; q++) av.append(nodo('i', undefined, q < n ? 'si' : '')); av.append(nodo('span', mia ? 'Ya es tuyo' : n ? `Te ${PIDE - n === 1 ? 'falta una' : `faltan ${PIDE - n}`} para quedártelo` : `Gana ${PIDE} de las 4 para quedártelo`)); lado.append(av);
      const l = nodo('div', undefined, 'pruebas');
      if (e.pulso?.zona === z) apunta(l, 'circuito', z + '.d', 'Defiéndelo', 'Queda entre los dos primeros', 'pulso'); for (const q of Z.pruebas) apunta(l, q.modo, q.id, MODOS[q.modo].nombre, `${q.nombre}, ${largo(q)}`, e.hechas[q.id] ? 'hecha' : ''); lado.append(l);
    }
    lado.append(nodo('p', P.modo === 'duelo' ? 'Corréis los dos solos. Quien va delante tira del hilo: llévatelo entero o llega a la meta con más de tu lado.' : final ? `Dos vueltas de ${pista(P.circuito).km} km a la isla, a solas contra Polvo y con la calima encima. Es la carrera más difícil del juego.` : jefe ? `${vueltasDe(P)}, los dos a solas. Si ganas, el jefe se juega su trozo de hilo.` : `${P.defensa ? 'Una vuelta con lluvia. Queda entre los dos primeros y lo conservas.' : `${HORA[P.hora]}. ${como(P)}`}`, 'como'));
    if (P.marcas) { const m = nodo('dl', undefined, 'marcas'); ['Oro', 'Plata', 'Bronce'].forEach((q, i) => { const d = nodo('div'); d.append(nodo('dt', q), nodo('dd', tiempo(P.marcas[i]))); m.append(d); }); lado.append(m); }
    const paga = premio(P, 1, { gana: true, dureza: DUREZAS[dureza()].pago, repetida: repetida(e, P) }), pg = nodo('p', undefined, 'paga'); pg.append(nodo('span', 'Premio al ganar'), nodo('b', miles(paga))); lado.append(pg);
    const co = nodo('button', P.modo === 'duelo' ? 'Tirar del hilo' : jefe ? 'Correr' : P.defensa ? 'Defender' : e.hechas[P.id] ? 'Repetir' : 'Correr', 'correr'); co.type = 'button'; co.onclick = () => alCorrer(P.id); const ir = nodo('button', 'Ir conduciendo', 'ir'); ir.type = 'button'; ir.onclick = () => alIr(P.id); const sal = nodo('div', undefined, 'sal'); sal.append(co, ir); lado.append(sal);
    if (terminada(e) && !arriba) { const v = nodo('button', CALDERA.nombre, 'ir vuelta'); v.type = 'button'; v.onclick = subir; lado.append(v); }
    // Bandas: cuántos territorios les has quitado y si su jefe ya acepta el duelo. Tocar una lleva a su primer territorio pendiente
    const bs = nodo('div', undefined, 'bandas'); for (const [b, D] of Object.entries(BANDAS)) { const m = zonasDe(b).filter(q => dueno(e, q) === 'tu').length, listo = dueloListo(e, b), x = nodo('button', undefined, `banda${listo ? ' lista' : ''}${jefe === b ? ' puesta' : ''}`); x.type = 'button'; x.style.setProperty('--c', e.rendidas.includes(b) ? TUYO : D.color); x.append(nodo('b', D.nombre), nodo('span', e.rendidas.includes(b) ? 'Rendida' : listo ? `Retar a ${D.jefe}` : `${m} de 3 territorios`)); x.onclick = () => listo ? elegir(retoDe(e, b)) : entrar(zonasDe(b).find(q => dueno(e, q) !== 'tu') || zonasDe(b)[0]); bs.append(x); } lado.append(bs);
    const fila = (tit, ids, act, pon, nombre) => { const f = nodo('fieldset'), c = nodo('div', undefined, 'fila'); f.append(nodo('legend', tit), c); for (const k of ids) { const x = nodo('button', nombre(k)); x.type = 'button'; x.setAttribute('aria-pressed', k === act); x.onclick = () => { pon(k); alCambiar(); pintar(); }; c.append(x); } lado.append(f); };
    const R = ROLES[ALIADOS[e.aliado].rol]; fila(`Compañero: ${R.nombre}. ${R.texto}.`, aliadosDe(e), e.aliado, k => { e.aliado = k; }, k => ALIADOS[k].nombre); fila('Tu coche', cochesDe(e), e.coche, k => { e.coche = k; }, k => COCHES[k].nombre);
  }
  function pintar() {
    if (sel && esZona(sel)) sel = e.pulso?.zona === sel ? sel + '.d' : porGanar(e, sel); if (sel?.endsWith('.d') && e.pulso?.zona !== zonaDe(sel)) sel = porGanar(e, zonaDe(sel));
    if (!sel || (jefeDe() && !dueloListo(e, jefeDe())) || (sel === 'vuelta' && !polvoListo(e)) || (sel.startsWith('final.') && !terminada(e))) { const z = e.pulso?.zona; sel = (z && z + '.d') || (terminada(e) ? CALDERA.pruebas.find(q => !e.hechas[q.id])?.id || 'vuelta' : null) || Object.keys(BANDAS).filter(b => dueloListo(e, b)).map(b => retoDe(e, b))[0] || porGanar(e, ['flores', 'mirador', 'escaleras', ...Object.keys(ZONAS_MAPA)].find(q => dueno(e, q) !== 'tu') || 'flores'); }
    if (sel.startsWith('duelo:') && !e.caras.includes(jefeDe())) sel = 'cara:' + jefeDe();
    const antes = visto, y = lado.scrollTop; pintarMapa(); pintarFicha(); lado.scrollTop = antes === sel ? y : 0;
  }
  return { mostrar(estado, prueba) { e = estado; if (prueba !== undefined) sel = prueba; if (sel) { const z = zonaSel(); if (z && e.hechas[sel] && dueno(e, z) !== 'tu') sel = porGanar(e, z); if (enCaldera() && e.hechas[sel] && !campeon(e)) sel = CALDERA.pruebas.find(q => !e.hechas[q.id])?.id || 'vuelta'; if (sel.startsWith('cara:') && e.caras.includes(jefeDe())) sel = 'duelo:' + jefeDe(); } pintar(); }, get elegida() { return sel; } };
}

// Lo ocurrido tras una prueba, contado en frases
export function contar(e, pasa) {
  const Z = z => ZONAS_MAPA[z].nombre, L = [];
  for (const q of pasa) {
    if (q.tipo === 'avance') L.push({ barra: [q.antes / PIDE * 100, q.ahora / PIDE * 100], txt: q.ahora ? `${Z(q.zona)}: ${q.ahora} de ${PIDE} pruebas ganadas.` : `${Z(q.zona)}: aún no has ganado ninguna prueba.` }); if (q.tipo === 'tomada') L.push({ bien: true, txt: `${Z(q.zona)} ya es tu territorio.` }); if (q.tipo === 'defendida') L.push({ bien: true, txt: `Has defendido ${Z(q.zona)}.` });
    if (q.tipo === 'perdida') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'han' : 'ha'} recuperado ${Z(q.zona)}.` }); if (q.tipo === 'pulso') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'quieren' : 'quiere'} recuperar ${Z(q.zona)}. Defiende el territorio antes de tres pruebas.` }); if (q.tipo === 'reto') L.push({ bien: true, txt: `${BANDAS[q.banda].jefe} te espera: primero cara a cara y después al hilo.` });
    if (q.tipo === 'cara') L.push(q.gana ? { bien: true, txt: `Le has ganado cara a cara a ${BANDAS[q.banda].jefe}. Ahora toca el hilo.` } : { mal: true, txt: `${BANDAS[q.banda].jefe} aún no se juega el hilo. Puedes volver a intentarlo.` });
    if (q.tipo === 'jefe') L.push({ barra: [(q.van - (q.gana ? 1 : 0)) / 6 * 100, q.van / 6 * 100], txt: q.gana ? `${BANDAS[q.banda].jefe} ya no puede contigo. La Caldera: ${q.van} de 6 jefes.` : `${BANDAS[q.banda].jefe} aguanta. La Caldera: ${q.van} de 6 jefes.` }); if (q.tipo === 'polvo') L.push({ bien: true, txt: 'Ya no queda nadie más. Polvo te espera en La Vuelta de Calima.' });
    if (q.tipo === 'rendida') L.push({ bien: true, txt: `${BANDAS[q.banda].nombre} se ${BANDAS[q.banda].plural ? 'rinden' : 'rinde'}. ${ALIADOS[q.aliado].nombre} corre contigo y ${q.dinero ? `te paga ${miles(q.dinero)}, porque ya tienes su coche` : `te deja su ${COCHES[q.coche].nombre}`}.` }); if (q.tipo === 'dueloPerdido') L.push({ mal: true, txt: `${BANDAS[q.banda].jefe} se queda con el hilo. Puedes volver a retarle.` }); if (q.tipo === 'vuelta') L.push(q.gana ? { bien: true, txt: 'Has ganado a Polvo y la Vuelta de Calima.' } : { mal: true, txt: 'Polvo sigue por delante. Puedes correr la Vuelta otra vez.' }); if (q.tipo === 'isla') L.push({ bien: true, txt: 'Las seis bandas se han rendido. Se abre La Caldera.' });
  }
  return L;
}
export { medalla, terminada };
